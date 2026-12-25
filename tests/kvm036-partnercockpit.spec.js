// KVM-036 (GO Marcel 02-12-2026): financiële partnercockpit in de cockpit-tab van adv.html. Browsertest in Chromium
// met lokale route-interceptie op uitsluitend de staging-host (synthetische fixture); alles daarbuiten wordt afgebroken
// en geteld. Geen echte inloggegevens of klantdata. Test: kerncijfers, forecast, per opdracht (uitval vastleggen,
// details en historie, factuurmoment), scenario, liquiditeit, forecastversies, import (voorbeeld, toewijzing,
// weigering bij twijfel, gelukt) en dat een collega (geen eigenaar) niets van de partnercockpit ziet.
//
// Draaien: npx playwright test tests/kvm036-partnercockpit.spec.js
import { test, expect } from '@playwright/test';

const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const W = encodeURIComponent(STAGING);
const SESSIE = 'sessie-synth-' + 'd'.repeat(24);
const TRAJECT = { id: 'MASYN036', kantoor_naam: 'Synth Overname BV', status: 'actief', tussen_code: 'TSYN0036' };

function maand(k) { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + k); return d.toISOString().slice(0, 7); }
let KC = null; // kostencategorieën-fixture (besluit 04-12 punt 5b)
let BJ = null; // boekjaar-fixture (besluit 04-12 punt 5), per test gezet
function cockpit(scenario) {
  const weg = /MASYN036%3Aweg|MASYN036:weg/.test(scenario || '');
  const totaal = weg ? { zeker: 11000, contractueel: 0, verwacht: 0, ongewogen: 11000, gewogen: 11000, gewogen_volledig: true } : { zeker: 11000, contractueel: 6000, verwacht: 30000, ongewogen: 47000, gewogen: 33500, gewogen_volledig: true };
  const mnd = Array.from({ length: 12 }, (_, i) => ({ maand: maand(i), zeker: i === 0 ? 2000 : 0, contractueel: i > 0 && i < 4 ? 2000 : 0, verwacht: i === 3 && !weg ? 30000 : 0, ongewogen: 0, gewogen: i === 3 && !weg ? 19500 : 1500, gewogen_volledig: true, ontvangst_ongewogen: 0, ontvangst_gewogen: i === 4 && !weg ? 18000 : 1500, ontvangst_volledig: true }));
  return { ok: true, ...(BJ ? { boekjaar: BJ } : {}), vandaag: new Date().toISOString().slice(0, 10), jaar: new Date().getFullYear(), cfg: { betaaltermijn_dagen: 30, startsaldo: 50000, startsaldo_datum: '2026-12-01', rev: 1, ...(KC ? { kosten_categorieen: KC } : {}) },
    opdrachten: [{ id: 'MASYN036', naam: 'Synth Overname BV', type: 'verkoop', status: 'ok', signalen: ['Kans op tussentijdse uitval niet ingevuld: gerekend met 0%.'], kans_pct: 60, verwacht_closing: maand(3), verwachting_rev: 2,
      uitval_pct: null, uitval_toelichting: '', uitval_rev: 0, scenario: weg ? { soort: 'weg' } : null, totaal,
      onderdelen: [{ id: 'hon-1', soort: 'retainer', factuur_vertraging_dagen: null, betaaltermijn_dagen: 14, rev: 1 }, { id: 'hon-2', soort: 'succesfee', factuur_vertraging_dagen: null, betaaltermijn_dagen: null, rev: 0 }],
      posten: [{ soort: 'succesfee', klasse: 'verwacht', datum: maand(3) + '-28', bedrag: 30000, gewogen: 18000, factuurdatum: maand(3) + '-28', ontvangstdatum: maand(4) + '-27', nog_te_ontvangen: 30000 }] }],
    totaal, pipeline: { ongewogen: weg ? 0 : 36000, gewogen: weg ? 0 : 22500, volledig: true }, maanden: mnd, maanden_vooruit: mnd, achterstallig: 2000,
    overzicht: { jaar: 2026, opbrengsten: { budget_jaar: 264000, budget_ytd: 220000, realisatie_ytd: 200000, afsluitmaand: '2026-10', forecast_rest: 20000, jaarforecast: 220000, afwijking_ytd: -20000, afwijking_jaar: -44000 },
      kosten: { budget_jaar: 192000, budget_ytd: 160000, realisatie_ytd: 150000, afsluitmaand: '2026-10', forecast_rest: 32000, jaarforecast: 182000, afwijking_ytd: -10000, afwijking_jaar: -10000 },
      resultaat: { budget_jaar: 72000, jaarforecast: 38000, marge_budget: 27.3, marge_forecast: 17.3, afwijking_jaar: -34000 }, overig: { facturatie: { realisatie_ytd: 190000 }, ontvangsten: { realisatie_ytd: 185000 }, uitgaven: { realisatie_ytd: 149000 } },
      signalen: ['Opbrengsten na 2026-10 zijn alleen de risicogewogen honoraria uit KVM; andere omzet staat niet in de forecast.'] },
    liquiditeit: mnd.map((m, i) => ({ maand: m.maand, ontvangsten: m.ontvangst_gewogen, ontvangsten_ongewogen: 0, ontvangsten_volledig: true, uitgaven: i < 2 ? 16000 : null, netto: i < 2 ? m.ontvangst_gewogen - 16000 : null, saldo: i === 0 ? 35500 : i === 1 ? 21000 : null })),
    basis: weg ? { totaal: { gewogen: 33500 } } : null, reeksen: { realisatie: {}, budget: { kosten: { '2026-11': 9000 } } },
    snapshots: [{ maand: maand(0), gemaakt_op: Date.now(), door: 'Synth Partner', jaar: { jaar: 2026, opbrengsten: 220000, kosten: 182000, resultaat: 38000 }, pipeline: { gewogen: 22500 } }],
    accuracy: [{ maand: maand(-1), versies: [{ versie: maand(-1), ongewogen: 12000, gewogen: 10000 }], werkelijk_honoraria: 12000, werkelijk_omzet: 15000, afwijking: 2000, nauwkeurigheid_pct: 120 }],
    imports: [], profielen: [{ id: 'generiek', label: 'Generiek (CSV of Excel)' }, { id: 'afas', label: 'AFAS (export uit AFAS, kolomnamen als voorstel)' }], reeks_keuzes: { realisatie: ['omzet', 'facturatie', 'ontvangsten', 'kosten', 'uitgaven'], budget: ['opbrengsten', 'kosten'] } };
}

function backend(opts = {}) {
  const rol = opts.rol || 'eigenaar';
  const st = { posts: [], gets: [] };
  const api = (r) => {
    let b = {}; try { b = r.body ? JSON.parse(r.body) : {}; } catch (e) { b = {}; }
    if (r.pad === '/adviseur/trajecten' && r.method === 'POST') return { json: { ok: true, sessie_token: r.headers['x-gebruiker-token'] ? null : SESSIE, naam: 'Synth Partner', bedrijf: 'Synth Kantoor', trajecten: [TRAJECT], traject_limiet: 5, modules: { traject: true }, voorwaarden: { gv_akkoord: true, gv_versie: '2.0' } } };
    if (r.pad === '/adviseur/koopmandaten') return { json: { ok: true, koopmandaten: [] } };
    if (r.pad === '/mna/werkruimte/overleg') return { json: { ok: true, mandaten: [], acties: [], overleggen: [] } };
    if (r.pad === '/mna/werkruimte/mijn-acties') return { json: { ok: true, acties: [] } };
    if (r.pad === '/mna/werkruimte/cockpit') return rol !== 'lid' ? { json: { ok: true, mandaten: [], verbinding: null } } : { status: 403, json: { error: 'Alleen de kantooreigenaar beheert de financiële gegevens.' } };
    if (r.pad === '/mna/koppeling') return rol === 'eigenaar' ? { json: { ok: true, verbinding: null, adapters: [{ id: 'fictief', label: 'Fictief pakket', simulatie: true }], debiteuren: [], mandaten: [] } } : { status: 403, json: { error: 'x' } };
    if (r.pad === '/mna/partnercockpit' && r.method === 'GET') { st.gets.push(r.query); return rol !== 'lid' ? { json: { ...cockpit(r.query), mag_wijzigen: rol !== 'inzage' } } : { status: 403, json: { error: 'De financiële partnercockpit is alleen beschikbaar voor de kantooreigenaar.' } }; }
    if (r.pad === '/mna/partnercockpit/historie') return { json: { ok: true, historie: [{ veld: 'kans_pct', van: '50', naar: '60', door: 'Synth Partner', op: Date.now() }] } };
    if (r.pad.startsWith('/mna/partnercockpit/') && r.method === 'POST') {
      st.posts.push([r.pad, b]);
      if (r.pad === '/mna/partnercockpit/opdracht') return { json: { ok: true, uitval_pct: b.uitval_pct, rev: 1 } };
      if (r.pad === '/mna/partnercockpit/onderdeel') return { json: { ok: true, rev: 1 } };
      if (r.pad === '/mna/partnercockpit/import/voorbeeld') return { json: { ok: true, bestand_naam: b.bestand_naam, kolommen: ['Datum', 'Rekening', 'Bedrag'], regels: 3, voorbeeld: [['2026-11-01', '8000', '10.000,00'], ['2026-11-02', '4000', '4.000,00']], voorstel: { datum: 0, categorie: 1, bedrag: 2 }, profiel: b.profiel, categorie_waarden: [{ waarde: '8000', regels: 2 }, { waarde: '4000', regels: 1 }] } };
      if (r.pad === '/mna/partnercockpit/handmatig') {
        const n = st.posts.filter((p) => p[0] === '/mna/partnercockpit/handmatig').length;
        if (n === 1) return { status: 422, json: { error: 'Niet opgeslagen; er is niets gewijzigd.', code: 'HANDMATIG_CONTROLEREN', fouten: [{ regel: 1, fout: 'Synthetische weigering.' }] } };
        if (n === 3) return { status: 409, json: { error: 'Intussen gewijzigd.', code: 'VERSIE_CONFLICT', actueel: {} } };
        return { json: { ok: true, nieuw: true, opgeslagen: b.waarden.filter((w) => w.bedrag !== null).length, gewist: b.waarden.filter((w) => w.bedrag === null).length } };
      }
      if (r.pad === '/mna/partnercockpit/import') {
        if (!b.categorie_map || b.categorie_map['4000'] !== 'kosten') return { status: 422, json: { error: 'Import niet verwerkt; er is niets gewijzigd.', code: 'HANDMATIG_CONTROLEREN', fouten: ['1 categoriewaarde(n) zonder reeks: "4000". Wijs ze toe of kies uitdrukkelijk "overige negeren".'] } };
        return { json: { ok: true, nieuw: true, regels: 3, reeksen: ['omzet', 'kosten'], van: '2026-11', tot: '2026-11' } };
      }
      return { json: { ok: true } };
    }
    if (r.pad.startsWith('/mna/werkruimte/')) return { json: { ok: true } };
    return null;
  };
  return { st, api };
}

async function start(page, context, baseURL, opts) {
  const be = backend(opts);
  const extern = [], fouten = [];
  const origin = new URL(baseURL).origin;
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  await context.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    if (u.origin === STAGING) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const r = await be.api({ method: req.method(), pad: u.pathname, query: u.search, headers: req.headers(), body: req.postData() });
      return route.fulfill({ status: (r && r.status) || (r ? 200 : 404), headers: cors, contentType: 'application/json', body: JSON.stringify(r ? r.json : { error: 'fixture: onbekend' }) });
    }
    extern.push(u.origin + u.pathname);
    return route.abort();
  });
  page.on('pageerror', (e) => fouten.push(String(e)));
  await page.goto('/adv.html?worker=' + W);
  await page.fill('#l-e', 'partner@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  await page.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); // cockpit stap 3: onder Kantoor → Financiën
  await page.locator('.wr-nav-knop', { hasText: 'Pipeline en forecast' }).click();
  return { be, extern, fouten };
}

// Tabbladen (werkregel 71, 10/11-12-2026): de cockpit toont één onderdeel tegelijk; de test klikt zoals de gebruiker.
const tab = (page, naam) => page.getByRole('tab', { name: naam }).click();

test('partnercockpit: kerncijfers, forecast, opdracht, liquiditeit en versies', async ({ page, context, baseURL }) => {
  const { be, extern, fouten } = await start(page, context, baseURL);
  const kern = page.locator('[data-testid=pc-kerncijfers]');
  await expect(kern).toContainText('Opbrengsten');
  await expect(kern).toContainText('€ 200.000');
  await expect(kern).toContainText('€ 220.000');
  await expect(kern).toContainText('− € 44.000');
  await expect(kern).toContainText('marge 17.3%');
  await expect(kern).toContainText('alleen de risicogewogen honoraria');
  // Compact: alleen het actieve tabblad staat in beeld.
  await expect(page.locator('[data-testid=pc-forecast]')).toBeHidden();
  await expect(page.locator('[data-testid=pc-opdrachten]')).toBeHidden();
  await tab(page, 'Forecast en liquiditeit');
  await expect(kern).toBeHidden();
  const fc = page.locator('[data-testid=pc-forecast]');
  await expect(fc).toContainText('€ 33.500');
  await expect(fc).toContainText('€ 22.500');
  await expect(page.locator('[data-testid=pc-maanden] tbody tr')).toHaveCount(12);
  await tab(page, 'Per opdracht');
  const op = page.locator('[data-testid=pc-opdrachten]');
  await expect(op).toContainText('Synth Overname BV');
  await expect(op).toContainText('kans 60%');
  await expect(op).toContainText('gerekend met 0%');
  await page.getByLabel('Kans op uitval voor Synth Overname BV').fill('25');
  await page.getByLabel('Kans op uitval voor Synth Overname BV').press('Tab');
  await expect.poll(() => be.st.posts.filter((p) => p[0] === '/mna/partnercockpit/opdracht').length).toBe(1);
  expect(be.st.posts.find((p) => p[0] === '/mna/partnercockpit/opdracht')[1]).toEqual({ traject_id: 'MASYN036', uitval_pct: 25, rev: 0 });
  await expect(page.locator('#wr-melding-plek')).toContainText('Kans op uitval opgeslagen');
  // Details en historie, factuurmoment per onderdeel.
  await op.getByRole('button', { name: 'Details en historie' }).click();
  await expect(op).toContainText('Kans op closing: 50 → 60');
  await expect(op).toContainText('Factuur- en betaalmoment per onderdeel');
  const rij = op.locator('.wr-form', { hasText: 'Succesfee' });
  await rij.locator('[data-veld=t]').fill('60');
  await rij.getByRole('button', { name: 'Opslaan' }).click();
  await expect.poll(() => be.st.posts.filter((p) => p[0] === '/mna/partnercockpit/onderdeel').length).toBe(1);
  expect(be.st.posts.find((p) => p[0] === '/mna/partnercockpit/onderdeel')[1]).toEqual({ onderdeel_id: 'hon-2', factuur_vertraging_dagen: null, betaaltermijn_dagen: 60, rev: 0 });
  // Liquiditeit en versies.
  await tab(page, 'Forecast en liquiditeit');
  const lq = page.locator('[data-testid=pc-liquiditeit]');
  await expect(lq).toContainText('€ 35.500');
  await expect(lq).toContainText('geen budget');
  await tab(page, 'Budget, import en versies');
  const vs = page.locator('[data-testid=pc-versies]');
  await expect(vs).toContainText('120%');
  await expect(vs).toContainText('€ 38.000');
  expect(extern).toEqual([]);
  expect(fouten).toEqual([]);
});

test('partnercockpit: scenario valt weg, met vergelijking en terug naar de basis', async ({ page, context, baseURL }) => {
  const { be, fouten } = await start(page, context, baseURL);
  await tab(page, 'Per opdracht');
  await expect(page.locator('[data-testid=pc-opdrachten]')).toContainText('Synth Overname BV');
  await page.getByLabel('Scenario voor Synth Overname BV').selectOption('weg');
  await expect(page.locator('[data-testid=pc-scenario]')).toContainText('Scenario actief');
  // Na het hertekenen blijft het gekozen tabblad open.
  await expect(page.locator('[data-testid=pc-opdrachten]')).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Per opdracht' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-testid=pc-scenario]')).toContainText('€ 11.000');
  expect(be.st.gets.some((q) => /scenario=MASYN036(%3A|:)weg/.test(q))).toBe(true);
  await page.getByRole('button', { name: 'Terug naar de basis' }).click();
  await expect(page.locator('[data-testid=pc-scenario]')).toHaveCount(0);
  expect(be.st.posts.length).toBe(0); // een scenario schrijft niets weg
  expect(fouten).toEqual([]);
});

test('partnercockpit: import met kolomtoewijzing; twijfel wordt geweigerd, daarna gelukt', async ({ page, context, baseURL }) => {
  const { be, fouten } = await start(page, context, baseURL);
  await tab(page, 'Budget, import en versies');
  const im = page.locator('[data-testid=pc-import]');
  await page.getByLabel('Bronprofiel').selectOption('afas');
  await page.getByLabel('Bestand kiezen').setInputFiles({ name: 'synth-realisatie.csv', mimeType: 'text/csv', buffer: Buffer.from('Datum;Rekening;Bedrag\n2026-11-01;8000;10.000,00\n2026-11-02;4000;4.000,00\n2026-11-03;8000;1.000,00\n') });
  await expect(im).toContainText('synth-realisatie.csv · 3 regels');
  await expect(im).toContainText('AFAS-kolomnamen');
  const vb = be.st.posts.find((p) => p[0] === '/mna/partnercockpit/import/voorbeeld')[1];
  expect(vb.profiel).toBe('afas');
  expect(Buffer.from(vb.inhoud_base64, 'base64').toString('utf8')).toContain('8000;10.000,00');
  await expect(page.getByLabel('Kolom Datum')).toHaveValue('0');
  await page.getByLabel('Reeks voor 8000').selectOption('omzet');
  await im.getByRole('button', { name: 'Importeren' }).click();
  await expect(page.locator('[data-testid=pc-importfout]')).toContainText('zonder reeks: "4000"');
  await expect(page.locator('[data-testid=pc-importfout]')).toContainText('er is niets gewijzigd');
  await page.getByLabel('Reeks voor 4000').selectOption('kosten');
  await im.getByRole('button', { name: 'Importeren' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('Geïmporteerd: 3 regels');
  const imps = be.st.posts.filter((p) => p[0] === '/mna/partnercockpit/import').map((p) => p[1]);
  expect(imps.length).toBe(2);
  expect(imps[1]).toMatchObject({ soort: 'realisatie', profiel: 'afas', kolommen: { datum: 0, categorie: 1, bedrag: 2 }, categorie_map: { 8000: 'omzet', 4000: 'kosten' }, teken: 'zoals', negeer_onbekend: false });
  expect(imps[0].idem).not.toBe(imps[1].idem); // na een weigering een nieuwe sleutel
  expect(fouten).toEqual([]);
});

test('partnercockpit: budget en realisatie handmatig invullen per maand', async ({ page, context, baseURL }) => {
  const { be, fouten } = await start(page, context, baseURL);
  await tab(page, 'Budget, import en versies');
  const hm = page.locator('[data-testid=pc-handmatig]');
  const posts = () => be.st.posts.filter((p) => p[0] === '/mna/partnercockpit/handmatig').map((p) => p[1]);
  await expect(hm).toContainText('Budget en realisatie handmatig invullen');
  await hm.getByLabel('Maand handmatige invoer').fill('2026-11');
  await expect(hm.getByLabel('Kosten 2026-11')).toHaveValue('9.000'); // bestaande waarde zichtbaar
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('[data-testid=pc-handmatig-fout]')).toContainText('Je hebt niets gewijzigd');
  expect(posts().length).toBe(0);
  // Alleen het gewijzigde veld gaat mee, met de waarde die de gebruiker zag.
  await hm.getByLabel('Opbrengsten 2026-11').pressSequentially('25.000,00');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('[data-testid=pc-handmatig-fout]')).toContainText('Synthetische weigering.');
  expect(posts()[0]).toMatchObject({ soort: 'budget', waarden: [{ reeks: 'opbrengsten', maand: '2026-11', bedrag: 25000, vorig: null }] });
  expect(posts()[0].waarden.length).toBe(1);
  // Ongeldige invoer (badInput) is nooit wissen.
  await hm.getByLabel('Kosten 2026-11').fill('');
  await hm.getByLabel('Kosten 2026-11').pressSequentially('1e');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('[data-testid=pc-handmatig-fout]')).toContainText('Kosten: Dit bedrag is niet leesbaar');
  expect(posts().length).toBe(1);
  // Bewust leegmaken = wissen, met vorige waarde.
  await hm.getByLabel('Opbrengsten 2026-11').fill('25000');
  await hm.getByLabel('Kosten 2026-11').fill('');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('opgeslagen');
  expect(posts()[1].waarden).toEqual([{ reeks: 'opbrengsten', maand: '2026-11', bedrag: 25000, vorig: null }, { reeks: 'kosten', maand: '2026-11', bedrag: null, vorig: 9000 }]);
  expect(posts()[0].idem).not.toBe(posts()[1].idem);
  // Versieconflict: melding, actuele waarden opnieuw geladen.
  await hm.getByLabel('Opbrengsten 2026-11').fill('1');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('[data-testid=pc-handmatig-fout]')).toContainText('Intussen gewijzigd');
  // Wisselen met niet-opgeslagen invoer vraagt bevestiging; annuleren houdt de maand.
  await hm.getByLabel('Opbrengsten 2026-11').fill('5');
  page.once('dialog', (d) => d.dismiss());
  await hm.getByLabel('Soort handmatige invoer').selectOption('realisatie');
  await expect(hm.getByLabel('Opbrengsten 2026-11')).toHaveValue('5');
  page.once('dialog', (d) => d.accept());
  await hm.getByLabel('Soort handmatige invoer').selectOption('realisatie');
  await expect(hm.getByLabel('Omzet 2026-11')).toBeVisible();
  await expect(hm.getByLabel('Uitgaven 2026-11')).toBeVisible();
  // Maand buiten de geladen jaren: niet bewerkbaar (bestaande waarden onbekend).
  await hm.getByLabel('Maand handmatige invoer').fill('2020-03');
  await expect(page.locator('[data-testid=pc-handmatig-venster]')).toContainText('Kies bij Kerncijfers het jaar 2020');
  await expect(hm.getByRole('button', { name: 'Opslaan' })).toHaveCount(0);
  expect(posts().length).toBe(3);
  expect(fouten).toEqual([]);
});

test('partnercockpit: collega (geen eigenaar) ziet geen partnercockpit', async ({ page, context, baseURL }) => {
  const { fouten } = await start(page, context, baseURL, { rol: 'lid' });
  await expect(page.locator('.wr-melding')).toContainText('De kantooreigenaar kent dit recht toe');
  await expect(page.locator('[data-testid=pc-kerncijfers]')).toHaveCount(0);
  await expect(page.locator('[data-testid=pc-import]')).toHaveCount(0);
  expect(fouten).toEqual([]);
});

test('boekjaar (besluit 04-12 punt 5): afwijkend boekjaar staat bij de kerncijfers als 2026/2027 met de maanden', async ({ page, context, baseURL }) => {
  BJ = { jaar: new Date().getFullYear(), label: new Date().getFullYear() + '/' + (new Date().getFullYear() + 1), start_maand: 7, maanden: Array.from({ length: 12 }, (_, i) => { const m = (6 + i) % 12 + 1, j = new Date().getFullYear() + (i >= 6 ? 1 : 0); return j + '-' + String(m).padStart(2, '0'); }) };
  try {
    const { fouten } = await start(page, context, baseURL);
    const j = new Date().getFullYear();
    await expect(page.locator('[data-testid=pc-boekjaar]')).toContainText('Boekjaar ' + j + '/' + (j + 1));
    await expect(page.locator('[data-testid=pc-boekjaar]')).toContainText('tot en met');
    await expect(page.locator('[data-testid=pc-kerncijfers] select[aria-label=Jaar] option:checked')).toHaveText(j + '/' + (j + 1));
    expect(fouten).toEqual([]);
  } finally { BJ = null; }
});
const kcGeval = (naam, lijst, verwacht) => test('kostencategorieën (besluit 04-12 punt 5b): ' + naam, async ({ page, context, baseURL }) => {
  KC = lijst;
  try {
    const { fouten } = await start(page, context, baseURL);
    const kc = page.locator('[data-testid=pc-kostencategorieen]');
    for (const t of verwacht) await expect(kc).toContainText(t);
    await expect(page.locator('[data-testid=pc-kerncijfers] table')).toContainText('192.000'); // kostenbudget ongewijzigd, niets opgeteld
    expect(fouten).toEqual([]);
  } finally { KC = null; }
});
kcGeval('som sluit aan op het kostenbudget', [{ naam: 'Huisvesting', budget_jaar: 60000 }, { naam: 'Personeel', budget_jaar: 132000 }], ['Huisvesting', 'sluit aan']);
kcGeval('afwijking benoemd', [{ naam: 'Huisvesting', budget_jaar: 60000 }, { naam: 'Personeel', budget_jaar: 100000 }], ['categorieën lager met', '32.000']);
kcGeval('onbekend budget: som niet compleet', [{ naam: 'Huisvesting', budget_jaar: 60000 }, { naam: 'Reizen', budget_jaar: null }], ['Reizen onbekend', 'de som is niet compleet']);
test('kostencategorieën: zonder categorieën geen extra regel', async ({ page, context, baseURL }) => {
  const { fouten } = await start(page, context, baseURL);
  await expect(page.locator('[data-testid=pc-kerncijfers]')).toBeVisible();
  await expect(page.locator('[data-testid=pc-kostencategorieen]')).toHaveCount(0);
  expect(fouten).toEqual([]);
});
test('boekjaar: kalenderjaar toont geen extra boekjaarregel', async ({ page, context, baseURL }) => {
  const { fouten } = await start(page, context, baseURL);
  await expect(page.locator('[data-testid=pc-kerncijfers]')).toBeVisible();
  await expect(page.locator('[data-testid=pc-boekjaar]')).toHaveCount(0);
  expect(fouten).toEqual([]);
});

// KVM-040 (16-12-2026): medewerker met alleen inzage ziet de cijfers, maar geen enkele mogelijkheid om iets te wijzigen.
test('partnercockpit: medewerker met inzage ziet de cijfers en kan niets wijzigen', async ({ page, context, baseURL }) => {
  const { fouten, be } = await start(page, context, baseURL, { rol: 'inzage' });
  await expect(page.locator('[data-testid=pc-kerncijfers]')).toBeVisible();
  await expect(page.locator('[data-testid=pc-alleen-inzage]')).toContainText('inzage');
  for (const k of ['pc-handmatig', 'pc-import']) await expect(page.locator('[data-testid=' + k + ']')).toHaveCount(0);
  await expect(page.locator('#wr-pc-termijn')).toBeDisabled();
  await expect(page.locator('[onclick^="wrPcInstellingen"]')).toHaveCount(0);
  expect(await page.locator('[onchange^="wrPcUitval"]:not([disabled])').count()).toBe(0);
  if (be) expect(be.st.posts).toEqual([]);
  expect(fouten).toEqual([]);
});
