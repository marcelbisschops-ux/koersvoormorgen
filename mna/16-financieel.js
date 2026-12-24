// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// MASTER #91 fase B (28 okt 2026): normalisaties, prognose en financiële kerncijfers (backend worker/46, één
// rekenbron). Paneel in fase Financieel onder de kolommenbalans. Alleen goedgekeurde normalisaties tellen mee;
// goedkeuren en de prognose zijn voorbehouden aan de begeleider. In het dealvoorstel-venster (mna/04) biedt
// finDealvoorstelHint() de genormaliseerde EBITDA en een goedgekeurde prognose aan als expliciete keuze.

var FIN = { scope: null, status: 'idle', data: null, bezig: false, melding: null, form: null, eqKeuze: {} };
var FIN_POST = [['omzet', 'Netto-omzet'], ['kostprijs', 'Kostprijs'], ['personeel', 'Personeelskosten'], ['huisvesting', 'Huisvestingskosten'], ['vervoer', 'Vervoerskosten'], ['verkoop', 'Verkoopkosten'], ['algemeen', 'Kantoor- en algemene kosten']];
var FIN_SOORT = [['incidenteel', 'Incidentele bate of last'], ['partnerbeloning', 'Afwijkende partnerbeloning'], ['vervangingskosten', 'Marktconforme vervangingskosten'], ['personeelsuitval', 'Tijdelijke personeelsuitval'],
  ['vacature', 'Vacature'], ['advieskosten', 'Eenmalige advieskosten'], ['reorganisatie', 'Reorganisatiekosten'], ['niet_operationeel', 'Niet-operationele kosten of opbrengsten'], ['overig', 'Andere aantoonbare correctie'],
  // KVM-014 (26-11-2026)
  ['managementfee', 'Managementfee'], ['familieleden', 'Beloning meewerkende familieleden'], ['huisvesting_marktconform', 'Marktconforme huisvestingskosten'], ['prive_kosten', 'Privé- of niet-zakelijke kosten'],
  ['transactiekosten', 'Transactiekosten'], ['it_implementatie', 'Eenmalige IT- of implementatiekosten'], ['subsidie', 'Niet-structurele subsidie'], ['verbonden_partijen', 'Niet-marktconforme transactie met verbonden partij'],
  ['niet_overdraagbaar', 'Niet-overdraagbare activiteit'], ['ontbrekende_kosten', 'Structureel ontbrekende kosten'], ['eigen', 'Eigen categorie']];
var FIN_STATUS = { voorstel: 'Voorstel', goedgekeurd: 'Goedgekeurd', afgewezen: 'Afgewezen', geparkeerd: 'Geparkeerd (wacht op informatie)' };
// #91 B1 (13-11-2026): equity bridge-posten (backend worker/46). Teken volgt uit de soort; alleen goedgekeurde posten tellen.
// Balansherkomst van een debt-/cash-like post (besluit Marcel 13-11): voorkomt dubbeltelling met werkkapitaal en netto schuld.
var FIN_EQ_BP = [['', 'Kies waar deze post op de balans staat'], ['buiten_balans', 'Niet in de jaarbalans (bijv. claim, achterstallig onderhoud)'], ['crediteuren', 'Crediteuren (werkkapitaal)'], ['belasting_premies', 'Belastingen en premies (werkkapitaal)'], ['schulden_kort_overig', 'Overige kortlopende schulden (werkkapitaal)'], ['voorzieningen', 'Voorzieningen'], ['vorderingen_overig', 'Overige vorderingen (werkkapitaal)'], ['debiteuren', 'Debiteuren (werkkapitaal)'], ['voorraad', 'Voorraad (werkkapitaal)'], ['onderhanden_werk', 'Onderhanden werk (werkkapitaal)'], ['financieel_va', 'Financiële vaste activa'], ['overig', 'Overig']];
var FIN_EQ = [['rentedragende_schuld', 'Rentedragende schuld (verlaagt)'], ['liquide_middelen', 'Liquide middelen (verhoogt)'], ['cash_like', 'Cash-like post (verhoogt)'], ['debt_like', 'Debt-like post (verlaagt)'], ['werkkapitaal_normaal', 'Normaal werkkapitaal'], ['werkkapitaal_actueel', 'Actueel werkkapitaal']];

function finEsc(v) { return v === null || v === undefined ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
// Review 2-12: één parser voor bedragen. Leest Nederlandse invoer (1.234,56 / 1234,56 / 47.500) én de opgeslagen
// machinenotatie (1234.56) die als waarde in een veld terugkomt; voorheen werd elke punt gewist (1234.56 → 123456).
// Leeg → null; ongeldig → NaN (de aanroeper weigert dan, nooit stil overslaan).
function finLeesBedrag(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return isFinite(v) ? v : NaN;
  var t = String(v).replace(/[\s\u00a0€]/g, '');
  if (t === '') return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) || /^-?\d+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  if (/^-?\d+\.\d+$/.test(t)) return Number(t);
  return NaN;
}
// Percentage, multiple of fte (geen duizendtallen): 5 / 5,5 / 5.5. Leeg → null; ongeldig → NaN (aanroeper weigert).
function finLeesDecimaal(v) {
  if (v === null || v === undefined) return null;
  var t = String(v).replace(/[\s\u00a0%]/g, '');
  if (t === '') return null;
  return /^-?\d+([.,]\d+)?$/.test(t) ? Number(t.replace(',', '.')) : NaN;
}
// Bedrag terug in een invoerveld: Nederlandse decimale komma, geen duizendtallen (leest zonder twijfel terug via finLeesBedrag).
function finInvoer(n) { return n === null || n === undefined || n === '' ? '' : String(n).replace('.', ','); }
function finGeld(n) { if (typeof n !== 'number' || !isFinite(n)) return ''; var r = Math.round(n); return (r < 0 ? '-€ ' : '€ ') + Math.abs(r).toLocaleString('nl-NL'); }
function finPct(n) { return typeof n === 'number' && isFinite(n) ? String(n).replace('.', ',') + '%' : ''; }
function finLabel(lijst, w) { for (var i = 0; i < lijst.length; i++) if (lijst[i][0] === w) return lijst[i][1]; return w; }
function finScope() { var f = (typeof FASES !== 'undefined' && FASES[S.fase]) || null; return JSON.stringify([S.code || '', S.rol || '', f ? f.id : '']); }
function finSync() { var k = finScope(); if (FIN.scope !== k) { FIN.scope = k; FIN.gen = (FIN.gen || 0) + 1; FIN.status = 'idle'; FIN.data = null; FIN.bezig = false; FIN.melding = null; FIN.form = null; FIN.eqForm = null; FIN.wsForm = null; FIN.aiOpen = false; FIN.aiKeuze = {}; FIN.aiResultaat = null; FIN.eqKeuze = {}; } }
function finHeaders() { var h = { 'Content-Type': 'application/json' }; if (isTussen()) h['x-tussen-key'] = S._bgKey || ''; return h; }
// Scopebewaking voor opslaanverzoeken (Codex R-ACC017B P1, 03-12-2026): dossier, sessie en een volgnummer worden vóór het
// verzoek vastgelegd. Een antwoord dat terugkomt nadat de gebruiker naar een ander dossier, een andere fase/rol of een andere
// sessie is gegaan, of nadat een nieuwer verzoek is gestart, wordt genegeerd: geen gegevens, melding of herlaadactie in de nieuwe context.
function finVerzoek(o) { o.gen = (o.gen || 0) + 1; return { k: finScope(), s: S._bgKey || '', g: o.gen }; }
function finActueel(o, t) { return o.gen === t.g && o.scope === t.k && finScope() === t.k && (S._bgKey || '') === t.s; }
// Verouderd antwoord: alleen de bezig-vlag van dít verzoek vrijgeven, en alleen als er geen nieuwer verzoek loopt en de scope gelijk is.
function finVerworpen(o, t) { if (o.gen === t.g && o.scope === t.k && finScope() === t.k) { o.bezig = false; finHerteken(); } }
// Getypte maar nog niet opgeslagen invoer in de werkkapitaal- en transactievormtabellen blijft bij opnieuw tekenen staan
// (knoppentest 16-12-2026: één ongeldig bedrag, of opslaan van een ander onderdeel, wiste alle overige invoer). Alleen velden die
// de gebruiker heeft gewijzigd; `vers` noemt de onderdelen waarvan de servergegevens leidend zijn (zojuist opgeslagen of conflict).
function finInvoerDeel(e) {
  if (e.closest && e.closest('#fin-wk-tabel')) return FIN_WK.getekend === finScope() ? 'maanden' : '';
  if (e.closest && e.closest('#fin-tv-tabel')) return FIN_TV.getekend === finScope() ? 'tv' : '';
  if (!/^fin-wk-/.test(e.id || '') || FIN_WK.getekend !== finScope()) return '';
  return /^fin-wk-(st|w)-/.test(e.id) ? 'ohw' : /^fin-wk-(methode|handmatig|motivering)$/.test(e.id) ? 'target' : e.id === 'fin-wk-plak' ? 'plak' : 'rest';
}
function finInvoerSleutel(e) {
  if (e.id) return '#' + e.id;
  var tr = e.closest('tr'); return (tr.getAttribute('data-maand') || tr.getAttribute('data-post')) + '|' + (e.getAttribute('data-post') || e.getAttribute('data-v'));
}
function finInvoerVelden() {
  return typeof document !== 'undefined' && document.querySelectorAll ? Array.prototype.slice.call(document.querySelectorAll('#fin-wk-tabel input, #fin-tv-tabel input, input[id^="fin-wk-"], select[id^="fin-wk-"], textarea[id^="fin-wk-"]') || []) : [];
}
function finInvoerOnthoud(vers) {
  var uit = {};
  finInvoerVelden().forEach(function (e) {
    var deel = finInvoerDeel(e); if (!deel || (vers || []).indexOf(deel) >= 0) return;
    if (e.type === 'checkbox') { if (e.checked !== e.defaultChecked) uit[finInvoerSleutel(e)] = e.checked; return; }
    var oud = e.defaultValue;
    if (e.tagName === 'SELECT') { oud = e.options.length ? e.options[0].value : ''; for (var i = 0; i < e.options.length; i++) if (e.options[i].defaultSelected) oud = e.options[i].value; }
    if (e.value !== oud) uit[finInvoerSleutel(e)] = e.value;
  });
  return uit;
}
function finInvoerHerstel(b) {
  if (!Object.keys(b).length) return;
  finInvoerVelden().forEach(function (e) { var k = finInvoerSleutel(e); if (!finInvoerDeel(e) || !Object.prototype.hasOwnProperty.call(b, k)) return; if (e.type === 'checkbox') e.checked = b[k]; else e.value = b[k]; });
}
function finHerteken(vers) {
  var invoer = finInvoerOnthoud(vers);
  var f = (typeof FASES !== 'undefined' && FASES[S.fase]) || null, bewaard = [];
  if (f && f.dataFields) f.dataFields.forEach(function (df) { var el = ge('df_' + df.id); if (el && typeof el.value === 'string') bewaard.push([df.id, veldInvoer(el)]); });
  renderApp();
  bewaard.forEach(function (b) { var el = ge('df_' + b[0]); if (el && el.value !== b[1]) el.value = b[1]; });
  finInvoerHerstel(invoer);
}
function finAntw(p) { return p.then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }, function () { return { s: r.status, d: null }; }); }, function () { return { s: 0, d: null }; }); }
function finHaal() { return finAntw(fetchMetTimeout(WORKER + '/mna/financieel?code=' + encodeURIComponent(S.code), { method: 'GET', headers: finHeaders() }, 30000)); }
function finLaad() {
  finSync();
  if (!S.code || !isTussen() || FIN.status === 'laden') return; // KVM-037: alleen de adviseur
  var scope = FIN.scope; FIN.status = 'laden';
  finHaal().then(function (x) {
    if (FIN.scope !== scope) return;
    if (x.s === 200 && x.d && x.d.ok === true && Array.isArray(x.d.jaren)) { FIN.status = 'ok'; FIN.data = x.d; finCentraalVervallen(); } else { FIN.status = 'fout'; FIN.data = null; }
    finHerteken();
  });
}
function finPost(pad, body, ok) {
  if (FIN.bezig) return;
  finSync(); FIN.bezig = true; FIN.melding = null; finHerteken();
  body.code = S.code;
  var t = finVerzoek(FIN);
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/' + pad, { method: 'POST', headers: finHeaders(), body: JSON.stringify(body) }, 30000)).then(function (x) {
    if (!finActueel(FIN, t)) return finVerworpen(FIN, t);
    FIN.bezig = false;
    if (x.s === 200 && x.d && x.d.ok === true && Array.isArray(x.d.jaren)) { finCentraalVervallen(); FIN.data = x.d; FIN.form = null; FIN.eqForm = null; FIN.wsForm = null; FIN.melding = { soort: 'ok', tekst: ok + (typeof x.d.nieuw === 'number' ? ' (' + x.d.nieuw + ' nieuw)' : '') }; }
    else {
      FIN.melding = { soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets gewijzigd.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) };
      if (x.s === 409) { FIN.status = 'idle'; setTimeout(finLaad, 0); }
    }
    finHerteken();
  });
}
function finNm(id) { return ((FIN.data && FIN.data.normalisaties) || []).filter(function (x) { return x.id === id; })[0]; }

// ── Acties ──────────────────────────────────────────────────────────────────────────────
window.finVoorstellen = function () { finPost('voorstellen', {}, 'KVM-voorstellen opgehaald'); };
window.finOpenForm = function () { var j = FIN.data && FIN.data.jaren.length ? FIN.data.jaren[FIN.data.jaren.length - 1].jaar : new Date().getFullYear() - 1; FIN.form = { jaar: j, post: 'algemeen', soort: 'incidenteel', karakter: 'incidenteel', zekerheid: 'midden' }; finHerteken(); };
window.finZet = function (k, v) { if (FIN.form) FIN.form[k] = v; };
window.finBewaarNieuw = function () {
  var f = FIN.form; if (!f) return;
  var bedrag = finLeesBedrag(f.bedrag), obg = finLeesBedrag(f.oorspronkelijk_bedrag);
  if (bedrag === null || isNaN(bedrag) || isNaN(obg)) { FIN.melding = { soort: 'fout', tekst: 'Vul een geldig bedrag in (bijvoorbeeld 12.500 of 1234,56). Er is niets opgeslagen.' }; finHerteken(); return; }
  var body = { jaar: Number(f.jaar), post: f.post, soort: f.soort, bedrag: bedrag, omschrijving: f.omschrijving || '', bron: f.bron || '', karakter: f.karakter, zekerheid: f.zekerheid, motivering: f.motivering || '', risico: f.risico || '',
    grootboekrekening: f.grootboekrekening || '', oorspronkelijk_bedrag: obg, berekeningswijze: f.berekeningswijze || '', soort_label: f.soort === 'eigen' ? (f.soort_label || '') : '' };
  // KVM-014: hetzelfde formulier wijzigt een bestaande normalisatie; die wordt daarna weer een voorstel (opnieuw goedkeuren).
  if (f.id) { body.id = f.id; body.rev = f.rev; finPost('normalisatie/wijzig', body, 'Normalisatie gewijzigd; opnieuw goedkeuren is nodig.'); }
  else finPost('normalisatie', body, 'Normalisatie als voorstel vastgelegd.');
};
window.finBeoordeel = function (el) {
  var id = el.getAttribute('data-id'), n = finNm(id); if (!n) return;
  var st = ge('fin-st-' + id), mo = ge('fin-mo-' + id), be = ge('fin-be-' + id);
  var oi = ge('fin-oi-' + id), ao = ge('fin-ao-' + id);
  finPost('normalisatie/beoordeel', { id: id, rev: n.rev, status: st ? st.value : '', motivering: mo ? mo.value : undefined, beoordeling: be ? be.value : '',
    ontbrekende_info: oi ? oi.value : undefined, aanvullende_onderbouwing: ao ? ao.value : '' }, 'Beoordeling vastgelegd.');
};
window.finWijzig = function (el) {
  var n = finNm(el.getAttribute('data-id')); if (!n) return;
  FIN.form = { id: n.id, rev: n.rev, jaar: n.jaar, post: n.post, soort: n.soort, karakter: n.karakter, zekerheid: n.zekerheid, bedrag: String(n.bedrag).replace('.', ','), omschrijving: n.omschrijving, bron: n.bron,
    motivering: n.motivering, risico: n.risico, grootboekrekening: n.grootboekrekening, oorspronkelijk_bedrag: n.oorspronkelijk_bedrag == null ? '' : String(n.oorspronkelijk_bedrag).replace('.', ','), berekeningswijze: n.berekeningswijze, soort_label: n.soort_label };
  finHerteken();
};
window.finVerwijder = function (el) { var id = el.getAttribute('data-id'), n = finNm(id); if (n && confirm('Deze normalisatie verwijderen?')) finPost('normalisatie/verwijder', { id: id, rev: n.rev }, 'Normalisatie verwijderd.'); };
window.finEqVoorstellen = function () { finPost('equityvoorstellen', {}, 'Voorstellen uit de kolommenbalans opgehaald'); };
window.finEqOpenForm = function () { FIN.eqForm = { soort: 'debt_like' }; finHerteken(); };
window.finEqZet = function (k, v) { if (FIN.eqForm) FIN.eqForm[k] = v; };
function finEqPost(id) { return ((FIN.data && FIN.data.equity_posten) || []).filter(function (x) { return x.id === id; })[0]; }
window.finEqBewaar = function () {
  var f = FIN.eqForm; if (!f) return;
  var bedrag = finLeesBedrag(f.bedrag);
  if (bedrag === null || isNaN(bedrag)) { FIN.melding = { soort: 'fout', tekst: 'Vul een geldig bedrag in (bijvoorbeeld 12.500 of 1234,56). Er is niets opgeslagen.' }; finHerteken(); return; }
  finPost('equitypost', { soort: f.soort, bedrag: bedrag, omschrijving: f.omschrijving || '', bron: f.bron || '', peildatum: f.peildatum || null, motivering: f.motivering || '', balanspost: f.balanspost || '' }, 'Post als voorstel vastgelegd.');
};
// EQ-HERTEKEN-1210 (R-UX-0412-L): een gemaakte keuze/motivering/beoordeling per post overleeft elke herteken-ronde. Bewaard per
// post en revisie; een nieuwe revisie (eigen vastlegging of wijziging door een ander) laat het concept vervallen. Wissel van
// dossier/fase/sessie wist alles (finSync).
window.finEqKies = function (el) {
  var id = el.getAttribute('data-id'), k = el.getAttribute('data-k'), n = finEqPost(id); if (!n || ['status', 'motivering', 'beoordeling'].indexOf(k) < 0) return;
  var c = FIN.eqKeuze[id]; if (!c || c.rev !== n.rev) c = FIN.eqKeuze[id] = { rev: n.rev };
  c[k] = el.value;
};
function finEqKeuze(n) { var c = FIN.eqKeuze && FIN.eqKeuze[n.id]; if (c && c.rev !== n.rev) { delete FIN.eqKeuze[n.id]; c = null; } return c || {}; }
window.finEqBeoordeel = function (el) {
  var id = el.getAttribute('data-id'), n = finEqPost(id); if (!n) return;
  var st = ge('fin-eq-st-' + id), mo = ge('fin-eq-mo-' + id), be = ge('fin-eq-be-' + id);
  finPost('equitypost/beoordeel', { id: id, rev: n.rev, status: st ? st.value : '', motivering: mo ? mo.value : undefined, beoordeling: be ? be.value : '' }, 'Beoordeling vastgelegd.');
};
window.finEqVerwijder = function (el) { var id = el.getAttribute('data-id'), n = finEqPost(id); if (n && confirm('Deze post verwijderen?')) finPost('equitypost/verwijder', { id: id, rev: n.rev }, 'Post verwijderd.'); };
// ── #91 B5 (13-11/18-11-2026): centrale goedgekeurde waarderingsset (alleen begeleider; backend worker/46) ──
window.finWsOpen = function () {
  var w = FIN.data && FIN.data.waarderingsset, j = FIN.data && FIN.data.jaren.length ? FIN.data.jaren[FIN.data.jaren.length - 1].jaar : null;
  FIN.wsForm = w ? { grondslag: w.grondslag, grondslag_jaar: w.grondslag_jaar || j, grondslag_bedrag: w.grondslag_bedrag || '', grondslag_reden: w.grondslag_reden, multiple_laag: w.multiple_laag, multiple_hoog: w.multiple_hoog, multiple_onderbouwing: w.multiple_onderbouwing, transactiekosten_pct: w.transactiekosten_pct, scenario: w.scenario, peildatum: w.peildatum }
    : { grondslag: j ? 'genormaliseerde_ebitda' : 'handmatig', grondslag_jaar: j, transactiekosten_pct: 2, scenario: 'Basisscenario', peildatum: new Date().toISOString().slice(0, 10) };
  finHerteken();
};
window.finWsZet = function (k, v) { if (FIN.wsForm) FIN.wsForm[k] = v; };
window.finWsBewaar = function () {
  var f = FIN.wsForm; if (!f) return;
  var getal = finLeesBedrag;
  if (f.grondslag === 'handmatig' && (finLeesBedrag(f.grondslag_bedrag) === null || isNaN(finLeesBedrag(f.grondslag_bedrag)))) { FIN.melding = { soort: 'fout', tekst: 'Vul een geldig grondslagbedrag in. Er is niets opgeslagen.' }; finHerteken(); return; }
  var dec = finLeesDecimaal;
  // Herreview 2-12: leeg of ongeldig werd stil 0; nu weigeren met melding (0 mag expliciet worden ingevuld).
  var leeg = [['multiple_laag', 'lage multiple'], ['multiple_hoog', 'hoge multiple'], ['transactiekosten_pct', 'transactiekosten (%)']].filter(function (x) { var v = dec(f[x[0]]); return v === null || isNaN(v); });
  if (leeg.length) { FIN.melding = { soort: 'fout', tekst: 'Vul een geldig getal in bij: ' + leeg.map(function (x) { return x[1]; }).join(', ') + ' (0 is toegestaan). Er is niets opgeslagen.' }; finHerteken(); return; }
  var w = FIN.data.waarderingsset, rev = w && w.status === 'concept' ? w.rev : 0;
  finPost('waardering', { rev: rev, grondslag: f.grondslag, grondslag_jaar: Number(f.grondslag_jaar), grondslag_bedrag: f.grondslag === 'handmatig' ? getal(f.grondslag_bedrag) : undefined, grondslag_reden: f.grondslag_reden || '',
    multiple_laag: dec(f.multiple_laag), multiple_hoog: dec(f.multiple_hoog), multiple_onderbouwing: f.multiple_onderbouwing || '', transactiekosten_pct: dec(f.transactiekosten_pct), scenario: f.scenario || '', peildatum: f.peildatum || '' }, 'Waarderingsset als concept opgeslagen.');
};
window.finWsKeurGoed = function () {
  var w = FIN.data.waarderingsset, mo = ge('fin-ws-mo'); if (!w) return;
  finPost('waardering/goedkeuren', { rev: w.rev, motivering: mo ? mo.value : '' }, 'Waarderingsset goedgekeurd; de indicatieve waardering op het dashboard volgt deze set.');
};
window.finBewaarPrognose = function () {
  var a = [], fte = {}, fout = false, fteFout = [];
  for (var i = 0; i < 2; i++) {
    var aan = ge('fin-p' + i + '-aan');
    if (!aan || !aan.checked) continue;
    var g = function (k) { var el = ge('fin-p' + i + '-' + k), v = el ? finLeesDecimaal(el.value) : null; if (v === null || isNaN(v)) fout = true; return v; };
    a.push({ omzet_groei_pct: g('omzet'), personeel_groei_pct: g('personeel'), overige_kosten_groei_pct: g('overig'), toelichting: (ge('fin-p' + i + '-toel') || {}).value || '' });
  }
  document.querySelectorAll('[data-fte-jaar]').forEach(function (el) { var v = finLeesDecimaal(el.value); if (v !== null && isNaN(v)) fteFout.push(el.getAttribute('data-fte-jaar')); else if (v !== null) fte[el.getAttribute('data-fte-jaar')] = v; });
  if (fout || fteFout.length) { FIN.melding = { soort: 'fout', tekst: (fout ? 'Vul bij elk prognosejaar alle groeipercentages in (0 is toegestaan). ' : '') + (fteFout.length ? 'Ongeldig fte bij ' + fteFout.join(', ') + '. ' : '') + 'Er is niets opgeslagen.' }; finHerteken(); return; }
  finPost('prognose', { aannames: a, fte: fte, rev: FIN.data.prognose.rev }, 'Prognose-aannames opgeslagen (concept).');
};
window.finKeurPrognoseGoed = function () { finPost('prognose/goedkeuren', { rev: FIN.data.prognose.rev }, 'Prognose goedgekeurd.'); };

// ── Weergave ────────────────────────────────────────────────────────────────────────────
function finAansluitingHtml(d) {
  if (!d.jaren.length) return '<div style="font-size:12px;color:var(--muted)">Nog geen gereed boekjaar uit de kolommenbalans; de aansluiting verschijnt zodra een jaar gereed is.</div>';
  var kop = '<tr><th style="text-align:left;padding:3px 6px"></th>' + d.jaren.map(function (j) { return '<th style="text-align:right;padding:3px 6px">' + finEsc(j.jaar) + '</th>'; }).join('')
    + (d.prognose.jaren || []).map(function (p) { return '<th style="text-align:right;padding:3px 6px;color:var(--muted)">' + finEsc(p.jaar) + ' (prognose' + (d.prognose.status === 'goedgekeurd' ? '' : ', concept') + ')</th>'; }).join('') + '</tr>';
  var rij = function (label, f, vet) {
    return '<tr' + (vet ? ' style="font-weight:600;border-top:1px solid var(--border)"' : '') + '><td style="padding:3px 6px">' + label + '</td>' + d.jaren.map(function (j) { return '<td style="text-align:right;padding:3px 6px">' + f(j, false) + '</td>'; }).join('')
      + (d.prognose.jaren || []).map(function (p) { return '<td style="text-align:right;padding:3px 6px;color:var(--muted)">' + f(p, true) + '</td>'; }).join('') + '</tr>';
  };
  return '<div style="overflow-x:auto"><table style="border-collapse:collapse;font-size:12px;width:100%">' + kop
    + rij('Netto-omzet', function (j, p) { return finGeld(p ? j.exploitatie.omzet : j.genormaliseerd.omzet); })
    + rij('Gerapporteerde EBITDA', function (j, p) { return p ? '' : finGeld(j.gerapporteerd.ebitda); })
    + rij('Goedgekeurde normalisaties', function (j, p) { return p ? '' : finGeld(j.normalisatie_totaal); })
    + rij('Genormaliseerde EBITDA', function (j, p) { return finGeld(p ? j.exploitatie.ebitda : j.genormaliseerd.ebitda); }, true)
    + rij('Brutomarge', function (j) { return finPct(j.kpi.brutomarge_pct); })
    + rij('EBITDA-marge', function (j) { return finPct(j.kpi.ebitda_marge_pct); })
    + rij('Omzetgroei', function (j, p) { return p ? '' : finPct(j.kpi.omzetgroei_pct); })
    + rij('Omzet per fte', function (j) { return finGeld(j.kpi.omzet_per_fte); })
    + rij('EBITDA per fte', function (j) { return finGeld(j.kpi.ebitda_per_fte); })
    + '</table></div>';
}
function finNmHtml(n) {
  var bg = isTussen(), dis = FIN.bezig ? ' disabled' : '';
  var h = '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.5rem .7rem;margin:.35rem 0;font-size:12px;color:var(--sub)">'
    + '<div><strong>' + finEsc(n.jaar) + ' · ' + finEsc(n.omschrijving) + '</strong> · ' + finGeld(n.bedrag) + ' · ' + finEsc(finLabel(FIN_POST, n.post)) + ' · <em>' + finEsc(FIN_STATUS[n.status] || n.status) + '</em></div>'
    + '<div style="color:var(--muted)">' + finEsc(n.soort === 'eigen' && n.soort_label ? n.soort_label : finLabel(FIN_SOORT, n.soort)) + ' · ' + finEsc(n.karakter) + ' · zekerheid ' + finEsc(n.zekerheid) + ' · herkomst ' + finEsc(n.herkomst === 'kvm' ? 'KVM-voorstel' : n.herkomst === 'ai' ? 'AI-voorstel uit document' : n.herkomst) + '</div>'
    + '<div>Bron: ' + finEsc(n.bron) + (n.grootboekrekening ? ' · grootboekrekening ' + finEsc(n.grootboekrekening) : '') + (n.oorspronkelijk_bedrag != null ? ' · oorspronkelijk bedrag ' + finGeld(n.oorspronkelijk_bedrag) : '') + ' · versie ' + finEsc(n.versie || 1) + '</div>'
    + (n.berekeningswijze ? '<div>Berekeningswijze: ' + finEsc(n.berekeningswijze) + '</div>' : '')
    + (n.ontbrekende_info ? '<div style="color:var(--gold-dark)"><strong>Informatieverzoek:</strong> ' + finEsc(n.ontbrekende_info) + '</div>' : '')
    + ((n.signalen || []).length ? '<div style="color:var(--red)">' + n.signalen.map(function (x) { return '&#9888; ' + finEsc(x.tekst); }).join('<br>') + '</div>' : '')
    + (n.herhaling_onderbouwing ? '<div>Aanvullende onderbouwing: ' + finEsc(n.herhaling_onderbouwing) + '</div>' : '')
    + (n.motivering ? '<div>Motivering: ' + finEsc(n.motivering) + '</div>' : '') + (n.risico ? '<div>Risico: ' + finEsc(n.risico) + '</div>' : '')
    + (n.kvm_advies ? '<div style="color:var(--muted)">Advies KVM: ' + finEsc(n.kvm_advies) + '</div>' : '') + (n.beoordeling ? '<div>Beoordeling: ' + finEsc(n.beoordeling) + '</div>' : '');
  if (bg) {
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.4rem"><select id="fin-st-' + finEsc(n.id) + '"' + dis + '>' + ['voorstel', 'goedgekeurd', 'afgewezen', 'geparkeerd'].map(function (s) { return '<option value="' + s + '"' + (n.status === s ? ' selected' : '') + '>' + FIN_STATUS[s] + '</option>'; }).join('') + '</select>'
      + '<input id="fin-mo-' + finEsc(n.id) + '" maxlength="2000" placeholder="" aria-label="Motivering (verplicht bij goedkeuren)" value="' + finEsc(n.motivering) + '" style="flex:1;min-width:160px;font-size:12px"' + dis + '>'
      + '<input id="fin-be-' + finEsc(n.id) + '" maxlength="1000" aria-label="Beoordeling (verplicht bij afwijzen)" value="' + finEsc(n.beoordeling) + '" style="flex:1;min-width:160px;font-size:12px"' + dis + '>'
      + '<input id="fin-oi-' + finEsc(n.id) + '" maxlength="1000" aria-label="Ontbrekende informatie (verplicht bij parkeren)" value="' + finEsc(n.ontbrekende_info) + '" style="flex:1;min-width:160px;font-size:12px"' + dis + '>'
      + ((n.signalen || []).length ? '<input id="fin-ao-' + finEsc(n.id) + '" maxlength="1000" aria-label="Aanvullende onderbouwing (verplicht bij goedkeuren met signaal)" value="" style="flex:1;min-width:160px;font-size:12px"' + dis + '>' : '')
      + '<button class="btn btn-sm" style="font-size:11px" data-id="' + finEsc(n.id) + '" onclick="finBeoordeel(this)"' + dis + '>Vastleggen</button>'
      + '<button class="btn-ghost btn-sm" style="font-size:11px" data-id="' + finEsc(n.id) + '" onclick="finWijzig(this)"' + dis + '>Wijzigen</button>'
      + '<button class="btn-ghost btn-sm" style="font-size:11px" data-id="' + finEsc(n.id) + '" onclick="finVerwijder(this)"' + dis + '>Verwijderen</button></div>';
  }
  return h + '</div>';
}
function finFormHtml() {
  var f = FIN.form, dis = FIN.bezig ? ' disabled' : '', st = 'font-size:12px;width:100%';
  var sel = function (k, lijst) { return '<select style="' + st + '" onchange="finZet(\'' + k + '\',this.value)"' + dis + '>' + lijst.map(function (o) { return '<option value="' + o[0] + '"' + (f[k] === o[0] ? ' selected' : '') + '>' + finEsc(o[1]) + '</option>'; }).join('') + '</select>'; };
  var inp = function (k, label, max) { return '<label style="font-size:11px;display:block;margin-top:.3rem">' + label + '<input maxlength="' + max + '" style="' + st + '" value="' + finEsc(f[k] || '') + '" oninput="finZet(\'' + k + '\',this.value)"' + dis + '></label>'; };
  var jaren = (FIN.data.jaren || []).map(function (j) { return [String(j.jaar), String(j.jaar)]; });
  if (!jaren.length) jaren = [[String(f.jaar), String(f.jaar)]];
  return '<div style="border:1px dashed var(--border2);border-radius:var(--r);padding:.6rem;margin-top:.5rem">'
    + '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:6px">'
    + '<label style="font-size:11px">Boekjaar' + sel('jaar', jaren) + '</label><label style="font-size:11px">EBITDA-post' + sel('post', FIN_POST) + '</label><label style="font-size:11px">Soort' + sel('soort', FIN_SOORT) + '</label>'
    + '<label style="font-size:11px">Karakter' + sel('karakter', [['incidenteel', 'Incidenteel'], ['structureel', 'Structureel']]) + '</label><label style="font-size:11px">Zekerheid' + sel('zekerheid', [['hoog', 'Hoog'], ['midden', 'Midden'], ['laag', 'Laag']]) + '</label></div>'
    + inp('bedrag', 'Effect op de EBITDA in euro (positief verhoogt, negatief verlaagt)', 20) + inp('omschrijving', 'Omschrijving', 160) + inp('bron', 'Financiële bron (rekening, document of toelichting)', 300)
    + inp('soort_label', 'Naam eigen categorie (alleen bij soort Eigen categorie)', 60) + inp('grootboekrekening', 'Grootboekrekening', 40) + inp('oorspronkelijk_bedrag', 'Oorspronkelijk bedrag in euro', 20)
    + inp('berekeningswijze', 'Berekeningswijze', 1000) + inp('motivering', 'Motivering', 2000) + inp('risico', 'Risico en onzekerheid', 1000)
    + '<div style="margin-top:.4rem"><button class="btn btn-sm" style="font-size:11px" onclick="finBewaarNieuw()"' + dis + '>' + (f.id ? 'Wijziging vastleggen (daarna opnieuw goedkeuren)' : 'Als voorstel vastleggen') + '</button></div></div>';
}
function finPrognoseHtml(d) {
  if (!isTussen()) return d.prognose.status === 'goedgekeurd' ? '<div style="font-size:12px;color:var(--muted);margin-top:.4rem">De adviseur heeft een prognose als scenario goedgekeurd.</div>' : '';
  if (!d.jaren.length) return '';
  var dis = FIN.bezig ? ' disabled' : '', basis = d.jaren[d.jaren.length - 1].jaar;
  var a = d.prognose.aannames || [], fte = d.prognose.fte || {};
  var h = '<div style="font-size:12px;font-weight:600;margin-top:.8rem">Prognose (maximaal twee jaren, scenario vanaf ' + finEsc(basis) + ')</div>'
    + '<div style="font-size:11px;color:var(--muted)">Status: ' + finEsc(d.prognose.status === 'goedgekeurd' ? 'goedgekeurd' + (d.prognose.goedgekeurd_door ? ' door ' + d.prognose.goedgekeurd_door : '') : (d.prognose.status === 'concept' ? 'concept (nog niet in het memorandum)' : 'geen')) + '. Elke wijziging zet de prognose terug naar concept.</div>';
  for (var i = 0; i < 2; i++) {
    var x = a[i] || {}, v = function (k) { return x[k] != null ? String(x[k]).replace('.', ',') : ''; };
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12px;margin-top:.3rem"><label><input type="checkbox" id="fin-p' + i + '-aan"' + (a[i] ? ' checked' : '') + dis + '> ' + (basis + i + 1) + '</label>'
      + '<label>omzetgroei % <input id="fin-p' + i + '-omzet" value="' + finEsc(v('omzet_groei_pct')) + '" style="width:60px"' + dis + '></label>'
      + '<label>personeel % <input id="fin-p' + i + '-personeel" value="' + finEsc(v('personeel_groei_pct')) + '" style="width:60px"' + dis + '></label>'
      + '<label>overige kosten % <input id="fin-p' + i + '-overig" value="' + finEsc(v('overige_kosten_groei_pct')) + '" style="width:60px"' + dis + '></label>'
      + '<input id="fin-p' + i + '-toel" maxlength="1000" aria-label="Toelichting op de aannames" value="' + finEsc(x.toelichting || '') + '" style="flex:1;min-width:160px"' + dis + '></div>';
  }
  var fteJaren = d.jaren.map(function (j) { return j.jaar; }).concat([basis + 1, basis + 2]);
  h += '<div style="font-size:12px;margin-top:.4rem">Fte per jaar (voor omzet en EBITDA per fte; leeg laten als onbekend): ' + fteJaren.map(function (y) { return '<label style="margin-right:6px">' + y + ' <input data-fte-jaar="' + y + '" value="' + finEsc(fte[y] != null ? String(fte[y]).replace('.', ',') : '') + '" style="width:50px"' + dis + '></label>'; }).join('') + '</div>'
    + '<div style="margin-top:.4rem;display:flex;gap:6px"><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finBewaarPrognose()"' + dis + '>Aannames opslaan</button>'
    + (d.prognose.status === 'concept' ? '<button class="btn btn-sm" style="font-size:11px" onclick="finKeurPrognoseGoed()"' + dis + '>Prognose goedkeuren</button>' : '') + '</div>';
  return h;
}
// #91 B4 (13-11-2026): aansluiting tussen de historische omzet uit de jaarrekening (#73, velden omzet1/2/3 met boekjaar uit
// de herkomst) en de gerapporteerde omzet uit de kolommenbalans van hetzelfde boekjaar. Alleen vergelijken bij een bekend
// boekjaar; een verschil groter dan € 1.000 of 0,5% wordt gemeld, nooit stil gekozen (werkregel 6).
function finHistorieAansluiting(d) {
  var bron = S._groepData || S.data || {}, uit = [];
  ['omzet1', 'omzet2', 'omzet3'].forEach(function (slot) {
    var key = 'financieel_' + slot, ruw = bron[key];
    if (!ruw || !String(ruw).trim()) return;
    var waarde = parseGeld(ruw);
    if (!isFinite(waarde)) return;
    var jaar = (S._docJaar && S._docJaar[key]) || (S._opySlotJaar && S._opySlotJaar[slot]) || null;
    var kb = jaar ? (d.jaren || []).filter(function (j) { return String(j.jaar) === String(jaar); })[0] : null;
    if (!jaar) { uit.push({ slot: slot, jaar: null, jaarrekening: waarde, kolommenbalans: null, status: 'jaar_onbekend' }); return; }
    if (!kb) { uit.push({ slot: slot, jaar: String(jaar), jaarrekening: waarde, kolommenbalans: null, status: 'geen_kolommenbalans' }); return; }
    var kbRuw = kb.gerapporteerd ? kb.gerapporteerd.omzet : null;
    // Codex-review 13-11 (P2): een ontbrekende of niet-getalsmatige kolommenbalansomzet is geen aansluiting en geen nul.
    if (kbRuw === null || kbRuw === undefined || kbRuw === '' || !isFinite(Number(kbRuw))) { uit.push({ slot: slot, jaar: String(jaar), jaarrekening: waarde, kolommenbalans: null, status: 'kolommenbalans_onvolledig' }); return; }
    var kbOmzet = Number(kbRuw), verschil = waarde - kbOmzet;
    var drempel = Math.max(1000, Math.abs(kbOmzet) * 0.005);
    uit.push({ slot: slot, jaar: String(jaar), jaarrekening: waarde, kolommenbalans: kbOmzet, verschil: verschil, status: Math.abs(verschil) > drempel ? 'verschil' : 'sluit_aan' });
  });
  return uit;
}
function finHistorieAansluitingHtml(d) {
  var r = finHistorieAansluiting(d);
  if (!r.length) return '';
  var st = { sluit_aan: 'sluit aan', verschil: 'verschil: controleer welke bron juist is', jaar_onbekend: 'boekjaar onbekend, niet te vergelijken', geen_kolommenbalans: 'geen kolommenbalans voor dit jaar', kolommenbalans_onvolledig: 'omzet ontbreekt in de kolommenbalans, niet te vergelijken' };
  return '<div style="font-size:12px;font-weight:600;margin-top:.8rem">Aansluiting omzet jaarrekening en kolommenbalans</div>'
    + '<table style="border-collapse:collapse;font-size:12px;margin-top:.3rem"><tr><th style="text-align:left;padding:3px 6px">Boekjaar</th><th style="text-align:right;padding:3px 6px">Jaarrekening</th><th style="text-align:right;padding:3px 6px">Kolommenbalans</th><th style="text-align:left;padding:3px 6px"></th></tr>'
    + r.map(function (x) { return '<tr><td style="padding:3px 6px">' + finEsc(x.jaar || '?') + '</td><td style="text-align:right;padding:3px 6px">' + finGeld(x.jaarrekening) + '</td><td style="text-align:right;padding:3px 6px">' + (x.kolommenbalans === null ? '–' : finGeld(x.kolommenbalans)) + '</td><td style="padding:3px 6px' + (x.status === 'verschil' || x.status === 'kolommenbalans_onvolledig' ? ';color:var(--red)' : '') + '" data-aansluiting="' + x.status + '">' + st[x.status] + (x.status === 'verschil' ? ' (' + finGeld(x.verschil) + ')' : '') + '</td></tr>'; }).join('') + '</table>';
}
function finEqPostHtml(n) {
  var bg = isTussen(), dis = FIN.bezig ? ' disabled' : '';
  var h = '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.5rem .7rem;margin:.35rem 0;font-size:12px;color:var(--sub)">'
    + '<div><strong>' + finEsc(n.omschrijving) + '</strong> · ' + finGeld(n.bedrag) + ' · ' + finEsc(finLabel(FIN_EQ, n.soort)) + ' · <em>' + finEsc(FIN_STATUS[n.status] || n.status) + '</em></div>'
    + '<div>Bron: ' + finEsc(n.bron) + (n.peildatum ? ' · peildatum ' + finEsc(n.peildatum) : '') + ' · herkomst ' + finEsc(n.herkomst === 'kvm' ? 'KVM-voorstel' : n.herkomst) + (n.balanspost ? ' · balans: ' + finEsc(finLabel(FIN_EQ_BP, n.balanspost)) : '') + (n.status === 'goedgekeurd' && n.goedgekeurd_door ? ' · goedgekeurd door ' + finEsc(n.goedgekeurd_door) : '') + '</div>'
    + (n.motivering ? '<div>Motivering: ' + finEsc(n.motivering) + '</div>' : '') + (n.kvm_advies ? '<div style="color:var(--muted)">Advies KVM: ' + finEsc(n.kvm_advies) + '</div>' : '') + (n.beoordeling ? '<div>Beoordeling: ' + finEsc(n.beoordeling) + '</div>' : '');
  if (bg) {
    var kz = finEqKeuze(n), kSt = kz.status !== undefined ? kz.status : n.status, kMo = kz.motivering !== undefined ? kz.motivering : n.motivering, kBe = kz.beoordeling !== undefined ? kz.beoordeling : n.beoordeling;
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.4rem"><select id="fin-eq-st-' + finEsc(n.id) + '" data-id="' + finEsc(n.id) + '" data-k="status" onchange="finEqKies(this)"' + dis + '>' + ['voorstel', 'goedgekeurd', 'afgewezen'].map(function (s) { return '<option value="' + s + '"' + (kSt === s ? ' selected' : '') + '>' + FIN_STATUS[s] + '</option>'; }).join('') + '</select>'
      + '<input id="fin-eq-mo-' + finEsc(n.id) + '" data-id="' + finEsc(n.id) + '" data-k="motivering" oninput="finEqKies(this)" maxlength="2000" aria-label="Motivering (verplicht bij goedkeuren)" value="' + finEsc(kMo) + '" style="flex:1;min-width:160px;font-size:12px"' + dis + '>'
      + '<input id="fin-eq-be-' + finEsc(n.id) + '" data-id="' + finEsc(n.id) + '" data-k="beoordeling" oninput="finEqKies(this)" maxlength="1000" aria-label="Beoordeling (verplicht bij afwijzen)" value="' + finEsc(kBe) + '" style="flex:1;min-width:160px;font-size:12px"' + dis + '>'
      + '<button class="btn btn-sm" style="font-size:11px" data-id="' + finEsc(n.id) + '" onclick="finEqBeoordeel(this)"' + dis + '>Vastleggen</button>'
      + '<button class="btn-ghost btn-sm" style="font-size:11px" data-id="' + finEsc(n.id) + '" onclick="finEqVerwijder(this)"' + dis + '>Verwijderen</button></div>';
  }
  return h + '</div>';
}
function finEqFormHtml() {
  var f = FIN.eqForm, dis = FIN.bezig ? ' disabled' : '', st = 'font-size:12px;width:100%';
  var inp = function (k, label, max) { return '<label style="font-size:11px;display:block;margin-top:.3rem">' + label + '<input maxlength="' + max + '" style="' + st + '" value="' + finEsc(f[k] || '') + '" oninput="finEqZet(\'' + k + '\',this.value)"' + dis + '></label>'; };
  return '<div style="border:1px dashed var(--border2);border-radius:var(--r);padding:.6rem;margin-top:.5rem">'
    + '<label style="font-size:11px">Soort<select style="' + st + '" onchange="finEqZet(\'soort\',this.value);finHerteken()"' + dis + '>' + FIN_EQ.map(function (o) { return '<option value="' + o[0] + '"' + (f.soort === o[0] ? ' selected' : '') + '>' + finEsc(o[1]) + '</option>'; }).join('') + '</select></label>'
    + ((f.soort === 'debt_like' || f.soort === 'cash_like') ? '<label style="font-size:11px;display:block;margin-top:.3rem">Balansherkomst (tegen dubbeltelling met werkkapitaal en netto schuld)<select style="' + st + '" onchange="finEqZet(\'balanspost\',this.value)"' + dis + '>' + FIN_EQ_BP.map(function (o) { return '<option value="' + o[0] + '"' + ((f.balanspost || '') === o[0] ? ' selected' : '') + '>' + finEsc(o[1]) + '</option>'; }).join('') + '</select></label>' : '')
    + inp('bedrag', 'Bedrag in euro (positief; alleen werkkapitaal kan negatief zijn)', 20) + inp('omschrijving', 'Omschrijving', 160) + inp('bron', 'Bron (balanspost, document of toelichting)', 300)
    + inp('peildatum', 'Peildatum (JJJJ-MM-DD, optioneel)', 10) + inp('motivering', 'Motivering', 2000)
    + '<div style="margin-top:.4rem"><button class="btn btn-sm" style="font-size:11px" onclick="finEqBewaar()"' + dis + '>Als voorstel vastleggen</button></div></div>';
}
// ── ACCEPT-017a (30-11-2026): werkkapitaalanalyse (maandposities, seizoen, OHW-uitvraag, gemotiveerd target). Alle
// bedragen en methodes komen uit de backend (worker/73); hier alleen invoer en weergave.
var FIN_WK = { scope: null, status: 'idle', data: null, bezig: false, melding: null };
var FIN_WK_POST = [['voorraad', 'Voorraad'], ['ohw', 'OHW'], ['debiteuren', 'Debiteuren'], ['overige_vorderingen', 'Overige vord.'], ['crediteuren', 'Crediteuren'], ['belastingen', 'Belastingen'], ['overige_kort', 'Overige kortl.'], ['vooruitgefactureerd', 'Vooruitgefact.']];
var FIN_WK_STATUS = [['waarde', 'Waarde'], ['nul', 'Nul'], ['onbekend', 'Onbekend'], ['nvt', 'Niet van toepassing']];
function finWkLaad() {
  var k = finScope(); if (FIN_WK.scope === k && FIN_WK.status !== 'idle') return;
  if (FIN_WK.scope !== k) { FIN_WK.gen = (FIN_WK.gen || 0) + 1; FIN_WK.bezig = false; FIN_WK.melding = null; }
  FIN_WK.scope = k; FIN_WK.status = 'laden';
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/werkkapitaal?code=' + encodeURIComponent(S.code), { method: 'GET', headers: finHeaders() }, 30000)).then(function (x) {
    if (FIN_WK.scope !== k) return;
    if (x.s === 200 && x.d && x.d.werkkapitaal) { FIN_WK.status = 'ok'; FIN_WK.data = x.d.werkkapitaal; FIN_WK.verzoeken = x.d.informatieverzoeken || []; } else { FIN_WK.status = 'fout'; }
    finHerteken();
  });
}
function finWkBewaar(body, ok) {
  if (FIN_WK.bezig || !FIN_WK.data || FIN_WK.scope !== finScope()) return;
  FIN_WK.bezig = true; FIN_WK.melding = null; finHerteken();
  body.code = S.code; body.rev = FIN_WK.data.rev;
  var t = finVerzoek(FIN_WK);
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/werkkapitaal', { method: 'POST', headers: finHeaders(), body: JSON.stringify(body) }, 30000)).then(function (x) {
    if (!finActueel(FIN_WK, t)) return finVerworpen(FIN_WK, t);
    FIN_WK.bezig = false;
    var vers = [];
    if (x.s === 200 && x.d && x.d.werkkapitaal) { vers = body.maanden !== undefined ? ['maanden', 'plak'] : body.ohw !== undefined ? ['ohw'] : ['target']; FIN_WK.data = x.d.werkkapitaal; if (body.maanden !== undefined) FIN_WK.concept = null; FIN_WK.melding = { soort: 'ok', tekst: ok }; finCentraalVervallen(); }
    else { FIN_WK.melding = { soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets gewijzigd.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) }; if (x.s === 409 && x.d && x.d.werkkapitaal) { FIN_WK.data = x.d.werkkapitaal; FIN_WK.concept = null; vers = ['maanden', 'plak', 'ohw', 'target']; FIN_WK.melding.tekst = 'Iemand anders heeft dit intussen gewijzigd. De actuele gegevens staan nu in het scherm; voer je wijziging opnieuw in.'; } }
    finHerteken(vers);
  });
}
function finWkLeesMaanden() {
  var rijen = document.querySelectorAll('#fin-wk-tabel tr[data-maand]'), uit = [], ongeldig = [];
  for (var i = 0; i < rijen.length; i++) {
    var r = { maand: rijen[i].getAttribute('data-maand') }, iets = false;
    FIN_WK_POST.forEach(function (p) { var e = rijen[i].querySelector('input[data-post="' + p[0] + '"]'); var v = e ? finLeesBedrag(e.value) : null; if (v !== null && isNaN(v)) { ongeldig.push(r.maand + ' ' + p[1]); v = null; } r[p[0]] = v; if (v !== null) iets = true; });
    if (iets) uit.push(r);
  }
  uit.ongeldig = ongeldig;
  return uit;
}
function finWkOngeldig(lijst) { FIN_WK.melding = { soort: 'fout', tekst: 'Ongeldig bedrag bij ' + lijst.slice(0, 5).join(', ') + (lijst.length > 5 ? ' en meer' : '') + '. Gebruik bijvoorbeeld 12.500 of 1234,56. Er is niets opgeslagen.' }; finHerteken(); }
function finWkOpslaanMaanden() { var m = finWkLeesMaanden(); if (m.ongeldig.length) { finWkOngeldig(m.ongeldig); return; } finWkBewaar({ maanden: m }, 'Maandposities opgeslagen.'); }
function finWkVoegToe() {
  var start = (document.getElementById('fin-wk-start') || {}).value, n = Number((document.getElementById('fin-wk-aantal') || {}).value) || 12;
  if (!/^\d{4}-\d{2}$/.test(start || '')) { FIN_WK.melding = { soort: 'fout', tekst: 'Kies een beginmaand.' }; finHerteken(); return; }
  var bestaand = finWkLeesMaanden(), have = {};
  if (bestaand.ongeldig.length) { finWkOngeldig(bestaand.ongeldig); return; } // herreview 2-12: niet stil laten verdwijnen
  bestaand.forEach(function (m) { have[m.maand] = 1; });
  var j = Number(start.slice(0, 4)), m = Number(start.slice(5, 7));
  for (var i = 0; i < Math.min(n, 36); i++) { var k = j + '-' + String(m).padStart(2, '0'); if (!have[k]) bestaand.push({ maand: k }); m++; if (m > 12) { m = 1; j++; } }
  bestaand.sort(function (a, b) { return a.maand < b.maand ? -1 : 1; });
  FIN_WK.concept = bestaand; finHerteken();
}
function finWkPlak() {
  var t = (document.getElementById('fin-wk-plak') || {}).value || '', uit = [], fout = '';
  t.split(/\r?\n/).forEach(function (regel, i) {
    var c = regel.split(/\t|;/).map(function (x) { return x.trim(); }); if (!c[0]) return;
    if (!/^\d{4}-\d{2}$/.test(c[0])) { if (i > 0 || !/maand/i.test(c[0])) fout = fout || 'Regel ' + (i + 1) + ': begin met de maand als JJJJ-MM.'; return; }
    var r = { maand: c[0] }; FIN_WK_POST.forEach(function (p, k) { var v = finLeesBedrag(c[k + 1]); if (v !== null && isNaN(v)) { fout = fout || 'Regel ' + (i + 1) + ': ongeldig bedrag bij ' + p[1] + '.'; v = null; } r[p[0]] = v; });
    if (uit.some(function (x) { return x.maand === r.maand; })) fout = fout || 'Regel ' + (i + 1) + ': maand ' + r.maand + ' staat er dubbel in.';
    uit.push(r);
  });
  if (fout || !uit.length) { FIN_WK.melding = { soort: 'fout', tekst: fout || 'Niets herkend om te plakken.' }; finHerteken(); return; }
  // Samenvoegen met de maanden in het scherm: geplakte maanden vervangen dezelfde maand, de overige blijven staan (plakken wiste eerder alles).
  var bestaand = finWkLeesMaanden(); if (bestaand.ongeldig.length) { finWkOngeldig(bestaand.ongeldig); return; }
  var rest = bestaand.filter(function (b) { return !uit.some(function (u) { return u.maand === b.maand; }); }), bij = uit.filter(function (u) { return (FIN_WK.data.maanden || []).some(function (m) { return m.maand === u.maand; }); }).length;
  finWkBewaar({ maanden: rest.concat(uit).sort(function (a, b) { return a.maand < b.maand ? -1 : 1; }) }, uit.length + (uit.length === 1 ? ' maand' : ' maanden') + ' ingelezen en opgeslagen (' + (uit.length - bij) + ' nieuw, ' + bij + ' bijgewerkt).');
}
function finWkOhwOpslaan() {
  var o = {}, ongeldig = [];
  (FIN_WK.data.ohw_vragen || []).forEach(function (v) {
    var st = (document.getElementById('fin-wk-st-' + v.id) || {}).value, w = (document.getElementById('fin-wk-w-' + v.id) || {}).value;
    if (!st) return; o[v.id] = { status: st }; if (st === 'waarde') o[v.id].waarde = v.soort === 'bedrag' ? (finLeesBedrag(w) === null || isNaN(finLeesBedrag(w)) ? (ongeldig.push(v.label || v.id), '') : String(finLeesBedrag(w))) : (w || '');
  });
  if (ongeldig.length) { finWkOngeldig(ongeldig); return; }
  finWkBewaar({ ohw: o }, 'OHW-uitvraag opgeslagen.');
}
function finWkTarget() {
  var m = (document.getElementById('fin-wk-methode') || {}).value;
  if (!m) { finWkBewaar({ target: null }, 'Target gewist.'); return; }
  var hb = m === 'handmatig' ? finLeesBedrag((document.getElementById('fin-wk-handmatig') || {}).value) : null;
  if (m === 'handmatig' && (hb === null || isNaN(hb))) { finWkOngeldig(['handmatig target']); return; }
  finWkBewaar({ target: { methode: m, motivering: (document.getElementById('fin-wk-motivering') || {}).value || '', handmatig_bedrag: m === 'handmatig' ? hb : null } }, 'Target vastgelegd. Haal daarna in de equity bridge de voorstellen op en keur het target goed.');
}
function finWkHtml() {
  if (!S.code) return '';
  finWkLaad();
  var pro = isTussen();
  var h = !pro ? '<div style="font-size:12px;font-weight:600;margin-top:.6rem">Werkkapitaal per maand</div><div style="font-size:11px;color:var(--muted);line-height:1.5">Vul per maand de standen in, of plak ze uit Excel. Je adviseur gebruikt ze voor de beoordeling.</div>'
    : '<div style="font-size:12px;font-weight:600;margin-top:.9rem">Werkkapitaal: maandposities, seizoen en target</div>'
    + '<div style="font-size:11px;color:var(--muted);line-height:1.5">Vul per maand de werkkapitaalposten in (of plak ze uit Excel). Het target werkkapitaal kies je gemotiveerd op basis van het patroon over het jaar; alleen jaareinden zijn vaak niet representatief bij seizoenswerk. Het gekozen target komt als voorstel in de equity bridge en telt pas mee na goedkeuring.</div>';
  if (FIN_WK.melding) h += '<div style="font-size:12px;padding:.4rem .6rem;margin:.4rem 0;border-radius:var(--r);border:1px solid ' + (FIN_WK.melding.soort === 'ok' ? 'var(--teal)' : 'var(--red)') + '">' + finEsc(FIN_WK.melding.tekst) + '</div>';
  if (FIN_WK.status !== 'ok' || !FIN_WK.data) return h + '<div style="font-size:12px;color:var(--muted)">' + (FIN_WK.status === 'fout' ? (pro ? 'De werkkapitaalanalyse kon niet worden geladen.' : 'De gegevens konden niet worden geladen.') : 'Laden…') + '</div>';
  FIN_WK.getekend = finScope();
  var d = FIN_WK.data, a = d.analyse || {}, dis = FIN_WK.bezig ? ' disabled' : '';
  var nwc = {}; (a.reeks || []).forEach(function (r) { nwc[r.maand] = r.nwc; });
  var maanden = FIN_WK.concept || d.maanden || [];
  h += '<div style="overflow-x:auto;margin-top:.4rem"><table id="fin-wk-tabel" style="border-collapse:collapse;font-size:11px;min-width:720px"><thead><tr><th style="text-align:left;padding:3px">Maand</th>'
    + FIN_WK_POST.map(function (p) { return '<th style="padding:3px">' + p[1] + '</th>'; }).join('') + (pro ? '<th style="padding:3px">Netto werkkapitaal</th>' : '') + '</tr></thead><tbody>'
    + maanden.map(function (m) { return '<tr data-maand="' + finEsc(m.maand) + '"><td style="padding:2px 3px;white-space:nowrap">' + finEsc(m.maand) + '</td>' + FIN_WK_POST.map(function (p) { var v = m[p[0]]; return '<td><input data-post="' + p[0] + '" inputmode="decimal" aria-label="' + p[1] + ' ' + finEsc(m.maand) + '" style="width:84px;font-size:11px;background:var(--panel);color:var(--sub);border:1px solid var(--border2);border-radius:4px;padding:2px 4px" value="' + finEsc(finInvoer(v)) + '"></td>'; }).join('') + (pro ? '<td style="text-align:right;padding:2px 3px">' + (nwc[m.maand] !== undefined ? finGeld(nwc[m.maand]) : '') + '</td>' : '') + '</tr>'; }).join('')
    + '</tbody></table></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:.4rem;font-size:11px"><label>Vanaf <input id="fin-wk-start" type="month" style="font-size:11px"></label><label>aantal <input id="fin-wk-aantal" type="number" min="1" max="36" value="12" style="width:52px;font-size:11px"></label><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finWkVoegToe()"' + dis + '>Maanden toevoegen</button>'
    + '<button class="btn btn-sm" style="font-size:11px" onclick="finWkOpslaanMaanden()"' + dis + '>Maandposities opslaan</button></div>'
    + '<details style="margin-top:.3rem;font-size:11px"><summary>Plakken uit Excel</summary><div style="color:var(--muted)">Eén regel per maand: maand (JJJJ-MM) en daarna ' + FIN_WK_POST.map(function (p) { return p[1].toLowerCase(); }).join(', ') + ', gescheiden door tab of puntkomma.</div><textarea id="fin-wk-plak" rows="4" style="width:100%;font-size:11px"></textarea><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finWkPlak()"' + dis + '>Inlezen en opslaan</button></details>';
  if (pro) h += '<div style="font-size:12px;margin-top:.5rem">' + (a.aantal_maanden ? a.aantal_maanden + ' maanden · laagste ' + finGeld(a.min) + (a.dalmaand ? ' (' + finEsc(a.dalmaand) + ')' : '') + ' · hoogste ' + finGeld(a.max) + (a.piekmaand ? ' (' + finEsc(a.piekmaand) + ')' : '') + ' · seizoensspreiding ' + finGeld(a.seizoensspreiding) + (a.seizoensspreiding_pct !== null ? ' (' + finPct(a.seizoensspreiding_pct) + ' van het gemiddelde)' : '') : 'Nog geen maandposities.') + '</div>'
    + ((a.meldingen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00)">' + a.meldingen.map(finEsc).join('<br>') + '</div>' : '')
    + '<table style="border-collapse:collapse;font-size:12px;margin-top:.3rem">' + Object.keys(d.methodes || {}).filter(function (k) { return k !== 'handmatig'; }).map(function (k) { var v = (a.methodes || {})[k]; return '<tr><td style="padding:2px 6px">' + finEsc(d.methodes[k]) + '</td><td style="text-align:right;padding:2px 6px">' + (v === null || v === undefined ? '<span style="color:var(--muted)">niet te bepalen</span>' : finGeld(v)) + '</td></tr>'; }).join('') + '</table>';
  var k = d.keuze || {};
  if (pro) h += '<div style="font-size:12px;margin-top:.4rem"><b>Target werkkapitaal:</b> ' + (d.target ? finGeld(d.target.bedrag) + ' (' + finEsc(d.target.label) + ') · ' + finEsc(d.target.motivering) : 'nog niet gekozen') + '</div>'
    // Herreview 2-12: een afwijking tussen het vastgelegde target en de huidige maandposities altijd tonen, nooit stil.
    + (d.target && d.target.melding ? '<div style="font-size:11px;color:var(--amber,#8a5a00)">&#9888; ' + finEsc(d.target.melding) + (d.target.afwijking && typeof d.target.herberekend === 'number' ? ' Met de huidige maandposities komt deze methode op ' + finGeld(d.target.herberekend) + '.' : '') + '</div>' : '');
  if (isTussen()) h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-end;margin-top:.3rem;font-size:11px"><label>Methode <select id="fin-wk-methode" style="font-size:11px"><option value="">(geen target)</option>' + Object.keys(d.methodes || {}).map(function (m) { return '<option value="' + m + '"' + (k.methode === m ? ' selected' : '') + '>' + finEsc(d.methodes[m]) + '</option>'; }).join('') + '</select></label>'
    + '<label>Handmatig bedrag <input id="fin-wk-handmatig" inputmode="decimal" style="width:100px;font-size:11px" value="' + finEsc(finInvoer(k.handmatig_bedrag)) + '"></label>'
    + '<label style="flex:1;min-width:220px">Motivering <input id="fin-wk-motivering" maxlength="2000" style="width:100%;font-size:11px" value="' + finEsc(k.motivering || '') + '"></label><button class="btn btn-sm" style="font-size:11px" onclick="finWkTarget()"' + dis + '>Target vastleggen</button></div>';
  var st = d.ohw_stand || {};
  h += '<details style="margin-top:.5rem"' + (st.beantwoord ? '' : ' open') + '><summary style="font-size:12px;font-weight:600">OHW als balanspost: standaarduitvraag (' + (st.beantwoord || 0) + ' van ' + (st.totaal || 0) + ' beantwoord' + (st.onbekend ? ', ' + st.onbekend + ' onbekend' : '') + ')</summary>'
    + '<div style="font-size:11px;color:var(--muted)">Kies per vraag of er een waarde is, of het nul is, onbekend, of niet van toepassing. Leeg betekent nog niet beantwoord.</div>'
    + (d.ohw_vragen || []).map(function (v) { var x = (d.ohw || {})[v.id] || {}; return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:11px;margin-top:.25rem"><span style="flex:1;min-width:220px">' + finEsc(v.label) + '</span><select id="fin-wk-st-' + v.id + '" style="font-size:11px"><option value="">(nog niet beantwoord)</option>' + FIN_WK_STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (x.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select><input id="fin-wk-w-' + v.id + '" ' + (v.soort === 'bedrag' ? 'inputmode="decimal" style="width:110px;font-size:11px"' : 'style="width:200px;font-size:11px"') + ' value="' + finEsc(v.soort === 'bedrag' ? finInvoer(x.waarde) : (x.waarde || '')) + '" aria-label="' + finEsc(v.label) + '"></div>'; }).join('')
    + '<button class="btn-ghost btn-sm" style="font-size:11px;margin-top:.3rem" onclick="finWkOhwOpslaan()"' + dis + '>OHW-uitvraag opslaan</button></details>';
  return h;
}
function finEqHtml(d) {
  var b = d.equity_bridge, posten = d.equity_posten || [], dis = FIN.bezig ? ' disabled' : '';
  if (!b) return '';
  var rij = function (label, v, vet) { return '<tr' + (vet ? ' style="font-weight:600;border-top:1px solid var(--border)"' : '') + '><td style="padding:3px 6px">' + label + '</td><td style="text-align:right;padding:3px 6px">' + (v === null || v === undefined ? '–' : finGeld(v)) + '</td></tr>'; };
  var ontb = { rentedragende_schuld: 'rentedragende schuld', liquide_middelen: 'liquide middelen', werkkapitaal: 'normaal én actueel werkkapitaal' };
  return '<div style="font-size:12px;font-weight:600;margin-top:.9rem">Equity bridge (ondernemingswaarde → aandelenwaarde)</div>'
    + '<div style="font-size:11px;color:var(--muted);line-height:1.5">Alleen goedgekeurde posten tellen. Rentedragende schuld en debt-like posten verlagen de aandelenwaarde; liquide middelen en cash-like posten verhogen haar; de werkkapitaalcorrectie is actueel min normaal werkkapitaal.</div>'
    + '<table style="border-collapse:collapse;font-size:12px;margin-top:.3rem">'
    + rij('Rentedragende schuld', b.rentedragende_schuld) + rij('Liquide middelen', b.liquide_middelen) + rij('Cash-like posten', b.cash_like) + rij('Netto schuld', b.netto_schuld, true)
    + rij('Debt-like posten', b.debt_like)
    + (b.dubbeltelling_correctie ? rij('Actueel werkkapitaal, gecorrigeerd voor posten die al debt-/cash-like zijn (' + (b.dubbeltelling_correctie > 0 ? '+' : '') + finGeld(b.dubbeltelling_correctie) + ')', b.werkkapitaal_actueel_gecorrigeerd) : '')
    + rij('Werkkapitaalcorrectie (actueel − normaal)', b.werkkapitaal_correctie) + rij('Af te trekken van de ondernemingswaarde', b.aftrek_totaal, true) + '</table>'
    + ((b.waarschuwingen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00);margin-top:.2rem">&#9888; ' + b.waarschuwingen.map(finEsc).join('<br>&#9888; ') + '</div>' : '')
    + (b.ontbreekt && b.ontbreekt.length ? '<div style="font-size:11px;color:var(--red);margin-top:.3rem">Nog niet goedgekeurd: ' + b.ontbreekt.map(function (k) { return finEsc(ontb[k] || k); }).join(', ') + '.</div>' : '')
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.5rem">' + (isTussen() ? '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finEqVoorstellen()"' + dis + '>Voorstellen uit de kolommenbalans</button>' : '')
    + '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finEqOpenForm()"' + dis + '>Post voorstellen</button></div>'
    + (FIN.eqForm ? finEqFormHtml() : '') + posten.map(finEqPostHtml).join('');
}
function finWsHtml(d) {
  if (!isTussen()) return '';
  var w = d.waarderingsset, b = d.waardering_berekend, dis = FIN.bezig ? ' disabled' : '';
  var h = '<div style="font-size:12px;font-weight:600;margin-top:.9rem">Waarderingsset (centraal, voor dealvoorstel en dashboard)</div>'
    + '<div style="font-size:11px;color:var(--muted);line-height:1.5">Eén goedgekeurde set met grondslag, multiple-bandbreedte, scenario en peildatum. Alleen voor de adviseur; niet zichtbaar voor verkoper of koper en niet in het informatiememorandum. Goedkeuren zet de indicatieve waardering op het dashboard.</div>';
  if (w && b) {
    var st = w.status === 'goedgekeurd' ? (b.verouderd ? 'goedgekeurd, maar VEROUDERD: een bron is sindsdien gewijzigd' : 'goedgekeurd' + (w.goedgekeurd_door ? ' door ' + w.goedgekeurd_door : '')) : w.status;
    h += '<div style="font-size:12px;margin-top:.3rem' + (b.verouderd ? ';color:var(--red)' : '') + '">Versie ' + finEsc(w.versie) + ' · ' + finEsc(st) + ' · ' + finEsc(w.scenario) + ' · peildatum ' + finEsc(w.peildatum) + '</div>'
      + '<table style="border-collapse:collapse;font-size:12px;margin-top:.3rem">'
      + '<tr><td style="padding:3px 6px">Grondslag</td><td style="text-align:right;padding:3px 6px">' + finGeld(b.grondslag_bedrag) + '</td><td style="padding:3px 6px;color:var(--muted)">' + finEsc(w.grondslag === 'genormaliseerde_ebitda' ? 'genormaliseerde EBITDA ' + w.grondslag_jaar : 'handmatig: ' + w.grondslag_reden) + '</td></tr>'
      + '<tr><td style="padding:3px 6px">Multiple</td><td style="text-align:right;padding:3px 6px">' + finEsc(String(w.multiple_laag).replace('.', ',') + ' – ' + String(w.multiple_hoog).replace('.', ',')) + '</td><td style="padding:3px 6px;color:var(--muted)">' + finEsc(w.multiple_onderbouwing) + '</td></tr>'
      + (b.ondernemingswaarde ? '<tr><td style="padding:3px 6px">Ondernemingswaarde (laag / midden / hoog)</td><td style="text-align:right;padding:3px 6px" colspan="2">' + finGeld(b.ondernemingswaarde.laag) + ' / ' + finGeld(b.ondernemingswaarde.midden) + ' / ' + finGeld(b.ondernemingswaarde.hoog) + '</td></tr>' : '')
      + '<tr><td style="padding:3px 6px">Aandelenwaarde (laag / midden / hoog)</td><td style="text-align:right;padding:3px 6px" colspan="2">' + (b.aandelenwaarde ? finGeld(b.aandelenwaarde.laag) + ' / ' + finGeld(b.aandelenwaarde.midden) + ' / ' + finGeld(b.aandelenwaarde.hoog) : '<span style="color:var(--muted)">equity bridge nog niet volledig goedgekeurd</span>') + '</td></tr></table>';
    if (w.status === 'concept') h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.4rem"><input id="fin-ws-mo" maxlength="2000" aria-label="Motivering (verplicht bij goedkeuren)" style="flex:1;min-width:200px;font-size:12px"' + dis + '><button class="btn btn-sm" style="font-size:11px" onclick="finWsKeurGoed()"' + dis + '>Set goedkeuren</button></div>';
  } else h += '<div style="font-size:12px;color:var(--muted);margin-top:.3rem">Nog geen waarderingsset.</div>';
  h += '<div style="margin-top:.4rem"><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finWsOpen()"' + dis + '>' + (w && w.status === 'concept' ? 'Concept bewerken' : (w ? 'Nieuwe versie maken' : 'Waarderingsset maken')) + '</button></div>';
  if (FIN.wsForm) {
    var f = FIN.wsForm, stl = 'font-size:12px;width:100%';
    var inp = function (k, label, max) { return '<label style="font-size:11px;display:block;margin-top:.3rem">' + label + '<input maxlength="' + max + '" style="' + stl + '" value="' + finEsc(f[k] == null ? '' : f[k]) + '" oninput="finWsZet(\'' + k + '\',this.value)"' + dis + '></label>'; };
    var jaren = (d.jaren || []).map(function (j) { return '<option value="' + j.jaar + '"' + (Number(f.grondslag_jaar) === j.jaar ? ' selected' : '') + '>' + j.jaar + ' (genormaliseerde EBITDA ' + finEsc(finGeld(j.genormaliseerd.ebitda)) + ')</option>'; }).join('');
    h += '<div style="border:1px dashed var(--border2);border-radius:var(--r);padding:.6rem;margin-top:.5rem">'
      + '<label style="font-size:11px">Grondslag<select style="' + stl + '" onchange="finWsZet(\'grondslag\',this.value);finHerteken()"' + dis + '><option value="genormaliseerde_ebitda"' + (f.grondslag === 'genormaliseerde_ebitda' ? ' selected' : '') + '>Genormaliseerde EBITDA (financiële analyse)</option><option value="handmatig"' + (f.grondslag === 'handmatig' ? ' selected' : '') + '>Handmatig (met reden)</option></select></label>'
      + (f.grondslag === 'genormaliseerde_ebitda' ? '<label style="font-size:11px;display:block;margin-top:.3rem">Boekjaar<select style="' + stl + '" onchange="finWsZet(\'grondslag_jaar\',this.value)"' + dis + '>' + jaren + '</select></label>' : inp('grondslag_bedrag', 'Grondslag in euro', 20) + inp('grondslag_reden', 'Reden voor een handmatige grondslag', 1000))
      + inp('multiple_laag', 'Multiple laag', 6) + inp('multiple_hoog', 'Multiple hoog', 6) + inp('multiple_onderbouwing', 'Onderbouwing multiple (bijv. sectorbandbreedte, vergelijkbare transacties)', 2000)
      + inp('transactiekosten_pct', 'Transactiekosten (% van de ondernemingswaarde)', 5) + inp('scenario', 'Scenario', 120) + inp('peildatum', 'Peildatum (JJJJ-MM-DD)', 10)
      + '<div style="margin-top:.4rem"><button class="btn btn-sm" style="font-size:11px" onclick="finWsBewaar()"' + dis + '>Als concept opslaan</button></div></div>';
  }
  return h;
}
// ── ACCEPT-017b (03-12-2026): equity bridge volgens de presentatie (alleen begeleider). Twistpunten met standpunt verkoper
// en koper, drie scenario's, cash-opbouw, closing accounts vs locked box, ontvangsten, waterfall en controles. Alle
// bedragen rekent de backend (worker/76 via de bestaande bridge); hier alleen invoer (concept) en weergave. Leeg = onbekend.
var FIN_EA = { scope: null, status: 'idle', data: null, concept: null, gewijzigd: false, bezig: false, melding: null, nieuwSoort: 'debt_like' };
var FIN_EA_BEDRAG = { cash: ['operationeel', 'restricted', 'excess'], tp: ['bedrag', 'bedrag_verkoper', 'bedrag_koper', 'bedrag_adviseur', 'historisch', 'target_verkoper', 'target_koper', 'normalisatie', 'huur_verkoper', 'huur_koper', 'vastgoed_verkoper', 'vastgoed_koper', 'latente_belasting'],
  mechanisme: ['cash_lockedbox', 'nwc_lockedbox', 'schuld_lockedbox', 'debtlike_lockedbox', 'leakage', 'ticking_fee'], ontvangsten: ['escrow', 'uitgesteld', 'earnout'] };
var FIN_EA_KEUZE = [['open', 'Nog open'], ['verkoper', 'Standpunt verkoper'], ['koper', 'Standpunt koper'], ['beide', 'Beide correcties (normalisatie én debt-like)'], ['eigen', 'Eigen bedrag adviseur']];
var FIN_EA_MECH = [['', '(nog niet gekozen)'], ['closing_accounts', 'Closing accounts'], ['locked_box', 'Locked box'], ['nader_te_bepalen', 'Nader te bepalen']];
var FIN_EA_RC = [['nader_te_bepalen', 'Nader te bepalen'], ['aflossing_voor_closing', 'DGA lost af vóór closing'], ['verrekening_met_koopprijs', 'Verrekenen met de koopprijs']];
var FIN_EA_LEN = [['nader_te_bepalen', 'Nader te bepalen'], ['aflossing', 'Aflossing bij closing'], ['omzetting_eigen_vermogen', 'Omzetting in eigen vermogen']];
var FIN_EA_SCEN = [['adviseur', 'Adviseurscenario'], ['verkoper', 'Scenario verkoper'], ['koper', 'Scenario koper']];
function finEaKopie(d) { return JSON.parse(JSON.stringify(d || {})); }
function finEaLaad() {
  var k = finScope(); if (FIN_EA.scope === k && FIN_EA.status !== 'idle') return;
  if (FIN_EA.scope !== k) { FIN_EA.gen = (FIN_EA.gen || 0) + 1; FIN_EA.bezig = false; }
  FIN_EA.scope = k; FIN_EA.status = 'laden'; FIN_EA.data = null; FIN_EA.concept = null; FIN_EA.gewijzigd = false; FIN_EA.melding = null;
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/equityanalyse?code=' + encodeURIComponent(S.code), { method: 'GET', headers: finHeaders() }, 30000)).then(function (x) {
    if (FIN_EA.scope !== k) return;
    if (x.s === 200 && x.d && x.d.equityanalyse) { FIN_EA.status = 'ok'; FIN_EA.data = x.d.equityanalyse; FIN_EA.concept = finEaKopie(x.d.equityanalyse.data); } else FIN_EA.status = 'fout';
    finHerteken();
  });
}
window.finEaOpnieuw = function () { FIN_EA.status = 'idle'; FIN_EA.scope = null; finEaLaad(); finHerteken(); };
// Na een wijziging elders in het financiële paneel (posten, waarderingsset) opnieuw laden, maar nooit een niet-opgeslagen concept wissen.
function finEaVervallen() { if (FIN_EA.status === 'ok' && !FIN_EA.gewijzigd) FIN_EA.status = 'idle'; }
function finEaPad(pad) { var d = FIN_EA.concept, p = pad.split('.'); for (var i = 0; i < p.length - 1; i++) { if (d[p[i]] === null || typeof d[p[i]] !== 'object') d[p[i]] = {}; d = d[p[i]]; } return { o: d, k: p[p.length - 1] }; }
function finEaWaarde(pad) { var d = FIN_EA.concept, p = pad.split('.'); for (var i = 0; i < p.length; i++) { if (d === null || d === undefined) return ''; d = d[p[i]]; } return d === null || d === undefined ? '' : d; }
window.finEaZet = function (el, herteken) {
  if (!FIN_EA.concept) return;
  var t = el.getAttribute('data-t'), r = finEaPad(el.getAttribute('data-pad'));
  r.o[r.k] = t === 'bool' ? (el.value === '' ? null : el.value === 'ja') : t === 'vink' ? !!el.checked : el.value;
  FIN_EA.gewijzigd = true;
  if (herteken) finHerteken();
};
window.finEaNieuwSoort = function (el) { FIN_EA.nieuwSoort = el.value; };
window.finEaVoegToe = function () { if (!FIN_EA.concept) return; (FIN_EA.concept.twistpunten = FIN_EA.concept.twistpunten || []).push({ soort: FIN_EA.nieuwSoort, keuze: 'open', basis: 'niet' }); FIN_EA.gewijzigd = true; finHerteken(); };
window.finEaVerwijder = function (el) { var i = Number(el.getAttribute('data-i')); if (!FIN_EA.concept || !confirm('Dit twistpunt verwijderen? (Pas na opslaan definitief.)')) return; FIN_EA.concept.twistpunten.splice(i, 1); FIN_EA.gewijzigd = true; finHerteken(); };
window.finEaHerstel = function () { if (FIN_EA.data) { FIN_EA.concept = finEaKopie(FIN_EA.data.data); FIN_EA.gewijzigd = false; FIN_EA.melding = null; finHerteken(); } };
// Concept → verzoek: bedragen via de bedragparser; ongeldig wordt geweigerd met melding (nooit stil 0 of overgeslagen).
function finEaPayload() {
  var c = finEaKopie(FIN_EA.concept), fout = [];
  var zet = function (o, k, label) { if (!o) return; var v = finLeesBedrag(o[k]); if (v !== null && isNaN(v)) fout.push(label); else o[k] = v; };
  FIN_EA_BEDRAG.cash.forEach(function (k) { zet(c.cash, k, k + ' cash'); });
  (c.twistpunten || []).forEach(function (t, i) { FIN_EA_BEDRAG.tp.forEach(function (k) { if (t[k] !== undefined) zet(t, k, 'twistpunt ' + (i + 1) + ' (' + k.replace(/_/g, ' ') + ')'); }); });
  FIN_EA_BEDRAG.mechanisme.forEach(function (k) { zet(c.mechanisme, k, k.replace(/_/g, ' ')); });
  FIN_EA_BEDRAG.ontvangsten.forEach(function (k) { zet(c.ontvangsten, k, k); });
  ['rc_dga_vordering', 'aandeelhouderslening', 'rc_schuld_dga'].forEach(function (k) { if (c.ontvangsten && c.ontvangsten[k]) zet(c.ontvangsten[k], 'bedrag', k.replace(/_/g, ' ')); });
  if (c.mechanisme && c.mechanisme.keuze === '') c.mechanisme.keuze = null;
  return { data: c, fout: fout };
}
window.finEaBewaar = function () {
  if (FIN_EA.bezig || !FIN_EA.data || FIN_EA.scope !== finScope()) return;
  var p = finEaPayload();
  if (p.fout.length) { FIN_EA.melding = { soort: 'fout', tekst: 'Ongeldig bedrag bij ' + p.fout.slice(0, 5).join(', ') + '. Gebruik bijvoorbeeld 150.000 of 150000. Er is niets opgeslagen.' }; finHerteken(); return; }
  FIN_EA.bezig = true; FIN_EA.melding = null; finHerteken();
  var t = finVerzoek(FIN_EA);
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/equityanalyse', { method: 'POST', headers: finHeaders(), body: JSON.stringify({ code: S.code, rev: FIN_EA.data.rev, data: p.data }) }, 30000)).then(function (x) {
    if (!finActueel(FIN_EA, t)) return finVerworpen(FIN_EA, t);
    FIN_EA.bezig = false;
    if (x.s === 200 && x.d && x.d.equityanalyse) { FIN_EA.data = x.d.equityanalyse; FIN_EA.concept = finEaKopie(x.d.equityanalyse.data); FIN_EA.gewijzigd = false; FIN_EA.melding = { soort: 'ok', tekst: 'Analyse opgeslagen (versie ' + x.d.equityanalyse.rev + ').' }; }
    else if (x.s === 409 && x.d && x.d.equityanalyse) { FIN_EA.data = x.d.equityanalyse; FIN_EA.melding = { soort: 'fout', tekst: 'Iemand anders heeft de analyse intussen opgeslagen (versie ' + x.d.equityanalyse.rev + '). Je wijzigingen staan nog in het scherm; controleer ze en sla opnieuw op, of kies "Wijzigingen ongedaan maken".' }; }
    else FIN_EA.melding = { soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets opgeslagen.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) };
    finHerteken();
  });
};
function finEaVeld(pad, label, t, breed) {
  var v = finEaWaarde(pad), dis = FIN_EA.bezig ? ' disabled' : '', st = 'font-size:12px;width:100%';
  var w = breed ? 'flex:1 1 100%' : 'flex:1 1 160px';
  if (t === 'tekst') return '<label style="font-size:11px;' + w + ';min-width:0">' + label + '<textarea rows="2" maxlength="1000" style="' + st + '" data-pad="' + finEsc(pad) + '" data-t="tekst" oninput="finEaZet(this)"' + dis + '>' + finEsc(v) + '</textarea></label>';
  if (t === 'regel') return '<label style="font-size:11px;' + w + ';min-width:0">' + label + '<input maxlength="160" style="' + st + '" value="' + finEsc(v) + '" data-pad="' + finEsc(pad) + '" data-t="tekst" oninput="finEaZet(this)"' + dis + '></label>';
  if (t === 'datum') return '<label style="font-size:11px;' + w + ';min-width:0">' + label + '<input type="date" style="' + st + '" value="' + finEsc(v) + '" data-pad="' + finEsc(pad) + '" data-t="tekst" onchange="finEaZet(this)"' + dis + '></label>';
  return '<label style="font-size:11px;' + w + ';min-width:0">' + label + '<input inputmode="decimal" style="' + st + '" value="' + finEsc(typeof v === 'number' ? finInvoer(v) : v) + '" placeholder="onbekend" data-pad="' + finEsc(pad) + '" data-t="bedrag" oninput="finEaZet(this)"' + dis + '></label>';
}
function finEaKies(pad, label, lijst, herteken) {
  var v = finEaWaarde(pad), dis = FIN_EA.bezig ? ' disabled' : '';
  return '<label style="font-size:11px;flex:1 1 160px;min-width:0">' + label + '<select style="font-size:12px;width:100%" data-pad="' + finEsc(pad) + '" data-t="keuze" onchange="finEaZet(this,' + (herteken ? 'true' : 'false') + ')"' + dis + '>'
    + lijst.map(function (o) { return '<option value="' + finEsc(o[0]) + '"' + (String(v) === o[0] ? ' selected' : '') + '>' + finEsc(o[1]) + '</option>'; }).join('') + '</select></label>';
}
function finEaJaNee(pad, label) {
  var v = finEaWaarde(pad), dis = FIN_EA.bezig ? ' disabled' : '';
  return '<label style="font-size:11px;flex:1 1 160px;min-width:0">' + label + '<select style="font-size:12px;width:100%" data-pad="' + finEsc(pad) + '" data-t="bool" onchange="finEaZet(this,true)"' + dis + '><option value=""' + (v === '' ? ' selected' : '') + '>(onbekend)</option><option value="ja"' + (v === true ? ' selected' : '') + '>Ja</option><option value="nee"' + (v === false ? ' selected' : '') + '>Nee</option></select></label>';
}
function finEaRij(inhoud) { return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:.3rem">' + inhoud + '</div>'; }
function finEaBedragTekst(v, reden) { return v === null || v === undefined ? '<span style="color:var(--muted)">onbekend' + (reden ? ' (' + finEsc(reden) + ')' : '') + '</span>' : finGeld(v); }
function finEaTwistpuntHtml(t, i, res) {
  var p = 'twistpunten.' + i + '.', r = (res.twistpunten || []).filter(function (x) { return x.id === t.id; })[0], dis = FIN_EA.bezig ? ' disabled' : '';
  var soorten = FIN_EA.data.soorten || {};
  var h = '<div class="fin-ea-tp" style="border:1px solid var(--border);border-radius:var(--r);padding:.5rem .6rem;margin-top:.4rem">'
    + '<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><strong style="font-size:12px">' + finEsc(soorten[t.soort] || t.soort) + '</strong><button class="btn-ghost btn-sm" style="font-size:11px" data-i="' + i + '" onclick="finEaVerwijder(this)"' + dis + '>Verwijderen</button></div>'
    + finEaRij(finEaVeld(p + 'onderwerp', 'Onderwerp', 'regel', true));
  var post = function (soort) {
    var opties = [['', '(kies een goedgekeurde post)']].concat((FIN_EA.data.posten_koppelbaar || []).filter(function (x) { return x.soort === soort; }).map(function (x) { return [x.id, x.omschrijving + ' (' + finGeld(x.bedrag) + ')']; }));
    return finEaKies(p + 'basis', 'Zit het bedrag al in de goedgekeurde bridge?', soort === 'debt_like' && t.soort === 'debt_like_vs_werkkapitaal' ? [['niet', 'Nee'], ['werkkapitaal', 'Ja, in closing- én target-werkkapitaal'], ['post', 'Ja, als goedgekeurde post']] : [['niet', 'Nee'], ['post', 'Ja, als goedgekeurde post']], true)
      + (t.basis === 'post' ? finEaKies(p + 'gekoppelde_post_id', 'Goedgekeurde post', opties, true) : '');
  };
  if (t.soort === 'werkkapitaal_target') h += finEaRij(finEaVeld(p + 'target_verkoper', 'Target volgens verkoper') + finEaVeld(p + 'target_koper', 'Target volgens koper'));
  else if (t.soort === 'debt_like' || t.soort === 'cash_like') h += finEaRij(finEaVeld(p + 'bedrag', 'Bedrag (één bedrag voor beide partijen)') + post(t.soort))
    + finEaRij(finEaVeld(p + 'bedrag_verkoper', 'Of per partij: bedrag verkoper') + finEaVeld(p + 'bedrag_koper', 'Bedrag koper') + finEaVeld(p + 'bedrag_adviseur', 'Bedrag adviseur'));
  else if (t.soort === 'debt_like_vs_werkkapitaal') h += finEaRij(finEaVeld(p + 'bedrag', 'Saldo bij closing') + finEaVeld(p + 'historisch', 'Historisch normaal saldo (in het target)') + post('debt_like'));
  else if (t.soort === 'cash_classificatie') h += '<div style="font-size:11px;color:var(--muted);margin-top:.3rem">Gebruikt de opbouw van de liquide middelen hierboven: de verkoper telt alle cash, de koper alleen excess cash.</div>';
  else if (t.soort === 'ebitda_vs_debt_like') h += finEaRij(finEaVeld(p + 'normalisatie', 'EBITDA-normalisatie (eenmalige kosten)') + finEaVeld(p + 'bedrag', 'Nog te betalen (debt-like)') + post('debt_like'))
    + '<label style="font-size:11px;display:block;margin-top:.3rem"><input type="checkbox" data-pad="' + p + 'normalisatie_in_basis" data-t="vink" onchange="finEaZet(this,true)"' + (t.normalisatie_in_basis ? ' checked' : '') + dis + '> De normalisatie zit al in de goedgekeurde waardering</label>';
  else if (t.soort === 'vastgoed') h += finEaRij(finEaJaNee(p + 'in_transactie', 'Gaat het pand mee in de transactie?') + finEaVeld(p + 'huur_verkoper', 'Marktconforme huur (verkoper)') + finEaVeld(p + 'huur_koper', 'Marktconforme huur (koper)'))
    + finEaRij(finEaVeld(p + 'vastgoed_verkoper', 'Vastgoedwaarde (verkoper)') + finEaVeld(p + 'vastgoed_koper', 'Vastgoedwaarde (koper)') + finEaVeld(p + 'latente_belasting', 'Latente belasting (standpunt koper, optioneel)'));
  h += finEaRij(finEaVeld(p + 'standpunt_verkoper', 'Standpunt verkoper', 'tekst') + finEaVeld(p + 'standpunt_koper', 'Standpunt koper', 'tekst'))
    + finEaRij(finEaVeld(p + 'spa_definitie', 'Vast te leggen definitie (LoI/SPA)', 'tekst') + finEaVeld(p + 'bron', 'Bron', 'regel'))
    + finEaRij(finEaKies(p + 'keuze', 'Keuze adviseur', FIN_EA_KEUZE.filter(function (k) { return k[0] === 'beide' ? t.soort === 'ebitda_vs_debt_like' : k[0] === 'eigen' ? t.soort === 'debt_like' || t.soort === 'cash_like' : true; }), false) + finEaVeld(p + 'motivering', 'Motivering keuze (verplicht bij een keuze)', 'tekst'));
  if (r) {
    var sp = r.standpunten || {}, cel = function (k, label) { var x = sp[k]; return x ? '<td style="padding:2px 6px">' + label + '</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(x.equity, x.onbekend) + '</td><td style="text-align:right;padding:2px 6px">' + (x.effect === null || x.effect === undefined ? '' : (x.effect > 0 ? '+' : '') + finGeld(x.effect)) + '</td>' : ''; };
    h += '<table style="border-collapse:collapse;font-size:12px;margin-top:.4rem"><tr style="color:var(--muted)"><td style="padding:2px 6px">Opgeslagen uitkomst</td><td style="text-align:right;padding:2px 6px">Equity value</td><td style="text-align:right;padding:2px 6px">Effect</td></tr>'
      + '<tr>' + cel('verkoper', 'Verkoper') + '</tr><tr>' + cel('koper', 'Koper') + '</tr>' + (sp.beide ? '<tr>' + cel('beide', 'Beide') + '</tr>' : '') + (sp.eigen ? '<tr>' + cel('eigen', 'Adviseur (eigen bedrag)') + '</tr>' : '') + '</table>'
      + (r.verschil !== null && r.verschil !== undefined ? '<div style="font-size:11px;margin-top:.2rem">Verschil tussen de standpunten: <strong>' + finGeld(Math.abs(r.verschil)) + '</strong></div>' : '');
  } else h += '<div style="font-size:11px;color:var(--muted);margin-top:.3rem">Nog niet opgeslagen: sla de analyse op om de uitkomst te zien.</div>';
  return h + '</div>';
}
function finEaWaterfallHtml(w) {
  if (!w || !w.stappen || !w.stappen.length) return '<div style="font-size:12px;color:var(--muted)">De waterfall verschijnt zodra de bridge en de waarderingsset compleet en goedgekeurd zijn.</div>';
  // Zwevende balken: een tussenstand loopt vanaf 0, een stap van de vorige stand naar de nieuwe stand.
  var run = 0, max = 0, min = 0, rijen = w.stappen.map(function (s) { var van = s.totaal ? 0 : run, tot = s.totaal ? s.bedrag : run + s.bedrag; run = s.totaal ? s.bedrag : tot; max = Math.max(max, van, tot); min = Math.min(min, van, tot); return { s: s, van: van, tot: tot }; });
  var bereik = (max - min) || 1, pos = function (x) { return (x - min) / bereik * 100; };
  return '<div id="fin-ea-waterfall" style="margin-top:.3rem">' + rijen.map(function (r) {
    var s = r.s, links = pos(Math.min(r.van, r.tot)), breedte = Math.max(0.5, pos(Math.max(r.van, r.tot)) - links), kl = s.totaal ? 'var(--navy,#1f3a5f)' : (s.bedrag < 0 ? 'var(--red)' : 'var(--teal)');
    return '<div style="display:flex;gap:8px;align-items:center;font-size:12px;margin:2px 0' + (s.totaal ? ';font-weight:600' : '') + '"><span style="flex:0 0 42%;min-width:0;overflow-wrap:anywhere">' + finEsc(s.label) + '</span>'
      + '<span style="flex:1;min-width:0;position:relative;height:10px"><span style="position:absolute;top:0;height:10px;border-radius:2px;background:' + kl + ';left:' + links.toFixed(2) + '%;width:' + breedte.toFixed(2) + '%"></span></span>'
      + '<span style="flex:0 0 auto;text-align:right;white-space:nowrap">' + (s.totaal ? '' : (s.bedrag > 0 ? '+' : '')) + finGeld(s.bedrag) + '</span></div>';
  }).join('') + (w.volledig ? '' : '<div style="font-size:11px;color:var(--muted)">Onvolledig: niet elk onderdeel heeft een bedrag.</div>') + '</div>';
}
// Klantrapport en LoI/SPA-registratie: uitsluitend de opgeslagen uitkomst van de rekenkern (geen eigen berekening, geen
// interne motivering of standpunten, niets wordt verzonden).
window.finEaRapport = function () { FIN_EA.rapport = !FIN_EA.rapport; finHerteken(); };
function finEaRapportHtml(res) {
  var knop = '<div style="margin-top:.7rem"><button type="button" class="btn-ghost btn-sm" style="font-size:11px" onclick="finEaRapport()">' + (FIN_EA.rapport ? 'Verberg' : 'Toon') + ' klantrapport en LoI/SPA-registratie</button></div>';
  if (!FIN_EA.rapport) return knop;
  var meld = function (x) { return knop + '<div id="fin-ea-rapport" style="font-size:12px;color:var(--muted);margin-top:.3rem">' + x + '</div>'; };
  if (FIN_EA.gewijzigd || !FIN_EA.data.rev) return meld('Sla de analyse eerst op; het overzicht toont alleen de opgeslagen uitkomst.');
  var o = res.ontvangsten || {}, d = FIN_EA.data.data || {};
  if ((o.onbekend || []).length || o.directe_ontvangst === null || o.directe_ontvangst === undefined) return meld('Nog niet compleet, dus nog geen overzicht. Ontbreekt of klopt niet: ' + (o.onbekend || []).concat(o.meldingen || []).map(finEsc).join('; ') + '.');
  var rc = (d.ontvangsten || {}).rc_dga_vordering || {};
  if (rc.bedrag > 0 && rc.afwikkeling !== 'aflossing_voor_closing' && rc.afwikkeling !== 'verrekening_met_koopprijs') return meld('Nog niet compleet, dus nog geen overzicht. Bepaal eerst hoe de RC-vordering op de DGA wordt afgewikkeld.');
  // De tussenregels komen uit de rekenkern; privé-betalingen staan apart onder het totaal.
  var tussen = (o.regels || []).filter(function (r) { return !/^Priv/.test(r.label); });
  var rij = function (l, v) { return '<tr><td style="padding:2px 6px">' + l + '</td><td style="text-align:right;padding:2px 6px">' + v + '</td></tr>'; };
  var bedragen = function () { return rij('Aandelenwaarde', finEaBedragTekst(o.equity)) + (tussen.length ? tussen.map(function (r) { return rij(finEsc(r.label), (r.bedrag > 0 ? '+' : '') + finGeld(r.bedrag)); }).join('') + rij('Totaal dat de verkoper toekomt', finEaBedragTekst(o.totaal_toekomend)) : '') + rij('Escrow', finEaBedragTekst(o.escrow)) + rij(o.earnout ? 'Uitgestelde betaling' : 'Uitgestelde betaling of earn-out', finEaBedragTekst(o.uitgesteld)) + (o.earnout ? rij('Earn-out (voorwaardelijk)', finEaBedragTekst(o.earnout)) : '') + rij('Directe ontvangst bij closing', finEaBedragTekst(o.directe_ontvangst)); };
  var prive = o.prive_betaling ? '<div style="font-size:12px;margin-top:.3rem">Let op: vóór closing betaalt de verkoper privé ' + finGeld(o.prive_betaling) + '. Netto vóór belasting, over het hele totaal inclusief wat later wordt uitbetaald, is dat ' + finEaBedragTekst(o.netto_voor_belasting) + '.</div>' : '';
  var blok = function (titel, rijen, extra) { return '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.5rem .6rem;margin-top:.4rem"><strong style="font-size:12px">' + titel + '</strong><table style="border-collapse:collapse;font-size:12px;margin-top:.3rem">' + rijen + '</table>' + prive + (extra || '') + '</div>'; };
  var def = '<div style="font-size:12px;margin-top:.3rem"><strong>Definities:</strong> ' + (d.definities ? finEsc(d.definities) : 'nog niet vastgelegd') + '</div>';
  var spa = (d.twistpunten || []).filter(function (x) { return x.spa_definitie; }).map(function (x) { return '<li>' + finEsc(x.onderwerp) + ': ' + finEsc(x.spa_definitie) + '</li>'; }).join('');
  return knop + '<div id="fin-ea-rapport"><div style="font-size:11px;color:var(--muted);margin-top:.3rem">Concept, versie ' + finEsc(FIN_EA.data.rev) + '. Alleen op dit scherm; er wordt niets verstuurd.</div>'
    + blok('Klantrapport', rij('Ondernemingswaarde', finEaBedragTekst(res.ondernemingswaarde)) + bedragen())
    + blok('LoI-registratie', bedragen(), def)
    + blok('SPA-registratie', bedragen(), def + (spa ? '<ul style="font-size:12px;margin:.3rem 0 0 1.1rem">' + spa + '</ul>' : ''))
    + ((o.meldingen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00);margin-top:.3rem">Aandachtspunten voor jou, niet voor de klant: ' + o.meldingen.map(finEsc).join(' ') + '</div>' : '')
    + '</div>';
}
function finEaHtml() {
  if (!isTussen() || !S.code) return '';
  finEaLaad();
  var h = '<div id="fin-ea" style="margin-top:.9rem"><div style="font-size:12px;font-weight:600">Equity bridge: twistpunten, scenario\'s en ontvangsten</div>'
    + '<div style="font-size:11px;color:var(--muted);line-height:1.5">Rekent met de goedgekeurde posten hierboven en de goedgekeurde waarderingsset; die blijven ongewijzigd. Leg per twistpunt het standpunt van verkoper en koper vast en kies als adviseur. Leeg betekent onbekend; KVM vult niets aan. Alleen voor de adviseur.</div>';
  if (FIN_EA.melding) h += '<div style="font-size:12px;padding:.4rem .6rem;margin:.4rem 0;border-radius:var(--r);border:1px solid ' + (FIN_EA.melding.soort === 'ok' ? 'var(--teal)' : 'var(--red)') + '">' + finEsc(FIN_EA.melding.tekst) + '</div>';
  if (FIN_EA.status !== 'ok' || !FIN_EA.data || !FIN_EA.concept) return h + '<div style="font-size:12px;color:var(--muted)">' + (FIN_EA.status === 'fout' ? 'De analyse kon niet worden geladen. <button type="button" class="btn-ghost btn-sm" style="font-size:11px" onclick="finEaOpnieuw()">Opnieuw laden</button>' : 'Laden…') + '</div></div>';
  var d = FIN_EA.data, res = d.resultaat || {}, c = FIN_EA.concept, dis = FIN_EA.bezig ? ' disabled' : '';
  if ((res.ontbreekt || []).length) h += '<div style="font-size:11px;color:var(--red);margin-top:.3rem">Nog nodig voor een uitkomst: ' + res.ontbreekt.map(finEsc).join('; ') + '.</div>';
  // Scenario's
  var sc = res.scenarios || {}, scr = function (label, x) { return '<tr><td style="padding:3px 6px">' + label + '</td><td style="text-align:right;padding:3px 6px;font-weight:600">' + finEaBedragTekst(x ? x.equity : null) + '</td><td style="padding:3px 6px;font-size:11px;color:var(--muted)">'
    + (x && x.onbekend && x.onbekend.length ? 'Ontbreekt: ' + x.onbekend.map(finEsc).join('; ') : '') + (x && x.open && x.open.length ? (x.onbekend && x.onbekend.length ? '. ' : '') + 'Nog open (niet meegeteld): ' + x.open.map(finEsc).join(', ') : '') + '</td></tr>'; };
  h += '<table id="fin-ea-scenarios" style="border-collapse:collapse;font-size:12px;margin-top:.4rem"><tr><td style="padding:3px 6px">Ondernemingswaarde (waarderingsset, midden)</td><td style="text-align:right;padding:3px 6px">' + finEaBedragTekst(res.ondernemingswaarde) + '</td><td></td></tr>'
    + '<tr><td style="padding:3px 6px">Equity value goedgekeurde bridge</td><td style="text-align:right;padding:3px 6px;font-weight:600">' + finEaBedragTekst(res.basis_equity) + '</td><td></td></tr>'
    + scr('Scenario verkoper', sc.verkoper) + scr('Scenario koper', sc.koper) + scr('Adviseurscenario', sc.adviseur) + '</table>';
  h += '<div style="font-size:12px;font-weight:600;margin-top:.6rem">Waterfall: van ondernemingswaarde tot directe ontvangst</div>' + finEaWaterfallHtml(res.waterfall);
  // Controles en signalen
  h += '<div style="font-size:12px;font-weight:600;margin-top:.6rem">Aandachtspunten</div><div id="fin-ea-controles">' + (res.controles || []).map(function (x) {
    return '<div style="font-size:12px;margin:2px 0"><span style="color:' + (x.status === 'ok' ? 'var(--teal)' : 'var(--amber,#8a5a00)') + '">' + (x.status === 'ok' ? '&#10003;' : '&#9888;') + '</span> <strong>' + finEsc(x.nr + ' ' + x.titel) + ':</strong> ' + finEsc(x.tekst) + '</div>'; }).join('') + '</div>'
    + ((res.signalen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00);margin-top:.2rem">' + res.signalen.map(function (s) { return '&#9888; ' + finEsc(s.tekst); }).join('<br>') + '</div>' : '');
  // Invoer
  var cr = res.cash || {};
  h += '<div style="font-size:12px;font-weight:600;margin-top:.7rem">Opbouw liquide middelen</div>'
    + finEaRij(finEaVeld('cash.operationeel', 'Operationele cash') + finEaVeld('cash.restricted', 'Restricted cash') + finEaVeld('cash.excess', 'Excess cash'))
    + '<div style="font-size:11px;color:var(--muted);margin-top:.2rem">Totaal: ' + finEaBedragTekst(cr.totaal) + ' · liquide middelen in de goedgekeurde bridge: ' + finGeld(cr.liquide_in_bridge || 0) + '</div>';
  h += '<div style="font-size:12px;font-weight:600;margin-top:.7rem">Twistpunten</div>' + (c.twistpunten || []).map(function (t, i) { return finEaTwistpuntHtml(t, i, res); }).join('')
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.4rem;align-items:center"><select id="fin-ea-nieuw" style="font-size:12px;max-width:100%" onchange="finEaNieuwSoort(this)"' + dis + '>' + Object.keys(d.soorten || {}).map(function (k) { return '<option value="' + finEsc(k) + '"' + (k === FIN_EA.nieuwSoort ? ' selected' : '') + '>' + finEsc(d.soorten[k]) + '</option>'; }).join('') + '</select>'
    + '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finEaVoegToe()"' + dis + '>Twistpunt toevoegen</button></div>';
  var m = res.mechanisme || {};
  h += '<div style="font-size:12px;font-weight:600;margin-top:.7rem">Closing accounts of locked box</div>'
    + finEaRij(finEaKies('mechanisme.keuze', 'Mechanisme', FIN_EA_MECH, false) + finEaVeld('mechanisme.lockedbox_datum', 'Locked-boxdatum', 'datum') + finEaVeld('mechanisme.signing_datum', 'Signing', 'datum') + finEaVeld('mechanisme.closing_datum', 'Closing', 'datum'))
    + finEaRij(finEaVeld('mechanisme.cash_lockedbox', 'Cash op de locked-boxdatum') + finEaVeld('mechanisme.nwc_lockedbox', 'Werkkapitaal op de locked-boxdatum') + finEaVeld('mechanisme.leakage', 'Leakage') + finEaVeld('mechanisme.ticking_fee', 'Ticking fee'))
    + finEaRij(finEaVeld('mechanisme.schuld_lockedbox', 'Rentedragende schuld op de peildatum (optioneel)') + finEaVeld('mechanisme.debtlike_lockedbox', 'Debt-like op de peildatum (optioneel)'))
    + '<div id="fin-ea-mechanisme" style="font-size:12px;margin-top:.3rem">Closing accounts: <strong>' + finEaBedragTekst(m.closing_accounts) + '</strong> · Locked box: <strong>' + finEaBedragTekst(m.locked_box, (m.onbekend || []).join(', ')) + '</strong>'
    + (m.verschil !== null && m.verschil !== undefined ? ' · verschil ' + finGeld(m.verschil) : '') + '</div>'
    + ((m.uitgangspunten || []).length && m.locked_box !== null ? '<div style="font-size:11px;color:var(--muted)">' + m.uitgangspunten.map(finEsc).join(' ') + '</div>' : '');
  var o = res.ontvangsten || {};
  h += '<div style="font-size:12px;font-weight:600;margin-top:.7rem">Wat ontvangt de verkoper?</div>'
    + finEaRij(finEaKies('ontvangsten.scenario', 'Op basis van', FIN_EA_SCEN, false) + finEaVeld('ontvangsten.escrow', 'Escrow (0 als er geen is)') + finEaVeld('ontvangsten.uitgesteld', 'Uitgestelde betaling of earn-out (0 als er geen is)') + finEaVeld('ontvangsten.earnout', 'Earn-out apart (optioneel, leeg als hij al in het veld hiervoor zit)'))
    + finEaRij(finEaVeld('ontvangsten.rc_dga_vordering.bedrag', 'RC-vordering op de DGA') + finEaKies('ontvangsten.rc_dga_vordering.afwikkeling', 'Afwikkeling', FIN_EA_RC, false)
      + '<label style="font-size:11px;flex:1 1 160px;min-width:0"><input type="checkbox" data-pad="ontvangsten.rc_dga_vordering.in_equity" data-t="vink" onchange="finEaZet(this)"' + (finEaWaarde('ontvangsten.rc_dga_vordering.in_equity') === true ? ' checked' : '') + dis + '> Al als cash-like in de equity value</label>')
    + finEaRij(finEaVeld('ontvangsten.aandeelhouderslening.bedrag', 'Aandeelhouderslening') + finEaJaNee('ontvangsten.aandeelhouderslening.in_netto_schuld', 'Zit in de netto schuld van de bridge?') + finEaKies('ontvangsten.aandeelhouderslening.afwikkeling', 'Afwikkeling', FIN_EA_LEN, false))
    + finEaRij(finEaVeld('ontvangsten.rc_schuld_dga.bedrag', 'RC-schuld aan de DGA') + finEaJaNee('ontvangsten.rc_schuld_dga.in_netto_schuld', 'Zit in de netto schuld van de bridge?') + finEaKies('ontvangsten.rc_schuld_dga.afwikkeling', 'Afwikkeling', FIN_EA_LEN, false))
    + '<table id="fin-ea-ontvangsten" style="border-collapse:collapse;font-size:12px;margin-top:.3rem"><tr><td style="padding:2px 6px">Equity value (' + finEsc(finLabel(FIN_EA_SCEN, o.scenario || 'adviseur')) + ')</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(o.equity) + '</td></tr>'
    + (o.regels || []).map(function (r) { return '<tr><td style="padding:2px 6px">' + finEsc(r.label) + '</td><td style="text-align:right;padding:2px 6px">' + (r.bedrag > 0 ? '+' : '') + finGeld(r.bedrag) + '</td></tr>'; }).join('')
    + '<tr><td style="padding:2px 6px">Totaal dat de verkoper toekomt</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(o.totaal_toekomend) + '</td></tr>'
    + (o.earnout ? '<tr><td style="padding:2px 6px">Waarvan earn-out (voorwaardelijk)</td><td style="text-align:right;padding:2px 6px">' + finGeld(o.earnout) + '</td></tr>' : '')
    + '<tr><td style="padding:2px 6px">Netto vóór belasting (na privé-betalingen)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(o.netto_voor_belasting) + '</td></tr>'
    + '<tr style="font-weight:600;border-top:1px solid var(--border)"><td style="padding:2px 6px">Directe ontvangst bij closing</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(o.directe_ontvangst) + '</td></tr></table>'
    + ((o.onbekend || []).length ? '<div style="font-size:11px;color:var(--muted)">Ontbreekt: ' + o.onbekend.map(finEsc).join('; ') + '.</div>' : '')
    + ((o.meldingen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00)">' + o.meldingen.map(finEsc).join('<br>') + '</div>' : '');
  h += finEaRapportHtml(res);
  h += '<div style="font-size:12px;font-weight:600;margin-top:.7rem">Definities voor LoI en SPA</div>' + finEaRij(finEaVeld('definities', 'Wat valt onder cash, debt, debt-like en werkkapitaal?', 'tekst', true));
  h += '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:.5rem"><button class="btn btn-sm" style="font-size:11px" onclick="finEaBewaar()"' + dis + '>Analyse opslaan en doorrekenen</button>'
    + (FIN_EA.gewijzigd ? '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finEaHerstel()"' + dis + '>Wijzigingen ongedaan maken</button><span style="font-size:11px;color:var(--amber,#8a5a00)">Niet opgeslagen wijzigingen; de uitkomsten hierboven horen bij versie ' + finEsc(d.rev) + '.</span>' : (d.rev ? '<span style="font-size:11px;color:var(--muted)">Versie ' + finEsc(d.rev) + (d.door ? ' · ' + finEsc(d.door) : '') + '</span>' : ''))
    + '</div>';
  return h + '</div>';
}

// ── ACCEPT-017c (aanvulling Marcel 30-11): aandelen- naast activa/passivatransactie. De rekenkern bestond al in de backend
// (worker/74, GET/POST /mna/financieel/transactievorm); dit is de weergave en invoer per balanspost (alleen begeleider).
var FIN_TV = { scope: null, status: 'idle', data: null, bezig: false, melding: null, open: false };
function finTvLaad() {
  var k = finScope(); if (FIN_TV.scope === k && FIN_TV.status !== 'idle') return;
  if (FIN_TV.scope !== k) { FIN_TV.gen = (FIN_TV.gen || 0) + 1; FIN_TV.bezig = false; FIN_TV.data = null; }
  FIN_TV.scope = k; FIN_TV.status = 'laden'; FIN_TV.melding = null;
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/transactievorm?code=' + encodeURIComponent(S.code), { method: 'GET', headers: finHeaders() }, 30000)).then(function (x) {
    if (FIN_TV.scope !== k) return;
    if (x.s === 200 && x.d && x.d.transactievorm) { FIN_TV.status = 'ok'; FIN_TV.data = x.d.transactievorm; } else FIN_TV.status = 'fout';
    finHerteken();
  });
}
window.finTvOpen = function () { FIN_TV.open = !FIN_TV.open; finHerteken(); };
window.finTvBewaar = function () {
  if (FIN_TV.bezig || !FIN_TV.data || FIN_TV.scope !== finScope()) return;
  var posten = {}, fout = [];
  document.querySelectorAll('#fin-tv-tabel tr[data-post]').forEach(function (tr) {
    var id = tr.getAttribute('data-post'), b = finLeesBedrag((tr.querySelector('[data-v="boek"]') || {}).value), r = finLeesBedrag((tr.querySelector('[data-v="reeel"]') || {}).value), o = tr.querySelector('[data-v="over"]');
    if ((b !== null && (isNaN(b) || b < 0)) || (r !== null && (isNaN(r) || r < 0))) { fout.push(tr.getAttribute('data-label')); return; }
    if (b === null && r === null) return;
    posten[id] = { boekwaarde: b, reele_waarde: r, overgaan: !!(o && o.checked) };
  });
  if (fout.length) { FIN_TV.melding = { soort: 'fout', tekst: 'Ongeldig bedrag bij ' + fout.slice(0, 5).join(', ') + '. Er is niets opgeslagen.' }; finHerteken(); return; }
  FIN_TV.bezig = true; FIN_TV.melding = null; finHerteken();
  var t = finVerzoek(FIN_TV);
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/transactievorm', { method: 'POST', headers: finHeaders(), body: JSON.stringify({ code: S.code, rev: FIN_TV.data.rev, posten: posten }) }, 30000)).then(function (x) {
    if (!finActueel(FIN_TV, t)) return finVerworpen(FIN_TV, t);
    FIN_TV.bezig = false;
    var vers = [];
    if (x.s === 200 && x.d && x.d.transactievorm) { vers = ['tv']; FIN_TV.data = x.d.transactievorm; FIN_TV.melding = { soort: 'ok', tekst: 'Balansposten opgeslagen.' }; }
    else { FIN_TV.melding = { soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets gewijzigd.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) }; if (x.s === 409 && x.d && x.d.transactievorm) { FIN_TV.data = x.d.transactievorm; vers = ['tv']; FIN_TV.melding.tekst = 'Iemand anders heeft dit intussen gewijzigd. De actuele gegevens staan nu in het scherm; voer je wijziging opnieuw in.'; } }
    finHerteken(vers);
  });
};
function finTvHtml() {
  if (!isTussen() || !S.code) return '';
  var h = '<div id="fin-tv" style="margin-top:.9rem"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:12px;font-weight:600">Aandelentransactie of activa/passivatransactie</span><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finTvOpen()">' + (FIN_TV.open ? 'Inklappen' : 'Vergelijking openen') + '</button></div>';
  if (!FIN_TV.open) return h + '</div>';
  finTvLaad();
  if (FIN_TV.melding) h += '<div style="font-size:12px;padding:.4rem .6rem;margin:.4rem 0;border-radius:var(--r);border:1px solid ' + (FIN_TV.melding.soort === 'ok' ? 'var(--teal)' : 'var(--red)') + '">' + finEsc(FIN_TV.melding.tekst) + '</div>';
  if (FIN_TV.status !== 'ok' || !FIN_TV.data) return h + '<div style="font-size:12px;color:var(--muted)">' + (FIN_TV.status === 'fout' ? 'De vergelijking kon niet worden geladen.' : 'Laden…') + '</div></div>';
  FIN_TV.getekend = finScope();
  var d = FIN_TV.data, v = d.vergelijking || {}, ap = v.activa_passiva || {}, dis = FIN_TV.bezig ? ' disabled' : '', regels = {};
  (v.regels || []).forEach(function (r) { regels[r.id] = r; });
  h += '<div style="font-size:11px;color:var(--muted);line-height:1.5">Vul per balanspost de boekwaarde in (en eventueel de reële waarde) en kies of de post bij een activa/passivatransactie overgaat naar de koper. Leeg = niet ingevuld.</div>'
    + '<div style="overflow-x:auto;max-width:100%"><table id="fin-tv-tabel" style="border-collapse:collapse;font-size:12px;margin-top:.3rem"><tr style="color:var(--muted)"><td style="padding:2px 4px">Post</td><td style="padding:2px 4px">Boekwaarde</td><td style="padding:2px 4px">Reële waarde</td><td style="padding:2px 4px">Gaat over</td></tr>'
    + (d.posten_def || []).map(function (p) { var r = regels[p.id] || {}, x = (d.posten || {})[p.id] || {};
      return '<tr data-post="' + finEsc(p.id) + '" data-label="' + finEsc(p.label) + '"><td style="padding:2px 4px">' + finEsc(p.label) + ' <span style="color:var(--muted)">(' + finEsc(p.kant) + ')</span></td>'
        + '<td style="padding:2px 4px"><input inputmode="decimal" style="width:100px;font-size:12px" data-v="boek" value="' + finEsc(finInvoer(x.boekwaarde)) + '"' + dis + '></td>'
        + '<td style="padding:2px 4px"><input inputmode="decimal" style="width:100px;font-size:12px" data-v="reeel" value="' + finEsc(finInvoer(x.reele_waarde)) + '"' + dis + '></td>'
        + '<td style="padding:2px 4px;text-align:center"><input type="checkbox" data-v="over"' + (r.overgaan ? ' checked' : '') + dis + '></td></tr>'; }).join('') + '</table></div>'
    + '<button class="btn btn-sm" style="font-size:11px;margin-top:.3rem" onclick="finTvBewaar()"' + dis + '>Balansposten opslaan</button>'
    + '<table id="fin-tv-uitkomst" style="border-collapse:collapse;font-size:12px;margin-top:.4rem">'
    + '<tr><td style="padding:2px 6px">Aandelentransactie: prijs (aandelenwaarde)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(v.aandelen ? v.aandelen.prijs : null) + '</td></tr>'
    + '<tr><td style="padding:2px 6px">Activa/passiva: koopprijs</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(ap.koopprijs) + '</td></tr>'
    + '<tr><td style="padding:2px 6px">Waarvan werkkapitaalcorrectie</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(ap.werkkapitaalcorrectie) + '</td></tr>'
    + '<tr><td style="padding:2px 6px">Netto overgenomen vermogen (reële waarde)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(ap.ppa ? ap.ppa.netto_overgenomen : null) + '</td></tr>'
    + '<tr><td style="padding:2px 6px">Goodwill (koopprijsallocatie)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(ap.ppa ? ap.ppa.goodwill : null) + '</td></tr>'
    + '<tr><td style="padding:2px 6px">Positie verkopende BV na de transactie (vóór belasting)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(ap.bv_na_transactie) + '</td></tr>'
    + '<tr style="font-weight:600;border-top:1px solid var(--border)"><td style="padding:2px 6px">Verschil activa/passiva t.o.v. aandelen (vóór belasting)</td><td style="text-align:right;padding:2px 6px">' + finEaBedragTekst(v.verschil_voor_belasting) + '</td></tr></table>'
    + ((v.meldingen || []).length ? '<div style="font-size:11px;color:var(--amber,#8a5a00)">' + v.meldingen.map(finEsc).join('<br>') + '</div>' : '')
    + '<div style="font-size:11px;color:var(--muted);margin-top:.2rem">' + finEsc(v.fiscaal || '') + '</div>';
  return h + '</div>';
}

// ── KVM-014 stap 7: AI-voorstellen uit documenten + meting (alleen begeleider) ─────────────────────────
// De begeleider kiest documenten en start de analyse expliciet; de server controleert elk voorstel op een letterlijke bron
// en slaat alleen voorstellen of geparkeerde informatieverzoeken op (nooit goedgekeurd). Timeout 60 s (fetchMetTimeout).
window.finAiOpen = function () { FIN.aiOpen = !FIN.aiOpen; FIN.aiKeuze = FIN.aiKeuze || {}; finHerteken(); };
window.finAiKies = function (el) { var id = el.getAttribute('data-id'); FIN.aiKeuze = FIN.aiKeuze || {}; if (el.checked) FIN.aiKeuze[id] = true; else delete FIN.aiKeuze[id]; };
window.finAiStart = function () {
  if (FIN.bezig || !FIN.data) return;
  var geldig = (FIN.data.ai_documenten || []).map(function (x) { return x.id; });
  var ids = Object.keys(FIN.aiKeuze || {}).filter(function (id) { return geldig.indexOf(id) >= 0; });
  if (!ids.length || ids.length > 5) { FIN.melding = { soort: 'fout', tekst: 'Kies één tot vijf documenten voor de analyse.' }; finHerteken(); return; }
  finSync(); FIN.bezig = true; FIN.melding = { soort: 'ok', tekst: 'AI-analyse loopt (meestal 20 tot 50 seconden)…' }; finHerteken();
  var vz = finVerzoek(FIN);
  finAntw(fetchMetTimeout(WORKER + '/mna/financieel/normalisatie/ai-voorstellen', { method: 'POST', headers: finHeaders(), body: JSON.stringify({ code: S.code, document_ids: ids }) }, 60000)).then(function (x) {
    if (!finActueel(FIN, vz)) return finVerworpen(FIN, vz);
    FIN.bezig = false;
    if (x.s === 200 && x.d && x.d.ok === true && Array.isArray(x.d.jaren)) {
      finCentraalVervallen(); FIN.data = x.d; FIN.aiResultaat = x.d.ai || null; FIN.aiOpen = false; FIN.aiKeuze = {};
      FIN.melding = { soort: 'ok', tekst: 'AI-analyse klaar: ' + (x.d.nieuw || 0) + ' nieuw. Niets is goedgekeurd; beoordeel elk voorstel hieronder.' };
    } else if (x.s === 0) {
      FIN.melding = { soort: 'fout', tekst: 'Geen antwoord binnen 60 seconden. De analyse kan nog lopen; herlaad over een minuut om te zien of er voorstellen zijn bijgekomen.' };
    } else {
      var t = (x.d && x.d.tokens) ? ' (tokens: ' + x.d.tokens.input + ' in, ' + x.d.tokens.output + ' uit)' : '';
      FIN.melding = { soort: 'fout', tekst: ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) + t };
    }
    finHerteken();
  });
};
function finGetal(n) { return typeof n === 'number' && isFinite(n) ? Math.round(n).toLocaleString('nl-NL') : '0'; }
function finAiHtml(d) {
  if (!isTussen()) return '';
  var dis = FIN.bezig ? ' disabled' : '', m = d.meting && d.meting.ai, docs = d.ai_documenten || [];
  var gebruik = m ? 'Analyses in de laatste 24 uur: ' + m.laatste_24u + ' van ' + m.per_dag + '.' : '';
  var h = '<div style="border:1px dashed var(--border);border-radius:var(--r);padding:.5rem .7rem;margin:.5rem 0;font-size:12px;color:var(--sub)" id="fin-ai">'
    + '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn-ghost btn-sm" style="font-size:11px" onclick="finAiOpen()"' + (d.ai_beschikbaar === false ? ' disabled' : dis) + '>AI-voorstellen uit documenten</button><span style="color:var(--muted)">' + finEsc(gebruik) + '</span></div>';
  if (d.ai_beschikbaar === false) h += '<div style="color:var(--muted)">De AI-analyse is op dit moment niet beschikbaar.</div>';
  if (FIN.aiOpen) {
    h += '<div style="margin-top:.4rem;line-height:1.6">KVM leest de gekozen documenten en stelt normalisaties voor. Elk voorstel noemt het document en de letterlijke passage. Een bedrag dat niet in de passage staat wordt geweigerd; voor marktconforme beloning, huur of vervanging noemt KVM geen bedrag maar maakt het een informatieverzoek. Niets wordt automatisch goedgekeurd. Kies maximaal vijf documenten (pdf, Word, Excel, csv of tekst).</div>';
    if (!docs.length) h += '<div style="color:var(--muted)">Er zijn nog geen leesbare documenten in dit traject.</div>';
    else h += docs.map(function (x) { return '<label style="display:block"><input type="checkbox" data-id="' + finEsc(x.id) + '" onchange="finAiKies(this)"' + ((FIN.aiKeuze || {})[x.id] ? ' checked' : '') + dis + '> ' + finEsc(x.naam) + (x.fase_id ? ' <span style="color:var(--muted)">(' + finEsc(x.fase_id) + ')</span>' : '') + '</label>'; }).join('')
      + '<div style="margin-top:.4rem"><button class="btn btn-sm" style="font-size:11px" onclick="finAiStart()"' + dis + '>Analyse starten</button></div>';
  }
  var r = FIN.aiResultaat;
  if (r) {
    h += '<div style="margin-top:.4rem" id="fin-ai-resultaat"><strong>Laatste analyse:</strong> ' + r.voorstellen + ' voorstel(len) met bedrag, ' + r.geparkeerd + ' informatieverzoek(en), ' + r.geweigerd + ' geweigerd, ' + r.dubbel + ' overgeslagen als mogelijk dubbel.'
      + (r.tokens ? ' Tokens: ' + finGetal(r.tokens.input) + ' invoer, ' + finGetal(r.tokens.output) + ' uitvoer' + (r.tokens.cache_read ? ', ' + finGetal(r.tokens.cache_read) + ' uit cache' : '') + '.' : '')
      + ((r.geweigerd_lijst || []).length ? '<div>Geweigerd: ' + r.geweigerd_lijst.map(function (g) { return finEsc((g.omschrijving || 'voorstel ' + g.nr) + ': ' + g.reden); }).join('; ') + '</div>' : '')
      + ((r.onleesbaar || []).length ? '<div>Niet gelezen: ' + r.onleesbaar.map(finEsc).join(', ') + '</div>' : '')
      + ((r.ingekort || []).length ? '<div>Ingekort (alleen het begin gelezen): ' + r.ingekort.map(finEsc).join(', ') + '</div>' : '')
      + (r.opmerking ? '<div style="color:var(--muted)">Opmerking AI: ' + finEsc(r.opmerking) + '</div>' : '') + '</div>';
  }
  return h + '</div>';
}
// Tijdsbesparingsmeting: herkomst en doorlooptijd tot besluit, uit de bestaande versiegeschiedenis (geen schatting).
function finMetingHtml(d) {
  var m = d.meting;
  if (!isTussen() || !m || (!m.totaal && !(m.ai && m.ai.analyses))) return '';
  var uur = function (v, nb) { return v === null || v === undefined ? 'nog geen besluit' : String(v).replace('.', ',') + ' uur (' + nb + ' beslist)'; };
  return '<div style="font-size:12px;color:var(--sub);margin:.5rem 0;line-height:1.6" id="fin-meting"><strong>Meting (herkomst en doorlooptijd, geen berekening van bespaarde uren):</strong> ' + m.uit_voorstel + ' van ' + m.totaal + ' normalisaties kwamen uit voorstellen (KVM ' + m.herkomst.kvm + ', AI ' + m.herkomst.ai + '), ' + m.handmatig + ' handmatig.'
    + (m.acceptatie_voorstellen_pct !== null ? ' Goedgekeurd van de beoordeelde voorstellen: ' + String(m.acceptatie_voorstellen_pct).replace('.', ',') + '%.' : '')
    + ' Mediane tijd van aanmaken tot besluit: voorstellen ' + uur(m.doorlooptijd_uren_mediaan.voorstel, m.beslist.voorstel) + ', handmatig ' + uur(m.doorlooptijd_uren_mediaan.handmatig, m.beslist.handmatig) + '.'
    + (m.ai && m.ai.analyses ? ' AI-gebruik: ' + m.ai.analyses + ' analyse(s), ' + finGetal(m.ai.input_tokens) + ' invoer- en ' + finGetal(m.ai.output_tokens) + ' uitvoertokens.' : '')
    + (m.ai && m.ai.analyses ? ' Mediane gemeten verwerkingstijd: ' + (typeof m.ai.doorlooptijd_ms_mediaan === 'number' && isFinite(m.ai.doorlooptijd_ms_mediaan) && m.ai.doorlooptijd_ms_mediaan >= 0 ? (m.ai.doorlooptijd_ms_mediaan / 1000).toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + ' sec. (' + finGetal(m.ai.gemeten_analyses) + (m.ai.gemeten_analyses === 1 ? ' gemeten analyse)' : ' gemeten analyses)') : 'niet vastgelegd') + '.' : '') + '</div>';
}
// KVM-037: de verkoper levert brongegevens aan (maandposities, vragen over het onderhanden werk) en ziet waar de adviseur nog
// informatie voor nodig heeft. De analyse zelf komt niet van de server en staat hier dus ook niet.
function finAanleveringHtml() {
  var v = FIN_WK.scope === finScope() ? (FIN_WK.verzoeken || []) : [];
  return '<div class="panel" id="fin-aanlevering" data-testid="fin-aanlevering" style="margin-bottom:1rem"><div class="sec-hdr" style="margin:0">&#128202; Aanvullende cijfers aanleveren</div>'
    + (v.length ? '<div style="font-size:12px;border:1px solid var(--gold);background:var(--gold-bg);border-radius:var(--r);padding:.5rem .75rem;margin:.5rem 0"><b>Je adviseur heeft nog informatie nodig</b><ul style="margin:.3rem 0 0 1.1rem">' + v.map(function (x) { return '<li>' + (x.jaar ? finEsc(x.jaar) + ': ' : '') + finEsc(x.tekst) + '</li>'; }).join('') + '</ul><div style="margin-top:.3rem;color:var(--muted)">Upload het stuk bij deze fase of geef een toelichting aan je adviseur.</div></div>' : '')
    + finWkHtml() + '</div>';
}
function renderFinancieleAnalyse(faseId) {
  finSync();
  if (faseId !== 'financieel' || !(isVerkoper() || isTussen()) || !S.code) return '';
  if (!isTussen()) return finAanleveringHtml();
  if (FIN.status === 'idle') setTimeout(finLaad, 0);
  var h = '<div class="panel" id="fin-panel" style="margin-bottom:1rem"><div class="sec-hdr" style="margin:0">&#128202; Normalisaties, prognose en kerncijfers</div>'
    + profSchermHtml()
    + '<div style="font-size:12px;color:var(--sub);line-height:1.6;margin:.4rem 0">De genormaliseerde EBITDA is de gerapporteerde EBITDA plus of min de goedgekeurde normalisaties. Voorstellen tellen pas mee nadat de adviseur ze heeft goedgekeurd. Een prognose is een scenario en verschijnt alleen na goedkeuring in het memorandum.</div>';
  if (FIN.melding) h += '<div style="font-size:12px;padding:.5rem .75rem;margin-bottom:.5rem;border-radius:var(--r);border:1px solid ' + (FIN.melding.soort === 'ok' ? 'var(--teal);background:var(--teal-bg)' : 'var(--red);background:var(--red-bg)') + '">' + finEsc(FIN.melding.tekst) + '</div>';
  var kop = h; // kop + uitleg + melding: boven de tabbladen, altijd zichtbaar
  if (FIN.status !== 'ok' || !FIN.data) return h + '<div style="font-size:12px;color:var(--muted)">' + (FIN.status === 'fout' ? 'De financiële analyse kon niet worden geladen.' : 'Laden…') + '</div></div>';
  var d = FIN.data, dis = FIN.bezig ? ' disabled' : '';
  h += finAansluitingHtml(d) + finHistorieAansluitingHtml(d)
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:.6rem">' + (isTussen() ? '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finVoorstellen()"' + dis + '>Voorstellen van KVM ophalen</button>' : '')
    + '<button class="btn-ghost btn-sm" style="font-size:11px" onclick="finOpenForm()"' + dis + '>Normalisatie voorstellen</button></div>'
    + finAiHtml(d) + (FIN.form ? finFormHtml() : '') + finMetingHtml(d) + d.normalisaties.map(finNmHtml).join('');
  // Acceptatiepunt 5 (12-12-2026, werkregel 71): rekenmodules als tabbladen in plaats van één lange kolom. Zelfde
  // bestaande onderdelen en rekenbron; alle tabbladen staan in de pagina (verborgen), dus invoer en ids blijven werken.
  var delen = [['analyse', 'Analyse en normalisatie', h.slice(kop.length)],
    ['prognose', 'Forecast en scenario', finPrognoseHtml(d)],
    ['werkkapitaal', 'Werkkapitaal en OHW', finWkHtml()],
    ['equity', 'Equity Bridge', finEqHtml(d)],
    ['onderhandeling', 'Onderhandeling equity bridge', finEaHtml()],
    ['waardering', 'Waardering', finWsHtml(d) + finNaarSchermHtml('Waarderingsscherm openen (multiple, DCF, rolling forecast)')],
    ['structuur', 'Transactie- en betalingsstructuur', finTvHtml() + finNaarSchermHtml('Earn-out en betalingsstructuur openen')]]
    .filter(function (x) { return x[0] === 'analyse' || String(x[2]).replace(/<[^>]*>/g, '').trim(); });
  if (!delen.some(function (x) { return x[0] === FIN.tab; })) FIN.tab = 'analyse';
  var balk = '<div class="fin-tabs" role="tablist" style="display:flex;gap:4px;flex-wrap:wrap;border-bottom:1px solid var(--border);margin:.6rem 0 .4rem">'
    + delen.map(function (x) { var aan = x[0] === FIN.tab; return '<button type="button" role="tab" class="fin-tab" data-fintab="' + x[0] + '" aria-selected="' + aan + '" onclick="finKiesTab(\'' + x[0] + '\')" style="font-size:12px;padding:6px 10px;border:none;border-bottom:2px solid ' + (aan ? 'var(--teal)' : 'transparent') + ';background:none;color:' + (aan ? 'var(--head)' : 'var(--sub)') + ';font-weight:' + (aan ? '600' : '400') + ';cursor:pointer">' + x[1] + '</button>'; }).join('') + '</div>';
  return kop + balk + delen.map(function (x) { return '<div class="fin-tabblad" role="tabpanel" data-fintab="' + x[0] + '"' + (x[0] === FIN.tab ? '' : ' style="display:none"') + '>' + finAbHtml(x[0]) + x[2] + '</div>'; }).join('') + '</div>';
}
function finKiesTab(t) {
  FIN.tab = t;
  if (typeof finAbOpnieuw === 'function') finAbOpnieuw(t); // KVM-037: altijd de actuele stand van het zichtbare tabblad
  var p = document.getElementById('fin-panel'); if (!p) return;
  p.querySelectorAll('.fin-tab').forEach(function (b) { var aan = b.getAttribute('data-fintab') === t; b.setAttribute('aria-selected', String(aan)); b.style.borderBottomColor = aan ? 'var(--teal)' : 'transparent'; b.style.color = aan ? 'var(--head)' : 'var(--sub)'; b.style.fontWeight = aan ? '600' : '400'; });
  p.querySelectorAll('.fin-tabblad').forEach(function (d) { d.style.display = d.getAttribute('data-fintab') === t ? '' : 'none'; });
}
function finNaarSchermHtml(label) { return isTussen() ? '<div style="margin-top:.6rem"><button type="button" class="btn-ghost btn-sm" style="font-size:11px" onclick="S.screen=\'waardering\';renderApp()">' + label + ' &rarr;</button></div>' : ''; }
// Dealvoorstel (mna/04): genormaliseerde EBITDA en goedgekeurde prognose als expliciete keuze, nooit automatisch.
// KVM-014 / werkregel 59 (26-11-2026): centrale grondslag voor het waarderingsscherm (mna/03 dvBerekenWaardering).
// Aparte cache per traject (los van het financiële paneel); null = niet beschikbaar → zichtbare terugval op DD-velden.
window.FIN_CENTRAAL = { code: null, status: 'idle', data: null };
// KVM-014 (keten-browsertest 27-11): na elke gelukte wijziging van normalisaties, equity bridge, prognose, waarderingsset of
// kolommenbalans is de centrale grondslag verouderd; het waarderingsscherm laadt hem dan opnieuw in plaats van de oude te tonen.
function finCentraalVervallen() { if (typeof finAbVervallen === 'function') finAbVervallen(); if (window.FIN_CENTRAAL) { window.FIN_CENTRAAL.code = null; window.FIN_CENTRAAL.status = 'idle'; window.FIN_CENTRAAL.data = null; } finEaVervallen(); if (FIN_TV.status === 'ok') FIN_TV.status = 'idle'; }
window.finCentraalVervallen = finCentraalVervallen;
window.finCentraleGrondslag = function () {
  var c = window.FIN_CENTRAAL;
  if (!c || c.code !== S.code || c.status !== 'ok' || !c.data || !c.data.jaren || !c.data.jaren.length) return null;
  var jl = c.data.jaren[c.data.jaren.length - 1];
  var ol = (c.data.normalisaties || []).some(function (n) { return n.status === 'goedgekeurd' && n.soort === 'partnerbeloning' && Number(n.jaar) === Number(jl.jaar); });
  return { jaar: jl.jaar, ebitda: jl.genormaliseerd.ebitda, omzet: jl.genormaliseerd.omzet, ondernemersloonGenormaliseerd: ol };
};
// Laadt de centrale grondslag één keer per traject en tekent daarna opnieuw (geen lus: status voorkomt herhaling).
window.finZorgCentraal = function (herteken) {
  var c = window.FIN_CENTRAAL;
  if (!S.code || !isTussen()) return; // KVM-037
  if (c.code === S.code && (c.status === 'ok' || c.status === 'laden' || c.status === 'fout')) return;
  c.code = S.code; c.status = 'laden'; c.data = null;
  var code = S.code;
  finHaal().then(function (x) {
    if (window.FIN_CENTRAAL.code !== code) return;
    if (x.s === 200 && x.d && x.d.ok === true) { c.status = 'ok'; c.data = x.d; } else c.status = 'fout';
    if (typeof herteken === 'function') herteken();
  });
};
// KVM-014 stap 1 + gouden werkregel 59 (26-11-2026): de genormaliseerde EBITDA uit de financiële analyse (alleen goedgekeurde
// normalisaties) is de gezaghebbende bron voor de bewezen EBITDA in het dealvoorstel, dus ook voor de multiple en de DCF die op
// dat veld rekenen. Het DD-veld is uitsluitend een zichtbare, gemotiveerde terugval; een handmatige afwijking vraagt een motivering
// die in de interne cijferbijlage van het dealvoorstel wordt vastgelegd (finEbitdaBronStatus, mna/04).
window.FIN_EBITDA_BRON = null;
function finZetEbitdaBron(bron, waarde, toelichting) {
  window.FIN_EBITDA_BRON = { bron: bron, waarde: waarde, toelichting: toelichting };
  var el = document.getElementById('dv-ebitda-bewezen'), info = document.getElementById('dv-ebitda-bron');
  if (el && bron === 'financieel') { el.value = Math.round(waarde); el.setAttribute('data-bron', 'financieel'); el.setAttribute('data-bron-waarde', String(Math.round(waarde))); }
  var mi = document.getElementById('dv-maatschap-info'); if (mi && bron === 'financieel') mi.style.display = 'none';
  if (el && !el.getAttribute('data-bron-luister')) {
    el.setAttribute('data-bron-luister', '1');
    el.addEventListener('input', finEbitdaBronTeken);
  }
  finEbitdaBronTeken();
}
function finEbitdaBronTeken() {
  var el = document.getElementById('dv-ebitda-bewezen'), info = document.getElementById('dv-ebitda-bron'), b = window.FIN_EBITDA_BRON;
  if (!el || !info || !b) return;
  var afwijking = b.bron !== 'financieel' || String(Math.round(parseFloat(el.value) || 0)) !== el.getAttribute('data-bron-waarde');
  var motVeld = '<label for="dv-ebitda-motivatie" style="display:block;font-size:11px;font-weight:600;margin-top:.35rem">Motivering handmatige bewezen EBITDA (verplicht)</label>'
    + '<input type="text" id="dv-ebitda-motivatie" maxlength="120" style="width:100%;font-size:12px" value="' + finEsc((document.getElementById('dv-ebitda-motivatie') || {}).value || '') + '">';
  info.innerHTML = !afwijking
    ? '<span style="color:var(--teal)">Bron: financiële analyse, genormaliseerde EBITDA ' + finEsc(b.toelichting) + ' (alleen goedgekeurde normalisaties).</span>'
    : '<span style="color:var(--red)">Handmatige waarde: ' + finEsc(b.bron === 'financieel' ? 'afwijkend van de genormaliseerde EBITDA uit de financiële analyse (' + finGeld(b.waarde) + ').' : b.toelichting) + '</span>' + motVeld;
}
// Voor mna/04 bij genereren: bron, waarde en motivering; geeft een foutmelding als een handmatige waarde geen motivering heeft.
window.finEbitdaBronStatus = function () {
  var el = document.getElementById('dv-ebitda-bewezen'), b = window.FIN_EBITDA_BRON;
  var huidig = el ? Math.round(parseFloat(el.value) || 0) : 0;
  var centraal = !!(b && b.bron === 'financieel' && el && String(huidig) === el.getAttribute('data-bron-waarde'));
  var mot = ((document.getElementById('dv-ebitda-motivatie') || {}).value || '').trim();
  return { bron: centraal ? 'financiële analyse (' + (b ? b.toelichting : '') + ')' : 'handmatig', motivering: centraal ? '' : mot, fout: !centraal && !mot ? 'Geef een motivering voor de handmatige bewezen EBITDA (afwijking van of ontbrekende genormaliseerde EBITDA uit de financiële analyse).' : '' };
};
window.finDealvoorstelHint = function (doelEl) {
  if (!doelEl || !isTussen()) return;
  window.FIN_EBITDA_BRON = null;
  var terugval = function (reden) { finZetEbitdaBron('handmatig', null, reden); };
  var code = S.code, sess = S._bgKey || '';
  finHaal().then(function (x) {
    // Antwoord van een ander dossier of een vorige sessie nooit in het huidige dealvoorstel zetten (zelfde foutklasse als R-ACC017B P1).
    if (S.code !== code || (S._bgKey || '') !== sess || !document.body.contains(doelEl)) return;
    if (!(x.s === 200 && x.d && x.d.ok === true && x.d.jaren && x.d.jaren.length)) { terugval('geen gereed boekjaar in de financiële analyse; de waarde komt uit het DD-veld (terugval).'); return; }
    var jl = x.d.jaren[x.d.jaren.length - 1];
    var maatschap = (typeof isMaatschap === 'function') && isMaatschap();
    var ondernemersloon = (x.d.normalisaties || []).some(function (n) { return n.status === 'goedgekeurd' && n.soort === 'partnerbeloning' && Number(n.jaar) === Number(jl.jaar); });
    if (maatschap && !ondernemersloon) terugval('maatschap: in de financiële analyse is voor ' + jl.jaar + ' nog geen marktconform ondernemersloon (normalisatie partnerbeloning) goedgekeurd; de waarde komt uit het DD-veld (terugval).');
    else finZetEbitdaBron('financieel', jl.genormaliseerd.ebitda, String(jl.jaar));
    var j = x.d.jaren[x.d.jaren.length - 1], p = x.d.prognose.status === 'goedgekeurd' && x.d.prognose.jaren.length ? x.d.prognose.jaren[0] : null;
    doelEl.innerHTML = '<div style="font-size:12px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.5rem .7rem;margin-bottom:.8rem">'
      + 'Uit de financiële analyse: genormaliseerde EBITDA ' + finEsc(j.jaar) + ' <strong>' + finGeld(j.genormaliseerd.ebitda) + '</strong>'
      + ' <button type="button" class="btn-ghost btn-sm" style="font-size:11px" data-waarde="' + Math.round(j.genormaliseerd.ebitda) + '" onclick="var e=document.getElementById(\'dv-ebitda-bewezen\');if(e){e.value=this.getAttribute(\'data-waarde\');}">Overnemen als bewezen EBITDA</button>'
      + (p ? '<br>Goedgekeurde prognose ' + finEsc(p.jaar) + ': EBITDA <strong>' + finGeld(p.exploitatie.ebitda) + '</strong> <button type="button" class="btn-ghost btn-sm" style="font-size:11px" data-waarde="' + Math.round(p.exploitatie.ebitda) + '" onclick="var e=document.getElementById(\'dv-ebitda-prognose\');if(e){e.value=this.getAttribute(\'data-waarde\');}">Overnemen als prognose-EBITDA</button>' : '')
      + finEqHintHtml(x.d)
      + finWsHintHtml(x.d)
      + '</div>';
    // Besluit Marcel 13-11 (#91): een volledig goedgekeurde equity bridge is de bron. Staan de drie velden nog op hun
    // beginwaarde (0), dan direct overnemen; heeft de adviseur al iets ingevuld, dan niets overschrijven (knop blijft).
    var b = x.d.equity_bridge, knop = doelEl.querySelector('button[onclick="finEqNeemOver(this)"]');
    var v = function (id) { var e = document.getElementById(id); return e ? String(e.value).trim() : null; };
    if (b && b.aantal_goedgekeurd && !(b.ontbreekt || []).length && knop && v('dv-nettoschuld') === '0' && v('dv-debtlike') === '0' && v('dv-wccorr') === '0') {
      finEqNeemOver(knop);
      knop.insertAdjacentHTML('afterend', ' <span style="color:var(--teal)" data-eq-auto="1">Automatisch overgenomen.</span>');
    }
  });
};
// #91 B1: de goedgekeurde equity bridge als expliciete keuze in het dealvoorstel (nooit automatisch). Overnemen vult de
// velden netto schuld, debt-like en werkkapitaalcorrectie en markeert de netto schuld als afkomstig uit de bridge; wijzigt de
// adviseur het veld daarna, dan vervalt die markering (mna/04).
function finEqHintHtml(d) {
  var b = d && d.equity_bridge;
  if (!b || !b.aantal_goedgekeurd) return '<br><span style="color:var(--red)">Geen goedgekeurde equity bridge: netto schuld, debt-like posten en werkkapitaalcorrectie hieronder zijn handmatige aannames. Keur de equity bridge goed in de fase Financieel.</span>';
  var wc = b.werkkapitaal_correctie === null ? 0 : -b.werkkapitaal_correctie; // dealvoorstelveld: + verlaagt de opbrengst
  return '<br>Goedgekeurde equity bridge: netto schuld <strong>' + finGeld(b.netto_schuld) + '</strong>, debt-like ' + finGeld(b.debt_like) + ', werkkapitaalcorrectie ' + (b.werkkapitaal_correctie === null ? 'niet compleet' : finGeld(b.werkkapitaal_correctie))
    + (b.ontbreekt && b.ontbreekt.length ? ' <span style="color:var(--red)">(onvolledig)</span>' : '')
    + ' <button type="button" class="btn-ghost btn-sm" style="font-size:11px" data-ns="' + Math.round(b.netto_schuld) + '" data-dl="' + Math.round(b.debt_like) + '" data-wc="' + Math.round(wc) + '" onclick="finEqNeemOver(this)">Overnemen in het dealvoorstel</button>';
}
window.finEqNeemOver = function (el) {
  var zet = function (id, v) { var e = document.getElementById(id); if (e) { e.value = v; e.setAttribute('data-bron', 'equitybridge'); e.setAttribute('data-bron-waarde', v); } };
  zet('dv-nettoschuld', el.getAttribute('data-ns')); zet('dv-debtlike', el.getAttribute('data-dl')); zet('dv-wccorr', el.getAttribute('data-wc'));
};


// #91 B5: goedgekeurde waarderingsset als expliciete keuze in het dealvoorstel. Neemt de grondslag (bewezen EBITDA) en het
// midden van de goedgekeurde multiple-bandbreedte (als basis-multiple) en de transactiekosten over; de bovengrens-multiple
// van het prijsmechanisme heeft een andere betekenis en wordt NIET gewijzigd. Verouderde of concept-sets worden niet
// aangeboden; nooit automatisch.
function finWsHintHtml(d) {
  var w = d && d.waarderingsset, b = d && d.waardering_berekend;
  if (!w || !b) return '';
  if (w.status !== 'goedgekeurd') return '<br><span style="color:var(--muted)">Waarderingsset v' + finEsc(w.versie) + ' is nog niet goedgekeurd.</span>';
  if (b.grondslag_bedrag == null || !(b.multiple_midden > 0)) return '<br><span style="color:var(--muted)">Waarderingsset v' + finEsc(w.versie) + ' heeft geen bruikbare grondslag (boekjaar niet meer gereed?).</span>';
  if (b.verouderd) return '<br><span style="color:var(--red)">Waarderingsset v' + finEsc(w.versie) + ' is verouderd (een bron is gewijzigd); keur eerst een nieuwe versie goed.</span>';
  return '<br>Goedgekeurde waarderingsset v' + finEsc(w.versie) + ' (' + finEsc(w.scenario) + ', peildatum ' + finEsc(w.peildatum) + '): grondslag <strong>' + finGeld(b.grondslag_bedrag) + '</strong>, multiple ' + finEsc(String(w.multiple_laag).replace('.', ',') + '–' + String(w.multiple_hoog).replace('.', ',')) + ' (midden ' + finEsc(String(b.multiple_midden).replace('.', ',')) + ')'
    + ' <button type="button" class="btn-ghost btn-sm" style="font-size:11px" data-g="' + Math.round(b.grondslag_bedrag) + '" data-m="' + b.multiple_midden + '" data-tk="' + w.transactiekosten_pct + '" data-v="' + finEsc(w.versie) + '" onclick="finWsNeemOver(this)">Overnemen als grondslag en basis-multiple</button>';
}
window.finWsNeemOver = function (el) {
  var zet = function (id, v) { var e = document.getElementById(id); if (e) { e.value = v; e.setAttribute('data-bron', 'waarderingsset-v' + el.getAttribute('data-v')); e.setAttribute('data-bron-waarde', v); } };
  zet('dv-ebitda-bewezen', el.getAttribute('data-g')); zet('dv-mult-basis', el.getAttribute('data-m')); zet('dv-txkosten', el.getAttribute('data-tk'));
};

// ── KVM-037 criterium 10 (GO Marcel 17-12-2026): beoordelingsstappen per financiële analyse (alleen adviseur) ─────────────────────────
// concept → intern beoordeeld → vrijgegeven. De server (worker/84) bepaalt versie en status uit een vingerafdruk van de
// inhoud; elke inhoudelijke wijziging maakt de analyse weer concept met een nieuwe versie. Vrijgeven geeft koper of verkoper
// nooit toegang: het betekent alleen geschikt voor professioneel gebruik en voor verstrekking door de adviseur buiten KVM.
var FIN_AB = { code: null, stand: {}, laden: {}, bezig: false, melding: null };
var FIN_AB_LABEL = { concept: 'Concept', intern_beoordeeld: 'Intern beoordeeld', vrijgegeven: 'Vrijgegeven voor professioneel gebruik' };
function finAbSync() { if (FIN_AB.code !== S.code) { FIN_AB.code = S.code; FIN_AB.stand = {}; FIN_AB.laden = {}; FIN_AB.melding = null; } }
function finAbVervallen() { FIN_AB.stand = {}; }
function finAbLaad(analyse) {
  finAbSync();
  if (!S.code || !isTussen() || FIN_AB.laden[analyse]) return;
  var code = S.code; FIN_AB.laden[analyse] = true;
  finAntw(fetchMetTimeout(WORKER + '/mna/analyse/beoordeling?code=' + encodeURIComponent(code) + '&analyse=' + encodeURIComponent(analyse), { method: 'GET', headers: finHeaders() }, 30000)).then(function (x) {
    if (FIN_AB.code !== code) return;
    FIN_AB.laden[analyse] = false;
    FIN_AB.stand[analyse] = x.s === 200 && x.d && x.d.ok && x.d.analyses && x.d.analyses[0] ? x.d.analyses[0] : { fout: true };
    finAbTeken(analyse);
  });
}
function finAbDatum(ms) { try { return new Date(ms).toLocaleString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
function finAbBinnen(analyse) {
  var st = FIN_AB.stand[analyse];
  if (!st) return '<span style="color:var(--muted)">Beoordelingsstatus laden…</span>';
  if (st.fout) return '<span style="color:var(--red)">De beoordelingsstatus kon niet worden geladen.</span> <button type="button" class="btn-ghost btn-sm" style="font-size:11px" onclick="finAbOpnieuw(\'' + analyse + '\')">Opnieuw</button>';
  var kleur = st.status === 'vrijgegeven' ? 'var(--teal)' : (st.status === 'intern_beoordeeld' ? 'var(--gold)' : 'var(--muted)');
  var dis = FIN_AB.bezig ? ' disabled' : '';
  // Drie gescheiden stappen (Marcel 17-12): opstellen (concept), beoordelen, vrijgeven. Huidige stap gemarkeerd.
  var stapNr = st.status === 'vrijgegeven' ? 3 : (st.status === 'intern_beoordeeld' ? 2 : 1);
  var stappen = '<div data-testid="fin-ab-stappen" style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px">' + [['1', 'Opstellen'], ['2', 'Beoordelen'], ['3', 'Vrijgeven']].map(function (x, i) {
    var klaar = i + 1 < stapNr || stapNr === 3, nu = i + 1 === stapNr && stapNr !== 3;
    return '<span' + (nu ? ' aria-current="step"' : '') + ' style="padding:1px 7px;border-radius:9px;border:1px solid ' + (klaar ? 'var(--teal)' : (nu ? 'var(--gold)' : 'var(--border)')) + ';color:' + (klaar ? 'var(--teal)' : (nu ? 'var(--gold)' : 'var(--muted)')) + '">' + x[0] + ' ' + x[1] + (klaar ? ' ✓' : '') + '</span>';
  }).join('') + '</div>';
  var h = stappen + '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span data-testid="fin-ab-status" data-status="' + st.status + '" style="font-weight:600;color:' + kleur + '">' + finEsc(FIN_AB_LABEL[st.status] || st.status) + '</span><span style="color:var(--muted)">versie ' + finEsc(st.versie) + '</span>';
  if (st.beoordeeld) h += '<span style="color:var(--sub)">· beoordeeld door ' + finEsc(st.beoordeeld.door) + ' op ' + finEsc(finAbDatum(st.beoordeeld.op)) + '</span>';
  if (st.vrijgegeven) h += '<span style="color:var(--sub)">· vrijgegeven door ' + finEsc(st.vrijgegeven.door) + ' op ' + finEsc(finAbDatum(st.vrijgegeven.op)) + '</span>';
  h += '</div>';
  if (st.opnieuw_beoordelen) h += '<div data-testid="fin-ab-opnieuw" style="color:var(--gold);margin-top:3px">De analyse is gewijzigd na de vorige beoordeling. Beoordeel deze versie opnieuw.</div>';
  if (st.status !== 'vrijgegeven') {
    h += '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:5px"><input type="text" id="fin-ab-opm-' + analyse + '" maxlength="1000" aria-label="Opmerking bij de beoordeling" style="font-size:11px;flex:1;min-width:160px;padding:4px 6px">'
      + (st.status === 'concept'
        ? '<button type="button" class="btn-ghost btn-sm" data-testid="fin-ab-beoordeel" style="font-size:11px" onclick="finAbActie(\'' + analyse + '\',\'intern_beoordeeld\')"' + dis + '>Markeer als intern beoordeeld</button>'
        : '<button type="button" class="btn-ghost btn-sm" data-testid="fin-ab-vrijgeven" style="font-size:11px" onclick="finAbActie(\'' + analyse + '\',\'vrijgegeven\')"' + dis + '>Vrijgeven voor professioneel gebruik</button>')
      + '</div><div style="color:var(--muted);margin-top:2px">Opmerking (optioneel) wordt bij de beoordeling vastgelegd.</div>';
  }
  if (FIN_AB.melding && FIN_AB.melding.analyse === analyse) h += '<div style="margin-top:4px;color:' + (FIN_AB.melding.soort === 'ok' ? 'var(--teal)' : 'var(--red)') + '">' + finEsc(FIN_AB.melding.tekst) + '</div>';
  // Of beoordelaar en vrijgever dezelfde persoon zijn, bepaalt de server op intern gebruikers-ID (nooit op naam).
  if (st.vrijgegeven && st.zelfde_persoon === true) h += '<div data-testid="fin-ab-zelfde" style="color:var(--sub);margin-top:3px">Beoordeeld en vrijgegeven door dezelfde persoon.</div>';
  else if (st.vrijgegeven && st.zelfde_persoon === null) h += '<div data-testid="fin-ab-zelfde-onbekend" style="color:var(--sub);margin-top:3px">Niet vast te stellen of beoordeling en vrijgave door dezelfde persoon zijn gedaan (ingelogd met de dossiercode).</div>';
  h += '<div style="color:var(--muted);margin-top:4px">Vrijgeven betekent: geschikt voor professioneel gebruik en voor verstrekking door jou, buiten KVM. Koper en verkoper krijgen geen toegang.</div>';
  if (st.historie && st.historie.length) h += '<details style="margin-top:4px"><summary style="cursor:pointer;color:var(--sub)">Historie (' + st.historie.length + ')</summary><ul style="margin:.3rem 0 0 1.1rem">'
    + st.historie.map(function (r) { return '<li>Versie ' + finEsc(r.versie) + ': ' + finEsc(FIN_AB_LABEL[r.status] || r.status) + ' door ' + finEsc(r.door) + ' op ' + finEsc(finAbDatum(r.op)) + (r.opmerking ? ' · ' + finEsc(r.opmerking) : '') + '</li>'; }).join('') + '</ul></details>';
  return h;
}
function finAbHtml(analyse) {
  if (!isTussen() || !S.code) return '';
  finAbSync();
  if (!FIN_AB.stand[analyse]) setTimeout(function () { finAbLaad(analyse); }, 0);
  return '<div class="kvm-ab" id="fin-ab-' + analyse + '" data-testid="fin-ab" data-analyse="' + analyse + '" style="font-size:11px;border:1px solid var(--border);border-radius:var(--r);padding:6px 10px;margin:.3rem 0 .6rem">' + finAbBinnen(analyse) + '</div>';
}
function finAbTeken(analyse) { var el = document.getElementById('fin-ab-' + analyse); if (el) el.innerHTML = finAbBinnen(analyse); }
function finAbOpnieuw(analyse) { delete FIN_AB.stand[analyse]; finAbTeken(analyse); finAbLaad(analyse); }
function finAbActie(analyse, actie) {
  var st = FIN_AB.stand[analyse];
  if (FIN_AB.bezig || !st || !st.hash) return;
  var opmEl = document.getElementById('fin-ab-opm-' + analyse), code = S.code;
  FIN_AB.bezig = true; FIN_AB.melding = null; finAbTeken(analyse);
  finAntw(fetchMetTimeout(WORKER + '/mna/analyse/beoordeel', { method: 'POST', headers: finHeaders(), body: JSON.stringify({ code: code, analyse: analyse, actie: actie, hash: st.hash, opmerking: opmEl ? opmEl.value : '' }) }, 30000)).then(function (x) {
    FIN_AB.bezig = false;
    if (FIN_AB.code !== code) return;
    if (x.s === 200 && x.d && x.d.ok && x.d.stand) { FIN_AB.stand[analyse] = x.d.stand; FIN_AB.melding = { analyse: analyse, soort: 'ok', tekst: actie === 'vrijgegeven' ? 'Vrijgegeven voor professioneel gebruik.' : 'Vastgelegd als intern beoordeeld.' }; }
    else {
      if (x.d && x.d.stand) FIN_AB.stand[analyse] = x.d.stand;
      FIN_AB.melding = { analyse: analyse, soort: 'fout', tekst: x.s === 0 ? 'Geen verbinding met de server; er is niets vastgelegd.' : ((x.d && x.d.error) || ('Niet gelukt (HTTP ' + x.s + ').')) };
    }
    finAbTeken(analyse);
  });
}
// Welke analyse staat op het scherm (voor de status op de afdruk): het actieve tabblad van het financiële paneel, anders het
// waarderingsscherm. Geen analyse in beeld → null.
function finAbHuidige() {
  if (document.getElementById('fin-panel')) return FIN.tab || 'analyse';
  if (S.screen === 'waardering') return 'waardering';
  return null;
}
// Statusregel voor afdruk, PDF en CSV. Een concept staat herkenbaar als concept op papier.
function finAbPrintRegel(analyse) {
  var st = analyse && FIN_AB.code === S.code ? FIN_AB.stand[analyse] : null;
  if (!st || st.fout) return 'Status: onbekend (niet beoordeeld vastgesteld). Behandel als concept.';
  var r = 'Status van de actuele analyse: ' + (st.status === 'concept' ? 'CONCEPT (nog niet beoordeeld)' : FIN_AB_LABEL[st.status]) + ' · ' + (FIN_AB_LABEL_ANALYSE[analyse] || analyse) + ' · versie ' + st.versie;
  if (st.beoordeeld) r += ' · beoordeeld door ' + st.beoordeeld.door + ' op ' + finAbDatum(st.beoordeeld.op);
  if (st.vrijgegeven) r += ' · vrijgegeven door ' + st.vrijgegeven.door + ' op ' + finAbDatum(st.vrijgegeven.op);
  return r;
}
var FIN_AB_LABEL_ANALYSE = { analyse: 'Analyse en normalisatie', prognose: 'Forecast en scenario', werkkapitaal: 'Werkkapitaal en OHW', equity: 'Equity Bridge', onderhandeling: 'Onderhandeling equity bridge', waardering: 'Waardering', structuur: 'Transactie- en betalingsstructuur' };
window.finAbHtml = finAbHtml; window.finAbHuidige = finAbHuidige; window.finAbPrintRegel = finAbPrintRegel; window.finAbVervallen = finAbVervallen;
