// KVM-060: Nederlandse getalnotatie in alle financiële invoervelden. De verwachte uitkomsten zijn met de hand bepaald uit
// de notatie zelf (geen vergelijking met een eerdere versie). Draait de ECHTE functies in node:vm; geen netwerk.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import { pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), lees = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let n = 0, fout = 0;
const is = (naam, echt, verwacht) => { n++; if (!Object.is(echt, verwacht)) { fout++; console.log('✗ ' + naam + ': ' + String(echt) + ', verwacht ' + String(verwacht)); } };
const pak = (f, naam) => { const s = lees(f), i = s.indexOf('function ' + naam + '('); if (i < 0) throw new Error(naam); let d = 0; for (let k = s.indexOf('{', i); ; k++) { if (s[k] === '{') d++; else if (s[k] === '}' && --d === 0) return s.slice(i, k + 1); } };
const c = { console }; vm.createContext(c); vm.runInContext(lees('assets/kvm-getal.js'), c);
const uit = (f, naam) => { const k = { kvmLeesBedrag: c.kvmLeesBedrag, kvmBedragUitTekst: c.kvmBedragUitTekst }; vm.createContext(k); vm.runInContext(pak(f, naam), k); return k[naam]; };

// [invoer, uitkomst]: null = leeg (onbekend), NaN = geweigerd met melding
const MATRIX = [
  ['1.500.000', 1500000], ['1.500.000,50', 1500000.5], ['1500000', 1500000], ['1500000,50', 1500000.5],
  ['1,5 miljoen', 1500000], ['1,5 mln', 1500000], ['1.5 mln', 1500000], ['750k', 750000], ['1,23 mln', 1230000],
  ['-1.500.000', -1500000], ['-1500000,50', -1500000.5], ['1.500.000-', -1500000], ['(1.500.000)', -1500000], ['€ -200.000', -200000],
  ['0', 0], ['0,00', 0], ['€ 0', 0], ['-0', 0], ['', null], ['   ', null], [null, null], [undefined, null],
  ['€ 1.500.000,-', 1500000], ['€ 1 500 000', 1500000], ['1.500', 1500], ['12,5', 12.5], ['0,5', 0.5], ['1,500,000', 1500000], ['1,500,000.50', 1500000.5],
  ['438000.50', 438000.5], ['1500000.5', 1500000.5], [1500000.5, 1500000.5],
  ['abc', NaN], ['1.50.000', NaN], ['1.500.00', NaN], ['1,5,0', NaN], ['12-13', NaN], ['-(5)', NaN], ['1.500.000 x', NaN], ['1e6', NaN], ['€', null],
];
for (const [i, v] of MATRIX) is('kvmLeesBedrag(' + JSON.stringify(i) + ')', c.kvmLeesBedrag(i), v);
const parseGeld = uit('mna/03-rekenkern-waardering.js', 'parseGeld'), check = uit('mna/06-schermen.js', 'parseGeldCheck'), fin = uit('mna/16-financieel.js', 'finLeesBedrag'), mar = uit('marilyn.html', 'parseGeld');
// Rekenkern en beheer: leeg of onleesbaar is 0 (ontbrekend); controle: null; financiële modules: NaN (weigeren).
const VRIJ = new Map([['12-13', 0], ['1.50.000', 0], ['1,5,0', 0], ['1.500.00', 0]]);
for (const [i, v] of MATRIX) {
  if (['-(5)', '1.500.000 x', '1e6', '1.500.00'].includes(i)) continue; // vrije tekst: hieronder apart
  const ok = v !== null && !Number.isNaN(v);
  for (const [naam, f] of [['parseGeld', parseGeld], ['marilyn parseGeld', mar]]) is(naam + '(' + JSON.stringify(i) + ')', f(i), ok ? v : (VRIJ.get(i) ?? 0));
  is('parseGeldCheck(' + JSON.stringify(i) + ')', check(i), ok ? v : null);
  is('finLeesBedrag(' + JSON.stringify(i) + ')', fin(i), v);
}
// Bestaande velden met tekst eromheen: alleen bij precies één getal, anders ontbrekend
for (const [i, v] of [['ca. € 1.200.000 per jaar', 1200000], ['circa 1,2 mln', 1200000], ['€ 85.000 (concept)', 85000], ['verlies: -40.000', -40000], ['2023: 1.500.000', 0], ['1,2 - 1,5 mln', 0], ['onbekend', 0]]) is('parseGeld(' + JSON.stringify(i) + ')', parseGeld(i), v);
// Weergave leest exact terug
for (const g of [0, 1500, 1500000, 1500000.5, -200000, 0.05, 1234567.89]) is('terug ' + g, c.kvmLeesBedrag(c.kvmBedragTekst(g)), g);
// Keten document → backend → veld → rekenkern (echte backendfunctie)
const be = [process.env.KVM_BE_DIR, '../wt-scan-be/backend', '../koersvoormorgen-backend/backend'].filter(Boolean).map((d) => path.resolve(ROOT, d, 'worker/03-parsers.js')).find((f) => fs.existsSync(f));
if (be) { const { normaliseGetal } = await import(pathToFileURL(be));
  for (const [i, v] of [['438.000,50', 438000.5], ['€ 1.500.000', 1500000], ['1,5 mln', 1500000], ['-12.500,25', -12500.25], ['706.056', 706056], ['0', 0]]) is('keten ' + i, parseGeld(normaliseGetal(i)), v);
} else { fout++; console.log('✗ backend niet gevonden (KVM_BE_DIR); keten niet getest'); }
// Waakhond: geen bedragveld als type="number" (de browser maakt daar van 1.500.000 stil 1.5)
for (const f of ['adv-werkruimte.js', 'adv-persoonlijk.js', 'adv-cockpit.js', 'adv-bezoek.js', 'adv.html', 'marilyn.html', ...fs.readdirSync(path.join(ROOT, 'mna')).map((x) => 'mna/' + x)]) {
  for (const m of lees(f).matchAll(/<input[^>]*type="number"[^>]*>/g)) {
    const voor = lees(f).slice(Math.max(0, m.index - 90), m.index), t = m[0] + voor.slice(Math.max(0, voor.lastIndexOf('<')));
    is(f + ' bedrag als getalveld: ' + m[0].slice(0, 90), /€|&euro;|\(EUR\)|bedrag|name="(waarde|minimum|transactiewaarde)"/i.test(t.replace(/kvmBedrag\w*/g, '')) && !/%|pct|percent|maand/i.test(t), false);
  }
}
for (const h of ['mna.html', 'adv.html', 'marilyn.html']) { const s = lees(h), g = s.indexOf('/assets/kvm-getal.js'); is(h + ' laadt de bedraglezer vóór de andere scripts', g > 0 && !/<script src="(?!\/assets\/kvm-omgeving)/.test(s.slice(0, g - 13)), true); }
console.log((n - fout) + '/' + n + ' geslaagd'); process.exit(fout ? 1 : 0);
