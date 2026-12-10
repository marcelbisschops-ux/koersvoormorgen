// Productiecontrole UI (10-12-2026): #68 (begeleider vindt waar het dossier wordt afgesloten) en #63 (dealvoorstel
// zichtbaar en printbaar). Eigen fictief dossier via de beheersleutel (alle adressen .invalid), echte browser op de
// gepubliceerde frontend, print via de verborgen iframe wordt onderschept (geen printer, niets verstuurd). Afsluiten
// wordt NIET aangeklikt (dat start een downloadmail). Ruimt alleen het eigen dossier op.
// Gebruik: node tests/productiecontrole-ui.mjs --staging | --productie   (sleutel uit KVM_ADMIN_KEY, nooit getoond)
import fs from 'node:fs';
import { eindoordeel } from './productiecontrole-eind.mjs';
import { registreerGeheim } from './maskeer-geheimen.mjs'; // N-166
import { chromium } from 'playwright';
const PROD = process.argv.includes('--productie');
const W = PROD ? 'https://kantoorinzicht.marcel-bisschops.workers.dev' : 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const FE = PROD ? 'https://koersvoormorgen.nl/mna.html' : 'https://preview-marilyn-e2e.kantoorinzicht-frontend.pages.dev/mna.html?worker=' + encodeURIComponent(W);
let ADMIN = process.env.KVM_ADMIN_KEY || '';
if (!ADMIN && !PROD) { try { ADMIN = (fs.readFileSync(new URL('./.env.staging.local', import.meta.url), 'utf8').match(/^ADMIN_KEY=(.*)$/m) || [])[1] || ''; } catch (e) {} }
if (!ADMIN) { console.log('Geen beheersleutel; gestopt.'); process.exit(2); }
if (PROD && process.env.KVM_TESTMAIL_MARCEL_AKKOORD !== '1') { console.log('Productie: deze controle veroorzaakt echte e-mail aan Marcel (/mna/vok/teken stuurt altijd een bevestiging aan Marcel). Werkregel 65 (10-12-2026): geen communicatie tijdens tests. Gestopt zonder KVM_TESTMAIL_MARCEL_AKKOORD=1 (alleen na expliciete toestemming Marcel voor deze specifieke test).'); process.exit(2); }
registreerGeheim(ADMIN);
const BEWIJS = { omgeving: PROD ? 'productie' : 'staging', deel: 'ui', gestart: new Date().toISOString(), controles: [] };
const api = async (m, pad, { body, headers = {} } = {}) => { const r = await fetch(W + pad, { method: m, headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {} return { status: r.status, json: j, tekst: t }; };
const controle = (id, wat, ok, bewijs) => { BEWIJS.controles.push({ id, wat, resultaat: ok ? 'PASS' : 'FAIL', bewijs }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' · ' + wat + ' · ' + bewijs); };
const ts = Date.now(), MAIL = (r) => r + '-' + ts + '@synth-controle.invalid';
let T = null, browser = null;
try {
  const c = await api('POST', '/mna/create', { headers: { 'x-admin-key': ADMIN }, body: { kantoor_naam: 'TEST Synth UI-controle ' + ts + ' BV', sector: 'accountancy', traject_type: 'Verkoop', contact_naam: 'Synth Verkoper', contact_email: MAIL('v'), koper_naam: 'Synth Koper', koper_email: MAIL('k'), opdrachtgever_rol: 'verkoper' } });
  if (c.status !== 200 || !c.json.ok) throw new Error('aanmaken ' + c.status);
  T = { id: c.json.code, v: c.json.verkoper_inlogcode || c.json.code, k: c.json.koper_code, b: c.json.tussen_code };
  console.log('Fictief dossier aangemaakt (codes niet getoond).');
  for (const code of [T.v, T.k, T.b]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });
  const src = fs.readFileSync(new URL('../mna/04-begeleider-dashboard.js', import.meta.url), 'utf8');
  const versie = (src.match(/VOK_VERSIE\s*=\s*'([^']+)'/) || [])[1] || '1.5';
  await api('POST', '/mna/vok/teken', { body: { code: T.b, naam: 'Synth Begeleider', versie, email: MAIL('b') } });
  const MERK = 'SYNTH-DV-' + ts;
  const cs = await api('POST', '/mna/concept/dealvoorstel', { headers: { 'x-tussen-key': T.b }, body: { code: T.b, inhoud: '<h2>Dealvoorstel</h2><p>' + MERK + ' fictieve inhoud voor de printcontrole.</p>', cijfers_json: null, basis_op: 0 } });
  if (cs.status !== 200) throw new Error('concept ' + cs.status + ' ' + cs.tekst.slice(0, 80));
  browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(FE);
  await page.locator('#l-code').fill(T.b);
  await page.locator('#l-btn').click();
  await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  // #68: de afsluitknop staat in het begeleidersdashboard, zichtbaar en met duidelijke tekst.
  // Gebruikerspad: dossierreis fase 13, actie 'Dossier afsluiten' brengt de knop in beeld (wordt niet aangeklikt).
  const naarJourney = async () => { await page.locator('button:visible, a:visible').filter({ hasText: /^Journey$/ }).first().click(); await page.waitForTimeout(800); };
  await naarJourney();
  await page.locator('[data-jr-fase="13"]:visible').first().click();
  await page.locator('[data-jr-actie="bg-afsluiten"]:visible').first().click({ timeout: 15000 });
  await page.waitForTimeout(900);
  const afs = page.locator('#bg-afsluiten');
  const afsTekst = (await afs.textContent().catch(() => '')) || '';
  controle('#68', 'begeleider vindt de knop om het dossier af te sluiten', (await afs.count()) === 1 && /afsluiten/i.test(afsTekst) && (await afs.isVisible().catch(() => false)), 'knop ' + (await afs.count()) + ', tekst "' + afsTekst.trim().replace(/[^\w ]/g, '').trim() + '"');
  // #63: dealvoorstel openen (opgeslagen concept), zichtbaar, en printen levert een printdocument met de inhoud.
  // Gebruikerspad: dossierreis fase 9 bevat de documentkaart Dealvoorstel.
  await naarJourney();
  await page.locator('[data-jr-fase="9"]:visible').first().click();
  await page.waitForTimeout(600);
  await page.locator('#bg-dealvoorstel-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-dealvoorstel-actie').click();
  // Waarschuwing 'nog geen NDA/BEM' (geen blokkade): de gebruiker kiest Doorgaan.
  const doorgaan = page.getByRole('button', { name: /Toch doorgaan|Doorgaan/ });
  if (await doorgaan.first().waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false)) await doorgaan.first().click();
  await page.locator('#dv-concept-open').click({ timeout: 25000 });
  await page.locator('#dv-preview').waitFor({ timeout: 15000 });
  const zichtbaar = ((await page.locator('#dv-preview').textContent()) || '').includes(MERK);
  await page.evaluate(() => { window.__printTekst = null; const orig = HTMLIFrameElement.prototype.focus; const ow = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow');
    Object.defineProperty(HTMLIFrameElement.prototype, 'contentWindow', { configurable: true, get() { const w = ow.get.call(this); if (w && !w.__gestubd) { w.__gestubd = true; w.print = () => { window.__printTekst = w.document.body ? w.document.body.innerText : ''; }; } return w; } }); });
  await page.locator('#dv-print').click();
  if (await page.locator('#reliance-naam').waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false)) { await page.locator('#reliance-naam').fill('Synth Begeleider'); await page.locator('#reliance-ok').click(); }
  await page.waitForFunction(() => window.__printTekst !== null, null, { timeout: 20000 }).catch(() => {});
  const printTekst = await page.evaluate(() => window.__printTekst || '');
  controle('#63', 'dealvoorstel zichtbaar in het dashboard en printbaar met de juiste inhoud', zichtbaar && printTekst.includes(MERK) && !/verkoopmemorandum/i.test(printTekst), 'zichtbaar ' + zichtbaar + ', printdocument ' + (printTekst ? printTekst.length + ' tekens, merk ' + printTekst.includes(MERK) : 'niet gevormd'));
  // #61: NDA printen geeft de NDA, niet het verkoopmemorandum. Gebruikerspad: documentkaart NDA in de dossierreis,
  // composer opent (vast sjabloon, geen AI), Print / PDF → printdocument bevat de NDA-onderdelen.
  await page.evaluate(() => { const o = document.getElementById('bg-doc-out'); if (o) o.style.display = 'none'; });
  await naarJourney();
  await page.evaluate(() => { const k = document.getElementById('bg-nda-composer-actie'); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } });
  await page.waitForTimeout(600);
  await page.locator('#bg-nda-composer-actie').scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.locator('#bg-nda-composer-actie').click();
  // Nog geen NDA in dit synthetische dossier: de gebruiker maakt hem aan uit het vaste sjabloon (geen AI).
  if (await page.locator('#mou-nieuw').waitFor({ state: 'visible', timeout: 15000 }).then(() => true).catch(() => false)) await page.locator('#mou-nieuw').click();
  await page.locator('#mou-print').waitFor({ state: 'visible', timeout: 30000 });
  const kop = ((await page.locator('#bg-doc-out').textContent().catch(() => '')) || '').slice(0, 400);
  await page.evaluate(() => { window.__printTekst = null; });
  await page.locator('#mou-print').click();
  if (await page.locator('#reliance-naam').waitFor({ state: 'visible', timeout: 8000 }).then(() => true).catch(() => false)) { await page.locator('#reliance-naam').fill('Synth Begeleider'); await page.locator('#reliance-ok').click(); }
  await page.waitForFunction(() => window.__printTekst !== null, null, { timeout: 20000 }).catch(() => {});
  const ndaPrint = await page.evaluate(() => window.__printTekst || '');
  const isNda = /geheimhouding|vertrouwelijk/i.test(ndaPrint) && /NDA|geheimhouding/i.test(kop);
  const geenMemo = !/verkoopmemorandum|informatiememorandum/i.test(ndaPrint);
  controle('#61', 'NDA printen levert de NDA (niet het verkoopmemorandum)', !!ndaPrint && isNda && geenMemo, 'printdocument ' + (ndaPrint ? ndaPrint.length + ' tekens, NDA ' + isNda + ', geen memorandum ' + geenMemo : 'niet gevormd'));
} catch (e) {
  BEWIJS.fout = String(e.message || e).slice(0, 200); console.log('GESTOPT: ' + BEWIJS.fout);
  if (process.env.KVM_UI_DEBUG && browser) { try { const pg = browser.contexts()[0].pages()[0]; await pg.screenshot({ path: process.env.KVM_UI_DEBUG }); console.log('toasts: ' + (await pg.evaluate(() => [...document.querySelectorAll('.toast,#toast,[role=alert],[role=dialog]')].map((x) => x.textContent.trim().slice(0, 120)).join(' || ')))); } catch (x) {} }
} finally {
  if (browser) await browser.close().catch(() => {});
  if (T) { const d = await api('POST', '/admin/delete/mna/' + encodeURIComponent(T.id), { headers: { 'x-admin-key': ADMIN } }); const na = await api('GET', '/mna/traject/' + encodeURIComponent(T.b), { headers: { 'x-tussen-key': T.b } }); BEWIJS.opruiming = { verwijderen: d.status, daarna_traject: na.status }; console.log('Opruiming: verwijderen ' + d.status + ', traject daarna ' + na.status + (na.status === 404 ? ' (weg)' : ' (CONTROLEER)')); }
  eindoordeel(BEWIJS, ['#68', '#63', '#61'], !!T);
  const pad = new URL('./rapporten/productiecontrole-ui-' + BEWIJS.omgeving + '-' + ts + '.json', import.meta.url);
  fs.mkdirSync(new URL('./rapporten/', import.meta.url), { recursive: true }); fs.writeFileSync(pad, JSON.stringify(BEWIJS, null, 2)); console.log('Bewijs: ' + pad.pathname);
}
