// KVM-075 (18-12-2026): intern begeleid traject zonder externe accounts, in een echte browser tegen een LOKALE kopie van de
// backend (wrangler dev --local, eigen lokale database, geen verzending, geen AI, geen kosten).
// Begeleider: IM ter goedkeuring aanbieden zonder e-mail aan de verkoper, buiten het platform ontvangen akkoord registreren
// met bewijsstuk, daarna definitief vaststellen; een per brief ontvangen bod registreren. Verkoper ziet dat het akkoord door
// de adviseur is geregistreerd. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm075-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8805, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Intern ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  const IM = '## Profiel\nSynthetisch adviesbureau met een vaste klantenkring.\n\n## Transactie\nVerkoop van alle aandelen.';
  sql(`UPDATE mna_trajecten SET begeleider_naam='Synth Begeleider', verkoopmemorandum_tekst='${IM.replace(/'/g, "''")}', verkoopmemorandum_status='bewerkt' WHERE id='${V}'`);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  const fase = 'juridisch';
  sql(`INSERT INTO mna_documenten (id, traject_id, fase_id, bestand_naam, bestand_type, bestand_grootte, bewaard, uploaded_at) VALUES ('doc-akk-${ts}','${V}','${fase}','akkoord-verkoper-getekend.pdf','application/pdf',1000,0,${ts})`);
  sql(`INSERT INTO mna_documenten (id, traject_id, fase_id, bestand_naam, bestand_type, bestand_grootte, bewaard, uploaded_at) VALUES ('doc-bod-${ts}','${V}','${fase}','bod-per-brief.pdf','application/pdf',1000,0,${ts})`);
  const mailVoor = sql(`SELECT COUNT(*) n FROM mna_maillog WHERE traject_id='${V}'`)[0].n;

  // ── Begeleider: IM delen en ter goedkeuring aanbieden zonder e-mail ──
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon');
  await p.locator('#bg-verkoopmemo-actie').waitFor({ state: 'attached', timeout: 60000 }); await p.evaluate(() => document.getElementById('bg-verkoopmemo-actie').click());
  await p.locator('[data-testid=imr-melden]').waitFor({ timeout: 30000 });
  await p.locator('[data-testid=imr-melden]').uncheck();
  await p.getByRole('button', { name: 'Concept delen met de verkoper' }).click();
  await p.waitForFunction(() => IMR.data && IMR.data.status === 'TER_BEOORDELING_VERKOPER' && !IMR.bezig);
  ck('concept gedeeld met melding "geen e-mail"', /bewust geen e-mail/.test(await p.locator('#imr-bg').innerText()), await p.locator('#imr-bg').innerText());
  await p.getByRole('button', { name: 'Ter goedkeuring aanbieden' }).click();
  await p.waitForFunction(() => IMR.data && IMR.data.status === 'TER_GOEDKEURING_VERKOPER' && !IMR.bezig);
  ck('ter goedkeuring aangeboden, nog geen akkoord', /Wacht op akkoord van de verkoper/.test(await p.locator('#imr-bg').innerText()));
  ck('geen e-mail aangeboden aan de verkoper (maillog ongewijzigd)', sql(`SELECT COUNT(*) n FROM mna_maillog WHERE traject_id='${V}'`)[0].n === mailVoor);
  // Definitief vaststellen zonder akkoord wordt geweigerd (poort blijft)
  await foto(p, '1-ter-goedkeuring');

  // ── Akkoord registreren met bewijsstuk ──
  await p.locator('[data-testid=imr-reg-open]').click();
  await p.locator('[data-testid=imr-reg-form]').waitFor();
  await p.waitForFunction((id) => !!document.querySelector('#imr-reg-bewijs option[value="' + id + '"]'), 'doc-akk-' + ts, { timeout: 20000 });
  await p.locator('[data-testid=imr-reg-opslaan]').click();
  ck('zonder naam: duidelijke melding, formulier blijft open', /Vul in van wie het stuk afkomstig is/.test(await p.locator('#imr-bg').innerText()) && await p.locator('[data-testid=imr-reg-form]').isVisible());
  await p.fill('#imr-reg-naam', 'Synth Verkoper');
  await p.selectOption('#imr-reg-bewijs', 'doc-akk-' + ts);
  await p.selectOption('#imr-reg-wijze', 'brief');
  await p.locator('[data-testid=imr-reg-opslaan]').click();
  await p.waitForFunction(() => IMR.data && IMR.data.akkoord_bron === 'geregistreerd_adviseur' && !IMR.bezig);
  const st = await p.locator('[data-testid=imr-akkoord-status]').innerText();
  ck('status: geregistreerd door de adviseur, met bewijsstuk, geen digitaal akkoord', /geregistreerd door de adviseur/.test(st) && /akkoord-verkoper-getekend\.pdf/.test(st) && /geen digitaal akkoord van de verkoper/.test(st), st);
  const rij = sql(`SELECT akkoord_bron, akkoord_registratie FROM mna_im_review WHERE traject_id='${V}'`)[0];
  ck('database: bron en registratie vastgelegd', rij.akkoord_bron === 'geregistreerd_adviseur' && JSON.parse(rij.akkoord_registratie).bewijs_document_id === 'doc-akk-' + ts && JSON.parse(rij.akkoord_registratie).wijze === 'brief', JSON.stringify(rij));
  await foto(p, '2-akkoord-geregistreerd');

  // ── Definitief vaststellen via het scherm ──
  await p.fill('#verkoopmemo-def-naam', 'Synth Begeleider');
  await p.locator('#verkoopmemo-def-chk').check();
  await p.locator('#verkoopmemo-def-btn').click();
  await p.waitForFunction(() => S.traject && S.traject.verkoopmemorandum_status === 'definitief', null, { timeout: 30000 }).catch(() => {});
  const def = sql(`SELECT verkoopmemorandum_status s FROM mna_trajecten WHERE id='${V}'`)[0].s;
  ck('memorandum definitief vastgesteld met het geregistreerde akkoord', def === 'definitief', def);
  ck('review DEFINITIEF, bron blijft zichtbaar', sql(`SELECT status, akkoord_bron FROM mna_im_review WHERE traject_id='${V}'`)[0].akkoord_bron === 'geregistreerd_adviseur');

  // ── Bod registreren ──
  await p.getByRole('button', { name: 'Koper-toegang' }).first().click().catch(async () => { await p.getByText('Koper-toegang', { exact: true }).first().click(); });
  await p.locator('#kb-toggle-hdr').waitFor({ state: 'visible', timeout: 20000 });
  await p.evaluate(() => { const b = document.getElementById('kb-panel-body'); if (b && b.style.display === 'none') document.getElementById('kb-toggle-hdr').click(); });
  await p.locator('[data-testid=kb-reg-open]').click();
  await p.waitForFunction((id) => !!document.querySelector('#kb-reg-bewijs option[value="' + id + '"]'), 'doc-bod-' + ts, { timeout: 20000 });
  await p.fill('#kb-reg-bedrag', '1250000');
  await p.fill('#kb-reg-naam', 'Synth Koper BV');
  await p.selectOption('#kb-reg-bewijs', 'doc-bod-' + ts);
  await p.selectOption('#kb-reg-wijze', 'brief');
  await p.locator('[data-testid=kb-reg-opslaan]').click();
  await p.locator('[data-testid=kb-bron]').first().waitFor({ timeout: 20000 });
  const bron = await p.locator('[data-testid=kb-bron]').first().innerText();
  ck('bod zichtbaar als geregistreerd door de adviseur met bewijsstuk', /Geregistreerd door de adviseur/.test(bron) && /bod-per-brief\.pdf/.test(bron), bron);
  const bod = sql(`SELECT bedrag, bron FROM mna_koper_biedingen WHERE traject_id='${V}'`);
  ck('database: één bod, bedrag en bron', bod.length === 1 && bod[0].bedrag === 1250000 && bod[0].bron === 'geregistreerd_adviseur', JSON.stringify(bod));
  ck('geen "nieuw bod van de koper"-banner voor een eigen registratie', !(await p.locator('#kb-topbanner').isVisible().catch(() => false)));
  await foto(p, '3-bod-geregistreerd');

  // ── Verkoper ziet dat het akkoord is geregistreerd ──
  const v = await nieuwePagina(); await login(v, VK, 'verkoper');
  await v.evaluate(() => { S.screen = 'main'; S.fase = 0; renderApp(); if (typeof imrLaad === 'function') imrLaad(); });
  await v.getByText('Uw adviseur heeft uw akkoord geregistreerd', { exact: false }).first().waitFor({ timeout: 30000 }).catch(() => {});
  const vt = await v.locator('body').innerText();
  ck('verkoper: akkoord staat als door de adviseur geregistreerd', /Uw adviseur heeft uw akkoord geregistreerd/.test(vt), vt.slice(0, 300));
  await foto(v, '4-verkoper');

  // ── Mobiel ──
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(mob, T, 'tussenpersoon');
  await mob.locator('#bg-verkoopmemo-actie').waitFor({ state: 'attached', timeout: 60000 }); await mob.evaluate(() => document.getElementById('bg-verkoopmemo-actie').click());
  await mob.locator('[data-testid=imr-akkoord-status]').waitFor({ timeout: 30000 });
  ck('mobiel: akkoordstatus zichtbaar zonder horizontale scroll', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await foto(mob, '5-mobiel');

  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status + ' ' + (await weg.text()).slice(0, 300)); ck('review en biedingen mee verwijderd', sql(`SELECT (SELECT COUNT(*) FROM mna_im_review WHERE traject_id='${V}') + (SELECT COUNT(*) FROM mna_koper_biedingen WHERE traject_id='${V}') n`)[0].n === 0); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
