// KVM-075 (opdracht Marcel 18-12-2026): een intern begeleid traject loopt van intake tot closing zonder externe accounts.
// Uitsluitend de adviseur handelt; verkoper en koper loggen nooit in. Alleen tegen STAGING (KVM_MAIL_TESTMODUS
// "geen-verzending"), alle adressen eindigen op .invalid, geen AI (bestanden met skip_analyse en scope GENERAL),
// fictieve gegevens; het testtraject wordt aan het eind verwijderd.
// Stappen: intake → financiële brongegevens door de adviseur (B-FIN) + verificatie op eigen naam → bewijsstukken →
// IM delen, ter goedkeuring en extern akkoord registreren → bod registreren → closing (dossierexport) → opruimen.
// Draaien: ( set -a; . <staging-config>; set +a; node tests/kvm075-intake-closing-staging.mjs )
const W = String(process.env.WORKER_URL || '').replace(/\/$/, ''), A = process.env.ADMIN_KEY || '';
if (!/^https:\/\/kantoorinzicht-staging\.[a-z0-9-]+\.workers\.dev$/.test(W) || !A) { console.error('WEIGERT: alleen tegen staging met WORKER_URL en ADMIN_KEY'); process.exit(2); }
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => {
  const r = await fetch(W + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.tussen ? { 'x-tussen-key': o.tussen } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
  const tekst = await r.text(); let json = {}; try { json = JSON.parse(tekst); } catch (e) { json = {}; } return { status: r.status, json, tekst };
};
const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
let V = null;
try {
  // ── Intake ──
  const c = await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Closing ' + ts + ' BV', contact_naam: 'Synth Verkoper', contact_email: 'verkoper-' + ts + '@staging.invalid', sector: 'accountancy', traject_type: 'Verkoop', begeleider_naam: 'Synth Adviseur', begeleider_email: 'adviseur-' + ts + '@staging.invalid' } });
  V = c.json.code; const T = c.json.tussen_code;
  ck('intake: traject aangemaakt door de beheerder, zonder uitnodiging aan externe partijen', c.status === 200 && !!V && !!T, c.tekst);
  ck('platformvoorwaarden geaccepteerd door de adviseur', (await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: T } })).status === 200);
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur', versie: '1.8', email: 'adviseur-' + ts + '@staging.invalid' } });

  // ── Financiële brongegevens door de adviseur (B-FIN) ──
  const sv = await api('POST', '/mna/save', { tussen: T, body: { code: T, fase_id: 'financieel', data_json: { omzet3: { value: '1250000', label: 'Omzet laatste boekjaar' } } } });
  ck('adviseur voert Financieel zelf in (200)', sv.status === 200, sv.status + ' ' + sv.tekst);
  // Zelfde formaat als de frontend: application/x-www-form-urlencoded met het veld data = JSON.
  const up = async (fase, naam, inhoud) => {
    const r = await fetch(W + '/mna/document/upload-base64', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'x-tussen-key': T },
      body: 'data=' + encodeURIComponent(JSON.stringify({ code: T, fase_id: fase, bestand_naam: naam, bestand_type: 'text/plain', base64: b64(inhoud), skip_analyse: true, doc_scope: 'GENERAL', bewaar: true })) });
    const tekst = await r.text(); let json = {}; try { json = JSON.parse(tekst); } catch (e) { json = {}; } return { status: r.status, json, tekst };
  };
  const dJr = await up('financieel', 'jaarrekening-2025-synth.txt', 'Synthetische jaarrekening 2025. Omzet 1.250.000.');
  const jrId = dJr.json.doc_id || dJr.json.id;
  ck('adviseur importeert een financieel bewijsstuk (zonder AI)', dJr.status === 200 && !!jrId, dJr.status + ' ' + dJr.tekst);
  const vf = await api('POST', '/mna/financieel/verifieer/' + T, { tussen: T, body: { fase_id: 'financieel', veld_label: 'Omzet laatste boekjaar', document_id: jrId, bevestigde_waarde: '1250000' } });
  ck('adviseur verifieert op eigen naam met bewijsstuk', vf.status === 200 && vf.json.status === 'geverifieerd', vf.status + ' ' + vf.tekst);
  const hk = await api('GET', '/mna/financieel/herkomst/' + T + '?fase=financieel', { tussen: T });
  const veld = (hk.json.velden || []).find((x) => x.veld_label === 'Omzet laatste boekjaar') || (hk.json.velden && hk.json.velden['Omzet laatste boekjaar']);
  ck('herkomst: geverifieerd door de adviseur, nooit namens verkoper of koper', hk.status === 200 && veld && veld.status === 'geverifieerd' && veld.invoerder_rol === 'adviseur' && /Synth Adviseur/.test(veld.geverifieerd_door || '') && veld.bewijs_document_id === jrId, hk.tekst);

  // ── IM: delen, ter goedkeuring, extern akkoord registreren ──
  const imOp = await api('POST', '/mna/verkoopmemorandum/opslaan', { tussen: T, body: { code: T, tekst: '## Profiel\nSynthetisch adviesbureau met een vaste klantenkring.\n\n## Transactie\nVerkoop van alle aandelen.' } });
  ck('adviseur legt het IM vast (handmatig, zonder AI)', imOp.status === 200, imOp.status + ' ' + imOp.tekst);
  const dAk = await up('juridisch', 'akkoord-verkoper-getekend-synth.txt', 'Synthetisch: IM akkoord, getekend retour per post.');
  const akId = dAk.json.doc_id || dAk.json.id;
  const rev = async () => (await api('GET', '/mna/im-review?code=' + T, { tussen: T })).json.rev;
  const dl = await api('POST', '/mna/im-review/deel', { tussen: T, body: { code: T, rev: await rev() || 0 } });
  ck('IM gedeeld zonder melding aan de verkoper (standaard uit)', dl.status === 200 && dl.json.mail_verstuurd !== true, dl.tekst);
  const tg = await api('POST', '/mna/im-review/ter-goedkeuring', { tussen: T, body: { code: T, rev: await rev() } });
  ck('IM ter goedkeuring zonder melding aan de verkoper', tg.status === 200 && tg.json.mail_verstuurd !== true && !!tg.json.gedeelde_sha256, tg.tekst);
  const ak = await api('POST', '/mna/im-review/akkoord-registreren', { tussen: T, body: { code: T, rev: await rev(), tekst_sha256: tg.json.gedeelde_sha256, registratie: { wijze: 'ondertekend_document', datum: '2026-12-18', naam: 'Synth Verkoper', bewijs_document_id: akId, toelichting: 'Getekend retour per post' } } });
  ck('extern akkoord geregistreerd door de adviseur met bewijsstuk (geen digitaal akkoord namens de verkoper)', ak.status === 200 && ak.json.akkoord_bron === 'geregistreerd_adviseur', ak.tekst);

  // ── Bod per brief ──
  const dBod = await up('juridisch', 'bod-per-brief-synth.txt', 'Synthetisch: indicatief bod per brief.');
  const bd = await api('POST', '/mna/begeleider/biedingen/' + V + '/registreer', { tussen: T, body: { bedrag: 1250000, toelichting: 'Indicatief bod per brief', registratie: { wijze: 'brief', datum: '2026-12-18', naam: 'Synth Koper BV', bewijs_document_id: dBod.json.doc_id || dBod.json.id } } });
  ck('bod per brief geregistreerd door de adviseur', bd.status === 200 && bd.json.bron === 'geregistreerd_adviseur', bd.tekst);

  // ── Closing ──
  const af = await api('POST', '/mna/traject/afsluiten/' + T, { tussen: T, body: {} });
  ck('closing door de adviseur: traject afgesloten met dossierexport', af.status === 200, af.status + ' ' + af.tekst.slice(0, 200));
  const na = await api('POST', '/mna/save', { tussen: T, body: { code: T, fase_id: 'financieel', data_json: { omzet3: { value: '1', label: 'Omzet laatste boekjaar' } } } });
  ck('na closing: Financieel niet meer te wijzigen', na.status === 403 || na.status === 409, na.status);
} catch (e) { ck('keten', false, e && e.stack); }
finally {
  if (V) { const weg = await api('POST', '/admin/delete/mna/' + V, { admin: true }); ck('testtraject verwijderd', weg.status === 200, weg.status + ' ' + weg.tekst.slice(0, 120)); }
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
