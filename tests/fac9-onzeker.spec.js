// FAC-9 (W01, rij 52): het onzeker-scherm tegen STAGING met echte serverantwoorden. Alleen synthetisch; er wordt niets verstuurd.
import { test, expect } from '@playwright/test';
import { api, d1, leesAdminKey, WORKER, IS_STAGING_WORKER, zetMfaUitVoorTest, ruimTrajectOp, verwijderTestGebruiker } from './lib.mjs';

const ADMIN = leesAdminKey(), WW = 'TestWachtwoord123!', ts = Date.now();

test.describe('FAC-9 onzekere verzenduitkomst op het scherm', () => {
  test.skip(!ADMIN || !IS_STAGING_WORKER, 'alleen tegen staging met beheersleutel');
  let U = null, T = null;
  test.afterAll(async () => {
    if (U && U.id) d1(`DELETE FROM opdracht_factuur_verzendingen WHERE id LIKE 'ofvs-${ts}-%'`);
    if (T) await ruimTrajectOp(T, ADMIN);
    if (U) await verwijderTestGebruiker(U.id, ADMIN);
  });

  test('waarschuwing volgt de volgorde van de echte verzendgeschiedenis', async ({ page }) => {
    test.setTimeout(180000);
    const fouten = []; page.on('pageerror', (e) => fouten.push(e.message)); page.on('dialog', (d) => d.accept());
    const email = `fac9-${ts}@bisschopsfinancing.test`;
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth Eigenaar', bedrijf: 'Synth FAC9 ' + ts, email } });
    expect(uit.status, JSON.stringify(uit.json)).toBe(200);
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    zetMfaUitVoorTest(email); U = { id: uit.json.id };
    const tr = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'Synth FAC9 Opdrachtgever ' + ts, contact_naam: 'Synth', contact_email: `og-${ts}@v.invalid`, traject_type: 'Verkoop', sector: 'mkb', opdrachtgever_rol: 'verkoper' } } });
    expect(tr.status, JSON.stringify(tr.json)).toBe(200); T = tr.json.code;
    for (const code of [tr.json.code, tr.json.koper_code, tr.json.tussen_code].filter(Boolean)) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });

    await page.goto('/adv.html?worker=' + encodeURIComponent(WORKER));
    await page.locator('#l-e').fill(email); await page.locator('#l-w').fill(WW); await page.locator('#l-btn').click();
    await page.locator('.wr-nav').waitFor();
    const tok = await page.evaluate(() => G.token);
    for (const [pad, body] of [['onderdeel', { soort: 'aanvang', bedrag: 5000, idem: 'a' + ts }], ['gebeurtenis', { soort: 'ondertekening', datum: new Date().toISOString().slice(0, 10) /* de server rekent in UTC */, idem: 'g' + ts }]]) {
      const h = await api('POST', '/mna/honorarium/' + pad, { headers: { 'x-gebruiker-token': tok }, body: { traject_id: T, ...body } });
      expect(h.status, JSON.stringify(h.json)).toBe(200);
    }
    const nav = async (t) => { const k = page.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }); if (!(await k.count())) await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); await k.click(); };
    await page.evaluate((id) => wrNaarOverleg(id), T);
    await page.locator('button', { hasText: 'Honoraria tonen' }).first().click();
    await page.getByTestId('hon-factuur').click(); const ed = page.locator('#fc-editor'); await ed.waitFor();
    for (const [k, v] of [['adres', 'Teststraat 1'], ['postcode', '1234 AB'], ['plaats', 'Teststad']]) await ed.locator('[name=d_' + k + ']').fill(v);
    await page.getByTestId('fc-bewaar').click(); await page.getByTestId('fc-totaal').waitFor();
    await nav('Facturen'); await page.locator('.kd-tab', { hasText: 'Instellingen' }).click(); const fi = page.locator('#fc-inst');
    for (const [k, v] of [['tenaamstelling', 'Synth Kantoor BV'], ['adres', 'Kantoorlaan 2'], ['postcode', '4321 BA'], ['plaats', 'Teststad'], ['kvk', '12345678'], ['btw_nummer', 'NL123456789B01'], ['iban', 'NL91 ABNA 0417 1643 00'], ['prefix', 'SK'], ['start_nummer', '101']]) await fi.locator('[name=' + k + ']').fill(v);
    await fi.locator('[name=actief]').check(); await fi.locator('button[type=submit]').click(); await page.locator('.wr-groen-bg').waitFor();
    const openFactuur = async () => { const terug = page.locator('button', { hasText: '← Facturen' }); if (await terug.count()) await terug.click(); else { await nav('Facturen'); await page.locator('.kd-tab', { hasText: 'Facturen' }).click(); } await page.locator('[data-testid=fc-lijst] .wr-link').first().click(); await page.getByTestId('fc-totaal').waitFor(); };
    await openFactuur();
    await page.locator('button', { hasText: 'Definitief maken' }).click();
    await page.locator('.fc-actie input[type=checkbox]').check(); await page.getByTestId('fc-definitief').click(); await page.locator('h1', { hasText: 'Factuur SK' }).waitFor();

    const f = d1(`SELECT id, eigenaar FROM opdracht_facturen WHERE mandaat_id='${T}' AND soort='factuur' LIMIT 1`)[0];
    expect(f && f.id, 'factuur in de stagingdatabase').toBeTruthy();
    const T0 = Date.now() - 100000;
    const zet = (rijen) => { d1(`DELETE FROM opdracht_factuur_verzendingen WHERE factuur_id='${f.id}'`); for (const [n, status, adres, t] of rijen) d1(`INSERT INTO opdracht_factuur_verzendingen (id,eigenaar,factuur_id,ontvanger,onderwerp,status,door_id,door_naam,aangemaakt_op,afgerond_op) VALUES ('ofvs-${ts}-${n}','${f.eigenaar}','${f.id}','${adres}','Synth','${status}','synth','Synth Eigenaar',${t},${t})`); };
    const knop = page.getByTestId('fc-versturen');

    zet([[1, 'onbekend', 'u@voorbeeld.invalid', T0]]);
    await openFactuur(); await expect(knop).toBeVisible(); await knop.click();
    await expect(page.getByTestId('fc-onbekend')).toContainText('u@voorbeeld.invalid');
    await expect(page.locator('.fc-actie input[name=opnieuw]')).toHaveCount(1);

    zet([[2, 'onbekend', 'u@voorbeeld.invalid', T0], [3, 'verzonden', 'v@voorbeeld.invalid', T0 + 5000]]);
    await openFactuur(); await knop.click();
    await expect(page.locator('.fc-actie')).toContainText('al verstuurd naar v@voorbeeld.invalid');
    await expect(page.getByTestId('fc-onbekend')).toHaveCount(0);

    zet([[4, 'verzonden', 'v@voorbeeld.invalid', T0], [5, 'onbekend', 'u@voorbeeld.invalid', T0 + 5000]]);
    await openFactuur(); await knop.click();
    await expect(page.getByTestId('fc-onbekend')).toContainText('u@voorbeeld.invalid');
    await expect(page.locator('.fc-actie input[name=opnieuw]')).toHaveCount(1);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'geen horizontaal scrollen op 390 px').toBe(true);
    expect(fouten).toEqual([]);
  });
});
