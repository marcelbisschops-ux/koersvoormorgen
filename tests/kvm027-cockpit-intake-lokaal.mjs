// KVM-027 cockpitvariant (18-12-2026): een ZIP bij een relatie zonder traject, in een echte browser tegen een LOKALE backend.
// Voorstel eerst (niets bewaard), dubbelen en niet-toegestane bestanden gemarkeerd, na bevestiging bewaard met de gekozen soort, tweede keer alles al aanwezig.
// Geen AI, geen kosten, geen verzending. Draaien: bash scripts/lokaal.sh keten tests/kvm027-cockpit-intake-lokaal.mjs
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
  const WW = 'Keten074!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Documenten BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const E = await mk('Synth Eigenaar Doc', 'e'), C = await mk('Synth Collega Doc', 'c');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${E.id}'`)[0].kantoor_id;
  sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', crm_toegang='team' WHERE id='${C.id}'`);
  ck('relatiemodule aan', (await api('POST', '/mna/admin/kantoren/' + K + '/module', { admin: true, body: { module_id: 'crm', enabled: true } })).status === 200);
  const tr = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Doeltraject ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  sql(`UPDATE mna_trajecten SET gebruiker_id='${E.id}' WHERE id='${tr.code}'`);
  ck('synthetisch traject van de eigenaar', !!tr.code, JSON.stringify(tr));
  await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: tr.tussen_code } });
  await api('POST', '/mna/vok/teken', { body: { code: tr.tussen_code, naam: 'Synth Eigenaar Doc', versie: '1.8', email: 'e@lokaal.invalid' } });
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const naarRelaties = async (p) => { if (!(await p.locator('.wr-nav-knop', { hasText: /^Relaties en matching$/ }).count())) await p.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); const kn = p.locator('.wr-nav-knop', { hasText: /^Relaties en matching$/ }); if (!(await kn.isVisible())) await p.locator('summary.wr-groep-kop', { hasText: 'Commercie' }).click(); await kn.click(); await p.getByText(/^Relaties \(\d+\)$/).first().click(); };

  const e = await inlog(E);
  const tokE = await e.evaluate(() => G.token);
  const org = (await api('POST', '/gebruikers/crm/organisaties/resolve', { headers: { 'x-gebruiker-token': tokE }, body: { naam: 'Synth Relatie Doc ' + ts + ' BV' } })).json.organisatie;
  ck('relatie zonder traject aangemaakt', !!(org && org.id));
  await naarRelaties(e); await e.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().waitFor({ timeout: 45000 }).catch(async () => { await foto(e, '0-relaties'); }); await e.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().click();
  const form = e.getByTestId('relatiedoc-form'); await form.waitFor();
  const zipPad = path.join(process.env.HOME, 'Desktop/KVM-dossierintake-testpakketten/Pakket A eenvoudig (ZIP).zip');
  await e.getByTestId('relatiedoc-bulk').click(); await e.locator('#wr-bulk-overlay').waitFor();
  const voorDb = sql(`SELECT COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].n;
  await e.getByTestId('bulk-bestanden').setInputFiles(zipPad);
  await e.getByTestId('bulk-rij').first().waitFor({ timeout: 60000 });
  const rijen = await e.getByTestId('bulk-rij').count();
  ck('ZIP uitgepakt in de browser: voorstel met alle bestanden', rijen >= 10, rijen);
  const tekst = await e.locator('#wr-bulk-overlay').innerText();
  ck('voorstel: dubbel in selectie of niet-toegestaan type zichtbaar gemarkeerd', /Dubbel in deze selectie|niet toegestaan/i.test(tekst), tekst.slice(0, 200));
  ck('voorstel bewaart nog niets', sql(`SELECT COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].n === voorDb);
  ck('geen AI en geen kosten genoemd als verwerking', /niet door AI uitgelezen/.test(tekst));
  await foto(e, '1-voorstel');
  const aan = await e.evaluate(() => WR_BULK.items.filter((x) => x.aan).length);
  await e.getByTestId('bulk-verwerk').click();
  await e.waitForFunction(() => /document\(en\) toegevoegd/.test((document.querySelector('[data-testid=bulk-melding]') || {}).textContent || ''), null, { timeout: 120000 });
  const nu = sql(`SELECT COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].n;
  ck('geselecteerde bestanden bewaard (aantal gelijk aan selectie)', nu - voorDb === aan && aan > 0, (nu - voorDb) + ' van ' + aan);
  const soorten = sql(`SELECT soort, COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}' GROUP BY soort`);
  ck('soort alleen bij duidelijke aanwijzing, anders overig', soorten.every((x) => ['opdrachtbevestiging', 'informatiememorandum', 'jaarrekening', 'correspondentie', 'overig'].includes(x.soort)) && soorten.some((x) => x.soort === 'jaarrekening'), JSON.stringify(soorten));
  await foto(e, '2-verwerkt');
  await e.getByTestId('bulk-sluit').click();
  await e.getByTestId('relatiedoc-bulk').click(); await e.getByTestId('bulk-bestanden').setInputFiles(zipPad); await e.getByTestId('bulk-rij').first().waitFor({ timeout: 60000 });
  const alAanwezig = await e.getByTestId('bulk-status').filter({ hasText: 'Staat al bij deze relatie' }).count();
  const nogAan = await e.evaluate(() => WR_BULK.items.filter((x) => x.aan).length);
  ck('tweede keer: eerder bewaarde bestanden herkend als al aanwezig, niets te doen', alAanwezig >= aan && nogAan === 0, alAanwezig + '/' + nogAan);
  await e.getByTestId('bulk-sluit').click();
  const m = await inlog(E, { viewport: { width: 390, height: 844 } });
  await naarRelaties(m); await m.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().click(); await m.getByTestId('relatiedoc-bulk').click(); await m.locator('#wr-bulk-overlay').waitFor();
  ck('mobiel: dialoog past zonder horizontale scroll', await m.evaluate(() => document.getElementById('wr-bulk-overlay').firstElementChild.scrollWidth <= window.innerWidth + 2));
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('KVM-074 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
