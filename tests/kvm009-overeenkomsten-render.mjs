// Release-regressie: een laat documentantwoord tekent in het huidige blok van dezelfde sessie.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../mna/06-schermen.js',import.meta.url),'utf8');
const start=src.indexOf('function laadMijnOvereenkomsten(){'),end=src.indexOf('\n  laadMijnOvereenkomsten();',start);
assert(start>0&&end>start);
const block=src.slice(start,end)+'\nlaadMijnOvereenkomsten();';
const tick=()=>new Promise(r=>setImmediate(r));
const dom=()=>({innerHTML:'',querySelectorAll:()=>[]});
async function proef(wissel){
 let resolve;let current=dom();const old=current;
 const ctx={S:{code:'K_SYNTH',traject:{koper_vrijgegeven:1}},WORKER:'https://synthetisch.invalid',encodeURIComponent,isKoper:()=>true,
 ge:()=>current,esc:s=>String(s),fetchMetTimeout:()=>new Promise(r=>{resolve=r})};
 vm.createContext(ctx);vm.runInContext(block,ctx);current=dom();
 if(wissel==='nieuw-zelfde')ctx.S={code:'K_SYNTH',traject:{koper_vrijgegeven:1}};
 else if(wissel==='code')ctx.S.code='K_ANDER';
 else if(wissel)ctx.S={code:'K_ANDER'};
 resolve({json:async()=>({ok:true,documenten:[{profiel:'NDA@1',status:'verstuurd'},{profiel:'LOI@1',status:'goedgekeurd'}]})});
 await tick();await tick();
 assert.equal(old.innerHTML,'','oud, losgeraakt element blijft ongemoeid');
 if(wissel)assert.equal(current.innerHTML,'','antwoord andere sessie wordt genegeerd');
 else {assert(current.innerHTML.includes('Geheimhoudingsovereenkomst'));assert(current.innerHTML.includes('Letter of Intent'));assert.equal((current.innerHTML.match(/class="mo-rij"/g)||[]).length,2)}
}
async function voorVrijgave(){
 let resolve;const cur=dom();
 const ctx={S:{code:'K_SYNTH',traject:{koper_vrijgegeven:0}},WORKER:'https://synthetisch.invalid',encodeURIComponent,isKoper:()=>true,ge:()=>cur,esc:x=>String(x),fetchMetTimeout:()=>new Promise(r=>{resolve=r})};
 vm.createContext(ctx);vm.runInContext(block,ctx);
 resolve({json:async()=>({ok:true,documenten:[{profiel:'NDA@1',status:'verstuurd'},{profiel:'LOI@1',status:'goedgekeurd'},{profiel:'BEM@1',status:'verstuurd'}]})});
 await tick();await tick();
 assert(cur.innerHTML.includes('Geheimhoudingsovereenkomst'));
 assert.equal((cur.innerHTML.match(/class="mo-rij"/g)||[]).length,1,'vóór vrijgave alleen de NDA-rij, geen dode knoppen voor andere soorten');
 assert(!cur.innerHTML.includes('Letter of Intent')&&!cur.innerHTML.includes('Bemiddelingsovereenkomst'));
}
await voorVrijgave();
await proef(false);await proef(true);await proef('nieuw-zelfde');await proef('code');
console.log('KVM009 async dashboard: 5 scenario’s PASS (incl. alleen NDA vóór vrijgave) (huidig blok en sessiewissel).');
// Verversing na elke reactie: akkoord, wijziging vragen en ondertekenen moeten het overzicht opnieuw laden.
for (const marker of ["toast('Akkoord geregistreerd.','ok');", "toast('Wijziging aangevraagd. De begeleider is op de hoogte.','ok');", "getekend. De adviseur is op de hoogte gesteld.','ok');"]) {
  const i = src.indexOf(marker); assert(i > 0, marker);
  assert(src.slice(i, i + 220).includes('laadMijnOvereenkomsten()'), 'overzicht ververst niet na: ' + marker);
}
console.log('KVM009 verversing na akkoord, wijziging en ondertekenen: PASS');
