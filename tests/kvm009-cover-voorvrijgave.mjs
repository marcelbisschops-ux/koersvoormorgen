// R-W01-NDA-10213f3: renderCover vóór vrijgave (koper/verkoper/admin, met en zonder klassieke ndaTekst) en de rijen van Mijn overeenkomsten.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('../mna/06-schermen.js', import.meta.url), 'utf8');
const a = src.indexOf('function renderCover(){'), b = src.indexOf('\nfunction ', a + 20);
assert(a >= 0 && b > a);
const rolFns = (rol) => ({ isVerkoper: () => rol === 'verkoper', isKoper: () => rol === 'koper', isTussen: () => rol === 'tussen', isAdmin: () => rol === 'admin' });
function cover(rol, traject, extra = {}) {
  const sandbox = new Proxy({ S: { rol, code: 'SYNTH', traject, ...extra }, FASES: [], Date, JSON, Math, Object, Array, String, Number, BRAND: new Proxy({}, { get: () => 'x' }), esc: (x) => String(x ?? ''), ...rolFns(rol) },
    { has: (t, k) => k in t || !(k in globalThis), get: (t, k) => (k in t ? t[k] : (k === Symbol.unscopables ? undefined : () => '')), });
  vm.createContext(sandbox); return vm.runInContext(src.slice(a, b) + '\nrenderCover();', sandbox);
}
let ok = 0; const t = (n, v) => { assert(v, n); ok++; console.log('PASS ' + n); };
const pre = { koper_vrijgegeven: 0, status: 'actief' }, vrij = { koper_vrijgegeven: 1, status: 'actief' };
// koper vóór vrijgave: overzicht + NDA-paneel; met klassieke ndaTekst geen composer-slot
let h = cover('koper', pre);
t('koper voor vrijgave: Mijn overeenkomsten en NDA-paneel aanwezig', h.includes('id="koper-overeenkomsten"') && h.includes('id="composer-nda-slot"'));
h = cover('koper', pre, { ndaTekst: 'klassiek' });
t('koper voor vrijgave met ndaTekst: overzicht aanwezig, geen composer-nda-slot, geen nda-sjabloon-blok (dus geen bestemming voor een Bekijk-knop)', h.includes('id="koper-overeenkomsten"') && !h.includes('id="composer-nda-slot"') && !h.includes('id="nda-sjabloon-blok"'));
h = cover('koper', vrij);
t('koper na vrijgave: overzicht aanwezig', h.includes('id="koper-overeenkomsten"'));
h = cover('verkoper', pre);
t('verkoper: geen Mijn overeenkomsten (alleen koper)', !h.includes('id="koper-overeenkomsten"'));
h = cover('admin', pre);
t('admin: geen Mijn overeenkomsten en geen composer-nda-slot', !h.includes('id="koper-overeenkomsten"') && !h.includes('id="composer-nda-slot"'));
// Mijn overeenkomsten: rijen
const c = src.indexOf('function laadMijnOvereenkomsten(){'), d = src.indexOf('\n  laadMijnOvereenkomsten();', c);
const tick = () => new Promise((r) => setImmediate(r));
async function rijen(traject, extra, docs) {
  let resolve; const cur = { innerHTML: '', querySelectorAll: () => [] };
  const S = { code: 'K', traject, ...extra };
  const ctx = { S, WORKER: 'https://x.invalid', encodeURIComponent, isKoper: () => true, ge: () => cur, esc: (x) => String(x), fetchMetTimeout: () => new Promise((r) => { resolve = r; }) };
  vm.createContext(ctx); vm.runInContext(src.slice(c, d) + '\nlaadMijnOvereenkomsten();', ctx);
  resolve({ json: async () => ({ ok: true, documenten: docs }) }); await tick(); await tick(); return cur.innerHTML;
}
const docs = [{ profiel: 'NDA@1', status: 'verstuurd' }, { profiel: 'LOI@1', status: 'verstuurd' }, { profiel: 'BEM@1', status: 'verstuurd' }];
let r = await rijen(pre, { ndaTekst: 'klassiek', loiTekst: 'klassiek' }, []);
t('voor vrijgave met klassieke nda/loi: alleen NDA-rij, geen Bekijk-knop, geen LOI', (r.match(/class="mo-rij"/g) || []).length === 1 && !r.includes('mo-bekijk') && !r.includes('Letter of Intent'));
r = await rijen(vrij, { ndaTekst: 'klassiek', loiTekst: 'klassiek' }, []);
t('na vrijgave met klassieke nda/loi: beide rijen met Bekijk-knop', (r.match(/class="mo-rij"/g) || []).length === 2 && (r.match(/mo-bekijk/g) || []).length === 2);
r = await rijen(undefined, {}, docs);
t('dossier zonder S.traject (oud/vrijgegeven): NDA, LOI en BEM blijven staan', (r.match(/class="mo-rij"/g) || []).length === 3);
r = await rijen(pre, {}, docs);
t('voor vrijgave met documenten NDA+LOI+BEM: alleen NDA', (r.match(/class="mo-rij"/g) || []).length === 1);
console.log('KVM009 cover voor vrijgave: ' + ok + ' PASS');
