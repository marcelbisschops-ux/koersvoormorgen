// N-224 (04-12-2026): permanente regressietest — de demonstratie-/previewomgeving (*.pages.dev) mag nooit met
// productie praten, en elke pagina kiest haar backend via de ene omgevingsconfiguratie (assets/kvm-omgeving.js).
// Statisch en zonder netwerk; draait in de pre-push-hook en in CI (checks.yml).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const CONFIG = 'assets/kvm-omgeving.js';
let fouten = 0;
const fout = (m) => { fouten++; console.log('  ✗ ' + m); };
const ok = (m) => console.log('  ✓ ' + m);

// 1. De keuzeregel zelf, in een nagebootste browser.
const bron = fs.readFileSync(path.join(ROOT, CONFIG), 'utf8');
function laad(host, query = '', formulieren = []) {
  const doc = { readyState: 'complete', querySelectorAll: (sel) => formulieren.filter((f) => sel.includes('action^="' + PROD + '"') && f.action.startsWith(PROD)).map((f) => ({ getAttribute: () => f.action, setAttribute: (_k, v) => { f.action = v; } })), addEventListener() {} };
  const w = { location: { hostname: host, search: query }, document: doc };
  vm.runInNewContext(bron, { window: w, URLSearchParams });
  return w.KVM_OMGEVING;
}
const gevallen = [
  ['maes.kantoorinzicht-frontend.pages.dev', '', STAGING],
  ['maes.kantoorinzicht-frontend.pages.dev', '?worker=' + encodeURIComponent(PROD), STAGING],
  ['abc123.kantoorinzicht-frontend.pages.dev', '?worker=https%3A%2F%2Fevil.example', STAGING],
  ['kantoorinzicht-frontend.pages.dev', '', STAGING],
  ['koersvoormorgen.nl', '', PROD],
  ['www.koersvoormorgen.nl', '', PROD],
  ['koersvoormorgen.nl', '?worker=' + encodeURIComponent(STAGING), STAGING],
  ['koersvoormorgen.nl', '?worker=https%3A%2F%2Fevil.example', PROD],
  ['localhost', '', STAGING],
  ['localhost', '?worker=https%3A%2F%2Fevil.example', STAGING],
  ['localhost', '?worker=' + encodeURIComponent(PROD), PROD],
];
for (const [host, q, verwacht] of gevallen) {
  const uit = laad(host, q).worker;
  if (uit !== verwacht) fout(`keuze ${host}${q}: ${uit} (verwacht ${verwacht})`);
}
ok(`keuzeregel: ${gevallen.length} gevallen gecontroleerd (pages.dev altijd staging; elders alleen onze eigen twee backends)`);
const f1 = [{ action: PROD + '/contact' }, { action: PROD + '/adviseur/proef/aanvraag' }];
laad('maes.kantoorinzicht-frontend.pages.dev', '', f1);
if (!f1.every((f) => f.action.startsWith(STAGING + '/'))) fout('formulieren op de demo zijn niet naar staging omgezet');
const f2 = [{ action: PROD + '/contact' }];
laad('koersvoormorgen.nl', '', f2);
if (f2[0].action !== PROD + '/contact') fout('formulier op productie onterecht gewijzigd');
ok('statische formulieren: op de demo naar staging, op productie ongewijzigd');

// 2. Geen enkele pagina of script mag het productieadres zelf gebruiken, behalve de configuratie,
//    een statische formulier-action (wordt hierboven omgezet) en een CSP-regel die beide backends noemt.
const bestanden = execFileSync('git', ['ls-files', '*.html', '*.js'], { cwd: ROOT, encoding: 'utf8' }).split('\n')
  .filter((f) => f && !/^(tests|scripts|functions|_mock|_gearchiveerd|node_modules|\.github)\//.test(f) && fs.existsSync(path.join(ROOT, f)));
let gebruikers = 0;
for (const f of bestanden) {
  if (f === CONFIG) continue;
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  s.split('\n').forEach((regel, i) => {
    if (!regel.includes(PROD)) return;
    const toegestaan = /^\s*action="https:\/\/kantoorinzicht\.marcel-bisschops\.workers\.dev\/[a-z0-9/_-]+"/.test(regel)
      || (/Content-Security-Policy/.test(regel) && regel.includes(STAGING));
    if (!toegestaan) fout(`${f}:${i + 1} gebruikt het productieadres rechtstreeks (gebruik KVM_OMGEVING.worker)`);
  });
  // 3. Wie KVM_OMGEVING gebruikt of een statisch productieformulier heeft, moet de configuratie laden (html),
  //    vóór het eerste inline script; bij _src-sjablonen laadt build.py hem in de <head>.
  if (!f.endsWith('.html') || f.startsWith('_src/')) continue;
  if (!(s.includes('KVM_OMGEVING') || s.includes('action="' + PROD))) continue;
  gebruikers++;
  const inc = s.search(/<script src="[./]*assets\/kvm-omgeving\.js"><\/script>/);
  const eersteScript = s.search(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/);
  if (inc < 0) fout(`${f}: gebruikt de backend maar laadt ${CONFIG} niet`);
  else if (eersteScript >= 0 && eersteScript < inc) fout(`${f}: ${CONFIG} wordt pas na een inline script geladen`);
}
ok(`${bestanden.length} bestanden doorzocht; ${gebruikers} pagina's met backendgebruik laden de configuratie`);

// 4. Geen eigen ?worker=-afhandeling meer buiten de configuratie (mna/01 geeft de parameter alleen door aan kies()).
for (const f of bestanden) {
  if (f === CONFIG || f === 'mna/01-config-sectorprofielen.js') continue;
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  // adv.html p1cSchoneUrl bewaart de parameter alleen in de adresbalk (whitelist), kiest geen backend.
  const zonderUrlHygiene = s.replace(/function p1cSchoneUrl\([^)]*\)\{[^}]*\}/, '');
  if (/get\(\s*['"]worker['"]\s*\)/.test(zonderUrlHygiene)) fout(`${f}: leest ?worker= zelf in plaats van via ${CONFIG}`);
  for (const m of s.matchAll(/\b(?:var|let|const)\s+(WORKER|API)\s*=\s*([^;\n]+)/g)) {
    if (!/^KVM_OMGEVING\.worker\b|^kvmKiesWorker\(/.test(m[2].trim())) fout(`${f}: ${m[1]} komt niet uit ${CONFIG} (${m[2].trim().slice(0, 60)})`);
  }
}
const m01 = fs.readFileSync(path.join(ROOT, 'mna/01-config-sectorprofielen.js'), 'utf8');
if (!/KVM_OMGEVING\.kies\(/.test(m01)) fout('mna/01 gebruikt de gedeelde keuzeregel niet');
if (!fs.readFileSync(path.join(ROOT, 'mna.html'), 'utf8').includes('assets/kvm-omgeving.js')) fout('mna.html laadt de configuratie niet');
if (!fs.readFileSync(path.join(ROOT, 'build.py'), 'utf8').includes('assets/kvm-omgeving.js')) fout('build.py zet de configuratie niet in de <head>');
ok('geen eigen ?worker=-afhandeling buiten de configuratie; mna en build.py gebruiken de configuratie');

// 5. Zonder JavaScript (Codex R-N224 P1): de edge-laag (functions/_middleware.js) zet op *.pages.dev elke statische
//    productie-formulieractie in de HTML zelf om en stuurt een CSP form-action mee; op productie verandert niets.
//    HTMLRewriter bestaat alleen in de Cloudflare-runtime; hier een minimale nabootsing voor form[action].
globalThis.HTMLRewriter = class {
  constructor() { this.h = []; }
  on(sel, handler) { if (sel === 'form[action]') this.h.push(handler); return this; }
  transform(resp) {
    const hs = this.h;
    const tekst = (async () => (await resp.text()).replace(/<form\b([^>]*?)\baction="([^"]*)"/gi, (m, voor, act) => {
      let nieuw = act; const el = { getAttribute: () => nieuw, setAttribute: (_k, v) => { nieuw = v; } };
      hs.forEach((x) => x.element(el)); return '<form' + voor + 'action="' + nieuw + '"';
    }))();
    return new Response(new ReadableStream({ async start(c) { c.enqueue(new TextEncoder().encode(await tekst)); c.close(); } }), { status: resp.status, headers: resp.headers });
  }
};
const mw = await import(path.join(ROOT, 'functions/_middleware.js'));
const statisch = bestanden.filter((f) => f.endsWith('.html') && !f.startsWith('_src/') && fs.readFileSync(path.join(ROOT, f), 'utf8').includes('action="' + PROD));
if (!statisch.length) fout('geen pagina met statisch productieformulier gevonden; controleer de test');
for (const f of statisch) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const via = async (host) => mw.onRequest({ request: new Request('https://' + host + '/' + f), next: async () => new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }) });
  const demo = await via('maes.kantoorinzicht-frontend.pages.dev');
  const demoHtml = await demo.text();
  if (demoHtml.includes('action="' + PROD)) fout(f + ': productie-formulieractie blijft op de demo staan zonder JavaScript');
  if (!demoHtml.includes('action="' + STAGING + '/')) fout(f + ': formulier op de demo niet naar staging omgezet');
  const csp = demo.headers.get('Content-Security-Policy') || '';
  if (!/form-action 'self' https:\/\/kantoorinzicht-staging\./.test(csp) || csp.includes(PROD)) fout(f + ': demo mist CSP form-action die productie uitsluit (' + csp + ')');
  const prod = await via('koersvoormorgen.nl');
  if ((await prod.text()) !== html || prod.headers.get('Content-Security-Policy')) fout(f + ': productiepagina onterecht gewijzigd door de edge-laag');
}
const css = await mw.onRequest({ request: new Request('https://abc.kantoorinzicht-frontend.pages.dev/assets/x.css'), next: async () => new Response('a{}', { headers: { 'Content-Type': 'text/css' } }) });
if ((await css.text()) !== 'a{}') fout('niet-HTML op de demo onterecht herschreven');
ok(`zonder JavaScript: ${statisch.length} pagina's met statisch formulier op de demo edge-side naar staging, CSP form-action sluit productie uit; productie ongewijzigd`);

if (fouten) { console.log(`\n✗ N-224 omgevingsscheiding: ${fouten} fout(en)`); process.exit(1); }
console.log('\n✓ N-224 omgevingsscheiding groen');
