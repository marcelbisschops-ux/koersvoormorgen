// KVM-068 Quick Match in een echte browser tegen een LOKALE backend (zie tests/LOKALE-TESTOMGEVING.md): relaties met soort kantoor
// en broncoördinaten, filteren (onbekend telt mee), match vastleggen, status en bedragen, rechten van een consultant, mobiel en
// printweergave. Raakt staging en productie niet en verstuurt niets. Uitsluitend synthetische gegevens.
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
    if (u.origin === 'https://service.pdok.nl' && /^\/brt\/achtergrondkaart\//.test(u.pathname)) return r.abort(); // kaarttegels (bedoeld, geen gegevens); hier afgebroken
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
  // ── Synthetisch kantoor: eigenaar (team) en consultant (alleen eigen relaties) ──
  const WW = 'Keten068!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Quick Match BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const E = await mk('Synth Eigenaar', 'e'), C = await mk('Synth Consultant', 'c');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${E.id}'`)[0].kantoor_id;
  sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', crm_toegang='eigen' WHERE id='${C.id}'`);
  ck('relatiemodule aan', (await api('POST', '/mna/admin/kantoren/' + K + '/module', { admin: true, body: { module_id: 'crm', enabled: true } })).status === 200);
  const login = async (u) => (await api('POST', '/adviseur/trajecten', { body: { email: u.email, wachtwoord: WW } })).json.sessie_token;
  const tE = await login(E), tC = await login(C), H = (t) => ({ 'x-gebruiker-token': t });
  // Relaties via de gewone routes: twee met soort kantoor, één onbekend met coördinaten uit de eigen cockpit (geen adres).
  const rel = async (naam, plaats, profiel, ves) => {
    const o = (await api('POST', '/gebruikers/crm/organisaties/resolve', { headers: H(tE), body: { naam, plaats, negeer_suggesties: true } })).json.organisatie;
    if (profiel) await api('POST', '/gebruikers/crm/organisaties/' + o.id + '/profiel', { headers: H(tE), body: { rev: 0, profiel } });
    if (ves) await api('POST', '/gebruikers/crm/organisaties/' + o.id + '/vestigingen', { headers: H(tE), body: ves });
    return o.id;
  };
  const oV = await rel('Synth Verkoop Accountants', 'Utrecht', { kantoortype: 'accountantskantoor', omzet_min: 900000, omzet_max: 1100000, medewerkers: 9 });
  const oA = await rel('Synth Administratie Koper', 'Amersfoort', { kantoortype: 'administratiekantoor', omzet_min: 3000000, medewerkers: 30 });
  const oO = await rel('Synth Onbekend Kantoor', 'Zwolle', null, { idem: 'keten068-bron', plaats: 'Zwolle', bron_lat: 52.51, bron_lon: 6.09 });
  ck('broncoördinaten vastgelegd als bron (plaatsniveau)', sql(`SELECT geo_status g, lat FROM crm_vestigingen WHERE organisatie_id='${oO}'`).every((r) => r.g === 'bron' && r.lat === 52.51));
  ck('ongeldig kantoortype geweigerd', (await api('POST', '/gebruikers/crm/organisaties/' + oO + '/profiel', { headers: H(tE), body: { rev: 0, profiel: { kantoortype: 'notaris' } } })).status === 400);

  // ── Eigenaar in de browser: Landkaart → Quick Match ──
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const nav = (p, t) => p.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }).click();
  const e = await inlog(E);
  await nav(e, 'Landkaart'); const lijst = e.locator('[data-testid=ps-kaart-lijst] tbody tr'); await lijst.first().waitFor();
  ck('drie relaties op de kaartlijst', await lijst.count() === 3, await lijst.count());
  ck('relatie met broncoördinaten staat op de kaart (plaats), niet bij "niet op de kaart"', /plaats/.test(await lijst.filter({ hasText: 'Synth Onbekend Kantoor' }).innerText()) && !(await e.locator('[data-testid=ps-niet-op-kaart]').count()));
  await e.locator('select[aria-label="Soort kantoor"]').selectOption('accountantskantoor');
  await e.waitForFunction(() => document.querySelectorAll('[data-testid=ps-kaart-lijst] tbody tr').length === 2);
  ck('soort accountantskantoor: administratiekantoor valt af, onbekend blijft met aanduiding', /onbekend: soort kantoor/.test(await lijst.filter({ hasText: 'Synth Onbekend Kantoor' }).innerText()) && !(await lijst.filter({ hasText: 'Synth Administratie Koper' }).count()));
  await e.locator('[data-testid=ps-kaart-ganaar]').fill('Utrecht'); await e.locator('[data-testid=ps-kaart-ganaar]').press('Enter');
  await e.locator('select[aria-label="Straal"]').selectOption('25'); await e.waitForFunction(() => document.querySelectorAll('[data-testid=ps-kaart-lijst] tbody tr').length === 1);
  ck('type en geografie gecombineerd: alleen Utrecht binnen 25 km', /Synth Verkoop Accountants/.test(await lijst.first().innerText()));
  await foto(e, '1-quick-match-filter');
  await e.locator('button', { hasText: 'Filters wissen' }).click(); await e.waitForFunction(() => document.querySelectorAll('[data-testid=ps-kaart-lijst] tbody tr').length === 3);
  await e.locator('[data-testid=ps-kaart-lijst] button', { hasText: 'Synth Verkoop Accountants' }).click();
  await e.locator('[data-testid=ps-qm-nieuw] select[name=ander]').selectOption(oA); await e.locator('[data-testid=ps-qm-nieuw] button[type=submit]').click();
  await e.getByText('Potentiële match vastgelegd').waitFor();
  const rij0 = sql(`SELECT * FROM crm_matches WHERE kantoor_id='${K}'`);
  ck('match opgeslagen: koper administratie, verkoper accountants, status potentieel, eigenaar = adviseur', rij0.length === 1 && rij0[0].koper_org_id === oA && rij0[0].verkoper_org_id === oV && rij0[0].status === 'potentieel' && rij0[0].eigenaar_gebruiker_id === E.id, JSON.stringify(rij0));
  await e.locator('[data-testid=ps-qm-nieuw] select[name=ander]').selectOption(oA); await e.locator('[data-testid=ps-qm-nieuw] button[type=submit]').click(); await e.getByText('stond al in je bewaarde matches').waitFor();
  ck('nogmaals vastleggen: geen dubbel record', sql(`SELECT COUNT(*) n FROM crm_matches WHERE kantoor_id='${K}'`)[0].n === 1);
  // ── Matching: status en bedragen ──
  await nav(e, 'Matching'); const rij = e.getByTestId('ps-qm-rij'); await rij.waitFor();
  await rij.locator('select[aria-label=Status]').selectOption('interesse'); await rij.locator('input[aria-label=Ondernemingswaarde]').fill('2000000'); await rij.locator('input[aria-label=Fee]').fill('5'); await rij.locator('input[aria-label=Kans]').fill('40');
  await rij.getByRole('button', { name: 'Opslaan' }).click(); await e.getByText('Match bijgewerkt.').waitFor();
  const rij1 = sql(`SELECT status, ondernemingswaarde ev, fee_pct, slagingskans_pct k, rev FROM crm_matches WHERE kantoor_id='${K}'`)[0];
  ck('status en bedragen in de database', rij1.status === 'interesse' && rij1.ev === 2000000 && rij1.fee_pct === 5 && rij1.k === 40 && rij1.rev === 2, JSON.stringify(rij1));
  ck('fee door de server berekend: potentieel € 100.000, verwacht € 40.000', /100\.000/.test(await rij.innerText()) && /40\.000/.test(await e.getByTestId('ps-qm-totaal').innerText()));
  await foto(e, '2-bewaarde-matches');
  // ── Rechten: de consultant (eigen relaties) ziet en wijzigt de match niet ──
  const id = rij0[0].id;
  ck('consultant ziet de match niet', (await api('GET', '/gebruikers/crm/matches', { headers: H(tC) })).json.matches.length === 0);
  ck('consultant kan de match niet wijzigen of verwijderen', (await api('POST', '/gebruikers/crm/matches/' + id, { headers: H(tC), body: { rev: 2, status: 'afgewezen' } })).status === 404 && (await api('POST', '/gebruikers/crm/matches/' + id + '/verwijderen', { headers: H(tC), body: {} })).status === 404);
  ck('consultant kan geen match maken met relaties van een ander', (await api('POST', '/gebruikers/crm/matches', { headers: H(tC), body: { koper_org_id: oA, verkoper_org_id: oV } })).status === 404);
  // ── Mobiel en printen ──
  const mob = await inlog(E, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await nav(mob, 'Matching').catch(() => {});
  await mob.evaluate(() => psToon('matches')); await mob.getByTestId('ps-qm-rij').waitFor();
  ck('mobiel: geen horizontale scroll van de pagina', await mob.evaluate(() => document.documentElement.scrollWidth <= 391), await mob.evaluate(() => document.documentElement.scrollWidth));
  await foto(mob, '3-mobiel-matches');
  await e.emulateMedia({ media: 'print' }); ck('printweergave verbergt menu en knoppen', await e.evaluate(() => getComputedStyle(document.querySelector('.wr-nav')).display === 'none')); await e.emulateMedia({ media: 'screen' });
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('KVM-068 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
