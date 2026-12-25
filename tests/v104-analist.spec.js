// V104 (GO Marcel 25-12-2026): beperkte dossiergebonden analistentoegang, schermproef adv.html tegen STAGING.
// Uitsluitend synthetische accounts en dossiers; wordt na afloop verwijderd.
import { test, expect } from '@playwright/test';
import { api, d1, leesAdminKey, WORKER, IS_STAGING_WORKER, zetMfaUitVoorTest, ruimTrajectOp, verwijderTestGebruiker } from './lib.mjs';

const ADMIN = leesAdminKey(), WW = 'TestWachtwoord123!', ts = Date.now();

test.describe('V104 analistentoegang op het scherm', () => {
  test.skip(!ADMIN || !IS_STAGING_WORKER, 'alleen tegen staging met beheersleutel');
  const U = {}; let T = null, kantoor = null;

  test.beforeAll(async () => {
    test.setTimeout(180000);
    for (const [k, naam] of [['adv', 'Synth Adviseur'], ['an', 'Synth Analist']]) {
      const email = `v104-${k}-${ts}@bisschopsfinancing.test`;
      const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam, bedrijf: 'Synth V104 ' + k + ts, email } });
      await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
      await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
      zetMfaUitVoorTest(email);
      U[k] = { id: uit.json.id, email, naam };
    }
    kantoor = d1(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${U.adv.id}'`)[0].kantoor_id;
    d1(`UPDATE bf_gebruikers SET kantoor_id='${kantoor}', kantoor_rol='lid' WHERE id='${U.an.id}'`);
    const c = await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'Synth V104 Dossier ' + ts, sector: 'mkb' } });
    T = c.json;
    d1(`UPDATE mna_trajecten SET gebruiker_id='${U.adv.id}' WHERE id='${T.code}'`);
    const pv = await api('POST', '/mna/platformvoorwaarden/accepteren', { headers: { 'x-tussen-key': T.tussen_code }, body: { code: T.tussen_code } });
    expect(pv.status, 'voorwaarden van het dossier: ' + JSON.stringify(pv.json)).toBe(200);
    const sv = await api('POST', '/mna/save', { headers: { 'x-tussen-key': T.tussen_code }, body: { code: T.tussen_code, fase_id: 'financieel', data_json: { omzet3: { value: '1250000', label: 'Omzet laatste boekjaar' } } } });
    expect(sv.status, 'synthetisch intakeveld opgeslagen: ' + JSON.stringify(sv.json)).toBe(200);
  });

  test.afterAll(async () => {
    if (T) { d1(`DELETE FROM mna_analist_toegang WHERE traject_id='${T.code}'`); await ruimTrajectOp(T.code, ADMIN); }
    for (const u of Object.values(U)) await verwijderTestGebruiker(u.id, ADMIN);
  });

  const inloggen = async (page, u) => {
    await page.goto('/adv.html?worker=' + encodeURIComponent(WORKER));
    await page.locator('#l-e').fill(u.email);
    await page.locator('#l-w').fill(WW);
    await page.locator('#l-btn').click();
    await expect(page.getByRole('button', { name: 'Toegewezen dossiers' })).toBeVisible({ timeout: 20000 });
  };

  test('adviseur geeft toegang, analist werkt, adviseur trekt in', async ({ browser }) => {
    test.setTimeout(150000);
    const fouten = [], kort = async (breedte) => { const c = await browser.newContext({ viewport: { width: breedte, height: 900 } }); const p = await c.newPage(); p.on('pageerror', (e) => fouten.push(e.message)); return p; };
    const adv = await kort(1440), an = await kort(1440);
    await inloggen(an, U.an);
    await an.getByRole('button', { name: 'Toegewezen dossiers' }).click();
    await expect(an.getByText('Er zijn geen dossiers aan jou toegewezen.')).toBeVisible({ timeout: 20000 });

    await inloggen(adv, U.adv);
    await adv.getByRole('button', { name: 'Toegewezen dossiers' }).click();
    const beheer = adv.getByTestId('an-beheer');
    await beheer.locator('select').first().selectOption(T.code);
    await beheer.locator('select[name=gebruiker]').selectOption(U.an.id);
    await beheer.getByRole('button', { name: 'Toegang geven' }).click();
    await expect(adv.getByTestId('an-toegang')).toContainText('Synth Analist', { timeout: 20000 });

    await an.getByRole('button', { name: 'Vandaag' }).click();
    await an.getByRole('button', { name: 'Toegewezen dossiers' }).click();
    const dossier = an.getByTestId('an-dossier');
    await expect(dossier).toContainText('Synth V104 Dossier', { timeout: 20000 });
    const html = await an.content();
    for (const code of [T.code, T.tussen_code, T.koper_code]) if (code) expect(html.includes(code), 'geen dossiercode in het analistscherm').toBe(false);
    await dossier.getByRole('button', { name: 'Dossier bekijken' }).click();
    await expect(dossier.getByTestId('an-inzage')).toContainText('1250000', { timeout: 20000 });
    await expect(dossier.getByTestId('an-fase').first()).toContainText('Omzet laatste boekjaar');
    for (const code of [T.code, T.tussen_code, T.koper_code]) if (code) expect((await an.content()).includes(code), 'geen dossiercode in de inzage').toBe(false);
    await dossier.locator('input[name=titel]').fill('Synth analyse staat klaar');
    await dossier.getByRole('button', { name: 'Overdragen' }).click();
    await expect(an.getByText('Overgedragen aan de adviseur.')).toBeVisible({ timeout: 20000 });
    await an.setViewportSize({ width: 390, height: 844 });
    expect(await an.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'geen horizontaal scrollen op 390 px').toBe(true);

    await adv.getByTestId('an-toegang').getByRole('button', { name: 'Intrekken' }).click();
    await expect(adv.getByText('Nog niemand heeft toegang.')).toBeVisible({ timeout: 20000 });
    await an.setViewportSize({ width: 1440, height: 900 });
    await an.getByRole('button', { name: 'Vandaag' }).click();
    await an.getByRole('button', { name: 'Toegewezen dossiers' }).click();
    await expect(an.getByText('Er zijn geen dossiers aan jou toegewezen.')).toBeVisible({ timeout: 20000 });
    expect(fouten).toEqual([]);
  });
});
