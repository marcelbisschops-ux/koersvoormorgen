// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// KVM-047: de ENIGE notatie voor bestandsgrootte in het hele platform (hoofdapp, adviseursportaal, beheer). Geen '0,0 MB' voor kleine
// bestanden: onder 1 KB in bytes, daarna KB met één decimaal, vanaf 1 MB in MB; onbekend of ongeldig = 'Grootte onbekend'.
function kvmOmvang(bytes){
  if(bytes==null||(typeof bytes==='string'&&!bytes.trim())||typeof bytes==='boolean'||!Number.isFinite(Number(bytes))||Number(bytes)<0)return 'Grootte onbekend';
  bytes=Number(bytes);
  if(bytes<1024)return bytes+(bytes===1?' byte':' bytes');
  var kb=Math.round(bytes/1024*10)/10;
  return kb<1024?kb.toLocaleString('nl-NL',{maximumFractionDigits:1})+' KB':(bytes/1048576).toLocaleString('nl-NL',{maximumFractionDigits:1})+' MB';
}
