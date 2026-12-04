// A20-MED runtimeverificatie (04-12-2026): medewerkersbeheer door de kantooreigenaar tegen STAGING. Volledig fictief kantoor,
// .invalid-adressen (geen verzending), ruimt zichzelf op. Productie wordt nooit geraakt.
// Gebruik: (set -a; . tests/.env.staging.local; set +a; node tests/verify-a20-medewerkers.mjs)
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, d1 } from './lib.mjs';

if (!/kantoorinzicht-staging/.test(WORKER)) { console.log('Alleen tegen staging. WORKER=' + WORKER); process.exit(1); }
const ADMIN = leesAdminKey();
if (!ADMIN) { console.log('Geen staging-admin-key.'); process.exit(1); }

const stamp = Date.now();
const WW = 'FictiefTest!A20MED_' + stamp;
const H = (t) => ({ headers: { 'x-gebruiker-token': t } });
const mail = (n) => 'a20med-' + n + '-' + stamp + '@e2e-test.koersvoormorgen.invalid';

async function nieuw(naam, extra) {
  const email = mail(naam.toLowerCase());
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: Object.assign({ naam: 'DAILY_QA A20MED ' + naam, bedrijf: 'DAILY_QA A20MED Kantoor', email }, extra || {}) });
  if (!u.json || !u.json.token) throw new Error('uitnodigen ' + naam + ': HTTP ' + u.status);
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  return { id: u.json.id, email, token: l.json && l.json.sessie_token };
}

let kantoorId, eig, lid, uitgenodigd, orgId;
try {
  kop('SETUP · fictief kantoor met eigenaar en vertrekkend lid, CRM-module aan');
  eig = await nieuw('Eigenaar');
  kantoorId = 'K' + eig.id;
  lid = await nieuw('Vertrekker', { kantoor_id: kantoorId });
  check('eigenaar en lid ingelogd', !!eig.token && !!lid.token);
  await api('POST', '/mna/admin/kantoren/' + kantoorId + '/module', { adminKey: ADMIN, body: { module_id: 'crm', enabled: true } });
  const r1 = await api('POST', '/gebruikers/crm/organisaties/resolve', { ...H(lid.token), body: { naam: 'DAILY_QA A20MED Relatie BV', plaats: 'Venlo' } });
  orgId = r1.json && r1.json.organisatie && r1.json.organisatie.id;
  check('vertrekker heeft een eigen relatie', !!orgId && r1.json.organisatie.verantwoordelijke_id === lid.id);

  kop('TOEGANG');
  check('lid krijgt geen medewerkersbeheer (403)', (await api('GET', '/mna/kantoor/medewerkers', H(lid.token))).status === 403);
  const lijst = await api('GET', '/mna/kantoor/medewerkers', H(eig.token));
  const v = lijst.json && (lijst.json.medewerkers || []).find((m) => m.id === lid.id);
  check('eigenaar ziet beide medewerkers met werk', lijst.status === 200 && lijst.json.medewerkers.length === 2 && v && v.werk.relaties === 1, JSON.stringify(lijst.json || {}).slice(0, 200));
  check('geen wachtwoord-, sessie- of uitnodigingsvelden', !/ww_hash|sessie_token|invite_token/.test(JSON.stringify(lijst.json)));

  kop('UITNODIGEN EN WIJZIGEN');
  const u = await api('POST', '/mna/kantoor/medewerkers/uitnodigen', { ...H(eig.token), body: { naam: 'DAILY_QA A20MED Nieuw', email: mail('nieuw'), relatietoegang: 'eigen' } });
  uitgenodigd = u.json && u.json.medewerker && u.json.medewerker.id;
  check('eigenaar nodigt collega uit in eigen kantoor', u.status === 200 && u.json.medewerker.status === 'uitgenodigd' && u.json.medewerker.relatietoegang === 'eigen');
  check('bestaand e-mailadres → 409', (await api('POST', '/mna/kantoor/medewerkers/uitnodigen', { ...H(eig.token), body: { naam: 'Dubbel', email: lid.email } })).status === 409);
  const w = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(eig.token), body: { relatietoegang: 'beheer' } });
  check('eigenaar wijzigt relatietoegang', w.status === 200 && w.json.medewerker.relatietoegang === 'beheer');
  check('laatste eigenaar kan geen lid worden (409)', (await api('POST', '/mna/kantoor/medewerkers/' + eig.id + '/wijzig', { ...H(eig.token), body: { rol: 'lid' } })).status === 409);

  kop('DEACTIVEREN MET OVERDRACHT');
  const d0 = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/deactiveer', { ...H(eig.token), body: {} });
  check('zonder ontvanger → 409 OVERDRACHT_NODIG', d0.status === 409 && d0.json.code === 'OVERDRACHT_NODIG');
  const d = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/deactiveer', { ...H(eig.token), body: { overdragen_aan: eig.id } });
  check('deactiveren met overdracht aan eigenaar', d.status === 200 && d.json.medewerker.status === 'inactief' && d.json.overgedragen.relaties === 1);
  check('sessie van de vertrekker werkt niet meer', (await api('GET', '/gebruikers/crm/organisaties', H(lid.token))).status === 401);
  const det = await api('GET', '/gebruikers/crm/organisaties/' + orgId, H(eig.token));
  check('relatie staat op naam van de eigenaar, overdracht in de historie', det.status === 200 && det.json.organisatie && det.json.organisatie.verantwoordelijke_id === eig.id && (det.json.activiteiten || []).some((a) => /Overgedragen van/.test(a.tekst || '')), JSON.stringify({ s: det.status, v: det.json && det.json.organisatie && det.json.organisatie.verantwoordelijke_id === eig.id, act: ((det.json && det.json.activiteiten) || []).map((a) => a.type + ':' + String(a.tekst || '').slice(0, 60)) }));
  const h = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/heractiveer', { ...H(eig.token), body: {} });
  check('heractiveren', h.status === 200 && h.json.medewerker.status === 'actief');
} finally {
  kop('OPRUIMEN (alleen zelf aangemaakte testgegevens)');
  if (orgId) { for (const t of ['crm_activiteiten', 'crm_contactpersonen', 'crm_opportunities']) d1('DELETE FROM ' + t + " WHERE organisatie_id='" + orgId + "'"); d1("DELETE FROM crm_organisaties WHERE id='" + orgId + "'"); }
  for (const g of [eig, lid]) if (g && g.id) await api('POST', '/gebruikers/deactiveer/' + g.id, { adminKey: ADMIN });
  if (uitgenodigd) d1("UPDATE bf_gebruikers SET status='inactief', invite_token=NULL WHERE id='" + uitgenodigd + "' AND email LIKE 'a20med-%@e2e-test.koersvoormorgen.invalid'");
  if (kantoorId) { d1("DELETE FROM kantoor_module_audit WHERE kantoor_id='" + kantoorId + "'"); d1("DELETE FROM kantoor_modules WHERE kantoor_id='" + kantoorId + "'"); d1("DELETE FROM kantoren WHERE id='" + kantoorId + "'"); }
  if (orgId) { const rest = d1("SELECT COUNT(*) AS n FROM crm_organisaties WHERE id='" + orgId + "'"); check('testrelatie opgeruimd (D1-telling)', rest[0] && rest[0].n === 0); }
  samenvatting();
}
