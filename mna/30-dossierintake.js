// KVM-027 (18-12-2026): Slimme dossierintake. De adviseur kiest bestanden, een map of een ZIP; de browser pakt uit, berekent per
// bestand de SHA-256 en stuurt ALLEEN naam, pad, grootte en hash naar /mna/intake/plan (nooit de inhoud). Het antwoord is een
// voorstel: soort/fase, entiteit, dubbelen, mogelijke nieuwe versies, ontbrekende informatie en vooraf of externe AI nodig is
// en wat dat ongeveer kost. Pas na bevestiging gaat elk bestand via de bestaande uploadroute (uploadDocument): daar gebeuren
// de AI-extractie, conflictdetectie en versiebeheer. Onzeker = de adviseur kiest zelf; er wordt nooit stilzwijgend gekozen.
var KVM_INTAKE = { bestanden: [], plan: null, bezig: false };
var KVM_INTAKE_FASES = [['financieel', 'Financieel'], ['commercieel', 'Commercieel'], ['partner', 'Partners en personeel'], ['compliance', 'Compliance'], ['it', 'IT'], ['juridisch', 'Juridisch en fiscaal'], ['strategisch', 'Strategisch']];

// Selectie, voorstel en verwerking horen bij precies één dossier en één geopende intake. Verandert een van beide, dan stopt alles.
function kvmIntakeGeldig(I, code) { return KVM_INTAKE === I && !!code && S.code === code && isTussen(); }
function kvmIntakeStop(I) { if (I && KVM_INTAKE !== I) return; KVM_INTAKE = { bestanden: [], plan: null, bezig: false }; var el = document.getElementById('kvm-intake-overlay'); if (el) el.remove(); toast('De dossierintake is gestopt: u werkt niet meer in hetzelfde dossier.', 'warn'); }

function kvmIntakeHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
async function kvmIntakeSha(file) { return kvmIntakeHex(await crypto.subtle.digest('SHA-256', await file.arrayBuffer())); }

// Minimale ZIP-lezer (centrale directory; opgeslagen en deflate). Alleen in de browser, niets gaat naar de server.
async function kvmIntakeZipUitpakken(zipFile) {
  var buf = await zipFile.arrayBuffer(), dv = new DataView(buf), u8 = new Uint8Array(buf), uit = [];
  var eocd = -1;
  for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
  if (eocd < 0) throw new Error('Geen geldig ZIP-bestand');
  var n = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true);
  if (n > 2000) throw new Error('Te veel bestanden in de ZIP (maximaal 2000)');
  for (var k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    var flag = dv.getUint16(p + 8, true), meth = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    var nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    var naam = new TextDecoder(flag & 0x800 ? 'utf-8' : 'utf-8').decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + el + cl;
    if (/\/$/.test(naam) || /^__MACOSX\//.test(naam) || /(^|\/)\.[^/]*$/.test(naam)) continue; // mappen en verborgen bestanden
    if (usize > 100 * 1024 * 1024) { uit.push({ naam: naam, fout: 'Groter dan 100 MB, overgeslagen' }); continue; }
    var ln = dv.getUint16(lo + 26, true), le = dv.getUint16(lo + 28, true), start = lo + 30 + ln + le, data = u8.subarray(start, start + csize), bytes;
    if (flag & 1) { uit.push({ naam: naam, fout: 'Met wachtwoord beveiligd, overgeslagen' }); continue; }
    if (meth === 0) bytes = data;
    else if (meth === 8 && typeof DecompressionStream === 'function') { bytes = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
    else { uit.push({ naam: naam, fout: 'Compressiemethode niet ondersteund' }); continue; }
    uit.push({ naam: naam, bytes: bytes });
  }
  return uit;
}

function kvmIntakeOpen() {
  if (typeof isKoper === 'function' && isKoper()) return;
  if (!S.code || !isTussen()) { toast('Slimme dossierintake is voor de adviseur.', 'warn'); return; }
  KVM_INTAKE = { bestanden: [], plan: null, bezig: false, code: S.code };
  var el = document.getElementById('kvm-intake-overlay');
  if (!el) { el = document.createElement('div'); el.id = 'kvm-intake-overlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:2rem 1rem'; document.body.appendChild(el); }
  kvmIntakeRender();
}
function kvmIntakeSluit() { var el = document.getElementById('kvm-intake-overlay'); if (el && !KVM_INTAKE.bezig) el.remove(); }

function kvmIntakeRender() {
  var el = document.getElementById('kvm-intake-overlay'); if (!el) return;
  var P = KVM_INTAKE.plan, h = '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);max-width:1100px;width:100%;padding:1.25rem 1.5rem;color:var(--text)">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem"><h2 style="margin:0;font-size:1.15rem">Slimme dossierintake</h2><button class="btn btn-ghost btn-sm" onclick="kvmIntakeSluit()"' + (KVM_INTAKE.bezig ? ' disabled' : '') + '>Sluiten</button></div>';
  if (!P) {
    h += '<p style="font-size:13px;color:var(--muted);margin:.6rem 0">Kies bestanden, een hele map of een ZIP. Uw bestanden blijven in uw browser; voor het voorstel gaan alleen bestandsnaam, mapnaam, grootte en een controlegetal naar de server. Daarna beslist u wat er gebeurt.</p>';
    h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin:.8rem 0">'
      + '<label class="btn btn-teal btn-sm" style="cursor:pointer">Bestanden kiezen<input type="file" multiple style="display:none" onchange="kvmIntakeKies(this.files,false)"></label>'
      + '<label class="btn btn-ghost btn-sm" style="cursor:pointer">Map kiezen<input type="file" webkitdirectory multiple style="display:none" onchange="kvmIntakeKies(this.files,true)"></label>'
      + '<label class="btn btn-ghost btn-sm" style="cursor:pointer">ZIP kiezen<input type="file" accept=".zip,application/zip" style="display:none" onchange="kvmIntakeKies(this.files,false)"></label></div>';
    h += '<div style="margin:.5rem 0"><label style="font-size:12px;color:var(--muted)">Transactievorm (voor de lijst met ontbrekende informatie): <select id="kvm-intake-vorm" style="font-size:12px"><option value="">Niet gekozen</option><option value="aandelen">Aandelentransactie</option><option value="activa_passiva">Activa/passiva-transactie</option></select></label></div>';
    h += '<div id="kvm-intake-status" style="font-size:12px;color:var(--muted)">' + (KVM_INTAKE.melding ? esc(KVM_INTAKE.melding) : '') + '</div>';
  } else {
    var s = P.samenvatting || {};
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:.7rem 0;font-size:12px">'
      + '<span class="badge">' + s.totaal + ' bestanden</span><span class="badge">' + s.herkend + ' herkend</span><span class="badge">' + s.handmatig + ' zelf te kiezen</span>'
      + '<span class="badge">' + s.dubbel + ' dubbel</span><span class="badge">' + s.mogelijke_versies + ' mogelijke nieuwe versie</span></div>';
    var ai = P.ai || {}, k = ai.kosten_eur || {};
    h += '<div style="border:1px solid var(--border);border-left:3px solid ' + (ai.toegestaan ? 'var(--gold)' : 'var(--teal)') + ';padding:.6rem .8rem;margin:.6rem 0;font-size:12px"><strong>Externe AI</strong><br>' + esc(ai.uitleg || '')
      + (ai.toegestaan ? '<br>Documenten die AI zouden krijgen: <strong>' + ai.documenten_met_externe_ai + '</strong>. Geschatte kosten: <strong>€ ' + (k.min || 0).toFixed(2) + ' tot € ' + (k.max || 0).toFixed(2) + '</strong> (' + esc((k.per_document && k.per_document.bron) || '') + ').<br>'
        + '<label style="cursor:pointer"><input type="checkbox" id="kvm-intake-alleenbewaren" onchange="KVM_INTAKE.alleenBewaren=this.checked" ' + (KVM_INTAKE.alleenBewaren ? 'checked' : '') + '> Alleen bewaren en koppelen, de inhoud niet door AI laten uitlezen</label>' : '') + '</div>';
    if ((P.ontbreekt || []).length) h += '<div style="border:1px solid var(--border);padding:.6rem .8rem;margin:.6rem 0;font-size:12px"><strong>Nog te leveren of te controleren</strong><ul style="margin:.3rem 0 0 1.1rem">' + P.ontbreekt.map(function (o) { return '<li>' + esc(o.wat) + '</li>'; }).join('') + '</ul></div>';
    h += '<div style="overflow:auto;max-height:46vh"><table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr style="text-align:left;position:sticky;top:0;background:var(--card)"><th></th><th>Bestand</th><th>Onderdeel</th><th>Entiteit</th><th>Opmerking</th></tr></thead><tbody>';
    (P.regels || []).forEach(function (r, i) {
      var b = KVM_INTAKE.bestanden[i] || {}, opm = [];
      if (!r.leesbaar) opm.push('Type niet ondersteund, wordt niet verwerkt');
      if (r.duplicaat) opm.push(r.duplicaat.soort === 'bestaat_al' ? 'Staat al in het dossier (zelfde inhoud)' : 'Dubbel in deze selectie');
      if (r.versie) opm.push('Mogelijk een nieuwe versie van een bestaand document');
      if (r.zekerheid === 'laag') opm.push(esc(r.label));
      // Twijfel wordt nooit stilzwijgend overgenomen: bij lage zekerheid staat het voorstel er zichtbaar bij, met een knop om het te bevestigen.
      if (r.leesbaar && !r.duplicaat && !(KVM_INTAKE.bestanden[i] || {}).fout && r.entiteit_zekerheid === 'laag' && r.entiteit_id && !(KVM_INTAKE.bestanden[i] || {}).entiteit) {
        var en = ((typeof S !== 'undefined' && S._entiteiten) || []).filter(function (e) { return e.id === r.entiteit_id; })[0];
        if (en) opm.push('Voorstel entiteit: <strong>' + esc(en.naam) + '</strong> (controleer) <button type="button" class="btn btn-ghost btn-sm" data-intake-bevestig-ent="' + i + '" onclick="kvmIntakeBevestigEntiteit(' + i + ')">Bevestigen</button>');
      }
      if (r.leesbaar && !r.duplicaat && !(KVM_INTAKE.bestanden[i] || {}).fout && r.zekerheid === 'laag' && r.fase_id && !(KVM_INTAKE.bestanden[i] || {}).fase) {
        var fn = (KVM_INTAKE_FASES.filter(function (f) { return f[0] === r.fase_id; })[0] || [])[1];
        if (fn) opm.push('Voorstel onderdeel: <strong>' + esc(fn) + '</strong> (controleer) <button type="button" class="btn btn-ghost btn-sm" data-intake-bevestig-fase="' + i + '" onclick="kvmIntakeBevestigFase(' + i + ')">Bevestigen</button>');
      }
      if (r.zekerheid === 'geen') opm.push('Niet herkend: kies zelf een onderdeel');
      if (b.fout) opm.push(esc(b.fout));
      var aan = b.aan, fase = b.fase || '', kan = r.leesbaar && !b.fout;
      h += '<tr style="border-top:1px solid var(--border)"><td><input type="checkbox" ' + (aan ? 'checked ' : '') + (kan ? '' : 'disabled ') + 'onchange="KVM_INTAKE.bestanden[' + i + '].aan=this.checked"></td>'
        + '<td title="' + esc(r.pad) + '">' + esc(r.naam) + (r.pad ? '<div style="color:var(--muted);font-size:11px">' + esc(r.pad) + '</div>' : '') + '</td>'
        + '<td><select' + (kan ? '' : ' disabled') + ' onchange="KVM_INTAKE.bestanden[' + i + '].fase=this.value;KVM_INTAKE.bestanden[' + i + '].aan=!!this.value;kvmIntakeRender()"><option value="">Kies…</option>' + KVM_INTAKE_FASES.map(function (f) { return '<option value="' + f[0] + '"' + (fase === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select>' + (r.zekerheid === 'hoog' ? '<div style="color:var(--muted);font-size:11px">' + esc(r.label) + (r.boekjaar_hint ? ' ' + r.boekjaar_hint : '') + '</div>' : '') + '</td>'
        + '<td><select onchange="KVM_INTAKE.bestanden[' + i + '].entiteit=this.value"><option value="">Automatisch herkennen</option><option value="__GROEP__"' + (b.entiteit === '__GROEP__' ? ' selected' : '') + '>Groep (geconsolideerd)</option>' + (S._entiteiten || []).map(function (e) { return '<option value="' + esc(e.id) + '"' + (b.entiteit === e.id ? ' selected' : '') + '>' + esc(e.naam) + '</option>'; }).join('') + '</select></td>'
        + '<td style="color:var(--muted)">' + opm.join('. ') + (r.versie && r.versie.mogelijk_nieuwe_versie_van ? '<br><label style="cursor:pointer"><input type="checkbox" ' + (b.vervang ? 'checked ' : '') + 'onchange="KVM_INTAKE.bestanden[' + i + '].vervang=this.checked"> Vervangt het bestaande document (oude versie blijft bewaard)</label>' : '') + '</td></tr>';
    });
    h += '</tbody></table></div>';
    h += '<div id="kvm-intake-status" style="font-size:12px;color:var(--muted);margin:.6rem 0"></div>';
    h += '<div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn btn-ghost btn-sm" onclick="KVM_INTAKE.plan=null;kvmIntakeRender()"' + (KVM_INTAKE.bezig ? ' disabled' : '') + '>Andere selectie</button><button class="btn btn-teal btn-sm" onclick="kvmIntakeVerwerk()"' + (KVM_INTAKE.bezig ? ' disabled' : '') + '>Verwerk geselecteerde bestanden</button></div>';
  }
  el.innerHTML = h + '</div>';
}

function kvmIntakeBevestigEntiteit(i) { var r = KVM_INTAKE.plan && KVM_INTAKE.plan.regels[i], b = KVM_INTAKE.bestanden[i]; if (!r || !b || !r.entiteit_id) return; b.entiteit = r.entiteit_id; kvmIntakeRender(); }
function kvmIntakeBevestigFase(i) { var r = KVM_INTAKE.plan && KVM_INTAKE.plan.regels[i], b = KVM_INTAKE.bestanden[i]; if (!r || !b || !r.fase_id) return; b.fase = r.fase_id; b.aan = !!(r.leesbaar && !r.duplicaat && !b.fout); kvmIntakeRender(); }
async function kvmIntakeKies(lijst, uitMap) {
  var I = KVM_INTAKE, code = I.code, ronde = I.ronde = (I.ronde || 0) + 1;
  var actueel = function () { return kvmIntakeGeldig(I, code) && I.ronde === ronde; };
  var st = function (t) { if (!actueel()) return; var e = document.getElementById('kvm-intake-status'); if (e) e.textContent = t; };
  if (!kvmIntakeGeldig(I, code)) { kvmIntakeStop(I); return; }
  try {
    var items = [], bron = Array.prototype.slice.call(lijst || []);
    for (var i = 0; i < bron.length; i++) {
      var f = bron[i];
      if (/\.zip$/i.test(f.name)) {
        st('ZIP uitpakken…');
        var uit = await kvmIntakeZipUitpakken(f);
        uit.forEach(function (u) { var delen = u.naam.split('/'), naam = delen.pop(); items.push(u.fout ? { naam: naam, pad: delen.join('/'), fout: u.fout } : { naam: naam, pad: delen.join('/'), file: new File([u.bytes], naam) }); });
      } else {
        var pad = uitMap && f.webkitRelativePath ? f.webkitRelativePath.split('/').slice(0, -1).join('/') : '';
        items.push({ naam: f.name, pad: pad, file: f });
      }
    }
    if (!items.length) { st('Geen bestanden gevonden.'); return; }
    if (items.length > 300) { st('Maximaal 300 bestanden per keer; u koos er ' + items.length + '. Splits de selectie.'); return; }
    st('Controlegetallen berekenen (' + items.length + ' bestanden)…');
    for (var j = 0; j < items.length; j++) if (items[j].file) { items[j].grootte = items[j].file.size; items[j].sha256 = await kvmIntakeSha(items[j].file); } else { items[j].grootte = 0; items[j].sha256 = '0'.repeat(64); }
    var vormEl = document.getElementById('kvm-intake-vorm'), vorm = vormEl && vormEl.value ? vormEl.value : null;
    if (!actueel()) { if (!kvmIntakeGeldig(I, code)) kvmIntakeStop(I); return; }
    st('Voorstel opvragen…');
    var res = await fetchMetTimeout(WORKER + '/mna/intake/plan', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': code }, body: JSON.stringify({ code: code, transactievorm: vorm, bestanden: items.map(function (x) { return { naam: x.naam, pad: x.pad, grootte: x.grootte, sha256: x.sha256 }; }) }) }, 60000);
    var j2 = await res.json().catch(function () { return {}; });
    if (!actueel()) { if (!kvmIntakeGeldig(I, code)) kvmIntakeStop(I); return; }
    if (!res.ok || !j2.ok) { st(j2.error || 'Het voorstel kon niet worden opgehaald (' + res.status + ').'); return; }
    KVM_INTAKE.plan = j2;
    KVM_INTAKE.alleenBewaren = !j2.ai.toegestaan; // AI uit: alleen bewaren en koppelen
    KVM_INTAKE.bestanden = items.map(function (x, n) {
      var r = j2.regels[n];
      // Voorstel overnemen alleen bij hoge zekerheid; dubbelen en niet-leesbare bestanden staan standaard uit; twijfel = zelf kiezen.
      return { naam: x.naam, pad: x.pad, file: x.file, fout: x.fout, fase: r.zekerheid === 'hoog' ? r.fase_id : '', entiteit: r.entiteit_zekerheid === 'hoog' ? r.entiteit_id : '', vervang: false, aan: r.zekerheid === 'hoog' && r.leesbaar && !r.duplicaat && !x.fout };
    });
    kvmIntakeRender();
  } catch (e) { st('Mislukt: ' + (e && e.message ? e.message : e)); }
}

async function kvmIntakeVerwerk() {
  if (KVM_INTAKE.bezig) return;
  var I = KVM_INTAKE, code = I.code;
  if (!kvmIntakeGeldig(I, code)) { kvmIntakeStop(I); return; }
  var cb = document.getElementById('kvm-intake-alleenbewaren'); if (cb) KVM_INTAKE.alleenBewaren = cb.checked;
  var kies = [];
  KVM_INTAKE.bestanden.forEach(function (b, i) { if (b.aan && b.file && b.fase && (KVM_INTAKE.plan.regels[i] || {}).leesbaar !== false && !b.fout) kies.push(i); });
  var zonderFase = KVM_INTAKE.bestanden.filter(function (b) { return b.aan && !b.fase; }).length;
  var st = function (t) { var e = document.getElementById('kvm-intake-status'); if (e) e.textContent = t; };
  if (zonderFase) { st('Kies eerst een onderdeel voor ' + zonderFase + ' geselecteerd(e) bestand(en), of vink ze uit.'); return; }
  if (!kies.length) { st('Niets geselecteerd.'); return; }
  KVM_INTAKE.bezig = true; kvmIntakeRender();
  var ok = 0, mis = 0, fases = {}, alleenBewaren = !!I.alleenBewaren; // de keuze bij het starten geldt voor de hele reeks
  for (var n = 0; n < kies.length; n++) {
    var b = KVM_INTAKE.bestanden[kies[n]], r = KVM_INTAKE.plan.regels[kies[n]];
    st('Verwerken ' + (n + 1) + ' van ' + kies.length + ': ' + b.naam);
    try {
      var keuzes = { entiteitId: b.entiteit && b.entiteit !== '__GROEP__' ? b.entiteit : '', dubbeleCheck: false, alleenBewijsstuk: alleenBewaren };
      if (b.entiteit === '__GROEP__') keuzes.groepsdocument = true;
      var vervangt = b.vervang && r.versie && r.versie.mogelijk_nieuwe_versie_van ? r.versie.mogelijk_nieuwe_versie_van : undefined;
      // De server begrenst uploads (kostenbescherming, 15 per minuut per verbinding): maximaal 12 per minuut starten, en bij
      // een melding "Te veel verzoeken" één keer een minuut wachten en opnieuw proberen (nooit stilzwijgend overslaan).
      var uit = null;
      for (var poging = 0; poging < 2; poging++) {
        var nu = Date.now(); KVM_INTAKE.starts = (KVM_INTAKE.starts || []).filter(function (t) { return nu - t < 60000; });
        if (KVM_INTAKE.starts.length >= 12) { var wacht = 61000 - (nu - KVM_INTAKE.starts[0]); st('Even wachten (' + Math.ceil(wacht / 1000) + ' s) vanwege de uploadlimiet… ' + (n + 1) + ' van ' + kies.length); await new Promise(function (rs) { setTimeout(rs, wacht); }); }
        if (!kvmIntakeGeldig(I, code)) { kvmIntakeStop(I); return; }
        KVM_INTAKE.starts.push(Date.now());
        uit = await uploadDocument(b.fase, b.file, null, vervangt, keuzes);
        if (uit && /Te veel/.test(uit.tekst || '') && poging === 0) { st('Uploadlimiet bereikt, een minuut wachten en opnieuw proberen: ' + b.naam); await new Promise(function (rs) { setTimeout(rs, 62000); }); continue; }
        break;
      }
      fases[b.fase] = 1;
      if (uit && (uit.soort === 'niet_aangeboden' || uit.soort === 'onbekend' || uit.soort === 'mislukt' || uit.soort === 'fout')) { mis++; b.fout = uit.tekst || 'Niet verwerkt'; } else ok++;
    } catch (e) { mis++; b.fout = String(e && e.message || e); }
    b.aan = false;
    if (!kvmIntakeGeldig(I, code)) { kvmIntakeStop(I); return; }
  }
  KVM_INTAKE.bezig = false;
  Object.keys(fases).forEach(function (f) { if (typeof loadDocsForFase === 'function') loadDocsForFase(f); });
  var lijst = null; try { var rr = await fetchMetTimeout(WORKER + '/mna/intake/beoordelen?code=' + encodeURIComponent(code), { headers: { 'x-tussen-key': code } }, 30000); lijst = await rr.json(); } catch (e) { lijst = null; }
  if (!kvmIntakeGeldig(I, code)) { kvmIntakeStop(I); return; }
  kvmIntakeRender();
  st(ok + ' bestand(en) verwerkt' + (mis ? ', ' + mis + ' niet gelukt (zie de opmerkingen)' : '') + (lijst && typeof lijst.aantal === 'number' ? '. Nog te beoordelen in het dossier: ' + lijst.aantal + '.' : '.'));
  if (typeof renderApp === 'function') renderApp();
}
