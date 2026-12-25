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
  const h1 = await hon('onderdeel', { soort: 'aanvang', bedrag: 5000, idem: 'a' + ts }), h2 = await hon('gebeurtenis', { soort: 'ondertekening', datum: new Date().toISOString().slice(0, 10) /* de server rekent in UTC */, idem: 'g' + ts });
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
  // ── FAC-9: versturen. Lokaal is er geen pdf-dienst en geen mailkanaal; de backend-kant is offline bewezen (tests/bill1-opdrachtfactuur.mjs).
  // Hier: het scherm (knop alleen bij recht, uitdrukkelijke bevestiging, juiste aanroep, verzendlijst, tweede keer vraagt om aparte bevestiging).
  // Met de echte backend staat de staging-instelling 'geen verzending' aan: de knop heet dan 'Versturen (testmodus)'; zonder die instelling en zonder mailsleutel ontbreekt hij.
  { const kn = e.getByTestId('fc-versturen'); ck('geen echte verzendknop: ontbreekt of is de testmodus-variant', (await kn.count()) === 0 || /testmodus/i.test(await kn.first().innerText())); }
  let laatste = null, verzonden = [], posts = [];
  await e.route('**/mna/opdrachtfactuur/ofk-**', async (r) => {
    const q = r.request(), u = new URL(q.url());
    if (q.method() === 'GET' && !/\/pdf$/.test(u.pathname)) {
      const a = await fetch(L + u.pathname + u.search, { headers: { ...q.headers(), origin: 'http://localhost:8799' } }); const j = await a.json();
      if (j.factuur) { j.factuur.mag = { ...j.factuur.mag, versturen: true }; j.factuur.verzendingen = verzonden.slice(); laatste = j.factuur; }
      return r.fulfill({ status: a.status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': FE }, body: JSON.stringify(j) });
    }
    if (q.method() === 'POST' && /\/verstuur$/.test(u.pathname)) {
      const b = q.postDataJSON(); posts.push(b);
      verzonden.push({ id: 'ofv-synth-' + posts.length, ontvanger: b.email, status: 'verzonden', door: 'Synth Eigenaar', op: Date.now() });
      return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': FE }, body: JSON.stringify({ ok: true, verstuurd: true, factuur: { ...laatste, verzendingen: verzonden.slice() } }) });
    }
    return r.fallback();
  });
  await e.locator('button', { hasText: '← Facturen' }).click(); await e.locator('[data-testid=fc-lijst] .wr-link').first().click(); await e.getByTestId('fc-totaal').waitFor();
  ck('met recht: knop Versturen zichtbaar bij een definitieve factuur', (await e.getByTestId('fc-versturen').count()) === 1);
  await e.getByTestId('fc-versturen').click(); const vf = e.locator('.fc-actie');
  await vf.locator('[name=email]').fill('opdrachtgever@voorbeeld.invalid');
  await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(400);
  ck('zonder uitdrukkelijke bevestiging (vinkje) gaat er niets weg', posts.length === 0 && (await vf.count()) === 1);
  await e.getByTestId('fc-bevestig').check(); await foto(e, '6-versturen-bevestigen'); await e.getByTestId('fc-verstuur').click();
  await e.getByTestId('fc-verzendingen').waitFor();
  ck('verzending: één aanroep met het adres en bevestigd=true, zonder opnieuw', posts.length === 1 && posts[0].email === 'opdrachtgever@voorbeeld.invalid' && posts[0].bevestigd === true && posts[0].opnieuw === false, JSON.stringify(posts));
  ck('lijst Verstuurd toont ontvanger en verzender', /Verstuurd · naar opdrachtgever@voorbeeld\.invalid · door Synth Eigenaar/.test(await e.getByTestId('fc-verzendingen').innerText()), await e.getByTestId('fc-verzendingen').innerText());
  ck('melding na verzenden', /Verstuurd\./.test(await e.locator('.wr-groen-bg').first().innerText().catch(() => '')));
  await e.getByTestId('fc-versturen').click();
  ck('tweede keer: adres van de vorige verzending is ingevuld', (await e.locator('.fc-actie [name=email]').inputValue()) === 'opdrachtgever@voorbeeld.invalid');
  ck('tweede keer: waarschuwing dat de factuur al is verstuurd en aparte bevestiging', /al verstuurd naar opdrachtgever@voorbeeld\.invalid/.test(await e.locator('.fc-actie').innerText()) && (await e.locator('.fc-actie input[name=opnieuw]').count()) === 1);
  await e.getByTestId('fc-bevestig').check(); await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(400);
  ck('tweede keer zonder "nogmaals"-vinkje gaat er niets weg', posts.length === 1);
  await e.locator('.fc-actie input[name=opnieuw]').check(); await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(600);
  ck('bewust nogmaals: opnieuw=true meegestuurd', posts.length === 2 && posts[1].opnieuw === true, 'posts=' + posts.length + ' ' + JSON.stringify(posts[1]) + ' vorm=' + (await e.locator('.fc-actie').count()) + ' meld=' + (await e.locator('.wr-rood-bg, .wr-groen-bg').allInnerTexts()).join('|'));
  ck('geen horizontale scroll op desktop', await e.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await e.unroute('**/mna/opdrachtfactuur/ofk-**');

  // ── FAC-9: onzekere uitkomst. De backend antwoordt 502 ONBEKEND; het scherm moet dat zichtbaar maken en een aparte bevestiging vragen. ──
  verzonden = []; posts = [];
  await e.route('**/mna/opdrachtfactuur/ofk-**', async (r) => {
    const q = r.request(), u = new URL(q.url()), kop = { 'content-type': 'application/json', 'access-control-allow-origin': FE };
    if (q.method() === 'GET' && !/\/pdf$/.test(u.pathname)) {
      const a = await fetch(L + u.pathname + u.search, { headers: { ...q.headers(), origin: 'http://localhost:8799' } }); const j = await a.json();
      if (j.factuur) { j.factuur.mag = { ...j.factuur.mag, versturen: true }; if (verzonden) j.factuur.verzendingen = verzonden.slice(); laatste = j.factuur; }
      return r.fulfill({ status: a.status, headers: kop, body: JSON.stringify(j) });
    }
    if (q.method() === 'POST' && /\/verstuur$/.test(u.pathname)) {
      const b = q.postDataJSON(); posts.push(b);
      if (posts.length === 1) { verzonden.push({ id: 'ofv-onz', ontvanger: b.email, status: 'onbekend', door: 'Synth Eigenaar', op: Date.now() }); return r.fulfill({ status: 502, headers: kop, body: JSON.stringify({ error: 'Het is niet zeker of de factuur is aangekomen: de uitkomst van de mailprovider ontbreekt. Controleer eerst bij de ontvanger voordat je hem opnieuw verstuurt.', code: 'ONBEKEND' }) }); }
      verzonden.push({ id: 'ofv-onz2', ontvanger: b.email, status: 'verzonden', door: 'Synth Eigenaar', op: Date.now() });
      return r.fulfill({ status: 200, headers: kop, body: JSON.stringify({ ok: true, verstuurd: true, factuur: { ...laatste, verzendingen: verzonden.slice() } }) });
    }
    return r.fallback();
  });
  const heropen = async () => { await e.locator('button', { hasText: '← Facturen' }).click(); await e.locator('[data-testid=fc-lijst] .wr-link').first().click(); await e.getByTestId('fc-totaal').waitFor(); };
  await heropen(); await e.getByTestId('fc-versturen').click();
  await e.locator('.fc-actie [name=email]').fill('onzeker@voorbeeld.invalid'); await e.getByTestId('fc-bevestig').check(); await e.getByTestId('fc-verstuur').click();
  await e.locator('.wr-rood-bg').first().waitFor();
  ck('onzeker: melding na de aanroep zegt dat het niet zeker is', /niet zeker of de factuur is aangekomen/.test((await e.locator('.wr-rood-bg').allInnerTexts()).join(' ')));
  await e.getByTestId('fc-opnieuw-onbekend').waitFor({ timeout: 5000 }).catch(() => {});
  ck('onzeker: zonder het scherm te verlaten staat er een aparte bevestiging', (await e.getByTestId('fc-opnieuw-onbekend').count()) === 1, 'vorm=' + (await e.locator('.fc-actie').count()));
  await heropen();
  ck('onzeker: bij heropenen toont de verzendlijst de onzekere status', /Onzeker: niet bevestigd of aangekomen/.test(await e.getByTestId('fc-verzendingen').innerText()));
  await e.getByTestId('fc-versturen').click(); await foto(e, '7-onzeker');
  ck('onzeker: waarschuwing met ontvanger en aparte bevestiging', /niet zeker[\s\S]*onzeker@voorbeeld\.invalid/.test(await e.getByTestId('fc-onbekend').innerText()) && (await e.getByTestId('fc-opnieuw-onbekend').count()) === 1);
  await e.getByTestId('fc-bevestig').check(); await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(400);
  ck('onzeker: zonder die bevestiging gaat er niets weg', posts.length === 1, 'posts=' + posts.length);
  await e.setViewportSize({ width: 390, height: 844 }); await foto(e, '8-onzeker-mobiel');
  ck('onzeker: geen horizontale scroll op mobiel', await e.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), await e.evaluate(() => document.documentElement.scrollWidth));
  await e.getByTestId('fc-opnieuw-onbekend').check(); await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(600);
  ck('onzeker: na bevestiging één aanroep met opnieuw=true', posts.length === 2 && posts[1].opnieuw === true && posts[1].bevestigd === true, JSON.stringify(posts));
  // Regressie (herreview 3): eerder geslaagd en daarna onzeker moet de onzekerheid tonen; andersom niet.
  let klok = 1000; const rij = (status, ontvanger, tijd = ++klok) => ({ id: 'ofv-' + status + ontvanger, ontvanger, status, door: 'Synth Eigenaar', op: tijd });
  posts = []; verzonden = [rij('verzonden', 'eerst@voorbeeld.invalid'), rij('onbekend', 'later@voorbeeld.invalid')];
  await e.setViewportSize({ width: 1440, height: 900 }); await heropen(); await e.getByTestId('fc-versturen').click();
  ck('eerder verstuurd, later onzeker: waarschuwing met de latere ontvanger', /niet zeker[\s\S]*later@voorbeeld\.invalid/.test(await e.getByTestId('fc-onbekend').innerText().catch(() => '')));
  ck('eerder verstuurd, later onzeker: precies één bevestiging, adres van de laatste poging', (await e.locator('.fc-actie input[name=opnieuw]').count()) === 1 && (await e.locator('.fc-actie [name=email]').inputValue()) === 'later@voorbeeld.invalid');
  await e.getByTestId('fc-bevestig').check(); await e.getByTestId('fc-verstuur').click(); await e.waitForTimeout(400);
  ck('eerder verstuurd, later onzeker: zonder die bevestiging gaat er niets weg', posts.length === 0, 'posts=' + posts.length);
  verzonden = [rij('onbekend', 'oud@voorbeeld.invalid'), rij('verzonden', 'nieuw@voorbeeld.invalid')];
  await heropen(); await e.getByTestId('fc-versturen').click();
  ck('eerder onzeker, later verstuurd: alleen de melding al verstuurd', (await e.getByTestId('fc-onbekend').count()) === 0 && /al verstuurd naar nieuw@voorbeeld\.invalid/.test(await e.locator('.fc-actie').innerText()));
  // Onafhankelijk van de volgorde van aanleveren; gelijke of ontbrekende tijd telt als onzeker.
  for (const [naam, lijst] of [['omgekeerd aangeleverd', [rij('onbekend', 'u@voorbeeld.invalid', 5000), rij('verzonden', 'v@voorbeeld.invalid', 4000)]], ['gelijke tijd', [rij('onbekend', 'u@voorbeeld.invalid', 6000), rij('verzonden', 'v@voorbeeld.invalid', 6000)]], ['ontbrekende tijd', [rij('onbekend', 'u@voorbeeld.invalid', null), rij('verzonden', 'v@voorbeeld.invalid', 7000)]], ['tijd als tekst', [rij('onbekend', 'u@voorbeeld.invalid', '8000'), rij('verzonden', 'v@voorbeeld.invalid', '9000')]]]) {
    verzonden = lijst; await heropen(); await e.getByTestId('fc-versturen').click();
    ck(naam + ': onzeker blijft zichtbaar met één bevestiging', /u@voorbeeld\.invalid/.test(await e.getByTestId('fc-onbekend').innerText().catch(() => '')) && (await e.locator('.fc-actie input[name=opnieuw]').count()) === 1);
  }
  // Echte server en database, geschiedenis niet nagebootst: zo volgt de test de werkelijke antwoordvorm van de API.
  const fid = laatste.id, eig = sql(`SELECT eigenaar FROM opdracht_facturen WHERE id='${fid}'`)[0].eigenaar, T0 = Date.now() - 100000;
  const zet = (rijen) => { sql(`DELETE FROM opdracht_factuur_verzendingen WHERE factuur_id='${fid}'`); for (const [n, status, adres, t] of rijen) sql(`INSERT INTO opdracht_factuur_verzendingen (id, eigenaar, factuur_id, ontvanger, onderwerp, status, door_id, door_naam, aangemaakt_op, afgerond_op) VALUES ('ofv-echt-${n}','${eig}','${fid}','${adres}','Synth','${status}','synth','Synth Eigenaar',${t},${t})`); };
  verzonden = null; zet([[1, 'onbekend', 'u@voorbeeld.invalid', T0], [2, 'verzonden', 'v@voorbeeld.invalid', T0 + 5000]]);
  await heropen(); await e.getByTestId('fc-versturen').click();
  ck('echte server: onzeker en daarna verstuurd: alleen al verstuurd', (await e.getByTestId('fc-onbekend').count()) === 0 && /al verstuurd naar v@voorbeeld\.invalid/.test(await e.locator('.fc-actie').innerText()));
  zet([[3, 'verzonden', 'v@voorbeeld.invalid', T0], [4, 'onbekend', 'u@voorbeeld.invalid', T0 + 5000]]);
  await heropen(); await e.getByTestId('fc-versturen').click();
  ck('echte server: verstuurd en daarna onzeker: waarschuwing', /u@voorbeeld\.invalid/.test(await e.getByTestId('fc-onbekend').innerText().catch(() => '')) && (await e.locator('.fc-actie input[name=opnieuw]').count()) === 1);
  await e.unroute('**/mna/opdrachtfactuur/ofk-**');
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('FAC-9 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
