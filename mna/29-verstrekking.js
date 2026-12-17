// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// KVM-045: tabblad Verstrekkingen bij Kandidaten. Register van teasers en informatiememoranda, het IM verstrekken via een
// beveiligde link, verlengen, intrekken en het inzagelogboek. Alle regels staan in de backend (worker/80); dit scherm toont.
// Alleen geladen en zichtbaar voor de begeleider; gebruikt KD, kdApi en de opmaak van mna/23.
var KV = { code: null, data: null, vorm: null, log: {}, logOpen: null, intrek: null, verleng: null, link: null };
var KV_STATUS = { actief: ['Toegang actief', 'kd-groen'], verlopen: ['Verlopen', 'kd-grijs'], ingetrokken: ['Ingetrokken', 'kd-rood'], gestopt: ['Gestopt', 'kd-grijs'] };
var KV_LINK = { verzonden: 'link verstuurd', mislukt: 'versturen mislukt', bezig: 'bezig met versturen', onzeker: 'verzending onzeker, mogelijk bezorgd' };
function kvTijd(ms) { return ms ? new Date(Number(ms)).toLocaleString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''; }
function kvLaad() {
  var code = S.code;
  return kdApi('GET', '/mna/kandidaten/verstrekking').then(function (r) {
    if (S.code !== code) return;
    KV.code = code; KV.data = r.status === 200 ? r.json : { fout: r.json.error || 'Het verstrekregister kon niet worden geladen (HTTP ' + r.status + ').' };
    kdTeken();
  });
}
function kvVoorwaarden(v) {
  if (v.soort === 'teaser') return 'Persoonlijke link, vaste versie';
  var w = v.voorwaarden || {};
  return ['Code per e-mail', w.watermerk ? 'watermerk' : 'geen watermerk', w.download ? 'downloaden toegestaan' : 'niet downloaden', w.domein ? 'alleen eigen domein' : 'domein vrij'].join(', ');
}
// Ander traject geopend: niets van het vorige laten staan.
function kvTraject() {
  if (KV.code === S.code) return;
  KV = { code: S.code, data: null, vorm: null, log: {}, logOpen: null, intrek: null, verleng: null, link: null }; kvLaad();
}
function kvHtml() {
  kvTraject();
  var d = KV.data;
  if (!d) return '<div class="kd-sub" style="margin-top:.6rem">Laden…</div>';
  if (d.fout) return '<div class="kd-melding kd-rood-bg" role="alert">' + kdEsc(d.fout) + ' <button type="button" class="btn-ghost btn-sm" data-kv="herlaad">Opnieuw laden</button></div>';
  var klaar = ((KD.data && KD.data.kandidaten) || []).filter(function (k) { return !k.afloop && k.nda_getekend_op; });
  var h = '<div class="kd-balk"><button type="button" class="btn btn-sm" data-kv="nieuw"' + (d.im.gereed && klaar.length ? '' : ' disabled') + '>Informatiememorandum verstrekken</button><span class="kd-sub">'
    + (d.im.gereed ? (klaar.length ? 'Vastgestelde versie ' + kdEsc(d.im.versie) + ' is gereed.' : 'Leg eerst bij een kandidaat de getekende NDA met bewijs vast.') : kdEsc(d.im.reden)) + '</span></div>';
  if (KV.vorm) h += kvVormHtml(d, klaar);
  if (!d.verstrekkingen.length) return h + '<div class="kd-leeg">Er is nog niets verstrekt. Een teaser die je vanuit de longlist verstuurt, komt hier vanzelf in te staan.</div>';
  h += '<div class="kd-tabel-wrap"><table class="kd-tabel" data-testid="kv-register"><thead><tr><th>Document</th><th>Ontvanger</th><th>Verstrekt</th><th>Toegang</th><th>Inzage</th><th><span class="sr-only">Acties</span></th></tr></thead><tbody>';
  d.verstrekkingen.forEach(function (v) {
    var s = KV_STATUS[v.status] || [v.status, 'kd-grijs'], im = v.soort === 'im', open = KV.logOpen === v.id;
    h += '<tr data-kv-rij="' + kdEsc(v.id) + '"><td><b>' + (im ? 'Informatiememorandum' : 'Teaser') + '</b><div class="kd-sub">versie ' + kdEsc(v.versie) + '</div></td>'
      + '<td>' + kdEsc(v.kandidaat) + '<div class="kd-sub">' + (v.ontvanger_email ? kdEsc([v.ontvanger_naam, v.ontvanger_email].filter(Boolean).join(' · ')) : 'gegevens verwijderd na bezwaar') + '</div></td>'
      + '<td>' + kdEsc(kvTijd(v.verstrekt_op)) + '<div class="kd-sub">door ' + kdEsc(v.door || 'onbekend') + (v.link ? ' · ' + kdEsc(KV_LINK[v.link.status] || v.link.status) + (v.link.fout ? ' (' + kdEsc(v.link.fout) + ')' : '') : '') + '</div></td>'
      + '<td><span class="kd-label ' + s[1] + '">' + s[0] + '</span><div class="kd-sub">' + (v.ingetrokken_op ? kdEsc(kdDatum(v.ingetrokken_op)) + (v.ingetrokken_door ? ' door ' + kdEsc(v.ingetrokken_door) : '') + (v.intrek_reden ? ': ' + kdEsc(v.intrek_reden) : '') : 'tot en met ' + kdEsc(kdDatum(v.verloopt_op))) + '</div>'
      + '<div class="kd-sub">' + kdEsc(kvVoorwaarden(v)) + '</div>' + (im ? '<div class="kd-sub">NDA getekend ' + kdEsc(kdDatum(v.nda_getekend_op)) + (v.nda_bewijs ? ' (' + kdEsc(v.nda_bewijs) + ')' : '') + '</div>' : '') + '</td>'
      + '<td>' + (im ? (v.inzagen ? v.inzagen + ' keer bekeken' : 'Nog niet bekeken') + (v.downloads ? ', ' + v.downloads + ' keer gedownload' : '') + (v.laatste_inzage ? '<div class="kd-sub">laatst ' + kdEsc(kvTijd(v.laatste_inzage)) + '</div>' : '') : (v.link && v.link.geopend_op ? 'Geopend ' + kdEsc(kdDatum(v.link.geopend_op)) : 'Nog niet geopend')) + '</td>'
      + '<td><div class="kd-acties">' + (!v.ingetrokken_op && im && v.status !== 'gestopt' ? '<button type="button" class="btn-ghost btn-sm" data-kv="verleng" data-id="' + kdEsc(v.id) + '">Verlengen</button>' : '')
      + (im && v.status === 'actief' ? '<button type="button" class="btn-ghost btn-sm" data-kv="link" data-id="' + kdEsc(v.id) + '">Nieuwe link</button>' : '')
      + (v.status === 'actief' || (!v.ingetrokken_op && im) ? '<button type="button" class="btn-ghost btn-sm" data-kv="intrek" data-id="' + kdEsc(v.id) + '">Intrekken</button>' : '')
      + '<button type="button" class="btn-ghost btn-sm" data-kv="log" data-id="' + kdEsc(v.id) + '" aria-expanded="' + open + '">Logboek</button></div></td></tr>';
    var extra = '', knop = function (doe, tekst) { return ' <button type="button" class="btn btn-sm" data-kv="' + doe + '" data-id="' + kdEsc(v.id) + '">' + tekst + '</button> <button type="button" class="btn-ghost btn-sm" data-kv="annuleer">Annuleren</button>'; };
    if (KV.intrek === v.id) extra = '<div class="kd-melding kd-oranje-bg"><label for="kv-reden">Reden van intrekken (optioneel)</label> <input id="kv-reden" maxlength="300">' + knop('intrek-ja', 'Toegang nu intrekken') + '<div class="kd-sub">De link werkt direct niet meer. Wat de ontvanger al heeft gezien of gedownload, is daarmee niet terug te halen.</div></div>';
    if (KV.verleng === v.id) extra = '<div class="kd-melding kd-oranje-bg"><label for="kv-dagen">Toegang vanaf vandaag, aantal dagen</label> <input id="kv-dagen" type="number" min="1" max="90" value="' + kdEsc(d.standaard.geldig_dagen) + '">' + knop('verleng-ja', 'Verlengen') + '</div>';
    if (KV.link === v.id) extra = '<div class="kd-melding kd-oranje-bg">Een nieuwe link sturen naar ' + kdEsc(v.ontvanger_email) + '? De vorige link vervalt zodra de nieuwe is verstuurd.' + knop('link-ja', 'Nieuwe link versturen') + '</div>';
    if (extra) h += '<tr class="kd-detail"><td colspan="6">' + extra + '</td></tr>';
    if (open) { var l = KV.log[v.id]; h += '<tr class="kd-detail"><td colspan="6">' + (!l ? '<div class="kd-sub">Laden…</div>' : l.fout ? '<div class="kd-sub">' + kdEsc(l.fout) + '</div>' : '<ul class="kd-hist" data-testid="kv-log">' + l.map(function (x) { return '<li><span class="kd-sub">' + kdEsc(kvTijd(x.created_at)) + '</span> ' + kdEsc(x.gebeurtenis) + (x.door ? ' · ' + kdEsc(x.door) : '') + '</li>'; }).join('') + '</ul>') + '</td></tr>'; }
  });
  return h + '</tbody></table></div>';
}
function kvVormHtml(d, klaar) {
  var f = KV.vorm, k = klaar.filter(function (x) { return x.id === f.kandidaat_id; })[0] || klaar[0];
  if (!k) return '';
  var st = f.w || d.standaard, vink = function (n, t) { return '<label class="kd-vink"><input type="checkbox" name="' + n + '"' + (st[n] ? ' checked' : '') + '> ' + t + '</label>'; };
  return '<form class="kd-form" id="kv-form" data-testid="kv-form"><div class="kd-titel-klein">Informatiememorandum versie ' + kdEsc(d.im.versie) + ' verstrekken</div><div class="kd-form-rij">'
    + '<label>Kandidaat<select name="kandidaat_id" data-kv-kies>' + klaar.map(function (x) { return '<option value="' + kdEsc(x.id) + '"' + (x.id === k.id ? ' selected' : '') + '>' + kdEsc(x.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Naam ontvanger<input name="ontvanger_naam" required maxlength="120" value="' + kdEsc(f.naam !== undefined ? f.naam : (k.contact_naam || '')) + '"></label>'
    + '<label>E-mailadres ontvanger<input name="ontvanger_email" type="email" required maxlength="200" value="' + kdEsc(f.email !== undefined ? f.email : (k.email || '')) + '"></label>'
    + '<label>Toegang, aantal dagen<input name="geldig_dagen" type="number" min="1" max="90" required value="' + kdEsc(st.geldig_dagen) + '"></label></div>'
    + '<div class="kd-vinken">' + vink('domein', 'Alleen een adres van hetzelfde domein als de contactpersoon') + vink('watermerk', 'Watermerk met naam, e-mailadres en datum') + vink('download', 'Downloaden als pdf en afdrukken toestaan') + '</div>'
    + '<div class="kd-sub">Altijd: een code naar dit e-mailadres voordat het document opent, vastleggen van elke inzage en toegang alleen zolang de link geldig is. Een watermerk en het uitzetten van afdrukken ontmoedigen verspreiding; een schermafbeelding is technisch niet te voorkomen.</div>'
    + '<label class="kd-vink"><input type="checkbox" name="bevestigd" required' + (f.bevestigd ? ' checked' : '') + '> Ik heb de ontvanger en de voorwaarden gecontroleerd en wil het memorandum nu verstrekken</label>'
    + '<div class="kd-balk"><button type="submit" class="btn btn-sm">Beveiligde link versturen</button><button type="button" class="btn-ghost btn-sm" data-kv="annuleer">Annuleren</button></div></form>';
}
function kvSluit() { KV.vorm = KV.intrek = KV.verleng = KV.link = null; }
function kvNa(r, okTekst) {
  KD.bezig = false;
  if (r.status === 200) { kvSluit(); kdMeld('ok', okTekst); } else kdMeld('fout', r.json.error || 'Dat lukte niet (HTTP ' + r.status + ').');
  KV.log = {}; if (KV.logOpen) kvLog(KV.logOpen);
  kdTeken(); if (r.status === 200 || !KV.vorm) kvLaad();
}
function kvMailTekst(m, ok) {
  if (m && m.ok) return ok;
  if (m && m.status === 'onzeker') return 'Vastgelegd, maar het is onzeker of de e-mail is bezorgd. Vraag de ontvanger of de link er is voordat je een nieuwe stuurt.';
  return 'Vastgelegd, maar de e-mail is niet verstuurd' + (m && m.reden ? ' (' + m.reden + ')' : '') + '. Gebruik Nieuwe link om het opnieuw te proberen.';
}
function kvLog(id) { kdApi('GET', '/mna/kandidaten/verstrekking/log?id=' + encodeURIComponent(id)).then(function (r) { KV.log[id] = r.status === 200 ? r.json.log : { fout: 'Het logboek kon niet worden geladen.' }; kdTeken(); }); }
// Aangeroepen door kdKlik; true = afgehandeld.
function kvKlik(t) {
  var a = t.getAttribute('data-kv'), id = t.getAttribute('data-id');
  if (!a) return !!(t.form && t.form.id === 'kv-form'); // vinkjes en knoppen in het formulier regelt het formulier zelf
  if (a === 'herlaad') { KV.data = null; kdTeken(); kvLaad(); return true; }
  if (a === 'annuleer') { kvSluit(); kdTeken(); return true; }
  if (a === 'nieuw') { kvTraject(); kvSluit(); KD.tab = 'verstrekkingen'; KD.melding = null; KV.vorm = { kandidaat_id: t.getAttribute('data-kd-id') }; kdTeken(); return true; }
  if (a === 'log') { KV.logOpen = KV.logOpen === id ? null : id; if (KV.logOpen && !KV.log[id]) kvLog(id); kdTeken(); return true; }
  if (a === 'intrek' || a === 'verleng' || a === 'link') { kvSluit(); KV[a] = id; kdTeken(); return true; }
  var v = KV.data.verstrekkingen.filter(function (x) { return x.id === id; })[0]; if (!v) return true;
  var body = { id: id }, pad = { 'intrek-ja': 'intrekken', 'verleng-ja': 'verlengen', 'link-ja': 'nieuwe-link' }[a];
  if (a === 'intrek-ja') body.reden = document.getElementById('kv-reden').value;
  if (a === 'verleng-ja') { body.dagen = Number(document.getElementById('kv-dagen').value); body.rev = v.rev; }
  if (a === 'link-ja') body.bevestigd = true;
  KD.bezig = true; t.disabled = true;
  kdApi('POST', '/mna/kandidaten/verstrekking/' + pad, body).then(function (r) {
    kvNa(r, a === 'intrek-ja' ? 'Toegang ingetrokken.' : a === 'verleng-ja' ? 'Toegang verlengd.' : kvMailTekst(r.json.mail, 'Nieuwe link verstuurd.'));
  });
  return true;
}
function kvOnthoud(f) {
  KV.vorm = { kandidaat_id: f.kandidaat_id.value, naam: f.ontvanger_naam.value, email: f.ontvanger_email.value, bevestigd: f.bevestigd.checked,
    w: { geldig_dagen: Number(f.geldig_dagen.value), domein: f.domein.checked, watermerk: f.watermerk.checked, download: f.download.checked } };
}
function kvSubmit(e) {
  if (!e.target || e.target.id !== 'kv-form') return false;
  e.preventDefault(); if (KD.bezig) return true;
  var f = e.target.elements; kvOnthoud(f); KD.bezig = true; e.target.querySelector('button[type=submit]').disabled = true;
  kdApi('POST', '/mna/kandidaten/verstrekking/im', { kandidaat_id: KV.vorm.kandidaat_id, ontvanger_naam: KV.vorm.naam, ontvanger_email: KV.vorm.email, voorwaarden: KV.vorm.w, bevestigd: KV.vorm.bevestigd }).then(function (r) {
    if (r.status !== 200 && KV.vorm) KV.vorm.bevestigd = false;
    kvNa(r, kvMailTekst(r.json.mail, 'Beveiligde link verstuurd.'));
    if (r.status === 200) { KD.hist = {}; kdLaad(kdTeken); kdVerversJourney(); }
  });
  return true;
}
document.addEventListener('change', function (e) {
  if (!e.target || !e.target.hasAttribute || !e.target.hasAttribute('data-kv-kies')) return;
  kvOnthoud(e.target.form.elements); var w = KV.vorm.w; KV.vorm = { kandidaat_id: e.target.value, w: w }; kdTeken(); // andere kandidaat: eigen contactpersoon, opnieuw bevestigen
});
// Tussentijds opnieuw tekenen mag niets wissen wat in het formulier is ingevuld.
document.addEventListener('input', function (e) { if (e.target && e.target.form && e.target.form.id === 'kv-form' && !e.target.hasAttribute('data-kv-kies')) kvOnthoud(e.target.form.elements); });
