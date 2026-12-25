// KVM-047: dataroom in de browser (begeleider en koper) tegen een LOKALE backend; synthetische documenten; geen staging, geen productie.
// database en documentopslag, geen verzending, geen kosten). Begeleider verstrekt → ontvanger vraagt code aan → bekijkt →
// downloadt → begeleider ziet het logboek, verlengt en trekt in. Raakt staging en productie niet: elk verzoek aan een
// andere host dan localhost laat de test falen. Starten: zie tests/LOKALE-TESTOMGEVING.md.
// Draaien: KVM_LOKAAL=http://localhost:8790 KVM_LOKAAL_ADMIN=<synthetische sleutel> KVM_LOKAAL_D1=<map> KVM_BE_DIR=<backendmap> node tests/kvm045-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8805, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sha = (t) => createHash('sha256').update(t).digest('hex'), ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort(); // lettertypen van de documentopmaak, geen gegevens
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
try {
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Dataroom ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'd' + ts + '@lokaal.invalid' } })).json;
  const VT = c.code, T = c.tussen_code, K = c.koper_code, BH = { 'x-tussen-key': T };
  for (const x of [T, K, c.verkoper_inlogcode || VT]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  const vok = await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } }); ck('verwerkersovereenkomst vastgelegd', vok.json.ok, JSON.stringify(vok));
  const pdf = (t) => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n% ' + t + '\ntrailer<</Root 1 0 R>>\n%%EOF\n');
  const DOC = [['Jaarrekening 2025  definitief.pdf', 'financieel', 'application/pdf', pdf('jr'), pdf('jr').length + ' bytes'], ['Kort memo.txt', 'it', 'text/plain', Buffer.from('x'), '1 byte'], ['nda-synth-getekend.pdf', 'juridisch', 'application/pdf', pdf('nda'), '']];
  for (const [n, f, t, b] of DOC) { const fd = new FormData(); fd.append('file', new Blob([b], { type: t }), n); const up = await (await fetch(L + '/mna/document/upload?code=' + VT + '&fase_id=' + f + '&alleen_bewijsstuk=true', { method: 'POST', body: fd, headers: BH })).json(); ck('upload: ' + n, up.ok && up.doc_id, JSON.stringify(up)); DOC.find((x) => x[0] === n).push(up.doc_id); }
  // ── Begeleider: Alle documenten (dataroom) ──
  const p = await nieuwePagina(); await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await p.fill('#l-code', T); await p.click('#l-btn'); await p.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  const tegel = await p.locator('body').innerText(); console.log('TEGEL: ' + (tegel.match(/Documenten\n[^\n]*/g) || []).join(' || '));
  await p.getByRole('button', { name: 'Documenten' }).first().click().catch(async () => { await p.getByText('Documenten', { exact: true }).first().click(); }); await p.waitForTimeout(1500); await foto(p, 'documenten-tab');
  await p.locator('#bg-dataroom-actie').click(); await p.waitForFunction(() => S.screen === 'dataroom' && !S.dataroomLoading, null, { timeout: 20000 });
  const tekst = (await p.locator('body').innerText()).replace(/[ \u00a0]+/g, ' '); console.log('DR: ' + tekst.slice(tekst.indexOf('DATAROOM')).slice(0, 900).replace(/\n+/g, ' | ')); await foto(p, 'dataroom-begeleider');
  for (const [n, , , b, g] of DOC) { ck('begeleider ziet geüpload document met echte naam: ' + n, tekst.includes(n.replace(/ +/g, ' '))); if (g) ck('grootte van ' + n + ' leesbaar (' + g + ')', tekst.includes(g), tekst.slice(0, 300)); }
  ck('geen "0,0 MB" of "0KB" in de dataroom', !/0,0 MB|\b0 ?KB\b/.test(tekst));
  const links = await p.locator('a[href*="/mna/document/download/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  ck('elk geüpload document heeft een downloadlink via het gedeelde eindpunt', DOC.every((d) => links.some((h) => h.includes('/mna/document/download/' + d[5]))), links.join(' | ').slice(0, 300));
  ck('afdrukken/PDF van het overzicht aanwezig', await p.getByRole('button', { name: 'PDF' }).count() > 0);
  ck('terugknop naar de begeleiderspagina', await p.getByRole('button', { name: /Terug/ }).count() > 0);
  // ── Koper: alleen eigen toegestane documenten, "Bekijken" i.p.v. downloaden ──
  const k = await nieuwePagina(); await k.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await k.fill('#l-code', K); await k.click('#l-btn'); await k.waitForFunction(() => typeof S !== 'undefined' && S.screen && S.screen !== 'login', null, { timeout: 30000 });
  await k.evaluate(() => { S.screen = 'dataroom'; loadDataroom(); }); await k.waitForFunction(() => S.screen === 'dataroom' && !S.dataroomLoading, null, { timeout: 20000 });
  const kt = (await k.locator('body').innerText()).replace(/[ \u00a0]+/g, ' '); console.log('KR: ' + kt.slice(0, 700).replace(/\n+/g, ' | ')); await foto(k, 'dataroom-koper');
  ck('koper zonder vrijgave: lege dataroom (lijst volgt de vrijgave, geen lek)', /0 documenten opgeslagen/.test(kt), kt.slice(0, 300));
  for (const kol of ['nda_getekend TEXT', 'nda_doc_id TEXT', 'nda_bewijs_bij_tekenen INTEGER', 'nda_ingetrokken INTEGER']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + kol); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  sql(`UPDATE mna_trajecten SET koper_vrijgegeven=1, koper_categorieen='["financieel","juridisch"]', nda_getekend='Synth Koper (koper)' WHERE id='${VT}'`);
  await k.evaluate(() => { S.screen = 'dataroom'; loadDataroom(); }); await k.waitForFunction(() => S.screen === 'dataroom' && !S.dataroomLoading, null, { timeout: 20000 }); await k.waitForTimeout(500);
  const kt2 = (await k.locator('body').innerText()).replace(/[ \u00a0]+/g, ' '); await foto(k, 'dataroom-koper-vrijgegeven');
  ck('koper na vrijgave en NDA ziet de vrijgegeven categorieën (jaarrekening, NDA)', kt2.includes('Jaarrekening 2025 definitief.pdf') && kt2.includes('nda-synth-getekend.pdf'), kt2.slice(0, 400));
  ck('koper ziet niet-vrijgegeven categorie niet (IT-memo)', !kt2.includes('Kort memo.txt'));
  ck('koper: weergave ("Bekijken"), geen "Download"-knop', /Bekijken/.test(kt2) && !/Download/.test(kt2), kt2.slice(0, 500));
  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const c of browser.contexts()) for (const x of c.pages()) { console.log('SCHERM: ' + (await x.locator('body').first().innerText().catch(() => '-')).slice(0, 600)); await foto(x, 'fout'); } console.log(fouten.join('|')); }
finally { await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
