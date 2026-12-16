// KVM-060: bedragen TYPEN zoals een gebruiker dat doet, in een echte browser, in de echte schermfuncties. Verwachte waarden
// zijn met de hand bepaald. Al het verkeer wordt onderschept; er wordt niets opgeslagen of verstuurd.
import { test, expect } from '@playwright/test';
const GEVALLEN = [['1.500.000', 1500000], ['1.500.000,50', 1500000.5], ['1500000', 1500000], ['1500000,50', 1500000.5], ['1,5 miljoen', 1500000], ['0', 0], ['', null], ['-5000', 'fout'], ['12 appels', 'fout']];

test('adviseursportaal: verwachte transactie, honorarium, betaling, kans en match', async ({ page }) => {
  const posts = [];
  await page.route((u) => u.host.endsWith('workers.dev'), (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{}' }));
  await page.goto('/adv.html');
  await page.evaluate(() => { window.__p = []; window.wrApi = window.psApi = (m, pad, b) => { window.__p.push([pad, b]); return new Promise(() => {}); }; });
  const formulier = async (html, veld, oproep) => {
    await page.evaluate((h) => { document.body.innerHTML = '<div id="t">' + h + '</div>'; }, html);
    const uit = {};
    for (const [t] of GEVALLEN) {
      await page.evaluate(() => { window.__p.length = 0; WR.bezig = false; if (typeof PS !== 'undefined') PS.bezig = false; document.querySelectorAll('#t button').forEach((b) => { b.disabled = false; }); });
      const el = page.locator(veld); await el.fill(''); if (t) await el.pressSequentially(t);
      if (oproep) await page.evaluate(oproep); else await page.locator('#t form button[type=submit]').click();
      uit[t] = await page.evaluate(() => (window.__p[0] ? window.__p[0][1] : 'fout'));
    }
    return uit;
  };
  const toets = (naam, uit, sleutel) => { for (const [t, v] of GEVALLEN) { const b = uit[t]; expect(b === 'fout' ? 'fout' : b[sleutel], naam + ' "' + t + '"').toBe(v); } };
  toets('verwachting', await formulier(await page.evaluate(() => wrFeeFormHtml({ id: 'T1', fee: {} })), '[name=transactiewaarde]'), 'transactiewaarde');
  const hon = (veld) => '<form class="wr-form" onsubmit="return wrHonOnderdeel(event,\'T1\')"><input name="soort" value="succesfee"><input name="grondslag" value="vast"><input name="bedrag" ' + (veld === 'bedrag' ? 'V' : '') + '><input name="percentage"><input name="minimum" ' + (veld === 'minimum' ? 'V' : '') + '><input name="looptijd_maanden"><input name="startdatum"><input name="tail_maanden"><input name="verrekenen" type="checkbox"><input name="toelichting"><button type="submit">x</button></form>';
  const attr = await page.evaluate(() => kvmBedragVeld());
  for (const v of ['bedrag', 'minimum']) toets('honorarium ' + v, await formulier(hon(v).replace('V', attr), '[name=' + v + ']'), v);
  await page.evaluate(() => { PS.matches = [{ traject_id: 'T1', matches: [{ id: 'K1', rev: 1 }] }]; window.psMeld = () => {}; window.psTeken = () => {}; });
  toets('match', await formulier('<input id="ps-tw-K1" ' + attr + '><input id="ps-kans-K1">', '#ps-tw-K1', () => psMatchOpslaan('T1', 'K1')), 'transactiewaarde');
});

test('onleesbaar bedrag: melding bij het veld en de wijziging gaat niet door', async ({ page }) => {
  await page.route((u) => u.host.endsWith('workers.dev'), (r) => r.fulfill({ body: '{}' }));
  await page.goto('/adv.html');
  await page.evaluate(() => { window.__n = 0; document.body.innerHTML = '<input id="x" ' + kvmBedragVeld() + ' onchange="window.__n++"><button id="weg">weg</button>'; });
  await page.locator('#x').pressSequentially('1.50.000'); await page.locator('#x').press('Tab');
  expect(await page.evaluate(() => [window.__n, document.getElementById('x').validationMessage !== ''])).toEqual([0, true]);
  await page.locator('#x').fill('1.500.000'); await page.locator('#x').press('Tab');
  expect(await page.evaluate(() => [window.__n, kvmLeesBedrag(document.getElementById('x').value)])).toEqual([1, 1500000]);
});

test('koper dient een bod in: het getypte bedrag is het verstuurde bedrag', async ({ page }) => {
  const bod = [];
  await page.route((u) => u.host.endsWith('workers.dev'), (r) => { if (r.request().url().includes('/mna/koper/bod')) bod.push(JSON.parse(r.request().postData())); return r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{"ok":true}' }); });
  await page.goto('/mna.html');
  const naam = await page.evaluate(() => Object.keys(window).find((k) => typeof window[k] === 'function' && String(window[k]).includes("ge('kb-verstuur').onclick")));
  expect(naam).toBeTruthy();
  for (const [t, v] of GEVALLEN.filter((g) => typeof g[1] === 'number' ? g[1] > 0 : true)) {
    bod.length = 0;
    await page.evaluate((naam) => { document.body.innerHTML = '<div id="doel"></div>'; S.code = 'TEST'; window[naam](document.getElementById('doel')); }, naam);
    if (t) await page.locator('#kb-bedrag').pressSequentially(t);
    await page.click('#kb-verstuur'); await page.waitForTimeout(80);
    expect(bod[0] ? bod[0].bedrag : 'fout', 'bod "' + t + '"').toBe(v === null ? 'fout' : v);
  }
});
