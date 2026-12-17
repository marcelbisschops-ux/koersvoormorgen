// Vervolgopdracht 2 Marcel 11-12-2026, punt 2: KVM-036 / ACCEPT-020 tegen de oorspronkelijke acceptatiecriteria op de
// ECHTE staging-backend (geen route-interceptie). Aanvulling op p1-dagelijks-werk.spec.js (dat al traject, document,
// OHW-actie, verwachting, honorarium en pipeline op echte data bewijst; niet herhaald). Hier: budget en realisatie
// handmatig, kerncijfers budget vs realisatie vs jaarforecast, forecast, liquiditeit per maand, scenario 'valt weg' (schrijft
// niets), maandelijkse forecastversie, werkverdeling in kantoorbeheer en een medewerker uitnodigen op een testadres.
// Vers synthetisch adviseursaccount (kantoor-van-één, eigenaar), MFA alleen voor dit stagingaccount uit (tests/lib.mjs,
// weigert productie). Geen communicatie: staging verstuurt niets en alle adressen zijn .invalid. Ruimt alles op.
// Draaien: set -a; . tests/.env.staging.local; set +a; WORKER_URL=https://kantoorinzicht-staging.marcel-bisschops.workers.dev npx playwright test tests/p1-kantoorfinancien.spec.js
import { test, expect } from '@playwright/test';
import fs from 'fs';
import { execFileSync } from 'node:child_process';
import { api, leesAdminKey, WORKER, zetMfaUitVoorTest, verwijderTestGebruiker, d1, ruimTrajectOp } from './lib.mjs';

const ADMIN = leesAdminKey();
if (!/kantoorinzicht-staging\.marcel-bisschops\.workers\.dev$/.test(new URL(WORKER).host)) throw new Error('Alleen tegen staging.');
const WW = 'P1Financien!' + Date.now();
const TN = 'Synth Fin Overname ' + Date.now();
const S = { email: null, gid: null, ok: false };
const RAPPORT = { gestart: new Date().toISOString() };
const maandNu = new Date().toISOString().slice(0, 7);
const tab = (page, naam) => page.getByRole('tab', { name: naam }).click();

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  if (!ADMIN) return;
  S.email = 'p1-financien-' + Date.now() + '@synth-p1.invalid';
  const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth Partner Fin', bedrijf: 'Synth Advies Fin BV', email: S.email } });
  S.gid = uit.json && uit.json.id;
  RAPPORT.uitnodigen = { mail_verzonden: uit.json && uit.json.mail_verzonden, mail_overgeslagen: uit.json && uit.json.mail_overgeslagen };
  if (!S.gid || !uit.json.token) return;
  await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: S.email, wachtwoord: WW } });
  const m = zetMfaUitVoorTest(S.email);
  await api('POST', '/gebruikers/verkoop/' + S.gid, { adminKey: ADMIN, body: { traject_limiet: 5, modules: { traject: true, contracten: true, ai_analyse: true, qa: true, export: true, crm: true } } });
  S.kantoor = (d1("SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "'")[0] || {}).kantoor_id;
  // Relatiemodule (crm) start bewust uit per kantoor (P1-REL-1); alleen voor dit synthetische kantoor aanzetten.
  const crm = S.kantoor ? await api('POST', '/mna/admin/kantoren/' + S.kantoor + '/module', { adminKey: ADMIN, body: { module_id: 'crm', enabled: true } }) : { status: 0 };
  S.ok = m.ok && !!S.kantoor && crm.status === 200;
  if (!S.ok) console.log('setup: mfa ' + m.ok + ', kantoor ' + !!S.kantoor + ', crm ' + crm.status);
});
test.afterAll(async () => {
  fs.mkdirSync('tests/rapporten', { recursive: true });
  fs.writeFileSync('tests/rapporten/p1-kantoorfinancien-' + Date.now() + '.json', JSON.stringify(RAPPORT, null, 2));
  if (!S.gid) return;
  test.setTimeout(600000);
  // Test C nodigt een testcollega uit in hetzelfde synthetische kantoor. Die eerst verwijderen, anders weigert de volledige
  // opruiming terecht (kantoor heeft nog een andere gebruiker) en blijft er testdata staan (17-12-2026).
  for (const c of d1("SELECT id FROM bf_gebruikers WHERE email LIKE 'collega-%@synth-p1.invalid' AND kantoor_id=(SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "')")) await verwijderTestGebruiker(c.id, ADMIN);
  try {
    const uit = execFileSync('node', ['tests/synth-opruimen.mjs', '--db', 'kantoorinzicht-staging', '--gid', String(S.gid)], { encoding: 'utf8', env: { ...process.env, KVM_ADMIN_KEY: ADMIN }, timeout: 600000 });
    console.log('opruimen: ' + uit.trim().split('\n').pop());
  } catch (e) {
    console.log('opruimen volledig mislukt, terugval: ' + String((e.stdout || e.message || '')).trim().split('\n').pop());
    for (const t of d1("SELECT id FROM mna_trajecten WHERE gebruiker_id='" + String(S.gid).replace(/'/g, "''") + "'")) await ruimTrajectOp(t.id, ADMIN);
    console.log('opruimen: ' + JSON.stringify((await verwijderTestGebruiker(S.gid, ADMIN)).json));
  }
});

async function login(page) {
  await page.goto('/adv.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-e').fill(S.email);
  await page.locator('#l-w').fill(WW);
  await page.locator('#l-btn').click();
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 20000 });
}
function bewaak(page) {
  const fouten = [];
  page.on('pageerror', (e) => fouten.push('pageerror ' + String(e.message).slice(0, 160)));
  page.on('response', (r) => { if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + r.request().method() + ' ' + new URL(r.url()).pathname); });
  return fouten;
}

test('A: opdracht met verwachting en honorarium (basis voor forecast)', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = bewaak(page);
  await login(page);
  await page.getByTestId('ck-traject').click();
  for (const sel of ['#n-type', '#n-sector', '#n-structuur', '#n-opdrgever']) {
    const v = await page.locator(sel + ' option').evaluateAll((os) => os.map((o) => o.value).filter(Boolean));
    if (v.length && !(await page.locator(sel).inputValue())) await page.locator(sel).selectOption(v[0]);
  }
  await page.locator('#n-naam').fill(TN);
  await page.locator('#n-contact').fill('Synth Contact');
  await page.locator('#n-email').fill('contact-' + Date.now() + '@synth-p1.invalid');
  const cr = page.waitForResponse((r) => r.url().includes('/adviseur/create') && r.request().method() === 'POST');
  await page.locator('#n-maak').click();
  const crj = await (await cr).json();
  S.tid = crj.code;
  expect(S.tid).toBeTruthy();
  // MAILVERZONDEN-INVALID-1211: testadres wordt niet als verstuurd gemeld.
  RAPPORT.create_uitnodiging = crj.uitnodigingen;
  await expect(page.locator('#n-ok')).toContainText('Aangemaakt');
  await expect(page.locator('#n-ok')).not.toContainText('Uitnodiging verstuurd naar verkoper');
  await page.locator('#n-ann').click();
  // Voorwaarden voor dit traject, dan verwachting en succesfee in het OHW-overleg.
  await page.evaluate(() => wrToon('mtrajecten'));
  await page.getByText(TN).first().click();
  await expect(page.locator('#adv-pvw')).toBeVisible({ timeout: 15000 });
  await page.locator('#adv-pvw-ok').click();
  await expect(page.locator('body')).toContainText('Voorwaarden geaccepteerd', { timeout: 10000 });
  await page.evaluate((id) => wrNaarOverleg(id), S.tid);
  const det = page.locator('.wr-inhoud');
  await expect(det).toContainText(TN, { timeout: 10000 });
  const fee = det.locator('form', { has: page.locator('[name=transactiewaarde]') }).first();
  await fee.locator('[name=transactiewaarde]').fill('3000000');
  await fee.locator('[name=kans_pct]').fill('60');
  const d = new Date(); d.setMonth(d.getMonth() + 3);
  if (await fee.locator('[name=verwacht_closing]').getAttribute('type') === 'month') await fee.locator('[name=verwacht_closing]').fill(d.toISOString().slice(0, 7));
  else await fee.locator('[name=verwacht_closing]').fill(d.toISOString().slice(0, 10));
  await fee.getByRole('button', { name: 'Verwachting opslaan' }).click();
  await page.waitForLoadState('networkidle');
  await det.getByRole('button', { name: /Honoraria tonen/ }).first().click();
  const hon = page.locator('#wr-hon-' + S.tid);
  const hf = hon.locator('form', { has: page.getByRole('button', { name: 'Onderdeel toevoegen' }) });
  await hf.locator('[name=soort]').selectOption('succesfee');
  await hf.locator('[name=grondslag]').selectOption('vast');
  await hf.locator('[name=bedrag]').fill('90000');
  await hf.getByRole('button', { name: 'Onderdeel toevoegen' }).click();
  await expect(hon).toContainText('€ 90.000,00', { timeout: 10000 });
  expect(fouten).toEqual([]);
});

test('B: budget en realisatie handmatig, kerncijfers, forecast, liquiditeit, scenario en forecastversie', async ({ page }) => {
  test.skip(!S.ok || !S.tid, 'setup of stap A mislukt');
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = bewaak(page);
  const posts = [];
  page.on('request', (q) => { if (q.method() === 'POST' && q.url().startsWith(WORKER)) posts.push(new URL(q.url()).pathname); });
  await login(page);
  await page.evaluate(() => wrToon('cockpit'));
  await page.waitForLoadState('networkidle');
  // Budget: opbrengsten en kosten voor de huidige maand.
  await tab(page, 'Budget, import en versies');
  const hm = page.locator('[data-testid=pc-handmatig]');
  await expect(hm).toContainText('Budget en realisatie handmatig invullen');
  await hm.getByLabel('Maand handmatige invoer').fill(maandNu);
  await hm.getByLabel('Opbrengsten ' + maandNu).fill('40000');
  await hm.getByLabel('Kosten ' + maandNu).fill('25000');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('opgeslagen', { timeout: 15000 });
  // Realisatie: omzet en kosten voor dezelfde maand.
  page.once('dialog', (dl) => dl.accept());
  await hm.getByLabel('Soort handmatige invoer').selectOption('realisatie');
  await hm.getByLabel('Maand handmatige invoer').fill(maandNu);
  await hm.getByLabel('Omzet ' + maandNu).fill('35000');
  await hm.getByLabel('Kosten ' + maandNu).fill('22000');
  await hm.getByRole('button', { name: 'Opslaan' }).click();
  await expect(page.locator('#wr-melding-plek')).toContainText('opgeslagen', { timeout: 15000 });
  await page.waitForLoadState('networkidle');
  // Teruglezen uit de database: exact de ingevoerde bedragen, voor dit kantoor.
  RAPPORT.db_reeksen = d1("SELECT * FROM fin_reeks_maand WHERE maand='" + maandNu + "' AND scope_id IN ('kantoor:' || (SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "'), 'gebruiker:" + String(S.gid).replace(/'/g, "''") + "')");
  // Kerncijfers: budget vs realisatie vs jaarforecast.
  await tab(page, 'Overzicht');
  const kern = page.locator('[data-testid=pc-kerncijfers]');
  await expect(kern).toContainText('Opbrengsten');
  await expect(kern).toContainText('€ 40.000');
  await expect(kern).toContainText('€ 35.000');
  await expect(kern).toContainText('€ 25.000');
  await expect(kern).toContainText('€ 22.000');
  RAPPORT.kerncijfers = (await kern.innerText()).slice(0, 900);
  await page.screenshot({ path: 'test-results/p1-fin-kerncijfers.png', fullPage: true });
  // Forecast en liquiditeit: de opdracht telt mee, liquiditeit per maand aanwezig.
  await tab(page, 'Forecast en liquiditeit');
  const fc = page.locator('[data-testid=pc-forecast]');
  await expect(fc).toBeVisible();
  RAPPORT.forecast = (await fc.innerText()).slice(0, 900);
  expect(RAPPORT.forecast).toMatch(/€ 54\.000|€ 90\.000/); // gewogen 60% of ongewogen succesfee
  const lq = page.locator('[data-testid=pc-liquiditeit]');
  await expect(lq).toBeVisible();
  RAPPORT.liquiditeit = (await lq.innerText()).slice(0, 900);
  expect(await page.locator('[data-testid=pc-maanden] tbody tr').count()).toBeGreaterThanOrEqual(12);
  await page.screenshot({ path: 'test-results/p1-fin-forecast.png', fullPage: true });
  // Scenario: de opdracht valt weg, vergelijking zichtbaar, niets weggeschreven, terug naar de basis.
  await tab(page, 'Per opdracht');
  await expect(page.locator('[data-testid=pc-opdrachten]')).toContainText(TN);
  const voorScenario = posts.length;
  await page.getByLabel('Scenario voor ' + TN).selectOption('weg');
  await expect(page.locator('[data-testid=pc-scenario]')).toContainText('Scenario actief', { timeout: 15000 });
  RAPPORT.scenario = (await page.locator('[data-testid=pc-scenario]').innerText()).slice(0, 600);
  await page.screenshot({ path: 'test-results/p1-fin-scenario.png', fullPage: true });
  await page.getByRole('button', { name: 'Terug naar de basis' }).click();
  await expect(page.locator('[data-testid=pc-scenario]')).toHaveCount(0);
  expect(posts.length, 'scenario schrijft niets').toBe(voorScenario);
  // Maandelijkse forecastversie: de eerste raadpleging deze maand is vastgelegd.
  await tab(page, 'Budget, import en versies');
  const vs = page.locator('[data-testid=pc-versies]');
  const mndLabel = new Date(maandNu + '-15').toLocaleDateString('nl-NL', { month: 'short', year: 'numeric' }).replace('.', '');
  await expect(vs).toContainText(mndLabel);
  await expect(vs).toContainText('€ 54.000'); // pipeline gewogen: 60% van de succesfee van € 90.000
  RAPPORT.versies = (await vs.innerText()).slice(0, 600);
  const snap = d1("SELECT COUNT(*) AS n FROM fin_forecast_snapshot WHERE maand='" + maandNu + "' AND scope_id IN ('kantoor:' || (SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "'), 'gebruiker:" + String(S.gid).replace(/'/g, "''") + "')");
  RAPPORT.snapshot_db = snap;
  expect(snap[0] && snap[0].n).toBe(1);
  expect(RAPPORT.db_reeksen.map((r) => r.soort + ':' + r.reeks + ':' + r.bedrag).sort()).toEqual(['budget:kosten:25000', 'budget:opbrengsten:40000', 'realisatie:kosten:22000', 'realisatie:omzet:35000']);
  expect(fouten).toEqual([]);
});

test('C: werkverdeling in kantoorbeheer en medewerker uitnodigen op een testadres', async ({ page }) => {
  test.skip(!S.ok || !S.tid, 'setup of stap A mislukt');
  test.setTimeout(120000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = bewaak(page);
  await login(page);
  await page.evaluate(() => wrToon('kantoor'));
  await expect(page.locator('.wr-titel').first()).toHaveText('Kantoorbeheer', { timeout: 15000 });
  const eigen = page.locator('#wr-medewerkers tr[data-lid="' + S.gid + '"] td');
  await expect(page.locator('#wr-medewerkers thead')).toBeVisible({ timeout: 15000 });
  const kolom = (await page.locator('#wr-medewerkers thead th').allInnerTexts()).findIndex((x) => /^opdrachten$/i.test(x.trim()));
  expect(kolom, 'kolom Opdrachten aanwezig').toBeGreaterThan(0);
  await expect(eigen.nth(kolom)).toHaveText('1'); // één lopende opdracht op naam van de eigenaar (telling op id)
  RAPPORT.werkverdeling = (await page.locator('#wr-medewerkers').innerText()).slice(0, 600);
  const nieuw = page.locator('form.wr-med-nieuw');
  await nieuw.locator('input[name=naam]').fill('Synth Collega Fin');
  await nieuw.locator('input[name=email]').fill('collega-' + Date.now() + '@synth-p1.invalid');
  await nieuw.locator('button[type=submit]').click();
  await expect(page.locator('#wr-melding-plek')).toContainText('testadres; er is geen e-mail verstuurd', { timeout: 15000 });
  await expect(page.locator('#wr-melding-plek')).not.toContainText('Uitnodiging verstuurd aan');
  await expect(page.locator('#wr-medewerkers')).toContainText('Synth Collega Fin', { timeout: 15000 });
  await page.screenshot({ path: 'test-results/p1-fin-kantoorbeheer.png', fullPage: true });
  expect(fouten).toEqual([]);
});
