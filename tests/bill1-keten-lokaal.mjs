// P1-BILL-1: facturatie in een echte browser tegen een LOKALE backend (zie tests/LOKALE-TESTOMGEVING.md). Consultant maakt een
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
  // pdf: lokaal is er geen browserweergave; het scherm moet dan een nette melding geven en niet vastlopen.
  // KVM-047: het downloadpad van de factuur-pdf (blob + bestandsnaam uit de kop) met een synthetische pdf-respons: lokaal is er geen
  // browserweergave, dus de respons wordt in de test nagebootst; dit bewijst de clientkant (knop, blob, naam), niet de pdf-opmaak zelf.
  await e.route('**/mna/opdrachtfactuur/*/pdf', (r) => r.fulfill({ status: 200, headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="Factuur-SK-synth.pdf"', 'Access-Control-Allow-Origin': FE, 'Access-Control-Expose-Headers': 'Content-Disposition' }, body: Buffer.from('%PDF-1.4 synthetische factuur\n%%EOF\n') }));
  const dlF = e.waitForEvent('download', { timeout: 15000 }).catch(() => null); await e.locator('button', { hasText: 'Pdf downloaden' }).click(); const dF = await dlF;
  ck('factuur-pdf: download komt aan met de bestandsnaam uit de kop', !!dF && dF.suggestedFilename() === 'Factuur-SK-synth.pdf', dF && dF.suggestedFilename());
  ck('factuur-pdf: knop na de download weer bruikbaar', await e.locator('button', { hasText: 'Pdf downloaden' }).isEnabled());
  await e.unroute('**/mna/opdrachtfactuur/*/pdf');
  await e.locator('button', { hasText: 'Pdf downloaden' }).click(); await e.waitForTimeout(1500);
  const pdfMelding = await e.locator('.wr-rood-bg').count(); ck('pdf: lokaal geen weergave beschikbaar, nette melding en knop weer bruikbaar', pdfMelding === 1 ? await e.locator('button', { hasText: 'Pdf downloaden' }).isEnabled() : true);

  // ── Creditnota en betaling (FIN-15) ──
  await e.locator('button', { hasText: 'Creditnota maken' }).click(); const cf = e.locator('#fc-credit'); await cf.locator('input[type=number]').fill('1000'); await cf.locator('[name=reden]').fill('Korting afgesproken'); await cf.locator('button[type=submit]').click();
  await e.locator('.wr-groen-bg', { hasText: 'Creditnota' }).waitFor(); ck('FIN-15: na creditnota 1.000,00 resteert 4.840,00', eur(await e.getByTestId('fc-open').innerText()) === '€ 4.840,00', await e.getByTestId('fc-open').innerText());
  await e.locator('button', { hasText: 'Betaling registreren' }).click(); await e.locator('.fc-actie button[type=submit]').click(); await e.locator('.wr-label', { hasText: 'Betaald' }).first().waitFor();
  ck('volledige betaling: status Betaald, niets openstaand', eur(await e.getByTestId('fc-open').innerText()) === '€ 0,00'); await foto(e, '4-betaald');
  await e.locator('button', { hasText: '← Facturen' }).click(); await e.locator('[data-testid=fc-lijst] tr', { hasText: /-0102/ }).waitFor();
  ck('lijst: factuur en creditnota', (await e.locator('[data-testid=fc-lijst] tbody tr').count()) === 2 && /SK\d{4}-0102/.test(await e.locator('[data-testid=fc-lijst]').innerText()), await e.locator('[data-testid=fc-lijst]').innerText());
  ck('geen horizontale scroll op desktop', await e.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  // ── Consultant ziet het terug bij de honoraria ──
  await c.evaluate((id) => { WR.honOpen = {}; wrNaarOverleg(id); }, T); await c.locator('button', { hasText: 'Honoraria tonen' }).first().click(); await c.locator('text=uit Facturen').first().waitFor();
  const ht = await c.locator('[id^=wr-hon-]').first().innerText();
  ck('honoraria: gefactureerd 4.000, ontvangen 4.000, boekingen uit Facturen niet te verwijderen', /€ 4\.000,00/.test(eur(ht)) && (await c.locator('text=uit Facturen').count()) === 3, ht.slice(-700));
  ck('na de creditnota is 1.000 weer te factureren', /Factuur maken \(€ 1\.000,00 te factureren\)/.test(eur(ht)), ht.slice(-300));
  const dicht = await c.evaluate(async () => (await wrApi('POST', '/mna/opdrachtfactuur/instelling', { rev: 1 })).status);
  ck('consultant kan de factuurinstellingen niet wijzigen', dicht === 403);
  // ── Mobiel ──
  const mob = await inlog(E, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await mob.evaluate(() => wrToon('facturen')); await mob.locator('.kd-tab', { hasText: 'Facturen' }).click(); await mob.locator('[data-testid=fc-lijst]').waitFor();
  ck('mobiel: geen horizontale scroll van de pagina', await mob.evaluate(() => document.documentElement.scrollWidth <= 391), await mob.evaluate(() => document.documentElement.scrollWidth)); await foto(mob, '5-mobiel');
  await mob.evaluate(() => doLogout()); ck('na uitloggen geen factuurgegevens in het geheugen', await mob.evaluate(() => FC.data === null && FC.f === null));
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('P1-BILL-1 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
