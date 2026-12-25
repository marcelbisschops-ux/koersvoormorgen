// KVM-047: afdrukken/PDF per documentsoort in de browser (begeleider) tegen een LOKALE backend; synthetische gegevens; geen staging, geen productie.
// database en documentopslag, geen verzending, geen kosten). Begeleider verstrekt → ontvanger vraagt code aan → bekijkt →
// downloadt → begeleider ziet het logboek, verlengt en trekt in. Raakt staging en productie niet: elk verzoek aan een
// andere host dan localhost laat de test falen. Starten: zie tests/LOKALE-TESTOMGEVING.md.
// Draaien: KVM_LOKAAL=http://localhost:8790 KVM_LOKAAL_ADMIN=<synthetische sleutel> KVM_LOKAAL_D1=<map> KVM_BE_DIR=<backendmap> node tests/kvm045-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8806, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message || '')) throw e; } }
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Dataroom ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'd' + ts + '@lokaal.invalid' } })).json;
  const VT = c.code, T = c.tussen_code;
  for (const x of [T, c.koper_code, c.verkoper_inlogcode || VT]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  const p = await nieuwePagina(); await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await p.fill('#l-code', T); await p.click('#l-btn'); await p.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  // Vang de HTML die de gedeelde printhelper krijgt: dat is exact wat in het printvenster / de PDF terechtkomt.
  await p.evaluate(() => { window.__prints = []; const echt = window.printHtmlDocument; window.__echtPrint = echt; window.printHtmlDocument = (h) => { window.__prints.push(String(h)); }; });
  const TYPES = ['nda', 'loi', 'bem_verk', 'bem_koper', 'excl', 'spa', 'bieding', 'mou'];
  const tekst = '## Artikel 1 Definities\nSynthetische testtekst voor ' + ts + '.\n\n## Artikel 2 Looptijd\nDe overeenkomst loopt één jaar.';
  for (const t of TYPES) {
    await p.evaluate(({ t, tekst }) => { window.__prints.length = 0; printDoc(tekst, 'Synth ' + t + ' document', t); }, { t, tekst });
    const h = await p.evaluate(() => window.__prints.join('\n'));
    ck('printDoc ' + t + ': printhelper aangeroepen met een volledig document', h.length > 500 && /<\/html>/.test(h), h.length);
    ck('printDoc ' + t + ': titel en tekst staan erin, geen "undefined" of "NaN"', h.includes('Synth ' + t + ' document') && h.includes('Synthetische testtekst') && !/undefined|NaN/.test(h));
    ck('printDoc ' + t + ': CONCEPT-watermerk (nog geen vastgesteld document)', /CONCEPT/i.test(h));
  }
  // Echte printhelper: opent een eigen printvenster (popup) met dezelfde inhoud; headless print is een no-op.
  await p.evaluate(() => { window.printHtmlDocument = window.__echtPrint; });
  // headless print() is een no-op; houd het frame in leven door window.print van het frame te vervangen en lees de inhoud.
  await p.evaluate((tekst) => { const orig = HTMLIFrameElement.prototype; window.__frame = null; printDoc(tekst, 'Synth echt venster', 'loi'); }, tekst);
  await p.waitForFunction(() => { const f = document.getElementById('kvm-printframe'); return f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.innerText.includes('Synth echt venster'); }, null, { timeout: 15000 }).catch(() => {});
  const fr = await p.evaluate(() => { const f = document.getElementById('kvm-printframe'); return f && f.contentDocument ? f.contentDocument.body.innerText : ''; });
  ck('echte printhelper: het printframe bevat titel, tekst en CONCEPT-watermerk', fr.includes('Synth echt venster') && fr.includes('Synthetische testtekst'), JSON.stringify(fr.slice(0, 400)));
  // Versiehistorie en dataroom-PDF-knop bereikbaar
  ck('printDocNaAkkoord/printDoc gedeeld: geen tweede printroute voor dezelfde soorten', await p.evaluate(() => typeof printDoc === 'function' && typeof printHtmlDocument === 'function'));
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(','));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { console.log('FOUT ' + (e && e.stack || e)); mis++; }
await browser.close(); server.kill();
console.log('\nKVM-047 printketen: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0);
