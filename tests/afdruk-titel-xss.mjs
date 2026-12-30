// Afdruk dealvoorstel: een naam met opmaakcode mag nooit als code in het afdrukframe komen (30-12-2026).
import fs from 'node:fs'; import vm from 'node:vm';
const lees = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const fn = (bron, naam) => { const a = bron.indexOf('function ' + naam + '('); return bron.slice(a, bron.indexOf('\n}', a) + 2); };
const rk = lees('mna/03-rekenkern-waardering.js');
const escBron = ['mna/01-config-sectorprofielen.js', 'mna/02-state-opslag-documenten.js', 'mna/03-rekenkern-waardering.js'].map(lees).find((s) => /function esc\(/.test(s));
let doc = '';
const c = { printHtmlDocument: (h) => { doc = h; }, location: { origin: 'https://x' }, BRAND: { bedrijf: 'Testkantoor' } };
vm.createContext(c); vm.runInContext(fn(escBron, 'esc') + '\n' + fn(rk, 'printDealvoorstel'), c);
let mis = 0; const ck = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) mis++; };
c.printDealvoorstel('<p>inhoud</p>', 'Acme</title><img src=x onerror=alert(1)> BV');
ck('naam breekt niet uit de titel', !/<img/i.test(doc) && doc.split('</title>').length === 2);
ck('naam blijft leesbaar in de titel', /<title>Acme&lt;\/title&gt;&lt;img/.test(doc));
ck('documentinhoud ongewijzigd', doc.includes('<p>inhoud</p>'));
process.exit(mis ? 1 : 0);
