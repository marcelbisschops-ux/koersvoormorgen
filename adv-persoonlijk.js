// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// ACCEPT-019 (GO Marcel 30-11-2026): persoonlijke adviseurscockpit in de bestaande adviseursomgeving. Sinds cockpit
// stap 6 (03-12-2026) als menu-items in Mijn werkruimte (p-notities, p-script, p-opbrengst, p-matches, p-kaart): privénotities (omzetten naar een actie in de bestaande actielijst),
// gespreksscript voor het bezoekverslag, mijn opbrengst (uit Honoraria), fee en kans per match, en een landkaart van
// de relaties. Rechten, idempotentie en versiecontrole staan in de backend (worker/76); dit bestand toont en roept aan.
// Landkaart (besluit 04-12-2026 punt 2): achtergrondkaart van PDOK; vestigingen op adres (omgezet op de server via
// PDOK); een relatie zonder gevonden adres bij benadering op haar plaats (meegeleverde plaatsentabel). Een plaats die niet
// in de tabel staat wordt niet geraden maar apart vermeld. Afhankelijk van adv-werkruimte.js (wrApi, wrEsc, wrPagina, wrDatum, wrEuro, wrIdem).
function psBeginStaat() { return { tab: 'notities', notities: null, script: null, opbrengst: null, opbrengstVan: '', matches: null, orgs: null, kaart: null, kaartFilter: 'alle', kandidatenOpKaart: false, qm: null, qmFilter: 'alle', qmNieuw: null, qmConcept: {}, kf: null, kaartView: null, kaartSel: null, kaartAutoFit: false, kaartFitBox: null, bewerk: null, bevestig: null, melding: null, bezig: false }; }
var PS = psBeginStaat();
function psReset() { PS = psBeginStaat(); }
var PS_PRIO = { hoog: ['Hoog', 'wr-rood'], normaal: ['Normaal', 'wr-blauw'], laag: ['Laag', 'wr-grijs'] };

// Antwoorden van een eerdere sessie of een ander scherm negeren (zelfde patroon als ACCEPT-020 F-1/F-2).
function psApi(methode, pad, body) {
  var tok = G.token;
  return wrApi(methode, pad, body).then(function (r) { r.verouderd = G.token !== tok; return r; });
}
function psActief() { return /^wr-p-/.test(VIEW); }
function psMeld(soort, tekst) { PS.melding = { soort: soort, tekst: tekst }; }

function psToon(tab) {
  if (tab) PS.tab = tab;
  PS.bevestig = null;
  VIEW = 'wr-p-' + PS.tab;
  psTeken();
  psLaad();
}
function psLaad() {
  var t = PS.tab;
  if (t === 'notities') {
    // Notities en relaties samen laden: het formulier verschijnt pas als de keuzelijsten compleet zijn (geen hertekening
    // tijdens het typen).
    Promise.all([psApi('GET', '/mna/persoonlijk/notities'), PS.orgs ? Promise.resolve() : psLaadOrgs()]).then(function (x) {
      var r = x[0]; if (r.verouderd) return;
      PS.notities = r.status === 200 ? r.json.notities : { fout: r.json.error || 'Notities konden niet worden geladen.' };
      if (psActief() && PS.tab === 'notities') psTeken();
    });
  } else if (t === 'script') {
    psLaadScript().then(function () { if (psActief() && PS.tab === 'script') psTeken(); });
  } else if (t === 'opbrengst') {
    psApi('GET', '/mna/persoonlijk/opbrengst' + (PS.opbrengstVan ? '?gebruiker_id=' + encodeURIComponent(PS.opbrengstVan) : '')).then(function (r) { if (r.verouderd) return; PS.opbrengst = r.status === 200 ? r.json : { fout: r.json.error || 'Opbrengst kon niet worden geladen.' }; if (psActief() && PS.tab === 'opbrengst') psTeken(); });
  } else if (t === 'matches') {
    // Beide lijsten samen laden en één keer tekenen: twee losse hertekeningen konden invoer tijdens het typen wissen.
    Promise.all([psLaadMatches(), psLaadQm()]).then(function () { if (psActief() && PS.tab === 'matches') psTeken(); });
  } else if (t === 'kaart') {
    Promise.all([psLaadKaart(), PS.qm ? null : psLaadQm()]).then(function () { if (psActief()) psTeken(); });
    if (PS.kandidatenOpKaart && !PS.matches) psLaadMatches().then(function () { if (psActief()) psTeken(); });
  }
}
function psLaadOrgs() {
  return psApi('GET', '/gebruikers/crm/organisaties').then(function (r) { if (r.verouderd) return; PS.orgs = r.status === 200 && Array.isArray(r.json) ? r.json.map(function (o) { return { id: o.id, naam: o.naam, plaats: o.plaats || '' }; }) : { fout: r.json.error || 'Relaties konden niet worden geladen.' }; });
}
function psLaadScript() {
  return psApi('GET', '/mna/persoonlijk/script').then(function (r) { if (r.verouderd) return; PS.script = r.status === 200 ? { vragen: r.json.vragen, rev: r.json.rev } : { fout: r.json.error || 'Gespreksscript kon niet worden geladen.', vragen: [], rev: 0 }; });
}
// KVM-068: bewaarde matches tussen twee relaties (Quick Match), privé per adviseur. Eén bron: /gebruikers/crm/matches.
function psLaadQm() {
  return psApi('GET', '/gebruikers/crm/matches').then(function (r) { if (r.verouderd) return; PS.qm = r.status === 200 && Array.isArray(r.json.matches) ? r.json.matches : { fout: (r.json && r.json.error) || 'Bewaarde matches konden niet worden geladen.' }; });
}
function psLaadMatches() {
  return psApi('GET', '/mna/persoonlijk/matches').then(function (r) { if (r.verouderd) return; PS.matches = r.status === 200 ? r.json.mandaten : { fout: r.json.error || 'Matches konden niet worden geladen.' }; });
}

var PS_TITEL = { notities: ['Notities (privé)', 'Notities die alleen jij ziet. Zet een notitie om in een actie bij een mandaat of relatie.'], script: ['Gespreksscript', 'Je eigen vragen voor een bezoek of gesprek; ze verschijnen bij Quick Visit.'], opbrengst: ['Mijn opbrengst', 'Je persoonlijke aandeel in de honoraria, berekend met de honorariumafspraken.'], matches: ['Matching', 'Per kandidaat de verwachte transactiewaarde en kans. De fee volgt uit de honorariumafspraak en de verwachte closing van het mandaat; zonder eigen waarde geldt de transactiewaarde van het mandaat.'], kaart: ['Landkaart', 'Je relaties op de kaart, op basis van de plaats in de relatiegegevens.'] };
function psTeken() {
  // ACCEPT-019 in Mijn werkruimte: elk onderdeel is een eigen menu-item (p-<tab>); geen tweede tabbalk.
  var t = PS_TITEL[PS.tab] || ['Mijn werkruimte', ''];
  var h = '<div class="wr-kop"><h1 class="wr-titel">' + wrEsc(t[0]) + '</h1><div class="wr-sub">' + wrEsc(t[1]) + '</div></div>';
  if (PS.melding) h += '<div class="wr-melding ' + (PS.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '" role="status">' + wrEsc(PS.melding.tekst) + '</div>';
  var f = { notities: psNotitiesHtml, script: psScriptBeheerHtml, opbrengst: psOpbrengstHtml, matches: psMatchesHtml, kaart: psKaartHtml }[PS.tab];
  wrPagina('p-' + PS.tab, psCss() + h + f());
  if (PS.tab === 'kaart') psKaartStart();
}
function psCss() {
  return '<style>@media print{.hdr,.wr-nav,.ps-kf,.ps-map-knoppen,.ps-acties,.ps-kaartje,.kd-tabs,.wr-melding,button,select,input[type=search]{display:none!important}.wr-main{margin:0!important;padding:0!important}.ps-kaart-grid{display:block!important}.ps-map{break-inside:avoid;page-break-inside:avoid}table{font-size:10pt}}.ps-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 1rem}.ps-tab{border:1px solid var(--border2);background:var(--panel);border-radius:999px;padding:.35rem .8rem;font:600 12.5px \'IBM Plex Sans\',sans-serif;color:var(--mid);cursor:pointer}'
    + '.ps-tab-actief{border-color:var(--teal);color:var(--head);background:var(--teal-light)}.ps-kaart-svg{width:100%;max-width:520px;height:auto;display:block;background:var(--panel);border:1px solid var(--border);border-radius:var(--r2)}'
    + '.ps-notitie{background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:.7rem .9rem}.ps-notitie p{margin:.3rem 0;font-size:13px;white-space:pre-wrap;color:var(--sub);overflow-wrap:anywhere}'
    + '.ps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}.ps-grid label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--mid)}.ps-breed{grid-column:1/-1}'
    + '.ps-vraag{display:flex;gap:6px;align-items:center;margin:.3rem 0}.ps-vraag input{flex:1;min-width:0}.ps-getal{text-align:right;white-space:nowrap}.ps-match input{width:7.5rem}'
    + '.ps-kf{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:0 0 .6rem}.ps-kf label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;color:var(--mid)}.ps-kf input,.ps-kf select{width:9.5rem}.ps-kf .ps-kf-vink{flex-direction:row;align-items:center;gap:6px}.ps-kf .ps-kf-vink input{width:auto}'
    + '.ps-kaart-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(360px,1fr);gap:1rem;align-items:start}.ps-kaart-rechts{min-width:0;display:flex;flex-direction:column;height:calc(100vh - 375px);min-height:450px}.ps-kaart-lijstwrap{flex:1 1 auto;min-height:120px;overflow:auto}.ps-kaart-lijstwrap .wr-tabel th,.ps-kaart-lijstwrap .wr-tabel td{padding:5px 8px;font-size:12.5px}.ps-kaart-rechts details{flex:0 0 auto}'
    + '.ps-map{position:relative;overflow:hidden;height:calc(100vh - 410px);min-height:420px;background:#e8ecef;border:1px solid var(--border);border-radius:var(--r2);touch-action:none;cursor:grab;user-select:none}.ps-map:focus-visible{outline:2px solid var(--teal)}.ps-map-sleept{cursor:grabbing}'
    + '.ps-map-laag{position:absolute;inset:0}#ps-map-tegels img{position:absolute;width:256px;height:256px;pointer-events:none}.ps-map-over{position:absolute;left:0;top:0;pointer-events:none}.ps-map-over circle{fill:rgba(13,110,110,.08);stroke:var(--teal-dark);stroke-width:2;stroke-dasharray:6 4}'
    + '.ps-map-knoppen{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:4px}.ps-map-knoppen button{width:32px;height:32px;border:1px solid var(--border2);background:var(--panel);border-radius:6px;font:700 17px sans-serif;color:var(--head);cursor:pointer}'
    + '.ps-map-attr{position:absolute;right:4px;bottom:2px;font-size:10px;background:rgba(255,255,255,.75);padding:0 4px;color:#333}'
    + '.ps-mk{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.35);vertical-align:middle;margin-right:4px;font-style:normal}.ps-pt{position:absolute;transform:translate(-50%,-50%);padding:0;cursor:pointer;margin:0}'
    + '.ps-mk-verkoper{background:var(--teal-dark)}.ps-mk-koper{background:var(--gold-dark);border-radius:3px}.ps-mk-beide{background:linear-gradient(90deg,var(--teal-dark) 50%,var(--gold-dark) 50%)}.ps-mk-geen{background:#8a94a0}.ps-mk-match{background:#7b4fb3;border-radius:2px;transform:rotate(45deg)}.ps-pt.ps-mk-match{transform:translate(-50%,-50%) rotate(45deg)}'
    + '.ps-mk-benaderd{border-style:dashed;opacity:.85}.ps-mk-gekozen{box-shadow:0 0 0 3px var(--head);z-index:2}.ps-mk-cluster{width:auto;min-width:26px;height:26px;padding:0 6px;border-radius:13px;background:var(--head);color:#fff;font:700 12px sans-serif;line-height:22px;text-align:center}.ps-legenda .ps-mk-cluster{min-width:18px;height:18px;line-height:14px;font-size:10px}'
    + '.ps-legenda{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:var(--mid);margin:.4rem 0}.ps-kaartje{margin-bottom:.6rem}.ps-acties{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end;margin-top:.5rem}.ps-acties label{display:flex;flex-direction:column;font-size:11.5px;color:var(--mid)}.ps-rij-sel td{background:var(--teal-light)}'
    + '@media(max-width:900px){.ps-kaart-grid{grid-template-columns:1fr}.ps-map{height:60vh;min-height:320px}.ps-kaart-rechts{height:auto;min-height:0}.ps-kaart-lijstwrap{max-height:none}.ps-kf input,.ps-kf select{width:8rem}}'
    + '@media(max-width:600px){.wr-tabel th,.wr-tabel td{padding:4px 6px;font-size:12px}}</style>';
}

// ═══ 1. Privénotities ═══
function psNotitieForm(n) {
  n = n || {};
  var traj = (G.trajecten || []).filter(function (t) { return t.status !== 'afgesloten'; });
  var orgs = Array.isArray(PS.orgs) ? PS.orgs : [];
  var opt = function (lijst, waarde, leeg) { return '<option value="">' + leeg + '</option>' + lijst.map(function (x) { return '<option value="' + wrEsc(x.id) + '"' + (String(x.id).toUpperCase() === String(waarde || '').toUpperCase() ? ' selected' : '') + '>' + wrEsc(x.naam) + '</option>'; }).join(''); };
  // Een gekoppeld mandaat van een collega (eigenaar) staat niet in G.trajecten; laat het dan als keuze staan.
  if (n.traject_id && !traj.some(function (t) { return String(t.id).toUpperCase() === n.traject_id; })) traj = traj.concat([{ id: n.traject_id, kantoor_naam: n.traject_naam || n.traject_id }]);
  if (n.organisatie_id && !orgs.some(function (o) { return o.id === n.organisatie_id; })) orgs = orgs.concat([{ id: n.organisatie_id, naam: n.organisatie_naam || 'Relatie' }]);
  return '<form class="wr-paneel" onsubmit="return psNotitieOpslaan(event)" data-id="' + wrEsc(n.id || '') + '" data-rev="' + wrEsc(n.rev || 0) + '"><div class="ps-grid">'
    + '<label class="ps-breed">Titel<input name="titel" required maxlength="200" value="' + wrEsc(n.titel || '') + '"></label>'
    + '<label class="ps-breed">Notitie<textarea name="tekst" rows="3" maxlength="5000">' + wrEsc(n.tekst || '') + '</textarea></label>'
    + '<label>Prioriteit<select name="prioriteit">' + ['hoog', 'normaal', 'laag'].map(function (p) { return '<option value="' + p + '"' + ((n.prioriteit || 'normaal') === p ? ' selected' : '') + '>' + PS_PRIO[p][0] + '</option>'; }).join('') + '</select></label>'
    + '<label>Deadline<input name="deadline" type="date" value="' + wrEsc(n.deadline || '') + '"></label>'
    + '<label>Mandaat<select name="traject_id">' + opt(traj.map(function (t) { return { id: String(t.id).toUpperCase(), naam: t.kantoor_naam || t.id }; }), n.traject_id, 'Geen mandaat') + '</select></label>'
    + (orgs.length ? '<label>Relatie<select name="organisatie_id">' + opt(orgs, n.organisatie_id, 'Geen relatie') + '</select></label>' : '')
    + '</div><div class="wr-balk"><button class="btn btn-sm" type="submit"' + (PS.bezig ? ' disabled' : '') + '>' + (n.id ? 'Wijzigingen opslaan' : 'Notitie toevoegen') + '</button>'
    + (n.id ? '<button type="button" class="btn-outline wr-klein" onclick="psBewerk(null)">Annuleren</button>' : '') + '<span class="wr-sub">Alleen jij ziet deze notitie.</span></div></form>';
}
function psNotitiesHtml() {
  var l = PS.notities;
  if (!l || !PS.orgs) return '<div class="wr-leeg">Laden…</div>';
  var h = PS.bewerk ? '' : psNotitieForm(null);
  if (l.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(l.fout) + '</div>';
  if (!l.length) return h + '<div class="wr-leeg">Nog geen notities.</div>';
  var vandaag = wrVandaagIso();
  var kaart = function (n) {
    if (PS.bewerk === n.id) return psNotitieForm(n);
    var p = PS_PRIO[n.prioriteit] || PS_PRIO.normaal;
    var actie = n.actie ? '<span class="wr-label wr-groen">' + (n.actie.soort === 'overleg' ? 'Actie in het OHW-overleg' : 'Taak bij je relaties') + '</span>'
      : '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(n.id) + '" onclick="psNaarActie(this.dataset.id)">Maak er een actie van</button>';
    return '<div class="ps-notitie"><div class="wr-mandaat-kop"><span class="wr-label ' + p[1] + '">' + p[0] + '</span> <b>' + wrEsc(n.titel) + '</b>'
      + (n.deadline ? ' <span class="wr-label ' + (n.deadline < vandaag && n.status === 'open' ? 'wr-rood' : 'wr-grijs') + '">deadline ' + wrEsc(wrDatum(n.deadline)) + '</span>' : '')
      + (n.status === 'archief' ? ' <span class="wr-label wr-grijs">Gearchiveerd</span>' : '') + '</div>'
      + (n.tekst ? '<p>' + wrEsc(n.tekst) + '</p>' : '')
      + '<div class="wr-sub">' + [n.traject_naam ? 'Mandaat: ' + wrEsc(n.traject_naam) : '', n.organisatie_naam ? 'Relatie: ' + wrEsc(n.organisatie_naam) : '', 'bijgewerkt ' + wrEsc(wrDatum(n.updated_at))].filter(Boolean).join(' · ') + '</div>'
      + '<div class="wr-balk">' + actie
      + '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(n.id) + '" onclick="psBewerk(this.dataset.id)">Bewerken</button>'
      + '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(n.id) + '" data-status="' + (n.status === 'archief' ? 'open' : 'archief') + '" onclick="psArchiveer(this.dataset.id,this.dataset.status)">' + (n.status === 'archief' ? 'Terugzetten' : 'Archiveren') + '</button>'
      + (PS.bevestig === 'weg:' + n.id
        ? '<button type="button" class="btn btn-sm" data-id="' + wrEsc(n.id) + '" onclick="psVerwijder(this.dataset.id)">Ja, definitief verwijderen</button><button type="button" class="btn-outline wr-klein" onclick="PS.bevestig=null;psTeken()">Niet verwijderen</button>'
        : '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(n.id) + '" onclick="PS.bevestig=\'weg:\'+this.dataset.id;psTeken()">Verwijderen</button>')
      + '</div></div>';
  };
  var open = l.filter(function (n) { return n.status === 'open'; }), arch = l.filter(function (n) { return n.status !== 'open'; });
  h += '<div class="wr-lijst">' + open.map(kaart).join('') + '</div>';
  if (arch.length) h += '<details style="margin-top:1rem"><summary class="wr-h">Gearchiveerd (' + arch.length + ')</summary><div class="wr-lijst">' + arch.map(kaart).join('') + '</div></details>';
  return h + '<div class="wr-sub" style="margin-top:.8rem">Maak je een actie van een notitie, dan komt die in je bestaande actielijst: bij een mandaat als actie in het OHW-overleg en bij Mijn acties op het dashboard, anders als taak bij je relaties. De actie krijgt de titel en deadline; de notitietekst blijft privé.</div>';
}
function psBewerk(id) { PS.bewerk = id; psTeken(); }
function psNotitieUitForm(form) {
  var fd = new FormData(form), b = { titel: String(fd.get('titel') || '').trim(), tekst: String(fd.get('tekst') || ''), prioriteit: String(fd.get('prioriteit') || 'normaal'), deadline: String(fd.get('deadline') || '') || null, traject_id: String(fd.get('traject_id') || '') || null };
  if (fd.has('organisatie_id')) b.organisatie_id = String(fd.get('organisatie_id') || '') || null;
  return b;
}
function psNotitieOpslaan(e) {
  e.preventDefault();
  if (PS.bezig) return false;
  var form = e.target, id = form.dataset.id, b = psNotitieUitForm(form);
  if (!b.titel) { psMeld('fout', 'Geef de notitie een titel.'); psTeken(); return false; }
  if (id) b.rev = Number(form.dataset.rev); else b.idem = form.dataset.idem || (form.dataset.idem = wrIdem());
  PS.bezig = true;
  psApi('POST', id ? '/mna/persoonlijk/notitie/' + encodeURIComponent(id) : '/mna/persoonlijk/notitie', b).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { psMeld('ok', id ? 'Notitie bijgewerkt.' : 'Notitie toegevoegd.'); PS.bewerk = null; psToon('notities'); return; }
    if (r.status === 409 && r.json.actueel) { psMeld('fout', r.json.error); psVervang(r.json.actueel); }
    else psMeld('fout', r.json.error || 'Opslaan is niet gelukt. Je invoer staat nog in het scherm.');
    var el = document.querySelector('#wr-melding-plek'); if (el) el.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(PS.melding.tekst) + '</div>';
    if (r.status === 409) psTeken();
  });
  return false;
}
function psVervang(n) { if (Array.isArray(PS.notities)) PS.notities = PS.notities.map(function (x) { return x.id === n.id ? n : x; }); }
function psZoek(id) { return (Array.isArray(PS.notities) ? PS.notities : []).filter(function (x) { return x.id === id; })[0]; }
function psArchiveer(id, status) {
  var n = psZoek(id); if (!n || PS.bezig) return;
  PS.bezig = true;
  psApi('POST', '/mna/persoonlijk/notitie/' + encodeURIComponent(id), { status: status, rev: n.rev }).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { psVervang(r.json.notitie); psMeld('ok', status === 'archief' ? 'Notitie gearchiveerd.' : 'Notitie teruggezet.'); }
    else { if (r.json.actueel) psVervang(r.json.actueel); psMeld('fout', r.json.error || 'Niet gelukt.'); }
    if (psActief()) psTeken();
  });
}
function psVerwijder(id) {
  if (PS.bezig) return; PS.bezig = true; PS.bevestig = null;
  psApi('POST', '/mna/persoonlijk/notitie/' + encodeURIComponent(id) + '/verwijderen', {}).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { PS.notities = (PS.notities || []).filter(function (x) { return x.id !== id; }); psMeld('ok', 'Notitie verwijderd.'); }
    else psMeld('fout', r.json.error || 'Verwijderen is niet gelukt.');
    if (psActief()) psTeken();
  });
}
function psNaarActie(id) {
  if (PS.bezig) return; PS.bezig = true;
  psApi('POST', '/mna/persoonlijk/notitie/' + encodeURIComponent(id) + '/naar-actie', {}).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) {
      if (r.json.notitie) psVervang(r.json.notitie); else { var n = psZoek(id); if (n) n.actie = r.json.actie; }
      psMeld('ok', r.json.actie.soort === 'overleg' ? 'Actie aangemaakt in het OHW-overleg; je ziet hem ook bij Mijn acties op het dashboard.' : 'Taak aangemaakt; je ziet hem bij je open taken op het dashboard.');
      if (WR) WR.mijn = null;
    } else psMeld('fout', r.json.error || 'Er kon geen actie worden gemaakt.');
    if (psActief()) psTeken();
  });
}

// ═══ 2. Gespreksscript ═══
function psScriptBeheerHtml() {
  var s = PS.script;
  if (!s) return '<div class="wr-leeg">Laden…</div>';
  if (s.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(s.fout) + '</div>';
  if (!PS.scriptConcept) PS.scriptConcept = s.vragen.map(function (v) { return { id: v.id, tekst: v.tekst }; });
  var c = PS.scriptConcept;
  var h = '<div class="wr-paneel"><div class="wr-sub" style="margin-bottom:.5rem">De vragen die je bij een gesprek wilt stellen. Ze staan in het bezoekverslag (+ Bezoekverslag); wat je daar invult komt in de tekst van het verslag. Maximaal 30 vragen.</div>';
  h += c.length ? c.map(function (v, i) {
    return '<div class="ps-vraag"><span class="wr-sub">' + (i + 1) + '.</span><input aria-label="Vraag ' + (i + 1) + '" maxlength="300" value="' + wrEsc(v.tekst) + '" data-i="' + i + '" oninput="PS.scriptConcept[this.dataset.i].tekst=this.value">'
      + '<button type="button" class="btn-outline wr-klein" aria-label="Omhoog" data-i="' + i + '" onclick="psVraagSchuif(+this.dataset.i,-1)"' + (i ? '' : ' disabled') + '>↑</button>'
      + '<button type="button" class="btn-outline wr-klein" aria-label="Omlaag" data-i="' + i + '" onclick="psVraagSchuif(+this.dataset.i,1)"' + (i < c.length - 1 ? '' : ' disabled') + '>↓</button>'
      + '<button type="button" class="btn-outline wr-klein" aria-label="Verwijderen" data-i="' + i + '" onclick="PS.scriptConcept.splice(+this.dataset.i,1);psTeken()">×</button></div>';
  }).join('') : '<div class="wr-leeg">Nog geen vragen.</div>';
  h += '<div class="wr-balk"><button type="button" class="btn-outline wr-klein" onclick="psVraagErbij()"' + (c.length >= 30 ? ' disabled' : '') + '>+ Vraag</button><span class="wr-spacer"></span>'
    + '<button type="button" class="btn btn-sm" onclick="psScriptOpslaan()"' + (PS.bezig ? ' disabled' : '') + '>Gespreksscript opslaan</button></div></div>';
  return h;
}
function psVraagErbij() { PS.scriptConcept.push({ id: null, tekst: '' }); psTeken(); var l = document.querySelectorAll('.ps-vraag input'); if (l.length) l[l.length - 1].focus(); }
function psVraagSchuif(i, d) { var c = PS.scriptConcept, j = i + d; if (j < 0 || j >= c.length) return; var x = c[i]; c[i] = c[j]; c[j] = x; psTeken(); }
function psScriptOpslaan() {
  if (PS.bezig || !PS.script) return; PS.bezig = true;
  var vragen = PS.scriptConcept.filter(function (v) { return (v.tekst || '').trim(); }).map(function (v) { return v.id ? { id: v.id, tekst: v.tekst } : v.tekst; });
  psApi('POST', '/mna/persoonlijk/script', { vragen: vragen, rev: PS.script.rev }).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { PS.script = { vragen: r.json.vragen, rev: r.json.rev }; PS.scriptConcept = null; psMeld('ok', 'Gespreksscript opgeslagen.'); }
    else if (r.status === 409 && r.json.actueel) { PS.script = r.json.actueel; PS.scriptConcept = null; psMeld('fout', r.json.error); }
    else psMeld('fout', r.json.error || 'Opslaan is niet gelukt. Je vragen staan nog in het scherm.');
    if (psActief()) psTeken();
  });
}
// Haakje voor het bezoekverslag (adv-bezoek.js): de vragen van het eigen script met een antwoordveld per vraag.
// De antwoorden staan in BV.f.script_antw (dus ook in het concept) en gaan via bvTekstMetScript in de verslagtekst.
function psScriptHtml() {
  if (!PS.script) {
    if (!PS.scriptLaden) { PS.scriptLaden = true; psLaadScript().then(function () { PS.scriptLaden = false; if (typeof BV !== 'undefined' && BV && typeof bvTeken === 'function') bvTeken(); }); }
    return '';
  }
  var v = (PS.script.vragen || []);
  if (!v.length) return '<div class="field"><span class="bv-sub">Tip: zet je vaste gespreksvragen klaar onder Mijn werkruimte → Gespreksscript; ze verschijnen dan hier.</span></div>';
  var a = (BV && BV.f && BV.f.script_antw) || {};
  return '<details class="field" open><summary><b>Gespreksscript</b> <span class="bv-sub">(je antwoorden komen in het verslag)</span></summary>' + v.map(function (q) {
    return '<div class="field"><label for="bv-sc-' + wrEsc(q.id) + '">' + wrEsc(q.tekst) + '</label><textarea id="bv-sc-' + wrEsc(q.id) + '" rows="2" data-id="' + wrEsc(q.id) + '" data-vraag="' + wrEsc(q.tekst) + '" oninput="psScriptAntwoord(this.dataset.id,this.dataset.vraag,this.value)">' + wrEsc((a[q.id] && a[q.id].a) || '') + '</textarea></div>';
  }).join('') + '</details>';
}
function psScriptAntwoord(id, vraag, antwoord) {
  if (!BV || !BV.f) return;
  BV.f.script_antw = BV.f.script_antw || {};
  BV.f.script_antw[id] = { v: vraag, a: antwoord };
  if (typeof bvGewijzigd === 'function') bvGewijzigd();
}

// ═══ 3. Mijn opbrengst ═══
function psOpbrengstHtml() {
  var o = PS.opbrengst;
  if (!o) return '<div class="wr-leeg">Laden…</div>';
  if (o.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(o.fout) + '</div>';
  var eur = function (v) { return v === null || v === undefined ? '<span class="wr-sub">onbekend</span>' : wrEuro(v); };
  var h = '';
  if ((o.collegas || []).length) h += '<div class="wr-balk"><label>Adviseur<select onchange="PS.opbrengstVan=this.value;PS.opbrengst=null;psToon(\'opbrengst\')">' + o.collegas.map(function (c) { return '<option value="' + wrEsc(c.id) + '"' + (c.id === o.adviseur.id ? ' selected' : '') + '>' + wrEsc(c.naam) + '</option>'; }).join('') + '</select></label><span class="wr-sub">Als kantooreigenaar zie je de opbrengst per medewerker.</span></div>';
  var t = o.totaal;
  h += '<div class="wr-mandaat-grid" style="margin-bottom:1rem">'
    + [['Verschuldigd tot nu', t.verschuldigd], ['Gefactureerd', t.gefactureerd], ['Ontvangen', t.ontvangen], ['Verwacht (lopende mandaten)', t.verwacht], ['Gewogen met kans', t.gewogen]].map(function (x) {
      return '<div class="wr-paneel" style="margin:0"><div class="wr-sub">' + x[0] + '</div><b>' + wrEuro(x[1].bedrag) + '</b>' + (x[1].onbekend ? '<div class="wr-sub">' + x[1].onbekend + ' mandaat' + (x[1].onbekend === 1 ? '' : 'en') + ' onbekend</div>' : '') + '</div>';
    }).join('') + '</div>';
  h += '<div class="wr-sub" style="margin-bottom:.6rem">' + wrEsc(o.toelichting) + ' Peildatum ' + wrEsc(wrDatum(o.peildatum)) + '.' + (t.zonder_afspraak ? ' ' + t.zonder_afspraak + ' mandaat' + (t.zonder_afspraak === 1 ? '' : 'en') + ' zonder honorariumafspraak tellen niet mee.' : '') + '</div>';
  if (!o.mandaten.length) return h + '<div class="wr-leeg">Geen mandaten op naam van deze adviseur.</div>';
  h += '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Mandaat</th><th class="ps-getal">Verschuldigd</th><th class="ps-getal">Gefactureerd</th><th class="ps-getal">Ontvangen</th><th class="ps-getal">Verwacht</th><th class="ps-getal">Gewogen</th></tr></thead><tbody>'
    + o.mandaten.map(function (m) {
      var tn = m.tot_nu, v = m.verwacht;
      return '<tr><td>' + wrEsc(m.naam || m.id) + '<div class="wr-sub">' + (m.soort === 'koopmandaat' ? 'Koopmandaat' : 'Verkoopmandaat') + (m.status ? ' · ' + wrEsc(m.status) : '') + (!m.afspraak ? ' · geen honorariumafspraak' : (v && v.ontbreekt && v.ontbreekt.length ? ' · ' + wrEsc(v.uitleg) : '')) + '</div></td>'
        + '<td class="ps-getal">' + (tn ? eur(tn.verschuldigd) : '—') + '</td><td class="ps-getal">' + (tn ? eur(tn.gefactureerd) : '—') + '</td><td class="ps-getal">' + (tn ? eur(tn.ontvangen) : '—') + '</td>'
        + '<td class="ps-getal">' + (v && m.afspraak ? eur(v.bedrag) : '—') + '</td><td class="ps-getal">' + (v && m.afspraak ? eur(v.gewogen) + (v.kans_pct !== null && v.kans_pct !== undefined ? '<div class="wr-sub">kans ' + v.kans_pct + '%</div>' : '') : '—') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  return h + '<div class="wr-sub" style="margin-top:.6rem">De bedragen komen uit Honoraria van elk mandaat (afspraken, gebeurtenissen, facturen en betalingen). Verwacht en gewogen gebruiken de verwachte closing en kans uit het OHW-overleg.</div>';
}

// ═══ 5. Fee en kans per match ═══
function psMatchesHtml() { return psQmHtml() + '<h3 class="wr-h3">Kandidaten bij je mandaten</h3>' + psMandaatMatchesHtml(); }
function psMandaatMatchesHtml() {
  var l = PS.matches;
  if (!l) return '<div class="wr-leeg">Laden…</div>';
  if (l.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(l.fout) + '</div>';
  if (!l.length) return '<div class="wr-leeg">Nog geen kandidaten bij je mandaten. Kandidaten voeg je toe in het traject onder Kandidaten.</div>';
  var eur = function (v) { return v === null || v === undefined ? '<span class="wr-sub">onbekend</span>' : wrEuro(v); };
  var h = '';
  // ACCEPT-UX-0412 (UX-4): leesbare stap en afloop in plaats van technische codes (zelfde woorden als Kandidaten in het traject).
  var stapTekst = { longlist: 'Longlist', teaser: 'Teaser verstuurd', reactie: 'Interesse gemeld', nda: 'NDA', im: 'IM gedeeld', shortlist: 'Shortlist', akkoord: 'Akkoord opdrachtgever', gesprek: 'In gesprek', bod: 'Bod ontvangen', loi: 'LOI getekend' };
  var afloopTekst = { afgewezen_kandidaat: 'geen interesse', geen_reactie: 'geen reactie', niet_doorgaan: 'niet doorgaan', bezwaar: 'bezwaar' };
  // 09-12-2026 (UX-4): matching als werkplek. Status volgt de kandidatenlijst van het traject (geen eigen statusveld):
  // afgesloten = afgewezen, longlist = voorgesteld, verder in het proces = actief.
  var statusVan = function (k) { return k.afloop ? 'afgewezen' : (k.stap === 'longlist' ? 'voorgesteld' : 'actief'); };
  var ST = { voorgesteld: 'Voorgesteld', actief: 'Actief', afgewezen: 'Afgewezen' };
  var tel = { alle: 0, voorgesteld: 0, actief: 0, afgewezen: 0 };
  l.forEach(function (m) { m.matches.forEach(function (k) { tel.alle++; tel[statusVan(k)]++; }); });
  var fs = ST[PS.matchStatus] ? PS.matchStatus : 'alle';
  h += '<div class="kd-tabs" role="tablist" aria-label="Status van de matches">' + [['alle', 'Alle'], ['voorgesteld', 'Voorgesteld'], ['actief', 'Actief'], ['afgewezen', 'Afgewezen']].map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (t[0] === fs ? ' kd-actief' : '') + '" data-match-status="' + t[0] + '" aria-selected="' + (t[0] === fs) + '" onclick="PS.matchStatus=this.dataset.matchStatus;psTeken()">' + t[1] + ' (' + tel[t[0]] + ')</button>'; }).join('') + '</div>';
  var blokken = l.map(function (m) {
    var a = m.afspraak;
    var kop = '<div class="wr-mandaat"><div class="wr-mandaat-kop"><b>' + wrEsc(m.naam || m.traject_id) + '</b><span class="wr-sub">Mandaat: ' + (a ? 'transactiewaarde ' + (a.transactiewaarde !== null && a.transactiewaarde !== undefined ? wrEuro(a.transactiewaarde) : 'onbekend') + ' · closing ' + wrEsc(a.verwacht_closing || 'onbekend') + ' · kans ' + (a.kans_pct !== null && a.kans_pct !== undefined ? a.kans_pct + '%' : 'onbekend') : 'nog geen verwachting vastgelegd in het OHW-overleg') + '</span></div>'
      + (m.honorariumafspraak ? '' : '<div class="wr-melding wr-oranje-bg">Leg eerst bij Honoraria van dit mandaat de vergoeding vast; zonder afspraak is de fee onbekend.</div>');
    var zicht = m.matches.filter(function (k) { return fs === 'alle' || statusVan(k) === fs; });
    if (!zicht.length) return '';
    var rijen = zicht.map(function (k) {
      var bev = PS.bevestig === 'mandaat:' + k.id;
      return '<tr class="ps-match" data-status="' + statusVan(k) + '"><td>' + wrEsc(k.naam) + ' <span class="wr-label ' + (statusVan(k) === 'afgewezen' ? 'wr-rood' : statusVan(k) === 'actief' ? 'wr-groen' : 'wr-blauw') + '">' + ST[statusVan(k)] + '</span><div class="wr-sub">' + wrEsc([k.plaats, stapTekst[k.stap] || k.stap, k.afloop ? 'afgesloten: ' + (afloopTekst[k.afloop] || k.afloop) : ''].filter(Boolean).join(' · ')) + '</div></td>'
        + '<td><input ' + kvmBedragVeld() + ' aria-label="Verwachte transactiewaarde ' + wrEsc(k.naam) + '" id="ps-tw-' + wrEsc(k.id) + '" value="' + wrEsc(kvmBedragTekst(k.transactiewaarde)) + '" placeholder="' + (k.transactiewaarde_bron === 'mandaat' ? 'van mandaat' : '') + '"></td>'
        + '<td><input type="number" min="0" max="100" step="5" inputmode="numeric" aria-label="Kans ' + wrEsc(k.naam) + '" id="ps-kans-' + wrEsc(k.id) + '" value="' + wrEsc(k.kans_pct === null ? '' : k.kans_pct) + '" style="width:4.5rem"></td>'
        + '<td class="ps-getal">' + eur(k.fee.bedrag) + (k.fee.bedrag === null && k.fee.uitleg ? '<div class="wr-sub">' + wrEsc(k.fee.uitleg) + '</div>' : '') + '</td><td class="ps-getal">' + eur(k.fee.gewogen) + '</td>'
        + '<td><button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(k.id) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchOpslaan(this.dataset.t,this.dataset.id)">Opslaan</button>'
        + '<button type="button" class="btn-outline wr-klein" data-n="' + wrEsc(k.naam) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchActie(this.dataset.t,this.dataset.n)">+ Actie</button>'
        + (bev ? '<div class="wr-sub">Waarde en kans van deze match worden de verwachting van het mandaat.</div><button type="button" class="btn btn-sm" data-id="' + wrEsc(k.id) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchNaarMandaat(this.dataset.t,this.dataset.id)">Bevestigen</button><button type="button" class="btn-outline wr-klein" onclick="PS.bevestig=null;psTeken()">Annuleren</button>'
          : ((k.transactiewaarde !== null || k.kans_pct !== null) ? '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(k.id) + '" onclick="PS.bevestig=\'mandaat:\'+this.dataset.id;psTeken()">Gebruik voor het mandaat</button>' : '')) + '</td></tr>';
    }).join('');
    kop = kop.replace('</span>', '</span> <button type="button" class="wr-link wr-klein" data-t="' + wrEsc(m.traject_id) + '" onclick="psKandidatenInDossier(this.dataset.t)">Kandidaten in het dossier</button>');
    return kop + '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Kandidaat</th><th>Transactiewaarde (€)</th><th>Kans (%)</th><th class="ps-getal">Fee</th><th class="ps-getal">Gewogen</th><th></th></tr></thead><tbody>' + rijen + '</tbody></table></div></div>';
  }).join('');
  return h + (blokken || '<div class="wr-leeg">Geen matches met deze status.</div>');
}
// ═══ KVM-068 Quick Match: bewaarde matches tussen twee relaties, zonder mandaat ═══
// Statussen: een potentiële match is nadrukkelijk nog geen geïnteresseerde partij; 'interesse' alleen als die bevestigd is.
var PS_QM_STATUS = [['potentieel', 'Potentiële match'], ['interesse', 'Bevestigde interesse'], ['gekwalificeerd', 'Gekwalificeerde kandidaat'], ['longlist', 'Op longlist'], ['shortlist', 'Op shortlist'], ['afgewezen', 'Afgewezen']];
function psQmStatusTekst(st) { var x = PS_QM_STATUS.filter(function (s) { return s[0] === st; })[0]; return x ? x[1] : st; }
function psQmKaartForm(x) {
  var ander = (Array.isArray(PS.kaart) ? PS.kaart : []).filter(function (r) { return r.id !== x.id; }).sort(function (a, b) { return String(a.naam).localeCompare(String(b.naam), 'nl'); });
  if (!ander.length) return '';
  return '<form class="ps-acties" data-testid="ps-qm-nieuw" data-id="' + wrEsc(x.id) + '" onsubmit="return psQmNieuw(event,this)"><label>Match vastleggen: ' + wrEsc(x.naam) + ' is <select name="rol" aria-label="Rol van deze relatie"><option value="verkoper">verkoper</option><option value="koper">koper</option></select></label>'
    + '<label>met <select name="ander" required aria-label="Andere relatie"><option value="">Kies een relatie</option>' + ander.map(function (r) { return '<option value="' + wrEsc(r.id) + '">' + wrEsc(r.naam + (r.plaats ? ' (' + r.plaats + ')' : '')) + '</option>'; }).join('') + '</select></label>'
    + '<button type="submit" class="btn-outline wr-klein">Potentiële match vastleggen</button></form>';
}
function psQmNieuw(e, form) {
  e.preventDefault(); if (PS.bezig) return false;
  var ik = form.dataset.id, ander = form.ander.value, verkoper = form.rol.value === 'verkoper';
  if (!ander) return false;
  PS.bezig = true;
  psApi('POST', '/gebruikers/crm/matches', { koper_org_id: verkoper ? ander : ik, verkoper_org_id: verkoper ? ik : ander }).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { psMeld('ok', r.json.nieuw === false ? 'Deze match stond al in je bewaarde matches (' + psQmStatusTekst(r.json.match.status) + ').' : 'Potentiële match vastgelegd: ' + r.json.match.koper_naam + ' en ' + r.json.match.verkoper_naam + '. Je vindt hem onder Matching.'); PS.qm = null; return psLaadQm().then(function () { if (psActief()) psTeken(); }); }
    psMeld('fout', (r.json && r.json.error) || 'Vastleggen is niet gelukt.'); if (psActief()) psTeken();
  });
  return false;
}
function psQmHtml() {
  var l = PS.qm;
  var h = '<h3 class="wr-h3">Bewaarde matches (Quick Match)</h3><div class="wr-sub">Matches tussen twee relaties, ook zonder koop- of verkoopmandaat. Alleen jij ziet ze. Een potentiële match is nog geen geïnteresseerde partij. Leg een match vast vanuit de landkaart.</div>';
  if (!l) return h + '<div class="wr-leeg">Laden…</div>';
  if (l.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(l.fout) + '</div>';
  if (!l.length) return h + '<div class="wr-leeg" data-testid="ps-qm-leeg">Nog geen bewaarde matches.</div>';
  var fs = PS.qmFilter || 'alle', zicht = l.filter(function (m) { return fs === 'alle' || m.status === fs; });
  var eur = function (v) { return v === null || v === undefined ? '<span class="wr-sub">onbekend</span>' : wrEuro(v); };
  var tot = { pot: 0, verw: 0 }; zicht.forEach(function (m) { if (m.status === 'afgewezen') return; tot.pot += m.financien.potentieel || 0; tot.verw += m.financien.verwacht || 0; });
  h += '<div class="kd-tabs" role="tablist" aria-label="Status van de bewaarde matches">' + [['alle', 'Alle']].concat(PS_QM_STATUS).map(function (t) { var n = t[0] === 'alle' ? l.length : l.filter(function (m) { return m.status === t[0]; }).length; return '<button type="button" role="tab" class="kd-tab' + (t[0] === fs ? ' kd-actief' : '') + '" aria-selected="' + (t[0] === fs) + '" data-s="' + t[0] + '" onclick="PS.qmFilter=this.dataset.s;psTeken()">' + t[1] + ' (' + n + ')</button>'; }).join('') + '</div>';
  h += '<div class="wr-regel" data-testid="ps-qm-totaal">Potentiële fee: <b>' + wrEuro(tot.pot) + '</b> · verwacht (gewogen met kans): <b>' + wrEuro(tot.verw) + '</b> <span class="wr-sub">Indicatief; afgewezen matches tellen niet mee. Onbekende waarde of kans telt als 0.</span> <button type="button" class="btn-outline wr-klein" onclick="window.print()">Printen</button></div>';
  var mandaten = (G.trajecten || []).filter(function (t) { return t.status !== 'afgesloten' && t.opdrachtgever_rol !== 'koper' && p1cEigenTrajectCode(G.trajecten, t.id); });
  h += '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="ps-qm-lijst"><thead><tr><th>Koper</th><th>Verkoper</th><th>Status</th><th>Ondernemingswaarde (€)</th><th>Fee (%)</th><th>Kans (%)</th><th class="ps-getal">Potentieel</th><th class="ps-getal">Verwacht</th><th></th></tr></thead><tbody>'
    + zicht.map(function (m) {
      var id = wrEsc(m.id), bev = PS.bevestig === 'qm:' + m.id, c = (PS.qmConcept || {})[m.id] || {};
      var wv = function (k, v) { return c[k] !== undefined ? c[k] : (v === null || v === undefined ? '' : v); }, bw = ' oninput="psQmConcept(this)" onchange="psQmConcept(this)" data-mid="' + id + '"';
      return '<tr data-testid="ps-qm-rij" data-id="' + id + '"><td><button type="button" class="wr-link" data-id="' + wrEsc(m.koper_org_id) + '" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)">' + wrEsc(m.koper_naam) + '</button></td>'
        + '<td><button type="button" class="wr-link" data-id="' + wrEsc(m.verkoper_org_id) + '" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)">' + wrEsc(m.verkoper_naam) + '</button>' + (m.notitie ? '<div class="wr-sub">' + wrEsc(m.notitie) + '</div>' : '') + '</td>'
        + '<td><select id="ps-qm-st-' + id + '" data-k="st" aria-label="Status"' + bw + '>' + PS_QM_STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === wv('st', m.status) ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></td>'
        + '<td><input type="number" min="0" step="1000" id="ps-qm-ev-' + id + '" data-k="ev" aria-label="Ondernemingswaarde"' + bw + ' value="' + wrEsc(wv('ev', m.ondernemingswaarde)) + '" style="width:8rem"></td>'
        + '<td><input type="number" min="0" max="100" step="0.1" id="ps-qm-fee-' + id + '" data-k="fee" aria-label="Fee"' + bw + ' value="' + wrEsc(wv('fee', m.fee_pct)) + '" style="width:4.5rem"></td>'
        + '<td><input type="number" min="0" max="100" step="5" id="ps-qm-kans-' + id + '" data-k="kans" aria-label="Kans"' + bw + ' value="' + wrEsc(wv('kans', m.slagingskans_pct)) + '" style="width:4.5rem"></td>'
        + '<td class="ps-getal">' + eur(m.financien.potentieel) + '</td><td class="ps-getal">' + eur(m.financien.verwacht) + '</td>'
        + '<td class="ps-qm-acties"><button type="button" class="btn-outline wr-klein" data-id="' + id + '" onclick="psQmOpslaan(this.dataset.id)">Opslaan</button>'
        + '<button type="button" class="btn-outline wr-klein" data-n="' + wrEsc(m.koper_naam + ' en ' + m.verkoper_naam) + '" onclick="psMatchActie(\'\',this.dataset.n)">+ Actie</button>'
        + (mandaten.length ? '<form class="ps-acties" data-id="' + wrEsc(m.koper_org_id) + '" data-n="' + wrEsc(m.koper_naam) + '" onsubmit="return psQmNaarTraject(event,this)"><select name="traject" required aria-label="Verkoopmandaat"><option value="">Koper op longlist van…</option>' + mandaten.map(function (t) { return '<option value="' + wrEsc(t.id) + '">' + wrEsc(t.kantoor_naam || t.id) + '</option>'; }).join('') + '</select><button type="submit" class="btn-outline wr-klein">Koppelen</button></form>' : '')
        + (bev ? '<button type="button" class="btn btn-sm" data-id="' + id + '" onclick="psQmVerwijder(this.dataset.id)">Definitief verwijderen</button><button type="button" class="btn-outline wr-klein" onclick="PS.bevestig=null;psTeken()">Annuleren</button>'
          : '<button type="button" class="btn-outline wr-klein" data-id="' + id + '" onclick="PS.bevestig=\'qm:\'+this.dataset.id;psTeken()">Verwijderen</button>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  return h;
}
function psQmConcept(el) { var id = el.dataset.mid; PS.qmConcept = PS.qmConcept || {}; (PS.qmConcept[id] = PS.qmConcept[id] || {})[el.dataset.k] = el.value; }
function psQmZoek(id) { return (Array.isArray(PS.qm) ? PS.qm : []).filter(function (m) { return m.id === id; })[0]; }
function psQmOpslaan(id) {
  var m = psQmZoek(id); if (!m || PS.bezig) return;
  var w = function (k) { var el = document.getElementById('ps-qm-' + k + '-' + id); return el ? el.value : ''; };
  var getal = function (v) { return v === '' ? null : Number(v); };
  PS.bezig = true;
  psApi('POST', '/gebruikers/crm/matches/' + encodeURIComponent(id), { rev: m.rev, status: w('st'), ondernemingswaarde: getal(w('ev')), fee_pct: getal(w('fee')), slagingskans_pct: getal(w('kans')) }).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    // R-K068-FE (Codex): alleen na geslaagd opslaan het concept wissen. Bij een gelijktijdige wijziging (409) of een andere fout
    // blijft wat je zelf hebt aangepast staan; de overige velden tonen de actuele versie, zodat je controleert en opnieuw opslaat.
    if (r.status === 200) delete PS.qmConcept[id];
    psMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Match bijgewerkt.' : r.status === 409 ? 'De match is intussen gewijzigd. Wat jij hebt aangepast staat er nog; de overige velden zijn bijgewerkt. Controleer en sla opnieuw op.' : (r.json && r.json.error) || 'Opslaan is niet gelukt. Je invoer staat er nog.');
    psLaadQm().then(function () { if (psActief()) psTeken(); });
  });
}
function psQmVerwijder(id) {
  if (PS.bezig) return; PS.bezig = true; PS.bevestig = null;
  psApi('POST', '/gebruikers/crm/matches/' + encodeURIComponent(id) + '/verwijderen', {}).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    psMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Match verwijderd. De relaties zelf blijven bestaan.' : (r.json && r.json.error) || 'Verwijderen is niet gelukt.');
    psLaadQm().then(function () { if (psActief()) psTeken(); });
  });
}
// Koper aan een traject koppelen: via de bestaande longlistroute van het kaartpunt (geen tweede schrijfpad).
function psQmNaarTraject(e, form) {
  e.preventDefault();
  var x = (Array.isArray(PS.kaart) ? PS.kaart : []).filter(function (r) { return r.id === form.dataset.id; })[0];
  if (!x && !form.dataset.herlaad) { form.dataset.herlaad = '1'; psLaadKaart().then(function () { psQmNaarTraject(e, form); }); return false; }
  if (!x) { psMeld('fout', 'Deze relatie is niet (meer) beschikbaar.'); psTeken(); return false; }
  return psKaartMatch(e, form);
}
// Zoekprofielen (KVM-068): de filters van de landkaart onder een eigen naam bewaren, alleen in deze browser.
function psZpVak() { var e = String(G.email || ''), h = 5381; for (var i = 0; i < e.length; i++) h = ((h * 33) ^ e.charCodeAt(i)) >>> 0; return 'kvm-zoekprofielen-' + h.toString(36); }
function psZpLees() { try { var x = JSON.parse(window.localStorage.getItem(psZpVak()) || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch (e) { return {}; } }
function psZpHtml() {
  var z = psZpLees(), namen = Object.keys(z).sort();
  return '<div class="ps-kf ps-zp" role="group" aria-label="Zoekprofielen"><label>Zoekprofiel <select data-testid="ps-zp-kies" aria-label="Zoekprofiel kiezen" onchange="psZpKies(this.value)"><option value="">Kies een bewaard profiel</option>' + namen.map(function (n) { return '<option value="' + wrEsc(n) + '"' + (n === PS.zpGekozen ? ' selected' : '') + '>' + wrEsc(n) + '</option>'; }).join('') + '</select></label>'
    + '<label>Huidige filters bewaren als <input type="text" maxlength="60" data-testid="ps-zp-naam" aria-label="Naam van het zoekprofiel"></label><button type="button" class="btn-outline wr-klein" data-testid="ps-zp-bewaar" onclick="psZpBewaar()">Bewaren</button>'
    + (namen.length ? '<button type="button" class="btn-outline wr-klein" onclick="psZpWis()">Gekozen profiel verwijderen</button>' : '') + '</div>';
}
function psZpBewaar() {
  var el = document.querySelector('[data-testid=ps-zp-naam]'), naam = el ? el.value.trim() : '';
  if (!naam) { psMeld('fout', 'Geef het zoekprofiel een naam.'); psTeken(); return; }
  var f = psKf(), z = psZpLees();
  z[naam] = { kans: f.kans, profiel: f.profiel, omzetMin: f.omzetMin, omzetMax: f.omzetMax, mwMin: f.mwMin, mwMax: f.mwMax, dienst: f.dienst, zoek: f.zoek, straal: f.straal, centrum: f.centrum, type: f.type, sort: f.sort };
  try { window.localStorage.setItem(psZpVak(), JSON.stringify(z)); psMeld('ok', 'Zoekprofiel "' + naam + '" bewaard in deze browser.'); } catch (e) { psMeld('fout', 'Bewaren is in deze browser niet mogelijk.'); }
  PS.zpGekozen = naam; psTeken();
}
function psZpKies(naam) { var z = psZpLees()[naam]; if (!z) return; PS.kf = null; var f = psKf(); Object.keys(z).forEach(function (k) { f[k] = z[k]; }); PS.zpGekozen = naam; psKaartNaFilter(); }
function psZpWis() { var z = psZpLees(); if (!PS.zpGekozen || !z[PS.zpGekozen]) { psMeld('fout', 'Kies eerst het profiel dat je wilt verwijderen.'); psTeken(); return; } delete z[PS.zpGekozen]; try { window.localStorage.setItem(psZpVak(), JSON.stringify(z)); } catch (e) { /* niets */ } psMeld('ok', 'Zoekprofiel verwijderd.'); PS.zpGekozen = null; psTeken(); }
// + Actie bij een match: het bestaande actieformulier op Vandaag, vooraf ingevuld (geen tweede schrijfpad).
function psMatchActie(tid, naam) {
  if (typeof CK === 'undefined') return;
  wrToon('dashboard'); // sluit bij navigatie een open formulier; daarna openen met de voorinvulling
  CK.actie = true; CK.melding = null; CK.voorinvul = { traject: tid, titel: 'Opvolgen: ' + naam };
  ckActieTeken();
}
function psZoekMatch(tid, kid) { var m = (PS.matches || []).filter(function (x) { return x.traject_id === tid; })[0]; return m ? { m: m, k: m.matches.filter(function (x) { return x.id === kid; })[0] } : null; }
function psMatchOpslaan(tid, kid) {
  var z = psZoekMatch(tid, kid); if (!z || !z.k || PS.bezig) return;
  var tw = (document.getElementById('ps-tw-' + kid) || {}).value, kans = (document.getElementById('ps-kans-' + kid) || {}).value;
  var twN = kvmLeesBedrag(tw);
  if (twN !== null && !(twN >= 0)) { psMeld('fout', kvmBedragFout(document.getElementById('ps-tw-' + kid)) || 'Dit bedrag is niet leesbaar.'); if (psActief()) psTeken(); return; }
  PS.bezig = true;
  psApi('POST', '/mna/persoonlijk/match', { traject_id: tid, kandidaat_id: kid, transactiewaarde: twN, kans_pct: kans === '' ? null : Number(kans), rev: z.k.rev }).then(function (r) {
    PS.bezig = false; if (r.verouderd) return;
    if (r.status === 200) { psMeld('ok', 'Match bijgewerkt.'); return psLaadMatches().then(function () { if (psActief()) psTeken(); }); }
    psMeld('fout', r.json.error || 'Opslaan is niet gelukt.');
    if (r.status === 409) return psLaadMatches().then(function () { if (psActief()) psTeken(); });
    if (psActief()) psTeken();
  });
}
// Overnemen als verwachting van het mandaat: via de bestaande route van het OHW-overleg (geen tweede schrijfpad).
function psMatchNaarMandaat(tid, kid) {
  var z = psZoekMatch(tid, kid); if (!z || !z.k || PS.bezig) return;
  var a = z.m.afspraak || {};
  PS.bezig = true; PS.bevestig = null;
  wrApi('POST', '/mna/werkruimte/fee', { traject_id: tid, rev: a.rev || 0, transactiewaarde: z.k.transactiewaarde !== null ? z.k.transactiewaarde : (a.transactiewaarde !== undefined ? a.transactiewaarde : null), kans_pct: z.k.kans_pct !== null ? z.k.kans_pct : (a.kans_pct !== undefined ? a.kans_pct : null), verwacht_closing: a.verwacht_closing || null, toelichting: a.toelichting || '' }).then(function (r) {
    PS.bezig = false;
    if (r.status === 200) psMeld('ok', 'De verwachting van het mandaat is bijgewerkt; je ziet dit ook in het OHW-overleg.');
    else psMeld('fout', r.json.error || 'Bijwerken is niet gelukt.');
    psLaadMatches().then(function () { if (psActief()) psTeken(); });
  });
}

// ═══ 4. Landkaart (achtergrondkaart en adressen via PDOK, besluit 04-12-2026) ═══
// Benaderde coördinaten (breedte, lengte) van de plaatskern en de provincie. Geografische feiten, geen externe bron.
var PS_PLAATSEN = 'GR:groningen 53.22 6.57;delfzijl 53.33 6.92;veendam 53.11 6.88;hoogezand 53.16 6.76;winschoten 53.14 7.03;stadskanaal 52.99 6.95;leek 53.16 6.38;appingedam 53.32 6.86|'
  + 'FR:leeuwarden 53.20 5.80;drachten 53.11 6.10;sneek 53.03 5.66;heerenveen 52.96 5.92;harlingen 53.17 5.42;franeker 53.19 5.54;dokkum 53.33 6.00;bolsward 53.06 5.53;joure 52.97 5.80;wolvega 52.88 5.99;lemmer 52.84 5.71|'
  + 'DR:assen 52.99 6.56;emmen 52.79 6.90;hoogeveen 52.72 6.48;meppel 52.70 6.19;coevorden 52.66 6.74;roden 53.14 6.43|'
  + 'OV:zwolle 52.51 6.09;enschede 52.22 6.89;hengelo 52.27 6.79;almelo 52.36 6.66;deventer 52.25 6.16;kampen 52.56 5.91;oldenzaal 52.31 6.93;hardenberg 52.58 6.62;rijssen 52.31 6.52;raalte 52.39 6.28;steenwijk 52.79 6.12;nijverdal 52.36 6.47|'
  + 'FL:almere 52.37 5.22;lelystad 52.52 5.47;dronten 52.53 5.72;emmeloord 52.71 5.75;zeewolde 52.33 5.54;urk 52.66 5.60|'
  + 'GE:arnhem 51.98 5.91;nijmegen 51.84 5.86;apeldoorn 52.21 5.97;ede 52.04 5.67;doetinchem 51.97 6.29;zutphen 52.14 6.20;harderwijk 52.34 5.62;wageningen 51.97 5.66;tiel 51.89 5.43;barneveld 52.14 5.58;culemborg 51.96 5.23;winterswijk 51.97 6.72;zevenaar 51.93 6.07;elburg 52.45 5.83;nijkerk 52.22 5.49;epe 52.35 5.98;ermelo 52.30 5.62;wijchen 51.81 5.73;duiven 51.95 6.02;lochem 52.16 6.41|'
  + 'UT:utrecht 52.09 5.12;amersfoort 52.16 5.39;veenendaal 52.03 5.56;zeist 52.09 5.23;nieuwegein 52.03 5.08;houten 52.03 5.17;woerden 52.09 4.88;ijsselstein 52.02 5.04;soest 52.17 5.30;baarn 52.21 5.29;maarssen 52.14 5.04;doorn 52.03 5.34;rhenen 51.96 5.57;bunschoten 52.24 5.38;leusden 52.13 5.43|'
  + 'NH:amsterdam 52.37 4.90;haarlem 52.38 4.64;zaandam 52.44 4.83;alkmaar 52.63 4.75;hilversum 52.22 5.18;hoorn 52.64 5.06;den helder 52.96 4.76;purmerend 52.50 4.95;amstelveen 52.30 4.86;hoofddorp 52.30 4.69;heerhugowaard 52.67 4.84;enkhuizen 52.70 5.29;bussum 52.27 5.16;naarden 52.30 5.16;beverwijk 52.49 4.66;ijmuiden 52.46 4.62;schagen 52.79 4.80;weesp 52.31 5.04;huizen 52.30 5.24;heemstede 52.36 4.62;edam 52.51 5.05;volendam 52.50 5.07;uithoorn 52.24 4.83;diemen 52.34 4.96|'
  + 'ZH:rotterdam 51.92 4.48;den haag 52.08 4.30;leiden 52.16 4.49;dordrecht 51.81 4.67;delft 52.01 4.36;zoetermeer 52.06 4.49;gouda 52.01 4.71;schiedam 51.92 4.40;vlaardingen 51.91 4.34;alphen aan den rijn 52.13 4.66;spijkenisse 51.85 4.33;capelle aan den ijssel 51.93 4.58;gorinchem 51.83 4.97;katwijk 52.20 4.41;rijswijk 52.04 4.32;naaldwijk 51.99 4.21;leidschendam 52.08 4.39;barendrecht 51.86 4.53;ridderkerk 51.87 4.60;papendrecht 51.83 4.69;zwijndrecht 51.82 4.64;nootdorp 52.05 4.40;wassenaar 52.14 4.40;hellevoetsluis 51.83 4.13;noordwijk 52.24 4.45;lisse 52.26 4.56;krimpen aan den ijssel 51.92 4.60;pijnacker 52.02 4.43;hendrik-ido-ambacht 51.84 4.64;sliedrecht 51.82 4.77;waddinxveen 52.04 4.65;bodegraven 52.08 4.75|'
  + 'ZE:middelburg 51.50 3.61;vlissingen 51.44 3.57;goes 51.50 3.89;terneuzen 51.34 3.83;zierikzee 51.65 3.92;hulst 51.28 4.05;oostburg 51.33 3.49;tholen 51.53 4.22|'
  + 'NB:eindhoven 51.44 5.48;tilburg 51.56 5.09;breda 51.59 4.78;s-hertogenbosch 51.69 5.30;helmond 51.48 5.66;oss 51.77 5.52;roosendaal 51.53 4.46;bergen op zoom 51.49 4.29;waalwijk 51.68 5.07;veghel 51.62 5.55;uden 51.66 5.62;oosterhout 51.64 4.86;etten-leur 51.57 4.64;veldhoven 51.42 5.40;best 51.51 5.39;boxtel 51.59 5.33;valkenswaard 51.35 5.46;dongen 51.63 4.94;geldrop 51.42 5.56;deurne 51.46 5.80;cuijk 51.73 5.88;vught 51.65 5.29;rosmalen 51.72 5.36;oisterwijk 51.58 5.19;drunen 51.69 5.13;schijndel 51.62 5.43;goirle 51.52 5.07;waalre 51.39 5.45;nuenen 51.47 5.55;son 51.51 5.49;heusden 51.73 5.14;boxmeer 51.65 5.95;zundert 51.47 4.66|'
  + 'LI:maastricht 50.85 5.69;venlo 51.37 6.17;heerlen 50.89 5.98;sittard 51.00 5.87;geleen 50.97 5.83;roermond 51.19 5.99;weert 51.25 5.71;kerkrade 50.87 6.06;venray 51.53 5.97;brunssum 50.95 5.97;landgraaf 50.90 6.02;valkenburg 50.87 5.83;stein 50.97 5.77;echt 51.10 5.87;tegelen 51.34 6.14;panningen 51.33 5.98;gennep 51.70 5.97;vaals 50.77 6.02';
var PS_ALIAS = { 's-gravenhage': 'den haag', 'the hague': 'den haag', 'den bosch': 's-hertogenbosch', 'zaanstad': 'zaandam', 'velsen': 'ijmuiden', 'westland': 'naaldwijk', 'sittard-geleen': 'sittard', 'leidschendam-voorburg': 'leidschendam', 'meierijstad': 'veghel', 'land van cuijk': 'cuijk', 'dijk en waard': 'heerhugowaard', 'alphen a/d rijn': 'alphen aan den rijn', 'capelle a/d ijssel': 'capelle aan den ijssel', 'krimpen a/d ijssel': 'krimpen aan den ijssel', 'gooise meren': 'bussum', 'stichtse vecht': 'maarssen' };
var PS_GEO = null;
function psGeo() {
  if (PS_GEO) return PS_GEO;
  PS_GEO = {};
  PS_PLAATSEN.split('|').forEach(function (blok) {
    var p = blok.split(':'), prov = p[0];
    p[1].split(';').forEach(function (r) { var m = /^(.+) ([\d.]+) ([\d.]+)$/.exec(r); if (m) PS_GEO[m[1]] = { lat: Number(m[2]), lon: Number(m[3]), prov: prov, naam: m[1] }; });
  });
  return PS_GEO;
}
// Pure functie: plaatsnaam → tabelrij of null (geen gok bij een onbekende plaats).
function psPlaatsNorm(p) {
  var s = String(p || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").replace(/^'/, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^'s-/, 's-').replace(/^'s /, 's-').replace(/\s*\(.*\)$/, '').replace(/,.*$/, '').trim();
  return PS_ALIAS[s] || s;
}
function psPlaats(p) { var g = psGeo(), s = psPlaatsNorm(p); return s && g[s] ? g[s] : null; }
// Besluit Marcel 04-12-2026 punt 2: achtergrondkaart van PDOK (BRT-Achtergrondkaart, Kadaster). De kaarttegels worden
// rechtstreeks bij PDOK opgehaald; zo'n tegelverzoek bevat alleen het kaartvak, geen relatie- of adresgegevens. Exacte
// punten komen uit de vestigingen (adres via PDOK omgezet op de server, alleen bij precies één passend adres); een relatie
// zonder gevonden adres staat bij benadering op haar plaats (vaste plaatsenlijst) of in de lijst zonder kaartpunt.
var PS_TEGEL = 'https://service.pdok.nl/brt/achtergrondkaart/wmts/v2_0/standaard/EPSG:3857/';
// ═══ 4b. Interactieve landkaart (UX-5, opdracht Marcel 10-12-2026) ═══
// Eigen lichte kaart op PDOK-tegels (geen bibliotheek, geen betaalde dienst): zoomen met muiswiel, trackpad (knijpen) en
// +/−, vrij verschuiven, naar provincie/landsdeel/gemeente/plaats, straal 10/25/50/100 km, automatisch zoomen naar de
// resultaten, clustering bij uitzoomen, eigen markering voor koper/verkoper/beide/potentiële match, gecombineerde filters
// en acties vanuit het kaartpunt. Kaartbeeld en filters blijven in PS bewaard, ook na het openen van een relatie.
var PS_ZMIN = 7, PS_ZMAX = 18, PS_TS = 256;
var PS_PROV = { GR: 'Groningen', FR: 'Friesland', DR: 'Drenthe', OV: 'Overijssel', FL: 'Flevoland', GE: 'Gelderland', UT: 'Utrecht', NH: 'Noord-Holland', ZH: 'Zuid-Holland', ZE: 'Zeeland', NB: 'Noord-Brabant', LI: 'Limburg' };
var PS_LANDSDEEL = { 'Noord-Nederland': ['GR', 'FR', 'DR'], 'Oost-Nederland': ['OV', 'FL', 'GE'], 'West-Nederland': ['UT', 'NH', 'ZH', 'ZE'], 'Zuid-Nederland': ['NB', 'LI'] };
var PS_GEO_STATUS = { gevonden: 'op de kaart', meerdere: 'meerdere adressen mogelijk: vul de toevoeging in', niet_gevonden: 'adres niet gevonden bij PDOK', onvolledig: 'postcode en huisnummer nodig voor de kaart', niet_bereikbaar: 'PDOK was niet bereikbaar: kies Opnieuw zoeken bij de relatie' };
function psProj(lat, lon, z) { var w = PS_TS * Math.pow(2, z), r = lat * Math.PI / 180; return [(lon + 180) / 360 * w, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * w]; }
function psUnproj(x, y, z) { var w = PS_TS * Math.pow(2, z), n = Math.PI - 2 * Math.PI * y / w; return { lat: 180 / Math.PI * Math.atan(Math.sinh(n)), lon: x / w * 360 - 180 }; }
function psAfstandKm(a, b) { var r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
function psKf() {
  if (!PS.kf) PS.kf = { kans: PS.kaartFilter || 'alle', profiel: 'alle', omzetMin: '', omzetMax: '', mwMin: '', mwMax: '', dienst: '', zoek: PS.kaartZoek || '', straal: '', centrum: null, type: 'alle', sort: 'afstand' };
  return PS.kf;
}
function psLaadKaart() {
  return psApi('GET', '/gebruikers/crm/kaart').then(function (r) { if (r.verouderd) return; PS.kaart = r.status === 200 && r.json && Array.isArray(r.json.relaties) ? r.json.relaties : { fout: (r.json && r.json.error) || 'De kaart kon niet worden geladen.' }; });
}
// Ga-naar-lijst: provincies, landsdelen, gemeenten (alias) en plaatsen uit de vaste plaatsenlijst. Pure functie.
function psGebieden() {
  if (PS_GEBIEDEN) return PS_GEBIEDEN;
  var g = psGeo(), uit = {};
  var bbox = function (provs) { var b = null; Object.keys(g).forEach(function (k) { var p = g[k]; if (provs.indexOf(p.prov) < 0) return; b = b ? { n: Math.max(b.n, p.lat), s: Math.min(b.s, p.lat), w: Math.min(b.w, p.lon), o: Math.max(b.o, p.lon) } : { n: p.lat, s: p.lat, w: p.lon, o: p.lon }; }); return b; };
  Object.keys(PS_PROV).forEach(function (k) { uit['Provincie ' + PS_PROV[k]] = { bbox: bbox([k]) }; });
  Object.keys(PS_LANDSDEEL).forEach(function (k) { uit['Regio ' + k] = { bbox: bbox(PS_LANDSDEEL[k]) }; });
  Object.keys(PS_ALIAS).forEach(function (k) { var p = g[PS_ALIAS[k]]; if (p) uit['Gemeente ' + k.replace(/\b\w/g, function (c) { return c.toUpperCase(); })] = { punt: p }; });
  Object.keys(g).forEach(function (k) { uit[k.replace(/\b\w/g, function (c) { return c.toUpperCase(); })] = { punt: g[k] }; });
  PS_GEBIEDEN = uit;
  return uit;
}
var PS_GEBIEDEN = null;
// Filter en punten: één bron voor kaart én lijst. KVM-068 (opdracht Marcel 17-12-2026): een onbekend kenmerk sluit een
// relatie niet uit, maar wordt per relatie als onbekend getoond; er wordt niets afgeleid of verzonnen. Overeenkomst = het
// aantal actieve criteria waarop de relatie aantoonbaar past.
var PS_KANTOORTYPE = { accountantskantoor: 'Accountantskantoor', administratiekantoor: 'Administratiekantoor', beide: 'Accountants- en administratiekantoor' };
function psKaartData() {
  var f = psKf(), o = Array.isArray(PS.kaart) ? PS.kaart : [];
  var num = function (v) { return v === '' || v === null || v === undefined || !isFinite(Number(v)) ? null : Number(v); };
  var oMin = num(f.omzetMin), oMax = num(f.omzetMax), mMin = num(f.mwMin), mMax = num(f.mwMax), dienst = String(f.dienst || '').trim().toLowerCase();
  var zk = String(f.zoek || '').trim().toLowerCase(), zkN = zk ? psPlaatsNorm(zk) : '', straal = num(f.straal), type = PS_KANTOORTYPE[f.type] ? f.type : 'alle';
  var onbekendTel = { omzet: 0, omvang: 0, locatie: 0, type: 0 };
  var rel = [], punten = [], zonder = [], nietOpKaart = [], locatie = {};
  o.forEach(function (x) {
    var p = x.profiel || {}, rol = x.rol || {}, onb = [], crit = 0, past = 0;
    if (f.kans === 'verkoop' && !rol.verkoop) return;
    if (f.kans === 'koop' && !rol.koop) return;
    if (f.profiel === 'koop' && !p.koopprofiel) return;
    if (f.profiel === 'verkoop' && !p.verkoopprofiel) return;
    if (type !== 'alle') {
      crit++;
      if (!p.kantoortype) onb.push('soort kantoor');
      else if (type === 'beide' ? p.kantoortype !== 'beide' : (p.kantoortype !== type && p.kantoortype !== 'beide')) return;
      else past++;
    }
    if (oMin !== null || oMax !== null) {
      crit++;
      var lo = p.omzet_min !== null && p.omzet_min !== undefined ? p.omzet_min : p.omzet_max, hi = p.omzet_max !== null && p.omzet_max !== undefined ? p.omzet_max : p.omzet_min;
      if (lo === null || lo === undefined) onb.push('omzet');
      else if ((oMin !== null && hi < oMin) || (oMax !== null && lo > oMax)) return;
      else past++;
    }
    if (mMin !== null || mMax !== null) {
      crit++;
      if (p.medewerkers === null || p.medewerkers === undefined) onb.push('medewerkers');
      else if ((mMin !== null && p.medewerkers < mMin) || (mMax !== null && p.medewerkers > mMax)) return;
      else past++;
    }
    if (dienst) { crit++; if ([p.diensten, p.sector].join(' ').toLowerCase().indexOf(dienst) < 0) return; past++; }
    if (zk && ![x.naam, x.plaats].concat((x.vestigingen || []).map(function (v) { return v.plaats; })).some(function (t) { return String(t || '').toLowerCase().indexOf(zk) >= 0 || (t && psPlaatsNorm(t) === zkN); })) return;
    var exact = (x.vestigingen || []).filter(function (v) { return v.geo_status === 'gevonden' && v.lat !== null && v.lon !== null; });
    var pts = exact.map(function (v) { return { lat: v.lat, lon: v.lon, exact: true, sub: (v.omschrijving || '') + (v.geo_weergave ? ' · ' + v.geo_weergave : '') }; });
    // Coördinaten uit de eigen cockpit (geo_status 'bron'): plaatsniveau, dus als punt bij benadering.
    if (!pts.length) pts = (x.vestigingen || []).filter(function (v) { return v.geo_status === 'bron' && v.lat !== null && v.lon !== null; }).map(function (v) { return { lat: v.lat, lon: v.lon, exact: false, sub: (v.omschrijving ? v.omschrijving + ' · ' : '') + 'plaats bij benadering' }; });
    if (!pts.length) { var g = psPlaats(x.plaats) || (x.vestigingen || []).map(function (v) { return psPlaats(v.plaats); }).filter(Boolean)[0] || null; if (g) pts = [{ lat: g.lat, lon: g.lon, exact: false, sub: 'plaats bij benadering' }]; }
    var afst = null;
    if (straal !== null && f.centrum) {
      crit++;
      if (!pts.length) onb.push('locatie');
      else { afst = Math.min.apply(null, pts.map(function (q) { return psAfstandKm(f.centrum, q); })); if (afst > straal) return; past++; }
    }
    // Pas tellen als de relatie in de selectie blijft (anders zou de melding relaties buiten het filter meetellen).
    onb.forEach(function (k) { onbekendTel[{ 'soort kantoor': 'type', omzet: 'omzet', medewerkers: 'omvang', locatie: 'locatie' }[k]]++; });
    rel.push(x); x._afstand = afst; x._onbekend = onb; x._crit = crit; x._past = past;
    locatie[x.id] = pts.length ? (pts[0].exact ? 'adres' : 'benaderd') : '';
    (x.vestigingen || []).filter(function (v) { return v.geo_status !== 'gevonden' && v.geo_status !== 'bron'; }).forEach(function (v) { nietOpKaart.push({ naam: x.naam, v: v }); });
    if (!pts.length) zonder.push(x);
    pts.forEach(function (q) { punten.push({ soort: q.exact ? 'exact' : 'benaderd', id: x.id, naam: x.naam, plaats: x.plaats || '', lat: q.lat, lon: q.lon, sub: q.sub, rol: rol, type: rol.koop && rol.verkoop ? 'beide' : rol.koop ? 'koper' : rol.verkoop ? 'verkoper' : 'geen' }); });
  });
  if (PS.kandidatenOpKaart && Array.isArray(PS.matches)) PS.matches.forEach(function (m) {
    (m.matches || []).forEach(function (k) {
      var g = psPlaats(k.plaats); if (!g) return;
      if (straal !== null && f.centrum && psAfstandKm(f.centrum, g) > straal) return;
      if (zk && String(k.naam || '').toLowerCase().indexOf(zk) < 0 && psPlaatsNorm(k.plaats || '') !== zkN) return;
      punten.push({ soort: 'kandidaat', id: k.id, traject: m.traject_id, mandaat: m.naam || '', naam: k.naam, plaats: k.plaats || '', lat: g.lat, lon: g.lon, sub: 'potentiële match voor ' + (m.naam || 'mandaat'), type: 'match' });
    });
  });
  return { rel: rel, punten: punten, zonder: zonder, nietOpKaart: nietOpKaart, locatie: locatie, onbekend: onbekendTel };
}
function psKaartHtml() {
  var o = PS.kaart;
  if (!o) return '<div class="wr-leeg">Laden…</div>';
  if (o.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(o.fout) + '</div>';
  var f = psKf(), d = psKaartData();
  var sel = function (naam, label, opties, waarde) { return '<label>' + label + ' <select data-kf="' + naam + '" aria-label="' + label + '" onchange="psKfZet(this)">' + opties.map(function (k) { return '<option value="' + k[0] + '"' + (String(k[0]) === String(waarde) ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></label>'; };
  var inp = function (naam, label, waarde, type) { return '<label>' + label + ' <input data-kf="' + naam + '" data-testid="ps-kf-' + naam + '" type="' + (type || 'number') + '" min="0" value="' + wrEsc(waarde) + '" aria-label="' + label + '" onchange="psKfZet(this)"></label>'; };
  var gb = psGebieden();
  var h = '<div class="ps-kf" role="group" aria-label="Kaartfilters">'
    + '<label>Ga naar <input list="ps-gebieden" data-testid="ps-kaart-ganaar" placeholder="" aria-label="Ga naar provincie, regio, gemeente of plaats" onchange="psGaNaar(this.value)"></label><datalist id="ps-gebieden">' + Object.keys(gb).sort().map(function (k) { return '<option value="' + wrEsc(k) + '">'; }).join('') + '</datalist>'
    + sel('straal', 'Straal', [['', 'Geen'], ['10', '10 km'], ['25', '25 km'], ['50', '50 km'], ['100', '100 km']], f.straal)
    + '<label>Zoek op naam of plaats <input type="search" data-testid="ps-kaart-zoek" value="' + wrEsc(f.zoek || '') + '" onchange="psKf().zoek=this.value;psKaartNaFilter()"></label>'
    + sel('type', 'Soort kantoor', [['alle', 'Alle soorten'], ['accountantskantoor', 'Accountantskantoor'], ['administratiekantoor', 'Administratiekantoor'], ['beide', 'Beide']], f.type || 'alle')
    + sel('kans', 'Kans', [['alle', 'Alle relaties'], ['verkoop', 'Verkoop'], ['koop', 'Koop']], f.kans)
    + sel('profiel', 'Profiel', [['alle', 'Alle'], ['verkoop', 'Met verkoopprofiel'], ['koop', 'Met koopprofiel']], f.profiel)
    + inp('omzetMin', 'Omzet vanaf (€)', f.omzetMin) + inp('omzetMax', 'Omzet tot (€)', f.omzetMax)
    + inp('mwMin', 'Medewerkers vanaf', f.mwMin) + inp('mwMax', 'Medewerkers tot', f.mwMax)
    + inp('dienst', 'Dienstverlening', f.dienst, 'search')
    + '<label class="ps-kf-vink"><input type="checkbox"' + (PS.kandidatenOpKaart ? ' checked' : '') + ' onchange="PS.kandidatenOpKaart=this.checked;psLaad();psTeken()"> Potentiële matches tonen</label>'
    + sel('sort', 'Sorteren', [['afstand', 'Op afstand'], ['overeenkomst', 'Op overeenkomst'], ['naam', 'Op naam']], f.sort || 'afstand')
    + '<button type="button" class="btn-outline wr-klein" onclick="psKfWis()">Filters wissen</button>'
    + '<button type="button" class="btn-outline wr-klein" data-testid="ps-kaart-print" onclick="window.print()">Printen</button></div>' + psZpHtml();
  if (f.straal && f.centrum) h += '<div class="wr-sub" data-testid="ps-kaart-straal">Straal ' + wrEsc(f.straal) + ' km rond ' + wrEsc(f.centrum.naam || 'het kaartmidden') + '.</div>';
  var bt = [];
  if (d.onbekend.type) bt.push(d.onbekend.type + ' met onbekende soort kantoor');
  if (d.onbekend.omzet) bt.push(d.onbekend.omzet + ' met onbekende omzet');
  if (d.onbekend.omvang) bt.push(d.onbekend.omvang + ' met onbekend aantal medewerkers');
  if (d.onbekend.locatie) bt.push(d.onbekend.locatie + ' met onbekende locatie');
  if (bt.length) h += '<div class="wr-sub" data-testid="ps-kaart-onbekend">Wel getoond, gegeven onbekend: ' + bt.join(', ') + '. Een onbekend gegeven sluit niemand uit; vul het profiel aan voor een scherpere selectie.</div>';
  h += '<div class="ps-kaart-grid"><div class="ps-kaart-links"><div class="ps-map" id="ps-map" data-testid="ps-kaart" tabindex="0" role="application" aria-label="Kaart van je relaties. Gebruik plus en min om te zoomen en de pijltjestoetsen om te verschuiven.">'
    + '<div class="ps-map-laag" id="ps-map-laag"><div id="ps-map-tegels"></div><svg class="ps-map-over" id="ps-map-over"></svg><div id="ps-map-punten"></div></div>'
    + '<div class="ps-map-knoppen"><button type="button" aria-label="Inzoomen" data-testid="ps-kaart-in" onclick="psZoom(1)">+</button><button type="button" aria-label="Uitzoomen" data-testid="ps-kaart-uit" onclick="psZoom(-1)">−</button><button type="button" aria-label="Zoom naar de resultaten" title="Zoom naar de resultaten" data-testid="ps-kaart-fit" onclick="psKaartFit()">⤢</button></div>'
    + '<div class="ps-map-attr">Kaart: BRT-Achtergrondkaart, Kadaster (PDOK), CC BY 4.0</div></div>'
    + '<div class="ps-legenda"><span><i class="ps-mk ps-mk-verkoper"></i>verkoper</span><span><i class="ps-mk ps-mk-koper"></i>koper</span><span><i class="ps-mk ps-mk-beide"></i>koop en verkoop</span><span><i class="ps-mk ps-mk-geen"></i>geen kans</span><span><i class="ps-mk ps-mk-match"></i>potentiële match</span><span><i class="ps-mk ps-mk-geen ps-mk-benaderd"></i>plaats bij benadering</span><span><i class="ps-mk ps-mk-cluster">3</i>meerdere punten</span></div></div>'
    + '<div class="ps-kaart-rechts">' + psKaartKaartje(d);
  h += '<div class="wr-regel"><b>' + d.rel.length + '</b> ' + (d.rel.length === 1 ? 'relatie' : 'relaties') + ' in deze selectie · <b>' + d.punten.filter(function (p) { return p.soort === 'exact'; }).length + '</b> op adres · <b>' + d.punten.filter(function (p) { return p.soort === 'benaderd'; }).length + '</b> bij benadering' + (PS.kandidatenOpKaart ? ' · <b>' + d.punten.filter(function (p) { return p.soort === 'kandidaat'; }).length + '</b> potentiële matches' : '') + '</div>';
  if (!d.rel.length) h += '<div class="wr-leeg">Geen relaties in deze selectie.</div>';
  else {
    var soort = function (r) { return r && r.koop && r.verkoop ? 'Koop en verkoop' : r && r.koop ? 'Koop' : r && r.verkoop ? 'Verkoop' : 'Geen kans'; };
    var opAfst = function (a, b) { return a._afstand !== null && b._afstand !== null ? a._afstand - b._afstand : (a._afstand === null) - (b._afstand === null); };
    var opNaam = function (a, b) { return String(a.naam).localeCompare(String(b.naam), 'nl'); };
    var srt = d.rel.slice().sort(function (a, b) {
      if (f.sort === 'naam') return opNaam(a, b);
      if (f.sort === 'overeenkomst') return (b._past - a._past) || (a._onbekend.length - b._onbekend.length) || opAfst(a, b) || opNaam(a, b);
      return opAfst(a, b) || String(a.plaats || '').localeCompare(String(b.plaats || ''), 'nl') || opNaam(a, b);
    });
    var typeKort = { accountantskantoor: 'Accountants', administratiekantoor: 'Administratie', beide: 'Beide' };
    h += '<div class="wr-tabel-wrap ps-kaart-lijstwrap"><table class="wr-tabel" data-testid="ps-kaart-lijst"><thead><tr><th>Relatie</th><th>Plaats</th><th>Kans</th>' + (f.straal && f.centrum ? '<th>Afstand</th>' : '') + '<th>Past</th></tr></thead><tbody>'
      + srt.map(function (x) { return '<tr' + (PS.kaartSel && PS.kaartSel.id === x.id ? ' class="ps-rij-sel"' : '') + '><td><button type="button" class="wr-link" data-id="' + wrEsc(x.id) + '" onclick="psKaartKies(\'rel\',this.dataset.id,true)">' + wrEsc(x.naam) + '</button><div class="wr-sub">' + ((x.profiel || {}).kantoortype ? typeKort[x.profiel.kantoortype] : 'soort onbekend') + '</div></td><td>' + wrEsc(x.plaats || '') + '<div class="wr-sub">op kaart: ' + (d.locatie[x.id] === 'adres' ? 'adres' : d.locatie[x.id] === 'benaderd' ? 'plaats' : 'nee') + '</div></td><td>' + soort(x.rol) + '</td>' + (f.straal && f.centrum ? '<td class="ps-getal">' + (x._afstand !== null ? Math.round(x._afstand) + ' km' : '<span class="wr-sub">onbekend</span>') + '</td>' : '') + '<td>' + (x._crit ? x._past + ' van ' + x._crit : '') + (x._onbekend.length ? '<div class="wr-sub" data-testid="ps-kaart-rij-onbekend">onbekend: ' + wrEsc(x._onbekend.join(', ')) + '</div>' : '') + '</td></tr>'; }).join('')
      + '</tbody></table></div>';
  }
  if (d.nietOpKaart.length) h += '<details data-testid="ps-niet-op-kaart"><summary class="wr-h3">Adres niet op de kaart (' + d.nietOpKaart.length + ')</summary>' + d.nietOpKaart.map(function (x) { return '<div class="wr-regel">' + wrEsc(x.naam) + (x.v.omschrijving ? ' · ' + wrEsc(x.v.omschrijving) : '') + '<div class="wr-sub">' + wrEsc(PS_GEO_STATUS[x.v.geo_status] || x.v.geo_status || '') + '</div></div>'; }).join('') + '</details>';
  if (d.zonder.length) h += '<details><summary class="wr-h3">Zonder adres of bekende plaats (' + d.zonder.length + ')</summary>' + d.zonder.map(function (x) { return '<div class="wr-regel">' + wrEsc(x.naam) + '<div class="wr-sub">' + (x.plaats ? wrEsc(x.plaats) + ' staat niet in de plaatsenlijst' : 'geen plaats ingevuld') + '</div></div>'; }).join('') + '</details>';
  return h + '</div></div>';
}
// Kaartje van het gekozen punt met de commerciële acties (bestaande schrijfpaden, geen tweede route).
function psKaartKaartje(d) {
  var s = PS.kaartSel;
  if (!s) return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><div class="wr-sub">Klik op een punt of een naam voor de acties: relatie openen, gesprek vastleggen, match maken of actie aanmaken.</div></div>';
  if (s.soort === 'groep') return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><b>' + s.leden.length + ' punten op deze plek</b>' + s.leden.map(function (p) { return '<div class="wr-regel"><button type="button" class="wr-link" data-s="' + wrEsc(p.soort === 'kandidaat' ? 'kand' : 'rel') + '" data-id="' + wrEsc(p.id) + '" data-t="' + wrEsc(p.traject || '') + '" onclick="psKaartKies(this.dataset.s,this.dataset.id,false,this.dataset.t)">' + wrEsc(p.naam) + '</button> <span class="wr-sub">' + wrEsc(p.sub) + '</span></div>'; }).join('') + '</div>';
  if (s.soort === 'kand') {
    var k = d.punten.filter(function (p) { return p.soort === 'kandidaat' && p.id === s.id && p.traject === s.traject; })[0];
    if (!k) return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><div class="wr-sub">Dit punt valt buiten de huidige selectie.</div></div>';
    return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><b>' + wrEsc(k.naam) + '</b><div class="wr-sub">' + wrEsc(k.plaats) + ' · ' + wrEsc(k.sub) + '</div><div class="ps-acties">'
      + '<button type="button" class="btn-outline wr-klein" onclick="PS.tab=\'matches\';wrToon(\'p-matches\')">Bekijk in Matching</button>'
      + '<button type="button" class="btn-outline wr-klein" data-t="' + wrEsc(k.traject) + '" data-n="' + wrEsc(k.naam) + '" onclick="psMatchActie(this.dataset.t,this.dataset.n)">+ Actie</button></div></div>';
  }
  var x = (Array.isArray(PS.kaart) ? PS.kaart : []).filter(function (r) { return r.id === s.id; })[0];
  if (!x) return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><div class="wr-sub">Deze relatie is niet meer beschikbaar.</div></div>';
  var p = x.profiel || {}, eur = function (v) { return v === null || v === undefined ? null : '€ ' + Number(v).toLocaleString('nl-NL'); };
  var feiten = [x.plaats, p.sector, (p.omzet_min !== null && p.omzet_min !== undefined) || (p.omzet_max !== null && p.omzet_max !== undefined) ? 'omzet ' + [eur(p.omzet_min), eur(p.omzet_max)].filter(Boolean).join(' tot ') : '', p.medewerkers !== null && p.medewerkers !== undefined ? p.medewerkers + ' medewerkers' : '', p.verkoopprofiel ? 'verkoopprofiel' : '', p.koopprofiel ? 'koopprofiel' : ''].filter(Boolean);
  var mandaten = (G.trajecten || []).filter(function (t) { return t.status !== 'afgesloten' && t.opdrachtgever_rol !== 'koper' && p1cEigenTrajectCode(G.trajecten, t.id); });
  return '<div class="wr-paneel ps-kaartje" data-testid="ps-kaartje"><b>' + wrEsc(x.naam) + '</b><div class="wr-sub">' + wrEsc(feiten.join(' · ')) + '</div>' + (p.diensten ? '<div class="wr-sub">Diensten: ' + wrEsc(p.diensten) + '</div>' : '')
    + '<div class="ps-acties"><button type="button" class="btn wr-klein" data-testid="ps-kaart-open" data-id="' + wrEsc(x.id) + '" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)">Relatie openen</button>'
    + '<button type="button" class="btn-outline wr-klein" data-testid="ps-kaart-gesprek" data-id="' + wrEsc(x.id) + '" data-n="' + wrEsc(x.naam) + '" onclick="bvOpen({organisatie_id:this.dataset.id,organisatie_naam:this.dataset.n})">Gesprek vastleggen</button>'
    + '<button type="button" class="btn-outline wr-klein" data-testid="ps-kaart-actie" data-n="' + wrEsc(x.naam) + '" onclick="psMatchActie(\'\',this.dataset.n)">+ Actie</button></div>'
    + psQmKaartForm(x)
    + (mandaten.length ? '<form class="ps-acties" data-testid="ps-kaart-match" data-id="' + wrEsc(x.id) + '" onsubmit="return psKaartMatch(event,this)"><label>Match maken met mandaat <select name="traject" required><option value="">Kies een verkoopmandaat</option>' + mandaten.map(function (t) { return '<option value="' + wrEsc(t.id) + '">' + wrEsc(t.kantoor_naam || t.id) + '</option>'; }).join('') + '</select></label><button type="submit" class="btn-outline wr-klein">Op longlist zetten</button></form>' : '<div class="wr-sub">Match maken: je hebt geen lopend verkoopmandaat.</div>')
    + '</div>';
}
function psKfZet(el) { var f = psKf(); f[el.dataset.kf] = el.value; if (el.dataset.kf === 'straal' && el.value && !f.centrum) { var v = PS.kaartView; f.centrum = v ? { lat: v.lat, lon: v.lon, naam: 'het kaartmidden' } : null; } psKaartNaFilter(); }
function psKfWis() { PS.kf = null; PS.kaartFilter = 'alle'; PS.kaartZoek = ''; psKf().kans = 'alle'; psKf().zoek = ''; psKaartNaFilter(); }
function psKaartNaFilter() { PS.kaartSel = null; PS.kaartAutoFit = true; psTeken(); }
function psGaNaar(waarde) {
  var g = psGebieden()[String(waarde || '').trim()];
  if (!g) { var p = psPlaats(waarde); if (p) g = { punt: p }; }
  if (!g) { psMeld('fout', 'Onbekend gebied of onbekende plaats: kies een naam uit de lijst.'); psTeken(); return; }
  var f = psKf();
  if (g.punt) { f.centrum = { lat: g.punt.lat, lon: g.punt.lon, naam: String(waarde).replace(/^Gemeente /, '') }; PS.kaartView = { lat: g.punt.lat, lon: g.punt.lon, z: 11 }; if (f.straal) PS.kaartAutoFit = true; }
  else { var b = g.bbox; f.centrum = { lat: (b.n + b.s) / 2, lon: (b.w + b.o) / 2, naam: String(waarde) }; PS.kaartFitBox = { n: b.n + 0.08, s: b.s - 0.08, w: b.w - 0.12, o: b.o + 0.12 }; }
  PS.kaartSel = null; psTeken();
}
function psKaartKies(soort, id, centreer, traject) {
  PS.kaartSel = { soort: soort, id: id, traject: traject || '' };
  if (centreer) { var p = psKaartData().punten.filter(function (q) { return q.id === id; })[0]; if (p) { var v = PS.kaartView || {}; PS.kaartView = { lat: p.lat, lon: p.lon, z: Math.max(v.z || 0, 11) }; } }
  psTeken();
}
// Bevinding KANDIDATENLINK-1211: de kandidaten staan in het dossier als begeleider (mna.html, scherm Kandidaten), niet in
// het trajectscherm van het portaal. Alleen met de eigen begeleiderscode uit de eigen trajectenlijst; anders het
// trajectscherm zoals voorheen (daar staat Open als begeleider).
function psKandidatenInDossier(tid) {
  var code = p1cEigenTrajectCode(G.trajecten, tid);
  if (!code) { openTraject(tid); return; }
  window.open(p1cMnaUrl(code, WORKER, _WORKER_WHITELIST[1]) + '&screen=kandidaten', '_blank');
}
function psKaartMatch(e, form) {
  e.preventDefault();
  var x = (PS.kaart || []).filter(function (r) { return r.id === form.dataset.id; })[0], tid = form.traject.value, tc = p1cEigenTrajectCode(G.trajecten, tid);
  if (!x || !tc || PS.bezig) return false;
  PS.bezig = true;
  var tok = G.token;
  fetchMetTimeout(WORKER + '/mna/kandidaten/toevoegen', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': tc }, body: JSON.stringify({ code: tc, naam: x.naam, plaats: x.plaats || '', bron: 'handmatig', idem: 'kaart-' + x.id }), cache: 'no-store' }, 20000)
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: wrVertaalFout(j) }; }); }, function () { return { status: 0, json: { error: 'Geen verbinding. Er is niets vastgelegd; probeer het opnieuw.' } }; })
    .then(function (r) {
      PS.bezig = false; if (G.token !== tok) return;
      var m = (G.trajecten || []).filter(function (t) { return t.id === tid; })[0];
      if (r.status === 200) psMeld('ok', r.json.nieuw === false ? x.naam + ' stond al op de longlist van ' + ((m && m.kantoor_naam) || tid) + '.' : x.naam + ' staat op de longlist van ' + ((m && m.kantoor_naam) || tid) + '. Je vindt de kandidaat in Matching en in het dossier.');
      else psMeld('fout', r.json.error || 'Op de longlist zetten is niet gelukt.');
      PS.matches = null; if (psActief()) psTeken();
    });
  return false;
}
// ── Kaartmotor ──
function psKaartStart() {
  var el = document.getElementById('ps-map'); if (!el) return;
  var d = psKaartData();
  if (!PS.kaartView || PS.kaartAutoFit || PS.kaartFitBox) {
    var box = PS.kaartFitBox || null;
    if (!box) {
      var f = psKf();
      if (f.straal && f.centrum) { var dl = Number(f.straal) / 111, dn = dl / Math.cos(f.centrum.lat * Math.PI / 180); box = { n: f.centrum.lat + dl, s: f.centrum.lat - dl, w: f.centrum.lon - dn, o: f.centrum.lon + dn }; }
      else if (d.punten.length) box = d.punten.reduce(function (b, p) { return { n: Math.max(b.n, p.lat), s: Math.min(b.s, p.lat), w: Math.min(b.w, p.lon), o: Math.max(b.o, p.lon) }; }, { n: -90, s: 90, w: 180, o: -180 });
      else if (!PS.kaartView) box = { n: 53.6, s: 50.75, w: 3.3, o: 7.25 };
    }
    if (box) psKaartPas(box, el);
    PS.kaartAutoFit = false; PS.kaartFitBox = null;
  }
  psKaartTeken();
  if (el.dataset.klaar) return;
  el.dataset.klaar = '1';
  var sleep = null, wielSom = 0;
  el.addEventListener('wheel', function (e) {
    e.preventDefault();
    var r = el.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    // Knijpen op een trackpad geeft ctrlKey; een muiswiel geeft regel- of grote stappen; twee vingers schuiven de kaart.
    var muis = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY));
    if (e.ctrlKey || muis) { wielSom += e.deltaY * (e.deltaMode === 1 ? 40 : 1); if (Math.abs(wielSom) >= (e.ctrlKey ? 30 : 50)) { psZoom(wielSom < 0 ? 1 : -1, mx, my); wielSom = 0; } }
    else psSchuif(e.deltaX, e.deltaY);
  }, { passive: false });
  el.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('.ps-map-knoppen') || e.target.closest('.ps-pt')) return;
    sleep = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId }; el.setPointerCapture(e.pointerId); el.classList.add('ps-map-sleept');
  });
  el.addEventListener('pointermove', function (e) {
    if (!sleep || e.pointerId !== sleep.id) return;
    sleep.dx = e.clientX - sleep.x; sleep.dy = e.clientY - sleep.y;
    var l = document.getElementById('ps-map-laag'); if (l) l.style.transform = 'translate(' + sleep.dx + 'px,' + sleep.dy + 'px)';
  });
  var los = function (e) {
    if (!sleep || e.pointerId !== sleep.id) return;
    var s = sleep; sleep = null; el.classList.remove('ps-map-sleept');
    var l = document.getElementById('ps-map-laag'); if (l) l.style.transform = '';
    if (s.dx || s.dy) psSchuif(-s.dx, -s.dy);
  };
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
  el.addEventListener('dblclick', function (e) { if (e.target.closest('.ps-pt') || e.target.closest('.ps-map-knoppen')) return; var r = el.getBoundingClientRect(); psZoom(1, e.clientX - r.left, e.clientY - r.top); });
  el.addEventListener('keydown', function (e) {
    var k = { '+': [1], '=': [1], '-': [-1], '_': [-1], ArrowLeft: [0, -80, 0], ArrowRight: [0, 80, 0], ArrowUp: [0, 0, -80], ArrowDown: [0, 0, 80] }[e.key];
    if (!k || e.target !== el) return; e.preventDefault();
    if (k.length === 1) psZoom(k[0]); else psSchuif(k[1], k[2]);
  });
  if (!PS_KAART_RESIZE) { PS_KAART_RESIZE = true; window.addEventListener('resize', function () { if (document.getElementById('ps-map')) psKaartTeken(); }); }
}
var PS_KAART_RESIZE = false;
function psKaartMaat(el) { var r = el.getBoundingClientRect(); return [Math.max(1, r.width), Math.max(1, r.height)]; }
function psKaartPas(b, el) {
  var m = psKaartMaat(el || document.getElementById('ps-map')), z = PS_ZMAX;
  if (b.n - b.s < 0.004 && b.o - b.w < 0.004) z = 13;
  else for (; z > PS_ZMIN; z--) { var a = psProj(b.n, b.w, z), c = psProj(b.s, b.o, z); if (c[0] - a[0] <= m[0] - 60 && c[1] - a[1] <= m[1] - 60) break; }
  var mid = psUnproj((psProj(b.n, b.w, z)[0] + psProj(b.s, b.o, z)[0]) / 2, (psProj(b.n, b.w, z)[1] + psProj(b.s, b.o, z)[1]) / 2, z);
  PS.kaartView = { lat: mid.lat, lon: mid.lon, z: Math.min(z, 13) };
}
function psKaartFit() { PS.kaartAutoFit = true; psKaartStart(); }
function psZoom(stap, mx, my) {
  var el = document.getElementById('ps-map'); if (!el || !PS.kaartView) return;
  var v = PS.kaartView, z2 = Math.max(PS_ZMIN, Math.min(PS_ZMAX, v.z + stap)); if (z2 === v.z) return;
  var m = psKaartMaat(el); if (mx === undefined) { mx = m[0] / 2; my = m[1] / 2; }
  var c = psProj(v.lat, v.lon, v.z), geo = psUnproj(c[0] - m[0] / 2 + mx, c[1] - m[1] / 2 + my, v.z), g2 = psProj(geo.lat, geo.lon, z2);
  var nc = psUnproj(g2[0] - mx + m[0] / 2, g2[1] - my + m[1] / 2, z2);
  PS.kaartView = { lat: nc.lat, lon: nc.lon, z: z2 }; psKaartTeken();
}
function psSchuif(dx, dy) {
  if (!PS.kaartView) return;
  var v = PS.kaartView, c = psProj(v.lat, v.lon, v.z), nc = psUnproj(c[0] + dx, c[1] + dy, v.z);
  PS.kaartView = { lat: Math.max(50.2, Math.min(54.2, nc.lat)), lon: Math.max(2.5, Math.min(8.2, nc.lon)), z: v.z }; psKaartTeken();
}
function psKaartTeken() {
  var el = document.getElementById('ps-map'), tg = document.getElementById('ps-map-tegels'), pl = document.getElementById('ps-map-punten'), ov = document.getElementById('ps-map-over');
  if (!el || !tg || !pl || !PS.kaartView) return;
  var v = PS.kaartView, m = psKaartMaat(el), c = psProj(v.lat, v.lon, v.z), ox = c[0] - m[0] / 2, oy = c[1] - m[1] / 2, n = Math.pow(2, v.z), h = '';
  for (var tx = Math.floor(ox / PS_TS); tx <= Math.floor((ox + m[0]) / PS_TS); tx++) for (var ty = Math.floor(oy / PS_TS); ty <= Math.floor((oy + m[1]) / PS_TS); ty++) {
    if (ty < 0 || ty >= n || tx < 0 || tx >= n) continue;
    h += '<img alt="" draggable="false" src="' + PS_TEGEL + v.z + '/' + tx + '/' + ty + '.png" style="left:' + Math.round(tx * PS_TS - ox) + 'px;top:' + Math.round(ty * PS_TS - oy) + 'px">';
  }
  tg.innerHTML = h;
  el.dataset.zoom = v.z;
  var f = psKf(), svg = '';
  if (f.straal && f.centrum) {
    var cc = psProj(f.centrum.lat, f.centrum.lon, v.z), rr = psProj(f.centrum.lat + Number(f.straal) / 111, f.centrum.lon, v.z);
    svg = '<circle data-testid="ps-kaart-straalcirkel" cx="' + (cc[0] - ox).toFixed(1) + '" cy="' + (cc[1] - oy).toFixed(1) + '" r="' + Math.abs(cc[1] - rr[1]).toFixed(1) + '"/>';
  }
  ov.setAttribute('width', m[0]); ov.setAttribute('height', m[1]); ov.innerHTML = svg;
  // Clustering in schermpixels: punten binnen 40 px worden één groep met het aantal.
  var pts = psKaartData().punten.map(function (p) { var q = psProj(p.lat, p.lon, v.z); return { p: p, x: q[0] - ox, y: q[1] - oy }; }).filter(function (q) { return q.x > -30 && q.y > -30 && q.x < m[0] + 30 && q.y < m[1] + 30; });
  var groepen = [];
  pts.forEach(function (q) { var g = groepen.filter(function (k) { return Math.abs(k.x - q.x) < 40 && Math.abs(k.y - q.y) < 40; })[0]; if (g) { g.leden.push(q.p); g.x = (g.x * (g.leden.length - 1) + q.x) / g.leden.length; g.y = (g.y * (g.leden.length - 1) + q.y) / g.leden.length; } else groepen.push({ x: q.x, y: q.y, leden: [q.p] }); });
  PS.kaartGroepen = groepen;
  var sel = PS.kaartSel;
  pl.innerHTML = groepen.map(function (g, i) {
    var st = 'left:' + g.x.toFixed(0) + 'px;top:' + g.y.toFixed(0) + 'px';
    if (g.leden.length > 1) return '<button type="button" class="ps-pt ps-mk ps-mk-cluster" data-testid="ps-kaart-cluster" data-i="' + i + '" style="' + st + '" aria-label="' + g.leden.length + ' punten, klik om in te zoomen" onclick="psKaartCluster(+this.dataset.i)">' + g.leden.length + '</button>';
    var p = g.leden[0], gekozen = sel && sel.id === p.id && (p.soort !== 'kandidaat' || sel.traject === p.traject);
    return '<button type="button" class="ps-pt ps-mk ps-mk-' + p.type + (p.soort === 'benaderd' ? ' ps-mk-benaderd' : '') + (gekozen ? ' ps-mk-gekozen' : '') + '" data-soort="' + p.soort + '" data-id="' + wrEsc(p.id) + '" data-t="' + wrEsc(p.traject || '') + '" style="' + st + '" title="' + wrEsc(p.naam + (p.sub ? ' · ' + p.sub : '')) + '" aria-label="' + wrEsc(p.naam) + '" onclick="psKaartKies(this.dataset.soort===\'kandidaat\'?\'kand\':\'rel\',this.dataset.id,false,this.dataset.t)"></button>';
  }).join('');
}
function psKaartCluster(i) {
  var g = (PS.kaartGroepen || [])[i]; if (!g) return;
  var b = g.leden.reduce(function (b, p) { return { n: Math.max(b.n, p.lat), s: Math.min(b.s, p.lat), w: Math.min(b.w, p.lon), o: Math.max(b.o, p.lon) }; }, { n: -90, s: 90, w: 180, o: -180 });
  // Alle punten op (vrijwel) dezelfde plek, of al maximaal ingezoomd: kies uit de lijst in plaats van verder zoomen.
  if ((b.n - b.s < 0.0005 && b.o - b.w < 0.0005) || PS.kaartView.z >= PS_ZMAX) { PS.kaartSel = { soort: 'groep', leden: g.leden }; psTeken(); return; }
  var oud = PS.kaartView.z; psKaartPas(b); if (PS.kaartView.z <= oud) PS.kaartView.z = Math.min(PS_ZMAX, oud + 2);
  psKaartTeken();
}
