// P1-BILL-2 (FAC-9): factuur versturen vanuit KVM, schermkant, in een echte browser tegen een LOKALE backend (hergebruikt de P1-BILL-1-opzet) (zie tests/LOKALE-TESTOMGEVING.md). Consultant maakt een
// concept vanuit de honoraria en dient in (werkwijze A) → eigenaar vult instellingen in, keurt goed, maakt een creditnota en
// registreert de betaling → consultant ziet het terug bij de honoraria. Raakt staging en productie niet en verstuurt niets.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8805, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sha = (t) => createHash('sha256').update(t).digest('hex'), ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const exportBodies = [];
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort(); // lettertypen van de documentopmaak, geen gegevens
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(); if (q.method() === 'POST' && u.pathname.endsWith('/opdrachtfactuur/export')) { try { exportBodies.push(JSON.parse(q.postData() || '{}')); } catch {} }
    const h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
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
  const E = await mk('Synth Eigenaar', 'fe'), C = await mk('Synth Consultant', 'fc');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${E.id}'`)[0].kantoor_id;
  sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', fin_toegang='geen' WHERE id='${C.id}'`);
  const tr = await api('POST', '/adviseur/create', { body: { email: C.email, wachtwoord: WW, traject: { kantoor_naam: 'Synth Opdrachtgever BV', contact_naam: 'Synth', contact_email: 'og' + ts + '@lokaal.invalid', traject_type: 'Verkoop', sector: 'mkb', opdrachtgever_rol: 'verkoper' } } });
  const T = tr.json.code; ck('traject aangemaakt door de consultant', !!T, JSON.stringify(tr.json));
  for (const code of [tr.json.code, tr.json.koper_code, tr.json.tussen_code].filter(Boolean)) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } }); // synthetisch dossier, zoals tests/lib.mjs
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const nav = async (p, t) => { if (!(await p.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }).count())) await p.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); await p.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }).click(); };
  const c = await inlog(C), tokC = await c.evaluate(() => G.token);
  const hon = (pad, b) => api('POST', '/mna/honorarium/' + pad, { headers: { 'x-gebruiker-token': tokC }, body: { traject_id: T, ...b } });
  const h1 = await hon('onderdeel', { soort: 'aanvang', bedrag: 5000, idem: 'a' + ts }), h2 = await hon('gebeurtenis', { soort: 'ondertekening', datum: new Date().toLocaleDateString('sv-SE'), idem: 'g' + ts });
  ck('honorariumafspraak 5.000 en ondertekening vastgelegd', h1.status === 200 && h2.status === 200, h1.status + ' ' + JSON.stringify(h1.json) + ' ' + h2.status + ' ' + JSON.stringify(h2.json));

  // ── Consultant: Factuur maken vanuit de honoraria ──
  await c.evaluate((id) => wrNaarOverleg(id), T); await c.locator('button', { hasText: 'Honoraria tonen' }).first().click();
  await c.getByTestId('hon-factuur').click(); const ed = c.locator('#fc-editor'); await ed.waitFor();
  ck('voorstel: aanvangsvergoeding 5.000 en opdrachtgever overgenomen', (await ed.locator('[name=bedrag_0]').inputValue()) === '5000' && (await ed.locator('[name=d_tenaamstelling]').inputValue()) === 'Synth Opdrachtgever BV');
  await ed.locator('[name=bedrag_0]').fill('5000.01'); await c.getByTestId('fc-bewaar').click(); await c.waitForTimeout(500);
  ck('meer dan te factureren: het veld weigert, er wordt niets opgeslagen', await ed.locator('[name=bedrag_0]').evaluate((x) => !x.checkValidity()) && (await c.locator('#fc-editor').count()) === 1 && (await c.getByTestId('fc-totaal').count()) === 0);
  await ed.locator('[name=bedrag_0]').fill('5000');
  for (const [k, v] of [['adres', 'Teststraat 1'], ['postcode', '1234 AB'], ['plaats', 'Teststad']]) await ed.locator('[name=d_' + k + ']').fill(v);
  await foto(c, '1-concept-maken'); await c.getByTestId('fc-bewaar').click(); await c.getByTestId('fc-totaal').waitFor();
  ck('concept: 5.000,00 + 1.050,00 btw = 6.050,00', eur(await c.getByTestId('fc-totaal').innerText()) === '€ 6.050,00', await c.getByTestId('fc-totaal').innerText());
  ck('consultant kan niet zelf definitief maken (werkwijze A)', (await c.locator('button', { hasText: 'Definitief maken' }).count()) === 0);
  await c.locator('button', { hasText: 'Indienen ter controle' }).click(); await c.locator('.wr-label', { hasText: 'Ter controle' }).first().waitFor();
  ck('ingediend; wijzigen niet meer mogelijk', (await c.locator('button', { hasText: 'Wijzigen' }).count()) === 0);

  // ── Eigenaar: instellingen, controleren en definitief maken ──
  const e = await inlog(E); await nav(e, 'Facturen'); await e.locator('.kd-tab', { hasText: 'Instellingen' }).click(); const fi = e.locator('#fc-inst');
  for (const [k, v] of [['tenaamstelling', 'Synth Kantoor BV'], ['adres', 'Kantoorlaan 2'], ['postcode', '4321 BA'], ['plaats', 'Teststad'], ['kvk', '12345678'], ['btw_nummer', 'NL123456789B01'], ['iban', 'NL91ABNA0417164301'], ['prefix', 'SK'], ['start_nummer', '101']]) await fi.locator('[name=' + k + ']').fill(v);
  await fi.locator('[name=actief]').check(); await fi.locator('button[type=submit]').click(); await e.locator('.wr-rood-bg').waitFor();
  ck('fout IBAN geweigerd; ingevulde gegevens blijven staan', /IBAN klopt niet/.test(await e.locator('.wr-rood-bg').innerText()) && (await fi.locator('[name=kvk]').inputValue()) === '12345678' && await fi.locator('[name=actief]').isChecked());
  await fi.locator('[name=iban]').fill('NL91 ABNA 0417 1643 00'); await fi.locator('button[type=submit]').click(); await e.locator('.wr-groen-bg').waitFor(); await foto(e, '2-instellingen');
  await e.locator('.kd-tab', { hasText: 'Facturen' }).click(); await e.locator('[data-testid=fc-lijst] .wr-link').first().click(); await e.getByTestId('fc-totaal').waitFor();
  await e.locator('button', { hasText: 'Definitief maken' }).click(); await e.getByTestId('fc-definitief').click();
  ck('zonder controle-vinkje niet definitief', (await e.locator('h1', { hasText: 'Concept' }).count()) === 1);
  await e.locator('.fc-actie input[type=checkbox]').check(); await e.getByTestId('fc-definitief').click(); await e.locator('h1', { hasText: 'Factuur SK' }).waitFor();
  const jaar = new Date().getFullYear(); ck('definitief met nummer SK' + jaar + '-0101', (await e.locator('h1').first().innerText()).includes('SK' + jaar + '-0101'));
  ck('definitief: openstaand 6.050,00, niet meer te wijzigen', eur(await e.getByTestId('fc-open').innerText()) === '€ 6.050,00' && (await e.locator('button', { hasText: 'Wijzigen' }).count()) === 0); await foto(e, '3-definitief');
  // ── FAC-10: Boekhouding-tab: voorbeeld, grootboekcodes, echte csv-download uit de lokale backend, dubbele-export-melding ──
  const cx = await inlog(C); await nav(cx, 'Facturen');
  ck('consultant ziet de tab Boekhouding niet', (await cx.locator('.kd-tab', { hasText: 'Boekhouding' }).count()) === 0);
  await e.locator('button', { hasText: '← Facturen' }).click(); await e.locator('.kd-tab', { hasText: 'Boekhouding' }).click(); await foto(e, '6-boekhouding');
  await e.locator('#fc-ex [name=van]').fill(jaar + '-01-01'); await e.locator('#fc-ex [name=gb_omzet]').fill('8100');
  await e.getByTestId('fc-ex-voorbeeld').click(); await e.getByTestId('fc-ex-vb').waitFor();
  const vbT = eur(await e.getByTestId('fc-ex-vb').innerText());
  ck('voorbeeld: 1 factuur + 0 creditnota in de periode = 1 document, totaal € 6.050,00', /1 documenten/.test(vbT) && /€ 6\.050,00/.test(vbT) && /grondslag € 5\.000,00/.test(vbT) && /btw € 1\.050,00/.test(vbT), vbT);
  ck('eerste keer: geen waarschuwing voor dubbele export', (await e.getByTestId('fc-ex-dubbel').count()) === 0);
  const dl1P = e.waitForEvent('download', { timeout: 20000 }); await e.getByTestId('fc-ex-download').click(); const dl1 = await dl1P;
  const pad1 = path.join(UIT || '/tmp', 'fac10-export.csv'); await dl1.saveAs(pad1); const csv = fs.readFileSync(pad1, 'utf8').replace(/^\uFEFF/, '');
  ck('download: bestandsnaam export-facturen-…csv', /^export-facturen-\d{4}-01-01-tot-\d{4}-\d{2}-\d{2}\.csv$/.test(dl1.suggestedFilename()), dl1.suggestedFilename());
  const regs = csv.trim().split(/\r?\n/);
  ck('csv: kopregel + 1 regel; omzetrekening 8100; btw-code BTW21; bedragen 5000.00 / 1050.00 / 6050.00', regs.length === 2 && /,8100,BTW21,21,5000\.00,1050\.00,6050\.00,1300,1500,EUR/.test(regs[1]), regs.length + ' ' + (regs[1] || '').slice(0, 300));
  try { fs.unlinkSync(pad1); } catch (x) { /* leeg */ }
  await e.getByTestId('fc-ex-melding').waitFor(); ck('melding na downloaden', /Export gedownload/.test(await e.getByTestId('fc-ex-melding').innerText()));
  await e.getByTestId('fc-ex-voorbeeld').click(); await e.getByTestId('fc-ex-dubbel').waitFor();
  ck('tweede keer: melding dat 1 van de 1 al is geëxporteerd', /1 van de 1 zijn al eerder geëxporteerd/.test(await e.getByTestId('fc-ex-dubbel').innerText()));
  await e.getByTestId('fc-ex-download').click(); await e.waitForTimeout(500);
  ck('zonder bevestiging gaat er geen tweede bestand uit (vinkje is verplicht)', (await e.getByTestId('fc-ex-melding').count()) === 0);
  await e.getByTestId('fc-ex-dubbel-ok').check(); const dl2P = e.waitForEvent('download', { timeout: 20000 }); await e.getByTestId('fc-ex-download').click(); await dl2P;
  ck('na bevestiging wel opnieuw te downloaden', true);
  ck('de export-aanroep bevat het in het voorbeeld gecontroleerde aantal', exportBodies.length > 0 && exportBodies.every((b) => Number.isInteger(b.verwacht_aantal) && b.verwacht_aantal > 0), JSON.stringify(exportBodies.slice(0, 1)));
  await e.locator('#fc-ex [name=soort]').selectOption('betalingen'); await e.getByTestId('fc-ex-voorbeeld').click(); await e.getByTestId('fc-ex-vb').waitFor();
  ck('betalingen: 0 betalingen, download niet mogelijk', /0 betalingen/.test(await e.getByTestId('fc-ex-vb').innerText()) && await e.getByTestId('fc-ex-download').isDisabled());
  ck('geen horizontale scroll op desktop', await e.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  const mob = await inlog(E, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await mob.evaluate(() => wrToon('facturen')); await mob.locator('.kd-tab', { hasText: 'Boekhouding' }).click(); await mob.locator('#fc-ex').waitFor();
  ck('mobiel: geen horizontale scroll', await mob.evaluate(() => document.documentElement.scrollWidth <= 391)); await foto(mob, '7-boekhouding-mobiel');
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('FAC-10 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
