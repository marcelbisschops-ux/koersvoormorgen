// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// Vaste spelregels-tekst over automatische AI-invoer/analyse/output — getoond op de landingspagina
// aan zowel verkoper als koper/derde, naast (niet i.p.v.) de per-document-waarschuwing in akkoordHtml().
function aiSpelregelsHtml(){
  return '<div style="margin:1rem 0;padding:.75rem 1rem;background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);font-size:11px;color:var(--muted);line-height:1.7">&#129302; <strong>AI &amp; verantwoordelijkheid:</strong> Veldwaarden die automatisch uit documenten worden ingelezen, en analyses/beoordelingen/waarderingen die dit platform genereert, komen tot stand met behulp van kunstmatige intelligentie (mogelijk bèta-functionaliteit) en kunnen fouten bevatten. Dit is ondersteunende informatie, geen advies. Controleer automatisch ingevulde waarden en gegenereerde teksten altijd zelf — de eindverantwoordelijkheid voor juistheid en gebruik ligt bij u en uw adviseur.</div>';
}
// KVM-082 (V-054): compacte, rolgebonden welkomstkaart bovenaan het startscherm. Alleen algemene uitleg van wat deze rol hier doet, zonder statussen of cijfers; geen
// nieuwe autorisatie (de rol komt uit de bestaande sessie). De feedbackknop gebruikt de bestaande route /mna/feedback.
function kvmWelkomHtml(){
  var rol=isVerkoper()?'verkoper':(isKoper()?'koper':(isTussen()?'tussenpersoon':''));
  if(!rol)return '';
  var tekst={
    verkoper:{titel:'Welkom in uw dossier',punten:['Vul per fase de gegevens in en upload uw documenten; de AI leest ze voor u uit.','U bepaalt wat u deelt; een koper ziet alleen wat uw adviseur vrijgeeft.','Vragen of iets onduidelijk? Meld het hieronder.']},
    koper:{titel:'Welkom in het overnamedossier',punten:['U ziet de informatie die voor u is vrijgegeven, per fase en per onderdeel.','Uw adviseur begeleidt de volgende stappen in het traject.','Opmerking of vraag? Meld het hieronder.']},
    tussenpersoon:{titel:'Welkom in het trajectoverzicht',punten:['U volgt de voortgang van het traject per fase.','Wat u ziet is afgestemd op uw rol in dit traject.','Opmerking of vraag? Meld het hieronder.']}
  }[rol];
  return '<div class="kvm-welkom" style="background:linear-gradient(160deg,#0a1b33,#0d2a4d);border:1px solid rgba(34,211,238,.35);border-radius:12px;padding:1rem 1.25rem;margin-bottom:1rem;color:#e6f1ff">'
    +'<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#22d3ee;margin-bottom:.25rem">Koers voor Morgen &middot; '+esc(rol)+'</div>'
    +'<div style="font-family:Playfair Display,serif;font-size:1.15rem;font-weight:600;margin-bottom:.5rem">'+tekst.titel+'</div>'
    +'<ul style="margin:0 0 .75rem 1.1rem;padding:0;font-size:13px;line-height:1.7;color:#cfe3f8">'+tekst.punten.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'
    +'<button type="button" class="btn-ghost btn-sm" id="kvm-welkom-feedback" onclick="kvmFeedbackModal(\'welkomstkaart\')" style="border-color:#22d3ee;color:#22d3ee">&#128172; Feedback of een bug melden</button>'
    +'</div>';
}

function renderCover(){
  var t=S.traject;
  var vergrendeld=t&&t.status==='vergrendeld';
  var datum=new Date().toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});
  var docFields=[];
  FASES.forEach(function(f){
    var needed=f.dataFields.filter(function(df){return df.doc;});
    if(needed.length)docFields.push({fase:f.num+'. '+f.title,items:needed.map(function(df){return df.label;})});
  });
  var docHtml=docFields.map(function(d){
    return '<div style="margin-bottom:.6rem"><div style="font-weight:600;color:var(--sub);font-size:13px;margin-bottom:.2rem">'+esc(d.fase)+'</div>'
      +d.items.map(function(i){return '<div style="font-size:12px;color:var(--mid);padding:1px 0 1px 1rem">&#8212; '+esc(i)+'</div>';}).join('')+'</div>';
  }).join('');

  var intro='';
  if(isVerkoper()){
    intro='<p>Geachte '+esc(t.contact_naam||'relatie')+',</p>'
      +'<p>In het kader van het '+esc(t.traject_type||'M&A')+'-traject voor <strong>'+esc(t.kantoor_naam)+'</strong> verzoek ik u onderstaande gegevens in te voeren via dit beveiligde platform. U kunt per fase de informatie invullen en tussentijds opslaan.</p>'
      +'<p>Documenten uploadt u direct via het uploadvenster naast de velden &mdash; de AI analyseert ze automatisch.</p>'
          +'<p>Wanneer een veld niet automatisch wordt ingevuld na het uploaden, kunt u dit handmatig doen — het geüploade document dient als ondersteuning.</p>'
      +'<p>Uw gegevens worden strikt vertrouwelijk behandeld.</p>'
      +'<div style="margin:1rem 0;padding:.75rem 1rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r);font-size:11px;color:var(--muted);line-height:1.7">&#128274; <strong>Beveiliging &amp; AVG:</strong> Alle gegevens worden versleuteld via HTTPS verstuurd en opgeslagen bij Cloudflare binnen de Europese Unie (EU-jurisdictie) en uitsluitend gebruikt voor dit M&amp;A-traject. <strong>'+esc(t.begeleider_naam||'Uw adviseur')+'</strong> is de verwerkingsverantwoordelijke voor uw gegevens conform de AVG — voor vragen over inzage, correctie of verwijdering van úw gegevens kunt u het beste rechtstreeks contact opnemen via <a href=\"mailto:'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'\" style=\"color:var(--teal)\">'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'</a>.'
      +'<div style="margin-top:.5rem;font-size:10px;color:#b8b6ac">Verwerkt via het '+BRAND.platformEcht+'-platform, techniek verzorgd door '+BRAND.kort+' — zie de <a href=\"privacy.html\" style=\"color:#b8b6ac\">verwerkersinformatie</a>.</div></div>'
      +aiSpelregelsHtml()
    +'<p>Met vriendelijke groet,<br><strong>'+esc(t.begeleider_naam||BRAND.contactpersoon)+'</strong><br><span style="font-size:12px;color:var(--muted)">Senior M&amp;A-adviseur &middot; '+esc(t.begeleider_bedrijf||BRAND.bedrijfKort)+'<br><a href="mailto:'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'" style="color:var(--muted)">'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'</a></span></p>'
      +'<div style="margin-top:.75rem;font-size:10px;color:#c8c5bc">Mogelijk gemaakt door '+BRAND.platformEcht+'</div>';
  }else if(isTussen()){
    intro='<p>Geachte tussenpersoon,</p>'
      +'<p>U heeft toegang tot de voortgang van het due diligence traject (trajecttype: <strong>'+esc(t.traject_type||'M&A')+'</strong>). De kantooridentiteit is geanonimiseerd conform de afspraken. U kunt per fase de ingevoerde informatie inzien en een AI-advies genereren op basis van de beschikbare data.</p>'
      +'<p>Vragen? Neem contact op via <a href="mailto:' + esc(begeleiderWeergaveEmail(t.begeleider_email)) + '" style="color:var(--teal)">' + esc(begeleiderWeergaveEmail(t.begeleider_email)) + '</a>.</p>'
      +aiSpelregelsHtml()
      +'<p>Met vriendelijke groet,<br><strong>'+esc(t.begeleider_naam||BRAND.contactpersoon)+'</strong><br><span style="font-size:12px;color:var(--muted)">Senior M&amp;A-adviseur &middot; '+esc(t.begeleider_bedrijf||BRAND.bedrijfKort)+'</span></p>';
  }else if(!t.koper_vrijgegeven){
    // Koper zonder vrijgave — toon BEM als die beschikbaar is
    var bemBlokKoper='';
    if(S.bemDocId||S.bemTekst){
      bemBlokKoper='<div style="margin:1.5rem;background:var(--info-bg);border:1px solid var(--info);border-radius:var(--r2);padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--info);letter-spacing:.1em;text-transform:uppercase;margin-bottom:.6rem">&#128203; Bemiddelingsovereenkomst beschikbaar</div>'
        +'<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">De Bemiddelingsovereenkomst is opgesteld door uw adviseur.'+(S.bemDocId||S.bemGetekend?' &mdash; <strong style="color:var(--info)">Reeds ondertekend.</strong>':' Lees en onderteken het document.')+' </div>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
        +(S.bemDocId?'<a href="'+WORKER+'/mna/document/download/'+S.bemDocId+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:12px;border-color:var(--info);color:var(--info);text-decoration:none">&#8681; Download BEM</a>':'')
        +(S.bemTekst&&!S.bemDocId?'<button id="bem-lees-btn2" class="btn-ghost" style="font-size:12px;border-color:var(--info);color:var(--info)">&#128065; Lees BEM</button>':'')
        +(S.bemDocId||S.bemGetekend?'<div style="font-size:11px;padding:4px 10px;border-radius:12px;background:var(--info-bg);border:1px solid var(--info);color:var(--info)">&#10003; '+(S.bemGetekend?'Getekend door '+esc(S.bemGetekend):'Reeds ondertekend')+'</div>':'<button id="bem-teken-btn" class="btn" style="font-size:12px;padding:6px 14px;background:var(--info)">&#9998; Akkoord &amp; onderteken</button>')
        +'</div></div>';
    }
    return '<div class="wrap anim">'
      +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&amp;A'+versieLabel()+'</div>'
      +'<div style="display:flex;gap:8px;margin-left:auto">'
    +'<button class="btn-ghost btn-sm" onclick="refreshData()">&#8635;</button>'
    +'<button class="btn-ghost btn-sm" onclick="uitloggen()">&#8592; Uitloggen</button>'
    +'</div></div>'
      +'<div id="jr-portaal" class="jr-plek" style="margin-bottom:1rem"></div>' // #97 M&A Journey (koper vóór vrijgave: alleen fasen + eigen NDA-stap)
      // Koper vóór vrijgave: de NDA-stap in de Journey (Uitvoeren/Nu doen) scrolt naar composer-nda-slot en het overzicht
      // Mijn overeenkomsten staat in koper-overeenkomsten; beide bestonden alleen in het scherm ná vrijgave, waardoor de knop
      // niets deed en de koper de verstuurde NDA niet kon bekijken of akkoord geven. Zelfde plekken, zelfde laders.
      +(isKoper()&&!isAdmin()?'<div id="koper-overeenkomsten" class="mo-plek" style="margin-bottom:1rem"></div>':'')
      +(isKoper()&&!isAdmin()&&!S.ndaTekst?'<div id="composer-nda-slot"></div>':'')
      +'<div class="cover-letter" style="text-align:center;padding:3rem 2rem">'
      +'<div style="font-size:2rem;margin-bottom:1rem">&#128274;</div>'
      +'<div style="font-family:Playfair Display,serif;font-size:1.3rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Informatie nog niet beschikbaar</div>'
      +'<div style="font-size:13px;color:var(--mid);line-height:1.7;max-width:420px;margin:0 auto">De due diligence informatie is nog niet vrijgegeven door de adviseur. U ontvangt bericht zodra u toegang heeft.</div>'
      +'<div style="margin-top:1.25rem"><button type="button" class="btn-ghost btn-sm" id="kvm-welkom-feedback" onclick="kvmFeedbackModal(\'koper-wacht\')">&#128172; Feedback of een bug melden</button></div>'
      +'</div>'
      +bemBlokKoper
      +'</div>';
}else{
    intro='<p>Geachte relatie,</p>'
      +'<p>Hieronder vindt u de door het kantoor ingevulde informatie in het kader van het '+esc(t.traject_type||'M&A')+'-traject. U kunt de gegevens inzien. Vragen of opmerkingen kunt u richten aan ' + esc(t.begeleider_naam||BRAND.contactpersoon) + '.</p>'
      +'<div style="margin:1rem 0;padding:.85rem 1rem;background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);font-size:12px;color:var(--sub);line-height:1.8">'
      +'<div style="font-weight:600;color:var(--teal);margin-bottom:.4rem">&#128064; Zo werkt dit overzicht</div>'
      +'<div><strong>1.</strong> Klik hieronder op "Bekijk due diligence-informatie" — u komt in een overzicht met 7 onderwerpen (financieel, klanten, personeel, etc.).</div>'
      +'<div><strong>2.</strong> Klik op een tegel om de details van dat onderwerp te lezen; boven de gegevens staat steeds kort waarom dat onderdeel relevant is.</div>'
      +'<div><strong>3.</strong> Heeft u een vraag of wilt u een tegenvoorstel doen over een onderwerp? Gebruik het Q&amp;A-blok onderaan dat onderwerp.</div>'
      +'</div>'
      +'<div style="margin:1rem 0;padding:.75rem 1rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r);font-size:11px;color:var(--muted);line-height:1.7">&#128274; <strong>Beveiliging &amp; AVG:</strong> <strong>'+esc(t.begeleider_naam||'Uw adviseur')+'</strong> is de verwerkingsverantwoordelijke voor de gegevens in dit traject conform de AVG — voor vragen kunt u contact opnemen via <a href=\"mailto:'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'\" style=\"color:var(--teal)\">'+esc(begeleiderWeergaveEmail(t.begeleider_email))+'</a>.'
      +'<div style="margin-top:.5rem;font-size:10px;color:#b8b6ac">Verwerkt via het '+BRAND.platformEcht+'-platform, techniek verzorgd door '+BRAND.kort+' — zie de <a href=\"privacy.html\" style=\"color:#b8b6ac\">verwerkersinformatie</a>.</div></div>'
      +aiSpelregelsHtml()
      +'<p>Met vriendelijke groet,<br><strong>'+esc(t.begeleider_naam||BRAND.contactpersoon)+'</strong><br><span style="font-size:12px;color:var(--muted)">Senior M&amp;A-adviseur &middot; '+esc(t.begeleider_bedrijf||BRAND.bedrijfKort)+'</span></p>'
      +'<div style="margin-top:.75rem;font-size:10px;color:#c8c5bc">Mogelijk gemaakt door '+BRAND.platformEcht+'</div>';
  }

  return '<div class="wrap anim">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&amp;A'+versieLabel()+'</div>'
    +'<div style="display:flex;gap:8px"><button class="btn-ghost btn-sm" onclick="printSchermMetAkkoord(\'Dossieroverzicht\',\'scherm_overzicht\')">PDF afdrukken</button>'
    +'<button class="btn-ghost btn-sm" onclick="uitloggen()">&#8592; Uitloggen</button>'
    +(S.rol==='tussen'?'<button class="btn-ghost btn-sm" id="logboek-btn">&#128221; Logboek</button>':'')
    +'</div><div style="display:flex;align-items:center;gap:10px;padding:.5rem 0"><span style="font-size:12px;color:var(--muted)">Huidige fase:</span><span id="cover-fase-badge" style="font-size:11px;font-weight:600;padding:3px 12px;border-radius:12px;background:var(--teal-bg);color:var(--teal);border:1px solid var(--teal-dark)">Laden...</span></div><div style="display:none">'
    +(isVerkoper()?'<button class="btn btn-sm" id="to-main-btn">Start invullen &#8594;</button>'
    :isTussen()?(t.koper_vrijgegeven
        ?'<button class="btn-ghost btn-sm" id="intrekken-btn">&#128275; Vrijgave intrekken</button>'
        :'<button class="btn btn-sm" id="vrijgeven-btn">&#128275; Koper toegang geven</button>')
      +' <button class="btn btn-sm" id="to-main-btn">Bekijk data &#8594;</button>'
      +' <button class="btn btn-sm" id="to-waardering-btn" style="background:var(--gold)">&#9654; Waardering</button>'
      +' <button class="btn btn-sm" id="gesprek-btn-cover" style="background:var(--teal-dim)">&#128172; Gesprek vastleggen</button>'
      +' <button class="btn btn-sm" id="ai-analyse-btn-cover" style="background:#6b7c93">&#9881; AI-analyse</button>'
    :'<button class="btn btn-sm" id="to-main-btn">Bekijk data &#8594;</button>'
    )
    +'</div></div>'
    +(vergrendeld?'<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:10px 14px;margin-bottom:1rem;font-size:13px;color:var(--red)">&#128274; <strong>Dit traject is vergrendeld op '+(t.vergrendeld_op?new Date(t.vergrendeld_op).toLocaleString('nl-NL'):'onbekend')+'.</strong> Verdere wijzigingen zijn niet meer mogelijk.</div>':'')
    +((isVerkoper()||isKoper())?'<div id="jr-portaal" class="jr-plek" style="margin-bottom:1rem"></div>':'') // #97 M&A Journey
    +(isKoper()&&!isAdmin()?'<div id="koper-overeenkomsten" class="mo-plek" style="margin-bottom:1rem"></div>':'') // KVM-009 B1
    +kvmWelkomHtml()
    +'<div class="cover-letter">'
    +'<div style="font-size:11px;color:var(--muted);margin-bottom:.5rem">' + esc(t.begeleider_bedrijf||BRAND.bedrijfKort) + ' &middot; M&amp;A Begeleiding &middot; '+datum+'</div>'
    +'<h2>'+( isVerkoper()?'Informatieverzoek due diligence':'Due diligence overzicht')+'</h2>'
    +'<div style="font-size:12px;color:var(--muted);margin-bottom:1.25rem">Trajectcode: <span style="font-family:IBM Plex Mono,monospace;color:var(--teal)">'+esc(S.code)+'</span></div>'
    +intro+'</div>'
    +(S.ndaTekst?'<div id="nda-sjabloon-blok" style="margin-top:1.5rem;background:#f3f0ff;border:1px solid #7c5cbf;border-radius:var(--r2);padding:1.25rem">'
      +'<div style="font-size:11px;font-weight:600;color:#7c5cbf;letter-spacing:.1em;text-transform:uppercase;margin-bottom:.6rem">&#128274; Non-Disclosure Agreement beschikbaar</div>'
      +'<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">De NDA is aangemaakt op '+(S.ndaDatum?new Date(S.ndaDatum).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'}):'-')+'. Lees de NDA door en retourneer de ondertekende versie aan de adviseur.</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:.5rem">'
      +(S.ndaDocId?'<a href="'+WORKER+'/mna/document/download/'+S.ndaDocId+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:12px;border-color:#7c5cbf;color:#7c5cbf;text-decoration:none">&#8681; Download NDA</a>':'<button id="nda-lees-btn" class="btn-ghost" style="font-size:12px;border-color:#7c5cbf;color:#7c5cbf">&#128065; Lees NDA</button>')
      +(S.ndaGetekend?'<div style="font-size:11px;padding:4px 10px;border-radius:12px;background:#f3f0ff;border:1px solid #7c5cbf;color:#7c5cbf;display:flex;align-items:center;gap:4px">&#10003; Getekend door '+esc(S.ndaGetekend)+'</div>':(!isAdmin()?'<button id="nda-teken-btn" class="btn" style="font-size:12px;padding:6px 14px;background:#7c5cbf">&#9998; Akkoord &amp; onderteken</button>':''))
      +'</div>'
      +'</div>':'')
    +((isVerkoper()||isKoper())&&S.loiTekst?'<div id="loi-sjabloon-blok" style="margin-top:1.5rem;background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="font-size:11px;font-weight:600;color:var(--gold);letter-spacing:.1em;text-transform:uppercase;margin-bottom:.6rem">&#128196; Letter of Intent beschikbaar</div>'
      +'<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">De LoI is aangemaakt op '+(S.loiDatum?new Date(S.loiDatum).toLocaleDateString("nl-NL",{day:"numeric",month:"long",year:"numeric"}):"—")+'. Lees de LoI door'+(isVerkoper()?' en upload de ondertekende versie via fase Juridisch &amp; Fiscaal':'')+'.</div>'
      +'<div style="display:flex;gap:8px">'
      +(S.loiDocId?'<a href="'+WORKER+'/mna/document/download/'+S.loiDocId+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:12px;text-decoration:none">&#8681; Download LoI</a>':('<button id="loi-lees-btn" class="btn-ghost" style="font-size:12px">&#128065; Lees LoI</button>'+'<button id="loi-print2-btn" class="btn" style="font-size:12px;background:var(--gold)">&#128196; Download / Print</button>'))
      +(S.loiGetekend?'<div style="font-size:11px;padding:4px 10px;border-radius:12px;background:var(--gold-bg);border:1px solid var(--gold);color:var(--gold);display:flex;align-items:center;gap:4px">&#10003; Getekend door '+esc(S.loiGetekend)+'</div>':(!isAdmin()?'<button id="loi-teken-btn" class="btn-ghost" style="font-size:12px;border-color:var(--gold);color:var(--gold)">&#9998; Akkoord &amp; onderteken</button>':''))
      +'</div></div>':'')
    // Composer-varianten van NDA/LoI (Transaction OS, 11 sep 2026 — vervangt de sjabloongenerator
    // als enige weg om deze twee documenten aan te maken). Alleen geladen als er GEEN sjabloon-NDA/
    // LoI is (S.ndaTekst/S.loiTekst leeg) — bestaande, al aangemaakte sjabloondocumenten blijven
    // gewoon zichtbaar zoals ze waren; nieuwe trajecten hebben straks alleen nog de composer-tekst.
    // Async gevuld in bindAll() (composerNdaLoiPanelen()), vandaar lege placeholders hier.
    +((isVerkoper()||isKoper())&&!isAdmin()&&!S.ndaTekst?'<div id="composer-nda-slot"></div>':'')
    +((isVerkoper()||isKoper())&&!isAdmin()&&!S.loiTekst?'<div id="composer-loi-slot"></div>':'')
    // MOU heeft nooit een sjabloon-generator gehad (uitsluitend TOS-composer) — geen S.mouTekst-guard
    // nodig, altijd tonen zodra er een verstuurd MoU-document is (partij-reviewcyclus, 20 sep 2026).
    +((isVerkoper()||isKoper())&&!isAdmin()?'<div id="composer-mou-slot"></div>':'')
    // BEM-reviewcyclus (21 sep 2026): net als MOU altijd tonen zodra er een verstuurde BEM is — de
    // backend (tosCanAccess/adressaten, dynamisch per bem_verk/bem_koper) bepaalt zelf of dit voor
    // déze partij daadwerkelijk relevant is; geen client-side rolaanname nodig.
    +((isVerkoper()||isKoper())&&!isAdmin()?'<div id="composer-bem-slot"></div>':'')
    // Exclusiviteitsovereenkomst-reviewcyclus (22 sep 2026): net als BEM legacy-inhoud, dunne
    // reviewlaag erbovenop — bindt beide partijen (Marcel expliciet bevestigd), dus altijd tonen
    // aan zowel verkoper als koper zodra er een verstuurde Excl bestaat.
    +((isVerkoper()||isKoper())&&!isAdmin()?'<div id="composer-excl-slot"></div>':'')
    // Teaser-generatie stond hier ook voor de verkoper zelf (expliciet verzoek Marcel, 23 aug 2026).
    // Op 12 sep 2026 teruggedraaid: de teaser wordt uitsluitend nog door de begeleider aangemaakt
    // (bg-teaser-actie in mna/04), niet meer door de verkoper zelf.
    +'<div id="partij-docs-sectie" style="margin-top:1.5rem"></div>'
    +'<div id="partij-gesprekken-sectie" style="margin-top:1rem"></div>'
    +((isVerkoper()||isKoper())?'<div id="meekijkers-sectie" style="margin-top:1rem"></div>':'')
    +(isVerkoper()?'<button class="btn" id="to-main-btn2" style="width:100%;margin-top:1rem">'+(totalFillPct()>0?'Verder met invullen':'Start met invullen')+' &#8594;</button>':'')
    +(isKoper()?'<button class="btn" id="to-main-btn2" style="width:100%;margin-top:1rem">Bekijk due diligence-informatie &#8594;</button>':'')
    +(isKoper()?'<button class="btn-outline" id="to-dataroom-btn2" style="width:100%;margin-top:.5rem">&#128196; Alle documenten bekijken</button>':'')
    // Koper-bod (11 sep 2026, Marcel: "kan de koper zelf een bod uitbrengen?" — "ja dat wil ik",
    // met de expliciete randvoorwaarde "alleen als de adviseur aan de kant van de verkoper staat").
    // Bij een buy-side/dual-mandate traject (opdrachtgever_rol != 'verkoper') is de koper-rol al de
    // eigen cliënt van de adviseur — die dient geen bod in bij zichzelf, dus geen sectie. Gevuld in
    // bindAll() (renderKoperBodSectie()), vandaar een lege placeholder hier.
    +(isKoper()&&t.koper_vrijgegeven&&(t.opdrachtgever_rol||'verkoper')==='verkoper'?'<div id="koper-bod-sectie" style="margin-top:1.5rem"></div>':'')
    +'</div>';
}

// Korte, sectoronafhankelijke uitleg per fase-onderdeel — waarom dit voor een koper relevant is.
// Losstaand van de (per sector wisselende) f.desc-labels, die zijn bedoeld als korte analist-titel,
// niet als uitleg voor een koper die deze omgeving voor het eerst ziet.
var KOPER_FASE_UITLEG={
  financieel:'Deze cijfers zijn de basis van de waardering en het dealvoorstel. Let op de opbouw van de omzet, de winstmarge en of die consistent is over de jaren.',
  commercieel:'Dit laat zien hoe afhankelijk de onderneming is van individuele klanten en hoe voorspelbaar de omzet blijft na overname.',
  partner:'Bij een mensenbedrijf hangt de continuïteit vaak af van sleutelpersonen. Hier ziet u wie dat zijn, of zij aanblijven en hoe groot die afhankelijkheid is.',
  compliance:'Regelgeving en dossierkwaliteit bepalen mede het risico dat u overneemt — hier staat of het kantoor aan de vereisten voldoet en of er lopende issues zijn.',
  it:'De systemen en automatiseringsgraad bepalen hoe efficiënt het kantoor werkt en hoe eenvoudig het te integreren is met uw eigen organisatie.',
  juridisch:'Dit onderdeel toont de juridische en fiscale structuur — belangrijk om te weten welke risico’s, verplichtingen of geschillen u mogelijk overneemt.',
  strategisch:'Hier vindt u de marktpositie en groeipotentie van de onderneming — relevant voor de vraag of de aankoop op langere termijn waarde toevoegt.'
};

// Sectoronafhankelijke intro-tekst per fase-onderdeel voor de VERKOPER (Marcel, 26 juli 2026):
// legt uit wat er in deze fase precies gevraagd wordt en waarom, vóór de velden zelf. Zelfde
// opzet als KOPER_FASE_UITLEG hierboven maar vanuit het perspectief van de invuller (verkoper),
// niet van de koper die het resultaat beoordeelt.
var VERKOPER_FASE_INTRO={
  financieel:'Deze cijfers vormen de basis voor de waardering en het dealvoorstel. Vul ze zo volledig mogelijk in en onderbouw met de gevraagde jaarrekeningen — hoe vollediger, hoe nauwkeuriger de waardering die hieruit volgt.',
  commercieel:'Hier laat u zien hoe uw klantenbestand is opgebouwd en hoe voorspelbaar de omzet is. Een koper wil weten hoe afhankelijk de onderneming is van een klein aantal grote klanten.',
  partner:'Bij een mensenbedrijf hangt de continuïteit vaak af van sleutelpersonen. Geef aan wie dat zijn, en wat er verandert als zij na de overname vertrekken.',
  compliance:'Vergunningen, certificeringen en dossierkwaliteit bepalen mede het risico dat een koper overneemt. Geef een eerlijk beeld, ook van eventuele lopende issues — dat voorkomt verrassingen verderop in het proces.',
  it:'Beschrijf de systemen die u gebruikt en hoe geautomatiseerd uw werkprocessen zijn. Dit helpt de koper inschatten hoe eenvoudig een integratie met de eigen organisatie zal verlopen.',
  juridisch:'Hier legt u de juridische en fiscale structuur vast — contracten, geschillen en verplichtingen. Volledigheid hier voorkomt vertraging of onaangename verrassingen bij de closing.',
  strategisch:'Beschrijf de marktpositie en groeikansen van de onderneming. Dit helpt een koper inschatten of de overname ook op langere termijn waarde toevoegt.'
};

// Verplicht openingsscherm voor de verkoper bij een NIEUW traject (punt #29, 26 juli 2026,
// Marcels expliciete keuze: verplicht bij eerste login, alleen voor nieuwe trajecten — bestaande
// trajecten hebben opening_voltooid al op 1 staan via de eenmalige backend-migratie, zie
// worker/07-mna-groepen.js). Legt adres/KvK/naam tekenbevoegde vast op traject-niveau plus
// partners/groepsstructuur (dezelfde /mna/entiteiten en /mna/partners-routes als de begeleider
// gebruikt, nu ook voor de verkoper opengesteld — geen aparte auth-header nodig, S.code in de URL
// is voor deze routes voldoende autorisatie voor de eigen verkoperrol).
function renderOpening(){
  var t=S.traject||{};
  var pt=getPartnerTerm();
  return '<div class="wrap anim">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&amp;A'+versieLabel()+'</div>'
    +'<button class="btn-ghost btn-sm" onclick="uitloggen()">&#8592; Uitloggen</button></div>'
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600;margin-bottom:.25rem">Welkom &mdash; voordat u begint</div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:1.5rem;max-width:640px">Voor <strong>'+esc(t.kantoor_naam||'')+'</strong> vragen we eerst een paar basisgegevens en, indien van toepassing, de '+esc(pt.meer)+' en groepsstructuur. Dit is eenmalig en duurt een paar minuten — daarna gaat u direct door naar de due diligence-vragen.</div>'
    +'<div class="panel" style="max-width:640px;margin-bottom:1.25rem">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.75rem">&#128274; Bedrijfsgegevens</div>'
    +'<div class="f" style="margin-bottom:.75rem"><label for="op-adres">Adres (statutair)</label><input type="text" id="op-adres" value="'+esc(t.verkoper_adres||'')+'"></div>'
    +'<div class="f" style="margin-bottom:.75rem"><label for="op-kvk">KvK-nummer</label><input type="text" id="op-kvk" value="'+esc(t.verkoper_kvk||'')+'"></div>'
    +'<div class="f"><label for="op-tekenbevoegde">Naam tekenbevoegde</label><input type="text" id="op-tekenbevoegde" value="'+esc(t.tekenbevoegde_naam||'')+'"></div>'
    +'</div>'
    +'<div class="panel" style="max-width:640px;margin-bottom:1.25rem">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#127970; Groepsstructuur</div>'
    +'<div style="font-size:12px;color:var(--muted);margin-bottom:1rem">Alleen relevant als er sprake is van een holding met werkmaatschappijen. Geen groepsstructuur? Dan kunt u dit overslaan.</div>'
    +'<div id="op-gs-lijst" style="margin-bottom:1rem;font-size:13px;color:var(--muted);font-style:italic">Laden...</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:.5rem">'
    +'<input type="text" id="op-gs-naam" placeholder="Naam entiteit" style="flex:2;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="op-gs-kvk" placeholder="KvK (optioneel)" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<button id="op-gs-toevoegen" style="background:var(--teal);color:#fff;border:none;padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600;white-space:nowrap">+ Toevoegen</button>'
    +'</div>'
    +'<label style="display:flex;align-items:flex-start;gap:6px;font-size:11px;color:var(--muted);margin-bottom:.5rem;cursor:pointer">'
    +'<input type="checkbox" id="op-gs-holding" style="margin-top:2px">'
    +'<span>Dit is de overkoepelende <strong>holding</strong>, niet een werkmaatschappij.</span>'
    +'</label>'
    +'<div id="op-gs-err" style="display:none;color:var(--red);font-size:12px;margin-top:.5rem"></div>'
    +'</div>'
    +'<div class="panel" style="max-width:640px;margin-bottom:1.25rem">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#129489;&#8205;&#128188; '+esc(pt.titel)+'</div>'
    +'<div style="font-size:12px;color:var(--muted);margin-bottom:1rem">Leg elke '+esc(pt.enkel)+' één keer vast. Werkt een '+esc(pt.enkel)+' bij meerdere entiteiten hierboven? Koppel deze dan aan alle betreffende entiteiten.</div>'
    +'<div id="op-pt-lijst" style="margin-bottom:1rem;font-size:13px;color:var(--muted);font-style:italic">Laden...</div>'
    +'<div id="op-pt-bewerk-status" style="display:none;font-size:12px;color:var(--teal);font-weight:600;margin-bottom:6px"></div>'
    +'<div style="display:flex;gap:8px;margin-bottom:6px">'
    +'<input type="text" id="op-pt-naam" placeholder="Naam '+esc(pt.enkel)+'" style="flex:2;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="op-pt-leeftijd" placeholder="Leeftijd" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:6px">'
    +'<input type="text" id="op-pt-verandering" placeholder="Veranderbereidheid" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="op-pt-opvolging" placeholder="Opvolgingskandidaat" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="op-pt-omzet" placeholder="Omzet incl. team (€)" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px">'
    +'</div>'
    +(isMaatschap()?'<div style="display:flex;gap:8px;margin-bottom:6px"><input type="text" id="op-pt-winstaandeel" placeholder="Winstaandeel deze maat (%)" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-size:13px"></div>':'')
    +'<div id="op-pt-entiteiten" style="font-size:12px;color:var(--muted);margin-bottom:8px">Gekoppelde entiteiten: <span style="font-style:italic">laden...</span></div>'
    +'<button id="op-pt-toevoegen" style="background:var(--teal);color:#fff;border:none;padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600">+ Toevoegen</button>'
    +'<button id="op-pt-annuleren" style="display:none;margin-left:8px;background:transparent;border:1px solid var(--border2);padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px">Annuleren</button>'
    +'<div id="op-pt-err" style="display:none;color:var(--red);font-size:12px;margin-top:.5rem"></div>'
    +'</div>'
    +'<div id="op-voltooien-err" style="display:none;color:var(--red);font-size:13px;margin-bottom:.75rem;max-width:640px"></div>'
    +'<button id="op-voltooien-btn" class="btn" style="font-size:14px;padding:10px 24px">Doorgaan naar due diligence &#8594;</button>'
    +'</div>';
}

// Bind-logica voor renderOpening() — guarded op ge('op-voltooien-btn') zodat dit veilig vanuit
// de algemene bindAll() aangeroepen kan worden, ook als het openingsscherm niet actief is.
function bindOpeningScreen(){
  var voltooienBtn=ge('op-voltooien-btn');
  if(!voltooienBtn)return;

  async function laadOpeningEntiteiten(){
    var lijstEl=ge('op-gs-lijst');
    if(!lijstEl)return;
    var sessie=S,code=S.code;
    var rows=await fetch(WORKER+'/mna/entiteiten/'+code).then(function(r){return r.json();}).catch(function(){return [];});
    // Een laat antwoord voor een vorige sessie/code of een vervangen scherm raakt niets.
    if(S!==sessie||S.code!==code||!lijstEl.isConnected)return;
    S._entiteiten=rows||[];
    if(!rows||!rows.length){lijstEl.innerHTML='<span style="font-style:italic">Nog geen entiteiten toegevoegd.</span>';}
    else{
      lijstEl.style.fontStyle='normal';
      lijstEl.innerHTML=rows.map(function(r){
        var holdingBadge=r.rol==='holding'?' <span style="font-size:9px;font-weight:700;color:var(--gold-dark);background:var(--gold-bg);border-radius:8px;padding:1px 6px;margin-left:4px">HOLDING</span>':'';
        return '<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--border);border-radius:7px;margin-bottom:6px">'
          +'<div style="flex:1"><div style="font-size:13px;color:var(--sub)">'+esc(r.naam)+holdingBadge+'</div>'+(r.kvk?'<div style="font-size:11px;color:var(--muted)">KvK '+esc(r.kvk)+'</div>':'')+'</div>'
          +'<button class="op-gs-verwijder" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid var(--border2);color:var(--red);border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Verwijderen</button>'
          +'</div>';
      }).join('');
      lijstEl.querySelectorAll('.op-gs-verwijder').forEach(function(btn){
        btn.onclick=async function(){
          await fetch(WORKER+'/mna/entiteiten/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'verwijderen',id:btn.dataset.id})});
          laadOpeningEntiteiten();laadOpeningPartners();
        };
      });
    }
    var entChkEl=ge('op-pt-entiteiten');
    if(entChkEl){
      // Tijdens een bewerking: aangevinkte keuze overnemen; een koppeling met een zojuist
      // verwijderde entiteit vervalt (de server ontkoppelt die al), andere koppelingen blijven.
      if(ptBewerk){
        var vorigZichtbaar=ptChecks().map(function(c){return c.value;});
        var nuIds=(rows||[]).map(function(r){return String(r.id);});
        ptBewerk.ids=ptHuidigeIds(ptBewerk).filter(function(id){return nuIds.indexOf(id)>=0||vorigZichtbaar.indexOf(id)<0;});
      }
      if(!rows||!rows.length){entChkEl.innerHTML='Gekoppelde entiteiten: <span style="font-style:italic">geen entiteiten toegevoegd — deze '+esc(getPartnerTerm().enkel)+' geldt dan voor het hele traject.</span>';}
      else{
        entChkEl.innerHTML='Gekoppelde entiteiten:<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px">'
          +rows.map(function(r){return '<label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="op-pt-ent-chk" value="'+esc(r.id)+'"> '+esc(r.naam)+'</label>';}).join('')
          +'</div>';
        if(ptBewerk)ptZetChecks(ptBewerk.ids);
      }
    }
  }

  // Bewerken (productpunt 18, 13 okt 2026), zelfde regels als toonPartnersModal in mna/04: hetzelfde
  // formulier, voorgevuld uit de laatst gelezen rij; opslaan stuurt het bestaande id naar dezelfde
  // POST /mna/partners (update van die rij, 404 bij onbekend id). Geen verwijderen + opnieuw
  // aanmaken, geen nieuwe route. Entiteit-id's zonder checkbox en het winstaandeel zonder invoerveld
  // gaan ongewijzigd mee. Een antwoord telt alleen voor dezelfde sessie (S), code en rol en een
  // scherm dat nog in beeld is; succes alleen na HTTP 2xx met ok:true en hetzelfde id, daarna wordt
  // de lijst opnieuw van de server gelezen. Een intussen gestarte nieuwere bewerking blijft staan.
  var ptBewerk=null,ptRijen=[],ptLaadNr=0,ptKnop=ge('op-pt-toevoegen');
  var PT_VELDEN=[['op-pt-naam','naam'],['op-pt-leeftijd','leeftijd'],['op-pt-verandering','veranderbereidheid'],['op-pt-opvolging','opvolgingskandidaat'],['op-pt-omzet','omzet_incl_team'],['op-pt-winstaandeel','winstaandeel_pct']];
  function ptChecks(){return Array.prototype.slice.call(document.querySelectorAll('.op-pt-ent-chk'));}
  function ptZetChecks(ids){ptChecks().forEach(function(c){c.checked=ids.indexOf(c.value)>=0;});}
  // Aangevinkte entiteiten plus de oorspronkelijke koppelingen waarvoor geen checkbox in beeld is.
  function ptHuidigeIds(bewerk){
    var chks=ptChecks(),zichtbaar=chks.map(function(c){return c.value;});
    return chks.filter(function(c){return c.checked;}).map(function(c){return c.value;}).concat(bewerk.ids.filter(function(id){return zichtbaar.indexOf(id)<0;}));
  }
  function ptToonModus(){
    var st=ge('op-pt-bewerk-status'),an=ge('op-pt-annuleren'),btn=ge('op-pt-toevoegen');
    if(!st||!an||!btn||btn!==ptKnop)return; // scherm vervangen: nooit een ander formulier aanpassen
    st.style.display=ptBewerk?'block':'none';st.textContent=ptBewerk?'Bewerken: '+ptBewerk.naam:'';
    an.style.display=ptBewerk?'inline-block':'none';
    if(!btn.disabled)btn.textContent=ptBewerk?'Opslaan':'+ Toevoegen';
  }
  function ptVulFormulier(waarden,ids){
    PT_VELDEN.forEach(function(v,i){var el=ge(v[0]);if(el)el.value=waarden[i];});
    ptZetChecks(ids);
  }
  function ptStartBewerk(id){
    if(!ptKnop||!ptKnop.isConnected)return;
    var errEl=ge('op-pt-err');errEl.style.display='none';
    var rij=ptRijen.find(function(r){return r&&String(r.id)===id;});
    if(!rij){errEl.textContent='Deze '+getPartnerTerm().enkel+' staat niet meer in de lijst.';errEl.style.display='block';return;}
    // Onopgeslagen invoer van vóór de eerste Bewerken-klik komt terug bij Annuleren.
    var vorig=ptBewerk?ptBewerk.vorig:{waarden:PT_VELDEN.map(function(v){var el=ge(v[0]);return el?el.value:'';}),ids:ptChecks().filter(function(c){return c.checked;}).map(function(c){return c.value;})};
    ptBewerk={id:rij.id,naam:String(rij.naam==null?'':rij.naam),ids:(Array.isArray(rij.entiteit_ids)?rij.entiteit_ids:[]).map(String),winst:rij.winstaandeel_pct==null?'':String(rij.winstaandeel_pct),vorig:vorig};
    ptVulFormulier(PT_VELDEN.map(function(v){return rij[v[1]]==null?'':String(rij[v[1]]);}),ptBewerk.ids);
    ptToonModus();
  }
  async function ptSlaBewerkingOp(btn){
    var bewerk=ptBewerk,sessie=S,code=S.code,rol=S.rol;
    var errEl=ge('op-pt-err');errEl.style.display='none';
    var waarde=function(id){return ge(id).value.trim();};
    var naam=waarde('op-pt-naam');
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    var winstEl=ge('op-pt-winstaandeel');
    var body={id:bewerk.id,naam:naam,leeftijd:waarde('op-pt-leeftijd'),veranderbereidheid:waarde('op-pt-verandering'),opvolgingskandidaat:waarde('op-pt-opvolging'),omzet_incl_team:waarde('op-pt-omzet'),winstaandeel_pct:winstEl?winstEl.value.trim():bewerk.winst,entiteit_ids:ptHuidigeIds(bewerk)};
    btn.disabled=true;btn.textContent='...';
    var res=await fetch(WORKER+'/mna/partners/'+code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(x){return x.json().then(function(d){return {http:!!x.ok,status:x.status,d:d&&typeof d==='object'?d:{}};},function(){return {http:!!x.ok,status:x.status,d:{}};});})
      .catch(function(){return {http:false,status:0,d:{}};});
    if(S!==sessie||S.code!==code||S.rol!==rol||!btn.isConnected)return;
    var gelukt=res.http&&res.d.ok===true&&res.d.id===bewerk.id;
    btn.disabled=false;
    if(gelukt){
      // Alleen de bewerking die nog open staat sluiten; een nieuwere bewerking of Annuleren blijft staan.
      if(ptBewerk===bewerk){ptBewerk=null;ptVulFormulier(PT_VELDEN.map(function(){return '';}),[]);}
      ptToonModus();laadOpeningPartners();return;
    }
    ptToonModus();
    // Invoer blijft staan; bij een intussen gestarte andere bewerking wordt die niet aangeraakt.
    var fout=res.status===401||res.status===403?'Geen toestemming om deze '+getPartnerTerm().enkel+' te bewerken.':(typeof res.d.error==='string'&&res.d.error)||'Fout bij opslaan';
    errEl.textContent=(ptBewerk!==bewerk?'Opslaan van '+bewerk.naam+' mislukt: ':'')+fout;
    errEl.style.display='block';
  }
  var ptAnnulerenBtn=ge('op-pt-annuleren');
  if(ptAnnulerenBtn)ptAnnulerenBtn.onclick=function(){
    if(!ptBewerk)return;
    var vorig=ptBewerk.vorig;ptBewerk=null;
    ptVulFormulier(vorig.waarden,vorig.ids);
    ge('op-pt-err').style.display='none';
    ptToonModus();
  };

  async function laadOpeningPartners(){
    var lijstEl=ge('op-pt-lijst');
    if(!lijstEl)return;
    var nr=++ptLaadNr,sessie=S,code=S.code;
    var rows=await fetch(WORKER+'/mna/partners/'+code).then(function(r){return r.json();}).catch(function(){return [];});
    // Alleen het laatst gestarte leesverzoek, in dezelfde sessie en op het nog getoonde scherm, telt.
    if(nr!==ptLaadNr||S!==sessie||S.code!==code||!lijstEl.isConnected)return;
    ptRijen=Array.isArray(rows)?rows:[];
    if(!rows||!rows.length){lijstEl.innerHTML='<span style="font-style:italic">Nog geen '+esc(getPartnerTerm().meer)+' toegevoegd.</span>';return;}
    lijstEl.style.fontStyle='normal';
    lijstEl.innerHTML=rows.map(function(r){
      var entNamen=(r.entiteit_ids||[]).map(function(id){var e=(S._entiteiten||[]).find(function(x){return x.id===id;});return e?e.naam:id;}).join(', ');
      return '<div style="display:flex;align-items:flex-start;gap:8px;padding:7px 10px;border:1px solid var(--border);border-radius:7px;margin-bottom:6px">'
        +'<div style="flex:1">'
        +'<div style="font-size:13px;color:var(--sub);font-weight:600">'+esc(r.naam)+(r.leeftijd?' &middot; '+esc(r.leeftijd)+' jaar':'')+'</div>'
        +(r.veranderbereidheid?'<div style="font-size:11px;color:var(--muted)">Veranderbereidheid: '+esc(r.veranderbereidheid)+'</div>':'')
        +(r.opvolgingskandidaat?'<div style="font-size:11px;color:var(--muted)">Opvolging: '+esc(r.opvolgingskandidaat)+'</div>':'')
        +(r.omzet_incl_team?'<div style="font-size:11px;color:var(--muted)">Omzet incl. team: &euro;'+esc(Number(r.omzet_incl_team).toLocaleString('nl-NL'))+'</div>':'')
        +(r.winstaandeel_pct?'<div style="font-size:11px;color:var(--muted)">Winstaandeel: '+esc(r.winstaandeel_pct)+'%</div>':'')
        +(entNamen?'<div style="font-size:11px;color:var(--teal)">'+esc(entNamen)+'</div>':'')
        +'</div>'
        +'<button class="op-pt-bewerk" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid var(--border2);color:var(--teal);border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Bewerken</button>'
        +'<button class="op-pt-verwijder" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid var(--border2);color:var(--red);border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Verwijderen</button>'
        +'</div>';
    }).join('');
    lijstEl.querySelectorAll('.op-pt-bewerk').forEach(function(btn){
      btn.onclick=function(){ ptStartBewerk(btn.dataset.id); };
    });
    lijstEl.querySelectorAll('.op-pt-verwijder').forEach(function(btn){
      btn.onclick=async function(){
        await fetch(WORKER+'/mna/partners/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'verwijderen',id:btn.dataset.id})});
        laadOpeningPartners();
      };
    });
  }
  var gsToevoegenBtn=ge('op-gs-toevoegen');
  if(gsToevoegenBtn)gsToevoegenBtn.onclick=async function(){
    var btn=this;var naamEl=ge('op-gs-naam');var kvkEl=ge('op-gs-kvk');var errEl=ge('op-gs-err');var holdingEl=ge('op-gs-holding');
    errEl.style.display='none';
    var naam=naamEl.value.trim();
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    btn.disabled=true;btn.textContent='...';
    var r=await fetch(WORKER+'/mna/entiteiten/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({naam:naam,kvk:kvkEl.value.trim(),rol:holdingEl&&holdingEl.checked?'holding':'werkmaatschappij'})}).then(function(x){return x.json();}).catch(function(){return {};});
    btn.disabled=false;btn.textContent='+ Toevoegen';
    if(r.ok){naamEl.value='';kvkEl.value='';if(holdingEl)holdingEl.checked=false;laadOpeningEntiteiten();}
    else{errEl.textContent=r.error||'Fout bij opslaan';errEl.style.display='block';}
  };
  var ptToevoegenBtn=ge('op-pt-toevoegen');
  if(ptToevoegenBtn)ptToevoegenBtn.onclick=async function(){
    var btn=this;
    if(ptBewerk)return ptSlaBewerkingOp(btn);
    var naamEl=ge('op-pt-naam'),leeftijdEl=ge('op-pt-leeftijd'),verEl=ge('op-pt-verandering'),opvEl=ge('op-pt-opvolging'),omzetEl=ge('op-pt-omzet'),winstEl=ge('op-pt-winstaandeel');
    var errEl=ge('op-pt-err');errEl.style.display='none';
    var naam=naamEl.value.trim();
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    var entIds=Array.prototype.slice.call(document.querySelectorAll('.op-pt-ent-chk:checked')).map(function(c){return c.value;});
    btn.disabled=true;btn.textContent='...';
    var r=await fetch(WORKER+'/mna/partners/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({naam:naam,leeftijd:leeftijdEl.value.trim(),veranderbereidheid:verEl.value.trim(),opvolgingskandidaat:opvEl.value.trim(),omzet_incl_team:omzetEl.value.trim(),winstaandeel_pct:winstEl?winstEl.value.trim():'',entiteit_ids:entIds})}).then(function(x){return x.json();}).catch(function(){return {};});
    btn.disabled=false;btn.textContent='+ Toevoegen';ptToonModus();
    // Een laat toevoeg-antwoord wist een intussen gestarte bewerking niet.
    if(r.ok){if(!ptBewerk){naamEl.value='';leeftijdEl.value='';verEl.value='';opvEl.value='';omzetEl.value='';if(winstEl)winstEl.value='';document.querySelectorAll('.op-pt-ent-chk').forEach(function(c){c.checked=false;});}laadOpeningPartners();}
    else{errEl.textContent=r.error||'Fout bij opslaan';errEl.style.display='block';}
  };
  voltooienBtn.onclick=async function(){
    var errEl=ge('op-voltooien-err');errEl.style.display='none';
    var adres=(ge('op-adres').value||'').trim();
    var kvk=(ge('op-kvk').value||'').trim();
    var tekenbevoegde=(ge('op-tekenbevoegde').value||'').trim();
    if(!adres||!kvk||!tekenbevoegde){
      errEl.textContent='Adres, KvK-nummer en naam tekenbevoegde zijn verplicht.';errEl.style.display='block';return;
    }
    voltooienBtn.disabled=true;voltooienBtn.textContent='Bezig...';
    var r=await fetch(WORKER+'/mna/opening/voltooien',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,verkoper_adres:adres,verkoper_kvk:kvk,tekenbevoegde_naam:tekenbevoegde})}).then(function(x){return x.json();}).catch(function(){return {};});
    if(r.ok){
      S.traject=Object.assign({},S.traject,{verkoper_adres:adres,verkoper_kvk:kvk,tekenbevoegde_naam:tekenbevoegde,opening_voltooid:1});
      S.screen='cover';
      renderApp();
    }else{
      voltooienBtn.disabled=false;voltooienBtn.textContent='Doorgaan naar due diligence →';
      errEl.textContent=r.error||'Opslaan mislukt, probeer opnieuw.';errEl.style.display='block';
    }
  };
  laadOpeningEntiteiten();
  laadOpeningPartners();
}

// Duidelijk zichtbare verplicht-markering bij een veldlabel. Vervangt het eerdere kale rode "*",
// dat zonder uitleg cryptisch was — een invuller herkent nu meteen dat het veld verplicht is
// (Marcel, 25 juli 2026). Eén helper zodat alle render-plekken identiek blijven.
function reqLabel(df){ return df.req ? ' <span class="req-tag">verplicht</span>' : ''; }

// Post-LoI (fase 2) helpers — losstaand van renderMain() zodat renderDocumentSectie()
// (mna/02-state-opslag-documenten.js) ze ook kan gebruiken voor de upload-knopkleur.
// Bepaal DD-fase: fase 1 (pre-LOI) of fase 2 (post-LOI). LET OP: loi_datum betekent alleen dat
// de LoI is aangemaakt/verstuurd door de begeleider, niet dat de verkoper 'm heeft ondertekend —
// alleen S.loiGetekend/t.loi_getekend (echte handtekening via /mna/teken) mag fase 2 ontgrendelen.
// Regressie juli 2026: loi_datum werd hier ten onrechte ook als "getekend" behandeld, waardoor
// fase-2-velden al vrijkwamen zodra de begeleider een LoI verstuurde.
// KVM-066 (ACC-4): in de testomgeving (backend niet productie) vervangt het eigen venster uit assets/kvm-test-onderteken.js de
// browserbevestiging; in productie blijft exact de bestaande confirm() staan.
async function ondertekenBevestigd(tekst){
  if(window.KVM_TESTONDERTEKENEN&&KVM_TESTONDERTEKENEN.actief())return KVM_TESTONDERTEKENEN.vraag();
  return confirm(tekst);
}
function isLoiGetekend(){
  return !!(S.loiGetekend || (S.traject && S.traject.loi_getekend));
}
// Zichtbaarheid post-LoI-vragen (Marcel, 21 aug 2026: "ik zie niet waar ik fase 2 moet uploaden"):
// de aanvullende velden staan al gelabeld "(post-LOI)" tussen de gewone velden van diezelfde
// categorie (zie mna/01-config-sectorprofielen.js, _hdr_*2-entries), maar dat was pas zichtbaar ná
// het aanklikken van die categorie — nergens een signaal wélke categorie nieuwe vragen heeft.
function fase2VeldenVoorCategorie(faseId){
  var fase=FASES.find(function(fx){return fx.id===faseId;});
  if(!fase)return [];
  return fase.dataFields.filter(function(df){return !df.header&&df.fase==='2';}).map(function(df){
    var val=(df.groepsniveau?S._groepData:S.data)[faseId+'_'+df.id]||'';
    return {label:df.label,ingevuld:!!val.trim()};
  });
}
function faseHeeftOpenstaandeFase2Velden(faseId){
  return fase2VeldenVoorCategorie(faseId).some(function(v){return !v.ingevuld;});
}

function renderMain(){
  var f=FASES[S.fase];
  var tp=totalFillPct();
  var vergrendeld=S.traject&&S.traject.status==='vergrendeld';
  // Bevinding 12 sep 2026 (Marcel, expliciet: "NEE, MOET VERKOPER DOEN"): fase Financieel is voor
  // de begeleider read-only — de server (worker/11-mna-tekenen-beheer.js, /mna/save) weigert die
  // schrijfactie sowieso al; hier alleen zodat de UI geen invoerveld toont dat toch geweigerd wordt.
  // B-FIN (Marcel 18-12-2026): besluit 12-09 aangepast; de adviseur voert financiële gegevens zelf in (herkomst blijft zichtbaar).
  var isRO=isKoper()||vergrendeld;
  var loiGetekend = isLoiGetekend();
  var huidigeDDFase = loiGetekend ? '2' : '1';

  var ov='<div class="fase-grid">';
  FASES.forEach(function(fase,i){
    var p=fillPct(fase.id);
    var toontFase2Badge=loiGetekend&&(isVerkoper()||isKoper()||isTussen())&&faseHeeftOpenstaandeFase2Velden(fase.id);
    ov+='<div class="fase-card'+(S.fase===i?' active':'')+'" data-fi="'+i+'">'
      +(toontFase2Badge?'<div style="position:absolute;top:6px;right:6px;font-size:9px;font-weight:700;background:var(--info);color:#fff;padding:2px 7px;border-radius:10px;letter-spacing:.03em" title="Nieuwe vragen beschikbaar na ondertekening LoI">POST-LOI</div>':'')
      +'<div class="fase-num">'+fase.num+'</div>'
      +'<div class="fase-name">'+fase.title+'</div>'
      +'<div class="fase-bar"><div class="fase-fill" style="width:'+p+'%;background:'+(p===100?'var(--teal)':p>50?'var(--gold)':'var(--red)')+'"></div></div>'
      +'<div class="fase-pct">'+p+'%</div>'
      +'</div>';
  });
  ov+='</div>';

  // Data fields
  var dataHtml='<div class="panel">';
  // DD fase banner
  if(isVerkoper()){
    if(!loiGetekend){
      dataHtml+='<div style="background:var(--teal-bg);border:1px solid var(--teal);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem;display:flex;align-items:center;gap:10px">'        +'<span style="font-size:16px">📋</span>'        +'<div><div style="font-size:12px;font-weight:600;color:var(--teal)">Fase 1 — Oriëntatie (pre-LoI)</div>'        +'<div style="font-size:11px;color:var(--teal-dim)">Na ondertekening van de LoI ontvangt u aanvullende vragen voor de volledige due diligence.</div></div>'        +'</div>';
    } else {
      dataHtml+='<div style="background:var(--info-bg);border:1px solid var(--info);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem;display:flex;align-items:center;gap:10px">'        +'<span style="font-size:16px">🔍</span>'        +'<div><div style="font-size:12px;font-weight:600;color:var(--info)">Fase 2 — Volledige due diligence (post-LoI)</div>'        +'<div style="font-size:11px;color:var(--info-dim)">De LoI is ondertekend. Vul de aanvullende velden in voor de volledige due diligence.</div></div>'        +'</div>';
    }
  }
  dataHtml+='<div class="sec-hdr">Informatie invullen</div>';
  // Specifiek opgevraagde items tonen (informatieverzoek van de begeleider) — voorheen berekend maar
  // nergens gerenderd (dode code, gevonden 21 aug 2026); nu ook expliciet per fase (was hardcoded op
  // fase 1, dus een post-LoI-verzoek was hier nooit zichtbaar voor de verkoper).
  if(isVerkoper()){
    var ivSelHuidig=huidigeDDFase==='2'?S._ivSelectie2:S._ivSelectie1;
    var ivGevraagdeItems=ivSelHuidig&&ivSelHuidig[f.id];
    if(ivGevraagdeItems&&ivGevraagdeItems.length){
      dataHtml+='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--gold-dark);margin-bottom:4px">&#128203; Specifiek opgevraagd door uw adviseur'+(huidigeDDFase==='2'?' (post-LoI)':'')+':</div>'
        +'<ul style="margin:0;padding-left:1.1rem;font-size:12px;color:var(--sub);line-height:1.6">'
        +ivGevraagdeItems.map(function(item){return '<li>'+esc(item)+'</li>';}).join('')
        +'</ul></div>';
    }
  }
  // Structureel checklistje van de post-LoI-velden voor déze categorie (Marcel, 21 aug 2026: "ik mis
  // een lijstje per categorie") — onafhankelijk van of er een informatieverzoek is verstuurd, gewoon
  // op basis van welke velden het sectorprofiel als fase 2 markeert. Toont ✓ voor al ingevulde velden
  // (bijv. via een geüpload document) zodat direct zichtbaar is wat nog ontbreekt.
  if((isVerkoper()||isTussen())&&loiGetekend){
    var f2Lijst=fase2VeldenVoorCategorie(f.id);
    if(f2Lijst.length){
      dataHtml+='<div style="background:var(--info-bg);border:1px solid var(--info);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--info);margin-bottom:6px">&#128203; Post-LoI-vragen voor '+esc(f.title)+':</div>'
        +'<ul style="margin:0;padding-left:0;list-style:none;font-size:12px;color:var(--sub);line-height:1.7">'
        +f2Lijst.map(function(v){return '<li>'+(v.ingevuld?'<span style="color:var(--teal)">&#10003;</span>':'<span style="color:var(--muted)">&#9675;</span>')+' '+esc(v.label)+'</li>';}).join('')
        +'</ul></div>';
    }
  }
  // Groepsstructuur (Fase 2): kiezer om cijfers per entiteit in te vullen i.p.v. alleen op groepsniveau
  if(!isKoper()&&S._entiteiten&&S._entiteiten.length){
    dataHtml+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:1rem;padding:.6rem .85rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r)">'
      +'<span style="font-size:11px;font-weight:600;color:var(--muted);white-space:nowrap">Invullen voor:</span>'
      +'<select id="entiteit-kiezer-form" style="flex:1;font-size:12px;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:5px 8px">'
      +'<option value=""'+(S._actieveEntiteit?'':' selected')+'>Groep (geconsolideerd)</option>'
      +S._entiteiten.map(function(e){return '<option value="'+esc(e.id)+'"'+(S._actieveEntiteit===e.id?' selected':'')+'>'+esc(e.naam)+'</option>';}).join('')
      +'</select></div>';
    // Consolidatiecheck: als er een handmatig/document-aangeleverd groepscijfer bestaat dat >5%
    // afwijkt van de som van de losse entiteiten, wordt dat hier zichtbaar — anders verdween dat
    // verschil stilzwijgend (de document-waarde wint altijd, zie consolideerFase() in de worker).
    if(!S._actieveEntiteit){
      var consolCheckRaw=S._groepData[f.id+'_consolidatieCheck'];
      var consolAfwijkingen=[];
      if(consolCheckRaw){try{consolAfwijkingen=JSON.parse(consolCheckRaw)||[];}catch(e){}}
      if(consolAfwijkingen.length){
        // Interactief: per afwijkend veld kiest de begeleider zelf welke waarde geldt — het aangeleverde
        // cijfer wint niet meer stilzwijgend (Marcel, 25 juli 2026). Alleen voor de begeleider; de
        // verkoper ziet dit keuzeblok niet (die vult in, de begeleider consolideert).
        // Uitzondering (12 sep 2026): voor fase Financieel mag de begeleider dit niet meer kiezen —
        // dat raakt cijfers, en die mag alleen de verkoper aanpassen.
        var magKiezen=isTussen(); // B-FIN 18-12-2026: ook in Financieel
        dataHtml+='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem">'
          +'<div style="font-size:12px;font-weight:600;color:var(--gold-dark);margin-bottom:6px">&#9888; Aangeleverde groepscijfers wijken af van de som van de entiteiten</div>'
          +consolAfwijkingen.map(function(a){
            var regel='<div style="font-size:11px;color:var(--sub);line-height:1.6;padding:5px 0;border-top:1px solid var(--gold)">'
              +'<strong>'+esc(a.label)+'</strong>: aangeleverd '+Number(a.documentWaarde).toLocaleString('nl-NL')+' vs. som entiteiten '+Number(a.somEntiteiten).toLocaleString('nl-NL')+' ('+a.verschilPct+'% verschil)';
            if(magKiezen){
              regel+='<div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap">'
                +'<button onclick="consolKies(\''+f.id+'\',\''+esc(a.veld)+'\',\'som\','+Number(a.somEntiteiten)+')" style="font-size:10px;font-weight:600;background:var(--teal);color:#fff;border:none;border-radius:var(--r);padding:3px 8px;cursor:pointer">Gebruik som van entiteiten ('+Number(a.somEntiteiten).toLocaleString('nl-NL')+')</button>'
                +'<button onclick="consolKies(\''+f.id+'\',\''+esc(a.veld)+'\',\'aangeleverd\',0)" style="font-size:10px;font-weight:600;background:none;color:var(--gold-dark);border:1px solid var(--gold);border-radius:var(--r);padding:3px 8px;cursor:pointer">Gebruik aangeleverd cijfer ('+Number(a.documentWaarde).toLocaleString('nl-NL')+')</button>'
                +'</div>';
            }
            return regel+'</div>';
          }).join('')
          +'<div style="font-size:10px;color:var(--muted);margin-top:6px;font-style:italic">'+(magKiezen?'Kies per veld welke waarde geldt. Een verschil ontstaat vaak door ontbrekende entiteitsdata of onderlinge (intercompany-)posten.':'Het aangeleverde cijfer wordt gebruikt totdat de begeleider een keuze maakt.')+'</div>'
          +'</div>';
      }
    }
  }else if(isKoper()&&S._entiteiten&&S._entiteiten.length){
    dataHtml+='<div style="margin-bottom:1rem;padding:.6rem .85rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r);font-size:11px;color:var(--sub);line-height:1.6">'
      +'<strong style="color:var(--muted);text-transform:uppercase;letter-spacing:.05em;font-size:10px">Geconsolideerde cijfers</strong><br>'
      +'De onderstaande gegevens zijn de som van '+S._entiteiten.length+' entiteiten binnen de groep: '+S._entiteiten.map(function(e){return esc(e.naam);}).join(', ')+'.'
      +'</div>';
  }
  // Audit-fix (25 juli 2026, op Marcels verzoek): niet duidelijk genoeg dat handmatig invullen +
  // documenten als bewijsstuk de standaardaanpak is, en AI-analyse een bewuste, aparte keuze
  // (het vinkje bij uploaden). Tekst over "wat gebeurt er bij een afwijking" is bewust precies:
  // gecontroleerd in autoFillFromExtraction() (mna/02-state-opslag-documenten.js) dat een handmatig
  // ingevulde waarde NOOIT wordt overschreven — maar alleen bij de belangrijkste financiële velden
  // (omzet/EBITDA e.d., via applyOrConflict) verschijnt ook een keuzescherm bij een afwijking; bij de
  // meeste overige velden (setIfEmpty) blijft uw waarde gewoon staan, zonder melding van de afwijking.
  var instrTxt=isVerkoper()?'<div style="font-size:11px;color:var(--muted);line-height:1.6;margin-bottom:1rem;padding-bottom:.75rem;border-bottom:1px solid var(--border)">'
    +'<strong style="color:var(--sub)">Vul de velden hieronder zelf in, of upload rechts uw documenten</strong> (jaarrekeningen, KvK-uittreksel, contracten) en laat ze automatisch invullen — beide kan, in elke volgorde. Documenten dienen ook als onderbouwing bij het dossier.<br>'
    +'Bij het uploaden kiest u zelf: <strong style="color:var(--sub)">"Alleen als bewijsstuk toevoegen"</strong> aangevinkt &rarr; het document wordt alleen bewaard, er verandert niets aan uw ingevulde velden. Niet aangevinkt (standaard) &rarr; de AI leest het document en vult ontbrekende velden automatisch aan.<br>'
    +'Een handmatig ingevulde waarde wordt nooit automatisch overschreven. Bij de belangrijkste financiële velden (zoals omzet en EBITDA) krijgt u bij een afwijkende waarde uit een document ook een keuzescherm om zelf de juiste waarde aan te wijzen.'
    +'</div>'
    :isKoper()&&KOPER_FASE_UITLEG[f.id]?'<div style="font-size:12px;color:var(--sub);line-height:1.7;margin-bottom:1rem;padding:.6rem .85rem;background:var(--card);border:1px solid var(--border);border-radius:var(--r)">&#128161; '+esc(KOPER_FASE_UITLEG[f.id])+'</div>':'';
  dataHtml+=instrTxt+'<div class="data-grid">';
  var fase2GetoondHeader=false;
  f.dataFields.forEach(function(df){
    // Fase 2 velden: toon als vergrendeld als LoI nog niet getekend
    var isFase2 = df.fase === '2';
    var blokkeer = isFase2 && !loiGetekend && isVerkoper();

    if(df.header){
      // Header altijd tonen maar met fade als fase 2 geblokkeerd
      if(isFase2 && !loiGetekend && isVerkoper()){
        if(!fase2GetoondHeader){
          dataHtml+='</div><div style="margin:1.5rem 0 .75rem;padding:.6rem 1rem;background:#f5f5f3;border:1px solid var(--border);border-radius:var(--r);grid-column:1/-1;display:flex;align-items:center;gap:8px">'            +'<span style="font-size:13px">🔒</span>'            +'<span style="font-size:11px;font-weight:600;color:var(--muted)">Aanvullende vragen beschikbaar na ondertekening LoI</span>'            +'</div><div class="data-grid">';
          fase2GetoondHeader=true;
        }
        return;
      }
      dataHtml+='</div><div style="font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--teal);margin:1.25rem 0 .6rem;padding-top:1rem;border-top:1px solid var(--border);grid-column:1/-1">'+df.label+'</div><div class="data-grid">';
      return;
    }
    // Blokkeer fase 2 velden als LoI niet getekend
    if(blokkeer){
      if(!fase2GetoondHeader){
        dataHtml+='</div><div style="margin:1.5rem 0 .75rem;padding:.6rem 1rem;background:#f5f5f3;border:1px solid var(--border);border-radius:var(--r);grid-column:1/-1;display:flex;align-items:center;gap:8px">'          +'<span style="font-size:13px">🔒</span>'          +'<span style="font-size:11px;font-weight:600;color:var(--muted)">Aanvullende vragen beschikbaar na ondertekening LoI</span>'          +'</div><div class="data-grid">';
        fase2GetoondHeader=true;
      }
      return; // Sla geblokkeerde velden over
    }
    // Groepsniveau-velden (bv. aantal partners) horen altijd bij de groep, ook als er een
    // entiteit actief is — anders lijkt hetzelfde partnerteam per BV een ander antwoord te geven.
    var val=(df.groepsniveau?S._groepData:S.data)[f.id+'_'+df.id]||'';
    // S.docRefs werd nooit ergens gevuld (dode infrastructuur) — herkomst komt uit veldBron(),
    // die al bestond voor de AI-verificatiestatus-samenvatting maar nooit per-veld werd getoond.
    var veldBronInfo=veldBron(f.id+'_'+df.id);
    var ref=(veldBronInfo&&veldBronInfo.bron==='ai_document'&&veldBronInfo.bron_doc)?veldBronInfo.bron_doc:null;
    var missing=S.showValidation&&df.req&&!val.trim();
    // Check of dit veld een openstaand conflict heeft
    var hasConflict=S._pendingConflicts&&S._pendingConflicts[f.id+'_'+df.id];
    // Groepsstructuur (Fase 2): op groepsniveau (geen actieve entiteit) zijn geaggregeerde velden
    // read-only — automatisch berekend uit de entiteiten, niet handmatig te overschrijven.
    var isGeaggregeerdInGroep=!S._actieveEntiteit&&S._entiteiten&&S._entiteiten.length&&isGeaggregeerdVeld(f.id,df.id);
    var toontGroepsniveauBadge=df.groepsniveau&&S._actieveEntiteit&&S._entiteiten&&S._entiteiten.length;
    dataHtml+='<div>';
    if(isRO){
      var roFragTitle=veldBronInfo&&veldBronInfo.bron_fragment?(' title="Uit het document: &quot;'+esc(veldBronInfo.bron_fragment)+'&quot;"'):'';
      var roHerkomst=val?herkomstTekst(f.id+'_'+df.id,val,f.id):''; // #73
      dataHtml+='<div class="f"><label>'+df.label+reqLabel(df)+(df.doc?' &#128196;':'')+'</label>'+(f.id==='financieel'&&typeof finHerkomstHtml==='function'?finHerkomstHtml(df.label,true):'')
        +'<div class="readonly-val'+(val?'':' empty')+'">'+(val?esc(val):'Niet ingevuld')+(roHerkomst?'<span class="herkomst" data-veld="'+esc(f.id+'_'+df.id)+'" style="color:var(--gold);font-size:11px;margin-left:8px;cursor:help"'+roFragTitle+'>'+(ref?'&#128196; ':'')+esc(roHerkomst)+'</span>':'')+'</div></div>';
    }else if(isGeaggregeerdInGroep){
      dataHtml+='<div class="f"><label>'+df.label+reqLabel(df)+' <span style="color:var(--teal);font-size:9px;font-weight:600">&#128279; som van entiteiten</span></label>'
        +'<div class="readonly-val" style="background:var(--teal-bg);border-color:var(--teal-dark)" title="Automatisch berekend uit de geregistreerde entiteiten — vóór eliminatie van onderlinge transacties. Wijzig per entiteit via de kiezer hierboven.">'+(val?esc(val):'Nog geen entiteitsdata')+'</div></div>';
    }else{
      var conflictStyle=hasConflict?'border-color:var(--gold);background:var(--gold-bg)':'';
      var conflictTitle=hasConflict?(' title="Document zegt: '+esc(hasConflict)+'"'):'';
      // Herkomst tonen zodra AI het veld daadwerkelijk heeft ingevuld (niet alleen "kan uit een
      // document komen" — df.doc/"ref" hierboven is alleen die generieke capaciteits-indicator).
      // bron_fragment (letterlijk citaat uit het brondocument) is alleen gekoppeld voor de
      // belangrijkste financiële cijfervelden — zie setIfEmpty/applyOrConflict-aanroepen.
      var bronFragTitle=veldBronInfo&&veldBronInfo.bron_fragment?('Uit het document: &quot;'+esc(veldBronInfo.bron_fragment)+'&quot;'):'Automatisch ingevuld uit dit document — controleer de waarde.';
      // #73: herkomst incl. documentsoort en boekjaar; in Financieel ook 'handmatig ingevuld' of 'herkomst onbekend'.
      var edHerkomst=val?herkomstTekst(f.id+'_'+df.id,val,f.id):'';
      var bronTag=(val&&ref)?' <span class="herkomst" data-veld="'+esc(f.id+'_'+df.id)+'" style="color:var(--gold-dark);font-size:9px;font-weight:600;cursor:help" title="'+bronFragTitle+'">&#128196; uit: '+esc(edHerkomst||ref)+(veldBronInfo&&veldBronInfo.bron_fragment?' &#128172;':'')+'</span>'
        :(edHerkomst?' <span class="herkomst" data-veld="'+esc(f.id+'_'+df.id)+'" style="color:var(--muted);font-size:9px;font-weight:600">'+esc(edHerkomst)+'</span>':'');
      // Audit-fix P2 (25 juli 2026, vierde ronde, Marcels keuze: hint tonen, nooit automatisch
      // overschrijven — ebitdaNorm blijft een bewust door de begeleider gevalideerd veld): waarschuw
      // niet-blokkerend als het ingevulde bedrag afwijkt van ebitda + normalisatie, voor het geval dat
      // per ongeluk vergeten is de genormaliseerde EBITDA opnieuw te berekenen na een wijziging.
      var ebitdaNormHint='';
      if(f.id==='financieel'&&df.id==='ebitdaNorm'&&val){
        var ebnBasis=(df.groepsniveau?S._groepData:S.data);
        var ebnRuw=ebnBasis[f.id+'_ebitda'], ebnPost=ebnBasis[f.id+'_normalisatie'];
        if(ebnRuw&&ebnPost){
          var ebnVerwacht=parseGeld(ebnRuw)+parseGeld(ebnPost);
          if(Math.abs(parseGeld(val)-ebnVerwacht)>1){
            ebitdaNormHint='<div style="font-size:11px;color:var(--gold-dark);background:var(--gold-bg);border:1px solid var(--gold);border-radius:4px;padding:4px 8px;margin-top:4px">&#9888; Wijkt af van EBITDA + normalisatie ('+fmtGeld(ebnVerwacht)+') — controleer of dit bewust is.</div>';
          }
        }
      }
      dataHtml+='<div class="f"><label for="df_'+df.id+'">'+df.label+reqLabel(df)+(df.doc?' <span style="color:var(--gold);font-size:9px">&#128196; ref</span>':'')+bronTag
        +(hasConflict?' <span style="color:var(--gold);font-size:9px;font-weight:600" title="Document geeft andere waarde: '+esc(hasConflict)+'">&#9888; afwijking</span>':'')
        +(toontGroepsniveauBadge?' <span style="color:var(--muted);font-size:9px;font-weight:600" title="Dit veld geldt voor de hele groep, niet alleen voor de geselecteerde entiteit — wijzigingen gelden overal.">&#128279; geldt voor hele groep</span>':'')+'</label>'
        +'<input type="text" id="df_'+df.id+'" value="'+esc(val)+'" placeholder="'+esc(df.ph)+'" class="'+(missing?'missing':'')+'" style="'+conflictStyle+'"'+conflictTitle+' oninput="userEdit(this)"'
        // KVM-005: bedragveld toont na verlaten de NL-notatie (€ 1.250.000); opgeslagen blijft de getypte waarde.
        +((typeof isGeldVeld==='function'&&isGeldVeld(f.id,df))?' data-geldveld="1" onfocus="geldVeldFocus(this)" onblur="geldVeldBlur(this)"':'')+'>'+ebitdaNormHint+(f.id==='financieel'&&typeof finHerkomstHtml==='function'?finHerkomstHtml(df.label,vergrendeld):'')+'</div>';
    }
    dataHtml+='</div>';
  });
  // #73: prognoses en nog niet afgesloten jaren uit documenten, apart van de historische cijfers.
  if(f.id==='financieel'&&typeof leesPrognoses==='function'){
    var prog=leesPrognoses(S.data);
    if(prog.length){
      var redenTekst={prognose:'prognose',lopend_jaar:'jaar nog niet afgesloten'};
      dataHtml+='</div><div id="prognose-uit-documenten" style="margin-top:1rem;padding:.75rem 1rem;border:1px solid var(--border2);border-radius:var(--r);background:var(--card)">'
        +'<div style="font-weight:600;font-size:13px;color:var(--head)">Prognoses en niet-afgesloten jaren uit documenten</div>'
        +'<div style="font-size:11px;color:var(--muted);margin:.25rem 0 .5rem">Deze cijfers staan los van de historische cijfers hierboven en worden daar niet in opgenomen.</div>'
        +'<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;padding:3px 6px">Jaar</th><th style="text-align:left;padding:3px 6px">Cijfer</th><th style="text-align:right;padding:3px 6px">Bedrag</th><th style="text-align:left;padding:3px 6px">Bron</th><th style="text-align:left;padding:3px 6px">Soort</th></tr></thead><tbody>'
        +prog.map(function(p){var gr={omzet:'Omzet',ebitda:'EBITDA',partnerBel:'Partnerbeloning',resultaat:'Nettoresultaat',dgaSalaris:'DGA-salaris',rentelasten:'Rentelasten',brutomarge:'Brutomarge',ebitdaMarge:'EBITDA-marge (%)'}[p.grootheid]||p.grootheid;return '<tr style="border-top:1px solid var(--border)"><td style="padding:3px 6px">'+(p.jaar?esc(String(p.jaar)):'jaar onbekend')+'</td><td style="padding:3px 6px">'+esc(gr)+'</td><td style="padding:3px 6px;text-align:right">'+esc(typeof fmtGeld==='function'?fmtGeld(parseGeld(p.waarde)):p.waarde)+'</td><td style="padding:3px 6px">'+esc(p.bron||'')+'</td><td style="padding:3px 6px">'+esc(redenTekst[p.reden]||p.reden||'')+'</td></tr>';}).join('')
        +'</tbody></table>';
    }
  }
  dataHtml+='</div>'+(S.showValidation&&getMissing().find(function(m){return m.fase.startsWith(f.num);})
    ?'<div style="font-size:12px;color:var(--red);margin-top:.5rem">&#9888; Vul alle als <span class="req-tag">verplicht</span> gemarkeerde velden in voor een volledig beeld.</div>':'')+'</div>';

  // Marcel-only: checklist + rode vlaggen + notities + AI
  var extraHtml='';
  // Toon koper reactie voor tussenpersoon en Marcel
  if(isTussen()||(!isVerkoper()&&!isKoper())){
    var kReactie=S.koperReacties&&S.koperReacties[f.id];
    if(kReactie){
      extraHtml='<div class="panel" style="border-color:var(--gold);margin-bottom:1rem">'
        +'<div class="sec-hdr" style="color:var(--gold)">&#128172; Koper opmerking</div>'
        +'<div style="font-size:13px;color:var(--mid);line-height:1.7;font-style:italic;padding:.75rem;background:var(--gold-bg);border-radius:var(--r)">'+esc(kReactie)+'</div>'
        +'</div>';
    }
  }
  if(isTussen()||(!isVerkoper()&&!isKoper())){
    var chkHtml='<div class="panel"><div class="sec-hdr">Checklist (intern)</div>';
    f.items.forEach(function(item,i){var key=f.id+'_'+i;var on=!!S.checked[key];chkHtml+='<div class="chk-item'+(on?' on':'')+'" data-key="'+key+'"'+(isKoper()?' style="cursor:default"':'')+'><div class="chk-box">'+(on?'&#10003;':'')+'</div><div class="chk-lbl">'+item+'</div></div>';});
    chkHtml+='<div class="sec-hdr" style="margin-top:1rem;color:var(--red)">Rode vlaggen &mdash; gesignaleerd?</div>';
    f.redflags.forEach(function(rf,i){var key=f.id+'_rf_'+i;var on=!!S.checked[key];chkHtml+='<div class="chk-item rf'+(on?' on':'')+'" data-key="'+key+'"'+(isKoper()?' style="cursor:default"':'')+'><div class="chk-box">'+(on?'&#10003;':'')+'</div><div class="chk-lbl">'+rf+'</div></div>';});
    chkHtml+='</div>';
    // Keuzelog: toon gemaakte keuzes bij conflicten voor deze fase
    var faseChoices=(S._choiceLog||[]).filter(function(c){return c.key.startsWith(f.id+'_');});
    var choiceLogHtml='';
    if(faseChoices.length){
      choiceLogHtml='<div style="margin-top:.75rem;padding:.6rem .75rem;background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);font-size:11px">'
        +'<div style="font-weight:600;color:var(--gold);margin-bottom:.4rem">&#128221; Gemaakte keuzes bij conflicten</div>'
        +faseChoices.map(function(c){
          return '<div style="padding:3px 0;border-bottom:1px solid var(--border);color:var(--mid)">'
            +'<strong>'+esc(c.label)+'</strong>: gekozen <strong style="color:'+(c.gekozen==='document'?'var(--teal)':'var(--sub)')+'">'+esc(c.waarde)+'</strong>'
            +' <span style="color:var(--muted)">('+esc(c.gekozen==='document'?'uit '+c.bron:'handmatig ingevoerd')+')</span>'
            +(c.verworpen?' &mdash; verworpen: <span style="text-decoration:line-through;color:var(--muted)">'+esc(c.verworpen)+'</span>':'')
            +' <span style="color:var(--muted);font-size:10px">'+esc(c.ts)+'</span>'
            +'</div>';
        }).join('')
        +'</div>';
    }
    // Fase Financieel: notitie is voor de begeleider ook read-only (12 sep 2026, zelfde besluit als
    // veldwaarden/checklist) — anders kon er getypt worden in een veld dat de server toch weigert,
    // zonder dat direct duidelijk is dat dat niet wordt opgeslagen.
    var notitieReadOnly=isKoper();
    var notHtml='<div class="panel"><div class="sec-hdr">Notities (intern)</div>'
      +(notitieReadOnly?'<div style="font-size:13px;color:var(--mid);font-style:italic">'+(S.notities[f.id]||'Geen notities.')+'</div>'
        :'<textarea id="notitie_'+f.id+'" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;color:var(--sub);resize:vertical;min-height:70px;outline:none" placeholder="Interne bevindingen en aandachtspunten..." oninput="notitieEdit(this)">'+(S.notities[f.id]||'')+'</textarea>')
      // N-146: na een conflict blijft de eigen, niet-opgeslagen notitietekst beschikbaar; de gebruiker kiest zelf.
      +(!notitieReadOnly&&S._notitieHerstel&&S._notitieHerstel[f.id]?'<div id="notitie-herstel" style="margin-top:.4rem;padding:.5rem .7rem;border:1px solid var(--gold);background:var(--gold-bg);border-radius:var(--r);font-size:12px;color:var(--sub)"><strong>Uw niet-opgeslagen tekst:</strong> <span style="white-space:pre-wrap">'+esc(S._notitieHerstel[f.id])+'</span><div style="margin-top:.4rem;display:flex;gap:6px"><button class="btn-ghost btn-sm" onclick="notitieHerstel(\''+f.id+'\',true)">Mijn tekst terugzetten</button><button class="btn-ghost btn-sm" onclick="notitieHerstel(\''+f.id+'\',false)">Versie van de ander houden</button></div></div>':'')
      +'<div style="display:flex;align-items:center;gap:.75rem;margin-top:.3rem"><div style="font-size:11px;color:var(--muted)">'+(notitieReadOnly?'':'Wijzigingen worden automatisch opgeslagen.')+'</div><div id="save-ind" class="save-indicator">&#10003; Opgeslagen</div></div>'
      +choiceLogHtml
      +'</div>';
    var aiText=S.aiTexts[f.id];var aiLoad=S.aiLoading[f.id];
    // KVM-037: een financiële analyse is voor de adviseur; de server (worker/19) weigert die aan de verkoper. Vervangt N-160.
    var aiNietVoorRol=!isTussen()&&f.id==='financieel';
    var aiBodyHtml;
    if(aiLoad)aiBodyHtml='<div style="display:flex;align-items:center;gap:8px;color:var(--mid);font-size:13px"><div class="spin" style="border-color:var(--border2);border-top-color:var(--teal);width:14px;height:14px;border-width:2px"></div>Genereren...</div>';
    else if(aiNietVoorRol&&!aiText)aiBodyHtml='<div style="color:var(--muted);font-size:13px">De financiële analyse maakt je adviseur op basis van de cijfers die je hier aanlevert.</div>';
    else if(!aiText)aiBodyHtml='<div style="color:var(--muted);font-size:13px">Klik op Genereer advies voor een analyse op basis van de ingevulde data, checklist en notities.</div>';
    else if(aiText==='__ERROR__')aiBodyHtml='<div style="color:var(--red);font-size:13px">Verbindingsfout. Probeer opnieuw.</div>';
    else{
      var h=aiText;
      // Verwijder pipe-tabellen (| Veld | Status | ... |)
      h=h.replace(/^\|[-| ]+\|$/gm,'');
      h=h.replace(/^\|.+\|$/gm,function(line){
        // Zet pipe-rijen om naar gewone tekst zonder pipes
        return line.replace(/^\||\|$/g,'').split('|').map(function(s){return s.trim();}).filter(Boolean).join(' — ');
      });
      // Verwijder technische statuswoorden
      h=h.replace(/\b(NIET GEVERIFIEERD|ONVOLLEDIG GEDOCUMENTEERD|ONVOLLEDIG|NIET GEVERIFIEERD|HOOG|MIDDELMATIG|LAAG|KRITIEK)\b/g,'');
      // Verwijder dubbele spaties en lege regels
      h=h.replace(/  +/g,' ').replace(/\n{3,}/g,'\n\n');
      // Markdown naar HTML
      h=h.replace(/## ([^\n]+)/g,function(_,t){return '<h3>'+t+'</h3>';});
      h=h.replace(/\*\*([^*]+)\*\*/g,function(_,t){return '<strong>'+t+'</strong>';});
      h=h.split('\n\n').map(function(p){
        p=p.trim();
        if(!p)return '';
        if(p.charAt(0)==='<')return p;
        // Bullets omzetten naar leesbare zinnen
        if(/^[-•]\s/m.test(p)){
          return '<ul>'+p.split('\n').filter(function(l){return l.trim();}).map(function(l){
            return '<li>'+l.replace(/^[-•]\s*/,'')+'</li>';
          }).join('')+'</ul>';
        }
        return '<p>'+p+'</p>';
      }).join('');
      aiBodyHtml=h;
    }
    var aiHtml='<div class="ai-panel"><div class="ai-hdr"><div><div class="ai-title">AI-advies: '+f.title+'</div><div class="ai-sub">Intern analyse-instrument</div></div>'
      +(!isKoper()&&!isVerkoper()&&!aiNietVoorRol?'<button class="btn-gen" id="gen-btn" '+(aiLoad?'disabled':'')+'>'+(aiLoad?'<div class="spin"></div> Genereren...':aiText&&aiText!=='__ERROR__'?'Opnieuw':'Genereer advies')+'</button>':'')
      +'</div><div class="ai-body">'+aiBodyHtml+'</div></div>';
    extraHtml+=chkHtml+notHtml+aiHtml;
  }

  // Q&A module (koper stelt vragen of tegenvoorstellen, begeleider beantwoordt — iedereen ziet antwoorden)
  // 23 aug 2026: module-vinkje 'qa' in marilyn had tot nu toe geen client- of server-gate — nu
  // beide toegevoegd (zelfde patroon als Contracten/AI-analyse).
  var qaModuleAan=!S.modules||S.modules.qa!==false;
  if(qaModuleAan&&(isKoper()||isTussen())){
    extraHtml+='<div class="panel" style="border-color:var(--gold)" id="qa-panel-'+f.id+'">'
      +'<div class="sec-hdr" style="color:var(--gold)">&#10067; Q&A — vragen, voorstellen &amp; antwoorden</div>'
      +'<div id="qa-lijst-'+f.id+'" style="margin-bottom:1rem"><div style="font-size:12px;color:var(--muted);font-style:italic">Laden...</div></div>'
      +(isKoper()?'<div style="border-top:1px solid var(--border);padding-top:.75rem;margin-top:.5rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--gold);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.5rem">Nieuw bericht</div>'
        +'<div style="display:flex;gap:14px;margin-bottom:.5rem">'
        +'<label style="font-size:12px;color:var(--sub);display:flex;align-items:center;gap:5px;cursor:pointer"><input type="radio" name="qa-type-'+f.id+'" value="vraag" checked> Vraag</label>'
        +'<label style="font-size:12px;color:var(--sub);display:flex;align-items:center;gap:5px;cursor:pointer"><input type="radio" name="qa-type-'+f.id+'" value="voorstel"> Tegenvoorstel</label>'
        +'</div>'
        +'<input type="text" id="qa-bedrag-'+f.id+'" style="display:none;width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 11px;font-family:IBM Plex Mono,monospace;font-size:13px;color:var(--sub);outline:none;margin-bottom:.5rem" placeholder="Bedrag van uw tegenvoorstel">'
        +'<textarea id="qa-input-'+f.id+'" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;color:var(--sub);resize:vertical;min-height:70px;outline:none" placeholder="Typ uw vraag over deze fase..."></textarea>'
        +'<div style="display:flex;justify-content:flex-end;margin-top:.5rem">'
        +'<button id="qa-btn-'+f.id+'" class="btn btn-sm" style="background:var(--gold);font-size:12px">Versturen</button>'
        +'</div></div>':'')
      +'</div>';
  }
  var nav='<div class="fase-nav">'
    +(isVerkoper()?'<button class="btn-ghost btn-sm" id="cover-btn">&#128196; Cover letter</button>':'')
    +(isKoper()?'<button class="btn-ghost btn-sm" id="cover-btn">&#8592; Terug naar overzicht</button>':'')
    +(isTussen()?'<button class="btn-ghost btn-sm" onclick="saveCurrent();S.screen=\'begeleider\';renderApp()">&#8592; Terug naar dashboard</button>':'')
    +(S.fase>0?'<button class="btn-ghost btn-sm" id="prev-btn">&#8592; Vorige</button>':'')
    +'<div style="flex:1"></div>'
    +(!isKoper()&&!vergrendeld?'<button class="btn-ghost btn-sm" id="opslaan-btn" style="color:var(--teal);border-color:var(--teal)">&#128190; Opslaan</button>':'')
    +(isVerkoper()&&!vergrendeld?(function(){
        var fid=FASES[S.fase].id;
        var isAfgerond=S.faseStatus&&S.faseStatus[fid]&&S.faseStatus[fid].afgerond;
        var fp=fillPct(fid);
        if(isAfgerond){
          return '<button class="btn btn-sm" id="fase-heropen-btn" style="background:var(--muted);font-size:11px">&#10003; Afgerond — Heropenen</button>';
        } else if(fp>=50){
          return '<button class="btn btn-sm" id="fase-afronden-btn" style="background:var(--gold);font-size:11px">&#10003; Fase afronden</button>';
        }
        return '';
      })():'')
    +'<button class="btn-ghost btn-sm" id="sum-btn">Overzicht</button>'
    +(S.fase<FASES.length-1?'<button class="btn btn-sm" id="next-btn">Volgende &#8594;</button>':'<button class="btn btn-sm" id="sum-btn2">Afronden &#10003;</button>')
    +'</div>';

  var lockedBanner=vergrendeld?'<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:10px 14px;margin-bottom:1rem;font-size:13px;color:var(--red)">&#128274; <strong>Dit traject is vergrendeld.</strong> U kunt geen wijzigingen meer doorvoeren.</div>':'';
  // Verkoper-identiteit: de backend stuurt kantoor_naam pas ná een getekende NDA naar de koper.
  // Vóór dat moment een nette anonieme aanduiding i.p.v. een lege titel.
  var trajNaamWeergave=(S.traject&&S.traject.kantoor_naam)||(isKoper()?'Verkooptraject — bedrijfsnaam vrij na NDA':(S.code||''));

  return '<div class="wrap anim">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&amp;A'+versieLabel()+'</div>'
    +'<div style="display:flex;align-items:center;gap:8px">'
    +'<span style="font-size:11px;color:var(--muted)">'+esc(trajNaamWeergave)+'</span>'
    +'<button class="btn-ghost btn-sm" onclick="saveCurrent();S.screen=\'handleiding\';renderApp()">&#128214; Handleiding</button>'
    +legUitKnop('fase')
    +'<button class="btn-ghost btn-sm" onclick="printSchermMetAkkoord(\'Due diligence\',\'scherm_due_diligence\')">PDF</button>'
    +'</div></div>'
    +lockedBanner
    // MASTER #91 F5 (28 okt 2026): verkopersreview van het concept-IM (mna/14) — alleen de verkoper, en
    // alleen zodra de adviseur een versie heeft gedeeld; anders een lege string.
    +renderImReviewVerkoper()
    // Juridische documenten (19 aug 2026, op verzoek Marcel: NDA/LoI/etc. waren voor verkoper/koper
    // alleen zichtbaar op het openingsscherm (renderCover, S.screen='cover'), dat na de eerste keer
    // inloggen niet meer bezocht wordt — dus feitelijk onvindbaar tijdens het reguliere invullen.
    // laadPartijDocs() bestond al (met rolfilter + Signhost-status + dataroom-koppeling) en wordt nu
    // ook hier aangeroepen, zelfde #partij-docs-sectie-element, geen nieuwe logica.
    +((isVerkoper()||isKoper())?('<div class="panel" id="pd-panel" style="margin-bottom:1rem;padding:0">'
      +'<div id="pd-toggle-hdr" tabindex="0" role="button" aria-expanded="true" aria-controls="pd-body" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
      +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128196; Juridische documenten</span>'
      +'<span id="pd-chevron" style="font-size:12px;color:var(--muted)">&#9650;</span>'
      +'</div><div id="pd-body" style="display:block;padding:0 1rem 1rem"><div id="partij-docs-sectie">Laden...</div></div></div>'):'')
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600;margin-bottom:.25rem">'+esc(trajNaamWeergave)+'</div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:1rem">Verplichte velden ingevuld: <span style="font-family:IBM Plex Mono,monospace;font-weight:600;color:'+(tp===100?'var(--teal)':tp>50?'var(--gold)':'var(--red)')+'">'+tp+'%</span><span style="font-size:11px;color:var(--muted);margin-left:6px">('+totalFillPct(null,true)+' verplicht · '+FASES.length+' fasen)</span></div>'
    +'<div style="font-size:12px;color:var(--muted);margin-bottom:10px">'+(isTussen()?'Controlelijst '+esc(f.title)+': '+pct(f.id)+'% afgevinkt. ':'')+'Ingevuld is geen controle of goedkeuring.</div>'
    +'<div class="prog-bar"><div class="prog-fill" style="width:'+tp+'%;background:'+(tp===100?'var(--teal)':tp>50?'var(--gold)':'var(--red)')+'"></div></div>'
    +ov
    +'<div style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:.2rem">'+f.num+'. '+f.title+'</div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:'+(isVerkoper()&&VERKOPER_FASE_INTRO[f.id]?'.5rem':'1.25rem')+'">'+f.desc+'</div>'
    +(isVerkoper()&&VERKOPER_FASE_INTRO[f.id]?'<div style="font-size:12px;color:var(--sub);line-height:1.6;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1.25rem">'+esc(VERKOPER_FASE_INTRO[f.id])+'</div>':'')
    +'<div class="data-grid-sidebar">'+dataHtml+renderDocumentSectie(f.id)+renderBankmutatiesSectie(f.id)+'</div>'
    // Productpunt 3 (9 okt 2026): financiële broncontrole (mna/09) — alleen verkoper/begeleider in fase
    // Financieel; de functie zelf geeft voor koper/andere fases een lege string en doet dan geen verzoek.
    +renderFinancieleBroncontrole(f.id)
    // MASTER #91 F3 (28 okt 2026): kolommenbalans en exploitatieoverzicht (mna/15), alleen fase Financieel.
    +renderKolommenbalans(f.id)
    // MASTER #91 fase B: normalisaties, prognose en kerncijfers (mna/16), alleen fase Financieel.
    +renderFinancieleAnalyse(f.id)
    // MASTER #91 fase C: verdienmodel, klanten, werksoort en tarieven (mna/17), alleen fase Commercieel.
    +renderKlantanalyse(f.id)
    // MASTER #91 fase D: personeel (Partners & personeel), huisvesting (Juridisch & fiscaal), IT (mna/18).
    +renderOrganisatie(f.id)
    // MASTER #91 fase E v4b: beeldmateriaal voor het IM (mna/19), alleen fase Strategisch & markt.
    +renderImBeeld(f.id)
    // MASTER #91 fase E v4: contracten en juridische aandachtspunten (mna/20), alleen fase Juridisch & fiscaal.
    +renderJuridisch(f.id)
    // Productpunt 5 (10 okt 2026): read-only groepsbeeld (mna/11) uit de al geladen S._mnaData — alleen
    // verkoper/begeleider in fase Financieel; geen verzoek, geen opslag, geen berekening.
    +renderGroepsbeeld(f.id)
    // Productpunt 4 (10 okt 2026): juridische broncontrole (mna/10) — alleen verkoper/begeleider in fase
    // Juridisch; voor koper/andere fases een lege string en dan geen verzoek.
    +renderJuridischeBroncontrole(f.id)
    // MASTER #91 F2 (28 okt 2026): transactievorm (mna/13) — alleen verkoper/begeleider in fase
    // Strategisch & markt; voor koper/andere fases een lege string en dan geen verzoek.
    +renderTransactiemodel(f.id)
    +extraHtml+nav+'</div>';
}

// Compact overzicht "hoe ver staat elk onderdeel" op het samenvattingsscherm — anders is alleen
// het groepspercentage zichtbaar en moet je per entiteit apart het invulscherm openen om te zien
// hoe ver dat onderdeel staat (Marcel, juli 2026).
function entiteitOverzichtHtml(){
  var lijst=entiteitFillOverzicht();
  if(!lijst.length)return '';
  var kleur=function(p){return p===100?'var(--teal)':p>50?'var(--gold)':'var(--red)';};
  var rijen=lijst.map(function(r){
    return '<div style="display:flex;align-items:center;justify-content:space-between;padding:7px 12px;border-bottom:1px solid var(--border)">'
      +'<span style="font-size:12px;color:'+(r.id?'var(--sub)':'var(--head)')+';font-weight:'+(r.id?'400':'600')+'">'+esc(r.naam)+'</span>'
      +'<span style="font-family:IBM Plex Mono,monospace;font-size:12px;font-weight:600;color:'+kleur(r.pct)+'">'+r.pct+'%</span>'
      +'</div>';
  }).join('');
  return '<div class="panel" style="margin-bottom:1.5rem;padding:0">'
    +'<div style="padding:.75rem 12px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);border-bottom:1px solid var(--border)">Invulling per onderdeel</div>'
    +rijen
    +'</div>';
}

function renderSummary(){
  var missing=getMissing();
  var vergrendeld=S.traject&&S.traject.status==='vergrendeld';
  var completeFases=FASES.filter(function(f){return fillPct(f.id)===100;});
  var incompleteFases=FASES.filter(function(f){return fillPct(f.id)<100;});

  // ── KRITIEKE DISCREPANTIE-CHECK (geen API, puur rekenen) ────────────────
  var kritiekeDiscrepanties=[];

  function parseGeldCheck(v){
    if(!v)return null;
    // Fix 5 aug 2026: punten zijn NL-duizendtal-scheiding, nooit decimaal — eerst verwijderen.
    // Fix 1 sep 2026: teken behouden (zie parseGeld in mna/03) — anders zou een negatieve EBITDA in
    // een discrepantie-check als positief worden vergeleken.
    var str=String(v).trim();
    var negatief=/^[^\d]*[-−–—‑－]\s*\d/.test(str)||/\d\s*[-−–—‑－]\s*$/.test(str)||/^\(.*\d.*\)$/.test(str);
    var n=str.replace(/[^0-9,.]/g,'').replace(/\./g,'').replace(',','.');
    var parsed=parseFloat(n);
    if(isNaN(parsed))return null;
    return negatief?-parsed:parsed;
  }
  // Percentageveld: hier IS '.' een decimaalteken (in tegenstelling tot parseGeldCheck hierboven,
  // die voor eurobedragen '.' als NL-duizendtal-scheiding wegstript) — anders werd "8.2" gelezen
  // als 82 (Marcel, 19 sep 2026, gevonden op EBITDA-marge in deze discrepantiecheck, blokkeerde
  // dossier-vrijgeven op een niet-bestaande fout). Alleen de komma wordt naar een punt omgezet.
  function parsePctCheck(v){
    if(!v)return null;
    var str=String(v).trim();
    var negatief=/^[^\d]*[-−–—‑－]\s*\d/.test(str)||/\d\s*[-−–—‑－]\s*$/.test(str)||/^\(.*\d.*\)$/.test(str);
    var n=str.replace(/[^0-9,.]/g,'').replace(',','.');
    var parsed=parseFloat(n);
    if(isNaN(parsed))return null;
    return negatief?-parsed:parsed;
  }

  var o1=parseGeldCheck(S.data['financieel_omzet1']);
  var o2=parseGeldCheck(S.data['financieel_omzet2']);
  var o3=parseGeldCheck(S.data['financieel_omzet3']);
  var ebitdaAbs=parseGeldCheck(S.data['financieel_ebitda']);
  var ebitdaMarge=parsePctCheck(S.data['financieel_ebitdaMarge']);
  // Sectorafhankelijk (21 aug 2026, live-testbug): accountancy/zorg noemen dit 'partnerBel', mkb
  // gebruikt 'dgaSalaris', itsoftware kent dit concept niet — zie getEigenaarBeloningsVeld() in
  // mna/01-config-sectorprofielen.js. Voorheen hardcoded op 'financieel_partnerBel' met de tekst
  // "Partnerbeloning", waardoor mkb/itsoftware-trajecten altijd bleven vastlopen op een veld dat
  // voor die sector nooit bestond, en zorg/mkb de verkeerde term ("partner" i.p.v. "eigenaar") zagen.
  var eigBelVeld=getEigenaarBeloningsVeld();
  var partnerBel=eigBelVeld?parseGeldCheck(S.data['financieel_'+eigBelVeld.veldId]):null;
  var eigBelLabel=eigBelVeld?eigBelVeld.label:'Eigenaar-/partnerbeloning';

  // Waarschuwingen (15 sep 2026, Marcel, akkoord): niet-blokkerende bevindingen — reële,
  // berekenbare bedrijfssituaties (dalende omzet, eigenaar die bijstort i.p.v. onttrekt, een
  // verlieslatend jaar, een ongebruikelijke omzetsprong) horen de gebruiker te waarschuwen, niet
  // het dossier onvoorwaardelijk te blokkeren. De oude tekst verwees naar "voeg een toelichting
  // toe in de notitie van fase Strategisch" — die toelichting-uitzondering bestond nergens in de
  // code, dus dit blokkeerde de verkoper definitief, zonder uitweg (gevonden door Marcel, live op
  // productie). Alleen bevindingen die een waardering echt onmogelijk maken (ontbrekende
  // brondata, of twee ingevoerde getallen die elkaar rekenkundig tegenspreken) blijven blokkerend.
  var waarschuwingen=[];

  // 1. Ontbrekende kritieke financiële velden — blokkerend: zonder deze data is er letterlijk
  // niets te berekenen, geen toelichting kan dat oplossen.
  if(!o1||!o2||!o3) kritiekeDiscrepanties.push('Jaaromzet voor alle drie jaren is verplicht voor een indicatieve waardering. Vul omzet jaar 1, 2 en 3 in.');
  if(!ebitdaAbs&&!ebitdaMarge) kritiekeDiscrepanties.push('EBITDA ontbreekt volledig (zowel absoluut als marge). Dit is de basis voor de waarderingsberekening.');
  // Alleen verplicht stellen als deze sector het concept ook daadwerkelijk kent (itsoftware: nooit).
  if(eigBelVeld&&!partnerBel) kritiekeDiscrepanties.push(eigBelLabel+' ontbreekt. Zonder dit gegeven kan de EBITDA niet genormaliseerd worden.');

  // 2. Negatieve EBITDA-marge — een verlieslatend jaar is een reële, berekenbare situatie
  // (waarschuwing); een overduidelijk verkeerd ingevoerd percentage (>50%, vaak een decimale fout
  // zoals 0.168 i.p.v. 16.8) blijft wél blokkerend, dat is vrijwel altijd een invoerfout.
  if(ebitdaMarge!==null){
    if(ebitdaMarge<0) waarschuwingen.push('EBITDA-marge is negatief ('+ebitdaMarge+'%) — een verlieslatend jaar. De waardering wordt hier expliciet op gebaseerd; controleer dat dit klopt.');
    if(ebitdaMarge>50) kritiekeDiscrepanties.push('EBITDA-marge is '+ebitdaMarge+'% — onrealistisch hoog voor de sector (norm 15-25%). Controleer of het percentage correct is ingevoerd (niet als decimaal 0.168 in plaats van 16.8%).');
  }

  // 3. Consistentiecheck EBITDA-absoluut vs marge × omzet — blokkerend: dit zijn twee door de
  // gebruiker zelf ingevoerde getallen die elkaar rekenkundig tegenspreken, geen reëel scenario.
  if(o3&&ebitdaAbs&&ebitdaMarge){
    var berekendEbitda=o3*(ebitdaMarge/100);
    var afwijking=Math.abs(berekendEbitda-ebitdaAbs)/ebitdaAbs;
    if(afwijking>0.15){
      kritiekeDiscrepanties.push(
        'EBITDA-inconsistentie: EBITDA absoluut ('+ebitdaAbs.toLocaleString('nl-NL')+') wijkt meer dan 15% af van '
        +'marge × omzet ('+ebitdaMarge+'% × '+o3.toLocaleString('nl-NL')+' = '+Math.round(berekendEbitda).toLocaleString('nl-NL')+'). '
        +'Controleer of absoluut bedrag en percentage bij hetzelfde boekjaar horen.'
      );
    }
  }

  // 4. Onverklaarbare omzetsprong (>50% jaar op jaar) — waarschuwing: kan een reële oorzaak hebben
  // (overname, groot eenmalig contract, COVID-effect); berekenbaar, geen blokkade nodig.
  if(o1&&o2){
    var groei12=((o2-o1)/o1)*100;
    if(Math.abs(groei12)>50) waarschuwingen.push(
      'Omzetgroei jaar 1→2 is '+Math.round(groei12)+'% — ongebruikelijk groot. Controleer of de juiste jaren zijn ingevoerd.'
    );
  }
  if(o2&&o3){
    var groei23=((o3-o2)/o2)*100;
    if(Math.abs(groei23)>50) waarschuwingen.push(
      'Omzetgroei jaar 2→3 is '+Math.round(groei23)+'% — ongebruikelijk groot. Controleer of de juiste jaren zijn ingevoerd.'
    );
  }

  // 5. Dalende omzettrend (jaar 3 < jaar 1) — waarschuwing: vervelend, maar prima te waarderen.
  if(o1&&o3&&o3<o1){
    waarschuwingen.push(
      'Omzet jaar 3 ('+o3.toLocaleString('nl-NL')+') is lager dan omzet jaar 1 ('+o1.toLocaleString('nl-NL')+') — een dalende trend. Dit is een aandachtspunt voor een koper, geen reden om de waardering te blokkeren.'
    );
  }

  // 6. Eigenaarsbeloning hoger dan EBITDA — waarschuwing, geen blokkade. Dit is niet per se een
  // invoerfout: bij een slecht draaiende onderneming kan de eigenaar juist bijstorten in plaats
  // van onttrekken (Marcel, 15 sep 2026: "de mogelijkheid dat een eigenaar i.p.v. salaris juist
  // privéstortingen doet, als de tent gewoon slecht draait"). De genormaliseerde EBITDA mag dan
  // negatief uitkomen — dat is precies het soort rode vlag die een koper moet zien, niet iets om
  // achter "waardering onmogelijk" te verbergen.
  if(partnerBel&&ebitdaAbs&&partnerBel>ebitdaAbs){
    waarschuwingen.push(
      eigBelLabel+' ('+partnerBel.toLocaleString('nl-NL')+') is hoger dan EBITDA absoluut ('+ebitdaAbs.toLocaleString('nl-NL')+') — dit leidt tot een negatieve genormaliseerde EBITDA. Kan kloppen bij een slecht draaiende onderneming (eigenaar stort bij i.p.v. te onttrekken); controleer de invoer als dit onbedoeld is.'
    );
  }

  var heeftKritiek=kritiekeDiscrepanties.length>0;
  var heeftWaarschuwing=waarschuwingen.length>0;
  // ── EINDE CHECK ─────────────────────────────────────────────────────────

  // Summary cards
  var cards='';
  FASES.forEach(function(f){
    var p=fillPct(f.id); // KVM-049: ingevuld is voor alle rollen dezelfde telling; de checklist van de begeleider staat er apart naast
    var dataRows='';
    f.dataFields.forEach(function(df){var v=S.data[f.id+'_'+df.id];var r=S.docRefs[f.id+'_'+df.id];if(v)dataRows+='<div style="display:flex;justify-content:space-between;font-size:12px;padding:3px 0;border-bottom:1px solid var(--border)"><span style="color:var(--muted)">'+df.label+(df.req?' *':'')+'</span><span style="font-family:IBM Plex Mono,monospace;font-size:11px">'+esc(v)+(r?' <span style="color:var(--gold)">&#128196;'+esc(r)+'</span>':'')+'</span></div>';else if(df.req)dataRows+='<div style="font-size:12px;padding:3px 0;border-bottom:1px solid var(--border);color:var(--red)">&#9888; '+df.label+': niet ingevuld</div>';});
    var rfHits=f.redflags.filter(function(_,i){return S.checked[f.id+'_rf_'+i];});
    cards+='<div class="panel" style="border-color:'+(p===100?'var(--teal)':'var(--border)')+'"><div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;margin-bottom:.5rem;display:flex;justify-content:space-between"><span>'+(isVerkoper()?'':f.num+'. ')+f.title+'</span><span style="color:'+(p===100?'var(--teal)':p>50?'var(--gold)':'var(--red)')+'">'+p+'%'+((!isVerkoper()&&!isKoper())?' <span style="font-size:10px;color:var(--muted);font-weight:400" title="Checklist van de begeleider, los van ingevuld">· checklist '+pct(f.id)+'%</span>':'')+'</span></div>'
      +dataRows+(rfHits.length&&!isVerkoper()&&!isKoper()?'<div style="margin-top:.4rem">'+rfHits.map(function(rf){return '<div style="font-size:11px;color:var(--red)">&#9888; '+rf+'</div>';}).join('')+'</div>':'')
      +(S.notities[f.id]&&!isVerkoper()&&!isKoper()?'<div style="font-size:11px;color:var(--mid);margin-top:.35rem;font-style:italic">'+esc(S.notities[f.id].substring(0,120))+'</div>':'')
      +'</div>';
  });

  // Missing fields block
  var missingHtml='';
  if(missing.length&&isVerkoper()){
    missingHtml='<div class="panel" id="dd-missing-velden" style="border-color:var(--red)">'
      +'<div style="font-size:13px;font-weight:600;color:var(--red);margin-bottom:.75rem">&#9888; Nog '+missing.reduce(function(a,m){return a+m.fields.length;},0)+' verplichte velden niet ingevuld</div>';
    missing.forEach(function(m){
      missingHtml+='<div style="margin-bottom:.6rem"><div style="font-size:12px;font-weight:600;color:var(--sub);margin-bottom:.2rem">'+esc(m.fase)+'</div>';
      m.fields.forEach(function(field){
        missingHtml+='<div style="font-size:12px;color:var(--red);padding:2px 0 2px .75rem;display:flex;align-items:center;justify-content:space-between;gap:8px">'
          +'<span>&#8212; '+esc(field.label)+'</span>'
          +'<button class="missing-veld-link" data-fase-idx="'+m.faseIdx+'" data-veld-id="'+field.id+'" style="font-size:11px;color:var(--teal);background:none;border:none;cursor:pointer;text-decoration:underline;flex-shrink:0;padding:0">Ga naar veld &#8594;</button>'
          +'</div>';
      });
      missingHtml+='</div>';
    });
    missingHtml+='</div>';
  }

  var tp=totalFillPct(); var tpCheck=Math.round(FASES.reduce(function(a,f){return a+pct(f.id);},0)/FASES.length);
  return '<div class="wrap anim">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&amp;A'+versieLabel()+'</div>'
    +'<div style="display:flex;gap:8px"><button class="btn-ghost btn-sm" onclick="printSchermMetAkkoord(\'Samenvatting\',\'scherm_samenvatting\')">PDF</button><button class="btn-ghost btn-sm" id="back-main">&#8592; Terug</button></div></div>'
    +(vergrendeld?'<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:10px 14px;margin-bottom:1rem;font-size:13px;color:var(--red)">&#128274; Vergrendeld op '+(S.traject.vergrendeld_op?new Date(S.traject.vergrendeld_op).toLocaleString('nl-NL'):'')+'</div>':'')
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600;margin-bottom:.25rem">DD Samenvatting</div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:1.5rem">'+esc(S.traject&&S.traject.kantoor_naam||S.code)+' &middot; '+new Date().toLocaleDateString('nl-NL',{day:'2-digit',month:'long',year:'numeric'})+'</div>'
    +'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:1.5rem">'
    +'<div class="panel" style="text-align:center;padding:1rem"><div style="font-family:Playfair Display,serif;font-size:1.8rem;font-weight:600;color:'+(tp===100?'var(--teal)':tp>50?'var(--gold)':'var(--red)')+'">'+tp+'%</div><div style="font-size:10px;text-transform:uppercase;color:var(--muted)">'+((!isVerkoper()&&!isKoper())?'Ingevuld · checklist '+tpCheck+'%':'Ingevuld')+'</div></div>'
    +'<div class="panel" style="text-align:center;padding:1rem"><div style="font-family:Playfair Display,serif;font-size:1.8rem;font-weight:600;color:var(--teal)">'+completeFases.length+'</div><div style="font-size:10px;text-transform:uppercase;color:var(--muted)" title="Alle verplichte velden van deze fase zijn ingevuld — dit zegt niets over of het bijbehorende brondocument ook daadwerkelijk is geüpload.">Fasen velden compleet</div></div>'
    +'<div class="panel" style="text-align:center;padding:1rem"><div style="font-family:Playfair Display,serif;font-size:1.8rem;font-weight:600;color:var(--red)">'+missing.reduce(function(a,m){return a+m.fields.length;},0)+'</div><div style="font-size:10px;text-transform:uppercase;color:var(--muted)">Velden ontbreken</div></div>'
    +'</div>'
    +entiteitOverzichtHtml()
    +missingHtml
    +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+cards+'</div>'
    +(heeftKritiek&&isVerkoper()?
      '<div style="background:var(--red-bg);border:2px solid var(--red);border-radius:var(--r2);padding:1.25rem;margin-top:1.5rem">'
      +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:.75rem">'
      +'<span style="font-size:1.5rem">&#9940;</span>'
      +'<div style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--red)">Dossier kan niet worden vrijgegeven</div>'
      +'</div>'
      +'<div style="font-size:12px;color:var(--red);margin-bottom:.75rem;line-height:1.6">'
      +'Er zijn <strong>'+kritiekeDiscrepanties.length+' kritieke discrepantie(s)</strong> gevonden die een betrouwbare indicatieve waardering onmogelijk maken. '
      +'Los deze op voordat u het dossier kunt vrijgeven. Er is geen uitzondering mogelijk.'
      +'</div>'
      +'<div style="display:flex;flex-direction:column;gap:8px">'
      +kritiekeDiscrepanties.map(function(d,i){
        return '<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:.75rem 1rem;display:flex;gap:10px">'
          +'<span style="color:var(--red);font-weight:700;flex-shrink:0">'+(i+1)+'.</span>'
          +'<span style="font-size:12px;color:var(--sub);line-height:1.6">'+esc(d)+'</span>'
          +'</div>';
      }).join('')
      +'</div>'
      +'<button class="btn" id="naar-financieel-btn" style="margin-top:.875rem;font-size:12px;padding:8px 16px;background:var(--red)">&#128270; Naar fase Financieel &#8594;</button>'
      +'</div>'
    :'')
    +(heeftWaarschuwing&&isTussen()?
      '<div style="background:var(--gold-bg);border:2px solid var(--gold);border-radius:var(--r2);padding:1.25rem;margin-top:1.5rem">'
      +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:.75rem">'
      +'<span style="font-size:1.5rem">&#9888;</span>'
      +'<div style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--gold-dark)">Aandachtspunten voor de waardering</div>'
      +'</div>'
      +'<div style="font-size:12px;color:var(--sub);margin-bottom:.75rem;line-height:1.6">'
      +'De waardering wordt gewoon berekend en getoond — deze punten zijn reële bevindingen die een koper zal opmerken, geen invoerfouten. Neem ze mee in de toelichting bij fase Strategisch als dat helpt.'
      +'</div>'
      +'<div style="display:flex;flex-direction:column;gap:8px">'
      +waarschuwingen.map(function(d,i){
        return '<div style="background:var(--card);border:1px solid var(--gold);border-radius:var(--r);padding:.75rem 1rem;display:flex;gap:10px">'
          +'<span style="color:var(--gold-dark);font-weight:700;flex-shrink:0">'+(i+1)+'.</span>'
          +'<span style="font-size:12px;color:var(--sub);line-height:1.6">'+esc(d)+'</span>'
          +'</div>';
      }).join('')
      +'</div>'
      +'</div>'
    :'')
    +'<div style="margin-top:1.5rem;background:var(--panel);border:2px solid '+(S.dossierVrijgegeven?'var(--teal)':heeftKritiek?'var(--border)':'var(--gold)')+';border-radius:var(--r2);padding:1.5rem">'
    +(S.dossierVrijgegeven
      ?'<div style="display:flex;align-items:center;gap:12px">'
        +'<div style="font-size:2rem">&#10003;</div>'
        +'<div><div style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--teal)">Dossier vrijgegeven</div>'
        +'<div style="font-size:12px;color:var(--muted);margin-top:.25rem">U heeft het dossier formeel aangeboden aan de begeleider. De begeleider is per e-mail geïnformeerd.</div></div></div>'
      :(isVerkoper()
        ?'<div style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--head);margin-bottom:.25rem">&#128274; Dossier vrijgeven</div>'
          +'<div style="font-size:12px;color:var(--muted);margin-bottom:1rem">Controleer alle fases. Wanneer u klaar bent, geeft u het dossier formeel vrij. De begeleider ontvangt dan automatisch een melding en kan aan de slag.</div>'
          +(function(){
            var aantalAfgerond=FASES.filter(function(f){return S.faseStatus&&S.faseStatus[f.id]&&S.faseStatus[f.id].afgerond;}).length;
            var pct=totalFillPct();
            var html='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:.75rem">';
            FASES.forEach(function(f){
              var afg=S.faseStatus&&S.faseStatus[f.id]&&S.faseStatus[f.id].afgerond;
              html+='<span style="font-size:11px;padding:3px 10px;border-radius:12px;background:'+(afg?'var(--teal-bg)':'var(--card)')+';border:1px solid '+(afg?'var(--teal)':'var(--border2)')+';color:'+(afg?'var(--teal)':'var(--muted)')+'">'+(afg?'&#10003; ':'')+f.num+'. '+f.title+'</span>';
            });
            html+='</div>';
            html+='<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">'+aantalAfgerond+' van '+FASES.length+' fases afgerond &middot; '+pct+'% ingevuld</div>';
            if(heeftKritiek){
              html+='<div style="font-size:13px;color:var(--red);font-weight:600;padding:.75rem 1rem;background:var(--red-bg);border-radius:var(--r);text-align:center">&#9940; Vrijgave geblokkeerd — los de discrepanties hierboven op</div>';
            } else if(missing.length){
              var aantalOpen=missing.reduce(function(a,m){return a+m.fields.length;},0);
              html+='<div style="font-size:12px;color:var(--red);padding:.5rem .75rem;background:var(--red-bg);border-radius:var(--r);margin-bottom:.75rem">'
                +'&#9888; Nog '+aantalOpen+' verplichte veld(en) niet ingevuld — vul deze eerst aan voordat u het dossier kunt vrijgeven. '
                +'Niet alle velden zijn automatisch uit documenten af te leiden.'
                +'<div style="margin-top:.5rem"><a href="#dd-missing-velden" style="color:var(--red);font-weight:600;text-decoration:underline">&#8593; Bekijk welke velden nog ontbreken</a></div>'
                +'</div>';
            } else {
              html+='<button class="btn" id="dossier-vrijgeven-btn" style="width:100%">&#128228; Dossier vrijgeven aan begeleider</button>';
            }
            return html;
          })()
        :''))
    +'</div>'
    +'</div>';
}

// P1-IP-4 (27 sep 2026): finaleCheck() (DD-consistentie-check-analyse) verwijderd — bewezen dode
// code: het element finale-check-btn/-out werd nergens in de HTML-templates daadwerkelijk
// gerenderd (bevestigd via repo-brede grep), dus btn/out waren altijd null en de functie keerde
// via haar eigen if(!btn||!out)return; meteen terug — geen enkele caller kon deze ooit bereiken.
// De volledige prompt-instructietekst stond desondanks nog wél in de publiek downloadbare bundel
// (view-source-leak van KVM-methodiek, los van of de knop klikbaar was) — verwijderd in plaats van
// migreren, want een backend-endpoint bouwen voor onbereikbare code is pure verspilling (werkregel
// 41/43). Wordt dit ooit weer opgepakt, dan hoort de instructietekst vanaf het begin server-side.

async function generateAI(faseId){
  var f=FASES.find(function(x){return x.id===faseId;});if(!f)return;
  saveCurrent();S.aiLoading[faseId]=true;renderApp();
  var dataLines=[];f.dataFields.forEach(function(df){var v=S.data[f.id+'_'+df.id];var r=S.docRefs[f.id+'_'+df.id];if(v)dataLines.push(df.label+': '+v+(r?' (doc: '+r+')':''));});
  var chk=f.items.filter(function(_,i){return S.checked[faseId+'_'+i];});
  var open=f.items.filter(function(_,i){return !S.checked[faseId+'_'+i];});
  var rfs=f.redflags.filter(function(_,i){return S.checked[faseId+'_rf_'+i];});
  var sectorProfiel=getSectorProfiel();
  var sectorLabel=sectorProfiel.label||'MKB';
  var sectorNormen=sectorProfiel.aiNormen||'';
  try{
    // P1-IP-4 (27 sep 2026): instructietekst + AI-aanroep verhuisd naar worker/19-info-fases.js
    // (/mna/analyse/fase/genereer) — hier alleen nog data die deze rol toch al ziet (eigen DD-velden,
    // checklist, sectorbenchmark-tekst die na N-83 al geautoriseerd is opgehaald).
    var resp=await fetchMetTimeout(WORKER+'/mna/analyse/fase/genereer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,faseId:faseId,faseTitel:f.title,dataLines:dataLines,checklistGereed:chk,checklistOpen:open,redVlaggen:rfs,notities:S.notities[faseId],sectorLabel:sectorLabel,sectorNormen:sectorNormen,trajectType:S.traject&&S.traject.traject_type,kantoorNaam:S.traject&&S.traject.kantoor_naam,begeleiderNaam:S.traject&&S.traject.begeleider_naam})},180000);
    if(!resp.ok)throw new Error('HTTP '+resp.status);
    var rd=await resp.json();
    if(!rd.ok||!rd.tekst)throw new Error(rd.error||'Leeg antwoord');
    S.aiTexts[faseId]=rd.tekst;
  }catch(e){S.aiTexts[faseId]='__ERROR__';}
  S.aiLoading[faseId]=false;renderApp();
}

// Herkent de interne opslagmarkering van een eigen-PDF-upload (bijv. '[EIGEN PDF GEÜPLOAD: bestand.pdf]').
// Als deze in een documenttekst voorkomt zonder bijbehorende docId, is het bestand zelf niet
// teruggevonden — dan mag deze marker nooit als was het de echte inhoud getoond worden.
function eigenUploadTekst(tekst){
  var m=/^\[EIGEN PDF GEÜPLOAD:\s*(.+)\]$/.exec((tekst||'').trim());
  return m?m[1]:null;
}
function docNietBeschikbaarHtml(bestandsnaam){
  return '<div style="padding:1rem;background:var(--red-bg);border:1px solid var(--red);border-radius:8px;color:var(--red);font-size:13px;line-height:1.6">Dit document ('+esc(bestandsnaam)+') is als eigen bestand geüpload, maar kan hier niet worden getoond — de koppeling naar het bestand ontbreekt. Neem contact op met uw adviseur voor een nieuwe versie.</div>';
}

// Huisstijlkleur van een adviseur vervangt site-breed --teal (zie het gebruik hieronder bij
// d.branding.kleur) — die kleur wordt zowel als KNOP-achtergrond (met wit erop) als los als TEKST/
// badge-kleur op de paginakleur gebruikt. Een kleur die prima is als knop kan als tekst op een
// donkere pagina volledig onleesbaar zijn (gevonden 24 juli 2026: eigen testkleur #371a7a). Deze
// helper meet het daadwerkelijke contrast (WCAG-relatieve-luminantie, zelfde methode als de browser
// zelf gebruikt) tegen de paginakleur van het ACTIEVE thema, en mengt de kleur zo nodig naar wit
// (donker thema) of zwart (licht thema) totdat er minimaal 4.5:1 contrast is — de door de adviseur
// gekozen kleur blijft ongewijzigd zolang die al leesbaar genoeg is.
function contrastveiligeHuisstijlkleur(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;
  function relLuminantie(h){
    var r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255;
    function lin(c){return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);}
    return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
  }
  function mengNaar(h,doel,pct){
    var r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);
    var dr=parseInt(doel.slice(1,3),16),dg=parseInt(doel.slice(3,5),16),db=parseInt(doel.slice(5,7),16);
    var nr=Math.round(r+(dr-r)*pct),ng=Math.round(g+(dg-g)*pct),nb=Math.round(b+(db-b)*pct);
    return '#'+[nr,ng,nb].map(function(v){return v.toString(16).padStart(2,'0');}).join('');
  }
  var donker=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  var achtergrondLum=relLuminantie(donker?'#1b1a17':'#faf9f6');
  var doelKleur=donker?'#ffffff':'#000000';
  var resultaat=hex;
  for(var pct=0;pct<=1;pct+=0.1){
    var test=pct===0?hex:mengNaar(hex,doelKleur,pct);
    var l1=relLuminantie(test);
    var contrast=(Math.max(l1,achtergrondLum)+0.05)/(Math.min(l1,achtergrondLum)+0.05);
    if(contrast>=4.5){resultaat=test;break;}
    resultaat=test;
  }
  return resultaat;
}

// Koper-bod (11 sep 2026, Marcel: "kan de koper in het platform een bod uitbrengen?" — "ja dat wil
// ik", "alleen als de adviseur aan de kant van de verkoper staat"). Geen vast "format" nodig — de
// koper vult alleen een bedrag + vrije toelichting in; de begeleider verwerkt het bod verder zelf
// (bijv. via de bestaande "Indicatieve bieding"-tool om er een formele brief van te maken).
function renderKoperBodSectie(el){
  el.innerHTML='<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
    +'<div style="font-size:11px;font-weight:600;color:var(--gold-dark);letter-spacing:.1em;text-transform:uppercase;margin-bottom:.6rem">&#128176; Bod uitbrengen</div>'
    +'<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">Wilt u een indicatief bod doen op basis van de beschikbare informatie? Vul het bedrag en eventueel een toelichting in — uw adviseurscontact ontvangt dit bod en neemt contact met u op. Dit is nog niet bindend.</div>'
    +'<div id="kb-form">'
    +'<label for="kb-bedrag" style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;display:block;margin-bottom:4px">Bodbedrag in hele euro&rsquo;s</label>'
    +'<input type="number" id="kb-bedrag" min="1" step="1000" style="width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:9px 11px;color:var(--sub);outline:none;box-sizing:border-box">'
    +'<label for="kb-toelichting" style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;display:block;margin:.6rem 0 4px">Toelichting, bijvoorbeeld voorwaarden, financieringsvoorbehoud of gewenste tijdlijn (optioneel)</label>'
    +'<textarea id="kb-toelichting" rows="3" style="width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:9px 11px;color:var(--sub);resize:vertical;outline:none;box-sizing:border-box"></textarea>'
    +'<div id="kb-err" style="display:none;color:var(--red);font-size:12px;margin-top:.5rem"></div>'
    +'<button class="btn" id="kb-verstuur" style="margin-top:.75rem;background:var(--gold)">&#128176; Bod indienen</button>'
    +'</div><div id="kb-resultaat" style="margin-top:.75rem"></div></div>';
  ge('kb-verstuur').onclick=async function(){
    var btn=this, err=ge('kb-err');
    err.style.display='none';
    var bedrag=parseFloat(ge('kb-bedrag').value);
    if(!bedrag||bedrag<=0){err.textContent='Vul een geldig bodbedrag in.';err.style.display='block';return;}
    var toelichting=ge('kb-toelichting').value.trim();
    btn.disabled=true;btn.textContent='Bezig...';
    var r=await fetch(WORKER+'/mna/koper/bod',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,bedrag:bedrag,toelichting:toelichting})}).then(function(x){return x.json();}).catch(function(){return{};});
    if(r.ok){
      ge('kb-form').style.display='none';
      ge('kb-resultaat').innerHTML='<div style="background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:.75rem 1rem;font-size:12.5px;color:var(--teal-dim)">&#10003; Uw bod van '+fmtGeld(bedrag)+' is ingediend. Uw adviseurscontact is op de hoogte en neemt contact met u op.</div>';
    } else {
      err.textContent=r.error||'Indienen mislukt.';err.style.display='block';btn.disabled=false;btn.textContent='💰 Bod indienen';
    }
  };
}

// Platform- en vertrouwelijkheidsvoorwaarden (S1.2, 23 sep 2026) — actieve, versiegebonden
// acceptatie vóór toegang tot een traject, voor verkoper/koper/tussenpersoon (allemaal via een
// code ingelogd, zie /mna/traject/{code}). Zelfde technische patroon als de VOK-popup (mna/04) en
// de vertrouwelijkheidsverklaring in viewer.html (meekijker), hier voor de overige rollen.
// #21 (12 okt 2026): geen aparte schermvullende overlay meer, maar één acceptatiestap binnen het
// bestaande loginpaneel (onder de inlogknop), met exact de servertekst/-versie en een expliciete
// Akkoord-knop (stabiele id pvw-ok). Bewezen fout in de oude flow: na een snel akkoord (binnen
// SEC.LOGIN_COOLDOWN_MS na de loginpoging) weigerde secCanLogin() de directe lb.click(), waardoor de
// popup verdween maar er nooit werd ingelogd. Nu: na een échte serverbevestiging (HTTP 2xx + ok:true)
// wordt precies één hervatting via dezelfde loginroute ingepland, pas zodra de bestaande cooldown
// rechtmatig voorbij is. SEC zelf (cooldown/attempts) blijft ongewijzigd en acceptatie wordt nooit
// lokaal op waar gezet — de tweede login krijgt het akkoord gewoon van de server terug.
// De stap is gebonden aan de oorspronkelijke code en de actuele login-DOM; een codewijziging,
// navigatie/hertekening of een inmiddels gestarte (andere) sessie annuleert de stap en de hervatting.
var PVW={ctx:null};

function pvwAnnuleer(){
  var c=PVW.ctx;
  if(!c)return;
  PVW.ctx=null;
  clearTimeout(c.timer);
  if(c.inp)c.inp.removeEventListener('input',c.opInput);
  window.removeEventListener('popstate',pvwAnnuleer);
  window.removeEventListener('pagehide',pvwAnnuleer);
  if(c.el&&c.el.parentNode)c.el.parentNode.removeChild(c.el);
}

function pvwContextGeldig(c){
  var inp=ge('l-code');
  return PVW.ctx===c&&S.screen==='login'&&!S.code&&ge('l-btn')===c.lb&&inp===c.inp&&c.el.isConnected
    &&((inp.value||'').trim().toUpperCase()===c.code);
}

function toonPlatformVoorwaardenStap(code,rol,tekst,versie,lb){
  var inp=ge('l-code');
  // Al een stap voor dezelfde code die bezig is met opslaan of al een hervatting heeft ingepland:
  // die laten staan — geen tweede stap en geen tweede accept/hervatting naast de lopende.
  if(PVW.ctx&&PVW.ctx.code===code&&(PVW.ctx.bezig||PVW.ctx.gepland)&&pvwContextGeldig(PVW.ctx))return;
  pvwAnnuleer();
  if(!lb||!lb.parentNode||!inp)return;
  var el=document.createElement('div');
  el.id='pvw-stap';
  el.setAttribute('role','region');el.setAttribute('aria-labelledby','pvw-modal-titel');
  el.style.cssText='margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)';
  // Zonder servertekst/-versie valt er niets te accepteren — dan geen akkoordknop tonen.
  var compleet=!!(tekst&&versie);
  el.innerHTML='<div id="pvw-modal-titel" tabindex="-1" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.3rem;outline:none">Platform- en vertrouwelijkheidsvoorwaarden</div>'
    +'<div id="pvw-versie" style="font-size:11px;color:var(--muted);margin-bottom:.75rem">Versie '+esc(versie)+' &middot; vereist voor toegang tot dit traject</div>'
    +(compleet?'<div id="pvw-tekst" tabindex="0" aria-label="Tekst platform- en vertrouwelijkheidsvoorwaarden" style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.75rem;max-height:240px;overflow-y:auto;font-size:12px;line-height:1.7;color:var(--sub);white-space:pre-wrap;margin-bottom:.75rem">'+esc(tekst)+'</div>':'')
    +'<div id="pvw-status" role="status" aria-live="polite" style="display:none;color:var(--muted);font-size:12px;margin-bottom:.5rem"></div>'
    +'<div id="pvw-err" role="alert" style="display:'+(compleet?'none':'block')+';color:var(--red);font-size:12px;margin-bottom:.5rem">'+(compleet?'':'De voorwaarden konden niet worden geladen. Probeer opnieuw in te loggen.')+'</div>'
    +(compleet?'<div style="display:flex;gap:8px;justify-content:flex-end"><button id="pvw-ok" class="btn" style="font-size:12px;padding:7px 18px">&#10003; Akkoord &amp; doorgaan</button></div>':'');
  lb.parentNode.insertAdjacentElement('afterend',el);
  var c={code:code,rol:rol,versie:versie,lb:lb,inp:inp,el:el,timer:null,bezig:false,gepland:false};
  c.opInput=function(){if((inp.value||'').trim().toUpperCase()!==c.code)pvwAnnuleer();};
  inp.addEventListener('input',c.opInput);
  window.addEventListener('popstate',pvwAnnuleer);
  window.addEventListener('pagehide',pvwAnnuleer);
  PVW.ctx=c;
  var titel=ge('pvw-modal-titel');if(titel)titel.focus();
  var btn=ge('pvw-ok');
  if(!btn)return;
  btn.onclick=async function(){
    if(c.bezig||c.gepland||PVW.ctx!==c)return;
    c.bezig=true;
    var errEl=ge('pvw-err'),stEl=ge('pvw-status');
    btn.disabled=true;btn.textContent='Opslaan...';
    errEl.style.display='none';
    function fout(msg){
      c.bezig=false;
      if(PVW.ctx!==c)return;
      errEl.textContent=msg;errEl.style.display='block';
      btn.disabled=false;btn.innerHTML='&#10003; Akkoord &amp; doorgaan';
    }
    var r,rd;
    try{
      r=await fetchMetTimeout(WORKER+'/mna/platformvoorwaarden/accepteren',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code})},15000);
    }catch(e){fout('Verbindingsfout. Uw akkoord is niet opgeslagen; probeer het opnieuw.');return;}
    try{rd=await r.json();}catch(e){fout('Onverwacht antwoord van de server ('+r.status+'). Uw akkoord is niet opgeslagen; probeer het opnieuw.');return;}
    if(!r.ok||!rd||rd.ok!==true){fout(((rd&&rd.error)||'Opslaan mislukt')+' ('+r.status+'). Uw akkoord is niet opgeslagen; probeer het opnieuw.');return;}
    c.bezig=false;
    // Context intussen gewijzigd (andere code, navigatie, andere sessie): het akkoord staat server-side
    // vast voor de oorspronkelijke code, maar er wordt niet automatisch ingelogd.
    if(!pvwContextGeldig(c)){if(PVW.ctx===c)pvwAnnuleer();return;}
    c.gepland=true;
    btn.textContent='Akkoord opgeslagen';
    stEl.textContent='Akkoord opgeslagen. U wordt automatisch ingelogd...';stEl.style.display='block';
    var wacht=Math.max(0,SEC.LOGIN_COOLDOWN_MS-(Date.now()-SEC.lastAttemptAt))+50;
    c.timer=setTimeout(function(){
      if(!pvwContextGeldig(c)){if(PVW.ctx===c)pvwAnnuleer();return;}
      pvwAnnuleer();
      lb.click();
    },wacht);
  };
}

// P1-BUY-1 (25 sep 2026): een toegangscode kan óók een koopmandaat zijn (koper als opdrachtgever,
// vóór er een specifiek traject bestaat) — eigen tabel/namespace in de backend, dus een aparte lookup
// pas ná een "not found" op de gewone trajectroute (geen extra latency op het normale, veel vaker
// voorkomende traject-inlogpad). Bewust géén DOCS/CHAT-koppeling — dat bestaat op dit niveau niet.
async function probeerKoopmandaatLogin(code){
  try{
    var resp=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+code, {
      method:'GET', headers:{'x-tussen-key':code}
    }, 15000);
    if(!resp.ok)return false;
    var d=await resp.json();
    if(!d||!d.ok)return false;
    Object.keys(DOCS).forEach(function(k){delete DOCS[k];});
    if(typeof CHAT!=='undefined'){CHAT.berichten=[];CHAT.serverBerichten=[];CHAT.open=false;CHAT.laden=false;CHAT.sturen=false;}
    S={screen:'koopmandaat',code:code,kmRol:d.rol,kmMandaat:d.mandaat,kmTargets:d.targets||[]};
    SEC.attempts=0;
    secStartSession();
    secAuditLog('login_koopmandaat',{koper:d.mandaat&&d.mandaat.koper_naam});
    renderApp();
    return true;
  }catch(e){return false;}
}

function bindAll(){
  var lb=ge('l-btn');
  if(lb){
    lb.onclick=async function(){
      if (!secCanLogin()) return;
      var code=((ge('l-code')||{}).value||'').trim().toUpperCase();
      if(!code)return;
      var err=ge('l-err');var load=ge('l-load');
      if(err)err.style.display='none';if(load)load.style.display='block';lb.disabled=true;
      try{
        var resp=await fetchMetTimeout(WORKER+'/mna/traject/'+code, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ts: Date.now() })
        }, 15000);
        var d=await resp.json();
        if(!resp.ok){
          if(d&&d.error&&d.error.includes('verzoeken'))throw new Error('Te veel verzoeken. Wacht even en probeer opnieuw.');
          if(await probeerKoopmandaatLogin(code))return;
          throw new Error('not found');
        }
        // Platform- en vertrouwelijkheidsvoorwaarden (S1.2): moet actief geaccepteerd zijn vóórdat
        // er verder wordt gegaan — geen S/renderApp opbouwen zolang dat niet zo is. Na accepteren
        // hervat de acceptatiestap zelf (één keer, na de bestaande cooldown) dezelfde login-aanroep;
        // de tweede keer geeft de backend platform_voorwaarden_akkoord:true terug en gaat de flow
        // hieronder gewoon verder.
        if(!d.platform_voorwaarden_akkoord){
          if(load)load.style.display='none';lb.disabled=false;
          toonPlatformVoorwaardenStap(code,d.rol||'verkoper',d.platform_voorwaarden_tekst||'',d.platform_voorwaarden_versie||'',lb);
          return;
        }
        pvwAnnuleer();
        // Volledige reset - geen datalek tussen trajecten
        Object.keys(DOCS).forEach(function(k){delete DOCS[k];});
        // Bugfix 19 aug 2026 (KRITIEK, cross-path-informatielek-audit F5): CHAT stond hier niet in de
        // reset, ondanks dat deze regel expliciet "geen datalek tussen trajecten" claimt — zie
        // dezelfde fix in uitloggen() (mna/02-state-opslag-documenten.js) voor de volledige toelichting.
        if(typeof CHAT!=='undefined'){CHAT.berichten=[];CHAT.serverBerichten=[];CHAT.open=false;CHAT.laden=false;CHAT.sturen=false;}
        S={screen:'cover',code:code,rol:d.rol||'verkoper',traject:d.traject,modules:d.modules||null,tos_status:d.tos_status||null,_ivSelectie1:null,_ivSelectie2:null,
          fase:0,checked:{},data:{},docRefs:{},notities:{},aiTexts:{},aiLoading:{},
          saveTimer:null,showValidation:false,dataroomLoading:false,dataroom:null,
          _opy:{},_epy:{},_opySlotJaar:{},_conflicts:[],_userEdited:{},_docSource:{},_docFragment:{},koperReacties:{},loiTekst:'',loiDatum:0,
          dataPerEntiteit:{},_actieveEntiteit:null,_entiteiten:[]};
        // Groepsstructuur (Fase 2): S is hierboven volledig herbouwd — de groepsdata-alias opnieuw
        // vastzetten vóórdat loadDataFromDB hieronder de opgehaalde rijen erin gaat wegschrijven.
        S._groepData=S.data;
        if (typeof laadSectorProfielenVoorSessie === 'function') laadSectorProfielenVoorSessie();
        // Sessie starten + audit log
        SEC.attempts = 0;
        secStartSession();
        secAuditLog('login', { kantoor: d.traject && d.traject.kantoor_naam });
        // Laad infoverzoek selectie voor veldfiltering — beide fases apart (kv_store bewaart ze onder
        // een eigen sleutel per fase, zie /mna/infoverzoek/opslaan). Was hardcoded op fase '1', waardoor
        // een post-LoI-informatieverzoek (fase 2) hier nooit werd opgehaald (Marcel, 21 aug 2026).
        if(d.rol==='verkoper'){
          fetch(WORKER+'/mna/infoverzoek/'+code+'/1').then(function(r){return r.json();}).then(function(sel){
            S._ivSelectie1 = sel;
          }).catch(function(){});
          fetch(WORKER+'/mna/infoverzoek/'+code+'/2').then(function(r){return r.json();}).then(function(sel){
            S._ivSelectie2 = sel;
          }).catch(function(){});
        }
        // FASES dynamisch laden op basis van sector
        if(d.traject&&d.traject.sector&&SECTOR_PROFIELEN[d.traject.sector]){
          FASES=SECTOR_PROFIELEN[d.traject.sector].fases;
        } else {
          FASES=SECTOR_PROFIELEN.accountancy.fases; // fallback
        }
        // Eigen huisstijl van de adviseur (indien ingesteld) toepassen op dit traject.
        if(d.branding){
          if(d.branding.naam){ BRAND.platform=d.branding.naam; }
          if(d.branding.kleur){
            var tealVeilig=contrastveiligeHuisstijlkleur(d.branding.kleur);
            document.documentElement.style.setProperty('--teal',tealVeilig);
            document.documentElement.style.setProperty('--teal-bg',tealVeilig+'1a');
          }
          if(d.branding.logo_url){ BRAND._logoUrl=d.branding.logo_url; }
          document.title='M&A Begeleiding - '+BRAND.platform;
        }
        if(typeof basisExtraStart==='function')basisExtraStart(d.data);
        if(d.data&&d.data.length){
          loadDataFromDB(d.data);S._mnaData=d.data;S._dirty=false;
        }
        // Laad fase-status (welke fases afgerond door verkoper)
        // De route bedient alleen de verkoper (N-192); andere rollen krijgen er een 403 op en hebben de status niet nodig.
        if(S.rol==='verkoper')fetch(WORKER+'/mna/verkoper/fase-status?code='+encodeURIComponent(code))
          .then(function(r){return r.json();})
          .then(function(fs){
            if(fs.status)S.faseStatus=fs.status;
          }).catch(function(){});
        // Groepsstructuur: geregistreerde entiteiten laden (voor upload-toewijzing en dataroom-labels)
        loadEntiteiten();
        // Sla tussen_code op als begeleider-auth
        // Rechtstreeks naar de handleiding als de URL dat vraagt (bijv. vanuit de uitnodigingsmail:
        // mna.html?code=XXXX&screen=handleiding) — alleen bij een geldige, net ingelogde sessie.
        var schermOverride=new URLSearchParams(location.search).get('screen');
        if(isTussen()){
          S._bgKey=code;S.screen=(schermOverride==='handleiding')?'handleiding':'begeleider';
          checkVOK(code).then(function(vokStatus){
            // Een verbindingsfout/timeout betekent "we weten het niet", niet "nog niet getekend" —
            // de VOK-popup tonen zou dan ten onrechte suggereren dat er iets geaccepteerd moet
            // worden, terwijl de eigenlijke oorzaak een netwerkprobleem is. Gewoon een foutmelding
            // + opnieuw-proberen, in plaats van het scherm voor altijd op "Laden..." te laten staan
            // (Marcel, 11 sep 2026: "blijft hangen met laden").
            if(vokStatus._verbindingsfout){ if(err){err.textContent='Verbindingsfout. Probeer het opnieuw.';err.style.display='block';} if(load)load.style.display='none';lb.disabled=false; return; }
            // Ook opnieuw tonen als er een nieuwere versie is dan wat eerder getekend is —
            // anders wordt een tekstwijziging (bv. bewaartermijn) nooit meer voorgelegd.
            // Uitzondering: testers (en Bisschops-eigen/legacy trajecten) hoeven een versiebump
            // niet opnieuw te tekenen — nooit-getekend blijft wél tekenen (Marcel, 10 sep 2026).
            if(!vokStatus.getekend||(vokStatus.versie!==VOK_VERSIE&&!vokStatus.geen_herteken_bij_versiebump)){ toonVOKPopup(code, function(){ renderApp(); }); }
            else { renderApp(); }
          }).catch(function(){ renderApp(); });
          return; // renderApp wordt via checkVOK afgehandeld
        }
        syncDocVeldenVanTraject(d);
        // Verkoper: fase 1 volledig afgerond én LoI getekend (fase 2 ontgrendeld) → direct naar het
        // invoerscherm i.p.v. opnieuw bij de cover-brief te beginnen. Terug naar fase 1/cover kan
        // altijd via de "Cover letter"-knop, die blijft gewoon staan.
        if(isVerkoper()&&loiIsGetekend()&&fase1Compleet()){
          S.screen='main';
          var eersteOpenFase=FASES.findIndex(function(f){
            return f.dataFields.some(function(df){return df.req&&!df.header&&df.fase==='2'&&!(S.data[f.id+'_'+df.id]||'').trim();});
          });
          S.fase=eersteOpenFase>=0?eersteOpenFase:0;
          var fId2=FASES[S.fase]&&FASES[S.fase].id;
          if(fId2&&!DOCS[fId2])loadDocsForFase(fId2);
          if(fId2==='financieel'&&BANKMUTATIES===null)laadBankmutaties();
          if(fId2==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();
        }
        if(schermOverride==='handleiding')S.screen='handleiding';
        // Verplicht openingsscherm (punt #29, 26 juli 2026): alleen voor nieuwe trajecten
        // (opening_voltooid komt uit de backend, bestaande trajecten staan al op 1 via de
        // eenmalige migratie) — overschrijft bewust elke andere schermkeuze hierboven, inclusief
        // de fase-2-doorstart en de handleiding-URL-override.
        if(isVerkoper()&&d.traject&&d.traject.opening_voltooid!==1){S.screen='opening';}
        renderApp();
      }catch(e){if(err)err.style.display='block';if(load)load.style.display='none';lb.disabled=false;}
    };
    var cf=ge('l-code');
    if(cf){cf.oninput=function(){this.value=this.value.toUpperCase();};cf.onkeydown=function(e){if(e.key==='Enter')lb.click();};}
  }
  bindOpeningScreen();
  var toMain=ge('to-main-btn');if(toMain)toMain.onclick=function(){S.screen='main';var fId=FASES[S.fase]&&FASES[S.fase].id;if(fId&&!DOCS[fId])loadDocsForFase(fId);if(fId==='financieel'&&BANKMUTATIES===null)laadBankmutaties();if(fId==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();renderApp();};
  var toMain2=ge('to-main-btn2');if(toMain2)toMain2.onclick=function(){S.screen='main';var fId=FASES[S.fase]&&FASES[S.fase].id;if(fId&&!DOCS[fId])loadDocsForFase(fId);if(fId==='financieel'&&BANKMUTATIES===null)laadBankmutaties();if(fId==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();renderApp();};
  var toWrd=ge('to-waardering-btn');if(toWrd)toWrd.onclick=function(){S.screen='waardering';renderApp();};
  var toDataroom2=ge('to-dataroom-btn2');if(toDataroom2)toDataroom2.onclick=function(){S.screen='dataroom';loadDataroom();};
  var toLb=ge('logboek-btn');if(toLb)toLb.onclick=function(){S.screen='logboek';renderApp();};
  // Laad en toon huidige fase op cover
  (async function(){
    var faseNamen={voorgesprek:'Voorgesprek',kennismaking:'Kennismaking',pre_dd:'Pre-DD (LoI)',due_diligence:'Due Diligence',verkoop:'Verkoop / Closing'};
    if(!S.code)return; // startscherm vóór inloggen: geen verzoek met lege code
    try{var lr=await fetch(WORKER+'/mna/logboek/'+S.code);var ld=await lr.json();
      var badge=ge('cover-fase-badge');
      if(badge&&badge.getAttribute('data-jr')!=='1')badge.textContent=faseNamen[ld.traject_fase]||ld.traject_fase||'Voorgesprek';
    }catch(e){}
  })();

  // Composer-MOU/NDA/LoI voor verkoper/koper (11 sep 2026, uitgebreid 20 sep 2026 met de partij-
  // reviewcyclus): de composer (Transaction OS) is nu de enige weg om deze documenten aan te maken —
  // dit vult de placeholder-slots uit renderCover() met het gefinaliseerde en verstuurde document
  // (indien aanwezig). Twee losse stappen, bewust niet samengevoegd: (1) inhoudelijk Akkoord/
  // Wijziging vragen (nieuw, /mna/tos/document/{id}/reageren) — bepaalt of de tekst zelf akkoord is;
  // (2) "Akkoord & onderteken" (bestaand, ongewijzigd, /mna/teken) — de daadwerkelijke handtekening,
  // blijft beschikbaar zoals het al werkte. MOU heeft nooit een tekenstap gehad (niet-bindend
  // memorandum, geen tekenrecht in /mna/teken) — daar wordt dus nooit een tekenknop getoond.
  function laadComposerPartijPaneel(type){
    var slot=ge('composer-'+type+'-slot'); if(!slot)return;
    var profielPrefix=type.toUpperCase();
    var kleuren={nda:'#7c5cbf',loi:'var(--gold)',mou:'#5a5470',bem:'#1a7a5e',excl:'#8a5a00'};
    var kleurenBg={nda:'#f3f0ff',loi:'var(--gold-bg)',mou:'#efeef5',bem:'var(--teal-bg)',excl:'var(--gold-bg)'};
    var titels={nda:'Non-Disclosure Agreement',loi:'Letter of Intent',mou:'Memorandum of Understanding',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsovereenkomst'};
    var kleur=kleuren[type], kleurBg=kleurenBg[type], titel=titels[type];
    var kanTekenen=(type==='nda'||type==='loi'); // MOU: geen tekenrecht, zie toelichting hierboven
    fetchMetTimeout(WORKER+'/mna/tos/documenten/'+encodeURIComponent(S.code)+'?code='+encodeURIComponent(S.code),{},12000)
      .then(function(r){return r.json();})
      .then(function(d){
        var docLijst=(d.documenten||[]).filter(function(x){return (x.profiel||'').split('@')[0]===profielPrefix;});
        var doc=docLijst[0]; // server sorteert nieuwste eerst; 'vervangen' documenten zijn al uitgefilterd
        if(!doc)return; // niets verstuurd voor deze rol — geen paneel tonen
        // Volledige detail (incl. reacties) in één keer ophalen — hergebruikt door zowel het paneel
        // zelf als de "Lees"-knop hieronder (geen dubbele fetch meer).
        return fetchMetTimeout(WORKER+'/mna/tos/document/'+encodeURIComponent(doc.id)+'?code='+encodeURIComponent(S.code),{},12000)
          .then(function(r2){return r2.json();})
          .then(function(dd){ renderPaneel(doc, dd); });
      }).catch(function(){});

    function renderPaneel(doc, dd){
      var reacties=(dd&&dd.reacties)||[];
      var eigenReactie=reacties.find(function(x){return x.party_role===S.rol;});
      var anderRol=S.rol==='verkoper'?'koper':'verkoper';
      var andersReactie=reacties.find(function(x){return x.party_role===anderRol;});
      var getekend=type==='nda'?S.ndaGetekend:S.loiGetekend;

      function reactieRegel(rol, r){
        var naam=rol==='verkoper'?'Verkoper':'Koper';
        if(!r)return '<span style="color:var(--muted)">'+naam+': nog geen reactie</span>';
        var dt=r.responded_at?new Date(r.responded_at).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}):'';
        if(r.response==='akkoord')return '<span style="color:#1a7a5e">&#10003; '+naam+': akkoord'+(dt?' ('+dt+')':'')+'</span>';
        return '<span style="color:var(--red)">&#9888; '+naam+': wijziging gevraagd'+(dt?' ('+dt+')':'')+'</span>'
          +(r.toelichting?'<div style="font-size:11px;color:var(--mid);margin:2px 0 0 1.1rem;font-style:italic">"'+esc(r.toelichting)+'"</div>':'');
      }

      // P3-fix (Breaker-review 22 sep 2026): "Beide partijen"/twee reactieregels was hardcoded, ook
      // voor documenten met maar één geadresseerde (bijv. de meeste BEM's) — dat suggereerde ten
      // onrechte dat er een tweede partij moest reageren. Nu dynamisch op basis van
      // dd.document.adressaten (backend-default ['verkoper','koper'] als die leeg is, zelfde default
      // als tosBerekenDocumentStatus() hanteert).
      var adressaten=(dd&&dd.document&&dd.document.adressaten&&dd.document.adressaten.length)?dd.document.adressaten:['verkoper','koper'];
      var meerdereAdressaten=adressaten.length>1;
      var statusBlok='';
      var actieBlok='';
      if(doc.status==='goedgekeurd'){
        statusBlok='<div style="font-size:12px;font-weight:600;color:#1a7a5e;margin-bottom:.5rem">&#10003; '+(meerdereAdressaten?'Beide partijen zijn':'Akkoord gegeven —')+' akkoord — deze versie is goedgekeurd.</div>';
      } else if(doc.status==='wijziging_gevraagd'){
        statusBlok='<div style="font-size:12px;font-weight:600;color:var(--red);margin-bottom:.5rem">Er is een wijziging gevraagd. De begeleider bereidt een nieuwe versie voor — u ontvangt die zodra hij klaar is.</div>';
      } else if(eigenReactie){
        statusBlok='<div style="font-size:12px;color:var(--mid);margin-bottom:.5rem">Uw reactie is geregistreerd.'+(meerdereAdressaten?' Nog wachten op de andere partij.':'')+'</div>';
      }
      // Reactieoverzicht (wie/wat/wanneer/welke versie) — alleen tonen zodra er iets te tonen is, en
      // alleen regels voor daadwerkelijke geadresseerden (niet een partij die nooit gevraagd is).
      var overzicht = (reacties.length || doc.status!=='verstuurd') ? (
        '<div style="font-size:11px;line-height:1.9;margin-bottom:.75rem;padding:.5rem .75rem;background:rgba(0,0,0,.03);border-radius:6px">'
        +adressaten.map(function(rol){return reactieRegel(rol, reacties.find(function(x){return x.party_role===rol;}));}).join('<br>')
        +'</div>'
      ) : '';

      if(doc.status==='verstuurd' && !eigenReactie){
        actieBlok='<button id="composer-'+type+'-akkoord-btn" class="btn" style="font-size:12px;padding:6px 14px;background:'+kleur+'">&#10003; Akkoord</button>'
          +'<button id="composer-'+type+'-wijziging-btn" class="btn-ghost" style="font-size:12px;border-color:var(--red);color:var(--red)">&#9998; Wijziging vragen</button>';
      } else if(kanTekenen){
        actieBlok=(getekend?'<div style="font-size:11px;padding:4px 10px;border-radius:12px;background:'+kleurBg+';border:1px solid '+kleur+';color:'+kleur+';display:flex;align-items:center;gap:4px">&#10003; Getekend door '+esc(getekend)+'</div>'
          :'<button id="composer-'+type+'-teken-btn" class="btn" style="font-size:12px;padding:6px 14px;background:'+kleur+'">&#9998; Akkoord &amp; onderteken</button>');
      }

      slot.innerHTML='<div style="margin-top:1.5rem;background:'+kleurBg+';border:1px solid '+kleur+';border-radius:var(--r2);padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;color:'+kleur+';letter-spacing:.1em;text-transform:uppercase;margin-bottom:.6rem">&#128274; '+titel+' beschikbaar</div>'
        +'<div style="font-size:12px;color:var(--mid);margin-bottom:.75rem">'+(doc.verstuurd_op?'Verstuurd op '+new Date(doc.verstuurd_op).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'})+'. ':'')+'Lees de '+titel+' door en geef akkoord, of vraag een wijziging.</div>'
        +statusBlok+overzicht
        +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:.5rem">'
        +'<button id="composer-'+type+'-lees-btn" class="btn-ghost" style="font-size:12px;border-color:'+kleur+';color:'+kleur+'">&#128065; Lees '+profielPrefix+'</button>'
        +actieBlok
        +'</div></div>';

      var leesBtn=ge('composer-'+type+'-lees-btn');
      var sessie=S,codeBijOpen=S.code;
      if(leesBtn && !ge('composer-'+type+'-afdruk') && dd && (dd.componenten?.length || (dd.legacy_tekst&&!dd.legacy_tekst.startsWith('[EIGEN PDF GEÜPLOAD:')))){
        var afdruk=document.createElement('button');
        afdruk.className='btn-ghost';afdruk.id='composer-'+type+'-afdruk';
        afdruk.textContent='Download / Print';
        afdruk.title='Leeskopie met watermerk. Kies Opslaan als PDF in Chrome.';
        afdruk.onclick=function(){leesBtn.onclick(null,true)};
        leesBtn.after(afdruk);
      }
      if(leesBtn)leesBtn.onclick=function(event,afdrukken){
        if(!leesBtn.isConnected||S!==sessie||S.code!==codeBijOpen)return;
        // Bugfix 19 sep 2026: toonde voorheen alleen title+text en negeerde data_values volledig —
        // ingevulde structurele velden (naam, KvK, adres, bedrag e.d.) waren daardoor onzichtbaar.
        var tekst=((dd&&dd.componenten)||[]).map(function(c){
          var regels=[c.title||''];
          (c.data_fields||[]).forEach(function(f){
            if(!f||f.type==='x')return;
            var dv=c.data_values||{};
            var w=dv[f.key]&&dv[f.key].value!=null?String(dv[f.key].value).trim():'';
            if(w)regels.push((f.label||f.key)+': '+w);
          });
          if(c.text)regels.push('\n'+c.text);
          return regels.join('\n');
        }).join('\n\n');
        // Legacy-documentreviewcyclus (BEM 21 sep 2026, Excl 22 sep 2026): deze twee hebben geen
        // componenten — de inhoud komt uit dd.legacy_tekst (mna_doc_versies, via worker/31-tos.js).
        // Bij een eigen PDF/Word-upload staat daar alleen een placeholder — dan een downloadlink
        // tonen i.p.v. de placeholdertekst zelf.
        var eigenPdfBem=false;
        if((type==='bem'||type==='excl')&&dd){
          if((dd.legacy_tekst||'').indexOf('[EIGEN PDF GEÜPLOAD:')===0){ eigenPdfBem=true; }
          else { tekst=dd.legacy_tekst||''; }
        }
        if(afdrukken===true){
          if(!tekst.trim()||eigenPdfBem)return;
          var vast=tekst,staat=doc.status;
          fetchMetTimeout(WORKER+'/mna/tos/documenten/'+encodeURIComponent(codeBijOpen)+'?code='+encodeURIComponent(codeBijOpen),{},12000)
            .then(function(r){if(!r.ok)throw Error();return r.json()}).then(function(l){
             var act=(l.documenten||[]).find(function(x){return (x.profiel||'').split('@')[0]===profielPrefix});
             if(!act||act.id!==doc.id||act.status!==staat||act.version!==doc.version)throw Error();
             return fetchMetTimeout(WORKER+'/mna/tos/document/'+encodeURIComponent(doc.id)+'?code='+encodeURIComponent(codeBijOpen),{},12000)
            }).then(function(r){if(!r.ok)throw Error();return r.json()}).then(function(v){
             if(S!==sessie||S.code!==codeBijOpen||!leesBtn.isConnected||JSON.stringify(v.componenten)!==JSON.stringify(dd.componenten)||v.legacy_tekst!==dd.legacy_tekst)throw Error();
             printDoc(vast,titel+' · Leeskopie ('+staat+')',type);
            }).catch(function(){toast('Document niet meer actueel of toegankelijk. Open het opnieuw.','err')});
          return;
        }
        var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
        var box=document.createElement('div');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','composer-'+type+'-lees-titel');box.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:700px;width:100%;max-height:90vh;overflow-y:auto';
        box.innerHTML='<div id="composer-'+type+'-lees-titel" style="font-family:Playfair Display,serif;font-size:1.2rem;font-weight:600;color:var(--head);margin-bottom:1rem">'+titel+'</div>'
          +(eigenPdfBem
            ?('<div style="font-size:13px;color:var(--mid);margin-bottom:1rem">Dit document is als bestand geüpload. Download het om de inhoud te beoordelen.</div>'
              +(dd.legacy_bijlage_doc_id?('<a href="'+WORKER+'/mna/document/download/'+encodeURIComponent(dd.legacy_bijlage_doc_id)+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn" style="text-decoration:none;display:inline-block">&#8681; Download bestand</a>'):'<div style="font-size:12px;color:var(--muted)">Geen downloadbaar bestand gevonden — neem contact op met de begeleider.</div>'))
            :'<div style="font-family:Georgia,serif;font-size:13px;line-height:1.9;color:var(--sub);white-space:pre-wrap">'+esc(tekst)+'</div>')
          +'<div style="display:flex;justify-content:flex-end;margin-top:1.25rem"><button style="background:transparent;border:1px solid #c8c5bc;border-radius:6px;padding:8px 18px;cursor:pointer;font-size:13px" id="composer-'+type+'-sluit">Sluiten</button></div>';
        ov.appendChild(box);document.body.appendChild(ov);
        ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
        document.getElementById('composer-'+type+'-sluit').addEventListener('click',function(){document.body.removeChild(ov);});
      };

      var akkoordBtn=ge('composer-'+type+'-akkoord-btn');
      if(akkoordBtn)akkoordBtn.onclick=async function(){
        if(!(await ondertekenBevestigd('U geeft hiermee inhoudelijk akkoord op de '+titel+'. Bevestigen?')))return;
        akkoordBtn.disabled=true;
        try{
          var rr=await fetchMetTimeout(WORKER+'/mna/tos/document/'+encodeURIComponent(doc.id)+'/reageren?code='+encodeURIComponent(S.code),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'akkoord'})},12000);
          var dr=await rr.json();
          if(dr.ok){ toast('Akkoord geregistreerd.','ok'); laadComposerPartijPaneel(type); laadMijnOvereenkomsten(); }
          else { akkoordBtn.disabled=false; toast('Fout: '+(dr.error||'onbekend'),'err'); }
        }catch(e){ akkoordBtn.disabled=false; toast('Verbindingsfout.','err'); }
      };
      var wijzigingBtn=ge('composer-'+type+'-wijziging-btn');
      if(wijzigingBtn)wijzigingBtn.onclick=async function(){
        var toelichting=prompt('Wat moet er aangepast worden? (verplicht — de begeleider ziet dit direct)');
        if(!toelichting||!toelichting.trim())return;
        wijzigingBtn.disabled=true;
        try{
          var rr2=await fetchMetTimeout(WORKER+'/mna/tos/document/'+encodeURIComponent(doc.id)+'/reageren?code='+encodeURIComponent(S.code),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actie:'wijziging_gevraagd',toelichting:toelichting.trim()})},12000);
          var dr2=await rr2.json();
          if(dr2.ok){ toast('Wijziging aangevraagd. De begeleider is op de hoogte.','ok'); laadComposerPartijPaneel(type); laadMijnOvereenkomsten(); }
          else { wijzigingBtn.disabled=false; toast('Fout: '+(dr2.error||'onbekend'),'err'); }
        }catch(e){ wijzigingBtn.disabled=false; toast('Verbindingsfout.','err'); }
      };
      var tekenBtn=ge('composer-'+type+'-teken-btn');
      if(tekenBtn)tekenBtn.onclick=async function(){
        var naam=prompt('Voer uw volledige naam in ter bevestiging van akkoord:');
        if(!naam||!naam.trim())return;
        if(!(await ondertekenBevestigd('U gaat akkoord met de '+titel+' namens '+naam.trim()+'. Bevestigen?')))return;
        try{
          var r3=await fetchMetTimeout(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,document:type,naam:naam.trim()})},12000);
          var d3=await r3.json();
          if(d3.ok){ if(type==='nda')S.ndaGetekend=naam.trim(); else S.loiGetekend=naam.trim(); toast(profielPrefix+' getekend. De adviseur is op de hoogte gesteld.','ok'); laadComposerPartijPaneel(type); laadMijnOvereenkomsten(); }
          else toast('Fout: '+(d3.error||'onbekend'),'err');
        }catch(e){toast('Verbindingsfout.','err');}
      };
    }
  }
  laadComposerPartijPaneel('mou');
  laadComposerPartijPaneel('nda');
  laadComposerPartijPaneel('loi');
  laadComposerPartijPaneel('bem');
  laadComposerPartijPaneel('excl');

  // KVM-009 B1 (20-11-2026): "Mijn overeenkomsten" voor de koper. Eén vaste plek met alle overeenkomsten
  // die aan de koper zijn verstuurd, met status en een knop naar het bestaande document hieronder. Bron is
  // dezelfde lijst als de panelen (server filtert al op verstuurd + koper als adressaat, veld-allowlist);
  // geen nieuwe gegevens, geen andere partijen.
  function laadMijnOvereenkomsten(){
    var plek=ge('koper-overeenkomsten'); if(!plek||!isKoper())return;
    var overeenkomstSessie=S, overeenkomstCode=S.code;
    var titels={NDA:'Geheimhoudingsovereenkomst (NDA)',LOI:'Letter of Intent',MOU:'Memorandum of Understanding',BEM:'Bemiddelingsovereenkomst',EXCL:'Exclusiviteitsovereenkomst'};
    var slots={NDA:'composer-nda-slot',LOI:'composer-loi-slot',MOU:'composer-mou-slot',BEM:'composer-bem-slot',EXCL:'composer-excl-slot'};
    var statusTekst={verstuurd:'Wacht op uw reactie',goedgekeurd:'Akkoord',wijziging_gevraagd:'Wijziging gevraagd'};
    function render(rijen, fout){
      // Een andere asynchrone paneellader kan het dashboard intussen opnieuw tekenen.
      // Schrijf in het huidige blok van dezelfde sessie; nooit in een losgeraakt oud element.
      if(S!==overeenkomstSessie||S.code!==overeenkomstCode||!isKoper())return;
      plek=ge('koper-overeenkomsten');if(!plek)return;
      var h='<div class="mo-kop">Mijn overeenkomsten</div>';
      if(fout) h+='<div class="mo-leeg">Het overzicht kon nu niet worden geladen. Ververs de pagina om het opnieuw te proberen.</div>';
      if(fout&&!rijen.length){ plek.innerHTML=h; return; }
      if(!rijen.length) h+='<div class="mo-leeg">Er is nog geen overeenkomst aan u verstuurd. U ziet ze hier zodra dat gebeurt.</div>';
      else h+='<ul class="mo-lijst">'+rijen.map(function(r){
        return '<li class="mo-rij"><span class="mo-titel">'+esc(r.titel)+'</span><span class="mo-status">'+esc(r.status)+'</span>'
          +(r.doel?'<button type="button" class="btn-ghost btn-sm mo-bekijk" data-mo-doel="'+esc(r.doel)+'">Bekijk</button>':'')+'</li>';
      }).join('')+'</ul>';
      plek.innerHTML=h;
      plek.querySelectorAll('.mo-bekijk').forEach(function(b){ b.onclick=function(){ var el=ge(b.getAttribute('data-mo-doel')); if(el&&el.scrollIntoView)el.scrollIntoView({behavior:'smooth',block:'start'}); }; });
    }
    // Zelfde voorwaarde als renderCover: pas als het traject bekend is én de koper nog niet is vrijgegeven, staat er alleen het NDA-paneel.
    // Een dossier zonder S.traject blijft dus alle soorten tonen.
    var voorVrijgave=!!(S.traject&&!S.traject.koper_vrijgegeven);
    var rijen=[];
    if(S.ndaTekst) rijen.push({titel:titels.NDA,status:S.ndaGetekend?'Getekend':'Ter ondertekening',doel:voorVrijgave?'':'nda-sjabloon-blok'});
    if(S.loiTekst&&!voorVrijgave) rijen.push({titel:titels.LOI,status:S.loiGetekend?'Getekend':'Ter ondertekening',doel:'loi-sjabloon-blok'});
    fetchMetTimeout(WORKER+'/mna/tos/documenten/'+encodeURIComponent(S.code)+'?code='+encodeURIComponent(S.code),{},12000)
      .then(function(r){return r.json();})
      .then(function(d){
        if(!d||d.ok!==true){ render(rijen,true); return; }
        var gezien={};
        (d.documenten||[]).forEach(function(x){
          var pf=(x.profiel||'').split('@')[0]; if(!titels[pf]||gezien[pf])return; gezien[pf]=1; // nieuwste per soort (server sorteert)
          if(voorVrijgave&&pf!=='NDA')return; // vóór vrijgave bestaat alleen het NDA-paneel; andere soorten zouden een dode Bekijk-knop geven
          if((pf==='NDA'&&S.ndaTekst)||(pf==='LOI'&&S.loiTekst))return;
          var st=statusTekst[x.status]||'In behandeling';
          if((pf==='NDA'&&S.ndaGetekend)||(pf==='LOI'&&S.loiGetekend))st='Getekend';
          rijen.push({titel:titels[pf],status:st,doel:slots[pf]});
        });
        render(rijen);
      }).catch(function(){ render(rijen,true); });
  }
  laadMijnOvereenkomsten();

  // LoI knoppen op cover
  var loiLees=ge('loi-lees-btn');
  if(loiLees)loiLees.onclick=function(){
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var box=document.createElement('div');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','loi-lees-titel');box.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:700px;width:100%;max-height:90vh;overflow-y:auto';
    var loiEigen=eigenUploadTekst(S.loiTekst);
    box.innerHTML='<div id="loi-lees-titel" style="font-family:Playfair Display,serif;font-size:1.2rem;font-weight:600;color:var(--head);margin-bottom:1rem">Letter of Intent</div>'
      +(loiEigen?docNietBeschikbaarHtml(loiEigen):'<div style="font-family:Georgia,serif;font-size:13px;line-height:1.9;color:var(--sub);white-space:pre-wrap">'+esc(S.loiTekst)+'</div>')
      +'<div style="display:flex;justify-content:flex-end;margin-top:1.25rem"><button style="background:transparent;border:1px solid #c8c5bc;border-radius:6px;padding:8px 18px;cursor:pointer;font-size:13px" id="loi-sluit">Sluiten</button></div>';
    ov.appendChild(box);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('loi-sluit').addEventListener('click',function(){document.body.removeChild(ov);});
  };

  // NDA tekenen
  var ndaTeken=ge('nda-teken-btn');
  if(ndaTeken)ndaTeken.onclick=async function(){
    var naam=prompt('Voer uw volledige naam in ter bevestiging van akkoord:');
    if(!naam||!naam.trim())return;
    if(!(await ondertekenBevestigd('U gaat akkoord met de Non-Disclosure Agreement namens '+naam.trim()+'. Bevestigen?')))return;
    try{
      var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,document:'nda',naam:naam.trim()})});
      var d=await r.json();
      if(d.ok){S.ndaGetekend=naam.trim();renderApp();toast('NDA getekend. De adviseur is op de hoogte gesteld.','ok');}
      else toast('Fout: '+(d.error||'onbekend'),'err');
    }catch(e){toast('Verbindingsfout.','err');}
  };

  // LoI tekenen
  var loiTeken=ge('loi-teken-btn');
  if(loiTeken)loiTeken.onclick=async function(){
    var naam=prompt('Voer uw volledige naam in ter bevestiging van akkoord:');
    if(!naam||!naam.trim())return;
    if(!(await ondertekenBevestigd('U gaat akkoord met de Letter of Intent namens '+naam.trim()+'. Bevestigen?')))return;
    try{
      var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,document:'loi',naam:naam.trim()})});
      var d=await r.json();
      if(d.ok){S.loiGetekend=naam.trim();renderApp();toast('LoI getekend. De adviseur is op de hoogte gesteld.','ok');}
      else toast('Fout: '+(d.error||'onbekend'),'err');
    }catch(e){toast('Verbindingsfout.','err');}
  };

  var bemTeken=ge('bem-teken-btn');
  if(bemTeken)bemTeken.onclick=async function(){
    var naam=prompt('Voer uw volledige naam in ter bevestiging van akkoord:');
    if(!naam||!naam.trim())return;
    if(!(await ondertekenBevestigd('U gaat akkoord met de Bemiddelingsovereenkomst namens '+naam.trim()+'. Bevestigen?')))return;
    try{
      var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,document:'bem',naam:naam.trim()})});
      var d=await r.json();
      if(d.ok){S.bemGetekend=naam.trim();renderApp();toast('Bemiddelingsovereenkomst getekend. De adviseur is op de hoogte gesteld.','ok');}
      else toast('Fout: '+(d.error||'onbekend'),'err');
    }catch(e){toast('Verbindingsfout.','err');}
  };

  var bemLees=ge('bem-lees-btn2');
  if(bemLees)bemLees.onclick=function(){
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var box=document.createElement('div');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','bem-lees-titel');box.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:700px;width:100%;max-height:90vh;overflow-y:auto';
    var bemEigen=eigenUploadTekst(S.bemTekst);
    box.innerHTML='<div id="bem-lees-titel" style="font-family:Playfair Display,serif;font-size:1.2rem;font-weight:600;color:var(--head);margin-bottom:1rem">Bemiddelingsovereenkomst</div>'
      +(bemEigen?docNietBeschikbaarHtml(bemEigen):'<div style="font-family:Georgia,serif;font-size:13px;line-height:1.9;color:var(--sub);white-space:pre-wrap">'+esc(S.bemTekst)+'</div>')
      +'<div style="display:flex;justify-content:flex-end;margin-top:1.25rem"><button style="background:transparent;border:1px solid #c8c5bc;border-radius:6px;padding:8px 18px;cursor:pointer;font-size:13px" id="bem-sluit">Sluiten</button></div>';
    ov.appendChild(box);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('bem-sluit').addEventListener('click',function(){document.body.removeChild(ov);});
  };

  // Teaser-generatie door de verkoper zelf is op 12 sep 2026 verwijderd (zie renderCover() hierboven)
  // — de bijbehorende wiring (teaser-verk-btn e.d.) is met dezelfde wijziging opgeruimd.

  // Koper-bod (11 sep 2026) — de koper dient zelf een indicatief bod in. Alleen relevant bij een
  // sell-side mandaat; de HTML-placeholder in renderCover() bestaat dan ook alleen in dat geval,
  // dus deze functie hoeft zelf geen aparte opdrachtgever_rol-check te doen (het element ontbreekt
  // simpelweg als de sectie niet van toepassing is).
  var koperBodSectie=ge('koper-bod-sectie');
  if(koperBodSectie)renderKoperBodSectie(koperBodSectie);

  var ndaLees=ge('nda-lees-btn');
  if(ndaLees&&S.ndaTekst&&!eigenUploadTekst(S.ndaTekst)&&!ge('nda-kopie')){
    var kort=document.createElement('button');kort.className='btn-ghost';kort.textContent='Download / Print';kort.id='nda-kopie';
    var sessieNda=S;
    kort.onclick=function(){if(ndaLees.isConnected&&S===sessieNda&&S.ndaTekst)printDoc(S.ndaTekst,'Non-Disclosure Agreement','nda')};
    ndaLees.after(kort);
  }
  if(ndaLees)ndaLees.onclick=function(){
    var ov=document.createElement('div');
    ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var box=document.createElement('div');
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','nda-lees-titel');
    box.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:700px;width:100%;max-height:90vh;overflow-y:auto';
    var ndaEigen=eigenUploadTekst(S.ndaTekst);
    var ndaHtml=(S.ndaTekst||'').replace(/^# (.+)$/gm,'<h2 style="font-family:Georgia,serif;font-size:1.1rem;margin:1rem 0 .4rem;font-weight:700">$1</h2>').replace(/^## (.+)$/gm,'<h3 style="font-family:Georgia,serif;font-size:.95rem;margin:.9rem 0 .3rem;font-weight:700">$1</h3>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/^---$/gm,'<hr style="border:none;border-top:1px solid var(--border);margin:.75rem 0">').replace(/\n\n/g,'</p><p style="font-size:13px;line-height:1.9;color:var(--sub);margin:.4rem 0">').replace(/\n/g,'<br>');
    var hdr=document.createElement('div');hdr.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem';
    hdr.innerHTML='<div id="nda-lees-titel" style="font-size:11px;font-weight:600;color:#7c5cbf;letter-spacing:.1em;text-transform:uppercase">Non-Disclosure Agreement</div>';
    var sluit=document.createElement('button');sluit.textContent='Sluiten';sluit.style.cssText='background:transparent;border:1px solid #ddd;border-radius:6px;padding:4px 12px;cursor:pointer;font-size:12px';
    sluit.onclick=function(){document.body.removeChild(ov);};
    hdr.appendChild(sluit);
    var tekDiv=document.createElement('div');tekDiv.style.cssText='font-family:Georgia,serif;font-size:13px;line-height:1.9;color:var(--sub)';
    tekDiv.innerHTML=ndaEigen?docNietBeschikbaarHtml(ndaEigen):'<p style="font-size:13px;line-height:1.9;color:var(--sub);margin:.4rem 0">'+ndaHtml+'</p>';
    var btns=document.createElement('div');btns.style.cssText='margin-top:1rem;display:flex;gap:8px';
    if(!ndaEigen){
      var printBtn=document.createElement('button');printBtn.textContent='📄 Print / PDF';printBtn.style.cssText='font-size:12px;padding:6px 14px;border:1px solid #ccc;border-radius:6px;cursor:pointer;background:transparent';
      printBtn.onclick=function(){ printDoc(S.ndaTekst||'', 'Non-Disclosure Agreement', 'nda'); };
      btns.appendChild(printBtn);
    }
    box.appendChild(hdr);box.appendChild(tekDiv);box.appendChild(btns);
    ov.appendChild(box);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
  };


  var loiPrint=ge('loi-print2-btn');
  if(loiPrint)loiPrint.onclick=function(){ printDoc(S.loiTekst||'','Letter of Intent','loi'); };
  // AI-waarderingsrapport (alleen tussenpersoon) — één bron van waarheid (dvBerekenWaardering),
  // rijker aan indicatoren, server-side bewaard mét cijfer-snapshot en versiegeschiedenis, zodat
  // duidelijk is of een nieuw rapport dezelfde cijfers herformuleert of dat de cijfers zijn gewijzigd.
  var wAiBtn=ge('w-ai-btn');
  // N-118: opgeslagen rapportversies (ook historische) zijn onbetrouwbare HTML. Parsen in een inert
  // <template> en opnieuw opbouwen met alleen eenvoudige documentopmaaktags, zonder attributen;
  // actieve/foreign tags vallen inclusief inhoud weg, onbekende tags worden uitgepakt tot hun tekst.
  var W_RAPPORT_TAGS={P:1,BR:1,H1:1,H2:1,H3:1,H4:1,STRONG:1,B:1,EM:1,I:1,U:1,UL:1,OL:1,LI:1,BLOCKQUOTE:1,HR:1,TABLE:1,THEAD:1,TBODY:1,TR:1,TH:1,TD:1};
  var W_RAPPORT_WEG={SCRIPT:1,STYLE:1,TEMPLATE:1,IFRAME:1,FRAME:1,FRAMESET:1,OBJECT:1,EMBED:1,APPLET:1,NOSCRIPT:1,NOEMBED:1,NOFRAMES:1,TEXTAREA:1,SELECT:1,OPTION:1,TITLE:1,XMP:1,PLAINTEXT:1,IMG:1,PICTURE:1,VIDEO:1,AUDIO:1,SOURCE:1,TRACK:1,CANVAS:1,LINK:1,META:1,BASE:1,FORM:1,INPUT:1,BUTTON:1};
  function wSaneerRapport(html){
    var tpl=document.createElement('template');
    tpl.innerHTML=String(html||'');
    var doel=document.createDocumentFragment();
    (function kopieer(bron,naar){
      for(var n=bron.firstChild;n;n=n.nextSibling){
        if(n.nodeType===3){naar.appendChild(document.createTextNode(n.nodeValue));continue;}
        if(n.nodeType!==1)continue;
        if(n.namespaceURI!=='http://www.w3.org/1999/xhtml')continue;
        var tag=String(n.tagName).toUpperCase();
        if(W_RAPPORT_WEG[tag])continue;
        if(W_RAPPORT_TAGS[tag]){var el=document.createElement(tag.toLowerCase());kopieer(n,el);naar.appendChild(el);}
        else kopieer(n,naar);
      }
    })(tpl.content,doel);
    return doel;
  }
  function wToonRapport(tekstHtml, ts, versie, nietOpgeslagen){
    var out=ge('w-ai-out');if(!out)return;
    out.style.display='block';
    out.innerHTML='<div style="font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.6rem">Waarderingsrapport'+(nietOpgeslagen?' &middot; niet opgeslagen':(versie?' &middot; versie '+esc(String(versie)):''))+' &middot; gegenereerd '+esc(new Date(ts).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}))+'</div>'
      +(typeof verouderdMelding==='function'?verouderdMelding(ts,S._finGewijzigdOp,'dit waarderingsrapport'):'')
      +'<div class="ai-body" style="padding:0"></div>';
    out.querySelector('.ai-body').appendChild(wSaneerRapport(tekstHtml));
  }
  // Productpunt 16 (13 okt 2026): alleen HTTP 2xx met een array telt als geschiedenis; een leesfout
  // (netwerk, 401/403/5xx, onleesbaar) geeft een eerlijke melding met opnieuw proberen, nooit stil
  // "geen eerdere versies". Een antwoord geldt alleen voor dezelfde S/code en dezelfde weergave.
  function wHistLeesfout(histEl, tekst, opnieuw){
    histEl.innerHTML='<div style="font-size:12px;color:var(--muted);margin-top:1rem;padding:.5rem .75rem;background:var(--card);border-radius:var(--r)">'+tekst+' <button class="btn-ghost btn-sm w-hist-opnieuw" style="font-size:11px">Opnieuw proberen</button></div>';
    var rb=histEl.querySelector('.w-hist-opnieuw');if(rb)rb.addEventListener('click',function(){opnieuw();});
  }
  async function wLaadGeschiedenis(){
    var histEl=ge('w-ai-hist');if(!histEl)return;
    var sessie=S,code=S.code;
    try{
      var lijst=await fetch(WORKER+'/mna/versies/'+S.code+'/waarderingsrapport').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
      if(!Array.isArray(lijst))throw new Error('onleesbaar antwoord');
      if(S!==sessie||S.code!==code||ge('w-ai-hist')!==histEl)return;
      if(lijst.length<2){histEl.innerHTML='';return;}
      var actueel=dvBerekenWaardering();
      var vorige=lijst.slice(1);
      histEl.innerHTML='<div style="font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin:1rem 0 .5rem;padding-top:.75rem;border-top:1px solid var(--border)">Eerdere versies ('+vorige.length+')</div>'
        +vorige.map(function(rv){
          var cj={};try{cj=JSON.parse(rv.cijfers_json||'{}');}catch(e){}
          var gewijzigd=cj.wMid&&Math.round(cj.wMid)!==Math.round(actueel.wMid);
          return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:.5rem .75rem;background:var(--card);border-radius:var(--r);margin-bottom:6px;flex-wrap:wrap">'
            +'<span style="font-size:12px;color:var(--sub)">Versie '+rv.versie+' &middot; '+new Date(rv.created_at).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'})+' &middot; '+(gewijzigd?'<span style="color:var(--gold-dark);font-weight:600">cijfers zijn sindsdien gewijzigd</span>':'<span style="color:var(--muted)">zelfde cijfers, andere formulering</span>')+'</span>'
            +'<button class="btn-ghost btn-sm" data-vid="'+rv.id+'" style="font-size:11px">Bekijk</button>'
            +'</div>';
        }).join('');
      histEl.querySelectorAll('button[data-vid]').forEach(function(btn){
        btn.addEventListener('click',async function(){
          var origineel=btn.textContent;btn.textContent='Laden...';btn.disabled=true;
          var vd=await fetch(WORKER+'/mna/versie/'+btn.dataset.vid+'?code='+encodeURIComponent(S.code)).then(function(r){return r.json();}).catch(function(){return null;});
          btn.textContent=origineel;btn.disabled=false;
          if(vd&&vd.tekst){
            wToonRapport(vd.tekst, vd.created_at, vd.versie);
            // Bug 5 aug 2026: rapport wordt boven de "Eerdere versies"-lijst getoond, dus zonder
            // scroll leek de klik niets te doen — content veranderde onzichtbaar buiten beeld.
            var outEl=ge('w-ai-out');if(outEl)outEl.scrollIntoView({behavior:'smooth',block:'start'});
          }else{
            toast('Kon deze versie niet laden.','err');
          }
        });
      });
    }catch(e){
      if(S!==sessie||S.code!==code||ge('w-ai-hist')!==histEl)return;
      wHistLeesfout(histEl,'Eerdere versies van het waarderingsrapport konden niet worden geladen.',wLaadGeschiedenis);
    }
  }
  if(wAiBtn)wAiBtn.addEventListener('click',async function(){
    var out=ge('w-ai-out');if(!out)return;
    wAiBtn.disabled=true;wAiBtn.textContent='Genereren...';
    out.style.display='block';
    toast('⚙️ Bezig met genereren: AI-analyse & waardering...','info',4000);
    out.innerHTML='<div style="color:var(--muted);font-size:13px">AI genereert rapport... (kan 30-90 sec duren)</div>';
    var v=dvBerekenWaardering();
    var lijnen=['Omzet jaar 1: '+fmtGeld(v.o1),'Omzet jaar 2: '+fmtGeld(v.o2),'Omzet jaar 3: '+fmtGeld(v.o3)];
    if(v.omzetYTD)lijnen.push('Omzet YTD lopend jaar: '+fmtGeld(v.omzetYTD));
    lijnen.push('EBITDA: '+fmtGeld(v.ebitdaAmt)+' ('+v.ebitdaPct.toFixed(1)+'% van omzet)');
    if(v.partnerBel)lijnen.push((v.partnerBelLabel||'Eigenaar-/partnerbeloning')+': '+fmtGeld(v.partnerBel));
    if(v.recurring)lijnen.push('Recurring omzet: '+v.recurring.toFixed(1)+'%');
    if(v.churn)lijnen.push('Klantverloop (churn): '+v.churn.toFixed(1)+'%');
    if(v.top1pct)lijnen.push('Aandeel grootste klant: '+v.top1pct.toFixed(1)+'%');
    if(v.top10pct)lijnen.push('Aandeel top 10 klanten: '+v.top10pct.toFixed(1)+'%');
    if(v.aantalKlanten)lijnen.push('Aantal klanten: '+Math.round(v.aantalKlanten));
    if(v.fte)lijnen.push('Totaal FTE: '+v.fte);
    if(v.aantalP)lijnen.push('Aantal '+getPartnerTerm().meer+': '+Math.round(v.aantalP));
    if(v.omzetPerP)lijnen.push('Omzet per '+getPartnerTerm().enkel+': '+fmtGeld(v.omzetPerP));
    if(v.debiteuren)lijnen.push('Debiteuren: '+fmtGeld(v.debiteuren));
    if(v.wip)lijnen.push('Onderhanden werk: '+fmtGeld(v.wip));
    if(v.declarab)lijnen.push('Declarabiliteit: '+v.declarab.toFixed(1)+'%');
    lijnen.push('Groeitempo (gem. historisch): '+v.gemGroei.toFixed(1)+'%/jaar');
    lijnen.push('Waardering laag ('+v.mLaag+'x EBITDA): '+fmtGeld(v.wLaag));
    lijnen.push('Waardering midden ('+v.mMid+'x EBITDA): '+fmtGeld(v.wMid));
    lijnen.push('Waardering hoog ('+v.mHoog+'x EBITDA): '+fmtGeld(v.wHoog));
    lijnen.push('Omzetmethode ('+v.omzetFactor+'x): '+fmtGeld(v.wOmzet));
    lijnen.push('Koopsom bij closing (indicatief): '+fmtGeld(v.fixedKoop)+', earn-out '+v.earnPct+'% over '+v.earnJaren+' jaar bij '+v.earnTarget+'% omzetgroei/jaar');
    // P1-IP-3 (25 sep 2026): promptopbouw (template, sectorbenchmark, DD-datasamenvatting) staat nu
    // server-side (backend/worker/19b-waardering-communicatie.js, /mna/waardering/rapport-genereren)
    // — voorheen client-side opgebouwd en naar de publieke /ai-proxy gestuurd. `lijnen` blijft hier
    // client-side: dat is de al berekende/geformatteerde uitkomst van de (nog niet gemigreerde)
    // rekenkern, presentatielogica van cijfers die de rekenkern zelf al heeft vastgesteld — migratie
    // daarvan hoort bij P1-IP-2 onderdeel C (de rekenkern zelf), niet hier.
    try{
      var resp=await fetchMetTimeout(WORKER+'/mna/waardering/rapport-genereren',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code||''},body:JSON.stringify({code:S.code,lijnen:lijnen})},300000);
      var rd=await resp.json().catch(function(){return null;});
      // Alleen een echte 2xx met ok:true en niet-lege tekst is een rapport. Anders het bestaande
      // foutpad (catch hieronder): geen opslag, geen nieuwe versie, geen succesmelding, knop weer actief.
      if(!resp.ok||!rd||rd.ok!==true||typeof rd.text!=='string'||!rd.text.trim())throw new Error((rd&&rd.error)?String(rd.error):'Genereren mislukt (HTTP '+resp.status+')');
      var tekstHtml=mdToHtml(rd.text);
      var snapshot={o1:v.o1,o2:v.o2,o3:v.o3,ebitdaAmt:v.ebitdaAmt,ebitdaPct:v.ebitdaPct,wLaag:v.wLaag,wMid:v.wMid,wHoog:v.wHoog};
      var nu=Date.now();
      // N-118: opslaan vereist begeleiderAuth — zelfde x-tussen-key als rapport-genereren. Alleen een
      // echte 2xx zonder foutmelding telt als opgeslagen; 401/netwerk/mislukt toont "niet opgeslagen".
      var saveResp=await fetch(WORKER+'/mna/waardering/rapport',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code||''},body:JSON.stringify({code:S.code,rapport_tekst:tekstHtml,cijfers_json:snapshot})}).then(function(r){
        if(!r.ok)return null;
        return r.json().then(function(d){return (d&&d.ok!==false&&!d.error)?d:null;});
      }).catch(function(){return null;});
      wToonRapport(tekstHtml, nu, saveResp&&saveResp.versie, !saveResp);
      wAiBtn.textContent='↻ Opnieuw genereren';wAiBtn.disabled=false;
      if(saveResp){
        wLaadGeschiedenis();
        toast('✓ AI-analyse & waardering is gegenereerd','ok');
      }else{
        toast('AI-analyse & waardering is gegenereerd, maar opslaan is mislukt','err');
      }
    }catch(e){out.innerHTML='<div style="color:var(--red);font-size:13px">Fout: '+esc(e.message)+'</div>';wAiBtn.disabled=false;wAiBtn.textContent='Genereer AI-analyse & waardering';toast('Genereren van AI-analyse & waardering is mislukt','err');}
  });
  // AI-waardering second opinion — onafhankelijke AI-multiple/range, los van de rekenkern hierboven.
  // KVM-052 D4: kopertype en digitale volwassenheid zijn optioneel; leeg = onbekend = geen correctie (nooit gokken).
  // Een verversing van het scherm mag een gemaakte keuze niet wissen: de keuze staat ook in S._wFactor.
  ['w-kopertype','w-digivol'].forEach(function(id){var el=ge(id);if(el)el.addEventListener('change',function(){S._wFactor=S._wFactor||{};S._wFactor[id==='w-kopertype'?'kopertype':'digivol']=el.value;});});
  function wFactorBody(){
    var kt=(ge('w-kopertype')||{}).value||'',dv=(ge('w-digivol')||{}).value||'',b={code:S.code};
    if(kt||dv){b.factor_keuze={};if(kt)b.factor_keuze.kopertype=kt;if(dv)b.factor_keuze.digitale_volwassenheid=dv;}
    return b;
  }
  // De keuzevelden staan vast zolang de berekening loopt, zodat het resultaat altijd bij de verstuurde keuze hoort.
  function wFactorLock(vast){['w-kopertype','w-digivol'].forEach(function(id){var el=ge(id);if(el)el.disabled=vast;});}
  var wAi2Btn=ge('w-ai2-btn');
  // Bij een tussentijds hertekenen van het scherm zijn de oorspronkelijke elementen losgekoppeld: schrijf dan naar de actuele (Codex R-K052).
  var wOutRef=null;
  function wOut(){var o=ge('w-ai2-out');if(o){wOutRef=o;o.style.display='block';}return wOutRef||{};}
  function wKnop(){return ge('w-ai2-btn')||wAi2Btn;}
  if(S._wAi2Bezig&&wAi2Btn){wAi2Btn.disabled=true;wAi2Btn.textContent='Genereren...';wFactorLock(true);}
  if(wAi2Btn)wAi2Btn.addEventListener('click',async function(){
    var out2=ge('w-ai2-out');if(!out2||S._wAi2Bezig)return;S._wAi2Bezig=true;
    wKnop().disabled=true;wKnop().textContent='Genereren...';var fbody=wFactorBody();wFactorLock(true);
    out2.style.display='block';
    toast('⚙️ Bezig met genereren: AI-waardering (second opinion)...','info',4000);
    wOut().innerHTML='<div style="color:var(--muted);font-size:13px">AI bepaalt een onafhankelijke waardering... (kan 30-90 sec duren)</div>';
    try{
      var resp2=await fetchMetTimeout(WORKER+'/mna/waardering/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code||''},body:JSON.stringify(fbody)},300000);
      var rd2=await resp2.json();
      if(!rd2.ok){wOut().innerHTML='<div style="color:var(--red);font-size:13px">Fout: '+esc(rd2.error||'onbekende fout')+'</div>';wKnop().disabled=false;wFactorLock(false);wKnop().textContent='🤖 Genereer AI-waardering (second opinion)';toast('Genereren van AI-waardering is mislukt','err');return;}
      var w2=rd2.waardering||{};
      var sc2=rd2.sanity_check||{waarschuwingen:[]};
      var bronnen2=rd2.benchmark_bronnen||[];
      var html2='';
      if(sc2.waarschuwingen&&sc2.waarschuwingen.length){
        html2+='<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:.6rem .85rem;margin-bottom:.85rem;font-size:12px;color:var(--red)">'
          +'<strong>&#9888; Plausibiliteitscontrole geeft '+sc2.waarschuwingen.length+' aandachtspunt(en):</strong>'
          +sc2.waarschuwingen.map(function(w){return '<div style="padding:2px 0">&bull; '+esc(w)+'</div>';}).join('')
          +'</div>';
      }
      if(sc2.factoren_toegepast&&sc2.factoren_toegepast.length){html2+='<div style="font-size:12px;color:var(--muted);margin-bottom:.75rem">Correctie op de multiple door vastgestelde factoren: '+esc(String(sc2.factorcorrectie))+' (toegepast: '+esc(sc2.factoren_toegepast.map(function(f){return f.factor+' = '+f.keuze+' ('+(f.effect>0?'+':'')+f.effect+')';}).join(', '))+').</div>';}
      if(sc2.factoren_niet_vastgesteld&&sc2.factoren_niet_vastgesteld.length){html2+='<div style="font-size:12px;color:var(--muted);margin-bottom:.75rem">Geen correctie toegepast voor: '+esc(sc2.factoren_niet_vastgesteld.map(function(f){return f.factor+' = '+f.keuze;}).join(', '))+' (waarde voor deze keuze is nog niet vastgesteld).</div>';}
      if(rd2.kopertype_vergelijking&&rd2.kopertype_vergelijking.length){
        var ktNamen={onbekend:'Onbekend (geen correctie)',strategisch:'Strategisch',financieel:'Financieel',particulier:'Particulier',management_buy_in:'Management buy-in'};
        html2+='<div style="margin-bottom:.85rem"><div style="font-size:11px;font-weight:600;color:var(--muted);margin-bottom:.35rem">Vergelijking per kopertype (zelfde berekening, alleen het kopertype verschilt)</div>'
          +'<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;padding:4px 8px;border-bottom:1px solid var(--border)">Kopertype</th><th style="text-align:right;padding:4px 8px;border-bottom:1px solid var(--border)">Multiple</th><th style="text-align:right;padding:4px 8px;border-bottom:1px solid var(--border)">Waarde (midden)</th><th style="text-align:left;padding:4px 8px;border-bottom:1px solid var(--border)">Status</th></tr></thead><tbody>'
          +rd2.kopertype_vergelijking.map(function(r){return '<tr><td style="padding:4px 8px">'+esc(ktNamen[r.kopertype]||r.kopertype)+'</td><td style="padding:4px 8px;text-align:right;font-family:IBM Plex Mono,monospace">'+esc(String(r.eind_multiple))+'x</td><td style="padding:4px 8px;text-align:right;font-family:IBM Plex Mono,monospace">'+fmtGeld(r.waarde_midden)+'</td><td style="padding:4px 8px;color:var(--muted)">'+(r.basis?'basis':(r.vastgesteld?'factor vastgesteld':'nog geen factorwaarde vastgesteld, geen verschil'))+'</td></tr>';}).join('')
          +'</tbody></table></div>';
      }
      html2+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:.75rem">'
        +'<div style="background:var(--card);border-radius:var(--r);padding:.75rem;text-align:center"><div style="font-size:10px;color:var(--muted);margin-bottom:.2rem">Laag</div><div style="font-family:IBM Plex Mono,monospace;font-size:13px;font-weight:600">'+fmtGeld(w2.range_laag||0)+'</div></div>'
        +'<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.75rem;text-align:center"><div style="font-size:10px;color:var(--gold-dark);margin-bottom:.2rem">Midden</div><div style="font-family:IBM Plex Mono,monospace;font-size:14px;font-weight:600;color:var(--gold-dark)">'+fmtGeld(w2.range_midden||0)+'</div></div>'
        +'<div style="background:var(--card);border-radius:var(--r);padding:.75rem;text-align:center"><div style="font-size:10px;color:var(--muted);margin-bottom:.2rem">Hoog</div><div style="font-family:IBM Plex Mono,monospace;font-size:13px;font-weight:600">'+fmtGeld(w2.range_hoog||0)+'</div></div>'
        +'</div>'
        +'<div style="font-size:12px;color:var(--mid);margin-bottom:.5rem"><strong>Methode:</strong> '+esc(w2.methode||'onbekend')+(w2.gehanteerde_multiple?' ('+(isNaN(w2.gehanteerde_multiple)?esc(String(w2.gehanteerde_multiple))+'\u00d7':fmtMultiple(w2.gehanteerde_multiple))+')':'')+'</div>'
        +(w2.onderbouwing?'<div style="font-size:12px;color:var(--mid);margin-bottom:.5rem;line-height:1.6"><strong>Onderbouwing:</strong> '+esc(w2.onderbouwing)+'</div>':'')
        +(w2.risicofactoren?'<div style="font-size:12px;color:var(--mid);margin-bottom:.5rem;line-height:1.6"><strong>Risicofactoren:</strong> '+esc(w2.risicofactoren)+'</div>':'');
      // Bevinding 13 sep 2026 (Marcel: "welke sectorinfo gebruikt hier ter vergelijking?"): zonder
      // bronnen (geen accountancy-sector, of D1 mist nog kwantitatieve benchmarks voor deze sector)
      // bleef dit blok gewoon leeg — geen antwoord op de vraag, leek eerder een omissie dan een
      // bewust "geen benchmark toegepast". Expliciet benoemen i.p.v. stilzwijgend weglaten.
      if(bronnen2.length){
        html2+='<div style="font-size:11px;color:var(--muted);margin-top:.6rem;padding-top:.6rem;border-top:1px solid var(--border)"><strong>Benchmarkbronnen gebruikt:</strong>'
          +bronnen2.map(function(b){return '<div style="padding:1px 0">&bull; '+esc(b.sleutel)+': '+esc(String(b.waarde))+' ('+esc(b.bron||'onbekend')+(b.peildatum?', peildatum '+esc(b.peildatum):'')+')</div>';}).join('')
          +'</div>';
      }else{
        html2+='<div style="font-size:11px;color:var(--muted);margin-top:.6rem;padding-top:.6rem;border-top:1px solid var(--border)">Geen gebronde marktbenchmarks gebruikt bij deze inschatting — uitsluitend gebaseerd op de ingevulde due-diligence-gegevens en eerdere beoordelingen.</div>';
      }
      // Dashboardwaardering (GO Marcel 06-11-2026, optie A): de begeleider keurt deze waardering bewust goed voordat
      // hij als indicatieve waardering op het dashboard verschijnt. Goedkeuren maakt geen document en start geen AI.
      if(rd2.id)html2+='<div style="margin-top:.75rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><button class="btn-outline" id="w-ai2-akkoord" style="font-size:12px;padding:6px 14px">Goedkeuren als indicatieve waardering</button><span style="font-size:11px;color:var(--muted)">Alleen een goedgekeurde waardering verschijnt op het dashboard.</span></div>';
      wOut().innerHTML=html2;
      var akBtn=ge('w-ai2-akkoord');
      if(akBtn)akBtn.addEventListener('click',async function(){
        akBtn.disabled=true;akBtn.textContent='Goedkeuren...';
        var ak=await fetchMetTimeout(WORKER+'/mna/waardering/akkoord',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code||''},body:JSON.stringify({code:S.code,waardering_id:rd2.id})},20000).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
        if(ak&&ak.ok===true){akBtn.textContent='✓ Goedgekeurd als indicatieve waardering';S._dashW=null;toast('Waardering goedgekeurd; zichtbaar op het dashboard','ok');}
        else{akBtn.disabled=false;akBtn.textContent='Goedkeuren als indicatieve waardering';toast('Goedkeuren is niet gelukt; er is niets gewijzigd','err');}
      });
      wKnop().disabled=false;wFactorLock(false);wKnop().textContent='↻ Opnieuw genereren';
      toast('✓ AI-waardering (second opinion) is gegenereerd','ok');
    }catch(e){wOut().innerHTML='<div style="color:var(--red);font-size:13px">Fout: '+esc(e.message)+'</div>';wKnop().disabled=false;wFactorLock(false);wKnop().textContent='🤖 Genereer AI-waardering (second opinion)';toast('Genereren van AI-waardering is mislukt','err');}finally{S._wAi2Bezig=false;}
  });
  // Eerder gegenereerd waarderingsrapport ophalen (server, niet meer lokaal) en tonen. Productpunt 16:
  // een leesfout is "onbekend", niet "nog geen rapport" — eerlijke melding met opnieuw proberen in
  // w-ai-hist; niets gegenereerd of gewist. Een antwoord na een sessie-/codewissel, een nieuwe weergave
  // of terwijl intussen een rapport wordt gegenereerd/getoond, doet niets.
  async function wLaadLaatsteRapport(){
    var sessie=S,code=S.code,knop=wAiBtn;
    function actueel(){var o=ge('w-ai-out');return S===sessie&&S.code===code&&ge('w-ai-btn')===knop&&!knop.disabled&&!(o&&o.style.display==='block');}
    function leesfout(){var h=ge('w-ai-hist');if(h&&actueel())wHistLeesfout(h,'Eerder opgeslagen waarderingsrapporten konden niet worden geladen; er is niets gewijzigd of gegenereerd.',wLaadLaatsteRapport);}
    var lijst;
    try{
      lijst=await fetch(WORKER+'/mna/versies/'+S.code+'/waarderingsrapport').then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
      if(!Array.isArray(lijst))throw new Error('onleesbaar antwoord');
    }catch(e){leesfout();return;}
    if(!actueel())return;
    var h0=ge('w-ai-hist');if(h0)h0.innerHTML='';
    if(!lijst.length)return;
    var laatste=lijst[0];
    var vd;
    try{
      vd=await fetch(WORKER+'/mna/versie/'+laatste.id+'?code='+encodeURIComponent(S.code)).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
    }catch(e){leesfout();return;}
    if(!actueel())return;
    // N-149: moment van de laatste wijziging van de financiële brongegevens (alleen voor de verouderd-melding).
    try{
      var fg=await fetchMetTimeout(WORKER+'/mna/waardering/geschiedenis/'+S.code,{headers:{'x-tussen-key':S._bgKey||S.code||''}},8000).then(function(r){return r.ok?r.json():null;});
      S._finGewijzigdOp=fg&&fg.ok?fg.financieel_gewijzigd_op||null:null;
    }catch(e){S._finGewijzigdOp=null;}
    if(!actueel())return;
    if(vd&&vd.tekst){
      wToonRapport(vd.tekst, vd.created_at, vd.versie);
      wAiBtn.textContent='↻ Opnieuw genereren';
      wLaadGeschiedenis();
    }
  }
  if(wAiBtn)wLaadLaatsteRapport();
  // N-183: analyse toekomstbestendigheid (alleen begeleider, accountancy).
  if(typeof tkLaad==='function')tkLaad();
  var opslaanBtn=ge('opslaan-btn');if(opslaanBtn)opslaanBtn.onclick=function(){
    saveCurrent(function(){
      var btn=ge('opslaan-btn');
      if(btn){btn.textContent='✓ Opgeslagen';btn.style.background='var(--teal)';btn.style.color='#fff';
        setTimeout(function(){if(ge('opslaan-btn')){btn.textContent='💾 Opslaan';btn.style.background='';btn.style.color='var(--teal)';}},2000);}
    });
    saveAll();
  };
  var coverBtn=ge('cover-btn');if(coverBtn)coverBtn.onclick=function(){saveCurrent();S.screen='cover';renderApp();};
  var backMain=ge('back-main');if(backMain)backMain.onclick=function(){S.screen=(isTussen()?'begeleider':'main');var fIdBm=FASES[S.fase]&&FASES[S.fase].id;if(fIdBm==='financieel'&&BANKMUTATIES===null)laadBankmutaties();if(fIdBm==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();renderApp();};
  // Alle huidige kritieke-discrepantiechecks gaan uitsluitend over Financieel-velden — als daar
  // ooit checks voor andere fases bijkomen, moet deze knop per discrepantie de juiste fase kiezen.
  var naarFinancieelBtn=ge('naar-financieel-btn');if(naarFinancieelBtn)naarFinancieelBtn.onclick=function(){S.screen='main';var fi=FASES.findIndex(function(f){return f.id==='financieel';});S.fase=fi>=0?fi:0;if(BANKMUTATIES===null)laadBankmutaties();if(BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();renderApp();};

  // ── FASE AFRONDEN / HEROPENEN ────────────────────────────────
  var faseAfrondBtn=ge('fase-afronden-btn');
  if(faseAfrondBtn)faseAfrondBtn.onclick=async function(){
    var fid=FASES[S.fase].id;
    var fnaam=FASES[S.fase].num+'. '+FASES[S.fase].title;
    if(!confirm('Fase "'+fnaam+'" afronden? U kunt dit later ongedaan maken.'))return;
    saveCurrent();
    faseAfrondBtn.disabled=true;faseAfrondBtn.textContent='Opslaan...';
    try{
      await fetch(WORKER+'/mna/verkoper/fase-afronden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,fase_id:fid})});
      if(!S.faseStatus)S.faseStatus={};
      S.faseStatus[fid]={afgerond:true,afgerond_at:Date.now()};
      toast('Fase "'+fnaam+'" afgerond ✓','ok');
      renderApp();
    }catch(e){toast('Fout bij afronden','err');faseAfrondBtn.disabled=false;}
  };

  var faseHeropenBtn=ge('fase-heropen-btn');
  if(faseHeropenBtn)faseHeropenBtn.onclick=async function(){
    var fid=FASES[S.fase].id;
    var fnaam=FASES[S.fase].num+'. '+FASES[S.fase].title;
    try{
      await fetch(WORKER+'/mna/verkoper/fase-afronden',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,fase_id:fid,afgerond:0})});
      if(S.faseStatus)S.faseStatus[fid]={afgerond:false};
      S.dossierVrijgegeven=false;
      toast('Fase "'+fnaam+'" heropend','ok');
      renderApp();
    }catch(e){toast('Fout bij heropenen','err');}
  };

  // ── DOSSIER VRIJGEVEN ─────────────────────────────────────────
  var dossierVrijgevenBtn=ge('dossier-vrijgeven-btn');
  if(dossierVrijgevenBtn)dossierVrijgevenBtn.onclick=async function(){
    var naam=S.traject&&S.traject.contact_naam||'';
    if(!confirm('Weet u zeker dat u het dossier formeel wilt vrijgeven aan de begeleider? De begeleider ontvangt hiervan een melding.\n\nU kunt daarna nog steeds wijzigingen aanbrengen als de begeleider dat toestaat.'))return;
    dossierVrijgevenBtn.disabled=true;dossierVrijgevenBtn.textContent='Vrijgeven...';
    try{
      var r=await fetch(WORKER+'/mna/verkoper/dossier-vrijgeven',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,naam:naam})});
      var d=await r.json();
      if(d.ok){
        S.dossierVrijgegeven=true;
        toast('Dossier vrijgegeven. De begeleider is geïnformeerd.','ok',5000);
        renderApp();
      } else {
        toast('Fout: '+(d.error||'onbekend'),'err');
        dossierVrijgevenBtn.disabled=false;dossierVrijgevenBtn.innerHTML='&#128228; Dossier vrijgeven aan begeleider';
      }
    }catch(e){toast('Verbindingsfout','err');dossierVrijgevenBtn.disabled=false;}
  };
  // Missing-velden-lijst: direct naar het betreffende veld springen i.p.v. alleen de naam te tonen
  document.querySelectorAll('.missing-veld-link').forEach(function(btn){
    btn.addEventListener('click',function(){
      S.showValidation=true;
      S.fase=parseInt(btn.dataset.faseIdx,10);
      S.screen='main';
      var fIdMv=FASES[S.fase]&&FASES[S.fase].id;
      if(fIdMv==='financieel'&&BANKMUTATIES===null)laadBankmutaties();
      if(fIdMv==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();
      renderApp();
      setTimeout(function(){
        var el=ge('df_'+btn.dataset.veldId);
        if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.focus();}
      },50);
    });
  });
  var sumBtn=ge('sum-btn');if(sumBtn)sumBtn.onclick=function(){S.showValidation=true;saveCurrent();S.screen='summary';renderApp();};
  var sumBtn2=ge('sum-btn2');if(sumBtn2)sumBtn2.onclick=function(){S.showValidation=true;saveCurrent();S.screen='summary';renderApp();};
  var prevBtn=ge('prev-btn');if(prevBtn)prevBtn.onclick=function(){saveCurrent();S.fase--;renderApp();};
  var nextBtn=ge('next-btn');if(nextBtn)nextBtn.onclick=function(){saveCurrent();S.fase++;renderApp();};
  var genBtn=ge('gen-btn');if(genBtn)genBtn.onclick=function(){generateAI(FASES[S.fase].id);};
  var entKiezer=ge('entiteit-kiezer-form');
  if(entKiezer)entKiezer.onchange=function(){
    saveCurrent(); // huidige (nu nog actieve) context eerst opslaan vóór het wisselen
    switchEntiteit(this.value||null);
    renderApp();
  };
  document.querySelectorAll('.fase-card[data-fi]').forEach(function(el){el.onclick=function(){
    // Sla huidige fase DIRECT op naar server (geen timer) voor navigatie
    var f=FASES[S.fase];
    // Fase Financieel is voor de begeleider read-only (zie isRO in renderMain) — dan ook niet
    // proberen op te slaan, dat wordt door de server toch geweigerd (/mna/save, 12 sep 2026).
    if(f&&S.screen==='main'&&!isKoper()&&!(S.traject&&S.traject.status==='vergrendeld')){
      f.dataFields.forEach(function(df){
        if(df.header)return;
        var domEl=ge('df_'+df.id);
        var key=f.id+'_'+df.id;
        if(domEl){
          var domInvoer=typeof veldInvoer==='function'?veldInvoer(domEl):domEl.value;if(domInvoer.trim()||S._userEdited[key])S.data[key]=domInvoer;
        }
      });
      var nel=ge('notitie_'+f.id);if(nel)S.notities[f.id]=nel.value;
      clearTimeout(S.saveTimer);
      // Productpunt 37: alleen een entiteitsave werkt S._groepData bij; de groepswaarden na een groepsrij-save
      // zijn alleen voor het groepsbeeldpaneel (anders overschrijven ze net ingevoerde groepswaarden).
      var entVerstuurd=S._actieveEntiteit||null;
      var navPl=metBasis({code:S.code,fase_id:f.id,data_json:getDataForFase(f.id),checklist_json:getChecklistForFase(f.id),notitie:S.notities[f.id]||'',entiteit_id:S._actieveEntiteit||undefined}),navSessie=S;
      fetch(WORKER+'/mna/save',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(navPl)
      }).then(function(r){return r.json();}).then(null,function(){return null;}).then(function(d){
        // N-154: ook bij een netwerkfout (d null), zodat de basis van deze opslag wordt afgemeld.
        naOpslag(navPl,d,navSessie);
        if(entVerstuurd&&d&&d.groepswaarden)Object.keys(d.groepswaarden).forEach(function(k){var v=d.groepswaarden[k];if(v&&v.value!==undefined)S._groepData[f.id+'_'+k]=v.value;});
      }).catch(function(){});
    }
    var newFase=parseInt(el.dataset.fi);
    S.fase=newFase;
    var faseId=FASES[newFase]&&FASES[newFase].id;
    if(faseId&&!DOCS[faseId])loadDocsForFase(faseId);
    if(faseId==='financieel'&&BANKMUTATIES===null)laadBankmutaties();
    if(faseId==='financieel'&&BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();
    renderApp();
  };});
  // Fase Financieel is voor de begeleider volledig read-only (12 sep 2026, Marcel: "verkoper is
  // ultimo verantwoordelijk voor zijn antwoorden" — geldt voor veldwaarden ÉN checklist/notities,
  // niet alleen de cijfers). Zonder deze gate toonde een klik hier alsnog een schijnbare aanvinking
  // (S.checked wijzigde lokaal en renderde meteen), terwijl saveCurrent() de opslag daarna toch al
  // stil weigerde — een misleidende bevestiging, gevonden bij het narekenen van deze beslissing.
  var chkFaseId=FASES[S.fase]&&FASES[S.fase].id;
  var chkReadOnly=isKoper();
  if(!chkReadOnly){
    document.querySelectorAll('.chk-item[data-key]').forEach(function(el){el.onclick=function(){saveCurrent();S.checked[el.dataset.key]=!S.checked[el.dataset.key];renderApp();};});
  }
  // Centrale upload file input listener
  var cfi=document.getElementById('centraal-file-input');
  if(cfi)cfi.addEventListener('change',function(){
    var _inp=this;
    if(this.files&&this.files.length)window.centraalUploadFiles(this.files).then(function(){_inp.value='';});
    else this.value='';
  });
  checkOmzetSom();

  document.querySelectorAll('.upload-zone[data-fase]').forEach(function(el){
    el.onclick=function(){triggerFileUpload(el.dataset.fase);};
  });
  var vb=ge('vrijgeven-btn');
  // N-103 (1 okt 2026): de koper krijgt alleen toegang per expliciet vrijgegeven DD-categorie (backend
  // fail-closed). Een binaire "vrijgeven" zonder categorieën zou de koper niets laten zien — deze knop
  // opent daarom de categorie-keuze (inclusief de bestaande NDA-waarschuwing).
  if(vb)vb.onclick=function(){ toonKoperToegangModal(null, function(){ renderApp(); }); };
  // Koper reactie knoppen
  // Q&A laden en versturen — vraag óf tegenvoorstel; begeleider kan direct vanuit dit scherm reageren
  var qaCurFase=FASES[S.fase];
  var qaModuleAan2=!S.modules||S.modules.qa!==false;
  if(qaModuleAan2&&qaCurFase&&(isKoper()||isTussen())){
    (function(faseId){
      var qaStatusBadge={
        beantwoord:{kleur:'var(--teal)',label:'Beantwoord'},
        geaccepteerd:{kleur:'var(--teal)',label:'&#10003; Geaccepteerd'},
        afgewezen:{kleur:'var(--red)',label:'&#10005; Afgewezen'}
      };
      function qaLaad(){
        fetch(WORKER+'/mna/qa/'+S.code).then(function(r){return r.json();}).then(function(lijst){
          var div=ge('qa-lijst-'+faseId);
          if(!div)return;
          var faseLijst=(lijst||[]).filter(function(q){return !q.fase_id||q.fase_id===faseId;});
          if(!faseLijst.length){div.innerHTML='<div style="font-size:12px;color:var(--muted);font-style:italic">Nog geen vragen voor deze fase.</div>';return;}
          div.innerHTML=faseLijst.map(function(q){
            var isVoorstel=q.type==='voorstel';
            var badge=qaStatusBadge[q.status];
            var deadlineVerstreken=q.deadline&&!q.antwoord&&new Date(q.deadline).getTime()<Date.now();
            var reacties=q.reacties||[];
            return '<div style="margin-bottom:.75rem;padding:.75rem;background:var(--card);border-radius:var(--r);border-left:3px solid '+(q.antwoord?'var(--teal)':'var(--gold)')+'">'
              +'<div style="display:flex;gap:8px;align-items:flex-start;margin-bottom:.3rem;flex-wrap:wrap">'
              +'<span style="font-family:IBM Plex Mono,monospace;font-size:10px;background:var(--gold-bg);color:var(--gold);padding:1px 6px;border-radius:3px;flex-shrink:0">#'+q.vraag_nr+'</span>'
              +(isVoorstel?'<span style="font-size:10px;font-weight:600;background:var(--gold);color:#fff;padding:1px 8px;border-radius:10px">VOORSTEL'+(q.bedrag?': '+esc(q.bedrag):'')+'</span>':'')
              +(badge?'<span style="font-size:10px;font-weight:600;color:'+badge.kleur+'">'+badge.label+'</span>':'')
              +(q.deadline?'<span style="font-size:10px;font-weight:600;color:'+(deadlineVerstreken?'var(--red)':'var(--info)')+'">'+(deadlineVerstreken?'&#9888; Deadline verstreken: ':'&#128197; Deadline: ')+esc(q.deadline)+'</span>':'')
              +(q.toegewezen_aan?'<span style="font-size:10px;font-weight:600;color:var(--muted)">&#128100; '+esc(q.toegewezen_aan)+'</span>':'')
              +'<span style="font-size:13px;color:var(--sub);flex:1 1 100%">'+esc(q.vraag)+'</span></div>'
              +(q.antwoord
                ?'<div style="margin-top:.5rem;padding:.5rem .75rem;background:var(--teal-bg);border-radius:var(--r);font-size:12px;color:var(--teal-dim)">&#10003; <strong>'+esc(q.beantwoord_door||'Adviseur')+':</strong> '+esc(q.antwoord)+'</div>'
                :(isTussen()
                  ?'<div style="margin-top:.5rem;padding-top:.5rem;border-top:1px dashed var(--border2)">'
                    +'<textarea id="qa-ant-'+q.id+'" style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:7px 9px;font-family:IBM Plex Sans,sans-serif;font-size:12px;color:var(--sub);resize:vertical;min-height:50px;outline:none" placeholder="Uw antwoord..."></textarea>'
                    +'<div style="display:flex;gap:6px;margin-top:.4rem;flex-wrap:wrap">'
                    +'<button class="btn btn-sm qa-ant-btn" data-id="'+q.id+'" style="font-size:11px">Beantwoorden</button>'
                    +(isVoorstel?'<button class="btn-sm qa-ant-btn" data-id="'+q.id+'" data-status="geaccepteerd" style="font-size:11px;background:var(--teal);color:#fff;border:none;border-radius:var(--r);padding:5px 12px;cursor:pointer">Accepteren</button>'
                      +'<button class="btn-sm qa-ant-btn" data-id="'+q.id+'" data-status="afgewezen" style="font-size:11px;background:var(--red);color:#fff;border:none;border-radius:var(--r);padding:5px 12px;cursor:pointer">Afwijzen</button>':'')
                    +'</div></div>'
                  :'<div style="font-size:11px;color:var(--muted);margin-top:.25rem;font-style:italic">&#8987; Wacht op antwoord...</div>'))
              +(isTussen()?'<div style="margin-top:.5rem;padding-top:.5rem;border-top:1px dashed var(--border2);display:flex;gap:6px;flex-wrap:wrap;align-items:center">'
                +'<input type="date" id="qa-deadline-'+q.id+'" value="'+esc(q.deadline||'')+'" style="background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:3px 6px;font-size:11px;color:var(--sub)">'
                +'<input type="text" id="qa-toegewezen-'+q.id+'" value="'+esc(q.toegewezen_aan||'')+'" placeholder="Toegewezen aan (naam)" style="background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:3px 6px;font-size:11px;color:var(--sub);width:150px">'
                +'<button class="btn-ghost btn-sm qa-beheer-btn" data-id="'+q.id+'" style="font-size:10px;padding:3px 8px">Opslaan</button>'
                +'</div>':'')
              +(reacties.length?'<div style="margin-top:.5rem;padding-top:.5rem;border-top:1px dashed var(--border2)">'
                +reacties.map(function(r){
                  return '<div style="font-size:12px;color:var(--sub);margin-bottom:.3rem;padding:.35rem .5rem;background:var(--panel);border-radius:var(--r)"><strong>'+esc(r.auteur_naam||(r.auteur_rol==='koper'?'Koper':'Begeleider'))+':</strong> '+esc(r.tekst)+'</div>';
                }).join('')
                +'</div>':'')
              +'<div style="margin-top:.4rem;display:flex;gap:6px;align-items:center">'
                +'<input type="text" id="qa-reply-'+q.id+'" placeholder="Reageren..." style="flex:1;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:5px 9px;font-size:12px;color:var(--sub)">'
                +'<button class="btn-ghost btn-sm qa-reply-btn" data-id="'+q.id+'" style="font-size:11px;padding:5px 10px;white-space:nowrap">Reageer</button>'
                +'</div>'
              +'</div>';
          }).join('');
          if(isTussen()){
            div.querySelectorAll('.qa-ant-btn').forEach(function(btn){
              btn.addEventListener('click',async function(){
                var qId=btn.dataset.id;
                var statusOverride=btn.dataset.status||null;
                var ta=ge('qa-ant-'+qId);
                var tekst=(ta?ta.value.trim():'');
                if(!tekst&&statusOverride)tekst=statusOverride==='geaccepteerd'?'Voorstel geaccepteerd.':'Voorstel afgewezen.';
                if(!tekst){toast('Vul een antwoord in.','err');return;}
                btn.disabled=true;
                try{
                  var body={antwoord:tekst,beantwoord_door:S.traject&&S.traject.begeleider_naam||BRAND.contactpersoon};
                  if(statusOverride)body.status=statusOverride;
                  var r=await fetch(WORKER+'/mna/admin/qa/antwoord/'+qId,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify(body)});
                  var d=await r.json();
                  if(d.ok){toast('Antwoord verstuurd.','ok');qaLaad();}
                  else{toast('Fout: '+(d.error||'onbekend'),'err');btn.disabled=false;}
                }catch(e){toast('Verbindingsfout.','err');btn.disabled=false;}
              });
            });
            div.querySelectorAll('.qa-beheer-btn').forEach(function(btn){
              btn.addEventListener('click',async function(){
                var qId=btn.dataset.id;
                var deadlineInp=ge('qa-deadline-'+qId);
                var toegewezenInp=ge('qa-toegewezen-'+qId);
                btn.disabled=true;btn.textContent='Opslaan...';
                try{
                  var r=await fetch(WORKER+'/mna/admin/qa/beheer/'+qId,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({deadline:deadlineInp?deadlineInp.value:'',toegewezen_aan:toegewezenInp?toegewezenInp.value.trim():''})});
                  var d=await r.json();
                  if(d.ok){toast('Opgeslagen.','ok');qaLaad();}
                  else{toast('Fout: '+(d.error||'onbekend'),'err');btn.disabled=false;btn.textContent='Opslaan';}
                }catch(e){toast('Verbindingsfout.','err');btn.disabled=false;btn.textContent='Opslaan';}
              });
            });
          }
          // Thread-reactie: zowel koper als begeleider kunnen doorpraten over een vraag.
          div.querySelectorAll('.qa-reply-btn').forEach(function(btn){
            btn.addEventListener('click',async function(){
              var qId=btn.dataset.id;
              var replyInp=ge('qa-reply-'+qId);
              var tekst=replyInp?replyInp.value.trim():'';
              if(!tekst){toast('Vul een reactie in.','err');return;}
              btn.disabled=true;
              try{
                var auteurNaam=isTussen()?(S.traject&&S.traject.begeleider_naam||BRAND.contactpersoon):(S.traject&&S.traject.koper_naam||'Koper');
                var r=await fetch(WORKER+'/mna/qa/reactie/'+qId,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,tekst:tekst,auteur_naam:auteurNaam})});
                var d=await r.json();
                if(d.ok){toast('Reactie geplaatst.','ok');qaLaad();}
                else{toast('Fout: '+(d.error||'onbekend'),'err');btn.disabled=false;}
              }catch(e){toast('Verbindingsfout.','err');btn.disabled=false;}
            });
          });
        }).catch(function(){});
      }
      qaLaad();
      // Type-toggle (Vraag / Tegenvoorstel) — toont/verbergt het bedragveld
      var qaTypeRadios=document.querySelectorAll('input[name="qa-type-'+faseId+'"]');
      qaTypeRadios.forEach(function(r){
        r.addEventListener('change',function(){
          var bedragInp=ge('qa-bedrag-'+faseId);
          var gekozen=document.querySelector('input[name="qa-type-'+faseId+'"]:checked');
          if(bedragInp)bedragInp.style.display=(gekozen&&gekozen.value==='voorstel')?'block':'none';
        });
      });
      // Verstuur knop
      var qaBtn=ge('qa-btn-'+faseId);
      if(qaBtn)qaBtn.onclick=async function(){
        var inp=ge('qa-input-'+faseId);
        if(!inp||!inp.value.trim())return;
        var typeRadio=document.querySelector('input[name="qa-type-'+faseId+'"]:checked');
        var qaType=typeRadio?typeRadio.value:'vraag';
        var bedragInp=ge('qa-bedrag-'+faseId);
        var bedrag=(qaType==='voorstel'&&bedragInp)?bedragInp.value.trim():'';
        qaBtn.disabled=true;qaBtn.textContent='Versturen...';
        try{
          var r=await fetch(WORKER+'/mna/qa/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({vraag:inp.value.trim(),fase_id:faseId,type:qaType,bedrag:bedrag,gesteld_door:S.traject&&S.traject.koper_naam||'Koper'})});
          var d=await r.json();
          if(d.ok){inp.value='';if(bedragInp)bedragInp.value='';toast((qaType==='voorstel'?'Voorstel':'Vraag')+' #'+d.vraag_nr+' verstuurd. De adviseur ontvangt een melding.','ok');qaLaad();}
          else{toast('Fout: '+(d.error||'onbekend'),'err');}
        }catch(e){toast('Verbindingsfout.','err');}
        qaBtn.disabled=false;qaBtn.textContent='Versturen';
      };
    })(qaCurFase.id);
  }

  if(isKoper()){
    var f=FASES[S.fase];
    if(f){
      var rBtn=null; // koper-reactie verwijderd, Q&A module gebruikt
    }
  }
  var ib=ge('intrekken-btn');
  if(ib)ib.onclick=async function(){
    var auth=S._bgKey||'';
    var r=await fetch(WORKER+'/mna/admin/intrekken/'+S.traject.id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':auth}}).then(function(x){return x.json();}).catch(function(){return{};});
    if(r.ok){S.traject.koper_vrijgegeven=0;renderApp();}else toast('Fout: '+(r.error||'onbekend'),'err');
  };

  // (ChatGPT-promptreview C3, 31 aug 2026) De oude cover-scherm document-generator (doc-knoppen-btn
  // + bgGenereerDoc) is verwijderd: stond in een display:none-blok, dus onbereikbaar. De enige,
  // geharde documentgenerator is bgDoc() in mna/04-begeleider-dashboard.js.
  // ── BEGELEIDER GESPREK VASTLEGGEN ────────────────────────────
  var gesprekCoverBtn=ge('gesprek-btn-cover');
  if(gesprekCoverBtn&&isTussen()){
    gesprekCoverBtn.onclick=function(){ openBgGesprekForm(null); };
  }

      // Laad concept bij openen. N-148 (28 okt 2026): alleen de begeleider heeft een gespreksconcept; voor
      // verkoper en koper gaf dit verzoek bij elke paginalading een 403 (door de backend terecht geweigerd).
      if(isTussen()) fetch(WORKER+'/mna/gesprek/concept/'+S.code)
        .then(function(r){return r.json();})
        .then(function(concept){
          if(!concept)return;
          if(concept.datum){var el=document.getElementById('bg-gs-datum');if(el)el.value=concept.datum;}
          if(concept.deelnemers){var el=document.getElementById('bg-gs-deelnemers');if(el)el.value=concept.deelnemers;}
          if(concept.type){var el=document.getElementById('bg-gs-type');if(el)el.value=concept.type;}
          if(concept.ruwe_notities){var el=document.getElementById('bg-gs-notities');if(el)el.value=concept.ruwe_notities;}
          if(concept.verslag){var el=document.getElementById('bg-gs-verslag');if(el)el.value=concept.verslag;}
          var ind=document.getElementById('bg-gs-concept-ind');
          if(ind){var dt=new Date(concept.updated_at).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});ind.textContent='Concept geladen van '+dt;}
        }).catch(function(){});

      // Auto-opslaan debounced
      var bgConceptTimer=null;
      function bgSlaConceptOp(){
        try{
          var datum=document.getElementById('bg-gs-datum')?.value||'';
          var notities=document.getElementById('bg-gs-notities')?.value||'';
          var verslag=document.getElementById('bg-gs-verslag')?.value||'';
          if(!datum&&!notities&&!verslag)return;
          fetch(WORKER+'/mna/gesprek/concept',{method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({code:S.code,datum:datum,deelnemers:document.getElementById('bg-gs-deelnemers')?.value||'',type:document.getElementById('bg-gs-type')?.value||'',ruwe_notities:notities,verslag:verslag,auteur:S.traject&&S.traject.begeleider_naam||'Begeleider'})
          });
          var ind=document.getElementById('bg-gs-concept-ind');
          if(ind)ind.textContent='Concept opgeslagen '+new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
        }catch(e){}
      }
      ['bg-gs-datum','bg-gs-deelnemers','bg-gs-type','bg-gs-notities','bg-gs-verslag'].forEach(function(elId){
        var el=document.getElementById(elId);
        if(el)el.addEventListener('input',function(){clearTimeout(bgConceptTimer);bgConceptTimer=setTimeout(bgSlaConceptOp,2000);});
      });

      var bgGsOkBtn=document.getElementById('bg-gs-ok');
      if(bgGsOkBtn)bgGsOkBtn.onclick=async function(){
        var datum=document.getElementById('bg-gs-datum').value;
        var err=document.getElementById('bg-gs-err');
        if(!datum){err.style.display='block';err.textContent='Datum is verplicht.';return;}
        var btn=this;btn.disabled=true;btn.textContent='Opslaan...';
        var payload={datum:datum,deelnemers:document.getElementById('bg-gs-deelnemers').value.trim(),type:document.getElementById('bg-gs-type').value,ruwe_notities:document.getElementById('bg-gs-notities').value.trim(),verslag:document.getElementById('bg-gs-verslag').value.trim(),zichtbaar_voor:(document.getElementById('bg-gs-zichtbaar')?.value||'begeleider')};
        var auth=S._bgKey||'';
        var r=await fetch(WORKER+'/mna/admin/gesprekken/'+S.traject.id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':auth},body:JSON.stringify(payload)});
        var d=await r.json();
        if(d.ok){
          // Verwijder concept na definitief opslaan
          fetch(WORKER+'/mna/gesprek/concept/delete/'+S.code,{method:'POST'}).catch(function(){});
          document.body.removeChild(ov);toast('Gesprek definitief opgeslagen.','ok');
        }
        else{err.style.display='block';err.textContent='Fout: '+(d.error||'onbekend');btn.disabled=false;btn.textContent='Opslaan';}
      };
    };

  // ── BEGELEIDER AI-ANALYSE ────────────────────────────────────
  var aiAnalyseCoverBtn=ge('ai-analyse-btn-cover');
  if(aiAnalyseCoverBtn&&isTussen()){
    aiAnalyseCoverBtn.onclick=async function(){
      var btn=this;btn.disabled=true;btn.textContent='Analyseren...';
      var t3=S.traject;
      var dataSamenvatting='';
      (S._mnaData||[]).forEach(function(row){
        try{
          var dj=typeof row.data_json==='string'?JSON.parse(row.data_json):row.data_json;
          var gevuld=Object.values(dj||{}).filter(function(v){return v&&v.value;});
          if(gevuld.length){dataSamenvatting+='\n## '+row.fase_id+'\n';gevuld.forEach(function(v){dataSamenvatting+='- '+v.label+': '+v.value+'\n';});}
        }catch(e){}
      });
      // Waarderingsmodel (Fase 4, 5 aug 2026) — zelfde config-gedreven curve als index.html/marilyn.
      // Geen scan-kwaliteitsscore beschikbaar binnen een lopend mna-traject, dus alleen de
      // omvang-curve + marktcorrectie, geen kwaliteitsfactor (blijft neutraal, factor 1.0).
      var financieelRow=(S._mnaData||[]).find(function(row){return row.fase_id==='financieel';});
      var fdj={};
      try{var rawFdj=financieelRow?financieelRow.data_json:null;fdj=typeof rawFdj==='string'?JSON.parse(rawFdj):(rawFdj||{});}catch(e){}
      function parseGeldLocal(s){if(!s)return 0;var str=String(s).trim();var neg=/^[^\d]*[-−–—‑－]\s*\d/.test(str)||/\d\s*[-−–—‑－]\s*$/.test(str)||/^\(.*\d.*\)$/.test(str);var n=str.replace(/[^0-9,.]/g,'').replace(/\./g,'').replace(',','.');var v=parseFloat(n)||0;return neg?-v:v;}
      var omzet3=fdj.omzet3?parseGeldLocal(fdj.omzet3.value):0;
      var ebitdaPct=fdj.ebitda?parseFloat(String(fdj.ebitda.value).replace(',','.'))||0:0;
      var ebitdaBedrag=omzet3*(ebitdaPct/100);
      var waarderingConfig=null;
      try{var wr=await fetch(WORKER+'/waardering/config?sector=accountant');waarderingConfig=await wr.json();}catch(e){}
      var bmTekst;
      if(!waarderingConfig||!waarderingConfig.beschikbaar){
        bmTekst='BENCHMARKS: waarderingsmodel niet beschikbaar — noem geen indicatieve multiple in de analyse.\n';
      }else if(ebitdaBedrag<=0){
        bmTekst='BENCHMARKS: onvoldoende financiele data (omzet/EBITDA) ingevuld voor een indicatieve multiple — noem geen indicatieve multiple in de analyse.\n';
      }else{
        var wConf=waarderingConfig.basisconfig.regulier;
        function interpoleerCurveLocal(curve,x){
          if(x<=curve[0][0])return curve[0][1];
          if(x>=curve[curve.length-1][0])return curve[curve.length-1][1];
          for(var i=0;i<curve.length-1;i++){
            var p0=curve[i],p1=curve[i+1];
            if(x>=p0[0]&&x<=p1[0]){var frac=(x-p0[0])/(p1[0]-p0[0]);return p0[1]+frac*(p1[1]-p0[1]);}
          }
          return curve[curve.length-1][1];
        }
        var betrouwbaarheidsfactorLocal={hoog:1.0,midden:0.6,laag:0.3};
        var marktcorrectieW=0;
        (waarderingConfig.marktfactoren||[]).forEach(function(f){
          var gewicht=(waarderingConfig.marktconfig.gewicht_per_sleutel||{})[f.sleutel]||0;
          marktcorrectieW+=gewicht*(f.effect_op_multiple||0)*(betrouwbaarheidsfactorLocal[f.betrouwbaarheid]||0.3);
        });
        var mccLocal=waarderingConfig.marktconfig;
        marktcorrectieW=Math.max(-mccLocal.max_correctie,Math.min(mccLocal.max_correctie,marktcorrectieW));
        var basisMult=interpoleerCurveLocal(wConf.curve_punten,ebitdaBedrag);
        var eindMult=Math.max(mccLocal.ondergrens_eindmultiple,Math.min(mccLocal.bovengrens_eindmultiple,Math.round((basisMult+marktcorrectieW)*10)/10));
        bmTekst='BENCHMARKS: EBITDA-marge '+ebitdaPct+'% | Indicatieve EBITDA multiple '+eindMult.toFixed(1).replace('.',',')+'x (regulier/terugverdientijd-gedreven, o.b.v. Brookz Overname Barometer — dit is GEEN formele due-diligence-waardering, alleen een indicatie)\n';
      }
      var _b5Sec=(typeof getSectorProfiel==='function'&&getSectorProfiel().label)?getSectorProfiel().label:'';
      try{
        // P1-IP-4 (27 sep 2026): instructietekst + AI-aanroep verhuisd naar worker/19-info-fases.js
        // (/mna/analyse/traject/genereer, tussenpersoon-only, zelfde x-tussen-key-model als de
        // waarderingsroutes hierboven) — hier alleen nog de al lokaal opgebouwde datasamenvatting.
        var resp=await fetchMetTimeout(WORKER+'/mna/analyse/traject/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code||''},body:JSON.stringify({code:S.code,dataSamenvatting:dataSamenvatting,benchmarkTekst:bmTekst,sectorLabel:_b5Sec,kantoorNaam:t3.kantoor_naam,trajectType:t3.traject_type})},180000);
        var rd=await resp.json();
        var tekst=((rd&&rd.ok&&rd.tekst)?rd.tekst:'Fout bij genereren.').replace(/## ([^\n]+)/g,'<strong style="display:block;margin:.75rem 0 .25rem;font-size:14px">$1</strong>').replace(/\n/g,'<br>');
        var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:200;display:flex;align-items:center;justify-content:center;padding:1.5rem';
        var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','ai-analyse-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:680px;width:100%;max-height:90vh;overflow-y:auto';
        mo.innerHTML='<div id="ai-analyse-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1.25rem">&#9881; AI-analyse · '+esc(t3.kantoor_naam||S.code)+'</div>'
          +'<div style="font-size:13px;color:var(--mid);line-height:1.8">'+tekst+'</div>'
          +'<div style="margin-top:1.25rem;text-align:right"><button id="ai-sluit" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Sluiten</button></div>';
        ov.appendChild(mo);document.body.appendChild(ov);
        ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
        document.getElementById('ai-sluit').onclick=function(){document.body.removeChild(ov);};
      }catch(e){toast('Fout bij AI-analyse: '+e.message,'err');}
      btn.disabled=false;btn.innerHTML='&#9881; AI-analyse';
    };
  }

  // Juridische-documenten-paneel op het hoofdscherm (zie renderMain hierboven) — inklapbaar, zelfde
  // patroon als andere collapsible panelen in dit platform.
  var pdHdr=ge('pd-toggle-hdr');
  if(pdHdr){
    // Bugfix 19 aug 2026 (frontend-audit P1): alleen .onclick + cursor:pointer, geen tabindex/role/
    // keydown — toetsenbord- en screenreadergebruikers konden dit paneel (toegang tot NDA/LoI voor
    // verkoper/koper) niet openen. tabindex/role/aria-expanded staan al in de HTML hierboven; hier
    // de toggle-functie herbruikbaar maken en ook op Enter/Spatie laten reageren.
    var pdToggle=function(){
      var body=ge('pd-body'),chevron=ge('pd-chevron');
      if(!body)return;
      var open=body.style.display!=='none';
      body.style.display=open?'none':'block';
      if(chevron)chevron.innerHTML=open?'&#9660;':'&#9650;';
      pdHdr.setAttribute('aria-expanded',open?'false':'true');
    };
    pdHdr.onclick=pdToggle;
    pdHdr.onkeydown=function(e){
      if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){e.preventDefault();pdToggle();}
    };
  }

