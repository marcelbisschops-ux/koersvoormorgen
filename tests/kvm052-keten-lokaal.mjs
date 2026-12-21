// KVM-052 D4: kopertype per kandidaat in een echte browser tegen een LOKALE backend (geen kosten, geen communicatie).
// Begeleider opent de shortlist, kiest een kopertype bij een kandidaat, slaat op; na herladen staat het er nog;
// terugzetten naar onbekend; het waarderingsscherm toont de keuzevelden. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm052-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN;
if (!/^http:\/\/localhost:\d+$/.test(L) || !A) { console.error('WEIGERT: alleen tegen een lokale backend'); process.exit(2); }
const D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR;
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error((r.stderr || r.stdout || '').slice(0, 300)); };
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8806, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); let j = {}; try { j = await r.json(); } catch (e) {} return { status: r.status, json: j }; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [], ontvangen = null;
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
try {
  await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Schema ' + ts + ' BV', contact_naam: 'Synth', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 's' + ts + '@lokaal.invalid' } }); // laat de backend het schema aanmaken
  // Een lege lokale database mist kolommen die in bestaande omgevingen bij eerste gebruik zijn toegevoegd.
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Kopertype ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  const V = c.code, T = c.tussen_code, BH = { 'x-tussen-key': T }; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  for (const x of [T, c.koper_code, c.verkoper_inlogcode || V]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  const B = (p, b) => api('POST', p, { headers: BH, body: { code: T, ...b } });
  const lijst = async () => ((await api('GET', '/mna/kandidaten?code=' + T, { headers: BH })).json.kandidaten || []);
  const kr = await B('/mna/kandidaten/toevoegen', { naam: 'Synth Alfa', plaats: 'Utrecht', contact_naam: 'Anna Alfa', email: 'anna@alfa.invalid', idem: 'a' + ts }), k = kr.json.kandidaat;
  ck('kandidaat toegevoegd, kopertype standaard leeg', !!k && (k.kopertype === null || k.kopertype === undefined), JSON.stringify(k || kr));

  { const d = await B('/mna/kandidaten/bijwerken', { kandidaat_id: k.id, rev: k.rev, kopertype: 'financieel' }); ck('API: kopertype direct opslaan', d.status === 200 && d.json.kandidaat && d.json.kandidaat.kopertype === 'financieel', JSON.stringify(d).slice(0, 300)); const d2 = await B('/mna/kandidaten/bijwerken', { kandidaat_id: k.id, rev: d.json.kandidaat.rev, kopertype: 'onbekend' }); ck('API: terug naar onbekend', d2.status === 200 && d2.json.kandidaat.kopertype === null); }
  const p = await nieuwePagina(); await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await p.fill('#l-code', T); await p.click('#l-btn'); await p.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  await p.waitForFunction(() => typeof KD !== 'undefined' && KD.data && typeof kdOpen === 'function'); await p.evaluate(() => kdOpen('bg-tab-longlist'));
  await p.locator('[data-kd-open]').first().click();
  p.on('request', (q) => { if (/bijwerken/.test(q.url())) console.log('REQ ' + q.postData()); });
  const sel = p.locator('select[id^="kd-kopertype-"]'); await sel.waitFor();
  ck('keuzelijst heeft vijf opties met Onbekend geselecteerd', await sel.locator('option').count() === 5 && await sel.inputValue() === '');
  await sel.selectOption('strategisch'); console.log('waarde voor klik: ' + await p.locator('select[id^="kd-kopertype-"]').inputValue()); await p.waitForTimeout(800); console.log('waarde na 800ms: ' + await p.locator('select[id^="kd-kopertype-"]').inputValue()); const wacht = p.waitForResponse((r) => /kandidaten\/bijwerken/.test(r.url())); await p.locator('[data-kd-kopertype]').click(); const rs = await wacht; console.log('RESP ' + rs.status() + ' ' + (await rs.text()).slice(0, 200));
  await p.locator('#kd-paneel', { hasText: 'Kopertype opgeslagen' }).waitFor();
  const kk = (await lijst()).find((x) => x.id === k.id);
  ck('kopertype is bewaard in de backend', kk && kk.kopertype === 'strategisch', JSON.stringify(kk));
  await p.reload(); await p.fill('#l-code', T); await p.click('#l-btn'); await p.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  await p.waitForFunction(() => typeof KD !== 'undefined' && KD.data && typeof kdOpen === 'function'); await p.evaluate(() => kdOpen('bg-tab-longlist')); await p.locator('[data-kd-open]').first().click();
  ck('na herladen staat het kopertype er nog', await p.locator('select[id^="kd-kopertype-"]').inputValue() === 'strategisch');
  await p.locator('select[id^="kd-kopertype-"]').selectOption(''); await p.locator('[data-kd-kopertype]').click(); await p.locator('#kd-paneel', { hasText: 'Kopertype opgeslagen' }).waitFor();
  ck('terugzetten naar onbekend wist het kopertype', ((await lijst()).find((x) => x.id === k.id) || {}).kopertype == null);
  ck('geen horizontale scroll op desktop', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await mob.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await mob.fill('#l-code', T); await mob.click('#l-btn'); await mob.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  await mob.waitForFunction(() => typeof KD !== 'undefined' && KD.data && typeof kdOpen === 'function'); await mob.evaluate(() => kdOpen('bg-tab-longlist')); await mob.locator('[data-kd-open]').first().click();
  await mob.locator('select[id^="kd-kopertype-"]').waitFor(); ck('mobiel: keuzelijst zichtbaar zonder horizontale scroll', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  // Waarderingsscherm: keuzevelden en vergelijkingstabel; de AI-route zelf wordt met een vast antwoord nagebootst (lokaal is er geen AI-sleutel).
  let vertraag = false, aantalReq = 0;
  await p.context().route(/\/mna\/waardering\/genereer/, async (r) => { const b = JSON.parse(r.request().postData() || '{}'); ontvangen = b; aantalReq++; if (vertraag) await new Promise((x) => setTimeout(x, 2500)); await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': FE }, body: JSON.stringify({ ok: true, waardering: { multiple_laag: 3.5, multiple_midden: 4, multiple_hoog: 4.5, waarde_laag: 1750000, waarde_midden: 2000000, waarde_hoog: 2250000 }, sanity_check: { waarschuwingen: [], factorcorrectie: 0.5, factoren_toegepast: [{ factor: 'kopertype', keuze: 'strategisch', effect: 0.5 }], factoren_niet_vastgesteld: [{ factor: 'digitale_volwassenheid', keuze: 'laag' }] }, benchmark_bronnen: [], kopertype_vergelijking: [{ kopertype: 'onbekend', eind_multiple: 4, waarde_midden: 2000000, basis: true, vastgesteld: false }, { kopertype: 'strategisch', eind_multiple: 4.5, waarde_midden: 2250000, vastgesteld: true }, { kopertype: 'financieel', eind_multiple: 4, waarde_midden: 2000000, vastgesteld: false }] }) }); });
  await p.evaluate(() => { S.screen = 'waardering'; renderApp(); bindAll(); });
  const wk = p.locator('#w-kopertype'), wd = p.locator('#w-digivol');
  if (await wk.count()) {
    ck('waarderingsscherm toont kopertype en digitale volwassenheid', await wk.locator('option').count() === 5 && await wd.locator('option').count() === 4);
    await wk.selectOption('strategisch'); await wd.selectOption('laag'); await p.waitForTimeout(1500); /* een tussentijdse verversing mag de keuze niet wissen */ await p.locator('#w-ai2-btn').click(); await p.locator('#kennisname-ok').click(); await p.locator('#w-ai2-out table').waitFor();
    ck('gekozen waarden gaan als factor_keuze mee', ontvangen && ontvangen.factor_keuze && ontvangen.factor_keuze.kopertype === 'strategisch' && ontvangen.factor_keuze.digitale_volwassenheid === 'laag', JSON.stringify(ontvangen));
    const tt = await p.locator('#w-ai2-out').innerText();
    ck('vergelijkingstabel en factorregels zichtbaar', /Strategisch[\s\S]*4,5x|Strategisch[\s\S]*4\.5x/.test(tt) && /nog geen factorwaarde vastgesteld/.test(tt) && /Geen correctie toegepast voor/.test(tt), tt.slice(0, 300));
    // Codex R-K052: hertekenen tijdens een lopende AI-aanroep mag het resultaat niet kwijtraken en geeft geen tweede start.
    vertraag = true; const voor = aantalReq;
    await p.locator('#w-ai2-btn').click(); await p.waitForTimeout(500);
    await p.evaluate(() => { S.screen = 'waardering'; renderApp(); bindAll(); }); await p.waitForTimeout(400);
    ck('na hertekenen tijdens de aanroep: knop en keuzevelden vergrendeld', await p.locator('#w-ai2-btn').isDisabled() && await p.locator('#w-kopertype').isDisabled() && await p.locator('#w-digivol').isDisabled());
    await p.locator('#w-ai2-btn').click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
    await p.locator('#w-ai2-out table').waitFor({ timeout: 15000 }).catch(() => {});
    ck('resultaat verschijnt in het actuele scherm na hertekenen', await p.locator('#w-ai2-out table').count() > 0);
    ck('geen tweede AI-aanroep gestart', aantalReq - voor === 1, aantalReq - voor);
    ck('knop en velden na afloop weer vrij', !(await p.locator('#w-ai2-btn').isDisabled()) && !(await p.locator('#w-kopertype').isDisabled()));
    vertraag = false;
    await p.locator('#w-kopertype').selectOption(''); await p.locator('#w-digivol').selectOption(''); await p.locator('#w-ai2-btn').click(); await p.waitForTimeout(600);
    ck('zonder keuze wordt geen factor_keuze meegestuurd', ontvangen && ontvangen.factor_keuze === undefined, JSON.stringify(ontvangen));
  } else ck('waarderingsscherm bereikbaar met keuzevelden', false, 'geen #w-kopertype (scherm of sectie niet gerenderd)');
  await api('POST', '/admin/delete/mna/' + V, { admin: true });
  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const c of browser.contexts()) for (const x of c.pages()) console.log('SCHERM: ' + (await x.locator('body').innerText().catch(() => '-')).replace(/\s+/g, ' ').slice(0, 400)); }
finally { await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
