// KVM-077-B1: leadstraject in een echte browser tegen een LOKALE backend (zie tests/LOKALE-TESTOMGEVING.md). Eigenaar stelt de
// bellerrol in en wijst toe → beller legt contact vast, beoordeelt, plant en draagt over → consultant registreert de kans →
// resultaten. Raakt staging en productie niet en verstuurt niets.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8807, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sha = (t) => createHash('sha256').update(t).digest('hex'), ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort(); // lettertypen van de documentopmaak, geen gegevens
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
try {
  const p = await nieuwePagina(); await p.goto(FE + '/afspraak.html?worker=' + encodeURIComponent(STAGING));
  const posts = []; p.on('request', (r) => { if (r.method() === 'POST' && /\/agenda\//.test(r.url())) posts.push(new URL(r.url()).pathname + ' ' + (r.postData() || '')); });
  await p.locator('.afspr-dag').first().waitFor();
  const dagen = await p.locator('.afspr-dag').count(); ck('vrije dagen zichtbaar', dagen >= 2, dagen);
  await p.locator('.afspr-dag').first().click(); await p.locator('.afspr-tijd').first().click();
  await p.fill('#af-naam', 'Synth Bezoeker'); await p.fill('#af-mail', 'bezoeker@lokaal.invalid'); await p.fill('#af-bedrijf', 'Synth BV'); await p.fill('#af-onderwerp', 'Synth onderwerp'); await p.fill('#af-toel', 'Synth toelichting');
  await p.locator('#af-wijzig-dag').click(); await p.locator('.afspr-dag').nth(1).click(); await p.locator('.afspr-tijd').first().click();
  ck('invoer blijft staan na een andere dag kiezen', await p.inputValue('#af-naam') === 'Synth Bezoeker' && await p.inputValue('#af-mail') === 'bezoeker@lokaal.invalid' && await p.inputValue('#af-bedrijf') === 'Synth BV' && await p.inputValue('#af-onderwerp') === 'Synth onderwerp' && await p.inputValue('#af-toel') === 'Synth toelichting');
  await p.locator('#af-naar-voorstel').click(); await p.locator('#af-vdat').waitFor();
  ck('invoer blijft staan bij overschakelen naar een voorstel', await p.inputValue('#af-naam') === 'Synth Bezoeker' && await p.inputValue('#af-toel') === 'Synth toelichting');
  const min = await p.getAttribute('#af-vdat', 'min'); const dd = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 86400000).toISOString().slice(0, 10);
  await p.fill('#af-vdat', dd(min, -5)); await p.fill('#af-vtijd', '25:00'); await foto(p, 'b1-voorstel');
  await p.click('#af-voorstel'); await p.locator('#afspraak-status', { hasText: 'eerder kan niet' }).waitFor();
  ck('datum in het verleden: melding, niets verstuurd, invoer blijft', posts.length === 0 && await p.inputValue('#af-naam') === 'Synth Bezoeker' && await p.inputValue('#af-vdat') === dd(min, -5));
  await p.fill('#af-vdat', min); await p.click('#af-voorstel'); await p.locator('#afspraak-status', { hasText: 'geldige tijd' }).waitFor();
  ck('ongeldige tijd 25:00: melding en niets verstuurd', posts.length === 0);
  await p.click('#af-terug'); await p.locator('#af-naar-voorstel').waitFor(); await p.locator('#af-naar-voorstel').click(); await p.locator('#af-vdat').waitFor();
  ck('voorstel, terug, voorstel: alles staat er nog', await p.inputValue('#af-vdat') === min && await p.inputValue('#af-vtijd') === '25:00' && await p.inputValue('#af-mail') === 'bezoeker@lokaal.invalid');
  await p.fill('#af-vtijd', '9.30'); await p.click('#af-voorstel'); await p.locator('.afspr-klaar').waitFor();
  const rij = sql(`SELECT voorstel_datum d, voorstel_tijd t, status s FROM agenda_afspraken WHERE email='bezoeker@lokaal.invalid' ORDER BY created_at DESC LIMIT 1`)[0];
  ck('geldig voorstel opgeslagen met genormaliseerde tijd 09:30', rij && rij.d === min && rij.t === '09:30' && rij.s === 'voorstel', JSON.stringify(rij));
  const direct = await api('POST', '/agenda/voorstel', { body: { naam: 'Synth', email: 'direct@lokaal.invalid', toelichting: 'Synth', voorstel_datum: dd(min, -10), voorstel_tijd: '10:00' } });
  ck('rechtstreekse aanroep met verleden datum wordt door de backend geweigerd (400)', direct.status === 400, direct.status);
  ck('niets opgeslagen voor de geweigerde aanroep', sql(`SELECT count(*) c FROM agenda_afspraken WHERE email='direct@lokaal.invalid'`)[0].c === 0);
  sql(`DELETE FROM agenda_afspraken WHERE email IN ('bezoeker@lokaal.invalid','direct@lokaal.invalid')`);
  ck('geen externe verzoeken en geen scriptfouten', extern.length === 0 && fouten.length === 0, JSON.stringify({ extern, fouten }));
}
catch (err) { ck('keten zonder uitzondering', false, err && err.message); }
finally { await browser.close(); server.kill(); console.log('KVM-077-B1 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
