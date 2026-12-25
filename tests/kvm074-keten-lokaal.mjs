// KVM-074 (18-12-2026): documenten bij een relatie in de cockpit, in een echte browser tegen een LOKALE backend (geen
// verzending, geen AI, geen kosten). Kantooreigenaar voegt een document toe bij een relatie zonder traject, koppelt het aan een
// traject (geen kopie), ziet het in het trajectscherm, downloadt, koppelt los en verwijdert. Een collega ziet het document maar
// kan het niet aan andermans traject koppelen. Desktop en mobiel. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm074-keten-lokaal.mjs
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
  ck('relatiescherm toont het blok Documenten zonder traject', await e.getByText('Nog geen documenten bij deze relatie.').isVisible());
  await form.locator('select[name=soort]').selectOption('opdrachtbevestiging');
  await form.locator('input[type=file]').setInputFiles({ name: 'opdrachtbevestiging-synth.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 synthetische opdrachtbevestiging ' + ts) });
  await form.getByRole('button', { name: 'Document toevoegen' }).click();
  await e.getByTestId('relatiedoc').first().waitFor();
  const rij = e.getByTestId('relatiedoc').first();
  ck('document staat bij de relatie met soort en invoerder', /opdrachtbevestiging-synth\.pdf[\s\S]*Opdrachtbevestiging[\s\S]*Synth Eigenaar Doc/.test(await rij.innerText()), await rij.innerText());
  // KVM-047: de grootte staat bij het relatiedocument, in de gedeelde notatie (nooit 0 KB of 0,0 MB)
  const grt = (await rij.getByTestId('relatiedoc-grootte').innerText()).trim();
  ck('relatiedocument toont de bestandsgrootte via de centrale notatie', /^\d+ bytes?$|^[\d.,]+ (KB|MB)$/.test(grt) && !/^0 KB|0,0 MB/.test(grt), grt);
  await foto(e, '1-relatie-document');
  const dl = e.waitForEvent('download'); await rij.getByRole('button', { name: 'Downloaden' }).click(); const d = await dl;
  ck('download levert het bestand met de oorspronkelijke naam', d.suggestedFilename() === 'opdrachtbevestiging-synth.pdf', d.suggestedFilename());
  const opties = await rij.getByTestId('relatiedoc-koppel').locator('option').allInnerTexts();
  ck('koppelkeuze toont het eigen traject', opties.some((x) => x.includes('Synth Doeltraject ' + ts)), opties.join(' | '));
  await rij.getByTestId('relatiedoc-koppel').selectOption({ label: 'Traject: Synth Doeltraject ' + ts + ' BV' });
  await e.getByTestId('relatiedoc-koppeling').first().waitFor();
  ck('document gekoppeld aan het traject', /Synth Doeltraject/.test(await e.getByTestId('relatiedoc-koppeling').first().innerText()));
  ck('koppelen maakt geen kopie (één document, één bestand)', sql(`SELECT COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].n === 1);
  await foto(e, '2-gekoppeld');

  // ── Trajectscherm toont het gekoppelde document ──
  await e.evaluate((id) => openTraject(id), tr.code);
  await e.getByTestId('traject-relatiedoc').first().waitFor({ timeout: 30000 }).catch(async (x) => { await foto(e, '3x-traject'); throw x; });
  ck('trajectscherm toont het gekoppelde relatiedocument', /opdrachtbevestiging-synth\.pdf[\s\S]*Synth Relatie Doc/.test(await e.getByTestId('traject-relatiedocumenten').innerText()));
  await foto(e, '3-trajectscherm');

  // ── Collega (zelfde kantoor, geen eigenaar) ──
  const c = await inlog(C); const tokC = await c.evaluate(() => G.token);
  await naarRelaties(c); await c.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().click(); await c.getByTestId('relatiedoc').first().waitFor();
  ck('collega ziet het document bij de relatie', true);
  const docId = sql(`SELECT id FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].id;
  ck('collega kan niet aan het traject van de eigenaar koppelen', (await api('POST', '/gebruikers/crm/documenten/' + docId + '/koppelen', { headers: { 'x-gebruiker-token': tokC }, body: { traject_id: tr.code } })).status === 403);
  ck('collega kan het document van een ander niet verwijderen', (await api('POST', '/gebruikers/crm/documenten/' + docId + '/verwijderen', { headers: { 'x-gebruiker-token': tokC }, body: {} })).status === 403);
  ck('zonder inlog geen download', (await fetch(L + '/gebruikers/crm/documenten/' + docId + '/bestand')).status === 401);

  // ── Mobiel ──
  const m = await inlog(E, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await naarRelaties(m);
  await m.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().click(); await m.getByTestId('relatiedoc').first().waitFor();
  ck('mobiel: documentenblok zichtbaar zonder horizontale scroll', await m.evaluate(() => document.documentElement.scrollWidth <= 391), await m.evaluate(() => document.documentElement.scrollWidth));
  await foto(m, '4-mobiel');

  // ── Loskoppelen en verwijderen door de eigenaar ──
  const e2 = await inlog(E); await naarRelaties(e2); await e2.locator('button.wr-link', { hasText: 'Synth Relatie Doc ' + ts + ' BV' }).first().click(); await e2.getByTestId('relatiedoc').first().waitFor();
  await e2.getByTestId('relatiedoc').first().getByRole('button', { name: 'Los van traject' }).click();
  await e2.waitForFunction(() => !document.querySelector('[data-testid=relatiedoc-koppeling]'));
  ck('loskoppelen: document blijft bij de relatie, koppeling weg', sql(`SELECT traject_id FROM crm_documenten WHERE id='${docId}'`)[0].traject_id === null);
  await e2.getByTestId('relatiedoc').first().getByRole('button', { name: 'Verwijderen' }).click();
  await e2.getByText('Nog geen documenten bij deze relatie.').waitFor();
  ck('verwijderen door de eigenaar: document weg', sql(`SELECT COUNT(*) n FROM crm_documenten WHERE organisatie_id='${org.id}'`)[0].n === 0);
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('KVM-074 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
