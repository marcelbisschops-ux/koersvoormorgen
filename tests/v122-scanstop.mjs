// V-20261230-122: openbare bedrijfsscan tijdelijk uit. Route leidt tijdelijk naar de homepage; geen openbare verwijzing meer.
import fs from 'node:fs';
import { onRequest } from '../functions/_middleware.js';
let mis = 0; const ck = (n, ok) => { if (!ok) { mis++; console.log('FAIL ' + n); } };
const vraag = async (pad) => onRequest({ request: new Request('https://koersvoormorgen.nl' + pad), next: async () => new Response('door', { status: 200 }) });
for (const pad of ['/bedrijfsscan', '/bedrijfsscan.html', '/bedrijfsscan/', '/Bedrijfsscan', '/bedrijfsscan-start', '/bedrijfsscan-start.html?group=X', '/kantoorscan', '/kantoorscan.html', '//bedrijfsscan', '/%62edrijfsscan']) {
  const r = await vraag(pad); ck('uit ' + pad, r.status === 302 && r.headers.get('location') === '/' && r.headers.get('cache-control') === 'no-store');
}
for (const pad of ['/', '/mna', '/mna.html', '/adv', '/marilyn', '/contact', '/assets/img/bedrijfsscan-polder.jpg', '/platform/matching', '/bedrijfsscanner']) ck('open ' + pad, (await vraag(pad)).status === 200);
const eigen = new Set(['bedrijfsscan.html', 'bedrijfsscan-start.html', 'kantoorscan.html']);
const lijst = (d) => fs.readdirSync(new URL('../' + d, import.meta.url), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/^(\.|_)|node_modules|tests|legal|reports|docs|test-results|scripts/.test(e.name) ? [] : lijst(d + e.name + '/')) : [d + e.name]);
for (const f of lijst('').filter((f) => /\.(html|xml)$/.test(f) && !eigen.has(f))) ck('geen verwijzing ' + f, !/(href="[^"]*|<loc>[^<]*)(bedrijfsscan|kantoorscan)/.test(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')));
console.log(mis ? mis + ' fout(en)' : 'alles geslaagd'); process.exit(mis ? 1 : 0);
