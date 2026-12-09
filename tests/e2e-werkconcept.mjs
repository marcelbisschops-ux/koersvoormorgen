// Werkconcept dealvoorstel/bieding (bevinding DV-AUTOVERZEND-1012, Marcel 10-12-2026): opslaan als concept en
// versturen zijn gescheiden. Bewijst: begeleider slaat op en leest terug, er ontstaat geen verzonden versie,
// verkoper/koper/andere begeleider worden geweigerd, gelijktijdig opslaan geeft precies één winnaar, en de
// trajectverwijdering ruimt het concept op. STAGING, fictief, geen AI, geen e-mail, ruimt op.
// Draaien: set -a; source tests/.env.staging.local; set +a; node tests/e2e-werkconcept.mjs
const { api, d1, leesAdminKey, accepteerPlatformvoorwaarden, ruimTrajectOp, IS_STAGING_WORKER } = await import('./lib.mjs');
if (!IS_STAGING_WORKER) process.exit(2);
const ADMIN = leesAdminKey();
const maak = async (n) => (await api('POST', '/mna/create', { adminKey: ADMIN, body: { kantoor_naam: 'Synth Werkconcept ' + n + ' B.V.', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v@synth.invalid', koper_email: 'k@synth.invalid' } })).json;
const A = await maak('A'), B = await maak('B');
const uit = [];
const ok = (n, v) => uit.push([n, !!v]);
const aantal = (sql) => { const r = d1(sql); return Array.isArray(r) ? Number((r[0] && (r[0].n ?? (r[0].results && r[0].results[0] && r[0].results[0].n))) || 0) : NaN; };
try {
  await accepteerPlatformvoorwaarden([A.verkoper_inlogcode || A.code, A.tussen_code, A.koper_code, B.verkoper_inlogcode || B.code, B.tussen_code, B.koper_code]);
  for (const type of ['dealvoorstel', 'bieding']) {
    const hA = { 'x-tussen-key': A.tussen_code };
    const lees = (key, code) => api('GET', '/mna/concept/' + type + '?code=' + encodeURIComponent(code), { headers: key ? { 'x-tussen-key': key } : {} });
    const schrijf = (key, body) => api('POST', '/mna/concept/' + type, { headers: key ? { 'x-tussen-key': key } : {}, body });
    let r = await lees(A.tussen_code, A.tussen_code);
    ok(type + ': nog geen concept', r.status === 200 && r.json.ok && r.json.concept === null);
    r = await schrijf(A.tussen_code, { code: A.tussen_code, inhoud: '<p>Concept A</p>', cijfers_json: { p: { multiple: 6 } }, basis_op: 0 });
    ok(type + ': begeleider slaat op, verstuurd:false', r.status === 200 && r.json.ok && r.json.verstuurd === false);
    const op1 = r.json.opgeslagen_op;
    r = await lees(A.tussen_code, A.tussen_code);
    ok(type + ': terugleesbaar met cijfers', r.json.concept && r.json.concept.inhoud === '<p>Concept A</p>' && r.json.concept.cijfers_json.p.multiple === 6 && r.json.concept.opgeslagen_op === op1);
    ok(type + ': geen verzonden versie ontstaan', aantal("SELECT COUNT(*) AS n FROM mna_doc_versies WHERE traject_id='" + A.code + "' AND doc_type='" + type + "'") === 0);
    r = await schrijf(A.tussen_code, { code: A.tussen_code, inhoud: '<p>verouderd</p>', basis_op: 0 });
    ok(type + ': verouderde basis geeft VERSIE_CONFLICT', r.status === 409 && r.json.code === 'VERSIE_CONFLICT' && r.json.opgeslagen_op === op1);
    const race = await Promise.all([1, 2, 3].map((i) => schrijf(A.tussen_code, { code: A.tussen_code, inhoud: '<p>race ' + i + '</p>', basis_op: op1 })));
    ok(type + ': gelijktijdig opslaan, precies één winnaar', race.filter((x) => x.status === 200).length === 1 && race.filter((x) => x.status === 409).length === 2);
    r = await lees(A.verkoper_inlogcode, A.verkoper_inlogcode); ok(type + ': verkoper leest niet (negatief)', [400, 401, 403].includes(r.status) && !r.json.concept);
    r = await schrijf(A.verkoper_inlogcode, { code: A.verkoper_inlogcode, inhoud: '<p>x</p>', basis_op: 0 }); ok(type + ': verkoper schrijft niet (negatief)', [400, 401, 403].includes(r.status) && !r.json.ok);
    r = await lees(A.koper_code, A.koper_code); ok(type + ': koper leest niet (negatief)', [400, 401, 403].includes(r.status) && !r.json.concept);
    r = await lees(B.tussen_code, A.tussen_code); ok(type + ': begeleider B leest A niet (negatief)', [400, 401, 403].includes(r.status) && !r.json.concept);
    r = await schrijf(B.tussen_code, { code: A.tussen_code, inhoud: '<p>x</p>', basis_op: 0 }); ok(type + ': begeleider B schrijft A niet (negatief)', [400, 401, 403].includes(r.status) && !r.json.ok);
    r = await schrijf(A.tussen_code, { code: A.tussen_code, inhoud: '   ', basis_op: op1 }); ok(type + ': leeg document geweigerd', r.status === 400);
    r = await schrijf(A.tussen_code, { code: A.tussen_code, inhoud: '<p>x</p>', cijfers_json: [1], basis_op: op1 }); ok(type + ': ongeldige cijfers geweigerd', r.status === 400);
  }
  const r = await api('GET', '/mna/concept/nda?code=' + A.tussen_code, { headers: { 'x-tussen-key': A.tussen_code } });
  ok('onbekend documenttype geeft 404', r.status === 404);
} finally {
  for (const t of [A, B]) { const o = await ruimTrajectOp(t.code, ADMIN); ok('opgeruimd ' + (t === A ? 'A' : 'B'), o && o.ok); }
  ok('concepten verwijderd met het traject', aantal("SELECT COUNT(*) AS n FROM mna_doc_werkconcept WHERE traject_id IN ('" + A.code + "','" + B.code + "')") === 0);
}
for (const [n, v] of uit) console.log((v ? 'PASS ' : 'FAIL ') + n);
console.log(uit.filter((x) => x[1]).length + '/' + uit.length);
process.exit(uit.every((x) => x[1]) ? 0 : 1);
