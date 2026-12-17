// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// [Historie; vervangen door de regeling hieronder op 11-12-2026] Reliance-bevestiging vóór printen/bekijken (12 sep 2026, Marcel — harde eis): de disclaimer stond
// voorheen vast onder elk geprint document, wat het onbruikbaar maakte om een schone versie aan een
// cliënt/derde te geven. Nu: een eenmalige pop-up per print-actie die de bevestiging in de database
// vastlegt (secAuditLog → /mna/audit, zelfde mechanisme als elders), i.p.v. permanente tekst in het
// printvenster zelf. Geldt voor ELK documenttype dat via printDoc() gaat — één centraal aanroeppunt,
// dus geen los mechanisme per documenttype nodig (Foutpropagatie-check). Raakt uitsluitend het
// print-/bekijkvenster van de adviseur; de daadwerkelijk VERSTUURDE kopie (e-mail/Signhost, backend
// maakPDF()/maakDocEmail()) behoudt de voettekst ongewijzigd — dat is een formele, aan een echte
// tegenpartij verstrekte kopie, een ander vraagstuk dan dit scherm-/printgebruik door de adviseur zelf.
// N-159 (besluit Marcel 19-11-2026): ook de printknoppen van schermrapporten lopen via dezelfde kennisname-pop-up
// (eenmalig per sessie, elke print gelogd). De pop-up is weg vóór window.print(), dus de rapportinhoud blijft gelijk.
// Acceptatie 11-12-2026 (Marcel): kennisname bij genereren of definitief maken, niet bij printen/bekijken.
// - Genereren/definitief maken (begeleider): eenmalig per sessie een kennisname van de vaste disclaimer, op naam van
//   de ingelogde gebruiker (geen naamveld). Vastgelegd als 'reliance_kennisname' in mna_audit.
// - Printen/bekijken: geen pop-up en geen naaminvoer meer; elke print wordt nog steeds vastgelegd als
//   'reliance_bevestiging' op naam van de ingelogde gebruiker. De pop-up stond vóór window.print(); de afdruk zelf
//   verandert dus niet. Verstuurde kopieën (backend) houden hun voettekst ongewijzigd.
function ingelogdeIdentiteit() {
  var t = (S && S.traject) || {};
  var rol = (S && S.rol) || '';
  var label = { tussenpersoon: 'begeleider', verkoper: 'verkoper', koper: 'koper' }[rol] || rol || 'gebruiker';
  var naam = rol === 'tussenpersoon' ? (t.begeleider_naam || t.begeleider_email)
    : rol === 'verkoper' ? (t.tekenbevoegde_naam || t.contact_naam || t.contact_email)
    : rol === 'koper' ? (t.koper_contact || t.koper_naam || t.koper_email) : '';
  naam = String(naam || '').trim().slice(0, 120);
  return naam ? naam + ' (' + label + ')' : label;
}
// De bevestiging geldt uitsluitend binnen deze login, gebruikersidentiteit, rol en dossiersleutel.
// Houd de binding buiten S: geen sleutel of sessiegegevens in opgeslagen trajectdata.
var _kennisnameBezig = null, _kennisnameAkkoord = null;
function kennisnameContext() {
  var staat = S, code = S.code, rol = S.rol, sleutel = S._bgKey, wie = ingelogdeIdentiteit();
  var identiteit = function () {
    var t = S.traject || {};
    return [t.begeleider_email, t.begeleider_id, S.gebruiker_id, typeof SEC !== 'undefined' && SEC.loginAt];
  };
  var gebruiker = identiteit();
  return { wie: wie, geldig: function () {
    return S === staat && S.code === code && S.rol === rol && S._bgKey === sleutel && S.screen !== 'login'
      && ingelogdeIdentiteit() === wie && identiteit().every(function (v, i) { return v === gebruiker[i]; })
      && (typeof SEC === 'undefined' || !SEC.loginAt || Date.now() < SEC.loginAt + SEC.SESSION_MS);
  }};
}
function resetKennisname() {
  if (_kennisnameBezig) _kennisnameBezig.stop();
  _kennisnameAkkoord = null;
  if (S) delete S._kennisnameGeneratie;
}
function kennisnameNodigVoor(url, opts) {
  if (_kennisnameBezig && !_kennisnameBezig.context.geldig()) resetKennisname();
  if (_kennisnameAkkoord && !_kennisnameAkkoord.geldig()) resetKennisname();
  if (!S || !S.code || S.rol !== 'tussenpersoon' || _kennisnameAkkoord) return false;
  if (!opts || String(opts.method || 'GET').toUpperCase() !== 'POST') return false;
  return /\/(genereer|rapport-genereren|finaliseer)(\?|$)/.test(String(url || ''));
}
function controleerKennisname(context) {
  if (!context || context !== _kennisnameAkkoord || !context.geldig()) throw new Error('Sessie gewijzigd. Start opnieuw.');
}
function kennisnameBijGeneratie() {
  if (_kennisnameAkkoord && _kennisnameAkkoord.geldig()) return Promise.resolve(_kennisnameAkkoord);
  if (_kennisnameBezig && _kennisnameBezig.context.geldig()) return _kennisnameBezig.belofte;
  resetKennisname();
  var context = kennisnameContext(), wie = context.wie;
  var wacht = { context: context };
  _kennisnameBezig = wacht;
  wacht.belofte = new Promise(function (klaar, weiger) {
    var ov = document.createElement('div');
    ov.id = 'kennisname-generatie';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo = document.createElement('div');
    mo.setAttribute('role', 'dialog'); mo.setAttribute('aria-modal', 'true'); mo.setAttribute('aria-labelledby', 'kennisname-titel');
    mo.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:520px;width:100%;max-height:90vh;overflow-y:auto';
    var voettekst = (typeof RELIANCE_VOETTEKST !== 'undefined') ? RELIANCE_VOETTEKST : '';
    mo.innerHTML = '<div id="kennisname-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Voordat je een document opstelt</div>'
      + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.9rem 1rem;margin-bottom:.75rem;font-size:12px;line-height:1.7;color:var(--sub);font-style:italic">' + esc(voettekst) + '</div>'
      + '<div style="font-size:12px;color:var(--mid);margin-bottom:1rem">Je kennisname wordt vastgelegd op naam van <strong>' + esc(wie) + '</strong>. Daarna kun je in deze sessie zonder onderbreking genereren, bekijken, downloaden en printen.</div>'
      + '<div style="display:flex;justify-content:flex-end"><button id="kennisname-ok" class="btn" style="font-size:12px;padding:7px 18px">&#10003; Ik heb kennisgenomen &mdash; doorgaan</button></div>';
    ov.appendChild(mo);
    document.body.appendChild(ov);
    var knop = document.getElementById('kennisname-ok');
    function sluit() {
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (_kennisnameBezig === wacht) _kennisnameBezig = null;
    }
    wacht.stop = function () {
      sluit();
      weiger(new Error('Sessie gewijzigd. Start opnieuw.'));
    };
    knop.onclick = function () {
      if (_kennisnameBezig !== wacht || !context.geldig()) return wacht.stop();
      try {
        if (typeof secAuditLog !== 'function') throw new Error('Vastlegging niet beschikbaar.');
        secAuditLog('reliance_kennisname', { moment: 'genereren', bevestigd_door: wie, wijze: 'ingelogde_identiteit' });
        if (_kennisnameBezig !== wacht || !context.geldig()) return wacht.stop();
        _kennisnameAkkoord = context;
        S._kennisnameGeneratie = wie;
        sluit();
        klaar(context);
      } catch (e) { sluit(); weiger(e); }
    };
    knop.focus();
  });
  return wacht.belofte;
}
// Afdrukken van schermrapporten: geselecteerde labels en volledige invoer in normaal afbreekbare tekst.
// Geen extra invoervelden, verborgen gegevens of bedieningsknoppen op papier.
function ruimAfdrukVeldenOp() {
  document.querySelectorAll('[data-kvm-afdrukwaarde]').forEach(function (el) { el.remove(); });
  document.querySelectorAll('.kvm-afdrukbron').forEach(function (el) { el.classList.remove('kvm-afdrukbron'); });
}
function bereidAfdrukVeldenVoor() {
  ruimAfdrukVeldenOp();
  document.querySelectorAll('#app select, #app textarea, #app input:not([type]), #app input[type="text"], #app input[type="number"]').forEach(function (el) {
    if (el.closest('[hidden], [aria-hidden="true"], .overlay, [role="dialog"], .fin-tabs, #mt-zij, #mt-balk')) return;
    if (el.hidden || getComputedStyle(el).display === 'none' || getComputedStyle(el).visibility === 'hidden') return;
    var span = document.createElement('span');
    span.setAttribute('data-kvm-afdrukwaarde', '');
    span.textContent = el.tagName === 'SELECT' ? Array.from(el.selectedOptions).map(function (o) { return o.label; }).join(', ') : el.value;
    el.after(span);
    el.classList.add('kvm-afdrukbron');
  });
}
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('beforeprint', bereidAfdrukVeldenVoor);
  window.addEventListener('afterprint', ruimAfdrukVeldenOp);
}
// KVM-037 (besluit Marcel 14-12-2026, §14): vaste gebruiksverklaring bij interne financiële analyses. Op het scherm één regel; op
// papier en in de PDF de volledige tekst, automatisch en niet uit te zetten, ook bij afdrukken via de browser. Alleen op
// schermen met analyses; transactiedocumenten (eigen printvenster) krijgen deze verklaring niet.
var PROF_AANDUIDING = 'Professioneel gebruik – beoordeling door adviseur vereist.';
var PROF_SCHERM = 'Professioneel hulpmiddel voor adviseurs en consultants. De adviseur is verantwoordelijk voor de beoordeling en toepassing van de uitkomsten.';
var PROF_RAPPORT = 'Deze rapportage is opgesteld met Koers voor Morgen als hulpmiddel ter ondersteuning van de professionele werkzaamheden van de adviseur of consultant. De berekeningen en analyses zijn primair bestemd voor intern professioneel gebruik en vormen op zichzelf geen zelfstandig financieel, fiscaal, juridisch of waarderingsadvies van Koers voor Morgen.\nDe adviseur is verantwoordelijk voor de beoordeling van de gebruikte gegevens, aannames, berekeningen en conclusies. Externe verstrekking vindt uitsluitend plaats onder verantwoordelijkheid van de adviseur, na inhoudelijke beoordeling.';
function profSchermHtml() { return '<div class="kvm-prof" data-testid="prof-scherm" style="font-size:11px;color:var(--muted);line-height:1.5;margin:.3rem 0 .6rem">' + esc(PROF_SCHERM) + '</div>'; }
function profPrintNodig() { return typeof isTussen === 'function' && isTussen() && (S.screen === 'waardering' || S.screen === 'begeleider' || !!document.getElementById('fin-panel')); }
function profPrintZet() {
  profPrintWeg();
  var app = document.getElementById('app'); if (!app || !profPrintNodig()) return;
  var d = document.createElement('div'); d.className = 'kvm-prof-print'; d.setAttribute('data-testid', 'prof-print');
  // KVM-037 criterium 10: status en versie van de analyse op papier (een concept herkenbaar als concept), en het vaste
  // kenmerk in de documenttitel: de browser schrijft die in de PDF, zodat de server een teruggeüploade afdruk herkent.
  var an = typeof finAbHuidige === 'function' ? finAbHuidige() : null;
  // Geen bepaalde analyse in beeld (bijv. het dashboard): nooit als vrijgegeven presenteren.
  var regel = an && typeof finAbPrintRegel === 'function' ? finAbPrintRegel(an) : 'Status: geen vrijgegeven analyse vastgesteld voor deze pagina. Behandel de inhoud als concept.';
  d.innerHTML = '<b>' + esc(PROF_AANDUIDING) + '</b>' + (regel ? '<p data-testid="prof-print-status"><b>' + esc(regel) + '</b></p>' : '') + '<p>' + PROF_RAPPORT.split('\n').map(esc).join('</p><p>') + '</p>';
  var doel = app.querySelector('.wrap') || app; doel.insertBefore(d, doel.firstChild);
  if (profTitelOud === null) { profTitelOud = document.title; document.title = 'KVM-INTERNE-ANALYSE – ' + (document.title || 'Koers voor Morgen'); }
  if (an && typeof secAuditLog === 'function') secAuditLog('analyse_afdruk', { analyse: an, status_regel: regel });
}
var profTitelOud = null;
function profPrintWeg() { document.querySelectorAll('.kvm-prof-print').forEach(function (x) { x.remove(); }); if (profTitelOud !== null) { document.title = profTitelOud; profTitelOud = null; } }
if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('beforeprint', profPrintZet); window.addEventListener('afterprint', profPrintWeg); }
function printSchermMetAkkoord(titel, docType) {
  toonRelianceAkkoord(titel, docType, function () { window.print(); });
}
function toonRelianceAkkoord(titel, docType, onAkkoord) {
  var wie = ingelogdeIdentiteit();
  if (typeof secAuditLog === 'function') secAuditLog('reliance_bevestiging', { document_type: docType, titel: titel, bevestigd_door: wie, wijze: 'ingelogde_identiteit', kennisname_bij_genereren: !!(typeof _kennisnameAkkoord !== 'undefined' && _kennisnameAkkoord && _kennisnameAkkoord.geldig()) });
  onAkkoord();
}
function printDoc(tekst, titel, docType) {
  toonRelianceAkkoord(titel, docType, function () { printDocNaAkkoord(tekst, titel, docType); });
}
// Definitieve MOU/LoI/NDA-print (productpunt 14, 17 okt 2026). Een definitief composerdocument werd
// altijd met CONCEPT-watermerk afgedrukt. Nu: alleen de door de backend geverifieerde printtekst
// (GET /mna/tos/document/{id}/printversie, worker/31: snapshot/manifest/canonieke hash) mag zonder
// watermerk. controleer() bindt het antwoord aan het getoonde document (id/type/status/versie), eist
// het volledige contract met 64-hex-hashes en rekent print_hash zelf na met WebCrypto. Alleen een
// resultaat van controleer() kan via print() door de bestaande reliance-/printflow; de vrijgave van het
// watermerk is eenmalig en wordt synchroon vlak vóór printDocNaAkkoord() gezet en daarin verbruikt.
// Een docType of titel alleen schakelt het watermerk dus nooit uit. Iedere fout → geen print.
var printTosDefinitief = (function () {
  var STATUS = { exported: 'gefinaliseerd', verstuurd: 'verstuurd', goedgekeurd: 'goedgekeurd door beide partijen' };
  var TYPES = { mou: true, loi: true, nda: true };
  var MELDING = {
    toegang: 'U heeft geen toegang tot de definitieve printversie van dit document. Er is niets afgedrukt.',
    conflict: 'De definitieve versie van dit document kon niet worden bevestigd. Er is geen definitieve PDF gemaakt.',
    onbeschikbaar: 'De definitieve printversie kan nu niet worden gecontroleerd. Probeer het later opnieuw. Er is niets afgedrukt.',
    ongeldig: 'De definitieve printversie kon niet worden geverifieerd. Er is geen definitieve PDF gemaakt.',
    type: 'Een definitieve printversie bestaat alleen voor MOU, LoI en NDA. Er is niets afgedrukt.',
    verouderd: 'Het document is intussen gewijzigd. Er is niets afgedrukt; open het document opnieuw.',
    browser: 'De definitieve printversie kan in deze browser niet worden gecontroleerd. Er is niets afgedrukt.'
  };
  var geverifieerd = typeof WeakSet === 'function' ? new WeakSet() : null;
  var vrijgave = null;
  var isHash = function (h) { return typeof h === 'string' && /^[0-9a-f]{64}$/.test(h); };
  var fout = function (k) { return { ok: false, fout: MELDING[k] }; };
  async function sha256Hex(t) {
    if (typeof crypto === 'undefined' || !crypto || !crypto.subtle || typeof crypto.subtle.digest !== 'function' || typeof TextEncoder !== 'function') return null;
    try {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    } catch (e) { return null; }
  }
  // antw: {status, ok, json} van bgMouApi; verwacht: {id, doc_type, status, version} van het getoonde document.
  async function controleer(antw, verwacht) {
    if (!geverifieerd || !verwacht || !TYPES[verwacht.doc_type]) return fout('type');
    if (!STATUS.hasOwnProperty(verwacht.status)) return fout('conflict');
    if (!antw || !antw.ok) {
      var st = antw ? antw.status : 0;
      if (st === 401 || st === 403) return fout('toegang');
      if (st === 409) return fout('conflict');
      if (st === 0 || st >= 500) return fout('onbeschikbaar');
      return fout('ongeldig');
    }
    var j = antw.json, d = j && j.document;
    if (!j || j.ok !== true || !d || typeof d !== 'object') return fout('ongeldig');
    if (typeof d.id !== 'string' || d.id !== String(verwacht.id) || d.doc_type !== verwacht.doc_type) return fout('ongeldig');
    if (!STATUS.hasOwnProperty(d.status) || typeof d.version !== 'number' || !Number.isInteger(d.version) || d.version < 2) return fout('ongeldig');
    if (d.status !== verwacht.status || d.version !== Number(verwacht.version)) return fout('verouderd');
    if (typeof j.titel !== 'string' || typeof j.printtekst !== 'string' || !j.printtekst.trim()) return fout('ongeldig');
    if (!isHash(j.print_hash) || !isHash(j.content_hash) || !isHash(j.manifest_hash)) return fout('ongeldig');
    var h = await sha256Hex(j.printtekst);
    if (h === null) return fout('browser');
    if (h !== j.print_hash) return fout('ongeldig');
    var res = Object.freeze({ ok: true, tekst: j.printtekst, docType: d.doc_type, status: d.status, version: d.version, statusLabel: STATUS[d.status] });
    geverifieerd.add(res);
    return res;
  }
  // Alleen zichtbare metadata: definitief, versie en status — geen id's, hashes of referenties.
  // nogGeldig() wordt in de reliance-callback opnieuw gevraagd (documentwissel/uitloggen/nieuwere versie).
  function print(res, titel, nogGeldig) {
    if (!res || !geverifieerd || !geverifieerd.has(res)) return false;
    var titelDef = titel + ' (definitief &mdash; versie ' + res.version + ', ' + res.statusLabel + ')';
    toonRelianceAkkoord(titelDef, res.docType, function () {
      if (typeof nogGeldig === 'function' && !nogGeldig()) return;
      vrijgave = { tekst: res.tekst, docType: res.docType };
      try { printDocNaAkkoord(res.tekst, titelDef, res.docType); } finally { vrijgave = null; }
    });
    return true;
  }
  function vrijgegeven(tekst, docType) {
    var v = vrijgave; vrijgave = null;
    return !!v && v.tekst === tekst && v.docType === docType;
  }
  return { isDefinitief: function (s) { return STATUS.hasOwnProperty(s); }, controleer: controleer, print: print, vrijgegeven: vrijgegeven };
})();
function printDocNaAkkoord(tekst, titel, docType) {
  // #91 F4 (28 okt 2026): zelfde IM-opmaak als de backendrenderer (worker/36): voorblad, inhoudsopgave uit
  // de ##-koppen, paginanummering en een vaste disclaimer. De tekst is een concept dat vóór commercieel
  // gebruik juridisch wordt getoetst; houd hem gelijk aan VM_DISCLAIMER_CONCEPT in worker/36.
  var VM_DISCLAIMER_CONCEPT = 'Dit informatiememorandum is uitsluitend opgesteld om een beperkte kring van geselecteerde partijen te informeren over een mogelijke overname. '
  + 'De informatie is afkomstig van de onderneming en haar eigenaren en is niet door een accountant of andere deskundige geverifieerd, tenzij uitdrukkelijk anders vermeld. '
  + 'Aan dit document kunnen geen rechten worden ontleend. Het vormt geen aanbod en geen uitnodiging tot het doen van een aanbod. '
  + 'Elke geïnteresseerde partij dient een eigen onderzoek te doen en zich zelfstandig te laten adviseren. '
  + 'Prognoses en verwachtingen zijn onzeker en worden niet gegarandeerd. '
  + 'Dit document is strikt vertrouwelijk en mag zonder voorafgaande schriftelijke toestemming niet geheel of gedeeltelijk worden verveelvoudigd of aan derden worden verstrekt.';
  function imKoppenUitTekst(tekst) {
    return String(tekst || '').split('\n').map(function(r){ return r.trim(); }).filter(function(r){ return /^##\s+\S/.test(r); }).map(function(r){ return r.replace(/^#+\s*/, '').trim(); });
  }
  var isIm = docType === 'memo' || docType === 'memo_definitief';
  var kleuren = {nda:'#7c5cbf',loi:'#c9a84c',bem:'#2a5ea0',bem_verk:'#2a5ea0',bem_koper:'#2a5ea0',excl:'#1a7a5e',exclusief:'#1a7a5e',bieding:'#a0522d',spa:'#5a5470',teaser:'#1a7a5e',memo:'#8a5a00',memo_definitief:'#8a5a00'};
  var kleur = kleuren[docType] || '#1a7a5e';
  // De teaser is een eind-informatiedocument zonder CONCEPT-watermerk (ongewijzigd). Het
  // verkoopmemorandum (B2, 14 okt 2026) volgt de backendlifecycle (worker/19b): een concept ('memo')
  // krijgt wél het CONCEPT-watermerk; alleen een bevoegd, hashgebonden vastgesteld memorandum
  // ('memo_definitief', alleen door mna/04 na controle van het snapshot) wordt zonder watermerk
  // afgedrukt. Alle contract-/biedingsdocumenten houden het watermerk, behalve een MOU/LoI/NDA waarvan
  // printTosDefinitief zojuist precies deze servertekst heeft geverifieerd en vrijgegeven (productpunt 14).
  var tosDefinitief = (docType === 'mou' || docType === 'loi' || docType === 'nda')
    && typeof printTosDefinitief !== 'undefined' && printTosDefinitief.vrijgegeven(tekst, docType);
  var toonWatermerk = !(docType === 'teaser' || docType === 'memo_definitief' || tosDefinitief);
  function fmt(t) {
    if(!t) return '';
    // P0 documentuitvoer (7 okt 2026): documenttekst is onvertrouwd. Alleen attribuutloze simpele
    // opmaak uit de bron omzetten (<br> → regel, <em>/<i> → tekst, <b>/<strong> → **…**), daarna ALLES
    // escapen met esc() — zelfde volgorde als fmtDocumentTekst() in backend worker/36 (die escapet
    // eerst). Overige HTML blijft zichtbaar als inerte tekst, nooit als markup.
    t = String(t).replace(/<br\s*\/?>/gi, '\n')
      .replace(/<(em|i)>([^<]*)<\/\1>/gi, '$2')
      .replace(/<(strong|b)>([^<*]*)<\/\1>/gi, function(_, n, i){ return i.trim() ? '**'+i.trim()+'**' : i; });
    t = esc(t);
    // Elke kop krijgt bewust ONGEACHT omringende witregels een eigen alinea (\n\n vóór/na) — anders
    // groepeert de paragraafsplitsing hieronder (\n\n+) een kopregel mét de daaropvolgende body-tekst
    // in één blok zodra de brontekst geen blanco regel ná de kop heeft. Zonder deze isolatie viel
    // zo'n hele alinea in de `p.startsWith('<h3>')`-kortsluiting hieronder, die de rest dan
    // ongefilterd (geen <p>/<br>) teruggeeft — regels lopen dan visueel aaneen (bug gevonden 20 sep
    // 2026 bij een PDF-controle van de gelijkluidende serverside-renderer, worker/36-pdf-renderer.js
    // — zelfde regex-logica, zelfde bugklasse, hier consequent meegefixt voor ontwerpgelijkheid).
    t = t.replace(/^(Artikel \d+[^\n]*)/gm, '\n\n<h3>$1</h3>\n\n');
    t = t.replace(/^(##+ .+)/gm, function(m){ return '\n\n<h3>'+m.replace(/^#+\s*/,'')+'</h3>\n\n'; });
    // Na esc() is "&" "&amp;" — als één teken meetellen, zodat "FUSIE & OVERNAME" een kop blijft.
    t = t.replace(/^([A-Z](?:[A-Z\s]|&amp;){4,})$/gm, '\n\n<h3>$1</h3>\n\n');
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(Naam|Handtekening|Plaats|Datum):\s*_{3,}/g,
      '<span style="display:inline-flex;align-items:baseline;gap:.5rem;min-width:260px;margin:.3rem 0">$1:&nbsp;<span style="display:inline-block;border-bottom:1px solid #2a2825;flex:1;min-width:140px">&nbsp;</span></span>');
    return t.split(/\n\n+/).map(function(p){
      p = p.trim(); if(!p) return '';
      if(p.startsWith('<h3>')) return p;
      // #91 fase C: markdown-tabel, zelfde regel als fmtDocumentTekst() in worker/36. Cellen zijn al ge-escaped.
      var tr = p.split(/\n/);
      if(tr.length >= 2 && tr.every(function(l){ return /^\|.*\|$/.test(l.trim()); })){
        var rijen = tr.filter(function(l){ return !/^\|[\s:|-]+\|$/.test(l.trim()); }).map(function(l){ return l.trim().replace(/^\||\|$/g,'').split('|').map(function(c){ return c.trim(); }); });
        return '<table class="doc-tabel"><thead><tr>'+rijen[0].map(function(c){ return '<th>'+c+'</th>'; }).join('')+'</tr></thead><tbody>'
          +rijen.slice(1).map(function(r){ return '<tr>'+r.map(function(c){ return '<td>'+c+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table>';
      }
      if(/^[-•]\s/m.test(p)){
        var items = p.split(/\n/).map(function(l){ return l.replace(/^[-•]\s/,''); }).filter(Boolean);
        return '<ul>'+items.map(function(i){ return '<li>'+i+'</li>'; }).join('')+'</ul>';
      }
      return '<p>'+p.replace(/\n/g,'<br>')+'</p>';
    }).join('\n');
  }
  var datum = new Date().toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});
  // De kop toonde voorheen de trajectcode (= toegangscode). Nu uitsluitend de publieke trajectreferentie uit de
  // backend-DTO (S.traject.publieke_referentie), en alleen als die exact de TR-vorm heeft (zelfde regex
  // als backend worker/36). Ontbreekt of afwijkend → geen referentie; nooit een terugval op een code/id.
  var pubRef = (typeof S !== 'undefined' && S && S.traject && typeof S.traject.publieke_referentie === 'string'
    && /^TR-[2-9A-HJ-NP-Z]{4}(?:-[2-9A-HJ-NP-Z]{4}){3}$/.test(S.traject.publieke_referentie)) ? S.traject.publieke_referentie : '';
  // White-label: toon het logo/bedrijf van de daadwerkelijke begeleider (adviseur) i.p.v. altijd
  // de platformeigenaar — anders lekt "Bisschops Financing" in documenten van andere adviseurs.
  var docBedrijf = (typeof S !== 'undefined' && S && S.traject && S.traject.begeleider_bedrijf) || BRAND.bedrijfKort;
  var docAdres = (typeof S !== 'undefined' && S && S.traject && S.traject.begeleider_adres) || BRAND.adres;
  // Logo alleen bij een https-URL (zoals de R2-logoroute) of een base64-afbeelding; al het andere
  // (javascript:, data:text/html, quotes/spaties) → geen logo. Waarde en alt-tekst geëscapet.
  var logoUrl = BRAND._logoUrl ? String(BRAND._logoUrl) : '';
  var logoVeilig = /^https:\/\/[^\s"'<>\\]+$/i.test(logoUrl) || /^data:image\/(?:png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+\/]+={0,2}$/i.test(logoUrl);
  var docLogoImg = logoVeilig
    ? '<img src="'+esc(logoUrl)+'" alt="'+esc(docBedrijf)+'">'
    : '';
  // Titel geëscapet; bestaande named/numerieke entiteiten die aanroepers bewust meegeven (bijv.
  // "&mdash;" in de MoU-titel) blijven werken — een entiteit is tekst, geen markup.
  var titelHtml = esc(titel).replace(/&amp;(#\d{1,7}|#x[0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});/g, '&$1;');
  var docHtml = '<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><title>'+titelHtml+'<\/title>'
    +'<link href="'+(typeof location!=='undefined'&&location.origin?location.origin:'')+'/fonts/fonts.css" rel="stylesheet">'
    +'<style>'
    +'*{box-sizing:border-box;margin:0;padding:0}'
    +'body{font-family:IBM Plex Sans,Helvetica,Arial,sans-serif;font-size:11pt;line-height:1.75;color:#1a1815;background:#fff;position:relative}'
    // Watermerk: dit printvenster toont altijd een concept-tekst (gegenereerd of nog niet definitief
    // ondertekend) — nooit het daadwerkelijk ondertekende document (dat loopt via Signhost). Een
    // duidelijk "CONCEPT"-watermerk voorkomt dat een printout per ongeluk als definitief circuleert.
    // Uitzonderingen alleen via toonWatermerk hierboven (teaser, memo_definitief, geverifieerde MOU/LoI/NDA).
    +(toonWatermerk?'body::before{content:"CONCEPT";position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-35deg);font-size:110pt;font-weight:700;color:rgba(0,0,0,.06);z-index:0;pointer-events:none;white-space:nowrap;font-family:IBM Plex Sans,sans-serif}':'')
    +'.page{max-width:720px;margin:0 auto;padding:2cm;position:relative;z-index:1}'
    +'.doc-header{display:flex;align-items:flex-end;justify-content:space-between;padding-bottom:1.25rem;border-bottom:3px solid '+kleur+';margin-bottom:2rem}'
    +'.doc-header-left .doc-title{font-family:Playfair Display,serif;font-size:22pt;font-weight:600;color:'+kleur+';line-height:1.2}'
    +'.doc-header-right{text-align:right;font-size:9pt;color:#6b6862;line-height:1.7;flex-shrink:0;max-width:200px}'
    +'.doc-header-right img{height:auto;max-height:52px;max-width:180px;width:auto;display:block;margin-left:auto;margin-bottom:.6rem}'
    +'h3{font-size:10pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:'+kleur+';margin:1.75rem 0 .5rem;padding-bottom:.3rem;border-bottom:1px solid #e8e5df}'
    +'p{margin-bottom:.75rem;color:#2a2825;font-size:10.5pt}'
    +'ul{margin:.5rem 0 .75rem 1.75rem}'
    +'.doc-tabel{width:100%;border-collapse:collapse;margin:.5rem 0 1rem;font-size:9.5pt;page-break-inside:avoid}.doc-tabel th{text-align:left;font-weight:600;border-bottom:1px solid #2a2825;padding:.3rem .4rem}.doc-tabel td{border-bottom:1px solid #e8e5df;padding:.3rem .4rem;color:#2a2825}'
    +'li{margin-bottom:.35rem;color:#2a2825;font-size:10.5pt}'
    +'strong{font-weight:600}'
    +'.doc-footer{margin-top:3rem;padding-top:1rem;border-top:1px solid #e8e5df;font-size:8pt;color:#aaa8a2;display:flex;justify-content:space-between}'
    +'@media print{'
    +'  body{padding:0}'
    +'  .page{max-width:100%;padding:0}'
    +'  @page{margin:2cm 2cm 2.5cm 2cm;size:A4}'
    +'  .doc-footer{position:static;margin-top:2rem;border-top:1px solid #e8e5df;padding-top:.4rem}'
    +'}'
    +(isIm?'.im-voorblad{min-height:23cm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}'
      +'.im-voorblad .im-naam{font-family:Playfair Display,serif;font-size:30pt;font-weight:600;color:'+kleur+';line-height:1.2;margin-bottom:.75rem}'
      +'.im-voorblad .im-sub{font-size:14pt;color:#2a2825;margin-bottom:2.5rem}.im-voorblad .im-meta{font-size:10pt;color:#6b6862;line-height:1.8;border-top:3px solid '+kleur+';padding-top:1rem}'
      +'.im-toc{page-break-after:always}.im-toc ul{margin:1rem 0 0 1.5rem;list-style:decimal}.im-toc li{font-size:11pt;margin-bottom:.45rem}'
      +'.im-disclaimer{page-break-after:always}.im-disclaimer p{font-size:9.5pt;color:#4a4842}'
      +'@page{@bottom-center{content:"Strikt vertrouwelijk \\00B7  pagina " counter(page) " van " counter(pages);font-size:8pt;color:#8a8880}}':'')
    +'<\/style><\/head><body>'
    +'<div class="page">'
    +(isIm?'<div class="im-voorblad"><div class="im-naam">'+esc((S&&S.traject&&S.traject.kantoor_naam)||titel)+'<\/div><div class="im-sub">Informatiememorandum<\/div>'
      +'<div class="im-meta">'+datum+'<br>Strikt vertrouwelijk'+(pubRef?'<br>Trajectreferentie: '+esc(pubRef):'')+'<\/div><\/div>'
      // #91 fase E: disclaimer VOORIN, direct na het voorblad (zelfde volgorde als de server-PDF, worker/36).
      +'<div class="im-disclaimer"><h3>Disclaimer<\/h3><p>'+esc(VM_DISCLAIMER_CONCEPT)+'<\/p><\/div>'
      +(imKoppenUitTekst(tekst).length?'<div class="im-toc"><h3>Inhoud<\/h3><ul>'+imKoppenUitTekst(tekst).map(function(k){ return '<li>'+esc(k)+'<\/li>'; }).join('')+'<\/ul><\/div>':''):'')
    +'<div class="doc-header">'
    +'<div class="doc-header-left"><div class="doc-title">'+titelHtml+'<\/div><\/div>'
    +'<div class="doc-header-right">'
    +docLogoImg
    +datum+'<br>Vertrouwelijk'+(pubRef?'<br><span style="font-family:monospace;font-size:8pt;color:#c8c5bc">Trajectreferentie: '+esc(pubRef)+'<\/span>':'')
    +'<\/div><\/div>'
    // Verkoopmemorandum-concept: naast het watermerk de bestaande discrete statusregel (31 aug 2026) —
    // automatisch samengesteld en bewerkbaar, te controleren vóór verspreiding. Niet bij
    // 'memo_definitief'.
    +(docType==='memo'?'<div style="background:#fbf3e3;border:1px solid #e0b84c;border-radius:4px;padding:6px 12px;margin-bottom:1.5rem;font-size:9pt;color:#7a5a00">Conceptversie &mdash; automatisch samengesteld uit de aangeleverde gegevens. Controleer de inhoud v&oacute;&oacute;r verspreiding.<\/div>':'')
    +'<div class="doc-body">'+fmt(tekst)+'<\/div>'
    // Geen vaste reliance-voettekst meer in het printvenster zelf (12 sep 2026, Marcel — harde eis):
    // de bevestiging gebeurt nu vóóraf via toonRelianceAkkoord() en wordt in de database vastgelegd
    // (secAuditLog), zodat dit printvenster een schone, aan een cliënt te geven versie oplevert.
    +'<div class="doc-footer">'
    +'<span>' + esc(docBedrijf) + ' &middot; ' + esc(docAdres) + '<\/span>'
    +'<span>Vertrouwelijk &mdash; uitsluitend bestemd voor geadresseerde(n)<\/span>'
    +'<\/div><\/div><\/body><\/html>';
  // Gedeelde helper (mna/03): apart printvenster + auto-print, met iframe-fallback bij een
  // geblokkeerde pop-up.
  printHtmlDocument(docHtml);
}



function docProcesCheck(docType) {
  // Bepaal opdrachtgever_rol — default 'verkoper' voor legacy trajecten
  var rol = (S.traject && S.traject.opdrachtgever_rol) ? S.traject.opdrachtgever_rol : 'verkoper';
  var t = S.traject || {};
  var waarschuwingen = [];
  var geblokkeerd = false;

  // Proceslogica: Informatiebrief → BEM → Excl → NDA → LoI
  if (docType === 'bem') {
    // BEM: altijd als eerste mogelijk, geen vereiste
    // Maar check wel of er al een is
    if (t.bem_tekst || t.bem_datum) {
      waarschuwingen.push('Er is al een Bemiddelingsovereenkomst aangemaakt' +
        (t.bem_getekend ? ' (getekend door ' + t.bem_getekend + ')' : ' (nog niet getekend)') + '.');
    }
  }

  if (docType === 'excl') {
    if (!t.bem_tekst && !t.bem_datum) {
      waarschuwingen.push('⚠ De Bemiddelingsovereenkomst is nog niet aangemaakt. Verstuur eerst de BEM.');
      geblokkeerd = true;
    } else if (!t.bem_getekend) {
      waarschuwingen.push('⚠ De Bemiddelingsovereenkomst is nog niet getekend door de opdrachtgever. Overweeg of u toch wilt doorgaan.');
    }
    if (t.excl_tekst || t.excl_datum) {
      waarschuwingen.push('Er is al een Exclusiviteitsbrief aangemaakt' +
        (t.excl_getekend ? ' (getekend door ' + t.excl_getekend + ')' : ' (nog niet getekend)') + '.');
    }
  }

  if (docType === 'nda') {
    if (!t.bem_tekst && !t.bem_datum) {
      waarschuwingen.push('⚠ De Bemiddelingsovereenkomst is nog niet aangemaakt. Verstuur eerst de BEM.');
      geblokkeerd = true;
    } else if (!t.bem_getekend) {
      waarschuwingen.push('⚠ De Bemiddelingsovereenkomst is nog niet getekend. Overweeg of u toch wilt doorgaan.');
    }
    if (t.nda_tekst || t.nda_datum) {
      waarschuwingen.push('Er is al een NDA aangemaakt' +
        (t.nda_getekend ? ' (getekend door ' + t.nda_getekend + ')' : ' (nog niet getekend)') + '.');
    }
  }

  if (docType === 'loi') {
    var ndaOk = t.nda_getekend || (t.nda_tekst && t.nda_datum);
    var exclOk = t.excl_getekend || (t.excl_tekst && t.excl_datum);
    if (!ndaOk) {
      waarschuwingen.push('⚠ De NDA is nog niet ' + (t.nda_datum ? 'getekend' : 'aangemaakt') + '. Verstuur eerst de NDA.');
      geblokkeerd = true;
    }
    if (!exclOk) {
      waarschuwingen.push('⚠ De Exclusiviteitsbrief is nog niet ' + (t.excl_datum ? 'getekend' : 'aangemaakt') + '. Verstuur eerst de Excl.');
      geblokkeerd = true;
    }
    if (t.loi_tekst || t.loi_datum) {
      waarschuwingen.push('Er is al een LoI aangemaakt' +
        (t.loi_getekend ? ' (getekend door ' + t.loi_getekend + ')' : ' (nog niet getekend)') + '.');
    }
  }

  return { waarschuwingen: waarschuwingen, geblokkeerd: geblokkeerd };
}

// Documentgeschiedenis lezen (GET /mna/versies/:code[/type], productpunt 16, 13 okt 2026). Alleen een
// geslaagd HTTP-antwoord met een leesbare array telt als historie; 200 [] is een echte lege historie.
// Netwerkfout, 401/403/5xx, ongeldige JSON of een ander antwoord gooit — de aanroeper toont dan een
// leesfout en neemt nooit "geen versies" aan. Ook gebruikt door mna/04.
async function leesVersieLijst(url, opts) {
  var r = await fetch(url, opts);
  if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : '?'));
  var lijst = await r.json();
  if (!Array.isArray(lijst)) throw new Error('onleesbaar antwoord');
  return lijst;
}

async function toonDocWaarschuwing(docType, onDoorgaan) {
  // Anti-stapel (31 aug 2026): dit is een async-functie (fetch vóór de modal verschijnt). Twee klikken
  // vlak na elkaar op een documentstap gaven twee overlays; "Annuleren" sloot er dan maar één en het
  // scherm bleef gedimd/vast. Ruim eerst een eventueel nog openstaande doc-waarschuwing op, en negeer
  // een tweede aanroep zolang er al één actief is.
  document.querySelectorAll('.docwaarschuwing-ov').forEach(function(el){ try{ el.remove(); }catch(e){} });
  if (window.__docWaarschuwingBezig) return;
  window.__docWaarschuwingBezig = true;
  try {
  // Haal versies op voor realtime blokkadecheck. Productpunt 16: een mislukte leesactie is "onbekend",
  // niet "geen documenten" — dan geen blokkade-/aanwezigheidsoordeel en nooit onDoorgaan (geen
  // generatie), alleen een eerlijke melding met opnieuw proberen. Een antwoord dat binnenkomt na een
  // sessie-, traject-, rol- of schermwissel doet niets.
  var sessie = S, code = S.code, rol = S.rol, scherm = S.screen;
  var versies = [];
  var leesfout = false;
  try {
    versies = await leesVersieLijst(WORKER+'/mna/versies/'+S.code);
  } catch(e) { versies = []; leesfout = true; }
  if (S !== sessie || S.code !== code || S.rol !== rol || S.screen !== scherm) { window.__docWaarschuwingBezig = false; return; }

  var t = S.traject || {};
  // Een document telt als "aanwezig" wanneer er ofwel een gegenereerde/geüploade versie in de
  // documenthistorie staat (mna_doc_versies), ofwel het traject zelf aangeeft dat het document is
  // opgesteld of getekend (tekst/datum/getekend-kolommen). Die tweede bron is essentieel: een
  // begeleider kan een NDA/Excl/BEM buiten het platform (of buiten Signhost) om (laten) tekenen en
  // dat hier als "getekend" markeren — dan bestaat er geen doc_versies-rij, maar is het document er
  // wel degelijk. Zonder deze OR blokkeerde de LoI-knop ten onrechte met "De NDA is nog niet
  // aangemaakt", terwijl de NDA al getekend was (gevonden 25 juli 2026, een lopend traject). Dit maakt
  // de check gelijk aan de al bestaande docProcesCheck().
  var heeftBem = versies.some(function(v){return v.doc_type==='bem'||v.doc_type==='bem_verk'||v.doc_type==='bem_koper'||v.doc_type==='bem_upload';}) || !!(t.bem_tekst||t.bem_datum||t.bem_getekend);
  var heeftNda = versies.some(function(v){return v.doc_type==='nda'||v.doc_type==='nda_upload';}) || !!(t.nda_tekst||t.nda_datum||t.nda_getekend);
  var heeftExcl = versies.some(function(v){return v.doc_type==='exclusief'||v.doc_type==='excl'||v.doc_type==='excl_upload';}) || !!(t.excl_tekst||t.excl_datum||t.excl_getekend);
  var heeftLoi = versies.some(function(v){return v.doc_type==='loi'||v.doc_type==='loi_upload';}) || !!(t.loi_tekst||t.loi_datum||t.loi_getekend);

  var waarschuwingen = [];
  var geblokkeerd = false;

  if (!t.koper_naam || !t.koper_naam.trim()) {
    waarschuwingen.push('⚠ Kopernaam is nog niet ingevuld. Het document gebruikt dan de generieke aanduiding "[koper]" in plaats van een naam.');
  }
  // Dezelfde placeholder-check voor de andere partij — kantoornaam ontbreekt minder vaak (dit is
  // het eigen traject), maar bij een buy-side traject (opdrachtgever is de koper) is dít juist de
  // naam van de wederpartij/target, die net zo goed kan ontbreken.
  if (!t.kantoor_naam || !t.kantoor_naam.trim()) {
    waarschuwingen.push('⚠ Kantoornaam is nog niet ingevuld. Het document gebruikt dan de generieke aanduiding "[verkoper]" in plaats van een naam.');
  }

  if (docType === 'bem') {
    if (heeftBem) waarschuwingen.push('Er is al een Bemiddelingsovereenkomst aangemaakt.');
  }
  if (docType === 'excl') {
    if (!heeftBem) { waarschuwingen.push('⚠ De BEM is nog niet aangemaakt. Verstuur eerst de BEM.'); geblokkeerd = true; }
    if (heeftExcl) waarschuwingen.push('Er is al een Exclusiviteitsbrief aangemaakt.');
  }
  if (docType === 'nda') {
    if (!heeftBem) { waarschuwingen.push('⚠ De BEM is nog niet aangemaakt. Verstuur eerst de BEM.'); geblokkeerd = true; }
    if (heeftNda) waarschuwingen.push('Er is al een NDA aangemaakt.');
  }
  if (docType === 'loi') {
    // Geen heeftExcl-eis hier: in de daadwerkelijke dealstroom (zie stapRij-volgorde in
    // mna/04-begeleider-dashboard.js) komt de Exclusiviteitsovereenkomst ná de LoI, niet ervoor —
    // die eis blokkeerde de LoI dus altijd (bug, ongedocumenteerde commit, gevonden 21 aug 2026).
    if (!heeftNda) { waarschuwingen.push('⚠ De NDA is nog niet aangemaakt.'); geblokkeerd = true; }
    if (heeftLoi) waarschuwingen.push('Er is al een LoI aangemaakt.');
  }
  // Alleen een waarschuwing, geen blokkade (Marcel, 19 aug 2026, expliciete keuze): een dealvoorstel
  // vóór de koper exclusief onderhandelt kan legitiem zijn (bijv. bij één serieuze partij), dus geen
  // harde stop — wel een duidelijke melding als de Exclusiviteitsovereenkomst nog niet getékend is
  // (specifiek getekend, niet alleen aangemaakt — een niet-ondertekend concept biedt geen exclusiviteit).
  if (docType === 'dealvoorstel') {
    if (!t.excl_getekend) waarschuwingen.push('⚠ De Exclusiviteitsovereenkomst is nog niet getekend — koper onderhandelt (nog) niet exclusief.');
  }
  if (leesfout) {
    waarschuwingen = ['⚠ De documentgeschiedenis kon niet worden geladen. Daardoor is niet te controleren welke documenten er al zijn; er is niets aangemaakt. Probeer het opnieuw.'];
    geblokkeerd = true;
  }

  var check ={ waarschuwingen: waarschuwingen, geblokkeerd: geblokkeerd };
  if (!check.waarschuwingen.length) { window.__docWaarschuwingBezig = false; onDoorgaan(); return; }

  function sluitDw(el){ try{ el.remove(); }catch(e){} window.__docWaarschuwingBezig = false; }

  var ov = document.createElement('div');
  ov.className = 'docwaarschuwing-ov';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo = document.createElement('div');
  mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','docwaarschuwing-modal-titel');
  mo.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:440px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';

  var labels = {nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief',dealvoorstel:'Dealvoorstel',bieding:'Indicatieve bieding',spa:'Concept-koopovereenkomst'};
  var kleuren = {nda:'#7c5cbf',loi:'var(--gold)',bem:'#2a5ea0',excl:'var(--teal)',dealvoorstel:'#8a5a00',bieding:'#a0522d',spa:'#5a5470'};
  var kleur = kleuren[docType] || 'var(--teal)';

  mo.innerHTML = '<div id="docwaarschuwing-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;font-weight:600;color:var(--head);margin-bottom:1rem">'
    + (check.geblokkeerd ? '⛔ ' : '⚠️ ') + labels[docType] + '</div>'
    + '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:1.25rem">'
    + check.waarschuwingen.map(function(w) {
        var isBlocker = w.startsWith('⚠');
        return '<div style="padding:.6rem .875rem;background:' + (isBlocker ? 'var(--red-bg)' : 'var(--gold-bg)')
          + ';border-left:3px solid ' + (isBlocker ? 'var(--red)' : 'var(--gold)')
          + ';border-radius:0 var(--r) var(--r) 0;font-size:12px;color:var(--sub);line-height:1.6">'
          + esc(w) + '</div>';
      }).join('')
    + '</div>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end">'
    + '<button class="btn-ghost" id="dw-ann">Annuleren</button>'
    + (leesfout ? '<button class="btn" id="dw-opnieuw" style="background:' + kleur + '">Opnieuw proberen</button>' : '')
    + (!check.geblokkeerd ? '<button class="btn" id="dw-door" style="background:' + kleur + '">Toch doorgaan</button>' : '')
    + '</div>';

  ov.appendChild(mo); document.body.appendChild(ov);
  ov.addEventListener('click', function(e) { if(e.target===ov) sluitDw(ov); });
  document.getElementById('dw-ann').onclick = function() { sluitDw(ov); };
  if (leesfout) {
    document.getElementById('dw-opnieuw').onclick = function() {
      sluitDw(ov);
      toonDocWaarschuwing(docType, onDoorgaan);
    };
  }
  if (!check.geblokkeerd) {
    document.getElementById('dw-door').onclick = function() {
      sluitDw(ov);
      onDoorgaan();
    };
  }
  } catch (e) {
    // Nooit de vlag laten hangen bij een onverwachte fout — anders blijft elke volgende klik dood.
    window.__docWaarschuwingBezig = false;
    document.querySelectorAll('.docwaarschuwing-ov').forEach(function(el){ try{ el.remove(); }catch(x){} });
    console.error('toonDocWaarschuwing:', e);
  }
}

async function laadPartijDocs() {
  var el = document.getElementById('partij-docs-sectie');
  if (!el) return;
  // Bepaal welke doc types zichtbaar zijn per rol
  // Documentzichtbaarheid op basis van opdrachtgever_rol
  var opdRol = (S.traject && S.traject.opdrachtgever_rol) ? S.traject.opdrachtgever_rol : 'verkoper';
  var rolFilter;
  if (isVerkoper()) {
    // Verkoper ziet: NDA + LoI (Excl is verhuisd naar de reviewcyclus-composer, composer-excl-slot
    // in mna/06-schermen.js, 22 sep 2026 — anders zou hetzelfde document dubbel verschijnen: hier
    // platte tekst zonder akkoord/wijziging-knoppen, en daar de interactieve reviewweergave)
    // + Dealvoorstel + Indicatieve bieding (22 sep 2026, terugweg-fix — categorie B: geen akkoord/
    // wijziging-knoppen nodig, wel terugvindbaar in het dossier)
    // Verkoper ziet NOOIT de BEM — dat is een contract tussen Bisschops Financing en opdrachtgever
    rolFilter = ['nda','loi','nda_upload','loi_upload','dealvoorstel','bieding'];
  } else {
    // Koper ziet: NDA + LoI (Excl idem verhuisd naar de composer-slot) + Indicatieve bieding (koper
    // ontvangt die ook al per mail, 22 sep 2026 terugweg-fix). Koper ziet NOOIT het Dealvoorstel —
    // bewust, bestaande businesslogica (interne onderhandelbijlage, gaat nooit naar koper_email).
    rolFilter = ['nda','loi','nda_upload','loi_upload','bieding'];
    if (opdRol === 'koper' || opdRol === 'beide') rolFilter.push('bem','bem_koper','bem_upload');
  }
  var labels = {nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',bem_verk:'Bemiddelingsovereenkomst',bem_koper:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief',exclusief:'Exclusiviteitsbrief',bem_upload:'Bemiddelingsovereenkomst',excl_upload:'Exclusiviteitsbrief',nda_upload:'NDA',loi_upload:'Letter of Intent',dealvoorstel:'Dealvoorstel',bieding:'Indicatieve bieding'};
  var kleuren = {nda:'#7c5cbf',loi:'#c9a84c',bem:'#2a5ea0',bem_verk:'#2a5ea0',bem_koper:'#2a5ea0',excl:'#1a7a5e',exclusief:'#1a7a5e',dealvoorstel:'#8a5a00',bieding:'#a0522d'};
  // Productpunt 16: een antwoord geldt alleen voor dezelfde sessie, code, rol en nog getoonde sectie.
  var sessie = S, code = S.code, rol = S.rol;
  function actueel() { return S === sessie && S.code === code && S.rol === rol && document.getElementById('partij-docs-sectie') === el; }
  try {
    // Haal contractversies EN geüploade dataroom-bestanden parallel op
    var [versies, docsResp] = await Promise.all([
      leesVersieLijst(WORKER+'/mna/versies/'+S.code).catch(function(){ return null; }),
      fetch(WORKER+'/mna/document/lijst/'+S.code).catch(function(){ return null; })
    ]);
    if (!actueel()) return;
    // Mislukte historie (netwerk, 401/403/5xx, onleesbaar): eerlijke melding, nooit "Nog geen documenten".
    if (!versies) {
      el.innerHTML='<div style="margin-top:1.5rem;font-size:12px;color:var(--muted)">Uw documentenoverzicht kon nu niet worden geladen. <button class="btn-ghost partij-docs-opnieuw" style="font-size:11px;padding:4px 12px">Opnieuw proberen</button></div>';
      var opnieuwBtn = el.querySelector('.partij-docs-opnieuw');
      if (opnieuwBtn) opnieuwBtn.addEventListener('click', function(){ laadPartijDocs(); });
      return;
    }
    if (!docsResp) throw new Error('dataroomlijst niet bereikbaar');
    var alleDocs = await docsResp.json();
    if (!actueel()) return;

    // Filter contractversies op rol
    versies = versies.filter(function(v){ return rolFilter.indexOf(v.doc_type) !== -1; });
    // Filter dataroom-bestanden: alleen bewaard=1
    var dataroomDocs = alleDocs.filter(function(d){ return d.bewaard; });

    if (!versies.length && !dataroomDocs.length) {
      el.innerHTML='<div style="margin-top:1.5rem;font-size:12px;color:var(--muted);font-style:italic">Nog geen documenten beschikbaar.</div>';
      return;
    }
    var html = '<div style="display:flex;flex-direction:column;gap:6px">';

    // Haal Signhost transacties op
    var shTransacties = [];
    try {
      var shR = await fetch(WORKER+'/mna/signhost/status/'+S.code);
      var shD = await shR.json();
      shTransacties = shD.transactions || [];
    } catch(e) {}
    if (!actueel()) return;

    // Contractversies (NDA, BEM, LoI, Excl)
    versies.forEach(function(v) {
      var dt = new Date(v.created_at).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'});
      var kleur = kleuren[v.doc_type]||'var(--teal)';
      // Zoek Signhost transactie voor dit doc type
      var shTx = shTransacties.find(function(tx){ return tx.doc_type === v.doc_type || (tx.reference && tx.reference.includes(v.doc_type)); });
      var shStatus = shTx ? shTx.status : null;
      // Check ook trajectvelden voor tekenstatus
      var t = S.traject || {};
      var trajectGetekend = false;
      if(v.doc_type === 'bem' || v.doc_type === 'bem_verk' || v.doc_type === 'bem_koper' || v.doc_type === 'bem_upload') trajectGetekend = !!t.bem_getekend;
      else if(v.doc_type === 'nda' || v.doc_type === 'nda_upload') trajectGetekend = !!t.nda_getekend;
      else if(v.doc_type === 'loi' || v.doc_type === 'loi_upload') trajectGetekend = !!t.loi_getekend;
      else if(v.doc_type === 'excl' || v.doc_type === 'exclusief' || v.doc_type === 'excl_upload') trajectGetekend = !!t.excl_getekend;
      var isGetekend = shStatus === 'ondertekend' || trajectGetekend;
      var shBadge = '';
      if(isGetekend) shBadge = '<span style="font-size:10px;background:#edf7f3;color:var(--teal);border:1px solid var(--teal);border-radius:10px;padding:1px 8px;font-weight:600">✓ Getekend</span>';
      else if(shStatus && shStatus !== 'ondertekend') shBadge = '<span style="font-size:10px;background:#f5f5f3;color:var(--muted);border:1px solid var(--border);border-radius:10px;padding:1px 8px">' + esc(shStatus) + '</span>';
      else if(!v.is_upload) shBadge = '<span style="font-size:10px;background:#fdf8ee;color:var(--gold);border:1px solid var(--gold);border-radius:10px;padding:1px 8px">Niet getekend</span>';
      html += '<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .875rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
        + '<span style="font-size:12px;font-weight:600;color:'+kleur+';flex:1">'+(labels[v.doc_type]||v.doc_type)+'</span>'
        + '<span style="font-size:11px;color:var(--muted)">'+dt+'</span>'
        + shBadge
        + (v.is_upload
          ? '<a href="'+WORKER+'/mna/document/download/'+v.id+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:11px;padding:4px 12px;text-decoration:none">&#8681; Download</a>'
          : '<button class="btn-ghost partij-doc-open" data-id="'+v.id+'" style="font-size:11px;padding:4px 12px">&#128065; Lezen</button>')
        + '</div>';
    });

    // Geüploade dataroom-bestanden — filter contracten eruit + BEM nooit tonen aan verkoper
    var contractBestandsnamen = versies.filter(function(v){return v.is_upload;}).map(function(v){return v.bestand_naam||v.id;});
    dataroomDocs = dataroomDocs.filter(function(d){
      // Verwijder als het al als contract-upload getoond wordt
      if(contractBestandsnamen.some(function(n){return n===d.bestand_naam;}))return false;
      var naam=(d.bestand_naam||'').toLowerCase();
      // BEM nooit tonen aan verkoper
      if(isVerkoper()&&(naam.includes('bem')||naam.includes('bemiddelingsovereenkomst')))return false;
      // Excl niet tonen aan koper als koper de opdrachtgever is (Excl is dan voor de verkoper)
      if(!isVerkoper()&&(naam.includes('excl')||naam.includes('exclusiviteit'))&&(opdRol==='koper'||opdRol==='beide'))return false;
      return true;
    });
    if (dataroomDocs.length) {
      if (versies.length) html += '<div style="margin:.5rem 0;font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)">Dataroom</div>';
      dataroomDocs.forEach(function(d) {
        var dt = d.uploaded_at ? new Date(d.uploaded_at).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}) : '';
        var icon = d.bestand_naam&&d.bestand_naam.endsWith('.pdf') ? '📄' : d.bestand_naam&&(d.bestand_naam.endsWith('.xlsx')||d.bestand_naam.endsWith('.xls')||d.bestand_naam.endsWith('.csv')) ? '📊' : '📃';
        var gr = d.bestand_grootte ? kvmOmvang(d.bestand_grootte) : '';
        html += '<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .875rem;display:flex;align-items:center;gap:8px;flex-wrap:wrap">'
          + '<span style="font-size:14px">'+icon+'</span>'
          + '<span style="font-size:12px;color:var(--sub);flex:1">'+(function(naam){
              var n=naam.toLowerCase();
              if(n.includes('bem')||n.includes('bemiddelingsovereenkomst'))return 'Bemiddelingsovereenkomst';
              if(n.includes('excl')||n.includes('exclusiviteit'))return 'Exclusiviteitsbrief';
              if(n.includes('nda')||n.includes('geheimhouding'))return 'NDA';
              if(n.includes('loi')||n.includes('intentieverklaring'))return 'Letter of Intent';
              return esc(naam);
            })(d.bestand_naam||'document')+'</span>'
          + (gr ? '<span style="font-size:10px;color:var(--muted)">'+gr+'</span>' : '')
          + '<span style="font-size:11px;color:var(--muted)">'+dt+'</span>'
          + '<a href="'+WORKER+'/mna/document/download/'+d.id+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:11px;padding:4px 12px;text-decoration:none">&#8681; Download</a>'
          + '</div>';
      });
    }

    html += '</div>';
    var aantalItems = versies.length + dataroomDocs.length;
    el.innerHTML = '<div style="margin-top:1.5rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      + '<div id="docs-toggle-hdr" style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;user-select:none">'
      + '<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128196; Uw documenten &amp; dataroom ('+aantalItems+')</span>'
      + '<span id="docs-toggle-ic" style="font-size:11px;color:var(--muted);transition:transform .15s">&#9656;</span>'
      + '</div>'
      + '<div id="docs-toggle-body" style="display:none;margin-top:.75rem">' + html + '</div>'
      + '</div>';
    var toggleHdr = document.getElementById('docs-toggle-hdr');
    if (toggleHdr) {
      toggleHdr.addEventListener('click', function() {
        var body = document.getElementById('docs-toggle-body');
        var ic = document.getElementById('docs-toggle-ic');
        var open = body.style.display !== 'none';
        body.style.display = open ? 'none' : 'block';
        if (ic) ic.style.transform = open ? 'rotate(0deg)' : 'rotate(90deg)';
      });
    }
    el.querySelectorAll('.partij-doc-open').forEach(function(btn) {
      btn.addEventListener('click', async function() {
        var vr = await fetch(WORKER+'/mna/versie/'+btn.dataset.id+'?code='+encodeURIComponent(S.code));
        var vd = await vr.json();
        var ov2 = document.createElement('div');
        ov2.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
        var mo2 = document.createElement('div');
        mo2.setAttribute('role','dialog');mo2.setAttribute('aria-modal','true');mo2.setAttribute('aria-labelledby','partijdoc-modal-titel');
        mo2.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:700px;width:100%;max-height:85vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,.25)';
        mo2.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">'
          + '<div id="partijdoc-modal-titel" style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--head)">'+(labels[vd.doc_type]||vd.doc_type)+'</div>'
          + '<button id="pd-sluit" class="btn-ghost" style="font-size:12px;padding:4px 12px">&#10005;</button></div>'
          + '<textarea readonly style="width:100%;height:420px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:1rem;font-family:Georgia,serif;font-size:12px;line-height:1.8;color:var(--sub);outline:none;resize:vertical">'+esc(vd.tekst||'')+'</textarea>'
          + '<div style="display:flex;gap:8px;margin-top:.75rem;justify-content:flex-end">'
          + '<button class="btn-ghost pd-print" style="font-size:12px;padding:6px 14px">&#128196; Print / PDF</button>'
          + '<button class="btn-ghost" id="pd-sluit2" style="font-size:12px;padding:6px 14px">Sluiten</button>'
          + '</div>';
        ov2.appendChild(mo2); document.body.appendChild(ov2);
        ov2.addEventListener('click',function(e){if(e.target===ov2)document.body.removeChild(ov2);});
        mo2.querySelector('#pd-sluit').onclick = function(){document.body.removeChild(ov2);};
        mo2.querySelector('#pd-sluit2').onclick = function(){document.body.removeChild(ov2);};
        mo2.querySelector('.pd-print').onclick = function(){
          var lbl={nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',bem_verk:'Bemiddelingsovereenkomst',bem_koper:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief',exclusief:'Exclusiviteitsbrief'};
          printDoc(vd.tekst||'', lbl[vd.doc_type]||vd.doc_type, vd.doc_type);
        };
      });
    });
  } catch(e) { if (actueel()) el.innerHTML=''; }
}

async function laadPartijGesprekken() {
  var el = document.getElementById('partij-gesprekken-sectie');
  if (!el) return;
  var rol = S.rol || 'verkoper'; // verkoper of koper
  try {
    var r = await fetch(WORKER+'/mna/gesprekken/'+S.code+'?rol='+encodeURIComponent(rol));
    var data = await r.json();
    var gesprekken = data.gesprekken || data || [];
    if (!gesprekken.length) return;
    var html = '<div style="margin-top:1rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      + '<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.75rem">&#128172; Gesprekken & verslagen</div>'
      + '<div style="display:flex;flex-direction:column;gap:8px">';
    gesprekken.forEach(function(g) {
      var dt = g.datum ? new Date(g.datum).toLocaleDateString('nl-NL',{day:'2-digit',month:'long',year:'numeric'}) : '—';
      var typeLabels = {gesprek:'Gesprek',kennismaking:'Kennismaking',onderhandeling:'Onderhandeling',vergadering:'Vergadering',telefonisch:'Telefonisch overleg',email:'E-mailwisseling',andere:'Overig'};
      html += '<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r);padding:.75rem .875rem">'
        + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:.4rem">'
        + '<span style="font-size:11px;font-weight:600;color:var(--teal)">'+(typeLabels[g.type]||g.type||'Gesprek')+'</span>'
        + '<span style="font-size:11px;color:var(--muted)">'+dt+'</span>'
        + (g.deelnemers?'<span style="font-size:10px;color:var(--muted);margin-left:auto">'+esc(g.deelnemers)+'</span>':'')
        + '</div>'
        + (g.verslag?'<div style="font-size:12px;color:var(--sub);line-height:1.6;white-space:pre-wrap">'+esc(g.verslag.substring(0,300))+(g.verslag.length>300?'…':'')+'</div>':'')
        + '</div>';
    });
    html += '</div></div>';
    el.innerHTML = html;
  } catch(e) {}
}

// Transparantie: welke bank/accountant kijkt er (deels) mee met dit traject. Alleen naam/type/
// scope — nooit de toegangscode zelf, die kent alleen de begeleider (marilyn.html).
async function laadMeekijkers() {
  var el = document.getElementById('meekijkers-sectie');
  if (!el) return;
  try {
    var r = await fetch(WORKER+'/mna/meekijkers/'+S.code);
    var d = await r.json();
    var lijst = d.meekijkers || [];
    if (!lijst.length) { el.innerHTML=''; return; }
    var typeLabels = {bank:'bank',accountant:'accountant',overig:'derde partij',onbekend:'derde partij'};
    var faseLabel = function(id){
      if (id==='alle') return 'alle onderdelen';
      var f = (FASES||[]).filter(function(x){return x.id===id;})[0];
      return f ? (f.num?f.num+'. ':'')+f.title : id;
    };
    var html = '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:1rem 1.25rem">'
      + '<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">&#128064; Wie kijkt er mee</div>'
      + '<div style="font-size:12px;color:var(--mid);margin-bottom:.6rem">Uw begeleider heeft de volgende partij(en) beperkte, alleen-lezen inzage gegeven in dit traject:</div>'
      + lijst.map(function(v){
          return '<div style="font-size:12.5px;color:var(--sub);padding:2px 0">&#8226; <strong>'+esc(v.viewer_naam||'—')+'</strong> ('+esc(typeLabels[v.viewer_type]||v.viewer_type||'onbekend')+') — ziet: '+esc(faseLabel(v.scope_fase))+'</div>';
        }).join('')
      + '</div>';
    el.innerHTML = html;
  } catch(e) { el.innerHTML=''; }
}

