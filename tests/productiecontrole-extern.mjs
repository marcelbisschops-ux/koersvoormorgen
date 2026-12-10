// Productiecontrole met tijdelijke synthetische externe identiteiten (besluit Marcel 10-12-2026, punt 1:
// GO voor één synthetische externe adviseur + één synthetische poolspecialist in productie).
// Dekt: N-114 (poolroutes beheerdersmuur), N-6 (vrijgeven/intrekken/koper-categorieën muur),
// N-207 (gebruiker met traject niet verwijderbaar), N-184 (adviseursnotitie behoudt voorgesprekrij,
// API-niveau via dezelfde aanroep als adv.html), N-102 (geen traject-id/codes in beheerderslijsten),
// N-136 (geroyeerde poolspecialist verliest tokentoegang).
//
// Voorwaarden (besluit): uitsluitend synthetische gegevens (.invalid, naam 'TEST SYNTH'); testaccount-
// vlag is_tester (bestaande geïsoleerde testvoorziening: fee-events test_boeking, niet factureerbaar);
// MFA ONGEWIJZIGD (er wordt niet ingelogd via de sessieroute, alleen wachtwoordroutes die al bestonden);
// geen e-mail (.invalid wordt door de mailroute overgeslagen); geen Signhost; volledige registratie in
// tests/rapporten; na afloop uitsluitend de eigen synthetische rijen verwijderen en verifiëren dat de
// accounts/tokens geen toegang meer geven.
//
//   KVM_ADMIN_KEY="$(security find-generic-password -s kantoorinzicht-production-admin-key -w 2>/dev/null)" \
//   WORKER_URL=https://kantoorinzicht.marcel-bisschops.workers.dev node tests/productiecontrole-extern.mjs --productie
import './maskeer-geheimen.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const STAG = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const isProd = process.argv.includes('--productie');
// --alleen-p1 (11-12-2026, R-P1-DAGWERK-1211): alleen setup + de begeleider-voorwaardencontrole + opruimen. Accepteert in
// de setup NIET alle codes vooraf, anders zou de controle het verkoperakkoord meetellen en de herstelde poort niet raken.
const alleenP1 = process.argv.includes('--alleen-p1');
const WORKER = (process.env.WORKER_URL || (isProd ? PROD : STAG)).replace(/\/$/, '');
if (isProd !== (WORKER === PROD)) { console.error('Weigert: --productie hoort exact bij de productie-worker.'); process.exit(2); }
const ADMIN = registreerGeheim(process.env.KVM_ADMIN_KEY || process.env.ADMIN_KEY || '');
if (!ADMIN) { console.error('Geen beheersleutel in de omgeving.'); process.exit(2); }
const D1 = isProd ? 'kantoorinzicht' : 'kantoorinzicht-staging';
const BE_DIR = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-a20med-be/backend');

const stamp = Date.now();
const PREFIX = 'TEST SYNTH PC3 ' + stamp;
const DOM = '@e2e-test.koersvoormorgen.invalid';
const WW = registreerGeheim('Synth!' + randomBytes(12).toString('hex'));
const log = []; const res = []; let fouten = 0;
const reg = (actie, detail) => { log.push({ t: new Date().toISOString(), actie, ...(detail || {}) }); };
function check(naam, ok, info) { res.push({ naam, ok: !!ok, info: info || '' }); if (!ok) fouten++; console.log((ok ? '  ✓ ' : '  ✗ ') + naam + (info ? ' — ' + info : '')); }

async function api(method, pad, { body, headers, admin } = {}) {
  const opts = { method, headers: { ...(headers || {}) } };
  if (admin) opts.headers['x-admin-key'] = ADMIN;
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let r; try { r = await fetch(WORKER + pad, opts); } catch (e) { return { status: 0, json: null, text: String(e.message) }; }
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) {}
  return { status: r.status, json, text };
}
function d1(sql) {
  const out = execFileSync('npx', ['wrangler', 'd1', 'execute', D1, '--remote', '--json', '--command', sql],
    { cwd: BE_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
  const p = JSON.parse(out); return (p[0] && p[0].results) || [];
}
const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
const weg = (r) => r.status === 401 || r.status === 403;
const T = (k) => ({ 'x-tussen-key': k });

const state = { gid: null, kantoorId: null, traject: null, specId: null, docId: null, poolToken: null, archiefId: null };

async function setup() {
  const email = 'synth-pc3-' + stamp + DOM;
  const uit = await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam: PREFIX + ' Adviseur', bedrijf: PREFIX + ' Advies', email, is_tester: true } });
  if (!uit.json || !uit.json.ok) throw new Error('uitnodigen: ' + uit.status + ' ' + uit.text.slice(0, 200));
  state.gid = uit.json.id; state.email = email;
  reg('account aangemaakt (is_tester, .invalid, MFA ongewijzigd)', { gebruiker_id: state.gid });
  const act = await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
  if (act.status !== 200) throw new Error('activeer: ' + act.status);
  const vw = await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW, gv_akkoord: true, testvoorwaarden_akkoord: true, testvoorwaarden_versie: '1.3' } });
  if (vw.status !== 200) throw new Error('voorwaarden: ' + vw.status + ' ' + vw.text.slice(0, 200));
  reg('gebruiks- en testvoorwaarden geaccepteerd (synthetisch account)');
  const vk = await api('POST', '/gebruikers/verkoop/' + state.gid, { admin: true, body: { traject_limiet: 2, modules: { traject: true, contracten: true, qa: true, export: true } } });
  if (vk.status !== 200) throw new Error('modules: ' + vk.status);
  const g = d1('SELECT kantoor_id, mfa, is_tester FROM bf_gebruikers WHERE id=' + q(state.gid))[0] || {};
  state.kantoorId = g.kantoor_id || null;
  check('setup · account is testaccount en MFA staat aan (niet versoepeld)', Number(g.is_tester) === 1 && Number(g.mfa) === 1, 'is_tester=' + g.is_tester + ' mfa=' + g.mfa);
  const voor = await api('GET', '/mna/admin/lijst', { admin: true });
  const refsVoor = new Set((Array.isArray(voor.json) ? voor.json : []).filter((t) => t.extern_ref).map((t) => t.extern_ref));
  const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: {
    kantoor_naam: PREFIX + ' Verkoop B.V.', contact_naam: 'Synth Verkoper', contact_email: 'v-pc3-' + stamp + DOM,
    koper_naam: 'Synth Koper', koper_contact: 'Synth', koper_email: 'k-pc3-' + stamp + DOM, traject_type: 'Verkoop', sector: 'mkb', opdrachtgever_rol: 'verkoper' } } });
  if (!c.json || !c.json.code) throw new Error('adviseur/create: ' + c.status + ' ' + c.text.slice(0, 200));
  state.traject = { code: c.json.code, v: c.json.verkoper_inlogcode || c.json.code, koper: c.json.koper_code, tussen: registreerGeheim(c.json.tussen_code) };
  registreerGeheim(state.traject.koper);
  reg('synthetisch extern traject aangemaakt', { traject: state.traject.code });
  if (!alleenP1) for (const code of [state.traject.v, state.traject.tussen, state.traject.koper]) {
    await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });
  }
  const fees = d1('SELECT fee_type, test_boeking, gefactureerd_op FROM platform_fee_events WHERE traject_id=' + q(state.traject.code));
  reg('fee-events bij aanmaak', { aantal: fees.length, alle_test: fees.every((f) => Number(f.test_boeking) === 1) });
  check('setup · niets gefactureerd (fee-events worden bij het opruimen verwijderd)', fees.every((f) => !f.gefactureerd_op), fees.length + ' event(s): ' + fees.map((f) => f.fee_type + '/test=' + f.test_boeking).join(', '));
  if (fees.some((f) => Number(f.test_boeking) !== 1)) reg('BEVINDING: trajectfee van een testaccount staat niet als test_boeking gemarkeerd (zie MASTER)');
  const na = await api('GET', '/mna/admin/lijst', { admin: true });
  const nieuw = (Array.isArray(na.json) ? na.json : []).filter((t) => t.extern_ref && !refsVoor.has(t.extern_ref));
  state.externRef = nieuw.length === 1 ? nieuw[0].extern_ref : null;
  return na;
}

async function n102(lijst) {
  const tekst = JSON.stringify(lijst.json || '');
  const tr = state.traject;
  check('N-102 · beheerderslijst bevat geen traject-id, verkoper-, koper- of begeleidercode van het externe traject',
    ![tr.code, tr.v, tr.koper, tr.tussen].some((c) => c && tekst.includes(c)));
  if (isProd) check('N-102 · extern traject in beheerderslijst alleen als afgeschermde regel met verwijzing', !!state.externRef);
  const gl = await api('GET', '/gebruikers/lijst', { admin: true });
  check('N-102 · gebruikerslijst bevat geen trajectcodes', ![tr.code, tr.v, tr.koper, tr.tussen].some((c) => c && JSON.stringify(gl.json || '').includes(c)));
  const adm = await api('GET', '/mna/admin/gesprekken/' + tr.code, { admin: true });
  check('N-102 · beheersleutel ziet bij het externe traject alleen een afgeschermde lege lijst', adm.status === 200 && adm.json && adm.json.inhoud_afgeschermd === true && Array.isArray(adm.json.gesprekken) && adm.json.gesprekken.length === 0, 'status ' + adm.status);
  const admPost = await api('POST', '/mna/admin/gesprekken/' + tr.code, { admin: true, body: { datum: '2026-12-10', verslag: 'synth' } });
  check('N-102 · beheersleutel kan op het externe traject niets schrijven', weg(admPost), 'status ' + admPost.status);
}

async function n6() {
  const tr = state.traject;
  const vr = await api('POST', '/mna/admin/vrijgeven/' + tr.code + '?force=1', { admin: true });
  const ik = await api('POST', '/mna/admin/intrekken/' + tr.code, { admin: true });
  const kc = await api('POST', '/mna/koper-categorieen/' + tr.code, { admin: true, body: { categorieen: ['financieel'] } });
  check('N-6 · vrijgeven met beheersleutel geweigerd', weg(vr), 'status ' + vr.status);
  check('N-6 · intrekken met beheersleutel geweigerd', weg(ik), 'status ' + ik.status);
  check('N-6 · koper-categorieën met beheersleutel geweigerd', weg(kc), 'status ' + kc.status);
  const rij = d1('SELECT koper_categorieen FROM mna_trajecten WHERE id=' + q(tr.code))[0] || {};
  check('N-6 · geen effect op de gegevens (koper_categorieen ongewijzigd leeg)', rij.koper_categorieen == null || rij.koper_categorieen === '', String(rij.koper_categorieen));
  const kcB = await api('POST', '/mna/koper-categorieen/' + tr.code, { headers: T(tr.tussen), body: { categorieen: [] } });
  check('N-6 · eigen begeleider mag wel (positieve controle)', kcB.status === 200, 'status ' + kcB.status);
}

async function n184() {
  const tr = state.traject;
  await api('POST', '/mna/save', { body: { code: tr.tussen, fase_id: 'voorgesprek', data_json: { motief: { label: 'Motief', value: 'Opvolging' } }, checklist_json: { item1: true }, notitie: 'Begeleidernotitie synth' } });
  const zelfdeAlsAdv = (tekst, basis) => api('POST', '/mna/save', { body: { code: tr.tussen, fase_id: 'voorgesprek', data_json: { adv_notitie: { label: 'Adviseur notitie', value: tekst } }, basis: { adv_notitie: basis }, checklist_json: {}, basis_checklist: '{}', notitie: '', basis_notitie: '' } });
  const s1 = await zelfdeAlsAdv('Eerste synth notitie', '');
  const rij = d1("SELECT data_json, checklist_json, notitie FROM mna_data WHERE traject_id=" + q(tr.code) + " AND fase_id='voorgesprek' AND entiteit_id IS NULL")[0] || {};
  let dj = {}; try { dj = JSON.parse(rij.data_json || '{}'); } catch (e) {}
  check('N-184 · notitie opgeslagen (zelfde aanroep als adv.html)', s1.status === 200 && dj.adv_notitie && dj.adv_notitie.value === 'Eerste synth notitie', 'status ' + s1.status);
  check('N-184 · overige velden, checklist en notitie blijven behouden', dj.motief && dj.motief.value === 'Opvolging' && /item1/.test(rij.checklist_json || '') && rij.notitie === 'Begeleidernotitie synth');
  await zelfdeAlsAdv('Elders gewijzigd', 'Eerste synth notitie');
  const s3 = await zelfdeAlsAdv('Mijn tweede versie', 'Eerste synth notitie');
  const rij2 = d1("SELECT data_json FROM mna_data WHERE traject_id=" + q(tr.code) + " AND fase_id='voorgesprek' AND entiteit_id IS NULL")[0] || {};
  check('N-184 · gelijktijdige wijziging geeft conflict, niets overschreven', s3.status === 409 && /Elders gewijzigd/.test(rij2.data_json || ''), 'status ' + s3.status);
}

async function n114en136() {
  const tr = state.traject;
  const sp = await api('POST', '/mna/admin/pool/specialisten', { admin: true, body: { naam: PREFIX + ' Specialist', kantoor: PREFIX + ' Juridisch', hoedanigheid: 'advocaat', email: 'sp-pc3-' + stamp + DOM, tarief_bedrag: 0, sectoren: [], notitie: 'Synthetisch, productiecontrole 10-12-2026' } });
  if (!sp.json || !sp.json.id) throw new Error('poolspecialist: ' + sp.status + ' ' + sp.text.slice(0, 200));
  state.specId = sp.json.id; reg('synthetische poolspecialist aangemaakt', { specialist_id: state.specId });
  await api('POST', '/mna/tos/activeer/' + tr.code, { headers: T(tr.tussen) });
  const doc = await api('POST', '/mna/tos/document', { headers: T(tr.tussen), body: { profile: 'MOU' } });
  state.docId = doc.json && doc.json.document_id;
  if (!state.docId) throw new Error('tos-document: ' + doc.status + ' ' + doc.text.slice(0, 200));
  // N-114: beheersleutel op poolroutes van het externe traject
  const plA = await api('GET', '/mna/pool/opdrachten/' + tr.code, { admin: true });
  const pcA = await api('POST', '/mna/pool/opdracht', { admin: true, body: { code: tr.code, domein: 'LEGAL', specialist_id: state.specId, documenten: [state.docId] } });
  check('N-114 · opdrachtenlijst extern traject met beheersleutel geweigerd', weg(plA), 'status ' + plA.status);
  check('N-114 · opdracht aanmaken op extern traject met beheersleutel geweigerd', weg(pcA), 'status ' + pcA.status);
  const nA = d1('SELECT count(*) AS n FROM pool_opdrachten WHERE traject_id=' + q(tr.code))[0].n;
  check('N-114 · geen opdracht ontstaan door de beheerderspoging', Number(nA) === 0, 'n=' + nA);
  // Positief: eigen begeleider maakt de opdracht
  let pc = await api('POST', '/mna/pool/opdracht', { headers: T(tr.tussen), body: { domein: 'LEGAL', specialist_id: state.specId, documenten: [state.docId], deadline_dagen: 5, instructie: 'Synthetische controle' } });
  if (pc.status === 409 && pc.json && pc.json.bevestiging_vereist) pc = await api('POST', '/mna/pool/opdracht', { headers: T(tr.tussen), body: { domein: 'LEGAL', specialist_id: state.specId, documenten: [state.docId], deadline_dagen: 5, instructie: 'Synthetische controle', conflict_bevestigd: true } });
  const link = pc.json && pc.json.specialist_link;
  state.poolToken = link ? registreerGeheim(String(link).replace('x-pool-key: ', '')) : null;
  check('N-114 · eigen begeleider maakt wel een opdracht (positieve controle)', pc.status === 200 && !!state.poolToken, 'status ' + pc.status);
  const P = { 'x-pool-key': state.poolToken };
  const g1 = await api('GET', '/mna/pool/opdracht', { headers: P });
  check('N-136 · actieve specialist heeft toegang (positieve controle)', g1.status === 200, 'status ' + g1.status);
  const roy = await api('POST', '/mna/admin/pool/specialisten', { admin: true, body: { id: state.specId, status: 'geroyeerd' } });
  reg('synthetische poolspecialist geroyeerd', { status: roy.status });
  const g2 = await api('GET', '/mna/pool/opdracht', { headers: P });
  const d2 = await api('GET', '/mna/pool/dossier', { headers: P });
  const a2 = await api('POST', '/mna/pool/opdracht/aftekenen', { headers: P, body: { oordeel: 'akkoord', toelichting: 'synth' } });
  check('N-136 · na royement: opdracht 403', g2.status === 403, 'status ' + g2.status);
  check('N-136 · na royement: dossier 403', d2.status === 403, 'status ' + d2.status);
  check('N-136 · na royement: aftekenen 403', a2.status === 403, 'status ' + a2.status);
  const st = d1('SELECT status FROM pool_opdrachten WHERE traject_id=' + q(tr.code))[0] || {};
  let nr = 0; try { nr = Number((d1('SELECT count(*) AS n FROM pool_reviews WHERE opdracht_id IN (SELECT id FROM pool_opdrachten WHERE traject_id=' + q(tr.code) + ')')[0] || {}).n || 0); } catch (e) { nr = /no such table/i.test(String(e.stderr || e.message)) ? 0 : -1; }
  check('N-136 · geen aftekening geschreven (opdracht niet afgetekend, geen review)', st.status !== 'afgetekend' && nr === 0, 'status ' + st.status + ', reviews ' + nr);
}

async function n207() {
  const del = await api('POST', '/gebruikers/verwijder/' + state.gid, { admin: true, body: {} });
  const nog = d1('SELECT count(*) AS n FROM bf_gebruikers WHERE id=' + q(state.gid))[0].n;
  check('N-207 · gebruiker met traject niet verwijderbaar (409) en blijft bestaan', del.status === 409 && Number(nog) === 1, 'status ' + del.status + ', aantallen ' + JSON.stringify(del.json && (del.json.trajecten ?? del.json.aantallen ?? '')));
}

async function opruimen() {
  console.log('\nOpruimen (uitsluitend eigen synthetische gegevens)');
  const tr = state.traject;
  if (tr && state.externRef) {
    const d = await api('POST', '/admin/delete/mna-extern/' + state.externRef, { admin: true });
    reg('extern testtraject verwijderd via bestaande route (categorie test)', { status: d.status, categorie: d.json && d.json.categorie });
    check('opruimen · extern testtraject verwijderd', d.status === 200, 'status ' + d.status);
  } else if (tr && !isProd) {
    const { ruimTestTrajectOp } = await import('./lib.mjs');
    await ruimTestTrajectOp(tr.code, tr.tussen);
    reg('staging: testtraject via staging-testopruimroute verwijderd (verwijzing ontbreekt, zie bevinding D1-parameterlimiet)');
  } else if (tr) check('opruimen · extern testtraject verwijderd', false, 'geen verwijzing gevonden; handmatig opruimen nodig');
  if (tr) {
    const arch = d1('SELECT id FROM mna_trajecten_archief WHERE id=' + q(tr.code) + " AND kantoor_naam LIKE 'TEST SYNTH PC3 %'");
    if (arch.length) { d1('DELETE FROM mna_trajecten_archief WHERE id=' + q(tr.code) + " AND kantoor_naam LIKE 'TEST SYNTH PC3 %'"); reg('archiefregel synthetisch traject verwijderd'); }
  }
  if (state.specId) { d1('DELETE FROM pool_specialisten WHERE id=' + q(state.specId) + " AND naam LIKE 'TEST SYNTH PC3 %'"); reg('synthetische poolspecialist verwijderd'); }
  if (state.gid) {
    const v = await api('POST', '/gebruikers/verwijder/' + state.gid, { admin: true, body: {} });
    reg('synthetisch account verwijderd', { status: v.status });
    if (state.kantoorId) {
      const leeg = 'EXISTS (SELECT 1 FROM kantoren WHERE id=' + q(state.kantoorId) + ' AND created_at >= ' + (stamp - 60000) + ') AND NOT EXISTS (SELECT 1 FROM bf_gebruikers WHERE kantoor_id=' + q(state.kantoorId) + ')';
      for (const t of ['kantoor_module_audit', 'kantoor_modules', 'kantoor_facturatie']) d1('DELETE FROM ' + t + ' WHERE kantoor_id=' + q(state.kantoorId) + ' AND ' + leeg);
      d1('DELETE FROM kantoren WHERE id=' + q(state.kantoorId) + ' AND created_at >= ' + (stamp - 60000) + ' AND NOT EXISTS (SELECT 1 FROM bf_gebruikers WHERE kantoor_id=' + q(state.kantoorId) + ')');
      reg('kantoor-van-één van het synthetische account verwijderd');
    }
    d1('DELETE FROM tester_voorwaarden_akkoord WHERE gebruiker_id=' + q(state.gid));
  }
  // Verificatie: niets van ons over, en geen toegang meer
  const rest = {
    gebruiker: state.gid ? d1('SELECT count(*) AS n FROM bf_gebruikers WHERE id=' + q(state.gid))[0].n : 0,
    traject: tr ? d1('SELECT count(*) AS n FROM mna_trajecten WHERE id=' + q(tr.code))[0].n : 0,
    fee: tr ? d1('SELECT count(*) AS n FROM platform_fee_events WHERE traject_id=' + q(tr.code))[0].n : 0,
    pool: tr ? d1('SELECT count(*) AS n FROM pool_opdrachten WHERE traject_id=' + q(tr.code))[0].n : 0,
    specialist: state.specId ? d1('SELECT count(*) AS n FROM pool_specialisten WHERE id=' + q(state.specId))[0].n : 0,
    kantoor: state.kantoorId ? d1('SELECT count(*) AS n FROM kantoren WHERE id=' + q(state.kantoorId))[0].n : 0,
  };
  check('opruimen · geen synthetische rijen meer (account, traject, fee, pool, specialist, kantoor)', Object.values(rest).every((n) => Number(n) === 0), JSON.stringify(rest));
  if (state.email) {
    const l = await api('POST', '/adviseur/trajecten', { body: { email: state.email, wachtwoord: WW } });
    const c = await api('POST', '/adviseur/create', { body: { email: state.email, wachtwoord: WW, traject: { kantoor_naam: PREFIX + ' X', traject_type: 'Verkoop', sector: 'mkb' } } });
    check('opruimen · synthetisch account heeft geen toegang meer (login en wachtwoordroute)', l.status === 401 && (c.status === 401 || c.status === 403), 'login ' + l.status + ', create ' + c.status);
  }
  if (tr) {
    const b = await api('GET', '/mna/traject/' + tr.code, { headers: T(tr.tussen) });
    check('opruimen · begeleidercode van het testtraject geeft geen toegang meer', b.status === 401 || b.status === 404, 'status ' + b.status);
  }
  if (state.poolToken) {
    const p = await api('GET', '/mna/pool/opdracht', { headers: { 'x-pool-key': state.poolToken } });
    check('opruimen · pooltoken geeft geen toegang meer', p.status === 403, 'status ' + p.status);
  }
}

// P1 dagelijks werk (BE f1c5e92): de begeleider gebruikt het traject-ID als verwijzing in het pad met de eigen sleutel in
// x-tussen-key; de voorwaardenpoort toetst dan het eigen (tussenpersoon)akkoord, niet dat van de verkoper. Alleen
// leesroute (communicatielog), geen mail of mutatie buiten het akkoord van de synthetische begeleider zelf.
async function p1Begeleider() {
  const tr = state.traject, pad = '/mna/communicatielog/' + encodeURIComponent(tr.code);
  const a = await api('GET', pad, { headers: T(tr.tussen) });
  check('p1 · zonder enig akkoord: begeleider geweigerd door de voorwaardenpoort', a.status === 403 && a.json && a.json.error === 'voorwaarden_niet_geaccepteerd', 'status ' + a.status);
  const acc = await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: tr.tussen } });
  check('p1 · begeleider accepteert eigen voorwaarden (alleen tussenpersoon)', acc.status === 200 && acc.json && acc.json.ok, 'status ' + acc.status);
  const b = await api('GET', pad, { headers: T(tr.tussen) });
  check('p1 · traject-ID in pad + eigen sleutel, verkoper nog niet geaccepteerd: toegelaten', b.status === 200, 'status ' + b.status + (b.json && b.json.error ? ' ' + b.json.error : ''));
  const c = await api('GET', pad, { headers: T('ZZ' + randomBytes(4).toString('hex').toUpperCase()) });
  check('p1 · verkeerde sleutel: niet toegelaten', c.status !== 200, 'status ' + c.status);
  const d = await api('GET', pad, {});
  check('p1 · zonder sleutel: verkoperrol, zonder verkoperakkoord geweigerd', d.status === 403, 'status ' + d.status);
  reg('p1 begeleider-voorwaardencontrole uitgevoerd (alleen leesroute communicatielog)');
}

console.log('Productiecontrole externe identiteiten — ' + (isProd ? 'PRODUCTIE' : 'staging') + ' (' + PREFIX + ')');
try {
  const lijst = await setup();
  if (alleenP1) await p1Begeleider(); else {
  await n102(lijst);
  await n6();
  await n184();
  await n114en136();
  await n207();
  }
} catch (e) {
  check('uitvoering zonder onverwachte fout', false, String(e.message || e).slice(0, 300));
} finally {
  try { await opruimen(); } catch (e) { check('opruimen zonder fout', false, String(e.message || e).slice(0, 300)); }
}
const ok = res.filter((r) => r.ok).length;
console.log('\nResultaat: ' + ok + '/' + res.length + (fouten ? ' — ' + fouten + ' gefaald' : ' — alles groen'));
mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true });
const pad = new URL('./rapporten/productiecontrole-extern-' + (isProd ? 'productie' : 'staging') + '-' + stamp + '.json', import.meta.url);
writeFileSync(pad, JSON.stringify({ worker: WORKER, prefix: PREFIX, resultaten: res, registratie: log }, null, 2));
console.log('Bewijs: ' + pad.pathname);
process.exit(fouten ? 1 : 0);
