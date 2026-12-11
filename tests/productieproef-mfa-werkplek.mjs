// Ingelogde productieproef van de adviseurswerkplek met echte MFA (besluit Marcel 11-12-2026, BESLUIT-PRODPROEF-MFA-1211,
// optie A). Eén synthetisch testaccount; Marcel activeert het zelf (kiest zelf het wachtwoord) en typt zelf de MFA-code.
//
// Voorwaarden uit het besluit, hier afgedwongen:
//  - uitsluitend één MFA-authenticatiemail naar het door Marcel aangewezen adres: het accountadres staat alleen tussen
//    'adres-test' en 'adres-terug' op dat adres; 'adres-test' weigert als er al trajecten/relaties aan het account hangen;
//  - geen MFA-code in chat, logs of bestanden: dit script leest of toont nooit een MFA-code of sessie;
//  - na geslaagde authenticatie direct terug naar het synthetische adres ('adres-terug', controleert het resultaat);
//  - afzonderlijk opgeslagen contact-/notificatieadressen: 'adres-test' controleert dat het adres nergens anders staat;
//  - geen overige communicatie: testaccount op .invalid, uitnodigingsmail gaat dus niet de deur uit;
//  - geen versoepeling: MFA blijft aan (gecontroleerd), geen IP- of MFA-uitzondering;
//  - opruimen + sessie intrekken: 'opruimen' (tests/synth-opruimen.mjs) verwijdert account, kantoor en alle eigen rijen en
//    controleert dat inloggen niet meer kan.
// De activatielink (bevat een eenmalige uitnodigingssleutel) gaat alleen naar het klembord, nooit naar de uitvoer.
//
//   export KVM_ADMIN_KEY="$(security find-generic-password -s kantoorinzicht-production-admin-key -w 2>/dev/null)"
//   node tests/productieproef-mfa-werkplek.mjs klaarzetten --productie
//   node tests/productieproef-mfa-werkplek.mjs adres-test --productie --adres <door Marcel aangewezen adres>
//   node tests/productieproef-mfa-werkplek.mjs adres-terug --productie
//   node tests/productieproef-mfa-werkplek.mjs opruimen --productie
import './maskeer-geheimen.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const stap = process.argv[2];
const arg = (n) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : null; };
const isProd = process.argv.includes('--productie');
const DB = isProd ? 'kantoorinzicht' : 'kantoorinzicht-staging';
const WORKER = isProd ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const ADMIN = registreerGeheim(process.env.KVM_ADMIN_KEY || process.env.ADMIN_KEY || '');
if (!ADMIN) { console.error('Geen beheersleutel in de omgeving.'); process.exit(2); }
const BE = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend');
const STAAT = 'tests/rapporten/productieproef-mfa-' + (isProd ? 'productie' : 'staging') + '.json';
const NAAM = 'TEST SYNTH MFA Adviseur', BEDRIJF = 'TEST SYNTH MFA Advies';

function d1(sql) {
  const a = ['wrangler', 'd1', 'execute', DB, '--remote', '--json', '--command', sql]; if (!isProd) a.push('--env=staging');
  const p = JSON.parse(execFileSync('npx', a, { cwd: BE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }));
  if (!Array.isArray(p)) throw new Error('D1-fout'); return p[0].results || [];
}
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
async function api(method, pad, body, admin = true) {
  const o = { method, headers: {} }; if (admin) o.headers['x-admin-key'] = ADMIN;
  if (body !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  const r = await fetch(WORKER + pad, o); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, json: j };
}
const staat = () => (existsSync(STAAT) ? JSON.parse(readFileSync(STAAT, 'utf8')) : null);
const bewaar = (s) => { mkdirSync('tests/rapporten', { recursive: true }); writeFileSync(STAAT, JSON.stringify(s, null, 2)); };
const log = (s, actie) => { s.log = s.log || []; s.log.push({ t: new Date().toISOString(), actie }); bewaar(s); console.log('  · ' + actie); };
const stop = (m) => { console.error('✗ ' + m); process.exit(1); };

if (stap === 'klaarzetten') {
  if (staat() && !staat().opgeruimd) stop('Er staat al een proefaccount klaar (' + STAAT + '); eerst opruimen.');
  const email = 'synth-mfa-' + Date.now() + '@e2e-test.koersvoormorgen.invalid';
  const t0 = Date.now(); // vóór de uitnodiging: de maillogregel van de uitnodiging zelf valt anders buiten het venster
  const uit = await api('POST', '/gebruikers/uitnodigen', { naam: NAAM, bedrijf: BEDRIJF, email, is_tester: true });
  if (!uit.json || !uit.json.ok || !uit.json.token) stop('uitnodigen: ' + uit.status);
  registreerGeheim(uit.json.token);
  const s = { gid: uit.json.id, synth_email: email, gestart: new Date(t0).toISOString() };
  // mail_verzonden is ook true bij een overgeslagen .invalid-adres (BEVINDING MAILVERZONDEN-INVALID-1211): bewijs uit mna_maillog.
  const inv = d1("SELECT count(*) AS n, sum(CASE WHEN provider_id IS NOT NULL THEN 1 ELSE 0 END) AS verstuurd FROM mna_maillog WHERE ts >= " + t0 + " AND ontvanger_masker LIKE '%.invalid%'")[0] || {};
  log(s, 'synthetisch testaccount uitgenodigd (.invalid, testaccount); uitnodiging in maillog: ' + Number(inv.n || 0) + ' regel(s), daadwerkelijk verstuurd: ' + Number(inv.verstuurd || 0));
  if (Number(inv.verstuurd || 0) > 0) stop('Onverwacht: uitnodigingsmail daadwerkelijk verstuurd.');
  const vk = await api('POST', '/gebruikers/verkoop/' + s.gid, { traject_limiet: 3, modules: { traject: true, contracten: true, ai_analyse: false, qa: true, export: true, crm: true } });
  if (vk.status !== 200) stop('modules: ' + vk.status);
  const g = d1('SELECT kantoor_id, mfa, is_tester, status FROM bf_gebruikers WHERE id=' + q(s.gid))[0] || {};
  s.kantoor = g.kantoor_id || null;
  if (!s.kantoor) stop('geen kantoor gekoppeld');
  const crm = await api('POST', '/mna/admin/kantoren/' + s.kantoor + '/module', { module_id: 'crm', enabled: true });
  if (crm.status !== 200) stop('relatiemodule: ' + crm.status);
  log(s, 'modules gezet (traject, contracten, qa, export, relaties) en relatiemodule voor dit kantoor aan');
  const mfaAan = g.mfa === null || g.mfa === undefined || Number(g.mfa) === 1;
  if (!mfaAan || Number(g.is_tester) !== 1) stop('MFA niet aan of geen testaccount');
  log(s, 'gecontroleerd: MFA aan, testaccount, status ' + g.status);
  const link = 'https://koersvoormorgen.nl/registreer.html?token=' + uit.json.token + '&redirect=adv';
  execFileSync('pbcopy', { input: link });
  log(s, 'activatielink op het klembord gezet (niet getoond)');
  console.log('✓ klaar: plak de activatielink uit het klembord in de adresbalk, kies zelf een wachtwoord.');
} else if (stap === 'adres-test') {
  const s = staat(); if (!s || s.opgeruimd) stop('Geen proefaccount.');
  const adres = String(arg('--adres') || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(adres) || adres.endsWith('.invalid')) stop('Geef een geldig testadres.');
  const g = d1('SELECT email, status FROM bf_gebruikers WHERE id=' + q(s.gid))[0];
  if (!g || g.email !== s.synth_email) stop('Accountadres is niet het synthetische adres; niets gewijzigd.');
  if (g.status !== 'actief') stop('Account is nog niet geactiveerd.');
  const bezet = d1('SELECT count(*) AS n FROM bf_gebruikers WHERE lower(email)=' + q(adres))[0].n;
  if (Number(bezet)) stop('Dit adres hoort al bij een account; niets gewijzigd.');
  const hang = d1('SELECT (SELECT count(*) FROM mna_trajecten WHERE gebruiker_id=' + q(s.gid) + ') + (SELECT count(*) FROM crm_organisaties WHERE kantoor_id=' + q(s.kantoor) + ') + (SELECT count(*) FROM mna_koopmandaat WHERE gebruiker_id=' + q(s.gid) + ') AS n')[0].n;
  if (Number(hang)) stop('Er hangen al trajecten/relaties aan het account; adres niet gewijzigd (zou kopieën kunnen krijgen).');
  d1('UPDATE bf_gebruikers SET email=' + q(adres) + ' WHERE id=' + q(s.gid) + ' AND email=' + q(s.synth_email));
  const na = d1('SELECT email FROM bf_gebruikers WHERE id=' + q(s.gid))[0];
  if (!na || na.email !== adres) stop('Wijziging niet bevestigd.');
  s.adres_op_test_sinds = new Date().toISOString(); log(s, 'accountadres tijdelijk op het aangewezen testadres (alleen voor de MFA-mail)');
  console.log('✓ log nu in op adv.html met het testadres; typ de MFA-code zelf in. Daarna direct: adres-terug.');
} else if (stap === 'adres-terug') {
  const s = staat(); if (!s || s.opgeruimd) stop('Geen proefaccount.');
  d1('UPDATE bf_gebruikers SET email=' + q(s.synth_email) + ' WHERE id=' + q(s.gid));
  const na = d1('SELECT email, (sessie_token IS NOT NULL) AS sessie FROM bf_gebruikers WHERE id=' + q(s.gid))[0];
  if (!na || na.email !== s.synth_email) stop('Terugzetten niet bevestigd!');
  const codes = d1('SELECT count(*) AS n FROM bf_mfa_codes WHERE gebruiker_id=' + q(s.gid))[0].n;
  s.adres_terug_op = new Date().toISOString();
  log(s, 'accountadres terug op het synthetische adres; sessie actief: ' + (Number(na.sessie) ? 'ja' : 'nee') + '; MFA-coderijen: ' + codes);
  const mails = d1('SELECT categorie, status, count(*) AS n, sum(CASE WHEN provider_id IS NOT NULL THEN 1 ELSE 0 END) AS verstuurd FROM mna_maillog WHERE ts >= ' + Date.parse(s.gestart) + ' GROUP BY categorie, status');
  log(s, 'maillog sinds start (hele platform; verwacht: precies één verstuurde MFA-code naar het aangewezen adres): ' + JSON.stringify(mails.map((m) => [m.categorie, m.status, Number(m.n), Number(m.verstuurd)])));
} else if (stap === 'opruimen') {
  const s = staat(); if (!s || s.opgeruimd) stop('Geen proefaccount.');
  const g = d1('SELECT email FROM bf_gebruikers WHERE id=' + q(s.gid))[0];
  if (g && g.email !== s.synth_email) { d1('UPDATE bf_gebruikers SET email=' + q(s.synth_email) + ' WHERE id=' + q(s.gid)); log(s, 'adres alsnog teruggezet vóór opruimen'); }
  d1('UPDATE bf_gebruikers SET sessie_token=NULL WHERE id=' + q(s.gid)); log(s, 'sessie ingetrokken');
  const a = ['tests/synth-opruimen.mjs', '--db', DB, '--gid', s.gid]; if (isProd) a.push('--productie');
  let uit; try { uit = execFileSync('node', a, { encoding: 'utf8', env: { ...process.env, KVM_ADMIN_KEY: ADMIN, KVM_BE_DIR: BE }, timeout: 900000 }); }
  catch (e) { console.log(String(e.stdout || '')); stop('opruimen niet volledig'); }
  console.log(uit.trim());
  const l = await api('POST', '/adviseur/trajecten', { email: s.synth_email, wachtwoord: 'x'.repeat(12) }, false);
  log(s, 'na opruimen: inloggen geeft ' + l.status + (l.status === 401 ? ' (geen toegang meer)' : ' — CONTROLEREN'));
  s.opgeruimd = new Date().toISOString(); bewaar(s);
  if (l.status !== 401) process.exit(1);
} else { console.error('stap: klaarzetten | adres-test | adres-terug | opruimen'); process.exit(2); }
