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

let kantoorId, eig, lid, orgId;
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
  if (orgId) { for (const t of ['crm_activiteiten', 'crm_contactpersonen', 'crm_opportunities']) d1('DELETE FROM ' + t + " WHERE organisatie_id='" + orgId + "'"); d1("DELETE FROM crm_organisaties WHERE id='" + orgId + "'"); }
  for (const g of [eig, lid]) if (g && g.id) await api('POST', '/gebruikers/deactiveer/' + g.id, { adminKey: ADMIN });
  if (kantoorId) { d1("DELETE FROM kantoor_modules WHERE kantoor_id='" + kantoorId + "'"); d1("DELETE FROM kantoren WHERE id='" + kantoorId + "'"); }
  if (orgId) { const rest = d1("SELECT COUNT(*) AS n FROM crm_organisaties WHERE id='" + orgId + "'"); check('testrelatie opgeruimd (D1-telling)', rest[0] && rest[0].n === 0); }
  samenvatting();
}
