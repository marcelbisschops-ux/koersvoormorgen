// ═══ Persoonlijke cockpit "Vandaag" (ACCEPT-UX-0412, UX-2, Marcel 04-12-2026) ═══
// Ingericht vanuit het dagelijkse werk: vier snelle handelingen bovenaan en zes compacte, aanklikbare blokken.
// Gebruikt uitsluitend bestaande routes; niets wordt hier berekend dat elders al een gezaghebbende bron heeft
// (opbrengst komt uit /mna/persoonlijk/opbrengst, matches uit /mna/persoonlijk/matches, acties uit de werkruimte).
var CK = { data: null, actie: false, bezig: false, melding: null };
function ckReset() { CK = { data: null, actie: false, bezig: false, melding: null }; GS = { lijst: null, types: [], q: '', type: '', relatie: '', open: null, detail: null }; }

function ckSnelHtml() {
  var k = function (id, label, onclick, primair) { return '<button type="button" class="' + (primair ? 'btn' : 'btn-outline') + ' ck-snel-knop" data-testid="ck-' + id + '" onclick="' + onclick + '">' + label + '</button>'; };
  return '<div class="ck-snel" role="group" aria-label="Snelle acties">'
    + k('gesprek', '+ Gesprek vastleggen', 'ckGesprek()', true)
    + k('match', '+ Match maken', "wrToon('p-matches')")
    + k('traject', '+ Nieuw traject', 'nieuwTraject()')
    + k('actie', '+ Actie vastleggen', 'ckActieToggle()')
    + '</div>';
}
function ckGesprek() { if (typeof bvOpen === 'function') bvOpen({}); }

// Basis van de pagina; renderDashboard() zet dit in de inhoud en roept daarna ckLaad() aan.
function ckPaginaHtml() {
  return '<div class="wr-kop ck-kop"><div><h1 class="wr-titel">Vandaag</h1><div class="wr-sub">Je trajecten, matches, acties en gesprekken op één scherm. Klik op een blok voor het volledige overzicht.</div></div>' + ckSnelHtml() + '</div>'
    + '<div id="ck-actie"></div><div id="ck-melding" role="status"></div><div id="ck-herinnering"></div><div id="ck-grid" class="ck-grid"><div class="wr-leeg">Laden…</div></div>';
}

function ckLaad() {
  var tok = G.token;
  Promise.all([
    wrApi('GET', '/mna/werkruimte/overleg'), wrApi('GET', '/mna/werkruimte/mijn-acties'), wrApi('GET', '/gebruikers/crm/bezoek/overzicht'),
    wrApi('GET', '/gebruikers/crm/taken'), wrApi('GET', '/gebruikers/crm/opportunities'), wrApi('GET', '/mna/persoonlijk/matches'), wrApi('GET', '/mna/persoonlijk/opbrengst')
  ]).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'dashboard') return;
    var ok = function (x) { return x.status === 200 ? x.json : null; };
    CK.data = { overleg: ok(r[0]), acties: ok(r[1]) ? r[1].json.acties || [] : null, bezoek: ok(r[2]), taken: ok(r[3]) ? r[3].json.taken || [] : [], kansen: r[4].status === 200 && Array.isArray(r[4].json) ? r[4].json : null, matches: ok(r[5]) ? r[5].json.mandaten || [] : null, opbrengst: ok(r[6]) };
    if (CK.data.overleg) { WR.overleg = CK.data.overleg; WR.mijn = CK.data.acties || []; }
    ckTeken();
    // Review R-UX-0412-A (P2): een actieformulier dat vóór de laadrespons is geopend, nu alsnog tekenen (ingevoerde velden blijven staan).
    if (CK.actie) ckActieTeken();
  });
}

function ckBlok(id, titel, naar, aantal, inhoud) {
  return '<section class="ck-blok" data-testid="ck-blok-' + id + '"><button type="button" class="ck-blok-kop" onclick="' + naar + '" title="Naar het volledige overzicht"><span>' + titel + '</span>'
    + (aantal !== null && aantal !== undefined ? '<span class="ck-aantal">' + aantal + '</span>' : '') + '<span class="ck-pijl" aria-hidden="true">›</span></button><div class="ck-blok-inhoud">' + inhoud + '</div></section>';
}
function ckRij(hoofd, sub, onclick) {
  var bin = '<span class="ck-rij-hoofd">' + hoofd + '</span>' + (sub ? '<span class="wr-sub ck-rij-sub">' + sub + '</span>' : '');
  return onclick ? '<button type="button" class="ck-rij ck-rij-knop" onclick="' + onclick + '">' + bin + '</button>' : '<div class="ck-rij">' + bin + '</div>';
}
function ckLeeg(t) { return '<div class="wr-leeg">' + t + '</div>'; }
function ckOnbekend() { return ckLeeg('Kon niet worden geladen. Ververs de pagina.'); }

function ckTeken() {
  var el = ge('ck-grid'); if (!el || !CK.data) return;
  var d = CK.data, vandaag = wrVandaagIso(), h = '';
  var mand = (d.overleg && d.overleg.mandaten) || [], perId = {};
  mand.forEach(function (x) { perId[String(x.id).toUpperCase()] = x; });

  // 1. Lopende trajecten (eigen en zichtbare opdrachten die niet zijn afgesloten).
  var lopend = (G.trajecten || []).filter(function (t) { return t.status !== 'afgesloten'; });
  h += ckBlok('trajecten', 'Lopende trajecten', "wrToon('mtrajecten')", lopend.length, lopend.length ? lopend.slice(0, 6).map(function (t) {
    var m = perId[String(t.id).toUpperCase()], j = t.journey, fase = j && j.fase ? (j.verst_titel ? 'Werk loopt tot ' + wrEsc(j.verst_titel) + ' · open in fase ' + wrEsc(j.fase) : 'Fase ' + wrEsc(j.fase) + ' · ' + wrEsc(j.titel || '')) : wrEsc(t.traject_type || '');
    return ckRij((m ? wrStatusLabel(m.status) + ' ' : '') + wrEsc(t.kantoor_naam || t.id), fase, "openTraject('" + wrEsc(t.id) + "')");
  }).join('') : ckLeeg('Nog geen lopende trajecten.'));

  // 2. Actuele matches (kandidaten bij je mandaten, open afloop).
  var mt = [];
  (d.matches || []).forEach(function (m) { (m.matches || []).forEach(function (k) { if (!k.afloop) mt.push({ m: m, k: k }); }); });
  h += ckBlok('matches', 'Actuele matches', "wrToon('p-matches')", d.matches ? mt.length : null, !d.matches ? ckOnbekend() : mt.length ? mt.slice(0, 6).map(function (x) {
    return ckRij(wrEsc(x.k.naam), wrEsc(x.m.naam || x.m.traject_id) + (x.k.stap ? ' · ' + wrEsc(x.k.stap) : '') + (x.k.kans_pct !== null && x.k.kans_pct !== undefined ? ' · kans ' + x.k.kans_pct + '%' : ''), "wrToon('p-matches')");
  }).join('') : ckLeeg('Nog geen kandidaten bij je mandaten.'));

  // 3. Eerstvolgende acties en afspraken: mandaatacties (te laat eerst) en open taken uit gesprekken.
  var acties = (d.acties || []).map(function (a) { return { titel: a.titel, sub: a.naam, deadline: a.deadline, klik: "wrNaarOverleg('" + wrEsc(a.traject_id) + "')" }; })
    .concat((d.taken || []).map(function (t) { return { titel: t.titel, sub: t.organisatie_naam, deadline: t.deadline, klik: "wrToon('macties')" }; }))
    .sort(function (a, b) { return (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1; });
  h += ckBlok('acties', 'Eerstvolgende acties en afspraken', "wrToon('macties')", d.acties ? acties.length : null, !d.acties ? ckOnbekend() : acties.length ? acties.slice(0, 6).map(function (a) {
    var laat = a.deadline && a.deadline < vandaag;
    return ckRij((laat ? '<span class="wr-label wr-rood">Te laat</span> ' : '') + wrEsc(a.titel), wrEsc(a.sub || '') + (a.deadline ? ' · ' + wrEsc(wrDatum(a.deadline)) : ''), a.klik);
  }).join('') : ckLeeg('Geen open acties op jouw naam.'));

  // 4. Recente gesprekken.
  var rec = (d.bezoek && d.bezoek.recent) || [];
  h += ckBlok('gesprekken', 'Recente gesprekken', "wrToon('gesprekken')", d.bezoek ? rec.length : null, !d.bezoek ? ckOnbekend() : rec.length ? rec.slice(0, 6).map(function (x) {
    return ckRij(wrEsc(x.organisatie_naam || 'Zonder relatie'), wrEsc(x.gesprek_type || '') + (x.resultaat ? ' · ' + wrEsc(x.resultaat) : '') + (x.gesprek_op ? ' · ' + wrEsc(wrDatum(x.gesprek_op)) : ''), "wrToon('gesprekken')");
  }).join('') : ckLeeg('Nog geen gesprekken vastgelegd.'));

  // 5. Commerciële kansen (eigen kansen die nog lopen).
  var ik = d.overleg && d.overleg.actor && d.overleg.actor.id;
  var kansen = (d.kansen || []).filter(function (k) { return k.fase !== 'gewonnen' && k.fase !== 'verloren' && (!ik || !k.eigenaar_gebruiker_id || k.eigenaar_gebruiker_id === ik); });
  h += ckBlok('kansen', 'Commerciële kansen', "wrToon('mijnrel')", d.kansen ? kansen.length : null, !d.kansen ? ckOnbekend() : kansen.length ? kansen.slice(0, 6).map(function (k) {
    return ckRij(wrEsc(k.organisatie_naam || ''), wrEsc((WR_FASE[k.fase] || k.fase || '') + (k.omschrijving ? ' · ' + k.omschrijving : '')) + (k.slagingskans_pct !== null && k.slagingskans_pct !== undefined ? ' · kans ' + k.slagingskans_pct + '%' : ''), "wrToon('mijnrel')");
  }).join('') : ckLeeg('Geen lopende kansen op jouw naam.'));

  // 6. Verwachte opbrengsten (bron: Mijn opbrengst; gefactureerd en ontvangen apart).
  var o = d.opbrengst, t = o && o.totaal;
  var bedrag = function (v) { return v && v.bedrag !== null && v.bedrag !== undefined ? wrEsc(wrEuro(v.bedrag)) : '<span class="wr-sub">onbekend</span>'; };
  h += ckBlok('opbrengst', 'Verwachte opbrengst', "wrToon('p-opbrengst')", null, !t ? ckOnbekend() : '<div class="ck-cijfers">'
    + [['Verwacht', t.verwacht], ['Gewogen met kans', t.gewogen], ['Gefactureerd', t.gefactureerd], ['Ontvangen', t.ontvangen]].map(function (x) { return '<button type="button" class="ck-cijfer" onclick="wrToon(\'p-opbrengst\')"><span class="wr-sub">' + x[0] + '</span><b>' + bedrag(x[1]) + '</b></button>'; }).join('')
    + '</div>' + (t.zonder_afspraak ? '<div class="wr-sub">' + t.zonder_afspraak + ' mandaat' + (t.zonder_afspraak === 1 ? '' : 'en') + ' zonder honorariumafspraak tellen niet mee.</div>' : ''));

  el.innerHTML = h;
  ckHerinnering();
}

// Herinnering vóór het OHW-overleg (bestaande WF-H-logica, nu als smalle balk).
function ckHerinnering() {
  var el = ge('ck-herinnering'), o = CK.data && CK.data.overleg; if (!el) return;
  if (!o || !o.herinnering) { el.innerHTML = ''; return; }
  var eigen = (o.mandaten || []).filter(function (x) { return (G.trajecten || []).some(function (t) { return String(t.id).toUpperCase() === x.id; }); });
  var oud = eigen.filter(function (x) { return !x.actueel; });
  el.innerHTML = '<div class="wr-melding wr-oranje-bg wr-herinnering" role="status"><b>Overleg ' + wrEsc(wrOverlegTekst(o)) + '.</b> '
    + (oud.length ? 'Werk vooraf je mandaten bij: ' + oud.map(function (x) { return '<button type="button" class="wr-link" onclick="wrOpenMandaat(\'' + wrEsc(x.id) + '\')">' + wrEsc(x.naam) + '</button>'; }).join(', ') + '.' : 'Je mandaten zijn actueel.') + '</div>';
}

// ── Actie vastleggen (bij een traject; eigenaar standaard jijzelf) ──
function ckActieToggle() { CK.actie = !CK.actie; CK.melding = null; CK.voorinvul = null; ckActieTeken(); if (CK.actie && !(CK.data && CK.data.overleg)) ckLaad(); }
function ckActieTeken() {
  var el = ge('ck-actie'), m = ge('ck-melding'); if (!el) return;
  if (m) m.innerHTML = CK.melding ? '<div class="wr-melding ' + (CK.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '">' + wrEsc(CK.melding.tekst) + '</div>' : '';
  if (!CK.actie) { el.innerHTML = ''; CK.voorinvul = null; return; }
  var o = CK.data && CK.data.overleg;
  if (!o) { el.innerHTML = CK.data ? '<div class="wr-paneel">De trajecten konden niet worden geladen. Ververs de pagina en probeer het opnieuw.</div>' : '<div class="wr-paneel">Laden…</div>'; return; }
  var oud = el.querySelector('form'), bewaard = null;
  if (oud) { bewaard = {}; ['traject', 'titel', 'eigenaar', 'deadline'].forEach(function (n) { if (oud.elements[n]) bewaard[n] = oud.elements[n].value; }); bewaard.idem = oud.getAttribute('data-idem'); }
  var mand = (o.mandaten || []), ik = o.actor && o.actor.id;
  if (!mand.length) { el.innerHTML = '<div class="wr-paneel">Een actie hoort bij een traject. Start eerst een traject.</div>'; return; }
  el.innerHTML = '<form class="wr-paneel ck-actie-form" data-testid="ck-actie-form" onsubmit="return ckActieOpslaan(event)"><b>Actie vastleggen</b>'
    + '<label>Traject<select name="traject" required>' + mand.map(function (x) { return '<option value="' + wrEsc(x.id) + '">' + wrEsc(x.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Wat moet er gebeuren<input name="titel" required maxlength="200"></label>'
    + '<label>Eigenaar<select name="eigenaar">' + (o.gebruikers || []).map(function (u) { return '<option value="' + wrEsc(u.id) + '"' + (u.id === ik ? ' selected' : '') + '>' + wrEsc(u.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Deadline<input type="date" name="deadline"></label>'
    + '<div class="ck-actie-knoppen"><button class="btn btn-sm" type="submit">Opslaan</button><button class="btn-outline" type="button" onclick="ckActieToggle()">Annuleren</button></div></form>';
  if (!bewaard && CK.voorinvul) { var fv = el.querySelector('form'); ['traject', 'titel'].forEach(function (n) { if (fv.elements[n] && CK.voorinvul[n]) fv.elements[n].value = CK.voorinvul[n]; }); }
  if (bewaard) { var f = el.querySelector('form'); Object.keys(bewaard).forEach(function (n) { if (n === 'idem') { if (bewaard.idem) f.setAttribute('data-idem', bewaard.idem); } else if (f.elements[n] && bewaard[n]) f.elements[n].value = bewaard[n]; }); }
}
function ckActieOpslaan(e) {
  e.preventDefault(); if (CK.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem);
  CK.bezig = true;
  wrApi('POST', '/mna/werkruimte/actie', { traject_id: f.elements.traject.value, titel: f.elements.titel.value.trim(), soort: 'actie', eigenaar_id: f.elements.eigenaar.value, deadline: f.elements.deadline.value || null, idem: idem, bron: 'cockpit' }).then(function (r) {
    CK.bezig = false;
    if (r.status === 200) { CK.actie = false; CK.melding = { soort: 'ok', tekst: 'Actie vastgelegd.' }; ckActieTeken(); ckLaad(); }
    else { CK.melding = { soort: 'fout', tekst: r.json.error || 'Opslaan mislukt.' }; var m = ge('ck-melding'); if (m) m.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(CK.melding.tekst) + '</div>'; }
  });
  return false;
}

// ── Mijn acties en agenda: alle open acties op jouw naam (mandaten en gesprekken) ──
function ckTekenActies() {
  var d = CK.data, vandaag = wrVandaagIso(), inhoud;
  if (!d) inhoud = '<div class="wr-leeg">Laden…</div>';
  else {
    var l = (d.acties || []).map(function (a) { return { titel: a.titel, waar: a.naam, deadline: a.deadline, bron: 'Traject', klik: "wrNaarOverleg('" + wrEsc(a.traject_id) + "')" }; })
      .concat((d.taken || []).map(function (t) { return { titel: t.titel, waar: t.organisatie_naam, deadline: t.deadline, bron: 'Gesprek', klik: '' }; }))
      .sort(function (a, b) { return (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1; });
    inhoud = l.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Actie</th><th>Traject of relatie</th><th>Bron</th><th>Deadline</th></tr></thead><tbody>'
      + l.map(function (a) { var laat = a.deadline && a.deadline < vandaag; return '<tr' + (a.klik ? ' class="ck-klik" onclick="' + a.klik + '"' : '') + '><td>' + wrEsc(a.titel) + '</td><td>' + wrEsc(a.waar || '') + '</td><td>' + a.bron + '</td><td>' + (laat ? '<span class="wr-label wr-rood">Te laat</span> ' : '') + wrEsc(a.deadline ? wrDatum(a.deadline) : 'geen') + '</td></tr>'; }).join('')
      + '</tbody></table></div>' : '<div class="wr-leeg">Geen open acties op jouw naam.</div>';
  }
  wrPagina('macties', '<div class="wr-kop ck-kop"><div><h1 class="wr-titel">Mijn acties en agenda</h1><div class="wr-sub">Open acties op jouw naam, de vroegste deadline eerst. Afspraken en taken uit gesprekken staan erbij.</div></div><div class="ck-snel"><button type="button" class="btn ck-snel-knop" onclick="wrToon(\'dashboard\');setTimeout(ckActieToggle,0)">+ Actie vastleggen</button></div></div>' + inhoud);
}
function ckLaadActies() {
  var tok = G.token;
  Promise.all([wrApi('GET', '/mna/werkruimte/mijn-acties'), wrApi('GET', '/gebruikers/crm/taken')]).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-macties') return;
    CK.data = Object.assign({}, CK.data || {}, { acties: r[0].status === 200 ? r[0].json.acties || [] : [], taken: r[1].status === 200 ? r[1].json.taken || [] : [] });
    ckTekenActies();
  });
}

// ═══ Gesprekken (ACCEPT-UX-0412, UX-3): eigen gesprekshistorie, zoeken, filteren en detail naast de lijst ═══
var GS = { lijst: null, types: [], q: '', type: '', relatie: '', open: null, detail: null };
function gsToon() { VIEW = 'wr-gesprekken'; gsTeken(); gsLaad(); }
function gsLaad() {
  var tok = G.token, q = [];
  if (GS.q) q.push('q=' + encodeURIComponent(GS.q)); if (GS.type) q.push('type=' + encodeURIComponent(GS.type)); if (GS.relatie) q.push('relatie=' + GS.relatie);
  wrApi('GET', '/gebruikers/crm/bezoek/lijst' + (q.length ? '?' + q.join('&') : '')).then(function (r) {
    if (!wrZelfdeSessie(tok) || VIEW !== 'wr-gesprekken') return;
    GS.lijst = r.status === 200 ? r.json.gesprekken || [] : { fout: r.json.error || 'Gesprekken konden niet worden geladen.' };
    if (r.status === 200) GS.types = r.json.types || [];
    gsTeken();
  });
}
var _gsTimer = null;
function gsZoek(v) { GS.q = v; clearTimeout(_gsTimer); _gsTimer = setTimeout(function () { gsLaad(); }, 300); }
function gsFilter(k, v) { GS[k] = v; gsLaad(); }
function gsOpen(id) {
  GS.open = id; GS.detail = null; gsTeken();
  var tok = G.token;
  wrApi('GET', '/gebruikers/crm/bezoek/gesprek/' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || GS.open !== id || VIEW !== 'wr-gesprekken') return;
    GS.detail = r.status === 200 ? r.json.gesprek : { fout: r.json.error || 'Gesprek kon niet worden geladen.' };
    gsTeken();
  });
}
function gsDetailHtml() {
  var d = GS.detail;
  if (!GS.open) return '<div class="wr-leeg">Kies een gesprek om het verslag te lezen.</div>';
  if (!d) return '<div class="wr-leeg">Laden…</div>';
  if (d.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(d.fout) + '</div>';
  var h = '<h2 class="wr-h">' + wrEsc(d.organisatie_naam || 'Zonder relatie') + '</h2><div class="wr-sub">' + wrEsc([d.gesprek_type, d.resultaat, d.perspectief, d.gesprek_op ? wrDatum(d.gesprek_op) : ''].filter(Boolean).join(' · ')) + (d.zichtbaarheid === 'privé' ? ' · alleen voor jou' : '') + '</div>';
  if ((d.contactpersonen || []).length) h += '<div class="wr-sub">Met: ' + d.contactpersonen.map(function (c) { return wrEsc(c.naam); }).join(', ') + '</div>';
  h += '<div class="gs-tekst">' + (d.tekst ? wrEsc(d.tekst).replace(/\n/g, '<br>') : '<span class="wr-sub">Geen verslagtekst.</span>') + '</div>';
  var v = (d.vervolg || []).filter(function (a) { return a && a.titel; });
  if (v.length) h += '<h3 class="wr-h3">Vervolgacties</h3>' + v.map(function (a) { return '<div class="wr-regel">' + wrEsc(a.titel) + (a.deadline ? ' <span class="wr-sub">· ' + wrEsc(wrDatum(a.deadline)) + '</span>' : '') + '</div>'; }).join('');
  h += '<div class="ck-actie-knoppen">'
    + (d.organisatie_id ? '<button type="button" class="btn-outline" data-id="' + wrEsc(d.organisatie_id) + '" onclick="wrToon(\'mijnrel\');wrOpenRelatie(this.dataset.id)">Relatie openen</button>'
      + '<button type="button" class="btn-outline" data-id="' + wrEsc(d.organisatie_id) + '" data-naam="' + wrEsc(d.organisatie_naam) + '" onclick="bvOpen({organisatie_id:this.dataset.id,organisatie_naam:this.dataset.naam})">Vervolggesprek vastleggen</button>' : '')
    + '<button type="button" class="btn-outline" onclick="wrToon(\'dashboard\');setTimeout(ckActieToggle,0)">Actie vastleggen</button>'
    + '<button type="button" class="btn-outline" onclick="wrToon(\'p-matches\')">Match maken</button></div>';
  return h;
}
function gsTeken() {
  if (VIEW !== 'wr-gesprekken') return;
  var l = GS.lijst, inhoud;
  if (!l) inhoud = '<div class="wr-leeg">Laden…</div>';
  else if (l.fout) inhoud = '<div class="wr-melding wr-rood-bg">' + wrEsc(l.fout) + '</div>';
  else if (!l.length) inhoud = '<div class="wr-leeg">' + (GS.q || GS.type || GS.relatie ? 'Geen gesprekken met deze zoekopdracht of filters.' : 'Nog geen gesprekken vastgelegd. Begin met + Gesprek vastleggen.') + '</div>';
  else inhoud = '<div class="wr-tabel-wrap gs-lijst"><table class="wr-tabel"><thead><tr><th>Datum</th><th>Relatie</th><th>Type</th><th>Resultaat</th><th class="ps-getal">Acties</th></tr></thead><tbody>'
    + l.map(function (x) { return '<tr class="ck-klik' + (GS.open === x.id ? ' gs-actief' : '') + '" data-id="' + wrEsc(x.id) + '" onclick="gsOpen(this.dataset.id)"><td>' + wrEsc(wrDatum(x.gesprek_op)) + '</td><td>' + wrEsc(x.organisatie_naam || 'Zonder relatie') + (x.kort ? '<div class="wr-sub gs-kort">' + wrEsc(x.kort) + '</div>' : '') + '</td><td>' + wrEsc(x.gesprek_type || '') + '</td><td>' + wrEsc(x.resultaat || '') + '</td><td class="ps-getal">' + (x.vervolgacties || '') + '</td></tr>'; }).join('')
    + '</tbody></table></div>';
  var opt = function (lijst, gekozen) { return lijst.map(function (o) { return '<option value="' + wrEsc(o[0]) + '"' + (o[0] === gekozen ? ' selected' : '') + '>' + wrEsc(o[1]) + '</option>'; }).join(''); };
  var balk = '<div class="wr-balk"><input type="search" aria-label="Zoek in gesprekken" placeholder="Zoek op relatie of tekst" value="' + wrEsc(GS.q) + '" oninput="gsZoek(this.value)">'
    + '<select aria-label="Type gesprek" onchange="gsFilter(\'type\',this.value)">' + opt([['', 'Alle typen']].concat(GS.types.map(function (t) { return [t, t]; })), GS.type) + '</select>'
    + '<select aria-label="Relatie" onchange="gsFilter(\'relatie\',this.value)">' + opt([['', 'Met en zonder relatie'], ['met', 'Met relatie'], ['zonder', 'Zonder relatie']], GS.relatie) + '</select></div>';
  var focus = document.activeElement && document.activeElement.type === 'search' ? document.activeElement.selectionStart : null;
  wrPagina('gesprekken', '<div class="wr-kop ck-kop"><div><h1 class="wr-titel">Gesprekken</h1><div class="wr-sub">Al je bezoekverslagen, telefoon- en onlinegesprekken, intern overleg en notities. Ook zonder relatie.</div></div>'
    + '<div class="ck-snel"><button type="button" class="btn ck-snel-knop" onclick="ckGesprek()">+ Gesprek vastleggen</button></div></div>'
    + balk + '<div class="gs-split">' + inhoud + '<aside class="wr-paneel gs-detail" aria-label="Gesprek">' + gsDetailHtml() + '</aside></div>');
  if (focus !== null) { var z = document.querySelector('.wr-balk input[type=search]'); if (z) { z.focus(); try { z.setSelectionRange(focus, focus); } catch (e) {} } }
}
