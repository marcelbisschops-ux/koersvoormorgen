// Productiecontrole deel 2 (10-12-2026): punten heropend 30-11 die deel 1 niet dekt. Zelfde waarborgen als
// productiecontrole-synth.mjs: één strikt geïsoleerd fictief dossier via de beheersleutel, alle adressen .invalid,
// geen gebruikers/kantoren aanmaken, geen fee-routes, geen Signhost, geen uitnodigingen; ruimt in finally alleen het
// eigen dossier op. De dossiernaam begint met TEST: een Q&A-vraag geeft (werkregel 65) één interne melding aan Marcel.
// Controles: N-146 (geen stil overschrijven), N-197 (voorgesprek onzichtbaar voor verkoper), N-132 (Q&A-afzender uit de
// rol, niet uit het verzoek), N-128 (groepstotaal na verwijderen entiteit).
// Gebruik: node tests/productiecontrole-synth2.mjs --staging | --productie   (sleutel uit KVM_ADMIN_KEY, nooit getoond)
import fs from 'node:fs';
import { eindoordeel } from './productiecontrole-eind.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs'; // N-166
const PROD = process.argv.includes('--productie');
// --alleen=N-168,N-128: alleen die controles (geen herhaling van al bewezen controles, werkregel 43).
const ALLEEN = ((process.argv.find((a) => a.startsWith('--alleen=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const doe = (id) => !ALLEEN.length || ALLEEN.includes(id);
const W = PROD ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
let ADMIN = process.env.KVM_ADMIN_KEY || '';
if (!ADMIN && !PROD) { try { ADMIN = (fs.readFileSync(new URL('./.env.staging.local', import.meta.url), 'utf8').match(/^ADMIN_KEY=(.*)$/m) || [])[1] || ''; } catch (e) {} }
if (!ADMIN) { console.log('Geen beheersleutel in KVM_ADMIN_KEY; gestopt.'); process.exit(2); }
registreerGeheim(ADMIN);
const BEWIJS = { omgeving: PROD ? 'productie' : 'staging', deel: 2, gestart: new Date().toISOString(), controles: [], opruiming: null };
const api = async (m, pad, { body, headers = {} } = {}) => {
  const r = await fetch(W + pad, { method: m, headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(120000) });
  const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, json: j, tekst: t };
};
const controle = (id, wat, ok, bewijs) => { BEWIJS.controles.push({ id, wat, resultaat: ok ? 'PASS' : 'FAIL', bewijs }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' · ' + wat + ' · ' + bewijs); };
const ts = Date.now(), MAIL = (r) => r + '-' + ts + '@synth-controle.invalid';
const veld = (v) => ({ value: v, label: 'x' });
let T = null;
try {
  const c = await api('POST', '/mna/create', { headers: { 'x-admin-key': ADMIN }, body: { kantoor_naam: 'TEST Synth Productiecontrole2 ' + ts + ' BV', sector: 'accountancy', traject_type: 'Verkoop', contact_naam: 'Synth Verkoper', contact_email: MAIL('v'), koper_naam: 'Synth Koper', koper_email: MAIL('k'), opdrachtgever_rol: 'verkoper' } });
  if (c.status !== 200 || !c.json.ok) throw new Error('aanmaken mislukt: ' + c.status);
  T = { id: c.json.code, v: c.json.verkoper_inlogcode || c.json.code, k: c.json.koper_code, b: c.json.tussen_code };
  console.log('Fictief dossier aangemaakt (codes niet getoond).');
  for (const code of [T.v, T.k, T.b]) { const a = await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } }); if (a.status !== 200) throw new Error('voorwaarden ' + a.status); }
  const H = { 'x-tussen-key': T.b };
  const rij = async (fase, ent) => { const t = await api('GET', '/mna/traject/' + encodeURIComponent(T.b), { headers: H }); return ((t.json && t.json.data) || []).find((x) => x.fase_id === fase && (ent ? x.entiteit_id === ent : !x.entiteit_id)) || null; };

  if (doe('N-146')) {
  // N-146: twee partijen met hetzelfde (verouderde) scherm; tweede wijziging van hetzelfde veld → 409, niets overschreven.
  const leeg = { items: { 0: false }, redflags: { 0: false } };
  let s = await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'financieel', data_json: { omzet3: veld('1000000') }, checklist_json: leeg, notitie: '', basis: {} } });
  if (s.status !== 200) throw new Error('startstand ' + s.status);
  const scherm = await rij('financieel');
  const basis = { basis: { omzet3: '1000000' }, basis_checklist: scherm.checklist_json, basis_notitie: scherm.notitie || '' };
  const sA = await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'financieel', data_json: { omzet3: veld('1000000') }, checklist_json: leeg, notitie: 'Notitie verkoper', ...basis } });
  // Tweede scherm (zelfde verouderde basis); Financieel is voorbehouden aan de verkoper, dus beide schermen op de verkoperscode.
  const sB = await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'financieel', data_json: { omzet3: veld('1000000') }, checklist_json: leeg, notitie: 'Notitie tweede scherm', ...basis } });
  const na146 = await rij('financieel');
  controle('N-146', 'twee partijen/schermen overschrijven elkaars invoer niet stil (409, eerste wijziging blijft)', sA.status === 200 && sB.status === 409 && sB.json.code === 'VELD_CONFLICT' && na146.notitie === 'Notitie verkoper', 'A ' + sA.status + ', B ' + sB.status + ' ' + (sB.json.code || '') + ', notitie behouden ' + (na146.notitie === 'Notitie verkoper'));

  }
  if (doe('N-197')) {
  // N-197: interne voorgesprekgegevens van de begeleider niet zichtbaar voor de verkoper.
  const MERK = 'INTERN-' + ts;
  const vg = await api('POST', '/mna/save', { headers: H, body: { code: T.b, fase_id: 'voorgesprek', data_json: { adv_notitie: { label: 'Adviseur notitie', value: MERK } }, basis: {} } });
  const verk = await api('GET', '/mna/traject/' + encodeURIComponent(T.v));
  const verkSave = await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'voorgesprek', data_json: { adv_notitie: veld('overschreven') }, basis: {} } });
  const vgNa = await rij('voorgesprek');
  controle('N-197', 'voorgesprek/adviseursnotitie onzichtbaar en onwijzigbaar voor de verkoper', vg.status === 200 && verk.status === 200 && !verk.tekst.includes(MERK) && !(verk.json.data || []).some((r) => r.fase_id === 'voorgesprek') && verkSave.status === 403 && vgNa && vgNa.data_json.includes(MERK),
    'begeleider opslaan ' + vg.status + ', verkoper ziet merk ' + verk.tekst.includes(MERK) + ', verkoper opslaan ' + verkSave.status + ', begeleider-data behouden ' + !!(vgNa && vgNa.data_json.includes(MERK)));

  }
  if (doe('N-132')) {
  // N-132: koper reageert op een Q&A-vraag en stuurt een andere naam mee; opgeslagen afzender komt uit de rol.
  const vr = await api('POST', '/mna/qa/' + encodeURIComponent(T.k), { body: { vraag: 'TEST synthetische vraag ' + ts, fase_id: 'financieel', gesteld_door: 'koper' } });
  const lijst1 = await api('GET', '/mna/qa/' + encodeURIComponent(T.b), { headers: H });
  const vragen = Array.isArray(lijst1.json) ? lijst1.json : (lijst1.json.vragen || lijst1.json.items || []);
  const qa = vragen.find((x) => String(x.vraag || '').includes(String(ts)));
  let n132 = 'vraag ' + vr.status + ', gevonden ' + !!qa;
  let ok132 = false;
  if (qa) {
    const re = await api('POST', '/mna/qa/reactie/' + encodeURIComponent(qa.id), { body: { code: T.k, tekst: 'TEST reactie ' + ts, auteur_naam: 'Marcel Bisschops (begeleider)' } });
    const lijst2 = await api('GET', '/mna/qa/' + encodeURIComponent(T.b), { headers: H });
    const alle = JSON.stringify(lijst2.json);
    const m = alle.match(new RegExp('"tekst":"TEST reactie ' + ts + '"[^}]*'));
    const recs = []; (function zoek(o) { if (o && typeof o === 'object') { if (o.tekst === 'TEST reactie ' + ts) recs.push(o); Object.values(o).forEach(zoek); } })(lijst2.json);
    ok132 = re.status === 200 && recs.length === 1 && recs[0].auteur_naam === 'Koper' && recs[0].auteur_rol === 'koper';
    n132 += ', reactie ' + re.status + ', opgeslagen afzender ' + (recs[0] ? recs[0].auteur_naam + '/' + recs[0].auteur_rol : 'niet gevonden') + (m ? '' : '');
  }
  controle('N-132', 'Q&A-reactie: afzender uit de rol, meegestuurde naam genegeerd', ok132, n132);

  }
  if (doe('N-128')) {
  // N-128: groepstotaal herberekend na verwijderen van een entiteit.
  const e1 = await api('POST', '/mna/entiteiten/' + encodeURIComponent(T.b), { headers: H, body: { naam: 'TEST Synth Werkmaatschappij A ' + ts } });
  const e2 = await api('POST', '/mna/entiteiten/' + encodeURIComponent(T.b), { headers: H, body: { naam: 'TEST Synth Werkmaatschappij B ' + ts } });
  if (!e1.json.id || !e2.json.id) throw new Error('entiteiten ' + e1.status + '/' + e2.status);
  await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'financieel', entiteit_id: e1.json.id, data_json: { omzet1: veld('1000000') }, basis: {} } });
  await api('POST', '/mna/save', { body: { code: T.v, fase_id: 'financieel', entiteit_id: e2.json.id, data_json: { omzet1: veld('500000') }, basis: {} } });
  const g1 = await rij('financieel'); const som1 = g1 && JSON.parse(g1.data_json).omzet1;
  const del = await api('POST', '/mna/entiteiten/' + encodeURIComponent(T.b), { headers: H, body: { actie: 'verwijderen', id: e2.json.id } });
  const g2 = await rij('financieel'); const som2 = g2 && JSON.parse(g2.data_json).omzet1;
  controle('N-128', 'groepstotaal herberekend na verwijderen van een entiteit', !!som1 && som1.value === '1500000' && del.status === 200 && !!som2 && som2.value === '1000000', 'vóór ' + (som1 && som1.value) + ', verwijderen ' + del.status + ', na ' + (som2 && som2.value));
  }
  if (doe('N-168')) {
    // N-168: NDA-PDF wordt gegenereerd. De route maakt eerst de PDF (mislukt = 502, niets verstuurd) en verstuurt daarna;
    // het .invalid-adres laat de maillaag de verzending overslaan. 200 ok = PDF gemaakt.
    const nda = await api('POST', '/mna/nda/email', { headers: H, body: { code: T.b, nda_tekst: 'TEST Synthetische geheimhoudingsovereenkomst ' + ts + '. Partijen houden alle informatie vertrouwelijk.', to: [MAIL('nda')] } });
    controle('N-168', 'NDA-PDF wordt gegenereerd (geen PDF-fout), verzending alleen naar .invalid', nda.status === 200 && nda.json.ok === true, 'HTTP ' + nda.status + ' ' + (nda.json.error || (nda.json.ok ? 'ok' : '')));
  }
} catch (e) {
  BEWIJS.fout = String(e.message || e).slice(0, 200); console.log('GESTOPT: ' + BEWIJS.fout);
} finally {
  if (T) {
    const d = await api('POST', '/admin/delete/mna/' + encodeURIComponent(T.id), { headers: { 'x-admin-key': ADMIN } });
    const na = await api('GET', '/mna/traject/' + encodeURIComponent(T.b), { headers: { 'x-tussen-key': T.b } });
    BEWIJS.opruiming = { verwijderen: d.status, daarna_traject: na.status };
    console.log('Opruiming: verwijderen ' + d.status + ', traject daarna ' + na.status + (na.status === 404 ? ' (weg)' : ' (CONTROLEER)'));
  }
  BEWIJS.klaar = new Date().toISOString();
  eindoordeel(BEWIJS, ['N-146', 'N-197', 'N-132', 'N-128', 'N-168'].filter(doe), !!T);
  const pad = new URL('./rapporten/productiecontrole2-' + BEWIJS.omgeving + '-' + ts + '.json', import.meta.url);
  fs.mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true });
  fs.writeFileSync(pad, JSON.stringify(BEWIJS, null, 2));
  console.log('Bewijs: ' + pad.pathname);
}
