/* © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
   KVM-060 (16-12-2026): één lezer voor bedragen die iemand intypt of die uit een document komen. Laden vóór elk script
   dat bedragen leest (mna.html, adv.html, marilyn.html).
   kvmLeesBedrag(v) → getal · null bij leeg · NaN bij onleesbaar. De aanroeper weigert NaN met een melding; nooit gokken.
   Leest: 1.500.000 · 1.500.000,50 · 1500000 · 1500000,50 · € 1.500.000,- · 1,5 miljoen · 1,5 mln · 750k · -1.500 · 1.500- ·
   (1.500) en de opgeslagen machinenotatie 1500000.50. Eén punt met precies drie cijfers is een duizendtal (1.500 = 1500).
   Getest met handmatig bepaalde uitkomsten in tests/kvm060-bedragen.mjs. */
(function (w) {
  var SCHAAL = { k: 1e3, mln: 1e6, miljoen: 1e6, mio: 1e6 };
  function getallichaam(t) {
    if (/^\d+$/.test(t)) return Number(t);
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
    if (/^\d{1,3}(,\d{3})+\.\d+$/.test(t) || /^\d{1,3}(,\d{3}){2,}$/.test(t)) return Number(t.replace(/,/g, ''));
    if (/^\d+[.,]\d+$/.test(t)) return Number(t.replace(',', '.'));
    return NaN;
  }
  w.kvmLeesBedrag = function (v) {
    if (v === null || v === undefined) return null;
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    var t = String(v).replace(/[  ]/g, ' ').replace(/[−–—‑－]/g, '-').trim();
    /* Valutateken of -woord alleen vooraan of achteraan ("€ 1.500", "1.500 euro"), nooit midden in het getal ("1€2"). */
    t = t.replace(/^([-+(]*)\s*(€|euro|eur)\s*/i, '$1').replace(/\s*(€|euro|eur)(\)?)$/i, '$2').trim();
    if (/€|euro|eur/i.test(t)) return NaN;
    if (t === '') return null;
    /* Spaties: alleen als duizendtalgroepering ("1 500 000") of vóór een schaalwoord ("1,5 miljoen"); "12 34" blijft onleesbaar. */
    t = t.replace(/\s*([-+()])\s*/g, '$1').replace(/(\d)\s+(k|mln|miljoen|mio)\.?$/i, '$1$2');
    if (/\s/.test(t)) {
      var kern = t.replace(/^[-+(]+/, '').replace(/[-)]+$/, '').replace(/,-{1,2}$/, '').replace(/(k|mln|miljoen|mio)\.?$/i, '');
      if (!/^\d{1,3}(\s\d{3})+([.,]\d+)?$/.test(kern)) return NaN;
      t = t.replace(/\s/g, '');
    }
    var neg = false, m;
    if ((m = t.match(/^\((.+)\)$/))) { neg = true; t = m[1]; }
    t = t.replace(/,-{1,2}$/, '');
    if (/^[-+]/.test(t)) { if (neg) return NaN; neg = t.charAt(0) === '-'; t = t.slice(1); } else if (/\d-$/.test(t)) { if (neg) return NaN; neg = true; t = t.slice(0, -1); }
    var schaal = 1;
    if ((m = t.match(/^([\d.,]+)(k|mln|miljoen|mio)\.?$/i))) { schaal = SCHAAL[m[2].toLowerCase()]; t = m[1]; }
    /* Eén komma met precies drie cijfers ('1,500'): duizendtal (Engels) of decimaal (Nederlands)? Nooit raden. Met schaalwoord ('1,500 miljoen') is het wel een decimaal. */
    if (schaal === 1 && /^\d{1,3},\d{3}$/.test(t)) return NaN;
    var n = getallichaam(t);
    if (!isFinite(n)) return NaN;
    if (schaal !== 1) n = Math.round(n * schaal * 100) / 100;
    return neg && n !== 0 ? -n : n;
  };
  /* Bestaande veldwaarden met tekst eromheen ("ca. € 1.200.000 per jaar"): alleen als er precies één getal in staat. */
  w.kvmBedragUitTekst = function (v) {
    var n = w.kvmLeesBedrag(v);
    if (n === null || isFinite(n)) return n;
    var s = String(v), g = s.match(/\d[\d.,]*(\s*(k|mln|miljoen|mio)\b)?/gi) || [];
    if (g.length !== 1) return NaN;
    n = w.kvmLeesBedrag(g[0].replace(/[.,]+$/, ''));
    if (!isFinite(n)) return NaN;
    return /^[^\d]*[-−–—‑－]\s*\d/.test(s) || /\d\s*[-−–—‑－]\s*$/.test(s) || /^\s*\(.*\d.*\)\s*$/.test(s) ? -Math.abs(n) : n;
  };
  /* Getal → tekst voor een invoerveld, in Nederlandse notatie; leest exact terug. */
  w.kvmBedragTekst = function (n) {
    if (n === null || n === undefined || n === '' || !isFinite(Number(n))) return '';
    return Number(n).toLocaleString('nl-NL', { maximumFractionDigits: 2 });
  };
  /* Attributen voor een bedragveld. type="number" is hier niet bruikbaar: de browser maakt van 1.500.000 stil 1.5. */
  w.kvmBedragVeld = function (min) { return 'type="text" inputmode="decimal" autocomplete="off" data-bedrag="' + (min === undefined ? '0' : min) + '"'; };
  w.kvmBedragFout = function (el) {
    var n = w.kvmLeesBedrag(el.value), min = el.getAttribute('data-bedrag');
    if (n !== null && !isFinite(n)) return 'Dit bedrag is niet leesbaar. Gebruik bijvoorbeeld punten voor duizendtallen en een komma voor centen.';
    if (n !== null && min !== null && min !== '' && n < Number(min)) return Number(min) > 0 ? 'Vul een bedrag groter dan nul in.' : 'Een negatief bedrag is hier niet mogelijk.';
    return '';
  };
  if (w.document && w.document.addEventListener) {
    var keur = function (e) { var t = e.target; if (t && t.hasAttribute && t.hasAttribute('data-bedrag')) t.setCustomValidity(w.kvmBedragFout(t)); };
    w.document.addEventListener('input', keur, true);
    /* Onleesbaar bedrag: de wijziging gaat niet door naar de opslag van het veld; de bezoeker ziet waarom. */
    w.document.addEventListener('change', function (e) { keur(e); if (e.target.validationMessage && e.target.hasAttribute('data-bedrag')) { e.stopImmediatePropagation(); e.target.reportValidity(); } }, true);
  }
})(typeof window !== 'undefined' ? window : globalThis);
