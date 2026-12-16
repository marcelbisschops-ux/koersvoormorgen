// ACCEPT-017b (03-12-2026): equity bridge volgens de presentatie in de echte mna.html (begeleider, fase Financieel).
// Chromium met route-interceptie op uitsluitend de staging-host; alles daarbuiten wordt afgebroken en geteld. De
// antwoorden van /mna/financieel/equityanalyse komen uit tests/fixtures/accept017b-equityanalyse.json, gegenereerd met de
// echte backendmodule (worker/76 + worker/46): de getoonde bedragen zijn dus backenduitkomsten, niet door de test bedacht.
// Bewijst: weergave (scenario's, waterfall, controles, locked box, ontvangsten), invoer → verzoek (Nederlandse bedragen,
// leeg = null, nooit 0), 409 behoudt het concept, ongeldig bedrag wordt geweigerd zonder verzoek, telefoonbreedte zonder
// horizontaal scrollen, verkoper ziet het onderdeel niet en vraagt het niet op. Synthetische gegevens.
//
// Draaien: npx playwright test tests/accept017b-equitybridge.spec.js
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const W = encodeURIComponent(STAGING);
const CODE = 'TSYN017B';
const FX = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), 'fixtures', 'accept017b-equityanalyse.json'), 'utf8'));
const TRAJECT = { id: 'MASYN17B', kantoor_naam: 'Synth Bridge BV', sector: 'accountancy', traject_type: 'Verkoop', status: 'actief', begeleider_naam: 'Synth Begeleider' };
const FIN = { ok: true, rol: 'begeleider', jaren: [], normalisaties: [], equity_posten: FX.posten.map((p, i) => ({ ...p, bron: 'Synthetisch', herkomst: 'begeleider', rev: 1, kvm_advies: '', beoordeling: '', peildatum: null, goedgekeurd_door: 'Synth', goedgekeurd_op: i })),
  equity_bridge: FX.equity_bridge, waarderingsset: null, waardering_berekend: null, prognose: { status: 'geen', basis_gewijzigd: false, aannames: [], fte: {}, rev: 0, jaren: [] }, meting: null, ai_documenten: [], ai_beschikbaar: false };
const WK = { ok: true, werkkapitaal: { maanden: [], ohw: {}, ohw_stand: { beantwoord: 0, totaal: 0, onbekend: 0, open: 0 }, ohw_vragen: [], jaareinden: [], analyse: { reeks: [], methodes: {}, meldingen: [] }, target: null, keuze: null, methodes: {}, posten: [], rev: 0 } };

async function onderschep(context, baseURL, opts) {
  const o = Object.assign({ rol: 'tussenpersoon' }, opts);
  const extern = [], verzoeken = [], fouten = [];
  let antwoordPost = (body) => ({ json: FX.v2 });
  const origin = new URL(baseURL).origin;
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, x-tussen-key, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  await context.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    if (u.origin === STAGING) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const r = { method: req.method(), pad: u.pathname, headers: req.headers(), body: req.postData() };
      verzoeken.push(r);
      let a = null;
      if (r.pad === '/mna/traject/' + CODE && r.method === 'POST') a = { json: { ok: true, rol: o.rol, traject: TRAJECT, platform_voorwaarden_akkoord: true, data: [] } };
      else if (r.pad === '/mna/vok/status') a = { json: { getekend: true, geen_herteken_bij_versiebump: true } };
      else if (r.pad === '/mna/financieel' && r.method === 'GET') a = { json: o.rol === 'verkoper' ? { ...FIN, rol: 'verkoper' } : FIN };
      else if (r.pad === '/mna/financieel/werkkapitaal' && r.method === 'GET') a = { json: WK };
      else if (r.pad === '/mna/financieel/equityanalyse' && r.method === 'GET') a = o.rol === 'verkoper' ? { status: 403, json: { error: 'Alleen de begeleider' } } : { json: FX.v1 };
      else if (r.pad === '/mna/financieel/equityanalyse' && r.method === 'POST') a = antwoordPost(JSON.parse(r.body));
      return route.fulfill({ status: (a && a.status) || (a ? 200 : 404), headers: cors, contentType: 'application/json', body: JSON.stringify(a ? a.json : { error: 'fixture: onbekend' }) });
    }
    extern.push(u.origin + u.pathname);
    return route.abort();
  });
  return { extern, verzoeken, fouten, zetPost: (f) => { antwoordPost = f; }, posts: () => verzoeken.filter((v) => v.pad === '/mna/financieel/equityanalyse' && v.method === 'POST') };
}
async function naarFinancieel(page, context, baseURL, opts) {
  const net = await onderschep(context, baseURL, opts);
  page.on('pageerror', (e) => net.fouten.push(String(e)));
  page.on('dialog', (d) => d.accept());
  await page.goto('/mna.html?worker=' + W);
  await page.fill('#l-code', CODE);
  await page.click('#l-btn');
  await page.waitForFunction(() => window.S && S.traject, null, { timeout: 20000 });
  await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'financieel'); renderApp(); });
  // Acceptatiepunt 5 (12-12): rekenmodules als tabbladen; de begeleider opent het tabblad Onderhandeling equity bridge.
  if (!opts || opts.rol !== 'verkoper') { const tab = page.locator('.fin-tab[data-fintab="onderhandeling"]'); await tab.waitFor({ timeout: 20000 }); await tab.click(); }
  return net;
}
const ea = (page) => page.locator('#fin-ea');

test('begeleider: scenario\'s, waterfall, controles, locked box en ontvangsten uit de backend (€ 4,85 mln-casus)', async ({ page, context, baseURL }) => {
  const net = await naarFinancieel(page, context, baseURL);
  await expect(ea(page)).toContainText('Equity bridge: twistpunten, scenario\'s en ontvangsten', { timeout: 20000 });
  await expect(page.locator('#fin-ea-scenarios')).toContainText('€ 5.500.000');
  await expect(page.locator('#fin-ea-scenarios')).toContainText('€ 4.850.000');
  await expect(page.locator('#fin-ea-scenarios')).toContainText('€ 5.000.000'); // scenario verkoper: Vpb in het werkkapitaal (dia 10)
  const wf = page.locator('#fin-ea-waterfall');
  for (const t of ['Ondernemingswaarde', 'Rentedragende schuld', 'Equity value (goedgekeurde bridge)', 'Escrow', 'Directe ontvangst bij closing', '€ 4.300.000']) await expect(wf).toContainText(t);
  await expect(page.locator('#fin-ea-controles > div')).toHaveCount(6);
  await expect(page.locator('#fin-ea-mechanisme')).toContainText('€ 4.700.000');
  await expect(page.locator('#fin-ea-ontvangsten')).toContainText('€ 4.300.000');
  await expect(ea(page).locator('.fin-ea-tp')).toHaveCount(1);
  await expect(ea(page).locator('.fin-ea-tp').first()).toContainText('Verschil tussen de standpunten: € 150.000');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('twistpunt toevoegen: Nederlandse bedragen, leeg = null, keuze met motivering; uitkomst ververst', async ({ page, context, baseURL }) => {
  const net = await naarFinancieel(page, context, baseURL);
  await expect(ea(page).locator('.fin-ea-tp')).toHaveCount(1, { timeout: 20000 });
  await page.locator('#fin-ea-nieuw').selectOption('debt_like');
  await ea(page).getByRole('button', { name: 'Twistpunt toevoegen' }).click();
  const tp = ea(page).locator('.fin-ea-tp').nth(1);
  await tp.locator('[data-pad="twistpunten.1.onderwerp"]').fill('Pensioen');
  await tp.locator('[data-pad="twistpunten.1.bedrag"]').fill('120.000');
  await tp.locator('[data-pad="twistpunten.1.standpunt_verkoper"]').fill('In waardering');
  await tp.locator('[data-pad="twistpunten.1.standpunt_koper"]').fill('Debt-like');
  await tp.locator('[data-pad="twistpunten.1.keuze"]').selectOption('koper');
  await tp.locator('[data-pad="twistpunten.1.motivering"]').fill('Nog te betalen na closing');
  await expect(ea(page)).toContainText('Niet opgeslagen wijzigingen');
  await ea(page).getByRole('button', { name: 'Analyse opslaan en doorrekenen' }).click();
  await expect(ea(page)).toContainText('Analyse opgeslagen (versie 2).');
  const b = JSON.parse(net.posts()[0].body);
  expect(b.code).toBe(CODE);
  expect(b.rev).toBe(1);
  expect(b.data.twistpunten[1]).toMatchObject({ soort: 'debt_like', onderwerp: 'Pensioen', bedrag: 120000, keuze: 'koper' });
  expect(b.data.cash).toMatchObject({ operationeel: 100000, restricted: 150000, excess: 350000 });
  expect(b.data.mechanisme.ticking_fee).toBeNull();      // leeg blijft onbekend, nooit 0
  expect(b.data.ontvangsten.escrow).toBe(250000);
  expect(net.posts()[0].headers['x-tussen-key']).toBe(CODE);
  await expect(page.locator('#fin-ea-scenarios')).toContainText('€ 4.730.000'); // adviseur: Vpb koper + pensioen koper (dia 7)
  await expect(ea(page).locator('.fin-ea-tp').nth(1)).toContainText('€ 4.730.000');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('ongeldig bedrag wordt geweigerd zonder verzoek; 409 behoudt het concept', async ({ page, context, baseURL }) => {
  const net = await naarFinancieel(page, context, baseURL);
  await expect(ea(page).locator('.fin-ea-tp')).toHaveCount(1, { timeout: 20000 });
  await ea(page).locator('[data-pad="ontvangsten.escrow"]').fill('25,0,0');
  await ea(page).getByRole('button', { name: 'Analyse opslaan en doorrekenen' }).click();
  await expect(ea(page)).toContainText('Ongeldig bedrag bij escrow');
  expect(net.posts().length).toBe(0);
  await ea(page).locator('[data-pad="ontvangsten.escrow"]').fill('200.000');
  net.zetPost(() => ({ status: 409, json: { error: 'Intussen gewijzigd.', code: 'REV_CONFLICT', equityanalyse: FX.v2.equityanalyse } }));
  await ea(page).getByRole('button', { name: 'Analyse opslaan en doorrekenen' }).click();
  await expect(ea(page)).toContainText('Iemand anders heeft de analyse intussen opgeslagen (versie 2)');
  await expect(ea(page).locator('[data-pad="ontvangsten.escrow"]')).toHaveValue('200.000');
  await expect(ea(page)).toContainText('Niet opgeslagen wijzigingen');
  expect(JSON.parse(net.posts()[0].body).data.ontvangsten.escrow).toBe(200000);
  expect(net.fouten).toEqual([]);
});

test('telefoonbreedte: geen horizontaal scrollen; transactievergelijking pas geladen na openen', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const net = await naarFinancieel(page, context, baseURL);
  await expect(page.locator('#fin-ea-waterfall')).toBeVisible({ timeout: 20000 });
  const breed = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(breed).toBeLessThanOrEqual(0);
  expect(net.verzoeken.some((v) => v.pad === '/mna/financieel/transactievorm')).toBe(false);
});

test('verkoper: geen equity-bridge-analyse in beeld en geen verzoek ernaar', async ({ page, context, baseURL }) => {
  const net = await naarFinancieel(page, context, baseURL, { rol: 'verkoper' });
  await expect(page.locator('#fin-aanlevering')).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(500);
  await expect(page.locator('#fin-panel')).toHaveCount(0); // KVM-037
  await expect(page.locator('#fin-aanlevering')).not.toContainText('Target');
  expect(net.verzoeken.some((v) => v.pad === '/mna/financieel')).toBe(false);
  await expect(page.locator('#fin-ea')).toHaveCount(0);
  for (const t of ['onderhandeling', 'waardering', 'structuur']) await expect(page.locator('.fin-tab[data-fintab="' + t + '"]')).toHaveCount(0); // alleen begeleider (equity-samenvatting zag de verkoper al vóór de tabbladen)
  expect(net.verzoeken.some((v) => v.pad.startsWith('/mna/financieel/equityanalyse'))).toBe(false);
  expect(net.extern).toEqual([]);
});

// KVM-037 §14: de gebruiksverklaring staat op het scherm en automatisch op elke afdruk of PDF, ook via het browsermenu.
test('adviseur: gebruiksverklaring op het scherm en volledig op de afdruk', async ({ page, context, baseURL }) => {
  await naarFinancieel(page, context, baseURL, { rol: 'tussenpersoon' });
  await expect(page.locator('#fin-panel')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('#fin-panel [data-testid=prof-scherm]')).toContainText('Professioneel hulpmiddel voor adviseurs');
  await expect(page.locator('[data-testid=prof-print]')).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('[data-testid=prof-print]')).toBeVisible();
  await expect(page.locator('[data-testid=prof-print]')).toContainText('geen zelfstandig financieel, fiscaal, juridisch of waarderingsadvies');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(page.locator('[data-testid=prof-print]')).toHaveCount(0);
});
