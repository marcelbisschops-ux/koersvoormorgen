// KVM-041: leadstraject in een echte browser tegen een LOKALE backend (zie tests/LOKALE-TESTOMGEVING.md). Eigenaar stelt de
// bellerrol in en wijst toe → beller legt contact vast, beoordeelt, plant en draagt over → consultant registreert de kans →
// resultaten. Raakt staging en productie niet en verstuurt niets.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8804, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
try {
  // ── Synthetisch kantoor met eigenaar, beller (alleen leads) en consultant (eigen relaties) ──
  const WW = 'Keten041!' + ts, mk = async (naam, code) => { const email = code + ts + '@lokaal.invalid'; const u = (await api('POST', '/gebruikers/uitnodigen', { admin: true, body: { naam, bedrijf: 'Synth Leads BV', email } })).json; if (!u.token) throw new Error('uitnodigen: ' + JSON.stringify(u)); await api('POST', '/gebruikers/activeer', { body: { token: u.token, wachtwoord: WW } }); await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); sql(`UPDATE bf_gebruikers SET mfa=0 WHERE id='${u.id}'`); return { id: u.id, email, naam }; };
  const E = await mk('Synth Eigenaar', 'e'), M = await mk('Synth Miriam', 'm'), C = await mk('Synth Consultant', 'c');
  const K = sql(`SELECT kantoor_id FROM bf_gebruikers WHERE id='${E.id}'`)[0].kantoor_id;
  sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', crm_toegang='eigen' WHERE id='${C.id}'`); sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', crm_toegang='eigen' WHERE id='${M.id}'`);
  ck('relatiemodule aan', (await api('POST', '/mna/admin/kantoren/' + K + '/module', { admin: true, body: { module_id: 'crm', enabled: true } })).status === 200);
  const inlog = async (u, opt) => { const p = await nieuwePagina(opt); await p.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-e', u.email); await p.fill('#l-w', WW); await p.click('#l-btn'); await p.locator('.wr-nav').waitFor(); return p; };
  const nav = (p, t) => p.locator('.wr-nav-knop', { hasText: new RegExp('^' + t + '$') }).click();

  // ── Eigenaar geeft Miriam alleen leadtoegang, registreert en wijst toe ──
  const e = await inlog(E); await nav(e, 'Medewerkers, rechten en modules').catch(() => {}); if (!(await e.locator('.wr-titel', { hasText: 'Kantoorbeheer' }).count())) { await e.locator('.wr-wissel-knop', { hasText: 'Kantoor' }).click(); await nav(e, 'Medewerkers, rechten en modules'); }
  const mr = e.locator('tr', { hasText: 'Synth Miriam' }).first(); await mr.getByRole('button', { name: 'Beheren' }).click();
  await e.locator('.wr-med-beheer select[name=relatietoegang]').selectOption('leads'); await e.locator('.wr-med-beheer button', { hasText: 'Opslaan' }).click(); await e.locator('.wr-groen-bg').waitFor();
  ck('eigenaar zet Miriam op Alleen toegewezen leads', sql(`SELECT crm_toegang t FROM bf_gebruikers WHERE id='${M.id}'`)[0].t === 'leads');
  await nav(e, 'Leads en cold calling'); await e.getByTestId('lead-nieuw').click(); const nf = e.locator('#ld-nieuw');
  for (const [k, v] of [['naam', 'Synth Installatie BV'], ['plaats', 'Utrecht'], ['sector', 'Techniek'], ['bron', 'Bellijst'], ['c_naam', 'Kees Klant'], ['c_telefoon', '030 000 00 00']]) await nf.locator(`[name=${k}]`).fill(v);
  await nf.locator('[name=beller_id]').selectOption({ label: 'Synth Miriam' }); await foto(e, '1-nieuwe-lead'); await nf.getByRole('button', { name: 'Lead opslaan' }).click();
  await e.locator('h1', { hasText: 'Synth Installatie BV' }).waitFor(); ck('lead geregistreerd en toegewezen', /beller: Synth Miriam/.test(await e.locator('.wr-main').innerText()));

  // ── Miriam: alleen leads, contact, beoordelen, afspraak, overdragen ──
  const m = await inlog(M); await m.locator('[data-testid=leads]').waitFor();
  ck('Miriam ziet alleen Mijn leads en Mijn acties en agenda in het menu', JSON.stringify(await m.locator('.wr-nav-knop').allTextContents()) === '["Mijn leads","Mijn acties en agenda"]' && !(await m.locator('.wr-wissel').isVisible()) && !(await m.getByRole('button', { name: /Huisstijl|Kosten/ }).count()), JSON.stringify(await m.locator('.wr-nav-knop').allTextContents()));
  const dicht = await m.evaluate(async () => { const uit = {}; for (const p of ['/gebruikers/crm/organisaties', '/gebruikers/crm/opportunities', '/gebruikers/crm/taken', '/mna/werkruimte/overleg', '/mna/werkruimte/cockpit', '/mna/kantoor/medewerkers', '/gebruikers/mna/lijst', '/mna/persoonlijk/opbrengst', '/mna/koopmandaat/lijst']) uit[p] = (await wrApi('GET', p)).status; return uit; });
  ck('alle andere onderdelen weigeren Miriam ook rechtstreeks', Object.values(dicht).every((s) => [401, 403, 404].includes(s)), JSON.stringify(dicht));
  await foto(m, '2-mijn-leads'); await m.locator('[data-testid=leads] .wr-link').click(); const lc = m.getByTestId('lead-contact'); await lc.waitFor();
  ck('telefoonnummer is aanklikbaar', await m.locator('a[href="tel:0300000000"]').count() === 1);
  await lc.locator('[name=resultaat]').selectOption('geen_gehoor'); await lc.locator('[name=vervolg_datum]').fill(await m.evaluate(() => LD.data.vandaag)); await lc.getByRole('button').click(); await m.getByText('Contact vastgelegd.').waitFor(); await m.getByText('Bellen: Synth Installatie BV').waitFor();
  await m.getByText('Geen gehoor', { exact: true }).locator('visible=true').first().waitFor();
  await lc.locator('[name=resultaat]').selectOption('gesproken'); await lc.locator('[name=notitie]').fill('Wil over twee jaar stoppen.'); await lc.getByRole('button').click(); await m.locator('.wr-tekst', { hasText: 'Wil over twee jaar' }).waitFor(); await foto(m, '3-lead');
  await m.locator('[data-ld-tab=beoordelen]').click(); const bf = m.locator('.wr-paneel form').first(); await bf.locator('[name=klasse]').selectOption('warm'); await bf.locator('[name=gekwalificeerd]').check(); await bf.getByRole('button').click(); await m.locator('.wr-rood-bg').waitFor();
  ck('kwalificeren zonder interesse geweigerd, keuze blijft staan', await bf.locator('[name=klasse]').inputValue() === 'warm' && await bf.locator('[name=gekwalificeerd]').isChecked());
  await bf.locator('[name=interesse]').selectOption('verkopen'); await bf.getByRole('button').click(); await m.getByText('Beoordeling opgeslagen.').waitFor();
  await m.locator('[data-ld-tab=plannen]').click(); const pf = m.locator('.wr-paneel form').first(); await pf.locator('[name=datum]').fill(await m.evaluate(() => LD.data.vandaag)); await pf.locator('[name=tijd]').fill('14:00'); await pf.getByRole('button').click(); await m.getByText('Afspraak 14:00: Synth Installatie BV').waitFor(); ck('afspraak ingepland', true);
  await m.locator('[data-ld-tab=vervolg]').click(); ck('Miriam kan geen kans registreren of toewijzen', !(await m.getByTestId('lead-kans').count()) && !(await m.getByRole('button', { name: 'Toewijzen' }).count())); await foto(m, '4-overdragen');
  const of = m.getByTestId('lead-overdragen'); await of.locator('[name=consultant_id]').selectOption({ label: 'Synth Consultant' }); await of.locator('[name=toelichting]').fill('Graag bellen'); await of.getByRole('button').click(); await m.getByText(/Deze lead is overgedragen aan Synth Consultant/).waitFor();
  ck('na overdracht geen contactgegevens meer', !/Kees Klant|030 000|twee jaar/.test(await m.locator('.wr-main').innerText()));
  await m.getByRole('button', { name: /Terug naar leads/ }).click(); await m.getByText('Geen leads met dit filter.').waitFor();
  await m.locator('.kd-tab', { hasText: 'Mijn resultaten' }).click(); const act = m.getByTestId('ld-activiteit'); await act.waitFor();
  ck('resultaten kloppen: 1 lead, 2 pogingen, 1 gesprek, 1 afspraak', JSON.stringify((await act.locator('tbody td').allInnerTexts()).slice(1, 5).map(Number)) === '[1,2,1,1]', JSON.stringify(await act.locator('tbody td').allInnerTexts())); await foto(m, '5-resultaten');

  // ── Consultant: opvolgactie, kans, opdracht ──
  const c = await inlog(C); await nav(c, 'Mijn acties en agenda'); await c.getByText('Overgenomen lead opvolgen: Synth Installatie BV').waitFor(); ck('consultant heeft de opvolgactie in de bestaande agenda', true);
  await nav(c, 'Mijn leads'); await c.locator('[data-testid=leads] .wr-link').click(); await c.getByText('Wil over twee jaar stoppen.').waitFor(); ck('consultant ziet gesprek en contactpersoon', /Kees Klant/.test(await c.locator('.wr-main').innerText()));
  await c.locator('[data-ld-tab=vervolg]').click(); const kf = c.getByTestId('lead-kans'); await kf.locator('[name=omschrijving]').fill('Verkoop installatiebedrijf'); await kf.getByRole('button').click(); await c.getByText(/Er loopt een commerciële kans/).waitFor();
  await c.getByRole('button', { name: 'Relatie openen' }).click(); await c.getByText('Verkoop installatiebedrijf').first().waitFor(); ck('kans staat bij de relatie', true); await foto(c, '6-relatie');
  sql(`UPDATE crm_opportunities SET fase='gewonnen' WHERE kantoor_id='${K}'`);

  // ── Eigenaar: overzicht en resultaten; mobiel ──
  await nav(e, 'Leads en cold calling'); await e.locator('.wr-balk select').first().selectOption(''); await e.locator('[data-testid=leads] .wr-label', { hasText: 'Opdracht' }).waitFor(); await e.locator('.kd-tab', { hasText: 'Resultaten' }).click(); const res = e.getByTestId('ld-resultaat'); await res.waitFor();
  ck('resultatentabel heeft een kolom Overgedragen', /overgedragen/i.test(await res.locator('thead').innerText()) && !/onbekend/.test(await res.locator('tbody').innerText()), await res.innerText()); ck('eigenaar ziet van lead naar opdracht 100%', /Synth Miriam[\s\S]*100%/.test(await res.innerText()), await res.innerText()); ck('geen horizontale scroll op desktop', await e.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); await foto(e, '7-resultaten-kantoor');
  await api('POST', '/gebruikers/crm/leads', { headers: { 'x-gebruiker-token': await e.evaluate(() => G.token) }, body: { naam: 'Synth Mobiel BV', beller_id: M.id, idem: 'mobiel-' + ts, contact: { naam: 'Mo Biel', telefoon: '06 00000000' } } });
  const mob = await inlog(M, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await mob.locator('[data-testid=leads] .wr-link').click(); await mob.getByTestId('lead-contact').waitFor();
  ck('mobiel: geen horizontale scroll van de pagina', await mob.evaluate(() => document.documentElement.scrollWidth <= 391), await mob.evaluate(() => document.documentElement.scrollWidth)); await foto(mob, '8-mobiel');
  // ── LEAD-1 grensproeven (besluit Marcel 25-12): alleen eigen acties binnen eigen rol en kantoor ──
  const B2 = await mk('Synth Beller Twee', 'b2'); sql(`UPDATE bf_gebruikers SET kantoor_id='${K}', kantoor_rol='lid', crm_toegang='leads' WHERE id='${B2.id}'`);
  const X = await mk('Synth Ander Kantoor', 'x'); sql(`UPDATE bf_gebruikers SET crm_toegang='leads' WHERE id='${X.id}'`);
  const AID = 'act_' + crypto.randomUUID();
  const L1 = sql(`SELECT l.id, l.organisatie_id o FROM crm_leads l JOIN crm_organisaties g ON g.id=l.organisatie_id WHERE l.kantoor_id='${K}' AND g.naam='Synth Mobiel BV'`)[0];
  sql(`INSERT INTO crm_activiteiten (id,kantoor_id,organisatie_id,type,tekst,taak_status,eigenaar_id,lead_id,gebruiker_id,created_at,updated_at) VALUES ('${AID}','${K}','${L1.o}','taak','Synth grenstaak','open','${M.id}','${L1.id}','${M.id}',${Date.now()},${Date.now()})`);
  const taken = async (u) => { const ip = await nieuwePagina(); await ip.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await ip.fill('#l-e', u.email); await ip.fill('#l-w', WW); await ip.click('#l-btn'); await ip.locator('.wr-nav').waitFor(); const t = await ip.evaluate(() => G.token); const h = { headers: { 'x-gebruiker-token': t } }; const r = await api('GET', '/gebruikers/crm/leads/taken', h); const d = await api('GET', '/gebruikers/crm/leads/' + L1.id, h); await ip.context().close(); return { s: r.status, heeft: JSON.stringify(r.json || {}).includes('Synth grenstaak'), det: d.status }; };
  const eigen = await taken(M), tweede = await taken(B2), ander = await taken(X);
  ck('LEAD-1 beller ziet de eigen actie', eigen.s === 200 && eigen.heeft, JSON.stringify(eigen));
  ck('LEAD-1 andere beller van hetzelfde kantoor ziet haar niet en kan de lead niet openen', !tweede.heeft && [401, 403, 404].includes(tweede.det), JSON.stringify(tweede));
  ck('LEAD-1 beller van een ander kantoor ziet haar niet en kan de lead niet openen', !ander.heeft && [401, 403, 404].includes(ander.det), JSON.stringify(ander));
  const poging = async (u) => { const ip = await nieuwePagina(); await ip.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await ip.fill('#l-e', u.email); await ip.fill('#l-w', WW); await ip.click('#l-btn'); await ip.locator('.wr-nav').waitFor(); const h = { 'x-gebruiker-token': await ip.evaluate(() => G.token) };
    const uit = { lijst: JSON.stringify((await api('GET', '/gebruikers/crm/leads/taken?gebruiker_id=' + M.id + '&eigenaar_id=' + M.id + '&kantoor_id=' + K, { headers: h })).json || {}).includes('Synth grenstaak'),
      afronden: (await api('POST', '/gebruikers/crm/leads/' + L1.id + '/actie/' + AID + '/afronden', { headers: h, body: {} })).status, poging: (await api('POST', '/gebruikers/crm/leads/' + L1.id + '/contactpoging', { headers: h, body: { kanaal: 'telefoon', uitkomst: 'gesproken' } })).status }; await ip.context().close(); return uit; };
  const p2 = await poging(B2), p3 = await poging(X);
  ck('LEAD-1 gemanipuleerde filters tonen geen andermans actie', !p2.lijst && !p3.lijst, JSON.stringify([p2, p3]));
  ck('LEAD-1 andere beller kan de actie niet wijzigen en niets op de lead vastleggen', [p2.afronden, p2.poging, p3.afronden, p3.poging].every((x) => [401, 403, 404, 405].includes(x)) && sql(`SELECT taak_status t FROM crm_activiteiten WHERE id='${AID}'`)[0].t === 'open', JSON.stringify([p2, p3]));
  const eigenKlaar = await (async () => { const ip = await nieuwePagina(); await ip.goto(FE + '/adv.html?worker=' + encodeURIComponent(STAGING)); await ip.fill('#l-e', M.email); await ip.fill('#l-w', WW); await ip.click('#l-btn'); await ip.locator('.wr-nav').waitFor(); const r = await api('POST', '/gebruikers/crm/leads/' + L1.id + '/actie/' + AID + '/afronden', { headers: { 'x-gebruiker-token': await ip.evaluate(() => G.token) }, body: {} }); await ip.context().close(); return r.status; })();
  ck('LEAD-1 positieve controle: de eigen beller kan de eigen actie wel afronden', eigenKlaar === 200, eigenKlaar);
  // ── Uitloggen wist de gegevens ──
  await mob.evaluate(() => doLogout()); ck('na uitloggen geen leadgegevens in het geheugen', await mob.evaluate(() => LD.data === null && LD.det === null));
  ck('geen verzoek buiten de lokale omgeving', extern.length === 0, extern.join(', ')); ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { mis++; console.log('FAIL keten afgebroken: ' + (e && e.stack || e)); }
finally { await browser.close(); server.kill(); console.log('KVM-041 keten: ' + goed + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0); }
