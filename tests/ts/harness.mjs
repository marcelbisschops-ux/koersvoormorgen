// Lokale uitvoering 02-TESTSCRIPT op FE d4c3362 tegen lokale backend. Geen staging/productie, geen echte verzending, geen kosten.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
export const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
export const PAKKET = process.env.KVM_PAKKET || '/Users/marcelbisschops/Documents/KVM/Projectadministratie/export/MAES-ACCEPTATIEPAKKET-20261222';
export const ts = Date.now();
export const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
export const uitslag = {}; // testnummer -> {oordeel, reden, checks:[]}
let huidig = null;
export const test = (nr) => { huidig = uitslag[nr] = { oordeel: 'PASS', checks: [], reden: '' }; console.log('--- ' + nr); };
export const ck = (n, ok, x) => { const r = { n, ok: !!ok }; if (!ok) r.x = String(x === undefined ? '' : x).slice(0, 300); if (huidig) { huidig.checks.push(r); if (!ok) huidig.oordeel = 'FAIL'; } console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); };
export const nietGetest = (nr, reden) => { uitslag[nr] = { oordeel: 'NIET TESTED', reden, checks: [] }; console.log('--- ' + nr + ' NIET TESTED: ' + reden); };
export const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
export const sql = (qq) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', qq], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const POORT = Number(process.env.KVM_FE_POORT || 8809); export const FE = 'http://localhost:' + POORT;
let server, browser; export let extern = [], fouten = [];
export const start = async () => { if ((await fetch(FE + '/mna.html').catch(() => null))?.ok) throw new Error('poort ' + POORT + ' is al in gebruik door een andere (oude) testserver; stop die eerst'); server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' }); browser = await chromium.launch(); await new Promise((r) => setTimeout(r, 800)); };
export const stop = async () => { if (browser) await browser.close(); if (server) server.kill(); };
export const pagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const qq = r.request(), h = { ...qq.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: qq.method(), headers: h, body: ['GET', 'HEAD'].includes(qq.method()) ? undefined : qq.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
export const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
export const nieuwTraject = async (naam, extra = {}) => {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: naam + ' ' + ts + ' BV', contact_naam: 'TEST Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@voorbeeld.invalid', koper_naam: 'TEST Koper', ...extra } })).json;
  const T = { V: c.code, B: c.tussen_code, K: c.koper_code, VK: c.verkoper_inlogcode || c.code };
  for (const x of [T.B, T.K, T.VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T.B, naam: 'TEST Begeleider', versie: '1.8', email: 'b@voorbeeld.invalid' } });
  sql(`UPDATE mna_trajecten SET opening_voltooid=1, koper_vrijgegeven=1 WHERE id=${q(T.V)}`);
  return T;
};
export const inloggen = async (p, code, rol) => {
  await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await p.locator('#l-code').fill(code); await p.locator('#l-btn').click();
  await p.waitForFunction((r) => window.S && (r === 'begeleider' ? (typeof isTussen === 'function' && isTussen()) : S.rol === r), rol, { timeout: 25000 });
  await new Promise((r) => setTimeout(r, 800));
};
export const naarFase = (p, id) => p.evaluate((i) => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === i); renderApp(); }, id);
export const opruimen = async (V) => { try { sql(`DELETE FROM tos_document WHERE traject_id=${q(V)}`); await api('POST', '/admin/delete/mna/' + V, { admin: true }); } catch (e) { console.log('opruimen: ' + e.message); } };
export const bewaar = (naam) => { const d = process.env.KVM_UIT_JSON || UIT; if (d) fs.writeFileSync(path.join(d, naam + '.json'), JSON.stringify(uitslag, null, 1)); };
