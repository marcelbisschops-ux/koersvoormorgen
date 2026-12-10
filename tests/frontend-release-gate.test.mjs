// Releasegate frontend (12-11-2026): beslisregels van scripts/frontend-release-gate.mjs. Lokaal, geen netwerk.
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { beoordeel, vingerafdruk, conflictKopieen, controleerInhoud, gelijkNaN224 } from '../scripts/frontend-release-gate.mjs';
const NU = 1_800_000_000_000;
const H = 'a'.repeat(64);
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS ' + m); };
ok(!beoordeel(null, [], NU).ok, 'geen build: geblokkeerd');
ok(!beoordeel(H, [], NU).ok, 'geen previewresultaat: geblokkeerd');
ok(beoordeel(H, [{ hash: H, result: 'PASS', ts: NU - 1000, url: 'u' }], NU).ok, 'groene preview voor deze build: toegestaan');
ok(!beoordeel(H, [{ hash: 'b'.repeat(64), result: 'PASS', ts: NU - 1000, url: 'u' }], NU).ok, 'groen voor een andere build: geblokkeerd');
ok(!beoordeel(H, [{ hash: H, result: 'FAIL', ts: NU - 5000 }, { hash: H, result: 'PASS', ts: NU - 1000, url: 'u' }], NU).ok, 'rood daarna groen voor dezelfde build: blijft geblokkeerd');
ok(!beoordeel(H, [{ hash: H, result: 'PASS', ts: NU - 2000, url: 'u' }, { hash: H, result: 'FAIL', ts: NU - 1000 }], NU).ok, 'groen daarna rood: geblokkeerd');
ok(!beoordeel(H, [{ hash: H, result: 'PASS', ts: NU - 61 * 60 * 1000, url: 'u' }], NU).ok, 'groen ouder dan 60 min: geblokkeerd');
ok(!beoordeel(H, [{ hash: H, result: 'PASS', ts: NU + 2 * 86400000, url: 'u' }], NU).ok, 'PASS met toekomstige datum telt niet (Codex-review)');
ok(!beoordeel(H, [{ hash: H, result: 'GEEN_BINDING', ts: NU - 1000, url: 'u' }], NU).ok, 'preview zonder inhoudsbinding geeft geen PASS');
{
  const d2 = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-ck-'));
  fs.writeFileSync(path.join(d2, 'adv.html'), 'x');
  const schoon = conflictKopieen(d2).length === 0;
  fs.writeFileSync(path.join(d2, 'adv 2.html'), 'x'); fs.mkdirSync(path.join(d2, 'mna')); fs.writeFileSync(path.join(d2, 'mna', '01-a 2.js'), 'x');
  ok(schoon && conflictKopieen(d2).length === 2, 'conflictkopieën ("adv 2.html") worden herkend, ook in submappen');
  fs.rmSync(d2, { recursive: true, force: true });
}
// Vingerafdruk verandert bij elke inhoudswijziging.
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
fs.writeFileSync(path.join(d, 'index.html'), 'a');
const h1 = vingerafdruk(d); fs.writeFileSync(path.join(d, 'index.html'), 'b'); const h2 = vingerafdruk(d);
fs.mkdirSync(path.join(d, 'x')); fs.writeFileSync(path.join(d, 'x', 'n.js'), ''); const h3 = vingerafdruk(d);
ok(h1 !== h2 && h2 !== h3 && /^[0-9a-f]{64}$/.test(h1), 'vingerafdruk wijzigt bij inhoud en nieuw bestand');
ok(vingerafdruk(path.join(d, 'bestaat-niet')) === null, 'geen map: geen vingerafdruk');
fs.rmSync(d, { recursive: true, force: true });

// Inhoudsbinding met herhaalde pogingen (herstel 26-11-2026): tijdelijke ophaalfout is geen afwijking; blijvende wel, met reden.
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'kvm-gate-inh-'));
  fs.writeFileSync(path.join(d, 'a.html'), 'A'); fs.writeFileSync(path.join(d, 'b.html'), 'B'); fs.writeFileSync(path.join(d, '_headers'), 'x');
  const resp = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, arrayBuffer: async () => new TextEncoder().encode(body).buffer });
  const geen = async () => {};
  let teller = 0;
  let r = await controleerInhoud('https://x.invalid', d, { wacht: geen, fetchFn: async (u) => { if (u.endsWith('/a.html') && teller++ < 2) throw new Error('time-out'); return resp(u.endsWith('/a.html') ? 'A' : 'B'); } });
  ok(r.afwijkend.length === 0 && r.herhaald === 2 && r.totaal === 2, 'tijdelijke ophaalfout (2x) daarna juiste inhoud: geen afwijking');
  r = await controleerInhoud('https://x.invalid', d, { wacht: geen, fetchFn: async (u) => resp(u.endsWith('/a.html') ? 'ANDERS' : 'B') });
  ok(r.afwijkend.join() === 'a.html' && r.redenen['a.html'] === 'inhoud', 'blijvend andere inhoud: afwijking met reden inhoud (fail-closed)');
  r = await controleerInhoud('https://x.invalid', d, { wacht: geen, fetchFn: async (u) => (u.endsWith('/b.html') ? resp('', 503) : resp('A')) });
  ok(r.afwijkend.join() === 'b.html' && r.redenen['b.html'] === 'ophalen (HTTP 503)', 'blijvend niet op te halen: afwijking met reden ophalen (fail-closed)');
  r = await controleerInhoud('https://x.invalid', d, { wacht: geen, fetchFn: async () => { throw new Error('net'); } });
  ok(r.afwijkend.length === 2 && r.redenen['a.html'] === 'ophalen (netwerkfout)', 'netwerk volledig weg: alles afwijkend, nooit binding');
}
{
  // N-224 x N-83 (release 10-12-2026): alleen de N-224-omzetting van form-action (productie → staging) mag afwijken.
  const P = 'https://kantoorinzicht.marcel-bisschops.workers.dev', S = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
  const bouw = Buffer.from('<html><title>t</title>\n<form class="r" id="f" method="post"\n      action="' + P + '/contact"\n      style="x">\n</form></html>');
  const prev = (a, extra = '') => Buffer.from('<html><title>t' + extra + '</title>\n<form class="r" id="f" method="post" action="' + a + '" style="x">\n</form></html>');
  ok(gelijkNaN224(bouw, prev(S + '/contact')), 'N-224: herschreven form-tag met staging-action = exact deze build');
  ok(!gelijkNaN224(bouw, prev(P + '/contact')), 'N-224: preview die naar productie post telt niet als gelijk');
  ok(!gelijkNaN224(bouw, prev('https://ander.example/contact')), 'N-224: action naar een ander domein telt niet als gelijk');
  ok(!gelijkNaN224(bouw, prev(S + '/contact', ' x')), 'N-224: elk verschil buiten de form-tag blijft afwijking');
  ok(!gelijkNaN224(Buffer.from('<p>a</p>'), Buffer.from('<p>b</p>')), 'N-224: bestand zonder formulier krijgt geen uitzondering');
  // Codex R-N83-N224-1210: semantisch andere formulieren mogen nooit gelijk canoniseren.
  ok(!gelijkNaN224(Buffer.from('<form title=\'x" onsubmit="alert(1)\' action="' + P + '/c">'), Buffer.from('<form title="x" onsubmit="alert(1)" action="' + S + '/c">')), 'N-224: eventhandler die lokaal alleen in een attribuutwaarde stond telt niet als gelijk');
  ok(!gelijkNaN224(Buffer.from('<form action="' + P + '/c">'), Buffer.from('<form action="' + S + '/c" onsubmit="x()">')), 'N-224: extra attribuut op de preview telt niet als gelijk');
  ok(!gelijkNaN224(Buffer.from('<form action="' + P + '/c" title="a">'), Buffer.from('<form action="' + S + '/c" title=\'a\'">')), 'N-224: niet volledig te parsen tag maakt de vergelijking ongeldig');
  ok(gelijkNaN224(Buffer.from('<form title=\'a"b\' action="' + P + '/c">'), Buffer.from('<form title=\'a"b\' action="' + S + '/c">')), 'N-224: zelfde waarde met aanhalingsteken blijft gelijk');
  const d3 = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-n224-'));
  fs.writeFileSync(path.join(d3, 'contact.html'), bouw);
  let r3 = await controleerInhoud('https://x.invalid', d3, { wacht: async () => {}, fetchFn: async () => new Response(prev(S + '/contact')) });
  ok(r3.afwijkend.length === 0, 'N-224: controleerInhoud accepteert de herschreven preview');
  r3 = await controleerInhoud('https://x.invalid', d3, { wacht: async () => {}, fetchFn: async () => new Response(prev(P + '/contact')) });
  ok(r3.afwijkend.join() === 'contact.html', 'N-224: controleerInhoud weigert een preview die naar productie post');
}
console.log('✅ ' + n + '/' + n);
