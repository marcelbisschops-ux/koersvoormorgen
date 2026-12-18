// KVM-075 (18-12-2026): de adviseur legt een buiten het platform ondertekend document vast, ook als de tegenpartij geen
// account heeft en het document dus nooit in het platform is goedgekeurd. Alleen met het ondertekende stuk als bewijs,
// alleen voor een definitieve of verstuurde versie, nooit voor een concept, een vervangen versie of na een digitaal
// wijzigingsverzoek, en nooit voor de verkoper of koper zelf. Draait uitsluitend tegen een LOKALE backend.
// Draaien: bash scripts/lokaal.sh keten tests/kvm075-teken-lokaal.mjs
import { spawnSync } from 'node:child_process';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR;
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
// Netwerkfout (geen productfout, werkregel 70): wrangler dev sluit inactieve verbindingen terwijl de test via sql() de lokale
// database bijwerkt; een hergebruikte verbinding faalt dan vóór het verzoek de server bereikt (geen regel in server.log).
// Alleen bij zo'n socketfout één keer opnieuw; elke HTTP-status (ook 4xx/5xx) telt onverkort.
const haal = async (url, init) => { try { return await fetch(url, init); } catch (e) { const c = e && e.cause && (e.cause.code || ''); console.log('  (netwerk: ' + (c || e.message) + ', één herhaling)'); if (!/UND_ERR_SOCKET|ECONNRESET|EPIPE|UND_ERR_CLOSED/.test(c)) throw e; return fetch(url, init); } };
const api = async (m, p, o = {}) => { const r = await haal(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); let j = null; try { j = await r.json(); } catch (e) { /* geen json */ } return { s: r.status, j: j || {} }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error((r.stderr || r.stdout).slice(-300)); return JSON.parse(r.stdout)[0].results || []; };
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n').toString('base64');
const bewijs = { eigen_pdf_base64: PDF, eigen_pdf_naam: 'getekend.pdf', eigen_pdf_mime: 'application/pdf' };
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Teken ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).j;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V;
  ck('traject aangemaakt', !!V && !!T);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  const doc = (type, status) => { const id = 'tosd-' + type + '-' + ts; sql(`DELETE FROM tos_document WHERE id='${id}'`); sql(`INSERT INTO tos_document (id,traject_id,profile_id,profile_version,doc_type,status,current_version,created_by,created_at,updated_at) VALUES ('${id}','${V}','synth',1,'${type}','${status}',1,'begeleider',${ts},${ts})`); };
  const teken = (code, document, extra = {}) => api('POST', '/mna/teken', { body: { code, document, naam: 'Synth Tekenaar', ...extra } });
  const getekend = (kol) => sql(`SELECT ${kol} AS v FROM mna_trajecten WHERE id='${V}'`)[0].v;

  // LoI definitief, nooit verstuurd (tegenpartij zonder account)
  doc('loi', 'exported');
  let r = await teken(T, 'loi');
  ck('zonder bewijs: geweigerd met aanwijzing om het ondertekende document toe te voegen', r.s === 409 && /ondertekende document toe als bewijs/.test(r.j.error || ''), JSON.stringify(r));
  ck('zonder bewijs: niets vastgelegd', !getekend('loi_getekend'));
  r = await teken(VK, 'loi', bewijs);
  ck('verkoper zelf met bestand: geen uitzondering (poort blijft dicht)', [403, 409].includes(r.s) && !getekend('loi_getekend'), JSON.stringify(r));
  r = await teken(T, 'loi', bewijs);
  ck('adviseur met bewijs: vastgelegd als registratie', r.s === 200 && r.j.ok && r.j.buiten_platform_poort === true && r.j.bron === 'geregistreerd_adviseur' && !!r.j.doc_id, JSON.stringify(r));
  ck('database: loi_getekend met rol begeleider', /\(begeleider\)$/.test(getekend('loi_getekend') || ''));
  const log = sql(`SELECT bericht, auteur_type FROM mna_logboek WHERE traject_id='${V}' ORDER BY created_at DESC LIMIT 1`)[0] || {};
  ck('logboek: "geregistreerd door de adviseur", geen "digitaal geaccordeerd"', /geregistreerd door de adviseur met bewijsstuk/.test(log.bericht || '') && !/digitaal/.test(log.bericht || '') && log.auteur_type === 'begeleider', JSON.stringify(log));
  const aud = sql(`SELECT extra FROM mna_audit WHERE code='${V}' AND actie='EXTERN_GETEKEND_GEREGISTREERD'`);
  ck('audit: registratie buiten de poort vastgelegd met bewijsdocument', aud.length === 1 && JSON.parse(aud[0].extra).bewijs_doc_id === r.j.doc_id, JSON.stringify(aud));
  ck('geen e-mail aangeboden', sql(`SELECT COUNT(*) AS n FROM mna_maillog WHERE traject_id='${V}'`)[0].n === 0);

  // Concept, digitaal wijzigingsverzoek en vervangen versie: geen uitzondering
  for (const st of ['draft', 'wijziging_gevraagd', 'vervangen']) {
    doc('nda', st);
    r = await teken(T, 'nda', bewijs);
    ck('NDA met status ' + st + ': ook met bewijs geweigerd', r.s === 409 && !getekend('nda_getekend'), JSON.stringify(r));
  }
  // Verstuurd, tegenpartij reageert niet digitaal: met bewijs toegestaan
  doc('nda', 'verstuurd');
  r = await teken(T, 'nda', bewijs);
  ck('NDA verstuurd, papieren handtekening met bewijs: vastgelegd', r.s === 200 && r.j.buiten_platform_poort === true && /\(begeleider\)$/.test(getekend('nda_getekend') || ''), JSON.stringify(r));
  const ndab = sql(`SELECT bewijs_bij_tekenen FROM mna_nda_bewijs WHERE traject_id='${V}'`);
  ck('NDA-bewijs gekoppeld (dataroompoort blijft bewijs eisen)', ndab.length === 1 && ndab[0].bewijs_bij_tekenen === 1, JSON.stringify(ndab));
  // Goedgekeurd document: gewone weg, geen poortuitzondering nodig
  doc('loi', 'goedgekeurd');
  r = await teken(T, 'loi');
  ck('goedgekeurd document: gewone registratie, geen uitzonderingsvlag', r.s === 200 && r.j.buiten_platform_poort === undefined, JSON.stringify(r));
  // Exclusiviteit zonder enig document in het platform: geen uitzondering (alleen een definitief of verstuurd document), ook niet met bewijs
  r = await teken(T, 'excl');
  ck('exclusiviteit zonder document in het platform, zonder bewijs: geweigerd', r.s === 409 && !getekend('excl_getekend'), JSON.stringify(r));
  r = await teken(T, 'excl', bewijs);
  ck('exclusiviteit zonder document in het platform, mét bewijs: ook geweigerd (R-K075-EXTERN)', r.s === 409 && !getekend('excl_getekend') && !/toe als bewijs/.test(r.j.error || ''), JSON.stringify(r));
  doc('excl', 'exported');
  r = await teken(T, 'excl', bewijs);
  ck('exclusiviteit als definitief document, mét bewijs: vastgelegd', r.s === 200 && /\(begeleider\)$/.test(getekend('excl_getekend') || ''), JSON.stringify(r));
  // Tweede registratie op een al ondertekend document: geweigerd, eerste blijft staan, geen weesbewijs
  const eerste = getekend('excl_getekend');
  const bewijsVoor = sql(`SELECT COUNT(*) AS n FROM mna_documenten WHERE traject_id='${V}' AND COALESCE(verwijderd,0)=0`)[0].n;
  r = await teken(T, 'excl', bewijs);
  ck('tweede registratie op al ondertekend document: 409 REGISTRATIE_VEROUDERD, eerste blijft ongewijzigd', r.s === 409 && r.j.code === 'REGISTRATIE_VEROUDERD' && getekend('excl_getekend') === eerste, JSON.stringify(r));
  ck('het niet vastgelegde bewijs blijft niet als actief document achter', sql(`SELECT COUNT(*) AS n FROM mna_documenten WHERE traject_id='${V}' AND COALESCE(verwijderd,0)=0`)[0].n === bewijsVoor);
  // Een digitaal akkoord dat er al staat wordt niet door de adviseursregistratie overschreven
  doc('bem', 'verstuurd'); sql(`UPDATE mna_trajecten SET bem_getekend='Synth Verkoper (verkoper)' WHERE id='${V}'`);
  r = await teken(T, 'bem', bewijs);
  ck('bestaand digitaal akkoord wordt niet overschreven door een registratie van de adviseur', r.s === 409 && getekend('bem_getekend') === 'Synth Verkoper (verkoper)', JSON.stringify(r));
  // Document vervangen terwijl de gate al gelezen is is niet los te simuleren; de voorwaarde 'nieuwste versie' wordt via de status getoetst:
  doc('nda', 'verstuurd'); sql(`UPDATE mna_trajecten SET nda_getekend=NULL WHERE id='${V}'`); sql(`DELETE FROM mna_nda_bewijs WHERE traject_id='${V}'`);
} catch (e) { ck('test', false, e.stack || e.message); }
finally {
  if (V) { const d = await api('POST', '/admin/delete/mna/' + V, { admin: true }); ck('testtraject verwijderd', d.s === 200 && sql(`SELECT COUNT(*) AS n FROM mna_trajecten WHERE id='${V}'`)[0].n === 0, JSON.stringify(d)); }
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis));
process.exit(mis ? 1 : 0);
