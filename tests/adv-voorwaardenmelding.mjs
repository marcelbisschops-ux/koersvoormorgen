// Bevinding MFA-productieproef 11-12: "Op longlist zetten" op de kaart toonde de ruwe code voorwaarden_niet_geaccepteerd.
// Eén vertaling (wrVertaalFout) voor wrApi, bvApi en de kaartmatch. Echte functiebronnen in een vm-context, geen netwerk.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
let n = 0, fout = 0; const ok = (c, m, d) => { n++; if (c) console.log('✓ ' + m); else { fout++; console.log('✗ ' + m + (d !== undefined ? '  ' + JSON.stringify(d).slice(0, 300) : '')); } };
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const bron = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const fnBron = (src, naam) => { const i = src.indexOf('function ' + naam + '('); if (i < 0) throw new Error('niet gevonden: ' + naam); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; } return src.slice(i, j + 1); };
const RUW = 'voorwaarden_niet_geaccepteerd';
const mk = (extra) => { const c = Object.assign({ console, WORKER: 'https://synth.invalid', G: { token: 'tok', trajecten: [{ id: 'T1', kantoor_naam: 'Synth BV' }] }, antwoord: { status: 403, json: { error: RUW } }, meldingen: [],
  fetchMetTimeout: async () => ({ status: c.antwoord.status, json: async () => JSON.parse(JSON.stringify(c.antwoord.json)) }) }, extra || {}); vm.createContext(c); return c; };
const W = bron('adv-werkruimte.js'), B = bron('adv-bezoek.js'), P = bron('adv-persoonlijk.js');

// 1. helper
{ const c = mk(); vm.runInContext(fnBron(W, 'wrVertaalFout'), c);
  const t = c.wrVertaalFout({ error: RUW });
  ok(!t.error.includes(RUW) && /Accepteer eerst de voorwaarden van dit traject/.test(t.error), 'helper: ruwe code wordt een begrijpelijke melding', t);
  ok(c.wrVertaalFout({ error: 'iets anders' }).error === 'iets anders', 'helper: andere fouten ongewijzigd');
  ok(JSON.stringify(c.wrVertaalFout(null)) === '{}', 'helper: leeg antwoord veilig'); }
// 2. wrApi gebruikt de helper
{ const c = mk(); vm.runInContext(fnBron(W, 'wrVertaalFout') + '\n' + fnBron(W, 'wrApi'), c);
  const r = await c.wrApi('POST', '/x', {}); ok(r.status === 403 && !String(r.json.error).includes(RUW), 'wrApi: geen ruwe code', r); }
// 3. bvApi in adv.html (helper aanwezig) en in mna.html (helper afwezig: ongewijzigd, geen ReferenceError)
for (const metHelper of [true, false]) {
  const c = mk({ BV: { opts: {} } }); c.bvVensterActueel = () => true; c.bvTraject = () => true;
  vm.runInContext((metHelper ? fnBron(W, 'wrVertaalFout') + '\n' : '') + fnBron(B, 'bvApi'), c);
  let r, err = null; try { r = await c.bvApi('POST', '/x', {}); } catch (e) { err = e; }
  ok(!err && r.status === 403 && (metHelper ? !String(r.json.error).includes(RUW) : r.json.error === RUW), 'bvApi ' + (metHelper ? 'in adv.html: vertaald' : 'in mna.html: geen fout, eigen afhandeling blijft'), err ? String(err) : r);
}
// 4. kaartmatch (de gevonden route): de melding in het scherm bevat de begrijpelijke tekst, niet de code
{ const c = mk({ PS: { kaart: [{ id: 'O1', naam: 'Synth Relatie BV', plaats: 'Utrecht' }], bezig: false } });
  c.p1cEigenTrajectCode = () => 'TK1'; c.psMeld = (soort, tekst) => c.meldingen.push([soort, tekst]); c.psActief = () => false; c.psTeken = () => {};
  vm.runInContext(fnBron(W, 'wrVertaalFout') + '\n' + fnBron(P, 'psKaartMatch'), c);
  c.psKaartMatch({ preventDefault() {} }, { dataset: { id: 'O1' }, traject: { value: 'T1' } });
  for (let k = 0; k < 20 && !c.meldingen.length; k++) await new Promise((r) => setImmediate(r));
  const m = c.meldingen[0] || [];
  ok(m[0] === 'fout' && !String(m[1]).includes(RUW) && /Mijn trajecten/.test(m[1]), 'kaartmatch: 403 toont de begrijpelijke melding', c.meldingen);
  ok(c.PS.bezig === false, 'kaartmatch: knop weer vrij na de fout');
  c.antwoord = { status: 200, json: { nieuw: true } }; c.meldingen.length = 0;
  c.psKaartMatch({ preventDefault() {} }, { dataset: { id: 'O1' }, traject: { value: 'T1' } });
  for (let k = 0; k < 20 && !c.meldingen.length; k++) await new Promise((r) => setImmediate(r));
  ok((c.meldingen[0] || [])[0] === 'ok' && /longlist/.test((c.meldingen[0] || [])[1]), 'kaartmatch: succes ongewijzigd', c.meldingen);
}
// 5. geen enkel adviseurspad laat de code nog rauw door
for (const [f, src] of [['adv-persoonlijk.js', P], ['adv-bezoek.js', B]]) {
  const kaal = (src.match(/then\(function \(j\) \{ return \{ status: r\.status, json: j \|\| \{\} \}/g) || []).length;
  ok(f === 'adv-bezoek.js' ? kaal === 1 : kaal === 0, f + ': ' + (f === 'adv-bezoek.js' ? 'alleen de profielbijwerking (gebruikerstoken, geen trajectgate) blijft kaal' : 'geen kale antwoordverwerking meer'), kaal);
}

// R-VW-RUWE-CODE-1211 (Codex FAIL): ook directe adviseurfetches in adv.html (uploadmodal e.a.) vertalen de code.
const ADV = fs.readFileSync(path.join(ROOT, 'adv.html'), 'utf8');
const W2 = fs.readFileSync(path.join(ROOT, 'adv-werkruimte.js'), 'utf8');
const pak2 = (src, start) => { const i = src.indexOf(start); if (i < 0) return null; let d = 0, j = src.indexOf('{', i + start.length - 1); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; } return src.slice(i, j + 1); };
const fAdv = pak2(ADV, 'function advFout('), fVert = pak2(W2, 'function wrVertaalFout(');
ok(!!fAdv && !!fVert, 'advFout en wrVertaalFout gevonden');
const cx = {}; vm.createContext(cx); vm.runInContext(fVert + '\n' + fAdv, cx);
const af = (d, a) => vm.runInContext('advFout(' + JSON.stringify(d) + ',' + JSON.stringify(a) + ')', cx);
ok(!/voorwaarden_niet_geaccepteerd/.test(af({ error: 'voorwaarden_niet_geaccepteerd' }, 'x')) && /Accepteer eerst de voorwaarden/.test(af({ error: 'voorwaarden_niet_geaccepteerd' }, 'x')), 'advFout vertaalt de trajectcode');
ok(af({ error: 'voorwaarden_niet_geaccepteerd', message: 'Serverbericht.' }, 'x') === 'Serverbericht.', 'serverbericht gaat voor');
ok(af({ error: 'Bestand te groot' }, 'x') === 'Bestand te groot' && af({}, 'Upload mislukt.') === 'Upload mislukt.', 'overige fouten en terugval ongewijzigd');
// Exacte uploadhandler uit adv.html met een gestubde 403 van de trajectgate.
const h = pak2(ADV, "ge('up-ok').onclick=async function(){");
const el = {}; const ge = (id) => (el[id] = el[id] || { textContent: '', style: {}, value: 'financieel', checked: false, disabled: false, files: [{ name: 'fictief.pdf' }] });
const cu = { ge, el, WORKER: 'https://w', tussenCode: 'TCODE', id: 'T1', FormData: class { append() {} }, toast() {}, laadDocumenten() {}, document: { body: { removeChild() {} } }, ov: {},
  fetchMetTimeout: async () => ({ status: 403, json: async () => ({ error: 'voorwaarden_niet_geaccepteerd' }) }) };
vm.createContext(cu); vm.runInContext(fVert + '\n' + fAdv + '\n' + h.replace("ge('up-ok').onclick=", 'var upload='), cu);
await vm.runInContext('upload.call(ge("up-ok"))', cu);
ok(!/voorwaarden_niet_geaccepteerd/.test(el['up-err'].textContent) && /Accepteer eerst de voorwaarden/.test(el['up-err'].textContent), 'uploadmodal: begrijpelijke melding bij 403 trajectgate', el['up-err'].textContent);
const kaalAdv = (ADV.match(/\b(d|esD)\.error\|\|'(Upload mislukt|Fout|Fout bij opslaan|Download mislukt|onbekend|onbekende fout)\./g) || []).length;
ok(kaalAdv === 0, 'adv.html: geen trajectpad toont d.error meer letterlijk', kaalAdv);
console.log(`\n${n - fout}/${n} geslaagd`); process.exit(fout ? 1 : 0);
