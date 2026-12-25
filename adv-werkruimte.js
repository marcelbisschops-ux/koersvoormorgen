// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// KVM-FUNC-WF-001 (GO Marcel 03-11-2026): kantoorwerkruimte in het adviseursportaal. Horizontale hoofdnavigatie
// (WF-B), dashboardblok in de volgorde aandacht → beoordelen → hierna (WF-M), kantoorbreed OHW-overleg (WF-G/H),
// KantoorCockpit met financiële koppeling (WF-J/T) en kennisbank (WF-I/S). Rechten, verkeerslichtregels, idempotentie
// en versiecontrole staan in de backend (worker/55, 56, 57); dit bestand toont en roept aan. Nieuwe schermen in je-vorm.
function wrBeginStaat() { return { modus: 'mijn', navDicht: {}, kfase: null, kdash: null, overleg: null, mijn: null, cockpit: null, koppeling: null, koppelingFout: null, kennis: null, pc: null, pcScen: {}, pcJaar: null, pcOpen: {}, pcHist: {}, pcImp: null, open: {}, filter: { eigenaar: '', persoon: '', fase: null, status: '', type: '', zoek: '', sort: 'status', van: '', tot: '' }, kfilter: { q: '', soort: '', type: '' }, melding: null, bezig: false, afronding: null, delen: null, nieuwKennis: false }; }
var WR = wrBeginStaat();
// ACCEPT-020 review F-1: bij uitloggen alle gecachte werkruimtegegevens wissen (geen gegevens van de vorige gebruiker).
function wrReset() { WR = wrBeginStaat(); if (typeof psReset === 'function') psReset(); if (typeof ckReset === 'function') ckReset(); if (typeof ldReset === 'function') ldReset(); if (typeof fcReset === 'function') fcReset(); }
var WR_STATUS = { groen: ['Op koers', 'wr-groen'], geel: ['Aandacht', 'wr-oranje'], rood: ['Blokkade', 'wr-rood'] };
var WR_SOORT = { actie: 'Actie', blokkade: 'Blokkade', info: 'Ontbrekende informatie' };
var WR_KSOORT = { werkinstructie: 'Werkinstructie', template: 'Model of template', clausule: 'Clausule', vraag: 'Vraag aan collega’s', lessons: 'Lessons learned', dd_inzicht: 'DD-inzicht', onderhandeling: 'Onderhandeling', notitie: 'Notitie', besluit: 'Besluit' };
var WR_DAGEN = ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag'];

function wrEsc(v) { return v === null || v === undefined ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function wrIdem() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2); }
function wrDatum(v) { if (!v) return ''; var d = typeof v === 'number' ? new Date(v) : new Date(String(v) + (String(v).length === 10 ? 'T00:00:00' : '')); return isNaN(d) ? '' : d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }); }
function wrEuro(n) { return n === null || n === undefined ? null : '€ ' + Number(n).toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }); }
function wrVandaagIso() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
// Nooit de technische code tonen: de begeleider accepteert de voorwaarden van het traject in het trajectscherm.
// Eén vertaling voor alle adviseursmodules (wrApi, bvApi, kaartmatch), zodat geen pad de ruwe code laat zien.
function wrVertaalFout(j) {
  j = j || {};
  if (j.error === 'voorwaarden_niet_geaccepteerd') j.error = 'Accepteer eerst de voorwaarden van dit traject: open het traject via Mijn trajecten; bovenaan staan de voorwaarden. Er is niets gewijzigd.';
  return j;
}
function wrApi(methode, pad, body) {
  var opts = { method: methode, headers: { 'x-gebruiker-token': G.token }, cache: 'no-store' };
  if (body) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  // Review 03-12 (MAJOR-2): een antwoord dat binnenkomt nadat de sessie is gewisseld (uitloggen, andere gebruiker) wordt
  // nooit aan de aanroeper doorgegeven. Zo kan geen enkele callback gegevens of meldingen van de vorige gebruiker tonen.
  var tok = G.token;
  return fetchMetTimeout(WORKER + pad, opts, 20000).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {};
      return { status: r.status, json: wrVertaalFout(j) }; }); })
    .catch(function () { return { status: 0, json: { error: 'Geen verbinding. Er is niets gewijzigd; probeer het opnieuw.' } }; })
    .then(function (x) { return tok === G.token ? x : new Promise(function () {}); }); // ook zonder token: nette foutmelding
}
function wrStatusLabel(s) { var x = WR_STATUS[s] || [s, 'wr-grijs']; return '<span class="wr-label ' + x[1] + '">' + wrEsc(x[0]) + '</span>'; }

// ── Navigatie (WF-B): vast bovenaan, dashboard = de bestaande startpagina met mandaten ──
// Herinrichting 03-12-2026 (ontwerpvoorstel, GO Marcel): twee werkruimtes op één account (Kantoor | Mijn werkruimte)
// met uitklapbare groepen. Alleen schermen die echt bestaan staan in het menu; er zijn geen lege knoppen.
var WR_MENU = {
  kantoor: [[null, [['kdash', 'Dashboard']]], ['Commercie', [['leads', 'Leads en cold calling'], ['relaties', 'Relaties en matching']]], ['Operatie', [['trajecten', 'Trajecten'], ['overleg', 'OHW-overleg']]],
    ['Financiën', [['cockpit', 'Pipeline en forecast'], ['facturen', 'Facturen']]], ['Kantoorbeheer', [['kantoor', 'Medewerkers, rechten en modules'], ['koppelingen', 'Koppelingen'], ['kennis', 'Kennisbank']]]],
  // ACCEPT-019 (adv-persoonlijk.js): persoonlijke onderdelen als eigen menu-items (p-<tab>).
  // ACCEPT-UX-0412 (04-12-2026): persoonlijke navigatie vanuit het dagelijkse werk; notities, script en landkaart ondersteunend,
  // kennisbank alleen in de kantoorwerkruimte.
  mijn: [[null, [['dashboard', 'Vandaag'], ['gesprekken', 'Gesprekken'], ['mijnleads', 'Mijn leads'], ['mijnrel', 'Relaties'], ['p-matches', 'Matching'], ['mtrajecten', 'Mijn trajecten'], ['analist', 'Toegewezen dossiers'], ['macties', 'Mijn acties en agenda'], ['p-opbrengst', 'Mijn opbrengst']]],
    ['Hulpmiddelen', [['p-kaart', 'Landkaart'], ['p-notities', 'Notities (privé)'], ['p-script', 'Gespreksscript']]]]
};
function wrModusVan(actief) { return actief === 'dashboard' || actief === 'mijnrel' || actief === 'mijnleads' || actief === 'gesprekken' || actief === 'mtrajecten' || actief === 'macties' || actief === 'analist' || /^p-/.test(actief) ? 'mijn' : 'kantoor'; }
function wrNav(actief) {
  var modus = WR.modus = wrModusVan(actief);
  var knop = function (i) { return '<button type="button" class="wr-nav-knop' + (i[0] === actief ? ' wr-nav-actief' : '') + '"' + (i[0] === actief ? ' aria-current="page"' : '') + ' onclick="wrToon(\'' + i[0] + '\')">' + i[1] + '</button>'; };
  // MAES-BRANDING-1211: kantoorlogo linksboven uit de bestaande huisstijlinstelling (geen vast logo in de code).
  var logo = typeof advLogoUrl === 'function' ? advLogoUrl() : '';
  var h = '<div class="wr-schil"><aside class="wr-nav" aria-label="Hoofdnavigatie">'
    + (logo ? '<div class="kvm-kantoorlogo kvm-kantoorlogo--wr"><img src="' + logo.replace(/&/g, '&amp;') + '" alt="Logo ' + esc((G.branding && G.branding.brand_naam) || G.bedrijf || '') + '"></div>' : '')
    + '<div class="wr-wissel" role="group" aria-label="Werkruimte"' + (G.alleenLeads ? ' style="display:none"' : '') + '>'
    + '<button type="button" class="wr-wissel-knop' + (modus === 'kantoor' ? ' wr-wissel-aan' : '') + '" aria-pressed="' + (modus === 'kantoor') + '" onclick="wrToon(\'kdash\')">Kantoor</button>'
    + '<button type="button" class="wr-wissel-knop' + (modus === 'mijn' ? ' wr-wissel-aan' : '') + '" aria-pressed="' + (modus === 'mijn') + '" onclick="wrToon(\'dashboard\')">Mijn werkruimte</button></div>';
  // KVM-055: het testcentrum staat alleen in het menu als er een testprogramma is toegewezen.
  if (typeof KVM_TC !== 'undefined') h += KVM_TC.menuHtml(actief === 'testcentrum');
  // KVM-041: wie alleen leads mag doen, ziet alleen dat onderdeel (de backend weigert al het andere).
  (G.alleenLeads ? [[null, [['mijnleads', 'Mijn leads'], ['macties', 'Mijn acties en agenda']]]] : WR_MENU[modus]).forEach(function (g) {
    if (!g[0]) { h += g[1].map(knop).join(''); return; }
    // Op een smal scherm zijn de groepen standaard ingeklapt (behalve die van het actieve scherm); wat je zelf open- of
    // dichtklapt blijft zo staan.
    var sleutel = modus + ':' + g[0], smal = window.innerWidth <= 640, keuze = WR.navDicht[sleutel];
    var open = g[1].some(function (i) { return i[0] === actief; }) || (keuze === undefined ? !smal : !keuze);
    h += '<details class="wr-groep"' + (open ? ' open' : '') + ' data-groep="' + wrEsc(sleutel) + '" ontoggle="WR.navDicht[this.getAttribute(\'data-groep\')]=!this.open"><summary class="wr-groep-kop">' + g[0] + '</summary>' + g[1].map(knop).join('') + '</details>';
  });
  return h + (logo ? '<div class="kvm-via kvm-via--wr">via Koers voor Morgen</div>' : '') + '</aside><div class="wr-inhoud">';
}
function wrNavSluit() { return '</div></div>'; }
// UX-11 (04-12): één kop op alle schermen van de werkruimte (was: twee verschillende koppen).
function wrHdr() {
  return '<div class="hdr"><div class="hdr-brand">' + (typeof advHdrMerk === 'function' ? advHdrMerk() : '<div class="hdr-dot"></div>' + BRAND.platform + ' ' + BRAND.suffix) + '</div><div class="hdr-right">'
    + '<span class="hdr-user">Ingelogd als <span class="hdr-name">' + wrEsc(G.naam) + '</span>' + (G.bedrijf ? ' &middot; ' + wrEsc(G.bedrijf) : '') + '</span>'
    + '<button class="btn-outline" onclick="renderAdvHandleiding()">&#128214; Handleiding</button>'
    + '<a class="btn-outline" href="/platform/beveiliging-en-gegevens" target="_blank" rel="noopener" style="text-decoration:none">&#128274; Beveiliging &amp; continuïteit</a>'
    + (typeof legMijDitUitAdv === 'function' ? '<button class="btn-outline" data-leg-uit="dashboard" onclick="legMijDitUitAdv(\'traject\')" title="Uitleg bij dit scherm in de handleiding">&#10067; Leg mij dit uit</button>' : '')
    + (!G.alleenLeads && typeof renderHuisstijlModal === 'function' ? '<button class="btn-outline" onclick="renderHuisstijlModal()">&#127912; Huisstijl</button>' : '')
    + (!G.isTester && !G.alleenLeads && typeof renderKostenModal === 'function' ? '<button class="btn-outline" onclick="renderKostenModal()">&#128176; Kosten</button>' : '')
    + '<button class="btn-outline" onclick="doLogout()">Uitloggen</button></div></div>';
}
function wrToon(v) {
  // UX-11: een melding hoort bij het scherm waarop hij ontstond en verdwijnt bij navigatie (ook in Mijn werkruimte en de cockpit).
  WR.melding = null; if (typeof PS !== 'undefined' && PS) PS.melding = null; if (typeof CK !== 'undefined' && CK) { CK.melding = null; CK.actie = false; CK.voorinvul = null; }
  if (v === 'leads' || v === 'mijnleads') { ldToon(v === 'mijnleads'); return; }
  if (v === 'facturen') { fcToon(); return; } // P1-BILL-1, adv-facturen.js
  if (v === 'dashboard') { renderDashboard('vandaag'); return; }
  if (v === 'trajecten') { renderDashboard('trajecten'); return; }
  if (v === 'mtrajecten') { renderDashboard('mtrajecten'); return; }
  if (v === 'macties' && typeof ckTekenActies === 'function') { VIEW = 'wr-macties'; ckTekenActies(); ckLaadActies(); return; }
  if (v === 'gesprekken' && typeof gsToon === 'function') { gsToon(); return; }
  if (/^p-/.test(v) && typeof psToon === 'function') { psToon(v.slice(2)); return; }
  if (v === 'analist' && typeof anToon === 'function') { anToon(); return; } // V104, adv-analist.js
  VIEW = 'wr-' + v;
  if (v === 'overleg') { wrTekenOverleg(); wrLaadOverleg(); }
  else if (v === 'cockpit') { wrTekenCockpit(); wrLaadCockpit(); }
  else if (v === 'kennis') { wrTekenKennis(); wrLaadKennis(); wrLaadOverleg(true); }
  else if (v === 'relaties' || v === 'mijnrel') {
    // A20-REL: één centraal relatiebestand per kantoor, vanuit de kantoorcockpit (alle relaties) en vanuit de persoonlijke
    // cockpit (standaard gefilterd op relaties waarvoor jij verantwoordelijk bent).
    var modus = v === 'mijnrel' ? 'mijn' : 'kantoor';
    if (!WR.rel || WR.rel.modus !== modus) WR.rel = { org: null, modus: modus, toew: modus === 'mijn' ? 'mij' : '', status: '', tab: modus === 'mijn' ? 'relaties' : 'kansen' };
    VIEW = 'wr-relaties'; wrTekenRelaties(); wrLaadRelaties();
  }
  else if (v === 'kantoor') { wrTekenKantoor(); wrLaadKantoor(); }
  else if (v === 'kdash') { wrTekenKdash(); wrLaadKdash(); }
  else if (v === 'koppelingen') { wrTekenKoppelingen(); wrLaadKoppelingen(); }
}
function wrPagina(actief, inhoud) {
  render(wrHdr() + wrNav(actief) + '<div class="main wr-main"><div id="wr-melding-plek" role="status">' + (WR.melding ? '<div class="wr-melding ' + (WR.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '">' + wrEsc(WR.melding.tekst) + '</div>' : '') + '</div>' + inhoud + '</div>' + wrNavSluit());
}
function wrMeld(soort, tekst) { WR.melding = { soort: soort, tekst: tekst }; }

// De startpagina "Vandaag" staat sinds ACCEPT-UX-0412 in adv-cockpit.js (ckPaginaHtml/ckLaad).
function wrOverlegTekst(o) {
  var c = (o && o.cfg) || {};
  if (o && o.volgend_overleg) return new Date(o.volgend_overleg).toLocaleString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return (c.frequentie || 'wekelijks') + ' op ' + (WR_DAGEN[c.dag] || 'donderdag') + ' om ' + (c.tijd || '10:00');
}
function wrOpenMandaat(id) {
  var t = (G.trajecten || []).filter(function (x) { return String(x.id).toUpperCase() === String(id).toUpperCase(); })[0];
  if (t) { openTraject(t.id); return; }
  wrNaarOverleg(id); // mandaat van een collega: in het overleg staat alles wat je mag zien
}
// Review 03-12: fase- en persoonfilter loslaten, anders valt het aangeklikte mandaat buiten beeld.
function wrNaarOverleg(id) {
  var u = String(id).toUpperCase();
  WR.open = {}; WR.open[u] = true; if (WR.filter) { WR.filter.fase = null; WR.filter.persoon = ''; }
  // Het geopende mandaat staat op Operationeel en Financieel; een ingeklapte adviseursgroep gaat open.
  if (WR.ohwTab !== 'financieel') WR.ohwTab = 'operationeel'; WR.ohwDicht = {};
  wrToon('overleg');
  wrScrollNaarOpen(u, 0);
}
// Het overleg laadt asynchroon; zodra de mandaatkaart er staat, scrollen we ernaartoe (maximaal enkele seconden).
function wrScrollNaarOpen(u, n) {
  var r = document.querySelector('[data-open-id="' + u.replace(/"/g, '') + '"]') || document.querySelector('.wr-ohw-open');
  if (r && VIEW === 'wr-overleg') { r.scrollIntoView({ block: 'start' }); return; }
  if (n < 20 && VIEW === 'wr-overleg') setTimeout(function () { wrScrollNaarOpen(u, n + 1); }, 250);
}

// ── OHW-overleg (WF-G/H) ──
function wrLaadOverleg(stil) {
  var tok = G.token;
  wrApi('GET', '/mna/werkruimte/overleg').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) WR.overleg = r.json; else WR.overleg = { fout: r.json.error || ('Overleg kon niet worden geladen (HTTP ' + r.status + ').') };
    if (!stil && VIEW === 'wr-overleg') wrTekenOverleg();
    if (stil && VIEW === 'wr-kennis') wrTekenKennis();
  });
}
function wrTekenOverleg() {
  var o = WR.overleg, h = '<div class="wr-kop"><h1 class="wr-titel">OHW-overleg</h1>';
  if (!o) { wrPagina('overleg', h + '</div><div class="wr-leeg">Laden…</div>'); return; }
  if (o.fout) { wrPagina('overleg', h + '</div><div class="wr-melding wr-rood-bg">' + wrEsc(o.fout) + '</div>'); return; }
  var c = o.cfg || {};
  h += '<div class="wr-sub">Onderhanden opdrachten (pipeline) per mandaat. Dit is iets anders dan onderhanden werk als balanspost van een onderneming; dat staat bij Financieel en in de Equity Bridge van een traject.</div>';
  h += '<div class="wr-balk"><button type="button" class="btn" onclick="nieuwTraject()">+ Nieuwe opdracht</button></div>';
  h += '<div class="wr-sub">Laatste overleg: ' + (c.laatste_overleg ? wrEsc(wrDatum(c.laatste_overleg)) : 'nog niet gehouden') + ' · volgend overleg: ' + wrEsc(wrOverlegTekst(o)) + ' (' + wrEsc(c.frequentie) + ')</div></div>';
  h += '<div class="wr-balk">'
    + '<label>Partner of adviseur <select onchange="WR.filter.persoon=this.value;wrTekenOverleg()"><option value="">Heel het kantoor</option>' + wrOhwPersonen(o.mandaten || []).map(function (n) { return '<option value="' + wrEsc(n) + '"' + (WR.filter.persoon === n ? ' selected' : '') + '>' + wrEsc(n) + '</option>'; }).join('') + '</select></label>'
    + '<label>Actie-eigenaar <select onchange="WR.filter.eigenaar=this.value;wrTekenOverleg()"><option value="">Iedereen</option>' + (o.gebruikers || []).map(function (g) { return '<option value="' + wrEsc(g.id) + '"' + (WR.filter.eigenaar === g.id ? ' selected' : '') + '>' + wrEsc(g.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Status <select onchange="WR.filter.status=this.value;wrTekenOverleg()"><option value="">Alle</option>' + ['rood', 'geel', 'groen'].map(function (s) { return '<option value="' + s + '"' + (WR.filter.status === s ? ' selected' : '') + '>' + WR_STATUS[s][0] + '</option>'; }).join('') + '</select></label>'
    + '<label>Type <select onchange="WR.filter.type=this.value;wrTekenOverleg()"><option value="">Alle</option>' + ['verkoop', 'aankoop', 'fusie', 'samenwerking'].map(function (s) { return '<option value="' + s + '"' + (WR.filter.type === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>'
    + '<label>Zoek <input type="search" value="' + wrEsc(WR.filter.zoek) + '" placeholder="Dossier of bespreekpunt" onchange="WR.filter.zoek=this.value;wrTekenOverleg()"></label>'
    + '<label>Sorteer <select onchange="WR.filter.sort=this.value;wrTekenOverleg()">' + [['status', 'Status (rood eerst)'], ['oud', 'Laatste bespreekpunt: oudste eerst'], ['recent', 'Laatste bespreekpunt: nieuwste eerst'], ['closing', 'Verwachte closing'], ['naam', 'Alfabetisch']].map(function (o) { return '<option value="' + o[0] + '"' + (WR.filter.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'
    + '<label>Closing vanaf <input type="month" value="' + wrEsc(WR.filter.van) + '" onchange="WR.filter.van=this.value;wrTekenOverleg()"></label>'
    + '<label>t/m <input type="month" value="' + wrEsc(WR.filter.tot) + '" onchange="WR.filter.tot=this.value;wrTekenOverleg()"></label>'
    + '<span class="wr-spacer"></span><button type="button" class="btn-outline" onclick="wrInstellingen()">Overleg instellen</button><button type="button" class="btn" onclick="wrAfronden(this)">Overleg afronden</button></div>';
  if (WR.instellen) h += wrInstellingenHtml(c);
  if (WR.afronding) h += '<div class="wr-paneel"><h2 class="wr-h">Overleg afgerond op ' + wrEsc(wrDatum(WR.afronding.afgerond_op)) + '</h2>' + (WR.afronding.per_eigenaar.length ? WR.afronding.per_eigenaar.map(function (p) { return '<div class="wr-regel"><b>' + wrEsc(p.naam) + '</b><ul>' + p.acties.map(function (a) { return '<li>' + wrEsc(a.titel) + ' <span class="wr-sub">(' + wrEsc(a.mandaat) + (a.deadline ? ', ' + wrEsc(wrDatum(a.deadline)) : '') + ')</span></li>'; }).join('') + '</ul></div>'; }).join('') : '<div class="wr-leeg">Geen nieuwe acties in dit overleg.</div>') + '<div class="wr-sub">Iedereen ziet de eigen acties op het dashboard.</div></div>';
  var lijst = (o.mandaten || []).filter(function (x) {
    var z = (WR.filter.zoek || '').toLowerCase(), cl = wrMoment(x);
    return (!WR.filter.status || x.status === WR.filter.status) && (!WR.filter.type || x.type === WR.filter.type)
      && (!WR.filter.eigenaar || x.acties.some(function (a) { return a.status === 'open' && a.eigenaar_id === WR.filter.eigenaar; }))
      && (!z || (x.naam || '').toLowerCase().indexOf(z) >= 0 || (x.opdrachtgever || '').toLowerCase().indexOf(z) >= 0 || (x.notities || []).some(function (n) { return (n.tekst || '').toLowerCase().indexOf(z) >= 0; }))
      && (!WR.filter.persoon || x.verantwoordelijke === WR.filter.persoon || x.adviseur === WR.filter.persoon)
      && (!WR.filter.van || (cl && cl >= WR.filter.van)) && (!WR.filter.tot || (cl && cl <= WR.filter.tot));
  }).sort(wrOverlegSort);
  // ACCEPT-016 heropend (03-12): pipeline per fase en verwachting per maand bovenaan; een klik op een fase filtert de lijst.
  var fg = wrFaseGrafiek(lijst, WR.filter.fase, 'wrOhwFaseKies', 'Pipeline per fase');
  if (WR.filter.fase !== null && !fg.fasen[WR.filter.fase]) WR.filter.fase = null;
  var tabel = WR.filter.fase === null ? lijst : lijst.filter(function (x) { return fg.fasen[WR.filter.fase].ids.indexOf(x.id) >= 0; });
  // A16-OVL (acceptatie 04-12): per adviseur waar iedereen mee bezig is, direct bij te werken (nu tabblad Operationeel).
  // 09-12-2026 (UX-8, MASTER ACCEPT-UX-0412): tabbladen operationeel, financieel, prognose en historie. Filters gelden voor
  // alle tabbladen; standaard operationeel. Zelfde gegevens en berekeningen als voorheen, alleen verdeeld over tabbladen.
  var ot = ['operationeel', 'financieel', 'prognose', 'historie'].indexOf(WR.ohwTab) >= 0 ? WR.ohwTab : 'operationeel';
  h += '<div class="kd-tabs" role="tablist" aria-label="Onderdelen van het OHW-overleg">' + [['operationeel', 'Operationeel (' + tabel.length + ')'], ['financieel', 'Financieel'], ['prognose', 'Prognose'], ['historie', 'Historie']].map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (t[0] === ot ? ' kd-actief' : '') + '" data-ohw-tab="' + t[0] + '" aria-selected="' + (t[0] === ot) + '" onclick="WR.ohwTab=this.dataset.ohwTab;wrTekenOverleg()">' + t[1] + '</button>'; }).join('') + '</div>';
  if (WR.filter.fase !== null && ot !== 'prognose') h += '<div class="wr-sub">Gefilterd op één fase. <button type="button" class="wr-link" onclick="WR.filter.fase=null;wrTekenOverleg()">Alle fasen tonen</button></div>';
  if (ot === 'operationeel') h += wrOhwPerAdviseurHtml(tabel);
  else if (ot === 'prognose') h += '<h2 class="wr-h">Prognose</h2><div class="wr-grid2">' + wrMaandGrafiekHtml(lijst) + fg.html + (WR.filter.fase !== null ? '<div class="wr-sub">Gefilterd op deze fase. Klik nogmaals om alle fasen te tonen.</div>' : '') + '</section></div>';
  else if (ot === 'historie') h += wrOhwHistorieHtml(tabel, c);
  else {
    h += '<h2 class="wr-h">Financieel overzicht</h2>' + wrTotalenHtml(lijst);
    h += '<h2 class="wr-h">Alle opdrachten met financiële details</h2>';
    if (!tabel.length) h += '<div class="wr-leeg">Geen mandaten binnen dit filter.</div>';
    else h += wrOhwTabelHtml(tabel);
    h += '<h2 class="wr-h">Honoraria koopmandaten</h2><div id="wr-km-hon"><div class="wr-sub">Laden…</div></div>';
  }
  wrPagina('overleg', h);
  // Een geopend honorariapaneel blijft open als het overleg opnieuw wordt getekend (bijv. na een actie of verwachting).
  Object.keys(WR.honOpen || {}).forEach(function (tid) { if (ge('wr-hon-' + tid)) wrHonLaad(tid); });
  if (ot === 'financieel') wrKmHonLaad();
}
// Historie (UX-8): bespreekpunten, besluiten en afgeronde acties van de opdrachten in het filter, nieuwste eerst.
function wrOhwHistorieHtml(lijst, c) {
  var r = [];
  lijst.forEach(function (x) {
    (x.notities || []).forEach(function (n) { r.push({ t: n.datum || (n.op ? new Date(n.op).toISOString().slice(0, 10) : ''), soort: 'Bespreekpunt', tekst: n.tekst, door: n.door, x: x }); });
    (x.besluiten || []).forEach(function (b) { r.push({ t: b.op ? new Date(b.op).toISOString().slice(0, 10) : '', soort: 'Besluit', tekst: b.tekst, door: b.door, x: x }); });
    (x.acties || []).filter(function (a) { return a.status && a.status !== 'open'; }).forEach(function (a) { r.push({ t: a.afgerond_op ? new Date(a.afgerond_op).toISOString().slice(0, 10) : '', soort: 'Actie afgerond', tekst: a.titel, door: a.afgerond_door || a.eigenaar_naam, x: x }); });
  });
  r.sort(function (a, b) { return String(b.t).localeCompare(String(a.t)); });
  var h = '<h2 class="wr-h">Historie</h2><div class="wr-sub">Laatste overleg: ' + (c.laatste_overleg ? wrEsc(wrDatum(c.laatste_overleg)) : 'nog niet gehouden') + '. Bespreekpunten, besluiten en afgeronde acties van de opdrachten in dit filter, nieuwste eerst.</div>';
  if (!r.length) return h + '<div class="wr-leeg">Nog geen historie binnen dit filter.</div>';
  return h + '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="ohw-historie"><thead><tr><th>Datum</th><th>Opdracht</th><th>Soort</th><th>Omschrijving</th><th>Door</th></tr></thead><tbody>'
    + r.map(function (e) { return '<tr><td data-kop="Datum">' + (e.t ? wrEsc(wrDatum(e.t)) : 'onbekend') + '</td><td data-kop="Opdracht">' + wrEsc(e.x.naam || '') + '</td><td data-kop="Soort">' + e.soort + '</td><td data-kop="Omschrijving">' + wrEsc(e.tekst || '') + '</td><td data-kop="Door">' + wrEsc(e.door || '') + '</td></tr>'; }).join('')
    + '</tbody></table></div>';
}
// KVM-008 dekking aankoop (20-11-2026): honoraria per koopmandaat (zoekopdracht vóór er een target is), met hetzelfde
// paneel als bij trajecten. De server bepaalt welke koopmandaten je mag zien (eigen, of van je kantoor als eigenaar).
function wrKmHonLaad() {
  wrApi('GET', '/mna/honorarium/mandaten').then(function (r) {
    var el = ge('wr-km-hon'); if (!el) return;
    if (r.status !== 200) { el.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(r.json.error || ('Koopmandaten konden niet worden geladen (HTTP ' + r.status + ').')) + '</div>'; return; }
    var l = r.json.koopmandaten || [];
    if (!l.length) { el.innerHTML = '<div class="wr-leeg">Geen koopmandaten.</div>'; return; }
    el.innerHTML = l.map(function (m) {
      var id = wrEsc(m.id);
      return '<div class="wr-paneel wr-km"><div class="wr-regel"><b>' + wrEsc(m.naam || 'Koopmandaat') + '</b> <span class="wr-sub">' + wrEsc(m.status) + '</span></div>'
        + '<div id="wr-hon-' + id + '"><button type="button" class="wr-link" onclick="wrHonLaad(\'' + id + '\')">Honoraria tonen (vergoedingen, introducties, facturen en betalingen)</button></div></div>';
    }).join('');
  });
}
// ── A16-OVL: per adviseur (uitklapbaar), compact en direct bewerkbaar binnen de bestaande rechten ──
// Opdrachten zonder (actieve) verantwoordelijke staan in een eigen groep. Closingkans en verwachte closing gaan via de
// bestaande verwachting (/mna/werkruimte/fee), de uitvalkans via de partnercockpit (alleen met financiële rechten) en de
// deadline via de bestaande actie; telkens met compare-and-swap, zodat een gelijktijdige wijziging niet verloren gaat.
function wrOhwVolgendeActie(x) {
  var open = (x.acties || []).filter(function (a) { return a.status === 'open'; });
  open.sort(function (a, b) { return (a.deadline || '9999') < (b.deadline || '9999') ? -1 : (a.deadline || '9999') > (b.deadline || '9999') ? 1 : 0; });
  return open[0] || null;
}
function wrOhwAandacht(x) {
  if (x.handmatig && x.handmatig.reden) return x.handmatig.reden;
  var r = ((x.voorstel && x.voorstel.redenen) || []).filter(function (y) { return y.niveau !== 'groen'; })[0];
  return r ? r.tekst : '';
}
function wrOhwPerAdviseurHtml(l) {
  var groepen = {}, volgorde = [];
  l.forEach(function (x) { var k = x.verantwoordelijke_id || ''; if (!groepen[k]) { groepen[k] = { naam: x.verantwoordelijke_id ? (x.verantwoordelijke || 'onbekend') : 'Niet toegewezen', lijst: [] }; volgorde.push(k); } groepen[k].lijst.push(x); });
  volgorde.sort(function (a, b) { return a === '' ? 1 : b === '' ? -1 : groepen[a].naam.localeCompare(groepen[b].naam, 'nl'); });
  var h = '<h2 class="wr-h">Per adviseur</h2>';
  if (!volgorde.length) return h + '<div class="wr-leeg">Geen opdrachten binnen dit filter.</div>';
  var onb = '<span class="wr-sub">onbekend</span>';
  return h + volgorde.map(function (k) {
    var g = groepen[k], rood = g.lijst.filter(function (x) { return x.status === 'rood'; }).length, geel = g.lijst.filter(function (x) { return x.status === 'geel'; }).length;
    var kop = '<summary><b>' + wrEsc(g.naam) + '</b> <span class="wr-sub">' + g.lijst.length + ' opdracht' + (g.lijst.length === 1 ? '' : 'en') + '</span>'
      + (rood ? ' <span class="wr-label wr-rood">' + rood + ' blokkade' + (rood === 1 ? '' : 's') + '</span>' : '') + (geel ? ' <span class="wr-label wr-oranje">' + geel + ' aandacht</span>' : '') + '</summary>';
    var rijen = g.lijst.map(function (x) {
      var id = wrEsc(x.id), fz = wrFaseVan(x), a = wrAfspraak(x), act = wrOhwVolgendeActie(x), aand = wrOhwAandacht(x), fin = x.fee && ('uitval_pct' in x.fee);
      var kans = a.kans_pct === null || a.kans_pct === undefined ? '' : a.kans_pct;
      return '<tr class="wr-rand-' + wrEsc(x.status) + '">'
        + '<td data-kop="Opdracht"><button type="button" class="wr-mandaat-naam" data-id="' + id + '" aria-expanded="' + !!WR.open[x.id] + '" onclick="WR.open[this.dataset.id]=!WR.open[this.dataset.id];wrTekenOverleg();var r=document.querySelector(\'.wr-ohw-kort [data-open-id=&quot;\'+this.dataset.id+\'&quot;]\');if(r)r.scrollIntoView({block:\'start\'})">' + wrEsc(x.naam) + '</button> ' + wrStatusLabel(x.status) + '</td>'
        + '<td data-kop="Fase · voortgang">' + (fz ? wrEsc(fz.nr + '. ' + fz.titel) + '<div class="wr-voortgang" role="progressbar" aria-valuemin="0" aria-valuemax="14" aria-valuenow="' + fz.nr + '" aria-label="Fase ' + fz.nr + ' van 14"><span style="width:' + Math.round(fz.nr / 14 * 100) + '%"></span></div>' : onb) + '</td>'
        + '<td data-kop="Aandachtspunt">' + (aand ? wrEsc(aand) : '<span class="wr-sub">geen</span>') + '</td>'
        + '<td data-kop="Volgende actie · verantwoordelijke">' + (act ? wrEsc(act.titel) + '<div class="wr-sub">' + wrEsc(act.eigenaar_naam || '') + '</div>' : '<span class="wr-sub">geen open actie</span>') + '</td>'
        + '<td data-kop="Deadline">' + (act ? '<input type="date" aria-label="Deadline van ' + wrEsc(act.titel) + '" value="' + wrEsc(act.deadline || '') + '" data-aid="' + wrEsc(act.id) + '" data-rev="' + act.rev + '" onchange="wrActieWijzig(this.dataset.aid,Number(this.dataset.rev),{deadline:this.value||null},this)">' : '–') + '</td>'
        + '<td data-kop="Closingkans (%)"><input type="number" min="0" max="100" step="1" inputmode="numeric" class="wr-smal" aria-label="Closingkans van ' + wrEsc(x.naam) + '" value="' + wrEsc(kans) + '" data-id="' + id + '" onchange="wrOhwFeeVeld(this,\'kans_pct\')"></td>'
        + '<td data-kop="Verwachte closing"><input type="month" aria-label="Verwachte closing van ' + wrEsc(x.naam) + '" value="' + wrEsc(a.verwacht_closing || '') + '" data-id="' + id + '" onchange="wrOhwFeeVeld(this,\'verwacht_closing\')"></td>'
        + '<td data-kop="Uitvalkans (%)">' + (fin ? '<input type="number" min="0" max="100" step="1" inputmode="numeric" class="wr-smal" aria-label="Uitvalkans van ' + wrEsc(x.naam) + '" value="' + wrEsc(x.fee.uitval_pct === null || x.fee.uitval_pct === undefined ? '' : x.fee.uitval_pct) + '" data-id="' + id + '" data-rev="' + (x.fee.uitval_rev || 0) + '" onchange="wrOhwUitval(this)">' : '<span class="wr-sub">alleen kantooreigenaar</span>') + '</td>'
        + '</tr>'
        // P1 dagelijks werk (10/11-12-2026): sinds de tabbladen (UX-8) stond het geopende mandaat alleen op Financieel, dus
        // een klik op de naam (of Naar het overleg vanuit Vandaag, kantoordashboard of relaties) toonde hier niets.
        // Nu staat dezelfde mandaatkaart direct onder de regel.
        + (WR.open[x.id] ? '<tr class="wr-ohw-open" data-open-id="' + id + '"><td colspan="8"><article class="wr-mandaat wr-rand-' + wrEsc(x.status) + '">' + wrMandaatKern(x) + wrMandaatDetail(x) + '</article></td></tr>' : '');
    }).join('');
    return '<details class="wr-ohw-adv"' + (WR.ohwDicht && WR.ohwDicht[k] ? '' : ' open') + ' data-k="' + wrEsc(k) + '" ontoggle="WR.ohwDicht=WR.ohwDicht||{};WR.ohwDicht[this.dataset.k]=!this.open">' + kop
      + '<div class="wr-tabel-wrap"><table class="wr-tabel wr-ohw-kort"><thead><tr><th>Opdracht</th><th>Fase · voortgang</th><th>Aandachtspunt</th><th>Volgende actie · verantwoordelijke</th><th>Deadline</th><th>Closingkans (%)</th><th>Verwachte closing</th><th>Uitvalkans (%)</th></tr></thead><tbody>' + rijen + '</tbody></table></div></details>';
  }).join('');
}
function wrOhwFeeVeld(el, veld) {
  if (WR.bezig) return;
  var x = ((WR.overleg && WR.overleg.mandaten) || []).filter(function (y) { return y.id === el.dataset.id; })[0]; if (!x) return;
  var a = wrAfspraak(x), v = el.value;
  if (veld === 'kans_pct' && v !== '' && !(/^\d+$/.test(v) && Number(v) <= 100)) { wrMeld('fout', 'Closingkans: een heel getal van 0 tot en met 100.'); wrTekenOverleg(); return; }
  var b = { traject_id: x.id, rev: a.rev || 0, verwacht_closing: a.verwacht_closing || null, transactiewaarde: a.transactiewaarde === null || a.transactiewaarde === undefined ? null : Number(a.transactiewaarde), kans_pct: a.kans_pct === null || a.kans_pct === undefined ? null : Number(a.kans_pct) };
  if (a.toelichting) b.toelichting = a.toelichting;
  b[veld] = v === '' ? null : (veld === 'kans_pct' ? Number(v) : v);
  WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/werkruimte/fee', b).then(function (r) { wrNa(r, veld === 'kans_pct' ? 'Closingkans opgeslagen.' : 'Verwachte closing opgeslagen.'); });
}
function wrOhwUitval(el) {
  if (WR.bezig) return;
  var v = el.value;
  if (v !== '' && !(/^\d+$/.test(v) && Number(v) <= 100)) { wrMeld('fout', 'Uitvalkans: een heel getal van 0 tot en met 100.'); wrTekenOverleg(); return; }
  WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/partnercockpit/opdracht', { traject_id: el.dataset.id, uitval_pct: v === '' ? null : Number(v), rev: Number(el.dataset.rev) }).then(function (r) { wrNa(r, 'Uitvalkans opgeslagen.'); });
}
function wrOhwFaseKies(nr) { WR.filter.fase = WR.filter.fase === nr ? null : nr; wrTekenOverleg(); }
function wrOhwPersonen(l) { var n = {}; l.forEach(function (x) { if (x.verantwoordelijke) n[x.verantwoordelijke] = 1; if (x.adviseur) n[x.adviseur] = 1; }); return Object.keys(n).sort(function (a, b) { return a.localeCompare(b, 'nl'); }); }
// ACCEPT-016 heropend (03-12): het OHW-overzicht volgens de oorspronkelijke OHW-lijst. Eén regel per opdracht, klap open
// voor bespreekpunten, overleghistorie, afspraken en acties. Alle bedragen komen uit Honoraria (één rekenkern, worker/69);
// wat niet is vastgelegd staat er als onbekend, niets wordt geschat.
var WR_OHW_KOP = ['Opdracht · opdrachtgever', 'Koop/verkoop', 'Partner · adviseur', 'Fase · voortgang', 'Transactie\u00ADwaarde', 'Honorarium', 'Verwacht totaal', 'Closing- / uitvalkans', 'Closing', 'Gewogen', 'Gefactureerd · ontvangen', 'Laatste bespreekpunt'];
function wrOhwHonorarium(x) {
  var v = x.fee && x.fee.verwacht, ps = v && v.per_soort, w = v && v.werkelijk, r = [];
  if (ps) { [['aanvang', 'Start'], ['introductie', 'Introductie'], ['retainer', 'Retainer'], ['succesfee', 'Succes']].forEach(function (k) { if (ps[k[0]]) r.push(k[1] + ' ' + wrEuro(ps[k[0]])); }); }
  if (w && Number(w.voorschot)) r.push('Voorschot ontv. ' + wrEuro(w.voorschot));
  if (r.length) return r.map(function (t) { return '<span class="wr-nw">' + wrEsc(t) + '</span>'; }).join('<br>');
  return '<span class="wr-sub">' + (v && v.bedrag !== null && v.bedrag !== undefined ? 'geen vergoedingen' : 'onbekend') + '</span>';
}
// Closingkans (verwachting in het OHW-overleg) en uitvalkans (eigen gegeven per opdracht, KVM-036 Pipeline en forecast)
// zijn twee afzonderlijke gegevens; de uitvalkans wordt nooit afgeleid uit de closingkans.
function wrOhwKans(x) {
  var v = x.fee && x.fee.verwacht, k = wrAfspraak(x).kans_pct, u = x.fee && x.fee.uitval_pct;
  if (v && v.closing === 'geregistreerd') return 'closing geregistreerd';
  var pct = function (p) { return p === null || p === undefined || p === '' ? 'onbekend' : Number(p) + '%'; };
  // Uitvalkans is kantoorfinancieel: zonder die rechten stuurt de backend het veld niet mee (niet zichtbaar, niet onbekend).
  var uit = x.fee && ('uitval_pct' in x.fee) ? 'uitval ' + pct(u) : 'uitval: alleen met financieel recht';
  return wrEsc('closing ' + pct(k)) + '<div class="wr-sub">' + wrEsc(uit) + '</div>';
}
function wrOhwRij(x) {
  var id = wrEsc(x.id), uit = !!WR.open[x.id], f = wrFaseVan(x), a = wrAfspraak(x), v = x.fee && x.fee.verwacht, w = v && v.werkelijk;
  var tw = a.transactiewaarde === null || a.transactiewaarde === undefined ? null : Number(a.transactiewaarde);
  var b = wrVerwachtBedrag(x), g = wrGewogen(x), n0 = (x.notities || [])[0];
  var onb = '<span class="wr-sub">onbekend</span>', inTraj = (G.trajecten || []).some(function (y) { return String(y.id).toUpperCase() === x.id; });
  var cel = [
    '<button type="button" class="wr-mandaat-naam" aria-expanded="' + uit + '" data-id="' + id + '" onclick="WR.open[this.getAttribute(\'data-id\')]=!WR.open[this.getAttribute(\'data-id\')];wrTekenOverleg()">' + wrEsc(x.naam) + '</button> ' + wrStatusLabel(x.status)
      + '<div class="wr-sub">' + wrEsc(x.opdrachtgever || 'opdrachtgever onbekend') + '</div>' + (inTraj ? '<button type="button" class="wr-link" data-id="' + id + '" onclick="openTraject(this.getAttribute(\'data-id\'))">Open dossier</button>' : ''),
    wrEsc(x.type === 'aankoop' ? 'Koop' : x.type === 'verkoop' ? 'Verkoop' : x.type),
    wrEsc(x.verantwoordelijke || 'onbekend') + '<div class="wr-sub">' + wrEsc(x.adviseur || '–') + '</div>',
    f ? wrEsc(f.nr + '. ' + f.titel) + '<div class="wr-voortgang" role="progressbar" aria-valuemin="0" aria-valuemax="14" aria-valuenow="' + f.nr + '" aria-label="Fase ' + f.nr + ' van 14"><span style="width:' + Math.round(f.nr / 14 * 100) + '%"></span></div><div class="wr-sub">fase ' + f.nr + ' van 14</div>' : onb,
    tw === null ? onb : '<span class="wr-nw">' + wrEsc(wrEuro(tw)) + '</span>',
    wrOhwHonorarium(x),
    b === null ? onb : '<span class="wr-nw">' + wrEsc(wrEuro(b)) + '</span>',
    wrOhwKans(x),
    wrMoment(x) ? wrEsc(wrMoment(x)) : onb,
    g === null ? onb : '<span class="wr-nw">' + wrEsc(wrEuro(g)) + '</span>',
    w ? '<span class="wr-nw">' + wrEsc(wrEuro(w.gefactureerd)) + '</span>' + '<div class="wr-sub">ontvangen ' + wrEsc(wrEuro(w.ontvangen)) + '</div>' : onb,
    n0 ? '<b>' + wrEsc(wrDatum(n0.datum)) + '</b> ' + wrEsc(String(n0.tekst || '').slice(0, 100)) : '<span class="wr-sub">nog geen</span>'
  ];
  var h = '<tr class="wr-ohw-rij wr-rand-' + wrEsc(x.status) + '">' + cel.map(function (c, i) { return '<td data-kop="' + wrEsc(WR_OHW_KOP[i]) + '">' + c + '</td>'; }).join('') + '</tr>';
  if (uit) h += '<tr class="wr-ohw-open" data-open-id="' + id + '"><td colspan="' + WR_OHW_KOP.length + '"><article class="wr-mandaat wr-rand-' + wrEsc(x.status) + '">' + wrMandaatKern(x) + wrMandaatDetail(x) + '</article></td></tr>';
  return h;
}
function wrOhwTabelHtml(l) {
  return '<div class="wr-tabel-wrap wr-ohw-wrap"><table class="wr-tabel wr-ohw"><thead><tr>' + WR_OHW_KOP.map(function (k) { return '<th scope="col">' + wrEsc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + l.map(wrOhwRij).join('') + '</tbody></table></div>';
}
// Samenvatting per mandaat (status, open actie, sinds vorig overleg, fee); ook bovenaan de opengeklapte OHW-regel.
function wrMandaatKern(x) {
  var open = x.acties.filter(function (a) { return a.status === 'open'; }), eerste = open[0];
  var t = (G.trajecten || []).filter(function (y) { return String(y.id).toUpperCase() === x.id; })[0];
  var fase = t && t.journey ? 'Fase ' + t.journey.fase + ' van 14 · ' + t.journey.titel : '';
  var r0 = (x.voorstel.redenen || [])[0] || {};
  return '<div class="wr-mandaat-grid"><div><div class="wr-sub">Opdrachtgever · adviseur</div>' + wrEsc(x.opdrachtgever || '–') + ' · ' + wrEsc(x.adviseur || '–') + (fase ? '<div class="wr-sub">' + wrEsc(fase) + '</div>' : '') + '</div>'
    + '<div><div class="wr-sub">Waarom deze status</div>' + wrEsc(x.handmatig ? (x.handmatig.reden || '') + ' (afwijking van voorstel: ' + (WR_STATUS[x.voorstel.status] || [''])[0] + ')' : r0.tekst) + '</div>'
    + '<div><div class="wr-sub">Belangrijkste open actie</div>' + (eerste ? wrEsc(eerste.titel) + '<div class="wr-sub">' + wrEsc(eerste.eigenaar_naam) + (eerste.deadline ? ' · ' + wrEsc(wrDatum(eerste.deadline)) : '') + '</div>' : '<span class="wr-sub">geen</span>') + '</div>'
    + '<div><div class="wr-sub">Sinds vorig overleg</div>' + x.sinds.wijzigingen + ' wijzigingen · ' + x.sinds.acties + ' acties · ' + x.sinds.besluiten + ' besluiten'
    + '<div class="wr-sub">' + (x.actueel ? 'Bijgewerkt ' + wrEsc(wrDatum(x.laatste_update)) : '<span class="wr-label wr-oranje">Niet actueel</span> sinds ' + wrEsc(wrDatum(x.laatste_update))) + '</div></div>'
    + '<div><div class="wr-sub">Verwachte fee</div>' + wrFeeKort(x.fee) + wrKansKort(x) + wrFeeDetail(x) + '</div>'
    + '<div><div class="wr-sub">Laatste bespreekpunt · kandidaten</div>' + (x.laatste_notitie ? wrEsc(wrDatum(x.laatste_notitie)) : '<span class="wr-sub">nog geen</span>') + ' · ' + (Number(x.kandidaten) || 0) + '</div></div>';
}
// N-215: de verwachte fee komt uitsluitend uit Honoraria (KVM-008). Hier leg je alleen de verwachting vast.
function wrFeeKort(fee) {
  var v = fee && fee.verwacht;
  if (!v || v.bedrag === null) return '<span class="wr-sub">' + wrEsc(v ? v.uitleg : 'Nog geen honorariumafspraak vastgelegd') + '</span>';
  return wrEsc(wrEuro(v.bedrag)) + '<div class="wr-sub">' + wrEsc(v.uitleg) + '</div>';
}
function wrFeeFormHtml(x) {
  var f = (x.fee && x.fee.afspraak) || {}, rev = f.rev || 0, id = wrEsc(x.id);
  return '<h3 class="wr-h3">Verwachte transactie</h3><div class="wr-sub">De verwachte fee wordt berekend uit de honoraria van dit mandaat (hieronder) en deze verwachting. Zodra de closing bij Honoraria is geregistreerd, telt die in plaats van de verwachting.' + (f.door ? ' Laatst vastgelegd door ' + wrEsc(f.door) + ' op ' + wrEsc(wrDatum(f.op)) + '.' : '') + '</div>'
    + '<form class="wr-form" onsubmit="return wrFee(event,\'' + id + '\',' + rev + ')"><label>Verwachte transactiewaarde (€)<input name="transactiewaarde" ' + kvmBedragVeld() + ' value="' + wrEsc(kvmBedragTekst(f.transactiewaarde)) + '"></label>'
    + '<label>Verwachte closing<input name="verwacht_closing" type="month" value="' + wrEsc(f.verwacht_closing || '') + '"></label>'
    + '<label>Kans op closing (%)<input name="kans_pct" type="number" min="0" max="100" step="1" inputmode="numeric" value="' + wrEsc(f.kans_pct === null || f.kans_pct === undefined ? '' : f.kans_pct) + '"></label>'
    + '<button class="btn btn-sm" type="submit">Verwachting opslaan</button></form>';
}
function wrFee(e, tid, rev) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, b = { traject_id: tid, rev: rev, verwacht_closing: f.elements.verwacht_closing.value || null, transactiewaarde: kvmLeesBedrag(f.elements.transactiewaarde.value), kans_pct: !f.elements.kans_pct || f.elements.kans_pct.value === '' ? null : Number(f.elements.kans_pct.value) };
  // Review ACCEPT-016: de bestaande toelichting meesturen, zodat opslaan hem niet wist (het formulier heeft geen toelichtingveld).
  var mx = ((WR.overleg && WR.overleg.mandaten) || []).filter(function (y) { return y.id === tid; })[0];
  if (mx && mx.fee && mx.fee.afspraak && mx.fee.afspraak.toelichting) b.toelichting = mx.fee.afspraak.toelichting;
  WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/fee', b).then(function (r) { wrNa(r, r.status === 200 ? 'Verwachting opgeslagen' + (r.json.verwacht && r.json.verwacht.bedrag !== null ? ': verwachte fee ' + wrEuro(r.json.verwacht.bedrag) + '.' : '. ' + (r.json.verwacht ? r.json.verwacht.uitleg + '.' : '')) : ''); });
  return false;
}
function wrMandaatDetail(x) {
  var g = (WR.overleg.gebruikers || []), id = wrEsc(x.id);
  var opties = function (sel) { return g.map(function (u) { return '<option value="' + wrEsc(u.id) + '"' + (u.id === sel ? ' selected' : '') + '>' + wrEsc(u.naam) + '</option>'; }).join(''); };
  var h = '<div class="wr-detail"><h3 class="wr-h3">Bespreekpunten</h3>';
  h += (x.notities || []).length ? '<ul class="wr-besl">' + x.notities.map(function (n) { return '<li><b>' + wrEsc(wrDatum(n.datum)) + '</b> ' + wrEsc(n.tekst) + ' <span class="wr-sub">(' + wrEsc(n.door || '') + ')</span></li>'; }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen bespreekpunten.</div>';
  h += '<form class="wr-form" onsubmit="return wrNotitie(event,\'' + id + '\')"><input name="datum" type="date" required aria-label="Datum" value="' + wrEsc(wrVandaagIso()) + '"><input name="tekst" required maxlength="2000" placeholder="Bespreekpunt of stand van zaken" aria-label="Bespreekpunt"><button class="btn btn-sm" type="submit">Toevoegen</button></form>';
  h += '<h3 class="wr-h3">Acties</h3>';
  h += x.acties.length ? '<ul class="wr-acties">' + x.acties.map(function (a) {
    return '<li class="' + (a.status === 'klaar' ? 'wr-klaar' : '') + '"><label class="wr-check"><input type="checkbox"' + (a.status === 'klaar' ? ' checked' : '') + ' onchange="wrActieWijzig(\'' + wrEsc(a.id) + '\',' + a.rev + ',{status:this.checked?\'klaar\':\'open\'},this)"> ' + wrEsc(a.titel) + '</label>'
      + '<span class="wr-label ' + (a.soort === 'blokkade' ? 'wr-rood' : a.soort === 'info' ? 'wr-oranje' : 'wr-blauw') + '">' + wrEsc(WR_SOORT[a.soort] || a.soort) + '</span>'
      + '<select aria-label="Eigenaar" onchange="wrActieWijzig(\'' + wrEsc(a.id) + '\',' + a.rev + ',{eigenaar_id:this.value},this)">' + opties(a.eigenaar_id) + '</select>'
      + '<input type="date" aria-label="Deadline" value="' + wrEsc(a.deadline || '') + '" onchange="wrActieWijzig(\'' + wrEsc(a.id) + '\',' + a.rev + ',{deadline:this.value||null},this)"></li>';
  }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen acties.</div>';
  h += '<form class="wr-form" onsubmit="return wrNieuweActie(event,\'' + id + '\')"><input name="titel" required maxlength="200" placeholder="Nieuwe actie" aria-label="Omschrijving nieuwe actie">'
    + '<select name="soort" aria-label="Soort">' + Object.keys(WR_SOORT).map(function (s) { return '<option value="' + s + '">' + WR_SOORT[s] + '</option>'; }).join('') + '</select>'
    + '<select name="eigenaar" aria-label="Eigenaar">' + opties(null) + '</select><input name="deadline" type="date" aria-label="Deadline"><button class="btn btn-sm" type="submit">Toevoegen</button></form>';
  h += '<h3 class="wr-h3">Besluiten</h3>' + (x.besluiten.length ? '<ul class="wr-besl">' + x.besluiten.map(function (b) { return '<li>' + wrEsc(b.tekst) + ' <span class="wr-sub">(' + wrEsc(b.door) + ', ' + wrEsc(wrDatum(b.op)) + ')</span></li>'; }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen besluiten.</div>')
    + '<form class="wr-form" onsubmit="return wrBesluit(event,\'' + id + '\')"><input name="tekst" required maxlength="1000" placeholder="Besluit vastleggen" aria-label="Besluit"><button class="btn btn-sm" type="submit">Vastleggen</button></form>';
  h += wrFeeFormHtml(x);
  h += '<h3 class="wr-h3">Honoraria</h3><div id="wr-hon-' + id + '"><button type="button" class="wr-link" onclick="wrHonLaad(\'' + id + '\')">Honoraria tonen (vergoedingen, introducties, facturen en betalingen)</button></div>';
  h += '<h3 class="wr-h3">Status</h3><div class="wr-sub">Voorstel volgens de regels: ' + wrStatusLabel(x.voorstel.status) + ' ' + (x.voorstel.redenen || []).map(function (r) { return wrEsc(r.tekst); }).join('; ') + '</div>'
    + '<form class="wr-form" onsubmit="return wrRag(event,\'' + id + '\',' + x.rag_rev + ')"><select name="status" aria-label="Status">' + ['groen', 'geel', 'rood'].map(function (s) { return '<option value="' + s + '"' + (s === x.status ? ' selected' : '') + '>' + WR_STATUS[s][0] + '</option>'; }).join('') + '</select>'
    + '<input name="reden" maxlength="500" placeholder="Reden (verplicht als je afwijkt van het voorstel)" aria-label="Reden"><button class="btn-outline" type="submit">Status vastleggen</button>'
    + (x.handmatig ? '<button class="btn-outline" type="button" onclick="wrRagTerug(\'' + id + '\',' + x.rag_rev + ',this)">Terug naar voorstel</button>' : '') + '</form>'
    + '<button type="button" class="wr-link" onclick="wrRagHistorie(\'' + id + '\')">Statushistorie tonen</button><div id="wr-hist-' + id + '"></div>';
  return h + '</div>';
}
// KVM-008: honoraria per mandaat (vergoedingsonderdelen, gebeurtenissen, facturen en betalingen). Verschuldigd volgt alleen
// uit geregistreerde gebeurtenissen; ontbreekt een grondslag, dan toont het scherm 'niet te berekenen' met de reden.
// Honoraria in centen (de rekenkern rekent op centen; afronden op hele euro's zou openstaande bedragen vertekenen).
function wrHonEuro(n) { return n === null || n === undefined ? null : '€ ' + Number(n).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
var WR_HON_SOORT = { aanvang: 'Aanvangsvergoeding', introductie: 'Introductie-/kennismakingsvergoeding', retainer: 'Retainer', succesfee: 'Succesfee' };
var WR_HON_GEB = { ondertekening: 'Overeenkomst ondertekend', introductie: 'Introductie', closing: 'Closing', mandaat_einde: 'Einde mandaat' };
function wrHonLaad(tid) {
  WR.honOpen = WR.honOpen || {}; WR.honOpen[tid] = true;
  var el = ge('wr-hon-' + tid); if (el) el.innerHTML = '<div class="wr-sub">Laden…</div>';
  wrApi('GET', '/mna/honorarium/overzicht?traject_id=' + encodeURIComponent(tid)).then(function (r) { wrHonTeken(tid, r); });
}
function wrHonPost(e, tid, pad, b) {
  if (e) e.preventDefault(); if (WR.bezig) return false; WR.bezig = true;
  b.traject_id = tid;
  wrApi('POST', pad, b).then(function (r) { WR.bezig = false; wrHonTeken(tid, r); });
  return false;
}
function wrHonAfspraak(o) {
  var d = [];
  if (o.grondslag === 'percentage') d.push(String(o.percentage).replace('.', ',') + '% van de transactiewaarde' + (o.minimum ? ', minimaal ' + wrHonEuro(o.minimum) : ''));
  else d.push(wrHonEuro(o.bedrag) + (o.soort === 'retainer' ? ' per maand' : o.soort === 'introductie' ? ' per introductie' : ''));
  if (o.soort === 'retainer') d.push(o.looptijd_maanden + ' maanden vanaf ' + wrDatum(o.startdatum));
  if (o.soort === 'succesfee') d.push('tail ' + (o.tail_maanden || 0) + ' maanden');
  if (o.verrekenen_met_succesfee) d.push('verrekenbaar met de succesfee');
  return d.join(' · ');
}
function wrHonTeken(tid, r) {
  var el = ge('wr-hon-' + tid); if (!el) return;
  if (r.status === 200 && !(r.json && r.json.berekening && Array.isArray(r.json.onderdelen))) r = { status: 502, json: { error: 'Onverwacht antwoord; er is mogelijk niets vastgelegd. Laad het overzicht opnieuw.' } };
  if (r.status !== 200) { el.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(r.json.error || 'Dat lukte niet (HTTP ' + r.status + ').') + '</div>' + '<button type="button" class="wr-link" onclick="wrHonLaad(\'' + wrEsc(tid) + '\')">Opnieuw laden</button>'; return; }
  var d = r.json, b = d.berekening, t = wrEsc(tid);
  var per = {}; b.onderdelen.forEach(function (x) { per[x.id] = x; });
  var h = '<div class="wr-sub">Peildatum ' + wrEsc(wrDatum(d.peildatum)) + '. <strong>Verschuldigd</strong>: opeisbaar volgens afspraak en geregistreerde gebeurtenissen · <strong>Gefactureerd</strong>: facturen min creditnota\'s · <strong>Ontvangen</strong>: betalingen en voorschotten min terugbetalingen (een factuur wordt eerst met voorschot verrekend) · <strong>Nog te factureren</strong>: verschuldigd min gefactureerd · <strong>Nog te ontvangen</strong>: openstaande facturen · <strong>Onbetaald</strong>: verschuldigd min ontvangen (negatief = vooruit ontvangen).</div>';
  if ((b.afwijkingen || []).length) h += '<div class="wr-melding wr-rood-bg">Afwijkingen: ' + b.afwijkingen.map(function (a) { var o = d.onderdelen.filter(function (x) { return x.id === a.onderdeel_id; })[0]; return wrEsc(a.tekst) + ' bij ' + wrEsc(o ? WR_HON_SOORT[o.soort] : 'onderdeel') + ' (' + wrEsc(wrHonEuro(a.bedrag)) + ')'; }).join('; ') + '. Los dit op met de ontbrekende factuur, een terugbetaling of door een bewuste vooruitbetaling als voorschot te boeken; de melding blijft staan tot het verschil is verklaard.</div>';
  h += d.onderdelen.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Onderdeel</th><th>Afspraak</th><th>Verschuldigd</th><th>Gefactureerd</th><th>Ontvangen</th><th>Nog te factureren</th><th>Nog te ontvangen</th><th>Onbetaald</th><th></th></tr></thead><tbody>'
    + d.onderdelen.map(function (o) {
      var x = per[o.id] || {};
      var vs = x.niet_te_berekenen ? '<span class="wr-label wr-oranje">Niet te berekenen</span><div class="wr-sub">' + wrEsc(x.niet_te_berekenen) + '</div>'
        : wrEsc(wrHonEuro(x.verschuldigd)) + (x.verrekening ? '<div class="wr-sub">na verrekening ' + wrEsc(wrHonEuro(x.verrekening)) + '</div>' : '') + (x.toelichting ? '<div class="wr-sub">' + wrEsc(x.toelichting) + '</div>' : '')
        + ((x.posten || []).length ? '<div class="wr-sub">' + x.posten.map(function (p) { return wrEsc(wrDatum(p.datum)) + ': ' + wrEsc(wrHonEuro(p.bedrag)) + ' (' + wrEsc(p.grond) + ')'; }).join('<br>') + '</div>' : '');
      return '<tr><td>' + wrEsc(WR_HON_SOORT[o.soort] || o.soort) + (o.toelichting ? '<div class="wr-sub">' + wrEsc(o.toelichting) + '</div>' : '') + '</td><td>' + wrEsc(wrHonAfspraak(o)) + '</td><td>' + vs + '</td><td>' + wrEsc(wrHonEuro(x.gefactureerd || 0)) + '</td><td>' + wrEsc(wrHonEuro(x.ontvangen || 0)) + (x.voorschot ? '<div class="wr-sub">waarvan voorschot ' + wrEsc(wrHonEuro(x.voorschot)) + (x.voorschot_nog_te_verrekenen ? ', nog te verrekenen ' + wrEsc(wrHonEuro(x.voorschot_nog_te_verrekenen)) : '') + '</div>' : '') + '</td><td>'
        + (x.nog_te_factureren === null || x.nog_te_factureren === undefined ? '–' : wrEsc(wrHonEuro(x.nog_te_factureren))) + '</td><td>' + wrEsc(wrHonEuro(x.nog_te_ontvangen || 0)) + '</td><td>'
        + (x.openstaand === null || x.openstaand === undefined ? '–' : wrEsc(wrHonEuro(x.openstaand)) + (x.openstaand < 0 ? '<div class="wr-sub">vooruit ontvangen</div>' : '')) + '</td>'
        + '<td><button type="button" class="wr-link" onclick="wrHonPost(null,\'' + t + '\',\'/mna/honorarium/onderdeel\',{id:\'' + wrEsc(o.id) + '\',rev:' + o.rev + ',verwijder:true})">Verwijderen</button></td></tr>';
    }).join('') + '<tr><td colspan="2"><strong>Totaal</strong>' + (b.totaal.onvolledig ? '<div class="wr-sub">Niet alle onderdelen zijn te berekenen.</div>' : '') + '</td><td><strong>' + wrEsc(wrHonEuro(b.totaal.verschuldigd)) + '</strong></td><td>' + wrEsc(wrHonEuro(b.totaal.gefactureerd)) + '</td><td>' + wrEsc(wrHonEuro(b.totaal.ontvangen)) + '</td><td><strong>' + wrEsc(wrHonEuro(b.totaal.nog_te_factureren)) + '</strong></td><td><strong>' + wrEsc(wrHonEuro(b.totaal.nog_te_ontvangen)) + '</strong></td><td><strong>' + wrEsc(wrHonEuro(b.totaal.openstaand)) + '</strong></td><td></td></tr></tbody></table></div>'
    : '<div class="wr-leeg">Nog geen vergoedingsonderdelen.</div>';
  // P1-BILL-1: factuur maken vanuit de opdracht (adv-facturen.js); de server bepaalt wat te factureren is en wie mag.
  if (b.totaal.nog_te_factureren > 0) h += '<div><button type="button" class="btn btn-sm" data-testid="hon-factuur" onclick="fcNieuw(\'' + t + '\')">Factuur maken (' + wrEsc(wrHonEuro(b.totaal.nog_te_factureren)) + ' te factureren)</button></div>';
  h += '<div id="wr-hon-std-' + t + '"><button type="button" class="wr-link" data-testid="hon-standaard" onclick="wrHonStandaard(\'' + t + '\')">Standaardhonorarium van je kantoor overnemen</button></div>';
  h += '<form class="wr-form" onsubmit="return wrHonOnderdeel(event,\'' + t + '\')"><select name="soort" aria-label="Soort vergoeding">' + Object.keys(WR_HON_SOORT).map(function (k) { return '<option value="' + k + '">' + WR_HON_SOORT[k] + '</option>'; }).join('') + '</select>'
    + '<select name="grondslag" aria-label="Grondslag succesfee"><option value="vast">Vast bedrag</option><option value="percentage">Percentage van de transactiewaarde</option></select>'
    + '<input name="bedrag" ' + kvmBedragVeld() + ' placeholder="Bedrag (€)" aria-label="Bedrag in euro">'
    + '<input name="percentage" type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="Percentage" aria-label="Percentage">'
    + '<input name="minimum" ' + kvmBedragVeld() + ' placeholder="Minimum (€)" aria-label="Minimum succesfee in euro">'
    + '<input name="looptijd_maanden" type="number" min="1" max="120" step="1" placeholder="Looptijd (maanden)" aria-label="Looptijd retainer in maanden">'
    + '<input name="startdatum" type="date" aria-label="Startdatum retainer"><input name="tail_maanden" type="number" min="0" max="60" step="1" placeholder="Tail (maanden)" aria-label="Tail-periode in maanden">'
    + '<label class="wr-check"><input name="verrekenen" type="checkbox"> verrekenen met de succesfee</label><input name="toelichting" maxlength="500" placeholder="Toelichting" aria-label="Toelichting">'
    + '<button class="btn btn-sm" type="submit">Onderdeel toevoegen</button></form>';
  h += '<h4 class="wr-h3">Gebeurtenissen</h4>' + (d.gebeurtenissen.length ? '<ul class="wr-besl">' + d.gebeurtenissen.map(function (g) {
    return '<li>' + wrEsc(wrDatum(g.datum)) + ' · ' + wrEsc(WR_HON_GEB[g.soort] || g.soort) + (g.transactiewaarde !== null && g.transactiewaarde !== undefined ? ' · transactiewaarde ' + wrEsc(wrHonEuro(g.transactiewaarde)) : '') + (g.omschrijving ? ' · ' + wrEsc(g.omschrijving) : '')
      + ' <button type="button" class="wr-link" onclick="wrHonPost(null,\'' + t + '\',\'/mna/honorarium/gebeurtenis\',{verwijder_id:\'' + wrEsc(g.id) + '\'})">Verwijderen</button></li>';
  }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen gebeurtenissen.</div>')
    + '<form class="wr-form" onsubmit="return wrHonGebeurtenis(event,\'' + t + '\')"><select name="soort" aria-label="Soort gebeurtenis">' + Object.keys(WR_HON_GEB).map(function (k) { return '<option value="' + k + '">' + WR_HON_GEB[k] + '</option>'; }).join('') + '</select>'
    + '<input name="datum" type="date" required aria-label="Datum gebeurtenis"><input name="transactiewaarde" ' + kvmBedragVeld() + ' placeholder="Transactiewaarde bij closing (€)" aria-label="Transactiewaarde bij closing">'
    + '<input name="omschrijving" maxlength="200" placeholder="Omschrijving (bijv. welke overeenkomst of introductie)" aria-label="Omschrijving"><button class="btn btn-sm" type="submit">Registreren</button></form>';
  h += '<h4 class="wr-h3">Facturen en betalingen</h4>' + (d.boekingen.length ? '<ul class="wr-besl">' + d.boekingen.map(function (k) {
    var o = d.onderdelen.filter(function (x) { return x.id === k.onderdeel_id; })[0];
    return '<li>' + wrEsc(wrDatum(k.datum)) + ' · ' + ({ factuur: 'Factuur', creditnota: 'Creditnota', betaling: 'Betaling', voorschot: 'Voorschot', terugbetaling: 'Terugbetaling' }[k.soort] || k.soort) + ' ' + wrEsc(wrHonEuro(k.bedrag)) + ' · ' + wrEsc(o ? WR_HON_SOORT[o.soort] : 'onderdeel') + (k.referentie ? ' · ' + wrEsc(k.referentie) : '')
      // P1-BILL-1: een boeking uit een KVM-factuur hoort bij dat document; corrigeren gaat via Facturen.
      + (k.uit_factuur ? ' <span class="wr-sub">uit Facturen</span></li>' : ' <button type="button" class="wr-link" onclick="wrHonPost(null,\'' + t + '\',\'/mna/honorarium/boeking\',{verwijder_id:\'' + wrEsc(k.id) + '\'})">Verwijderen</button></li>');
  }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen facturen of betalingen.</div>')
    + (d.onderdelen.length ? '<form class="wr-form" onsubmit="return wrHonBoeking(event,\'' + t + '\')"><select name="onderdeel_id" aria-label="Vergoedingsonderdeel">' + d.onderdelen.map(function (o) { return '<option value="' + wrEsc(o.id) + '">' + wrEsc(WR_HON_SOORT[o.soort] || o.soort) + '</option>'; }).join('') + '</select>'
      + '<select name="soort" aria-label="Factuur of betaling"><option value="factuur">Factuur</option><option value="creditnota">Creditnota</option><option value="betaling">Betaling (van een factuur)</option><option value="voorschot">Voorschot (vooruitbetaling)</option><option value="terugbetaling">Terugbetaling</option></select><input name="datum" type="date" required aria-label="Datum">'
      + '<input name="bedrag" required ' + kvmBedragVeld('0.01') + ' placeholder="Bedrag (€)" aria-label="Bedrag"><input name="referentie" maxlength="80" placeholder="Factuurnummer of referentie" aria-label="Referentie"><button class="btn btn-sm" type="submit">Vastleggen</button></form>' : '');
  el.innerHTML = h;
}
// Standaardhonorarium overnemen (besluit 04-12-2026 punt 5): het kantoorsjabloon wordt per onderdeel via dezelfde route
// en validatie vastgelegd als een handmatig onderdeel. Eén idem per overname, dus een dubbelklik legt niets dubbel vast.
function wrHonStandaard(tid) {
  var el = ge('wr-hon-std-' + tid); if (!el) return;
  // Een eerder onderbroken overname gaat verder met dezelfde idem en dezelfde onderdelen: wat al is vastgelegd,
  // wordt nooit dubbel vastgelegd, ook niet als het kantoorsjabloon intussen is gewijzigd.
  var lopend = (WR.honStd || {})[tid];
  if (lopend && lopend.begonnen) { wrHonStdToon(tid, lopend, el); return; }
  el.innerHTML = '<div class="wr-sub">Laden…</div>';
  wrApi('GET', '/mna/honorarium/standaard').then(function (r) {
    if (r.status !== 200 || !r.json || !Array.isArray(r.json.onderdelen)) { el.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc((r.json && r.json.error) || 'Het standaardhonorarium kon niet worden geladen.') + '</div>'; return; }
    var l = r.json.onderdelen;
    if (!l.length) { el.innerHTML = '<div class="wr-sub">Je kantoor heeft nog geen standaardhonorarium. De kantooreigenaar legt dit vast in Kantoorbeheer, onder Kantoorinstellingen.</div>'; return; }
    WR.honStd = WR.honStd || {}; WR.honStd[tid] = { lijst: l, idem: wrIdem(), klaar: 0, startdatum: null, begonnen: false };
    wrHonStdToon(tid, WR.honStd[tid], el);
  });
}
function wrHonStdToon(tid, st, el) {
  var l = st.lijst, t = wrEsc(tid), rest = l.slice(st.klaar);
  var ret = rest.some(function (o) { return o.soort === 'retainer'; }) && !st.startdatum;
  el.innerHTML = '<div class="wr-paneel" data-testid="hon-standaard-voorstel"><div class="wr-sub">' + (st.begonnen ? 'De overname is onderbroken. Dit wordt nog toegevoegd:' : 'Dit wordt toegevoegd aan de vergoedingsonderdelen van deze opdracht:') + '</div><ul class="wr-besl">'
    + rest.map(function (o) { return '<li>' + wrEsc(WR_HON_SOORT[o.soort] || o.soort) + ' · ' + wrEsc(wrKInstAfspraak(o)) + (o.toelichting ? ' · ' + wrEsc(o.toelichting) : '') + '</li>'; }).join('') + '</ul>'
    + '<form class="wr-form" onsubmit="return wrHonStandaardOk(event,\'' + t + '\')">' + (ret ? '<label>Startdatum retainer <input name="startdatum" type="date" required aria-label="Startdatum retainer"></label>' : '')
    + '<button class="btn btn-sm" type="submit">' + (st.begonnen ? 'Verder overnemen' : 'Overnemen') + '</button><button type="button" class="wr-link" onclick="wrHonLaad(\'' + t + '\')">Annuleren</button></form></div>';
}
function wrHonStandaardOk(e, tid) {
  e.preventDefault(); if (WR.bezig) return false;
  var st = (WR.honStd || {})[tid]; if (!st) return false;
  var f = e.target.elements;
  if (f.startdatum) st.startdatum = f.startdatum.value;
  st.begonnen = true; // vanaf nu kan een onderdeel zijn vastgelegd, ook als het antwoord verloren gaat
  WR.bezig = true; Array.prototype.forEach.call(f, function (x) { x.disabled = true; });
  var laatste = null;
  function volgende() {
    var i = st.klaar;
    if (i >= st.lijst.length) { WR.bezig = false; delete WR.honStd[tid]; wrHonTeken(tid, laatste); return; }
    var o = st.lijst[i], b = { traject_id: tid, soort: o.soort, grondslag: o.grondslag, bedrag: o.bedrag, percentage: o.percentage, minimum: o.minimum, looptijd_maanden: o.looptijd_maanden,
      startdatum: o.soort === 'retainer' ? st.startdatum : null, tail_maanden: o.tail_maanden, verrekenen_met_succesfee: !!o.verrekenen_met_succesfee, toelichting: o.toelichting || '', idem: st.idem + '-' + i };
    wrApi('POST', '/mna/honorarium/onderdeel', b).then(function (r) {
      if (r.status !== 200) {
        // De voortgang blijft bewaard: opnieuw proberen gaat verder bij dit onderdeel, met dezelfde idem.
        WR.bezig = false;
        var fout = (r.json && r.json.error) || ('Dat lukte niet (HTTP ' + r.status + ').');
        wrApi('GET', '/mna/honorarium/overzicht?traject_id=' + encodeURIComponent(tid)).then(function (r2) {
          if (r2.status === 200) wrHonTeken(tid, r2);
          var el = ge('wr-hon-std-' + tid); if (!el) return;
          el.innerHTML = '<div class="wr-melding wr-rood-bg" data-testid="hon-standaard-fout">' + wrEsc((WR_HON_SOORT[o.soort] || o.soort) + ' niet overgenomen: ' + fout + (i ? ' De eerdere onderdelen zijn wel toegevoegd.' : '')) + '</div>'
            + '<button type="button" class="wr-link" data-testid="hon-standaard-verder" onclick="wrHonStandaard(\'' + wrEsc(tid) + '\')">Opnieuw proberen</button>';
        });
        return;
      }
      laatste = r; st.klaar = i + 1; volgende();
    });
  }
  volgende();
  return false;
}
function wrHonGetal(v) { return v === '' || v === null || v === undefined ? null : Number(v); }
function wrHonBedrag(v) { return kvmLeesBedrag(v); } // KVM-060: bedragen nooit via Number()
function wrHonOnderdeel(e, tid) {
  var f = e.target.elements, b = { soort: f.soort.value, grondslag: f.grondslag.value, bedrag: wrHonBedrag(f.bedrag.value), percentage: wrHonGetal(f.percentage.value), minimum: wrHonBedrag(f.minimum.value),
    looptijd_maanden: wrHonGetal(f.looptijd_maanden.value), startdatum: f.startdatum.value || null, tail_maanden: wrHonGetal(f.tail_maanden.value), verrekenen_met_succesfee: f.verrekenen.checked, toelichting: f.toelichting.value, idem: wrIdem() };
  return wrHonPost(e, tid, '/mna/honorarium/onderdeel', b);
}
function wrHonGebeurtenis(e, tid) {
  var f = e.target.elements;
  return wrHonPost(e, tid, '/mna/honorarium/gebeurtenis', { soort: f.soort.value, datum: f.datum.value, transactiewaarde: wrHonBedrag(f.transactiewaarde.value), omschrijving: f.omschrijving.value, idem: wrIdem() });
}
function wrHonBoeking(e, tid) {
  var f = e.target.elements;
  return wrHonPost(e, tid, '/mna/honorarium/boeking', { onderdeel_id: f.onderdeel_id.value, soort: f.soort.value, datum: f.datum.value, bedrag: wrHonBedrag(f.bedrag.value), referentie: f.referentie.value, idem: wrIdem() });
}
// Bij succes opnieuw laden; bij een fout blijft het scherm (en je invoer) staan en verschijnt alleen de melding.
// Bij een versieconflict laadt het overzicht wel opnieuw: je ziet dan de actuele waarde van de ander.
function wrNa(r, ok) {
  WR.bezig = false;
  if (r.status === 200) { wrMeld('ok', ok); wrLaadOverleg(); return; }
  wrMeld('fout', r.json.error || 'Dat lukte niet (HTTP ' + r.status + ').');
  if (r.json.code === 'VERSIE_CONFLICT') { wrLaadOverleg(); return; }
  var el = ge('wr-melding-plek'); if (el) el.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(WR.melding.tekst) + '</div>';
  document.querySelectorAll('.wr-main [disabled]').forEach(function (x) { x.disabled = false; });
}
function wrActieWijzig(id, rev, wijz, el) {
  if (WR.bezig) return; WR.bezig = true; if (el) el.disabled = true;
  wrApi('POST', '/mna/werkruimte/actie/' + encodeURIComponent(id), Object.assign({ rev: rev }, wijz)).then(function (r) { wrNa(r, 'Actie bijgewerkt.'); });
}
function wrNieuweActie(e, tid) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem);
  WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/actie', { traject_id: tid, titel: f.elements.titel.value, soort: f.elements.soort.value, eigenaar_id: f.elements.eigenaar.value, deadline: f.elements.deadline.value || null, idem: idem }).then(function (r) { wrNa(r, 'Actie toegevoegd.'); });
  return false;
}
// ACCEPT-016 (30-11): managementinformatie over de getoonde mandaten. De verwachte fee komt uit Honoraria (KVM-008);
// gewogen = verwachte fee × kans, alleen waar beide bekend zijn (anders telt het mandaat niet mee en wordt dat gemeld).
function wrAfspraak(x) { return (x.fee && x.fee.afspraak) || {}; }
// Realisatiemaand: de prognose uit Honoraria (geregistreerde closing wint van de verwachting), anders de verwachting.
function wrMoment(x) { var v = x.fee && x.fee.verwacht; return (v && v.moment) || wrAfspraak(x).verwacht_closing || ''; }
function wrVerwachtBedrag(x) { var v = x.fee && x.fee.verwacht; return v && v.bedrag !== null && v.bedrag !== undefined ? Number(v.bedrag) : null; }
// Gewogen fee komt uit de centrale rekenregel (worker/69 gewogenPrognose): vaste vergoedingen volledig, succesfee × kans.
function wrGewogen(x) { var v = x.fee && x.fee.verwacht; return v && v.gewogen !== null && v.gewogen !== undefined ? Number(v.gewogen) : null; }
function wrKansKort(x) { var k = wrAfspraak(x).kans_pct, g = wrGewogen(x), v = x.fee && x.fee.verwacht; if (v && v.closing === 'geregistreerd') return '<div class="wr-sub">Closing geregistreerd' + (g !== null ? ' · telt volledig' : '') + '</div>'; return k === null || k === undefined ? '<div class="wr-sub">Kans nog niet ingeschat</div>' : '<div class="wr-sub">Kans ' + k + '%' + (g !== null ? ' · gewogen ' + wrEsc(wrEuro(g)) : '') + '</div>'; }
function wrOverlegSort(a, b) {
  var s = WR.filter.sort, o2 = { rood: 0, geel: 1, groen: 2 };
  if (s === 'naam') return String(a.naam).localeCompare(String(b.naam), 'nl');
  if (s === 'oud' || s === 'recent') { var la = a.laatste_notitie || '', lb = b.laatste_notitie || ''; if (la === lb) return 0; var leeg = s === 'oud' ? -1 : 1; if (!la) return leeg; if (!lb) return -leeg; return s === 'oud' ? (la < lb ? -1 : 1) : (la < lb ? 1 : -1); }
  if (s === 'closing') { var ca = wrMoment(a) || '9999', cb = wrMoment(b) || '9999'; return ca < cb ? -1 : ca > cb ? 1 : 0; }
  return o2[a.status] - o2[b.status];
}
var WR_HON_KORT = { aanvang: 'aanvang', introductie: 'introductie', retainer: 'retainer', succesfee: 'succesfee' };
// ACCEPT-016: uitsplitsing per soort en werkelijk gefactureerd/ontvangen (tot vandaag), beide uit Honoraria (KVM-008).
function wrFeeDetail(x) {
  var v = x.fee && x.fee.verwacht; if (!v) return '';
  var ps = v.per_soort ? Object.keys(v.per_soort).filter(function (k) { return v.per_soort[k]; }).map(function (k) { return (WR_HON_KORT[k] || k) + ' ' + wrEuro(v.per_soort[k]); }).join(' · ') : '';
  var w = v.werkelijk;
  return (ps ? '<div class="wr-sub">' + wrEsc(ps) + '</div>' : '') + (w ? '<div class="wr-sub">Gefactureerd ' + wrEsc(wrEuro(w.gefactureerd)) + ' · ontvangen ' + wrEsc(wrEuro(w.ontvangen)) + '</div>' : '');
}
// Verwachte facturatie per maand: optelling van de per_maand-regels die de centrale honorariumberekening (worker/69)
// per mandaat levert. Eén plek, gebruikt door het OHW-overleg en het kantoordashboard (geen tweede rekenregel).
function wrPerMaand(lijst) {
  var maand = {};
  lijst.forEach(function (x) {
    var v = x.fee && x.fee.verwacht;
    ((v && v.per_maand) || []).forEach(function (r) { var m = maand[r.maand] = maand[r.maand] || { n: {}, fee: 0, gew: 0, gewOnbekend: 0 }; m.n[x.id] = 1; m.fee += Number(r.verwacht) || 0; if (r.gewogen !== null && r.gewogen !== undefined) m.gew += Number(r.gewogen), m.gewBekend = (m.gewBekend || 0) + 1; else m.gewOnbekend++; });
  });
  // gewOnbekend: aantal regels zonder gewogen waarde (kans onbekend). Nooit als € 0 tonen: zie wrGewMaand.
  return Object.keys(maand).sort().map(function (k) { var m = maand[k]; return { maand: k, mandaten: Object.keys(m.n).length, fee: m.fee, gew: m.gew, gewBekend: m.gewBekend || 0, gewOnbekend: m.gewOnbekend }; });
}
function wrGewMaand(m) {
  if (!m.gewOnbekend) return wrEuro(m.gew);
  return m.gewBekend ? wrEuro(m.gew) + ' (deels onbekend: ' + m.gewOnbekend + ')' : 'onbekend';
}
function wrTotalenHtml(lijst) {
  var tw = 0, twBekend = 0, werkBekend = 0, fee = 0, gew = 0, gef = 0, ont = 0, zonderFee = 0, zonderKans = 0;
  // Review 03-12 (minor-2, zelfde foutklasse als M1): niets bekend = 'onbekend', nooit € 0.
  // Codexreview R-ACC020-STAP1 (P2): een deels bekend totaal is nooit een kaal bedrag; het aantal mandaten zonder gegeven staat erbij.
  var bedragOf = function (b, bekend) { var mist = lijst.length - bekend; return !lijst.length ? 'n.v.t.' : !bekend ? 'onbekend' : mist > 0 ? wrEuro(b) + ' (deels onbekend: ' + mist + ' van ' + lijst.length + ')' : wrEuro(b); };
  lijst.forEach(function (x) {
    var a = wrAfspraak(x), v = x.fee && x.fee.verwacht, b = wrVerwachtBedrag(x), g = wrGewogen(x);
    if (a.transactiewaarde !== null && a.transactiewaarde !== undefined) { tw += Number(a.transactiewaarde); twBekend++; }
    if (b === null) zonderFee++; else fee += b;
    if (g === null) zonderKans++; else gew += g;
    if (v && v.werkelijk) { gef += Number(v.werkelijk.gefactureerd) || 0; ont += Number(v.werkelijk.ontvangen) || 0; werkBekend++; }
  });
  var rijen = wrPerMaand(lijst).map(function (m) { return '<tr><td>' + wrEsc(m.maand) + '</td><td>' + m.mandaten + '</td><td>' + wrEsc(wrEuro(m.fee)) + '</td><td>' + wrEsc(wrGewMaand(m)) + '</td></tr>'; }).join('');
  return '<div class="wr-paneel"><h2 class="wr-h">Managementtotalen (' + lijst.length + ' mandaten in dit filter)</h2>'
    + '<div class="wr-mandaat-grid"><div><div class="wr-sub">Verwachte transactiewaarde</div>' + wrEsc(bedragOf(tw, twBekend)) + '</div><div><div class="wr-sub">Verwachte omzet (fee)</div>' + wrEsc(bedragOf(fee, lijst.length - zonderFee)) + (zonderFee ? '<div class="wr-sub">' + zonderFee + ' zonder berekenbare fee</div>' : '') + '</div>'
    + '<div><div class="wr-sub">Gewogen omzetverwachting (succesfee × kans, vaste vergoedingen volledig)</div>' + wrEsc(bedragOf(gew, lijst.length - zonderKans)) + (zonderKans ? '<div class="wr-sub">' + zonderKans + ' zonder kans of fee, telt niet mee</div>' : '') + '</div>'
    + '<div><div class="wr-sub">Gefactureerd tot vandaag</div>' + wrEsc(bedragOf(gef, werkBekend)) + '</div><div><div class="wr-sub">Ontvangen tot vandaag</div>' + wrEsc(bedragOf(ont, werkBekend)) + '</div></div>'
    + (rijen ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Verwachte facturatiemaand</th><th>Mandaten</th><th>Verwachte omzet</th><th>Gewogen</th></tr></thead><tbody>' + rijen + '</tbody></table></div>' : '<div class="wr-sub">Nog geen verwachte facturatie: leg per mandaat bij Honoraria de afspraak en bij Verwachte transactie de closingmaand vast.</div>') + '</div>';
}
function wrNotitie(e, tid) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem);
  WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/notitie', { traject_id: tid, datum: f.elements.datum.value, tekst: f.elements.tekst.value, idem: idem }).then(function (r) { wrNa(r, 'Bespreekpunt vastgelegd.'); });
  return false;
}
function wrBesluit(e, tid) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem);
  WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/besluit', { traject_id: tid, tekst: f.elements.tekst.value, idem: idem }).then(function (r) { wrNa(r, 'Besluit vastgelegd.'); });
  return false;
}
function wrRag(e, tid, rev) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target; WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/rag', { traject_id: tid, status: f.elements.status.value, reden: f.elements.reden.value, rev: rev }).then(function (r) { wrNa(r, 'Status vastgelegd.'); });
  return false;
}
function wrRagTerug(tid, rev, el) {
  if (WR.bezig) return; WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/werkruimte/rag', { traject_id: tid, terug: true, rev: rev }).then(function (r) { wrNa(r, 'Status volgt weer het voorstel.'); });
}
function wrRagHistorie(tid) {
  wrApi('POST', '/mna/werkruimte/rag/historie', { traject_id: tid }).then(function (r) {
    var el = ge('wr-hist-' + tid); if (!el) return;
    var h = r.json.historie || [];
    el.innerHTML = h.length ? '<ul class="wr-besl">' + h.map(function (x) { return '<li>' + wrEsc(wrDatum(x.created_at)) + ': ' + wrEsc((WR_STATUS[x.van] || [x.van])[0]) + ' → ' + wrEsc((WR_STATUS[x.naar] || [x.naar])[0]) + ' <span class="wr-sub">(voorstel ' + wrEsc((WR_STATUS[x.voorstel] || [x.voorstel])[0]) + ', ' + wrEsc(x.door) + (x.reden ? ': ' + wrEsc(x.reden) : '') + ')</span></li>'; }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen statuswijzigingen.</div>';
  });
}
function wrInstellingen() { WR.instellen = !WR.instellen; wrTekenOverleg(); }
function wrInstellingenHtml(c) {
  return '<form class="wr-paneel wr-form" onsubmit="return wrInstellingenOpslaan(event)"><label>Frequentie <select name="frequentie">' + ['wekelijks', 'tweewekelijks', 'maandelijks'].map(function (s) { return '<option' + (c.frequentie === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>'
    + '<label>Dag <select name="dag">' + [1, 2, 3, 4, 5].map(function (d) { return '<option value="' + d + '"' + (c.dag === d ? ' selected' : '') + '>' + WR_DAGEN[d] + '</option>'; }).join('') + '</select></label>'
    + '<label>Tijd <input name="tijd" type="time" value="' + wrEsc(c.tijd || '10:00') + '"></label>'
    + '<label>Herinnering (uren vooraf) <input name="her" type="number" min="1" max="72" value="' + wrEsc(c.herinnering_uren || 24) + '"></label>'
    + '<label>Niet actueel na (dagen) <input name="stale" type="number" min="3" max="60" value="' + wrEsc(c.stale_dagen || 7) + '"></label>'
    + '<button class="btn btn-sm" type="submit">Opslaan</button></form>';
}
function wrInstellingenOpslaan(e) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target; WR.bezig = true;
  wrApi('POST', '/mna/werkruimte/overleg/instellingen', { frequentie: f.elements.frequentie.value, dag: Number(f.elements.dag.value), tijd: f.elements.tijd.value, herinnering_uren: Number(f.elements.her.value), stale_dagen: Number(f.elements.stale.value) }).then(function (r) { WR.instellen = r.status !== 200; wrNa(r, 'Overleginstellingen opgeslagen.'); });
  return false;
}
function wrAfronden(el) {
  if (WR.bezig || !window.confirm('Overleg afronden? Iedereen krijgt de eigen nieuwe acties op het dashboard; de teller "sinds vorig overleg" begint opnieuw.')) return;
  WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/werkruimte/overleg/afronden', {}).then(function (r) { if (r.status === 200) WR.afronding = r.json; wrNa(r, 'Overleg afgerond.'); });
}

// ── KantoorCockpit en koppeling (WF-J/T) ──
function wrLaadCockpit() {
  var tok = G.token;
  Promise.all([wrApi('GET', '/mna/werkruimte/cockpit'), wrApi('GET', '/mna/koppeling'), wrApi('GET', wrPcPad())]).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.cockpit = r[0].status === 200 ? r[0].json : { fout: r[0].json.error || ('HTTP ' + r[0].status), status: r[0].status };
    WR.koppeling = r[1].status === 200 ? r[1].json : null;
    // KOPPELINGEN-1211 (acceptatie Marcel): de pagina Koppelingen hangt alleen af van haar eigen verzoek, niet van de cockpit.
    WR.koppelingFout = r[1].status === 200 ? null : { status: r[1].status, fout: (r[1].json && r[1].json.error) || '' };
    WR.pc = r[2].status === 200 ? r[2].json : { fout: r[2].json.error || ('HTTP ' + r[2].status), status: r[2].status };
    if (VIEW === 'wr-cockpit') wrTekenCockpit();
    if (VIEW === 'wr-koppelingen') wrTekenKoppelingen();
  });
}
function wrBedrag(v) { return v && v.bedrag !== null && v.bedrag !== undefined ? wrEsc(wrEuro(v.bedrag)) : '<span class="wr-sub">niet beschikbaar</span>'; }
function wrTekenCockpit() {
  var c = WR.cockpit, h = '<div class="wr-kop"><h1 class="wr-titel">Pipeline en forecast</h1><div class="wr-sub">Financiële stand en verwachte fees per mandaat. Elke waarde toont waar hij vandaan komt; wat niet bekend is, staat er als niet beschikbaar.</div></div>';
  if (!c) { wrPagina('cockpit', h + '<div class="wr-leeg">Laden…</div>'); return; }
  if (c.fout) { wrPagina('cockpit', h + '<div class="wr-melding ' + (c.status === 403 ? 'wr-oranje-bg' : 'wr-rood-bg') + '">' + wrEsc(c.status === 403 ? 'Je hebt nog geen toegang tot Pipeline en forecast. De kantooreigenaar kent dit recht toe bij Kantoorbeheer, Medewerkers.' : c.fout) + '</div>'); return; }
  var pcH = wrPcHtml(), metTabs = pcH.indexOf('data-pc-tab=') >= 0;
  h += pcH + (metTabs ? wrPcO('mandaten') : '');
  var v = c.verbinding;
  h += '<h2 class="wr-h" style="margin-top:1.2rem">Stand per mandaat uit je financiële pakket</h2><div class="wr-paneel wr-verbinding"><b>Financieel pakket:</b> ' + (v && v.status === 'actief' ? wrEsc(v.label) + (v.simulatie ? ' <span class="wr-label wr-oranje">Simulatie</span>' : '') + ' · laatste synchronisatie ' + (v.laatste_succes ? wrEsc(wrDatum(v.laatste_succes)) : 'nog niet') + (v.laatste_fout ? ' <span class="wr-label wr-rood">' + wrEsc(v.laatste_fout) + '</span>' : '') : 'geen koppeling actief')
    + (c.niet_gekoppelde_facturen ? ' · <span class="wr-label wr-oranje">' + c.niet_gekoppelde_facturen + ' facturen nog niet aan een mandaat gekoppeld</span>' : '') + '</div>';
  var tot = { fee: 0, gef: 0, ont: 0, open: 0 };
  h += '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Mandaat</th><th>Verwachte fee</th><th>Boekhoudkundig OHW</th><th>Gefactureerd</th><th>Ontvangen</th><th>Openstaand</th></tr></thead><tbody>'
    + c.mandaten.map(function (m) {
      ['verwachte_fee:fee', 'gefactureerd:gef', 'ontvangen:ont', 'openstaand:open'].forEach(function (p) { var a = p.split(':'); if (m[a[0]] && m[a[0]].bedrag) tot[a[1]] += m[a[0]].bedrag; });
      var cel = function (v2) { return '<td>' + wrBedrag(v2) + '<div class="wr-bron">' + wrEsc(v2.bron) + (v2.moment ? ' · closing verwacht ' + wrEsc(v2.moment) : '') + '</div></td>'; };
      return '<tr><td>' + wrEsc(m.naam) + '<div class="wr-sub">' + wrEsc(m.type) + '</div></td>' + cel(m.verwachte_fee) + cel(m.boekhoudkundig_ohw) + cel(m.gefactureerd) + cel(m.ontvangen) + cel(m.openstaand) + '</tr>';
    }).join('') + '</tbody><tfoot><tr><th>Totaal</th><th>' + wrEsc(wrEuro(tot.fee)) + '</th><th><span class="wr-sub">–</span></th><th>' + wrEsc(wrEuro(tot.gef)) + '</th><th>' + wrEsc(wrEuro(tot.ont)) + '</th><th>' + wrEsc(wrEuro(tot.open)) + '</th></tr></tfoot></table></div>';
  h += '<div class="wr-sub">Een koppeling met je financiële pakket is optioneel; je beheert hem onder Kantoorbeheer, <button type="button" class="wr-link" onclick="wrToon(\'koppelingen\')">Koppelingen</button>.</div>';
  if (metTabs) h += '</div>';
  wrPagina('cockpit', h);
  wrPcAlleenLezen();
}
// KVM-040: wie alleen inzage heeft, ziet dezelfde cijfers maar kan niets wijzigen. De server weigert schrijven; dit scherm toont
// daarom geen invoer die niet werkt. Boekjaar, tabbladen, details en scenario (wordt nooit opgeslagen) blijven bruikbaar.
function wrPcAlleenLezen() {
  if (!WR.pc || WR.pc.mag_wijzigen !== false) return;
  var tabs = document.querySelector('[data-testid="pc-tabs"]');
  if (tabs) tabs.insertAdjacentHTML('beforebegin', '<div class="wr-sub" data-testid="pc-alleen-inzage">Je hebt inzage in de financiële gegevens van het kantoor. Wijzigen kan een collega met dat recht.</div>');
  document.querySelectorAll('[data-testid="pc-handmatig"],[data-testid="pc-import"]').forEach(function (x) { x.remove(); });
  document.querySelectorAll('[onchange^="wrPcUitval"],[onchange^="wrPcOnderdeel"],#wr-pc-termijn,#wr-pc-saldo,#wr-pc-saldodatum,[data-testid="pc-liquiditeit"] .wr-form input,[data-testid="pc-liquiditeit"] .wr-form select').forEach(function (x) { x.disabled = true; });
  document.querySelectorAll('[onclick^="wrPcInstellingen"],[onclick^="wrPcUitval"],[onclick^="wrPcOnderdeel"]').forEach(function (x) { x.remove(); });
}
// Het fictieve demonstratiepakket alleen op staging en lokaal, nooit in de echte (productie)omgeving (acceptatie 03-12).
function wrAdapterToegestaan(a, worker) { var w = worker !== undefined ? worker : (typeof WORKER === 'string' ? WORKER : ''); return !a.simulatie || /staging|localhost|127\.0\.0\.1/.test(String(w)); }
function wrTekenKoppelingen() {
  var h = '<div class="wr-kop"><h1 class="wr-titel">Koppelingen</h1><div class="wr-sub">Optioneel. KVM werkt ook zonder koppeling: honoraria, facturen en betalingen leg je dan vast bij Honoraria per mandaat.</div></div>';
  var kf = WR.koppelingFout;
  if (WR.koppeling) h += wrKoppelingHtml();
  else if (!kf) h += '<div class="wr-leeg">Laden…</div>';
  else if (kf.status === 403) h += '<div class="wr-melding wr-oranje-bg">Koppelingen beheert de kantooreigenaar.</div>';
  else h += '<div class="wr-paneel"><div class="wr-sub">De status van je koppeling kon nu niet worden opgehaald' + (kf.status === 0 ? ' (geen verbinding met de server)' : '') + '. Er is niets gewijzigd. Zonder koppeling werkt KVM gewoon door.</div><div class="wr-balk"><button type="button" class="btn-outline wr-klein" onclick="wrHerlaadKoppelingen()">Opnieuw proberen</button></div></div>';
  wrPagina('koppelingen', h);
}
function wrLaadKoppelingen() { wrLaadCockpit(); }
function wrHerlaadKoppelingen() { WR.koppeling = null; WR.koppelingFout = null; wrTekenKoppelingen(); wrLaadCockpit(); }
function wrKoppelingHtml() {
  var k = WR.koppeling; if (!k) return '';
  var v = k.verbinding, actief = v && v.status === 'actief';
  var h = '<div class="wr-paneel"><h2 class="wr-h">Koppeling met je financiële pakket</h2><div class="wr-sub">Alleen lezen: KVM leest debiteuren, facturen, creditnota’s en betalingen. Je pakket blijft de bron; KVM boekt niets. Elke debiteur koppel je zelf aan een mandaat.</div>';
  var pakketten = k.adapters.filter(function (a) { return wrAdapterToegestaan(a); });
  if (v && v.status === 'niet_beschikbaar') {
    // Review 03-12 (MAJOR-1): een eerdere verbinding met een pakket dat hier niet beschikbaar is (demonstratiepakket) telt niet mee.
    h += '<div class="wr-melding wr-oranje-bg">De eerder gekoppelde ' + wrEsc(v.label || 'koppeling') + ' is in deze omgeving niet beschikbaar en telt nergens mee. Koppel hem los om een ander pakket te kiezen.</div><div class="wr-balk"><button class="btn-outline" type="button" onclick="wrKoppel(\'loskoppelen\',this)">Loskoppelen</button></div>';
  } else if (!actief && !pakketten.length) {
    h += '<div class="wr-sub">Er is nog geen pakket voor je kantoor beschikbaar. Koppelingen met echte pakketten (zoals AFAS) worden per kantoor geactiveerd zodra de toegang is geregeld.</div>';
  } else if (!actief) {
    h += '<div class="wr-form"><label>Pakket <select id="wr-adapter">' + k.adapters.filter(function (a) { return wrAdapterToegestaan(a); }).map(function (a) { return '<option value="' + wrEsc(a.id) + '">' + wrEsc(a.label) + (a.simulatie ? ' (simulatie)' : '') + '</option>'; }).join('') + '</select></label><button class="btn btn-sm" type="button" onclick="wrKoppel(\'verbinden\',this)">Verbinden</button></div>'
      + '<div class="wr-sub">Koppelingen met echte pakketten (zoals AFAS) worden per kantoor geactiveerd zodra de toegang is geregeld.</div>';
  } else {
    h += '<div class="wr-balk"><button class="btn btn-sm" type="button" onclick="wrKoppel(\'synchroniseren\',this)">Nu synchroniseren</button><button class="btn-outline" type="button" onclick="wrKoppel(\'loskoppelen\',this)">Loskoppelen</button></div>';
    h += '<h3 class="wr-h3">Debiteuren koppelen aan een mandaat</h3>' + (k.debiteuren.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Debiteur</th><th>Mandaat</th></tr></thead><tbody>' + k.debiteuren.map(function (d) {
      return '<tr><td>' + wrEsc(d.naam) + ' <span class="wr-sub">' + wrEsc(d.extern_id) + '</span></td><td><select aria-label="Mandaat voor ' + wrEsc(d.naam) + '" data-ext="' + wrEsc(d.extern_id) + '" onchange="wrMap(this.getAttribute(\'data-ext\'),this.value,this)"><option value="">Niet gekoppeld</option>' + k.mandaten.map(function (m) { return '<option value="' + wrEsc(m.id) + '"' + (d.traject_id && String(d.traject_id).toUpperCase() === String(m.id).toUpperCase() ? ' selected' : '') + '>' + wrEsc(m.naam) + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="wr-leeg">Nog geen debiteuren; synchroniseer eerst.</div>');
  }
  if (k.sync_log && k.sync_log.length) h += '<h3 class="wr-h3">Synchronisaties</h3><ul class="wr-besl">' + k.sync_log.map(function (l) { return '<li>' + wrEsc(wrDatum(l.gestart)) + ': <span class="wr-label ' + (l.status === 'geslaagd' ? 'wr-groen' : l.status === 'bezig' ? 'wr-blauw' : 'wr-rood') + '">' + wrEsc(l.status) + '</span> ' + (l.nieuw || 0) + ' nieuw, ' + (l.gewijzigd || 0) + ' gewijzigd, ' + (l.ongewijzigd || 0) + ' ongewijzigd' + (l.afwijkingen && l.afwijkingen.length ? '<div class="wr-sub">Afwijkingen: ' + wrEsc(l.afwijkingen.join('; ')) + '</div>' : '') + '</li>'; }).join('') + '</ul>';
  return h + '</div>';
}
function wrKoppel(actie, el) {
  if (WR.bezig) return;
  if (actie === 'loskoppelen' && !window.confirm('Koppeling loskoppelen? Er wordt niet meer gesynchroniseerd; eerder gelezen gegevens blijven als historie bewaard.')) return;
  WR.bezig = true; el.disabled = true; el.textContent = actie === 'synchroniseren' ? 'Bezig met synchroniseren…' : 'Bezig…';
  var body = actie === 'verbinden' ? { systeem: (ge('wr-adapter') || {}).value } : {};
  wrApi('POST', '/mna/koppeling/' + actie, body).then(function (r) {
    WR.bezig = false;
    wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? (actie === 'synchroniseren' ? 'Gesynchroniseerd: ' + r.json.nieuw + ' nieuw, ' + r.json.gewijzigd + ' gewijzigd, ' + r.json.ongewijzigd + ' ongewijzigd' + (r.json.afwijkingen && r.json.afwijkingen.length ? '; ' + r.json.afwijkingen.length + ' afwijking(en), zie het log.' : '.') : actie === 'verbinden' ? 'Verbonden.' : 'Losgekoppeld.') : (r.json.error || 'Dat lukte niet.'));
    wrLaadCockpit();
  });
}
function wrMap(ext, tid, el) {
  if (WR.bezig) return; WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/koppeling/mapping', { extern_id: ext, traject_id: tid || null }).then(function (r) { WR.bezig = false; wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Koppeling opgeslagen.' : (r.json.error || 'Dat lukte niet.')); wrLaadCockpit(); });
}

// ── KVM-036 financiële partnercockpit (GO 02-12-2026; KVM-017 gaat hierin op) ──
// Inkomstenforecast per opdracht uit Honoraria, budget en realisatie (import), liquiditeit, forecastversies en scenario's.
// Alle rekenregels en rechten staan in de backend (worker/76); dit scherm toont en legt vast.
var WR_PC_KLASSE = { zeker: 'Zeker', contractueel: 'Contractueel', verwacht: 'Verwacht' };
var WR_PC_VELD = { kans_pct: 'Kans op closing', verwacht_closing: 'Verwachte closing', uitval_pct: 'Kans op uitval' };
var WR_MND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
function wrMaand(m) { var d = String(m || '').split('-'); return d.length === 2 ? WR_MND[Number(d[1]) - 1] + ' ' + d[0] : wrEsc(m); }
function wrPcPad() {
  var q = [], sc = WR.pcScen || {};
  if (WR.pcJaar) q.push('jaar=' + encodeURIComponent(WR.pcJaar));
  var s = Object.keys(sc).map(function (id) { return id + ':' + sc[id]; });
  if (s.length) q.push('scenario=' + encodeURIComponent(s.join(',')));
  return '/mna/partnercockpit' + (q.length ? '?' + q.join('&') : '');
}
function wrLaadPc() {
  var tok = G.token;
  wrApi('GET', wrPcPad()).then(function (r) { if (!wrZelfdeSessie(tok)) return; WR.pc = r.status === 200 ? r.json : { fout: r.json.error || ('HTTP ' + r.status), status: r.status }; if (VIEW === 'wr-cockpit') wrTekenCockpit(); });
}
function wrE(n) { return n === null || n === undefined ? '<span class="wr-sub">–</span>' : wrEsc(wrEuro(n)); }
function wrAfw(n) { return n === null || n === undefined ? '<span class="wr-sub">–</span>' : '<span class="wr-label ' + (n >= 0 ? 'wr-groen' : 'wr-rood') + '">' + (n >= 0 ? '+' : '−') + ' ' + wrEsc(wrEuro(Math.abs(n))) + '</span>'; }
// UX (werkregel 71, nachtopdracht 10/11-12): de partnercockpit in tabbladen i.p.v. zes onder elkaar gestapelde secties.
// Wisselen toont/verbergt alleen (geen hertekening), dus ingevulde velden blijven staan; de keuze blijft bewaard.
var WR_PC_TABS = [['overzicht', 'Overzicht'], ['forecast', 'Forecast en liquiditeit'], ['opdrachten', 'Per opdracht'], ['budget', 'Budget, import en versies'], ['mandaten', 'Stand per mandaat']];
function wrPcTab() { var t = WR.pcTab; return WR_PC_TABS.some(function (x) { return x[0] === t; }) ? t : 'overzicht'; }
function wrPcO(t) { return '<div class="wr-pc-tab" data-pc-tab="' + t + '"' + (t === wrPcTab() ? '' : ' hidden') + '>'; }
function wrPcTabsHtml() {
  var a = wrPcTab();
  return '<div class="kd-tabs" role="tablist" aria-label="Onderdelen van pipeline en forecast" data-testid="pc-tabs">' + WR_PC_TABS.map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (t[0] === a ? ' kd-actief' : '') + '" data-pc-knop="' + t[0] + '" aria-selected="' + (t[0] === a) + '" onclick="wrPcKiesTab(this.dataset.pcKnop)">' + t[1] + '</button>'; }).join('') + '</div>';
}
function wrPcKiesTab(t) {
  WR.pcTab = t;
  document.querySelectorAll('[data-pc-tab]').forEach(function (el) { el.hidden = el.getAttribute('data-pc-tab') !== t; });
  document.querySelectorAll('[data-pc-knop]').forEach(function (b) { var aan = b.getAttribute('data-pc-knop') === t; b.classList.toggle('kd-actief', aan); b.setAttribute('aria-selected', String(aan)); });
}
function wrPcHtml() {
  var p = WR.pc;
  if (!p) return '<div class="wr-paneel"><div class="wr-leeg">Financiële partnercockpit laden…</div></div>';
  if (p.fout) return p.status === 403 ? '' : '<div class="wr-melding wr-rood-bg">' + wrEsc(p.fout) + '</div>';
  var h = '';
  var scen = Object.keys(WR.pcScen || {}).length;
  if (scen && p.basis) {
    h += '<div class="wr-melding wr-oranje-bg" data-testid="pc-scenario">Scenario actief: risicogewogen ' + wrE(p.totaal.gewogen) + ' tegenover ' + wrE(p.basis.totaal.gewogen) + ' zonder scenario (verschil ' + wrAfw(Math.round((p.totaal.gewogen - p.basis.totaal.gewogen) * 100) / 100) + '). Het scenario wordt niet opgeslagen. <button type="button" class="btn-outline wr-klein" onclick="wrPcScenarioWis()">Terug naar de basis</button></div>';
  }
  h += wrPcTabsHtml() + wrPcO('overzicht');
  // Kerncijfers: budget vs realisatie YTD vs jaarforecast.
  var bjS = (p.boekjaar && p.boekjaar.start_maand > 1 && Array.isArray(p.boekjaar.maanden) && p.boekjaar.maanden.length) ? p.boekjaar.start_maand : 1;
  var o = p.overzicht, jaren = [p.jaar - 1, p.jaar, p.jaar + 1].filter(function (j) { return j <= new Date().getFullYear() + 1; });
  h += '<div class="wr-paneel" data-testid="pc-kerncijfers"><div class="wr-balk"><h2 class="wr-h" style="margin:0">Kerncijfers</h2><span class="wr-spacer"></span><label>Boekjaar <select aria-label="Jaar" onchange="WR.pcJaar=Number(this.value);wrLaadPc()">' + jaren.map(function (j) { return '<option value="' + j + '"' + (j === p.jaar ? ' selected' : '') + '>' + wrEsc(bjS > 1 ? j + '/' + (j + 1) : String(j)) + '</option>'; }).join('') + '</select></label></div>'
    + (bjS > 1 ? '<div class="wr-sub" data-testid="pc-boekjaar">Boekjaar ' + wrEsc(p.boekjaar.label) + ': ' + wrMaand(p.boekjaar.maanden[0]) + ' tot en met ' + wrMaand(p.boekjaar.maanden[p.boekjaar.maanden.length - 1]) + '.</div>' : '');
  var rij = function (naam, x, resultaat) {
    return '<tr><th scope="row">' + naam + '</th><td>' + wrE(x.budget_ytd) + '</td><td>' + wrE(x.realisatie_ytd) + (x.afsluitmaand ? '<div class="wr-bron">t/m ' + wrMaand(x.afsluitmaand) + '</div>' : '') + '</td><td>' + wrAfw(resultaat ? null : x.afwijking_ytd) + '</td><td>' + wrE(x.budget_jaar) + '</td><td><b>' + wrE(x.jaarforecast) + '</b></td><td>' + wrAfw(x.afwijking_jaar) + '</td></tr>';
  };
  h += '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th></th><th>Budget t/m nu</th><th>Realisatie t/m nu</th><th>Afwijking</th><th>Budget jaar</th><th>Verwacht jaar</th><th>Afwijking</th></tr></thead><tbody>'
    + rij('Opbrengsten', o.opbrengsten) + rij('Kosten', o.kosten)
    + '<tr><th scope="row">Resultaat</th><td></td><td></td><td></td><td>' + wrE(o.resultaat.budget_jaar) + (o.resultaat.marge_budget !== null ? '<div class="wr-bron">marge ' + wrEsc(o.resultaat.marge_budget) + '%</div>' : '') + '</td><td><b>' + wrE(o.resultaat.jaarforecast) + '</b>' + (o.resultaat.marge_forecast !== null ? '<div class="wr-bron">marge ' + wrEsc(o.resultaat.marge_forecast) + '%</div>' : '') + '</td><td>' + wrAfw(o.resultaat.afwijking_jaar) + '</td></tr>'
    + '</tbody></table></div>';
  var kc = (p.cfg && Array.isArray(p.cfg.kosten_categorieen)) ? p.cfg.kosten_categorieen : [];
  if (kc.length) {
    var kcB = kc.filter(function (x) { return x.budget_jaar !== null && x.budget_jaar !== undefined; }), kcS = Math.round(kcB.reduce(function (a, x) { return a + Number(x.budget_jaar); }, 0) * 100) / 100;
    var kbJ = o.kosten && o.kosten.budget_jaar;
    h += '<div class="wr-sub" data-testid="pc-kostencategorieen">Kostencategorieën (uitsplitsing, niet opgeteld bij het kostenbudget): ' + kc.map(function (x) { return wrEsc(x.naam) + ' ' + (x.budget_jaar === null || x.budget_jaar === undefined ? 'onbekend' : wrE(x.budget_jaar)); }).join(' · ')
      + '. ' + (kcB.length < kc.length ? 'Niet alle categorieën hebben een budget, dus de som is niet compleet.' : (kbJ === null || kbJ === undefined ? 'Er is geen kostenbudget voor dit boekjaar om mee te vergelijken.' : 'Som ' + wrE(kcS) + ' tegenover kostenbudget jaar ' + wrE(kbJ) + (Math.abs(kcS - kbJ) < 0.005 ? ': sluit aan.' : ' (categorieën ' + (kcS > kbJ ? 'hoger' : 'lager') + ' met ' + wrEsc(wrEuro(Math.round(Math.abs(kcS - kbJ) * 100) / 100)) + ').'))) + '</div>';
  }
  var ov = o.overig || {};
  h += '<div class="wr-sub">Ook geïmporteerd t/m nu: facturatie ' + wrE(ov.facturatie && ov.facturatie.realisatie_ytd) + ' · ontvangsten ' + wrE(ov.ontvangsten && ov.ontvangsten.realisatie_ytd) + ' · uitgaven ' + wrE(ov.uitgaven && ov.uitgaven.realisatie_ytd) + '. Een maand telt als realisatie zodra die is geïmporteerd; daarna rekent de cockpit met de risicogewogen honoraria en het kostenbudget.</div>';
  if (o.signalen && o.signalen.length) h += '<ul class="wr-besl" style="margin-top:.5rem">' + o.signalen.map(function (x) { return '<li><span class="wr-label wr-oranje">Let op</span> ' + wrEsc(x) + '</li>'; }).join('') + '</ul>';
  h += '</div>';
  h += '</div>' + wrPcO('forecast');
  // Inkomstenforecast.
  var t = p.totaal;
  h += '<div class="wr-paneel" data-testid="pc-forecast"><h2 class="wr-h">Inkomstenforecast honoraria</h2><div class="wr-sub">Uit de honorariumafspraken per opdracht. Zeker = al verschuldigd (wordt nooit afgewaardeerd). Contractueel = nog te verdienen retainers, gewogen met de kans op tussentijdse uitval. Verwacht = succesfee bij de verwachte closing, gewogen met de kans op closing.</div>'
    + '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Zeker</th><th>Contractueel</th><th>Verwacht</th><th>Risicogewogen totaal</th><th>Pipeline ongewogen</th><th>Pipeline gewogen</th><th>Achterstallig te ontvangen</th></tr></thead><tbody><tr><td>' + wrE(t.zeker) + '</td><td>' + wrE(t.contractueel) + '</td><td>' + wrE(t.verwacht) + '</td><td><b>' + wrE(t.gewogen) + '</b>' + (t.gewogen_volledig ? '' : '<div class="wr-bron">zonder succesfees waarvan de kans ontbreekt</div>') + '</td><td>' + wrE(p.pipeline.ongewogen) + '</td><td>' + wrE(p.pipeline.gewogen) + '</td><td>' + wrE(p.achterstallig) + '</td></tr></tbody></table></div>';
  h += '<h3 class="wr-h3">Per maand (komende twaalf maanden)</h3><div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="pc-maanden"><thead><tr><th>Maand</th><th>Zeker</th><th>Contractueel</th><th>Verwacht</th><th>Risicogewogen</th><th>Verwachte ontvangsten</th></tr></thead><tbody>'
    + p.maanden_vooruit.map(function (m) { return '<tr><td>' + wrMaand(m.maand) + '</td><td>' + wrE(m.zeker) + '</td><td>' + wrE(m.contractueel) + '</td><td>' + wrE(m.verwacht) + '</td><td>' + wrE(m.gewogen) + (m.gewogen_volledig ? '' : ' <span class="wr-label wr-oranje">kans ontbreekt</span>') + '</td><td>' + wrE(m.ontvangst_gewogen) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
  h += '</div>' + wrPcO('opdrachten');
  // Per opdracht.
  h += '<div class="wr-paneel" data-testid="pc-opdrachten"><h2 class="wr-h">Per opdracht</h2><div class="wr-sub">Kans op closing en verwachte closing pas je aan in het OHW-overleg; de kans op tussentijdse uitval hier. Elke wijziging komt in de historie.</div>';
  if (!p.opdrachten.length) h += '<div class="wr-leeg">Nog geen lopende opdrachten.</div>';
  else h += '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Opdracht</th><th>Closing</th><th>Kans op uitval</th><th>Zeker</th><th>Contractueel</th><th>Verwacht</th><th>Gewogen</th><th>Scenario</th></tr></thead><tbody>'
    + p.opdrachten.map(function (x) {
      var sv = (WR.pcScen || {})[x.id] || '';
      var r = '<tr data-id="' + wrEsc(x.id) + '"><td><b>' + wrEsc(x.naam) + '</b><div class="wr-sub">' + wrEsc(x.type) + '</div>'
        + (x.signalen.length ? '<div class="wr-bron">' + x.signalen.map(wrEsc).join('<br>') + '</div>' : '')
        + '<button type="button" class="wr-link wr-klein" data-id="' + wrEsc(x.id) + '" onclick="wrPcDetail(this.dataset.id)">' + ((WR.pcOpen || {})[x.id] ? 'Minder' : 'Details en historie') + '</button></td>'
        + '<td>' + (x.verwacht_closing ? wrMaand(x.verwacht_closing) : '<span class="wr-sub">onbekend</span>') + '<div class="wr-sub">kans ' + (x.kans_pct === null ? 'onbekend' : x.kans_pct + '%') + '</div></td>'
        + '<td><span class="wr-form" style="margin:0"><input type="number" min="0" max="100" step="1" style="width:4.5rem" aria-label="Kans op uitval voor ' + wrEsc(x.naam) + '" value="' + (x.uitval_pct === null ? '' : x.uitval_pct) + '" data-id="' + wrEsc(x.id) + '" data-rev="' + x.uitval_rev + '" onchange="wrPcUitval(this)"> %</span></td>'
        + '<td>' + wrE(x.totaal.zeker) + '</td><td>' + wrE(x.totaal.contractueel) + '</td><td>' + wrE(x.totaal.verwacht) + '</td><td><b>' + wrE(x.totaal.gewogen) + '</b></td>'
        + '<td><select aria-label="Scenario voor ' + wrEsc(x.naam) + '" data-id="' + wrEsc(x.id) + '" onchange="wrPcScenario(this)">' + [['', 'Basis'], ['schuif:1', 'Schuift 1 maand'], ['schuif:3', 'Schuift 3 maanden'], ['schuif:6', 'Schuift 6 maanden'], ['weg', 'Valt weg']].map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === sv ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></td></tr>';
      if ((WR.pcOpen || {})[x.id]) r += '<tr><td colspan="8">' + wrPcDetailHtml(x) + '</td></tr>';
      return r;
    }).join('') + '</tbody></table></div>';
  h += '</div>';
  h += '</div>' + wrPcO('forecast');
  // Liquiditeit.
  var cfg = p.cfg;
  h += '<div class="wr-paneel" data-testid="pc-liquiditeit"><h2 class="wr-h">Liquiditeit per maand</h2><div class="wr-sub">In: verwachte ontvangsten van honoraria (risicogewogen, na de betaaltermijn). Uit: het kostenbudget van die maand. Ontbreekt het budget voor een maand, dan blijft het saldo vanaf die maand open.</div>'
    + '<div class="wr-form"><label>Standaard betaaltermijn (dagen) <input type="number" min="0" max="365" id="wr-pc-termijn" value="' + cfg.betaaltermijn_dagen + '" style="width:6rem"></label><label>Banksaldo <input type="number" step="0.01" id="wr-pc-saldo" value="' + (cfg.startsaldo === null ? '' : cfg.startsaldo) + '" style="width:9rem"></label><label>Op datum <input type="date" id="wr-pc-saldodatum" value="' + wrEsc(cfg.startsaldo_datum || '') + '"></label><button type="button" class="btn btn-sm" data-rev="' + cfg.rev + '" onclick="wrPcInstellingen(this)">Opslaan</button></div>'
    + '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Maand</th><th>Ontvangsten</th><th>Uitgaven (budget)</th><th>Netto</th><th>Saldo</th></tr></thead><tbody>'
    + p.liquiditeit.map(function (m) { return '<tr><td>' + wrMaand(m.maand) + '</td><td>' + wrE(m.ontvangsten) + '</td><td>' + (m.uitgaven === null ? '<span class="wr-label wr-oranje">geen budget</span>' : wrE(m.uitgaven)) + '</td><td>' + wrE(m.netto) + '</td><td>' + wrE(m.saldo) + '</td></tr>'; }).join('') + '</tbody></table></div>'
    + (cfg.startsaldo === null ? '<div class="wr-sub">Vul je banksaldo in om het verwachte saldo per maand te zien.</div>' : '') + '</div>';
  h += '</div>' + wrPcO('budget');
  // Forecastversies en betrouwbaarheid.
  h += '<div class="wr-paneel" data-testid="pc-versies"><h2 class="wr-h">Forecastversies en betrouwbaarheid</h2><div class="wr-sub">Elke maand wordt de forecast bij de eerste keer openen vastgelegd en daarna niet meer gewijzigd. Achteraf zie je hoe dicht de voorspelling bij de werkelijke honoraria lag.</div>'
    + (p.snapshots.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Versie</th><th>Verwachte opbrengsten jaar</th><th>Verwacht resultaat jaar</th><th>Pipeline gewogen</th><th>Vastgelegd</th></tr></thead><tbody>' + p.snapshots.map(function (s) { return '<tr><td>' + wrMaand(s.maand) + '</td><td>' + wrE(s.jaar && s.jaar.opbrengsten) + '</td><td>' + wrE(s.jaar && s.jaar.resultaat) + '</td><td>' + wrE(s.pipeline && s.pipeline.gewogen) + '</td><td>' + wrEsc(wrDatum(s.gemaakt_op)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="wr-leeg">Nog geen vastgelegde versies.</div>')
    + (p.accuracy.length ? '<h3 class="wr-h3">Voorspeld tegen werkelijk</h3><div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Maand</th><th>Laatste voorspelling (gewogen)</th><th>Werkelijk honoraria</th><th>Afwijking</th><th>Nauwkeurigheid</th><th>Omzet (import)</th></tr></thead><tbody>' + p.accuracy.map(function (a) { var l = a.versies[a.versies.length - 1]; return '<tr><td>' + wrMaand(a.maand) + '</td><td>' + wrE(l && l.gewogen) + '<div class="wr-bron">versie ' + wrMaand(l && l.versie) + (a.versies.length > 1 ? ', ' + a.versies.length + ' versies' : '') + '</div></td><td>' + wrE(a.werkelijk_honoraria) + '</td><td>' + wrAfw(a.afwijking) + '</td><td>' + (a.nauwkeurigheid_pct === null ? '–' : wrEsc(a.nauwkeurigheid_pct) + '%') + '</td><td>' + wrE(a.werkelijk_omzet) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="wr-sub">De vergelijking verschijnt zodra een maand met een vastgelegde versie voorbij is.</div>') + '</div>';
  h += wrPcHandmatigHtml(p);
  h += wrPcImportHtml(p);
  return h + '</div>';
}
// Handmatige invoer per maand: budget of realisatie zonder bestand (KVM-036). Leeg veld = die maandwaarde wissen.
var WR_PC_RL = { omzet: 'Omzet', facturatie: 'Facturatie', ontvangsten: 'Ontvangsten', kosten: 'Kosten', uitgaven: 'Uitgaven', opbrengsten: 'Opbrengsten' };
function wrPcHandmatigHtml(p) {
  var hm = WR.pcHm || (WR.pcHm = { soort: 'budget', maand: new Date().toISOString().slice(0, 7), idem: wrIdem() });
  var keuzes = p.reeks_keuzes[hm.soort] || [], bestaand = (p.reeksen && p.reeksen[hm.soort]) || {};
  // De cockpit laadt de maanden van (jaar-1) t/m (jaar+1). Daarbuiten kennen we de huidige waarden niet: dan niet bewerken.
  var jr = Number(String(hm.maand).slice(0, 4)), inVenster = jr >= p.jaar - 1 && jr <= p.jaar + 1;
  var h = '<div class="wr-paneel" data-testid="pc-handmatig"><h2 class="wr-h">Budget en realisatie handmatig invullen</h2><div class="wr-sub">Zonder boekhoudexport: vul per maand de bedragen in. Alleen wat je wijzigt wordt opgeslagen; maak je een veld leeg, dan wis je die maandwaarde.</div>'
    + '<div class="wr-form"><label>Soort <select aria-label="Soort handmatige invoer" onchange="wrPcHmZet(\'soort\',this.value,this)"><option value="budget"' + (hm.soort === 'budget' ? ' selected' : '') + '>Budget</option><option value="realisatie"' + (hm.soort === 'realisatie' ? ' selected' : '') + '>Realisatie</option></select></label>'
    + '<label>Maand <input type="month" aria-label="Maand handmatige invoer" value="' + wrEsc(hm.maand) + '" onchange="wrPcHmZet(\'maand\',this.value,this)"></label></div>';
  if (!inVenster) return h + '<div class="wr-melding wr-oranje-bg" data-testid="pc-handmatig-venster">De waarden van ' + wrEsc(wrMaand(hm.maand)) + ' zijn niet geladen. Kies bij Kerncijfers het jaar ' + (jr || '') + ' om deze maand te bewerken.</div></div>';
  h += '<div class="wr-form">' + keuzes.map(function (r) { var v = bestaand[r] && bestaand[r][hm.maand], vs = v === undefined || v === null ? '' : kvmBedragTekst(v); return '<label>' + (WR_PC_RL[r] || wrEsc(r)) + ' <input ' + kvmBedragVeld('') + ' data-reeks="' + wrEsc(r) + '" data-vorig="' + wrEsc(vs) + '" aria-label="' + (WR_PC_RL[r] || wrEsc(r)) + ' ' + wrEsc(hm.maand) + '" value="' + wrEsc(vs) + '" style="width:9rem"></label>'; }).join('') + '</div>';
  if (hm.fouten && hm.fouten.length) h += '<div class="wr-melding wr-rood-bg" data-testid="pc-handmatig-fout"><b>Niet opgeslagen; er is niets gewijzigd.</b><ul class="wr-besl">' + hm.fouten.map(function (f) { return '<li>' + wrEsc(f) + '</li>'; }).join('') + '</ul></div>';
  return h + '<div class="wr-balk"><button type="button" class="btn btn-sm" onclick="wrPcHmOpslaan(this)">Opslaan</button></div></div>';
}
// Gewijzigde velden van het handmatige paneel (getypt maar niet opgeslagen).
function wrPcHmGewijzigd() { var p = document.querySelector('[data-testid="pc-handmatig"]'), n = 0; if (p) p.querySelectorAll('input[data-reeks]').forEach(function (i) { if (i.value !== i.getAttribute('data-vorig') || (i.validity && i.validity.badInput)) n++; }); return n; }
function wrPcHmZet(k, v, el) {
  if (wrPcHmGewijzigd() && !window.confirm('Je hebt bedragen ingevuld die nog niet zijn opgeslagen. Doorgaan zonder opslaan?')) { if (el) el.value = WR.pcHm[k]; return; }
  WR.pcHm[k] = v; WR.pcHm.fouten = null; WR.pcHm.idem = wrIdem(); wrTekenCockpit();
}
function wrPcHmOpslaan(el) {
  if (WR.bezig) return; var hm = WR.pcHm, tok = G.token;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(hm.maand || '')) { hm.fouten = ['Kies een maand.']; wrTekenCockpit(); return; }
  var paneel = el.closest('[data-testid="pc-handmatig"]'), waarden = [], fout = [];
  paneel.querySelectorAll('input[data-reeks]').forEach(function (i) {
    var label = WR_PC_RL[i.dataset.reeks] || i.dataset.reeks;
    var vorigT = i.getAttribute('data-vorig');
    if (i.value === vorigT) return; // ongewijzigd: niet meesturen
    var b = kvmLeesBedrag(i.value);
    // Onleesbaar is nooit hetzelfde als wissen.
    if (b !== null && !isFinite(b)) { fout.push(label + ': ' + kvmBedragFout(i)); return; }
    waarden.push({ reeks: i.dataset.reeks, maand: hm.maand, bedrag: b, vorig: kvmLeesBedrag(vorigT) });
  });
  if (fout.length) { hm.fouten = fout; wrTekenCockpit(); return; }
  if (!waarden.length) { hm.fouten = ['Je hebt niets gewijzigd.']; wrTekenCockpit(); return; }
  WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/partnercockpit/handmatig', { soort: hm.soort, idem: hm.idem, waarden: waarden }).then(function (r) {
    WR.bezig = false;
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) { WR.pcHm = { soort: hm.soort, maand: hm.maand, idem: wrIdem() }; wrMeld('ok', (hm.soort === 'budget' ? 'Budget' : 'Realisatie') + ' ' + wrMaand(hm.maand) + ' opgeslagen.'); wrLaadPc(); return; }
    hm.idem = wrIdem();
    if (r.status === 409) { hm.fouten = ['Intussen gewijzigd (bijvoorbeeld in een ander tabblad of door een import). De actuele bedragen staan nu in de velden; controleer en sla opnieuw op.']; wrLaadPc(); return; }
    hm.fouten = (r.json.fouten && r.json.fouten.length ? r.json.fouten.map(function (f) { return f.fout; }) : [r.json.error || 'Dat lukte niet.']);
    wrTekenCockpit();
  });
}
function wrPcDetailHtml(x) {
  var SL = { aanvang: 'Aanvangsvergoeding', introductie: 'Introductievergoeding', retainer: 'Retainer', succesfee: 'Succesfee' };
  var h = '<div class="wr-detail"><h3 class="wr-h3">Factuur- en betaalmoment per onderdeel</h3><div class="wr-sub">Factuur = moment van verschuldigd zijn plus het aantal dagen dat je later factureert. Ontvangst = factuurdatum plus betaaltermijn. Leeg = de standaard van je kantoor.</div>'
    + (x.onderdelen.length ? x.onderdelen.map(function (o) { return '<div class="wr-form"><b style="min-width:10rem">' + wrEsc(SL[o.soort] || o.soort) + '</b><label>Later factureren (dagen) <input type="number" min="0" max="365" style="width:6rem" data-veld="v" value="' + (o.factuur_vertraging_dagen === null ? '' : o.factuur_vertraging_dagen) + '"></label><label>Betaaltermijn (dagen) <input type="number" min="0" max="365" style="width:6rem" data-veld="t" value="' + (o.betaaltermijn_dagen === null ? '' : o.betaaltermijn_dagen) + '"></label><button type="button" class="btn btn-sm" data-oid="' + wrEsc(o.id) + '" data-rev="' + o.rev + '" onclick="wrPcOnderdeel(this)">Opslaan</button></div>'; }).join('') : '<div class="wr-leeg">Nog geen honorariumafspraak; leg die vast bij Honoraria van het mandaat.</div>');
  if (x.posten.length) h += '<h3 class="wr-h3">Verwachte posten</h3><div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Soort</th><th>Klasse</th><th>Verschuldigd</th><th>Bedrag</th><th>Gewogen</th><th>Factuur</th><th>Ontvangst</th><th>Nog te ontvangen</th></tr></thead><tbody>' + x.posten.map(function (q) { return '<tr><td>' + wrEsc(SL[q.soort] || q.soort) + '</td><td>' + wrEsc(WR_PC_KLASSE[q.klasse] || q.klasse) + '</td><td>' + wrEsc(wrDatum(q.datum)) + '</td><td>' + wrE(q.bedrag) + '</td><td>' + wrE(q.gewogen) + '</td><td>' + wrEsc(wrDatum(q.factuurdatum)) + '</td><td>' + wrEsc(wrDatum(q.ontvangstdatum)) + '</td><td>' + wrE(q.nog_te_ontvangen) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  var hist = (WR.pcHist || {})[x.id];
  h += '<h3 class="wr-h3">Historie van kans, closing en uitval</h3>' + (!hist ? '<div class="wr-leeg">Laden…</div>' : hist.fout ? '<div class="wr-melding wr-rood-bg">' + wrEsc(hist.fout) + '</div>' : !hist.length ? '<div class="wr-leeg">Nog geen wijzigingen.</div>' : '<ul class="wr-besl">' + hist.map(function (r) { return '<li>' + wrEsc(wrDatum(r.op)) + ' · ' + wrEsc(WR_PC_VELD[r.veld] || r.veld) + ': ' + wrEsc(r.van === null ? 'leeg' : r.van) + ' → ' + wrEsc(r.naar === null ? 'leeg' : r.naar) + ' <span class="wr-sub">(' + wrEsc(r.door) + ')</span></li>'; }).join('') + '</ul>');
  return h + '</div>';
}
function wrPcLaadHistorie(id) {
  var tok = G.token;
  wrApi('GET', '/mna/partnercockpit/historie?traject_id=' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.pcHist = WR.pcHist || {}; WR.pcHist[id] = r.status === 200 ? r.json.historie : { fout: r.json.error || 'Historie niet beschikbaar.' };
    if (VIEW === 'wr-cockpit') wrTekenCockpit();
  });
}
function wrPcDetail(id) {
  WR.pcOpen = WR.pcOpen || {}; WR.pcHist = WR.pcHist || {};
  WR.pcOpen[id] = !WR.pcOpen[id];
  if (WR.pcOpen[id]) { delete WR.pcHist[id]; wrPcLaadHistorie(id); }
  wrTekenCockpit();
}
// Na opslaan: melding, cockpit opnieuw laden en de historie van opengeklapte opdrachten verversen.
function wrPcNa(r, tekst) {
  WR.bezig = false;
  wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? tekst : (r.json.error || 'Dat lukte niet.'));
  wrLaadPc();
  Object.keys(WR.pcOpen || {}).forEach(function (id) { if (WR.pcOpen[id]) wrPcLaadHistorie(id); });
}
function wrPcUitval(el) {
  if (WR.bezig) return; WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/partnercockpit/opdracht', { traject_id: el.dataset.id, uitval_pct: el.value === '' ? null : Number(el.value), rev: Number(el.dataset.rev) }).then(function (r) { wrPcNa(r, 'Kans op uitval opgeslagen.'); });
}
function wrPcOnderdeel(el) {
  if (WR.bezig) return; var rij = el.parentNode, v = rij.querySelector('[data-veld=v]').value, t = rij.querySelector('[data-veld=t]').value;
  WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/partnercockpit/onderdeel', { onderdeel_id: el.dataset.oid, factuur_vertraging_dagen: v === '' ? null : Number(v), betaaltermijn_dagen: t === '' ? null : Number(t), rev: Number(el.dataset.rev) }).then(function (r) { wrPcNa(r, 'Factuur- en betaalmoment opgeslagen.'); });
}
function wrPcInstellingen(el) {
  if (WR.bezig) return; WR.bezig = true; el.disabled = true;
  var s = (ge('wr-pc-saldo') || {}).value;
  wrApi('POST', '/mna/partnercockpit/instellingen', { rev: Number(el.dataset.rev), betaaltermijn_dagen: Number((ge('wr-pc-termijn') || {}).value), startsaldo: s === '' ? null : Number(s), startsaldo_datum: (ge('wr-pc-saldodatum') || {}).value || null }).then(function (r) { wrPcNa(r, 'Instellingen opgeslagen.'); });
}
function wrPcScenario(el) { WR.pcScen = WR.pcScen || {}; if (el.value) WR.pcScen[el.dataset.id] = el.value; else delete WR.pcScen[el.dataset.id]; wrLaadPc(); }
function wrPcScenarioWis() { WR.pcScen = {}; wrLaadPc(); }

// Import van realisatie en budget: bestand kiezen → kolommen bekijken en toewijzen → importeren.
var WR_PC_KOLOMMEN = [['datum', 'Datum'], ['maand', 'Maand (JJJJ-MM)'], ['jaar', 'Jaar'], ['periode', 'Periode (1-12)'], ['bedrag', 'Bedrag'], ['debet', 'Debet'], ['credit', 'Credit'], ['categorie', 'Rekening of categorie']];
function wrPcImportHtml(p) {
  var im = WR.pcImp || { soort: 'realisatie', profiel: 'generiek' }, keuzes = p.reeks_keuzes[im.soort] || [];
  var RL = { omzet: 'Omzet', facturatie: 'Facturatie', ontvangsten: 'Ontvangsten', kosten: 'Kosten', uitgaven: 'Uitgaven', opbrengsten: 'Opbrengsten' };
  var h = '<div class="wr-paneel" data-testid="pc-import"><h2 class="wr-h">Realisatie en budget importeren</h2><div class="wr-sub">Een export uit je boekhouding (CSV of Excel) met per regel een datum of periode en een bedrag. Je wijst zelf toe welke kolom wat is en welke rekening bij omzet, facturatie, ontvangsten, kosten of uitgaven hoort. Bij twijfel wordt niets ingelezen. Een nieuwe import vervangt alleen de maanden en reeksen die in het bestand staan.</div>'
    + '<div class="wr-form"><label>Soort <select aria-label="Soort import" onchange="wrPcImpZet(\'soort\',this.value)"><option value="realisatie"' + (im.soort === 'realisatie' ? ' selected' : '') + '>Realisatie</option><option value="budget"' + (im.soort === 'budget' ? ' selected' : '') + '>Budget</option></select></label>'
    + '<label>Bron <select aria-label="Bronprofiel" onchange="wrPcImpZet(\'profiel\',this.value)">' + p.profielen.map(function (x) { return '<option value="' + wrEsc(x.id) + '"' + (x.id === im.profiel ? ' selected' : '') + '>' + wrEsc(x.label) + '</option>'; }).join('') + '</select></label>'
    + '<label>Bestand <input type="file" accept=".csv,.xlsx" aria-label="Bestand kiezen" onchange="wrPcBestand(this)"></label></div>';
  if (im.voorbeeld) {
    var vb = im.voorbeeld, kol = im.kolommen || {};
    h += '<h3 class="wr-h3">' + wrEsc(vb.bestand_naam) + ' · ' + vb.regels + ' regels</h3><div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr>' + vb.kolommen.map(function (k) { return '<th>' + wrEsc(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + vb.voorbeeld.slice(0, 4).map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + wrEsc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    h += '<div class="wr-sub">Kolomtoewijzing' + (im.profiel === 'afas' ? ' (voorstel op basis van gebruikelijke AFAS-kolomnamen; controleer het)' : '') + '. Gebruik een datum, een maand, of jaar plus periode; en een bedrag, of debet plus credit.</div><div class="wr-form">'
      + WR_PC_KOLOMMEN.map(function (k) { return '<label>' + k[1] + ' <select aria-label="Kolom ' + k[1] + '" data-k="' + k[0] + '" onchange="wrPcKolom(this)"><option value="">–</option>' + vb.kolommen.map(function (c, i) { return '<option value="' + i + '"' + (kol[k[0]] === i ? ' selected' : '') + '>' + wrEsc(c) + '</option>'; }).join('') + '</select></label>'; }).join('') + '</div>';
    h += '<div class="wr-form"><label>Reeks <select aria-label="Reeks" onchange="wrPcImpZet(\'reeks_vast\',this.value)"><option value="">Per rekening of categorie</option>' + keuzes.map(function (r) { return '<option value="' + r + '"' + (im.reeks_vast === r ? ' selected' : '') + '>Hele bestand: ' + RL[r] + '</option>'; }).join('') + '</select></label>'
      + '<label>Teken bedrag <select aria-label="Teken" onchange="wrPcImpZet(\'teken\',this.value)"><option value="zoals">Zoals in het bestand</option><option value="omdraaien"' + (im.teken === 'omdraaien' ? ' selected' : '') + '>Omdraaien (min wordt plus)</option></select></label></div>';
    if (!im.reeks_vast) {
      var waarden = im.waarden || [];
      h += waarden.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Rekening of categorie</th><th>Regels</th><th>Hoort bij</th></tr></thead><tbody>' + waarden.map(function (w, i) { return '<tr><td>' + wrEsc(w.waarde) + '</td><td>' + w.regels + '</td><td><select aria-label="Reeks voor ' + wrEsc(w.waarde) + '" data-i="' + i + '" onchange="wrPcMap(this)"><option value="">Kies…</option>' + keuzes.map(function (r) { return '<option value="' + r + '"' + ((im.map || {})[w.waarde] === r ? ' selected' : '') + '>' + RL[r] + '</option>'; }).join('') + '<option value="negeren"' + ((im.map || {})[w.waarde] === 'negeren' ? ' selected' : '') + '>Niet meenemen</option></select></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="wr-sub">Kies eerst de kolom met de rekening of categorie.</div>';
      h += '<label class="wr-check"><input type="checkbox"' + (im.negeer ? ' checked' : '') + ' onchange="wrPcImpZet(\'negeer\',this.checked)"> Rekeningen zonder keuze niet meenemen</label>';
    }
    h += '<div class="wr-balk"><button type="button" class="btn btn-sm" onclick="wrPcImporteer(this)">Importeren</button><button type="button" class="btn-outline" onclick="WR.pcImp={soort:\'' + (im.soort === 'budget' ? 'budget' : 'realisatie') + '\',profiel:\'generiek\'};wrTekenCockpit()">Annuleren</button></div>';
  }
  if (im.fouten && im.fouten.length) h += '<div class="wr-melding wr-rood-bg" data-testid="pc-importfout"><b>Niet ingelezen; er is niets gewijzigd.</b><ul class="wr-besl">' + im.fouten.map(function (f) { return '<li>' + wrEsc(f) + '</li>'; }).join('') + '</ul></div>';
  if (p.imports.length) h += '<h3 class="wr-h3">Eerdere imports</h3><ul class="wr-besl">' + p.imports.map(function (i) { return '<li>' + wrEsc(wrDatum(i.op)) + ' · ' + wrEsc(i.soort) + ' · ' + wrEsc(i.bestand_naam) + ' · ' + i.regels + ' regels · ' + wrEsc(i.reeksen) + ' · ' + wrMaand(i.van) + ' t/m ' + wrMaand(i.tot) + ' <span class="wr-sub">(' + wrEsc(i.door) + ')</span></li>'; }).join('') + '</ul>';
  return h + '</div>';
}
function wrPcImpZet(k, v) { WR.pcImp = WR.pcImp || { soort: 'realisatie', profiel: 'generiek' }; WR.pcImp[k] = v; if (k === 'soort') { WR.pcImp.map = {}; WR.pcImp.reeks_vast = ''; } WR.pcImp.fouten = null; wrTekenCockpit(); }
function wrPcKolom(el) {
  var im = WR.pcImp; im.kolommen = im.kolommen || {};
  if (el.value === '') delete im.kolommen[el.dataset.k]; else im.kolommen[el.dataset.k] = Number(el.value);
  if (el.dataset.k === 'categorie') wrPcVoorbeeld(); else wrTekenCockpit();
}
function wrPcMap(el) { var im = WR.pcImp, w = im.waarden[Number(el.dataset.i)]; im.map = im.map || {}; if (el.value) im.map[w.waarde] = el.value; else delete im.map[w.waarde]; }
function wrPcBestand(inp) {
  var f = inp.files && inp.files[0]; if (!f) return;
  if (f.size > 5 * 1024 * 1024) { wrMeld('fout', 'Bestand is groter dan 5 MB.'); wrTekenCockpit(); return; }
  var rd = new FileReader();
  rd.onload = function () {
    var b = new Uint8Array(rd.result), s = '';
    for (var i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    var im = WR.pcImp || { soort: 'realisatie', profiel: 'generiek' };
    WR.pcImp = { soort: im.soort, profiel: im.profiel, naam: f.name, b64: btoa(s), kolommen: null, map: {}, idem: wrIdem() };
    wrPcVoorbeeld();
  };
  rd.readAsArrayBuffer(f);
}
function wrPcVoorbeeld() {
  var im = WR.pcImp, body = { bestand_naam: im.naam, inhoud_base64: im.b64, profiel: im.profiel };
  if (im.kolommen && Number.isInteger(im.kolommen.categorie)) body.categorie_kolom = im.kolommen.categorie;
  var tok = G.token;
  wrApi('POST', '/mna/partnercockpit/import/voorbeeld', body).then(function (r) {
    if (!wrZelfdeSessie(tok) || WR.pcImp !== im) return;
    if (r.status !== 200) { im.fouten = [r.json.error || 'Bestand kon niet worden gelezen.']; wrTekenCockpit(); return; }
    im.voorbeeld = r.json; im.waarden = r.json.categorie_waarden || []; im.fouten = null;
    if (!im.kolommen) im.kolommen = r.json.voorstel || {};
    wrTekenCockpit();
  });
}
function wrPcImporteer(el) {
  if (WR.bezig) return; var im = WR.pcImp, tok = G.token; WR.bezig = true; el.disabled = true;
  wrApi('POST', '/mna/partnercockpit/import', { bestand_naam: im.naam, inhoud_base64: im.b64, profiel: im.profiel, soort: im.soort, kolommen: im.kolommen || {}, reeks_vast: im.reeks_vast || null, categorie_map: im.reeks_vast ? null : (im.map || {}), teken: im.teken || 'zoals', negeer_onbekend: !!im.negeer, idem: im.idem }).then(function (r) {
    WR.bezig = false;
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) { WR.pcImp = { soort: im.soort, profiel: im.profiel }; wrMeld('ok', 'Geïmporteerd: ' + r.json.regels + ' regels, ' + r.json.reeksen.join(', ') + ', ' + r.json.van + ' t/m ' + r.json.tot + '.'); wrLaadPc(); return; }
    im.fouten = (r.json.fouten && r.json.fouten.length ? r.json.fouten : [r.json.error || 'Dat lukte niet.']).concat(r.json.meer_fouten ? ['En nog ' + r.json.meer_fouten + ' andere regel(s).'] : []);
    im.idem = wrIdem(); wrTekenCockpit();
  });
}

// ── Kennisbank (WF-I/S) ──
function wrLaadKennis() {
  var f = WR.kfilter, q = '?q=' + encodeURIComponent(f.q) + (f.soort ? '&soort=' + encodeURIComponent(f.soort) : '') + (f.type ? '&type=' + encodeURIComponent(f.type) : '');
  var tok = G.token;
  wrApi('GET', '/mna/kennis' + q).then(function (r) { if (!wrZelfdeSessie(tok)) return; WR.kennis = r.status === 200 ? r.json : { fout: r.json.error || ('HTTP ' + r.status) }; if (VIEW === 'wr-kennis') wrTekenKennis(); });
}
function wrMandaatOpties() { return ((WR.overleg && WR.overleg.mandaten) || []).map(function (m) { return '<option value="' + wrEsc(m.id) + '">' + wrEsc(m.naam) + '</option>'; }).join(''); }
function wrTekenKennis() {
  var k = WR.kennis, f = WR.kfilter;
  var h = '<div class="wr-kop"><h1 class="wr-titel">Kennisbank</h1><div class="wr-sub">Dossierkennis blijft bij het mandaat. Kantoorbreed delen kan alleen als herschreven tekst zonder herkenbare klantgegevens.</div></div>';
  h += '<form class="wr-balk" onsubmit="event.preventDefault();WR.kfilter.q=this.q.value;wrLaadKennis()"><input name="q" type="search" value="' + wrEsc(f.q) + '" placeholder="Zoeken op onderwerp, fase of tekst" aria-label="Zoeken">'
    + '<select aria-label="Soort" onchange="WR.kfilter.soort=this.value;wrLaadKennis()"><option value="">Alle soorten</option>' + Object.keys(WR_KSOORT).map(function (s) { return '<option value="' + s + '"' + (f.soort === s ? ' selected' : '') + '>' + WR_KSOORT[s] + '</option>'; }).join('') + '</select>'
    + '<select aria-label="Transactietype" onchange="WR.kfilter.type=this.value;wrLaadKennis()"><option value="">Alle typen</option>' + ['verkoop', 'aankoop', 'fusie', 'samenwerking', 'algemeen'].map(function (s) { return '<option value="' + s + '"' + (f.type === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>'
    + '<button class="btn-outline" type="submit">Zoeken</button><span class="wr-spacer"></span><button class="btn btn-sm" type="button" onclick="WR.nieuwKennis=!WR.nieuwKennis;wrTekenKennis()">+ Kennis toevoegen</button></form>';
  if (WR.nieuwKennis) h += '<form class="wr-paneel wr-form wr-form-kolom" onsubmit="return wrKennisNieuw(event)"><label>Soort <select name="soort">' + Object.keys(WR_KSOORT).map(function (s) { return '<option value="' + s + '">' + WR_KSOORT[s] + '</option>'; }).join('') + '</select></label>'
    + '<label>Titel <input name="titel" required maxlength="200"></label><label>Tekst <textarea name="tekst" required rows="4" maxlength="8000"></textarea></label>'
    + '<label>Zichtbaar voor <select name="zicht" onchange="this.form.traject_id.disabled=this.value===\'kantoor\'"><option value="dossier">Alleen dit mandaat (vertrouwelijk)</option><option value="kantoor">Het hele kantoor (algemene kennis, geen klantgegevens)</option></select></label>'
    + '<label>Mandaat <select name="traject_id">' + wrMandaatOpties() + '</select></label>'
    + '<label>Transactietype <select name="type">' + ['algemeen', 'verkoop', 'aankoop', 'fusie', 'samenwerking'].map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label><label>Fase <input name="fase" maxlength="60"></label>'
    + '<button class="btn btn-sm" type="submit">Opslaan</button></form>';
  if (!k) h += '<div class="wr-leeg">Laden…</div>';
  else if (k.fout) h += '<div class="wr-melding wr-rood-bg">' + wrEsc(k.fout) + '</div>';
  else if (!k.items.length) h += '<div class="wr-leeg">Nog geen kennis gevonden.</div>';
  else h += '<div class="wr-lijst">' + k.items.map(wrKennisItemHtml).join('') + '</div>';
  wrPagina('kennis', h);
}
function wrKennisItemHtml(it) {
  var h = '<article class="wr-kennis"><div class="wr-mandaat-kop"><b>' + wrEsc(it.titel) + '</b><span class="wr-label ' + (it.zicht === 'kantoor' ? 'wr-blauw">Kantoor' : 'wr-oranje">Dossier: ' + wrEsc(it.mandaat || '')) + '</span><span class="wr-sub">' + wrEsc(WR_KSOORT[it.soort] || it.soort) + ' · ' + wrEsc(it.transactietype) + (it.fase ? ' · ' + wrEsc(it.fase) : '') + ' · ' + wrEsc(it.auteur) + ', ' + wrEsc(wrDatum(it.op)) + '</span></div>'
    + '<div class="wr-tekst">' + wrEsc(it.tekst) + '</div>';
  if (it.soort === 'vraag') {
    h += (it.antwoorden.length ? '<ul class="wr-besl">' + it.antwoorden.map(function (a) { return '<li>' + wrEsc(a.tekst) + ' <span class="wr-sub">(' + wrEsc(a.auteur) + ', ' + wrEsc(wrDatum(a.op)) + ')</span></li>'; }).join('') + '</ul>' : '')
      + '<form class="wr-form" onsubmit="return wrKennisAntwoord(event,\'' + wrEsc(it.id) + '\')"><input name="tekst" required maxlength="4000" placeholder="Je antwoord" aria-label="Antwoord"><button class="btn-outline" type="submit">Antwoorden</button></form>';
  }
  if (it.zicht === 'dossier') {
    if (WR.delen && WR.delen.id === it.id) {
      h += '<form class="wr-paneel wr-form wr-form-kolom" onsubmit="return wrKennisDelen(event,\'' + wrEsc(it.id) + '\')"><div class="wr-sub">Herschrijf de kennis zonder namen, e-mailadressen, KvK-nummers, IBAN of telefoonnummers. Er wordt een nieuwe kantoorbrede kopie gemaakt; het origineel blijft bij het dossier.</div>'
        + '<label>Titel <input name="titel" required maxlength="200" value="' + wrEsc(WR.delen.titel || '') + '"></label><label>Tekst <textarea name="tekst" required rows="4" maxlength="8000">' + wrEsc(WR.delen.tekst || '') + '</textarea></label>'
        + (WR.delen.treffers ? '<div class="wr-melding wr-rood-bg">Nog herkenbaar: ' + wrEsc(WR.delen.treffers.map(function (t) { return t.tekst; }).join('; ')) + '</div>' : '')
        + '<label class="wr-check"><input name="bevestigd" type="checkbox" required> Ik bevestig dat deze tekst geen herkenbare klant- of dossiergegevens bevat</label>'
        + '<span class="wr-balk"><button class="btn btn-sm" type="submit">Delen met het kantoor</button><button class="btn-outline" type="button" onclick="WR.delen=null;wrTekenKennis()">Annuleren</button></span></form>';
    } else h += '<button type="button" class="wr-link" onclick="WR.delen={id:\'' + wrEsc(it.id) + '\'};wrTekenKennis()">Geanonimiseerd delen met het kantoor</button>';
  }
  return h + '</article>';
}
function wrKennisNieuw(e) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem);
  var zicht = f.elements.zicht.value; WR.bezig = true;
  wrApi('POST', '/mna/kennis/item', { soort: f.elements.soort.value, titel: f.elements.titel.value, tekst: f.elements.tekst.value, zicht: zicht, traject_id: zicht === 'dossier' ? f.elements.traject_id.value : undefined, transactietype: f.elements.type.value, fase: f.elements.fase.value, idem: idem }).then(function (r) {
    WR.bezig = false; if (r.status === 200) WR.nieuwKennis = false;
    wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Opgeslagen.' : (r.json.error || 'Dat lukte niet.')); wrLaadKennis();
  });
  return false;
}
function wrKennisAntwoord(e, id) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, idem = f.getAttribute('data-idem') || wrIdem(); f.setAttribute('data-idem', idem); WR.bezig = true;
  wrApi('POST', '/mna/kennis/antwoord', { item_id: id, tekst: f.elements.tekst.value, idem: idem }).then(function (r) { WR.bezig = false; wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Antwoord geplaatst.' : (r.json.error || 'Dat lukte niet.')); wrLaadKennis(); });
  return false;
}
function wrKennisDelen(e, id) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target; WR.delen.titel = f.elements.titel.value; WR.delen.tekst = f.elements.tekst.value; WR.delen.idem = WR.delen.idem || wrIdem(); WR.bezig = true;
  wrApi('POST', '/mna/kennis/delen', { item_id: id, titel: f.elements.titel.value, tekst: f.elements.tekst.value, bevestigd: f.elements.bevestigd.checked === true, idem: WR.delen.idem }).then(function (r) {
    WR.bezig = false;
    if (r.status === 422) { WR.delen.treffers = r.json.treffers || []; WR.delen.idem = null; wrTekenKennis(); return; }
    if (r.status === 200) WR.delen = null;
    wrMeld(r.status === 200 ? 'ok' : 'fout', r.status === 200 ? 'Gedeeld met het kantoor.' : (r.json.error || 'Dat lukte niet.')); wrLaadKennis();
  });
  return false;
}


// ── ACCEPT-020: Relaties en matching ──
// Bestaande relatielaag (worker/38, P1-REL-1): organisaties, contactpersonen, kansen (leads) en activiteiten. De toegang
// (module crm per kantoor, crm_toegang per account) bepaalt de backend; dit scherm toont en roept aan. Zoekopdrachten
// (koopmandaten) zijn het bestaande blok uit adv.html (zoekopdrachtenBlok/toonZoekopdrachten), in een eigen container die
// bij hertekenen blijft staan (review F-3). Antwoorden na uitloggen of na wisselen van scherm worden genegeerd (F-1/F-2).
var WR_FASE = { nieuw: 'Nieuwe lead', in_gesprek: 'In gesprek', onderhandeling: 'Onderhandeling', gewonnen: 'Gewonnen', verloren: 'Verloren', on_hold: 'On hold' };
var WR_FASE_KLEUR = { nieuw: 'wr-blauw', in_gesprek: 'wr-oranje', onderhandeling: 'wr-oranje', gewonnen: 'wr-groen', verloren: 'wr-grijs', on_hold: 'wr-grijs' };
function wrFaseLabel(f) { return '<span class="wr-label ' + (WR_FASE_KLEUR[f] || 'wr-grijs') + '">' + wrEsc(WR_FASE[f] || f) + '</span>'; }
function wrOpRelaties() { return VIEW === 'wr-relaties'; }
// Antwoord alleen verwerken als dezelfde sessie nog actief is.
function wrZelfdeSessie(tok) { return !!tok && tok === G.token; }
function wrTekenRelaties() {
  if (!wrOpRelaties()) return;
  var plek = document.getElementById('wr-rel-inhoud');
  if (plek && document.getElementById('wr-rel-km')) {
    plek.innerHTML = wrRelatiesInhoud();
    var m = document.getElementById('wr-melding-plek');
    if (m) m.innerHTML = WR.melding ? '<div class="wr-melding ' + (WR.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '">' + wrEsc(WR.melding.tekst) + '</div>' : '';
    return;
  }
  var mijn = WR.rel && WR.rel.modus === 'mijn';
  wrPagina(mijn ? 'mijnrel' : 'relaties', '<div class="wr-kop"><h1 class="wr-titel">' + (mijn ? 'Mijn relaties' : 'Relaties en matching') + '</h1><div class="wr-sub">' + (mijn ? 'Relaties waarvoor jij verantwoordelijk bent, uit het centrale relatiebestand van het kantoor. Een relatie die je hier toevoegt, staat ook in de kantoorcockpit.' : 'Alle relaties van het kantoor, met kansen en de zoekopdrachten van kopers. Een nieuwe kans start als lead.') + '</div></div>'
    + '<div id="wr-rel-inhoud">' + wrRelatiesInhoud() + '</div>'
    + '<h2 class="wr-h">Matching: zoekopdrachten van kopers</h2><div id="wr-rel-km">' + (typeof zoekopdrachtenBlok === 'function' ? zoekopdrachtenBlok() : '') + '</div>');
  if (typeof toonZoekopdrachten === 'function') toonZoekopdrachten();
}
function wrRelatiesInhoud() {
  var r = WR.rel || {}, h = '';
  if (r.laden) return '<div class="wr-sub">Laden…</div>';
  if (r.fout) return '<div class="wr-melding ' + (r.httpStatus === 403 ? 'wr-oranje-bg' : 'wr-rood-bg') + '">' + wrEsc(r.fout) + '</div>';
  if (r.org) return wrRelatieDetail(r.org);
  var opp = r.opps || [], orgs = r.orgs || [], fq = r.fase || '', zq = (r.zoek || '').toLowerCase();
  var leads = opp.filter(function (o) { return o.fase === 'nieuw'; }).length, lopend = opp.filter(function (o) { return ['in_gesprek', 'onderhandeling'].indexOf(o.fase) >= 0; }).length;
  h += '<div class="wr-balk"><span class="wr-label wr-blauw">' + leads + ' nieuwe lead' + (leads === 1 ? '' : 's') + '</span><span class="wr-label wr-oranje">' + lopend + ' lopend</span>'
    + '<label>Fase<select onchange="WR.rel.fase=this.value;wrTekenRelaties()"><option value="">Alle</option>' + Object.keys(WR_FASE).map(function (k) { return '<option value="' + k + '"' + (k === fq ? ' selected' : '') + '>' + WR_FASE[k] + '</option>'; }).join('') + '</select></label>'
    + '<label>Zoeken<input type="search" value="' + wrEsc(r.zoek || '') + '" oninput="WR.rel.zoek=this.value;wrTekenRelatiesUitgesteld()" aria-label="Zoek relatie of kans"></label>'
    + '<label>Status<select onchange="WR.rel.status=this.value;wrLaadRelaties()">' + [['', 'Actief en inactief'], ['actief', 'Actief'], ['inactief', 'Inactief'], ['gearchiveerd', 'Gearchiveerd'], ['alle', 'Alle']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (r.status || '') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'
    + '<label>Verantwoordelijke<select onchange="WR.rel.toew=this.value;wrLaadRelaties()">' + [['', 'Iedereen'], ['mij', 'Ik'], ['niet_toegewezen', 'Niet toegewezen']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (r.toew || '') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'
    + (r.nietToegewezen ? '<span class="wr-label wr-oranje">' + r.nietToegewezen + ' niet toegewezen</span>' : '') + '</div>';
  // 09-12-2026 (UX-6): kansen en relaties als tabbladen; filters blijven boven beide staan.
  var tabR = r.tab === 'relaties' ? 'relaties' : 'kansen';
  var oppT = opp.filter(function (o) { return (!fq || o.fase === fq) && (!zq || String(o.organisatie_naam || '').toLowerCase().indexOf(zq) >= 0 || String(o.omschrijving || '').toLowerCase().indexOf(zq) >= 0); });
  var orgT = orgs.filter(function (o) { return !zq || String(o.naam || '').toLowerCase().indexOf(zq) >= 0 || String(o.plaats || '').toLowerCase().indexOf(zq) >= 0; });
  h += '<div class="kd-tabs wr-reltabs" role="tablist" aria-label="Kansen of relaties">' + [['kansen', 'Kansen en leads', oppT.length], ['relaties', 'Relaties', orgT.length]].map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (t[0] === tabR ? ' kd-actief' : '') + '" data-rel-tab="' + t[0] + '" aria-selected="' + (t[0] === tabR) + '" onclick="WR.rel.tab=this.dataset.relTab;wrTekenRelaties()">' + t[1] + ' (' + t[2] + ')</button>'; }).join('') + '</div>';
  if (tabR === 'kansen') h += '<h2 class="wr-h">Kansen en leads</h2>' + (oppT.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Relatie</th><th>Soort</th><th>Omschrijving</th><th>Fase</th><th>Slagingskans</th><th>Verwachte waarde</th><th>Gewogen</th><th>Bijgewerkt</th></tr></thead><tbody>'
    + oppT.map(function (o) { return '<tr><td><button type="button" class="wr-link" data-id="' + wrEsc(o.organisatie_id) + '" onclick="wrOpenRelatie(this.dataset.id)">' + wrEsc(o.organisatie_naam || '') + '</button></td><td>' + (o.type === 'buy-side' ? 'Koopzijde' : 'Verkoopzijde') + '</td><td>' + wrEsc(o.omschrijving || '') + '</td><td>' + wrFaseSelect(o) + '</td><td>' + wrKansPct(o.slagingskans_pct) + '</td><td>' + wrE(o.verwachte_waarde) + '</td><td>' + wrE(o.gewogen_waarde) + '</td><td>' + wrEsc(wrDatum(o.updated_at)) + '</td></tr>'; }).join('')
    + '</tbody></table></div>' + wrKansTotaal(oppT) : '<div class="wr-leeg">' + (opp.length ? 'Geen kansen met dit filter.' : 'Nog geen kansen. Open een relatie en voeg een kans toe.') + '</div>');
  if (tabR !== 'relaties') return h;
  h += '<h2 class="wr-h">Relaties</h2><form class="wr-form" onsubmit="return wrNieuweRelatie(event)"><label>Naam<input name="naam" required maxlength="200"></label><label>KvK-nummer<input name="kvk_nummer" maxlength="20" inputmode="numeric"></label><label>Plaats<input name="plaats" maxlength="100"></label><label>Sector<input name="sector" maxlength="100"></label><button class="btn btn-sm" type="submit"' + (r.bezig ? ' disabled' : '') + '>Relatie toevoegen</button></form>';
  if (r.suggesties) h += '<div class="wr-paneel"><div class="wr-sub">Er bestaan al relaties met een vergelijkbare naam. Kies een bestaande relatie of maak toch een nieuwe aan.</div>'
    + r.suggesties.map(function (o) { return '<div class="wr-regel"><button type="button" class="wr-link" data-id="' + wrEsc(o.id) + '" onclick="wrOpenRelatie(this.dataset.id)">' + wrEsc(o.naam) + '</button> <span class="wr-sub">' + wrEsc(o.plaats || '') + '</span></div>'; }).join('')
    + '<button type="button" class="btn-outline wr-klein" onclick="wrNieuweRelatie(null,true)"' + (r.bezig ? ' disabled' : '') + '>Toch nieuw aanmaken</button></div>';
  h += orgT.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th>Naam</th><th>Plaats</th><th>Sector</th><th>KvK</th><th>Verantwoordelijke</th><th>Status</th></tr></thead><tbody>'
    + orgT.map(function (o) { return '<tr><td><button type="button" class="wr-link" data-id="' + wrEsc(o.id) + '" onclick="wrOpenRelatie(this.dataset.id)">' + wrEsc(o.naam) + '</button></td><td>' + wrEsc(o.plaats || '') + '</td><td>' + wrEsc(o.sector || '') + '</td><td>' + wrEsc(o.kvk_nummer || '') + '</td><td>' + (o.niet_toegewezen ? '<span class="wr-label wr-oranje">Niet toegewezen</span>' : wrEsc(o.verantwoordelijke_naam || '')) + '</td><td>' + wrRelStatus(o.status) + '</td></tr>'; }).join('')
    + '</tbody></table></div>' : '<div class="wr-leeg">' + (orgs.length ? 'Geen relaties met deze zoekterm.' : 'Nog geen relaties.') + '</div>';
  return h;
}
var _wrRelTimer = null;
function wrTekenRelatiesUitgesteld() { clearTimeout(_wrRelTimer); _wrRelTimer = setTimeout(function () { if (!wrOpRelaties()) return; var el = document.activeElement, pos = el && el.selectionStart; wrTekenRelaties(); var z = document.querySelector('#wr-rel-inhoud .wr-balk input[type=search]'); if (z) { z.focus(); try { z.setSelectionRange(pos, pos); } catch (e) {} } }, 250); }
function wrFaseSelect(o) {
  return '<select aria-label="Fase van ' + wrEsc(o.organisatie_naam || 'kans') + '" data-id="' + wrEsc(o.id) + '" onchange="wrZetFase(this.dataset.id,this.value,this)">' + Object.keys(WR_FASE).map(function (k) { return '<option value="' + k + '"' + (k === o.fase ? ' selected' : '') + '>' + WR_FASE[k] + '</option>'; }).join('') + '</select>';
}
function wrLaadRelaties() {
  var tok = G.token;
  WR.rel.laden = !WR.rel.opps; WR.rel.fout = null; if (WR.rel.laden) wrTekenRelaties();
  var q = []; if (WR.rel.status) q.push('status=' + encodeURIComponent(WR.rel.status)); if (WR.rel.toew) q.push('toewijzing=' + encodeURIComponent(WR.rel.toew));
  var rel = WR.rel;
  Promise.all([wrApi('GET', '/gebruikers/crm/opportunities'), wrApi('GET', '/gebruikers/crm/organisaties' + (q.length ? '?' + q.join('&') : '')), wrApi('GET', '/gebruikers/crm/organisaties?toewijzing=niet_toegewezen'), WR.medew ? Promise.resolve(null) : wrApi('GET', '/gebruikers/crm/medewerkers')]).then(function (r) {
    if (!wrZelfdeSessie(tok) || WR.rel !== rel) return;
    WR.rel.laden = false;
    if (r[3] && r[3].status === 200) WR.medew = r[3].json;
    if (r[0].status !== 200 || r[1].status !== 200) { var x = r[0].status !== 200 ? r[0] : r[1]; WR.rel.httpStatus = x.status; WR.rel.fout = (x.json && x.json.error) || 'Relaties konden niet worden geladen.'; }
    else { WR.rel.opps = Array.isArray(r[0].json) ? r[0].json : []; WR.rel.orgs = Array.isArray(r[1].json) ? r[1].json : []; WR.rel.nietToegewezen = r[2].status === 200 && Array.isArray(r[2].json) ? r[2].json.length : 0; }
    wrTekenRelaties();
  });
}
function wrZetFase(id, fase, el) {
  var tok = G.token;
  if (el) el.disabled = true;
  wrApi('POST', '/gebruikers/crm/opportunities/' + encodeURIComponent(id) + '/fase', { fase: fase }).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) { (WR.rel.opps || []).forEach(function (o) { if (o.id === id) o.fase = fase; }); if (WR.rel.org && WR.rel.org.opportunities) WR.rel.org.opportunities.forEach(function (o) { if (o.id === id) o.fase = fase; }); wrMeld('ok', 'Fase bijgewerkt.'); }
    else wrMeld('fout', (r.json && r.json.error) || 'De fase is niet gewijzigd.');
    wrTekenRelaties();
  });
}
function wrNieuweRelatie(e, doorzetten) {
  if (e) e.preventDefault();
  if (WR.rel.bezig) return false; // review F-4: geen dubbele aanmaak bij dubbelklikken
  var f = e ? e.target : null;
  var body = f ? { naam: f.naam.value.trim(), kvk_nummer: f.kvk_nummer.value.trim(), plaats: f.plaats.value.trim(), sector: f.sector.value.trim() } : (WR.rel.laatsteInvoer || null);
  if (!body || !body.naam) return false;
  if (doorzetten) body.negeer_suggesties = true;
  WR.rel.laatsteInvoer = body; WR.rel.bezig = true;
  document.querySelectorAll('#wr-rel-inhoud form[onsubmit*="wrNieuweRelatie"] button, #wr-rel-inhoud .wr-paneel button.btn-outline').forEach(function (k) { k.disabled = true; });
  var tok = G.token;
  wrApi('POST', '/gebruikers/crm/organisaties/resolve', body).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.rel.bezig = false;
    if (r.status !== 200) { wrMeld('fout', (r.json && r.json.error) || 'De relatie is niet aangemaakt.'); wrTekenRelaties(); return; }
    if (r.json.match_type === 'naam-suggestie') { WR.rel.suggesties = r.json.suggesties || []; wrTekenRelaties(); return; }
    WR.rel.suggesties = null; WR.rel.laatsteInvoer = null;
    wrMeld('ok', r.json.match_type === 'nieuw' ? 'Relatie toegevoegd.' : 'Deze relatie bestond al (zelfde KvK-nummer).');
    WR.rel.opps = null; wrOpenRelatie(r.json.organisatie.id); wrLaadRelaties();
  });
  return false;
}
function wrOpenRelatie(id) {
  WR.rel.suggesties = null;
  // P1 11-12-2026: alleen het laatst gevraagde relatiescherm mag tekenen. Een later binnenkomend antwoord voor een eerder
  // geopende relatie (bijv. herladen na Profiel opslaan, terwijl de gebruiker al een andere relatie opende) wordt genegeerd.
  WR.rel.openId = id;
  var tok = G.token;
  wrApi('GET', '/gebruikers/crm/organisaties/' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || WR.rel.openId !== id) return;
    if (r.status !== 200) { wrMeld('fout', (r.json && r.json.error) || 'De relatie kon niet worden geopend.'); WR.rel.org = null; }
    else WR.rel.org = r.json;
    wrTekenRelaties(); // tekent alleen als Relaties nog het actieve scherm is (review F-2)
  });
  // Vestigingen (besluit 04-12-2026 punt 2): apart geladen, zodat een fout hier de relatie zelf niet blokkeert.
  WR.rel.vst = { id: id, lijst: null };
  wrRelDocLaad(id);
  wrApi('GET', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/vestigingen').then(function (r) {
    if (!wrZelfdeSessie(tok) || !WR.rel.vst || WR.rel.vst.id !== id) return;
    var goed = r.status === 200 && r.json && Array.isArray(r.json.vestigingen);
    WR.rel.vst = { id: id, lijst: goed ? r.json.vestigingen : null, fout: goed ? null : ((r.json && r.json.error) || 'Vestigingen konden niet worden geladen.') };
    wrTekenRelaties();
  });
}
var WR_VST_STATUS = { gevonden: ['wr-groen', 'Op de kaart'], meerdere: ['wr-oranje', 'Meerdere adressen mogelijk: vul de toevoeging in'], niet_gevonden: ['wr-oranje', 'Adres niet gevonden'], onvolledig: ['wr-grijs', 'Niet op de kaart: postcode en huisnummer nodig'], niet_bereikbaar: ['wr-oranje', 'Kaartdienst niet bereikbaar'] };
function wrVestigingenHtml(o) {
  var v = WR.rel.vst, id = wrEsc(o.id);
  var h = '<h3 class="wr-h3">Vestigingen</h3><div class="wr-sub">Zakelijke adressen van deze relatie, voor de landkaart. Om een adres op de kaart te zetten gaan alleen de postcode en het huisnummer naar PDOK (de kaartdienst van de overheid).</div>';
  if (!v || v.id !== o.id || (!v.lijst && !v.fout)) return h + '<div class="wr-sub">Laden…</div>';
  if (v.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(v.fout) + '</div>';
  h += v.lijst.length ? '<div data-testid="vestigingen">' + v.lijst.map(function (x) {
    var st = WR_VST_STATUS[x.geo_status] || ['wr-grijs', x.geo_status];
    var adres = [x.straat, [x.huisnummer, x.toevoeging].filter(function (y) { return y !== null && y !== undefined && y !== ''; }).join(''), x.postcode, x.plaats].filter(function (y) { return y !== null && y !== undefined && y !== ''; }).join(' ');
    return '<div class="wr-regel">' + (x.omschrijving ? '<b>' + wrEsc(x.omschrijving) + '</b> · ' : '') + wrEsc(adres) + ' <span class="wr-label ' + st[0] + '">' + wrEsc(st[1]) + '</span>'
      + (x.geo_status === 'gevonden' && x.geo_weergave ? '<div class="wr-sub">' + wrEsc(x.geo_weergave) + '</div>' : '')
      + ' <span class="wr-balk">' + (x.geo_status === 'niet_bereikbaar' ? '<button type="button" class="wr-link" data-vid="' + wrEsc(x.id) + '" onclick="wrVestigingActie(this,\'zoek\')">Opnieuw zoeken</button>' : '')
      + '<button type="button" class="wr-link" data-vid="' + wrEsc(x.id) + '" onclick="wrVestigingActie(this,\'verwijderen\')">Verwijderen</button></span></div>';
  }).join('') + '</div>' : '<div class="wr-leeg">Nog geen vestigingen.</div>';
  return h + '<form class="wr-form" data-id="' + id + '" data-idem="' + wrEsc(wrIdem()) + '" data-testid="vestiging-form" onsubmit="return wrNieuweVestiging(event,this.dataset.id)"><label>Omschrijving<input name="omschrijving" maxlength="80"></label>'
    + '<label>Straat<input name="straat" maxlength="120"></label><label>Huisnummer<input name="huisnummer" type="number" min="1" max="99999" step="1" inputmode="numeric"></label><label>Toevoeging<input name="toevoeging" maxlength="8"></label>'
    + '<label>Postcode<input name="postcode" maxlength="7" autocomplete="off"></label><label>Plaats<input name="plaats" maxlength="80"></label><button class="btn btn-sm" type="submit">Vestiging toevoegen</button></form>';
}
// ── KVM-074 (18-12-2026): documenten bij een relatie, zonder traject; later koppelen aan een traject of koopmandaat ──
// Koppelen zet alleen een verwijzing: er wordt niets gekopieerd of opnieuw geüpload. De server bepaalt wie wat mag.
var WR_RDOC_SOORT = { opdrachtbevestiging: 'Opdrachtbevestiging', informatiememorandum: 'Informatiememorandum', jaarrekening: 'Jaarrekening', correspondentie: 'Correspondentie', overig: 'Overig' };
function wrRelDocLaad(id) {
  var tok = G.token;
  WR.rel.rdoc = { id: id, lijst: null };
  wrApi('GET', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/documenten').then(function (r) {
    if (!wrZelfdeSessie(tok) || !WR.rel.rdoc || WR.rel.rdoc.id !== id) return;
    var goed = r.status === 200 && r.json && Array.isArray(r.json.documenten);
    WR.rel.rdoc = { id: id, lijst: goed ? r.json.documenten : null, fout: goed ? null : ((r.json && r.json.error) || 'Documenten konden niet worden geladen.') };
    wrTekenRelaties();
  });
  if (!WR.rel.kmLijst) wrApi('GET', '/mna/honorarium/mandaten').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.rel.kmLijst = r.status === 200 && r.json && Array.isArray(r.json.koopmandaten) ? r.json.koopmandaten : [];
  });
}
function wrRelDocHtml(o) {
  var v = WR.rel.rdoc, id = wrEsc(o.id);
  var h = '<h3 class="wr-h3">Documenten</h3><div class="wr-sub">Opdrachtbevestigingen, memoranda, jaarrekeningen en correspondentie bij deze relatie. Je hebt er geen traject voor nodig en kunt een document later aan een traject of koopmandaat koppelen.</div>';
  if (!v || v.id !== o.id || (!v.lijst && !v.fout)) return h + '<div class="wr-sub">Laden…</div>';
  if (v.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(v.fout) + '</div>';
  var trj = (G.trajecten || []), km = WR.rel.kmLijst || [];
  h += v.lijst.length ? '<div data-testid="relatiedocumenten">' + v.lijst.map(function (d) {
    var kop = [];
    if (d.traject_id) kop.push('traject ' + (d.traject_naam || 'buiten jouw zicht'));
    if (d.koopmandaat_id) kop.push('koopmandaat ' + (d.koopmandaat_naam || 'buiten jouw zicht'));
    var opties = '<option value="">Koppelen aan…</option>' + trj.map(function (t) { return '<option value="t:' + wrEsc(t.id) + '">Traject: ' + wrEsc(t.kantoor_naam || t.id) + '</option>'; }).join('')
      + km.map(function (m) { return '<option value="m:' + wrEsc(m.id) + '">Koopmandaat: ' + wrEsc(m.naam || m.id) + '</option>'; }).join('');
    return '<div class="wr-regel" data-testid="relatiedoc"><b>' + wrEsc(d.naam) + '</b> <span class="wr-label wr-grijs">' + wrEsc(WR_RDOC_SOORT[d.soort] || d.soort || 'Overig') + '</span>'
      + ' <span class="wr-sub" data-testid="relatiedoc-grootte">' + wrEsc(kvmOmvang(d.grootte)) + '</span>'
      + ' <span class="wr-sub">' + wrEsc(wrDatum(d.created_at)) + (d.toegevoegd_door ? ' · ' + wrEsc(d.toegevoegd_door) : '') + '</span>'
      + (kop.length ? '<div class="wr-sub" data-testid="relatiedoc-koppeling">Gekoppeld aan ' + wrEsc(kop.join(' en ')) + '</div>' : '')
      + ' <span class="wr-balk"><button type="button" class="wr-link" data-did="' + wrEsc(d.id) + '" data-naam="' + wrEsc(d.naam) + '" onclick="wrRelDocDownload(this)">Downloaden</button>'
      + '<select data-did="' + wrEsc(d.id) + '" data-testid="relatiedoc-koppel" onchange="wrRelDocKoppel(this)" aria-label="Koppelen aan traject of koopmandaat">' + opties + '</select>'
      + (d.traject_id ? '<button type="button" class="wr-link" data-did="' + wrEsc(d.id) + '" data-veld="traject_id" onclick="wrRelDocLos(this)">Los van traject</button>' : '')
      + (d.koopmandaat_id ? '<button type="button" class="wr-link" data-did="' + wrEsc(d.id) + '" data-veld="koopmandaat_id" onclick="wrRelDocLos(this)">Los van koopmandaat</button>' : '')
      + '<button type="button" class="wr-link" data-did="' + wrEsc(d.id) + '" data-naam="' + wrEsc(d.naam) + '" onclick="wrRelDocVerwijder(this)">Verwijderen</button></span></div>';
  }).join('') + '</div>' : '<div class="wr-leeg">Nog geen documenten bij deze relatie.</div>';
  return h + '<form class="wr-form" data-id="' + id + '" data-testid="relatiedoc-form" onsubmit="return wrRelDocUpload(event,this.dataset.id)"><label>Soort<select name="soort">'
    + Object.keys(WR_RDOC_SOORT).map(function (k) { return '<option value="' + k + '">' + WR_RDOC_SOORT[k] + '</option>'; }).join('') + '</select></label>'
    + '<label>Bestand<input name="bestand" type="file" required accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.eml,.msg,.pptx"></label><button class="btn btn-sm" type="submit">Document toevoegen</button></form>';
}
function wrRelDocUpload(e, id) {
  e.preventDefault();
  var f = e.target, knop = f.querySelector('button[type=submit]'), bestand = f.bestand.files && f.bestand.files[0];
  if (!bestand) { wrMeld('fout', 'Kies een bestand.'); return false; }
  if (bestand.size > 15 * 1024 * 1024) { wrMeld('fout', 'Het bestand is groter dan 15 MB.'); return false; }
  if (knop && knop.disabled) return false; if (knop) knop.disabled = true;
  var tok = G.token, rd = new FileReader();
  rd.onload = function () {
    // Sessiebinding vóór verzending: bij een accountwisseling tijdens het lezen gaat het bestand nooit onder de nieuwe identiteit weg.
    if (!wrZelfdeSessie(tok)) return;
    wrApi('POST', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/documenten', { naam: bestand.name, soort: f.soort.value, bestand_base64: String(rd.result || '') }).then(function (r) {
      if (!wrZelfdeSessie(tok)) return;
      if (knop) knop.disabled = false;
      if (r.status !== 200) { wrMeld('fout', (r.json && r.json.error) || 'Het document is niet toegevoegd.'); wrTekenRelaties(); return; }
      wrMeld('ok', 'Document toegevoegd.'); wrRelDocLaad(id);
    });
  };
  rd.onerror = function () { if (knop) knop.disabled = false; wrMeld('fout', 'Het bestand kon niet worden gelezen.'); };
  rd.readAsDataURL(bestand);
  return false;
}
function wrRelDocDownload(el) {
  var tok = G.token;
  fetchMetTimeout(WORKER + '/gebruikers/crm/documenten/' + encodeURIComponent(el.dataset.did) + '/bestand', { headers: { 'x-gebruiker-token': G.token }, cache: 'no-store' }, 60000).then(function (r) {
    if (tok !== G.token) return;
    if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { wrMeld('fout', (j && j.error) || 'Downloaden lukte niet.'); wrTekenRelaties(); });
    return r.blob().then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = el.dataset.naam || 'document'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); });
  }).catch(function () { wrMeld('fout', 'Geen verbinding. Probeer het opnieuw.'); wrTekenRelaties(); });
}
function wrRelDocActie(pad, body, ok) {
  var tok = G.token, orgId = WR.rel.org && WR.rel.org.organisatie && WR.rel.org.organisatie.id;
  wrApi('POST', pad, body).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status !== 200) { wrMeld('fout', (r.json && r.json.error) || 'Dat lukte niet.'); wrTekenRelaties(); return; }
    if (r.json && r.json.opruiming_open) wrMeld('fout', r.json.melding || 'Het document is uit het dossier gehaald, maar het bestand zelf wordt nog opgeruimd. Dit wordt automatisch hersteld.');
    else wrMeld('ok', ok);
    if (orgId) wrRelDocLaad(orgId);
  });
}
function wrRelDocKoppel(sel) {
  var v = sel.value; if (!v) return;
  var body = v.charAt(0) === 't' ? { traject_id: v.slice(2) } : { koopmandaat_id: v.slice(2) };
  sel.disabled = true;
  wrRelDocActie('/gebruikers/crm/documenten/' + encodeURIComponent(sel.dataset.did) + '/koppelen', body, 'Document gekoppeld. Er is niets gekopieerd.');
}
function wrRelDocLos(el) {
  var body = {}; body[el.dataset.veld] = null;
  wrRelDocActie('/gebruikers/crm/documenten/' + encodeURIComponent(el.dataset.did) + '/koppelen', body, 'Koppeling verwijderd. Het document blijft bij de relatie.');
}
function wrRelDocVerwijder(el) {
  if (!confirm('Document "' + (el.dataset.naam || '') + '" definitief verwijderen bij deze relatie?')) return;
  wrRelDocActie('/gebruikers/crm/documenten/' + encodeURIComponent(el.dataset.did) + '/verwijderen', {}, 'Document verwijderd.');
}
function wrNieuweVestiging(e, id) {
  var f = e.target, nr = f.huisnummer.value.trim();
  return wrRelatiePost(e, '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/vestigingen', { idem: f.dataset.idem, omschrijving: f.omschrijving.value.trim(), straat: f.straat.value.trim(), huisnummer: nr === '' ? null : Number(nr), toevoeging: f.toevoeging.value.trim(), postcode: f.postcode.value.trim(), plaats: f.plaats.value.trim() }, 'Vestiging toegevoegd.');
}
function wrVestigingActie(el, soort) {
  if (el.disabled) return; el.disabled = true;
  var tok = G.token, orgId = WR.rel.org && WR.rel.org.organisatie && WR.rel.org.organisatie.id;
  wrApi('POST', '/gebruikers/crm/vestigingen/' + encodeURIComponent(el.dataset.vid) + '/' + soort, {}).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status !== 200) { el.disabled = false; wrMeld('fout', (r.json && r.json.error) || 'Dat lukte niet.'); wrTekenRelaties(); return; }
    wrMeld('ok', soort === 'zoek' ? 'Adres opnieuw gezocht.' : 'Vestiging verwijderd.'); if (orgId) wrOpenRelatie(orgId);
  });
}
// ── ACCEPT-020 stap 4: kansweging, kantoorprofiel, matching en van kans naar traject ──
function wrKansPct(p) { return p === null || p === undefined ? '<span class="wr-sub">onbekend</span>' : wrEsc(p + '%'); }
// Totaal gewogen pipeline: de gewogen waarde per kans komt uit de backend (één rekenregel); hier alleen optellen, onbekend apart tellen.
function wrKansTotaal(lijst) {
  var open = lijst.filter(function (o) { return o.fase !== 'gewonnen' && o.fase !== 'verloren'; }), som = 0, bekend = 0;
  open.forEach(function (o) { if (o.gewogen_waarde !== null && o.gewogen_waarde !== undefined) { som += Number(o.gewogen_waarde); bekend++; } });
  if (!open.length) return '';
  var mist = open.length - bekend;
  return '<div class="wr-sub" data-testid="kans-totaal">Gewogen pipeline van ' + open.length + ' open kans' + (open.length === 1 ? '' : 'en') + ': ' + (bekend ? wrEsc(wrEuro(som)) + (mist ? ' (deels onbekend: ' + mist + ' van ' + open.length + ')' : '') : 'onbekend') + '. Slagingskans × verwachte waarde; vul ze per kans in bij de relatie.</div>';
}
var WR_PROFIEL_VELDEN = [['regio', 'Regio', 'text', 100], ['omzet_min', 'Omzet vanaf (€)', 'bedrag'], ['omzet_max', 'Omzet tot (€)', 'bedrag'], ['medewerkers', 'Medewerkers', 'number'], ['diensten', 'Diensten', 'text', 500], ['biedt', 'Biedt (te koop, samenwerking)', 'area', 1000], ['zoekt', 'Zoekt (overname, uitbreiding)', 'area', 1000], ['kantoortype', 'Soort kantoor', 'select']];
// KVM-068: soort kantoor voor Quick Match; leeg = onbekend (nooit afgeleid).
var WR_KANTOORTYPE_OPTIES = [['', 'Onbekend'], ['accountantskantoor', 'Accountantskantoor'], ['administratiekantoor', 'Administratiekantoor'], ['beide', 'Beide']];
function wrProfielHtml(o) {
  var p = {}; try { p = JSON.parse(o.profiel_json || '{}') || {}; } catch (e) { p = {}; }
  var veld = function (v) { var w = p[v[0]] === undefined || p[v[0]] === null ? '' : String(p[v[0]]); if (v[2] === 'select') return '<label>' + v[1] + ' <select name="' + v[0] + '">' + WR_KANTOORTYPE_OPTIES.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === w ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></label>'; return '<label>' + v[1] + (v[2] === 'area' ? ' <textarea name="' + v[0] + '" maxlength="' + v[3] + '" rows="2">' + wrEsc(w) + '</textarea>' : v[2] === 'bedrag' ? ' <input name="' + v[0] + '" ' + kvmBedragVeld() + ' value="' + wrEsc(kvmBedragTekst(w)) + '">' : ' <input name="' + v[0] + '" type="' + v[2] + '"' + (v[2] === 'number' ? ' min="0" step="' + (v[0] === 'medewerkers' ? '1' : '0.01') + '"' : ' maxlength="' + v[3] + '"') + ' value="' + wrEsc(w) + '">') + '</label>'; };
  return '<h3 class="wr-h3">Kantoorprofiel</h3><div class="wr-sub">Gebruikt voor matching. Leeg laten = onbekend; dat telt bij matching niet mee.</div>'
    + '<form class="wr-form" data-testid="profiel-form" data-id="' + wrEsc(o.id) + '" data-rev="' + Number(o.profiel_rev || 0) + '" onsubmit="return wrProfielOpslaan(event)">' + WR_PROFIEL_VELDEN.map(veld).join('') + '<button type="submit" class="btn btn-sm">Profiel opslaan</button></form>';
}
function wrProfielOpslaan(e) {
  e.preventDefault(); var f = e.target, knop = f.querySelector('button[type=submit]'); if (knop.disabled) return false;
  var profiel = {}, fout = '';
  WR_PROFIEL_VELDEN.forEach(function (v) { var el = f.elements[v[0]]; if ((el.validity && el.validity.badInput) || (v[2] === 'bedrag' && kvmBedragFout(el))) fout = v[1] + ': geen geldig getal.'; var w = el.value.trim(); if (w !== '') profiel[v[0]] = v[2] === 'bedrag' ? kvmLeesBedrag(w) : v[2] === 'number' ? Number(w) : w; });
  if (fout) { wrMeld('fout', fout); wrTekenRelaties(); return false; }
  knop.disabled = true; var tok = G.token, id = f.getAttribute('data-id');
  wrApi('POST', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/profiel', { rev: Number(f.getAttribute('data-rev')), profiel: profiel }).then(function (r) {
    if (!wrZelfdeSessie(tok)) return; knop.disabled = false;
    if (r.status === 200) { wrMeld('ok', 'Kantoorprofiel opgeslagen.'); WR.rel.matches = null; wrOpenRelatie(id); return; }
    wrMeld('fout', r.status === 409 ? 'Het profiel is intussen door iemand anders gewijzigd; het actuele profiel is geladen. Controleer en sla opnieuw op.' : (r.json && r.json.error) || 'Niet opgeslagen.');
    if (r.status === 409) wrOpenRelatie(id); else wrTekenRelaties();
  });
  return false;
}
function wrKansWegingHtml(x) {
  return '<form class="wr-form wr-kans-weging" data-id="' + wrEsc(x.id) + '" data-rev="' + Number(x.kans_rev || 0) + '" onsubmit="return wrKansWegingOpslaan(event)"><label>Slagingskans (%) <input name="pct" type="number" min="0" max="100" step="1" style="width:5rem" aria-label="Slagingskans ' + wrEsc(x.omschrijving || x.id) + '" value="' + (x.slagingskans_pct === null || x.slagingskans_pct === undefined ? '' : x.slagingskans_pct) + '"></label>'
    + '<label>Verwachte waarde (€) <input name="waarde" ' + kvmBedragVeld() + ' style="width:8rem" aria-label="Verwachte waarde ' + wrEsc(x.omschrijving || x.id) + '" value="' + wrEsc(kvmBedragTekst(x.verwachte_waarde)) + '"></label>'
    + '<span class="wr-sub">gewogen ' + (x.slagingskans_pct === null || x.slagingskans_pct === undefined || x.verwachte_waarde === null || x.verwachte_waarde === undefined ? 'onbekend' : wrEsc(wrEuro(Math.round(Number(x.verwachte_waarde) * Number(x.slagingskans_pct)) / 100))) + '</span>'
    + '<button type="submit" class="btn-outline wr-klein">Opslaan</button>'
    + (x.fase === 'verloren' || x.gekoppeld_traject_ref ? '' : '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(x.id) + '" onclick="wrKansNaarTraject(this.dataset.id)">Traject starten</button>') + '</form>';
}
function wrKansWegingOpslaan(e) {
  e.preventDefault(); var f = e.target, knop = f.querySelector('button[type=submit]'); if (knop.disabled) return false;
  if ((f.elements.pct.validity && f.elements.pct.validity.badInput) || kvmBedragFout(f.elements.waarde)) { wrMeld('fout', 'Vul een geldig getal in (leeg = onbekend).'); wrTekenRelaties(); return false; }
  knop.disabled = true; var tok = G.token, orgId = WR.rel.org && WR.rel.org.organisatie && WR.rel.org.organisatie.id;
  wrApi('POST', '/gebruikers/crm/opportunities/' + encodeURIComponent(f.getAttribute('data-id')) + '/kans', { rev: Number(f.getAttribute('data-rev')), slagingskans_pct: f.elements.pct.value === '' ? null : Number(f.elements.pct.value), verwachte_waarde: kvmLeesBedrag(f.elements.waarde.value) }).then(function (r) {
    if (!wrZelfdeSessie(tok)) return; knop.disabled = false;
    if (r.status === 200) wrMeld('ok', 'Kansweging opgeslagen.');
    else wrMeld('fout', r.status === 409 ? 'Intussen door iemand anders gewijzigd; de actuele waarde is geladen.' : (r.json && r.json.error) || 'Niet opgeslagen.');
    WR.rel.opps = null; if (orgId) wrOpenRelatie(orgId); wrLaadRelaties();
  });
  return false;
}
// Van kans naar traject zonder dubbele invoer: het bestaande formulier 'Nieuw traject', vooraf ingevuld met de relatie en
// gekoppeld aan de kans (besluit Marcel 04-12-2026, optie A: geen pakketkeuze, gewone trajectfee-regels).
function wrKansNaarTraject(oppId) {
  var d = WR.rel.org || {}, o = d.organisatie || {}, x = (d.opportunities || []).filter(function (k) { return k.id === oppId; })[0];
  if (!x) return;
  wrTrajectVoorKans(o, x, (d.contactpersonen || [])[0]);
}
// Gedeelde opzet voor 'Traject starten' (relatie) en 'Opdracht aanmaken' (lead): het bestaande formulier Nieuw traject, vooraf ingevuld
// en gekoppeld aan de kans. Geen automatische facturatie of communicatie; de adviseur bevestigt zelf in het formulier.
function wrTrajectVoorKans(o, x, c) {
  if (typeof nieuwTraject !== 'function') return;
  nieuwTraject({ organisatie_id: o.id, crm_opportunity_id: x.id, naam: o.naam, type: x.type, waarde: x.waarde !== undefined ? x.waarde : x.verwachte_waarde });
  var zet = function (id, w) { var el = document.getElementById(id); if (el && w) el.value = w; };
  zet('n-naam', o.naam); zet('n-adres', o.plaats);
  zet('n-opdrgever', x.type === 'buy-side' ? 'koper' : 'verkoper');
  zet('n-type', x.type === 'buy-side' ? 'Overname' : 'Verkoop');
  var sec = document.getElementById('n-sector'), sl = String(o.sector || '').toLowerCase();
  if (sec && sl) [].slice.call(sec.options).forEach(function (op) { if (op.value === sl || op.text.toLowerCase() === sl) sec.value = op.value; });
  if (c) { zet('n-contact', c.naam); zet('n-email', c.email); }
}
function wrMatchesLaden(id) {
  var tok = G.token; WR.rel.matches = { laden: true, id: id }; wrTekenRelaties();
  wrApi('GET', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/matches').then(function (r) {
    if (!wrZelfdeSessie(tok) || !WR.rel.matches || WR.rel.matches.id !== id) return;
    WR.rel.matches = r.status === 200 ? Object.assign({ id: id }, r.json) : { id: id, fout: (r.json && r.json.error) || 'Matching kon niet worden geladen.' };
    wrTekenRelaties();
  });
}
var WR_UITKOMST = { past: ['wr-groen', 'past'], 'past niet': ['wr-rood', 'past niet'], onbekend: ['wr-grijs', 'onbekend'] };
function wrMatchesHtml(o) {
  var m = WR.rel.matches;
  var h = '<h3 class="wr-h3">Matching</h3><div class="wr-sub">Voorstellen op regio, omzet, sector en wat de één biedt en de ander zoekt. Per criterium: past, past niet of onbekend. Jij beslist.</div>';
  if (!m || m.id !== o.id) return h + '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(o.id) + '" onclick="wrMatchesLaden(this.dataset.id)">Passende partijen zoeken</button>';
  if (m.laden) return h + '<div class="wr-sub">Zoeken…</div>';
  if (m.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(m.fout) + '</div>';
  if (!m.rol.verkoper && !m.rol.koper) return h + '<div class="wr-leeg" data-testid="match-geen-rol">Voeg een verkoop- of koopkans toe, of vul bij het profiel in wat deze relatie biedt of zoekt.</div>';
  var lijst = function (titel, xs) {
    return '<h4 class="wr-h3">' + titel + '</h4>' + (xs.length ? '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="matches"><thead><tr><th>Partij</th><th>Criteria</th></tr></thead><tbody>' + xs.map(function (x) {
      return '<tr><td>' + (x.soort === 'relatie' ? '<button type="button" class="wr-link" data-id="' + wrEsc(x.id) + '" onclick="WR.rel.matches=null;wrOpenRelatie(this.dataset.id)">' + wrEsc(x.naam) + '</button>' : wrEsc(x.naam) + ' <span class="wr-sub">koopmandaat</span>') + '<div class="wr-sub">' + x.past + ' van ' + x.criteria.length + ' criteria passen</div></td><td>'
        + x.criteria.map(function (c) { var u = WR_UITKOMST[c.uitkomst] || WR_UITKOMST.onbekend; return '<div><span class="wr-label ' + u[0] + '">' + u[1] + '</span> ' + wrEsc(c.naam) + ' <span class="wr-sub">' + wrEsc(c.toelichting) + '</span></div>'; }).join('') + '</td></tr>';
    }).join('') + '</tbody></table></div>' : '<div class="wr-leeg">Geen passende partijen gevonden.</div>');
  };
  if (m.rol.verkoper) h += lijst('Passende kopers en zoekprofielen', m.kopers);
  if (m.rol.koper) h += lijst('Passende verkopers', m.verkopers);
  return h + '<button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(o.id) + '" onclick="wrMatchesLaden(this.dataset.id)">Opnieuw zoeken</button>';
}
function wrRelatieDetail(d) {
  var o = d.organisatie || {}, id = wrEsc(o.id);
  var h = '<button type="button" class="wr-link" onclick="WR.rel.org=null;WR.rel.openId=null;wrTekenRelaties()">← Alle relaties</button><h2 class="wr-h">' + wrEsc(o.naam) + '</h2><div class="wr-sub">' + [o.plaats, o.sector, o.kvk_nummer ? 'KvK ' + o.kvk_nummer : ''].filter(Boolean).map(wrEsc).join(' · ') + '</div>';
  // CRM-PLAATS-1012: plaats aanpassen in regulier relatiebeheer (met controle op een gelijktijdige wijziging).
  h += '<details class="wr-groep" data-testid="rel-plaats"><summary class="wr-groep-kop">Plaats wijzigen</summary><form class="wr-form" data-id="' + id + '" data-oud="' + wrEsc(o.plaats || '') + '" onsubmit="return wrPlaatsOpslaan(event,this)">'
    + '<label>Plaats<input name="plaats" required maxlength="80" value="' + wrEsc(o.plaats || '') + '"></label><button type="submit" class="btn">Opslaan</button></form></details>';
  h += '<button type="button" class="btn btn-sm" data-id="'+id+'" data-n="'+wrEsc(o.naam)+'" onclick="bvOpen({organisatie_id:this.dataset.id,organisatie_naam:this.dataset.n})">+ Quick Visit · Bezoekverslag</button>';
  h += wrRelBeheerHtml(o);
  h += '<h3 class="wr-h3">Kansen</h3>' + ((d.opportunities || []).length ? (d.opportunities || []).map(function (x) { x.organisatie_naam = o.naam; return '<div class="wr-regel">' + (x.type === 'buy-side' ? 'Koopzijde' : 'Verkoopzijde') + ' · ' + wrEsc(x.omschrijving || '') + ' ' + wrFaseSelect(x) + (x.gekoppeld_traject_ref ? ' <span class="wr-label wr-groen">traject gestart</span>' : '') + wrKansWegingHtml(x) + '</div>'; }).join('') : '<div class="wr-leeg">Nog geen kansen.</div>')
    + '<form class="wr-form" data-id="' + id + '" onsubmit="return wrNieuweKans(event,this.dataset.id)"><label>Soort<select name="type"><option value="sell-side">Verkoopzijde</option><option value="buy-side">Koopzijde</option></select></label><label>Omschrijving<input name="omschrijving" maxlength="500"></label><button class="btn btn-sm" type="submit">Kans toevoegen</button></form>';
  h += wrProfielHtml(o) + wrMatchesHtml(o);
  h += wrVestigingenHtml(o);
  h += wrRelDocHtml(o);
  h += '<h3 class="wr-h3">Contactpersonen</h3>' + ((d.contactpersonen || []).length ? d.contactpersonen.map(function (c) { return '<div class="wr-regel">' + wrEsc(c.naam) + ' <span class="wr-sub">' + [c.functie, c.email, c.telefoon].filter(Boolean).map(wrEsc).join(' · ') + '</span></div>'; }).join('') : '<div class="wr-leeg">Nog geen contactpersonen.</div>')
    + '<form class="wr-form" data-id="' + id + '" onsubmit="return wrNieuwContact(event,this.dataset.id)"><label>Naam<input name="naam" required maxlength="200"></label><label>Functie<input name="functie" maxlength="100"></label><label>E-mail<input name="email" type="email" maxlength="200"></label><label>Telefoon<input name="telefoon" maxlength="40"></label><button class="btn btn-sm" type="submit">Contactpersoon toevoegen</button></form>';
  h += '<h3 class="wr-h3">Historie</h3>' + ((d.activiteiten || []).length ? d.activiteiten.map(function (a) { return '<div class="wr-regel"><span class="wr-sub">' + wrEsc(wrDatum(a.created_at)) + ' · ' + wrEsc(a.type) + (a.zichtbaarheid === 'privé' ? ' · privé' : '') + '</span><div>' + wrEsc(a.tekst) + '</div></div>'; }).join('') : '<div class="wr-leeg">Nog geen notities of gesprekken.</div>')
    + '<form class="wr-form" data-id="' + id + '" onsubmit="return wrNieuweNotitie(event,this.dataset.id)"><label>Soort<select name="type"><option value="notitie">Notitie</option><option value="gesprek">Gesprek</option><option value="mail">Mail</option><option value="taak">Taak</option></select></label><label>Tekst<input name="tekst" required maxlength="4000"></label><label>Zichtbaar voor<select name="zichtbaarheid"><option value="kantoor">Kantoor</option><option value="privé">Alleen mij</option></select></label><button class="btn btn-sm" type="submit">Vastleggen</button></form><div class="wr-sub" data-testid="dicteer-uitleg">Dicteren kan met de dicteerfunctie van je eigen telefoon of computer (de microfoontoets op het toetsenbord). KVM neemt zelf geen geluid op; hoe je toestel met je stem omgaat bepaalt de fabrikant van je toestel.</div>';
  return h;
}
// A20-REL: status (actief, inactief, gearchiveerd) en relatieverantwoordelijke.
var WR_REL_STATUS = { actief: ['Actief', 'wr-groen'], inactief: ['Inactief', 'wr-grijs'], gearchiveerd: ['Gearchiveerd', 'wr-grijs'] };
function wrRelStatus(s) { var x = WR_REL_STATUS[s] || [s || 'Actief', 'wr-grijs']; return '<span class="wr-label ' + x[1] + '">' + wrEsc(x[0]) + '</span>'; }
function wrRelBeheerHtml(o) {
  var id = wrEsc(o.id), m = WR.medew || {}, lijst = m.medewerkers || [];
  var h = '<div class="wr-paneel"><div class="wr-regel">' + wrRelStatus(o.status) + (o.status !== 'actief' && o.status_datum ? ' <span class="wr-sub">sinds ' + wrEsc(o.status_datum) + (o.status_reden ? ' · ' + wrEsc(o.status_reden) : '') + '</span>' : '') + '</div>';
  h += '<form class="wr-form" data-id="' + id + '" onsubmit="return wrZetRelStatus(event,this.dataset.id)"><label>Status<select name="status">' + Object.keys(WR_REL_STATUS).map(function (k) { return '<option value="' + k + '"' + (k === o.status ? ' selected' : '') + '>' + WR_REL_STATUS[k][0] + '</option>'; }).join('') + '</select></label>'
    + '<label>Reden (optioneel)<input name="reden" maxlength="300" value="' + wrEsc(o.status !== 'actief' ? (o.status_reden || '') : '') + '"></label><label>Per datum<input name="datum" type="date" value="' + wrEsc(o.status !== 'actief' ? (o.status_datum || '') : '') + '"></label><button class="btn btn-sm" type="submit">Status opslaan</button></form>';
  if (m.mag_toewijzen) h += '<form class="wr-form" data-id="' + id + '" onsubmit="return wrWijsRelatieToe(event,this.dataset.id)"><label>Relatieverantwoordelijke<select name="verantwoordelijke_id"><option value="">Niet toegewezen</option>' + lijst.map(function (x) { return '<option value="' + wrEsc(x.id) + '"' + (x.id === o.verantwoordelijke_id ? ' selected' : '') + '>' + wrEsc(x.naam) + '</option>'; }).join('') + '</select></label><button class="btn btn-sm" type="submit">Toewijzen</button></form>';
  else h += '<div class="wr-sub">Relatieverantwoordelijke: ' + wrEsc(o.verantwoordelijke_naam || 'niet toegewezen') + '</div>';
  return h + '<div class="wr-sub">Een gearchiveerde relatie verdwijnt uit de standaardlijst maar blijft met alle kansen, documenten en historie bewaard en vindbaar via het statusfilter.</div></div>';
}
function wrZetRelStatus(e, id) { var f = e.target; return wrRelatiePost(e, '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/status', { status: f.status.value, reden: f.reden.value.trim(), datum: f.datum.value }, 'Status opgeslagen.'); }
function wrWijsRelatieToe(e, id) { var f = e.target; return wrRelatiePost(e, '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/toewijzen', { verantwoordelijke_id: f.verantwoordelijke_id.value || null }, 'Relatieverantwoordelijke opgeslagen.'); }
function wrPlaatsOpslaan(e, f) {
  e.preventDefault();
  var knop = f.querySelector('button[type=submit]'); if (knop.disabled) return false; knop.disabled = true;
  var tok = G.token, id = f.dataset.id;
  wrApi('POST', '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/gegevens', { plaats: f.plaats.value, plaats_oud: f.dataset.oud || '' }).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    knop.disabled = false;
    if (r.status === 200) wrMeld('ok', r.json && r.json.gewijzigd ? 'Plaats opgeslagen.' : 'Plaats was al zo ingevuld.');
    else wrMeld('fout', (r.json && r.json.error) || 'Niet opgeslagen.');
    WR.rel.opps = null; wrOpenRelatie(id); wrLaadRelaties();
  });
  return false;
}
function wrRelatiePost(e, pad, body, ok) {
  e.preventDefault();
  var knop = e.target.querySelector('button[type=submit]');
  if (knop && knop.disabled) return false;
  if (knop) knop.disabled = true;
  var tok = G.token, orgId = WR.rel.org && WR.rel.org.organisatie && WR.rel.org.organisatie.id;
  wrApi('POST', pad, body).then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (knop) knop.disabled = false;
    if (r.status !== 200) { wrMeld('fout', (r.json && r.json.error) || 'Niet opgeslagen.'); wrTekenRelaties(); return; }
    wrMeld('ok', ok); WR.rel.opps = null; if (orgId) wrOpenRelatie(orgId); wrLaadRelaties();
  });
  return false;
}
function wrNieuweKans(e, id) { var f = e.target; return wrRelatiePost(e, '/gebruikers/crm/opportunities', { organisatie_id: id, type: f.type.value, omschrijving: f.omschrijving.value.trim() }, 'Kans toegevoegd als nieuwe lead.'); }
function wrNieuwContact(e, id) { var f = e.target; return wrRelatiePost(e, '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/contactpersonen', { naam: f.naam.value.trim(), functie: f.functie.value.trim(), email: f.email.value.trim(), telefoon: f.telefoon.value.trim() }, 'Contactpersoon toegevoegd.'); }
function wrNieuweNotitie(e, id) { var f = e.target; return wrRelatiePost(e, '/gebruikers/crm/organisaties/' + encodeURIComponent(id) + '/activiteiten', { type: f.type.value, tekst: f.tekst.value.trim(), zichtbaarheid: f.zichtbaarheid.value }, 'Vastgelegd.'); }

// ── ACCEPT-020: Kantoor (medewerkers en kantoorbeheer) ──
// GET /mna/werkruimte/kantoor: een kantooreigenaar ziet alle medewerkers, een collega alleen zichzelf. Wijzigingen aan
// A20-MED (04-12): de kantooreigenaar beheert medewerkers zelf via /mna/kantoor/medewerkers (uitnodigen, wijzigen,
// deactiveren met overdracht, heractiveren). Modules blijven kantoorniveau en lopen via Bisschops Financing.
var WR_CRM_TOEGANG = { beheer: 'alle relaties, ook toewijzen', team: 'alle relaties van het kantoor', eigen: 'alleen eigen relaties', geen: 'geen toegang' };
// Rollen en rechten: beschrijft de bestaande, afgedwongen autorisatie (backend 55-werkruimte, 38-crm, 76-partnercockpit). Relaties en financiën zijn per medewerker instelbaar.
var WR_RECHTEN = [
  ['Opdrachten en OHW-overleg', 'alle opdrachten van het kantoor', 'alleen de eigen opdrachten'],
  ['Acties toewijzen', 'aan iedere medewerker van het kantoor', 'aan zichzelf'],
  ['Pipeline en forecast, budget en realisatie', 'zien en wijzigen', 'volgens het financiële recht per medewerker (standaard geen)'],
  ['Kans op uitval per opdracht', 'zien en invullen', 'volgens het financiële recht, in Pipeline en forecast'],
  ['Koppeling met het financiële pakket', 'beheren', 'geen toegang'],
  ['Medewerkers', 'uitnodigen, wijzigen, deactiveren met overdracht', 'alleen zichzelf zien'],
  ['Relaties en matching', 'volgens de toegang per medewerker hieronder', 'volgens de toegang per medewerker hieronder']
];
// Werkverdeling per medewerker uit het OHW-overleg: opdrachten op naam (verantwoordelijke_id) en open acties (eigenaar_id).
// Telt op id, nooit op naam; ontbreekt het overleg, dan staat er onbekend.
function wrWerkverdeling(lid) {
  var o = WR.overleg;
  if (!o || o.fout || !Array.isArray(o.mandaten)) return null;
  var vandaag = wrVandaagIso(), opdr = 0, open = 0, laat = 0;
  o.mandaten.forEach(function (x) {
    if (x.verantwoordelijke_id === lid.id) opdr++;
    (x.acties || []).forEach(function (a) { if (a.status === 'open' && a.eigenaar_id === lid.id) { open++; if (a.deadline && a.deadline < vandaag) laat++; } });
  });
  return { opdr: opdr, open: open, laat: laat };
}
// Werkregel 71 (11-12-2026): Kantoorbeheer in tabbladen i.p.v. één lange pagina (was 1556 px hoog bij twee medewerkers).
function wrKbTabs(eig) { return [['medewerkers', 'Medewerkers en werkverdeling'], ['rechten', 'Rollen en rechten']].concat(eig ? [['instellingen', 'Kantoorinstellingen']] : []).concat([['modules', 'Modules']]); }
function wrKbTab(eig) { var t = WR.kbTab; return wrKbTabs(eig).some(function (x) { return x[0] === t; }) ? t : 'medewerkers'; }
function wrKbO(t, eig) { return '<div class="wr-kb-tab" data-kb-tab="' + t + '"' + (t === wrKbTab(eig) ? '' : ' hidden') + '>'; }
function wrKbTabsHtml(eig) {
  var a = wrKbTab(eig);
  return '<div class="kd-tabs" role="tablist" aria-label="Onderdelen van kantoorbeheer" data-testid="kb-tabs">' + wrKbTabs(eig).map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (t[0] === a ? ' kd-actief' : '') + '" data-kb-knop="' + t[0] + '" aria-selected="' + (t[0] === a) + '" onclick="wrKbKiesTab(this.dataset.kbKnop)">' + t[1] + '</button>'; }).join('') + '</div>';
}
function wrKbKiesTab(t) {
  WR.kbTab = t;
  document.querySelectorAll('[data-kb-tab]').forEach(function (el) { el.hidden = el.getAttribute('data-kb-tab') !== t; });
  document.querySelectorAll('[data-kb-knop]').forEach(function (b) { var aan = b.getAttribute('data-kb-knop') === t; b.classList.toggle('kd-actief', aan); b.setAttribute('aria-selected', String(aan)); });
}
function wrTekenKantoor() {
  var k = WR.kantoor, h = '<div class="wr-kop"><h1 class="wr-titel">Kantoorbeheer</h1><div class="wr-sub">Je kantoor op één plek: medewerkers en werkverdeling, rollen en rechten, modules, huisstijl en koppelingen.</div></div>';
  if (!k) h += '<div class="wr-sub">Laden…</div>';
  else if (k.fout) h += '<div class="wr-melding wr-rood-bg">' + wrEsc(k.fout) + '</div>';
  else if (!k.kantoor) h += '<div class="wr-leeg">Aan je account is nog geen kantoor gekoppeld. Neem contact op met Bisschops Financing.</div>';
  else {
    var eig = k.rol === 'eigenaar', ovFout = WR.overleg && WR.overleg.fout;
    h += '<div class="wr-paneel"><b>' + wrEsc(k.kantoor.naam) + '</b> <span class="wr-sub">· je rol: ' + (eig ? 'kantooreigenaar' : 'medewerker') + '</span>'
      + '<div class="wr-balk"><button type="button" class="btn-outline wr-klein" onclick="renderHuisstijlModal()">Huisstijl</button>' + (G.isTester ? '' : '<button type="button" class="btn-outline wr-klein" onclick="renderKostenModal()">Kosten</button>') + '<button type="button" class="btn-outline wr-klein" onclick="wrToon(\'koppelingen\')">Koppelingen</button></div></div>';
    var cel = function (w, v) { return '<td class="wr-getal">' + (w ? String(v) : '<span class="wr-onbekend">onbekend</span>') + '</td>'; };
    h += wrKbTabsHtml(eig) + wrKbO('medewerkers', eig) + '<h2 class="wr-h">Medewerkers en werkverdeling</h2><div class="wr-tabel-wrap"><table class="wr-tabel" id="wr-medewerkers"><thead><tr><th>Naam</th><th>E-mail</th><th>Rol</th><th>Status</th><th>Relaties</th><th>Financiën</th><th>Opdrachten</th><th>Open acties</th><th>Te laat</th><th>Laatst ingelogd</th>' + (eig ? '<th></th>' : '') + '</tr></thead><tbody>'
      + k.leden.map(function (l) {
        var w = wrWerkverdeling(l);
        return '<tr data-lid="' + wrEsc(l.id) + '"><td>' + wrEsc(l.naam) + (l.ik ? ' <span class="wr-sub">(jij)</span>' : '') + '</td><td>' + wrEsc(l.email) + '</td><td>' + (l.rol === 'eigenaar' ? 'Kantooreigenaar' : 'Medewerker') + '</td><td>' + wrEsc(l.status) + '</td><td>' + wrEsc(WR_CRM_TOEGANG[l.crm_toegang] || l.crm_toegang || '') + '</td>' + '<td>' + wrEsc(wrMedFinTekst(l.fin_toegang)) + '</td>'
          + cel(w, w && w.opdr) + cel(w, w && w.open) + cel(w, w && w.laat) + '<td>' + wrEsc(l.laatst_ingelogd ? wrDatum(l.laatst_ingelogd) : '—') + '</td>'
          + (eig ? '<td><button type="button" class="btn-outline wr-klein" data-id="' + wrEsc(l.id) + '" aria-expanded="' + (WR.medOpen === l.id ? 'true' : 'false') + '" onclick="WR.medOpen=WR.medOpen===this.dataset.id?null:this.dataset.id;wrTekenKantoor()">Beheren</button></td>' : '') + '</tr>'
          + (eig && WR.medOpen === l.id ? '<tr class="wr-med-open"><td colspan="11">' + wrMedFormHtml(l.id) + '</td></tr>' : '');
      }).join('')
      + '</tbody></table></div>'
      + '<div class="wr-sub">Opdrachten: opdrachten op naam van de medewerker. Open acties en te laat: acties uit het OHW-overleg met de medewerker als eigenaar.' + (ovFout ? ' Het OHW-overleg kon niet worden geladen; de werkverdeling is daarom onbekend.' : !WR.overleg ? ' Werkverdeling wordt geladen…' : '') + '</div>'
      + (eig ? wrMedBeheerHtml() : '') + '</div>';
    h += wrKbO('rechten', eig) + '<h2 class="wr-h">Rollen en rechten</h2><div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th></th><th>Kantooreigenaar</th><th>Medewerker</th></tr></thead><tbody>'
      + WR_RECHTEN.map(function (r) { return '<tr><td>' + wrEsc(r[0]) + '</td><td>' + wrEsc(r[1]) + '</td><td>' + wrEsc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
    if (eig) h += wrKbO('instellingen', eig) + wrKInstHtml() + '</div>';
    h += wrKbO('modules', eig) + '<h2 class="wr-h">Modules</h2>' + k.modules.map(function (m) { return '<div class="wr-regel">' + (m.aan ? '<span class="wr-label wr-groen">Aan</span>' : '<span class="wr-label wr-grijs">Uit</span>') + ' ' + wrEsc(m.naam) + '</div>'; }).join('')
      + '<div class="wr-sub">Een module aan- of uitzetten? Neem contact op met Bisschops Financing.</div></div>';
  }
  wrPagina('kantoor', h);
}
function wrLaadKantoor() {
  var tok = G.token;
  wrApi('GET', '/mna/werkruimte/kantoor').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.kantoor = r.status === 200 ? r.json : { fout: (r.json && r.json.error) || 'Kantoorgegevens konden niet worden geladen.' };
    if (WR.kantoor.rol === 'eigenaar') { wrLaadKInst(); wrLaadMedBeheer(); }
    if (VIEW === 'wr-kantoor') wrTekenKantoor();
  });
  // Werkverdeling: hetzelfde OHW-overzicht als dashboard en overleg (geen aparte bron).
  wrApi('GET', '/mna/werkruimte/overleg').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.overleg = r.status === 200 ? r.json : { fout: (r.json && r.json.error) || ('OHW-overleg kon niet worden geladen (HTTP ' + r.status + ').') };
    if (VIEW === 'wr-kantoor') wrTekenKantoor();
  });
}

// ── A20-MED: medewerkersbeheer door de kantooreigenaar ──
function wrLaadMedBeheer() {
  var tok = G.token;
  wrApi('GET', '/mna/kantoor/medewerkers').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    WR.medBeheer = r.status === 200 ? r.json : { fout: (r.json && r.json.error) || ('Medewerkersbeheer kon niet worden geladen (HTTP ' + r.status + ').') };
    if (VIEW === 'wr-kantoor') wrTekenKantoor();
  });
}
function wrMedVan(id) { var m = WR.medBeheer; return m && !m.fout ? (m.medewerkers || []).filter(function (x) { return x.id === id; })[0] : null; }
function wrMedOpties(lijst, gekozen) { return lijst.map(function (k) { return '<option value="' + wrEsc(k[0]) + '"' + (k[0] === gekozen ? ' selected' : '') + '>' + wrEsc(k[1]) + '</option>'; }).join(''); }
var WR_MED_ROLLEN = [['lid', 'Medewerker'], ['eigenaar', 'Kantooreigenaar']];
var WR_MED_FIN = [['geen', 'Geen toegang'], ['inzage', 'Inzage'], ['mutatie', 'Inzage en wijzigen']];
function wrMedFinTekst(v) { var o = WR_MED_FIN.filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : '—'; }
var WR_MED_TOEGANG = [['team', 'Alle relaties van het kantoor'], ['beheer', 'Alle relaties, ook toewijzen'], ['eigen', 'Alleen eigen relaties'], ['leads', 'Alleen toegewezen leads (beller)'], ['geen', 'Geen toegang']];
function wrMedBeheerHtml() {
  var m = WR.medBeheer;
  if (!m) return '<div class="wr-sub">Medewerkersbeheer wordt geladen…</div>';
  if (m.fout) return '<div class="wr-melding wr-rood-bg">' + wrEsc(m.fout) + '</div>';
  return '<form class="wr-form wr-med-nieuw" onsubmit="return wrMedUitnodigen(event)"><b>Medewerker uitnodigen</b>'
    + '<label>Naam <input name="naam" required maxlength="120" autocomplete="off"></label>'
    + '<label>E-mailadres <input name="email" type="email" required maxlength="200" autocomplete="off"></label>'
    + '<label>Rol <select name="rol">' + wrMedOpties(WR_MED_ROLLEN, 'lid') + '</select></label>'
    + '<label>Relaties <select name="relatietoegang">' + wrMedOpties(WR_MED_TOEGANG, 'team') + '</select></label>'
    + '<label>Financiën van het kantoor <select name="financien">' + wrMedOpties(WR_MED_FIN, 'geen') + '</select></label>'
    + '<button type="submit" class="btn-primary wr-klein">Uitnodiging versturen</button></form>'
    + '<div class="wr-sub">De collega krijgt een e-mail om een wachtwoord in te stellen en werkt daarna in jullie kantoor. Met Beheren wijzig je naam, rol en toegang tot relaties en financiën, of deactiveer je een medewerker. Een beller met Alleen toegewezen leads ziet geen relaties, trajecten of cijfers van het kantoor. Modules gelden voor het hele kantoor; die zet Bisschops Financing aan of uit.</div>';
}
function wrMedWerkTekst(w) {
  if (!w) return 'onbekend';
  var d = [['opdrachten', 'lopende opdracht', 'lopende opdrachten'], ['koopmandaten', 'koopmandaat', 'koopmandaten'], ['relaties', 'relatie', 'relaties'], ['kansen', 'kans', 'kansen'], ['leads', 'lead', 'leads'], ['acties', 'open actie', 'open acties']]
    .filter(function (k) { return w[k[0]]; }).map(function (k) { return w[k[0]] + ' ' + (w[k[0]] === 1 ? k[1] : k[2]); });
  return d.length ? d.join(', ') : 'geen lopend werk';
}
function wrMedFormHtml(id) {
  var x = wrMedVan(id), m = WR.medBeheer;
  if (!x) return '<div class="wr-sub">' + (m && m.fout ? wrEsc(m.fout) : 'Laden…') + '</div>';
  var ik = m.ik === x.id, h = '<div class="wr-med-beheer" data-id="' + wrEsc(x.id) + '">';
  if (x.status !== 'inactief') {
    h += '<form class="wr-form" onsubmit="return wrMedWijzig(event,\'' + wrEsc(x.id) + '\')"><b>Gegevens</b>'
      + '<label>Naam <input name="naam" required maxlength="120" value="' + wrEsc(x.naam) + '"></label>'
      + '<label>Rol <select name="rol">' + wrMedOpties(WR_MED_ROLLEN, x.rol) + '</select></label>'
      + '<label>Relaties <select name="relatietoegang">' + wrMedOpties(WR_MED_TOEGANG, x.relatietoegang) + '</select></label>'
      + (x.rol === 'eigenaar' ? '<div class="wr-sub">Een kantooreigenaar ziet en wijzigt de financiën van het kantoor altijd.</div>' : '<label>Financiën van het kantoor <select name="financien">' + wrMedOpties(WR_MED_FIN, x.financien || 'geen') + '</select></label>')
      + '<button type="submit" class="btn-primary wr-klein">Opslaan</button></form>';
  }
  if (x.status === 'uitgenodigd') h += '<div class="wr-regel">Uitnodiging nog niet aangenomen. <button type="button" class="btn-outline wr-klein" onclick="wrMedActie(\'' + wrEsc(x.id) + '\',\'opnieuw-uitnodigen\',{},wrUitnodigingTekst)">Opnieuw uitnodigen</button></div>';
  if (x.status === 'inactief') {
    h += '<div class="wr-regel">Gedeactiveerd' + (x.gedeactiveerd_op ? ' op ' + wrEsc(wrDatum(x.gedeactiveerd_op)) : '') + '. Gegevens en historie zijn bewaard. <button type="button" class="btn-outline wr-klein" onclick="wrMedActie(\'' + wrEsc(x.id) + '\',\'heractiveer\',{},\'Medewerker weer actief.\')">Heractiveren</button></div>';
  } else if (ik) {
    h += '<div class="wr-sub">Je kunt jezelf niet deactiveren. Laat dit een andere kantooreigenaar doen.</div>';
  } else {
    var anderen = (m.medewerkers || []).filter(function (y) { return y.id !== x.id && y.status === 'actief'; });
    var werk = x.werk, heeftWerk = werk && (werk.opdrachten + werk.koopmandaten + werk.relaties + werk.kansen + (werk.leads || 0) + werk.acties) > 0;
    h += '<form class="wr-form" onsubmit="return wrMedDeactiveer(event,\'' + wrEsc(x.id) + '\')"><b>Deactiveren</b>'
      + '<div class="wr-sub">Onder deze medewerker: ' + wrEsc(wrMedWerkTekst(werk)) + '. ' + (heeftWerk ? 'Dit gaat in één keer over naar de collega die je kiest. Afgesloten opdrachten en de historie blijven ongewijzigd.' : 'Er hoeft niets te worden overgedragen.') + '</div>'
      + (heeftWerk ? '<label>Overdragen aan <select name="naar" required><option value="">Kies een collega</option>' + anderen.map(function (y) { return '<option value="' + wrEsc(y.id) + '">' + wrEsc(y.naam) + '</option>'; }).join('') + '</select></label>' : '')
      + '<label class="wr-check"><input type="checkbox" name="bevestig" required> Ik bevestig dat ' + wrEsc(x.naam) + ' geen toegang meer krijgt</label>'
      + '<button type="submit" class="btn-outline wr-klein wr-gevaar">Deactiveren</button></form>';
  }
  return h + '</div>';
}
// MAILVERZONDEN-INVALID-1211: nooit "verstuurd" melden voor een tegengehouden (testadres) of mislukte mail.
function wrUitnodigingTekst(j, email) {
  j = j || {};
  if (j.mail_overgeslagen) return 'Uitnodiging klaargezet. Dit is een testadres; er is geen e-mail verstuurd.';
  if (j.mail_verzonden === false) return 'Medewerker toegevoegd, maar de uitnodigingsmail kon niet worden verstuurd. Probeer later Opnieuw uitnodigen.';
  return email ? 'Uitnodiging verstuurd aan ' + email + '.' : 'Uitnodiging opnieuw verstuurd.';
}
function wrMedNa(r, ok) {
  WR.bezig = false;
  if (typeof ok === 'function') ok = ok(r.json);
  if (r.status === 200) { wrMeld('ok', ok); WR.medBeheer = null; wrLaadKantoor(); return; }
  wrMeld('fout', (r.json && r.json.error) || 'Dat lukte niet (HTTP ' + r.status + ').');
  if (r.json && r.json.code === 'VERSIE_CONFLICT') { wrLaadKantoor(); return; }
  wrTekenKantoor();
}
function wrMedUitnodigen(e) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, b = { naam: f.naam.value.trim(), email: f.email.value.trim(), rol: f.rol.value, relatietoegang: f.relatietoegang.value, financien: f.financien.value };
  WR.bezig = true; f.querySelector('button').disabled = true;
  wrApi('POST', '/mna/kantoor/medewerkers/uitnodigen', b).then(function (r) {
    wrMedNa(r, r.status === 200 ? wrUitnodigingTekst(r.json, b.email) : '');
  });
  return false;
}
function wrMedWijzig(e, id) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target; WR.bezig = true; f.querySelector('button').disabled = true;
  // KVM-040 (review R-KVM040-zonec P2-2): alleen wat deze keer echt is gewijzigd gaat mee. Een formulier dat al even openstaat, zet zo geen recht terug dat intussen door een andere eigenaar is ingetrokken.
  var oud = wrMedVan(id) || {}, nieuw = { naam: f.naam.value.trim(), rol: f.rol.value, relatietoegang: f.relatietoegang.value }, b = {};
  if (f.financien) nieuw.financien = f.financien.value;
  Object.keys(nieuw).forEach(function (k) { if (nieuw[k] !== oud[k]) b[k] = nieuw[k]; });
  wrApi('POST', '/mna/kantoor/medewerkers/' + encodeURIComponent(id) + '/wijzig', b).then(function (r) { wrMedNa(r, 'Medewerker bijgewerkt.'); });
  return false;
}
function wrMedDeactiveer(e, id) {
  e.preventDefault(); if (WR.bezig) return false;
  var f = e.target, b = {}; if (f.naar) b.overdragen_aan = f.naar.value;
  WR.bezig = true; f.querySelector('button').disabled = true;
  wrApi('POST', '/mna/kantoor/medewerkers/' + encodeURIComponent(id) + '/deactiveer', b).then(function (r) {
    if (r.status === 200) WR.medOpen = null;
    wrMedNa(r, r.status === 200 && r.json.overgedragen_aan ? 'Medewerker gedeactiveerd; werk overgedragen aan ' + r.json.overgedragen_aan.naam + '.' : 'Medewerker gedeactiveerd.');
  });
  return false;
}
function wrMedActie(id, actie, b, ok) {
  if (WR.bezig) return; WR.bezig = true;
  wrApi('POST', '/mna/kantoor/medewerkers/' + encodeURIComponent(id) + '/' + actie, b).then(function (r) { wrMedNa(r, ok); });
}

// ── Kantoorinstellingen (besluit Marcel 04-12-2026 punt 5): boekjaar en standaardhonorarium, alleen kantooreigenaar ──
// Hergebruikt de cockpitinstellingen (/mna/partnercockpit/instellingen). Er worden alleen boekjaar en standaardhonorarium
// meegestuurd; betaaltermijn en banksaldo blijven daardoor ongewijzigd. Het standaardhonorarium is een sjabloon in
// hetzelfde formaat als een vergoedingsonderdeel; bij een opdracht neem je het over op het honorariumscherm.
var WR_MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
function wrLaadKInst() {
  var tok = G.token;
  wrApi('GET', '/mna/partnercockpit/instellingen').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200 && r.json && r.json.cfg) { var c = r.json.cfg; WR.kInst = wrKInstState(c); }
    else WR.kInst = { fout: (r.json && r.json.error) || ('Kantoorinstellingen konden niet worden geladen (HTTP ' + r.status + ').') };
    if (VIEW === 'wr-kantoor') wrTekenKantoor();
  });
}
function wrKInstState(c) { return { rev: c.rev, start: c.boekjaar_start_maand || 1, lijst: (c.standaard_honorarium || []).slice(), cats: (c.kosten_categorieen || []).map(function (x) { return { naam: x.naam, budget_jaar: x.budget_jaar }; }), vs: c.verstrekking ? Object.assign({}, c.verstrekking) : null, gewijzigd: false }; }
function wrKInstHtml() {
  var ki = WR.kInst, h = '<h2 class="wr-h">Kantoorinstellingen</h2><div data-testid="kantoorinstellingen">';
  if (!ki) return h + '<div class="wr-sub">Laden…</div></div>';
  if (ki.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(ki.fout) + '</div><button type="button" class="wr-link" onclick="wrLaadKInst()">Opnieuw laden</button></div>';
  h += '<div class="wr-form"><label>Boekjaar begint in <select id="wr-ki-start" aria-label="Eerste maand van het boekjaar" onchange="WR.kInst.start=Number(this.value);WR.kInst.gewijzigd=true">'
    + WR_MAANDEN.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (ki.start === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label></div>'
    + '<div class="wr-sub">Het jaaroverzicht en de jaartotalen in de partnercockpit volgen dit boekjaar.</div>'
    + '<h3 class="wr-h3">Standaardhonorarium</h3><div class="wr-sub">Je gebruikelijke vergoedingsafspraak. Bij een opdracht neem je deze met één klik over op het honorariumscherm en pas je hem daar zo nodig aan. Een retainer krijgt de startdatum die je bij het overnemen kiest.</div>'
    + (ki.lijst.length ? '<ul class="wr-besl" id="wr-ki-lijst">' + ki.lijst.map(function (o, i) { return '<li>' + wrEsc(WR_HON_SOORT[o.soort] || o.soort) + ' · ' + wrEsc(wrKInstAfspraak(o)) + (o.toelichting ? ' · ' + wrEsc(o.toelichting) : '') + ' <button type="button" class="wr-link" onclick="wrKInstWeg(' + i + ')">Verwijderen</button></li>'; }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen standaardhonorarium.</div>')
    + (ki.lijst.length < 10 ? '<form class="wr-form" data-testid="ki-hon-form" onsubmit="return wrKInstToevoegen(event)"><select name="soort" aria-label="Soort vergoeding">' + Object.keys(WR_HON_SOORT).map(function (k) { return '<option value="' + k + '">' + WR_HON_SOORT[k] + '</option>'; }).join('') + '</select>'
      + '<select name="grondslag" aria-label="Grondslag succesfee"><option value="vast">Vast bedrag</option><option value="percentage">Percentage van de transactiewaarde</option></select>'
      + '<input name="bedrag" ' + kvmBedragVeld() + ' placeholder="Bedrag (€)" aria-label="Bedrag in euro">'
      + '<input name="percentage" type="number" min="0" max="100" step="any" inputmode="decimal" placeholder="Percentage" aria-label="Percentage">'
      + '<input name="minimum" ' + kvmBedragVeld() + ' placeholder="Minimum (€)" aria-label="Minimum succesfee in euro">'
      + '<input name="looptijd_maanden" type="number" min="1" max="120" step="1" placeholder="Looptijd (maanden)" aria-label="Looptijd retainer in maanden">'
      + '<input name="tail_maanden" type="number" min="0" max="60" step="1" placeholder="Tail (maanden)" aria-label="Tail-periode in maanden">'
      + '<label class="wr-check"><input name="verrekenen" type="checkbox"> verrekenen met de succesfee</label><input name="toelichting" maxlength="200" placeholder="Toelichting" aria-label="Toelichting">'
      + '<button class="btn btn-sm" type="submit">Onderdeel toevoegen</button></form>' : '')
    + '<h3 class="wr-h3">Kostencategorieën</h3><div class="wr-sub">Een uitsplitsing van je kostenbudget per boekjaar, bijvoorbeeld huisvesting of personeel. De partnercockpit rekent met het kostenbudget per maand; de categorieën worden daar niet bij opgeteld, maar ernaast gezet zodat je ziet of ze aansluiten.</div>'
    + (ki.cats.length ? '<ul class="wr-besl" id="wr-ki-cats">' + ki.cats.map(function (c, i) { return '<li>' + wrEsc(c.naam) + ' · ' + (c.budget_jaar === null ? 'budget onbekend' : wrHonEuro(c.budget_jaar) + ' per boekjaar') + ' <button type="button" class="wr-link" onclick="wrKInstCatWeg(' + i + ')">Verwijderen</button></li>'; }).join('') + '</ul>' : '<div class="wr-leeg">Nog geen kostencategorieën.</div>')
    + (ki.cats.length < 30 ? '<form class="wr-form" data-testid="ki-cat-form" onsubmit="return wrKInstCatToevoegen(event)"><input name="naam" maxlength="60" required placeholder="Naam categorie" aria-label="Naam kostencategorie"><input name="budget_jaar" ' + kvmBedragVeld() + ' placeholder="Budget per boekjaar (€)" aria-label="Budget per boekjaar in euro"><button class="btn btn-sm" type="submit">Categorie toevoegen</button></form>' : '')
    + (ki.vs ? '<h3 class="wr-h3">Informatiememorandum verstrekken</h3><div class="wr-sub">De standaardvoorwaarden voor je kantoor. Bij elke verstrekking kan de begeleider ervan afwijken. Een code per e-mail en het vastleggen van elke inzage staan altijd aan.</div>'
      + '<div class="wr-form" data-testid="ki-verstrek"><label>Toegang, aantal dagen <input type="number" min="1" max="90" step="1" value="' + wrEsc(ki.vs.geldig_dagen) + '" onchange="WR.kInst.vs.geldig_dagen=Number(this.value);WR.kInst.gewijzigd=true"></label>'
      + [['domein', 'alleen adressen van hetzelfde domein als de contactpersoon'], ['watermerk', 'watermerk op naam'], ['download', 'downloaden en afdrukken toestaan']].map(function (x) { return '<label class="wr-check"><input type="checkbox" name="' + x[0] + '"' + (ki.vs[x[0]] ? ' checked' : '') + ' onchange="WR.kInst.vs[this.name]=this.checked;WR.kInst.gewijzigd=true"> ' + x[1] + '</label>'; }).join('') + '</div>' : '')
    + '<div class="wr-balk"><button type="button" class="btn btn-sm" data-testid="ki-opslaan" onclick="wrKInstOpslaan(this)">Kantoorinstellingen opslaan</button>' + (ki.gewijzigd ? ' <span class="wr-sub">Niet opgeslagen wijzigingen.</span>' : '') + '</div>';
  return h + '</div>';
}
function wrKInstAfspraak(o) {
  if (o.soort === 'succesfee') return (o.grondslag === 'percentage' ? String(o.percentage).replace('.', ',') + '% van de transactiewaarde' + (o.minimum ? ', minimaal ' + wrHonEuro(o.minimum) : '') : wrHonEuro(o.bedrag)) + ' · tail ' + (o.tail_maanden || 0) + ' maanden';
  return wrHonEuro(o.bedrag) + (o.soort === 'retainer' ? ' per maand · ' + o.looptijd_maanden + ' maanden' : o.soort === 'introductie' ? ' per introductie' : '') + (o.verrekenen_met_succesfee ? ' · verrekenbaar met de succesfee' : '');
}
function wrKInstToevoegen(e) {
  e.preventDefault();
  var f = e.target.elements, soort = f.soort.value, o = { soort: soort, grondslag: soort === 'succesfee' ? f.grondslag.value : 'vast', bedrag: wrHonBedrag(f.bedrag.value), percentage: wrHonGetal(f.percentage.value), minimum: wrHonBedrag(f.minimum.value),
    looptijd_maanden: wrHonGetal(f.looptijd_maanden.value), tail_maanden: wrHonGetal(f.tail_maanden.value), verrekenen_met_succesfee: f.verrekenen.checked && soort !== 'succesfee', toelichting: f.toelichting.value.trim() };
  WR.kInst.lijst.push(o); WR.kInst.gewijzigd = true; wrTekenKantoor();
  return false;
}
function wrKInstCatToevoegen(e) {
  e.preventDefault();
  var f = e.target.elements, naam = f.naam.value.trim(), b = wrHonBedrag(f.budget_jaar.value);
  if (!naam) return false;
  if (WR.kInst.cats.some(function (c) { return c.naam.toLowerCase() === naam.toLowerCase(); })) { wrMeld('fout', 'Kostencategorie ' + naam + ' staat er al in.'); wrTekenKantoor(); return false; }
  WR.kInst.cats.push({ naam: naam, budget_jaar: b === undefined ? null : b }); WR.kInst.gewijzigd = true; wrTekenKantoor();
  return false;
}
function wrKInstCatWeg(i) { WR.kInst.cats.splice(i, 1); WR.kInst.gewijzigd = true; wrTekenKantoor(); }
function wrKInstWeg(i) { WR.kInst.lijst.splice(i, 1); WR.kInst.gewijzigd = true; wrTekenKantoor(); }
function wrKInstOpslaan(el) {
  if (WR.bezig) return; WR.bezig = true; el.disabled = true;
  var ki = WR.kInst;
  wrApi('POST', '/mna/partnercockpit/instellingen', Object.assign({ rev: ki.rev, boekjaar_start_maand: ki.start, standaard_honorarium: ki.lijst, kosten_categorieen: ki.cats }, ki.vs ? { verstrekking: ki.vs } : {})).then(function (r) {
    WR.bezig = false;
    if (r.status === 200 && r.json && r.json.cfg) { var c = r.json.cfg; WR.kInst = wrKInstState(c); wrMeld('ok', 'Kantoorinstellingen opgeslagen.'); wrTekenKantoor(); return; }
    if (r.status === 409 && r.json && r.json.actueel) { WR.kInst = wrKInstState(r.json.actueel); wrMeld('fout', 'Intussen door iemand anders gewijzigd. Je ziet nu de actuele instellingen; voer je wijziging zo nodig opnieuw in.'); wrTekenKantoor(); return; }
    wrMeld('fout', (r.json && r.json.error) || ('Opslaan lukte niet (HTTP ' + r.status + ').')); wrTekenKantoor();
  });
}

// ── Kantoordashboard (herinrichting 03-12-2026, stap 1) ──
// Alleen echte, vastgelegde gegevens uit het OHW-overleg (/mna/werkruimte/overleg) en de centrale honorariumberekening.
// Onderscheid: "n.v.t." (er zijn geen opdrachten), "onbekend" (er zijn opdrachten maar het gegeven is niet vastgelegd)
// en een echt bedrag (ook € 0). Er wordt niets geschat of opnieuw berekend; alleen bestaande waarden opgeteld.
function wrLaadKdash() {
  var tok = G.token;
  wrApi('GET', '/mna/werkruimte/overleg').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) WR.overleg = r.json; else WR.overleg = { fout: (r.json && r.json.error) || ('Dashboard kon niet worden geladen (HTTP ' + r.status + ').') };
    if (VIEW === 'wr-kdash') wrTekenKdash();
  });
}
function wrSom(lijst, f) {
  var n = 0, s = 0; lijst.forEach(function (x) { var v = f(x); if (v !== null && v !== undefined) { n++; s += Number(v); } });
  return { bekend: n, onbekend: lijst.length - n, som: s };
}
// ACCEPT-UX-0412 (UX-7): een KPI-tegel met doel is doorklikbaar (muis en toetsenbord) naar het onderliggende overzicht.
function wrKpi(titel, waarde, sub, extra, doel) {
  var klik = doel ? ' role="button" tabindex="0" data-doel="' + wrEsc(doel) + '" onclick="wrToon(this.dataset.doel)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();wrToon(this.dataset.doel)}" title="Open het overzicht"' : '';
  return '<div class="wr-kpi' + (doel ? ' wr-kpi-klik' : '') + '"' + klik + (extra || '') + '><div class="wr-kpi-titel">' + titel + '</div><div class="wr-kpi-waarde">' + waarde + '</div>' + (sub ? '<div class="wr-sub">' + sub + '</div>' : '') + '</div>';
}
function wrBedragKpi(m, s) {
  if (!m.length) return '<span class="wr-onbekend">n.v.t.</span>';
  if (!s.bekend) return '<span class="wr-onbekend">onbekend</span>';
  return wrEsc(wrEuro(s.som));
}
function wrFaseVan(x) {
  var t = (G.trajecten || []).filter(function (y) { return String(y.id).toUpperCase() === x.id; })[0];
  var nr = t && t.journey ? Number(t.journey.fase) : NaN;
  return isFinite(nr) && nr > 0 ? { nr: Math.round(nr), titel: t.journey.titel || '' } : null;
}
// Gedeeld door kantoordashboard en OHW-overleg (één weergave van wrPerMaand, geen tweede rekenregel).
function wrMaandGrafiekHtml(m) {
  // Grafiek 1: verwachte omzet per maand (uit Honoraria), komende twaalf maanden.
  var vandaag = wrVandaagIso(), nu = vandaag.slice(0, 7), alleMaanden = wrPerMaand(m), maanden = alleMaanden.filter(function (r) { return r.maand >= nu; }).slice(0, 12);
  var eerder = alleMaanden.filter(function (r) { return r.maand < nu; }), later = alleMaanden.filter(function (r) { return r.maand >= nu; }).slice(12);
  var somVan = function (l) { return l.reduce(function (a, r) { return a + r.fee; }, 0); };
  var max = Math.max.apply(null, [0].concat(maanden.map(function (r) { return r.fee; })));
  return '<section class="wr-paneel"><h2 class="wr-h">Verwachte omzet per maand</h2>'
    + (maanden.length ? '<div class="wr-staven" role="table" aria-label="Verwachte omzet per maand">' + maanden.map(function (r) {
      var b = max ? Math.round(r.fee / max * 100) : 0, g = max && r.gewBekend ? Math.round(r.gew / max * 100) : 0;
      return '<div class="wr-staaf" role="row"><span class="wr-staaf-lbl" role="cell">' + wrEsc(r.maand) + '</span><span class="wr-staaf-baan" role="cell" aria-label="ongewogen ' + wrEsc(wrEuro(r.fee)) + ', gewogen ' + wrEsc(wrGewMaand(r)) + '"><span class="wr-staaf-fee" style="width:' + b + '%"></span><span class="wr-staaf-gew" style="width:' + g + '%"></span></span><span class="wr-staaf-bedrag" role="cell">' + wrEsc(wrEuro(r.fee)) + '<span class="wr-sub"> · gewogen ' + wrEsc(wrGewMaand(r)) + '</span></span></div>';
    }).join('') + '</div>' + (eerder.length ? '<div class="wr-sub">Eerdere maanden (verwacht volgens de afspraak, mogelijk al gefactureerd): ' + wrEsc(wrEuro(somVan(eerder))) + '</div>' : '') + (later.length ? '<div class="wr-sub">Na deze twaalf maanden: ' + wrEsc(wrEuro(somVan(later))) + '</div>' : '') + '<div class="wr-sub"><span class="wr-legenda wr-staaf-fee"></span> ongewogen <span class="wr-legenda wr-staaf-gew"></span> gewogen · facturatiemaand volgens de honorariumafspraak</div>'
      : '<div class="wr-leeg">' + (!m.length ? 'n.v.t.: nog geen opdrachten.' : eerder.length ? 'Geen verwachte facturatie vanaf deze maand. Eerdere maanden: ' + wrEsc(wrEuro(somVan(eerder))) + '.' : 'Onbekend: nog geen honorariumafspraak met verwachte closingmaand vastgelegd.') + '</div>') + '</section>';
}
// Pipeline per fase (gedeeld door kantoordashboard en OHW-overleg). klik = naam van een functie die het fasenummer krijgt.
function wrFaseGrafiek(m, gekozen, klik, titel) {
  // Grafiek 2: pipeline per fase van de M&A Journey (klik voor de opdrachten in die fase).
  var fasen = {}; m.forEach(function (x) { var f = wrFaseVan(x), k = f ? f.nr : 0; var r = fasen[k] = fasen[k] || { nr: k, titel: f ? f.titel : 'Fase niet vastgelegd of niet zichtbaar', n: 0, ids: [] }; r.n++; r.ids.push(x.id); });
  var flijst = Object.keys(fasen).map(function (k) { return fasen[k]; }).sort(function (a, b) { return (a.nr || 99) - (b.nr || 99); });
  var fmax = Math.max.apply(null, [0].concat(flijst.map(function (r) { return r.n; })));
  return { fasen: fasen, html: '<section class="wr-paneel"><h2 class="wr-h">' + titel + '</h2>' + (flijst.length ? '<div class="wr-staven">' + flijst.map(function (r) {
    return '<button type="button" class="wr-staaf wr-staaf-knop' + (gekozen === r.nr ? ' wr-staaf-actief' : '') + '" aria-pressed="' + (gekozen === r.nr) + '" onclick="' + klik + '(' + r.nr + ')"><span class="wr-staaf-lbl">' + (r.nr ? r.nr + '. ' : '') + wrEsc(r.titel) + '</span><span class="wr-staaf-baan"><span class="wr-staaf-fee" style="width:' + Math.round(r.n / fmax * 100) + '%"></span></span><span class="wr-staaf-bedrag">' + r.n + '</span></button>';
  }).join('') + '</div>' : '<div class="wr-leeg">n.v.t.: nog geen opdrachten.</div>') };
}
function wrKfaseKies(nr) { WR.kfase = WR.kfase === nr ? null : nr; wrTekenKdash(); }
function wrTekenKdash() {
  var o = WR.overleg, h = '<div class="wr-kop"><h1 class="wr-titel">Kantoordashboard</h1><div class="wr-sub">Kerncijfers uit je opdrachten en honoraria. Alleen vastgelegde gegevens: wat ontbreekt staat er als onbekend, niets wordt geschat.</div></div>';
  if (!o) { wrPagina('kdash', h + '<div class="wr-leeg">Laden…</div>'); return; }
  if (o.fout) { wrPagina('kdash', h + '<div class="wr-melding wr-rood-bg">' + wrEsc(o.fout) + '</div>'); return; }
  var m = o.mandaten || [], vandaag = wrVandaagIso(), week = (function () { var d = new Date(); d.setDate(d.getDate() + 7); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  var telType = function (t) { return m.filter(function (x) { return x.type === t; }).length; };
  var fee = wrSom(m, wrVerwachtBedrag), gew = wrSom(m, wrGewogen);
  var gef = wrSom(m, function (x) { var v = x.fee && x.fee.verwacht; return v && v.werkelijk ? v.werkelijk.gefactureerd : null; });
  var ont = wrSom(m, function (x) { var v = x.fee && x.fee.verwacht; return v && v.werkelijk ? v.werkelijk.ontvangen : null; });
  var rood = m.filter(function (x) { return x.status === 'rood'; }), geel = m.filter(function (x) { return x.status === 'geel'; });
  var acties = []; m.forEach(function (x) { (x.acties || []).forEach(function (a) { if (a.status === 'open') acties.push({ a: a, x: x }); }); });
  var teLaat = acties.filter(function (r) { return r.a.deadline && r.a.deadline < vandaag; });
  var dezeWeek = acties.filter(function (r) { return r.a.deadline && r.a.deadline >= vandaag && r.a.deadline <= week; });
  h += '<div class="wr-kpis">'
    + wrKpi('Lopende opdrachten', String(m.length), m.length ? telType('verkoop') + ' verkoop · ' + telType('aankoop') + ' aankoop' + ((telType('fusie') + telType('samenwerking')) ? ' · ' + (telType('fusie') + telType('samenwerking')) + ' fusie/samenwerking' : '') : 'nog geen opdrachten', '', 'trajecten')
    + wrKpi('Verwachte omzet (ongewogen)', wrBedragKpi(m, fee), m.length ? (fee.onbekend ? fee.onbekend + ' zonder berekenbare fee' : 'alle opdrachten met fee') : '', '', 'cockpit')
    + wrKpi('Verwachte omzet (gewogen)', wrBedragKpi(m, gew), m.length ? (gew.onbekend ? gew.onbekend + ' zonder kans of fee' : 'succesfee × kans, vaste vergoedingen volledig') : '', '', 'cockpit')
    + wrKpi('Gefactureerd', m.length && gef.bekend ? wrEsc(wrEuro(gef.som)) : wrBedragKpi(m, gef), m.length ? (gef.bekend ? 'waarvan ontvangen ' + wrEsc(wrEuro(ont.som)) + ' · ' : '') + 'tot vandaag, uit Honoraria' + (gef.onbekend ? ' · ' + gef.onbekend + ' zonder honorariumgegevens' : '') : '', '', 'cockpit')
    + wrKpi('Vraagt aandacht', String(rood.length + geel.length), rood.length + ' blokkade · ' + geel.length + ' aandacht', '', 'overleg')
    + wrKpi('Open acties', String(acties.length), teLaat.length + ' over de deadline · ' + dezeWeek.length + ' deze week', '', 'overleg')
    + '</div>';
  var fg = wrFaseGrafiek(m, WR.kfase, 'wrKfaseKies', 'Opdrachten per fase'), fasen = fg.fasen;
  h += '<div class="wr-grid2">' + wrMaandGrafiekHtml(m) + fg.html;
  if (WR.kfase !== null && fasen[WR.kfase]) h += '<div class="wr-detail">' + m.filter(function (x) { return fasen[WR.kfase].ids.indexOf(x.id) >= 0; }).map(function (x) { return '<div class="wr-regel">' + wrStatusLabel(x.status) + ' <button type="button" class="wr-link" data-id="' + wrEsc(x.id) + '" onclick="wrNaarOverleg(this.getAttribute(\'data-id\'))">' + wrEsc(x.naam) + '</button><div class="wr-sub">' + wrEsc(x.type) + (wrVerwachtBedrag(x) !== null ? ' · verwachte fee ' + wrEsc(wrEuro(wrVerwachtBedrag(x))) : ' · fee onbekend') + '</div></div>'; }).join('') + '</div>';
  h += '</section></div>';
  // Lijsten: aandacht, acties, signalen. Elke regel klikt door naar de opdracht in het OHW-overleg.
  var link = function (x) { return '<button type="button" class="wr-link" data-id="' + wrEsc(x.id) + '" onclick="wrNaarOverleg(this.getAttribute(\'data-id\'))">' + wrEsc(x.naam) + '</button>'; };
  var zonderFee = m.filter(function (x) { return wrVerwachtBedrag(x) === null; });
  h += '<div class="wr-vandaag"><section class="wr-kolom"><h2 class="wr-h">Vraagt aandacht</h2>' + (rood.concat(geel).length ? rood.concat(geel).slice(0, 8).map(function (x) { var r0 = (x.voorstel.redenen || [])[0] || {}; return '<div class="wr-regel">' + wrStatusLabel(x.status) + ' ' + link(x) + '<div class="wr-sub">' + wrEsc(x.handmatig ? 'Handmatig: ' + (x.handmatig.reden || '') : r0.tekst) + '</div></div>'; }).join('') : '<div class="wr-leeg">Niets dat nu aandacht vraagt.</div>') + '</section>'
    + '<section class="wr-kolom"><h2 class="wr-h">Acties: te laat en deze week</h2>' + (teLaat.concat(dezeWeek).length ? teLaat.concat(dezeWeek).slice(0, 8).map(function (r) { return '<div class="wr-regel">' + (r.a.deadline < vandaag ? '<span class="wr-label wr-rood">Te laat</span> ' : '') + wrEsc(r.a.titel) + '<div class="wr-sub">' + link(r.x) + ' · ' + wrEsc(r.a.eigenaar_naam || '') + ' · ' + wrEsc(wrDatum(r.a.deadline)) + '</div></div>'; }).join('') : '<div class="wr-leeg">Geen acties die te laat zijn of deze week aflopen.</div>') + '</section>'
    + '<section class="wr-kolom"><h2 class="wr-h">Signalen</h2>' + (zonderFee.length ? '<div class="wr-sub">Geen berekenbare fee (honorariumafspraak of closingmaand ontbreekt):</div>' + zonderFee.slice(0, 8).map(function (x) { return '<div class="wr-regel">' + link(x) + '</div>'; }).join('') : '<div class="wr-leeg">' + (m.length ? 'Alle opdrachten hebben een berekenbare fee.' : 'n.v.t.') + '</div>') + '</section></div>';
  wrPagina('kdash', h);
}

// KVM-082. De prent komt uitsluitend op verzoek uit de ingelogde werkruimte.
function wrArchitectuurKnop(){
  return G.token && !G.alleenLeads ? '<button type="button" class="btn-outline" onclick="wrArchitectuur(this)">Platformarchitectuur</button>' : '';
}
function wrArchitectuurSluit(){
  const dialoog=document.getElementById('wr-architectuur');
  if(dialoog) dialoog.close();
}
async function wrArchitectuur(knop){
  if(!G.token || G.alleenLeads || document.getElementById('wr-architectuur')) return;
  const sessie=G.token, venster=document.createElement('dialog'), stop=new AbortController();
  venster.id='wr-architectuur';
  venster.setAttribute('aria-labelledby','wr-arch-titel');
  venster.style.cssText='width:min(96vw,1880px);max-width:96vw;max-height:92dvh;box-sizing:border-box;margin:auto;padding:16px;border:0;border-radius:14px;background:#031525;color:white';
  venster.innerHTML='<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><strong id="wr-arch-titel" style="margin-right:auto">Platformarchitectuur</strong><button type="button" hidden>Vergroten</button><button type="button" autofocus>Sluiten</button></div><p role="status">Overzicht laden…</p><div style="overflow:auto;max-height:68dvh"><img hidden style="width:100%;height:auto;max-width:none" alt="KVM Bridge verbindt de vijf AI-rollen met MASTER, GitHub en Cloudflare, van intake tot rapportage."></div>';
  const [zoom,dicht]=venster.querySelectorAll('button'), img=venster.querySelector('img'), info=venster.querySelector('p');
  let url, groot=false;
  const geldig=()=>venster.open && sessie===G.token && !G.alleenLeads && knop.isConnected && !document.getElementById('l-code');
  const sluit=()=>venster.close();
  dicht.onclick=sluit;
  zoom.onclick=()=>{ groot=!groot; img.style.width=groot?'1860px':'100%'; zoom.textContent=groot?'Passend':'Vergroten'; };
  document.body.appendChild(venster);
  venster.showModal();
  const controle=setInterval(()=>{if(!geldig()) sluit();},400);
  const timeout=setTimeout(()=>stop.abort(),15000);
  window.addEventListener('pagehide',sluit);
  venster.onclose=()=>{
    stop.abort(); clearInterval(controle); clearTimeout(timeout);
    window.removeEventListener('pagehide',sluit);
    img.removeAttribute('src'); if(url) URL.revokeObjectURL(url);
    venster.remove(); if(knop.isConnected) knop.focus();
  };
  try{
    const resp=await fetch(WORKER+'/adviseur/architectuur',{headers:{'x-gebruiker-token':sessie},cache:'no-store',redirect:'error',signal:stop.signal});
    if(!resp.ok || !/^image\/svg\+xml(;|$)/i.test(resp.headers.get('Content-Type')||'')) throw Error();
    const blob=await resp.blob();
    if(!geldig()) return sluit();
    img.src=url=URL.createObjectURL(blob);
    await img.decode();
    if(!geldig()) return sluit();
    img.hidden=false; zoom.hidden=false;
    info.textContent='Mistral heeft een rol in de plannen voor spraak, documentanalyse en rekencontrole. Voor de proef zijn alleen fictieve gegevens toegestaan. De prent geeft geen actuele verbindingsstatus weer.';
  }catch(e){
    if(geldig()) info.textContent='De prent is nu niet beschikbaar. Controleer je sessie of probeer het later opnieuw.';
  }finally{clearTimeout(timeout);}
}
// W01 (V106): de definitieve presentatievideo, afgeschermd uitgeleverd. Het element kan geen sessiekop meesturen; daarom vraagt de pagina
// met de gewone sessie een kortlevende koppeling aan (30 minuten, alleen voor deze sessie en deze video) en vernieuwt die zolang het venster openstaat.
function wrPresentatieVideoKnop(){
  return G.token && !G.alleenLeads ? '<button type="button" class="btn-outline" onclick="wrPresentatieVideo(this)">Presentatievideo</button>' : '';
}
async function wrPresentatieVideo(knop){
  if(!G.token || G.alleenLeads || document.getElementById('wr-pvideo')) return;
  const sessie=G.token, venster=document.createElement('dialog'), stop=new AbortController();
  let timer=null, bezig=false;
  venster.id='wr-pvideo';
  venster.setAttribute('aria-labelledby','wr-pvideo-titel');
  venster.style.cssText='width:min(96vw,1500px);max-width:96vw;max-height:94dvh;box-sizing:border-box;margin:auto;padding:14px;border:0;border-radius:14px;background:#0b1b2e;color:#fff';
  venster.innerHTML='<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><strong id="wr-pvideo-titel" style="margin-right:auto">Koers voor Morgen \u2013 Arne en Julian</strong>'
    +'<button type="button" data-f>Volledig scherm</button><button type="button" data-x>Sluiten en naar de tests</button></div>'
    +'<p role="status" aria-live="polite" data-i style="margin:8px 0 0;font-size:13px">De video wordt geladen.</p>'
    +'<video controls playsinline preload="metadata" controlsList="nodownload" disablePictureInPicture style="display:block;width:100%;max-height:calc(94dvh - 120px);margin-top:8px;border-radius:8px;background:#000" hidden></video>';
  const vid=venster.querySelector('video'), info=venster.querySelector('[data-i]'), vol=venster.querySelector('[data-f]'), dicht=venster.querySelector('[data-x]');
  const geldig=()=>venster.open && sessie===G.token && !G.alleenLeads && !document.getElementById('l-code');
  const sluit=()=>venster.close();
  const haalKoppeling=async()=>{
    const resp=await fetch(WORKER+'/adviseur/presentatie-video/toegang',{method:'POST',headers:{'x-gebruiker-token':sessie},cache:'no-store',redirect:'error',signal:stop.signal});
    if(resp.status===404) throw Error('niet-beschikbaar');
    if(!resp.ok) throw Error('toegang');
    const j=await resp.json(); if(!j || !j.ok || typeof j.url!=='string' || j.url.indexOf('/adviseur/presentatie-video/media?t=')!==0) throw Error('antwoord');
    return j.url;
  };
  // Vernieuwen zonder de voortgang te verliezen: dezelfde plek, dezelfde pauze- of afspeelstand.
  let laatst=Date.now();
  const vernieuw=async()=>{
    if(bezig || !geldig()) return false; bezig=true;
    try{
      const url=await haalKoppeling(); if(!geldig()) return false;
      const t=vid.currentTime, speelt=!vid.paused && !vid.ended;
      vid.src=WORKER+url;
      await new Promise((ok)=>{ const klaar=()=>{ clearTimeout(w); vid.removeEventListener('loadedmetadata',klaar); vid.removeEventListener('error',klaar); ok(); }; const w=setTimeout(klaar,15000); vid.addEventListener('loadedmetadata',klaar); vid.addEventListener('error',klaar); vid.load(); });
      if(!geldig()) return false;
      if(vid.error || vid.readyState<1) throw Error('laden');
      if(t>0 && isFinite(t)) vid.currentTime=t;
      if(speelt) vid.play().catch(()=>{});
      laatst=Date.now(); return true;
    }catch(e){ if(geldig()) info.textContent='De video kon niet worden vernieuwd. Sluit dit venster en open de video opnieuw.'; return false; }
    finally{ bezig=false; }
  };
  // Na een lange pauze, slaapstand of verlopen koppeling: eerst eenmaal stilletjes vernieuwen voordat er een foutmelding komt.
  let herstel=false;
  const herstelOfMeld=async()=>{
    if(!geldig() || bezig) return;
    if(!herstel){ herstel=true; if(await vernieuw()) return; }
    if(geldig()) info.textContent='De video kan nu niet worden afgespeeld. Controleer je sessie of probeer het later opnieuw.';
  };
  const zichtbaar=()=>{ if(!document.hidden && geldig() && Date.now()-laatst>20*60*1000) vernieuw(); };
  document.addEventListener('visibilitychange',zichtbaar);
  dicht.onclick=sluit;
  vol.onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else if(vid.requestFullscreen) vid.requestFullscreen().catch(()=>{}); else if(venster.requestFullscreen) venster.requestFullscreen().catch(()=>{}); };
  vid.addEventListener('error',herstelOfMeld);
  vid.addEventListener('ended',()=>{ if(geldig()) info.textContent='Einde van de video. Je kunt nu verder met de tests.'; });
  vid.addEventListener('playing',()=>{ herstel=false; if(geldig()) info.textContent='Je kunt spoelen en volledig scherm gebruiken. Escape sluit dit venster.'; });
  document.body.appendChild(venster);
  venster.showModal();
  const controle=setInterval(()=>{if(!geldig()) sluit();},400);
  window.addEventListener('pagehide',sluit);
  venster.onclose=()=>{
    stop.abort(); clearInterval(controle); clearInterval(timer); window.removeEventListener('pagehide',sluit); document.removeEventListener('visibilitychange',zichtbaar);
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    try{ vid.pause(); }catch(e){}
    vid.removeAttribute('src'); try{ vid.load(); }catch(e){}
    venster.remove(); if(knop.isConnected) knop.focus();
  };
  try{
    const url=await haalKoppeling(); if(!geldig()) return;
    vid.src=WORKER+url; laatst=Date.now(); vid.hidden=false; info.textContent='Druk op afspelen. Je kunt spoelen en volledig scherm gebruiken.';
    timer=setInterval(vernieuw,20*60*1000);
  }catch(e){ if(geldig()) info.textContent=(e && e.message==='niet-beschikbaar')?'De video staat nog niet klaar in deze omgeving.':'De video is nu niet beschikbaar. Controleer je sessie of probeer het later opnieuw.'; }
}
// W01: presentatie in slideformaat (10 beelden, afgeschermd uitgeleverd, zelfde toegangscontrole als de architectuurprent).
function wrPresentatieKnop(){
  return G.token && !G.alleenLeads ? '<button type="button" class="btn-outline" onclick="wrPresentatie(this)">Presentatie</button>' : '';
}
async function wrPresentatie(knop){
  if(!G.token || G.alleenLeads || document.getElementById('wr-presentatie')) return;
  const AANTAL=10, sessie=G.token, venster=document.createElement('dialog'), stop=new AbortController(), urls={};
  let nr=1;
  venster.id='wr-presentatie';
  venster.setAttribute('aria-labelledby','wr-pres-titel');
  venster.style.cssText='width:min(96vw,1700px);max-width:96vw;max-height:94dvh;box-sizing:border-box;margin:auto;padding:14px;border:0;border-radius:14px;background:#0b1b2e;color:#fff';
  venster.innerHTML='<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><strong id="wr-pres-titel" style="margin-right:auto">Presentatie</strong>'
    +'<button type="button" data-v>Vorige</button><span role="status" aria-live="polite" data-t style="min-width:64px;text-align:center"></span><button type="button" data-n>Volgende</button><button type="button" data-f>Volledig scherm</button><button type="button" data-x autofocus>Sluiten</button></div>'
    +'<p role="status" data-i style="margin:8px 0 0;font-size:13px">Slide wordt geladen.</p>'
    +'<img alt="" hidden style="display:block;width:100%;height:auto;max-height:calc(94dvh - 110px);object-fit:contain;margin-top:8px;border-radius:8px;background:#fff">';
  const vorige=venster.querySelector('[data-v]'), volgende=venster.querySelector('[data-n]'), vol=venster.querySelector('[data-f]'), dicht=venster.querySelector('[data-x]'), teller=venster.querySelector('[data-t]'), info=venster.querySelector('[data-i]'), img=venster.querySelector('img');
  // De knop mag intussen opnieuw getekend zijn (de pagina ververst zichzelf); alleen een andere sessie of het loginscherm sluit de presentatie.
  const geldig=()=>venster.open && sessie===G.token && !G.alleenLeads && !document.getElementById('l-code');
  const sluit=()=>venster.close();
  const haal=async(k)=>{
    if(urls[k]) return urls[k];
    const resp=await fetch(WORKER+'/adviseur/presentatie/'+k,{headers:{'x-gebruiker-token':sessie},cache:'no-store',redirect:'error',signal:stop.signal});
    if(!resp.ok || !/^image\/png(;|$)/i.test(resp.headers.get('Content-Type')||'')) throw Error();
    return urls[k]=URL.createObjectURL(await resp.blob());
  };
  const toon=async(k)=>{
    nr=Math.min(AANTAL,Math.max(1,k)); const mijn=nr;
    teller.textContent=nr+' / '+AANTAL; vorige.disabled=nr<=1; volgende.disabled=nr>=AANTAL;
    try{
      const u=await haal(mijn);
      if(!geldig()||mijn!==nr) return;
      img.src=u; await img.decode().catch(()=>{});
      if(!geldig()||mijn!==nr) return;
      img.hidden=false; img.alt='Slide '+mijn+' van '+AANTAL; info.textContent='Pijltjestoetsen bladeren, Escape sluit.';
      if(mijn<AANTAL) haal(mijn+1).catch(()=>{});
    }catch(e){ if(geldig()) info.textContent='Deze slide is nu niet beschikbaar. Controleer je sessie of probeer het later opnieuw.'; }
  };
  dicht.onclick=sluit; vorige.onclick=()=>toon(nr-1); volgende.onclick=()=>toon(nr+1);
  vol.onclick=()=>{ if(document.fullscreenElement) document.exitFullscreen(); else if(venster.requestFullscreen) venster.requestFullscreen().catch(()=>{}); };
  venster.addEventListener('keydown',(e)=>{ if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();toon(nr+1);} else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();toon(nr-1);} else if(e.key==='Home'){e.preventDefault();toon(1);} else if(e.key==='End'){e.preventDefault();toon(AANTAL);} });
  document.body.appendChild(venster);
  venster.showModal();
  const controle=setInterval(()=>{if(!geldig()) sluit();},400);
  window.addEventListener('pagehide',sluit);
  venster.onclose=()=>{
    stop.abort(); clearInterval(controle); window.removeEventListener('pagehide',sluit);
    if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});
    img.removeAttribute('src'); Object.keys(urls).forEach((k)=>URL.revokeObjectURL(urls[k]));
    venster.remove(); if(knop.isConnected) knop.focus();
  };
  toon(1);
}
