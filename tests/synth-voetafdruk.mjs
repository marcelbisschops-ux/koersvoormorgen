// Voetafdruk van een synthetisch testaccount/-kantoor in D1 (ALLEEN LEZEN). Zoekt in alle tabellen naar rijen die via een
// id-/ref-/code-kolom verwijzen naar de startsleutels, en herhaalt met de id's van de gevonden rijen (transitief), tot er
// niets nieuws bijkomt. Gebruik: node tests/synth-voetafdruk.mjs --db <kantoorinzicht|kantoorinzicht-staging> --sleutel X [--sleutel Y] [--json]
// Bedoeld om opruiming van synthetische testgegevens volledig én beperkt tot eigen rijen te maken (werkregel 30.16).
import { execFileSync } from 'node:child_process';
const arg = (n) => process.argv.flatMap((a, i, l) => (a === n ? [l[i + 1]] : []));
const DB = arg('--db')[0]; const staging = DB === 'kantoorinzicht-staging';
if (!['kantoorinzicht', 'kantoorinzicht-staging'].includes(DB)) { console.error('--db kantoorinzicht|kantoorinzicht-staging'); process.exit(2); }
const BE = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend');
function d1Multi(sql) {
  const a = ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql]; if (staging) a.push('--env=staging');
  const p = JSON.parse(execFileSync('npx', a, { cwd: BE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000, maxBuffer: 64 * 1024 * 1024 }));
  if (!Array.isArray(p)) throw new Error('D1: ' + JSON.stringify(p).slice(0, 200)); return p.map((x) => x.results || []);
}
const d1 = (sql) => d1Multi(sql)[0];
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
const tabellen = d1("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE '_cf_%' AND name NOT LIKE 'sqlite_%'");
const kolomVan = (sql) => [...(sql || '').matchAll(/[(,]\s*"?([a-z_][a-z0-9_]*)"?\s+(?:TEXT|INTEGER|REAL|BLOB|NUMERIC)/gi)].map((m) => m[1]);
const sleutelKolom = (c) => c === 'id' || /_id$|_ref$|^code$|_code$|^traject_ref$/.test(c);
const sleutels = new Set(arg('--sleutel').filter(Boolean)); const gezien = new Set(); const treffers = new Map();
let ronde = 0;
while (ronde++ < 6) {
  const nieuw = [...sleutels].filter((s) => !gezien.has(s)); if (!nieuw.length) break; nieuw.forEach((s) => gezien.add(s));
  // Werkruimte-scopes (worker/55: 'kantoor:<id>' / 'gebruiker:<id>', o.a. fin_reeks_maand, fin_forecast_snapshot) verwijzen
  // met een voorvoegsel; zonder deze varianten bleven die rijen na opruimen staan (gevonden 11-12-2026, p1-kantoorfinancien).
  const lijst = nieuw.flatMap((s) => [s, 'kantoor:' + s, 'gebruiker:' + s]).map(q).join(',');
  const taken = [];
  for (const t of tabellen) {
    const alle = kolomVan(t.sql); const cols = alle.filter(sleutelKolom); if (!cols.length) continue;
    const heeftId = alle.includes('id');
    taken.push({ t, cols, heeftId, sql: 'SELECT ' + (heeftId ? 'id' : 'rowid AS id') + ', ' + cols.join(', ') + ' FROM ' + t.name + ' WHERE ' + cols.map((c) => c + ' IN (' + lijst + ')').join(' OR ') + ' LIMIT 500' });
  }
  for (let i = 0; i < taken.length; i += 40) {
    const blok = taken.slice(i, i + 40);
    const uit = d1Multi(blok.map((x) => x.sql).join(';\n'));
    blok.forEach((x, j) => {
      for (const r of uit[j] || []) {
        const k = x.t.name + '#' + r.id; const via = x.cols.filter((c) => r[c] != null && gezien.has(String(r[c]).replace(/^(kantoor|gebruiker):/, '')));
        if (!treffers.has(k)) treffers.set(k, { tabel: x.t.name, id: r.id, via: via.join(',') });
        if (x.heeftId && r.id != null) sleutels.add(String(r.id));
      }
    });
  }
}
const perTabel = {}; for (const v of treffers.values()) (perTabel[v.tabel] ||= []).push(v);
if (process.argv.includes('--json')) console.log(JSON.stringify(perTabel));
else { console.log('Voetafdruk (' + DB + '): ' + treffers.size + ' rij(en) in ' + Object.keys(perTabel).length + ' tabel(len), ' + (ronde - 1) + ' ronde(n)');
  for (const [t, l] of Object.entries(perTabel)) console.log('  ' + t + ': ' + l.length + ' (via ' + [...new Set(l.map((x) => x.via))].join(' | ') + ')'); }
