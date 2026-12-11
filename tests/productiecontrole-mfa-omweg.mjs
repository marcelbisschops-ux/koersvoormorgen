// Productiecontrole P0 MFA-OMWEG-1211 (release 11-12-2026, GO Marcel): sluit /gebruikers/login de MFA-omweg en werkt de
// reguliere authenticatie nog? Synthetisch account (TEST SYNTH, .invalid, is_tester), MFA blijft aan (niet versoepeld), geen
// daadwerkelijke communicatie (.invalid wordt door de server niet verstuurd; maillog wordt gecontroleerd). Drukt geen
// tokens, wachtwoorden of codes af. Ruimt volledig op via tests/synth-opruimen.mjs en controleert dat de toegang weg is.
//   KVM_ADMIN_KEY="$(security find-generic-password -s kantoorinzicht-production-admin-key -w 2>/dev/null)" \
//   node tests/productiecontrole-mfa-omweg.mjs --productie        (zonder --productie: staging)
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
const PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev', STAG = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const isProd = process.argv.includes('--productie');
const WORKER = isProd ? PROD : STAG, D1 = isProd ? 'kantoorinzicht' : 'kantoorinzicht-staging';
const ADMIN = process.env.KVM_ADMIN_KEY || process.env.ADMIN_KEY || '';
if (!ADMIN) { console.error('Geen beheersleutel in de omgeving.'); process.exit(2); }
const BE = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend');
const stamp = Date.now(), email = 'synth-mfa-pc-' + stamp + '@e2e-test.koersvoormorgen.invalid';
const WW = 'Synth!' + randomBytes(12).toString('hex');
let fouten = 0, gid = null;
const check = (naam, ok, info) => { if (!ok) fouten++; console.log((ok ? '  ✓ ' : '  ✗ ') + naam + (info ? ' — ' + info : '')); };
async function api(method, pad, { body, admin } = {}) {
  const o = { method, headers: {} }; if (admin) o.headers['x-admin-key'] = ADMIN;
  if (body !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  try { const r = await fetch(WORKER + pad, o); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, json: j }; }
  catch (e) { return { status: 0, json: null }; }
}
function d1(sql) {
  const a = ['wrangler', 'd1', 'execute', D1, '--remote', '--json', '--command', sql]; if (!isProd) a.push('--env=staging');
  const p = JSON.parse(execFileSync('npx', a, { cwd: BE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 })); return (p[0] && p[0].results) || [];
}
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
console.log('Productiecontrole MFA-omweg op ' + (isProd ? 'PRODUCTIE' : 'staging'));
try {
  const u = await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam: 'TEST SYNTH MFA Controle', bedrijf: 'TEST SYNTH MFA Controle BV', email, is_tester: true } });
  gid = u.json && u.json.id; check('synthetisch testaccount aangemaakt', u.status === 200 && !!gid, 'status ' + u.status);
  // mail_verzonden is bij een overgeslagen .invalid-adres ook true (BEVINDING MAILVERZONDEN-INVALID-1211); bewijs komt uit mna_maillog hieronder.
  if (!gid) throw new Error('geen account');
  const a = await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  check('account geactiveerd', a.status === 200, 'status ' + a.status);
  const g = d1('SELECT mfa, is_tester FROM bf_gebruikers WHERE id=' + q(gid))[0] || {};
  check('MFA staat aan en account is testaccount (niets versoepeld)', Number(g.mfa) === 1 && Number(g.is_tester) === 1, 'mfa=' + g.mfa + ' is_tester=' + g.is_tester);
  d1('UPDATE bf_gebruikers SET sessie_token=NULL WHERE id=' + q(gid)); // activatie gaf een (ongebruikte) sessie; schoon beginnen
  // 1. De omweg: juiste wachtwoord via /gebruikers/login mag géén sessie meer geven
  const lg = await api('POST', '/gebruikers/login', { body: { email, wachtwoord: WW } });
  check('omweg gesloten: /gebruikers/login met juist wachtwoord → 403', lg.status === 403, 'status ' + lg.status);
  check('omweg gesloten: geen sessietoken in het antwoord', !(lg.json && lg.json.sessie_token));
  check('omweg gesloten: antwoord verwijst naar MFA (mfa_required)', !!(lg.json && lg.json.mfa_required));
  const s1 = d1('SELECT sessie_token IS NOT NULL AS heeft FROM bf_gebruikers WHERE id=' + q(gid))[0] || {};
  check('omweg gesloten: geen sessie opgeslagen in de database', Number(s1.heeft) === 0);
  // 2. Reguliere authenticatie blijft werken
  const fout = await api('POST', '/gebruikers/login', { body: { email, wachtwoord: WW + 'x' } });
  check('verkeerd wachtwoord blijft 401', fout.status === 401, 'status ' + fout.status);
  const reg = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  const mfaStap = !!(reg.json && (reg.json.mfa_vereist || reg.json.mfa_token || reg.json.mfa_required));
  check('reguliere inlogroute vraagt de MFA-code (tweede stap actief)', reg.status === 200 && mfaStap, 'status ' + reg.status);
  check('reguliere inlogroute geeft zonder code geen sessie', !(reg.json && reg.json.sessie_token));
  const regFout = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW + 'x' } });
  check('reguliere inlogroute weigert verkeerd wachtwoord', regFout.status === 401 || regFout.status === 403, 'status ' + regFout.status);
  const s2 = d1('SELECT sessie_token IS NOT NULL AS heeft FROM bf_gebruikers WHERE id=' + q(gid))[0] || {};
  check('na beide routes nog steeds geen sessie in de database', Number(s2.heeft) === 0);
  // 3. Geen daadwerkelijke communicatie: geen maillogregel met provider-id sinds de start voor dit (testmodus/overgeslagen) adres
  const ml = d1('SELECT status, COUNT(*) AS n, SUM(CASE WHEN provider_id IS NOT NULL THEN 1 ELSE 0 END) AS verstuurd FROM mna_maillog WHERE ts >= ' + stamp + " AND ontvanger_masker LIKE '%invalid%' GROUP BY status");
  check('geen daadwerkelijke verzending naar het testadres', ml.every((r) => Number(r.verstuurd) === 0), JSON.stringify(ml.map((r) => [r.status, Number(r.n)])));
  if (isProd) check('productie: uitnodiging en MFA-code zichtbaar als overgeslagen (testadres), niet verstuurd', ml.some((r) => r.status === 'overgeslagen') && ml.every((r) => r.status === 'overgeslagen'), JSON.stringify(ml.map((r) => [r.status, Number(r.n)])));
} catch (e) { check('controle doorlopen zonder onverwachte fout', false, String(e.message).slice(0, 200)); }
finally {
  if (gid) {
    try {
      const o = execFileSync('node', ['tests/synth-opruimen.mjs', '--db', D1, ...(isProd ? ['--productie'] : []), '--gid', String(gid)], { encoding: 'utf8', env: { ...process.env, KVM_ADMIN_KEY: ADMIN, KVM_BE_DIR: BE }, timeout: 600000 });
      check('opruimen volledig', /opruiming volledig/.test(o), o.trim().split('\n').pop());
    } catch (e) { check('opruimen volledig', false, String((e.stdout || e.message || '')).trim().split('\n').pop()); }
    const na = await api('POST', '/gebruikers/login', { body: { email, wachtwoord: WW } });
    check('toegang weg na opruimen', na.status === 401, 'status ' + na.status);
  }
}
console.log(fouten ? '✗ ' + fouten + ' controle(s) gefaald' : '✓ alle controles groen');
process.exit(fouten ? 1 : 0);
