/* © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
   KVM-055 (GO Marcel 16-12-2026): testcentrum voor testers, in de adviseursomgeving (adv.html) en in het dossier (mna.html).
   Verschijnt alleen bij een toegewezen testprogramma. Drie onderdelen: testcockpit (pagina in de werkruimte), een paneel met de
   actuele test, hulp en 'Meld een bevinding' op ieder scherm, en de hulpbot.
   De hulpbot antwoordt eerst ZONDER AI-dienst, uitsluitend met de testopdracht, de handleiding van de eigen rol en vaste
   uitleg, noemt de bron en zegt het als hij iets niet weet. Hij kan geen resultaat wijzigen of goedkeuren.
   Regels, rechten en het verwijderen van codes uit meldingen staan op de server (worker/79); dit bestand toont en roept aan. */
(function (w) {
  'use strict';
  var d = w.document, SLEUTEL = 'kvm_testcentrum', MNA = d.documentElement.getAttribute('data-portaal') === 'mna';
  var TC = { data: null, tab: 'test', open: false, test: null, melding: null, hulp: [], fouten: [], aanvragen: [], concept: null, vuil: {}, beeld: null, bezig: false, sessieVoor: null, filter: 'alle', bev: null };
  var STATUS = { open: ['Nog te doen', 'grijs'], bezig: ['Bezig', 'blauw'], geslaagd: ['Geslaagd', 'groen'], mislukt: ['Mislukt', 'rood'], geblokkeerd: ['Geblokkeerd', 'oranje'], niet_gereed: ['Nog niet beschikbaar (NOT READY)', 'grijs'] };
  function esc(v) { return v === null || v === undefined ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function lees() { try { var s = JSON.parse(w.localStorage.getItem(SLEUTEL) || 'null'); return s && s.tot > Date.now() ? s : null; } catch (e) { return null; } }
  function bewaar(s) { try { if (s) w.localStorage.setItem(SLEUTEL, JSON.stringify(s)); else w.localStorage.removeItem(SLEUTEL); } catch (e) { /* privévenster */ } }
  function werker() { return typeof WORKER !== 'undefined' ? WORKER : (w.KVM_OMGEVING && w.KVM_OMGEVING.worker); }
  function advToken() { return !MNA && typeof G !== 'undefined' && G && G.token ? G.token : ''; }
  function badge(k) { var s = STATUS[k] || STATUS.open; return '<span class="tc-badge tc-' + s[1] + '">' + s[0] + '</span>'; }

  // ── Verkeer ──
  var kaal = w.fetch.bind(w);
  function roep(methode, pad, body, kop, nogmaals) {
    var s = lees(), h = kop || { 'x-test-sessie': s ? s.sessie : '' };
    if (body) h['Content-Type'] = 'application/json';
    var ctl = new AbortController(), klok = setTimeout(function () { ctl.abort(); }, 30000);
    return kaal(werker() + '/mna/testcentrum' + pad, { method: methode, headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', signal: ctl.signal }).then(function (r) {
      clearTimeout(klok);
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && j && j.code === 'TESTSESSIE' && !kop && !nogmaals && advToken()) return openSessie().then(function (ok) { return ok ? roep(methode, pad, body, null, true) : { status: 401, json: j }; });
        return { status: r.status, json: j || {} };
      });
    }).catch(function () { clearTimeout(klok); return { status: 0, json: { error: 'Geen verbinding. Je invoer staat nog in het scherm; probeer het opnieuw.' } }; });
  }
  function openSessie() {
    var tok = advToken(); if (!tok) return Promise.resolve(false);
    return roep('POST', '/sessie', {}, { 'x-gebruiker-token': tok }).then(function (r) {
      if (advToken() !== tok) return false;
      if (r.status !== 200) return false;
      if (!r.json.toegewezen) { bewaar(null); TC.data = null; teken(); return false; }
      var oud = lees(); bewaar({ sessie: r.json.sessie, tot: r.json.tot, actief: oud ? oud.actief : null }); return true;
    });
  }
  function laad() {
    return roep('GET', '/mijn').then(function (r) {
      if (r.status === 200) { TC.data = r.json; var s = lees(); if (s && s.actief && !TC.test) TC.test = s.actief; vangFouten(); teken(); cockpitTeken(); }
      else if (r.status === 401) { TC.data = null; if (MNA) bewaar(null); teken(); }
      return r;
    });
  }
  // Start zodra een adviseur is ingelogd (adv) of er in deze browser al een testsessie is (dossier).
  function bewaak() {
    if (MNA) { if (lees() && !TC.data && !TC.bezig) { TC.bezig = true; laad().then(function () { TC.bezig = false; }); } return; }
    var tok = advToken();
    if (tok === TC.sessieVoor) return;
    TC.sessieVoor = tok; TC.geland = false;
    if (!tok) { bewaar(null); TC.data = null; TC.open = false; TC.hulp = []; TC.vuil = {}; TC.concept = null; TC.beeld = null, TC.beeldOk = false; TC.test = null; teken(); return; }
    openSessie().then(function (ok) { if (ok) laad().then(menu); });
  }

  // ── Foutinformatie: alleen soort, pad zonder kenmerken en status; nooit inhoud, koppen of adresparameters ──
  function pad(u) { try { return new URL(u, w.location.href).pathname.split('/').map(function (x) { return /^[a-z-]{0,30}$/.test(x) ? x : '…'; }).join('/'); } catch (e) { return ''; } }
  function vangFouten() {
    if (TC.vangt) return; TC.vangt = true;
    w.addEventListener('error', function (e) { if (e && e.message) TC.fouten = TC.fouten.concat(String(e.message).slice(0, 200)).slice(-5); });
    w.addEventListener('unhandledrejection', function (e) { TC.fouten = TC.fouten.concat('Niet afgehandeld: ' + String((e && e.reason && e.reason.message) || 'onbekend').slice(0, 180)).slice(-5); });
    var oud = w.fetch;
    w.fetch = function (u, o) {
      var m = (o && o.method) || 'GET', p = pad(typeof u === 'string' ? u : (u && u.url) || '');
      return oud.apply(this, arguments).then(function (r) { if (r && r.status >= 400) TC.aanvragen = TC.aanvragen.concat(m + ' ' + p + ' gaf ' + r.status).slice(-5); return r; },
        function (e) { TC.aanvragen = TC.aanvragen.concat(m + ' ' + p + ' geen verbinding').slice(-5); throw e; });
    };
  }
  // ── Waar is de tester? ──
  function scherm() {
    if (MNA) {
      var st = typeof S !== 'undefined' ? S : {};
      if (st.screen === 'main' && typeof FASES !== 'undefined' && FASES[st.fase]) return 'Dossier, fase ' + FASES[st.fase].title;
      return { login: 'Inloggen dossier', begeleider: 'Dossier, dashboard begeleider', handleiding: 'Handleiding' }[st.screen] || 'Dossier' + (st.screen && st.screen !== 'main' ? ', ' + st.screen : '');
    }
    var v = typeof VIEW !== 'undefined' ? String(VIEW || '') : '', k = v.replace(/^wr-/, ''), naam = '';
    if (typeof WR_MENU !== 'undefined') ['kantoor', 'mijn'].forEach(function (m) { WR_MENU[m].forEach(function (g) { g[1].forEach(function (i) { if (i[0] === k || (v === 'dashboard' && i[0] === 'dashboard')) naam = i[1]; }); }); });
    return naam || { testcentrum: 'Testcentrum', handleiding: 'Handleiding', login: 'Inloggen' }[k] || 'Werkruimte';
  }
  function rol() { if (!MNA) return 'adviseur'; var r = typeof S !== 'undefined' ? S.rol : ''; return r === 'tussenpersoon' ? 'adviseur' : (r === 'verkoper' || r === 'koper') ? r : 'onbekend'; }
  function test(id) { return TC.data ? TC.data.tests.filter(function (t) { return t.id === id; })[0] || null : null; }
  function resultaat(id) { return (TC.data ? TC.data.resultaten.filter(function (r) { return r.test_id === id; })[0] : null) || { test_id: id, status: 'open', stappen: [], notitie: '', werkelijk: '', rev: 0 }; }

  // ── Resultaat opslaan: één tegelijk, zodat snel klikken geen wijziging verliest ──
  var rij = Promise.resolve();
  function zet(id, wijzig) {
    rij = rij.then(function () {
      var r = resultaat(id), n = { test_id: id, status: r.status, stappen: r.stappen, notitie: r.notitie, werkelijk: r.werkelijk, rev: r.rev };
      for (var k in wijzig) n[k] = wijzig[k];
      // Getypte tekst die nog niet is bevestigd gaat altijd mee en blijft staan tot de server hem heeft.
      var v = TC.vuil[id] || {}, mee = {}; for (var q in v) { mee[q] = v[q]; n[q] = v[q]; }
      if (n.status === 'open') n.status = 'bezig';
      return roep('POST', '/resultaat', n).then(function (a) {
        var nieuw = a.json.resultaat;
        if (nieuw) { TC.data.resultaten = TC.data.resultaten.filter(function (x) { return x.test_id !== id; }).concat([nieuw]); if (a.json.voortgang) TC.data.voortgang = a.json.voortgang; }
        if (a.status === 200 && TC.vuil[id]) for (var z in mee) if (TC.vuil[id][z] === mee[z]) delete TC.vuil[id][z];
        TC.melding = a.status === 200 ? { soort: 'ok', tekst: 'Bewaard' } : { soort: 'fout', tekst: a.json.error || 'Opslaan is niet gelukt.' };
        teken(); cockpitTeken(); return a.status === 200;
      });
    });
    return rij;
  }

  // ── Hulpbot: alleen bestaande bronnen ──
  var STOP = ' de het een en of ik je jij mijn is in op van voor met dit dat deze die wat waar hoe moet kan er hier te aan om bij naar als niet wel ook nog zijn heb hebben wordt werkt werken vind vinden doen doe functionaliteit functie scherm ';
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function woorden(s) { return norm(s).split(/[^a-z0-9&]+/).filter(function (x) { return x.length > 2 && STOP.indexOf(' ' + x + ' ') < 0; }).map(function (x) { return x.length > 5 ? x.replace(/(en|es|s|e)$/, '') : x; }); }
  function handleiding() {
    if (TC.hb) return TC.hb;
    var html = '';
    try {
      if (MNA) { html = renderHandleiding(); }
      else { var r = w.render, v = VIEW; w.render = function (h) { html = h; }; try { renderAdvHandleiding(); } finally { w.render = r; VIEW = v; } }
    } catch (e) { /* onderdelen die al zijn opgehaald blijven bruikbaar */ }
    if (typeof html !== 'string' || !html) return [];
    var doc = new DOMParser().parseFromString(html, 'text/html'), uit = [];
    [].forEach.call(doc.querySelectorAll('[data-hb-item]'), function (i) {
      var kop = i.querySelector('[style*="font-weight:600"],[style*="font-weight:700"]:not([style*="border-radius"])'), t = kop ? kop.textContent.trim() : '', alles = i.textContent.replace(/\s+/g, ' ').trim();
      if (alles.length > 20) uit.push({ titel: t, tekst: alles.slice(Math.max(0, t ? alles.indexOf(t) + t.length : 0)).trim() });
    });
    if (uit.length) TC.hb = uit;
    return uit;
  }
  function zoek(vraag, extra) {
    var q = woorden(vraag), x = woorden(extra || ''); if (!q.length) return null;
    var H = handleiding(), df = {}; q.concat(x).forEach(function (t) { df[t] = H.filter(function (i) { return norm(i.titel + ' ' + i.tekst).indexOf(t) >= 0; }).length; });
    var best = null;
    H.forEach(function (i) {
      var ti = norm(i.titel), te = norm(i.tekst), p = 0, raak = 0;
      q.forEach(function (t) { var g = Math.log(1 + H.length / (1 + (df[t] || 0))); if (ti.indexOf(t) >= 0) { p += 3 * g; raak++; } else if (te.indexOf(t) >= 0) { p += g; raak++; } });
      x.forEach(function (t) { if (ti.indexOf(t) >= 0) p += 0.5; });
      if (!best || p > best.punten) best = { punten: p, raak: raak / q.length, item: i };
    });
    if (!best || best.raak < 0.5 || best.punten < 1.5) return null;
    var zinnen = best.item.tekst.split(/(?<=[.!?])\s+/), met = zinnen.map(function (z, n) { var nz = norm(z); return { n: n, p: q.filter(function (t) { return nz.indexOf(t) >= 0; }).length }; }).sort(function (a, b) { return b.p - a.p || a.n - b.n; });
    var start = met[0] && met[0].p ? met[0].n : 0, stuk = zinnen.slice(start, start + 4).join(' ');
    return { titel: best.item.titel, tekst: stuk.length > 700 ? stuk.slice(0, 700).replace(/\s\S*$/, '') + ' …' : stuk, zeker: best.raak >= 0.75 };
  }
  function antwoord(vraag) {
    var v = norm(vraag), t = test(TC.test), r = t ? resultaat(t.id) : null, hier = scherm();
    if (/(keur|markeer|zet|maak).*(goed|geslaagd|af\b|akkoord)|namens mij/.test(v) && !/hoe/.test(v)) return { tekst: 'Dat kan ik niet voor je doen. Alleen jij beoordeelt of een test geslaagd is.', bron: 'Vaste regel' };
    if (/(meld|bevinding|bug|fout door|doorgeven)/.test(v)) return { tekst: 'Klik op Meld een bevinding, rechtsonder op ieder scherm. Vul in waar het over gaat en wat er gebeurde. Scherm, versie en test worden automatisch toegevoegd. Een schermafbeelding helpt. Zorg dat er geen wachtwoord, code of klantgegeven op staat en vink dat aan.', bron: 'Uitleg testcentrum' };
    if (/(verwacht|uitkomst|resultaat|hoort er uit)/.test(v) && t) return { tekst: t.verwacht, bron: 'Test ' + t.id + ', verwacht resultaat' };
    if (/(normaal|hoort dit|klopt dit|is dit goed|bedoeling)/.test(v)) {
      var l = TC.aanvragen.concat(TC.fouten).slice(-1)[0];
      return { tekst: (l ? 'KVM heeft op dit scherm net een technische fout geregistreerd. Dat kan de oorzaak zijn; meld het als bevinding. ' : 'Ik kan niet zien of dit normaal is. ') + (t ? 'Bij deze test hoort: ' + t.verwacht + ' ' : '') + 'Wijkt het af of twijfel je? Meld het dan. Een melding te veel is geen probleem.', bron: t ? 'Test ' + t.id + ', verwacht resultaat' : 'Uitleg testcentrum', onzeker: true };
    }
    if (/(wat moet ik|wat nu|volgende stap|hoe verder|wat kan ik)/.test(v)) {
      if (t) { var s = -1; for (var i = 0; i < t.stappen.length; i++) if (r.stappen.indexOf(i) < 0) { s = i; break; } return { tekst: s < 0 ? 'Je hebt alle stappen gedaan. Vergelijk het resultaat met: ' + t.verwacht + ' Kies daarna zelf Geslaagd of Mislukt.' : 'Stap ' + (s + 1) + ' van ' + t.stappen.length + ': ' + t.stappen[s] + (t.scherm && t.scherm.plek === 'adv' ? ' Met Ga naar het scherm open je de juiste plek.' : ''), bron: 'Test ' + t.id + ' ' + t.titel }; }
      var h = zoek(hier); if (h) return { tekst: h.tekst, bron: 'Handleiding, ' + h.titel, onzeker: !h.zeker };
      return { tekst: 'Je hebt nog geen test gekozen. Open het testcentrum en kies een test.', bron: 'Uitleg testcentrum' };
    }
    var q = woorden(vraag), nog = (TC.data ? TC.data.tests : []).filter(function (x) { return !x.gereed && q.some(function (z) { return z.length > 4 && norm(x.titel).indexOf(z) >= 0; }); })[0], z = zoek(vraag, hier);
    if (nog && (!z || !z.zeker)) return { tekst: nog.titel + ': ' + nog.niet_gereed, bron: 'Testprogramma' };
    if (z) return { tekst: z.tekst, bron: 'Handleiding, ' + z.titel, onzeker: !z.zeker };
    return { tekst: 'Dat weet ik niet. Ik vind hierover niets in de handleiding of in je testopdracht, en ik verzin geen antwoord. Probeer andere woorden, of meld dat deze uitleg ontbreekt.', bron: 'Geen bron gevonden', onzeker: true };
  }

  // ── Paneel ──
  var el = null;
  function teken() {
    if (!TC.data) { if (el) { el.remove(); el = null; } return; }
    if (!el) { el = d.createElement('div'); el.id = 'tc-dok'; d.body.appendChild(el); el.addEventListener('click', klik); el.addEventListener('change', wijzig); el.addEventListener('input', typ); el.addEventListener('submit', verstuur); el.addEventListener('paste', plak); el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { TC.open = false; teken(); } }); }
    var t = test(TC.test), f = d.activeElement, fid = f && el.contains(f) ? f.id : '', sel = fid && f.selectionStart !== undefined ? [f.selectionStart, f.selectionEnd] : null, oud = el.querySelector('.tc-inhoud'), top = oud ? oud.scrollTop : 0;
    el.innerHTML = (TC.open ? paneel(t) : '') + '<div class="tc-balk">' + (t ? '<button type="button" class="tc-knop tc-test" data-tc="test">Test ' + esc(t.id) + '</button>' : '') + (TC.data.omgeving === 'Testomgeving' ? '<button type="button" class="tc-knop" data-tc="post">Testpostvak</button>' : '') + '<button type="button" class="tc-knop" data-tc="hulp">Hulp</button><button type="button" class="tc-knop tc-meld" data-tc="meld">Meld een bevinding</button></div>';
    var nu = el.querySelector('.tc-inhoud'); if (nu && TC.vorigeTab === TC.tab) nu.scrollTop = TC.tab === 'hulp' ? nu.scrollHeight : top; TC.vorigeTab = TC.tab;
    if (fid) { var g = d.getElementById(fid); if (g) { g.focus({ preventScroll: true }); if (sel) try { g.setSelectionRange(sel[0], sel[1]); } catch (e) { /* veldtype zonder selectie */ } } }
  }
  function paneel(t) {
    var kop = { test: 'Testopdracht', hulp: 'Hulp', meld: 'Meld een bevinding', post: 'Testpostvak' }[TC.tab];
    return '<section class="tc-paneel" role="dialog" aria-label="' + kop + '"><header><div><strong>' + kop + '</strong><span>' + esc(scherm()) + ' · ' + esc(TC.data.omgeving) + '</span></div><button type="button" class="tc-sluit" data-tc="sluit" aria-label="Paneel sluiten">&times;</button></header>'
      + (TC.melding ? '<div class="tc-melding tc-' + (TC.melding.soort === 'ok' ? 'groen' : 'rood') + '" role="status">' + esc(TC.melding.tekst) + '</div>' : '')
      + '<div class="tc-inhoud">' + (TC.tab === 'hulp' ? hulpHtml(t) : TC.tab === 'meld' ? meldHtml(t) : TC.tab === 'post' ? postHtml() : testHtml(t)) + '</div></section>';
  }
  // ── KVM-073: testpostvak (alleen in de testomgeving). Laat zien wat er verstuurd zou zijn; er is niets verstuurd. ──
  function laadPost() {
    TC.post = TC.post || { berichten: null, fout: '' };
    return roep('GET', '/postvak').then(function (r) { TC.post = r.status === 200 ? { berichten: r.json.berichten || [], dagen: r.json.dagen, fout: '' } : { berichten: [], fout: (r.json && r.json.error) || 'Het testpostvak kon niet worden geladen.' }; if (TC.tab === 'post') teken(); });
  }
  function leesPost(id) {
    return roep('GET', '/postvak/' + encodeURIComponent(id)).then(function (r) { if (r.status === 200) TC.postBericht = r.json.bericht; else TC.melding = { soort: 'fout', tekst: (r.json && r.json.error) || 'Bericht niet gevonden.' }; teken(); });
  }
  function postDatum(ms) { try { return new Date(ms).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function postHtml() {
    var uitleg = '<p class="tc-klein">In de testomgeving wordt niets echt verstuurd. Hier zie je de berichten die KVM zou hebben verstuurd voor dossiers van je kantoor, zodat je de links erin kunt volgen.</p>';
    var b = TC.postBericht;
    if (b) {
      // Links in een bericht wijzen naar de productiesite; in de testomgeving moeten ze naar deze omgeving.
      var html = String(b.html || '').replace(/https:\/\/koersvoormorgen\.nl\//g, w.location.origin + '/');
      return '<p><button type="button" class="tc-link" data-tc="postlijst" style="background:none;border:0;padding:0;cursor:pointer;text-decoration:underline">&larr; Alle berichten</button></p><p><strong>' + esc(b.onderwerp) + '</strong><br><span class="tc-klein">Aan ' + esc(b.ontvangers.join(', ')) + ' · ' + esc(postDatum(b.ontvangen)) + (b.bijlagen.length ? ' · bijlage: ' + esc(b.bijlagen.join(', ')) : '') + '</span></p>'
        + '<iframe class="tc-post" title="Inhoud van het bericht" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" style="width:100%;min-height:340px;border:1px solid #ddd;border-radius:6px;background:#fff" srcdoc="' + esc('<base target="_blank">' + html) + '"></iframe>';
    }
    var p = TC.post || {};
    if (!p.berichten) return uitleg + '<p>Laden&hellip;</p>';
    if (p.fout) return uitleg + '<p>' + esc(p.fout) + '</p>';
    if (!p.berichten.length) return uitleg + '<p>Nog geen berichten. Verstuur bijvoorbeeld een teaser naar een kandidaat; het bericht verschijnt dan hier.</p>';
    return uitleg + '<ul class="tc-postlijst" style="list-style:none;padding:0;margin:0">' + p.berichten.map(function (m) { return '<li style="border-bottom:1px solid #eee;padding:6px 0"><button type="button" class="tc-link" data-post="' + esc(m.id) + '" style="text-align:left;background:none;border:0;padding:0;cursor:pointer;width:100%"><strong>' + esc(m.onderwerp) + '</strong><br><span class="tc-klein">Aan ' + esc(m.ontvangers.join(', ')) + ' · ' + esc(postDatum(m.ontvangen)) + '</span></button></li>'; }).join('') + '</ul>';
  }
  function testHtml(t) {
    if (!t) return '<p>Kies een test in het testcentrum.</p>';
    if (!t.gereed) return '<h3>' + esc(t.id + ' ' + t.titel) + '</h3>' + badge('niet_gereed') + '<p>' + esc(t.niet_gereed) + '</p>';
    var r = resultaat(t.id), vu = TC.vuil[t.id] || {}, tekst = function (k) { return esc(vu[k] !== undefined ? vu[k] : r[k]); }, bev = TC.data.bevindingen.filter(function (b) { return b.test_id === t.id; });
    var blok = function (k, v) { return v ? '<p class="tc-blok"><b>' + k + '</b>' + esc(v) + '</p>' : ''; };
    var oud = r.softwareversie && TC.data.versie && r.softwareversie !== TC.data.versie && ['geslaagd', 'mislukt', 'geblokkeerd'].indexOf(r.status) >= 0;
    return '<h3>' + esc(t.id + ' ' + t.titel) + '</h3><p>' + badge(r.status) + ' <span class="tc-klein">Rol: ' + esc(t.rol) + (t.verplicht ? ' · nodig voor ingebruikname' : '') + '</span></p>'
      + (oud ? '<p class="tc-blok"><b>Let op</b>Dit resultaat is op een eerdere versie vastgelegd (' + esc(r.softwareversie.slice(0, 12)) + '); nu staat versie ' + esc(TC.data.versie.slice(0, 12)) + ' in de testomgeving. Een hertest kan nodig zijn.</p>' : '')
      + blok('Doel', t.doel) + blok('Beginsituatie', t.begin) + blok('Testgegevens', t.gegevens)
      + (!MNA && t.scherm ? '<p><button type="button" class="tc-knop tc-vol" data-tc="ga">' + (t.scherm.plek === 'adv' ? 'Ga naar het scherm' : 'Ga naar je trajecten') + '</button></p>' : '')
      + '<b class="tc-kop">Stappen</b><ol class="tc-stappen">' + t.stappen.map(function (s, i) { return '<li><label><input type="checkbox" id="tc-s' + i + '" data-stap="' + i + '"' + (r.stappen.indexOf(i) >= 0 ? ' checked' : '') + '> <span>' + esc(s) + '</span></label></li>'; }).join('') + '</ol>'
      + blok('Verwacht resultaat', t.verwacht)
      + '<label class="tc-veld" for="tc-werkelijk">Wat gebeurde er werkelijk?<textarea id="tc-werkelijk" data-veld="werkelijk" rows="3" maxlength="2000">' + tekst('werkelijk') + '</textarea></label>'
      + '<label class="tc-veld" for="tc-notitie">Eigen notitie<textarea id="tc-notitie" data-veld="notitie" rows="2" maxlength="2000">' + tekst('notitie') + '</textarea></label>'
      + '<div class="tc-oordeel" role="group" aria-label="Jouw oordeel"><button type="button" class="tc-knop tc-ja" data-oordeel="geslaagd">Geslaagd</button><button type="button" class="tc-knop tc-nee" data-oordeel="mislukt">Mislukt</button><button type="button" class="tc-knop" data-oordeel="geblokkeerd">Geblokkeerd</button></div>'
      + (bev.length ? '<b class="tc-kop">Bevindingen bij deze test</b>' + bev.map(bevHtml).join('') : '');
  }
  function bevHtml(b) {
    return '<div class="tc-bev"><b>' + esc(b.nummer) + '</b> ' + esc(b.titel) + '<br><span class="tc-klein">' + esc(b.soort_naam) + ' · ' + esc(b.status_naam) + '</span>'
      + (b.oplossing ? '<p class="tc-klein">Opgelost: ' + esc(b.oplossing) + '</p>' : '')
      + (b.status === 'gereed_hertest' ? '<label class="tc-veld" for="tc-h-' + esc(b.id) + '">Toelichting bij je hertest<textarea id="tc-h-' + esc(b.id) + '" rows="2" maxlength="2000"></textarea></label><div class="tc-oordeel"><button type="button" class="tc-knop tc-ja" data-hertest="' + esc(b.id) + '" data-goed="1">Hertest geslaagd</button><button type="button" class="tc-knop tc-nee" data-hertest="' + esc(b.id) + '">Nog niet goed</button></div>' : '') + '</div>';
  }
  // KVM-064: AI-hulp op verzoek van de tester (kost API-geld, daarom alleen na een klik). De vaste hulp blijft voorgaan.
  function aiHtml(x, i) {
    if (x.ai) return '<div class="tc-antw tc-ai"><b>AI-hulp</b> <span class="tc-klein">(kan fouten bevatten; de handleiding en jouw eigen oordeel gaan voor)</span><br>' + esc(x.ai) + '</div>';
    if (x.aiFout) return '<div class="tc-antw"><span class="tc-klein">' + esc(x.aiFout) + '</span></div>';
    if (x.aiBezig) return '<div class="tc-antw"><span class="tc-klein">De AI-hulp denkt na…</span></div>';
    if (/kan ik niet voor je doen/.test(x.a.tekst)) return '';
    return '<div class="tc-snel"><button type="button" class="tc-knop" data-ai="' + i + '">Nog niet duidelijk? Vraag het de AI-hulp</button></div>';
  }
  function schermTekst() {
    var bron = d.querySelector('.wr-inhoud') || d.getElementById('app') || d.querySelector('main') || d.body, kopie = bron.cloneNode(true);
    [].forEach.call(kopie.querySelectorAll('script,style,input,textarea,select,#tc-dok'), function (n) { n.remove(); });
    return (kopie.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 2500);
  }
  function aiVraag(i) {
    var x = TC.hulp[i]; if (!x || x.aiBezig || x.ai) return;
    var t = test(TC.test), hier = scherm(), bronnen = [];
    [zoek(x.vraag, hier), zoek(hier)].forEach(function (z) { if (z && !bronnen.some(function (b) { return b.titel === z.titel; })) bronnen.push({ titel: z.titel, tekst: z.tekst }); });
    x.aiBezig = true; x.aiFout = ''; teken();
    roep('POST', '/hulp-ai', { vraag: x.vraag, scherm: hier, rol: rol(), test_id: t ? t.id : null, bronnen: bronnen, schermtekst: schermTekst() }).then(function (r) {
      x.aiBezig = false;
      if (r.status === 200 && r.json && r.json.antwoord) x.ai = r.json.antwoord;
      else x.aiFout = (r.json && r.json.error) || 'De AI-hulp is nu niet beschikbaar. Gebruik de gewone hulp of Meld een bevinding.';
      teken();
    });
  }
  function hulpHtml(t) {
    var snel = ['Wat moet ik hier doen?'].concat(t ? ['Wat is het verwachte resultaat?'] : []).concat(['Is dit normaal gedrag?', 'Hoe meld ik een bevinding?']);
    return '<p class="tc-klein">Ik zoek in je testopdracht en in de handleiding. Weet ik iets niet, dan zeg ik dat.</p><div class="tc-gesprek" aria-live="polite">' + TC.hulp.map(function (x, i) { return '<div class="tc-vraag">' + esc(x.vraag) + '</div><div class="tc-antw">' + (x.a.onzeker ? '<b>Dit weet ik niet zeker.</b> ' : '') + esc(x.a.tekst) + '<span class="tc-klein">Bron: ' + esc(x.a.bron) + '</span></div>' + aiHtml(x, i); }).join('') + '</div>'
      + '<div class="tc-snel">' + snel.map(function (s) { return '<button type="button" class="tc-knop" data-vraag="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>'
      + '<form data-form="hulp"><label class="tc-veld" for="tc-vraag">Stel je vraag<input id="tc-vraag" maxlength="300" autocomplete="off"></label><button type="submit" class="tc-knop tc-vol">Vraag</button></form>';
  }
  function concept() { if (!TC.concept) TC.concept = { idem: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12), soort: '', titel: '', toelichting: '', verwacht: '', scherm: scherm(), rol: rol() }; return TC.concept; }
  function meldHtml(t) {
    var c = concept();
    return '<form data-form="meld"><p class="tc-klein">Automatisch meegestuurd: je naam, rol, kantoor, scherm (' + esc(c.scherm) + '), tijd, softwareversie' + (t ? ', test ' + esc(t.id) : '') + ' en technische foutinformatie. Codes en wachtwoorden worden uit de tekst gehaald.</p>'
      + '<label class="tc-veld" for="tc-soort">Soort melding<select id="tc-soort" data-c="soort" required><option value="">Kies een soort</option>' + Object.keys(TC.data.soorten).map(function (k) { return '<option value="' + k + '"' + (c.soort === k ? ' selected' : '') + '>' + esc(TC.data.soorten[k]) + '</option>'; }).join('') + '</select></label>'
      + '<label class="tc-veld" for="tc-titel">Waar gaat het over?<input id="tc-titel" data-c="titel" maxlength="150" required value="' + esc(c.titel) + '"></label>'
      + '<label class="tc-veld" for="tc-toel">Wat deed je en wat gebeurde er?<textarea id="tc-toel" data-c="toelichting" rows="4" maxlength="4000" required>' + esc(c.toelichting) + '</textarea></label>'
      + '<label class="tc-veld" for="tc-verw">Wat had je verwacht? (mag leeg blijven)<textarea id="tc-verw" data-c="verwacht" rows="2" maxlength="2000">' + esc(c.verwacht) + '</textarea></label>'
      + '<div class="tc-veld">Schermafbeelding (mag leeg blijven)<div class="tc-snel">' + (w.navigator.mediaDevices && w.navigator.mediaDevices.getDisplayMedia ? '<button type="button" class="tc-knop" data-tc="foto">Maak schermafbeelding</button>' : '') + '<label class="tc-knop">Kies bestand<input type="file" id="tc-best" accept="image/png,image/jpeg" hidden></label></div><span class="tc-klein">Plakken kan ook. Controleer of er geen wachtwoord, code of echte klantnaam op staat.</span>'
      + (TC.beeld ? '<img class="tc-beeld" alt="Voorbeeld van je schermafbeelding" src="' + TC.beeld + '"><button type="button" class="tc-knop" data-tc="weg">Afbeelding verwijderen</button><label class="tc-vink"><input type="checkbox" id="tc-beeld-ok"' + (TC.beeldOk ? ' checked' : '') + '> Ik heb gecontroleerd dat er geen wachtwoord, toegangscode of klantgegeven op de afbeelding staat.</label>' : '') + '</div>'
      + '<button type="submit" class="tc-knop tc-vol tc-ja"' + (TC.bezig ? ' disabled' : '') + '>' + (TC.bezig ? 'Versturen…' : 'Bevinding versturen') + '</button></form>';
  }
  // Opnieuw tekenen als JPEG van maximaal 1800 pixels: klein genoeg en zonder verborgen bestandsgegevens.
  function naarBeeld(bron, b, h) { var s = Math.min(1, 1800 / Math.max(b, h)), c = d.createElement('canvas'); c.width = Math.round(b * s); c.height = Math.round(h * s); c.getContext('2d').drawImage(bron, 0, 0, c.width, c.height); TC.beeld = c.toDataURL('image/jpeg', 0.82); TC.beeldOk = false; TC.melding = null; teken(); }
  function leesBestand(f) {
    if (!f) return; if (!/^image\/(png|jpeg)$/.test(f.type)) { TC.melding = { soort: 'fout', tekst: 'Kies een PNG- of JPG-afbeelding.' }; teken(); return; }
    var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { naarBeeld(i, i.naturalWidth, i.naturalHeight); URL.revokeObjectURL(u); }; i.onerror = function () { URL.revokeObjectURL(u); TC.melding = { soort: 'fout', tekst: 'Deze afbeelding kan niet worden gelezen.' }; teken(); }; i.src = u;
  }
  function foto() {
    w.navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true }).then(function (st) {
      var v = d.createElement('video'); v.srcObject = st; v.muted = true; el.style.visibility = 'hidden';
      return v.play().then(function () { return new Promise(function (k) { setTimeout(k, 400); }); }).then(function () { naarBeeld(v, v.videoWidth, v.videoHeight); }).finally(function () { el.style.visibility = ''; st.getTracks().forEach(function (x) { x.stop(); }); });
    }).catch(function () { el.style.visibility = ''; TC.melding = { soort: 'fout', tekst: 'Er is geen schermafbeelding gemaakt. Je kunt ook een bestand kiezen of plakken.' }; teken(); });
  }
  function plak(e) { if (TC.tab !== 'meld' || !e.clipboardData) return; var f = [].filter.call(e.clipboardData.files || [], function (x) { return /^image\//.test(x.type); })[0]; if (f) { e.preventDefault(); leesBestand(f); } }
  function kies(id, tab) { TC.test = id; var s = lees(); if (s) { s.actief = id; bewaar(s); } TC.tab = tab || 'test'; TC.open = true; TC.melding = null; teken(); }
  function klik(e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    var a = b.getAttribute('data-tc'), t = test(TC.test);
    if (a === 'post') { if (TC.open && TC.tab === 'post') TC.open = false; else { TC.open = true; TC.tab = 'post'; TC.melding = null; TC.postBericht = null; laadPost(); } teken(); }
    else if (b.hasAttribute('data-post')) { leesPost(b.getAttribute('data-post')); }
    else if (a === 'postlijst') { TC.postBericht = null; laadPost(); teken(); }
    else if (a === 'test' || a === 'hulp' || a === 'meld') { if (TC.open && TC.tab === a) TC.open = false; else { TC.open = true; TC.tab = a; TC.melding = null; if (a === 'meld' && TC.concept && !TC.concept.titel && !TC.concept.toelichting) TC.concept = null; } teken(); var v = d.getElementById(a === 'hulp' ? 'tc-vraag' : 'tc-soort'); if (v) v.focus(); }
    else if (a === 'sluit') { TC.open = false; teken(); }
    else if (a === 'weg') { TC.beeld = null, TC.beeldOk = false; teken(); }
    else if (a === 'foto') foto();
    else if (a === 'ga' && t) { wrToon(t.scherm.plek === 'adv' ? t.scherm.scherm : 'trajecten'); teken(); }
    else if (b.hasAttribute('data-vraag')) vraag(b.getAttribute('data-vraag'));
    else if (b.hasAttribute('data-ai')) aiVraag(Number(b.getAttribute('data-ai')));
    else if (b.hasAttribute('data-oordeel') && t) { clearTimeout(TC.klok); zet(t.id, { status: b.getAttribute('data-oordeel') }); }
    else if (b.hasAttribute('data-hertest')) hertest(b.getAttribute('data-hertest'), b.hasAttribute('data-goed'));
  }
  function hertest(id, goed) {
    var v = d.getElementById('tc-h-' + id);
    roep('POST', '/bevinding/' + id + '/hertest', { geslaagd: goed, toelichting: v ? v.value : '' }).then(function (r) {
      TC.melding = r.status === 200 ? { soort: 'ok', tekst: goed ? 'Hertest geslaagd. Beoordeel nu de test zelf.' : 'Doorgegeven dat het nog niet goed is.' } : { soort: 'fout', tekst: r.json.error || 'Niet gelukt.' };
      if (r.status === 200) laad(); else teken();
    });
  }
  function wijzig(e) {
    var x = e.target, t = test(TC.test);
    if (x.id === 'tc-best') { leesBestand(x.files && x.files[0]); return; }
    if (x.id === 'tc-beeld-ok') { TC.beeldOk = x.checked; return; }
    if (x.hasAttribute('data-stap') && t) { var n = Number(x.getAttribute('data-stap')), s = resultaat(t.id).stappen.filter(function (i) { return i !== n; }); if (x.checked) s.push(n); resultaat(t.id).stappen = s; zet(t.id, { stappen: s }); }
    if (x.hasAttribute('data-c')) concept()[x.getAttribute('data-c')] = x.value;
  }
  function typ(e) {
    var x = e.target, t = test(TC.test);
    if (x.hasAttribute('data-c')) concept()[x.getAttribute('data-c')] = x.value;
    if (x.hasAttribute('data-veld') && t) { (TC.vuil[t.id] = TC.vuil[t.id] || {})[x.getAttribute('data-veld')] = x.value; clearTimeout(TC.klok); TC.klok = setTimeout(bewaarTekst, 900); }
  }
  function bewaarTekst() { Object.keys(TC.vuil).forEach(function (id) { if (Object.keys(TC.vuil[id]).length) zet(id, {}); }); }
  function vraag(q) { q = String(q || '').trim(); if (!q) return; TC.hulp = TC.hulp.concat([{ vraag: q, a: antwoord(q) }]).slice(-10); teken(); var v = d.getElementById('tc-vraag'); if (v) { v.value = ''; v.focus(); } }
  function verstuur(e) {
    e.preventDefault(); var f = e.target.getAttribute('data-form');
    if (f === 'hulp') { vraag(d.getElementById('tc-vraag').value); return; }
    if (TC.bezig) return;
    if (TC.beeld && !TC.beeldOk) { TC.melding = { soort: 'fout', tekst: 'Vink aan dat er geen wachtwoord, toegangscode of klantgegeven op de schermafbeelding staat, of verwijder de afbeelding.' }; teken(); return; }
    var c = concept(), t = test(TC.test); TC.bezig = true; TC.melding = null; teken();
    kaal(w.location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) { return (r.headers.get('etag') || '').replace(/[^\w]/g, '').slice(0, 12); }).catch(function () { return ''; }).then(function (versie) {
      return roep('POST', '/bevinding', { idem: c.idem, soort: c.soort, titel: c.titel, toelichting: c.toelichting, verwacht: c.verwacht, scherm: c.scherm, functionaliteit: t ? t.casus : '', rol: c.rol, test_id: t ? t.id : null, beeld: TC.beeld || undefined, beeld_gecontroleerd: TC.beeld ? TC.beeldOk === true : undefined,
        technisch: { pagina: w.location.pathname, scherm_versie: w.location.hostname + (versie ? ' ' + versie : ''), browser: w.navigator.userAgent, venster: w.innerWidth + 'x' + w.innerHeight, fouten: TC.fouten, mislukte_aanvragen: TC.aanvragen } });
    }).then(function (r) {
      TC.bezig = false;
      if (r.status === 200) { TC.concept = null; TC.beeld = null, TC.beeldOk = false; TC.tab = t ? 'test' : 'hulp'; TC.melding = { soort: 'ok', tekst: 'Bedankt. Je melding is bewaard als ' + r.json.bevinding.nummer + '.' }; laad(); }
      else { TC.melding = { soort: 'fout', tekst: r.json.error || 'Versturen is niet gelukt. Je tekst staat er nog.' }; teken(); }
    });
  }

  // ── Testcockpit (pagina in de werkruimte) ──
  function menu() { if (TC.data && typeof VIEW !== 'undefined' && /^(wr-|dashboard)/.test(VIEW) && d.querySelector('.wr-nav') && !d.querySelector('.tc-menu')) { var n = d.querySelector('.wr-nav .wr-wissel'); if (n) { n.insertAdjacentHTML('afterend', menuHtml()); landOpTestcentrum(); } } }
  // V106 (25-12-2026): een toegewezen tester komt na het inloggen direct in het Testcentrum (Start hier); een keer per login, de werkruimte blijft via het menu bereikbaar.
  function landOpTestcentrum() { if (TC.geland || MNA || !TC.data) return; TC.geland = true; setTimeout(function () { if (TC.data && VIEW !== 'wr-testcentrum') cockpit(); }, 0); }
  function menuHtml(actief) { return TC.data ? '<button type="button" class="wr-nav-knop tc-menu' + (actief ? ' wr-nav-actief' : '') + '"' + (actief ? ' aria-current="page"' : '') + ' onclick="KVM_TC.cockpit()">Testcentrum</button>' : ''; }
  function cockpit() { VIEW = 'wr-testcentrum'; TC.melding = null; cockpitTeken(); laad(); }
  // W01: startblok voor testers, met doorklik naar presentatie, architectuurprent en handleiding.
  function startHier(D) {
    var knop = function (f) { return typeof w[f] === 'function' ? w[f]() : ''; };
    var test = D.omgeving === 'Testomgeving';
    return '<section class="card tc-start" aria-labelledby="tc-start-t"><h2 class="tc-h2" id="tc-start-t">Start hier</h2>'
      + '<div class="tc-start-knoppen">' + knop('wrPresentatieVideoKnop') + knop('wrPresentatieKnop') + knop('wrArchitectuurKnop')
      + (typeof w.renderAdvHandleiding === 'function' ? '<button type="button" class="btn-outline" data-start="handleiding">Handleiding</button>' : '') + '</div>'
      + '<ol class="tc-start-stappen"><li>Loop de tests hieronder per onderdeel door. Elke test zegt wat je doet en wat je moet zien.</li>'
      + '<li>Test daarnaast vrij: probeer wat jij in je werk zou doen, ook buiten de tests om.</li>'
      + '<li>Zie je iets onverwachts of onhandigs? Kies op ieder scherm rechtsonder Meld een bevinding.</li>'
      + '<li>Een opgeloste bevinding komt hieronder terug bij Klaar voor hertest. Jij beoordeelt of het nu goed is.</li></ol>'
      + (test ? '<p class="tc-klein">Je werkt in een testomgeving met verzonnen gegevens. Er gaat geen echte e-mail uit en er wordt niets echt ondertekend.</p>' : '') + '</section>';
  }
  function cockpitTeken() {
    if (MNA || typeof VIEW === 'undefined' || VIEW !== 'wr-testcentrum') return;
    if (!TC.data) { wrPagina('testcentrum', '<p>Er is geen testprogramma aan je toegewezen.</p>'); return; }
    var D = TC.data, v = D.voortgang, pct = v.uitvoerbaar ? Math.floor(v.uitgevoerd / v.uitvoerbaar * 100) : 0, her = D.bevindingen.filter(function (b) { return b.status === 'gereed_hertest'; }), openB = D.bevindingen.filter(function (b) { return ['afgesloten', 'hertest_geslaagd'].indexOf(b.status) < 0; });
    var open = {}; [].forEach.call(d.querySelectorAll('details[data-ond]'), function (x) { open[x.getAttribute('data-ond')] = x.open; });
    var tegel = function (n, l) { return '<div class="tc-tegel"><strong>' + n + '</strong><span>' + l + '</span></div>'; };
    var h = startHier(D) + '<div class="tc-omg">' + esc(D.omgeving) + (D.omgeving === 'Testomgeving' ? ': gebruik uitsluitend verzonnen gegevens' : '') + ' · versie ' + esc(D.versie.slice(0, 12)) + '</div><h1 class="tc-h1">' + esc(D.programma.naam) + '</h1><p>' + esc(D.programma.uitleg) + '</p>'
      + '<div class="tc-tegels">' + tegel(v.uitgevoerd + ' van ' + v.uitvoerbaar, 'tests uitgevoerd') + tegel(v.geslaagd, 'geslaagd') + tegel(v.mislukt, 'mislukt') + tegel(v.geblokkeerd, 'geblokkeerd') + tegel(openB.length, 'open bevindingen') + tegel(her.length, 'hertesten voor jou') + '</div>'
      + '<div class="tc-balkje" role="progressbar" aria-label="Voortgang" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>'
      + (her.length ? '<section class="card"><h2 class="tc-h2">Klaar voor hertest</h2>' + her.map(bevHtml).join('') + '</section>' : '');
    Object.keys(D.programma.onderdelen).forEach(function (o) {
      var l = D.tests.filter(function (t) { return t.onderdeel === o; }), klaar = l.filter(function (t) { return t.gereed && ['geslaagd', 'mislukt', 'geblokkeerd'].indexOf(resultaat(t.id).status) >= 0; }).length, uitv = l.filter(function (t) { return t.gereed; }).length;
      h += '<details class="card tc-ond" data-ond="' + esc(o) + '"' + ((open[o] === undefined ? klaar < uitv : open[o]) ? ' open' : '') + '><summary><b>' + esc(o + '. ' + D.programma.onderdelen[o]) + '</b><span>' + klaar + ' van ' + uitv + '</span></summary>'
        + l.map(function (t) { var r = resultaat(t.id); return '<div class="tc-rij"><div><b>' + esc(t.id) + '</b> ' + esc(t.titel) + '<span class="tc-klein">' + esc(t.gereed ? t.casus : t.niet_gereed) + '</span></div>' + badge(t.gereed ? r.status : 'niet_gereed') + (t.gereed ? '<button type="button" class="btn-outline" data-open="' + esc(t.id) + '">' + (r.status === 'open' ? 'Start' : r.status === 'bezig' ? 'Ga verder' : 'Bekijk') + '</button>' : '<span></span>') + '</div>'; }).join('') + '</details>';
    });
    h += '<section class="card"><h2 class="tc-h2">Mijn bevindingen</h2>' + (D.bevindingen.length ? D.bevindingen.filter(function (b) { return b.status !== 'gereed_hertest'; }).map(bevHtml).join('') || '<p>Alle bevindingen staan hierboven klaar voor hertest.</p>' : '<p>Je hebt nog niets gemeld. Rechtsonder staat op ieder scherm de knop Meld een bevinding.</p>') + '</section>';
    wrPagina('testcentrum', '<div id="tc-cockpit">' + h + '</div>');
    var p = d.getElementById('tc-cockpit'); if (p) p.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-start') === 'handleiding') { w.renderAdvHandleiding(); return; } if (b.hasAttribute('data-open')) kies(b.getAttribute('data-open')); else if (b.hasAttribute('data-hertest')) { TC.tab = 'test'; TC.open = true; hertest(b.getAttribute('data-hertest'), b.hasAttribute('data-goed')); } });
  }
  w.KVM_TC = { cockpit: cockpit, menuHtml: menuHtml, antwoord: antwoord, staat: TC, zoek: zoek };

  var css = d.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/kvm-testcentrum.css'; d.head.appendChild(css);
  setInterval(bewaak, 700);
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bewaak); else bewaak();
})(window);
