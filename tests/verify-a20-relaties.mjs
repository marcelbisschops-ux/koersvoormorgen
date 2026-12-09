// A20-REL runtimeverificatie (04-12-2026): centraal relatiebeheer tegen STAGING. Volledig fictief kantoor met
// eigenaar en lid, .invalid-adressen (geen verzending), ruimt zichzelf op. Productie wordt nooit geraakt.
// Gebruik: (set -a; . tests/.env.staging.local; set +a; node tests/verify-a20-relaties.mjs)
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, d1 } from './lib.mjs';

if (!/kantoorinzicht-staging/.test(WORKER)) { console.log('Alleen tegen staging. WORKER=' + WORKER); process.exit(1); }
const ADMIN = leesAdminKey();
if (!ADMIN) { console.log('Geen staging-admin-key.'); process.exit(1); }

const stamp = Date.now();
const WW = 'FictiefTest!A20REL_' + stamp;
const H = (t) => ({ headers: { 'x-gebruiker-token': t } });
const ids = (r) => (Array.isArray(r.json) ? r.json : []).map((o) => o.id);

async function nieuw(naam, extra) {
  const email = 'a20-' + naam.toLowerCase() + '-' + stamp + '@e2e-test.koersvoormorgen.invalid';
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: Object.assign({ naam: 'DAILY_QA A20 ' + naam, bedrijf: 'DAILY_QA A20 Kantoor', email }, extra || {}) });
  if (!u.json || !u.json.token) throw new Error('uitnodigen ' + naam + ': HTTP ' + u.status + ' ' + JSON.stringify(u.json || {}).slice(0, 160));
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  return { id: u.json.id, token: l.json && l.json.sessie_token };
}

let kantoorId, eig, lid, orgId, org2Id;
try {
  kop('SETUP · fictief kantoor met eigenaar en lid, CRM-module aan');
  eig = await nieuw('Eigenaar');
  kantoorId = 'K' + eig.id;
  lid = await nieuw('Lid', { kantoor_id: kantoorId });
  check('eigenaar en lid ingelogd', !!eig.token && !!lid.token);
  const m = await api('POST', '/mna/admin/kantoren/' + kantoorId + '/module', { adminKey: ADMIN, body: { module_id: 'crm', enabled: true } });
  check('module crm aan', m.json && m.json.ok === true);

  kop('INVOER · lid voert relatie in → lid is relatieverantwoordelijke');
  const r1 = await api('POST', '/gebruikers/crm/organisaties/resolve', { ...H(lid.token), body: { naam: 'DAILY_QA A20 Relatie BV', kvk_nummer: '9' + String(stamp).slice(-7), plaats: 'Venlo' } });
  orgId = r1.json && r1.json.organisatie && r1.json.organisatie.id;
  check('relatie aangemaakt met lid als verantwoordelijke', r1.status === 200 && r1.json.organisatie.verantwoordelijke_id === lid.id, JSON.stringify(r1.json).slice(0, 200));
  const dub = await api('POST', '/gebruikers/crm/organisaties/resolve', { ...H(eig.token), body: { naam: 'Andere naam', kvk_nummer: r1.json.organisatie.kvk_nummer } });
  check('eigenaar voert zelfde KvK in → bestaande relatie, geen duplicaat', dub.json && dub.json.match_type === 'kvk' && dub.json.organisatie.id === orgId);

  kop('TOEWIJZEN · alleen de kantooreigenaar');
  const mw = await api('GET', '/gebruikers/crm/medewerkers', H(lid.token));
  check('lid: medewerkerslijst zonder toewijsrecht', mw.status === 200 && mw.json.mag_toewijzen === false && mw.json.medewerkers.length === 2);
  check('lid kan niet toewijzen (403)', (await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/toewijzen', { ...H(lid.token), body: { verantwoordelijke_id: eig.id } })).status === 403);
  const t1 = await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/toewijzen', { ...H(eig.token), body: { verantwoordelijke_id: null } });
  check('eigenaar zet relatie op niet toegewezen', t1.status === 200 && t1.json.verantwoordelijke_id === null);
  check('niet-toegewezen relatie zichtbaar in het kantoor', ids(await api('GET', '/gebruikers/crm/organisaties?toewijzing=niet_toegewezen', H(eig.token))).includes(orgId));
  const t2 = await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/toewijzen', { ...H(eig.token), body: { verantwoordelijke_id: eig.id } });
  check('eigenaar draagt relatie over aan zichzelf', t2.status === 200 && /Eigenaar/.test(t2.json.verantwoordelijke_naam || ''));

  kop('PLAATS · wijzigen in regulier relatiebeheer (CRM-PLAATS-1012)');
  const PL = (tok, body) => api('POST', '/gebruikers/crm/organisaties/' + orgId + '/gegevens', { ...H(tok), body });
  const p1 = await PL(lid.token, { plaats: '  Roermond ', plaats_oud: 'Venlo' });
  check('lid wijzigt plaats Venlo → Roermond (getrimd)', p1.status === 200 && p1.json.plaats === 'Roermond' && p1.json.gewijzigd === true, JSON.stringify(p1.json));
  const p2 = await PL(eig.token, { plaats: 'Weert', plaats_oud: 'Venlo' });
  check('verouderde oude waarde → 409 met actuele plaats, niets overschreven', p2.status === 409 && p2.json.code === 'VERSIE_CONFLICT' && p2.json.actueel.plaats === 'Roermond');
  check('lege of ongeldige plaats geweigerd (400)', (await PL(eig.token, { plaats: '  ', plaats_oud: 'Roermond' })).status === 400
    && (await PL(eig.token, { plaats: 'a<b', plaats_oud: 'Roermond' })).status === 400 && (await PL(eig.token, { plaats: 'x'.repeat(81), plaats_oud: 'Roermond' })).status === 400
    && (await PL(eig.token, { plaats: 'Weert' })).status === 400);
  const [r1p, r2p] = await Promise.all([PL(eig.token, { plaats: 'Weert', plaats_oud: 'Roermond' }), PL(lid.token, { plaats: 'Echt', plaats_oud: 'Roermond' })]);
  const winnaar = r1p.status === 200 ? 'Weert' : r2p.status === 200 ? 'Echt' : null;
  check('gelijktijdig wijzigen: precies één wint, de ander 409', [r1p.status, r2p.status].sort().join(',') === '200,409' && !!winnaar, r1p.status + '/' + r2p.status);
  const dp = await api('GET', '/gebruikers/crm/organisaties/' + orgId, H(eig.token));
  check('dossier toont winnende plaats; historie bevat precies twee plaatswijzigingen', dp.status === 200 && dp.json.organisatie.plaats === winnaar
    && dp.json.activiteiten.filter((x) => x.type === 'gegevenswijziging' && /^Plaats: /.test(x.tekst)).length === 2);
  check('zelfde plaats opnieuw: ok zonder wijziging', (await PL(eig.token, { plaats: winnaar, plaats_oud: winnaar })).json.gewijzigd === false);
  const r2o = await api('POST', '/gebruikers/crm/organisaties/resolve', { ...H(eig.token), body: { naam: 'DAILY_QA A20 Relatie Twee BV', kvk_nummer: '8' + String(stamp).slice(-7), plaats: 'Venlo' } });
  org2Id = r2o.json && r2o.json.organisatie && r2o.json.organisatie.id;
  d1("UPDATE bf_gebruikers SET crm_toegang='eigen' WHERE id='" + lid.id + "'");
  const p403 = await api('POST', '/gebruikers/crm/organisaties/' + org2Id + '/gegevens', { ...H(lid.token), body: { plaats: 'Weert', plaats_oud: 'Venlo' } });
  d1("UPDATE bf_gebruikers SET crm_toegang='team' WHERE id='" + lid.id + "'");
  check("crm_toegang 'eigen' op andermans relatie → 403", p403.status === 403);
  check('onbekende relatie → 404', (await api('POST', '/gebruikers/crm/organisaties/onbekend123/gegevens', { ...H(eig.token), body: { plaats: 'X', plaats_oud: '' } })).status === 404);

  kop('AFVOEREN · archiveren, vindbaar, reactiveren');
  const s1 = await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/status', { ...H(lid.token), body: { status: 'gearchiveerd', reden: 'DAILY_QA test' } });
  check('lid archiveert (team-toegang)', s1.status === 200 && s1.json.status === 'gearchiveerd' && !!s1.json.status_datum);
  check('gearchiveerd niet in standaardlijst, wel via filter', !ids(await api('GET', '/gebruikers/crm/organisaties', H(eig.token))).includes(orgId) && ids(await api('GET', '/gebruikers/crm/organisaties?status=gearchiveerd', H(eig.token))).includes(orgId));
  const det = await api('GET', '/gebruikers/crm/organisaties/' + orgId, H(eig.token));
  check('historie bevat toewijzing en statuswijziging', det.status === 200 && det.json.activiteiten.filter((a) => a.type === 'statuswijziging').length >= 3);
  check('actieve relatie niet direct definitief te verwijderen', (await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/status', { ...H(eig.token), body: { status: 'actief' } })).status === 200
    && (await api('POST', '/gebruikers/crm/organisaties/' + orgId + '/verwijderen', { ...H(eig.token), body: {} })).status === 409);
} finally {
  kop('OPRUIMEN (alleen zelf aangemaakte testgegevens)');
  for (const o of [orgId, org2Id]) if (o) { for (const t of ['crm_activiteiten', 'crm_contactpersonen', 'crm_opportunities']) d1('DELETE FROM ' + t + " WHERE organisatie_id='" + o + "'"); d1("DELETE FROM crm_organisaties WHERE id='" + o + "'"); }
  for (const g of [eig, lid]) if (g && g.id) await api('POST', '/gebruikers/deactiveer/' + g.id, { adminKey: ADMIN });
  if (kantoorId) { d1("DELETE FROM kantoor_modules WHERE kantoor_id='" + kantoorId + "'"); d1("DELETE FROM kantoren WHERE id='" + kantoorId + "'"); }
  if (orgId) { const rest = d1("SELECT COUNT(*) AS n FROM crm_organisaties WHERE id IN ('" + orgId + "','" + (org2Id || '') + "')"); check('testrelaties opgeruimd (D1-telling)', rest[0] && rest[0].n === 0); }
  samenvatting();
}
