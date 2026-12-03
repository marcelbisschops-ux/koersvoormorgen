// ACCEPT-020 (opdracht Marcel 03-12-2026): de kantoorcockpit in adv.html. Browsertest in Chromium met lokale
// route-interceptie op uitsluitend de staging-host (synthetische fixture); alles daarbuiten wordt afgebroken en
// geteld. Geen echte inloggegevens of klantdata. Test: navigatie (alle onderdelen bereikbaar, ook OHW en de
// financiële cockpit), Relaties/leads/matching (lijst, filter, kans toevoegen, fase wijzigen, naam-suggestie),
// relatiemodule uit (melding, geen fout), Kantoor als eigenaar en als collega.
//
// Draaien: npx playwright test tests/accept020-cockpit.spec.js
import { test, expect } from '@playwright/test';

const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const W = encodeURIComponent(STAGING);
const SESSIE = 'sessie-synth-' + 'c'.repeat(24);
const VERTRAGING = {}; // pad → ms, per test gezet en weer leeggemaakt
const TRAJECT = { id: 'MASYN020', kantoor_naam: 'Synth Overname BV', status: 'actief', tussen_code: 'TSYN0020' };

function backend(opts = {}) {
  const o = Object.assign({ rol: 'eigenaar', crm: true }, opts);
  let rol = o.rol; const crm = o.crm;
  const st = {
    orgs: [{ id: 'org1', naam: 'Fictief Accountants BV', plaats: 'Utrecht', sector: 'accountancy', kvk_nummer: '00000001', created_door: 'u1' }],
    opps: [{ id: 'opp1', organisatie_id: 'org1', organisatie_naam: 'Fictief Accountants BV', type: 'sell-side', fase: 'nieuw', omschrijving: 'Verkoop praktijk', updated_at: 1 }],
    posts: [],
  };
  const api = (r) => {
    let b = {}; try { b = r.body ? JSON.parse(r.body) : {}; } catch (e) { b = {}; }
    if (r.pad.startsWith('/gebruikers/crm/') && !crm) return { status: 403, json: { error: 'De relatiemodule staat niet aan voor je kantoor. Neem contact op met Bisschops Financing.' } };
    if (r.pad === '/adviseur/trajecten' && r.method === 'POST') return { json: { ok: true, sessie_token: r.headers['x-gebruiker-token'] ? null : SESSIE, naam: 'Synth Partner', bedrijf: 'Synth Kantoor', trajecten: [TRAJECT], traject_limiet: 5, modules: { traject: true }, voorwaarden: { gv_akkoord: true, gv_versie: '2.0' } } };
    if (r.pad === '/mna/werkruimte/kantoor') {
      const leden = rol === 'eigenaar'
        ? [{ id: 'u1', naam: 'Synth Partner', email: 'partner@voorbeeld.invalid', rol: 'eigenaar', status: 'actief', laatst_ingelogd: 1700000000000, crm_toegang: 'team', ik: true }, { id: 'u2', naam: 'Synth Collega', email: 'collega@voorbeeld.invalid', rol: 'lid', status: 'actief', laatst_ingelogd: null, crm_toegang: 'eigen', ik: false }]
        : [{ id: 'u2', naam: 'Synth Collega', email: 'collega@voorbeeld.invalid', rol: 'lid', status: 'actief', laatst_ingelogd: null, crm_toegang: 'eigen', ik: true }];
      return { json: { ok: true, kantoor: { naam: 'Synth Kantoor', status: 'actief' }, rol, leden, modules: [{ id: 'traject', naam: 'Trajecten', aan: true }, { id: 'crm', naam: 'Relaties (CRM)', aan: crm }] } };
    }
    if (r.pad === '/gebruikers/crm/opportunities' && r.method === 'GET') return { json: st.opps };
    if (r.pad === '/gebruikers/crm/organisaties' && r.method === 'GET') return { json: st.orgs };
    if (r.pad === '/gebruikers/crm/organisaties/org1') return { json: { organisatie: st.orgs[0], contactpersonen: [], activiteiten: [], opportunities: st.opps.filter((o) => o.organisatie_id === 'org1') } };
    if (r.pad === '/gebruikers/crm/organisaties/resolve') {
      st.posts.push(['resolve', b]);
      if (!b.negeer_suggesties && /fictief/i.test(b.naam)) return { json: { ok: true, match_type: 'naam-suggestie', suggesties: [st.orgs[0]] } };
      return { json: { ok: true, match_type: 'nieuw', organisatie: { id: 'org1', naam: b.naam } } };
    }
    if (r.pad === '/gebruikers/crm/opportunities' && r.method === 'POST') { st.posts.push(['kans', b]); st.opps.unshift({ id: 'opp2', organisatie_id: b.organisatie_id, organisatie_naam: 'Fictief Accountants BV', type: b.type, fase: 'nieuw', omschrijving: b.omschrijving, updated_at: 2 }); return { json: { ok: true } }; }
    const fase = r.pad.match(/^\/gebruikers\/crm\/opportunities\/([^/]+)\/fase$/);
    if (fase) { st.posts.push(['fase', fase[1], b.fase]); st.opps.forEach((o) => { if (o.id === fase[1]) o.fase = b.fase; }); return { json: { ok: true, fase: b.fase } }; }
    if (r.pad === '/adviseur/koopmandaten') return { json: { ok: true, koopmandaten: [] } };
    if (r.pad === '/mna/werkruimte/overleg') return { json: { ok: true, mandaten: [], acties: [], overleggen: [], scope: rol === 'eigenaar' ? 'kantoor' : 'eigen' } };
    if (r.pad === '/mna/werkruimte/mijn-acties') return { json: { ok: true, acties: [] } };
    if (r.pad === '/mna/werkruimte/cockpit') return rol === 'eigenaar' ? { json: { ok: true, mandaten: [], verbinding: null } } : { status: 403, json: { error: 'Alleen kantooreigenaar' } };
    if (r.pad === '/mna/koppeling') return { json: { ok: true, verbinding: null, adapters: [{ id: 'simulatie', label: 'Simulatie', simulatie: true }], debiteuren: [], mandaten: [] } };
    if (r.pad.startsWith('/mna/werkruimte/')) return { json: { ok: true } };
    if (r.pad.startsWith('/gebruikers/crm/')) return { json: { ok: true, items: [], taken: [] } };
    return null;
  };
  return { st, api, zetRol: (x) => { rol = x; } };
}

async function onderschep(context, baseURL, api) {
  const extern = [], fouten = [];
  const origin = new URL(baseURL).origin;
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  await context.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    if (u.origin === STAGING) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (VERTRAGING[u.pathname]) await new Promise((res) => setTimeout(res, VERTRAGING[u.pathname]));
      const r = await api({ method: req.method(), pad: u.pathname, headers: req.headers(), body: req.postData() });
      return route.fulfill({ status: (r && r.status) || (r ? 200 : 404), headers: cors, contentType: 'application/json', body: JSON.stringify(r ? r.json : { error: 'fixture: onbekend' }) });
    }
    extern.push(u.origin + u.pathname);
    return route.abort();
  });
  return { extern, fouten };
}

async function start(page, context, baseURL, opts) {
  const be = backend(opts);
  const net = await onderschep(context, baseURL, be.api);
  page.on('pageerror', (e) => net.fouten.push(String(e) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ')));
  await page.goto('/adv.html?worker=' + W);
  await page.fill('#l-e', 'partner@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  return { be, net };
}
const nav = (page, tekst) => page.locator('.wr-nav-knop', { hasText: tekst }).click();

test('kantoorcockpit: alle onderdelen bereikbaar vanuit één navigatie', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  const knoppen = await page.locator('.wr-nav-knop').allTextContents();
  expect(knoppen).toEqual(['Dashboard', 'Relaties, leads en matching', 'Pipeline en OHW-overleg', 'Financiële cockpit', 'Kantoor', 'Kennisbank']);
  await expect(page.locator('body')).toContainText('Synth Overname BV');
  for (const [k, titel] of [['Pipeline en OHW-overleg', 'OHW-overleg'], ['Relaties, leads en matching', 'Relaties, leads en matching'], ['Kantoor', 'Kantoor'], ['Kennisbank', 'Kennisbank']]) {
    await nav(page, k);
    await expect(page.locator('.wr-titel').first()).toContainText(titel);
    await expect(page.locator('.wr-nav-actief')).toHaveText(k);
  }
  await nav(page, 'Financiële cockpit');
  await expect(page.locator('.wr-titel').first()).toHaveText('Financiële cockpit');
  await expect(page.locator('.wr-verbinding')).toBeVisible();
  await nav(page, 'Dashboard');
  await expect(page.locator('body')).toContainText('Synth Overname BV');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('relaties, leads en matching: lijst, filter, kans toevoegen, fase wijzigen, naam-suggestie, zoekopdrachten', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('body')).toContainText('1 nieuwe lead');
  await expect(page.locator('.wr-tabel').first()).toContainText('Verkoop praktijk');
  await expect(page.locator('#km-lijst')).toHaveCount(1);
  await page.locator('.wr-balk select').selectOption('gewonnen');
  await expect(page.locator('body')).toContainText('Geen kansen met dit filter.');
  await page.locator('.wr-balk select').selectOption('');
  await page.locator('select[aria-label="Fase van Fictief Accountants BV"]').first().selectOption('in_gesprek');
  await expect(page.locator('#wr-melding-plek')).toContainText('Fase bijgewerkt.');
  expect(be.st.posts).toContainEqual(['fase', 'opp1', 'in_gesprek']);
  // Relatie openen en kans toevoegen.
  await page.locator('.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await expect(page.locator('.wr-h').first()).toContainText('Fictief Accountants BV');
  await page.locator('form[onsubmit*="wrNieuweKans"] input[name="omschrijving"]').fill('Aankoop tweede vestiging');
  await page.locator('form[onsubmit*="wrNieuweKans"] select[name="type"]').selectOption('buy-side');
  await page.locator('form[onsubmit*="wrNieuweKans"] button').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Kans toegevoegd als nieuwe lead.');
  expect(be.st.posts.find((p) => p[0] === 'kans')[1]).toEqual({ organisatie_id: 'org1', type: 'buy-side', omschrijving: 'Aankoop tweede vestiging' });
  // Nieuwe relatie met vergelijkbare naam: eerst suggestie, pas na expliciete keuze aanmaken.
  await page.locator('.wr-link', { hasText: 'Alle relaties' }).click();
  await page.locator('form[onsubmit*="wrNieuweRelatie"] input[name="naam"]').fill('Fictief Accountants');
  await page.locator('form[onsubmit*="wrNieuweRelatie"] button').click();
  await expect(page.locator('.wr-paneel')).toContainText('vergelijkbare naam');
  expect(be.st.posts.filter((p) => p[0] === 'resolve').length).toBe(1);
  await page.locator('button', { hasText: 'Toch nieuw aanmaken' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Relatie toegevoegd.');
  expect(be.st.posts.filter((p) => p[0] === 'resolve')[1][1].negeer_suggesties).toBe(true);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('relatiemodule uit: duidelijke melding, zoekopdrachten blijven bereikbaar, geen fout', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { crm: false });
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('.wr-melding')).toContainText('De relatiemodule staat niet aan');
  await expect(page.locator('#km-lijst')).toHaveCount(1);
  expect(net.fouten).toEqual([]);
});

test('kantoor: eigenaar ziet alle medewerkers en modules; collega alleen zichzelf', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL, { rol: 'eigenaar', crm: false });
  await nav(page, 'Kantoor');
  await expect(page.locator('.wr-paneel')).toContainText('Synth Kantoor');
  await expect(page.locator('.wr-paneel')).toContainText('kantooreigenaar');
  await expect(page.locator('.wr-tabel tbody tr')).toHaveCount(2);
  await expect(page.locator('body')).toContainText('Relaties (CRM)');
  await expect(page.locator('.wr-regel', { hasText: 'Relaties (CRM)' })).toContainText('Uit');
  await expect(page.locator('body')).toContainText('Een medewerker toevoegen of verwijderen?');
  expect(net.fouten).toEqual([]);
});
test('kantoor: collega ziet alleen zichzelf', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL, { rol: 'lid' });
  await nav(page, 'Kantoor');
  await expect(page.locator('.wr-tabel tbody tr')).toHaveCount(1);
  await expect(page.locator('.wr-tabel')).not.toContainText('partner@voorbeeld.invalid');
  await expect(page.locator('body')).not.toContainText('Een medewerker toevoegen of verwijderen?');
  await nav(page, 'Financiële cockpit');
  await expect(page.locator('.wr-melding')).toContainText('alleen beschikbaar voor de kantooreigenaar');
});

// ── Review 03-12 (CONDITIONAL PASS): regressietests F-1 t/m F-4 ──
test('F-1: na uitloggen ziet een volgende gebruiker geen gegevens van de vorige (ook niet tijdens laden)', async ({ page, context, baseURL }) => {
  const { be } = await start(page, context, baseURL);
  await nav(page, 'Kantoor');
  await expect(page.locator('body')).toContainText('collega@voorbeeld.invalid');
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('body')).toContainText('Verkoop praktijk');
  be.zetRol('lid');
  await page.evaluate(() => doLogout());
  await page.fill('#l-e', 'collega@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  VERTRAGING['/mna/werkruimte/kantoor'] = 1500; VERTRAGING['/gebruikers/crm/opportunities'] = 1500;
  await nav(page, 'Kantoor');
  await expect(page.locator('body')).not.toContainText('partner@voorbeeld.invalid');
  await expect(page.locator('body')).toContainText('Laden');
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Laden');
  await expect(page.locator('#wr-rel-inhoud')).not.toContainText('Verkoop praktijk');
  for (const k of Object.keys(VERTRAGING)) delete VERTRAGING[k];
});

test('F-2: een traag antwoord kaapt de navigatie niet', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  VERTRAGING['/gebruikers/crm/organisaties/org1'] = 1200;
  await page.locator('#wr-rel-inhoud button.wr-link', { hasText: 'Fictief Accountants BV' }).first().click();
  await nav(page, 'Kantoor');
  await page.waitForTimeout(1800);
  await expect(page.locator('.wr-titel').first()).toHaveText('Kantoor');
  delete VERTRAGING['/gebruikers/crm/organisaties/org1'];
});

test('F-3: wat je in een nieuwe zoekopdracht typt blijft staan bij hertekenen', async ({ page, context, baseURL }) => {
  await start(page, context, baseURL);
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  await page.locator('#km-open-form').click();
  await expect(page.locator('#km-form')).toBeVisible();
  await page.locator('#km-koper').fill('Synth Koper BV');
  await page.locator('select[aria-label="Fase van Fictief Accountants BV"]').first().selectOption('onderhandeling');
  await expect(page.locator('#wr-melding-plek')).toContainText('Fase bijgewerkt.');
  await expect(page.locator('#km-form')).toBeVisible();
  await expect(page.locator('#km-koper')).toHaveValue('Synth Koper BV');
});

test('F-4: dubbelklikken op Relatie toevoegen stuurt één aanvraag', async ({ page, context, baseURL }) => {
  const { be } = await start(page, context, baseURL);
  await nav(page, 'Relaties, leads en matching');
  await expect(page.locator('#wr-rel-inhoud')).toContainText('Verkoop praktijk');
  VERTRAGING['/gebruikers/crm/organisaties/resolve'] = 600;
  await page.locator('form[onsubmit*="wrNieuweRelatie"] input[name="naam"]').fill('Nieuwe Synth BV');
  await page.locator('form[onsubmit*="wrNieuweRelatie"]').evaluate((f) => { f.requestSubmit(); f.requestSubmit(); });
  await expect(page.locator('#wr-melding-plek')).toContainText('Relatie toegevoegd.');
  expect(be.st.posts.filter((p) => p[0] === 'resolve').length).toBe(1);
  delete VERTRAGING['/gebruikers/crm/organisaties/resolve'];
});
