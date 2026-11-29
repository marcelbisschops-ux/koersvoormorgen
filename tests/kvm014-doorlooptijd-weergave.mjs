// KVM-014: weergave van logduur; geen AI-/modeltest of netwerk.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
let tussen=true,n=0;const ctx={console,window:{},isTussen:()=>tussen,fetch:()=>{throw Error('Netwerk verboden');}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(new URL('../mna/16-financieel.js',import.meta.url),'utf8'),ctx);
const basis=(duur,aantal=1,totaal=0,analyses=1)=>({meting:{totaal,uit_voorstel:0,handmatig:totaal,herkomst:{kvm:0,ai:0},acceptatie_voorstellen_pct:null,doorlooptijd_uren_mediaan:{voorstel:null,handmatig:null},beslist:{voorstel:0,handmatig:0},ai:{analyses,input_tokens:0,output_tokens:0,gemeten_analyses:aantal,doorlooptijd_ms_mediaan:duur}}});
const check=(naam,fn)=>{fn();n++;};
check('nulduur zichtbaar zonder normalisaties',()=>assert.match(ctx.finMetingHtml(basis(0)),/0 sec\. \(1 gemeten analyse\)/));
check('Nederlandse secondennotatie',()=>assert.match(ctx.finMetingHtml(basis(1250,2)),/1,3 sec\. \(2 gemeten analyses\)/));
for(const [naam,duur] of [['ontbrekend',undefined],['onbekend',null],['negatief',-1],['oneindig',Infinity],['tekst','<img src=x onerror=alert(1)>']])check(naam+' is niet vastgelegd',()=>{const h=ctx.finMetingHtml(basis(duur));assert.match(h,/verwerkingstijd: niet vastgelegd/);assert(!h.includes('<img'));});
check('verkoper ziet niets',()=>{tussen=false;assert.equal(ctx.finMetingHtml(basis(1000)),'');tussen=true;});
check('zonder normalisaties en analyses blijft verborgen',()=>assert.equal(ctx.finMetingHtml(basis(null,0,0,0)),''));
check('bestaande handmatige telling blijft zichtbaar',()=>assert.match(ctx.finMetingHtml(basis(null,0,1,0)),/1 handmatig/));
check('niets gefingeerd als besparing',()=>{const h=ctx.finMetingHtml(basis(1000));assert.match(h,/geen berekening van bespaarde uren/);assert(!/bespaard:|besparing:/i.test(h));});
console.log('KVM014 logduurweergave: '+n+'/'+n+' PASS; geen modelaanroepen.');
