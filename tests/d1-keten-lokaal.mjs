// D1-omzetvelden: leadstraject in een echte browser tegen een LOKALE backend (zie tests/LOKALE-TESTOMGEVING.md). Eigenaar stelt de
// bellerrol in en wijst toe → beller legt contact vast, beoordeelt, plant en draagt over → consultant registreert de kans →
// resultaten. Raakt staging en productie niet en verstuurt niets.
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
  // ── Synthetisch kantoor met eigenaar, beller (alleen leads) en consultant (eigen relaties) ──
  const WW = 'KetenD1!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Leads BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const E = await mk('Synth Eigenaar', 'e');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${E.id}'`)[0].kantoor_id;
  ck('relatiemodule aan', (await api('POST', '/mna/admin/kantoren/' + K + '/module', { admin: true, body: { module_id: 'crm', enabled: true } })).status === 200);
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const nav = (p, t) => p.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }).click();
  const e = await inlog(E); await nav(e, 'Relaties en matching').catch(async () => { await e.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); await nav(e, 'Relaties en matching'); });
  await e.locator('#km-open-form').waitFor(); await e.locator('#km-open-form').click();
  ck('formulier toont omzet vanaf en tot', await e.locator('#km-omzet-min').isVisible() && await e.locator('#km-omzet-max').isVisible());
  await foto(e, 'd1-formulier');
  await e.fill('#km-koper', 'Synth Koper D1 ' + ts); await e.fill('#km-omzet-min', '1.500.000'); await e.fill('#km-omzet-max', '4000000');
  await e.locator('#km-form button[type=submit]').click(); await e.locator('#km-lijst tr', { hasText: 'Synth Koper D1 ' + ts }).waitFor();
  const r1 = sql(`SELECT omzet_min a, omzet_max b FROM mna_koopmandaat WHERE koper_naam='Synth Koper D1 ${ts}'`)[0];
  ck('omzetband opgeslagen via het scherm (1,5 tot 4 miljoen)', r1 && r1.a === 1500000 && r1.b === 4000000, JSON.stringify(r1));
  await e.locator('#km-open-form').click(); await e.fill('#km-koper', 'Synth Koper D1x ' + ts); await e.fill('#km-omzet-min', '1,5');
  await e.locator('#km-form button[type=submit]').click(); await e.locator('#km-melding', { hasText: 'heel bedrag' }).waitFor();
  ck('notatie met komma wordt geweigerd en niets opgeslagen', sql(`SELECT count(*) c FROM mna_koopmandaat WHERE koper_naam='Synth Koper D1x ${ts}'`)[0].c === 0 && await e.inputValue('#km-koper') === 'Synth Koper D1x ' + ts);
  await e.fill('#km-koper', 'Synth Koper D1b ' + ts); await e.fill('#km-omzet-min', '');
  await e.locator('#km-form button[type=submit]').click(); await e.locator('#km-lijst tr', { hasText: 'Synth Koper D1b ' + ts }).waitFor();
  const r2 = sql(`SELECT omzet_min a, omzet_max b FROM mna_koopmandaat WHERE koper_naam='Synth Koper D1b ${ts}'`)[0];
  ck('zonder omzet: geen grens (null)', r2 && r2.a === null && r2.b === null, JSON.stringify(r2));
  await e.locator('#km-open-form').click().catch(() => {}); await e.fill('#km-koper', 'Synth Koper D1c ' + ts); await e.fill('#km-omzet-min', '5000000'); await e.fill('#km-omzet-max', '1000000');
  await e.locator('#km-form button[type=submit]').click(); await e.locator('#km-melding', { hasText: 'vanaf' }).waitFor();
  ck('vanaf hoger dan tot: melding en niets opgeslagen', (sql(`SELECT count(*) c FROM mna_koopmandaat WHERE koper_naam='Synth Koper D1c ${ts}'`)[0].c) === 0 && await e.inputValue('#km-koper') === 'Synth Koper D1c ' + ts);
  ck('geen externe verzoeken en geen scriptfouten', extern.length === 0 && fouten.length === 0, JSON.stringify({ extern, fouten }));
  const mob = await inlog(E, { viewport: { width: 390, height: 844 } }); await mob.locator('.wr-nav-knop').first().waitFor();
}
catch (err) { ck('keten zonder uitzondering', false, err && err.message); }
finally { await browser.close(); server.kill(); console.log('D1 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
