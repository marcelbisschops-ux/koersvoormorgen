// KVM-027 (18-12-2026): organogram in de echte browser tegen een LOKALE backend. De adviseur voegt een holding en twee werkmaatschappijen toe, legt de belangen vast,
// stelt consolidatie en transactie in, bevestigt, en ziet de knop alleen als adviseur (verkoper en koper niet). Draaien: bash scripts/lokaal.sh keten tests/kvm027-organogram-lokaal.mjs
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
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Organogram ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json || {};
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt', !!V && !!T);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur', versie: '1.8', email: 'b@lokaal.invalid' } });
  const pv = await nieuwePagina(); await login(pv, VK, 'verkoper'); await pv.evaluate(() => { openBegeleiderFase ? 0 : 0; });
  ck('verkoper: geen knop Organogram', (await pv.locator('[data-org-open]').count()) === 0);
  const pk = await nieuwePagina(); await login(pk, c.koper_code, 'koper');
  ck('koper: geen knop Organogram', (await pk.locator('[data-org-open]').count()) === 0);

  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon');
  await p.evaluate(() => { openBegeleiderFase('juridisch'); });
  await p.waitForFunction(() => S.screen === 'main', null, { timeout: 20000 });
  const knop = p.locator('[data-org-open]').first(); await knop.waitFor({ timeout: 20000 });
  await knop.click(); await p.locator('#kvm-org-overlay').waitFor();
  await p.locator('[data-testid=org-leeg]').waitFor();
  ck('leeg organogram: uitleg zichtbaar', true);
  const voeg = async (naam, soort, kvk) => {
    await p.locator('#kvm-org-overlay details summary').click();
    await p.fill('#org-n-naam', naam); await p.selectOption('#org-n-soort', soort); if (kvk) await p.fill('#org-n-kvk', kvk);
    await p.locator('[data-testid=org-knoop-toevoegen]').click();
    await p.waitForFunction((n) => [...document.querySelectorAll('[data-testid=org-knoop]')].some((x) => x.innerText.includes(n)), naam);
  };
  await voeg('Synth Holding BV', 'rechtspersoon', '12345678');
  await voeg('Synth Werk Een BV', 'rechtspersoon', '');
  await voeg('Synth Werk Twee BV', 'rechtspersoon', '');
  await voeg('Synth Aandeelhouder', 'persoon', '');
  ck('vier onderdelen aangemaakt als voorstel', (await p.locator('[data-testid=org-knoop][data-status=voorgesteld]').count()) === 4);
  const rel = async (h, d, pct) => {
    const ids = await p.evaluate(([h, d]) => { const k = KVM_ORG.data.knopen; return [k.find((x) => x.naam === h).id, k.find((x) => x.naam === d).id]; }, [h, d]);
    if (!(await p.locator('#org-r-h').isVisible())) await p.locator('#kvm-org-overlay details summary').click();
    await p.selectOption('#org-r-h', ids[0]); await p.selectOption('#org-r-d', ids[1]); await p.fill('#org-r-pct', String(pct));
    const n = await p.locator('[data-testid=org-relatie]').count();
    await p.locator('[data-testid=org-relatie-toevoegen]').click();
    await p.waitForFunction((n) => document.querySelectorAll('[data-testid=org-relatie]').length === n + 1, n);
  };
  await rel('Synth Aandeelhouder', 'Synth Holding BV', 100);
  await rel('Synth Holding BV', 'Synth Werk Een BV', 100);
  await rel('Synth Holding BV', 'Synth Werk Twee BV', 60);
  ck('drie niveaus in het organogram', (await p.locator('[data-testid=org-niveau]').count()) === 3, await p.locator('[data-testid=org-niveau]').count());
  await foto(p, '1-organogram-voorstel');
  // perimeter: werkmaatschappij twee buiten de transactie
  const idTwee = await p.evaluate(() => KVM_ORG.data.knopen.find((x) => x.naam === 'Synth Werk Twee BV').id);
  await p.locator('select[data-testid=org-per-transactie][data-id="' + idTwee + '"]').selectOption('false');
  await p.waitForFunction((i) => KVM_ORG.data.knopen.find((x) => x.id === i).per_transactie === 0, idTwee);
  const dbPer = sql(`SELECT per_transactie t FROM mna_groep_knoop WHERE id='${idTwee}'`)[0];
  ck('perimeter transactie buiten staat in de database', dbPer && dbPer.t === 0, JSON.stringify(dbPer));
  // bevestigen
  await p.locator('[data-testid=org-knoop] input[type=checkbox]').evaluateAll((l) => l.forEach((x) => { x.click(); }));
  await p.locator('[data-testid=org-relatie] input[type=checkbox]').evaluateAll((l) => l.forEach((x) => { x.click(); }));
  await p.locator('[data-testid=org-bevestig]').click();
  await p.locator('[data-testid=org-melding]').waitFor();
  ck('alles bevestigd', (await p.locator('[data-testid=org-knoop][data-status=bevestigd]').count()) === 3 || (await p.locator('[data-testid=org-knoop][data-status=bevestigd]').count()) === 4, await p.locator('[data-testid=org-melding]').innerText());
  const dbBev = sql(`SELECT status, COUNT(*) n FROM mna_groep_knoop WHERE id IN (SELECT id FROM mna_groep_knoop WHERE id='${idTwee}' OR traject_id=(SELECT traject_id FROM mna_groep_knoop WHERE id='${idTwee}')) GROUP BY status`);
  ck('bevestiging staat in de database', dbBev.some((r) => r.status === 'bevestigd'), JSON.stringify(dbBev));
  await foto(p, '2-organogram-bevestigd');
  // voorstel uit documenten zonder bronnen: geen fout, niets overschreven
  await p.locator('[data-testid=org-voorstel]').click();
  await p.locator('[data-testid=org-melding], [data-testid=org-fout]').first().waitFor();
  ck('voorstel zonder documentbron: geen fout en bevestigde knopen blijven', (await p.locator('[data-testid=org-fout]').count()) === 0 && (await p.locator('[data-testid=org-knoop][data-status=bevestigd]').count()) >= 3);
  // mobiel
  const pm = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(pm, T, 'tussenpersoon');
  await pm.evaluate(() => { openBegeleiderFase('juridisch'); }); await pm.waitForFunction(() => S.screen === 'main', null, { timeout: 20000 });
  await pm.locator('[data-org-open]').first().click(); await pm.locator('[data-testid=org-knoop]').first().waitFor();
  const breed = await pm.evaluate(() => document.getElementById('kvm-org-overlay').firstElementChild.scrollWidth <= window.innerWidth + 2);
  ck('mobiel 390: geen horizontale overloop', breed);
  await foto(pm, '3-mobiel');
  ck('geen externe verzoeken', extern.length === 0, extern.join(','));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
}
finally { if (V) await api('POST', '/admin/delete/mna/' + V, { admin: true }); await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
