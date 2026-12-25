// KVM-060: zet de ECHTE centrale bedraglezer (assets/kvm-getal.js) klaar voor testharnassen die losse functies uit mna/*.js,
// adv*.js of marilyn.html in node uitvoeren. In de browser laden de pagina's dat bestand zelf, vóór elk ander script.
// Gebruik: import './lib-getal.mjs'; als eerste regel. Elke vm-context krijgt de lezer dan automatisch.
import fs from 'node:fs'; import vm from 'node:vm'; import { syncBuiltinESMExports } from 'node:module';
const BRON = fs.readFileSync(new URL('../assets/kvm-getal.js', import.meta.url), 'utf8');
const NAMEN = ['kvmLeesBedrag', 'kvmBedragUitTekst', 'kvmBedragTekst', 'kvmBedragVeld', 'kvmBedragFout'];
new Function('window', BRON)(globalThis.__kvmGetal = {});
for (const k of NAMEN) if (!(k in globalThis)) globalThis[k] = globalThis.__kvmGetal[k];
const oud = vm.createContext;
vm.createContext = function (ctx, ...r) { const c = oud(ctx || {}, ...r); for (const k of NAMEN) if (!(k in c)) c[k] = globalThis.__kvmGetal[k]; return c; };
syncBuiltinESMExports();
