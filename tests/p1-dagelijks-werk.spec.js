// P1 integrale browsertest dagelijkse werkplek (nachtopdracht Marcel 10/11-12-2026, ACCEPT-019 / ACCEPT-020 / KVM-036).
// Echte staging-backend (geen route-interceptie), vers synthetisch adviseursaccount (kantoor-van-één, eigenaar), MFA alleen
// voor dit stagingaccount uit (tests/lib.mjs, weigert productie). Geen communicatie: staging verstuurt niets en alle
// adressen zijn .invalid. Ruimt account en trajecten op.
// Fase 1: alle menu-onderdelen (Kantoor + Mijn werkruimte) op 1440x900: scherm laadt, geen consolefouten of mislukte
// backendaanroepen, geen horizontaal scrollen; paginahoogte wordt vastgelegd (compactheid).
// Draaien: set -a; . tests/.env.staging.local; set +a; WORKER_URL=https://kantoorinzicht-staging.marcel-bisschops.workers.dev npx playwright test tests/p1-dagelijks-werk.spec.js
import { test, expect } from '@playwright/test';
import fs from 'fs';
import { execFileSync } from 'node:child_process';
import { api, leesAdminKey, WORKER, zetMfaUitVoorTest, verwijderTestGebruiker, d1, ruimTrajectOp } from './lib.mjs';

const ADMIN = leesAdminKey();
if (!/kantoorinzicht-staging\.marcel-bisschops\.workers\.dev$/.test(new URL(WORKER).host)) throw new Error('Alleen tegen staging.');
const WW = 'P1Dagelijks!' + Date.now();
const MENU = {
  kantoor: [['kdash', 'Dashboard'], ['leads', 'Leads en cold calling'], ['relaties', 'Relaties en matching'], ['trajecten', 'Trajecten'], ['overleg', 'OHW-overleg'], ['cockpit', 'Pipeline en forecast'], ['kantoor', 'Medewerkers, rechten en modules'], ['koppelingen', 'Koppelingen'], ['kennis', 'Kennisbank']],
  mijn: [['dashboard', 'Vandaag'], ['gesprekken', 'Gesprekken'], ['mijnleads', 'Mijn leads'], ['mijnrel', 'Relaties'], ['p-matches', 'Matching'], ['mtrajecten', 'Mijn trajecten'], ['macties', 'Mijn acties en agenda'], ['p-opbrengst', 'Mijn opbrengst'], ['p-kaart', 'Landkaart'], ['p-notities', 'Notities (privé)'], ['p-script', 'Gespreksscript']],
};
const S = { email: null, gid: null, ok: false };
const RAPPORT = { gestart: new Date().toISOString(), schermen: [] };

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  if (!ADMIN) return;
  S.email = 'p1-dagelijks-' + Date.now() + '@synth-p1.invalid';
  const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth Adviseur P1', bedrijf: 'Synth Advies P1 BV', email: S.email } });
  S.gid = uit.json && uit.json.id;
  if (!S.gid || !uit.json.token) return;
  await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: S.email, wachtwoord: WW } });
  const m = zetMfaUitVoorTest(S.email);
  await api('POST', '/gebruikers/verkoop/' + S.gid, { adminKey: ADMIN, body: { traject_limiet: 5, modules: { traject: true, contracten: true, ai_analyse: true, qa: true, export: true, crm: true } } });
  // Relatiemodule (crm) start bewust uit per kantoor (P1-REL-1); alleen voor dit synthetische kantoor aanzetten.
  const k = (d1("SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "'")[0] || {}).kantoor_id;
  const crm = k ? await api('POST', '/mna/admin/kantoren/' + k + '/module', { adminKey: ADMIN, body: { module_id: 'crm', enabled: true } }) : { status: 0 };
  S.kantoor = k; S.ok = m.ok && crm.status === 200;
  if (!S.ok) console.log('setup: mfa ' + m.ok + ', kantoor ' + !!k + ', crm ' + crm.status);
});
test.afterAll(async () => {
  test.setTimeout(600000); // volledige opruiming duurt langer dan de standaard 30 s (17-12-2026)
  fs.mkdirSync('tests/rapporten', { recursive: true });
  fs.writeFileSync('tests/rapporten/p1-dagelijks-werk-' + Date.now() + '.json', JSON.stringify(RAPPORT, null, 2));
  // Alleen staging (spec weigert productie): KVM_P1_GEEN_OPRUIM=1 laat alles staan en schrijft de startsleutels weg, om de
  // volledige voetafdruk te meten (tests/synth-voetafdruk.mjs). Daarna altijd zelf opruimen.
  if (process.env.KVM_P1_GEEN_OPRUIM === '1') {
    const tr = S.gid ? d1("SELECT id FROM mna_trajecten WHERE gebruiker_id='" + String(S.gid).replace(/'/g, "''") + "'").map((t) => t.id) : [];
    fs.writeFileSync('tests/rapporten/p1-voetafdruk-sleutels.json', JSON.stringify({ gid: S.gid, kantoor: S.kantoor, email: S.email, trajecten: tr }));
    return;
  }
  // Volledige opruiming (11-12-2026): trajecten, account én het kantoor met relaties/kansen/activiteiten; de oude
  // opruiming liet die kantoorrijen staan. tests/synth-opruimen.mjs weigert alles wat niet aantoonbaar synthetisch is.
  if (S.gid) {
    try {
      const uit = execFileSync('node', ['tests/synth-opruimen.mjs', '--db', 'kantoorinzicht-staging', '--gid', String(S.gid)], { encoding: 'utf8', env: { ...process.env, KVM_ADMIN_KEY: ADMIN }, timeout: 600000 });
      console.log('opruimen: ' + uit.trim().split('\n').pop());
    } catch (e) {
      console.log('opruimen volledig mislukt, terugval: ' + String((e.stdout || e.message || '')).trim().split('\n').pop());
      for (const t of d1("SELECT id FROM mna_trajecten WHERE gebruiker_id='" + String(S.gid).replace(/'/g, "''") + "'")) await ruimTrajectOp(t.id, ADMIN);
      console.log('opruimen: ' + JSON.stringify((await verwijderTestGebruiker(S.gid, ADMIN)).json));
    }
  }
});

async function login(page) {
  await page.goto('/adv.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-e').fill(S.email);
  await page.locator('#l-w').fill(WW);
  await page.locator('#l-btn').click();
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 20000 });
}

test('fase 1: alle menu-onderdelen laden zonder fouten en zonder horizontaal scrollen (1440x900)', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(240000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('console', (m) => { if (m.type() === 'error') fouten.push({ soort: 'console', tekst: m.text().slice(0, 200) }); });
  page.on('pageerror', (e) => fouten.push({ soort: 'pageerror', tekst: String(e.message).slice(0, 200) }));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push({ soort: 'http', tekst: r.status() + ' ' + r.request().method() + ' ' + new URL(r.url()).pathname }); });
  await login(page);
  const problemen = [];
  for (const modus of ['mijn', 'kantoor']) {
    for (const [id, label] of MENU[modus]) {
      const voor = fouten.length;
      await page.evaluate((v) => wrToon(v), id);
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForFunction(() => !/Laden…|Laden\.\.\.|geladen…/.test((document.querySelector('.wr-inhoud') || document.body).innerText), null, { timeout: 8000 }).catch(() => {});
      const st = await page.evaluate(() => {
        const inh = (document.querySelector('.wr-inhoud') || document.body).cloneNode(true);
        inh.querySelectorAll('select, option').forEach((e) => e.remove()); // keuzelijsten (bijv. "Geen toegang") zijn geen melding
        document.body.appendChild(inh); inh.style.position = 'absolute'; inh.style.left = '-99999px';
        const tekst = inh.innerText || ''; inh.remove();
        return {
          titel: (document.querySelector('.wr-titel, h1, h2') || {}).innerText || '',
          laden: /Laden…|Laden\.\.\.|geladen…/.test(tekst),
          horizontaal: document.documentElement.scrollWidth > window.innerWidth + 1,
          hoogte: document.documentElement.scrollHeight,
          foutmelding: (tekst.match(/(Er ging iets mis[^\n]*|Fout[^\n]{0,80}|Geen toegang[^\n]{0,60})/i) || [])[0] || null,
          actief: (document.querySelector('.wr-nav-actief') || {}).innerText || '',
        };
      });
      const nieuw = fouten.slice(voor);
      const rij = { modus, id, label, ...st, fouten: nieuw };
      RAPPORT.schermen.push(rij);
      await page.screenshot({ path: 'test-results/p1-' + modus + '-' + id + '.png', fullPage: false });
      if (st.laden || st.horizontaal || nieuw.length || st.foutmelding) problemen.push(rij);
      console.log((st.laden || st.horizontaal || nieuw.length || st.foutmelding ? 'LET OP ' : 'ok     ') + modus + '/' + id + ' · titel "' + st.titel.slice(0, 40) + '" · hoogte ' + st.hoogte + (st.horizontaal ? ' · HORIZONTAAL' : '') + (st.laden ? ' · BLIJFT LADEN' : '') + (st.foutmelding ? ' · melding: ' + st.foutmelding : '') + (nieuw.length ? ' · ' + JSON.stringify(nieuw) : ''));
    }
  }
  RAPPORT.problemen = problemen;
  expect(problemen.filter((p) => p.horizontaal || p.laden || p.fouten.some((f) => f.soort !== 'http' || !/^40[34] /.test(f.tekst))), JSON.stringify(problemen, null, 1)).toEqual([]);
});

// Fase 2: dagelijks werkproces via de UI, tegen de echte stagingbackend. Elk resultaat wordt teruggezocht op de schermen
// waar de adviseur het verwacht (Gesprekken, Relaties, Acties, Vandaag).
const RN = 'Synth Relatie P1 ' + Date.now().toString(36);
const ACTIE = 'Synth vervolg bellen ' + Date.now().toString(36);
test('fase 2a: gesprek vastleggen met nieuwe relatie, nieuwe kans en vervolgactie; terug te vinden op alle schermen', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('pageerror', (e) => fouten.push(String(e.message)));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await login(page);
  await page.getByTestId('ck-gesprek').click();
  await page.locator('#bv-zoek').fill(RN);
  await page.getByRole('button', { name: '+ Nieuwe relatie: ' + RN }).click();
  if (await page.locator('#bv-plaats').count()) await page.locator('#bv-plaats').fill('Utrecht');
  await page.locator('.field', { has: page.locator('label', { hasText: 'Type gesprek' }) }).locator('button').first().click();
  await page.locator('#bv-tekst').fill('Synthetisch kennismakingsgesprek over een mogelijke verkoop over twee jaar.');
  await page.locator('summary', { hasText: 'Pijplijn' }).click();
  const kansOpt = await page.locator('#bv-kans option').evaluateAll((os) => os.map((o) => [o.value, o.textContent]));
  const nieuw = kansOpt.find((o) => o[0] === 'nieuw') || kansOpt.find((o) => /nieuw/i.test(o[1]));
  await page.locator('#bv-kans').selectOption(nieuw[0]);
  const typeOpt = await page.locator('#bv-kanstype option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean));
  await page.locator('#bv-kanstype').selectOption(typeOpt[0]);
  await page.getByRole('button', { name: '+ Vervolgactie' }).click();
  const soortOpt = await page.locator('#bv-a0 option').evaluateAll((os) => os.map((o) => o.value));
  await page.locator('#bv-a0').selectOption(soortOpt.includes('Eigen actie') ? 'Eigen actie' : soortOpt.filter(Boolean)[0]);
  await page.locator('#bv-ao0').fill(ACTIE);
  await page.getByRole('button', { name: 'Opslaan', exact: true }).click();
  await expect(page.locator('body')).toContainText('Bezoekverslag opgeslagen', { timeout: 15000 });
  await page.screenshot({ path: 'test-results/p1-2a-vandaag.png' });
  const ckTekst = await page.locator('.wr-inhoud').innerText();
  RAPPORT.fase2a = { vandaag_toont_actie: ckTekst.includes(ACTIE), vandaag_toont_relatie: ckTekst.includes(RN) };
  await page.evaluate(() => wrToon('gesprekken'));
  await expect(page.locator('.wr-inhoud')).toContainText(RN, { timeout: 10000 });
  await page.evaluate(() => wrToon('mijnrel'));
  await expect(page.locator('.wr-inhoud')).toContainText(RN, { timeout: 10000 });
  await page.evaluate(() => wrToon('macties'));
  await expect(page.locator('.wr-inhoud')).toContainText(ACTIE, { timeout: 10000 });
  await page.evaluate(() => wrToon('relaties'));
  await expect(page.locator('.wr-inhoud')).toContainText(RN, { timeout: 10000 });
  await page.screenshot({ path: 'test-results/p1-2a-relaties.png' });
  console.log('fase 2a: ' + JSON.stringify(RAPPORT.fase2a) + ' fouten: ' + JSON.stringify(fouten));
  expect(fouten).toEqual([]);
});

// Fase 2b: eigen traject starten, document (alleen bewijsstuk, geen AI), OHW-actie, verwachting en honorarium; daarna
// terugzien in Mijn trajecten, Mijn acties, Mijn opbrengst en de kantoorpipeline.
const TN = 'Synth Traject P1 ' + Date.now().toString(36);
const OACTIE = 'Synth OHW-actie ' + Date.now().toString(36);
test('fase 2b: traject starten, document, OHW-actie, verwachting en honorarium; terug in opbrengst en pipeline', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('pageerror', (e) => fouten.push(String(e.message)));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await login(page);
  await page.getByTestId('ck-traject').click();
  for (const sel of ['#n-type', '#n-sector', '#n-structuur', '#n-opdrgever']) {
    const v = await page.locator(sel + ' option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean));
    if (v.length && !(await page.locator(sel).inputValue())) await page.locator(sel).selectOption(v[0]);
  }
  await page.locator('#n-naam').fill(TN);
  await page.locator('#n-contact').fill('Synth Contact');
  await page.locator('#n-email').fill('contact-' + Date.now() + '@synth-p1.invalid');
  const cr = page.waitForResponse((r) => r.url().includes('/adviseur/create') && r.request().method() === 'POST');
  await page.locator('#n-maak').click();
  const crj = await (await cr).json();
  const tid = crj.code;
  expect(tid, 'velden: ' + Object.keys(crj).join(',')).toBeTruthy();
  S.tid = tid;
  await expect(page.locator('#n-ok')).toContainText('Aangemaakt');
  await page.locator('#n-ann').click(); // Sluiten na de bevestiging met de codes
  // Mijn trajecten toont het nieuwe traject; openen en document toevoegen.
  await page.evaluate(() => wrToon('mtrajecten'));
  await page.getByText(TN).first().click();
  await expect(page.locator('body')).toContainText('Dataroom', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'test-results/p1-2b-detail-vers.png', fullPage: true });
  RAPPORT.detail_vers_fouten = fouten.slice(); console.log('detail vers traject, mislukte aanroepen: ' + JSON.stringify(fouten));
  // Nieuw eigen traject: eerst de voorwaarden voor dit traject, geen geweigerde aanroepen of misleidende lege toestanden.
  await expect(page.locator('#adv-pvw')).toBeVisible();
  await expect(page.locator('#docs-body')).toContainText('Beschikbaar nadat je hierboven de voorwaarden');
  await expect(page.locator('body')).not.toContainText('HTTP 403');
  expect(fouten, 'vóór akkoord geen geweigerde aanroepen').toEqual([]);
  await page.locator('#btn-upload').click(); // wijst naar de voorwaarden i.p.v. een 403
  await expect(page.locator('#adv-pvw-ok')).toBeFocused();
  await page.locator('#adv-pvw-ok').click();
  await expect(page.locator('body')).toContainText('Voorwaarden geaccepteerd', { timeout: 10000 });
  await expect(page.locator('#adv-pvw')).toHaveCount(0);
  await expect(page.locator('#docs-body')).toContainText('Nog geen documenten', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'test-results/p1-2b-detail-na-akkoord.png', fullPage: true });
  expect(fouten, 'na akkoord laden alle onderdelen').toEqual([]);
  await page.locator('#btn-upload').click();
  await page.locator('#up-file').setInputFiles({ name: 'synth-p1-notitie.txt', mimeType: 'text/plain', buffer: Buffer.from('Synthetische notitie voor de P1-proef. Geen klantgegevens.') });
  await page.locator('#up-bewijsstuk').check();
  const up = page.waitForResponse((r) => r.url().includes('/mna/document/upload'));
  await page.locator('#up-ok').click();
  const upr = await up; expect(upr.status(), await upr.text()).toBe(200);
  await expect(page.locator('#docs-body')).toContainText('synth-p1-notitie', { timeout: 10000 });
  await page.screenshot({ path: 'test-results/p1-2b-detail.png' });
  // OHW: actie, verwachting en honorarium op dit traject.
  await page.evaluate((id) => wrNaarOverleg(id), tid);
  const det = page.locator('.wr-inhoud');
  await expect(det).toContainText(TN, { timeout: 10000 });
  const af = det.locator('form', { has: page.getByLabel('Omschrijving nieuwe actie') }).first();
  await af.getByLabel('Omschrijving nieuwe actie').fill(OACTIE);
  await af.getByRole('button', { name: 'Toevoegen', exact: true }).click();
  await page.waitForLoadState('networkidle');
  expect(fouten, 'OHW-actie toevoegen').toEqual([]);
  await expect(det).toContainText(OACTIE, { timeout: 10000 });
  const fee = det.locator('form', { has: page.locator('[name=transactiewaarde]') }).first();
  await fee.locator('[name=transactiewaarde]').fill('2000000');
  await fee.locator('[name=kans_pct]').fill('50');
  const d = new Date(); d.setMonth(d.getMonth() + 4);
  if (await fee.locator('[name=verwacht_closing]').getAttribute('type') === 'month') await fee.locator('[name=verwacht_closing]').fill(d.toISOString().slice(0, 7));
  else await fee.locator('[name=verwacht_closing]').fill(d.toISOString().slice(0, 10));
  // Opslaan tekent het overleg opnieuw. waitForLoadState wacht daar niet op; wacht op het nieuwe overzicht en de melding,
  // anders wist een late hertekening de invoer in het honorariumformulier (gezien 30-12 in de volledige suite).
  const herladen = page.waitForResponse((r) => r.url().includes('/mna/werkruimte/overleg'));
  await fee.getByRole('button', { name: 'Verwachting opslaan' }).click();
  await herladen;
  await expect(page.locator('body')).toContainText('Verwachting opgeslagen', { timeout: 10000 });
  const honorarium = page.waitForResponse((r) => r.url().includes('/mna/honorarium/overzicht'));
  await det.getByRole('button', { name: /Honoraria tonen/ }).first().click();
  await honorarium;
  // Wachten tot het honorariumblok klaar is met laden: anders kan een late hertekening de keuze in het formulier wissen
  // (gezien 17-12 in de push-suite; los herhaald groen).
  await page.waitForLoadState('networkidle');
  const hon = page.locator('#wr-hon-' + tid);
  const hf = hon.locator('form', { has: page.getByRole('button', { name: 'Onderdeel toevoegen' }) });
  await hf.locator('[name=soort]').selectOption('succesfee');
  await hf.locator('[name=grondslag]').selectOption('vast');
  await hf.locator('[name=bedrag]').fill('60000');
  await hf.getByRole('button', { name: 'Onderdeel toevoegen' }).click();
  await expect(hon).toContainText('€ 60.000,00', { timeout: 10000 });
  await page.screenshot({ path: 'test-results/p1-2b-ohw.png', fullPage: true });
  // Terugzien elders.
  await page.evaluate(() => wrToon('macties'));
  await expect(page.locator('.wr-inhoud')).toContainText(OACTIE, { timeout: 10000 });
  await page.evaluate(() => wrToon('p-opbrengst'));
  await page.waitForFunction(() => !/Laden/.test(document.querySelector('.wr-inhoud').innerText), null, { timeout: 15000 });
  const opb = await page.locator('.wr-inhoud').innerText();
  await page.screenshot({ path: 'test-results/p1-2b-opbrengst.png' });
  await page.evaluate(() => wrToon('cockpit'));
  await page.waitForLoadState('networkidle');
  await page.getByRole('tab', { name: 'Per opdracht' }).click();
  const pip = await page.locator('[data-testid=pc-opdrachten]').innerText();
  await page.screenshot({ path: 'test-results/p1-2b-pipeline.png' });
  RAPPORT.fase2b = { tid, opbrengst_toont_traject: opb.includes(TN), opbrengst_fragment: opb.slice(0, 600), pipeline_toont_traject: pip.includes(TN), pipeline_fragment: pip.slice(0, 600) };
  console.log('fase 2b: ' + JSON.stringify({ opb: RAPPORT.fase2b.opbrengst_toont_traject, pip: RAPPORT.fase2b.pipeline_toont_traject }) + ' fouten: ' + JSON.stringify(fouten));
  expect(RAPPORT.fase2b.opbrengst_toont_traject && RAPPORT.fase2b.pipeline_toont_traject, opb.slice(0, 400) + ' || ' + pip.slice(0, 400)).toBe(true);
  expect(fouten).toEqual([]);
});

// Fase 2c: elke tegel op Vandaag en elke klikbare kerncijfertegel op het kantoordashboard opent het juiste overzicht;
// de landkaart toont de in 2a vastgelegde relatie (Utrecht), zoomen werkt en het kaartbeeld blijft na het openen van een relatie.
test('fase 2c: dashboardtegels klikbaar; landkaart met relatie, zoomen en kaartbeeld behouden', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('pageerror', (e) => fouten.push(String(e.message)));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await login(page);
  const verwacht = { trajecten: 'Mijn trajecten', matches: 'Matching', acties: 'Mijn acties en agenda', gesprekken: 'Gesprekken', kansen: 'Mijn relaties', opbrengst: 'Mijn opbrengst' };
  const tegels = {};
  for (const [id, titel] of Object.entries(verwacht)) {
    await page.evaluate(() => wrToon('dashboard'));
    const kop = page.getByTestId('ck-blok-' + id).locator('.ck-blok-kop');
    await kop.click({ timeout: 15000 });
    await expect(page.locator('.wr-titel')).toHaveText(titel, { timeout: 10000 });
    tegels[id] = 'ok';
  }
  await page.evaluate(() => wrToon('kdash'));
  const kpis = page.locator('.wr-kpi-klik');
  await expect(kpis.first()).toBeVisible({ timeout: 10000 });
  const n = await kpis.count();
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => wrToon('kdash'));
    const k = page.locator('.wr-kpi-klik').nth(i);
    const doel = await k.getAttribute('data-doel');
    await k.click();
    await expect(page.locator('.wr-nav-actief')).toBeVisible();
    tegels['kdash-' + i + '-' + doel] = await page.locator('.wr-titel').innerText();
  }
  // Landkaart.
  await page.evaluate(() => wrToon('p-kaart'));
  const lijst = page.getByTestId('ps-kaart-lijst');
  await expect(lijst).toContainText(RN, { timeout: 15000 });
  await expect(lijst).toContainText('Utrecht');
  const z0 = await page.evaluate(() => PS.kaartView && PS.kaartView.z);
  await page.getByTestId('ps-kaart-in').click();
  const v1 = await page.evaluate(() => JSON.stringify(PS.kaartView));
  expect(JSON.parse(v1).z).toBe(z0 + 1);
  await lijst.getByRole('button', { name: RN }).first().click(); // centreert de kaart op de relatie (bewust)
  const v1b = await page.evaluate(() => JSON.stringify(PS.kaartView));
  await page.getByTestId('ps-kaart-open').click();
  await expect(page.locator('.wr-inhoud')).toContainText(RN, { timeout: 10000 });
  await page.evaluate(() => wrToon('p-kaart'));
  await expect(lijst).toContainText(RN, { timeout: 15000 });
  const v2 = await page.evaluate(() => JSON.stringify(PS.kaartView));
  await page.screenshot({ path: 'test-results/p1-2c-kaart.png' });
  const gelijk = (a, b) => { a = JSON.parse(a); b = JSON.parse(b); return a.z === b.z && Math.abs(a.lat - b.lat) < 1e-9 && Math.abs(a.lon - b.lon) < 1e-9; };
  RAPPORT.fase2c = { tegels, kaart_zoom: [z0, JSON.parse(v1).z], kaartbeeld_behouden: gelijk(v1b, v2) };
  console.log('fase 2c: ' + JSON.stringify(RAPPORT.fase2c) + ' fouten: ' + JSON.stringify(fouten));
  expect(RAPPORT.fase2c.kaartbeeld_behouden, 'kaartbeeld na relatie openen: ' + v1b + ' → ' + v2).toBe(true);
  expect(fouten.filter((f) => !/tile|pdok/i.test(f))).toEqual([]);
});

// Fase 2d: matching met onderbouwing op echte stagingdata. Een tweede relatie (koopkant, Utrecht) via het gespreksformulier,
// daarna in Relaties het kantoorprofiel van beide invullen (regio, omzet, biedt/zoekt) en bij de verkoper 'Passende partijen
// zoeken': de koper staat erbij met per criterium past / past niet / onbekend en een toelichting.
const BN = 'Synth Koper P1 ' + Date.now().toString(36);
test('fase 2d: matching tussen twee relaties met onderbouwing per criterium', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('pageerror', (e) => fouten.push(String(e.message)));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + new URL(r.url()).pathname); });
  await login(page);
  await page.getByTestId('ck-gesprek').click();
  await page.locator('#bv-zoek').fill(BN);
  await page.getByRole('button', { name: '+ Nieuwe relatie: ' + BN }).click();
  if (await page.locator('#bv-plaats').count()) await page.locator('#bv-plaats').fill('Utrecht');
  await page.locator('.field', { has: page.locator('label', { hasText: 'Type gesprek' }) }).locator('button').first().click();
  await page.locator('#bv-tekst').fill('Synthetisch gesprek met een koper die een kantoor in de regio Utrecht zoekt.');
  await page.locator('summary', { hasText: 'Pijplijn' }).click();
  await page.locator('#bv-kans').selectOption('nieuw');
  await page.locator('#bv-kanstype').selectOption('buy-side');
  await page.getByRole('button', { name: 'Opslaan', exact: true }).click();
  // Duplicaatcontrole (naamdeel + plaats) vraagt bewust om een besluit; nooit automatisch samenvoegen.
  const nieuweRel = page.getByRole('button', { name: 'Nee, dit is een nieuwe relatie' });
  await expect(nieuweRel.or(page.getByText('Bezoekverslag opgeslagen'))).toBeVisible({ timeout: 15000 });
  RAPPORT.fase2d_duplicaatvraag = await nieuweRel.isVisible();
  if (RAPPORT.fase2d_duplicaatvraag) await nieuweRel.click(); // slaat direct op als nieuwe relatie
  await expect(page.locator('body')).toContainText('Bezoekverslag opgeslagen', { timeout: 15000 });
  const profiel = async (naam, velden) => {
    const terug = page.getByRole('button', { name: '← Alle relaties' });
    if (await terug.isVisible().catch(() => false)) await terug.click(); else await page.evaluate(() => wrToon('mijnrel'));
    // Het relatiescherm tekent opnieuw zodra vestigingen en documenten binnen zijn; pas daarna invullen (MASTER REL-HERTEKEN-2512).
    const geladen = Promise.all(['vestigingen', 'documenten'].map((d) => page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/' + d) && r.request().method() === 'GET')));
    await page.locator('.wr-inhoud').getByRole('button', { name: naam, exact: true }).first().click();
    await geladen;
    await expect(page.locator('.wr-inhoud h2.wr-h').first()).toHaveText(naam, { timeout: 10000 });
    await expect(page.locator('.wr-inhoud')).not.toContainText('Laden…', { timeout: 10000 });
    const f = page.getByTestId('profiel-form');
    await expect(f).toBeVisible({ timeout: 10000 });
    for (const [k, v] of Object.entries(velden)) await f.locator('[name=' + k + ']').fill(v);
    const opgeslagen = page.waitForResponse((r) => /\/profiel$/.test(new URL(r.url()).pathname) && r.request().method() === 'POST');
    await f.getByRole('button', { name: 'Profiel opslaan' }).click();
    expect((await opgeslagen).status()).toBe(200);
    await page.waitForResponse((r) => new URL(r.url()).pathname.startsWith('/gebruikers/crm/organisaties/') && r.request().method() === 'GET'); // herladen na opslaan
  };
  await profiel(BN, { regio: 'Utrecht', omzet_min: '500000', omzet_max: '3000000', zoekt: 'Overname van een accountantskantoor in de regio Utrecht' });
  await profiel(RN, { regio: 'Utrecht', omzet_min: '1200000', omzet_max: '1200000', biedt: 'Accountantskantoor te koop, opvolging partner' });
  await page.getByRole('button', { name: 'Passende partijen zoeken' }).click();
  const tabel = page.getByTestId('matches').first();
  await expect(tabel).toContainText(BN, { timeout: 15000 });
  const rij = tabel.locator('tr', { hasText: BN });
  const criteria = await rij.locator('td').nth(1).innerText();
  await page.screenshot({ path: 'test-results/p1-2d-matching.png' });
  RAPPORT.fase2d = { criteria: criteria.replace(/\n/g, ' | ') };
  console.log('fase 2d: ' + JSON.stringify(RAPPORT.fase2d) + ' fouten: ' + JSON.stringify(fouten));
  expect(criteria).toMatch(/past Regio/);
  expect(criteria).toMatch(/past Omzet/);
  expect(criteria).toContain('€ 1.200.000'); // leesbare bedragen in de onderbouwing
  // De enige toegestane 409 is de bewuste duplicaatvraag (en alleen als die getoond werd).
  expect(fouten.filter((f) => !(RAPPORT.fase2d_duplicaatvraag && f === '409 /gebruikers/crm/bezoek'))).toEqual([]);
});

// Fase 2e (review R-P1-DAGWERK-1211 P1(1)): de voorwaardenstap hoort bij één traject in één sessie. De statusvraag van
// traject A wordt vertraagd; intussen opent de begeleider traject B, of logt uit. Na afloop mag niets van A geladen of
// getoond worden (geen onderdelen van A, geen voorwaardenkaart van A, niets na het uitloggen).
const TN2 = 'Synth Traject P1 B ' + Date.now().toString(36);
test('fase 2e: vertraagde voorwaardenstatus van A lekt niet naar B of na uitloggen', async ({ page }) => {
  test.skip(!S.ok || !S.tid, 'setup of fase 2b mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await login(page);
  await page.getByTestId('ck-traject').click();
  for (const sel of ['#n-type', '#n-sector', '#n-structuur', '#n-opdrgever']) {
    const v = await page.locator(sel + ' option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean));
    if (v.length && !(await page.locator(sel).inputValue())) await page.locator(sel).selectOption(v[0]);
  }
  await page.locator('#n-naam').fill(TN2);
  await page.locator('#n-contact').fill('Synth Contact B');
  await page.locator('#n-email').fill('contact-b-' + Date.now() + '@synth-p1.invalid');
  const cr = page.waitForResponse((r) => r.url().includes('/adviseur/create') && r.request().method() === 'POST');
  await page.locator('#n-maak').click();
  const tidB = (await (await cr).json()).code;
  expect(tidB).toBeTruthy();
  await page.locator('#n-ann').click();
  await page.waitForFunction((ids) => ids.every((i) => (G.trajecten || []).some((t) => t.id === i)), [S.tid, tidB], { timeout: 15000 });
  const codeA = await page.evaluate((id) => G.trajecten.find((t) => t.id === id).tussen_code, S.tid);
  // Alleen de statusvraag van A vertragen (3 s).
  await page.route('**/mna/platformvoorwaarden/status?*', async (route) => {
    if (new URL(route.request().url()).searchParams.get('code') === codeA) await new Promise((r) => setTimeout(r, 3000));
    await route.continue();
  });
  const naWissel = [];
  let wissel = false;
  page.on('request', (r) => { if (wissel && r.url().startsWith(WORKER) && r.url().includes(S.tid)) naWissel.push(new URL(r.url()).pathname); });
  // A openen, direct daarna B.
  await page.evaluate((id) => openTraject(id), S.tid);
  wissel = true;
  await page.evaluate((id) => openTraject(id), tidB);
  await page.waitForTimeout(4500);
  const statusB = await page.evaluate(async (id) => { const t = G.trajecten.find((x) => x.id === id); const r = await fetch(WORKER + '/mna/platformvoorwaarden/status?code=' + encodeURIComponent(t.tussen_code)); const j = await r.json(); return { http: r.status, akkoord: j.akkoord, rol: j.rol }; }, tidB);
  const naarB = { aRequests: naWissel.slice(), titel: (await page.locator('.main').innerText()).includes(TN2), kaarten: await page.locator('#adv-pvw').count(), statusB };
  // A openen en direct uitloggen.
  naWissel.length = 0; wissel = false;
  await page.evaluate((id) => openTraject(id), S.tid);
  wissel = true;
  await page.evaluate(() => doLogout());
  await page.waitForTimeout(4500);
  const naUit = { aRequests: naWissel.slice(), kaarten: await page.locator('#adv-pvw').count(), toasts: await page.locator('text=Voorwaarden geaccepteerd').count() };
  RAPPORT.fase2e = { naarB, naUit };
  console.log('fase 2e: ' + JSON.stringify(RAPPORT.fase2e));
  expect(naarB.aRequests, 'geen verzoeken voor A na het openen van B').toEqual([]);
  expect(naarB.titel).toBe(true);
  expect(naarB.statusB.akkoord).toBe(false);
  expect(naarB.kaarten, 'B is nog niet geaccepteerd: precies één voorwaardenkaart, die van B').toBe(1);
  expect(naUit.aRequests, 'geen verzoeken voor A na uitloggen').toEqual([]);
  expect(naUit.kaarten).toBe(0);
});

// Fase 3: telefoonbreedte (390 px): alle schermen zonder horizontaal scrollen, ook de nieuwe tabbladen van de cockpit.
test('fase 3: 390 px, alle menu-onderdelen zonder horizontaal scrollen', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  const breed = [];
  for (const modus of ['mijn', 'kantoor']) for (const [id] of MENU[modus]) {
    await page.evaluate((v) => wrToon(v), id);
    await page.waitForFunction(() => !/Laden…|geladen…/.test((document.querySelector('.wr-inhoud') || document.body).innerText), null, { timeout: 8000 }).catch(() => {});
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    if (w > 391) { breed.push(id + ':' + w); await page.screenshot({ path: 'test-results/p1-390-' + id + '.png' }); }
  }
  RAPPORT.fase3 = { breed };
  console.log('fase 3: ' + JSON.stringify(breed));
  expect(breed).toEqual([]);
});
