// Productiecontrole met één strikt geïsoleerd fictief dossier (GO Marcel 30-11-2026).
// - Alleen synthetische gegevens; alle e-mailadressen eindigen op .invalid. De bestaande poort in
//   verstuurExterneMail (worker/02) slaat de maildienst dan over; interne meldingen worden door deze routes niet gebruikt.
// - Geen fee-routes (ondertekenen, matching-interesse, meekijkers, pool, eigen specialist), geen Signhost,
//   geen uitnodigingen, geen gebruikers of kantoren aanmaken.
// - Teaser (#52) en IM (#91) worden wel gegenereerd (GO Marcel 02-12): een via de beheersleutel aangemaakt dossier heeft
//   geen gebruiker_id, dus worker/19b schrijft geen platform_fee_events; verzenden (e-mail) wordt niet aangeroepen.
// - Stopt bij elk onverwacht antwoord; ruimt in finally uitsluitend het eigen dossier op (admin-delete van dit traject-ID).
// - Beheersleutel: uit de omgeving (KVM_ADMIN_KEY) of verborgen ingevoerd; wordt nooit getoond of weggeschreven.
// Gebruik: node tests/productiecontrole-synth.mjs --staging   |   node tests/productiecontrole-synth.mjs --productie
import fs from 'node:fs';
import { eindoordeel } from './productiecontrole-eind.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs'; // N-166
import readline from 'node:readline';
const PROD = process.argv.includes('--productie');
const W = PROD ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const verborgen = (vraag) => new Promise((ok) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => { if (s.includes(vraag)) process.stdout.write(s); };
  rl.question(vraag, (a) => { rl.close(); process.stdout.write('\n'); ok(a.trim()); });
});
let ADMIN = process.env.KVM_ADMIN_KEY || '';
if (!ADMIN && !PROD) { try { ADMIN = (fs.readFileSync(new URL('./.env.staging.local', import.meta.url), 'utf8').match(/^ADMIN_KEY=(.*)$/m) || [])[1] || ''; } catch (e) {} }
if (!ADMIN) ADMIN = await verborgen('Beheersleutel ' + (PROD ? 'PRODUCTIE' : 'staging') + ' (wordt niet getoond): ');
registreerGeheim(ADMIN); // N-166
const BEWIJS = { omgeving: PROD ? 'productie' : 'staging', gestart: new Date().toISOString(), controles: [], opruiming: null };
const api = async (m, pad, { body, headers = {}, form } = {}) => {
  const r = await fetch(W + pad, { method: m, headers: form ? headers : { 'Content-Type': 'application/json', ...headers }, body: form || (body ? JSON.stringify(body) : undefined), signal: AbortSignal.timeout(320000) });
  const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {}
  return { status: r.status, json: j, tekst: t, type: r.headers.get('content-type') || '' };
};
const controle = (id, wat, ok, bewijs) => { BEWIJS.controles.push({ id, wat, resultaat: ok ? 'PASS' : 'FAIL', bewijs }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' · ' + wat + ' · ' + bewijs); };
const ts = Date.now(), MAIL = (r) => r + '-' + ts + '@synth-controle.invalid';
let T = null;
try {
  // 0. Isolatie vooraf: alle adressen .invalid; geen koppeling met bestaande relaties of gebruikers.
  const c = await api('POST', '/mna/create', { headers: { 'x-admin-key': ADMIN }, body: { kantoor_naam: 'Synth Productiecontrole ' + ts + ' BV', sector: 'accountancy', traject_type: 'Verkoop', contact_naam: 'Synth Verkoper', contact_email: MAIL('verkoper'), koper_naam: 'Synth Koper BV', koper_email: MAIL('koper'), begeleider_naam: 'Synth Begeleider', begeleider_email: MAIL('begeleider'), notitie: 'Fictief controledossier, wordt direct verwijderd' } });
  if (c.status !== 200 || !c.json.ok) throw new Error('aanmaken mislukt: ' + c.status);
  T = { id: c.json.code, v: c.json.verkoper_inlogcode || c.json.code, k: c.json.koper_code, b: c.json.tussen_code };
  console.log('Fictief dossier aangemaakt (codes niet getoond).');
  for (const code of [T.v, T.k, T.b]) { const a = await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } }); if (a.status !== 200) throw new Error('voorwaarden ' + a.status); }
  const H = { 'x-tussen-key': T.b };
  // Minimale fictieve DD-gegevens (verkoper slaat fases op, zoals in het platform).
  const zet = (fase, velden) => api('POST', '/mna/save', { body: { code: T.v, fase_id: fase, data_json: Object.fromEntries(Object.entries(velden).map(([k, [label, value]]) => [k, { label, value }])) } });
  for (const [f, v] of [['financieel', { omzet3: ['Omzet laatste boekjaar (€)', '640000'], ebitda: ['EBITDA laatste boekjaar (€)', '96000'] }], ['commercieel', { aantalKlanten: ['Aantal actieve klanten', '210'], top10pct: ['Top 10 klanten samen — aandeel in totale omzet (%)', '18'] }], ['partner', { fte: ['FTE', '6'] }], ['strategisch', { niche: ['Niche of specialisme', 'Jaarwerk en payroll voor detailhandel'], marktpos: ['Marktpositie / regio', 'Midden-Nederland'], redenVerkoop: ['Reden van verkoop', 'Opvolging: de eigenaar gaat met pensioen'] }]]) {
    const s = await zet(f, v); if (s.status !== 200) throw new Error('save ' + f + ' ' + s.status);
  }
  // N-85: koper mag niet schrijven via de directe API.
  const fd = (code) => { const f = new FormData(); f.set('code', code); f.set('file', new Blob(['datum;bedrag\n2026-01-01;1'], { type: 'text/csv' }), 'synth.csv'); f.set('fase_id', 'financieel'); return f; };
  const u1 = await api('POST', '/mna/document/upload?code=' + encodeURIComponent(T.k) + '&fase_id=financieel', { form: fd(T.k) });
  const u2 = await api('POST', '/mna/bankmutaties/upload', { form: fd(T.k) });
  const rolWeigering = (r) => r.status === 403 || (r.status >= 400 && r.status < 500 && /rol|toegang|koper|toestemming|niet toegestaan|alleen/i.test(r.json.error || ''));
  controle('N-85', 'koper kan via de API geen document of bankmutaties uploaden (weigering op rol)', rolWeigering(u1) && rolWeigering(u2), 'document ' + u1.status + ' "' + String(u1.json.error || '').slice(0, 80) + '", bankmutaties ' + u2.status + ' "' + String(u2.json.error || '').slice(0, 80) + '"');
  // #64: risicoraamwerk niet leeg.
  const rr = await api('POST', '/mna/risicoraamwerk/genereer', { headers: H, body: { code: T.b } });
  controle('#64', 'risicoraamwerk wordt gevuld', rr.status === 200 && rr.json.swot && (rr.json.swot.sterktes || []).length > 0, 'HTTP ' + rr.status + ', sterktes ' + ((rr.json.swot && rr.json.swot.sterktes) || []).length);
  // #54/#55: genereer advies (fase-analyse).
  const fa = await api('POST', '/mna/analyse/fase/genereer', { body: { code: T.v, faseId: 'financieel', faseTitel: 'Financieel', dataLines: ['Omzet laatste boekjaar (€): 640000', 'EBITDA laatste boekjaar (€): 96000'] } });
  const faTekst = fa.json.analyse || fa.json.tekst || fa.json.advies || '';
  controle('#54/#55', 'genereer advies levert tekst op', fa.status === 200 && String(faTekst).length > 50, 'HTTP ' + fa.status + ', ' + String(faTekst).length + ' tekens' + (fa.json.code ? ', code ' + fa.json.code : ''));
  // #65: koopovereenkomst zonder foutmelding.
  const spa = await api('POST', '/mna/spa/genereer', { headers: H, body: { code: T.b } });
  const spaTekst = spa.json.tekst || spa.json.spa || spa.json.concept || '';
  controle('#65', 'koopovereenkomst genereert zonder foutmelding', spa.status === 200 && String(spaTekst).length > 200, 'HTTP ' + spa.status + ', ' + String(spaTekst).length + ' tekens');
  // #67: export van het dossier.
  const ex = await api('GET', '/mna/begeleider/export?code=' + encodeURIComponent(T.b), { headers: H });
  controle('#67', 'begeleider kan het dossier exporteren (tekstbestand met dossiergegevens)', ex.status === 200 && ex.tekst.includes('Synth Productiecontrole ' + ts) && ex.tekst.length > 200, 'HTTP ' + ex.status + ', ' + ex.type + ', ' + ex.tekst.length + ' tekens');
  // #52: teaser genereren en het visuele voorbeeld (PDF) maken; geen verzending.
  const tz = await api('POST', '/mna/teaser/genereer', { headers: H, body: { code: T.b } });
  const tzTekst = String(tz.json.teaser_tekst || '');
  controle('#52a', 'teaser wordt gegenereerd (zonder plaatshouders of ruwe tokens, geen bedrijfsnaam)', tz.status === 200 && tzTekst.length > 300 && !/\[CIJFER|niet aangeleverd|nog in te vullen|lorem/i.test(tzTekst) && !tzTekst.includes('Synth Productiecontrole'), 'HTTP ' + tz.status + ', ' + tzTekst.length + ' tekens' + (tz.json.error ? ', ' + String(tz.json.error).slice(0, 80) : ''));
  const tv = tzTekst ? await api('POST', '/mna/teaser/voorbeeld', { headers: H, body: { code: T.b, teaser_tekst: tzTekst } }) : { status: 0, json: {} };
  const pdfLen = String(tv.json.pdf_base64 || '').length;
  controle('#52b', 'visueel teaservoorbeeld als PDF met kerncijfertegels', tv.status === 200 && pdfLen > 5000 && Array.isArray(tv.json.visueel && tv.json.visueel.tegels) && tv.json.visueel.tegels.length > 0, 'HTTP ' + tv.status + ', pdf ' + pdfLen + ' tekens base64, tegels ' + ((tv.json.visueel && tv.json.visueel.tegels) || []).length);
  const tzKoper = await api('POST', '/mna/teaser/genereer', { body: { code: T.k } });
  controle('#52c', 'koper kan geen teaser genereren', tzKoper.status === 401 || tzKoper.status === 403, 'HTTP ' + tzKoper.status);
  // #91: verkoopstraat IM → verkopersreview → akkoord → definitief (zonder verzending).
  const im = await api('POST', '/mna/verkoopmemorandum/genereer', { headers: H, body: { code: T.b } });
  const imTekst = String(im.json.verkoopmemorandum_tekst || '');
  controle('#91a', 'concept-IM gegenereerd zonder plaatshouders of ruwe tokens', im.status === 200 && imTekst.length > 500 && !/\[CIJFER|niet aangeleverd|nog in te vullen|\bTBD\b|lorem/i.test(imTekst), 'HTTP ' + im.status + ', ' + imTekst.length + ' tekens' + (im.json.error ? ', ' + String(im.json.error).slice(0, 80) : ''));
  let rv = (await api('GET', '/mna/im-review?code=' + encodeURIComponent(T.b), { headers: H })).json;
  const deel = await api('POST', '/mna/im-review/deel', { headers: H, body: { code: T.b, rev: rv.rev } });
  const koperRv = await api('GET', '/mna/im-review?code=' + encodeURIComponent(T.k));
  controle('#91b', 'begeleider deelt het concept met de verkoper; koper ziet de review niet', deel.status === 200 && (koperRv.status === 401 || koperRv.status === 403 || koperRv.status === 404), 'deel ' + deel.status + ', koper ' + koperRv.status);
  rv = (await api('GET', '/mna/im-review?code=' + encodeURIComponent(T.b), { headers: H })).json;
  const tg = await api('POST', '/mna/im-review/ter-goedkeuring', { headers: H, body: { code: T.b, rev: rv.rev } });
  if (tg.status !== 200) throw new Error('ter goedkeuring ' + tg.status);
  rv = (await api('GET', '/mna/im-review?code=' + encodeURIComponent(T.v))).json;
  const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(rv.gedeelde_tekst || ''))))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const defZonder = await api('POST', '/mna/verkoopmemorandum/definitief', { headers: H, body: { code: T.b, tekst_sha256: rv.gedeelde_sha256 || sha, vastgesteld_door: 'Synth Begeleider' } });
  const ak = await api('POST', '/mna/im-review/akkoord', { body: { code: T.v, rev: rv.rev, tekst_sha256: rv.gedeelde_sha256 } });
  const def = await api('POST', '/mna/verkoopmemorandum/definitief', { headers: H, body: { code: T.b, tekst_sha256: rv.gedeelde_sha256, vastgesteld_door: 'Synth Begeleider' } });
  const naDef = (await api('GET', '/mna/im-review?code=' + encodeURIComponent(T.b), { headers: H })).json;
  controle('#91c', 'definitief pas na akkoord van de verkoper; daarna status DEFINITIEF', defZonder.status >= 400 && ak.status === 200 && def.status === 200 && naDef.status === 'DEFINITIEF', 'zonder akkoord ' + defZonder.status + ', akkoord ' + ak.status + ', definitief ' + def.status + ', status ' + naDef.status);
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
  eindoordeel(BEWIJS, ['N-85', '#64', '#54/#55', '#65', '#67', '#52a', '#52b', '#52c', '#91a', '#91b', '#91c'], !!T);
  const pad = new URL('./rapporten/productiecontrole-' + BEWIJS.omgeving + '-' + ts + '.json', import.meta.url);
  fs.mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true });
  fs.writeFileSync(pad, JSON.stringify(BEWIJS, null, 2));
  console.log('Bewijs: ' + pad.pathname);
}
