// KVM-072 (R-PAKKET-C B2/B5/B6/B7): ontvangstpagina document.html en beheeroverzicht assets/kvm-doclinks.js.
// Volledig lokaal: statische server + nagebootste backend via route-interceptie. Geen netwerk, geen mail, fictieve gegevens.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POORT = Number(process.env.KVM_072_POORT || 8807), FE = 'http://localhost:' + POORT;
const WORKER = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev'; // wordt volledig onderschept: er gaat niets naar de echte backend
const TOKEN = 'ab'.repeat(32);
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
let goed = 0, mis = 0;
const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const b = await chromium.launch();
const fouten = [], extern = [], aanvragen = [];
try {
  for (const [naam, vp] of [['desktop', { width: 1440, height: 900 }], ['mobiel', { width: 390, height: 844 }]]) {
    const ctx = await b.newContext({ viewport: vp }), p = await ctx.newPage();
    p.on('pageerror', (e) => fouten.push(String(e)));
    p.on('dialog', (d) => { fouten.push('onverwacht dialoogvenster: ' + d.message()); d.dismiss(); });
    await ctx.route('**/*', async (route) => {
      const u = new URL(route.request().url());
      if (u.origin === FE) return route.continue();
      if (u.origin === WORKER) {
        aanvragen.push({ methode: route.request().method(), url: route.request().url(), body: route.request().postData() || '' });
        const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' };
        if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
        if (u.pathname === '/mna/doclink') return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ ok: true, document: '<img src=x onerror="window.__xss=1">Informatiememorandum', email_gemaskeerd: 'a***@synth.invalid', geldig_tot: Date.UTC(2027, 0, 12, 8, 0) }) });
        return route.fulfill({ status: 404, headers: cors, body: JSON.stringify({ error: 'nee' }) });
      }
      extern.push(u.origin); return route.abort();
    });
    await p.goto(FE + '/document.html' + '#t=' + TOKEN);
    await p.waitForTimeout(1500);
    const tekst = await p.evaluate(() => document.body.innerText);
    ck('ontvangstpagina ' + naam + ': token niet meer in adresbalk', !p.url().includes(TOKEN) && !p.url().includes('#t='), p.url());
    const info = aanvragen.filter((a) => a.url.endsWith('/mna/doclink'));
    ck('ontvangstpagina ' + naam + ': informatie via POST met token in de body, niet in de URL', info.length > 0 && info.every((a) => a.methode === 'POST' && a.body.includes(TOKEN) && !a.url.includes(TOKEN)), info);
    ck('ontvangstpagina ' + naam + ': afwijkende servertekst wordt niet als HTML uitgevoerd', (await p.evaluate(() => window.__xss)) === undefined && tekst.includes('<img src=x'), tekst.slice(0, 160));
    ck('ontvangstpagina ' + naam + ': noemt het exacte vervaltijdstip', /12 januari 2027 om 09:00 \(Nederlandse tijd\)/.test(tekst), tekst.slice(0, 260));
    ck('ontvangstpagina ' + naam + ': geen horizontale scroll', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    ck('ontvangstpagina ' + naam + ': referrerbeleid staat vóór het eerste script', await p.evaluate(() => { const h = [...document.head.children]; const i = h.findIndex((e) => e.tagName === 'META' && e.name === 'referrer'); const j = h.findIndex((e) => e.tagName === 'SCRIPT'); return i >= 0 && i < j; }));
    // Beheeroverzicht: knoppen per status, geen HTML-uitvoering
    const q = await ctx.newPage();
    await q.goto(FE + '/document.html');
    await q.addScriptTag({ url: FE + '/assets/kvm-doclinks.js' });
    const uit = await q.evaluate(() => {
      const mk = (id, status, doc) => ({ id, document: doc || 'Dealvoorstel', ontvanger: 'a@synth.invalid', status, geldig_tot: Date.now() + 864e5, verstuurd_op: Date.now(), inzages: 0 });
      const el = document.createElement('div'); document.body.appendChild(el);
      el.innerHTML = window.kvmDoclinks.html({ ok: true, links: [mk('l1', 'actief', '<img src=x onerror="window.__xss2=1">X'), mk('l2', 'verlopen'), mk('l3', 'mislukt'), mk('l4', 'ingetrokken'), mk('l5', 'bezig')] });
      const knoppen = (id) => [...el.querySelectorAll('[data-dl-id="' + id + '"]')].map((x) => x.getAttribute('data-dl-actie')).sort().join(',');
      return { l1: knoppen('l1'), l2: knoppen('l2'), l3: knoppen('l3'), l4: knoppen('l4'), l5: knoppen('l5'), xss: window.__xss2 || null, img: el.querySelectorAll('img').length };
    });
    ck('beheer ' + naam + ': actief heeft intrekken + verlengen', uit.l1 === 'intrekken,verlengen', uit);
    ck('beheer ' + naam + ': verlopen heeft alleen verlengen', uit.l2 === 'verlengen', uit);
    ck('beheer ' + naam + ': mislukt, ingetrokken en bezig hebben geen knop (nooit een actie die niet slaagt)', uit.l3 === '' && uit.l4 === '' && uit.l5 === '', uit);
    ck('beheer ' + naam + ': servervelden worden niet als HTML uitgevoerd', uit.xss === null && uit.img === 0, uit);
    await ctx.close();
  }
  ck('geen paginafouten of dialoogvensters', fouten.length === 0, fouten.join(' | '));
  const vreemd = [...new Set(extern)].filter((o) => !/fonts\./.test(o));
  ck('geen verzoeken naar externe domeinen', vreemd.length === 0, vreemd.join(' '));
} finally { await b.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
