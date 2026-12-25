/* © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
   KVM-066 (ACC-4, tekst vastgelegd door Marcel 25-12-2026): in de testomgeving is elke ondertekening gesimuleerd.
   Dit bestand toont daar, vóór het vastleggen van een ondertekening of akkoord, een eigen dialoogvenster met de vaste tekst.
   - Bepalend is de gebruikte BACKEND (KVM_OMGEVING.isProductie === false), niet de hostnaam van de pagina: een pagina op
     koersvoormorgen.nl die met ?worker=staging praat, krijgt dus ook het venster; een productiepagina met de productiebackend nooit.
   - Productie blijft exact ongewijzigd: daar is actief() onwaar en roepen de aanroepers hun bestaande bevestiging aan.
   - Annuleren legt niets vast (de belofte geeft false); Ondertekening simuleren geeft true en de aanroeper gaat door als eerder.
   Laad dit bestand na assets/kvm-omgeving.js. Bewaakt door tests/kvm066-testondertekening.spec.js. */
(function (w) {
  function actief() { return typeof w.KVM_OMGEVING === 'object' && w.KVM_OMGEVING !== null && w.KVM_OMGEVING.isProductie === false; }
  var open = null;
  function vraag() {
    if (!actief()) return Promise.resolve(true);
    if (open) return Promise.resolve(false); // één venster tegelijk; een tweede gelijktijdige aanroep legt niets vast (fail-closed)
    open = new Promise(function (klaar) {
      var d = w.document, vorigeFocus = d.activeElement;
      var ov = d.createElement('div');
      ov.id = 'kvm-testondertekening';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,32,.55);z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,"Segoe UI",sans-serif';
      var dlg = d.createElement('div');
      dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'kvm-tond-titel'); dlg.setAttribute('aria-describedby', 'kvm-tond-tekst');
      dlg.style.cssText = 'background:#fff;color:#1f2933;border-radius:12px;max-width:460px;width:100%;padding:24px;box-shadow:0 12px 40px rgba(0,0,0,.35);border-top:5px solid #b45309';
      var h = d.createElement('h2'); h.id = 'kvm-tond-titel'; h.textContent = 'Ondertekenen in de testomgeving'; h.style.cssText = 'margin:0 0 12px;font-size:20px;line-height:1.25';
      var t = d.createElement('div'); t.id = 'kvm-tond-tekst';
      var p1 = d.createElement('p'); p1.textContent = 'Je bevindt je in de acceptatieomgeving van Koers voor Morgen.'; p1.style.cssText = 'margin:0 0 10px;font-size:15px;line-height:1.5';
      var p2 = d.createElement('p'); p2.textContent = 'Deze ondertekening wordt gesimuleerd en heeft geen rechtsgevolgen. Er wordt geen daadwerkelijk ondertekenverzoek verstuurd en er worden geen e-mails verzonden.'; p2.style.cssText = 'margin:0 0 18px;font-size:15px;line-height:1.5';
      t.appendChild(p1); t.appendChild(p2);
      var rij = d.createElement('div'); rij.style.cssText = 'display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap';
      var ann = d.createElement('button'); ann.type = 'button'; ann.id = 'kvm-tond-annuleren'; ann.textContent = 'Annuleren';
      ann.style.cssText = 'padding:9px 18px;font-size:14px;border-radius:8px;border:1px solid #9aa5b1;background:#fff;color:#1f2933;cursor:pointer';
      var ok = d.createElement('button'); ok.type = 'button'; ok.id = 'kvm-tond-simuleren'; ok.textContent = 'Ondertekening simuleren';
      ok.style.cssText = 'padding:9px 18px;font-size:14px;border-radius:8px;border:1px solid #92400e;background:#b45309;color:#fff;font-weight:600;cursor:pointer';
      rij.appendChild(ann); rij.appendChild(ok);
      dlg.appendChild(h); dlg.appendChild(t); dlg.appendChild(rij); ov.appendChild(dlg); d.body.appendChild(ov);
      function sluit(uitkomst) {
        w.removeEventListener('keydown', toets, true);
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        open = null;
        try { if (vorigeFocus && vorigeFocus.focus) vorigeFocus.focus(); } catch (e) {}
        klaar(uitkomst);
      }
      function toets(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); sluit(false); return; }
        if (e.key === 'Tab') { // focus blijft in het venster
          var knoppen = [ann, ok], i = knoppen.indexOf(d.activeElement);
          e.preventDefault(); e.stopImmediatePropagation();
          knoppen[(i + (e.shiftKey ? -1 : 1) + 2) % 2].focus();
        }
      }
      ann.addEventListener('click', function (e) { e.stopPropagation(); sluit(false); });
      ok.addEventListener('click', function (e) { e.stopPropagation(); sluit(true); });
      ov.addEventListener('mousedown', function (e) { e.stopPropagation(); if (e.target === ov) sluit(false); });
      w.addEventListener('keydown', toets, true);
      ann.focus(); // veilige standaard: niets vastleggen
    });
    return open;
  }
  w.KVM_TESTONDERTEKENEN = { actief: actief, vraag: vraag };
})(window);
