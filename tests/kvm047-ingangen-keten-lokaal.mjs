// KVM-047: documentingangen in de browser (adviseursportaal, verkoper, versiegeschiedenis) tegen een LOKALE backend; synthetische documenten; geen staging, geen productie, geen verzending, geen kosten.
// Draaien: bash scripts/lokaal.sh keten tests/kvm047-ingangen-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8807, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
  const WW = 'Keten047!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Ingangen BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const E = await mk('Synth Adviseur Ingang', 'e');
  const tr = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Ingangen ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  sql(`UPDATE mna_trajecten SET gebruiker_id='${E.id}' WHERE id='${tr.code}'`);
  const VT = tr.code, T = tr.tussen_code, VK = tr.verkoper_inlogcode || VT, BH = { 'x-tussen-key': T };
  for (const x of [T, tr.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur Ingang', versie: '1.8', email: 'e@lokaal.invalid' } });
  const pdf = (t, n) => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n% ' + t + '\n' + 'x'.repeat(n) + '\ntrailer<</Root 1 0 R>>\n%%EOF\n');
  const DOC = [['Jaarrekening 2025 synth.pdf', 'financieel', 'application/pdf', pdf('jr', 3000), /KB$/], ['Kort memo.txt', 'commercieel', 'text/plain', Buffer.from('x'), /^1 byte$/]];
  const ids = {};
  for (const [n, f, t, b] of DOC) { const fd = new FormData(); fd.append('file', new Blob([b], { type: t }), n); const up = await (await fetch(L + '/mna/document/upload?code=' + VT + '&fase_id=' + f + '&alleen_bewijsstuk=true', { method: 'POST', body: fd, headers: BH })).json(); ck('upload: ' + n, up.ok && up.doc_id, JSON.stringify(up)); ids[n] = up.doc_id; }
  const fd2 = new FormData(); fd2.append('file', new Blob([pdf('jr2', 6000)], { type: 'application/pdf' }), 'Jaarrekening 2025 synth.pdf');
  const up2 = await (await fetch(L + '/mna/document/upload?code=' + VT + '&fase_id=financieel&alleen_bewijsstuk=true&vervangt=' + ids['Jaarrekening 2025 synth.pdf'], { method: 'POST', body: fd2, headers: BH })).json(); ck('nieuwe versie van de jaarrekening', up2.ok && up2.doc_id, JSON.stringify(up2)); const nieuwId = up2.doc_id;

  // ── Adviseursportaal (adv.html): documenttabel van het traject ──
  const a = await nieuwePagina(); await a.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await a.fill('#l-e', E.email); await a.fill('#l-w', WW); await a.click('#l-btn'); await a.locator('.wr-nav').waitFor();
  await a.evaluate(({ id }) => { openTraject(id); }, { id: VT }); await a.locator('#docs-body table').waitFor({ timeout: 30000 });
  const hdr = await a.locator('#docs-body th').allInnerTexts();
  ck('adviseursportaal: documenttabel heeft een kolom Grootte', hdr.map((h) => h.toLowerCase()).includes('grootte'), hdr.join('|'));
  const rijen = await a.locator('#docs-body tbody tr').evaluateAll((trs) => trs.map((r) => ({ t: r.innerText.replace(/\s+/g, ' '), g: (r.querySelector('[data-testid=doc-grootte]') || {}).innerText || '', href: (r.querySelector('a[href*="/mna/document/download/"]') || {}).href || '' })));
  ck('adviseursportaal: kort memo toont "1 byte"', rijen.some((r) => /Kort memo\.txt/.test(r.t) && r.g === '1 byte'), JSON.stringify(rijen));
  ck('adviseursportaal: jaarrekening toont een KB-grootte (geen 0 KB)', rijen.some((r) => /Jaarrekening 2025 synth\.pdf/.test(r.t) && /KB$/.test(r.g) && !/^0 /.test(r.g)), JSON.stringify(rijen));
  ck('adviseursportaal: elke rij heeft een downloadlink via het gedeelde eindpunt', rijen.length >= 2 && rijen.every((r) => /\/mna\/document\/download\//.test(r.href)));
  const link = a.locator('#docs-body a[href*="/mna/document/download/"]').first();
  const href = await link.getAttribute('href'); const dlA = a.context().waitForEvent('page', { timeout: 10000 }).catch(() => null);
  const hrefs = await a.locator('#docs-body a[href*="/mna/document/download/"]').evaluateAll((as) => as.map((x) => x.href)); const st = []; for (const h of hrefs) { const r = await fetch(h.replace(STAGING, L)); const bb = Buffer.from(await r.arrayBuffer()); st.push(r.status + ':' + bb.length + ':' + (r.status !== 200 ? bb.toString().slice(0, 80) : '') + (h.includes('code=' + T) ? ':code=tussen' : h.includes('code=' + VT) ? ':code=trajectid' : ':code=anders')); }
  ck('adviseursportaal: elke downloadlink levert het bestand (200, bytes > 0)', st.length >= 2 && st.every((x) => /^200:[1-9]/.test(x)), st.join(' | '));
  await foto(a, 'adv-documenten');

  // ── Verkoper (mna.html): documentlijst per fase en versiegeschiedenis ──
  const v = await nieuwePagina(); await v.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await v.fill('#l-code', VK); await v.click('#l-btn'); await v.waitForFunction(() => typeof S !== 'undefined' && S.screen && S.screen !== 'login', null, { timeout: 30000 });
  await v.evaluate(() => { const i = FASES.findIndex((f) => f.id === 'financieel'); S.fase = i; S.screen = 'main'; loadDocsForFase('financieel'); renderMain(); });
  await v.waitForFunction(() => document.body.innerText.includes('Jaarrekening 2025 synth.pdf'), null, { timeout: 30000 });
  const vt = (await v.locator('body').innerText()).replace(/[ \u00a0]+/g, ' ');
  ck('verkoper: fasescherm toont het document met echte naam', vt.includes('Jaarrekening 2025 synth.pdf'));
  ck('verkoper: grootte in de gedeelde notatie, geen 0KB of 0,0 MB', /\d+(,\d)? KB/.test(vt) && !/0,0 MB|\b0 ?KB\b/.test(vt), vt.match(/[^ ]+ (KB|MB|bytes?)/g));
  await v.evaluate((id) => { toonVersieGeschiedenis(id); }, nieuwId);
  await v.waitForFunction(() => document.body.innerText.includes('v2') && document.body.innerText.includes('v1'), null, { timeout: 20000 }).catch(() => {});
  const vg = await v.locator('[data-testid=versie-grootte]').allInnerTexts();
  ck('versiegeschiedenis: elke versie toont een eigen grootte', vg.length === 2 && vg.every((g) => /KB$/.test(g)) && vg[0] !== vg[1], vg.join('|'));
  const vl = await v.locator('a[href*="/mna/document/download/"]').evaluateAll((as) => as.map((x) => x.href));
  ck('versiegeschiedenis: oude en nieuwe versie hebben een downloadlink', vl.length >= 2);
  await foto(v, 'verkoper-versies');
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(','));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { console.log('FOUT ' + (e && e.stack || e)); mis++; }
await browser.close(); server.kill();
console.log('\nKVM-047 ingangenketen: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0);
