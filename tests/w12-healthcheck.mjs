// Rekenkern van proef/health-check.html, met met de hand nagerekende voorbeelden (verzonnen cijfers).
// Draaien: node tests/w12-healthcheck.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../proef/health-check.html', import.meta.url), 'utf8');
const ctx = {};
vm.runInNewContext(html.match(/<script id="rekenkern">([\s\S]*?)<\/script>/)[1], ctx);
const K = ctx.Kern;

const basis = (x) => Object.assign({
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

test('geen externe verzoeken of opslag in de pagina', () => {
  assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\/|<link |@import|url\(|\ssrc=/);
  assert.ok(!html.includes('\u2014') && !html.includes('\u2013'), 'gedachtestreepje gevonden');
});

test('geen marktcijfers of bronverwijzing van derden; factorvelden beginnen leeg', () => {
  assert.doesNotMatch(html, /dealsuite|brookz|overname ?barometer|SECTOREN/i);
  for (const n of ['fv', 'fg', 'fo']) assert.match(html, new RegExp('name="' + n + '"></label>'));
});

console.log(ok + ' tests geslaagd');
