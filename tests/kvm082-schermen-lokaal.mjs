// KVM-081/082: schermen per rol, desktop en mobiel, tegen een LOKALE backend (echte Worker-code, geen verzending, geen AI,
// geen kosten). Controleert: loginscherm met visual (formulier eerst op mobiel), welkomstkaart voor verkoper, koper en
// adviseur, feedbackmodal opent en past in beeld, en de Cockpit in MARILYN (desktop en mobiel) met een echte snapshot.
// Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm082-schermen-lokaal.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8809, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/') || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return r.abort();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
const open = async (p) => { await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING)); await p.locator('#l-code').waitFor(); };
const login = async (p, code, rol) => { await open(p); await p.fill('#l-code', code); await p.click('#l-btn'); await p.waitForFunction((r) => typeof S !== 'undefined' && S.rol === r && S.traject, rol, { timeout: 30000 }); };
const geenHScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Schermen ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json || {};
  V = c.code; const T = c.tussen_code, K = c.koper_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T && !!K, JSON.stringify(c));
  for (const x of [T, K, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur', versie: '1.8', email: 'b@lokaal.invalid' } });

  for (const x of [VK, K]) await api('POST', '/mna/opening/voltooien', { body: { code: x, verkoper_adres: 'Teststraat 1, 1000 AA Synthstad', verkoper_kvk: '12345678', tekenbevoegde_naam: 'Synth Verkoper' } });

  // ── Loginscherm: visual aanwezig, op mobiel staat het formulier eerst ──
  const lg = await nieuwePagina(); await open(lg);
  ck('login desktop: architectuurvisual zichtbaar', await lg.locator('.kvm-login-visual').first().isVisible());
  ck('login desktop: inlogveld zichtbaar', await lg.locator('#l-code').isVisible());
  await foto(lg, '1-login-desktop');
  const lgm = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await open(lgm);
  const yForm = await lgm.locator('#l-code').evaluate((e) => e.getBoundingClientRect().top), yVis = await lgm.locator('.kvm-login-visual').first().evaluate((e) => e.getBoundingClientRect().top);
  ck('login mobiel: formulier staat boven de visual', yForm < yVis, yForm + ' vs ' + yVis);
  ck('login mobiel: geen horizontale scroll', await geenHScroll(lgm)); await foto(lgm, '2-login-mobiel');

  // ── Welkomstkaart per rol, desktop en mobiel, plus feedbackmodal ──
  for (const [rol, code] of [['verkoper', VK], ['koper', K], ['tussenpersoon', T]]) {
    const p = await nieuwePagina(); await login(p, code, rol);
    for (const [naam, opt] of [['desktop', {}], ['mobiel', { viewport: { width: 390, height: 844 } }]]) {
      if (naam === 'mobiel') { await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { renderApp(); }); }
      const kaart = rol === 'tussenpersoon' ? p.locator('#bg-feedback-top').first() : (rol === 'koper' ? p.locator('#kvm-welkom-feedback').first() : p.locator('.kvm-welkom').first());
      await kaart.waitFor({ timeout: 30000 }).catch(() => {});
      const zicht = await kaart.isVisible().catch(() => false);
      ck(rol + ' ' + naam + ': welkomstkaart zichtbaar', zicht);
      if (zicht) {
        if (rol === 'verkoper') { const tekst = await kaart.innerText(); ck(rol + ' ' + naam + ': kaart noemt de eigen rol en geen status of belofte', new RegExp(rol, 'i').test(tekst) && !/24 uur|binnen \d+|Marcel/i.test(tekst), tekst.slice(0, 160)); }
        if (naam === 'mobiel') await p.waitForTimeout(2500);
        await p.click(rol === 'tussenpersoon' ? '#bg-feedback-top' : '#kvm-welkom-feedback');
        await p.locator('#feedback-modal-titel').waitFor({ timeout: 10000 });
        const modalOk = await p.evaluate(() => { const m = document.getElementById('feedback-modal-titel'); const box = m.closest('[style*="max-height"]') || m.parentElement; const r = box.getBoundingClientRect(); return r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1; });
        ck(rol + ' ' + naam + ': feedbackmodal past in beeld', modalOk);
        await p.click('#fb-ann');
        ck(rol + ' ' + naam + ': feedbackmodal sluit met Annuleren', await p.locator('#feedback-modal-titel').count() === 0);
      }
      if (naam === 'mobiel') ck(rol + ' mobiel: geen horizontale scroll', await geenHScroll(p));
      if (naam === 'desktop') await foto(p, '3-welkom-' + rol);
    }
  }

  { const wk = await nieuwePagina(); await login(wk, K, 'koper'); const h = await wk.evaluate(() => kvmWelkomHtml()); ck('koper na vrijgave: welkomstkaart bevat koperstekst zonder status of belofte', /Welkom in het overnamedossier/.test(h) && !/24 uur|Marcel/i.test(h)); }

  // ── MARILYN Cockpit met een echte snapshot ──
  const F = (o) => Object.assign({ 'Niet gestart': 0, 'In ontwikkeling': 0, 'Gebouwd': 0, 'Getest': 0, 'Onafhankelijk goedgekeurd': 0, 'Gereed voor release': 0, 'LIVE / afgerond': 0, 'Geblokkeerd': 0, 'Geparkeerd of opgegaan': 0 }, o);
  const snap = { bron: 'lokale-proef', master: { bron: 'synthetisch', per_categorie: [{ categorie: 'MUST', totaal: 5, fases: F({ 'LIVE / afgerond': 2, 'Niet gestart': 3 }) }] }, budget: { werkelijk_totaal_usd: 1, werkelijk_dag_usd: 0, gereserveerd_usd: 0, beschikbaar_dag_usd: 1 }, engine: { open: 2, alarmen: 0, export_stale: false } };
  const post = await fetch(L + '/mna/admin/cockpit/snapshot', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': A }, body: JSON.stringify(snap) });
  ck('snapshot geplaatst in de lokale omgeving', post.status === 200, post.status);
  for (const [naam, opt] of [['desktop', {}], ['mobiel', { viewport: { width: 390, height: 844 } }]]) {
    const m = await nieuwePagina(opt); await m.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
    await m.evaluate(() => { const d = document.getElementById('nood'); if (d) d.open = true; });
    await m.fill('#ak', A); await m.click('#login-btn');
    await m.locator('#t-cockpit').first().waitFor({ state: 'attached', timeout: 30000 });
    await m.evaluate(() => { document.getElementById('t-cockpit').click(); });
    await m.waitForFunction(() => /LIVE|MUST|actueel|Cockpit/i.test(document.body.innerText) && /5/.test(document.body.innerText), null, { timeout: 30000 });
    const tekst = await m.evaluate(() => document.body.innerText);
    ck('cockpit ' + naam + ': toont de snapshotcijfers (2 van 5 live)', /2/.test(tekst) && /5/.test(tekst) && /MUST/i.test(tekst), tekst.slice(0, 200));
    ck('cockpit ' + naam + ': geen verouderd-groen, status actueel', /actueel/i.test(tekst) && !/onbekend; cijfers niet/i.test(tekst));
    if (naam === 'mobiel') ck('cockpit mobiel: geen horizontale scroll', await geenHScroll(m));
    await foto(m, '4-cockpit-' + naam);
  }

  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
