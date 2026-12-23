// ACCEPT-007/#45 + V018 (V101-aanvulling 23-12): MARILYN trajectenlijst en Postvak in een echte browser tegen een LOKALE backend.
// Leesbare kolommen (geen woordbreuken), acties altijd bereikbaar (desktop en mobiel), testtraject verwijderen (positief), weigering met
// begrijpelijke reden (negatief). Alleen fictieve gegevens, alleen lokaal; verstuurt niets en raakt staging/productie niet.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '/tmp';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend (scripts/lokaal.sh keten).'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8807, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now(); let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, body) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', 'x-admin-key': A }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); const extern = [], fouten = [];
const nieuw = async (b, o = {}) => b.newContext(o);
try {
  const mkTraject = async (naam, email, gebruikerId) => { const c = (await api('POST', '/mna/create', { kantoor_naam: naam, contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: email })).json; if (!c.tussen_code) throw new Error('create: ' + JSON.stringify(c)); const id = sql(`SELECT id FROM mna_trajecten WHERE tussen_code='${c.tussen_code}'`)[0].id; if (gebruikerId) sql(`UPDATE mna_trajecten SET gebruiker_id='${gebruikerId}' WHERE id='${id}'`); return id; };
  const mkAdv = async (code, email) => { const u = (await api('POST', '/gebruikers/uitnodigen', { naam: 'Synth Adviseur ' + code, bedrijf: 'Synth Kantoor ' + code, email })).json; if (!u.id) throw new Error('uitnodigen: ' + JSON.stringify(u)); return u.id; };
  const lang = 'Administratiekantoor Bosschenhoofdstraat Accountants en Belastingadviseurs Holding ' + ts;
  const eigen = await mkTraject(lang, 'e' + ts + '@lokaal.invalid', null);
  const advTest = await mkAdv('t', 'adv-t' + ts + '@lokaal.invalid'), advEcht = await mkAdv('e', 'adv-e' + ts + '@fictief-kantoor-voorbeeld.nl');
  try { sql('ALTER TABLE bf_gebruikers ADD COLUMN is_eigen INTEGER DEFAULT 0'); } catch (e) { /* bestaat al */ }
  sql(`UPDATE bf_gebruikers SET is_tester=1 WHERE id='${advTest}'`);
  const extTest = await mkTraject('Synth Extern Testtraject ' + ts + ' BV', 'x' + ts + '@lokaal.invalid', advTest);
  const extEcht = await mkTraject('Synth Extern Lopend Dossier ' + ts + ' BV', 'y' + ts + '@fictief-kantoor-voorbeeld.nl', advEcht);
  ck('fictieve trajecten aangemaakt (eigen met lange naam, extern test, extern lopend)', !!eigen && !!extTest && !!extEcht);

  const maak = async (viewport) => {
    const ctx = await nieuw(browser, { viewport }), p = await ctx.newPage();
    p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
    await ctx.route('**/*', async (r) => {
      const u = new URL(r.request().url());
      if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
      if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
      const q = r.request(), h = { ...q.headers() }; delete h.host;
      const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
      const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
      return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
    });
    await p.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
    await p.waitForFunction(() => typeof startMetSleutel === 'function');
    await p.evaluate((k) => startMetSleutel(k), A);
    await p.waitForFunction(() => typeof mnaList !== 'undefined' && mnaList.length > 0, null, { timeout: 30000 }).catch(async () => { await p.evaluate(() => refreshData()); await p.waitForFunction(() => mnaList.length > 0); });
    await p.evaluate(() => { activeTab = 'mna'; renderDashboard(); });
    await p.waitForSelector('.mna-tbl tbody tr');
    return p;
  };
  const meet = (p) => p.evaluate(() => {
    const vw = document.documentElement.clientWidth, res = { vw, acties: [], breuken: [], horScroll: document.documentElement.scrollWidth > vw + 1 };
    document.querySelectorAll('.mna-tbl tbody tr').forEach((tr) => {
      const td = tr.querySelector('td.mna-actie-td'); if (!td) return;
      const del = [...td.querySelectorAll('button,span.btn-ghost')].find((b) => /Verwijder|Waarom niet/.test(b.textContent));
      if (del || td.querySelector('.btn-beheer-ext')) { const r = (del || td.querySelector('.btn-beheer-ext')).getBoundingClientRect(); res.acties.push({ naam: tr.querySelector('td.mna-klant')?.textContent.slice(0, 30), x2: Math.round(r.right), zichtbaar: r.left >= 0 && r.right <= vw + 1 }); }
    });
    // woordbreuken: geen woord mag breder zijn dan zijn cel (dan zou het midden in het woord breken)
    document.querySelectorAll('.mna-tbl tbody td:not(.mna-actie-td)').forEach((td) => {
      const cs = getComputedStyle(td); if (cs.wordBreak !== 'normal') res.breuken.push('word-break ' + cs.wordBreak);
      const inner = td.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const lopers = document.createTreeWalker(td, NodeFilter.SHOW_TEXT); let n;
      while ((n = lopers.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.textContent))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const regels = new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size; if (regels > 1 && m[0].length < 40) res.breuken.push(m[0] + ' op ' + regels + ' regels'); } }
    });
    return res;
  });

  const p = await maak({ width: 1440, height: 900 });
  for (const [naam, vp] of [['desktop 1440', { width: 1440, height: 900 }], ['desktop 1280', { width: 1280, height: 800 }], ['smal 1100', { width: 1100, height: 800 }], ['mobiel 390', { width: 390, height: 844 }]]) {
    await p.setViewportSize(vp); await p.evaluate(() => renderDashboard()); await p.waitForSelector('.mna-tbl tbody tr'); const m = await meet(p);
    ck(naam + ': verwijderactie van elke rij binnen beeld (geen horizontaal scrollen nodig)', m.acties.length >= 3 && m.acties.every((a) => a.zichtbaar), JSON.stringify(m.acties));
    ck(naam + ': geen woorden breken midden in het woord', m.breuken.length === 0, m.breuken.slice(0, 4).join(' | '));
    if (vp.width === 1440) await p.screenshot({ path: path.join(UIT, 'trajecten-1440.png') });
    if (vp.width === 390) await p.screenshot({ path: path.join(UIT, 'trajecten-390.png') });
  }
  await p.setViewportSize({ width: 1440, height: 900 }); await p.evaluate(() => renderDashboard()); await p.waitForSelector('.mna-tbl tbody tr');
  // Negatief: lopend extern dossier: de rij heeft een bereikbare knop, het venster legt uit waarom verwijderen niet kan
  const lopendKnop = p.locator('.mna-tbl tbody tr:not(:has(.mna-cb[data-extern="1"])) .btn-beheer-ext');
  ck('lopend extern dossier heeft een bereikbare beheerknop met uitleg', (await lopendKnop.count()) === 1);
  await lopendKnop.first().click(); await p.waitForSelector('#xb-titel');
  const modal = await p.locator('.modal').innerText();
  ck('venster zegt begrijpelijk dat verwijderen nu niet kan, met reden, zonder verwijderknop', /nu niet/i.test(modal) && /Lopend dossier/i.test(modal) && (await p.locator('#xb-weg').count()) === 0, modal.slice(0, 200));
  await p.locator('#xb-sluit').click();
  const w = await api('POST', '/admin/delete/mna/' + extEcht); ck('server weigert verwijderen van lopend extern dossier (403)', w.status === 403, JSON.stringify(w));
  await p.evaluate(([id, n]) => deleteMna(id, n), [extEcht, 'Synth Extern Lopend']);
  await p.waitForSelector('.toast, #toast, [class*=toast]');
  const toasttekst = await p.evaluate(() => [...document.querySelectorAll('.toast,[class*=toast]')].map((e) => e.textContent).join(' | '));
  ck('weigering in de UI: begrijpelijke uitleg (niet "Fout: onbekend")', /niet verwijderd/i.test(toasttekst) && /geen toegang|niet toegestaan/i.test(toasttekst) && !/onbekend/i.test(toasttekst), toasttekst);
  ck('lopend extern dossier bestaat nog', sql(`SELECT COUNT(*) n FROM mna_trajecten WHERE id='${extEcht}'`)[0].n === 1);
  // Positief: eigen traject met lange naam via de rij-knop
  await p.locator('.btn-del-mna[data-id="' + eigen + '"]').click();
  await p.waitForFunction((id) => !document.querySelector('.btn-del-mna[data-id="' + id + '"]'), eigen);
  ck('eigen testtraject verwijderd via de knop in de rij', sql(`SELECT COUNT(*) n FROM mna_trajecten WHERE id='${eigen}'`)[0].n === 0);
  // Positief: extern testtraject (.invalid): aanvinken en verwijderen geselecteerde
  const cb = p.locator('.mna-cb[data-extern="1"]');
  ck('extern testtraject is aan te vinken (backend geeft verwijzing)', (await cb.count()) === 1);
  if (await cb.count()) { await cb.check(); await p.locator('#btn-del-sel-mna').click(); await p.waitForFunction(() => !document.querySelector('.mna-cb[data-extern="1"]')); }
  ck('extern testtraject verwijderd (alleen aangevinkt, fictief)', sql(`SELECT COUNT(*) n FROM mna_trajecten WHERE id='${extTest}'`)[0].n === 0);
  ck('niets anders verwijderd: lopend extern dossier staat er nog', sql(`SELECT COUNT(*) n FROM mna_trajecten WHERE id='${extEcht}'`)[0].n === 1);

  // Vergrendeld eigen traject: verwijderknop uitgeschakeld met uitleg (belooft niets wat de server weigert)
  const eigen2 = await mkTraject('Synth Vergrendeld Eigen ' + ts + ' BV', 'v' + ts + '@lokaal.invalid', null);
  sql(`UPDATE mna_trajecten SET status='vergrendeld' WHERE id='${eigen2}'`);
  await p.evaluate(() => refreshData()); await p.waitForSelector('.btn-del-mna[data-id="' + eigen2 + '"]');
  let delPosts = 0; p.on('request', (q) => { if (/\/admin\/delete\/mna\//.test(q.url())) delPosts++; });
  await p.locator('.btn-del-mna[data-id="' + eigen2 + '"]').click({ force: true });
  await p.waitForFunction(() => /ontgrendel het traject eerst/i.test(document.body.innerText));
  ck('vergrendeld eigen traject: klik toont uitleg, verstuurt niets', (await p.locator('.btn-del-mna[data-id="' + eigen2 + '"]').getAttribute('aria-disabled')) === 'true' && delPosts === 0);
  // 5xx/niet-JSON: geen servertekst in de melding
  await p.route('**/admin/delete/mna/**', (r) => r.fulfill({ status: 500, contentType: 'application/json', headers: { 'access-control-allow-origin': FE }, body: JSON.stringify({ error: 'Verwijderen mislukt: SQLITE_ERROR geheim detail' }) }));
  await p.evaluate(([id]) => deleteMna(id, 'Synth Vergrendeld'), [eigen2]);
  await p.waitForFunction(() => /niet verwijderd/i.test(document.body.innerText));
  ck('storing (500): gewone melding, geen servertekst', !/SQLITE|geheim/i.test(await p.evaluate(() => document.body.innerText)));
  await p.unroute('**/admin/delete/mna/**');
  await p.route('**/admin/delete/mna/**', (r) => r.fulfill({ status: 403, contentType: 'application/json', headers: { 'access-control-allow-origin': FE }, body: 'null' }));
  await p.evaluate(([id]) => deleteMna(id, 'Synth NullJSON'), [eigen2]);
  await p.waitForFunction(() => /Synth NullJSON niet verwijderd\. Verwijderen is niet toegestaan/.test(document.body.innerText));
  ck('antwoord null (403): geen crash, gewone melding', true);
  await p.unroute('**/admin/delete/mna/**');
  // Postvak: tabel in scrollbare wrap, onderwerp leesbaar
  sql('DELETE FROM platform_postvak');
  sql(`INSERT INTO platform_postvak (ts,categorie,onderwerp,ontvanger,body_html,gelezen) VALUES (${ts},'lead','Nieuwe leadaanvraag van een fictieve accountant met een heel lang onderwerp dat netjes moet afbreken tussen woorden','marcel@bisschopsfinancing.nl','<pre>fictief</pre>',0)`);
  await p.evaluate(() => { activeTab = 'postvak'; renderDashboard(); });
  await p.waitForSelector('.pv-row');
  const pv = await p.evaluate(() => { const t = document.querySelector('.pv-row td:nth-child(3)'), cs = getComputedStyle(t); const wrap = document.querySelector('.table-wrap'); const r = document.querySelector('.pv-row .pv-verwijderen').getBoundingClientRect(); return { wb: cs.wordBreak, wrap: !!wrap && !!wrap.querySelector('table.tbl'), knopZichtbaar: r.right <= document.documentElement.clientWidth }; });
  ck('Postvak: tabel in table-wrap, geen woordbreuk, acties zichtbaar', pv.wb === 'normal' && pv.wrap && pv.knopZichtbaar, JSON.stringify(pv));
  await p.screenshot({ path: path.join(UIT, 'postvak-1440.png') });
  ck('geen externe verzoeken, geen scriptfouten', extern.length === 0 && fouten.length === 0, JSON.stringify({ extern, fouten }));
} catch (e) { ck('keten zonder uitzondering', false, e && e.message); }
await browser.close(); server.kill();
console.log(`\n${goed} geslaagd, ${mis} mislukt`); process.exit(mis ? 1 : 0);
