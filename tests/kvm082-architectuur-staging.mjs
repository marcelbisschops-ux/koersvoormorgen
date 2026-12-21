// KVM-082 echte testsessies tegen STAGING (uitsluitend synthetische accounts, .invalid-adressen, geen communicatie):
// GET /adviseur/architectuur is alleen zichtbaar voor een ingelogde adviseur of tester met akkoord.
// Draaien (staging-config in omgeving): KVM_BE_DIR=<backend>/backend node tests/kvm082-architectuur-staging.mjs
import fs from 'node:fs';
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, verwijderTestGebruiker, ruimTestTrajectOp } from './lib.mjs';
if (!/staging/i.test(WORKER)) { console.error('WEIGERT: alleen staging'); process.exit(2); }
const ADMIN = leesAdminKey(), ts = Date.now(), DOM = '@e2e-test.koersvoormorgen.invalid', WW = 'E2eTest!' + ts;
const TV = (fs.readFileSync((process.env.KVM_BE_DIR || '.') + '/worker/02-config-constanten.js', 'utf8').match(/TESTVOORWAARDEN_VERSIE\s*=\s*'([^']+)'/) || [])[1];
const ids = []; let trajectCodes = null;
const haal = (headers = {}, suffix = '') => fetch(WORKER + '/adviseur/architectuur' + suffix, { headers, cache: 'no-store' });
async function nieuw(naam, extra = {}) {
  const email = 'arch-' + naam + '-' + ts + DOM;
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth ' + naam, bedrijf: 'Synth Arch Kantoor', email, ...extra } });
  if (!u.json || !u.json.ok) throw new Error('uitnodigen mislukt ' + naam);
  ids.push(u.json.id);
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  return { email, id: u.json.id };
}
async function sessie(email) {
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  return l.json && l.json.sessie_token;
}
try {
  kop('Adviseur (gewoon account, voorwaarden geaccepteerd)');
  const a = await nieuw('adviseur');
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: a.email, wachtwoord: WW } });
  const tokA = await sessie(a.email);
  check('adviseur heeft sessie', !!tokA);
  let r = await haal({ 'x-gebruiker-token': tokA });
  const svg = await r.text();
  check('adviseur: 200 + SVG met Mistral', r.status === 200 && /image\/svg/.test(r.headers.get('content-type') || '') && /Mistral/.test(svg), r.status);
  check('adviseur: no-store, nosniff en strikte CSP', /no-store/.test(r.headers.get('cache-control') || '') && r.headers.get('x-content-type-options') === 'nosniff' && /default-src 'none'/.test(r.headers.get('content-security-policy') || ''));
  check('adviseur: SVG zonder script of externe verwijzing', !/<script|<foreignObject|href="https?:|\son[a-z]+\s*=/i.test(svg));

  kop('Negatieve gevallen');
  r = await haal({}); check('zonder sessie: 401, lege body', r.status === 401 && (await r.text()) === '', r.status);
  r = await haal({ 'x-gebruiker-token': 'verzonnen' }); check('verzonnen sessie: 401', r.status === 401, r.status);
  r = await haal({ 'x-admin-key': ADMIN }); check('alleen beheersleutel: 401', r.status === 401, r.status);
  r = await haal({}, '?token=' + encodeURIComponent(tokA || 'x')); check('sessie in querystring: 401', r.status === 401, r.status);
  r = await haal({ 'x-gebruiker-token': tokA }, '?rol=adviseur'); check('geldige sessie met querystring: 401', r.status === 401, r.status);

  kop('Verkoper en koper (traject-codes zijn geen adviseurssessie)');
  const tr = await api('POST', '/adviseur/create', { body: { email: a.email, wachtwoord: WW, traject: { kantoor_naam: 'Synth Arch ' + ts, contact_naam: 'Synth', contact_email: 'arch-ct-' + ts + DOM, traject_type: 'Verkoop', sector: 'mkb', opdrachtgever_rol: 'verkoper' } } });
  const codes = tr.json || {}; trajectCodes = codes;
  for (const [rol, code] of [['verkoper', codes.code], ['koper', codes.koper_code], ['begeleider-code', codes.tussen_code]]) {
    if (!code) { check(rol + ': code beschikbaar voor test', false, JSON.stringify(Object.keys(codes))); continue; }
    for (const h of [{ 'x-gebruiker-token': code }, { 'x-verkoper-code': code }, { 'x-koper-code': code }, { 'x-test-sessie': code }]) {
      const x = await haal(h); check(rol + ' via ' + Object.keys(h)[0] + ': 401 of 403', x.status === 401 || x.status === 403, x.status);
    }
    const q = await haal({}, '?gtoken=' + encodeURIComponent(code)); check(rol + ' via querystring: 401', q.status === 401, q.status);
  }

  kop('Tester: zonder testvoorwaardenakkoord geweigerd, met akkoord toegestaan');
  const t = await nieuw('tester', { is_tester: true });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: t.email, wachtwoord: WW } });
  const tokT = await sessie(t.email);
  check('tester heeft sessie (IP gebonden bij eerste toegang)', !!tokT);
  r = await haal({ 'x-gebruiker-token': tokT }); check('tester zonder testvoorwaardenakkoord: 403', r.status === 403, r.status);
  const ak = await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: t.email, wachtwoord: WW, gv_akkoord: true, testvoorwaarden_akkoord: true, testvoorwaarden_versie: TV } });
  check('tester legt testvoorwaarden vast', ak.status === 200, ak.status + ' ' + JSON.stringify(ak.json).slice(0, 120));
  r = await haal({ 'x-gebruiker-token': tokT }); check('tester met akkoord vanaf gebonden IP: 200', r.status === 200, r.status);
} finally {
  if (trajectCodes && trajectCodes.code) { try { await ruimTestTrajectOp(trajectCodes.code, trajectCodes.tussen_code); } catch { /* opruiming gerapporteerd door lib */ } }
  for (const id of ids) { try { await verwijderTestGebruiker(id, ADMIN); } catch { /* opruiming gerapporteerd door lib */ } }
}
process.exit(samenvatting() ? 0 : 1);
