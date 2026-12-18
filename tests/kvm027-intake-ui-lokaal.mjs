// KVM-027 (18-12-2026): slimme dossierintake in de echte browser tegen een LOKALE backend. De adviseur kiest een ZIP met
// het fictieve pakket A, ziet het voorstel (dubbel, onbekend, ontbrekend, AI/kosten vooraf), verwerkt alleen bewaren en koppelen
// (geen AI-sleutel lokaal, geen kosten), en ziet bij een tweede keer dat alles al in het dossier staat. Verkoper en koper zien de knop niet.
// Draaien: bash scripts/lokaal.sh keten tests/kvm027-intake-ui-lokaal.mjs (pakketten: ~/Desktop/KVM-dossierintake-testpakketten)
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8809, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.type() === 'prompt' ? d.accept('Synthetische onderbouwing (test)') : d.accept());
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
const login = async (p, code, rol) => { await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-code', code); await p.click('#l-btn'); await p.waitForFunction((r) => typeof S !== 'undefined' && S.rol === r && S.traject, rol, { timeout: 30000 }); };
const PAK = process.env.KVM_INTAKE_PAKKETTEN || path.join(process.env.HOME, 'Desktop/KVM-dossierintake-testpakketten');
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Intake UI ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json || {};
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt', !!V && !!T);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur', versie: '1.8', email: 'b@lokaal.invalid' } });

  // Verkoper en koper zien de knop niet
  const pv = await nieuwePagina(); await login(pv, VK, 'verkoper'); await pv.evaluate(() => { openBegeleiderFase ? 0 : 0; });
  ck('verkoper: geen knop Slimme dossierintake', (await pv.locator('[data-intake-open]').count()) === 0);
  const pk = await nieuwePagina(); await login(pk, c.koper_code, 'koper');
  ck('koper: geen knop Slimme dossierintake', (await pk.locator('[data-intake-open]').count()) === 0);

  // Adviseur: ZIP van pakket A
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon');
  await p.evaluate(() => { openBegeleiderFase('juridisch'); });
  await p.waitForFunction(() => S.screen === 'main', null, { timeout: 20000 });
  const knop = p.locator('[data-intake-open]').first(); await knop.waitFor({ timeout: 20000 });
  ck('adviseur ziet de knop Slimme dossierintake in het documentenscherm', await knop.isVisible());
  await knop.click(); await p.locator('#kvm-intake-overlay').waitFor();
  await foto(p, '1-start');
  await p.selectOption('#kvm-intake-vorm', 'aandelen');
  await p.locator('#kvm-intake-overlay input[type=file][accept*=zip]').setInputFiles(path.join(PAK, 'Pakket A eenvoudig (ZIP).zip'));
  await p.locator('#kvm-intake-overlay table tbody tr').first().waitFor({ timeout: 60000 });
  const rijen = await p.locator('#kvm-intake-overlay table tbody tr').count();
  ck('ZIP uitgepakt in de browser: alle 14 bestanden in het voorstel', rijen === 14, rijen);
  const tekst = await p.locator('#kvm-intake-overlay').innerText();
  ck('exacte kopie gemarkeerd als dubbel in selectie', /Dubbel in deze selectie/.test(tekst));
  ck('onduidelijk bestand: "kies zelf een onderdeel"', /Niet herkend: kies zelf een onderdeel/.test(tekst));
  ck('ontbrekende informatie zichtbaar (klantportefeuille aanwezig, compliance en fiscaal niet)', /compliance- en kwaliteitsstukken/.test(tekst) && /fiscale positie/.test(tekst));
  ck('AI-melding en kosten vooraf zichtbaar', /Externe AI/.test(tekst) && /Geschatte kosten|uitgeschakeld/.test(tekst));
  await foto(p, '2-voorstel');
  // geselecteerde bestanden: alleen herkende, niet-dubbele; dubbelen staan uit
  const aan = await p.evaluate(() => KVM_INTAKE.bestanden.filter((b) => b.aan).length);
  const dubbelAan = await p.evaluate(() => KVM_INTAKE.plan.regels.filter((r, i) => r.duplicaat && KVM_INTAKE.bestanden[i].aan).length);
  ck('dubbelen en onduidelijke bestanden staan standaard uit', dubbelAan === 0 && aan > 0 && aan < 14, aan + '/' + dubbelAan);
  // zonder AI verwerken (lokaal geen AI-sleutel): alleen bewaren en koppelen
  const cb = p.locator('#kvm-intake-alleenbewaren'); if (await cb.count()) await cb.check();
  const voor = sql(`SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='${V}'`)[0].n;
  await p.getByRole('button', { name: /Verwerk geselecteerde/ }).click();
  await p.waitForFunction(() => /bestand\(en\) verwerkt/.test((document.getElementById('kvm-intake-status') || {}).textContent || ''), null, { timeout: 300000 });
  const na = sql(`SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='${V}'`)[0].n;
  ck('bewaard: precies de geselecteerde bestanden zijn opgeslagen (' + aan + ')', na - voor === aan, na + '-' + voor);
  const hashes = sql(`SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='${V}' AND inhoud_hash IS NOT NULL`)[0].n;
  ck('van elk opgeslagen bestand is de SHA-256 vastgelegd (origineel bewaard)', hashes === na, hashes + '/' + na);
  const fasen = sql(`SELECT fase_id, COUNT(*) n FROM mna_documenten WHERE traject_id='${V}' GROUP BY fase_id`);
  ck('bestanden staan in de voorgestelde onderdelen (financieel, commercieel, partner, juridisch)', ['financieel', 'commercieel', 'partner', 'juridisch'].every((f) => fasen.some((x) => x.fase_id === f)), JSON.stringify(fasen));
  await foto(p, '3-klaar');

  // Tweede keer dezelfde ZIP: alles herkend als bestaand document
  await p.evaluate(() => { KVM_INTAKE.plan = null; kvmIntakeRender(); });
  await p.locator('#kvm-intake-overlay input[type=file][accept*=zip]').setInputFiles(path.join(PAK, 'Pakket A eenvoudig (ZIP).zip'));
  await p.locator('#kvm-intake-overlay table tbody tr').first().waitFor({ timeout: 60000 });
  const bestaat = await p.evaluate(() => KVM_INTAKE.plan.regels.filter((r) => r.duplicaat && r.duplicaat.soort === 'bestaat_al').length);
  ck('tweede keer dezelfde ZIP: opgeslagen bestanden (en de exacte kopie ervan) worden als "staat al in het dossier" herkend', bestaat === aan + 1, bestaat + ' van ' + (aan + 1));

  // Mobiel
  const pm = await nieuwePagina({ viewport: { width: 390, height: 800 } }); await login(pm, T, 'tussenpersoon');
  await pm.evaluate(() => { openBegeleiderFase('juridisch'); }); await pm.waitForFunction(() => S.screen === 'main', null, { timeout: 20000 });
  await pm.locator('[data-intake-open]').first().click(); await pm.locator('#kvm-intake-overlay').waitFor();
  ck('mobiel: dialoog past in de breedte', await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await foto(pm, '4-mobiel');
  ck('geen verzoeken buiten localhost/lokale backend', extern.length === 0, [...new Set(extern)].join(','));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
  await api('POST', '/admin/delete/mna/' + V, { admin: true }); V = null;
} catch (e) { ck('keten', false, e && e.stack); }
finally { if (V) await api('POST', '/admin/delete/mna/' + V, { admin: true }); await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
