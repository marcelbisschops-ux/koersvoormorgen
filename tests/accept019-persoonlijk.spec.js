// ACCEPT-019 (GO Marcel 30-11-2026): persoonlijke adviseurscockpit (Mijn werkruimte) in adv.html. Browsertest in Chromium
// met lokale route-interceptie op uitsluitend de staging-host (synthetische fixture); alles daarbuiten wordt afgebroken en
// geteld (dus ook: geen kaart- of geocodeerdienst). Geen echte inloggegevens of klantdata.
// Test: notitie toevoegen en omzetten naar actie, gespreksscript beheren en gebruiken in het bezoekverslag (antwoorden in
// de verslagtekst), mijn opbrengst, fee en kans per match (en overnemen voor het mandaat via de bestaande route),
// landkaart met relaties per provincie, en de telefoonbreedte 390 px zonder horizontaal scrollen.
//
// Draaien: npx playwright test tests/accept019-persoonlijk.spec.js
import { test, expect } from '@playwright/test';

const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
const W = encodeURIComponent(STAGING);
const SESSIE = 'sessie-synth-' + 'd'.repeat(24);
const TRAJECT = { id: 'MASYN019', kantoor_naam: 'Synth Verkoop BV', status: 'actief', tussen_code: 'TSYN0019' };

function backend() {
  const st = {
    notities: [], posts: [], script: { vragen: [], rev: 0 },
    orgs: [{ id: 'org1', naam: 'Fictief Kantoor Utrecht', plaats: 'Utrecht' }, { id: 'org2', naam: 'Fictief Kantoor Maastricht', plaats: 'Maastricht' }, { id: 'org3', naam: 'Fictief Zonder Plaats', plaats: '' }, { id: 'org4', naam: 'Fictief Gehucht', plaats: 'Nergenshuizen' }],
    match: { transactiewaarde: null, kans_pct: null, rev: 0 },
  };
  const matches = () => [{ traject_id: 'MASYN019', naam: 'Synth Verkoop BV', honorariumafspraak: true, afspraak: { transactiewaarde: 2000000, verwacht_closing: '2027-06', kans_pct: 50, toelichting: 'synthetisch', rev: 3 },
    matches: [{ id: 'k1', naam: 'Synth Koper Alfa', plaats: 'Amersfoort', stap: 'longlist', afloop: null, transactiewaarde: st.match.transactiewaarde, transactiewaarde_bron: st.match.transactiewaarde !== null ? 'match' : 'mandaat', kans_pct: st.match.kans_pct, rev: st.match.rev,
      fee: st.match.transactiewaarde === 3000000 ? { bedrag: 65000, gewogen: 29000, uitleg: '', ontbreekt: [] } : { bedrag: 45000, gewogen: null, uitleg: '', ontbreekt: [] } }] }];
  const api = (r) => {
    let b = {}; try { b = r.body ? JSON.parse(r.body) : {}; } catch (e) { b = {}; }
    if (r.pad === '/adviseur/trajecten' && r.method === 'POST') return { json: { ok: true, sessie_token: r.headers['x-gebruiker-token'] ? null : SESSIE, naam: 'Synth Adviseur', bedrijf: 'Synth Kantoor', trajecten: [TRAJECT], traject_limiet: 5, modules: { traject: true }, voorwaarden: { gv_akkoord: true, gv_versie: '2.0' } } };
    if (r.pad === '/mna/persoonlijk/notities') return { json: { ok: true, notities: st.notities, prioriteiten: ['laag', 'normaal', 'hoog'] } };
    if (r.pad === '/mna/persoonlijk/notitie') {
      st.posts.push(['notitie', b]);
      const n = { id: 'pn1', titel: b.titel, tekst: b.tekst, prioriteit: b.prioriteit, deadline: b.deadline, status: 'open', traject_id: b.traject_id, traject_naam: b.traject_id ? 'Synth Verkoop BV' : null, organisatie_id: b.organisatie_id || null, organisatie_naam: b.organisatie_id ? 'Fictief Kantoor Utrecht' : null, actie: null, created_at: 1, updated_at: Date.now(), rev: 1 };
      st.notities = [n]; return { json: { ok: true, notitie: n, nieuw: true } };
    }
    if (r.pad === '/mna/persoonlijk/notitie/pn1/naar-actie') { st.posts.push(['naar-actie']); st.notities[0] = Object.assign({}, st.notities[0], { actie: { soort: 'overleg', id: 'act-1' }, rev: 2 }); return { json: { ok: true, nieuw: true, actie: { soort: 'overleg', id: 'act-1' }, notitie: st.notities[0] } }; }
    if (r.pad === '/mna/persoonlijk/script') {
      if (r.method === 'GET') return { json: Object.assign({ ok: true, max: 30 }, st.script) };
      st.posts.push(['script', b]);
      st.script = { vragen: b.vragen.map((v, i) => ({ id: typeof v === 'object' ? v.id : 'v' + (i + 1), tekst: typeof v === 'object' ? v.tekst : v })), rev: st.script.rev + 1 };
      return { json: Object.assign({ ok: true }, st.script) };
    }
    if (r.pad === '/mna/persoonlijk/opbrengst') return { json: { ok: true, adviseur: { id: 'u1', naam: 'Synth Adviseur' }, peildatum: '2026-12-03', collegas: [], toelichting: 'Er is geen verdeelsleutel per adviseur vastgelegd. Je ziet daarom het volledige honorarium van de mandaten waarvan deze adviseur eigenaar is, berekend met de honorariumafspraken bij Honoraria.',
      totaal: { verschuldigd: { bedrag: 7500, onbekend: 0 }, gefactureerd: { bedrag: 5000, onbekend: 0 }, ontvangen: { bedrag: 3000, onbekend: 0 }, verwacht: { bedrag: 45000, onbekend: 0 }, gewogen: { bedrag: 25000, onbekend: 0 }, zonder_afspraak: 0 },
      mandaten: [{ id: 'MASYN019', naam: 'Synth Verkoop BV', soort: 'verkoop', status: 'actief', afspraak: true, tot_nu: { verschuldigd: 5000, gefactureerd: 5000, ontvangen: 3000, nog_te_factureren: 0, onvolledig: false }, verwacht: { bedrag: 45000, gewogen: 25000, uitleg: '', ontbreekt: [], kans_pct: 50 } }] } };
    if (r.pad === '/mna/persoonlijk/matches') return { json: { ok: true, mandaten: matches() } };
    if (r.pad === '/mna/persoonlijk/match') { st.posts.push(['match', b]); st.match = { transactiewaarde: b.transactiewaarde, kans_pct: b.kans_pct, rev: st.match.rev + 1 }; return { json: { ok: true, verwachting: st.match } }; }
    if (r.pad === '/mna/kandidaten/toevoegen' && r.method === 'POST') { st.posts.push(['kandidaat', b, r.headers['x-tussen-key']]); return { json: { ok: true, nieuw: st.posts.filter((x) => x[0] === 'kandidaat').length === 1, kandidaat: { id: 'kd1', naam: b.naam } } }; }
    if (r.pad === '/mna/werkruimte/fee') { st.posts.push(['fee', b]); return { json: { ok: true } }; }
    // KVM-068: bewaarde matches (Quick Match), eenvoudige synthetische nabootsing van worker/83.
    if (r.pad === '/gebruikers/crm/matches' && r.method === 'GET') return { json: { ok: true, matches: st.qm || [] } };
    if (r.pad === '/gebruikers/crm/matches' && r.method === 'POST') {
      st.posts.push(['qm', b]); st.qm = st.qm || [];
      const naam = (id) => ((st.kaart || []).concat(st.orgs).filter((o) => o.id === id)[0] || {}).naam || id;
      const best = st.qm.filter((m) => m.koper_org_id === b.koper_org_id && m.verkoper_org_id === b.verkoper_org_id)[0];
      if (best) return { json: { ok: true, nieuw: false, match: best } };
      const m = { id: 'mtc-' + (st.qm.length + 1), koper_org_id: b.koper_org_id, koper_naam: naam(b.koper_org_id), verkoper_org_id: b.verkoper_org_id, verkoper_naam: naam(b.verkoper_org_id), status: 'potentieel', ondernemingswaarde: null, fee_pct: null, startfee: null, startfee_verrekenbaar: 0, startfee_ontvangen: 0, slagingskans_pct: null, notitie: '', bron: 'kvm', rev: 1, financien: { succesfee: null, potentieel: null, verwacht: null } };
      st.qm.push(m); return { json: { ok: true, nieuw: true, match: m } };
    }
    if (/^\/gebruikers\/crm\/matches\/[^/]+\/verwijderen$/.test(r.pad)) { st.posts.push(['qm-weg', r.pad]); st.qm = (st.qm || []).filter((m) => '/gebruikers/crm/matches/' + m.id + '/verwijderen' !== r.pad); return { json: { ok: true } }; }
    if (/^\/gebruikers\/crm\/matches\/[^/]+$/.test(r.pad) && r.method === 'POST') {
      st.posts.push(['qm-wijzig', b]); const m = (st.qm || []).filter((x) => '/gebruikers/crm/matches/' + x.id === r.pad)[0];
      if (!m || m.rev !== b.rev) return { status: 409, json: { error: 'De match is intussen gewijzigd. Vernieuw en probeer opnieuw.' } };
      Object.assign(m, { status: b.status, ondernemingswaarde: b.ondernemingswaarde, fee_pct: b.fee_pct, slagingskans_pct: b.slagingskans_pct, rev: m.rev + 1 });
      const ev = m.ondernemingswaarde, pct = m.fee_pct, kans = m.slagingskans_pct;
      m.financien = ev === null || pct === null ? { succesfee: null, potentieel: null, verwacht: null } : { succesfee: ev * pct / 100, potentieel: ev * pct / 100, verwacht: kans === null ? null : ev * pct / 100 * kans / 100 };
      return { json: { ok: true, match: m } };
    }
    if (r.pad === '/gebruikers/crm/organisaties' && r.method === 'GET') return { json: st.orgs };
    if (r.pad === '/gebruikers/crm/kaart') return { json: { ok: true, relaties: st.kaart || st.orgs.map((o) => ({ id: o.id, naam: o.naam, plaats: o.plaats, rol: { koop: false, verkoop: false }, vestigingen: [] })) } };
    if (r.pad === '/gebruikers/crm/bezoek/context') return { json: { ok: true, gebruiker: { id: 'u1', naam: 'Synth Adviseur', kantoor_id: 'k1' }, lijsten: { gesprek_type: ['Kennismaking', 'Intake'], perspectief: ['Potentiële verkoper'], resultaat: ['Positief'], vervolgactie: ['Terugbellen'] }, crm_eigenaren: [{ id: 'u1', naam: 'Synth Adviseur' }], eigenaren: [{ id: 'u1', naam: 'Synth Adviseur' }], trajecten: [], concepten: [], kans_fasen: ['nieuw'], transcriptie: { beschikbaar: false }, ai: false } };
    if (r.pad === '/gebruikers/crm/bezoek/concept') return { json: { ok: true } };
    if (r.pad === '/gebruikers/crm/bezoek/briefing/org1') return { json: { ok: true, gesprekken: [], open_taken: [], kansen: [], contactpersonen: [] } };
    if (r.pad === '/gebruikers/crm/organisaties/org1') return { json: { organisatie: st.orgs[0], contactpersonen: [], activiteiten: [], opportunities: [] } };
    if (r.pad === '/gebruikers/crm/bezoek' && r.method === 'POST') { st.posts.push(['bezoek', b]); return { json: { ok: true, nieuw: true, bezoek: { id: 'b1' }, acties: [] } }; }
    if (r.pad === '/gebruikers/crm/bezoek/overzicht') return { json: { ok: true, maand: { verslagen: 0, acties: 0 }, recent: [], open_taken: 0, taken: [] } };
    if (r.pad === '/adviseur/koopmandaten') return { json: { ok: true, koopmandaten: [] } };
    if (r.pad === '/mna/werkruimte/overleg') return { json: { ok: true, mandaten: [], acties: [], overleggen: [], scope: 'eigen' } };
    if (r.pad === '/mna/werkruimte/mijn-acties') return { json: { ok: true, acties: [] } };
    if (r.pad.startsWith('/mna/werkruimte/')) return { json: { ok: true } };
    if (r.pad.startsWith('/gebruikers/crm/')) return { json: { ok: true, items: [], taken: [] } };
    return null;
  };
  return { st, api };
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
async function onderschep(context, baseURL, api) {
  const extern = [], fouten = [], tegels = [];
  const origin = new URL(baseURL).origin;
  const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, x-gebruiker-token', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' };
  await context.route('**/*', async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    if (u.origin === STAGING) {
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const r = await api({ method: req.method(), pad: u.pathname, headers: req.headers(), body: req.postData() });
      return route.fulfill({ status: (r && r.status) || (r ? 200 : 404), headers: cors, contentType: 'application/json', body: JSON.stringify(r ? r.json : { error: 'fixture: onbekend' }) });
    }
    // PDOK-kaarttegels (besluit 04-12 punt 2): nagebootst met een lege afbeelding en apart geteld; nooit echt opgehaald.
    if (u.hostname === 'service.pdok.nl') { tegels.push(u.pathname + u.search); return route.fulfill({ status: 200, contentType: 'image/png', body: PNG }); }
    extern.push(u.origin + u.pathname);
    return route.abort();
  });
  return { extern, fouten, tegels };
}
async function start(page, context, baseURL) {
  const be = backend();
  const net = await onderschep(context, baseURL, be.api);
  page.on('pageerror', (e) => net.fouten.push(String(e) + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' ')));
  await page.goto('/adv.html?worker=' + W);
  await page.fill('#l-e', 'adviseur@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  await tab(page, 'Notities (privé)');
  await expect(page.locator('.wr-titel').first()).toHaveText('Notities (privé)');
  return { be, net };
}
// Cockpit stap 6: de persoonlijke onderdelen zijn menu-items in Mijn werkruimte (geen tabbalk meer). Op een smal scherm
// is de groep mogelijk ingeklapt: dan eerst de groep openen.
async function tab(page, t) {
  if (!(await page.locator('.wr-wissel-aan', { hasText: 'Mijn werkruimte' }).count())) await page.locator('.wr-wissel-knop', { hasText: 'Mijn werkruimte' }).click();
  const k = page.locator('.wr-nav-knop', { hasText: t });
  if (!(await k.isVisible())) await page.locator('details.wr-groep', { has: k }).locator('summary').click();
  await k.click();
}
const geenHorizontaalScrollen = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('mijn cockpit: notitie toevoegen en omzetten naar een actie in de bestaande lijst', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await expect(page.locator('.wr-nav-actief')).toHaveText('Notities (privé)');
  await expect(page.locator('.wr-wissel-aan')).toHaveText('Mijn werkruimte');
  await expect(page.locator('body')).toContainText('Nog geen notities.');
  const f = page.locator('form[onsubmit*="psNotitieOpslaan"]');
  await f.locator('input[name="titel"]').fill('Huurcontract nalopen');
  await f.locator('textarea[name="tekst"]').fill('Privé aantekening, fictief.');
  await f.locator('select[name="prioriteit"]').selectOption('hoog');
  await f.locator('input[name="deadline"]').fill('2026-12-20');
  await f.locator('select[name="traject_id"]').selectOption('MASYN019');
  await f.locator('select[name="organisatie_id"]').selectOption('org1');
  await f.locator('button[type="submit"]').click();
  await expect(page.locator('.ps-notitie')).toContainText('Huurcontract nalopen');
  await expect(page.locator('.ps-notitie')).toContainText('Mandaat: Synth Verkoop BV');
  const post = be.st.posts.find((p) => p[0] === 'notitie')[1];
  expect(post).toMatchObject({ titel: 'Huurcontract nalopen', prioriteit: 'hoog', deadline: '2026-12-20', traject_id: 'MASYN019', organisatie_id: 'org1' });
  expect(typeof post.idem).toBe('string');
  await page.locator('button', { hasText: 'Maak er een actie van' }).click();
  await expect(page.locator('.ps-notitie')).toContainText('Actie in het OHW-overleg');
  await expect(page.locator('body')).toContainText('je ziet hem ook bij Mijn acties');
  expect(be.st.posts.filter((p) => p[0] === 'naar-actie').length).toBe(1);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('gespreksscript: vragen beheren en antwoorden komen in het bezoekverslag', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await tab(page, 'Gespreksscript');
  await expect(page.locator('body')).toContainText('Nog geen vragen.');
  await page.locator('button', { hasText: '+ Vraag' }).click();
  await page.locator('.ps-vraag input').nth(0).fill('Wat is de aanleiding om te verkopen?');
  await page.locator('button', { hasText: '+ Vraag' }).click();
  await page.locator('.ps-vraag input').nth(1).fill('Welk tijdpad heb je voor ogen?');
  await page.locator('button', { hasText: 'Gespreksscript opslaan' }).click();
  await expect(page.locator('.wr-melding', { hasText: 'Gespreksscript opgeslagen.' })).toBeVisible();
  expect(be.st.posts.find((p) => p[0] === 'script')[1]).toEqual({ vragen: ['Wat is de aanleiding om te verkopen?', 'Welk tijdpad heb je voor ogen?'], rev: 0 });
  // Bezoekverslag vanaf het dashboard: de vragen staan erin, het antwoord komt in de verslagtekst.
  await page.locator('.wr-nav-knop', { hasText: 'Vandaag' }).click();
  await page.getByTestId('ck-gesprek').click();
  await expect(page.locator('#bv-overlay')).toContainText('Wat is de aanleiding om te verkopen?');
  await page.locator('#bv-zoek').fill('Fictief Kantoor Utr');
  await page.locator('#bv-orglijst .bv-keuze', { hasText: 'Fictief Kantoor Utrecht' }).click();
  await page.locator('#bv-overlay .bv-knop', { hasText: 'Kennismaking' }).click();
  await page.locator('#bv-tekst').fill('Goed gesprek, fictief.');
  await page.locator('#bv-sc-v1').fill('Pensioen over twee jaar.');
  await expect(page.locator('#bv-overlay .bv-knop', { hasText: 'Kennismaking' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#bv-overlay .bv-opslaan').click();
  await page.waitForTimeout(500);
  await expect.poll(() => be.st.posts.filter((p) => p[0] === 'bezoek').length).toBe(1);
  const tekst = be.st.posts.find((p) => p[0] === 'bezoek')[1].tekst;
  expect(tekst).toBe('Goed gesprek, fictief.\n\nGespreksscript\nWat is de aanleiding om te verkopen?\nPensioen over twee jaar.');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('mijn opbrengst en fee/kans per match (met overnemen voor het mandaat via de bestaande route)', async ({ page, context, baseURL }) => {
  const { be, net } = await start(page, context, baseURL);
  await tab(page, 'Mijn opbrengst');
  await expect(page.locator('body')).toContainText('geen verdeelsleutel');
  await expect(page.locator('.wr-tabel')).toContainText('Synth Verkoop BV');
  await expect(page.locator('body')).toContainText('€ 45.000');
  await tab(page, 'Matching');
  await expect(page.locator('.wr-tabel')).toContainText('Synth Koper Alfa');
  await expect(page.locator('.wr-tabel')).toContainText('€ 45.000');
  await page.locator('#ps-tw-k1').fill('3000000');
  await page.locator('#ps-kans-k1').fill('40');
  await page.locator('button', { hasText: 'Opslaan' }).click();
  await expect(page.locator('.wr-tabel')).toContainText('€ 65.000');
  await expect(page.locator('.wr-tabel')).toContainText('€ 29.000');
  expect(be.st.posts.find((p) => p[0] === 'match')[1]).toEqual({ traject_id: 'MASYN019', kandidaat_id: 'k1', transactiewaarde: 3000000, kans_pct: 40, rev: 0 });
  await page.locator('button', { hasText: 'Gebruik voor het mandaat' }).click();
  expect(be.st.posts.filter((p) => p[0] === 'fee').length).toBe(0); // eerst bevestigen
  await page.locator('button', { hasText: 'Bevestigen' }).click();
  await expect(page.locator('body')).toContainText('De verwachting van het mandaat is bijgewerkt');
  expect(be.st.posts.find((p) => p[0] === 'fee')[1]).toEqual({ traject_id: 'MASYN019', rev: 3, transactiewaarde: 3000000, kans_pct: 40, verwacht_closing: '2027-06', toelichting: 'synthetisch' });
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// UX-5 (10-12-2026): interactieve kaart. Punten tellen inclusief clusters (een cluster draagt het aantal als tekst).
async function aantalPunten(page, soort) {
  return page.evaluate((s) => [...document.querySelectorAll('#ps-map-punten .ps-pt')].reduce((n, b) => n + (b.classList.contains('ps-mk-cluster') ? (s ? 0 : Number(b.textContent)) : (!s || b.dataset.soort === s ? 1 : 0)), 0), soort || '');
}
const zoom = (page) => page.locator('#ps-map').evaluate((e) => Number(e.dataset.zoom));
test('landkaart: plaats bij benadering, onbekende plaats niet geraden, zoomen en verschuiven, alleen PDOK-kaarttegels', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  await tab(page, 'Landkaart');
  await expect(page.locator('#ps-map')).toBeVisible();
  await expect.poll(() => aantalPunten(page)).toBe(2);
  expect(await aantalPunten(page, 'exact')).toBe(0);
  await page.locator('summary', { hasText: 'Zonder adres of bekende plaats (2)' }).click();
  await expect(page.locator('body')).toContainText('Nergenshuizen staat niet in de plaatsenlijst');
  await page.locator('label', { hasText: 'Potentiële matches tonen' }).locator('input').check();
  await expect.poll(() => aantalPunten(page)).toBe(3);
  // Kaart en lijst staan naast elkaar (desktop) en tonen dezelfde selectie.
  const k = await page.locator('#ps-map').boundingBox(), l = await page.locator('.ps-kaart-rechts').boundingBox();
  expect(l.x).toBeGreaterThan(k.x + k.width - 5);
  const lijst = page.locator('[data-testid=ps-kaart-lijst] tbody tr');
  const alle = await lijst.count();
  expect(alle).toBeGreaterThan(1);
  await page.locator('[data-testid=ps-kaart-zoek]').fill('Nergenshuizen');
  await page.locator('[data-testid=ps-kaart-zoek]').press('Enter');
  await expect(lijst).toHaveCount(1);
  await expect(lijst.first()).toContainText('nee');
  await page.locator('[data-testid=ps-kaart-zoek]').fill('');
  await page.locator('[data-testid=ps-kaart-zoek]').press('Enter');
  await expect(lijst).toHaveCount(alle);
  // Zoomen: knoppen, muiswiel en trackpad (knijpen = ctrl+wiel); verschuiven met slepen.
  const z0 = await zoom(page);
  await page.locator('[data-testid=ps-kaart-in]').click();
  expect(await zoom(page)).toBe(z0 + 1);
  await page.locator('[data-testid=ps-kaart-uit]').click();
  expect(await zoom(page)).toBe(z0);
  const mid = { x: k.x + k.width / 2, y: k.y + k.height / 2 };
  await page.mouse.move(mid.x, mid.y);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => zoom(page)).toBe(z0 + 1);
  await page.locator('#ps-map').dispatchEvent('wheel', { deltaY: 40, ctrlKey: true, clientX: mid.x, clientY: mid.y, deltaMode: 0 });
  await expect.poll(() => zoom(page)).toBe(z0);
  const tegel = async () => page.locator('#ps-map-tegels img').first().evaluate((e) => e.style.left + e.style.top + e.src);
  const voor = await tegel();
  await page.mouse.move(mid.x - 60, mid.y - 40); await page.mouse.down(); await page.mouse.move(mid.x + 60, mid.y + 40, { steps: 5 }); await page.mouse.up();
  expect(await tegel()).not.toBe(voor);
  // Kaartpunt: kaartje met acties.
  await page.locator('.ps-pt[data-soort=benaderd]').first().click();
  await expect(page.locator('[data-testid=ps-kaartje]')).toContainText('Fictief Kantoor');
  await expect(page.locator('[data-testid=ps-kaart-open]')).toBeVisible();
  expect(net.tegels.length).toBeGreaterThan(0);
  expect(net.tegels.every((t) => /^\/brt\/achtergrondkaart\/wmts\/v2_0\/standaard\/EPSG:3857\/\d+\/\d+\/\d+\.png$/.test(t))).toBe(true);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
function kaartBackend() {
  const be = backend();
  be.st.kaart = [
    { id: 'o1', naam: 'Fictief Verkoper BV', plaats: 'Utrecht', rol: { verkoop: true, koop: false }, profiel: { omzet_min: 1500000, omzet_max: 2000000, medewerkers: 20, diensten: 'Samenstel en fiscaal', sector: 'accountancy', verkoopprofiel: true, koopprofiel: false }, vestigingen: [
      { id: 'v1', omschrijving: 'Hoofdkantoor', postcode: '1234AB', huisnummer: 10, toevoeging: '', plaats: 'Utrecht', lat: 52.09, lon: 5.12, geo_status: 'gevonden', geo_weergave: 'Synthstraat 10' },
      { id: 'v2', omschrijving: 'Nevenvestiging', postcode: '3456CD', huisnummer: 7, toevoeging: '', plaats: '', lat: null, lon: null, geo_status: 'meerdere', geo_weergave: '' }] },
    { id: 'o2', naam: 'Fictief Koper BV', plaats: 'Maastricht', rol: { verkoop: false, koop: true }, profiel: { omzet_min: 4000000, omzet_max: null, medewerkers: 45, diensten: 'Accountancy en salaris', sector: 'accountancy', verkoopprofiel: false, koopprofiel: true }, vestigingen: [
      { id: 'v3', omschrijving: '', postcode: '6211AA', huisnummer: 1, toevoeging: '', plaats: 'Maastricht', lat: 50.85, lon: 5.69, geo_status: 'gevonden', geo_weergave: '' }] },
    { id: 'o3', naam: 'Fictief Zonder Adres', plaats: 'Zwolle', rol: { verkoop: false, koop: false }, profiel: { omzet_min: null, omzet_max: null, medewerkers: null, diensten: '', sector: '', verkoopprofiel: false, koopprofiel: false }, vestigingen: [] },
    { id: 'o4', naam: 'Fictief Venlo BV', plaats: 'Venlo', rol: { verkoop: true, koop: true }, profiel: { omzet_min: 800000, omzet_max: 900000, medewerkers: 9, diensten: 'Fiscaal advies', sector: 'accountancy', verkoopprofiel: true, koopprofiel: false }, vestigingen: [] }];
  return be;
}
async function kaartStart(page, context, baseURL, be) {
  const net = await onderschep(context, baseURL, be.api);
  page.on('pageerror', (e) => net.fouten.push(String(e)));
  await page.goto('/adv.html?worker=' + W);
  await page.fill('#l-e', 'adviseur@voorbeeld.invalid');
  await page.fill('#l-w', 'synthetisch-wachtwoord');
  await page.click('#l-btn');
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 15000 });
  await tab(page, 'Landkaart');
  await expect(page.locator('#ps-map')).toBeVisible();
  return net;
}
test('landkaart: vestigingen op adres, filter op kans, adres zonder kaartpunt met reden, kaartbeeld blijft na het openen van een relatie', async ({ page, context, baseURL }) => {
  const be = kaartBackend();
  const net = await kaartStart(page, context, baseURL, be);
  await expect.poll(() => aantalPunten(page, 'exact')).toBe(2);
  expect(await aantalPunten(page, 'benaderd')).toBe(2);
  await expect(page.locator('[data-testid=ps-niet-op-kaart]')).toContainText('meerdere adressen mogelijk');
  await page.locator('select[aria-label="Kans"]').selectOption('koop');
  await expect.poll(() => aantalPunten(page, 'exact')).toBe(1);
  await expect(page.locator('.ps-pt[data-soort=exact]')).toHaveAttribute('title', 'Fictief Koper BV');
  await page.locator('select[aria-label="Kans"]').selectOption('verkoop');
  await expect.poll(() => aantalPunten(page, 'exact')).toBe(1);
  await expect(page.locator('.ps-pt[data-soort=exact]')).toHaveAttribute('title', 'Fictief Verkoper BV · Hoofdkantoor · Synthstraat 10');
  await expect(page.locator('.ps-pt.ps-mk-verkoper[data-soort=exact]')).toHaveCount(1);
  // Naam in de lijst: kaart centreert op het punt; klik op het punt toont het kaartje → relatie openen; terug met
  // hetzelfde filter en zoomniveau.
  await page.locator('[data-testid=ps-kaart-lijst] button', { hasText: 'Fictief Verkoper BV' }).click();
  const zVoor = await zoom(page);
  await page.locator('.ps-pt[data-soort=exact]').first().click();
  await expect(page.locator('[data-testid=ps-kaartje]')).toContainText('omzet € 1.500.000 tot € 2.000.000');
  await page.locator('[data-testid=ps-kaart-open]').click();
  await expect(page.locator('.wr-titel')).toHaveText('Mijn relaties');
  await tab(page, 'Landkaart');
  await expect(page.locator('select[aria-label="Kans"]')).toHaveValue('verkoop');
  expect(await zoom(page)).toBe(zVoor);
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
test('KVM-068 Quick Match: soort kantoor (onbekend telt mee), broncoördinaten, overeenkomst, match vastleggen, status en zoekprofiel', async ({ page, context, baseURL }) => {
  const be = kaartBackend();
  be.st.kaart[0].profiel.kantoortype = 'accountantskantoor';
  be.st.kaart[1].profiel.kantoortype = 'administratiekantoor';
  be.st.kaart[3].profiel.kantoortype = 'beide';
  // o3 heeft geen soort kantoor (onbekend) en krijgt coördinaten uit de eigen cockpit (plaatsniveau).
  be.st.kaart[2].vestigingen = [{ id: 'v-bron', omschrijving: '', plaats: 'Zwolle', geo_status: 'bron', geo_weergave: 'Coördinaten uit eigen cockpit', lat: 52.51, lon: 6.09 }];
  const net = await kaartStart(page, context, baseURL, be);
  const lijst = page.locator('[data-testid=ps-kaart-lijst] tbody tr');
  await expect(lijst).toHaveCount(4);
  await expect(lijst.filter({ hasText: 'Fictief Zonder Adres' })).toContainText('plaats');
  await expect(page.locator('[data-testid=ps-niet-op-kaart]')).not.toContainText('Fictief Zonder Adres');
  // Accountantskantoor: accountants + beide + onbekend; administratiekantoor valt af.
  await page.locator('select[aria-label="Soort kantoor"]').selectOption('accountantskantoor');
  await expect(lijst).toHaveCount(3);
  await expect(page.locator('[data-testid=ps-kaart-lijst]')).not.toContainText('Fictief Koper BV');
  await expect(lijst.filter({ hasText: 'Fictief Zonder Adres' })).toContainText('onbekend: soort kantoor');
  await expect(page.locator('[data-testid=ps-kaart-onbekend]')).toContainText('1 met onbekende soort kantoor');
  // Alleen geografie, en type met geografie gecombineerd: Venlo 100 km (Venlo en Maastricht), type accountants → alleen Venlo.
  await page.locator('[data-testid=ps-kaart-ganaar]').fill('Venlo'); await page.locator('[data-testid=ps-kaart-ganaar]').press('Enter');
  await page.locator('select[aria-label="Straal"]').selectOption('100');
  await expect(lijst).toHaveCount(1);
  // Zwolle (soort onbekend) valt buiten de straal en telt dus ook niet mee in de melding over onbekende gegevens.
  await expect(page.locator('[data-testid=ps-kaart-onbekend]')).toHaveCount(0);
  await page.locator('select[aria-label="Soort kantoor"]').selectOption('alle');
  await expect(lijst).toHaveCount(2);
  // Sorteren op overeenkomst: wie aantoonbaar past staat boven wie onbekend is.
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  await page.locator('select[aria-label="Soort kantoor"]').selectOption('accountantskantoor');
  await page.locator('select[aria-label="Sorteren"]').selectOption('overeenkomst');
  await expect(lijst.last()).toContainText('Fictief Zonder Adres');
  await expect(lijst.first()).toContainText('1 van 1');
  // Zoekprofiel bewaren, filters wissen, profiel weer kiezen.
  await page.locator('[data-testid=ps-zp-naam]').fill('Accountants overeenkomst');
  await page.locator('[data-testid=ps-zp-bewaar]').click();
  await expect(page.locator('body')).toContainText('Zoekprofiel "Accountants overeenkomst" bewaard');
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  await expect(lijst).toHaveCount(4);
  await page.locator('[data-testid=ps-zp-kies]').selectOption('Accountants overeenkomst');
  await expect(lijst).toHaveCount(3);
  await expect(page.locator('select[aria-label="Sorteren"]')).toHaveValue('overeenkomst');
  await expect(page.locator('[data-testid=ps-kaart-print]')).toBeVisible();
  // Match vastleggen vanuit het kaartpunt, zonder mandaat: Venlo is verkoper, Fictief Koper BV koper.
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  await page.locator('[data-testid=ps-kaart-lijst] button', { hasText: 'Fictief Venlo BV' }).click();
  await page.locator('[data-testid=ps-qm-nieuw] select[name=ander]').selectOption('o2');
  await page.locator('[data-testid=ps-qm-nieuw] button[type=submit]').click();
  await expect(page.locator('body')).toContainText('Potentiële match vastgelegd: Fictief Koper BV en Fictief Venlo BV');
  const qm = be.st.posts.filter((x) => x[0] === 'qm');
  expect(qm.length).toBe(1);
  expect(qm[0][1]).toEqual({ koper_org_id: 'o2', verkoper_org_id: 'o4' });
  await page.locator('[data-testid=ps-qm-nieuw] select[name=ander]').selectOption('o2');
  await page.locator('[data-testid=ps-qm-nieuw] button[type=submit]').click();
  await expect(page.locator('body')).toContainText('stond al in je bewaarde matches (Potentiële match)');
  // Matching: status en bedragen, fee berekend door de server; potentieel is nog geen interesse.
  await tab(page, 'Matching');
  const rij = page.locator('[data-testid=ps-qm-rij]');
  await expect(rij).toHaveCount(1);
  await expect(rij).toContainText('Fictief Koper BV');
  await expect(rij.locator('select[aria-label=Status]')).toHaveValue('potentieel');
  await expect(page.locator('body')).toContainText('Een potentiële match is nog geen geïnteresseerde partij');
  await rij.locator('select[aria-label=Status]').selectOption('interesse');
  await rij.locator('input[aria-label=Ondernemingswaarde]').fill('2000000');
  await rij.locator('input[aria-label=Fee]').fill('5');
  await rij.locator('input[aria-label=Kans]').fill('40');
  await rij.locator('button', { hasText: 'Opslaan' }).click();
  await expect(page.locator('body')).toContainText('Match bijgewerkt.');
  await expect(rij).toContainText('100.000');
  await expect(page.locator('[data-testid=ps-qm-totaal]')).toContainText('40.000');
  expect(be.st.posts.filter((x) => x[0] === 'qm-wijzig')[0][1]).toEqual({ rev: 1, status: 'interesse', ondernemingswaarde: 2000000, fee_pct: 5, slagingskans_pct: 40 });
  // Gelijktijdige wijziging (409): eigen invoer blijft staan, overige velden tonen de actuele versie; opnieuw opslaan lukt.
  be.st.qm[0].rev = 7; be.st.qm[0].slagingskans_pct = 60;
  await rij.locator('input[aria-label=Ondernemingswaarde]').fill('2500000');
  await rij.locator('button', { hasText: 'Opslaan' }).click();
  await expect(page.locator('body')).toContainText('De match is intussen gewijzigd. Wat jij hebt aangepast staat er nog');
  await expect(rij.locator('input[aria-label=Ondernemingswaarde]')).toHaveValue('2500000');
  await expect(rij.locator('input[aria-label=Kans]')).toHaveValue('60');
  await rij.locator('button', { hasText: 'Opslaan' }).click();
  await expect(page.locator('body')).toContainText('Match bijgewerkt.');
  expect(be.st.qm[0]).toMatchObject({ ondernemingswaarde: 2500000, slagingskans_pct: 60, rev: 8 });
  await expect(rij.locator('input[aria-label=Ondernemingswaarde]')).toHaveValue('2500000');
  // Vanuit de match: koper op de longlist van een verkoopmandaat (bestaande route) en verwijderen met bevestiging.
  await rij.locator('select[aria-label=Verkoopmandaat]').selectOption('MASYN019');
  await rij.locator('button', { hasText: 'Koppelen' }).click();
  await expect(page.locator('body')).toContainText('Fictief Koper BV staat op de longlist van Synth Verkoop BV');
  expect(be.st.posts.filter((x) => x[0] === 'kandidaat')[0][1]).toMatchObject({ naam: 'Fictief Koper BV', idem: 'kaart-o2' });
  await page.locator('[data-testid=ps-qm-rij] button', { hasText: 'Verwijderen' }).click();
  await page.locator('[data-testid=ps-qm-rij] button', { hasText: 'Definitief verwijderen' }).click();
  await expect(page.locator('[data-testid=ps-qm-leeg]')).toBeVisible();
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});
test('landkaart: commerciële filters, ga naar gebied, straal, clustering en acties vanuit het kaartpunt', async ({ page, context, baseURL }) => {
  const be = kaartBackend();
  be.st.kaart.push({ id: 'o5', naam: 'Fictief Amersfoort BV', plaats: 'Amersfoort', rol: { verkoop: false, koop: true }, profiel: { omzet_min: 1200000, omzet_max: 1300000, medewerkers: 12, diensten: 'Accountancy', sector: 'accountancy', verkoopprofiel: false, koopprofiel: true }, vestigingen: [] });
  const net = await kaartStart(page, context, baseURL, be);
  const lijst = page.locator('[data-testid=ps-kaart-lijst] tbody tr');
  await expect(lijst).toHaveCount(5);
  // Omzet en medewerkers (KVM-068, opdracht Marcel 17-12-2026): een ontbrekend gegeven sluit niet uit, maar staat als onbekend
  // bij de relatie (niets geraden).
  await page.locator('[data-testid=ps-kf-omzetMin]').fill('1000000'); await page.locator('[data-testid=ps-kf-omzetMin]').press('Enter');
  await expect(lijst).toHaveCount(4);
  await expect(page.locator('[data-testid=ps-kaart-onbekend]')).toContainText('1 met onbekende omzet');
  await expect(lijst.filter({ hasText: 'Fictief Zonder Adres' })).toContainText('onbekend: omzet');
  await page.locator('[data-testid=ps-kf-mwMax]').fill('30'); await page.locator('[data-testid=ps-kf-mwMax]').press('Enter');
  await expect(lijst).toHaveCount(3);
  await expect(lijst.filter({ hasText: 'Fictief Zonder Adres' })).toContainText('onbekend: omzet, medewerkers');
  await expect(page.locator('[data-testid=ps-kaart-lijst]')).not.toContainText('Fictief Koper BV');
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  await expect(lijst).toHaveCount(5);
  await page.locator('[data-testid=ps-kf-dienst]').fill('fiscaal'); await page.locator('[data-testid=ps-kf-dienst]').press('Enter');
  await expect(lijst).toHaveCount(2);
  await page.locator('select[aria-label="Profiel"]').selectOption('koop');
  await expect(lijst).toHaveCount(0);
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  // Ga naar een plaats en straal 50 km: alleen relaties binnen de straal, met afstand; cirkel op de kaart.
  await page.locator('[data-testid=ps-kaart-ganaar]').fill('Venlo'); await page.locator('[data-testid=ps-kaart-ganaar]').press('Enter');
  await page.locator('select[aria-label="Straal"]').selectOption('50');
  await expect(page.locator('[data-testid=ps-kaart-straal]')).toContainText('50 km rond Venlo');
  await expect(lijst).toHaveCount(1);
  await expect(lijst.first()).toContainText('0 km');
  await expect(page.locator('[data-testid=ps-kaart-straalcirkel]')).toHaveCount(1);
  await page.locator('select[aria-label="Straal"]').selectOption('100');
  await expect(lijst).toHaveCount(2);
  await page.locator('button', { hasText: 'Filters wissen' }).click();
  // Provincie: kaart zoomt in.
  const zNl = await zoom(page);
  await page.locator('[data-testid=ps-kaart-ganaar]').fill('Provincie Limburg'); await page.locator('[data-testid=ps-kaart-ganaar]').press('Enter');
  await expect.poll(() => zoom(page)).toBeGreaterThan(zNl);
  // Clustering: uitzoomen tot het minimum voegt punten samen; klik op een cluster zoomt in.
  for (let i = 0; i < 12; i++) await page.locator('[data-testid=ps-kaart-uit]').click();
  await expect(page.locator('[data-testid=ps-kaart-cluster]').first()).toBeVisible();
  const zMin = await zoom(page);
  await page.locator('[data-testid=ps-kaart-cluster]').first().click();
  await expect.poll(() => zoom(page)).toBeGreaterThan(zMin);
  // Acties vanuit het kaartpunt: match maken (bestaande longlistroute van het mandaat) en gesprek vastleggen.
  await page.locator('[data-testid=ps-kaart-fit]').click();
  await page.locator('[data-testid=ps-kaart-lijst] button', { hasText: 'Fictief Venlo BV' }).click();
  await expect(page.locator('[data-testid=ps-kaartje]')).toContainText('omzet € 800.000 tot € 900.000');
  await page.locator('[data-testid=ps-kaart-match] select').selectOption('MASYN019');
  await page.locator('[data-testid=ps-kaart-match] button[type=submit]').click();
  await expect(page.locator('body')).toContainText('Fictief Venlo BV staat op de longlist van Synth Verkoop BV');
  const k = be.st.posts.filter((x) => x[0] === 'kandidaat');
  expect(k.length).toBe(1);
  expect(k[0][1]).toMatchObject({ code: 'TSYN0019', naam: 'Fictief Venlo BV', plaats: 'Venlo', bron: 'handmatig', idem: 'kaart-o4' });
  expect(k[0][2]).toBe('TSYN0019');
  await page.locator('[data-testid=ps-kaart-lijst] button', { hasText: 'Fictief Venlo BV' }).click();
  await page.locator('[data-testid=ps-kaart-gesprek]').click();
  await expect(page.locator('body')).toContainText('Fictief Venlo BV');
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

test('telefoonbreedte 390 px: alle tabbladen zonder horizontaal scrollen', async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { net } = await start(page, context, baseURL);
  for (const t of ['Notities (privé)', 'Gespreksscript', 'Mijn opbrengst', 'Matching', 'Landkaart']) {
    await tab(page, t);
    await expect(page.locator('.wr-nav-actief')).toHaveText(t);
    await expect(page.locator('.wr-titel').first()).toHaveText(t);
    await page.waitForTimeout(150);
    await geenHorizontaalScrollen(page);
  }
  expect(net.fouten).toEqual([]);
  expect(net.extern).toEqual([]);
});

// UX-4 (09-12-2026): matching als werkplek: status per match, filter met aantallen, + Actie via het bestaande actieformulier.
test('matching: status en filter, kandidaten in het dossier, + Actie vult het actieformulier op Vandaag', async ({ page, context, baseURL }) => {
  const { net } = await start(page, context, baseURL);
  await page.route('**/mna/werkruimte/overleg', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, actor: { id: 'u1' }, gebruikers: [{ id: 'u1', naam: 'Synth Adviseur' }], cfg: {}, mandaten: [{ id: 'MASYN019', naam: 'Synth Verkoop BV', acties: [], notities: [], besluiten: [] }] }) }));
  await tab(page, 'Matching');
  await expect(page.locator('tr.ps-match[data-status=voorgesteld]')).toHaveCount(1);
  await expect(page.locator('[data-match-status=voorgesteld]')).toHaveText('Voorgesteld (1)');
  await page.locator('[data-match-status=afgewezen]').click();
  await expect(page.locator('body')).toContainText('Geen matches met deze status.');
  await page.locator('[data-match-status=alle]').click();
  await expect(page.locator('button', { hasText: 'Kandidaten in het dossier' })).toHaveCount(1);
  await page.locator('tr.ps-match button', { hasText: '+ Actie' }).click();
  await expect(page.locator('[data-testid=ck-actie-form] input[name=titel]')).toHaveValue('Opvolgen: Synth Koper Alfa');
  await expect(page.locator('[data-testid=ck-actie-form] select[name=traject]')).toHaveValue('MASYN019');
  // Handmatig sluiten en opnieuw openen: geen oude voorinvulling.
  await page.locator('[data-testid=ck-actie]').click();
  await page.locator('[data-testid=ck-actie]').click();
  await expect(page.locator('[data-testid=ck-actie-form] input[name=titel]')).toHaveValue('');
  expect(net.fouten).toEqual([]);
});
