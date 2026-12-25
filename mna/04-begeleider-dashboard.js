// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// LET OP: canonieke VOK-tekst leeft in de backend (bouwVokTekst() in worker/20-signhost-vok.js) en
// is opvraagbaar via GET /mna/vok/tekst. Onderstaande VOK_TEKST is daar verbatim mee gelijk (v1.8);
// wijzig je de VOK, wijzig dan de backend-bron en trek deze kopie daar woordelijk mee gelijk.
var VOK_VERSIE = '1.8';
var VOK_TEKST = 'VERWERKERSOVEREENKOMST\n' + BRAND.bedrijf + ' — ' + BRAND.platform + ' Platform\nVersie 1.8 | November 2026\n\nPartijen\nVerwerkingsverantwoordelijke: De tussenpersoon/adviseur die gebruik maakt van het ' + BRAND.platform + '-platform.\nVerwerker: ' + BRAND.bedrijf + ', statutair gevestigd te Oploo, ingeschreven in het handelsregister onder nummer 08208520, ' + BRAND.adres + ', handelend onder de naam ' + BRAND.platform + '. Waar in deze overeenkomst "' + BRAND.platform + '" wordt gebruikt ter aanduiding van de contractspartij, wordt daarmee ' + BRAND.bedrijf + ' bedoeld.\n\nArtikel 1 — Doel en grondslag\n' + BRAND.kort + ' verwerkt persoonsgegevens uitsluitend ten behoeve van de dienstverlening via het ' + BRAND.platform + '-platform. Gebruiker blijft te allen tijde verwerkingsverantwoordelijke voor de gegevens van zijn klanten.\n\nArtikel 2 — Aard van de verwerking\n' + BRAND.kort + ' verwerkt uitsluitend de persoonsgegevens die door of namens Gebruiker worden ingevoerd. Dit omvat: contactgegevens, financiële bedrijfsdata, documenten en communicatie in het kader van M&A-trajecten. Categorieën betrokkenen: cliënten van Gebruiker en hun vertegenwoordigers; potentiële kopers, verkopers en fusiepartners; contactpersonen van door of namens Gebruiker benaderde ondernemingen (kandidaten), inclusief hun reacties, uitnodigingsstatus en contacthistorie; ondertekenaars van geheimhoudingsovereenkomsten (naam, functie, zakelijk e-mailadres en ondertekenstatus); medewerkers van Gebruiker die het platform gebruiken (naam, rol, acties, besluiten en bijdragen aan de kantoorwerkruimte en kennisbank); en, voor zover Gebruiker een financiële koppeling activeert, de via die koppeling opgehaalde gegevens. Gebruiker bepaalt welke kandidaten worden benaderd en is verantwoordelijk voor de rechtmatigheid daarvan, waaronder de grondslag, het informeren van betrokkenen en de regels voor elektronische berichten. Gebruiker en diens klanten behouden te allen tijde alle rechten, waaronder eigendom, op de door hen ingevoerde gegevens en geüploade documenten; ' + BRAND.kort + ' verkrijgt daarop geen eigendomsrecht en gebruikt deze uitsluitend voor het leveren van het platform.\n\nArtikel 3 — Verwerking met behulp van AI\nHet platform maakt gebruik van AI-taalmodellen (Anthropic Claude) om geüploade documenten te analyseren, gegevens daaruit te extraheren naar het due diligence-dossier, en concept-rapportages en -documenten te genereren. Hiertoe worden de inhoud van geüploade documenten en ingevoerde gegevens voorgelegd aan de AI-dienst van Anthropic PBC. Deze verwerking vindt plaats ten behoeve van automatisering van het due diligence-proces en vindt uitsluitend plaats binnen de context van het specifieke traject waarvoor de gegevens zijn aangeleverd. Gegevens worden niet gebruikt om AI-modellen te trainen. De wijze waarop AI wordt ingezet is nader uitgewerkt in de Bijlage — Verwerking met behulp van AI, die deel uitmaakt van deze overeenkomst.\n\nArtikel 4 — Beveiliging\n' + BRAND.kort + ' treft passende technische en organisatorische maatregelen. Gegevens worden opgeslagen in Cloudflare-datacenters binnen de EU (Frankfurt). Verbindingen zijn versleuteld via HTTPS.\n\nArtikel 5 — Bewaartermijn\nGeüploade documenten en alle overige trajectgegevens (ingevulde due diligence-velden, gesprekken, vragen en antwoorden, waarderingen en overige trajectdata) worden bewaard gedurende het traject en gedurende veertien (14) dagen na afsluiting daarvan. In die periode wordt een volledig dossier eenmalig als downloadbaar bestand aan Gebruiker beschikbaar gesteld. Op schriftelijk verzoek van Gebruiker kan deze bewaartermijn voor een concreet traject worden verlengd, indien en voor zover Gebruiker daarbij een concrete noodzaak aangeeft, zoals een lopend of dreigend geschil ten aanzien van de betreffende transactie, of een op Gebruiker rustende wettelijke bewaarplicht die Gebruiker via het platform wenst na te komen. De verlenging wordt vastgelegd voor een bepaalde termijn van ten hoogste driehonderdvijfenzestig (365) dagen na afsluiting van het traject en eindigt op de overeengekomen einddatum, dan wel zodra de aangegeven noodzaak eerder komt te vervallen; Gebruiker meldt dat laatste zonder onredelijke vertraging aan ' + BRAND.kort + '. Na afloop van de toepasselijke termijn (de standaardtermijn van veertien dagen, dan wel de overeengekomen verlengde termijn) worden alle trajectgegevens definitief van het platform verwijderd, met uitzondering van een beperkte archiefregel (trajectnaam, sector, type, datum van aanmaak en afsluiting, en de namen van de betrokken partijen) die wordt bewaard ten behoeve van administratie en geschillenbeslechting. Gebruiker (de adviseur) is na download zelf verantwoordelijk voor archivering van het dossier conform de op hem rustende wettelijke bewaarplichten (waaronder de fiscale bewaarplicht van doorgaans 7 jaar). Een traject dat gedurende drie (3) maanden geen inhoudelijke activiteit kent (geen gewijzigde of aangevulde gegevens, documenten, gesprekken of vragen) wordt, ná een waarschuwing aan Gebruiker en een aanvullende termijn van veertien (14) dagen zonder activiteit, automatisch afgesloten, waarna bovenstaande bewaartermijn van toepassing wordt — zo kan het platform niet ongewild als permanente opslag worden gebruikt. Voor rampherstel maakt ' + BRAND.kort + ' daarnaast periodieke back-ups, los van het draaiende platform; back-ups van de database worden uiterlijk zestig (60) dagen na het maken ervan automatisch verwijderd, en back-ups van documenten worden voor hetzelfde doel bewaard en nooit voor iets anders gebruikt dan herstel bij calamiteiten.\n\nArtikel 6 — Sub-verwerkers en doorgifte buiten de EU\nCloudflare Inc. (infrastructuur, EU), Anthropic PBC (AI-verwerking van documenten en gegevens, Verenigde Staten), Resend Inc. (e-mail, waaronder persoonlijke uitnodigingen aan kandidaten; Verenigde Staten, op basis van de EU Standard Contractual Clauses), Signhost/Entrust (handtekeningen). Voor zover persoonsgegevens worden doorgegeven aan Anthropic PBC in de Verenigde Staten, gebeurt dit op basis van de EU Standard Contractual Clauses (modelcontractbepalingen) die deel uitmaken van het Data Processing Addendum tussen ' + BRAND.bedrijf + ' en Anthropic PBC, ter waarborging van een passend beschermingsniveau conform de AVG. Zie voor de AI-verwerking door Anthropic PBC de Bijlage — Verwerking met behulp van AI. Gebruiker geeft hierbij algemene toestemming voor het inschakelen van deze en toekomstige sub-verwerkers. ' + BRAND.kort + ' informeert Gebruiker ten minste dertig (30) dagen voordat een nieuwe sub-verwerker wordt ingeschakeld of een bestaande wordt vervangen; Gebruiker kan binnen die termijn op redelijke, aan gegevensbescherming gerelateerde gronden bezwaar maken. Leidt dat niet tot een oplossing, dan kan Gebruiker het platformgebruik beëindigen voor zover dit die sub-verwerker betreft.\n\nArtikel 7 — Rechten betrokkenen\nGebruiker is verantwoordelijk voor het faciliteren van de rechten van betrokkenen. ' + BRAND.kort + ' verleent hiertoe medewerking op verzoek. Het platform biedt Gebruiker daarvoor in ieder geval: het verwijderen van een kandidaat met alle bijbehorende uitnodigingen en historie, en voor benaderde kandidaten een afmeldmogelijkheid via hun persoonlijke link, waarna hun contactgegevens worden verwijderd en zij voor dat traject niet meer via het platform worden benaderd (daartoe blijft alleen een onomkeerbaar versleuteld kenmerk van het e-mailadres bewaard, tot het traject wordt verwijderd); een al getekende overeenkomst blijft onderdeel van het dossier. Gegevens van kandidaten volgen de bewaartermijn van het traject (artikel 5).\n\nArtikel 8 — Datalekken\n' + BRAND.kort + ' informeert Gebruiker zonder onredelijke vertraging, en in ieder geval niet later dan tweeënzeventig (72) uur, nadat ' + BRAND.kort + ' bekend is geworden met een inbreuk op de beveiliging die persoonsgegevens raakt die via het platform zijn verwerkt, met de op dat moment beschikbare informatie over aard, omvang en getroffen maatregelen.\n\nArtikel 9 — Auditrecht\nGebruiker heeft het recht om, na voorafgaande schriftelijke aankondiging en niet vaker dan één keer per kalenderjaar (tenzij een datalek of een andere gerede aanleiding een aanvullend verzoek rechtvaardigt), bij ' + BRAND.kort + ' navraag te doen naar de getroffen technische en organisatorische beveiligingsmaatregelen, waaronder een samenvatting van recente beveiligingstoetsen. ' + BRAND.kort + ' beantwoordt een dergelijk verzoek binnen redelijke termijn en op vertrouwelijke basis. Een controle ter plaatse is mogelijk in onderling overleg en op kosten van Gebruiker, tenzij de controle een aan ' + BRAND.kort + ' toerekenbare tekortkoming aan het licht brengt; in dat geval draagt ' + BRAND.kort + ' de redelijke kosten daarvan.\n\nArtikel 10 — Toepasselijk recht\nNederlands recht. Geschillen: Rechtbank Oost-Brabant.\n\nArtikel 11 — Geaggregeerde verwerking\n' + BRAND.kort + ' mag geanonimiseerde en geaggregeerde gegevens — niet herleidbaar tot een individueel traject, Gebruiker of diens klant — verzamelen en verwerken ten behoeve van sectorbenchmarks en marktinzichten. Deze inzichten kunnen (mede) beschikbaar worden gesteld aan gebruikers van het platform.\n\nArtikel 12 — Toegangsbeperking beheerder\n' + BRAND.kort + ' heeft via het beheerscherm van het platform geen toegang tot prijsgevoelige gegevens van trajecten van Gebruikers die niet zelf klant zijn van ' + BRAND.kort + ' — waaronder in ieder geval: dealprijzen en -voorstellen, financiële due-diligence-cijfers, gegenereerde en geüploade documenten, gespreksverslagen, vragen en antwoorden, en identificerende gegevens van de betrokken partijen. Deze beperking is technisch afgedwongen in de software.\nToegang tot deze gegevens door ' + BRAND.kort + ' is uitsluitend mogelijk (a) op uitdrukkelijk verzoek van Gebruiker, bijvoorbeeld voor technische ondersteuning, of (b) in het kader van regulier technisch infrastructuurbeheer (waaronder back-ups), in welk geval de gegevens niet worden geraadpleegd, geanalyseerd of voor enig ander doel gebruikt.\n\nArtikel 13 — Instructies en vertrouwelijkheid\n' + BRAND.kort + ' verwerkt persoonsgegevens uitsluitend op basis van de schriftelijke instructies van Gebruiker, waaronder deze overeenkomst en de instellingen en handelingen van Gebruiker in het platform, tenzij een wettelijke verplichting anders vereist; in dat geval informeert ' + BRAND.kort + ' Gebruiker vooraf, tenzij de wet dat verbiedt. Personen die onder het gezag van ' + BRAND.kort + ' toegang hebben tot persoonsgegevens zijn tot geheimhouding verplicht. ' + BRAND.kort + ' stelt Gebruiker op verzoek de informatie ter beschikking die nodig is om de nakoming van deze overeenkomst aan te tonen (zie ook artikel 9).\n\nBijlage — Verwerking met behulp van AI\n1. Doel. Het platform gebruikt AI-taalmodellen om geüploade documenten te analyseren, gegevens daaruit te extraheren naar het due diligence-dossier, en concept-rapportages en -documenten te genereren. De AI-uitkomsten zijn concept en worden door de adviseur beoordeeld.\n2. Ingeschakelde dienst. De AI-verwerking vindt plaats bij Anthropic PBC (Verenigde Staten), via de Claude-modellen op de zakelijke API, waarbij Anthropic optreedt als sub-verwerker.\n3. Welke gegevens. Aan de AI-dienst worden voorgelegd: de inhoud van door of namens Gebruiker geüploade documenten en de in het traject ingevoerde gegevens, voor zover nodig voor de in punt 1 genoemde taken, en uitsluitend binnen de context van het betreffende traject.\n4. Geen training. De aangeleverde gegevens en documenten worden niet gebruikt voor het trainen of verbeteren van AI-modellen van Anthropic of van ' + BRAND.kort + '.\n5. Doorgifte buiten de EU. Voor zover persoonsgegevens naar Anthropic PBC in de Verenigde Staten worden doorgegeven, gebeurt dit op basis van de EU Standard Contractual Clauses die deel uitmaken van het Data Processing Addendum tussen ' + BRAND.bedrijf + ' en Anthropic PBC.\n6. Bewaring bij de AI-dienst. ' + BRAND.kort + ' maakt gebruik van de zakelijke API van Anthropic. Anthropic verwijdert invoer en uitvoer binnen dertig (30) dagen na ontvangst respectievelijk het genereren daarvan. Anthropic kan gegevens langer bewaren voor zover de wet dat vereist of voor zover een verzoek door de geautomatiseerde misbruikdetectie van Anthropic is gemarkeerd; in dat laatste geval worden invoer en uitvoer tot ten hoogste twee (2) jaar bewaard en classificatiescores tot ten hoogste zeven (7) jaar. Anthropic gebruikt deze gegevens niet voor modeltraining.\n7. Menselijke tussenkomst. Iedere AI-uitkomst die aan een tegenpartij of cliënt wordt verstrekt, wordt door de adviseur beoordeeld en vrijgegeven voordat deze wordt verzonden of gedeeld. Op basis van de huidige werking van het platform vindt geen uitsluitend geautomatiseerde besluitvorming plaats die voor de betrokkene rechtsgevolgen heeft of hem anderszins in aanmerkelijke mate treft als bedoeld in artikel 22 AVG.\n8. Transparantie richting betrokkenen. (a) Voor M&A-trajecten, waarin Gebruiker verwerkingsverantwoordelijke is en ' + BRAND.bedrijf + ' verwerker: Gebruiker informeert zijn cliënten overeenkomstig de toepasselijke informatieverplichtingen over het gebruik van AI voor documentanalyse en conceptgeneratie. Het platform stelt daarvoor standaardtekst beschikbaar. (b) Voor verwerkingen waarvoor ' + BRAND.bedrijf + ' zelf verwerkingsverantwoordelijke is, waaronder de zelf-scan: ' + BRAND.bedrijf + ' informeert de betrokkene overeenkomstig de toepasselijke informatieverplichtingen via de privacyverklaring en, waar passend, een melding bij het scanresultaat.\n9. Nauwkeurigheid. AI-extractie kan onjuist of onvolledig zijn. Het platform markeert onzekere waarden als "niet vermeld" of "handmatig controleren" in plaats van een waarde te schatten. De adviseur controleert geëxtraheerde cijfers voordat hij ze in een waardering of document gebruikt.';

// Vaste reliance-/aansprakelijkheidsvoettekst onder elk gegenereerd document (FASE6 onderdeel 2,
// jurist-goedgekeurd). BYTE-IDENTIEK houden met RELIANCE_VOETTEKST in worker/02-config-constanten.js
// en _relText in cloudflare-worker.js. Wordt bij tonen/printen/versturen ná de documenttekst
// aangehecht — nooit in de AI-prompt, zodat de AI hem niet weglaat en de gebruiker hem niet uit het
// tekstvak knipt.
var RELIANCE_VOETTEKST = 'Dit document is via het Koers voor Morgen-platform opgesteld als hulpmiddel voor de begeleidende adviseur en diens opdrachtgever. Het is geen professioneel advies of taxatierapport en is niet bestemd voor gebruik door derden.';

async function checkVOK(code) {
  try {
    var r = await fetchMetTimeout(WORKER + '/mna/vok/status?code=' + encodeURIComponent(code), {}, 12000);
    var d = await r.json();
    return d;
  } catch(e) { return { getekend: false, _verbindingsfout: true }; }
}

function toonVOKPopup(code, onAkkoord) {
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo = document.createElement('div');
  mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','vok-modal-titel');
  mo.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:2rem;max-width:600px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML = '<div id="vok-modal-titel" style="font-family:Playfair Display,serif;font-size:1.2rem;color:var(--head);font-weight:600;margin-bottom:.4rem">Verwerkersovereenkomst</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-bottom:1rem">Versie ' + VOK_VERSIE + ' · ' + BRAND.bedrijf + ' · Vereist voor gebruik van ' + BRAND.platform + '</div>'
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:1rem;max-height:260px;overflow-y:auto;font-size:12px;line-height:1.8;color:var(--sub);white-space:pre-wrap;margin-bottom:1rem">' + esc(VOK_TEKST) + '</div>'
    + '<div style="background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem;font-size:12px;color:var(--teal-dim);line-height:1.6">'
    + 'Door uw naam in te vullen en op Akkoord te klikken bevestigt u dat u deze verwerkersovereenkomst heeft gelezen en accepteert.'
    + '</div>'
    + '<div style="margin-bottom:.75rem"><label for="vok-naam" style="font-size:11px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px">Uw volledige naam</label>'
    + '<input type="text" id="vok-naam" placeholder="Voor- en achternaam" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 12px;font-size:13px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none"></div>'
    + '<div style="margin-bottom:.75rem"><label for="vok-email" style="font-size:11px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px">Uw e-mailadres <span style="font-weight:400">(voor bevestiging)</span></label>'
    + '<input type="email" id="vok-email" placeholder="E-mailadres" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 12px;font-size:13px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none"></div>'
    + '<div id="vok-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end">'
    + '<button id="vok-dl" class="btn-ghost" style="font-size:12px;padding:7px 14px">&#128196; Download</button>'
    + '<button id="vok-ok" class="btn" style="font-size:12px;padding:7px 18px">&#10003; Akkoord &amp; doorgaan</button>'
    + '</div>';
  ov.appendChild(mo);
  document.body.appendChild(ov);
  document.getElementById('vok-dl').onclick = function() {
    var blob = new Blob([VOK_TEKST], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = 'VOK_' + BRAND.platform + '_v1.0.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };
  document.getElementById('vok-ok').onclick = async function() {
    var btn = this; btn.disabled = true; btn.textContent = 'Opslaan...';
    var naam = document.getElementById('vok-naam').value.trim();
    var errEl = document.getElementById('vok-err');
    if (!naam) { errEl.style.display='block'; errEl.textContent='Naam is verplicht.'; btn.disabled=false; btn.textContent='Akkoord & doorgaan'; return; }
    try {
      var r = await fetch(WORKER + '/mna/vok/teken', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ code:code, naam:naam, versie:VOK_VERSIE, email:(document.getElementById('vok-email')?document.getElementById('vok-email').value.trim():'') }) });
      var d = await r.json();
      if (d.ok) { document.body.removeChild(ov); onAkkoord(); }
      else { errEl.style.display='block'; errEl.textContent=d.error||'Fout.'; btn.disabled=false; btn.textContent='Akkoord & doorgaan'; }
    } catch(e) { errEl.style.display='block'; errEl.textContent='Verbindingsfout.'; btn.disabled=false; btn.textContent='Akkoord & doorgaan'; }
  };
}

// Bevinding 12 sep 2026 ("documentgeneratie vindt te laag in het scherm plaats"): scrollIntoView
// alleen was makkelijk te missen op een lange fasepagina. Scrollt nu direct (geen setTimeout-vertraging
// meer nodig — .doc-klaar-gloed, mna.html) en voegt een korte, duidelijke gloed toe rond de container
// zodat onmiskenbaar is wáár het net gegenereerde/opgeslagen resultaat staat.
function bgToonUitvoer(el){
  if(!el)return;
  el.scrollIntoView({behavior:'smooth',block:'nearest'});
  el.classList.remove('doc-klaar-gloed');
  void el.offsetWidth; // forceer reflow zodat de animatie ook bij snel opnieuw genereren herstart
  el.classList.add('doc-klaar-gloed');
}
function toonNieuwTrajectModalTussen(){
  var adj=['Amber','Blauw','Groen','Zilver','Goud','Wit','Robijn','Kobalt','Mist','Storm','Saffier','Koraal'];
  var zn=['Eik','Beuk','Rots','Rivier','Berg','Dal','Ster','Maan','Bron','Haven','Veld','Kust'];
  function nieuweCode(){return adj[Math.floor(Math.random()*adj.length)]+'-'+zn[Math.floor(Math.random()*zn.length)];}
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','nieuwtraject-modal-titel');mo.style.cssText='background:var(--panel,#fff);border:1px solid #c8c5bc;border-radius:10px;padding:1.75rem;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25);max-height:90vh;overflow-y:auto;max-width:500px';
  mo.innerHTML='<div id="nieuwtraject-modal-titel" class="modal-title">&#43; Nieuw traject — privacy-eerste</div>'
    +'<div style="background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1.25rem;font-size:12px;color:var(--teal-dim);line-height:1.7">'
    +'Gebruik een codenaam. Geen persoonsgegevens nodig — de verkoper vult zijn eigen gegevens in na inloggen.'
    +'</div>'
    +'<div style="margin-bottom:.75rem"><label for="nt-naam" style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Codenaam <span style="color:var(--red)">*</span></label>'
    +'<div style="display:flex;gap:6px"><input type="text" id="nt-naam" value="'+nieuweCode()+'" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 12px;font-size:13px;font-family:IBM Plex Mono,monospace;color:var(--sub);outline:none">'
    +'<button type="button" id="nt-shuffle" class="btn-ghost" style="font-size:12px;padding:6px 10px">&#8635;</button></div></div>'
    +'<div style="margin-bottom:.75rem"><label for="nt-type" style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Trajecttype</label>'
    +'<select id="nt-type" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:9px 12px;font-size:13px;font-family:IBM Plex Sans,sans-serif;color:var(--sub)">'
    +'<option value="Verkoop">Verkoop</option><option value="PE-traject">PE-traject</option>'
    +'<option value="Overname">Overname</option><option value="Fusie">Fusie</option><option value="Opvolging">Opvolging</option>'
    +'</select></div>'
    +'<div style="border-top:1px solid var(--border);margin:.75rem 0;padding-top:.75rem;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;color:var(--muted);margin-bottom:.6rem">Optioneel — codes direct versturen</div>'
    +'<div style="margin-bottom:.75rem"><label for="nt-email" style="font-size:11px;color:var(--muted);display:block;margin-bottom:4px">E-mail verkoper</label>'
    +'<input type="email" id="nt-email" placeholder="Wordt alleen gebruikt voor directe verzending" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:8px 12px;font-size:13px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none"></div>'
    +'<div id="nt-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
    +'<div id="nt-res" style="display:none;background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:1.25rem;margin-bottom:.75rem"></div>'
    +'<div style="display:flex;gap:8px;justify-content:flex-end">'
    +'<button class="btn-ghost" id="nt-ann">Annuleren</button>'
    +'<button class="btn" id="nt-ok">Codes aanmaken</button></div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('nt-ann').onclick=function(){document.body.removeChild(ov);};
  document.getElementById('nt-shuffle').onclick=function(){document.getElementById('nt-naam').value=nieuweCode();};
  document.getElementById('nt-ok').onclick=async function(){
    var btn=this;btn.disabled=true;btn.textContent='Aanmaken...';
    var err=document.getElementById('nt-err');err.style.display='none';
    var codenaam=document.getElementById('nt-naam').value.trim();
    if(!codenaam){err.style.display='block';err.textContent='Codenaam is verplicht.';btn.disabled=false;btn.textContent='Codes aanmaken';return;}
    try{
      var r=await fetch(WORKER+'/mna/create',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({kantoor_naam:codenaam,traject_type:document.getElementById('nt-type').value,
          contact_naam:'',contact_email:'',koper_naam:'',koper_email:'',
          begeleider_naam:S.traject&&S.traject.begeleider_naam||'',
          begeleider_email:S.traject&&S.traject.begeleider_email||'',
          tussen_code_vast:S.code})});
      var d=await r.json();
      if(d.ok){
        var res=document.getElementById('nt-res');res.style.display='block';
        res.innerHTML='<div style="font-size:11px;font-weight:600;color:var(--teal);margin-bottom:.6rem">&#10003; Aangemaakt — '+esc(codenaam)+'</div>'
          +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:.6rem">'
          +'<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .875rem">'
          +'<div style="font-size:10px;color:var(--muted);margin-bottom:2px">Verkoperscode</div>'
          +'<div style="font-family:IBM Plex Mono,monospace;font-size:1.1rem;font-weight:600;color:var(--teal)">'+(esc(verkoperInlogcodeVan(d))||'niet beschikbaar')+'</div></div>'
          +'<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .875rem">'
          +'<div style="font-size:10px;color:var(--muted);margin-bottom:2px">Koperscode</div>'
          +'<div style="font-family:IBM Plex Mono,monospace;font-size:1.1rem;font-weight:600;color:var(--gold)">'+d.koper_code+'</div></div>'
          +'</div>'
          +'<div style="font-size:11px;color:var(--muted)">Inloggen op: koersvoormorgen.nl/mna.html &nbsp;|&nbsp; Beheer via je eigen code <strong>'+S.code+'</strong></div>';
        btn.textContent='Klaar';
        toast('Traject aangemaakt: '+codenaam,'ok');
      } else { err.style.display='block';err.textContent=d.error||'Fout';btn.disabled=false;btn.textContent='Codes aanmaken'; }
    }catch(e2){err.style.display='block';err.textContent='Verbindingsfout';btn.disabled=false;btn.textContent='Codes aanmaken';}
  };
}


function toonUitnodigingModalTussen() {
  var t = S.traject || {};
  var ov = document.createElement('div'); ov.className = 'overlay';
  var mo = document.createElement('div'); mo.className = 'modal'; mo.style.maxWidth = '500px';
  mo.innerHTML = '<div style="font-family:Playfair Display,serif;font-size:1.2rem;color:var(--head);font-weight:600;margin-bottom:.4rem">&#9993; Uitnodigingsmail versturen</div>'
    + '<p style="font-size:13px;color:var(--mid);margin-bottom:1.25rem;line-height:1.6">Stuur een professionele mail met platforminfo, toegangscode en stappenplan.</p>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:1.25rem">'
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:.875rem">'
    + '<div style="font-size:11px;font-weight:700;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">Verkoper</div>'
    + '<div style="font-family:IBM Plex Mono,monospace;font-size:.9rem;font-weight:700;color:var(--teal);margin-bottom:.6rem">'+esc(t.id||'')+'</div>'
    + '<input type="email" id="inv-vt-email" value="'+esc(t.contact_email||'')+'" placeholder="E-mail verkoper" style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:7px 10px;font-size:12px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none;margin-bottom:.5rem">'
    + '<button id="inv-vt-btn" class="btn" style="width:100%;font-size:12px;padding:6px;background:var(--teal)">&#9993; Verstuur</button>'
    + '<div id="inv-vt-st" style="font-size:11px;margin-top:.3rem;min-height:14px"></div>'
    + '</div>'
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:.875rem">'
    + '<div style="font-size:11px;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">Koper</div>'
    + '<div style="font-family:IBM Plex Mono,monospace;font-size:.9rem;font-weight:700;color:var(--gold);margin-bottom:.6rem">'+esc(t.koper_code||'—')+'</div>'
    + '<input type="email" id="inv-kt-email" value="'+esc(t.koper_email||'')+'" placeholder="E-mail koper" style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:7px 10px;font-size:12px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none;margin-bottom:.5rem">'
    + '<button id="inv-kt-btn" class="btn" style="width:100%;font-size:12px;padding:6px;background:var(--gold)">&#9993; Verstuur</button>'
    + '<div id="inv-kt-st" style="font-size:11px;margin-top:.3rem;min-height:14px"></div>'
    + '</div>'
    + '</div>'
    + '<div style="display:flex;justify-content:flex-end"><button class="btn-ghost" id="inv-t-sluit">Sluiten</button></div>';
  ov.appendChild(mo); document.body.appendChild(ov);
  ov.addEventListener('click', function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('inv-t-sluit').onclick = function(){document.body.removeChild(ov);};

  async function stuurTussen(type) {
    var emailEl = document.getElementById('inv-'+type+'t-email');
    var stEl = document.getElementById('inv-'+type+'t-st');
    var btnEl = document.getElementById('inv-'+type+'t-btn');
    var email = emailEl.value.trim();
    if (!email) { stEl.innerHTML='<span style="color:var(--red)">E-mail verplicht</span>'; return; }
    btnEl.disabled=true; btnEl.textContent='Versturen...';
    var code = type==='v' ? t.id : t.koper_code;
    try {
      var res = await fetch(WORKER+'/mna/uitnodiging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code },
        body: JSON.stringify({
          code: code, type: type==='v' ? 'verkoper' : 'koper', to: email,
          trajectNaam: t.kantoor_naam||S.code,
          adviseur_naam: t.begeleider_naam||'', adviseur_email: t.begeleider_email||''
        })
      });
      var rd = await res.json();
      if (rd.ok) { stEl.innerHTML=rd.overgeslagen?'<span style="color:var(--muted)">Testadres: niet verstuurd</span>':'<span style="color:var(--teal)">&#10003; Verstuurd</span>'; btnEl.innerHTML='&#10003; Ok'; }
      else { stEl.innerHTML='<span style="color:var(--red)">'+esc(rd.error||'Fout')+'</span>'; btnEl.disabled=false; btnEl.textContent='Opnieuw'; }
    } catch(e) { stEl.innerHTML='<span style="color:var(--red)">Verbindingsfout</span>'; btnEl.disabled=false; }
  }
  document.getElementById('inv-vt-btn').onclick = function(){ stuurTussen('v'); };
  document.getElementById('inv-kt-btn').onclick = function(){ stuurTussen('k'); };
}

// Toegang tot dit traject ALS TUSSENPERSOON/BEGELEIDER doorsturen naar iemand anders — bijv. een
// externe tester die het traject zelf als begeleider moet doorlopen. Bewust los van
// toonUitnodigingModalTussen() hierboven, die verkoper-/koper-toegang verstuurt: de tussen_code geeft
// volledige begeleiderstoegang, dus deze mail moet altijd bewust en handmatig verstuurd worden.
function toonUitnodigingModalTussenpersoon() {
  var t = S.traject || {};
  var mnaUrl = 'https://koersvoormorgen.nl/mna.html';
  var ov = document.createElement('div'); ov.className = 'overlay';
  var mo = document.createElement('div'); mo.className = 'modal'; mo.style.maxWidth = '460px';
  mo.innerHTML = '<div style="font-family:Playfair Display,serif;font-size:1.2rem;color:var(--head);font-weight:600;margin-bottom:.4rem">&#128101; Tussenpersoon-toegang versturen</div>'
    + '<p style="font-size:13px;color:var(--mid);margin-bottom:1rem;line-height:1.6">Stuurt de volledige begeleiderscode van dit traject naar het opgegeven e-mailadres — die persoon kan daarmee alles zien en doen wat u als begeleider kunt. Alleen gebruiken voor iemand die dit traject zelf als begeleider moet testen/doorlopen.</p>'
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r2);padding:.875rem;margin-bottom:1rem">'
    + '<div style="font-size:11px;font-weight:700;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">Tussenpersoon-code</div>'
    + '<div style="font-family:IBM Plex Mono,monospace;font-size:.9rem;font-weight:700;color:var(--teal);margin-bottom:.6rem">'+esc(t.tussen_code||S.code||'')+'</div>'
    + '<input type="email" id="inv-tp-email" placeholder="E-mailadres" style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:7px 10px;font-size:12px;font-family:IBM Plex Sans,sans-serif;color:var(--sub);outline:none;margin-bottom:.5rem">'
    + '<button id="inv-tp-btn" class="btn" style="width:100%;font-size:12px;padding:6px;background:var(--teal)">&#9993; Verstuur</button>'
    + '<div id="inv-tp-st" style="font-size:11px;margin-top:.3rem;min-height:14px"></div>'
    + '</div>'
    + '<div style="display:flex;justify-content:flex-end"><button class="btn-ghost" id="inv-tp-sluit">Sluiten</button></div>';
  ov.appendChild(mo); document.body.appendChild(ov);
  ov.addEventListener('click', function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('inv-tp-sluit').onclick = function(){document.body.removeChild(ov);};

  document.getElementById('inv-tp-btn').onclick = async function(){
    var email = document.getElementById('inv-tp-email').value.trim();
    var stEl = document.getElementById('inv-tp-st');
    var btnEl = this;
    if (!email) { stEl.innerHTML='<span style="color:var(--red)">E-mail verplicht</span>'; return; }
    btnEl.disabled = true; btnEl.textContent = 'Versturen...';
    var tussenCode = t.tussen_code || S.code;
    var html = '<div style="font-family:sans-serif;max-width:560px;margin:0 auto">'
      + '<div style="background:#1a7a5e;color:#fff;padding:1.5rem;border-radius:8px 8px 0 0"><h2 style="margin:0;font-size:1.1rem">Toegang als tussenpersoon — '+esc(t.kantoor_naam||'M&A-traject')+'</h2></div>'
      + '<div style="background:#fff;border:1px solid #ddd;border-top:none;padding:1.5rem;border-radius:0 0 8px 8px">'
      + '<p style="font-size:13px;color:#5a5854;line-height:1.7">U bent uitgenodigd om dit M&A-traject als <strong>tussenpersoon/begeleider</strong> te doorlopen.</p>'
      + '<div style="background:#f0faf6;border:1px solid #0a3d2e;border-radius:8px;padding:1.25rem;margin:1.25rem 0">'
      + '<div style="font-size:11px;font-weight:600;color:#145f48;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">Inloggen</div>'
      + '<div style="font-family:monospace;background:#fff;border:1px solid #ddd;padding:.75rem;border-radius:6px;font-size:13px;margin-bottom:.5rem"><a href="'+mnaUrl+'" style="color:#1a7a5e">'+mnaUrl+'</a></div>'
      + '<div style="font-size:12px;color:#8a8880">Toegangscode: <strong style="font-family:monospace;color:#1a7a5e;font-size:14px">'+esc(tussenCode)+'</strong></div>'
      + '</div>'
      + '<p style="font-size:13px;color:#5a5854;line-height:1.7">Na het inloggen vindt u linksboven de knop <strong>📖 Handleiding</strong> met een volledige uitleg van alle stappen en functies.</p>'
      + '</div></div>';
    try {
      var res = await fetch(WORKER+'/mna/mail-begeleider', { method:'POST', headers:{'Content-Type':'application/json','x-tussen-key':S.code},
        body: JSON.stringify({ to: email, trajectNaam: t.kantoor_naam||S.code, tussenCode: tussenCode, subject: 'Toegang als tussenpersoon — '+(t.kantoor_naam||'M&A-traject'), html: html }) });
      var rd = await res.json();
      if (rd.ok) { stEl.innerHTML=rd.overgeslagen?'<span style="color:var(--muted)">Testadres: niet verstuurd</span>':'<span style="color:var(--teal)">&#10003; Verstuurd</span>'; btnEl.innerHTML='&#10003; Ok'; }
      else { stEl.innerHTML='<span style="color:var(--red)">'+esc(rd.error||'Fout')+'</span>'; btnEl.disabled=false; btnEl.textContent='Verstuur'; }
    } catch(e) { stEl.innerHTML='<span style="color:var(--red)">Verbindingsfout</span>'; btnEl.disabled=false; btnEl.textContent='Verstuur'; }
  };
}

function renderApp(){
  var app=ge('app');
  if(S.screen==='login')app.innerHTML=renderLogin();
  else if(S.screen==='opening')app.innerHTML=renderOpening();
  else if(S.screen==='cover'){app.innerHTML=renderCover();laadPartijDocs();laadPartijGesprekken();laadMeekijkers();}
  else if(S.screen==='main'){app.innerHTML=renderMain();if(isVerkoper()||isKoper())laadPartijDocs();}
  else if(S.screen==='summary')app.innerHTML=renderSummary();
  else if(S.screen==='dataroom')app.innerHTML=renderDataroom();
  // KVM-037: het waarderingsscherm is een intern rekenmodel, alleen voor de adviseur.
  else if(S.screen==='waardering'&&!isTussen()){S.screen='cover';renderApp();return;}
  else if(S.screen==='waardering')app.innerHTML=renderWaardering();
  else if(S.screen==='logboek')renderLogboekScreen(app);
  else if(S.screen==='begeleider')renderBegeleiderDashboard(app);
  else if(S.screen==='handleiding')app.innerHTML=renderHandleiding();
  else if(S.screen==='koopmandaat')renderKoopmandaatScherm(app);
  bindAll();
  if(typeof jrMount==='function')jrMount(); // #97 M&A Journey
  if(typeof mtMount==='function')mtMount(); // UX 05-11-2026: schermnavigatie begeleider (mna/24), direct na de render, zonder flikkering
}

// ============================================================
// KOOPMANDAAT (P1-BUY-1, 25 sep 2026) — koper als opdrachtgever
// ============================================================
// Bewust dun en losstaand van renderMain/renderCover/FASES: een koopmandaat heeft geen dataroom,
// geen chat, geen sectorprofiel — dat ontstaat pas zodra een target promoveert naar een volwaardig
// mna_trajecten-record (dan gebruikt dat traject 100% van de bestaande, hier ongewijzigde machinery).
var KM_STATUS_LABEL={kandidaat:'Kandidaat',in_gesprek:'In gesprek',geparkeerd:'Geparkeerd',afgewezen:'Afgewezen',gepromoveerd:'Gepromoveerd naar traject',nieuw:'Nieuw',benaderd:'Benaderd',voorgesteld:'Voorgesteld aan de koper',interesse:'Interesse van de koper',geen_interesse:'Geen interesse',match:'Match'};
var KM_STATUS_KLEUR={kandidaat:'#8a8880',in_gesprek:'#1a7a5e',geparkeerd:'#b8860b',afgewezen:'#c0392b',gepromoveerd:'#1a7a5e',nieuw:'#8a8880',benaderd:'#3d6b63',voorgesteld:'#3d6b63',interesse:'#1a7a5e',geen_interesse:'#c0392b',match:'#1a7a5e'};

// N-115 (P1B, 3 okt 2026) — introductieovereenkomst met de target, gecontroleerde teaser en
// afzonderlijke identiteitsvrijgave. A/B/C-classificatie (MASTER N-115): de koper ziet vóór vrijgave
// uitsluitend de door de begeleider goedgekeurde teaser (A); naam/sector/trajectreferentie (B) alleen
// als de backend vrijgave_status 'vrijgegeven' meestuurt; notities/contactlog/bron/codes (C) nooit.
// De functies tussen de N115-PURE-markers zijn bewust zuiver (geen DOM/fetch) zodat
// tests/n115-ui.mjs ze los kan uitvoeren.
// N115-PURE-BEGIN
var KM_TEASER_REGIO={noord:'Noord-Nederland',oost:'Oost-Nederland',zuid:'Zuid-Nederland',west:'West-Nederland',midden:'Midden-Nederland',landelijk:'Landelijk'};
var KM_TEASER_OMZET={tot_1m:'omzet tot € 1 mln','1m_2_5m':'omzet € 1 – 2,5 mln','2_5m_5m':'omzet € 2,5 – 5 mln','5m_10m':'omzet € 5 – 10 mln','10m_25m':'omzet € 10 – 25 mln',boven_25m:'omzet boven € 25 mln'};
var KM_TEASER_MW={'1_10':'1 – 10 medewerkers','11_25':'11 – 25 medewerkers','26_50':'26 – 50 medewerkers','51_100':'51 – 100 medewerkers',boven_100:'meer dan 100 medewerkers'};
// Uitsluitend deze bekende staging-worker gaat als ?worker= mee in de targetlink; introductie.html
// accepteert dezelfde whitelist als marilyn.html. Productie (of een onbekende worker) → geen parameter.
var KM_STAGING_WORKER='https://kantoorinzicht-staging.marcel-bisschops.workers.dev';

function kmTeaserRegels(teaser,sectorLabels){
  var t=teaser&&typeof teaser==='object'?teaser:null;
  if(!t)return [];
  var r=[];
  if(KM_TEASER_REGIO[t.regio])r.push(KM_TEASER_REGIO[t.regio]);
  if(typeof t.sector==='string'&&t.sector)r.push((sectorLabels&&sectorLabels[t.sector])||t.sector);
  if(KM_TEASER_OMZET[t.omzetklasse])r.push(KM_TEASER_OMZET[t.omzetklasse]);
  if(KM_TEASER_MW[t.medewerkersklasse])r.push(KM_TEASER_MW[t.medewerkersklasse]);
  return r;
}

// Koperkaart: leest alleen de expliciete koper-allow-list (id/status/vrijgave_status/teaser en, na
// vrijgave, naam/sector/traject_ref). Velden die er ondanks alles in zouden staan, worden genegeerd.
function kmKoperTargetHtml(t,sectorLabels){
  t=t||{};
  var vrij=t.vrijgave_status==='vrijgegeven';
  var naam=vrij&&typeof t.naam==='string'&&t.naam.trim()?t.naam.trim():'';
  var sector=vrij&&typeof t.sector==='string'&&t.sector.trim()?t.sector.trim():'';
  var ref=vrij&&typeof t.traject_ref==='string'&&t.traject_ref?t.traject_ref:'';
  var kleur=KM_STATUS_KLEUR[t.status]||'#8a8880';
  var regels=kmTeaserRegels(t.teaser,sectorLabels);
  var omschrijving=t.teaser&&typeof t.teaser.omschrijving==='string'?t.teaser.omschrijving:'';
  return '<div class="panel km-koper-kaart" style="margin-bottom:.85rem;border-left:3px solid '+kleur+'">'
    +'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap">'
    +'<div><div style="font-weight:600;color:var(--head);font-size:14px">'+(naam?esc(naam):'Anonieme kandidaat')+'</div>'
    +'<div style="font-size:11px;color:var(--muted);margin-top:.2rem">'+(vrij?'Identiteit vrijgegeven door uw begeleider':'Identiteit nog afgeschermd')+(sector?' &middot; '+esc(sector):'')+(ref?' &middot; Trajectreferentie '+esc(ref):'')+'</div></div>'
    +'<span class="tag" style="background:'+kleur+'1a;color:'+kleur+';border-color:'+kleur+'">'+esc(KM_STATUS_LABEL[t.status]||'Onbekend')+'</span>'
    +'</div>'
    +(regels.length||omschrijving
      ?'<div style="margin-top:.6rem;font-size:12px;color:var(--sub)">'+(regels.length?'<div>'+regels.map(esc).join(' &middot; ')+'</div>':'')+(omschrijving?'<div style="margin-top:.3rem;color:var(--mid)">'+esc(omschrijving)+'</div>':'')+'</div>'
      :'<div style="margin-top:.6rem;font-size:12px;color:var(--muted)">Nog geen goedgekeurde anonieme omschrijving.</div>')
    +kmKoperInteresseHtml(t)
    +(kmKoperMagDoorgang(t)
      ?'<div style="margin-top:.6rem"><button class="btn-ghost km-koper-traject-btn" data-id="'+esc(t.id)+'" style="font-size:12px;color:var(--teal);border-color:var(--teal)">Open eigen traject &#8594;</button>'
        +'<div class="km-koper-traject-melding" data-id="'+esc(t.id)+'" role="status" style="display:none;margin-top:.4rem;font-size:12px;color:var(--red)"></div>'
        +'<div style="margin-top:.3rem;font-size:11px;color:var(--muted)">U opent het traject met uw eigen kopertoegang. De NDA en de door uw begeleider vrijgegeven informatiecategorieën gelden daar zoals gebruikelijk.</div></div>'
      :'')
    +'</div>';
}

// Generieke targetflow: de koper geeft alleen zijn EIGEN keuze (interesse/geen interesse) op een aan hem
// voorgestelde anonieme kandidaat. Leest uitsluitend koper_interesse en interesse_mogelijk uit de
// koper-allow-list; een keuze geeft nooit een identiteit vrij en is geen match.
var KM_KOPER_INTERESSE={interesse:'Interesse',geen_interesse:'Geen interesse'};
function kmKoperInteresseHtml(t){
  t=t||{};
  var keuze=Object.prototype.hasOwnProperty.call(KM_KOPER_INTERESSE,t.koper_interesse)?t.koper_interesse:'';
  var mogelijk=t.interesse_mogelijk===true;
  if(!keuze&&!mogelijk)return '';
  var id=esc(t.id);
  var h='<div class="km-koper-interesse" data-id="'+id+'" style="margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--border);font-size:12px;color:var(--sub)">'
    +(keuze?'<div class="km-koper-interesse-keuze" data-id="'+id+'">Uw keuze: <b>'+esc(KM_KOPER_INTERESSE[keuze])+'</b></div>':'');
  if(mogelijk){
    h+='<div style="margin-top:.35rem;display:flex;gap:8px;flex-wrap:wrap">'
      +['interesse','geen_interesse'].map(function(w){
        return '<button class="btn-ghost km-koper-interesse-btn" data-id="'+id+'" data-waarde="'+w+'" aria-pressed="'+(keuze===w?'true':'false')+'" style="font-size:12px;padding:4px 10px">'+(w==='interesse'?'Ik heb interesse':'Geen interesse')+'</button>';
      }).join('')
      +'</div>'
      +'<div class="km-koper-interesse-melding" data-id="'+id+'" role="status" style="display:none;margin-top:.4rem;font-size:12px"></div>'
      +'<div style="margin-top:.3rem;font-size:11px;color:var(--muted)">Uw keuze gaat naar uw begeleider. De identiteit blijft afgeschermd: uw begeleider beslist daarna over een match en geeft de naam pas afzonderlijk vrij nadat de onderneming akkoord heeft gegeven.</div>';
  }
  return h+'</div>';
}

function kmIntroLink(origin,worker,token){
  var u=origin+'/introductie.html?token='+encodeURIComponent(token);
  if(worker===KM_STAGING_WORKER)u+='&worker='+encodeURIComponent(worker);
  return u;
}

// Afgeleide status van de ACTUELE versie: alleen een akkoord met dezelfde versie én inhoud telt.
function kmIntroStatus(ovz,nu){
  ovz=ovz||{};
  var hv=ovz.huidige_versie||null;
  var reacties=Array.isArray(ovz.reacties)?ovz.reacties:[];
  var st={versie:hv?hv.versie:null,akkoord:null,wijzigingen:[],link:'geen',link_verloopt_op:null,
    vrijgegeven:!!(ovz.vrijgave&&ovz.vrijgave.status==='vrijgegeven'),
    beeindigd:!!(ovz.bewaring&&ovz.bewaring.relatie_einde_op),alleen_lezen:!!ovz.alleen_lezen};
  if(!hv)return st;
  reacties.forEach(function(r){
    if(!r||r.versie!==hv.versie||r.inhoud_hash!==hv.inhoud_hash)return;
    if(r.soort==='akkoord'&&!st.akkoord)st.akkoord={naam:r.naam||'',op:r.created_at||null};
    else if(r.soort==='wijzigingsverzoek')st.wijzigingen.push({toelichting:r.toelichting||'',op:r.created_at||null});
  });
  var l=hv.link||{};
  if(l.actief){st.link=Number(l.verloopt_op)>nu?'actief':'verlopen';st.link_verloopt_op=l.verloopt_op||null;}
  else if(l.ingetrokken_op)st.link='ingetrokken';
  return st;
}

// Productbesluit N-115: identiteitsvrijgave uitsluitend door de begeleider (niet door de beheerder),
// alleen op een akkoord op de actuele versie. De backend dwingt dit af; de UI toont de knop niet eens.
function kmMagVrijgeven(rol,ovz,st){
  return rol==='begeleider'&&!!(ovz&&ovz.huidige_versie)&&!!(st&&st.akkoord)&&!st.vrijgegeven&&!st.alleen_lezen&&!st.beeindigd;
}

// bevestiging=true: generieke targetflow (document heet daar BEMIDDELINGS-/INTRODUCTIEBEVESTIGING);
// zonder die vlag exact de bestaande tekst voor de introductieovereenkomst.
function kmIntroMailto(email,contactNaam,link,verlooptOp,begeleiderNaam,bevestiging){
  var tot=verlooptOp?new Date(verlooptOp).toLocaleString('nl-NL',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  var doc=bevestiging?'bemiddelings-/introductiebevestiging':'introductieovereenkomst';
  var body=(contactNaam?'Geachte '+contactNaam+',':'Geachte heer/mevrouw,')+'\n\n'
    +'Via onderstaande persoonlijke link kunt u de '+doc+' lezen en daarna akkoord geven of een wijziging vragen.'+(tot?' De link is geldig tot '+tot+'.':'')+'\n\n'
    +link+'\n\nDeze link is uitsluitend voor u bedoeld; stuur hem niet door.\n\nMet vriendelijke groet,\n'+(begeleiderNaam||'');
  return 'mailto:'+encodeURIComponent(email||'').replace(/%40/g,'@')+'?subject='+encodeURIComponent((bevestiging?'Bemiddelings-/introductiebevestiging':'Introductieovereenkomst')+' — uw beoordeling')+'&body='+encodeURIComponent(body);
}

// P1C (N-95, 3 okt 2026) — promotie en eigen doorgang. Promoveren gebeurt niet meer hier (alleen de
// mandaatcode bewijst niet wie promoveert), maar in adv.html na de bestaande adviseurslogin: dit scherm
// opent daar alleen een context (mandaatcode + target-id, of een bestaand traject-id). adv.html haalt
// die direct uit de adresbalk. Nooit een sessietoken of wachtwoord in de URL.
// P1C-PURE-BEGIN
function kmAdvContextUrl(worker,ctx){
  var q=[];
  if(ctx&&ctx.promotie&&ctx.target)q.push('promotie='+encodeURIComponent(ctx.promotie),'target='+encodeURIComponent(ctx.target));
  else if(ctx&&ctx.traject)q.push('traject='+encodeURIComponent(ctx.traject));
  else return '';
  if(worker===KM_STAGING_WORKER)q.push('worker='+encodeURIComponent(worker));
  return 'adv.html?'+q.join('&');
}
// Koperdoorgang alleen bij een vrijgegeven én gepromoveerde target met trajectreferentie; de backend
// beslist daarna opnieuw (geldige actuele vrijgave, zelfde mandaat).
function kmKoperMagDoorgang(t){
  return !!t&&t.vrijgave_status==='vrijgegeven'&&t.status==='gepromoveerd'&&typeof t.traject_ref==='string'&&!!t.traject_ref;
}
// Uitsluitend de eigen koperrol met een geldige code; anders geen doorgang (geen terugval op een id).
function kmKoperVervolgUrl(d,worker){
  if(!d||d.ok!==true||!d.vervolg||d.vervolg.rol!=='koper')return '';
  var c=d.vervolg.login_code;
  if(typeof c!=='string'||!/^[A-Za-z0-9]{4,20}$/.test(c))return '';
  return 'mna.html?code='+encodeURIComponent(c)+(worker===KM_STAGING_WORKER?'&worker='+encodeURIComponent(worker):'');
}
// P1C-PURE-END
// N115-PURE-END

function kmSectorLabels(){
  var m={};
  try{Object.keys(SECTOR_PROFIELEN).forEach(function(k){m[k]=SECTOR_PROFIELEN[k].label||k;});}catch(e){}
  return m;
}

// Haalt mandaat en targets opnieuw op zonder te renderen (bijv. terwijl een venster open staat).
async function kmHerlaadTargets(){
  try{
    var resp=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+S.code,{method:'GET',headers:{'x-tussen-key':S.code},cache:'no-store'},15000);
    var d=await resp.json();
    if(d&&d.ok){S.kmMandaat=d.mandaat;S.kmTargets=d.targets||[];return true;}
  }catch(e){}
  return false;
}

async function kmRefresh(){
  await kmHerlaadTargets();
  renderApp();
}

function renderKoopmandaatScherm(app){
  var rol=S.kmRol;
  var m=S.kmMandaat||{};
  var targets=S.kmTargets||[];
  var magBewerken=(rol==='begeleider'||rol==='admin');
  var omzetRange=(m.omzet_min||m.omzet_max)?('&euro;'+(m.omzet_min?Number(m.omzet_min).toLocaleString('nl-NL'):'?')+' &ndash; &euro;'+(m.omzet_max?Number(m.omzet_max).toLocaleString('nl-NL'):'?')):'';

  var html='<div class="wrap anim" style="padding-top:2rem">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+'</div>'
    +'<button class="btn-ghost" id="km-uitloggen" style="font-size:12px">Uitloggen</button></div>'
    +'<div class="panel" style="margin-bottom:1.5rem">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600">'+esc(m.koper_naam||'Koopmandaat')+'</div>'
    +'<div style="font-size:12px;color:var(--muted);margin-top:.3rem">Koopmandaat (buy-side) &middot; '+(rol==='koper'?'u bent de koper (opdrachtgever)':'u begeleidt dit koopmandaat')+'</div>'
    +(magBewerken&&(m.koper_contact_naam||m.koper_contact_email)?'<div style="margin-top:.75rem;font-size:12px;color:var(--sub)"><b>Contact koper:</b> '+esc(m.koper_contact_naam||'')+(m.koper_contact_email?' &middot; '+esc(m.koper_contact_email):'')+'</div>':'')
    +'<div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border);font-size:12px;color:var(--sub)"><b>Zoekprofiel:</b> '+esc(m.zoekt_sectoren||'Nog niet ingevuld')+(m.zoekt_regio?' &middot; '+esc(m.zoekt_regio):'')+(omzetRange?' &middot; '+omzetRange:'')+'</div>'
    +'</div>'
    +'<div id="jr-koopmandaat" class="jr-plek" style="margin-bottom:1.5rem"></div>';

  // Targetflow: de begeleider ziet actieve en gearchiveerde targets gescheiden (archiveren is zacht; er
  // wordt niets verwijderd). De koper krijgt gearchiveerde targets van de backend niet eens mee.
  var actief=magBewerken?targets.filter(function(t){return !(t&&t.archief);}):targets;
  var gearchiveerd=magBewerken?targets.filter(function(t){return !!(t&&t.archief);}):[];
  html+='<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:8px">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600">Potentiële targets ('+actief.length+')</div>'
    +(magBewerken?'<button class="btn" id="km-nieuw-target-btn" style="font-size:12px;padding:7px 14px">+ Target toevoegen</button>':'')
    +'</div>';

  if(!targets.length){
    html+='<div class="empty">Nog geen targets toegevoegd.'+(magBewerken?' Voeg een kandidaat-onderneming toe om te starten — zonder dat er al een verkoper bij betrokken hoeft te zijn.':'')+'</div>';
  }else if(!magBewerken){
    // N-115: koperweergave — anoniem tot expliciete vrijgave door de begeleider.
    var sectorLabels=kmSectorLabels();
    html+='<div style="font-size:12px;color:var(--muted);margin-bottom:.85rem;line-height:1.6">Kandidaten blijven anoniem totdat de onderneming akkoord heeft gegeven en uw begeleider de identiteit uitdrukkelijk aan u vrijgeeft. Bij een aan u voorgestelde kandidaat kunt u aangeven of u interesse heeft.</div>'
      +targets.map(function(t){return kmKoperTargetHtml(t,sectorLabels);}).join('');
  }else{
    html+='<div style="font-size:11px;color:var(--muted);margin-bottom:.85rem;line-height:1.6">Elke target volgt zijn eigen stappen; een actie op de ene target verandert niets aan de andere. De koper ziet per target alleen de status en de door u goedgekeurde anonieme teaser, en pas na uw afzonderlijke vrijgave naam en sector.</div>';
    if(!actief.length)html+='<div class="empty">Geen actieve targets. Gearchiveerde targets staan hieronder.</div>';
    html+=actief.map(function(t){return kmTfBegeleiderKaart(t);}).join('');
    if(gearchiveerd.length){
      html+='<details id="km-archief" style="margin-top:1rem"><summary style="cursor:pointer;font-size:12px;color:var(--sub)">Gearchiveerde targets ('+gearchiveerd.length+')</summary>'
        +'<div style="font-size:11px;color:var(--muted);margin:.5rem 0 .85rem;line-height:1.6">Gearchiveerd is niet verwijderd. Overeenkomstversies, akkoorden, vrijgave, teaser, contactlog en historie blijven bewaard volgens het bestaande bewaarbeleid. Met "Herstellen" (met reden) gaat u verder waar u was.</div>'
        +gearchiveerd.map(function(t){return kmTfBegeleiderKaart(t);}).join('')
        +'</details>';
    }
  }
  html+='</div></div>';
  app.innerHTML=html;
  bindKoopmandaatScherm(magBewerken);
}

// ── Generieke koopmandaat-targetflow (GO 4 okt 2026) ──
// Backendcontract: docs/koopmandaat-targetflow.md in de privé backendrepo (worker/37-koopmandaat.js).
// Opt-in per target: nieuwe targets krijgen targetflow 'generiek'; bestaande (legacy) targets houden hun
// gedrag tot een expliciete, herkenbare overgang (actie targetflow_generiek). Alles in dit blok is
// uitsluitend voor begeleider/beheerder; de koper ziet alleen kmKoperTargetHtml (allow-list).
// Tussen de TARGETFLOW-PURE-markers staat geen DOM-/fetch-code (wel S/WORKER/esc), zodat
// tests/koopmandaat-targetflow-ui.mjs en tests/p228-labels.mjs dit los kunnen uitvoeren.
// TARGETFLOW-PURE-BEGIN
var KM_TF_STATUS_LEGACY=['kandidaat','in_gesprek','geparkeerd','afgewezen'];
var KM_TF_STATUS_GENERIEK=['nieuw','benaderd','in_gesprek','geparkeerd','afgewezen'];
var KM_TF_START_STATUS=['nieuw','benaderd','in_gesprek'];
var KM_TF_EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Zelfde veldnamen, maxima en vormregels als TARGET_VELDEN in de backend (contact_* = intro_contact_*).
var KM_TF_VELDEN=[
  {k:'naam',label:'Bedrijfsnaam',max:200,verplicht:true,groep:'onderneming'},
  {k:'anonieme_naam',label:'Interne anonieme naam (alleen intern)',max:100,groep:'onderneming',hint:'Uw eigen werknaam voor deze target. Nooit zichtbaar voor de koper en nooit automatisch gedeeld; de koper ziet uitsluitend de door u goedgekeurde teaser.'},
  {k:'sector',label:'Sector',max:60,groep:'onderneming',placeholder:'bijv. accountancy'},
  {k:'bron',label:'Bron',max:500,groep:'onderneming',placeholder:'bijv. eigen netwerk, sourcing, referral'},
  {k:'kvk_nummer',label:'KvK-nummer',max:8,groep:'onderneming',placeholder:'8 cijfers'},
  {k:'rechtsvorm',label:'Rechtsvorm',max:60,groep:'onderneming',placeholder:'bijv. B.V.'},
  {k:'bedrijfsadres',label:'Bedrijfsadres',max:300,groep:'onderneming'},
  {k:'contact_naam',label:'Naam contactpersoon',max:200,groep:'contact'},
  {k:'contact_email',label:'E-mailadres contactpersoon',max:200,groep:'contact',type:'email'},
  {k:'contact_telefoon',label:'Telefoonnummer contactpersoon',max:30,groep:'contact',type:'tel',hint:'Alleen samen met een contactnaam of e-mailadres (zelfde bewaartermijn).'},
  {k:'eerste_benadering_op',label:'Datum eerste benadering',max:10,groep:'benadering',type:'date'},
  {k:'eerste_benadering_kanaal',label:'Kanaal eerste benadering',max:100,groep:'benadering',placeholder:'bijv. telefoon, e-mail, netwerkevent'},
  // KVM-044: longlist/shortlist-laag (alleen intern; nooit zichtbaar voor de koper). Zelfde veldnamen en maxima als de backend.
  {k:'lijst',label:'Lijst',max:20,groep:'kandidatenlijst',opties:[['','Nog niet ingedeeld'],['longlist','Longlist'],['shortlist','Shortlist']]},
  {k:'beoordeling',label:'Beoordeling',max:1000,groep:'kandidatenlijst',meerregelig:true,placeholder:'Waarom past deze kandidaat bij het zoekprofiel?'},
  {k:'selectie_reden',label:'Reden voor selectie of afwijzing',max:1000,groep:'kandidatenlijst',meerregelig:true,hint:'Verplicht zodra de kandidaat op de shortlist staat.'},
  {k:'verantwoordelijke',label:'Verantwoordelijke',max:100,groep:'kandidatenlijst'},
  {k:'volgende_actie',label:'Eerstvolgende actie',max:300,groep:'kandidatenlijst'},
  {k:'volgende_actie_op',label:'Datum eerstvolgende actie',max:10,groep:'kandidatenlijst',type:'date'}
];
var KM_TF_VELD_LABEL={naam:'bedrijfsnaam',anonieme_naam:'interne anonieme naam',sector:'sector',bron:'bron',kvk_nummer:'KvK-nummer',rechtsvorm:'rechtsvorm',bedrijfsadres:'bedrijfsadres',contact_naam:'contactnaam',contact_email:'e-mailadres contactpersoon',contact_telefoon:'telefoonnummer',eerste_benadering_op:'datum eerste benadering',eerste_benadering_kanaal:'kanaal eerste benadering',notities:'notitie',lijst:'lijst',beoordeling:'beoordeling',selectie_reden:'reden voor selectie',verantwoordelijke:'verantwoordelijke',volgende_actie:'eerstvolgende actie',volgende_actie_op:'datum eerstvolgende actie'};
var KM_TF_HIST_LABEL={aangemaakt:'Target aangemaakt',gewijzigd:'Gegevens gewijzigd',status:'Status gewijzigd',gearchiveerd:'Gearchiveerd',hersteld:'Hersteld uit het archief',targetflow_generiek:'Overgezet naar de generieke targetflow',voorgesteld:'Voorgesteld aan de koper (anonieme teaser)',interesse:'Interessekeuze van de koper vastgelegd',match:'Match vastgelegd',match_ingetrokken:'Match ingetrokken',gepromoveerd:'Gepromoveerd naar traject'};
// Vaste tekst van het contactmoment waarmee de begeleider vastlegt dat hij de link zelf heeft verstuurd.
var KM_TF_VERZEND_TOELICHTING=' — door de begeleider zelf verstuurd vanuit het eigen mailprogramma en hier vastgelegd; het platform heeft geen bezorgbevestiging.';

function kmTfIsGeneriek(t){return !!t&&t.targetflow==='generiek';}
function kmTfDocNaam(t){return kmTfIsGeneriek(t)?'Introductiebevestiging':'Introductieovereenkomst';}
function kmTfStatusOpties(t){return (kmTfIsGeneriek(t)?KM_TF_STATUS_GENERIEK:KM_TF_STATUS_LEGACY).slice();}

function kmTfDatum(w,metTijd){
  if(!w)return '';
  var d;
  if(typeof w==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(w)){var p=w.split('-');d=new Date(Number(p[0]),Number(p[1])-1,Number(p[2]));metTijd=false;}
  else d=new Date(Number(w));
  if(isNaN(d.getTime()))return '';
  var o={day:'numeric',month:'short',year:'numeric'};
  if(metTijd){o.hour='2-digit';o.minute='2-digit';}
  return d.toLocaleString('nl-NL',o);
}

// "Link aangemaakt" (link_uitgegeven_op) bewijst alleen dat er een link bestaat. "Verzonden" geldt
// uitsluitend als de begeleider dat zelf als contactmoment voor DEZE versie heeft vastgelegd, na het
// aanmaken van de link. Het platform claimt nooit mailbezorging.
function kmTfVerzendTekst(t,versie){return kmTfDocNaam(t)+' verzonden (versie '+versie+')';}
function kmTfVerzendingVastgelegd(t){
  t=t||{};
  var is=t.introductie_stand||{};
  if(is.versie==null||!is.link_uitgegeven_op)return null;
  var prefixen=['Introductiebevestiging verzonden (versie '+is.versie+')','Introductieovereenkomst verzonden (versie '+is.versie+')'];
  var log=Array.isArray(t.contactlog)?t.contactlog:[];
  var gevonden=null;
  log.forEach(function(c){
    if(!c||typeof c.tekst!=='string'||!(Number(c.datum)>=Number(is.link_uitgegeven_op)))return;
    if(prefixen.some(function(p){return c.tekst.indexOf(p)===0;}))gevonden=c;
  });
  return gevonden;
}

function kmTfVoortgang(t){
  t=t||{};
  var gen=kmTfIsGeneriek(t);
  var is=t.introductie_stand||{};
  var eb=t.eerste_benadering||{};
  var ki=t.koper_interesse||null;
  var verz=kmTfVerzendingVastgelegd(t);
  var doc=kmTfDocNaam(t);
  var s=[
    {sleutel:'benaderd',label:'Eerste benadering',klaar:!!eb.op,detail:eb.op?kmTfDatum(eb.op)+(eb.kanaal?', '+eb.kanaal:''):''},
    {sleutel:'versie',label:doc+' vastgesteld',klaar:is.versie!=null,detail:is.versie!=null?'versie '+is.versie:''},
    {sleutel:'link',label:'Link aangemaakt',klaar:!!is.link_uitgegeven_op,detail:is.link_uitgegeven_op?kmTfDatum(is.link_uitgegeven_op,true):''},
    {sleutel:'verzonden',label:doc+' verzonden',klaar:!!verz,detail:verz?'door u vastgelegd op '+kmTfDatum(verz.datum,true):''},
    {sleutel:'akkoord',label:'Akkoord van de onderneming',klaar:!!is.akkoord_op,detail:is.akkoord_op?kmTfDatum(is.akkoord_op,true):''},
    {sleutel:'teaser',label:'Anonieme teaser goedgekeurd',klaar:!!(is.teaser_beschikbaar||t.teaser),detail:''}
  ];
  if(gen){
    s.push({sleutel:'voorgesteld',label:'Voorgesteld aan de koper',klaar:!!t.voorgesteld_op,detail:t.voorgesteld_op?kmTfDatum(t.voorgesteld_op,true):''});
    s.push({sleutel:'interesse',label:'Interesse van de koper',klaar:!!(ki&&ki.waarde==='interesse'),
      detail:ki?(ki.waarde==='interesse'?'interesse':'geen interesse')+(ki.bron==='koper'?', door de koper zelf':ki.bron==='begeleider'?', door u vastgelegd':'')+(ki.op?', '+kmTfDatum(ki.op,true):''):''});
    s.push({sleutel:'match',label:'Match vastgelegd',klaar:!!t.match,detail:t.match&&t.match.op?kmTfDatum(t.match.op,true):''});
  }
  s.push({sleutel:'vrijgave',label:'Identiteit vrijgegeven aan de koper',klaar:!!(is.vrijgegeven||t.vrijgave_status==='vrijgegeven'),detail:''});
  s.push({sleutel:'gepromoveerd',label:'Gepromoveerd naar traject',klaar:t.status==='gepromoveerd',detail:''});
  return s;
}

function kmTfVolgendeStap(t){
  t=t||{};
  if(t.status==='gepromoveerd')return 'Gepromoveerd: u werkt verder in het traject.';
  if(t.archief)return 'Gearchiveerd. Herstel de target (met reden) om verder te gaan.';
  if(!kmTfIsGeneriek(t))return '';
  var is=t.introductie_stand||{};
  var ki=t.koper_interesse||null;
  var vrij=!!(is.vrijgegeven||t.vrijgave_status==='vrijgegeven');
  if(is.versie==null)return 'Volgende stap: genereer het concept van de bemiddelings-/introductiebevestiging, pas het aan en stel het vast.';
  if(!is.link_uitgegeven_op)return 'Volgende stap: maak een persoonlijke link aan en verstuur die vanuit uw eigen mailprogramma.';
  if(!is.akkoord_op&&!kmTfVerzendingVastgelegd(t))return 'Volgende stap: verstuur de link vanuit uw eigen mailprogramma en leg de verzending vast.';
  if(!(is.teaser_beschikbaar||t.teaser))return 'Volgende stap: keur een anonieme teaser goed.';
  if(t.match){
    if(!is.akkoord_op)return 'Wacht op akkoord van de onderneming op de actuele versie; daarna kunt u de identiteit afzonderlijk vrijgeven.';
    if(!vrij)return 'Volgende stap: geef de identiteit afzonderlijk vrij aan de koper.';
    return 'Klaar voor promotie naar een volwaardig traject.';
  }
  if(t.status==='interesse'&&ki&&ki.waarde==='interesse')return 'De koper heeft interesse. Volgende stap: leg de match expliciet vast.';
  if(t.status==='geen_interesse')return 'De koper heeft geen interesse. U kunt de target archiveren of opnieuw voorstellen.';
  if(t.status==='voorgesteld')return 'Wacht op de interessekeuze van de koper (of leg die zelf vast als de koper die aan u doorgaf).';
  return 'Volgende stap: stel de target voor aan de koper (de koper ziet alleen de anonieme teaser).';
}

// '' = promotieknop tonen. Legacy: ongewijzigd (alleen gearchiveerd blokkeert, zoals de backend).
function kmTfPromotieBlokkade(t){
  t=t||{};
  if(t.archief)return 'Gearchiveerd: herstel de target eerst; promoveren kan niet.';
  if(!kmTfIsGeneriek(t))return '';
  var pv=t.promotie_voorwaarden||{};
  if(pv.gereed===true)return '';
  var mis=[];
  if(pv.match!==true)mis.push('een vastgelegde match met de koper');
  if(pv.vrijgave!==true)mis.push('de afzonderlijke identiteitsvrijgave');
  return mis.length?'Promoveren kan pas na '+mis.join(' en ')+'.':'Promoveren is nu niet mogelijk.';
}

function kmTfActorTekst(a){
  a=String(a||'');
  if(a==='koper')return 'de koper';
  if(a==='admin')return 'de beheerder';
  if(a.indexOf('begeleider')===0)return 'de begeleider';
  return a?'onbekend':'';
}
function kmTfHistorieTekst(h){
  h=h||{};
  var d=h.details&&typeof h.details==='object'?h.details:{};
  var delen=[KM_TF_HIST_LABEL[h.soort]||String(h.soort||'onbekend')];
  if(h.soort==='aangemaakt'){
    if(d.targetflow)delen.push(d.targetflow==='generiek'?'generieke targetflow':'bestaande flow');
    if(d.status)delen.push('startstatus '+(KM_STATUS_LABEL[d.status]||d.status));
  }else if(d.naar)delen.push((KM_STATUS_LABEL[d.van]||d.van||'?')+' → '+(KM_STATUS_LABEL[d.naar]||d.naar));
  if(d.waarde)delen.push((d.waarde==='interesse'?'interesse':'geen interesse')+(d.bron==='koper'?' (door de koper zelf)':d.bron==='begeleider'?' (door de begeleider vastgelegd)':''));
  if(Array.isArray(d.velden)&&d.velden.length)delen.push('velden: '+d.velden.map(function(v){return KM_TF_VELD_LABEL[v]||v;}).join(', '));
  if(typeof d.reden==='string'&&d.reden)delen.push('reden: '+d.reden);
  if(typeof d.traject_ref==='string'&&d.traject_ref)delen.push('trajectreferentie '+d.traject_ref);
  var actor=kmTfActorTekst(h.actor);
  return kmTfDatum(h.op,true)+' · '+delen.join(' · ')+(actor?' · door '+actor:'');
}

// Formulierwaarden uit de begeleider-DTO (contactnaam/-e-mail = de N-115-contactbron).
function kmTfHuidig(t){
  t=t||{};
  var c=t.contact||{},eb=t.eerste_benadering||{},kl=t.kandidatenlijst||{};
  var w={naam:t.naam,anonieme_naam:t.anonieme_naam,sector:t.sector,bron:t.bron,kvk_nummer:t.kvk_nummer,rechtsvorm:t.rechtsvorm,bedrijfsadres:t.bedrijfsadres,
    contact_naam:c.naam,contact_email:c.email,contact_telefoon:c.telefoon,eerste_benadering_op:eb.op,eerste_benadering_kanaal:eb.kanaal,
    lijst:kl.lijst,beoordeling:kl.beoordeling,selectie_reden:kl.selectie_reden,verantwoordelijke:kl.verantwoordelijke,volgende_actie:kl.volgende_actie,volgende_actie_op:kl.volgende_actie_op};
  Object.keys(w).forEach(function(k){w[k]=typeof w[k]==='string'?w[k].trim():'';});
  return w;
}
function kmTfDatumOngeldig(d){var x=new Date(d+'T00:00:00Z');return isNaN(x.getTime())||x.toISOString().slice(0,10)!==d;}
function kmTfValideer(w){
  w=w||{};
  for(var i=0;i<KM_TF_VELDEN.length;i++){
    var v=KM_TF_VELDEN[i],x=String(w[v.k]||'');
    if(v.verplicht&&!x)return v.label+' is verplicht.';
    if(x.length>v.max)return v.label+' is te lang (max. '+v.max+' tekens).';
  }
  if(w.kvk_nummer&&!/^\d{8}$/.test(w.kvk_nummer))return 'KvK-nummer moet uit 8 cijfers bestaan.';
  if(w.contact_email&&!KM_TF_EMAIL.test(w.contact_email))return 'Ongeldig e-mailadres.';
  if(w.contact_telefoon&&!/^\+?[0-9() -]{6,30}$/.test(w.contact_telefoon))return 'Ongeldig telefoonnummer.';
  if(w.contact_telefoon&&!w.contact_naam&&!w.contact_email)return 'Een telefoonnummer wordt alleen vastgelegd bij een contactnaam of e-mailadres.';
  if(w.eerste_benadering_op&&!/^\d{4}-\d{2}-\d{2}$/.test(w.eerste_benadering_op))return 'Datum eerste benadering moet een geldige datum zijn.';
  if(w.lijst&&w.lijst!=='longlist'&&w.lijst!=='shortlist')return 'Kies longlist of shortlist.';
  if(w.volgende_actie_op&&(!/^\d{4}-\d{2}-\d{2}$/.test(w.volgende_actie_op)||kmTfDatumOngeldig(w.volgende_actie_op)))return 'Datum eerstvolgende actie moet een geldige datum zijn.';
  if(w.lijst==='shortlist'&&!w.selectie_reden)return 'Leg eerst de reden voor selectie vast voordat je een kandidaat op de shortlist zet.';
  return '';
}
// Nieuwe target: altijd de generieke targetflow; alleen ingevulde velden.
function kmTfAanmaakBody(w,status,notitie){
  var b={targetflow:'generiek',naam:String(w.naam||'').trim(),status:KM_TF_START_STATUS.indexOf(status)>=0?status:'nieuw'};
  KM_TF_VELDEN.forEach(function(v){var x=String(w[v.k]||'').trim();if(v.k!=='naam'&&x)b[v.k]=x;});
  if(notitie)b.notities=String(notitie);
  return b;
}
// Bewerken: uitsluitend gewijzigde velden (leeg = wissen); null als er niets is gewijzigd.
function kmTfBewerkBody(huidig,w){
  var b={actie:'bewerken'},n=0;
  KM_TF_VELDEN.forEach(function(v){
    var oud=String((huidig&&huidig[v.k])||'').trim(),nieuw=String((w&&w[v.k])||'').trim();
    if(oud!==nieuw){b[v.k]=nieuw;n++;}
  });
  return n?b:null;
}
function kmTfFoutTekst(r){
  r=r||{};
  if(!r.status)return 'Geen verbinding — niet bevestigd dat er iets is vastgelegd. Ververs het scherm en controleer de status.';
  var j=r.json||{};
  if(typeof j.error==='string'&&j.error)return j.error;
  return 'De actie is niet uitgevoerd (status '+r.status+').';
}

function kmTfGegevensHtml(t){
  var c=t.contact||{},eb=t.eerste_benadering||{};
  var r=[];
  if(c.naam||c.email||c.telefoon)r.push('<b>Contact:</b> '+[c.naam,c.email,c.telefoon].filter(Boolean).map(esc).join(' &middot; '));
  if(t.kvk_nummer)r.push('<b>KvK:</b> '+esc(t.kvk_nummer));
  if(t.rechtsvorm)r.push('<b>Rechtsvorm:</b> '+esc(t.rechtsvorm));
  if(t.bedrijfsadres)r.push('<b>Adres:</b> '+esc(t.bedrijfsadres));
  if(eb.op||eb.kanaal)r.push('<b>Eerste benadering:</b> '+esc([kmTfDatum(eb.op),eb.kanaal].filter(Boolean).join(', ')));
  var kl=t.kandidatenlijst||{};
  if(kl.lijst)r.push('<b>Lijst:</b> '+esc(({longlist:'Longlist',shortlist:'Shortlist'})[kl.lijst]||kl.lijst));
  if(kl.beoordeling)r.push('<b>Beoordeling:</b> '+esc(kl.beoordeling));
  if(kl.selectie_reden)r.push('<b>Reden:</b> '+esc(kl.selectie_reden));
  if(kl.verantwoordelijke)r.push('<b>Verantwoordelijke:</b> '+esc(kl.verantwoordelijke));
  if(kl.volgende_actie||kl.volgende_actie_op)r.push('<b>Eerstvolgende actie:</b> '+esc([kl.volgende_actie,kmTfDatum(kl.volgende_actie_op)].filter(Boolean).join(', ')));
  if(!r.length)return kmTfIsGeneriek(t)?'<div class="km-tf-gegevens" style="margin-top:.5rem;font-size:11px;color:var(--muted)">Nog geen contactpersoon of bedrijfsgegevens vastgelegd.</div>':'';
  return '<div class="km-tf-gegevens" style="margin-top:.5rem;font-size:11px;color:var(--sub);line-height:1.7">'+r.join('<br>')+'</div>';
}

function kmTfVoortgangHtml(t){
  var volgende=kmTfVolgendeStap(t);
  return '<div style="margin-top:.6rem;padding:.5rem .65rem;background:var(--card);border-radius:6px">'
    +'<div style="font-size:10.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)">Voortgang</div>'
    +'<ul class="km-tf-voortgang" data-id="'+esc(t.id)+'" style="list-style:none;padding:0;margin:.3rem 0 0;display:flex;flex-wrap:wrap;gap:3px 14px">'
    +kmTfVoortgang(t).map(function(s){
      return '<li class="km-tf-stap" data-stap="'+s.sleutel+'" data-klaar="'+(s.klaar?'1':'0')+'" style="font-size:11px;color:'+(s.klaar?'var(--teal)':'var(--muted)')+'">'+(s.klaar?'&#10003; ':'&#9675; ')+esc(s.label)+(s.detail?' <span style="color:var(--muted)">('+esc(s.detail)+')</span>':'')+'</li>';
    }).join('')
    +'</ul>'
    +(volgende?'<div class="km-tf-volgende" style="margin-top:.35rem;font-size:11.5px;color:var(--sub)">'+esc(volgende)+'</div>':'')
    +'</div>';
}

function kmTfKnop(t,actie,tekst,extra){
  extra=extra||{};
  return '<button class="btn-ghost km-tf-actie" data-id="'+esc(t.id)+'" data-actie="'+actie+'"'+(extra.waarde?' data-waarde="'+extra.waarde+'"':'')+(extra.disabled?' disabled':'')
    +' style="font-size:11px;padding:4px 10px'+(extra.rood?';color:var(--red);border-color:var(--red)':'')+'">'+tekst+'</button>';
}
function kmTfActiesHtml(t){
  var gen=kmTfIsGeneriek(t),k=[],hint='';
  if(t.status==='gepromoveerd')return '<div style="margin-top:.5rem;display:flex;gap:6px;flex-wrap:wrap">'+kmTfKnop(t,'historie','Historie')+'</div>';
  if(t.archief){
    k.push(kmTfKnop(t,'herstellen','Herstellen'));
  }else{
    k.push(kmTfKnop(t,'bewerk_formulier','Gegevens bewerken'));
    if(!gen)k.push(kmTfKnop(t,'targetflow_generiek','Overzetten naar de generieke targetflow'));
    else if(!t.match){
      if(['voorgesteld','interesse'].indexOf(t.status)<0){
        var teaser=!!((t.introductie_stand&&t.introductie_stand.teaser_beschikbaar)||t.teaser);
        k.push(kmTfKnop(t,'voorstellen',t.status==='geen_interesse'?'Opnieuw voorstellen aan de koper':'Voorstellen aan de koper',{disabled:!teaser}));
        if(!teaser)hint='Voorstellen kan pas na goedkeuring van een anonieme teaser.';
      }
      if(['voorgesteld','interesse','geen_interesse'].indexOf(t.status)>=0){
        k.push(kmTfKnop(t,'interesse_registreren','Interesse koper vastleggen',{waarde:'interesse'}));
        k.push(kmTfKnop(t,'interesse_registreren','Geen interesse vastleggen',{waarde:'geen_interesse'}));
      }
      if(t.status==='interesse'&&t.koper_interesse&&t.koper_interesse.waarde==='interesse')k.push(kmTfKnop(t,'match','Match vastleggen'));
    }else k.push(kmTfKnop(t,'match_intrekken','Match intrekken',{rood:true}));
    k.push(kmTfKnop(t,'archiveren','Archiveren',{rood:true}));
  }
  k.push(kmTfKnop(t,'historie','Historie'));
  return '<div style="margin-top:.5rem;display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+k.join('')+(hint?'<span class="km-tf-hint" style="font-size:11px;color:var(--muted)">'+esc(hint)+'</span>':'')+'</div>';
}

function kmTfBegeleiderKaart(t){
  t=t||{};
  var id=esc(t.id);
  var gen=kmTfIsGeneriek(t);
  var isGeprom=t.status==='gepromoveerd';
  var arch=!!t.archief;
  var m=S.kmMandaat||{};
  var kleur=KM_STATUS_KLEUR[t.status]||'#8a8880';
  var opties=kmTfStatusOpties(t);
  var blokkade=isGeprom?'':kmTfPromotieBlokkade(t);
  var invoer='font-size:12px;padding:.5rem;border:1px solid var(--border2);border-radius:6px;background:var(--card);color:var(--sub);font-family:inherit';
  var kaart='<div class="panel km-target-kaart" data-id="'+id+'" data-targetflow="'+(gen?'generiek':'legacy')+'" style="margin-bottom:.85rem;border-left:3px solid '+kleur+'">'
    +'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap">'
    +'<div><div style="font-weight:600;color:var(--head);font-size:14px">'+esc(t.naam)+'</div>'
    +(t.anonieme_naam?'<div class="km-tf-anoniem" style="font-size:11px;color:var(--gold-dark);margin-top:.15rem">Interne anonieme naam: '+esc(t.anonieme_naam)+' <span style="color:var(--muted)">(alleen intern, nooit automatisch naar de koper)</span></div>':'')
    +'<div style="font-size:11px;color:var(--muted);margin-top:.2rem">'+esc(t.sector||'Sector onbekend')+(t.bron?' &middot; '+esc(t.bron):'')+' &middot; '+(gen?'generieke targetflow':'bestaande flow')+'</div></div>'
    +'<span class="tag" style="background:'+kleur+'1a;color:'+kleur+';border-color:'+kleur+'">'+esc(KM_STATUS_LABEL[t.status]||t.status)+'</span>'
    +'</div>';
  if(arch)kaart+='<div class="km-tf-archief" style="margin-top:.6rem;padding:.5rem .7rem;border:1px solid var(--border2);border-radius:6px;font-size:12px;color:var(--sub);background:var(--card)">Gearchiveerd op '+esc(kmTfDatum(t.archief.gearchiveerd_op,true))+(t.archief.reden?' &mdash; reden: '+esc(t.archief.reden):'')+'. Er is niets verwijderd: versies, akkoorden, vrijgave, teaser, contactlog en historie blijven bewaard. Een eventuele actieve persoonlijke link is ingetrokken en de koper ziet deze target niet meer.</div>';
  kaart+=kmTfGegevensHtml(t);
  if(t.match)kaart+='<div class="km-tf-match" style="margin-top:.5rem;font-size:12px;color:var(--teal)">Match vastgelegd op '+esc(kmTfDatum(t.match.op,true))+' met de koper van dit mandaat'+(m.koper_naam?' ('+esc(m.koper_naam)+')':'')+'. Een match geeft de identiteit niet vrij.</div>';
  kaart+=kmTfVoortgangHtml(t);
  kaart+='<div style="margin-top:.75rem;display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
    +'<label for="km-status-'+id+'" style="font-size:11px;color:var(--muted)">Status:</label>'
    +'<select id="km-status-'+id+'" class="km-status-select" data-id="'+id+'"'+(isGeprom||arch||t.match?' disabled':'')+' style="font-size:12px;padding:4px 8px;border:1px solid var(--border2);border-radius:5px;background:var(--card);color:var(--sub)">'
    +opties.map(function(s){return '<option value="'+s+'"'+(t.status===s?' selected':'')+'>'+KM_STATUS_LABEL[s]+'</option>';}).join('')
    +(isGeprom?'<option value="gepromoveerd" selected>'+KM_STATUS_LABEL.gepromoveerd+'</option>'
      :(t.status&&opties.indexOf(t.status)<0?'<option value="'+esc(t.status)+'" selected disabled>'+esc(KM_STATUS_LABEL[t.status]||t.status)+'</option>':''))
    +'</select>'
    // P1C: beide acties via de bestaande adviseurslogin in adv.html (nieuw tabblad). Het traject-id
    // dient daar alleen om het traject in de eigen trajectenlijst op te zoeken; het opent nooit
    // als code (dat zou de verkopersrol zijn). Generiek: pas na match + afzonderlijke vrijgave.
    +(isGeprom
      ?(t.gepromoveerd_naar_traject_id?'<a class="km-open-traject" href="'+esc(kmAdvContextUrl(WORKER,{traject:t.gepromoveerd_naar_traject_id}))+'" target="_blank" rel="noopener" style="font-size:12px;color:var(--teal)">&#8594; Open het traject (adviseurslogin)</a>':'')
      :(blokkade
        ?'<span class="km-tf-promotie-blokkade" data-id="'+id+'" style="font-size:11px;color:var(--muted)">'+esc(blokkade)+'</span>'
        :'<a class="btn-ghost km-promoveer-btn" href="'+esc(kmAdvContextUrl(WORKER,{promotie:S.code,target:t.id}))+'" target="_blank" rel="noopener" style="font-size:12px;color:var(--teal);border-color:var(--teal);text-decoration:none">&#9654; Promoveer naar volwaardig traject</a>'))
    +'</div>';
  kaart+=kmTfActiesHtml(t);
  kaart+='<div style="margin-top:.6rem"><textarea class="km-notitie-input" data-id="'+id+'" placeholder="Eigen werkaantekeningen (nooit zichtbaar voor de koper)" rows="2"'+(arch?' readonly':'')+' style="width:100%;'+invoer+'">'+esc(t.notities||'')+'</textarea>'
    +(arch?'':'<button class="btn-ghost km-notitie-opslaan" data-id="'+id+'" style="margin-top:.3rem;font-size:11px;padding:4px 10px">Notitie opslaan</button>')+'</div>';
  if(t.contactlog&&t.contactlog.length){
    kaart+='<div style="margin-top:.6rem;font-size:11px;color:var(--muted)"><b>Contactlog:</b>'
      +t.contactlog.slice().reverse().map(function(c){return '<div style="margin-top:.3rem;padding:.4rem .6rem;background:var(--card);border-radius:5px">'+esc(new Date(c.datum).toLocaleDateString('nl-NL'))+' &middot; '+esc(c.tekst)+'</div>';}).join('')
      +'</div>';
  }
  if(!arch)kaart+='<div style="margin-top:.5rem;display:flex;gap:6px"><input type="text" class="km-contact-input" data-id="'+id+'" aria-label="Contactmoment toevoegen" placeholder="Contactmoment toevoegen..." style="flex:1;font-size:12px;padding:5px 8px;border:1px solid var(--border2);border-radius:6px;background:var(--card);color:var(--sub)"><button class="btn-ghost km-contact-toevoegen" data-id="'+id+'" style="font-size:11px;padding:5px 10px">Toevoegen</button></div>';
  // N-115: wat de koper van deze target ziet, plus toegang tot bevestiging/overeenkomst, teaser en vrijgave.
  var kmVrij=t.vrijgave_status==='vrijgegeven';
  kaart+='<div style="margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--border);display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:11px;color:var(--muted)">'
    +'<span>Koper ziet: <b style="color:'+(kmVrij&&!arch?'var(--teal)':'var(--gold-dark)')+'">'+(arch?'niets (gearchiveerd)':kmVrij?'naam en sector (vrijgegeven)':'alleen de anonieme teaser')+'</b></span>'
    +'<span>&middot; Teaser: '+(t.teaser?'goedgekeurd':'nog niet goedgekeurd')+'</span>'
    +'<button class="btn-ghost km-intro-btn" data-id="'+id+'" style="font-size:11px;padding:4px 10px">'+(gen?'Bemiddelings-/introductiebevestiging, teaser &amp; vrijgave':'Introductieovereenkomst &amp; vrijgave')+'</button>'
    +'</div>';
  return kaart+'</div>';
}
// TARGETFLOW-PURE-END

function bindKoopmandaatScherm(magBewerken){
  var uitBtn=ge('km-uitloggen');
  if(uitBtn)uitBtn.onclick=function(){if(typeof resetKennisname==='function')resetKennisname();S={screen:'login'};renderApp();};
  if(!magBewerken){
    // P1C: koperdoorgang naar het eigen traject. Alleen een door de backend bevestigde koperrol met
    // geldige code opent het traject; elke andere uitkomst geeft een melding en geen doorgang.
    document.querySelectorAll('.km-koper-traject-btn').forEach(function(btn){
      btn.addEventListener('click',async function(){
        if(btn.disabled)return;
        var meld=document.querySelector('.km-koper-traject-melding[data-id="'+btn.dataset.id+'"]');
        var tekst=btn.textContent;
        btn.disabled=true;btn.textContent='Bezig...';
        if(meld){meld.style.display='none';meld.textContent='';}
        var fout='';
        try{
          var r=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target/'+encodeURIComponent(btn.dataset.id)+'/traject',{method:'GET',cache:'no-store'},15000);
          var d=await r.json().catch(function(){return {};});
          var url=r.ok?kmKoperVervolgUrl(d,WORKER):'';
          if(url){location.assign(url);return;}
          fout=r.status===404?'Er is (nog) geen vrijgegeven traject beschikbaar voor deze kandidaat. Vraag uw begeleider naar de stand van zaken.'
            :r.status===401?'U heeft met deze code geen toegang tot dit traject.'
            :r.ok?'Het traject kon niet worden geopend: onvolledig antwoord van de server.'
            :((d&&typeof d.error==='string'&&d.error)||'Het traject kon niet worden geopend.');
        }catch(e){fout='Geen verbinding met de server. Probeer het opnieuw.';}
        btn.disabled=false;btn.textContent=tekst;
        if(meld){meld.textContent=fout;meld.style.display='block';}
      });
    });
    // Generieke targetflow: de koper legt alleen de eigen keuze vast (POST …/interesse). Succes pas na
    // serverbevestiging; daarna de actuele lijst. Geen identiteit, geen match, geen opslag.
    document.querySelectorAll('.km-koper-interesse-btn').forEach(function(btn){
      btn.addEventListener('click',async function(){
        var id=btn.dataset.id,waarde=btn.dataset.waarde;
        var knoppen=document.querySelectorAll('.km-koper-interesse-btn[data-id="'+id+'"]');
        if(btn.disabled)return;
        knoppen.forEach(function(b){b.disabled=true;});
        var meld=document.querySelector('.km-koper-interesse-melding[data-id="'+id+'"]');
        if(meld){meld.style.display='none';meld.textContent='';}
        var fout='';
        try{
          var r=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target/'+encodeURIComponent(id)+'/interesse',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({interesse:waarde}),cache:'no-store'},15000);
          var d=await r.json().catch(function(){return {};});
          if(r.ok&&d&&d.ok===true&&d.koper_interesse===waarde){toast('Uw keuze is vastgelegd.','ok');kmRefresh();return;}
          fout=(d&&typeof d.error==='string'&&d.error)||'Uw keuze is niet vastgelegd.';
        }catch(e){fout='Geen verbinding met de server. Uw keuze is niet bevestigd; probeer het opnieuw.';}
        knoppen.forEach(function(b){b.disabled=false;});
        if(meld){meld.textContent=fout;meld.style.color='var(--red)';meld.style.display='block';}
      });
    });
    return;
  }

  var nieuwBtn=ge('km-nieuw-target-btn');
  if(nieuwBtn)nieuwBtn.onclick=toonKmNieuwTargetModal;

  document.querySelectorAll('.km-status-select').forEach(function(sel){
    sel.addEventListener('change',async function(){
      var id=sel.dataset.id;var nieuweStatus=sel.value;
      sel.disabled=true;
      try{
        var r=await fetch(WORKER+'/mna/koopmandaat/'+S.code+'/target/'+id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({status:nieuweStatus})});
        var d=await r.json();
        if(d.ok){toast('Status bijgewerkt.','ok');kmRefresh();}
        else if(r.status===409){toast('Fout: '+(d.error||'onbekend'),'err');kmRefresh();}
        else{toast('Fout: '+(d.error||'onbekend'),'err');sel.disabled=false;}
      }catch(e){toast('Netwerkfout.','err');sel.disabled=false;}
    });
  });
  document.querySelectorAll('.km-notitie-opslaan').forEach(function(btn){
    btn.addEventListener('click',async function(){
      var id=btn.dataset.id;
      var ta=document.querySelector('.km-notitie-input[data-id="'+id+'"]');
      var tekst=ta?ta.value:'';
      btn.disabled=true;btn.textContent='Opslaan...';
      try{
        var r=await fetch(WORKER+'/mna/koopmandaat/'+S.code+'/target/'+id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({notities:tekst})});
        var d=await r.json();
        if(d.ok){toast('Notitie opgeslagen.','ok');btn.disabled=false;btn.textContent='Notitie opslaan';}
        else{toast('Fout: '+(d.error||'onbekend'),'err');btn.disabled=false;btn.textContent='Notitie opslaan';}
      }catch(e){toast('Netwerkfout.','err');btn.disabled=false;btn.textContent='Notitie opslaan';}
    });
  });
  document.querySelectorAll('.km-contact-toevoegen').forEach(function(btn){
    btn.addEventListener('click',async function(){
      var id=btn.dataset.id;
      var inp=document.querySelector('.km-contact-input[data-id="'+id+'"]');
      var tekst=inp?inp.value.trim():'';
      if(!tekst)return;
      btn.disabled=true;
      try{
        var r=await fetch(WORKER+'/mna/koopmandaat/'+S.code+'/target/'+id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({contact_toevoegen:tekst})});
        var d=await r.json();
        if(d.ok){toast('Contactmoment toegevoegd.','ok');kmRefresh();}
        else{toast('Fout: '+(d.error||'onbekend'),'err');btn.disabled=false;}
      }catch(e){toast('Netwerkfout.','err');btn.disabled=false;}
    });
  });
  // P1C: de promotie zelf (prijs, pakket, sector, bevestiging) gebeurt in adv.html na de adviseurslogin.
  document.querySelectorAll('.km-promoveer-btn').forEach(function(a){
    a.addEventListener('click',function(){toast('Bevestig de promotie in het adviseursportaal (nieuw tabblad) en ververs daarna dit scherm.','ok');});
  });
  document.querySelectorAll('.km-intro-btn').forEach(function(btn){
    btn.addEventListener('click',function(){toonKmIntroductieModal(btn.dataset.id);});
  });
  document.querySelectorAll('.km-tf-actie').forEach(function(btn){
    btn.addEventListener('click',function(){kmTfKlik(btn);});
  });
}

// ── Generieke targetflow · acties per target (GET/POST …/target/{id}/targetflow) ──
// Elke actie raakt uitsluitend de eigen target (target-id in het pad). Succes pas na serverbevestiging;
// bij 409 (gelijktijdige wijziging, gearchiveerd, match) eerst de actuele stand laden.
function kmTfApi(targetId,body){
  var opt={method:body?'POST':'GET',headers:{'x-tussen-key':S.code},cache:'no-store'};
  if(body){opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body);}
  return fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target/'+encodeURIComponent(targetId)+'/targetflow',opt,15000)
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j=j||{};return {ok:r.ok&&j.ok===true,status:r.status,json:j};});})
    .catch(function(){return {ok:false,status:0,json:{}};});
}

function kmTfTarget(id){return (S.kmTargets||[]).filter(function(t){return t&&t.id===id;})[0]||null;}

function kmTfReden(vraag){
  var r=prompt(vraag,'');
  if(r===null)return null;
  r=String(r).trim();
  if(!r){toast('Vul een reden in; er is niets gewijzigd.','err');return null;}
  if(r.length>500){toast('De reden is te lang (max. 500 tekens); er is niets gewijzigd.','err');return null;}
  return r;
}

async function kmTfActie(btn,targetId,body,okTekst){
  if(btn.disabled)return null;
  btn.disabled=true;
  var r=await kmTfApi(targetId,body);
  if(!r.ok){
    toast(kmTfFoutTekst(r),'err');
    if(r.status===409)kmRefresh();else btn.disabled=false;
    return null;
  }
  toast(typeof okTekst==='function'?okTekst(r.json):okTekst,'ok');
  kmRefresh();
  return r.json;
}

function kmTfKlik(btn){
  var id=btn.dataset.id,actie=btn.dataset.actie;
  var t=kmTfTarget(id);
  if(!t)return;
  var koper=(S.kmMandaat&&S.kmMandaat.koper_naam)||'de koper';
  if(actie==='bewerk_formulier')return toonKmTargetFormulier(t);
  if(actie==='historie')return toonKmTfHistorie(id);
  if(actie==='targetflow_generiek'){
    if(!confirm('Target "'+(t.naam||'')+'" overzetten naar de generieke targetflow?\n\nDit is eenmalig en niet terug te draaien. Daarna geldt voor promotie: eerst een vastgelegde match met de koper én de afzonderlijke identiteitsvrijgave. Bestaande gegevens, versies en bewijs blijven ongewijzigd.'))return;
    return kmTfActie(btn,id,{actie:'targetflow_generiek',bevestigd:true},'Target overgezet naar de generieke targetflow.');
  }
  if(actie==='voorstellen'){
    if(!confirm('Target voorstellen aan de koper?\n\nDe koper ziet uitsluitend de goedgekeurde anonieme teaser: geen bedrijfsnaam, interne anonieme naam, contactgegevens of notities. Een eerdere interessekeuze vervalt.'))return;
    return kmTfActie(btn,id,{actie:'voorstellen'},'Voorgesteld aan de koper (alleen de anonieme teaser).');
  }
  if(actie==='interesse_registreren'){
    var w=btn.dataset.waarde==='interesse'?'interesse':'geen_interesse';
    if(!confirm('Interessekeuze van de koper vastleggen: "'+(w==='interesse'?'Interesse':'Geen interesse')+'"?\n\nDoe dit alleen als de koper dit zelf aan u heeft doorgegeven. In de historie staat dat u het heeft vastgelegd.'))return;
    return kmTfActie(btn,id,{actie:'interesse_registreren',waarde:w},'Interessekeuze vastgelegd.');
  }
  if(actie==='match'){
    if(!confirm('Match vastleggen tussen "'+(t.naam||'')+'" en de koper van dit mandaat ('+koper+')?\n\nEen match geeft de identiteit NIET vrij aan de koper; dat blijft een afzonderlijke stap na akkoord van de onderneming.'))return;
    return kmTfActie(btn,id,{actie:'match',bevestigd:true},'Match vastgelegd. De identiteit is niet vrijgegeven.');
  }
  var reden;
  if(actie==='match_intrekken'){
    reden=kmTfReden('Reden voor het intrekken van de match (verplicht, max. 500 tekens). De status wordt weer "Interesse van de koper".');
    if(reden===null)return;
    return kmTfActie(btn,id,{actie:'match_intrekken',reden:reden},'Match ingetrokken.');
  }
  if(actie==='archiveren'){
    reden=kmTfReden('Reden voor archiveren van "'+(t.naam||'')+'" (verplicht, max. 500 tekens).\n\nArchiveren verwijdert niets: versies, akkoorden, vrijgave, teaser, contactlog en historie blijven bewaard. Een actieve persoonlijke link wordt ingetrokken en de koper ziet deze target niet meer. U kunt later herstellen.');
    if(reden===null)return;
    return kmTfActie(btn,id,{actie:'archiveren',reden:reden},function(j){return 'Target gearchiveerd.'+(j&&j.link_ingetrokken?' De actieve persoonlijke link is ingetrokken.':'')+' Er is niets verwijderd.';});
  }
  if(actie==='herstellen'){
    reden=kmTfReden('Reden voor herstellen van "'+(t.naam||'')+'" (verplicht, max. 500 tekens). De status blijft zoals die was; een eerder ingetrokken link blijft ingetrokken.');
    if(reden===null)return;
    return kmTfActie(btn,id,{actie:'herstellen',reden:reden},'Target hersteld.');
  }
}

function toonKmTfHistorie(targetId){
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.id='km-tf-historie';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','km-tf-historie-titel');
  mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:720px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML='<div style="font-size:12px;color:var(--muted)">Laden…</div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  var sluit=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
  ov.addEventListener('click',function(e){if(e.target===ov)sluit();});
  kmTfApi(targetId).then(function(r){
    if(!ov.parentNode)return;
    var t=r.ok&&r.json.target;
    var h='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:.75rem"><div id="km-tf-historie-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600">Historie'+(t?' &mdash; '+esc(t.naam):'')+'</div><button class="btn-ghost" id="km-tf-historie-sluit" style="font-size:12px">Sluiten</button></div>';
    if(!t){
      h+='<div id="km-tf-historie-fout" style="font-size:12px;color:var(--red)">'+esc(kmTfFoutTekst(r))+' Er wordt geen verouderde historie getoond.</div>';
    }else{
      var hist=Array.isArray(r.json.historie)?r.json.historie.slice().reverse():[];
      h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.6rem;line-height:1.6">Alleen voor u zichtbaar, nooit voor de koper. De historie bevat veldnamen, statussen, interessekeuzes en redenen, geen contactgegevens. Introductie-, link-, akkoord- en vrijgaveregels ziet u in het venster van de '+(kmTfIsGeneriek(t)?'bemiddelings-/introductiebevestiging':'introductieovereenkomst')+'; contactmomenten op de targetkaart.</div>'
        +(hist.length?'<div class="km-tf-historie-lijst" style="font-size:12px;color:var(--sub)">'+hist.map(function(x){return '<div class="km-tf-historie-regel" style="padding:.3rem 0;border-top:1px solid var(--border)">'+esc(kmTfHistorieTekst(x))+'</div>';}).join('')+'</div>'
          :'<div style="font-size:12px;color:var(--muted)">Nog geen historieregels voor deze target (bestaande targets krijgen historie vanaf de eerste wijziging).</div>');
    }
    mo.innerHTML=h;
    ge('km-tf-historie-sluit').onclick=sluit;
  });
}

// ── N-115 · begeleiderbeheer introductieovereenkomst per target ──
// Backendcontract: GET/POST /mna/koopmandaat/{code}/target/{id}/introductie (x-tussen-key). De
// overeenkomsttekst stelt de begeleider zelf vast — het platform voegt geen bepalingen toe;
// juridische eindvalidatie gebeurt afzonderlijk. Generieke targetflow: het document heet daar
// BEMIDDELINGS-/INTRODUCTIEBEVESTIGING en de begeleider kan een concept laden uit het vaste
// backendsjabloon (GET …/introductie/concept: geen AI, niets opgeslagen) of optioneel een onbevestigd
// AI-voorstel opvragen (POST …/introductie/concept met uitsluitend {actie:'ai_voorstel'}, productpunt
// 11; niets opgeslagen); vaststellen blijft de bestaande actie 'versie'. Het ruwe linktoken leeft alleen in dit venster (geen opslag, geen log,
// geen URL van deze pagina); sluiten = weg.
// Deadline: alleen het AI-voorstel (POST …/concept met actie 'ai_voorstel') wacht eindig 180 s — de
// bestaande upstreamdeadline van callClaudeLight (150 s) plus netwerkmarge. Alle andere
// introductieroutes houden 15 s. Geen retry of extra AI-aanroep.
// Productpunt 12: het AI-teaservoorstel (POST …/introductie zelf, actie 'teaser_ai_voorstel') gebruikt
// dezelfde eindige 180 s; alle overige acties op …/introductie houden 15 s.
var KM_INTRO_AI_DEADLINE_MS=180000;
function kmIntroApi(targetId,body,pad){
  var opt={method:body?'POST':'GET',headers:{'x-tussen-key':S.code},cache:'no-store'};
  if(body){opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body);}
  var ms=((pad==='/concept'&&body&&body.actie==='ai_voorstel')||(!pad&&body&&body.actie==='teaser_ai_voorstel'))?KM_INTRO_AI_DEADLINE_MS:15000;
  return fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target/'+encodeURIComponent(targetId)+'/introductie'+(pad||''),opt,ms)
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){j=j||{};return {ok:r.ok&&j.ok===true,status:r.status,json:j};});})
    .catch(function(){return {ok:false,status:0,json:{}};});
}

// Productpunt 11: optioneel AI-voorstel (POST …/introductie/concept met uitsluitend {actie:'ai_voorstel'}).
// Alleen het exacte servercontract telt als voorstel: ai/voorstel true, niets opgeslagen, vastgesteld,
// akkoord, vrijgegeven of juridisch goedgekeurd, en een niet-lege tekst van maximaal 20000 tekens.
// Anders null: geen succes en niets overschreven.
function kmIntroAiVoorstel(r){
  var j=r&&r.ok&&r.json;
  if(!j||j.ok!==true||j.ai!==true||j.voorstel!==true)return null;
  if(j.opgeslagen!==false||j.vastgesteld!==false||j.akkoord!==false||j.vrijgegeven!==false||j.juridisch_goedgekeurd!==false)return null;
  var c=j.concept;
  if(!c||typeof c!=='object'||typeof c.tekst!=='string'||!c.tekst.trim()||c.tekst.length>20000)return null;
  if(c.open_punten!=null&&!Array.isArray(c.open_punten))return null;
  return c;
}

// Productpunt 12: optioneel AI-teaservoorstel (POST …/introductie met {actie:'teaser_ai_voorstel'} plus
// uitsluitend de gekozen vaste kenmerken). Alleen het exacte servercontract telt: ai true, niets
// opgeslagen, goedgekeurd, vrijgegeven, voorgesteld aan de koper of juridisch goedgekeurd, en een voorstel
// met exact de verstuurde kenmerken plus een niet-lege omschrijving van maximaal 300 tekens.
// Anders null: geen succes en niets overschreven.
function kmIntroTeaserAiVoorstel(r,kenmerken){
  var j=r&&r.ok&&r.json;
  if(!j||j.ok!==true||j.ai!==true)return null;
  if(j.opgeslagen!==false||j.goedgekeurd!==false||j.vrijgegeven!==false||j.voorgesteld_aan_koper!==false||j.juridisch_goedgekeurd!==false)return null;
  var v=j.voorstel;
  if(!v||typeof v!=='object'||Array.isArray(v)||!kenmerken||typeof kenmerken!=='object')return null;
  var verwacht=Object.keys(kenmerken).concat('omschrijving').sort();
  if(JSON.stringify(Object.keys(v).sort())!==JSON.stringify(verwacht))return null;
  if(Object.keys(kenmerken).some(function(k){return v[k]!==kenmerken[k];}))return null;
  if(typeof v.omschrijving!=='string'||!v.omschrijving.trim()||v.omschrijving.length>300)return null;
  return {omschrijving:v.omschrijving};
}

var KM_INTRO_SOORT={versie_vastgesteld:'Versie vastgesteld',link_uitgegeven:'Link aangemaakt',link_ingetrokken:'Link ingetrokken',akkoord:'Akkoord door de onderneming',wijzigingsverzoek:'Wijziging gevraagd door de onderneming',vrijgave:'Identiteit vrijgegeven aan de koper',teaser_goedgekeurd:'Teaser goedgekeurd',teaser_ingetrokken:'Teaser ingetrokken',relatie_einde:'Introductierelatie beëindigd',legal_hold_aan:'Langere bewaring vanwege geschil/juridische noodzaak ingesteld',legal_hold_uit:'Langere bewaring opgeheven',contact_gewijzigd:'Contactgegevens gewijzigd',operationeel_einde:'Einde operationele noodzaak contactgegevens'};

// Opent de mailto:-link in het eigen mailprogramma van de begeleider (er gaat niets via het platform).
// Losse functie zodat de browsertest de echte knop kan klikken en de opgebouwde link kan controleren.
function kmOpenMailprogramma(url){window.location.href=url;}

function kmDatum(ms,metTijd){
  if(!ms)return '';
  var o={day:'numeric',month:'short',year:'numeric'};
  if(metTijd){o.hour='2-digit';o.minute='2-digit';}
  return new Date(Number(ms)).toLocaleString('nl-NL',o);
}

function toonKmIntroductieModal(targetId){
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.id='km-intro-modal';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','km-intro-titel');
  mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:780px;width:100%;max-height:92vh;overflow-y:auto';
  ov.appendChild(mo);document.body.appendChild(ov);
  var linkInGeheugen=null; // {link, versie, verloopt_op} — uitsluitend in deze closure
  var gewijzigd=false;
  // Gedeelde guard voor vast concept, AI-voorstel en vaststellen: nooit twee tegelijk. Zoekt de knoppen
  // telkens opnieuw op, zodat ook na een herrender de juiste knoppen worden hersteld.
  var conceptBezig=false;
  function zetConceptBezig(b){conceptBezig=b;['km-intro-concept','km-intro-ai','km-intro-versie'].forEach(function(id){var el=ge(id);if(el)el.disabled=b;});}
  // Productpunt 12: eigen guard voor het AI-teaservoorstel (één aanvraag tegelijk, ook na een herrender).
  var teaserAiBezig=false;
  function zetTeaserAiBezig(b){teaserAiBezig=b;var el=ge('km-teaser-ai');if(el)el.disabled=b;}
  function sluit(){linkInGeheugen=null;if(ov.parentNode)ov.parentNode.removeChild(ov);if(gewijzigd)kmRefresh();}
  ov.addEventListener('click',function(e){if(e.target===ov)sluit();});
  var invoer='width:100%;font-size:12px;padding:6px 8px;border:1px solid var(--border2);border-radius:6px;background:var(--card);color:var(--sub);font-family:inherit';
  var kop='font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:1.25rem 0 .5rem';
  function sectie(titel){return '<div style="'+kop+'">'+titel+'</div>';}

  function melding(soort,tekst){
    var el=ge('km-intro-melding');if(!el)return;
    var okk=soort==='ok';
    el.setAttribute('role',okk?'status':'alert');
    el.style.cssText='display:'+(tekst?'block':'none')+';margin:.75rem 0;border-radius:6px;padding:.55rem .75rem;font-size:12px;background:'+(okk?'var(--teal-bg)':'var(--red-bg)')+';border:1px solid '+(okk?'var(--teal)':'var(--red)')+';color:'+(okk?'var(--teal-dim)':'var(--red)');
    el.textContent=tekst||'';
  }

  async function laad(okTekst){
    mo.innerHTML='<div style="font-size:12px;color:var(--muted)">Laden…</div>';
    var r=await kmIntroApi(targetId);
    if(!ov.parentNode)return;
    if(!r.ok){
      // Geen verouderde status tonen: zonder actuele gegevens alleen de fout en sluiten.
      mo.innerHTML='<div id="km-intro-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Introductieovereenkomst</div>'
        +'<div id="km-intro-melding"></div>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn-ghost" id="km-intro-opnieuw">Opnieuw laden</button><button class="btn" id="km-intro-sluit">Sluiten</button></div>';
      melding('err',(okTekst?okTekst+' ':'')+'De actuele gegevens konden niet worden geladen'+(r.json&&r.json.error?' ('+r.json.error+')':'')+'. Er wordt geen verouderde status getoond.');
      ge('km-intro-sluit').onclick=sluit;
      ge('km-intro-opnieuw').onclick=function(){laad();};
      return;
    }
    render(r.json);
    if(okTekst)melding('ok',okTekst);
  }

  async function actie(btn,body,okTekst){
    melding('',null);
    if(btn)btn.disabled=true;
    var r=await kmIntroApi(targetId,body);
    if(!ov.parentNode)return null;
    if(!r.ok){
      var fout=r.status?((r.json&&r.json.error)||'De actie is niet uitgevoerd.'):'Geen verbinding — niet bevestigd dat er iets is vastgelegd. Laad opnieuw en controleer de status.';
      // 409 = de status is intussen gewijzigd (nieuwe versie, akkoord, promotie): eerst de actuele stand
      // laden, zodat er nooit op een verouderd scherm verder wordt gewerkt.
      if(r.status===409){await laad();if(!ov.parentNode)return null;}
      else if(btn)btn.disabled=false;
      melding('err',fout);
      return null;
    }
    gewijzigd=true;
    if(okTekst!==null)await laad(okTekst);
    return r.json;
  }

  function render(d){
    var nu=Date.now();
    var hv=d.huidige_versie||null;
    var st=kmIntroStatus(d,nu);
    var tgt=d.target||{};
    var p=(hv&&hv.partijen)||{};
    var mandaat=S.kmMandaat||{};
    var contact=d.contact||{};
    var bew=d.bewaring||{};
    var teaser=d.teaser||null;
    // Targetflow uit de kaartgegevens: terminologie (generiek) en archief (geen versie/link/vrijgave).
    var kaartT=kmTfTarget(targetId)||{};
    var gen=kmTfIsGeneriek(kaartT);
    var gearch=!!kaartT.archief;
    var docNaam=gen?'bemiddelings-/introductiebevestiging':'introductieovereenkomst';
    var bewerkbaar=!st.alleen_lezen&&!st.beeindigd&&!gearch;
    if(linkInGeheugen&&!(hv&&linkInGeheugen.versie===hv.versie&&st.link==='actief'))linkInGeheugen=null;

    var h='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem">'
      +'<div><div id="km-intro-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600">'+(gen?'Bemiddelings-/introductiebevestiging':'Introductieovereenkomst')+' &mdash; '+esc(tgt.naam||'target')+'</div>'
      +'<div style="font-size:11px;color:var(--muted);margin-top:.2rem">'+(gen?'Eigen bevestiging met de onderneming: geen verkoopopdracht en geen bemiddelingsovereenkomst (BEM); de BEM blijft ongewijzigd.':'Eigen overeenkomst met de target, los van de bemiddelingsovereenkomst.')+' Geselecteerde koper: '+esc(mandaat.koper_naam||'—')+'</div></div>'
      +'<button class="btn-ghost" id="km-intro-sluit" style="font-size:12px">Sluiten</button></div>'
      +'<div id="km-intro-melding" style="display:none;margin-top:.75rem"></div>';
    if(st.alleen_lezen)h+='<div style="margin-top:.75rem;padding:.55rem .75rem;border:1px solid var(--border2);border-radius:6px;font-size:12px;color:var(--sub);background:var(--card)">Deze target is gepromoveerd naar een traject. De overeenkomst en het akkoord blijven alleen-lezen bewaard; er kunnen geen nieuwe versies, links of vrijgaven meer worden gemaakt.</div>';
    if(st.beeindigd)h+='<div style="margin-top:.75rem;padding:.55rem .75rem;border:1px solid var(--border2);border-radius:6px;font-size:12px;color:var(--sub);background:var(--card)">De introductierelatie is beëindigd op '+esc(kmDatum(bew.relatie_einde_op))+'. Link en vrijgave zijn vervallen; het bewijs wordt bewaard.</div>';
    if(gearch&&!st.alleen_lezen)h+='<div id="km-intro-gearchiveerd" style="margin-top:.75rem;padding:.55rem .75rem;border:1px solid var(--border2);border-radius:6px;font-size:12px;color:var(--sub);background:var(--card)">Deze target is gearchiveerd. Versies, akkoorden, vrijgave en teaser blijven bewaard, maar er kan geen nieuwe versie, link of vrijgave worden gemaakt tot u de target herstelt.</div>';

    // 1. Overeenkomst / bevestiging
    h+=sectie(gen?'1. Bemiddelings-/introductiebevestiging':'1. Overeenkomst');
    if(hv){
      h+='<div style="font-size:12px;color:var(--sub);margin-bottom:.4rem"><b>Versie '+esc(String(hv.versie))+'</b> &middot; vastgesteld '+esc(kmDatum(hv.aangemaakt_op,true))
        +' &middot; partijen: '+esc(p.target_naam||'—')+' / '+esc(p.geselecteerde_koper||'—')+' / begeleider '+esc(p.begeleider_naam||'—')+'</div>'
        +'<div style="font-size:12px;margin-bottom:.4rem">'
        +(st.akkoord?'<span style="color:var(--teal)">&#10003; Akkoord door '+esc(st.akkoord.naam||'onbekend')+' op '+esc(kmDatum(st.akkoord.op,true))+'</span>':'<span style="color:var(--gold-dark)">Nog geen akkoord op deze versie</span>')
        +'</div>';
      if(st.wijzigingen.length){
        h+='<div style="font-size:12px;color:var(--sub);margin-bottom:.4rem"><b>Gevraagde wijzigingen op deze versie:</b>'
          +st.wijzigingen.map(function(w){return '<div style="margin-top:.3rem;padding:.4rem .6rem;background:var(--card);border-radius:5px;white-space:pre-wrap">'+esc(kmDatum(w.op,true))+' &middot; '+esc(w.toelichting)+'</div>';}).join('')+'</div>';
      }
      h+='<div id="km-intro-huidig" style="white-space:pre-wrap;font-size:12px;color:var(--mid);background:var(--card);border:1px solid var(--border);border-radius:6px;padding:.6rem .75rem;max-height:220px;overflow-y:auto"></div>';
    }else{
      h+='<div style="font-size:12px;color:var(--muted)">Er is nog geen overeenkomst vastgesteld voor deze target.</div>';
    }
    if(bewerkbaar&&gen){
      // AI-voorstel alleen voor de bewerkende rollen (begeleider/admin); de backend weigert de rest ook.
      var magAi=S.kmRol==='begeleider'||S.kmRol==='admin';
      h+='<div style="margin-top:.75rem;font-size:11px;color:var(--muted);line-height:1.6">Laad een concept uit het vaste sjabloon (niet door AI opgesteld, er wordt niets opgeslagen), pas het aan en stel het daarna zelf vast als versie. Ontbrekende gegevens staan als [in te vullen: …] in de tekst. Het concept volgt de goedgekeurde richting en bevat geen bedragen, percentages, boetes of termijnen buiten het bestaande bewaarbeleid. Juridische validatie gebeurt afzonderlijk.'
        +(magAi?' Optioneel vraagt u een AI-voorstel op: een taalkundige variant van hetzelfde sjabloon; uw tekst en partijgegevens gaan niet naar AI. Een AI-voorstel is onbevestigd: niet opgeslagen, niet vastgesteld, niet verstuurd, niet vrijgegeven en niet juridisch goedgekeurd.':'')+'</div>'
        +'<div style="margin-top:.4rem;display:flex;gap:8px;flex-wrap:wrap"><button class="btn-ghost" id="km-intro-concept" style="font-size:12px">Concept BEMIDDELINGS-/INTRODUCTIEBEVESTIGING laden</button>'
        +(magAi?'<button class="btn-ghost" id="km-intro-ai" style="font-size:12px">AI-voorstel opvragen (optioneel)</button>':'')+'</div>'
        +'<div id="km-intro-concept-info" style="display:none;margin-top:.4rem;font-size:11px;color:var(--sub);background:var(--gold-bg);border:1px solid var(--gold-dark);border-radius:6px;padding:.45rem .6rem"></div>'
        +'<textarea id="km-intro-tekst" rows="10" maxlength="20000" aria-label="Tekst van de bemiddelings-/introductiebevestiging" placeholder="Tekst van de bemiddelings-/introductiebevestiging" style="'+invoer+';margin-top:.4rem"></textarea>'
        +'<button class="btn btn-sm" id="km-intro-versie" style="margin-top:.4rem;font-size:12px">'+(hv?'Nieuwe versie vaststellen':'Versie 1 vaststellen')+'</button>';
    }else if(bewerkbaar){
      h+='<div style="margin-top:.75rem;font-size:11px;color:var(--muted);line-height:1.6">U voert de overeenkomsttekst zelf in. Goedgekeurde richting (nog juridisch te valideren): partijen en vertegenwoordiging; doel en geselecteerde koper; de target betaalt geen fee; transparantie over uw betaalde koperopdracht; vertrouwelijkheid en doelgebonden informatiegebruik; begrensde introductiebescherming; geen transactieplicht; wijzigingsverzoek vóór akkoord; nieuw akkoord bij een nieuwe inhoudelijke versie; afzonderlijke vrijgave; einde en bewaring. Neem geen boete-, duur- of andere bepalingen op waarover nog niet is besloten.</div>'
        +'<textarea id="km-intro-tekst" rows="8" maxlength="20000" placeholder="Overeenkomsttekst zoals door u vastgesteld" style="'+invoer+';margin-top:.4rem"></textarea>'
        +'<button class="btn btn-sm" id="km-intro-versie" style="margin-top:.4rem;font-size:12px">'+(hv?'Nieuwe versie vaststellen':'Versie 1 vaststellen')+'</button>';
    }

    // 2. Link naar de target
    h+=sectie('2. Link naar de onderneming');
    var verzKnop='';
    if(hv){
      var linkTekst={actief:'Actieve link, geldig tot '+kmDatum(st.link_verloopt_op,true),verlopen:'De link is verlopen',ingetrokken:'De link is ingetrokken',geen:'Er is voor deze versie nog geen link aangemaakt'}[st.link];
      h+='<div style="font-size:12px;color:'+(st.link==='actief'?'var(--teal)':'var(--muted)')+';margin-bottom:.4rem">'+esc(linkTekst)+'</div>';
      // "Link aangemaakt" is geen bewijs van verzending: dat legt de begeleider zelf vast als contactmoment.
      var linkOp=hv.link&&hv.link.uitgegeven_op;
      if(linkOp){
        var verz=kmTfVerzendingVastgelegd({targetflow:kaartT.targetflow,contactlog:kaartT.contactlog,introductie_stand:{versie:hv.versie,link_uitgegeven_op:linkOp}});
        h+='<div id="km-intro-verzending" style="font-size:12px;margin-bottom:.4rem;color:'+(verz?'var(--teal)':'var(--gold-dark)')+'">'
          +'Link aangemaakt op '+esc(kmDatum(linkOp,true))+'. '
          +(verz?'&#10003; Verzending vastgelegd op '+esc(kmDatum(verz.datum,true))+' (door u; het platform heeft geen bezorgbevestiging).'
            :'Nog niet vastgelegd dat u de e-mail met deze link heeft verstuurd. Het platform verstuurt zelf niets.')
          +'</div>';
        if(!verz&&st.link==='actief'&&bewerkbaar)verzKnop='<div style="margin-bottom:.5rem"><button class="btn-ghost" id="km-intro-verzonden" style="font-size:11px;padding:4px 10px">Ik heb de e-mail verstuurd — verzending vastleggen</button></div>';
      }
    }
    if(linkInGeheugen){
      h+='<div style="background:var(--teal-bg);border:1px solid var(--teal);border-radius:6px;padding:.55rem .7rem;font-size:12px;color:var(--sub);margin-bottom:.5rem">'
        +'<div style="margin-bottom:.3rem">Persoonlijke link voor versie '+esc(String(linkInGeheugen.versie))+' (alleen nu zichtbaar; een nieuwe link maakt deze ongeldig):</div>'
        +'<input readonly id="km-intro-link" style="'+invoer+';font-family:monospace;font-size:11px">'
        +'<div style="margin-top:.4rem;display:flex;gap:8px;flex-wrap:wrap"><button class="btn-ghost" id="km-intro-kopieer" style="font-size:11px;padding:4px 10px">Link kopiëren</button><button class="btn-ghost" id="km-intro-mail" style="font-size:11px;padding:4px 10px">E-mail openen in uw mailprogramma</button></div>'
        +'<div style="font-size:10.5px;color:var(--muted);margin-top:.3rem">Er wordt niets automatisch verstuurd: u verstuurt de e-mail zelf vanuit uw eigen mailprogramma. Leg daarna hieronder vast dat u hem heeft verstuurd.</div></div>';
    }
    h+=verzKnop;
    if(hv&&bewerkbaar){
      h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px">'
        +'<label for="km-intro-dagen" style="color:var(--muted)">Geldig</label><input type="number" id="km-intro-dagen" min="1" max="30" value="14" style="'+invoer+';width:64px"><span style="color:var(--muted)">dagen</span>'
        +'<button class="btn btn-sm" id="km-intro-link-uit" style="font-size:12px">'+(st.link==='actief'?'Nieuwe link aanmaken':'Link aanmaken')+'</button>'
        +(st.link==='actief'?'<button class="btn-ghost" id="km-intro-link-in" style="font-size:12px;color:var(--red);border-color:var(--red)">Link intrekken</button>':'')
        +'</div>';
    }

    // 3. Contactpersoon (operationeel; los van het akkoordbewijs)
    h+=sectie('3. Contactpersoon bij de onderneming');
    h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">Alleen voor het versturen van de link. Nooit zichtbaar voor de koper; ook niet na vrijgave van de bedrijfsidentiteit. Leeg laten mag.'
      +(gen?' Dit is dezelfde contactpersoon als op de targetkaart (één bron); telefoon en bedrijfsgegevens wijzigt u via "Gegevens bewerken".':'')
      +(contact.noodzaak_einde_op?' Operationele noodzaak beëindigd op '+esc(kmDatum(contact.noodzaak_einde_op))+'.':'')+'</div>';
    if(!st.beeindigd){
      h+='<div style="display:flex;gap:6px;flex-wrap:wrap"><input type="text" id="km-intro-cnaam" maxlength="200" placeholder="Naam contactpersoon" style="flex:1;min-width:160px;'+invoer+'"><input type="email" id="km-intro-cemail" maxlength="200" placeholder="E-mailadres" style="flex:1;min-width:160px;'+invoer+'">'
        +'<button class="btn-ghost" id="km-intro-contact" style="font-size:11px;padding:5px 10px">Opslaan</button></div>';
    }else{
      h+='<div style="font-size:12px;color:var(--sub)">'+esc(contact.naam||'—')+(contact.email?' &middot; '+esc(contact.email):'')+'</div>';
    }

    // 4. Teaser (klasse A)
    h+=sectie('4. Anonieme teaser voor de koper');
    h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">De koper ziet vóór vrijgave uitsluitend deze teaser. Er wordt niets automatisch overgenomen uit naam, vrije sector, notities of bron. '
      +(teaser?'Huidige teaser goedgekeurd op '+esc(kmDatum(teaser.goedgekeurd_op,true))+'.':'Nog geen goedgekeurde teaser.')+'</div>';
    var opties=function(map,huidig){return '<option value="">— niet tonen —</option>'+Object.keys(map).map(function(k){return '<option value="'+esc(k)+'"'+(huidig===k?' selected':'')+'>'+esc(map[k])+'</option>';}).join('');};
    var sectorLabels=kmSectorLabels();
    if(teaser&&teaser.sector&&!sectorLabels[teaser.sector])sectorLabels[teaser.sector]=teaser.sector;
    h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'
      +'<select id="km-teaser-regio" aria-label="Brede regio" style="'+invoer+'">'+opties(KM_TEASER_REGIO,teaser&&teaser.regio)+'</select>'
      +'<select id="km-teaser-sector" aria-label="Gestandaardiseerde sector" style="'+invoer+'">'+opties(sectorLabels,teaser&&teaser.sector)+'</select>'
      +'<select id="km-teaser-omzet" aria-label="Omzetklasse" style="'+invoer+'">'+opties(KM_TEASER_OMZET,teaser&&teaser.omzetklasse)+'</select>'
      +'<select id="km-teaser-mw" aria-label="Medewerkersklasse" style="'+invoer+'">'+opties(KM_TEASER_MW,teaser&&teaser.medewerkersklasse)+'</select>'
      +'</div>';
    // Productpunt 12: optioneel AI-teaservoorstel, alleen voor begeleider/admin op een bewerkbare target.
    if(bewerkbaar&&(S.kmRol==='begeleider'||S.kmRol==='admin')){
      h+='<div style="margin-top:.4rem;font-size:11px;color:var(--muted);line-height:1.6">Optioneel vraagt u een AI-voorstel voor de omschrijving op. Alleen de hierboven gekozen vaste keuzes (regio, sector uit de standaardlijst, omzet- en medewerkersklasse) gaan naar AI — geen naam, omschrijving, notities, contactgegevens of codes. Het voorstel is onbevestigd: niet opgeslagen, niet goedgekeurd, niet voorgesteld aan de koper, niet vrijgegeven en niet juridisch goedgekeurd.</div>'
        +'<div style="margin-top:.3rem"><button class="btn-ghost" id="km-teaser-ai" style="font-size:12px">AI-teaservoorstel opvragen (optioneel)</button></div>'
        +'<div id="km-teaser-ai-info" style="display:none;margin-top:.4rem;font-size:11px;color:var(--sub);background:var(--gold-bg);border:1px solid var(--gold-dark);border-radius:6px;padding:.45rem .6rem"></div>';
    }
    h+='<textarea id="km-teaser-omschrijving" rows="2" maxlength="300" placeholder="Korte anonieme omschrijving (max. 300 tekens)" style="'+invoer+';margin-top:6px"></textarea>'
      +'<label style="display:flex;gap:8px;align-items:flex-start;font-size:12px;color:var(--sub);margin-top:.4rem;cursor:pointer"><input type="checkbox" id="km-teaser-akkoord" style="margin-top:2px"> Ik heb gecontroleerd dat deze teaser geanonimiseerd is: geen naam, plaats, unieke kenmerken of andere informatie waarmee de onderneming herleidbaar is.</label>'
      +'<div style="margin-top:.4rem;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" id="km-teaser-opslaan" style="font-size:12px" disabled>Teaser goedkeuren</button>'
      +(teaser?'<button class="btn-ghost" id="km-teaser-intrekken" style="font-size:12px;color:var(--red);border-color:var(--red)">Teaser intrekken</button>':'')+'</div>';

    // 5. Identiteitsvrijgave (klasse B) — afzonderlijk van het akkoord
    h+=sectie('5. Identiteit vrijgeven aan de koper');
    h+='<div style="font-size:12px;color:var(--sub);margin-bottom:.4rem">Status: <b style="color:'+(st.vrijgegeven?'var(--teal)':'var(--gold-dark)')+'">'+(st.vrijgegeven?'vrijgegeven':'afgeschermd')+'</b>'
      +(st.vrijgegeven&&d.vrijgave&&d.vrijgave.vrijgegeven_op?' op '+esc(kmDatum(d.vrijgave.vrijgegeven_op,true)):'')+'</div>'
      +'<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">Een akkoord geeft de identiteit niet automatisch vrij. Na vrijgave ziet de koper de bedrijfsnaam en sector — geen contactpersoon of andere gegevens. Wat de koper eenmaal heeft gezien, kan niet worden teruggenomen.</div>';
    if(gen)h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">Ook interesse van de koper of een vastgelegde match geeft de identiteit niet vrij.</div>';
    if(kmMagVrijgeven(S.kmRol,d,st)&&!gearch){
      h+='<button class="btn btn-sm" id="km-intro-vrijgeven" style="font-size:12px">Identiteit vrijgeven aan de koper</button>';
    }else if(!st.vrijgegeven){
      var waarom=S.kmRol!=='begeleider'?'Vrijgeven kan uitsluitend de begeleider van dit koopmandaat.'
        :st.alleen_lezen||st.beeindigd?'Vrijgeven is niet meer mogelijk.'
        :gearch?'Gearchiveerd: herstel de target eerst.'
        :!hv?'Stel eerst een overeenkomst vast.'
        :'Vrijgeven kan pas na akkoord van de onderneming op de actuele versie '+esc(String(hv.versie))+'.';
      h+='<div style="font-size:12px;color:var(--muted)">'+waarom+'</div>';
    }

    // 6. Einde, bewaring en gerichte langere bewaring
    var hold=bew.legal_hold||null;
    h+=sectie('6. Einde en bewaring');
    h+='<div style="font-size:11px;color:var(--muted);line-height:1.6;margin-bottom:.4rem">Bewaarbeleid (productbeleid, nog juridisch/privacy te valideren): overeenkomst en akkoordbewijs vijf jaar na einde van de introductierelatie; contactgegevens tot het einde van de operationele noodzaak, daarna uiterlijk zes maanden; overige registraties twaalf maanden. Promotie start geen termijn opnieuw.</div>'
      +'<div style="font-size:12px;color:var(--sub);margin-bottom:.4rem">Langere bewaring vanwege geschil of juridische noodzaak: '+(hold?'<b>ingesteld</b> op '+esc(kmDatum(hold.op))+' &mdash; reden: '+esc(hold.reden||''):'niet ingesteld')+'</div>'
      +'<input type="text" id="km-intro-reden" maxlength="1000" placeholder="Reden (verplicht voor de acties hieronder)" style="'+invoer+'">'
      +'<div style="margin-top:.4rem;display:flex;gap:8px;flex-wrap:wrap">'
      +(hv&&!st.beeindigd?'<button class="btn-ghost" id="km-intro-einde" style="font-size:11px;padding:4px 10px;color:var(--red);border-color:var(--red)">Introductierelatie beëindigen</button>':'')
      +(hv?'<button class="btn-ghost" id="km-intro-hold" style="font-size:11px;padding:4px 10px">'+(hold?'Langere bewaring opheffen':'Langere bewaring instellen (alleen noodzakelijk bewijs)')+'</button>':'')
      +(!contact.noodzaak_einde_op?'<button class="btn-ghost" id="km-intro-opeinde" style="font-size:11px;padding:4px 10px">Einde operationele noodzaak contactgegevens</button>':'')
      +'</div>';

    // 7. Historie
    var reacties=Array.isArray(d.reacties)?d.reacties:[];
    if(reacties.length){
      h+=sectie('Historie');
      h+='<div style="font-size:11px;color:var(--sub)">'+reacties.slice().reverse().map(function(r){
        var extra=r.soort==='akkoord'?(r.naam?' &middot; '+esc(r.naam):''):(r.toelichting?' &middot; '+esc(r.toelichting):'');
        return '<div style="padding:.3rem 0;border-top:1px solid var(--border)">'+esc(kmDatum(r.created_at,true))+' &middot; '+esc(KM_INTRO_SOORT[r.soort]||r.soort)+(r.versie?' (versie '+esc(String(r.versie))+')':'')+extra+'</div>';
      }).join('')+'</div>';
    }

    mo.innerHTML=h;
    if(hv){var huidigEl=ge('km-intro-huidig');if(huidigEl)huidigEl.textContent=hv.tekst||'';}
    var tekstEl=ge('km-intro-tekst');if(tekstEl&&hv)tekstEl.value=hv.tekst||'';
    var omsEl=ge('km-teaser-omschrijving');if(omsEl)omsEl.value=(teaser&&teaser.omschrijving)||'';
    var cn=ge('km-intro-cnaam');if(cn)cn.value=contact.naam||'';
    var ce=ge('km-intro-cemail');if(ce)ce.value=contact.email||'';
    var linkEl=ge('km-intro-link');if(linkEl&&linkInGeheugen)linkEl.value=linkInGeheugen.link;
    bind(d,hv,st,contact,gen,kaartT);
    if(conceptBezig)zetConceptBezig(true);
    if(teaserAiBezig)zetTeaserAiBezig(true);
  }

  function bind(d,hv,st,contact,gen,kaartT){
    ge('km-intro-sluit').onclick=sluit;
    var reden=function(){var el=ge('km-intro-reden');var v=el?el.value.trim():'';if(!v)melding('err','Vul eerst een reden in.');return v;};

    // Concept in het tekstvak laden: vast backendsjabloon (GET) of optioneel AI-voorstel (POST met
    // uitsluitend {actie:'ai_voorstel'}). Niets opgeslagen, niets vastgesteld. Het tekstvak wordt alleen
    // overschreven als het venster en hetzelfde tekstvak er nog zijn en de tekst sinds de aanvraag niet
    // is gewijzigd; anders blijft de eigen tekst staan (geen late overwrite).
    async function laadConcept(ai){
      if(conceptBezig)return;
      var ta=ge('km-intro-tekst');if(!ta)return;
      var huidig=(ta.value||'').trim();
      if(huidig&&huidig!==((hv&&hv.tekst)||'').trim()&&!confirm(ai
        ?'Het tekstvak bevat tekst die nog niet is vastgesteld. Vervangen door een AI-voorstel?\n\nUw tekst wordt niet naar AI gestuurd. Het voorstel is onbevestigd: er wordt niets opgeslagen, vastgesteld of verstuurd.'
        :'Het tekstvak bevat tekst die nog niet is vastgesteld. Vervangen door een nieuw concept?'))return;
      melding('',null);
      var voor=ta.value;
      zetConceptBezig(true);
      var r=ai?await kmIntroApi(targetId,{actie:'ai_voorstel'},'/concept'):await kmIntroApi(targetId,null,'/concept');
      if(!ov.parentNode)return;
      zetConceptBezig(false);
      var c=ai?kmIntroAiVoorstel(r):(r.ok&&r.json.concept);
      if(!c||typeof c.tekst!=='string'||!c.tekst){
        if(!ai){melding('err',r.status?((r.json&&r.json.error)||'Het concept kon niet worden geladen.'):'Geen verbinding — er is geen concept geladen.');return;}
        var srvFout=r.json&&typeof r.json.error==='string'?r.json.error.slice(0,300):'';
        melding('err',(!r.status?'Geen verbinding — er is geen AI-voorstel geladen.':r.ok?'Het antwoord was geen geldig AI-voorstel en is niet overgenomen.':(srvFout||'Het AI-voorstel is niet beschikbaar.'))
          +' Uw tekst is ongewijzigd; het vaste sjabloon blijft beschikbaar via "Concept BEMIDDELINGS-/INTRODUCTIEBEVESTIGING laden".');
        return;
      }
      if(ge('km-intro-tekst')!==ta||ta.value!==voor){
        melding('err',(ai?'Het AI-voorstel':'Het concept')+' is niet overgenomen: het tekstvak is intussen gewijzigd of opnieuw geladen. Uw tekst blijft staan.');
        return;
      }
      ta.value=c.tekst;
      var open=Array.isArray(c.open_punten)?c.open_punten.filter(function(p){return typeof p==='string'&&p;}):[];
      var info=ge('km-intro-concept-info');
      if(info){
        info.setAttribute('data-bron',ai?'ai':'sjabloon');
        info.innerHTML=(ai
          ?'<b>AI-voorstel geladen — onbevestigd</b> — niet opgeslagen, niet vastgesteld, niet verstuurd, niet vrijgegeven en niet juridisch goedgekeurd. Beoordeel en pas de tekst aan; pas als u hem zelf als versie vaststelt, wordt het een versie. Juridische eindvalidatie gebeurt afzonderlijk.'
          :'<b>Concept geladen</b> — nog niet opgeslagen, niet vastgesteld en niet verstuurd. Niet door AI opgesteld; juridische validatie gebeurt afzonderlijk.')
          +(open.length?'<div style="margin-top:.3rem">Nog in te vullen:</div><ul id="km-intro-open-punten" style="margin:.2rem 0 0 1.1rem">'+open.map(function(p){return '<li>'+esc(p)+'</li>';}).join('')+'</ul>':'');
        info.style.display='block';
      }
      melding('ok',ai?'AI-voorstel geladen in het tekstvak (onbevestigd). Er is niets opgeslagen, vastgesteld of verstuurd.':'Concept geladen in het tekstvak. Pas het aan en stel het daarna vast; er is nog niets vastgelegd.');
    }
    var conBtn=ge('km-intro-concept');
    if(conBtn)conBtn.onclick=function(){return laadConcept(false);};
    var aiBtn=ge('km-intro-ai');
    if(aiBtn)aiBtn.onclick=function(){return laadConcept(true);};

    var vBtn=ge('km-intro-versie');
    if(vBtn)vBtn.onclick=function(){
      if(conceptBezig)return;
      var tekst=(ge('km-intro-tekst').value||'').trim();
      if(!tekst){melding('err','Vul de overeenkomsttekst in.');return;}
      if(hv&&tekst===(hv.tekst||'').trim()){melding('err','De tekst is niet gewijzigd; er is geen nieuwe versie nodig.');return;}
      var openPunten=(tekst.match(/\[in te vullen:/g)||[]).length;
      if(openPunten&&!confirm('De tekst bevat nog '+openPunten+' open punt(en) "[in te vullen: …]". Toch vaststellen?'))return;
      var vraag=hv
        ?'Nieuwe versie vaststellen?\n\nVersie '+hv.versie+' wordt vervangen. Daardoor vervallen:\n- de huidige link naar de onderneming;\n- een eventueel akkoord op versie '+hv.versie+';\n- een eventuele identiteitsvrijgave aan de koper.\n\nDe onderneming moet de nieuwe versie opnieuw beoordelen.'
        :'Versie 1 van de '+(gen?'bemiddelings-/introductiebevestiging':'introductieovereenkomst')+' vaststellen?\n\nU bent zelf verantwoordelijk voor de inhoud; juridische eindvalidatie gebeurt afzonderlijk.';
      if(!confirm(vraag))return;
      linkInGeheugen=null;
      zetConceptBezig(true);
      var klaar=function(){zetConceptBezig(false);};
      actie(vBtn,{actie:'versie',tekst:tekst},'Versie vastgesteld.').then(klaar,klaar);
    };

    // Verzending vastleggen: contactmoment via de bestaande target-route (contact_toevoegen). Dat is het
    // enige bewijs dat de begeleider de link zelf heeft verstuurd; het platform claimt geen bezorging.
    var vzBtn=ge('km-intro-verzonden');
    if(vzBtn)vzBtn.onclick=async function(){
      if(!hv)return;
      var docNaam=gen?'bemiddelings-/introductiebevestiging':'introductieovereenkomst';
      if(!confirm('Vastleggen dat u de '+docNaam+' (versie '+hv.versie+') zelf heeft verstuurd vanuit uw eigen mailprogramma?\n\nHet platform verstuurt zelf niets en kan niet controleren of de e-mail is aangekomen. Dit wordt vastgelegd als contactmoment (nooit zichtbaar voor de koper).'))return;
      melding('',null);
      vzBtn.disabled=true;
      var fout='';
      try{
        var r=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target/'+encodeURIComponent(targetId),{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},cache:'no-store',
          body:JSON.stringify({contact_toevoegen:kmTfVerzendTekst(kaartT,hv.versie)+KM_TF_VERZEND_TOELICHTING})},15000);
        var j=await r.json().catch(function(){return {};});
        if(!(r.ok&&j&&j.ok===true))fout=(j&&j.error)||'De verzending is niet vastgelegd.';
      }catch(e){fout='Geen verbinding — niet bevestigd dat er iets is vastgelegd.';}
      if(!ov.parentNode)return;
      if(fout){vzBtn.disabled=false;melding('err',fout);return;}
      gewijzigd=true;
      await kmHerlaadTargets();
      await laad('Verzending vastgelegd als contactmoment. Het platform heeft geen bezorgbevestiging.');
    };

    var luBtn=ge('km-intro-link-uit');
    if(luBtn)luBtn.onclick=async function(){
      var dagen=parseInt(ge('km-intro-dagen').value,10);
      if(!(dagen>=1&&dagen<=30)){melding('err','Kies een geldigheid van 1 tot en met 30 dagen.');return;}
      if(st.link==='actief'&&!confirm('Een nieuwe link maakt de huidige link ongeldig. Doorgaan?'))return;
      var j=await actie(luBtn,{actie:'link_uitgeven',geldig_dagen:dagen},null);
      if(!j)return;
      if(typeof j.token!=='string'||!j.token){melding('err','De server gaf geen link terug. Trek de link in en maak een nieuwe aan.');await laad();return;}
      linkInGeheugen={link:kmIntroLink(location.origin,WORKER,j.token),versie:j.versie,verloopt_op:j.verloopt_op};
      await laad('Link aangemaakt. Kopieer de link of open een e-mail; hij wordt niet opgeslagen.');
    };
    var liBtn=ge('km-intro-link-in');
    if(liBtn)liBtn.onclick=function(){
      if(!confirm('Link intrekken? De onderneming kan de overeenkomst daarna niet meer openen via deze link.'))return;
      linkInGeheugen=null;
      actie(liBtn,{actie:'link_intrekken'},'Link ingetrokken.');
    };
    var kopBtn=ge('km-intro-kopieer');
    if(kopBtn)kopBtn.onclick=function(){
      var el=ge('km-intro-link');if(!el||!linkInGeheugen)return;
      el.select();
      var klaar=function(){toast('Link gekopieerd.','ok');};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(linkInGeheugen.link).then(klaar,function(){toast('Kopiëren lukte niet; selecteer de link en kopieer handmatig.','err');});
      else{try{document.execCommand('copy');klaar();}catch(e){toast('Kopiëren lukte niet; selecteer de link en kopieer handmatig.','err');}}
    };
    var mailBtn=ge('km-intro-mail');
    if(mailBtn)mailBtn.onclick=function(){
      if(!linkInGeheugen)return;
      var naam=(ge('km-intro-cnaam')||{}).value||contact.naam||'';
      var email=(ge('km-intro-cemail')||{}).value||contact.email||'';
      kmOpenMailprogramma(kmIntroMailto(email.trim(),naam.trim(),linkInGeheugen.link,linkInGeheugen.verloopt_op,(S.kmMandaat&&S.kmMandaat.begeleider_naam)||'',gen));
    };

    var cBtn=ge('km-intro-contact');
    if(cBtn)cBtn.onclick=function(){
      var email=ge('km-intro-cemail').value.trim();
      if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){melding('err','Ongeldig e-mailadres.');return;}
      actie(cBtn,{actie:'contact',naam:ge('km-intro-cnaam').value.trim(),email:email},'Contactgegevens opgeslagen.');
    };

    var tChk=ge('km-teaser-akkoord'),tBtn=ge('km-teaser-opslaan');
    if(tChk&&tBtn)tChk.onchange=function(){tBtn.disabled=!tChk.checked;};
    if(tBtn)tBtn.onclick=function(){
      if(!tChk||!tChk.checked){melding('err','Bevestig eerst dat de teaser geanonimiseerd is.');return;}
      var body={actie:'teaser',goedgekeurd:true};
      var regio=ge('km-teaser-regio').value,sector=ge('km-teaser-sector').value,omzet=ge('km-teaser-omzet').value,mw=ge('km-teaser-mw').value,oms=ge('km-teaser-omschrijving').value.trim();
      if(regio)body.regio=regio;
      if(sector)body.sector=sector;
      if(omzet)body.omzetklasse=omzet;
      if(mw)body.medewerkersklasse=mw;
      if(oms)body.omschrijving=oms;
      if(Object.keys(body).length<=2){melding('err','Vul minstens één teaseronderdeel in.');return;}
      actie(tBtn,body,'Teaser goedgekeurd en opgeslagen.');
    };

    // Productpunt 12: AI-teaservoorstel. Body uitsluitend actie + de gekozen vaste keuzes (nooit naam,
    // omschrijving, notities, contact of codes). Niets opgeslagen of goedgekeurd: een geldig voorstel komt
    // alleen in het omschrijvingsveld, de anonimiteitscontrole gaat uit en goedkeuren blijft de bestaande
    // handmatige actie 'teaser'. Late responses (venster dicht, herrender, of omschrijving/keuzes/vinkje
    // intussen gewijzigd) worden nooit toegepast.
    var taiBtn=ge('km-teaser-ai');
    if(taiBtn)taiBtn.onclick=async function(){
      if(teaserAiBezig)return;
      var velden={regio:'km-teaser-regio',sector:'km-teaser-sector',omzetklasse:'km-teaser-omzet',medewerkersklasse:'km-teaser-mw'};
      var els={},kenmerken={};
      Object.keys(velden).forEach(function(k){els[k]=ge(velden[k]);if(els[k]&&els[k].value)kenmerken[k]=els[k].value;});
      var omsEl=ge('km-teaser-omschrijving'),chkEl=ge('km-teaser-akkoord');
      if(!omsEl||!chkEl)return;
      if(!Object.keys(kenmerken).length){melding('err','Kies eerst minstens één vaste keuze (regio, sector, omzet- of medewerkersklasse) voor een AI-teaservoorstel.');return;}
      if(omsEl.value.trim()&&!confirm('De omschrijving bevat al tekst. Vervangen door een AI-teaservoorstel?\n\nUw tekst wordt niet naar AI gestuurd. Het voorstel is onbevestigd: er wordt niets opgeslagen, goedgekeurd of aan de koper voorgesteld.'))return;
      melding('',null);
      var voor={oms:omsEl.value,chk:chkEl.checked,keuzes:Object.keys(velden).map(function(k){return els[k]?els[k].value:'';}).join('\n')};
      zetTeaserAiBezig(true);
      var r=await kmIntroApi(targetId,Object.assign({actie:'teaser_ai_voorstel'},kenmerken));
      if(!ov.parentNode)return;
      zetTeaserAiBezig(false);
      var v=kmIntroTeaserAiVoorstel(r,kenmerken);
      if(!v){
        var srvFout=r.json&&typeof r.json.error==='string'?r.json.error.slice(0,300):'';
        melding('err',(!r.status?'Geen verbinding — er is geen AI-teaservoorstel geladen.':r.ok?'Het antwoord was geen geldig AI-teaservoorstel en is niet overgenomen.':(srvFout||'Het AI-teaservoorstel is niet beschikbaar.'))
          +' Uw omschrijving en keuzes zijn ongewijzigd; de handmatige teaser blijft beschikbaar.');
        return;
      }
      var zelfde=ge('km-teaser-omschrijving')===omsEl&&ge('km-teaser-akkoord')===chkEl&&Object.keys(velden).every(function(k){return ge(velden[k])===els[k];});
      if(!zelfde||omsEl.value!==voor.oms||chkEl.checked!==voor.chk||Object.keys(velden).map(function(k){return els[k]?els[k].value:'';}).join('\n')!==voor.keuzes){
        melding('err','Het AI-teaservoorstel is niet overgenomen: de omschrijving, keuzes of anonimiteitscontrole zijn intussen gewijzigd of opnieuw geladen. Uw invoer blijft staan.');
        return;
      }
      omsEl.value=v.omschrijving;
      chkEl.checked=false;
      var opslaan=ge('km-teaser-opslaan');if(opslaan)opslaan.disabled=true;
      var info=ge('km-teaser-ai-info');
      if(info){
        info.setAttribute('data-bron','ai');
        info.innerHTML='<b>AI-teaservoorstel geladen — onbevestigd</b> — niet opgeslagen, niet goedgekeurd, niet voorgesteld aan de koper, niet vrijgegeven en niet juridisch goedgekeurd. Controleer en pas de omschrijving zo nodig aan, vink daarna zelf de anonimiteitscontrole opnieuw aan en kies "Teaser goedkeuren".';
        info.style.display='block';
      }
      melding('ok','AI-teaservoorstel geladen in de omschrijving (onbevestigd). Er is niets opgeslagen, goedgekeurd of aan de koper voorgesteld.');
    };
    var tiBtn=ge('km-teaser-intrekken');
    if(tiBtn)tiBtn.onclick=function(){
      if(!confirm('Teaser intrekken? De koper ziet deze kandidaat daarna zonder omschrijving.'))return;
      actie(tiBtn,{actie:'teaser_intrekken'},'Teaser ingetrokken.');
    };

    var vrBtn=ge('km-intro-vrijgeven');
    if(vrBtn)vrBtn.onclick=function(){
      if(!kmMagVrijgeven(S.kmRol,d,st))return;
      if(!confirm('Identiteit vrijgeven aan de koper?\n\nDe koper ziet daarna de bedrijfsnaam en sector van deze onderneming (op basis van het akkoord van '+(st.akkoord.naam||'de onderneming')+' op versie '+hv.versie+'). Wat de koper eenmaal heeft gezien, kan niet worden teruggenomen.'))return;
      actie(vrBtn,{actie:'vrijgeven',inhoud_hash:hv.inhoud_hash},'Identiteit vrijgegeven aan de koper.');
    };

    var eBtn=ge('km-intro-einde');
    if(eBtn)eBtn.onclick=function(){
      var r=reden();if(!r)return;
      if(!confirm('Introductierelatie beëindigen?\n\nDe link en een eventuele vrijgave vervallen en er kunnen geen nieuwe versies meer worden gemaakt. Het bewijs blijft vijf jaar bewaard.'))return;
      linkInGeheugen=null;
      actie(eBtn,{actie:'relatie_einde',reden:r},'Introductierelatie beëindigd.');
    };
    var hBtn=ge('km-intro-hold');
    if(hBtn)hBtn.onclick=function(){
      var r=reden();if(!r)return;
      var aan=!(d.bewaring&&d.bewaring.legal_hold);
      if(!confirm(aan?'Langere bewaring instellen? Alleen het noodzakelijke bewijs wordt langer bewaard, met de opgegeven reden.':'Langere bewaring opheffen? De normale bewaartermijnen gelden dan weer.'))return;
      actie(hBtn,{actie:'legal_hold',aan:aan,reden:r},aan?'Langere bewaring ingesteld.':'Langere bewaring opgeheven.');
    };
    var oBtn=ge('km-intro-opeinde');
    if(oBtn)oBtn.onclick=function(){
      var r=reden();if(!r)return;
      if(!confirm('Einde operationele noodzaak van de contactgegevens vastleggen? Daarna worden ze uiterlijk na zes maanden verwijderd.'))return;
      actie(oBtn,{actie:'operationeel_einde',reden:r},'Einde operationele noodzaak vastgelegd.');
    };
  }

  laad();
}

// ── N-115 · alleen-lezen introductiebewijs bij een gepromoveerd traject ──
// GET /mna/koopmandaat/traject/{code}/introductie — uitsluitend de begeleider van het traject; de
// koper nooit (backend weigert; dit scherm is alleen bereikbaar binnen het begeleiderdashboard).
async function toonTrajectIntroductie(){
  if(!isTussen())return;
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','tr-intro-titel');
  mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:720px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML='<div style="font-size:12px;color:var(--muted)">Laden…</div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  var sluit=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
  ov.addEventListener('click',function(e){if(e.target===ov)sluit();});
  var d=null,status=0;
  try{
    var r=await fetchMetTimeout(WORKER+'/mna/koopmandaat/traject/'+encodeURIComponent(S.code)+'/introductie',{method:'GET',headers:{'x-tussen-key':S.code},cache:'no-store'},15000);
    status=r.status;d=await r.json().catch(function(){return null;});
  }catch(e){d=null;}
  if(!ov.parentNode)return;
  var h='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:.75rem"><div id="tr-intro-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600">Introductieovereenkomst (alleen-lezen)</div><button class="btn-ghost" id="tr-intro-sluit" style="font-size:12px">Sluiten</button></div>';
  if(!d||d.ok!==true){
    h+='<div style="font-size:12px;color:'+(status===404?'var(--muted)':'var(--red)')+'" id="tr-intro-fout"></div>';
    mo.innerHTML=h;
    ge('tr-intro-fout').textContent=status===404?'Er is geen introductieovereenkomst aan dit traject gekoppeld.':((d&&d.error)||'De overeenkomst kon niet worden geladen.');
    ge('tr-intro-sluit').onclick=sluit;
    return;
  }
  var bewijs=Array.isArray(d.bewijs)?d.bewijs:[];
  h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.75rem">Vastgelegd vóór de promotie; bewaard bij de oorspronkelijke target. Promotie start geen nieuwe bewaartermijn.'+(d.relatie_einde_op?' Introductierelatie beëindigd op '+esc(kmDatum(d.relatie_einde_op))+'.':'')+'</div>';
  if(bewijs.length){
    h+='<div style="font-size:12px;color:var(--sub);margin-bottom:.75rem">'+bewijs.map(function(b){
      return '<div style="padding:.3rem 0;border-top:1px solid var(--border)">'+esc(kmDatum(b.op,true))+' &middot; '+esc(KM_INTRO_SOORT[b.soort]||b.soort)+(b.versie?' (versie '+esc(String(b.versie))+')':'')+(b.soort==='akkoord'&&b.naam?' &middot; '+esc(b.naam):'')+'</div>';
    }).join('')+'</div>';
  }
  var versies=Array.isArray(d.versies)?d.versies.slice().reverse():[];
  h+=versies.map(function(v,i){
    var p=v.partijen||{};
    return '<div style="margin-top:.75rem"><div style="font-size:12px;color:var(--sub);margin-bottom:.3rem"><b>Versie '+esc(String(v.versie))+'</b>'+(v.status==='actief'?'':' (vervangen)')+' &middot; '+esc(kmDatum(v.aangemaakt_op,true))+' &middot; '+esc(p.target_naam||'—')+' / '+esc(p.geselecteerde_koper||'—')+'</div>'
      +'<div class="tr-intro-tekst" data-i="'+i+'" style="white-space:pre-wrap;font-size:12px;color:var(--mid);background:var(--card);border:1px solid var(--border);border-radius:6px;padding:.6rem .75rem;max-height:240px;overflow-y:auto"></div></div>';
  }).join('');
  mo.innerHTML=h;
  mo.querySelectorAll('.tr-intro-tekst').forEach(function(el){var v=versies[Number(el.dataset.i)];el.textContent=(v&&v.tekst)||'';});
  ge('tr-intro-sluit').onclick=sluit;
}

function toonKmNieuwTargetModal(){toonKmTargetFormulier(null);}

// Targetformulier (generieke targetflow): nieuw = POST …/target met targetflow 'generiek'; bewerken =
// targetflow-actie 'bewerken' met uitsluitend de gewijzigde velden. Contactnaam/-e-mail zijn dezelfde
// bron als het contact in de introductiebevestiging (intro_contact_*), dus geen dubbele invoer.
function toonKmTargetFormulier(t){
  var nieuw=!t;
  var huidig=nieuw?{}:kmTfHuidig(t);
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.id='km-target-modal';mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','km-target-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:560px;width:100%;max-height:90vh;overflow-y:auto';
  var kop='font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:1rem 0 .4rem';
  var veld=function(v){
    if(v.opties)return '<div class="f" style="margin-bottom:.6rem"><label for="kmt-'+v.k+'">'+esc(v.label)+'</label><select id="kmt-'+v.k+'">'+v.opties.map(function(o){return '<option value="'+esc(o[0])+'"'+((huidig[v.k]||'')===o[0]?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></div>';
    if(v.meerregelig)return '<div class="f" style="margin-bottom:.6rem"><label for="kmt-'+v.k+'">'+esc(v.label)+'</label><textarea id="kmt-'+v.k+'" rows="2" maxlength="'+v.max+'"'+(v.placeholder?' placeholder="'+esc(v.placeholder)+'"':'')+' style="width:100%;font-family:inherit">'+esc(huidig[v.k]||'')+'</textarea>'+(v.hint?'<div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(v.hint)+'</div>':'')+'</div>';
    return '<div class="f" style="margin-bottom:.6rem"><label for="kmt-'+v.k+'">'+esc(v.label)+(v.verplicht?' <span style="color:var(--red)">*</span>':'')+'</label>'
      +'<input type="'+(v.type||'text')+'" id="kmt-'+v.k+'" maxlength="'+v.max+'"'+(v.placeholder?' placeholder="'+esc(v.placeholder)+'"':'')+' value="'+esc(huidig[v.k]||'')+'">'
      +(v.hint?'<div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(v.hint)+'</div>':'')+'</div>';
  };
  var groep=function(g){return KM_TF_VELDEN.filter(function(v){return v.groep===g;}).map(veld).join('');};
  mo.innerHTML='<div id="km-target-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.3rem">'+(nieuw?'Potentiële target toevoegen':'Gegevens bewerken &mdash; '+esc(t.naam))+'</div>'
    +'<div style="font-size:11px;color:var(--muted);line-height:1.6">'+(nieuw?'Nieuwe targets volgen de generieke targetflow: eigen voortgang, voorstellen aan de koper, interesse, match en daarna pas promotie. ':(kmTfIsGeneriek(t)?'':'Bestaande flow: bewerken verandert de flow niet. '))+'Alle gegevens hieronder zijn intern; de koper ziet ze nooit.</div>'
    +'<div style="'+kop+'">Onderneming</div>'+groep('onderneming')
    +'<div style="'+kop+'">Contactpersoon bij de onderneming</div>'
    +'<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">Dezelfde contactpersoon als voor de link naar de bevestiging (één bron). Nooit zichtbaar voor de koper, ook niet na vrijgave.</div>'+groep('contact')
    +'<div style="'+kop+'">Eerste benadering</div>'+groep('benadering')
    +'<div style="'+kop+'">Longlist en shortlist</div>'
    +'<div style="font-size:11px;color:var(--muted);margin-bottom:.4rem">Alleen intern: de koper ziet deze gegevens niet. Het platform benadert nooit automatisch een kandidaat.</div>'+groep('kandidatenlijst')
    +(nieuw?'<div style="'+kop+'">Start</div>'
      +'<div class="f" style="margin-bottom:.6rem"><label for="kmt-status">Startstatus</label><select id="kmt-status">'+KM_TF_START_STATUS.map(function(s){return '<option value="'+s+'">'+esc(KM_STATUS_LABEL[s])+'</option>';}).join('')+'</select></div>'
      +'<div class="f" style="margin-bottom:.6rem"><label for="kmt-notities">Eerste notitie (optioneel, nooit zichtbaar voor de koper)</label><textarea id="kmt-notities" rows="2" maxlength="5000" style="width:100%;font-family:inherit"></textarea></div>':'')
    +'<div id="kmt-err" role="alert" style="display:none;color:var(--red);font-size:12px;margin:.5rem 0 .75rem"></div>'
    +'<div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn-ghost" id="kmt-ann">Annuleren</button><button class="btn" id="kmt-ok">'+(nieuw?'Toevoegen':'Opslaan')+'</button></div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  var sluit=function(){if(ov.parentNode)ov.parentNode.removeChild(ov);};
  ov.addEventListener('click',function(e){if(e.target===ov)sluit();});
  ge('kmt-ann').onclick=sluit;
  var bezig=false;
  ge('kmt-ok').onclick=async function(){
    if(bezig)return;
    var btn=this,errEl=ge('kmt-err');
    var fout=function(tekst){errEl.textContent=tekst;errEl.style.display='block';};
    errEl.style.display='none';
    var w={};
    KM_TF_VELDEN.forEach(function(v){var el=ge('kmt-'+v.k);w[v.k]=el?String(el.value||'').trim():'';});
    var ongeldig=kmTfValideer(w);
    if(ongeldig){fout(ongeldig);return;}
    var body=nieuw?kmTfAanmaakBody(w,ge('kmt-status').value,ge('kmt-notities').value.trim()):kmTfBewerkBody(huidig,w);
    if(!body){fout('Er is niets gewijzigd.');return;}
    bezig=true;btn.disabled=true;btn.textContent=nieuw?'Toevoegen...':'Opslaan...';
    var r;
    if(nieuw){
      r=await fetchMetTimeout(WORKER+'/mna/koopmandaat/'+encodeURIComponent(S.code)+'/target',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(body),cache:'no-store'},15000)
        .then(function(x){return x.json().catch(function(){return {};}).then(function(j){j=j||{};return {ok:x.ok&&j.ok===true&&!!j.id,status:x.status,json:j};});})
        .catch(function(){return {ok:false,status:0,json:{}};});
    }else r=await kmTfApi(t.id,body);
    bezig=false;
    if(r.ok){sluit();toast(nieuw?'Target toegevoegd (generieke targetflow).':'Gegevens opgeslagen.','ok');kmRefresh();return;}
    btn.disabled=false;btn.textContent=nieuw?'Toevoegen':'Opslaan';
    fout(kmTfFoutTekst(r)+(r.status===409?' Sluit dit venster en ververs het scherm voor de actuele gegevens.':''));
  };
}

// KVM-082: feedback-/bugmelding (bestaande route /mna/feedback), ook bereikbaar vanuit de welkomstkaart; zelfde modal als in het begeleider-dashboard.
function kvmFeedbackModal(scherm){
    if(document.getElementById('feedback-modal-titel'))return; // al open: geen tweede modal met dubbele id's
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','feedback-modal-titel');mo.style.cssText='max-height:90vh;overflow-y:auto;background:var(--panel);border-radius:10px;padding:2rem;max-width:480px;width:100%';
    mo.innerHTML='<div id="feedback-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:.5rem">&#128172; Feedback of een bug melden</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1rem">Kort omschrijven wat je zag en wat je verwachtte.</div>'
      +'<textarea id="fb-tekst" rows="6" style="width:100%;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:9px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;resize:vertical" placeholder="Wat zag je en wat verwachtte je?"></textarea>'
      +'<div id="fb-err" style="display:none;color:#e05252;font-size:12px;margin-top:.5rem"></div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:1rem">'
      +'<button id="fb-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'
      +'<button id="fb-ok" style="background:var(--gold);color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">Versturen</button>'
      +'</div>';
    ov.appendChild(mo);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('fb-ann').onclick=function(){document.body.removeChild(ov);};
    document.getElementById('fb-ok').onclick=async function(){
      var btn=this;var tekst=document.getElementById('fb-tekst').value.trim();var errEl=document.getElementById('fb-err');
      if(!tekst){errEl.textContent='Vul een omschrijving in.';errEl.style.display='block';return;}
      btn.disabled=true;btn.textContent='Versturen...';
      try{
        var r=await fetch(WORKER+'/mna/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,bericht:tekst,scherm:scherm||'begeleider-dashboard'})});
        var d=await r.json();
        if(d.ok){mo.innerHTML='<div style="text-align:center;padding:1rem 0"><div style="font-size:2rem;margin-bottom:.75rem">&#10003;</div><div style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.5rem">Bedankt!</div><div style="font-size:13px;color:var(--mid)">Je melding is verstuurd. Bedankt.</div><button id="fb-sluit" style="margin-top:1.25rem;background:var(--gold);color:#fff;border:none;padding:8px 20px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">Sluiten</button></div>';document.getElementById('fb-sluit').onclick=function(){document.body.removeChild(ov);};}
        else{errEl.textContent='Fout: '+(d.error||'onbekend');errEl.style.display='block';btn.disabled=false;btn.textContent='Versturen';}
      }catch(e){errEl.textContent='Verbindingsfout.';errEl.style.display='block';btn.disabled=false;btn.textContent='Versturen';}
    };
  }

// KVM-082 (V-054): publieke, veilige architectuurvisual naast de login. Uitsluitend algemene platformonderdelen die ook op de publieke site staan;
// geen statussen, percentages, compliance-claims, interne gegevens of Gemini. Rolgebonden inhoud volgt pas na inloggen (kvmWelkomHtml).
function kvmLoginVisual(){
  var kaart=function(x,y,t,o){return '<g><rect x="'+x+'" y="'+y+'" width="132" height="44" rx="8" fill="#0f2747" stroke="#22d3ee" stroke-opacity=".55"/><text x="'+(x+66)+'" y="'+(y+19)+'" text-anchor="middle" fill="#e6f1ff" font-size="12" font-weight="600">'+t+'</text><text x="'+(x+66)+'" y="'+(y+34)+'" text-anchor="middle" fill="#8fb3d9" font-size="10">'+o+'</text></g>';};
  return '<style>.wrap.narrow.kvm-login-wrap{max-width:1080px}.kvm-login-visual{min-width:0}@media(max-width:940px){.kvm-login-wrap .kvm-login-visual{order:2;flex-basis:100%!important;width:100%}.kvm-login-wrap>.kvm-login-rij+div{position:static!important;flex-wrap:wrap;gap:8px;margin-top:24px}}</style><div class="kvm-login-visual" role="img" aria-label="Overzicht van het platform: partijen, dataroom en fases, analyse en waardering, documenten" style="flex:1 1 380px;max-width:520px;background:linear-gradient(160deg,#0a1b33,#0d2a4d);border:1px solid rgba(34,211,238,.35);border-radius:14px;padding:1.25rem">'
    +'<div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#22d3ee;margin-bottom:.35rem">Koers voor Morgen</div>'
    +'<div style="font-family:Playfair Display,serif;font-size:1.25rem;color:#e6f1ff;font-weight:600;margin-bottom:.9rem">Eén omgeving voor het hele overnametraject</div>'
    +'<svg viewBox="0 0 420 250" width="100%" style="display:block" font-family="IBM Plex Sans,sans-serif">'
    +'<g stroke="#22d3ee" stroke-opacity=".45" stroke-width="1.2" fill="none"><path d="M66 66 V96 M210 66 V96 M354 66 V96"/><path d="M66 96 H354"/><path d="M210 96 V120"/><path d="M66 164 V186 M210 164 V186 M354 164 V186"/><path d="M66 186 H354"/></g>'
    +kaart(0,22,'Verkoper','eigen dossier')+kaart(144,22,'Koper','vrijgegeven inzage')+kaart(288,22,'Adviseur','regie en begeleiding')
    +kaart(144,120,'Platform','één dossier, vaste fases')
    +kaart(0,196,'Dataroom','documenten per fase')+kaart(144,196,'Analyse','AI-signalen, waardering')+kaart(288,196,'Documenten','NDA, LoI, memorandum')
    +'</svg>'
    +'<div style="font-size:12px;color:#8fb3d9;line-height:1.6;margin-top:.75rem">Iedere rol ziet na het inloggen alleen wat voor die rol is bedoeld.</div>'
    +'</div>';
}

function renderLogin(){
  return '<div class="wrap narrow kvm-login-wrap anim" style="padding-top:3rem">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+'</div>'
    +'<a href="index.html" style="font-size:11px;color:var(--muted);text-decoration:none">&#8592; Terug naar home</a></div>'
    +'<div class="kvm-login-rij" style="min-height:60vh;display:flex;align-items:center;justify-content:center;gap:2rem;flex-wrap:wrap">'
    +kvmLoginVisual()
    +'<div class="panel" style="max-width:420px;width:100%">'
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600;margin-bottom:.3rem">M&amp;A Begeleiding</div>'
    +'<div style="font-size:13px;color:var(--muted);line-height:1.65;margin-bottom:1.5rem">Voer uw toegangscode in. U ontvangt uw persoonlijke code van uw adviseur.</div>'
    +'<div class="f" style="margin-bottom:.75rem"><label for="l-code">Toegangscode</label>'
    +'<input type="text" id="l-code" placeholder="" style="text-transform:uppercase;letter-spacing:.15em;font-size:1.2rem;text-align:center;font-family:IBM Plex Mono,monospace" maxlength="10" autocomplete="off"></div>'
    +'<div id="l-err" style="color:var(--red);font-size:12px;margin-bottom:.75rem;display:none">Code niet gevonden. Controleer uw code of neem contact op met uw adviseur.</div>'
    +'<div id="l-load" style="color:var(--muted);font-size:12px;margin-bottom:.75rem;display:none">Laden...</div>'
    +'<div style="display:flex;gap:10px"><button class="btn-ghost" onclick="window.location.href=\'index.html\'">Terug</button><button class="btn" id="l-btn">Inloggen</button></div>'
    +'<div style="margin-top:1rem;padding:.75rem 1rem;background:rgba(26,122,94,.07);border:1px solid rgba(26,122,94,.2);border-radius:6px;font-size:11px;color:var(--mid);line-height:1.7">&#128274; <strong style="color:var(--head)">Beveiliging & privacy</strong><br>Uw verbinding is versleuteld (HTTPS). Gegevens opgeslagen bij Cloudflare binnen de Europese Unie (EU-jurisdictie). Toegang alleen met uw persoonlijke code. Geen gegevensverkoop aan derden. <a href="privacy.html" style="color:var(--teal)">Privacyverklaring</a> &middot; Voorwaarden voor <a href="voorwaarden.html" style="color:var(--teal)">verkopers &amp; kopers</a> &middot; <a href="platformvoorwaarden.html" style="color:var(--teal)">adviseurs</a></div>'
    +'<div style="margin-top:1.25rem;font-size:11px;color:var(--muted);padding-top:1rem;border-top:1px solid var(--border)">Code ontvangen via uw adviseur.</div>'
    +'<div style="margin-top:.5rem;font-size:10px;color:var(--muted);display:flex;align-items:center;gap:5px">&#128274; Sessie verloopt automatisch na 8 uur inactiviteit. Max. 10 inlogpogingen per sessie.</div>'
    +'</div></div>'
    +'<div style="position:fixed;bottom:1.25rem;left:1.5rem;right:1.5rem;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none">'
    +'<div style="pointer-events:auto"><span style="font-size:11px;color:var(--muted)">'+BRAND.platform+' '+BRAND.suffix+' &middot; &copy; '+new Date().getFullYear()+' '+BRAND.bedrijf+' Alle rechten voorbehouden.</span></div>'
    +'<div style="pointer-events:auto;text-align:right"><a href="privacy.html" style="font-size:11px;color:var(--muted);text-decoration:none">Privacyverklaring</a> &middot; <a href="voorwaarden.html" style="font-size:11px;color:var(--muted);text-decoration:none">Voorwaarden verkopers/kopers</a> &middot; <a href="platformvoorwaarden.html" style="font-size:11px;color:var(--muted);text-decoration:none">Voorwaarden adviseurs</a></div>'
    +'</div>'
    +'</div>';
}

// Gefaseerde koper-toegang: vrijgegeven categorieën uit het traject lezen.
// N-103 (1 okt 2026): zelfde regel als de backend (fail-closed) — niets ingesteld (null) betekent
// "nog niets vrijgegeven", nooit meer "alles vrij". Array = alleen die fase_id's.
function koperCatsVan(t){
  if(!t || t.koper_categorieen==null) return [];
  try{ var c=JSON.parse(t.koper_categorieen); return Array.isArray(c)?c:[]; }catch(e){ return []; }
}

// Modal: begeleider vinkt per DD-categorie aan wat de koper mag inzien
function toonKoperToegangModal(app, naOpslaan){
  var t=S.traject||{};
  var fases=(window.FASES&&FASES.length)?FASES:[];
  var huidige=koperCatsVan(t);
  // N-103: alleen wat expliciet is vrijgegeven staat aangevinkt (niets ingesteld = niets aangevinkt).
  var voorGeselecteerd = huidige;
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','kopertoegang-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:520px;width:100%;max-height:90vh;overflow-y:auto';
  var rijen=fases.map(function(f){
    var aan=voorGeselecteerd.indexOf(f.id)>=0;
    return '<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--border);border-radius:7px;margin-bottom:7px;cursor:pointer;font-size:13px;color:var(--sub)">'
      +'<input type="checkbox" class="kt-cat" value="'+f.id+'"'+(aan?' checked':'')+' style="width:16px;height:16px;accent-color:var(--teal)">'
      +'<span style="font-weight:600;color:#8a8880;min-width:24px">'+esc(f.num||'')+'</span><span>'+esc(f.title||f.id)+'</span></label>';
  }).join('');
  mo.innerHTML='<div id="kopertoegang-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#128275; Koper-toegang per categorie</div>'
    +'<div style="font-size:12px;color:#8a8880;margin-bottom:1rem">Vink aan welke DD-categorieën de koper mag inzien (velden én documenten). De koper ziet uitsluitend wat hier is vrijgegeven.</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:.85rem"><button id="kt-alles" style="background:transparent;border:1px solid #c8c5bc;padding:5px 12px;border-radius:6px;cursor:pointer;font-size:12px">Alles</button><button id="kt-niets" style="background:transparent;border:1px solid #c8c5bc;padding:5px 12px;border-radius:6px;cursor:pointer;font-size:12px">Niets</button></div>'
    +rijen
    +'<div id="kt-err" style="display:none;color:#e05252;font-size:12px;margin:.5rem 0"></div>'
    +'<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:1rem">'
    +'<button id="kt-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:13px">Annuleren</button>'
    +'<button id="kt-ok" style="background:#1a7a5e;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600">Opslaan</button>'
    +'</div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('kt-ann').onclick=function(){document.body.removeChild(ov);};
  document.getElementById('kt-alles').onclick=function(){mo.querySelectorAll('.kt-cat').forEach(function(c){c.checked=true;});};
  document.getElementById('kt-niets').onclick=function(){mo.querySelectorAll('.kt-cat').forEach(function(c){c.checked=false;});};
  document.getElementById('kt-ok').onclick=async function(){
    var btn=this;btn.disabled=true;btn.textContent='Opslaan...';
    var errEl=document.getElementById('kt-err');errEl.style.display='none';
    var cats=Array.prototype.slice.call(mo.querySelectorAll('.kt-cat:checked')).map(function(c){return c.value;});
    async function verstuur(force){
      var url=WORKER+'/mna/koper-categorieen/'+S.traject.id+(force?'?force=1':'');
      return fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify({categorieen:cats})}).then(function(x){return x.json();}).catch(function(){return{};});
    }
    var r=await verstuur(false);
    if(r.nda_niet_getekend){
      // N-151: met force wordt alleen de keuze vastgelegd; de server geeft de koper pas toegang na een geldige NDA.
      if(confirm('Er is nog geen geldig ondertekende NDA van de koper.\n\nU kunt de categorieën nu al vastleggen; de koper krijgt pas toegang zodra de NDA geldig is ondertekend (door de koper op het platform, via Signhost, of met een ondertekend bestand bij het tekenen). Vastleggen?')){ r=await verstuur(true); }
      else { btn.disabled=false;btn.textContent='Opslaan';return; }
    }
    if(r.ok){
      S.traject.koper_categorieen=JSON.stringify(cats);
      S.traject.koper_vrijgegeven=cats.length?1:0;
      secAuditLog('koper_categorieen_bijgewerkt',{aantal:cats.length});
      document.body.removeChild(ov);
      toast(cats.length?('Koper-toegang bijgewerkt ('+cats.length+' categorie'+(cats.length===1?'':'ën')+')'):'Koper-toegang volledig ingetrokken','ok');
      if(typeof naOpslaan==='function') naOpslaan(); else renderBegeleiderDashboard(app);
    } else { errEl.style.display='block';errEl.textContent=r.error||'Fout bij opslaan';btn.disabled=false;btn.textContent='Opslaan'; }
  };
}

function toonGroepsstructuurModal(app){
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','groepsstructuur-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:520px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML='<div id="groepsstructuur-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#127970; Groepsstructuur</div>'
    +'<div style="font-size:12px;color:#8a8880;margin-bottom:1rem">Betreft dit traject een holding met meerdere werkmaatschappijen? Registreer hier de aparte entiteiten — documenten van deze bedrijven worden dan niet meer afgewezen als "ander bedrijf", en blijven traceerbaar in de dataroom.</div>'
    +'<div id="gs-lijst" style="margin-bottom:1rem;font-size:13px;color:#8a8880;font-style:italic">Laden...</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:.5rem">'
    +'<input type="text" id="gs-naam" placeholder="Naam entiteit" style="flex:2;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="gs-kvk" placeholder="KvK (optioneel)" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<button id="gs-toevoegen" style="background:#1a7a5e;color:#fff;border:none;padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600;white-space:nowrap">+ Toevoegen</button>'
    +'</div>'
    +'<label style="display:flex;align-items:flex-start;gap:6px;font-size:11px;color:var(--muted);margin-bottom:1rem;cursor:pointer">'
    +'<input type="checkbox" id="gs-holding" style="margin-top:2px">'
    +'<span>Dit is de overkoepelende <strong>holding</strong>, niet een werkmaatschappij — bijv. bij het toevoegen van de holding zelf naast de werkmaatschappijen. De holding telt niet apart mee in het groepstotaal (haar eigen jaarrekening is in Nederland vrijwel altijd al de geconsolideerde jaarrekening, die werkmaatschappijen dus al bevat).</span>'
    +'</label>'
    +'<div id="gs-err" style="display:none;color:#e05252;font-size:12px;margin:.5rem 0"></div>'
    +'<div style="display:flex;justify-content:flex-end;margin-top:1rem">'
    +'<button id="gs-sluiten" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:13px">Sluiten</button>'
    +'</div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('gs-sluiten').onclick=function(){document.body.removeChild(ov);};

  async function laadLijst(){
    var lijstEl=document.getElementById('gs-lijst');
    lijstEl.textContent='Laden...';
    var rows=await fetch(WORKER+'/mna/entiteiten/'+S.code).then(function(r){return r.json();}).catch(function(){return [];});
    if(!rows||!rows.length){lijstEl.innerHTML='<span style="font-style:italic">Nog geen entiteiten geregistreerd — dit traject wordt behandeld als één bedrijf.</span>';return;}
    lijstEl.style.fontStyle='normal';
    lijstEl.innerHTML=rows.map(function(r){
      var holdingBadge=r.rol==='holding'?' <span style="font-size:9px;font-weight:700;color:var(--gold-dark);background:var(--gold-bg);border-radius:8px;padding:1px 6px;margin-left:4px" title="Telt niet apart mee in het groepstotaal">HOLDING</span>':'';
      return '<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--border);border-radius:7px;margin-bottom:6px">'
        +'<div style="flex:1"><div style="font-size:13px;color:var(--sub)">'+esc(r.naam)+holdingBadge+'</div>'+(r.kvk?'<div style="font-size:11px;color:var(--muted)">KvK '+esc(r.kvk)+'</div>':'')+'</div>'
        +'<button class="gs-verwijder" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid #c8c5bc;color:#e05252;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Verwijderen</button>'
        +'</div>';
    }).join('');
    lijstEl.querySelectorAll('.gs-verwijder').forEach(function(btn){
      btn.onclick=async function(){
        await fetch(WORKER+'/mna/entiteiten/'+S.code,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify({actie:'verwijderen',id:btn.dataset.id})});
        laadLijst();
      };
    });
  }
  document.getElementById('gs-toevoegen').onclick=async function(){
    var btn=this;var naamEl=document.getElementById('gs-naam');var kvkEl=document.getElementById('gs-kvk');var errEl=document.getElementById('gs-err');var holdingEl=document.getElementById('gs-holding');
    errEl.style.display='none';
    var naam=naamEl.value.trim();
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    btn.disabled=true;btn.textContent='...';
    var r=await fetch(WORKER+'/mna/entiteiten/'+S.code,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify({naam:naam,kvk:kvkEl.value.trim(),rol:holdingEl.checked?'holding':'werkmaatschappij'})}).then(function(x){return x.json();}).catch(function(){return {};});
    btn.disabled=false;btn.textContent='+ Toevoegen';
    if(r.ok){naamEl.value='';kvkEl.value='';holdingEl.checked=false;laadLijst();}
    else{errEl.textContent=r.error||'Fout bij opslaan';errEl.style.display='block';}
  };
  laadLijst();
}

// Partnerregister: partners eenmalig vastleggen (naam, leeftijd, veranderbereidheid,
// opvolgingskandidaat, gekoppelde entiteiten, omzet incl. onderliggend team) i.p.v. deze vragen
// per entiteit te herhalen — dezelfde partner kan bij meerdere werkmaatschappijen horen (Marcel,
// 25 juli 2026). Additief: de bestaande per-entiteit velden (leeftijd/veranderbereidheid/opvolging/
// omzet per partner) blijven ongewijzigd staan — geen dataverlies, geen gok naar wie welke oude
// waarde was. "Omzet die aan de partner hangt" is bewust incl. onderliggend team, niet alleen zijn
// eigen declarabele productie — bij vertrek van de partner is dát het omzetrisico voor de koper.
function toonPartnersModal(app){
  var pt=getPartnerTerm();
  var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','partners-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:1.75rem;max-width:560px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML='<div id="partners-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#129489;&#8205;&#128188; '+esc(pt.titel)+'</div>'
    +'<div style="font-size:12px;color:#8a8880;margin-bottom:1rem">Leg elke '+esc(pt.enkel)+' één keer vast, ook als deze bij meerdere entiteiten werkt. "Omzet die aan de '+esc(pt.enkel)+' hangt" is de omzet incl. het onderliggend team — het bedrag dat risico loopt als deze '+esc(pt.enkel)+' vertrekt, niet alleen zijn eigen declarabele productie.</div>'
    +'<div id="pt-reconciliatie"></div>'
    +'<div id="pt-lijst" style="margin-bottom:1rem;font-size:13px;color:#8a8880;font-style:italic">Laden...</div>'
    +'<div style="border-top:1px solid #e5e2d8;padding-top:.85rem;margin-top:.5rem">'
    +'<div id="pt-bewerk-status" style="display:none;font-size:12px;color:#1a7a5e;font-weight:600;margin-bottom:6px"></div>'
    +'<div style="display:flex;gap:8px;margin-bottom:6px">'
    +'<input type="text" id="pt-naam" placeholder="Naam '+esc(pt.enkel)+'" style="flex:2;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="pt-leeftijd" placeholder="Leeftijd" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:6px">'
    +'<input type="text" id="pt-verandering" placeholder="Veranderbereidheid" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="pt-opvolging" placeholder="Opvolgingskandidaat" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'<input type="text" id="pt-omzet" placeholder="Omzet incl. team (€)" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px">'
    +'</div>'
    +(isMaatschap()?'<div style="display:flex;gap:8px;margin-bottom:6px"><input type="text" id="pt-winstaandeel" placeholder="Winstaandeel deze maat (%)" style="flex:1;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-size:13px"></div>':'')
    +'<div id="pt-entiteiten" style="font-size:12px;color:#8a8880;margin-bottom:8px">Gekoppelde entiteiten: <span style="font-style:italic">laden...</span></div>'
    +'<button id="pt-toevoegen" style="background:#1a7a5e;color:#fff;border:none;padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px;font-weight:600">+ Toevoegen</button>'
    +'<button id="pt-annuleren" style="display:none;margin-left:8px;background:transparent;border:1px solid #c8c5bc;padding:7px 14px;border-radius:6px;cursor:pointer;font-size:13px">Annuleren</button>'
    +'</div>'
    +'<div id="pt-err" style="display:none;color:#e05252;font-size:12px;margin:.5rem 0"></div>'
    +'<div style="display:flex;justify-content:flex-end;margin-top:1rem">'
    +'<button id="pt-sluiten" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:13px">Sluiten</button>'
    +'</div>';
  ov.appendChild(mo);document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
  document.getElementById('pt-sluiten').onclick=function(){document.body.removeChild(ov);};

  async function laadEntiteitenCheckboxen(){
    var rows=(S._entiteiten&&S._entiteiten.length)?S._entiteiten:await fetch(WORKER+'/mna/entiteiten/'+S.code).then(function(r){return r.json();}).catch(function(){return [];});
    var el=document.getElementById('pt-entiteiten');
    if(!rows||!rows.length){el.innerHTML='Gekoppelde entiteiten: <span style="font-style:italic">geen entiteiten geregistreerd — deze '+esc(getPartnerTerm().enkel)+' geldt dan voor het hele traject.</span>';return;}
    el.innerHTML='Gekoppelde entiteiten:<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:4px">'
      +rows.map(function(r){return '<label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="pt-ent-chk" value="'+esc(r.id)+'"> '+esc(r.naam)+'</label>';}).join('')
      +'</div>';
    if(ptBewerk)ptZetChecks(ptBewerk.ids);
  }

  // Bewerken (productpunt 18, 13 okt 2026): hetzelfde formulier, voorgevuld uit de laatst gelezen
  // rij; opslaan stuurt het bestaande id naar dezelfde POST (backend: update van die rij, 404 bij
  // onbekend id). Geen verwijderen + opnieuw aanmaken, geen nieuwe route. Entiteit-id's zonder
  // checkbox en het winstaandeel zonder invoerveld gaan ongewijzigd mee terug, zodat bewerken geen
  // koppeling of waarde stil wist. Een antwoord telt alleen voor dezelfde sessie (S), code en rol en
  // een formulier dat nog in beeld is; succes alleen na HTTP 2xx met ok:true en hetzelfde id, daarna
  // wordt de lijst opnieuw van de server gelezen. Een intussen gestarte nieuwere bewerking blijft staan.
  var ptBewerk=null,ptRijen=[],ptLaadNr=0,ptKnop=document.getElementById('pt-toevoegen');
  var PT_VELDEN=[['pt-naam','naam'],['pt-leeftijd','leeftijd'],['pt-verandering','veranderbereidheid'],['pt-opvolging','opvolgingskandidaat'],['pt-omzet','omzet_incl_team'],['pt-winstaandeel','winstaandeel_pct']];
  function ptChecks(){return Array.prototype.slice.call(document.querySelectorAll('.pt-ent-chk'));}
  function ptZetChecks(ids){ptChecks().forEach(function(c){c.checked=ids.indexOf(c.value)>=0;});}
  // Aangevinkte entiteiten plus de oorspronkelijke koppelingen waarvoor geen checkbox in beeld is.
  function ptHuidigeIds(bewerk){
    var chks=ptChecks(),zichtbaar=chks.map(function(c){return c.value;});
    return chks.filter(function(c){return c.checked;}).map(function(c){return c.value;}).concat(bewerk.ids.filter(function(id){return zichtbaar.indexOf(id)<0;}));
  }
  function ptToonModus(){
    var st=document.getElementById('pt-bewerk-status'),an=document.getElementById('pt-annuleren'),btn=document.getElementById('pt-toevoegen');
    if(!st||!an||btn!==ptKnop)return; // modal gesloten of vervangen: nooit een ander formulier aanpassen
    st.style.display=ptBewerk?'block':'none';st.textContent=ptBewerk?'Bewerken: '+ptBewerk.naam:'';
    an.style.display=ptBewerk?'inline-block':'none';
    if(!btn.disabled)btn.textContent=ptBewerk?'Opslaan':'+ Toevoegen';
  }
  function ptVulFormulier(waarden,ids){
    PT_VELDEN.forEach(function(v,i){var el=document.getElementById(v[0]);if(el)el.value=waarden[i];});
    ptZetChecks(ids);
  }
  function ptStartBewerk(id){
    if(!ptKnop.isConnected)return;
    var errEl=document.getElementById('pt-err');errEl.style.display='none';
    var rij=ptRijen.find(function(r){return r&&String(r.id)===id;});
    if(!rij){errEl.textContent='Deze '+pt.enkel+' staat niet meer in de lijst.';errEl.style.display='block';return;}
    // Onopgeslagen invoer van vóór de eerste Bewerken-klik komt terug bij Annuleren.
    var vorig=ptBewerk?ptBewerk.vorig:{waarden:PT_VELDEN.map(function(v){var el=document.getElementById(v[0]);return el?el.value:'';}),ids:ptChecks().filter(function(c){return c.checked;}).map(function(c){return c.value;})};
    ptBewerk={id:rij.id,naam:String(rij.naam==null?'':rij.naam),ids:(Array.isArray(rij.entiteit_ids)?rij.entiteit_ids:[]).map(String),winst:rij.winstaandeel_pct==null?'':String(rij.winstaandeel_pct),vorig:vorig};
    ptVulFormulier(PT_VELDEN.map(function(v){return rij[v[1]]==null?'':String(rij[v[1]]);}),ptBewerk.ids);
    ptToonModus();
  }
  async function ptSlaBewerkingOp(btn){
    var bewerk=ptBewerk,sessie=S,code=S.code,rol=S.rol;
    var errEl=document.getElementById('pt-err');errEl.style.display='none';
    var waarde=function(id){return document.getElementById(id).value.trim();};
    var naam=waarde('pt-naam');
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    var winstEl=document.getElementById('pt-winstaandeel');
    var body={id:bewerk.id,naam:naam,leeftijd:waarde('pt-leeftijd'),veranderbereidheid:waarde('pt-verandering'),opvolgingskandidaat:waarde('pt-opvolging'),omzet_incl_team:waarde('pt-omzet'),winstaandeel_pct:winstEl?winstEl.value.trim():bewerk.winst,entiteit_ids:ptHuidigeIds(bewerk)};
    btn.disabled=true;btn.textContent='...';
    var res=await fetch(WORKER+'/mna/partners/'+code,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify(body)})
      .then(function(x){return x.json().then(function(d){return {http:!!x.ok,status:x.status,d:d&&typeof d==='object'?d:{}};},function(){return {http:!!x.ok,status:x.status,d:{}};});})
      .catch(function(){return {http:false,status:0,d:{}};});
    if(S!==sessie||S.code!==code||S.rol!==rol||!btn.isConnected)return;
    var gelukt=res.http&&res.d.ok===true&&res.d.id===bewerk.id;
    btn.disabled=false;
    if(gelukt){
      // Alleen de bewerking die nog open staat sluiten; een nieuwere bewerking of Annuleren blijft staan.
      if(ptBewerk===bewerk){ptBewerk=null;ptVulFormulier(PT_VELDEN.map(function(){return '';}),[]);}
      ptToonModus();laadLijst();return;
    }
    ptToonModus();
    // Invoer blijft staan; bij een intussen gestarte andere bewerking wordt die niet aangeraakt.
    var fout=res.status===401||res.status===403?'Geen toestemming om deze '+pt.enkel+' te bewerken.':(typeof res.d.error==='string'&&res.d.error)||'Fout bij opslaan';
    errEl.textContent=(ptBewerk!==bewerk?'Opslaan van '+bewerk.naam+' mislukt: ':'')+fout;
    errEl.style.display='block';
  }
  document.getElementById('pt-annuleren').onclick=function(){
    if(!ptBewerk)return;
    var vorig=ptBewerk.vorig;ptBewerk=null;
    ptVulFormulier(vorig.waarden,vorig.ids);
    document.getElementById('pt-err').style.display='none';
    ptToonModus();
  };

  // Audit-fix P1 (25 juli 2026, vijfde ronde): het partnerregister en de oudere, losse DD-velden
  // partner_aantalP/partner_omzetPerP zijn twee niet-gesynchroniseerde databronnen — de waardering
  // leest nog steeds de oude velden (bewust niet automatisch overschreven, zie hierboven "geen
  // gok naar wie welke oude waarde was"). Puur informatieve, niet-blokkerende vergelijking, zodat
  // een afwijking hier zichtbaar is i.p.v. stil te blijven bestaan.
  function toonReconciliatie(rows){
    var el=document.getElementById('pt-reconciliatie');
    if(!rows||!rows.length){el.innerHTML='';return;}
    var aantalRegister=rows.length;
    var omzetRegister=rows.reduce(function(sum,r){return sum+(parseFloat(r.omzet_incl_team)||0);},0);
    var aantalIngevuld=parseFloat(S.data['partner_aantalP'])||null;
    var omzetIngevuld=null;var omzetRaw=S.data['partner_omzetPerP'];
    if(omzetRaw){var n=parseFloat(String(omzetRaw).replace(/[^0-9.,]/g,'').replace(',','.'));if(!isNaN(n))omzetIngevuld=n;}
    var verschillen=[];
    if(aantalIngevuld!==null&&aantalIngevuld!==aantalRegister)verschillen.push('aantal '+pt.meer+': DD-veld zegt '+aantalIngevuld+', register zegt '+aantalRegister);
    if(omzetIngevuld!==null&&Math.abs(omzetIngevuld-omzetRegister)>1)verschillen.push('omzet: DD-veld zegt €'+omzetIngevuld.toLocaleString('nl-NL')+', register (som incl. team) zegt €'+omzetRegister.toLocaleString('nl-NL'));
    if(!verschillen.length){el.innerHTML='';return;}
    el.innerHTML='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:8px 12px;margin-bottom:.85rem;font-size:12px;color:var(--sub)">'
      +'&#9888; Het register met '+esc(pt.meer)+' wijkt af van de ingevulde DD-velden (mensen-fase van de due diligence) — de waardering gebruikt nog steeds de DD-velden, niet dit register. '+esc(verschillen.join('; '))+'. Werk beide bij als één van de twee verouderd is.'
      +'</div>';
  }
  async function laadLijst(){
    var lijstEl=document.getElementById('pt-lijst'),nr=++ptLaadNr,sessie=S,code=S.code;
    lijstEl.textContent='Laden...';
    var rows=await fetch(WORKER+'/mna/partners/'+code).then(function(r){return r.json();}).catch(function(){return [];});
    // Alleen het laatst gestarte leesverzoek, in dezelfde sessie en in deze nog geopende modal, telt.
    if(nr!==ptLaadNr||S!==sessie||S.code!==code||!lijstEl.isConnected)return;
    ptRijen=Array.isArray(rows)?rows:[];
    toonReconciliatie(rows);
    if(!rows||!rows.length){lijstEl.innerHTML='<span style="font-style:italic">Nog geen '+esc(pt.meer)+' geregistreerd.</span>';return;}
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
        +'<button class="pt-bewerk" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid #c8c5bc;color:#1a7a5e;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Bewerken</button>'
        +'<button class="pt-verwijder" data-id="'+esc(r.id)+'" style="background:transparent;border:1px solid #c8c5bc;color:#e05252;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:12px">Verwijderen</button>'
        +'</div>';
    }).join('');
    lijstEl.querySelectorAll('.pt-bewerk').forEach(function(btn){
      btn.onclick=function(){ ptStartBewerk(btn.dataset.id); };
    });
    lijstEl.querySelectorAll('.pt-verwijder').forEach(function(btn){
      btn.onclick=async function(){
        await fetch(WORKER+'/mna/partners/'+S.code,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify({actie:'verwijderen',id:btn.dataset.id})});
        laadLijst();
      };
    });
  }
  document.getElementById('pt-toevoegen').onclick=async function(){
    var btn=this;
    if(ptBewerk)return ptSlaBewerkingOp(btn);
    var naamEl=document.getElementById('pt-naam'),leeftijdEl=document.getElementById('pt-leeftijd'),verEl=document.getElementById('pt-verandering'),opvEl=document.getElementById('pt-opvolging'),omzetEl=document.getElementById('pt-omzet'),winstEl=document.getElementById('pt-winstaandeel');
    var errEl=document.getElementById('pt-err');errEl.style.display='none';
    var naam=naamEl.value.trim();
    if(!naam){errEl.textContent='Naam is verplicht.';errEl.style.display='block';return;}
    var entIds=Array.prototype.slice.call(document.querySelectorAll('.pt-ent-chk:checked')).map(function(c){return c.value;});
    btn.disabled=true;btn.textContent='...';
    var r=await fetch(WORKER+'/mna/partners/'+S.code,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},body:JSON.stringify({naam:naam,leeftijd:leeftijdEl.value.trim(),veranderbereidheid:verEl.value.trim(),opvolgingskandidaat:opvEl.value.trim(),omzet_incl_team:omzetEl.value.trim(),winstaandeel_pct:winstEl?winstEl.value.trim():'',entiteit_ids:entIds})}).then(function(x){return x.json();}).catch(function(){return {};});
    btn.disabled=false;btn.textContent='+ Toevoegen';ptToonModus();
    // Een laat toevoeg-antwoord wist een intussen gestarte bewerking niet.
    if(r.ok){if(!ptBewerk){naamEl.value='';leeftijdEl.value='';verEl.value='';opvEl.value='';omzetEl.value='';if(winstEl)winstEl.value='';document.querySelectorAll('.pt-ent-chk').forEach(function(c){c.checked=false;});}laadLijst();}
    else{errEl.textContent=r.error||'Fout bij opslaan';errEl.style.display='block';}
  };
  laadEntiteitenCheckboxen();
  laadLijst();
}

// Risicoclassificatie per DD-bevinding (23 aug 2026) — begeleider-only, verkoper ziet dit nooit.
// Enums moeten exact overeenkomen met RISICOKLASSEN/MA_ACTIES in backend/worker/02-config-constanten.js
// (de server valideert hier ook tegen, dit is alleen voor de UI).
var RISICOKLASSEN = ['Critical','High','Medium','Low','Info'];
var MA_ACTIES = ['Geen actie','Nader onderzoeken','Prijs aanpassen','Garantie opnemen','Indemnity opnemen','Escrow','CP voor closing','Earn-out','Stop transactie'];
var RISICO_KLEUR = {Critical:'var(--red)',High:'var(--red)',Medium:'var(--gold)',Low:'var(--teal)',Info:'var(--muted)'};

async function laadRisicoBadges(){
  var d=await fetch(WORKER+'/mna/infofase/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
  S._beoordelingen=(d&&d.ok&&d.beoordelingen)||[];
  var perFase={};
  S._beoordelingen.forEach(function(b){
    if(!b.risicoklasse)return;
    perFase[b.fase]=perFase[b.fase]||{};
    perFase[b.fase][b.risicoklasse]=(perFase[b.fase][b.risicoklasse]||0)+1;
  });
  Object.keys(perFase).forEach(function(faseId){
    var el=document.getElementById('bg-risico-badge-'+faseId);
    if(!el)return;
    var hoogste=RISICOKLASSEN.find(function(k){return perFase[faseId][k];});
    var totaal=Object.keys(perFase[faseId]).reduce(function(a,k){return a+perFase[faseId][k];},0);
    if(hoogste)el.innerHTML='<span style="font-size:10px;font-weight:600;padding:2px 7px;border-radius:10px;background:'+RISICO_KLEUR[hoogste]+';color:#fff">'+totaal+' bevinding'+(totaal===1?'':'en')+'</span>';
  });
}

// Vult de closing-checklist-voortgang in de documentflow (de overige 3 niet-ondertekenbare stappen
// — Bieding/Dealvoorstel/SPA — hebben geen betrouwbare "gegenereerd"-status om op te halen: die
// worden pas als documentversie bewaard zodra ze daadwerkelijk verstuurd worden, niet bij het openen
// van het scherm, dus daar blijft de statische tekst uit stapRij() staan).
async function laadDocFlowStatus(){
  var el=document.querySelector('.stap-kaart-status[data-doc="bg-closing-actie"]');
  if(!el)return;
  var d=await fetch(WORKER+'/mna/closing-checklist/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
  if(!d.ok)return;
  var totaal=0,af=0;
  (d.checklist||[]).forEach(function(cat){cat.items.forEach(function(){totaal++;});});
  Object.keys(d.status||{}).forEach(function(k){if(d.status[k]&&d.status[k].aangevinkt)af++;});
  el.innerHTML=af===totaal&&totaal>0
    ?'<span style="color:var(--teal)">&#10003; '+af+' / '+totaal+' afgerond</span>'
    :af>0?'<span style="color:var(--gold-dark)">'+af+' / '+totaal+' afgerond</span>':totaal+' punten — nog niet gestart';
}

// Modal: per DD-fase de standaard rode-vlaggen uit het sectorprofiel (FASES[x].redflags) tonen als
// classificeerbare bevindingen, plus eigen bevindingen kunnen toevoegen. Elke rij is los opslaanbaar
// (categorie+fase is de unieke sleutel in mna_beoordelingen, zie worker/19-info-fases.js).
async function toonRisicoModal(faseId){
  if(S.modules&&S.modules.ai_analyse===false){toast('Module AI-analyse niet actief. Neem contact op via koersvoormorgen.nl.','err');return;}
  var fase=(FASES||[]).find(function(f){return f.id===faseId;});
  if(!fase)return;
  var ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var mo=document.createElement('div');
  mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');
  mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:2rem;max-width:680px;width:100%;max-height:90vh;overflow-y:auto';
  mo.innerHTML='<div style="font-family:Playfair Display,serif;font-size:1.2rem;color:var(--head);font-weight:600;margin-bottom:.4rem">&#128681; Risicobeoordeling &mdash; '+esc(fase.title)+'</div>'
    +'<div style="font-size:11px;color:var(--muted);margin-bottom:1rem">Alleen zichtbaar voor u &mdash; de verkoper ziet dit niet. Risicoklasse en vervolgactie zijn optioneel; laat leeg als u nog geen oordeel heeft (nooit een gok invullen).</div>'
    +'<div id="rk-lijst"></div>'
    +'<div style="border-top:1px solid var(--border);margin-top:1rem;padding-top:1rem">'
    +'<div style="font-size:11px;font-weight:600;color:var(--muted);margin-bottom:6px">+ Eigen bevinding toevoegen</div>'
    +'<div style="display:flex;gap:8px">'
    +'<input type="text" id="rk-nieuw-cat" placeholder="Korte omschrijving van de bevinding" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:8px 10px;font-size:12px;color:var(--sub)">'
    +'<button id="rk-nieuw-toevoegen" class="btn-outline btn-sm" style="font-size:11px">+ Toevoegen</button>'
    +'</div></div>'
    +'<div style="display:flex;justify-content:flex-end;margin-top:1.25rem">'
    +'<button id="rk-sluiten" class="btn-ghost" style="font-size:12px;padding:7px 14px">Sluiten</button>'
    +'</div>';
  ov.appendChild(mo);
  document.body.appendChild(ov);
  document.getElementById('rk-sluiten').onclick=function(){document.body.removeChild(ov);};

  function rijHtml(categorie,b){
    b=b||{};
    var opties=['<option value="">&mdash; geen &mdash;</option>'].concat(RISICOKLASSEN.map(function(k){return '<option value="'+k+'"'+(b.risicoklasse===k?' selected':'')+'>'+k+'</option>';})).join('');
    var actieOpties=['<option value="">&mdash; geen &mdash;</option>'].concat(MA_ACTIES.map(function(a){return '<option value="'+esc(a)+'"'+(b.ma_actie===a?' selected':'')+'>'+esc(a)+'</option>';})).join('');
    var bestaandeAi=null;
    if(b.ai_analyse){try{bestaandeAi=JSON.parse(b.ai_analyse);}catch(e){}}
    return '<div class="rk-rij" data-cat="'+esc(categorie)+'" style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:10px;margin-bottom:8px">'
      +'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px">'
      +'<div style="font-size:12px;color:var(--sub);font-weight:600">'+esc(categorie)+'</div>'
      +'<button class="rk-ai-vraag btn-outline btn-sm" style="font-size:10px;padding:2px 8px;white-space:nowrap">&#129302; AI-suggestie</button>'
      +'</div>'
      +'<div class="rk-ai-out" style="display:'+(bestaandeAi?'block':'none')+';background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:8px;margin-bottom:6px;font-size:11px;color:var(--sub);line-height:1.6">'
      +(bestaandeAi?renderAiSuggestie(bestaandeAi):'')+'</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px">'
      +'<select class="rk-klasse" style="font-size:12px;padding:6px;border-radius:6px;border:1px solid var(--border2);background:var(--panel);color:var(--sub)">'+opties+'</select>'
      +'<select class="rk-actie" style="font-size:12px;padding:6px;border-radius:6px;border:1px solid var(--border2);background:var(--panel);color:var(--sub)">'+actieOpties+'</select>'
      +'</div>'
      +'<textarea class="rk-notitie" placeholder="Toelichting (optioneel)" style="width:100%;min-height:44px;background:var(--panel);border:1px solid var(--border2);border-radius:6px;padding:6px 8px;font-size:12px;color:var(--sub)">'+esc(b.adviseur_notitie||'')+'</textarea>'
      +'<div style="display:flex;justify-content:flex-end;align-items:center;margin-top:6px">'
      +'<span class="rk-status" style="font-size:11px;margin-right:8px"></span>'
      +'<button class="rk-opslaan btn-sm" style="font-size:11px;padding:4px 12px;border-radius:6px;border:1px solid var(--border2);background:transparent;color:var(--sub);cursor:pointer">Opslaan</button>'
      +'</div></div>';
  }

  // Toont de AI-analyse als leestekst — vult NOOIT zelf risicoklasse/ma_actie in, dat blijft
  // begeleider-oordeel (GOUDEN STANDAARD). Score is een hulpmiddel, geen automatische classificatie.
  function renderAiSuggestie(ai){
    var delen=[];
    if(ai.analyse)delen.push('<div><strong>Analyse:</strong> '+esc(ai.analyse)+'</div>');
    if(ai.risicos)delen.push('<div><strong>Risico\'s:</strong> '+esc(ai.risicos)+'</div>');
    if(ai.ontbreekt)delen.push('<div><strong>Ontbreekt nog:</strong> '+esc(ai.ontbreekt)+'</div>');
    if(ai.score!=null)delen.push('<div><strong>AI-score:</strong> '+esc(String(ai.score))+'/10 &mdash; ter indicatie, bepaalt niet zelf de risicoklasse.</div>');
    return delen.join('') || '<em>Geen AI-analyse beschikbaar.</em>';
  }

  function bindRij(el,categorie){
    el.querySelector('.rk-opslaan').onclick=async function(){
      var btn=this,statusEl=el.querySelector('.rk-status');
      btn.disabled=true;btn.textContent='...';
      var body={code:S.code,fase:faseId,categorie:categorie,bevinding:'',adviseur_notitie:el.querySelector('.rk-notitie').value,risicoklasse:el.querySelector('.rk-klasse').value||null,ma_actie:el.querySelector('.rk-actie').value||null};
      var r=await fetch(WORKER+'/mna/beoordeling/opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify(body)}).then(function(x){return x.json();}).catch(function(){return{};});
      btn.disabled=false;btn.textContent='Opslaan';
      statusEl.style.color=r.ok?'var(--teal)':'var(--red)';
      statusEl.textContent=r.ok?'Opgeslagen':(r.error||'Mislukt');
      if(r.ok)laadRisicoBadges();
    };
    el.querySelector('.rk-ai-vraag').onclick=async function(){
      // Bevinding 12 sep 2026 ("AI-suggestie werkt niet"): aiAnalyseAan is een module-lokale variabele
      // van renderBegeleiderDashboard() — toonRisicoModal() is een aparte top-level functie zonder
      // toegang daartoe, dus deze aanroep gooide een ReferenceError vóórdat er ook maar iets gebeurde.
      // Hier zelf herberekend, zelfde voorwaarde als bg-risicoraamwerk-actie hieronder.
      if(!(!S.modules||S.modules.ai_analyse!==false)){toast('Module AI-analyse niet actief. Neem contact op via koersvoormorgen.nl.','err');return;}
      var btn=this,outEl=el.querySelector('.rk-ai-out');
      btn.disabled=true;btn.textContent='Bezig...';
      outEl.style.display='block';
      outEl.innerHTML='<em>AI-analyse wordt opgehaald&hellip;</em>';
      var r=await fetch(WORKER+'/mna/beoordeling/ai',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,fase:faseId,categorie:categorie})}).then(function(x){return x.json();}).catch(function(){return{};});
      btn.disabled=false;btn.innerHTML='&#129302; AI-suggestie';
      if(r.ok&&r.analyse){outEl.innerHTML=renderAiSuggestie(r.analyse);}
      else{outEl.innerHTML='<span style="color:var(--red)">'+esc(r.error||'AI-analyse mislukt')+'</span>';}
    };
  }

  function render(){
    var lijstEl=document.getElementById('rk-lijst');
    var bestaand=(S._beoordelingen||[]).filter(function(b){return b.fase===faseId;});
    var html='';
    (fase.redflags||[]).forEach(function(cat){
      var b=bestaand.find(function(x){return x.categorie===cat;});
      html+=rijHtml(cat,b);
    });
    bestaand.filter(function(b){return (fase.redflags||[]).indexOf(b.categorie)===-1;}).forEach(function(b){
      html+=rijHtml(b.categorie,b);
    });
    lijstEl.innerHTML=html||'<div style="font-size:12px;color:var(--muted);font-style:italic">Geen standaard aandachtspunten voor deze fase.</div>';
    lijstEl.querySelectorAll('.rk-rij').forEach(function(el){bindRij(el,el.dataset.cat);});
  }
  render();

  document.getElementById('rk-nieuw-toevoegen').onclick=function(){
    var inp=document.getElementById('rk-nieuw-cat');
    var cat=inp.value.trim();
    if(!cat)return;
    inp.value='';
    var lijstEl=document.getElementById('rk-lijst');
    var wrap=document.createElement('div');
    wrap.innerHTML=rijHtml(cat,null);
    var el=wrap.firstChild;
    lijstEl.appendChild(el);
    bindRij(el,cat);
  };
}

// Opent het dossier op een specifieke fase (het gewone invulscherm, S.screen='main') — de begeleider-
// dashboard hierboven toonde de DD-voortgang tot 18 aug 2026 alleen read-only, zonder enige knop naar
// dit scherm. Daardoor waren documentupload, bankmutaties-upload en de red-flag-analyse (allemaal wél
// gebouwd voor de begeleider-rol, zie isTussen()-checks) in de praktijk nooit bereikbaar via de UI.
function openBegeleiderFase(faseId){
  var idx=FASES.findIndex(function(f){return f.id===faseId;});
  S.screen='main';
  S.fase=idx>=0?idx:0;
  if(!DOCS[faseId])loadDocsForFase(faseId);
  if(faseId==='financieel'){
    if(BANKMUTATIES===null)laadBankmutaties();
    if(BANKMUTATIES_ANALYSE===null)laadRedFlagAnalyse();
  }
  renderApp();
}

function renderBegeleiderDashboard(app){
  var t=S.traject||{};
  var contractenAan=!S.modules||S.modules.contracten!==false;
  var marketingAan=!S.modules||S.modules.marketing!==false;
  var aiAnalyseAan=!S.modules||S.modules.ai_analyse!==false;
  var lb=partijLabels(t.traject_type||'Verkoop');
  // Cliëntacceptatie / Wwft (juridische review 3 sep 2026) — de begeleider bevestigt dat hij dit
  // heeft getoetst (openbare bronnen + bij de cliënt). Niet-blokkerend; wél een bevestigingsvraag
  // bij het versturen/tekenen van een contract als het (nog) niet is aangevinkt.
  // Bevinding 12 sep 2026 (Marcel: "ik zou cliëntacceptatie bovenaan zetten"): stond voorheen pas
  // vlak boven de Documenten-sectie, ver onder de vouw — nu meteen onder de header, vóór al het
  // overige. Variabelen daarom hier al berekend (vóór de grote html-keten), het HTML-fragment zelf
  // is verplaatst naar direct ná de headerbalk hieronder.
  var caGet=!!(S.traject&&S.traject.clientacceptatie_getoetst);
  var caDoor=(S.traject&&S.traject.clientacceptatie_door)||'';
  var caDat=(S.traject&&S.traject.clientacceptatie_datum)||0;
  var caHtml='<div style="margin-bottom:1rem;padding:.75rem .9rem;border:1px solid '+(caGet?'var(--teal)':'var(--border2)')+';border-radius:var(--r2);background:'+(caGet?'var(--teal-bg)':'var(--card)')+'">'
    +'<label style="display:flex;gap:9px;align-items:flex-start;cursor:pointer;font-size:12.5px;color:var(--sub);line-height:1.5">'
    +'<input type="checkbox" id="bg-ca-chk" '+(caGet?'checked':'')+' style="margin-top:2px;flex:none">'
    +'<span><strong>Cliëntacceptatie getoetst</strong> &mdash; ik heb de betrokken partijen getoetst via openbare bronnen (KvK, UBO-register, sanctielijsten, PEP) &eacute;n bij de cli&euml;nt zelf (identiteit, structuur, doel, herkomst van middelen). '
    +(caGet?('<span style="color:var(--teal-dim)">&#10003; '+esc(caDoor||'')+(caDat?(' &middot; '+new Date(caDat).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'})):'')+'</span>'):'<span style="color:var(--muted)">Nog niet bevestigd.</span>')+'</span></label>'
    +'<div id="bg-ca-detail" style="display:'+(caGet?'none':'block')+';margin-top:.6rem;padding-left:26px">'
    +'<input type="text" id="bg-ca-door" value="'+esc(caDoor||(S.traject&&S.traject.begeleider_naam)||'')+'" placeholder="Uw naam" style="width:100%;max-width:320px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:6px 9px;font-size:12px;color:var(--sub);margin-bottom:6px">'
    +'<textarea id="bg-ca-notitie" placeholder="Opmerkingen / openstaande punten (optioneel)" rows="2" style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:6px 9px;font-size:12px;color:var(--sub);resize:vertical;margin-bottom:6px">'+esc((S.traject&&S.traject.clientacceptatie_notitie)||'')+'</textarea>'
    +'<button id="bg-ca-opslaan" class="btn btn-sm" style="font-size:11px">Bevestigen &amp; opslaan</button>'
    +' <a href="#" onclick="S.screen=\'handleiding\';renderApp();var el=document.getElementById(\'hl-begeleider\');if(el)el.scrollIntoView({behavior:\'smooth\'});return false" style="font-size:10px;color:var(--muted);text-decoration:underline;cursor:pointer">zie de cli&euml;ntacceptatie-beslisboom</a>'
    +'</div></div>';
  // Bevinding 12 sep 2026 (Marcel: "geen trigger dat koper bieding heeft gedaan, mag heel duidelijk
  // in dashboard zichtbaar worden" — en later: "vind melding nog erg mager" over de eerste, bescheiden
  // versie hieronder). Het bestaande collapsible paneel (verderop, "💰 Biedingen van de koper") had
  // alleen een klein badge-getalletje — onopvallend voor iets zo belangrijks als een echt bod van een
  // koper. Nu een groot, opvallend banner bovenaan de pagina, alleen zichtbaar zolang er een nog-niet-
  // geziene bieding is (zelfde localStorage-"gezien"-mechanisme als het bestaande paneel), met het
  // bedrag er meteen bij. Wordt gevuld door initKoperBodPanel() verderop in deze functie.
  // Bugfix 13 sep 2026 (Marcel: "heel snel en kort een oranje balk, kan niet lezen wat"): deze
  // regel zette zowel display:none als (later in dezelfde regel) display:flex — de laatste wint bij
  // een inline style, dus de banner stond bij élke render eerst gewoon zichtbaar (met nog lege
  // titel/detail, vandaar onleesbaar) totdat laadBiedingen() hieronder — pas ná een async fetch —
  // 'm alsnog verborg. Nu écht standaard verborgen; JS zet 'm pas op display:flex bij een reëel
  // nieuw bod.
  var kbTopbannerHtml='<div id="kb-topbanner" style="display:none;margin-bottom:1rem;padding:1rem 1.25rem;background:var(--gold-bg);border:2px solid var(--gold);border-radius:var(--r2);align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap">'
    +'<div style="display:flex;align-items:center;gap:12px"><span style="font-size:1.8rem">&#128176;</span><div><div style="font-size:14px;font-weight:700;color:var(--gold-dark)" id="kb-topbanner-titel">Nieuw bod van de koper</div><div style="font-size:12px;color:var(--sub)" id="kb-topbanner-detail"></div></div></div>'
    +'<button class="btn btn-sm" id="kb-topbanner-btn" style="background:var(--gold-dark)">Bekijk bod</button>'
    +'</div>';
  // Bevinding 12 sep 2026 (Marcel: "waardering en analyse zou ik plaatsen onder de tekst dat
  // verkoper tekst heeft vrijgegeven"): dit paneel stond voorheen diep verstopt, ná Documenten en
  // Communicatie. Verplaatst naar vlak boven de traject-infokaart (waar de "verkoper heeft dossier
  // vrijgegeven"-banner staat) — bovenaan de pagina, i.p.v. een letterlijke positie ná die ene
  // conditionele bannerregel (die niet bij elk traject zichtbaar is). Inhoud ongewijzigd overgenomen.
  // secHdr() zelf is lokaal aan een andere IIFE verderop in deze functie — hier bewust inline
  // dezelfde markup opgebouwd i.p.v. die afhankelijkheid naar boven te halen (kleinere, veiligere
  // wijziging). Wiring (.bg-sec-hdr/.bg-sec-body/.bg-sec-chevron) gebeurt generiek via querySelectorAll
  // op de hele app (regel ~1020), dus is DOM-positie-onafhankelijk.
  var analyseHtml='<div class="panel" style="margin-bottom:1.25rem;padding:0">'
    +'<div class="bg-sec-hdr" data-sec="analyse" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
    +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#9881; Analyse</span>'
    +'<span class="bg-sec-chevron" data-sec="analyse" style="font-size:12px;color:var(--muted)">&#9660;</span>'
    +'</div>'
    +'<div class="bg-sec-body" data-sec="analyse" style="display:none;padding:0 1rem 1rem">'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
    +'<button class="btn" id="bg-waardering-actie" style="background:#6b7c93">&#9881; Waardering &amp; analyse</button>'
    +'<button class="btn-outline btn-sm" id="bg-ai-status-actie">&#129302; Herkomst ingevulde gegevens</button>'
    +'<button class="btn-outline btn-sm" id="bg-koperfit-actie">&#127919; Koper-fit strategie</button>'
    +'</div></div></div>';
  var html='<div class="wrap anim">'
    +'<div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; M&A Begeleider'+versieLabel()+'</div>'
    +'<div style="display:flex;gap:8px">'
    // Bevinding 12 sep 2026: vanuit adv.html kwam u hier terecht, maar er was geen enkele link terug —
    // alleen via het browsertabblad. Zichtbaar voor elke begeleider, ongeacht hoe dit scherm bereikt is.
    // #57 (12-11-2026): terug naar het al ingelogde adviseurstabblad als dit traject daaruit is geopend (zelfde
    // domein); anders, zoals voorheen, de inlogpagina van het adviseursportaal.
    +'<a href="adv.html" onclick="return terugNaarAdviseursportaal()" class="btn-ghost btn-sm" style="text-decoration:none;display:inline-flex;align-items:center">&#8592; Adviseursportaal</a>'
    +'<button class="btn-ghost btn-sm" onclick="refreshData()">&#8635; Ververs</button>'
    +'<button class="btn-ghost btn-sm" onclick="S.screen=\'handleiding\';renderApp()">&#128214; Handleiding</button>'+legUitKnop('begeleider')
    +'<button class="btn-ghost btn-sm" id="bg-feedback-top" onclick="kvmFeedbackModal(\'begeleider-dashboard\')" style="border-color:var(--gold);color:var(--gold)">&#128172; Feedback</button>'
    +'<button class="btn-ghost btn-sm" onclick="printSchermMetAkkoord(\'Begeleidersdashboard\',\'scherm_dashboard\')">&#128196; PDF</button>'
    +'<button class="btn-ghost btn-sm" onclick="uitloggen()">&#8592; Uitloggen</button>'
    +'</div></div>'
    // KVM-015 Quick Visit: bezoekverslag direct vanaf het begeleidersdashboard (verslag in het gesprekslogboek, acties in de werkruimte).
    +(typeof bvOpenBegeleider==='function'?'<div style="margin:0 0 1rem"><button type="button" class="btn" id="bg-bezoek-actie" onclick="bvOpenBegeleider()" style="min-height:48px;font-size:15px;padding:12px 22px">+ Bezoekverslag</button></div>':'')
    +kbTopbannerHtml
    +caHtml
    +analyseHtml
    // Traject info
    +'<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;margin-bottom:1.25rem">'
    +(t.verkoper_klaar?'<div style="background:var(--teal-bg);border:1px solid var(--teal);border-radius:var(--r);padding:.75rem 1rem;margin-bottom:1rem;display:flex;align-items:center;gap:10px"><span style="font-size:1.5rem">&#128228;</span><div><div style="font-size:13px;font-weight:600;color:var(--teal)">Verkoper heeft dossier vrijgegeven</div><div style="font-size:11px;color:var(--muted);margin-top:2px">'+(t.verkoper_klaar_naam?'Door: '+esc(t.verkoper_klaar_naam)+' &middot; ':'')+( t.verkoper_klaar_at?new Date(t.verkoper_klaar_at).toLocaleString('nl-NL',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'')+'</div></div></div>':'')
    // Koper-toegang als eigen, prominente kaart (19 aug 2026, op verzoek Marcel: de knop hiervoor
    // verdween tussen te veel andere kleine knoppen in de actierij hieronder — "niet zichtbaar/
    // vindbaar"). Klikt nog steeds gewoon toonKoperToegangModal() aan, alleen de verpakking is nieuw.
    +(function(){
      var kc=koperCatsVan(t); var tot=(window.FASES&&FASES.length)||7; var lbl,kl,bg,bd;
      if(kc.length){ lbl=kc.length+' van de '+tot+' DD-categorieën vrijgegeven aan koper'; }
      else if(t.koper_vrijgegeven){ lbl='Nog geen DD-categorieën vrijgegeven: de koper ziet nog geen dossierinhoud'; }
      else { lbl='Nog geen toegang gegeven'; }
      var heeftToegang=kc.length>0;
      kl=heeftToegang?'var(--teal)':'var(--gold-dark)'; bg=heeftToegang?'var(--teal-bg)':'var(--gold-bg)'; bd=heeftToegang?'var(--teal)':'var(--gold)';
      return '<div style="background:'+bg+';border:1px solid '+bd+';border-radius:var(--r);padding:.85rem 1rem;margin-bottom:1rem;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">'
        +'<div style="display:flex;align-items:center;gap:10px"><span style="font-size:1.4rem">&#128275;</span><div><div style="font-size:13px;font-weight:600;color:'+kl+'">Koper-toegang</div><div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(lbl)+'</div></div></div>'
        +'<button class="btn btn-sm" id="bg-toegang" style="background:'+kl+'">&#128275; Beheer koper-toegang</button>'
        +'</div>';
    })()
    +'<div class="panel" id="wz-panel" style="margin-bottom:1rem;padding:0">'
    +'<div id="wz-toggle-hdr" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
    +'<div style="display:flex;align-items:center;gap:8px">'
    +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128221; Wijzigingen (dataintegriteit)</span>'
    +'<span id="wz-badge" style="display:none;background:var(--red);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px"></span>'
    +'</div><span id="wz-chevron" style="font-size:12px;color:var(--muted)">&#9660;</span>'
    +'</div><div id="wz-body" style="display:none;padding:0 1rem 1rem"></div></div>'
    // Koper-bod (11 sep 2026) — alleen relevant bij een sell-side mandaat, zelfde randvoorwaarde
    // als de indien-kant in worker/35-koper-bod.js. Zelfde collapsible+badge-patroon als het
    // Wijzigingen-paneel hierboven, voor een consistente ervaring.
    +((t.opdrachtgever_rol||'verkoper')==='verkoper'?('<div class="panel" id="kb-panel" style="margin-bottom:1rem;padding:0">'
      +'<div id="kb-toggle-hdr" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
      +'<div style="display:flex;align-items:center;gap:8px">'
      +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128176; Biedingen van de koper</span>'
      +'<span id="kb-badge" style="display:none;background:var(--gold);color:#1c1400;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px"></span>'
      +'</div><span id="kb-chevron" style="font-size:12px;color:var(--muted)">&#9660;</span>'
      +'</div><div id="kb-panel-body" style="display:none;padding:0 1rem 1rem"></div></div>'):'')
    +'<div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:1rem">'
    +'<div>'
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.25rem">Traject</div>'
    +'<div style="font-family:Playfair Display,serif;font-size:1.3rem;font-weight:600;color:var(--head)">'+esc(t.kantoor_naam||'Traject')+'</div>'
    +'<div style="font-size:12px;color:var(--muted);margin-top:.25rem">'+esc(t.traject_type||'M&A')+' &middot; Code: <span style="font-family:IBM Plex Mono,monospace;color:var(--teal)">'+esc(S.code)+'</span></div>'
    +'</div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
    +'<button class="btn-outline btn-sm" id="bg-groepsstructuur">&#127970; Groepsstructuur</button>'
    +'<button class="btn-outline btn-sm" id="bg-partners">&#129489;&#8205;&#128188; '+esc(getPartnerTerm().titel)+'</button>'
    // Feedback/bug melden stond verstopt in de inklapbare "Analyse"-sectie, tussen analysetools waar
    // het inhoudelijk niet bij hoort (Marcel, 11 sep 2026: "feedback bug knop zit helemaal
    // verkeerd") — nu altijd zichtbaar in de trajectheader, geen sectie hoeft er open voor.
    +'<button class="btn-outline btn-sm" id="bg-feedback-actie" style="border-color:var(--gold);color:var(--gold)">&#128172; Feedback / bug</button>'
    // N-115: alleen-lezen introductieovereenkomst bij een uit een koopmandaat gepromoveerd traject.
    // #72 (12-11-2026): alleen bij een traject dat uit een koopmandaat-target is gepromoveerd; zonder die koppeling gaf
    // de knop altijd 'geen introductieovereenkomst gekoppeld' (backend /mna/koopmandaat/traject/{code}/introductie).
    +(t.koopmandaat_target_id?'<button class="btn-outline btn-sm" id="bg-introductie-actie" onclick="toonTrajectIntroductie()">&#128196; Introductieovereenkomst</button>':'')
    +(t.status==='afgesloten'?'':'<button class="btn-ghost btn-sm" id="bg-afsluiten" style="color:var(--red);border-color:var(--red)">&#127937; Traject afsluiten</button>')
    +'<button class="btn-ghost btn-sm" id="bg-verwijderakkoord" hidden></button>'
    +'<span style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:11px;font-weight:600;background:'+(t.status==='vergrendeld'?'var(--red-bg)':'var(--teal-bg)')+';color:'+(t.status==='vergrendeld'?'var(--red)':'var(--teal)')+';border:1px solid '+(t.status==='vergrendeld'?'var(--red)':'var(--teal-dark)')+'">'+esc(t.status||'actief')+'</span>'
    +'</div></div></div>'
    // #67 (besluit Marcel 19-11-2026, optie B): 'Dossier downloaden' als eigen blok direct onder de kop, zodat het in
    // Design 2.0 op het Dashboard staat (de kop zelf valt onder Koper-toegang). Alleen met de module export.
    +((!S.modules||S.modules.export!==false)?'<div id="bg-dossier-blok" style="display:flex;justify-content:flex-end;margin:0 0 1rem"><button class="btn-outline btn-sm" id="bg-dossier-download">&#128229; Dossier downloaden</button></div>':'')
    // Actie knoppen — gegroepeerd per dealfase, secties inklapbaar (16 aug 2026, op verzoek Marcel:
    // volledig uitgeschreven documentnamen i.p.v. afkortingen, betere groepering, minder tegelijk in beeld).
    +(function(){
      function secHdr(sec, label){
        return '<div class="bg-sec-hdr" data-sec="'+sec+'" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
          +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">'+label+'</span>'
          +'<span class="bg-sec-chevron" data-sec="'+sec+'" style="font-size:12px;color:var(--muted)">&#9650;</span>'
          +'</div>';
      }
      // Documentflow als verticale stappenlijn (19 aug 2026, op verzoek Marcel: "ik wil de
      // documenten in volgorde zien... in een flow zodat ze aangeklikt kunnen worden op basis van
      // fase"). Vervangt het platte knoppenraster. Elke stap is nog steeds gewoon de bestaande knop
      // (zelfde id, zelfde onclick-koppeling verderop) — alleen de visuele verpakking is nieuw.
      // Status van de 4 ondertekenbare documenten komt al mee met het traject; status van de overige
      // 4 (geen "getekend"-concept) wordt na render async ingeladen, zie laadDocFlowStatus().
      //
      // "Volgende stap"-markering (11 sep 2026, Marcel: "ik vind het platform moeilijk te
      // begrijpen... hoe maak je het toegankelijker?") — met 12+ rijen in deze flow is voor een
      // nieuwe begeleider niet vanzelfsprekend waar te beginnen. Bewust ALLEEN voor het strikt
      // volgtijdelijke begin van een traject (BEM → teaser → NDA): daarna vertakt de flow in
      // grotendeels parallelle, optionele stappen (dealvoorstel, informatieverzoek, exclusiviteit
      // kunnen in elke volgorde) waar één "juiste" volgende stap aanwijzen zou neerkomen op gokken
      // — en dat doet dit platform nergens, ook niet in de eigen UI-suggesties.
      // Fix 13 sep 2026 (Marcel): de badge bleef "Genereer teaser" aanwijzen nadat het
      // verkoopmemorandum — een later, uitgebreider marketingdocument — al was gegenereerd, wat
      // voelde alsof het overzicht "bleef hangen". Teaser én verkoopmemorandum vervullen dezelfde
      // rol in deze stap (een marketingdocument om een geïnteresseerde partij mee te benaderen);
      // is een van beide er, dan is deze stap voltooid.
      // Fix 13 sep 2026 (2e melding, Marcel: "LoI al ingevuld en staat nog steeds bij NDA volgende
      // stap"): nda_getekend is een veld uit de OUDE documentflow — een NDA opgesteld/verstuurd via
      // de nieuwere MoU/LoI/NDA-composer (worker/31-tos.js) zet dat veld nooit, dus de badge wist
      // niet dat er allang voorbij deze stap was gewerkt. tos_status (uit de traject-respons, zie
      // backend) dekt dat nu: een daadwerkelijk verstuurde NDA via de composer telt ook, én reële
      // voortgang op de LoI (die normaliter ná de NDA komt) is zelf al het bewijs dat deze stap in de
      // praktijk geen aandacht meer nodig heeft — verder blijven wijzen zou hier gokken zijn naar een
      // volgorde die de gebruiker al gepasseerd is.
      // Bugfix 13 sep 2026 (zelfde dag, direct gemeld door Marcel: badge verdween helemaal): eerste
      // versie hierboven telde ELKE tos_status.loi-waarde als "voortgang", ook een kale 'draft' — en
      // het enkel ÉÉNMAAL openen van de LoI-composer maakt al automatisch zo'n leeg 'draft'-document
      // aan (bgMouComposer → POST /activeer, idempotent maar altijd uitgevoerd). Daardoor verdween de
      // badge zodra iemand de LoI-composer ook maar had geopend, zonder dat er ook maar iets in was
      // ingevuld. Nu pas "voortgang" bij exported (gefinaliseerd) of verstuurd — dezelfde drempel als
      // bij nda hierboven, en in lijn met Marcels oorspronkelijke klacht ("LoI al ingevuld").
      var ndaTosVerstuurd = !!(S.tos_status && S.tos_status.nda === 'verstuurd');
      var loiTosVoortgang = !!(S.tos_status && (S.tos_status.loi === 'exported' || S.tos_status.loi === 'verstuurd'));
      var volgendeStapId = !t.bem_getekend ? 'bg-bem-actie'
        : (marketingAan && !t.teaser_tekst && !t.verkoopmemorandum_tekst) ? 'bg-teaser-actie'
        : (!t.nda_getekend && !ndaTosVerstuurd && !loiTosVoortgang) ? 'bg-nda-composer-actie'
        : null;
      // Horizontale kaart i.p.v. verticale rij-met-lijn (11 sep 2026, Marcel: "documentflow wil ik
      // horizontaal en niet verticaal") — zelfde knop-id's en dezelfde onclick-koppeling verderop,
      // alleen de visuele verpakking is nieuw: een grid van kaarten (.stap-grid/.stap-kaart in
      // mna.html) i.p.v. een stappenlijn met verbindingslijntjes. isLaatste is hierdoor overbodig
      // geworden (geen lijn meer om af te breken) maar blijft als parameter bestaan zodat bestaande
      // aanroepen ongewijzigd kunnen blijven.
      function stapRij(id, icoon, kleur, naam, statusHtml, isLaatste, skipContractenGate, customDisabled, customDisabledTitel){
        // Het informatieverzoek is een checklist/e-mailtool, geen ondertekenbaar contract — hoort dus
        // niet achter de betaalde module Contracten (zelfde als de bestaande "Informatieverzoek"-knop
        // in de Communicatie-sectie, die ook geen contractenAan-gate heeft).
        // customDisabled (24 aug 2026, teaser/verkoopmemorandum nu in dezelfde flow): een rij kan ook
        // achter een ándere module dan Contracten zitten (hier: Marketing) — als customDisabled
        // expliciet is meegegeven, wint die, en negeert deze rij de contractenAan-check volledig.
        var disabled=customDisabled!==undefined?customDisabled:(skipContractenGate?false:!contractenAan);
        var titel=customDisabled!==undefined?(customDisabledTitel||''):'Module Contracten niet actief — neem contact op via koersvoormorgen.nl';
        return '<button id="'+id+'" class="stap-kaart" '+(disabled?'disabled title="'+esc(titel)+'"':'')+'>'
          +'<div class="stap-kaart-ico" style="background:'+(disabled?'var(--panel)':kleur)+';'+(disabled?'opacity:.5;border:1px solid var(--border2)':'')+'">'+icoon+'</div>'
          +'<div class="stap-kaart-naam">'+naam+'</div>'
          +(id===volgendeStapId&&!disabled?'<span class="stap-kaart-badge">Volgende stap</span>':'')
          +'<div class="stap-kaart-status" data-doc="'+id+'">'+(statusHtml||'')+'</div>'
          +'</button>';
      }
      // tekstVeld (15 sep 2026, Marcel: eigen document uploaden voor BEM/Excl leek "niks te doen" op
      // de kaart): deze functie keek uitsluitend naar het getekend-veld, dus een BEM/Excl die al wél
      // is verstuurd (AI-tekst óf een eigen geüpload PDF/Word-bestand — het bestaande "eigen PDF"-
      // toggle in de documentgenerator, /mna/bem/email en /mna/exclusief/email ondersteunen dit al
      // langer) toonde altijd nog steeds "Nog niet getekend", zonder enig signaal dat de flow al is
      // doorgezet. tekstVeld is optioneel — NDA/LoI (composer-gestuurd, hier bewust ongewijzigd)
      // geven 'm niet mee en behouden exact het oude twee-staten-gedrag.
      function getekendStatus(getekendVeld, datumVeld, tekstVeld){
        var getekend=S.traject&&S.traject[getekendVeld];
        var datum=S.traject&&S.traject[datumVeld];
        if(getekend) return '<span style="color:var(--teal)">&#10003; Getekend door '+esc(getekend)+(datum?' &middot; '+new Date(datum).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}):'')+'</span>';
        var verzonden=tekstVeld&&S.traject&&S.traject[tekstVeld];
        if(verzonden) return '<span style="color:var(--gold-dark)">&#9993; Verzonden'+(datum?' op '+new Date(datum).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}):'')+' — nog niet getekend</span>';
        return 'Nog niet getekend';
      }
      // Procesfase (23 aug 2026, op verzoek Marcel: het scherm toonde alleen losse knoppen, geen
      // processtroom). Afgeleid, geen nieuw databaseveld — "geen koper" betekent hier: nog geen
      // koper_naam/koper_code ingevuld. In die fase is Marketing (teaser/verkoopmemorandum) de
      // hoofdactie en is de Documenten-flow (NDA/LoI/BEM richting een specifieke koper) nog niet
      // relevant, dus secties staan default anders open/dicht dan in het reguliere DD-proces.
      var heeftKoper=!!(t.koper_naam||t.koper_code);
      var html='';
      if(!heeftKoper){
        var fabStap=!t.teaser_tekst?'Begin met de teaser — kort en anoniem, om interesse te peilen vóór er een koper is.'
          :!t.verkoopmemorandum_tekst?'Teaser staat klaar. Bij concrete interesse: genereer het verkoopmemorandum voor die partij.'
          :'Teaser en verkoopmemorandum staan klaar. Zodra er een concrete koper is: vul de koper-gegevens in — dan start het reguliere DD-proces (NDA, LoI, dataroom).';
        html+='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r2);padding:1rem 1.25rem;margin-bottom:1.25rem">'
          +'<div style="font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--gold-dark)">Fase: Marketing — nog geen koper</div>'
          +'<div style="font-size:13px;color:var(--sub);margin-top:4px">'+fabStap+'</div>'
          +'</div>';
      }
      // ── Documenten (24 aug 2026, Marcel: "teaser en verkoopmemorandum gewoon in de flow plaatsen,
      // niet onder Marketing" — altijd open/zichtbaar, ook vóór er een koper is, want de teaser is nu
      // letterlijk de eerste stap in deze flow) ──
      // #97 / KVM-UAT-019 (30-10-2026): de vlakke documentenflow is vervangen door de M&A Journey (mna/22-journey.js).
      // De journey komt uit het centrale backendmodel; de bestaande documentkaarten hieronder (zelfde id's en koppelingen)
      // verhuizen naar de fase waar ze horen. Lukt het laden niet, dan blijft deze kaartenlijst zoals voorheen staan.
      html+='<div class="panel" style="margin-bottom:.75rem;padding:0">'+secHdr('docs','&#129517; M&amp;A Journey')
        +'<div class="bg-sec-body" data-sec="docs" style="display:block;padding:.25rem 1rem 0">'
        +'<div id="jr-begeleider"></div>'
        // Expliciete instructie (Marcel, 11 sep 2026: "als een document gegenereerd moet worden, zie
        // je nog steeds niet waar") — deze lijst IS de plek, maar dat was nergens met zoveel woorden
        // gezegd; met 17 rijen in deze flow is dat kennelijk niet vanzelfsprekend.
        +'<div id="jr-fallback-kop" style="font-size:11px;color:var(--muted);padding:.4rem 0 .6rem;border-bottom:1px dashed var(--border2);margin-bottom:.4rem">Klik op een document hieronder om het te genereren, te bekijken of te versturen — dit is de volledige documentenflow van dit traject, in de volgorde waarin ze normaal aan bod komen. De status staat onderin elke kaart.</div>'
        +'<div id="jr-overig" class="jr-sub" hidden style="margin:.6rem 0 .3rem">Overige documenten</div>'
        +'<div class="stap-grid" id="jr-kaartenbak">'
        // Volgorde volgt de daadwerkelijke dealstroom (Marcel, 21 aug 2026): BEM is het mandaat
        // tussen begeleider en opdrachtgever (Fase 0 in de eigen BEM-sjablonen, worker/02-config-
        // constanten.js) — wordt getekend vóórdat er met de tegenpartij iets gebeurt, dus hoort vóór
        // de NDA (die juist tússen verkoper/koper geldt zodra vertrouwelijke info wordt gedeeld).
        // Teaser/verkoopmemorandum (24 aug 2026, voorheen een losse "Marketing"-sectie) staan qua
        // volgorde tussen BEM en NDA: de teaser gaat al de markt op vóórdat er een geïnteresseerde
        // partij is; het verkoopmemorandum is voor een specifieke partij, pas ná diens NDA (eigen
        // bevestigingsstap in toonVerkoopmemoModal, vereist geen formele koper in het platform).
        +stapRij('bg-bem-actie','&#128203;','#2a5ea0','Bemiddelingsovereenkomst (BEM)',getekendStatus('bem_getekend','bem_datum','bem_tekst'))
        +stapRij('bg-teaser-actie','&#128226;','#1a7a5e',t.teaser_tekst?'Teaser bekijken/bewerken':'Genereer teaser',t.teaser_tekst?'<span style="color:var(--teal)">&#10003; Teaser klaar</span>':'Kort, anoniem verkoopdocument — vóór er een koper is',false,false,!marketingAan,'Module Marketing niet actief — neem contact op via koersvoormorgen.nl')
        +stapRij('bg-verkoopmemo-actie','&#128220;','#8a5a00',t.verkoopmemorandum_tekst?'Verkoopmemorandum bekijken/bewerken':'Genereer verkoopmemorandum',t.verkoopmemorandum_tekst?(t.verkoopmemorandum_status==='definitief'?'<span style="color:var(--teal)">&#10003; Verkoopmemorandum definitief vastgesteld</span>':'<span style="color:var(--teal)">&#10003; Verkoopmemorandum klaar (concept)</span>'):'Uitgebreid document mét bedrijfsnaam, na NDA van die partij',false,false,!marketingAan,'Module Marketing niet actief — neem contact op via koersvoormorgen.nl')
        // MoU-/LoI-/NDA-composer (Transaction OS) — stelt het document samen uit losse, apart af te
        // tekenen onderdelen. Sinds 11 sep 2026 (Marcel: "composer wordt de enige") de ENIGE weg om
        // een NDA/LoI aan te maken — de oude sjabloongenerator-rijen zijn hier verwijderd. Geen
        // module-gate: de composer zelf is geen te versturen contract; finaliseren/versturen gaat via
        // de aparte, geauthenticeerde tos-endpoints. Verkoper/koper krijgen het gefinaliseerde en
        // verstuurde document + een "akkoord & onderteken"-stap op hun eigen cover-scherm (mna/06,
        // laadComposerPartijPaneel) — dat zet dezelfde nda_getekend/loi_getekend-vlag als voorheen.
        +stapRij('bg-nda-composer-actie','&#128274;','#7c5cbf','Geheimhoudingsovereenkomst (NDA)',getekendStatus('nda_getekend','nda_getekend_datum'))
        +stapRij('bg-mou-actie','&#129513;','#5a5470','Memorandum of Understanding (composer)','Onderdelen samenstellen, laten aftekenen, finaliseren',false,true)
        +stapRij('bg-loi-composer-actie','&#128196;','var(--gold)','Letter of Intent (LoI)',getekendStatus('loi_getekend','loi_getekend_datum'))
        +stapRij('bg-bieding-actie','&#128233;','#a0522d','Indicatieve bieding','Klaar om te versturen')
        // Persistent, zichtbaar gemaakt (21 aug 2026, Marcel kon de trigger niet vinden): stond
        // voorheen alleen als knop verstopt binnen het resultaatscherm van "Indicatieve bieding" —
        // nu een eigen stap in de flow, matchend met de "post-LoI"-terminologie die elders in de
        // code/sectorprofielen al werd gebruikt (zie openInformatieverzoek()).
        +stapRij('bg-infoverzoek2-actie','&#128203;','#2a6b8a','Informatieverzoek — volledige DD (post-LoI)',(S.traject&&S.traject.traject_fase==='due_diligence')?'<span style="color:var(--teal)">&#10003; Fase 2 gestart</span>':'Start de verdiepende DD-vragenlijst',false,true)
        +stapRij('bg-excl-actie','&#128221;','#1a7a5e','Exclusiviteitsovereenkomst',getekendStatus('excl_getekend','excl_datum','excl_tekst'))
        +stapRij('bg-dealvoorstel-actie','&#128202;','#8a5a00','Dealvoorstel','Klik om te genereren')
        +((t.opdrachtgever_rol==='koper')?'':stapRij('bg-biedingvergelijk-actie','&#9878;&#65039;','#7a5a00','Biedingen vergelijken','Gekoppelde trajecten van dezelfde verkoper — Deal Value Matrix',false,true))
        +stapRij('bg-risicoraamwerk-actie','&#129517;','#4a6ea0','Risicoraamwerk (SWOT/PESTEL/Porter)','Klik om te genereren')
        +stapRij('bg-spa-actie','&#128220;','#5a5470','Koopovereenkomst (SPA)','Klik om te genereren')
        +stapRij('bg-closing-actie','&#127937;','var(--teal)','Closing-checklist','Laden...',true)
        +'</div>'
        +(contractenAan?'':'<div style="font-size:11px;color:var(--muted);margin:.4rem 0 .6rem">&#128274; Module Contracten niet actief — neem contact op via koersvoormorgen.nl om deze module te activeren.</div>')
        +'<div style="padding:.85rem 0;border-top:1px dashed var(--border2)"><button class="btn-outline btn-sm" id="bg-eigendoc-actie">&#128206; Eigen document versturen</button><div style="font-size:11px;color:var(--muted);margin-top:4px">Upload een PDF of Word-bestand en deel het rechtstreeks met verkoper en/of koper — werkt ook zonder de module Contracten.</div></div>'
        +'</div></div>';
      // ── Communicatie (ingeklapt) ──
      html+='<div class="panel" style="margin-bottom:.75rem;padding:0">'+secHdr('comm','&#128172; Communicatie').replace('&#9650;','&#9660;')
        +'<div class="bg-sec-body" data-sec="comm" style="display:none;padding:0 1rem 1rem">'
        +'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
        +'<button class="btn" id="bg-gesprek-actie" style="background:var(--teal);padding:10px;font-size:12px">&#128172; Gesprek</button>'
        +'<button class="btn" id="bg-uitnodigen-btn" style="background:var(--teal-dim);padding:10px;font-size:12px">&#9993; Uitnodigen</button>'
        +'<button class="btn" id="bg-infoverzoek-actie" style="background:var(--teal-dim);padding:10px;font-size:12px">&#128203; Informatieverzoek</button>'
        +'<button class="btn" id="bg-uitn-tussenp-btn" style="background:var(--teal-dim);padding:10px;font-size:12px">&#128101; Tussenpersoon-toegang</button>'
        +'</div></div></div>';
      // Analyse-paneel (Waardering & analyse) is verplaatst naar vlak boven dit blok, zie
      // analyseHtml hierboven in renderBegeleiderDashboard() — bevinding 12 sep 2026 (Marcel: "onder
      // de tekst dat verkoper heeft vrijgegeven"). Hier bewust niet meer opgebouwd.
      return html;
    })()
    +'<div id="bg-ai-status-out" style="display:none;margin-bottom:1.25rem"></div>'
    +'<div id="bg-koperfit-out" style="display:none;margin-bottom:1.25rem"></div>'
    // Doc output
    +'<div id="bg-doc-out" style="display:none;margin-bottom:1.25rem"></div>'
    // Teaser output
    +'<div id="bg-teaser-out" style="display:none;margin-bottom:1.25rem"></div>'
    // Verkoopmemorandum output
    +'<div id="bg-verkoopmemo-out" style="display:none;margin-bottom:1.25rem"></div>'
    // Gesprek output
    +'<div id="bg-gesp-out" style="display:none;margin-bottom:1.25rem"></div>'
    // Consistentie tussen documenten (backlog-item 8) — laadt lazy via bgLaadConsistentie()
    +'<div id="bg-consistentie" style="margin-bottom:1.25rem"></div>'
    // DD data per fase
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.75rem">Due diligence voortgang</div>';

  var faseLabels=getFaseLabels(true);
  Object.keys(faseLabels).forEach(function(faseId){
    var row=(S._mnaData||[]).find(function(r){return r.fase_id===faseId;});
    var items=[];
    if(row){try{var dj=typeof row.data_json==='string'?JSON.parse(row.data_json):row.data_json;items=Object.values(dj||{}).filter(function(v){return v&&v.value;});}catch(e){}}
    // KVM-049: dezelfde telling als verkoper en samenvatting (ddTelling op de groepsdata): ingevulde VERPLICHTE velden van deze fase, geen kale veldtelling.
    var tel=(typeof ddTelling==='function'&&ddTelling(S._groepData).fases[faseId])||{ingevuld:items.length,totaal:0};
    var telTekst=tel.totaal?(tel.ingevuld+' van '+tel.totaal+' verplichte velden ingevuld'):(items.length+' velden ingevuld');
    var pct=tel.totaal?Math.round(tel.ingevuld/tel.totaal*100):100;
    var kleur=pct>=80?'var(--teal)':pct>=40?'var(--gold)':'var(--red)';
    html+='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);margin-bottom:.5rem;overflow:hidden">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;cursor:pointer;background:var(--card)" class="bg-fase-hdr" data-fase="'+faseId+'">'
      +'<span style="font-size:13px;font-weight:500;color:var(--head)">'+faseLabels[faseId]+'</span>'
      +'<div style="display:flex;align-items:center;gap:10px">'
      +'<span style="font-size:11px;font-weight:600;color:'+kleur+'">'+telTekst+'</span>'
      +'<span id="bg-risico-badge-'+faseId+'"></span>'
      +'<button class="btn-outline btn-sm" style="font-size:10px;padding:2px 8px" onclick="event.stopPropagation();openBegeleiderFase(\''+faseId+'\')">&#128065; Openen</button>'
      +'<button class="btn-outline btn-sm" style="font-size:10px;padding:2px 8px;border-color:var(--gold);color:var(--gold)" onclick="event.stopPropagation();toonRisicoModal(\''+faseId+'\')">&#128681; Risico</button>'
      +'<span style="font-size:12px;color:var(--muted)">&#9660;</span>'
      +'</div></div>'
      +'<div class="bg-fase-body" data-fase="'+faseId+'" style="display:none;padding:12px 14px">';
    if(!items.length){html+='<div style="color:var(--muted);font-size:12px;font-style:italic">Nog niets ingevuld door verkoper.</div>';}
    else{
      html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
      items.forEach(function(v){html+='<div style="background:var(--card);border-radius:var(--r);padding:6px 10px"><div style="font-size:10px;color:var(--muted);margin-bottom:2px">'+esc(v.label||'')+'</div><div style="font-size:12px;font-family:IBM Plex Mono,monospace;color:var(--sub)">'+esc(v.value||'')+'</div></div>';});
      html+='</div>';
    }
    html+='</div></div>';
  });

  // Documenten
  html+='<div style="margin-bottom:1rem">'
    +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem">'
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128196; Documenten</div>'
    +'<button class="btn-outline btn-sm" id="bg-dataroom-actie" style="font-size:11px">&#128193; Alle documenten (dataroom)</button>'
    +'</div>'
    +'<div id="bg-docs-sectie" style="font-size:12px;color:var(--muted);font-style:italic">Laden...</div>'
    +'</div>'
    +'<div style="margin-top:1.25rem">'
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">&#128172; Gesprekken &amp; verslagen</div>'
    +'<div id="bg-gesprekken-sectie" style="font-size:12px;color:var(--muted);font-style:italic">Laden...</div>'
    +'</div>'
    +'<div style="margin-top:1.25rem">'
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">&#9993; Communicatie</div>'
    +'<div id="bg-communicatie-sectie" style="font-size:12px;color:var(--muted);font-style:italic">Laden...</div>'
    +'</div>'
    +'<div style="margin-top:1.25rem">'
    +'<div style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">&#128279; Verstuurde documentlinks</div>'
    +'<div id="bg-doclinks-sectie" style="font-size:12px;color:var(--muted);font-style:italic">Laden...</div>'
    +'</div>'
    +'</div>';

  app.innerHTML=html;

  // Bugfix 13 sep 2026 (Marcel, direct na oplevering: knop bleef onvindbaar): de vaste Ververs-knop
  // stond als onderdeel van de grote html-string binnen ".wrap.anim" — en .anim (fadeUp-animatie,
  // mna.html) laat via animation-fill-mode:forwards een transform:translateY(0) achter, ook ná
  // afloop. Elk element met een transform (ook translateY(0), niet "geen transform") vormt een
  // nieuw containing block voor position:fixed-nakomelingen — dus de knop "hing" ergens onderin de
  // paginahoogte van .wrap i.p.v. daadwerkelijk vast te blijven op het scherm. Los van .wrap
  // toegevoegd, rechtstreeks aan <body>, zodat position:fixed weer echt viewport-relatief is.
  // Idempotent: renderBegeleiderDashboard() draait bij elke refreshData()/renderApp() opnieuw, maar
  // <body> blijft (i.t.t. #app) tussen renders bestaan — dus hergebruik het bestaande element i.p.v.
  // telkens een nieuwe knop toe te voegen.
  var bgVerversFab=document.getElementById('bg-ververs-fab');
  if(!bgVerversFab){
    bgVerversFab=document.createElement('button');
    bgVerversFab.id='bg-ververs-fab';
    bgVerversFab.setAttribute('aria-label','Ververs');
    bgVerversFab.title='Ververs';
    bgVerversFab.style.cssText='position:fixed;bottom:24px;left:24px;z-index:500;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:var(--panel);border:1px solid var(--border2);box-shadow:0 4px 16px rgba(0,0,0,.15);cursor:pointer;font-size:18px;color:var(--sub)';
    bgVerversFab.innerHTML='&#8635;';
    bgVerversFab.onclick=function(){ refreshData(); };
    document.body.appendChild(bgVerversFab);
  }

  laadRisicoBadges();
  laadDocFlowStatus();
  bgLaadConsistentie();
  if(typeof bgLaadCommunicatie==='function')bgLaadCommunicatie(); // KVM-009 C1 (mna/28)
  if(window.kvmDoclinks&&typeof isTussen==='function'&&isTussen())kvmDoclinks.laad(ge('bg-doclinks-sectie'),WORKER,S.code,S._bgKey||''); // KVM-072 (assets/kvm-doclinks.js)
  (function(){
    var chk=document.getElementById('bg-ca-chk'); var det=document.getElementById('bg-ca-detail');
    var btn=document.getElementById('bg-ca-opslaan');
    if(chk)chk.addEventListener('change',function(){ if(det)det.style.display=chk.checked?'block':'none'; });
    if(btn)btn.addEventListener('click',async function(){
      btn.disabled=true;btn.textContent='Opslaan...';
      var payload={code:S.code,getoetst:!!(chk&&chk.checked),door:(document.getElementById('bg-ca-door')||{}).value||'',notitie:(document.getElementById('bg-ca-notitie')||{}).value||''};
      try{
        var r=await fetch(WORKER+'/mna/clientacceptatie',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(payload)});
        var d=await r.json();
        if(r.ok&&d.ok){
          S.traject.clientacceptatie_getoetst=d.getoetst?1:0;
          S.traject.clientacceptatie_door=payload.door; S.traject.clientacceptatie_notitie=payload.notitie;
          S.traject.clientacceptatie_datum=d.getoetst?Date.now():0;
          if(det)det.style.display=d.getoetst?'none':'block';
          toast(d.getoetst?'Cliëntacceptatie bevestigd — zichtbaar bij volgende keer openen':'Opgeslagen','ok');
          btn.disabled=false;btn.textContent='Bevestigen & opslaan';
        } else { toast('Fout: '+(d.error||'onbekend'),'err'); btn.disabled=false;btn.textContent='Bevestigen & opslaan'; }
      }catch(e){ toast('Netwerkfout bij opslaan.','err'); btn.disabled=false;btn.textContent='Bevestigen & opslaan'; }
    });
  })();

  // Fase accordeon
  app.querySelectorAll('.bg-fase-hdr').forEach(function(hdr){
    hdr.addEventListener('click',function(){
      var body=app.querySelector('.bg-fase-body[data-fase="'+hdr.dataset.fase+'"]');
      if(body)body.style.display=body.style.display==='none'?'block':'none';
    });
  });

  // Documenten/Communicatie/Analyse-secties inklapbaar (16 aug 2026)
  app.querySelectorAll('.bg-sec-hdr').forEach(function(hdr){
    hdr.addEventListener('click',function(){
      var sec=hdr.dataset.sec;
      var body=app.querySelector('.bg-sec-body[data-sec="'+sec+'"]');
      var chevron=app.querySelector('.bg-sec-chevron[data-sec="'+sec+'"]');
      if(!body)return;
      var open=body.style.display!=='none';
      body.style.display=open?'none':'block';
      if(chevron)chevron.innerHTML=open?'&#9660;':'&#9650;';
    });
  });

  // Koper-toegang beheren (gefaseerd, per DD-categorie)
  var tgBtn=document.getElementById('bg-toegang');
  if(tgBtn)tgBtn.onclick=function(){ toonKoperToegangModal(app); };
  var gsBtn=document.getElementById('bg-groepsstructuur');
  if(gsBtn)gsBtn.onclick=function(){ toonGroepsstructuurModal(app); };
  var ptBtn=document.getElementById('bg-partners');
  if(ptBtn)ptBtn.onclick=function(){ toonPartnersModal(app); };

  // #67: dossier downloaden (zelfde export als in het adviseursportaal); de server bepaalt traject en rechten.
  var dlBtn=document.getElementById('bg-dossier-download');
  if(dlBtn)dlBtn.onclick=async function(){
    if(dlBtn.disabled)return;
    dlBtn.disabled=true;var oud=dlBtn.innerHTML;dlBtn.textContent='Dossier wordt samengesteld...';
    try{
      var r=await fetchMetTimeout(WORKER+'/mna/begeleider/export?code='+encodeURIComponent(S.code),{method:'GET',headers:{'x-tussen-key':S.code},cache:'no-store'},90000);
      if(!r.ok){var j=await r.json().catch(function(){return null;});toast('Dossier downloaden mislukt: '+((j&&j.error)||('fout '+r.status)),'err',7000);return;}
      var blob=await r.blob();
      var naam=((r.headers.get('content-disposition')||'').match(/filename="([^"]+)"/)||[])[1]||('dossier-'+S.code+'.txt');
      var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=naam;document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(url);},2000);
      toast('Dossier gedownload.','ok',4000);
    }catch(e){toast('Dossier downloaden mislukt: geen verbinding. Probeer het opnieuw.','err',6000);}
    finally{dlBtn.disabled=false;dlBtn.innerHTML=oud;}
  };

  koppelVerwijderAkkoord(); // ACCEPT-007
  // Traject afsluiten: dossier-export (ZIP + DD-rapport), downloadmail, daarna 14 dagen tot verwijdering
  var afsBtn=document.getElementById('bg-afsluiten');
  if(afsBtn)afsBtn.onclick=async function(){
    var uitleg='Weet u zeker dat u dit traject wilt AFSLUITEN?\n\n'
      +'Wat er dan gebeurt:\n'
      +'1. Het volledige dossier (alle documenten + DD-eindrapport) wordt als ZIP klaargezet.\n'
      +'2. U ontvangt per e-mail een downloadlink die 14 dagen geldig is.\n'
      +'3. Na 14 dagen worden de documenten DEFINITIEF van het platform verwijderd.\n'
      +'4. Het traject kan daarna niet meer worden gewijzigd.\n\n'
      +'U bent na download zelf verantwoordelijk voor archivering.';
    if(!confirm(uitleg))return;
    if(!confirm('Laatste bevestiging: traject "'+(S.traject.kantoor_naam||S.code)+'" definitief afsluiten?'))return;
    afsBtn.disabled=true;afsBtn.textContent='Dossier wordt samengesteld...';
    var r=await fetch(WORKER+'/mna/traject/afsluiten/'+S.code,{method:'POST',headers:{'x-tussen-key':S.code}}).then(function(x){return x.json();}).catch(function(){return{};});
    if(r.ok){
      toast('Traject afgesloten. De downloadlink ('+r.documenten+' documenten + DD-rapport) is per e-mail verstuurd en 14 dagen geldig.','ok',9000);
      if(r.download_url){ try{ window.open(r.download_url,'_blank'); }catch(e){} }
      S.traject.status='afgesloten';
      renderApp();
    } else {
      toast('Afsluiten mislukt: '+(r.error||'onbekende fout'),'err',6000);
      afsBtn.disabled=false;afsBtn.textContent='🏁 Traject afsluiten';
    }
  };

  // Verplichte controlestap vóór versturen: checkbox-html + koppel disable/enable aan verstuurknoppen
  function akkoordHtml(id){
    return '<div style="margin-top:.85rem;padding:.6rem .85rem;background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);font-size:11px;color:var(--sub);line-height:1.6;display:flex;gap:8px;align-items:flex-start"><span style="font-size:14px;line-height:1">&#129302;</span><span><strong>AI-gegenereerd (bèta):</strong> deze tekst is automatisch opgesteld door kunstmatige intelligentie op basis van de template en de ingevoerde gegevens. Dit kan fouten, verkeerde bedragen of onvolledige/onjuiste clausules bevatten — dit is geen juridisch advies.</span></div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);margin-top:.6rem;cursor:pointer"><input type="checkbox" id="'+id+'" style="width:15px;height:15px"> Ik heb dit document gecontroleerd en aangepast waar nodig (namen, bedragen, datum én de tekst passend bij deze specifieke situatie — dit is een uitgangspunt, geen kant-en-klaar juridisch advies)</label>';
  }
  // Retourneert een controller met setOverride(bool) — nodig omdat de checkbox-eis ("ik heb dit
  // document gecontroleerd") niet zinvol is bij een eigen geüpload bestand: er is dan niets
  // gegenereerds om te controleren, dus schakelt wireEigenPdf hieronder 'm dan uit.
  function wireAkkoord(checkboxId, buttonIds){
    var ids=Array.isArray(checkboxId)?checkboxId:[checkboxId];
    var cbs=ids.map(function(id){return document.getElementById(id);}).filter(Boolean);
    var btns=buttonIds.map(function(id){return document.getElementById(id);}).filter(Boolean);
    var override=false;
    function toepassen(){
      var ok=override||(cbs.length>0&&cbs.every(function(c){return c.checked;}));
      btns.forEach(function(b){b.disabled=!ok;b.style.opacity=ok?'1':'.45';b.style.cursor=ok?'pointer':'not-allowed';});
    }
    cbs.forEach(function(c){c.onchange=toepassen;});
    toepassen();
    return {setOverride:function(actief){override=actief;toepassen();}};
  }
  // Dealvoorstel-specifieke poort (ChatGPT-promptreview B3, 31 aug 2026): drie gerichte checks
  // i.p.v. één generieke, precies de drie dingen die bij een AI-document misgaan.
  function akkoordHtmlDv(prefix){
    var wrap='display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--muted);margin-top:.5rem;cursor:pointer';
    var box='width:15px;height:15px;margin-top:2px;flex-shrink:0';
    return '<div style="margin-top:.85rem;padding:.6rem .85rem;background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);font-size:11px;color:var(--sub);line-height:1.6"><strong>&#129302; AI-gegenereerd (b&egrave;ta)</strong> &mdash; kan fouten, verkeerde bedragen of onjuiste clausules bevatten. Loop de drie punten hieronder na v&oacute;&oacute;r verzending:</div>'
      +'<label style="'+wrap+'"><input type="checkbox" id="'+prefix+'-bedrag" style="'+box+'"> De bedragen in de lopende tekst kloppen met de tabellen (koopsom, ondernemingswaarde, escrow, earn-up).</label>'
      +'<label style="'+wrap+'"><input type="checkbox" id="'+prefix+'-intern" style="'+box+'"> Er staat geen interne informatie in de tekst die naar de koper gaat (walk-awayprijs, BATNA, onderhandeltactiek).</label>'
      +'<label style="'+wrap+'"><input type="checkbox" id="'+prefix+'-clausule" style="'+box+'"> De tekst past bij deze specifieke situatie en is waar nodig aangepast (namen, datum, formuleringen). Dit is een uitgangspunt, geen kant-en-klaar juridisch advies.</label>';
  }

  // Interne goedkeuring (approval workflow, 25 juli 2026 — op uitdrukkelijk verzoek van Marcel de
  // lichte variant: self-attestatie + logboek, geen apart multi-persoons-rollensysteem). Vóór het
  // versturen van een bod (indicatieve bieding) of LOI moet expliciet worden vastgelegd wie dit
  // intern heeft goedgekeurd — gelogd via het bestaande auditlog-endpoint (secAuditLog, mna_audit-
  // tabel), geen nieuwe backend-route nodig. Losstaand van de bestaande akkoord-checkbox hierboven
  // (die gaat over "ik heb de AI-tekst gecontroleerd"): dit is een aparte, altijd-verplichte stap.
  // Fusie (backlogpunt 4.5): een fusie vereist gezamenlijke besluitvorming vanuit beide besturen —
  // dan vraagt de interne-goedkeuring twee namen (één per fusiepartij), beide verplicht vóór
  // verzending, beide gelogd. Blijft de lichte variant (self-attestatie + logboek, geen rollensysteem):
  // de twee namen worden gecombineerd in hetzelfde `goedgekeurd_door`-veld, dus geen backend-wijziging.
  function _isFusieTraject(){ return (S.traject&&S.traject.traject_type)==='Fusie'; }
  function interneGoedkeuringHtml(id){
    var stl='width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px';
    if(_isFusieTraject()){
      var pl=partijLabels('Fusie');
      // P2-28: de kop geldt voor twee velden en is dus geen label; elk veld krijgt een eigen gekoppeld label.
      var lbl='font-size:11px;color:var(--muted);display:block;margin-bottom:4px';
      return '<div style="margin-top:.6rem"><div style="'+lbl+'">Intern goedgekeurd door — beide besturen, verplicht vóór verzending</div>'
        +'<label for="'+id+'" style="'+lbl+'">Naam — namens '+esc(pl.sectie1)+'</label>'
        +'<input type="text" id="'+id+'" placeholder="Naam — namens '+esc(pl.sectie1)+'" style="'+stl+';margin-bottom:6px">'
        +'<label for="'+id+'-b" style="'+lbl+'">Naam — namens '+esc(pl.sectie2)+'</label>'
        +'<input type="text" id="'+id+'-b" placeholder="Naam — namens '+esc(pl.sectie2)+'" style="'+stl+'"></div>';
    }
    return '<div style="margin-top:.6rem"><label for="'+id+'" style="font-size:11px;color:var(--muted);display:block;margin-bottom:4px">Intern goedgekeurd door (naam) — verplicht vóór verzending</label>'
      +'<input type="text" id="'+id+'" placeholder="Voor- en achternaam" style="'+stl+'"></div>';
  }
  function wireInterneGoedkeuring(naamId,akkoordId,buttonIds){
    var naamInput=document.getElementById(naamId);
    var naamInputB=document.getElementById(naamId+'-b'); // alleen bij Fusie
    var akkoordCb=document.getElementById(akkoordId);
    var pdfOverride=false;
    function toepassen(){
      var naamOk=naamInput&&naamInput.value.trim().length>0&&(!naamInputB||naamInputB.value.trim().length>0);
      var akkOk=pdfOverride||(akkoordCb&&akkoordCb.checked);
      var ok=naamOk&&akkOk;
      buttonIds.forEach(function(id){
        var b=document.getElementById(id);
        if(b){b.disabled=!ok;b.style.opacity=ok?'1':'.45';b.style.cursor=ok?'pointer':'not-allowed';}
      });
    }
    if(naamInput)naamInput.oninput=toepassen;
    if(naamInputB)naamInputB.oninput=toepassen;
    if(akkoordCb){var orig=akkoordCb.onchange;akkoordCb.onchange=function(e){if(orig)orig.call(this,e);toepassen();};}
    toepassen();
    return {setPdfOverride:function(actief){pdfOverride=actief;toepassen();},getNaam:function(){
      if(!naamInput)return '';
      var a=naamInput.value.trim();
      if(naamInputB){var pl=partijLabels('Fusie');return pl.sectie1+': '+a+' · '+pl.sectie2+': '+naamInputB.value.trim();}
      return a;
    }};
  }

  // Eigen PDF-upload: alternatief voor het gegenereerde document. Herbruikbaar voor elk documenttype.
  var EIGEN_DOC_MIMES=['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword'];
  function eigenDocTypeOk(f){
    if(EIGEN_DOC_MIMES.indexOf(f.type)!==-1)return true;
    var naam=(f.name||'').toLowerCase();
    return naam.endsWith('.pdf')||naam.endsWith('.docx')||naam.endsWith('.doc');
  }
  function eigenPdfHtml(id){
    return '<div style="margin-top:.75rem;padding-top:.75rem;border-top:1px dashed var(--border2)">'
      +'<label style="font-size:11px;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer">'
      +'<input type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" id="'+id+'-file" style="font-size:11px;max-width:220px">'
      +'<span>Of: eigen PDF/Word-bestand gebruiken i.p.v. dit document</span></label>'
      +'<div id="'+id+'-naam" style="font-size:11px;color:var(--teal);margin-top:4px;display:none"></div>'
      +'</div>';
  }
  // Kernflow-review 19 sep 2026 (P1, "Buiten Signhost om getekend" uitbreiden met optioneel
  // bewijsstuk): zelfde bestandsveld-UI/logica als eigenPdfHtml()/wireEigenPdf() hierboven, alleen
  // met een andere, bij déze context passende tekst — hier vervangt het bestand niets, het is een
  // OPTIONEEL bewijsstuk náást de naamregistratie. De bestaande registratie-zonder-bestand-flow moet
  // onveranderd blijven werken (Marcel expliciet: niet verplicht maken).
  function eigenPdfBewijsHtml(id){
    return '<div style="margin:.5rem 0 .75rem;padding-top:.5rem;border-top:1px dashed var(--border2)">'
      +'<label style="font-size:11px;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer">'
      +'<input type="file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" id="'+id+'-file" style="font-size:11px;max-width:220px">'
      +'<span>Ondertekend bestand toevoegen (optioneel)</span></label>'
      +'<div id="'+id+'-naam" style="font-size:11px;color:var(--teal);margin-top:4px;display:none"></div>'
      +'</div>';
  }
  // Bouwt de vervolgtekst voor de bevestigingsmelding na "Buiten Signhost om getekend" — Marcel
  // expliciet: de UI moet ondubbelzinnig tonen of er een bestand bij zit, en zo ja of dat daadwerkelijk
  // bewaard kon worden (niet stilzwijgend aannemen dat opslaan altijd lukt, zelfde patroon als de
  // bestaande eigen-PDF-opslag-mislukt-meldingen bij nda/loi/bem/excl hierboven).
  function hgBewijsToastSuffix(staat,resp){
    if(!staat.base64)return ' — geen bestand toegevoegd.';
    if(resp&&resp.bewijs_opgeslagen)return ' — bestand bewaard, terug te vinden bij dit document.';
    return ' — LET OP: het bestand kon niet worden opgeslagen in het platform. Bewaar zelf een kopie.';
  }
  // staat = {base64:null,naam:null,mime:null} — gedeeld object dat de verstuur-handler leest.
  // onWissel(actief) wordt aangeroepen zodra een bestand gekozen/verwijderd wordt (bv. om Print uit te schakelen).
  function wireEigenPdf(id, staat, onWissel){
    var fileInput=document.getElementById(id+'-file');
    if(!fileInput)return;
    fileInput.onchange=function(){
      var f=fileInput.files[0];
      var naamDiv=document.getElementById(id+'-naam');
      if(!f){ staat.base64=null; staat.naam=null; staat.mime=null; if(naamDiv)naamDiv.style.display='none'; if(onWissel)onWissel(false); return; }
      if(!eigenDocTypeOk(f)){ toast('Alleen PDF- of Word-bestanden (.pdf, .docx, .doc) zijn toegestaan.','err'); fileInput.value=''; return; }
      var reader=new FileReader();
      reader.onload=function(e){
        staat.base64=String(e.target.result).split(',')[1]||'';
        staat.naam=f.name;
        staat.mime=f.type||(f.name.toLowerCase().endsWith('.docx')?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':f.name.toLowerCase().endsWith('.doc')?'application/msword':'application/pdf');
        if(naamDiv){naamDiv.style.display='block';naamDiv.textContent='✓ '+f.name+' geselecteerd — wordt verstuurd in plaats van het gegenereerde document.';}
        if(onWissel)onWissel(true);
      };
      reader.readAsDataURL(f);
    };
  }

  // Bestaande versie tonen i.p.v. blind opnieuw genereren (19 aug 2026, Marcel: als een NDA al
  // gegenereerd is — of een eigen NDA is geüpload — en (eventueel buiten Signhost om) getekend, moet
  // die vastgelegd én terug te vinden zijn, niet weggeklikt worden door meteen een nieuwe te maken).
  // Zoekt zowel de AI-gegenereerde variant (bijv. 'nda') als de geüploade variant ('nda_upload') en
  // toont de meest recente van de twee; alleen als geen van beide bestaat, gaat het gewone genereer-
  // pad (toonDocWaarschuwing + bgDoc) alsnog van start.
  // Productpunt 16 (13 okt 2026): volgnummer van de laatste bgToonOfGenereerDoc-aanroep; een ouder
  // antwoord (dubbelklik, ander documenttype, andere weergave in bg-doc-out) doet niets.
  var bgVersieLaadNr=0;
  async function bgToonOfGenereerDoc(type){
    var out=document.getElementById('bg-doc-out');
    var nr=++bgVersieLaadNr, sessie=S, code=S.code;
    out.style.display='block';
    out.innerHTML='<div id="bg-doc-versie-laad" data-nr="'+nr+'" style="color:var(--muted);font-size:13px;padding:1rem;background:var(--card);border-radius:var(--r2)">Laden...</div>';
    // Marcel, 11 sep 2026: "als een document gegenereerd wordt moet dat zichtbaar gebeuren, zonder
    // scrollen" — deze functie toont zowel een vers gegenereerd als een al bestaand document; scroll
    // meteen (niet pas ná de fetch hieronder) zodat het "Laden..."-blok zelf al in beeld komt.
    bgToonUitvoer(out);
    // Een mislukte leesactie (netwerk, 401/403/5xx, onleesbaar) is "onbekend", niet "geen versie": dan
    // geen documentwaarschuwing/generatie, maar een eerlijke melding met opnieuw proberen.
    var alle=await leesVersieLijst(WORKER+'/mna/versies/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}}).catch(function(){return null;});
    var laadEl=document.getElementById('bg-doc-versie-laad');
    if(nr!==bgVersieLaadNr||S!==sessie||S.code!==code||document.getElementById('bg-doc-out')!==out||!laadEl||laadEl.getAttribute('data-nr')!==String(nr))return;
    if(!alle){
      out.innerHTML='<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r2);padding:1rem;font-size:13px;color:var(--red)">De documentgeschiedenis kon niet worden geladen. Daardoor is niet te zien of er al een versie bestaat; er is niets gegenereerd. <button id="bg-doc-versie-opnieuw" class="btn-ghost" style="font-size:12px;padding:4px 12px;margin-left:6px">Opnieuw proberen</button></div>';
      var opnieuwBtn=document.getElementById('bg-doc-versie-opnieuw');
      if(opnieuwBtn)opnieuwBtn.onclick=function(){ bgToonOfGenereerDoc(type); };
      return;
    }
    var varianten=[type,type+'_upload'];
    var matches=alle.filter(function(v){return varianten.indexOf(v.doc_type)!==-1;});
    matches.sort(function(a,b){return b.created_at-a.created_at;});
    if(matches.length){
      await bgToonBestaandeVersie(type,matches[0]);
    }else{
      toonDocWaarschuwing(type,function(){ bgDoc(type); });
    }
  }

  async function bgToonBestaandeVersie(type,v){
    var out=document.getElementById('bg-doc-out');
    var labels={nda:'NDA',loi:'LoI',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'};
    var kleuren={nda:'#7c5cbf',loi:'var(--gold)',bem:'#2a5ea0',excl:'#1a7a5e'};
    var getekendVeld={nda:'nda_getekend',loi:'loi_getekend',bem:'bem_getekend',excl:'excl_getekend'}[type];
    var datumVeld={nda:'nda_getekend_datum',loi:'loi_getekend_datum',bem:'bem_datum',excl:'excl_datum'}[type];
    var getekend=S.traject&&S.traject[getekendVeld];
    var datum=S.traject&&S.traject[datumVeld];
    var isUpload=v.doc_type.indexOf('_upload')!==-1;
    var vd=await fetch(WORKER+'/mna/versie/'+v.id+'?code='+encodeURIComponent(S.code)).then(function(r){return r.json();}).catch(function(){return{};});
    var t2=S.traject||{};
    var isSell=(t2.opdrachtgever_rol==='koper')?false:(!t2.traject_type||t2.traject_type==='Verkoop'||t2.traject_type==='Opvolging');
    var heeftTekst=!!(vd&&vd.tekst);
    // Bugfix 13 sep 2026 (Marcel: "getekend, maar ik kan hem niet printen hier of nogmaals versturen
    // of opslaan. moet overal kunnen."): deze weergave (een al bestaande/getekende versie, i.p.v.
    // net gegenereerd) toonde tot nu toe alléén "Nieuwe versie genereren" — geen Print-, verstuur- of
    // Signhost-knop, ook niet als het document al lang klaar was. Krijgt nu dezelfde actieknoppen als
    // een vers gegenereerd document (zie bgDoc hieronder); Signhost/Buiten-Signhost-om alleen als het
    // nog niet getekend is, Print en Verstuur altijd (een al getekend document opnieuw printen/
    // versturen is een normale, legitieme actie — bijv. een kopie voor de andere partij).
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem;flex-wrap:wrap;gap:6px">'
      +'<div style="font-size:11px;font-weight:600;color:'+kleuren[type]+';text-transform:uppercase;letter-spacing:.1em">'+labels[type]+(isUpload?' (geüpload)':'')+' — laatste versie'+(v.versie?' v'+v.versie:'')+'</div>'
      +(getekend?'<span style="font-size:11px;padding:3px 10px;border-radius:12px;background:var(--teal-bg);border:1px solid var(--teal);color:var(--teal)">&#10003; Getekend door '+esc(getekend)+(datum?' &middot; '+new Date(datum).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}):'')+'</span>'
        :'<span style="font-size:11px;padding:3px 10px;border-radius:12px;background:var(--gold-bg);border:1px solid var(--gold);color:var(--gold)">Nog niet getekend</span>')
      +'</div>'
      // Legacy-documentreviewcyclus (BEM 21 sep 2026, Excl 22 sep 2026): reactiestatus van de
      // partij(en) (async geladen, zie bgLaadLegacyReviewStatus hieronder — leeg zolang er geen
      // tos_document voor dit document bestaat, bijv. verstuurd vóór deze feature).
      +((type==='bem'||type==='excl')?'<div id="bg-legacy-review-status" style="margin-bottom:.75rem"></div>':'')
      +(heeftTekst
        ?'<textarea id="bg-doc-tekst" readonly style="width:100%;height:280px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-family:Georgia,serif;font-size:12px;line-height:1.8;padding:1rem;outline:none;resize:vertical">'+esc(vd.tekst)+'</textarea>'
        :'<div style="font-size:12px;color:var(--muted);padding:1rem;background:var(--card);border-radius:var(--r)">Geüpload bestand, geen tekstweergave beschikbaar. <a href="'+WORKER+'/mna/document/download/'+v.id+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" style="color:var(--teal)">&#8681; Download</a></div>')
      +(heeftTekst?'<div style="margin-top:.4rem;padding:.5rem .7rem;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);font-size:11px;color:var(--muted);font-style:italic;line-height:1.6">'+esc(RELIANCE_VOETTEKST)+'<div style="font-style:normal;margin-top:2px;color:var(--muted);opacity:.8">Bij versturen (e-mail/Signhost) wordt deze slotregel automatisch aan het document toegevoegd. Bij printen/bekijken vraagt het platform u dit eerst te bevestigen.</div></div>':'')
      +(heeftTekst?akkoordHtml('bg-doc-akkoord'):'')
      +(heeftTekst&&type==='loi'?interneGoedkeuringHtml('bg-goedkeuring-naam'):'')
      +'<div style="display:flex;gap:8px;margin-top:.75rem;flex-wrap:wrap">'
      +(heeftTekst?'<button id="bg-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print</button>':'')
      +(heeftTekst?'<button id="bg-email" class="btn" style="font-size:12px;padding:6px 14px;background:'+kleuren[type]+'">&#9993; Verstuur naar partijen</button>':'')
      +(heeftTekst&&!getekend?'<button id="bg-signhost" class="btn" style="font-size:12px;padding:6px 14px;background:var(--teal)">&#9998; Signhost</button>':'')
      +(heeftTekst&&!getekend?'<button id="bg-handmatig-getekend" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128221; Buiten Signhost om getekend</button>':'')
      +'<button id="bg-doc-nieuw" class="btn-outline" style="font-size:12px;padding:6px 14px">&#8635; Nieuwe versie genereren</button>'
      +'</div>'
      +(heeftTekst?eigenPdfHtml('bg-pdf'):'')
      +'</div>';
    var nieuwBtn=document.getElementById('bg-doc-nieuw');
    if(nieuwBtn)nieuwBtn.onclick=function(){ toonDocWaarschuwing(type,function(){ bgDoc(type); }); };
    if(type==='bem'||type==='excl')bgLaadLegacyReviewStatus(type);
    if(!heeftTekst)return;
    var bgAkkoordCtrl=wireAkkoord('bg-doc-akkoord', ['bg-email','bg-signhost'].filter(function(id){return document.getElementById(id);}));
    var bgGoedkeuringCtrl=type==='loi'?wireInterneGoedkeuring('bg-goedkeuring-naam','bg-doc-akkoord',['bg-email','bg-signhost'].filter(function(id){return document.getElementById(id);})):null;
    var bgPdfStaat={base64:null,naam:null};
    wireEigenPdf('bg-pdf', bgPdfStaat, function(actief){
      var pb=document.getElementById('bg-print');
      if(pb){pb.disabled=actief;pb.style.opacity=actief?'.4':'1';}
      bgAkkoordCtrl.setOverride(actief);
      if(bgGoedkeuringCtrl)bgGoedkeuringCtrl.setPdfOverride(actief);
    });
    var printBtn=document.getElementById('bg-print');
    if(printBtn)printBtn.onclick=function(){ printDoc(document.getElementById('bg-doc-tekst').value, {nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'}[type]||type, type); };
    var emailBtn=document.getElementById('bg-email');
    if(emailBtn)emailBtn.onclick=function(){
      var ebtn=this;
      if(type==='loi')secAuditLog('interne_goedkeuring',{document_type:'loi',verzendkanaal:'email',goedgekeurd_door:(bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'')});
      var vt=document.getElementById('bg-doc-tekst').value;
      var vtPh=resterendePlaceholders(vt);
      if(!(S.traject&&S.traject.clientacceptatie_getoetst) && !confirm('Cliëntacceptatie is voor dit traject nog niet als getoetst gemarkeerd (Wwft / AV art. 4). Toch versturen?')){ return; }
      if(vtPh.length && !confirm('Let op: er staan nog '+vtPh.length+' oningevulde plek'+(vtPh.length===1?'':'ken')+' in het document:\n\n'+vtPh.slice(0,12).join('\n')+'\n\nToch versturen naar partijen?')){ return; }
      var titelLbl={nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'}[type]||type;
      toonRelianceAkkoord(titelLbl,type,async function(){
      ebtn.disabled=true;ebtn.textContent='Versturen...';
      var toList;
      if(type==='bem'){
        toList=isSell?[t2.contact_email,t2.begeleider_email].filter(Boolean):[t2.koper_email,t2.begeleider_email].filter(Boolean);
      } else {
        toList=[t2.contact_email,t2.begeleider_email,t2.koper_email].filter(Boolean);
      }
      var epMap={nda:'/mna/nda/email',loi:'/mna/loi/email',bem:'/mna/bem/email',excl:'/mna/exclusief/email'};
      var ep=epMap[type]||'/mna/bem/email';
      var payload={code:S.traject.id,to:toList};
      if(type==='nda')payload.nda_tekst=vt;
      else if(type==='loi'){payload.loi_tekst=vt;payload.goedgekeurd_door=bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'';}
      else if(type==='excl')payload.excl_tekst=vt;
      else{payload.bem_tekst=vt;payload.type=isSell?'verkoop':'aankoop';}
      if(bgPdfStaat.base64){payload.eigen_pdf_base64=bgPdfStaat.base64;payload.eigen_pdf_naam=bgPdfStaat.naam;payload.eigen_pdf_mime=bgPdfStaat.mime;}
      var er=await fetch(WORKER+ep,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(payload)});
      var ed=await er.json();
      if(ed.ok){ebtn.textContent=mailVerzendLabel(ed)||'✓ Verstuurd';if(ed.opslag_mislukt)toast((mailVerzendLabel(ed)?mailVerzendLabel(ed)+'. Daarnaast: ':'Verstuurd, maar ')+'het bestand kon niet blijvend worden opgeslagen in het platform — download achteraf werkt hierdoor niet. Bewaar zelf een kopie.','err',8000);
        // P1-fix (Breaker-heropname 22 sep 2026): dit veld bestond al (bem/excl), maar werd nergens
        // getoond — de begeleider zag dus nooit dat de reviewcyclus-registratie was mislukt (en dus
        // dat tekenen terecht geblokkeerd blijft tot een geslaagde herverzending).
        if(ed.review_registratie_mislukt)toast((mailVerzendLabel(ed)?mailVerzendLabel(ed)+'. Daarnaast: ':'Verstuurd, maar ')+'de koppeling aan de reviewcyclus is mislukt — de partij kan het document nog niet beoordelen. Verstuur het document opnieuw.','err',9000);
      }else{toast('Fout: '+(ed.error||'onbekend'),'err');ebtn.disabled=false;ebtn.textContent='✉ Verstuur';}
      });
    };
    var handmatigBtn=document.getElementById('bg-handmatig-getekend');
    if(handmatigBtn)handmatigBtn.onclick=function(){
      var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','handmatig-getekend-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
      mo.innerHTML='<div id="handmatig-getekend-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#128221; Buiten Signhost om getekend &mdash; '+(labels[type]||type)+'</div>'
        +'<div class="field"><label for="bg-hg-naam">Naam van degene die getekend heeft</label><input type="text" id="bg-hg-naam"></div>'
        +eigenPdfBewijsHtml('bg-hg-bewijs')
        +'<div id="bg-hg-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end">'
        +'<button class="btn-ghost" id="bg-hg-ann">Annuleren</button>'
        +'<button class="btn" id="bg-hg-ok">Vastleggen</button>'
        +'</div>';
      ov.appendChild(mo);document.body.appendChild(ov);
      ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
      document.getElementById('bg-hg-ann').onclick=function(){document.body.removeChild(ov);};
      var naamInput=document.getElementById('bg-hg-naam');
      naamInput.focus();
      var hgBewijsStaat={base64:null,naam:null,mime:null};
      wireEigenPdf('bg-hg-bewijs',hgBewijsStaat,null);
      document.getElementById('bg-hg-ok').onclick=async function(){
        var naam=naamInput.value.trim();
        var errEl=document.getElementById('bg-hg-err');
        if(!naam){errEl.style.display='block';errEl.textContent='Naam verplicht';return;}
        if(window.KVM_TESTONDERTEKENEN&&KVM_TESTONDERTEKENEN.actief()&&!(await KVM_TESTONDERTEKENEN.vraag()))return; // KVM-066: testomgeving, annuleren legt niets vast
        var btn=this;btn.disabled=true;btn.textContent='Vastleggen...';
        var hgPayload={code:S.code,document:type,naam:naam};
        if(hgBewijsStaat.base64){hgPayload.eigen_pdf_base64=hgBewijsStaat.base64;hgPayload.eigen_pdf_naam=hgBewijsStaat.naam;hgPayload.eigen_pdf_mime=hgBewijsStaat.mime;}
        var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(hgPayload)}).then(function(x){return x.json();}).catch(function(){return{};});
        if(r.ok){
          document.body.removeChild(ov);
          toast('Vastgelegd: '+(labels[type]||type)+' getekend door '+naam+hgBewijsToastSuffix(hgBewijsStaat,r),hgBewijsStaat.base64&&!r.bewijs_opgeslagen?'err':'ok',hgBewijsStaat.base64&&!r.bewijs_opgeslagen?8000:4000);
          // Bugfix 19 sep 2026 (kernflow-review): een lokale veldpatch + partiële re-render liet de
          // documentflow-kaart (status + VOLGENDE STAP-badge) stale staan tot een handmatige page-
          // reload — die kaart wordt elders, op een hoger niveau, berekend uit S.traject en werd hier
          // niet opnieuw gerenderd. refreshData() (bestaande functie, ook achter de "Ververs"-knop)
          // haalt het volledige traject opnieuw op en rendert de hele app opnieuw, dus ook deze kaart.
          await refreshData();
        }
        else{errEl.style.display='block';errEl.textContent=r.error||'Onbekende fout';btn.disabled=false;btn.textContent='Vastleggen';}
      };
    };
    var shBtn=document.getElementById('bg-signhost');
    if(shBtn)shBtn.onclick=function(){
      var tekst=document.getElementById('bg-doc-tekst').value;
      var defEmail=type==='bem'?(isSell?(t2.contact_email||''):(t2.koper_email||'')):(t2.contact_email||'');
      var defNaam=type==='bem'?(isSell?(t2.contact_naam||''):(t2.koper_contact||t2.koper_naam||'')):(t2.contact_naam||'');
      var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','signhost-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
      mo.innerHTML='<div id="signhost-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#9998; Verstuur via Signhost &mdash; '+(labels[type]||type)+'</div>'
        +'<div class="field"><label for="bg-sh-naam">Naam ondertekenaar</label><input type="text" id="bg-sh-naam" value="'+esc(defNaam)+'" placeholder="Voor- en achternaam"></div>'
        +'<div class="field"><label for="bg-sh-email">E-mail ondertekenaar</label><input type="email" id="bg-sh-email" value="'+esc(defEmail)+'" placeholder="E-mailadres"></div>'
        +'<div id="bg-sh-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end">'
        +'<button class="btn-ghost" id="bg-sh-ann">Annuleren</button>'
        +'<button class="btn" id="bg-sh-ok" style="background:var(--teal)">&#9998; Verstuur via Signhost</button>'
        +'</div>';
      ov.appendChild(mo);document.body.appendChild(ov);
      ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
      document.getElementById('bg-sh-ann').onclick=function(){document.body.removeChild(ov);};
      document.getElementById('bg-sh-ok').onclick=async function(){
        var btn=this;btn.disabled=true;btn.textContent='Versturen...';
        var naam=document.getElementById('bg-sh-naam').value.trim();
        var email=document.getElementById('bg-sh-email').value.trim();
        var errEl=document.getElementById('bg-sh-err');
        if(!email){errEl.style.display='block';errEl.textContent='E-mail verplicht';btn.disabled=false;btn.textContent='Verstuur';return;}
        var shPh=resterendePlaceholders(tekst);
        if(!(S.traject&&S.traject.clientacceptatie_getoetst) && !confirm('Cliëntacceptatie is voor dit traject nog niet als getoetst gemarkeerd (Wwft / AV art. 4). Toch via Signhost versturen?')){ btn.disabled=false; btn.textContent='✎ Verstuur via Signhost'; return; }
        if(shPh.length && !confirm('Let op: er staan nog '+shPh.length+' oningevulde plek'+(shPh.length===1?'':'ken')+' in het document:\n\n'+shPh.slice(0,12).join('\n')+'\n\nToch via Signhost versturen?')){ btn.disabled=false; btn.textContent='✎ Verstuur via Signhost'; return; }
        if(type==='loi')secAuditLog('interne_goedkeuring',{document_type:'loi',verzendkanaal:'signhost',goedgekeurd_door:(bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'')});
        toonRelianceAkkoord(labels[type]||type,type,async function(){
        var r=await fetch(WORKER+'/mna/signhost/stuur',{method:'POST',
          headers:{'Content-Type':'application/json','x-tussen-key':S.code},
          body:JSON.stringify({code:S.traject.id,doc_type:type,ondertekenaar_naam:naam,ondertekenaar_email:email,doc_tekst:tekst})});
        var rd=await r.json();
        if(rd.ok){
          document.body.removeChild(ov);
          toast('&#10003; '+(labels[type]||type)+' verstuurd via Signhost naar '+email,'ok',5000);
          var shBtnEl=document.getElementById('bg-signhost');
          if(shBtnEl){shBtnEl.disabled=true;shBtnEl.innerHTML='&#10003; Verstuurd';shBtnEl.style.opacity='.5';}
        }
        else{errEl.style.display='block';errEl.textContent=rd.error||'Fout';btn.disabled=false;btn.textContent='Verstuur';}
        });
      };
    };
  }

  // Legacy-documentreviewcyclus (BEM 21 sep 2026, gegeneraliseerd naar Excl 22 sep 2026): toont de
  // begeleider de reactiestatus (akkoord/wijziging gevraagd) op het laatst verstuurde document —
  // zelfde onderliggende architectuur/endpoints als MOU/LOI/NDA (worker/31-tos.js), alleen de
  // weergave is hier lokaal (BEM/Excl hebben geen eigen composer-view zoals bgMouRender()). Toont
  // niets als er geen tos_document bestaat (bijv. verstuurd vóór deze feature) — geen foutmelding,
  // gewoon leeg. BEM: één opdrachtgever moet akkoord geven. Excl: BEIDE partijen (Marcel expliciet
  // bevestigd, 22 sep 2026) — tosBerekenDocumentStatus() (backend) dwingt dat al generiek af, hier
  // alleen de bijpassende tekst.
  async function bgLaadLegacyReviewStatus(type){
    var slot=document.getElementById('bg-legacy-review-status');
    if(!slot)return;
    var profielPrefix=type.toUpperCase();
    try{
      var d=await fetchMetTimeout(WORKER+'/mna/tos/documenten/'+encodeURIComponent(S.code)+'?code='+encodeURIComponent(S.code),{headers:{'x-tussen-key':S.code}},12000).then(function(r){return r.json();});
      var docLijst=(d.documenten||[]).filter(function(x){return (x.profiel||'').split('@')[0]===profielPrefix;});
      var doc=docLijst[0];
      if(!doc)return;
      var dd=await fetchMetTimeout(WORKER+'/mna/tos/document/'+encodeURIComponent(doc.id)+'?code='+encodeURIComponent(S.code),{headers:{'x-tussen-key':S.code}},12000).then(function(r){return r.json();});
      var reacties=(dd&&dd.reacties)||[];
      var wieMoetAkkoord=type==='excl'?'Beide partijen moeten':'De opdrachtgever moet';
      var wieIsAkkoord=type==='excl'?'Beide partijen zijn':'De opdrachtgever is';
      var labels2={verstuurd:['Verstuurd — '+wieMoetAkkoord.charAt(0).toLowerCase()+wieMoetAkkoord.slice(1)+' nog reageren','var(--gold)'],goedgekeurd:['&#10003; '+wieIsAkkoord+' inhoudelijk akkoord — nu ondertekenen mogelijk','#1a7a5e'],wijziging_gevraagd:['&#9888; Er is een wijziging gevraagd — maak een nieuwe versie','var(--red)']};
      var statusInfo=labels2[doc.status]||[doc.status,'var(--muted)'];
      var html='<div style="font-size:12px;font-weight:600;color:'+statusInfo[1]+';margin-bottom:.4rem">'+statusInfo[0]+'</div>';
      if(reacties.length){
        html+='<div style="font-size:11px;line-height:1.7;padding:.5rem .75rem;background:rgba(0,0,0,.03);border-radius:6px">'
          +reacties.map(function(r){
            var dt=r.responded_at?new Date(r.responded_at).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}):'';
            var naam=r.party_role==='verkoper'?'Verkoper':'Koper';
            if(r.response==='akkoord')return '<div style="color:#1a7a5e">&#10003; '+naam+': akkoord'+(dt?' &middot; '+dt:'')+'</div>';
            return '<div style="color:var(--red)">&#9888; '+naam+': wijziging gevraagd'+(dt?' &middot; '+dt:'')+'</div>'
              +(r.toelichting?'<div style="margin:2px 0 0 1.1rem;color:var(--mid);font-style:italic">"'+esc(r.toelichting)+'"</div>':'')
              +(r.wijzigingsvoorstel?'<div style="margin:0 0 0 1.1rem;color:var(--mid)"><strong>Voorstel:</strong> '+esc(r.wijzigingsvoorstel)+'</div>':'');
          }).join('')
          +'</div>';
      }
      slot.innerHTML=html;
    }catch(e){}
  }

  // Document genereren helper
  // ISSUE-25 (juridische review 3 sep 2026): een gegenereerd document mag niet als definitief/
  // verzendbaar worden aangeboden met nog-oningevulde placeholders. resterendePlaceholders()
  // vindt [vierkante-haak]- en {{dubbele-accolade}}-plekken; de begeleider krijgt een zichtbare
  // waarschuwing én een bevestigingsvraag bij versturen/Signhost. Gehoist naar deze buitenste scope
  // (13 sep 2026) zodat ook bgToonBestaandeVersie() 'm kan gebruiken — was voorheen alleen lokaal
  // binnen bgDoc() gedefinieerd.
  function resterendePlaceholders(txt){
    var set={}; var out=[]; var re=/\[[^\]\n]{1,60}\]|\{\{[^}\n]{1,60}\}\}/g; var m;
    while((m=re.exec(String(txt||'')))){ var v=m[0]; if(!set[v]){ set[v]=1; out.push(v); } }
    return out;
  }
  // Laatst verstuurde dealvoorstel-cijfers voor de LoI-melding (zie bgDoc). Productpunt 16: een
  // mislukte leesactie geeft leesfout:true i.p.v. stil "geen dealvoorstel gevonden".
  async function bgLeesDealvoorstelCijfers(){
    var dvVersies;
    try{ dvVersies=await leesVersieLijst(WORKER+'/mna/versies/'+encodeURIComponent(S.code)+'/dealvoorstel'); }
    catch(e){ return {cijfers:null,leesfout:true}; }
    var dvLaatste=dvVersies.length?dvVersies[0]:null;
    var dvCijfers=null;
    if(dvLaatste&&dvLaatste.cijfers_json){
      try{var dvC=JSON.parse(dvLaatste.cijfers_json);if(dvC&&dvC.p&&dvC.closing)dvCijfers=dvC;}catch(dvParseErr){}
    }
    return {cijfers:dvCijfers,leesfout:false};
  }
  async function bgDoc(type){
    var out=document.getElementById('bg-doc-out');
    var bgDocSessie=S, bgDocCode=S.code;
    out.style.display='block';
    // Prominent zichtbaar maken (21 aug 2026, Marcel — herhaaldelijk gevraagd): een grijze regel
    // onderin een uitgeklapt paneel werd gemist. Toast() verschijnt altijd bovenop, ongeacht scrollpositie.
    var bgDocLabels={nda:'NDA',loi:'LoI',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'};
    toast('⚙️ Bezig met genereren: '+(bgDocLabels[type]||type)+'...','info',4000);
    out.innerHTML='<div style="color:var(--muted);font-size:13px;padding:1rem;background:var(--card);border-radius:var(--r2)">Genereren... (15-30 sec)</div>';
    var t2=S.traject;
    // isSell bepaald door opdrachtgever_rol: koper=buy-side, anders sell-side
    var isSell=(t2.opdrachtgever_rol==='koper')?false:(!t2.traject_type||t2.traject_type==='Verkoop'||t2.traject_type==='Opvolging');
    var isOpvolging=t2.traject_type==='Opvolging';
    // Bugfix 13 sep 2026 (Marcel: "excl brief template ontbreekt"): geen ontbrekend template, maar
    // een sleutel-mismatch — BF_TEMPLATES en de mna_templates-upload (marilyn) gebruiken voor de
    // Exclusiviteitsbrief de sleutel 'exclusief', terwijl deze regel tot nu toe gewoon 'excl' opvroeg
    // (de sleutel die elders — concept-opslaan, mna_doc_versies, bgToonOfGenereerDoc — wél correct is
    // en dus ongewijzigd blijft). Resultaat: /mna/template/excl vond nooit iets, viel terug op
    // '[standaard template]', terwijl er allang een volledige, echte template bestond.
    var tplType=type==='bem'?(isOpvolging?'bem_opvolging':(isSell?'bem_verk':'bem_koper')):(type==='excl'?'exclusief':type);
    var tplD=await fetch(WORKER+'/mna/template/'+tplType+'?email='+encodeURIComponent(t2.begeleider_email||'')+'&code='+encodeURIComponent(S.code)).then(function(r){return r.json();}).catch(function(){return{ok:false};});
    // Cijfers uit het laatst verstuurde dealvoorstel automatisch overnemen in de LoI (26 juli 2026)
    // — voorkomt dat de begeleider dezelfde koopsom/multiple/escrow een tweede keer met de hand
    // intikt, met risico op afwijkende cijfers richting een echte tegenpartij. Alleen gebruiken als
    // de structuur klopt (p+closing aanwezig); zonder dealvoorstel blijft de LoI werken zoals voorheen
    // (placeholders die de begeleider zelf invult) — nooit een gegokt bedrag.
    // Een onleesbaar dealvoorstel blokkeert de (expliciet gevraagde, server-side) generatie niet, maar
    // de melding zegt dan eerlijk dat het niet gelezen kon worden. Na een sessie-/trajectwissel stopt bgDoc.
    var dvCijfers=null, dvLeesfout=false;
    if(type==='loi'){
      var dvR=await bgLeesDealvoorstelCijfers();
      if(S!==bgDocSessie||S.code!==bgDocCode)return;
      dvCijfers=dvR.cijfers; dvLeesfout=dvR.leesfout;
    }
    // Bepaal partijgegevens op basis van opdrachtgever_rol
    var opdrNaam   = isSell ? (t2.kantoor_naam||'[verkoper]') : (t2.koper_naam||'[koper]');
    var opdrAdres  = isSell ? (t2.verkoper_adres||'[adres]') : (t2.koper_adres||'[adres]');
    var opdrKvk    = isSell ? (t2.verkoper_kvk||'[KvK]') : (t2.koper_kvk||'[KvK]');
    var opdrRv     = isSell ? (t2.kantoor_rechtsvorm||'') : (t2.koper_rechtsvorm||'');
    var wpartNaam  = isSell ? (t2.koper_naam||'[koper]') : (t2.kantoor_naam||'[verkoper]');
    var wpartAdres = isSell ? (t2.koper_adres||'[adres]') : (t2.verkoper_adres||'[adres]');
    var wpartKvk   = isSell ? (t2.koper_kvk||'[KvK]') : (t2.verkoper_kvk||'[KvK]');
    var wpartRv    = isSell ? (t2.koper_rechtsvorm||'') : (t2.kantoor_rechtsvorm||'');

    // P2-B (23 sep 2026, IP-hardening) + P1-IP-4 (27 sep 2026): alle vier documenttypen (bem/excl/
    // nda/loi) genereren nu uitsluitend server-side (POST /mna/document/{type}/genereer, worker/
    // 10-mna-communicatie.js) — de instructie-/sjabloonteksten staan dus niet meer in deze bundel.
    var tplTekst=tplD.ok&&tplD.tekst?tplD.tekst:'[standaard template]';
    // ChatGPT-review A1: een te ondertekenen document mag NOOIT bewust incompleet aan de AI worden
    // aangeboden. De langste template (incl. AV-blok) is ~9700 tekens; is een template langer dan de
    // limiet, dan niet afkappen maar de generatie weigeren met een duidelijke melding.
    if(tplTekst.length>18000){
      out.innerHTML='<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r2);padding:1rem;font-size:13px;color:var(--red)"><strong>&#9888; Template te lang om veilig te genereren.</strong> Deze template ('+tplTekst.length+' tekens) overschrijdt de veilige limiet. Automatisch invullen zou bepalingen kunnen afkappen. Vul dit document handmatig in of splits de template op.</div>';
      toast('Template te lang — generatie geweigerd','err');
      return;
    }
    var tekst;
    if(type==='bem'||type==='excl'||type==='nda'||type==='loi'){
      // P1-IP-4 (27 sep 2026): nda/loi hier bewust NIET meer apart afgehandeld — deze tak was al
      // dode code (nergens meer aangeroepen, sinds de TOS-composer NDA/LoI overnam, zie de
      // toelichting hierboven), maar riep bij een eventuele toekomstige heractivering nog steeds de
      // publieke, ongeauthenticeerde /ai aan met het volledige prompt-sjabloon zichtbaar in deze
      // bundel. Nu op dezelfde geharde, geauthenticeerde route als bem/excl (worker/10-mna-
      // communicatie.js, sinds vandaag ook nda/loi-varianten) — geen losse /ai-aanroep meer over
      // in bgDoc(), ook niet in een pad dat vandaag niet bereikt wordt.
      var bxResp=await fetchMetTimeout(WORKER+'/mna/document/'+type+'/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code},body:JSON.stringify({code:S._bgKey||S.code})},300000);
      var bxRd=await bxResp.json().catch(function(){return{};});
      tekst=(bxRd&&bxRd.ok&&bxRd.tekst)?bxRd.tekst:'Fout bij genereren';
    }else{
      tekst='Fout bij genereren';
    }
    var bgPh=(tekst&&tekst!=='Fout bij genereren')?resterendePlaceholders(tekst):[];
    // Meteen vastleggen als concept-versie (19 aug 2026, Marcel: een gegenereerd document dat nooit
    // verstuurd/getekend werd, verdween voorheen spoorloos — opslag hing alleen aan versturen/tekenen).
    // Fire-and-forget: mislukte opslag mag het tonen van het document niet blokkeren, maar wél gemeld
    // worden zodat de begeleider weet dat deze versie (nog) niet terug te vinden zal zijn.
    var coOpgeslagen=true;
    if(tekst&&tekst!=='Fout bij genereren'){
      var coR=await fetch(WORKER+'/mna/document/concept-opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code},body:JSON.stringify({code:S.traject.id,doc_type:type,tekst:tekst})}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
      coOpgeslagen=!!(coR&&coR.ok);
    }
    var kleuren={nda:'#7c5cbf',loi:'var(--gold)',bem:'#2a5ea0',excl:'#1a7a5e'};
    var labels={nda:'NDA',loi:'LoI',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'};
    if(tekst&&tekst!=='Fout bij genereren')toast('✓ '+labels[type]+' is gegenereerd','ok');
    else toast('Genereren van '+labels[type]+' is mislukt','err');
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.75rem">'
      +'<div style="font-size:11px;font-weight:600;color:'+kleuren[type]+';text-transform:uppercase;letter-spacing:.1em">'+labels[type]+' gegenereerd</div>'
      +'<button id="bg-doc-toggle" class="btn-ghost" style="font-size:11px;padding:3px 10px;white-space:nowrap">&#9650; Inklappen</button>'
      +'</div>'
      +'<div id="bg-doc-body">'
      +(coOpgeslagen?'<div style="font-size:11px;margin-bottom:.75rem;color:var(--teal)">&#10003; Vastgelegd als versie — terug te vinden zonder opnieuw te genereren, ook zonder te versturen/tekenen.</div>'
        :'<div style="font-size:11px;margin-bottom:.75rem;color:var(--red)">&#9888; Vastleggen is mislukt — deze versie gaat verloren als je wegnavigeert zonder te versturen of te tekenen. Probeer opnieuw te genereren.</div>')
      +(type==='loi'?('<div style="font-size:11px;margin-bottom:.75rem;color:'+(dvCijfers?'var(--teal)':(dvLeesfout?'var(--red)':'var(--muted)'))+'">'+(dvCijfers?'&#10003; Koopsom, multiple en escrow automatisch overgenomen uit het laatst verstuurde dealvoorstel — controleer vóór verzending.':(dvLeesfout?'&#9888; Het laatste dealvoorstel kon niet worden gelezen (tijdelijke fout) — er zijn geen cijfers overgenomen; controleer of vul de financiële placeholders zelf in.':'&#8505; Geen eerder dealvoorstel gevonden voor dit traject — vul de financiële placeholders zelf in.'))+'</div>'):'')
      +(bgPh.length?('<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.6rem .8rem;margin-bottom:.75rem;font-size:12px;color:var(--gold)"><strong>&#9888; '+bgPh.length+' nog in te vullen plek'+(bgPh.length===1?'':'ken')+'</strong> in dit document: '+bgPh.slice(0,10).map(esc).join(', ')+(bgPh.length>10?' &hellip;':'')+'. Vul deze hieronder in vóór verzending.</div>'):'')
      +'<textarea id="bg-doc-tekst" style="width:100%;height:280px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-family:Georgia,serif;font-size:12px;line-height:1.8;padding:1rem;outline:none;resize:vertical">'+esc(tekst)+'</textarea>'
      +'<div style="margin-top:.4rem;padding:.5rem .7rem;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);font-size:11px;color:var(--muted);font-style:italic;line-height:1.6">'+esc(RELIANCE_VOETTEKST)+'<div style="font-style:normal;margin-top:2px;color:var(--muted);opacity:.8">Bij versturen (e-mail/Signhost) wordt deze slotregel automatisch aan het document toegevoegd. Bij printen/bekijken vraagt het platform u dit eerst te bevestigen — dat wordt vastgelegd, niet in het document zelf, zodat u ook een schone versie kunt printen.</div></div>'
      +akkoordHtml('bg-doc-akkoord')
      +(type==='loi'?interneGoedkeuringHtml('bg-goedkeuring-naam'):'')
      +'<div style="display:flex;gap:8px;margin-top:.75rem">'
      +'<button id="bg-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print</button>'
      +'<button id="bg-email" class="btn" style="font-size:12px;padding:6px 14px;background:'+kleuren[type]+'">&#9993; Verstuur naar partijen</button>'
      +'<button id="bg-signhost" class="btn" style="font-size:12px;padding:6px 14px;background:var(--teal)">&#9998; Signhost</button>'
      +'<button id="bg-handmatig-getekend" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128221; Buiten Signhost om getekend</button>'
      +'</div>'
      +eigenPdfHtml('bg-pdf')
      // Bevinding 13 sep 2026 (Marcel: "wil deze ook van onderaan kunnen sluiten, niet alleen naar
      // boven moeten scrollen"): dezelfde Inklappen-toggle als bovenaan, nu ook direct na de knoppen
      // — scheelt terugscrollen bij een lang document.
      +'<div style="display:flex;justify-content:center;margin-top:1rem"><button id="bg-doc-toggle-onder" class="btn-ghost" style="font-size:12px;padding:6px 16px">&#9650; Inklappen</button></div>'
      +'</div>'
      +'</div>';
    var bgDocToggle=document.getElementById('bg-doc-toggle');
    var bgDocToggleOnder=document.getElementById('bg-doc-toggle-onder');
    var bgDocBody=document.getElementById('bg-doc-body');
    var bgDocToggleFn=function(){
      var open=bgDocBody.style.display!=='none';
      bgDocBody.style.display=open?'none':'block';
      var label=open?'&#9660; Uitklappen':'&#9650; Inklappen';
      if(bgDocToggle)bgDocToggle.innerHTML=label;
      // De onderste knop zit ZELF binnen bg-doc-body — bij inklappen verdwijnt hij dus mee, wat
      // klopt (niets om uit te klappen onder een dichtgeklapt blok); bij een hernieuwde render staat
      // hij er gewoon weer.
      if(bgDocToggleOnder)bgDocToggleOnder.innerHTML=label;
    };
    if(bgDocToggle)bgDocToggle.onclick=bgDocToggleFn;
    if(bgDocToggleOnder)bgDocToggleOnder.onclick=bgDocToggleFn;
    var bgAkkoordCtrl=wireAkkoord('bg-doc-akkoord', ['bg-email','bg-signhost']);
    var bgGoedkeuringCtrl=type==='loi'?wireInterneGoedkeuring('bg-goedkeuring-naam','bg-doc-akkoord',['bg-email','bg-signhost']):null;
    var bgPdfStaat={base64:null,naam:null};
    wireEigenPdf('bg-pdf', bgPdfStaat, function(actief){
      document.getElementById('bg-print').disabled=actief;
      document.getElementById('bg-print').style.opacity=actief?'.4':'1';
      bgAkkoordCtrl.setOverride(actief);
      if(bgGoedkeuringCtrl)bgGoedkeuringCtrl.setPdfOverride(actief);
    });
    document.getElementById('bg-print').onclick=function(){ printDoc(document.getElementById('bg-doc-tekst').value, {nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'}[type]||type, type); };
    // Scroll naar doc output zodat knoppen zichtbaar zijn
    var docOutEl=document.getElementById('bg-doc-out');
    bgToonUitvoer(docOutEl);
    document.getElementById('bg-email').onclick=function(){
      var ebtn=this;
      if(type==='loi')secAuditLog('interne_goedkeuring',{document_type:'loi',verzendkanaal:'email',goedgekeurd_door:(bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'')});
      var vt=document.getElementById('bg-doc-tekst').value;
      var vtPh=resterendePlaceholders(vt);
      if(!(S.traject&&S.traject.clientacceptatie_getoetst) && !confirm('Cliëntacceptatie is voor dit traject nog niet als getoetst gemarkeerd (Wwft / AV art. 4). Toch versturen?')){ return; }
      if(vtPh.length && !confirm('Let op: er staan nog '+vtPh.length+' oningevulde plek'+(vtPh.length===1?'':'ken')+' in het document:\n\n'+vtPh.slice(0,12).join('\n')+'\n\nToch versturen naar partijen?')){ return; }
      // Bevinding 12 sep 2026 (Marcel, harde eis -- zelfde besluit als bij printen): de reliance-
      // voettekst staat niet meer vast in de verstuurde e-mail/PDF -- bevestiging gebeurt hier vooraf,
      // vastgelegd in de database (toonRelianceAkkoord, mna/05), i.p.v. in elk bericht herhaald.
      var titelLbl={nda:'NDA',loi:'Letter of Intent',bem:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief'}[type]||type;
      toonRelianceAkkoord(titelLbl,type,async function(){
      ebtn.disabled=true;ebtn.textContent='Versturen...';
      // BEM naar opdrachtgever: koper als koper opdrachtgever is, anders verkoper
      var toList;
      if(type==='bem'){
        if(isSell){
          // Sell-side: BEM naar verkoper (contact)
          toList=[t2.contact_email,t2.begeleider_email].filter(Boolean);
        } else {
          // Buy-side: BEM naar koper
          toList=[t2.koper_email,t2.begeleider_email].filter(Boolean);
        }
      } else {
        toList=[t2.contact_email,t2.begeleider_email,t2.koper_email].filter(Boolean);
      }
      var epMap={nda:'/mna/nda/email',loi:'/mna/loi/email',bem:'/mna/bem/email',excl:'/mna/exclusief/email'};
      var ep=epMap[type]||'/mna/bem/email';
      var payload={code:S.traject.id,to:toList};
      if(type==='nda')payload.nda_tekst=vt;
      else if(type==='loi'){payload.loi_tekst=vt;payload.goedgekeurd_door=bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'';}
      else if(type==='excl')payload.excl_tekst=vt;
      else{payload.bem_tekst=vt;payload.type=isSell?'verkoop':'aankoop';}
      if(bgPdfStaat.base64){payload.eigen_pdf_base64=bgPdfStaat.base64;payload.eigen_pdf_naam=bgPdfStaat.naam;payload.eigen_pdf_mime=bgPdfStaat.mime;}
      var er=await fetch(WORKER+ep,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(payload)});
      var ed=await er.json();
      if(ed.ok){ebtn.textContent=mailVerzendLabel(ed)||'✓ Verstuurd';if(ed.opslag_mislukt)toast((mailVerzendLabel(ed)?mailVerzendLabel(ed)+'. Daarnaast: ':'Verstuurd, maar ')+'het bestand kon niet blijvend worden opgeslagen in het platform — download achteraf werkt hierdoor niet. Bewaar zelf een kopie.','err',8000);
        // P1-fix (Breaker-heropname 22 sep 2026): dit veld bestond al (bem/excl), maar werd nergens
        // getoond — de begeleider zag dus nooit dat de reviewcyclus-registratie was mislukt (en dus
        // dat tekenen terecht geblokkeerd blijft tot een geslaagde herverzending).
        if(ed.review_registratie_mislukt)toast((mailVerzendLabel(ed)?mailVerzendLabel(ed)+'. Daarnaast: ':'Verstuurd, maar ')+'de koppeling aan de reviewcyclus is mislukt — de partij kan het document nog niet beoordelen. Verstuur het document opnieuw.','err',9000);
      }else{toast('Fout: '+(ed.error||'onbekend'),'err');ebtn.disabled=false;ebtn.textContent='✉ Verstuur';}
      });
    };
    // Handmatig markeren als getekend buiten Signhost om (bijv. per post of los ondertekend) —
    // hergebruikt het bestaande /mna/teken-endpoint dat de begeleider-rol al volledig tekenrecht geeft.
    // Let op: geen native prompt()/confirm() gebruiken — die worden in sommige browsercontexten
    // stilzwijgend geblokkeerd (knop lijkt dan "geen reactie" te geven); vaste in-pagina modal i.p.v.
    var handmatigBtn=document.getElementById('bg-handmatig-getekend');
    if(handmatigBtn)handmatigBtn.onclick=function(){
      var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','handmatig-getekend-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
      mo.innerHTML='<div id="handmatig-getekend-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#128221; Buiten Signhost om getekend &mdash; '+(labels[type]||type)+'</div>'
        +'<div class="field"><label for="bg-hg-naam">Naam van degene die getekend heeft</label><input type="text" id="bg-hg-naam"></div>'
        +eigenPdfBewijsHtml('bg-hg-bewijs')
        +'<div id="bg-hg-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end">'
        +'<button class="btn-ghost" id="bg-hg-ann">Annuleren</button>'
        +'<button class="btn" id="bg-hg-ok">Vastleggen</button>'
        +'</div>';
      ov.appendChild(mo);document.body.appendChild(ov);
      ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
      document.getElementById('bg-hg-ann').onclick=function(){document.body.removeChild(ov);};
      var naamInput=document.getElementById('bg-hg-naam');
      naamInput.focus();
      var hgBewijsStaat={base64:null,naam:null,mime:null};
      wireEigenPdf('bg-hg-bewijs',hgBewijsStaat,null);
      document.getElementById('bg-hg-ok').onclick=async function(){
        var naam=naamInput.value.trim();
        var errEl=document.getElementById('bg-hg-err');
        if(!naam){errEl.style.display='block';errEl.textContent='Naam verplicht';return;}
        if(window.KVM_TESTONDERTEKENEN&&KVM_TESTONDERTEKENEN.actief()&&!(await KVM_TESTONDERTEKENEN.vraag()))return; // KVM-066: testomgeving, annuleren legt niets vast
        var btn=this;btn.disabled=true;btn.textContent='Vastleggen...';
        var hgPayload={code:S.code,document:type,naam:naam};
        if(hgBewijsStaat.base64){hgPayload.eigen_pdf_base64=hgBewijsStaat.base64;hgPayload.eigen_pdf_naam=hgBewijsStaat.naam;hgPayload.eigen_pdf_mime=hgBewijsStaat.mime;}
        var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(hgPayload)}).then(function(x){return x.json();}).catch(function(){return{};});
        if(r.ok){
          document.body.removeChild(ov);
          toast('Vastgelegd: '+(labels[type]||type)+' getekend door '+naam+hgBewijsToastSuffix(hgBewijsStaat,r),hgBewijsStaat.base64&&!r.bewijs_opgeslagen?'err':'ok',hgBewijsStaat.base64&&!r.bewijs_opgeslagen?8000:4000);
          // Bugfix 26 juli 2026: bij een LoI moet fase 2 (post-LoI DD) meteen ontgrendeld zijn — de
          // koper/verkoper in-app-tekenflow zet S.loiGetekend al wél (mna/06-schermen.js), maar dit
          // begeleider-pad ("buiten Signhost om getekend") deed dat niet, waardoor de begeleider zelf
          // pas na een herlaad/herlogin fase-2-vragen te zien kreeg (ivFase leest S.loiGetekend).
          // refreshData() (bugfix 19 sep 2026, kernflow-review) zet dit nu al goed via een verse
          // S.traject-fetch, dus deze losse S.loiGetekend-zet is niet meer nodig als losstaande regel.
          // Bugfix 19 sep 2026 (kernflow-review): dezelfde stale-documentflow-kaart-bug als de andere
          // "Buiten Signhost om getekend"-flow hierboven — refreshData() (bestaande "Ververs"-functie)
          // vervangt de eerdere lokale button-state-patch + het handmatig sluiten van het paneel.
          await refreshData();
        }
        else{errEl.style.display='block';errEl.textContent=r.error||'Onbekende fout';btn.disabled=false;btn.textContent='Vastleggen';}
      };
    };
    // Signhost handler
    var shBtn=document.getElementById('bg-signhost');
    if(shBtn)shBtn.onclick=function(){
      var tekst=document.getElementById('bg-doc-tekst').value;
      var labels={nda:'NDA',loi:'LoI',bem:'Bemiddelingsovereenkomst',exclusief:'Exclusiviteitsbrief'};
      // BEM naar de daadwerkelijke opdrachtgever: bij sell-side is dat de verkoper (contact),
      // bij buy-side de koper — zelfde isSell-logica als bij het e-mail-versturen hierboven.
      var defEmail=type==='bem'?(isSell?(t2.contact_email||''):(t2.koper_email||'')):(t2.contact_email||'');
      var defNaam=type==='bem'?(isSell?(t2.contact_naam||''):(t2.koper_contact||t2.koper_naam||'')):(t2.contact_naam||'');
      var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','signhost-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
      mo.innerHTML='<div id="signhost-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#9998; Verstuur via Signhost &mdash; '+(labels[type]||type)+'</div>'
        +'<div class="field"><label for="bg-sh-naam">Naam ondertekenaar</label><input type="text" id="bg-sh-naam" value="'+esc(defNaam)+'" placeholder="Voor- en achternaam"></div>'
        +'<div class="field"><label for="bg-sh-email">E-mail ondertekenaar</label><input type="email" id="bg-sh-email" value="'+esc(defEmail)+'" placeholder="E-mailadres"></div>'
        +'<div id="bg-sh-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
        +'<div style="display:flex;gap:8px;justify-content:flex-end">'
        +'<button class="btn-ghost" id="bg-sh-ann">Annuleren</button>'
        +'<button class="btn" id="bg-sh-ok" style="background:var(--teal)">&#9998; Verstuur via Signhost</button>'
        +'</div>';
      ov.appendChild(mo);document.body.appendChild(ov);
      ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
      document.getElementById('bg-sh-ann').onclick=function(){document.body.removeChild(ov);};
      document.getElementById('bg-sh-ok').onclick=async function(){
        var btn=this;btn.disabled=true;btn.textContent='Versturen...';
        var naam=document.getElementById('bg-sh-naam').value.trim();
        var email=document.getElementById('bg-sh-email').value.trim();
        var errEl=document.getElementById('bg-sh-err');
        if(!email){errEl.style.display='block';errEl.textContent='E-mail verplicht';btn.disabled=false;btn.textContent='Verstuur';return;}
        var shPh=resterendePlaceholders(tekst);
        if(!(S.traject&&S.traject.clientacceptatie_getoetst) && !confirm('Cliëntacceptatie is voor dit traject nog niet als getoetst gemarkeerd (Wwft / AV art. 4). Toch via Signhost versturen?')){ btn.disabled=false; btn.textContent='\u270e Verstuur via Signhost'; return; }
        if(shPh.length && !confirm('Let op: er staan nog '+shPh.length+' oningevulde plek'+(shPh.length===1?'':'ken')+' in het document:\n\n'+shPh.slice(0,12).join('\n')+'\n\nToch via Signhost versturen?')){ btn.disabled=false; btn.textContent='\u270e Verstuur via Signhost'; return; }
        if(type==='loi')secAuditLog('interne_goedkeuring',{document_type:'loi',verzendkanaal:'signhost',goedgekeurd_door:(bgGoedkeuringCtrl?bgGoedkeuringCtrl.getNaam():'')});
        // Bevinding 12 sep 2026 (Marcel, harde eis): zelfde bevestiging-vooraf als bij printen/e-mail \u2014
        // Signhost had de vaste voettekst zelf al niet (maakPDF() krijgt hier geen reliance:true mee),
        // maar de bevestiging + database-vastlegging horen consistent bij \u00e9lk kanaal waarmee het
        // platform een concept-document daadwerkelijk laat vertrekken.
        toonRelianceAkkoord(labels[type]||type,type,async function(){
        var r=await fetch(WORKER+'/mna/signhost/stuur',{method:'POST',
          headers:{'Content-Type':'application/json','x-tussen-key':S.code},
          body:JSON.stringify({code:S.traject.id,doc_type:type,ondertekenaar_naam:naam,ondertekenaar_email:email,doc_tekst:tekst})});
        var rd=await r.json();
        if(rd.ok){
          document.body.removeChild(ov);
          toast('&#10003; '+(labels[type]||type)+' verstuurd via Signhost naar '+email,'ok',5000);
          // Disable Signhost knop om dubbel versturen te voorkomen
          var shBtnEl=document.getElementById('bg-signhost');
          if(shBtnEl){shBtnEl.disabled=true;shBtnEl.innerHTML='&#10003; Verstuurd';shBtnEl.style.opacity='.5';}
          if(bgDocToggle&&bgDocBody&&bgDocBody.style.display!=='none')bgDocToggle.click();
        }
        else{errEl.style.display='block';errEl.textContent=rd.error||'Fout';btn.disabled=false;btn.textContent='Verstuur';}
        });
      };
    };
  }

  // Productpunt 13 §31 fase 1b (17 okt 2026): gestructureerde cijferlijst voor de dealvoorstel-requests.
  // De server (worker/19b dvValideerCijfers) laat de AI cijfers uitsluitend als [CIJFER:sleutel] schrijven
  // en vult ze zelf in; elk ander cijfer → 502 BRONFEITEN_AFWIJKING. Elke waarde hieronder is exact het getal
  // dat contextBlok (publieke lijst) resp. interneContext (lijst voor de bijlage) nu al bevat — bedragen via dezelfde Math.round,
  // afgeleide percentages via dezelfde toFixed, invoerwaarden ongewijzigd. Geen nieuwe rekenlogica en geen
  // S.data-lezing: r bevat de al berekende rekenkernresultaten. Gescheiden lijsten, net als de context
  // (ChatGPT-review A2): BATNA/walk-away zit nooit in de publieke lijst.
  function dvBouwCijfers(p,r){
    function lijst(){
      var uit=[],gezien={};
      uit.voeg=function(sleutel,label,eenheid,waarde){
        if(gezien[sleutel])return;
        if(eenheid==='tekst'){ if(typeof waarde!=='string'||!waarde.trim()||waarde.length>120)return; }
        else if(typeof waarde!=='number'||!isFinite(waarde)||/e/i.test(String(waarde)))return; // niet eenduidig → weglaten, nooit afronden
        gezien[sleutel]=true;
        uit.push({sleutel:sleutel,label:label,eenheid:eenheid,waarde:waarde});
      };
      return uit;
    }
    var R=Math.round,ob=r.opbrengstBrug,vb=r.verkBedr,z=r.zopa,c=lijst();
    c.voeg('verkoper_naam','Verkopende partij','tekst',r.verkoperNaam);
    c.voeg('koper_naam','Kopende partij','tekst',p.koperNaam);
    c.voeg('ebitda_bewezen','Bewezen EBITDA laatste boekjaar','eur',R(p.ebitdaBewezen));
    c.voeg('ebitda_prognose','Prognose-EBITDA komend jaar','eur',R(p.ebitdaPrognose));
    if(r.grondslagOmzet){
      c.voeg('omzet_bewezen','Bewezen omzet laatste boekjaar','eur',R(p.grondslagBewezen));
      c.voeg('omzet_prognose','Prognose-omzet komend jaar','eur',R(p.grondslagPrognose));
    }
    c.voeg('belang_koper_pct','Belang koper bij closing','pct',p.belangPct);
    c.voeg('multiple_basis','Basismultiple','multiple',p.multipleBasis);
    c.voeg('multiple_bovengrens','Bovengrens-multiple','multiple',p.multipleBovengrens);
    c.voeg('cliff_pct','Cliff-drempel (% van de prognose)','pct',p.cliffPct);
    c.voeg('escrow_pct','Escrow','pct',p.escrowPct);
    c.voeg('escrow_maanden','Escrowduur (maanden)','aantal',p.escrowMaanden);
    c.voeg('bank_leverage','Bankfinanciering (× bewezen EBITDA)','multiple',p.bankLeverage);
    c.voeg('netto_schuld_doelwit','Bestaande netto schuld doelwit','eur',R(ob.nettoSchuld));
    c.voeg('acquisitiefinanciering','Nieuwe acquisitiefinanciering koper','eur',R(p.ebitdaBewezen*p.bankLeverage));
    c.voeg('ev_verkocht_belang','Toegerekende ondernemingswaarde koper-belang (bewezen basis)','eur',R(vb.toegerekendeEVVerkochtBelang));
    c.voeg('cash_closing_verkoper','Cash bij closing voor de verkoper','eur',R(vb.verkopersopbrengstCashClosing));
    c.voeg('opbrengst_verwacht','Verwachte gerealiseerde opbrengst verkoper','eur',R(vb.verkopersopbrengstVerwacht));
    c.voeg('behouden_belang_pct','Behouden belang verkoper','pct',100-p.belangPct);
    c.voeg('behouden_belang_waarde','Waarde behouden belang','eur',R(vb.retainedEquity));
    c.voeg('earnup_ev','Earn-up EV-toerekening','eur',R(vb.earnUpEVAllocation));
    c.voeg('earnup_verkoper','Earn-up op equity/cash-basis verkoper','eur',R(vb.earnUpSellerConsideration));
    c.voeg('discontovoet_pct','Discontovoet/WACC','pct',p.discontovoetPct);
    c.voeg('groei_pct','Terminale groeivoet','pct',p.groeiPct);
    if(r.dcf&&r.dcf.geldig)c.voeg('ev_dcf','Ondernemingswaarde DCF','eur',R(r.dcf.evDcf));
    c.voeg('ev_multiple_bewezen','Ondernemingswaarde multiple (bewezen)','eur',R(r.closing.evBasis));
    if(r.managementRisico&&!r.managementRisico.onvoldoendeData){
      c.voeg('mgmt_risicopunten','Management-/sleutelpersoonrisico (risicopunten)','aantal',r.managementRisico.totaal);
      c.voeg('mgmt_risicopunten_max','Management-/sleutelpersoonrisico (maximum risicopunten)','aantal',r.managementRisico.maxTotaal);
    }
    c.voeg('brug_ev','Opbrengst-brug: ondernemingswaarde','eur',R(ob.ev));
    c.voeg('brug_debt_like','Opbrengst-brug: debt-like items','eur',R(ob.debtLike));
    c.voeg('brug_wc_correctie','Opbrengst-brug: werkkapitaalcorrectie','eur',R(ob.wcCorrectie));
    c.voeg('brug_transactiekosten','Opbrengst-brug: transactiekosten','eur',R(ob.transactiekosten));
    c.voeg('brug_transactiekosten_pct','Opbrengst-brug: transactiekosten (% van EV)','pct',ob.transactiekostenPct);
    c.voeg('brug_equity_value','Opbrengst-brug: equity value','eur',R(ob.equityValue100));
    c.voeg('brug_belang_pct','Opbrengst-brug: verkocht belang','pct',ob.belangPct);
    c.voeg('brug_verkocht_belang','Opbrengst-brug: waarde verkocht belang','eur',R(ob.verkochtBelangWaarde));
    c.voeg('brug_escrow','Opbrengst-brug: escrow','eur',R(ob.escrowBedrag));
    if(ob.earnOutAan)c.voeg('brug_earnout_uitgesteld','Opbrengst-brug: uitgestelde earn-out','eur',R(ob.earnOutUitgesteld));
    c.voeg('brug_cash_closing','Opbrengst-brug: cash bij closing','eur',R(ob.cashBijClosing));
    c.voeg('brug_verwacht','Opbrengst-brug: verwachte gerealiseerde waarde','eur',R(ob.verwachteGerealiseerd));
    c.voeg('zopa_totaal','Waardepositie verkoper','eur',R(z.totaal));
    c.voeg('zopa_zeker','Zeker bij closing','eur',R(z.zekerNu));
    c.voeg('zopa_zeker_pct','Zeker bij closing (aandeel)','pct',Number(z.pctZekerBijClosing.toFixed(0)));
    c.voeg('zopa_escrow','Escrow (waardepositie)','eur',R(z.escrow));
    c.voeg('zopa_escrow_pct','Escrow (aandeel)','pct',Number(z.pctEscrow.toFixed(0)));
    c.voeg('zopa_voorwaardelijk','Voorwaardelijk/uitgesteld','eur',R(z.voorwaardelijk));
    c.voeg('zopa_voorwaardelijk_pct','Voorwaardelijk/uitgesteld (aandeel)','pct',Number(z.pctVoorwaardelijk.toFixed(0)));
    if(z.earnUp>0)c.voeg('zopa_earnup','Earn-up (voorwaardelijke laag)','eur',R(z.earnUp));
    c.voeg('zopa_behouden','Behouden belang (waardepositie)','eur',R(z.behoudenBelangWaarde));
    c.voeg('zopa_behouden_pct','Behouden belang (aandeel)','pct',Number(z.pctBehoudenBelang.toFixed(0)));
    c.voeg('zopa_earnup_ev','Earn-up EV-toerekening (waardepositie)','eur',R(z.earnUpEVAllocation));
    c.voeg('zopa_ev_equity_factor_pct','Herrekenfactor EV naar equity/cash','pct',Number((z.evNaarEquityFactor*100).toFixed(0)));
    if(r.earnOut){
      c.voeg('earnout_basis','Earn-out: koopsom bij closing (bewezen basis)','eur',R(r.earnOut.earnBase));
      c.voeg('earnout_vast','Earn-out: direct uitgekeerd','eur',R(r.earnOut.vastBedrag));
      c.voeg('earnout_totaal','Earn-out: aangehouden bedrag','eur',R(r.earnOut.earnOutTotaal));
      c.voeg('earnout_pct','Earn-out: aangehouden deel','pct',p.earnOutPct);
      c.voeg('earnout_jaren','Earn-out: aantal jaarlijkse tranches','aantal',p.earnOutJaren);
      c.voeg('earnout_tranche','Earn-out: jaarlijkse tranche','eur',R(r.earnOut.jaarlijks));
      c.voeg('earnout_doelgroei_pct','Earn-out: doelomzetgroei per jaar','pct',p.earnOutTargetPct);
    }
    if(r.vendorLoanRows){
      c.voeg('vl_bedrag','Vendor loan: bedrag','eur',R(p.vendorLoanBedrag));
      c.voeg('vl_rente_pct','Vendor loan: rente','pct',p.vendorLoanRentePct);
      c.voeg('vl_jaren','Vendor loan: looptijd (jaren)','aantal',p.vendorLoanJaren);
    }
    var rv=r.ruilverhouding;
    if(rv){
      c.voeg('ruil_waarde_verkoperdeel','Aandelenruil: waarde deel bij closing','eur',R(rv.waardeVerkoperDeel));
      c.voeg('ruil_koperswaarde','Aandelenruil: waarde onderneming koper (extern)','eur',R(rv.koperswaardeExtern));
      c.voeg('ruil_pct_verkoper','Aandelenruil: aandeel verkoper-aandeelhouders','pct',Number(rv.pctVerkoper.toFixed(1)));
      c.voeg('ruil_pct_koper','Aandelenruil: aandeel bestaande aandeelhouders koper','pct',Number(rv.pctKoper.toFixed(1)));
      if(rv.nieuweAandelen!==null){
        c.voeg('ruil_nieuwe_aandelen','Aandelenruil: nieuwe aandelen (indicatief)','aantal',rv.nieuweAandelen);
        c.voeg('ruil_aandelen_koper','Aandelenruil: bestaande aandelen koper','aantal',rv.aandelenKoperAantal);
      }
    }
    var aw=r.altWaardering;
    if(aw){
      if(aw.intrinsiek!==null)c.voeg('alt_intrinsiek','Intrinsieke waarde','eur',R(aw.intrinsiek));
      if(aw.liquidatiewaarde!==null){
        c.voeg('alt_liquidatiewaarde','Liquidatiewaarde','eur',R(aw.liquidatiewaarde));
        c.voeg('liq_debiteuren_pct','Liquidatie: debiteuren inbaar','pct',p.liqDebiteurenPct);
        c.voeg('liq_wip_pct','Liquidatie: OHW inbaar','pct',p.liqWipPct);
        c.voeg('liq_kosten_pct','Liquidatie: liquidatiekosten','pct',p.liqKostenPct);
      }
      if(aw.goodwill!==null){
        c.voeg('alt_goodwill','Goodwill (overwinstmethode)','eur',R(aw.goodwill));
        c.voeg('alt_nettowinst_norm','Genormaliseerde nettowinst','eur',R(aw.nettowinstNorm));
        c.voeg('alt_normale_winst','Normale winst','eur',R(aw.normaleWinst));
        c.voeg('goodwill_normrendement_pct','Goodwill: normrendement','pct',p.goodwillNormrendementPct);
        c.voeg('alt_overwinst','Overwinst','eur',R(aw.overwinst));
        c.voeg('goodwill_kapitalisatie_pct','Goodwill: kapitalisatievoet','pct',p.goodwillKapitalisatievoetPct);
      }
    }
    if(r.synergie){
      c.voeg('syn_kosten','Kostensynergie per jaar','eur',R(p.synergieKostenJaarlijks));
      c.voeg('syn_omzet','Omzetsynergie per jaar','eur',R(p.synergieOmzetJaarlijks));
      c.voeg('syn_realisatie_jaren','Synergie: opbouw (jaren)','aantal',p.synergieRealisatieJaren);
      c.voeg('syn_implementatie','Synergie: eenmalige implementatiekosten','eur',R(p.synergieImplementatiekosten));
      c.voeg('horizon_jaren','Horizon (jaren)','aantal',p.horizonJaren);
      c.voeg('vpb_pct','Vennootschapsbelasting','pct',p.vpbPct);
      c.voeg('syn_npv','NPV synergieën','eur',R(r.synergie.npv));
    }
    if(r.scenarios){
      c.voeg('scenario_groei_delta','Scenario-afwijking op de groeivoet (procentpunt)','aantal',p.scenarioGroeiDeltaPct);
      c.voeg('horizon_jaren','Horizon (jaren)','aantal',p.horizonJaren);
      r.scenarios.forEach(function(s,i){
        var k='scenario_'+(i+1)+'_',l='Scenario '+String(s.label||(i+1)).slice(0,40)+': ';
        c.voeg(k+'groei_pct',l+'groeivoet per jaar','pct',Number(s.groeiPct.toFixed(1)));
        c.voeg(k+'eind',l+'grondslag na de horizon','eur',R(s.ebitdaEind));
        c.voeg(k+'waarde_laag',l+'ondernemingswaarde laag','eur',R(s.waardeLaag));
        c.voeg(k+'waarde_hoog',l+'ondernemingswaarde hoog','eur',R(s.waardeHoog));
      });
    }
    if(r.dcfGevoeligheid){
      c.voeg('dcf_wacc_delta','DCF-gevoeligheid: WACC-bandbreedte (± procentpunt)','aantal',p.dcfWaccDeltaPct);
      c.voeg('dcf_groei_delta','DCF-gevoeligheid: groeivoet-bandbreedte (± procentpunt)','aantal',p.dcfGroeiDeltaPct);
    }
    var ic=lijst(),b=r.batna;
    // KVM-014: herkomst van de bewezen EBITDA (centrale bron of gemotiveerde handmatige uitzondering), alleen intern.
    if(r.isSellDv&&p.ebitdaBron)ic.voeg('ebitda_bron','Herkomst bewezen EBITDA','tekst',String(p.ebitdaBron).slice(0,120));
    if(r.isSellDv&&p.ebitdaMotivering)ic.voeg('ebitda_motivering','Motivering handmatige bewezen EBITDA','tekst',String(p.ebitdaMotivering).slice(0,120));
    if(r.isSellDv){
      ic.voeg('verkoper_naam','Verkopende partij','tekst',r.verkoperNaam);
      ic.voeg('cash_closing_verkoper','Cash bij closing voor de verkoper','eur',R(vb.verkopersopbrengstCashClosing));
      ic.voeg('totale_tegenprestatie','Totale tegenprestatie verkocht belang','eur',R((b&&b.totaalVerkocht)||ob.verkochtBelangWaarde));
      if(b&&b.status!=='nietIngevuld'){
        ic.voeg('batna_walk_away','Walk-awayprijs','eur',R(b.walkAway));
        ic.voeg('batna_cash_nu','Zekere cash bij closing','eur',R(b.cashNu));
        ic.voeg('batna_marge_cash','Marge cash t.o.v. walk-away','eur',R(b.margeCash));
        ic.voeg('batna_totaal_verkocht','Totale tegenprestatie verkocht belang (BATNA)','eur',R(b.totaalVerkocht));
        ic.voeg('batna_marge_totaal','Marge totaal t.o.v. walk-away','eur',R(b.margeTotaal));
        if(b.batnaWaarde>0)ic.voeg('batna_waarde','Geschatte waarde alternatief','eur',R(b.batnaWaarde));
      }
    }
    delete c.voeg; delete ic.voeg;
    return {publiek:c,intern:ic};
  }
  // Foutmelding bij een mislukte dealvoorstel-generatie. 502 BRONFEITEN_AFWIJKING: vaste melding (de server
  // heeft niets teruggegeven); 400 CIJFERS_ONTBREKEN/CIJFERS_ONGELDIG: de servermelding. Weergave altijd via
  // textContent of esc().
  function dvGenereerFout(resp,rd,standaard){
    rd=rd||{};
    if(resp&&resp.status===502&&rd.code==='BRONFEITEN_AFWIJKING')return 'De AI-tekst bevatte een cijfer dat niet uit de berekening komt; er is niets overgenomen. Probeer opnieuw.';
    if(resp&&resp.status===400&&(rd.code==='CIJFERS_ONTBREKEN'||rd.code==='CIJFERS_ONGELDIG')&&rd.error)return String(rd.error);
    return rd.error||standaard;
  }

  // ===== DEALVOORSTEL: parameterformulier + generatie =====
  // Een opgeslagen concept wordt opnieuw getoond via een eigen allowlist: alleen opmaak- en tabelelementen, geen
  // attributen behalve class/colspan/rowspan, geen scripts of event-handlers.
  // Alleen opmaak-eigenschappen die de gegenereerde tabellen gebruiken; geen url(), expression of andere eigenschappen.
  function dvSchoonStijl(st){
    if(!st)return '';
    var mag={'text-align':1,'padding':1,'padding-left':1,'padding-right':1,'font-size':1,'font-weight':1,'font-family':1,'font-style':1,'color':1,'background':1,'background-color':1,'border':1,'border-bottom':1,'border-top':1,'border-collapse':1,'width':1,'text-transform':1,'letter-spacing':1,'white-space':1,'margin-top':1,'margin-bottom':1,'line-height':1};
    return String(st).split(';').map(function(d){var i=d.indexOf(':');if(i<1)return '';var k=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1).trim();
      if(!mag[k]||!v||v.length>120||/url\s*\(|expression|javascript|[<>\\@]/i.test(v)||!/^[#\w\s.,%()'"+\-:]*$/.test(v))return '';return k+':'+v;}).filter(Boolean).join(';');
  }
  function dvSchoonHtml(html){
    var toegestaan={H1:1,H2:1,H3:1,H4:1,P:1,BR:1,UL:1,OL:1,LI:1,STRONG:1,B:1,EM:1,I:1,U:1,TABLE:1,THEAD:1,TBODY:1,TFOOT:1,TR:1,TH:1,TD:1,DIV:1,SPAN:1,SUP:1,SUB:1,HR:1};
    var doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');
    function kopie(n){
      if(n.nodeType===3)return document.createTextNode(n.nodeValue);
      if(n.nodeType!==1)return null;
      var tag=n.tagName.toUpperCase();
      var doel=toegestaan[tag]?document.createElement(tag.toLowerCase()):document.createDocumentFragment();
      if(toegestaan[tag]){['class','colspan','rowspan'].forEach(function(a){var v=n.getAttribute(a);if(v!=null&&(a==='class'?/^[\w -]{0,80}$/.test(v):/^\d{1,2}$/.test(v)))doel.setAttribute(a,v);});}
      if(toegestaan[tag]){var st=dvSchoonStijl(n.getAttribute('style'));if(st)doel.setAttribute('style',st);}
      if(tag==='SCRIPT'||tag==='STYLE'||tag==='IFRAME'||tag==='OBJECT'||tag==='TEMPLATE')return null;
      for(var c=n.firstChild;c;c=c.nextSibling){var k=kopie(c);if(k)doel.appendChild(k);}
      return doel;
    }
    var w=document.createElement('div'); var bron=doc.body.firstChild;
    for(var c=bron?bron.firstChild:null;c;c=c.nextSibling){var k=kopie(c);if(k)w.appendChild(k);}
    return w.innerHTML;
  }
  // R-UX-0412-H (P1): een werkconcept hoort bij één dossier. Het dossier wordt vastgelegd bij het openen van het
  // scherm/de laadactie; een late serverrespons of een latere opslaan-/verzendactie wordt genegeerd of geweigerd
  // zodra het actieve dossier intussen een ander is. Zo kan een concept van dossier A nooit in dossier B belanden.
  function conceptDossier(){return {sleutel:S._bgKey||S.code,traject:(S.traject&&S.traject.id)||null};}
  function conceptDossierActueel(c){return !!c&&(S._bgKey||S.code)===c.sleutel&&((S.traject&&S.traject.id)||null)===c.traject;}
  function conceptOpVoor(staat,c){return (staat&&c&&staat.sleutel===c.sleutel&&staat.traject===c.traject)?staat.op:0;}
  function conceptDossierGewijzigd(){toast('Het actieve dossier is intussen gewijzigd. Er is niets opgeslagen of verstuurd; open het document opnieuw vanuit het juiste dossier.','err');}
  // Uitvoerscherm van het dealvoorstel: na genereren én bij het openen van een opgeslagen concept.
  function dvToonDocument(o){
    var bodyHtml=o.bodyHtml, bijlageHtml=o.bijlageHtml||'', t2=o.t2||S.traject||{}, cijfers=o.cijfers||null;
    // R-UX-0412-I: de aanroeper geeft het vastgelegde dossier altijd mee; zonder (of niet meer actief) niets tonen.
    var dossier=o.dossier;
    if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
    var conceptStaat={op:(typeof o.conceptOp==='number'?o.conceptOp:conceptOpVoor(S._dvConcept,dossier)),forceer:false};
    var out=document.getElementById('bg-doc-out');
    out.style.display='block';
    var titel='Dealvoorstel — '+(t2.kantoor_naam||S.code);
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.75rem">'
      +'<div style="font-size:11px;font-weight:600;color:var(--gold-dark);text-transform:uppercase;letter-spacing:.1em">'+esc(o.kop||'Dealvoorstel')+'</div>'
      +'<button id="dv-sluit-top" class="btn-ghost" title="Sluiten" style="font-size:11px;padding:3px 10px">&#10005;</button>'
      +'</div>'
      +'<div style="font-size:11px;color:var(--teal);margin-bottom:.5rem">&#9998; Klik in de tekst hieronder om aan te passen vóór verzending.</div>'
      +'<div id="dv-preview" contenteditable="true" style="max-height:400px;overflow-y:auto;overflow-x:auto;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:1.25rem;font-family:Georgia,serif;font-size:12px;line-height:1.7;color:var(--sub);outline:none" onfocus="this.style.borderColor=\'var(--teal)\'" onblur="this.style.borderColor=\'var(--border2)\'">'+bodyHtml+'</div>'
      +akkoordHtmlDv('dv-doc-akkoord')
      +'<div style="display:flex;gap:8px;margin-top:.75rem">'
      +'<button id="dv-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print</button>'
      +'<button id="dv-opslaan" class="btn-ghost" style="font-size:12px;padding:6px 14px" title="Bewaart het dealvoorstel in het dossier; er wordt niets verstuurd">&#128190; Opslaan als concept</button>'
      +'<button id="dv-email" class="btn" style="font-size:12px;padding:6px 14px;background:#8a5a00">&#9993; Verstuur naar partijen</button>'
      +'<span id="dv-opslag-status" style="font-size:11px;color:var(--muted);align-self:center">'+(conceptStaat.op?'Concept opgeslagen op '+new Date(conceptStaat.op).toLocaleString('nl-NL')+'; nog niet verstuurd.':'')+'</span>'
      +'</div>'
      +eigenPdfHtml('dv-pdf')
      +'</div>'
      +(bijlageHtml?('<div style="background:#fdecea;border:2px solid #c0392b;border-radius:var(--r2);padding:1.25rem;margin-top:1rem">'
        +'<div style="font-size:11px;font-weight:700;color:#c0392b;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.4rem">&#9888; Interne onderhandelbijlage</div>'
        +'<div style="font-size:11px;color:#7a1f13;margin-bottom:.75rem">Onderhandelpositie van de verkoper (walk-awayprijs, LoI-checklist). <strong>Deel dit NIET met de koper.</strong> Zit bewust niet in het dealvoorstel hierboven en wordt niet meegestuurd met &bdquo;Verstuur naar partijen&rdquo;. Bespreek het los met de verkoper.</div>'
        +'<div id="dv-bijlage" style="max-height:320px;overflow:auto;background:#fff;border:1px solid #e0b8b0;border-radius:var(--r);padding:1rem;font-family:Georgia,serif;font-size:12px;line-height:1.7;color:#3a3a3a">'+bijlageHtml+'</div>'
        +'<div style="margin-top:.6rem"><button id="dv-bijlage-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print interne bijlage</button></div>'
        +'</div>'):'')
      // Bevinding 13 sep 2026 (Marcel: "ik kan document niet sluiten... wil deze ook van onderaan
      // kunnen sluiten, niet alleen naar boven moeten scrollen"): het dealvoorstel had tot nu toe
      // ÜBERHAUPT geen sluitmogelijkheid (bgDoc()'s NDA/LoI/BEM/Excl-uitvoer had wel een
      // "Inklappen"-knop, maar alleen bovenaan). Nu een knop bovenaan (naast de titel) én
      // onderaan, na de eventuele interne bijlage — beide sluiten hetzelfde blok.
      +'<div style="display:flex;justify-content:center;margin-top:1rem"><button id="dv-sluit-onder" class="btn-ghost" style="font-size:12px;padding:6px 16px">&#9650; Sluiten</button></div>';
    var docOutEl=document.getElementById('bg-doc-out');
    bgToonUitvoer(docOutEl);
    var dvSluiten=function(){ out.style.display='none'; out.innerHTML=''; };
    var dvSluitTop=document.getElementById('dv-sluit-top'); if(dvSluitTop)dvSluitTop.onclick=dvSluiten;
    var dvSluitOnder=document.getElementById('dv-sluit-onder'); if(dvSluitOnder)dvSluitOnder.onclick=dvSluiten;
    var dvAkkoordCtrl=wireAkkoord(['dv-doc-akkoord-bedrag','dv-doc-akkoord-intern','dv-doc-akkoord-clausule'], ['dv-email']);
    var dvPdfStaat={base64:null,naam:null};
    wireEigenPdf('dv-pdf', dvPdfStaat, function(actief){
      document.getElementById('dv-print').disabled=actief;
      document.getElementById('dv-print').style.opacity=actief?'.4':'1';
      dvAkkoordCtrl.setOverride(actief);
    });
    // N-159 (GO Marcel 12-11-2026): ook het printen van het dealvoorstel en de interne bijlage loopt via de bestaande
    // disclaimer-bevestiging met vastlegging (#62), zoals printDoc; de tekst van de disclaimer blijft ongewijzigd.
    document.getElementById('dv-print').onclick=function(){var html=document.getElementById('dv-preview').innerHTML;toonRelianceAkkoord(titel,'dealvoorstel',function(){printDealvoorstel(html,titel);});};
    var dvBijlPrintBtn=document.getElementById('dv-bijlage-print');
    if(dvBijlPrintBtn)dvBijlPrintBtn.onclick=function(){var html=document.getElementById('dv-bijlage').innerHTML,bt='INTERNE BIJLAGE (niet delen met de koper) — '+(t2.kantoor_naam||S.code);toonRelianceAkkoord(bt,'dealvoorstel_bijlage',function(){printDealvoorstel(html,bt);});};
    document.getElementById('dv-email').onclick=function(){
      var ebtn=this;
      // Bevinding 12 sep 2026 (Marcel, harde eis): bevestiging vooraf i.p.v. een vaste
      // reliance-voettekst in de verstuurde e-mail/PDF — zelfde patroon als bgDoc() hierboven.
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      toonRelianceAkkoord('Dealvoorstel','dealvoorstel',async function(){
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      ebtn.disabled=true;ebtn.textContent='Versturen...';
      var toList=[t2.contact_email,t2.begeleider_email].filter(Boolean);
      var levendeHtml=document.getElementById('dv-preview').innerHTML;
      // cijfers_json (26 juli 2026): de daadwerkelijk gehanteerde dealparameters + berekende
      // closing-cijfers meesturen, zodat de LoI-generatie deze later automatisch kan overnemen
      // i.p.v. de begeleider ze een tweede keer met de hand te laten intikken.
      var payload={code:S.traject.id,dealvoorstel_tekst:dvHtmlNaarTekst(levendeHtml),to:toList,cijfers_json:cijfers};
      if(dvPdfStaat.base64){payload.eigen_pdf_base64=dvPdfStaat.base64;payload.eigen_pdf_naam=dvPdfStaat.naam;payload.eigen_pdf_mime=dvPdfStaat.mime;}
      var er=await fetch(WORKER+'/mna/dealvoorstel/email',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(payload)});
      var ed=await er.json();
      if(ed.ok){ebtn.textContent=mailVerzendLabel(ed)||'✓ Verstuurd';var st=document.getElementById('dv-opslag-status');if(st)st.textContent=mailVerzendLabel(ed)?('Niet alles verstuurd: '+mailVerzendLabel(ed)+'.'):'Verstuurd naar partijen.';}else{toast('Fout: '+(ed.error||'onbekend'),'err');ebtn.disabled=false;ebtn.textContent='✉ Verstuur naar partijen';}
      });
    };
    // DV-AUTOVERZEND-1012: opslaan is een aparte handeling; er wordt niets verstuurd.
    document.getElementById('dv-opslaan').onclick=async function(){
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      var obtn=this; obtn.disabled=true; obtn.textContent='Opslaan...';
      var st=document.getElementById('dv-opslag-status');
      try{
        var r=await fetchMetTimeout(WORKER+'/mna/concept/dealvoorstel',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':dossier.sleutel},body:JSON.stringify({code:dossier.sleutel,inhoud:document.getElementById('dv-preview').innerHTML,cijfers_json:cijfers,basis_op:conceptStaat.op})},30000);
        var d=await r.json().catch(function(){return{};});
        if(r.ok&&d.ok){conceptStaat.op=d.opgeslagen_op;S._dvConcept={sleutel:dossier.sleutel,traject:dossier.traject,op:d.opgeslagen_op};if(st)st.textContent='Concept opgeslagen op '+new Date(d.opgeslagen_op).toLocaleString('nl-NL')+'; nog niet verstuurd.';toast('Concept opgeslagen. Er is niets verstuurd.','ok');obtn.textContent='\uD83D\uDCBE Opslaan als concept';}
        else if(r.status===409&&d.code==='VERSIE_CONFLICT'){conceptStaat.op=d.opgeslagen_op||0;toast(d.error||'Er is intussen een ander concept opgeslagen.','err');obtn.textContent='Toch opslaan (vervangt het andere concept)';}
        else{toast('Opslaan mislukt: '+(d.error||'onbekend'),'err');obtn.textContent='\uD83D\uDCBE Opslaan als concept';}
      }catch(e){toast('Opslaan mislukt: '+(e.message||'geen verbinding'),'err');obtn.textContent='\uD83D\uDCBE Opslaan als concept';}
      obtn.disabled=false;
    };
  }
  function toonDealvoorstelModal(){
    var t2=S.traject||{};
    var d=dvGetDefaults();
    // Audit-fix P2 (25 juli 2026, vierde ronde): waren hardcoded hex-kleuren (toevallig exact gelijk
    // aan de light-theme CSS-variabelen) i.p.v. var(--muted)/var(--card)/var(--border2) — brak het
    // contrast in dark mode voor alle 16 nieuwe Dealvoorstel-velden van vandaag.
    var lbl='font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px';
    var inp='width:100%;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px';
    // Audit-fix P2 (25 juli 2026, vierde ronde): label-for-koppeling (screenreader weet welk veld bij
    // welk label hoort) op alle 16 nieuwe velden.
    function veld(id,label,val,step){
      return '<div style="flex:1"><label for="'+id+'" style="'+lbl+'">'+label+'</label><input type="number" id="'+id+'" value="'+val+'" '+(step?'step="'+step+'"':'')+' style="'+inp+'"></div>';
    }
    function veldSelect(id,label,opts,sel){
      return '<div style="flex:1"><label for="'+id+'" style="'+lbl+'">'+label+'</label><select id="'+id+'" style="'+inp+'">'
        +opts.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===sel?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></div>';
    }
    // BATNA-blok alleen aan verkoperszijde (walk-awayprijs is gevoelige verkoperspositie — nooit in
    // een koper-opdrachtgever-dealvoorstel). Zelfde afleiding als isSell elders in dit bestand.
    var isSellDv=(t2.opdrachtgever_rol==='koper')?false:(!t2.traject_type||t2.traject_type==='Verkoop'||t2.traject_type==='Opvolging');
    // Audit-fix P3 (25 juli 2026, vijfde ronde): 16 altijd-zichtbare velden liepen ongegroepeerd
    // onder elkaar door — cognitieve overload. Puur visuele sectiekopjes toegevoegd, geen enkel
    // veld-ID of de rekenlogica in dv-ok hieronder is aangeraakt.
    var sectieHdr='font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--gold-dark);margin:1.15rem 0 .5rem;padding-top:.85rem;border-top:1px solid var(--border2)';
    function sectie(titel){ return '<div style="'+sectieHdr+'">'+titel+'</div>'; }
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','dv-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:640px;width:100%;max-height:92vh;overflow-y:auto';
    mo.innerHTML='<div id="dv-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#128202; Dealvoorstel — dealparameters</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1.25rem">Deze cijfers worden exact zo berekend en meegenomen — de AI verzint geen eigen bedragen of multiples.</div>'
      +'<div id="dv-concept-melding"></div>'
      +(d.isMaatschap&&!d.maatschapGrondslagOnbekend?'<div id="dv-maatschap-info" style="font-size:12px;color:var(--teal-dim);background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:6px;padding:8px 12px;margin-bottom:1rem">Maatschap: "Bewezen EBITDA" is hier voorgevuld als de genormaliseerde winst mín een marktconform ondernemersloon voor de werkende maten ('+fmtGeld(d.ondernemersloonTotaal)+', uit het veld eigenaar-/partnerbeloning). VpB-tarief staat op 0 (maten betalen box-1 IB). Pas de bedragen aan als u een zuiverder ondernemersloon hanteert.</div>':'')
      +(d.isMaatschap&&d.maatschapGrondslagOnbekend?'<div style="font-size:12px;color:var(--red);background:var(--red-bg);border:1px solid var(--red);border-radius:6px;padding:8px 12px;margin-bottom:1rem"><strong>&#9888; Grondslag onbekend.</strong> Dit is een maatschap — de waardering rekent op de winst ná een marktconform ondernemersloon. Vul eerst het veld <strong>eigenaar-/partnerbeloning totaal per jaar</strong> in (fase Financieel), of vul "Bewezen EBITDA" hieronder handmatig met de reeds gecorrigeerde winst. Nu voorgevuld op 0 om geen ongecorrigeerd cijfer te suggereren.</div>':'')
      +'<div style="margin-bottom:1rem"><label for="dv-koper" style="'+lbl+'">Tegenpartij (koper)</label><input type="text" id="dv-koper" value="'+esc(d.koperNaam)+'" placeholder="Naam kopende partij" style="'+inp+'"></div>'
      +sectie('EBITDA & belang')
      +'<div id="dv-fin-hint"></div>'+'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-belang','Belang koper bij closing (%)',d.belangPct)+veld('dv-ebitda-bewezen','Bewezen EBITDA laatste boekjaar (€)',d.ebitdaBewezen)+'</div>'+'<div id="dv-ebitda-bron" style="font-size:11px;line-height:1.5;margin:-.6rem 0 1rem"></div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-ebitda-prognose','Prognose-EBITDA komend jaar (€)',d.ebitdaPrognose)+veld('dv-cliff','Cliff-drempel (% van prognose)',d.cliffPct)+'</div>'
      +(d.grondslag==='omzet'
        ? '<div style="font-size:12px;color:var(--gold-dark);background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:8px 12px;margin-bottom:1rem">Deze sector waardeert op een <strong>omzet-multiple</strong> (praktijkwaarde), niet op EBITDA. De multiple hieronder wordt op de <strong>omzet</strong> toegepast; de EBITDA-velden blijven nodig voor het schuldafbouw-/DCF-model (schuldcapaciteit is EBITDA-gedreven).</div>'
          + '<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-grondslag-bewezen','Bewezen omzet (grondslag multiple) (€)',Math.round(d.grondslagBewezen))+veld('dv-grondslag-prognose','Prognose-omzet komend jaar (€)',Math.round(d.grondslagPrognose))+'</div>'
        : '')
      +sectie('Multiples & earn-out')
      +(d.multipleOnbekend?'<div style="font-size:12px;color:var(--red);background:var(--red-bg);border:1px solid var(--red);border-radius:6px;padding:8px 12px;margin-bottom:1rem"><strong>&#9888; Geen multiple-range bekend voor deze sector.</strong> Vul Basis- en Bovengrens-multiple hieronder handmatig in met een onderbouwde waarde. Ze zijn bewust leeg gelaten — er wordt geen standaardwaarde aangenomen.</div>':'')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-mult-basis','Basis-multiple (bewezen)',(d.multipleBasis==null?'':d.multipleBasis),0.1)+veld('dv-mult-boven','Bovengrens-multiple (bij prognose)',(d.multipleBovengrens==null?'':d.multipleBovengrens),0.1)+'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-eo-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Earn-out meenemen (deel van de koopsom gefaseerd uitgekeerd, gekoppeld aan toekomstige groei)</label>'
      +'<div id="dv-eo-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Ander mechanisme dan de earn-up bij closing hieronder: hier wordt een deel van de koopsom zelf aangehouden en pas uitgekeerd als de doelgroei per jaar wordt gehaald. Percentage, doelgroei en looptijd zijn eigen keuzes, geen vastgestelde norm.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-eo-pct','Aandeel koopsom in earn-out (%)',d.earnOutPct)+veld('dv-eo-target','Doel omzetgroei per jaar (%)',d.earnOutTargetPct,0.5)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-eo-jaren','Looptijd (jaren)',d.earnOutJaren)+'<div style="flex:1"></div></div>'
      +'</div>'
      +sectie('Escrow')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-escrow-pct','Escrow (%)',d.escrowPct)+veld('dv-escrow-mnd','Escrow-duur (maanden)',d.escrowMaanden)+'</div>'
      +sectie('Opbrengst-brug (van ondernemingswaarde naar cash bij closing)')
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Aannames — geen door het platform berekende waarden. Netto schuld is voorgevuld uit de balansvelden indien ingevuld; controleer en pas aan.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-nettoschuld','Netto schuld doelwit (€)',Math.round(d.nettoSchuld))+veld('dv-debtlike','Debt-like items (€)',Math.round(d.debtLikeItems))+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-wccorr','Werkkapitaalcorrectie (€, + verlaagt opbrengst)',Math.round(d.werkkapitaalCorrectie))+veld('dv-txkosten','Transactiekosten (% van EV)',d.transactiekostenPct,0.1)+'</div>'
      +(isSellDv?(sectie('BATNA & walk-away — onderhandelpositie verkoper')
        +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">In overleg met de verkoper in te vullen. De walk-awayprijs is de minimale opbrengst waaronder het alternatief zonder deze deal aantrekkelijker is. Laat u het leeg, dan velt het voorstel geen oordeel (geen gegokte ondergrens). Dit blok is alleen voor verkoper + begeleider, niet voor de koper.</div>'
        +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-batna-walkaway','Walk-awayprijs — minimale acceptabele opbrengst (€)',Math.round(d.walkAwayPrijs))+veld('dv-batna-waarde','Geschatte waarde alternatief (€, optioneel)',Math.round(d.batnaWaarde))+'</div>'
        +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veldSelect('dv-batna-keuze','Alternatief zonder deze deal (BATNA)',[['','— kies —'],['zelfstandig','Zelfstandig doorgaan'],['later','Later verkopen (2-3 jaar)'],['andere_koper','Andere koper benaderen'],['investeerder','Minderheidsinvesteerder aantrekken'],['overdracht','Overdracht familie/management'],['afbouwen','Afbouwen / staken']],d.batnaKeuze)
        +veldSelect('dv-batna-tijdsdruk','Tijdsdruk verkoper',[['onbekend','— niet opgegeven —'],['laag','Laag — geen haast'],['midden','Gemiddeld'],['hoog','Hoog — moet snel rond']],d.batnaTijdsdruk)+'</div>'):'')
      +sectie('Financiering')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-leverage','Bankfinanciering (× bewezen EBITDA)',d.bankLeverage,0.1)+veld('dv-rente','Rente (%)',d.rentePct,0.1)+'</div>'
      +sectie('Fiscaal & operationeel')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-vpb','VpB-tarief (%)',d.vpbPct,0.1)+veld('dv-capex','Capex (% van EBITDA)',d.capexPct,0.1)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-groei','Organische groei (%/jaar)',d.groeiPct,0.1)+veld('dv-horizon','Horizon schuldafbouw (jaren)',d.horizonJaren)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-earnup-schuld','Earn-up met schuld gefinancierd (%)',d.earnUpSchuldPct,5)+veld('dv-afschrijving','Afschrijvingen (% van EBITDA, voor DCF)',d.afschrijvingenPct,0.5)+'</div>'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:1rem">"Earn-up met schuld": welk deel van de earn-up-uitkering in jaar 1 op de bankschuld drukt (100% = volledig; de rest komt verondersteld uit eigen middelen). "Afschrijvingen": 0 = de DCF belast de EBITDA (conservatief); een percentage laat de DCF de belasting over de EBIT berekenen.</div>'
      +sectie('Kruiscontrole')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-discontovoet','Discontovoet (%) — handmatige aanname, geen berekende WACC — voor DCF-kruiscontrole',d.discontovoetPct,0.1)+'<div style="flex:1"></div></div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-bab-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Buy-and-build platformscenario meenemen</label>'
      +'<div id="dv-bab-velden" style="display:none">'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-bab-nper','Overnames per jaar',d.baOvernamesPerJaar)+veld('dv-bab-omvang','Gem. EBITDA per overname (€)',d.baOmvangEbitda)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-bab-mult','Acquisitiemultiple',d.baAcqMultiple,0.1)+veld('dv-bab-max','Doel-platformmultiple bij schaal',d.baPlatformMultipleMax,0.1)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-bab-acqschuld','Acquisitieschuld (% van acquisitiewaarde)',d.baAcqSchuldPct)+veld('dv-bab-aflossing','Jaarlijkse aflossing bestaande schuld (%)',d.baAflossingPct)+'</div>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-vl-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Vendor loan (verkoperslening) meenemen</label>'
      +'<div id="dv-vl-velden" style="display:none">'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-vl-bedrag','Bedrag vendor loan (€)',0)+veld('dv-vl-rente','Rente (%)',d.vendorLoanRentePct,0.1)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-vl-jaren','Looptijd (jaren)',d.vendorLoanJaren)+'<div style="flex:1"></div></div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-vl-aflvrij" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Aflossingsvrij (bullet-aflossing hoofdsom in laatste jaar) — anders lineaire aflossing</label>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-ar-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Aandelenruil (deal geheel/gedeeltelijk in aandelen i.p.v. contant) meenemen</label>'
      +'<div id="dv-ar-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Het platform berekent hier alleen de <em>ruilverhouding</em> als dealstructuur binnen het bestaande koper/verkoper-model — geen volledige juridische fusie (Boek 2 BW) met gelijkwaardige DD over en weer. De koper doorloopt op dit platform geen due diligence, dus de koperswaarde hieronder komt niet uit dit systeem — vul een extern aangeleverd, zelf geverifieerd bedrag in.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-ar-koperswaarde','Waarde onderneming koper (€) — extern aangeleverd, verplicht',0)+'<div style="flex:1"></div></div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-ar-aandelen-koper','Aantal bestaande aandelen koper (optioneel, voor aandelenberekening)',0)+veld('dv-ar-aandelen-verkoper','Aantal aandelen verkopende vennootschap (optioneel, ter referentie)',0)+'</div>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-alt-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Alternatieve waarderingsmethodes tonen (asset-based / liquidatiewaarde / goodwill)</label>'
      +'<div id="dv-alt-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Intrinsieke waarde komt automatisch uit het ingevulde eigen vermogen (DD-fase Financieel). De percentages hieronder zijn geen vastgestelde branchenorm — vul ze zelf in op basis van uw eigen inschatting.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-liq-deb','Liquidatiewaarde: debiteuren inbaar (%)',d.liqDebiteurenPct)+veld('dv-liq-wip','Liquidatiewaarde: OHW inbaar (%)',d.liqWipPct)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-liq-kosten','Liquidatiekosten (% van activa)',d.liqKostenPct)+'</div>'
      +'<div style="font-size:11px;color:var(--muted);margin:-.5rem 0 .4rem">Goodwill — overwinstmethode: overwinst = nettowinst - (normrendement &times; eigen vermogen); goodwill = overwinst / kapitalisatievoet. Beide percentages zelf te bepalen, geen ingebouwde norm.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-goodwill-normrendement','Normrendement op eigen vermogen (%)',d.goodwillNormrendementPct)+veld('dv-goodwill-kapitalisatie','Kapitalisatievoet (%)',d.goodwillKapitalisatievoetPct)+'</div>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-syn-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Synergie-analyse meenemen (kosten- en omzetsynergieën, NPV)</label>'
      +'<div id="dv-syn-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Bedragen zijn eigen inschattingen, geen automatische berekening.'+((S.data&&S.data.commercieel_crossSell)?' Ter referentie: ingevulde cross-sell-DD ('+esc(S.data.commercieel_crossSell)+'%) is niet automatisch vertaald naar een omzetsynergie-bedrag — bepaal dat zelf.':'')+' Synergieën bouwen lineair op tot het volledige jaarbedrag na de realisatietermijn, en worden verdisconteerd tegen de discontovoet hierboven.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-syn-kosten','Kostensynergie op jaarbasis (€, volledig gerealiseerd)',d.synergieKostenJaarlijks)+veld('dv-syn-omzet','Omzetsynergie op jaarbasis (€, volledig gerealiseerd)',d.synergieOmzetJaarlijks)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-syn-realisatie','Realisatietermijn (jaren tot volledig)',d.synergieRealisatieJaren)+veld('dv-syn-implementatie','Eenmalige implementatiekosten (€)',d.synergieImplementatiekosten)+'</div>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-scen-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> Scenarioanalyse tonen (downside/base/upside op de groeivoet)</label>'
      +'<div id="dv-scen-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Breder dan de gevoeligheidstabel hieronder (die alleen EBITDA×multiple varieert): hier groeit de bewezen EBITDA over de volledige horizon door met een af- of opwaartse afwijking op de groeivoet.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-scen-delta','Downside/upside-afwijking op groeivoet (procentpunt, zelf in te stellen)',d.scenarioGroeiDeltaPct,0.5)+'<div style="flex:1"></div></div>'
      +'</div>'
      +'<label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sub);margin-bottom:1rem;cursor:pointer"><input type="checkbox" id="dv-dcfgv-aan" style="width:15px;height:15px;accent-color:var(--gold-dark)"> DCF-gevoeligheidsmatrix tonen (WACC × groeivoet)</label>'
      +'<div id="dv-dcfgv-velden" style="display:none">'
      +'<div style="font-size:11px;color:#8a8880;margin-bottom:.75rem">Houdt de FCF-projectie vast en varieert alleen de discontovoet en de terminale groeivoet bij het contant maken — de twee aannames waar de DCF-uitkomst het gevoeligst voor is. Bandbreedtes zelf in te stellen, geen norm.</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('dv-dcfgv-wacc','WACC-bandbreedte (± procentpunt)',d.dcfWaccDeltaPct,0.5)+veld('dv-dcfgv-groei','Groeivoet-bandbreedte (± procentpunt)',d.dcfGroeiDeltaPct,0.5)+'</div>'
      +'</div>'
      +'<div id="dv-err" style="display:none;color:#e05252;font-size:12px;margin-bottom:.75rem"></div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end">'
      +'<button id="dv-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'
      +'<button id="dv-ok" style="background:#8a5a00;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">&#128202; Genereren</button>'
      +'</div>';
    ov.appendChild(mo);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('dv-ann').onclick=function(){document.body.removeChild(ov);};
    // DV-AUTOVERZEND-1012: een eerder opgeslagen (nog niet verstuurd) concept is hier terug te openen.
    (async function(){
      var dossier=conceptDossier();
      try{
        var r=await fetchMetTimeout(WORKER+'/mna/concept/dealvoorstel?code='+encodeURIComponent(dossier.sleutel),{headers:{'x-tussen-key':dossier.sleutel}},20000);
        var d=await r.json().catch(function(){return{};});
        // Late respons: modal gesloten of ander dossier actief → negeren, niets in de huidige staat schrijven.
        if(!ov.parentNode||!conceptDossierActueel(dossier))return;
        var el=ov.querySelector('#dv-concept-melding');
        S._dvConcept={sleutel:dossier.sleutel,traject:dossier.traject,op:(d&&d.concept&&d.concept.opgeslagen_op)||0};
        if(!el||!d||!d.ok||!d.concept)return;
        el.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:6px;padding:8px 12px;margin-bottom:1rem" data-testid="dv-concept-melding">'
          +'<span>Er is een opgeslagen concept van '+esc(new Date(d.concept.opgeslagen_op).toLocaleString('nl-NL'))+'. Opslaan verstuurt niets.</span>'
          +'<button id="dv-concept-open" class="btn-ghost" style="font-size:12px;padding:5px 12px">Concept openen</button></div>';
        ov.querySelector('#dv-concept-open').onclick=function(){
          if(!conceptDossierActueel(dossier)){if(ov.parentNode)document.body.removeChild(ov);conceptDossierGewijzigd();return;}
          if(ov.parentNode)document.body.removeChild(ov);
          dvToonDocument({bodyHtml:dvSchoonHtml(d.concept.inhoud),bijlageHtml:'',t2:S.traject||{},cijfers:d.concept.cijfers_json||null,kop:'Dealvoorstel — opgeslagen concept',conceptOp:d.concept.opgeslagen_op,dossier:dossier});
        };
      }catch(e){}
    })();
    // MASTER #91 fase B: genormaliseerde EBITDA / goedgekeurde prognose als expliciete keuze (mna/16).
    if(typeof finDealvoorstelHint==='function')finDealvoorstelHint(document.getElementById('dv-fin-hint'));
    document.getElementById('dv-eo-aan').onchange=function(){document.getElementById('dv-eo-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-bab-aan').onchange=function(){document.getElementById('dv-bab-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-vl-aan').onchange=function(){document.getElementById('dv-vl-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-ar-aan').onchange=function(){document.getElementById('dv-ar-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-alt-aan').onchange=function(){document.getElementById('dv-alt-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-syn-aan').onchange=function(){document.getElementById('dv-syn-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-scen-aan').onchange=function(){document.getElementById('dv-scen-velden').style.display=this.checked?'block':'none';};
    document.getElementById('dv-dcfgv-aan').onchange=function(){document.getElementById('dv-dcfgv-velden').style.display=this.checked?'block':'none';};

    document.getElementById('dv-ok').onclick=async function(){
      // R-UX-0412-I (P1): het dossier wordt vastgelegd bij de start van de generatie; na elke wachtstap wordt
      // gecontroleerd dat het nog actief is. Zo niet: afbreken zonder iets te tonen, op te slaan of terug te zetten
      // (S hoort dan al bij het andere dossier).
      var genDossier=conceptDossier();
      var _origDataDv2=null, _dvSwapActief=false;
      var genAf=function(){ if(ov.parentNode)document.body.removeChild(ov); conceptDossierGewijzigd(); };
      // KVM-014 / werkregel 59: een handmatige bewezen EBITDA is alleen een gemotiveerde uitzondering.
      var _ebBron=(typeof finEbitdaBronStatus==='function')?finEbitdaBronStatus():{bron:'handmatig',motivering:'',fout:''};
      if(_ebBron.fout){var _e0=document.getElementById('dv-err');_e0.textContent=_ebBron.fout;_e0.style.display='block';return;}
      // Werkregel 11 (09-12-2026): een bovengrens-multiple onder de basis-multiple draait laag/hoog in de scenario's om. Niet gokken: melden.
      var _mB=parseFloat(document.getElementById('dv-mult-basis').value)||0,_mO=parseFloat(document.getElementById('dv-mult-boven').value)||0;
      if(_mO>0&&_mB>0&&_mO<_mB){var _e1=document.getElementById('dv-err');_e1.textContent='De bovengrens-multiple ('+String(_mO).replace('.',',')+') is lager dan de basis-multiple ('+String(_mB).replace('.',',')+'). Pas een van beide aan; de bovengrens geldt bij het waarmaken van de prognose en is minimaal gelijk aan de basis.';_e1.style.display='block';return;}
      var btn=this;btn.disabled=true;btn.textContent='Genereren... (20-40 sec)';
      toast('⚙️ Bezig met genereren: Dealvoorstel...','info',4000);
      var errEl=document.getElementById('dv-err');errEl.style.display='none';
      var p={
        koperNaam:document.getElementById('dv-koper').value.trim()||'de koper',
        belangPct:parseFloat(document.getElementById('dv-belang').value)||51,
        ebitdaBewezen:parseFloat(document.getElementById('dv-ebitda-bewezen').value)||0,
        ebitdaBron:_ebBron.bron,ebitdaMotivering:_ebBron.motivering,
        ebitdaPrognose:parseFloat(document.getElementById('dv-ebitda-prognose').value)||0,
        grondslag:d.grondslag||'ebitda',
        grondslagBewezen:(d.grondslag==='omzet')?(parseFloat((document.getElementById('dv-grondslag-bewezen')||{}).value)||0):(parseFloat(document.getElementById('dv-ebitda-bewezen').value)||0),
        grondslagPrognose:(d.grondslag==='omzet')?(parseFloat((document.getElementById('dv-grondslag-prognose')||{}).value)||0):(parseFloat(document.getElementById('dv-ebitda-prognose').value)||0),
        cliffPct:parseFloat(document.getElementById('dv-cliff').value)||70,
        multipleBasis:parseFloat(document.getElementById('dv-mult-basis').value)||0,
        multipleBovengrens:parseFloat(document.getElementById('dv-mult-boven').value)||0,
        earnOutAan:document.getElementById('dv-eo-aan').checked,
        earnOutPct:parseFloat(document.getElementById('dv-eo-pct').value)||0,
        earnOutTargetPct:parseFloat(document.getElementById('dv-eo-target').value)||0,
        earnOutJaren:parseInt(document.getElementById('dv-eo-jaren').value)||0,
        escrowPct:parseFloat(document.getElementById('dv-escrow-pct').value)||12,
        escrowMaanden:parseFloat(document.getElementById('dv-escrow-mnd').value)||18,
        walkAwayPrijs:parseFloat((document.getElementById('dv-batna-walkaway')||{}).value)||0,
        batnaKeuze:(document.getElementById('dv-batna-keuze')||{}).value||'',
        batnaWaarde:parseFloat((document.getElementById('dv-batna-waarde')||{}).value)||0,
        batnaTijdsdruk:(document.getElementById('dv-batna-tijdsdruk')||{}).value||'onbekend',
        nettoSchuld:parseFloat(document.getElementById('dv-nettoschuld').value)||0,
        // #91 B1: alleen als de netto schuld ongewijzigd uit de goedgekeurde equity bridge komt (mna/16 finEqNeemOver), mag een
        // netto kaspositie (negatief) meetellen; bij elke handmatige wijziging vervalt die markering.
        nettoSchuldBron:dvVeldBron('dv-nettoschuld'),
        // Codex-review 13-11 (P2): bron per component, niet alleen via de netto schuld.
        debtLikeBron:dvVeldBron('dv-debtlike'),
        wcCorrectieBron:dvVeldBron('dv-wccorr'),
        debtLikeItems:parseFloat(document.getElementById('dv-debtlike').value)||0,
        werkkapitaalCorrectie:parseFloat(document.getElementById('dv-wccorr').value)||0,
        transactiekostenPct:parseFloat(document.getElementById('dv-txkosten').value)||0,
        bankLeverage:parseFloat(document.getElementById('dv-leverage').value)||2,
        rentePct:parseFloat(document.getElementById('dv-rente').value)||5,
        vpbPct:parseFloat(document.getElementById('dv-vpb').value)||25.8,
        capexPct:parseFloat(document.getElementById('dv-capex').value)||1.5,
        groeiPct:parseFloat(document.getElementById('dv-groei').value)||4,
        horizonJaren:parseInt(document.getElementById('dv-horizon').value)||5,
        earnUpSchuldPct:(function(){var el=document.getElementById('dv-earnup-schuld');var x=el?parseFloat(el.value):100;return isNaN(x)?100:Math.max(0,Math.min(100,x));})(),
        afschrijvingenPct:(function(){var el=document.getElementById('dv-afschrijving');var x=el?parseFloat(el.value):0;return isNaN(x)?0:Math.max(0,x);})(),
        discontovoetPct:parseFloat(document.getElementById('dv-discontovoet').value)||12,
        buyAndBuild:document.getElementById('dv-bab-aan').checked,
        baOvernamesPerJaar:parseFloat(document.getElementById('dv-bab-nper').value)||2,
        baOmvangEbitda:parseFloat(document.getElementById('dv-bab-omvang').value)||1400000,
        baAcqMultiple:parseFloat(document.getElementById('dv-bab-mult').value)||5.5,
        baPlatformMultipleMax:parseFloat(document.getElementById('dv-bab-max').value)||9.5,
        baAcqSchuldPct:parseFloat(document.getElementById('dv-bab-acqschuld').value)||55,
        baAflossingPct:parseFloat(document.getElementById('dv-bab-aflossing').value)||15,
        vendorLoanAan:document.getElementById('dv-vl-aan').checked,
        vendorLoanBedrag:parseFloat(document.getElementById('dv-vl-bedrag').value)||0,
        vendorLoanRentePct:parseFloat(document.getElementById('dv-vl-rente').value)||6,
        vendorLoanJaren:parseInt(document.getElementById('dv-vl-jaren').value)||5,
        vendorLoanAflossingsvrij:document.getElementById('dv-vl-aflvrij').checked,
        aandelenruilAan:document.getElementById('dv-ar-aan').checked,
        koperswaardeExtern:parseFloat(document.getElementById('dv-ar-koperswaarde').value)||0,
        aandelenKoperAantal:parseInt(document.getElementById('dv-ar-aandelen-koper').value)||0,
        aandelenVerkoperAantal:parseInt(document.getElementById('dv-ar-aandelen-verkoper').value)||0,
        altWaarderingAan:document.getElementById('dv-alt-aan').checked,
        liqDebiteurenPct:parseFloat(document.getElementById('dv-liq-deb').value)||0,
        liqWipPct:parseFloat(document.getElementById('dv-liq-wip').value)||0,
        liqKostenPct:parseFloat(document.getElementById('dv-liq-kosten').value)||0,
        goodwillNormrendementPct:parseFloat(document.getElementById('dv-goodwill-normrendement').value)||0,
        goodwillKapitalisatievoetPct:parseFloat(document.getElementById('dv-goodwill-kapitalisatie').value)||0,
        synergieAan:document.getElementById('dv-syn-aan').checked,
        synergieKostenJaarlijks:parseFloat(document.getElementById('dv-syn-kosten').value)||0,
        synergieOmzetJaarlijks:parseFloat(document.getElementById('dv-syn-omzet').value)||0,
        synergieRealisatieJaren:parseInt(document.getElementById('dv-syn-realisatie').value)||2,
        synergieImplementatiekosten:parseFloat(document.getElementById('dv-syn-implementatie').value)||0,
        scenarioAan:document.getElementById('dv-scen-aan').checked,
        scenarioGroeiDeltaPct:parseFloat(document.getElementById('dv-scen-delta').value)||5,
        dcfGevoeligheidAan:document.getElementById('dv-dcfgv-aan').checked,
        dcfWaccDeltaPct:parseFloat(document.getElementById('dv-dcfgv-wacc').value)||2,
        dcfGroeiDeltaPct:parseFloat(document.getElementById('dv-dcfgv-groei').value)||1
      };
      if(!p.ebitdaBewezen||!p.ebitdaPrognose){
        errEl.textContent='Vul zowel de bewezen als de prognose-EBITDA in.';errEl.style.display='block';
        btn.disabled=false;btn.textContent='📊 Genereren';return;
      }
      // Fix 1 sep 2026 (auditbevinding, werkregel 8/13): !p.ebitdaBewezen is false bij een NEGATIEF
      // getal — een verlieslatende/nul grondslag glipte zo door en er werd een compleet dealvoorstel
      // gegenereerd op een betekenisloze multiplewaardering. Nu geblokkeerd (grondslag = EBITDA óf
      // omzet, afhankelijk van de sector).
      if(!(p.grondslagBewezen>0)||!(p.grondslagPrognose>0)){
        errEl.textContent='De grondslag voor de multiple ('+(p.grondslag==='omzet'?'bewezen omzet':'genormaliseerde EBITDA')+') is nul of negatief. Een multiple-gebaseerd dealvoorstel is dan niet zinvol — beoordeel dit traject via intrinsieke waarde / liquidatiewaarde op het waarderingsscherm.';
        errEl.style.display='block';btn.disabled=false;btn.textContent='📊 Genereren';return;
      }
      if(p.vendorLoanAan&&!p.vendorLoanBedrag){
        errEl.textContent='Vendor loan staat aan, maar er is geen bedrag ingevuld.';errEl.style.display='block';
        btn.disabled=false;btn.textContent='📊 Genereren';return;
      }
      if(p.aandelenruilAan&&!p.koperswaardeExtern){
        errEl.textContent='Aandelenruil staat aan, maar er is geen externe koperswaarde ingevuld.';errEl.style.display='block';
        btn.disabled=false;btn.textContent='📊 Genereren';return;
      }
      if(p.earnOutAan&&(!p.earnOutJaren||p.earnOutPct<=0)){
        errEl.textContent='Earn-out staat aan, maar het percentage of de looptijd is niet correct ingevuld.';errEl.style.display='block';
        btn.disabled=false;btn.textContent='📊 Genereren';return;
      }
      try{
        // Het dealvoorstel geldt de hele onderneming, nooit één werkmaatschappij — maar S.data kan op
        // een specifieke entiteit staan (sinds entiteiten een default-actieve entiteit kregen i.p.v.
        // standaard de groep, 18 aug 2026). Alle dvBereken*/dvTabel*-functies hieronder lezen S.data
        // rechtstreeks, dus hier één keer op groepsniveau zetten voor de hele berekening.
        // R-UX-0412-J: eerst de twee wachtstappen (met dossiercontrole na elk), daarna pas de groepsniveau-swap.
        // De swap en het herstel liggen zo volledig synchroon in hetzelfde dossier; er zit geen await tussen.
        // MASTER #91 F2: transactiemodel (worker/43) voor de scenariotabel; bij een fout of geen model null → geen tabel.
        var tmModel=(typeof tmHaalModel==='function')?await tmHaalModel():null;
        if(!conceptDossierActueel(genDossier)){genAf();return;}
        // MASTER #91 B3: financiële analyse (worker/46) voor de waarderingsketen; bij een fout null → keten zonder broncijfers.
        var finOv=(typeof finHaal==='function')?await finHaal().then(function(x){return x&&x.s===200&&x.d&&x.d.ok===true?x.d:null;},function(){return null;}):null;
        if(!conceptDossierActueel(genDossier)){genAf();return;}
        _origDataDv2=S.data; _dvSwapActief=true;
        S.data=S._groepData;
        var prijsmechanisme=dvBerekenPrijsmechanisme(p);
        var closing=dvBerekenClosing(p);
        var schuldafbouw=dvBerekenSchuldafbouw(p,closing);
        var buyAndBuildRows=p.buyAndBuild?dvBerekenBuyAndBuild(p,schuldafbouw[schuldafbouw.length-1],closing.deelKoperBasis):null;
        var vendorLoanRows=dvBerekenVendorLoan(p);
        var ruilverhouding=dvBerekenRuilverhouding(p,closing);
        var earnOut=p.earnOutAan?dvBerekenEarnOut(p,closing):null;
        var altWaardering=p.altWaarderingAan?dvBerekenAlternatieveWaarderingen(p):null;
        var synergie=dvBerekenSynergie(p);
        var scenarios=dvBerekenScenarios(p);
        var dcfGevoeligheid=p.dcfGevoeligheidAan?dvBerekenDCFGevoeligheid(p,schuldafbouw):null;
        var gevoeligheid=dvBerekenGevoeligheid(p);
        var dcf=dvBerekenDCF(p,schuldafbouw);
        var opbrengstBrug=dvBerekenOpbrengstBrug(p,closing);
        var verkBedr=dvVerkoperBedragen(p,closing,opbrengstBrug);
        var zopa=dvBerekenZopaTradeSpace(p,closing,opbrengstBrug);
        var batna=isSellDv?dvBerekenBatna(p,closing,opbrengstBrug):null;
        var tabelMap={
          CIJFERS:dvTabelCijfers(),
          CIJFEROVERZICHT:dvTabelCijferoverzicht(),
          MGMTRISICO:dvTabelManagementRisico(),
          OPBRENGSTBRUG:dvTabelWaarderingsketen(finOv,p,closing,opbrengstBrug)+dvTabelOpbrengstBrug(opbrengstBrug)+dvTabelTransactieScenarios(tmModel,opbrengstBrug),
          ZOPA:dvTabelZopaTradeSpace(zopa),
          BATNA:batna?dvTabelBatna(batna):'',
          LOICHECKLIST:isSellDv?dvTabelLoiChecklist(p):'',
          GEVOELIGHEID:dvTabelGevoeligheid(gevoeligheid)+dvTabelGevoeligheidAandelen(dvBerekenGevoeligheidAandelen(gevoeligheid,opbrengstBrug)),
          TREND:dvTabelTrend(),
          VERGELIJKBAAR:dvBlokVergelijkbareTransacties(),
          PRIJSMECHANISME:dvTabelPrijsmechanisme(prijsmechanisme),
          CLOSING:dvTabelClosing(closing),
          EARNOUT:earnOut?dvTabelEarnOut(earnOut):'',
          DCF:dvTabelDCF(dcf),
          SCHULDAFBOUW:dvTabelSchuldafbouw(schuldafbouw),
          BUYANDBUILD:buyAndBuildRows?dvTabelBuyAndBuild(buyAndBuildRows):'',
          VENDORLOAN:vendorLoanRows?dvTabelVendorLoan(vendorLoanRows):'',
          RUILVERHOUDING:ruilverhouding?dvTabelRuilverhouding(ruilverhouding):'',
          ALTWAARDERING:altWaardering?dvTabelAlternatieveWaarderingen(altWaardering,p):'',
          SYNERGIE:synergie?dvTabelSynergie(synergie):'',
          SCENARIOS:scenarios?dvTabelScenarios(scenarios,p):'',
          DCFGEVOELIGHEID:dcfGevoeligheid?dvTabelDCFGevoeligheid(dcfGevoeligheid):''
        };
        S.data=_origDataDv2; _dvSwapActief=false; // groepsniveau was alleen nodig voor de berekeningen hierboven
        var sectorProfiel=getSectorProfiel();
        var _grondslagOmzet=(p.grondslag==='omzet');
        var _grW=_grondslagOmzet?'omzet':'EBITDA';
        // PUBLIEKE context (ChatGPT-review 31 aug 2026, bevinding A2): deze context voedt de
        // hoofdstukken van het dealvoorstel dat met de tegenpartij gedeeld kan worden. Alles wat
        // uitsluitend voor de verkoper + begeleider is (BATNA / walk-awayprijs, LoI-onderhandelchecklist)
        // zit NIET hier maar in `interneContext` hieronder, en gaat naar een aparte interne bijlage die
        // nooit in `dealvoorstel_tekst` / de e-mail belandt.
        var _mrDv=dvManagementRisico(); // één keer, gedeeld door contextBlok en de cijferlijst (zelfde aanroep als voorheen inline)
        var contextBlok='Sector: '+(sectorProfiel.label||'MKB')+'. Verkopende partij: '+(t2.kantoor_naam||S.code)+'. Kopende partij: '+p.koperNaam+'.\n'
          +'Bewezen EBITDA laatste boekjaar: €'+Math.round(p.ebitdaBewezen)+'. Prognose-EBITDA komend jaar: €'+Math.round(p.ebitdaPrognose)+'.\n'
          +(_grondslagOmzet?('Bewezen omzet laatste boekjaar: €'+Math.round(p.grondslagBewezen)+'. Prognose-omzet komend jaar: €'+Math.round(p.grondslagPrognose)+'. LET OP: deze sector waardeert op een OMZET-multiple (praktijkwaarde), NIET op een EBITDA-multiple — de multiple hieronder en de ondernemingswaarde worden op de omzet toegepast. Het schuldafbouw-/DCF-model rekent wél op EBITDA (schuldcapaciteit is EBITDA-gedreven).\n'):'')
          +'Gewenst belang koper bij closing: '+p.belangPct+'%. Basis-'+_grW+'-multiple: '+p.multipleBasis+'×. Bovengrens-'+_grW+'-multiple: '+p.multipleBovengrens+'×. Cliff-drempel: '+p.cliffPct+'% van de '+_grW+'-prognose.\n'
          +'Escrow: '+p.escrowPct+'% gedurende '+p.escrowMaanden+' maanden. Bankfinanciering bij closing: '+p.bankLeverage+'× de bewezen EBITDA.\n'
          +'TWEE VERSCHILLENDE SCHULDPOSTEN — niet met elkaar verwarren: (a) '+(opbrengstBrug.nettoSchuld<0?'netto kaspositie van het doelwit €'+Math.round(-opbrengstBrug.nettoSchuld)+' (uit de goedgekeurde equity bridge) — die wordt in de opbrengst-brug bij de ondernemingswaarde opgeteld en verhoogt dus de opbrengst voor de verkoper;':'bestaande netto schuld van het doelwit €'+Math.round(opbrengstBrug.nettoSchuld)+' ('+(p.nettoSchuldBron==='equitybridge'?'uit de goedgekeurde equity bridge':'uit de balans')+') — die wordt in de opbrengst-brug afgetrokken van de ondernemingswaarde en drukt dus de opbrengst voor de verkoper;')+' het model gaat ervan uit dat het doelwit cash-and-debt-free wordt overgenomen (bestaande schuld afgelost/geherfinancierd bij closing). (b) nieuwe acquisitiefinanciering die de koper aantrekt om de koopsom te betalen: '+p.bankLeverage+'× de bewezen EBITDA = €'+Math.round(p.ebitdaBewezen*p.bankLeverage)+' — dít is de netto schuld waarmee het schuldafbouwmodel bij closing start. Ze zijn niet gelijk en horen ook niet gelijk te zijn.\n'
          +'BEDRAGEN — HOU DEZE STRIKT UIT ELKAAR (allemaal "rond closing", maar economisch verschillend):\n'
          +'  • Toegerekende ondernemingswaarde koper-belang ('+p.belangPct+'%), bewezen basis: €'+Math.round(verkBedr.toegerekendeEVVerkochtBelang)+' — dit is een WAARDERING vóór aftrek van schuld/kosten, NIET de opbrengst voor de verkoper.\n'
          +'  • Cash bij closing voor de verkopende partij (uit de opbrengst-brug): €'+Math.round(verkBedr.verkopersopbrengstCashClosing)+' — DIT is "wat de verkoper bij closing als geld krijgt". Gebruik uitsluitend dit bedrag als je "opbrengst voor de verkoper bij closing" bedoelt.\n'
          +'  • Verwachte gerealiseerde opbrengst verkoper (cash + volledige escrow-vrijval'+(opbrengstBrug.earnOutAan?' + behaalde earn-out':'')+'): €'+Math.round(verkBedr.verkopersopbrengstVerwacht)+' — optimistisch scenario.\n'
          +'  • Waarde behouden belang ('+(100-p.belangPct)+'%): €'+Math.round(verkBedr.retainedEquity)+' — NIET betaald door de koper; waarde van het niet-verkochte deel.\n'
          +'  • Earn-up (voorwaardelijk, alleen bij volledige realisatie van de prognose): EV-toerekening €'+Math.round(verkBedr.earnUpEVAllocation)+', herrekend naar de equity/cash-basis van de verkoper €'+Math.round(verkBedr.earnUpSellerConsideration)+'.\n'
          +'DCF-kruiscontrole (discontovoet/WACC '+p.discontovoetPct+'%, terminale groeivoet '+p.groeiPct+'%): ondernemingswaarde DCF '+(dcf.geldig?'€'+Math.round(dcf.evDcf):'n.v.t. (discontovoet ≤ groeivoet, Gordon Growth-formule ongeldig bij deze combinatie)')+' t.o.v. ondernemingswaarde EBITDA-multiple (bewezen) €'+Math.round(closing.evBasis)+'. Bij een kleine marge tussen WACC en groeivoet weegt de terminal value zwaar mee.\n'
          +'Transactiestructuur: koper verwerft '+p.belangPct+'% bij closing; de verkopende partij behoudt '+(100-p.belangPct)+'%.'
          +('\nManagement- & sleutelpersoonrisico (kwalitatieve indicatie uit de DD-velden, GEEN correctie op de waardering): '+(function(){var mr=_mrDv;return mr.onvoldoendeData?'onvoldoende ingevuld voor een oordeel':(mr.band+' ('+mr.totaal+'/'+mr.maxTotaal+' risicopunten)');})()+'.')
          +('\nOpbrengst-brug (aannames van de begeleider, geen platformberekening): ondernemingswaarde €'+Math.round(opbrengstBrug.ev)+(opbrengstBrug.nettoSchuld<0?' + netto kaspositie €'+Math.round(-opbrengstBrug.nettoSchuld):' − netto schuld €'+Math.round(opbrengstBrug.nettoSchuld))+' − debt-like €'+Math.round(opbrengstBrug.debtLike)+' − werkkapitaalcorrectie €'+Math.round(opbrengstBrug.wcCorrectie)+' − transactiekosten €'+Math.round(opbrengstBrug.transactiekosten)+' ('+opbrengstBrug.transactiekostenPct+'% van EV) = equity value €'+Math.round(opbrengstBrug.equityValue100)+'. Verkocht belang '+opbrengstBrug.belangPct+'% = €'+Math.round(opbrengstBrug.verkochtBelangWaarde)+', minus escrow €'+Math.round(opbrengstBrug.escrowBedrag)+(opbrengstBrug.earnOutAan?' en uitgestelde earn-out €'+Math.round(opbrengstBrug.earnOutUitgesteld):'')+' = cash bij closing €'+Math.round(opbrengstBrug.cashBijClosing)+'. Verwachte gerealiseerde waarde (bij volledige escrow-vrijgave'+(opbrengstBrug.earnOutAan?' en behaalde earn-out':'')+'): €'+Math.round(opbrengstBrug.verwachteGerealiseerd)+'.')
          +('\nOnderhandelruimte / trade-space (waardepositie van de verkoper opgesplitst naar zekerheid × timing; bouwt op de opbrengst-brug + de voorwaardelijke earn-up, geen losse nieuwe aannames): waardepositie verkoper €'+Math.round(zopa.totaal)+' — zeker bij closing (contante cash) €'+Math.round(zopa.zekerNu)+' ('+zopa.pctZekerBijClosing.toFixed(0)+'%), escrow €'+Math.round(zopa.escrow)+' ('+zopa.pctEscrow.toFixed(0)+'%), voorwaardelijk/uitgesteld €'+Math.round(zopa.voorwaardelijk)+' ('+zopa.pctVoorwaardelijk.toFixed(0)+'%'+((zopa.earnOut>0||zopa.earnUp>0||zopa.vendorLoan>0)?': '+[zopa.earnOut>0?'earn-out':'',zopa.earnUp>0?'earn-up €'+Math.round(zopa.earnUp):'',zopa.vendorLoan>0?'verkoperslening':''].filter(Boolean).join(' + '):'')+'), behouden belang €'+Math.round(zopa.behoudenBelangWaarde)+' ('+zopa.pctBehoudenBelang.toFixed(0)+'%; niet door de koper betaald). De earn-up in de voorwaardelijke laag is de EV-toerekening €'+Math.round(zopa.earnUpEVAllocation)+' herrekend naar equity/cash-basis (factor '+(zopa.evNaarEquityFactor*100).toFixed(0)+'%). Dit is een feitelijke opbouw van de tegenprestatie naar zekerheid en timing — beschrijf hem neutraal, niet als onderhandeltactiek.')
          +(earnOut?('\nEarn-out (prestatieafhankelijke naverrekening, los van de earn-up hierboven): van de koopsom bij closing op bewezen basis (€'+Math.round(earnOut.earnBase)+') wordt €'+Math.round(earnOut.vastBedrag)+' direct uitgekeerd en €'+Math.round(earnOut.earnOutTotaal)+' ('+p.earnOutPct+'%) aangehouden en uitgekeerd in '+p.earnOutJaren+' jaarlijkse tranches van €'+Math.round(earnOut.jaarlijks)+', gekoppeld aan een doelomzetgroei van '+p.earnOutTargetPct+'% per jaar (zelf gekozen aanname, geen vastgestelde norm).'):'')
          +(vendorLoanRows?('\nVendor loan (verkoperslening): €'+Math.round(p.vendorLoanBedrag)+' tegen '+p.vendorLoanRentePct+'% rente, looptijd '+p.vendorLoanJaren+' jaar, '+(p.vendorLoanAflossingsvrij?'aflossingsvrij met bullet-aflossing van de hoofdsom in het laatste jaar':'lineaire jaarlijkse aflossing')+'. Dit is een door de verkopende partij aan de koper verstrekte, achtergestelde lening — een aparte verplichting naast de bankfinanciering.'):'')
          +(ruilverhouding?('\nAandelenruil (dealstructuur, geen juridische fusie): de koper betaalt het deel bij closing (€'+Math.round(ruilverhouding.waardeVerkoperDeel)+') niet contant maar in nieuw uit te geven aandelen. Waarde onderneming koper (extern aangeleverd, niet door dit platform via due diligence geverifieerd): €'+Math.round(ruilverhouding.koperswaardeExtern)+'. Ruilverhouding, waarde-evenredig berekend (geen premie/korting verwerkt): verkoper-aandeelhouders krijgen '+ruilverhouding.pctVerkoper.toFixed(1)+'% van de gecombineerde onderneming, bestaande aandeelhouders koper behouden '+ruilverhouding.pctKoper.toFixed(1)+'%.'+(ruilverhouding.nieuweAandelen!==null?(' Indicatief uit te geven nieuwe aandelen: circa '+ruilverhouding.nieuweAandelen+' (op basis van '+ruilverhouding.aandelenKoperAantal+' bestaande aandelen koper).'):'')):'')
          +(altWaardering?('\nAlternatieve waarderingsmethodes (ter controle naast de EBITDA-multiple hierboven): intrinsieke waarde (netto vermogenswaarde) '+(altWaardering.intrinsiek!==null?'€'+Math.round(altWaardering.intrinsiek):'onbekend, eigen vermogen niet ingevuld')+'; liquidatiewaarde '+(altWaardering.liquidatiewaarde!==null?'€'+Math.round(altWaardering.liquidatiewaarde)+' (op basis van zelf ingevoerde aannames: '+p.liqDebiteurenPct+'% debiteuren inbaar, '+p.liqWipPct+'% OHW inbaar, '+p.liqKostenPct+'% liquidatiekosten — geen vastgestelde branchenorm)':'onbekend, balansvelden niet volledig ingevuld')+'; goodwill via de overwinstmethode '+(altWaardering.goodwill!==null?'€'+Math.round(altWaardering.goodwill)+' (genormaliseerde nettowinst €'+Math.round(altWaardering.nettowinstNorm)+' minus normale winst €'+Math.round(altWaardering.normaleWinst)+' bij '+p.goodwillNormrendementPct+'% normrendement = overwinst €'+Math.round(altWaardering.overwinst)+', gekapitaliseerd tegen '+p.goodwillKapitalisatievoetPct+'% — beide percentages zelf gekozen aannames, geen branchenorm)':'niet berekend, nettoresultaat/eigen vermogen/percentages niet volledig ingevoerd')+'.'):'')
          +(synergie?('\nSynergie-analyse: kostensynergie €'+Math.round(p.synergieKostenJaarlijks)+'/jaar en omzetsynergie €'+Math.round(p.synergieOmzetJaarlijks)+'/jaar op volle kracht (vóór belasting), opgebouwd over '+p.synergieRealisatieJaren+' jaar, eenmalige implementatiekosten €'+Math.round(p.synergieImplementatiekosten)+'. NPV van de synergieën over de horizon van '+p.horizonJaren+' jaar (na '+p.vpbPct+'% belasting, tegen dezelfde discontovoet als de DCF): €'+Math.round(synergie.npv)+'. Deze bedragen zijn eigen inschattingen van de begeleider, geen automatische berekening uit de DD-data.'):'')
          +(scenarios?('\nScenarioanalyse (downside/base/upside, '+p.scenarioGroeiDeltaPct+' procentpunt afwijking op de groeivoet, zelf ingestelde bandbreedte): '+scenarios.map(function(s){return s.label+' — groeivoet '+s.groeiPct.toFixed(1)+'%/jaar, '+((s.grondslag==='omzet'||p.grondslag==='omzet')?'omzet':'EBITDA')+' na '+p.horizonJaren+' jaar €'+Math.round(s.ebitdaEind)+', ondernemingswaarde €'+Math.round(s.waardeLaag)+'–€'+Math.round(s.waardeHoog);}).join('; ')+'.'):'')
          +(dcfGevoeligheid?('\nDCF-gevoeligheidsmatrix: WACC-bandbreedte ±'+p.dcfWaccDeltaPct+' procentpunt rond '+p.discontovoetPct+'%, groeivoet-bandbreedte ±'+p.dcfGroeiDeltaPct+' procentpunt rond '+p.groeiPct+'% (zelf ingestelde bandbreedtes, geen norm) — de matrix zelf staat in de tabel, benoem alleen dat de uitkomst het gevoeligst is voor deze twee aannames.'):'');

        // INTERNE context — uitsluitend voor de verkoper + begeleider, NOOIT naar de koper.
        // Voedt de aparte interne bijlage, niet het deelbare dealvoorstel.
        var interneContext = !isSellDv ? '' : (
          (p.ebitdaBron?'Herkomst bewezen EBITDA: '+String(p.ebitdaBron).slice(0,120)+'. ':'')+(p.ebitdaMotivering?'Motivering handmatige bewezen EBITDA: '+String(p.ebitdaMotivering).slice(0,120)+'. ':'')
          +'Verkopende partij: '+(t2.kantoor_naam||S.code)+'. Cash bij closing voor de verkoper: €'+Math.round(verkBedr.verkopersopbrengstCashClosing)+'. Totale tegenprestatie verkocht belang (cash + escrow + uitgestelde earn-out): €'+Math.round((batna&&batna.totaalVerkocht)||opbrengstBrug.verkochtBelangWaarde)+'.\n'
          +'LoI-checklist (onderhandel de LoI alsof het de SPA is): het dealvoorstel dekt de koopsom/het prijsmechanisme, de betaalstructuur'+(p.earnOutAan?', earn-out':'')+' en escrow. Nog expliciet in de LoI vast te leggen (SPA-materie, met een jurist): koopsom-aanpassingsmechanisme (locked box vs. completion accounts), exclusiviteitsduur, reps & warranties-kader (cap/basket/survival), W&I-verzekering, MAC-clausule, opschortende voorwaarden, non-concurrentie/relatiebeding, retentie sleutelpersonen, behandeling overtollige liquiditeiten, kostenverdeling en geschillenregeling. Wie deze pas in de SPA regelt, geeft leverage weg.\n'
          +(batna?('BATNA & walk-away (verkoperspositie, door de begeleider ingevoerd — geen platformberekening): '+(batna.status==='nietIngevuld'?'walk-awayprijs NIET ingevuld — geen ondergrens om het bod tegen af te wegen'+(batna.batnaKeuze?(', gekozen alternatief: '+batna.batnaKeuze):''):'walk-awayprijs (minimale acceptabele opbrengst) €'+Math.round(batna.walkAway)+'. Zekere cash bij closing €'+Math.round(batna.cashNu)+' ('+(batna.margeCash>=0?'+':'')+Math.round(batna.margeCash)+' t.o.v. walk-away). Totale tegenprestatie verkocht belang €'+Math.round(batna.totaalVerkocht)+' ('+(batna.margeTotaal>=0?'+':'')+Math.round(batna.margeTotaal)+'). Alternatief zonder deze deal: '+(batna.batnaKeuze||'niet gekozen')+(batna.batnaWaarde>0?(' (geschatte waarde €'+Math.round(batna.batnaWaarde)+')'):'')+'. Tijdsdruk verkoper: '+batna.tijdsdruk+'. Oordeel: '+(batna.status==='ruimBoven'?'BOVEN de walk-away — bod aantrekkelijker dan het alternatief':batna.status==='krap'?'KRAP — alleen met volledige escrow/earn-out boven de ondergrens':'ONDER de walk-away — niet accepteren zoals het nu ligt'))+'.'):'')
        );

        // P1-IP-4 (27 sep 2026, meest gevoelige vindplaats uit de N-83-inventarisatie): de volledige
        // hoofdstuk-/schrijfinstructietekst (koppen/antiVerzin/interneKoppen) stond hier woordelijk in
        // de publiek downloadbare bundel en werd naar de publieke, ongeauthenticeerde /ai gestuurd.
        // Die instructietekst staat nu uitsluitend server-side (worker/19b-waardering-communicatie.js,
        // /mna/dealvoorstel/hoofdstukken/genereer + /mna/dealvoorstel/bijlage/genereer, achter dezelfde
        // begeleiderAuth+module-'contracten'-gate als bem/excl/nda/loi). Deze functie stuurt alleen nog
        // de al-berekende cijfermatige CONTEXT (contextBlok/interneContext, eigen trajectdata — geen
        // AI-instructie) plus een vlaggenobject dat 1-op-1 dezelfde booleans bevat die vroeger bepaalden
        // welk hoofdstuk/tabelmarkering wordt meegevraagd — bewust GEEN AI-inferentie hierover (nooit
        // gokken, werkregel 6): welke hoofdstukken worden gegenereerd blijft exact zo deterministisch
        // als voorheen.
        var dvVlaggen={grondslagOmzet:_grondslagOmzet,altWaardering:!!altWaardering,synergie:!!synergie,scenarios:!!scenarios,earnOut:!!earnOut,dcfGevoeligheid:!!dcfGevoeligheid,buyAndBuild:!!p.buyAndBuild,vendorLoanRows:!!vendorLoanRows,ruilverhouding:!!ruilverhouding};
        // Productpunt 13 §31 fase 1b: dezelfde al berekende waarden als in contextBlok/interneContext, als
        // gestructureerde lijst (zie dvBouwCijfers); publiek → hoofdstukken, intern → bijlage.
        var _dvCijferSets=dvBouwCijfers(p,{verkoperNaam:(t2.kantoor_naam||S.code),grondslagOmzet:_grondslagOmzet,opbrengstBrug:opbrengstBrug,verkBedr:verkBedr,closing:closing,dcf:dcf,zopa:zopa,earnOut:earnOut,vendorLoanRows:vendorLoanRows,ruilverhouding:ruilverhouding,altWaardering:altWaardering,synergie:synergie,scenarios:scenarios,dcfGevoeligheid:dcfGevoeligheid,managementRisico:_mrDv,batna:batna,isSellDv:isSellDv});
        var dvCijfers=_dvCijferSets.publiek, dvCijfersIntern=_dvCijferSets.intern;
        var resp=await fetchMetTimeout(WORKER+'/mna/dealvoorstel/hoofdstukken/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':genDossier.sleutel},body:JSON.stringify({code:genDossier.sleutel,contextBlok:contextBlok,vlaggen:dvVlaggen,cijfers:dvCijfers})},300000);
        var rd=await resp.json().catch(function(){return{};});
        if(!resp.ok||!rd.ok||!rd.tekst){
          throw new Error(dvGenereerFout(resp,rd,'Genereren van het dealvoorstel is mislukt (leeg antwoord). Zijn er veel optionele onderdelen tegelijk aangevinkt (buy-and-build, vendor loan, aandelenruil, alternatieve waardering, synergie, scenario’s, DCF-gevoeligheid)? Zet er een paar uit en probeer opnieuw — de gecombineerde tekst kan dan de maximale lengte overschrijden.'));
        }
        if(!conceptDossierActueel(genDossier)){genAf();return;}
        var bodyHtml=dvBouwRapportHtml(rd.tekst,tabelMap);
        // INTERNE bijlage (ChatGPT-review A2): BATNA/walk-away + LoI-checklist als apart document dat
        // NOOIT in dealvoorstel_tekst / de e-mail belandt. Alleen sell-side. Faalt deze los (eigen
        // try/catch + expliciete resp.ok/rd.tekst-check), dan blokkeert dat niet het hoofddocument
        // hierboven — de begeleider ziet gewoon de rode foutregel in plaats van de bijlage.
        var bijlageHtml='';
        if(isSellDv){
          try{
            var bijlResp=await fetchMetTimeout(WORKER+'/mna/dealvoorstel/bijlage/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':genDossier.sleutel},body:JSON.stringify({code:genDossier.sleutel,interneContext:interneContext,cijfers:dvCijfersIntern})},180000);
            var bijlRd=await bijlResp.json().catch(function(){return{};});
            if(!bijlResp.ok||!bijlRd.ok||!bijlRd.tekst) throw new Error(dvGenereerFout(bijlResp,bijlRd,'leeg antwoord'));
            bijlageHtml=dvBouwRapportHtml(bijlRd.tekst,tabelMap);
          }catch(bijlErr){ bijlageHtml='<p style="color:#c0392b">Interne bijlage kon niet worden gegenereerd: '+esc(bijlErr.message||'')+'</p>'; }
        }
        if(!conceptDossierActueel(genDossier)){genAf();return;}
        document.body.removeChild(ov);
        toast('✓ Dealvoorstel is gegenereerd','ok');
        dvToonDocument({bodyHtml:bodyHtml,bijlageHtml:bijlageHtml,t2:t2,cijfers:{p:p,closing:closing},kop:'Dealvoorstel gegenereerd',dossier:genDossier});
      }catch(e){
        // Vangnet: alleen terugzetten als de fout binnen het synchrone swapblok viel (zelfde dossier). Na een wachtstap
        // is de swap al hersteld; een fout daarna (time-out, foutantwoord) raakt S.data van een ander dossier nooit.
        if(_dvSwapActief&&_origDataDv2)S.data=_origDataDv2;
        if(!conceptDossierActueel(genDossier)){genAf();return;}
        errEl.textContent='Fout bij genereren: '+e.message;errEl.style.display='block';
        btn.disabled=false;btn.textContent='📊 Genereren';
      }
    };
  }

  // ===== INDICATIEVE BIEDING: parametermodal + generatie =====
  function dvEuro(n){return '€ '+Math.round(n||0).toLocaleString('nl-NL');}
  // Uitvoerscherm van de indicatieve bieding: na genereren én bij het openen van een opgeslagen concept.
  function bdToonDocument(o){
    var tekst=o.tekst, t2=o.t2||S.traject||{};
    // R-UX-0412-I: de aanroeper geeft het vastgelegde dossier altijd mee; zonder (of niet meer actief) niets tonen.
    var dossier=o.dossier;
    if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
    var conceptStaat={op:(typeof o.conceptOp==='number'?o.conceptOp:conceptOpVoor(S._bdConcept,dossier))};
    var kanOpslaan=!!(tekst&&tekst!=='Fout bij genereren');
    var out=document.getElementById('bg-doc-out');out.style.display='block';
    var titel='Indicatieve bieding — '+(t2.kantoor_naam||S.code);
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="font-size:11px;font-weight:600;color:#a0522d;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.75rem">'+esc(o.kop||'Indicatieve bieding')+'</div>'
      +'<textarea id="bd-doc-tekst" style="width:100%;height:320px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-family:Georgia,serif;font-size:12px;line-height:1.8;padding:1rem;outline:none;resize:vertical">'+esc(tekst)+'</textarea>'
      +akkoordHtml('bd-doc-akkoord')
      +interneGoedkeuringHtml('bd-goedkeuring-naam')
      +'<div style="display:flex;gap:8px;margin-top:.75rem">'
      +'<button id="bd-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print</button>'
      +(kanOpslaan?'<button id="bd-opslaan" class="btn-ghost" style="font-size:12px;padding:6px 14px" title="Bewaart de bieding in het dossier; er wordt niets verstuurd">&#128190; Opslaan als concept</button>':'')
      +'<button id="bd-email" class="btn" style="font-size:12px;padding:6px 14px;background:#a0522d">&#9993; Verstuur naar partijen</button>'
      +'<span id="bd-opslag-status" style="font-size:11px;color:var(--muted);align-self:center">'+(conceptStaat.op?'Concept opgeslagen op '+new Date(conceptStaat.op).toLocaleString('nl-NL')+'; nog niet verstuurd.':'')+'</span>'
      +'</div>'
      +'<div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid var(--border)">'
      +'<div style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:.6rem">Volgende stappen</div>'
      +'<div style="font-size:12px;color:var(--muted);margin-bottom:.6rem">Na het bod: start de due-diligence-fase en vraag de volledige DD-informatie op.</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
      +'<button id="bd-naar-dd" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128260; Zet traject op Due Diligence</button>'
      +'<button id="bd-infoverzoek" class="btn" style="font-size:12px;padding:6px 14px;background:var(--teal-dim)">&#128203; Informatieverzoek — volledige DD</button>'
      +'</div></div>'
      +eigenPdfHtml('bd-pdf')
      +'</div>';
    var docOutEl=document.getElementById('bg-doc-out');
    bgToonUitvoer(docOutEl);
    var bdAkkoordCtrl=wireAkkoord('bd-doc-akkoord', ['bd-email']);
    var bdGoedkeuringCtrl=wireInterneGoedkeuring('bd-goedkeuring-naam','bd-doc-akkoord',['bd-email']);
    var bdPdfStaat={base64:null,naam:null};
    wireEigenPdf('bd-pdf', bdPdfStaat, function(actief){
      document.getElementById('bd-print').disabled=actief;
      document.getElementById('bd-print').style.opacity=actief?'.4':'1';
      bdAkkoordCtrl.setOverride(actief);
      bdGoedkeuringCtrl.setPdfOverride(actief);
    });
    document.getElementById('bd-print').onclick=function(){printDoc(document.getElementById('bd-doc-tekst').value,titel,'bieding');};
    document.getElementById('bd-email').onclick=function(){
      var ebtn=this;
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      toonRelianceAkkoord('Indicatieve bieding','bieding',async function(){
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      ebtn.disabled=true;ebtn.textContent='Versturen...';
      secAuditLog('interne_goedkeuring',{document_type:'bieding',verzendkanaal:'email',goedgekeurd_door:bdGoedkeuringCtrl.getNaam()});
      var toList=[t2.contact_email,t2.begeleider_email,t2.koper_email].filter(Boolean);
      var payload={code:S.traject.id,bieding_tekst:document.getElementById('bd-doc-tekst').value,to:toList,goedgekeurd_door:bdGoedkeuringCtrl.getNaam()};
      if(bdPdfStaat.base64){payload.eigen_pdf_base64=bdPdfStaat.base64;payload.eigen_pdf_naam=bdPdfStaat.naam;payload.eigen_pdf_mime=bdPdfStaat.mime;}
      var er=await fetch(WORKER+'/mna/bieding/email',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify(payload)});
      var ed=await er.json();
      if(ed.ok){ebtn.textContent=mailVerzendLabel(ed)||'✓ Verstuurd';var st=document.getElementById('bd-opslag-status');if(st)st.textContent=mailVerzendLabel(ed)?('Niet alles verstuurd: '+mailVerzendLabel(ed)+'.'):'Verstuurd naar partijen.';}else{toast('Fout: '+(ed.error||'onbekend'),'err');ebtn.disabled=false;ebtn.textContent='✉ Verstuur naar partijen';}
      });
    };
    document.getElementById('bd-naar-dd').onclick=async function(){
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      var nbtn=this;nbtn.disabled=true;nbtn.textContent='Bezig...';
      var lr=await fetch(WORKER+'/mna/logboek/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nieuwe_fase:'due_diligence',auteur_naam:S.traject&&S.traject.begeleider_naam||'Begeleider'})}).then(function(r){return r.json();}).catch(function(){return{};});
      if(lr.ok){nbtn.textContent='✓ Fase: Due Diligence';if(S.traject)S.traject.traject_fase='due_diligence';toast('Traject staat nu op Due Diligence.','ok');}
      else{toast('Fout: '+(lr.error||'onbekend'),'err');nbtn.disabled=false;nbtn.textContent='🔄 Zet traject op Due Diligence';}
    };
    document.getElementById('bd-infoverzoek').onclick=function(){ openInformatieverzoek('2'); };
    // DV-AUTOVERZEND-1012 (foutpropagatie): ook de bieding kan los van verzending als concept worden bewaard.
    var bdOpslaanBtn=document.getElementById('bd-opslaan');
    if(bdOpslaanBtn)bdOpslaanBtn.onclick=async function(){
      if(!conceptDossierActueel(dossier)){conceptDossierGewijzigd();return;}
      var obtn=this; obtn.disabled=true; obtn.textContent='Opslaan...';
      var st=document.getElementById('bd-opslag-status'); var lbl='\uD83D\uDCBE Opslaan als concept';
      try{
        var r=await fetchMetTimeout(WORKER+'/mna/concept/bieding',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':dossier.sleutel},body:JSON.stringify({code:dossier.sleutel,inhoud:document.getElementById('bd-doc-tekst').value,basis_op:conceptStaat.op})},30000);
        var d=await r.json().catch(function(){return{};});
        if(r.ok&&d.ok){conceptStaat.op=d.opgeslagen_op;S._bdConcept={sleutel:dossier.sleutel,traject:dossier.traject,op:d.opgeslagen_op};if(st)st.textContent='Concept opgeslagen op '+new Date(d.opgeslagen_op).toLocaleString('nl-NL')+'; nog niet verstuurd.';toast('Concept opgeslagen. Er is niets verstuurd.','ok');obtn.textContent=lbl;}
        else if(r.status===409&&d.code==='VERSIE_CONFLICT'){conceptStaat.op=d.opgeslagen_op||0;toast(d.error||'Er is intussen een ander concept opgeslagen.','err');obtn.textContent='Toch opslaan (vervangt het andere concept)';}
        else{toast('Opslaan mislukt: '+(d.error||'onbekend'),'err');obtn.textContent=lbl;}
      }catch(e){toast('Opslaan mislukt: '+(e.message||'geen verbinding'),'err');obtn.textContent=lbl;}
      obtn.disabled=false;
    };
  }
  function toonBiedingModal(){
    var t2=S.traject||{};
    var d=dvGetDefaults();
    var multMid=((d.multipleBasis+d.multipleBovengrens)/2);
    var lbl='font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px';
    var inp='width:100%;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px';
    function veld(id,label,val,step,type){
      return '<div style="flex:1"><label for="'+id+'" style="'+lbl+'">'+label+'</label><input type="'+(type||'number')+'" id="'+id+'" value="'+val+'" '+(step?'step="'+step+'"':'')+' style="'+inp+'"></div>';
    }
    var geldigTot=new Date(Date.now()+30*24*3600*1000).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','bieding-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:560px;width:100%;max-height:92vh;overflow-y:auto';
    mo.innerHTML='<div id="bieding-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#128233; Indicatieve bieding</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1.25rem">Niet-bindend bod. Het bod (bandbreedte) wordt berekend uit EBITDA × multiple en exact zo in de brief overgenomen.</div>'
      +'<div id="bd-concept-melding"></div>'
      +(d.isMaatschap&&!d.maatschapGrondslagOnbekend?'<div style="font-size:12px;color:var(--teal-dim);background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:6px;padding:8px 12px;margin-bottom:1rem">Maatschap: het bedrag hieronder is de genormaliseerde winst mín een marktconform ondernemersloon voor de werkende maten ('+fmtGeld(d.ondernemersloonTotaal)+'). Geen VpB-effect.</div>':'')
      +(d.isMaatschap&&d.maatschapGrondslagOnbekend?'<div style="font-size:12px;color:var(--red);background:var(--red-bg);border:1px solid var(--red);border-radius:6px;padding:8px 12px;margin-bottom:1rem"><strong>&#9888;</strong> Maatschap zonder ingevuld ondernemersloon (veld eigenaar-/partnerbeloning) — het bedrag hieronder staat op 0. Vul dat veld in of corrigeer het bedrag handmatig vóór verzending.</div>':'')
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('bd-ebitda','Genormaliseerde EBITDA (€)',d.ebitdaBewezen)+'</div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('bd-mult-laag','Multiple laag',d.multipleBasis,0.1)+veld('bd-mult-hoog','Multiple hoog',d.multipleBovengrens,0.1)+'</div>'
      +'<div style="margin-bottom:1rem"><label for="bd-betaling" style="'+lbl+'">Betalingsstructuur</label><input type="text" id="bd-betaling" value="100% contant bij closing (cash-and-debt-free)" style="'+inp+'"></div>'
      +'<div style="display:flex;gap:10px;margin-bottom:1rem">'+veld('bd-excl','Exclusiviteit (weken)',6)+veld('bd-geldig','Geldig tot',geldigTot,null,'text')+'</div>'
      +'<div id="bd-err" style="display:none;color:#e05252;font-size:12px;margin-bottom:.75rem"></div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end">'
      +'<button id="bd-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'
      +'<button id="bd-ok" style="background:#a0522d;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">&#128233; Genereren</button>'
      +'</div>';
    ov.appendChild(mo);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('bd-ann').onclick=function(){document.body.removeChild(ov);};
    // DV-AUTOVERZEND-1012: een eerder opgeslagen (nog niet verstuurd) concept is hier terug te openen.
    (async function(){
      var dossier=conceptDossier();
      try{
        var r=await fetchMetTimeout(WORKER+'/mna/concept/bieding?code='+encodeURIComponent(dossier.sleutel),{headers:{'x-tussen-key':dossier.sleutel}},20000);
        var d=await r.json().catch(function(){return{};});
        if(!ov.parentNode||!conceptDossierActueel(dossier))return;
        var el=ov.querySelector('#bd-concept-melding');
        S._bdConcept={sleutel:dossier.sleutel,traject:dossier.traject,op:(d&&d.concept&&d.concept.opgeslagen_op)||0};
        if(!el||!d||!d.ok||!d.concept)return;
        el.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:12px;background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:6px;padding:8px 12px;margin-bottom:1rem" data-testid="bd-concept-melding">'
          +'<span>Er is een opgeslagen concept van '+esc(new Date(d.concept.opgeslagen_op).toLocaleString('nl-NL'))+'. Opslaan verstuurt niets.</span>'
          +'<button id="bd-concept-open" class="btn-ghost" style="font-size:12px;padding:5px 12px">Concept openen</button></div>';
        ov.querySelector('#bd-concept-open').onclick=function(){
          if(!conceptDossierActueel(dossier)){if(ov.parentNode)document.body.removeChild(ov);conceptDossierGewijzigd();return;}
          if(ov.parentNode)document.body.removeChild(ov);
          bdToonDocument({tekst:String(d.concept.inhoud||''),t2:S.traject||{},kop:'Indicatieve bieding — opgeslagen concept',conceptOp:d.concept.opgeslagen_op,dossier:dossier});
        };
      }catch(e){}
    })();

    document.getElementById('bd-ok').onclick=async function(){
      var genDossier=conceptDossier(); // R-UX-0412-I: dossier vastgelegd bij de start van de generatie
      var btn=this;btn.disabled=true;btn.textContent='Genereren... (15-30 sec)';
      var errEl=document.getElementById('bd-err');errEl.style.display='none';
      var ebitda=parseFloat(document.getElementById('bd-ebitda').value)||0;
      var multLaag=parseFloat(document.getElementById('bd-mult-laag').value)||0;
      var multHoog=parseFloat(document.getElementById('bd-mult-hoog').value)||0;
      var betaling=document.getElementById('bd-betaling').value.trim()||'100% contant bij closing';
      var exclWeken=parseInt(document.getElementById('bd-excl').value)||6;
      var geldigTotV=document.getElementById('bd-geldig').value.trim()||geldigTot;
      if(!ebitda||!multLaag){errEl.textContent='Vul EBITDA en minimaal de lage multiple in.';errEl.style.display='block';btn.disabled=false;btn.textContent='📩 Genereren';return;}
      // ChatGPT-review A3: een INGEVULDE hoge multiple onder de lage is een invoerfout (melden), niet
      // stilzwijgend normaliseren. Een LEGE hoge multiple = bewust één multiple (blijft toegestaan).
      if(multHoog&&multHoog<multLaag){errEl.textContent='De hoge multiple ligt onder de lage. Corrigeer dat, of laat het hoge veld leeg voor één multiple.';errEl.style.display='block';btn.disabled=false;btn.textContent='📩 Genereren';return;}
      if(!multHoog)multHoog=multLaag;
      try{
        // P1-IP-4 (27 sep 2026): idem bem/excl/nda/loi/dealvoorstel hierboven — de instructietekst en
        // de AI-aanroep staan nu server-side (worker/10-mna-communicatie.js, /mna/document/bieding/
        // genereer); deze modal stuurt alleen de zelf getypte biedingsparameters als data mee.
        var resp=await fetchMetTimeout(WORKER+'/mna/document/bieding/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':genDossier.sleutel},body:JSON.stringify({code:genDossier.sleutel,ebitda:ebitda,multLaag:multLaag,multHoog:multHoog,betaling:betaling,exclWeken:exclWeken,geldigTot:geldigTotV})},300000);
        var rd=await resp.json().catch(function(){return{};});
        if(!conceptDossierActueel(genDossier)){ if(ov.parentNode)document.body.removeChild(ov); conceptDossierGewijzigd(); return; }
        var tekst=(rd&&rd.ok&&rd.tekst)?rd.tekst:'Fout bij genereren';
        // Foutpropagatie-check 12 sep 2026: deze flow toonde bij een mislukte generatie alleen de
        // letterlijke tekst "Fout bij genereren" in het tekstvak, zonder de toast/foutmelding die de
        // overige documentgeneratoren (bgDoc/bgDocSpa) wél tonen — hersteld naar hetzelfde patroon.
        if(tekst&&tekst!=='Fout bij genereren')toast('✓ Indicatieve bieding is gegenereerd','ok');
        else toast('Genereren van de indicatieve bieding is mislukt: '+(rd.error||'onbekende fout'),'err');
        document.body.removeChild(ov);
        bdToonDocument({tekst:tekst,t2:t2,kop:'Indicatieve bieding gegenereerd',dossier:genDossier});
      }catch(e){
        errEl.textContent='Fout bij genereren: '+e.message;errEl.style.display='block';
        btn.disabled=false;btn.textContent='📩 Genereren';
      }
    };
  }

  // ===== EIGEN DOCUMENT VERSTUREN: los van de contracten-module, puur bestand delen =====
  function toonEigenDocumentModal(){
    var t2=S.traject||{};
    var ontvangers=[];
    if(t2.contact_email)ontvangers.push({label:'Verkoper ('+esc(t2.contact_email)+')',email:t2.contact_email,checked:false}); // extern standaard uit (18-12-2026)
    if(t2.koper_email)ontvangers.push({label:'Koper ('+esc(t2.koper_email)+')',email:t2.koper_email,checked:false});
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','eigendoc-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:480px;width:100%;max-height:92vh;overflow-y:auto';
    mo.innerHTML='<div id="eigendoc-modal-titel" style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#128206; Eigen document versturen</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1.25rem">Upload een bestaand PDF- of Word-bestand en verstuur het rechtstreeks — geen AI, geen sjabloon.</div>'
      +'<div style="margin-bottom:1rem"><label for="ed-file" style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px">Bestand</label>'
      +'<input type="file" id="ed-file" accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword" style="font-size:13px;width:100%"></div>'
      +'<div style="margin-bottom:1rem"><label style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:6px">Versturen naar</label>'
      +ontvangers.map(function(o,i){return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;margin-bottom:4px;cursor:pointer"><input type="checkbox" class="ed-ontvanger" value="'+esc(o.email)+'" '+(o.checked?'checked':'')+'> '+o.label+'</label>';}).join('')
      +(ontvangers.length?'':'<div style="font-size:12px;color:#e05252">Geen e-mailadressen bekend voor dit traject.</div>')
      +'</div>'
      +'<div style="margin-bottom:1rem"><label for="ed-bericht" style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px">Bericht (optioneel)</label>'
      +'<textarea id="ed-bericht" rows="3" style="width:100%;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;resize:vertical" placeholder="Korte toelichting bij het document..."></textarea></div>'
      +'<div id="ed-err" style="display:none;color:#e05252;font-size:12px;margin-bottom:.75rem"></div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end">'
      +'<button id="ed-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'
      +'<button id="ed-ok" style="background:#1a7a5e;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">&#9993; Versturen</button>'
      +'</div>';
    ov.appendChild(mo);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('ed-ann').onclick=function(){document.body.removeChild(ov);};

    document.getElementById('ed-ok').onclick=async function(){
      var btn=this;var errEl=document.getElementById('ed-err');errEl.style.display='none';
      var fileInput=document.getElementById('ed-file');
      var f=fileInput.files[0];
      if(!f){errEl.textContent='Kies eerst een bestand.';errEl.style.display='block';return;}
      if(!eigenDocTypeOk(f)){errEl.textContent='Alleen PDF- of Word-bestanden (.pdf, .docx, .doc) zijn toegestaan.';errEl.style.display='block';return;}
      if(f.size>8000000){errEl.textContent='Bestand te groot (max 8 MB).';errEl.style.display='block';return;}
      var toList=Array.prototype.slice.call(document.querySelectorAll('.ed-ontvanger:checked')).map(function(c){return c.value;});
      if(!toList.length){errEl.textContent='Kies minstens één ontvanger.';errEl.style.display='block';return;}
      btn.disabled=true;btn.textContent='Versturen...';
      try{
        var dataUrl=await new Promise(function(resolve,reject){
          var reader=new FileReader();
          reader.onload=function(e){resolve(String(e.target.result));};
          reader.onerror=reject;
          reader.readAsDataURL(f);
        });
        var base64=dataUrl.split(',')[1]||'';
        var mime=f.type||(f.name.toLowerCase().endsWith('.docx')?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':f.name.toLowerCase().endsWith('.doc')?'application/msword':'application/pdf');
        var r=await fetch(WORKER+'/mna/document/eigen/versturen',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({
          code:S.code, bestand_base64:base64, bestand_naam:f.name, bestand_mime:mime, to:toList, bericht:document.getElementById('ed-bericht').value.trim()
        })});
        var d=await r.json();
        if(!d.ok){errEl.textContent=d.error||'Versturen mislukt.';errEl.style.display='block';btn.disabled=false;btn.textContent='✉ Versturen';return;}
        document.body.removeChild(ov);
        toast(mailVerzendLabel(d)?('Document: '+mailVerzendLabel(d)+'.'):'Document verstuurd.','ok');
      }catch(e){errEl.textContent='Verbindingsfout — probeer opnieuw.';errEl.style.display='block';btn.disabled=false;btn.textContent='✉ Versturen';}
    };
  }

  // ===== KOOPOVEREENKOMST (SPA): AI-concept, zelfde behandeling als NDA/LoI/BEM/Excl =====
  // Marcel, 11 sep 2026, na het eerder afgeschermde "alleen een aandachtspuntenlijst": "Ja, altijd —
  // zelfde behandeling als NDA/LoI/BEM", met de aanvulling "het platform moet zo min mogelijk
  // beperken, maar alles moet wel vastgelegd worden... als een adviseur alle AI-voorstellen wil
  // gebruiken dan mag dat, maar dan moet vastgelegd worden dat dit zijn eigen keuze was." Bewust
  // GEEN eigen bgDoc()-branch: de SPA gaat — anders dan nda/loi/bem/excl — NOOIT via het platform
  // naar de tegenpartij (ROLGEBONDEN_DOCTYPES: spa is en blijft tussenpersoon-only, worker/10), dus
  // geen Verstuur/Signhost-knoppen; een aparte functie voorkomt dat bgDoc() zelf risicovoller wordt
  // voor de wél-verzonden documenttypes. De tekst is en blijft bewerkbaar in het tekstvak — een
  // adviseur die liever eigen tekst (van zijn jurist, of een vast kantoorsjabloon) gebruikt, plakt
  // die er gewoon overheen vóór "Vastleggen".
  async function bgDocSpa(){
    function resterendePlaceholders(txt){
      var set={}; var out=[]; var re=/\[[^\]\n]{1,60}\]|\{\{[^}\n]{1,60}\}\}/g; var m;
      while((m=re.exec(String(txt||'')))){ var v=m[0]; if(!set[v]){ set[v]=1; out.push(v); } }
      return out;
    }
    var t2=S.traject||{};
    var out=document.getElementById('bg-doc-out'); out.style.display='block';
    bgToonUitvoer(out);
    toast('⚙️ Bezig met genereren: Koopovereenkomst (SPA)...','info',4000);
    out.innerHTML='<div style="color:var(--muted);font-size:13px;padding:1rem;background:var(--card);border-radius:var(--r2)">Genereren... (15-30 sec)</div>';
    // Architectuurfix 12 sep 2026 (OPEN-BEVINDINGEN P3-45): template ophalen, dealvoorstelcijfers
    // opzoeken en de prompt zelf opbouwen gebeurt niet meer hier — dat is nu allemaal verplaatst naar
    // de dedicated, code-geauthenticeerde backend-route POST /mna/spa/genereer (analoog aan
    // /mna/risicoraamwerk/genereer en /mna/waardering/genereer), i.p.v. de generieke /ai-proxy.
    // Zelfde clausule-integriteitsregels, nu server-side — geen inhoudelijke wijziging beoogd.
    var spaR=await fetchMetTimeout(WORKER+'/mna/spa/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S._bgKey})},300000).then(function(r){return r.json();}).catch(function(){return{error:'Genereren duurde te lang of de verbinding viel weg. Probeer het opnieuw.'};});
    if(!spaR.tekst){
      out.innerHTML='<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r2);padding:1rem;font-size:13px;color:var(--red)"><strong>&#9888; Genereren mislukt.</strong> '+esc(spaR.error||'Onbekende fout')+'</div>';
      toast('Genereren van de SPA is mislukt','err');
      return;
    }
    var tekst=spaR.tekst;
    var dvCijfers=spaR.dealvoorstel_gevonden?true:null;
    var bgPh=resterendePlaceholders(tekst);
    // Bevinding 12 sep 2026 ("Error melding koopovereenkomst: 2 maal"): de backend eist voor
    // doc_type 'spa' expliciet de tussenpersoon-rol (rolVanCode), maar S.traject.id levert altijd
    // 'verkoper' op — elke SPA-opslag kreeg dus een 403. S._bgKey is de echte tussen_code.
    var coR=await fetch(WORKER+'/mna/document/concept-opslaan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S._bgKey,doc_type:'spa',tekst:tekst})}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
    var coOpgeslagen=!!(coR&&coR.ok);
    toast('✓ Koopovereenkomst (SPA)-concept is gegenereerd','ok');
    var titel='Koopovereenkomst (SPA) — concept — '+(t2.kantoor_naam||S.code);
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="font-size:11px;font-weight:600;color:#5a5470;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.75rem">Koopovereenkomst (SPA) — concept</div>'
      +'<div style="font-size:12px;color:var(--gold-dark);background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:.5rem .75rem;margin-bottom:.75rem;line-height:1.5">&#9888; Dit is een <strong>AI-gegenereerd concept, geen getoetste overeenkomst</strong>. Dit is het meest complexe en risicovolle document in het hele traject (garanties, aansprakelijkheid, opschortende voorwaarden). Laat de tekst — met name Artikel 7 t/m 10 — altijd door uw eigen jurist beoordelen en definitief vaststellen vóór ondertekening.</div>'
      +(coOpgeslagen?'<div style="font-size:11px;margin-bottom:.75rem;color:var(--teal)">&#10003; Vastgelegd als versie — terug te vinden zonder opnieuw te genereren.</div>'
        :'<div style="font-size:11px;margin-bottom:.75rem;color:var(--red)">&#9888; Vastleggen is mislukt — deze versie gaat verloren als u wegnavigeert. Probeer opnieuw te genereren.</div>')
      +(dvCijfers?'<div style="font-size:11px;margin-bottom:.75rem;color:var(--teal)">&#10003; Koopsom automatisch overgenomen uit het laatst verstuurde dealvoorstel — controleer vóór gebruik.</div>':'<div style="font-size:11px;margin-bottom:.75rem;color:var(--muted)">&#8505; Geen eerder dealvoorstel gevonden — vul de koopprijs in Artikel 3 zelf in.</div>')
      +(bgPh.length?('<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.6rem .8rem;margin-bottom:.75rem;font-size:12px;color:var(--gold)"><strong>&#9888; '+bgPh.length+' nog in te vullen plek'+(bgPh.length===1?'':'ken')+'</strong>, waaronder de juridisch te bepalen drempels/plafonds/termijnen in Artikel 10: '+bgPh.slice(0,10).map(esc).join(', ')+(bgPh.length>10?' &hellip;':'')+'.</div>'):'')
      +'<textarea id="bg-doc-tekst" style="width:100%;height:340px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-family:Georgia,serif;font-size:12px;line-height:1.8;padding:1rem;outline:none;resize:vertical">'+esc(tekst)+'</textarea>'
      +'<div style="font-size:11px;color:var(--muted);margin-top:.4rem">Liever uw eigen tekst (van uw jurist, of een vast kantoorsjabloon) gebruiken? Plak die gewoon over de tekst hierboven vóór u op "Vastleggen" klikt — of gebruik <strong>"Eigen document versturen"</strong> onderaan de Documenten-flow om een los PDF/Word-bestand te delen.</div>'
      +'<div style="margin-top:.4rem;padding:.5rem .7rem;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);font-size:11px;color:var(--muted);font-style:italic;line-height:1.6">'+esc(RELIANCE_VOETTEKST)+'<div style="font-style:normal;margin-top:2px;color:var(--muted);opacity:.8">Bij printen/bekijken vraagt het platform u dit eerst te bevestigen — dat wordt vastgelegd, niet in het document zelf, zodat u ook een schone versie kunt printen.</div></div>'
      +akkoordHtml('spa-doc-akkoord')
      +interneGoedkeuringHtml('spa-goedkeuring-naam')
      +'<div style="font-size:10.5px;color:var(--muted);margin-top:.3rem">Wordt vastgelegd in het logboek — dit is uw eigen, verantwoordelijke keuze om deze tekst (AI-concept of uw eigen versie) te gebruiken, niet een beoordeling door {{BEGELEIDER}} of het platform.</div>'.replace('{{BEGELEIDER}}',esc(BRAND.kort||BRAND.bedrijf||''))
      +'<div style="display:flex;gap:8px;margin-top:.75rem">'
      +'<button id="spa-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print / PDF</button>'
      +'<button id="spa-vastleggen" class="btn" style="font-size:12px;padding:6px 14px;background:#5a5470">&#128274; Vastleggen — ik gebruik deze tekst</button>'
      +'</div>'
      +'<div id="spa-vastleggen-out" style="margin-top:.6rem"></div>'
      +'</div>';
    document.getElementById('spa-print').onclick=function(){printDoc(document.getElementById('bg-doc-tekst').value,titel,'spa');};
    var spaGoedkeuringCtrl=wireInterneGoedkeuring('spa-goedkeuring-naam','spa-doc-akkoord',['spa-vastleggen']);
    document.getElementById('spa-vastleggen').onclick=async function(){
      var btn=this; btn.disabled=true; btn.textContent='Bezig...';
      var huidigeTekst=document.getElementById('bg-doc-tekst').value;
      var naam=spaGoedkeuringCtrl.getNaam();
      // Vastlegging van "dit is mijn eigen keuze" (Marcel, 11 sep 2026) gaat via secAuditLog naar het
      // bestaande auditlog-endpoint (mna_audit) — zelfde mechanisme als bij LoI/bieding hierboven,
      // geen aparte kolom nodig op mna_doc_versies.
      secAuditLog('interne_goedkeuring',{document_type:'spa',verzendkanaal:'eigen_gebruik',goedgekeurd_door:naam});
      var r=await fetch(WORKER+'/mna/document/concept-opslaan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S._bgKey,doc_type:'spa',tekst:huidigeTekst})}).then(function(x){return x.json();}).catch(function(){return{ok:false};});
      document.getElementById('spa-vastleggen-out').innerHTML=(r&&r.ok)
        ?'<div style="background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:.6rem .8rem;font-size:12px;color:var(--teal-dim)">&#10003; Vastgelegd — '+esc(naam)+' heeft deze versie in gebruik genomen, '+new Date().toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+'.</div>'
        :'<div style="color:var(--red);font-size:12px">Vastleggen mislukt — probeer opnieuw.</div>';
      btn.disabled=false; btn.textContent='🔒 Vastleggen — ik gebruik deze tekst';
    };
  }

  // ===== CLOSING-CHECKLIST: was tot 19 aug 2026 platte, niet-aanvinkbare tekst (BF_TEMPLATES.closing)
  // — Marcel: "closing checklist is nog steeds bagger". Nu een echte checklist: items komen uit
  // DEFAULT_CLOSING_CHECKLIST (backend), aangevinkt-status per item wordt per traject bewaard
  // (mna_closing_checklist_status) zodat voortgang blijft staan tussen sessies. Nog steeds geen
  // juridisch/fiscaal advies en niet automatisch aangepast aan de transactiestructuur — dat blijft
  // een procesmatige controlelijst, geen gegenereerd document.
  // ===== CONSISTENTIE TUSSEN DOCUMENTEN (backlog-item 8) — vergelijkt vaste documentparen binnen
  // het dossier en meldt waar ze elkaar tegenspreken. Waarschuwt alleen; blokkeert niets. Nooit
  // een oordeel over welke waarde juist is (backend werkregel 8). =====
  var CONS_STATUS = { consistent:{ico:'&#10003;',kl:'var(--teal)',lbl:'consistent'}, afwijking:{ico:'&#9888;',kl:'var(--gold-dark)',lbl:'afwijking'}, onvoldoende_data:{ico:'&#8212;',kl:'var(--muted)',lbl:'onvoldoende data'} };
  function bgConsKey(){ return S._bgKey || S.code; }
  async function bgLaadConsistentie(){
    var box=document.getElementById('bg-consistentie'); if(!box)return;
    try{
      var r=await fetch(WORKER+'/mna/consistentie/'+encodeURIComponent(S.code),{headers:{'x-tussen-key':bgConsKey()}});
      var d=await r.json();
      if(!r.ok||!d.ok){ box.innerHTML=''; return; }
      bgRenderConsistentie(d);
    }catch(e){ box.innerHTML=''; }
  }
  function bgRenderConsistentie(d){
    var box=document.getElementById('bg-consistentie'); if(!box)return;
    var res=d.resultaten||[];
    var gedaan=!!d.laatste_check;
    var tel={consistent:0,afwijking:0,onvoldoende_data:0};
    res.forEach(function(x){ if(x.status && tel[x.status]!==undefined) tel[x.status]++; });
    var openAfw=res.filter(function(x){return x.status==='afwijking' && !x.afgevinkt_op;}).length;
    var h='<div class="panel" style="padding:0;border:1px solid '+(openAfw?'var(--gold)':'var(--border)')+'">'
      +'<div id="cons-hdr" style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;padding:.75rem 1rem">'
      +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">'
      +'<span style="font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">&#128269; Consistentie tussen documenten</span>'
      +(gedaan?'<span style="font-size:11px;color:var(--muted)">'+tel.consistent+' consistent &middot; '+tel.afwijking+' afwijking &middot; '+tel.onvoldoende_data+' onvoldoende data</span>':'<span style="font-size:11px;color:var(--muted)">nog niet uitgevoerd</span>')
      +(openAfw?'<span style="background:var(--gold);color:#1c1400;font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px">'+openAfw+' open</span>':'')
      +'</div><span id="cons-chevron" style="font-size:12px;color:var(--muted)">'+(openAfw?'&#9650;':'&#9660;')+'</span>'
      +'</div>'
      +'<div id="cons-body" style="display:'+(openAfw?'block':'none')+';padding:0 1rem 1rem">';
    if(d.gewijzigd_sinds_check) h+='<div style="font-size:11px;color:var(--gold-dark);margin-bottom:.5rem">Er zijn documenten bijgekomen sinds de laatste controle.</div>';
    h+='<div style="margin-bottom:.75rem"><button class="btn btn-sm" id="cons-run">'+(gedaan?'Opnieuw controleren':'Documenten controleren')+'</button>'
      +(gedaan?'<span style="font-size:11px;color:var(--muted);margin-left:8px">laatste: '+new Date(d.laatste_check).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+'</span>':'')
      +'</div>';
    if(!gedaan){
      h+='<div style="font-size:12px;color:var(--muted);line-height:1.6">Vergelijkt 7 vaste documentparen (omzet jaarrekening vs. verkoopmemorandum, werknemerslijst vs. loonadministratie, aandeelhoudersregister vs. UBO, fiscale eenheid vs. organogram, rekening-courant vs. koopprijsmechanisme, pensioen/bonus vs. SPA-garanties, EBITDA-normalisaties vs. grootboek). Toont per paar of ze overeenkomen, met de bronpassage erbij. Het systeem beoordeelt niet welke waarde juist is.</div>';
    } else {
      res.forEach(function(x){
        var st=CONS_STATUS[x.status]||CONS_STATUS.onvoldoende_data;
        var afgevinkt=!!x.afgevinkt_op;
        h+='<div style="border-top:1px solid var(--border);padding:.6rem 0">'
          +'<div style="display:flex;align-items:flex-start;gap:8px">'
          +'<span style="color:'+st.kl+';font-weight:700;flex-shrink:0">'+st.ico+'</span>'
          +'<div style="flex:1;min-width:0">'
          +'<div style="font-size:12px;font-weight:600;color:var(--head)'+(afgevinkt?';opacity:.6':'')+'">'+esc(x.naam||x.check_sleutel)+'</div>';
        if(x.status==='afwijking'){
          h+='<div style="font-size:11px;color:var(--sub);margin-top:3px">'
            +esc(x.doc_a||'?')+(x.doc_a_pagina?(' (p. '+esc(x.doc_a_pagina)+')'):'')+': <strong>'+esc(x.waarde_a||'—')+'</strong><br>'
            +esc(x.doc_b||'?')+(x.doc_b_pagina?(' (p. '+esc(x.doc_b_pagina)+')'):'')+': <strong>'+esc(x.waarde_b||'—')+'</strong></div>';
          if(x.citaat_a||x.citaat_b) h+='<div style="font-size:10px;color:var(--muted);font-style:italic;margin-top:2px">'+esc(x.citaat_a||'')+(x.citaat_a&&x.citaat_b?'  |  ':'')+esc(x.citaat_b||'')+'</div>';
          if(x.toelichting) h+='<div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(x.toelichting)+'</div>';
          if(afgevinkt){
            h+='<div style="font-size:11px;color:var(--teal);margin-top:4px">&#10003; Verklaarbaar &mdash; '+esc(x.afgevinkt_door||'')+(x.afgevinkt_notitie?(': '+esc(x.afgevinkt_notitie)):'')+' <a href="#" class="cons-terug" data-k="'+esc(x.check_sleutel)+'" style="color:var(--muted)">(terugzetten)</a></div>';
          } else {
            h+='<div style="margin-top:5px"><button class="btn-outline btn-sm cons-afvink" data-k="'+esc(x.check_sleutel)+'" style="font-size:10px;padding:2px 8px">Verklaarbaar &mdash; notitie</button></div>';
          }
        } else if(x.status==='onvoldoende_data'){
          h+='<div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(x.toelichting||'Onvoldoende gegevens om te vergelijken.')+'</div>';
        } else {
          h+='<div style="font-size:11px;color:var(--muted);margin-top:2px">'+esc(x.toelichting||(x.waarde_a?('Beide: '+x.waarde_a):'Komt overeen.'))+'</div>';
        }
        h+='</div></div></div>';
      });
    }
    h+='</div></div>';
    box.innerHTML=h;
    var hdr=document.getElementById('cons-hdr');
    if(hdr)hdr.addEventListener('click',function(){ var b=document.getElementById('cons-body'),c=document.getElementById('cons-chevron'); var open=b.style.display!=='none'; b.style.display=open?'none':'block'; if(c)c.innerHTML=open?'&#9660;':'&#9650;'; });
    var run=document.getElementById('cons-run');
    if(run)run.addEventListener('click',bgCheckConsistentie);
    box.querySelectorAll('.cons-afvink').forEach(function(btn){ btn.addEventListener('click',function(){
      var n=prompt('Waarom is dit verschil verklaarbaar? (notitie)'); if(n===null)return;
      bgAfvinkConsistentie(btn.getAttribute('data-k'),n,false);
    });});
    box.querySelectorAll('.cons-terug').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); bgAfvinkConsistentie(a.getAttribute('data-k'),'',true); });});
  }
  async function bgCheckConsistentie(){
    var run=document.getElementById('cons-run'); if(run){run.disabled=true;run.textContent='Bezig met controleren…';}
    try{
      var r=await fetch(WORKER+'/mna/consistentie/check/'+encodeURIComponent(S.code),{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':bgConsKey()}});
      var d=await r.json();
      if(!r.ok||!d.ok){ toast((d&&d.error)||'De controle is niet gelukt.','err'); if(run){run.disabled=false;run.textContent='Documenten controleren';} return; }
      toast('Consistentiecontrole klaar.','ok');
      bgLaadConsistentie();
    }catch(e){ toast('Verbindingsfout bij de controle.','err'); if(run){run.disabled=false;run.textContent='Documenten controleren';} }
  }
  async function bgAfvinkConsistentie(sleutel,notitie,terug){
    try{
      var r=await fetch(WORKER+'/mna/consistentie/afvink/'+encodeURIComponent(S.code),{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':bgConsKey()},body:JSON.stringify({check_sleutel:sleutel,notitie:notitie||'',terugzetten:!!terug})});
      var d=await r.json();
      if(r.ok&&d.ok){ bgLaadConsistentie(); } else { toast('Kon niet opslaan.','err'); }
    }catch(e){ toast('Verbindingsfout.','err'); }
  }

  // ═══ Transaction OS — MoU-composer ═════════════════════════════════════════
  // Regie, geen autoriteit. Het platform verbindt transactiedata, professionele beoordeling en
  // documenttekst; het claimt nooit dat de tekst juridisch/fiscaal juist is. Alle beslissingen
  // (gate, versiebeheer, invalidatie, manifest) staan in de worker (worker/31-tos.js) — dit is UI.
  // Herkomst van een veldwaarde — als leesbaar pil-label (geen los bolletje). [tekst, tekstkleur, achtergrond]
  var MOU_PROV={
    USER_FACT:['ingevoerd','#3a6ea5','#e9f0f7'], SOURCE_FACT:['uit document','#3a6ea5','#e9f0f7'],
    CALCULATION:['berekend','#1a7a5e','#e5f3ee'], AI_INFERENCE:['AI-concept','#8a5a00','#faf1df'],
    ASSUMPTION:['aanname','#8a6d00','#f9f2df'], SPECIALIST_ASSESSMENT:['afgetekend','#1a7a5e','#e5f3ee'],
    PLATFORM:['vaste tekst','#5a5470','#efedf3'], UNVERIFIED:['te checken','#a03030','#f8e9e9'],
    '':['leeg','#8a8880','#f0efec']};
  function mouProvPil(pt){ var p=MOU_PROV[pt||'']||MOU_PROV['']; return '<span style="display:inline-block;font-size:9px;font-weight:600;padding:1px 5px;border-radius:8px;color:'+p[1]+';background:'+p[2]+'">'+p[0]+'</span>'; }
  var MOU_PROV_LEGENDA='<div style="font-size:10.5px;color:var(--muted);line-height:1.7;margin-bottom:.6rem">Herkomst per veld: '
    +'<strong>ingevoerd</strong> = door u of de verkoper &middot; <strong>uit document</strong> = uit een geüpload stuk &middot; '
    +'<strong>berekend</strong> = uit de rekenkern &middot; <strong>aanname</strong> = voorlopige standaard, controleer &middot; '
    +'<strong>AI-concept</strong> = door AI voorgesteld, nog te controleren &middot; <strong>afgetekend</strong> = door een specialist beoordeeld &middot; '
    +'<strong>vaste tekst</strong> = door het platform beheerd.</div>';
  var MOU_REV={REQUIRED:['Beoordeling vereist','var(--muted)'],REQUESTED:['Beoordeling gevraagd','var(--gold)'],
    IN_REVIEW:['In beoordeling','var(--gold)'],CHANGES_REQUESTED:['Wijzigingen gevraagd','var(--gold-dark)'],
    APPROVED:['&#10003; Afgetekend','var(--teal)'],SUPERSEDED:['Vervallen na wijziging','var(--red)'],REVOKED:['Ingetrokken','var(--red)'],
    NONE:['',''] };
  var _mouDocId=null;
  var _mouProfile='MOU';
  // Generatieteller tegen races tussen snel na elkaar geopende NDA/LoI/MOU-composers (bevinding
  // 12 sep 2026: NDA toonde bij printen de inhoud van een andere composer omdat _mouProfile/_mouDocId
  // synchroon bij de tweede klik werden overschreven terwijl de eerste async-keten nog liep en zijn
  // eigen — inmiddels verouderde — inhoud alsnog naar het scherm schreef). Elke bgMouComposer-aanroep
  // trekt een eigen generatienummer; ná elke await wordt gecontroleerd of er intussen een nieuwere
  // aanroep is gestart — zo niet, dan stopt deze verouderde keten stil vóórdat hij nog iets toont of
  // de gedeelde _mouProfile/_mouDocId overschrijft. De gedeelde variabelen worden pas bijgewerkt op
  // het exacte moment dat de bijbehorende inhoud ook echt op het scherm komt (bgMouRender, vlak vóór
  // out.innerHTML), zodat ze altijd overeenkomen met wat zichtbaar is — ook voor bgMouWire()'s
  // knop-handlers (print, versturen, aftekenen, e.d.), die deze gedeelde staat op klikmoment lezen.
  var _mouGen=0;
  // Onopgeslagen composerinvoer (productpunt 19, 11 okt 2026). Bevinding in Chromium: een geslaagde
  // blur-PATCH van veld A riep bgMouRender() aan, dat de hele composer via out.innerHTML opnieuw
  // opbouwde — een ander, nog niet opgeslagen veld en de vrije tekst (die alleen via "Tekst opslaan"
  // wordt bewaard) verdwenen daarmee stil, en een mislukte opslag zette het veld stil terug. Nu houdt
  // elke invoer een concept bij in het geheugen van déze composer (geen tweede opslag: geen
  // localStorage, geen backend), per traject + document en per onderdeel/veld. bgMouRender() zet
  // concepten na het hertekenen terug in precies hetzelfde veld van hetzelfde document. Elke invoer
  // krijgt een volgnummer: een (oudere) opslag die slaagt wist het concept alleen als er sindsdien
  // niets nieuws is getypt; een mislukte opslag laat de invoer staan met een zichtbare fout. Een
  // bevroren document krijgt nooit concepten terug (de velden zijn dan ook disabled).
  var _mouConcepten={};
  var _mouConceptSeq=0;
  var _mouHertekent=false;
  var _mouDocDoel=null; // document dat de laatst gestarte bgMouRender() gaat tonen (zie bgMouConceptOpslaan)
  // Productpunt 14: id/type/status/versie van het getoonde document (samen met _mouDocId gecommit) en
  // een volgnummer per definitieve printaanvraag, zodat een laat antwoord nooit het verkeerde document print.
  var _mouPrintMeta=null;
  var _mouPrintSeq=0;
  var MOU_DEFINITIEVE_STATUS={exported:true,verstuurd:true,goedgekeurd:true};
  function bgMouConceptDocSleutel(code,docId){ return JSON.stringify([String(code||''),String(docId||'')]); }
  function bgMouConceptDoc(code,docId,maak){
    var dk=bgMouConceptDocSleutel(code,docId);
    if(maak&&!_mouConcepten[dk])_mouConcepten[dk]={};
    return _mouConcepten[dk]||null;
  }
  function bgMouVeldSleutel(el){
    return JSON.stringify([el.classList.contains('mou-text')?'tekst':'veld',el.getAttribute('data-iid')||'',el.getAttribute('data-k')||'']);
  }
  function bgMouMarkeer(el,c){
    el.style.borderColor=c?(c.fout?'var(--red)':'var(--gold)'):'var(--border2)';
    el.title=c?(c.fout?'Niet opgeslagen: '+c.fout:'Nog niet opgeslagen'):'';
    if(c&&c.fout)el.setAttribute('aria-invalid','true'); else el.removeAttribute('aria-invalid');
  }
  // Bij elke invoer: concept bijwerken, of wissen zodra de waarde weer gelijk is aan de opgeslagen waarde.
  function bgMouConceptInvoer(el){
    var docC=bgMouConceptDoc(S.code,_mouDocId,true), k=bgMouVeldSleutel(el);
    if(el.value===el.getAttribute('data-orig'))delete docC[k];
    else docC[k]={waarde:el.value,seq:++_mouConceptSeq,fout:null};
    bgMouMarkeer(el,docC[k]||null);
  }
  function bgMouVeldZoek(out,k){
    var gevonden=null;
    out.querySelectorAll('.mou-dv,.mou-text').forEach(function(el){ if(!gevonden&&bgMouVeldSleutel(el)===k)gevonden=el; });
    return gevonden;
  }
  // Gedeelde opslag voor veld (blur) en vrije tekst (knop) via de bestaande PATCH. Traject, document,
  // veld en volgnummer worden vóór de await vastgelegd; hertekenen alleen als hetzelfde document nog
  // zichtbaar is (anders zou een late reactie een inmiddels gekozen ander document opnieuw laden).
  async function bgMouConceptOpslaan(el,body,okTekst){
    var code=S.code, docId=_mouDocId, k=bgMouVeldSleutel(el);
    var docC0=bgMouConceptDoc(code,docId,false), c0=docC0&&docC0[k];
    if(!c0||c0.waarde!==el.value){ bgMouConceptInvoer(el); docC0=bgMouConceptDoc(code,docId,false); c0=docC0&&docC0[k]; }
    var seq=c0?c0.seq:0;
    var r=await bgMouApi('PATCH','/component/'+encodeURIComponent(el.getAttribute('data-iid')),body);
    var docC=bgMouConceptDoc(code,docId,false), c=docC&&docC[k];
    // Productpunt 19 (12 okt 2026): alleen hertekenen als deze composer dit document nog toont én er geen
    // wissel naar een ander document loopt. Na Sluiten (mou-close leegt de DOM), na vervanging door een
    // andere composer/uitvoer of tijdens een lopende documentwissel zou bgMouRender() de gesloten weergave
    // stil vullen of — via een nieuwe _mouGen — de door de gebruiker gekozen andere weergave afbreken.
    // Concepten blijven in _mouConcepten en komen terug bij expliciet heropenen van dit document.
    var zelfde=S.code===code&&_mouDocId===docId&&_mouDocDoel===docId&&!!document.getElementById('mou-close');
    if(r.ok&&r.json.ok){
      if(c&&c.seq===seq)delete docC[k];
      toast(okTekst(r.json),r.json.divergentie?'info':'ok');
      if(zelfde)bgMouRender();
      return;
    }
    var fout=(r.json&&r.json.error)||'Opslaan mislukt';
    if(c)c.fout=fout;
    toast(esc(fout)+' — uw invoer is niet opgeslagen en blijft staan','err',6000);
    var out=document.getElementById('bg-doc-out');
    var huidig=zelfde&&c&&out?bgMouVeldZoek(out,k):null;
    if(huidig)bgMouMarkeer(huidig,c);
  }
  // Na elke volledige hertekening: concepten van dít traject + document terugzetten in hetzelfde veld,
  // en focus/cursor terug naar het veld waarin werd getypt. Bevroren: niets terugzetten; resterende
  // concepten van dit document vervallen met een eerlijke melding (het kan niet meer worden gewijzigd).
  function bgMouConceptenToepassen(out,bevroren,focus){
    var docC=bgMouConceptDoc(S.code,_mouDocId,false);
    if(bevroren){
      var n=docC?Object.keys(docC).length:0;
      delete _mouConcepten[bgMouConceptDocSleutel(S.code,_mouDocId)];
      if(n)toast(n+' niet-opgeslagen wijziging'+(n===1?'':'en')+' niet toegepast: dit document is vergrendeld. Een aanpassing is een nieuw document.','err',8000);
      return;
    }
    out.querySelectorAll('.mou-dv,.mou-text').forEach(function(el){
      var k=bgMouVeldSleutel(el), c=docC&&docC[k];
      if(c){ el.value=c.waarde; bgMouMarkeer(el,c); }
      if(focus&&focus.sleutel===k){ el.focus(); try{ el.setSelectionRange(focus.start,focus.eind); }catch(e){} }
    });
  }
  function bgMouFocusVastleggen(out){
    var a=document.activeElement;
    if(!a||!a.classList||!out.contains(a)||!(a.classList.contains('mou-dv')||a.classList.contains('mou-text')))return null;
    return {sleutel:bgMouVeldSleutel(a),start:a.selectionStart,eind:a.selectionEnd};
  }
  var MOU_PROFIELEN={ MOU:{titel:'Memorandum of Understanding',kort:'MoU'}, LOI:{titel:'Letter of Intent',kort:'LoI'}, NDA:{titel:'Geheimhoudingsovereenkomst (NDA)',kort:'NDA'} };
  function mouProfLabel(p){ return (MOU_PROFIELEN[p||_mouProfile]||MOU_PROFIELEN.MOU); }
  function bgMouKey(){ return S._bgKey || S.code; }
  async function bgMouApi(method,pad,body){
    var opt={method:method,headers:{'x-tussen-key':bgMouKey()}};
    if(body!==undefined){ opt.headers['Content-Type']='application/json'; opt.body=JSON.stringify(body); }
    if(method==='POST'&&typeof kennisnameNodigVoor==='function'&&kennisnameNodigVoor('/mna/tos'+pad,opt)) {
      try { controleerKennisname(await kennisnameBijGeneratie()); }
      catch(e) { return {status:0,ok:false,json:{error:'Kennisname afgebroken. Start opnieuw.'}}; }
    }
    try{ var r=await fetch(WORKER+'/mna/tos'+pad,opt); var d=await r.json().catch(function(){return{};}); return {status:r.status,ok:r.ok,json:d}; }
    catch(e){ return {status:0,ok:false,json:{error:'Verbindingsfout'}}; }
  }
  function bgMouFout(msg,p){
    return '<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r2);padding:1rem;font-size:13px;color:var(--red)">'+esc(mouProfLabel(p).kort)+'-composer: '+esc(msg||'onbekende fout')+'</div>';
  }
  function bgMouDiscl(){
    return '<div style="font-size:11px;color:var(--muted);line-height:1.55;margin:.5rem 0 .75rem">Elk onderdeel is een leeg werkveld. De AI stelt hoogstens een <em>concept</em> voor; een bevoegd specialist (jurist/fiscalist/waarderingsdeskundige) tekent de professionele tekst af per dossier. Koers voor Morgen beoordeelt de inhoud niet.</div>';
  }
  async function bgMouComposer(profile){
    var myGen=++_mouGen;
    var prof=(profile||'MOU').toUpperCase(); if(!MOU_PROFIELEN[prof])prof='MOU';
    var lbl=mouProfLabel(prof);
    var out=document.getElementById('bg-doc-out'); if(!out)return;
    out.style.display='block';
    out.innerHTML='<div style="color:var(--muted);font-size:13px;padding:1rem;background:var(--card);border-radius:var(--r2)">'+esc(lbl.kort)+'-composer laden&hellip;</div>';
    bgToonUitvoer(out);
    await bgMouApi('POST','/activeer/'+encodeURIComponent(S.code)); // idempotent
    if(myGen!==_mouGen)return; // een nieuwere composer-aanroep is intussen gestart — deze stopt stil
    var lijst=await bgMouApi('GET','/documenten/'+encodeURIComponent(S.code));
    if(myGen!==_mouGen)return;
    if(!lijst.ok||!lijst.json.ok){ out.innerHTML=bgMouFout(lijst.json&&lijst.json.error,prof); return; }
    var docs=(lijst.json.documenten||[]).filter(function(x){return x.doc_type===prof.toLowerCase();});
    if(!docs.length){
      out.innerHTML='<div class="panel" style="padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;color:#5a5470">'+esc(lbl.titel)+' &mdash; composer</div>'
        +bgMouDiscl()
        +'<button id="mou-nieuw" class="btn btn-sm">'+esc(lbl.kort)+' aanmaken</button></div>';
      var nb=document.getElementById('mou-nieuw');
      nb.onclick=async function(){ nb.disabled=true; nb.textContent='Bezig…';
        var mk=await bgMouApi('POST','/document',{profile:prof});
        if(myGen!==_mouGen)return;
        if(!mk.ok||!mk.json.ok){ toast((mk.json&&mk.json.error)||'Aanmaken mislukt','err'); nb.disabled=false; nb.textContent=lbl.kort+' aanmaken'; return; }
        toast(lbl.kort+' aangemaakt','ok'); bgMouRender(null,myGen,prof,mk.json.document_id);
      };
      return;
    }
    var docId=_mouDocId; if(!docId||!docs.some(function(d){return d.id===docId;})) docId=docs[0].id;
    bgMouRender(docs.length>1?docs:null,myGen,prof,docId);
  }
  async function bgMouRender(alleDocs,myGen,prof,docId){
    // Zonder expliciete generatie/profiel/docId aangeroepen (de vervolgacties binnen bgMouWire, zoals
    // opslaan/aftekenen/finaliseren, doen dit bewust) — dan geldt: herlaad wat nu al zichtbaar is, als
    // nieuwe eigen generatie zodat een eventuele nog lopende oudere aanroep hier niet overheen schrijft.
    if(myGen===undefined){ myGen=++_mouGen; }
    if(prof===undefined){ prof=_mouProfile; }
    if(docId===undefined){ docId=_mouDocId; }
    var out=document.getElementById('bg-doc-out'); if(!out||!docId)return;
    _mouDocDoel=docId;
    var g=await bgMouApi('GET','/document/'+encodeURIComponent(docId));
    if(myGen!==_mouGen)return;
    if(!g.ok||!g.json.ok){ out.innerHTML=bgMouFout(g.json&&g.json.error,prof); return; }
    var doc=g.json.document, comps=g.json.componenten||[], divs=g.json.divergenties||[], reacties=g.json.reacties||[];
    var bevroren=!!doc.bevroren;
    var menu=await bgMouApi('GET','/menu/'+encodeURIComponent(S.code)+'?profile='+encodeURIComponent(prof)+'&document='+encodeURIComponent(docId));
    if(myGen!==_mouGen)return;
    var mj=menu.ok&&menu.json.ok?menu.json:{menu:[],ontbrekend_kern:[],required_reviews:{}};
    var st=await bgMouApi('GET','/document/'+encodeURIComponent(docId)+'/exportcheck');
    if(myGen!==_mouGen)return;
    var blockers=(st.ok&&st.json&&Array.isArray(st.json.blockers))?st.json.blockers:[];
    var eis=(st.ok&&st.json&&st.json.eis_per_domein)||{LEGAL:true,TAX:true,VALUATION:true};

    var h='<div class="panel" style="padding:0;border:1px solid '+(bevroren?'var(--teal)':'#5a5470')+'">';
    h+='<div style="display:flex;align-items:center;justify-content:space-between;padding:.8rem 1rem;border-bottom:1px solid var(--border)">'
      +'<div><span style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.1em;color:#5a5470">'+esc(mouProfLabel(prof).kort)+'-composer</span>'
      +'<span style="font-size:11px;color:var(--muted);margin-left:8px">v'+esc(String(doc.current_version))+' &middot; '
      // Statusweergave (20 sep 2026, partij-reviewcyclus): status is nu afgeleid uit de reacties
      // hieronder — nooit rechtstreeks door één partij gezet (zie tosBerekenDocumentStatus()).
      +({draft:'concept',exported:'gefinaliseerd',verstuurd:'verstuurd aan '+((doc.adressaten||[]).join(', ')||'&mdash;'),goedgekeurd:'&#10003; goedgekeurd door beide partijen',wijziging_gevraagd:'&#9888; wijziging gevraagd',vervangen:'vervangen door nieuwere versie'}[doc.status]||esc(doc.status))+'</span></div>'
      +'<div style="display:flex;gap:6px"><button id="mou-print" class="btn-ghost" style="font-size:11px;padding:3px 10px">&#128196; Print / PDF</button>'
      +'<button id="mou-close" class="btn-ghost" style="font-size:11px;padding:3px 10px">Sluiten</button></div></div>';
    h+='<div style="padding:1rem">';
    h+=bgMouDiscl();
    if(alleDocs&&alleDocs.length>1){
      h+='<div style="font-size:11px;color:var(--muted);margin-bottom:.6rem">'+esc(mouProfLabel(prof).kort)+': <select id="mou-kies" style="background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-size:11px;padding:3px 6px">'
        +alleDocs.map(function(d){return '<option value="'+esc(d.id)+'"'+(d.id===docId?' selected':'')+'>v'+esc(String(d.current_version))+' &middot; '+esc(d.status)+' &middot; '+new Date(d.created_at).toLocaleDateString('nl-NL')+'</option>';}).join('')
        +'</select></div>';
    }
    // Divergentiebanner
    if(divs.length){
      h+='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.6rem .8rem;margin-bottom:.75rem;font-size:12px;color:var(--gold-dark)"><strong>&#9888; '+divs.length+' afwijking'+(divs.length===1?'':'en')+' tussen gekoppelde velden</strong>';
      divs.forEach(function(f){
        var waarden=(f.instances||[]).map(function(b){return esc(b.bron==='transactionele_data'?'dealgegevens':'dit document')+': '+esc(b.value);});
        h+='<div style="margin-top:3px">'+esc(f.dataslot_key)+' &mdash; '+waarden.join(' / ')+'</div>';
      });
      h+='<div style="margin-top:3px;color:var(--muted)">Het platform bepaalt niet welke waarde juist is. Trek de gekoppelde velden gelijk.</div></div>';
    }
    // Partij-reacties (20 sep 2026): wie heeft gereageerd, akkoord/wijziging gevraagd, wanneer, op
    // welke versie — Marcel expliciet: "begeleider ziet de reactie duidelijk in het dossier".
    if(reacties.length){
      h+='<div style="border:1px solid '+(reacties.some(function(r){return r.response==='wijziging_gevraagd';})?'var(--red)':'var(--teal)')+';border-radius:var(--r);padding:.7rem .9rem;margin-bottom:.75rem;font-size:12px">'
        +'<div style="font-weight:600;margin-bottom:.4rem;color:var(--sub)">Reacties op v'+esc(String(doc.current_version))+'</div>'
        +reacties.map(function(r){
          var naam=r.party_role==='verkoper'?'Verkoper':'Koper';
          var dt=r.responded_at?new Date(r.responded_at).toLocaleString('nl-NL',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
          if(r.response==='akkoord')return '<div style="color:var(--teal-dim)">&#10003; '+naam+': akkoord'+(dt?' &middot; '+dt:'')+'</div>';
          return '<div style="color:var(--red)">&#9888; '+naam+': wijziging gevraagd'+(dt?' &middot; '+dt:'')+'</div>'
            +(r.toelichting?'<div style="margin:2px 0 4px 1.1rem;color:var(--mid);font-style:italic">"'+esc(r.toelichting)+'"</div>':'')
            +(r.wijzigingsvoorstel?'<div style="margin:0 0 4px 1.1rem;color:var(--mid)"><strong>Voorstel:</strong> '+esc(r.wijzigingsvoorstel)+'</div>':'');
        }).join('')
        +(doc.status==='wijziging_gevraagd'?'<div style="margin-top:.4rem;color:var(--muted)">Maak hieronder een nieuwe versie aan om de wijziging te verwerken — deze versie blijft bewaard, niet meer bewerkbaar.</div>':'')
        +'</div>';
    }
    // Bevroren-banner + export/verstuur/manifest
    // Ondertekenen (19 sep 2026, Marcel: "LOI/NDA misten Signhost/eigen-PDF/buiten-Signhost-om-
    // getekend, die de oude bgDoc()-flow (BEM/Excl) nog wél heeft"): sinds 11 sep 2026 is de composer
    // de enige weg om een NDA/LoI te maken (oude sjabloonrij verwijderd), maar kreeg toen zelf geen
    // ondertekenknoppen mee. Alleen voor NDA/LoI — die hadden dit vóór de composer al (loi_getekend/
    // nda_getekend bestaan al); MOU heeft nooit een voorganger met deze functionaliteit gehad, dus
    // bewust geen scope-verruiming daarnaartoe zonder aparte afweging.
    var mouGetekendVeld={NDA:'nda_getekend',LOI:'loi_getekend'}[prof];
    var mouGetekend=mouGetekendVeld?(S.traject&&S.traject[mouGetekendVeld]):null;
    if(bevroren){
      h+='<div style="background:var(--teal-bg);border:1px solid var(--teal);border-radius:var(--r);padding:.7rem .9rem;margin-bottom:.75rem;font-size:12px;color:var(--teal-dim)">'
        +'&#128274; Dit document is '+(doc.status==='verstuurd'?'verstuurd':'gefinaliseerd')+' en kan niet meer worden gewijzigd. Een aanpassing is een nieuw document.'
        +'<div style="margin-top:.5rem;display:flex;gap:8px;flex-wrap:wrap">'
        +(doc.status==='exported'?'<button id="mou-verstuur" class="btn btn-sm" style="background:#5a5470">&#9993; Versturen naar partijen</button>':'')
        +'<button id="mou-manifest" class="btn-ghost" style="font-size:11px;padding:5px 12px">&#128203; Manifest bekijken</button>'
        +'<button id="mou-nieuw2" class="btn-ghost" style="font-size:11px;padding:5px 12px">+ Nieuwe '+esc(mouProfLabel(prof).kort)+'</button>'
        +'</div><div id="mou-manifest-out" style="margin-top:.5rem"></div>'
        +(doc.status==='verstuurd'?'<div id="mou-akkoordlink" data-doc="'+esc(doc.id)+'"></div>':'')
        +(mouGetekendVeld?(mouGetekend
          ?'<div style="margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--teal);font-size:12px;color:var(--teal-dim)">&#10003; Getekend door '+esc(mouGetekend)+'</div>'
          :'<div style="margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--teal)">'
            +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
            +'<button id="mou-signhost" class="btn btn-sm" style="background:var(--teal)">&#9998; Verstuur via Signhost</button>'
            +'<button id="mou-handmatig-getekend" class="btn-ghost" style="font-size:11px;padding:5px 12px">&#128221; Buiten Signhost om getekend</button>'
            +'</div>'
            +eigenPdfHtml('mou-pdf')
            +'</div>'
          ):'')
        +'</div>';
    }
    // Componentenmenu (in-/uitklapbaar). Vóór finaliseren blokkeert de backend nu zelf op ontbrekende
    // KERN-onderdelen (bevinding 11 sep 2026, "manifest error"), dus een NIET-vergrendeld document met
    // een ontbrekend KERN-onderdeel is altijd nog te repareren hier. Een AL vergrendeld document kan
    // dat onderdeel niet meer terugkrijgen (van vóór deze fix) — dan is de tekst neutraal/historisch,
    // niet een actiegerichte waarschuwing die toch niets meer laat doen.
    var ontbr=mj.ontbrekend_kern||[];
    h+='<details'+(ontbr.length&&!bevroren?' open':'')+' style="margin-bottom:.75rem;border:1px solid var(--border2);border-radius:var(--r)">'
      +'<summary style="cursor:pointer;padding:.55rem .8rem;font-size:12px;color:var(--head)">Onderdelen samenstellen'
      +(!ontbr.length?' <span style="color:var(--teal)">&mdash; alle KERN-onderdelen opgenomen</span>'
        :(bevroren?' <span style="color:var(--muted)">&mdash; gefinaliseerd zonder '+ontbr.length+' KERN-onderdeel'+(ontbr.length===1?'':'en')+' (van vóór deze correctie)</span>'
                  :' <span style="color:var(--gold-dark)">&mdash; '+ontbr.length+' KERN-onderdeel'+(ontbr.length===1?'':'en')+' nog niet opgenomen</span>'))
      +'</summary><div style="padding:.4rem .8rem .7rem">';
    if(bevroren){ h+='<div style="font-size:11px;color:var(--muted)">Vergrendeld'+(ontbr.length?' &mdash; dit document is destijds gefinaliseerd vóórdat het platform ontbrekende KERN-onderdelen blokkeerde; nieuwe documenten kunnen dit niet meer.':'.')+'</div>'; }
    else{
      ['kern','aanbevolen','optioneel'].forEach(function(rol){
        var items=(mj.menu||[]).filter(function(m){return m.completeness_role===rol;});
        if(!items.length)return;
        h+='<div style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin:.4rem 0 .2rem">'+rol+'</div>';
        items.forEach(function(m){
          h+='<label style="display:flex;gap:7px;align-items:center;font-size:12px;color:var(--sub);padding:2px 0;cursor:pointer">'
            +'<input type="checkbox" class="mou-menu-chk" data-block="'+esc(m.block_id)+'" '+(m.in_document?'checked':'')+'>'
            +esc(m.title)+'</label>';
        });
      });
    }
    h+='</div></details>';
    // Componentkaarten
    if(!bevroren) h+=MOU_PROV_LEGENDA;
    comps.filter(function(c){return c.instance_status==='ACTIVE';}).forEach(function(c){
      var rev=c.review||{status:'REQUIRED'};
      // PLATFORM-beheerde componenten (is_auto) tonen geen "Beoordeling vereist"-badge — ze blokkeren
      // de export/verzending sowieso nooit (zelfde uitzondering als tosCanExport() backend-side).
      var rl=c.is_auto?['','']:(MOU_REV[rev.status]||['','']);
      h+='<div class="mou-card" data-iid="'+esc(c.instance_id)+'" data-title="'+esc(c.title)+'" style="border:1px solid var(--border);border-radius:var(--r);padding:.7rem .85rem;margin-bottom:.5rem">'
        +'<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">'
        +'<div style="font-size:12.5px;font-weight:600;color:var(--head)">'+esc(c.title)
        +' <span style="font-size:10px;font-weight:500;color:var(--muted)">'+esc(c.binding_status||'')+'</span></div>'
        +(rl[0]?'<span style="font-size:10.5px;color:'+rl[1]+'">'+rl[0]+(rev.status==='APPROVED'&&rev.reviewer_hoedanigheid?(' &middot; '+esc(rev.reviewer_hoedanigheid)):'')+'</span>':'')
        +'</div>';
      // dataslots (de GET-respons geeft de sleutels + herkomst per veld; labels = de sleutelnaam)
      var dv=c.data_values||{};
      var keys=Object.keys(dv);
      if(keys.length){
        h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:.5rem">';
        keys.forEach(function(k){
          var cell=dv[k]||{};
          h+='<div><div style="font-size:10px;color:var(--muted);margin-bottom:1px">'+esc(k)+' '+mouProvPil(cell.provenance_type)+'</div>'
            +'<input class="mou-dv" data-iid="'+esc(c.instance_id)+'" data-k="'+esc(k)+'" value="'+esc(cell.value==null?'':String(cell.value))+'" '+(bevroren?'disabled':'')
            +' style="width:100%;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-size:11px;padding:4px 7px"></div>';
        });
        h+='</div>';
      }
      // vrije tekst
      h+='<div style="margin-top:.5rem"><textarea class="mou-text" data-iid="'+esc(c.instance_id)+'" '+(bevroren?'disabled':'')
        +' placeholder="Concepttekst voor dit onderdeel (optioneel)" style="width:100%;height:64px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);font-size:11.5px;line-height:1.6;padding:7px;resize:vertical">'+esc(c.text||'')+'</textarea>';
      h+='<div style="font-size:10px;color:var(--muted);margin-top:1px">herkomst tekst: '+mouProvPil(c.text_provenance)+'</div>';
      if(!bevroren){
        h+='<div style="display:flex;gap:6px;margin-top:.4rem;flex-wrap:wrap">'
          +'<button class="btn-ghost mou-concept" data-iid="'+esc(c.instance_id)+'" style="font-size:10.5px;padding:4px 10px">&#129302; AI-concept</button>'
          +'<button class="btn-ghost mou-text-save" data-iid="'+esc(c.instance_id)+'" style="font-size:10.5px;padding:4px 10px">Tekst opslaan</button>';
        if(!c.is_auto&&c.review_domain&&c.review_domain!=='NONE'&&c.review_trigger!=='nooit'){
          if(rev.status==='APPROVED') h+='<button class="btn-ghost mou-rev" data-iid="'+esc(c.instance_id)+'" data-act="intrekken" style="font-size:10.5px;padding:4px 10px">Aftekening intrekken</button>';
          else h+='<button class="btn-ghost mou-rev" data-iid="'+esc(c.instance_id)+'" data-act="goedkeuren" style="font-size:10.5px;padding:4px 10px;border-color:var(--teal);color:var(--teal)">Markeer als beoordeeld</button>';
        }
        h+='</div>';
      }
      h+='</div></div>';
    });
    // Beoordeling / aftekening
    if(!bevroren){
      // openstaande reviews per domein tellen
      var openPerDom={LEGAL:0,TAX:0,VALUATION:0};
      comps.filter(function(c){return c.instance_status==='ACTIVE'&&!c.is_auto&&c.review_domain&&c.review_domain!=='NONE'&&c.review_trigger!=='nooit';})
        .forEach(function(c){ if(!(c.review&&c.review.status==='APPROVED')) openPerDom[c.review_domain]=(openPerDom[c.review_domain]||0)+1; });
      var totOpen=openPerDom.LEGAL+openPerDom.TAX+openPerDom.VALUATION;
      h+='<div style="border:1px solid var(--border2);border-radius:var(--r);padding:.7rem .8rem;margin-bottom:.75rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--head);margin-bottom:.4rem">Beoordeling &amp; aftekening</div>';
      if(totOpen){
        h+='<div style="font-size:11px;color:var(--sub);margin-bottom:.4rem">'+totOpen+' onderdeel'+(totOpen===1?'':'en')+' nog niet afgetekend. U kunt per onderdeel aftekenen (knop op de kaart) of in één keer:</div>'
          +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:.5rem">'
          +'<button class="btn mou-rev-all" data-dom="" style="font-size:10.5px;padding:5px 12px;background:var(--teal)">Hele '+esc(mouProfLabel(prof).kort)+' aftekenen</button>'
          +(openPerDom.LEGAL?'<button class="btn-ghost mou-rev-all" data-dom="LEGAL" style="font-size:10.5px;padding:5px 12px">Alles juridisch ('+openPerDom.LEGAL+')</button>':'')
          +(openPerDom.TAX?'<button class="btn-ghost mou-rev-all" data-dom="TAX" style="font-size:10.5px;padding:5px 12px">Alles fiscaal ('+openPerDom.TAX+')</button>':'')
          +(openPerDom.VALUATION?'<button class="btn-ghost mou-rev-all" data-dom="VALUATION" style="font-size:10.5px;padding:5px 12px">Alles cijfers ('+openPerDom.VALUATION+')</button>':'')
          +'</div>'
          +'<div style="font-size:10.5px;color:var(--muted);margin-bottom:.3rem">Geen eigen specialist voor een van deze vakgebieden? <a href="#" id="mou-pool-open" style="color:var(--teal)">Vraag een review aan uit de pool</a>.</div>'
          +'<div id="mou-pool-box"></div>';
      } else {
        h+='<div style="font-size:11px;color:var(--teal);margin-bottom:.4rem">&#10003; Alle onderdelen die een beoordeling nodig hebben, zijn afgetekend.</div>';
      }
      h+='<div style="font-size:10.5px;color:var(--muted);margin-bottom:.3rem">Beoordeling vereist voor:</div>'
        +[['juridisch','LEGAL'],['fiscaal','TAX'],['cijfers','VALUATION']].map(function(p){
          return '<label style="font-size:11.5px;color:var(--sub);margin-right:14px;cursor:pointer"><input type="checkbox" class="mou-eis" data-dom="'+p[0]+'" '+(eis[p[1]]?'checked':'')+'> '+p[0]+'</label>';
        }).join('')
        +'<div style="font-size:10px;color:var(--muted);margin-top:.3rem">Een vakgebied uitzetten wordt gelogd en op het document vermeld. Wijzigt u later iets aan een afgetekend onderdeel, dan vervalt alleen díé aftekening.</div></div>';
    }
    // Exportpaneel
    h+='<div style="border-top:1px solid var(--border);padding-top:.7rem">';
    if(!bevroren){
      if(blockers.length){
        h+='<div style="font-size:11.5px;color:var(--gold-dark);margin-bottom:.4rem">Nog niet klaar om te finaliseren:</div><ul style="margin:.2rem 0 .6rem 1rem;padding:0;font-size:11.5px;color:var(--sub)">'
          +blockers.map(function(b){return '<li>'+esc(b.msg||b.code)+(b.block_id?(' <span style="color:var(--muted)">('+esc(b.block_id)+')</span>'):'')+'</li>';}).join('')+'</ul>';
      } else {
        h+='<div style="font-size:11.5px;color:var(--teal);margin-bottom:.4rem">&#10003; Alle controles groen.</div>';
      }
      h+='<button id="mou-finaliseer" class="btn btn-sm"'+(blockers.length?' style="opacity:.6"':'')+'>Finaliseer &amp; exporteer</button>';
    }
    h+='</div></div></div>';
    // Pas hier committen aan de gedeelde staat — op het exacte, synchrone moment dat de bijbehorende
    // inhoud ook echt op het scherm komt (geen await hierboven meer), zodat _mouProfile/_mouDocId altijd
    // overeenkomen met wat zichtbaar is voor de klik-handlers in bgMouWire (print, versturen, aftekenen).
    _mouProfile=prof; _mouDocId=docId; _mouPrintMeta={id:docId,doc_type:prof.toLowerCase(),status:doc.status,version:doc.current_version};
    // Productpunt 19: focus vastleggen vóór het vervangen; tijdens het vervangen telt een blur van het
    // verdwijnende veld (Chromium kan die vuren) niet als opslagactie van de gebruiker; daarna
    // onopgeslagen concepten van dit traject/document terugzetten.
    var focus=bgMouFocusVastleggen(out);
    _mouHertekent=true; out.innerHTML=h; _mouHertekent=false;
    bgMouWire(bevroren);
    bgMouConceptenToepassen(out,bevroren,focus);
  }
  async function bgPoolApi(method,pad,body){
    var opt={method:method,headers:{'x-tussen-key':bgMouKey()}};
    if(body!==undefined){ opt.headers['Content-Type']='application/json'; opt.body=JSON.stringify(body); }
    try{ var r=await fetch(WORKER+pad,opt); var d=await r.json().catch(function(){return{};}); return {status:r.status,ok:r.ok,json:d}; }
    catch(e){ return {status:0,ok:false,json:{error:'Verbindingsfout'}}; }
  }
  // Vakgebied-heuristiek (11 sep 2026, Marcel: "gerichter voorstel op basis van vakgebied/
  // beschikbaarheid") — hoedanigheid is vrije tekst (advocaat/RB/Register Valuator/...), dus geen
  // harde filter (zou een specialist met een afwijkende titel onterecht verbergen); in plaats
  // daarvan de lijst per gekozen vakgebied groeperen: "past bij dit vakgebied" bovenaan, de rest
  // eronder — de begeleider ziet nog steeds iedereen, maar de meest logische keuze staat vooraan.
  var MP_VAKGEBIED_TREFWOORDEN={
    LEGAL:['advocaat','jurist','notaris'],
    TAX:['rb','fiscalist','belastingadvies','belastingadviseur'],
    VALUATION:['rv','register valuator','waardeerder','waarderingsdeskundige','taxateur','ava'],
  };
  function mpPastBijVakgebied(dom,hoedanigheid){
    var h=(hoedanigheid||'').toLowerCase();
    return (MP_VAKGEBIED_TREFWOORDEN[dom]||[]).some(function(t){return h.indexOf(t)!==-1;});
  }
  function mpSpecOptiesHtml(lijst,dom,eigenLijst){
    var passend=lijst.filter(function(s){return mpPastBijVakgebied(dom,s.hoedanigheid);});
    var overig=lijst.filter(function(s){return !mpPastBijVakgebied(dom,s.hoedanigheid);});
    function opt(s){return '<option value="'+esc(s.id)+'">'+esc(s.naam)+' — '+esc(s.hoedanigheid)+' (&euro; '+esc(s.tarief_bedrag)+')</option>';}
    // Eigen (niet-pool) specialisten: aparte waardevorm "eigen:<id>" zodat verstuurOpdracht() de bron
    // herkent. Geen tarief getoond (dat regelt de adviseur rechtstreeks met de specialist).
    function optEigen(s){return '<option value="eigen:'+esc(s.id)+'">'+esc(s.naam)+' — '+esc(s.hoedanigheid)+'</option>';}
    var html='';
    if(passend.length) html+='<optgroup label="Past bij dit vakgebied">'+passend.map(opt).join('')+'</optgroup>';
    if(overig.length) html+='<optgroup label="'+(passend.length?'Overige beschikbare specialisten':'Beschikbare specialisten')+'">'+overig.map(opt).join('')+'</optgroup>';
    if(eigenLijst&&eigenLijst.length) html+='<optgroup label="Uw eigen specialisten">'+eigenLijst.map(optEigen).join('')+'</optgroup>';
    return html;
  }
  async function bgMouPoolPaneel(){
    var box=document.getElementById('mou-pool-box'); if(!box)return;
    box.innerHTML='<div style="font-size:11px;color:var(--muted);padding:.4rem 0">Pool laden&hellip;</div>';
    var sectorQ=(S.traject&&S.traject.sector)?('?sector='+encodeURIComponent(S.traject.sector)):'';
    var sp=await bgPoolApi('GET','/mna/pool/specialisten'+sectorQ);
    if(!sp.ok||!sp.json.ok){ box.innerHTML='<div style="font-size:11px;color:var(--red)">'+esc((sp.json&&sp.json.error)||'Pool niet beschikbaar')+'</div>'; return; }
    var lijst=sp.json.specialisten||[];
    // Eigen (niet-pool) specialisten van dit traject (11 sep 2026, Marcel: "verder hoef en mag ik
    // niet weten wie hij inhuurt") — los endpoint, alleen bereikbaar met de eigen tussen_code, nooit
    // door Marcel. Faalt deze aanroep, dan toont het paneel gewoon alleen de pool (geen harde eis).
    var es=await bgPoolApi('GET','/mna/eigen-specialisten/'+encodeURIComponent(bgMouKey()));
    var eigenLijst=(es.ok&&es.json&&es.json.ok)?(es.json.specialisten||[]):[];
    if(!lijst.length&&!eigenLijst.length){
      box.innerHTML='<div style="font-size:11px;color:var(--muted)">Er staan nog geen beschikbare specialisten in de pool.</div>'
        +'<button id="mp-eigen-open" class="btn-ghost" style="font-size:10.5px;padding:5px 10px;margin-top:.4rem">+ Eigen specialist toevoegen</button>'
        +'<div id="mp-eigen-form"></div>';
      document.getElementById('mp-eigen-open').onclick=function(){ this.style.display='none'; toonEigenForm(function(){ bgMouPoolPaneel(); }); };
      return;
    }
    box.innerHTML='<div style="border:1px solid var(--border2);border-radius:var(--r);padding:.6rem .7rem;margin:.4rem 0;background:var(--card)">'
      +'<div style="font-size:11px;font-weight:600;color:var(--head);margin-bottom:.4rem">Review aanvragen</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'
      +'<select id="mp-dom" style="font-size:11px;padding:4px 6px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub)"><option value="LEGAL">juridisch</option><option value="TAX">fiscaal</option><option value="VALUATION">cijfers</option></select>'
      +'<select id="mp-spec" style="font-size:11px;padding:4px 6px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub)">'
        +mpSpecOptiesHtml(lijst,'LEGAL',eigenLijst)+'</select>'
      +'</div>'
      +'<div id="mp-profiel" style="font-size:10.5px;color:var(--muted);margin:.3rem 0"></div>'
      +'<button id="mp-eigen-intrek" class="btn-ghost" style="font-size:10px;padding:3px 8px;margin:0 .3rem .3rem 0;color:var(--red);display:none">Eigen specialist intrekken</button>'
      +'<button id="mp-eigen-open" class="btn-ghost" style="font-size:10px;padding:3px 8px;margin-bottom:.3rem">+ Eigen specialist toevoegen</button>'
      +'<div id="mp-eigen-form"></div>'
      +'<textarea id="mp-instr" rows="2" placeholder="Korte instructie voor de specialist (optioneel)" style="width:100%;font-size:11px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;resize:vertical"></textarea>'
      +'<label style="font-size:10.5px;color:var(--muted);display:block;margin-top:.3rem">Deadline: <input id="mp-dl" type="number" min="1" max="60" value="10" style="width:56px;font-size:11px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:3px 5px"> dagen</label>'
      +'<div id="mp-kosten" style="font-size:10.5px;color:var(--muted);margin-top:.3rem"></div>'
      +'<div style="margin-top:.5rem"><button id="mp-verstuur" class="btn btn-sm" style="font-size:10.5px;padding:5px 12px">Opdracht aanvragen</button> <button id="mp-annuleer" class="btn-ghost" style="font-size:10.5px;padding:5px 10px">Annuleren</button></div>'
      +'<div id="mp-resultaat" style="margin-top:.5rem"></div></div>';
    function huidigeWaarde(){ return document.getElementById('mp-spec').value; }
    function isEigenWaarde(v){ return v.indexOf('eigen:')===0; }
    function toonProfiel(){
      var v=huidigeWaarde();
      var txt='', toonIntrek=false;
      if(isEigenWaarde(v)){
        var es2=eigenLijst.find(function(x){return x.id===v.slice(6);});
        if(es2){ txt=(es2.kantoor?(es2.kantoor+' · '):'')+'eigen specialist — alleen zichtbaar voor u'; toonIntrek=true; }
      } else {
        var s=lijst.find(function(x){return x.id===v;});
        if(s){ txt=(s.kantoor?(s.kantoor+' · '):'')+(s.profieltekst||''); if(s.doorlooptijd_dagen) txt+=' · ~'+s.doorlooptijd_dagen+' dagen'; }
      }
      document.getElementById('mp-profiel').textContent=txt;
      // N-113: intrekknop alleen bij een geselecteerde eigen specialist — nooit bij een poolprofiel.
      var ik=document.getElementById('mp-eigen-intrek'); if(ik)ik.style.display=toonIntrek?'':'none';
    }
    toonProfiel();
    document.getElementById('mp-spec').onchange=toonProfiel;
    document.getElementById('mp-dom').onchange=function(){
      document.getElementById('mp-spec').innerHTML=mpSpecOptiesHtml(lijst,this.value,eigenLijst);
      toonProfiel();
    };
    document.getElementById('mp-annuleer').onclick=function(){ box.innerHTML=''; };
    document.getElementById('mp-eigen-open').onclick=function(){ this.style.display='none'; toonEigenForm(function(){ bgMouPoolPaneel(); }); };
    // N-113: bestaande intrekking (POST /mna/eigen-specialist/{id}/intrekken, uitsluitend begeleider)
    // bereikbaar maken. Id + naam worden vóór de bevestiging vastgelegd, zodat een selectiewijziging
    // tijdens confirm/request nooit een andere specialist laat intrekken dan de bevestigde.
    document.getElementById('mp-eigen-intrek').onclick=async function(){
      var btn=this, v=huidigeWaarde();
      if(!isEigenWaarde(v))return;
      var eigenId=v.slice(6);
      var spec=eigenLijst.find(function(x){return x.id===eigenId;}); if(!spec)return;
      var res=document.getElementById('mp-resultaat'); if(res)res.textContent='';
      if(!confirm('Eigen specialist "'+(spec.naam||'')+'" intrekken?\n\nDeze specialist kan daarna niet meer voor nieuwe opdrachten worden gekozen en de bestaande toegang tot lopende opdrachten vervalt. Reeds afgeronde reviews en aftekeningen blijven behouden.'))return;
      btn.disabled=true; btn.textContent='Bezig…';
      var r=await bgPoolApi('POST','/mna/eigen-specialist/'+encodeURIComponent(eigenId)+'/intrekken');
      if(!(r.ok&&r.json&&r.json.ok)){
        btn.disabled=false; btn.textContent='Eigen specialist intrekken';
        res=document.getElementById('mp-resultaat');
        if(res){ res.innerHTML='<span style="color:var(--red);font-size:11px"></span>'; res.firstChild.textContent='Intrekken mislukt: '+((r.json&&r.json.error)||'onbekende fout')+'. Er is geen bevestiging van intrekking ontvangen; controleer de lijst en probeer het zo nodig opnieuw.'; }
        return;
      }
      toast('Eigen specialist ingetrokken — bestaande aftekeningen blijven behouden','ok');
      bgMouPoolPaneel();
    };
    async function verstuurOpdracht(bevestigd){
      var btn=document.getElementById('mp-verstuur');
      var v=huidigeWaarde(), bronEigen=isEigenWaarde(v);
      var r=await bgPoolApi('POST','/mna/pool/opdracht',{
        specialist_id:bronEigen?v.slice(6):v,
        specialist_bron:bronEigen?'eigen':'pool',
        domein:document.getElementById('mp-dom').value,
        documenten:[_mouDocId],
        instructie:document.getElementById('mp-instr').value||'',
        deadline_dagen:Number(document.getElementById('mp-dl').value)||10,
        conflict_bevestigd:!!bevestigd,
      });
      if(r.status===409&&r.json&&r.json.bevestiging_vereist){
        var lijst=(r.json.conflict_signalen||[]).map(function(s){return '<li>'+esc(s.tekst)+'</li>';}).join('');
        document.getElementById('mp-resultaat').innerHTML='<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.55rem .7rem;font-size:11px;color:var(--gold-dark)">'
          +'<strong>&#9888; Mogelijk belangenconflict gesignaleerd:</strong><ul style="margin:.3rem 0 .4rem 1.1rem;padding:0">'+lijst+'</ul>'
          +'<label style="display:flex;gap:6px;align-items:flex-start;cursor:pointer;color:var(--sub)"><input type="checkbox" id="mp-bevestig" style="margin-top:2px"> Ik heb dit beoordeeld en wil deze opdracht toch aanmaken.</label>'
          +'<button id="mp-verstuur2" class="btn btn-sm" style="font-size:10.5px;padding:5px 12px;margin-top:.4rem" disabled>Bevestigen &amp; aanvragen</button></div>';
        var chk=document.getElementById('mp-bevestig'), btn2=document.getElementById('mp-verstuur2');
        chk.onchange=function(){ btn2.disabled=!chk.checked; };
        btn2.onclick=function(){ btn2.disabled=true; btn2.textContent='Bezig…'; verstuurOpdracht(true); };
        if(btn){btn.disabled=false; btn.textContent='Opdracht aanvragen';}
        return;
      }
      if(!r.ok||!r.json.ok){ document.getElementById('mp-resultaat').innerHTML='<span style="color:var(--red);font-size:11px">'+esc((r.json&&r.json.error)||'Mislukt')+'</span>'; if(btn){btn.disabled=false; btn.textContent='Opdracht aanvragen';} return; }
      var k=r.json.kosten||{};
      var link=location.origin+'/specialist.html?key='+encodeURIComponent((r.json.specialist_link||'').replace('x-pool-key: ',''));
      var info=(r.json.conflict_signalen||[]).filter(function(s){return !s.hard;}).map(function(s){return esc(s.tekst);}).join('; ');
      var kostenTxt=bronEigen
        ? 'Geen platformbemiddelingskosten voor deze review — u regelt de vergoeding rechtstreeks met uw eigen specialist.'
        : 'Kosten: honorarium &euro; '+esc(k.honorarium)+' + platformbemiddeling &euro; '+esc(k.marge)+' = <strong>&euro; '+esc(k.totaal)+'</strong>.';
      document.getElementById('mp-resultaat').innerHTML='<div style="background:var(--teal-bg);border:1px solid var(--teal);border-radius:var(--r);padding:.55rem .7rem;font-size:11px;color:var(--teal-dim)">'
        +'&#10003; Opdracht aangevraagd. '+kostenTxt
        +(info?('<div style="color:var(--gold-dark);font-size:10.5px;margin-top:3px">'+info+'</div>'):'')
        +'<div style="margin-top:.4rem;color:var(--sub)">Stuur de specialist deze link:</div>'
        +'<input readonly value="'+esc(link)+'" onclick="this.select()" style="width:100%;font-size:10px;font-family:monospace;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:4px 6px;margin-top:2px"></div>';
    }
    document.getElementById('mp-verstuur').onclick=function(){ this.disabled=true; this.textContent='Bezig…'; verstuurOpdracht(false); };
  }
  // Inline mini-formulier om een eigen (niet-pool) specialist toe te voegen — herbruikbaar vanuit het
  // pool-paneel (mna.html-composer) én, met dezelfde velden, vanuit adv.html bij "aanmaken klant".
  // Marcel (11 sep 2026): "verder hoef en mag ik niet weten wie hij inhuurt" — dit formulier post
  // rechtstreeks naar /mna/eigen-specialist met de eigen tussen_code, nooit zichtbaar voor admin.
  function toonEigenForm(naOpslaan){
    var host=document.getElementById('mp-eigen-form'); if(!host)return;
    host.innerHTML='<div style="border:1px dashed var(--border2);border-radius:var(--r);padding:.55rem .65rem;margin:.3rem 0;background:var(--panel)">'
      +'<div style="font-size:10.5px;color:var(--muted);margin-bottom:.4rem">Uw eigen jurist/fiscalist/waarderingsdeskundige. Marcel/Koers voor Morgen ziet deze gegevens nooit — hier is een eenmalige vergoeding aan verbonden.</div>'
      +'<input id="me-naam" placeholder="Naam *" style="width:100%;font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;margin-bottom:4px">'
      +'<input id="me-hoed" placeholder="Hoedanigheid * (bv. advocaat, RB, RV)" style="width:100%;font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;margin-bottom:4px">'
      +'<input id="me-kantoor" placeholder="Kantoor" style="width:100%;font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;margin-bottom:4px">'
      +'<input id="me-email" type="email" placeholder="E-mailadres" style="width:100%;font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;margin-bottom:4px">'
      +'<input id="me-insch" placeholder="Inschrijvingsnummer (optioneel)" style="width:100%;font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);color:var(--sub);padding:5px 7px;margin-bottom:6px">'
      +'<div id="me-err" style="color:var(--red);font-size:10.5px;margin-bottom:4px;display:none"></div>'
      +'<button id="me-opslaan" class="btn btn-sm" style="font-size:10.5px;padding:5px 12px">Toevoegen</button> <button id="me-annuleer" class="btn-ghost" style="font-size:10.5px;padding:5px 10px">Annuleren</button>'
      +'</div>';
    document.getElementById('me-annuleer').onclick=function(){ host.innerHTML=''; var op=document.getElementById('mp-eigen-open'); if(op)op.style.display=''; };
    document.getElementById('me-opslaan').onclick=async function(){
      var btn=this, err=document.getElementById('me-err');
      var naam=document.getElementById('me-naam').value.trim(), hoed=document.getElementById('me-hoed').value.trim();
      if(!naam||!hoed){ err.textContent='Naam en hoedanigheid zijn verplicht.'; err.style.display='block'; return; }
      btn.disabled=true; btn.textContent='Bezig…';
      var r=await bgPoolApi('POST','/mna/eigen-specialist',{
        naam:naam, hoedanigheid:hoed,
        kantoor:document.getElementById('me-kantoor').value.trim(),
        email:document.getElementById('me-email').value.trim(),
        inschrijvingsnummer:document.getElementById('me-insch').value.trim(),
      });
      if(!r.ok||!r.json.ok){ err.textContent=(r.json&&r.json.error)||'Toevoegen mislukt.'; err.style.display='block'; btn.disabled=false; btn.textContent='Toevoegen'; return; }
      host.innerHTML='';
      var fee=r.json.fee_geboekt;
      toast('Eigen specialist toegevoegd'+(fee?(' — eenmalige fee €'+fee+' geboekt'):''),'ok');
      if(naOpslaan) naOpslaan();
    };
  }
  // Productpunt 14 (17 okt 2026): definitieve MOU/LoI/NDA-print uitsluitend uit de geverifieerde
  // serverprinttekst (printTosDefinitief, mna/05). Sessie/sleutel/document/profiel/status/versie worden
  // vóór de aanvraag vastgelegd en na het antwoord, na de hashcontrole en in de reliance-callback opnieuw
  // vergeleken: documentwissel, sluiten, uitloggen, een nieuwere versie of een nieuwere klik ⇒ niets
  // afgedrukt. Raakt geen invoer of composerstaat.
  async function bgMouPrintDefinitief(meta,titel){
    var seq=++_mouPrintSeq, sRef=S, code=S.code, key=bgMouKey(), prof=_mouProfile;
    function actueel(){
      var m=_mouPrintMeta;
      return seq===_mouPrintSeq&&S===sRef&&S.code===code&&bgMouKey()===key&&_mouDocId===meta.id&&_mouProfile===prof
        &&!!m&&m.id===meta.id&&m.doc_type===meta.doc_type&&m.status===meta.status&&m.version===meta.version&&!!document.getElementById('mou-print');
    }
    function verouderd(){ if(seq===_mouPrintSeq&&S===sRef)toast('Het document is intussen gewijzigd of gesloten. Er is niets afgedrukt.','err'); }
    if(typeof printTosDefinitief==='undefined'){ toast('De definitieve printversie kan nu niet worden gecontroleerd. Er is niets afgedrukt.','err'); return; }
    var r=await bgMouApi('GET','/document/'+encodeURIComponent(meta.id)+'/printversie');
    if(!actueel())return verouderd();
    var c=await printTosDefinitief.controleer(r,meta);
    if(!actueel())return verouderd();
    if(!c.ok){ toast(c.fout,'err'); return; }
    printTosDefinitief.print(c,titel,function(){ if(actueel())return true; verouderd(); return false; });
  }
  function bgMouWire(bevroren){
    var out=document.getElementById('bg-doc-out'); if(!out)return;
    var cl=document.getElementById('mou-close'); if(cl)cl.onclick=function(){ out.style.display='none'; out.innerHTML=''; };
    // Print/PDF (Marcel, 11 sep 2026: composer-documenten hadden geen printknop, in tegenstelling
    // tot elk ander gegenereerd document). Bouwt de tekst uit de zichtbaar gerenderde onderdeelkaarten
    // (title + vrije tekst) i.p.v. opnieuw op te halen — dat is precies wat er nu op het scherm staat,
    // inclusief eventuele nog niet opgeslagen tekstwijzigingen. Elke titel als kop (## ) zodat
    // printDoc() 'm als <h3> opmaakt, zelfde patroon als elk ander documenttype.
    // Gedeelde tekstopbouw (19 sep 2026) — was tot nu toe alleen inline in mou-print; nu ook
    // hergebruikt voor Signhost, zodat beide kanalen exact dezelfde, daadwerkelijk op het scherm
    // staande inhoud versturen (structurele velden + vrije tekst, zelfde consistentie-fix als eerder
    // bij de e-mail-PDF en de verkoper/koper-leesweergave).
    function bgMouSamengesteldeTekst(){
      var stukken=[];
      out.querySelectorAll('.mou-card').forEach(function(card){
        var titel=card.getAttribute('data-title')||'';
        var regels=[];
        card.querySelectorAll('.mou-dv').forEach(function(inp){
          var w=(inp.value||'').trim();
          if(w)regels.push(inp.getAttribute('data-k')+': '+w);
        });
        var txtEl=card.querySelector('.mou-text');
        var tekst=txtEl?txtEl.value.trim():'';
        var blok='## '+titel;
        if(regels.length)blok+='\n\n'+regels.join('\n');
        if(tekst)blok+='\n\n'+tekst;
        else if(!regels.length)blok+='\n\n(geen tekst ingevuld)';
        stukken.push(blok);
      });
      return stukken.join('\n\n');
    }
    var mp=document.getElementById('mou-print'); if(mp)mp.onclick=function(){
      var profLbl=mouProfLabel();
      // Productpunt 14: een definitieve status gaat altijd via de servercontrole (nooit schermtekst zonder
      // CONCEPT, nooit stil als concept); de titel krijgt dan geen trajectcode als terugval.
      var meta=_mouPrintMeta;
      if(meta&&meta.id===_mouDocId&&MOU_DEFINITIEVE_STATUS.hasOwnProperty(meta.status)){
        var kantoor=S.traject&&S.traject.kantoor_naam;
        bgMouPrintDefinitief(meta,profLbl.titel+(kantoor?' &mdash; '+kantoor:''));
        return;
      }
      printDoc(bgMouSamengesteldeTekst(), profLbl.titel+' &mdash; '+(S.traject&&S.traject.kantoor_naam||S.code), _mouProfile.toLowerCase());
    };
    // Productpunt 19: het gekozen document als argument meegeven i.p.v. _mouDocId hier al te zetten —
    // anders zou invoer in het nog zichtbare oude document tijdens het laden onder het nieuwe document
    // vallen. bgMouRender() commit _mouDocId zelf, op het moment dat het nieuwe document getoond wordt.
    var ks=document.getElementById('mou-kies'); if(ks)ks.onchange=function(){ bgMouRender(undefined,undefined,undefined,this.value); };
    var n2=document.getElementById('mou-nieuw2'); if(n2)n2.onclick=async function(){
      // Onafhankelijke review 12 sep 2026: ontbrak de myGen-bewaking die bgMouComposer/bgMouRender wél
      // hebben — klikte de gebruiker tijdens deze await op een andere composer-knop (bijv. LoI terwijl
      // hier een nieuwe NDA wordt aangemaakt), dan kon deze aanroep na afloop alsnog de inmiddels
      // getoonde, nieuwere composer overschrijven met het verkeerde profiel. Profiel + generatie nu
      // vóór de await vastgelegd, ná de await gecontroleerd, zelfde patroon als elders.
      var myGen=_mouGen, prof=_mouProfile;
      var mk=await bgMouApi('POST','/document',{profile:prof});
      if(myGen!==_mouGen)return;
      if(mk.ok&&mk.json.ok){ _mouDocId=mk.json.document_id; toast('Nieuwe '+mouProfLabel(prof).kort+' aangemaakt','ok'); bgMouComposer(prof); } else toast('Aanmaken mislukt','err');
    };
    if(bevroren){
      if(typeof akkoordlinkBeheer==='function')akkoordlinkBeheer(document.getElementById('mou-akkoordlink'));
      var mm=document.getElementById('mou-manifest'); if(mm)mm.onclick=async function(){
        var m=await bgMouApi('GET','/document/'+encodeURIComponent(_mouDocId)+'/manifest');
        var box=document.getElementById('mou-manifest-out'); if(!box)return;
        if(!m.ok||!m.json.ok){ box.innerHTML='<span style="color:var(--red);font-size:11px">'+esc((m.json&&m.json.error)||'geen manifest')+'</span>'; return; }
        var mf=m.json.manifest;
        box.innerHTML='<pre style="white-space:pre-wrap;font-size:10.5px;color:var(--muted);background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:.6rem;margin:0">'
          +'documentversie: '+esc(String(mf.document_version))+'\nprofiel: '+esc(mf.profile_ref)
          +'\nonderdelen: '+esc((mf.component_refs||[]).join(', '))
          +'\nbeoordelingen: '+esc((mf.review_refs||[]).map(function(r){return r.domain+'/'+(r.hoedanigheid||'?')+'/'+r.status;}).join(', ')||'geen')
          +'\ndisclaimer: '+esc(mf.disclaimer_ref)+'\npolicy: '+esc(mf.policy_version)
          +'\ncontent-hash: '+esc(mf.content_hash)+'\nmanifest-hash: '+esc(mf.manifest_hash)+'</pre>';
      };
      // Eigen PDF/Word (19 sep 2026) — zelfde gedeeld object/patroon als bgDoc()/wireEigenPdf. Bij een
      // gekozen bestand stuurt "Versturen naar partijen" dát bestand i.p.v. het samengestelde
      // TOS-document, via het al bestaande, generieke /mna/document/eigen/versturen (geen nieuwe
      // route, geen nieuw datamodel — precies wat elders op het platform al werkt, nu ook hier
      // bereikbaar). Let op: dit vervangt alleen wat verstuurd wordt, net als bij de oude bgDoc()-
      // flow; het is geen permanente opslag/koppeling als "ondertekend bewijsstuk" (dat bestaat nog
      // nergens op het platform, ook niet in de oude flow — zie sessieverslag).
      var mouPdfStaat={base64:null,naam:null,mime:null};
      wireEigenPdf('mou-pdf',mouPdfStaat);
      var vs=document.getElementById('mou-verstuur'); if(vs)vs.onclick=async function(){
        var adr=[]; if(confirm('Versturen naar de VERKOPER?'))adr.push('verkoper'); if(confirm('Versturen naar de KOPER?'))adr.push('koper');
        if(!adr.length){ toast('Geen ontvanger gekozen','err'); return; }
        vs.disabled=true; vs.textContent='Versturen…';
        if(mouPdfStaat.base64){
          var t2v=S.traject||{};
          var toList=[]; if(adr.indexOf('verkoper')!==-1&&t2v.contact_email)toList.push(t2v.contact_email); if(adr.indexOf('koper')!==-1&&t2v.koper_email)toList.push(t2v.koper_email);
          if(!toList.length){ toast('Geen e-mailadres bekend voor de gekozen ontvanger(s)','err'); vs.disabled=false; vs.textContent='✉ Versturen naar partijen'; return; }
          var re=await fetch(WORKER+'/mna/document/eigen/versturen',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},
            body:JSON.stringify({code:S.traject.id,bestand_base64:mouPdfStaat.base64,bestand_naam:mouPdfStaat.naam,bestand_mime:mouPdfStaat.mime,to:toList})}).then(function(x){return x.json();}).catch(function(){return{};});
          if(re.ok){ toast(mailVerzendLabel(re)?('Eigen bestand: '+mailVerzendLabel(re)):'Eigen bestand verstuurd','ok'); bgMouRender(); }
          else { toast(re.error||'Versturen mislukt','err'); vs.disabled=false; vs.textContent='✉ Versturen naar partijen'; }
          return;
        }
        var r=await bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/verstuur',{adressaten:adr});
        if(r.ok&&r.json.ok){ toast(mailVerzendLabel(r.json)?('Niet alles verstuurd: '+mailVerzendLabel(r.json)):'Verstuurd'+(r.json.mail_verstuurd?(' ('+r.json.mail_verstuurd+' e-mail'+(r.json.mail_verstuurd===1?'':'s')+')'):''),'ok'); bgMouRender(); }
        else { toast((r.json&&r.json.error)||'Versturen mislukt','err'); vs.disabled=false; vs.textContent='✉ Versturen naar partijen'; }
      };
      // Signhost — hergebruikt /mna/signhost/stuur ongewijzigd, met de daadwerkelijk samengestelde
      // composer-tekst (zelfde bron als de printknop).
      var shBtn=document.getElementById('mou-signhost'); if(shBtn)shBtn.onclick=function(){
        var tekst=bgMouSamengesteldeTekst();
        var profLblSh=mouProfLabel();
        var t2sh=S.traject||{};
        var defEmail=t2sh.contact_email||'';
        var defNaam=t2sh.contact_naam||'';
        var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
        var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','mou-signhost-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
        mo.innerHTML='<div id="mou-signhost-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#9998; Verstuur via Signhost &mdash; '+esc(profLblSh.titel)+'</div>'
          +'<div class="field"><label for="mou-sh-naam">Naam ondertekenaar</label><input type="text" id="mou-sh-naam" value="'+esc(defNaam)+'" placeholder="Voor- en achternaam"></div>'
          +'<div class="field"><label for="mou-sh-email">E-mail ondertekenaar</label><input type="email" id="mou-sh-email" value="'+esc(defEmail)+'" placeholder="E-mailadres"></div>'
          +'<div id="mou-sh-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
          +'<div style="display:flex;gap:8px;justify-content:flex-end">'
          +'<button class="btn-ghost" id="mou-sh-ann">Annuleren</button>'
          +'<button class="btn" id="mou-sh-ok" style="background:var(--teal)">&#9998; Verstuur via Signhost</button>'
          +'</div>';
        ov.appendChild(mo);document.body.appendChild(ov);
        ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
        document.getElementById('mou-sh-ann').onclick=function(){document.body.removeChild(ov);};
        document.getElementById('mou-sh-ok').onclick=async function(){
          var btn=this;btn.disabled=true;btn.textContent='Versturen...';
          var naam=document.getElementById('mou-sh-naam').value.trim();
          var email=document.getElementById('mou-sh-email').value.trim();
          var errEl=document.getElementById('mou-sh-err');
          if(!email){errEl.style.display='block';errEl.textContent='E-mail verplicht';btn.disabled=false;btn.textContent='Verstuur';return;}
          // Zelfde twee veiligheidschecks als de legacy bgDoc()-Signhost-flow (Wwft-cliëntacceptatie
          // + resterende placeholders) — bewust ook hier, anders is dit een zwakkere versie dan wat
          // NDA/BEM/Excl al hadden.
          var shPh=resterendePlaceholders(tekst);
          if(!(S.traject&&S.traject.clientacceptatie_getoetst) && !confirm('Cliëntacceptatie is voor dit traject nog niet als getoetst gemarkeerd (Wwft / AV art. 4). Toch via Signhost versturen?')){ btn.disabled=false; btn.textContent='Verstuur'; return; }
          if(shPh.length && !confirm('Let op: er staan nog '+shPh.length+' oningevulde plek'+(shPh.length===1?'':'ken')+' in het document:\n\n'+shPh.slice(0,12).join('\n')+'\n\nToch via Signhost versturen?')){ btn.disabled=false; btn.textContent='Verstuur'; return; }
          // tos_document_id meegeven (19 sep 2026) zodat de backend na een geslaagde verzending het
          // juiste tos_document naar status 'verstuurd' kan zetten — anders blokkeert een latere
          // "Buiten Signhost om getekend"-actie ten onrechte.
          var r=await fetch(WORKER+'/mna/signhost/stuur',{method:'POST',
            headers:{'Content-Type':'application/json','x-tussen-key':S.code},
            body:JSON.stringify({code:S.traject.id,doc_type:_mouProfile.toLowerCase(),ondertekenaar_naam:naam,ondertekenaar_email:email,doc_tekst:tekst,tos_document_id:_mouDocId})});
          var rd=await r.json();
          if(rd.ok){
            document.body.removeChild(ov);
            toast('&#10003; '+profLblSh.kort+' verstuurd via Signhost naar '+email,'ok',5000);
            bgMouRender();
          } else { errEl.style.display='block'; errEl.textContent=rd.error||'Fout'; btn.disabled=false; btn.textContent='Verstuur'; }
        };
      };
      // Buiten Signhost om getekend — hergebruikt /mna/teken ongewijzigd (zelfde endpoint dat de
      // koper/verkoper-eigen "Akkoord & onderteken"-knop in mna/06 en de Signhost-webhook al gebruiken
      // — dus dezelfde loi_getekend/nda_getekend-vlag, geen los tweede statusveld).
      var hgBtn=document.getElementById('mou-handmatig-getekend'); if(hgBtn)hgBtn.onclick=function(){
        var profLblHg=mouProfLabel();
        var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
        var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','mou-hg-modal-titel');mo.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:400px;width:100%;box-shadow:0 8px 40px rgba(0,0,0,.25)';
        mo.innerHTML='<div id="mou-hg-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:1rem">&#128221; Buiten Signhost om getekend &mdash; '+esc(profLblHg.titel)+'</div>'
          +'<div class="field"><label for="mou-hg-naam">Naam van degene die getekend heeft</label><input type="text" id="mou-hg-naam"></div>'
          +eigenPdfBewijsHtml('mou-hg-bewijs')
          +'<div id="mou-hg-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'
          +'<div style="display:flex;gap:8px;justify-content:flex-end">'
          +'<button class="btn-ghost" id="mou-hg-ann">Annuleren</button>'
          +'<button class="btn" id="mou-hg-ok">Vastleggen</button>'
          +'</div>';
        ov.appendChild(mo);document.body.appendChild(ov);
        ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
        document.getElementById('mou-hg-ann').onclick=function(){document.body.removeChild(ov);};
        var naamInput=document.getElementById('mou-hg-naam');
        naamInput.focus();
        var mouHgBewijsStaat={base64:null,naam:null,mime:null};
        wireEigenPdf('mou-hg-bewijs',mouHgBewijsStaat,null);
        document.getElementById('mou-hg-ok').onclick=async function(){
          var naam=naamInput.value.trim();
          var errEl=document.getElementById('mou-hg-err');
          if(!naam){errEl.style.display='block';errEl.textContent='Naam verplicht';return;}
          if(window.KVM_TESTONDERTEKENEN&&KVM_TESTONDERTEKENEN.actief()&&!(await KVM_TESTONDERTEKENEN.vraag()))return; // KVM-066: testomgeving, annuleren legt niets vast
          var btn=this;btn.disabled=true;btn.textContent='Vastleggen...';
          var mouHgPayload={code:S.code,document:_mouProfile.toLowerCase(),naam:naam};
          if(mouHgBewijsStaat.base64){mouHgPayload.eigen_pdf_base64=mouHgBewijsStaat.base64;mouHgPayload.eigen_pdf_naam=mouHgBewijsStaat.naam;mouHgPayload.eigen_pdf_mime=mouHgBewijsStaat.mime;}
          var r=await fetch(WORKER+'/mna/teken',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(mouHgPayload)}).then(function(x){return x.json();}).catch(function(){return{};});
          if(r.ok){
            document.body.removeChild(ov);
            toast('Vastgelegd: '+profLblHg.kort+' getekend door '+naam+hgBewijsToastSuffix(mouHgBewijsStaat,r),mouHgBewijsStaat.base64&&!r.bewijs_opgeslagen?'err':'ok',mouHgBewijsStaat.base64&&!r.bewijs_opgeslagen?8000:4000);
            // Bugfix 19 sep 2026 (kernflow-review): zelfde stale-documentflow-kaart-bug als de bgDoc-
            // varianten hierboven — refreshData() (bestaande "Ververs"-functie) haalt S.traject opnieuw
            // op en rendert de hele app opnieuw (inclusief dit MOU/LOI/NDA-composerpaneel), dus de
            // losse bgMouRender()-aanroep hieronder is niet meer nodig.
            await refreshData();
          } else { errEl.style.display='block'; errEl.textContent=r.error||'Onbekende fout'; btn.disabled=false; btn.textContent='Vastleggen'; }
        };
      };
      return;
    }
    out.querySelectorAll('.mou-menu-chk').forEach(function(chk){ chk.onchange=async function(){
      var bid=chk.getAttribute('data-block');
      var r=chk.checked
        ? await bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/component',{block_id:bid})
        : await (async function(){ // eerst instance-id opzoeken
            var g=await bgMouApi('GET','/document/'+encodeURIComponent(_mouDocId));
            var inst=(g.json.componenten||[]).find(function(c){return c.block_id===bid&&c.instance_status==='ACTIVE';});
            if(!inst)return {ok:false,json:{error:'niet gevonden'}};
            return bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/component/'+encodeURIComponent(inst.instance_id)+'/verwijder');
          })();
      if(r.ok&&r.json.ok){ toast(chk.checked?'Onderdeel toegevoegd':'Onderdeel verwijderd','ok'); bgMouRender(); }
      else { toast((r.json&&r.json.error)||'Actie mislukt','err'); chk.checked=!chk.checked; }
    };});
    // data-orig = de opgeslagen (server)waarde: bgMouConceptenToepassen() zet concepten pas ná deze
    // wiring terug, zodat een teruggezet concept nog steeds als gewijzigd telt.
    out.querySelectorAll('.mou-dv,.mou-text').forEach(function(el){
      el.setAttribute('data-orig',el.value);
      el.oninput=function(){ bgMouConceptInvoer(el); };
    });
    out.querySelectorAll('.mou-dv').forEach(function(inp){
      inp.onblur=function(){
        if(_mouHertekent)return; // blur door onze eigen hertekening, niet door de gebruiker
        if(inp.value===inp.getAttribute('data-orig'))return;
        var dvo={}; dvo[inp.getAttribute('data-k')]=inp.value;
        return bgMouConceptOpslaan(inp,{data_values:dvo},function(j){ return 'Veld opgeslagen'+(j.review_vervallen?' — aftekening vervallen':'')+(j.divergentie?' — let op: afwijking':''); });
      };
    });
    out.querySelectorAll('.mou-text-save').forEach(function(btn){ btn.onclick=function(){
      var ta=out.querySelector('textarea.mou-text[data-iid="'+btn.getAttribute('data-iid')+'"]'); if(!ta)return;
      return bgMouConceptOpslaan(ta,{text:ta.value},function(j){ return 'Tekst opgeslagen'+(j.review_vervallen?' — aftekening vervallen':''); });
    };});
    out.querySelectorAll('.mou-concept').forEach(function(btn){ btn.onclick=async function(){
      // Niet-opgeslagen tekst gaat vóór: anders zou het teruggezette concept het AI-resultaat op het
      // scherm verbergen. Geen AI-aanroep zolang er onopgeslagen tekst in dit onderdeel staat.
      var tc=bgMouConceptDoc(S.code,_mouDocId,false);
      if(tc&&tc[JSON.stringify(['tekst',btn.getAttribute('data-iid')||'',''])]){ toast('Dit onderdeel heeft niet-opgeslagen tekst. Sla die eerst op of zet de tekst terug; er is geen AI-concept gevraagd.','err',6000); return; }
      btn.disabled=true; btn.textContent='AI bezig…';
      var r=await bgMouApi('POST','/component/'+encodeURIComponent(btn.getAttribute('data-iid'))+'/concept',{});
      if(r.ok&&r.json.ok){ toast('AI-concept ingevuld — controleer en laat aftekenen','ok'); bgMouRender(); }
      else { toast((r.json&&r.json.error)||'AI-concept mislukt','err'); btn.disabled=false; btn.textContent='🤖 AI-concept'; }
    };});
    out.querySelectorAll('.mou-rev').forEach(function(btn){ btn.onclick=async function(){
      var act=btn.getAttribute('data-act'), iid=btn.getAttribute('data-iid');
      if(act==='intrekken'){
        var r0=await bgMouApi('POST','/component/'+encodeURIComponent(iid)+'/review',{actie:'intrekken'});
        if(r0.ok&&r0.json.ok){ toast('Aftekening ingetrokken','ok'); bgMouRender(); } else toast((r0.json&&r0.json.error)||'Mislukt','err');
        return;
      }
      var naam=prompt('Naam van de beoordelaar (leeg = jijzelf, als eigen controle):','');
      if(naam===null)return;
      var hoed=naam?(prompt('Hoedanigheid (bijv. advocaat, RB, Register Valuator):','')||''):'';
      await bgMouApi('POST','/component/'+encodeURIComponent(iid)+'/review',{actie:'aanvragen'});
      var r=await bgMouApi('POST','/component/'+encodeURIComponent(iid)+'/review',{actie:'goedkeuren',naam:naam||'',hoedanigheid:hoed});
      if(r.ok&&r.json.ok){ toast('Onderdeel afgetekend','ok'); bgMouRender(); }
      else toast((r.json&&r.json.error)||'Aftekenen mislukt','err');
    };});
    out.querySelectorAll('.mou-rev-all').forEach(function(btn){ btn.onclick=async function(){
      var dom=btn.getAttribute('data-dom')||'';
      var wat=dom==='LEGAL'?'alle juridische onderdelen':dom==='TAX'?'alle fiscale onderdelen':dom==='VALUATION'?'alle cijfer-onderdelen':'het hele document';
      if(!confirm('U tekent hiermee '+wat+' in één keer af. Onderliggend blijft het per onderdeel geregistreerd, zodat een latere wijziging aan één onderdeel alleen díé aftekening laat vervallen. Doorgaan?'))return;
      var naam=prompt('Naam van de beoordelaar (leeg = uzelf, als eigen controle):','');
      if(naam===null)return;
      var hoed=naam?(prompt('Hoedanigheid (bijv. advocaat, RB, Register Valuator):','')||''):'';
      btn.disabled=true; btn.textContent='Bezig…';
      var r=await bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/review-alles',{naam:naam||'',hoedanigheid:hoed,domein:dom||undefined});
      if(r.ok&&r.json.ok){ toast(r.json.afgetekend+' onderdeel'+(r.json.afgetekend===1?'':'en')+' afgetekend','ok'); bgMouRender(); }
      else { toast((r.json&&r.json.error)||'Aftekenen mislukt','err'); bgMouRender(); }
    };});
    var poolOpen=document.getElementById('mou-pool-open');
    if(poolOpen)poolOpen.onclick=function(e){ e.preventDefault(); bgMouPoolPaneel(); };
    out.querySelectorAll('.mou-eis').forEach(function(chk){ chk.onchange=async function(){
      var body={}; body[chk.getAttribute('data-dom')]=chk.checked?'vereist':'uit';
      if(!chk.checked&&!confirm('Beoordeling voor "'+chk.getAttribute('data-dom')+'" uitzetten? Dit wordt gelogd en op het document vermeld.')){ chk.checked=true; return; }
      var r=await bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/setting',body);
      if(r.ok&&r.json.ok){ toast('Instelling opgeslagen','ok'); bgMouRender(); } else { toast((r.json&&r.json.error)||'Mislukt','err'); chk.checked=!chk.checked; }
    };});
    var fb=document.getElementById('mou-finaliseer'); if(fb)fb.onclick=async function(){
      var nOnopg=Object.keys(bgMouConceptDoc(S.code,_mouDocId,false)||{}).length;
      if(!confirm((nOnopg?'Let op: niet-opgeslagen wijzigingen ('+nOnopg+') worden niet meegenomen en vervallen na finaliseren.\n\n':'')+'Het document finaliseren? Daarna kan niets meer worden gewijzigd.'))return;
      fb.disabled=true; fb.textContent='Finaliseren…';
      var r=await bgMouApi('POST','/document/'+encodeURIComponent(_mouDocId)+'/finaliseer',{});
      if(r.ok&&r.json.ok){ toast('Gefinaliseerd — manifest weggeschreven','ok'); bgMouRender(); }
      else if(r.ok&&r.json&&r.json.ok===false){ toast('Nog niet klaar: '+((r.json.blockers||[]).length)+' punt(en) open','info'); bgMouRender(); }
      else { toast((r.json&&r.json.error)||'Finaliseren mislukt','err'); fb.disabled=false; fb.textContent='Finaliseer & exporteer'; }
    };
  }

  // Risicoraamwerk (SWOT/PESTEL/Porter) — P3 uit de zesde heraudit (19 aug 2026). Zelfde
  // "toon bestaande versie eerst, genereer alleen op verzoek"-patroon als bgToonOfGenereerDoc
  // (NDA/LoI/BEM/Excl): een generatie die je alleen bekijkt mag niet stilzwijgend verdwijnen.
  var RR_LABELS={sterktes:'Sterktes',zwaktes:'Zwaktes',kansen:'Kansen',bedreigingen:'Bedreigingen',
    politiek:'Politiek',economisch:'Economisch',sociaal:'Sociaal-cultureel',technologisch:'Technologisch',ecologisch:'Ecologisch/duurzaamheid',juridisch:'Juridisch/regelgeving',
    concurrentie_bestaand:'Concurrentie tussen bestaande spelers',dreiging_nieuwkomers:'Dreiging van nieuwkomers',onderhandelingsmacht_leveranciers:'Onderhandelingsmacht leveranciers',onderhandelingsmacht_afnemers:'Onderhandelingsmacht afnemers',dreiging_substituten:'Dreiging van substituten'};
  function renderRisicoraamwerk(d){
    var swot=d.swot||{},pestel=d.pestel||{},porter=d.porter||{};
    var html='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem">'
      +'<div style="font-size:11px;font-weight:600;color:#4a6ea0;text-transform:uppercase;letter-spacing:.1em">Risicoraamwerk</div>'
      +'<button id="rr-nieuw" class="btn-outline" style="font-size:12px;padding:6px 14px">&#8635; Opnieuw genereren</button>'
      +'</div>'
      +'<div style="font-size:12px;color:var(--gold-dark);background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:.5rem .75rem;margin-bottom:.85rem;line-height:1.5">&#129302; AI-gegenereerd (bèta), gebaseerd uitsluitend op de al ingevulde DD-data en beoordelingen van dit traject — geen extern marktonderzoek. Controleer vóór gebruik richting een tegenpartij.</div>';
    // N-149: gemaakt vóór de laatste wijziging van de financiële brongegevens = verouderd (met datum, niets automatisch).
    if(typeof verouderdMelding==='function')html+=verouderdMelding(d.updated_at,d.financieel_gewijzigd_op,'dit risicoraamwerk');
    if(d.onvoldoende_data_voor&&d.onvoldoende_data_voor.length){
      html+='<div style="font-size:12px;color:var(--red);margin-bottom:.85rem">&#9888; Onvoldoende brondata voor: '+d.onvoldoende_data_voor.map(esc).join(', ')+'</div>';
    }
    html+='<div style="font-size:12px;font-weight:600;color:var(--head);margin:.75rem 0 .4rem">SWOT</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">'
      +['sterktes','zwaktes','kansen','bedreigingen'].map(function(k){
        return '<div style="background:var(--card);border-radius:6px;padding:.6rem .75rem"><div style="font-size:11px;font-weight:600;color:var(--muted);margin-bottom:.3rem">'+RR_LABELS[k]+'</div>'
          +'<ul style="margin:0;padding-left:1.1rem;font-size:12px;color:var(--sub)">'+(swot[k]||[]).map(function(p){return '<li style="margin:2px 0">'+esc(p)+'</li>';}).join('')+'</ul></div>';
      }).join('')
      +'</div>';
    html+='<div style="font-size:12px;font-weight:600;color:var(--head);margin:1rem 0 .4rem">PESTEL</div>'
      +['politiek','economisch','sociaal','technologisch','ecologisch','juridisch'].map(function(k){
        return pestel[k]?('<div style="font-size:12px;color:var(--sub);padding:4px 0"><strong>'+RR_LABELS[k]+':</strong> '+esc(pestel[k])+'</div>'):'';
      }).join('');
    html+='<div style="font-size:12px;font-weight:600;color:var(--head);margin:1rem 0 .4rem">Porter\'s Five Forces</div>'
      +['concurrentie_bestaand','dreiging_nieuwkomers','onderhandelingsmacht_leveranciers','onderhandelingsmacht_afnemers','dreiging_substituten'].map(function(k){
        return porter[k]?('<div style="font-size:12px;color:var(--sub);padding:4px 0"><strong>'+RR_LABELS[k]+':</strong> '+esc(porter[k])+'</div>'):'';
      }).join('');
    if(d.updated_at) html+='<div style="font-size:11px;color:var(--muted);margin-top:.75rem">Gegenereerd: '+new Date(d.updated_at).toLocaleString('nl-NL')+'</div>';
    html+='</div>';
    return html;
  }
  async function genereerRisicoraamwerk(out){
    toast('⚙️ Bezig met genereren: Risicoraamwerk (SWOT/PESTEL/Porter)...','info',4000);
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--muted)">Genereren... (meestal binnen een minuut, bij een uitgebreid dossier soms langer)</div>';
    // ACCEPT-013 (30-11-2026): de backend doet zo nodig één cijfer-herstelronde (tweede AI-aanroep); ruimere wachttijd.
    var r=await fetchMetTimeout(WORKER+'/mna/risicoraamwerk/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code})},300000).then(function(x){return x.json();}).catch(function(){return{error:'Genereren duurde te lang of de verbinding viel weg. Probeer het opnieuw.'};});
    if(!r.ok){toast('Genereren van Risicoraamwerk is mislukt','err');out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem"><div style="color:var(--red);margin-bottom:.75rem">Genereren mislukt: '+esc(r.error||'onbekende fout')+'</div><div style="display:flex;gap:8px"><button class="btn btn-sm" id="rr-err-opnieuw" style="background:#8a5a00">Opnieuw proberen</button><button class="btn-ghost btn-sm" id="rr-err-sluit">Sluiten</button></div></div>';
      document.getElementById('rr-err-opnieuw').onclick=function(){genereerRisicoraamwerk(out);};
      document.getElementById('rr-err-sluit').onclick=function(){out.style.display='none';};
      return;}
    toast('✓ Risicoraamwerk is gegenereerd','ok');
    out.innerHTML=renderRisicoraamwerk(r);
    var nieuwBtn=document.getElementById('rr-nieuw');
    if(nieuwBtn)nieuwBtn.onclick=function(){genereerRisicoraamwerk(out);};
  }
  async function toonRisicoraamwerkModal(){
    var out=document.getElementById('bg-doc-out');out.style.display='block';
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--muted)">Laden...</div>';
    var docOutEl=document.getElementById('bg-doc-out');
    bgToonUitvoer(docOutEl);
    var d=await fetch(WORKER+'/mna/risicoraamwerk/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
    if(d.ok&&d.bestaat){
      out.innerHTML=renderRisicoraamwerk(d);
      var nieuwBtn=document.getElementById('rr-nieuw');
      if(nieuwBtn)nieuwBtn.onclick=function(){genereerRisicoraamwerk(out);};
    }else{
      await genereerRisicoraamwerk(out);
    }
  }

  async function toonTeaserModal(){
    var out=document.getElementById('bg-teaser-out');out.style.display='block';
    var t2=S.traject||{};
    function renderTeaser(tekst,status){
      out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--teal);text-transform:uppercase;letter-spacing:.1em;margin-bottom:.75rem">&#128226; Teaser'+(status?' &mdash; '+esc(status):'')+'</div>'
        +'<textarea id="teaser-txt" rows="8" style="width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:9px 11px;color:var(--sub);resize:vertical;outline:none">'+esc(tekst||'')+'</textarea>'
        +'<div style="font-size:11px;color:var(--muted);margin-top:6px">Anoniem, circa 200-250 woorden, geen bedrijfsnaam. Controleer altijd zelf op onbedoeld identificerende details vóór verspreiding.</div>'
        +'<div style="display:flex;gap:8px;margin-top:.75rem;flex-wrap:wrap">'
        +'<button class="btn" id="teaser-opslaan-btn" style="background:var(--teal)" title="Bewaart de tekst bij dit traject — later terug te vinden via &quot;Teaser bekijken/bewerken&quot;. Er wordt geen bestand gedownload.">Opslaan</button>'
        +'<button class="btn-ghost" id="teaser-print-btn" style="font-size:12px;padding:6px 14px">&#128196; Print / PDF</button>'
        +'<button class="btn-outline btn-sm" id="teaser-nieuw-btn">&#8635; Opnieuw genereren</button>'
        +'<button class="btn-ghost" id="teaser-sluit-btn" style="margin-left:auto">Sluiten</button>'
        +'</div>'
        // Verzendflow (22 sep 2026, categorie C — informatief, geen reviewcyclus): de teaser gaat naar
        // een zelf-gekozen prospect, niet naar de vaste verkoper-/koper-adressen van het traject —
        // vandaar een vrij invulbaar e-mailveld i.p.v. de vaste to-lijst die BEM/NDA/etc. gebruiken.
        +'<div style="margin-top:.75rem;padding-top:.75rem;border-top:1px dashed var(--border2)">'
        +'<label for="teaser-email-naar" style="display:block;font-size:12px;color:var(--muted);margin-bottom:3px">Verstuur naar (e-mailadres van de geïnteresseerde partij)</label>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
        +'<input type="email" id="teaser-email-naar" placeholder="naam@voorbeeld.nl" style="flex:1;min-width:200px;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:8px 11px;color:var(--sub);outline:none">'
        +'<button class="btn" id="teaser-email-btn" style="background:var(--teal)">&#9993; Verstuur</button>'
        +'</div>'
        // #52 visuele teaser: de pdf krijgt geanonimiseerde grafieken (bandbreedtes, index-trend, sectorillustratie).
        // Verzenden kan pas na een voorbeeld van exact deze tekst, een groene herleidbaarheidscontrole en je akkoord.
        +'<div style="margin-top:.6rem;display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
        +'<button class="btn-outline btn-sm" id="teaser-voorbeeld-btn">&#128202; Voorbeeld met grafieken</button>'
        +'<span id="teaser-voorbeeld-link"></span></div>'
        +'<div id="teaser-controle" style="font-size:12px;margin-top:.5rem"></div>'
        +'<label style="display:flex;gap:6px;align-items:flex-start;font-size:12px;color:var(--sub);margin-top:.5rem"><input type="checkbox" id="teaser-akkoord" disabled> <span>Ik heb het voorbeeld met grafieken bekeken en ga akkoord met verzending.</span></label>'
        +'</div></div>';
      document.getElementById('teaser-sluit-btn').onclick=function(){out.style.display='none';};
      document.getElementById('teaser-print-btn').onclick=function(){
        printDoc(document.getElementById('teaser-txt').value||'', 'Teaser', 'teaser');
      };
      document.getElementById('teaser-opslaan-btn').onclick=async function(){
        var btn=this;btn.disabled=true;btn.textContent='Bezig...';
        var tekstNu=document.getElementById('teaser-txt').value;
        var r=await fetch(WORKER+'/mna/teaser/opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,tekst:tekstNu})}).then(function(x){return x.json();}).catch(function(){return{};});
        if(r.ok){toast('Teaser opgeslagen.','ok');t2.teaser_tekst=tekstNu;}
        else{toast(r.error||'Opslaan mislukt.','err');}
        btn.disabled=false;btn.textContent='Opslaan';
      };
      document.getElementById('teaser-nieuw-btn').onclick=function(){genereerTeaser();};
      var voorbeeldVan=null;
      function teaserResetAkkoord(){var a=document.getElementById('teaser-akkoord');if(a){a.checked=false;a.disabled=true;}voorbeeldVan=null;document.getElementById('teaser-voorbeeld-link').innerHTML='';document.getElementById('teaser-controle').innerHTML='';}
      document.getElementById('teaser-txt').addEventListener('input',teaserResetAkkoord);
      function teaserTreffersHtml(tr){return '<div style="color:var(--red)">Mogelijk herleidbaar, pas de tekst aan:</div><ul style="margin:.25rem 0 0 1.2rem">'+(tr||[]).map(function(t){return '<li>'+esc(t.soort)+': '+esc(t.waarde)+'</li>';}).join('')+'</ul>';}
      document.getElementById('teaser-voorbeeld-btn').onclick=async function(){
        var btn=this;var tekstNu=document.getElementById('teaser-txt').value;
        teaserResetAkkoord();btn.disabled=true;btn.textContent='Voorbeeld maken...';
        var r=await fetchMetTimeout(WORKER+'/mna/teaser/voorbeeld',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,teaser_tekst:tekstNu})},90000).then(function(x){return x.json();}).catch(function(){return{error:'Verbindingsfout.'};});
        btn.disabled=false;btn.innerHTML='&#128202; Voorbeeld met grafieken';
        if(document.getElementById('teaser-txt').value!==tekstNu)return;
        var ctl=document.getElementById('teaser-controle');
        if(r.ok&&r.pdf_base64){
          var bin=atob(r.pdf_base64),buf=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
          var url=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}));
          document.getElementById('teaser-voorbeeld-link').innerHTML='<a href="'+url+'" target="_blank" rel="noopener" download="Teaser_voorbeeld.pdf">Voorbeeld-pdf openen</a>';
        }
        if(r.controle&&r.controle.ok){ctl.innerHTML='<span style="color:var(--teal)">&#10003; Herleidbaarheidscontrole: geen exacte bedragen, namen of plaatsnamen gevonden.</span>';if(r.ok){voorbeeldVan=tekstNu;document.getElementById('teaser-akkoord').disabled=false;}}
        else if(r.controle){ctl.innerHTML=teaserTreffersHtml(r.controle.treffers);}
        if(!r.ok){toast('Fout: '+(r.error||'onbekend'),'err');}
      };
      document.getElementById('teaser-email-btn').onclick=async function(){
        var btn=this;
        var naarAdres=(document.getElementById('teaser-email-naar').value||'').trim();
        if(!naarAdres||naarAdres.indexOf('@')<0){toast('Vul een geldig e-mailadres in.','err');return;}
        var tekstNu=document.getElementById('teaser-txt').value;
        if(voorbeeldVan!==tekstNu||!document.getElementById('teaser-akkoord').checked){toast('Maak eerst een voorbeeld met grafieken van deze tekst en vink je akkoord aan.','err');return;}
        btn.disabled=true;btn.textContent='Versturen...';
        var r=await fetchMetTimeout(WORKER+'/mna/teaser/email',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,teaser_tekst:tekstNu,to:[naarAdres],akkoord_visueel:true})},30000).then(function(x){return x.json();}).catch(function(){return{error:'Verbindingsfout.'};});
        if(r.ok){toast(mailVerzendLabel(r)?('Teaser: '+mailVerzendLabel(r)+'.'):('Teaser verstuurd naar '+naarAdres+'.'),'ok');document.getElementById('teaser-email-naar').value='';}
        else{if(r.code==='HERLEIDBAAR'){document.getElementById('teaser-controle').innerHTML=teaserTreffersHtml(r.treffers);teaserResetAkkoord();document.getElementById('teaser-controle').innerHTML=teaserTreffersHtml(r.treffers);}toast('Fout: '+(r.error||'onbekend'),'err');}
        btn.disabled=false;btn.textContent='✉ Verstuur';
      };
    }
    async function genereerTeaser(){
      out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--muted)">Genereren...</div>';
      var r=await fetchMetTimeout(WORKER+'/mna/teaser/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code})},180000).then(function(x){return x.json();}).catch(function(){return{error:'Genereren duurde te lang of de verbinding viel weg. Probeer het opnieuw.'};});
      if(r.ok){t2.teaser_tekst=r.teaser_tekst;renderTeaser(r.teaser_tekst,'nieuw gegenereerd');}
      else{out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--red)">'+esc(r.error||'Genereren mislukt.')+'</div>';}
    }
    var docOutEl=document.getElementById('bg-teaser-out');
    bgToonUitvoer(docOutEl);
    if(t2.teaser_tekst){renderTeaser(t2.teaser_tekst,t2.teaser_status||'');}
    else{await genereerTeaser();}
  }

// ── ACCEPT-018 (30-11-2026, regie bij de adviseur): hoofdstukken van het IM kiezen en ordenen. De keuze geldt voor de
// volgende generatie (Opnieuw genereren); per traject onthouden in deze browser. Server bepaalt wat beschikbaar is.
window.VM_KEUZE = { info: null, keuze: null, code: null };
window.vmKeuzeSleutel = function () { return 'kvm-im-keuze-' + (S.code || ''); }
window.vmKeuzeLaad = function () { if (window.VM_KEUZE.code === S.code) return; window.VM_KEUZE.code = S.code; window.VM_KEUZE.info = null; try { var v = JSON.parse(localStorage.getItem(window.vmKeuzeSleutel()) || 'null'); window.VM_KEUZE.keuze = Array.isArray(v) ? v : null; } catch (e) { window.VM_KEUZE.keuze = null; } }
window.vmKeuzeBewaar = function () { try { if (window.VM_KEUZE.keuze) localStorage.setItem(window.vmKeuzeSleutel(), JSON.stringify(window.VM_KEUZE.keuze)); else localStorage.removeItem(window.vmKeuzeSleutel()); } catch (e) {} }
window.vmKeuzeUitDom = function () { var r = document.querySelectorAll('#vm-keuze-lijst [data-hid]'), k = []; for (var i = 0; i < r.length; i++) { var c = r[i].querySelector('input'); if (c && c.checked) k.push(r[i].getAttribute('data-hid')); } window.VM_KEUZE.keuze = k; window.vmKeuzeBewaar(); var t = document.getElementById('vm-keuze-telling'); if (t) t.textContent = k.length + ' gekozen'; }
window.vmKeuzeSchuif = function (id, d) { var el = document.querySelector('#vm-keuze-lijst [data-hid="' + id + '"]'); if (!el) return; var n = d < 0 ? el.previousElementSibling : el.nextElementSibling; if (!n) return; if (d < 0) el.parentNode.insertBefore(el, n); else el.parentNode.insertBefore(n, el); window.vmKeuzeUitDom(); }
window.vmKeuzePreset = function (naam) { var info = window.VM_KEUZE.info; if (!info) return; var set = (info.standaardselecties || {})[naam] || []; var r = document.querySelectorAll('#vm-keuze-lijst [data-hid]'); for (var i = 0; i < r.length; i++) { var c = r[i].querySelector('input'); if (c) c.checked = set.indexOf(r[i].getAttribute('data-hid')) >= 0; } window.vmKeuzeUitDom(); }
window.vmKeuzeHtml = function () {
  var info = window.VM_KEUZE.info; if (!info || !info.beschikbaar) return '';
  var volgorde = (window.VM_KEUZE.keuze || []).slice(); info.beschikbaar.forEach(function (b) { if (volgorde.indexOf(b.id) < 0) volgorde.push(b.id); });
  var aan = window.VM_KEUZE.keuze ? window.VM_KEUZE.keuze : info.beschikbaar.filter(function (b) { return b.heeft_gegevens; }).map(function (b) { return b.id; });
  var rij = function (id) { var b = info.beschikbaar.filter(function (x) { return x.id === id; })[0]; if (!b) return ''; return '<div data-hid="' + esc(b.id) + '" style="display:flex;align-items:center;gap:6px;padding:2px 0;font-size:12px"><label style="flex:1;display:flex;gap:6px;align-items:center"><input type="checkbox" onchange="window.vmKeuzeUitDom()"' + (aan.indexOf(b.id) >= 0 ? ' checked' : '') + '> ' + esc(b.kop) + (b.heeft_gegevens ? '' : ' <span style="color:var(--muted)">(nog geen gegevens, wordt overgeslagen)</span>') + '</label><button type="button" class="btn-ghost btn-sm" aria-label="Omhoog" onclick="window.vmKeuzeSchuif(\'' + esc(b.id) + '\',-1)">&#8593;</button><button type="button" class="btn-ghost btn-sm" aria-label="Omlaag" onclick="window.vmKeuzeSchuif(\'' + esc(b.id) + '\',1)">&#8595;</button></div>'; };
  return '<details style="margin:.5rem 0;padding:.5rem .75rem;border:1px solid var(--border);border-radius:var(--r)"><summary style="font-size:12px;font-weight:600;cursor:pointer">Hoofdstukken kiezen en ordenen <span id="vm-keuze-telling" style="font-weight:400;color:var(--muted)">' + aan.length + ' gekozen</span></summary>'
    + '<div style="font-size:11px;color:var(--muted);margin:.3rem 0">Jij bepaalt welke hoofdstukken in het memorandum komen en in welke volgorde. Klik daarna op Opnieuw genereren. Kerncijfers worden alleen opgenomen bij de gekozen hoofdstukken.</div>'
    + '<div style="display:flex;gap:6px;margin-bottom:.3rem"><button type="button" class="btn-ghost btn-sm" onclick="window.vmKeuzePreset(\'beknopt\')">Beknopt</button><button type="button" class="btn-ghost btn-sm" onclick="window.vmKeuzePreset(\'standaard\')">Standaard</button><button type="button" class="btn-ghost btn-sm" onclick="window.vmKeuzePreset(\'uitgebreid\')">Uitgebreid</button></div>'
    + '<div id="vm-keuze-lijst">' + volgorde.map(rij).join('') + '</div></details>';
}
  async function toonVerkoopmemoModal(){
    var out=document.getElementById('bg-verkoopmemo-out');out.style.display='block';
    var t2=S.traject||{};
    // B2 (14 okt 2026, productpunten 13/14/16): concept → definitief via de bestaande backendroutes van
    // worker/19b — /opslaan (concept, of expliciet nieuw_concept + definitief_sha256) en /definitief
    // (tekst_sha256 + vastgesteld_door + exact de opgeslagen tekst). Status, readiness en vaststelling
    // komen uitsluitend uit backendantwoorden; er is geen eigen frontendreadiness. Succes pas na ack
    // (2xx + ok:true). Een 409 of onbekende uitkomst (netwerk/time-out) behoudt de tekst en vereist
    // opnieuw lezen — nooit forceren. Late antwoorden raken alleen dezelfde sessie en hetzelfde traject
    // (S, S.code, S.traject) en tekenen alleen in de nog getoonde, laatst geopende weergave
    // (out._vmGen). Geen autosave, geen automatische vaststelling. Zie docs/document-output.md.
    var VM_DEF='definitief';
    var sessie=S,code=S.code,gen=(out._vmGen||0)+1;out._vmGen=gen;
    var bezig=false,verouderd=false,nieuwConcept=false;
    var readiness=null,defInfo=null,eigenTekst='',melding='',label='',defNaam='',internOntbrekend=null,redactie=null;
    function zelfdeSessie(){return S===sessie&&S.code===code&&(S.traject||t2)===t2;}
    function actueel(){return zelfdeSessie()&&out._vmGen===gen&&document.getElementById('bg-verkoopmemo-out')===out&&out.style.display!=='none';}
    function isDef(){return t2.verkoopmemorandum_status===VM_DEF;}
    function opgeslagen(){return String(t2.verkoopmemorandum_tekst||'').trim();}
    function editor(){var e=document.getElementById('verkoopmemo-txt');return e?String(e.value||''):'';}
    function titel(){return 'Verkoopmemorandum'+(t2.kantoor_naam?' — '+t2.kantoor_naam:'');}
    // #19 conceptbehoud (16 okt 2026): niet-opgeslagen invoer blijft binnen dezelfde sessie (S) en
    // hetzelfde traject (S.code) bewaard bij sluiten/heropenen en bij hertekening van de flow. Alleen in
    // het geheugen van het sessieobject (S._vmConcept), synchroon bij elke invoer: geen autosave, geen
    // browseropslag, geen serververzoek. Uitloggen vervangt S en wist het; een ander traject wist het.
    // 'basis' is de opgeslagen tekst (en status) waarop het concept rust; is die bij heropenen anders,
    // dan komt de eigen tekst apart als "Uw eigen tekst" — nooit over de opgeslagen of definitieve tekst.
    // 'verouderd' reist alleen mee met bewaarde eigen tekst; zonder concept blijft heropenen als voorheen.
    function conceptLeeg(b){return !b.tekst&&!b.eigen&&!b.nieuwConcept;}
    function bewaarConcept(){
      if(!actueel())return;
      var e=editor(),b={code:code,basis:opgeslagen(),status:t2.verkoopmemorandum_status||'',
        tekst:((!isDef()||nieuwConcept)&&e.trim()&&e.trim()!==opgeslagen())?e:'',eigen:eigenTekst,nieuwConcept:nieuwConcept,verouderd:verouderd,melding:verouderd?melding:''};
      S._vmConcept=conceptLeeg(b)?null:b;
    }
    // Na een opslaguitkomst, ook als de weergave intussen gesloten is: een ack ruimt alleen de
    // daadwerkelijk bevestigde tekst op (nieuwere invoer blijft); een fout bewaart 'verouderd'.
    function conceptNaOpslag(basisVoor,bevestigd,alsNieuw){
      var b=S._vmConcept;
      if(!b||b.code!==code||b.basis!==basisVoor)return;
      if(bevestigd!==null){
        if(b.tekst.trim()===bevestigd)b.tekst='';
        b.basis=bevestigd;b.status=t2.verkoopmemorandum_status||'';b.verouderd=false;b.melding='';
        if(alsNieuw)b.nieuwConcept=false;
      }else{b.verouderd=verouderd;b.melding=verouderd?melding:'';}
      if(conceptLeeg(b))S._vmConcept=null;
    }
    // Bij openen: geeft de te tonen eigen editortekst terug ('' = opgeslagen tekst tonen).
    function herstelConcept(){
      var b=S._vmConcept;
      if(!b)return '';
      if(b.code!==code){S._vmConcept=null;return '';}
      if(b.basis===opgeslagen()&&b.status===(t2.verkoopmemorandum_status||'')){
        eigenTekst=b.eigen||'';nieuwConcept=!!b.nieuwConcept&&isDef();verouderd=!!b.verouderd;melding=verouderd?b.melding:'';
        return (!isDef()||nieuwConcept)?b.tekst:'';
      }
      eigenTekst=(b.tekst&&b.tekst.trim()!==opgeslagen())?b.tekst:(b.eigen||'');
      return '';
    }
    // Zelfde SHA-256 (hex, kleine letters) als vmSha256 in worker/19b, over exact de opgeslagen tekst.
    function sha256(t){
      if(typeof crypto==='undefined'||!crypto||!crypto.subtle||typeof TextEncoder==='undefined')return Promise.reject(new Error('SHA-256 niet beschikbaar'));
      return crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return (x<16?'0':'')+x.toString(16);}).join('');});
    }
    // {http, ok, j}: netwerkfout/time-out → http 0; ongeldige JSON → j null en nooit ok.
    // #91 fase E / MASTER #96: toelichting bij een geweigerde opslag of vaststelling door de bronintegriteitscontrole.
    function vmFeitDetail(j){
      if(!j)return '';
      if(j.code==='FEITCONTROLE_AFWIJKING'&&Array.isArray(j.afwijkingen)&&j.afwijkingen.length)return ' Niet herleidbaar: '+j.afwijkingen.slice(0,12).map(function(a){return esc(a.fragment);}).join(', ')+(j.afwijkingen.length>12?' en meer':'')+'.';
      if((j.code==='FEITEN_VEROUDERD'||j.code==='FEITENBLOK_GEWIJZIGD')&&Array.isArray(j.koppen)&&j.koppen.length)return ' Betreft: '+j.koppen.map(function(k){return esc(k);}).join(', ')+'.';
      return '';
    }
    function leesAntw(p){
      return p.then(function(x){return x.json().then(function(j){return{http:x.status,ok:!!x.ok,j:(j&&typeof j==='object')?j:null};},function(){return{http:x.status,ok:false,j:null};});},function(){return{http:0,ok:false,j:null};});
    }
    function zetBezig(aan){
      bezig=aan;if(!actueel())return;
      ['verkoopmemo-opslaan-btn','verkoopmemo-def-btn','verkoopmemo-nieuwconcept-btn','verkoopmemo-nieuwconcept-ann','verkoopmemo-nieuw-btn','verkoopmemo-herlees-btn','verkoopmemo-eigen-terug-btn','verkoopmemo-kern-btn'].forEach(function(id){var b=document.getElementById(id);if(b)b.disabled=aan;});
    }

    function renderVerkoopmemo(tekst,status){
      label=status||'';
      var def=isDef()&&!nieuwConcept;
      var dis=bezig?' disabled':'';
      var kop=def?'DEFINITIEF'+(defInfo?' &middot; versie '+esc(String(defInfo.versie)):'')
        :'CONCEPT'+(nieuwConcept?' &middot; nieuwe conceptversie, nog niet opgeslagen':((label&&label!==VM_DEF)?' &middot; '+esc(label):''));
      var info=def
        ?(defInfo?'Vastgesteld door '+esc(defInfo.door||'onbekend')+(defInfo.op?' op '+esc(new Date(defInfo.op).toLocaleDateString('nl-NL')):'')+'. Deze tekst is vergrendeld; wijzigen kan alleen via een nieuwe conceptversie. Print / PDF zonder CONCEPT-watermerk.'
          :'Status volgens de server: definitief. Versie en controlegetal worden gecontroleerd; zolang dat niet gelukt is, krijgt Print / PDF het CONCEPT-watermerk.')
        :(nieuwConcept?'U bewerkt een nieuwe conceptversie. De definitieve versie'+(defInfo?' '+esc(String(defInfo.versie)):'')+' blijft ongewijzigd bewaard; pas na Opslaan en bevestiging door de server is het nieuwe concept vastgelegd.'
          :'Concept: Print / PDF krijgt het CONCEPT-watermerk. Alleen een definitief vastgestelde versie wordt zonder watermerk afgedrukt.'+(defInfo?' Laatste definitieve versie: '+esc(String(defInfo.versie))+' (blijft bewaard).':''));
      // #91 F4: het document zelf noemt nooit ontbrekende informatie; de begeleider ziet hier (alleen intern)
      // welke onderdelen zonder brongegevens zijn weggelaten, zodat hij gericht kan uitvragen.
      var rdLijst=(!def&&Array.isArray(internOntbrekend)&&internOntbrekend.length)?internOntbrekend.map(function(o){return esc((o&&o.onderdeel)||'')+((o&&o.reden)?' ('+esc(o.reden)+')':'');})
        :((!def&&readiness&&Array.isArray(readiness.warnings))?readiness.warnings.map(function(w){return esc((w&&w.reden)||'');}):[]);
      var rd=rdLijst.length
        ?'<div style="font-size:12px;color:#8a5a00;background:#fbf3e3;border:1px solid #e0b84c;border-radius:var(--r);padding:6px 10px;margin-bottom:.6rem">Alleen voor u zichtbaar, niet in het document: deze onderdelen zijn weggelaten omdat er geen brongegevens voor zijn. Vraag ze zo nodig aanvullend uit.<ul style="margin:.25rem 0 0 1.25rem">'+rdLijst.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul></div>':'';
      out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;color:#8a5a00;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.4rem">&#128220; Verkoopmemorandum &mdash; '+kop+'</div>'
        +'<div id="verkoopmemo-status" style="font-size:12px;color:var(--muted);margin-bottom:.6rem">'+info+'</div>'
        +(melding?'<div id="verkoopmemo-melding" role="alert" style="font-size:12px;color:var(--red);border:1px solid var(--red);border-radius:var(--r);padding:6px 10px;margin-bottom:.6rem">'+melding+' <button class="btn-outline btn-sm" id="verkoopmemo-herlees-btn"'+dis+'>&#8635; Opnieuw lezen</button></div>':'')
        +rd
        // #91 fase E v4: redactionele waarschuwingen (veldvervuiling, herhaalde zinnen) na generatie; geen blokkade.
        +((!def&&Array.isArray(redactie)&&redactie.length)?'<div style="font-size:12px;color:#8a5a00;background:#fbf3e3;border:1px solid #e0b84c;border-radius:var(--r);padding:6px 10px;margin-bottom:.6rem">Redactionele controle (alleen voor u zichtbaar): pas deze zinnen aan voordat u het memorandum vaststelt.<ul style="margin:.25rem 0 0 1.25rem">'+redactie.slice(0,10).map(function(w){return '<li>'+(w&&w.soort==='veldvervuiling'?'Letterlijk overgenomen veldwaarde ('+esc(w.woord||'')+'): ':'Herhaalde zin: ')+'&ldquo;'+esc((w&&w.zin)||'')+'&rdquo;</li>';}).join('')+'</ul></div>':'')
        +'<textarea id="verkoopmemo-txt" rows="16"'+(def?' readonly':'')+' style="width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:9px 11px;color:var(--sub);resize:vertical;outline:none">'+esc((def?opgeslagen():tekst)||'')+'</textarea>'
        +'<div style="font-size:11px;color:var(--muted);margin-top:6px">Bevat de bedrijfsnaam — controleer vóór verspreiding altijd of dit alleen naar de partij gaat die de NDA heeft getekend.'
        +((t2.verkoopmemorandum_nda_door&&!t2.nda_getekend)?(' <span style="color:var(--teal)">NDA-ondertekening bevestigd door '+esc(t2.verkoopmemorandum_nda_door)+(t2.verkoopmemorandum_nda_op?(' op '+new Date(t2.verkoopmemorandum_nda_op).toLocaleDateString('nl-NL')):'')+'.</span>'):'')
        +'</div>'
        // Eigen, niet-opgeslagen tekst na een 409/opnieuw lezen of geannuleerde conceptversie: blijft
        // zichtbaar en terug te zetten, wordt nooit stil weggegooid of automatisch opgeslagen.
        +(eigenTekst?'<div style="margin-top:.6rem"><label for="verkoopmemo-eigen-txt" style="display:block;font-size:12px;color:var(--muted);margin-bottom:3px">Uw eigen tekst (niet opgeslagen, niet vastgesteld)</label><textarea id="verkoopmemo-eigen-txt" rows="5" readonly style="width:100%;background:var(--bg);border:1.5px dashed var(--border2);border-radius:var(--r);font-size:12px;padding:8px 10px;color:var(--sub)">'+esc(eigenTekst)+'</textarea><button class="btn-ghost btn-sm" id="verkoopmemo-eigen-terug-btn"'+dis+'>'+(def?'Als nieuwe conceptversie openen':'Terugzetten in de editor')+'</button></div>':'')
        +(def||typeof window==='undefined'||!window.vmKeuzeHtml?'':window.vmKeuzeHtml())
        +'<div style="display:flex;gap:8px;margin-top:.75rem;flex-wrap:wrap">'
        +(def?'':'<button class="btn" id="verkoopmemo-opslaan-btn" style="background:#8a5a00"'+dis+' title="Bewaart de tekst bij dit traject — later terug te vinden via &quot;Verkoopmemorandum bekijken/bewerken&quot;. Er wordt geen bestand gedownload.">Opslaan</button>')
        +'<button class="btn-ghost" id="verkoopmemo-print-btn" style="font-size:12px;padding:6px 14px">&#128196; Print / PDF</button>'
        // #91 fase E: exact de PDF die een koper ontvangt (voorblad, disclaimer, inhoud, grafieken, huisstijl), en de
        // kerngegevens opnieuw uit de bron zetten (MASTER #96: feiten wijzigen bij de bron, niet in deze tekst).
        +'<button class="btn-ghost" id="verkoopmemo-pdf-btn" style="font-size:12px;padding:6px 14px" title="Toont het informatiememorandum zoals een koper het ontvangt, met grafieken uit de brongegevens.">&#128209; PDF zoals de koper hem ontvangt</button>'
        +(def?'':'<button class="btn-ghost btn-sm" id="verkoopmemo-kern-btn"'+dis+' title="Zet de secties met kerncijfers en kerngegevens opnieuw op basis van de actuele brongegevens. De verkoper moet daarna opnieuw akkoord geven.">&#8635; Kerngegevens vernieuwen</button>')
        +(def?'<button class="btn-outline btn-sm" id="verkoopmemo-nieuwconcept-btn"'+dis+'>&#9998; Nieuwe conceptversie</button>'
          :nieuwConcept?'<button class="btn-ghost btn-sm" id="verkoopmemo-nieuwconcept-ann"'+dis+'>Nieuwe conceptversie annuleren</button>'
          :'<button class="btn-outline btn-sm" id="verkoopmemo-nieuw-btn"'+dis+'>&#8635; Opnieuw genereren</button>')
        +'<button class="btn-ghost" id="verkoopmemo-sluit-btn" style="margin-left:auto">Sluiten</button>'
        +'</div>'
        // Vaststellen: expliciete handeling met naam + bevestiging, alleen op de opgeslagen tekst.
        +((def||nieuwConcept)?'':'<div style="margin-top:.75rem;padding-top:.75rem;border-top:1px dashed var(--border2)">'
          +'<div style="font-size:12px;color:var(--muted);margin-bottom:6px">Definitief vaststellen legt exact de <strong>opgeslagen</strong> tekst vast, met controlegetal, als expliciete handeling van u. Het is geen verzending en geen juridische goedkeuring. Daarna is de tekst vergrendeld; wijzigen kan via een nieuwe conceptversie.</div>'
          +'<label for="verkoopmemo-def-naam" style="display:block;font-size:12px;color:var(--muted);margin-bottom:3px">Vastgesteld door (uw naam)</label>'
          +'<input type="text" id="verkoopmemo-def-naam" maxlength="120" value="'+esc(defNaam)+'" placeholder="Voor- en achternaam" style="width:100%;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:8px 11px;color:var(--sub);outline:none;margin-bottom:6px">'
          +'<label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--sub);cursor:pointer;margin-bottom:6px"><input type="checkbox" id="verkoopmemo-def-chk" style="margin-top:2px"> Ik heb de opgeslagen tekst gecontroleerd en stel deze vast als definitieve versie.</label>'
          +'<button class="btn" id="verkoopmemo-def-btn" style="background:#1a7a5e"'+dis+'>&#10003; Definitief vaststellen</button>'
          +'</div>')
        // Verzendflow (22 sep 2026, categorie C — informatief, geen reviewcyclus). Voorgevuld met
        // koper_email indien al bekend (gemak), maar altijd vrij aan te passen — het verkoopmemo gaat
        // naar wie de NDA heeft getekend, niet per se naar een reeds geregistreerde koper. Bij een
        // definitief memorandum gaat exact de vastgestelde tekst mee (backend eist dat ook).
        +(nieuwConcept?'':'<div style="margin-top:.75rem;padding-top:.75rem;border-top:1px dashed var(--border2)">'
        +'<label for="verkoopmemo-email-naar" style="display:block;font-size:12px;color:var(--muted);margin-bottom:3px">Verstuur naar (e-mailadres van de NDA-ondertekenaar)</label>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
        +'<input type="email" id="verkoopmemo-email-naar" value="'+esc(t2.koper_email||'')+'" placeholder="naam@voorbeeld.nl" style="flex:1;min-width:200px;background:var(--bg);border:1.5px solid var(--border);border-radius:var(--r);font-family:\'IBM Plex Sans\',sans-serif;font-size:13px;padding:8px 11px;color:var(--sub);outline:none">'
        +'<button class="btn" id="verkoopmemo-email-btn" style="background:#8a5a00"'+(t2.nda_getekend?'':' disabled')+'>&#9993; Verstuur</button>'
        +'</div>'
        // #91 F4, aangescherpt 28-10-2026 (besluit Marcel): versturen kan alleen na een via het platform ondertekende NDA.
        +(t2.nda_getekend?'':'<div style="font-size:12px;color:var(--muted);margin-top:.5rem">Versturen kan pas nadat de ontvangende partij de geheimhoudingsverklaring (NDA) via het platform heeft ondertekend. Het concept kunt u wel al opstellen en met de verkoper beoordelen.</div>')
        +'</div>')
        // MASTER #91 F5: verkopersreview (mna/14) onder het memorandum.
        +'<div id="imr-bg"></div>'
        // MASTER #91 fase E v4: optionele bijlage kolommenbalans (mna/21).
        +'<div id="imbj-bg"></div>'
        +'</div>';
      if(typeof imrBgLaad==='function')imrBgLaad();
      if(typeof imbjLaad==='function')imbjLaad();
      document.getElementById('verkoopmemo-sluit-btn').onclick=function(){bewaarConcept();out.style.display='none';};
      document.getElementById('verkoopmemo-txt').oninput=bewaarConcept;
      bewaarConcept();
      var pdfb=document.getElementById('verkoopmemo-pdf-btn');
      if(pdfb)pdfb.onclick=async function(){
        if(editor().trim()!==opgeslagen()&&!confirm('De PDF toont de opgeslagen versie; uw niet-opgeslagen wijzigingen staan er niet in. Doorgaan?'))return;
        var w=window.open('','_blank');
        try{
          var r=await fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/pdf?code='+encodeURIComponent(S.code),{method:'GET',headers:{'x-tussen-key':S._bgKey||''}},180000);
          if(!r.ok){var jj=await r.json().catch(function(){return {};});if(w)w.close();toast(jj.error||'De PDF kon niet worden gemaakt.','err');return;}
          var url=URL.createObjectURL(await r.blob());
          if(w)w.location=url;else window.open(url,'_blank');
          setTimeout(function(){URL.revokeObjectURL(url);},120000);
        }catch(e){if(w)w.close();toast('De PDF kon niet worden gemaakt (verbinding of time-out).','err');}
      };
      var kernb=document.getElementById('verkoopmemo-kern-btn');
      if(kernb)kernb.onclick=async function(){
        if(bezig)return;
        if(editor().trim()!==opgeslagen()){toast('Sla eerst uw wijzigingen op; daarna kunt u de kerngegevens vernieuwen.','err');return;}
        if(!confirm('De secties met kerncijfers en kerngegevens worden opnieuw opgebouwd uit de actuele brongegevens. Een eerder akkoord van de verkoper vervalt. Doorgaan?'))return;
        zetBezig(true);
        var r=await leesAntw(fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/kerngegevens',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code})},30000));
        zetBezig(false);
        if(!actueel())return;
        var j=r.j||{};
        if(r.ok&&j.ok===true){
          if(j.gewijzigd){t2.verkoopmemorandum_tekst=j.verkoopmemorandum_tekst;t2.verkoopmemorandum_status='bewerkt';renderVerkoopmemo(j.verkoopmemorandum_tekst,'bewerkt');toast('Kerngegevens vernieuwd'+(Array.isArray(j.toegevoegd_feitenblokken)&&j.toegevoegd_feitenblokken.length?' (toegevoegd: '+j.toegevoegd_feitenblokken.join(', ')+')':'')+'. Laat de verkoper de nieuwe versie opnieuw beoordelen.');}
          else toast('De kerngegevens zijn al actueel.');
        }else toast(j.error||'Vernieuwen is niet gelukt.','err');
      };
      document.getElementById('verkoopmemo-print-btn').onclick=function(){
        // Zonder watermerk uitsluitend een bevestigd definitief memorandum waarvan het controlegetal
        // overeenkomt met de opgeslagen tekst; anders altijd CONCEPT.
        if(isDef()&&!nieuwConcept){
          if(defInfo&&defInfo.tekst===opgeslagen()){printDoc(opgeslagen(), titel()+' (definitieve versie '+defInfo.versie+')', 'memo_definitief');}
          else{toast('De vaststelling is (nog) niet gecontroleerd; het document wordt met CONCEPT-watermerk afgedrukt.','err');printDoc(opgeslagen(), titel(), 'memo');}
        }else{printDoc(editor(), titel(), 'memo');}
      };
      var ob=document.getElementById('verkoopmemo-opslaan-btn');
      if(ob)ob.onclick=async function(){
        if(bezig)return;
        var tekstNu=editor();
        if(!tekstNu.trim()){toast('Het memorandum is leeg; er is niets opgeslagen.','err');return;}
        if(verouderd){toast('Lees het memorandum eerst opnieuw in; er is niets opgeslagen.','err');return;}
        var alsNieuw=nieuwConcept,basisVoor=opgeslagen();
        zetBezig(true);this.textContent='Bezig...';
        var body={code:S.code,tekst:tekstNu};
        if(alsNieuw){
          try{body.nieuw_concept=true;body.definitief_sha256=await sha256(opgeslagen());}
          catch(e){zetBezig(false);melding='De definitieve versie kon in deze browser niet worden gecontroleerd; er is niets opgeslagen. Uw tekst blijft staan.';if(actueel())renderVerkoopmemo(editor(),label);return;}
        }
        var r=await leesAntw(fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify(body)},30000));
        zetBezig(false);
        if(!zelfdeSessie())return;
        var j=r.j||{};
        if(r.ok&&j.ok===true&&!j.error&&(!alsNieuw||j.nieuw_concept===true)){
          t2.verkoopmemorandum_tekst=tekstNu.trim();t2.verkoopmemorandum_status=j.status||'bewerkt';
          if(alsNieuw)nieuwConcept=false;
          melding='';
          conceptNaOpslag(basisVoor,opgeslagen(),alsNieuw);
          if(!actueel())return;
          toast(alsNieuw?'Nieuwe conceptversie opgeslagen; de definitieve versie blijft bewaard.':'Verkoopmemorandum opgeslagen.','ok');
          renderVerkoopmemo(editor(),t2.verkoopmemorandum_status);
        }else{
          if(r.http===409||r.http===0||(r.http>=200&&r.http<300))verouderd=true;
          melding=esc(j.error||(r.http===0?'Geen bevestiging van de server (verbinding of time-out); niet bekend of de tekst is opgeslagen.':'Opslaan mislukt.'))+' Uw tekst blijft staan.'+vmFeitDetail(j)+(verouderd?' Lees het memorandum opnieuw in voordat u verder gaat.':'');
          conceptNaOpslag(basisVoor,null,alsNieuw);
          if(!actueel())return;
          toast('Verkoopmemorandum niet opgeslagen.','err');
          renderVerkoopmemo(editor(),label);
        }
      };
      var db=document.getElementById('verkoopmemo-def-btn');
      if(db)db.onclick=async function(){
        if(bezig)return;
        var naamEl=document.getElementById('verkoopmemo-def-naam'),chk=document.getElementById('verkoopmemo-def-chk');
        var naam=String((naamEl&&naamEl.value)||'').trim();defNaam=naam;
        if(verouderd){toast('Lees het memorandum eerst opnieuw in; er is niets vastgesteld.','err');return;}
        var vast=opgeslagen();
        if(!vast){toast('Er is nog geen opgeslagen memorandum om vast te stellen.','err');return;}
        if(editor().trim()!==vast){toast('Er zijn niet-opgeslagen wijzigingen. Sla eerst op: alleen de opgeslagen tekst kan definitief worden vastgesteld.','err');return;}
        if(!naam||naam.length>120){toast('Vul uw naam in (max. 120 tekens); die wordt bij de vaststelling vastgelegd.','err');return;}
        if(!chk||!chk.checked){toast('Bevestig eerst dat u de opgeslagen tekst als definitieve versie vaststelt.','err');return;}
        zetBezig(true);this.textContent='Vaststellen...';
        var h;
        try{h=await sha256(vast);}catch(e){zetBezig(false);toast('Deze browser kan het controlegetal niet berekenen; er is niets vastgesteld.','err');if(actueel())renderVerkoopmemo(editor(),label);return;}
        var r=await leesAntw(fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/definitief',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,tekst_sha256:h,vastgesteld_door:naam,tekst:vast})},30000));
        zetBezig(false);
        if(!zelfdeSessie())return;
        var j=r.j||{};
        if(r.ok&&j.ok===true&&j.status===VM_DEF&&j.tekst_sha256===h&&opgeslagen()===vast){
          var nogGetypt=editor();
          t2.verkoopmemorandum_status=VM_DEF;
          defInfo={versie:j.definitief_versie,hash:h,tekst:vast,door:j.vastgesteld_door||naam,op:j.vastgesteld_op};
          melding='';
          if(!actueel())return;
          if(nogGetypt.trim()&&nogGetypt.trim()!==vast)eigenTekst=nogGetypt;
          toast('Verkoopmemorandum definitief vastgesteld (versie '+j.definitief_versie+').','ok');
          renderVerkoopmemo(vast,VM_DEF);
        }else{
          if(r.http===409||r.http===0||(r.http>=200&&r.http<300))verouderd=true;
          melding=esc(j.error||(r.http===0?'Geen bevestiging van de server (verbinding of time-out); niet bekend of de vaststelling is vastgelegd.':'Vaststellen mislukt.'))+' Het memorandum wordt niet als definitief getoond; uw tekst blijft staan.'+vmFeitDetail(j)+(verouderd?' Lees het memorandum opnieuw in en controleer.':'');
          if(!actueel())return;
          toast('Verkoopmemorandum niet definitief vastgesteld.','err');
          renderVerkoopmemo(editor(),label);
        }
      };
      var nc=document.getElementById('verkoopmemo-nieuwconcept-btn');
      if(nc)nc.onclick=function(){if(bezig)return;nieuwConcept=true;melding='';renderVerkoopmemo(opgeslagen(),label);};
      var nca=document.getElementById('verkoopmemo-nieuwconcept-ann');
      if(nca)nca.onclick=function(){if(bezig)return;var e=editor();if(e.trim()&&e.trim()!==opgeslagen())eigenTekst=e;nieuwConcept=false;renderVerkoopmemo(opgeslagen(),label);};
      var hl=document.getElementById('verkoopmemo-herlees-btn');
      if(hl)hl.onclick=function(){return herlees();};
      var et=document.getElementById('verkoopmemo-eigen-terug-btn');
      if(et)et.onclick=function(){
        if(bezig)return;
        var terug=eigenTekst,e=editor();
        eigenTekst=(!isDef()||nieuwConcept)&&e.trim()&&e.trim()!==opgeslagen()?e:'';
        if(isDef())nieuwConcept=true;
        renderVerkoopmemo(terug,label);
      };
      var nb=document.getElementById('verkoopmemo-nieuw-btn');
      if(nb)nb.onclick=function(){
        if(bezig)return;
        var e=editor();if(e.trim()&&e.trim()!==opgeslagen())eigenTekst=e;
        // #91 F4: een concept mag vóór de NDA worden gegenereerd; de NDA geldt bij versturen/vrijgave.
        genereerVerkoopmemo(false);
      };
      var eb=document.getElementById('verkoopmemo-email-btn');
      if(eb)eb.onclick=async function(){
        var btn=this;
        var naarAdres=(document.getElementById('verkoopmemo-email-naar').value||'').trim();
        if(!naarAdres||naarAdres.indexOf('@')<0){toast('Vul een geldig e-mailadres in.','err');return;}
        if(!t2.nda_getekend){toast('Versturen kan pas na een via het platform ondertekende NDA.','err');return;}
        btn.disabled=true;btn.textContent='Versturen...';
        var tekstNu=(isDef()&&!nieuwConcept)?opgeslagen():document.getElementById('verkoopmemo-txt').value;
        var r=await fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/email',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,verkoopmemorandum_tekst:tekstNu,to:[naarAdres]})},30000).then(function(x){return x.json();}).catch(function(){return{error:'Verbindingsfout.'};});
        if(r.ok){toast(mailVerzendLabel(r)?('Verkoopmemorandum: '+mailVerzendLabel(r)+'.'):('Verkoopmemorandum verstuurd naar '+naarAdres+'.'),'ok');}
        else{toast('Fout: '+(r.error||'onbekend'),'err');}
        btn.disabled=false;btn.textContent='✉ Verstuur';
      };
    }
    async function genereerVerkoopmemo(ndaBevestigd,ndaDoor){
      out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--muted)">Genereren... (een volledig memorandum duurt meestal één tot twee minuten)</div>';
      // N-217/ACCEPT-014 (30-11-2026): backend streamt (tot 280 s) en doet zo nodig één cijfer-herstelronde; ruimere wachttijd.
      var r=await fetchMetTimeout(WORKER+'/mna/verkoopmemorandum/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify(Object.assign({code:S.code,nda_bevestigd:!!ndaBevestigd,nda_bevestigd_door:ndaDoor||''},(typeof window!=='undefined'&&window.vmKeuzeLaad&&window.vmKeuzeLaad(),typeof window!=='undefined'&&window.VM_KEUZE&&Array.isArray(window.VM_KEUZE.keuze)?{hoofdstukken:window.VM_KEUZE.keuze}:{})))},300000).then(function(x){return x.json();}).catch(function(){return{error:'Genereren duurde te lang of de verbinding viel weg. Probeer het opnieuw.'};});
      if(!zelfdeSessie())return;
      if(r.ok){
        t2.verkoopmemorandum_tekst=r.verkoopmemorandum_tekst;t2.verkoopmemorandum_status='gegenereerd';if(ndaDoor){t2.verkoopmemorandum_nda_door=ndaDoor;t2.verkoopmemorandum_nda_op=Date.now();}
        if(r.hoofdstukken&&typeof window!=='undefined'&&window.VM_KEUZE)window.VM_KEUZE.info=r.hoofdstukken;
        readiness=r.readiness||null;internOntbrekend=Array.isArray(r.intern_ontbrekend)?r.intern_ontbrekend:null;redactie=Array.isArray(r.redactie_waarschuwingen)?r.redactie_waarschuwingen:null;nieuwConcept=false;verouderd=false;melding='';
        if(!actueel())return;
        renderVerkoopmemo(r.verkoopmemorandum_tekst,'nieuw gegenereerd');
      }
      else{
        if(!actueel())return;
        // Readiness uitsluitend uit de backend (ONVOLDOENDE_DATA → readiness.blocking_validations).
        var blok=(r.readiness&&Array.isArray(r.readiness.blocking_validations)&&r.readiness.blocking_validations.length)
          ?'<ul style="margin:0 0 .75rem 1.25rem;font-size:12px;color:var(--sub)">'+r.readiness.blocking_validations.map(function(b){return '<li>'+esc((b&&b.reden)||'')+'</li>';}).join('')+'</ul>':'';
        out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem"><div style="color:var(--red);margin-bottom:.75rem">'+esc(r.error||'Genereren mislukt.')+'</div>'+blok
          +'<div style="display:flex;gap:8px">'+(r.code==='DEFINITIEF'?'<button class="btn btn-sm" id="verkoopmemo-err-herlees" style="background:#8a5a00">&#8635; Opnieuw lezen</button>':'<button class="btn btn-sm" id="verkoopmemo-err-opnieuw" style="background:#8a5a00">Opnieuw proberen</button>')+'<button class="btn-ghost btn-sm" id="verkoopmemo-err-sluit">Sluiten</button></div></div>';
        document.getElementById('verkoopmemo-err-sluit').onclick=function(){out.style.display='none';};
        var eo=document.getElementById('verkoopmemo-err-opnieuw');
        if(eo)eo.onclick=function(){ genereerVerkoopmemo(false); };
        var eh=document.getElementById('verkoopmemo-err-herlees');
        if(eh)eh.onclick=function(){return herlees();};
      }
    }
    // Opnieuw lezen via de bestaande trajectroute (zelfde aanroep als refreshData); neemt alleen de
    // memorandumtekst/-status over. Eigen niet-opgeslagen tekst blijft als "Uw eigen tekst" staan.
    async function herlees(){
      if(bezig)return;
      zetBezig(true);
      var r=await leesAntw(fetchMetTimeout(WORKER+'/mna/traject/'+S.code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ts:Date.now()})},15000));
      zetBezig(false);
      if(!zelfdeSessie())return;
      var tr=(r.ok&&r.j&&!r.j.error&&r.j.traject&&typeof r.j.traject==='object')?r.j.traject:null;
      if(!tr){
        if(!actueel())return;
        melding='Opnieuw lezen is mislukt; er is niets gewijzigd. Probeer het opnieuw.';
        if(document.getElementById('verkoopmemo-txt'))renderVerkoopmemo(editor(),label);else toast(melding,'err');
        return;
      }
      var vorige=editor();
      t2.verkoopmemorandum_tekst=typeof tr.verkoopmemorandum_tekst==='string'?tr.verkoopmemorandum_tekst:'';
      t2.verkoopmemorandum_status=typeof tr.verkoopmemorandum_status==='string'?tr.verkoopmemorandum_status:'';
      verouderd=false;nieuwConcept=false;melding='';defInfo=null;
      if(vorige.trim()&&vorige.trim()!==opgeslagen())eigenTekst=vorige;
      if(!actueel())return;
      toast('Verkoopmemorandum opnieuw gelezen.','ok');
      renderVerkoopmemo(opgeslagen(),t2.verkoopmemorandum_status);
      if(isDef())controleerDefinitief();
    }
    // Versie/vaststeller/controlegetal van het actuele definitieve memorandum uit het bestaande,
    // begeleider-only auditspoor (GET /mna/wijzigingen, type verkoopmemorandum_definitief). Alleen als
    // het snapshot-controlegetal gelijk is aan dat van de opgeslagen tekst, telt het als bevestigd.
    async function controleerDefinitief(){
      var r=await leesAntw(fetchMetTimeout(WORKER+'/mna/wijzigingen/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}},15000));
      if(!actueel()||!isDef())return;
      var lijst=(r.ok&&r.j&&!r.j.inhoud_afgeschermd&&Array.isArray(r.j.wijzigingen))?r.j.wijzigingen:null,laatste=null;
      (lijst||[]).forEach(function(w){
        if(!w||w.type!=='verkoopmemorandum_definitief')return;
        var e=null;try{e=JSON.parse(w.nieuwe_waarde||'');}catch(x){e=null;}
        if(!e||e.schema!=='verkoopmemorandum-lifecycle/1'||!(Number(e.definitief_versie)>0)||Math.floor(e.definitief_versie)!==e.definitief_versie||typeof e.tekst_sha256!=='string')return;
        if(!laatste||e.definitief_versie>laatste.versie)laatste={versie:e.definitief_versie,hash:e.tekst_sha256,door:w.auteur_naam||'',op:w.created_at};
      });
      var vast=opgeslagen(),h=null;
      if(laatste){try{h=await sha256(vast);}catch(x){h=null;}}
      if(!actueel()||!isDef()||opgeslagen()!==vast)return;
      if(laatste&&h&&h===laatste.hash){laatste.tekst=vast;defInfo=laatste;melding='';}
      else{
        defInfo=null;
        melding=lijst?'Er is geen bijpassende vastgelegde definitieve versie gevonden voor de opgeslagen tekst. Print / PDF krijgt daarom het CONCEPT-watermerk.'
          :'De vaststelling (versie en controlegetal) kon niet worden gelezen. Print / PDF krijgt daarom het CONCEPT-watermerk.';
      }
      if(!nieuwConcept&&!bezig)renderVerkoopmemo(opgeslagen(),label);
    }
    var docOutEl=document.getElementById('bg-verkoopmemo-out');
    bgToonUitvoer(docOutEl);
    if(t2.verkoopmemorandum_tekst){renderVerkoopmemo(herstelConcept()||t2.verkoopmemorandum_tekst,t2.verkoopmemorandum_status||'');if(isDef())await controleerDefinitief();}
    else{await genereerVerkoopmemo(false);}
  }

  async function toonClosingModal(){
    var t2=S.traject||{};
    var out=document.getElementById('bg-doc-out');out.style.display='block';
    out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">Closing-checklist laden...</div>';
    var docOutEl=document.getElementById('bg-doc-out');
    bgToonUitvoer(docOutEl);
    var d=await fetch(WORKER+'/mna/closing-checklist/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}}).then(function(r){return r.json();}).catch(function(){return{ok:false};});
    if(!d.ok){out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem;color:var(--red)">Checklist laden mislukt: '+esc(d.error||'onbekende fout')+'</div>';return;}
    var checklist=d.checklist||[];var status=d.status||{};

    function telVoortgang(){
      var totaal=0,af=0;
      checklist.forEach(function(cat){cat.items.forEach(function(){totaal++;});});
      Object.keys(status).forEach(function(k){if(status[k]&&status[k].aangevinkt)af++;});
      return {af:af,totaal:totaal};
    }

    function render(){
      var v=telVoortgang();
      var pct=v.totaal?Math.round(v.af/v.totaal*100):0;
      var html='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
        +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem">'
        +'<div style="font-size:11px;font-weight:600;color:var(--teal);text-transform:uppercase;letter-spacing:.1em">Closing-checklist</div>'
        +'<div style="font-size:11px;color:var(--muted);font-weight:600">'+v.af+' / '+v.totaal+' afgerond</div>'
        +'</div>'
        +'<div style="background:var(--card);border-radius:6px;height:8px;overflow:hidden;margin-bottom:.75rem"><div style="background:'+(pct===100?'var(--teal)':'var(--gold)')+';height:100%;width:'+pct+'%;transition:width .3s"></div></div>'
        +'<div style="font-size:12px;color:var(--gold-dark);background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:.5rem .75rem;margin-bottom:.75rem;line-height:1.5">&#9888; Algemene controlelijst ter voorbereiding op closing — geen juridisch of fiscaal advies, en niet automatisch aangepast aan de specifieke transactiestructuur van dit traject.</div>';
      // Bugfix/uitbreiding 13 sep 2026 (Marcel: "ik wil zelf nog punten kunnen toevoegen aan de
      // closing checklist"): items uit de vaste lijst zijn platte strings (key = ci_ii, positioneel
      // — stabiel omdat die lijst nooit wijzigt); eigen, per traject toegevoegde items zijn objecten
      // met een eigen stabiele key ('eigen_'+id) zodat verwijderen van het ene item de key van een
      // ander niet laat verschuiven.
      function itemTekst(item){ return (item&&typeof item==='object')?item.tekst:item; }
      function itemKey(item,ci,ii){ return (item&&typeof item==='object'&&item.key)?item.key:(ci+'_'+ii); }
      checklist.forEach(function(cat,ci){
        html+='<div style="margin-bottom:.85rem"><div style="font-size:12px;font-weight:600;color:var(--head);margin-bottom:.4rem">'+esc(cat.categorie)+'</div>';
        cat.items.forEach(function(item,ii){
          var key=itemKey(item,ci,ii);
          var st=status[key];
          var af=!!(st&&st.aangevinkt);
          var isEigen=!!(item&&typeof item==='object'&&item.id);
          html+='<div style="display:flex;align-items:flex-start;gap:8px;padding:5px 0">'
            +'<label style="display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0;font-size:12px;color:'+(af?'var(--muted)':'var(--sub)')+';cursor:pointer'+(af?';text-decoration:line-through':'')+'">'
            +'<input type="checkbox" class="cc-check" data-key="'+key+'"'+(af?' checked':'')+' style="margin-top:2px;flex-shrink:0">'
            +'<span>'+esc(itemTekst(item))+(af&&st.aangevinkt_door?' <span style="font-size:10px;color:var(--muted);text-decoration:none;font-style:italic">('+esc(st.aangevinkt_door)+')</span>':'')+'</span>'
            +'</label>'
            +(isEigen?'<button class="btn-ghost cc-eigen-verwijder" data-id="'+esc(item.id)+'" title="Verwijderen" style="font-size:11px;padding:2px 8px;color:var(--red);border-color:var(--red);flex-shrink:0">&#10005;</button>':'')
            +'</div>';
        });
        html+='</div>';
      });
      html+='<div style="border-top:1px solid var(--border2);padding-top:.75rem;margin-top:.25rem;display:flex;gap:6px">'
        +'<input type="text" id="cc-eigen-tekst" placeholder="Eigen punt toevoegen..." maxlength="300" style="flex:1;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:6px 10px;font-size:12px">'
        +'<button id="cc-eigen-toevoegen" class="btn-outline" style="font-size:12px;padding:6px 14px;white-space:nowrap">&#43; Toevoegen</button>'
        +'</div>'
        +'<div style="display:flex;gap:8px;margin-top:.75rem"><button id="closing-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print / PDF</button></div></div>';
      out.innerHTML=html;
      out.querySelectorAll('.cc-check').forEach(function(cb){
        cb.onchange=async function(){
          var key=this.dataset.key;var checked=this.checked;
          this.disabled=true;
          var r=await fetch(WORKER+'/mna/closing-checklist/vinken',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,item_key:key,aangevinkt:checked,naam:S.traject&&S.traject.begeleider_naam||'Begeleider'})}).then(function(x){return x.json();}).catch(function(){return{};});
          if(r.ok){status[key]={item_key:key,aangevinkt:checked?1:0,aangevinkt_door:S.traject&&S.traject.begeleider_naam||'Begeleider'};render();}
          else{toast('Opslaan mislukt: '+(r.error||'onbekend'),'err');this.disabled=false;this.checked=!checked;}
        };
      });
      out.querySelectorAll('.cc-eigen-verwijder').forEach(function(btn){
        btn.onclick=async function(){
          var id=this.dataset.id;
          this.disabled=true;
          var r=await fetch(WORKER+'/mna/closing-checklist/item/verwijderen',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,id:id})}).then(function(x){return x.json();}).catch(function(){return{};});
          if(r.ok){
            var eigenCat=checklist.find(function(c){return c.eigen;});
            delete status['eigen_'+id];
            if(eigenCat)eigenCat.items=eigenCat.items.filter(function(it){return it.id!==id;});
            if(eigenCat&&!eigenCat.items.length)checklist=checklist.filter(function(c){return !c.eigen;});
            render();
          }else{toast('Verwijderen mislukt: '+(r.error||'onbekend'),'err');this.disabled=false;}
        };
      });
      var eigenToevoegBtn=document.getElementById('cc-eigen-toevoegen');
      var eigenInput=document.getElementById('cc-eigen-tekst');
      if(eigenToevoegBtn)eigenToevoegBtn.onclick=async function(){
        var tekst=(eigenInput.value||'').trim();
        if(!tekst){toast('Vul eerst een tekst in','err');return;}
        eigenToevoegBtn.disabled=true;eigenToevoegBtn.textContent='Toevoegen...';
        var r=await fetch(WORKER+'/mna/closing-checklist/item/toevoegen',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,tekst:tekst,naam:S.traject&&S.traject.begeleider_naam||'Begeleider'})}).then(function(x){return x.json();}).catch(function(){return{};});
        if(r.ok){
          var eigenCat=checklist.find(function(c){return c.eigen;});
          if(!eigenCat){eigenCat={categorie:'Eigen toegevoegde punten',eigen:true,items:[]};checklist.push(eigenCat);}
          eigenCat.items.push({key:r.key,tekst:tekst,id:r.id});
          render();
        }else{toast('Toevoegen mislukt: '+(r.error||'onbekend'),'err');eigenToevoegBtn.disabled=false;eigenToevoegBtn.textContent='+ Toevoegen';}
      };
      if(eigenInput)eigenInput.onkeydown=function(e){ if(e.key==='Enter'){e.preventDefault();eigenToevoegBtn.click();} };
      var printBtn=document.getElementById('closing-print');
      if(printBtn)printBtn.onclick=function(){
        var tekst='CLOSING-CHECKLIST — '+(t2.kantoor_naam||S.code)+'\n\n';
        checklist.forEach(function(cat,ci){
          tekst+=cat.categorie.toUpperCase()+'\n';
          cat.items.forEach(function(item,ii){
            var st=status[itemKey(item,ci,ii)];
            tekst+=(st&&st.aangevinkt?'[x] ':'[ ] ')+itemTekst(item)+'\n';
          });
          tekst+='\n';
        });
        printDoc(tekst,'Closing-checklist — '+(t2.kantoor_naam||S.code),'closing');
      };
    }
    render();
  }

  // Bod-vergelijker / Deal Value Matrix (onderhandel-playbook onderdeel 4). Haalt de gekoppelde
  // trajecten van dezelfde verkoper op (/mna/biedingen/vergelijk — begeleider-authed, per traject),
  // vult de koopsom/betaalstructuur voor uit het laatste Dealvoorstel van elk traject, en laat de
  // begeleider per bod de vier inschattingen (voorwaarden, financiering, doorlooptijd, fit)
  // aanvullen. GOUDEN STANDAARD: die vier zijn expliciet begeleider-inschattingen; de euro's zijn
  // een zuivere herrekening; de matrix ordent, ze kiest niet.
  async function toonBiedingVergelijkerModal(){
    var key=S._bgKey||S.code||'';
    var d;
    try{
      d=await fetch(WORKER+'/mna/biedingen/vergelijk?code='+encodeURIComponent(S.code),{headers:{'x-tussen-key':key}}).then(function(r){return r.json();});
    }catch(e){ toast('Ophalen mislukt: '+e.message,'err'); return; }
    if(!d||d.status==='geen_groep'){
      toast('Dit traject is niet gekoppeld aan andere trajecten van dezelfde verkoper. Koppelen gebeurt bij het aanmaken van een traject.','info',9000); return;
    }
    if(d.status!=='ok'||!d.trajecten||d.trajecten.length<2){
      toast('Minder dan 2 gekoppelde trajecten met een dealvoorstel. Genereer eerst een Dealvoorstel in elk gekoppeld traject.','info',9000); return;
    }
    var biedingen=d.trajecten.map(function(tr,i){
      var p=null,closing=null;
      try{ var cj=JSON.parse(tr.cijfers_json||'null'); if(cj&&cj.p&&cj.closing){p=cj.p;closing=cj.closing;} }catch(e){}
      var ev=closing?Math.round(closing.deelKoperBasis):0;
      var escrowPct=p?(+p.escrowPct||0):0;
      var earnOutPct=(p&&p.earnOutAan)?(+p.earnOutPct||0):0;
      var behoudenPct=p?Math.max(0,100-(+p.belangPct||0)):0;
      var vendorLoan=(p&&p.vendorLoanAan)?Math.round(+p.vendorLoanBedrag||0):0;
      var cashPct=Math.max(0,100-escrowPct-earnOutPct);
      return {_huidig:tr.is_huidig,_geenDv:!p,naam:(tr.koper_naam||('Bod '+(i+1))),ev:ev,cashPct:cashPct,escrowPct:escrowPct,earnOutPct:earnOutPct,behoudenPct:behoudenPct,vendorLoan:vendorLoan,aantalVoorwaarden:2,financiering:'commitment',wekenTotClosing:16,strategischeFit:'midden'};
    });
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:400;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:760px;width:100%;max-height:92vh;overflow-y:auto';
    var lbl='font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:3px';
    var inp='width:100%;background:var(--card);border:1px solid var(--border2);border-radius:6px;padding:6px 9px;font-family:IBM Plex Sans,sans-serif;font-size:12px';
    function num(id,label,val,step){return '<div style="flex:1;min-width:90px"><label for="'+id+'" style="'+lbl+'">'+label+'</label><input type="number" id="'+id+'" value="'+val+'" '+(step?'step="'+step+'"':'')+' style="'+inp+'"></div>';}
    function sel(id,label,opts,v){return '<div style="flex:1;min-width:120px"><label for="'+id+'" style="'+lbl+'">'+label+'</label><select id="'+id+'" style="'+inp+'">'+opts.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></div>';}
    var blokken=biedingen.map(function(b,i){
      return '<div style="border:1px solid var(--border2);border-radius:8px;padding:.9rem 1rem;margin-bottom:.8rem">'
        +'<div style="display:flex;align-items:center;gap:8px;margin-bottom:.6rem;flex-wrap:wrap"><input type="text" id="bv-naam-'+i+'" value="'+esc(b.naam)+'" style="'+inp+';font-weight:600;max-width:240px">'+(b._huidig?'<span style="font-size:10px;color:var(--teal);font-weight:600">DIT TRAJECT</span>':'')+(b._geenDv?'<span style="font-size:10px;color:var(--red)">geen dealvoorstel — vul handmatig</span>':'')+'</div>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:.5rem">'+num('bv-ev-'+i,'Koopsom verkocht belang (€)',b.ev)+num('bv-cash-'+i,'% cash bij closing',b.cashPct)+num('bv-escrow-'+i,'% escrow',b.escrowPct)+'</div>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:.5rem">'+num('bv-eo-'+i,'% earn-out',b.earnOutPct)+num('bv-beh-'+i,'% behouden belang',b.behoudenPct)+num('bv-vl-'+i,'Verkoperslening (€)',b.vendorLoan)+'</div>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+num('bv-vw-'+i,'Opschortende voorwaarden (aantal)',b.aantalVoorwaarden)
          +sel('bv-fin-'+i,'Financieringszekerheid',[['eigen','eigen middelen'],['commitment','commitment brief'],['teregelen','nog te regelen']],b.financiering)
          +num('bv-wk-'+i,'Weken tot closing',b.wekenTotClosing)
          +sel('bv-fit-'+i,'Strategische fit (inschatting)',[['laag','laag'],['midden','midden'],['hoog','hoog']],b.strategischeFit)+'</div></div>';
    }).join('');
    mo.innerHTML='<div style="font-family:Playfair Display,serif;font-size:1.15rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#9878;&#65039; Biedingen vergelijken'+(d.verkoper?(' — '+esc(d.verkoper)):'')+'</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1rem">Koopsom en betaalstructuur komen uit het laatste Dealvoorstel van elk gekoppeld traject. Vul per bod de vier inschattingen aan (voorwaarden, financieringszekerheid, doorlooptijd, strategische fit) &mdash; dat zijn <strong>jouw</strong> inschattingen, geen platformoordeel. Alleen voor de verkoper en jou.</div>'
      +blokken
      +'<div style="display:flex;gap:8px;margin-top:.5rem"><button id="bv-annuleer" class="btn-ghost" style="font-size:12px;padding:6px 14px">Annuleren</button><button id="bv-vergelijk" class="btn" style="font-size:12px;padding:6px 14px;background:#7a5a00">Vergelijk</button></div>';
    ov.appendChild(mo);document.body.appendChild(ov);
    document.getElementById('bv-annuleer').onclick=function(){document.body.removeChild(ov);};
    document.getElementById('bv-vergelijk').onclick=function(){
      var gv=function(id){return document.getElementById(id);};
      var arr=biedingen.map(function(b,i){
        return {naam:(gv('bv-naam-'+i).value||('Bod '+(i+1))),ev:parseFloat(gv('bv-ev-'+i).value)||0,cashPct:parseFloat(gv('bv-cash-'+i).value)||0,escrowPct:parseFloat(gv('bv-escrow-'+i).value)||0,earnOutPct:parseFloat(gv('bv-eo-'+i).value)||0,behoudenPct:parseFloat(gv('bv-beh-'+i).value)||0,vendorLoan:parseFloat(gv('bv-vl-'+i).value)||0,aantalVoorwaarden:parseInt(gv('bv-vw-'+i).value)||0,financiering:gv('bv-fin-'+i).value,wekenTotClosing:parseFloat(gv('bv-wk-'+i).value)||0,strategischeFit:gv('bv-fit-'+i).value};
      });
      var html=dvTabelBiedingVergelijking(dvBerekenBiedingVergelijking(arr));
      document.body.removeChild(ov);
      var out=document.getElementById('bg-doc-out');
      out.style.display='block';
      out.innerHTML='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
        +'<div style="font-size:11px;font-weight:600;color:#7a5a00;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.75rem">Deal Value Matrix'+(d.verkoper?(' — '+esc(d.verkoper)):'')+'</div>'
        +'<div style="background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:1rem;overflow-x:auto;font-family:Georgia,serif;font-size:12px;color:var(--sub)">'+html+'</div>'
        +'<div style="margin-top:.75rem"><button id="bv-print" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128196; Print</button></div></div>';
      document.getElementById('bv-print').onclick=function(){ printDoc(document.getElementById('bg-doc-out').innerText,'Deal Value Matrix'+(d.verkoper?(' — '+d.verkoper):''),'biedingvergelijk'); };
      bgToonUitvoer(document.getElementById('bg-doc-out'));
    };
  }
  var bvBtnEl=document.getElementById('bg-biedingvergelijk-actie');
  if(bvBtnEl)bvBtnEl.onclick=function(){ toonBiedingVergelijkerModal(); };

  var bgMouBtn=document.getElementById('bg-mou-actie');
  if(bgMouBtn)bgMouBtn.onclick=function(){ bgMouComposer('MOU'); };
  var bgLoiCompBtn=document.getElementById('bg-loi-composer-actie');
  if(bgLoiCompBtn)bgLoiCompBtn.onclick=function(){ bgMouComposer('LOI'); };
  var bgNdaCompBtn=document.getElementById('bg-nda-composer-actie');
  if(bgNdaCompBtn)bgNdaCompBtn.onclick=function(){ bgMouComposer('NDA'); };
  document.getElementById('bg-bem-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} bgToonOfGenereerDoc('bem'); };
  document.getElementById('bg-excl-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} bgToonOfGenereerDoc('excl'); };
  document.getElementById('bg-dealvoorstel-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonDocWaarschuwing('dealvoorstel', function(){ toonDealvoorstelModal(); }); };
  // Geen contractenAan-gate hier: dit is interne analyse (geen document dat naar een tegenpartij
  // wordt verstuurd), zelfde redenering als de closing-checklist hieronder — wel aiAnalyseAan-gate
  // (23 aug 2026: module AI-analyse had tot dan toe nergens een client- of server-gate).
  document.getElementById('bg-risicoraamwerk-actie').onclick=function(){ if(!aiAnalyseAan){toast('Module AI-analyse niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonRisicoraamwerkModal(); };
  // 24 aug 2026: teaser/verkoopmemorandum staan nu als gewone rijen in de Documenten-flow (niet meer
  // een losse "Marketing"-sectie) — zelfde dubbele-verdediging-patroon als de andere module-gates
  // hierboven (rij is al visueel disabled, maar de click-handler checkt ook expliciet).
  document.getElementById('bg-teaser-actie').onclick=function(){ if(!marketingAan){toast('Module Marketing niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonTeaserModal(); };
  document.getElementById('bg-verkoopmemo-actie').onclick=function(){ if(!marketingAan){toast('Module Marketing niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonVerkoopmemoModal(); };
  document.getElementById('bg-bieding-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonDocWaarschuwing('bieding', function(){ toonBiedingModal(); }); };
  document.getElementById('bg-spa-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonDocWaarschuwing('spa', function(){ bgDocSpa(); }); };
  // Geen toonDocWaarschuwing hier: de closing-checklist is een generieke controlelijst zonder
  // partij-naam-placeholders (in tegenstelling tot NDA/LoI/BEM/Excl/SPA), dus de kopernaam-/
  // kantoornaam-waarschuwing is hier niet relevant — en 'closing' staat niet in de labels-map van
  // die functie, wat een "undefined"-titel in de waarschuwingsdialoog zou opleveren.
  document.getElementById('bg-closing-actie').onclick=function(){ if(!contractenAan){toast('Module Contracten niet actief. Neem contact op via koersvoormorgen.nl.','err');return;} toonClosingModal(); };
  document.getElementById('bg-eigendoc-actie').onclick=function(){ toonEigenDocumentModal(); };
  document.getElementById('bg-dataroom-actie').onclick=function(){ S.screen='dataroom'; loadDataroom(); };

  document.getElementById('bg-gesprek-actie').onclick=function(){ openBgGesprekForm(null); };


  // AI analyse
  // Informatieverzoek knop
  var bgUitnBtn=document.getElementById('bg-uitnodigen-btn');
  if(bgUitnBtn)bgUitnBtn.onclick=function(){toonUitnodigingModalTussen();};
  var bgUitnTpBtn=document.getElementById('bg-uitn-tussenp-btn');
  if(bgUitnTpBtn)bgUitnTpBtn.onclick=function(){toonUitnodigingModalTussenpersoon();};
  async function openInformatieverzoek(forcedFase, triggerBtn){
    var ibtn=triggerBtn||null;if(ibtn){ibtn.disabled=true;ibtn.textContent='Laden...';}
    var t2=S.traject;
    var mnaUrl='https://koersvoormorgen.nl/mna.html';
    var verkoperCode=verkoperInlogcodeVan(t2); // N-120 batch F: de inlogcode die in de huidige stand werkt

    // Bouw categorielijst op basis van FASES fase:1 velden
    var sectoren = {
      accountancy: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD (jaarrekeningen)','EBITDA absoluut + marge','Partnerbeloning (normalisatie)','Omzetforecast komend jaar','Recurring omzet (%)']},
        {id:'commercieel',titel:'Klanten & omzet',items:['Aantal actieve klanten','Top-10 klanten (% omzet)','Gemiddelde omzet per klant','Pipeline / nieuwe opdrachten']},
        {id:'partners',titel:'Partners & personeel',items:['Organogram / FTE-overzicht','Eigendomsstructuur + aandelenverhouding','Opvolgingskandidaat aanwezig','Veranderbereidheid partners','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Compliance & kwaliteit',items:['NBA-status en inschrijving','Laatste kwaliteitstoetsing + oordeel','Lopende tuchtzaken of claims']},
        {id:'it',titel:'IT & systemen',items:['Primaire software (accountancy)','Automatiseringsgraad','AI-tooling in gebruik']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + aandeelhoudersstructuur','VPB openstaande discussies','Lopende claims of geschillen']},
        {id:'strategisch',titel:'Strategie & markt',items:['Marktpositie en regio','Niche of specialisme','Gewenste vervolgstap eigenaar','Tijdlijn transactie']}],
      mkb: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + brutomarge','DGA-salaris / normalisaties','Voorraadwaarde (indicatief)','Orderportefeuille']},
        {id:'commercieel',titel:'Klanten & leveranciers',items:['Top-10 klanten + top-10 leveranciers','Grootste klant (% omzet)','Recurring omzet (%)','Seizoensgevoeligheid']},
        {id:'partners',titel:'Personeel & organisatie',items:['Organogram + FTE','Eigenaar-afhankelijkheid','Sleutelpersonen buiten eigenaar','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Vergunningen',items:['Bedrijfsvergunningen (overdraagbaar?)','Lopende claims / geschillen','Huurcontract overdraagbaar (dealbreaker)']},
        {id:'it',titel:'Systemen',items:['Kassasysteem / ERP / e-commerce','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB / BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + onderscheidend vermogen','Groeimogelijkheden','Gewenste vervolgstap','Tijdlijn']}],
      zorg: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + eigenaarssalaris','Omzet per financieringsstroom (Wlz/Wmo/Zvw)','Bezettingsgraad']},
        {id:'patienten',titel:'Patiënten & praktijkprofiel',items:['Aantal ingeschreven patiënten','Wachttijd nieuwe patiënten','Specialisaties / aanvullende diensten','Aantal behandellocaties']},
        {id:'personeel',titel:'Personeel & BIG',items:['FTE-overzicht','BIG-registraties actueel','ZZP-inhuur (%)','Ziekteverzuim','Opvolger praktijkhouder','Tweede echelon / managementlaag onder praktijkhouder','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Kwaliteit & regelgeving',items:['Laatste IGJ-inspectie + oordeel','Lopende claims / tuchtrecht','NZa-registratie + zorgverzekeraarcontracten']},
        {id:'it',titel:'IT & systemen',items:['HIS/TIS systeem + overdraagbaarheid','Gegevensmigratie mogelijk']},
        {id:'juridisch',titel:'Juridisch & structuur',items:['Rechtsvorm + eigendomsstructuur','Goodwill-afspraken (LHV/NMa)','Zorgcontracten looptijd','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Werkgebied + specialisaties','Groeimogelijkheden','Gewenste overdrachtstijdlijn']}],
      // itsoftware ontbrak hier (21 aug 2026, live-testbug — Marcel kon de post-LoI-fase niet
      // vinden/testen): zonder deze entry viel een itsoftware-traject stil terug op accountancy-
      // categorieën (ARR/partnerbeloning i.p.v. ARR/tech stack), exact het "verkeerde-sector-gok"-
      // gedrag dat de GOUDEN STANDAARD verbiedt. Items komen 1-op-1 uit de bestaande itsoftware-
      // sectorprofielvelden in mna/01-config-sectorprofielen.js, niets verzonnen.
      itsoftware: [{id:'financieel',titel:'Financieel',items:['ARR/MRR + jaaromzet 3 jaar + YTD','EBITDA-marge','Unit economics (LTV/CAC)','Recurring vs project-omzet (%)']},
        {id:'commercieel',titel:'Klanten & product',items:['Aantal actieve klanten','Klant-churn per jaar (%)','Grootste klant / top 10 (% ARR)','Productstatus (MVP/groei/matuur)']},
        {id:'partners',titel:'Team & IP',items:['Totaal FTE + development FTE','Aantal founders/eigenaren','Sleutelontwikkelaars + retentierisico','Verloop development team','Tweede echelon / managementlaag onder founders','Key-person-afhankelijkheid (% omzet/kernkennis aan 1 persoon)']},
        {id:'compliance',titel:'Beveiliging & compliance',items:['AVG/GDPR-compliance','Laatste penetratietest','Security incidents afgelopen 2 jaar','Open source licentie-compliance']},
        {id:'it',titel:'Technologie & architectuur',items:['Tech stack (talen, frameworks)','Hosting/cloud provider','CI/CD aanwezig','Schaalbaarheid architectuur']},
        {id:'juridisch',titel:'Juridisch & IP',items:['Rechtsvorm + aandeelhoudersstructuur','Klantcontracten (looptijd, opzegtermijn)','VPB en R&D-aftrek (WBSO)-situatie']},
        {id:'strategisch',titel:'Markt & schaalbaarheid',items:['Marktpositie + category definition','Unieke waardepropositie (moat)','Groeimotor (PLG/SLG/partnerships)','Exit-tijdlijn']}],
      // bouw/transport/handel toegevoegd 15 sep 2026 — zelfde reden als itsoftware hierboven: zonder
      // deze entry valt een traject van deze sector stil terug op accountancy-categorieën (regel 3554
      // hieronder). Items komen 1-op-1 uit de fase-1 dataFields van de bijbehorende sectorprofielen in
      // mna/01-config-sectorprofielen.js, niets verzonnen.
      bouw: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + brutomarge op projecten','DGA-salaris (normalisatie)','Materieelwaarde (boekwaarde)','Opdrachtenportefeuille (12 mnd)']},
        {id:'commercieel',titel:'Opdrachten & klanten',items:['Top-10 opdrachtgevers + onderaannemers','Grootste opdrachtgever (% omzet)','Herhaalopdrachten (%)','Seizoensgevoeligheid (winterstop)','Aandeel aanbestedingen/tenders']},
        {id:'partners',titel:'Personeel & organisatie',items:['Organogram / FTE-overzicht','Eigenaar-afhankelijkheid (vergunningen op naam)','Sleutelpersonen (hoofduitvoerder, calculator)','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Vergunningen',items:['Omgevingsvergunningen (overdraagbaar?)','Lopende claims / geschillen','Materieel in eigendom of lease']},
        {id:'it',titel:'Systemen',items:['Calculatie- en projectplanningssoftware','BIM/tekeningsoftware','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB/BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + regio','Onderscheidend vermogen','Groeimogelijkheden','Gewenste vervolgstap + tijdlijn']}],
      transport: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + brutomarge (na brandstof)','DGA-salaris (normalisatie)','Wagenparkwaarde (boekwaarde)','Contractportefeuille (12 mnd)']},
        {id:'commercieel',titel:'Opdrachten & klanten',items:['Top-10 verladers + onderaannemer-vervoerders','Grootste opdrachtgever (% omzet)','Vaste routes/contracten (%)','Seizoensgevoeligheid','Aandeel aanbestedingen/tenders']},
        {id:'partners',titel:'Personeel & organisatie',items:['FTE + chauffeursbezetting','Eigenaar-afhankelijkheid (vergunningen op naam)','Sleutelpersonen (planner, hoofd wagenpark)','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Vergunningen',items:['Eurovergunning / NIWO-vergunning','Lopende claims / geschillen','Wagenpark in eigendom of lease']},
        {id:'it',titel:'Systemen',items:['TMS / planningssoftware','Telematica / boordcomputers / tracking','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB/BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + regio','Onderscheidend vermogen','Groeimogelijkheden','Gewenste vervolgstap + tijdlijn']}],
      handel: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + brutomarge (na inkoop)','DGA-salaris (normalisatie)','Voorraadwaarde indicatief','Orderportefeuille/pipeline']},
        {id:'commercieel',titel:'Omzet & klanten',items:['Top-10 klanten + top-10 leveranciers','Grootste klant (% omzet)','Vaste/terugkerende omzet (%)','Seizoensgevoeligheid','Aandeel import/export']},
        {id:'partners',titel:'Personeel & organisatie',items:['Organogram / FTE-overzicht','Eigenaar-afhankelijkheid (klanten/leveranciers)','Sleutelpersonen (inkoper, magazijnchef)','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Vergunningen',items:['Bedrijfs-/opslagvergunningen','Lopende claims / geschillen','Huur-/magazijncontract overdraagbaar']},
        {id:'it',titel:'Systemen',items:['ERP / voorraadbeheersysteem (WMS)','E-commerce / B2B-portaal','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB/BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + regio','Onderscheidend vermogen','Groeimogelijkheden','Gewenste vervolgstap + tijdlijn']}],
      consultancy: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA-marge','DGA-salaris (normalisatie)','Utilisatiegraad (declarabele uren)','Contractportefeuille (12 mnd)']},
        {id:'commercieel',titel:'Klanten & contracten',items:['Grootste klant + top-10 klanten (% omzet)','Retainer/contractbasis (%)','Contractvorm-mix (vast/uurtarief/retainer)','Change-of-control-clausules']},
        {id:'partners',titel:'Personeel & organisatie',items:['Organogram / FTE-overzicht','Eigenaar-afhankelijkheid (klantrelaties op naam)','Sleuteladviseurs met eigen klantportefeuille','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Verzekering & compliance',items:['Beroepsaansprakelijkheidsverzekering','Lopende claims / geschillen']},
        {id:'it',titel:'Systemen',items:['Urenregistratie- en projectmanagementsysteem','CRM-systeem','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB/BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + regio','Specialisme / onderscheidend vermogen','Groeimogelijkheden','Gewenste vervolgstap + tijdlijn']}],
      verhuizingen: [{id:'financieel',titel:'Financieel',items:['P&L 3 jaar + YTD','EBITDA + brutomarge (na rit-/materiaalkosten)','DGA-salaris (normalisatie)','Boekwaarde wagenpark/liften','Boekingenportefeuille (12 mnd)']},
        {id:'commercieel',titel:'Opdrachten & klanten',items:['Aantal verhuizingen (particulier + zakelijk)','Grootste zakelijke opdrachtgever/makelaar (% omzet)','Vaste relocatie-contracten (%)','Seizoensgevoeligheid','Aandeel internationale verhuizingen']},
        {id:'partners',titel:'Personeel & organisatie',items:['FTE + verhuizersbezetting','Eigenaar-afhankelijkheid (vergunningen op naam)','Sleutelpersonen (planner, ploegleider)','Interne opvolger aanwezig','Tweede echelon / managementlaag onder eigenaar','Key-person-afhankelijkheid (% omzet/relaties aan 1 persoon)']},
        {id:'compliance',titel:'Vergunningen',items:['NIWO-vergunning','Keurmerk Erkende Verhuizer (indien van toepassing)','Lopende claims / geschillen','Wagenpark/liften in eigendom of lease']},
        {id:'it',titel:'Systemen',items:['Planningssoftware / offertesysteem','Track&trace','Automatiseringsgraad']},
        {id:'juridisch',titel:'Juridisch & fiscaal',items:['Rechtsvorm + eigendomsstructuur','VPB/BTW openstaande discussies','Lopende claims']},
        {id:'strategisch',titel:'Strategie',items:['Marktpositie + regio','Specialisme (internationaal/opslag/kunst)','Groeimogelijkheden','Gewenste vervolgstap + tijdlijn']}]
    };

    // Bepaal fase op basis van LoI-status — alleen een echte handtekening (loi_getekend) telt,
    // niet loi_datum (dat betekent slechts "aangemaakt/verstuurd"), zelfde correctie als in
    // mna/06-schermen.js (regressie juli 2026).
    var ivFase = forcedFase || ((S.loiGetekend || t2.loi_getekend) ? '2' : '1');
    var ivFaseLabel = ivFase === '2' ? 'Fase 2 — Volledige Due Diligence (post-LoI)' : 'Fase 1 — Oriëntatie (pre-LoI)';

    var sector = (t2.sector||'accountancy').toLowerCase();
    if(!sectoren[sector]) sector = 'accountancy';

    // Fase-2 categorieen zijn uitgebreider
    var sectoren2 = {
      accountancy: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Onderhanden werk / OHW','Debiteurenanalyse (>90 dagen)','WKR-controle','Dividendhistorie 3 jaar','Kostenstructuur jaar 3 (volledig)']},
        {id:'commercieel',titel:'Commercial DD',items:['Klantverloop (churn) per jaar','Gemiddelde klantduur','Cross-sell percentage','Retentierisico sleutelklanten bij overname']},
        {id:'partners',titel:'HR DD',items:['Partners met pensioen <5 jaar','Personeelsverloop (%)','RA/AA in opleiding','Partnerovereenkomsten + concurrentiebedingen','Pensioenregeling (soort + kosten)','Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)']},
        {id:'compliance',titel:'Compliance DD',items:['Beroepsaansprakelijkheidsclaims (details)','Wwft-procedures up-to-date','Klachtenregister','Toetsingsrapporten NBA']},
        {id:'it',titel:'IT DD',items:['Licenties overdraagbaar bij overname','Datamigratierisico','IT-kosten (% omzet)','Cybersecurity / incidenten','AVG-documentatie']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huurcontracten (looptijd + overdraagbaarheid)','Change-of-control clausules','Claims + garanties (details)','Leaseverplichtingen','Tax DD: BTW, loonheffing, VPB-aangiften 3 jaar','Beroepsaansprakelijkheidsverzekering']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','AI-impact op dienstenmix (kwantitatief)','Operationele schaalbaarheid','Cultuurfit + integratieplan','Voorkeur dealstructuur (lock-box vs completion accounts)']}],
      mkb: [{id:'financieel',titel:'Financial & Tax DD',items:['Genormaliseerde EBITDA (gevalideerd)','Werkkapitaalanalyse (NWC)','Capex-historie + investeringsbehoefte','Voorraadomzetsnelheid','Tax DD: BTW, loonheffing, VPB']},
        {id:'commercieel',titel:'Commercial DD',items:['Klant- en leverancierscontracten','Leveranciersafhankelijkheid','Change-of-control clausules','Marktaandeel validatie','Operationele schaalbaarheid']},
        {id:'partners',titel:'HR DD',items:['Arbeidscontracten volledig','Pensioenregeling','CAO-verplichtingen','Ziekteverzuim','IP / intellectueel eigendom','Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)']},
        {id:'compliance',titel:'Legal DD',items:['Huurcontract (looptijd + overdraagbaarheid)','Milieu-/omgevingsvergunning','Alle claims + garanties','Vastgoed taxatie']},
        {id:'it',titel:'IT DD',items:['Licenties overdraagbaar','Cybersecurity','AVG-compliance']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Schaalbaarheid supply chain','Cultuurfit + integratieplan','Dealstructuur voorkeur']}],
      zorg: [{id:'financieel',titel:'Financial DD',items:['Rechtmatigheidsonderzoek zorgverantwoording','BTW-vrijstellingen analyse','Subsidiecontroles','Werkkapitaalanalyse']},
        {id:'patienten',titel:'Cliënt DD',items:['Patiëntuitstroom per jaar','Wachtlijstanalyse','Overdraagbaarheid patiëntenbestand (BIG)']},
        {id:'personeel',titel:'HR DD',items:['Wet DBA / ZZP-risicos','CAO + verplichtingen','Pensioenregeling','Arbeidscontracten volledig','Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)']},
        {id:'compliance',titel:'Compliance DD',items:['IGJ-rapportages volledig','Wkkgz-audit','AVG/privacy patiëntgegevens (details)','WTZa-vergunning']},
        {id:'it',titel:'IT DD',items:['Cybersecurity + NEN 7510','AVG patiëntgegevens (details)','EPD contracten']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huurcontract + overdraagbaarheid','BTW-vrijstellingen','Goodwill-onderbouwing','Claims + garanties details']}],
      // itsoftware ontbrak ook hier — zie toelichting bij sectoren.itsoftware hierboven.
      itsoftware: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Cohort-analyse LTV/CAC per cohort','Contractuele recurring-omzet verificatie','Kostenstructuur R&D/Sales/G&A volledig']},
        {id:'commercieel',titel:'Commercial DD',items:['Churn per cohort (logo vs. revenue)','NPS-onderbouwing','Technische schuld gekwantificeerd','Product-roadmap + concurrentiepositie']},
        {id:'partners',titel:'HR & IP DD',items:['IP-eigenaarschap geverifieerd (werknemers + contractors)','Bus factor / kennisdocumentatie','Arbeidscontracten incl. IP-clausules','Teambereidheid bij nieuwe eigenaar','Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)']},
        {id:'compliance',titel:'Security & Compliance DD',items:['ISO 27001/SOC2/NEN7510-status','Pentest-rapportage volledig','Open source licentie-audit (GPL-risico)','SLA-nakoming historisch']},
        {id:'it',titel:'Tech DD',items:['Vendor lock-in beoordeling','Uptime/availability-historie','Monitoring/DevOps-tooling','Technische schuld % van dev-capaciteit']},
        {id:'juridisch',titel:'Legal & IP DD',items:['IP-registraties (patenten/merken/octrooien)','Change-of-control-clausules klantcontracten','Fiscale risicos (WBSO/innovatiebox)','Openstaande IP-geschillen']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrentieanalyse gedetailleerd','AI-impact op product/concurrenten','Synergiemogelijkheden met koper gekwantificeerd','Cultuurfit engineering-team']}],
      // bouw/transport/handel toegevoegd 15 sep 2026 — zie toelichting bij sectoren.bouw hierboven.
      // Items komen 1-op-1 uit de fase-2 dataFields van de bijbehorende sectorprofielen.
      bouw: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Onderhanden werk (OHW) per project gewaardeerd','Garantievoorziening (10-jaar aansprakelijkheid)','Werkkapitaalanalyse (NWC)','Capex-historie materieel + investeringsbehoefte']},
        {id:'commercieel',titel:'Commercial DD',items:['Projectmix (woningbouw/utiliteit/infra/renovatie)','Afhankelijkheid vaste onderaannemers (contract/exclusiviteit)','Marktaandeel validatie','Operationele schaalbaarheid']},
        {id:'partners',titel:'HR DD',items:['Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)','Personeelsverloop (%)','ZZP-afhankelijkheid (%)','CAO Bouw & Infra van toepassing','Vakbekwaamheidscertificaten (VCA-persoon, lasdiploma)','Pensioenregeling (bedrijfstakpensioenfonds)']},
        {id:'compliance',titel:'Compliance DD',items:['VCA-certificering (niveau + geldigheid)','CAR-verzekering / aansprakelijkheidsverzekering','Lopende garantie-/gebrekenclaims','Milieu-/bodemrisico projectlocaties']},
        {id:'it',titel:'IT DD',items:['Overige systemen (inkoop/materieelbeheer/HR)','Licenties overdraagbaar','Cybersecurity','AVG-documentatie']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huisvesting (kantoor/loods) overdraagbaarheid','Onderaannemers-/leverancierscontracten + exclusiviteit','Change-of-control clausules','Tax DD: BTW/loonheffing/VPB 3 jaar','Leaseverplichtingen materieel/voertuigen']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Impact verduurzamingseisen (BENG/circulair bouwen)','Cultuurfit + integratieplan','Dealstructuur voorkeur']}],
      transport: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Werkkapitaalanalyse (NWC)','Capex-historie wagenpark + vervangingsinvestering','Kostenstructuur brandstof/energie (% omzet)']},
        {id:'commercieel',titel:'Commercial DD',items:['Vervoersmix (binnenlands/internationaal/gekoeld/specialistisch)','Afhankelijkheid onderaannemer-vervoerders (contract/exclusiviteit)','Marktaandeel validatie','Operationele schaalbaarheid']},
        {id:'partners',titel:'HR DD',items:['Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)','Personeelsverloop chauffeurs/staf (%)','Rijbewijs code 95 / nascholingscertificaten actueel','CAO Beroepsgoederenvervoer/Logistiek van toepassing','Pensioenregeling (bedrijfstakpensioenfonds Vervoer)']},
        {id:'compliance',titel:'Compliance DD',items:['Kwaliteitscertificering (ISO/keurmerk transport)','CMR-verzekering / vervoerdersaansprakelijkheid','Milieuzone-toegang / Euro-emissieklasse wagenpark','Openstaande procedures']},
        {id:'it',titel:'IT DD',items:['Overige systemen (facturatie/HR/onderhoudsbeheer)','Licenties overdraagbaar','Cybersecurity','AVG-compliance']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huisvesting (depot/kantoor) overdraagbaarheid','Onderaannemers-/leverancierscontracten + exclusiviteit','Change-of-control clausules','Tax DD: BTW/loonheffing/VPB 3 jaar','Leaseverplichtingen voertuigen/materieel']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Impact vervoersverduurzaming (elektrificatie, CO2-normen)','Cultuurfit + integratieplan','Dealstructuur voorkeur']}],
      handel: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Voorraadomzetsnelheid (x per jaar)','Werkkapitaalanalyse (NWC)','Capex-historie magazijn/logistiek']},
        {id:'commercieel',titel:'Commercial DD',items:['Productmix / assortiment (details)','Leveranciersafhankelijkheid (contract/exclusiviteit)','Marktaandeel validatie','Operationele schaalbaarheid']},
        {id:'partners',titel:'HR DD',items:['Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)','Personeelsverloop (%)','CAO van toepassing','Pensioenregeling']},
        {id:'compliance',titel:'Compliance DD',items:['Kwaliteitscertificaten / keurmerken','Douane-/AEO-status bij import/export','Milieu-/omgevingsvergunning (opslag)','Openstaande procedures']},
        {id:'it',titel:'IT DD',items:['Overige systemen (inkoop/voorraad/HR)','Licenties overdraagbaar','Cybersecurity','AVG-compliance']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huurcontract magazijn/kantoor overdraagbaarheid','Leverancierscontracten + exclusiviteit','Change-of-control clausules','Tax DD: BTW/loonheffing/VPB 3 jaar','Leaseverplichtingen apparatuur/voertuigen']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Impact digitalisering/marktdisruptie (bijv. directe fabrikantverkoop)','Cultuurfit + integratieplan','Dealstructuur voorkeur']}],
      consultancy: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Onderhanden werk (onbelaste uren) gewaardeerd','Werkkapitaalanalyse (NWC)','Kostenstructuur inhuur zzp/freelance (% omzet)']},
        {id:'commercieel',titel:'Commercial DD',items:['Gem. omzet per klant/opdracht','Change-of-control-clausules klantcontracten','Marktaandeel validatie','Schaalbaarheid van het adviesmodel']},
        {id:'partners',titel:'HR DD',items:['Aanblijf-/retentieafspraken sleuteladviseurs (bonus, earn-in, lock-up)','Personeelsverloop adviseurs (%)','ZZP-afhankelijkheid (%)','Non-concurrentie-/relatiebedingen adviseurs','Vakcertificeringen']},
        {id:'compliance',titel:'Compliance DD',items:['Kwaliteitscertificeringen (bijv. ISO 9001)','AVG/verwerkersovereenkomsten','Wwft (indien financieel/fiscaal advies)','Eigen methodieken/frameworks vastgelegd']},
        {id:'it',titel:'IT DD',items:['Kennismanagement (methodieken/templates overdraagbaar)','Licenties overdraagbaar','Cybersecurity']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huisvesting (kantoor) overdraagbaarheid','Klantcontracten (looptijd/opzegtermijn/exclusiviteit)','Change-of-control clausules','Tax DD: BTW/loonheffing/VPB 3 jaar']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Impact AI/automatisering op het adviesmodel','Cultuurfit + integratieplan','Dealstructuur voorkeur']}],
      verhuizingen: [{id:'financieel',titel:'Financial DD',items:['Genormaliseerde EBITDA (gevalideerd)','Werkkapitaalanalyse (NWC)','Capex-historie wagenpark/liften + vervangingsinvestering','Kostenstructuur brandstof/materiaal (% omzet)']},
        {id:'commercieel',titel:'Commercial DD',items:['Dienstenmix (particulier/zakelijk/internationaal/opslag)','Afhankelijkheid onderaannemer-verhuizers (contract/exclusiviteit)','Marktaandeel validatie','Operationele schaalbaarheid']},
        {id:'partners',titel:'HR DD',items:['Aanblijf-/retentieafspraken management (bonus, earn-in, lock-up)','Personeelsverloop verhuizers/staf (%)','Flexschil hoogseizoen (%)','CAO Verhuisbranche van toepassing','Pensioenregeling']},
        {id:'compliance',titel:'Compliance DD',items:['Keurmerk Erkende Verhuizer (status)','CMR-verzekering / inboedelverzekering klant','Klachtenregeling/geschillencommissie','Openstaande procedures/klachten']},
        {id:'it',titel:'IT DD',items:['Overige systemen (facturatie/HR/voorraad materiaal)','Licenties overdraagbaar','Cybersecurity','AVG-compliance']},
        {id:'juridisch',titel:'Legal & Tax DD',items:['Huisvesting/opslagdepot overdraagbaarheid','Contracten met makelaars/relocatiebureaus + exclusiviteit','Change-of-control clausules','Tax DD: BTW/loonheffing/VPB 3 jaar','Leaseverplichtingen voertuigen/liften']},
        {id:'strategisch',titel:'Operational DD',items:['Concurrenten + marktaandeel','Impact vervoersverduurzaming (elektrificatie, CO2-normen)','Cultuurfit + integratieplan','Dealstructuur voorkeur']}]
    };

    var categorieen = ivFase === '2' ? (sectoren2[sector]||sectoren2.accountancy) : sectoren[sector];

    // Modal met aanvinkbare categorieën
    var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:200;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    var mo=document.createElement('div');mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','infoverzoek-modal-titel');mo.style.cssText='background:var(--panel);border-radius:10px;padding:2rem;max-width:720px;width:100%;max-height:92vh;overflow-y:auto';

    var catHtml = '';
    categorieen.forEach(function(cat, ci){
      catHtml += '<div style="margin-bottom:12px;border:1px solid #e4e0db;border-radius:8px;overflow:hidden">'
        + '<label style="display:flex;align-items:center;gap:10px;padding:10px 14px;background:#f7f5f2;color:#2a2825;cursor:pointer;font-weight:600;font-size:13px">'
        + '<input type="checkbox" class="iv-cat-check" data-ci="'+ci+'" checked style="width:15px;height:15px;accent-color:#1a7a5e"> '
        + cat.titel + '</label>'
        + '<div class="iv-items-'+ci+'" style="padding:8px 14px 10px 38px">';
      cat.items.forEach(function(item, ii){
        catHtml += '<label style="display:flex;align-items:center;gap:8px;font-size:12px;color:#5a5854;padding:2px 0;cursor:pointer">'
          + '<input type="checkbox" class="iv-item-check" data-ci="'+ci+'" data-ii="'+ii+'" checked style="accent-color:#1a7a5e"> '
          + esc(item) + '</label>';
      });
      catHtml += '<textarea class="iv-extra-'+ci+'" placeholder="Aanvullende toelichting of specifieke documenten voor deze categorie (optioneel)..." style="width:100%;margin-top:6px;font-size:11px;color:#8a8880;background:#fafaf8;border:1px solid #e4e0db;border-radius:4px;padding:6px 8px;font-family:IBM Plex Sans,sans-serif;resize:vertical;min-height:40px"></textarea>'
        + '</div></div>';
    });

    var deadline=new Date(Date.now()+14*24*3600*1000).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});

    mo.innerHTML='<div id="infoverzoek-modal-titel" style="font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:.25rem">&#128203; Informatieverzoek samenstellen</div>'
      +'<div style="display:inline-block;background:'+(ivFase==="2"?"var(--info-bg)":"var(--teal-bg)")+';border:1px solid '+(ivFase==="2"?"var(--info)":"var(--teal)")+';color:'+(ivFase==="2"?"var(--info)":"var(--teal)")+';font-size:11px;font-weight:600;padding:3px 10px;border-radius:12px;margin-bottom:1rem">'+(ivFase==="2"?"🔍 Fase 2 — Volledige DD (post-LoI)":"📋 Fase 1 — Oriëntatie (pre-LoI)")+'</div>'
      +'<div style="font-size:12px;color:#8a8880;margin-bottom:1.25rem">Vink aan welke categorieën en vragen u wilt meesturen. U kunt per categorie een toelichting toevoegen.</div>'
      +'<div style="margin-bottom:1rem"><label for="iv-deadline" style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px">Deadline (aanpasbaar)</label>'
      +'<input type="text" id="iv-deadline" value="'+deadline+'" style="background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;width:200px"></div>'
      +'<div style="margin-bottom:1rem"><label for="iv-bericht" style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px">Persoonlijk bericht (optioneel)</label>'
      +'<textarea id="iv-bericht" rows="2" placeholder="Voeg een persoonlijk bericht toe..." style="width:100%;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:7px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px;resize:vertical"></textarea></div>'
      +catHtml
      +'<div style="margin-bottom:1rem;margin-top:1rem"><label for="bg-iv-email" style="font-size:10px;font-weight:600;text-transform:uppercase;color:#8a8880;display:block;margin-bottom:4px">Stuur naar</label>'
      +'<input type="email" id="bg-iv-email" value="'+esc(t2.contact_email||'')+'" style="width:100%;background:#f0eeea;color:#2a2825;border:1px solid #c8c5bc;border-radius:6px;padding:9px 11px;font-family:IBM Plex Sans,sans-serif;font-size:13px"></div>'
      +'<div id="bg-iv-err" style="display:none;color:#e05252;font-size:12px;margin-bottom:.5rem"></div>'
      +'<div style="display:flex;gap:8px;justify-content:flex-end">'
      +'<button id="bg-iv-preview" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">&#128065; Preview</button>'
      +'<button id="bg-iv-ann" style="background:transparent;border:1px solid #c8c5bc;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'
      +'<button id="bg-iv-ok" style="background:#1a7a5e;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">&#9993; Verstuur</button>'
      +'</div>';

    ov.appendChild(mo);document.body.appendChild(ov);
    ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
    document.getElementById('bg-iv-ann').onclick=function(){document.body.removeChild(ov);};

    // Helper: bouw HTML mail op basis van selecties
    function bouwMailHtml(){
      var dl = document.getElementById('iv-deadline').value || deadline;
      var bericht = document.getElementById('iv-bericht').value.trim();
      var geselecteerd = [];
      categorieen.forEach(function(cat, ci){
        var catCheck = mo.querySelector('.iv-cat-check[data-ci="'+ci+'"]');
        if(!catCheck||!catCheck.checked) return;
        var items = [];
        cat.items.forEach(function(item, ii){
          var itemCheck = mo.querySelector('.iv-item-check[data-ci="'+ci+'"][data-ii="'+ii+'"]');
          if(itemCheck&&itemCheck.checked) items.push(item);
        });
        var extra = (mo.querySelector('.iv-extra-'+ci)||{}).value||'';
        if(items.length||extra) geselecteerd.push({titel:cat.titel, items:items, extra:extra.trim()});
      });
      var tabelRows = '';
      geselecteerd.forEach(function(g, gi){
        var bg = gi%2===0?'#f0eeea':'#fff';
        var itemsHtml = g.items.map(function(i){return '<li style="margin:2px 0">'+esc(i)+'</li>';}).join('');
        if(g.extra) itemsHtml += '<li style="margin:4px 0;color:#8a8880;font-style:italic">'+esc(g.extra)+'</li>';
        tabelRows += '<tr style="background:'+bg+'"><td style="padding:10px 14px;font-weight:600;border:1px solid #ddd;vertical-align:top;white-space:nowrap">'+esc(g.titel)+'</td>'
          +'<td style="padding:10px 14px;border:1px solid #ddd"><ul style="margin:0;padding-left:16px;font-size:13px;color:#5a5854">'+itemsHtml+'</ul></td></tr>';
      });
      var html='<div style="font-family:sans-serif;max-width:640px;margin:0 auto">'
        +'<div style="background:#1a7a5e;color:#fff;padding:1.5rem;border-radius:8px 8px 0 0"><h2 style="margin:0;font-size:1.1rem">Informatieverzoek M&A — '+esc(t2.kantoor_naam||'Uw kantoor')+'</h2></div>'
        +'<div style="background:#fff;border:1px solid #ddd;border-top:none;padding:1.5rem;border-radius:0 0 8px 8px">'
        +'<p style="font-size:14px;color:#2a2825">Beste '+esc(t2.contact_naam||'relatie')+',</p>'
        +(bericht?'<p style="font-size:13px;color:#5a5854;line-height:1.7">'+esc(bericht)+'</p>':'')
        +'<p style="font-size:13px;color:#5a5854;line-height:1.7">In het kader van het M&A-traject ontvangen wij graag onderstaande informatie vóór <strong>'+esc(dl)+'</strong>.</p>'
        +'<p style="font-size:13px;color:#5a5854;line-height:1.7">U kunt de documenten en gegevens direct uploaden via uw persoonlijke omgeving:</p>'
        +'<div style="background:#f0faf6;border:1px solid #0a3d2e;border-radius:8px;padding:1.25rem;margin:1.25rem 0">'
        +'<div style="font-size:11px;font-weight:600;color:#145f48;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.5rem">Uw persoonlijke uploadomgeving</div>'
        +'<div style="font-family:monospace;background:#fff;border:1px solid #ddd;padding:.75rem;border-radius:6px;font-size:13px;margin-bottom:.5rem"><a href="'+mnaUrl+'" style="color:#1a7a5e">'+mnaUrl+'</a></div>'
        +'<div style="font-size:12px;color:#8a8880">Toegangscode: <strong style="font-family:monospace;color:#1a7a5e;font-size:14px">'+esc(verkoperCode)+'</strong></div>'
        +'</div>'
        +(tabelRows?'<p style="font-size:13px;font-weight:600;color:#2a2825;margin-bottom:.5rem">Benodigde informatie:</p>'
        +'<table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:1.25rem">'+tabelRows+'</table>':'')
        +'<p style="font-size:12px;color:#8a8880">Heeft u vragen? Neem gerust contact op.<br>'
        +esc(t2.begeleider_naam||'Uw begeleider')+' — <a href="mailto:'+esc(begeleiderWeergaveEmail(t2.begeleider_email))+'" style="color:#1a7a5e">'+esc(begeleiderWeergaveEmail(t2.begeleider_email))+'</a></p>'
        +'<p style="font-size:12px;color:#8a8880;margin-top:.75rem">Met vriendelijke groet,<br><strong>'+esc(t2.begeleider_naam||'Uw begeleider')+'</strong><br>'
        +'<span style="color:#aaa">Senior M&A-adviseur · ' + esc(t2.begeleider_bedrijf||BRAND.bedrijfKort) + '</span></p>'
        +'</div></div>';
      return html;
    }

    // Preview knop
    document.getElementById('bg-iv-preview').onclick=function(){
      var html = bouwMailHtml();
      var pvOv=document.createElement('div');pvOv.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:300;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var pvMo=document.createElement('div');pvMo.setAttribute('role','dialog');pvMo.setAttribute('aria-modal','true');pvMo.setAttribute('aria-labelledby','pv-modal-titel');pvMo.style.cssText='background:var(--panel);border-radius:10px;padding:1.5rem;max-width:680px;width:100%;max-height:90vh;overflow-y:auto';
      pvMo.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">'
        +'<div id="pv-modal-titel" style="font-weight:600;font-size:13px">Preview e-mail</div>'
        +'<button id="pv-sluit" style="background:none;border:none;font-size:18px;cursor:pointer;color:#8a8880">&times;</button></div>'
        +'<div style="border:1px solid #ddd;border-radius:6px;padding:1rem">'+html+'</div>';
      pvOv.appendChild(pvMo);document.body.appendChild(pvOv);
      pvOv.addEventListener('click',function(e){if(e.target===pvOv)document.body.removeChild(pvOv);});
      pvMo.querySelector('#pv-sluit').onclick=function(){document.body.removeChild(pvOv);};
    };

    document.getElementById('bg-iv-ok').onclick=async function(){
      var email=document.getElementById('bg-iv-email').value.trim();
      var ivErr=document.getElementById('bg-iv-err');
      if(!email){ivErr.style.display='block';ivErr.textContent='E-mailadres verplicht.';return;}
      if(!verkoperCode){ivErr.style.display='block';ivErr.textContent='De verkopercode van dit traject is nog niet beschikbaar. Ververs het dashboard en probeer het opnieuw.';return;}
      var html = bouwMailHtml();
      var sb=this;sb.disabled=true;sb.textContent='Versturen...';
      var er=await fetch(WORKER+'/mna/mail-begeleider',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey},
        body:JSON.stringify({to:email,naam:t2.contact_naam,trajectNaam:t2.kantoor_naam,tussenCode:verkoperCode,html:html})}).then(function(r){return r.json();}).catch(function(){return{};});
      if(er.ok){
        // Sla selectie op zodat formulier velden kan filteren
        var selectieData = {};
        categorieen.forEach(function(cat, ci){
          var catCheck = mo.querySelector('.iv-cat-check[data-ci="'+ci+'"]');
          if(!catCheck||!catCheck.checked) return;
          var items = [];
          cat.items.forEach(function(item, ii){
            var itemCheck = mo.querySelector('.iv-item-check[data-ci="'+ci+'"][data-ii="'+ii+'"]');
            if(itemCheck&&itemCheck.checked) items.push(item);
          });
          if(items.length) selectieData[cat.id] = items;
        });
        fetch(WORKER+'/mna/infoverzoek/opslaan',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({code:S.code,selectie:selectieData,fase:ivFase,auteur:S.traject&&S.traject.begeleider_naam||'Begeleider'})
        }).catch(function(){});
        document.body.removeChild(ov);toast(er.overgeslagen?'Informatieverzoek klaargezet. Dit is een testadres; er is geen e-mail verstuurd.':'Informatieverzoek verstuurd.','ok');
      }
      else{ivErr.style.display='block';ivErr.textContent='Fout: '+(er.error||'onbekend');sb.disabled=false;sb.textContent='Verstuur';}
    };
    if(ibtn){ibtn.disabled=false;ibtn.innerHTML='&#128203; Informatieverzoek';}
  }
  document.getElementById('bg-infoverzoek-actie').onclick=function(){ openInformatieverzoek(null, this); };
  var infoverzoek2Btn=document.getElementById('bg-infoverzoek2-actie');
  if(infoverzoek2Btn)infoverzoek2Btn.onclick=function(){ openInformatieverzoek('2', this); };

  // ── Documenten sectie begeleider ──
  var bgDocsEl = document.getElementById('bg-docs-sectie');
  if (bgDocsEl) {
    // Productpunt 16 (13 okt 2026): alleen het antwoord van de laatste laadBgDocs voor dezelfde sessie,
    // code en nog getoonde sectie wordt verwerkt; een mislukte leesactie is nooit "Nog geen documenten".
    var bgDocsLaadNr=0;
    async function laadBgDocs() {
      var nr=++bgDocsLaadNr, sessie=S, code=S.code;
      bgDocsEl.innerHTML = '<div style="font-size:12px;color:var(--muted)">Laden...</div>';
      try {
        var versies = await leesVersieLijst(WORKER+'/mna/versies/'+S.code).catch(function(){ return null; });
        if (nr!==bgDocsLaadNr||S!==sessie||S.code!==code||document.getElementById('bg-docs-sectie')!==bgDocsEl) return;
        if (!versies) {
          bgDocsEl.innerHTML='<div style="font-size:12px;color:var(--red);font-style:normal">De documentgeschiedenis kon niet worden geladen. <button class="btn-ghost bg-docs-opnieuw" style="font-size:10px;padding:2px 10px;margin-left:4px">Opnieuw proberen</button></div>';
          var opnieuwBtn=bgDocsEl.querySelector('.bg-docs-opnieuw');
          if (opnieuwBtn) opnieuwBtn.addEventListener('click', function(){ laadBgDocs(); });
          return;
        }
        if (!versies.length) { bgDocsEl.innerHTML='<div style="font-size:12px;color:var(--muted);font-style:italic">Nog geen documenten.</div>'; return; }
        var labels={nda:'NDA',loi:'LoI',bem:'Bemiddelingsovereenkomst',bem_verk:'Bemiddelingsovereenkomst',bem_koper:'Bemiddelingsovereenkomst',excl:'Exclusiviteitsbrief',exclusief:'Exclusiviteitsbrief',bem_upload:'BEM (geüpload)',excl_upload:'Excl (geüpload)',nda_upload:'NDA (geüpload)',loi_upload:'LoI (geüpload)'};
        var kleuren={nda:'#7c5cbf',loi:'var(--gold)',bem:'#2a5ea0',bem_verk:'#2a5ea0',bem_koper:'#2a5ea0',excl:'var(--teal)',exclusief:'var(--teal)',bem_upload:'#2a5ea0',excl_upload:'var(--teal)',nda_upload:'#7c5cbf',loi_upload:'var(--gold)'};
                // Toon alleen laatste versie per doc-type
        var getoond = {};
        var versiesGefilterd = versies.filter(function(v){
          var key = v.doc_type;
          if(getoond[key]) return false;
          getoond[key] = true;
          return true;
        });

        var html='<div style="display:flex;flex-direction:column;gap:6px">';
        versiesGefilterd.forEach(function(v){
          var dt=new Date(v.created_at).toLocaleString('nl-NL',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
          var kleur=kleuren[v.doc_type]||'var(--teal)';
          var isUpload=!!v.is_upload;
          html+='<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.5rem .875rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
            +'<span style="font-size:11px;font-weight:600;color:'+kleur+';min-width:160px">'+(labels[v.doc_type]||v.doc_type)+(isUpload?'':' v'+v.versie)+'</span>'
            +'<span style="font-size:11px;color:var(--muted)">'+dt+'</span>'
            +(isUpload
              ?'<a href="'+WORKER+'/mna/document/download/'+esc(v.id)+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost" style="font-size:10px;padding:2px 10px;margin-left:auto;text-decoration:none">&#8681; Download</a>'
              :'<button class="btn-ghost bg-versie-open" data-id="'+esc(v.id)+'" style="font-size:10px;padding:2px 10px;margin-left:auto">&#128065; Lezen</button>'
              +'<button class="btn-ghost bg-versie-del" data-id="'+esc(v.id)+'" style="font-size:10px;padding:2px 6px;color:var(--red);border-color:var(--red);margin-left:4px">&#10005;</button>')
            +'</div>';
        });
                html+='</div>';
        bgDocsEl.innerHTML=html;
        // Delete handlers
        bgDocsEl.querySelectorAll('.bg-versie-del').forEach(function(btn){
          btn.addEventListener('click',async function(){
            if(!confirm('Documentversie verwijderen?'))return;
            var delResp=await fetch(WORKER+'/mna/versie/delete/'+btn.dataset.id,{method:'POST',headers:{'x-tussen-key':S._bgKey||''}}).then(function(r){return r.json();}).catch(function(){return{error:'Verbindingsfout'};});
            if(delResp&&delResp.error){toast('Verwijderen mislukt: '+delResp.error,'err');return;}
            laadBgDocs();
          });
        });

        bgDocsEl.querySelectorAll('.bg-versie-open').forEach(function(btn){
          btn.addEventListener('click', async function(){
            var vr=await fetch(WORKER+'/mna/versie/'+btn.dataset.id+'?code='+encodeURIComponent(S.code));
            var vd=await vr.json();
            var ov2=document.createElement('div');ov2.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
            var mo2=document.createElement('div');mo2.setAttribute('role','dialog');mo2.setAttribute('aria-modal','true');mo2.setAttribute('aria-labelledby','versie-modal-titel');mo2.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:700px;width:100%;max-height:85vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,.25)';
            var docLabel=(labels[vd.doc_type]||vd.doc_type)+' — versie '+vd.versie;
            mo2.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">'
              +'<div id="versie-modal-titel" style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--head)">'+esc(docLabel)+'</div>'
              +'<button id="bg-vd-sluit" class="btn-ghost" style="font-size:12px;padding:4px 12px">&#10005;</button></div>'
              +'<textarea readonly style="width:100%;height:400px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:1rem;font-family:Georgia,serif;font-size:12px;line-height:1.8;color:var(--sub);outline:none;resize:vertical">'+esc(vd.tekst||'')+'</textarea>'
              +'<div style="display:flex;gap:8px;margin-top:.75rem;justify-content:flex-end">'
              +'<button class="btn-ghost bg-vd-print" style="font-size:12px;padding:6px 14px">&#128196; Print</button>'
              +'<button class="btn-ghost" id="bg-vd-sluit2" style="font-size:12px;padding:6px 14px">Sluiten</button>'
              +'</div>';
            ov2.appendChild(mo2);document.body.appendChild(ov2);
            ov2.addEventListener('click',function(e){if(e.target===ov2)document.body.removeChild(ov2);});
            mo2.querySelector('#bg-vd-sluit').onclick=function(){document.body.removeChild(ov2);};
            mo2.querySelector('#bg-vd-sluit2').onclick=function(){document.body.removeChild(ov2);};
            mo2.querySelector('.bg-vd-print').onclick=function(){ printDoc(vd.tekst||'', docLabel, vd.doc_type); };
          });
        });
      } catch(e) { bgDocsEl.innerHTML='<div style="font-size:12px;color:var(--red)">Fout: '+e.message+'</div>'; }
    }
    laadBgDocs();

    // Wijzigingen-overzicht (dataintegriteit): pull-down paneel + meldingsbadge voor wat de
    // verkoper heeft aangepast (veldwijzigingen, documentuploads, documentverwijderingen).
    (function initWijzigingenPanel(){
      var hdr=document.getElementById('wz-toggle-hdr');
      var body=document.getElementById('wz-body');
      var badge=document.getElementById('wz-badge');
      var chevron=document.getElementById('wz-chevron');
      if(!hdr)return;
      var wijzigingenData=[];
      var gezienKey='ki_wz_gezien_'+S.code;
      var faseLabels=getFaseLabels();
      var typeIcons={veld:'&#9998;',document_upload:'&#128196;',document_verwijderd:'&#128465;'};
      var rolLabels={verkoper:'Verkoper',koper:'Koper',tussenpersoon:'Begeleider',admin:'Beheer'};
      function laadWijzigingen(){
        fetch(WORKER+'/mna/wijzigingen/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}})
          .then(function(r){return r.json();})
          .then(function(d){
            wijzigingenData=d.wijzigingen||[];
            var laatstGezien=parseInt(localStorage.getItem(gezienKey)||'0',10);
            var nieuw=wijzigingenData.filter(function(w){return w.created_at>laatstGezien;}).length;
            if(nieuw>0){badge.textContent=nieuw+' nieuw';badge.style.display='inline-block';}
            else{badge.style.display='none';}
          }).catch(function(){});
      }
      function renderLijst(){
        if(!wijzigingenData.length){body.innerHTML='<div style="font-size:12px;color:var(--muted);font-style:italic;padding-top:.5rem">Nog geen wijzigingen vastgelegd.</div>';return;}
        var html='<div style="display:flex;flex-direction:column;gap:6px;padding-top:.5rem;max-height:340px;overflow-y:auto">';
        wijzigingenData.forEach(function(w){
          var dt=new Date(w.created_at).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
          var inhoud='';
          if(w.type==='veld'){
            inhoud='<strong>'+esc(w.veld_label)+'</strong>'+(faseLabels[w.fase_id]?' ('+faseLabels[w.fase_id]+')':'')+'<br><span style="color:var(--muted)">'+(w.oude_waarde?esc(w.oude_waarde)+' &#8594; ':'')+'<strong style="color:var(--sub)">'+esc(w.nieuwe_waarde)+'</strong></span>';
          } else if(w.type==='document_upload'){
            inhoud='Document geüpload: <strong>'+esc(w.document_naam)+'</strong>'+(faseLabels[w.fase_id]?' ('+faseLabels[w.fase_id]+')':'');
          } else if(w.type==='document_verwijderd'){
            inhoud='Document verwijderd: <strong>'+esc(w.document_naam)+'</strong>'+(faseLabels[w.fase_id]?' ('+faseLabels[w.fase_id]+')':'');
          }
          html+='<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .75rem;font-size:12px">'
            +'<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:.3rem">'
            +'<span style="font-weight:600;color:var(--teal)">'+(typeIcons[w.type]||'')+' '+(rolLabels[w.rol]||w.rol)+(w.auteur_naam?' ('+esc(w.auteur_naam)+')':'')+'</span>'
            +'<span style="color:var(--muted);font-size:11px">'+dt+'</span>'
            +'</div><div style="color:var(--sub);line-height:1.5">'+inhoud+'</div></div>';
        });
        html+='</div>';
        body.innerHTML=html;
      }
      hdr.onclick=function(){
        var open=body.style.display!=='none';
        if(open){body.style.display='none';chevron.innerHTML='&#9660;';}
        else{
          body.style.display='block';chevron.innerHTML='&#9650;';
          renderLijst();
          localStorage.setItem(gezienKey,String(Date.now()));
          badge.style.display='none';
        }
      };
      laadWijzigingen();
    })();

    // Biedingen van de koper (11 sep 2026) — zelfde collapsible+badge-patroon als het
    // Wijzigingen-paneel hierboven. Het element bestaat alleen als de HTML-render dit een
    // sell-side-mandaat vond (t.opdrachtgever_rol==='verkoper'), dus geen aparte check hier nodig.
    (function initKoperBodPanel(){
      var hdr=document.getElementById('kb-toggle-hdr');
      var body=document.getElementById('kb-panel-body');
      var badge=document.getElementById('kb-badge');
      var chevron=document.getElementById('kb-chevron');
      if(!hdr)return;
      var biedingenData=[];
      var gezienKey='ki_kb_gezien_'+S.code;
      function laadBiedingen(cb){
        fetch(WORKER+'/mna/begeleider/biedingen/'+S.code,{headers:{'x-tussen-key':S._bgKey||''}})
          .then(function(r){return r.json();})
          .then(function(d){
            biedingenData=d.biedingen||[];
            var laatstGezien=parseInt(localStorage.getItem(gezienKey)||'0',10);
            var nieuwBiedingen=biedingenData.filter(function(b){return b.ingediend_op>laatstGezien&&b.bron!=='geregistreerd_adviseur';});
            var nieuw=nieuwBiedingen.length;
            if(nieuw>0){badge.textContent=nieuw+' nieuw';badge.style.display='inline-block';}
            else{badge.style.display='none';}
            // Bevinding 12 sep 2026 ("vind melding nog erg mager"): groot topbanner erbij, naast het
            // bestaande kleine badge-getalletje op het paneel zelf.
            var topbanner=document.getElementById('kb-topbanner');
            if(topbanner){
              if(nieuw>0){
                var laatsteNieuw=nieuwBiedingen.reduce(function(a,b){return b.ingediend_op>a.ingediend_op?b:a;});
                document.getElementById('kb-topbanner-titel').textContent=nieuw===1?'Nieuw bod van de koper':nieuw+' nieuwe biedingen van de koper';
                document.getElementById('kb-topbanner-detail').textContent='Laatste bod: '+fmtGeld(laatsteNieuw.bedrag)+(laatsteNieuw.toelichting?' — '+laatsteNieuw.toelichting.slice(0,80):'');
                topbanner.style.display='flex';
              } else {
                topbanner.style.display='none';
              }
            }
            if(typeof cb==='function')cb();
          }).catch(function(){});
      }
      // KVM-075: een buiten het platform ontvangen bod registreert de adviseur met bewijsstuk (bron 'geregistreerd_adviseur').
      var kbRegOpen=false,kbRegBezig=false;
      function kbRegHtml(){
        if(!kbRegOpen) return '<button class="btn-ghost btn-sm" style="margin-top:.6rem" data-testid="kb-reg-open" onclick="kbRegToggle(true)">Bod registreren (buiten het platform ontvangen)</button>';
        return '<div style="border:1px solid var(--border);border-radius:var(--r);padding:.6rem;margin-top:.6rem" data-testid="kb-reg-form">'
          +'<div style="font-size:12px;font-weight:600;color:var(--head)">Bod registreren</div>'
          +'<div style="font-size:11px;color:var(--muted);line-height:1.5">Voor een bod dat per brief, e-mail of ondertekend document is ontvangen. Het bod wordt zichtbaar als "geregistreerd door de adviseur", niet als bod dat de koper zelf in het platform heeft ingediend.</div>'
          +'<label style="font-size:11px;color:var(--muted);display:block;margin-top:.4rem">Bodbedrag (EUR)<br><input '+kvmBedragVeld(1)+' id="kb-reg-bedrag" style="font-size:12px;padding:5px 6px;border:1px solid var(--border2);border-radius:var(--r);background:var(--card);color:var(--sub);width:180px"></label>'
          +kvmBewijsVelden('kb-reg','Bod uitgebracht door')
          +'<div style="margin-top:.4rem"><button class="btn btn-sm" data-testid="kb-reg-opslaan" onclick="kbRegOpslaan()"'+(kbRegBezig?' disabled':'')+'>'+(kbRegBezig?'Bezig…':'Bod registreren')+'</button> <button class="btn-ghost btn-sm" onclick="kbRegToggle(false)">Annuleren</button></div></div>';
      }
      window.kbRegToggle=function(open){kbRegOpen=!!open;renderLijst();if(open)kvmBewijsLaadDocs('kb-reg');};
      window.kbRegOpslaan=function(){
        if(kbRegBezig)return;
        var bedragEl=document.getElementById('kb-reg-bedrag');var bedrag=kvmLeesBedrag(bedragEl&&bedragEl.value); // KVM-060: centrale lezer
        if(!(bedrag>0)||!isFinite(bedrag)){toast('Vul een geldig bodbedrag in.','warn');return;}
        var r=kvmBewijsLees('kb-reg');if(r.fout){toast(r.fout,'warn');return;}
        kbRegBezig=true;var knop=document.querySelector('[data-testid="kb-reg-opslaan"]');if(knop){knop.disabled=true;knop.textContent='Bezig…';}
        fetchMetTimeout(WORKER+'/mna/begeleider/biedingen/'+encodeURIComponent(S.code)+'/registreer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({bedrag:bedrag,toelichting:r.registratie.toelichting,registratie:r.registratie})},30000)
          .then(function(x){return x.json().then(function(d){return{s:x.status,d:d};},function(){return{s:x.status,d:null};});},function(){return{s:0,d:null};})
          .then(function(x){
            kbRegBezig=false;
            if(x.s===200&&x.d&&x.d.ok){kbRegOpen=false;toast('Bod geregistreerd.','ok');laadBiedingen(renderLijst);}
            else{toast((x.d&&x.d.error)||'Registreren is niet gelukt.','err',8000);if(knop){knop.disabled=false;knop.textContent='Bod registreren';}}
          });
      };
      function renderLijst(){
        if(!biedingenData.length){body.innerHTML='<div style="font-size:12px;color:var(--muted);font-style:italic;padding-top:.5rem">Nog geen biedingen ontvangen.</div>'+kbRegHtml();return;}
        var html='<div style="font-size:11px;color:var(--muted);padding:.5rem 0 .3rem">Door de koper ingediend of door u geregistreerd, nog niet-bindend. Gebruik desgewenst "Indicatieve bieding" in de Documenten-flow om er een formele reactie op op te stellen.</div>'
          +'<div style="display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto">';
        biedingenData.forEach(function(b){
          var dt=new Date(b.ingediend_op).toLocaleString('nl-NL',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
          html+='<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .75rem;font-size:12px">'
            +'<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:.3rem">'
            +'<span style="font-weight:700;color:var(--gold-dark);font-size:14px">'+fmtGeld(b.bedrag)+'</span>'
            +'<span style="color:var(--muted);font-size:11px">'+dt+'</span>'
            +'</div>'
            +(b.bron==='geregistreerd_adviseur'
              ?'<div style="font-size:11px;color:var(--muted);margin-bottom:.2rem" data-testid="kb-bron">Geregistreerd door de adviseur'+(b.registratie?': '+esc(kvmRegistratieTekst(b.registratie)):'')+'</div>'
              :'<div style="font-size:11px;color:var(--muted);margin-bottom:.2rem" data-testid="kb-bron">Door de koper in het platform ingediend</div>')
            +(b.toelichting?'<div style="color:var(--sub);line-height:1.5;white-space:pre-wrap">'+esc(b.toelichting)+'</div>':'')+'</div>';
        });
        html+='</div>'+kbRegHtml();
        body.innerHTML=html;
      }
      function toonEnMarkeerGezien(){
        body.style.display='block';chevron.innerHTML='&#9650;';
        renderLijst();
        localStorage.setItem(gezienKey,String(Date.now()));
        badge.style.display='none';
        var topbanner=document.getElementById('kb-topbanner');
        if(topbanner)topbanner.style.display='none';
      }
      hdr.onclick=function(){
        var open=body.style.display!=='none';
        if(open){body.style.display='none';chevron.innerHTML='&#9660;';}
        else{toonEnMarkeerGezien();}
      };
      var topbannerBtn=document.getElementById('kb-topbanner-btn');
      if(topbannerBtn)topbannerBtn.onclick=function(){
        toonEnMarkeerGezien();
        var panel=document.getElementById('kb-panel');
        if(panel&&typeof mtToonElement==='function')mtToonElement(panel); // eerst het scherm openen waar het paneel staat
        if(panel)panel.scrollIntoView({behavior:'smooth',block:'center'});
      };
      laadBiedingen();
    })();

    // Laad gesprekken voor begeleider
    async function laadBgGesprekken() {
      var gsEl = document.getElementById('bg-gesprekken-sectie');
      if (!gsEl) return;
      try {
        var r = await fetch(WORKER+'/mna/admin/gesprekken/'+S.traject.id, {headers:{'x-tussen-key': S._bgKey||''}});
        var data = await r.json();
        var gesprekken = data.gesprekken || [];
        var typeLabels = {gesprek:'Gesprek',kennismaking:'Kennismaking',onderhandeling:'Onderhandeling',vergadering:'Vergadering',telefonisch:'Telefonisch',email:'E-mail',andere:'Overig'};
        var zichtLabels = {begeleider:'Intern',verkoper:'Verkoper',koper:'Koper',iedereen:'Alle partijen'};
        var zichtKleuren = {begeleider:'var(--muted)',verkoper:'var(--teal)',koper:'#2a5ea0',iedereen:'var(--gold)'};

        var html = '';
        if (!gesprekken.length) {
          html += '<div style="font-style:italic;font-size:12px;color:var(--muted)">Nog geen gesprekken vastgelegd.</div>';
        } else {
          html += '<div style="display:flex;flex-direction:column;gap:8px">';
          gesprekken.forEach(function(g) {
            var dt = g.datum ? new Date(g.datum).toLocaleDateString('nl-NL',{day:'2-digit',month:'short',year:'numeric'}) : '—';
            var zicht = g.zichtbaar_voor || 'begeleider';
            html += '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.75rem .875rem">'
              + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:.35rem">'
              + '<span style="font-size:11px;font-weight:600;color:var(--teal)">'+(typeLabels[g.type]||g.type)+'</span>'
              + '<span style="font-size:11px;color:var(--muted)">'+dt+'</span>'
              + '<span style="font-size:9px;padding:2px 8px;border-radius:10px;background:var(--panel);border:1px solid var(--border);color:'+(zichtKleuren[zicht]||'var(--muted)')+'">&#128065; '+(zichtLabels[zicht]||zicht)+'</span>'
              + (g.deelnemers?'<span style="font-size:10px;color:var(--muted)">'+esc(g.deelnemers)+'</span>':'')
              + '<div style="margin-left:auto;display:flex;gap:6px">'
              + '<select class="bg-gs-zicht-sel" data-id="'+esc(g.id)+'" style="font-size:10px;padding:2px 6px;border:1px solid var(--border);border-radius:4px;background:var(--card);color:var(--sub);cursor:pointer">'
              + '<option value="begeleider"'+(zicht==='begeleider'?' selected':'')+'>Intern</option>'
              + '<option value="verkoper"'+(zicht==='verkoper'?' selected':'')+'>Verkoper</option>'
              + '<option value="koper"'+(zicht==='koper'?' selected':'')+'>Koper</option>'
              + '<option value="iedereen"'+(zicht==='iedereen'?' selected':'')+'>Alle partijen</option>'
              + '</select>'
              + '<button class="bg-gs-open-btn" data-id="'+esc(g.id)+'" data-verslag="'+esc(g.verslag||'')+'" data-datum="'+esc(g.datum||'')+'" data-type="'+esc(g.type||'')+'" data-deelnemers="'+esc(g.deelnemers||'')+'" data-zicht="'+esc(zicht)+'" style="font-size:10px;padding:2px 10px;border:1px solid var(--border);border-radius:4px;background:var(--panel);cursor:pointer">&#9998; Bewerken</button>'
              + '</div></div>'
              + (g.verslag?'<div style="font-size:12px;color:var(--sub);line-height:1.6">'+esc(g.verslag.substring(0,200))+(g.verslag.length>200?'…':'')+'</div>':'')
              + '</div>';
          });
          html += '</div>';
        }

        gsEl.innerHTML = html;

        // Zichtbaarheid direct aanpassen
        gsEl.querySelectorAll('.bg-gs-zicht-sel').forEach(function(sel){
          sel.onchange = async function(){
            var gId = sel.dataset.id;
            var nieuweZicht = sel.value;
            await fetch(WORKER+'/mna/admin/gesprekken/'+S.traject.id, {
              method:'POST',
              headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},
              body:JSON.stringify({id:gId, zichtbaar_voor:nieuweZicht})
            }).catch(function(){});
            toast('Zichtbaarheid bijgewerkt.','ok');
            laadBgGesprekken();
          };
        });

        // Bewerken knop
        gsEl.querySelectorAll('.bg-gs-open-btn').forEach(function(btn){
          btn.onclick = function(){
            openBgGesprekForm({
              id: btn.dataset.id,
              verslag: btn.dataset.verslag,
              datum: btn.dataset.datum,
              type: btn.dataset.type,
              deelnemers: btn.dataset.deelnemers,
              zichtbaar_voor: btn.dataset.zicht
            });
          };
        });

      } catch(e) { gsEl.innerHTML = '<div style="color:var(--red);font-size:12px">Fout: '+e.message+'</div>'; }
    }

    // Gesprek formulier voor begeleider in mna.html
    function openBgGesprekForm(bestaand) {
      var vandaag = new Date().toISOString().split('T')[0];
      var g = bestaand || {};
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:3000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
      var mo = document.createElement('div');
      mo.setAttribute('role','dialog');mo.setAttribute('aria-modal','true');mo.setAttribute('aria-labelledby','gesprek-modal-titel');
      mo.style.cssText = 'background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.75rem;max-width:600px;width:100%;max-height:90vh;overflow-y:auto';
      mo.innerHTML = '<div id="gesprek-modal-titel" style="font-family:Playfair Display,serif;font-size:1rem;font-weight:600;color:var(--head);margin-bottom:1.25rem">'+(g.id?'Gesprek bewerken':'Gesprek vastleggen')+'</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">'
        + '<div><label for="bgg-datum" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Datum</label>'
        + '<input type="date" id="bgg-datum" value="'+(g.datum||vandaag)+'" style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Sans,sans-serif;font-size:13px"></div>'
        + '<div><label for="bgg-type" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Type</label>'
        + '<select id="bgg-type" style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Sans,sans-serif;font-size:13px">'
        + ['gesprek','kennismaking','onderhandeling','vergadering','telefonisch','email','andere'].map(function(t){
            var labels={gesprek:'Gesprek',kennismaking:'Kennismaking',onderhandeling:'Onderhandeling',vergadering:'Vergadering',telefonisch:'Telefonisch',email:'E-mail',andere:'Overig'};
            return '<option value="'+t+'"'+(g.type===t?' selected':'')+'>'+labels[t]+'</option>';
          }).join('')
        + '</select></div></div>'
        + '<div style="margin-bottom:10px"><label for="bgg-deelnemers" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Deelnemers</label>'
        + '<input type="text" id="bgg-deelnemers" value="'+esc(g.deelnemers||'')+'" placeholder="Deelnemers" style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Sans,sans-serif;font-size:13px"></div>'
        + '<div style="margin-bottom:10px"><label for="bgg-zicht" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Zichtbaar voor</label>'
        + '<select id="bgg-zicht" style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Sans,sans-serif;font-size:13px">'
        + '<option value="begeleider"'+((!g.zichtbaar_voor||g.zichtbaar_voor==="begeleider")?' selected':'')+'>Alleen begeleider (intern)</option>'
        + '<option value="verkoper"'+(g.zichtbaar_voor==="verkoper"?' selected':'')+'>Verkoper</option>'
        + '<option value="koper"'+(g.zichtbaar_voor==="koper"?' selected':'')+'>Koper</option>'
        + '<option value="iedereen"'+(g.zichtbaar_voor==="iedereen"?' selected':'')+'>Alle partijen</option>'
        + '</select></div>'
        + '<div style="margin-bottom:10px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">'        + '<label for="bgg-notities" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted)">Notities / aantekeningen</label>'        + '</div>'        + '<textarea id="bgg-notities" rows="4" placeholder="Ruwe notities. AI maakt er een gestructureerd verslag van." style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Sans,sans-serif;font-size:13px;line-height:1.7;resize:vertical">'+esc(g.ruwe_notities||'')+'</textarea><div style="font-size:11px;color:var(--muted);margin-top:4px" data-testid="dicteer-uitleg">Dicteren kan met de dicteerfunctie van je eigen telefoon of computer (de microfoontoets op het toetsenbord). KVM neemt zelf geen geluid op; hoe je toestel met je stem omgaat bepaalt de fabrikant van je toestel.</div></div>'        + '<div style="margin-bottom:10px"><label for="bgg-verslag" style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);display:block;margin-bottom:4px">Verslag <span style="font-weight:400">(of genereer met AI)</span></label>'        + '<textarea id="bgg-verslag" rows="5" placeholder="Gespreksverslag..." style="width:100%;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;font-family:IBM Plex Mono,monospace;font-size:12px;line-height:1.7;resize:vertical">'+esc(g.verslag||'')+'</textarea></div>'        + '<div style="display:flex;gap:8px;margin-bottom:10px">'        + '<button id="bgg-ai-btn" style="font-size:12px;padding:6px 14px;border:1px solid var(--teal);border-radius:var(--r);background:transparent;color:var(--teal);cursor:pointer">&#9881; AI-verslag genereren</button>'        + '<span id="bgg-ai-st" style="font-size:12px;color:var(--muted);align-self:center"></span>'        + '</div>'        + '<div id="bgg-concept-ind" style="font-size:10px;color:var(--muted);margin-bottom:.25rem;font-style:italic"></div>'        + '<div id="bgg-err" style="display:none;color:var(--red);font-size:12px;margin-bottom:.5rem"></div>'        + '<div style="display:flex;gap:8px;justify-content:flex-end">'        + '<button id="bgg-ann" style="background:transparent;border:1px solid var(--border);padding:7px 14px;border-radius:var(--r);cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px">Annuleren</button>'        + '<button id="bgg-ok" style="background:#1a7a5e;color:#fff;border:none;padding:7px 14px;border-radius:var(--r);cursor:pointer;font-family:IBM Plex Sans,sans-serif;font-size:13px;font-weight:600">&#128190; Definitief opslaan</button>'        + '</div>';
      ov.appendChild(mo);
      document.body.appendChild(ov);
      ov.addEventListener('click',function(e){if(e.target===ov)document.body.removeChild(ov);});
      mo.querySelector('#bgg-ann').onclick = function(){document.body.removeChild(ov);};

      // N-216 (GO Marcel 27-11-2026, KVM-015): externe spraakherkenning tijdelijk uitgeschakeld. De browserdienst
      // (Web Speech API) stuurt audio naar een externe partij (Google in Chrome); niet gebruiken zolang privacy en
      // gegevensverwerking niet zijn vastgesteld. Geen knop, geen aanroep.

      // AI-verslag genereren
      var aiBtn=document.getElementById('bgg-ai-btn');
      var aiSt=document.getElementById('bgg-ai-st');
      if(aiBtn){
        aiBtn.onclick=async function(){
          var notities=(document.getElementById('bgg-notities').value||'').trim();
          if(!notities){if(aiSt)aiSt.textContent='Voer eerst notities in.';return;}
          aiBtn.disabled=true;if(aiSt)aiSt.textContent='Genereren...';
          // P1-IP-4 (27 sep 2026): instructietekst + AI-aanroep verhuisd naar worker/12-mna-
          // gesprekken-logboek.js (/mna/gesprek/verslag/genereer, begeleider-only, zelfde bar als
          // /mna/admin/gesprekken/{code} hierboven) — hier alleen nog de eigen getypte notities.
          var rd=await fetchMetTimeout(WORKER+'/mna/gesprek/verslag/genereer',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||S.code},body:JSON.stringify({code:S._bgKey||S.code,gesprekType:document.getElementById('bgg-type').value,datum:document.getElementById('bgg-datum').value,deelnemers:document.getElementById('bgg-deelnemers').value,notities:notities})},180000).then(function(r){return r.json();}).catch(function(){return{};});
          // Foutpropagatie-check 12 sep 2026 (zelfde patroon als het dealvoorstel): meldde eerder altijd
          // "✓ Verslag gegenereerd", ook als rd.tekst ontbrak (netwerkfout/lege AI-respons) — het tekstvak
          // werd dan stil leeggemaakt terwijl de status succes toonde.
          aiBtn.disabled=false;
          if(rd.ok&&rd.tekst){ document.getElementById('bgg-verslag').value=rd.tekst; if(aiSt)aiSt.textContent='✓ Verslag gegenereerd'; }
          else { if(aiSt)aiSt.textContent='Genereren mislukt: '+(rd.error||'onbekende fout')+' — notities zijn niet gewist.'; }
        };
      }

      // Concept auto-opslaan
      var bggTimer = null;
      ['bgg-datum','bgg-type','bgg-deelnemers','bgg-zicht','bgg-notities','bgg-verslag'].forEach(function(id){
        var el = document.getElementById(id);
        if(el) el.addEventListener('input',function(){
          clearTimeout(bggTimer);
          bggTimer = setTimeout(function(){
            var ind = document.getElementById('bgg-concept-ind');
            fetch(WORKER+'/mna/gesprek/concept',{method:'POST',headers:{'Content-Type':'application/json'},
              body:JSON.stringify({code:S.code,datum:document.getElementById('bgg-datum').value,
                deelnemers:document.getElementById('bgg-deelnemers').value,
                type:document.getElementById('bgg-type').value,
                verslag:document.getElementById('bgg-verslag').value,
                zichtbaar_voor:document.getElementById('bgg-zicht').value,
                auteur:S.traject&&S.traject.begeleider_naam||'Begeleider'})
            });
            if(ind) ind.textContent = 'Concept opgeslagen '+new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
          }, 2000);
        });
      });

      // Definitief opslaan
      mo.querySelector('#bgg-ok').onclick = async function(){
        var datum = document.getElementById('bgg-datum').value;
        var err = document.getElementById('bgg-err');
        if(!datum){err.style.display='block';err.textContent='Datum is verplicht.';return;}
        var payload = {
          datum: datum,
          deelnemers: document.getElementById('bgg-deelnemers').value.trim(),
          type: document.getElementById('bgg-type').value,
          ruwe_notities: document.getElementById('bgg-notities').value.trim(),
          verslag: document.getElementById('bgg-verslag').value.trim(),
          zichtbaar_voor: document.getElementById('bgg-zicht').value
        };
        if(g.id) payload.id = g.id;
        var btn = this; btn.disabled=true; btn.textContent='Opslaan...';
        var r = await fetch(WORKER+'/mna/admin/gesprekken/'+S.traject.id,{
          method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},
          body:JSON.stringify(payload)
        }).then(function(x){return x.json();}).catch(function(){return{};});
        if(r.ok){
          fetch(WORKER+'/mna/gesprek/concept/delete/'+S.code,{method:'POST'}).catch(function(){});
          document.body.removeChild(ov);
          toast('Gesprek opgeslagen.','ok');
          laadBgGesprekken();
        } else {
          err.style.display='block';err.textContent='Fout: '+(r.error||'onbekend');
          btn.disabled=false;btn.innerHTML='&#128190; Definitief opslaan';
        }
      };
    }

    laadBgGesprekken();
  }

  var feedbackBtn=document.getElementById('bg-feedback-actie');
  if(feedbackBtn)feedbackBtn.onclick=function(){kvmFeedbackModal('begeleider-dashboard');};

  var aiStatusBtn=document.getElementById('bg-ai-status-actie');
  if(aiStatusBtn)aiStatusBtn.onclick=function(){
    var out=document.getElementById('bg-ai-status-out');
    var zichtbaar=out.style.display==='block';
    if(zichtbaar){out.style.display='none';return;}
    var st=berekenAiVerificatiestatus();
    var t=st.telling;
    var faseL=getFaseLabels(true);
    var html='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">';
    html+='<div style="font-size:13px;font-weight:600;color:var(--head);margin-bottom:.75rem">&#129302; AI-verificatiestatus — wat is er automatisch gedaan, wat niet</div>';
    html+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:1rem">'
      +'<div style="background:var(--teal-bg);border:1px solid var(--teal-dark);border-radius:var(--r);padding:8px 10px"><div style="font-size:18px;font-weight:700;color:var(--teal-dim)">'+t.ai_document+'</div><div style="font-size:10px;color:var(--muted)">velden via AI uit documenten</div></div>'
      +(st.entiteitenActief?'<div style="background:var(--info-bg);border:1px solid var(--info);border-radius:var(--r);padding:8px 10px"><div style="font-size:18px;font-weight:700;color:var(--info)">'+t.auto_consolidatie+'</div><div style="font-size:10px;color:var(--muted)">velden automatisch geconsolideerd</div></div>':'')
      +'<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px"><div style="font-size:18px;font-weight:700;color:var(--sub)">'+t.handmatig+'</div><div style="font-size:10px;color:var(--muted)">velden handmatig ingevoerd</div></div>'
      +'<div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:8px 10px"><div style="font-size:18px;font-weight:700;color:var(--gold-dark)">'+t.onbekend+'</div><div style="font-size:10px;color:var(--muted)">herkomst onbekend (ouder dan deze functie)</div></div>'
      +'</div>';
    if(t.totaal){
      html+='<div style="font-size:11px;color:var(--muted);margin-bottom:1rem">Van de '+t.totaal+' ingevulde velden op groepsniveau is '+Math.round((t.ai_document+t.auto_consolidatie)/t.totaal*100)+'% automatisch tot stand gekomen (document-extractie of consolidatie) — controleer deze altijd, AI verzint geen bedragen maar leest ze over uit de brondocumenten, wat fouten in het brondocument zelf niet uitsluit.</div>';
    }
    html+='<div style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.4rem">Documenten</div>';
    html+='<div style="font-size:12px;color:var(--sub);margin-bottom:.75rem">'+st.docsGeanalyseerd.length+' document(en) succesvol geanalyseerd. '+st.docsVerworpen.length+' document(en) afgewezen door de entiteitscheck.</div>';
    if(st.docsVerworpen.length){
      html+='<div style="margin-bottom:1rem">'+st.docsVerworpen.map(function(d){return '<div style="font-size:11px;color:var(--red);padding:3px 0">&#128683; '+esc(d.naam)+' — '+esc(d.verworpen_reden||'geen reden bekend')+'</div>';}).join('')+'</div>';
    }
    html+='<div style="background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:.75rem 1rem">'
      +'<div style="font-size:11px;font-weight:600;color:var(--red);margin-bottom:.4rem">&#9888; Wat AI NIET heeft gedaan — controleer dit zelf</div>'
      +'<div style="font-size:11px;color:var(--sub);line-height:1.7">'
      +'&bull; Geen feitelijke controle van de inhoud van brondocumenten — AI leest over wat er staat, beoordeelt niet of het klopt.<br>'
      +(st.entiteitenActief?'&bull; Geen eliminatie van onderlinge transacties tussen entiteiten in de automatische som (bijv. intercompany-huur) — corrigeer dit zelf, bijv. via het veld Normalisatie.<br>':'')
      +'&bull; Klantconcentratie (top1/top10), pipeline en vergelijkbare groepsniveau-inschattingen zijn nooit automatisch ingevuld — altijd handmatige beoordeling.<br>'
      +'&bull; Rode vlaggen en checklist-items zijn niet automatisch afgevinkt — dat blijft een bewuste keuze van de begeleider.'
      +'</div></div>';
    html+='</div>';
    out.innerHTML=html;out.style.display='block';
  };

  var wrdBtn=document.getElementById('bg-waardering-actie');
  if(wrdBtn)wrdBtn.onclick=function(){S.screen='waardering';renderApp();};

  // ===== Koper-fit strategie: harde/tekstuele/vrije criteria tegen de DD-data van de verkoper =====
  // Begeleider-only (v1) — verkoper mag de koper-strategie nooit zien, vandaar hier en niet in een
  // voor verkoper zichtbaar scherm. GOUDEN STANDAARD: categorie A/B worden server-side deterministisch
  // beoordeeld (geen AI); alleen categorie C (vrije tekst) gaat naar de AI, die uitsluitend citeert en
  // nooit zelf oordeelt (zie backend-toelichting bij /mna/koper-criteria/beoordeel).
  var KOPERFIT_A_VELDEN=[
    {type:'omzet_min',label:'Minimale jaaromzet (€)'},
    {type:'ebitdamarge_min',label:'Minimale EBITDA-marge (%)'},
    {type:'ebitdamarge_max',label:'Maximale EBITDA-marge (%)'},
    {type:'fte_min',label:'Minimaal aantal FTE'},
    {type:'recurring_min',label:'Minimaal % recurring omzet'},
    {type:'klantconcentratie_max',label:'Maximale klantconcentratie grootste klant (%)'}
  ];
  var KOPERFIT_B_VELDEN=[
    {type:'sector_niche',label:'Gewenste sector/niche (trefwoord)'},
    {type:'regio',label:'Gewenste regio/marktpositie (trefwoord)'}
  ];
  var KOPERFIT_VERDICT_LABEL={
    past:{txt:'&#10003; Past',kleur:'var(--teal)',bg:'var(--teal-bg)'},
    past_niet:{txt:'&#10005; Past niet',kleur:'var(--red)',bg:'var(--red-bg)'},
    onvoldoende_data:{txt:'&#9888; Onvoldoende data',kleur:'var(--muted)',bg:'var(--card)'},
    niet_objectief_vast_te_stellen:{txt:'&#128172; Zie citaten — zelf beoordelen',kleur:'var(--info)',bg:'var(--info-bg)'}
  };
  function koperFitFormHtml(criteria){
    criteria=criteria||[];
    function waardeVoor(type){var c=criteria.find(function(x){return x.type===type;});return c?c.waarde:'';}
    function resultaatVoor(idOfType,isType){
      var c=isType?criteria.find(function(x){return x.type===idOfType;}):criteria.find(function(x){return x.id===idOfType;});
      if(!c||!c.result_verdict)return '';
      var lbl=KOPERFIT_VERDICT_LABEL[c.result_verdict]||{txt:c.result_verdict,kleur:'var(--muted)',bg:'var(--card)'};
      return '<div style="margin-top:4px;padding:6px 10px;background:'+lbl.bg+';border-radius:var(--r);font-size:11px">'
        +'<span style="font-weight:600;color:'+lbl.kleur+'">'+lbl.txt+'</span>'
        +(c.result_onderbouwing?'<div style="color:var(--mid);margin-top:2px">'+esc(c.result_onderbouwing)+'</div>':'')
        +'</div>';
    }
    var cCriteria=criteria.filter(function(x){return x.categorie==='C';});
    var cTekst=cCriteria.map(function(x){return x.waarde;}).join('\n');
    var cResultaten=cCriteria.map(function(x){return '<div style="margin-bottom:.5rem"><div style="font-size:11px;color:var(--sub)">&bull; '+esc(x.waarde)+'</div>'+resultaatVoor(x.id,false)+'</div>';}).join('');
    var html='<div style="background:var(--panel);border:1px solid var(--border);border-radius:var(--r2);padding:1.25rem">'
      +'<div style="font-size:13px;font-weight:600;color:var(--head);margin-bottom:.4rem">&#127919; Koper-fit strategie</div>'
      +'<div style="font-size:11px;color:var(--muted);margin-bottom:1rem;line-height:1.6">Leg vast waarom de koper deze overname zoekt en welke criteria de kandidaat moet halen. Harde criteria worden rekenkundig getoetst aan de ingevulde DD-cijfers (geen AI, geen gok). Alleen voor de vrije-tekst-overwegingen haalt de AI relevante passages aan — die velt zelf nooit een oordeel. Alleen zichtbaar voor u, niet voor de verkoper.</div>'
      +'<div style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">Harde criteria — laat leeg als niet van toepassing</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:1rem">'
      +KOPERFIT_A_VELDEN.map(function(v){return '<div><label for="kf-a-'+v.type+'" style="font-size:10px;color:var(--muted);display:block;margin-bottom:2px">'+v.label+'</label><input type="text" id="kf-a-'+v.type+'" value="'+esc(waardeVoor(v.type))+'" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:6px 8px;font-size:12px">'+resultaatVoor(v.type,true)+'</div>';}).join('')
      +'</div>'
      +'<div style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">Tekstuele criteria — trefwoord, laat leeg als niet van toepassing</div>'
      +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:1rem">'
      +KOPERFIT_B_VELDEN.map(function(v){return '<div><label for="kf-b-'+v.type+'" style="font-size:10px;color:var(--muted);display:block;margin-bottom:2px">'+v.label+'</label><input type="text" id="kf-b-'+v.type+'" value="'+esc(waardeVoor(v.type))+'" style="width:100%;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:6px 8px;font-size:12px">'+resultaatVoor(v.type,true)+'</div>';}).join('')
      +'</div>'
      +'<div style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--muted);margin-bottom:.5rem">Overige strategische overwegingen — één per regel</div>'
      +'<textarea id="kf-c-tekst" style="width:100%;height:80px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:8px;font-size:12px;margin-bottom:.75rem">'+esc(cTekst)+'</textarea>'
      +(cResultaten?'<div style="margin-bottom:1rem">'+cResultaten+'</div>':'')
      +'<div style="display:flex;gap:8px">'
      +'<button id="kf-opslaan" class="btn-ghost" style="font-size:12px;padding:6px 14px">&#128190; Opslaan</button>'
      +'<button id="kf-beoordeel" class="btn" style="font-size:12px;padding:6px 14px;background:#6b7c93">&#127919; Beoordeel fit</button>'
      +'</div>'
      +'</div>';
    return html;
  }
  async function koperFitLaadEnToon(){
    var out=document.getElementById('bg-koperfit-out');if(!out)return;
    out.style.display='block';out.innerHTML='<div style="color:var(--muted);font-size:13px;padding:1rem">Laden...</div>';
    var r=await fetch(WORKER+'/mna/koper-criteria/'+encodeURIComponent(S.code),{headers:{'x-tussen-key':S._bgKey||''}}).then(function(x){return x.json();}).catch(function(){return{ok:false};});
    out.innerHTML=koperFitFormHtml(r.ok?r.criteria:[]);
    koperFitWireForm();
  }
  function koperFitLeesFormulier(){
    var criteria=[];
    KOPERFIT_A_VELDEN.forEach(function(v){
      var el=document.getElementById('kf-a-'+v.type);
      if(el&&el.value.trim()!=='')criteria.push({categorie:'A',type:v.type,label:v.label,waarde:el.value.trim()});
    });
    KOPERFIT_B_VELDEN.forEach(function(v){
      var el=document.getElementById('kf-b-'+v.type);
      if(el&&el.value.trim()!=='')criteria.push({categorie:'B',type:v.type,label:v.label,waarde:el.value.trim()});
    });
    var cEl=document.getElementById('kf-c-tekst');
    if(cEl&&cEl.value.trim()!==''){
      cEl.value.split('\n').map(function(l){return l.trim();}).filter(Boolean).forEach(function(regel){
        criteria.push({categorie:'C',waarde:regel});
      });
    }
    return criteria;
  }
  function koperFitWireForm(){
    var opslaanBtn=document.getElementById('kf-opslaan');
    if(opslaanBtn)opslaanBtn.onclick=async function(){
      opslaanBtn.disabled=true;opslaanBtn.textContent='Opslaan...';
      var criteria=koperFitLeesFormulier();
      var r=await fetch(WORKER+'/mna/koper-criteria/opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,criteria:criteria})}).then(function(x){return x.json();}).catch(function(){return{ok:false};});
      if(r.ok){toast('Criteria opgeslagen.','ok');koperFitLaadEnToon();}
      else{toast('Opslaan mislukt: '+(r.error||'onbekend'),'err');opslaanBtn.disabled=false;opslaanBtn.textContent='💾 Opslaan';}
    };
    var beoordeelBtn=document.getElementById('kf-beoordeel');
    if(beoordeelBtn)beoordeelBtn.onclick=async function(){
      beoordeelBtn.disabled=true;beoordeelBtn.textContent='Bezig... (kan 15-30 sec duren)';
      var criteria=koperFitLeesFormulier();
      var saveR=await fetch(WORKER+'/mna/koper-criteria/opslaan',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code,criteria:criteria})}).then(function(x){return x.json();}).catch(function(){return{ok:false};});
      if(!saveR.ok){toast('Opslaan mislukt: '+(saveR.error||'onbekend'),'err');beoordeelBtn.disabled=false;beoordeelBtn.textContent='🎯 Beoordeel fit';return;}
      var r=await fetch(WORKER+'/mna/koper-criteria/beoordeel',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S._bgKey||''},body:JSON.stringify({code:S.code})}).then(function(x){return x.json();}).catch(function(){return{ok:false};});
      if(!r.ok){toast('Beoordelen mislukt: '+(r.error||'onbekend'),'err');beoordeelBtn.disabled=false;beoordeelBtn.textContent='🎯 Beoordeel fit';return;}
      toast('Beoordeling klaar.','ok');
      koperFitLaadEnToon();
    };
  }
  var koperfitBtn=document.getElementById('bg-koperfit-actie');
  if(koperfitBtn)koperfitBtn.onclick=function(){
    var out=document.getElementById('bg-koperfit-out');
    if(out&&out.style.display==='block'){out.style.display='none';return;}
    koperFitLaadEnToon();
  };

}





  // (slaConceptOp verwijderd juli 2026 — dood gewicht: het endpoint bestond niet
  //  en niets las de concepten terug.)

// #57: terugkeren naar het openende adviseurstabblad (zelfde origin, adv.html) en dit tabblad sluiten. Geeft false
// terug als dat gelukt is (link volgt dan niet), true als de gewone link moet worden gevolgd.
function terugNaarAdviseursportaal(){
  try{
    var o=window.opener;
    if(o&&!o.closed&&o.location.origin===location.origin&&/\/adv(\.html)?$/.test(o.location.pathname)){
      try{o.focus();}catch(e){}
      window.close();
      // Lukt sluiten niet (bijv. het tabblad heeft eigen geschiedenis), dan het bestaande gedrag.
      setTimeout(function(){ if(!window.closed)location.href='adv.html'; },300);
      return false;
    }
  }catch(e){}
  return true;
}

// #46 (13-11-2026): akkoordlink voor een verstuurd document (alleen zichtbaar als de backend de functie aanbiedt; in
// productie geeft /mna/akkoordlink/lijst 404 en blijft dit leeg). De link wordt één keer getoond; de server bewaart
// alleen een hash. Bindend gebruik pas na juridische en privacytoets.
function akkoordlinkBeheer(el){
  if(!el||!isTussen())return;
  var docId=el.getAttribute('data-doc');
  var teken=function(){
    fetchMetTimeout(WORKER+'/mna/akkoordlink/lijst?code='+encodeURIComponent(S.code)+'&document_id='+encodeURIComponent(docId),{method:'GET',headers:{'x-tussen-key':S.code},cache:'no-store'},15000).then(function(r){
      if(r.status===404){el.innerHTML='';return null;}
      return r.json().then(function(d){
        if(!d||!d.ok){el.innerHTML='';return;}
        var st={open:'open',gebruikt:'akkoord gegeven',ingetrokken:'ingetrokken',verlopen:'verlopen'};
        el.innerHTML='<div style="margin-top:.6rem;padding-top:.6rem;border-top:1px dashed var(--teal);font-size:12px">'
          +'<div style="font-weight:600;margin-bottom:.3rem">Akkoord via persoonlijke link (proef)</div>'
          +'<div style="color:var(--muted);margin-bottom:.4rem">Een eenmalige link waarmee de ontvanger zonder in te loggen akkoord geeft op deze versie. Alleen voor proefgebruik; bindend gebruik volgt na juridische toets.</div>'
          +(d.links||[]).map(function(l){return '<div data-akl="'+esc(l.id)+'">'+esc(l.party_role)+' · '+esc(l.ontvanger_email)+' · '+esc(st[l.status]||l.status)+(l.status==='open'?' <button class="btn-ghost btn-sm" style="font-size:11px" data-akl-intrek="'+esc(l.id)+'">Intrekken</button>':'')+'</div>';}).join('')
          +'<button class="btn-ghost btn-sm" style="font-size:11px;margin-top:.4rem" id="akl-maak">Akkoordlink maken</button><div id="akl-uit" style="margin-top:.4rem"></div></div>';
        el.querySelectorAll('[data-akl-intrek]').forEach(function(b){b.onclick=function(){
          if(!confirm('Deze akkoordlink intrekken?'))return;
          fetchMetTimeout(WORKER+'/mna/akkoordlink/intrekken',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({code:S.code,id:b.getAttribute('data-akl-intrek')})},15000).then(function(){teken();});
        };});
        document.getElementById('akl-maak').onclick=function(){
          var rol=prompt('Voor welke partij? Typ koper of verkoper:','koper');if(!rol)return;
          var mail=prompt('E-mailadres van de ontvanger (de ontvanger bevestigt met dit adres):','');if(!mail)return;
          fetchMetTimeout(WORKER+'/mna/akkoordlink/maak',{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({code:S.code,document_id:docId,party_role:String(rol).trim().toLowerCase(),ontvanger_email:mail})},15000).then(function(r){return r.json().then(function(x){return {s:r.status,x:x};});}).then(function(res){
            var uit=document.getElementById('akl-uit');
            if(res.s===200&&res.x&&res.x.ok){uit.innerHTML='<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.5rem">Link (wordt maar één keer getoond; deel hem alleen met de ontvanger):<br><input readonly style="width:100%;font-size:11px" value="'+esc(res.x.url)+'" onclick="this.select()"><div style="color:var(--muted)">Geldig tot '+esc(new Date(res.x.verloopt_op).toLocaleDateString('nl-NL'))+'</div></div>';setTimeout(function(){var keep=uit.innerHTML;teken();setTimeout(function(){var u2=document.getElementById('akl-uit');if(u2)u2.innerHTML=keep;},400);},50);}
            else uit.innerHTML='<div style="color:var(--red)">'+esc((res.x&&res.x.error)||'Niet gelukt.')+'</div>';
          },function(){var uit=document.getElementById('akl-uit');if(uit)uit.innerHTML='<div style="color:var(--red)">Geen verbinding.</div>';});
        };
      });
    },function(){el.innerHTML='';});
  };
  teken();
}

// ACCEPT-007: akkoord van de adviseur voor verwijdering door de platformbeheerder. Alleen bij een dossier van een externe adviseur;
// de server bepaalt of het van toepassing is. Geven en intrekken worden vastgelegd in het dossierlogboek van de beheerder.
async function koppelVerwijderAkkoord(){
  var knop=document.getElementById('bg-verwijderakkoord'); if(!knop)return;
  var code=S.code,staat=S,url=WORKER+'/mna/verwijderakkoord/'+encodeURIComponent(code);
  function haal(opts){return fetchMetTimeout(url,Object.assign({headers:{'x-tussen-key':code,'Content-Type':'application/json'}},opts||{}),20000).then(function(r){return r.json();}).catch(function(){return null;});}
  function zelfde(){return S===staat&&S.code===code&&knop.isConnected;}
  function toon(d){knop.hidden=!d.van_toepassing;knop.dataset.akkoord=d.akkoord?'1':'';knop.textContent=d.akkoord?'Akkoord voor verwijdering intrekken':'Verwijdering toestaan';knop.title=d.akkoord?'De beheerder mag dit dossier verwijderen tot '+new Date(d.verloopt_op).toLocaleDateString('nl-NL'):'Geef de beheerder van het platform toestemming om dit dossier te verwijderen';}
  var d=await haal(); if(!zelfde()||!d||!d.ok)return; toon(d);
  knop.onclick=function(){
    var geef=!knop.dataset.akkoord,ov=document.createElement('div');
    ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:2000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
    ov.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="va-titel" style="background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.5rem;max-width:500px;width:100%">'
      +'<div id="va-titel" style="font-size:1.05rem;font-weight:600;color:var(--head);margin-bottom:.6rem">'+(geef?'Verwijdering van dit dossier toestaan':'Akkoord intrekken')+'</div>'
      +'<p style="font-size:13px;color:var(--mid);line-height:1.6;margin:0 0 .8rem">'+(geef?'De beheerder van het platform mag dit dossier daarna 30 dagen lang definitief verwijderen, met alle documenten en gegevens. Je kunt je akkoord intrekken zolang het dossier nog bestaat.':'De beheerder kan dit dossier daarna niet meer verwijderen zolang het loopt.')+'</p>'
      +(geef?'<label style="display:flex;gap:8px;font-size:13px;margin-bottom:.9rem;cursor:pointer"><input type="checkbox" id="va-veilig" style="width:15px;height:15px;flex-shrink:0;margin-top:2px"> Ik heb het dossier veiliggesteld en gecontroleerd of ik het nog moet bewaren.</label>':'')
      +'<div id="va-fout" role="alert" style="font-size:12px;color:var(--red);min-height:1.2em"></div><div style="display:flex;justify-content:flex-end;gap:8px"><button class="btn-ghost btn-sm" id="va-terug">Annuleren</button><button class="btn btn-sm" id="va-ok"'+(geef?' disabled':'')+'>'+(geef?'Akkoord geven':'Intrekken')+'</button></div></div>';
    document.body.appendChild(ov);
    var ok=ov.querySelector('#va-ok'),vink=ov.querySelector('#va-veilig');
    function weg(){document.removeEventListener('keydown',toets);ov.remove();if(knop.isConnected)knop.focus();}
    function toets(e){if(e.key==='Escape')weg();}
    document.addEventListener('keydown',toets);
    ov.querySelector('#va-terug').onclick=weg;
    if(vink){vink.onchange=function(){ok.disabled=!vink.checked;};vink.focus();}else ok.focus();
    ok.onclick=async function(){
      if(!zelfde()){weg();toast('Het actieve dossier is intussen gewijzigd. Er is niets vastgelegd.','err',6000);return;}
      ok.disabled=true;
      var r=await haal({method:'POST',body:JSON.stringify(geef?{akkoord:true,veiliggesteld:true}:{akkoord:false})});
      if(r&&r.ok){weg();if(zelfde())toon(r);toast(geef?'Akkoord vastgelegd, geldig tot '+new Date(r.verloopt_op).toLocaleDateString('nl-NL')+'.':'Akkoord ingetrokken.','ok',6000);return;}
      ok.disabled=false;ov.querySelector('#va-fout').textContent=(r&&r.error)||'Geen verbinding. Probeer het opnieuw.';
    };
  };
}
