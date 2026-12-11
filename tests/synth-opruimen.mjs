// Volledige, gecontroleerde opruiming van ÉÉN synthetisch testaccount en/of het bijbehorende synthetische kantoor
// (werkregel 30.16; besluit Marcel 11-12-2026: "volledige gecontroleerde opruiming van de synthetische testgegevens").
//
// Werkwijze: (1) weigert tenzij account én kantoor aantoonbaar synthetisch zijn (.invalid-adres, naam met 'Synth' of
// 'TEST SYNTH', kantoor zonder andere gebruikers); (2) trajecten via de bestaande verwijderroute (ruimt ook R2-documenten
// op); (3) account via /gebruikers/verwijder; (4) de rest van de voetafdruk (tests/synth-voetafdruk.mjs, transitief over
// id-kolommen) rij voor rij verwijderen, behalve bewust bewaarde logtabellen; (5) opnieuw scannen: alleen bewaarde
// logregels mogen overblijven. Drukt nooit sleutels, tokens of wachtwoorden af.
//
//   staging:  set -a; . tests/.env.staging.local; set +a; node tests/synth-opruimen.mjs --db kantoorinzicht-staging --gid <id> | --kantoor <id>
//   productie: KVM_ADMIN_KEY="$(security find-generic-password -s kantoorinzicht-production-admin-key -w 2>/dev/null)" \
//              node tests/synth-opruimen.mjs --db kantoorinzicht --productie --gid <id>
import './maskeer-geheimen.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs';
import { execFileSync } from 'node:child_process';
import { createHmac } from 'node:crypto';

const arg = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const DB = arg('--db'); const isProd = process.argv.includes('--productie');
if (!['kantoorinzicht', 'kantoorinzicht-staging'].includes(DB) || isProd !== (DB === 'kantoorinzicht')) { console.error('Weigert: --db kantoorinzicht hoort exact bij --productie (en staging zonder).'); process.exit(2); }
const WORKER = isProd ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const ADMIN = registreerGeheim(process.env.KVM_ADMIN_KEY || process.env.ADMIN_KEY || '');
if (!ADMIN) { console.error('Geen beheersleutel in de omgeving.'); process.exit(2); }
const BE = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend');
// Bewust bewaard (audit-/communicatielogboek; P4-besluit mna_audit, HOLD overige D1-opruiming): alleen gerapporteerd.
const _kc = {};
const BEWAAR = new Set(['mna_audit', 'security_audit_log', 'mna_maillog', 'security_diepe_audit_log', 'security_diepe_audit_verzoek']);

function d1Multi(sql) {
  const a = ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql]; if (!isProd) a.push('--env=staging');
  const p = JSON.parse(execFileSync('npx', a, { cwd: BE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000, maxBuffer: 64 * 1024 * 1024 }));
  if (!Array.isArray(p)) throw new Error('D1: ' + JSON.stringify(p).slice(0, 200)); return p.map((x) => x.results || []);
}
const d1 = (sql) => d1Multi(sql)[0];
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
async function api(method, pad, body) {
  const o = { method, headers: { 'x-admin-key': ADMIN } };
  if (body !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  try { const r = await fetch(WORKER + pad, o); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, json: j }; }
  catch (e) { return { status: 0, json: null }; }
}
function voetafdruk(sleutels) {
  const out = execFileSync('node', [new URL('./synth-voetafdruk.mjs', import.meta.url).pathname, '--db', DB, '--json', ...sleutels.flatMap((s) => ['--sleutel', s])],
    { encoding: 'utf8', env: { ...process.env, KVM_BE_DIR: BE }, maxBuffer: 64 * 1024 * 1024, timeout: 600000 });
  return JSON.parse(out.trim().split('\n').pop());
}
const synthNaam = (s) => /(^|\s)(test\s+)?synth/i.test(String(s || ''));
let fouten = 0; const check = (n, ok, info) => { if (!ok) fouten++; console.log((ok ? '  ✓ ' : '  ✗ ') + n + (info ? ' — ' + info : '')); };

let gid = arg('--gid'); let kantoor = arg('--kantoor');
const g = gid ? d1('SELECT id, naam, bedrijf, email, kantoor_id, is_tester FROM bf_gebruikers WHERE id=' + q(gid))[0] : null;
if (gid && !g) console.log('  (account bestaat niet meer; alleen kantoor/voetafdruk)');
if (g) {
  if (!String(g.email || '').toLowerCase().endsWith('.invalid') || !(synthNaam(g.naam) || synthNaam(g.bedrijf))) { console.error('Weigert: account is niet aantoonbaar synthetisch (.invalid-adres en Synth-naam vereist).'); process.exit(3); }
  kantoor = kantoor || g.kantoor_id;
}
if (kantoor) {
  const k = d1('SELECT id, naam FROM kantoren WHERE id=' + q(kantoor))[0];
  const anderen = d1('SELECT count(*) AS n FROM bf_gebruikers WHERE kantoor_id=' + q(kantoor) + (gid ? ' AND id<>' + q(gid) : ''))[0].n;
  if (k && (!synthNaam(k.naam) || Number(anderen) > 0)) { console.error('Weigert: kantoor is niet aantoonbaar synthetisch of heeft andere gebruikers.'); process.exit(3); }
}
if (!gid && !kantoor) { console.error('Geef --gid of --kantoor.'); process.exit(2); }
console.log('Opruimen synthetische testgegevens — ' + (isProd ? 'PRODUCTIE' : 'staging'));

// 1. Trajecten via de bestaande verwijderroute (incl. R2 en alle traject-cascades).
const trajecten = gid ? d1('SELECT id FROM mna_trajecten WHERE gebruiker_id=' + q(gid)).map((t) => t.id) : [];
for (const id of trajecten) {
  const ref = createHmac('sha256', ADMIN).update('kvm-extern-traject-ref:' + String(id).toUpperCase()).digest().subarray(0, 16).toString('hex');
  let r = await api('POST', '/admin/delete/mna-extern/' + ref);
  if (r.status !== 200 && !isProd) { // staging: niet-testeraccount → bestaande staging-testopruimroute (lib.mjs)
    process.env.WORKER_URL = WORKER; const { ruimTrajectOp } = await import('./lib.mjs');
    const x = await ruimTrajectOp(id, ADMIN); r = { status: x.ok ? 200 : x.status, json: x.json };
  }
  check('traject verwijderd via route (incl. documenten)', r.status === 200, 'status ' + r.status + (r.json && r.json.categorie ? ', categorie ' + r.json.categorie : ''));
}
// 2. Account via de bestaande route (weigert zolang er trajecten/mandaten aan hangen).
if (g) { const r = await api('POST', '/gebruikers/verwijder/' + gid, {}); check('account verwijderd via route', r.status === 200, 'status ' + r.status); }
// 3. Rest van de voetafdruk rij voor rij.
const zaad = [gid, kantoor, ...trajecten].filter(Boolean);
const rest = voetafdruk(zaad);
const stmts = []; const bewaard = {};
for (const [tabel, rijen] of Object.entries(rest)) {
  if (BEWAAR.has(tabel)) { bewaard[tabel] = rijen.length; continue; }
  for (const r of rijen) stmts.push('DELETE FROM ' + tabel + ' WHERE ' + (typeof r.id === 'number' && !d1Kolommen(tabel).includes('id') ? 'rowid' : 'id') + '=' + (typeof r.id === 'number' ? r.id : q(r.id)));
}
function d1Kolommen(t) { if (_kc[t]) return _kc[t]; const s = (d1('SELECT sql FROM sqlite_master WHERE name=' + q(t))[0] || {}).sql || ''; const c = [...s.matchAll(/[(,]\s*"?([a-z_][a-z0-9_]*)"?\s+(?:TEXT|INTEGER|REAL|BLOB|NUMERIC)/gi)].map((m) => m[1]); return (_kc[t] = c); }
// Eén batch met uitgestelde FK-controle: de volgorde van ouder/kind maakt dan niet uit, de eindstaat moet kloppen.
if (stmts.length) d1Multi(['PRAGMA defer_foreign_keys = true', ...stmts].join(';\n'));
console.log('  rijen verwijderd uit de voetafdruk: ' + stmts.length + (Object.keys(bewaard).length ? ' · bewaard (logboek): ' + JSON.stringify(bewaard) : ''));
// 4. Controle: niets anders dan bewaarde logregels over; account en kantoor weg.
const na = voetafdruk(zaad);
const over = Object.keys(na).filter((t) => !BEWAAR.has(t));
check('voetafdruk leeg (behalve bewaarde logboeken)', over.length === 0, over.length ? 'over: ' + over.map((t) => t + ':' + na[t].length).join(', ') : '');
if (gid) check('account bestaat niet meer (sessie ingetrokken: het sessietoken stond op deze rij)', Number(d1('SELECT count(*) AS n FROM bf_gebruikers WHERE id=' + q(gid))[0].n) === 0);
if (kantoor) check('kantoor bestaat niet meer', Number(d1('SELECT count(*) AS n FROM kantoren WHERE id=' + q(kantoor))[0].n) === 0);
console.log(fouten ? '✗ ' + fouten + ' controle(s) gefaald' : '✓ opruiming volledig');
process.exit(fouten ? 1 : 0);
