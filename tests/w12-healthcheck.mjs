// Rekenkern van financiele-health-check.html (bron: _src/, bouwen met build.py), met de hand nagerekende voorbeelden (verzonnen cijfers).
// Draaien: node tests/w12-healthcheck.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../financiele-health-check.html', import.meta.url), 'utf8');
const ctx = {};
vm.runInNewContext(html.match(/<script id="rekenkern">([\s\S]*?)<\/script>/)[1], ctx);
const K = ctx.Kern;

const basis = (x) => Object.assign({ zaakSchuld: 0,
  leeftijd: 60, partner: false, kinderen: [], uitgavenPm: 0, zaak: false,
  scen: { v: { r: 0, i: 0 }, g: { r: 0, i: 0 }, o: { r: 0, i: 0 } },
}, x);
let ok = 0;
function test(naam, fn) { fn(); ok++; console.log('ok  ' + naam); }
const bij = (a, b) => assert.ok(Math.abs(a - b) < 0.01, a + ' is niet ' + b);

test('geen partner, geen kinderen, al gestopt: geld op met 71', () => {
  // 60 t/m 66: 7 x 36.000 = 252.000, over 108.000. Vanaf 67 tekort 24.000 per jaar: 5e jaar (71) onder nul.
  const p = basis({ uitgavenPm: 3000, spaarPrive: 360000, stopOp: 55, aowLft: 67, aowPm: 1000, horizon: 90 });
  const u = K.bereken(p);
  bij(u.sim.g.jaren[6].eind, 108000);
  bij(u.sim.g.jaren[11].eind, -12000);
  assert.equal(u.sim.g.opOp, 71);
  assert.equal(u.genoeg.g, false);
  assert.equal(u.momenten.alGestopt, true);
});

test('rendement op beginsaldo, daarna uitgaven; inflatie gelijk aan rendement is nul', () => {
  const p = basis({ uitgavenPm: 1000, spaarPrive: 100000, stopOp: 50 });
  p.scen.g = { r: 10, i: 0 };
  p.scen.v = { r: 2, i: 2 };
  bij(K.simuleer(p, 'g', 62).jaren[0].eind, 98000);   // 110.000 - 12.000
  bij(K.simuleer(p, 'g', 62).jaren[1].eind, 95800);   // 107.800 - 12.000
  bij(K.simuleer(p, 'v', 62).jaren[1].eind, 76000);   // 100.000 - 2 x 12.000
});

const zaak = basis({ spaarPrive: 50000, schuldPrive: 20000, holding: 100000, heffingHolding: 25, woning: 400000, hypotheek: 450000,
  zaak: true, ebitda: 200000, factor: { v: 4, g: 5, o: 6 }, zaakSchuld: 100000, aandeel: 50, lening: 10000, heffingVerkoop: 20 });

test('vermogen nu in drie blokken, huis onder water', () => {
  const nu = K.vermogenNu(zaak);
  bij(nu.vrij, 105000);                        // 50.000 - 20.000 + 75.000
  bij(nu.huis, -50000);
  bij(nu.zaak.v, 360000);                      // (800.000 - 100.000) / 2 + 10.000
  bij(nu.zaak.g, 460000);
  bij(nu.zaak.o, 560000);
  bij(nu.zaakNaBelasting.v, 290000);           // 350.000 x 0,8 + 10.000
});

test('schuif verkoopprijs -50% en niet verkopen', () => {
  bij(K.opbrengst({ ...zaak, knop: { zaak: -50 } }, 'v'), 150000); // 175.000 x 0,8 + 10.000
  assert.equal(K.opbrengst({ ...zaak, nietVerkopen: true }, 'v'), 0);
});

test('schulden van de zaak groter dan de waarde: nul, niet negatief', () => {
  bij(K.vermogenNu({ ...zaak, zaakSchuld: 5000000, lening: 0 }).zaak.o, 0);
});

test('zonder factor geen verzonnen waarde', () => {
  const p = { ...zaak, factor: { v: null, g: null, o: null } };
  assert.equal(K.vermogenNu(p).zaak.g, null);
  bij(K.opbrengst(p, 'g'), 10000);             // alleen de lening
  assert.ok(K.bereken(p).punten.some((t) => t.includes('niet berekend')));
});

test('privéschulden groter dan bezit en geen inkomen', () => {
  const u = K.bereken(basis({ leeftijd: 45, uitgavenPm: 2000, schuldPrive: 50000 }));
  bij(u.nu.vrij, -50000);
  bij(u.sim.g.jaren[0].eind, -74000);
  assert.equal(u.sim.g.opOp, 45);
  assert.equal(u.horizon, null);
  assert.equal(u.genoeg.g, null);
  assert.ok(u.punten.some((t) => t.includes('schulden zijn groter')));
});

test('kind: studie, deur uit, eenmalige hulp en einde hypotheek', () => {
  const p = basis({ leeftijd: 50, uitgavenPm: 4000, inkomen: 5000, hypPm: 1000, hypJaren: 2, stopOp: 67, aowLft: 67,
    kinderen: [{ leeftijd: 17, thuis: true, uit: 19, kosten: 500, studieVan: 18, studieTot: 20, studiePm: 300, hulp: 10000, hulpOp: 19 }] });
  const j = K.simuleer(p, 'g', 60).jaren;
  bij(j[0].eind, 0);                            // 60.000 - 48.000 - 12.000
  bij(j[1].eind, -3600);                        // plus studie 3.600
  bij(j[2].eind, 800);                          // -3.600 + 60.000 - 42.000 - 3.600 - 10.000
  assert.deepEqual(Array.from(j[0].tags), ['Kinderen thuis', 'Werken']);
  assert.deepEqual(Array.from(j[2].tags), ['Studerend', 'Kinderen de deur uit', 'Werken']);
});

test('hypotheeklast blijft in euro\'s gelijk en weegt minder door inflatie', () => {
  const p = basis({ hypPm: 1000, hypJaren: 2 });
  p.scen.g = { r: 0, i: 10 };
  const j = K.simuleer(p, 'g', 63).jaren;
  bij(j[1].uitgaven, 12000 / 1.1);
  bij(j[2].uitgaven, 0);
});

test('AOW op 67 jaar en 3 maanden telt in het eerste jaar voor driekwart; partner op eigen leeftijd', () => {
  const p = basis({ leeftijd: 67, stopOp: 60, aowLft: 67.25, aowPm: 1000, partner: true, partnerLeeftijd: 65,
    partnerInkomen: 2000, partnerStopOp: 66, pAowLft: 67, pAowPm: 500 });
  const j = K.simuleer(p, 'g', 70).jaren;
  bij(j[0].inkomen, 9000 + 24000);
  bij(j[1].inkomen, 12000);                     // partner 66: gestopt, nog geen AOW
  bij(j[2].inkomen, 12000 + 6000);
});

test('minder werken, stoppen met schuif, verkoop eenmaal op het stopmoment', () => {
  const p = { ...zaak, leeftijd: 55, inkomen: 5000, minderOp: 58, inkomenMinder: 3000, stopOp: 62, knop: { stop: -2 } };
  const s = K.simuleer(p, 'g', 70);
  assert.equal(K.momenten(p).stop, 60);
  bij(s.jaren[2].inkomen, 60000);
  bij(s.jaren[3].inkomen, 36000);
  bij(s.jaren[5].inkomen, 0);
  bij(s.jaren[5].vrijgekomen, 370000);          // 450.000 x 0,8 + 10.000
  assert.equal(s.jaren.filter((j) => j.vrijgekomen > 0).length, 1);
});

test('al gestopt: schuif verandert het verleden niet, verkoop is nu', () => {
  const p = { ...zaak, stopOp: 58, knop: { stop: 5 } };
  assert.equal(K.momenten(p).stop, 58);
  assert.equal(K.momenten(p).verkoop, 60);
});

test('geen externe verzoeken, opslag of bezoektelling in de pagina', () => {
  const inhoud = html.slice(html.indexOf('<main>'), html.indexOf('</main>'));
  assert.doesNotMatch(inhoud, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|document\.cookie|<link |@import|url\(|\ssrc=/);
  // Alleen klikbare bronlinks naar officiele sites, geen andere adressen.
  const adressen = inhoud.match(/https?:\/\/[^"'\s<)]+/g) || [];
  assert.ok(adressen.length > 5);
  for (const u of adressen) {
    assert.match(u, /^https:\/\/(www\.belastingdienst\.nl|www\.rijksoverheid\.nl|ondernemersplein\.overheid\.nl)\//);
    assert.ok(inhoud.includes('<a href="' + u + '" target="_blank" rel="noopener noreferrer">'), u);
  }
  // Buiten de inhoud: alleen eigen scripts en stijlen van de site; de bezoektelling staat op deze pagina uit.
  for (const m of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) assert.match(m[1], /^\.\/assets\/kvm(-omgeving)?\.js$/);
  assert.match(inhoud, /data-kvm-telemetrie="uit"/);
  const kvm = fs.readFileSync(new URL('../assets/kvm.js', import.meta.url), 'utf8');
  assert.ok(kvm.indexOf('data-kvm-telemetrie="uit"') > 0 && kvm.indexOf('data-kvm-telemetrie="uit"') < kvm.indexOf('sendBeacon'));
  assert.ok(!html.includes('\u2014') && !html.includes('\u2013'), 'gedachtestreepje gevonden');
});

test('openbare pagina: indexeerbaar, sitemap, korte waarschuwing; bron en gebouwde pagina gelijk', () => {
  assert.doesNotMatch(html, /noindex/);
  assert.match(html, /<meta name="description" content="[^"]{50,}">/);
  assert.match(html, /<p class="klein" data-rekenhulp>Rekenhulp, geen fiscaal of financieel advies\.<\/p>/);
  // 'niet gecontroleerd door een fiscalist' staat alleen in het uitklapblok met de belastingregels.
  assert.equal(html.split('niet gecontroleerd door een fiscalist').length - 1, 1);
  assert.match(html, /<details id="regels">[\s\S]{0,300}niet gecontroleerd door een fiscalist/);
  assert.ok(fs.readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8').includes('https://koersvoormorgen.nl/financiele-health-check<'));
  const bron = fs.readFileSync(new URL('../_src/financiele-health-check.html', import.meta.url), 'utf8');
  assert.ok(html.includes(bron), 'gebouwde pagina loopt achter op _src');
});

test('geen marktcijfers of bronverwijzing van derden; factorvelden beginnen leeg', () => {
  assert.doesNotMatch(html, /dealsuite|brookz|overname ?barometer|SECTOREN/i);
  for (const n of ['fv', 'fg', 'fo']) assert.match(html, new RegExp('name="' + n + '"></label>'));
});

// Belasting: met de hand nagerekend.
test('box 2 rond de schijfgrens, alleen en met fiscale partner', () => {
  bij(K.box2(0, 2027), 0);
  bij(K.box2(68843, 2027), 16178.105);          // 68.843 x 23,5%
  bij(K.box2(68844, 2027), 16178.395);          // plus 1 x 29%
  bij(K.box2(100000, 2027), 25213.635);         // plus 31.157 x 29%
  bij(K.box2(137686, 2027, true), 32356.21);    // twee keer de lage schijf
  bij(K.box2(137687, 2027, true), 32356.50);
});

test('box 2: tijdelijk lager tot en met 2030, vanaf 2031 weer hoger; spreiden', () => {
  bij(K.box2(100000, 2030), 25213.635);
  bij(K.box2(100000, 2031), 26525.205);         // 68.843 x 24,5% + 31.157 x 31%
  bij(K.box2Gespreid(200000, 2027, false, 4), 47000);      // 4 x 50.000 x 23,5%
  bij(K.box2Gespreid(200000, 2030, false, 2), 51738.84);   // 25.213,635 + 26.525,205
  bij(K.box2Gespreid(100000, 2027, false, null), 25213.635);
});

test('box 3 rond de vrijstelling en de schuldendrempel', () => {
  bij(K.box3(60280, 0, 0), 0);
  bij(K.box3(0, 120560, 0, true), 0);
  bij(K.box3(100000, 0, 0), 181.59984);         // 1.270 x 39,72% x 36%
  bij(K.box3(0, 100000, 0), 912.28896);         // 6.380 x 39,72% x 36%
  bij(K.box3(0, 100000, 3900), 912.28896);      // schuld tot de drempel telt niet
  bij(K.box3(100000, 100000, 13900), 1810.11078);   // (1.270 + 6.380 - 285) x 68,27% x 36%
  bij(K.box3(0, 200000, 0, true), 1824.57792);  // 12.760 x 39,72% x 36%
});

const verkoop = basis({ zaak: true, ebitda: 200000, factor: { v: 5, g: 5, o: 5 }, aandeel: 100, box2: true, rechtsvorm: 'holding', stopOp: 60 });

test('verkoop: holding, privé aandelen, eenmanszaak en eigen percentage', () => {
  bij(K.verkoopDetail(verkoop, 'g').belasting, 286213.635);   // 16.178,105 + 931.157 x 29%
  bij(K.verkoopDetail({ ...verkoop, rechtsvorm: 'prive', verkrijgingsprijs: 18000 }, 'g').belasting, 280993.635);
  bij(K.verkoopDetail({ ...verkoop, rechtsvorm: 'prive', verkrijgingsprijs: 2000000 }, 'g').belasting, 0);
  const ez = K.verkoopDetail({ ...verkoop, rechtsvorm: 'ez' }, 'g');
  assert.equal(ez.methode, 'niet'); bij(ez.netto, 1000000);
  bij(K.verkoopDetail({ ...verkoop, rechtsvorm: 'ez', heffingVerkoop: 20 }, 'g').netto, 800000);
});

test('geld al in de holding en verkoop nu delen de lage schijf; later niet', () => {
  const p = { ...verkoop, ebitda: 20000, holding: 50000 };
  bij(K.vermogenNu(p).holdingBelasting, 11750);               // 50.000 x 23,5%
  bij(K.verkoopDetail(p, 'g').belasting, 27963.635);          // box2(150.000) 39.713,635 min 11.750
  bij(K.verkoopDetail({ ...p, stopOp: 62 }, 'g').belasting, 25213.635);
  bij(K.verkoopDetail({ ...p, rechtsvorm: 'prive' }, 'g').belasting, 27963.635);
});

test('box 3 per jaar: eerste jaar zonder holdinggeld, daarna op het saldo', () => {
  const p = basis({ spaarPrive: 100000, beleggingPct: 0, box3: true, stopOp: 50 });
  const j = K.simuleer(p, 'g', 62).jaren;
  bij(j[0].box3, 181.59984); bij(j[0].eind, 99818.40016);
  bij(j[1].box3, 180.76805); bij(j[1].eind, 99637.63211);     // 99.818,40: aandeel 39,61%
  const h = K.simuleer(basis({ holding: 200000, heffingHolding: 0, beleggingPct: 100, box3: true, stopOp: 50 }), 'g', 62).jaren;
  bij(h[0].box3, 0);
  bij(h[1].box3, K.box3(0, 200000, 0));
});

test('gerekende belasting per uitkomst telt op', () => {
  const u = K.bereken({ ...verkoop, holding: 100000, box3: true, beleggingPct: 50, horizon: 70, factor: { v: 4, g: 5, o: 6 } });
  for (const s of ['v', 'g', 'o']) {
    const b = u.belasting[s];
    bij(b.totaal, b.holding + b.verkoop + b.box3Totaal);
    bij(b.box3Totaal, u.sim[s].jaren.filter((j) => j.lft < 70).reduce((t, j) => t + j.box3, 0));
  }
  assert.ok(u.belasting.v.verkoop < u.belasting.g.verkoop && u.belasting.g.verkoop < u.belasting.o.verkoop);
});

// Bevindingen onafhankelijke controle.
test('box 2 per kalenderjaar: holdinguitkering en verkoop delen de lage schijf', () => {
  const p = { ...verkoop, holding: 120000, uitkeerJaren: 2, stopOp: 61, rechtsvorm: 'prive', ebitda: 12000 }; // winst 60.000 in 2028
  bij(K.verkoopDetail(p, 'g').belasting, 16913.635);          // box2(120.000) 31.013,635 min box2(60.000) 14.100
  // Holding, 3 jaar uitkeren, verkoop in 2028: 2028 en 2029 delen de schijf met 40.000 uit de holding, 2030 niet.
  const h = { ...p, rechtsvorm: 'holding', uitkeerJaren: 3, ebitda: 36000 };   // waarde 180.000, 60.000 per jaar
  // box2(100.000)=25.213,635; box2(40.000)=9.400; tweemaal 15.813,635, plus box2(60.000)=14.100
  bij(K.verkoopDetail(h, 'g').belasting, 45727.27);
  const u = K.bereken({ ...h, horizon: 70 });
  bij(u.belasting.g.totaal, u.belasting.g.holding + u.belasting.g.verkoop + u.belasting.g.box3Totaal);
  bij(u.belasting.g.holding + u.belasting.g.verkoop, 3 * 9400 + 45727.27);
});

test('zaak zonder EBITDA of factoren: geen oordeel', () => {
  const p = basis({ zaak: true, uitgavenPm: 1000, spaarPrive: 1000000, horizon: 80, factor: { v: 4, g: 5, o: 6 }, ebitda: null });
  for (const q of [p, { ...p, ebitda: 100000, factor: { v: null, g: 5, o: 6 } }]) {
    const u = K.bereken(q);
    assert.equal(u.zaakOnbekend, true);
    assert.deepEqual([u.genoeg.v, u.genoeg.g, u.genoeg.o], [null, null, null]);
  }
  assert.equal(K.bereken({ ...p, nietVerkopen: true }).genoeg.g, true);
  assert.equal(K.bereken({ ...p, zaak: false }).zaakOnbekend, false);
});

test('halve leeftijden: bedrag valt in het eerste jaar waarin de leeftijd bereikt is', () => {
  const j = K.simuleer(basis({ huisVrij: 100000, huisOp: 65.5, stopOp: 50 }), 'g', 70).jaren;
  bij(j[5].vrijgekomen, 0); bij(j[6].vrijgekomen, 100000);    // 66 jaar
  assert.equal(j.filter((x) => x.vrijgekomen > 0).length, 1);
  const k = K.simuleer(basis({ stopOp: 50, kinderen: [{ leeftijd: 17, hulp: 5000, hulpOp: 19.5 }] }), 'g', 66).jaren;
  assert.deepEqual(Array.from(k, (x) => x.hulp), [0, 0, 0, 5000, 0, 0]);
});

test('box 3 telt alleen wat al uit de holding is; halve stopleeftijd; onbekende schuld van de zaak', () => {
  const p = basis({ holding: 120000, uitkeerJaren: 3, box2: true, box3: true, stopOp: 50 });
  const q = basis({ spaarPrive: (120000 - K.holdingBelasting(p)) / 3, box3: true, stopOp: 50 });
  bij(K.simuleer(p, 'g', 62).jaren[1].box3, K.simuleer(q, 'g', 62).jaren[1].box3);
  const j = K.simuleer(basis({ stopOp: 60.5, inkomen: 3000 }), 'g', 70).jaren.find((x) => x.lft === 60);
  bij(j.inkomen, 18000);
  const z = basis({ zaak: true, ebitda: 100000, factor: { v: 4, g: 4, o: 4 }, aandeel: 100, horizon: 80 });
  delete z.zaakSchuld;
  assert.equal(K.bereken(z).zaakOnbekend, true);
  assert.equal(K.bereken({ ...z, zaakSchuld: 0 }).zaakOnbekend, false);
});

test('uitsplitsing per bron telt op tot het inkomen; opname en tekort tot het gat', () => {
  const p = basis({ uitgavenPm: 3000, spaarPrive: 50000, inkomen: 2000, stopOp: 62, aowPm: 1000, pensioenPm: 500, overigPm: 100, horizon: 80,
    partner: true, partnerLeeftijd: 58, partnerInkomen: 1500, partnerStopOp: 65, pAowPm: 900, pPensioenPm: 400 });
  for (const j of K.simuleer(p, 'g', 80).jaren) {
    bij(Object.values(j.bron).reduce((a, b) => a + b, 0), j.inkomen);
    bij(j.opname + j.tekort, Math.max(0, j.uitgaven - j.inkomen));
    if (j.eind < 0) assert.ok(j.tekort > 0); else bij(j.tekort, 0);
  }
});

console.log(ok + ' tests geslaagd');
