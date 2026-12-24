// KVM-027 (18-12-2026): organogram en groepsstructuur. Toont het register (worker/75-groepsstructuur.js) als organogram per niveau,
// met voorstel uit documenten, bevestigen, handmatig toevoegen/corrigeren, perimeters (consolidatie, transactie) en koppeling met
// een financiële entiteit. Alleen de adviseur schrijft; alles wat uit documenten komt blijft een voorstel tot bevestiging.
var KVM_ORG = { data: null, fout: '', bezig: false, kSel: {}, rSel: {}, melding: '' };
function kvmOrgApi(body) {
  var opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code }, body: JSON.stringify(Object.assign({ code: S.code }, body)) } : { headers: { 'x-tussen-key': S.code } };
  return fetchMetTimeout(WORKER + '/mna/groepsstructuur' + (body ? '' : '?code=' + encodeURIComponent(S.code)), opt, 60000)
    .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, d: d }; }); });
}
function kvmOrgOpen() {
  if (typeof isTussen === 'function' && !isTussen()) return;
  var el = document.getElementById('kvm-org-overlay');
  if (!el) { el = document.createElement('div'); el.id = 'kvm-org-overlay'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9000;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px'; document.body.appendChild(el); }
  KVM_ORG = { data: null, fout: '', bezig: false, kSel: {}, rSel: {}, melding: '', code: S.code };
  kvmOrgLaad();
}
function kvmOrgSluit() { var el = document.getElementById('kvm-org-overlay'); if (el && !KVM_ORG.bezig) el.remove(); }
// Antwoorden en acties horen bij het dossier waarvoor het scherm is geopend.
function kvmOrgGeldig(o) { return KVM_ORG === o && !!o.code && S.code === o.code; }
function kvmOrgStop() { KVM_ORG = { data: null, fout: '', bezig: false, kSel: {}, rSel: {}, melding: '' }; var el = document.getElementById('kvm-org-overlay'); if (el) el.remove(); }
function kvmOrgLaad() {
  var o = KVM_ORG;
  if (!kvmOrgGeldig(o)) { kvmOrgStop(); return; }
  KVM_ORG.bezig = true; kvmOrgRender();
  kvmOrgApi().then(function (x) { if (!kvmOrgGeldig(o)) { if (KVM_ORG === o) kvmOrgStop(); return; } KVM_ORG.bezig = false; if (x.ok) KVM_ORG.data = x.d; else KVM_ORG.fout = (x.d && x.d.error) || 'Laden mislukt.'; kvmOrgRender(); })
    .catch(function () { if (!kvmOrgGeldig(o)) { if (KVM_ORG === o) kvmOrgStop(); return; } KVM_ORG.bezig = false; KVM_ORG.fout = 'Geen verbinding.'; kvmOrgRender(); });
}
function kvmOrgActie(body, okTekst) {
  var o = KVM_ORG;
  if (!kvmOrgGeldig(o)) { kvmOrgStop(); return Promise.resolve(); }
  if (o.bezig) { o.melding = 'Even wachten: de vorige wijziging wordt nog verwerkt.'; kvmOrgRender(); return Promise.resolve(); }
  KVM_ORG.bezig = true; KVM_ORG.fout = ''; KVM_ORG.melding = ''; kvmOrgRender();
  return kvmOrgApi(body).then(function (x) {
    if (!kvmOrgGeldig(o)) { if (KVM_ORG === o) kvmOrgStop(); return; }
    KVM_ORG.bezig = false;
    if (x.d && x.d.knopen) KVM_ORG.data = x.d;
    if (x.ok) { KVM_ORG.melding = typeof okTekst === 'function' ? okTekst(x.d) : (okTekst || ''); } else KVM_ORG.fout = (x.d && (x.d.error === 'REV_CONFLICT' || x.d.code === 'REV_CONFLICT') ? 'Intussen gewijzigd; het overzicht is ververst.' : (x.d && (x.d.message || x.d.error))) || 'Niet gelukt.';
    kvmOrgRender();
  }).catch(function () { if (!kvmOrgGeldig(o)) { if (KVM_ORG === o) kvmOrgStop(); return; } KVM_ORG.bezig = false; KVM_ORG.fout = 'Geen verbinding; er is niets gewijzigd.'; kvmOrgRender(); });
}
function kvmOrgPer(w) { return w === 1 ? 'binnen' : w === 0 ? 'buiten' : 'onbekend'; }
function kvmOrgRender() {
  var el = document.getElementById('kvm-org-overlay'); if (!el) return;
  var d = KVM_ORG.data, e = esc, h = '<div style="background:var(--card,#fff);color:var(--text,#222);max-width:1100px;width:100%;border-radius:12px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.4)">';
  h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0;font-size:18px">Groepsstructuur en organogram</h2><button type="button" class="btn btn-ghost btn-sm" data-testid="org-sluit" onclick="kvmOrgSluit()">Sluiten</button></div>';
  h += '<p style="font-size:12px;color:var(--sub,#666);margin:.4rem 0 .8rem">Wat uit documenten komt is een voorstel; het wordt pas een gegeven nadat jij het bevestigt. De keuze bij Consolidatie bepaalt welke onderdelen meetellen in de groepscijfers. De keuze bij Transactie is een vastlegging en past waardering of dealvoorstel niet automatisch aan.</p>';
  if (KVM_ORG.fout) h += '<div data-testid="org-fout" style="background:#fdecea;color:#7a1c14;padding:8px 10px;border-radius:8px;font-size:12px;margin-bottom:8px">' + e(KVM_ORG.fout) + '</div>';
  if (KVM_ORG.melding) h += '<div data-testid="org-melding" style="background:#e6f4ef;color:#14503d;padding:8px 10px;border-radius:8px;font-size:12px;margin-bottom:8px">' + e(KVM_ORG.melding) + '</div>';
  if (!d) { el.innerHTML = h + '<p>' + (KVM_ORG.bezig ? 'Laden…' : '') + '</p></div>'; return; }
  var dis = KVM_ORG.bezig ? ' disabled' : '';
  h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">'
    + '<button type="button" class="btn btn-primary btn-sm" data-testid="org-voorstel"' + dis + ' onclick="kvmOrgActie({actie:\'voorstel_overnemen\'},function(x){return (x.toegevoegd||0)+\' voorstel(len) uit de documenten toegevoegd. Controleer en bevestig.\';})">Voorstel uit documenten</button>'
    + '<button type="button" class="btn btn-secondary btn-sm" data-testid="org-bevestig"' + dis + ' onclick="kvmOrgBevestig()">Bevestig geselecteerde</button></div>';
  var kn = d.knopen || [], rel = d.relaties || [], niv = (d.analyse && d.analyse.niveaus) || {}, naam = {};
  kn.forEach(function (k) { naam[k.id] = k.naam; });
  if (!kn.length) h += '<p data-testid="org-leeg" style="font-size:13px">Nog geen structuur vastgelegd. Neem het voorstel uit de documenten over of voeg hieronder een onderdeel toe.</p>';
  var perNiveau = {}; kn.forEach(function (k) { var n = niv[k.id] || 0; (perNiveau[n] = perNiveau[n] || []).push(k); });
  Object.keys(perNiveau).sort(function (a, b) { return a - b; }).forEach(function (n) {
    h += '<div data-testid="org-niveau" style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0;padding-top:8px;border-top:1px dashed var(--border,#ddd)"><div style="width:62px;font-size:10px;color:var(--sub,#777)">Niveau ' + (Number(n) + 1) + '</div>';
    perNiveau[n].forEach(function (k) {
      var bev = k.status === 'bevestigd', houders = rel.filter(function (r) { return r.deelneming_id === k.id; });
      h += '<div data-testid="org-knoop" data-id="' + e(k.id) + '" data-status="' + e(k.status) + '" style="flex:1 1 250px;max-width:340px;border:1px solid ' + (bev ? 'var(--teal-dark,#1f6f5c)' : 'var(--gold-dark,#b8860b)') + ';border-radius:10px;padding:8px 10px;font-size:12px">'
        + '<div style="display:flex;justify-content:space-between;gap:6px"><b>' + e(k.naam) + '</b><label style="font-size:10px"><input type="checkbox" data-kid="' + e(k.id) + '" onchange="KVM_ORG.kSel[this.getAttribute(\'data-kid\')]=this.checked"' + (KVM_ORG.kSel[k.id] ? ' checked' : '') + '> kies</label></div>'
        + '<div style="color:var(--sub,#666)">' + e(k.soort === 'persoon' ? 'Natuurlijk persoon' : (k.rechtsvorm || 'Rechtspersoon')) + (k.kvk ? ' · KvK ' + e(k.kvk) : '') + ' · <span style="color:' + (bev ? 'var(--teal-dark,#1f6f5c)' : 'var(--gold-dark,#b8860b)') + '">' + (bev ? 'bevestigd' : 'voorstel') + '</span>' + (k.beeindigd_op ? ' · beëindigd ' + e(k.beeindigd_op) : '') + '</div>';
      houders.forEach(function (r) { h += '<div style="font-size:11px">' + (r.pct != null ? e(String(r.pct)) + '% ' : '') + 'gehouden door ' + e(naam[r.houder_id] || '?') + '</div>'; });
      if (k.soort === 'rechtspersoon') {
        h += '<div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
          + ['consolidatie', 'transactie'].map(function (p) {
            var w = k['per_' + p];
            return '<label style="font-size:10px">' + (p === 'consolidatie' ? 'Consolidatie' : 'Transactie') + ' <select data-testid="org-per-' + p + '" data-id="' + e(k.id) + '" data-rev="' + e(k.rev) + '" data-p="' + p + '" onchange="kvmOrgPerimeter(this)" style="font-size:10px"><option value="null"' + (w == null ? ' selected' : '') + '>onbekend</option><option value="true"' + (w === 1 ? ' selected' : '') + '>binnen</option><option value="false"' + (w === 0 ? ' selected' : '') + '>buiten</option></select></label>';
          }).join('')
          + '</div><div style="margin-top:4px"><label style="font-size:10px">Cijfers uit <select data-testid="org-entiteit" data-id="' + e(k.id) + '" data-rev="' + e(k.rev) + '" onchange="kvmOrgEntiteit(this)" style="font-size:10px;max-width:170px"><option value="">geen koppeling</option>'
          + (d.entiteiten || []).map(function (en) { return '<option value="' + e(en.id) + '"' + (k.entiteit_id === en.id ? ' selected' : '') + '>' + e(en.naam) + '</option>'; }).join('') + '</select></label></div>';
      }
      h += '<div style="margin-top:4px"><button type="button" class="btn-ghost btn-sm" data-testid="org-knoop-weg" style="font-size:10px;color:var(--red,#b3261e)" onclick="kvmOrgVerwijderKnoop(\'' + e(k.id) + '\')">Verwijderen</button></div></div>';
    });
    h += '</div>';
  });
  if (rel.length) {
    h += '<div style="margin-top:10px;font-size:12px"><b>Relaties</b>';
    rel.forEach(function (r) {
      h += '<div data-testid="org-relatie" style="display:flex;gap:8px;align-items:center;padding:2px 0"><label><input type="checkbox" data-rid="' + e(r.id) + '" onchange="KVM_ORG.rSel[this.getAttribute(\'data-rid\')]=this.checked"' + (KVM_ORG.rSel[r.id] ? ' checked' : '') + '> </label>'
        + e(naam[r.houder_id] || '?') + ' houdt ' + (r.pct != null ? e(String(r.pct)) + '%' : 'een belang') + ' in ' + e(naam[r.deelneming_id] || '?') + ' <span style="color:var(--sub,#777)">(' + (r.status === 'bevestigd' ? 'bevestigd' : 'voorstel') + ')</span>'
        + ' <button type="button" class="btn-ghost btn-sm" style="font-size:10px" onclick="kvmOrgVerwijderRelatie(\'' + e(r.id) + '\')">Verwijderen</button></div>';
    });
    h += '</div>';
  }
  var sig = (d.analyse && d.analyse.signalen) || [];
  if (sig.length) h += '<div data-testid="org-signalen" style="margin-top:10px;font-size:12px;background:#fff7e0;padding:8px 10px;border-radius:8px"><b>Aandachtspunten</b><ul style="margin:.3rem 0 0 1rem;padding:0">' + sig.map(function (s) { return '<li>' + e(s.tekst || s.bericht || s.code) + '</li>'; }).join('') + '</ul></div>';
  h += '<details style="margin-top:12px"><summary style="cursor:pointer;font-size:12px;font-weight:600">Onderdeel of relatie toevoegen</summary><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:end;margin-top:6px;font-size:11px">'
    + '<label>Naam<br><input id="org-n-naam" style="font-size:12px;padding:3px 6px"></label><label>Soort<br><select id="org-n-soort" style="font-size:12px"><option value="rechtspersoon">Rechtspersoon</option><option value="persoon">Natuurlijk persoon</option></select></label>'
    + '<label>Rechtsvorm<br><input id="org-n-rv" size="8" style="font-size:12px;padding:3px 6px"></label><label>KvK<br><input id="org-n-kvk" size="9" style="font-size:12px;padding:3px 6px"></label>'
    + '<button type="button" class="btn btn-secondary btn-sm" data-testid="org-knoop-toevoegen"' + dis + ' onclick="kvmOrgKnoopToevoegen()">Toevoegen</button></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:end;margin-top:8px;font-size:11px"><label>Houder<br><select id="org-r-h" style="font-size:12px">' + kn.map(function (k) { return '<option value="' + e(k.id) + '">' + e(k.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Deelneming<br><select id="org-r-d" style="font-size:12px">' + kn.filter(function (k) { return k.soort === 'rechtspersoon'; }).map(function (k) { return '<option value="' + e(k.id) + '">' + e(k.naam) + '</option>'; }).join('') + '</select></label>'
    + '<label>Percentage<br><input id="org-r-pct" type="number" min="0" max="100" step="0.01" style="width:80px;font-size:12px;padding:3px 6px"></label>'
    + '<button type="button" class="btn btn-secondary btn-sm" data-testid="org-relatie-toevoegen"' + dis + ' onclick="kvmOrgRelatieToevoegen()">Relatie toevoegen</button></div></details>';
  el.innerHTML = h + '</div>';
  if (KVM_ORG.bezig && el.querySelectorAll) el.querySelectorAll('select, input, button:not([data-testid="org-sluit"])').forEach(function (x) { x.disabled = true; });
}
function kvmOrgBevestig() {
  var k = Object.keys(KVM_ORG.kSel).filter(function (x) { return KVM_ORG.kSel[x]; }), r = Object.keys(KVM_ORG.rSel).filter(function (x) { return KVM_ORG.rSel[x]; });
  if (!k.length && !r.length) { KVM_ORG.fout = 'Kies eerst wat je wilt bevestigen.'; kvmOrgRender(); return; }
  KVM_ORG.kSel = {}; KVM_ORG.rSel = {};
  kvmOrgActie({ actie: 'bevestigen', knopen: k, relaties: r }, function (x) { return (x.bevestigd || 0) + ' onderdeel/onderdelen bevestigd.'; });
}
function kvmOrgKnoopVan(id) { return ((KVM_ORG.data && KVM_ORG.data.knopen) || []).filter(function (k) { return k.id === id; })[0]; }
function kvmOrgPerimeter(sel) {
  var k = kvmOrgKnoopVan(sel.getAttribute('data-id')); if (!k) return;
  var per = { juridisch: k.per_juridisch === 1 ? true : k.per_juridisch === 0 ? false : null, economisch: k.per_economisch === 1 ? true : k.per_economisch === 0 ? false : null, consolidatie: k.per_consolidatie === 1 ? true : k.per_consolidatie === 0 ? false : null, transactie: k.per_transactie === 1 ? true : k.per_transactie === 0 ? false : null };
  per[sel.getAttribute('data-p')] = sel.value === 'true' ? true : sel.value === 'false' ? false : null;
  kvmOrgActie({ actie: 'knoop_opslaan', id: k.id, rev: k.rev, soort: k.soort, naam: k.naam, rechtsvorm: k.rechtsvorm, kvk: k.kvk, rsin: k.rsin, beeindigd_op: k.beeindigd_op, toelichting: k.toelichting, perimeters: per }, 'Opgeslagen.');
}
function kvmOrgEntiteit(sel) { kvmOrgActie({ actie: 'entiteit_koppelen', id: sel.getAttribute('data-id'), rev: Number(sel.getAttribute('data-rev')), entiteit_id: sel.value || null }, 'Koppeling opgeslagen.'); }
function kvmOrgVerwijderKnoop(id) { if (!confirm('Dit onderdeel en de relaties ervan verwijderen? De financiële gegevens van de entiteit blijven bestaan.')) return; kvmOrgActie({ actie: 'knoop_verwijderen', id: id }, 'Onderdeel verwijderd.'); }
function kvmOrgVerwijderRelatie(id) { if (!confirm('Deze relatie verwijderen?')) return; kvmOrgActie({ actie: 'relatie_verwijderen', id: id }, 'Relatie verwijderd.'); }
function kvmOrgKnoopToevoegen() {
  var g = function (i) { var x = document.getElementById(i); return x ? x.value.trim() : ''; };
  var soort = g('org-n-soort') || 'rechtspersoon';
  kvmOrgActie({ actie: 'knoop_opslaan', soort: soort, naam: g('org-n-naam'), rechtsvorm: g('org-n-rv'), kvk: soort === 'persoon' ? '' : g('org-n-kvk') }, 'Onderdeel toegevoegd (voorstel tot bevestiging).');
}
function kvmOrgRelatieToevoegen() {
  var g = function (i) { var x = document.getElementById(i); return x ? x.value.trim() : ''; };
  kvmOrgActie({ actie: 'relatie_opslaan', houder_id: g('org-r-h'), deelneming_id: g('org-r-d'), percentage: g('org-r-pct') === '' ? null : g('org-r-pct') }, 'Relatie toegevoegd (voorstel tot bevestiging).');
}
