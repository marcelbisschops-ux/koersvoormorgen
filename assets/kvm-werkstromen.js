// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// N-225 (V094/V102): interactieve werkstroom-startpagina voor de platform-owner. Eén component voor MARILYN (Cockpit > Werkstromen) en later
// IT Service Management. Toont uitsluitend wat de Worker uit het owner-only cockpit-snapshot teruggeeft (blok `werkstromen`, afgeleid uit de MASTER);
// geen eigen telling, geen percentages, geen ETA of eigenaar die niet in de bron staat, geen schrijf- of deployacties.
var KVM_WERKSTROMEN = (function () {
  var FASE_KLEUR = ['#94a3b8', '#2563eb', '#6366f1', '#8b5cf6', '#0d9488', '#d97706', '#16a34a', '#dc2626', '#64748b'];
  var ICOON = Object.assign(Object.create(null), { W01: '&#129514;', W02: '&#128736;', W03: '&#128737;', W04: '&#128182;', W05: '&#128196;', W06: '&#129309;', W07: '&#128269;', W08: '&#127912;', W09: '&#129517;', W10: '&#9993;' });
  var PRIO = { M: 'MUST', S: 'SHOULD', C: 'COULD' };
  // Weergavestand overleeft verversen van de cockpit (tijdgestuurd herladen) en wordt in de URL-hash bewaard (terug-knop, herladen).
  var st = { prio: { M: true, S: true, C: true }, fase: '', alleenGebl: false, zoek: '', sig: '', el: null };

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function stijl() {
    if (document.getElementById('wsx-stijl')) return;
    var s = document.createElement('style'); s.id = 'wsx-stijl';
    s.textContent = [
      '.wsx{padding:1rem 0;width:100%;box-sizing:border-box;color:var(--mid)}',
      '.wsx *{box-sizing:border-box}',
      '.wsx-kop{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:1rem}',
      '.wsx-kop h2{margin:0;font-size:1.25rem;color:var(--head)}',
      '.wsx-chip{font-size:12px;padding:3px 10px;border-radius:99px;border:1px solid currentColor;white-space:nowrap}',
      '.wsx-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:1rem}',
      '.wsx-kpi{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:.8rem 1rem}',
      '.wsx-kpi b{display:block;font-size:1.5rem;color:var(--head);line-height:1.2}',
      '.wsx-kpi span{font-size:12px;color:var(--muted)}',
      '.wsx-filter{display:flex;gap:10px 16px;flex-wrap:wrap;align-items:center;margin-bottom:1rem;font-size:13px}',
      '.wsx-filter label{display:inline-flex;gap:5px;align-items:center;cursor:pointer}',
      '.wsx-filter select,.wsx-filter input[type=search]{font:inherit;padding:5px 8px;border:1px solid var(--border2);border-radius:6px;background:var(--panel);color:var(--mid)}',
      '.wsx-grid{display:grid;gap:14px;grid-template-columns:1fr}',
      '@media(min-width:900px){.wsx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media(min-width:1400px){.wsx-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.wsx-kaart{display:flex;flex-direction:column;gap:8px;text-align:left;font:inherit;color:inherit;background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:1rem 1.1rem;cursor:pointer;width:100%}',
      '.wsx-kaart:hover,.wsx-kaart:focus-visible{border-color:var(--teal);box-shadow:0 0 0 2px var(--teal-bg);outline:none}',
      '.wsx-kaart h3{margin:0;font-size:1rem;color:var(--head);display:flex;gap:8px;align-items:center}',
      '.wsx-kaart .doel{font-size:12.5px;color:var(--mid);line-height:1.45}',
      '.wsx-ic{font-size:1.4rem;width:2.2rem;height:2.2rem;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:var(--teal-bg)}',
      '.wsx-ch{display:flex;gap:6px;flex-wrap:wrap}',
      '.wsx-ch span{font-size:12px;border:1px solid var(--border2);border-radius:6px;padding:2px 7px}',
      '.wsx-bar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--border)}',
      '.wsx-bar i{display:block;height:12px}',
      '.wsx-leg{display:flex;gap:4px 12px;flex-wrap:wrap;font-size:11.5px;color:var(--mid)}',
      '.wsx-leg em{font-style:normal;display:inline-flex;gap:5px;align-items:center}',
      '.wsx-leg em:before{content:"";width:9px;height:9px;border-radius:2px;background:var(--k)}',
      '.wsx-act{font-size:12px;color:var(--muted);line-height:1.4}',
      '.wsx-blok{background:var(--panel);border:1px solid var(--border);border-radius:10px;padding:.9rem 1.1rem;margin-bottom:1rem}',
      '.wsx-blok h4{margin:0 0 .5rem;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}',
      '.wsx-tabel{width:100%;border-collapse:collapse;font-size:12.5px}',
      '.wsx-tabel th{position:sticky;top:0;background:var(--panel);text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:6px 8px;border-bottom:1px solid var(--border2)}',
      '.wsx-tabel code{white-space:nowrap}',
      '.wsx-tabel td{padding:6px 8px;border-bottom:1px solid var(--border);vertical-align:top;overflow-wrap:anywhere}',
      '.wsx-scroll{max-height:62vh;overflow:auto;border:1px solid var(--border);border-radius:8px}',
      '.wsx-terug{font:inherit;font-size:13px;padding:6px 12px;border:1px solid var(--border2);border-radius:8px;background:var(--panel);color:var(--mid);cursor:pointer}',
      '.wsx-terug:hover,.wsx-terug:focus-visible{border-color:var(--teal);outline:none}',
      '.wsx-tag{font-size:11px;padding:1px 7px;border-radius:5px;border:1px solid currentColor;white-space:nowrap}',
      '.wsx-stale{opacity:.55}',
      '.wsx-melding{font-size:13px;padding:.8rem 1rem;border-radius:8px;border:1px solid var(--border2);background:var(--panel);margin-bottom:1rem}',
      '@media(max-width:700px){.wsx-tabel .wsx-kol-s,.wsx-tabel .wsx-kol-a{display:none}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function hashStroom() { var m = /(?:^|[#&])ws=([A-Za-z0-9._-]{1,12})/.exec(location.hash || ''); return m ? m[1] : ''; }
  function zetHash(id) { var nieuw = id ? '#ws=' + id : '#ws='; if (location.hash !== nieuw) location.hash = nieuw.replace(/=$/, '='); }

  function actueelChip(a, gen) {
    var s = a && a.status || 'onbekend';
    var kleur = s === 'actueel' ? '#15803d' : (s === 'verouderd' ? '#b45309' : '#6b7280');
    var uren = a && a.leeftijd_min !== null && a.leeftijd_min !== undefined ? (a.leeftijd_min < 90 ? a.leeftijd_min + ' min' : Math.round(a.leeftijd_min / 60) + ' uur') : '';
    var t = s === 'actueel' ? 'Actueel: bron ' + uren + ' geleden bijgewerkt' : (s === 'verouderd' ? 'Verouderd: bron ' + uren + ' geleden; laatst bekende cijfers, niet als actueel beschouwen' : 'Actualiteit onbekend: laatst bekende cijfers');
    return '<span class="wsx-chip" style="color:' + kleur + '" role="status">' + esc(t) + '</span>';
  }

  function zichtbaar(it) {
    if (!st.prio[it.p]) return false;
    if (st.fase !== '' && String(it.f) !== st.fase) return false;
    if (st.alleenGebl && it.b !== 1) return false;
    var z = st.zoek.trim().toLowerCase();
    if (z && (it.i + ' ' + it.t).toLowerCase().indexOf(z) < 0) return false;
    return true;
  }
  function tel(items, fasen) { var t = new Array(fasen.length).fill(0), p = { M: 0, S: 0, C: 0 }; items.forEach(function (i) { t[i.f]++; p[i.p]++; }); return { f: t, p: p }; }
  function balk(t, fasen, totaal) {
    if (!totaal) return '<div class="wsx-bar" role="img" aria-label="Geen open eisen in deze selectie"></div>';
    var delen = t.map(function (n, k) { return n ? '<i style="width:' + (100 * n / totaal) + '%;background:' + FASE_KLEUR[k] + '" title="' + esc(fasen[k] + ': ' + n) + '"></i>' : ''; }).join('');
    var tekst = t.map(function (n, k) { return n ? fasen[k] + ' ' + n : ''; }).filter(Boolean).join(', ');
    return '<div class="wsx-bar" role="img" aria-label="Open eisen per fase: ' + esc(tekst) + '">' + delen + '</div>';
  }
  function legenda(t, fasen) {
    return '<div class="wsx-leg">' + t.map(function (n, k) { return n ? '<em style="--k:' + FASE_KLEUR[k] + '">' + esc(fasen[k]) + ' ' + n + '</em>' : ''; }).join('') + '</div>';
  }
  function eerstvolgende(items) {
    var kand = items.filter(function (i) { return i.a; });
    var m = kand.filter(function (i) { return i.p === 'M'; })[0] || kand[0];
    return m ? '<b>' + esc(m.i) + ':</b> ' + esc(m.a) : 'Geen eerstvolgende actie vastgelegd in de planningslaag.';
  }

  function selTekst(v) { return v === 'wacht_op_afstemming_Marcel' || v === 'wacht_op_afstemming_Marcel_en_ChatGPT' ? 'wacht op afstemming Marcel en ChatGPT' : String(v || 'onbekend'); }
  function filterBalk() {
    return '<div class="wsx-filter" role="group" aria-label="Filters">'
      + ['M', 'S', 'C'].map(function (p) { return '<label><input type="checkbox" data-wsx-prio="' + p + '"' + (st.prio[p] ? ' checked' : '') + '> ' + PRIO[p] + '</label>'; }).join('')
      + '<label>Fase <select data-wsx-fase><option value="">Alle fasen</option>' + FASEN_OPTIES + '</select></label>'
      + '<label><input type="checkbox" data-wsx-gebl' + (st.alleenGebl ? ' checked' : '') + '> Alleen geblokkeerd</label>'
      + '<label>Zoeken <input type="search" data-wsx-zoek value="' + esc(st.zoek) + '" placeholder="ID of titel" aria-label="Zoek op ID of titel"></label></div>';
  }
  var FASEN_OPTIES = '';

  function overzicht(w, fouten) {
    var k = w.kpi || {}, fasen = w.fasen;
    var h = '<div class="wsx-kpis">'
      + '<div class="wsx-kpi"><b>' + (k.must_live === null || k.must_live === undefined ? 'onbekend' : k.must_live + ' / ' + k.must_totaal) + '</b><span>MUST live of afgerond (MASTER-status; niet gelijk aan gebruikersacceptatie)</span></div>'
      + '<div class="wsx-kpi"><b>' + esc(k.open_eisen) + '</b><span>Open eisen (MUST, SHOULD, COULD) in ' + w.streams.length + ' werkstromen</span></div>'
      + '<div class="wsx-kpi"><b>' + esc(k.geblokkeerd) + '</b><span>Geblokkeerd (wacht op besluit of akkoord)</span></div>'
      + '<div class="wsx-kpi"><b>' + (w.delta ? (w.delta.open_eisen > 0 ? '+' : '') + w.delta.open_eisen : 'n.v.t.') + '</b><span>' + (w.delta ? 'Open eisen sinds ' + esc(w.delta.sinds) + '; MUST live ' + (w.delta.must_live > 0 ? '+' : '') + w.delta.must_live : 'Eerste dagstand: nog geen vergelijking') + '</span></div>'
      + '<div class="wsx-kpi"><b>' + esc(k.roadmap == null ? 'onbekend' : k.roadmap) + '</b><span>ROADMAP, apart gehouden en niet gestart</span></div></div>';
    h += filterBalk();
    h += '<div class="wsx-melding">De balk toont de verdeling van het <b>open</b> werk per fase; afgerond werk zit er niet in. Selectie van de eerste werkstroom: <b>' + esc(selTekst(w.selectiestatus)) + '</b>; deze pagina kiest niet.</div>';
    h += '<div class="wsx-grid">' + w.streams.map(function (s) {
      var items = s.items.filter(zichtbaar), t = tel(items, fasen);
      var gebl = items.filter(function (i) { return i.b === 1; }).length;
      return '<button type="button" class="wsx-kaart" data-wsx-open="' + esc(s.id) + '" aria-label="Open werkstroom ' + esc(s.id + ' ' + s.naam) + '">'
        + '<h3><span class="wsx-ic" aria-hidden="true">' + (ICOON[s.id] || '&#9632;') + '</span><span>' + esc(s.id) + ' ' + esc(s.naam) + '</span></h3>'
        + '<div class="doel">' + esc(s.doel) + '</div>'
        + '<div class="wsx-ch"><span>MUST ' + t.p.M + '</span><span>SHOULD ' + t.p.S + '</span><span>COULD ' + t.p.C + '</span><span><b>' + items.length + '</b> open</span>' + (gebl ? '<span style="color:#dc2626;border-color:#dc2626">' + gebl + ' geblokkeerd</span>' : '') + '</div>'
        + balk(t.f, fasen, items.length) + legenda(t.f, fasen)
        + '<div class="wsx-act"><b>Eerstvolgende actie</b><br>' + eerstvolgende(items.length ? items : s.items) + '</div>'
        + '<div class="wsx-act">Selectie: ' + esc(selTekst(s.selectie)) + '</div></button>';
    }).join('') + '</div>';
    if (w.niet_ingedeeld && w.niet_ingedeeld.length) h += '<div class="wsx-melding" style="border-color:#b45309">Let op: ' + w.niet_ingedeeld.length + ' open eis(en) staan nog in geen werkstroom (nieuw in de MASTER): ' + w.niet_ingedeeld.map(function (i) { return esc(i.i); }).join(', ') + '.</div>';
    return h;
  }

  function detail(w, id) {
    var s = w.streams.filter(function (x) { return x.id === id; })[0];
    if (!s) return '<button type="button" class="wsx-terug" data-wsx-terug>&larr; Terug naar het overzicht</button><div class="wsx-melding" style="margin-top:1rem">Werkstroom <b>' + esc(id) + '</b> bestaat niet in de huidige gegevens.</div>';
    var fasen = w.fasen, items = s.items.filter(zichtbaar);
    var t = tel(items, fasen);
    var h = '<div style="margin-bottom:1rem"><button type="button" class="wsx-terug" data-wsx-terug>&larr; Terug naar het overzicht</button></div>'
      + '<h3 style="margin:.2rem 0 .3rem;font-size:1.15rem;color:var(--head)">' + (ICOON[s.id] || '') + ' ' + esc(s.id + ' ' + s.naam) + '</h3>'
      + '<div style="font-size:13px;margin-bottom:1rem;max-width:900px">' + esc(s.doel) + '</div>'
      + filterBalk()
      + '<div class="wsx-blok"><h4>Stand van het open werk (' + items.length + ' van ' + s.items.length + ' in selectie)</h4>' + balk(t.f, fasen, items.length) + legenda(t.f, fasen)
      + '<div class="wsx-act" style="margin-top:.5rem"><b>Eerstvolgende actie</b><br>' + eerstvolgende(items.length ? items : s.items) + '</div></div>';
    // per fase x prioriteit
    var rijen = fasen.map(function (f, k) { var m = 0, sn = 0, c = 0; items.forEach(function (i) { if (i.f === k) { if (i.p === 'M') m++; else if (i.p === 'S') sn++; else c++; } }); return m + sn + c ? '<tr><td>' + esc(f) + '</td><td>' + m + '</td><td>' + sn + '</td><td>' + c + '</td></tr>' : ''; }).join('');
    h += '<div class="wsx-blok"><h4>Per fase en prioriteit</h4><table class="wsx-tabel"><thead><tr><th>Fase</th><th>MUST</th><th>SHOULD</th><th>COULD</th></tr></thead><tbody>' + (rijen || '<tr><td colspan="4">Geen open eisen in deze selectie.</td></tr>') + '</tbody></table></div>';
    var gebl = s.items.filter(function (i) { return i.b === 1; });
    h += '<div class="wsx-blok"><h4>Blokkades</h4>' + (gebl.length ? '<ul style="margin:0;padding-left:1.1rem;font-size:13px">' + gebl.map(function (i) { return '<li><b>' + esc(i.i) + '</b> ' + esc(i.t) + ': ' + esc(i.s) + '</li>'; }).join('') + '</ul>' : '<div style="font-size:13px">Geen geblokkeerde eisen in deze werkstroom.</div>') + '</div>';
    // clusters (een cluster is een planningsgroepering, geen duplicaat: elk ID staat één keer in de lijst hieronder)
    var cl = Object.create(null); s.items.forEach(function (i) { if (i.c) cl[i.c] = (cl[i.c] || 0) + 1; });
    var namen = Object.create(null); (w.clusters || []).forEach(function (c) { namen[c.id] = c.naam; });
    var cids = Object.keys(cl);
    if (cids.length) h += '<div class="wsx-blok"><h4>Clusters (gedeelde uitvoering, eigen criteria blijven)</h4><div style="font-size:13px">' + cids.map(function (c) { return esc(c) + ' ' + esc(namen[c] || '') + ' (' + cl[c] + ' in deze werkstroom)'; }).join(' &middot; ') + '</div></div>';
    h += '<div class="wsx-blok"><h4>Alle eisen in deze werkstroom (' + items.length + ')</h4><div class="wsx-scroll"><table class="wsx-tabel"><thead><tr><th>ID</th><th>Titel</th><th>Prioriteit</th><th>Fase</th><th class="wsx-kol-s">Status volgens MASTER</th><th class="wsx-kol-a">Eerstvolgende actie</th><th>Cluster</th></tr></thead><tbody>'
      + (items.length ? items.map(function (i) { return '<tr><td><code>' + esc(i.i) + '</code></td><td>' + esc(i.t) + '</td><td>' + esc(PRIO[i.p]) + '</td><td><span class="wsx-tag" style="color:' + FASE_KLEUR[i.f] + '">' + esc(fasen[i.f]) + '</span></td><td class="wsx-kol-s">' + esc(i.s) + '</td><td class="wsx-kol-a">' + esc(i.a || '') + '</td><td>' + esc(i.c) + '</td></tr>'; }).join('') : '<tr><td colspan="7">Geen eisen in deze selectie.</td></tr>')
      + '</tbody></table></div></div>';
    if (s.gereed_sinds_indeling && s.gereed_sinds_indeling.length) h += '<div class="wsx-blok"><h4>Sinds de indeling afgerond (aantoonbaar aan deze werkstroom toegewezen)</h4><div style="font-size:13px">' + s.gereed_sinds_indeling.map(function (i) { return '<code>' + esc(i.i) + '</code> ' + esc(i.t); }).join('<br>') + '<div style="color:var(--muted);margin-top:.4rem">Live of afgerond volgens de MASTER; gebruikersacceptatie door de eigenaar volgt apart.</div></div></div>';
    return h;
  }

  function effectief(d, opts) {
    var a = d.werkstromen_actualiteit || { status: 'onbekend' };
    var push = opts && opts.act && opts.act.status;
    if (push && push !== 'actueel' && a.status === 'actueel') return { status: 'verouderd', leeftijd_min: Math.max(a.leeftijd_min || 0, (opts.act.leeftijd_min || 0)) };
    return a;
  }
  function kopBinnen(d) {
    var w = d.snapshot.werkstromen, act = effectief(d, st.opts);
    var gen = w.gegenereerd_ms ? new Date(w.gegenereerd_ms).toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'onbekend';
    return '<h2>Werkstromen</h2>' + actueelChip(act) + '<span style="font-size:12px;color:var(--muted)">Bron: ' + esc(w.bron) + '; stand ' + esc(gen) + '</span>';
  }
  function kopHtml(d) { return kopBinnen(d); }
  function teken(el, d) {
    var w = d && d.snapshot && d.snapshot.werkstromen;
    if (!w || !Array.isArray(w.streams) || !w.streams.length) {
      el.innerHTML = '<div class="wsx"><div class="wsx-kop"><h2>Werkstromen</h2></div><div class="wsx-melding">De werkstroomgegevens zijn nog niet aangeleverd. Ze komen mee met de volgende Regie-tick en de dagrapportage.</div></div>';
      return;
    }
    stijl();
    FASEN_OPTIES = w.fasen.map(function (f, k) { return '<option value="' + k + '"' + (st.fase === String(k) ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('');
    var act = effectief(d, st.opts);
    var id = hashStroom();
    var stale = act.status !== 'actueel';
    var gen = w.gegenereerd_ms ? new Date(w.gegenereerd_ms).toLocaleString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'onbekend';
    el.innerHTML = '<div class="wsx"><div class="wsx-kop">' + kopBinnen(d) + '</div><div class="wsx-inh' + (stale ? ' wsx-stale' : '') + '">' + (id ? detail(w, id) : overzicht(w)) + '</div></div>';
    koppel(el, d);
  }

  function koppel(el, d) {
    function opnieuw() { teken(el, st.laatste || d); }
    Array.prototype.forEach.call(el.querySelectorAll('[data-wsx-open]'), function (b) { b.addEventListener('click', function () { location.hash = '#ws=' + b.getAttribute('data-wsx-open'); }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-wsx-terug]'), function (b) { b.addEventListener('click', function () { location.hash = '#ws='; }); });
    Array.prototype.forEach.call(el.querySelectorAll('[data-wsx-prio]'), function (c) { c.addEventListener('change', function () { st.prio[c.getAttribute('data-wsx-prio')] = c.checked; opnieuw(); }); });
    var f = el.querySelector('[data-wsx-fase]'); if (f) f.addEventListener('change', function () { st.fase = f.value; opnieuw(); });
    var g = el.querySelector('[data-wsx-gebl]'); if (g) g.addEventListener('change', function () { st.alleenGebl = g.checked; opnieuw(); });
    var z = el.querySelector('[data-wsx-zoek]');
    if (z) z.addEventListener('input', function () { st.zoek = z.value; var pos = z.selectionStart; opnieuw(); var n = el.querySelector('[data-wsx-zoek]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } });
  }

  // Publieke ingang: wordt bij elke (her)tekening van de cockpit aangeroepen. Ongewijzigde gegevens tekenen niet opnieuw (behoudt focus en scrollpositie).
  function sigVan(d) {
    var w = d && d.snapshot && d.snapshot.werkstromen;
    if (!w) return 'leeg';
    return [w.gegenereerd_ms, effectief(d, st.opts).status, Math.floor((((d.werkstromen_actualiteit || {}).leeftijd_min) || 0) / 5), hashStroom()].join('|');
  }
  // Publieke ingang: wordt bij elke (her)tekening van de cockpit aangeroepen (opts.act = actualiteit van de pushketen).
  // Ongewijzigde gegevens tekenen niet opnieuw (behoudt focus en scrollpositie).
  function toon(el, d, opts) {
    st.laatste = d; st.opts = opts || null;
    var sig = sigVan(d);
    if (st.el === el && st.sig === sig && el.firstChild) return;
    // Tijdens typen of kiezen (focus in een veld van deze weergave) niet hertekenen: de gebruiker verliest anders focus en positie.
    if (st.el === el && el.firstChild && el.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName)) {
      // Alleen de statuskop en de dempklasse worden ter plekke bijgewerkt (verouderd blijft nooit groen); de rest volgt zodra de focus het veld verlaat.
      var kopEl = el.querySelector('.wsx-kop'), inh = el.querySelector('.wsx-inh');
      if (kopEl) kopEl.innerHTML = kopHtml(d); if (inh) inh.className = 'wsx-inh' + (effectief(d, st.opts).status !== 'actueel' ? ' wsx-stale' : '');
      st.uitgesteld = true; return;
    }
    st.el = el; st.sig = sig; st.uitgesteld = false;
    teken(el, d);
    if (!el.__wsxFocus) { el.__wsxFocus = true; el.addEventListener('focusout', function () { setTimeout(function () { if (st.uitgesteld && st.laatste && st.el === el && !(el.contains(document.activeElement) && /^(INPUT|SELECT)$/.test(document.activeElement.tagName))) { st.sig = ''; toon(el, st.laatste, st.opts); } }, 0); }); }
    if (!st.hashGebonden) { st.hashGebonden = true; window.addEventListener('hashchange', function () { if (st.el && document.body.contains(st.el) && st.laatste) { teken(st.el, st.laatste); st.sig = sigVan(st.laatste); } }); }
  }
  return { toon: toon, _teken: teken };
})();
