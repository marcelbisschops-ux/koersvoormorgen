// ACCEPT-007 op staging via de schermen: de beheerder ziet een traject van een andere adviseur zonder codes of inhoud, kan een
// lopend dossier niet verwijderen, de adviseur geeft akkoord in het dossier, en pas dan verwijdert de beheerder het. Volledig
// synthetisch; geen e-mail (gereserveerde testadressen). Het adviseursaccount krijgt voor de "echte adviseur"-proef een adres
// buiten de testdomeinen dat niet bestaat; er wordt nergens naar verzonden.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { api, leesAdminKey, WORKER, IS_STAGING_WORKER, accepteerPlatformvoorwaarden, ruimTestTrajectOp, verwijderTestGebruiker, marilynTab, d1 } from './lib.mjs';
test.skip(!IS_STAGING_WORKER, 'alleen staging');
const ADMIN = leesAdminKey(), M = 'SYNTH-A007-' + Date.now(), KLANT = M + ' Klant B.V.', ANDER = M + ' Ander B.V.', WW = 'Synth-' + Date.now() + '-Aa1!', EMAIL = M.toLowerCase() + '@kvm-test.invalid';
const VOK = (fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'mna', '04-begeleider-dashboard.js'), 'utf8').match(/VOK_VERSIE\s*=\s*'([^']+)'/) || [])[1];
let gid, A = {}, B = {};
const bestaat = async (id) => d1("SELECT COUNT(*) AS n FROM mna_trajecten WHERE id='" + id + "'")[0].n === 1;
test.beforeAll(async () => {
  test.setTimeout(120000);
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: M + ' Adviseur', bedrijf: M + ' Kantoor', email: EMAIL } });
  gid = u.json.id; await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: EMAIL, wachtwoord: WW } });
  await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 3, modules: { traject: true, contracten: true } } });
  for (const [o, naam] of [[A, KLANT], [B, ANDER]]) {
    const c = await api('POST', '/adviseur/create', { body: { email: EMAIL, wachtwoord: WW, traject: { kantoor_naam: naam, traject_type: 'Verkoop' } } });
    expect(c.status, 'traject aangemaakt').toBe(200); o.id = c.json.code; o.t = c.json.tussen_code; o.v = c.json.verkoper_inlogcode || c.json.code;
    await accepteerPlatformvoorwaarden({ verkoper: o.v, tussenpersoon: o.t }); await api('POST', '/mna/vok/teken', { body: { code: o.t, naam: M, versie: VOK, email: EMAIL } });
  }
  d1("UPDATE bf_gebruikers SET email='" + M.toLowerCase() + "@synthetisch-bestaat-niet.nl' WHERE id='" + gid + "' AND naam LIKE 'SYNTH-A007-%'");
});
test.afterAll(async () => {
  test.setTimeout(90000);
  if (gid) d1("UPDATE bf_gebruikers SET email='" + EMAIL + "' WHERE id='" + gid + "' AND naam LIKE 'SYNTH-A007-%'");
  for (const o of [A, B]) if (o.id && await bestaat(o.id)) await ruimTestTrajectOp(o.id, o.t);
  if (gid) await verwijderTestGebruiker(gid, ADMIN);
});
async function marilyn(page) {
  await page.goto('/marilyn.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#nood summary').click(); await page.locator('#ak').fill(ADMIN); await page.locator('#login-btn').click();
  await marilynTab(page, 't-mna'); await expect(page.locator('#mna-zoek')).toBeVisible({ timeout: 20000 });
  await page.fill('#mna-zoek', KLANT); await page.waitForTimeout(200);
}
test('beheerder ziet, wordt geweigerd, adviseur geeft akkoord, beheerder verwijdert', async ({ page, browser }) => {
  test.setTimeout(180000); await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = []; page.on('pageerror', (e) => fouten.push(e.message));
  await marilyn(page);
  const rij = page.locator('tr[data-mna-rij]:visible'); await expect(rij).toHaveCount(1);
  await expect(rij).toContainText(KLANT); await expect(rij).toContainText(M + ' Kantoor'); await expect(rij).toContainText('Andere adviseur'); await expect(rij).toContainText('Laatst:');
  for (const c of [A.id, A.t, A.v]) expect((await page.content()).includes(c), 'geen toegangscode in de pagina').toBe(false);
  await rij.locator('.btn-beheer-ext').click();
  await expect(page.locator('#xb-stand')).toContainText('Verwijderen kan nu niet'); await expect(page.locator('#xb-weg')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/a007-geweigerd.png' }); await page.locator('#xb-sluit').click();

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), adv = await ctx.newPage();
  await adv.goto('/mna.html?worker=' + encodeURIComponent(WORKER)); await adv.locator('#l-code').fill(A.t); await adv.locator('#l-btn').click();
  await adv.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 30000 });
  await adv.waitForFunction(() => { const k = document.getElementById('bg-verwijderakkoord'); return k && !k.hidden && k.onclick; }, null, { timeout: 20000 });
  if (!(await adv.locator('#bg-verwijderakkoord').isVisible())) await adv.locator('#mt-zij button').filter({ hasText: 'Koper-toegang' }).first().click();
  await expect(adv.locator('#bg-verwijderakkoord'), 'adviseur vindt de knop').toBeVisible({ timeout: 10000 });
  await adv.locator('#bg-verwijderakkoord').click(); await expect(adv.locator('#va-ok')).toBeDisabled();
  await adv.locator('#va-veilig').check(); await adv.screenshot({ path: 'test-results/a007-akkoord.png' }); await adv.locator('#va-ok').click();
  await expect(adv.locator('#bg-verwijderakkoord')).toHaveText('Akkoord voor verwijdering intrekken'); await ctx.close();

  await rij.locator('.btn-beheer-ext').click();
  await expect(page.locator('#xb-stand')).toContainText('De adviseur heeft akkoord gegeven');
  await page.selectOption('#xb-reden', 'verzoek_adviseur'); await page.fill('#xb-naam', KLANT); await expect(page.locator('#xb-weg')).toBeDisabled();
  await page.locator('#xb-bewaar').check(); await expect(page.locator('#xb-weg')).toBeEnabled(); await page.screenshot({ path: 'test-results/a007-mag.png' });
  await page.locator('#xb-weg').click(); await expect(page.locator('#toast-container')).toContainText('is verwijderd', { timeout: 20000 });
  expect(await bestaat(A.id), 'dossier weg').toBe(false); expect(await bestaat(B.id), 'ander dossier van dezelfde adviseur blijft').toBe(true);
  const weigering = await api('POST', '/admin/delete/mna/' + B.id, { adminKey: ADMIN }); expect(weigering.status, 'directe verwijderroute blijft dicht').toBe(403);
  expect(fouten).toEqual([]);
});
