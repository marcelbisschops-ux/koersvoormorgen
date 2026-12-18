// P1-BILL-1 runtimeproef op STAGING (fictief, ruimt alles op wat hij aanmaakt): factuur vanuit een koopmandaat van concept tot
// definitief, pdf via de echte pdf-dienst, creditnota met eigen nummer, betaling. Geen verzending: de factuur gaat nergens heen.
// Uitkomst alleen statuscodes, bedragen en vlaggen; geen namen of codes.
// Draaien: set -a; . tests/.env.staging.local; set +a; WORKER_URL=<staging> node tests/e2e-bill1-staging.mjs
const { api, WORKER, leesAdminKey, zetMfaUitVoorTest, ruimTestKoopmandaatOp, verwijderTestGebruiker, d1, IS_STAGING_WORKER } = await import('./lib.mjs');
if (!IS_STAGING_WORKER) { console.log('WEIGERT: alleen staging'); process.exit(2); }
const ADMIN = leesAdminKey(), ts = Date.now(), WW = 'FictiefBILL1!' + ts, DOM = '@e2e-test.koersvoormorgen.invalid', uit = [];
const ck = (n, ok, d) => uit.push([n, !!ok, d]);
let gid = null, mandaat = null;
const P = '/mna/opdrachtfactuur/';
try {
  const email = 'bill1-eigenaar-' + ts + DOM;
  const u = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth Eigenaar', bedrijf: 'Synth BILL1 Kantoor', email } });
  if (!u.json || !u.json.ok) throw new Error('uitnodigen mislukt');
  gid = u.json.id;
  await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
  zetMfaUitVoorTest(email);
  const l = await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } });
  const H = { headers: { 'x-gebruiker-token': l.json && l.json.sessie_token } };
  const m = await api('POST', '/adviseur/koopmandaat/create', { ...H, body: { koper_naam: 'Synth BILL1 Opdrachtgever ' + ts, koper_contact_email: 'bill1-koper-' + ts + DOM } });
  mandaat = m.json && [m.json.id, m.json.tussen_code];
  ck('setup: eigenaar met sessie en een koopmandaat', H.headers['x-gebruiker-token'] && mandaat && mandaat[0]);
  let r = await api('POST', '/mna/honorarium/onderdeel', { ...H, body: { traject_id: mandaat[0], soort: 'aanvang', bedrag: 5000, idem: 'a' + ts } });
  ck('aanvangsvergoeding 5.000 vastgelegd', r.status === 200);
  r = await api('POST', '/mna/honorarium/gebeurtenis', { ...H, body: { traject_id: mandaat[0], soort: 'ondertekening', datum: new Date().toISOString().slice(0, 10), idem: 'o' + ts } });
  ck('opdracht ondertekend: aanvangsvergoeding verschuldigd', r.status === 200);
  r = await api('POST', P + 'instelling', { ...H, body: { rev: 0, tenaamstelling: 'Synth BILL1 Kantoor BV', adres: 'Teststraat 1', postcode: '1234 AB', plaats: 'Teststad', kvk: '12345678', btw_nummer: 'NL123456789B01', iban: 'NL91ABNA0417164300', prefix: 'SB', start_nummer: 1, actief: true, werkwijze: 'A' } });
  ck('instellingen opgeslagen en in gebruik', r.status === 200, r.status + ' ' + (r.json && r.json.error));
  r = await api('GET', P + 'voorstel?mandaat_id=' + encodeURIComponent(mandaat[0]), H);
  const post = r.json && (r.json.posten || []).find((p) => p.soort === 'aanvang');
  ck('voorstel: 5.000 te factureren', post && post.bedrag === 5000, r.status + ' ' + JSON.stringify({ posten: r.json && r.json.posten, niet: r.json && r.json.niet_te_berekenen, signalen: r.json && r.json.signalen, error: r.json && r.json.error }).slice(0, 400));
  r = await api('POST', P + 'concept', { ...H, body: { mandaat_id: mandaat[0], regels: [{ soort: 'honorarium', onderdeel_id: post.onderdeel_id, omschrijving: post.omschrijving, datum: post.datum, bedrag: 5000, btw_code: 'nl21' }], debiteur: { tenaamstelling: 'Synth Opdrachtgever BV', adres: 'Teststraat 2', postcode: '1234 AB', plaats: 'Teststad' }, termijn_dagen: 14, idem: 'c' + ts } });
  let f = r.json && r.json.factuur;
  ck('concept 5.000 + 1.050 btw = 6.050', f && f.totaal === 6050 && f.nummer === null, JSON.stringify(f && f.totaal));
  const pc = await fetch(WORKER + P + f.id + '/pdf', { headers: H.headers });
  const bc = Buffer.from(await pc.arrayBuffer());
  ck('pdf van het concept via de pdf-dienst', pc.status === 200 && bc.subarray(0, 4).toString() === '%PDF' && bc.length > 5000, pc.status + ' ' + bc.length);
  r = await api('POST', P + f.id + '/definitief', { ...H, body: { rev: f.rev } }); f = r.json && r.json.factuur;
  ck('definitief met nummer SB…-0001', r.status === 200 && f && /^SB\d{4}-0001$/.test(f.nummer), r.status + ' ' + (f && f.nummer));
  const pd = await fetch(WORKER + P + f.id + '/pdf', { headers: H.headers });
  const bd = Buffer.from(await pd.arrayBuffer());
  if (process.env.BILL1_PDF) (await import('node:fs')).writeFileSync(process.env.BILL1_PDF, bd); // alleen lokaal bekijken, synthetisch
  ck('pdf van de definitieve factuur, met factuurnummer als bestandsnaam', pd.status === 200 && bd.subarray(0, 4).toString() === '%PDF' && /Factuur-SB/.test(pd.headers.get('content-disposition') || ''), pd.status + ' ' + (pd.headers.get('content-disposition') || ''));
  // KVM-073 GO punt 3: versturen in testmodus -> tegengehouden, in het Testpostvak met pdf-bijlage; niets verzonden.
  ck('testmodus: verzendrecht zichtbaar bij definitieve factuur', f && f.mag && f.mag.versturen_test === true, JSON.stringify(f && f.mag));
  r = await api('POST', P + f.id + '/verstuur', { ...H, body: { rev: f.rev, email: 'bill1-ontvanger-' + ts + DOM } });
  ck('testmodus: versturen geeft 200 met testpostvak', r.status === 200 && r.json && r.json.testpostvak === true, r.status + ' ' + JSON.stringify(r.json && r.json.error));
  if (r.json && r.json.factuur) f = r.json.factuur;
  const tp = d1("SELECT bijlagen, onderwerp FROM test_postvak WHERE ontvangers LIKE '%bill1-ontvanger-" + ts + "%'") || [];
  ck('testpostvak: één bericht met pdf-bijlage met factuurnummer', tp.length === 1 && /Factuur-SB\d{4}-0001\.pdf/.test(tp[0].bijlagen || '') && /Factuur SB\d{4}-0001/.test(tp[0].onderwerp || ''), JSON.stringify(tp.map((x) => x.bijlagen)));
  const ml = d1("SELECT status, provider_id FROM mna_maillog WHERE categorie='factuur' AND onderwerp LIKE 'Factuur SB%' AND ts > " + (ts - 1000)) || [];
  ck('maillog: nooit naar de mailprovider (alleen overgeslagen, geen provider-id)', ml.every((x) => x.status === 'overgeslagen' && !x.provider_id), JSON.stringify(ml));
  ck('verloop: verzending in testmodus vastgelegd', (f.verloop || []).some((v) => v.actie === 'verstuurd_testpostvak'));
  ck('definitief: wijzigen niet meer mogelijk', (await api('POST', P + f.id + '/wijzig', { ...H, body: { rev: f.rev, termijn_dagen: 30 } })).status >= 400);
  r = await api('POST', P + f.id + '/crediteer', { ...H, body: { rev: f.rev, reden: 'Korting afgesproken', regels: [{ id: f.regels[0].id, bedrag: 1000 }], idem: 'k' + ts } });
  f = r.json && r.json.factuur;
  ck('creditnota 1.210 met eigen nummer', r.status === 200 && f && f.gecrediteerd === 1210, r.status + ' ' + JSON.stringify(f && f.gecrediteerd));
  r = await api('POST', P + f.id + '/betaling', { ...H, body: { rev: f.rev, bedrag: 4840, datum: new Date().toISOString().slice(0, 10), idem: 'b' + ts } });
  f = r.json && r.json.factuur;
  ck('betaling 4.840: betaald, niets meer open', r.status === 200 && f && f.openstaand === 0 && f.betaalstatus === 'betaald', r.status + ' ' + JSON.stringify(f && [f.openstaand, f.betaalstatus]));
  r = await api('GET', P + 'overzicht', H);
  ck('overzicht: factuur en creditnota', r.status === 200 && (r.json.facturen || []).length === 2);
  ck('zonder sessie: 401', (await api('GET', P + 'overzicht')).status === 401);
} catch (e) {
  ck('geen onverwachte fout', false, String(e && e.message));
} finally {
  if (mandaat && mandaat[0]) {
    // Definitieve facturen blijven bewust bewaard bij het verwijderen van een dossier; dit zijn zelf aangemaakte testfacturen.
    const q = (v) => "'" + String(v).replace(/'/g, "''") + "'", M = q(mandaat[0]);
    const eig = (d1('SELECT DISTINCT eigenaar FROM opdracht_facturen WHERE mandaat_id=' + M) || []).map((x) => q(x.eigenaar));
    const F = '(SELECT id FROM opdracht_facturen WHERE mandaat_id=' + M + ')';
    for (const t of ['opdracht_factuur_regels', 'opdracht_factuur_betalingen', 'opdracht_factuur_audit']) d1('DELETE FROM ' + t + ' WHERE factuur_id IN ' + F);
    d1('DELETE FROM opdracht_facturen WHERE mandaat_id=' + M);
    if (eig.length) for (const t of ['opdracht_factuur_audit', 'opdracht_factuur_reeks', 'opdracht_factuur_instelling']) d1('DELETE FROM ' + t + ' WHERE eigenaar IN (' + eig.join(',') + ')');
    const rest = d1('SELECT (SELECT COUNT(*) FROM opdracht_facturen WHERE mandaat_id=' + M + ')' + (eig.length ? ' + (SELECT COUNT(*) FROM opdracht_factuur_instelling WHERE eigenaar IN (' + eig.join(',') + ')) + (SELECT COUNT(*) FROM opdracht_factuur_audit WHERE eigenaar IN (' + eig.join(',') + '))' : '') + ' AS n');
    d1("DELETE FROM mna_maillog WHERE categorie='factuur' AND onderwerp LIKE 'Factuur SB%' AND ts > " + (ts - 1000));
    d1("DELETE FROM test_postvak WHERE ontvangers LIKE '%bill1-ontvanger-" + ts + "%'");
    ck('opruimen: testpostvakbericht weg', (d1("SELECT COUNT(*) AS n FROM test_postvak WHERE ontvangers LIKE '%bill1-ontvanger-" + ts + "%'") || [{}])[0].n === 0);
    ck('opruimen: testfacturen, instellingen en logboek weg', rest[0] && rest[0].n === 0, JSON.stringify(rest));
  }
  if (mandaat) await ruimTestKoopmandaatOp(mandaat[0], mandaat[1]).catch(() => {});
  if (gid) await verwijderTestGebruiker(gid, ADMIN).catch(() => {});
  let fout = 0; for (const [n, ok, d] of uit) { console.log((ok ? '✓ ' : '✗ ') + n + (ok || d === undefined ? '' : ' — ' + d)); if (!ok) fout++; }
  console.log('\nP1-BILL-1 staging: ' + (uit.length - fout) + ' geslaagd, ' + fout + ' mislukt'); process.exit(fout ? 1 : 0);
}
