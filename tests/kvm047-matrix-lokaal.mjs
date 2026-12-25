// KVM-047 (OPDRACHT-1612 §20/§21): matrix documentbediening tegen een LOKALE backend (wrangler dev --local, eigen database en
// documentopslag; geen staging, geen productie, geen communicatie, geen kosten). Alle documenten zijn synthetisch.
// Eigenschappen per document en per rol: bestandsnaam, extensie, bestandstype, grootte (bytes), werkende download, weergave
// (koper: PDF alleen inline), documentversie (vervangen, oude versie niet in de lijst), autorisatie (positief en negatief).
// Draaien: KVM_LOKAAL=http://localhost:8791 KVM_LOKAAL_ADMIN=<synthetische sleutel> node tests/kvm047-matrix-lokaal.mjs
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A) { console.error('WEIGERT: alleen tegen een lokale backend (KVM_LOKAAL=http://localhost:poort, KVM_LOKAAL_ADMIN).'); process.exit(2); }
let ok = 0, mis = 0; const ck = (n, g, x) => { console.log((g ? '  PASS ' : '  FAIL ') + n + (g || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); g ? ok++ : mis++; };
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ts = Date.now();
const j = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); let b = null; try { b = await r.json(); } catch (e) {} return { status: r.status, json: b }; };
const c = (await j('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Matrix ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'm' + ts + '@lokaal.invalid' } })).json;
const VT = c.code, V = c.verkoper_inlogcode || c.code, T = c.tussen_code, K = c.koper_code, BH = { 'x-tussen-key': T };
ck('synthetisch traject met drie codes', !!V && !!T && !!K);
for (const x of [T, K, c.verkoper_inlogcode || V]) await j('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
const pdf = (t) => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n% ' + t + '\ntrailer<</Root 1 0 R>>\n%%EOF\n');
// Echt, minimaal zip-bestand (één opgeslagen entry) zodat de uploadcontrole het als docx/xlsx accepteert.
import { crc32 } from 'node:zlib';
const zip = (n, entry, inh = 'Synthetische testtekst') => { const naam = Buffer.from(entry), data = Buffer.concat([Buffer.from('<w:document><w:t>' + inh + '</w:t></w:document>'), Buffer.alloc(n, 0x20)]);
  const crc = crc32(data), h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(naam.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt32LE(crc, 16); cd.writeUInt32LE(data.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(naam.length, 28);
  const eo = Buffer.alloc(22); eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(1, 8); eo.writeUInt16LE(1, 10); eo.writeUInt32LE(cd.length + naam.length, 12); eo.writeUInt32LE(h.length + naam.length + data.length, 16);
  return Buffer.concat([h, naam, data, cd, naam, eo]); };
// naam, fase, type, bytes, extensie verwacht in de download
const DOCS = [
  ['Jaarrekening 2025  definitief.pdf', 'financieel', 'application/pdf', pdf('jaarrekening'), 'pdf'],
  ['Personeelsoverzicht (concept) v2.docx', 'personeel', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', zip(5000, 'word/document.xml'), 'docx'],
  ['Klantenlijst 2025.xlsx', 'commercieel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip(9000, 'xl/sharedStrings.xml'), 'xlsx'],
  ['Pand foto.png', 'juridisch', 'image/png', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(300)]), 'png'],
  ['Kort memo.txt', 'it', 'text/plain', Buffer.from('x'), 'txt'],
  ['nda-synth-getekend.pdf', 'juridisch', 'application/pdf', pdf('nda'), 'pdf'],
];
const ids = {};
for (const [naam, fase, type, buf] of DOCS) {
  const fd = new FormData(); fd.append('file', new Blob([buf], { type }), naam);
  const up = await (await fetch(L + '/mna/document/upload?code=' + VT + '&fase_id=' + fase + '&alleen_bewijsstuk=true', { method: 'POST', body: fd, headers: BH })).json();
  ids[naam] = up.doc_id; ck('upload opgeslagen: ' + naam, !!(up.ok && up.doc_id), JSON.stringify(up));
}
const lijst = (await j('GET', '/mna/document/lijst/' + VT, { headers: BH })).json;
const rijen = Array.isArray(lijst) ? lijst : (lijst && (lijst.documenten || lijst.docs)) || [];
console.log('\n── Per document: naam, extensie, type, grootte, download (verkoper, begeleider, admin) ──');
const dl = async (id, o) => fetch(L + '/mna/document/download/' + encodeURIComponent(id) + (o.code ? '?code=' + o.code : ''), { headers: o.headers || {} });
for (const [naam, , type, buf, ext] of DOCS) {
  const id = ids[naam]; const rij = rijen.find((r) => r.id === id) || {};
  ck(naam + ': lijst toont de echte naam', rij.bestand_naam === naam, rij.bestand_naam);
  ck(naam + ': lijst toont de juiste grootte (' + buf.length + ' bytes)', Number(rij.bestand_grootte) === buf.length, rij.bestand_grootte);
  for (const [rol, o] of [['verkoper', { code: V }], ['begeleider', { code: T }], ['admin', { headers: { 'x-admin-key': A } }]]) {
    const r = await dl(id, o), b = Buffer.from(await r.arrayBuffer()), cd = r.headers.get('content-disposition') || '';
    ck(naam + ' / ' + rol + ': download 200, exact dezelfde bytes (grootte ' + buf.length + ')', r.status === 200 && b.equals(buf), r.status + ' ' + b.length);
    const fn = (cd.match(/filename="([^"]*)"/) || [])[1] || '';
    ck(naam + ' / ' + rol + ': bestandsnaam leesbaar en met juiste extensie (geen id)', fn.toLowerCase().endsWith('.' + ext) && !fn.includes(id) && !/\s/.test(fn) && fn.length > 4, cd);
    ck(naam + ' / ' + rol + ': echte naam ook in filename*', /filename\*=UTF-8''/.test(cd) && decodeURIComponent((cd.match(/filename\*=UTF-8''([^;]+)/) || [])[1] || '') === naam, cd);
    ck(naam + ' / ' + rol + ': bestandstype klopt', (r.headers.get('content-type') || '') === type, r.headers.get('content-type'));
  }
}
console.log('\n── Koper: weergave en autorisatie ──');
const kn = ids['nda-synth-getekend.pdf'];
const kr = await dl(kn, { code: K }), kcd = kr.headers.get('content-disposition') || '';
ck('koper ziet eigen NDA-upload: 200, PDF alleen inline met watermerk (beperking blijft)', kr.status === 200 && /^inline/.test(kcd) && /VERTROUWELIJK/.test(kr.headers.get('x-watermark') || ''), kr.status + ' ' + kcd);
for (const naam of ['Jaarrekening 2025  definitief.pdf', 'Klantenlijst 2025.xlsx', 'Pand foto.png']) {
  const r = await dl(ids[naam], { code: K }); ck('koper zonder vrijgave/NDA krijgt ' + naam + ' niet (403)', r.status === 403, r.status);
}
console.log('\n── Autorisatie negatief: ander traject, zonder sleutel, onbekend ──');
const c2 = (await j('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Matrix2 ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'n' + ts + '@lokaal.invalid' } })).json;
for (const [lab, o] of [['code van een ander traject', { code: c2.code }], ['zonder code of sleutel', {}], ['onbekende code', { code: 'ONBEKEND1' }]]) {
  const r = await dl(ids['Jaarrekening 2025  definitief.pdf'], o); ck('download met ' + lab + ' geweigerd', r.status === 403, r.status);
}
const rn = await dl('bestaat-niet-' + ts, { code: V }); ck('onbekend document: 404 of 403, nooit 200', [403, 404].includes(rn.status), rn.status);
console.log('\n── Documentversie: nieuwe versie vervangt, oude blijft bereikbaar, lijst toont één ──');
const naamV = 'Klantenlijst 2025.xlsx', buf2 = zip(12000, 'xl/sharedStrings.xml');
const fd2 = new FormData(); fd2.append('file', new Blob([buf2], { type: DOCS[2][2] }), naamV);
const up2 = await (await fetch(L + '/mna/document/upload?code=' + VT + '&fase_id=commercieel&alleen_bewijsstuk=true&vervangt=' + ids[naamV], { method: 'POST', body: fd2, headers: BH })).json();
const l2 = (await j('GET', '/mna/document/lijst/' + VT, { headers: BH })).json, r2 = (Array.isArray(l2) ? l2 : (l2 && (l2.documenten || l2.docs)) || []).filter((r) => r.bestand_naam === naamV);
ck('na nieuwe versie: precies één rij met die naam in de lijst', r2.length === 1, r2.length + ' ' + JSON.stringify(up2).slice(0, 200));
ck('de nieuwe versie heeft de nieuwe grootte en versie 2', r2.length === 1 && Number(r2[0].bestand_grootte) === buf2.length && Number(r2[0].versie) >= 2, JSON.stringify(r2[0] || {}).slice(0, 200));
const ro = await dl(ids[naamV], { code: V }); ck('de oude versie blijft downloadbaar met de oude inhoud', ro.status === 200 && Buffer.from(await ro.arrayBuffer()).equals(DOCS[2][3]), ro.status);
console.log('\n── Gegenereerde transactiedocumenten: SPA en exclusiviteit (versiebeheer, rolgrenzen, geen stille overschrijving) ──');
const co = (code, doc_type, tekst) => j('POST', '/mna/document/concept-opslaan', { body: { code, doc_type, tekst } });
const vers = async (code, t) => { const r = await j('GET', '/mna/versies/' + code + '/' + t); if (r.status !== 200 || !Array.isArray(r.json)) throw new Error('versies ' + t + ': onverwacht antwoord HTTP ' + r.status); return r.json; };
// Negatief: toegang geweigerd (403/404) of een lege lijst is goed; elk ander antwoord (500, onleesbaar) niet.
const geenToegang = async (code, t) => { const r = await j('GET', '/mna/versies/' + code + '/' + t); return [403, 404].includes(r.status) || (r.status === 200 && Array.isArray(r.json) && r.json.length === 0); };
const s1 = await co(T, 'spa', 'SPA concept versie een (synthetisch)'), s2 = await co(T, 'spa', 'SPA concept versie twee (synthetisch)');
ck('SPA: begeleider legt concept vast, versie 1 en daarna versie 2', s1.json && s1.json.ok && s1.json.versie === 1 && s2.json && s2.json.versie === 2, JSON.stringify([s1.json, s2.json]));
const sv = await vers(T, 'spa'); ck('SPA: versiegeschiedenis toont beide versies, nieuwste eerst', sv.length === 2 && sv[0].versie === 2 && sv[1].versie === 1, JSON.stringify(sv.map((x) => x.versie)));
ck('SPA: verkoper mag geen SPA-concept vastleggen (403)', (await co(V, 'spa', 'x')).status === 403);
ck('SPA: koper mag geen SPA-concept vastleggen (403)', (await co(K, 'spa', 'x')).status === 403);
ck('SPA: verkoper en koper zien de SPA-versies niet (leeg)', await geenToegang(V, 'spa') && await geenToegang(K, 'spa'));
ck('SPA: onbekende code ziet niets', await geenToegang('ONBEKEND1', 'spa'));
const e1 = await co(T, 'excl', 'Exclusiviteitsbrief versie een (synthetisch)'), e2 = await co(T, 'excl', 'Exclusiviteitsbrief versie twee (synthetisch)');
ck('Exclusiviteit: versie 1 en 2 vastgelegd, oude versie blijft bestaan', e1.json && e1.json.versie === 1 && e2.json && e2.json.versie === 2, JSON.stringify([e1.json, e2.json]));
for (const [rol, code] of [['begeleider', T], ['verkoper', V], ['koper', K]]) { const ev = await vers(code, 'excl'); ck('Exclusiviteit: ' + rol + ' ziet beide versies (leesrecht conform rolmatrix)', ev.length === 2, ev.length); }
ck('Exclusiviteit: een andere traject-code ziet niets', await geenToegang(c2.code, 'excl') && await geenToegang(c2.tussen_code, 'excl'));
ck('SPA: versie 2 is een nieuwe rij, versie 1 blijft bestaan (geen stille overschrijving)', new Set(sv.map((x) => x.id)).size === 2);
console.log('\n── Afdrukken en PDF per documentsoort (één gedeelde printDoc in de frontend, geen eigen oplossing per scherm) ──');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), m04 = fs.readFileSync(path.join(root, 'mna/04-begeleider-dashboard.js'), 'utf8'), m05 = fs.readFileSync(path.join(root, 'mna/05-documentflow-partijen.js'), 'utf8');
ck('printDoc is één gedeelde ingang met reliance-akkoord', /function printDoc\(tekst, titel, docType\)\s*\{\s*toonRelianceAkkoord\(/.test(m05));
for (const [t, re] of [['NDA, LoI, BEM, exclusiviteit', /bg-print'\)\.onclick=function\(\)\{ printDoc\([\s\S]{0,120}?\{nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'\}/], ['SPA', /getElementById\('spa-print'\)\.onclick=function\(\)\{printDoc\([^;]*,'spa'\)/], ['MOU (concept, via printDoc; definitief via de servercontrole bgMouPrintDefinitief)', /mou-print'\); *if\(mp\)mp\.onclick=function\(\)\{[\s\S]{0,900}?bgMouPrintDefinitief\(meta[\s\S]{0,300}?printDoc\(bgMouSamengesteldeTekst\(\)/], ['bieding', /bd-print'\)\.onclick=function\(\)\{printDoc\([^;]*'bieding'\)/], ['elke versie in de historie (alle doc_types)', /\.bg-vd-print'\)\.onclick=function\(\)\{ printDoc\(vd\.tekst\|\|'', docLabel, vd\.doc_type\)/]]) ck('afdrukken/PDF via printDoc: ' + t, re.test(m04), String(re));
console.log('\n' + mis + ' mislukt, ' + ok + ' geslaagd');
process.exit(mis ? 1 : 0);
