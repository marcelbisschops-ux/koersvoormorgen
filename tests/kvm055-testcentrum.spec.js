// KVM-055: testcentrum in de browser met de ECHTE servermodule (worker/79) op een tijdelijke SQLite-database in het geheugen.
// Alle verzoeken gaan naar die module; er wordt niets naar staging of productie gestuurd. Volledig fictief.
// Vereist de backend-werkboom: KVM_BE_DIR (map 'backend'); ontbreekt die module, dan wordt de test overgeslagen.
import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const BE = process.env.KVM_BE_DIR || path.resolve(import.meta.dirname, '..', '..', 'wt-k055-be', 'backend'), MOD = path.join(BE, 'worker', '79-testcentrum.js');
test.skip(!fs.existsSync(MOD), 'backend met testcentrum niet gevonden');
const W = encodeURIComponent('https://kantoorinzicht-staging.marcel-bisschops.workers.dev');

async function omgeving() {
  const { DatabaseSync } = await import('node:sqlite'), { handleTestcentrum } = await import(pathToFileURL(MOD).href);
  const db = new DatabaseSync(':memory:'), bron = fs.readFileSync(path.join(BE, 'cloudflare-worker.js'), 'utf8');
  for (const t of ['kantoren', 'bf_gebruikers', 'test_toewijzing', 'test_resultaat', 'test_bevinding', 'test_bevinding_log']) db.exec(bron.match(new RegExp('`(CREATE TABLE IF NOT EXISTS ' + t + ' ?\\([^`]+)`'))[1]);
  for (const m of bron.matchAll(/`(CREATE UNIQUE INDEX IF NOT EXISTS uq_test[^`]+)`/g)) db.exec(m[1]);
  try { db.exec('ALTER TABLE bf_gebruikers ADD COLUMN kantoor_id TEXT'); } catch { /* bestaat */ }
  db.exec("INSERT INTO kantoren (id,naam,created_at) VALUES ('K1','Synth Kantoor',1)");
  for (const [id, naam] of [['G1', 'Synth Tester'], ['G2', 'Synth Tweede']]) db.prepare("INSERT INTO bf_gebruikers (id,naam,email,status,kantoor_id,created_at) VALUES (?,?,?,'actief','K1',1)").run(id, naam, id + '@voorbeeld.invalid');
  const stmt = (sql, p = []) => ({ bind: (...q) => stmt(sql, q), run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...p).changes) } }), all: async () => ({ results: db.prepare(sql).all(...p) }), first: async () => db.prepare(sql).get(...p) || null });
  const R2 = new Map(), env = { KVM_MAIL_TESTMODUS: 'geen-verzending', CF_VERSION_METADATA: { tag: 'abc123def456' }, DOCS_BUCKET: { put: async (k, b) => R2.set(k, b), get: async (k) => (R2.has(k) ? { body: R2.get(k) } : null), delete: async (k) => R2.delete(k) },
    DB: { prepare: (s) => stmt(s), batch: async (l) => { const u = []; for (const s of l) u.push(await s.run()); return u; } } };
  const srv = async (req) => {
    const u = new URL(req.url()), request = new Request(u, { method: req.method(), headers: req.headers(), body: req.method() === 'POST' ? req.postData() : undefined });
    return handleTestcentrum({ request, env, path: u.pathname, isSuperAdmin: (q) => q.headers.get('x-admin-key') === 'synth-beheer', gebruikerViaToken: async (q) => (q.headers.get('x-gebruiker-token') === 'synth-sessie' ? db.prepare("SELECT * FROM bf_gebruikers WHERE id='G1'").get() : null) }, () => ({}));
  };
  return { db, srv, beheer: (p, b) => handleTestcentrum({ request: new Request('https://x.invalid/mna/testcentrum/beheer' + p, { method: 'POST', body: JSON.stringify(b) }), env, path: '/mna/testcentrum/beheer' + p, isSuperAdmin: () => true }, () => ({})).then((r) => r.json()) };
}
async function leid(page, o, fouten) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  await page.context().route((u) => u.hostname !== 'localhost', async (route) => {
    const q = route.request(), u = new URL(q.url());
    if (!/workers\.dev$/.test(u.hostname)) return route.abort();
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (u.pathname.startsWith('/mna/testcentrum/')) { const r = await o.srv(q); return route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': r.headers.get('Content-Type') }, body: Buffer.from(await r.arrayBuffer()) }); }
    if (u.pathname === '/adviseur/trajecten') return route.fulfill({ headers: cors, json: { ok: true, sessie_token: 'synth-sessie', naam: 'Synth Tester', bedrijf: 'Synth Kantoor', trajecten: [], modules: {} } });
    return route.fulfill({ status: u.pathname === '/mna/synthfout' ? 500 : 200, headers: cors, json: { ok: true } });
  });
  page.on('pageerror', (e) => fouten.push(String(e)));
}
async function login(page) { await page.goto('/adv.html?worker=' + W); await page.fill('#l-e', 'tester@voorbeeld.invalid'); await page.fill('#l-w', 'synthetisch'); await page.click('#l-btn'); await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 }); }

test('zonder toewijzing: geen testcentrum en geen meldknop', async ({ page }) => {
  const o = await omgeving(), f = []; await leid(page, o, f); await login(page); await page.waitForTimeout(1500);
  await expect(page.locator('#tc-dok')).toHaveCount(0); await expect(page.locator('.tc-menu')).toHaveCount(0); expect(f).toEqual([]);
});

test('tester: opdracht, voortgang, hulp, melding met afbeelding, hertest; beheer stuurt en exporteert', async ({ page }, info) => {
  test.setTimeout(90000);
  const o = await omgeving(), f = []; await o.beheer('/toewijzen', { programma: 'maes-acceptatie', gebruiker_id: 'G1' });
  await leid(page, o, f); await login(page);
  // V106: een toegewezen tester landt na het inloggen direct in het Testcentrum (Start hier); het menu blijft bereikbaar.
  await expect(page.locator('#tc-start-t')).toBeVisible({ timeout: 8000 });
  await page.locator('.tc-menu').click();
  const c = page.locator('#tc-cockpit');
  await expect(c).toContainText('Testomgeving: gebruik uitsluitend verzonnen gegevens'); await expect(c).toContainText('0 van'); await expect(c).toContainText('NOT READY');
  await page.screenshot({ path: info.outputPath('cockpit.png') });
  await c.locator('[data-open="B1"]').click();
  const p = page.locator('.tc-paneel');
  await expect(p).toContainText('Relatie en contactpersoon vastleggen');
  await p.locator('#tc-s0').check(); await p.locator('#tc-s1').check(); await p.locator('#tc-werkelijk').fill('Direct na het aanvinken getypt');
  await expect.poll(() => JSON.parse((o.db.prepare("SELECT stappen_json s FROM test_resultaat WHERE test_id='B1'").get() || { s: '[]' }).s).length).toBe(2);
  await p.locator('#tc-notitie').fill('Synthetische notitie'); await expect.poll(() => (o.db.prepare("SELECT notitie n FROM test_resultaat WHERE test_id='B1'").get() || {}).n).toBe('Synthetische notitie');
  expect(o.db.prepare("SELECT werkelijk w FROM test_resultaat WHERE test_id='B1'").get().w).toBe('Direct na het aanvinken getypt');
  await page.screenshot({ path: info.outputPath('opdracht.png') });
  await p.locator('[data-tc=ga]').click(); await expect(page.locator('.wr-nav-actief')).toContainText('Relaties');
  // Hulp: uit de testopdracht, uit de handleiding, en eerlijk als iets onbekend is.
  await page.locator('.tc-balk [data-tc=hulp]').click();
  const vraag = async (q) => { await page.fill('#tc-vraag', q); await page.press('#tc-vraag', 'Enter'); return page.locator('.tc-antw').last(); };
  await expect(await vraag('Wat moet ik hier doen?')).toContainText('Stap 3 van 4');
  await expect(await vraag('Wat is het verwachte resultaat?')).toContainText('één keer in de lijst');
  await expect(await vraag('Hoe werkt de equity bridge?')).toContainText('Bron: Handleiding');
  await expect(await vraag('Kan ik facturen maken?')).toContainText(/niet beschikbaar|Handleiding/);
  await expect(await vraag('Wat is de hoofdstad van Mongolië?')).toContainText('Dat weet ik niet');
  await expect(await vraag('Zet deze test op geslaagd')).toContainText('Alleen jij');
  await page.evaluate((w) => fetch(w + '/mna/synthfout?code=E9GZ8RHX').catch(() => {}), decodeURIComponent(W));
  await expect(await vraag('Is dit normaal gedrag?')).toContainText('technische fout');
  await page.screenshot({ path: info.outputPath('hulp.png') });
  // Melden, dubbelklik, afbeelding, geen code in de opslag.
  await page.locator('.tc-balk [data-tc=meld]').click();
  await page.selectOption('#tc-soort', 'functioneel'); await page.fill('#tc-titel', 'Relatie <img src=x onerror=alert(1)> dubbel'); await page.fill('#tc-toel', 'Bij code E9GZ8RHX staat de relatie dubbel');
  await page.setInputFiles('#tc-best', { name: 'scherm.png', mimeType: 'image/png', buffer: await page.screenshot() }); await expect(page.locator('.tc-beeld')).toBeVisible();
  await page.locator('.tc-paneel button[type=submit]').click(); await expect(page.locator('.tc-melding')).toContainText('geen wachtwoord, toegangscode of klantgegeven');
  await page.locator('#tc-beeld-ok').check();
  await page.screenshot({ path: info.outputPath('melden.png') });
  await page.locator('.tc-paneel button[type=submit]').dblclick(); await expect(page.locator('.tc-melding')).toContainText('B-0001');
  const b = o.db.prepare('SELECT * FROM test_bevinding').all(); expect(b).toHaveLength(1);
  expect(b[0].scherm).toContain('Relaties'); expect(b[0].test_id).toBe('B1'); expect(b[0].beeld_type).toBe('image/jpeg'); expect(JSON.stringify(b[0])).not.toContain('E9GZ8RHX'); expect(JSON.parse(b[0].technisch_json).mislukte_aanvragen.join()).toContain('gaf 500');
  await page.locator('[data-oordeel=geslaagd]').click(); await expect(page.locator('.tc-melding')).toContainText('nog een fout open');
  // Herladen: voortgang staat er nog.
  await login(page); await page.locator('.tc-menu').click(); await expect(page.locator('[data-open="B1"]')).toHaveText('Ga verder');
  // Dossierscherm in hetzelfde browserprofiel: dezelfde knoppen.
  const dos = await page.context().newPage(); dos.on('pageerror', (e) => f.push(String(e))); await dos.goto('/mna.html?worker=' + W); await expect(dos.locator('#tc-dok .tc-meld')).toBeVisible({ timeout: 8000 });
  await dos.locator('.tc-balk [data-tc=meld]').click(); await expect(dos.locator('.tc-paneel')).toContainText('Inloggen dossier'); await dos.close();

  // Beheer in Marilyn.
  const m = await page.context().newPage(); m.on('pageerror', (e) => f.push(String(e)));
  await m.goto('/marilyn.html?worker=' + W); await m.evaluate(() => { adminKey = 'synth-beheer'; isSuperAdmin = true; activeTab = 'testcentrum'; renderDashboard(); });
  const tb = m.locator('#tc-beheer'); await expect(tb).toContainText('Synth Tester'); await expect(tb).toContainText('Blokkades voor ingebruikname');
  await m.screenshot({ path: info.outputPath('beheer.png'), fullPage: true });
  const stap = async (st, toel) => { await m.selectOption('#tcb-st', st); if (toel) await m.fill('#tcb-to', toel); await m.locator('[data-a=opslaan]').click(); await expect(tb).toContainText('Opgeslagen.'); await expect(m.locator('#tcb-st')).toHaveValue(st); };
  await m.locator('#tcb-bev [data-bev]').click(); await expect(tb).toContainText('<img src=x');
  await m.locator('[data-a=beeld]').click(); await expect(m.locator('#tcb-beeld img')).toBeVisible();
  await stap('in_beoordeling'); await stap('in_behandeling'); await m.selectOption('#tcb-st', 'opgelost'); await m.locator('[data-a=opslaan]').click(); await expect(tb).toContainText('Beschrijf kort');
  await stap('opgelost', 'Dubbele relatie voorkomen'); await stap('gereed_hertest');
  await m.screenshot({ path: info.outputPath('beheer-bevinding.png'), fullPage: true });
  await m.locator('[data-a=terug]').click(); await m.locator('[data-kies]').check(); await m.locator('[data-a=export]').click(); await expect(m.locator('#tcb-export')).toContainText('MASTER-requirement: P1-REL-1');
  await m.locator('[data-tester]').first().click(); await expect(tb).toContainText('Synthetische notitie'); await m.close();

  // Hertest door de tester, daarna pas geslaagd.
  await page.locator('.tc-menu').click(); await expect(page.locator('#tc-cockpit')).toContainText('Klaar voor hertest');
  await page.locator('#tc-cockpit [data-hertest][data-goed]').click(); await expect(page.locator('.tc-melding')).toContainText('Hertest geslaagd');
  await page.locator('#tc-cockpit [data-open="B1"]').click(); await page.locator('[data-oordeel=geslaagd]').click(); await expect(page.locator('#tc-cockpit')).toContainText('1 van');
  expect(o.db.prepare("SELECT status s FROM test_resultaat WHERE test_id='B1'").get().s).toBe('geslaagd');
  // Telefoon: geen horizontaal scrollen, paneel past.
  await page.setViewportSize({ width: 390, height: 844 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  const bx = await page.locator('.tc-paneel').boundingBox(); expect(bx.x >= 0 && bx.x + bx.width <= 390 && bx.y >= 0).toBe(true); await page.screenshot({ path: info.outputPath('telefoon.png') });
  // Uitloggen: alles weg.
  await page.setViewportSize({ width: 1280, height: 800 }); await page.locator('[data-tc=sluit]').click(); await page.getByRole('button', { name: 'Uitloggen' }).click(); await expect(page.locator('#tc-dok')).toHaveCount(0, { timeout: 5000 });
  expect(await page.evaluate(() => localStorage.getItem('kvm_testcentrum'))).toBeNull(); expect(f).toEqual([]);
});

// W01 (25-12-2026): pakketeisen VRIJ-6 en TC-8. Een melding zonder testnummer is in beheer zichtbaar als vrij testen; een resultaat dat op een
// eerdere softwareversie is vastgelegd toont dat een hertest nodig kan zijn (tester en beheer).
test('vrij testen gemarkeerd; eerder geteste versie wijst op mogelijke hertest', async ({ page }, info) => {
  test.setTimeout(90000);
  const o = await omgeving(), f = []; await o.beheer('/toewijzen', { programma: 'maes-acceptatie', gebruiker_id: 'G1' });
  const tw = o.db.prepare('SELECT id FROM test_toewijzing').get().id;
  o.db.prepare("INSERT INTO test_resultaat (id,toewijzing_id,test_id,status,stappen_json,notitie,werkelijk,softwareversie,updated_at,rev) VALUES ('TRX',?,'B1','geslaagd','[0,1]','','','oude-versie-1',1,1)").run(tw);
  // Een melding mét testnummer (SQL, alleen als negatieve controle) en een echte vrije melding via het scherm.
  o.db.prepare("INSERT INTO test_bevinding (id,volgnr,toewijzing_id,programma,gebruiker_id,kantoor_id,test_id,soort,status,titel,toelichting,scherm,rol,softwareversie,omgeving,idem,created_at,updated_at,rev) VALUES ('TBX',1,?,'maes-acceptatie','G1','K1','B1','functioneel','nieuw','Met testnummer','Hoort bij test B1','Relaties','adviseur','abc123def456','Testomgeving','idemx',1,1,1)").run(tw);
  await leid(page, o, f); await login(page);
  await page.locator('.tc-balk [data-tc=meld]').click();
  await page.selectOption('#tc-soort', 'gebruiksgemak'); await page.fill('#tc-titel', 'Vrij gemeld zonder testnummer'); await page.fill('#tc-toel', 'Vrij getest op dit scherm');
  await page.locator('.tc-paneel button[type=submit]').click(); await expect(page.locator('.tc-melding')).toContainText('B-0002');
  const vr = o.db.prepare("SELECT test_id, scherm, created_at FROM test_bevinding WHERE titel='Vrij gemeld zonder testnummer'").get();
  expect(vr.test_id).toBeNull(); expect(String(vr.scherm).length).toBeGreaterThan(0); expect(vr.created_at).toBeGreaterThan(1000000000000);
  await page.locator('[data-tc=sluit]').click();
  await page.locator('.tc-menu').click(); await page.locator('#tc-cockpit [data-open="B1"]').click();
  await expect(page.locator('.tc-paneel')).toContainText('Een hertest kan nodig zijn');
  await expect(page.locator('.tc-paneel')).toContainText('oude-versie-');
  // dezelfde versie: geen melding
  o.db.prepare("UPDATE test_resultaat SET softwareversie='abc123def456'").run();
  await login(page); await page.locator('.tc-menu').click(); await page.locator('#tc-cockpit [data-open="B1"]').click();
  await expect(page.locator('.tc-paneel')).not.toContainText('Een hertest kan nodig zijn');
  o.db.prepare("UPDATE test_resultaat SET softwareversie='oude-versie-1'").run();
  const m = await page.context().newPage(); m.on('pageerror', (e) => f.push(String(e)));
  await m.goto('/marilyn.html?worker=' + W); await m.evaluate(() => { adminKey = 'synth-beheer'; isSuperAdmin = true; activeTab = 'testcentrum'; renderDashboard(); });
  const tb = m.locator('#tc-beheer'); await expect(tb).toContainText('Synth Tester');
  const rijen = m.locator('#tcb-bev tbody tr');
  const vrijRij = rijen.filter({ hasText: 'Vrij gemeld zonder testnummer' }), metRij = rijen.filter({ hasText: 'Met testnummer' });
  await expect(vrijRij).toContainText('vrij testen'); await expect(vrijRij).toContainText(vr.scherm); const tijd = (await vrijRij.locator('td').last().innerText()).trim(); expect(tijd.length).toBeGreaterThan(3); expect(tijd).not.toContain('1970');
  await expect(metRij).not.toContainText('vrij testen'); await expect(metRij).toContainText('Relaties');
  await metRij.locator('[data-bev]').click(); await expect(tb).not.toContainText('Vrij testen (zonder testnummer)'); await expect(tb).toContainText('B1');
  await m.locator('[data-a=terug]').click();
  await vrijRij.locator('[data-bev]').click(); await expect(tb).toContainText('Vrij testen (zonder testnummer)');
  await m.locator('[data-a=terug]').click(); await m.locator('[data-tester]').first().click();
  await expect(tb).toContainText('oude-versie-'); await expect(tb).toContainText('Getest op een eerdere versie; een hertest kan nodig zijn');
  // gelijke versie en open resultaat: geen hertestmelding in beheer
  o.db.prepare("UPDATE test_resultaat SET softwareversie='abc123def456'").run(); await m.reload(); await m.evaluate(() => { adminKey = 'synth-beheer'; isSuperAdmin = true; activeTab = 'testcentrum'; renderDashboard(); });
  await m.locator('[data-tester]').first().click(); await expect(tb).not.toContainText('hertest kan nodig');
  o.db.prepare("UPDATE test_resultaat SET softwareversie='oude-versie-1', status='open'").run(); await m.reload(); await m.evaluate(() => { adminKey = 'synth-beheer'; isSuperAdmin = true; activeTab = 'testcentrum'; renderDashboard(); });
  await m.locator('[data-tester]').first().click(); await expect(tb).not.toContainText('hertest kan nodig');
  o.db.prepare("UPDATE test_resultaat SET status='geslaagd'").run(); await m.reload(); await m.evaluate(() => { adminKey = 'synth-beheer'; isSuperAdmin = true; activeTab = 'testcentrum'; renderDashboard(); });
  await m.locator('[data-tester]').first().click();
  await m.screenshot({ path: info.outputPath('beheer-versie.png'), fullPage: true });
  expect(f).toEqual([]);
});
