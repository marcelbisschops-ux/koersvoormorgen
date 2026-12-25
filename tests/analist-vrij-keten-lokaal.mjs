// W01/V104: vrijgave per document voor de medewerker, schermkant, echte browser tegen een LOKALE backend. Uitsluitend synthetisch; geen mail.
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
const eur = (s) => String(s).replace(/\s/g, ' ');
try {
  const WW = 'KetenBill1!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Factuur BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const Ad = await mk('Synth Adviseur', 'va'), An = await mk('Synth Analist', 'vn');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${Ad.id}'`)[0].kantoor_id;
  sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', fin_toegang='geen' WHERE id='${An.id}'`);
  const tr = await api('POST', '/adviseur/create', { body: { email: Ad.email, wachtwoord: WW, traject: { kantoor_naam: 'Synth Vrijgave BV', contact_naam: 'Synth', contact_email: 'og' + ts + '@lokaal.invalid', traject_type: 'Verkoop', sector: 'mkb', opdrachtgever_rol: 'verkoper' } } });
  const T = tr.json.code; ck('dossier aangemaakt', !!T, JSON.stringify(tr.json));
  for (const code of [tr.json.code, tr.json.koper_code, tr.json.tussen_code].filter(Boolean)) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });
  const up = async (naam, inhoud) => { const fd = new FormData(); fd.append('file', new Blob([inhoud], { type: 'text/plain' }), naam); const r = await fetch(L + '/mna/document/upload?code=' + T + '&fase_id=financieel', { method: 'POST', body: fd, headers: { 'x-tussen-key': tr.json.tussen_code } }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  const u1 = await up('synth-omzet.txt', 'synthetische omzet 1'), u2 = await up('synth-kosten.txt', 'synthetische kosten 2');
  // Lokaal is er geen AI-sleutel: het bestand is opgeslagen maar de analyse mislukt. Alleen methode en verwerkingsstatus worden gezet op die van een geslaagde tekstupload (een mislukte verwerking is terecht niet vrij te geven).
  sql(`UPDATE mna_documenten SET methode='text_direct', verwerking_status='PROCESSED' WHERE traject_id='${T}'`);
  const rijen = sql(`SELECT id, bestand_naam, methode, analist_vrij FROM mna_documenten WHERE traject_id='${T}' ORDER BY bestand_naam`);
  ck('twee documenten geüpload, beide standaard niet vrij', u1.j.bestand_opgeslagen !== false && u2.j.bestand_opgeslagen !== false && rijen.length === 2 && rijen.every((r) => r.analist_vrij === 0), u1.s + ' ' + JSON.stringify(u1.j) + ' ' + JSON.stringify(rijen));
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const open = async (p) => { await p.locator('.wr-nav-knop', { hasText: /^Vandaag$/ }).click(); await p.locator('.wr-nav-knop', { hasText: /^Toegewezen dossiers$/ }).click(); };
  const a = await inlog(Ad), n = await inlog(An);
  await open(a); const beheer = a.getByTestId('an-beheer'); await beheer.locator('select').first().selectOption(T);
  await beheer.locator('select[name=gebruiker]').selectOption(An.id); await beheer.getByRole('button', { name: 'Toegang geven' }).click();
  await a.getByTestId('an-toegang').waitFor(); await a.getByTestId('an-vrijgave').first().waitFor();
  ck('adviseur ziet beide documenten met knop Vrijgeven', (await a.getByTestId('an-vrijgave').count()) === 2 && (await a.getByTestId('an-vrijgave').getByRole('button', { name: 'Vrijgeven' }).count()) === 2);
  const bekijk = async () => { await open(n); const d = n.getByTestId('an-dossier'); await d.waitFor(); const dicht = d.getByRole('button', { name: 'Dossier sluiten' }); if (await dicht.count()) await dicht.click(); await d.getByRole('button', { name: 'Dossier bekijken' }).click(); await n.getByTestId('an-inzage').waitFor(); return n.getByTestId('an-inzage'); };
  let inz = await bekijk();
  ck('medewerker ziet zonder vrijgave geen documenten', (await n.getByTestId('an-document').count()) === 0 && /Nog geen documenten vrijgegeven/.test(await inz.innerText()), await inz.innerText());
  const tokA = await n.evaluate(() => G.token);
  const zelf = await api('POST', '/mna/analist/document-vrij', { headers: { 'x-gebruiker-token': tokA }, body: { traject_id: T, doc_id: rijen[0].id, vrij: true } });
  ck('medewerker kan zichzelf niets vrijgeven', zelf.status === 403 || zelf.status === 404, zelf.status + ' ' + JSON.stringify(zelf.json));
  const omzet = () => a.getByTestId('an-vrijgave').filter({ hasText: 'synth-omzet.txt' });
  await omzet().getByRole('button', { name: 'Vrijgeven' }).click(); await omzet().getByRole('button', { name: 'Intrekken' }).waitFor();
  await foto(a, 'v1-adviseur-vrijgave');
  inz = await bekijk();
  ck('medewerker ziet alleen het vrijgegeven document', (await n.getByTestId('an-document').count()) === 1 && /synth-omzet\.txt/.test(await inz.innerText()) && !/synth-kosten/.test(await inz.innerText()), await inz.innerText());
  const [dl] = await Promise.all([n.waitForEvent('download'), n.getByTestId('an-document').getByRole('button', { name: 'Downloaden' }).click()]);
  ck('download levert de inhoud van dat document', fs.readFileSync(await dl.path(), 'utf8') === 'synthetische omzet 1');
  await foto(n, 'v2-medewerker');
  await omzet().getByRole('button', { name: 'Intrekken' }).click(); await omzet().getByRole('button', { name: 'Vrijgeven' }).waitFor();
  await n.getByTestId('an-document').getByRole('button', { name: 'Downloaden' }).click();
  await n.getByText('Downloaden is niet gelukt').waitFor({ timeout: 15000 }).catch(() => {});
  ck('na intrekken: de al openstaande knop downloadt niet meer en meldt dat', /Downloaden is niet gelukt/.test(await n.locator('body').innerText()));
  inz = await bekijk();
  ck('na intrekken: document niet meer in de lijst', (await n.getByTestId('an-document').count()) === 0);
  const m = await inlog(An, { viewport: { width: 390, height: 844 } }); await open(m); await m.getByTestId('an-dossier').waitFor();
  ck('mobiel 390 px: geen horizontaal scrollen', await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  ck('geen externe verzoeken', extern.length === 0, extern.join(' '));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { ck('keten afgebroken', false, e.message); }
finally { await browser.close(); server.kill(); }
console.log(`Vrijgave-keten: ${goed} geslaagd, ${mis} mislukt`); process.exit(mis ? 1 : 0);
