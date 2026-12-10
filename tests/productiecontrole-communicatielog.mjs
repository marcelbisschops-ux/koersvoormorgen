// Productiecontrole KVM-009 C1 (communicatiehistorie per traject): een synthetisch dossier, één bericht van de
// begeleider via de echte route /mna/mail-begeleider naar een .invalid-adres (de server roept de mailprovider dan niet
// aan, maar legt de poging vast), daarna GET /mna/communicatielog/<code> als begeleider (positief) en als verkoper en
// koper (negatief, 403). Controleert ook dat een niet-bevestigde verzending nooit als 'verzonden' wordt getoond.
// Synthetisch, altijd opruimen. LET OP: bij een eigen traject zet de route Marcel in cc (magMarcelCcKrijgen); op
// productie is dat een echte e-mail. Daarom weigert --productie zonder KVM_TESTMAIL_MARCEL_AKKOORD=1 (expliciet besluit
// Marcel nodig, zie MASTER KVM-009). Op staging wordt nooit verzonden (geen mailprovider).
// Gebruik: node tests/productiecontrole-communicatielog.mjs --staging | --productie   (sleutel uit KVM_ADMIN_KEY, nooit getoond)
import fs from 'node:fs';
import { registreerGeheim } from './maskeer-geheimen.mjs'; // N-166
const PROD = process.argv.includes('--productie');
const W = PROD ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
let ADMIN = process.env.KVM_ADMIN_KEY || '';
if (!ADMIN && !PROD) { try { ADMIN = (fs.readFileSync(new URL('./.env.staging.local', import.meta.url), 'utf8').match(/^ADMIN_KEY=(.*)$/m) || [])[1] || ''; } catch (e) {} }
if (!ADMIN) { console.log('Geen beheersleutel; gestopt.'); process.exit(2); }
if (PROD && process.env.KVM_TESTMAIL_MARCEL_AKKOORD !== '1') { console.log('Productie: deze controle veroorzaakt een echte TEST-cc aan Marcel. Gestopt zonder KVM_TESTMAIL_MARCEL_AKKOORD=1.'); process.exit(2); }
registreerGeheim(ADMIN);
const BEWIJS = { omgeving: PROD ? 'productie' : 'staging', deel: 'kvm009-c1', gestart: new Date().toISOString(), controles: [] };
const api = async (m, pad, { body, headers = {} } = {}) => { const r = await fetch(W + pad, { method: m, headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, json: j, tekst: t }; };
let fouten = 0;
const controle = (wat, ok, bewijs) => { if (!ok) fouten++; BEWIJS.controles.push({ wat, resultaat: ok ? 'PASS' : 'FAIL', bewijs }); console.log((ok ? 'PASS ' : 'FAIL ') + wat + ' · ' + bewijs); };
const ts = Date.now(), MAIL = (r) => r + '-' + ts + '@synth-controle.invalid';
let T = null;
try {
  const c = await api('POST', '/mna/create', { headers: { 'x-admin-key': ADMIN }, body: { kantoor_naam: 'TEST Synth communicatielog ' + ts + ' BV', sector: 'accountancy', traject_type: 'Verkoop', contact_naam: 'Synth Verkoper', contact_email: MAIL('v'), koper_naam: 'Synth Koper', koper_email: MAIL('k'), opdrachtgever_rol: 'verkoper' } });
  if (c.status !== 200 || !c.json.ok) throw new Error('aanmaken ' + c.status);
  T = { id: c.json.code, v: c.json.verkoper_inlogcode || c.json.code, k: c.json.koper_code, b: c.json.tussen_code };
  console.log('Synthetisch dossier aangemaakt (codes niet getoond).');
  for (const code of [T.v, T.k, T.b]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });

  const onderwerp = 'TEST communicatielog ' + ts;
  const m = await api('POST', '/mna/mail-begeleider', { headers: { 'x-tussen-key': T.b }, body: { to: MAIL('ontvanger'), naam: 'Synth Ontvanger', trajectNaam: 'TEST Synth', tussenCode: T.b, subject: onderwerp, html: '<p>TEST, synthetisch bericht.</p>' } });
  controle('begeleider verstuurt bericht naar .invalid-adres', m.status === 200, 'status ' + m.status);

  const log = await api('GET', '/mna/communicatielog/' + encodeURIComponent(T.b), { headers: { 'x-tussen-key': T.b } });
  const rij = ((log.json && log.json.berichten) || []).find((r) => r.onderwerp === onderwerp);
  controle('begeleider ziet het bericht in de communicatiehistorie', log.status === 200 && !!rij, 'status ' + log.status + ', ' + ((log.json.berichten || []).length) + ' regel(s)');
  // 'verzonden' alleen met bevestiging van de mailprovider; zonder bevestiging nooit 'verzonden' (KVM-009 C: nooit
  // 'geslaagd' zonder bevestigde verzending). Bij alleen .invalid-ontvangers: overgeslagen/testadres. Krijgt Marcel bij
  // een eigen traject een cc (magMarcelCcKrijgen), dan is het een echte, door de provider bevestigde verzending.
  controle('status en bevestiging consistent', !!rij && ((rij.status === 'verzonden' && rij.bevestigd === true && rij.foutcode === null) || (rij.status !== 'verzonden' && rij.bevestigd === false)), rij ? 'status ' + rij.status + ', foutcode ' + rij.foutcode + ', bevestigd ' + rij.bevestigd + ', ontvangers ' + rij.aantal_ontvangers : 'geen regel');
  controle('ontvanger gemaskeerd (volledig adres niet zichtbaar)', !!rij && !String(rij.ontvanger).includes(MAIL('ontvanger')), rij ? 'masker aanwezig' : 'geen regel');
  controle('antwoord bevat alleen de toegestane velden', !!rij && Object.keys(rij).sort().join() === 'aantal_ontvangers,bevestigd,categorie,foutcode,onderwerp,ontvanger,rol,status,testomgeving,ts', rij ? Object.keys(rij).sort().join() : 'geen regel');

  for (const [rol, code, kop] of [['verkoper', T.v, { 'x-tussen-key': T.v }], ['koper', T.k, { 'x-tussen-key': T.k }]]) {
    const r = await api('GET', '/mna/communicatielog/' + encodeURIComponent(code), { headers: kop });
    controle(rol + ' krijgt geen communicatiehistorie', (r.status === 403 || r.status === 404) && !r.json.berichten, 'status ' + r.status);
  }
  const zonder = await api('GET', '/mna/communicatielog/' + encodeURIComponent(T.b));
  controle('zonder begeleidersleutel geen toegang', zonder.status === 403 || zonder.status === 401, 'status ' + zonder.status);
} catch (e) {
  fouten++; console.log('GESTOPT: ' + e.message); BEWIJS.fout = e.message;
} finally {
  if (T) { const d = await api('POST', '/admin/delete/mna/' + encodeURIComponent(T.id), { headers: { 'x-admin-key': ADMIN } }); const na = await api('GET', '/mna/communicatielog/' + encodeURIComponent(T.b), { headers: { 'x-tussen-key': T.b } }); BEWIJS.opruiming = { verwijderen: d.status, daarna_log: na.status }; console.log('Opruiming: verwijderen ' + d.status + ', communicatielog daarna ' + na.status + (na.status === 404 ? ' (weg)' : ' (CONTROLEER)')); if (d.status !== 200 || na.status !== 404) fouten++; }
  BEWIJS.eindoordeel = fouten ? 'ROOD' : 'GROEN';
  console.log('Eindoordeel: ' + BEWIJS.eindoordeel);
  fs.mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true });
  const pad = new URL('./rapporten/productiecontrole-communicatielog-' + BEWIJS.omgeving + '-' + ts + '.json', import.meta.url);
  fs.writeFileSync(pad, JSON.stringify(BEWIJS, null, 2)); console.log('Bewijs: ' + pad.pathname);
  process.exit(fouten ? 1 : 0);
}
