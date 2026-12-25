// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// P1-BILL-1 (opdracht Marcel 16-12-2026, §17): het kantoor factureert zijn opdrachtgever vanuit de opdracht. Toont en roept aan;
// alle regels, rechten, bedragen en nummers komen uit worker/82. Ingangen: Kantoor → Financiën → Facturen, en de knop
// "Factuur maken" bij de honoraria van een opdracht. Verzenden vanuit KVM gebeurt nooit automatisch: alleen op uitdrukkelijke bevestiging van een bevoegde gebruiker; het kantoor kan de pdf ook zelf downloaden en versturen.
var FC = fcBegin();
function fcBegin() { return { data: null, fout: null, tab: 'te', filter: '', open: null, f: null, edit: null, actie: null, idem: {}, scroll: 0, bezig: false, ex: null }; }
function fcReset() { FC = fcBegin(); }
var FC_STATUS = { concept: ['Concept', 'wr-grijs'], ter_controle: ['Ter controle', 'wr-oranje'], definitief: ['Definitief', 'wr-blauw'] };
var FC_BETAAL = { open: ['Open', 'wr-blauw'], deels_betaald: ['Deels betaald', 'wr-oranje'], betaald: ['Betaald', 'wr-groen'], vervallen: ['Vervallen', 'wr-rood'], gecrediteerd: ['Gecrediteerd', 'wr-grijs'], terug_te_betalen: ['Terug te betalen', 'wr-oranje'] };
var FC_ACTIE = { concept: 'Concept gemaakt', gewijzigd: 'Concept gewijzigd', ingediend: 'Ingediend ter controle', teruggestuurd: 'Teruggestuurd', definitief: 'Definitief gemaakt', gecrediteerd: 'Gecrediteerd', creditnota: 'Creditnota gemaakt', betaling: 'Betaling geregistreerd', terugbetaling: 'Terugbetaling geregistreerd', verstuurd_testpostvak: 'Verstuurd in testmodus (Testpostvak)', tegengehouden_testmodus: 'Tegengehouden in testmodus', verstuurd: 'Verstuurd', verzenden_mislukt: 'Verzenden mislukt' };
var FC_VERZ = { verzonden: 'Verstuurd', mislukt: 'Niet gelukt', onbekend: 'Onzeker: niet bevestigd of aangekomen', tegengehouden: 'Testmodus: tegengehouden', bezig: 'Bezig' };
var FC_BTW = { nl21: 'Btw 21%', verlegd: 'Btw verlegd', buiten: 'Buiten Nederlandse btw', vrijgesteld: 'Vrijgesteld van btw', doorlopend: 'Doorlopende post' };
function fcOpScherm() { return VIEW === 'wr-facturen'; }
function fcLabel(m, k) { var x = m[k]; return x ? '<span class="wr-label ' + x[1] + '">' + wrEsc(x[0]) + '</span>' : ''; }
function fcEur(n) { return wrHonEuro(n || 0); }
function fcIdem(k) { return FC.idem[k] || (FC.idem[k] = wrIdem()); }
function fcV(form, n) { var e = form.elements[n]; return e ? String(e.value || '').trim() : ''; }
function fcBedrag(v) { return Number(String(v).replace(/\s/g, '').replace(',', '.')); }

// Na een fout blijft wat je typte staan: alleen de melding bovenaan verandert (zoals bij de leads).
function fcFout(tekst) { wrMeld('fout', tekst); var m = ge('wr-melding-plek'); if (!m) return fcTeken(); m.innerHTML = '<div class="wr-melding wr-rood-bg">' + wrEsc(tekst) + '</div>'; if (m.scrollIntoView) m.scrollIntoView({ block: 'nearest' }); }
function fcToon() { FC.open = FC.f = FC.edit = FC.actie = null; VIEW = 'wr-facturen'; fcTeken(); fcLaad(); }
function fcLaad() {
  var tok = G.token;
  return wrApi('GET', '/mna/opdrachtfactuur/overzicht').then(function (r) {
    if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200 && r.json && Array.isArray(r.json.facturen) && Array.isArray(r.json.te_factureren)) { FC.data = r.json; FC.fout = null; }
    else { FC.data = null; FC.fout = (r.json && r.json.error) || 'Facturen konden niet worden geladen.'; }
    if (fcOpScherm() && !FC.open && !FC.edit) fcTeken();
  });
}
function fcTeken() {
  if (!fcOpScherm()) return;
  if (FC.edit) { wrPagina('facturen', fcEditor()); return; }
  if (FC.open) { wrPagina('facturen', fcDetail()); return; }
  var d = FC.data, h = '<div class="wr-kop"><h1 class="wr-titel">Facturen</h1><div class="wr-sub">Facturen aan je opdrachtgevers, gemaakt vanuit de honorariumafspraken van de opdracht. Je downloadt de factuur als pdf, of verstuurt hem vanuit KVM na je bevestiging.</div></div>';
  if (FC.fout) { wrPagina('facturen', h + '<div class="wr-melding wr-rood-bg">' + wrEsc(FC.fout) + '</div><button type="button" class="wr-link" onclick="fcLaad()">Opnieuw proberen</button>'); return; }
  if (!d) { wrPagina('facturen', h + '<div class="wr-leeg">Laden…</div>'); return; }
  if (!d.actief) h += '<div class="wr-melding wr-oranje-bg">Facturatie is nog niet in gebruik genomen. Je kunt al concepten maken; definitief maken kan pas als ' + (d.rechten.beheer ? 'je de factuurinstellingen hebt ingevuld en facturatie aanzet.' : 'de kantooreigenaar de factuurinstellingen heeft ingevuld.') + '</div>';
  var t = d.totalen;
  h += '<div class="wr-kpis"><button type="button" class="wr-kpi wr-kpi-klik" style="text-align:left;font:inherit" onclick="fcTab(\'te\')"><div class="wr-kpi-titel">Nog te factureren</div><div class="wr-kpi-waarde">' + fcEur(t.te_factureren) + '</div></button>'
    + '<button type="button" class="wr-kpi wr-kpi-klik" style="text-align:left;font:inherit" onclick="FC.filter=\'ter_controle\';fcTab(\'lijst\')"><div class="wr-kpi-titel">Ter controle</div><div class="wr-kpi-waarde">' + t.ter_controle + '</div></button>'
    + '<button type="button" class="wr-kpi wr-kpi-klik" style="text-align:left;font:inherit" onclick="FC.filter=\'open\';fcTab(\'lijst\')"><div class="wr-kpi-titel">Openstaand</div><div class="wr-kpi-waarde">' + fcEur(t.openstaand) + '</div></button>'
    + '<button type="button" class="wr-kpi wr-kpi-klik" style="text-align:left;font:inherit" onclick="FC.filter=\'vervallen\';fcTab(\'lijst\')"><div class="wr-kpi-titel">Vervallen</div><div class="wr-kpi-waarde">' + fcEur(t.vervallen) + '</div></button></div>';
  h += '<div class="kd-tabs" role="tablist">' + [['te', 'Te factureren'], ['lijst', 'Facturen']].concat(d.rechten.beheer ? [['boek', 'Boekhouding'], ['inst', 'Instellingen']] : []).map(function (x) { return '<button type="button" role="tab" class="kd-tab' + (FC.tab === x[0] ? ' kd-actief' : '') + '" aria-selected="' + (FC.tab === x[0]) + '" onclick="fcTab(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
  h += FC.tab === 'boek' ? fcBoek() : FC.tab === 'inst' ? fcInstelling() : FC.tab === 'lijst' ? fcLijst() : fcTe();
  wrPagina('facturen', h);
}
function fcTab(t) { FC.tab = t; WR.melding = null; fcTeken(); }
function fcTe() {
  var l = FC.data.te_factureren;
  if (!l.length) return '<div class="wr-leeg">Er is nu niets te factureren. Bedragen verschijnen hier zodra een honorarium volgens de afspraken verschuldigd is.</div>';
  return '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="fc-te"><thead><tr><th>Opdracht</th><th>Soort</th><th>Nog te factureren</th><th></th></tr></thead><tbody>' + l.map(function (x) {
    var knop = x.concept_id ? '<button type="button" class="wr-link" onclick="fcOpen(\'' + wrEsc(x.concept_id) + '\')">Concept openen</button>' : x.mag_maken && x.bedrag > 0 ? '<button type="button" class="btn btn-sm" onclick="fcNieuw(\'' + wrEsc(x.mandaat_id) + '\')">Factuur maken</button>' : '';
    return '<tr><td>' + wrEsc(x.naam || x.mandaat_id) + '</td><td>' + (x.soort === 'koopmandaat' ? 'Koopmandaat' : 'Traject') + '</td><td>' + fcEur(x.bedrag) + (x.onvolledig ? '<div class="wr-sub">Niet alle onderdelen zijn te berekenen.</div>' : '') + '</td><td>' + knop + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}
function fcLijst() {
  var f = FC.filter, l = FC.data.facturen.filter(function (x) {
    if (!f) return true;
    if (f === 'open') return x.status === 'definitief' && x.soort === 'factuur' && x.openstaand > 0;
    if (f === 'vervallen') return x.betaalstatus === 'vervallen';
    return x.status === f;
  });
  var h = '<div class="wr-balk"><label>Toon<select onchange="FC.filter=this.value;fcTeken()">' + [['', 'Alle'], ['concept', 'Concepten'], ['ter_controle', 'Ter controle'], ['definitief', 'Definitief'], ['open', 'Openstaand'], ['vervallen', 'Vervallen']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === f ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>';
  if (!l.length) return h + '<div class="wr-leeg">Geen facturen' + (f ? ' met deze selectie' : '') + '.</div>';
  return h + '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="fc-lijst"><thead><tr><th>Nummer</th><th>Opdrachtgever</th><th>Opdracht</th><th>Datum</th><th>Totaal</th><th>Openstaand</th><th>Status</th></tr></thead><tbody>' + l.map(function (x) {
    return '<tr><td><button type="button" class="wr-link" onclick="fcOpen(\'' + wrEsc(x.id) + '\')">' + wrEsc(x.nummer || (x.soort === 'creditnota' ? 'Creditnota' : 'Concept')) + '</button>' + (x.soort === 'creditnota' ? '<div class="wr-sub">creditnota bij ' + wrEsc(x.credit_van_nummer || '') + '</div>' : '') + '</td><td>' + wrEsc(x.opdrachtgever) + '</td><td>' + wrEsc(x.mandaat_naam || '') + '</td><td>' + wrEsc(wrDatum(x.factuurdatum)) + '</td><td>' + fcEur(x.totaal) + '</td><td>' + (x.soort === 'factuur' && x.status === 'definitief' ? fcEur(x.openstaand) : '') + '</td><td>' + fcLabel(FC_STATUS, x.status) + ' ' + fcLabel(FC_BETAAL, x.betaalstatus) + '</td></tr>';
  }).join('') + '</tbody></table></div>';
}

// ── Concept maken of wijzigen ──
function fcNieuw(mandaatId) {
  FC.scroll = window.scrollY; VIEW = 'wr-facturen'; FC.open = null; FC.edit = { laden: true }; FC.idem.concept = null; WR.melding = null; fcTeken();
  var tok = G.token;
  wrApi('GET', '/mna/opdrachtfactuur/voorstel?mandaat_id=' + encodeURIComponent(mandaatId)).then(function (r) {
    if (!wrZelfdeSessie(tok) || !FC.edit) return;
    if (r.status !== 200 || !r.json || !Array.isArray(r.json.posten)) { FC.edit = null; wrMeld('fout', (r.json && r.json.error) || 'Het voorstel kon niet worden geladen.'); fcTeken(); return; }
    if (r.json.concept_id) { FC.edit = null; fcOpen(r.json.concept_id); return; }
    var v = r.json;
    FC.edit = { mandaat: v.mandaat, debiteur: v.debiteur, bron: v.debiteur_bron, termijn: v.termijn_dagen, referentie: '', niet: v.niet_te_berekenen, signalen: v.signalen,
      regels: v.posten.map(function (p) { return { aan: true, soort: 'honorarium', onderdeel_id: p.onderdeel_id, omschrijving: p.omschrijving, datum: p.datum, bedrag: p.bedrag, max: p.bedrag, btw_code: 'nl21' }; }) };
    fcTeken();
  });
}
function fcWijzig() {
  var f = FC.f;
  FC.edit = { id: f.id, rev: f.rev, mandaat: { id: f.mandaat_id, naam: f.mandaat_naam }, debiteur: f.debiteur, termijn: f.termijn_dagen, referentie: f.referentie,
    regels: f.regels.map(function (r) { return { aan: true, soort: r.soort, onderdeel_id: r.onderdeel_id, omschrijving: r.omschrijving, datum: r.datum, bedrag: r.bedrag, btw_code: r.btw_code }; }) };
  WR.melding = null; fcTeken();
}
function fcEditor() {
  var e = FC.edit;
  if (e.laden) return '<div class="wr-leeg">Voorstel laden…</div>';
  var deb = e.debiteur || {}, veld = function (n, l, w, req) { return '<label>' + l + '<input name="d_' + n + '" value="' + wrEsc(deb[n] || '') + '" maxlength="160"' + (w ? ' style="max-width:' + w + '"' : '') + (req ? ' required' : '') + '></label>'; };
  var h = '<button type="button" class="wr-link" onclick="fcAnnuleer()">← Terug</button><div class="wr-kop"><h1 class="wr-titel">' + (e.id ? 'Concept wijzigen' : 'Factuur maken') + '</h1><div class="wr-sub">Opdracht: ' + wrEsc(e.mandaat.naam || e.mandaat.id) + '. KVM stelt voor wat volgens de honorariumafspraken verschuldigd en nog niet gefactureerd is. Je kunt een lager bedrag factureren, nooit meer.</div></div>';
  (e.signalen || []).forEach(function (s) { h += '<div class="wr-melding wr-oranje-bg">' + wrEsc(s) + '</div>'; });
  (e.niet || []).forEach(function (n) { h += '<div class="wr-melding wr-oranje-bg">' + wrEsc(n.naam) + ' staat niet in het voorstel: ' + wrEsc(n.reden) + '</div>'; });
  h += '<form class="wr-form fc-form" id="fc-editor" onsubmit="return fcBewaar(event)"><h3 class="wr-h3">Regels</h3><div class="wr-tabel-wrap"><table class="wr-tabel"><thead><tr><th></th><th>Omschrijving</th><th>Bedrag excl. btw</th><th>Btw</th></tr></thead><tbody>'
    + e.regels.map(function (r, i) {
      return '<tr><td><input type="checkbox" aria-label="Regel opnemen" name="aan_' + i + '"' + (r.aan ? ' checked' : '') + '></td><td><input name="oms_' + i + '" value="' + wrEsc(r.omschrijving) + '" maxlength="200" aria-label="Omschrijving">' + (r.soort === 'verschot' ? '<div class="wr-sub">Verschot</div>' : r.soort === 'vrij' ? '<div class="wr-sub">Overige regel</div>' : r.datum ? '<div class="wr-sub">verschuldigd ' + wrEsc(wrDatum(r.datum)) + '</div>' : '') + '</td>'
        + '<td><input name="bedrag_' + i + '" type="number" step="0.01" min="0.01"' + (r.max ? ' max="' + r.max + '"' : '') + ' value="' + r.bedrag + '" inputmode="decimal" aria-label="Bedrag"></td>'
        + '<td><select name="btw_' + i + '" aria-label="Btw">' + Object.keys(FC_BTW).filter(function (k) { return k !== 'doorlopend' || r.soort === 'verschot'; }).map(function (k) { return '<option value="' + k + '"' + (k === r.btw_code ? ' selected' : '') + '>' + FC_BTW[k] + '</option>'; }).join('') + '</select></td></tr>';
    }).join('') + '</tbody></table></div>'
    + '<div><button type="button" class="wr-link" onclick="fcRegelErbij(\'verschot\')">Verschot toevoegen</button> · <button type="button" class="wr-link" onclick="fcRegelErbij(\'vrij\')">Overige regel toevoegen</button></div>'
    + '<div class="wr-sub">KVM bepaalt de btw-behandeling niet voor je. Kies wat voor deze opdrachtgever geldt; verleggen kan alleen bij een afnemer in het buitenland met een btw-nummer.</div>'
    + '<h3 class="wr-h3">Opdrachtgever</h3>' + (e.bron === 'leeg' ? '<div class="wr-sub">Vul de opdrachtgever in. Bij een aankoopopdracht is dat je cliënt, niet de overnamekandidaat.</div>' : e.bron ? '<div class="wr-sub">Overgenomen uit ' + ({ vorige_factuur: 'de vorige factuur van deze opdracht', relatie: 'de gekoppelde relatie', opdracht: 'de opdracht' }[e.bron] || 'de opdracht') + '. Controleer de gegevens.</div>' : '')
    + '<div class="fc-velden">' + veld('tenaamstelling', 'Naam', null, true) + veld('tav', 'T.a.v.') + veld('adres', 'Adres') + veld('postcode', 'Postcode', '8em') + veld('plaats', 'Plaats') + veld('land', 'Land') + veld('kvk', 'KvK-nummer', '10em') + veld('btw_nummer', 'Btw-nummer', '12em') + veld('email', 'E-mail factuur') + '</div>'
    + '<div class="fc-velden"><label>Betaaltermijn (dagen)<input name="termijn" type="number" min="0" max="120" step="1" value="' + wrEsc(e.termijn) + '" required style="max-width:7em"></label><label>Referentie opdrachtgever<input name="referentie" maxlength="80" value="' + wrEsc(e.referentie || '') + '"></label></div>'
    + '<div class="wr-sub">Factuurnummer en factuurdatum worden pas toegekend bij definitief maken.</div>'
    + '<button class="btn" type="submit" data-testid="fc-bewaar"' + (FC.bezig ? ' disabled' : '') + '>Concept opslaan</button></form>';
  return h;
}
function fcLeesEditor() {
  var form = ge('fc-editor'), e = FC.edit; if (!form) return;
  e.regels.forEach(function (r, i) { r.aan = form.elements['aan_' + i].checked; r.omschrijving = fcV(form, 'oms_' + i); r.bedrag = fcV(form, 'bedrag_' + i); r.btw_code = fcV(form, 'btw_' + i); });
  var d = {}; ['tenaamstelling', 'tav', 'adres', 'postcode', 'plaats', 'land', 'kvk', 'btw_nummer', 'email'].forEach(function (n) { d[n] = fcV(form, 'd_' + n); });
  e.debiteur = d; e.termijn = fcV(form, 'termijn'); e.referentie = fcV(form, 'referentie');
}
function fcRegelErbij(soort) { fcLeesEditor(); FC.edit.regels.push({ aan: true, soort: soort, omschrijving: '', bedrag: '', btw_code: soort === 'verschot' ? 'doorlopend' : 'nl21' }); fcTeken(); }
function fcAnnuleer() { var id = FC.edit && FC.edit.id; FC.edit = null; WR.melding = null; if (id) fcOpen(id); else { fcTeken(); window.scrollTo(0, FC.scroll); } }
function fcBewaar(ev) {
  ev.preventDefault(); if (FC.bezig) return false; fcLeesEditor();
  var e = FC.edit, b = { regels: e.regels.filter(function (r) { return r.aan; }).map(function (r) { return { soort: r.soort, onderdeel_id: r.onderdeel_id || null, omschrijving: r.omschrijving, datum: r.datum || null, bedrag: fcBedrag(r.bedrag), btw_code: r.btw_code }; }),
    debiteur: e.debiteur, termijn_dagen: Number(e.termijn), referentie: e.referentie };
  var pad = e.id ? '/mna/opdrachtfactuur/' + e.id + '/wijzig' : '/mna/opdrachtfactuur/concept';
  if (e.id) b.rev = e.rev; else { b.mandaat_id = e.mandaat.id; b.idem = fcIdem('concept'); }
  FC.bezig = true; fcTeken(); var tok = G.token;
  wrApi('POST', pad, b).then(function (r) {
    FC.bezig = false; if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200 && r.json && r.json.factuur) { FC.edit = null; FC.idem.concept = null; FC.f = r.json.factuur; FC.open = FC.f.id; wrMeld('ok', 'Concept opgeslagen.'); fcTeken(); fcLaad(); return; }
    if (r.json && r.json.code === 'CONCEPT_BESTAAT') FC.idem.concept = null;
    fcTeken(); fcFout((r.json && r.json.error) || 'Opslaan lukte niet. Er is niets gewijzigd.');
  });
  return false;
}

// ── Eén factuur ──
function fcOpen(id) {
  if (!FC.edit) FC.scroll = window.scrollY;
  VIEW = 'wr-facturen'; FC.edit = null; FC.open = id; FC.f = null; FC.actie = null; FC.idem = {}; fcTeken();
  var tok = G.token;
  wrApi('GET', '/mna/opdrachtfactuur/' + encodeURIComponent(id)).then(function (r) {
    if (!wrZelfdeSessie(tok) || FC.open !== id) return;
    if (r.status === 200 && r.json && r.json.factuur) FC.f = r.json.factuur; else { FC.open = null; wrMeld('fout', (r.json && r.json.error) || 'De factuur kon niet worden geladen.'); }
    fcTeken();
  });
}
function fcTerug() { FC.open = FC.f = FC.actie = null; WR.melding = null; fcTeken(); fcLaad().then(function () { window.scrollTo(0, FC.scroll); }); }
function fcDetail() {
  var f = FC.f, h = '<button type="button" class="wr-link" onclick="fcTerug()">← Facturen</button>';
  if (!f) return h + '<div class="wr-leeg">Laden…</div>';
  var credit = f.soort === 'creditnota', m = f.mag, d = f.debiteur || {};
  h += '<div class="wr-kop"><h1 class="wr-titel">' + (credit ? 'Creditnota ' : f.status === 'definitief' ? 'Factuur ' : 'Concept ') + wrEsc(f.nummer || '') + ' ' + fcLabel(FC_STATUS, f.status) + ' ' + fcLabel(FC_BETAAL, f.betaalstatus) + '</h1><div class="wr-sub">Opdracht: ' + wrEsc(f.mandaat_naam || f.mandaat_id) + (f.maker ? ' · gemaakt door ' + wrEsc(f.maker) : '') + (credit ? ' · creditering van ' + wrEsc(f.credit_van_nummer || '') : '') + '</div></div>';
  if (f.terug_reden && f.status === 'concept') h += '<div class="wr-melding wr-oranje-bg">Teruggestuurd: ' + wrEsc(f.terug_reden) + '</div>';
  if (f.status === 'definitief' && !credit) h += '<div class="wr-sub">Een definitieve factuur wijzigt niet meer. Corrigeren kan met een creditnota.</div>';
  h += '<div class="fc-blok"><div><strong>' + wrEsc(d.tenaamstelling || '') + '</strong><br>' + [d.tav && 'T.a.v. ' + d.tav, d.adres, [d.postcode, d.plaats].filter(Boolean).join(' '), d.land && d.land !== 'Nederland' ? d.land : '', d.kvk && 'KvK ' + d.kvk, d.btw_nummer && 'Btw ' + d.btw_nummer].filter(Boolean).map(wrEsc).join('<br>') + '</div>'
    + '<div>' + [f.factuurdatum && 'Factuurdatum: ' + wrDatum(f.factuurdatum), !credit && f.vervaldatum && 'Vervaldatum: ' + wrDatum(f.vervaldatum), !credit && f.status !== 'definitief' && 'Betaaltermijn: ' + f.termijn_dagen + ' dagen', f.referentie && 'Referentie: ' + f.referentie, credit && f.reden && 'Reden: ' + f.reden].filter(Boolean).map(wrEsc).join('<br>') + '</div></div>';
  h += '<div class="wr-tabel-wrap"><table class="wr-tabel" data-testid="fc-regels"><thead><tr><th>Omschrijving</th><th>Btw</th><th>Bedrag excl. btw</th>' + (m.crediteren ? '<th>Nog te crediteren</th>' : '') + '</tr></thead><tbody>'
    + f.regels.map(function (r) { return '<tr><td>' + wrEsc(r.omschrijving) + (r.datum ? '<div class="wr-sub">' + wrEsc(wrDatum(r.datum)) + '</div>' : '') + '</td><td>' + wrEsc(FC_BTW[r.btw_code] || r.btw_code) + '</td><td>' + fcEur(r.bedrag) + '</td>' + (m.crediteren ? '<td>' + fcEur(r.nog_te_crediteren) + '</td>' : '') + '</tr>'; }).join('')
    + '<tr><td colspan="2">Subtotaal excl. btw</td><td>' + fcEur(f.subtotaal) + '</td></tr>'
    + f.btw_regels.map(function (b) { return '<tr><td colspan="2">' + wrEsc(b.label) + ' over ' + fcEur(b.grondslag) + '</td><td>' + fcEur(b.btw) + '</td></tr>'; }).join('')
    + '<tr><td colspan="2"><strong>Totaal</strong></td><td><strong data-testid="fc-totaal">' + fcEur(f.totaal) + '</strong></td></tr>'
    + (f.gecrediteerd ? '<tr><td colspan="2">Gecrediteerd</td><td>' + fcEur(-f.gecrediteerd) + '</td></tr>' : '') + (f.betaald ? '<tr><td colspan="2">Ontvangen</td><td>' + fcEur(-f.betaald) + '</td></tr>' : '')
    + (!credit && f.status === 'definitief' ? '<tr><td colspan="2"><strong>Openstaand</strong></td><td><strong data-testid="fc-open">' + fcEur(f.openstaand) + '</strong></td></tr>' : '') + '</tbody></table></div>';
  var k = [];
  k.push('<button type="button" class="btn btn-sm btn-outline" onclick="fcPdf(this)">' + (f.status === 'definitief' ? 'Pdf downloaden' : 'Conceptpdf bekijken') + '</button>');
  if (m.versturen) k.push('<button type="button" class="btn btn-sm btn-outline" data-testid="fc-versturen" onclick="FC.actie=\'versturen\';fcTeken()">' + (m.versturen_test ? 'Versturen (testmodus)' : 'Versturen') + '</button>');
  if (m.wijzigen) k.push('<button type="button" class="btn btn-sm btn-outline" onclick="fcWijzig()">Wijzigen</button>');
  if (m.indienen) k.push('<button type="button" class="btn btn-sm" onclick="fcPost(\'indienen\',{})">Indienen ter controle</button>');
  ['terugsturen', 'definitief', 'crediteren', 'betaling', 'verwijderen'].forEach(function (a) { if (m[a]) k.push('<button type="button" class="btn btn-sm' + (a === 'definitief' ? '' : ' btn-outline') + '" onclick="FC.actie=\'' + a + '\';fcTeken()">' + { terugsturen: 'Terugsturen', definitief: 'Definitief maken', crediteren: 'Creditnota maken', betaling: 'Betaling registreren', verwijderen: 'Concept verwijderen' }[a] + '</button>'); });
  h += '<div class="fc-knoppen">' + k.join(' ') + '</div>' + fcActieForm();
  if (f.verzendingen && f.verzendingen.length) h += '<h3 class="wr-h3">Verstuurd</h3><ul class="wr-besl" data-testid="fc-verzendingen">' + f.verzendingen.map(function (v) { return '<li>' + wrEsc(new Date(v.op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' · ' + wrEsc(FC_VERZ[v.status] || v.status) + ' · naar ' + wrEsc(v.ontvanger) + ' · door ' + wrEsc(v.door) + '</li>'; }).join('') + '</ul>';
  if (f.betalingen.length) h += '<h3 class="wr-h3">Betalingen</h3><ul class="wr-besl">' + f.betalingen.map(function (b) { return '<li>' + wrEsc(wrDatum(b.datum)) + ' · ' + (b.soort === 'terugbetaling' ? 'Terugbetaling ' : 'Betaling ') + fcEur(b.bedrag) + (b.referentie ? ' · ' + wrEsc(b.referentie) : '') + ' · ' + wrEsc(b.door) + '</li>'; }).join('') + '</ul>';
  h += '<details class="fc-verloop"><summary>Verloop</summary><ul class="wr-besl">' + f.verloop.map(function (a) { return '<li>' + wrEsc(new Date(a.op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' · ' + wrEsc(FC_ACTIE[a.actie] || a.actie) + (a.details ? ': ' + wrEsc(a.details) : '') + ' · ' + wrEsc(a.door) + '</li>'; }).join('') + '</ul></details>';
  return h;
}
function fcActieForm() {
  var a = FC.actie, f = FC.f; if (!a) return '';
  var stop = '<button type="button" class="wr-link" onclick="FC.actie=null;fcTeken()">Annuleren</button>', vandaag = new Date().toLocaleDateString('sv-SE');
  if (a === 'definitief') return '<form class="wr-form fc-actie" onsubmit="return fcPost(\'definitief\',{},event)"><p>Na definitief maken krijgt de factuur een nummer en de datum van vandaag, en wijzigt hij niet meer. Het bedrag van ' + fcEur(f.totaal) + ' wordt als gefactureerd vastgelegd bij de honoraria.</p><label><input type="checkbox" required> Ik heb de factuur gecontroleerd</label> <button class="btn btn-sm" type="submit" data-testid="fc-definitief">Definitief maken</button> ' + stop + '</form>';
  if (a === 'versturen') { var al = fcOpTijd(f.verzendingen, 'verzonden'), onz = fcOnzekerOpen(f.verzendingen), tm = f.mag && f.mag.versturen_test;
    return '<form class="wr-form fc-actie" onsubmit="return fcVerstuur(event)"><p>' + (tm ? 'Testmodus: er gaat geen echte e-mail weg; het bericht met de pdf komt in het Testpostvak. ' : 'De pdf gaat als bijlage mee met een e-mail aan de opdrachtgever. ') + 'Controleer het adres: er wordt niets verstuurd zonder jouw bevestiging.</p>'
      + (onz.length ? '<p class="wr-melding wr-fout" data-testid="fc-onbekend">Het is niet zeker of deze ' + (f.soort === 'creditnota' ? 'creditnota' : 'factuur') + ' is aangekomen bij ' + wrEsc(onz[onz.length - 1].ontvanger) + ': de vorige verzending is niet afgerond. Controleer eerst bij de ontvanger. Verstuur je hem toch opnieuw, dan kan de ontvanger hem twee keer krijgen.</p><label><input type="checkbox" name="opnieuw" required data-testid="fc-opnieuw-onbekend"> Ja, ik heb dit gecontroleerd en wil hem opnieuw versturen</label>' : '')
      + (al.length && !onz.length ? '<p class="wr-melding wr-fout">Deze ' + (f.soort === 'creditnota' ? 'creditnota' : 'factuur') + ' is al verstuurd naar ' + wrEsc(al[al.length - 1].ontvanger) + '.</p><label><input type="checkbox" name="opnieuw" required> Ja, verstuur hem nogmaals</label>' : '')
      + '<label>E-mailadres ontvanger<input name="email" type="email" maxlength="160" required value="' + wrEsc(onz.length ? onz[onz.length - 1].ontvanger : al.length ? al[al.length - 1].ontvanger : ((f.debiteur && f.debiteur.email) || '')) + '"></label>'
      + '<label><input type="checkbox" name="bevestigd" required data-testid="fc-bevestig"> Ik wil deze ' + (f.soort === 'creditnota' ? 'creditnota' : 'factuur') + ' versturen naar het adres hierboven</label> <button class="btn btn-sm" type="submit" data-testid="fc-verstuur">' + (tm ? 'Versturen naar Testpostvak' : 'Versturen') + '</button> ' + stop + '</form>'; }
  if (a === 'verwijderen') return '<form class="wr-form fc-actie" onsubmit="return fcPost(\'verwijder\',{},event)"><p>Het concept wordt verwijderd. Er is nog geen nummer gebruikt.</p><button class="btn btn-sm btn-outline" type="submit">Verwijderen</button> ' + stop + '</form>';
  if (a === 'terugsturen') return '<form class="wr-form fc-actie" onsubmit="return fcPost(\'terugsturen\',{reden:this.reden.value},event)"><label>Wat moet er veranderen?<input name="reden" maxlength="300" required></label> <button class="btn btn-sm" type="submit">Terugsturen</button> ' + stop + '</form>';
  if (a === 'crediteren') return '<form class="wr-form fc-actie" id="fc-credit" onsubmit="return fcCrediteer(event)"><p>Kies per regel hoeveel je crediteert (exclusief btw). De creditnota krijgt een eigen nummer.</p>'
    + f.regels.filter(function (r) { return r.nog_te_crediteren > 0; }).map(function (r) { return '<label>' + wrEsc(r.omschrijving) + '<input name="c_' + wrEsc(r.id) + '" type="number" step="0.01" min="0" max="' + r.nog_te_crediteren + '" value="' + r.nog_te_crediteren + '" inputmode="decimal"></label>'; }).join('')
    + '<label>Reden<input name="reden" maxlength="300" required></label> <button class="btn btn-sm" type="submit">Creditnota maken</button> ' + stop + '</form>';
  if (a === 'betaling') return '<form class="wr-form fc-actie" onsubmit="return fcBetaling(event)"><select name="soort" aria-label="Soort"><option value="betaling">Ontvangen betaling</option>' + (f.betaald > 0 ? '<option value="terugbetaling">Terugbetaling aan opdrachtgever</option>' : '') + '</select>'
    + '<label>Bedrag incl. btw<input name="bedrag" type="number" step="0.01" min="0.01" required inputmode="decimal" value="' + (f.openstaand > 0 ? f.openstaand : '') + '"></label><label>Datum<input name="datum" type="date" required max="' + vandaag + '" value="' + vandaag + '"></label><label>Referentie<input name="referentie" maxlength="80"></label> <button class="btn btn-sm" type="submit">Vastleggen</button> ' + stop + '</form>';
  return '';
}
// Verzendingen op tijd, niet op volgorde van aanleveren. De server levert per verzending `op` (afgerond, anders aangemaakt).
// Een onzekere poging blijft open, tenzij er aantoonbaar LATER een geslaagde was: alleen eindige getallen tellen als tijd;
// gelijk, ontbrekend of iets anders telt als onzeker.
function fcTijd(v) { return Number.isFinite(v.op) && v.op > 0 ? v.op : null; }
function fcOpTijd(lijst, status) { return (lijst || []).filter(function (v) { return v.status === status; }).sort(function (a, b) { return (fcTijd(a) || 0) - (fcTijd(b) || 0); }); }
function fcOnzekerOpen(lijst) {
  var ok = fcOpTijd(lijst, 'verzonden');
  return fcOpTijd(lijst, 'onbekend').filter(function (v) { var t = fcTijd(v); return t === null || !ok.some(function (s) { return fcTijd(s) !== null && fcTijd(s) > t; }); });
}
function fcPost(actie, b, ev) {
  if (ev) ev.preventDefault(); if (FC.bezig) return false;
  var f = FC.f; b.rev = f.rev; FC.bezig = true; var tok = G.token;
  wrApi('POST', '/mna/opdrachtfactuur/' + f.id + '/' + actie, b).then(function (r) {
    FC.bezig = false; if (!wrZelfdeSessie(tok) || FC.open !== f.id) return;
    if (r.status === 200 && r.json && r.json.verwijderd) { wrMeld('ok', 'Concept verwijderd.'); fcTerug(); return; }
    if (r.status === 200 && r.json && r.json.factuur) { FC.f = r.json.factuur; FC.actie = null; FC.idem = {}; wrMeld('ok', { indienen: 'Ingediend ter controle.', terugsturen: 'Teruggestuurd naar de maker.', definitief: 'Factuur ' + (FC.f.nummer || '') + ' is definitief. Download de pdf en verstuur die zelf.', crediteer: 'Creditnota gemaakt.', betaling: 'Vastgelegd.', verstuur: (r.json.verstuurd === true ? 'Verstuurd. De verzending staat bij Verstuurd.' : (r.json.testpostvak === true ? 'Tegengehouden en in het Testpostvak gezet (testmodus, er is niets echt verstuurd).' : 'Tegengehouden (testmodus, er is niets echt verstuurd). Het Testpostvak kon het bericht niet opslaan.')) }[actie] || 'Opgeslagen.'); }
    else if (actie === 'verstuur' && r.json && /^(ONBEKEND|ONBEKEND_BEVESTIGING|AL_VERSTUURD|AL_BEZIG)$/.test(r.json.code || '')) { fcHerlaadNaVerzendfout(f.id, tok, r.json.error); return; }
    else { fcFout((r.json && r.json.error) || 'Dat lukte niet. Er is niets gewijzigd.'); return; }
    fcTeken();
  });
  return false;
}
// Na een onzekere of al gedane verzending is het scherm verouderd: opnieuw ophalen, zodat de waarschuwing en de aparte bevestiging direct in beeld staan.
function fcHerlaadNaVerzendfout(id, tok, tekst) {
  wrApi('GET', '/mna/opdrachtfactuur/' + id).then(function (r) {
    if (!wrZelfdeSessie(tok) || FC.open !== id) return;
    if (r.status === 200 && r.json && r.json.factuur) { FC.f = r.json.factuur; FC.actie = 'versturen'; fcTeken(); }
    fcFout(tekst);
  });
}
function fcVerstuur(ev) {
  ev.preventDefault(); var fm = ev.target;
  return fcPost('verstuur', { email: fm.email.value, bevestigd: !!(fm.bevestigd && fm.bevestigd.checked), opnieuw: !!(fm.opnieuw && fm.opnieuw.checked) }, ev);
}
function fcCrediteer(ev) {
  ev.preventDefault(); var form = ev.target, regels = [];
  FC.f.regels.forEach(function (r) { var e = form.elements['c_' + r.id]; if (e && fcBedrag(e.value) > 0) regels.push({ id: r.id, bedrag: fcBedrag(e.value) }); });
  return fcPost('crediteer', { regels: regels, reden: fcV(form, 'reden'), idem: fcIdem('credit') });
}
function fcBetaling(ev) { ev.preventDefault(); var form = ev.target; return fcPost('betaling', { soort: fcV(form, 'soort'), bedrag: fcBedrag(fcV(form, 'bedrag')), datum: fcV(form, 'datum'), referentie: fcV(form, 'referentie'), idem: fcIdem('betaling') }); }
function fcPdf(btn) {
  var f = FC.f, oud = btn.textContent; btn.disabled = true; btn.textContent = 'Bezig…'; var tok = G.token;
  fetchMetTimeout(WORKER + '/mna/opdrachtfactuur/' + f.id + '/pdf', { headers: { 'x-gebruiker-token': G.token }, cache: 'no-store' }, 60000).then(function (r) {
    if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || 'De pdf kon niet worden gemaakt.'); });
    var naam = ((r.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/) || [])[1] || 'Factuur.pdf';
    return r.blob().then(function (blob) {
      if (!wrZelfdeSessie(tok)) return;
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = naam; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
  }).catch(function (e) { if (wrZelfdeSessie(tok)) fcFout((e && e.message) || 'De pdf kon niet worden gemaakt.'); })
    .then(function () { btn.disabled = false; btn.textContent = oud; });
}

// ── Boekhouding: export van definitieve facturen, creditnota's en betalingen (P1-BILL-3) ──
function fcExBegin() { var j = new Date().getFullYear(); return { soort: 'facturen', van: j + '-01-01', tot: new Date().toLocaleDateString('sv-SE'), gb_omzet: '8000', gb_debiteuren: '1300', gb_btw: '1500', vb: null, fout: null, melding: null, bezig: false, dubbel: false }; }
function fcBoek() {
  var e = FC.ex = FC.ex || fcExBegin(), vb = e.vb;
  var h = '<form class="wr-form fc-form" id="fc-ex" onsubmit="return fcExVoorbeeld(event)"><h3 class="wr-h3">Export voor je boekhouding</h3>'
    + '<div class="wr-sub">Een csv-bestand met de definitieve documenten uit KVM, voor het boekhoudpakket van je kantoor. Je kiest zelf de grootboekrekeningen; er is geen koppeling met een bepaald pakket.</div>'
    + '<div class="fc-velden"><label>Wat<select name="soort" onchange="fcExWijzig(this)"><option value="facturen"' + (e.soort === 'facturen' ? ' selected' : '') + '>Facturen en creditnota\u2019s</option><option value="betalingen"' + (e.soort === 'betalingen' ? ' selected' : '') + '>Betalingen</option></select></label>'
    + '<label>Van<input name="van" type="date" required value="' + wrEsc(e.van) + '" onchange="fcExWijzig(this)"></label><label>Tot en met<input name="tot" type="date" required value="' + wrEsc(e.tot) + '" onchange="fcExWijzig(this)"></label></div>'
    + '<div class="fc-velden"><label>Grootboek omzet<input name="gb_omzet" maxlength="20" value="' + wrEsc(e.gb_omzet) + '" style="max-width:8em" onchange="fcExWijzig(this)"></label><label>Grootboek debiteuren<input name="gb_debiteuren" maxlength="20" value="' + wrEsc(e.gb_debiteuren) + '" style="max-width:8em" onchange="fcExWijzig(this)"></label><label>Grootboek btw<input name="gb_btw" maxlength="20" value="' + wrEsc(e.gb_btw) + '" style="max-width:8em" onchange="fcExWijzig(this)"></label></div>'
    + '<button class="btn btn-sm btn-outline" type="submit" data-testid="fc-ex-voorbeeld"' + (e.bezig ? ' disabled' : '') + '>Controleer de selectie</button></form>';
  if (e.fout) h += '<div class="wr-melding wr-rood-bg" data-testid="fc-ex-fout">' + wrEsc(e.fout) + '</div>';
  if (e.melding) h += '<div class="wr-melding wr-groen-bg" data-testid="fc-ex-melding">' + wrEsc(e.melding) + '</div>';
  if (vb) {
    h += '<div class="fc-blok" data-testid="fc-ex-vb"><div><strong>' + vb.aantal + (vb.soort === 'facturen' ? ' documenten' : ' betalingen') + '</strong> in deze periode</div>'
      + '<div>Totaal ' + (vb.soort === 'facturen' ? 'incl. btw ' : '') + fcEur(vb.totaal) + (vb.soort === 'facturen' ? ' · grondslag ' + fcEur(vb.grondslag) + ' · btw ' + fcEur(vb.btw) : '') + '</div></div>';
    if (vb.al_geexporteerd > 0) h += '<div class="wr-melding wr-oranje-bg" data-testid="fc-ex-dubbel">' + vb.al_geexporteerd + ' van de ' + vb.aantal + ' zijn al eerder geëxporteerd' + (vb.laatste_export ? ' (laatst op ' + wrEsc(new Date(vb.laatste_export.op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })) + (vb.laatste_export.door ? ' door ' + wrEsc(vb.laatste_export.door) : '') + ')' : '') + '. Exporteer je ze opnieuw, dan kunnen ze dubbel in je boekhouding komen.</div>';
    h += '<form class="wr-form" onsubmit="return fcExDownload(event)">' + (vb.al_geexporteerd > 0 ? '<label><input type="checkbox" name="dubbel" required data-testid="fc-ex-dubbel-ok"> Ja, exporteer ze opnieuw</label> ' : '')
      + '<button class="btn btn-sm" type="submit" data-testid="fc-ex-download"' + (!vb.aantal || e.bezig ? ' disabled' : '') + '>Csv downloaden</button></form>';
  }
  return h;
}
function fcExWijzig(el) { var e = FC.ex = FC.ex || fcExBegin(); e[el.name] = el.value; e.vb = null; e.fout = null; e.melding = null; if (el.name === 'soort') fcTeken(); }
function fcExQuery(e) { return { soort: e.soort, van: e.van, tot: e.tot, gb_omzet: e.gb_omzet, gb_debiteuren: e.gb_debiteuren, gb_btw: e.gb_btw }; }
function fcExVoorbeeld(ev) {
  ev.preventDefault(); var e = FC.ex = FC.ex || fcExBegin(); if (e.bezig) return false; var fm = ev.target;
  ['soort', 'van', 'tot', 'gb_omzet', 'gb_debiteuren', 'gb_btw'].forEach(function (k) { if (fm.elements[k]) e[k] = fm.elements[k].value; });
  e.bezig = true; e.fout = null; e.melding = null; var tok = G.token;
  wrApi('GET', '/mna/opdrachtfactuur/export/voorbeeld?' + new URLSearchParams(fcExQuery(e)).toString()).then(function (r) {
    e.bezig = false; if (!wrZelfdeSessie(tok) || FC.ex !== e) return;
    if (r.status === 200 && r.json && r.json.ok) { e.vb = r.json; if (r.json.laatste_export && r.json.grootboek) { /* eerder gekozen codes blijven staan, niets overschrijven */ } } else e.fout = (r.json && r.json.error) || 'Dat lukte niet.';
    fcTeken();
  });
  fcTeken(); return false;
}
function fcExDownload(ev) {
  ev.preventDefault(); var e = FC.ex; if (!e || !e.vb || e.bezig) return false; var tok = G.token, body = fcExQuery(e);
  if (typeof e.vb.aantal === 'number') body.verwacht_aantal = e.vb.aantal; // de export is precies wat in het voorbeeld is gecontroleerd
  if (e.vb.al_geexporteerd > 0) body.bevestigd_dubbel = !!(ev.target.elements.dubbel && ev.target.elements.dubbel.checked);
  e.bezig = true; e.fout = null; e.melding = null; fcTeken();
  fetchMetTimeout(WORKER + '/mna/opdrachtfactuur/export', { method: 'POST', headers: { 'x-gebruiker-token': G.token, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }, 60000).then(function (r) {
    if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || 'De export kon niet worden gemaakt.'); });
    var naam = ((r.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/) || [])[1] || 'export.csv';
    return r.blob().then(function (blob) {
      if (!wrZelfdeSessie(tok) || FC.ex !== e) return;
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = naam; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      e.melding = 'Export gedownload (' + naam + '). Controleer het bestand in je boekhouding.'; e.vb = null;
    });
  }).catch(function (x) { if (wrZelfdeSessie(tok) && FC.ex === e) e.fout = (x && x.message) || 'De export kon niet worden gemaakt.'; })
    .then(function () { e.bezig = false; if (wrZelfdeSessie(tok) && FC.ex === e) fcTeken(); });
  return false;
}

// ── Instellingen (eigenaar of financiële mutatierechten) ──
function fcInstelling() {
  var i = FC.data.instelling || {}, v = function (n, l, w) { return '<label>' + l + '<input name="' + n + '" value="' + wrEsc(i[n] || '') + '" maxlength="160"' + (w ? ' style="max-width:' + w + '"' : '') + '></label>'; };
  var col = FC.data.collegas || [];
  return '<form class="wr-form fc-form" id="fc-inst" onsubmit="return fcInstBewaar(event)">'
    + '<h3 class="wr-h3">Werkwijze</h3><label><input type="radio" name="werkwijze" value="A"' + (i.werkwijze !== 'B' ? ' checked' : '') + '> A. De consultant bereidt de factuur voor; de administratie controleert en maakt hem definitief</label>'
    + '<label><input type="radio" name="werkwijze" value="B"' + (i.werkwijze === 'B' ? ' checked' : '') + '> B. Bevoegde consultants maken hun eigen facturen zelf definitief</label>'
    + (col.length ? '<div class="wr-sub">Bevoegd bij werkwijze B:</div>' + col.map(function (c) { return '<label><input type="checkbox" name="bev" value="' + wrEsc(c.id) + '"' + ((i.bevoegden || []).indexOf(c.id) >= 0 ? ' checked' : '') + '> ' + wrEsc(c.naam) + '</label>'; }).join('') : '')
    + '<div class="wr-sub">De kantooreigenaar en medewerkers met financiële mutatierechten controleren, maken definitief, crediteren en registreren betalingen.</div>'
    + '<h3 class="wr-h3">Gegevens op de factuur</h3><div class="fc-velden">' + v('tenaamstelling', 'Naam onderneming') + v('adres', 'Adres') + v('postcode', 'Postcode', '8em') + v('plaats', 'Plaats') + v('land', 'Land') + v('kvk', 'KvK-nummer', '10em') + v('btw_nummer', 'Btw-nummer', '12em') + v('iban', 'IBAN', '16em') + v('email', 'E-mail') + v('telefoon', 'Telefoon', '12em') + '</div>'
    + '<label>Voettekst (bijvoorbeeld je algemene voorwaarden)<input name="voettekst" maxlength="300" value="' + wrEsc(i.voettekst || '') + '"></label>'
    + '<h3 class="wr-h3">Nummering</h3><div class="fc-velden"><label>Voorvoegsel<input name="prefix" maxlength="12" value="' + wrEsc(i.prefix || '') + '" style="max-width:8em"></label><label>Eerste nummer dit jaar<input name="start_nummer" type="number" min="1" step="1" value="' + wrEsc(i.start_nummer || '') + '" style="max-width:8em"></label></div>'
    + '<div class="wr-sub">Voorbeeld: ' + wrEsc((i.prefix || '') + new Date().getFullYear() + '-' + String(i.start_nummer || 1).padStart(4, '0')) + '. Nummers lopen per jaar door zonder gaten. Zodra er dit jaar een factuur is gemaakt, ligt het eerste nummer vast.</div>'
    + '<div class="wr-sub">Standaard betaaltermijn: ' + wrEsc(i.termijn_dagen) + ' dagen (instelling van de financiële cockpit). Per factuur aan te passen.</div>'
    + '<label><input type="checkbox" name="actief"' + (i.actief ? ' checked' : '') + '> Facturatie in gebruik nemen</label>'
    + '<button class="btn" type="submit"' + (FC.bezig ? ' disabled' : '') + '>Opslaan</button></form>';
}
function fcInstBewaar(ev) {
  ev.preventDefault(); if (FC.bezig) return false;
  var form = ev.target, b = { rev: FC.data.instelling.rev, werkwijze: (form.querySelector('input[name=werkwijze]:checked') || {}).value || 'A', actief: form.elements.actief.checked,
    bevoegden: Array.prototype.slice.call(form.querySelectorAll('input[name=bev]:checked')).map(function (x) { return x.value; }) };
  ['tenaamstelling', 'adres', 'postcode', 'plaats', 'land', 'kvk', 'btw_nummer', 'iban', 'email', 'telefoon', 'voettekst', 'prefix', 'start_nummer'].forEach(function (n) { b[n] = fcV(form, n); });
  FC.bezig = true; var tok = G.token;
  wrApi('POST', '/mna/opdrachtfactuur/instelling', b).then(function (r) {
    FC.bezig = false; if (!wrZelfdeSessie(tok)) return;
    if (r.status === 200) { wrMeld('ok', 'Factuurinstellingen opgeslagen.'); fcLaad(); } else fcFout((r.json && r.json.error) || 'Opslaan lukte niet. Er is niets gewijzigd.');
  });
  return false;
}
