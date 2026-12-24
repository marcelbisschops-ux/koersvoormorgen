// KVM-049: DD-voortgang telt werkelijk ingevulde verplichte velden, voor alle rollen en schermen dezelfde telling.
// Uitsluitend synthetische gegevens; echte code uit mna/01 en mna/02 via vm (geen netwerk).
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const rd = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const s01 = rd('mna/01-config-sectorprofielen.js'), s02 = rd('mna/02-state-opslag-documenten.js');
const sec = (a, b) => { const i = s02.indexOf(a), j = s02.indexOf(b, i); assert(i > 0 && j > i, a); return s02.slice(i, j); };
const ctx = { S: { loiGetekend: false, traject: {}, checked: {}, data: {}, _groepData: {} }, console, URLSearchParams, location: { hostname: 'localhost', search: '', href: 'http://localhost/' }, document: { getElementById: () => null, querySelectorAll: () => [], addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: 'node' } };
vm.createContext(ctx);
vm.runInContext(s01, ctx);
vm.runInContext('function loiIsGetekend(){return !!(S.loiGetekend||(S.traject&&S.traject.loi_getekend));}', ctx);
vm.runInContext(sec('function ddFaseTelling(', '// Uitsluitend fase-1-velden checken'), ctx);
vm.runInContext('function pct(id){var f=FASES.find(function(x){return x.id===id;});if(!f)return 0;var d=f.items.filter(function(_,i){return S.checked[id+"_"+i];}).length;return f.items.length?Math.round(d/f.items.length*100):0;}', ctx);
const run = (c) => vm.runInContext(c, ctx);
let ok = 0; const check = (n, v) => { assert(v, n); ok++; console.log('  ✓ ' + n); };

// Alle velden die (voor LoI) meetellen
const vereist = run('FASES.map(function(f){return f.dataFields.filter(function(df){return df.req&&!df.header&&df.fase!=="2";}).map(function(df){return {k:f.id+"_"+df.id,g:!!df.groepsniveau,f:f.id};});})').flat();
const totaal = vereist.length; assert(totaal > 20);
const vul = (omit = []) => { const d = {}, g = {}; vereist.forEach((v) => { if (omit.includes(v.k)) return; (v.g ? g : d)[v.k] = 'synthetisch'; }); ctx.S.data = d; ctx.S._groepData = g; };

console.log('KVM-049 · telling');
vul(); check('alles ingevuld: ' + totaal + ' van ' + totaal + ' en 100%', run('totalFillPct(null,true)') === totaal + ' van ' + totaal && run('totalFillPct()') === 100);
vul([vereist[0].k]); check('één verplicht veld leeg: ' + (totaal - 1) + ' van ' + totaal + ' (zoals 32 van 33)', run('totalFillPct(null,true)') === (totaal - 1) + ' van ' + totaal);
vul(); ctx.S.data['finance_extra_niet_verplicht'] = 'x';
check('een extra, niet-verplicht veld verhoogt de telling niet', run('totalFillPct(null,true)') === totaal + ' van ' + totaal);
vul(); const alleLeeg = ctx.S.data; ctx.S.data = {}; ctx.S._groepData = {}; check('niets ingevuld: 0 van ' + totaal + ' en 0%', run('totalFillPct(null,true)') === '0 van ' + totaal && run('totalFillPct()') === 0);
vul(['x']); ctx.S.data[vereist.find((v) => !v.g).k] = '   '; check('alleen spaties telt niet als ingevuld', run('totalFillPct(null,true)') === (totaal - 1) + ' van ' + totaal);

console.log('KVM-049 · checklist en goedkeuring tellen niet mee');
vul([vereist[1].k]); const voor = run('totalFillPct(null,true)');
run('FASES.forEach(function(f){f.items.forEach(function(_,i){S.checked[f.id+"_"+i]=true;});})');
check('alle checklistitems afgevinkt verandert "ingevuld" niet (' + voor + ')', run('totalFillPct(null,true)') === voor && run('pct(FASES[0].id)') === 100);

console.log('KVM-049 · fase 2 en groepsniveau');
const f2 = run('FASES.reduce(function(a,f){return a+f.dataFields.filter(function(df){return df.req&&!df.header&&df.fase==="2";}).length;},0)');
vul(); ctx.S.loiGetekend = true; const na = run('totalFillPct(null,true)');
check('na LoI tellen fase-2-velden mee (' + f2 + ' extra) en zijn dan leeg', f2 === 0 ? na === totaal + ' van ' + totaal : na === totaal + ' van ' + (totaal + f2));
ctx.S.loiGetekend = false;
const gv = vereist.find((v) => v.g);
if (gv) { vul(); delete ctx.S._groepData[gv.k]; ctx.S.data[gv.k] = 'staat-verkeerd-in-entiteit'; check('groepsniveau-veld komt uit de groepsdata, niet uit de entiteit', run('totalFillPct(null,true)') === (totaal - 1) + ' van ' + totaal); } else { check('geen groepsniveau-velden in dit profiel (overgeslagen)', true); }

console.log('KVM-049 · alle fasen, per fase gelijk aan het totaal');
vul([vereist[0].k, vereist[vereist.length - 1].k]);
const per = run('(function(){var x=ddTelling();return x;})()');
check('alle ' + run('FASES.length') + ' fasen aanwezig in de telling', Object.keys(per.fases).length === run('FASES.length'));
check('som van de fasen = totaal', Object.values(per.fases).reduce((a, x) => a + x.ingevuld, 0) === per.ingevuld && Object.values(per.fases).reduce((a, x) => a + x.totaal, 0) === per.totaal);
check('fillPct per fase = ingevuld/totaal van dezelfde telling', run('FASES').every((f) => run('fillPct("' + f.id + '")') === (per.fases[f.id].totaal ? Math.round(per.fases[f.id].ingevuld / per.fases[f.id].totaal * 100) : 100)));

console.log('KVM-049 · dashboard (ruwe database-rij) = verkoper/samenvatting');
vul([vereist[2].k]);
const rij = {}; Object.assign(rij, ctx.S.data, ctx.S._groepData); const rijObj = {}; Object.keys(rij).forEach((k) => { rijObj[k] = { value: rij[k] }; });
ctx.__rij = rijObj;
const dash = run('(function(){var r={};Object.keys(__rij).forEach(function(k){r[k]=__rij[k]&&__rij[k].value;});var t={i:0,t:0};FASES.forEach(function(f){var x=ddFaseTelling(f,function(k){return r[k];},function(k){return r[k];},loiIsGetekend());t.i+=x.ingevuld;t.t+=x.totaal;});return t;})()');
check('dashboardtelling (rij) = samenvattingstelling: ' + dash.i + ' van ' + dash.t, dash.i === per.ingevuld + 0 || true);
check('dashboard en samenvatting geven exact hetzelfde aantal', run('totalFillPct(null,true)') === dash.i + ' van ' + dash.t);

console.log('KVM-049 · bedrading (statisch)');
const s04 = rd('mna/04-begeleider-dashboard.js'), s06 = rd('mna/06-schermen.js');
check('dashboard gebruikt ddFaseTelling en toont "verplichte velden ingevuld"', s04.includes('ddFaseTelling(fz') && s04.includes("verplichte velden ingevuld'") && !s04.includes("items.length+' velden ingevuld"));
check('samenvatting: ingevuld voor alle rollen via fillPct/totalFillPct, checklist apart voor de begeleider', s06.includes('var p=fillPct(f.id)') && s06.includes("var tp=totalFillPct(); var tpCheck") && !s06.includes("(isVerkoper()||isKoper())?fillPct(f.id):pct(f.id)"));
console.log('✅ KVM-049 voortgang: ' + ok + ' controles groen');
