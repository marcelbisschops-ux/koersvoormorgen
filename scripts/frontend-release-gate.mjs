#!/usr/bin/env node
// Releasegate frontend (Marcel 12-11-2026, Prio 3): een rode previewcontrole is een harde blokkade.
// Een latere groene productiecontrole maakt een eerdere gate-overtreding niet acceptabel.
//
// Ontstaan: op 12-11-2026 was de N-83-controle op de preview rood, en is daarna toch handmatig naar
// productie gedeployd (productie was groen). scripts/deploy.sh stopte al correct; het lek zat in de
// handmatige route. Deze gate bindt het previewresultaat aan de exacte build (vingerafdruk van
// .pages-dist) en weigert productie zonder groen previewresultaat voor diezelfde build.
//
// Gebruik (vanuit de repo-root):
//   node scripts/frontend-release-gate.mjs preview <preview-deployment-url>
//       Wacht tot de preview antwoordt (alleen bereikbaarheid, max. 120 s), draait daarna éénmaal
//       tests/verify-n83-geen-publieke-lek.mjs. Legt PASS of FAIL vast voor de huidige build.
//       Bij FAIL: exit 1. Een FAIL blijft staan voor deze build; alleen een nieuwe build (andere
//       vingerafdruk) met een nieuwe groene preview kan door.
//   node scripts/frontend-release-gate.mjs check
//       Exit 0 alleen als de huidige .pages-dist een groen previewresultaat heeft, niet ouder dan
//       60 minuten, en er voor deze build geen FAIL is vastgelegd. Anders exit 1 met de reden.
//   node scripts/frontend-release-gate.mjs hash
//       Toont de vingerafdruk van .pages-dist.
//
// Vastlegging: ~/.kvm-release-gate/frontend.jsonl (append-only, buiten de repo, nooit gepubliceerd).
// Geen override-optie: bewust. Wie toch wil publiceren, maakt een nieuwe build en een nieuwe preview.
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { spawnSync } from 'child_process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, '.pages-dist');
const LOGDIR = path.join(os.homedir(), '.kvm-release-gate');
const LOG = path.join(LOGDIR, 'frontend.jsonl');
const MAX_LEEFTIJD_MS = 60 * 60 * 1000;
const PREVIEW_RE = /^https:\/\/[a-z0-9]+\.kantoorinzicht-frontend\.pages\.dev\/?$/;

export function vingerafdruk(dir = DIST) {
  if (!fs.existsSync(dir)) return null;
  const h = crypto.createHash('sha256');
  const loop = (d) => {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n);
      const st = fs.lstatSync(p);
      if (st.isSymbolicLink()) { h.update('L:' + path.relative(dir, p) + '->' + fs.readlinkSync(p) + '\n'); continue; }
      if (st.isDirectory()) { loop(p); continue; }
      h.update('F:' + path.relative(dir, p) + '\n');
      h.update(fs.readFileSync(p));
    }
  };
  loop(dir);
  return h.digest('hex');
}

function leesLog() {
  if (!fs.existsSync(LOG)) return [];
  return fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map((r) => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean);
}
function schrijf(rec) { fs.mkdirSync(LOGDIR, { recursive: true }); fs.appendFileSync(LOG, JSON.stringify(rec) + '\n'); }

export function beoordeel(hash, records = leesLog(), nu = Date.now()) {
  if (!hash) return { ok: false, reden: 'Geen .pages-dist gevonden; bouw eerst met scripts/build-frontend-release.mjs.' };
  // Records met een tijdstip in de toekomst tellen niet (Codex-review 12-11, P2).
  const eigen = records.filter((r) => r.hash === hash && Number.isFinite(r.ts) && r.ts <= nu + 5 * 60 * 1000);
  if (eigen.some((r) => r.result === 'FAIL')) return { ok: false, reden: 'Voor deze build is een RODE previewcontrole vastgelegd. Harde blokkade: maak een nieuwe build en een nieuwe preview.' };
  const pass = eigen.filter((r) => r.result === 'PASS').sort((a, b) => b.ts - a.ts)[0];
  if (!pass) return { ok: false, reden: 'Geen groene previewcontrole voor deze build. Eerst: node scripts/frontend-release-gate.mjs preview <preview-url>.' };
  if (nu - pass.ts > MAX_LEEFTIJD_MS) return { ok: false, reden: 'De groene previewcontrole voor deze build is ouder dan 60 minuten. Opnieuw previewen.' };
  return { ok: true, reden: 'Groene preview voor deze build (' + pass.url + ', ' + new Date(pass.ts).toISOString() + ').' };
}

// iCloud-conflictkopieën ("adv 2.html") ontstaan als .pages-dist in een gesynchroniseerde map opnieuw wordt opgebouwd
// (12-11-2026 aangetroffen). Zo'n build wordt nooit vrijgegeven: opnieuw bouwen.
export function conflictKopieen(dir = DIST) {
  const uit = [];
  const loop = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (/ \d+(\.[^./]+)?$/.test(n)) uit.push(path.relative(dir, p)); else if (fs.lstatSync(p).isDirectory()) loop(p); } };
  if (fs.existsSync(dir)) loop(dir);
  return uit;
}

// Inhoudsbinding (Codex-review 12-11, P1): de opgegeven preview moet exact deze build serveren. Elk publiek bestand
// van .pages-dist wordt van de preview gehaald en op SHA-256 vergeleken. Niet-geserveerde bestanden (_headers,
// _redirects, functions/) worden overgeslagen. Eén afwijking = geen binding = geen PASS.
// Herstel 26-11-2026 (vier afwijkende bestanden op preview 06c21081 bleken achteraf wél exact deze build te serveren): een
// ophaalfout direct na de upload (time-out, 5xx) werd stil als afwijking geteld. Nu per bestand maximaal 4 pogingen met
// oplopende wachttijd, en per afwijking de reden: 'ophalen' (geen geldig antwoord) of 'inhoud' (andere SHA-256). Fail-closed:
// blijft het na de laatste poging anders, dan is er geen binding.
// N-224 x N-83 (release 10-12-2026): functions/_middleware.js zet op *.pages.dev (demo en previews) in elke <form> de action
// van de productie-worker om naar staging (HTMLRewriter, die de hele starttag opnieuw schrijft). Een HTML-bestand op de preview
// geldt alleen als "exact deze build" wanneer het, na canonieke weergave van uitsluitend de <form>-starttags (attributen in
// volgorde, action van de build via precies die N-224-regel), byte-gelijk is aan de build. Elk ander verschil blijft afwijking.
const N224_PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const N224_STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
export function n224FormAction(a) { a = String(a || ''); return a === N224_PROD || a.startsWith(N224_PROD + '/') ? N224_STAGING + a.slice(N224_PROD.length) : a; }
// Strikt en ondubbelzinnig (Codex R-N83-N224-1210): attributen worden volledig geparsed (sticky regex, alleen witruimte
// ertussen) en als JSON-lijst van [naam, waarde] weergegeven; een tag die niet volledig te parsen is maakt de vergelijking ongeldig.
function parseFormAttrs(attrs) {
  const re = /\s*([^\s"'=<>\/`]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/y;
  const uit = []; let pos = 0;
  while (pos < attrs.length) {
    if (/^\s*\/?\s*$/.test(attrs.slice(pos))) break;
    re.lastIndex = pos; const m = re.exec(attrs); if (!m || re.lastIndex === pos) return null;
    uit.push([m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? '']); pos = re.lastIndex;
  }
  return uit;
}
function canonFormTags(html, metN224) {
  let ongeldig = false;
  const tekst = html.replace(/<form\b([^>]*)>/gi, (_, attrs) => {
    const lijst = parseFormAttrs(attrs); if (!lijst) { ongeldig = true; return ''; }
    return '<form ' + JSON.stringify(lijst.map(([n, w]) => [n, metN224 && n === 'action' ? n224FormAction(w) : w])) + '>';
  });
  return ongeldig ? null : tekst;
}
export function gelijkNaN224(lokaalBuf, remoteBuf) {
  const lokaal = lokaalBuf.toString('utf8'), remote = remoteBuf.toString('utf8');
  if (!/<form\b/i.test(lokaal)) return false;
  const cl = canonFormTags(lokaal, true), cr = canonFormTags(remote, false);
  return cl !== null && cr !== null && cl === cr;
}
export async function controleerInhoud(url, dir = DIST, { fetchFn = fetch, wacht = (ms) => new Promise((z) => setTimeout(z, ms)), pogingen = [0, 2000, 5000, 10000] } = {}) {
  const basis = url.replace(/\/$/, '');
  const bestanden = [];
  const loop = (d) => { for (const n of fs.readdirSync(d).sort()) { const p = path.join(d, n); const rel = path.relative(dir, p).split(path.sep).join('/'); if (fs.lstatSync(p).isDirectory()) { if (rel !== 'functions') loop(p); } else if (!rel.startsWith('_')) bestanden.push(rel); } };
  loop(dir);
  const afwijkend = [], redenen = {};
  let herhaald = 0;
  for (const rel of bestanden) {
    const lokaal = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, rel))).digest('hex');
    let reden = null;
    for (let i = 0; i < pogingen.length; i++) {
      if (pogingen[i]) { herhaald++; await wacht(pogingen[i]); }
      let remote = null, status = 0;
      try { const r = await fetchFn(basis + '/' + rel.split('/').map(encodeURIComponent).join('/'), { redirect: 'follow' }); status = r.status; if (r.ok) { const buf = Buffer.from(await r.arrayBuffer()); remote = crypto.createHash('sha256').update(buf).digest('hex'); if (remote !== lokaal && /\.html?$/i.test(rel) && gelijkNaN224(fs.readFileSync(path.join(dir, rel)), buf)) remote = lokaal; } } catch { status = 0; }
      if (remote === lokaal) { reden = null; break; }
      reden = remote === null ? 'ophalen' + (status ? ' (HTTP ' + status + ')' : ' (netwerkfout)') : 'inhoud';
    }
    if (reden) { afwijkend.push(rel); redenen[rel] = reden; }
  }
  return { totaal: bestanden.length, afwijkend, redenen, herhaald };
}

async function wachtOpPreview(url) {
  const eind = Date.now() + 120000;
  while (Date.now() < eind) {
    try { const r = await fetch(url.replace(/\/$/, '') + '/', { redirect: 'manual' }); if (r.status === 200) return true; } catch {}
    await new Promise((r) => setTimeout(r, 5000));
  }
  return false;
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'hash') { console.log(vingerafdruk() || 'geen .pages-dist'); return 0; }
  if (cmd === 'check') {
    const ck = conflictKopieen();
    if (ck.length) { console.log('🔴 Build bevat conflictkopieën (' + ck.slice(0, 3).join(', ') + (ck.length > 3 ? ', …' : '') + '). Opnieuw bouwen.'); return 1; }
    const b = beoordeel(vingerafdruk());
    console.log((b.ok ? '🟢 ' : '🔴 ') + b.reden);
    return b.ok ? 0 : 1;
  }
  if (cmd === 'preview') {
    if (!arg || !PREVIEW_RE.test(arg)) { console.error('🔴 Geef de unieke preview-deployment-URL (https://<hash>.kantoorinzicht-frontend.pages.dev).'); return 2; }
    const hash = vingerafdruk();
    if (!hash) { console.error('🔴 Geen .pages-dist gevonden.'); return 1; }
    const ck = conflictKopieen();
    if (ck.length) { console.error('🔴 Build bevat conflictkopieën (' + ck.slice(0, 3).join(', ') + '). Opnieuw bouwen; niets vastgelegd.'); return 1; }
    const bereikbaar = await wachtOpPreview(arg);
    if (bereikbaar) {
      const inh = await controleerInhoud(arg);
      if (inh.afwijkend.length) {
        schrijf({ ts: Date.now(), hash, url: arg, result: 'GEEN_BINDING', detail: inh.afwijkend.length + '/' + inh.totaal + ' bestanden wijken af: ' + inh.afwijkend.slice(0, 5).map((r) => r + ' [' + inh.redenen[r] + ']').join(', ') });
        console.error('🔴 Preview serveert niet exact deze build (' + inh.afwijkend.length + '/' + inh.totaal + ' afwijkend na herhaalde pogingen, o.a. ' + inh.afwijkend.slice(0, 3).map((r) => r + ' [' + inh.redenen[r] + ']').join(', ') + '). Geen previewbewijs vastgelegd.');
        return 1;
      }
      console.log('🟢 Preview serveert exact deze build (' + inh.totaal + ' bestanden, SHA-256 gelijk).');
    }
    let result = 'FAIL'; let detail = '';
    if (!bereikbaar) detail = 'preview niet bereikbaar binnen 120 s';
    else {
      const r = spawnSync(process.execPath, [path.join(ROOT, 'tests/verify-n83-geen-publieke-lek.mjs'), arg], { stdio: 'inherit' });
      result = r.status === 0 ? 'PASS' : 'FAIL';
      detail = 'verify-n83 exit ' + r.status;
    }
    schrijf({ ts: Date.now(), hash, url: arg, result, detail });
    console.log((result === 'PASS' ? '🟢 Previewgate groen' : '🔴 Previewgate ROOD (' + detail + '): productie voor deze build is geblokkeerd') + ' · build ' + hash.slice(0, 12));
    return result === 'PASS' ? 0 : 1;
  }
  console.error('Gebruik: node scripts/frontend-release-gate.mjs preview <url> | check | hash');
  return 2;
}

if (import.meta.url === 'file://' + process.argv[1]) main().then((c) => process.exit(c));
