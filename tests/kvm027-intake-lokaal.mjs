// KVM-027 stap 2 (18-12-2026): dossierbrede intake, planfase, tegen een LOKALE backend. Rollen: adviseur, verkoper, koper.
// Controleert autorisatie, invoervalidatie, duplicaat tegen een echt geüpload document, entiteit uit map, ontbrekende informatie,
// AI-/kostenmelding vooraf, en dat het plan niets opslaat. Geen AI, geen mail, uitsluitend synthetische gegevens.
// Draaien: bash scripts/lokaal.sh keten tests/kvm027-intake-lokaal.mjs
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR;
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const haal = async (url, init) => { try { return await fetch(url, init); } catch (e) { const c = e && e.cause && (e.cause.code || ''); if (!/UND_ERR_SOCKET|ECONNRESET|EPIPE|UND_ERR_CLOSED/.test(c)) throw e; return fetch(url, init); } };
const api = async (m, p, o = {}) => { const r = await haal(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.h || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); let j = null; try { j = await r.json(); } catch (e) { /* geen json */ } return { s: r.status, j: j || {} }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); try { return JSON.parse(r.stdout)[0].results || []; } catch (e) { return []; } };
const sha = (t) => createHash('sha256').update(t).digest('hex');
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Intake ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).j;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V, K = c.koper_code;
  for (const x of [T, K, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  const plan = (code, body, h) => api('POST', '/mna/intake/plan', { h: h || { 'x-tussen-key': code }, body: { code, ...body } });
  const bestand = (naam, pad, inhoud) => ({ naam, pad, grootte: inhoud.length, sha256: sha(inhoud) });

  // Een echt document via de bestaande uploadroute (zonder AI), zodat het duplicaat tegen de database wordt getoond
  const inhoud = 'Synth jaarrekening 2023 inhoud ' + ts;
  const up = await haal(L + '/mna/document/upload-base64', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'x-tussen-key': T }, body: 'data=' + encodeURIComponent(JSON.stringify({ code: T, fase_id: 'financieel', bestand_naam: 'Jaarrekening 2023 Synth.txt', bestand_type: 'text/plain', base64: Buffer.from(inhoud).toString('base64'), skip_analyse: true, doc_scope: 'GENERAL', bewaar: true })) });
  ck('bestaand document geüpload via de gewone route', up.status === 200, up.status);
  const voor = sql("SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='" + V + "'")[0].n;
  const ent = sql("SELECT COUNT(*) n FROM mna_entiteiten WHERE traject_id='" + V + "'")[0].n;
  sql("INSERT INTO mna_entiteiten (id,traject_id,naam,kvk,rol,created_at) VALUES ('ent-"+ts+"','"+V+"','Synth Noord BV','23456789','werkmaatschappij',"+ts+")"); // synthetische entiteit rechtstreeks in de lokale database

  const sel = { bestanden: [bestand('Jaarrekening 2023 Synth.txt', '', inhoud), bestand('Jaarrekening 2024.pdf', 'Synth Noord', 'inhoud-2024-' + ts), bestand('Jaarrekening 2024 kopie.pdf', 'Synth Noord', 'inhoud-2024-' + ts), bestand('scan0001.pdf', '', 'onbekend ' + ts), bestand('film.mov', '', 'x' + ts)], transactievorm: 'aandelen' };

  // Autorisatie: alleen de adviseur
  ck('verkoper krijgt geen plan (401)', (await plan(VK, sel, { 'x-tussen-key': '' })).s === 401);
  ck('koper krijgt geen plan (401)', (await plan(K, sel, { 'x-tussen-key': '' })).s === 401);
  ck('zonder code: 400; onbekende code: 401', (await api('POST', '/mna/intake/plan', { body: { bestanden: [] } })).s === 400 && (await plan('ONBEKEND1', sel)).s === 401);
  ck('verkoper kan de beoordelingslijst niet lezen', (await api('GET', '/mna/intake/beoordelen?code=' + encodeURIComponent(VK), { h: { 'x-tussen-key': '' } })).s === 401);

  // Validatie
  ck('lege selectie: 400', (await plan(T, { bestanden: [] })).s === 400);
  ck('slechte hash: 400', (await plan(T, { bestanden: [{ naam: 'a.pdf', sha256: 'zz', grootte: 1 }] })).s === 400);
  ck('slechte transactievorm: 400', (await plan(T, { ...sel, transactievorm: 'iets' })).s === 400);

  // Plan
  const p = await plan(T, sel);
  ck('plan 200', p.s === 200 && p.j.ok === true, JSON.stringify(p.j).slice(0, 200));
  const r = p.j.regels || [];
  ck('bestaand document herkend als duplicaat met verwijzing', r[0] && r[0].duplicaat && r[0].duplicaat.soort === 'bestaat_al' && !!r[0].duplicaat.bestaand_doc_id, JSON.stringify(r[0]).slice(0, 200));
  ck('map "Synth Noord" koppelt aan de bestaande entiteit; tweede kopie is dubbel in selectie', r[1] && r[1].entiteit_id && r[1].fase_id === 'financieel' && r[2].duplicaat && r[2].duplicaat.soort === 'dubbel_in_selectie', JSON.stringify([r[1], r[2]]).slice(0, 300));
  ck('onbekend bestand is "handmatig", niet-leesbaar type gemarkeerd', r[3].zekerheid === 'geen' && r[3].fase_id === null && r[4].leesbaar === false);
  ck('ontbrekende informatie gemeld', Array.isArray(p.j.ontbreekt) && p.j.ontbreekt.some((o) => o.soort === 'klantenportefeuille'));
  ck('samenvatting klopt (5 totaal, 2 dubbel)', p.j.samenvatting && p.j.samenvatting.totaal === 5 && p.j.samenvatting.dubbel === 2 && p.j.samenvatting.niet_leesbaar === 1, JSON.stringify(p.j.samenvatting));
  ck('AI en kosten vooraf zichtbaar, met bron', p.j.ai && ['toegestaan', 'uit', 'noodstop', 'onbekend'].includes(p.j.ai.status) && p.j.ai.kosten_eur && typeof p.j.ai.kosten_eur.max === 'number' && !!p.j.ai.kosten_eur.per_document.bron, JSON.stringify(p.j.ai).slice(0, 300));
  ck('alleen leesbare niet-dubbele bestanden tellen voor externe AI (2: de nieuwe jaarrekening en de scan, of 0 bij AI uit)', [0, 2].includes(p.j.ai.documenten_met_externe_ai), p.j.ai.documenten_met_externe_ai);
  ck('activa/passiva: extra eis in het plan', (await plan(T, { ...sel, transactievorm: 'activa_passiva' })).j.ontbreekt.some((o) => o.soort === 'activa_overdracht'));
  ck('het plan slaat niets op (geen nieuwe documenten of entiteiten)', sql("SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='" + V + "'")[0].n === voor && sql("SELECT COUNT(*) n FROM mna_entiteiten WHERE traject_id='" + V + "'")[0].n === ent + 1);
  ck('beoordelingslijst voor de adviseur (200, aantal)', (b => b.s === 200 && typeof b.j.aantal === 'number')(await api('GET', '/mna/intake/beoordelen?code=' + encodeURIComponent(T), { h: { 'x-tussen-key': T } })));

  await api('POST', '/admin/delete/mna/' + V, { admin: true }); V = null;
} catch (e) { ck('keten', false, e && e.stack); }
finally { if (V) await api('POST', '/admin/delete/mna/' + V, { admin: true }); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
