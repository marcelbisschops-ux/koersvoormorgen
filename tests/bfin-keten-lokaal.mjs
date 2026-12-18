// B-FIN (besluit Marcel 18-12-2026): de adviseur voert financiële brongegevens zelf in, zonder verkoper of koper in het
// platform. Echte browser tegen een LOKALE backend (geen verzending, geen AI, geen kosten). De adviseur vult een financieel
// veld in, ziet de herkomst "Ingevoerd door adviseur", verifieert op eigen naam met een bewijsstuk; de verkoper ziet een
// invulveld, de koper niets bewerkbaars. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/bfin-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8808, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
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
const login = async (p, code, rol) => { await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-code', code); await p.click('#l-btn'); await p.waitForFunction((r) => typeof S !== 'undefined' && S.rol === r && S.traject, rol, { timeout: 30000 }); };
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Financieel ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json || {};
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  sql(`UPDATE mna_trajecten SET begeleider_naam='Synth Adviseur' WHERE id='${V}'`);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Adviseur', versie: '1.8', email: 'b@lokaal.invalid' } });
  sql(`INSERT INTO mna_documenten (id, traject_id, fase_id, bestand_naam, bestand_type, bestand_grootte, bewaard, uploaded_at) VALUES ('doc-jr-${ts}','${V}','financieel','jaarrekening-2025-synth.pdf','application/pdf',1000,0,${ts})`);

  // ── Adviseur voert een financieel veld in ──
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon');
  await p.evaluate(() => { openBegeleiderFase('financieel'); });
  await p.waitForFunction(() => S.screen === 'main', null, { timeout: 20000 });
  await p.locator('#df_omzet3').waitFor({ timeout: 20000 });
  ck('adviseur ziet een invulveld in Financieel (niet alleen-lezen)', await p.locator('#df_omzet3').isEditable());
  ck('adviseur ziet de uploadknop in Financieel', await p.getByText('Document toevoegen').first().isVisible().catch(() => false));
  await p.fill('#df_omzet3', '1250000'); await p.locator('#df_omzet3').dispatchEvent('input');
  await p.evaluate(() => new Promise((res) => saveCurrent(res)));
  await p.waitForFunction(() => { const r = document.querySelector('[data-testid=fin-herkomst]'); return r && r.getAttribute('data-status') === 'ingevoerd_door_adviseur'; }, null, { timeout: 30000 });
  const h1 = await p.locator('[data-testid=fin-herkomst]').first().innerText();
  ck('herkomst zichtbaar: ingevoerd door adviseur, met naam', /Ingevoerd door adviseur Synth Adviseur/.test(h1), h1);
  const db1 = sql(`SELECT rol, auteur_naam, nieuwe_waarde FROM mna_wijzigingen WHERE traject_id='${V}' AND type='veld' AND fase_id='financieel'`);
  ck('database: wijziging vastgelegd met rol tussenpersoon en naam adviseur', db1.length >= 1 && db1.every((r) => r.rol === 'tussenpersoon' && r.auteur_naam === 'Synth Adviseur'), JSON.stringify(db1));
  await foto(p, '1-ingevoerd');

  // ── Verificatie met bewijsstuk ──
  await p.evaluate(() => { delete DOCS.financieel; loadDocsForFase('financieel'); });
  await p.waitForFunction(() => { const s = document.querySelector('[data-testid=fin-bewijs]'); return s && s.options.length > 1; }, null, { timeout: 20000 });
  await p.locator('[data-testid=fin-bewijs]').first().selectOption({ label: 'jaarrekening-2025-synth.pdf' });
  await p.locator('[data-testid=fin-verifieer]').first().click();
  await p.waitForFunction(() => { const r = document.querySelector('[data-testid=fin-herkomst]'); return r && r.getAttribute('data-status') === 'geverifieerd'; }, null, { timeout: 30000 });
  const h2 = await p.locator('[data-testid=fin-herkomst]').first().innerText();
  ck('herkomst: geverifieerd door de adviseur, met bewijsstuk', /Geverifieerd door Synth Adviseur/.test(h2) && /jaarrekening-2025-synth\.pdf/.test(h2), h2);
  const ver = sql(`SELECT rol, auteur_naam, document_id FROM mna_wijzigingen WHERE traject_id='${V}' AND type='verificatie'`);
  ck('database: verificatie op naam van de adviseur, nooit namens verkoper of koper', ver.length === 1 && ver[0].rol === 'tussenpersoon' && ver[0].auteur_naam === 'Synth Adviseur' && ver[0].document_id === 'doc-jr-' + ts, JSON.stringify(ver));
  await foto(p, '2-geverifieerd');

  // ── Koper kan niet schrijven en ziet geen herkomstknoppen ──
  const kr = await api('POST', '/mna/save', { body: { code: c.koper_code, fase_id: 'financieel', data_json: { omzet3: { value: '1', label: 'Omzet' } } } });
  ck('koper kan Financieel niet opslaan (403)', kr.status === 403, kr.status);
  const kh = await api('GET', '/mna/financieel/herkomst/' + c.koper_code);
  ck('koper kan de herkomst niet opvragen (401)', kh.status === 401, kh.status);

  // ── Mobiel ──
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(mob, T, 'tussenpersoon');
  await mob.evaluate(() => { openBegeleiderFase('financieel'); });
  await mob.locator('[data-testid=fin-herkomst]').first().waitFor({ timeout: 30000 });
  ck('mobiel: herkomst zichtbaar zonder horizontale scroll', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await foto(mob, '3-mobiel');

  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
