// Review 2-12 (ACCEPT-017a frontend): bedragen lezen en terugschrijven in mna/16 zonder verschuiving.
// Fout vóór de fix: een opgeslagen 1234.56 kwam als "1234.56" in het veld terug en werd bij opnieuw opslaan 123456.
// Echte functies in een vm-context, synthetisch, geen netwerk.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let n = 0, fout = 0;
const ok = (c, m, d) => { n++; if (c) console.log('✓ ' + m); else { fout++; console.log('✗ ' + m + (d !== undefined ? '  ' + JSON.stringify(d).slice(0, 300) : '')); } };
const velden = {};
const ctx = { console, Math, String, Number, JSON, isFinite, isNaN, document: { getElementById: (id) => velden[id] || null, querySelectorAll: () => [] }, S: { code: 'T1', rol: 'tussen' }, FASES: {}, isTussen: () => true, ge: () => null, confirm: () => true };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'mna/16-financieel.js'), 'utf8'), ctx);
const L = ctx.finLeesBedrag, I = ctx.finInvoer;
const gevallen = [['1234,56', 1234.56], ['1.234,56', 1234.56], ['47.500', 47500], ['47500', 47500], ['1234.56', 1234.56], ['-1.234,5', -1234.5], ['€ 12.500', 12500], ['0', 0], ['1.5', 1.5], [' 2 500 ', 2500], [1234.56, 1234.56]];
gevallen.forEach(([in_, uit]) => ok(L(in_) === uit, 'lezen ' + JSON.stringify(in_) + ' → ' + uit, L(in_)));
ok(L('') === null && L(null) === null && L('  ') === null, 'leeg is onbekend (null), nooit 0');
['abc', '12,3,4', '1.23.4', '12a', '--5', 'NaN', 'Infinity'].forEach((x) => ok(Number.isNaN(L(x)), 'ongeldig ' + JSON.stringify(x) + ' → NaN (aanroeper weigert)'));
// Round-trip: opslaan → terugschrijven in het veld → opnieuw lezen, tienmaal: geen verschuiving.
[1234.56, 47500, 0.5, -300.25, 1000000].forEach((w) => { let v = w; for (let i = 0; i < 10; i++) v = L(I(v)); ok(v === w, 'round-trip tienmaal stabiel voor ' + w, v); });
ok(I(1234.56) === '1234,56' && I(null) === '' && I(47500) === '47500', 'terugschrijven met decimale komma, leeg blijft leeg');
// Handler: handmatig target met ongeldig of leeg bedrag wordt niet verstuurd.
const verstuurd = []; ctx.finWkBewaar = (b) => verstuurd.push(b); ctx.finHerteken = () => {};
velden['fin-wk-methode'] = { value: 'handmatig' }; velden['fin-wk-motivering'] = { value: 'Genormaliseerd' };
velden['fin-wk-handmatig'] = { value: '12x' }; ctx.finWkTarget();
velden['fin-wk-handmatig'] = { value: '' }; ctx.finWkTarget();
ok(verstuurd.length === 0 && /Ongeldig bedrag/.test((ctx.FIN_WK.melding || {}).tekst || ''), 'handmatig target ongeldig of leeg: niets verstuurd, melding', ctx.FIN_WK.melding);
velden['fin-wk-handmatig'] = { value: '1234,56' }; ctx.finWkTarget();
ok(verstuurd.length === 1 && verstuurd[0].target.handmatig_bedrag === 1234.56, 'handmatig target 1234,56 verstuurd als 1234.56', verstuurd);
// Equity post en normalisatie: ongeldig bedrag niet verstuurd (geen stille NaN → null).
const posts = []; ctx.finPost = (p, b) => posts.push({ p, b });
ctx.FIN.eqForm = { soort: 'debt_like', bedrag: '12,3,4', omschrijving: 'x', bron: 'y', balanspost: 'buiten_balans' }; ctx.finEqBewaar();
ctx.FIN.eqForm = { soort: 'debt_like', bedrag: '1.234,56', omschrijving: 'x', bron: 'y', balanspost: 'buiten_balans' }; ctx.finEqBewaar();
ok(posts.length === 1 && posts[0].b.bedrag === 1234.56, 'equity post: ongeldig geweigerd, 1.234,56 verstuurd als 1234.56', posts);
console.log(fout ? '✗ ' + fout + ' van ' + n + ' gefaald' : 'ACCEPT-017 bedragparsing: ' + n + '/' + n + ' geslaagd');
process.exit(fout ? 1 : 0);
