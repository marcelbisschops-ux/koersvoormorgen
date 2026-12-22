// N-225: werkstroom-startpagina in een echte browser tegen een LOKALE backend (werkregel 75; zie tests/LOKALE-TESTOMGEVING.md).
// Synthetische gegevens (of KVM_WS_SNAPSHOT=<pad naar JSON van werkstromen_snapshot.py>), geen staging/productie, geen communicatie.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8805, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const api = async (m, b, key) => { const r = await fetch(L + '/mna/admin/cockpit/snapshot', { method: m, headers: { 'Content-Type': 'application/json', ...(key ? { 'x-admin-key': key } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => null) }; };
const FASEN = ['Niet gestart', 'In ontwikkeling', 'Gebouwd', 'Getest', 'Onafhankelijk goedgekeurd', 'Gereed voor release', 'LIVE / afgerond', 'Geblokkeerd', 'Geparkeerd of opgegaan'];
function synth(nu) {
  const streams = []; let k = 0; const aant = [25, 21, 21, 21, 21, 21, 21, 21, 21, 21];
  for (let w = 1; w <= 10; w++) { const items = []; for (let j = 0; j < aant[w - 1] - (w === 1 ? 0 : 0); j++) { k++; items.push({ i: 'FIC-' + k, t: 'Fictieve eis ' + k + ' met een wat langere titel om afbreken te testen', p: 'MSC'[k % 3], f: [0, 1, 2, 3, 4, 5, 7, 8][k % 8], s: 'Status volgens MASTER ' + k, c: k % 4 === 0 ? 'X01' : '', a: k % 5 === 0 ? 'Volgende stap voor ' + k : '', b: [0, 1, 2, 3, 4, 5, 7, 8][k % 8] === 7 ? 1 : 0 }); }
    streams.push({ id: 'W' + String(w).padStart(2, '0'), naam: 'Fictieve werkstroom ' + w, doel: 'Eén zin over het doel van werkstroom ' + w + '.', selectie: 'wacht_op_afstemming_Marcel', items, gereed_sinds_indeling: w === 2 ? [{ i: 'FIC-G1', t: 'Reeds live', p: 'M', f: 6, s: 'live' }] : [] }); }
  return { bron: 'lokale-proef', gegenereerd_ms: nu, datum: '2026-12-22', kpi: { must_live: 129, must_totaal: 195, roadmap: 30 }, streams, clusters: [{ id: 'X01', naam: 'Fictief cluster', n: 50 }], niet_ingedeeld: [], selectiestatus: 'wacht_op_afstemming_Marcel', delta: null };
}
const bron = process.env.KVM_WS_SNAPSHOT ? JSON.parse(fs.readFileSync(process.env.KVM_WS_SNAPSHOT, 'utf8')) : synth(Date.now());
const verwacht = bron.streams.reduce((a, s) => a + s.items.length, 0);
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
let laatste = null;
const pagina = async (vp) => {
  const ctx = await browser.newContext({ viewport: vp }), p = await ctx.newPage(); laatste = p;
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000);
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: FE }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const login = async (p, hash) => {
  await p.goto(FE + '/marilyn.html' + (hash || '')); await p.waitForSelector('#nood'); await p.evaluate(() => { document.getElementById('nood').open = true; });
  await p.fill('#ak', A); await p.click('#login-btn'); await p.waitForSelector('.dash-kop, #tc');
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
const scrollBreed = (p) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
try {
  ck('zonder sleutel GET 401 en geen data', (await api('GET')).s === 401 && !(await api('GET')).j.snapshot);
  ck('verkeerde sleutel POST 401', (await api('POST', { werkstromen: bron }, 'fout')).s === 401);
  // leeg: nog geen werkstromen aangeleverd
  const pe = await pagina({ width: 1440, height: 900 });
  await api('POST', { engine: { open: 1, alarmen: 0 } }, A);
  await login(pe); await pe.waitForSelector('[data-tab="cockpit"]'); await pe.click('.dash-klik[data-tab="cockpit"]');
  await pe.waitForSelector('#cockpit-ws'); await pe.waitForFunction(() => /nog niet aangeleverd/.test(document.getElementById('cockpit-ws').innerText));
  ck('leeg: vriendelijke melding, geen kaarten', (await pe.locator('.wsx-kaart').count()) === 0);
  // gevuld
  ck('owner POST werkstromen 200', (await api('POST', { werkstromen: bron }, A)).s === 200);
  const p = await pagina({ width: 1440, height: 900 });
  await login(p); ck('dashboard heeft de Werkstromen-ingang', (await p.locator('.dash-klik[data-tab="cockpit"]').count()) >= 1);
  await p.click('.dash-klik[data-tab="cockpit"]'); await p.waitForSelector('.wsx-kaart');
  ck('10 klikbare werkstroomkaarten', (await p.locator('.wsx-kaart').count()) === 10);
  const kop = await p.locator('#cockpit-ws').innerText();
  ck('KPI\'s: MUST live/totaal, open eisen, geblokkeerd', kop.includes(bron.kpi.must_live + ' / ' + bron.kpi.must_totaal) && new RegExp('\\b' + verwacht + '\\b').test(kop) && /Geblokkeerd/.test(kop));
  ck('uitleg: balk toont open werk en selectie wacht op afstemming', /open<\/b> werk|open werk/.test(kop) && /wacht op afstemming/i.test(kop));
  ck('actueel-chip zichtbaar', /Actueel/.test(kop));
  ck('geen gefingeerde percentages in de kaarten', !/\d\s?%/.test(await p.locator('.wsx-grid').innerText()));
  const kolommen = await p.evaluate(() => getComputedStyle(document.querySelector('.wsx-grid')).gridTemplateColumns.split(' ').length);
  ck('desktop 1440: 3 kolommen', kolommen === 3, kolommen); ck('desktop 1440: geen horizontale scroll', !(await scrollBreed(p)));
  const bw = await p.evaluate(() => document.querySelector('.wsx').getBoundingClientRect().width); ck('gebruikt de beschikbare breedte naast het menu (>1000px bij 1440)', bw > 1000, bw);
  await foto(p, 'ws-overzicht-1440');
  // alle tien kaarten openen: elk ID precies één keer, totaal = verwacht
  const alle = []; let backOk = true;
  for (let w = 1; w <= 10; w++) {
    const id = 'W' + String(w).padStart(2, '0');
    await p.click('[data-wsx-open="' + id + '"]'); await p.waitForSelector('[data-wsx-terug]');
    const hash = await p.evaluate(() => location.hash); if (hash !== '#ws=' + id) backOk = false;
    const ids = await p.$$eval('.wsx-tabel td code', (n) => n.map((x) => x.textContent)); alle.push(...ids);
    const verw = bron.streams[w - 1].items.length; if (ids.length !== verw) { ck('detail ' + id + ' toont alle eisen', false, ids.length + ' vs ' + verw); }
    await p.click('[data-wsx-terug]'); await p.waitForSelector('.wsx-kaart');
  }
  ck('alle 10 kaarten openen detail met juiste hash', backOk);
  ck('totaal ' + verwacht + ' ID\'s, elk exact één keer', alle.length === verwacht && new Set(alle).size === verwacht, alle.length + '/' + new Set(alle).size);
  // detail, filters, terug-knop van de browser, verversen
  await p.click('[data-wsx-open="W03"]'); await p.waitForSelector('[data-wsx-terug]');
  const totaal3 = await p.locator('.wsx-tabel td code').count();
  await p.uncheck('[data-wsx-prio="S"]'); await p.uncheck('[data-wsx-prio="C"]');
  const alleenM = await p.$$eval('.wsx-scroll tbody tr td:nth-child(3)', (n) => n.map((x) => x.textContent)); ck('prioriteitsfilter: alleen MUST', alleenM.length > 0 && alleenM.every((x) => x === 'MUST') && alleenM.length < totaal3);
  await p.check('[data-wsx-prio="S"]'); await p.check('[data-wsx-prio="C"]');
  await p.selectOption('[data-wsx-fase]', '7'); const gebl = await p.locator('.wsx-tabel td code').count(); ck('fasefilter Geblokkeerd', gebl > 0 && gebl < totaal3);
  await p.selectOption('[data-wsx-fase]', ''); await p.check('[data-wsx-gebl]'); ck('alleen geblokkeerd gelijk aan fasefilter', (await p.locator('.wsx-tabel td code').count()) === gebl); await p.uncheck('[data-wsx-gebl]');
  const term = bron.streams[2].items[0].i; await p.fill('[data-wsx-zoek]', term); ck('zoeken op ID', (await p.locator('.wsx-tabel td code').count()) >= 1 && (await p.$$eval('.wsx-tabel td code', (n, t) => n.every((x) => x.textContent.toLowerCase().includes(t.toLowerCase())), term)));
  await p.fill('[data-wsx-zoek]', 'bestaat-echt-niet'); ck('leeg filterresultaat: nette melding', /Geen eisen in deze selectie/.test(await p.locator('.wsx-tabel').last().innerText()));
  await p.fill('[data-wsx-zoek]', '');
  await foto(p, 'ws-detail-1440');
  await p.goBack(); await p.waitForSelector('.wsx-kaart'); ck('browser-terug opent het overzicht', (await p.locator('.wsx-kaart').count()) === 10);
  await p.goForward(); await p.waitForSelector('[data-wsx-terug]'); ck('browser-vooruit opent het detail', /W03/.test(await p.locator('#cockpit-ws h3').innerText()));
  await p.reload(); await p.waitForSelector('#nood'); await p.evaluate(() => { document.getElementById('nood').open = true; }); await p.fill('#ak', A); await p.click('#login-btn');
  await p.waitForSelector('.dash-kop, #tc'); ck('na verversen en inloggen blijft de hash staan', (await p.evaluate(() => location.hash)) === '#ws=W03');
  await p.click('.dash-klik[data-tab="cockpit"]'); await p.waitForSelector('#cockpit-ws h3'); ck('kaart opent ook na verversen', /W03/.test(await p.locator('#cockpit-ws h3').innerText()));
  await p.evaluate(() => { location.hash = '#ws=W99'; }); await p.waitForFunction(() => /bestaat niet/.test(document.getElementById('cockpit-ws').innerText)); ck('onbekende werkstroom: nette foutmelding met terug-knop', (await p.locator('[data-wsx-terug]').count()) === 1);
  await p.click('[data-wsx-terug]');
  // breed scherm en mobiel
  await p.setViewportSize({ width: 2048, height: 1000 }); await p.waitForTimeout(200); const k2 = await p.evaluate(() => getComputedStyle(document.querySelector('.wsx-grid')).gridTemplateColumns.split(' ').length);
  ck('2048 breed: kaarten gebruiken de ruimte, geen horizontale scroll', k2 === 3 && !(await scrollBreed(p)) && (await p.evaluate(() => document.querySelector('.wsx').getBoundingClientRect().width)) > 1500); await foto(p, 'ws-overzicht-2048');
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
  ck('mobiel: één kolom, geen horizontale scroll', (await p.evaluate(() => getComputedStyle(document.querySelector('.wsx-grid')).gridTemplateColumns.split(' ').length)) === 1 && !(await scrollBreed(p))); await foto(p, 'ws-overzicht-mobiel');
  await p.click('[data-wsx-open="W01"]'); await p.waitForSelector('[data-wsx-terug]'); ck('mobiel detail: geen horizontale scroll', !(await scrollBreed(p))); await foto(p, 'ws-detail-mobiel');
  // toetsenbord: kaart is een knop
  await p.setViewportSize({ width: 1440, height: 900 }); await p.click('[data-wsx-terug]'); await p.focus('[data-wsx-open="W02"]'); await p.keyboard.press('Enter'); await p.waitForSelector('[data-wsx-terug]');
  ck('toetsenbord: Enter op een kaart opent het detail', /W02/.test(await p.locator('#cockpit-ws h3').innerText())); ck('reeds afgerond blok zichtbaar (W02)', /Sinds de indeling afgerond/i.test(await p.locator('#cockpit-ws').innerText()));
  // verouderd: bron ouder dan 24 uur
  await api('POST', { werkstromen: { ...bron, gegenereerd_ms: Date.now() - 26 * 3600000 } }, A);
  await p.click('[data-wsx-terug]'); await p.click('[data-cockpit-deel="regie"]'); await p.click('[data-cockpit-deel="werkstromen"]'); await p.waitForFunction(() => /Verouderd/.test(document.getElementById('cockpit-ws').innerText), null, { timeout: 70000 });
  ck('bron ouder dan 24 uur: Verouderd, kaarten gedempt, niet groen', (await p.locator('.wsx-stale').count()) >= 1 && !/Actueel:/.test(await p.locator('#cockpit-ws').innerText())); await foto(p, 'ws-verouderd');
  // volgende dag: gewijzigde stand verschijnt direct met dezelfde cijfers
  const dag2 = JSON.parse(JSON.stringify(bron)); dag2.gegenereerd_ms = Date.now(); dag2.streams[0].items[0].f = 7; dag2.streams[0].items[0].b = 1; dag2.streams[0].items.pop(); dag2.delta = { sinds: '2026-12-21', open_eisen: -1, must_live: 0 };
  await api('POST', { werkstromen: dag2 }, A); const g = await api('GET', null, A);
  ck('gesimuleerde volgende dag: server meldt exact de nieuwe cijfers', g.j.snapshot.werkstromen.kpi.open_eisen === verwacht - 1 && g.j.snapshot.werkstromen.delta.open_eisen === -1 && g.j.werkstromen_actualiteit.status === 'actueel');
  // Regie en budget blijft werken
  await p.click('[data-cockpit-deel="regie"]'); ck('Regie en budget blijft bereikbaar', /Voortgang per categorie|Regie Engine/.test(await p.locator('#tc').innerText()));
  // review R1: zoeken werkt ook op het overzicht; dashboard-ingang opent Werkstromen (ook na Regie en budget)
  await p.click('.dash-klik[data-tab="cockpit"]').catch(() => {});
  await p.click('#t-dashboard, [data-tab="dashboard"]').catch(() => {}); await p.waitForSelector('.dash-kop'); await p.click('.dash-klik[data-deel="werkstromen"]'); await p.waitForSelector('.wsx-kaart, #cockpit-ws h3');
  ck('dashboard-ingang opent Werkstromen na eerder Regie en budget', (await p.locator('#cockpit-ws').count()) === 1 && (await p.locator('[data-cockpit-deel="werkstromen"][aria-pressed="true"]').count()) === 1);
  if (await p.locator('[data-wsx-terug]').count()) await p.click('[data-wsx-terug]');
  const t2 = bron.streams[4].items[0].i; await p.fill('[data-wsx-zoek]', t2); const open2 = await p.$$eval('.wsx-kaart .wsx-ch span b', (n) => n.map((x) => Number(x.textContent)));
  ck('zoeken op het overzicht filtert de kaarten', open2.reduce((a, b) => a + b, 0) >= 1 && open2.reduce((a, b) => a + b, 0) < verwacht, open2.join(',')); await p.fill('[data-wsx-zoek]', '');
  // review R2: verouderd tijdens focus in het zoekveld blijft niet groen; focus en getypte tekst blijven behouden
  await p.focus('[data-wsx-zoek]'); await p.fill('[data-wsx-zoek]', 'abc');
  await p.evaluate(() => { const d = JSON.parse(JSON.stringify(cockpitLaatste.d)); d.werkstromen_actualiteit = { status: 'verouderd', leeftijd_min: 2000 }; KVM_WERKSTROMEN.toon(cockpitWsHost, d, { act: { status: 'actueel' } }); });
  ck('verouderd tijdens typen: kop wordt direct Verouderd, dempklasse aan', /Verouderd/.test(await p.locator('.wsx-kop').innerText()) && (await p.locator('.wsx-inh.wsx-stale').count()) === 1);
  ck('focus en getypte tekst blijven behouden', (await p.evaluate(() => document.activeElement && document.activeElement.hasAttribute('data-wsx-zoek'))) && (await p.inputValue('[data-wsx-zoek]')) === 'abc');
  await p.fill('[data-wsx-zoek]', '');
  ck('geen externe verzoeken', extern.length === 0, extern.join(',')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { console.log('FAIL onverwacht: ' + e.message); mis++; try { await foto(laatste, 'ws-fout'); console.log(String(await laatste.locator('#tc').innerText()).slice(0, 500)); } catch (x) {} } finally { await browser.close(); server.kill(); }
console.log(`\nN-225 keten: ${goed} geslaagd, ${mis} mislukt`); process.exit(mis ? 1 : 0);
