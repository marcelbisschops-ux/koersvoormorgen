// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// ACCEPT-019 (GO Marcel 30-11-2026): persoonlijke adviseurscockpit in de bestaande adviseursomgeving. Sinds cockpit
// stap 6 (03-12-2026) als menu-items in Mijn werkruimte (p-notities, p-script, p-opbrengst, p-matches, p-kaart): privénotities (omzetten naar een actie in de bestaande actielijst),
// gespreksscript voor het bezoekverslag, mijn opbrengst (uit Honoraria), fee en kans per match, en een landkaart van
// de relaties. Rechten, idempotentie en versiecontrole staan in de backend (worker/76); dit bestand toont en roept aan.
// Landkaart (besluit 04-12-2026 punt 2): achtergrondkaart van PDOK; vestigingen op adres (omgezet op de server via
// PDOK); een relatie zonder gevonden adres bij benadering op haar plaats (meegeleverde plaatsentabel). Een plaats die niet
// in de tabel staat wordt niet geraden maar apart vermeld. Afhankelijk van adv-werkruimte.js (wrApi, wrEsc, wrPagina, wrDatum, wrEuro, wrIdem).
function psBeginStaat() { return { tab: 'notities', notities: null, script: null, opbrengst: null, opbrengstVan: '', matches: null, orgs: null, kaart: null, kaartFilter: 'alle', kandidatenOpKaart: false, bewerk: null, bevestig: null, melding: null, bezig: false }; }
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
    psLaadMatches().then(function () { if (psActief() && PS.tab === 'matches') psTeken(); });
  } else if (t === 'kaart') {
    psLaadKaart().then(function () { if (psActief()) psTeken(); });
    if (PS.kandidatenOpKaart && !PS.matches) psLaadMatches().then(function () { if (psActief()) psTeken(); });
  }
}
function psLaadOrgs() {
  return psApi('GET', '/gebruikers/crm/organisaties').then(function (r) { if (r.verouderd) return; PS.orgs = r.status === 200 && Array.isArray(r.json) ? r.json.map(function (o) { return { id: o.id, naam: o.naam, plaats: o.plaats || '' }; }) : { fout: r.json.error || 'Relaties konden niet worden geladen.' }; });
}
function psLaadScript() {
  return psApi('GET', '/mna/persoonlijk/script').then(function (r) { if (r.verouderd) return; PS.script = r.status === 200 ? { vragen: r.json.vragen, rev: r.json.rev } : { fout: r.json.error || 'Gespreksscript kon niet worden geladen.', vragen: [], rev: 0 }; });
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
}
function psCss() {
  return '<style>.ps-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 1rem}.ps-tab{border:1px solid var(--border2);background:var(--panel);border-radius:999px;padding:.35rem .8rem;font:600 12.5px \'IBM Plex Sans\',sans-serif;color:var(--mid);cursor:pointer}'
    + '.ps-tab-actief{border-color:var(--teal);color:var(--head);background:var(--teal-light)}.ps-kaart-svg{width:100%;max-width:520px;height:auto;display:block;background:var(--panel);border:1px solid var(--border);border-radius:var(--r2)}'
    + '.ps-notitie{background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:.7rem .9rem}.ps-notitie p{margin:.3rem 0;font-size:13px;white-space:pre-wrap;color:var(--sub);overflow-wrap:anywhere}'
    + '.ps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px}.ps-grid label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--mid)}.ps-breed{grid-column:1/-1}'
    + '.ps-vraag{display:flex;gap:6px;align-items:center;margin:.3rem 0}.ps-vraag input{flex:1;min-width:0}.ps-getal{text-align:right;white-space:nowrap}.ps-match input{width:7.5rem}'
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
function psMatchesHtml() {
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
        + '<td><input type="number" min="0" step="1000" inputmode="numeric" aria-label="Verwachte transactiewaarde ' + wrEsc(k.naam) + '" id="ps-tw-' + wrEsc(k.id) + '" value="' + wrEsc(k.transactiewaarde === null ? '' : k.transactiewaarde) + '" placeholder="' + (k.transactiewaarde_bron === 'mandaat' ? 'van mandaat' : '') + '"></td>'
        + '<td><input type="number" min="0" max="100" step="5" inputmode="numeric" aria-label="Kans ' + wrEsc(k.naam) + '" id="ps-kans-' + wrEsc(k.id) + '" value="' + wrEsc(k.kans_pct === null ? '' : k.kans_pct) + '" style="width:4.5rem"></td>'
        + '<td class="ps-getal">' + eur(k.fee.bedrag) + (k.fee.bedrag === null && k.fee.uitleg ? '<div class="wr-sub">' + wrEsc(k.fee.uitleg) + '</div>' : '') + '</td><td class="ps-getal">' + eur(k.fee.gewogen) + '</td>'
        + '<td><button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(k.id) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchOpslaan(this.dataset.t,this.dataset.id)">Opslaan</button>'
        + '<button type="button" class="btn-outline wr-klein" data-n="' + wrEsc(k.naam) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchActie(this.dataset.t,this.dataset.n)">+ Actie</button>'
        + (bev ? '<div class="wr-sub">Waarde en kans van deze match worden de verwachting van het mandaat.</div><button type="button" class="btn btn-sm" data-id="' + wrEsc(k.id) + '" data-t="' + wrEsc(m.traject_id) + '" onclick="psMatchNaarMandaat(this.dataset.t,this.dataset.id)">Bevestigen</button><button type="button" class="btn-outline wr-klein" onclick="PS.bevestig=null;psTeken()">Annuleren</button>'
          : ((k.transactiewaarde !== null || k.kans_pct !== null) ? '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(k.id) + '" onclick="PS.bevestig=\'mandaat:\'+this.dataset.id;psTeken()">Gebruik voor het mandaat</button>' : '')) + '</td></tr>';
    }).join('');
    kop = kop.replace('</span>', '</span> <button type="button" class="wr-link wr-klein" data-t="' + wrEsc(m.traject_id) + '" onclick="openTraject(this.dataset.t)">Kandidaten in het dossier</button>');
    return kop + '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Kandidaat</th><th>Transactiewaarde (€)</th><th>Kans (%)</th><th class="ps-getal">Fee</th><th class="ps-getal">Gewogen</th><th></th></tr></thead><tbody>' + rijen + '</tbody></table></div></div>';
  }).join('');
  return h + (blokken || '<div class="wr-leeg">Geen matches met deze status.</div>');
}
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
  PS.bezig = true;
  psApi('POST', '/mna/persoonlijk/match', { traject_id: tid, kandidaat_id: kid, transactiewaarde: tw === '' ? null : Number(tw), kans_pct: kans === '' ? null : Number(kans), rev: z.k.rev }).then(function (r) {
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
var PS_Z = 8, PS_BBOX = { n: 53.62, s: 50.72, w: 3.28, o: 7.28 };
function psMerc(lat, lon) { var w = 256 * Math.pow(2, PS_Z), r = lat * Math.PI / 180; return [(lon + 180) / 360 * w, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * w]; }
var PS_GEO_STATUS = { gevonden: 'op de kaart', meerdere: 'meerdere adressen mogelijk: vul de toevoeging in', niet_gevonden: 'adres niet gevonden bij PDOK', onvolledig: 'postcode en huisnummer nodig voor de kaart', niet_bereikbaar: 'PDOK was niet bereikbaar: kies Opnieuw zoeken bij de relatie' };
function psLaadKaart() {
  return psApi('GET', '/gebruikers/crm/kaart').then(function (r) { if (r.verouderd) return; PS.kaart = r.status === 200 && r.json && Array.isArray(r.json.relaties) ? r.json.relaties : { fout: (r.json && r.json.error) || 'De kaart kon niet worden geladen.' }; });
}
function psKaartHtml() {
  var o = PS.kaart;
  if (!o) return '<div class="wr-leeg">Laden…</div>';
  if (o.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(o.fout) + '</div>';
  var f = PS.kaartFilter || 'alle';
  var rel = o.filter(function (x) { return f === 'alle' || (f === 'verkoop' && x.rol && x.rol.verkoop) || (f === 'koop' && x.rol && x.rol.koop); });
  // 09-12-2026 (UX-5): commerciële selectie op naam of plaats; kaart en lijst tonen dezelfde selectie.
  var zk = String(PS.kaartZoek || '').trim().toLowerCase();
  var zkN = zk ? psPlaatsNorm(zk) : '';
  if (zk) rel = rel.filter(function (x) { return [x.naam, x.plaats].concat((x.vestigingen || []).map(function (v) { return v.plaats; })).some(function (t) { return String(t || '').toLowerCase().indexOf(zk) >= 0 || (t && psPlaatsNorm(t) === zkN); }); });
  var opKaart = {};
  var exact = [], benaderd = {}, zonder = [], nietOpKaart = [];
  rel.forEach(function (x) {
    var gevonden = (x.vestigingen || []).filter(function (v) { return v.geo_status === 'gevonden' && v.lat !== null && v.lon !== null; });
    opKaart[x.id] = gevonden.length ? 'adres' : '';
    gevonden.forEach(function (v) { exact.push({ id: x.id, lat: v.lat, lon: v.lon, titel: x.naam + (v.omschrijving ? ' · ' + v.omschrijving : '') + (v.geo_weergave ? ' · ' + v.geo_weergave : ''), rol: x.rol }); });
    (x.vestigingen || []).filter(function (v) { return v.geo_status !== 'gevonden'; }).forEach(function (v) { nietOpKaart.push({ naam: x.naam, v: v }); });
    if (!gevonden.length) {
      var g = psPlaats(x.plaats) || (x.vestigingen || []).map(function (v) { return psPlaats(v.plaats); }).filter(Boolean)[0] || null;
      if (g) { opKaart[x.id] = 'benaderd'; (benaderd[g.naam] = benaderd[g.naam] || { g: g, namen: [], kand: [] }).namen.push(x.naam); } else zonder.push(x);
    }
  });
  if (PS.kandidatenOpKaart && Array.isArray(PS.matches)) PS.matches.forEach(function (m) { m.matches.forEach(function (k) { var g = psPlaats(k.plaats); if (g) (benaderd[g.naam] = benaderd[g.naam] || { g: g, namen: [], kand: [] }).kand.push(k.naam + ' (kandidaat ' + (m.naam || '') + ')'); }); });
  var lb = psMerc(PS_BBOX.n, PS_BBOX.w), ro = psMerc(PS_BBOX.s, PS_BBOX.o), x0 = lb[0], y0 = lb[1], bw = ro[0] - x0, bh = ro[1] - y0;
  var svg = '<svg class="ps-kaart-svg" data-testid="ps-kaart" viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + bw.toFixed(1) + ' ' + bh.toFixed(1) + '" role="img" aria-label="Kaart van Nederland met je relaties">';
  for (var tx = Math.floor(x0 / 256); tx <= Math.floor((x0 + bw) / 256); tx++) for (var ty = Math.floor(y0 / 256); ty <= Math.floor((y0 + bh) / 256); ty++)
    svg += '<image href="' + PS_TEGEL + PS_Z + '/' + tx + '/' + ty + '.png" x="' + tx * 256 + '" y="' + ty * 256 + '" width="256" height="256"/>';
  var kleur = function (r) { return r && r.koop && !r.verkoop ? 'var(--gold-dark)' : 'var(--teal-dark)'; };
  Object.keys(benaderd).forEach(function (k) {
    var p = benaderd[k], xy = psMerc(p.g.lat, p.g.lon), n = p.namen.length + p.kand.length;
    svg += '<circle data-soort="benaderd" data-plaats="' + wrEsc(p.g.naam) + '" role="button" tabindex="0" style="cursor:pointer;pointer-events:all" onclick="PS.kaartZoek=this.dataset.plaats;psTeken()" onkeydown="if(event.key===\'Enter\')this.onclick()" cx="' + xy[0].toFixed(1) + '" cy="' + xy[1].toFixed(1) + '" r="' + Math.min(4 + Math.sqrt(n) * 2, 12).toFixed(1) + '" fill="none" stroke="' + (p.namen.length ? 'var(--teal-dark)' : 'var(--gold)') + '" stroke-width="2" stroke-dasharray="3 2"><title>' + wrEsc(k + ' (plaats bij benadering): ' + p.namen.concat(p.kand).join(', ')) + '</title></circle>';
  });
  exact.forEach(function (p) { var xy = psMerc(p.lat, p.lon); svg += '<circle data-soort="exact" data-id="' + wrEsc(p.id) + '" role="button" tabindex="0" style="cursor:pointer" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)" onkeydown="if(event.key===\'Enter\')this.onclick()" cx="' + xy[0].toFixed(1) + '" cy="' + xy[1].toFixed(1) + '" r="5" fill="' + kleur(p.rol) + '" stroke="#fff" stroke-width="1.5"><title>' + wrEsc(p.titel) + '</title></circle>'; });
  svg += '</svg>';
  var h = '<div class="wr-sub" style="margin-bottom:.6rem">Je relaties uit Relaties, leads en matching op de kaart. Een volle stip is een vestiging op het adres; een gestippelde cirkel is een relatie zonder gevonden adres, op haar plaats bij benadering. Vestigingen voeg je toe bij de relatie.</div>'
    + '<div class="wr-balk"><label>Toon <select aria-label="Filter koop of verkoop" onchange="PS.kaartFilter=this.value;psTeken()">' + [['alle', 'Alle relaties'], ['verkoop', 'Verkoop'], ['koop', 'Koop']].map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === f ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></label>'
    + '<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox"' + (PS.kandidatenOpKaart ? ' checked' : '') + ' onchange="PS.kandidatenOpKaart=this.checked;psLaad();psTeken()"> Ook kandidaten van mijn mandaten tonen</label>'
    + '<label>Zoek op naam of plaats <input type="search" data-testid="ps-kaart-zoek" value="' + wrEsc(PS.kaartZoek || '') + '" placeholder="" onchange="PS.kaartZoek=this.value;psTeken()"></label></div>';
  h += '<div style="display:flex;gap:1.25rem;flex-wrap:wrap;align-items:flex-start"><div style="flex:1 1 440px;max-width:620px;min-width:0">' + svg
    + '<div class="wr-sub"><span style="color:var(--teal-dark)">●</span> verkoop of beide · <span style="color:var(--gold-dark)">●</span> koop · ◌ plaats bij benadering</div><div class="wr-sub" style="font-size:.75rem">Kaart: BRT-Achtergrondkaart, Kadaster (PDOK), CC BY 4.0.</div></div><div style="flex:1 1 260px;min-width:0">';
  if (!rel.length) h += '<div class="wr-leeg">Geen relaties' + (f === 'alle' ? '' : ' met een ' + (f === 'koop' ? 'koop' : 'verkoop') + 'kans') + '.</div>';
  h += '<div class="wr-regel"><b>' + exact.length + '</b> ' + (exact.length === 1 ? 'vestiging' : 'vestigingen') + ' op adres · <b>' + Object.keys(benaderd).reduce(function (s, k) { return s + benaderd[k].namen.length; }, 0) + '</b> bij benadering</div>';
  if (nietOpKaart.length) h += '<details open data-testid="ps-niet-op-kaart"><summary class="wr-h3">Adres niet op de kaart (' + nietOpKaart.length + ')</summary>' + nietOpKaart.map(function (x) { return '<div class="wr-regel">' + wrEsc(x.naam) + (x.v.omschrijving ? ' · ' + wrEsc(x.v.omschrijving) : '') + '<div class="wr-sub">' + wrEsc([x.v.postcode, x.v.huisnummer, x.v.toevoeging].filter(function (y) { return y !== null && y !== undefined && y !== ''; }).join(' ') || x.v.plaats || '') + ': ' + wrEsc(PS_GEO_STATUS[x.v.geo_status] || x.v.geo_status) + '</div></div>'; }).join('') + '</details>';
  if (rel.length) {
    var srt = rel.slice().sort(function (a, b) { return String(a.plaats || '').localeCompare(String(b.plaats || ''), 'nl') || String(a.naam).localeCompare(String(b.naam), 'nl'); });
    var soort = function (r) { return r && r.koop && r.verkoop ? 'Koop en verkoop' : r && r.koop ? 'Koop' : r && r.verkoop ? 'Verkoop' : 'Geen kans'; };
    h += '<div class="wr-tabel-wrap" style="max-height:520px;overflow:auto"><table class="wr-tabel" data-testid="ps-kaart-lijst"><thead><tr><th>Relatie</th><th>Plaats</th><th>Kans</th><th>Op de kaart</th></tr></thead><tbody>'
      + srt.map(function (x) { return '<tr><td><button type="button" class="wr-link" data-id="' + wrEsc(x.id) + '" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)">' + wrEsc(x.naam) + '</button></td><td>' + wrEsc(x.plaats || '') + '</td><td>' + soort(x.rol) + '</td><td>' + (opKaart[x.id] === 'adres' ? 'op adres' : opKaart[x.id] === 'benaderd' ? 'bij benadering' : 'nee') + '</td></tr>'; }).join('')
      + '</tbody></table></div>';
  }
  if (zonder.length) h += '<details><summary class="wr-h3">Zonder adres of bekende plaats (' + zonder.length + ')</summary>' + zonder.map(function (x) { return '<div class="wr-regel">' + wrEsc(x.naam) + '<div class="wr-sub">' + (x.plaats ? wrEsc(x.plaats) + ' staat niet in de plaatsenlijst' : 'geen plaats ingevuld') + '</div></div>'; }).join('') + '</details>';
  return h + '</div></div>';
}
