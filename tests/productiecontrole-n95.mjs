// Productiecontrole N-95 (Kantoor → M&A fase 1: promotie koopmandaat-target → M&A-traject), besluit Marcel
// 10-12-2026 punt 2 (voorwaardelijke GO): alleen als er geen echte factuur, omzet, betalingsverplichting of
// blijvende financiële registratie ontstaat.
// Route: beheerdersmandaat (geen adviseur-eigenaar). Dan is er server-side geen betaler en wordt er geen
// pakket-/fee-event geschreven (worker/37: betaler=null → metFee=false). Dit script BEWIJST dat in productie:
// na de promotie 0 platform_fee_events en fee_event_id NULL; anders FAIL en direct opruimen.
// Adviseursmandaten (betaalde promotie) vragen een adviseurssessie met MFA; MFA wordt niet versoepeld, dus dat
// pad blijft buiten deze productiecontrole (staging: verify-kantoor-mna-fase1 87/87).
// Synthetisch (.invalid, naam 'TEST SYNTH N95'), geen e-mail, geen Signhost; ruimt uitsluitend eigen rijen op.
//
//   KVM_ADMIN_KEY="$(security find-generic-password -s kantoorinzicht-production-admin-key -w 2>/dev/null)" \
//   WORKER_URL=https://kantoorinzicht.marcel-bisschops.workers.dev node tests/productiecontrole-n95.mjs --productie
import './maskeer-geheimen.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const STAG = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const isProd = process.argv.includes('--productie');
const WORKER = (process.env.WORKER_URL || (isProd ? PROD : STAG)).replace(/\/$/, '');
if (isProd !== (WORKER === PROD)) { console.error('Weigert: --productie hoort exact bij de productie-worker.'); process.exit(2); }
const ADMIN = registreerGeheim(process.env.KVM_ADMIN_KEY || process.env.ADMIN_KEY || '');
if (!ADMIN) { console.error('Geen beheersleutel in de omgeving.'); process.exit(2); }
const D1 = isProd ? 'kantoorinzicht' : 'kantoorinzicht-staging';
const BE_DIR = process.env.KVM_BE_DIR || (process.env.HOME + '/Developer/KVM/wt-a20med-be/backend');

const stamp = Date.now();
const PREFIX = 'TEST SYNTH N95 ' + stamp;
const res = []; const log = []; let fouten = 0;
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
const st = { mandaat: null, target: null, traject: null };

async function controle() {
  const m = await api('POST', '/mna/koopmandaat/create', { admin: true, body: { koper_naam: PREFIX + ' Koper B.V.', koper_contact_naam: 'Synth Koper', koper_contact_email: 'n95-koper-' + stamp + '@e2e-test.koersvoormorgen.invalid', begeleider_naam: 'Synth Begeleider', begeleider_email: 'n95-bg-' + stamp + '@e2e-test.koersvoormorgen.invalid', zoekt_sectoren: 'mkb' } });
  check('beheerdersmandaat aangemaakt', m.status === 200 && m.json && m.json.ok, 'status ' + m.status);
  st.mandaat = m.json || null; reg('mandaat aangemaakt', { status: m.status });
  if (!st.mandaat || !st.mandaat.id) throw new Error('mandaat niet aangemaakt');
  const t = await api('POST', '/mna/koopmandaat/' + st.mandaat.tussen_code + '/target', { headers: { 'x-tussen-key': st.mandaat.tussen_code }, body: { naam: PREFIX + ' Target B.V.', sector: 'mkb' } });
  check('target toegevoegd door de begeleider (mandaatcode)', t.status === 200 && t.json && t.json.id, 'status ' + t.status);
  st.target = t.json && t.json.id; reg('target toegevoegd', { status: t.status });
  if (!st.target) throw new Error('target niet aangemaakt');
  const pad = (code) => '/mna/koopmandaat/' + code + '/target/' + st.target + '/promoveer';
  // Negatief: koper mag niet promoveren; mandaatcode zonder aantoonbare beheerder ook niet (fee-recht niet besloten).
  const pk = await api('POST', pad(st.mandaat.koper_code), { body: {} });
  check('koper kan niet promoveren', pk.status === 401 || pk.status === 403, 'status ' + pk.status);
  const pt = await api('POST', pad(st.mandaat.tussen_code), { headers: { 'x-tussen-key': st.mandaat.tussen_code }, body: {} });
  check('begeleidercode zonder beheerder kan beheerdersmandaat niet promoveren', pt.status === 403, 'status ' + pt.status + ' ' + ((pt.json && pt.json.reden) || ''));
  check('na geweigerde pogingen geen traject', d1('SELECT count(*) AS n FROM mna_koopmandaat_target WHERE id=' + q(st.target) + ' AND gepromoveerd_naar_traject_id IS NOT NULL')[0].n === 0);
  // Positief: de beheerder promoveert.
  const p = await api('POST', pad(st.mandaat.id), { admin: true, body: {} });
  check('beheerder promoveert target naar M&A-traject', p.status === 200 && p.json && p.json.ok && p.json.traject_id, 'status ' + p.status + ' ' + ((p.json && (p.json.error || '')) || ''));
  st.traject = p.json && p.json.traject_id ? p.json : null; reg('promotie', { status: p.status, pakket: p.json && p.json.pakket });
  if (!st.traject) throw new Error('promotie mislukt');
  const tr = d1('SELECT traject_type, opdrachtgever_rol, kantoor_naam, gebruiker_id FROM mna_trajecten WHERE id=' + q(st.traject.traject_id))[0] || {};
  check('traject bestaat: Overname, opdrachtgever koper, naam uit target, geen adviseur-eigenaar', tr.traject_type === 'Overname' && tr.opdrachtgever_rol === 'koper' && String(tr.kantoor_naam || '').startsWith(PREFIX) && !tr.gebruiker_id, JSON.stringify({ type: tr.traject_type, rol: tr.opdrachtgever_rol, eigenaar: tr.gebruiker_id || null }));
  const start = d1('SELECT pakket, fee_event_id, start_bron FROM mna_traject_start WHERE traject_id=' + q(st.traject.traject_id))[0] || null;
  check('startregistratie aanwezig, zonder pakket en zonder fee-event', !!start && !start.fee_event_id && !start.pakket, JSON.stringify(start));
  const fees = d1('SELECT count(*) AS n FROM platform_fee_events WHERE traject_id=' + q(st.traject.traject_id))[0].n;
  check('GEEN fee-event voor dit traject (geen factuurgrondslag)', fees === 0, 'fee-events ' + fees);
  // Geen globale telling (andere activiteit kan parallel fees boeken): wel elk fee-event uit het eigen tijdvenster
  // dat naar dit traject, deze target of dit mandaat verwijst of de testnaam draagt.
  const eigenVenster = d1('SELECT count(*) AS n FROM platform_fee_events WHERE created_at >= ' + (stamp - 1000) + ' AND (traject_id=' + q(st.traject.traject_id) + ' OR omschrijving LIKE ' + q('%' + PREFIX + '%') + ' OR omschrijving LIKE ' + q('%' + st.target + '%') + ')')[0].n;
  check('geen enkel fee-event van deze promotie in het tijdvenster', eigenVenster === 0, 'gevonden ' + eigenVenster);
  const tg = d1('SELECT status, gepromoveerd_naar_traject_id FROM mna_koopmandaat_target WHERE id=' + q(st.target))[0] || {};
  check('target staat op gepromoveerd en wijst naar het traject', tg.status === 'gepromoveerd' && tg.gepromoveerd_naar_traject_id === st.traject.traject_id, tg.status);
  const p2 = await api('POST', pad(st.mandaat.id), { admin: true, body: {} });
  check('tweede promotie geweigerd (precies één traject)', p2.status === 409, 'status ' + p2.status);
  const lt = await api('POST', '/mna/traject/' + st.traject.tussen_code, { body: { ts: Date.now() } });
  check('begeleider kan het nieuwe traject openen', lt.status === 200, 'status ' + lt.status);
}

async function opruimen() {
  console.log('\nOpruimen (uitsluitend eigen synthetische gegevens)');
  if (st.traject) {
    const d = await api('POST', '/admin/delete/mna/' + st.traject.traject_id, { admin: true });
    check('opruimen · traject verwijderd via bestaande route', d.status === 200, 'status ' + d.status);
    d1('DELETE FROM mna_trajecten_archief WHERE id=' + q(st.traject.traject_id) + ' AND kantoor_naam LIKE ' + q(PREFIX + '%'));
  }
  if (st.mandaat && st.mandaat.id) {
    const mid = q(st.mandaat.id);
    const eigen = ' AND EXISTS (SELECT 1 FROM mna_koopmandaat WHERE id=' + mid + ' AND koper_naam LIKE ' + q(PREFIX + '%') + ')';
    for (const tbl of ['mna_koopmandaat_introductie_bewijs', 'mna_koopmandaat_introductie_versie']) { try { d1('DELETE FROM ' + tbl + ' WHERE mandaat_id=' + mid + eigen); } catch (e) {} }
    d1('DELETE FROM mna_koopmandaat_target WHERE mandaat_id=' + mid + eigen);
    d1('DELETE FROM mna_koopmandaat WHERE id=' + mid + ' AND koper_naam LIKE ' + q(PREFIX + '%'));
    reg('mandaat en target verwijderd');
  }
  const tid = st.traject ? q(st.traject.traject_id) : "''";
  const rest = {
    traject: d1('SELECT count(*) AS n FROM mna_trajecten WHERE id=' + tid)[0].n,
    start: d1('SELECT count(*) AS n FROM mna_traject_start WHERE traject_id=' + tid)[0].n,
    fees: d1('SELECT count(*) AS n FROM platform_fee_events WHERE traject_id=' + tid)[0].n,
    archief: d1('SELECT count(*) AS n FROM mna_trajecten_archief WHERE id=' + tid)[0].n,
    mandaat: d1('SELECT count(*) AS n FROM mna_koopmandaat WHERE koper_naam LIKE ' + q(PREFIX + '%'))[0].n,
    target: st.mandaat ? d1('SELECT count(*) AS n FROM mna_koopmandaat_target WHERE mandaat_id=' + q(st.mandaat.id))[0].n : 0,
  };
  reg('restcontrole', rest);
  check('opruimen · geen synthetische rijen over', Object.values(rest).every((n) => n === 0), JSON.stringify(rest));
  if (st.mandaat) {
    const m = await api('GET', '/mna/koopmandaat/' + st.mandaat.tussen_code, { headers: { 'x-tussen-key': st.mandaat.tussen_code } });
    check('opruimen · mandaatcode geeft geen toegang meer', m.status === 401 || m.status === 404, 'status ' + m.status);
  }
  if (st.traject) {
    const t = await api('POST', '/mna/traject/' + st.traject.tussen_code, { body: { ts: Date.now() } });
    check('opruimen · trajectcode geeft geen toegang meer', t.status === 404 || t.status === 401 || t.status === 403, 'status ' + t.status);
  }
}

console.log('Productiecontrole N-95 promotie — ' + (isProd ? 'PRODUCTIE' : 'staging') + ' (' + PREFIX + ')');
try { await controle(); }
catch (e) { check('uitvoering zonder onverwachte fout', false, String(e.message || e).slice(0, 300)); }
finally { try { await opruimen(); } catch (e) { check('opruimen zonder fout', false, String(e.message || e).slice(0, 300)); } }
const ok = res.filter((r) => r.ok).length;
console.log('\nResultaat: ' + ok + '/' + res.length + (fouten ? ' — ' + fouten + ' gefaald' : ' — alles groen'));
mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true });
const pad = new URL('./rapporten/productiecontrole-n95-' + (isProd ? 'productie' : 'staging') + '-' + stamp + '.json', import.meta.url);
writeFileSync(pad, JSON.stringify({ worker: WORKER, prefix: PREFIX, resultaten: res, registratie: log }, null, 2));
console.log('Bewijs: ' + pad.pathname);
process.exit(fouten ? 1 : 0);
