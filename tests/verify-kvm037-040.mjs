// KVM-037 en KVM-040 (16-12-2026): runtimeproef op STAGING met een fictief kantoor en dossier; .invalid-adressen, geen AI, ruimt op.
// Gebruik: (set -a; . tests/.env.staging.local; set +a; WORKER_URL=<staging> node tests/verify-kvm037-040.mjs)
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, d1, ruimTrajectOp, accepteerPlatformvoorwaarden } from './lib.mjs';
if (!/kantoorinzicht-staging/.test(WORKER)) { console.log('Alleen tegen staging.'); process.exit(1); }
const ADMIN = leesAdminKey(); if (!ADMIN) { console.log('Geen staging-admin-key.'); process.exit(1); }
const stamp = Date.now(), WW = 'FictiefTest!K040_' + stamp, H = (t) => ({ headers: { 'x-gebruiker-token': t } });
const mail = (n) => 'k040-' + n + '-' + stamp + '@e2e-test.koersvoormorgen.invalid';
async function nieuw(naam, extra) {
  const email = mail(naam.toLowerCase());
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: Object.assign({ naam: 'DAILY_QA K040 ' + naam, bedrijf: 'DAILY_QA K040 Kantoor', email }, extra || {}) });
  if (!u.json || !u.json.token) throw new Error('uitnodigen ' + naam + ': HTTP ' + u.status);
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  return { id: u.json.id, email, token: l.json && l.json.sessie_token };
}
let eig, lid, kantoorId, T;
try {
  kop('KVM-040 · recht op de kantoorfinanciën');
  eig = await nieuw('Eigenaar'); kantoorId = 'K' + eig.id; lid = await nieuw('Collega', { kantoor_id: kantoorId });
  const pc = (t) => api('GET', '/mna/partnercockpit', H(t)), zet = (f, t) => api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(t || eig.token), body: { financien: f } });
  const cfg = (t) => api('POST', '/mna/partnercockpit/instellingen', { ...H(t), body: { betaaltermijn_dagen: 30, rev: 0 } });
  check('eigenaar: cockpit 200 met wijzigrecht', await pc(eig.token).then((r) => r.status === 200 && r.json.mag_wijzigen === true));
  check('collega standaard: 403 op cockpit', (await pc(lid.token)).status === 403);
  check('collega kent zichzelf geen recht toe (403)', (await zet('mutatie', lid.token)).status === 403);
  const on = await zet('alles'); check('onbekende waarde geweigerd (400)', on.status === 400, on.status);
  check('eigenaar geeft inzage', await zet('inzage').then((r) => r.status === 200 && r.json.medewerker.financien === 'inzage'));
  check('inzage: cockpit 200 zonder wijzigrecht', await pc(lid.token).then((r) => r.status === 200 && r.json.mag_wijzigen === false));
  const w = await cfg(lid.token); check('inzage: wijzigen geweigerd (403 ALLEEN_INZAGE)', w.status === 403 && w.json.code === 'ALLEEN_INZAGE', w.status);
  check('inzage: koppeling met pakket blijft dicht (403)', (await api('GET', '/mna/koppeling', H(lid.token))).status === 403);
  await zet('mutatie'); const wm = await cfg(lid.token); check('mutatie: rechtencontrole gepasseerd', wm.status !== 403 && wm.status < 500, wm.status);
  await zet('geen'); check('recht ingetrokken: direct weer 403', (await pc(lid.token)).status === 403);

  kop('KVM-037 · analyses alleen voor de adviseur');
  T = (await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'DAILY_QA K037 B.V.', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v@synth.invalid' } })).json;
  const V = T.verkoper_inlogcode || T.code, B = { headers: { 'x-tussen-key': T.tussen_code } };
  await accepteerPlatformvoorwaarden([V, T.tussen_code, T.koper_code].filter(Boolean));
  const fin = (c, h) => api('GET', '/mna/financieel?code=' + c, h || {});
  check('begeleider: financiële analyse 200', (await fin(T.tussen_code, B)).status === 200);
  const fv = await fin(V); check('verkoper: 403 PROFESSIONEEL_GEBRUIK', fv.status === 403 && fv.json.code === 'PROFESSIONEEL_GEBRUIK', fv.status);
  const wk = await api('GET', '/mna/financieel/werkkapitaal?code=' + V); check('verkoper: werkkapitaal alleen aanlevering', wk.status === 200 && !('target' in wk.json.werkkapitaal) && !('analyse' in wk.json.werkkapitaal), wk.status);
  for (const f of [{ faseId: 'financieel', faseTitel: 'Financieel' }, { faseTitel: 'Financieel' }]) check('verkoper: financiële AI-analyse 403', (await api('POST', '/mna/analyse/fase/genereer', { body: { code: V, ...f } })).status === 403);
  const rap = await api('POST', '/mna/waardering/rapport', { ...B, body: { code: T.tussen_code, rapport_tekst: '<p>Fictief rapport</p>', cijfers_json: { ev: 1 } } });
  check('begeleider bewaart waarderingsrapport', rap.status === 200, rap.status);
  const lv = await api('GET', '/mna/versies/' + V), lb = await api('GET', '/mna/versies/' + T.tussen_code);
  check('rapport wel bij begeleider, niet bij verkoper', /waarderingsrapport/.test(JSON.stringify(lb.json)) && lv.status === 200 && !/waarderingsrapport|"ev"/.test(JSON.stringify(lv.json)));
} finally {
  kop('OPRUIMEN');
  if (T && T.code) { const r = await ruimTrajectOp(T.code, ADMIN); check('testdossier verwijderd', !!(r && r.ok)); }
  for (const g of [eig, lid]) if (g && g.id) await api('POST', '/gebruikers/deactiveer/' + g.id, { adminKey: ADMIN });
  if (kantoorId) for (const t of ['kantoor_module_audit', 'kantoor_modules']) d1('DELETE FROM ' + t + " WHERE kantoor_id='" + kantoorId + "'");
  if (kantoorId) d1("DELETE FROM kantoren WHERE id='" + kantoorId + "'");
  samenvatting();
}
