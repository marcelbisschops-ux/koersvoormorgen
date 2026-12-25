// adv-analist.js — V104 (GO Marcel 25-12-2026): beperkte dossiergebonden analistentoegang in de bestaande werkruimte.
// De server bepaalt de rechten (worker/88-analist.js). Dit scherm toont alleen wat de server geeft en krijgt van
// toegewezen dossiers nooit een dossiernummer of code.
var AN = { mijn: null, acties: null, eigen: null, gekozen: '', beheer: null, docs: null, melding: null, bezig: false, idem: {}, tekst: {}, inzage: {}, im: {} };
var AN_EIGENAAR = null;

function anSchoon() {
  if (AN_EIGENAAR !== G.token) { AN = { mijn: null, acties: null, eigen: null, gekozen: '', beheer: null, docs: null, melding: null, bezig: false, idem: {}, tekst: {}, inzage: {}, im: {} }; AN_EIGENAAR = G.token; }
}
function anToon() {
  anSchoon();
  VIEW = 'wr-analist';
  anTeken();
  anLaad();
}
function anLaad() {
  var tok = G.token;
  Promise.all([wrApi('GET', '/mna/analist/mijn'), wrApi('GET', '/mna/werkruimte/mijn-acties'), wrApi('GET', '/mna/werkruimte/overleg')]).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-analist') return;
    AN.mijn = r[0].status === 200 ? r[0].json.dossiers || [] : false;
    AN.acties = r[1].status === 200 ? (r[1].json.acties || []).filter(function (a) { return a.toegang_id; }) : false;
    AN.eigen = r[2].status === 200 ? r[2].json.mandaten || [] : false;
    anTeken();
  });
}
function anLaadBeheer() {
  var tok = G.token, id = AN.gekozen;
  AN.beheer = null; AN.docs = null;
  anTeken();
  if (!id) return;
  wrApi('GET', '/mna/analist/toewijzingen?traject_id=' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-analist' || AN.gekozen !== id) return;
    AN.beheer = r.status === 200 ? r.json : { fout: r.json.error || 'Kon niet worden geladen.' };
    anTeken();
  });
  wrApi('GET', '/mna/analist/documenten?traject_id=' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-analist' || AN.gekozen !== id) return;
    AN.docs = r.status === 200 ? r.json.documenten || [] : false;
    anTeken();
  });
}
// Documenten voor de medewerker: standaard niets; jij geeft per document vrij en trekt weer in (de server bepaalt wat vrij te geven is).
function anVrij(docId, vrij) {
  anDoe('/mna/analist/document-vrij', { traject_id: AN.gekozen, doc_id: docId, vrij: !!vrij }, vrij ? 'Document vrijgegeven voor de medewerker.' : 'Vrijgave ingetrokken.');
}
function anDocBlok() {
  if (AN.docs === null) return '<div class="wr-leeg">Documenten laden…</div>';
  if (AN.docs === false) return '<div class="wr-leeg">De documenten konden niet worden geladen.</div>';
  return '<h3>Documenten voor de medewerker</h3><div class="wr-sub">Standaard ziet de medewerker geen documenten. Geef hier per document vrij wat de medewerker mag inzien en downloaden. Een nieuwe versie moet je opnieuw vrijgeven.</div>'
    + (AN.docs.map(function (x) {
      return '<div class="wr-regel" data-testid="an-vrijgave"><span>' + wrEsc(x.naam) + ' <span class="wr-sub">' + wrEsc(AN_FASEN[x.fase_id] || x.fase_id) + (x.vrij ? ', vrijgegeven' : '') + '</span></span> '
        + '<button type="button" class="btn-outline"' + (AN.bezig ? ' disabled' : '') + ' onclick="anVrij(\'' + wrEsc(x.doc_id) + '\',' + (x.vrij ? 'false' : 'true') + ')">' + (x.vrij ? 'Intrekken' : 'Vrijgeven') + '</button></div>';
    }).join('') || '<div class="wr-leeg">Er zijn geen documenten die vrijgegeven kunnen worden.</div>');
}
function anMeld(soort, tekst) { AN.melding = { soort: soort, tekst: tekst }; }
// Eén schrijfactie tegelijk; bij een fout blijft de invoer staan.
function anDoe(pad, body, gelukt, daarna) {
  if (AN.bezig) return;
  var tok = G.token;
  AN.bezig = true; AN.melding = null; anTeken();
  wrApi('POST', pad, body).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    AN.bezig = false;
    if (r.status === 200 && r.json.ok) { anMeld('ok', gelukt); if (daarna) daarna(); }
    else anMeld('fout', r.status === 0 ? 'Geen verbinding met de server; niet bekend of dit is vastgelegd. Ververs en controleer.' : (r.json.error || 'Niet gelukt.'));
    if (VIEW === 'wr-analist') { anTeken(); anLaad(); if (AN.gekozen) anLaadBeheer(); }
  });
}
function anActieKlaar(toegangId, actieId, rev) {
  anDoe('/mna/analist/actie', { toegang_id: toegangId, actie_id: actieId, status: 'klaar', rev: rev }, 'Actie afgerond.');
}
function anOverdragen(ev, toegangId) {
  ev.preventDefault();
  var titel = String(ev.target.titel.value || '').trim();
  if (!titel) { anMeld('fout', 'Vul in wat je overdraagt.'); anTeken(); return false; }
  AN.idem[toegangId] = AN.idem[toegangId] || wrIdem();
  anDoe('/mna/analist/overdracht', { toegang_id: toegangId, titel: titel, idem: AN.idem[toegangId] }, 'Overgedragen aan de adviseur.', function () { delete AN.idem[toegangId]; delete AN.tekst[toegangId]; });
  return false;
}
function anKies(id) { AN.gekozen = id; AN.melding = null; anLaadBeheer(); }
function anGeef(ev) {
  ev.preventDefault();
  var wie = ev.target.gebruiker.value;
  if (!wie) { anMeld('fout', 'Kies een medewerker.'); anTeken(); return false; }
  anDoe('/mna/analist/toewijzen', { traject_id: AN.gekozen, gebruiker_id: wie }, 'Toegang gegeven.');
  return false;
}
function anTrekIn(toegangId) { anDoe('/mna/analist/intrekken', { toegang_id: toegangId }, 'Toegang ingetrokken.'); }

var AN_FASEN = { financieel: 'Financieel', commercieel: 'Commercieel', partner: 'Partners en personeel', compliance: 'Compliance', it: 'IT', juridisch: 'Juridisch en fiscaal', strategisch: 'Strategisch' };
// Intake en documenten van een toegewezen dossier: alleen lezen. Elke keer vers van de server, zodat intrekken direct werkt.
function anBekijk(toegangId) {
  if (AN.inzage[toegangId]) { delete AN.inzage[toegangId]; anTeken(); return; }
  var tok = G.token;
  AN.inzage[toegangId] = { laden: true };
  anTeken();
  wrApi('GET', '/mna/analist/dossier?toegang_id=' + encodeURIComponent(toegangId)).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-analist' || !AN.inzage[toegangId]) return;
    AN.inzage[toegangId] = r.status === 200 ? r.json : { fout: r.json.error || 'Kon niet worden geladen.' };
    anTeken();
  });
}
function anDownload(toegangId, docId) {
  var tok = G.token;
  fetchMetTimeout(WORKER + '/mna/analist/document?toegang_id=' + encodeURIComponent(toegangId) + '&doc_id=' + encodeURIComponent(docId), { headers: { 'x-gebruiker-token': G.token }, cache: 'no-store' }, 60000).then(function (r) {
    if (!r.ok) throw new Error('geweigerd');
    var cd = r.headers.get('Content-Disposition') || '', d = AN.inzage[toegangId];
    var doc = d && (d.documenten || []).filter(function (x) { return x.doc_id === docId; })[0];
    return r.blob().then(function (b) {
      if (!wrZelfdeSessie(tok)) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = (doc && doc.naam) || (/filename="([^"]+)"/.exec(cd) || [])[1] || 'document';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });
  }).catch(function () { if (wrZelfdeSessie(tok)) { anMeld('fout', 'Downloaden is niet gelukt. Ververs de pagina; de toegang kan zijn ingetrokken.'); anTeken(); } });
}
function anInzage(toegangId) {
  var d = AN.inzage[toegangId];
  if (!d) return '';
  if (d.laden) return '<div class="wr-leeg">Laden…</div>';
  if (d.fout) return '<div class="wr-leeg">' + wrEsc(d.fout) + '</div>';
  var velden = (d.fasen || []).map(function (f) {
    return '<details data-testid="an-fase"><summary>' + wrEsc(AN_FASEN[f.fase_id] || f.fase_id) + ' (' + f.velden.length + ')</summary><div class="wr-tabel-wrap"><table class="wr-tabel"><tbody>' + f.velden.map(function (v) {
      return '<tr><td>' + wrEsc(v.label) + '</td><td>' + wrEsc(v.waarde) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
  }).join('') || '<div class="wr-leeg">Nog geen intakegegevens ingevuld.</div>';
  var docs = (d.documenten || []).map(function (x) {
    return '<div class="wr-regel" data-testid="an-document"><span>' + wrEsc(x.naam) + ' <span class="wr-sub">' + wrEsc(AN_FASEN[x.fase_id] || x.fase_id) + '</span></span> '
      + '<button type="button" class="btn-outline" onclick="anDownload(\'' + wrEsc(toegangId) + '\',\'' + wrEsc(x.doc_id) + '\')">Downloaden</button>'
      + (x.analyse ? '<details><summary>Documentanalyse</summary><div style="white-space:pre-wrap">' + wrEsc(x.analyse) + '</div></details>' : '') + '</div>';
  }).join('') || '<div class="wr-leeg">Nog geen documenten vrijgegeven door de adviseur.</div>';
  return '<div data-testid="an-inzage"><h3>Intake</h3>' + velden + '<h3>Documenten</h3>' + docs + '</div>';
}
// Verstrekken van een vastgesteld informatiememorandum (correctie Marcel 25-12). De server kiest ontvanger en voorwaarden.
function anIm(toegangId) {
  if (AN.im[toegangId]) { delete AN.im[toegangId]; anTeken(); return; }
  anLaadIm(toegangId);
}
function anLaadIm(toegangId) {
  var tok = G.token;
  AN.im[toegangId] = { laden: true };
  anTeken();
  wrApi('GET', '/mna/analist/im?toegang_id=' + encodeURIComponent(toegangId)).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-analist' || !AN.im[toegangId]) return;
    AN.im[toegangId] = r.status === 200 ? r.json : { fout: r.json.error || 'Kon niet worden geladen.' };
    anTeken();
  });
}
function anVerstrek(ev, toegangId, kandidaatId) {
  ev.preventDefault();
  if (!ev.target.bevestigd.checked) { anMeld('fout', 'Vink eerst de bevestiging aan.'); anTeken(); return false; }
  anDoe('/mna/analist/im/verstrekken', { toegang_id: toegangId, kandidaat_id: kandidaatId, bevestigd: true }, 'Verstrekking vastgelegd. De adviseur ziet haar in het verstrekregister, met de status van de verzending.', function () { delete AN.im[toegangId]; });
  return false;
}
function anImBlok(toegangId) {
  var d = AN.im[toegangId];
  if (!d) return '';
  if (d.laden) return '<div class="wr-leeg">Laden…</div>';
  if (d.fout) return '<div class="wr-leeg">' + wrEsc(d.fout) + '</div>';
  if (!d.im.gereed) return '<div class="wr-leeg" data-testid="an-im">' + wrEsc(d.im.reden) + ' Vaststellen doet de adviseur.</div>';
  return '<div data-testid="an-im"><div class="wr-sub">Vastgestelde versie ' + wrEsc(d.im.versie) + '. Alleen contactpersonen met een vastgelegde NDA staan hieronder.</div>'
    + ((d.ontvangers || []).map(function (o) {
      return '<form class="wr-form" onsubmit="return anVerstrek(event,\'' + wrEsc(toegangId) + '\',\'' + wrEsc(o.kandidaat_id) + '\')"><span>' + wrEsc(o.kandidaat) + ': ' + wrEsc(o.contact) + ' (' + wrEsc(o.email) + ')</span>'
        + '<label><input type="checkbox" name="bevestigd"> Ik bevestig deze verstrekking</label><button class="btn" type="submit"' + (AN.bezig ? ' disabled' : '') + '>Verstrekken</button></form>';
    }).join('') || '<div class="wr-leeg">Er is nog geen kandidaat met een vastgelegde NDA.</div>') + '</div>';
}
function anMijnBlok() {
  if (AN.mijn === null || AN.acties === null) return '<div class="wr-leeg">Laden…</div>';
  if (AN.mijn === false) return '<div class="wr-leeg">Kon niet worden geladen. Ververs de pagina.</div>';
  if (!AN.mijn.length) return '<div class="wr-leeg">Er zijn geen dossiers aan jou toegewezen.</div>';
  return AN.mijn.map(function (d) {
    var acties = (AN.acties || []).filter(function (a) { return a.toegang_id === d.toegang_id; });
    var lijst = AN.acties === false ? '<div class="wr-leeg">Acties konden niet worden geladen.</div>' : (acties.length ? acties.map(function (a) {
      return '<div class="wr-regel" data-testid="an-actie"><span>' + wrEsc(a.titel) + (a.deadline ? ' <span class="wr-sub">deadline ' + wrEsc(a.deadline) + '</span>' : '') + '</span> '
        + '<button type="button" class="btn-outline"' + (AN.bezig ? ' disabled' : '') + ' onclick="anActieKlaar(\'' + wrEsc(d.toegang_id) + '\',\'' + wrEsc(a.id) + '\',' + Number(a.rev) + ')">Afronden</button></div>';
    }).join('') : '<div class="wr-leeg">Geen open acties op jouw naam.</div>');
    return '<div class="wr-paneel" data-testid="an-dossier"><h2 class="wr-titel" style="font-size:1.05rem">' + wrEsc(d.naam) + '</h2><div class="wr-sub">Adviseur: ' + wrEsc(d.adviseur) + '</div>'
      + '<p><button type="button" class="btn-outline" onclick="anBekijk(\'' + wrEsc(d.toegang_id) + '\')">' + (AN.inzage[d.toegang_id] ? 'Dossier sluiten' : 'Dossier bekijken') + '</button> <button type="button" class="btn-outline" onclick="anIm(\'' + wrEsc(d.toegang_id) + '\')">' + (AN.im[d.toegang_id] ? 'Verstrekken sluiten' : 'Memorandum verstrekken') + '</button></p>' + anInzage(d.toegang_id) + anImBlok(d.toegang_id) + lijst
      + '<form class="wr-form" onsubmit="return anOverdragen(event,\'' + wrEsc(d.toegang_id) + '\')"><label>Intern overdragen aan de adviseur<input name="titel" maxlength="200" value="' + wrEsc(AN.tekst[d.toegang_id] || '') + '" oninput="AN.tekst[\'' + wrEsc(d.toegang_id) + '\']=this.value"></label>'
      + '<button class="btn" type="submit"' + (AN.bezig ? ' disabled' : '') + '>Overdragen</button></form></div>';
  }).join('');
}
function anBeheerBlok() {
  if (!Array.isArray(AN.eigen) || !AN.eigen.length) return '';
  var h = '<div class="wr-paneel" data-testid="an-beheer"><h2 class="wr-titel" style="font-size:1.05rem">Toegang geven aan een medewerker</h2>'
    + '<div class="wr-sub">Per dossier. De medewerker ziet de eigen acties van dit dossier en kan intern overdragen. Een door jou vastgesteld memorandum kan de medewerker verstrekken aan een contactpersoon met een vastgelegde NDA. Vrijgeven, tekenen en financiën horen er niet bij.</div>'
    + '<div class="wr-form"><label>Dossier<select onchange="anKies(this.value)"><option value="">Kies een dossier</option>' + AN.eigen.map(function (m) {
      return '<option value="' + wrEsc(m.id) + '"' + (m.id === AN.gekozen ? ' selected' : '') + '>' + wrEsc(m.naam) + '</option>';
    }).join('') + '</select></label></div>';
  if (AN.gekozen) {
    var b = AN.beheer;
    if (!b) h += '<div class="wr-leeg">Laden…</div>';
    else if (b.fout) h += '<div class="wr-leeg">' + wrEsc(b.fout) + '</div>';
    else {
      var naam = function (id) { var l = (b.leden || []).filter(function (x) { return x.id === id; })[0]; return l ? l.naam : 'Medewerker'; };
      h += (b.toegang || []).map(function (t) {
        return '<div class="wr-regel" data-testid="an-toegang"><span>' + wrEsc(naam(t.gebruiker_id)) + '</span> <button type="button" class="btn-outline"' + (AN.bezig ? ' disabled' : '') + ' onclick="anTrekIn(\'' + wrEsc(t.toegang_id) + '\')">Intrekken</button></div>';
      }).join('') || '<div class="wr-leeg">Nog niemand heeft toegang.</div>';
      var vrij = (b.leden || []).filter(function (l) { return !(b.toegang || []).some(function (t) { return t.gebruiker_id === l.id; }); });
      h += vrij.length ? '<form class="wr-form" onsubmit="return anGeef(event)"><label>Medewerker<select name="gebruiker"><option value="">Kies een medewerker</option>' + vrij.map(function (l) { return '<option value="' + wrEsc(l.id) + '">' + wrEsc(l.naam) + '</option>'; }).join('')
        + '</select></label><button class="btn" type="submit"' + (AN.bezig ? ' disabled' : '') + '>Toegang geven</button></form>' : '<div class="wr-sub">Geen andere medewerkers om toe te voegen.</div>';
      h += anDocBlok();
    }
  }
  return h + '</div>';
}
function anTeken() {
  var meld = AN.melding ? '<div class="wr-melding ' + (AN.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '" role="status">' + wrEsc(AN.melding.tekst) + '</div>' : '';
  wrPagina('analist', '<div class="wr-kop"><h1 class="wr-titel">Toegewezen dossiers</h1><div class="wr-sub">Dossiers waarvoor je uitdrukkelijk toegang hebt gekregen.</div></div>' + meld + anMijnBlok() + anBeheerBlok());
}
