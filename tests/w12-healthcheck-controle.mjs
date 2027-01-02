// Cijfercontrole: de rekenkern tegen de tweede berekening die Codex onafhankelijk schreef (tests/w12-codex-controle.js).
import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync(new URL('../financiele-health-check.html', import.meta.url), 'utf8');
const K = {}; vm.createContext(K); vm.runInContext(html.match(/<script id="rekenkern">([\s\S]*?)<\/script>/)[1], K);
const C = {}; vm.createContext(C); vm.runInContext(fs.readFileSync(new URL('w12-codex-controle.js', import.meta.url), 'utf8'), C);
let zaad = 7; const rnd = () => (zaad = (zaad * 48271) % 2147483647) / 2147483647;
const kies = (...x) => x[Math.floor(rnd() * x.length)];
const bedrag = (max) => kies(null, 0, Math.round(rnd() * max), Math.round(rnd() * max));
const geval = () => {
  const a0 = 30 + Math.floor(rnd() * 45);
  return {
    leeftijd: a0, partner: rnd() < 0.6, partnerLeeftijd: a0 - 5 + Math.floor(rnd() * 10), fiscaalPartner: rnd() < 0.5,
    kinderen: Array.from({ length: kies(0, 0, 1, 2, 3) }, () => ({ thuis: rnd() < 0.7, leeftijd: Math.floor(rnd() * 26), uit: kies(null, 18, 22, 25.5), kosten: bedrag(800), studieVan: kies(null, 18), studieTot: kies(null, 22, 24), studiePm: bedrag(600), hulp: bedrag(30000), hulpOp: kies(null, 25, 28.5) })),
    uitgavenPm: bedrag(9000), naStopPm: kies(null, -800, 500), zorgPm: bedrag(900), zorgJaren: kies(null, 5, 10), woning: bedrag(900000), hypotheek: bedrag(500000), hypPm: bedrag(2500), hypJaren: kies(null, 5, 20),
    spaarPrive: bedrag(900000), schuldPrive: bedrag(60000), holding: bedrag(1500000), heffingHolding: kies(null, null, null, 25), uitkeerJaren: kies(null, 1, 2, 3, 7, 2.4), beleggingPct: kies(null, 0, 50, 100),
    huisVrij: bedrag(200000), huisOp: kies(null, 60, 70.5, 80), zaak: rnd() < 0.8, ebitda: kies(null, bedrag(600000), 250000, -40000), factor: { v: kies(null, 3, 3.5), g: kies(4, 4.5), o: kies(5, 6) }, zaakSchuld: kies(null, 0, 100000, -50000), aandeel: kies(null, 100, 50), lening: bedrag(100000),
    rechtsvorm: kies('holding', 'prive', 'ez'), verkrijgingsprijs: bedrag(200000), heffingVerkoop: kies(null, null, null, 20), verkoopOp: kies(null, null, 55, 63.5, 70), nietVerkopen: rnd() < 0.15,
    inkomen: bedrag(9000), partnerInkomen: bedrag(5000), minderOp: kies(null, 55, 60.5), inkomenMinder: bedrag(5000), stopOp: kies(null, 45, 62, 63.5, 70), partnerStopOp: kies(null, 60, 66.5), horizon: kies(null, 85, 95, 30), overigPm: bedrag(1500),
    aowLft: kies(null, 67, 67.25), pAowLft: kies(null, 67.25), aowPm: bedrag(1500), pAowPm: bedrag(1500), pensioenPm: bedrag(3000), pPensioenPm: bedrag(2000), pensioenOp: kies(null, 65, 68), pPensioenOp: kies(null, 67),
    box2: true, box3: rnd() < 0.75, scen: { v: { r: kies(null, 0, 1), i: kies(2, 3) }, g: { r: 3, i: 2 }, o: { r: kies(5, 7), i: kies(0, 2) } },
  };
};
const gelijk = (a, b) => (a === null || b === null) ? a === b : Math.abs(a - b) <= Math.max(1, Math.abs(a) * 1e-6);
const N = +(process.env.N || 5000); const afwijking = {}; let mis = 0;
for (let i = 0; i < N; i++) {
  const p = geval(); const kopie = () => JSON.parse(JSON.stringify(p));
  const nu = K.Kern.vermogenNu(kopie()); const c = C.controle(kopie());
  const max = Math.max(105, p.horizon > p.leeftijd ? Math.min(p.horizon, 120) : 0, p.leeftijd + 1);
  const v = { holdingBelasting: [nu.holdingBelasting, c.holdingBelasting], vrij: [nu.vrij, c.vrij], huis: [nu.huis, c.huis] };
  for (const s of ['v', 'g', 'o']) {
    const sim = K.Kern.simuleer(kopie(), s, max);
    v['zaak.' + s] = [nu.zaak[s], c.zaak[s]]; v['zaakNa.' + s] = [nu.zaakNaBelasting[s], c.zaakNa[s]]; v['opOp.' + s] = [sim.opOp, c.opOp[s]];
    for (const [naam, uit, ander] of [['eind', (j) => j.eind, c.eind[s]], ['box3', (j) => j.box3, c.box3[s]], ['verkoopBelasting', (j) => j.verkoopBelasting, c.verkoopBelasting[s]]]) {
      let k = sim.jaren.findIndex((j, idx) => !gelijk(uit(j), ander[idx]));
      if (k < 0 && sim.jaren.length !== ander.length) k = sim.jaren.length;
      v[naam + '.' + s] = k < 0 ? [0, 0] : [uit(sim.jaren[k] || { eind: NaN, box3: NaN, verkoopBelasting: NaN }), ander[k], k];
    }
  }
  const fout = Object.entries(v).filter(([, [a, b]]) => !gelijk(a, b));
  if (fout.length) { mis++; const sleutel = fout[0][0].split('.')[0]; afwijking[sleutel] ??= { aantal: 0, voorbeeld: { p, veld: fout[0][0], kern: fout[0][1][0], controle: fout[0][1][1], jaar: fout[0][1][2] } }; afwijking[sleutel].aantal++; }
}
console.log(N + ' gevallen, ' + mis + ' met verschil');
for (const [k, a] of Object.entries(afwijking)) console.log(k, a.aantal, JSON.stringify(a.voorbeeld));
process.exit(mis ? 1 : 0);
