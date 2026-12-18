// KVM-052 (besluit Marcel 18-12-2026): factoren kopertype en digitale volwassenheid zijn in marilyn zichtbaar en via een
// wijzigingsvoorstel in te stellen; standaard leeg = niet vastgesteld = geen effect. Echte browser tegen een LOKALE backend
// (eigen lokale database, lokaal gegenereerde beheersleutel, geen verzending, geen AI, geen kosten). Na afloop worden de
// factoren via een tweede goedgekeurd voorstel weer leeg gezet. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm052-marilyn-lokaal.mjs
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
const actief = async () => (await (await fetch(L + '/waardering/config')).json());
try {
  // Synthetisch waarderingsmodel in de lokale database (zelfde seed als staging).
  if (!(await actief()).beschikbaar) { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--file', path.join(BE, 'scripts/seed-waarderingsmodel.sql')], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('seed mislukt: ' + (r.stderr || '').slice(0, 300)); }
  const c0 = await actief();
  ck('lokaal waarderingsmodel beschikbaar, factoren allemaal leeg', c0.beschikbaar && Object.values(c0.marktconfig.factoren).every((r) => Object.values(r).every((v) => v === null)), JSON.stringify(c0.marktconfig && c0.marktconfig.factoren));

  const p = await nieuwePagina();
  await p.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
  await p.locator('#nood summary').click(); await p.fill('#ak', A); await p.click('#login-btn');
  await p.waitForFunction(() => typeof adminKey === 'string' && adminKey.length > 0 && typeof renderWaarderingsmodelTab === 'function', null, { timeout: 30000 });
  await p.evaluate(() => { const b = document.getElementById('t-waarderingsmodel'); if (b) b.click(); else { activeTab = 'waarderingsmodel'; renderTab(); } });
  await p.locator('[data-testid=wm-factoren]').waitFor({ timeout: 30000 });
  const invoer = p.locator('[data-testid=wm-factoren] input[data-fac]');
  ck('marilyn toont 7 factorvelden (4 kopertypes, 3 niveaus)', (await invoer.count()) === 7, await invoer.count());
  ck('alle velden leeg met "niet vastgesteld"', await invoer.evaluateAll((l) => l.every((i) => i.value === '' && i.placeholder === 'niet vastgesteld')));
  ck('uitleg: leeg = geen effect', /geen effect op de waardering/.test(await p.locator('[data-testid=wm-factoren]').innerText()));
  await foto(p, '1-factoren-leeg');

  await p.locator('input[data-fac=kopertype][data-optie=strategisch]').fill('0.5');
  await p.click('#wm-fac-voorstel');
  await p.waitForFunction(() => /Voorstel vastgelegd/.test((document.getElementById('wm-fac-msg') || {}).textContent || ''), null, { timeout: 20000 });
  ck('wijzigingsvoorstel vastgelegd, nog geen effect', (await actief()).marktconfig.factoren.kopertype.strategisch === null);
  const vs = await api('GET', '/waardering/wijzigingsvoorstellen', { admin: true });
  const v = (Array.isArray(vs.json) ? vs.json : []).find((x) => x.type === 'factorconfig' && x.status === 'voorgesteld');
  ck('voorstel staat in de lijst met aanleiding', !!v && /Synthetische onderbouwing/.test(v.aanleiding || ''), JSON.stringify(vs.json).slice(0, 300));
  const knop = p.locator('button[data-id="' + v.id + '"]', { hasText: /goedkeuren/i });
  if (await knop.count()) await knop.first().click(); else await api('POST', '/waardering/wijzigingsvoorstel/' + v.id + '/beoordelen', { admin: true, body: { actie: 'goedkeuren' } });
  await p.waitForFunction(async () => true);
  for (let i = 0; i < 20 && (await actief()).marktconfig.factoren.kopertype.strategisch !== 0.5; i++) await new Promise((r) => setTimeout(r, 500));
  const c1 = await actief();
  ck('na goedkeuring: strategisch 0,5 in een nieuwe versie, rest leeg', c1.marktconfig.factoren.kopertype.strategisch === 0.5 && c1.marktconfig.versie === c0.marktconfig.versie + 1 && c1.marktconfig.factoren.digitale_volwassenheid.hoog === null, JSON.stringify(c1.marktconfig));
  await p.evaluate(() => { activeTab = 'waarderingsmodel'; renderTab(); });
  await p.locator('input[data-fac=kopertype][data-optie=strategisch]').waitFor();
  ck('scherm toont de vastgestelde waarde na herladen', (await p.locator('input[data-fac=kopertype][data-optie=strategisch]').inputValue()) === '0.5');
  await foto(p, '2-factor-vastgesteld');

  // Terug naar neutraal via hetzelfde voorstelpad.
  const terug = await api('POST', '/waardering/wijzigingsvoorstel', { admin: true, body: { type: 'factorconfig', voorgestelde_waarde: { kopertype: { strategisch: null } }, aanleiding: 'Synthetische test: terug naar niet vastgesteld', impactanalyse: { synth: true } } });
  await api('POST', '/waardering/wijzigingsvoorstel/' + terug.json.id + '/beoordelen', { admin: true, body: { actie: 'goedkeuren' } });
  ck('terug naar neutraal (alle factoren leeg)', Object.values((await actief()).marktconfig.factoren).every((r) => Object.values(r).every((x) => x === null)));

  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } });
  await mob.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
  await mob.locator('#nood summary').click(); await mob.fill('#ak', A); await mob.click('#login-btn');
  await mob.waitForFunction(() => typeof adminKey === 'string' && adminKey.length > 0, null, { timeout: 30000 });
  await mob.evaluate(() => { activeTab = 'waarderingsmodel'; renderTab(); });
  await mob.locator('[data-testid=wm-factoren]').waitFor({ timeout: 30000 });
  ck('mobiel: factoren zonder horizontale scroll', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await foto(mob, '3-mobiel');
  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally { await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
