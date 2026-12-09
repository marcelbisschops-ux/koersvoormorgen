// 09-12-2026 (P3/UX-1): Journey toont 'Opdracht eindigt na fase N' alleen bij minimaal twee aaneengesloten n.v.t.-fasen
// tot en met de laatste fase; fase-label in de portaalkop volgt de Journey. Pure functie + bronankers.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../mna/22-journey.js', import.meta.url), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);
const mk = (s) => ({ fasen: s.map((x, i) => ({ nr: i + 1, titel: 'F' + (i + 1), status: x, items: [] })) });
assert.equal(ctx.jrEindpunt(mk(['gereed', 'bezig', 'nvt', 'nvt'])).nr, 2, 'IM-eindpunt: laatste fase vóór de n.v.t.-staart');
assert.equal(ctx.jrEindpunt(mk(['gereed', 'nvt', 'nvt', 'open'])), null, 'n.v.t. in het midden is geen eindpunt');
assert.equal(ctx.jrEindpunt(mk(['gereed', 'open', 'nvt'])), null, 'één n.v.t.-fase aan het eind is geen eindpunt');
assert.equal(ctx.jrEindpunt(mk(['nvt', 'nvt'])), null, 'alles n.v.t.: geen eindpunt');
assert.equal(ctx.jrEindpunt(null), null);
const h = ctx.jrHtml({ ...mk(['gereed', 'bezig', 'nvt', 'nvt']), rol: 'begeleider', huidige_fase: 2 }, {});
assert.ok(h.includes('Opdracht eindigt na fase 2: F2'), 'kop toont het eindpunt');
assert.ok(!ctx.jrHtml({ ...mk(['gereed', 'bezig', 'open']), rol: 'verkoper', huidige_fase: 2 }, {}).includes('jr-eindpunt'), 'zonder eindpunt geen regel');
assert.ok(/getElementById\('cover-fase-badge'\)/.test(src) && /setAttribute\('data-jr', '1'\)/.test(src), 'fase-label volgt de Journey');
const s06 = fs.readFileSync(new URL('../mna/06-schermen.js', import.meta.url), 'utf8');
assert.ok(/badge\.getAttribute\('data-jr'\)!=='1'/.test(s06), 'oude fasenaam overschrijft het Journey-label niet');
console.log('Journey eindpunt en fase-label: 9/9 geslaagd');
