// Review 2-12 (ACCEPT-017a frontend): bedragen lezen en terugschrijven in mna/16 zonder verschuiving.
// Fout vóór de fix: een opgeslagen 1234.56 kwam als "1234.56" in het veld terug en werd bij opnieuw opslaan 123456.
// Echte functies in een vm-context, synthetisch, geen netwerk.
import './lib-getal.mjs';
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
// Herreview 2-12: afwijking van het vastgelegde target en dubbele bridge-posten zichtbaar, niet stil.
ctx.finScope = () => 'SC'; ctx.FIN_WK.scope = 'SC'; ctx.FIN_WK.status = 'ok'; ctx.FIN_WK.melding = null;
ctx.FIN_WK.data = { maanden: [], ohw: {}, ohw_vragen: [], analyse: { meldingen: [], reeks: [], methodes: {} }, methodes: {}, posten: [], keuze: { methode: 'gemiddelde_12m' },
  target: { bedrag: 47500, label: 'Gemiddelde 12 mnd', motivering: 'Seizoen', herberekend: 57500, afwijking: true, melding: 'De maandposities zijn gewijzigd na de keuze van het target.' } };
let hw = ''; try { hw = ctx.finWkHtml(); } catch (e) { hw = 'FOUT ' + e.message; }
ok(/De maandposities zijn gewijzigd/.test(hw) && /57\.500/.test(hw), 'werkkapitaal: afwijkingsmelding en herberekend bedrag (57.500) zichtbaar', hw.slice(0, 200));
const he = ctx.finEqHtml({ equity_bridge: { waarschuwingen: ['Er zijn 2 goedgekeurde posten normaal werkkapitaal.'] }, equity_posten: [] });
ok(/Er zijn 2 goedgekeurde posten/.test(he), 'equity bridge: waarschuwing bij dubbele werkkapitaalpost zichtbaar');
// Stille omzettingen: leeg of ongeldig wordt geweigerd i.p.v. 0
const D = ctx.finLeesDecimaal;
ok(D('5,5') === 5.5 && D('5.5') === 5.5 && D('0') === 0 && D('2%') === 2 && D('') === null && Number.isNaN(D('1.234,5')) && Number.isNaN(D('abc')), 'decimaal lezen: 5,5 en 5.5; leeg null; ongeldig NaN');
posts.length = 0;
ctx.FIN.data = { waarderingsset: null, prognose: { rev: 1 } };
ctx.FIN.wsForm = { grondslag: 'handmatig', grondslag_bedrag: '1.000.000', multiple_laag: '', multiple_hoog: '6', transactiekosten_pct: '' }; ctx.finWsBewaar();
ok(posts.length === 0 && /lage multiple/.test(ctx.FIN.melding.tekst) && /transactiekosten/.test(ctx.FIN.melding.tekst), 'waarderingsset: lege multiple of transactiekosten niet stil 0, maar geweigerd', ctx.FIN.melding);
ctx.FIN.wsForm = { grondslag: 'handmatig', grondslag_bedrag: '1.000.000', multiple_laag: '5', multiple_hoog: '6,5', transactiekosten_pct: '0' }; ctx.finWsBewaar();
ok(posts.length === 1 && posts[0].b.multiple_hoog === 6.5 && posts[0].b.transactiekosten_pct === 0 && posts[0].b.grondslag_bedrag === 1000000, 'waarderingsset: 6,5 / expliciet 0 / 1.000.000 correct verstuurd', posts[0]);
const veld = {}; ctx.ge = (id) => veld[id] || null;
const zetProg = (w) => { for (let i = 0; i < 2; i++) { veld['fin-p' + i + '-aan'] = { checked: true }; veld['fin-p' + i + '-omzet'] = { value: w }; veld['fin-p' + i + '-personeel'] = { value: '3' }; veld['fin-p' + i + '-overig'] = { value: '2' }; } };
posts.length = 0; zetProg(''); ctx.document.querySelectorAll = () => []; ctx.finBewaarPrognose();
ok(posts.length === 0 && /groeipercentages/.test(ctx.FIN.melding.tekst), 'prognose: leeg groeipercentage niet stil 0, maar geweigerd');
zetProg('5'); ctx.document.querySelectorAll = (sel) => (sel === '[data-fte-jaar]' ? [{ value: '6,x', getAttribute: () => '2024' }] : []); ctx.finBewaarPrognose();
ok(posts.length === 0 && /Ongeldig fte bij 2024/.test(ctx.FIN.melding.tekst), 'prognose: ongeldig fte niet stil overgeslagen (zou bestaande waarde wissen), maar geweigerd');
ctx.document.querySelectorAll = (sel) => (sel === '[data-fte-jaar]' ? [{ value: '6,5', getAttribute: () => '2024' }] : []); ctx.finBewaarPrognose();
ok(posts.length === 1 && posts[0].b.aannames[0].omzet_groei_pct === 5 && posts[0].b.fte['2024'] === 6.5, 'prognose: geldige invoer verstuurd (5%, fte 6,5)', posts[0]);
// Herreview 3 (2-12): maanden toevoegen mag bestaande maanden niet dubbel opnemen.
const rijenWk = [['2026-01', '1000'], ['2026-02', '2000']].map(([mnd, deb]) => ({ getAttribute: () => mnd, querySelector: (sel) => (/debiteuren/.test(sel) ? { value: deb } : { value: '' }) }));
ctx.document.querySelectorAll = (sel) => (/fin-wk-tabel/.test(sel) ? rijenWk : []);
velden['fin-wk-start'] = { value: '2026-01' }; velden['fin-wk-aantal'] = { value: '3' }; ctx.FIN_WK.melding = null;
ctx.finWkVoegToe();
const mnd = (ctx.FIN_WK.concept || []).map((x) => x.maand);
ok(mnd.join() === '2026-01,2026-02,2026-03' && ctx.FIN_WK.concept[0].debiteuren === 1000, 'maanden toevoegen: geen dubbele maanden, bestaande waarden blijven', mnd);
// Knoppentest 16-12: plakken voegt samen met de maanden in het scherm (wiste eerder alle andere maanden) en weigert dubbele maanden.
verstuurd.length = 0; ctx.FIN_WK.data.maanden = [{ maand: '2026-01' }, { maand: '2026-02' }];
velden['fin-wk-plak'] = { value: 'maand;voorraad;ohw;debiteuren\n2026-03;;;3.000\n2026-02;;;2.500' }; ctx.finWkPlak();
const gepl = (verstuurd[0] || {}).maanden || [];
ok(gepl.map((x) => x.maand + ':' + x.debiteuren).join() === '2026-01:1000,2026-02:2500,2026-03:3000', 'plakken: overige maanden blijven, zelfde maand bijgewerkt, nieuwe toegevoegd', gepl);
velden['fin-wk-plak'] = { value: '2026-04;;;1\n2026-04;;;2' }; ctx.finWkPlak();
ok(verstuurd.length === 1 && /staat er dubbel in/.test(ctx.FIN_WK.melding.tekst), 'plakken: dubbele maand geweigerd, niets verstuurd', ctx.FIN_WK.melding);
console.log(fout ? '✗ ' + fout + ' van ' + n + ' gefaald' : 'ACCEPT-017 bedragparsing: ' + n + '/' + n + ' geslaagd');
process.exit(fout ? 1 : 0);
