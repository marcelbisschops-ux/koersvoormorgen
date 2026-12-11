// #62 (12-09, bevinding 15), herzien acceptatie 11-12-2026 (Marcel): de kennisname hoort bij genereren of definitief
// maken, niet bij printen. Runtimeproef op STAGING in de echte begeleidersweergave: teaser (opgeslagen) → Print/PDF zonder
// pop-up en zonder naaminvoer, wel vastlegging (reliance_bevestiging op naam van de ingelogde begeleider) → Opnieuw
// genereren (AI-antwoord gesimuleerd, geen kosten) → eenmalige kennisname op naam van de ingelogde begeleider
// (reliance_kennisname) → tweede generatie zonder nieuwe kennisname.
// Fictief, geen verzending, testadres .invalid. mna_audit blijft bewust bewaard (besluit P4), het traject wordt opgeruimd.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { api, leesAdminKey, WORKER, d1, IS_STAGING_WORKER, accepteerPlatformvoorwaarden, ruimTrajectOp } from './lib.mjs';

test.skip(!IS_STAGING_WORKER, 'alleen staging');
const ADMIN = leesAdminKey();
const VOK = (() => { try { return (fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'mna', '04-begeleider-dashboard.js'), 'utf8').match(/VOK_VERSIE\s*=\s*'([^']+)'/) || [])[1] || '1.5'; } catch { return '1.5'; } })();
// N-120 batch F: VID = traject-ID (opruimen/D1), V = verkoper-inlogcode (legacy = traject-ID).
let VID, V, T;
test.beforeAll(async () => {
  const c = await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'Synth Disclaimer 62 B.V.', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'e2e-62@kvm-test.invalid' } });
  VID = c.json.code; V = c.json.verkoper_inlogcode || c.json.code; T = c.json.tussen_code;
  await accepteerPlatformvoorwaarden([V, T]);
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: VOK, email: 'e2e-62@kvm-test.invalid' } });
  await api('POST', '/mna/teaser/opslaan', { headers: { 'x-tussen-key': T }, body: { code: T, tekst: 'Een synthetische teasertekst voor de disclaimerproef.' } });
});
test.afterAll(async () => { if (V) await ruimTrajectOp(VID, ADMIN); });

test('#62: geen pop-up bij printen; kennisname eenmalig bij genereren, op naam van de ingelogde gebruiker', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => { window.print = () => {}; window.open = () => ({ document: { write() {}, close() {} }, focus() {}, print() {}, close() {} }); });
  let generaties = 0;
  await page.route('**/mna/teaser/genereer', async (route) => { generaties++; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, teaser_tekst: 'Gesimuleerde teasertekst ' + generaties + '.' }) }); });
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(T);
  const ent = page.waitForResponse((r) => r.url().includes('/mna/entiteiten/'), { timeout: 30000 });
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 20000 });
  await ent; await page.waitForTimeout(800);
  const naam = await page.evaluate(() => S.traject.begeleider_naam || S.traject.begeleider_email || '');
  if (await page.evaluate(() => document.documentElement.getAttribute('data-ui') === '2')) {
    await page.click('#mt-zij [data-mt-naar="journey"]'); await page.waitForTimeout(800);
    await page.evaluate(() => { const k = document.getElementById('bg-teaser-actie'); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } });
  }
  await page.locator('#bg-teaser-actie').click();
  // 1. Printen: geen pop-up, geen naamveld, wel een vastlegging.
  const audit1 = page.waitForResponse((r) => r.url().includes('/mna/audit') && r.request().method() === 'POST');
  await page.locator('#teaser-print-btn').click();
  await audit1;
  await expect(page.locator('#reliance-naam')).toHaveCount(0);
  await expect(page.locator('#kennisname-generatie')).toHaveCount(0);
  // 2. Genereren: eenmalige kennisname, zonder naamveld, op naam van de ingelogde begeleider.
  await page.locator('#teaser-nieuw-btn').click();
  await expect(page.locator('#kennisname-ok')).toBeVisible({ timeout: 10000 });
  expect(generaties, 'de generatie start pas na de kennisname').toBe(0);
  await expect(page.locator('#kennisname-generatie input')).toHaveCount(0);
  const audit2 = page.waitForResponse((r) => r.url().includes('/mna/audit') && r.request().method() === 'POST');
  await page.locator('#kennisname-ok').click();
  await audit2;
  await expect(page.locator('#kennisname-generatie')).toHaveCount(0);
  await expect.poll(() => generaties).toBe(1);
  await expect(page.locator('#teaser-nieuw-btn')).toBeVisible({ timeout: 10000 });
  await page.locator('#teaser-nieuw-btn').click();
  await expect.poll(() => generaties).toBe(2);
  await expect(page.locator('#kennisname-generatie'), 'geen tweede kennisname in dezelfde sessie').toHaveCount(0);
  await page.waitForTimeout(800);
  const rijen = d1("SELECT actie, extra FROM mna_audit WHERE code IN ('" + VID + "','" + V + "','" + T + "') AND actie IN ('reliance_bevestiging','reliance_kennisname') ORDER BY id");
  const verwacht = naam ? naam + ' (begeleider)' : 'begeleider';
  expect(rijen.map((r) => r.actie), 'één print-vastlegging en één kennisname').toEqual(['reliance_bevestiging', 'reliance_kennisname']);
  expect(JSON.parse(rijen[0].extra).bevestigd_door).toBe(verwacht);
  expect(JSON.parse(rijen[0].extra).wijze).toBe('ingelogde_identiteit');
  expect(JSON.parse(rijen[1].extra).bevestigd_door).toBe(verwacht);
  expect(JSON.parse(rijen[1].extra).moment).toBe('genereren');
});
