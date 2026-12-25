// V104 (GO Marcel 25-12-2026): beperkte dossiergebonden analistentoegang, schermproef adv.html tegen STAGING.
// Uitsluitend synthetische accounts en dossiers; wordt na afloop verwijderd.
import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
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
      expect(uit.status, 'uitnodigen: ' + JSON.stringify(uit.json || uit.tekst)).toBe(200);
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
    if (T) { d1(`DELETE FROM mna_analist_toegang WHERE traject_id='${T.code}'`); d1(`DELETE FROM mna_vok WHERE id='v104vok${ts}'`); await ruimTrajectOp(T.code, ADMIN); }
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
    // Vrijgave per document: standaard niets; alleen wat de adviseur vrijgeeft is zichtbaar, intrekken werkt direct.
    for (const n of ['omzet', 'kosten']) d1(`INSERT INTO mna_documenten (id,traject_id,fase_id,bestand_naam,uploaded_at,methode,verwerking_status) VALUES ('v104d${n}${ts}','${T.code}','financieel','synth-${n}.txt',${ts},'text_direct','PROCESSED')`);
    const herbekijk = async () => { await dossier.getByRole('button', { name: 'Dossier sluiten' }).click(); await dossier.getByRole('button', { name: 'Dossier bekijken' }).click(); await expect(dossier.getByTestId('an-inzage')).toContainText('1250000', { timeout: 20000 }); };
    await herbekijk();
    await expect(dossier.getByTestId('an-document')).toHaveCount(0);
    await beheer.locator('select').first().selectOption('');
    await beheer.locator('select').first().selectOption(T.code);
    const rij = adv.getByTestId('an-vrijgave').filter({ hasText: 'synth-omzet.txt' });
    await expect(adv.getByTestId('an-vrijgave')).toHaveCount(2, { timeout: 20000 });
    await rij.getByRole('button', { name: 'Vrijgeven' }).click();
    await expect(rij.getByRole('button', { name: 'Intrekken' })).toBeVisible({ timeout: 20000 });
    await herbekijk();
    await expect(dossier.getByTestId('an-document')).toHaveCount(1);
    await expect(dossier.getByTestId('an-document')).toContainText('synth-omzet.txt');
    await rij.getByRole('button', { name: 'Intrekken' }).click();
    await expect(rij.getByRole('button', { name: 'Vrijgeven' })).toBeVisible({ timeout: 20000 });
    await herbekijk();
    await expect(dossier.getByTestId('an-document')).toHaveCount(0);
    // Memorandum: zolang de adviseur niets heeft vastgesteld, valt er niets te verstrekken.
    await dossier.getByRole('button', { name: 'Memorandum verstrekken' }).click();
    await expect(dossier.getByTestId('an-im')).toContainText('staat voor dit dossier niet aan', { timeout: 20000 });
    await dossier.getByRole('button', { name: 'Verstrekken sluiten' }).click();
    // Verwerkersovereenkomst voor dit (synthetische) dossier; zonder deze poort weigert de keten externe verstrekking.
    d1(`INSERT INTO mna_vok (id,tussen_code,naam,datum,versie,ip) VALUES ('v104vok${ts}','${String(T.tussen_code).toUpperCase()}','Synth Adviseur',${ts},'1.9','')`);
    // Kandidaat met vastgelegde NDA (synthetisch, .invalid-adres; staging verzendt geen mail).
    d1(`INSERT INTO mna_documenten (id,traject_id,fase_id,bestand_naam,uploaded_at) VALUES ('v104nda${ts}','${T.code}','nda','synth-nda.pdf',${ts})`);
    d1(`INSERT INTO mna_kandidaat (id,traject_id,naam,contact_naam,email,stap,nda_getekend_op,nda_bewijs_doc,created_at,updated_at,rev) VALUES ('v104k${ts}','${T.code}','Synth Koper BV','Synth Contact','koper-${ts}@v104.invalid','nda',${ts},'v104nda${ts}',${ts},${ts},1)`);
    d1(`INSERT INTO mna_kandidaat (id,traject_id,naam,contact_naam,email,stap,created_at,updated_at,rev) VALUES ('v104z${ts}','${T.code}','Synth Zonder NDA','Synth Ander','ander-${ts}@v104.invalid','longlist',${ts},${ts},1)`);
    await dossier.getByRole('button', { name: 'Memorandum verstrekken' }).click();
    await expect(dossier.getByTestId('an-im')).toContainText('nog geen informatiememorandum', { timeout: 20000 });
    // Ook met een kandidaat met NDA: zonder vastgestelde versie geen namen.
    await expect(dossier.getByTestId('an-im')).not.toContainText('Synth Contact');
    await dossier.getByRole('button', { name: 'Verstrekken sluiten' }).click();
    const H = { 'x-tussen-key': T.tussen_code }, tekst = '## Over de onderneming\n\nSynthetisch memorandum zonder cijfers, uitsluitend voor de test.';
    const op = await api('POST', '/mna/verkoopmemorandum/opslaan', { headers: H, body: { code: T.tussen_code, tekst } });
    expect(op.status, 'memorandum opgeslagen: ' + JSON.stringify(op.json)).toBe(200);
    const sha = createHash('sha256').update(tekst.trim()).digest('hex');
    // Akkoord van de verkoper op precies deze versie (synthetisch bewijsstuk), zonder melding aan de verkoper.
    d1(`INSERT INTO mna_documenten (id,traject_id,fase_id,bestand_naam,uploaded_at) VALUES ('v104akk${ts}','${T.code}','juridisch','synth-akkoord.pdf',${ts})`);
    const stand = async () => (await api('GET', '/mna/im-review?code=' + T.tussen_code, { headers: H })).json;
    const rev = async () => { const j = await stand(); return Number((j.review && j.review.rev) ?? j.rev ?? 0); };
    const dl = await api('POST', '/mna/im-review/deel', { headers: H, body: { code: T.tussen_code, rev: await rev() } });
    expect(dl.status, 'gedeeld ter beoordeling: ' + JSON.stringify(dl.json)).toBe(200);
    const tg1 = await api('POST', '/mna/im-review/ter-goedkeuring', { headers: H, body: { code: T.tussen_code, rev: await rev() } });
    expect(tg1.status, 'ter goedkeuring: ' + JSON.stringify(tg1.json)).toBe(200);
    const ak = await api('POST', '/mna/im-review/akkoord-registreren', { headers: H, body: { code: T.tussen_code, rev: await rev(), tekst_sha256: sha, registratie: { wijze: 'email', datum: new Date().toISOString().slice(0, 10), naam: 'Synth Verkoper', bewijs_document_id: 'v104akk' + ts } } });
    expect(ak.status, 'akkoord geregistreerd: ' + JSON.stringify(ak.json)).toBe(200);
    const df = await api('POST', '/mna/verkoopmemorandum/definitief', { headers: H, body: { code: T.tussen_code, tekst_sha256: sha, tekst, vastgesteld_door: 'Synth Adviseur' } });
    expect(df.status, 'memorandum vastgesteld: ' + JSON.stringify(df.json)).toBe(200);
    const sess = await an.evaluate(() => G.token), mijn = await api('GET', '/mna/analist/mijn', { headers: { 'x-gebruiker-token': sess } });
    const tg = mijn.json.dossiers[0].toegang_id, AH = { 'x-gebruiker-token': sess };
    const zonder = await api('POST', '/mna/analist/im/verstrekken', { headers: AH, body: { toegang_id: tg, kandidaat_id: 'v104z' + ts, bevestigd: true } });
    expect([zonder.status, zonder.json.code], 'zonder NDA geweigerd').toEqual([409, 'NDA_VEREIST']);
    const zelf = await api('POST', '/mna/analist/im/verstrekken', { headers: AH, body: { toegang_id: tg, kandidaat_id: 'v104k' + ts } });
    expect([zelf.status, zelf.json.code], 'zonder bevestiging geweigerd').toEqual([400, 'BEVESTIGING_VEREIST']);
    await dossier.getByRole('button', { name: 'Memorandum verstrekken' }).click();
    await expect(dossier.getByTestId('an-im')).toContainText('Synth Contact', { timeout: 20000 });
    await expect(dossier.getByTestId('an-im')).not.toContainText('Synth Zonder NDA');
    await expect(dossier.getByTestId('an-im')).not.toContainText('koper-' + ts + '@');
    await dossier.getByTestId('an-im').locator('input[name=bevestigd]').check();
    await dossier.getByTestId('an-im').getByRole('button', { name: 'Verstrekken', exact: true }).click();
    await expect(an.getByText('Verstrekking vastgelegd.')).toBeVisible({ timeout: 30000 });
    const reg = d1(`SELECT ontvanger_email, door FROM mna_kandidaat_verstrekking WHERE traject_id='${T.code}' AND soort='im'`);
    expect(reg.length).toBe(1);
    expect([reg[0].ontvanger_email, reg[0].door]).toEqual(['koper-' + ts + '@v104.invalid', 'Synth Analist (analist)']);
    // Eigen adres of eigen voorwaarden meesturen heeft geen effect; dezelfde versie gaat niet twee keer.
    const nog = await api('POST', '/mna/analist/im/verstrekken', { headers: AH, body: { toegang_id: tg, kandidaat_id: 'v104k' + ts, bevestigd: true, ontvanger_email: 'x@elders.invalid', voorwaarden: { domein: false } } });
    expect([nog.status, nog.json.code, nog.json.id]).toEqual([409, 'AL_VERSTREKT', undefined]);
    await dossier.locator('input[name=titel]').fill('Synth analyse staat klaar');
    await dossier.getByRole('button', { name: 'Overdragen' }).click();
    await expect(an.getByText('Overgedragen aan de adviseur.')).toBeVisible({ timeout: 20000 });
    await an.setViewportSize({ width: 390, height: 844 });
    expect(await an.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'geen horizontaal scrollen op 390 px').toBe(true);

    await adv.getByTestId('an-toegang').getByRole('button', { name: 'Intrekken' }).click();
    await expect(adv.getByText('Nog niemand heeft toegang.')).toBeVisible({ timeout: 20000 });
    await an.setViewportSize({ width: 1440, height: 900 });
    const sess2 = await an.evaluate(() => G.token);
    const na = await api('POST', '/mna/analist/im/verstrekken', { headers: { 'x-gebruiker-token': sess2 }, body: { toegang_id: tg, kandidaat_id: 'v104k' + ts, bevestigd: true } });
    expect(na.status, 'na intrekken geen verstrekking').toBe(403);
    await an.getByRole('button', { name: 'Vandaag' }).click();
    await an.getByRole('button', { name: 'Toegewezen dossiers' }).click();
    await expect(an.getByText('Er zijn geen dossiers aan jou toegewezen.')).toBeVisible({ timeout: 20000 });
    expect(fouten).toEqual([]);
  });
});
