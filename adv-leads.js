// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// KVM-041 (opdracht Marcel 16-12-2026, §5): leadstraject en cold calling in het adviseursportaal. Toont en roept aan; alle regels,
// rechten en cijfers komen uit worker/81. Twee ingangen op dezelfde gegevens: Kantoor → Leads (iedereen die je mag zien) en
// Mijn werkruimte → Mijn leads (aan jou toegewezen of overgedragen). Een medewerker met alleen leads (G.alleenLeads) ziet uitsluitend
// dit scherm. Na een fout blijft het formulier staan; alleen de melding bovenaan verandert.
var LD = ldBegin();
function ldBegin() { return { data: null, fout: null, tab: 'lijst', mijn: true, filter: { status: 'open', beller: '', klasse: '', zoek: '' }, open: null, det: null, dtab: 'contact', cijfers: null, periode: 'maand', nieuw: false, bestaat: null, scroll: 0, bezig: false, idem: {} }; }
function ldReset() { LD = ldBegin(); }
var LD_KLEUR = { nieuw: 'wr-blauw', in_behandeling: 'wr-oranje', uitgesteld: 'wr-grijs', overgedragen: 'wr-groen', kans: 'wr-groen', afgewezen: 'wr-grijs' };
function ldL(lijst, k) { var x = LD.data && LD.data.lijsten[lijst]; return (x && x[k]) || ''; }
function ldOpties(o, gekozen, leeg) { return (leeg === undefined ? '' : '<option value="">' + wrEsc(leeg) + '</option>') + Object.keys(o).map(function (k) { return '<option value="' + wrEsc(k) + '"' + (k === gekozen ? ' selected' : '') + '>' + wrEsc(o[k]) + '</option>'; }).join(''); }
function ldMensen(lijst, gekozen, leeg) { return '<option value="">' + wrEsc(leeg) + '</option>' + (lijst || []).map(function (m) { return '<option value="' + wrEsc(m.id) + '"' + (m.id === gekozen ? ' selected' : '') + '>' + wrEsc(m.naam) + '</option>'; }).join(''); }
function ldOpScherm() { return VIEW === 'wr-leads'; }
// Eén sleutel per formulier tot het gelukt is: een herhaald verzoek na een haperende verbinding telt nooit dubbel.
function ldIdem(f) { return LD.idem[f] || (LD.idem[f] = wrIdem()); }
function ldDatum(v) { return v ? wrDatum(v) : ''; }
function ldMoment(v) { return v ? new Date(v).toLocaleString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''; }

function ldToon(mijn) {
  if (LD.mijn !== mijn) LD.cijfers = null;
  LD.open = LD.det = null; LD.tab = 'lijst'; LD.mijn = mijn; VIEW = 'wr-leads'; ldTeken(); ldLaad();
}
function ldLaad() {
  var tok = G.token;
  return wrApi('GET', '/gebruikers/crm/leads').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    // Onvolledig antwoord: nette melding in plaats van een vastgelopen scherm.
    if (r.status === 200 && r.json && Array.isArray(r.json.leads) && r.json.lijsten) { LD.data = r.json; LD.fout = null; } else { LD.data = null; LD.fout = (r.json && r.json.error) || 'Leads konden niet worden geladen.'; }
    if (ldOpScherm() && !LD.open) ldTeken();
  });
}
function ldOpen(id) { LD.scroll = window.scrollY; LD.open = id; LD.det = null; LD.dtab = 'contact'; LD.idem = {}; WR.melding = null; ldTeken(); ldLaadDetail(); }
function ldLaadDetail() {
  var tok = G.token, id = LD.open;
  return wrApi('GET', '/gebruikers/crm/leads/' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || LD.open !== id) return;
    if (r.status === 200) LD.det = r.json; else { LD.open = LD.det = null; wrMeld('fout', r.json.error || 'Lead kon niet worden geladen.'); }
    if (ldOpScherm()) ldTeken();
  });
}
// H-22: van kans naar opdracht met het bestaande formulier Nieuwe opdracht, vooraf ingevuld met de gegevens van de lead en gekoppeld aan de kans.
function ldOpdrachtAanmaken() {
  var x = LD.det && LD.det.lead; if (!x || x.opdracht || x.kans_fase === 'verloren' || !x.kans_id || !x.organisatie_id || typeof wrTrajectVoorKans !== 'function') return;
  wrTrajectVoorKans({ id: x.organisatie_id, naam: x.naam, plaats: x.plaats, sector: x.sector }, { id: x.kans_id, type: x.kans_type, waarde: x.verwachte_waarde }, (LD.det.contactpersonen || [])[0]);
}
// Na het aanmaken van de opdracht blijft de adviseur in de lead; lead en lijst worden opnieuw geladen (opdracht geworden, geen tweede knop).
function ldNaOpdracht() { if (LD.det && LD.det.lead) { LD.det.lead.opdracht = true; ldTeken(); } if (LD.open) ldLaadDetail(); ldLaad(); }
function ldTerug() { LD.open = LD.det = null; WR.melding = null; ldTeken(); var y = LD.scroll; ldLaad().then(function () { window.scrollTo(0, y); }); }
function ldTab(t) { LD.tab = t; LD.nieuw = false; LD.bestaat = null; WR.melding = null; ldTeken(); if (t === 'cijfers') ldLaadCijfers(); }
function ldMeldPlek() {
  var m = document.getElementById('wr-melding-plek'); if (!m) return;
  m.innerHTML = WR.melding ? '<div class="wr-melding ' + (WR.melding.soort === 'fout' ? 'wr-rood-bg' : 'wr-groen-bg') + '">' + wrEsc(WR.melding.tekst) + '</div>' : '';
  if (WR.melding && m.scrollIntoView) m.scrollIntoView({ block: 'nearest' });
}

// ── Overzicht ──
function ldVan() {
  var ik = LD.data.ik;
  return LD.data.leads.filter(function (l) { return !LD.mijn || l.beller_id === ik || l.consultant_id === ik; });
}
function ldGefilterd() {
  var f = LD.filter, z = f.zoek.toLowerCase(), v = LD.data.vandaag;
  return ldVan().filter(function (l) {
    if (f.status === 'open' ? ['nieuw', 'in_behandeling', 'overgedragen'].indexOf(l.status) < 0 || !l.bewerkbaar : f.status === 'laat' ? !(l.eerste_actie && l.eerste_actie < v) : f.status && l.status !== f.status) return false;
    if (f.beller === '-' ? l.beller_id : f.beller && l.beller_id !== f.beller) return false;
    if (f.klasse && l.klasse !== f.klasse) return false;
    return !z || [l.naam, l.plaats, l.sector, l.bron].join(' ').toLowerCase().indexOf(z) >= 0;
  });
}
function ldTeken() {
  if (!ldOpScherm()) return;
  var beller = !!G.alleenLeads, kop = LD.mijn ? 'Mijn leads' : 'Leads en cold calling', h;
  if (LD.open) { wrPagina(LD.mijn ? 'mijnleads' : 'leads', ldDetail()); return; }
  h = '<div class="wr-kop"><h1 class="wr-titel">' + kop + '</h1><div class="wr-sub">' + (LD.mijn ? 'Leads die aan jou zijn toegewezen' + (beller ? '.' : ' of overgedragen.') : 'Alle leads van het kantoor, van eerste contact tot opdracht.') + ' De lead met de eerstvolgende actie staat bovenaan.</div></div>';
  h += '<div class="kd-tabs" role="tablist">' + [['lijst', 'Leads'], ['cijfers', beller || LD.mijn ? 'Mijn resultaten' : 'Resultaten']].map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (LD.tab === t[0] ? ' kd-actief' : '') + '" aria-selected="' + (LD.tab === t[0]) + '" onclick="ldTab(\'' + t[0] + '\')">' + t[1] + '</button>'; }).join('') + '</div>';
  if (LD.fout) h += '<div class="wr-melding wr-rood-bg">' + wrEsc(LD.fout) + '</div>';
  else if (!LD.data) h += '<div class="wr-leeg">Laden…</div>';
  else h += LD.tab === 'cijfers' ? ldCijfers() : ldLijst();
  wrPagina(LD.mijn ? 'mijnleads' : 'leads', h);
}
function ldLijst() {
  var d = LD.data, f = LD.filter, alle = ldVan(), l = ldGefilterd(), laat = alle.filter(function (x) { return x.eerste_actie && x.eerste_actie < d.vandaag; }).length;
  var vrij = alle.filter(function (x) { return !x.beller_id && x.status === 'nieuw'; }).length;
  var st = { open: 'Lopend', laat: 'Achterstallige actie' }; Object.keys(d.lijsten.status).forEach(function (k) { st[k] = d.lijsten.status[k]; });
  var h = '<div class="wr-balk"><label>Zoeken<input type="search" id="ld-zoek" value="' + wrEsc(f.zoek) + '" oninput="LD.filter.zoek=this.value;ldTekenTabel()"></label>'
    + '<label>Status<select onchange="LD.filter.status=this.value;ldTeken()">' + ldOpties(st, f.status, 'Alle') + '</select></label>'
    + '<label>Classificatie<select onchange="LD.filter.klasse=this.value;ldTeken()">' + ldOpties(d.lijsten.klasse, f.klasse, 'Alle') + '</select></label>'
    + (!LD.mijn && d.mag_toewijzen ? '<label>Beller<select onchange="LD.filter.beller=this.value;ldTeken()"><option value="">Iedereen</option><option value="-"' + (f.beller === '-' ? ' selected' : '') + '>Niet toegewezen</option>' + ldMensen(d.bellers, f.beller, '').replace(/^<option value=""><\/option>/, '') + '</select></label>' : '')
    + (laat ? '<button type="button" class="wr-label wr-rood" onclick="LD.filter.status=\'laat\';ldTeken()">' + laat + ' achterstallig</button>' : '')
    + (!LD.mijn && vrij ? '<button type="button" class="wr-label wr-oranje" onclick="LD.filter.status=\'nieuw\';LD.filter.beller=\'-\';ldTeken()">' + vrij + ' niet toegewezen</button>' : '')
    + '<span class="wr-spacer"></span><button type="button" class="btn" data-testid="lead-nieuw" onclick="LD.nieuw=!LD.nieuw;LD.bestaat=null;ldTeken()">' + (LD.nieuw ? 'Sluiten' : '+ Nieuwe lead') + '</button></div>';
  if (LD.nieuw) h += ldNieuwForm();
  return h + '<div id="ld-tabel">' + ldTabel(l) + '</div>';
}
function ldTekenTabel() { var p = document.getElementById('ld-tabel'); if (p) p.innerHTML = ldTabel(ldGefilterd()); }
function ldTabel(l) {
  if (!l.length) return '<div class="wr-leeg">' + (ldVan().length ? 'Geen leads met dit filter.' : LD.mijn && G.alleenLeads ? 'Er zijn nog geen leads aan je toegewezen.' : 'Nog geen leads. Voeg de eerste toe met Nieuwe lead.') + '</div>';
  var v = LD.data.vandaag;
  return '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="leads"><thead><tr><th>Organisatie</th><th>Status</th><th>Classificatie</th>' + (LD.mijn ? '' : '<th>Beller</th>') + '<th>Contactpogingen</th><th>Volgende actie</th></tr></thead><tbody>'
    + l.map(function (x) {
      return '<tr data-lead="' + wrEsc(x.id) + '"><td><button type="button" class="wr-link" onclick="ldOpen(\'' + wrEsc(x.id) + '\')">' + wrEsc(x.naam) + '</button><div class="wr-sub">' + wrEsc([x.plaats, x.sector].filter(Boolean).join(' · ')) + '</div></td>'
        + '<td>' + ldStatus(x) + (x.consultant_naam ? '<div class="wr-sub">bij ' + wrEsc(x.consultant_naam) + '</div>' : '') + '</td><td>' + wrEsc(ldL('klasse', x.klasse)) + (x.gekwalificeerd ? ' <span class="wr-label wr-groen">Gekwalificeerd</span>' : '') + '</td>'
        + (LD.mijn ? '' : '<td>' + (x.beller_naam ? wrEsc(x.beller_naam) : '<span class="wr-sub">Niet toegewezen</span>') + '</td>')
        + '<td>' + (x.pogingen ? x.pogingen + '<div class="wr-sub">laatste ' + wrEsc(ldDatum(x.laatste_poging)) + '</div>' : x.bewerkbaar ? 'Nog geen' : '') + '</td>'
        + '<td>' + (x.eerste_actie ? (x.eerste_actie < v ? '<span class="wr-label wr-rood">Te laat</span> ' : x.eerste_actie === v ? '<span class="wr-label wr-oranje">Vandaag</span> ' : '') + wrEsc(ldDatum(x.eerste_actie)) : x.bewerkbaar && ['nieuw', 'in_behandeling', 'overgedragen'].indexOf(x.status) >= 0 ? '<span class="wr-sub">Geen actie gepland</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
}
function ldStatus(x) { return '<span class="wr-label ' + (LD_KLEUR[x.status] || 'wr-grijs') + '">' + wrEsc(x.opdracht ? 'Opdracht' : ldL('status', x.status)) + '</span>'; }

function ldNieuwForm() {
  var d = LD.data, b = LD.bestaat;
  return '<form class="wr-paneel" id="ld-nieuw" onsubmit="return ldNieuw(event)"><div class="wr-form"><label>Organisatie<input name="naam" required maxlength="200"></label><label>KvK-nummer<input name="kvk_nummer" inputmode="numeric" maxlength="12"></label><label>Plaats<input name="plaats" maxlength="100"></label><label>Sector<input name="sector" maxlength="100"></label><label>Herkomst van de lead<input name="bron" maxlength="100"></label>'
    + (d.mag_toewijzen ? '<label>Beller<select name="beller_id">' + ldMensen(d.bellers, '', 'Later toewijzen') + '</select></label>' : '') + '</div>'
    + '<div class="wr-form"><label>Contactpersoon<input name="c_naam" maxlength="120"></label><label>Functie<input name="c_functie" maxlength="100"></label><label>Telefoon<input name="c_telefoon" type="tel" maxlength="40"></label><label>E-mail<input name="c_email" type="email" maxlength="200"></label><button type="submit" class="btn">Lead opslaan</button></div>'
    + '<div id="ld-bestaat">' + (b ? ldBestaat(b) : '') + '</div></form>';
}
function ldBestaat(b) {
  return '<div class="wr-sub">Deze organisatie staat mogelijk al in jullie relatiebestand. Kies de bestaande relatie of maak toch een nieuwe aan.</div>' + b.map(function (o) { return '<div class="wr-regel">' + wrEsc(o.naam) + ' <span class="wr-sub">' + wrEsc(o.plaats || '') + '</span> <button type="button" class="btn-outline wr-klein" onclick="ldNieuw(null,{organisatie_id:\'' + wrEsc(o.id) + '\'})">Lead bij deze relatie</button></div>'; }).join('')
    + '<button type="button" class="btn-outline wr-klein" onclick="ldNieuw(null,{toch_nieuw:true})">Toch nieuw aanmaken</button>';
}
function ldNieuw(e, extra) {
  if (e) e.preventDefault();
  var f = document.getElementById('ld-nieuw'), b = { idem: ldIdem('nieuw') };
  ['naam', 'kvk_nummer', 'plaats', 'sector', 'bron'].forEach(function (k) { b[k] = f[k].value.trim(); });
  if (f.beller_id && f.beller_id.value) b.beller_id = f.beller_id.value;
  b.contact = { naam: f.c_naam.value.trim(), functie: f.c_functie.value.trim(), telefoon: f.c_telefoon.value.trim(), email: f.c_email.value.trim() };
  if (!b.contact.naam && (b.contact.telefoon || b.contact.email || b.contact.functie)) { wrMeld('fout', 'Vul ook de naam van de contactpersoon in.'); ldMeldPlek(); return false; }
  Object.assign(b, extra || {});
  ldStuur('/gebruikers/crm/leads', b, f, 'nieuw').then(function (r) {
    if (!r) return;
    if (r.json.code === 'BESTAAT') { LD.bestaat = r.json.relaties; document.getElementById('ld-bestaat').innerHTML = ldBestaat(LD.bestaat); WR.melding = null; ldMeldPlek(); return; }
    if (r.status !== 200) return;
    LD.nieuw = false; LD.bestaat = null; if (LD.data) LD.data.leads.unshift(r.json.lead); ldOpen(r.json.lead.id); wrMeld('ok', 'Lead opgeslagen.'); ldMeldPlek();
  });
  return false;
}
// Eén verzendpad: geen dubbele verzending, melding bovenaan, formulier blijft bij een fout staan.
function ldStuur(pad, b, vorm, sleutel) {
  if (LD.bezig) return Promise.resolve(null);
  var tok = G.token, knoppen = vorm ? [].slice.call(vorm.querySelectorAll('button')) : []; LD.bezig = true; knoppen.forEach(function (k) { k.disabled = true; });
  return wrApi('POST', pad, b).then(function (r) {
    LD.bezig = false; knoppen.forEach(function (k) { k.disabled = false; });
    if (!wrZelfdeSessie(tok)) return null;
    if (r.status === 200) { delete LD.idem[sleutel]; WR.melding = null; } else { if (r.status >= 400 && r.status < 500) delete LD.idem[sleutel]; wrMeld('fout', r.json.error || 'Dat lukte niet. Er is niets gewijzigd.'); ldMeldPlek(); }
    return r;
  });
}

// ── Eén lead ──
function ldDetail() {
  var terug = '<button type="button" class="btn-outline wr-klein" onclick="ldTerug()">&#8592; Terug naar leads</button>';
  if (!LD.det || !LD.data) return terug + '<div class="wr-leeg">Laden…</div>';
  var x = LD.det.lead, d = LD.data, lopend = ['nieuw', 'in_behandeling', 'uitgesteld'].indexOf(x.status) >= 0, bew = x.bewerkbaar && (lopend || x.status === 'overgedragen');
  var h = terug + '<div class="wr-kop" style="margin-top:.6rem"><h1 class="wr-titel">' + wrEsc(x.naam) + ' ' + ldStatus(x) + '</h1><div class="wr-sub">' + wrEsc([x.plaats, x.sector, x.kvk_nummer ? 'KvK ' + x.kvk_nummer : '', x.bron ? 'herkomst: ' + x.bron : '', 'beller: ' + (x.beller_naam || 'niet toegewezen'), x.consultant_naam ? 'consultant: ' + x.consultant_naam : '', x.verwachte_waarde !== null && x.verwachte_waarde !== undefined ? 'verwachte waarde: ' + wrEuro(x.verwachte_waarde) : ''].filter(Boolean).join(' · ')) + '</div></div>';
  if (!x.bewerkbaar) return h + '<div class="wr-paneel">Deze lead is overgedragen aan ' + wrEsc(x.consultant_naam || 'een collega') + '. ' + (x.opdracht ? 'Het is een opdracht geworden.' : x.status === 'kans' ? 'Er is een commerciële kans uit voortgekomen.' : 'De collega gaat ermee verder.') + '</div>';
  if (x.status === 'afgewezen' || x.status === 'uitgesteld') h += '<div class="wr-melding wr-oranje-bg">' + (x.status === 'afgewezen' ? 'Afgewezen: ' : 'Uitgesteld: ') + wrEsc(ldL('reden', x.reden)) + (x.toelichting ? '. ' + wrEsc(x.toelichting) : '') + (x.herbenaderen_op ? '. Opnieuw benaderen op ' + wrEsc(ldDatum(x.herbenaderen_op)) : '') + (x.reden !== 'niet_benaderen' ? ' <button type="button" class="btn-outline wr-klein" onclick="ldDoe(\'heropenen\',{})">Heropenen</button>' : '') + '</div>';
  if (x.status === 'kans') h += '<div class="wr-melding wr-groen-bg">' + (x.opdracht ? 'Deze lead is een opdracht geworden.' : 'Er loopt een commerciële kans (' + wrEsc((typeof WR_FASE !== 'undefined' && WR_FASE[x.kans_fase]) || x.kans_fase || '') + ').') + ' De kans beheer je bij de relatie.' + (!x.opdracht && x.kans_fase !== 'verloren' && x.kans_id && x.organisatie_id && !d.beller ? ' <button type="button" class="btn wr-klein" data-testid="lead-opdracht" onclick="ldOpdrachtAanmaken()">Opdracht aanmaken</button>' : '') + '</div>';
  if (x.organisatie_id && !d.beller) h += '<div class="wr-balk"><button type="button" class="btn-outline wr-klein" onclick="ldNaarRelatie(\'' + wrEsc(x.organisatie_id) + '\')">Relatie openen</button></div>';
  h += '<div class="wr-grid2 ld-grid"><div>';
  if (bew) {
    var tabs = [['contact', 'Contact vastleggen'], ['beoordelen', 'Beoordelen'], ['plannen', 'Actie of afspraak'], ['vervolg', 'Overdragen of afsluiten']]; if (!tabs.some(function (t) { return t[0] === LD.dtab; })) LD.dtab = 'contact';
    h += '<div class="kd-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" class="kd-tab' + (LD.dtab === t[0] ? ' kd-actief' : '') + '" data-ld-tab="' + t[0] + '" aria-selected="' + (LD.dtab === t[0]) + '" onclick="LD.dtab=\'' + t[0] + '\';WR.melding=null;ldTeken()">' + t[1] + '</button>'; }).join('') + '</div><div class="wr-paneel">' + ldTabInhoud(x, lopend) + '</div>';
  }
  h += '<h2 class="wr-h">Contactpogingen en gesprekken</h2>' + (LD.det.pogingen.length ? '<div class="wr-paneel">' + LD.det.pogingen.map(function (p) { return '<div class="wr-regel"><b>' + wrEsc(ldL('resultaat', p.resultaat)) + '</b> · ' + wrEsc(ldL('kanaal', p.kanaal)) + ' <span class="wr-sub">' + wrEsc(ldMoment(p.op)) + ' · ' + wrEsc(p.door) + '</span>' + (p.notitie ? '<div class="wr-tekst">' + wrEsc(p.notitie) + '</div>' : '') + '</div>'; }).join('') + '</div>' : '<div class="wr-leeg">Nog geen contact vastgelegd.</div>');
  h += '</div><div><h2 class="wr-h">Contactpersonen</h2><div class="wr-paneel">' + (LD.det.contactpersonen.map(function (c) {
    return '<div class="wr-regel"><b>' + wrEsc(c.naam) + '</b> <span class="wr-sub">' + wrEsc(c.functie || '') + '</span>' + (c.telefoon ? '<div><a class="wr-link" href="tel:' + wrEsc(c.telefoon.replace(/[^\d+]/g, '')) + '">' + wrEsc(c.telefoon) + '</a></div>' : '') + (c.email ? '<div class="wr-sub">' + wrEsc(c.email) + '</div>' : '') + '</div>';
  }).join('') || '<div class="wr-leeg">Nog geen contactpersoon.</div>')
    + (bew ? '<details><summary class="wr-sub" style="cursor:pointer">Contactpersoon toevoegen</summary><form class="wr-form" onsubmit="return ldContact(event)"><label>Naam<input name="naam" required maxlength="120"></label><label>Functie<input name="functie" maxlength="100"></label><label>Telefoon<input name="telefoon" type="tel" maxlength="40"></label><label>E-mail<input name="email" type="email" maxlength="200"></label><button type="submit" class="btn-outline">Toevoegen</button></form></details>' : '') + '</div>';
  var open = LD.det.acties.filter(function (a) { return a.status === 'open'; });
  h += '<h2 class="wr-h">Geplande acties en afspraken</h2><div class="wr-paneel">' + (open.map(function (a) {
    return '<div class="wr-regel">' + (a.datum < d.vandaag ? '<span class="wr-label wr-rood">Te laat</span> ' : '') + wrEsc(a.titel) + '<div class="wr-sub">' + wrEsc(ldDatum(a.datum)) + (a.tijd ? ' om ' + wrEsc(a.tijd) : '') + ' · ' + wrEsc(a.eigenaar) + '</div>' + (bew ? '<button type="button" class="btn-outline wr-klein" onclick="ldDoe(\'actie/' + wrEsc(a.id) + '/afronden\',{},this,\'Afgerond.\')">Afronden</button>' : '') + '</div>';
  }).join('') || '<div class="wr-leeg">Niets gepland.</div>') + '</div>';
  h += '<details class="wr-paneel"><summary class="wr-sub" style="cursor:pointer">Verloop van deze lead</summary>' + (LD.det.historie || []).map(function (a) { return '<div class="wr-regel">' + wrEsc(a.tekst) + '<div class="wr-sub">' + wrEsc(ldMoment(a.op)) + ' · ' + wrEsc(a.door) + '</div></div>'; }).join('') + '</details></div></div>';
  return h;
}
function ldTabInhoud(x, lopend) {
  var d = LD.data, T = d.lijsten;
  if (LD.dtab === 'beoordelen') return '<form class="wr-form" onsubmit="return ldBeoordeel(event)"><label>Classificatie<select name="klasse">' + ldOpties(T.klasse, x.klasse, 'Nog niet bepaald') + '</select></label><label>Interesse<select name="interesse">' + ldOpties(T.interesse, x.interesse, 'Nog niet bepaald') + '</select></label>'
    + '<label>Verwachte waarde (€, optioneel)<input name="verwachte_waarde" type="number" min="0" step="any" style="width:9rem" value="' + (x.verwachte_waarde === null || x.verwachte_waarde === undefined ? '' : wrEsc(String(x.verwachte_waarde))) + '"></label>'
    + '<label class="wr-check"><input type="checkbox" name="gekwalificeerd"' + (x.gekwalificeerd ? ' checked' : '') + '> Gekwalificeerde lead</label><button type="submit" class="btn">Opslaan</button></form><div class="wr-sub">Gekwalificeerd betekent: er is echt gesproken en de organisatie wil kopen, verkopen of advies.</div>';
  if (LD.dtab === 'plannen') return '<form class="wr-form" onsubmit="return ldPlan(event)"><label>Soort<select name="soort" onchange="var f=this.form;f.tijd.parentNode.style.display=this.value===\'afspraak\'?\'\':\'none\';f.tijd.required=this.value===\'afspraak\';f.titel.required=this.value!==\'afspraak\'"><option value="afspraak">Afspraak</option><option value="actie">Actie</option></select></label><label>Datum<input type="date" name="datum" required min="' + wrEsc(d.vandaag) + '"></label><label>Tijd<input type="time" name="tijd" required></label>'
    + '<label>Voor<select name="voor">' + ldMensen(d.consultants.filter(function (c) { return c.id !== d.ik; }), '', 'Mijzelf') + '</select></label><label>Omschrijving<input name="titel" maxlength="200"></label><button type="submit" class="btn">Inplannen</button></form><div class="wr-sub">De afspraak of actie staat daarna ook bij Mijn acties en agenda van de gekozen collega. Er gaat geen uitnodiging naar de klant.</div>';
  if (LD.dtab === 'vervolg') {
    var h = '';
    if (d.mag_toewijzen && lopend) h += '<h3 class="wr-h3">Beller</h3><form class="wr-form" onsubmit="return ldForm(event,\'toewijzen\',[\'beller_id\'],\'Toewijzing opgeslagen.\')"><label>Beller<select name="beller_id">' + ldMensen(d.bellers, x.beller_id, 'Niet toegewezen') + '</select></label><button type="submit" class="btn-outline">Toewijzen</button></form>';
    if (lopend) h += '<h3 class="wr-h3">Overdragen</h3><form class="wr-form" data-testid="lead-overdragen" onsubmit="return ldForm(event,\'overdragen\',[\'consultant_id\',\'toelichting\'],\'Lead overgedragen.\')"><label>Overdragen aan consultant<select name="consultant_id" required>' + ldMensen(d.consultants, '', 'Kies een collega') + '</select></label><label>Toelichting voor de collega<input name="toelichting" maxlength="2000"></label><button type="submit" class="btn">Overdragen</button></form>' + (d.beller ? '<div class="wr-sub">Na het overdragen zie je alleen nog de naam en wat ervan is geworden.</div>' : '');
    if (d.mag_kans) h += '<h3 class="wr-h3">Commerciële kans</h3><form class="wr-form" data-testid="lead-kans" onsubmit="return ldForm(event,\'kans\',[\'type\',\'omschrijving\'],\'Commerciële kans geregistreerd.\')"><label>Soort<select name="type"><option value="sell-side">Verkoopzijde</option><option value="buy-side">Koopzijde</option></select></label><label>Omschrijving<input name="omschrijving" maxlength="500"></label><button type="submit" class="btn">Kans registreren</button></form>';
    return h + '<h3 class="wr-h3">Uitstellen of afwijzen</h3><form class="wr-form" data-testid="lead-afsluiten" onsubmit="return ldForm(event,\'afsluiten\',[\'soort\',\'reden\',\'herbenaderen_op\',\'toelichting\'],\'Opgeslagen.\')"><label>Keuze<select name="soort" onchange="this.form.herbenaderen_op.required=this.value===\'uitgesteld\'"><option value="uitgesteld">Uitstellen</option><option value="afgewezen">Afwijzen</option></select></label><label>Reden<select name="reden" required>' + ldOpties(d.lijsten.reden, '', 'Kies een reden') + '</select></label><label>Opnieuw benaderen op<input type="date" name="herbenaderen_op" required min="' + wrEsc(d.vandaag) + '"></label><label>Toelichting<input name="toelichting" maxlength="1000"></label><button type="submit" class="btn-outline">Afsluiten</button></form>'
      + '<div class="wr-sub">Kies je dat de organisatie niet meer benaderd wil worden, dan kan niemand van het kantoor er opnieuw een lead van maken.</div>';
  }
  return '<form class="wr-form" data-testid="lead-contact" onsubmit="return ldPoging(event)"><label>Resultaat<select name="resultaat" required>' + ldOpties(T.resultaat, '', 'Kies het resultaat') + '</select></label><label>Via<select name="kanaal">' + ldOpties(T.kanaal, 'telefoon') + '</select></label><label>Volgende actie op<input type="date" name="vervolg_datum" min="' + wrEsc(d.vandaag) + '"></label><label style="flex:1 1 100%">Notitie<textarea name="notitie" rows="3" maxlength="4000"></textarea></label><button type="submit" class="btn">Contact vastleggen</button></form>';
}
// rev van de getoonde lead gaat mee; is de lead intussen gewijzigd, dan laadt het scherm de actuele stand.
function ldDoe(actie, b, knop, ok, sleutel) {
  var id = LD.open; b.rev = LD.det.lead.rev;
  return ldStuur('/gebruikers/crm/leads/' + encodeURIComponent(id) + '/' + actie, b, knop && knop.form || (knop && knop.parentNode) || null, sleutel || actie).then(function (r) {
    if (!r || LD.open !== id) return;
    if (r.status === 200) { wrMeld('ok', ok || 'Opgeslagen.'); ldLaadDetail(); ldLaad(); }
    else if (r.json.code === 'GEWIJZIGD' || r.json.code === 'OVERGEDRAGEN') ldLaadDetail();
  });
}
function ldForm(e, actie, velden, ok) { e.preventDefault(); var f = e.target, b = {}; velden.forEach(function (k) { var v = f[k].value.trim(); if (v) b[k] = v; }); ldDoe(actie, b, f.querySelector('button'), ok); return false; }
function ldPoging(e) { e.preventDefault(); var f = e.target, b = { idem: ldIdem('contactpoging'), resultaat: f.resultaat.value, kanaal: f.kanaal.value, notitie: f.notitie.value }; if (f.vervolg_datum.value) b.vervolg_datum = f.vervolg_datum.value; ldDoe('contactpoging', b, f.querySelector('button'), 'Contact vastgelegd.'); return false; }
function ldBeoordeel(e) { e.preventDefault(); var f = e.target; ldDoe('classificeren', { klasse: f.klasse.value || null, interesse: f.interesse.value || null, gekwalificeerd: f.gekwalificeerd.checked, verwachte_waarde: f.verwachte_waarde.value === '' ? null : Number(f.verwachte_waarde.value) }, f.querySelector('button'), 'Beoordeling opgeslagen.'); return false; }
function ldPlan(e) { e.preventDefault(); var f = e.target, b = { idem: ldIdem('actie'), soort: f.soort.value, datum: f.datum.value, titel: f.titel.value }; if (b.soort === 'afspraak') b.tijd = f.tijd.value; if (f.voor.value) b.voor = f.voor.value; ldDoe('actie', b, f.querySelector('button'), 'Ingepland.'); return false; }
function ldContact(e) { e.preventDefault(); var f = e.target; ldDoe('contact', { idem: ldIdem('contact'), naam: f.naam.value.trim(), functie: f.functie.value.trim(), telefoon: f.telefoon.value.trim(), email: f.email.value.trim() }, f.querySelector('button'), 'Contactpersoon toegevoegd.'); return false; }
function ldNaarRelatie(id) { wrToon(LD.mijn ? 'mijnrel' : 'relaties'); wrOpenRelatie(id); }

// ── Resultaten: activiteit en resultaat nadrukkelijk apart ──
var LD_PERIODE = { week: 'Deze week', vorige_week: 'Vorige week', maand: 'Deze maand', vorige: 'Vorige maand', kwartaal: 'Dit kwartaal', jaar: 'Dit jaar' };
function ldPeriode(p, vandaag) {
  var j = Number(vandaag.slice(0, 4)), m = Number(vandaag.slice(5, 7)) - 1, d = Number(vandaag.slice(8, 10)), iso = function (y, mm, dd) { return new Date(Date.UTC(y, mm, dd)).toISOString().slice(0, 10); };
  if (p === 'week' || p === 'vorige_week') { var ma = d - (new Date(Date.UTC(j, m, d)).getUTCDay() + 6) % 7 - (p === 'vorige_week' ? 7 : 0); return [iso(j, m, ma), iso(j, m, ma + 6)]; }
  if (p === 'vorige') return [iso(j, m - 1, 1), iso(j, m, 0)];
  if (p === 'kwartaal') return [iso(j, m - m % 3, 1), iso(j, m - m % 3 + 3, 0)];
  if (p === 'jaar') return [iso(j, 0, 1), iso(j, 12, 0)];
  return [iso(j, m, 1), iso(j, m + 1, 0)];
}
function ldLaadCijfers() {
  if (!LD.data) return;
  var tok = G.token, p = ldPeriode(LD.periode, LD.data.vandaag), k = LD.periode; LD.cijfers = null;
  wrApi('GET', '/gebruikers/crm/leads/cijfers?van=' + p[0] + '&tot=' + p[1]).then(function (r) {
    if (!wrZelfdeSessie(tok) || LD.periode !== k) return;
    LD.cijfers = r.status === 200 ? r.json : { fout: r.json.error || 'Resultaten konden niet worden geladen.' }; if (ldOpScherm() && LD.tab === 'cijfers' && !LD.open) ldTeken();
  });
}
function ldCijfers() {
  var c = LD.cijfers, h = '<div class="wr-balk"><label>Periode<select onchange="LD.periode=this.value;ldLaadCijfers();ldTeken()">' + ldOpties(LD_PERIODE, LD.periode) + '</select></label></div>';
  if (!c) return h + '<div class="wr-leeg">Laden…</div>';
  if (c.fout) return h + '<div class="wr-melding wr-rood-bg">' + wrEsc(c.fout) + '</div>';
  var ik = LD.data.ik, l = c.medewerkers.filter(function (m) { return !LD.mijn || m.id === ik; }), rijen = l.slice();
  if (!l.length) return h + '<div class="wr-leeg">Geen leads of contactpogingen in deze periode.</div>';
  if (!LD.mijn && l.length > 1) rijen.push(Object.assign({ naam: 'Totaal', tot: true }, c.totaal));
  var cel = function (n, p) { return '<td>' + n + (p === undefined ? '' : ' <span class="wr-sub">' + (p === null ? '' : String(p).replace('.', ',') + '%') + '</span>') + '</td>'; };
  var rij = function (m, cellen) { return '<tr' + (m.tot ? ' style="font-weight:600"' : '') + '><td>' + wrEsc(m.naam) + '</td>' + cellen + '</tr>'; };
  var tabel = function (id, koppen, f) { return '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="' + id + '"><thead><tr><th>Medewerker</th>' + koppen.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' + rijen.map(f).join('') + '</tbody></table></div>'; };
  return h + '<h2 class="wr-h">Activiteit</h2><div class="wr-sub">Wat er in deze periode is gedaan. Open acties: de stand van nu.</div>'
    + tabel('ld-activiteit', ['Benaderde leads', 'Contactpogingen', 'Gevoerde gesprekken', 'Geplande afspraken', 'Open acties', 'Waarvan te laat'], function (m) { var a = m.activiteit, o = m.opvolging; return rij(m, cel(a.benaderde_leads) + cel(a.pogingen) + cel(a.gesprekken) + cel(a.afspraken) + cel(o.open) + '<td>' + (o.achterstallig ? '<span class="wr-label wr-rood">' + o.achterstallig + '</span>' : '0') + '</td>'); })
    + '<h2 class="wr-h" style="margin-top:1.2rem">Commercieel resultaat</h2><div class="wr-sub">Wat er tot nu toe is geworden van de leads die in deze periode zijn toegewezen.</div>'
    + tabel('ld-resultaat', ['Toegewezen', 'Benaderd', 'Gesproken', 'Gekwalificeerd', 'Afspraak', 'Kans', 'Opdracht', 'Overgedragen', 'Van lead naar opdracht'], function (m) { var r = m.resultaat, p = m.conversie; return rij(m, cel(r.toegewezen) + cel(r.benaderd, p.benaderd) + cel(r.gesproken, p.gesproken) + cel(r.gekwalificeerd, p.gekwalificeerd) + cel(r.afspraak, p.afspraak) + cel(r.kansen, p.kans) + cel(r.opdrachten, p.opdracht) + cel(r.overgedragen === undefined ? 'onbekend' : r.overgedragen) + '<td>' + (p.totaal === null ? '' : String(p.totaal).replace('.', ',') + '%') + '</td>'); })
    + '<div class="wr-sub">Percentages: benaderd als deel van toegewezen, gesproken als deel van benaderd, gekwalificeerd als deel van gesproken, afspraak (gekwalificeerde leads met een afspraak) als deel van gekwalificeerd, kans als deel van toegewezen, opdracht als deel van kansen en van lead naar opdracht (opdrachten) als deel van toegewezen. Is de noemer 0, dan blijft het percentage leeg. Overgedragen: leads die zijn overgedragen aan een consultant (niet meer overgedragen na heropenen).</div>';
}
