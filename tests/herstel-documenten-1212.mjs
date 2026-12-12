import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const lees = f => fs.readFileSync(f,'utf8');
const browser=await chromium.launch();
try {
 const page=await browser.newPage({offline:true,serviceWorkers:'block'});
 const fouten=[];
 page.on('pageerror',e=>fouten.push(e.message));
 await page.route('**/*',route=>route.abort());
 const html=lees('mna.html');
 const styles=Array.from(html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi),m=>m[1]).join('\n');
 await page.setContent('<style>'+styles+'</style><div id="app"></div>');
 const bron=(nr)=>lees('mna/'+fs.readdirSync('mna').find(f=>f.startsWith(nr+'-')));
 const stuk=(nr,a,b)=>{const s=bron(nr);return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))};
 await page.addScriptTag({content:stuk('05','function ingelogdeIdentiteit','function printDoc(')+stuk('01','function fetchMetTimeout','// White-label basis')+stuk('04','function bgMouKey','function bgMouFout')+stuk('02','function secReset','function secStartSession')});
 const uit=await page.evaluate(async()=>{
  window.esc=s=>s;window.WORKER='https://synth.invalid';window.SEC={loginAt:Date.now(),SESSION_MS:60000};
  const calls=[],audit=[];
  window.fetch=async (u,o)=>{calls.push(o.headers['x-tussen-key']);return {ok:true,status:200,json:async()=>({})}};
  window.secAuditLog=(a,b)=>audit.push([a,b.bevestigd_door]);
  const login=code=>window.S={code,rol:'tussenpersoon',traject:{begeleider_naam:code,begeleider_email:code+'@invalid'}};
  const ok=()=>document.getElementById('kennisname-ok');
  const vraag=()=>fetchMetTimeout('/mna/test/genereer',{method:'POST',headers:{'x-tussen-key':S.code}}).then(()=>true,()=>false);
  login('A');const a=vraag();const oud=ok();login('B');oud.click();
  if(await a || calls.length || audit.length || S._kennisnameGeneratie)throw Error('overdracht A');
  const b=vraag(),c=vraag();if(document.querySelectorAll('#kennisname-generatie').length!==1)throw Error('dubbele melding');
  ok().click();await Promise.all([b,c]);await vraag();
  S.traject.begeleider_email='ander@invalid';const d=vraag();ok().click();login('C');
  if(await d)throw Error('wisseling na akkoord');
  const e=bgMouApi('POST','/finaliseer',{});secReset();if((await e).ok||ok())throw Error('uitloggen');
  login('D');const f=vraag();S.rol='koper';ok().click();if(await f)throw Error('rol');
  login('E');const h=vraag();S._bgKey='gewijzigd';ok().click();if(await h)throw Error('sleutel');
  login('F');const j=bgMouApi('POST','/finaliseer',{});ok().click();await j;
  return {calls,audit};
 });
 assert.deepEqual(uit.calls,['B','B','B','F']);assert.equal(uit.audit.length,3);
 console.log('PASS sessie, wissel na klik, rol, sleutel, e-mail, uitloggen, parallel, finaliseren');
 await page.evaluate(()=>{
  document.querySelector('#app').innerHTML='<div id="mt-zij">NAVIGATIE</div><div class="fin-tabs">TABBALK</div>'+
   Array.from({length:7},(_,i)=>'<section class="fin-tabblad" style="display:none"><h2>RAPPORT'+i+'</h2><select><option>Ongekozen</option><option selected>Keuze'+i+'</option></select><textarea>Begin'+i+'\n'+('Tekst '.repeat(140))+'Einde'+i+'</textarea></section>').join('')+
   '<div style="display:flex;flex-wrap:wrap"><input id="fin-mo-1" maxlength="2000" style="flex:1;min-width:160px" value="'+('Motivering '.repeat(60))+'SLOTWAARDE"></div>'+
   '<div class="doc-analyse" style="max-height:2px;overflow:auto">LaatsteAnalyse</div><div role="dialog">VERBORGEN</div>';
 });
 await page.emulateMedia({media:'print'});
 const pdf=await page.pdf({format:'A4',printBackground:true});
 if(process.argv[2])fs.writeFileSync(process.argv[2],pdf);
 const tekst=await page.evaluate(()=>{bereidAfdrukVeldenVoor();const v=document.body.innerText;ruimAfdrukVeldenOp();return v});
 for(let i=0;i<7;i++)for(const sleutel of ['RAPPORT','Keuze','Einde'])assert(tekst.includes(sleutel+i),sleutel+i);
 assert(!/NAVIGATIE|VERBORGEN|Ongekozen|TABBALK/.test(tekst));
 assert(tekst.includes('SLOTWAARDE'));assert(tekst.includes('LaatsteAnalyse'));assert.deepEqual(fouten,[]);
 assert.equal(await page.locator('[data-kvm-afdrukwaarde]').count(),0);
 console.log('PASS 7 panelen, selecties, lange velden, analyse, verborgen bediening, PDF-bytes',pdf.length);
} finally {await browser.close()}
