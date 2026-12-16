// N-160, vervangen door KVM-037 (16-12-2026): in fase Financieel is 'Genereer advies' er alleen voor de adviseur; de verkoper
// krijgt een eerlijke uitleg (de server weigert); in andere fasen blijft de knop. Er wordt niet geklikt (geen AI-aanroep).
// STAGING, fictief, geen AI, ruimt op.
import fs from 'fs';
import { test, expect } from '@playwright/test';
import { api, leesAdminKey, accepteerPlatformvoorwaarden, ruimTrajectOp, IS_STAGING_WORKER, WORKER } from './lib.mjs';

test.skip(!IS_STAGING_WORKER, 'alleen staging');
const ADMIN = leesAdminKey();
let T;
test.beforeAll(async () => {
  T = (await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'Synth N160 Advies B.V.', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v@synth.invalid' } })).json;
  // N-120 batch F: T.v = verkoper-inlogcode (legacy = traject-ID); T.code blijft het traject-ID (opruimen/D1/openTraject).
  if (T) T.v = T.verkoper_inlogcode || T.code;
  await accepteerPlatformvoorwaarden([T.v, T.tussen_code, T.koper_code]);
  const src = fs.readFileSync(new URL('../mna/04-begeleider-dashboard.js', import.meta.url), 'utf8');
  const versie = (src.match(/VOK_VERSIE\s*=\s*'([^']+)'/) || [])[1] || '1.5';
  await api('POST', '/mna/vok/teken', { body: { code: T.tussen_code, naam: 'Synth Begeleider', versie, email: 'b@synth.invalid' } });
});
test.afterAll(async () => { if (T) { const r = await ruimTrajectOp(T.code, ADMIN); expect(r && r.ok).toBeTruthy(); } });

test('Genereer advies: in Financieel alleen voor de adviseur, in Commercieel ook voor de verkoper', async ({ browser }) => {
  test.setTimeout(90000);
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const fouten = []; page.on('pageerror', (e) => fouten.push(e.message));
  await page.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-code').fill(T.v);
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.rol === 'verkoper', null, { timeout: 20000 });
  await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'financieel'); renderApp(); });
  await expect(page.locator('.ai-panel')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#gen-btn')).toHaveCount(0);
  await expect(page.locator('.ai-panel')).toContainText('De financiële analyse maakt je adviseur');
  await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'commercieel'); renderApp(); });
  await expect(page.locator('#gen-btn')).toBeVisible({ timeout: 15000 });
  // Review: tijdens het laden blijft de laadindicator staan (if/else-keten intact).
  await page.evaluate(() => { S.aiLoading['commercieel'] = true; renderApp(); });
  await expect(page.locator('.ai-body .spin')).toBeVisible();
  await expect(page.locator('.ai-body')).not.toContainText('Klik op Genereer advies');
  await page.evaluate(() => { S.aiLoading['commercieel'] = false; renderApp(); });
  const adv = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  adv.on('pageerror', (e) => fouten.push(e.message));
  await adv.goto('/mna.html?worker=' + encodeURIComponent(WORKER));
  await adv.locator('#l-code').fill(T.tussen_code);
  await adv.locator('#l-btn').click();
  await adv.waitForFunction(() => window.S && S.rol === 'tussenpersoon', null, { timeout: 20000 });
  await adv.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'financieel'); renderApp(); });
  await expect(adv.locator('#gen-btn')).toBeVisible({ timeout: 15000 });
  expect(fouten).toEqual([]);
});
