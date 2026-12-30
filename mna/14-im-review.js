// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// MASTER #91 fase F5 (28 okt 2026): verkopersreview van het concept-informatiememorandum (backend worker/44).
// Verkoper: ziet de gedeelde versie in het eigen dossier, geeft per onderdeel opmerkingen, reageert op
// informatieverzoeken en geeft akkoord op exact de gedeelde versie. Begeleider: deelt het concept, beoordeelt
// opmerkingen (met motivering) en biedt de bijgewerkte versie ter goedkeuring aan; dit staat in het
// verkoopmemorandum-venster (mna/04, element #imr-bg). Elke actie stuurt `rev` mee; bij 409 wordt herladen.

var IMR_STATUS_LABEL = { CONCEPT: 'Concept (nog niet gedeeld)', TER_BEOORDELING_VERKOPER: 'Ter beoordeling bij de verkoper', OPMERKINGEN_ONTVANGEN: 'Opmerkingen ontvangen',
  IN_BEWERKING: 'In bewerking bij de adviseur', TER_GOEDKEURING_VERKOPER: 'Ter goedkeuring bij de verkoper', DEFINITIEF: 'Definitief' };
var IMR_SOORT = [['tekst', 'Tekst'], ['cijfer', 'Cijfers'], ['normalisatie', 'Normalisatie'], ['grafiek', 'Grafiek'], ['foto', "Foto's"], ['transactievorm', 'Transactievorm'], ['anders', 'Anders']];
var IMR_OPM_LABEL = { open: 'Open', geaccepteerd: 'Geaccepteerd', deels: 'Deels overgenomen', afgewezen: 'Niet overgenomen', info_gevraagd: 'Adviseur vraagt om informatie', verwerkt: 'Verwerkt' };
var IMR = { scope: null, status: 'idle', data: null, bezig: false, melding: null, form: null, melden: false, regOpen: false }; // besluit Marcel 18-12-2026: externe communicatie standaard UIT

// ── KVM-075: registratie van een buiten KVM ontvangen stuk (akkoord of bod) met bewijsstuk ─────────────
// Gedeeld door het IM-akkoord (hieronder) en het biedingenpaneel (mna/04). Het bewijsstuk moet al in het dossier
// staan; de server controleert dat het bij dit traject hoort. Dit is nooit een digitaal akkoord van de externe partij.
var KVM_EXTERN_WIJZE = [['ondertekend_document', 'Ondertekend document'], ['email', 'E-mail'], ['brief', 'Brief'], ['anders_schriftelijk', 'Anders, schriftelijk']];
function kvmExternWijzeLabel(w) { for (var i = 0; i < KVM_EXTERN_WIJZE.length; i++) if (KVM_EXTERN_WIJZE[i][0] === w) return KVM_EXTERN_WIJZE[i][1]; return w || ''; }
// Eigen ophaalverzoek voor alle dossierdocumenten (zonder fase): geen renderApp, dus een geopend venster blijft staan.
var KVM_BEWIJS = { code: null, docs: [] };
window.kvmBewijsLaadDocs = function (pre) {
  if (!S.code) return;
  var code = S.code;
  fetchMetTimeout(WORKER + '/mna/document/lijst/' + encodeURIComponent(code), { method: 'GET' }, 30000)
    .then(function (r) { return r.ok ? r.json() : null; }, function () { return null; })
    .then(function (lijst) {
      if (S.code !== code || !Array.isArray(lijst)) return;
      KVM_BEWIJS = { code: code, docs: lijst.filter(function (d) { return d && d.id && !(d.verwerking_status && !d.bestand_opgeslagen); }).map(function (d) { return { id: d.id, naam: d.bestand_naam || 'Document', fase: d.fase_id || '' }; }) };
      kvmBewijsVervers(pre);
    });
};
function kvmBewijsOpties() {
  var uit = [], gezien = {}, faseNaam = {};
  if (typeof FASES !== 'undefined') FASES.forEach(function (f) { if (f && f.id) faseNaam[f.id] = f.naam || f.titel || f.id; });
  var voeg = function (id, naam, fase) { if (!id || gezien[id] || String(id).indexOf('tmp') === 0) return; gezien[id] = true; uit.push({ id: id, naam: naam || 'Document', fase: faseNaam[fase] || fase || 'dossier' }); };
  if (KVM_BEWIJS.code === S.code) KVM_BEWIJS.docs.forEach(function (d) { voeg(d.id, d.naam, d.fase); });
  if (typeof FASES !== 'undefined' && typeof DOCS !== 'undefined') FASES.forEach(function (f) { (DOCS[f.id] || []).forEach(function (d) { if (d && !d.uploading && !(d.verwerking_status && d.bestand_opgeslagen === false)) voeg(d.id, d.naam, f.id); }); });
  return uit;
}
function kvmBewijsVelden(pre, naamLabel, w) {
  w = w || {};
  var opts = kvmBewijsOpties(), vandaag = new Date().toISOString().slice(0, 10);
  var wz = w.wijze || '';
  var st = 'font-size:12px;padding:5px 6px;border:1px solid var(--border2);border-radius:var(--r);background:var(--card);color:var(--sub)';
  return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;margin-top:.4rem">'
    + '<label style="font-size:11px;color:var(--muted)">Ontvangen als<br><select id="' + pre + '-wijze" style="' + st + ';width:100%">' + KVM_EXTERN_WIJZE.map(function (x) { return '<option value="' + x[0] + '"' + (wz === x[0] ? ' selected' : '') + '>' + imrEsc(x[1]) + '</option>'; }).join('') + '</select></label>'
    + '<label style="font-size:11px;color:var(--muted)">Datum van ontvangst<br><input type="date" id="' + pre + '-datum" max="' + vandaag + '" value="' + imrEsc(w.datum || vandaag) + '" style="' + st + ';width:100%"></label>'
    + '<label style="font-size:11px;color:var(--muted)">' + imrEsc(naamLabel) + '<br><input type="text" id="' + pre + '-naam" maxlength="200" value="' + imrEsc(w.naam || '') + '" style="' + st + ';width:100%"></label>'
    + '<label style="font-size:11px;color:var(--muted)">Bewijsstuk uit het dossier<br><select id="' + pre + '-bewijs" style="' + st + ';width:100%"><option value="">Kies een document</option>'
    + opts.map(function (o) { return '<option value="' + imrEsc(o.id) + '"' + (w.bewijs_document_id === o.id ? ' selected' : '') + '>' + imrEsc(o.naam + ' (' + o.fase + ')') + '</option>'; }).join('') + '</select></label>'
    + '</div>'
    + '<div id="' + pre + '-geen" style="font-size:11px;color:var(--muted);margin-top:.3rem' + (opts.length ? ';display:none' : '') + '">Nog geen documenten gevonden. Upload het ontvangen stuk eerst in het dossier en open dit formulier daarna opnieuw.</div>'
    + '<textarea id="' + pre + '-toelichting" maxlength="2000" aria-label="Toelichting" style="' + st + ';width:100%;min-height:44px;margin-top:6px">' + imrEsc(w.toelichting || '') + '</textarea>';
}
// Ververs alleen de keuzelijst (geen hertekening, dus geen verlies van invoer of focus).
window.kvmBewijsVervers = function (pre) {
  var sel = ge(pre + '-bewijs'); if (!sel) return;
  var keuze = sel.value, opts = kvmBewijsOpties();
  sel.innerHTML = '<option value="">Kies een document</option>' + opts.map(function (o) { return '<option value="' + imrEsc(o.id) + '"' + (keuze === o.id ? ' selected' : '') + '>' + imrEsc(o.naam + ' (' + o.fase + ')') + '</option>'; }).join('');
  var hint = ge(pre + '-geen'); if (hint) hint.style.display = opts.length ? 'none' : '';
};
function kvmBewijsRuw(pre) {
  var v = function (k) { var el = ge(pre + '-' + k); return el ? String(el.value || '').trim() : ''; };
  return { wijze: v('wijze'), datum: v('datum'), naam: v('naam'), bewijs_document_id: v('bewijs'), toelichting: v('toelichting') };
}
function kvmBewijsLees(pre) {
  var r = kvmBewijsRuw(pre);
  if (!r.naam) return { fout: 'Vul in van wie het stuk afkomstig is.' };
  if (!r.bewijs_document_id) return { fout: 'Kies het bewijsstuk uit het dossier.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.datum)) return { fout: 'Vul de datum van ontvangst in.' };
  return { registratie: r };
}
function kvmRegistratieTekst(reg) {
  if (!reg) return '';
  return kvmExternWijzeLabel(reg.wijze) + (reg.datum ? ', ontvangen ' + new Date(reg.datum + 'T12:00:00').toLocaleDateString('nl-NL') : '') + (reg.naam ? ', van ' + reg.naam : '') + (reg.bewijs_naam ? ', bewijsstuk: ' + reg.bewijs_naam : '');
}

function imrEsc(v) { return v === null || v === undefined ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function imrScopeKey() { return JSON.stringify([S.code || '', S.rol || '']); }
function imrSync() { var k = imrScopeKey(); if (IMR.scope !== k) { IMR.scope = k; IMR.status = 'idle'; IMR.data = null; IMR.bezig = false; IMR.melding = null; IMR.form = null; } }
function imrHeaders() { var h = { 'Content-Type': 'application/json' }; if (isTussen()) h['x-tussen-key'] = S._bgKey || ''; return h; }
function imrOnderdelen(tekst) {
  var delen = [], huidig = { kop: 'Algemeen', regels: [] };
  String(tekst || '').split('\n').forEach(function (r) {
    var m = /^##\s+(.+)$/.exec(r.trim());
    if (m) { if (huidig.regels.join('').trim() || delen.length) delen.push(huidig); huidig = { kop: m[1].trim(), regels: [] }; }
    else huidig.regels.push(r);
  });
  delen.push(huidig);
  return delen.filter(function (d) { return d.kop !== 'Algemeen' || d.regels.join('').trim(); });
}
function imrHerteken() {
  if (isTussen()) { imrBgTeken(); return; }
  var f = (typeof FASES !== 'undefined' && FASES[S.fase]) || null, bewaard = [];
  if (f && f.dataFields) f.dataFields.forEach(function (df) { var el = ge('df_' + df.id); if (el && typeof el.value === 'string') bewaard.push([df.id, veldInvoer(el)]); });
  renderApp();
  bewaard.forEach(function (b) { var el = ge('df_' + b[0]); if (el && el.value !== b[1]) el.value = b[1]; });
}
function imrLaad() {
  imrSync();
  if (!S.code || !(isVerkoper() || isTussen()) || IMR.status === 'laden') return Promise.resolve();
  var scope = IMR.scope;
  IMR.status = 'laden';
  return fetchMetTimeout(WORKER + '/mna/im-review?code=' + encodeURIComponent(S.code), { method: 'GET', headers: imrHeaders() }, 30000)
    .then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }, function () { return { s: r.status, d: null }; }); }, function () { return { s: 0, d: null }; })
    .then(function (x) {
      if (IMR.scope !== scope) return;
      if (x.s === 200 && x.d && x.d.ok === true && typeof x.d.rev === 'number') { IMR.status = 'ok'; IMR.data = x.d; }
      else if (x.s === 404) { IMR.status = 'geen'; IMR.data = null; }
      else { IMR.status = 'fout'; IMR.data = null; }
      imrHerteken();
    });
}
function imrPost(pad, body, okMelding) {
  if (IMR.bezig || !IMR.data) return;
  IMR.bezig = true; IMR.melding = null; imrHerteken();
  body.code = S.code; body.rev = IMR.data.rev;
  fetchMetTimeout(WORKER + '/mna/im-review/' + pad, { method: 'POST', headers: imrHeaders(), body: JSON.stringify(body) }, 30000)
    .then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }, function () { return { s: r.status, d: null }; }); }, function () { return { s: 0, d: null }; })
    .then(function (x) {
      IMR.bezig = false;
      if (x.s === 200 && x.d && x.d.ok === true) {
        IMR.data = x.d; IMR.form = null;
        IMR.melding = { soort: 'ok', tekst: okMelding + (x.d.mail_overgeslagen === true ? ' Er is bewust geen e-mail aan de verkoper gestuurd.' : x.d.mail_verstuurd === false && (pad === 'deel' || pad === 'ter-goedkeuring') ? ' De e-mailmelding aan de verkoper is niet verstuurd; laat het de verkoper zo nodig zelf weten.' : '') };
        if (pad === 'akkoord-registreren') { IMR.regOpen = false; IMR.regWaarden = null; }
      } else if (x.s === 409 && x.d && x.d.actueel) {
        IMR.data = Object.assign({ ok: true, rol: IMR.data.rol }, x.d.actueel);
        IMR.melding = { soort: 'fout', tekst: 'De review is intussen gewijzigd. De actuele stand staat hieronder; uw invoer is bewaard. Controleer en probeer opnieuw.' };
      } else {
        IMR.melding = { soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets opgeslagen.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) };
      }
      imrHerteken();
    });
}
function imrMeldingHtml() {
  if (!IMR.melding) return '';
  return '<div style="font-size:12px;line-height:1.6;padding:.5rem .75rem;margin-bottom:.5rem;border-radius:var(--r);border:1px solid '
    + (IMR.melding.soort === 'ok' ? 'var(--teal);background:var(--teal-bg)' : 'var(--red);background:var(--red-bg)') + '">' + imrEsc(IMR.melding.tekst) + '</div>';
}
function imrOpmerkingenVan(onderdeel) {
  var d = IMR.data; if (!d || !Array.isArray(d.opmerkingen)) return [];
  return d.opmerkingen.filter(function (o) { return o.versie_no === d.versie_no && (onderdeel === null || o.onderdeel === onderdeel); });
}
function imrOpmHtml(o, rol) {
  var dis = IMR.bezig ? ' disabled' : '';
  var h = '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.5rem .7rem;margin:.35rem 0;font-size:12px;color:var(--sub)">'
    + '<div><strong>' + imrEsc(o.onderdeel) + '</strong> &middot; ' + imrEsc((IMR_SOORT.filter(function (s) { return s[0] === o.soort; })[0] || ['', o.soort])[1]) + ' &middot; <em>' + imrEsc(IMR_OPM_LABEL[o.status] || o.status) + '</em></div>'
    + '<div style="margin-top:.25rem;white-space:pre-wrap">' + imrEsc(o.tekst) + '</div>'
    + (o.motivering ? '<div style="margin-top:.25rem;color:var(--muted)">Adviseur: ' + imrEsc(o.motivering) + '</div>' : '')
    + (o.reactie_verkoper ? '<div style="margin-top:.25rem;color:var(--muted)">Reactie verkoper: ' + imrEsc(o.reactie_verkoper) + '</div>' : '');
  if (rol === 'verkoper' && o.status === 'info_gevraagd') {
    h += '<textarea id="imr-reactie-' + imrEsc(o.id) + '" maxlength="3000" style="width:100%;min-height:48px;margin-top:.35rem;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);font-size:12px;color:var(--sub);padding:6px"' + dis + '></textarea>'
      + '<button class="btn btn-sm" style="font-size:11px;margin-top:.3rem" onclick="imrReageer(\'' + imrEsc(o.id) + '\')"' + dis + '>Reactie versturen</button>';
  }
  if (rol === 'begeleider' && ['OPMERKINGEN_ONTVANGEN', 'IN_BEWERKING'].indexOf(IMR.data.status) >= 0) {
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.4rem"><select id="imr-beoordeel-' + imrEsc(o.id) + '" style="font-size:12px"' + dis + '>'
      + ['geaccepteerd', 'deels', 'afgewezen', 'info_gevraagd', 'verwerkt'].map(function (s) { return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + imrEsc(IMR_OPM_LABEL[s]) + '</option>'; }).join('')
      + '</select><input type="text" id="imr-motivering-' + imrEsc(o.id) + '" maxlength="2000" value="' + imrEsc(o.motivering || '') + '" style="flex:1;min-width:180px;font-size:12px" aria-label="Motivering (verplicht bij deels, niet overgenomen en informatie vragen)"' + dis + '>'
      + '<button class="btn btn-sm" style="font-size:11px" onclick="imrBeoordeel(\'' + imrEsc(o.id) + '\')"' + dis + '>Vastleggen</button></div>';
  }
  return h + '</div>';
}

// ── Verkoper ────────────────────────────────────────────────────────────────────────────
window.imrOpenForm = function (i) { IMR.form = { onderdeel: i, soort: 'tekst', tekst: '' }; imrHerteken(); };
window.imrFormZet = function (veld, w) { if (IMR.form) IMR.form[veld] = w; };
window.imrVerstuurOpmerking = function () {
  if (!IMR.form || !IMR.data) return;
  var delen = imrOnderdelen(IMR.data.gedeelde_tekst);
  var onderdeel = delen[IMR.form.onderdeel] ? delen[IMR.form.onderdeel].kop : 'algemeen';
  if (!String(IMR.form.tekst || '').trim()) { IMR.melding = { soort: 'fout', tekst: 'Vul uw opmerking in.' }; imrHerteken(); return; }
  imrPost('opmerking', { onderdeel: onderdeel, soort: IMR.form.soort, tekst: IMR.form.tekst }, 'Uw opmerking is verstuurd naar uw adviseur.');
};
window.imrReageer = function (id) { var el = ge('imr-reactie-' + id); imrPost('opmerking/reageer', { id: id, reactie: el ? el.value : '' }, 'Uw reactie is verstuurd.'); };
window.imrAkkoord = function () { if (IMR.data) imrPost('akkoord', { tekst_sha256: IMR.data.gedeelde_sha256 }, 'U heeft akkoord gegeven op deze versie.'); };

function renderImReviewVerkoper() {
  imrSync();
  if (!isVerkoper()) return '';
  if (IMR.status === 'idle') { setTimeout(imrLaad, 0); return ''; }
  if (IMR.status !== 'ok' || !IMR.data || IMR.data.status === 'CONCEPT') return '';
  var d = IMR.data, dis = IMR.bezig ? ' disabled' : '';
  var magOpmerken = ['TER_BEOORDELING_VERKOPER', 'OPMERKINGEN_ONTVANGEN', 'TER_GOEDKEURING_VERKOPER'].indexOf(d.status) >= 0;
  var html = '<div class="panel" id="imr-panel" style="margin-bottom:1rem">'
    + '<div class="sec-hdr" style="margin:0">&#128220; Informatiememorandum: ' + imrEsc(IMR_STATUS_LABEL[d.status] || d.status) + '</div>'
    + '<div style="font-size:12px;color:var(--sub);line-height:1.6;margin:.4rem 0">'
    + (d.status === 'TER_GOEDKEURING_VERKOPER' ? 'Uw adviseur heeft de bijgewerkte versie ter goedkeuring met u gedeeld. Lees hem na en geef akkoord, of plaats een opmerking als er nog iets moet worden aangepast.'
      : d.status === 'DEFINITIEF' ? 'Dit is de definitieve versie. Het document wordt alleen met geïnteresseerde partijen gedeeld nadat zij een geheimhoudingsverklaring hebben getekend.'
        : 'Lees het concept na. Bij elk onderdeel kunt u een opmerking plaatsen over tekst, cijfers, normalisaties, grafieken, foto\'s of de transactievorm. Aanvullende stukken uploadt u in de betreffende fase van uw dossier.')
    + '</div>' + imrMeldingHtml();
  imrOnderdelen(d.gedeelde_tekst).forEach(function (o, i) {
    html += '<div style="border-top:1px solid var(--border);padding:.6rem 0">'
      + '<div style="font-weight:600;color:var(--head);font-size:13px">' + imrEsc(o.kop) + '</div>'
      + '<div style="font-size:12px;color:var(--sub);white-space:pre-wrap;line-height:1.6;margin:.3rem 0">' + imrEsc(o.regels.join('\n').trim()) + '</div>'
      + imrOpmerkingenVan(o.kop).map(function (x) { return imrOpmHtml(x, 'verkoper'); }).join('');
    if (magOpmerken) {
      if (IMR.form && IMR.form.onderdeel === i) {
        html += '<div style="margin-top:.4rem"><select style="font-size:12px" onchange="imrFormZet(\'soort\',this.value)"' + dis + '>' + IMR_SOORT.map(function (s) { return '<option value="' + s[0] + '"' + (IMR.form.soort === s[0] ? ' selected' : '') + '>' + imrEsc(s[1]) + '</option>'; }).join('') + '</select>'
          + '<textarea maxlength="3000" aria-label="Uw opmerking bij dit onderdeel" style="width:100%;min-height:60px;margin-top:.3rem;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);font-size:12px;color:var(--sub);padding:6px" oninput="imrFormZet(\'tekst\',this.value)"' + dis + '>' + imrEsc(IMR.form.tekst) + '</textarea>'
          + '<button class="btn btn-sm" style="font-size:11px;margin-top:.3rem" onclick="imrVerstuurOpmerking()"' + dis + '>' + (IMR.bezig ? 'Bezig…' : 'Opmerking versturen') + '</button></div>';
      } else html += '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="imrOpenForm(' + i + ')"' + dis + '>Opmerking bij dit onderdeel</button>';
    }
    html += '</div>';
  });
  if (d.status === 'TER_GOEDKEURING_VERKOPER' && !d.verkoper_akkoord_op) html += '<div style="margin-top:.6rem"><button class="btn" onclick="imrAkkoord()"' + dis + '>Ik ga akkoord met deze versie</button></div>';
  if (d.verkoper_akkoord_op) html += '<div style="font-size:12px;color:var(--teal);margin-top:.5rem">' + (d.akkoord_bron === 'geregistreerd_adviseur'
    ? 'Uw adviseur heeft uw akkoord geregistreerd dat buiten het platform is ontvangen (' + imrEsc(kvmRegistratieTekst(d.akkoord_registratie)) + ').'
    : 'U heeft akkoord gegeven op ' + imrEsc(new Date(d.verkoper_akkoord_op).toLocaleDateString('nl-NL')) + '.') + '</div>';
  return html + '</div>';
}

// ── Begeleider (in het verkoopmemorandum-venster van mna/04) ─────────────────────────────
window.imrBgLaad = function () { imrSync(); if (!isTussen()) return; IMR.status = 'idle'; imrLaad(); imrBgTeken(); };
window.imrDeel = function () { imrPost('deel', { verkoper_melden: IMR.melden === true }, 'Het concept is met de verkoper gedeeld.'); };
window.imrTerGoedkeuring = function () { imrPost('ter-goedkeuring', { verkoper_melden: IMR.melden === true }, 'De bijgewerkte versie is ter goedkeuring aan de verkoper aangeboden.'); };
window.imrZetMelden = function (aan) { IMR.melden = !!aan; };
window.imrRegOpen = function (open) { IMR.regOpen = !!open; IMR.melding = null; imrBgTeken(); if (open) kvmBewijsLaadDocs('imr-reg'); };
window.imrRegistreerAkkoord = function () {
  if (!IMR.data) return;
  var r = kvmBewijsLees('imr-reg');
  IMR.regWaarden = r.registratie || kvmBewijsRuw('imr-reg');
  if (r.fout) { IMR.melding = { soort: 'fout', tekst: r.fout }; imrBgTeken(); return; }
  imrPost('akkoord-registreren', { tekst_sha256: IMR.data.gedeelde_sha256, registratie: r.registratie }, 'Het akkoord van de verkoper is geregistreerd. U kunt het memorandum nu definitief vaststellen.');
};
window.imrBeoordeel = function (id) {
  var s = ge('imr-beoordeel-' + id), m = ge('imr-motivering-' + id);
  imrPost('opmerking/beoordeel', { id: id, status: s ? s.value : '', motivering: m ? m.value : '' }, 'Beoordeling vastgelegd.');
};
function imrBgTeken() {
  var el = ge('imr-bg'); if (!el) return;
  if (IMR.status === 'laden' || IMR.status === 'idle') { el.innerHTML = '<div style="font-size:12px;color:var(--muted);margin-top:1rem">Verkopersreview laden…</div>'; return; }
  if (IMR.status !== 'ok' || !IMR.data) { el.innerHTML = '<div style="font-size:12px;color:var(--red);margin-top:1rem">De verkopersreview kon niet worden geladen.</div>'; return; }
  var d = IMR.data, dis = IMR.bezig ? ' disabled' : '';
  var opm = imrOpmerkingenVan(null);
  var open = opm.filter(function (o) { return o.status === 'open' || o.status === 'info_gevraagd'; }).length;
  var h = '<div style="border-top:1px solid var(--border);margin-top:1rem;padding-top:.8rem">'
    + '<div style="font-size:11px;font-weight:600;color:#8a5a00;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.4rem">Verkopersreview &middot; ' + imrEsc(IMR_STATUS_LABEL[d.status] || d.status) + (d.versie_no ? ' &middot; versie ' + imrEsc(d.versie_no) : '') + '</div>'
    + '<div style="font-size:12px;color:var(--sub);line-height:1.6;margin-bottom:.5rem">Deel het opgeslagen concept met de verkoper. De verkoper reageert per onderdeel; u beoordeelt elke opmerking. Definitief vaststellen kan pas nadat de verkoper akkoord heeft gegeven op de versie die ter goedkeuring is aangeboden. Definitief betekent nog niet dat het document aan kopers is vrijgegeven.</div>'
    + imrMeldingHtml();
  if (['CONCEPT', 'IN_BEWERKING', 'OPMERKINGEN_ONTVANGEN', 'TER_BEOORDELING_VERKOPER'].indexOf(d.status) >= 0) h += '<label style="display:block;font-size:12px;color:var(--sub);margin-bottom:.4rem"><input type="checkbox" data-testid="imr-melden" onchange="imrZetMelden(this.checked)"' + (IMR.melden === true ? ' checked' : '') + dis + '> De verkoper per e-mail laten weten dat er een versie klaarstaat (standaard uit; alleen aanzetten als de verkoper zelf in het platform meekijkt)</label>';
  if (['CONCEPT', 'IN_BEWERKING', 'OPMERKINGEN_ONTVANGEN'].indexOf(d.status) >= 0) h += '<button class="btn-ghost btn-sm" style="margin-right:6px" onclick="imrDeel()"' + dis + '>' + (d.status === 'CONCEPT' ? 'Concept delen met de verkoper' : 'Opnieuw delen ter beoordeling') + '</button>';
  if (['IN_BEWERKING', 'OPMERKINGEN_ONTVANGEN', 'TER_BEOORDELING_VERKOPER'].indexOf(d.status) >= 0) h += '<button class="btn-ghost btn-sm" onclick="imrTerGoedkeuring()"' + (dis || (open ? ' disabled' : '')) + '>Ter goedkeuring aanbieden</button>' + (open ? ' <span style="font-size:11px;color:var(--muted)">(' + open + ' opmerking(en) nog open)</span>' : '');
  if (d.status === 'TER_GOEDKEURING_VERKOPER' || d.status === 'DEFINITIEF') {
    if (d.verkoper_akkoord_op) h += '<div style="font-size:12px;color:var(--teal)" data-testid="imr-akkoord-status">' + (d.akkoord_bron === 'geregistreerd_adviseur'
      ? 'Akkoord van de verkoper <strong>geregistreerd door de adviseur</strong>, buiten het platform ontvangen (' + imrEsc(kvmRegistratieTekst(d.akkoord_registratie)) + '). Dit is geen digitaal akkoord van de verkoper.'
      : 'De verkoper heeft zelf digitaal akkoord gegeven op ' + imrEsc(new Date(d.verkoper_akkoord_op).toLocaleDateString('nl-NL')) + '.') + (d.status === 'TER_GOEDKEURING_VERKOPER' ? ' U kunt het memorandum nu definitief vaststellen.' : '') + '</div>';
    else {
      h += '<div style="font-size:12px;color:var(--muted)">Wacht op akkoord van de verkoper. Heeft de verkoper buiten het platform akkoord gegeven, bijvoorbeeld per brief of e-mail? Registreer dat dan hieronder met het ontvangen stuk als bewijs.</div>';
      if (!IMR.regOpen) h += '<button class="btn-ghost btn-sm" style="margin-top:.4rem" data-testid="imr-reg-open" onclick="imrRegOpen(true)"' + dis + '>Akkoord van de verkoper registreren (buiten het platform ontvangen)</button>';
      else h += '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.6rem;margin-top:.4rem" data-testid="imr-reg-form">'
        + '<div style="font-size:12px;font-weight:600;color:var(--head)">Akkoord verkoper registreren</div>'
        + '<div style="font-size:11px;color:var(--muted);line-height:1.5">U legt vast dat de verkoper buiten het platform akkoord heeft gegeven op versie ' + imrEsc(d.versie_no) + '. Het akkoord wordt zichtbaar als "geregistreerd door de adviseur", niet als digitaal akkoord van de verkoper.</div>'
        + kvmBewijsVelden('imr-reg', 'Akkoord gegeven door', IMR.regWaarden)
        + '<div style="margin-top:.4rem"><button class="btn btn-sm" data-testid="imr-reg-opslaan" onclick="imrRegistreerAkkoord()"' + dis + '>' + (IMR.bezig ? 'Bezig…' : 'Akkoord registreren') + '</button> <button class="btn-ghost btn-sm" onclick="imrRegOpen(false)"' + dis + '>Annuleren</button></div></div>';
    }
  }
  h += opm.length ? opm.map(function (o) { return imrOpmHtml(o, 'begeleider'); }).join('') : '';
  el.innerHTML = h + '</div>';
}
