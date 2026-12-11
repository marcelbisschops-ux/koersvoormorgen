// KVM-015 sectie 6/7 (opdracht Marcel 26-11-2026): gegevensextractie en controlescherm in de echte interface op staging.
// Acceptatiecriteria 11-14, 16, 19, 20, 30 (desktop) en 28/29 alleen als mobiele emulatie. Eén echte AI-run (werkregel 40:
// de vraag is of de keten werkt, geen betrouwbaarheidsreeks); de mobiele test speelt die echte respons opnieuw af.
// Synthetisch account (.invalid), MFA alleen voor dit stagingaccount uit, staging verstuurt niets; volledige opruiming.
// Draaien: set -a; . tests/.env.staging.local; set +a; WORKER_URL=https://kantoorinzicht-staging.marcel-bisschops.workers.dev npx playwright test tests/kvm015-extractie.spec.js
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { api, leesAdminKey, WORKER, zetMfaUitVoorTest, d1 } from './lib.mjs';

const ADMIN = leesAdminKey();
if (!/kantoorinzicht-staging\.marcel-bisschops\.workers\.dev$/.test(new URL(WORKER).host)) throw new Error('Alleen tegen staging.');
const WW = 'Kvm015Extr!' + Date.now();
const ORG = 'Synth Kantoor Extractie ' + Date.now().toString(36);
const NOTITIES = 'Goed gesprek gehad met Peter Jansen. Het kantoor heeft ongeveer 1,8 miljoen omzet, 14 medewerkers en twee vestigingen, '
  + 'in Utrecht en Zeist. Peter is 61 en wil binnen twee tot drie jaar stoppen. Zijn compagnon wil waarschijnlijk doorgaan. Ze staan open '
  + 'voor aansluiting bij een grotere partij, mits de eigen identiteit behouden blijft. Over twee weken opnieuw contact opnemen.';
const S = { ok: false };

test.describe.configure({ mode: 'serial' });
test.beforeAll(async () => {
  if (!ADMIN) return;
  S.email = 'kvm015-extr-' + Date.now() + '@synth-kvm015.invalid';
  const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'Synth Adviseur KVM015', bedrijf: 'Synth Advies KVM015 BV', email: S.email } });
  S.gid = uit.json && uit.json.id; if (!S.gid) return;
  await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email: S.email, wachtwoord: WW } });
  const m = zetMfaUitVoorTest(S.email);
  await api('POST', '/gebruikers/verkoop/' + S.gid, { adminKey: ADMIN, body: { traject_limiet: 2, modules: { traject: true, ai_analyse: true, crm: true } } });
  const k = (d1("SELECT kantoor_id FROM bf_gebruikers WHERE id='" + String(S.gid).replace(/'/g, "''") + "'")[0] || {}).kantoor_id;
  for (const mod of ['crm', 'ai_analyse']) await api('POST', '/mna/admin/kantoren/' + k + '/module', { adminKey: ADMIN, body: { module_id: mod, enabled: true } });
  const l = await api('POST', '/adviseur/trajecten', { body: { email: S.email, wachtwoord: WW } });
  S.tok = l.json && l.json.sessie_token;
  const h = { 'x-gebruiker-token': S.tok };
  const o = await api('POST', '/gebruikers/crm/organisaties/resolve', { headers: h, body: { naam: ORG, plaats: 'Utrecht' } });
  S.org = o.json && (o.json.id || (o.json.organisatie && o.json.organisatie.id));
  // Bestaand matchingprofiel: omzet en regio al gevuld, plus een veld dat het bezoekverslag nooit raakt.
  const p = S.org ? await api('POST', '/gebruikers/crm/organisaties/' + S.org + '/profiel', { headers: h, body: { rev: 0, profiel: { omzet_min: 1000000, omzet_max: 1500000, regio: 'Gelderland', biedt: 'verkoop' } } }) : { status: 0 };
  S.ok = m.ok && !!S.tok && !!S.org && p.status === 200;
  if (!S.ok) console.log('setup: mfa ' + m.ok + ', sessie ' + !!S.tok + ', org ' + o.status + ', profiel ' + p.status);
});
test.afterAll(async () => {
  if (!S.gid) return;
  const uit = execFileSync('node', ['tests/synth-opruimen.mjs', '--db', 'kantoorinzicht-staging', '--gid', String(S.gid)], { encoding: 'utf8', env: { ...process.env, KVM_ADMIN_KEY: ADMIN }, timeout: 600000 });
  console.log('opruimen: ' + uit.trim().split('\n').pop());
});

async function login(page) {
  await page.goto('/adv.html?worker=' + encodeURIComponent(WORKER));
  await page.locator('#l-e').fill(S.email);
  await page.locator('#l-w').fill(WW);
  await page.locator('#l-btn').click();
  await expect(page.locator('.wr-nav')).toBeVisible({ timeout: 20000 });
}
async function openMetRelatie(page) {
  await page.getByTestId('ck-gesprek').click();
  await page.locator('#bv-zoek').fill(ORG);
  await page.locator('button.bv-keuze', { hasText: ORG }).first().click();
  await page.locator('#bv-tekst').fill(NOTITIES);
}
// Controle rechtstreeks in de staging-D1: het API-token van de setup vervalt zodra de browser inlogt (één sessie per account).
const profiel = async () => {
  const id = String(S.org).replace(/'/g, "''");
  const o = d1("SELECT profiel_json FROM crm_organisaties WHERE id='" + id + "'")[0] || {};
  return { p: JSON.parse(o.profiel_json || '{}'), act: d1("SELECT tekst FROM crm_activiteiten WHERE organisatie_id='" + id + "'") };
};

test('desktop: echte AI-extractie, controlescherm, bevestigen, verslag en matchingprofiel', async ({ page }) => {
  test.skip(!S.ok, 'setup mislukt');
  test.setTimeout(240000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fouten = [];
  page.on('pageerror', (e) => fouten.push(String(e.message)));
  page.on('response', async (r) => {
    if (r.url().startsWith(WORKER) && r.status() >= 400) fouten.push(r.status() + ' ' + new URL(r.url()).pathname);
    if (r.url().endsWith('/gebruikers/crm/bezoek/voorstel') && r.status() === 200) S.voorstelJson = await r.json().catch(() => null);
  });
  await login(page);
  await openMetRelatie(page);
  await page.getByRole('button', { name: 'Voorstel uit notities' }).click();
  await expect(page.getByTestId('bv-gegeven').first()).toBeVisible({ timeout: 170000 });
  const gegevens = await page.getByTestId('bv-gegeven').allTextContents();
  console.log('gegevens: ' + JSON.stringify(gegevens));
  // 12/13: omzet aanwezig, als indicatief gemarkeerd, met de letterlijke bron
  const omzet = gegevens.find((t) => /^\s*Omzet:/.test(t));
  expect(omzet, 'omzet geëxtraheerd').toBeTruthy();
  expect(omzet).toMatch(/1,8 miljoen/);
  expect(omzet).toMatch(/indicatief/);
  expect(omzet).toMatch(/uit: “[^”]*1,8 miljoen/);
  // 14: niets verzonnen — geen EBITDA, elk bronfragment staat letterlijk in de notities
  expect(gegevens.some((t) => /EBITDA/.test(t))).toBe(false);
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ');
  for (const g of S.voorstelJson.voorstel.gegevens) expect(norm(NOTITIES).includes(norm(g.bron)), 'bron in notities: ' + g.bron).toBe(true);
  // 16: bestaande profielwaarde zichtbaar vóór overname, niets voorgevinkt
  const pv = page.getByTestId('bv-profielvoorstel');
  await expect(pv.filter({ hasText: 'Omzet' })).toContainText('vervangt de huidige waarde 1000000 tot 1500000', { timeout: 15000 });
  await expect(pv.filter({ hasText: 'Medewerkers' })).toContainText('nu leeg');
  expect(await page.locator('.bv-voorstel input[type=checkbox]:checked').count()).toBe(0);
  // Kies: omzet-gegeven in het verslag, alleen medewerkers in het profiel (omzet en regio bewust niet)
  await page.getByTestId('bv-gegeven').filter({ hasText: /^\s*Omzet:/ }).locator('input').check();
  await pv.filter({ hasText: 'Medewerkers' }).locator('input').check();
  await page.getByRole('button', { name: 'Aangevinkte overnemen' }).click();
  await expect(page.locator('#bv-tekst')).toHaveValue(/Gegevens uit dit gesprek:\n- Omzet: [^\n]*1,8 miljoen[^\n]*\(indicatief; uit: “/);
  await page.locator('.field', { has: page.locator('label', { hasText: 'Type gesprek' }) }).locator('button').first().click();
  await page.locator('button.bv-opslaan').click();
  await expect(page.locator('body')).toContainText('Bezoekverslag opgeslagen en matchingprofiel van de relatie bijgewerkt', { timeout: 30000 });
  // 16/20: alleen het gekozen veld gewijzigd; bestaande omzet, regio en overige velden ongemoeid
  const na = await profiel();
  expect(na.p.medewerkers).toBe(14);
  expect(na.p.omzet_min).toBe(1000000);
  expect(na.p.omzet_max).toBe(1500000);
  expect(na.p.regio).toBe('Gelderland');
  expect(na.p.biedt).toBe('verkoop');
  // 19: relatiehistorie bevat het verslag met het gegevensblok
  expect(na.act.some((a) => /Gegevens uit dit gesprek/.test(a.tekst || ''))).toBe(true);
  expect(fouten, fouten.join(' | ')).toEqual([]);
});

test('mobiel (emulatie 375x812): controlescherm bruikbaar met dezelfde echte respons', async ({ page }) => {
  test.skip(!S.ok || !S.voorstelJson, 'geen echte respons uit de vorige test');
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/gebruikers/crm/bezoek/voorstel', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(S.voorstelJson), headers: { 'access-control-allow-origin': '*' } }));
  await login(page);
  await openMetRelatie(page);
  await page.getByRole('button', { name: 'Voorstel uit notities' }).click();
  await expect(page.getByTestId('bv-gegeven').first()).toBeVisible({ timeout: 20000 });
  const breed = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(breed[0], 'geen horizontaal scrollen').toBeLessThanOrEqual(breed[1] + 1);
  // Per regel: niets buiten het scherm of afgeknipt (de modal knipt overloop af, dus de paginabreedte alleen zegt te weinig).
  const over = await page.locator('.bv-voorstel label.bv-vink').evaluateAll((ls) => ls.filter((l) => l.scrollWidth > l.clientWidth + 1 || [...l.querySelectorAll('*')].some((c) => c.getBoundingClientRect().right > window.innerWidth + 1)).map((l) => l.textContent.slice(0, 60)));
  expect(over, 'regels die buiten beeld lopen: ' + over.join(' | ')).toEqual([]);
  const box = await page.getByTestId('bv-gegeven').first().locator('input').boundingBox();
  expect(box && box.x >= 0 && box.x + box.width <= 375).toBe(true);
  await page.locator('.bv-voorstel').scrollIntoViewIfNeeded();
  await page.getByTestId('bv-gegeven').first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'tests/rapporten/kvm015-extractie-mobiel.png' });
  await page.getByRole('button', { name: 'Niet overnemen' }).click();
  await expect(page.getByTestId('bv-gegeven')).toHaveCount(0);
  await expect(page.locator('#bv-tekst')).toHaveValue(NOTITIES);
});
