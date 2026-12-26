// ══════════════════════════════════════════════════════════════════
// KantoorInzicht 3-rollen E2E-regressietest (18 sep 2026)
//
// Vaste, deterministische regressietest voor de volledige gebruikersbeleving van
// VERKOPER, KOPER en BEGELEIDER op mna.html. Draait tegen de LIVE worker (staging via
// WORKER_URL) + een lokale static-server voor mna.html (playwright.config.js).
//
// Dit is GEEN vervanging van de bestaande, gerichte regressietests in tests/e2e-ui.spec.js
// (module-gating, meekijker, eigen specialist, cross-entiteit-race, documentcontent-race,
// multi-upload) — die dekking wordt hier bewust NIET herhaald. Dit bestand voegt een
// doorlopende, kritieke-acties-reis per rol toe: invullen → opslaan → wegnavigeren →
// teruglezen → wijzigen → opnieuw opslaan, plus de acties die e2e-ui.spec.js nog niet dekt
// (gesprek-round-trip, Q&A-round-trip, document-upload-round-trip, AI-documentgeneratie-
// inhoud, dubbele-wijziging-race).
//
// KRITIEKE-ACTIES-MATRIX (bewust begrensd — niet "elke zichtbare knop", zie de toelichting
// in de sessie van 18 sep 2026): elke rij hieronder wordt één keer daadwerkelijk uitgevoerd
// en het resultaat wordt weggeschreven naar tests/rapporten/3rollen-regressie-<datum>.md.
// Voor elke actie geldt: UI-actie → request → backend → database → response → UI-resultaat.
// HTTP 200 alleen is nooit voldoende — zie de check()-aanroepen per test hieronder.
//
// AI-kosten: acties die een echte Anthropic-aanroep kosten (documentupload-extractie,
// risicoraamwerk-generatie) draaien ALLEEN als KVM_DOE_AI=1 staat — op elke push (CI) staat
// dat uit (gratis, snel, vangt "knop/route kapot"); de dagelijkse cron zet 'm aan (vangt ook
// "AI-inhoud klopt niet"). Zelfde proportionaliteit als voerOchtendcontroleUit() (worker/24):
// niet elke AI-flow bij elke run, één representatieve actie is genoeg om de keten te bewijzen.
//
// Testdata: uitsluitend fictief, marker E2E-REGRESSION-<timestamp> in kantoornaam + elk
// testveld. Cleanup + onafhankelijke D1-verificatie draait ALTIJD (ook bij een gefaalde
// tussenstap) in afterAll — een niet-lege cleanup laat de hele run FAILen (proces-exitcode
// 1), ongeacht de overige testresultaten.
//
// Draaien:
//   npx playwright test tests/e2e-3rollen-regressie.spec.js
//   KVM_DOE_AI=1 npx playwright test tests/e2e-3rollen-regressie.spec.js   (incl. AI-stappen)
//   KVM_PVW21_LIVE=1 npx playwright test tests/e2e-3rollen-regressie.spec.js   (alleen de echte #21-
//     loginreis P3/P4 + de gesimuleerde randgevallen; eigen loginbudget, zie de toelichting bij P3)
// Vereist ADMIN_KEY (env of --key=, zie lib.mjs) en WORKER_URL tegen staging
// (tests/run-rolflows.sh zet dit al goed — gebruik die wrapper i.p.v. dit bestand los te
// draaien tegen een onbekende WORKER_URL).
// ══════════════════════════════════════════════════════════════════

import { test, expect } from '@playwright/test';
import { api, leesAdminKey, WORKER, d1, accepteerPlatformvoorwaarden, ruimTestTrajectOp, verwijderTestGebruiker } from './lib.mjs';
import fs from 'fs';
import path from 'path';

const ADMIN = leesAdminKey();
const WW = 'TestWachtwoord123!';
const DOE_AI = process.env.KVM_DOE_AI === '1';
// #21 (12 okt 2026): de echte eerste-acceptatie→automatische-login-reis draait in een EIGEN run, want
// de loginroute is begrensd op 15 aanroepen per 10 min per IP (checkLoginLimit, backend
// cloudflare-worker.js) en de gewone run gebruikt dat budget al volledig (1 GET in beforeAll + 14
// login()-aanroepen). Met deze vlag draaien uitsluitend P1–P4 (+ de gesimuleerde S-tests); alle
// rolreizen die zelf inloggen worden dan overgeslagen, zodat deze run 1 + 7 = 8 loginaanroepen kost.
const PVW21_LIVE = process.env.KVM_PVW21_LIVE === '1';
const PVW21_SKIP_REDEN = 'KVM_PVW21_LIVE: aparte #21-run met eigen loginbudget — rolreizen draaien in de gewone run';
const IS_STANDAARD_PRODUCTIE = WORKER === 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const MARKER = 'E2E-REGRESSION-' + Date.now();

// Harde veiligheidsgrens: deze suite voert echte schrijfacties (traject aanmaken, gesprekken,
// Q&A, documenten) uit en hoort dus NOOIT tegen productie te draaien, ook niet per ongeluk.
if (IS_STANDAARD_PRODUCTIE) {
  throw new Error('tests/e2e-3rollen-regressie.spec.js weigert te draaien tegen productie (WORKER_URL). Zet WORKER_URL op de staging-worker — zie tests/run-rolflows.sh.');
}

const VOK_VERSIE = (() => {
  try {
    const src = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'mna', '04-begeleider-dashboard.js'), 'utf8');
    const m = src.match(/VOK_VERSIE\s*=\s*'([^']+)'/);
    return (m && m[1]) || '1.5';
  } catch { return '1.5'; }
})();

// B6-herstel (13-11-2026): Design 2.0 (N-174) zet de documentkaarten van de begeleider in het Journey-scherm, in
// ingeklapte fases. Open dat scherm en de fase van de gevraagde kaart, zoals een gebruiker. In de vorige vormgeving
// (data-ui niet '2') doet deze helper niets. Gedeeld door B1 en B6 (B6 klikte vóór dit herstel op een verborgen knop).
async function openBegeleiderKaart(page, kaartId) {
  if (!(await page.evaluate(() => document.documentElement.getAttribute('data-ui') === '2'))) return;
  await page.waitForSelector('#mt-zij [data-mt-naar="journey"]', { timeout: 20000 });
  await page.click('#mt-zij [data-mt-naar="journey"]');
  await page.waitForTimeout(800);
  await page.evaluate((id) => { const k = document.getElementById(id); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } }, kaartId);
}

async function login(page, code) {
  // BELANGRIJKE FUNDERING (18 sep 2026, gevonden tijdens het bouwen van deze test): loadEntiteiten()
  // (mna/02-state-opslag-documenten.js) draait één keer per sessie, direct bij inloggen
  // (GET /mna/entiteiten/{code}), en roept bij een geslaagde async respons ONVOORWAARDELIJK
  // renderApp() aan — ook als er intussen al in een veld is getypt. Een renderApp() vóórdat
  // saveCurrent() de DOM-waarde in S.data heeft overgenomen, regenereert de input vanuit het NOG
  // NIET bijgewerkte S.data en wist zo stilzwijgend elke niet-opgeslagen invoer (reproduceerbaar
  // met een automatiseringstool dat sneller typt dan een mens; op een trage verbinding is het
  // venster mogelijk ook voor een mens reëel). Dit is een ECHTE productbevinding — apart
  // gedocumenteerd (zie tests/AUDIT-LOG.md en OPEN-BEVINDINGEN.md, 18 sep 2026), hier NIET gefixt
  // conform de sessie-instructie: een gevonden productbug tijdens het bouwen van deze test wordt
  // gemeld, niet automatisch opgelost. S._entiteiten staat AL bij initialisatie op '[]' (dus
  // Array.isArray() alleen volstaat niet als wachtsignaal) — daarom hier een fetch-interceptor die
  // specifiek op de respons van déze ene endpoint-aanroep wacht, zodat elke test pas begint te typen
  // ná die ene gegarandeerde post-login renderApp(), zonder een gegokte vaste wachttijd.
  await page.addInitScript(() => {
    window.__entiteitenGeladen = new Promise((resolve) => {
      const origFetch = window.fetch;
      window.fetch = function (url) {
        const p = origFetch.apply(this, arguments);
        if (typeof url === 'string' && url.indexOf('/mna/entiteiten/') !== -1) {
          p.then(() => setTimeout(resolve, 50)).catch(() => setTimeout(resolve, 50));
        }
        return p;
      };
    });
  });
  const url = '/mna.html?worker=' + encodeURIComponent(WORKER);
  await page.goto(url);
  await page.locator('#l-code').fill(code);
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => Promise.race([window.__entiteitenGeladen, new Promise((r) => setTimeout(r, 8000))])).catch(() => {});
}

// Veilige begeleider-login-wachtwijze (23 sep 2026, Breaker-bevinding B2-B4): S.rol/S.traject
// worden synchroon gezet in mna/06-schermen.js, ruim vóórdat checkVOK(code) (mna/04-begeleider-
// dashboard.js) is afgerond — pas in de then-tak van die async check volgt de daadwerkelijke
// renderApp() die het begeleider-dashboard tekent (`return; // renderApp wordt via checkVOK
// afgehandeld`). Wachten op alleen S.rol is dus geen bewijs dat het dashboard er al staat. Wacht
// hier expliciet op hetzelfde zichtbare dashboardbewijs als B1 (#bg-nda-composer-actie) — dat
// element bestaat pas ná de échte checkVOK-afgeronde renderApp(). Geen VOK-gate omzeilen en geen
// renderApp() handmatig vooruitschuiven: als de VOK-popup verschijnt (niet getekend) blijft dit
// element afwezig en faalt de wait terecht, precies zoals bedoeld.
async function wachtOpBegeleiderDashboard(page) {
  await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
  // UX 05-11-2026: de cliëntacceptatie staat altijd op het dashboard; de NDA-kaart kan in een ingeklapte journeyfase
  // staan (afhankelijk van de voortgang van het traject) en is daarom geen betrouwbaar laadbewijs meer.
  await expect(page.locator('#bg-ca-chk')).toBeVisible({ timeout: 20000 });
}

// Diagnostiek (alleen B3/B4, 23 sep 2026): als de begeleiderssessie niet binnen de wachttijd
// zichtbaar wordt, leg de HTTP-status + een korte, niet-gevoelige foutmelding van de loginroute
// (POST /mna/traject/{code}, dezelfde route als mna.html zelf gebruikt) vast — zodat een eventuele
// 429 (rate limit) bij een volgende run aantoonbaar is in plaats van verborgen achter een generieke
// Playwright-timeout. Eén extra aanroep, alleen ná een al opgetreden fout — geen retry, geen extra
// belasting van de loginroute.
async function begeleiderLoginDiagnose(code) {
  const r = await api('POST', '/mna/traject/' + code, { body: { ts: Date.now() } });
  const fout = r.json && r.json.error ? String(r.json.error).slice(0, 150) : '';
  return 'loginroute-diagnose: status=' + r.status + (fout ? ' fout="' + fout + '"' : '');
}

async function wachtOpBegeleiderDashboardMetDiagnose(page, code) {
  try {
    await wachtOpBegeleiderDashboard(page);
  } catch (e) {
    let diag = 'diagnose mislukt';
    try { diag = await begeleiderLoginDiagnose(code); } catch (e2) { diag = 'diagnose mislukt: ' + e2.message; }
    throw new Error('Geen begeleiderssessie zichtbaar na login (' + diag + ')');
  }
}

// #21: echte login zonder de login()-helper (die wacht op S.traject en zou de acceptatiestap
// overslaan). Telt de POST-aanroepen naar de loginroute en de acceptatieroute en geeft de eerste
// loginrespons terug, zodat de getoonde tekst/versie tegen exact de serverwaarde vergeleken wordt.
async function startLoginMetTelling(page, code) {
  const tel = { login: 0, accept: 0 };
  page.on('request', (r) => {
    if (r.method() !== 'POST') return;
    const p = new URL(r.url()).pathname;
    if (p === '/mna/traject/' + code) tel.login++;
    if (p === '/mna/platformvoorwaarden/accepteren') tel.accept++;
  });
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(code);
  const eersteResp = page.waitForResponse((r) => new URL(r.url()).pathname === '/mna/traject/' + code && r.request().method() === 'POST', { timeout: 20000 });
  await page.locator('#l-btn').click();
  // Status apart vastleggen: een 429 van de login-rate-limiter moet als zodanig zichtbaar zijn in het
  // rapport, niet verborgen achter "automatic_login=false".
  const resp = await eersteResp.catch(() => null);
  const eersteStatus = resp ? resp.status() : null;
  const eerste = resp ? await resp.json().catch(() => null) : null;
  return { tel, eerste, eersteStatus };
}

// Zichtbare acceptatiestap: tekst/versie zoals getoond, en het bewijs dat het één stap binnen het
// bestaande loginpaneel is (geen aparte schermvullende overlay/modal).
function leesAcceptatiestap(page) {
  return page.evaluate(() => {
    const ok = document.getElementById('pvw-ok');
    const lb = document.getElementById('l-btn');
    return {
      tekst: (document.getElementById('pvw-tekst') || {}).textContent || null,
      versie: (document.getElementById('pvw-versie') || {}).textContent || '',
      inLoginPaneel: !!(ok && lb && ok.closest('.panel') && ok.closest('.panel') === lb.closest('.panel')),
      geenOverlay: !document.querySelector('[aria-modal="true"]'),
    };
  });
}

// ── Knoppeninventaris / regressiematrix — gevuld tijdens de run, weggeschreven in afterAll ──
const MATRIX = [];
function record(rol, pagina, element, actie, verwacht, geslaagd, detail) {
  MATRIX.push({ rol, pagina, element, actie, verwacht, status: geslaagd ? 'PASS' : 'FAIL', detail: detail || '' });
  if (!geslaagd) console.log('  ✗ [' + rol + '] ' + actie + (detail ? ' — ' + detail : ''));
}

// ── Test-niveau resultaten (18 sep 2026) — apart van MATRIX (die telt losse checks binnen één
// test, bv. de 6 CLEANUP-D1-tellingen). Voor de Marilyn-rapportage ("16/16"/"18/18") is het
// PLAYWRIGHT-testniveau de juiste eenheid, niet het MATRIX-checkniveau — testInfo.status is de
// enige betrouwbare bron daarvoor (afterAll zelf heeft geen toegang tot per-test-uitkomsten).
const TEST_RESULTS = [];
// N-155/N-156 (30-10-2026): wisselende mislukkingen zonder herleidbare oorzaak. Per test worden scriptfouten,
// consolefouten en mislukte bestandsverzoeken van de pagina verzameld en alleen bij een mislukte test in de uitslag
// en het rapport gezet. Geen toegangscodes in het rapport: de app zet codes in het PAD (POST /mna/traject/{code}),
// dus van elke URL blijft alleen het pad over, met elk segment dat geen routewoord (kleine letters) of bestandsnaam
// is vervangen door ':code'; losse code-achtige tokens (hoofdletters/cijfers, 6+ tekens) in vrije tekst worden gemaskeerd.
let PAGINA_FOUTEN = [];
function zonderCodesUrl(u) {
  let p;
  try { p = new URL(u).pathname; } catch { p = String(u).replace(/[?#].*$/, ''); }
  return p.split('/').map((s) => (!s || /^[a-z][a-z-]*$/.test(s) || /^[\w.-]+\.(m?js|css|html?|json|png|svg|ico|woff2?)$/i.test(s)) ? s : ':code').join('/');
}
function zonderCodes(tekst) {
  return String(tekst)
    .replace(/https?:\/\/[^\s'"<>()]+/g, zonderCodesUrl)
    .replace(/\b[A-Z0-9][A-Z0-9-]{5,}\b/g, '[code]')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 200);
}
test.beforeEach(async ({ page }) => {
  PAGINA_FOUTEN = [];
  page.on('pageerror', (e) => PAGINA_FOUTEN.push(zonderCodes('scriptfout: ' + ((e && e.message) || e))));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const loc = m.location() || {};
    PAGINA_FOUTEN.push(zonderCodes('console: ' + m.text() + (loc.url ? ' @ ' + zonderCodesUrl(loc.url) + ':' + (loc.lineNumber || 0) : '')));
  });
  page.on('requestfailed', (r) => PAGINA_FOUTEN.push(zonderCodes('verzoek mislukt: ' + zonderCodesUrl(r.url()) + ' ' + ((r.failure() || {}).errorText || ''))));
  // HTTP-fouten (404/500) komen niet in requestfailed; zonder dit blijft alleen "Failed to load resource" zonder URL over.
  page.on('response', (r) => { if (r.status() >= 400) PAGINA_FOUTEN.push(zonderCodes('HTTP ' + r.status() + ': ' + r.request().method() + ' ' + zonderCodesUrl(r.url()))); });
});
test.afterEach(async ({}, testInfo) => {
  const mislukt = testInfo.status !== testInfo.expectedStatus;
  const diag = mislukt && PAGINA_FOUTEN.length ? 'paginafouten: ' + PAGINA_FOUTEN.slice(0, 8).join(' ; ').slice(0, 900) : '';
  if (diag) console.log('  ' + diag + ' (bij ' + testInfo.title + ')');
  // Foutveld gaat naar het productie-endpoint (meldResultaatAanMarilyn): diag daar begrensd op 300 extra tekens.
  TEST_RESULTS.push({ title: testInfo.title, status: testInfo.status, fout: (testInfo.error ? String(testInfo.error.message || testInfo.error).slice(0, 300).replace(/[\r\n]+/g, ' ') : '') + (diag ? ' | ' + diag.slice(0, 300) : '') });
  if (diag) MATRIX.push({ rol: 'DIAG', pagina: testInfo.title.slice(0, 60), element: 'pagina', actie: 'fouten op de pagina bij deze mislukking', verwacht: 'informatief', status: 'INFO', detail: diag.slice(14) });
});

// Productiedoel voor de resultaatmelding (18 sep 2026) — bewust NIET dezelfde WORKER als de test
// zelf gebruikt: de tests draaien uitsluitend tegen staging (zie IS_STANDAARD_PRODUCTIE hierboven),
// maar Marilyn → Veiligheid praat alleen met productie. Dit is de enige plek in dit bestand die
// productie aanraakt, en uitsluitend via het smalle, hiervoor gebouwde E2E_REPORT_KEY-endpoint
// (géén ADMIN_KEY, geen andere productietoegang) — zie worker/24-veiligheidsdashboard.js.
// Overschrijfbaar via E2E_REPORT_URL (alleen voor het testen van dit mechanisme tegen staging
// vóórdat de endpoint-code zelf naar productie is gedeployed) — zonder override altijd productie.
const E2E_REPORT_URL = process.env.E2E_REPORT_URL || 'https://kantoorinzicht.marcel-bisschops.workers.dev/mna/veiligheid/e2e-resultaat';
async function meldResultaatAanMarilyn() {
  if (!TEST_RESULTS.length) return; // niets gedraaid (bv. setup mislukt vóór de eerste test) — niets te melden
  // De aparte #21-run is een deelrun; als suiteresultaat melden zou een onvolledige telling tonen.
  if (PVW21_LIVE) { console.log('KVM_PVW21_LIVE-deelrun — resultaat niet als suiteresultaat gemeld aan Marilyn (zie lokaal rapport).'); return; }
  if (!process.env.E2E_REPORT_KEY) { console.log('E2E_REPORT_KEY niet gezet — resultaat niet gemeld aan Marilyn (niet kritiek).'); return; }
  try {
    // Bugfix (18 sep 2026, tijdens het bouwen ontdekt): de 2 AI-gated tests (V5/B6) staan bij een
    // gewone run (DOE_AI=false) op 'skipped' — dat is bedoeld gedrag, geen fout, en hoort dus niet
    // in de noemer mee te tellen (anders toont Marilyn "16/18" i.p.v. de bedoelde "16/16").
    const gedraaid = TEST_RESULTS.filter((t) => t.status !== 'skipped');
    const meld = async (lijst, type) => {
      const resp = await fetch(E2E_REPORT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-e2e-key': process.env.E2E_REPORT_KEY },
        body: JSON.stringify({ checks_totaal: lijst.length, checks_geslaagd: lijst.filter((t) => t.status === 'passed').length, type,
          fails: lijst.filter((t) => t.status !== 'passed').map((t) => ({ test: t.title, fout: t.fout })) }),
      });
      // Bugfix (18 sep 2026, tijdens het bouwen ontdekt): de productie-worker heeft een generieke
      // catch-all die ELK onbekend pad met HTTP 200 beantwoordt ({"status":"...actief",...}) — resp.ok
      // alleen checken zou dus stil "geslaagd" loggen zelfs als de route (nog) niet bestaat of de
      // sleutel verkeerd is. Altijd de body-vorm controleren, nooit alleen de HTTP-status.
      const json = await resp.json().catch(() => null);
      if (!resp.ok || !json || json.ok !== true) console.log('Resultaatmelding (' + type + ') aan Marilyn mislukt (niet kritiek): status ' + resp.status + ' — ' + JSON.stringify(json).slice(0, 200));
    };
    // C04 (besluit Marcel 18-11-2026): de dagelijkse AI-run bevat het volledige deterministische deel. Dat deel wordt
    // eerst AFZONDERLIJK en herkenbaar gemeld als 'deterministisch' (alleen de tests zonder [AI] in de titel), zodat
    // het controleregister (KVM-C04: run_type deterministisch, min. 18) dagelijks echt uitgevoerd bewijs krijgt;
    // daarna de volledige run als 'ai'. Een gewone run meldt zoals voorheen alleen 'deterministisch'.
    if (DOE_AI) {
      const det = gedraaid.filter((t) => !/\[AI\]/.test(t.title));
      if (det.length) await meld(det, 'deterministisch');
      await meld(gedraaid, 'ai');
    } else {
      await meld(gedraaid, 'deterministisch');
    }
  } catch (e) {
    // Best-effort, nooit fataal: de melding zelf mag de teststatus nooit beïnvloeden — de
    // oorspronkelijke PASS/FAIL van de suite (hieronder, via expect()) blijft leidend.
    console.log('Resultaatmelding aan Marilyn mislukt (niet kritiek): ' + e.message);
  }
}

test.describe('KANTOORINZICHT 3-ROLLEN E2E', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — 3-rollen-regressietest overgeslagen');

  let email, gid, verkoperCode, koperCode, tussenCode, trajectCode;
  let setupOk = false;
  // Vastgelegd P1/P2-bewijs (23 sep 2026 herstel, zie CLAUDE.md-sessie): de acceptatie zelf gebeurt
  // hieronder onvoorwaardelijk in beforeAll, NIET meer in een losse, filterbare P2-test — een run met
  // een grep die alleen bv. K5 selecteert, sloeg P2 en daarmee de acceptatie zelf over, waardoor elke
  // andere gated aanroep dan tegen 403 voorwaarden_niet_geaccepteerd liep i.p.v. de eigen verwachte
  // status. P1/P2 hieronder doen alleen nog een dunne assertie op dit al vastgelegde bewijs.
  let p1Bewijs = null;
  let p2Bewijs = null;
  // #21 (12 okt 2026): tweede, bewust NIET vooraf geaccepteerd testtraject voor de echte
  // eerste-acceptatie→automatische-login-reis per rol (de codes hierboven zijn in beforeAll al via de
  // API geaccepteerd en tonen de acceptatiestap dus nooit meer).
  let pvwTraject = null, pvwCodes = null, pvwSetupOk = false;
  const pvwGeaccepteerd = {};

  test.beforeAll(async () => {
    email = 'e2e-3rollen-' + Date.now() + '@bisschopsfinancing.test';
    // Adviseur-onboarding (uitnodiging → activeren → voorwaarden) — dit is de ENIGE plek waar dat
    // gebeurt; verkoper/koper/begeleider zelf loggen daarna in met hun eigen traject-code, geen
    // apart account/wachtwoord/MFA per rol (zie de architectuur-toelichting in de sessie van 18 sep).
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: '🔒 ' + MARKER + ' Adviseur', bedrijf: '🔒 ' + MARKER + ' Kantoor', email } });
    gid = uit.json && uit.json.id;
    if (!gid) return;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    // Alle modules aan — de matrix raakt contracten (gesprekken/documenten), ai_analyse
    // (risicoraamwerk/extractie), qa (Q&A-round-trip).
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 2, modules: { traject: true, contracten: true, ai_analyse: true, qa: true, export: true } } });
    const trajectData = {
      kantoor_naam: '🔒 ' + MARKER + ' BV', contact_naam: 'E2E Verkoper', contact_email: 'v' + email,
      koper_naam: 'E2E Koper Tegenpartij BV', koper_contact: 'E2E Koper', koper_email: 'k' + email, traject_type: 'Verkoop',
    };
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: trajectData } });
    if (!c.json || !c.json.ok) return;
    trajectCode = c.json.code;
    verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    koperCode = c.json.koper_code;
    tussenCode = c.json.tussen_code;

    // ── Platformacceptatie: eerst het negatieve bewijs, dan onvoorwaardelijk accepteren ──
    // Volgorde bewust: het bestaande negatieve P1-bewijs (vóór acceptatie geen traject, akkoord:false)
    // wordt hier vastgelegd zolang de verkopercode nog niets heeft geaccepteerd — daarna accepteert
    // accepteerPlatformvoorwaarden() (tests/lib.mjs) onvoorwaardelijk voor alle drie de rollen, ongeacht
    // welke losse tests straks door een --grep-selectie daadwerkelijk draaien. accepteerPlatformvoorwaarden()
    // gooit zelf een Error bij een mislukte acceptatie, dus een mislukking hier laat setupOk terecht false.
    const p1Voor = await api('GET', '/mna/traject/' + verkoperCode);
    p1Bewijs = {
      status: p1Voor.status,
      geenTraject: !(p1Voor.json && p1Voor.json.traject),
      akkoordOnwaar: !!(p1Voor.json && p1Voor.json.platform_voorwaarden_akkoord === false),
    };
    p2Bewijs = await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, koper: koperCode, begeleider: tussenCode });

    // VOK vooraf tekenen, anders blokkeert de popup het begeleider-dashboard.
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
    setupOk = true;

    // #21: tweede traject zonder platformacceptatie (wel VOK, die hoort niet bij deze reis) — alleen in
    // de aparte KVM_PVW21_LIVE-run, de enige run die het gebruikt.
    if (!PVW21_LIVE) return;
    const c2 = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: Object.assign({}, trajectData, {
      kantoor_naam: '🔒 ' + MARKER + ' PVW BV', contact_email: 'pv' + email, koper_email: 'pk' + email,
    }) } });
    if (c2.json && c2.json.ok) {
      pvwTraject = c2.json.code;
      pvwCodes = { verkoper: c2.json.verkoper_inlogcode || c2.json.code, koper: c2.json.koper_code, tussenpersoon: c2.json.tussen_code };
      await api('POST', '/mna/vok/teken', { body: { code: pvwCodes.tussenpersoon, naam: 'E2E Test', versie: VOK_VERSIE, email } });
      pvwSetupOk = !!(pvwCodes.koper && pvwCodes.tussenpersoon);
    }
  });

  test.afterAll(async () => {
    // Opruimen = API-verwijderingen + zes losse D1-tellingen (elk een wrangler-aanroep met retry). Bij tijdelijke
    // D1-traagheid paste dat niet in de standaard hooktimeout van 30 s (CI 44450513099, 19-11-2026). Ruimere timeout,
    // controles en verwachtingen ongewijzigd.
    test.setTimeout(180000);
    // Cleanup draait ALTIJD, ook als bovenstaande setup of een van de tests hieronder faalde.
    const cleanupResultaten = [];
    if (trajectCode) {
      // N-104: extern testtraject → staging-only test-opruimroute (ADMIN_KEY mag dit sinds D1 niet meer).
      const d = await ruimTestTrajectOp(trajectCode, tussenCode);
      cleanupResultaten.push({ stap: 'traject verwijderd (test-opruimroute)', ok: d.ok, detail: d.status + ' ' + (d.reden || JSON.stringify(d.json)) });
    }
    if (pvwTraject && pvwCodes && pvwCodes.tussenpersoon) {
      const d = await ruimTestTrajectOp(pvwTraject, pvwCodes.tussenpersoon);
      cleanupResultaten.push({ stap: '#21-traject verwijderd (test-opruimroute)', ok: d.ok, detail: d.status + ' ' + (d.reden || JSON.stringify(d.json)) });
    }
    if (gid) {
      const d = await verwijderTestGebruiker(gid, ADMIN);
      cleanupResultaten.push({ stap: 'testadviseur verwijderd (API)', ok: !!(d.json && d.json.ok) });
    }

    // Onafhankelijke D1-verificatie (rechtstreeks, niet via de API die we net zelf aanriepen) —
    // zelfde patroon als voerOchtendcontroleUit() (worker/24-veiligheidsdashboard.js).
    let d1Ok = true;
    for (const tc of [trajectCode, pvwTraject].filter(Boolean)) {
      for (const tabel of ['mna_trajecten', 'mna_data', 'mna_gesprekken', 'mna_qa', 'mna_documenten']) {
        try {
          const kolom = tabel === 'mna_trajecten' ? 'id' : 'traject_id';
          const rows = d1('SELECT count(*) as n FROM ' + tabel + " WHERE " + kolom + "='" + tc + "'");
          const n = rows[0] ? Number(rows[0].n) : -1;
          const ok = n === 0;
          if (!ok) d1Ok = false;
          record('CLEANUP', 'D1', tabel, 'onafhankelijke telling na verwijderen', '0 rijen', ok, 'kreeg ' + n);
        } catch (e) {
          d1Ok = false;
          record('CLEANUP', 'D1', tabel, 'onafhankelijke telling na verwijderen', '0 rijen', false, e.message);
        }
      }
    }
    if (gid) {
      try {
        const rows = d1("SELECT count(*) as n FROM bf_gebruikers WHERE id='" + gid + "'");
        const n = rows[0] ? Number(rows[0].n) : -1;
        const ok = n === 0;
        if (!ok) d1Ok = false;
        record('CLEANUP', 'D1', 'bf_gebruikers', 'onafhankelijke telling na verwijderen', '0 rijen', ok, 'kreeg ' + n);
      } catch (e) {
        d1Ok = false;
        record('CLEANUP', 'D1', 'bf_gebruikers', 'onafhankelijke telling na verwijderen', '0 rijen', false, e.message);
      }
    }

    // Rapport wegschrijven — altijd, ook bij een gefaalde run (juist dan waardevol).
    try {
      const datum = new Date().toISOString().slice(0, 10);
      const rapportPad = path.join(path.dirname(new URL(import.meta.url).pathname), 'rapporten', '3rollen-regressie-' + datum + '-' + Date.now() + '.md');
      const rollen = ['VERKOPER', 'KOPER', 'BEGELEIDER', 'CLEANUP'];
      let md = '# KANTOORINZICHT 3-ROLLEN REGRESSIE — ' + new Date().toISOString() + '\n\n';
      md += 'Marker: `' + MARKER + '` · DOE_AI: ' + DOE_AI + ' · Worker: ' + WORKER + '\n\n';
      md += '| Rol | Pagina | Element | Actie | Verwacht | Status | Detail |\n|---|---|---|---|---|---|---|\n';
      for (const r of MATRIX) md += '| ' + r.rol + ' | ' + r.pagina + ' | ' + r.element + ' | ' + r.actie + ' | ' + r.verwacht + ' | ' + r.status + ' | ' + r.detail.replace(/\|/g, '\\|').slice(0, r.rol === 'DIAG' ? 900 : 200) + ' |\n';
      const telbaar = MATRIX.filter(r => r.status !== 'INFO'); // DIAG-regels (N-156) zijn informatief en tellen niet mee
      const totaal = telbaar.length, pass = telbaar.filter(r => r.status === 'PASS').length;
      md += '\n**Totaal:** ' + pass + '/' + totaal + ' PASS\n';
      for (const rol of rollen) {
        const subset = MATRIX.filter(r => r.rol === rol);
        if (subset.length) md += '- ' + rol + ': ' + subset.filter(r => r.status === 'PASS').length + '/' + subset.length + ' PASS\n';
      }
      fs.mkdirSync(path.dirname(rapportPad), { recursive: true });
      fs.writeFileSync(rapportPad, md);
      console.log('\nRapport geschreven: ' + rapportPad);
    } catch (e) {
      console.log('Rapport wegschrijven mislukt (niet kritiek): ' + e.message);
    }

    // Resultaat melden aan Marilyn (18 sep 2026) — ná het schrijven van het lokale rapport, vóór de
    // harde cleanup-assertie hieronder: ook bij een mislukte cleanup moet het testresultaat zelf nog
    // gemeld worden. meldResultaatAanMarilyn() faalt zelf nooit fataal (zie de eigen try/catch).
    await meldResultaatAanMarilyn();

    // Harde teardown-assertie: cleanup moet 100% zijn, anders faalt de hele suite (exitcode 1) —
    // ongeacht of de rest van de matrix slaagde. "Als cleanup niet volledig 0 is: TEST = FAIL."
    for (const r of cleanupResultaten) expect(r.ok, r.stap + (r.detail ? ' — ' + r.detail : '')).toBe(true);
    expect(d1Ok, 'onafhankelijke D1-telling toont overal 0 testdata').toBe(true);
  });

  // ─────────────────────────────────── PLATFORMACCEPTATIE (S1.2) ──────────────────────────────────
  // Breaker-bevinding (23 sep 2026): deze suite loginde alle drie de rollen zonder ooit de verplichte,
  // server-side platformvoorwaarden-acceptatie (POST /mna/platformvoorwaarden/accepteren) te doen —
  // toonPlatformVoorwaardenPopup() (mna/06-schermen.js) blokkeert dan elke rolflow hieronder met een
  // modal die login() nooit wegklikt, dus elke test liep vast op een popup-time-out. De beveiligingsgate
  // zelf (worker/00d-platformvoorwaarden-gate.js) functioneerde correct; het ontbrak alleen aan de
  // testacceptatie.
  // Herstel (23 sep 2026, zelfde dag): de eerste fix deed de acceptatie zelf in een losse P2-test.
  // Een grep die alleen een andere test selecteert (bv. K5) selecteert dan nooit P2, en dus gebeurt de
  // acceptatie zelf ook nooit — elke andere gated aanroep loopt dan alsnog tegen 403
  // voorwaarden_niet_geaccepteerd i.p.v. de eigen verwachte status. Acceptatie gebeurt daarom nu
  // onvoorwaardelijk in beforeAll (na het aanmaken van de codes, vóór VOK), nooit meer alleen als
  // bijwerking van een filterbare test. P1/P2 hieronder zijn dunne asserties op het daar al vastgelegde
  // bewijs — ze bestaan nog steeds zodat de matrix/rapportage per rol zichtbaar blijft, maar de
  // acceptatie zelf hangt niet meer van hun selectie af.
  test.describe('Platformacceptatie', () => {
    // P1/P2 doen hier bewust GEEN eigen netwerkaanroepen meer — de acceptatie zelf gebeurt
    // onvoorwaardelijk in beforeAll (zie hierboven), zodat ze nooit van Playwrights testselectie
    // afhangen. Deze twee tests zijn dunne asserties op het daar al vastgelegde bewijs.
    test('P1 · negatief: /mna/traject/{code} geeft vóór acceptatie geen traject en akkoord:false', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const ok = !!p1Bewijs && p1Bewijs.status === 200 && p1Bewijs.geenTraject && p1Bewijs.akkoordOnwaar;
      record('VERKOPER', 'API', 'GET /mna/traject/{verkoper_code}', 'vóór platformacceptatie: geen dossier, akkoord onwaar', 'geen traject + platform_voorwaarden_akkoord:false', ok, JSON.stringify(p1Bewijs));
      expect(ok, 'server geeft vóór platformacceptatie geen trajectdata terug en een expliciet onware acceptatiestatus').toBe(true);
    });

    test('P2 · verkoper, koper en tussenpersoon accepteren de platformvoorwaarden (server-side gate)', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const alleOk = Array.isArray(p2Bewijs) && p2Bewijs.length === 3 && p2Bewijs.every((r) => r.ok);
      for (const r of (p2Bewijs || [])) {
        const rol = r.code === verkoperCode ? 'VERKOPER' : r.code === koperCode ? 'KOPER' : 'BEGELEIDER';
        record(rol, 'API', 'POST /mna/platformvoorwaarden/accepteren', 'platformvoorwaarden accepteren + status actueel (in beforeAll)', 'accepteren ok:true + status akkoord:true (zelfde versie)', r.ok, 'acceptStatus=' + r.acceptStatus + ' statusStatus=' + r.statusStatus);
      }
      expect(alleOk, 'verkoper, koper en tussenpersoon hebben de platformvoorwaarden geaccepteerd en de status geldt als actueel').toBe(true);
    });
  });

  // ─────────────────────── ACCEPTATIESTAP IN LOGIN (#21, 12 okt 2026) ───────────────────────
  // Bewezen fout (voorwaarden21-eerste-snellogin): een akkoord binnen SEC.LOGIN_COOLDOWN_MS na de
  // loginpoging sloot de oude popup, maar de directe lb.click() werd door secCanLogin() geweigerd —
  // S.code bleef leeg bij alle drie de rollen. Deze tests klikken bewust METEEN (geen wachten op de
  // cooldown, geen SEC-override) en eisen automatic_login=true. Elke rol kost twee echte
  // /mna/traject/-aanroepen (eerste poging + de ene hervatting), P4 nog één: 7 in totaal. Dat past
  // niet meer binnen het loginbudget van de gewone run (15 per 10 min per IP, zie PVW21_LIVE en V3),
  // dus deze tests draaien uitsluitend in de aparte run met KVM_PVW21_LIVE=1, in een eigen
  // 10-minutenvenster (niet direct na een gewone run vanaf hetzelfde IP).
  test.describe('Platformacceptatie in loginstap (#21)', () => {
    for (const [label, rol] of [['VERKOPER', 'verkoper'], ['KOPER', 'koper'], ['BEGELEIDER', 'tussenpersoon']]) {
      test('P3 · ' + rol + ': eerste snelle acceptatie binnen de cooldown → automatische login', async ({ page }) => {
        test.setTimeout(90000);
        test.skip(!PVW21_LIVE, 'Alleen in de aparte run met KVM_PVW21_LIVE=1 (loginbudget, zie bestandskop)');
        test.skip(!pvwSetupOk, 'Setup #21-traject mislukt — zie beforeAll');
        const code = pvwCodes[rol];
        const { tel, eerste, eersteStatus } = await startLoginMetTelling(page, code);
        await expect(page.locator('#pvw-ok')).toBeVisible({ timeout: 15000 });
        const stap = await leesAcceptatiestap(page);
        const tekstExact = !!eerste && eerste.platform_voorwaarden_akkoord === false && !!eerste.platform_voorwaarden_tekst
          && stap.tekst === eerste.platform_voorwaarden_tekst && stap.versie.includes('Versie ' + eerste.platform_voorwaarden_versie);
        const binnenCooldown = await page.evaluate(() => {
          const binnen = Date.now() - SEC.lastAttemptAt < SEC.LOGIN_COOLDOWN_MS;
          document.getElementById('pvw-ok').click();
          return binnen;
        });
        let automaticLogin = false;
        try { await page.waitForFunction((c) => !!(window.S && S.code === c && S.traject), code, { timeout: 20000 }); automaticLogin = true; } catch (e) {}
        const rolNa = await page.evaluate(() => window.S && S.rol).catch(() => null);
        let d1Rij = null;
        try { d1Rij = d1("SELECT versie, datum FROM mna_platform_akkoord WHERE traject_id='" + pvwTraject + "' AND rol='" + rol + "' AND code='" + (rol === 'verkoper' ? pvwTraject : code) + "'"); } catch (e) {}
        const d1Ok = Array.isArray(d1Rij) && d1Rij.length === 1 && !!eerste && d1Rij[0].versie === eerste.platform_voorwaarden_versie && Number(d1Rij[0].datum) > 0;
        const ok = tekstExact && stap.inLoginPaneel && stap.geenOverlay && binnenCooldown && automaticLogin && rolNa === rol && tel.accept === 1 && tel.login === 2 && d1Ok;
        if (automaticLogin && tel.accept === 1) pvwGeaccepteerd[rol] = eerste && eerste.platform_voorwaarden_versie;
        record(label, 'mna.html login', '#pvw-ok (stap in loginpaneel)', 'eerste acceptatie binnen cooldown → automatische login', 'automatic_login=true, 1 accept, 2 loginaanroepen, D1 versie gelijk', ok,
          'eersteStatus=' + eersteStatus + ' automatic_login=' + automaticLogin + ' rol=' + rolNa + ' binnenCooldown=' + binnenCooldown + ' tekstExact=' + tekstExact + ' inLoginPaneel=' + stap.inLoginPaneel + ' geenOverlay=' + stap.geenOverlay + ' accept=' + tel.accept + ' login=' + tel.login + ' d1Ok=' + d1Ok);
        expect(ok, rol + ': snelle eerste acceptatie leidt tot automatische login via de bestaande loginroute').toBe(true);
      });
    }

    test('P4 · herlogin met dezelfde versie vraagt geen nieuwe acceptatie', async ({ page }) => {
      test.setTimeout(90000);
      test.skip(!PVW21_LIVE, 'Alleen in de aparte run met KVM_PVW21_LIVE=1 (loginbudget, zie bestandskop)');
      test.skip(!pvwSetupOk || !pvwGeaccepteerd.verkoper, 'P3 verkoper niet geslaagd — geen eerdere acceptatie om op te herloggen');
      const { tel, eerste, eersteStatus } = await startLoginMetTelling(page, pvwCodes.verkoper);
      let ingelogd = false;
      try { await page.waitForFunction((c) => !!(window.S && S.code === c && S.rol === 'verkoper'), pvwCodes.verkoper, { timeout: 20000 }); ingelogd = true; } catch (e) {}
      const geenStap = (await page.locator('#pvw-stap').count()) === 0;
      const ok = ingelogd && geenStap && !!eerste && eerste.platform_voorwaarden_akkoord === true && eerste.platform_voorwaarden_versie === pvwGeaccepteerd.verkoper && tel.accept === 0 && tel.login === 1;
      record('VERKOPER', 'mna.html login', '#l-btn', 'herlogin zelfde versie', 'direct ingelogd, geen acceptatiestap, geen accept', ok, 'eersteStatus=' + eersteStatus + ' ingelogd=' + ingelogd + ' geenStap=' + geenStap + ' accept=' + tel.accept + ' login=' + tel.login);
      expect(ok, 'zelfde versie al geaccepteerd: geen herhaling van de acceptatie').toBe(true);
    });
  });

  // ─────────────────────────────────────────── VERKOPER ───────────────────────────────────────────
  test.describe('Verkoper', () => {
    test.beforeEach(() => { test.skip(PVW21_LIVE, PVW21_SKIP_REDEN); });

    test('V1 · inloggen met verkoper-code opent verkopersweergave', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, verkoperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 }).catch(() => {});
      const rol = await page.evaluate(() => window.S && S.rol).catch(() => null);
      const ok = rol === 'verkoper';
      record('VERKOPER', 'mna.html login', '#l-code/#l-btn', 'inloggen met verkoper-code', "S.rol === 'verkoper'", ok, 'kreeg ' + rol);
      expect(ok, 'verkoper-login geeft rol verkoper').toBe(true);
    });

    test('V2 · fase Financieel invullen, opslaan, wegnavigeren en teruglezen', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving (twee logins in deze test).
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const waarde1 = MARKER + '-V2-' + Math.floor(Math.random() * 100000);
      await login(page, verkoperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      const veld = page.locator('#df_omzet3');
      await expect(veld).toBeVisible({ timeout: 10000 });
      await veld.fill(waarde1);
      const saveResp = page.waitForResponse(r => r.url().includes('/mna/save') && r.request().method() === 'POST', { timeout: 10000 });
      await veld.blur(); // triggert schedSave() → saveCurrent() na 1200ms debounce
      let saveOk = false;
      try { const r = await saveResp; saveOk = r.ok(); } catch (e) { saveOk = false; }
      record('VERKOPER', 'Fase Financieel', '#df_omzet3', 'veld invullen + autosave (opslaan)', 'POST /mna/save 200', saveOk, saveOk ? '' : 'geen (succesvolle) save-request gezien');

      // Wegnavigeren (andere fase) + terug + herladen — bewijst persistentie, niet alleen client-state.
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'commercieel'); renderApp(); });
      await login(page, verkoperCode); // volledige herlaad = nieuwe sessie, geen browser-cache van S.data
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      const veldNa = page.locator('#df_omzet3');
      await expect(veldNa).toBeVisible({ timeout: 10000 });
      const waardeNa = await veldNa.inputValue();
      const teruglezenOk = waardeNa === waarde1;
      record('VERKOPER', 'Fase Financieel', '#df_omzet3', 'wegnavigeren + herladen + teruglezen', waarde1, teruglezenOk, 'kreeg ' + JSON.stringify(waardeNa));
      expect(teruglezenOk, 'opgeslagen waarde komt na herladen terug in de UI').toBe(true);
    });

    // V3 verifieert "teruglezen" via een rechtstreekse D1-query i.p.v. nóg een volledige
    // browser-herlogin — de /mna/traject/{code}-rolLogin-route heeft een eigen rate-limiter
    // (15 pogingen/10 min/IP, worker/11-mna-tekenen-beheer.js), die anders al bij een enkele
    // suite-run in de knel komt (V1+V2 gebruiken samen al 3 logins, K1/K3/K6/B1/B2/B3 nog 6
    // meer). V2 hierboven is en blijft de ENE canonieke, volledige UI→request→DB→UI-round-trip
    // (met een échte herlogin) — V3 bewijst specifiek "wijzigen werkt ook, niet alleen de eerste
    // keer" en heeft daar geen tweede browsersessie voor nodig: de D1-telling is een even
    // onafhankelijke, direct-tegen-de-database geverifieerde bron van waarheid.
    test('V3 · dezelfde waarde wijzigen en opnieuw opslaan (round-trip #2, D1-geverifieerd)', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const waarde2 = MARKER + '-V3-GEWIJZIGD-' + Math.floor(Math.random() * 100000);
      await login(page, verkoperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      const veld = page.locator('#df_omzet3');
      await expect(veld).toBeVisible({ timeout: 10000 });
      await veld.fill(waarde2);
      const saveResp = page.waitForResponse(r => r.url().includes('/mna/save') && r.request().method() === 'POST', { timeout: 10000 });
      await veld.blur();
      const saveOk = await saveResp.then(r => r.ok()).catch(() => false);
      let waardeNa = null;
      try {
        const rows = d1("SELECT data_json FROM mna_data WHERE id='" + trajectCode + "_financieel'");
        waardeNa = JSON.parse(rows[0].data_json).omzet3.value;
      } catch (e) {}
      const ok = saveOk && waardeNa === waarde2;
      record('VERKOPER', 'Fase Financieel', '#df_omzet3', 'waarde wijzigen + opnieuw opslaan (D1-verificatie)', waarde2, ok, 'saveOk=' + saveOk + ' D1 kreeg ' + JSON.stringify(waardeNa));
      expect(ok, 'gewijzigde waarde staat na opslaan in D1 (wijzigen werkt, niet alleen eerste keer)').toBe(true);
    });

    // test.setTimeout: Playwright's standaard per-test-timeout (30s, playwright.config.js) is te kort
    // voor een ECHTE AI-documentanalyse (10-30+ sec, zie CLAUDE.md "Technische valkuilen") — een test
    // die daardoor halverwege wordt afgebroken laat de browsercontext in een onbepaalde staat achter
    // en kan (gevonden tijdens het bouwen) stilzwijgend een latere save met lege/incomplete data
    // verzenden — geen productbug, wel een test-configuratiefout die downstream tests kan besmetten.
    test('V5 · document uploaden — echte AI-extractie vult een DD-veld [AI]', async ({ page }) => {
      test.setTimeout(90000);
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      test.skip(!DOE_AI, 'KVM_DOE_AI niet gezet — AI-stap overgeslagen (kost geld), zie bestandskop');
      // BELANGRIJK (18 sep 2026, gevonden tijdens het bouwen): "Jaaromzet jaar 3" laat de AI-extractie
      // het 'omzet3'-veld invullen — exact het veld waar K3/B3 verderop van afhangen (het
      // V3-GEWIJZIGD-merkteken). Alleen EBITDA noemen voorkomt deze botsing, zelfde reden als de
      // eerdere 'forecast'-keuze bij V6 hierboven.
      const tekst = 'Post,Bedrag\nEBITDA jaar 3,' + (300000 + Math.floor(Math.random() * 50000)) + '\n';
      const tmpFile = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'tests', '.tmp-3rollen-' + Date.now() + '.csv');
      fs.writeFileSync(tmpFile, tekst);
      try {
        await login(page, verkoperCode);
        await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
        await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
        const fileInput = page.locator('input[type="file"][multiple]');
        await expect(fileInput).toBeAttached({ timeout: 10000 });
        const uploadResp = page.waitForResponse(r => r.url().includes('/mna/document/upload') && r.request().method() === 'POST', { timeout: 60000 });
        await fileInput.setInputFiles(tmpFile);
        let uploadOk = false, detail = '';
        try {
          const r = await uploadResp;
          const body = await r.json().catch(() => null);
          uploadOk = r.ok() && !!(body && body.ok && body.doc_id);
          detail = uploadOk ? '' : JSON.stringify(body).slice(0, 200);
        } catch (e) { detail = e.message; }
        record('VERKOPER', 'Fase Financieel', 'input[type=file] "Document toevoegen"', 'document uploaden + AI-extractie', 'ok:true + doc_id', uploadOk, detail);
        expect(uploadOk, 'documentupload + AI-extractie geeft ok:true + doc_id terug').toBe(true);
      } finally {
        fs.rmSync(tmpFile, { force: true });
      }
    });

    // BELANGRIJK (18 sep 2026, gevonden tijdens het bouwen): POST /mna/save VERVANGT data_json van de
    // hele fase (server-side `data_json=excluded.data_json`, geen merge — worker/11-mna-tekenen-
    // beheer.js: de client (getDataForFase()) is verantwoordelijk voor het meesturen van ALLE velden
    // van de fase, niet alleen het gewijzigde). De eerste versie van deze test stuurde alleen
    // {omzet3:{...}}, wat niet alleen zijn eigen veld raakte maar het HELE data_json overschreef —
    // en zo stilzwijgend het 'V3-GEWIJZIGD'-merkteken wiste dat K3/B3 verderop nodig hebben. Fix,
    // twee delen: (1) een ANDER veld ('forecast', door niets anders in deze suite gelezen) i.p.v.
    // omzet3, en (2) de bestaande data_json eerst ophalen en meesturen (zoals de echte UI ook doet),
    // zodat deze race-test geen andere velden van hetzelfde gedeelde testtraject wist.
    test('V6 · twee snelle wijzigingen na elkaar — geen corruptie, laatste waarde wint', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const waardeA = MARKER + '-V6-A';
      const waardeB = MARKER + '-V6-B-' + Date.now();
      await login(page, verkoperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      // Een mislukte D1-lezing niet inslikken: met een leeg blok overschrijft de save de eerder ingevulde velden.
      const rows0 = d1("SELECT data_json FROM mna_data WHERE id='" + trajectCode + "_financieel'");
      const bestaand = JSON.parse((rows0[0] && rows0[0].data_json) || '{}');
      // Twee rechtstreekse /mna/save-aanroepen vlak na elkaar (zelfde bewuste, gerichte aanpak als de
      // bestaande cross-entiteit-race-test) — geen sleep ertussen, reproduceert een dubbelklik/snel-
      // wijzigen-scenario zonder op een échte debounce-timing te moeten gokken.
      await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'financieel', data_json: Object.assign({}, bestaand, { forecast: { value: waardeA, label: 'Omzetforecast komend jaar' } }), checklist_json: {} } });
      await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'financieel', data_json: Object.assign({}, bestaand, { forecast: { value: waardeB, label: 'Omzetforecast komend jaar' } }), checklist_json: {} } });
      const rows = d1("SELECT data_json FROM mna_data WHERE id='" + trajectCode + "_financieel'");
      let eindwaarde = null, omzet3Nog = null;
      try { const dj = JSON.parse(rows[0].data_json); eindwaarde = dj.forecast.value; omzet3Nog = dj.omzet3 && dj.omzet3.value; } catch (e) {}
      const ok = eindwaarde === waardeB && typeof omzet3Nog === 'string' && omzet3Nog.includes('V3-GEWIJZIGD');
      record('VERKOPER', 'Fase Financieel', '#df_forecast (API, dubbele wijziging)', 'twee snelle wijzigingen na elkaar', waardeB + ' (laatste wint, omzet3 blijft intact)', ok, 'forecast=' + JSON.stringify(eindwaarde) + ' omzet3=' + JSON.stringify(omzet3Nog));
      expect(ok, 'laatste van twee snel opeenvolgende saves wint, geen interleaving/corruptie, andere velden blijven intact').toBe(true);
    });

    test('V7 · negatief: verkoper krijgt geen toegang tot een begeleider-only AI-route', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const r = await api('POST', '/mna/teaser/genereer', { body: { code: verkoperCode } });
      const ok = r.status === 401 || r.status === 403;
      record('VERKOPER', 'API', 'POST /mna/teaser/genereer', 'verkoper roept begeleider-only route aan', '401/403', ok, 'kreeg status ' + r.status);
      expect(ok, 'verkoper-code wordt geweigerd op een begeleider-only AI-route').toBe(true);
    });
  });

  // ─────────────────────────────────────────── KOPER ───────────────────────────────────────────
  test.describe('Koper', () => {
    test.beforeEach(() => { test.skip(PVW21_LIVE, PVW21_SKIP_REDEN); });

    test('K1 · inloggen met koper-code opent koperweergave, geen begeleider-knoppen', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, koperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 }).catch(() => {});
      const rol = await page.evaluate(() => window.S && S.rol).catch(() => null);
      const geenBegeleiderKnop = (await page.locator('#bg-nda-composer-actie').count()) === 0;
      const ok = rol === 'koper' && geenBegeleiderKnop;
      record('KOPER', 'mna.html login', '#l-code/#l-btn', 'inloggen met koper-code', "S.rol === 'koper', geen begeleider-knoppen", ok, 'rol=' + rol + ' geenBegeleiderKnop=' + geenBegeleiderKnop);
      expect(ok, 'koper-login geeft rol koper zonder begeleider-knoppen').toBe(true);
    });

    test('K2 · negatief: vóór vrijgave ziet koper geen DD-data', async ({ page }) => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const voor = await api('GET', '/mna/entiteiten/' + koperCode);
      const ok = Array.isArray(voor.json) && voor.json.length === 0;
      record('KOPER', 'API', 'GET /mna/entiteiten/{koper_code}', 'koper vóór vrijgave', 'lege lijst', ok, JSON.stringify(voor.json).slice(0, 100));
      expect(ok, 'koper ziet geen data vóór expliciete vrijgave').toBe(true);
    });

    test('K3 · ná vrijgave door begeleider ziet koper de daadwerkelijke waarde op het scherm', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      // N-81-patroon (26 sep 2026, derde keer aangetroffen — eerder al gefixt in tests/e2e-
      // crosspath-fixes.mjs): deze testtraject is via /adviseur/create aangemaakt (extern, niet
      // is_eigen) — sinds de 25-sep-muur op /mna/koper-categorieen/ (SECURITY-INVARIANTS.md #9)
      // wordt een ADMIN_KEY-aanroep hier terecht geweigerd (403). Gebruik de eigen tussen_code van
      // dit traject, exact zoals een echte begeleider dat zou doen — geen muur omzeilen, gewoon de
      // juiste sleutel voor deze rol.
      const zet = await api('POST', '/mna/koper-categorieen/' + trajectCode + '?force=1', { headers: { 'x-tussen-key': tussenCode }, body: { categorieen: ['financieel'] } });
      let vrijgaveOk = !!(zet.json && zet.json.koper_vrijgegeven === 1);
      // N-151 (besluit Marcel 29-10-2026): een vrijgave geeft pas toegang na een geldige NDA. Eerst negatief bewijzen
      // (vrijgave zonder NDA → nog geen data), dan de NDA via de bestaande documentflow laten ondertekenen door de koper.
      const zonderNda = await api('GET', '/mna/entiteiten/' + koperCode);
      const negOk = Array.isArray(zonderNda.json) && zonderNda.json.length === 0;
      record('KOPER', 'API', 'GET /mna/entiteiten/{koper_code}', 'vrijgave zonder geldige NDA', 'nog geen data (N-151)', negOk, JSON.stringify(zonderNda.json).slice(0, 80));
      const BH = { 'x-tussen-key': tussenCode }, KH = { 'x-tussen-key': koperCode };
      // Versturen vereist een echt koper-adres (isEchtEmail weigert .test); zelfde precedent als tests/e2e-tos-review.mjs:
      // alleen voor deze stap het koper-adres op het Resend-testadres (delivered@resend.dev) zetten: geldig voor isEchtEmail, maar niemand ontvangt een mail (N-170).
      const upd = await api('POST', '/adviseur/traject/update/' + trajectCode, { body: { email, wachtwoord: WW,
        kantoor_naam: '🔒 ' + MARKER + ' BV', contact_naam: 'E2E Verkoper', contact_email: 'v' + email,
        koper_naam: 'E2E Koper Tegenpartij BV', koper_contact: 'E2E Koper', koper_email: 'delivered@resend.dev' } });
      await api('POST', '/mna/tos/activeer/' + trajectCode, { headers: BH }); // documentflow eerst activeren (idempotent)
      const mk = await api('POST', '/mna/tos/document', { headers: BH, body: { profile: 'NDA' } });
      const ndaId = mk.json && mk.json.document_id;
      const stappen = [!!(upd.json && upd.json.ok), !!ndaId];
      if (ndaId) {
        stappen.push((await api('POST', '/mna/tos/document/' + ndaId + '/review-alles', { headers: BH, body: { naam: 'Synth Jurist', hoedanigheid: 'advocaat' } })).status === 200);
        stappen.push((await api('POST', '/mna/tos/document/' + ndaId + '/finaliseer', { headers: BH })).status === 200);
        const vst = await api('POST', '/mna/tos/document/' + ndaId + '/verstuur', { headers: BH, body: { adressaten: ['koper'] } });
        // N-155: bij een mislukte verzending de status en foutmelding in het rapport (geen herhaalpoging, de fout blijft zichtbaar).
        stappen.push(vst.status === 200); if (vst.status !== 200) stappen.push('verstuur ' + vst.status + ' ' + JSON.stringify(vst.json).slice(0, 300));
        for (const H of [KH]) stappen.push(((await api('POST', '/mna/tos/document/' + ndaId + '/reageren', { headers: H, body: { actie: 'akkoord' } })).json || {}).ok === true);
        stappen.push(((await api('POST', '/mna/teken', { body: { code: koperCode, document: 'nda', naam: 'Synth Koper Tekenaar' } })).json || {}).ok === true);
      }
      const ndaOk = stappen.every((x) => x === true);
      record('KOPER', 'API', 'NDA-documentflow + POST /mna/teken (koper)', 'koper tekent de NDA zelf op het platform', 'geldige NDA', ndaOk, JSON.stringify(stappen) + (ndaId ? '' : ' aanmaken: ' + mk.status + ' ' + JSON.stringify(mk.json).slice(0, 160)));
      vrijgaveOk = vrijgaveOk && negOk && ndaOk;
      record('BEGELEIDER', 'API (begeleider)', 'POST /mna/koper-categorieen/{code}', "categorie 'financieel' vrijgeven voor koper", 'koper_vrijgegeven: 1', vrijgaveOk, JSON.stringify(zet.json).slice(0, 150));
      await login(page, koperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'koper', null, { timeout: 15000 });
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      // Zoekt naar het V3-merkteken (laatst gezette waarde) — bewijst dat koper en verkoper naar
      // dezelfde, actuele data kijken, geen kale JSON-aanwezigheid maar echte scherminhoud.
      const zichtbaar = await page.getByText(new RegExp(MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-V3-GEWIJZIGD')).count();
      const ok = vrijgaveOk && zichtbaar > 0;
      record('KOPER', 'Fase Financieel', 'scherm', 'ná vrijgave: echte waarde zichtbaar', 'waarde uit V3 zichtbaar op scherm', ok, 'gevonden=' + zichtbaar);
      expect(ok, 'koper ziet de daadwerkelijke, actuele waarde ná vrijgave').toBe(true);
    });

    test('K4 · koper stelt een Q&A-vraag, terugleesbaar gekoppeld aan het traject', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const vraagtekst = MARKER + '-K4-Q&A-vraag';
      const post = await api('POST', '/mna/qa/' + koperCode, { body: { vraag: vraagtekst, fase_id: 'financieel', gesteld_door: 'E2E Koper', type: 'vraag' } });
      const postOk = !!(post.json && post.json.ok && post.json.vraag_nr);
      const lijst = await api('GET', '/mna/qa/' + tussenCode);
      const teruggevonden = Array.isArray(lijst.json) && lijst.json.some(q => q.vraag === vraagtekst);
      const ok = postOk && teruggevonden;
      record('KOPER', 'Q&A', 'POST /mna/qa/{koper_code}', 'vraag stellen + terugleesbaar voor begeleider', 'vraag_nr + terugvindbaar in GET /mna/qa', ok, 'postOk=' + postOk + ' teruggevonden=' + teruggevonden);
      expect(ok, 'Q&A-vraag van koper is opgeslagen en terugleesbaar').toBe(true);
    });

    test('K5 · negatief: koper krijgt geen toegang tot een begeleider-only route', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const r = await api('GET', '/mna/waardering/geschiedenis/' + koperCode);
      const ok = r.status === 401;
      record('KOPER', 'API', 'GET /mna/waardering/geschiedenis/{koper_code}', 'koper roept begeleider-only route aan', '401', ok, 'kreeg status ' + r.status);
      expect(ok, 'koper-code wordt geweigerd op een begeleider-only route').toBe(true);
    });

    test('K6 · refresh na login houdt rol en sessie consistent', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, koperCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'koper', null, { timeout: 15000 });
      await page.reload();
      await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 }).catch(() => {});
      const rolNaReload = await page.evaluate(() => window.S && S.rol).catch(() => null);
      // Na een kale reload (zonder code in de URL) verwacht de app een nieuwe login — geen crash en
      // geen stille rolwissel is wat hier telt, niet per se "blijft ingelogd".
      const geenCrash = await page.locator('body').count() > 0;
      const geenVerkeerdeRol = rolNaReload !== 'verkoper' && rolNaReload !== 'tussenpersoon';
      const ok = geenCrash && geenVerkeerdeRol;
      record('KOPER', 'Sessie', 'page reload', 'refresh na login', 'geen crash, geen roldowngrade/-upgrade', ok, 'rolNaReload=' + rolNaReload);
      expect(ok, 'refresh veroorzaakt geen crash of onbedoelde rolwissel').toBe(true);
    });
  });

  // ─────────────────────────────────────────── BEGELEIDER ───────────────────────────────────────────
  test.describe('Begeleider', () => {
    test.beforeEach(() => { test.skip(PVW21_LIVE, PVW21_SKIP_REDEN); });

    test('B1 · inloggen met tussen_code opent dashboard met documentknoppen', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, tussenCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
      const rol = await page.evaluate(() => window.S && S.rol).catch(() => null);
      // isVisible() wacht NIET (directe snapshot) — de begeleider-dashboard-render start pas ná
      // S.rol, dus expect(...).toBeVisible() (met auto-retry) i.p.v. een race-gevoelige istante check.
      const knop = page.locator('#bg-nda-composer-actie');
      // Design 2.0 (N-174 R1): de documentkaarten staan in het eigen Journey-scherm, bij hun fase. Zonder de
      // schakelaar (productie) blijft deze test exact zoals hij was.
      await openBegeleiderKaart(page, 'bg-nda-composer-actie');
      let knopZichtbaar = false;
      try { await expect(knop).toBeVisible({ timeout: 10000 }); knopZichtbaar = true; } catch (e) {}
      // B6-voorwaarde zonder AI (13-11-2026): de risicoraamwerk-kaart is via dezelfde route zichtbaar en klikbaar.
      await openBegeleiderKaart(page, 'bg-risicoraamwerk-actie');
      let rrZichtbaar = false;
      try { await expect(page.locator('#bg-risicoraamwerk-actie')).toBeVisible({ timeout: 10000 }); rrZichtbaar = true; } catch (e) {}
      expect(rrZichtbaar, 'risicoraamwerk-kaart bereikbaar via Journey (voorwaarde B6)').toBe(true);
      const ok = rol === 'tussenpersoon' && knopZichtbaar;
      record('BEGELEIDER', 'mna.html login', '#l-code/#l-btn', 'inloggen met tussen_code', "S.rol === 'tussenpersoon', dashboard zichtbaar", ok, 'rol=' + rol + ' knopZichtbaar=' + knopZichtbaar);
      expect(ok, 'begeleider-login opent het dashboard').toBe(true);
    });

    // Checklist-round-trip verplaatst van verkoper naar begeleider (18 sep 2026, gevonden tijdens het
    // bouwen van deze test): de "Checklist (intern)"-sectie rendert per ontwerp UITSLUITEND voor
    // isTussen() (begeleider) — nooit voor verkoper/koper (mna/06-schermen.js:594,
    // `if(isTussen()||(!isVerkoper()&&!isKoper()))`). Dit was een aanname-fout in de eerste versie van
    // deze test, geen productbug. Fase 'commercieel' i.p.v. 'financieel': saveCurrent() blokkeert
    // begeleider-schrijfacties specifiek op fase Financieel (zie B4 hieronder) — de checklist zou daar
    // dus ALTIJD client-side blijven hangen zonder ooit een echte D1-write te doen.
    test('B2 · checklist-item aanvinken op fase Commercieel, D1-geverifieerd', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, tussenCode);
      await wachtOpBegeleiderDashboard(page);
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'commercieel'); renderApp(); });
      const item = page.locator('.chk-item[data-key]').first();
      await expect(item).toBeVisible({ timeout: 10000 });
      const key = await item.getAttribute('data-key');
      // BELANGRIJK (18 sep 2026, gevonden tijdens het bouwen): de klik-handler
      // (mna/06-schermen.js) roept saveCurrent() vóórdat S.checked wordt omgezet
      // (`onclick=function(){saveCurrent();S.checked[key]=!S.checked[key];renderApp();}`) — de klik
      // zelf verstuurt dus de vorige (ongewijzigde) staat; pas de EERSTVOLGENDE save bevat de
      // omgewisselde waarde. In de echte UI gebeurt die vervolgens vanzelf bij de volgende
      // fase-wissel; deze test roept 'm expliciet aan om hetzelfde te bewijzen zonder een extra
      // navigatiestap te hoeven simuleren. Geen productbug — wel een niet-vanzelfsprekend
      // opslagmoment, dus expliciet gedocumenteerd.
      await item.click();
      const saveResp = page.waitForResponse(r => r.url().includes('/mna/save') && r.request().method() === 'POST', { timeout: 10000 });
      await page.evaluate(() => { saveCurrent(); });
      const saveOk = await saveResp.then(r => r.ok()).catch(() => false);
      let checkedNa = false;
      // BELANGRIJK (18 sep 2026, gevonden tijdens het bouwen): checklist_json is server-side genest
      // als {items:{"0":bool,...}, redflags:{"0":bool,...}} met de KALE index als sleutel
      // (getChecklistForFase(), mna/02-state-opslag-documenten.js) — data-key op het element is de
      // SAMENGESTELDE 'faseId_index'-vorm (bijv. 'commercieel_0'), alleen gebruikt in de client-kant
      // S.checked-map. Eerste versie van deze test keek op de samengestelde sleutel rechtstreeks in
      // het opgeslagen object en vond dus altijd niets — test-bug, geen productbug.
      try {
        const rows = d1("SELECT checklist_json FROM mna_data WHERE id='" + trajectCode + "_commercieel'");
        const idx = key.split('_').pop();
        checkedNa = !!JSON.parse(rows[0].checklist_json).items[idx];
      } catch (e) {}
      const ok = saveOk && checkedNa;
      record('BEGELEIDER', 'Fase Commercieel', '.chk-item[data-key]', 'checklist-item aanvinken (D1-verificatie)', 'checklist_json[key] === true in D1', ok, 'key=' + key + ' saveOk=' + saveOk + ' checkedNa=' + checkedNa);
      expect(ok, 'checklist-vinkje is server-side (D1) vastgelegd').toBe(true);
    });

    // Leest S.data van de AL INGELOGDE pagina (geen tweede /mna/traject/-aanroep nodig — die route
    // deelt de login-rate-limiter met login(); zie de toelichting bij V3 hierboven) — bewijst
    // bovendien preciezer wat gevraagd wordt: dat het reeds geladen dashboard de actuele waarde toont.
    test('B3 · begeleider ziet dezelfde, actuele verkoperwaarde (cross-role leesconsistentie)', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      await login(page, tussenCode);
      await wachtOpBegeleiderDashboardMetDiagnose(page, tussenCode);
      // S.data bevat de veldwaarden van de HUIDIGE fase/entiteit voor de ingelogde rol; begeleider
      // opent zonder expliciete fase-navigatie niet automatisch 'financieel', dus die fase eerst
      // selecteren (zelfde navigatiepatroon als de andere rollen hierboven) en dan direct uit S.data lezen.
      await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
      // Wacht tot de fasegegevens er zijn (het dashboard tekent kort na het inloggen nog één keer opnieuw).
      await page.waitForFunction(() => window.S && S.data && S.data['financieel_omzet3'], null, { timeout: 10000 }).catch(() => {});
      const veldWaarde = await page.evaluate(() => (window.S && S.data && S.data['financieel_omzet3']) || null).catch(() => null);
      const ok = typeof veldWaarde === 'string' && veldWaarde.includes(MARKER) && veldWaarde.includes('V3-GEWIJZIGD');
      record('BEGELEIDER', 'Dashboard', 'S.data (al ingelogde sessie)', "verkoper's laatste waarde bekijken", 'zelfde waarde als V3', ok, 'kreeg ' + JSON.stringify(veldWaarde));
      expect(ok, 'begeleider ziet dezelfde, actuele data als de verkoper zojuist opsloeg').toBe(true);
    });

    test('B4 · gesprek vastleggen, terugleesbaar op het scherm na herladen', async ({ page }) => {
      test.setTimeout(90000); // marge boven de bestaande 15s-login- en 15s-UI-wachttijd tegen een echte stagingomgeving.
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      const verslagMarker = MARKER + '-B4-gespreksverslag';
      await login(page, tussenCode);
      await wachtOpBegeleiderDashboardMetDiagnose(page, tussenCode);
      // BELANGRIJK (18 sep 2026, gevonden tijdens het bouwen): #bg-gesprek-actie zit in een
      // standaard-INGEKLAPTE accordionsectie ("Communicatie", data-sec="comm",
      // mna/04-begeleider-dashboard.js:972, `style="display:none"` totdat de kop wordt aangeklikt).
      // Geen productbug — het is bewust een ingeklapt paneel — maar deze test moet de sectie eerst
      // openklappen, exact zoals een echte gebruiker dat ook doet.
      // UX 05-11-2026: Communicatie is een eigen scherm (menu links); daar staat de sectie al open.
      await page.locator('#mt-zij [data-mt-naar="communicatie"]').click();
      await page.locator('#bg-gesprek-actie').click();
      await expect(page.locator('#bgg-verslag')).toBeVisible({ timeout: 10000 });
      await page.locator('#bgg-deelnemers').fill('E2E Regressietest');
      await page.locator('#bgg-verslag').fill(verslagMarker);
      const saveResp = page.waitForResponse(r => r.url().includes('/mna/admin/gesprekken/') && r.request().method() === 'POST', { timeout: 10000 });
      await page.locator('#bgg-ok').click();
      let saveOk = false;
      try { const r = await saveResp; saveOk = r.ok(); } catch (e) {}
      // laadBgGesprekken() ververst automatisch na een geslaagde save (zie mna/04-begeleider-dashboard.js)
      // — maar dat is een TWEEDE, aparte async GET-aanroep ná de save. .count() controleert de DOM
      // direct (geen auto-retry, zelfde valkuil als eerder bij B1's .isVisible()) en kan dus vóór die
      // verversing klaar is een terecht 0 teruggeven. expect(...).toBeVisible() wacht/herprobeert wel.
      let gevonden = 0;
      try { await expect(page.getByText(verslagMarker.slice(0, 50))).toBeVisible({ timeout: 10000 }); gevonden = 1; } catch (e) {}
      const ok = saveOk && gevonden > 0;
      record('BEGELEIDER', 'Gesprekken', '#bg-gesprek-actie → #bgg-ok', 'gesprek vastleggen + teruglezen op scherm', 'verslag zichtbaar in #bg-gesprekken-sectie', ok, 'saveOk=' + saveOk + ' gevonden=' + gevonden);
      expect(ok, 'vastgelegd gesprek is direct terugleesbaar op het scherm').toBe(true);
    });

    test('B5 · B-FIN: begeleider slaat fase Financieel zelf op (herkomst: ingevoerd door adviseur); koper blijft geweigerd', async () => {
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      // Besluit Marcel 18-12-2026 (B-FIN): de adviseur voert financiële brongegevens zelf in. Bestaande velden blijven
      // staan (de opslag vervangt het faseblok, dus eerst de huidige stand lezen); de herkomst moet de adviseur tonen.
      // Een mislukte D1-lezing niet inslikken: met een leeg blok overschrijft de save de eerder ingevulde velden.
      const rows0 = d1("SELECT data_json FROM mna_data WHERE id='" + trajectCode + "_financieel'");
      const bestaand = JSON.parse((rows0[0] && rows0[0].data_json) || '{}');
      const waarde = 'B-FIN ' + Date.now();
      const r = await api('POST', '/mna/save', { headers: { 'x-tussen-key': tussenCode }, body: { code: tussenCode, fase_id: 'financieel', data_json: Object.assign({}, bestaand, { b5_adviseur: { value: waarde, label: 'B5 adviseursinvoer' } }), checklist_json: {} } });
      const h = await api('GET', '/mna/financieel/herkomst/' + tussenCode, { headers: { 'x-tussen-key': tussenCode } });
      const v = h.json && (h.json.velden || []).find((x) => x.veld_label === 'B5 adviseursinvoer');
      const rk = await api('POST', '/mna/save', { body: { code: koperCode, fase_id: 'financieel', data_json: { omzet3: { value: 'MAG-NIET', label: 'Omzet jaar 3' } }, checklist_json: {} } });
      const ok = r.status === 200 && !!v && v.status === 'ingevoerd_door_adviseur' && rk.status === 403;
      record('BEGELEIDER', 'API', 'POST /mna/save (fase financieel) + GET herkomst', 'adviseur voert financieel in; koper probeert te schrijven', '200 + ingevoerd_door_adviseur; koper 403', ok, 'save ' + r.status + ', herkomst ' + (v && v.status) + ', koper ' + rk.status);
      expect(ok, 'adviseur mag Financieel opslaan met zichtbare herkomst; koper geweigerd').toBe(true);
    });

    test('B6 · risicoraamwerk genereren — echte AI-inhoud, geen placeholder [AI]', async ({ page }) => {
      test.setTimeout(200000); // zelfde reden als V5 hierboven — 30s standaard is te kort voor een echte AI-generatie
      test.skip(!setupOk, 'Setup mislukt — zie beforeAll');
      test.skip(!DOE_AI, 'KVM_DOE_AI niet gezet — AI-stap overgeslagen (kost geld), zie bestandskop');
      await login(page, tussenCode);
      await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
      await openBegeleiderKaart(page, 'bg-risicoraamwerk-actie');
      await expect(page.locator('#bg-risicoraamwerk-actie')).toBeVisible({ timeout: 10000 });
      const genResp = page.waitForResponse(r => r.url().includes('/mna/risicoraamwerk/genereer') && r.request().method() === 'POST', { timeout: 170000 }); // app wacht zelf tot 180 s (fetchMetTimeout in mna/04)
      await page.locator('#bg-risicoraamwerk-actie').click();
      // Acceptatie 11-12-2026: eenmalige kennisname vóór de eerste generatie in de sessie (geen naamveld).
      await page.locator('#kennisname-ok').click({ timeout: 15000 });
      let genOk = false;
      try { const r = await genResp; genOk = r.ok(); } catch (e) {}
      await page.waitForFunction(() => {
        const out = document.getElementById('bg-doc-out');
        return out && /SWOT/.test(out.innerHTML) && /PESTEL/.test(out.innerHTML);
      }, null, { timeout: 15000 }).catch(() => {});
      const html = await page.locator('#bg-doc-out').innerHTML().catch(() => '');
      const echteInhoud = /SWOT/.test(html) && /PESTEL/.test(html);
      const ok = genOk && echteInhoud;
      record('BEGELEIDER', 'Risicoraamwerk', '#bg-risicoraamwerk-actie', 'AI-documentgeneratie', 'SWOT/PESTEL-secties met echte inhoud in #bg-doc-out', ok, 'genOk=' + genOk + ' echteInhoud=' + echteInhoud);
      expect(ok, 'risicoraamwerk-generatie levert echte, gestructureerde inhoud op').toBe(true);
    });
  });
});

// ─────────────── ACCEPTATIESTAP #21 — NEGATIEVE/RANDGEVALLEN (gesimuleerde worker) ───────────────
// Versiewijziging, 401/403/500/ongeldige JSON/netwerkfout, dubbelklik en contextwissel zijn op staging
// niet deterministisch op te wekken zonder backend- of datawijziging. Daarom hier de echte mna.html in
// Chromium met route-interceptie op uitsluitend de worker-origin: geen enkel verzoek bereikt
// staging, geen echte codes of klantdata. Bewijst alleen het clientgedrag; de echte serverreis staat
// in P3/P4 hierboven. SEC blijft ongemoeid: de tests wachten de echte cooldown af.
const PVW_MOCK_CODE = 'PVWMOCK21';
const PVW_MOCK_TEKST = 'Synthetische platformvoorwaarden (testfixture).\nArtikel 1 · Vertrouwelijkheid.';

async function simuleerWorker(page, opties) {
  const st = Object.assign({ versie: '9.0', geaccepteerd: null, login: 0, accept: 0, loginFout: () => false }, opties);
  if (!st.accepteer) st.accepteer = () => ({ status: 200, json: { ok: true, versie: st.versie } });
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, x-tussen-key, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  const antwoord = (route, status, body) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: typeof body === 'string' ? body : JSON.stringify(body) });
  const origin = new URL(WORKER).origin;
  await page.route((url) => url.origin === origin, async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname;
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (p === '/mna/traject/' + PVW_MOCK_CODE && req.method() === 'POST') {
      st.login++;
      if (st.loginFout(st.login)) return antwoord(route, 500, { error: 'fixture: serverfout' });
      if (st.geaccepteerd !== st.versie) {
        return antwoord(route, 200, { ok: true, rol: 'tussenpersoon', platform_voorwaarden_akkoord: false, platform_voorwaarden_versie: st.versie, platform_voorwaarden_tekst: PVW_MOCK_TEKST + '\nVersie ' + st.versie });
      }
      return antwoord(route, 200, { ok: true, rol: 'tussenpersoon', data: [], platform_voorwaarden_akkoord: true, platform_voorwaarden_versie: st.versie,
        traject: { id: PVW_MOCK_CODE, kantoor_naam: 'Synth Kantoor BV', sector: 'accountancy', traject_type: 'Verkoop', status: 'actief', begeleider_naam: 'Synth Begeleider', koper_categorieen: null, koper_vrijgegeven: 0 } });
    }
    if (p === '/mna/platformvoorwaarden/accepteren' && req.method() === 'POST') {
      st.accept++;
      const a = st.accepteer(st.accept);
      if (a.wacht) await new Promise((r) => setTimeout(r, a.wacht));
      if (a.netwerk) return route.abort('failed');
      if (a.status === 200 && a.json && a.json.ok === true) st.geaccepteerd = st.versie;
      return antwoord(route, a.status, a.ruw !== undefined ? a.ruw : a.json);
    }
    if (p === '/mna/vok/status') return antwoord(route, 200, { getekend: true, geen_herteken_bij_versiebump: true });
    return antwoord(route, 404, { error: 'fixture: onbekend' });
  });
  return st;
}

async function startGesimuleerdeLogin(page) {
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(PVW_MOCK_CODE);
  await page.locator('#l-btn').click();
  await expect(page.locator('#pvw-ok')).toBeVisible({ timeout: 10000 });
}
const gesimuleerdIngelogd = (page) => page.evaluate((c) => !!(window.S && S.code === c && S.rol === 'tussenpersoon'), PVW_MOCK_CODE);
// Ruim voorbij de bestaande SEC-cooldown (2000 ms) wachten: een eventuele (onterechte) hervatting
// zou dan al zichtbaar zijn in de logintelling.
const naCooldown = (page) => page.waitForTimeout(2600);

test.describe('Acceptatiestap #21 · randgevallen (gesimuleerde worker)', () => {
  test('S1 · gewijzigde versie vereist opnieuw acceptatie in de loginstap, daarna automatische login', async ({ page }) => {
    const st = await simuleerWorker(page, { versie: '9.1', geaccepteerd: '9.0' });
    await startGesimuleerdeLogin(page);
    const stap = await leesAcceptatiestap(page);
    expect(stap.tekst).toBe(PVW_MOCK_TEKST + '\nVersie 9.1');
    expect(stap.versie).toContain('Versie 9.1');
    expect(stap.inLoginPaneel && stap.geenOverlay).toBe(true);
    await page.locator('#pvw-ok').click();
    await page.waitForFunction((c) => !!(window.S && S.code === c), PVW_MOCK_CODE, { timeout: 10000 });
    expect(await gesimuleerdIngelogd(page)).toBe(true);
    expect({ login: st.login, accept: st.accept, geaccepteerd: st.geaccepteerd }).toEqual({ login: 2, accept: 1, geaccepteerd: '9.1' });
  });

  test('S2 · 401/403/500/ongeldige JSON/netwerkfout: fout zichtbaar, knop herbruikbaar, geen login; daarna wél', async ({ page }) => {
    test.setTimeout(60000);
    const fouten = [
      { naam: '401', status: 401, json: { error: 'Niet geautoriseerd' } },
      { naam: '403', status: 403, json: { error: 'Geen toegang' } },
      { naam: '500', status: 500, json: { error: 'Interne fout' } },
      { naam: 'ongeldige JSON', status: 200, ruw: 'geen-json{' },
      { naam: 'ok:false', status: 200, json: { ok: false, error: 'Code niet gevonden' } },
      { naam: 'netwerk', netwerk: true },
    ];
    const st = await simuleerWorker(page, { accepteer: (n) => fouten[n - 1] || { status: 200, json: { ok: true, versie: '9.0' } } });
    await startGesimuleerdeLogin(page);
    for (const f of fouten) {
      await page.locator('#pvw-ok').click();
      await expect(page.locator('#pvw-err'), f.naam + ': foutmelding zichtbaar').toBeVisible();
      await expect(page.locator('#pvw-ok'), f.naam + ': knop weer bruikbaar').toBeEnabled();
      expect((await page.locator('#pvw-err').innerText()).trim().length, f.naam + ': niet-lege melding').toBeGreaterThan(0);
    }
    await naCooldown(page);
    expect(await gesimuleerdIngelogd(page), 'geen login zonder geslaagde acceptatie').toBe(false);
    expect({ login: st.login, accept: st.accept, geaccepteerd: st.geaccepteerd }).toEqual({ login: 1, accept: fouten.length, geaccepteerd: null });
    await page.locator('#pvw-ok').click();
    await page.waitForFunction((c) => !!(window.S && S.code === c), PVW_MOCK_CODE, { timeout: 10000 });
    expect({ login: st.login, accept: st.accept }).toEqual({ login: 2, accept: fouten.length + 1 });
  });

  test('S3 · dubbelklik: één accept, precies één geplande hervatting', async ({ page }) => {
    const st = await simuleerWorker(page, { accepteer: () => ({ status: 200, json: { ok: true, versie: '9.0' }, wacht: 400 }) });
    await startGesimuleerdeLogin(page);
    await page.locator('#pvw-ok').dblclick();
    await page.evaluate(() => { const b = document.getElementById('pvw-ok'); if (b) b.click(); });
    await page.waitForFunction((c) => !!(window.S && S.code === c), PVW_MOCK_CODE, { timeout: 10000 });
    await naCooldown(page);
    expect({ login: st.login, accept: st.accept }).toEqual({ login: 2, accept: 1 });
  });

  test('S4 · contextwissel: andere code of hertekening annuleert de hervatting', async ({ page }) => {
    // a) Code gewijzigd terwijl de acceptatie onderweg is: stap weg, geen automatische login.
    const st = await simuleerWorker(page, { accepteer: () => ({ status: 200, json: { ok: true, versie: '9.0' }, wacht: 300 }) });
    await startGesimuleerdeLogin(page);
    await page.locator('#pvw-ok').click();
    await page.locator('#l-code').fill('ANDERE01');
    await naCooldown(page);
    expect(await page.locator('#pvw-stap').count()).toBe(0);
    expect(await page.evaluate(() => !!(window.S && S.code))).toBe(false);
    expect({ login: st.login, accept: st.accept }).toEqual({ login: 1, accept: 1 });

    // b) Na een geslaagde acceptatie, vóór de hervatting: scherm hertekend (navigatie) → geen hervatting.
    st.versie = '9.2';
    await page.locator('#l-code').fill(PVW_MOCK_CODE);
    await page.waitForFunction(() => Date.now() - SEC.lastAttemptAt >= SEC.LOGIN_COOLDOWN_MS);
    await page.locator('#l-btn').click();
    await expect(page.locator('#pvw-ok')).toBeVisible();
    await page.locator('#pvw-ok').click();
    await expect(page.locator('#pvw-status')).toBeVisible();
    await page.evaluate(() => renderApp());
    await naCooldown(page);
    expect(await page.evaluate(() => !!(window.S && S.code))).toBe(false);
    expect({ login: st.login, accept: st.accept }).toEqual({ login: 2, accept: 2 });
  });

  test('S5 · hervatte login faalt: fout zichtbaar en inlogknop herbruikbaar', async ({ page }) => {
    const st = await simuleerWorker(page, { loginFout: (n) => n === 2 });
    await startGesimuleerdeLogin(page);
    await page.locator('#pvw-ok').click();
    await expect(page.locator('#l-err')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#l-btn')).toBeEnabled();
    expect(await gesimuleerdIngelogd(page)).toBe(false);
    await page.waitForFunction(() => Date.now() - SEC.lastAttemptAt >= SEC.LOGIN_COOLDOWN_MS);
    await page.locator('#l-btn').click();
    await page.waitForFunction((c) => !!(window.S && S.code === c), PVW_MOCK_CODE, { timeout: 10000 });
    expect({ login: st.login, accept: st.accept }).toEqual({ login: 3, accept: 1 });
  });
});
