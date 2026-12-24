// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
var S={screen:'login',code:'',rol:'',traject:null,fase:0,checked:{},data:{},docRefs:{},notities:{},aiTexts:{},aiLoading:{},saveTimer:null,showValidation:false,dataroomLoading:false,dataroom:null,_opy:{},_epy:{},_opySlotJaar:{},_conflicts:[],_userEdited:{},_docSource:{},_docFragment:{},faseStatus:{},dossierVrijgegeven:false,_entiteiten:[],dataPerEntiteit:{},_actieveEntiteit:null};
// Groepsdata (S._groepData) en S.data wijzen initieel naar hetzelfde object — bij het wisselen van
// entiteit (switchEntiteit) wordt S.data omgezet naar de data van die entiteit, en weer terug. Alle
// bestaande code die S.data[...] leest/schrijft (fillPct, saveCurrent, getDataForFase, enz.) werkt
// hierdoor ongewijzigd door, ongeacht welke entiteit actief is — geen aparte parameter nodig.
S._groepData=S.data;
function switchEntiteit(entiteitId){
  if(entiteitId){
    if(!S.dataPerEntiteit[entiteitId])S.dataPerEntiteit[entiteitId]={};
    S._actieveEntiteit=entiteitId;
    S.data=S.dataPerEntiteit[entiteitId];
  }else{
    S._actieveEntiteit=null;
    S.data=S._groepData;
  }
}

// Gedeelde markdown-achtige-tekst → HTML-omzetting, gebruikt door elk AI-gegenereerd rapport
// (per-fase AI-advies, dashboard AI-analyse, waarderingsrapport) zodat opmaak overal consistent en
// leesbaar is — koppen, vetgedrukte tekst, bullet- en genummerde lijsten, alinea's. Géén tabellen
// (die worden elders al vóór aanroep verwijderd/omgezet, zie generateAI).
function mdToHtml(text){
  if(!text)return '';
  var h=String(text);
  // P0 documentuitvoer (7 okt 2026): de brontekst (AI/gebruiker) is onvertrouwd en ging voorheen als
  // actieve HTML door (bijv. <img onerror>). Nu: alleen attribuutloze simpele opmaak omzetten naar
  // Markdown/platte tekst (<br> → regel, <em>/<i> → tekst, <b>/<strong> → **…**), overige tags
  // (incl. script/style-inhoud en commentaar) weglaten, en daarna ALLES escapen met esc() — pas dan
  // genereert de code hieronder de eigen, statische markdown-HTML.
  h=h.replace(/<br\s*\/?>/gi,'\n')
    .replace(/<(em|i)>([^<]*)<\/\1>/gi,'$2')
    .replace(/<(strong|b)>([^<*]*)<\/\1>/gi,function(_,t,i){return i.trim()?'**'+i.trim()+'**':i;});
  h=h.replace(/<!--[\s\S]*?-->/g,'')
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi,'')
    .replace(/<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/g,'');
  h=esc(h);
  // Pipe-tabellen (| Veld | Status |) omzetten naar leesbare tekst zonder pipes
  h=h.replace(/^\|[-| ]+\|$/gm,'');
  h=h.replace(/^\|[\s:|-]+\|$/gm,''); // #91 fase C: tabel-scheidingsregel weglaten
  h=h.replace(/^\|.+\|$/gm,function(line){
    return line.replace(/^\||\|$/g,'').split('|').map(function(s){return s.trim();}).filter(Boolean).join(' — ');
  });
  h=h.replace(/  +/g,' ').replace(/\n{3,}/g,'\n\n');
  // Horizontale-lijn-markeringen (---) weglaten — de kaartranden in de app doen al dienst als scheiding
  h=h.replace(/^-{3,}$/gm,'');
  // Koppen (#, ## en ###)
  h=h.replace(/^#{1,3} (.+)$/gm,function(_,t){return '<h3>'+t.trim()+'</h3>';});
  // Vetgedrukt
  h=h.replace(/\*\*([^*]+)\*\*/g,function(_,t){return '<strong>'+t+'</strong>';});
  // Alinea's/lijsten per blok (gescheiden door lege regel)
  h=h.split('\n\n').map(function(p){
    p=p.trim();
    if(!p)return '';
    if(p.charAt(0)==='<')return p;
    var lines=p.split('\n').filter(function(l){return l.trim();});
    if(lines.length&&lines.every(function(l){return /^[-•]\s/.test(l.trim());})){
      return '<ul>'+lines.map(function(l){return '<li>'+l.replace(/^[-•]\s*/,'')+'</li>';}).join('')+'</ul>';
    }
    if(lines.length&&lines.every(function(l){return /^\d+[.)]\s/.test(l.trim());})){
      return '<ol>'+lines.map(function(l){return '<li>'+l.replace(/^\d+[.)]\s*/,'')+'</li>';}).join('')+'</ol>';
    }
    return '<p>'+lines.join('<br>')+'</p>';
  }).join('');
  return h;
}

// Groepsstructuur: geregistreerde entiteiten (holding + werkmaatschappijen) voor dit traject ophalen.
function loadEntiteiten(){
  if(!S.code)return;
  fetch(WORKER+'/mna/entiteiten/'+S.code).then(function(r){return r.json();}).then(function(rows){
    S._entiteiten=Array.isArray(rows)?rows:[];
    // Bij een groepsstructuur is de groep rekenkundig een afgeleide (som van entiteiten, zie
    // consolidatiecheck) — geen brondata. Daarom bij het eerste laden (alleen als er nog niets
    // gekozen is) standaard op de eerste WERKMAATSCHAPPIJ starten i.p.v. "Groep (geconsolideerd)"
    // (Marcel, 18 aug 2026). Nooit op de holding zelf (indien geregistreerd) — die telt sinds de
    // holding-rol-fix niet meer mee in het groepstotaal, dus daar invullen zou niets aan de
    // geconsolideerde cijfers toevoegen; alle entiteiten holding → dan toch de eerste, niets beter.
    // loadEntiteiten() draait maar één keer per sessie (bij inloggen), overschrijft dus nooit een
    // latere, bewuste keuze van de gebruiker.
    if(S._entiteiten.length&&!S._actieveEntiteit){
      var eersteWerkmij=S._entiteiten.find(function(e){return e.rol!=='holding';})||S._entiteiten[0];
      switchEntiteit(eersteWerkmij.id);
    }
    renderApp();
  }).catch(function(){});
}
function entiteitNaam(id){
  if(!id)return '';
  var e=(S._entiteiten||[]).find(function(x){return x.id===id;});
  return e?e.naam:'';
}

// AI vult per document al een entiteit_naam-veld (herkende bedrijfsnaam), maar dat werd alleen
// gebruikt voor een afwijkingswaarschuwing tegen de kantoornaam — nooit om de koppel-dropdown voor
// te selecteren. Eerst een exacte match op genormaliseerde naam (dekt "BV"/"B.V."/"bv"), pas als
// dat niets oplevert een bevat-check. Bewust GEEN losse-voorvoegsel-matching (zoals de worker voor
// de afwijs-validatie gebruikt) — bij namen die een lang gedeeld voorvoegsel delen maakte dat elke
// zustervennootschap onterecht gelijk.
// alleenZeker=true: alleen de exacte-naam-match (nooit de "bevat"-heuristiek) — gebruikt op de plek
// waar het resultaat AUTOMATISCH wordt toegepast (geen mens die nog akkoord geeft). GOUDEN STANDAARD
// (Marcel, 24 juli 2026): het systeem mag nooit gokken — een niet-exacte match is een suggestie voor
// de mens (koppel-dropdown), nooit een automatische classificatie.
function gokEntiteitId(entiteitNaamAI, alleenZeker){
  if(!entiteitNaamAI||!S._entiteiten||!S._entiteiten.length)return '';
  function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');}
  var doel=norm(entiteitNaamAI);
  if(!doel)return '';
  var exact=S._entiteiten.filter(function(e){return norm(e.naam)===doel;});
  if(exact.length===1)return exact[0].id;
  if(alleenZeker)return '';
  var bevat=S._entiteiten.filter(function(e){var n=norm(e.naam);return n&&(doel.indexOf(n)!==-1||n.indexOf(doel)!==-1);});
  return bevat.length===1?bevat[0].id:'';
}

// Groepsstructuur: sommige velden zijn een eigenschap van de mensen/groep, niet van één
// werkmaatschappij (bv. aantal partners, gemiddelde leeftijd — vaak dezelfde partners via
// persoonlijke holdings in meerdere BV's). Zulke velden (df.groepsniveau in het sectorschema)
// horen altijd bij S._groepData, ook als er een entiteit actief is — nooit dubbel/anders per BV.
function isGroepsniveauVeld(key){
  var faseIds=['financieel','commercieel','partner','compliance','it','juridisch','strategisch'];
  for(var i=0;i<faseIds.length;i++){
    var prefix=faseIds[i]+'_';
    if(key.indexOf(prefix)===0){
      var f=(typeof FASES!=='undefined'?FASES:[]).find(function(x){return x.id===faseIds[i];});
      if(!f)return false;
      var veldId=key.slice(prefix.length);
      var df=f.dataFields.find(function(d){return d.id===veldId;});
      return !!(df&&df.groepsniveau);
    }
  }
  return false;
}
// Retourneert het juiste opslagobject voor een veld-key — S._groepData voor groepsniveau-velden,
// anders de actief geswapte S.data (kan groep of een specifieke entiteit zijn).
function doelData(key){ return isGroepsniveauVeld(key)?S._groepData:S.data; }

// ── BEVEILIGING ─────────────────────────────────────────────────────────────
var SEC = {
  SESSION_MS: 8 * 60 * 60 * 1000,   // 8 uur sessieduur
  WARN_MS:    15 * 60 * 1000,        // waarschuwing 15 min voor expiry
  LOGIN_COOLDOWN_MS: 2000,           // 2 sec tussen loginpogingen
  MAX_ATTEMPTS: 10,                  // max pogingen per sessie
  loginAt: 0,
  lastActivity: 0,
  attempts: 0,
  lastAttemptAt: 0,
  _expTimer: null,
  _warnTimer: null,
  _actTimer: null
};

function secReset() {
  if (typeof resetKennisname === "function") resetKennisname();
  SEC.loginAt = 0; SEC.lastActivity = 0; SEC.attempts = 0;
  clearTimeout(SEC._expTimer); clearTimeout(SEC._warnTimer); clearTimeout(SEC._actTimer);
}

function secStartSession() {
  if (typeof resetKennisname === "function") resetKennisname();
  var now = Date.now();
  SEC.loginAt = now; SEC.lastActivity = now;
  clearTimeout(SEC._expTimer); clearTimeout(SEC._warnTimer);
  SEC._warnTimer = setTimeout(function() {
    if (S.screen !== 'login') {
      toast('Uw sessie verloopt over 15 minuten. Sla uw werk op of log opnieuw in om door te gaan.', 'warn', 8000);
    }
  }, SEC.SESSION_MS - SEC.WARN_MS);
  SEC._expTimer = setTimeout(function() {
    if (S.screen !== 'login') {
      toast('Sessie verlopen — u wordt automatisch uitgelogd.', 'warn', 4000);
      setTimeout(function() { uitloggen(); }, 2000);
    }
  }, SEC.SESSION_MS);
}

function secActivity() {
  SEC.lastActivity = Date.now();
}

function secCanLogin() {
  var now = Date.now();
  if (SEC.attempts >= SEC.MAX_ATTEMPTS) {
    toast('Te veel pogingen. Herlaad de pagina om opnieuw te proberen.', 'err', 6000);
    return false;
  }
  if (now - SEC.lastAttemptAt < SEC.LOGIN_COOLDOWN_MS) {
    toast('Even wachten...', 'warn', 1500);
    return false;
  }
  SEC.lastAttemptAt = now;
  SEC.attempts++;
  return true;
}

function secAuditLog(actie, extra) {
  if (!S.code) return;
  var payload = { code: S.code, rol: S.rol, actie: actie, ts: Date.now() };
  if (extra) Object.assign(payload, extra);
  fetch(WORKER + '/mna/audit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).catch(function() {});
}

// Activiteit bijhouden — reset op user interactie
document.addEventListener('click', secActivity, { passive: true });
document.addEventListener('keydown', secActivity, { passive: true });
// ────────────────────────────────────────────────────────────────────────────

// Toegankelijkheid (audit-fix P2, 25 juli 2026): modals waren alleen met de muis te sluiten, geen
// Escape-ondersteuning. Alle ~15 modal-overlays in dit product delen hetzelfde patroon
// (position:fixed;inset:0 als eerste twee style-declaraties van de overlay-<div>) — geen gedeelde
// modal-helper, dus hier generiek afgevangen i.p.v. alle aanroepplekken los aan te passen. Sluit
// alleen de bovenste (laatst geopende) overlay; doet niets als er geen modal open is. Bewust
// uitgezonderd: de conflictdialoog (toonConflictDialog, z-index:1000) — die vereist een expliciete
// keuze (huidig/document/geen van beide) en heeft eigen wachtrij-state (S._conflictDialoogOpen) die
// een kale DOM-removal niet zou terugzetten; ongevraagd wegklikken zou bovendien een stilzwijgende
// keuze zijn, wat tegen de gouden standaard ingaat.
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Escape') return;
  var overlays = Array.prototype.filter.call(document.querySelectorAll('div[style]'), function(el) {
    var s = el.getAttribute('style') || '';
    return s.indexOf('position:fixed;inset:0') === 0 && s.indexOf('z-index:1000;') === -1;
  });
  if (!overlays.length) return;
  overlays[overlays.length - 1].remove();
});

// Focus-trap + focus-return (audit-fix P2, 19 aug 2026): zelfde generieke overlay-detectie als de
// Escape-handler hierboven (geen gedeelde modal-helper, dus hier centraal afgevangen i.p.v. alle
// ~32 aanroepplekken los aan te passen). Escape sluit correct, maar Tab kon uit een "modale" dialoog
// naar de achterliggende pagina lekken (aria-modal="true" beloofde meer dan de code waarmaakte), en
// focus keerde na sluiten niet terug naar het element dat de modal opende. _pdOpenOverlays voorkomt
// dat elke Tab-druk een dure querySelectorAll doet zolang er geen modal open is.
var _pdOpenOverlays = 0;
var _pdFocusTriggers = new WeakMap();
function _pdIsOverlayDiv(el) {
  var s = (el.getAttribute && el.getAttribute('style')) || '';
  return s.indexOf('position:fixed;inset:0') === 0;
}
function _pdFocusableElements(root) {
  return Array.prototype.filter.call(
    root.querySelectorAll('a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'),
    function (el) { return el.offsetParent !== null; }
  );
}
new MutationObserver(function (mutations) {
  mutations.forEach(function (m) {
    m.addedNodes && Array.prototype.forEach.call(m.addedNodes, function (node) {
      if (node.nodeType !== 1 || !_pdIsOverlayDiv(node)) return;
      _pdOpenOverlays++;
      _pdFocusTriggers.set(node, document.activeElement);
      var f = _pdFocusableElements(node);
      if (f.length) f[0].focus();
    });
    m.removedNodes && Array.prototype.forEach.call(m.removedNodes, function (node) {
      if (node.nodeType !== 1 || !_pdIsOverlayDiv(node)) return;
      _pdOpenOverlays = Math.max(0, _pdOpenOverlays - 1);
      var trigger = _pdFocusTriggers.get(node);
      _pdFocusTriggers.delete(node);
      if (trigger && document.body.contains(trigger)) trigger.focus();
    });
  });
}).observe(document.body, { childList: true });
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Tab' || _pdOpenOverlays <= 0) return;
  var overlays = Array.prototype.filter.call(document.querySelectorAll('div[style]'), _pdIsOverlayDiv);
  if (!overlays.length) return;
  var top = overlays[overlays.length - 1];
  var f = _pdFocusableElements(top);
  if (!f.length) return;
  var first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

function pct(id){var f=FASES.find(function(x){return x.id===id;});if(!f)return 0;var d=f.items.filter(function(_,i){return S.checked[id+'_'+i];}).length;return f.items.length?Math.round(d/f.items.length*100):0;}
function checkOmzetSom(){
  if(!S.data)return;
  var ids=['omzetJaarwerk','omzetAdvies','omzetLoon','omzetFiscaal','omzetOverig'];
  var som=0;
  var heeftWaarden=false;
  ids.forEach(function(id){
    var v=parseFloat((S.data['financieel_'+id]||'').replace(',','.'));
    if(!isNaN(v)){som+=v;heeftWaarden=true;}
  });
  var el=document.getElementById('omzet-som-check');
  if(!el)return;
  if(!heeftWaarden){el.style.display='none';return;}
  el.style.display='block';
  var afwijking=Math.abs(som-100);
  if(afwijking<0.5){
    el.innerHTML='<span style="color:var(--teal)">✓ Omzetverdeling klopt: '+som.toFixed(0)+'%</span>';
  }else{
    el.innerHTML='<span style="color:var(--red)">⚠ Omzetverdeling: '+som.toFixed(0)+'% (moet 100% zijn, verschil: '+(som>100?'+':'')+(som-100).toFixed(0)+'%)</span>';
  }
}

// Fase-2-velden (post-LoI) tellen alleen mee zolang de verkoper ze ook daadwerkelijk kan zien —
// vóór ondertekening van de LoI zijn ze in het formulier verborgen achter een slotje (zie
// mna/06-schermen.js), dus meetellen als "verplicht maar leeg" gaf een onterecht laag/verwarrend
// percentage (regressie juli 2026: verkoper zag 34% terwijl alle bereikbare velden al klaar waren).
function loiIsGetekend(){return !!(S.loiGetekend||(S.traject&&S.traject.loi_getekend));}
// Groepsniveau-velden (df.groepsniveau) tellen mee voor ELKE entiteit op basis van S._groepData —
// die zitten nooit in een entiteit-eigen dataBron (zie getDataForFase), dus zonder deze uitzondering
// zou geen enkele entiteit ooit 100% kunnen halen zolang zo'n veld verplicht is.
function kvmOmvang(bytes){
  if(bytes==null||(typeof bytes==='string'&&!bytes.trim())||typeof bytes==='boolean'||!Number.isFinite(Number(bytes))||Number(bytes)<0)return 'Grootte onbekend';
  bytes=Number(bytes);
  if(bytes<1024)return bytes+(bytes===1?' byte':' bytes');
  var kb=Math.round(bytes/1024*10)/10;
  return kb<1024?kb.toLocaleString('nl-NL',{maximumFractionDigits:1})+' KB':(bytes/1048576).toLocaleString('nl-NL',{maximumFractionDigits:1})+' MB';
}
// KVM-049: één telling van "ingevuld" voor alle rollen en schermen. Een verplicht veld telt als ingevuld als het een niet-lege
// waarde heeft; controle (checklist) en goedkeuring zijn een ander getal en worden nooit hiermee vermengd. valueOf(sleutel) geeft
// de waarde van f.id+'_'+df.id; groepsniveau-velden komen altijd uit de groepsdata.
function ddFaseTelling(f,valueOf,groepOf,getekend){
  var req=f.dataFields.filter(function(df){return df.req&&!df.header&&(getekend||df.fase!=='2');});
  var done=req.filter(function(df){var v=df.groepsniveau&&groepOf?groepOf(f.id+'_'+df.id):valueOf(f.id+'_'+df.id);return !!String(v==null?'':v).trim();}).length;
  return {ingevuld:done,totaal:req.length};
}
function ddTelling(dataBron,groepBron){
  var bron=dataBron||S.data,groep=groepBron||S._groepData,getekend=loiIsGetekend(),fases={},d=0,t=0;
  FASES.forEach(function(f){var x=ddFaseTelling(f,function(k){return bron[k];},function(k){return (groep||{})[k];},getekend);fases[f.id]=x;d+=x.ingevuld;t+=x.totaal;});
  return {ingevuld:d,totaal:t,fases:fases};
}
function fillPct(id,dataBron){var f=FASES.find(function(x){return x.id===id;});if(!f)return 0;var x=ddTelling(dataBron).fases[id];return x.totaal?Math.round(x.ingevuld/x.totaal*100):100;}
function totalFillPct(dataBron,metAantal){var x=ddTelling(dataBron);return metAantal?x.ingevuld+' van '+x.totaal:(x.totaal?Math.round(x.ingevuld/x.totaal*100):0);}
// Uitsluitend fase-1-velden checken (los van of de LoI al getekend is) — nodig om bij het inloggen
// te bepalen of "deel 1" af is, ook nadat fase 2 al is ontgrendeld en dus meetelt in fillPct/totalFillPct.
function fase1Compleet(){
  var t=0,d=0;
  FASES.forEach(function(f){
    var req=f.dataFields.filter(function(df){return df.req&&!df.header&&df.fase!=='2';});
    t+=req.length;
    d+=req.filter(function(df){var b=df.groepsniveau?S._groepData:S.data;return !!(b[f.id+'_'+df.id]||'').trim();}).length;
  });
  return t>0&&d===t;
}
// Per-entiteitoverzicht (Marcel, juli 2026: "hoe kan ik per onderdeel zien hoe ver het staat" —
// het samenvattingsscherm toonde alleen het groepspercentage, geen overzicht per entiteit).
function entiteitFillOverzicht(){
  if(!S._entiteiten||!S._entiteiten.length)return [];
  var groep=S._groepData||S.data;
  var lijst=[{naam:'Groep (geconsolideerd)',id:null,pct:totalFillPct(groep)}];
  S._entiteiten.forEach(function(e){
    var bron=S.dataPerEntiteit[e.id]||{};
    lijst.push({naam:e.naam,id:e.id,pct:totalFillPct(bron)});
  });
  return lijst;
}
function dc(v){return v>=70?'var(--teal)':v>=50?'var(--gold)':'var(--red)';}
function ge(id){return document.getElementById(id);}
function esc(s){if(!s)return '';return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function isVerkoper(){return S.rol==='verkoper';}
function isKoper(){return S.rol==='koper';}
function isTussen(){return S.rol==='tussenpersoon';}
function isAdmin(){return isTussen();}

function getMissing(){
  // Fix 15 sep 2026 (Marcel, live test: "deze post bestaat niet" — een fase-2/post-LOI-veld zoals
  // ebitdaNorm stond als "verplicht, niet ingevuld" gemeld terwijl de verkoper nog geen LoI heeft
  // getekend en dat veld dus nergens kan invullen — dezelfde bugklasse als de kapotte "voeg
  // toelichting toe"-melding hiernaast. req:true op een fase:'2'-veld telt nu alleen mee als de
  // LoI al is getekend (loiIsGetekend()); anders is dat veld voor deze gebruiker nu nog niet
  // bereikbaar en hoort het niet als ontbrekend te worden gemeld.
  var loiOk=loiIsGetekend();
  var missing=[];
  FASES.forEach(function(f,idx){
    var missingFields=f.dataFields.filter(function(df){
      if(!df.req||df.header)return false;
      if(df.fase==='2'&&!loiOk)return false;
      return !((df.groepsniveau?S._groepData:S.data)[f.id+'_'+df.id]||'').trim();
    });
    if(missingFields.length)missing.push({fase:f.num+'. '+f.title,faseId:f.id,faseIdx:idx,fields:missingFields.map(function(df){return {id:df.id,label:df.label};})});
  });
  return missing;
}

function saveCurrent(cb){
  var f=FASES[S.fase];
  // Fase Financieel is voor de begeleider read-only (12 sep 2026, Marcel: "NEE, MOET VERKOPER
  // DOEN") — hier op de gedeelde ingang no-oppen zodat elke aanroeper (fase-wissel, Opslaan-knop,
  // fase-afronden) automatisch is gedekt, i.p.v. per knop apart te moeten gaten.
  // B-FIN (Marcel 18-12-2026): de adviseur voert financiële gegevens zelf in; alleen de koper blijft read-only.
  if(!f||S.screen!=='main'||isKoper())return;
  markDirty();
  if(S.traject&&S.traject.status==='vergrendeld'){if(cb)cb();return;}
  var inEntiteitContext=(S.data!==S._groepData);
  var groepsniveauGewijzigd=false;
  f.dataFields.forEach(function(df){
    if(df.header){return;}
    var el=ge('df_'+df.id);
    var key=f.id+'_'+df.id;
    if(el){
      // _userEdited wordt alleen gezet via oninput, NIET hier
      var invoer=veldInvoer(el); // KVM-005: de getypte waarde, niet de NL-weergave van een bedragveld
      if(invoer.trim()||S._userEdited[key]){
        if(df.groepsniveau){S._groepData[key]=invoer;if(inEntiteitContext)groepsniveauGewijzigd=true;}
        else S.data[key]=invoer;
      }
    }
    // Als element niet in DOM is, behoud altijd bestaande waarde
  });
  var nel=ge('notitie_'+f.id);if(nel)S.notities[f.id]=nel.value;
  // Nu al vastleggen (snapshot), niet pas als de vertraagde save hieronder afgaat — anders leest
  // de setTimeout-callback S.data/S._actieveEntiteit AMBIENT op het moment dat hij afgaat, 800ms
  // later. Wisselt de gebruiker in die tussentijd van entiteit (switchEntiteit wijzigt S.data en
  // S._actieveEntiteit), dan verstuurde de vertraagde save tot nu toe de cijfers van de inmiddels
  // actieve entiteit, gelabeld met het entiteit_id van de OUDE — écht cross-entiteit-databesmetting.
  // Gevonden 18 augustus 2026 bij het verifiëren van taak 24: twee entiteiten kregen na kort na
  // elkaar uploaden + wisselen exact dezelfde (verkeerde) cijfers in de database.
  // N-154: de basis hoort bij deze momentopname. Werkt het antwoord van een eerdere opslag binnen de 800ms een elders
  // gewijzigd veld bij, dan zou een basis die pas bij het versturen wordt bepaald de oude waarde als wijziging tonen.
  // Pas bij het versturen aangemeld als lopend (_verstuurGeplandeSave), zodat een vervangen momentopname niets achterlaat.
  var saveSnapshot=metBasis({code:S.code,fase_id:f.id,data_json:getDataForFase(f.id),checklist_json:getChecklistForFase(f.id),notitie:S.notities[f.id]||'',entiteit_id:S._actieveEntiteit||undefined},true);
  var nieuwePending={snapshot:saveSnapshot,faseId:f.id,groepsniveauGewijzigd:groepsniveauGewijzigd,cb:cb,sessie:S};
  // Staat er al een save van een ANDERE fase/entiteit te wachten (nog niet verstuurd)? Dan die eerst
  // direct versturen i.p.v. zomaar annuleren — anders raakt die wijziging stilzwijgend kwijt zodra de
  // gebruiker binnen 800ms twee keer van entiteit wisselt (elke saveCurrent()-aanroep annuleerde tot nu
  // toe onvoorwaardelijk de vorige, gedeelde timer, ook als die van een ANDERE entiteit was — dus niet
  // fout toegeschreven zoals de vorige bug hierboven, maar volledig verdwenen). clearTimeout hieronder
  // annuleert alleen de wachtende TIMER, nooit een save die al daadwerkelijk onderweg (geflusht) is.
  // Gevonden 18 augustus 2026, ná de save-race-fix hierboven, bij het draaien van de regressietest ervoor.
  if(S._pendingSave&&(S._pendingSave.snapshot.fase_id!==saveSnapshot.fase_id||S._pendingSave.snapshot.entiteit_id!==saveSnapshot.entiteit_id)){
    _verstuurGeplandeSave(S._pendingSave);
  }
  clearTimeout(S.saveTimer);
  S._pendingSave=nieuwePending;
  S.saveTimer=setTimeout(function(){
    var pending=S._pendingSave;S._pendingSave=null;
    _verstuurGeplandeSave(pending);
  },800);
}
// Productpunt 5 (12 okt 2026): laatst door de server bevestigde groepsrij Financieel voor het
// groepsbeeldpaneel (mna/11). S._mnaData wordt alleen bij het laden gezet; na een financiële opslag
// legt gbOpslagKlaar vast wat de server terugmeldt, zonder zelf iets te berekenen:
// - entiteit-save: /mna/save geeft de volledige groepsrij-data_json terug (groepswaarden, incl.
//   consolidatieCheck.groepsbeeld) → status BEVESTIGD met precies die rij;
// - groepsrij-save: productpunt 37 (22 okt 2026) — geeft de server de herberekende groepsrij terug
//   (groepswaarden, incl. consolidatieCheck), dan ook BEVESTIGD met precies die rij. Zonder groepswaarden
//   (oudere backend) blijft de getoonde stand, met status VEROUDERD (de eigen invoer wordt nooit als
//   servermetadata gebruikt). Een groepsrij-antwoord werkt alleen dit paneel bij, nooit S._groepData
//   (handmatige invoer blijft staan);
// - foutmelding, netwerkfout, onleesbaar of onvolledig antwoord → oude stand blijft, status ONBEVESTIGD.
// Bewust geen extra leesverzoek: /mna/traject telt server-side als login (rate limit en audit-'login').
// Een antwoord telt alleen voor dezelfde sessie (S wordt bij elke login/uitlog als nieuw object
// opgebouwd), dezelfde code en rol, en nooit over een later verstuurde opslag heen (volgnummer).
// Alleen het paneel zelf wordt vervangen (geen renderApp): invoer, focus en caret blijven staan.
function gbOpslagStart(code,faseId,entiteitId){
  if(faseId!=='financieel'||!S.code||code!==S.code)return null;
  S._gbVolgnr=(S._gbVolgnr||0)+1;
  return {sessie:S,code:S.code,rol:S.rol,volgnr:S._gbVolgnr,entiteit:!!entiteitId};
}
function gbOpslagKlaar(tk,d){
  if(!tk||S!==tk.sessie||S.code!==tk.code||S.rol!==tk.rol)return;
  var oud=S._gbBevestigd;
  if(oud&&oud.volgnr>=tk.volgnr)return;
  var ok=!!d&&typeof d==='object'&&d.ok===true&&!d.error;
  var gw=ok&&(d.fase_id===undefined||d.fase_id==='financieel')?d.groepswaarden:null;
  var geldig=!!gw&&typeof gw==='object'&&!Array.isArray(gw);
  S._gbBevestigd={code:tk.code,volgnr:tk.volgnr,status:geldig?'BEVESTIGD':(ok&&!tk.entiteit?'VEROUDERD':'ONBEVESTIGD'),data_json:geldig?gw:(oud?oud.data_json:null)};
  var el=typeof renderGroepsbeeld==='function'?ge('gb-panel'):null;
  if(el){var f=FASES[S.fase];el.outerHTML=renderGroepsbeeld(f?f.id:'');}
}
// Productpunt 38 (22 okt 2026): lopend financieel werk per sessie. Bewezen in productie-E2E 22 okt: een
// groepsdocument direct na een entiteitsdocument toonde in het keuzevenster als "bruto berekende som" alleen
// de oude som — de entiteitsave liep nog (fire-and-forget) en S._groepData wordt pas bij dat antwoord
// bijgewerkt. Entiteit-/groepssaves en uploads melden zich hier aan en (ook bij fout) weer af;
// verwerkGroepsdocument wacht daarop. Opgeslagen op S, dus een nieuwe sessie begint leeg.
function finWerkStart(soort){
  var sessie=S;
  if(!sessie)return null;
  if(!sessie._lopendFinWerk)sessie._lopendFinWerk=[];
  sessie._finWerkVolgnr=(sessie._finWerkVolgnr||0)+1;
  var klaar;
  var w={soort:soort,volgnr:sessie._finWerkVolgnr,belofte:new Promise(function(r){klaar=r;})};
  w.af=function(){var i=sessie._lopendFinWerk.indexOf(w);if(i>=0)sessie._lopendFinWerk.splice(i,1);klaar();};
  sessie._lopendFinWerk.push(w);
  return w;
}
// Wat een groepsdocument moet afwachten: alle lopende saves en de uploads die vóór de eigen upload
// (volgnummer grens) gestart zijn — de eigen en latere uploads niet (die wachten zelf eventueel op dit document).
function finWerkLopend(sessie,grens){
  return (sessie&&sessie._lopendFinWerk||[]).filter(function(w){return !(w.soort==='upload'&&w.volgnr>=grens);});
}
// null = niets lopend (direct verwerken); anders een belofte: true zodra alles klaar is (ook werk dat
// intussen bijkomt, bijv. de entiteitsave na een lopende upload), false na ms (standaard 60 s) of bij een
// sessiewissel.
function finWerkAfwachten(grens,ms){
  var sessie=S;
  if(!finWerkLopend(sessie,grens).length)return null;
  return new Promise(function(klaar){
    var gedaan=false;
    function einde(ok){if(gedaan)return;gedaan=true;clearTimeout(t);klaar(ok);}
    var t=setTimeout(function(){einde(false);},ms||60*1000);
    (function ronde(){
      if(gedaan)return;
      if(S!==sessie)return einde(false);
      var lijst=finWerkLopend(sessie,grens);
      if(!lijst.length)return einde(true);
      Promise.all(lijst.map(function(w){return w.belofte;})).then(ronde);
    })();
  });
}
function _verstuurGeplandeSave(pending){
  var gbTk=gbOpslagStart(pending.snapshot.code,pending.snapshot.fase_id,pending.snapshot.entiteit_id);
  // Productpunt 38: als lopend financieel werk aangemeld tot het antwoord (of de fout) verwerkt is.
  var finWerk=typeof finWerkStart==='function'?finWerkStart('save'):null;
  function finAf(){if(finWerk)finWerk.af();}
  // Productpunt 19 (12 okt 2026): "Opgeslagen ✓" alleen na HTTP 2xx + leesbare JSON met ok:true, en bij
  // een groepsniveau-wijziging pas als óók de groepsrij-save zo is bevestigd. Netwerkfout, onleesbaar of
  // leeg antwoord gaf tot nu toe geen enkele melding; nu een eerlijke melding. Alleen in dezelfde sessie.
  var sessie=pending.sessie||S;
  var http=false,groepAck=null;
  fetch(WORKER+'/mna/save',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(metBasis(pending.snapshot))
  }).then(function(r){http=!!(r&&r.ok);return r.json();}).then(null,function(){return null;}).then(function(d){
    var eigen=S===sessie&&S.code===pending.snapshot.code;
    if(eigen)naOpslag(pending.snapshot,d,sessie);
    if(eigen&&http&&pending.snapshot.fase_id==='financieel'&&typeof FIN_HERKOMST!=='undefined'){if(typeof finHerkomstInvalideer==='function')finHerkomstInvalideer();else FIN_HERKOMST=null;if(typeof finHerkomstLaad==='function')finHerkomstLaad();} // B-FIN: herkomst opnieuw laden
    var nietBevestigd='Opslaan niet bevestigd door de server (geen verbinding, foutmelding of onleesbaar antwoord). Uw wijzigingen staan nog in dit scherm maar zijn niet opgeslagen; probeer het opnieuw.';
    // Elke serverfout moet zichtbaar zijn — niet alleen 'vergrendeld'. Vóór deze fix toonde elke
    // andere afwijzing (bijv. de nieuwe fase-Financieel-blokkade hierboven) alsnog "✓ Opgeslagen",
    // een stille onterechte bevestiging (schending GOUDEN STANDAARD, gevonden bij onafhankelijke
    // review 12 sep 2026).
    if(eigen){
      // N-154: bij VELD_CONFLICT toont naOpslag al de foutmelding van de server met de actuele waarde.
      if(d&&d.error){if(d.code!=='VELD_CONFLICT')showAlert(d.error==='vergrendeld'?'Dit traject is vergrendeld. Uw wijzigingen zijn niet opgeslagen.':('Opslaan mislukt: '+d.error));}
      else if(!http||!d||typeof d!=='object'||d.ok!==true){showAlert(nietBevestigd);}
      else (groepAck||Promise.resolve(true)).then(function(g){
        if(S!==sessie)return;
        if(g===true)showSaveIndicator();else showAlert(nietBevestigd);
      });
    }
    // Groepsstructuur: bij een entiteit-save stuurt de server de bijgewerkte groepswaarden mee terug —
    // direct verwerken in S._groepData zodat "Groep"-weergave meteen klopt, ook zonder herfetch.
    // Niet bij een groepsrij-save (productpunt 37): die groepswaarden zijn alleen voor het groepsbeeldpaneel.
    if(eigen&&pending.snapshot.entiteit_id&&d&&!d.error&&d.groepswaarden)Object.keys(d.groepswaarden).forEach(function(k){var v=d.groepswaarden[k];if(v&&v.value!==undefined){var gk=pending.faseId+'_'+k;S._groepData[gk]=v.value;if(v.auto===true){if(!S._groepAuto)S._groepAuto={};S._groepAuto[gk]=String(v.value);}else if(S._groepAuto)delete S._groepAuto[gk];}});
    gbOpslagKlaar(gbTk,d);
  }).catch(function(){gbOpslagKlaar(gbTk,null);}).then(finAf,finAf);
  // Groepsniveau-veld gewijzigd terwijl een entiteit actief was: die hoort niet in de
  // entiteit-eigen save hierboven (getDataForFase sluit 'm al uit) — apart naar de groepsrij.
  if(pending.groepsniveauGewijzigd)groepAck=saveGroepsniveauVelden(pending.faseId);
  if(pending.cb)pending.cb();
}

// AI-verificatiestatus: waar komt een veldwaarde vandaan? 'ai_document' (uit documentextractie,
// S._docSource houdt de bestandsnaam bij), 'handmatig' (getypt door gebruiker, S._userEdited),
// 'auto_consolidatie' (Fase 2 — automatisch opgeteld/gemiddeld uit entiteiten, server-side gezet),
// of onbekend (bijv. data van vóór deze functionaliteit).
function veldBron(key){
  if(S._docSource&&S._docSource[key]){
    var out={bron:'ai_document',bron_doc:S._docSource[key]};
    if(S._docFragment&&S._docFragment[key])out.bron_fragment=S._docFragment[key];
    // #73: documentsoort en boekjaar per cijfer, zodat de herkomst ook na herladen controleerbaar blijft.
    if(S._docSoort&&S._docSoort[key])out.bron_soort=S._docSoort[key];
    if(S._docJaar&&S._docJaar[key])out.bron_jaar=String(S._docJaar[key]);
    return out;
  }
  if(S._userEdited&&S._userEdited[key])return {bron:'handmatig'};
  return null;
}
// #73: herkomst van één cijfer als korte tekst voor de begeleider: "bestand · soort · boekjaar", "handmatig ingevuld"
// of (alleen in Financieel, bij een ingevulde waarde zonder vastgelegde bron) "herkomst onbekend".
function herkomstTekst(key, val, faseId) {
  var b = veldBron(key);
  if (b && b.bron === 'ai_document') {
    var delen = [b.bron_doc];
    if (b.bron_soort) delen.push(DOC_SOORT_LABEL[b.bron_soort] || b.bron_soort);
    if (b.bron_jaar) delen.push('boekjaar ' + b.bron_jaar);
    return delen.join(' · ');
  }
  if (b && b.bron === 'handmatig') return 'handmatig ingevuld';
  if (faseId === 'financieel' && val && String(val).trim()) return 'herkomst onbekend';
  return '';
}
// N-154 (prioriteit 0, 30 okt 2026): per opgeslagen rij (fase + eventuele entiteit) de laatst bekende serverstand
// (basis). Bij elke opslag gaat die mee; de server neemt alleen velden over die hier zijn gewijzigd en weigert als
// hetzelfde veld intussen elders is veranderd. Zo draait een verouderd scherm nooit ongemerkt nieuwere waarden terug.
function opslagRij(faseId,entiteitId){return (entiteitId||'')+'|'+faseId;}
function basisVeldIds(faseId,entiteitId){var f=FASES.find(function(x){return x.id===faseId;});if(!f)return [];return f.dataFields.filter(function(df){return !df.header&&!(df.groepsniveau&&entiteitId);}).map(function(df){return df.id;});}
function basisWaarden(faseId,entiteitId,dj){var b={};basisVeldIds(faseId,entiteitId).forEach(function(k){var v=dj&&dj[k];if(v&&v.value)b[k]=String(v.value);});return b;}
function zetBasis(faseId,entiteitId,dj){if(!S._basis)S._basis={};S._basis[opslagRij(faseId,entiteitId)]=basisWaarden(faseId,entiteitId,dj);}
// Loopt er voor dezelfde rij nog een opslag, dan is de basis wat die opslag verstuurde (zo lijkt terugzetten
// naar de oude waarde tijdens een lopende opslag geen "ongewijzigd"). Een beacon krijgt nooit antwoord en wordt
// daarom niet als lopend geregistreerd (zonderAntwoord); een geplande momentopname ook nog niet (pas bij versturen).
// Heeft de payload al een basis (vastgelegd bij de momentopname), dan blijft die staan en wordt alleen aangemeld;
// behalve als die basis kwam van een lopende opslag die intussen mislukte (die waarden staan niet op de server).
function metBasis(payload,zonderAntwoord){
  if(!S._basis)S._basis={};if(!S._basisOpen)S._basisOpen={};
  var rij=opslagRij(payload.fase_id,payload.entiteit_id),open=S._basisOpen[rij]||(S._basisOpen[rij]=[]);
  if(!Object.prototype.hasOwnProperty.call(payload,'basis')||(payload._basisBron&&payload._basisBron.mislukt)){
    var bron=open.length?open[open.length-1]:null,b=bron?bron.waarden:S._basis[rij];
    payload.basis=b?Object.assign({},b):{};
    Object.defineProperty(payload,'_basisBron',{value:bron,enumerable:false,configurable:true,writable:true});
  }
  if(!zonderAntwoord){
    S._basisVolg=(S._basisVolg||0)+1;
    var reg={volg:S._basisVolg,waarden:basisWaarden(payload.fase_id,payload.entiteit_id,payload.data_json)};
    open.push(reg);
    Object.defineProperty(payload,'_basisReg',{value:reg,enumerable:false,configurable:true,writable:true});
  }
  // N-146: checklist en notitie (alleen groepsniveau) volgen hetzelfde patroon als de velden hierboven (N-154): de basis
  // is wat een nog lopende opslag van deze rij verstuurde, anders de laatst bevestigde stand. Vastgelegd bij de
  // momentopname en alleen opnieuw bepaald als de bronopslag mislukte. Onbekend (fase nooit geladen) = geen basis.
  if(!payload.entiteit_id&&Object.prototype.hasOwnProperty.call(payload,'checklist_json')){
    if(!S._basisExtra)S._basisExtra={};
    if(!Object.prototype.hasOwnProperty.call(payload,'basis_checklist')||(payload._exBron&&payload._exBron.mislukt)){
      var exReg=null;for(var oi=open.length-1;oi>=0;oi--){if(open[oi]!==payload._basisReg&&open[oi].extra){exReg=open[oi];break;}}
      var ex=exReg?exReg.extra:(S._basisExtra[rij]||(S._basisGeladen?{cl:'{}',nt:''}:null));
      if(ex){payload.basis_checklist=ex.cl;payload.basis_notitie=ex.nt;}else{delete payload.basis_checklist;delete payload.basis_notitie;}
      Object.defineProperty(payload,'_exBron',{value:exReg,enumerable:false,configurable:true,writable:true});
    }
    if(!zonderAntwoord&&payload._basisReg)payload._basisReg.extra={cl:JSON.stringify(payload.checklist_json||{}),nt:String(payload.notitie||'')};
  }
  return payload;
}
// Het invoerveld dat nu op het scherm de waarde uit dit geheugen toont (of null).
function basisInvoer(faseId,k,geheugen){
  var f=FASES[S.fase];if(!f||f.id!==faseId||S.screen!=='main'||typeof ge!=='function')return null;
  var df=f.dataFields.find(function(x){return x.id===k;});if(!df)return null;
  return (df.groepsniveau?S._groepData:S.data)===geheugen?ge('df_'+k):null;
}
// N-146: checklist vergelijken zoals de server (worker/53 vasteChecklist): niet aangevinkt = ontbrekend, vaste volgorde.
function vasteCl(x){
  var p;try{p=typeof x==='string'?JSON.parse(x||'{}'):(x||{});}catch(e){return null;}
  function srt(v){if(Array.isArray(v))return v.map(srt);if(v&&typeof v==='object'){var o={};Object.keys(v).sort().forEach(function(k){var w=srt(v[k]);if(w===false||w===null||w===undefined)return;if(w&&typeof w==='object'&&!Array.isArray(w)&&!Object.keys(w).length)return;o[k]=w;});return o;}return v;}
  return JSON.stringify(srt(p&&typeof p==='object'?p:{}));
}
function zetChecklistVanServer(faseId,cl){
  var cj;try{cj=typeof cl==='string'?JSON.parse(cl||'{}'):(cl||{});}catch(e){return;}
  Object.keys(S.checked).forEach(function(k){if(k.indexOf(faseId+'_')===0&&/^\d+$|^rf_\d+$/.test(k.slice(faseId.length+1)))delete S.checked[k];});
  if(cj.items)Object.keys(cj.items).forEach(function(i){S.checked[faseId+'_'+i]=cj.items[i];});
  if(cj.redflags)Object.keys(cj.redflags).forEach(function(i){S.checked[faseId+'_rf_'+i]=cj.redflags[i];});
}
function notitieOpScherm(faseId){var el=typeof ge==='function'?ge('notitie_'+faseId):null;return el?el.value:String(S.notities[faseId]||'');}
// Verwerkt elk antwoord (ook d=null bij een netwerkfout) precies één keer per verzonden opslag.
function naOpslag(payload,d,sessie){
  if(!payload||(sessie&&S!==sessie))return;
  var rij=opslagRij(payload.fase_id,payload.entiteit_id),reg=payload._basisReg,open=(S._basisOpen&&S._basisOpen[rij])||[];
  if(reg){var i=open.indexOf(reg);if(i<0)return;open.splice(i,1);}
  var later=reg?open.filter(function(o){return o.volg>reg.volg;}):[];
  if(!S._basisBevestigd)S._basisBevestigd={};
  var nieuwste=!later.length&&!(reg&&(S._basisBevestigd[rij]||0)>reg.volg);
  var geheugen=payload.entiteit_id?(S.dataPerEntiteit[payload.entiteit_id]=S.dataPerEntiteit[payload.entiteit_id]||{}):S._groepData;
  if(d&&d.ok===true&&d.data_json_actueel&&typeof d.data_json_actueel==='object'){
    // Een latere opslag van deze rij loopt nog of is al verwerkt: die bepaalt de basis.
    // N-146: een geslaagde maar niet-nieuwste opslag: wat hij aantoonbaar schreef, onthouden als terugval voor het geval
    // de nieuwere opslag mislukt (anders ziet de volgende opslag de eigen eerdere opslag als wijziging van een ander).
    if(!nieuwste){
      if(!payload.entiteit_id&&typeof d.checklist_json_actueel==='string'&&typeof d.notitie_actueel==='string'&&S._basisExtra){
        var tv=Object.assign({},S._basisExtra[rij]||{cl:'{}',nt:''});
        if(d.notitie_actueel===String(payload.notitie||''))tv.nt=d.notitie_actueel;
        if(vasteCl(d.checklist_json_actueel)===vasteCl(payload.checklist_json||{}))tv.cl=d.checklist_json_actueel;
        if(!S._exTerugval)S._exTerugval={};S._exTerugval[rij]=tv;
      }
      return;
    }
    var act=d.data_json_actueel,oud=payload.basis||{},verzonden=payload.data_json||{},overgenomen=false;
    // Bouwde deze opslag voort op een mislukte of geweigerde opslag, dan niets overnemen: de invoer op het scherm
    // geldt dan als nog niet opgeslagen en gaat bij de volgende opslag als wijziging mee.
    if(!(reg&&reg.onbetrouwbaar))basisVeldIds(payload.fase_id,payload.entiteit_id).forEach(function(k){
      var sv=verzonden[k]&&verzonden[k].value?String(verzonden[k].value):'',ob=oud[k]||'',av=act[k]&&act[k].value?String(act[k].value):'',key=payload.fase_id+'_'+k;
      var el=basisInvoer(payload.fase_id,k,geheugen);
      // Door de gebruiker niet gewijzigd en intussen elders anders: de actuele waarde overnemen, ook in het invoerveld
      // (anders leest saveCurrent de oude waarde terug en draait de volgende opslag de wijziging alsnog terug).
      // Niet als de gebruiker al verder typte.
      if(sv===ob&&av!==sv&&String(geheugen[key]||'')===sv&&(!el||veldInvoer(el)===sv)){
        if(av)geheugen[key]=av;else delete geheugen[key];
        if(el)el.value=av;
        overgenomen=true;
      }
    });
    zetBasis(payload.fase_id,payload.entiteit_id,act);
    if(reg)S._basisBevestigd[rij]=reg.volg;
    // N-146: checklist en notitie. De basis schuift nooit door naar een serverwaarde die de gebruiker niet te zien kreeg:
    //  - server gelijk aan het verstuurde → basis = server;
    //  - gebruiker had niets gewijzigd en typte niet verder → actuele stand overnemen op het scherm, basis = server;
    //  - anders basis = het verstuurde, zodat een volgende eigen wijziging een conflict geeft in plaats van overschrijven.
    // Bouwde de opslag voort op een mislukte opslag: per onderdeel alleen bevestigen wat al gelijk is aan de server;
    // de rest gaat direct opnieuw mee (ook als de fase niet meer open staat).
    if(!payload.entiteit_id&&typeof d.checklist_json_actueel==='string'&&typeof d.notitie_actueel==='string'){
      if(!S._basisExtra)S._basisExtra={};if(S._exTerugval)delete S._exTerugval[rij];
      var fid=payload.fase_id,avC=d.checklist_json_actueel,avN=d.notitie_actueel;
      var sentC=JSON.stringify(payload.checklist_json||{}),sentN=String(payload.notitie||'');
      if(!(reg&&reg.onbetrouwbaar)){
        var nbN=sentN,nbC=sentC;
        if(avN===sentN||notitieOpScherm(fid)===avN)nbN=avN;
        else if(payload.basis_notitie!==undefined&&sentN===payload.basis_notitie&&notitieOpScherm(fid)===sentN){
          S.notities[fid]=avN;var nEl=typeof ge==='function'?ge('notitie_'+fid):null;if(nEl)nEl.value=avN;overgenomen=true;nbN=avN;
        }
        if(vasteCl(avC)===vasteCl(sentC)||vasteCl(getChecklistForFase(fid))===vasteCl(avC))nbC=avC;
        else if(payload.basis_checklist!==undefined&&vasteCl(sentC)===vasteCl(payload.basis_checklist)&&vasteCl(getChecklistForFase(fid))===vasteCl(sentC)){
          zetChecklistVanServer(fid,avC);overgenomen=true;nbC=avC;
        }
        S._basisExtra[rij]={cl:nbC,nt:nbN};
      }else{
        var exO=S._basisExtra[rij]||{cl:payload.basis_checklist||'{}',nt:payload.basis_notitie||''},opnieuw=false;
        if(vasteCl(getChecklistForFase(fid))===vasteCl(avC))exO.cl=avC;else opnieuw=true;
        if(notitieOpScherm(fid)===avN)exO.nt=avN;else opnieuw=true;
        S._basisExtra[rij]=exO;
        // Heropslag altijd van de groepsrij: via de geplande opslag alleen als die ook de groepsrij van deze fase
        // verstuurt (fase open, geen entiteit actief); anders direct. Mislukt die heropslag, dan is dat zichtbaar.
        if(opnieuw){
          if(FASES[S.fase]&&FASES[S.fase].id===fid&&S.screen==='main'&&!S._actieveEntiteit&&S.data===S._groepData&&typeof schedSave==='function')schedSave();
          else if(typeof saveGroepsniveauVelden==='function'){
            var hrSessie=S;
            Promise.resolve(saveGroepsniveauVelden(fid)).then(function(okH){
              if(S!==hrSessie||okH===true)return;
              if(typeof markDirty==='function')markDirty();
              if(typeof showAlert==='function')showAlert('De checklist of notitie van deze fase is nog niet opgeslagen. Open de fase en sla opnieuw op.');
            },function(){if(S===hrSessie&&typeof showAlert==='function')showAlert('De checklist of notitie van deze fase is nog niet opgeslagen. Open de fase en sla opnieuw op.');});
          }
        }
      }
    }
    // Afgeleide weergaven bijwerken, maar niet midden in het typen (focus en caret blijven staan).
    var actief=typeof document!=='undefined'&&document.activeElement;
    if(overgenomen&&!(actief&&/^(INPUT|TEXTAREA|SELECT)$/.test(actief.tagName))&&typeof renderApp==='function'){try{renderApp();}catch(e){}}
  }else if(d&&d.code==='VELD_CONFLICT'&&Array.isArray(d.conflicten)){
    // De afgewezen opslag staat niet op de server: als mislukt markeren, zodat een momentopname met deze opslag als
    // basisbron bij het versturen de basis opnieuw bepaalt (anders gaat een niet-conflicterende wijziging, bijv. EBITDA
    // naast een conflict op omzet, als "ongewijzigd" mee en verdwijnt hij ongemerkt; review N-154 ronde 3).
    if(reg)reg.mislukt=true;
    later.forEach(function(o){o.onbetrouwbaar=true;});
    if(!S._basis)S._basis={};
    var b=S._basis[rij]||(S._basis[rij]={}),verz=payload.data_json||{},uitleg=[];
    if(!S._basisExtra)S._basisExtra={};
    if(S._exTerugval&&S._exTerugval[rij]){S._basisExtra[rij]=S._exTerugval[rij];delete S._exTerugval[rij];}
    d.conflicten.forEach(function(c){
      // N-146: checklist/notitie. Net als bij een veld toont het scherm de actuele versie van de ander; de basis wordt
      // die serverstand. Eigen notitietekst gaat niet verloren: die blijft beschikbaar via "Mijn tekst terugzetten".
      if(c.veld==='__checklist__'||c.veld==='__notitie__'){
        var exK=S._basisExtra[rij]||(S._basisExtra[rij]={cl:payload.basis_checklist||'{}',nt:payload.basis_notitie||''});
        if(c.veld==='__checklist__'){
          exK.cl=String(c.actueel||'{}');zetChecklistVanServer(payload.fase_id,exK.cl);
          uitleg.push('Checklist: intussen door een ander gewijzigd; het scherm toont nu die versie. Zet uw vinkjes zo nodig opnieuw');
        }else{
          exK.nt=String(c.actueel||'');
          var eigenN=notitieOpScherm(payload.fase_id);
          if(eigenN&&eigenN!==exK.nt){if(!S._notitieHerstel)S._notitieHerstel={};S._notitieHerstel[payload.fase_id]=eigenN;}
          S.notities[payload.fase_id]=exK.nt;var nEl2=typeof ge==='function'?ge('notitie_'+payload.fase_id):null;if(nEl2)nEl2.value=exK.nt;
          uitleg.push('Notitie: intussen door een ander gewijzigd; het scherm toont nu die versie. Uw eigen tekst kunt u terugzetten met de knop onder de notitie');
        }
        return;
      }
      var key=payload.fase_id+'_'+c.veld,eigen=verz[c.veld]&&verz[c.veld].value?String(verz[c.veld].value):'';
      var el=basisInvoer(payload.fase_id,c.veld,geheugen),nu=el?veldInvoer(el):String(geheugen[key]||'');
      b[c.veld]=c.actueel||'';
      if(nu===eigen&&String(geheugen[key]||'')===eigen){
        if(c.actueel)geheugen[key]=c.actueel;else delete geheugen[key];
        if(el)el.value=c.actueel||'';
        uitleg.push((c.label||c.veld)+': actueel '+(c.actueel||'leeg')+', uw invoer '+(eigen||'leeg'));
      }else{
        // De gebruiker typte na deze opslag al verder: die nieuwere invoer blijft staan (ook na het hertekenen) en
        // gaat bij de volgende opslag als bewuste wijziging t.o.v. de actuele waarde mee; de melding noemt hem.
        if(el){if(el.value)geheugen[key]=el.value;else delete geheugen[key];}
        uitleg.push((c.label||c.veld)+': actueel '+(c.actueel||'leeg')+', uw invoer '+(eigen||'leeg')+', uw nieuwere invoer '+(nu||'leeg')+' blijft staan en wordt bij de volgende opslag opgeslagen');
      }
    });
    if(typeof showAlert==='function')showAlert((d.error||'Niet opgeslagen: intussen elders gewijzigd.')+(uitleg.length?' ('+uitleg.join('; ')+')':''));
    if(typeof renderApp==='function'){try{renderApp();}catch(e){}}
  }else if(!(d&&d.ok===true)){
    // Mislukt of niet bevestigd: opslagen die hierop voortbouwden mogen niets automatisch overnemen. Een geplande
    // momentopname met deze opslag als basisbron bepaalt bij het versturen de basis opnieuw (metBasis).
    if(reg)reg.mislukt=true;
    later.forEach(function(o){o.onbetrouwbaar=true;});
    if(S._exTerugval&&S._exTerugval[rij]){if(!S._basisExtra)S._basisExtra={};S._basisExtra[rij]=S._exTerugval[rij];delete S._exTerugval[rij];}
  }
}
function getDataForFase(id){
  var f=FASES.find(function(x){return x.id===id;});if(!f)return {};
  var out={};
  var inEntiteitContext=(S.data!==S._groepData);
  f.dataFields.forEach(function(df){
    if(df.header)return;
    // Groepsniveau-velden horen nooit in de entiteit-eigen payload — die worden apart naar de
    // groepsrij opgeslagen (zie saveGroepsniveauVelden), anders staat dezelfde "aantal partners"
    // straks dubbel/anders in elke BV.
    if(df.groepsniveau&&inEntiteitContext)return;
    var key=id+'_'+df.id;
    var v=(df.groepsniveau?S._groepData:S.data)[key];
    // Productpunt 5 (22 okt 2026): een ongewijzigde bruto som (door de server als auto:true geleverd, zie
    // S._groepAuto) gaat in de groepsrij terug mét auto:true. Zonder deze vlag zag consolideerFase elke
    // meegestuurde som als aangeleverd cijfer en verdween het onderscheid bruto/aangeleverd.
    var autoSom=(!inEntiteitContext||df.groepsniveau)&&S._groepAuto&&S._groepAuto[key]!==undefined&&veldWaardeGelijk(key,S._groepAuto[key],v)&&!(S._userEdited&&S._userEdited[key]);
    if(v){var obj={value:v,label:df.label,req:df.req||false};if(autoSom)obj.auto=true;else{var b=veldBron(key);if(b)Object.assign(obj,b);}out[df.id]=obj;}
  });
  // #73: prognoses uit documenten apart opslaan (geen sectorprofielveld), duidelijk gelabeld als niet gerealiseerd.
  if(id==='financieel'&&S.data[PROGNOSE_VELD]&&leesPrognoses(S.data).length)out.prognoseUitDocumenten={value:S.data[PROGNOSE_VELD],label:'Prognoses uit documenten (geen gerealiseerde cijfers)',req:false};
  return out;
}
// Bouwt en verstuurt (los van de huidige entiteit-save) de volledige, actuele groepsrij voor een
// fase — nodig omdat /mna/save de hele data_json vervangt, dus een groepsniveau-veld wijzigen
// terwijl je een entiteit bekijkt mag nooit de rest van de groepsrij overschrijven.
function saveGroepsniveauVelden(faseId){
  var origData=S.data;
  S.data=S._groepData;
  var payload=getDataForFase(faseId);
  S.data=origData;
  var gbTk=gbOpslagStart(S.code,faseId,null);
  // Productpunt 38: als lopend financieel werk aangemeld tot het antwoord (of de fout) verwerkt is.
  var finWerk=typeof finWerkStart==='function'?finWerkStart('save'):null;
  // Geeft (productpunt 19) true terug alleen bij HTTP 2xx + JSON ok:true — zie _verstuurGeplandeSave.
  var http=false;
  var gnPl=metBasis({code:S.code,fase_id:faseId,data_json:payload,checklist_json:getChecklistForFase(faseId),notitie:S.notities[faseId]||''}),gnSessie=S;
  return fetch(WORKER+'/mna/save',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(gnPl)
  }).then(function(r){http=!!(r&&r.ok);return r.json();}).then(function(d){naOpslag(gnPl,d,gnSessie);gbOpslagKlaar(gbTk,d);return http&&!!d&&typeof d==='object'&&d.ok===true&&!d.error;}).catch(function(){gbOpslagKlaar(gbTk,null);}).then(function(ok){naOpslag(gnPl,null,gnSessie);if(finWerk)finWerk.af();return ok===true;},function(){naOpslag(gnPl,null,gnSessie);if(finWerk)finWerk.af();return false;});
}
function getChecklistForFase(id){var out={items:{},redflags:{}};var f=FASES.find(function(x){return x.id===id;});if(!f)return out;f.items.forEach(function(_,i){out.items[i]=!!S.checked[id+'_'+i];});f.redflags.forEach(function(_,i){out.redflags[i]=!!S.checked[id+'_rf_'+i];});return out;}

// Consolidatiekeuze: bij een groepscijfer dat materieel afwijkt van de som van de entiteiten kiest de
// begeleider zelf welke waarde geldt (Marcel, 25 juli 2026: een stray/aangeleverd cijfer mag niet
// stilzwijgend winnen — gouden standaard: bij twijfel een keuze, geen gok).
// - 'som'        : neemt de som van de entiteiten over als groepswaarde (en slaat die op).
// - 'aangeleverd': behoudt het aangeleverde/handmatige cijfer (geen wijziging).
// In beide gevallen verdwijnt de afwijkingsmelding voor dít veld uit het overzicht. Bij 'aangeleverd'
// kan de melding na een latere entiteit-wijziging opnieuw verschijnen (het verschil bestaat dan nog
// steeds) — dat is bewust: een reëel verschil hoort opnieuw te worden bevestigd, niet verborgen.
window.consolKies = function(faseId, veld, keuze, somWaarde){
  var key = faseId+'_'+veld;
  if(keuze==='som'){
    S._groepData[key]=String(somWaarde);
    saveGroepsniveauVelden(faseId);
  }
  // Afwijking voor dit veld uit het lokale consolidatiecheck-overzicht halen zodat de melding meteen bijwerkt.
  var ccKey = faseId+'_consolidatieCheck';
  try{
    var arr = JSON.parse(S._groepData[ccKey]||'[]');
    S._groepData[ccKey]=JSON.stringify(arr.filter(function(a){return a.veld!==veld;}));
  }catch(e){}
  renderApp();
  toast(keuze==='som'?'Som van de entiteiten overgenomen als groepscijfer.':'Aangeleverd cijfer behouden.','ok');
};
// N-149 (GO Marcel 06-11-2026): een analyse of waardering die is gemaakt vóór de laatste wijziging van de financiële
// brongegevens is verouderd. Toont dat met datum; regenereert niets automatisch. Onbekend tijdstip = geen melding.
function verouderdMelding(gemaaktOp,finGewijzigdOp,wat){
  var g=new Date(gemaaktOp).getTime(),f=Number(finGewijzigdOp);
  if(!isFinite(g)||!g||!isFinite(f)||!f||g>=f)return '';
  var d=new Date(f).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric'});
  return '<div class="kvm-verouderd" style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:var(--r);padding:.55rem .8rem;margin-bottom:.75rem;font-size:12px;color:var(--sub)"><strong>Verouderd sinds '+esc(d)+'.</strong> De financiële brongegevens zijn na het maken van '+esc(wat||'deze analyse')+' gewijzigd. Genereer opnieuw als de nieuwe cijfers moeten meetellen.</div>';
}
// N-146: bij elke (her)lading van de trajectgegevens begint de checklist/notitie-basis opnieuw bij de serverstand.
function basisExtraStart(data){if(Array.isArray(data)){S._basisExtra={};S._basisGeladen=true;}}
function loadDataFromDB(dbData){dbData.forEach(function(row){var id=row.fase_id;var dj=typeof row.data_json==='string'?JSON.parse(row.data_json||'{}'):row.data_json||{};var cj=typeof row.checklist_json==='string'?JSON.parse(row.checklist_json||'{}'):row.checklist_json||{};var f=FASES.find(function(x){return x.id===id;});if(!f)return;
  // Groepsstructuur (Fase 2): rijen met entiteit_id gaan naar de per-entiteit-opslag, niet naar S._groepData
  var doel=row.entiteit_id?(S.dataPerEntiteit[row.entiteit_id]=S.dataPerEntiteit[row.entiteit_id]||{}):S._groepData;
  zetBasis(id,row.entiteit_id||null,dj);
  Object.keys(dj).forEach(function(k){var v=dj[k];if(v&&v.value){doel[id+'_'+k]=v.value;
    // Productpunt 5: welke groepswaarden een bruto som zijn (auto:true), zie getDataForFase.
    if(!row.entiteit_id){if(v.auto===true){if(!S._groepAuto)S._groepAuto={};S._groepAuto[id+'_'+k]=String(v.value);}else if(S._groepAuto)delete S._groepAuto[id+'_'+k];}
    // Herkomst herstellen zodat de AI-verificatiestatus ook na herladen nog klopt
    if(v.bron==='ai_document'&&v.bron_doc){if(!S._docSource)S._docSource={};S._docSource[id+'_'+k]=v.bron_doc;
      if(v.bron_soort){if(!S._docSoort)S._docSoort={};S._docSoort[id+'_'+k]=normaliseerDocSoort(v.bron_soort);}
      if(v.bron_jaar){if(!S._docJaar)S._docJaar={};S._docJaar[id+'_'+k]=String(v.bron_jaar);}
      if(v.bron_fragment){if(!S._docFragment)S._docFragment={};S._docFragment[id+'_'+k]=v.bron_fragment;}}
    else if(v.bron==='handmatig'){if(!S._userEdited)S._userEdited={};S._userEdited[id+'_'+k]=true;}
  }});
  if(row.entiteit_id)return; // checklist/notitie/koper_reactie blijven groepsniveau — niet per entiteit
  if(!S._basisExtra)S._basisExtra={};
  S._basisExtra[opslagRij(id,null)]={cl:row.checklist_json==null?'{}':(typeof row.checklist_json==='string'?row.checklist_json:JSON.stringify(row.checklist_json)),nt:String(row.notitie||'')};
  if(cj.items)Object.keys(cj.items).forEach(function(i){S.checked[id+'_'+i]=cj.items[i];});if(cj.redflags)Object.keys(cj.redflags).forEach(function(i){S.checked[id+'_rf_'+i]=cj.redflags[i];});S.notities[id]=row.notitie||'';if(row.koper_reactie){if(!S.koperReacties)S.koperReacties={};S.koperReacties[id]=row.koper_reactie;}});}
// Overzicht "wat heeft AI gedaan" per traject — telt velden per herkomst en documentstatus,
// zodat de adviseur in één oogopslag ziet wat AI wel heeft geverifieerd/ingevuld en wat niet.
function berekenAiVerificatiestatus(){
  var telling={ai_document:0,handmatig:0,auto_consolidatie:0,onbekend:0,totaal:0};
  var perFase={};
  (S._mnaData||[]).forEach(function(row){
    if(row.entiteit_id)return; // rapport gaat over het groepsniveau — de weergave die adviseur/koper/AI gebruiken
    var dj;try{dj=typeof row.data_json==='string'?JSON.parse(row.data_json||'{}'):row.data_json||{};}catch(e){dj={};}
    var f={ai_document:0,handmatig:0,auto_consolidatie:0,onbekend:0};
    Object.keys(dj).forEach(function(k){
      var v=dj[k];if(!v||!v.value)return;
      telling.totaal++;
      var cat=v.auto?'auto_consolidatie':(v.bron==='ai_document'?'ai_document':(v.bron==='handmatig'?'handmatig':'onbekend'));
      telling[cat]++;f[cat]++;
    });
    perFase[row.fase_id]=f;
  });
  var docs=[];Object.keys(DOCS||{}).forEach(function(fid){(DOCS[fid]||[]).forEach(function(d){docs.push(Object.assign({fase_id:fid},d));});});
  var docsGeanalyseerd=docs.filter(function(d){return !d.verworpen&&!d.uploading;});
  var docsVerworpen=docs.filter(function(d){return d.verworpen;});
  return {telling:telling,perFase:perFase,docsGeanalyseerd:docsGeanalyseerd,docsVerworpen:docsVerworpen,entiteitenActief:!!(S._entiteiten&&S._entiteiten.length)};
}
function showSaveIndicator(tekst){var el=ge('save-ind');if(!el)return;el.textContent=tekst||'Opgeslagen ✓';el.classList.add('show');setTimeout(function(){el.classList.remove('show');},2500);}
function showAlert(msg){toast(msg,"warn");}
function toast(msg,type,dur){type=type||'ok';dur=dur||3500;var c=document.getElementById('toast-container');if(!c){c=document.createElement('div');c.id='toast-container';c.className='toast-container';c.setAttribute('role','status');c.setAttribute('aria-live','polite');document.body.appendChild(c);}var t=document.createElement('div');t.className='toast toast-'+type;var ico=type==='ok'?'✓':type==='err'?'✕':type==='warn'?'⚠':'ℹ';t.innerHTML='<span style="font-size:15px;flex-shrink:0;color:'+(type==='ok'?'var(--teal)':type==='err'?'var(--red)':type==='warn'?'var(--gold)':'#2a5ea0')+'">'+ico+'</span><span style="flex:1;line-height:1.5">'+String(msg).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</span><button onclick="this.parentElement.remove()" style="background:none;border:none;cursor:pointer;color:var(--muted);font-size:16px;padding:0;line-height:1;flex-shrink:0">&times;</button>';c.appendChild(t);setTimeout(function(){t.classList.add('hide');setTimeout(function(){if(t.parentElement)t.parentElement.removeChild(t);},220);},dur);return t;}

// Een late timer van een vorige sessie (uitloggen + opnieuw inloggen, ook met dezelfde code) start
// geen saveCurrent() in de nieuwe sessie.
function schedSave(){if(S.traject&&S.traject.status==='vergrendeld')return;markDirty();clearTimeout(S.saveTimer);var sessie=S;S.saveTimer=setTimeout(function(){if(S===sessie)saveCurrent();},1200);}
// ===== KVM-005 (26-11-2026): bedragvelden — getalwaarde los van weergave =====
// Een DD-veld is een bedragveld als het in GROEPSDOC_BEDRAGVELDEN staat, of als het label een euroteken heeft en
// geen procentteken (de bestaande velddefinities, ook die uit de backend-sectorprofielen; geen aparte lijst).
function isGeldVeld(faseId,df){
  if(!df||df.header)return false;
  if(typeof GROEPSDOC_BEDRAGVELDEN!=='undefined'&&Object.prototype.hasOwnProperty.call(GROEPSDOC_BEDRAGVELDEN,faseId+'_'+df.id))return true;
  var l=String(df.label||'');return l.indexOf('€')>=0&&l.indexOf('%')<0;
}
function isGeldVeldKey(key){
  var k=String(key||''),i=k.indexOf('_');if(i<1)return false;
  var faseId=k.slice(0,i),dfId=k.slice(i+1);
  if(typeof GROEPSDOC_BEDRAGVELDEN!=='undefined'&&Object.prototype.hasOwnProperty.call(GROEPSDOC_BEDRAGVELDEN,k))return true;
  var f=(typeof FASES!=='undefined'&&FASES)?FASES.find(function(x){return x.id===faseId;}):null;
  var df=f&&f.dataFields?f.dataFields.find(function(x){return x.id===dfId;}):null;
  return isGeldVeld(faseId,df);
}
// Alleen een tekst die als geheel een bedrag is (cijfers, punt/komma, spaties, €, minteken of haakjes) en waarvan de
// lezing eenduidig is. Een punt met 1-2 of 4+ cijfers erachter (zonder komma) kan een decimaalpunt zijn ("1250.5"):
// dan is de NL-lezing (parseGeld) niet zeker en wordt er niets afgeleid (nooit gokken).
function geldTekstEenduidig(s){
  var t=String(s==null?'':s).trim();
  if(!t||!/\d/.test(t)||t.length>40)return false;
  var kern=t.replace(/€/g,'').replace(/\s+/g,'');
  if(!/^[+\-−–—‑－(]?\d[\d.,]*[\-−–—‑－)]?$/.test(kern))return false;
  if(t.indexOf(',')<0&&(/\.\d{1,2}\D*$/.test(t)||/\.\d{4,}/.test(t)))return false;
  if((t.match(/,/g)||[]).length>1)return false;
  var heel=kern.replace(/^[+\-−–—‑－(]/,'').replace(/[\-−–—‑－)]$/,'').split(',');
  if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(heel[0])||(heel.length>1&&!/^\d+$/.test(heel[1])))return false;
  return true;
}
// Gelijk als bedrag: letterlijk gelijk, of beide eenduidige bedragteksten met dezelfde waarde ("1250000" = "€ 1.250.000").
function geldGelijk(a,b){
  var sa=String(a==null?'':a).trim(),sb=String(b==null?'':b).trim();
  if(sa===sb)return true;
  if(!geldTekstEenduidig(sa)||!geldTekstEenduidig(sb))return false;
  return Math.abs(parseGeld(sa)-parseGeld(sb))<0.005;
}
// Waardevergelijking voor een veld: bedragvelden op getalwaarde, alle andere velden letterlijk (zoals voorheen).
function veldWaardeGelijk(key,a,b){
  var sa=String(a==null?'':a).trim(),sb=String(b==null?'':b).trim();
  return sa===sb||(isGeldVeldKey(key)&&geldGelijk(sa,sb));
}
// Weergave: na het verlaten van een bedragveld de NL-notatie tonen; de getypte tekst blijft de opgeslagen waarde.
// veldInvoer(el) geeft altijd die getypte tekst terug zolang het veld de weergave toont. Elke andere waarde in het
// veld (getypt of door code gezet) wint automatisch, omdat die niet meer gelijk is aan de weergave.
function veldInvoer(el){
  if(!el||typeof el.value!=='string')return el?el.value:'';
  var d=el.dataset;
  if(d&&d.geldWeergave!==undefined&&el.value===d.geldWeergave)return d.geldRuw||'';
  return el.value;
}
function geldVeldBlur(el){
  if(!el||!el.dataset)return;
  var ruw=veldInvoer(el);
  delete el.dataset.geldWeergave;delete el.dataset.geldRuw;
  if(!geldTekstEenduidig(ruw))return;
  var v=parseGeld(ruw);if(!v||!isFinite(v))return; // 0 toont fmtGeld als "—": dan de invoer laten staan
  var weergave=fmtGeld(v);
  if(Math.abs(parseGeld(weergave)-v)>0.005)return; // terugleesproef faalt: niets veranderen
  if(weergave===ruw)return;
  el.dataset.geldRuw=ruw;el.dataset.geldWeergave=weergave;el.value=weergave;
}
function geldVeldFocus(el){
  if(!el||!el.dataset)return;
  if(el.dataset.geldWeergave!==undefined&&el.value===el.dataset.geldWeergave)el.value=el.dataset.geldRuw||'';
  delete el.dataset.geldWeergave;delete el.dataset.geldRuw;
}
// ===== /KVM-005 bedragvelden =====
function userEdit(el){
  // Markeer veld als handmatig bewerkt door gebruiker
  var f=FASES[S.fase];
  var faseId=f&&f.id;
  if(el&&el.id&&faseId){
    var dfId=el.id.replace('df_','');
    S._userEdited[faseId+'_'+dfId]=true;
    // Wis docSource want gebruiker overschrijft nu zelf
    if(S._docSource)delete S._docSource[faseId+'_'+dfId];
    // Productpunt 19 (12 okt 2026): de invoer direct in het bestaande datamodel van deze sessie/fase/
    // entiteit zetten (S.data, of S._groepData voor een groepsniveau-veld — zelfde keuze als saveCurrent
    // en de render in mna/06). Tot nu toe stond de waarde tot de debounce (1200ms) alleen in de DOM; een
    // renderApp daartussen (bv. een ander paneel dat klaar was met laden) tekende het veld leeg uit S.data,
    // waarna saveCurrent een lege waarde verstuurde en de server die als geslaagd bevestigde.
    // Dezelfde poorten als saveCurrent: geen koper, geen begeleider in Financieel, niet vergrendeld.
    var df=f.dataFields&&f.dataFields.find(function(x){return x.id===dfId;});
    if(df&&!df.header&&typeof el.value==='string'&&S.screen==='main'&&!isKoper()&&!(S.traject&&S.traject.status==='vergrendeld')){
      if(df.groepsniveau)S._groepData[faseId+'_'+dfId]=veldInvoer(el);
      else S.data[faseId+'_'+dfId]=veldInvoer(el);
    }
  }
  schedSave();checkOmzetSom();
}
// Productpunt 19 (15 okt 2026): zelfde renderverlies als userEdit hierboven, voor de fasenotitie
// (notitie_<fase> in mna/06). Tot nu toe las saveCurrent S.notities pas na de debounce uit de DOM; een
// renderApp daartussen tekende de textarea opnieuw uit de oude S.notities en de oude notitie werd
// verstuurd. Nu direct in S.notities van deze sessie/fase, met dezelfde poorten als userEdit/saveCurrent.
// N-146: keuze na een notitieconflict. Terugzetten vervangt bewust de versie van de ander (normale opslag met de
// actuele serverstand als basis); houden laat de versie van de ander staan.
function notitieHerstel(faseId,terugzetten){
  var t=S._notitieHerstel&&S._notitieHerstel[faseId];if(S._notitieHerstel)delete S._notitieHerstel[faseId];
  if(terugzetten&&t){S.notities[faseId]=t;var el=ge('notitie_'+faseId);if(el)el.value=t;schedSave();}
  if(typeof renderApp==='function')renderApp();
}
function notitieEdit(el){
  var f=FASES[S.fase];
  if(f&&el&&el.id==='notitie_'+f.id&&typeof el.value==='string'&&S.screen==='main'&&!isKoper()&&!(S.traject&&S.traject.status==='vergrendeld')){
    S.notities[f.id]=el.value;
  }
  schedSave();
}

// Dirty tracking — weet of er onopgeslagen wijzigingen zijn
var _lastSavedHash = '';
function _dataHash(){
  // Snelle hash van alle gevulde velden om dirty state te detecteren
  if(!S.code)return'';
  var parts=[];
  FASES.forEach(function(f){
    f.dataFields.forEach(function(df){
      if(!df.header){var v=S.data[f.id+'_'+df.id];if(v)parts.push(f.id+'_'+df.id+'='+v);}
    });
  });
  return parts.join('|');
}
// S._dirtyRev telt elke wijziging; een opslagbevestiging maakt S alleen schoon als er sinds het
// versturen niets meer is gewijzigd (ook niet iets dat de hash niet raakt, zoals een notitie).
function markDirty(){S._dirty=true;S._dirtyRev=(S._dirtyRev||0)+1;}
function isDirty(){return !!S._dirty;}

// Productpunt 19 (12 okt 2026): saveAll zette S._dirty=false en _lastSavedHash al direct na het
// VERSTUREN, en de 30s-autosave toonde meteen "Auto-opgeslagen ✓" — ook als het verzoek daarna faalde.
// Nu pas schoon/groen als ALLE fasen HTTP 2xx + leesbare JSON met ok:true terugmelden, in dezelfde
// sessie (S-object, code en rol), en alleen als er intussen niets nieuws is ingevoerd. Bij een fout
// (netwerk, HTTP, JSON, leeg/onbekend antwoord, één fase van meerdere) blijft alles dirty, met één
// eerlijke melding. Een beacon in de wachtrij is geen serverbevestiging: dirty blijft staan, geen melding,
// en per wijzigingsstand hooguit één beaconronde (pagehide én beforeunload).
function saveAll(opts){
  if(!S.code||S.traject&&S.traject.status==='vergrendeld')return;
  var useBeacon=opts&&opts.beacon&&navigator.sendBeacon; // voor pagehide/beforeunload
  var fasesMetData=FASES.filter(function(f){
    // Fase Financieel is voor de begeleider read-only (12 sep 2026) — dit is een los pad naar
    // /mna/save, buiten saveCurrent() om (30s-autosave, beforeunload, na upload, fase-navigatie),
    // dat anders bij elke aanroep een altijd-geweigerd verzoek voor deze fase zou blijven versturen
    // (onafhankelijke review 12 sep 2026, gevonden nadat saveCurrent() zelf al was gefixt).
    // B-FIN (18-12-2026): de adviseur mag fase Financieel opslaan.
    return f.dataFields.some(function(df){return !df.header&&(S.data[f.id+'_'+df.id]||'').trim();});
  });
  if(!fasesMetData.length)return;
  // Wat er nu verstuurd wordt; alleen dit mag later als opgeslagen gelden.
  var sessie=S,code=S.code,rol=S.rol,rev=S._dirtyRev||0,hash=_dataHash();
  var open=fasesMetData.length,mislukt=false;
  if(useBeacon){
    if(sessie._beaconRev===rev)return;
    sessie._beaconRev=rev;
  }else sessie._saveAllBezig=(sessie._saveAllBezig||0)+1;
  fasesMetData.forEach(function(f){
    var payload=metBasis({code:S.code,fase_id:f.id,data_json:getDataForFase(f.id),checklist_json:getChecklistForFase(f.id),notitie:S.notities[f.id]||'',entiteit_id:S._actieveEntiteit||undefined},!!useBeacon);
    var body=JSON.stringify(payload);
    if(useBeacon){
      // sendBeacon: alleen in de wachtrij van de browser gezet (ook als tabblad sluit) — géén
      // serverbevestiging. false of een exceptie verandert niets aan dirty/hash en geeft geen melding.
      try{navigator.sendBeacon(WORKER+'/mna/save',new Blob([body],{type:'application/json'}));}catch(e){}
    } else {
      var gbTk=gbOpslagStart(payload.code,f.id,payload.entiteit_id);
      var http=false,klaar=false;
      var faseKlaar=function(ok,d){
        if(klaar)return;
        klaar=true;open--;
        var eigen=S===sessie&&S.code===code&&S.rol===rol;
        if(!ok&&!mislukt){
          mislukt=true;
          if(eigen){
            S._dirty=true;
            // N-154: bij VELD_CONFLICT toont naOpslag al de foutmelding van de server met de actuele waarde.
            if(!(d&&d.code==='VELD_CONFLICT'))showAlert(d&&d.error==='vergrendeld'?'Dit traject is vergrendeld. Uw wijzigingen zijn niet opgeslagen.'
              :'Opslaan mislukt'+(d&&typeof d.error==='string'?': '+d.error:' (geen verbinding, foutmelding of onleesbaar antwoord van de server)')+'. Uw wijzigingen staan nog in dit scherm maar zijn niet opgeslagen; probeer het opnieuw.');
          }
        }
        if(open)return;
        sessie._saveAllBezig=Math.max(0,(sessie._saveAllBezig||0)-1);
        if(mislukt||!eigen||(S._dirtyRev||0)!==rev||_dataHash()!==hash)return;
        S._dirty=false;
        _lastSavedHash=hash;
        showSaveIndicator(opts&&opts.melding);
      };
      fetch(WORKER+'/mna/save',{method:'POST',headers:{'Content-Type':'application/json'},body:body
      }).then(function(r){http=!!(r&&r.ok);return r.json();}).then(null,function(){return null;}).then(function(d){
        naOpslag(payload,d,sessie);
        faseKlaar(http&&!!d&&typeof d==='object'&&d.ok===true&&!d.error,d);
        gbOpslagKlaar(gbTk,d);
      }).catch(function(){gbOpslagKlaar(gbTk,null);}).then(function(){naOpslag(payload,null,sessie);faseKlaar(false,null);});
    }
  });
}

// Auto-save elke 30 seconden als er dirty wijzigingen zijn. "Auto-opgeslagen ✓" pas na de bevestiging
// (zie saveAll); zolang een vorige ronde nog loopt geen tweede.
setInterval(function(){
  if(S.screen==='main'&&S.code&&isDirty()&&!S._saveAllBezig){
    saveAll({melding:'Auto-opgeslagen ✓'});
  }
},30000);

// Bij tab wisselen (visibilitychange): direct opslaan
document.addEventListener('visibilitychange',function(){
  if(document.hidden&&S.screen==='main'&&S.code&&isDirty()){
    saveAll();
  }
});

// Bij tabblad sluiten of pagina verlaten: sendBeacon (gegarandeerd)
window.addEventListener('pagehide',function(){
  if(S.screen==='main'&&S.code&&isDirty()){
    saveAll({beacon:true});
  }
});

// Fallback voor browsers zonder pagehide
window.addEventListener('beforeunload',function(){
  if(S.screen==='main'&&S.code&&isDirty()){
    saveAll({beacon:true});
  }
});

// -- BANKMUTATIES STATE (sessie 4, hoort bij fase "financieel") --
var BANKMUTATIES = null; // null = nog niet geladen; anders array van imports
var BANKMUTATIES_REGELS = {}; // { importId: [regels] }, on-demand geladen bij uitklappen
var BANKMUTATIES_CLASSIFICATIE_BEZIG = false;
var DD_CLASSIFICATIE_LABELS = { omzet: 'Omzet', leverancier: 'Leverancier', personeel: 'Personeel', belasting: 'Belasting', lening_financiering: 'Lening/financiering', prive_gelieerd: 'Privé/gelieerd', overig_zakelijk: 'Overig zakelijk', onbekend: 'Onbekend' };

// N-54, gap #3: classificeert transacties in batches van max. 300 per aanroep (zie backend-comment) —
// bij meer dan 300 nog-niet-geclassificeerde regels toont dit een melding en moet nogmaals geklikt
// worden; idempotent (herhaalde klik kost niets extra voor al geclassificeerde regels).
function classificeerBankmutaties() {
  if (!S.code || !isTussen() || BANKMUTATIES_CLASSIFICATIE_BEZIG) return;
  BANKMUTATIES_CLASSIFICATIE_BEZIG = true;
  renderApp();
  fetchMetTimeout(WORKER + '/mna/bankmutaties/classificeer', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code },
    body: JSON.stringify({ traject_id: S.code })
  }, 60000).then(function(r){ return r.json(); })
    .then(function(d){
      BANKMUTATIES_CLASSIFICATIE_BEZIG = false;
      if (d && d.ok) {
        var msg = d.melding || (d.aantal_geclassificeerd + ' transactie(s) geclassificeerd.' + (d.aantal_resterend ? ' Nog ' + d.aantal_resterend + ' te gaan — klik nogmaals.' : ''));
        toast(msg, 'ok');
        Object.keys(BANKMUTATIES_REGELS).forEach(function(importId){ laadBankmutatiesRegels(importId); });
      } else { toast((d && d.error) || 'Classificeren mislukt.', 'err'); }
      renderApp();
    }).catch(function(){ BANKMUTATIES_CLASSIFICATIE_BEZIG = false; toast('Verbindingsfout.', 'err'); renderApp(); });
}

function laadBankmutaties() {
  if (!S.code) return;
  fetch(WORKER + '/mna/bankmutaties/lijst/' + encodeURIComponent(S.code))
    .then(function(r){ return r.json(); })
    .then(function(d){ BANKMUTATIES = (d && d.imports) || []; BANKMUTATIES_KANDIDATEN = (d && d.kandidaten) || []; renderApp(); })
    .catch(function(){ BANKMUTATIES = []; BANKMUTATIES_KANDIDATEN = []; renderApp(); });
}
// UAT DOC-A24/A26 (2 nov 2026): bankafschriften die via de centrale upload in het dossier staan, met één klik
// inlezen; valt een deel samen met al ingelezen transacties, dan kiest de verkoper om alleen de nieuwe in te lezen.
var BANKMUTATIES_KANDIDATEN = [];
var BANKMUTATIES_INLEZEN_BEZIG = false;
function bankDubbelVraag(d) {
  if (!d || d.code !== 'DUBBELE_IMPORT') return false;
  if (!d.nieuw) { toast(d.error || 'Alle transacties zijn al ingelezen.', 'err'); return false; }
  return confirm(d.error + '\n\nAlleen de ' + d.nieuw + ' nieuwe transactie(s) inlezen? De ' + d.dubbel + ' dubbele worden overgeslagen.');
}
function inlezenBankUitDocument(docId, alleenNieuw) {
  if (BANKMUTATIES_INLEZEN_BEZIG) return;
  BANKMUTATIES_INLEZEN_BEZIG = true; renderApp();
  fetchMetTimeout(WORKER + '/mna/bankmutaties/uit-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: S.code, doc_id: docId, alleen_nieuw: alleenNieuw || undefined }) }, 60000)
    .then(function(r){ return r.json().then(function(d){ return { s: r.status, d: d }; }, function(){ return { s: r.status, d: null }; }); }, function(){ return { s: 0, d: null }; })
    .then(function(x){
      BANKMUTATIES_INLEZEN_BEZIG = false;
      if (x.s === 409 && bankDubbelVraag(x.d)) { inlezenBankUitDocument(docId, true); return; }
      if (x.s !== 200 || !x.d || !x.d.ok) { if (!(x.d && x.d.code === 'DUBBELE_IMPORT')) toast(x.s === 0 ? 'Verbindingsfout; er is niets ingelezen.' : ((x.d && x.d.error) || ('Inlezen mislukt (HTTP ' + x.s + ').')), 'err'); renderApp(); return; }
      toast(x.d.aantal_regels + ' transactie(s) ingelezen.' + (x.d.status_reden ? ' ' + x.d.status_reden : ''), 'ok');
      laadBankmutaties();
    });
}

// -- CASHFLOW-OVERZICHT (V1b Groep A, 22 sep 2026) — zichtbaar voor verkoper/begeleider/koper
// (indien financieel vrijgegeven), zelfde brede zichtbaarheid als BANKMUTATIES hierboven, want dit
// is deterministische financiële informatie, geen AI-oordeel (in tegenstelling tot de red-flag-
// analyse hieronder, die bewust begeleider-only blijft). --
var BANKMUTATIES_CASHFLOW = null; // null = nog niet geladen; object = wel
var BANKMUTATIES_CASHFLOW_PERIODE = 12; // 3, 6 of 12

function laadBankmutatiesCashflow(periode) {
  if (!S.code) return;
  // fetchMetTimeout (60s): zelfde patroon als elders in deze sectie — voorkomt dat een stallende
  // verbinding de grafiek voor altijd op "laden" laat staan.
  fetchMetTimeout(WORKER + '/mna/bankmutaties/cashflow/' + encodeURIComponent(S.code) + '?periode=' + periode, {}, 60000)
    .then(function(r){ return r.json(); })
    .then(function(d){ BANKMUTATIES_CASHFLOW = (d && d.ok) ? d : { maanden: [] }; renderApp(); })
    .catch(function(){ BANKMUTATIES_CASHFLOW = { maanden: [] }; renderApp(); });
}

function wisselCashflowPeriode(periode) {
  periode = Number(periode);
  if (![3,6,12].includes(periode) || periode === BANKMUTATIES_CASHFLOW_PERIODE) return;
  BANKMUTATIES_CASHFLOW_PERIODE = periode;
  BANKMUTATIES_CASHFLOW = null;
  renderApp();
  laadBankmutatiesCashflow(periode);
}

function renderCashflowSectie() {
  // Lazy load: alleen ophalen als er al minstens 1 import is — zelf-triggerend, dus geen wijziging
  // nodig aan de bestaande aanroeppunten van laadBankmutaties()/laadRedFlagAnalyse() elders.
  if (BANKMUTATIES_CASHFLOW === null && BANKMUTATIES && BANKMUTATIES.length > 0) {
    laadBankmutatiesCashflow(BANKMUTATIES_CASHFLOW_PERIODE);
    return '<div style="font-size:12px;color:var(--muted);font-style:italic;margin-top:.5rem">Cashflow-overzicht laden...</div>';
  }
  if (!BANKMUTATIES || !BANKMUTATIES.length) return '';
  if (!BANKMUTATIES_CASHFLOW) return '<div style="font-size:12px;color:var(--muted);font-style:italic;margin-top:.5rem">Cashflow-overzicht laden...</div>';

  var periodeToggle = '<div style="display:flex;gap:6px;margin:.6rem 0 .5rem">' + [3,6,12].map(function(p){
    var actief = p === BANKMUTATIES_CASHFLOW_PERIODE;
    return '<label style="display:flex;align-items:center;gap:4px;font-size:11px;color:'+(actief?'var(--sub)':'var(--muted)')+';cursor:pointer;padding:3px 8px;border-radius:var(--r);border:1px solid '+(actief?'var(--teal)':'var(--border2)')+(actief?';background:var(--teal-bg)':'')+'">'
      + '<input type="radio" name="cashflow-periode" style="margin:0" '+(actief?'checked':'')+' onchange="wisselCashflowPeriode('+p+')"> '+p+' mnd</label>';
  }).join('') + '</div>';

  if (BANKMUTATIES_CASHFLOW.anker_datum === null) {
    return '<div style="margin-top:.5rem"><div style="font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:.2rem">Cashflow-overzicht</div>'
      + periodeToggle
      + '<div style="font-size:11px;color:var(--muted);font-style:italic">'+esc(BANKMUTATIES_CASHFLOW.melding||'Geen data beschikbaar voor deze periode.')+'</div></div>';
  }

  var maanden = BANKMUTATIES_CASHFLOW.maanden || [];
  var items = maanden.map(function(m){
    return { waarde: m.netto, label: m.maand.slice(5,7)+'/'+m.maand.slice(2,4), kleur: m.netto >= 0 ? 'var(--teal)' : 'var(--red)' };
  });
  var grafiekHtml = (typeof dvSvgBarChart === 'function' && items.length)
    ? dvSvgBarChart(items, 'Netto cashflow per maand (laatste ' + BANKMUTATIES_CASHFLOW_PERIODE + ' maanden)')
    : '';

  var totInstroom = maanden.reduce(function(a,m){return a+(m.instroom||0);},0);
  var totUitstroom = maanden.reduce(function(a,m){return a+(m.uitstroom||0);},0);

  return '<div style="margin-top:.5rem">'
    + '<div style="font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:.2rem">Cashflow-overzicht</div>'
    + periodeToggle
    + '<div style="background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.75rem;margin-bottom:.4rem">' + grafiekHtml + '</div>'
    + '<div style="font-size:11px;color:var(--mid)">Instroom &euro; '+totInstroom.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})+' &middot; Uitstroom &euro; '+Math.abs(totUitstroom).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})+' &middot; Netto &euro; '+(totInstroom+totUitstroom).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2})+'</div>'
    + '<div style="font-size:10px;color:var(--muted);margin-top:2px">Periode: '+esc(BANKMUTATIES_CASHFLOW.periode_start||'')+' t/m '+esc(BANKMUTATIES_CASHFLOW.periode_eind||'')+' &middot; '+(BANKMUTATIES_CASHFLOW.aantal_regels_in_periode||0)+' transactie(s) in periode'
    + (BANKMUTATIES_CASHFLOW.aantal_regels_buiten_periode ? ', '+BANKMUTATIES_CASHFLOW.aantal_regels_buiten_periode+' buiten periode' : '')
    + (BANKMUTATIES_CASHFLOW.aantal_regels_onherkenbare_datum ? ', '+BANKMUTATIES_CASHFLOW.aantal_regels_onherkenbare_datum+' met onherkenbare datum (niet meegeteld)' : '')
    + '</div>'
    + renderVolledigheidscontroleNotitie(BANKMUTATIES_CASHFLOW.volledigheid)
    + '</div>';
}

// N-54, gap #2: feitelijke melding (nooit een hard oordeel — de begeleider/verkoper kan een lege
// maand alsnog bevestigen als terecht) dat een of meer maanden binnen de 12-maandenperiode geen
// enkele geregistreerde mutatie hebben — een sterke indicatie dat een bankafschrift ontbreekt.
function renderVolledigheidscontroleNotitie(v) {
  if (!v || v.oordeel === 'compleet') return '';
  return '<div style="font-size:10.5px;color:var(--gold-dark);margin-top:4px;padding:4px 8px;background:var(--gold-bg,rgba(201,168,76,.08));border-radius:4px">'
    + '&#9888;&#65039; ' + v.aantal_lege_maanden + ' van de 12 maanden heeft/hebben geen enkele geregistreerde mutatie ('
    + v.lege_maanden.map(function(m){ return m.slice(5,7)+'/'+m.slice(2,4); }).join(', ')
    + ') — controleer of hiervoor een bankafschrift ontbreekt.</div>';
}

// -- RED-FLAG-ANALYSE (sessie 5, alleen begeleider — zelfde zichtbaarheid als Koper-fit strategie) --
var BANKMUTATIES_ANALYSE = null; // null = nog niet geladen; false = geladen maar nog geen analyse; object = wel
var BANKMUTATIES_ANALYSE_BEZIG = false;
var DD_BEVINDINGEN = null; // N-54: persistente bevindingen (dd_bevinding), null = nog niet geladen

function laadRedFlagAnalyse() {
  if (!S.code || !isTussen()) return;
  fetch(WORKER + '/mna/bankmutaties/analyse/' + encodeURIComponent(S.code), { headers: { 'x-tussen-key': S.code } })
    .then(function(r){ return r.json(); })
    .then(function(d){ BANKMUTATIES_ANALYSE = (d && d.analyse) || false; renderApp(); })
    .catch(function(){ BANKMUTATIES_ANALYSE = false; renderApp(); });
  laadDdBevindingen();
}

// N-54: bewust apart van laadRedFlagAnalyse() (die het meest recente AI-rapport ophaalt) — dit haalt
// de PERSISTENTE, per-bevinding lifecycle op (dd_bevinding), die blijft bestaan over meerdere
// her-analyses heen en waar de begeleider zelf een status aan geeft.
function laadDdBevindingen() {
  if (!S.code || !isTussen()) return;
  fetch(WORKER + '/mna/dd-bevinding/lijst/' + encodeURIComponent(S.code), { headers: { 'x-tussen-key': S.code } })
    .then(function(r){ return r.json(); })
    .then(function(d){ DD_BEVINDINGEN = (d && d.ok && d.bevindingen) || []; renderApp(); })
    .catch(function(){ DD_BEVINDINGEN = []; renderApp(); });
}

var DD_BEVINDING_STATUS_LABELS = { open: 'Open', vraag_uitstaand: 'Vraag uitstaand', beantwoord: 'Beantwoord', gesloten: 'Gesloten', vervallen: 'Vervallen' };

function wijzigDdBevindingStatus(id, status) {
  if (!S.code || !isTussen()) return;
  fetchMetTimeout(WORKER + '/mna/dd-bevinding/' + encodeURIComponent(id) + '/status', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code },
    body: JSON.stringify({ status: status })
  }, 30000).then(function(r){ return r.json(); })
    .then(function(d){
      if (d && d.ok) { toast('Status bijgewerkt.', 'ok'); laadDdBevindingen(); }
      else { toast((d && d.error) || 'Bijwerken mislukt.', 'err'); laadDdBevindingen(); }
    }).catch(function(){ toast('Verbindingsfout.', 'err'); laadDdBevindingen(); });
}

// N-54, gap #9: zet een bevinding om in een gewone Q&A-vraag (bestaand mna_qa-mechanisme, geen nieuw
// systeem — zie MASTER-reuse-besluit). Na aanmaken staat de vraag gewoon tussen de andere Q&A-items
// van deze fase; dit knopje bespaart alleen het handmatig overtypen van de bevinding.
function maakDdBevindingVraag(id) {
  if (!S.code || !isTussen()) return;
  fetchMetTimeout(WORKER + '/mna/dd-bevinding/' + encodeURIComponent(id) + '/naar-vraag', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code }
  }, 30000).then(function(r){ return r.json(); })
    .then(function(d){
      if (d && d.ok) { toast('Vraag #' + d.vraag_nr + ' aangemaakt. Zichtbaar bij Q&A hieronder.', 'ok'); laadDdBevindingen(); }
      else { toast((d && d.error) || 'Aanmaken mislukt.', 'err'); }
    }).catch(function(){ toast('Verbindingsfout.', 'err'); });
}

function genereerRedFlagAnalyse() {
  if (!isTussen() || BANKMUTATIES_ANALYSE_BEZIG) return;
  BANKMUTATIES_ANALYSE_BEZIG = true;
  renderApp();
  // fetchMetTimeout (60s): zelfde bugklasse als de fix van 15 sep 2026 — een kale fetch() op een
  // AI-generatie-aanroep kon bij een stallende verbinding voor altijd op "Analyse wordt
  // gegenereerd..." blijven staan (foutpropagatie-check, zie de document-upload-fix van 21 sep 2026).
  fetchMetTimeout(WORKER + '/mna/bankmutaties/analyse/genereren', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-tussen-key': S.code },
    body: JSON.stringify({ traject_id: S.code })
  }, 60000).then(function(r){ return r.json(); })
    .then(function(d){
      BANKMUTATIES_ANALYSE_BEZIG = false;
      if (d && d.ok) { BANKMUTATIES_ANALYSE = { resultaat: d.resultaat, aantal_regels_geanalyseerd: d.aantal_regels_geanalyseerd, gegenereerd_op: Date.now() }; laadDdBevindingen(); }
      else { toast((d && d.error) || 'Analyse mislukt.', 'err'); }
      renderApp();
    }).catch(function(){ BANKMUTATIES_ANALYSE_BEZIG = false; toast('Verbindingsfout.', 'err'); renderApp(); });
}

var RED_FLAG_CATEGORIE_LABELS = {
  omzet_verificatie: 'Omzet-verificatie',
  verborgen_verplichtingen: 'Verborgen verplichtingen',
  cashflow_kwaliteit: 'Cashflow-kwaliteit',
  klant_leverancier_concentratie: 'Klant-/leverancierconcentratie',
  prive_zakelijk_vermenging: 'Privé/zakelijk vermenging',
  fraude_integriteit_wwft: 'Fraude/integriteit (Wwft)',
};

function renderRedFlagAnalyseSectie() {
  if (!isTussen()) return '';
  // Bevinding 12 sep 2026 ("waarom komen redflags niet duidelijk uit de analyse, en hoe beïnvloeden
  // ze de prijs?"): de kop was even onopvallend als elk ander sectiekopje, en nergens stond expliciet
  // dát een redflag bewust GEEN automatische invloed heeft op de waardering/prijs (dat is en blijft
  // zo, GOUDEN STANDAARD werkregel 8 — hier alleen expliciet gemaakt wat al zo werkte).
  // N-74 (26 sep 2026, Marcel productbesluit "Bankanalyse ook pre-LOI"): dezelfde engine/UI, alleen
  // het label en de duiding verschillen op basis van het bestaande loiGetekend-onderscheid (geen
  // nieuw fase-/toegangsmodel nodig — bank-DD-upload/analyse had al GEEN eigen fase-gate, zie
  // MASTER N-74: alleen de framing ontbrak om dit als bewust vroege, lichtere analyse te
  // positioneren t.o.v. de volledige Bank-DD later in het traject).
  var quickScanFase = typeof isLoiGetekend === 'function' && !isLoiGetekend();
  var html = '<div style="margin-top:1rem;padding-top:1rem;border-top:2px solid var(--gold)">'
    + '<div style="font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gold-dark);margin-bottom:.3rem">&#9888;&#65039; '+(quickScanFase?'Financiële Quick Scan':'Volledige Bank-DD')+' <span style="font-weight:400;text-transform:none;letter-spacing:normal;color:var(--muted)">(alleen zichtbaar voor u)</span></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-bottom:.6rem;line-height:1.5">'+(quickScanFase
        ? 'Een vroege financiële analyse ter ondersteuning van waardering, bieding en LOI-voorwaarden — dit is <strong>geen volledige due diligence</strong>. '
        : '')+'Kwalitatieve signalen uit de bankmutaties — bedoeld om zelf te beoordelen en desgewenst mee te nemen in het gesprek met de verkoper. Deze signalen passen <strong>nooit automatisch</strong> de waardering, multiple of prijs aan.</div>';

  if (BANKMUTATIES_ANALYSE_BEZIG) {
    html += '<div style="font-size:12px;color:var(--muted);display:flex;align-items:center;gap:8px"><div class="spin" style="border-color:var(--border2);border-top-color:var(--teal);width:13px;height:13px;flex-shrink:0"></div>Analyse wordt gegenereerd (kan een minuut duren)...</div></div>';
    return html;
  }

  html += '<button class="btn-sm" style="background:#6b7c93;color:#fff;border:none;border-radius:var(--r);padding:6px 14px;font-size:12px;font-weight:600;cursor:pointer;margin-bottom:.75rem" onclick="genereerRedFlagAnalyse()">&#9881; '+((BANKMUTATIES_ANALYSE&&BANKMUTATIES_ANALYSE.resultaat)?'Opnieuw genereren':'Genereer analyse')+'</button>';

  if (!BANKMUTATIES_ANALYSE || !BANKMUTATIES_ANALYSE.resultaat) {
    html += '</div>';
    return html;
  }

  var res = BANKMUTATIES_ANALYSE.resultaat;
  var ernstKleur = { laag: 'var(--muted)', midden: 'var(--gold)', hoog: 'var(--red)', onbekend: 'var(--muted)' };
  html += '<div style="font-size:10px;color:var(--muted);margin-bottom:.6rem">Laatste analyse op basis van '+(BANKMUTATIES_ANALYSE.aantal_regels_geanalyseerd||0)+' transactieregel(s) · '+(BANKMUTATIES_ANALYSE.gegenereerd_op?new Date(BANKMUTATIES_ANALYSE.gegenereerd_op).toLocaleString('nl-NL',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'')+'</div>';
  if (res.samenvatting) html += '<div style="font-size:12px;color:var(--sub);line-height:1.6;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:.6rem .8rem;margin-bottom:.75rem">'+esc(res.samenvatting)+'</div>';

  // N-54: de bevindingen zelf tonen we vanuit DD_BEVINDINGEN (persistent, met lifecycle-status) i.p.v.
  // vanuit het vluchtige AI-rapport van dit ene analyseresultaat — zo blijft een bevinding zichtbaar
  // en behoudt hij zijn status ook na een her-analyse (zie persisteerBevindingen(), backend-repo).
  if (DD_BEVINDINGEN === null) {
    html += '<div style="font-size:11px;color:var(--muted);font-style:italic">Bevindingen laden...</div></div>';
    return html;
  }
  var perCategorie = {};
  DD_BEVINDINGEN.forEach(function(b){ (perCategorie[b.categorie] = perCategorie[b.categorie] || []).push(b); });

  Object.keys(RED_FLAG_CATEGORIE_LABELS).forEach(function(cat){
    var bevindingen = perCategorie[cat] || [];
    html += '<div style="margin-bottom:.6rem">'
      + '<div style="font-size:11.5px;font-weight:600;color:var(--head);margin-bottom:.3rem">'+esc(RED_FLAG_CATEGORIE_LABELS[cat])+'</div>';
    if (!bevindingen.length) {
      html += '<div style="font-size:11px;color:var(--muted);font-style:italic;padding-left:.5rem">Geen bijzonderheden gevonden.</div>';
    } else {
      bevindingen.forEach(function(b){
        var kleur = ernstKleur[b.materialiteit] || 'var(--muted)';
        var vervallenStijl = (b.status === 'vervallen') ? 'opacity:.55' : '';
        html += '<div style="padding:5px 8px;background:var(--card);border-left:3px solid '+kleur+';border-radius:0 var(--r) var(--r) 0;margin-bottom:4px;'+vervallenStijl+'">'
          + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
          + '<span style="font-size:11.5px;font-weight:600;color:var(--sub);flex:1 1 auto">'+esc(b.titel||'')+'</span>'
          + '<span style="font-size:9px;font-weight:700;text-transform:uppercase;color:'+kleur+'">'+esc(b.materialiteit||'')+'</span>'
          + '<select onchange="wijzigDdBevindingStatus(\''+esc(b.id)+'\',this.value)" style="font-size:10px;padding:2px 4px;border:1px solid var(--border);border-radius:4px;background:var(--bg);color:var(--sub)">'
          + Object.keys(DD_BEVINDING_STATUS_LABELS).map(function(s){ return '<option value="'+s+'"'+(b.status===s?' selected':'')+'>'+DD_BEVINDING_STATUS_LABELS[s]+'</option>'; }).join('')
          + '</select>'
          + '</div>'
          + (b.omschrijving?'<div style="font-size:11px;color:var(--mid);margin-top:2px">'+esc(b.omschrijving)+'</div>':'')
          + (b.qa_id
              ? '<div style="font-size:10px;color:var(--muted);margin-top:3px">&#10003; Vraag hiervan gemaakt (zie Q&amp;A hieronder)</div>'
              : '<div style="margin-top:3px"><button class="btn-sm" style="background:none;border:1px solid var(--border);color:var(--sub);border-radius:4px;padding:2px 8px;font-size:10px;cursor:pointer" onclick="maakDdBevindingVraag(\''+esc(b.id)+'\')">Maak hier een vraag van</button></div>')
          + '</div>';
      });
    }
    html += '</div>';
  });

  html += '</div>';
  return html;
}

function laadBankmutatiesRegels(importId) {
  fetch(WORKER + '/mna/bankmutaties/regels/' + encodeURIComponent(importId) + '?code=' + encodeURIComponent(S.code))
    .then(function(r){ return r.json(); })
    .then(function(d){ BANKMUTATIES_REGELS[importId] = (d && d.regels) || []; renderApp(); })
    .catch(function(){ BANKMUTATIES_REGELS[importId] = []; renderApp(); });
}

function uploadBankmutatiesBestand(input, alleenNieuw, bestand) {
  var file = bestand || (input.files && input.files[0]);
  if (!file) return;
  var statusEl = ge('bankmut-upload-status');
  if (statusEl) statusEl.textContent = 'Bezig met verwerken...';
  var fd = new FormData();
  fd.append('code', S.code);
  fd.append('file', file);
  if (alleenNieuw) fd.append('alleen_nieuw', 'true');
  // fetchMetTimeout (60s): zelfde bugklasse als de fix van 15 sep 2026 (foutpropagatie-check, zie de
  // document-upload-fix van 21 sep 2026) — kon bij een stallende verbinding voor altijd op "Bezig
  // met verwerken..." blijven staan.
  fetchMetTimeout(WORKER + '/mna/bankmutaties/upload', { method: 'POST', body: fd }, 60000)
    .then(function(r){ return r.json(); })
    .then(function(d){
      input.value = '';
      if (d && d.code === 'DUBBELE_IMPORT') { if (statusEl) statusEl.textContent = ''; if (bankDubbelVraag(d)) uploadBankmutatiesBestand(input, true, file); return; }
      if (!d || !d.ok) { if (statusEl) statusEl.textContent = 'Fout: ' + ((d && d.error) || 'onbekend'); return; }
      if (statusEl) statusEl.textContent = '';
      laadBankmutaties();
    })
    .catch(function(){ input.value = ''; if (statusEl) statusEl.textContent = 'Verbindingsfout.'; });
}

function verwijderBankmutatiesImport(importId) {
  if (!confirm('Deze import (en alle bijbehorende transactieregels) verwijderen?')) return;
  fetch(WORKER + '/mna/bankmutaties/verwijderen', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ import_id: importId, traject_id: S.code })
  }).then(function(){ delete BANKMUTATIES_REGELS[importId]; laadBankmutaties(); }).catch(function(){});
}

function toggleBankmutatiesRegels(importId) {
  if (BANKMUTATIES_REGELS[importId]) { delete BANKMUTATIES_REGELS[importId]; renderApp(); return; }
  BANKMUTATIES_REGELS[importId] = []; // toont meteen "laden..." ipv niets
  laadBankmutatiesRegels(importId);
}

function renderBankmutatiesSectie(faseId) {
  if (faseId !== 'financieel') return '';
  var isReadOnly = (S.traject && S.traject.status === 'vergrendeld');
  // 12 sep 2026: bankmutaties zijn financiële brondata — begeleider mag deze fase niet meer
  // aanpassen, dus ook hier niet kunnen uploaden/verwijderen.
  var magUploaden = !isReadOnly && !isKoper() && !isTussen();
  var magVerwijderen = !isReadOnly && !isKoper() && !isTussen();

  var uploadHtml = '';
  if (magUploaden) {
    uploadHtml = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:.75rem;flex-wrap:wrap">'
      + '<label style="display:flex;align-items:center;gap:6px;background:var(--teal);color:#fff;font-family:IBM Plex Sans,sans-serif;font-size:12px;font-weight:600;padding:6px 14px;border-radius:var(--r);cursor:pointer">'
      + '&#127974; Bankmutaties uploaden (CSV, MT940 of CAMT.053)'
      + '<input type="file" accept=".csv,.940,.sta,.mt940,.txt,.xml" style="display:none" onchange="uploadBankmutatiesBestand(this)">'
      + '</label>'
      + '<div id="bankmut-upload-status" style="font-size:11px;color:var(--muted)"></div>'
      + '</div>';
    if (BANKMUTATIES_KANDIDATEN && BANKMUTATIES_KANDIDATEN.length) {
      uploadHtml = '<div style="border:1px solid var(--info);background:var(--info-bg);border-radius:var(--r);padding:.6rem .8rem;margin-bottom:.75rem">'
        + '<div style="font-size:12px;font-weight:600;color:var(--head)">&#8505;&#65039; Bankafschriften in het dossier, nog niet ingelezen</div>'
        + '<div style="font-size:12px;color:var(--sub);margin:.2rem 0 .4rem">U heeft deze bestanden al met de andere documenten geüpload. Lees ze hier in; opnieuw uploaden is niet nodig. Dubbele transacties worden herkend.</div>'
        + BANKMUTATIES_KANDIDATEN.map(function(k){
          return '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:.25rem 0"><span style="font-size:12px;flex:1 1 220px">' + esc(k.bestand_naam) + '</span>'
            + '<button class="btn btn-sm" style="font-size:11px" onclick="inlezenBankUitDocument(\'' + esc(k.doc_id) + '\')"' + (BANKMUTATIES_INLEZEN_BEZIG ? ' disabled' : '') + '>' + (BANKMUTATIES_INLEZEN_BEZIG ? 'Bezig…' : 'Inlezen als bankmutaties') + '</button></div>';
        }).join('') + '</div>' + uploadHtml;
    }
  }

  var lijstHtml = '';
  if (BANKMUTATIES === null) {
    lijstHtml = '<div style="font-size:12px;color:var(--muted);font-style:italic">Bankmutaties laden...</div>';
  } else if (!BANKMUTATIES.length) {
    lijstHtml = magUploaden ? '' : '<div style="font-size:12px;color:var(--muted);font-style:italic">Nog geen bankmutaties geüpload.</div>';
  } else {
    lijstHtml = '<div style="display:flex;flex-direction:column;gap:6px">' + BANKMUTATIES.map(function(imp){
      var nodigControle = imp.status === 'handmatig_controleren';
      var regels = BANKMUTATIES_REGELS[imp.id];
      var opengeklapt = regels !== undefined;
      var badge = nodigControle
        ? '<span style="font-size:9px;font-weight:700;color:#fff;background:var(--gold);border-radius:8px;padding:1px 6px">&#9888; Handmatig controleren</span>'
        : '<span style="font-size:9px;font-weight:600;color:var(--teal);background:var(--teal-bg);border-radius:8px;padding:1px 6px">'+imp.aantal_regels+' regel(s)</span>';
      var regelsHtml = '';
      if (opengeklapt) {
        if (!regels) {
          regelsHtml = '<div style="font-size:11px;color:var(--muted);padding:.5rem 0">Laden...</div>';
        } else if (!regels.length) {
          regelsHtml = '<div style="font-size:11px;color:var(--muted);padding:.5rem 0">Geen transactieregels.</div>';
        } else {
          var aantalOnbeklasseerd = regels.filter(function(r){ return !r.classificatie; }).length;
          var classificeerKnopHtml = (isTussen() && aantalOnbeklasseerd)
            ? '<button class="btn-sm" '+(BANKMUTATIES_CLASSIFICATIE_BEZIG?'disabled':'')+' style="background:none;border:1px solid var(--border2);color:var(--sub);border-radius:4px;padding:2px 8px;font-size:10px;cursor:'+(BANKMUTATIES_CLASSIFICATIE_BEZIG?'default':'pointer')+';margin-bottom:.4rem" onclick="classificeerBankmutaties()">'+(BANKMUTATIES_CLASSIFICATIE_BEZIG?'Classificeren...':'Classificeer transacties ('+aantalOnbeklasseerd+' nog niet geclassificeerd, alle imports van dit traject)')+'</button>'
            : '';
          regelsHtml = classificeerKnopHtml
            + '<div style="overflow-x:auto;margin-top:.4rem"><table style="width:100%;border-collapse:collapse;font-size:11px">'
            + '<thead><tr style="text-align:left;color:var(--muted)"><th style="padding:3px 6px">Datum</th><th style="padding:3px 6px">Bedrag</th><th style="padding:3px 6px">Tegenpartij</th><th style="padding:3px 6px">Omschrijving</th><th style="padding:3px 6px">Classificatie</th></tr></thead><tbody>'
            + regels.map(function(r){
                var bedragKleur = (r.bedrag||0) < 0 ? 'var(--red)' : 'var(--teal)';
                var classLabel = DD_CLASSIFICATIE_LABELS[r.classificatie] || (r.classificatie ? r.classificatie : '—');
                var classTitel = r.classificatie_zekerheid ? ('zekerheid: '+r.classificatie_zekerheid) : '';
                return '<tr style="border-top:1px solid var(--border)">'
                  + '<td style="padding:3px 6px;white-space:nowrap">'+esc(r.datum||'—')+'</td>'
                  + '<td style="padding:3px 6px;white-space:nowrap;color:'+bedragKleur+'">&euro; '+(r.bedrag!==null&&r.bedrag!==undefined?Number(r.bedrag).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2}):'—')+'</td>'
                  + '<td style="padding:3px 6px">'+esc(r.tegenpartij||'—')+'</td>'
                  + '<td style="padding:3px 6px">'+esc(r.omschrijving||'—')+'</td>'
                  + '<td style="padding:3px 6px;white-space:nowrap" title="'+esc(classTitel)+'">'+esc(classLabel)+'</td>'
                  + '</tr>';
              }).join('')
            + '</tbody></table></div>';
        }
      }
      return '<div style="padding:6px 8px;background:'+(nodigControle?'var(--gold-bg)':'var(--card)')+';border-radius:var(--r);border:1px solid '+(nodigControle?'var(--gold)':'var(--border)')+'">'
        + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
        + '<span style="font-size:13px">&#127974;</span>'
        + '<span style="font-size:11px;color:var(--sub);flex:1;cursor:pointer" onclick="toggleBankmutatiesRegels(\''+imp.id+'\')">'+esc(imp.bestand_naam)+' <span style="color:var(--muted)">('+esc((imp.bron_formaat||'').toUpperCase())+')</span></span>'
        + badge
        + '<button onclick="toggleBankmutatiesRegels(\''+imp.id+'\')" style="background:none;border:1px solid var(--border2);color:var(--muted);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">'+(opengeklapt?'Inklappen':'Bekijken')+'</button>'
        + (magVerwijderen?'<button onclick="verwijderBankmutatiesImport(\''+imp.id+'\')" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:10px;padding:0 2px">✕</button>':'')
        + '</div>'
        + (nodigControle?'<div style="font-size:10px;color:var(--gold-dark);margin-top:3px">'+esc(imp.status_reden||'Kon niet automatisch worden verwerkt.')+'</div>':'')
        + regelsHtml
        + '</div>';
    }).join('') + '</div>';
  }

  var cashflowHtml = renderCashflowSectie();
  var redFlagHtml = renderRedFlagAnalyseSectie();
  if (!uploadHtml && !lijstHtml && !cashflowHtml && !redFlagHtml) return '';
  return '<div style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">'
    + '<div style="font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:.6rem">&#127974; Bankmutaties</div>'
    + uploadHtml + lijstHtml + cashflowHtml + redFlagHtml + '</div>';
}

// -- DOCUMENT STATE ----------------------------------------------
var DOCS = {};  // { faseId: [{id, naam, type, grootte, analyse, velden, uploading}] }

function getDocsForFase(faseId) {
  return DOCS[faseId] || [];
}

// Verwerkingsstatus (backendprotocol 7 okt 2026, verkoper/begeleider): RECEIVED/STORED/PROCESSING/
// PROCESSED/NEEDS_REVIEW/FAILED. Ontbreekt de status (legacy-rij), dan is de verwerking onbekend — de
// rij blijft zoals vroeger getoond, zonder statuslabel en zonder succesclaim. Alleen PROCESSED (of
// legacy) levert analyse/velden aan de rest van de app; van een STORED/NEEDS_REVIEW/FAILED-document
// worden nooit gegevens verwerkt. Een mislukte lijstlading (bijv. 503) is een fout, geen lege lijst:
// de bestaande cache blijft staan met een melding. Lokale, nog lopende uploads van dit traject blijven
// bij het herladen behouden (anders verdween de wachtrij en de annuleerknop tijdens een reeks).
// Het antwoord is gebonden aan het traject (S.code) én aan de sessie (het S-object), zoals bij de
// upload/batch: na uitloggen en opnieuw inloggen met dezelfde code raakt een oud antwoord niets meer.
function loadDocsForFase(faseId) {
  if (!S.code || isKoper()) return;
  var code = S.code, sessie = S;
  function actueel() { return S === sessie && S.code === code; }
  function laadFout(tekst) {
    if (!actueel()) return;
    if (!S._docsLaadFout) S._docsLaadFout = {};
    S._docsLaadFout[faseId] = tekst;
    renderApp();
  }
  fetch(WORKER + '/mna/document/lijst/' + code + '/' + faseId)
    .then(function(r){
      return r.json().then(function(docs){ return { r: r, docs: docs }; }, function(){ return { r: r, docs: null }; });
    }, function(){ return { netwerk: true }; })
    .then(function(res){
      if (!actueel()) return;
      if (res.netwerk) { laadFout('Geen verbinding: de documentenlijst kon niet worden geladen.'); return; }
      if (!res.r.ok || !Array.isArray(res.docs)) {
        laadFout((res.docs && typeof res.docs.error === 'string' && res.docs.error) ? res.docs.error : ('De documentenlijst kon niet worden geladen (HTTP ' + res.r.status + ').'));
        return;
      }
      // Dedupliceer op id — server kan dubbele records hebben
      var seen={};
      var lokaal = (DOCS[faseId] || []).filter(function(d){ return d.uploading && d.traject_code === code; });
      // Productpunt 35: lokale aandachtspunten (niet op de server) per document-id behouden.
      var aandachtPerId = {};
      (DOCS[faseId] || []).forEach(function(d){ if (d.id && d.aandachtspunten) aandachtPerId[d.id] = d.aandachtspunten; });
      DOCS[faseId] = lokaal.concat(res.docs.filter(function(d){ if(seen[d.id])return false; seen[d.id]=true; return true; })
        .map(function(d){
          var status = d.verwerking_status || null;
          var bruikbaar = !status || status === 'PROCESSED';
          return {
            id: d.id, naam: d.bestand_naam, type: d.bestand_type,
            grootte: d.bestand_grootte, analyse: bruikbaar ? d.analyse : '',
            velden: bruikbaar ? (function(s){try{var r=JSON.parse(s||'{}');if(r&&typeof r==='object'&&!Array.isArray(r)){delete r._documentclassificatie;return r;}return {};}catch(e){return {};}})(d.veld_extractie) : {},
            uploaded_at: d.uploaded_at||null, entiteit_id: d.entiteit_id||'',
            // Productpunt 6: alleen de gesaneerde serverclassificatie (mna/12), nooit het ruwe record.
            documentclassificatie: typeof dclSaneer === 'function' ? dclSaneer(d.documentclassificatie, d.entiteit_id || null) : null,
            bewaard: !!d.bewaard, methode: d.methode, uploading: false,
            versie: d.versie||1, heeft_eerdere_versies: !!d.heeft_eerdere_versies,
            verwerking_status: status, verwerking_fout: d.verwerking_fout||null, verwerking_reden: d.verwerking_reden||null,
            bestand_opgeslagen: status ? !!d.bestand_opgeslagen : undefined, inhoud_hash: d.inhoud_hash||null
          };
        }));
      DOCS[faseId].forEach(function(d){ if (!d.uploading && aandachtPerId[d.id]) d.aandachtspunten = aandachtPerId[d.id]; });
      if (S._docsLaadFout) delete S._docsLaadFout[faseId];
      renderApp();
    }).catch(function(){});
}

// Groepsstructuur (Fase 2): slaat de data van één entiteit op voor de opgegeven fases (gebruikt na
// document-extractie die aan een entiteit is gekoppeld) en verwerkt de teruggekomen groepswaarden.
function saveEntiteitData(entiteitId, faseIds){
  if(!entiteitId)return;
  var origData=S.data;
  S.data=S.dataPerEntiteit[entiteitId]=S.dataPerEntiteit[entiteitId]||{};
  faseIds.forEach(function(faseId){
    var payload=getDataForFase(faseId);
    if(!Object.keys(payload).length)return;
    var gbTk=gbOpslagStart(S.code,faseId,entiteitId);
    // Productpunt 38: aangemeld als lopend financieel werk tot het antwoord (of de fout) verwerkt is; een
    // antwoord voor een vorige sessie werkt de groepsdata van de huidige sessie niet bij.
    var sessie=S;
    var finWerk=typeof finWerkStart==='function'?finWerkStart('save'):null;
    // N-154: ook na een netwerkfout de verzonden basis afmelden (naOpslag verwerkt elk antwoord maar één keer).
    function finAf(){naOpslag(ekPl,null,sessie);if(finWerk)finWerk.af();}
    var ekPl=metBasis({code:S.code,fase_id:faseId,data_json:payload,entiteit_id:entiteitId});
    fetch(WORKER+'/mna/save',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(ekPl)
    }).then(function(r){return r.json();}).then(function(d){
      naOpslag(ekPl,d,sessie);
      if(S===sessie&&d.groepswaarden)Object.keys(d.groepswaarden).forEach(function(k){var v=d.groepswaarden[k];if(v&&v.value!==undefined){var gk=faseId+'_'+k;S._groepData[gk]=v.value;if(v.auto===true){if(!S._groepAuto)S._groepAuto={};S._groepAuto[gk]=String(v.value);}else if(S._groepAuto)delete S._groepAuto[gk];}});
      gbOpslagKlaar(gbTk,d);
      renderApp();
    }).catch(function(){gbOpslagKlaar(gbTk,null);}).then(finAf,finAf);
  });
  S.data=origData;
}

// Productpunt 5 (22 okt 2026): een geconsolideerd groepsdocument expliciet op groepsniveau verwerken
// (uploadkeuze "Groep (geconsolideerd document)" of koppelmenu-optie "Groepsniveau (geconsolideerd)").
// Geen entiteitherkenning, geen gok en geen koppel-entiteit-aanroep: de extractie gaat naar S._groepData,
// ook als er een entiteit actief is. Een bestaande bedragwaarde (ook een bruto som) gaat naar het bestaande
// keuzevenster; pas daarna (of direct, zonder afwijkingen) worden de gewijzigde groepsrijen opgeslagen.
// Gekozen documentcijfers gaan als documentwaarde (zonder auto) naar de groepsrij, zodat de
// consolidatiecontrole van de server bruto som en aangeleverd cijfer apart toont. Het documentcijfer
// blijft hoe dan ook in het documentrecord (veld_extractie) staan.
// Productpunt 38 (22 okt 2026): vóór de vergelijking eerst wachten (max. 60 s) op lopend financieel werk
// (finWerkAfwachten), zodat de bruto som de net opgeslagen entiteiten meetelt. Optioneel 4e argument: de
// aanmelding van de eigen upload (finWerkStart) — die en latere uploads tellen niet mee; bij uitstel neemt
// deze functie het afmelden daarvan over. Na het wachten alleen verder in dezelfde sessie. Was de wachttijd
// verstreken, dan krijgen de conflicten nietActueel (zie toonConflictDialog).
function verwerkGroepsdocument(velden, docNaam, velden2) {
  var eigenWerk=arguments[3]||null;
  var sessie=S;
  var grens=eigenWerk?eigenWerk.volgnr:Infinity;
  var wacht=typeof finWerkAfwachten==='function'?finWerkAfwachten(grens,60*1000):null;
  if(!wacht)return verwerk(false);
  toast('"'+docNaam+'": de groepscijfers worden vergeleken zodra de lopende verwerking van een ander document klaar is.','ok');
  wacht.then(function(actueel){
    try{ if(S===sessie)verwerk(!actueel); }
    finally{ if(eigenWerk)eigenWerk.af(); }
  });
  return {conflicten:0,uitgesteld:true};
  function verwerk(nietActueel){
    var alleFases=['financieel','commercieel','partner','compliance','it','juridisch','strategisch'];
    var opties={groepsdocument:true};
    var voor=Object.assign({}, S._groepData);
    S._conflicts=[];
    alleFases.forEach(function(fid){ autoFillFromExtraction(fid, velden, false, docNaam, '', opties); });
    if(velden2){
      autoFillFromExtraction('financieel',{omzet:velden2.omzet,boekjaar:velden2.boekjaar,omzet_per_jaar:velden2.omzet_per_jaar},false,docNaam+' (2e AI-lezing, extra controle)','',opties);
      var overigeDiffs=vergelijkDubbelePassOverigeVelden(velden,velden2,'',S._groepData);
      if(overigeDiffs.length)S._conflicts=(S._conflicts||[]).concat(overigeDiffs);
    }
    var conflictenBatch=(S._conflicts||[]).slice();S._conflicts=[];
    conflictenBatch.forEach(function(c){c.finWerkGrens=grens;if(nietActueel)c.nietActueel=true;});
    function opslaan(){
      if(S!==sessie)return;
      var groep=S._groepData||{};
      var fases=alleFases.filter(function(fid){
        return Object.keys(groep).concat(Object.keys(voor)).some(function(k){return k.indexOf(fid+'_')===0&&String(groep[k]||'')!==String(voor[k]||'');});
      });
      opslaanGroepsdocument(fases);
    }
    markDirty();
    if(conflictenBatch.length){
      renderApp();setTimeout(function(){toonConflictDialog(conflictenBatch,'Voor: Groep (geconsolideerd document)',opslaan);},300);
    }else{renderApp();opslaan();}
    return {conflicten:conflictenBatch.length};
  }
}
function opslaanGroepsdocument(fases){
  if(!fases.length)return;
  var sessie=S;
  Promise.all(fases.map(function(fid){return saveGroepsniveauVelden(fid);})).then(function(acks){
    if(S!==sessie)return;
    if(acks.every(function(a){return a===true;}))showSaveIndicator();
    else toast('De groepscijfers uit het document staan in dit scherm, maar het opslaan is niet door de server bevestigd. Probeer het opnieuw.','warn',8000);
  });
}

// Meerdere bestanden tegelijk geselecteerd (multi-select in "Document toevoegen") ÉÉN voor ÉÉN
// verwerken i.p.v. gelijktijdig — bij gelijktijdige uploads liep S._conflicts (gedeelde state)
// door elkaar tussen bestanden, waardoor de afwijkende-waarden-dialoog het verkeerde brondocument
// toonde of conflicten kwijtraakte, en meerdere dialogen tegelijk konden opstapelen (scherm werd
// zwart door de gestapelde halftransparante overlays). Gevonden 22 juli 2026.
// Elk bestand gaat door een echte AI-analyse (10-30+ sec per bestand) — bij een reeks van meerdere
// documenten kan dat in totaal enkele minuten duren. Zonder directe feedback lijkt het dan alsof
// alleen het eerste bestand is opgepakt: er verscheen pas een "bezig"-regel voor bestand 2 zodra
// bestand 1 helemaal klaar was. Nu meteen bij de start een wachtrij-plek voor ALLE geselecteerde
// bestanden + een voortgangstekst, zodat direct zichtbaar is dat de rest ook nog komt. Gevonden
// (opnieuw gemeld door Marcel als "pakt maar 1 document") 24 juli 2026.
// De uploadkeuzes (entiteit, extra controle, alleen als bewijsstuk) worden vóór renderApp vastgelegd:
// renderApp tekent de uploadzone opnieuw met lege checkboxes en een entiteitkiezer op "Groep", waardoor
// uploadDocument de keuze anders kwijt was (live staging 4 okt 2026: bewijsstuk aangevinkt, upload ok
// maar alleen_bewijsstuk=false; zelfde mechanisme bij entiteit en extra controle). Geldt voor alle bestanden.
// Productpunt 6 (10 okt 2026): ook de optionele documentclassificatie (mna/12) wordt hier in dezelfde
// momentopname vastgelegd. Alleen bij een aangezet keuzeblok komt er een sleutel classificatie bij
// ({ ok, fout | params, jaarrealisatie }); anders is het resultaat exact het oude object.
function leesUploadKeuzes(faseId) {
  var entiteitSel = document.getElementById('entiteit-select-'+faseId);
  var dubbeleCheckEl = document.getElementById('dubbele-check-'+faseId);
  var bewijsstukEl = document.getElementById('bewijsstuk-alleen-'+faseId);
  // Productpunt 5 (22 okt 2026): '__GROEP__' = expliciet "Groep (geconsolideerd document)" — verstuurd als
  // groepsniveau (geen entiteit_id) met de sleutel groepsdocument; '' blijft "Automatisch herkennen".
  var groepsdocument = !!entiteitSel && entiteitSel.value === '__GROEP__';
  var keuzes = {
    entiteitId: entiteitSel && !groepsdocument ? entiteitSel.value : '',
    dubbeleCheck: !!(dubbeleCheckEl && dubbeleCheckEl.checked),
    alleenBewijsstuk: !!(bewijsstukEl && bewijsstukEl.checked)
  };
  if (groepsdocument) keuzes.groepsdocument = true;
  if (typeof dclSnapshot === 'function') {
    var klas = dclSnapshot(document, faseId, { rol: S.rol, code: S.code, vergrendeld: !!(S.traject && S.traject.status === 'vergrendeld'), entiteitId: keuzes.entiteitId, entiteiten: S._entiteiten });
    if (klas) keuzes.classificatie = klas;
  }
  return keuzes;
}
// Uitkomst per bestand (7 okt 2026): de aangeboden FileList wordt eerst gekopieerd (de aanroeper wist
// input.value na afloop), elk bestand houdt zijn eigen uitkomst (uploadDocument geeft die terug) en een
// fout bij één bestand houdt de volgende niet tegen. "Annuleer resterende bestanden" (zie
// annuleerResterendeUploads) markeert alleen nog niet gestarte wachtrij-plekken; het lopende verzoek
// wordt nooit afgebroken (of de server dan opruimt is onbekend) en een al verstuurd bestand nooit als
// geannuleerd getoond. De reeks is gebonden aan het traject (S.code) én aan de sessie (het S-object, dat
// uitloggen() en de login elk opnieuw aanmaken) — na uitloggen, wisselen of opnieuw inloggen met dezelfde
// code start er niets meer en wordt niets in de nieuwe sessie geschreven. Samenvatting in S._uploadUitkomst[faseId].
window.uploadDocumentenSequentieel = async function(faseId, files) {
  var uploadKeuzes = leesUploadKeuzes(faseId);
  // Optioneel derde argument { zonderClassificatie: true } (centrale upload): de fase komt daar uit de
  // bestandsnaam, dus een classificatie uit het keuzeblok gaat nooit mee.
  if (arguments[2] && arguments[2].zonderClassificatie) delete uploadKeuzes.classificatie;
  var bestanden = Array.prototype.slice.call(files || []);
  if (!bestanden.length || !S.code) return null;
  // Onvolledige of tegenstrijdige classificatie: de hele reeks wordt vóór elk verzoek geweigerd, zonder
  // renderApp (het keuzeblok blijft ingevuld staan om te corrigeren).
  if (uploadKeuzes.classificatie && !uploadKeuzes.classificatie.ok) {
    var blokTekst = 'Niet verzonden: ' + uploadKeuzes.classificatie.fout;
    toast(blokTekst, 'err', 10000);
    var statusElBlok = document.getElementById('upload-status-' + faseId);
    if (statusElBlok) statusElBlok.textContent = blokTekst;
    return { code: S.code, totaal: bestanden.length, bezig: false, geblokkeerd: true, samenvatting: blokTekst,
      items: bestanden.map(function(f){ return { naam: f.name, soort: 'niet_aangeboden', tekst: blokTekst }; }) };
  }
  var batchCode = S.code;
  var batchSessie = S;
  function batchActueel() { return S === batchSessie && S.code === batchCode; }
  if (!DOCS[faseId]) DOCS[faseId] = [];
  var stempel = Date.now();
  var wachtrij = bestanden.map(function(f, q){
    return { id: 'wachtrij_' + stempel + '_' + q, naam: f.name, type: f.type, grootte: f.size, analyse: '', velden: {}, uploading: true, wachtrij: true, gestart: false, traject_code: batchCode };
  });
  for (var q = wachtrij.length - 1; q >= 0; q--) DOCS[faseId].unshift(wachtrij[q]);
  var uitkomst = { code: batchCode, totaal: bestanden.length, bezig: true, items: [], samenvatting: '' };
  if (!S._uploadUitkomst) S._uploadUitkomst = {};
  S._uploadUitkomst[faseId] = uitkomst;
  renderApp();
  for (var i = 0; i < bestanden.length; i++) {
    if (!batchActueel()) return uitkomst;
    if (wachtrij[i].geannuleerd) {
      uitkomst.items.push({ naam: bestanden[i].name, soort: 'niet_aangeboden', tekst: 'Geannuleerd vóór verzending — niet geüpload.' });
      continue;
    }
    var statusEl = document.getElementById('upload-status-' + faseId);
    if (statusEl) statusEl.textContent = bestanden.length > 1 ? ('Bestand ' + (i + 1) + ' van ' + bestanden.length + ' verwerken...') : 'Bestand verwerken...';
    var res;
    try {
      res = await uploadDocument(faseId, bestanden[i], wachtrij[i].id, undefined, uploadKeuzes);
    } catch (e) {
      res = { naam: bestanden[i].name, soort: 'onbekend', tekst: 'Fout in dit scherm tijdens het verwerken van dit bestand. Controleer de documentenlijst voordat u het opnieuw uploadt.' };
    }
    uitkomst.items.push(res || { naam: bestanden[i].name, soort: 'niet_aangeboden', tekst: 'Niet verzonden.' });
  }
  if (!batchActueel()) return uitkomst;
  var tel = { verwerkt: 0, opgeslagen: 0, controle: 0, mislukt: 0, onbekend: 0, niet_aangeboden: 0 };
  uitkomst.items.forEach(function(x){ var k = x.soort === 'lokale_fout' ? 'mislukt' : x.soort; tel[k] = (tel[k] || 0) + 1; });
  var aangeboden = uitkomst.items.length - tel.niet_aangeboden;
  var delen = [];
  if (tel.verwerkt) delen.push(tel.verwerkt + ' geanalyseerd en verwerkt');
  if (tel.opgeslagen) delen.push(tel.opgeslagen + ' opgeslagen zonder analyse');
  if (tel.controle) delen.push(tel.controle + ' controle nodig');
  if (tel.mislukt) delen.push(tel.mislukt + ' mislukt');
  if (tel.onbekend) delen.push(tel.onbekend + ' uitkomst onbekend');
  uitkomst.samenvatting = bestanden.length + ' bestand(en) gekozen, ' + aangeboden + ' aangeboden' + (delen.length ? ': ' + delen.join(', ') : '') + (tel.niet_aangeboden ? ' · ' + tel.niet_aangeboden + ' niet aangeboden' : '') + '.';
  uitkomst.bezig = false;
  var statusElEind = document.getElementById('upload-status-' + faseId);
  if (statusElEind) statusElEind.textContent = '';
  if (bestanden.length > 1) toast(uitkomst.samenvatting, (tel.controle || tel.mislukt || tel.onbekend || tel.niet_aangeboden) ? 'warn' : 'ok', 8000);
  renderApp();
  return uitkomst;
};

window.annuleerResterendeUploads = function(faseId) {
  var lijst = DOCS[faseId] || [];
  var n = 0;
  lijst.forEach(function(d){ if (d.wachtrij && !d.gestart && !d.geannuleerd && d.traject_code === S.code) { d.geannuleerd = true; n++; } });
  if (!n) return;
  DOCS[faseId] = lijst.filter(function(d){ return !d.geannuleerd; });
  toast(n + ' nog niet verzonden bestand(en) geannuleerd. Het bestand dat nu wordt verwerkt, loopt gewoon door.', 'ok');
  renderApp();
};

// uploadKeuzes (optioneel): door uploadDocumentenSequentieel vóór renderApp vastgelegd.
// Zonder dat argument worden de keuzes hier gelezen, vóór de renderApp van de directe upload.
// Geeft de uitkomst van dit ene bestand terug: { naam, soort, tekst } met soort verwerkt (PROCESSED),
// opgeslagen (STORED, bewust niet geanalyseerd), controle (NEEDS_REVIEW), mislukt, onbekend (timeout/
// netwerk/onleesbaar antwoord — of het bestand is opgeslagen weten we niet) of niet_aangeboden.
// Foutpaden zijn gescheiden: verzoek (netwerk/timeout), antwoord lezen, serverfout (non-200/ok:false)
// en lokale verwerking/weergave — alleen een echte netwerkfout heet "geen verbinding".
async function uploadDocument(faseId, file, existingId, vervangtDocId, uploadKeuzes) {
  if (!uploadKeuzes || typeof uploadKeuzes !== 'object') uploadKeuzes = leesUploadKeuzes(faseId);
  var tempId = existingId || ('uploading_' + Date.now());
  var uploadCode = S.code;
  var uploadSessie = S;
  function zonderTijdelijk() { if (DOCS[faseId]) DOCS[faseId] = DOCS[faseId].filter(function(x){ return x.id !== tempId; }); }
  function nietAangeboden(tekst) { if (existingId) zonderTijdelijk(); return { naam: file.name, soort: 'niet_aangeboden', tekst: tekst }; }
  // Uitgelogd, ander traject geopend of opnieuw ingelogd (ook met dezelfde code: nieuw S-object) terwijl
  // het verzoek liep: niets in de nieuwe sessie schrijven.
  function nogActueel() { return !!uploadCode && S === uploadSessie && S.code === uploadCode && !!DOCS[faseId]; }
  // Geen (leesbaar) antwoord: niet doen alsof er een document is, niet automatisch opnieuw uploaden —
  // wel de lijst herladen, zodat een wél opgeslagen document met zijn echte status verschijnt.
  function uitkomstOnbekend(oorzaak) {
    var tekst = oorzaak + ' Of het bestand is opgeslagen, is onbekend. De documentenlijst wordt opnieuw geladen; controleer die voordat u het bestand opnieuw uploadt.';
    if (!nogActueel()) return { naam: file.name, soort: 'onbekend', tekst: tekst };
    zonderTijdelijk();
    toast('"' + file.name + '": ' + tekst, 'warn', 10000);
    loadDocsForFase(faseId);
    renderApp();
    return { naam: file.name, soort: 'onbekend', tekst: tekst };
  }
  if (!S.code || isKoper()) return nietAangeboden('Niet verzonden: uploaden is hier niet mogelijk.');
  if (S.traject && S.traject.status === 'vergrendeld') { toast('Traject is vergrendeld.','warn'); return nietAangeboden('Niet verzonden: het traject is vergrendeld.'); }
  // Geen eigen grootte-afwijzing meer in het scherm (de oude 20MB-grens): het bestand gaat volledig naar
  // de server, die over opslag/verwerking beslist en de echte status (of een concrete fout) teruggeeft.
  // Productpunt 6: een ongeldige classificatie gaat nooit naar de server (ook niet bij Vervangen).
  var klasKeuze = uploadKeuzes.classificatie || null;
  if (klasKeuze && !klasKeuze.ok) { toast('Niet verzonden: ' + klasKeuze.fout, 'err', 10000); return nietAangeboden('Niet verzonden: ' + klasKeuze.fout); }

  // Show uploading state — hergebruik de wachtrij-plek als die er al is (batch-upload), anders nieuw.
  if (!DOCS[faseId]) DOCS[faseId] = [];
  if (!existingId) { DOCS[faseId].unshift({ id: tempId, naam: file.name, type: file.type, grootte: file.size, analyse: '', velden: {}, uploading: true, traject_code: uploadCode }); renderApp(); }
  // Vanaf hier is het verzoek gestart: "Annuleer resterende bestanden" raakt deze plek niet meer.
  var tempRij = (DOCS[faseId] || []).find(function(x){ return x.id === tempId; });
  if (tempRij) tempRij.gestart = true;
  // Productpunt 38: lopende upload aangemeld als financieel werk (een later groepsdocument wacht erop);
  // afgemeld bij elke uitkomst via klaar(), behalve als verwerkGroepsdocument het afmelden overneemt.
  var finWerk = typeof finWerkStart === 'function' ? finWerkStart('upload') : null;
  function klaar(uitkomst) { if (finWerk && !finWerk.overgedragen) finWerk.af(); return uitkomst; }

  var formData = new FormData();
  formData.append('file', file);
  var bewaar = S.traject && S.traject.bewaar_docs !== false;
  var entiteitId = uploadKeuzes.entiteitId;
  var groepsdocument = !!uploadKeuzes.groepsdocument && !entiteitId;
  var dubbeleCheck = uploadKeuzes.dubbeleCheck;
  var alleenBewijsstuk = uploadKeuzes.alleenBewijsstuk;
  var url = WORKER + '/mna/document/upload?code=' + S.code + '&fase_id=' + faseId + '&bewaar=' + bewaar + (entiteitId?'&entiteit_id='+encodeURIComponent(entiteitId):'') + (klasKeuze && typeof dclQuery === 'function' ? dclQuery(klasKeuze.params) : '') + (dubbeleCheck?'&dubbele_check=true':'') + (alleenBewijsstuk?'&alleen_bewijsstuk=true':'') + (vervangtDocId?'&vervangt='+encodeURIComponent(vervangtDocId):'');

  // 1. Verzoek. fetchMetTimeout: dezelfde AI-generatie-fetch-zonder-timeout-klasse als de bugfix
  // van 15 sep 2026 (teaser/verkoopmemorandum/SPA/risicoraamwerk/waardering) — deze fase-uploadzone
  // gebruikte nog een kale fetch() en kon dus voor altijd op "uploaden..." blijven hangen bij een
  // stallende AI-respons. De deadline is 900000 ms (15 min) en blijft eindig: de server analyseert een
  // groot document synchroon in meerdere delen (elk tot 150s) plus een eventuele onafhankelijke dubbele
  // check, dus 60s brak al één trage modelaanroep af. Bij afloop: uitkomst onbekend + lijst herladen.
  var resp;
  try {
    resp = await fetchMetTimeout(url, { method: 'POST', body: formData }, 900000);
  } catch (e) {
    return klaar(uitkomstOnbekend(e && e.name === 'AbortError' ? 'Geen antwoord van de server binnen 15 minuten.' : 'Geen verbinding met de server.'));
  }
  // 2. Antwoord lezen — een onleesbaar antwoord is geen verbindingsfout.
  var d = null;
  try { d = await resp.json(); } catch (e) { d = null; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return klaar(uitkomstOnbekend('Het antwoord van de server was onleesbaar (HTTP ' + resp.status + ').'));
  if (!nogActueel()) return klaar({ naam: file.name, soort: 'onbekend', tekst: 'Niet meer getoond: u bent intussen uitgelogd, opnieuw ingelogd of van traject gewisseld. Het bestand kan wel op de server zijn opgeslagen; controleer de documentenlijst.' });
  var status = typeof d.verwerking_status === 'string' ? d.verwerking_status : '';

  // 3. Serverfout (non-200 of ok:false). Heeft de server een doc_id vastgelegd, dan blijft dát record
  // zichtbaar met zijn echte status en de vaste fouttekst; een te vervangen oude versie blijft staan.
  if (!resp.ok || d.ok !== true) {
    var foutTekst = (typeof d.error === 'string' && d.error) ? d.error : ('Upload mislukt (HTTP ' + resp.status + ').');
    zonderTijdelijk();
    if (d.doc_id) {
      DOCS[faseId] = DOCS[faseId].filter(function(x){ return x.id !== d.doc_id; });
      DOCS[faseId].unshift({
        id: d.doc_id, naam: file.name, type: file.type, grootte: file.size, analyse: '', velden: {},
        bewaard: !!d.bestand_opgeslagen, uploaded_at: Date.now(), uploading: false, entiteit_id: entiteitId || '',
        versie: 1, heeft_eerdere_versies: false, alleen_bewijsstuk: alleenBewijsstuk,
        verwerking_status: status || null, verwerking_fout: d.fout || null, verwerking_reden: foutTekst,
        bestand_opgeslagen: !!d.bestand_opgeslagen, inhoud_hash: d.inhoud_hash || null, upload_mislukt: true,
        documentclassificatie: (klasKeuze && typeof dclSaneer === 'function') ? dclSaneer(d.documentclassificatie, entiteitId || null) : null
      });
    }
    toast('"' + file.name + '": ' + foutTekst + (vervangtDocId ? ' De vorige versie blijft ongewijzigd staan.' : ''), 'err', 8000);
    renderApp();
    return klaar({ naam: file.name, soort: 'mislukt', tekst: foutTekst });
  }

  // 4. Succes (200): alleen PROCESSED (of een antwoord zonder status volgens het oude contract, niet
  // verworpen/bewijsstuk) is een geslaagde analyse. Alleen PROCESSED/STORED vervangt een oude versie.
  var analyseGeslaagd = status === 'PROCESSED' || (!status && !d.verworpen && !d.alleen_bewijsstuk);
  var magVervangen = status === 'PROCESSED' || status === 'STORED' || (!status && !d.verworpen);
  var soort = status === 'PROCESSED' ? 'verwerkt' : status === 'STORED' ? 'opgeslagen' : status === 'NEEDS_REVIEW' ? 'controle' : status === 'FAILED' ? 'mislukt'
    : status ? 'onbekend' : (d.alleen_bewijsstuk ? 'opgeslagen' : d.verworpen ? 'controle' : 'verwerkt');
  var reviewReden = (typeof d.verworpen_reden === 'string' && d.verworpen_reden) ? d.verworpen_reden : 'Het bestand is opgeslagen, maar vraagt handmatige beoordeling. Er zijn geen gegevens overgenomen.';
  var uitkomstTekst = soort === 'verwerkt' ? 'Geanalyseerd en verwerkt.' : soort === 'opgeslagen' ? 'Opgeslagen zonder analyse.' : soort === 'controle' ? reviewReden : 'Opgeslagen; verwerking niet afgerond.';
  // Productpunt 6: getoond wordt alleen wat de server bevestigt. Bevestigt die een gevraagde classificatie
  // niet (bijv. een backend zonder dit contract), dan geen eigen classificatie verzinnen, en bij een
  // prognose/begroting/year-to-date/deelperiode ook geen gegevens overnemen.
  var klasDto = (klasKeuze && typeof dclSaneer === 'function') ? dclSaneer(d.documentclassificatie, entiteitId || null) : null;
  var klasOnbevestigd = !!klasKeuze && !klasDto;
  if (klasOnbevestigd && !klasKeuze.jaarrealisatie && analyseGeslaagd) {
    analyseGeslaagd = false;
    soort = 'controle';
    uitkomstTekst = 'Opgeslagen; classificatie niet bevestigd, geen gegevens overgenomen.';
  }
  // Productpunt 7: een algemeen dataroomdocument (GENERAL) is nooit een financiële bron — ook als de server
  // toch velden of PROCESSED terugstuurt: geen veldinvulling, geen entiteitgok en geen koppelverzoek.
  var klasAlgemeen = !!klasKeuze && !!klasKeuze.algemeen;
  if (klasAlgemeen && analyseGeslaagd) {
    analyseGeslaagd = false;
    soort = 'opgeslagen';
    uitkomstTekst = 'Opgeslagen als algemeen document; geen gegevens overgenomen.';
  }
  try {
      // Replace temp with real — en bij een geslaagde vervangende versie ook de oude versie uit de
      // weergave halen (de server sluit "vervangen" documenten al uit van /mna/document/lijst, maar de
      // lokale DOCS-cache is los daarvan en wordt pas bij een volgende loadDocsForFase ververst).
      DOCS[faseId] = DOCS[faseId].filter(function(x){ return x.id !== tempId && x.id !== d.doc_id && !(magVervangen && vervangtDocId && x.id === vervangtDocId); });
      // d.entiteit_naam is een los top-level responsveld (de server verwijdert het uit veld_extractie
      // vóórdat die als losse velden teruggaat) — voor de "handmatig koppelen"-badge (die op elk
      // render-moment, ook ná een pagina-herlaad, opnieuw uit doc.velden.entiteit_naam herberekent)
      // moet het hier alsnog in velden terechtkomen, anders klopt de badge alleen bij deze ene render.
      var veldenMetEntNaam = analyseGeslaagd ? Object.assign({}, d.veld_extractie || {}) : {};
      delete veldenMetEntNaam._documentclassificatie;
      if (analyseGeslaagd && d.entiteit_naam) veldenMetEntNaam.entiteit_naam = d.entiteit_naam;
      DOCS[faseId].unshift({
        id: d.doc_id, naam: file.name, type: file.type, grootte: file.size,
        analyse: analyseGeslaagd ? d.analyse : '', velden: veldenMetEntNaam, bewaard: !!d.r2_opgeslagen,
        uploaded_at: Date.now(), uploading: false, verworpen: !status && !!d.verworpen, verworpen_reden: d.verworpen_reden||null,
        entiteit_id: entiteitId || '',
        versie: d.versie||1, heeft_eerdere_versies: !!vervangtDocId && magVervangen,
        alleen_bewijsstuk: !!d.alleen_bewijsstuk,
        verwerking_status: status || null, verwerking_fout: d.fout || null,
        verwerking_reden: status === 'NEEDS_REVIEW' ? reviewReden : (klasOnbevestigd ? DCL_TEKST.onbevestigd : null),
        bestand_opgeslagen: status ? d.r2_opgeslagen !== false : undefined, inhoud_hash: d.inhoud_hash || null,
        documentclassificatie: klasDto
      });
      if (klasOnbevestigd) toast('"'+file.name+'": '+DCL_TEKST.onbevestigd,'warn',10000);
      // Bewijsstuk-only: server stuurt bewust geen veld_extractie/crosschecks mee (zie hieronder,
      // die blokken worden dan vanzelf overgeslagen) — wel een eigen, duidelijke melding.
      if (d.alleen_bewijsstuk) toast('"'+file.name+'" toegevoegd als bewijsstuk — niet automatisch geanalyseerd.','ok');
      else if (klasAlgemeen && klasDto && soort === 'opgeslagen') toast('"'+file.name+'" opgeslagen als algemeen dataroomdocument — niet geanalyseerd, geen gegevens overgenomen.','ok');
      else if (soort === 'controle') toast('"'+file.name+'": '+reviewReden+(vervangtDocId?' De vorige versie blijft staan.':''),'warn',10000);
      else if (!analyseGeslaagd) toast('"'+file.name+'": '+uitkomstTekst+' Er zijn geen gegevens overgenomen.'+(vervangtDocId&&!magVervangen?' De vorige versie blijft staan.':''),'warn',8000);
      if (analyseGeslaagd && d.veld_extractie) {
        // Geen entiteit gekozen bij upload. Als de AI zeker (exacte naam-match) één geregistreerde
        // entiteit herkent, routeren we automatisch daarnaartoe. GOUDEN STANDAARD (Marcel, 24 juli
        // 2026): bij twijfel NOOIT gokken — dus als er meerdere entiteiten zijn en de AI wél een
        // bedrijfsnaam herkende maar die niet zeker (exact) overeenkomt met precies één geregistreerde
        // entiteit, dan NIET automatisch verwerken (ook niet stilzwijgend op groepsniveau, dat mengt
        // onzekere cijfers alsnog in de groepstotalen) — het document wordt gemarkeerd "handmatig
        // koppelen nodig" en de begeleider kiest zelf de juiste entiteit (koppel-dropdown verwerkt de
        // extractie dan alsnog, zie koppelDocumentAanEntiteit). Vóór deze regel werd een niet-zekere
        // match ofwel geraden (bevat-heuristiek) ofwel stilzwijgend in de groep gemengd — beide zijn
        // precies het soort onzichtbare aanname die tot de groepscijfer-discrepanties leidde.
        var effectiefEntiteitId = entiteitId;
        var behoeftHandmatigeKoppeling = false;
        // Expliciet geclassificeerd (productpunt 6): de gebruiker koos zelf groep of entiteit, dus geen
        // naamherkenning en geen automatische koppeling (die zou de entiteit van de rij wijzigen).
        // Productpunt 5: bij de expliciete keuze "Groep (geconsolideerd document)" evenmin.
        if (!effectiefEntiteitId && !klasKeuze && !groepsdocument && S._entiteiten && S._entiteiten.length) {
          var gokIdUpload = gokEntiteitId(d.entiteit_naam, true);
          if (gokIdUpload) {
            effectiefEntiteitId = gokIdUpload;
            fetch(WORKER+'/mna/document/koppel-entiteit/'+d.doc_id,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({entiteit_id:gokIdUpload})}).catch(function(){});
            var docRefUpload=DOCS[faseId].find(function(x){return x.id===d.doc_id;});
            if(docRefUpload)docRefUpload.entiteit_id=gokIdUpload;
            // Deze koppeling gebeurde stil (geen toast) — alleen het kleine badge-label bij het
            // document liet zien dat het gekoppeld was. Marcel: niet duidelijk genoeg (19 aug 2026).
            toast('"'+file.name+'" herkend en gekoppeld aan '+entiteitNaam(gokIdUpload)+'.','ok');
          } else if (S._entiteiten.length > 1 && d.entiteit_naam) {
            behoeftHandmatigeKoppeling = true;
            var docRefOnzeker=DOCS[faseId].find(function(x){return x.id===d.doc_id;});
            if(docRefOnzeker)docRefOnzeker.behoeftHandmatigeKoppeling=true;
          }
        }
        if (behoeftHandmatigeKoppeling) {
          uitkomstTekst = 'Geanalyseerd, maar de entiteit is niet zeker herkend — cijfers niet verwerkt; koppel het document handmatig.';
          toast('⚠ "'+file.name+'": entiteit niet zeker herkend ("'+d.entiteit_naam+'") — cijfers zijn NIET verwerkt. Koppel het document handmatig aan de juiste entiteit via de dataroom.','warn',8000);
          renderApp();
        } else if (groepsdocument) {
          var docRefGroep=DOCS[faseId].find(function(x){return x.id===d.doc_id;});
          if(docRefGroep)docRefGroep.groepsniveauVerwerkt=true;
          var uitGroepUpload=verwerkGroepsdocument(d.veld_extractie, file.name, d.veld_extractie_2 || null, finWerk);
          if(finWerk&&uitGroepUpload&&uitGroepUpload.uitgesteld)finWerk.overgedragen=true;
        } else {
          S._conflicts=[];
          var alleFases=['financieel','commercieel','partner','compliance','it','juridisch','strategisch'];
          alleFases.forEach(function(fid){ autoFillFromExtraction(fid, d.veld_extractie, false, file.name, effectiefEntiteitId); });
          // Extra controle (dubbele AI-analyse) aangevraagd: de tweede, onafhankelijke lezing vergelijken
          // met wat pass 1 net heeft ingevuld. BELANGRIJK: de meeste velden gebruiken intern setIfEmpty
          // (vult alleen een leeg veld, negeert stil een latere afwijkende waarde) — hergebruik van
          // autoFillFromExtraction voor pass 2 zou dus voor ~55 van de ~60 velden GEEN conflict tonen
          // bij een afwijking (getest en bevestigd: alleen jaaromzet loopt via applyOrConflict). Daarom
          // hier gesplitst: jaaromzet hergebruikt de bestaande, al beproefde boekjaar-windowing
          // (autoFillFromExtraction met een minimale set — alleen omzet/boekjaar/omzet_per_jaar, zodat
          // geen van de setIfEmpty-velden per ongeluk meegetriggerd wordt); alle overige velden gaan
          // via een losse, directe vergelijking die zelf de juiste doel-bucket en form-veldkey bepaalt
          // (zie AI_VELD_MAP/vergelijkDubbelePassOverigeVelden hieronder) en dus NOOIT stilzwijgend een
          // afwijking laat liggen.
          if(d.veld_extractie_2){
            var veld2Omzet={omzet:d.veld_extractie_2.omzet,boekjaar:d.veld_extractie_2.boekjaar,omzet_per_jaar:d.veld_extractie_2.omzet_per_jaar};
            autoFillFromExtraction('financieel',veld2Omzet,false,file.name+' (2e AI-lezing, extra controle)',effectiefEntiteitId);
            var overigeDiffs=vergelijkDubbelePassOverigeVelden(d.veld_extractie,d.veld_extractie_2,effectiefEntiteitId);
            if(overigeDiffs.length){ if(!S._conflicts)S._conflicts=[]; S._conflicts=S._conflicts.concat(overigeDiffs); }
          }
          if(S._conflicts&&S._conflicts.length){
            var ctxLbl=effectiefEntiteitId?('Voor: '+entiteitNaam(effectiefEntiteitId)):'Voor: Groep (geconsolideerd)';
            var conflictenBatch=S._conflicts.slice();S._conflicts=[];
            renderApp();setTimeout(function(){toonConflictDialog(conflictenBatch,ctxLbl);},300);
          }else if(effectiefEntiteitId){
            renderApp();saveEntiteitData(effectiefEntiteitId,alleFases);
          }else{markDirty();renderApp();schedSave();}
        }
      }
      // Toon crosscheck waarschuwingen (AI-zelfrapportage + deterministische sanity-check)
      if(analyseGeslaagd&&((d.crosschecks&&d.crosschecks.length)||(d.sanity_waarschuwingen&&d.sanity_waarschuwingen.length)||(d.entiteit_naam&&S.traject&&S.traject.kantoor_naam)||(d.extractie_betrouwbaarheid&&d.extractie_betrouwbaarheid!=='hoog'))){
        var msgs=[];
        // Entiteit check
        if(d.entiteit_naam&&S.traject&&S.traject.kantoor_naam){
          var n1=(d.entiteit_naam||'').toLowerCase(),n2=(S.traject.kantoor_naam||'').toLowerCase();
          if(!n1.includes(n2.split(' ')[0])&&!n2.includes(n1.split(' ')[0]))
            msgs.push('⚠ Entiteit in document ("'+d.entiteit_naam+'") wijkt af van kantoornaam ("'+S.traject.kantoor_naam+'")');
        }
        // AI-extractiebetrouwbaarheid (19 aug 2026): alleen tonen bij "gemiddeld"/"laag" — bij "hoog"
        // voegt een badge niets toe, alleen ruis. Zelfrapportage door de AI, geen harde garantie —
        // vervangt de bestaande crosscheck/sanity-checks niet, is een aanvulling.
        if(d.extractie_betrouwbaarheid==='laag')
          msgs.push('⚠ AI geeft zelf een lage betrouwbaarheid aan voor de extractie uit dit document — controleer de ingevulde velden extra kritisch.');
        else if(d.extractie_betrouwbaarheid==='gemiddeld')
          msgs.push('ℹ AI geeft een gemiddelde betrouwbaarheid aan voor de extractie uit dit document (bijv. minder scherpe scan of interpretatie nodig) — een korte controle is aan te raden.');
        if(d.crosschecks)msgs=msgs.concat(d.crosschecks);
        if(d.sanity_waarschuwingen)msgs=msgs.concat(d.sanity_waarschuwingen);
        // Productpunt 35 (19 okt 2026): de meldingen werden in de DOM gezet na een nooit gerenderd
        // 'upload-zone-'-anker (dus nooit getoond) en zouden een renderApp() niet overleven. Nu bewaard op
        // het documentobject (alleen lokaal, niet naar de server) en getoond in de documentkaart.
        if(msgs.length){
          var docRefMsgs=DOCS[faseId].find(function(x){return x.id===d.doc_id;});
          if(docRefMsgs)docRefMsgs.aandachtspunten=msgs;
        }
      }
      renderApp();
  } catch(e) {
    // 5. Lokale verwerkings-/weergavefout ná een geslaagd serverantwoord: het document staat op de
    // server (en blijft in de lijst); geen verbindingsfout melden en niet laten herhalen.
    var lokaleTekst = 'Het bestand is op de server vastgelegd, maar het verwerken in dit scherm is mislukt. Upload het niet opnieuw; de documentenlijst wordt opnieuw geladen.';
    toast('"' + file.name + '": ' + lokaleTekst, 'err', 10000);
    if (nogActueel()) { zonderTijdelijk(); loadDocsForFase(faseId); }
    try { renderApp(); } catch (e2) { /* weergave blijft de vorige */ }
    return klaar({ naam: file.name, soort: 'lokale_fout', tekst: lokaleTekst });
  }
  return klaar({ naam: file.name, soort: soort, tekst: uitkomstTekst });
}

// Centrale upload: verwerk bestanden en laat AI alle fases invullen. Sinds 7 okt 2026 geen eigen
// upload-/mappinglogica meer: per fase (bestaande bestandsnaamindeling, ongewijzigd) gaat de reeks door
// dezelfde wachtrij als de fase-uploadzone (uploadDocumentenSequentieel → uploadDocument), zodat status,
// uitkomst per bestand, annuleren en het niet-verwerken van STORED/NEEDS_REVIEW/FAILED overal gelijk zijn.
window.centraalUploadFiles = async function(files) {
  var bestanden=Array.prototype.slice.call(files||[]);
  if(!bestanden.length||!S.code)return;
  var code=S.code, sessie=S;
  function toonStatus(html){
    // Zoek element opnieuw na elke renderApp
    var el=document.getElementById('centraal-upload-status');
    if(el)el.innerHTML=html;
  }
  var perFase={}, volgorde=[];

  for(var i=0;i<bestanden.length;i++){
    var file=bestanden[i];
    var naam=file.name.toLowerCase();
    var faseId='financieel';
    if(naam.includes('loon')||naam.includes('salaris')||naam.includes('personeel'))faseId='partner';
    else if(naam.includes('klant')||naam.includes('debiteur')||naam.includes('crm')||naam.includes('omzet'))faseId='commercieel';
    else if(naam.includes('contract')||naam.includes('juridisch')||naam.includes('kvk')||naam.includes('akte'))faseId='juridisch';
    else if(naam.includes('it')||naam.includes('software')||naam.includes('ict')||naam.includes('systeem'))faseId='it';
    else if(naam.includes('kwaliteit')||naam.includes('audit')||naam.includes('compliance')||naam.includes('avg'))faseId='compliance';
    else if(naam.includes('strateg')||naam.includes('markt')||naam.includes('plan'))faseId='strategisch';
    if(!perFase[faseId]){perFase[faseId]=[];volgorde.push(faseId);}
    perFase[faseId].push(file);
  }

  var regels=[];
  for(var j=0;j<volgorde.length;j++){
    if(S!==sessie||S.code!==code)return;
    var fid=volgorde[j];
    var faseTitel=(FASES.find(function(f){return f.id===fid;})||{}).title||fid;
    toonStatus('<div style="font-size:12px;color:var(--teal)">&#9881; Bezig: '+perFase[fid].length+' bestand(en) voor <strong>'+esc(faseTitel)+'</strong> — dit kan 15-30 seconden per bestand duren</div>');
    var uitkomst=await window.uploadDocumentenSequentieel(fid,perFase[fid],{zonderClassificatie:true});
    if(uitkomst&&uitkomst.samenvatting)regels.push('<div><strong>'+esc(faseTitel)+'</strong>: '+esc(uitkomst.samenvatting)+'</div>');
  }
  if(S!==sessie||S.code!==code)return;

  // Sla eerst alle data op naar server VOORDAT renderApp de DOM overschrijft
  if(Object.keys(S.data).length) saveAll();

  // Render zodat gebruiker velden ziet
  renderApp();
  setTimeout(function(){
    toonStatus('<div style="font-size:12px;color:var(--mid)">'+regels.join('')+'<div style="color:var(--muted);margin-top:3px">Details per bestand staan bij de documenten van elke fase.</div></div>');
  },500);
};

function cleanGetal(v) {
  if (!v || v === 'null') return v;
  var s = String(v).trim();
  // Nederlandse notatie: 2.847.000 → 2847000, of 24.8 → 24.8
  // Patroon: als er meerdere punten zijn, zijn het duizendtalscheiders
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return s.replace(/\./g, '');
  // Komma als decimaalscheider: 24,8 → 24.8
  if (/^\d+,\d+$/.test(s)) return s.replace(',', '.');
  return s;
}

// Zelfconsistentie ("Extra controle", dubbele AI-analyse): koppelt elk AI-schemaveld (zie
// DOC_EXTRACTIE_JSON_SCHEMA_BASIS in de worker) aan het bijbehorende interne formulierveld + label.
// Handgemaakt en 1-op-1 nagelopen tegen de setIfEmpty/applyOrConflict-aanroepen in
// _autoFillFromExtractionBody hieronder — GEEN gok, elke regel hier komt overeen met een bestaande
// mapping daar. Bewust NIET opgenomen: omzet/boekjaar/omzet_per_jaar (die lopen via de aparte,
// al bestaande boekjaar-windowing — zie de aanroep in uploadDocument), 'claims' (in de bestaande
// code dubbelzinnig — mapt daar naar twee verschillende velden, dus hier niet automatisch te kiezen),
// 'vervolgstap' (heeft een eigen filter op geblokkeerde woorden, niet zomaar te dupliceren) en de
// sectorspecifieke MKB/Zorg/IT-extra-velden (aparte, kleinere uitbreiding, nog niet gedekt).
var AI_VELD_MAP = {
  ebitda_pct:{key:'financieel_ebitdaMarge',label:'EBITDA-marge (%)'},
  resultaat:{key:'financieel_ebitdaNorm',label:'EBITDA genormaliseerd'},
  ebitda_abs:{key:'financieel_ebitda',label:'EBITDA (€, absoluut)'},
  ohw:{key:'financieel_wip',label:'Onderhanden werk'},
  debiteuren:{key:'financieel_debiteuren',label:'Debiteuren'},
  omzet_jaarwerk_pct:{key:'financieel_omzetJaarwerk',label:'Omzet jaarwerk (%)'},
  omzet_advies_pct:{key:'financieel_omzetAdvies',label:'Omzet advies (%)'},
  omzet_loon_pct:{key:'financieel_omzetLoon',label:'Omzet loonadministratie (%)'},
  omzet_fiscaal_pct:{key:'financieel_omzetFiscaal',label:'Omzet fiscaal (%)'},
  omzet_overig_pct:{key:'financieel_omzetOverig',label:'Omzet overig (%)'},
  omzet_ytd:{key:'financieel_omzetYTD',label:'Omzet YTD'},
  debiteuren_oud:{key:'financieel_debiteurenOud',label:'Debiteuren >90 dagen (%)'},
  declarabiliteit:{key:'financieel_declarab',label:'Declarabiliteit (%)'},
  partnerbeloning:{key:'financieel_partnerBel',label:'Partnerbeloning'},
  kosten_personeel_pct:{key:'financieel_kostenPersoneel',label:'Personeelskosten (%)'},
  kosten_huisvesting_pct:{key:'financieel_kostenHuisvesting',label:'Huisvestingskosten (%)'},
  kosten_it_pct:{key:'financieel_kostenIT',label:'IT-kosten (%)'},
  kosten_marketing_pct:{key:'financieel_kostenMarketing',label:'Marketingkosten (%)'},
  kosten_overig_pct:{key:'financieel_kostenOverig',label:'Overige kosten (%)'},
  fte:{key:'partner_fte',label:'FTE'},
  aantal_partners:{key:'partner_aantalP',label:'Aantal partners'},
  gem_leeftijd_partners:{key:'partner_gemLeeftijd',label:'Gem. leeftijd partners'},
  omzet_per_partner:{key:'partner_omzetPerP',label:'Omzet per partner'},
  pensioen_partners:{key:'partner_pensioenP',label:'Pensioen partners'},
  personeelsverloop:{key:'partner_verloop',label:'Personeelsverloop (%)'},
  openstaande_vacatures:{key:'partner_vacatures',label:'Openstaande vacatures'},
  ra_aa_opleiding:{key:'partner_raAa',label:'RA/AA-opleiding'},
  opvolgingskandidaat:{key:'partner_opvolging',label:'Opvolgingskandidaat'},
  veranderbereidheid:{key:'partner_verandering',label:'Veranderbereidheid'},
  tweede_echelon:{key:'partner_tweedeEchelon',label:'Tweede echelon / managementlaag'},
  key_person_afhankelijkheid:{key:'partner_keyPersonAfhank',label:'Key-person-afhankelijkheid (%)'},
  management_retentie:{key:'partner_mgmtRetentie',label:'Retentieafspraken management'},
  partnerovereenkomsten:{key:'partner_pContract',label:'Partnerovereenkomsten'},
  aandeelhoudersstructuur:{key:'partner_eigendomsStructuur',label:'Eigendomsstructuur'},
  aantal_klanten:{key:'commercieel_aantalKlanten',label:'Aantal klanten'},
  churn:{key:'commercieel_churn',label:'Churn (%)'},
  gem_klantduur:{key:'commercieel_klantduur',label:'Gem. klantduur'},
  grootste_klant_pct:{key:'commercieel_top1pct',label:'Grootste klant (% van omzet)'},
  top10_pct:{key:'commercieel_top10pct',label:'Top-10 klanten (% van omzet)'},
  recurring:{key:'commercieel_recurring',label:'Recurring omzet (%)'},
  cross_sell:{key:'commercieel_crossSell',label:'Cross-sell (%)'},
  nieuwe_klanten:{key:'commercieel_nieuw',label:'Nieuwe klanten'},
  verloren_klanten:{key:'commercieel_verlies',label:'Verloren klanten'},
  nba_status:{key:'compliance_nba',label:'NBA-status'},
  afm_vergunning:{key:'compliance_afm',label:'AFM-vergunning'},
  kwaliteitstoetsing_jaar:{key:'compliance_toetsDatum',label:'Kwaliteitstoetsing (jaar)'},
  kwaliteitstoetsing_oordeel:{key:'compliance_toetsOordeel',label:'Kwaliteitstoetsing (oordeel)'},
  tuchtzaken:{key:'compliance_tuchtzaken',label:'Tuchtzaken'},
  wwft:{key:'compliance_wwft',label:'WWFT'},
  integriteitsincidenten:{key:'compliance_incidenten',label:'Integriteitsincidenten'},
  software_primair:{key:'it_software',label:'Primaire software'},
  overige_systemen:{key:'it_softwareOverig',label:'Overige systemen'},
  automatiseringsgraad:{key:'it_autoGraad',label:'Automatiseringsgraad'},
  ai_tooling:{key:'it_ai',label:'AI-tooling'},
  it_kosten:{key:'it_itKosten',label:'IT-kosten'},
  cybersecurity:{key:'it_security',label:'Cybersecurity'},
  it_risicos:{key:'it_itRisico',label:'IT-risico’s'},
  rechtsvorm:{key:'juridisch_rechtsvorm',label:'Rechtsvorm'},
  huurcontract_looptijd:{key:'juridisch_huur',label:'Huurcontract looptijd'},
  vpb_discussies:{key:'juridisch_vpb',label:'VPB-discussies'},
  fiscale_risicos:{key:'juridisch_fiscaalRisico',label:'Fiscale risico’s'},
  stak:{key:'juridisch_stak',label:'STAK / bijzondere structuur'},
  leaseverplichtingen:{key:'juridisch_lease',label:'Leaseverplichtingen'},
  marktpositie:{key:'strategisch_marktpos',label:'Marktpositie'},
  niche:{key:'strategisch_niche',label:'Niche/specialisme'},
  concurrenten:{key:'strategisch_concurrenten',label:'Concurrenten'},
  ai_impact:{key:'strategisch_aiImpact',label:'AI-impact'},
  cultuur:{key:'strategisch_cultuurFit',label:'Cultuur/fit'},
  tijdlijn:{key:'strategisch_tijdlijn',label:'Gewenste tijdlijn'}
};
// groepBucket (optioneel, productpunt 5): vergelijk tegen de groepsdata (groepsdocument) i.p.v. S.data.
function vergelijkDubbelePassOverigeVelden(veld1, veld2, entiteitId, groepBucket) {
  veld1 = veld1 || {}; veld2 = veld2 || {};
  var bucket = entiteitId ? (S.dataPerEntiteit[entiteitId] = S.dataPerEntiteit[entiteitId] || {}) : (groepBucket || S.data);
  var diffs = [];
  Object.keys(AI_VELD_MAP).forEach(function(aiKey) {
    var m = AI_VELD_MAP[aiKey];
    var a = cleanGetal(veld1[aiKey]);
    var b = cleanGetal(veld2[aiKey]);
    var aLeeg = (a === null || a === undefined || a === 'null' || String(a).trim() === '');
    var bLeeg = (b === null || b === undefined || b === 'null' || String(b).trim() === '');
    if (aLeeg || bLeeg) return; // alleen vergelijken als BEIDE AI-lezingen een waarde gaven
    if (veldWaardeGelijk(m.key, a, b)) return; // de twee lezingen zijn het eens (bedragvelden: op getalwaarde)
    var existing = (bucket[m.key] || '').trim();
    if (!existing || veldWaardeGelijk(m.key, existing, b)) return; // niets ingevuld, of huidige waarde is toch al gelijk aan lezing 2
    diffs.push({ key: m.key, label: m.label, huidig: existing, nieuw: String(b), bron: '2e AI-lezing (extra controle)', doel: bucket });
  });
  return diffs;
}

// opties (optioneel, productpunt 5): { groepsdocument: true } = geconsolideerd groepsdocument; schrijft
// zonder entiteitId altijd in S._groepData (ook als er een entiteit actief is) en legt de financiële
// bedragvelden bij een bestaande waarde (ook een bruto som) als keuze voor, zie GROEPSDOC_BEDRAGVELDEN.
function autoFillFromExtraction(faseId, velden, forceOverwrite, docNaam, entiteitId, opties) {
  // Groepsstructuur (Fase 2): als deze upload aan een entiteit is gekoppeld, alle S.data-lezingen/
  // -schrijvingen hieronder tijdelijk omleiden naar die entiteit se eigen dataopslag — zonder de
  // huidige formulier-context (S._actieveEntiteit) te wijzigen. Aan het eind altijd terugzetten.
  // S._opy/S._epy (jaaromzet/EBITDA-marge per boekjaar) moeten ook per entiteit — anders lopen de
  // boekjaren van verschillende bedrijfsonderdelen door elkaar (dit veroorzaakte de omzet3-bug bij
  // Marilyn en Co: een klein onderdeel schoof de groepscijfers uit het venster).
  // S._opySlotJaar (welk boekjaar er nu in omzet1/2/3 zit) hoort om dezelfde reden ook per entiteit.
  var _origData = S.data, _origOpy = S._opy, _origEpy = S._epy, _origOpySlotJaar = S._opySlotJaar, _origOpyBron = S._opyBron;
  if (entiteitId) {
    S.dataPerEntiteit[entiteitId] = S.dataPerEntiteit[entiteitId] || {};
    S.data = S.dataPerEntiteit[entiteitId];
    if (!S._opyPerEntiteit) S._opyPerEntiteit = {};
    if (!S._epyPerEntiteit) S._epyPerEntiteit = {};
    if (!S._opySlotJaarPerEntiteit) S._opySlotJaarPerEntiteit = {};
    S._opyPerEntiteit[entiteitId] = S._opyPerEntiteit[entiteitId] || {};
    S._epyPerEntiteit[entiteitId] = S._epyPerEntiteit[entiteitId] || {};
    S._opySlotJaarPerEntiteit[entiteitId] = S._opySlotJaarPerEntiteit[entiteitId] || {};
    S._opy = S._opyPerEntiteit[entiteitId];
    S._epy = S._epyPerEntiteit[entiteitId];
    S._opySlotJaar = S._opySlotJaarPerEntiteit[entiteitId];
    // #73: herkomst per boekjaar hoort, net als S._opy, per entiteit.
    if (!S._opyBronPerEntiteit) S._opyBronPerEntiteit = {};
    S._opyBron = S._opyBronPerEntiteit[entiteitId] = S._opyBronPerEntiteit[entiteitId] || {};
  } else if (opties && opties.groepsdocument && S._groepData) {
    S.data = S._groepData;
  }
  try {
    _autoFillFromExtractionBody(faseId, velden, forceOverwrite, docNaam, opties);
  } finally {
    S.data = _origData; S._opy = _origOpy; S._epy = _origEpy; S._opySlotJaar = _origOpySlotJaar; S._opyBron = _origOpyBron;
  }
}
// Productpunt 5 (22 okt 2026, productkeuze Marcel): een aangeleverd groepscijfer vervangt de bruto som
// nooit automatisch. Bij een groepsdocument gaan deze bedragvelden bij elke bestaande, afwijkende waarde
// naar het keuzevenster — ook velden die anders via setIfEmpty stil zouden worden overgeslagen.
var GROEPSDOC_BEDRAGVELDEN = {
  financieel_omzet1: 'Jaaromzet jaar 1 (oudste)', financieel_omzet2: 'Jaaromzet jaar 2', financieel_omzet3: 'Jaaromzet jaar 3 (meest recent)',
  financieel_omzetYTD: 'Omzet YTD', financieel_ebitda: 'EBITDA (€, absoluut)', financieel_ebitdaNorm: 'EBITDA genormaliseerd',
  financieel_wip: 'Onderhanden werk / OHW', financieel_debiteuren: 'Debiteuren totaal', financieel_partnerBel: 'Partnerbeloning'
};
// #73 (13-11-2026, GO Marcel): bronvolgorde bij financiële cijfers. Het documentsoort komt uit de extractie
// (worker/04, zelfde AI-aanroep); bij twijfel 'onbekend'. Rang bepaalt welke bron in een conflict wordt aanbevolen;
// er wordt nooit stil overschreven. Prognoses en jaren die nog niet zijn afgesloten komen nooit in historische velden.
var DOC_SOORT_LABEL = { jaarrekening: 'Jaarrekening', historisch_overig: 'Overige historische bron', tussentijds: 'Tussentijdse cijfers', prognose: 'Prognose', afgeleid: 'Afgeleid document', onbekend: 'Soort onbekend', handmatig: 'Handmatig ingevuld' };
var DOC_SOORT_RANG = { jaarrekening: 3, historisch_overig: 2, tussentijds: 1, onbekend: 0 };
function normaliseerDocSoort(v) {
  var w = String(v == null ? '' : v).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return Object.prototype.hasOwnProperty.call(DOC_SOORT_LABEL, w) && w !== 'handmatig' ? w : 'onbekend';
}
// Prognoses uit documenten: per bucket (groep of entiteit) als JSON in het aparte veld financieel_prognoseUitDocumenten.
var PROGNOSE_VELD = 'financieel_prognoseUitDocumenten';
function leesPrognoses(bucket) { try { var l = JSON.parse((bucket && bucket[PROGNOSE_VELD]) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function voegPrognoseToe(bucket, item) {
  var lijst = leesPrognoses(bucket).filter(function (x) { return !(x.jaar === item.jaar && x.bron === item.bron && x.grootheid === item.grootheid); });
  lijst.push(item);
  lijst.sort(function (a, b) { return (a.jaar || 0) - (b.jaar || 0) || String(a.grootheid).localeCompare(String(b.grootheid)); });
  bucket[PROGNOSE_VELD] = JSON.stringify(lijst);
}
function _autoFillFromExtractionBody(faseId, velden, forceOverwrite, docNaam, opties) {
  // #73: werk op een kopie; de filtering hieronder mag het extractieobject van de aanroeper niet wijzigen
  // (deze functie wordt per fase met hetzelfde object aangeroepen).
  velden = Object.assign({}, velden || {});
  var currentDocNaam = docNaam || 'onbekend document';
  var groepsdoc = !!(opties && opties.groepsdocument);
  function strikt(key) { return groepsdoc && Object.prototype.hasOwnProperty.call(GROEPSDOC_BEDRAGVELDEN, key); }
  // Boekjaar van dit document (uit de extractie) — per veld onthouden zodat de conflict-dialoog kan
  // tonen bij welk boekjaar elke waarde hoort. Was een gemeld pijnpunt (Marcel, 25 juli 2026): bij
  // afwijkende waarden (bv. EBITDA-marge 46,9 vs 48,9) was onduidelijk dat het twee verschillende
  // boekjaren betrof. In-memory (S._docJaar); ontbreekt het jaar, dan valt de dialoog netjes terug op
  // alleen de bestandsnaam, zoals voorheen.
  var docJaar = velden.boekjaar ? String(velden.boekjaar).trim() : null;
  if(!S._docJaar) S._docJaar = {};
  if(!S._docSoort) S._docSoort = {};
  // #73: documentsoort en de veiligheidsgrens voor historische cijfers. Een jaar vanaf het huidige kalenderjaar is
  // nog niet afgesloten en kan geen gerealiseerd jaarcijfer zijn, ongeacht wat de extractie zegt.
  var docSoort = normaliseerDocSoort(velden.documentsoort);
  var eersteOpenJaar = new Date().getFullYear();
  var geenHistorie = (docSoort === 'prognose' || docSoort === 'afgeleid');
  var openJaarDoc = !geenHistorie && velden.boekjaar && !isNaN(Number(velden.boekjaar)) && Number(velden.boekjaar) >= eersteOpenJaar;
  var progAfgewezen = function () {};
  // Jaarcijfers (stroomgrootheden) die nooit uit een nog niet afgesloten jaar mogen komen.
  // omzet1/2/3 staan hier bewust niet in: die komen per expliciet boekjaar via omzet_per_jaar (al gefilterd op afgesloten
  // jaren); directe CSV-sleutels financieel_omzet1/2/3 van een open-jaardocument worden hieronder apart tegengehouden.
  var JAARCIJFERS = { financieel_ebitda: 1, financieel_ebitdaNorm: 1, financieel_ebitdaMarge: 1, financieel_partnerBel: 1, financieel_resultaat: 1, financieel_dgaSalaris: 1, financieel_rentelasten: 1, financieel_brutomarge: 1 };
  // Centrale grens voor elk schrijfpad (setIfEmpty, applyOrConflict, directe sleutels): een prognose-/afgeleid document
  // schrijft geen enkel financieel veld behalve het expliciete prognoseveld (forecast) en het prognoseoverzicht; een
  // document over een open jaar schrijft geen jaarcijfers.
  var historischGeblokkeerd = function (key) {
    if (!/^financieel_/.test(key) || key === PROGNOSE_VELD || key === 'financieel_forecast') return false;
    if (geenHistorie) return true;
    return !!(openJaarDoc && JAARCIJFERS[key]);
  };
  {
    // Filtering bij elke fase-aanroep (de jaar-voorbewerking verderop draait ook buiten 'financieel'); het
    // prognoseoverzicht wordt alleen bij de financiële aanroep aangevuld (ontdubbeld per jaar/grootheid/bron).
    var progBucket = faseId === 'financieel' ? doelData(PROGNOSE_VELD) : null;
    var progItem = function (jaar, grootheid, waarde, reden) {
      if (!progBucket) return;
      var w = cleanGetal(waarde); if (!w || w === 'null') return;
      var j = (jaar === null || jaar === undefined || jaar === '' || isNaN(Number(jaar))) ? null : Number(jaar);
      voegPrognoseToe(progBucket, { jaar: j, grootheid: grootheid, waarde: String(w), bron: currentDocNaam, soort: docSoort, reden: reden });
    };
    // Codex-herreview 13-11 (P2): de grens zit nu centraal in de schrijffuncties (alle aliassen/synoniemen), zie
    // historischGeblokkeerd(). Wat geblokkeerd wordt, gaat naar het aparte overzicht in plaats van verloren te gaan.
    progAfgewezen = function (key, val) {
      var naam = String(key).replace(/^financieel_/, '');
      var jaarDoc = velden.boekjaar && !isNaN(Number(velden.boekjaar)) ? Number(velden.boekjaar) : null;
      progItem(jaarDoc, naam === 'ebitda' || naam === 'ebitdaNorm' ? 'ebitda' : (/^omzet[123]$/.test(naam) ? 'omzet' : naam), val, geenHistorie ? 'prognose' : 'lopend_jaar');
    };
    var ppj = velden.prognose_per_jaar;
    if (ppj && typeof ppj === 'object' && !Array.isArray(ppj)) Object.keys(ppj).forEach(function (j) {
      var n = Number(j), e = ppj[j]; if (isNaN(n) || n < 1990 || n > 2100 || !e || typeof e !== 'object') return;
      if (e.omzet != null) progItem(n, 'omzet', e.omzet, 'prognose');
      if (e.ebitda != null) progItem(n, 'ebitda', e.ebitda, 'prognose');
    });
    // Gerealiseerd-gelabelde jaren die toch prognose zijn (prognosedocument) of nog niet afgesloten (lopend jaar):
    // naar het aparte prognoseoverzicht, nooit naar de historische reeks.
    var opyRuw = velden.omzet_per_jaar && typeof velden.omzet_per_jaar === 'object' ? velden.omzet_per_jaar : {};
    var opyGefilterd = {};
    Object.keys(opyRuw).forEach(function (j) {
      var n = Number(j); if (isNaN(n)) return;
      if (geenHistorie || n >= eersteOpenJaar) { if (docSoort !== 'afgeleid') progItem(n, 'omzet', opyRuw[j], n >= eersteOpenJaar && !geenHistorie ? 'lopend_jaar' : 'prognose'); }
      else opyGefilterd[j] = opyRuw[j];
    });
    Object.keys(velden).forEach(function (k) {
      var m = k.match(/^omzet_per_jaar_(\d{4})$/); if (!m) return;
      var n = Number(m[1]);
      if (geenHistorie || n >= eersteOpenJaar) { if (docSoort !== 'afgeleid') progItem(n, 'omzet', velden[k], n >= eersteOpenJaar && !geenHistorie ? 'lopend_jaar' : 'prognose'); delete velden[k]; }
    });
    velden.omzet_per_jaar = opyGefilterd;
    if (velden.boekjaar && Number(velden.boekjaar) >= eersteOpenJaar && velden.omzet && !geenHistorie) { progItem(Number(velden.boekjaar), 'omzet', velden.omzet, 'lopend_jaar'); velden.omzet = null; }
    // Een prognose- of afgeleid document vult geen enkel historisch financieel bedrag (zelfde lijst als de extractie-instructie).
    if (geenHistorie) ['omzet', 'omzet_ytd', 'ebitda_pct', 'ebitda_abs', 'resultaat', 'ohw', 'debiteuren', 'partnerbeloning'].forEach(function (k) { velden[k] = null; });
    // Codex-review 13-11 (P1): ook directe fase_veld-sleutels (CSV-route, bijv. financieel_omzet3) vallen onder de grens.
    Object.keys(velden).forEach(function (k) { if (historischGeblokkeerd(k) || (openJaarDoc && /^financieel_omzet[123]$/.test(k))) { progAfgewezen(k, velden[k]); delete velden[k]; } });
    // Codex-review 13-11 (P2): een document over een nog niet afgesloten boekjaar levert geen jaarcijfers voor de
    // historische velden (EBITDA, marge, resultaat, omzet, partnerbeloning); omzet YTD blijft, die is expliciet een deelperiode.
    var docBoekjaar = Number(velden.boekjaar);
    if (!geenHistorie && velden.boekjaar && !isNaN(docBoekjaar) && docBoekjaar >= eersteOpenJaar) {
      if (velden.ebitda_abs != null && velden.ebitda_abs !== 'null') progItem(docBoekjaar, 'ebitda', velden.ebitda_abs, 'lopend_jaar');
      ['omzet', 'ebitda_pct', 'ebitda_abs', 'resultaat', 'partnerbeloning'].forEach(function (k) { velden[k] = null; });
    }
  }
  var knownFases = ['financieel','commercieel','partner','compliance','it','juridisch','strategisch'];

  // Pre-pass: omzet_per_jaar_YYYY losse velden samenvoegen tot _opy object
  if (!S._opy) S._opy = {};
  Object.keys(velden).forEach(function(k) {
    var m = k.match(/^omzet_per_jaar_(\d{4})$/);
    if (m) {
      var jaar = m[1];
      var val = cleanGetal(velden[k]);
      if (val && val !== 'null') { S._opy[jaar] = val; if (!S._opyBron) S._opyBron = {}; S._opyBron[jaar] = { doc: currentDocNaam, soort: docSoort }; }
    }
  });

  // Directe keys (fase_id_veld_id formaat van CSV upload) direct in S.data zetten
  Object.keys(velden).forEach(function(k){
    if(k.includes('_')&&!['omzet_per_jaar','ebitda_pct','omzet_jaarwerk_pct','omzet_advies_pct','omzet_loon_pct','omzet_fiscaal_pct','omzet_overig_pct','kosten_personeel_pct','kosten_huisvesting_pct','kosten_it_pct','kosten_marketing_pct'].includes(k)){
      var parts=k.split('_');
      // Check of het een fase_veld key is (bijv. financieel_omzet1)
      if(knownFases.includes(parts[0])){
        var val=cleanGetal(velden[k]);
        if(val&&val!=='null'&&String(val).trim()!==''){
          var doelDirect=doelData(k);
          // Groepsdocument: bedragveld via het keuzevenster, één keer (alleen bij de eigen fase-aanroep).
          if(strikt(k)){if(parts[0]===faseId)applyOrConflict(k,String(val),GROEPSDOC_BEDRAGVELDEN[k]);}
          else if(forceOverwrite||!(doelDirect[k]||'').trim())doelDirect[k]=String(val);
        }
      }
    }
  });

  // rawVeldNaam (optioneel): de oorspronkelijke AI-veldnaam (bijv. 'ebitda_abs'), gebruikt om
  // herkomst (welk document) en het letterlijke brontekst-fragment te koppelen. Alleen meegegeven
  // bij de belangrijkste financiële cijfervelden — niet bij elke aanroep (zie toelichting bij de
  // aanroepen zelf): dat zou 70+ call sites raken voor velden die niet expliciet gevraagd zijn.
  function setIfEmpty(key, val, rawVeldNaam) {
    if(historischGeblokkeerd(key)){if(val&&val!=='null'&&String(val).trim()!=='')progAfgewezen(key,val);return;}
    if(strikt(key)){applyOrConflict(key,val,GROEPSDOC_BEDRAGVELDEN[key],rawVeldNaam);return;}
    var d=doelData(key);
    if(val&&val!=='null'&&val!==null&&String(val).trim()!==''&&!(d[key]||'').trim()){
      d[key]=String(val);
      if(rawVeldNaam){
        if(!S._docSource)S._docSource={};S._docSource[key]=currentDocNaam;S._docJaar[key]=docJaar;S._docSoort[key]=docSoort;
        var frag=(velden._bron_fragmenten||{})[rawVeldNaam];
        if(frag){if(!S._docFragment)S._docFragment={};S._docFragment[key]=frag;}
      }
    }
  }
  function applyOrConflict(key, val, label, rawVeldNaam, jaarVeld) {
    if(historischGeblokkeerd(key)){if(val&&val!=='null'&&String(val).trim()!=='')progAfgewezen(key,val);return;}
    var veldJaar = jaarVeld || docJaar;
    if(!val||val==='null'||val===null||String(val).trim()==='')return;
    var d=doelData(key);
    var newVal=String(val);
    var existing=(d[key]||'').trim();
    function zetFragment(){
      if(!rawVeldNaam)return;
      var frag=(velden._bron_fragmenten||{})[rawVeldNaam];
      if(frag){if(!S._docFragment)S._docFragment={};S._docFragment[key]=frag;}
    }
    if(!existing){d[key]=newVal;if(!S._docSource)S._docSource={};S._docSource[key]=currentDocNaam;S._docJaar[key]=veldJaar;S._docSoort[key]=docSoort;zetFragment();return;}
    if(veldWaardeGelijk(key,existing,newVal)){ // KVM-005: bedragvelden op getalwaarde ("1250000" = "€ 1.250.000")
      // #73: zelfde waarde uit een hogere bron (bijv. de jaarrekening bevestigt een tussentijds cijfer): herkomst bijwerken.
      var rangNu=DOC_SOORT_RANG[S._docSoort[key]]; if(rangNu===undefined)rangNu=-1;
      if((DOC_SOORT_RANG[docSoort]||0)>rangNu&&S._docSource&&S._docSource[key]){S._docSource[key]=currentDocNaam;S._docJaar[key]=veldJaar;S._docSoort[key]=docSoort;zetFragment();}
      return;
    }
    if(forceOverwrite){d[key]=newVal;if(!S._docSource)S._docSource={};S._docSource[key]=currentDocNaam;S._docJaar[key]=veldJaar;S._docSoort[key]=docSoort;zetFragment();return;}
    // Zelfde document dat dit veld eerder al zette (bijv. herverwerking) — gewoon bijwerken, geen conflict.
    // Bij een groepsdocument geldt dat niet voor de bedragvelden: daar kan intussen een bruto som staan.
    if(!strikt(key)&&S._docSource&&S._docSource[key]===currentDocNaam){d[key]=newVal;S._docJaar[key]=veldJaar;S._docSoort[key]=docSoort;return;}
    // Andere waarde dan wat er al stond — altijd laten kiezen, ook als het huidige veld zelf
    // automatisch is ingevuld door een ander document. Stilzwijgend overschrijven leidde ertoe dat
    // een later document (bijv. van een ander bedrijfsonderdeel) correcte cijfers ongemerkt verving.
    if(!S._conflicts)S._conflicts=[];
    // 'doel' legt de daadwerkelijke opslag-bucket vast (S.data, S._groepData of een specifieke
    // S.dataPerEntiteit[x], al naar gelang welke actief was tijdens deze extractie) — niet later
    // opnieuw via S.data aanroepen bij het toepassen van de keuze: autoFillFromExtraction zet S.data
    // ondertussen alweer terug naar de oorspronkelijke formuliercontext, dus "S.data[key]=..." bij het
    // toepassen schreef de keuze soms in de verkeerde (groeps- i.p.v. entiteit-)bucket.
    // huidigJaar = boekjaar van het document dat de bestaande waarde zette; nieuwJaar = boekjaar van
    // dit document. De dialoog toont ze zodat duidelijk is waar elke waarde betrekking op heeft.
    var conflict={key:key,label:label,huidig:existing,nieuw:newVal,bron:currentDocNaam,doel:d,huidigJaar:(S._docJaar&&S._docJaar[key])||null,nieuwJaar:veldJaar,
      // #73: documentsoort van beide bronnen; de dialoog beveelt de hoogste bron aan, maar de gebruiker kiest.
      huidigSoort:(S._docSource&&S._docSource[key])?(S._docSoort[key]||'onbekend'):((S._userEdited&&S._userEdited[key])?'handmatig':null),nieuwSoort:docSoort,nieuwBronJaar:veldJaar};
    // Groepsdocument: de keuze wordt na afloop in de groepsrij vastgelegd; een bestaande bruto som heet zo.
    if(groepsdoc){
      conflict.groepsdocument=true;
      if(S._groepAuto&&S._groepAuto[key]!==undefined&&veldWaardeGelijk(key,S._groepAuto[key],existing))conflict.huidigBron='bruto berekende som van de entiteiten';
    }
    S._conflicts.push(conflict);
    if(!S._pendingConflicts)S._pendingConflicts={};
    S._pendingConflicts[key]=newVal;
  }
  if(faseId==='financieel'){
    if(!S._opy)S._opy={};
    // #73 punt 8: handmatige correcties in omzet1/2/3 per boekjaar vastleggen vóórdat documentcijfers S._opy bijwerken,
    // zodat een correctie bij het opschuiven van het jaarvenster met haar eigen jaar meeverhuist (nooit stil verloren).
    var opyHandmatig={};
    ['omzet1','omzet2','omzet3'].forEach(function(sl){
      var k='financieel_'+sl,j=(S._opySlotJaar||{})[sl],v=(doelData(k)[k]||'').trim();
      if(j!==undefined&&v&&S._userEdited&&S._userEdited[k])opyHandmatig[String(j)]=v;
    });
    var opy=velden.omzet_per_jaar;
    if(opy&&typeof opy==='object'){
      Object.keys(opy).forEach(function(jaar){
        var v=opy[jaar],j=Number(jaar);
        if(v&&v!=='null'&&v!==null&&!isNaN(j)&&j>1990&&j<2100){S._opy[String(j)]=v;if(!S._opyBron)S._opyBron={};S._opyBron[String(j)]={doc:currentDocNaam,soort:docSoort};}
      });
    }
    if(velden.omzet&&velden.omzet!=='null'&&velden.boekjaar&&!isNaN(Number(velden.boekjaar))){velden.omzet=cleanGetal(velden.omzet);
      var bj=String(Number(velden.boekjaar));
      // Altijd bijwerken (niet alleen als nog leeg) — anders werd een tweede document dat een
      // ANDERE waarde voor hetzelfde boekjaar aanlevert stilzwijgend genegeerd, vóórdat het
      // hieronder ooit als conflict aan de gebruiker kon worden voorgelegd. Gevonden 24 juli 2026.
      S._opy[bj]=velden.omzet;if(!S._opyBron)S._opyBron={};S._opyBron[bj]={doc:currentDocNaam,soort:docSoort};
    }
    var yrs=Object.keys(S._opy).map(Number).filter(function(j){return!isNaN(j)&&j>1990&&j<2100;}).sort(function(a,b){return a-b;});
    // #73: een prognose-/afgeleid document voegt geen jaren toe; het jaarvenster dan niet opnieuw toepassen (anders zou
    // de centrale grens bestaande historische cijfers als 'prognose' registreren).
    if(yrs.length&&!geenHistorie){
      // Meest recente 3 jaar op omzet1/2/3. LET OP: welk boekjaar in welk vak (jaar1/2/3) hoort,
      // schuift op zodra een nieuwer jaar binnenkomt (bijv. 2025 duwt 2023 uit het venster van
      // jaar3 naar jaar2). Dat opschuiven is GEEN inhoudelijk conflict — het is dezelfde,
      // eerder al geaccepteerde waarde die nu correct onder een ander vaknaam hoort. Alleen
      // wanneer hetzelfde boekjaar een ANDERE waarde krijgt (twee documenten die het niet eens
      // zijn over bijv. 2024) is het een echt conflict en moet de gebruiker kiezen. S._opySlotJaar
      // onthoudt welk boekjaar er momenteel in elk vak zit om dit onderscheid te maken. Vóór deze
      // fix werd bij elke venster-verschuiving stilzwijgend een vals conflict opgeworpen tussen
      // twee verschillende boekjaren, met een misleidend jaartal in het label. Gevonden 24 juli 2026.
      if(!S._opySlotJaar)S._opySlotJaar={};
      var toFill=yrs.slice(-3);
      var allFlds=['omzet1','omzet2','omzet3'];
      var usedFlds=allFlds.slice(3-toFill.length);
      var fldLabel=['Jaaromzet jaar 1 (oudste)','Jaaromzet jaar 2','Jaaromzet jaar 3 (meest recent)'];
      var labelOffset=3-toFill.length;
      toFill.forEach(function(yr,i){
        var w=S._opy[String(yr)];if(!w)return;
        var slot=usedFlds[i],slotKey='financieel_'+slot,prevJaar=S._opySlotJaar[slot];
        // Groepsdocument: alleen opschuiven als het vak nog het eerdere documentcijfer bevat; staat er
        // intussen iets anders (bv. een bruto som), dan is het een keuze (applyOrConflict hieronder).
        var slotBestaand=strikt(slotKey)?(doelData(slotKey)[slotKey]||'').trim():'';
        var slotAnders=!!slotBestaand&&prevJaar!==undefined&&!veldWaardeGelijk(slotKey,slotBestaand,S._opy[String(prevJaar)]||'');
        if(prevJaar!==undefined&&String(prevJaar)!==String(yr)&&!slotAnders){
          // Venster is opgeschoven: dit vak stelt nu een ander boekjaar voor dan voorheen —
          // geen gebruikersconflict, gewoon bijwerken.
          var d=doelData(slotKey);
          var hw=opyHandmatig[String(yr)];
          if(hw){
            // Handmatige correctie voor dit jaar verhuist mee; wijkt het document af, dan kiest de gebruiker.
            d[slotKey]=hw;if(!S._userEdited)S._userEdited={};S._userEdited[slotKey]=true;
            if(S._docSource)delete S._docSource[slotKey];if(S._docSoort)delete S._docSoort[slotKey];S._docJaar[slotKey]=String(yr);
            S._opySlotJaar[slot]=yr;
            if(String(w)!==hw&&(S._opyBron||{})[String(yr)]&&S._opyBron[String(yr)].doc===currentDocNaam)applyOrConflict(slotKey,String(w),fldLabel[labelOffset+i]+' ('+yr+')',undefined,String(yr));
          }else{
          d[slotKey]=String(w);
          if(S._userEdited)delete S._userEdited[slotKey];
          if(!S._docSource)S._docSource={};var ob=(S._opyBron||{})[String(yr)]||{doc:currentDocNaam,soort:docSoort};S._docSource[slotKey]=ob.doc;S._docJaar[slotKey]=String(yr);S._docSoort[slotKey]=ob.soort;
          S._opySlotJaar[slot]=yr;
          }
        }else{
          applyOrConflict(slotKey,String(w),fldLabel[labelOffset+i]+' ('+yr+')',undefined,String(yr));
          S._opySlotJaar[slot]=yr;
        }
      });
    }
    if(!S._epy)S._epy={};
    var ev=velden.ebitda_pct;
    if(ev&&ev!=='null'&&ev!==null){
      var ej=velden.boekjaar?String(Number(velden.boekjaar)):'0';
      if(!S._epy[ej])S._epy[ej]=ev;
      var eys=Object.keys(S._epy).map(Number).filter(function(j){return!isNaN(j);}).sort(function(a,b){return b-a;});
      if(eys.length)applyOrConflict('financieel_ebitdaMarge',S._epy[String(eys[0])],'EBITDA-marge jaar 3 — percentage van omzet (%)');
    }
    if(velden.ohw&&velden.ohw!=='null')applyOrConflict('financieel_wip',cleanGetal(velden.ohw),'Onderhanden werk / OHW','ohw');
    if(velden.debiteuren&&velden.debiteuren!=='null')applyOrConflict('financieel_debiteuren',cleanGetal(velden.debiteuren),'Debiteuren totaal','debiteuren');
    // Herkomst+brontekstfragment gekoppeld voor de belangrijkste financiële cijfervelden (zie
    // toelichting bij setIfEmpty) — bij een OR-keten (bijv. resultaat||afgeleid) alleen de eerste
    // (meest voorkomende) AI-veldnaam als rawVeldNaam, dus geen fragment bij de fallback-synoniemen.
    setIfEmpty('financieel_ebitdaNorm',cleanGetal(velden.resultaat),'resultaat');
    setIfEmpty('financieel_ebitda',cleanGetal(velden.ebitda_abs),'ebitda_abs');
    setIfEmpty('financieel_omzetJaarwerk',velden.omzet_jaarwerk_pct);
    setIfEmpty('financieel_omzetAdvies',velden.omzet_advies_pct);
    setIfEmpty('financieel_omzetLoon',velden.omzet_loon_pct);
    setIfEmpty('financieel_omzetFiscaal',velden.omzet_fiscaal_pct);
    setIfEmpty('financieel_omzetOverig',velden.omzet_overig_pct);
    setIfEmpty('financieel_omzetYTD',cleanGetal(velden.omzet_ytd||velden.ytd_omzet||velden.omzet_huidig_jaar),'omzet_ytd');
    setIfEmpty('financieel_debiteurenOud',velden.debiteuren_oud||velden.debiteuren_90_dagen||velden.old_debiteuren_pct,'debiteuren_oud');
    setIfEmpty('financieel_declarab',velden.declarabiliteit||velden.declarab_pct);
    setIfEmpty('financieel_partnerBel',velden.partnerbeloning||velden.partner_beloning||velden.beloning_partners,'partnerbeloning');
    setIfEmpty('financieel_kostenPersoneel',velden.kosten_personeel_pct);
    setIfEmpty('financieel_kostenHuisvesting',velden.kosten_huisvesting_pct);
    setIfEmpty('financieel_kostenIT',velden.kosten_it_pct);
    setIfEmpty('financieel_kostenMarketing',velden.kosten_marketing_pct);
    setIfEmpty('financieel_kostenOverig',velden.kosten_overig_pct);
  }
  if(true){
    setIfEmpty('partner_fte',velden.fte||velden.personeel_fte);
    setIfEmpty('partner_aantalP',velden.aantal_partners||velden.partners);
    setIfEmpty('partner_gemLeeftijd',velden.gem_leeftijd_partners||velden.leeftijd_partners);
    setIfEmpty('partner_omzetPerP',velden.omzet_per_partner);
    setIfEmpty('partner_pensioenP',velden.pensioen_partners||velden.partners_pensioen);
    setIfEmpty('partner_verloop',velden.personeelsverloop||velden.verloop_pct);
    setIfEmpty('partner_vacatures',velden.vacatures||velden.openstaande_vacatures);
    setIfEmpty('partner_raAa',velden.ra_aa_opleiding||velden.accountants_opleiding);
    setIfEmpty('partner_opvolging',velden.opvolgingskandidaat||velden.opvolging);
    setIfEmpty('partner_verandering',velden.veranderbereidheid||velden.bereidheid_verandering);
    // Management-/directie-diepte (30 aug 2026) — geldt voor alle 4 sectorprofielen. De AI-
    // schemasleutels tweede_echelon / key_person_afhankelijkheid / management_retentie moeten nog aan
    // het backend-extractieschema worden toegevoegd (stap 2, backend-repo); tot dan blijven deze
    // regels een geldige maar inactieve koppeling — precies zoals bij de mkb-uitbreiding van 20 aug.
    setIfEmpty('partner_tweedeEchelon',velden.tweede_echelon||velden.managementlaag||velden.tweede_echelon_management);
    setIfEmpty('partner_keyPersonAfhank',velden.key_person_afhankelijkheid||velden.key_person_pct||velden.sleutelpersoon_afhankelijkheid_pct);
    setIfEmpty('partner_mgmtRetentie',velden.management_retentie||velden.retentieafspraken_management||velden.aanblijfafspraken_management);
    setIfEmpty('partner_pContract',velden.partnerovereenkomsten||velden.partner_contract);
    setIfEmpty('partner_eigendomsStructuur',velden.eigendomsstructuur||velden.aandeelhoudersstructuur);
  }
  if(true){
    setIfEmpty('commercieel_aantalKlanten',velden.aantal_klanten||velden.actieve_klanten);
    setIfEmpty('commercieel_churn',velden.churn||velden.klantverloop||velden.churn_pct);
    setIfEmpty('commercieel_klantduur',velden.klantduur||velden.gem_klantduur||velden.gemiddelde_klantduur);
    setIfEmpty('commercieel_top1pct',velden.grootste_klant_pct||velden.top1_pct||velden.top_klant_pct);
    setIfEmpty('commercieel_top10pct',velden.top10_pct||velden.top10_klanten_pct);
    setIfEmpty('commercieel_recurring',velden.recurring||velden.recurring_pct||velden.abonnements_omzet);
    setIfEmpty('commercieel_crossSell',velden.cross_sell||velden.crosssell_pct);
    setIfEmpty('commercieel_nieuw',velden.nieuwe_klanten||velden.klanten_nieuw);
    setIfEmpty('commercieel_verlies',velden.verloren_klanten||velden.klanten_verlies);
  }
  if(true){
    setIfEmpty('compliance_nba',velden.nba_status||velden.nba||velden.nba_inschrijving);
    setIfEmpty('compliance_afm',velden.afm_vergunning||velden.afm||velden.vergunning);
    setIfEmpty('compliance_toetsDatum',velden.kwaliteitstoetsing_jaar||velden.toetsing_datum||velden.laatste_toetsing);
    setIfEmpty('compliance_toetsOordeel',velden.kwaliteitstoetsing_oordeel||velden.toetsing_oordeel||velden.oordeel_toetsing);
    setIfEmpty('compliance_tuchtzaken',velden.tuchtzaken||velden.lopende_tuchtzaken);
    setIfEmpty('compliance_claims',velden.claims||velden.civiele_claims);
    setIfEmpty('compliance_wwft',velden.wwft||velden.wwft_procedures||velden.wwft_status);
    setIfEmpty('compliance_incidenten',velden.integriteitsincidenten||velden.incidenten);
  }
  if(true){
    setIfEmpty('it_software',velden.software_primair||velden.primaire_software||velden.software);
    setIfEmpty('it_softwareOverig',velden.overige_systemen||velden.software_overig||velden.systemen);
    setIfEmpty('it_autoGraad',velden.automatiseringsgraad||velden.automgraad||velden.automatisering_pct);
    setIfEmpty('it_ai',velden.ai_tooling||velden.ai_gebruik||velden.ai_tools);
    setIfEmpty('it_itKosten',velden.it_kosten||velden.it_kosten_pct||velden.kosten_it_pct);
    setIfEmpty('it_security',velden.cybersecurity||velden.security_status||velden.beveiliging);
    setIfEmpty('it_itRisico',velden.it_risicos||velden.bekende_risicos||velden.it_risico);
  }
  if(true){
    setIfEmpty('juridisch_rechtsvorm',velden.rechtsvorm||velden.rechtsvorm_en);
    setIfEmpty('juridisch_structuur',velden.aandeelhoudersstructuur||velden.structuur||velden.eigendomsstructuur);
    setIfEmpty('juridisch_huur',velden.huurcontract||velden.huur_looptijd||velden.huurcontract_looptijd);
    setIfEmpty('juridisch_vpb',velden.vpb_discussies||velden.vpb||velden.belastingdienst_discussies);
    setIfEmpty('juridisch_fiscaalRisico',velden.fiscale_risicos||velden.fiscaal_risico);
    setIfEmpty('juridisch_stak',velden.stak||velden.bijzondere_structuur);
    setIfEmpty('juridisch_overigeClaims',velden.claims||velden.garanties||velden.overige_claims);
    setIfEmpty('juridisch_lopendeClaims',velden.claims||velden.lopende_claims||velden.geschillen);
    setIfEmpty('juridisch_lease',velden.leaseverplichtingen||velden.lease||velden.lease_per_jaar);
  }
  if(true){
    setIfEmpty('strategisch_marktpos',velden.marktpositie||velden.marktpos||velden.regio);
    setIfEmpty('strategisch_niche',velden.niche||velden.specialisme||velden.niche_specialisme);
    setIfEmpty('strategisch_concurrenten',velden.concurrenten||velden.belangrijkste_concurrenten);
    setIfEmpty('strategisch_aiImpact',velden.ai_impact||velden.impact_ai||velden.ai_dienstenmix);
    setIfEmpty('strategisch_cultuurFit',velden.cultuur||velden.cultuuromschrijving||velden.cultuurfit);
    var vervolgstapVal = velden.vervolgstap||velden.gewenste_stap||velden.synergie;
    if(vervolgstapVal && typeof vervolgstapVal === 'string') {
      var blocked = ['aanleveren','csv','platte tekst','instructie','invullen','upload','bestand'];
      var isBlocked = blocked.some(function(b){ return vervolgstapVal.toLowerCase().indexOf(b) !== -1; });
      if(!isBlocked) setIfEmpty('strategisch_synergie', vervolgstapVal);
    }
    setIfEmpty('strategisch_tijdlijn',velden.tijdlijn||velden.gewenste_tijdlijn||velden.closing_datum);
  }
  // Sectorspecifieke extractievelden (MKB/Zorg/IT — zie SECTOR_EXTRACTIE_EXTRA in de worker).
  // Altijd proberen te mappen: bij een andere sector bestaat het doelveld simpelweg niet in het
  // profiel en heeft setIfEmpty geen effect; onschadelijk om dit sectoronafhankelijk te draaien.
  if(true){
    // MKB
    setIfEmpty('financieel_brutomarge',velden.brutomarge_pct);
    setIfEmpty('financieel_dgaSalaris',cleanGetal(velden.dga_salaris));
    setIfEmpty('financieel_voorraad',cleanGetal(velden.voorraadwaarde));
    setIfEmpty('commercieel_top10Leveranciers',velden.top10_leveranciers_pct);
    setIfEmpty('commercieel_locaties',velden.aantal_locaties);
    setIfEmpty('it_ecommerce',velden.ecommerce_platform);
    // MKB — 20 augustus 2026: de 3 sleutels hierboven bestonden al in het AI-schema maar hadden
    // geen setIfEmpty-regel (dode koppeling — AI werd gevraagd het te extraheren, resultaat werd
    // nergens opgeslagen), plus ~41 nieuwe sleutels voor velden die eerder helemaal geen
    // extractiepad hadden. Zie backend worker/02-config-constanten.js SECTOR_EXTRACTIE_EXTRA.mkb
    // voor de bijbehorende AI-schemasleutels. Gevonden tijdens het bouwen van het mkb-testpakket
    // (Testdocumenten-standaard, CLAUDE.md) — was daarvoor onopgemerkt (geen effect op bestaande
    // klanttrajecten, alleen extra velden bleven leeg die nu wél gevuld kunnen worden).
    setIfEmpty('commercieel_seizoen',velden.seizoensgevoeligheid);
    setIfEmpty('partner_eigenaarAfhank',velden.eigenaar_afhankelijkheid);
    setIfEmpty('partner_sleutelpersonen',velden.sleutelpersonen_risico);
    setIfEmpty('strategisch_groeipotentieel',velden.groeimogelijkheden);
    setIfEmpty('compliance_vergunningen',velden.bedrijfsvergunningen);
    setIfEmpty('compliance_huurOverdraagbaar',velden.huur_overdraagbaar);
    setIfEmpty('financieel_normalisatie',velden.normalisaties_omschrijving);
    setIfEmpty('financieel_orderportefeuille',velden.orderportefeuille_pipeline);
    setIfEmpty('commercieel_orderPortefeuille',velden.orderportefeuille_pipeline);
    setIfEmpty('financieel_forecast',cleanGetal(velden.omzetforecast));
    setIfEmpty('financieel_voorraadomzet',velden.voorraadomzetsnelheid);
    setIfEmpty('financieel_crediteuren',cleanGetal(velden.crediteuren));
    setIfEmpty('financieel_nwcAnalyse',velden.nwc_analyse);
    setIfEmpty('financieel_capexHistorie',velden.capex_historie);
    setIfEmpty('financieel_eigVermoeden',cleanGetal(velden.eigen_vermogen));
    setIfEmpty('financieel_resultaat',cleanGetal(velden.nettoresultaat_na_belasting));
    setIfEmpty('financieel_balansTotaal',cleanGetal(velden.balanstotaal));
    setIfEmpty('financieel_liquideMiddelen',cleanGetal(velden.liquide_middelen));
    setIfEmpty('financieel_kortlopendeSchulden',cleanGetal(velden.kortlopende_schulden));
    setIfEmpty('financieel_langlopendeSchulden',cleanGetal(velden.langlopende_schulden));
    setIfEmpty('financieel_rentelasten',cleanGetal(velden.rentelasten));
    setIfEmpty('financieel_aflossingVerplicht',cleanGetal(velden.aflossingsverplichting));
    setIfEmpty('financieel_kostenInkoop',velden.kosten_inkoop_pct);
    setIfEmpty('commercieel_online',velden.online_omzet_pct);
    setIfEmpty('commercieel_omzetPerKlant',cleanGetal(velden.omzet_per_klant));
    setIfEmpty('commercieel_productmix',velden.productmix);
    setIfEmpty('commercieel_leveranciersAfhank',velden.leveranciers_afhankelijkheid);
    setIfEmpty('commercieel_marktaandeel',velden.marktaandeel);
    setIfEmpty('commercieel_schaalbaarheid',velden.schaalbaarheid_operationeel);
    setIfEmpty('strategisch_schaalbaarheid',velden.schaalbaarheid_operationeel);
    setIfEmpty('partner_organogram',velden.organogram_structuur);
    setIfEmpty('partner_parttime',velden.parttime_pct);
    setIfEmpty('partner_cao',velden.cao_van_toepassing);
    setIfEmpty('partner_vakkennis',velden.specifieke_vakkennis);
    setIfEmpty('partner_pensioenReg',velden.pensioenregeling);
    setIfEmpty('compliance_certificeringen',velden.kwaliteitscertificaten);
    setIfEmpty('compliance_nvwa',velden.nvwa_status);
    setIfEmpty('compliance_haccpKeuken',velden.haccp_voedselveiligheid);
    setIfEmpty('compliance_milieu',velden.milieuvergunning);
    setIfEmpty('compliance_ip',velden.intellectueel_eigendom);
    setIfEmpty('it_licentiesOverdraagbaar',velden.licenties_overdraagbaar);
    setIfEmpty('it_avg',velden.avg_compliance_status);
    setIfEmpty('juridisch_leveranciers',velden.leverancierscontracten);
    setIfEmpty('juridisch_changeControl',velden.change_of_control_clausules);
    setIfEmpty('juridisch_taxDD',velden.tax_dd_omschrijving);
    setIfEmpty('juridisch_vastgoed',velden.vastgoed_omschrijving);
    setIfEmpty('strategisch_risicoFactoren',velden.risicofactoren);
    setIfEmpty('strategisch_dealStructuur',velden.deal_structuur_voorkeur);
    // Aanvulling na de eerste live-test van het mkb-testpakket (20 aug 2026, 3 trajecten,
    // 93-94/97 velden automatisch gevuld): deze 3 velden bleven bij alle 3 testcases leeg omdat
    // de hergebruikte accountancy-sleutel (partnerovereenkomsten/tuchtzaken/aantal_klanten) een
    // ander begrip dekt dan het mkb-veld — de AI vulde deze dan ook terecht niet in i.p.v. te
    // gokken. Dedicated mkb-sleutels toegevoegd (zie backend SECTOR_EXTRACTIE_EXTRA.mkb), als
    // fallback zodat bestaand gedrag voor andere sectoren ongewijzigd blijft.
    setIfEmpty('partner_pContract',velden.arbeidscontracten_status);
    setIfEmpty('compliance_tuchtzaken',velden.lopende_juridische_procedures);
    setIfEmpty('commercieel_aantalKlanten',velden.aantal_klanten_mkb);
    // Zorg
    setIfEmpty('financieel_zorgverzekeraars',velden.omzet_per_financieringsstroom);
    setIfEmpty('financieel_bezettingsgraad',velden.bezettingsgraad_pct);
    setIfEmpty('commercieel_aantalPatient',velden.aantal_patienten);
    setIfEmpty('commercieel_wachttijd',velden.wachttijd_nieuwe_patienten);
    setIfEmpty('commercieel_specialisaties',velden.specialisaties);
    setIfEmpty('partner_bigRegistraties',velden.big_registraties_status||(velden.big_registraties_aantal?velden.big_registraties_aantal+' geregistreerd':null));
    setIfEmpty('partner_zzpAandeel',velden.zzp_aandeel_pct);
    setIfEmpty('partner_ziekteverzuim',velden.ziekteverzuim_pct);
    setIfEmpty('compliance_igj',velden.igj_inspectie);
    setIfEmpty('compliance_nza',velden.nza_registratie);
    setIfEmpty('it_epd',velden.epd_systeem);
    setIfEmpty('it_gegevensmigratie',velden.epd_overdraagbaarheid);
    setIfEmpty('juridisch_goodwill',velden.goodwill_afspraken);
    setIfEmpty('juridisch_zorgcontracten',velden.zorgverzekeraar_contracten);
    // IT & Software
    setIfEmpty('financieel_arr',cleanGetal(velden.arr));
    setIfEmpty('financieel_churnMrr',velden.mrr_churn_pct);
    setIfEmpty('commercieel_productMaturity',velden.product_status);
    setIfEmpty('commercieel_techDebt',velden.technische_schuld);
    setIfEmpty('partner_devFte',velden.dev_fte);
    setIfEmpty('partner_ipOwnership',velden.ip_eigendom);
    setIfEmpty('compliance_avg',velden.avg_compliance);
    setIfEmpty('compliance_pentest',velden.laatste_pentest_jaar);
    setIfEmpty('compliance_incidenten',velden.security_incidenten);
    setIfEmpty('compliance_licenties',velden.open_source_licenties);
    setIfEmpty('it_techStack',velden.tech_stack);
    setIfEmpty('it_hosting',velden.hosting_provider);
    setIfEmpty('it_schaalbaarheid',velden.schaalbaarheid_architectuur);
    setIfEmpty('juridisch_ipRegistraties',velden.ip_registraties);
    setIfEmpty('juridisch_klantcontracten',velden.klantcontracten_looptijd);
    setIfEmpty('strategisch_groei',velden.groeimotor);
    // P2-65 (25 sep 2026, architectuurcorrectie): deze functie is sectoronafhankelijk — de 7
    // financieel_resultaat/balansTotaal/liquideMiddelen/kortlopendeSchulden/langlopendeSchulden/
    // rentelasten/aflossingVerplicht-regels hierboven (bij mkb toegevoegd) draaien al onvoorwaardelijk
    // voor ELKE sector. Alleen het veld-ID voor "eigen vermogen" verschilt per sector (eigVermoeden
    // hierboven voor mkb/bouw/transport/handel/consultancy/verhuizingen, eigenVermogen hieronder voor
    // accountancy/zorg/itsoftware) — dat is dus de enige regel die hier nog apart hoeft te staan.
    // (Eerder per sector letterlijk gedupliceerd; opgeruimd toen dat de derde bijna-identieke kopie
    // dreigde te worden — zie de gedeelde BALANS_FASE2_VELDEN-constante in de backend.)
    setIfEmpty('financieel_eigenVermogen',cleanGetal(velden.eigen_vermogen));
    // P2-65 (25 sep 2026): ISO/SOC2/NEN7510-certificering (itsoftware, compliance_iso — apart gemeld
    // in dezelfde bevinding, los van de balansvelden hierboven).
    setIfEmpty('compliance_iso',velden.iso_certificering);
  }
}

async function consolideerAnalyse(faseId){
  var docs=getDocsForFase(faseId);if(!docs.length)return;
  var f=FASES.find(function(x){return x.id===faseId;});if(!f)return;
  var gc={};
  docs.forEach(function(d){
    if(!d.velden)return;
    Object.keys(d.velden).forEach(function(k){var v=d.velden[k];if(v&&v!=='null'&&v!==null&&!gc[k])gc[k]=v;});
    if(d.velden.omzet_per_jaar&&typeof d.velden.omzet_per_jaar==='object'){
      if(!gc.omzet_per_jaar)gc.omzet_per_jaar={};
      Object.keys(d.velden.omzet_per_jaar).forEach(function(jr){var v=d.velden.omzet_per_jaar[jr];if(v&&v!=='null'&&!gc.omzet_per_jaar[jr])gc.omzet_per_jaar[jr]=v;});
    }
  });
  autoFillFromExtraction(faseId,gc);
  S.aiLoading[faseId]=true;renderApp();
  var lines=[];f.dataFields.forEach(function(df){var v=S.data[f.id+'_'+df.id];if(v&&!df.header)lines.push(df.label+': '+v);});
  var analyses=docs.map(function(d,i){return 'Doc '+(i+1)+': '+d.naam+'\n'+(d.analyse||'');}).join('\n---\n');
  try{
    // P1-IP-4 (27 sep 2026): instructietekst + AI-aanroep verhuisd naar worker/19-info-fases.js
    // (/mna/analyse/consolideer/genereer) — hier alleen nog de eigen, al zichtbare DD-velden en
    // documentanalyses als data, geauthenticeerd via S.code (rolVanCode, zelfde model als /mna/save).
    var resp=await fetchMetTimeout(WORKER+'/mna/analyse/consolideer/genereer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:S.code,faseTitel:f.title,dataLines:lines,analyses:analyses,kantoorNaam:S.traject&&S.traject.kantoor_naam})},60000);
    if(!resp.ok)throw new Error('HTTP '+resp.status);
    var rd=await resp.json();
    if(!rd.ok||!rd.tekst)throw new Error(rd.error||'Leeg antwoord');
    S.aiTexts[faseId]=rd.tekst;
  }catch(e){S.aiTexts[faseId]='__ERROR__';}
  S.aiLoading[faseId]=false;renderApp();
}

async function deleteDocument(docId, faseId) {
  Object.keys(DOCS).forEach(function(fid){
    DOCS[fid]=DOCS[fid].filter(function(d){return d.id!==docId;});
  });
  renderApp();
  fetch(WORKER+'/mna/document/delete/'+docId+'?code='+encodeURIComponent(S.code||''),{method:'POST'}).catch(function(){});
}

// Extractiewaarschuwingen bij upload (productpunt 35): zelfde opmaak als vroeger, elke melding ge-escaped.
function aandachtspuntenHtml(doc) {
  var msgs = doc && Array.isArray(doc.aandachtspunten) ? doc.aandachtspunten : [];
  if (!msgs.length) return '';
  return '<div style="flex-basis:100%"><div style="background:var(--gold-bg);border:1px solid var(--gold);border-radius:6px;padding:.75rem;margin:.5rem 0">'
    +'<div style="font-size:11px;font-weight:600;color:var(--gold-dark);margin-bottom:.4rem">⚠ Aandachtspunten bij '+esc(doc.naam)+'</div>'
    +msgs.map(function(m){return '<div style="font-size:12px;color:var(--gold-dark);padding:2px 0">• '+esc(m)+'</div>';}).join('')
    +'</div></div>';
}

function renderDocumentSectie(faseId) {
  if(isKoper()) return '';
  var docs = getDocsForFase(faseId);
  var isReadOnly = (S.traject && S.traject.status === 'vergrendeld');
  // Fase Financieel is voor de begeleider read-only (12 sep 2026) — anders kon een document-upload
  // (met AI-extractie naar dezelfde velden) de invoerveld-blokkade omzeilen.
  var financieelGeblokkeerdVoorBegeleider = false; // B-FIN (Marcel 18-12-2026): de adviseur uploadt ook in Financieel

  // Compacte upload knop
  var uploadHtml = '';
  if (!isReadOnly && !financieelGeblokkeerdVoorBegeleider) {
    var entiteitKiezer = '';
    if (S._entiteiten && S._entiteiten.length) {
      entiteitKiezer = '<select id="entiteit-select-'+faseId+'" style="font-size:11px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:5px 8px">'
        + '<option value="">Automatisch herkennen</option>'
        + '<option value="__GROEP__">Groep (geconsolideerd document)</option>'
        + S._entiteiten.map(function(e){return '<option value="'+esc(e.id)+'">'+esc(e.naam)+'</option>';}).join('')
        + '</select>';
    }
    // Knopkleur: info-blauw zolang deze categorie nog openstaande post-LoI-velden heeft (Marcel,
    // 21 aug 2026: "sowieso moet het upload veld dan ook blauw zijn") — zelfde blauw als de
    // POST-LOI-badge op het overzichtsscherm en het checklistje in renderMain(), voor consistentie.
    var uploadKleur=(typeof isLoiGetekend==='function'&&isLoiGetekend()&&typeof faseHeeftOpenstaandeFase2Velden==='function'&&faseHeeftOpenstaandeFase2Velden(faseId))?'var(--info)':'var(--teal)';
    uploadHtml = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:.75rem;flex-wrap:wrap">'
      + '<label style="display:flex;align-items:center;gap:6px;background:'+uploadKleur+';color:#fff;font-family:IBM Plex Sans,sans-serif;font-size:12px;font-weight:600;padding:6px 14px;border-radius:var(--r);cursor:pointer">'
      + '&#128196; Document toevoegen'
      + '<input type="file" multiple accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.eml,.xml,.xbrl,.jpg,.jpeg,.png" style="display:none" onchange="var _inp=this;uploadDocumentenSequentieel(\''+faseId+'\',this.files).then(function(){_inp.value=\'\';});">'
      + '</label>'
      + (isTussen()&&typeof kvmIntakeOpen==='function'?'<button type="button" class="btn btn-ghost btn-sm" data-intake-open="1" onclick="kvmIntakeOpen()" title="Meerdere bestanden, een map of een ZIP in één keer toevoegen, met voorstel per bestand">Slimme dossierintake</button>'
      + (isTussen()&&typeof kvmOrgOpen==='function'?'<button type="button" class="btn btn-ghost btn-sm" data-org-open="1" onclick="kvmOrgOpen()" title="Organogram en groepsstructuur: wie houdt wat, wat telt mee in consolidatie en transactie">Organogram</button>':''):'')
      + entiteitKiezer
      + '<label style="display:flex;align-items:center;gap:5px;font-size:11px;color:var(--muted);cursor:pointer" title="Leest het document twee keer onafhankelijk met AI en vergelijkt de uitkomst. Komen de twee lezingen niet overeen, dan wordt u gevraagd de juiste waarde te kiezen. Kost meer en duurt langer — daarom standaard uit.">'
      + '<input type="checkbox" id="dubbele-check-'+faseId+'" style="margin:0" onchange="if(this.checked){var b=document.getElementById(\'bewijsstuk-alleen-'+faseId+'\');if(b)b.checked=false;}"> Extra controle (dubbele AI-analyse)'
      + '</label>'
      + '<label style="display:flex;align-items:center;gap:5px;font-size:11px;color:var(--muted);cursor:pointer" title="Slaat het document alleen op als bewijsstuk, zonder AI-analyse — handig als u de velden liever zelf invult en het document er alleen ter onderbouwing bij wilt hebben.">'
      + '<input type="checkbox" id="bewijsstuk-alleen-'+faseId+'" style="margin:0" onchange="if(this.checked){var d=document.getElementById(\'dubbele-check-'+faseId+'\');if(d)d.checked=false;}"> Alleen als bewijsstuk toevoegen (geen AI-analyse)'
      + '</label>'
      + '<div id="upload-status-'+faseId+'" style="font-size:11px;color:var(--muted)"></div>'
      + (typeof dclRenderPaneel === 'function' ? dclRenderPaneel(faseId, { rol: S.rol, code: S.code, vergrendeld: isReadOnly }) : '')
      + (faseId==='financieel'?'<div style="font-size:10px;color:var(--muted);flex-basis:100%">Ook een SBR/XBRL-jaarrekeningbestand kan hier geüpload worden — de officiële cijfers worden dan automatisch uitgelezen. Let op: bij kleine/middelgrote rechtspersonen bevat dit wettelijk geen apart omzetcijfer (pas vanaf brutomarge).</div>':'')
      + '</div>';
  }

  // Verwerkingsstatus (7 okt 2026): menselijke weergave van de serverstatus. Geen status = legacy,
  // verwerking onbekend → geen label (en geen succesclaim). Alleen PROCESSED is een geslaagde analyse.
  var STATUS_WEERGAVE = {
    PROCESSED: { tekst: 'Geanalyseerd', kleur: 'var(--teal)', bg: 'var(--teal-bg)' },
    STORED: { tekst: 'Opgeslagen, niet geanalyseerd', kleur: 'var(--muted)', bg: 'var(--panel)' },
    NEEDS_REVIEW: { tekst: 'Controle nodig', kleur: 'var(--gold-dark)', bg: 'var(--gold-bg)', rand: 'var(--gold)' },
    FAILED: { tekst: 'Mislukt', kleur: 'var(--red)', bg: 'var(--red-bg)', rand: 'var(--red)' },
    RECEIVED: { tekst: 'Ontvangen, verwerking niet afgerond', kleur: 'var(--gold-dark)', bg: 'var(--gold-bg)', rand: 'var(--gold)' },
    PROCESSING: { tekst: 'Verwerking niet afgerond', kleur: 'var(--gold-dark)', bg: 'var(--gold-bg)', rand: 'var(--gold)' }
  };

  // Lopende/afgeronde uploadreeks van deze fase (alleen van het eigen traject) en een mislukte lijstlading.
  var batchHtml = '';
  var wachtend = docs.filter(function(d){ return d.wachtrij && !d.gestart && !d.geannuleerd && d.traject_code === S.code; }).length;
  var reeks = S._uploadUitkomst && S._uploadUitkomst[faseId];
  if (reeks && reeks.code !== S.code) reeks = null;
  if ((reeks && reeks.bezig) || wachtend) {
    batchHtml = '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--muted);margin-bottom:.5rem">'
      + (reeks ? '<span>Uploadreeks: '+reeks.items.length+' van '+reeks.totaal+' bestand(en) afgerond.</span>' : '')
      + (wachtend ? '<button onclick="annuleerResterendeUploads(\''+faseId+'\')" title="Stopt alleen bestanden die nog niet zijn verstuurd; het bestand dat nu wordt verwerkt loopt door" style="background:none;border:1px solid var(--border2);color:var(--sub);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 8px">Annuleer resterende bestanden ('+wachtend+')</button>' : '')
      + '</div>';
  } else if (reeks && reeks.samenvatting) {
    batchHtml = '<div style="font-size:11px;color:var(--sub);background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:6px 8px;margin-bottom:.5rem">'
      + '<div style="display:flex;gap:6px;align-items:flex-start"><span style="flex:1;font-weight:600">'+esc(reeks.samenvatting)+'</span>'
      + '<button onclick="if(S._uploadUitkomst)delete S._uploadUitkomst[\''+faseId+'\'];renderApp();" title="Overzicht sluiten" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:10px;padding:0 2px">✕</button></div>'
      + reeks.items.map(function(x){ return '<div style="padding-top:2px">'+esc(x.naam)+': '+esc(x.tekst)+'</div>'; }).join('')
      + '</div>';
  }
  var laadFout = S._docsLaadFout && S._docsLaadFout[faseId];
  if (laadFout) {
    batchHtml += '<div style="font-size:11px;color:var(--red);background:var(--red-bg);border:1px solid var(--red);border-radius:var(--r);padding:6px 8px;margin-bottom:.5rem">'
      + esc(laadFout) + (docs.length ? ' De getoonde lijst kan verouderd zijn.' : '')
      + ' <button onclick="loadDocsForFase(\''+faseId+'\')" style="background:none;border:1px solid var(--red);color:var(--red);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">Opnieuw laden</button></div>';
  }

  // Documenten lijst — compact
  var docsHtml = '';
  if (docs.length) {
    docsHtml = '<div style="display:flex;flex-direction:column;gap:4px;margin-bottom:.75rem">';
    docsHtml += docs.map(function(doc) {
      var icon = doc.type && doc.type.includes('pdf') ? '📄' : (doc.naam && (doc.naam.endsWith('.xlsx')||doc.naam.endsWith('.xls')||doc.naam.endsWith('.csv'))) ? '📊' : '📃';
      if (doc.uploading) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:5px 8px;background:var(--card);border-radius:var(--r);border:1px solid var(--border)">'
          + '<div class="spin" style="border-color:var(--border2);border-top-color:var(--teal);width:11px;height:11px;flex-shrink:0"></div>'
          + '<span style="font-size:11px;color:var(--muted)">'+esc(doc.naam)+(doc.wachtrij && !doc.gestart ? ' — in wachtrij' : '')+'</span>'
          + '</div>';
      }
      var statusW = STATUS_WEERGAVE[doc.verwerking_status] || (doc.upload_mislukt ? STATUS_WEERGAVE.FAILED : null);
      if (doc.verworpen && !statusW) {
        return '<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;background:var(--red-bg);border-radius:var(--r);border:1px solid var(--red)">'
          + '<span style="font-size:11px">🚫</span>'
          + '<span style="font-size:11px;color:var(--red);flex:1">'+esc(doc.naam)+'</span>'
          + '<span style="font-size:10px;color:var(--red);font-style:italic">'+esc(doc.verworpen_reden||'verworpen')+'</span>'
          + '</div>';
      }
      var entNaamDoc = entiteitNaam(doc.entiteit_id);
      // Alleen een goed document (legacy, PROCESSED, STORED) kan aan een entiteit gekoppeld worden; van
      // een mislukt/te beoordelen document worden nooit gegevens verwerkt.
      var statusGoed = !doc.upload_mislukt && (!doc.verwerking_status || doc.verwerking_status === 'PROCESSED' || doc.verwerking_status === 'STORED');
      // Productpunt 6: een door de server bevestigde classificatie is gebonden aan de entiteit van de rij;
      // koppelen/ontkoppelen zou die ongeldig maken, dus dan geen koppel-UI en geen groepsniveau-badge.
      var klasDoc = doc.documentclassificatie || null;
      var klasHtml = typeof dclRenderWeergave === 'function' ? dclRenderWeergave(klasDoc, { entNaam: klasDoc && klasDoc.entiteit_id ? entiteitNaam(klasDoc.entiteit_id) : '', verwerkingFout: doc.verwerking_fout, toonOnbekend: faseId === 'financieel' }) : '';
      var toonKoppelenDoc = statusGoed && !isReadOnly && !klasDoc && S._entiteiten && S._entiteiten.length;
      var gokIdDoc = (toonKoppelenDoc && !doc.entiteit_id) ? gokEntiteitId((doc.velden||{}).entiteit_naam) : '';
      var geselecteerdDoc = doc.entiteit_id || gokIdDoc;
      // GOUDEN STANDAARD: bij onzekere entiteitsherkenning (AI noemde wél een bedrijfsnaam, maar die
      // matcht niet zeker/exact met precies één geregistreerde entiteit) is niets automatisch
      // verwerkt — herberekend uit de opgeslagen extractie (dus ook kloppend ná een pagina-herlaad,
      // niet afhankelijk van in-memory state van het moment van uploaden).
      // Productpunt 5: in deze sessie expliciet op groepsniveau verwerkt → geen "Handmatig koppelen" meer.
      var behoeftKoppelingDoc = toonKoppelenDoc && !doc.entiteit_id && !doc.groepsniveauVerwerkt && (doc.velden||{}).entiteit_naam && !gokEntiteitId((doc.velden||{}).entiteit_naam, true);
      var isBewijsstuk = doc.alleen_bewijsstuk || doc.methode === 'bewijsstuk';
      var bewijsstukBadgeDoc = isBewijsstuk ? ' <span style="font-size:9px;font-weight:600;color:var(--muted);background:var(--panel);border-radius:8px;padding:1px 6px;margin-left:2px" title="Alleen als onderbouwing toegevoegd, niet automatisch geanalyseerd — velden hieronder blijven ongewijzigd">&#128206; Bewijsstuk</span>' : '';
      var groepsniveauBadgeDoc = (toonKoppelenDoc && !doc.entiteit_id && !isBewijsstuk)
        ? (behoeftKoppelingDoc
          ? ' <span style="font-size:9px;font-weight:700;color:#fff;background:var(--gold);border-radius:8px;padding:1px 6px;margin-left:2px">&#9888; Handmatig koppelen</span>'
          : ' <span style="font-size:9px;font-weight:600;color:var(--muted);background:var(--panel);border-radius:8px;padding:1px 6px;margin-left:2px">Groepsniveau</span>')
        : '';
      // Bewijsstuk (STORED) heeft al het eigen label; elke andere bekende status krijgt een statuslabel.
      var toonStatusLabel = statusW && !(isBewijsstuk && doc.verwerking_status === 'STORED' && !doc.upload_mislukt);
      var statusBadgeDoc = toonStatusLabel ? ' <span style="font-size:9px;font-weight:700;color:'+statusW.kleur+';background:'+statusW.bg+';border-radius:8px;padding:1px 6px;margin-left:2px">'+esc(statusW.tekst)+'</span>' : '';
      var redenDoc = (statusW && doc.verwerking_reden) ? '<div style="flex-basis:100%;font-size:10px;color:'+statusW.kleur+';padding-left:19px">'+esc(doc.verwerking_reden)+'</div>' : '';
      // Downloadlink alleen als het bestand daadwerkelijk is opgeslagen (bestand_opgeslagen; ontbreekt
      // bij legacy-rijen → bestaande regel) én als dataroomdocument bewaard.
      var magDownloaden = doc.bewaard && doc.bestand_opgeslagen !== false;
      var randKleurDoc = (statusW && statusW.rand) || (behoeftKoppelingDoc ? 'var(--gold)' : 'var(--border)');
      var achtergrondDoc = (statusW && statusW.rand) ? statusW.bg : (behoeftKoppelingDoc ? 'var(--gold-bg)' : 'var(--card)');
      return '<div style="display:flex;align-items:center;gap:6px;padding:5px 8px;background:'+achtergrondDoc+';border-radius:var(--r);border:1px solid '+randKleurDoc+';flex-wrap:wrap">'
        + '<span style="font-size:13px">'+icon+'</span>'
        + '<span style="font-size:11px;color:'+(behoeftKoppelingDoc?'var(--head)':'var(--teal)')+';flex:1">'+(magDownloaden?'<a href="'+WORKER+'/mna/document/download/'+encodeURIComponent(doc.id)+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" style="color:'+(behoeftKoppelingDoc?'var(--head)':'var(--teal)')+';text-decoration:'+(behoeftKoppelingDoc?'underline':'none')+'">'+esc(doc.naam)+'</a>':esc(doc.naam))+statusBadgeDoc+(entNaamDoc?' <span style="font-size:9px;font-weight:600;color:var(--teal);background:var(--teal-bg);border-radius:8px;padding:1px 6px;margin-left:2px">'+esc(entNaamDoc)+'</span>':groepsniveauBadgeDoc)+bewijsstukBadgeDoc+((doc.versie||1)>1?' <span style="font-size:9px;font-weight:600;color:var(--muted);background:var(--panel);border-radius:8px;padding:1px 6px;margin-left:2px" title="Dit is versie '+(doc.versie||1)+' — vervangt een eerder geüpload document">v'+(doc.versie||1)+'</span>':'')+'</span>'
        + '<span style="font-size:10px;color:var(--muted)">'+kvmOmvang(doc.grootte)+'</span>'
        + (toonKoppelenDoc?'<select id="fd-ent-'+doc.id+'" style="font-size:10px;background:var(--panel);border:1px solid var(--border2);border-radius:var(--r);padding:2px 4px"><option value="">'+(doc.entiteit_id?'— Groepsniveau (ontkoppelen) —':'— Koppel aan entiteit —')+'</option>'+(behoeftKoppelingDoc?'<option value="__GROEP__">Groepsniveau (geconsolideerd)</option>':'')+S._entiteiten.map(function(e){return '<option value="'+esc(e.id)+'"'+(e.id===geselecteerdDoc?' selected':'')+'>'+esc(e.naam)+(e.id===gokIdDoc&&!doc.entiteit_id?' (AI-suggestie)':'')+'</option>';}).join('')+'</select><button onclick="koppelDocumentAanEntiteit(\''+doc.id+'\',\'fd-ent-\')" style="background:none;border:1px solid var(--teal);color:var(--teal);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">&#128279;</button>':'')
        + ((doc.heeft_eerdere_versies||(doc.versie||1)>1)?'<button onclick="toonVersieGeschiedenis(\''+doc.id+'\')" title="Eerdere versies bekijken" style="background:none;border:1px solid var(--border2);color:var(--muted);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">&#128337; Versies</button>':'')
        + ((!isReadOnly && typeof dclMagWijzigen==='function' && dclMagWijzigen(doc,{ rol:S.rol, code:S.code, faseId:faseId, vergrendeld:isReadOnly }))?'<button onclick="wijzigDocumentClassificatie(\''+faseId+'\',\''+doc.id+'\')" title="Classificatie van dit document wijzigen (de cijfers worden niet automatisch aangepast)" style="background:none;border:1px solid var(--border2);color:var(--muted);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">Classificatie wijzigen</button>':'')
        + (!isReadOnly?'<button onclick="vervangDocument(\''+faseId+'\',\''+doc.id+'\')" title="Nieuwe versie uploaden (vervangt dit document)" style="background:none;border:1px solid var(--border2);color:var(--muted);border-radius:var(--r);cursor:pointer;font-size:10px;padding:1px 6px">&#8635; Vervangen</button>':'')
        + (!isReadOnly?'<button onclick="deleteDocument(\''+doc.id+'\',\''+faseId+'\')" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:10px;padding:0 2px">✕</button>':'')
        + redenDoc
        + klasHtml
        + aandachtspuntenHtml(doc)
        + '</div>';
    }).join('');
    docsHtml += '</div>';
  }

  return '<div style="margin-bottom:1rem">'+uploadHtml+batchHtml+docsHtml+'</div>';
}

// Productpunt 15 (23 okt 2026): classificatie van een bestaand document wijzigen. Zelfde keuzes en
// validatie als bij upload (mna/12); de server controleert rol, entiteit en gelijktijdige wijziging
// (verwacht_inhoud_hash). Er wordt niets herberekend of gewist: het document krijgt een markering dat
// eerder overgenomen cijfers opnieuw gecontroleerd moeten worden.
var DCLW_ONBEKEND = 'Het is niet bevestigd of de classificatie is gewijzigd (geen of een onleesbaar antwoord). De documentenlijst wordt vernieuwd; controleer daar de classificatie voordat u het opnieuw probeert.';
window.wijzigDocumentClassificatie = function(faseId, docId) {
  var doc = (DOCS[faseId] || []).find(function(d){ return d.id === docId; });
  if (!doc || typeof dclRenderWijzigVelden !== 'function') return;
  if (!dclMagWijzigen(doc, { rol:S.rol, code:S.code, faseId:faseId, vergrendeld:(S.traject && S.traject.status === 'vergrendeld') })) return;
  var sessie = S, code = S.code;
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var box = document.createElement('div');
  box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-labelledby','dclw-titel');
  box.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.5rem;max-width:620px;width:100%';
  box.innerHTML = '<div id="dclw-titel" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.4rem">Classificatie wijzigen</div>'
    + '<div style="font-size:12px;color:var(--mid);margin-bottom:.8rem">'+esc(doc.naam||'')+'</div>'
    + dclRenderWijzigVelden(faseId, doc.documentclassificatie, S._entiteiten)
    + '<div style="font-size:11px;color:var(--muted);margin:.8rem 0">Cijfers die eerder uit dit document zijn overgenomen, worden niet automatisch aangepast of gewist. Het document krijgt een markering zodat u ze kunt controleren.</div>'
    + '<div id="dclw-fout" style="font-size:12px;color:var(--red);margin-bottom:.6rem"></div>'
    + '<div style="display:flex;justify-content:flex-end;gap:8px"><button id="dclw-annuleer" style="background:transparent;border:1px solid var(--border2);border-radius:var(--r);padding:7px 14px;cursor:pointer;font-size:12px">Annuleren</button>'
    + '<button id="dclw-opslaan" style="background:var(--teal);color:#fff;border:none;border-radius:var(--r);padding:7px 14px;cursor:pointer;font-size:12px">Opslaan</button></div>';
  ov.appendChild(box); document.body.appendChild(ov);
  var sluit = function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); };
  document.getElementById('dclw-annuleer').onclick = sluit;
  var knop = document.getElementById('dclw-opslaan');
  knop.onclick = function(){
    var fout = document.getElementById('dclw-fout');
    var invoer = dclLeesWijzigRuw(document);
    var v = dclValideer(invoer.ruw, invoer.entiteitId, S._entiteiten, faseId === 'financieel' ? {} : { alleenAlgemeen: true });
    if (!v.ok) { fout.textContent = v.fout; return; }
    var body = Object.assign({ code: code, verwacht_inhoud_hash: doc.inhoud_hash }, v.params);
    if (v.params.doc_scope === 'ENTITY') body.entiteit_id = invoer.entiteitId;
    knop.disabled = true; knop.textContent = 'Opslaan...';
    fetchMetTimeout(WORKER+'/mna/document/classificatie/'+encodeURIComponent(docId), { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(body) }, 30000)
      .then(function(r){ return r.json().then(function(d){ return { http:r.status, d:d }; }, function(){ return { http:r.status, d:null }; }); })
      .then(function(res){
        if (S !== sessie || S.code !== code) { sluit(); return; }
        if (res.http === 200 && res.d && res.d.ok === true) {
          var nieuweEnt = (res.d.documentclassificatie && res.d.documentclassificatie.entiteit_id) || null;
          var klas = dclSaneer(res.d.documentclassificatie, nieuweEnt);
          var huidig = (DOCS[faseId] || []).find(function(d){ return d.id === docId; });
          sluit();
          if (klas && huidig) { huidig.documentclassificatie = klas; huidig.entiteit_id = nieuweEnt; renderApp(); }
          else loadDocsForFase(faseId);
          toast('Classificatie gewijzigd. Controleer de cijfers die eerder uit dit document zijn overgenomen.', 'ok', 7000);
          return;
        }
        knop.disabled = false; knop.textContent = 'Opslaan';
        if (res.http === 409) { sluit(); toast('Het document is intussen gewijzigd. De documentenlijst wordt vernieuwd; probeer het daarna opnieuw.', 'warn', 8000); loadDocsForFase(faseId); return; }
        // Alleen een leesbare 4xx betekent zeker "niets gewijzigd"; anders is de uitkomst onbekend.
        if (res.http >= 400 && res.http < 500 && res.d && typeof res.d.error === 'string') { fout.textContent = res.d.error; return; }
        sluit(); toast(DCLW_ONBEKEND, 'warn', 10000); loadDocsForFase(faseId);
      })
      .catch(function(){ if (S !== sessie || S.code !== code) { sluit(); return; } sluit(); toast(DCLW_ONBEKEND, 'warn', 10000); loadDocsForFase(faseId); });
  };
};

// Nieuwe versie van een bestaand document uploaden (Documentversiebeheer, 25 juli 2026): opent een
// verborgen bestandskiezer en koppelt de nieuwe upload via ?vervangt= aan het oude document — de
// server houdt dan de volledige keten bij i.p.v. twee losse, ongerelateerde documenten.
window.vervangDocument = function(faseId, docId) {
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.eml,.xml,.xbrl';
  inp.style.display = 'none';
  inp.onchange = function() {
    if (inp.files && inp.files[0]) uploadDocument(faseId, inp.files[0], null, docId);
    inp.remove();
  };
  document.body.appendChild(inp);
  inp.click();
};

// Toont de volledige versieketen van een document (oud → nieuw) in een overlay, met downloadlinks
// per versie. Overlay volgt hetzelfde position:fixed;inset:0-patroon als de andere modals in dit
// bestand, zodat de generieke Escape-afhandeling (zie boven) 'm ook sluit.
window.toonVersieGeschiedenis = async function(docId) {
  var ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:900;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  ov.onclick = function(e) { if (e.target === ov) ov.remove(); };
  var box = document.createElement('div');
  box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','versiegeschiedenis-modal-titel');
  box.style.cssText = 'background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.5rem;max-width:480px;width:100%;max-height:80vh;overflow-y:auto';
  box.innerHTML = '<div id="versiegeschiedenis-modal-titel" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Versiegeschiedenis</div><div style="font-size:12px;color:var(--muted)">Laden...</div>';
  ov.appendChild(box);
  document.body.appendChild(ov);
  try {
    var resp = await fetch(WORKER + '/mna/document/versies/' + S.code + '/' + docId);
    var d = await resp.json();
    if (!d.ok || !d.versies || !d.versies.length) { box.innerHTML = '<div id="versiegeschiedenis-modal-titel" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Versiegeschiedenis</div><div style="font-size:12px;color:var(--muted)">Geen geschiedenis gevonden.</div>'; return; }
    var lijst = d.versies.slice().reverse().map(function(v) {
      var datum = v.uploaded_at ? new Date(v.uploaded_at).toLocaleString('nl-NL') : '';
      // Productpunt 6: per versie alleen de eigen, gesaneerde classificatie (nooit van een andere versie).
      var klasV = typeof dclSaneer === 'function' ? dclSaneer(v.documentclassificatie, v.entiteit_id || null) : null;
      var klasVHtml = typeof dclRenderWeergave === 'function' ? dclRenderWeergave(klasV, { entNaam: klasV && klasV.entiteit_id ? entiteitNaam(klasV.entiteit_id) : '', verwerkingFout: v.verwerking_fout, toonOnbekend: true }) : '';
      return '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);flex-wrap:wrap">'
        + '<span style="font-size:9px;font-weight:700;color:#fff;background:var(--teal);border-radius:8px;padding:1px 6px;flex-shrink:0">v'+(v.versie||1)+'</span>'
        + '<span style="font-size:12px;flex:1">'+(v.bewaard?'<a href="'+WORKER+'/mna/document/download/'+v.id+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" style="color:var(--teal)">'+esc(v.bestand_naam)+'</a>':esc(v.bestand_naam))+'</span>'
        + '<span style="font-size:10px;color:var(--muted)">'+esc(datum)+'</span>'
        + klasVHtml
        + '</div>';
    }).join('');
    box.innerHTML = '<div id="versiegeschiedenis-modal-titel" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Versiegeschiedenis</div><div style="display:flex;flex-direction:column;gap:6px;margin-bottom:1rem">'+lijst+'</div><button id="versies-sluiten-btn" style="background:var(--teal);color:#fff;border:none;border-radius:var(--r);padding:6px 16px;cursor:pointer;font-size:12px">Sluiten</button>';
    var sluitBtn = box.querySelector('#versies-sluiten-btn');
    if (sluitBtn) sluitBtn.onclick = function() { ov.remove(); };
  } catch (e) {
    box.innerHTML = '<div id="versiegeschiedenis-modal-titel" style="font-family:Playfair Display,serif;font-size:1.05rem;color:var(--head);font-weight:600;margin-bottom:.75rem">Versiegeschiedenis</div><div style="font-size:12px;color:var(--red)">Verbindingsfout bij laden.</div>';
  }
};

// Zet de doc-tekst/handtekenstatus-velden (NDA/LoI/BEM) over van het traject-object naar de losse
// S.xxxTekst/S.xxxGetekend state die renderCover() leest. Gedeeld door de loginflow en refreshData()
// — stond eerder alleen in de loginflow, waardoor de ververs-knop deze velden liet verdwijnen/verouderen.
function syncDocVeldenVanTraject(d){
  if(!d||!d.traject)return;
  var t=d.traject;
  if(t.loi_tekst)S.loiTekst=t.loi_tekst;
  if(t.loi_datum)S.loiDatum=t.loi_datum;
  if(t.loi_doc_id)S.loiDocId=t.loi_doc_id;
  if(t.nda_tekst)S.ndaTekst=t.nda_tekst;
  if(t.nda_datum)S.ndaDatum=t.nda_datum;
  if(t.nda_doc_id)S.ndaDocId=t.nda_doc_id;
  if(t.nda_getekend)S.ndaGetekend=t.nda_getekend;
  if(t.loi_getekend)S.loiGetekend=t.loi_getekend;
  if(t.bem_doc_id)S.bemDocId=t.bem_doc_id;
  if(t.bem_tekst&&!t.bem_doc_id)S.bemTekst=t.bem_tekst;
  if(t.bem_getekend)S.bemGetekend=t.bem_getekend;
  if(t.verkoper_klaar)S.dossierVrijgegeven=true;
}

async function refreshData(){
  var oldScreen = S.screen;
  try {
    var r = await fetchMetTimeout(WORKER+'/mna/traject/'+S.code, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ts:Date.now()})}, 15000);
    var d = await r.json();
    if(r.ok && !d.error) {
      S.traject = d.traject;
      S.data = {};
      S.checked = {};
      S.notities = {};
      S._dashW = null; // dashboardwaardering opnieuw laden na verversen
      basisExtraStart(d.data);
      if(d.data && d.data.length) loadDataFromDB(d.data);
      S.rol = d.rol;
      if (typeof kennisnameNodigVoor === 'function') kennisnameNodigVoor('', null);
      // Na een tijdelijke laadfout opnieuw proberen; geslaagde sessies laden maar één keer.
      if (typeof laadSectorProfielenVoorSessie === 'function') laadSectorProfielenVoorSessie();
      S.modules = d.modules || S.modules || null;
      S.tos_status = d.tos_status || null;
      syncDocVeldenVanTraject(d);
      S.screen = oldScreen;
      renderApp();
      toast('Verversen gelukt','ok',2000);
    } else {
      toast(d.error||'Verversen mislukt','err',2000);
    }
  } catch(e) { toast('Verbindingsfout','err',2000); }
}

function uitloggen(){
  if(typeof bvSluit==='function') bvSluit();
  clearTimeout(S.saveTimer);
  if(S.code&&S.screen==='main')saveAll();
  secAuditLog('logout');
  secReset();
  Object.keys(DOCS).forEach(function(k){delete DOCS[k];});
  BANKMUTATIES=null;
  Object.keys(BANKMUTATIES_REGELS).forEach(function(k){delete BANKMUTATIES_REGELS[k];});
  BANKMUTATIES_CLASSIFICATIE_BEZIG=false;
  BANKMUTATIES_ANALYSE=null;
  BANKMUTATIES_ANALYSE_BEZIG=false;
  DD_BEVINDINGEN=null;
  BANKMUTATIES_CASHFLOW=null;
  BANKMUTATIES_CASHFLOW_PERIODE=12;
  // Bugfix 19 aug 2026 (KRITIEK, cross-path-informatielek-audit F5): CHAT (mna/07-start-chat.js) is
  // module-scope, buiten S — werd hier nooit gereset. Bij twee opeenvolgende logins in hetzelfde
  // tabblad (normaal op een gedeeld/kantoor-device) bleven chatberichten van traject A zichtbaar
  // tussen die van traject B, inclusief eventuele DD-context die de chatassistent had meegenomen.
  if(typeof TK!=='undefined'){TK.data=null;TK.bezig=false;TK.concept=null;}
  if(typeof CHAT!=='undefined'){CHAT.berichten=[];CHAT.serverBerichten=[];CHAT.open=false;CHAT.laden=false;CHAT.sturen=false;}
  S={screen:'login',code:'',rol:'',traject:null,modules:null,fase:0,checked:{},data:{},docRefs:{},notities:{},aiTexts:{},aiLoading:{},saveTimer:null,showValidation:false,dataroomLoading:false,dataroom:null,_opy:{},_epy:{},_opySlotJaar:{},_conflicts:[],_pendingConflicts:{}};
  renderApp();
}

// Groot getal leesbaar maken (3725150 -> 3.725.150); niet-numerieke waarden (bv. "besloten
// vennootschap") ongewijzigd laten.
function fmtConflictWaarde(v){
  var s=String(v==null?'':v).trim();
  if(/^-?\d+(\.\d+)?$/.test(s)){
    var neg=s[0]==='-';if(neg)s=s.slice(1);
    var delen=s.split('.');
    delen[0]=delen[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.');
    return (neg?'-':'')+delen.join(',');
  }
  return s;
}
// Neemt de conflicten-array expliciet als argument (niet opnieuw uit S._conflicts lezen) — bij
// meerdere gelijktijdige/snel opeenvolgende documenten liep die gedeelde state anders door elkaar
// tussen documenten. Is er al een dialoog open, dan wordt deze batch in de wachtrij gezet i.p.v.
// er nog een overlay overheen te stapelen (dat maakte het scherm zwart — meerdere halftransparante
// overlays op elkaar). Gevonden 22 juli 2026 na een test met veel documenten tegelijk.
// naAfloop (optioneel, productpunt 5): wordt na "Toepassen" of "Alles behouden" aangeroepen (groepsdocument:
// de groepsrij opslaan).
function toonConflictDialog(conflicts, contextLabel, naAfloop) {
  if(!conflicts||!conflicts.length)return;
  if(S._conflictDialoogOpen){
    if(!S._conflictWachtrij)S._conflictWachtrij=[];
    S._conflictWachtrij.push({conflicts:conflicts,contextLabel:contextLabel,naAfloop:naAfloop});
    return;
  }
  // Productpunt 38 (22 okt 2026): bij een groepsdocument 'huidig' pas bij het tonen (ook later uit de
  // wachtrij) afleiden uit de actuele S._groepData/S._groepAuto — intussen kan een entiteitsave de bruto som
  // hebben bijgewerkt. Is huidig nu gelijk aan het documentcijfer, dan vervalt het conflict. Was de wachttijd
  // verstreken of loopt er nog financieel werk, dan wordt huidig expliciet als nog niet actueel getoond.
  var nietActueel=false;
  conflicts=conflicts.filter(function(c){
    if(!c.groepsdocument)return true;
    var huidig=String((S._groepData||{})[c.key]||'').trim();
    if(veldWaardeGelijk(c.key,huidig,c.nieuw)){if(S._pendingConflicts)delete S._pendingConflicts[c.key];return false;}
    c.huidig=huidig;
    if(S._groepAuto&&S._groepAuto[c.key]!==undefined&&veldWaardeGelijk(c.key,S._groepAuto[c.key],huidig))c.huidigBron='bruto berekende som van de entiteiten';else delete c.huidigBron;
    if(c.nietActueel||(typeof finWerkLopend==='function'&&finWerkLopend(S,c.finWerkGrens===undefined?Infinity:c.finWerkGrens).length)){
      c.huidigBron='nog niet actueel: verwerking van een ander document loopt nog';nietActueel=true;
    }
    return true;
  });
  if(!conflicts.length){renderApp();if(naAfloop)naAfloop();sluitConflictDialoogEnGaVerder();return;}
  S._conflictDialoogOpen=true;
  if(!S._choiceLog)S._choiceLog=[];
  var ov=document.createElement('div');
  ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1.5rem';
  var box=document.createElement('div');
  box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','conflict-modal-titel');
  box.style.cssText='background:var(--panel);border:1px solid var(--border2);border-radius:var(--r2);padding:1.75rem;max-width:560px;width:100%;max-height:85vh;overflow-y:auto';
  var title=document.createElement('div');title.id='conflict-modal-titel';title.style.cssText='font-family:Playfair Display,serif;font-size:1.1rem;color:var(--head);font-weight:600;margin-bottom:.35rem';title.textContent='Afwijkende waarden gevonden';box.appendChild(title);
  // Onduidelijk welke entiteit/periode het betreft was zelf al een gemeld pijnpunt — de veld-labels
  // tonen al het jaartal (zie de dynamische omzetPerJaar-labels), maar de entiteit ontbrak volledig.
  if(contextLabel){
    var ctxEl=document.createElement('div');ctxEl.style.cssText='font-size:12px;font-weight:600;color:var(--teal);margin-bottom:.6rem';ctxEl.textContent=contextLabel;box.appendChild(ctxEl);
  }
  if(nietActueel){
    var naEl=document.createElement('div');naEl.style.cssText='font-size:12px;font-weight:600;color:var(--gold-dark);margin-bottom:.6rem';
    naEl.textContent='Let op: de huidige groepswaarde is nog niet actueel, want de verwerking van een ander document loopt nog. U kunt wel kiezen; "Huidig" wijzigt niets.';
    box.appendChild(naEl);
  }
  // Toon brondocumenten — als alle conflicten uit hetzelfde ene document komen (het gangbare
  // geval), dat maar één keer bovenaan noemen i.p.v. per veld en per optie te herhalen: dat maakte
  // de lijst vooral lang en moeilijk te scannen zonder extra informatie toe te voegen.
  var bronnen=[...new Set(conflicts.map(function(c){return c.bron||'onbekend';}))];
  var eenBron=bronnen.length===1;
  var sub=document.createElement('div');sub.style.cssText='font-size:12px;color:var(--mid);margin-bottom:1.25rem;padding:.6rem .75rem;background:var(--card);border-radius:var(--r);border-left:3px solid var(--gold)';
  sub.innerHTML='<strong>Bron:</strong> '+bronnen.map(function(b){return '<span style="font-family:IBM Plex Mono,monospace;font-size:11px">'+esc(b)+'</span>';}).join(', ')+'<br><span style="color:var(--muted)">Kies per veld welke waarde u wilt gebruiken. Uw keuze wordt vastgelegd.</span>';
  box.appendChild(sub);
  var list=document.createElement('div');list.style.cssText='display:flex;flex-direction:column;gap:8px;margin-bottom:1.25rem';
  var radios=[];
  conflicts.forEach(function(c,i){
    var row=document.createElement('div');row.style.cssText='background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:10px 12px';
    var lbl=document.createElement('div');lbl.style.cssText='font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.02em;color:var(--head);margin-bottom:4px';lbl.textContent=c.label;row.appendChild(lbl);
    // Als de twee waarden bij verschillende boekjaren horen: dat expliciet melden — dan is duidelijk
    // dat het geen tegenstrijdige lezing van hetzelfde cijfer is, maar twee jaren. Kies doorgaans het
    // meest recente jaar (Marcel, 25 juli 2026).
    if(c.huidigJaar&&c.nieuwJaar&&c.huidigJaar!==c.nieuwJaar){
      var jaarHint=document.createElement('div');jaarHint.style.cssText='font-size:10px;color:var(--gold-dark);margin-bottom:6px;line-height:1.5';
      jaarHint.innerHTML='&#8505; Deze waarden horen bij verschillende boekjaren ('+esc(c.huidigJaar)+' en '+esc(c.nieuwJaar)+'). Kies doorgaans het meest recente jaar.';
      row.appendChild(jaarHint);
    }
    // Brondocument per veld alleen tonen als het afwijkt van de ene bron die al bovenaan staat.
    if(c.bron&&!eenBron){var bronLbl=document.createElement('div');bronLbl.style.cssText='font-size:10px;color:var(--gold);margin-bottom:6px';bronLbl.innerHTML='&#128196; Uit: <em>'+esc(c.bron)+'</em>';row.appendChild(bronLbl);}
    var opts=document.createElement('div');opts.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    var lblH=document.createElement('label');
    var rH=document.createElement('input');rH.type='radio';rH.name='cf_'+i;rH.value='huidig';rH.checked=true;rH.style.accentColor='var(--teal)';lblH.appendChild(rH);
    var tH=document.createElement('span');tH.style.color='var(--mid)';
    var bronHuidig=c.huidigBron||(S._docSource&&S._docSource[c.key]?'uit '+S._docSource[c.key]:'handmatig ingevoerd');
    // #73: documentsoort per optie en een aanbeveling voor de hoogste bron (jaarrekening > overige historische bron >
    // tussentijds). De aanbevolen optie wordt voorgeselecteerd, maar pas toegepast na 'Toepassen' door de gebruiker.
    var soortTag=function(soort){return soort?'<div style="font-size:10px;font-weight:600;color:var(--teal);margin-top:2px">'+esc(DOC_SOORT_LABEL[soort]||soort)+'</div>':'';};
    var rH_=c.huidigSoort?DOC_SOORT_RANG[c.huidigSoort]:undefined, rN_=c.nieuwSoort?DOC_SOORT_RANG[c.nieuwSoort]:undefined;
    var aanbevolen=(rH_!==undefined&&rN_!==undefined&&rH_!==rN_)?(rN_>rH_?'nieuw':'huidig'):null;
    var aanbTag='<div style="font-size:10px;font-weight:700;color:var(--teal-dark);margin-top:2px">&#10003; Aanbevolen (hogere bron)</div>';
    var jaarHuidig=(c.huidigJaar?'<div style="font-size:10px;font-weight:700;color:var(--gold-dark);margin-top:2px">Boekjaar '+esc(c.huidigJaar)+'</div>':'')+soortTag(c.huidigSoort)+(aanbevolen==='huidig'?aanbTag:'');
    tH.innerHTML='<div style="font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:2px">Huidig</div><strong style="font-size:15px;color:var(--sub)">'+esc(fmtConflictWaarde(c.huidig))+'</strong>'+jaarHuidig+'<div style="font-size:10px;color:var(--muted);margin-top:2px">'+esc(bronHuidig)+'</div>';lblH.appendChild(tH);opts.appendChild(lblH);
    var lblN=document.createElement('label');
    var rN=document.createElement('input');rN.type='radio';rN.name='cf_'+i;rN.value='nieuw';rN.style.accentColor='var(--teal)';lblN.appendChild(rN);
    var jaarNieuw=(c.nieuwJaar?'<div style="font-size:10px;font-weight:700;color:var(--gold-dark);margin-top:2px">Boekjaar '+esc(c.nieuwJaar)+'</div>':'')+soortTag(c.nieuwSoort)+(aanbevolen==='nieuw'?aanbTag:'');
    var tN=document.createElement('span');tN.style.color='var(--mid)';tN.innerHTML='<div style="font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin-bottom:2px">Uit document</div><strong style="font-size:15px;color:var(--sub)">'+esc(fmtConflictWaarde(c.nieuw))+'</strong>'+jaarNieuw+'<div style="font-size:10px;color:var(--muted);margin-top:2px">uit '+esc(c.bron||'document')+'</div>';lblN.appendChild(tN);opts.appendChild(lblN);
    // Visueel duidelijk maken welke optie daadwerkelijk gekozen is (voorheen kreeg "Document"
    // altijd een teal-accent, ook als "Huidig" geselecteerd was — dat oogde tegenstrijdig).
    var stijlBasis='flex:1;min-width:140px;display:flex;align-items:center;gap:7px;font-size:13px;cursor:pointer;padding:7px 10px;border-radius:var(--r);border:1px solid ';
    // Derde optie: soms kloppen huidig én document allebei niet voor dit specifieke veld (bv. een
    // periodebalans met een ander boekjaar dan verwacht). Dan niets overschrijven, maar wel het
    // "⚠ afwijking"-label op het veld laten staan — dat is dan bewust nog onopgelost, geen
    // stilzwijgend "huidig was toch goed".
    var lblG=document.createElement('label');lblG.style.cssText='display:flex;align-items:center;gap:5px;font-size:11px;color:var(--muted);cursor:pointer;margin-top:6px';
    var rG=document.createElement('input');rG.type='radio';rG.name='cf_'+i;rG.value='geen';rG.style.accentColor='var(--red)';lblG.appendChild(rG);
    lblG.appendChild(document.createTextNode('Geen van beide juist — veld blijft openstaan'));
    function updateOptieStijl(){
      lblH.style.cssText=stijlBasis+(rH.checked?'var(--teal-dark);background:var(--teal-bg)':'var(--border2);background:var(--panel)');
      lblN.style.cssText=stijlBasis+(rN.checked?'var(--teal-dark);background:var(--teal-bg)':'var(--border2);background:var(--panel)');
      lblG.style.color=rG.checked?'var(--red)':'var(--muted)';lblG.style.fontWeight=rG.checked?'600':'400';
    }
    if(aanbevolen==='nieuw'){rN.checked=true;rH.checked=false;}
    rH.addEventListener('change',updateOptieStijl);rN.addEventListener('change',updateOptieStijl);rG.addEventListener('change',updateOptieStijl);updateOptieStijl();
    row.appendChild(opts);row.appendChild(lblG);list.appendChild(row);radios.push({key:c.key,rH:rH,rN:rN,rG:rG,conflict:c});
  });
  box.appendChild(list);
  var btns=document.createElement('div');btns.style.cssText='display:flex;gap:10px;justify-content:flex-end';
  var btnB=document.createElement('button');btnB.className='btn-ghost';btnB.style.fontSize='12px';btnB.textContent='Alles behouden';
  btnB.addEventListener('click',function(){
    conflicts.forEach(function(c){
      if(S._pendingConflicts)delete S._pendingConflicts[c.key];
      S._choiceLog.push({key:c.key,label:c.label,gekozen:'huidig',waarde:c.huidig,bron:'handmatig ingevoerd',ts:new Date().toLocaleString('nl-NL')});
    });
    document.body.removeChild(ov);renderApp();if(naAfloop)naAfloop();sluitConflictDialoogEnGaVerder();
  });btns.appendChild(btnB);
  var btnA=document.createElement('button');btnA.className='btn';btnA.style.fontSize='12px';btnA.textContent='Toepassen';
  btnA.addEventListener('click',function(){
    radios.forEach(function(r){
      var c=r.conflict;
      if(r.rG.checked){
        // Geen van beide juist: niets overschrijven, en het "⚠ afwijking"-label bewust laten
        // staan (pendingConflicts niet wissen) — dit veld is nog steeds onopgelost.
        S._choiceLog.push({key:c.key,label:c.label,gekozen:'geen',waarde:'',verworpen:c.huidig+' / '+c.nieuw,bron:c.bron||'onbekend',ts:new Date().toLocaleString('nl-NL')});
        return;
      }
      var gekozenHuidig=r.rH.checked;
      if(!gekozenHuidig){
        (c.doel||S.data)[r.key]=c.nieuw;
        // #73: herkomst volgt de gekozen waarde (was: bleef op de oude bron staan buiten groepsdocumenten).
        if(!S._docSource)S._docSource={};if(!S._docJaar)S._docJaar={};if(!S._docSoort)S._docSoort={};
        S._docSource[r.key]=c.bron;if(c.nieuwBronJaar)S._docJaar[r.key]=String(c.nieuwBronJaar);else delete S._docJaar[r.key];
        if(c.nieuwSoort)S._docSoort[r.key]=c.nieuwSoort;
        if(S._userEdited)delete S._userEdited[r.key];
      }
      // Groepsdocument: het gekozen documentcijfer is een aangeleverde groepswaarde (geen bruto som meer).
      if(!gekozenHuidig&&c.groepsdocument){
        if(S._groepAuto)delete S._groepAuto[r.key];
        if(!S._docSource)S._docSource={};S._docSource[r.key]=c.bron;
        if(S._userEdited)delete S._userEdited[r.key];
      }
      if(S._pendingConflicts)delete S._pendingConflicts[r.key];
      // Leg keuze vast in log
      S._choiceLog.push({
        key:c.key,label:c.label,
        gekozen:gekozenHuidig?'huidig':'document',
        waarde:gekozenHuidig?c.huidig:c.nieuw,
        verworpen:gekozenHuidig?c.nieuw:c.huidig,
        bron:c.bron||'onbekend',
        ts:new Date().toLocaleString('nl-NL')
      });
    });
    document.body.removeChild(ov);renderApp();schedSave();if(naAfloop)naAfloop();sluitConflictDialoogEnGaVerder();
  });btns.appendChild(btnA);box.appendChild(btns);ov.appendChild(box);document.body.appendChild(ov);
}
// Na het sluiten van een conflict-dialoog: vlag vrijgeven en, als er ondertussen meer batches in de
// wachtrij zijn beland (van andere documenten), de eerstvolgende meteen tonen — nooit tegelijk.
function sluitConflictDialoogEnGaVerder(){
  S._conflictDialoogOpen=false;
  if(S._conflictWachtrij&&S._conflictWachtrij.length){
    var volgende=S._conflictWachtrij.shift();
    toonConflictDialog(volgende.conflicts,volgende.contextLabel,volgende.naAfloop);
  }
}


async function loadDataroom(){
  // Koper mocht hier niet in — dat was een te brede restrictie: het endpoint /mna/document/lijst
  // filtert al server-side op vrijgegeven categorieën (koperMagCategorie) en renderDataroom() heeft
  // al koper-veilige labels ("Bekijken" i.p.v. "Download", geen koppel-UI). Zonder toegang kon de
  // koper geen overzicht van (getekende) documenten zien (Marcel, 25 juli 2026).
  if(!S.code)return;
  S.dataroomLoading=true;renderApp();
  // Een mislukte lijst (netwerk, 503, onleesbaar) is een fout — niet "geen documenten" (7 okt 2026).
  // In het overzicht alleen goede documenten (legacy, PROCESSED, STORED) met een echt opgeslagen
  // bestand; documenten met een verwerkingsprobleem staan met status in de lijst van hun fase.
  var code=S.code, resp=null, docs=null, fout='';
  try{ resp=await fetch(WORKER+'/mna/document/lijst/'+code); }catch(e){ fout='Geen verbinding: het documentoverzicht kon niet worden geladen.'; }
  if(resp){
    try{ docs=await resp.json(); }catch(e){ docs=null; }
    if(!resp.ok||!Array.isArray(docs)) fout=(docs&&typeof docs.error==='string'&&docs.error)||('Het documentoverzicht kon niet worden geladen (HTTP '+resp.status+').');
  }
  if(S.code!==code)return;
  S.dataroomFout=fout||null;
  S.dataroomProbleem=0;
  if(!fout){
    var goed=docs.filter(function(d){return (!d.verwerking_status||d.verwerking_status==='PROCESSED'||d.verwerking_status==='STORED')&&!(d.verwerking_status&&!d.bestand_opgeslagen);});
    S.dataroomProbleem=docs.length-goed.length;
    S.dataroom=goed.map(function(d){var velden={};try{velden=d.veld_extractie?JSON.parse(d.veld_extractie):{};}catch(e){}return{id:d.id,naam:d.bestand_naam,type:d.bestand_type,grootte:d.bestand_grootte,fase_id:d.fase_id,bewaard:!!d.bewaard,uploaded_at:d.uploaded_at,entiteit_id:d.entiteit_id||'',velden:velden};});
  }
  S.dataroomLoading=false;renderApp();
}

function renderDataroom(){
  var fL={financieel:'I. Financieel',commercieel:'II. Klanten & commercieel',partner:'III. Partners & personeel',compliance:'IV. Compliance & kwaliteit',it:'V. IT & automatisering',juridisch:'VI. Juridisch & fiscaal',strategisch:'VII. Strategisch & markt'};
  if(S.dataroomLoading)return '<div class="wrap anim"><div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; Dataroom</div></div><div style="color:var(--muted);font-size:13px;padding:2rem 0">Laden...</div></div>';
  var docs=S.dataroom||[];
  var byFase={};docs.forEach(function(d){if(!byFase[d.fase_id])byFase[d.fase_id]=[];byFase[d.fase_id].push(d);});
  var totaal=docs.filter(function(d){return d.bewaard;}).length;
  var html='<div class="wrap anim"><div class="hdr"><div class="brand">'+brandMerkHtml()+BRAND.platform+' &middot; Dataroom'+versieLabel()+'</div>'
    +'<div style="display:flex;gap:8px"><button class="btn-ghost btn-sm" onclick="printSchermMetAkkoord(\'Dataroom-overzicht\',\'scherm_dataroom\')">PDF</button>'
    +'<button class="btn-ghost btn-sm" onclick="S.screen=(isTussen()?\'begeleider\':\'main\');renderApp()">&#8592; Terug</button></div></div>'
    +'<div style="font-family:Playfair Display,serif;font-size:1.4rem;color:var(--head);font-weight:600;margin-bottom:.25rem">Dataroom</div>'
    +'<div style="font-size:13px;color:var(--muted);margin-bottom:1.5rem">'+esc(S.traject&&S.traject.kantoor_naam||(typeof isKoper==='function'&&isKoper()?'Verkooptraject':S.code))+' &middot; '+totaal+' document'+(totaal!==1?'en':'')+' opgeslagen</div>';
  if(S.dataroomFout)html+='<div class="panel" style="padding:1rem;color:var(--red);font-size:13px;margin-bottom:1rem">'+esc(S.dataroomFout)+(docs.length?' Het overzicht hieronder kan verouderd zijn.':'')+' <button class="btn-ghost btn-sm" onclick="loadDataroom()">Opnieuw laden</button></div>';
  if(S.dataroomProbleem&&!isKoper())html+='<div style="font-size:12px;color:var(--gold-dark);margin-bottom:1rem">'+S.dataroomProbleem+' document(en) met een verwerkingsprobleem staan niet in dit overzicht; u vindt ze met hun status bij de documenten van de betreffende fase.</div>';
  if(!docs.length){if(!S.dataroomFout)html+='<div class="panel" style="text-align:center;padding:2rem;color:var(--muted);font-size:13px;font-style:italic">Geen documenten opgeslagen.</div>';}
  else{
    Object.keys(fL).forEach(function(faseId){
      var fd=(byFase[faseId]||[]).filter(function(d){return d.bewaard;});
      if(!fd.length)return;
      html+='<div class="panel" style="margin-bottom:1rem"><div class="sec-hdr">'+fL[faseId]+'</div>';
      fd.forEach(function(doc){
        var icon=doc.type&&doc.type.includes('pdf')?'&#128209;':doc.naam&&(doc.naam.endsWith('.xlsx')||doc.naam.endsWith('.xls'))?'&#128202;':'&#128196;';
        var st=doc.uploaded_at?new Date(doc.uploaded_at).toLocaleString('nl-NL',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
        var gr=kvmOmvang(doc.grootte);
        var entNaam=entiteitNaam(doc.entiteit_id);
        var toonKoppelen=!isKoper()&&S._entiteiten&&S._entiteiten.length;
        var gokId=(toonKoppelen&&!doc.entiteit_id)?gokEntiteitId((doc.velden||{}).entiteit_naam):'';
        var geselecteerd=doc.entiteit_id||gokId;
        var behoeftKoppeling=toonKoppelen&&!doc.entiteit_id&&!doc.groepsniveauVerwerkt&&(doc.velden||{}).entiteit_naam&&!gokEntiteitId((doc.velden||{}).entiteit_naam,true);
        var groepsniveauBadge=(toonKoppelen&&!doc.entiteit_id)
          ?(behoeftKoppeling
            ?' <span style="font-size:10px;font-weight:700;color:#fff;background:var(--gold);border-radius:8px;padding:2px 8px;margin-left:4px">&#9888; Handmatig koppelen</span>'
            :' <span style="font-size:10px;font-weight:600;color:var(--muted);background:var(--panel);border-radius:8px;padding:2px 8px;margin-left:4px">Groepsniveau</span>')
          :'';
        html+='<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)">'
          +'<span style="font-size:18px">'+icon+'</span>'
          +'<div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--head)">'+esc(doc.naam)+(entNaam?' <span style="font-size:10px;font-weight:600;color:var(--teal);background:var(--teal-bg);border-radius:8px;padding:2px 8px;margin-left:4px">'+esc(entNaam)+'</span>':groepsniveauBadge)+'</div>'
          +'<div style="font-size:11px;color:var(--muted);margin-top:2px">'+gr+(st?' &middot; Geupload: '+st:'')+'</div>'
          +(toonKoppelen?'<div style="margin-top:6px;display:flex;gap:6px;align-items:center">'
            +'<select id="dr-ent-'+doc.id+'" style="font-size:11px;background:var(--card);border:1px solid var(--border2);border-radius:var(--r);padding:4px 6px"><option value="">'+(doc.entiteit_id?'— Groepsniveau (ontkoppelen) —':'— Koppel aan entiteit —')+'</option>'
            +(behoeftKoppeling?'<option value="__GROEP__">Groepsniveau (geconsolideerd)</option>':'')
            +S._entiteiten.map(function(e){return '<option value="'+esc(e.id)+'"'+(e.id===geselecteerd?' selected':'')+'>'+esc(e.naam)+(e.id===gokId&&!doc.entiteit_id?' (AI-suggestie)':'')+'</option>';}).join('')
            +'</select>'
            +'<button class="btn-ghost btn-sm" style="font-size:11px" onclick="koppelDocumentAanEntiteit(\''+doc.id+'\')">&#128279; '+(doc.entiteit_id?'Wijzigen':'Koppelen')+'</button>'
            +'</div>':'')
          +'</div>'
          +'<a href="'+WORKER+'/mna/document/download/'+doc.id+'?code='+encodeURIComponent(S.code)+'" target="_blank" rel="noopener" class="btn-ghost btn-sm" style="font-size:11px;text-decoration:none" onclick="secAuditLog(\'document_bekeken\',{doc_naam:\''+doc.naam.replace(/'/g,'')+'\'})">&#8681; '+(isKoper()?'Bekijken':'Download')+'</a>'
          +'</div>';
      });
      html+='</div>';
    });
  }
  html+='</div>';return html;
}

// Koppelt een op groepsniveau geüpload document alsnog aan een entiteit — en herverwerkt de al
// opgeslagen veld_extractie naar de entiteit-eigen dataopslag (geen nieuwe AI-call). De worker
// consolideert daarna automatisch de groepstotalen o.b.v. alle entiteiten (consolideerFase()).
// Ook bruikbaar om een bestaande koppeling te wijzigen of terug te zetten op groepsniveau (leeg
// gekozen) — de dropdown blijft daarom altijd zichtbaar, ook als er al een entiteit gekozen is.
window.koppelDocumentAanEntiteit = async function(docId, selectPrefix){
  var sel=document.getElementById((selectPrefix||'dr-ent-')+docId);
  var entiteitId=sel?sel.value:'';
  var doc=(S.dataroom||[]).find(function(d){return d.id===docId;});
  if(!doc){
    Object.keys(DOCS||{}).some(function(fid){
      var found=(DOCS[fid]||[]).find(function(d){return d.id===docId;});
      if(found){doc=found;return true;}
      return false;
    });
  }
  if(!doc)return;
  // Productpunt 5: "Groepsniveau (geconsolideerd)" — het document staat al op groepsniveau (geen
  // entiteit_id), dus geen koppel-entiteit-aanroep; de opgeslagen extractie wordt op groepsniveau verwerkt.
  if(entiteitId==='__GROEP__'){
    if(doc.entiteit_id)return;
    if(!doc.velden||!Object.keys(doc.velden).length){toast('Er zijn geen opgeslagen cijfers om op groepsniveau te verwerken.','warn');return;}
    doc.groepsniveauVerwerkt=true;
    Object.keys(DOCS||{}).forEach(function(fid){(DOCS[fid]||[]).forEach(function(d){if(d.id===docId)d.groepsniveauVerwerkt=true;});});
    var uitGroep=verwerkGroepsdocument(doc.velden, doc.naam, null);
    if(!uitGroep.conflicten&&!uitGroep.uitgesteld)toast('"'+doc.naam+'" op groepsniveau verwerkt (geconsolideerd document).','ok');
    return;
  }
  var vorigeEntiteitId=doc.entiteit_id||'';
  if(!entiteitId&&!vorigeEntiteitId){toast('Kies eerst een entiteit.','warn');return;}
  if(vorigeEntiteitId&&entiteitId!==vorigeEntiteitId){
    var boodschap=entiteitId
      ? 'Dit document was al gekoppeld aan '+entiteitNaam(vorigeEntiteitId)+'. De cijfers die het daar eerder invulde worden NIET automatisch teruggehaald — controleer dat handmatig bij '+entiteitNaam(vorigeEntiteitId)+' als die koppeling onterecht was.\n\nDoorgaan met koppelen aan '+entiteitNaam(entiteitId)+'?'
      : 'Dit document was gekoppeld aan '+entiteitNaam(vorigeEntiteitId)+'. Ontkoppelen zet het terug op groepsniveau, maar de cijfers die het daar eerder invulde worden NIET automatisch gewist — controleer dat handmatig.\n\nDoorgaan met ontkoppelen?';
    if(!confirm(boodschap))return;
  }
  var r=await fetch(WORKER+'/mna/document/koppel-entiteit/'+docId,{method:'POST',headers:{'Content-Type':'application/json','x-tussen-key':S.code},body:JSON.stringify({entiteit_id:entiteitId})}).then(function(x){return x.json();}).catch(function(){return{};});
  if(!r.ok){toast('Koppelen mislukt: '+(r.error||'onbekend'),'err');return;}
  doc.entiteit_id=entiteitId;
  if(!entiteitId){
    renderApp();
    toast('Ontkoppeld — document staat weer op groepsniveau.','ok');
    return;
  }
  if(doc.velden&&Object.keys(doc.velden).length){
    S._conflicts=[];
    var alleFases=['financieel','commercieel','partner','compliance','it','juridisch','strategisch'];
    alleFases.forEach(function(fid){ autoFillFromExtraction(fid, doc.velden, false, doc.naam, entiteitId); });
    if(S._conflicts&&S._conflicts.length){
      var ctxLbl=entiteitId?('Voor: '+entiteitNaam(entiteitId)):'Voor: Groep (geconsolideerd)';
      var conflictenBatch=S._conflicts.slice();S._conflicts=[];
      renderApp();setTimeout(function(){toonConflictDialog(conflictenBatch,ctxLbl);},300);
    }else{
      renderApp();saveEntiteitData(entiteitId,alleFases);
      toast('Gekoppeld aan '+entiteitNaam(entiteitId)+' — cijfers herverwerkt.','ok');
    }
  }else{
    renderApp();
    toast('Gekoppeld aan '+entiteitNaam(entiteitId)+' (geen cijfers om te herverwerken).','ok');
  }
};
