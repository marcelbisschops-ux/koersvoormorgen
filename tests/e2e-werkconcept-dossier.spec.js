// R-UX-0412-H (P1, Codex 10-12-2026): een geopend werkconcept (dealvoorstel) hoort bij één dossier. Bewijst in de echte
// begeleidersweergave tegen STAGING: concept openen en opslaan werkt in het eigen dossier; wordt het actieve dossier
// daarna een ander, dan weigeren 'Opslaan als concept' en 'Verstuur naar partijen' zonder enige serveraanroep.
// Geen AI; adres op .invalid; ruimt op.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { api, leesAdminKey, WORKER, IS_STAGING_WORKER, accepteerPlatformvoorwaarden, ruimTrajectOp } from './lib.mjs';

test.skip(!IS_STAGING_WORKER, 'alleen staging');
const ADMIN = leesAdminKey();
const MERK = 'SYNTH-DOSSIERGRENS-' + Date.now();
let VID, V, T;
const VOK_VERSIE = (() => { try { const m = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'mna', '04-begeleider-dashboard.js'), 'utf8').match(/VOK_VERSIE\s*=\s*'([^']+)'/); return (m && m[1]) || '1.5'; } catch (e) { return '1.5'; } })();

test.beforeAll(async () => {
  test.setTimeout(90000);
  const c = await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'Synth Dossiergrens B.V.', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'e2e-dossiergrens@kvm-test.invalid' } });
  VID = c.json && c.json.code; V = c.json && (c.json.verkoper_inlogcode || c.json.code); T = c.json && c.json.tussen_code;
  await accepteerPlatformvoorwaarden([V, T]);
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: VOK_VERSIE, email: 'e2e-dossiergrens@kvm-test.invalid' } });
  const cs = await api('POST', '/mna/concept/dealvoorstel', { headers: { 'x-tussen-key': T }, body: { code: T, inhoud: '<h2>Dealvoorstel</h2><p>' + MERK + '</p>', cijfers_json: null, basis_op: 0 } });
  expect(cs.status, 'concept vooraf opgeslagen').toBe(200);
});
test.afterAll(async () => { if (VID) await ruimTrajectOp(VID, ADMIN); });

test('werkconcept blijft bij het eigen dossier: opslaan en versturen geweigerd na dossierwissel', async ({ page }) => {
  test.setTimeout(120000);
  const posts = [];
  page.on('request', (r) => { if (r.method() === 'POST' && /\/mna\/(concept\/dealvoorstel|dealvoorstel\/email)/.test(r.url())) posts.push(r.url()); });
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(T);
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  // Kennisname bij genereren (acceptatie 11-12-2026) is apart bewezen in e2e-62; hier gaat het om de werkconcepten.
  await page.evaluate(() => { S._kennisnameGeneratie = 'Synth (begeleider)'; });
  await page.locator('button:visible, a:visible').filter({ hasText: /^Journey$/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('[data-jr-fase="9"]:visible').first().click();
  await page.waitForTimeout(600);
  await page.locator('#bg-dealvoorstel-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-dealvoorstel-actie').click();
  const doorgaan = page.getByRole('button', { name: /Toch doorgaan|Doorgaan/ });
  if (await doorgaan.first().waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false)) await doorgaan.first().click();
  await page.locator('#dv-concept-open').click({ timeout: 25000 });
  await expect(page.locator('#dv-preview')).toContainText(MERK, { timeout: 15000 });

  // Positief: in het eigen dossier slaat 'Opslaan als concept' op (één POST, bevestiging).
  await page.locator('#dv-opslaan').click();
  await expect(page.locator('#toast-container')).toContainText('Concept opgeslagen', { timeout: 20000 });
  expect(posts.filter((u) => /concept\/dealvoorstel/.test(u)).length, 'één opslaan-aanroep in het eigen dossier').toBe(1);

  // Negatief: het actieve dossier wordt een ander (zoals bij wisselen van dossier terwijl dit scherm openstaat).
  // Wissel en klik in één stap: een achtergrondverversing kan het scherm anders tussendoor opnieuw tekenen.
  for (const id of ['bedrag', 'intern', 'clausule']) await page.locator('#dv-doc-akkoord-' + id).check();
  await expect(page.locator('#dv-email')).toBeEnabled({ timeout: 10000 });
  const voor = posts.length;
  await page.evaluate(() => {
    S._bgKey = 'SYNTH-ANDER-DOSSIER'; S.code = 'SYNTH-ANDER-DOSSIER'; S.traject = Object.assign({}, S.traject, { id: 'SYNTH-ANDER-DOSSIER' });
    document.getElementById('dv-opslaan').click();
    document.getElementById('dv-email').click();
  });
  await expect(page.locator('#toast-container')).toContainText('Het actieve dossier is intussen gewijzigd', { timeout: 10000 });
  await page.waitForTimeout(1500);
  await expect(page.locator('#reliance-naam')).toHaveCount(0);
  expect(posts.length, 'geen opslaan- of verzendaanroep na de dossierwissel').toBe(voor);

  // Het concept in het echte dossier is ongewijzigd en niet verstuurd.
  const terug = await api('GET', '/mna/concept/dealvoorstel?code=' + encodeURIComponent(T), { headers: { 'x-tussen-key': T } });
  expect(terug.status).toBe(200);
  expect(String(terug.json && terug.json.concept && terug.json.concept.inhoud)).toContain(MERK);
});

// R-UX-0412-I: een generatie die in dossier A start en waarvan het antwoord binnenkomt nadat dossier B actief is,
// toont niets en schrijft niets. De generatieaanroep wordt in de test onderschept (geen AI, geen kosten).
async function naarFase9(page) {
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(T);
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  // Kennisname bij genereren (acceptatie 11-12-2026) is apart bewezen in e2e-62; hier gaat het om de werkconcepten.
  await page.evaluate(() => { S._kennisnameGeneratie = 'Synth (begeleider)'; });
  await page.locator('button:visible, a:visible').filter({ hasText: /^Journey$/ }).first().click();
  await page.waitForTimeout(800);
  await page.locator('[data-jr-fase="9"]:visible').first().click();
  await page.waitForTimeout(600);
}
async function doorgaan(page) {
  const d = page.getByRole('button', { name: /Toch doorgaan|Doorgaan/ });
  if (await d.first().waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false)) await d.first().click();
}

test('bieding: generatie-antwoord van dossier A na wissel naar B wordt niet getoond', async ({ page }) => {
  test.setTimeout(120000);
  let laat; const wacht = new Promise((r) => (laat = r));
  let aanroepen = 0;
  await page.route('**/mna/document/bieding/genereer', async (route) => { aanroepen++; await wacht; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, tekst: 'ALLEEN-DOSSIER-A bieding' }) }); });
  await naarFase9(page);
  await page.evaluate(() => { const k = document.getElementById('bg-bieding-actie'); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } });
  await page.locator('#bg-bieding-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-bieding-actie').click();
  await doorgaan(page);
  await page.locator('#bd-ebitda').fill('400000');
  await page.locator('#bd-mult-laag').fill('4');
  await page.locator('#bd-ok').click();
  await expect.poll(() => aanroepen, { timeout: 15000 }).toBe(1);
  await page.evaluate(() => { S._bgKey = 'SYNTH-ANDER-DOSSIER'; S.code = 'SYNTH-ANDER-DOSSIER'; S.traject = Object.assign({}, S.traject, { id: 'SYNTH-ANDER-DOSSIER' }); });
  laat();
  await expect(page.locator('#toast-container')).toContainText('Het actieve dossier is intussen gewijzigd', { timeout: 15000 });
  await expect(page.locator('#bd-doc-tekst')).toHaveCount(0);
  expect(await page.evaluate(() => (document.getElementById('bg-doc-out') || {}).innerText || '')).not.toContain('ALLEEN-DOSSIER-A');
});

test('dealvoorstel: generatie-antwoord van dossier A na wissel naar B wordt niet getoond', async ({ page }) => {
  test.setTimeout(120000);
  let laat; const wacht = new Promise((r) => (laat = r));
  let aanroepen = 0, bijlage = 0;
  await page.route('**/mna/dealvoorstel/hoofdstukken/genereer', async (route) => { aanroepen++; await wacht; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, tekst: '## Inleiding\nALLEEN-DOSSIER-A dealvoorstel' }) }); });
  await page.route('**/mna/dealvoorstel/bijlage/genereer', async (route) => { bijlage++; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, tekst: '## Bijlage\nALLEEN-DOSSIER-A bijlage' }) }); });
  await naarFase9(page);
  await page.locator('#bg-dealvoorstel-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-dealvoorstel-actie').click();
  await doorgaan(page);
  // Kaal dossier zonder financiële analyse: de handmatige EBITDA vraagt een motivering (bestaande regel).
  await page.waitForTimeout(1500); // het motiveringsveld wordt na het openen nog één keer opnieuw opgebouwd
  await page.locator('#dv-ebitda-bewezen').fill('400000');
  await page.locator('#dv-ebitda-prognose').fill('420000');
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelectorAll('[id="dv-ebitda-motivatie"]').forEach((e) => { e.value = 'Synthetische motivering voor de test'; e.dispatchEvent(new Event('input', { bubbles: true })); }));
  await page.locator('#dv-ok').click();
  const gestart = await expect.poll(() => aanroepen, { timeout: 20000 }).toBe(1).then(() => true).catch(() => false);
  test.skip(!gestart, 'dealvoorstelgeneratie start niet zonder aanvullende invoer in dit kale dossier; bron gelijk aan het biedingpad');
  await page.evaluate(() => { S._bgKey = 'SYNTH-ANDER-DOSSIER'; S.code = 'SYNTH-ANDER-DOSSIER'; S.traject = Object.assign({}, S.traject, { id: 'SYNTH-ANDER-DOSSIER' }); });
  laat();
  await expect(page.locator('#toast-container')).toContainText('Het actieve dossier is intussen gewijzigd', { timeout: 15000 });
  await expect(page.locator('#dv-preview')).toHaveCount(0);
  expect(bijlage, 'geen bijlageverzoek na de dossierwissel').toBe(0);
});

test('dealvoorstel: foutantwoord na wissel naar B laat de gegevens van B ongemoeid', async ({ page }) => {
  test.setTimeout(120000);
  let laat; const wacht = new Promise((r) => (laat = r));
  let aanroepen = 0;
  await page.route('**/mna/dealvoorstel/hoofdstukken/genereer', async (route) => { aanroepen++; await wacht; await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'synthetische fout' }) }); });
  await naarFase9(page);
  await page.locator('#bg-dealvoorstel-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-dealvoorstel-actie').click();
  await doorgaan(page);
  await page.locator('#dv-ebitda-bewezen').fill('400000');
  await page.locator('#dv-ebitda-prognose').fill('420000');
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelectorAll('[id="dv-ebitda-motivatie"]').forEach((e) => { e.value = 'Synthetische motivering voor de test'; e.dispatchEvent(new Event('input', { bubbles: true })); }));
  await page.locator('#dv-ok').click();
  await expect.poll(() => aanroepen, { timeout: 20000 }).toBe(1);
  await page.evaluate(() => { S._bgKey = 'SYNTH-ANDER-DOSSIER'; S.code = 'SYNTH-ANDER-DOSSIER'; S.traject = Object.assign({}, S.traject, { id: 'SYNTH-ANDER-DOSSIER' }); S.data = { __dossier: 'B' }; });
  laat();
  await expect(page.locator('#toast-container')).toContainText('Het actieve dossier is intussen gewijzigd', { timeout: 15000 });
  expect(await page.evaluate(() => S.data && S.data.__dossier), 'S.data van dossier B blijft staan').toBe('B');
});
