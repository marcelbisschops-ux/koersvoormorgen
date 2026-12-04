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
})(window);
