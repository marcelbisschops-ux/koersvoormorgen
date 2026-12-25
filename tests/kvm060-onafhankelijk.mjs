// KVM-060 zone A: onafhankelijke controle van de bedraglezer. De tekstvormen worden hier uit gehele centen OPGEBOUWD (zonder de
// lezer te gebruiken); de verwachte uitkomst volgt uit de constructie, niet uit de te toetsen code. Vaste zaadwaarde, reproduceerbaar.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = { globalThis: null }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../assets/kvm-getal.js', import.meta.url), 'utf8'), ctx);
const les = (t) => ctx.kvmLeesBedrag(t), uitTekst = (t) => ctx.kvmBedragUitTekst(t);
let seed = 20261224; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const punten = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let n = 0, fout = [];
const eis = (tekst, verwacht) => { n++; const g = les(tekst); if (!(Object.is(g, verwacht) || Math.abs(g - verwacht) < 1e-9)) fout.push(JSON.stringify(tekst) + ' → ' + g + ' (verwacht ' + verwacht + ')'); };
for (let i = 0; i < 6000; i++) {
  const mag = Math.floor(rnd() * 10 ** Math.floor(1 + rnd() * 9));  // 0 .. ~1 miljard, wisselende ordegrootte
  const ct = Math.floor(rnd() * 100), heeftCt = rnd() < 0.5;
  const hele = mag, tot = hele + (heeftCt ? ct / 100 : 0);
  const cts = String(ct).padStart(2, '0');
  eis(punten(hele) + (heeftCt ? ',' + cts : ''), tot);                  // nl: 1.234.567,89
  eis(String(hele) + (heeftCt ? ',' + cts : ''), tot);                  // zonder duizendtallen, komma
  eis(String(hele) + (heeftCt ? '.' + cts : ''), tot);                  // machinenotatie 1234567.89
  eis('€ ' + punten(hele) + (heeftCt ? ',' + cts : ',-'), tot);         // € 1.234,- of € 1.234,89
  if (hele > 0 || heeftCt) {
    eis('-' + punten(hele) + (heeftCt ? ',' + cts : ''), -tot);         // minteken voor
    eis(punten(hele) + (heeftCt ? ',' + cts : '') + '-', -tot);         // minteken achter
    eis('(' + punten(hele) + (heeftCt ? ',' + cts : '') + ')', -tot);   // haakjes
  }
}
for (let i = 0; i < 1500; i++) {
  const d = Math.floor(rnd() * 100), e = Math.floor(rnd() * 10); // d,e → "d,e miljoen"
  eis(d + ',' + e + ' miljoen', Math.round((d + e / 10) * 1e6)); eis(d + ',' + e + ' mln', Math.round((d + e / 10) * 1e6)); eis(d * 10 + 'k', d * 10 * 1000);
}
// Dubbelzinnig of onleesbaar: nooit raden → NaN (lezer) en 0 (parseGeld)
['abc', '1.2.3', '12,34,56', '1,5 miljoen en 2 mln', '--5', '(5)-', '€', '1.5.000,x'].forEach((t) => { n++; if (!Number.isNaN(les(t)) && les(t) !== null) fout.push('onleesbaar moet NaN/null zijn: ' + t + ' → ' + les(t)); });
// Tekst met precies één getal wordt gelezen, met twee getallen nooit
n++; if (uitTekst('ca. € 1.200.000 per jaar') !== 1200000) fout.push('één getal in tekst');
n++; if (!Number.isNaN(uitTekst('2023: 500.000 en 2024: 600.000'))) fout.push('twee getallen in tekst moeten NaN geven');
n++; if (les('') !== null || les('   ') !== null || les(null) !== null) fout.push('leeg is null');
assert.equal(fout.length, 0, fout.slice(0, 8).join('\n'));
console.log('KVM-060 onafhankelijk: ' + n + ' gevallen, 0 afwijkingen');
