// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// KVM-072: verstuurde persoonlijke documentlinks per traject, voor de begeleider (mna.html) en de adviseur (adv.html).
// Eén gedeeld onderdeel: toont per link het document, de ontvanger, de status, de geldigheid en het aantal keren
// geopend, met Intrekken en Verlengen. Alle autorisatie ligt op de server (/mna/doclink/beheer, begeleiderAuth);
// tokens en codes komen nooit in deze lijst. Alle velden worden ge-escaped weergegeven.
(function () {
  var STATUS = {
    actief: ['Actief', 'var(--teal)'],
    verlopen: ['Verlopen', 'var(--muted)'],
    ingetrokken: ['Ingetrokken', 'var(--muted)'],
    mislukt: ['Niet verstuurd', 'var(--red)'],
    bezig: ['Wordt verstuurd', 'var(--muted)']
  };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  function dag(ms) { var d = new Date(Number(ms) || 0); return ms && !isNaN(d.getTime()) ? d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
  var td = 'padding:5px 6px;border-top:1px solid var(--border);vertical-align:top';

  function html(d) {
    var lijst = (d && d.links) || [];
    if (!lijst.length) return '<div style="font-size:12px;color:var(--muted);font-style:italic">Nog geen documenten via een persoonlijke link verstuurd.</div>';
    var h = '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="text-align:left;color:var(--muted);font-size:10px;text-transform:uppercase;letter-spacing:.06em">'
      + '<th style="padding:4px 6px">Document</th><th style="padding:4px 6px">Ontvanger</th><th style="padding:4px 6px">Status</th><th style="padding:4px 6px">Geopend</th><th style="padding:4px 6px"></th></tr></thead><tbody>';
    lijst.forEach(function (l) {
      var st = STATUS[l.status] || [l.status || 'Onbekend', 'var(--muted)'];
      var knoppen = '';
      if (l.status === 'actief') knoppen += '<button type="button" class="btn-sm" data-dl-actie="intrekken" data-dl-id="' + esc(l.id) + '">Intrekken</button> ';
      if (l.status === 'actief' || l.status === 'verlopen') knoppen += '<button type="button" class="btn-sm" data-dl-actie="verlengen" data-dl-id="' + esc(l.id) + '">Verlengen</button>';
      h += '<tr><td style="' + td + '">' + esc(l.document) + '<div style="font-size:11px;color:var(--muted)">verstuurd ' + esc(dag(l.verstuurd_op)) + '</div></td>'
        + '<td style="' + td + ';word-break:break-all">' + esc(l.ontvanger) + '</td>'
        + '<td style="' + td + ';white-space:nowrap;color:' + st[1] + ';font-weight:600">' + esc(st[0])
        + (l.status === 'actief' ? '<div style="font-size:11px;color:var(--muted);font-weight:400">tot ' + esc(dag(l.geldig_tot)) + '</div>' : '') + '</td>'
        + '<td style="' + td + '">' + esc(String(l.inzages || 0)) + 'x</td>'
        + '<td style="' + td + ';white-space:nowrap;text-align:right">' + knoppen + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }

  // laad(el, worker, code, tussenKey): vult el en koppelt de knoppen. Veilig bij herhaald aanroepen.
  function laad(el, worker, code, tussenKey) {
    if (!el) return;
    var hdr = { 'x-tussen-key': tussenKey || '' };
    var fout = function () { if (el.isConnected) el.innerHTML = '<div style="font-size:12px;color:var(--muted)">De verstuurde documentlinks konden niet worden geladen.</div>'; };
    fetch(worker + '/mna/doclink/beheer?code=' + encodeURIComponent(code), { headers: hdr, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!el.isConnected) return;
        if (!d || d.ok !== true) return fout();
        el.style.fontStyle = 'normal';
        el.innerHTML = html(d);
        el.onclick = function (e) {
          var b = e.target && e.target.closest ? e.target.closest('[data-dl-actie]') : null; if (!b) return;
          var actie = b.getAttribute('data-dl-actie');
          if (actie === 'intrekken' && !window.confirm('Link intrekken? De ontvanger kan het document daarna niet meer openen.')) return;
          b.disabled = true;
          fetch(worker + '/mna/doclink/' + actie, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': tussenKey || '' }, body: JSON.stringify({ code: code, id: b.getAttribute('data-dl-id') }) })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
            .then(function (x) {
              if (!x.ok) { b.disabled = false; window.alert(x.j.error || 'Dat is niet gelukt. Probeer het opnieuw.'); return; }
              laad(el, worker, code, tussenKey);
            }, function () { b.disabled = false; window.alert('Verbindingsfout. Probeer het opnieuw.'); });
        };
      }, fout);
  }
  window.kvmDoclinks = { laad: laad, html: html };
})();
