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
  await page.evaluate(() => { S._bgKey = 'SYNTH-ANDER-DOSSIER'; S.code = 'SYNTH-ANDER-DOSSIER'; S.traject = Object.assign({}, S.traject, { id: 'SYNTH-ANDER-DOSSIER' }); });
  const voor = posts.length;
  await page.locator('#dv-opslaan').click();
  await expect(page.locator('#toast-container')).toContainText('Het actieve dossier is intussen gewijzigd', { timeout: 10000 });
  // Versturen vraagt eerst de drie controlevinkjes; daarna moet de dossiergrens alsnog weigeren.
  for (const id of ['bedrag', 'intern', 'clausule']) await page.locator('#dv-doc-akkoord-' + id).check();
  await expect(page.locator('#dv-email')).toBeEnabled({ timeout: 10000 });
  await page.locator('#dv-email').click();
  await page.waitForTimeout(1500);
  await expect(page.locator('#reliance-naam')).toHaveCount(0);
  expect(posts.length, 'geen opslaan- of verzendaanroep na de dossierwissel').toBe(voor);

  // Het concept in het echte dossier is ongewijzigd en niet verstuurd.
  const terug = await api('GET', '/mna/concept/dealvoorstel?code=' + encodeURIComponent(T), { headers: { 'x-tussen-key': T } });
  expect(terug.status).toBe(200);
  expect(String(terug.json && terug.json.concept && terug.json.concept.inhoud)).toContain(MERK);
});
