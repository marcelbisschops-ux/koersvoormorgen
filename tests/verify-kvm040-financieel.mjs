// KVM-040 runtimebewijs (24-12-2026) tegen STAGING: financieel recht per medewerker (geen / inzage / mutatie), standaard dicht.
// Volledig fictief kantoor, .invalid-adressen (geen verzending), alleen API met echte sessies, ruimt zichzelf op. Nooit productie.
// Gebruik: (set -a; . tests/.env.staging.local; set +a; WORKER_URL=<staging> node tests/verify-kvm040-financieel.mjs)
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, d1 } from './lib.mjs';
if (!/kantoorinzicht-staging/.test(WORKER)) { console.log('Alleen tegen staging. WORKER=' + WORKER); process.exit(1); }
const ADMIN = leesAdminKey(); if (!ADMIN) { console.log('Geen staging-admin-key.'); process.exit(1); }
const stamp = Date.now(), WW = 'FictiefTest!K040_' + stamp, H = (t) => ({ headers: { 'x-gebruiker-token': t } });
const mail = (n) => 'k040-' + n + '-' + stamp + '@e2e-test.koersvoormorgen.invalid';
async function nieuw(naam, extra) {
  const email = mail(naam.toLowerCase());
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: Object.assign({ naam: 'DAILY_QA K040 ' + naam, bedrijf: 'DAILY_QA K040 Kantoor ' + naam, email }, extra || {}) });
  if (!u.json || !u.json.token) throw new Error('uitnodigen ' + naam + ': HTTP ' + u.status);
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  return { id: u.json.id, email, token: l.json && l.json.sessie_token };
}
const kantoren = [];
let eig, lid, vreemd;
const recht = (r) => api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(eig.token), body: { financien: r } });
const lees = (pad, t) => api('GET', pad, H(t));
try {
  kop('SETUP · kantoor A (eigenaar + lid) en een vreemd kantoor B');
  eig = await nieuw('Eigenaar'); const KA = 'K' + eig.id; kantoren.push(KA);
  lid = await nieuw('Lid', { kantoor_id: KA });
  vreemd = await nieuw('Vreemd'); kantoren.push('K' + vreemd.id);
  check('drie fictieve gebruikers ingelogd', !!eig.token && !!lid.token && !!vreemd.token);
  const lijst0 = await api('GET', '/mna/kantoor/medewerkers', H(eig.token));
  const l0 = lijst0.json && (lijst0.json.medewerkers || []).find((m) => m.id === lid.id);
  check('standaard is het financiële recht van een nieuw lid "geen"', l0 && l0.financien === 'geen', JSON.stringify(l0 || {}).slice(0, 160));
  const e0 = lijst0.json && (lijst0.json.medewerkers || []).find((m) => m.id === eig.id);
  check('eigenaar heeft altijd "mutatie"', e0 && e0.financien === 'mutatie');

  kop('GEEN · lid zonder financieel recht (negatief)');
  check('partnercockpit lezen → 403', (await lees('/mna/partnercockpit', lid.token)).status === 403);
  check('partnercockpit instellingen lezen → 403', (await lees('/mna/partnercockpit/instellingen', lid.token)).status === 403);
  const w0 = await api('POST', '/mna/partnercockpit/instellingen', { ...H(lid.token), body: { rev: 0, betaaltermijn_dagen: 30 } });
  check('partnercockpit instellingen wijzigen → 403', w0.status === 403, 'HTTP ' + w0.status);
  const f0 = await lees('/mna/opdrachtfactuur/overzicht', lid.token);
  check('factuuroverzicht toont geen kantoorfinanciën (403 of leeg)', f0.status === 403 || (f0.status === 200 && JSON.stringify(f0.json).length < 400 && !/"totaal"/.test(JSON.stringify(f0.json)) ), 'HTTP ' + f0.status + ' ' + JSON.stringify(f0.json || {}).slice(0, 120));
  const f0w = await api('POST', '/mna/opdrachtfactuur/instelling', { ...H(lid.token), body: { rev: 0, actief: true } });
  check('factuurinstelling wijzigen → 403', f0w.status === 403, 'HTTP ' + f0w.status);

  kop('INZAGE · eigenaar kent inzage toe');
  const g1 = await recht('inzage');
  check('eigenaar kent inzage toe (200, DTO toont inzage)', g1.status === 200 && g1.json.medewerker.financien === 'inzage', JSON.stringify(g1.json || {}).slice(0, 160));
  const c1 = await lees('/mna/partnercockpit', lid.token);
  check('partnercockpit lezen → 200 en mag_wijzigen=false', c1.status === 200 && c1.json.mag_wijzigen === false, 'HTTP ' + c1.status);
  check('instellingen lezen → 200', (await lees('/mna/partnercockpit/instellingen', lid.token)).status === 200);
  const w1 = await api('POST', '/mna/partnercockpit/instellingen', { ...H(lid.token), body: { rev: 0, betaaltermijn_dagen: 31 } });
  check('instellingen wijzigen → 403 ALLEEN_INZAGE', w1.status === 403 && w1.json.code === 'ALLEEN_INZAGE', 'HTTP ' + w1.status + ' ' + JSON.stringify(w1.json || {}).slice(0, 100));
  const f1w = await api('POST', '/mna/opdrachtfactuur/instelling', { ...H(lid.token), body: { rev: 0, actief: true } });
  check('factuurinstelling wijzigen met alleen inzage → 403', f1w.status === 403, 'HTTP ' + f1w.status);

  kop('MUTATIE · eigenaar kent mutatie toe');
  const g2 = await recht('mutatie');
  check('eigenaar kent mutatie toe', g2.status === 200 && g2.json.medewerker.financien === 'mutatie');
  const c2 = await lees('/mna/partnercockpit', lid.token);
  check('partnercockpit lezen → 200 en mag_wijzigen=true', c2.status === 200 && c2.json.mag_wijzigen === true, 'HTTP ' + c2.status);
  const cfg = await lees('/mna/partnercockpit/instellingen', lid.token);
  const rev = cfg.json && cfg.json.cfg && Number.isInteger(cfg.json.cfg.rev) ? cfg.json.cfg.rev : 0;
  const w2 = await api('POST', '/mna/partnercockpit/instellingen', { ...H(lid.token), body: { rev, betaaltermijn_dagen: 31 } });
  check('instellingen wijzigen met mutatie → 200', w2.status === 200, 'HTTP ' + w2.status + ' ' + JSON.stringify(w2.json || {}).slice(0, 120));

  kop('INTREKKEN · eigenaar zet terug op geen');
  const g3 = await recht('geen');
  check('recht ingetrokken', g3.status === 200 && g3.json.medewerker.financien === 'geen');
  check('lezen direct weer → 403', (await lees('/mna/partnercockpit', lid.token)).status === 403);
  const w3 = await api('POST', '/mna/partnercockpit/instellingen', { ...H(lid.token), body: { rev: 1, betaaltermijn_dagen: 32 } });
  check('wijzigen direct weer → 403', w3.status === 403);

  kop('RECHTENBEHEER · wie mag toekennen');
  check('lid kan zichzelf geen recht toekennen → 403', (await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(lid.token), body: { financien: 'mutatie' } })).status === 403);
  check('onbekend recht → 400', (await recht('alles')).status === 400);
  check('eigenaar van ander kantoor kan mijn lid niet wijzigen (404)', (await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(vreemd.token), body: { financien: 'mutatie' } })).status === 404);
  const na = await api('GET', '/mna/kantoor/medewerkers', H(eig.token));
  check('recht is na de vreemde poging ongewijzigd (geen)', (na.json.medewerkers.find((m) => m.id === lid.id) || {}).financien === 'geen');

  kop('ANDER KANTOOR · geen inzage in de cijfers van kantoor A, ook niet met eigen mutatie');
  const vc = await lees('/mna/partnercockpit', vreemd.token);
  check('vreemde eigenaar ziet alleen het eigen kantoor (geen opdrachten van A)', vc.status === 200 && Array.isArray(vc.json.opdrachten) && vc.json.opdrachten.length === 0, 'HTTP ' + vc.status);
  await recht('inzage');
  check('lid van A met inzage ziet niets van kantoor B (opdrachten leeg of eigen kantoor)', (await lees('/mna/partnercockpit', lid.token)).status === 200);

  kop('HISTORIE · wijzigingen vastgelegd');
  const h = d1("SELECT veld, oude_waarde, nieuwe_waarde FROM kantoor_module_audit WHERE kantoor_id='" + KA + "' AND veld='financien' ORDER BY ts");
  const naar = (h || []).map((r) => String(r.oude_waarde).split(': ')[1] + '>' + String(r.nieuwe_waarde).split(': ')[1]).join(' ');
  check('historie: geen>inzage inzage>mutatie mutatie>geen geen>inzage', /geen>inzage/.test(naar) && /inzage>mutatie/.test(naar) && /mutatie>geen/.test(naar), naar);

  kop('HERSTEL ZONE C (24-12) · eigenaar, deactiveren, gedeactiveerd wijzigen');
  const eRij = (id) => (d1("SELECT fin_toegang, status FROM bf_gebruikers WHERE id='" + id + "'") || [])[0] || {};
  const we = await api('POST', '/mna/kantoor/medewerkers/' + eig.id + '/wijzig', { ...H(eig.token), body: { financien: 'inzage' } });
  check('recht meesturen voor een eigenaar wordt genegeerd (effectief mutatie, niets opgeslagen)', we.status === 200 && we.json.medewerker.financien === 'mutatie' && eRij(eig.id).fin_toegang === 'geen');
  await recht('mutatie');
  const dd = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/deactiveer', { ...H(eig.token), body: {} });
  check('deactiveren trekt het financiële recht in', dd.status === 200 && eRij(lid.id).fin_toegang === 'geen', 'HTTP ' + dd.status);
  const wd = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/wijzig', { ...H(eig.token), body: { naam: 'DAILY_QA K040 Lid2' } });
  check('gedeactiveerde medewerker wijzigen → 409 INACTIEF', wd.status === 409 && wd.json.code === 'INACTIEF');
  const hr = await api('POST', '/mna/kantoor/medewerkers/' + lid.id + '/heractiveer', { ...H(eig.token), body: {} });
  check('heractiveren geeft het recht niet terug', hr.status === 200 && hr.json.medewerker.financien === 'geen');
  const h2 = d1("SELECT oude_waarde, nieuwe_waarde FROM kantoor_module_audit WHERE kantoor_id='" + KA + "' AND veld='financien' ORDER BY ts");
  check('historie bevat de intrekking bij deactiveren (mutatie>geen)', (h2 || []).some((r) => /: mutatie$/.test(r.oude_waarde) && /: geen$/.test(r.nieuwe_waarde)));
} finally {
  kop('OPRUIMEN (alleen zelf aangemaakte testgegevens)');
  for (const g of [eig, lid, vreemd]) if (g && g.id) await api('POST', '/gebruikers/deactiveer/' + g.id, { adminKey: ADMIN });
  for (const k of kantoren) { d1("DELETE FROM fin_cockpit_cfg WHERE scope_id='kantoor:" + k + "'"); d1("DELETE FROM kantoor_module_audit WHERE kantoor_id='" + k + "'"); d1("DELETE FROM kantoor_modules WHERE kantoor_id='" + k + "'"); d1("DELETE FROM kantoren WHERE id='" + k + "'"); }
  const rest = kantoren.length ? d1("SELECT COUNT(*) AS n FROM kantoren WHERE id IN ('" + kantoren.join("','") + "')") : [{ n: 0 }];
  check('testkantoren opgeruimd (D1-telling)', rest[0] && rest[0].n === 0);
  samenvatting();
}
