/* © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
   N-224 (04-12-2026): één omgevingsconfiguratie voor alle pagina's. Bepaalt met welke backend een pagina praat.
   - koersvoormorgen.nl (en subdomeinen): productie; een expliciete ?worker= mag alleen naar een van onze twee eigen
     backends (voorkomt dat een gekaapte link inloggegevens naar een vreemde server stuurt).
   - *.pages.dev (demo-alias maes, previews): ALTIJD staging, ook als ?worker= iets anders vraagt. Zo kan de demo nooit
     productie raken (geen echte aanvragen, mail, ondertekening of facturen: staging heeft daar geen sleutels voor).
   - Overig (lokaal, testsuites): staging; een expliciete ?worker= mag alleen naar een van onze twee eigen backends.
   Laad dit bestand in <head>, vóór elk ander script dat KVM_OMGEVING gebruikt. Bewaakt door tests/n224-omgevingsscheiding.mjs. */
(function (w) {
  var PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
  var STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
  function kies(host, gevraagd) {
    host = String(host || '').toLowerCase();
    gevraagd = String(gevraagd || '');
    if (host === 'koersvoormorgen.nl' || /\.koersvoormorgen\.nl$/.test(host)) return (gevraagd === PROD || gevraagd === STAGING) ? gevraagd : PROD;
    if (/\.pages\.dev$/.test(host)) return STAGING;
    return (gevraagd === PROD || gevraagd === STAGING) ? gevraagd : STAGING;
  }
  var gevraagd = '';
  try { gevraagd = new URLSearchParams(w.location.search).get('worker') || ''; } catch (e) {}
  var worker = kies(w.location.hostname, gevraagd);
  w.KVM_OMGEVING = { PROD: PROD, STAGING: STAGING, kies: kies, worker: worker, isProductie: worker === PROD };
  // Statische formulieren (contact, proefaccount) hebben een vaste productie-action voor bezoekers zonder JS.
  // Buiten productie zetten we die om naar de gekozen backend, zodat een demo-formulier nooit productie bereikt.
  if (worker !== PROD && w.document) {
    var omzetten = function () {
      var f = w.document.querySelectorAll('form[action^="' + PROD + '"]');
      for (var i = 0; i < f.length; i++) f[i].setAttribute('action', worker + f[i].getAttribute('action').slice(PROD.length));
    };
    if (w.document.readyState === 'loading') w.document.addEventListener('DOMContentLoaded', omzetten); else omzetten();
  }
  // DEMO-002 (05-12-2026): op de demo-alias en previews (*.pages.dev, altijd staging) één vaste balk bovenaan, zodat
  // namen en documenten in de demo gewoon professioneel kunnen ogen. Productie en lokaal (testsuites) blijven ongemoeid.
  if (/\.pages\.dev$/.test(String(w.location.hostname || '').toLowerCase()) && w.document) {
    var balk = function () {
      var d = w.document;
      if (!d.body || d.getElementById('kvm-demobalk')) return;
      var b = d.createElement('div');
      b.id = 'kvm-demobalk';
      b.setAttribute('role', 'note');
      b.textContent = 'Demonstratieomgeving – uitsluitend fictieve gegevens';
      b.style.cssText = 'position:fixed;top:0;left:0;right:0;height:24px;line-height:24px;text-align:center;font:600 12px/24px system-ui,-apple-system,sans-serif;letter-spacing:.02em;background:#b45309;color:#fff;z-index:2147483000;pointer-events:none';
      d.body.insertBefore(b, d.body.firstChild);
      try {
        var s = new w.CSSStyleSheet();
        // Vaste zijbalken (mna, adv, marilyn) bestaan alleen vanaf 961px; daaronder klappen ze in tot een rij.
        // De hoogtecorrectie hoort dus alleen op desktop, anders wordt de mobiele navigatie schermhoog (acceptatie 11-12).
        s.replaceSync('body{padding-top:24px!important}.hdr,#mt-zij{top:24px!important}' +
          '@media (min-width:961px){#mt-zij{height:calc(100vh - 24px)!important}' +
          'html[data-ui="2"][data-portaal="adv"] .wr-nav,html[data-ui="2"][data-portaal="marilyn"] .tabs{top:24px!important;bottom:0!important;height:calc(100vh - 24px)!important}}' +
          '@media print{#kvm-demobalk{display:none!important}body{padding-top:0!important}.hdr{top:0!important}}');
        d.adoptedStyleSheets = (d.adoptedStyleSheets || []).concat([s]);
      } catch (e) {}
    };
    if (w.document.readyState === 'loading') w.document.addEventListener('DOMContentLoaded', balk); else balk();
  }
})(window);
