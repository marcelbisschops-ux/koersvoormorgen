// Back-up documenten (18-12-2026): test scripts/r2-backup-ophalen.mjs tegen een nagebootste lokale backuplezer.
// Geen netwerk buiten 127.0.0.1, geen Cloudflare. Gebruik: node tests/r2-backup-ophalen.test.mjs
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';
const HIER = dirname(new URL(import.meta.url).pathname), SCRIPT = join(HIER, '..', 'scripts', 'r2-backup-ophalen.mjs');
let goed = 0, fout = 0; const ok = (c, m) => { if (c) { goed++; console.log('  ✓ ' + m); } else { fout++; console.log('  ✗ ' + m); } };
const md5 = (b) => createHash('md5').update(b).digest('hex');
const objecten = { 'a/1.pdf': Buffer.from('eerste document'), 'b/c/2.docx': Buffer.from('tweede document met meer inhoud') };
let modus = 'goed';
const srv = createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/lijst') {
    if (modus === 'lijstfout') { res.writeHead(500); return res.end('nee'); }
    const l = Object.entries(objecten).map(([key, b]) => ({ key, size: b.length, etag: md5(b) }));
    if (modus === 'pad') l.push({ key: '../buiten.txt', size: 1, etag: md5(Buffer.from('x')) });
    res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(l));
  }
  if (u.pathname === '/object') {
    const k = u.searchParams.get('key'), b = objecten[k];
    if (!b) { res.writeHead(404); return res.end(); }
    if (modus === 'kapot' && k === 'b/c/2.docx') { res.writeHead(200); return res.end(Buffer.from('beschadigd')); }
    res.writeHead(200); return res.end(b);
  }
  res.writeHead(404); res.end();
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL_ = 'http://127.0.0.1:' + srv.address().port;
const draai = (doel, stamp) => new Promise((res) => execFile('node', [SCRIPT, URL_, doel, stamp], { encoding: 'utf8', timeout: 30000 }, (e, so) => { let u = {}; try { u = JSON.parse(so); } catch {} res({ rc: e ? (e.code ?? 1) : 0, uit: u }); }));
const basis = mkdtempSync(join(tmpdir(), 'r2test-'));
try {
  const d = join(basis, 'documenten');
  let r = await draai(d, 'T1');
  ok(r.rc === 0 && r.uit.objecten_in_opslag === 2 && r.uit.nieuw === 2 && r.uit.fouten === 0, 'goed: alle objecten opgehaald (ook zonder documententabel)');
  ok(readFileSync(join(d, 'b/c/2.docx')).equals(objecten['b/c/2.docx']), 'goed: inhoud byte-gelijk, submappen behouden');
  r = await draai(d, 'T2');
  ok(r.rc === 0 && r.uit.nieuw === 0 && r.uit.al_aanwezig === 2, 'incrementeel: kloppende bestanden niet opnieuw opgehaald');
  writeFileSync(join(d, 'a/1.pdf'), 'lokaal gewijzigd');
  r = await draai(d, 'T3');
  ok(r.rc === 0 && r.uit.oude_versie_bewaard === 1 && existsSync(join(d, 'a/1.pdf.vorige-T3')) && readFileSync(join(d, 'a/1.pdf')).equals(objecten['a/1.pdf']), 'afwijkend bestaand bestand: nooit stil overschreven, oude versie bewaard');
  modus = 'kapot'; const d2 = join(basis, 'd2'); r = await draai(d2, 'T4');
  ok(r.rc === 1 && r.uit.fouten === 1 && !existsSync(join(d2, 'b/c/2.docx')), 'beschadigde download (MD5 klopt niet): geweigerd, exit 1, geen half bestand');
  modus = 'lijstfout'; r = await draai(join(basis, 'd3'), 'T5');
  ok(r.rc === 1 && r.uit.fout, 'objectlijst niet opvraagbaar: exit 1 met fout');
  modus = 'pad'; const d4 = join(basis, 'd4'); r = await draai(d4, 'T6');
  ok(r.rc === 1 && !existsSync(join(basis, 'buiten.txt')), 'sleutel buiten de doelmap (../) geweigerd');
} finally { srv.close(); rmSync(basis, { recursive: true, force: true }); }
console.log(goed + '/' + (goed + fout) + ' geslaagd'); process.exit(fout ? 1 : 0);
