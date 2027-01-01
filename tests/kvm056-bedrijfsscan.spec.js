// KVM-056/KVM-057: volledige bezoekersreis door de publieke bedrijfsscan, in een echte browser, zonder inlog.
// Al het verkeer naar de backend wordt hier onderschept: geen AI-kosten, geen opslag en geen communicatie.
import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const SECTOREN = ['accountancy', 'itsoftware', 'mkb', 'verhuizingen', 'zorg'];
let server, basis;

test.beforeAll(async () => {
  server = http.createServer((q, a) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    a.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  basis = 'http://127.0.0.1:' + server.address().port;
});
test.afterAll(() => server.close());

const CONFIG = { beschikbaar: true, basisconfig: { regulier: { versie: 't', curve_punten: [[100000, 4], [1000000, 6]], kwaliteit_gewicht_min: 1, kwaliteit_gewicht_max: 1, kwaliteit_dimensie_gewichten: {}, dealbreaker_regels: [] } },
  marktfactoren: [], marktconfig: { versie: 't', gewicht_per_sleutel: {}, max_correctie: 1, ondergrens_eindmultiple: 1, bovengrens_eindmultiple: 12 } };

async function open(page, { aiStatus = 200, aiBody = { text: '## Scorekaart en samenvatting\nTestrapport <b>x</b>.' } } = {}) {
  const log = { verkeer: [], fouten: [], dialogen: [] };
  page.on('pageerror', (e) => log.fouten.push(String(e)));
  page.on('dialog', (d) => { log.dialogen.push(d.message()); d.dismiss(); });
  await page.route((u) => !u.href.startsWith(basis), async (route) => {
    const r = route.request(); const u = new URL(r.url());
    if (u.host === 'cdnjs.cloudflare.com') return route.fulfill({ contentType: 'text/javascript', body: 'window.Chart=function(){}' });
    const json = (b, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(b) });
    if (r.method() === 'OPTIONS') return json({});
    log.verkeer.push({ host: u.host, pad: u.pathname, methode: r.method(), body: r.postData() ? JSON.parse(r.postData()) : null });
    if (u.pathname === '/ai') return json(aiBody, aiStatus);
    if (u.pathname === '/benchmarks') return json([]);
    if (u.pathname === '/waardering/config') return json(CONFIG);
    if (u.pathname === '/group/join') return json({ scan_id: 'SCANTEST0001', overall: 50 });
    if (u.pathname === '/rapport/save') return json({ ok: true, id: 'RAPPORTTST' });
    if (u.pathname === '/rapport/check') return json({ blocked: false });
    return json({ ok: true });
  });
  await page.goto(basis + '/bedrijfsscan-start.html');
  return log;
}
async function profiel(page, sector, extra = {}) {
  if (sector === 'accountancy') await page.selectOption('#f-kantoortype', 'accountantskantoor');
  else await page.fill('#f-kantoortype', 'groothandel');
  const v = { naam: 'Fictief "Test" & Zn', fte: '12', omzet: '1.500.000', ebitda: '15%', recurring: '62,5', ...extra };
  for (const [k, w] of Object.entries(v)) await page.fill('#f-' + k, w);
  await page.selectOption('#f-ambitie', 'Verkoop');
}
async function beantwoord(page, n) {
  const kaarten = page.locator('.q-card'); const aantal = await kaarten.count(); const gegeven = {};
  for (let i = 0; i < aantal; i++) {
    const k = kaarten.nth(i); const id = await k.getAttribute('data-vraag'); const w = ((n + i) % 5) + 1;
    if (await k.locator('select').count()) { const o = await k.locator('option').count(); const x = Math.min(w, o - 1); await k.locator('select').selectOption(String(x)); gegeven[id] = x; }
    else { await k.locator('.l-btn').nth(w - 1).click(); gegeven[id] = w; }
  }
  return gegeven;
}
const inBeeld = (page, sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });

for (const sector of SECTOREN) {
  test(`volledige reis van landingspagina tot rapport: ${sector}`, async ({ page }) => {
    test.setTimeout(90000);
    const log = await open(page);
    await page.goto(basis + '/bedrijfsscan.html');
    await page.locator('a[href$="bedrijfsscan-start.html"]').first().click();
    await page.locator(`.sector-pick[data-sector="${sector}"]`).click();
    await page.click('#start-knop');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await profiel(page, sector);
    await page.click('#start-scan');
    const gegeven = {}; let n = 0;
    const totaal = await page.evaluate(() => SECTIONS.length);
    for (; n < totaal; n++) {
      expect(await page.evaluate(() => ST.section)).toBe(n);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      Object.assign(gegeven, await beantwoord(page, n));
      await page.click('#next-btn');
    }
    await expect(page.locator('#ai-out')).toContainText('Testrapport <b>x</b>');
    // Onafhankelijke narekening van de scores: gemiddelde van de antwoorden, omgekeerde vragen gespiegeld.
    const r = await page.evaluate(() => ({ scores: ST.scores, secties: SECTIONS.map((s) => ({ id: s.id, v: s.questions.map((q) => q.id) })), om: [...REVERSE], overall: overall(ST.scores), top: ST.scenarios[0].score, sc: ST.scenarios.map((x) => x.score) }));
    for (const s of r.secties) {
      const som = s.v.reduce((a, q) => a + (r.om.includes(q) ? 6 - gegeven[q] : gegeven[q]), 0);
      expect(r.scores[s.id], s.id).toBe(Math.round((som / (s.v.length * 5)) * 100));
    }
    const w = Object.values(r.scores);
    expect(r.overall).toBe(Math.round(w.reduce((a, b) => a + b, 0) / w.length));
    expect(r.sc).toEqual([...r.sc].sort((a, b) => b - a));
    await expect(page.locator('.score-big')).toHaveText(String(r.overall));
    await expect(page.locator('#app')).toContainText('€1.500.000');
    await expect(page.locator('#app')).toContainText('Fictief "Test" & Zn');
    await expect(page.locator('#app')).toContainText('RAPPORTTST', { timeout: 8000 });
    // KVM-057: geen waardering in de openbare scan (ook niet bij accountancy): geen modelconfiguratie, geen bedrag of multiple.
    const prompt = log.verkeer.find((x) => x.pad === '/ai').body.messages[0].content;
    expect(prompt).toContain('€225.000 absoluut');
    expect(prompt).toContain('De bedrijfsscan geeft geen waardering');
    expect(prompt).not.toMatch(/€970\.000|multiple \d|indicatief €/);
    expect(log.verkeer.filter((x) => x.pad.startsWith('/waardering'))).toEqual([]);
    expect(await page.locator('#app').innerText()).not.toMatch(/€970\.000|\d,\dx\b/);
    expect(log.verkeer.filter((x) => x.pad === '/ai')).toHaveLength(1);
    // Geen communicatie: het terugbelverzoek (mail) en de feedback worden nooit vanzelf verstuurd.
    expect([...new Set(log.verkeer.map((x) => x.pad))].filter((p) => !['/pageview', '/ai', '/benchmarks', '/waardering/config', '/waardering/resultaat', '/group/join', '/rapport/save'].includes(p))).toEqual([]);
    expect([...new Set(log.verkeer.map((x) => x.host))]).toEqual(['kantoorinzicht-staging.marcel-bisschops.workers.dev']);
    expect(log.fouten).toEqual([]); expect(log.dialogen).toEqual([]);
  });
}

test('vastloper: ontbrekend type onderneming wordt genoemd en staat in beeld', async ({ page }) => {
  const log = await open(page);
  await page.click('#start-knop');
  await expect(page.locator('#sector-nudge')).toBeVisible();
  await page.click('.sector-pick[data-sector="mkb"]'); await page.click('#start-knop');
  expect(await inBeeld(page, '#f-kantoortype')).toBe(true);
  await profiel(page, 'mkb'); await page.fill('#f-kantoortype', '');
  await page.click('#start-scan');
  await expect(page.locator('#f-kantoortype-fout')).toContainText('type onderneming');
  expect(await inBeeld(page, '#f-kantoortype')).toBe(true);
  await expect(page.locator('#f-kantoortype')).toBeFocused();
  await page.fill('#f-omzet', '1,2 mln'); await page.press('#f-omzet', 'Tab'); await expect(page.locator('#f-omzet')).toHaveValue('1.200.000');
  await page.fill('#f-kantoortype', 'bakkerij'); await page.click('#start-scan');
  await expect(page.locator('.q-card').first()).toBeVisible();
  expect(log.dialogen).toEqual([]);
});

test('validatie van bedragen en percentages: lezen of weigeren, nooit gokken', async ({ page }) => {
  await open(page);
  const u = await page.evaluate(() => ({
    goed: ['1500000', '1.500.000', '€ 1.500.000,00', '1.500.000,-', '1 500 000', '1,500,000', '1,5 miljoen', '1.5 mln'].map(leesBedrag), klein: leesBedrag('750.000'),
    fout: ['1,5 mijl', '1-5', '1.50.000', '-5', 'abc', ''].map(leesBedrag),
    pct: [leesPercentage('15%', -1000, 100), leesPercentage('12,5', -1000, 100), leesPercentage('-8', -1000, 100), leesPercentage('101', 0, 100), leesPercentage('-1', 0, 100), leesPercentage('x', 0, 100)] }));
  expect(u.goed).toEqual(Array(8).fill(1500000)); expect(u.klein).toBe(750000); expect(u.fout).toEqual(Array(6).fill(null));
  expect(u.pct).toEqual([15, 12.5, -8, null, null, null]);
});

test('vorige, volgende, open vragen en behoud van invoer na verversen', async ({ page }) => {
  const log = await open(page);
  await page.click('.sector-pick[data-sector="zorg"]'); await page.click('#start-knop');
  await profiel(page, 'zorg'); await page.click('#start-scan');
  await page.click('#next-btn');
  await expect(page.locator('#vraag-fout')).toBeVisible();
  expect(await page.evaluate(() => ST.section)).toBe(0);
  const a = await beantwoord(page, 2); await page.click('#next-btn');
  await page.locator('.l-btn').nth(1).click();
  await page.reload();
  expect(await page.evaluate(() => [ST.screen, ST.section, Object.keys(ST.answers).length])).toEqual(['questions', 1, Object.keys(a).length + 1]);
  await page.click('.p-step[data-stap="0"]'); expect(await page.evaluate(() => ST.section)).toBe(0);
  await page.click('.p-step[data-stap="1"]'); await expect(page.locator('.p-step[data-stap="5"]')).toBeDisabled();
  await page.click('#prev-btn');
  expect(await page.evaluate(() => ST.answers)).toMatchObject(a);
  await expect(page.locator('.q-card.answered')).toHaveCount(Object.keys(a).length);
  await page.click('#prev-btn');
  await expect(page.locator('#f-naam')).toHaveValue('Fictief "Test" & Zn');
  await page.click('#back-intro'); await page.click('.sector-pick[data-sector="zorg"]');
  expect(await page.evaluate(() => Object.keys(ST.answers).length)).toBe(Object.keys(a).length + 1);
  expect(log.verkeer).toEqual([]); // niets verlaat de browser vóór het rapport
});

test('AI niet beschikbaar: de bezoeker ziet de echte reden en houdt zijn scores', async ({ page }) => {
  const tekst = 'De AI-analyse is vandaag niet meer beschikbaar.';
  await open(page, { aiStatus: 429, aiBody: { error: tekst } });
  await page.click('.sector-pick[data-sector="mkb"]'); await page.click('#start-knop');
  await profiel(page, 'mkb'); await page.click('#start-scan');
  const totaal = await page.evaluate(() => SECTIONS.length);
  for (let i = 0; i < totaal; i++) { await beantwoord(page, i); await page.click('#next-btn'); }
  await expect(page.locator('#ai-out')).toContainText(tekst);
  await expect(page.locator('.score-big')).toBeVisible();
});

test('groepsdashboard voert gegevens van andere deelnemers nooit als code uit', async ({ page }) => {
  const log = await open(page);
  await page.evaluate(() => {
    const x = '<img src=x onerror="window.__xss=1">';
    ST.groupData = { group: { id: 'ABCDEF', name: x, dashboard_public: 1 }, cumulative: {}, offices: [{ name: x, fte: x, revenue: '1000000', ebitda: x, recurring: x, ambitie: x, top_scenario: x, overall: 50, scores: {} }], _aiTekst: 'x' };
    toonScherm('dashboard'); toonKantoorDetail(0);
  });
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => [window.__xss, document.querySelectorAll('img[src=x]').length])).toEqual([undefined, 0]);
  expect(log.fouten).toEqual([]);
});

test('kop en voet zijn gelijk aan de rest van de website', () => {
  const deel = (f, re) => fs.readFileSync(path.join(ROOT, f), 'utf8').match(re)[0];
  for (const re of [/<header class="nav">[\s\S]*?<\/header>/, /<footer class="foot">[\s\S]*?<\/footer>/]) expect(deel('bedrijfsscan-start.html', re)).toBe(deel('bedrijfsscan.html', re));
});

test('resultaat: matrixlabel bij het punt klopt en geen accountancynorm bij mkb', async ({ page }) => {
  await open(page);
  for (const [x, y, label] of [[90, 90, 'Sterk platform'], [20, 90, 'Groei mogelijk'], [90, 20, 'Stabiel'], [20, 20, 'Kwetsbaar']]) {
    const r = await page.evaluate(([x, y]) => {
      setScanSector('mkb'); ST.scores = Object.fromEntries(SECTIONS.map((s) => [s.id, 50])); Object.assign(ST.scores, { strategisch: x, it: x, commercieel: x, financieel: y, partner: y });
      ST.scenarios = rankScenarios(ST.scores); ST.profile = { ...ST.profile, naam: 'x', ebitda: '15', recurring: '40' }; toonScherm('results');
      const svg = document.querySelector('.matrix-body svg'); const c = [...svg.querySelectorAll('circle')].pop(); const px = +c.getAttribute('cx'), py = +c.getAttribute('cy');
      const l = [...svg.querySelectorAll('text')].slice(0, 4).sort((a, b) => Math.hypot(a.getAttribute('x') - px, a.getAttribute('y') - py) - Math.hypot(b.getAttribute('x') - px, b.getAttribute('y') - py))[0];
      return { l: l.textContent, actief: document.querySelector('.q-item.active .q-iname').textContent, tekst: document.getElementById('app').textContent };
    }, [x, y]);
    expect(r.l).toBe(label); expect(r.actief).toContain(label); expect(r.tekst).not.toContain('17-22%');
  }
});

test('accountancynormen: nergens buiten accountancy, binnen accountancy alleen indicatief', async ({ page }) => {
  for (const sector of SECTOREN) {
    const log = await open(page);
    const scherm = await page.evaluate(async (sector) => {
      setScanSector(sector); ST._sectorGekozen = true; ST.answers = {};
      SECTIONS.forEach((s) => s.questions.forEach((q) => { ST.answers[q.id] = 2; }));
      ST.profile = { ...ST.profile, naam: 'x', kantoorType: 'test', fte: '10', omzet: '900000', ebitda: '8', recurring: '30', ambitie: 'Verkoop', software: 'Excel' };
      ST.scores = calcScores(); ST.scenarios = rankScenarios(ST.scores); ST.openScenario = 'pe-ready-maken'; ST.screen = 'results'; render(); await generateAI();
      return document.getElementById('app').innerText;
    }, sector);
    const prompt = log.verkeer.filter((v) => v.pad === '/ai').pop().body.messages[0].content;
    for (const [waar, tekst] of [['AI-opdracht', prompt], ['scherm', scherm]]) expect(tekst, sector + ' ' + waar).not.toMatch(/20-30%|25-35%|circa 70%|>70%|boven ~8%|onder de 5%|van 15%|indicatieve referentie/i);
    if (sector === 'accountancy') {
      // /benchmarks is hier leeg: geen terugvalcijfer voor omzet/fte en geen namen van externe bronnen.
      for (const tekst of [prompt, scherm]) expect(tekst).not.toMatch(/Brookz|Dealsuite|Full Finance|Novak|Simplicate/i);
      expect(await page.content()).not.toMatch(/Brookz|Dealsuite|Full Finance|Novak|Simplicate/);
    } else {
      for (const [waar, tekst] of [['AI-opdracht', prompt], ['scherm', scherm]]) expect(tekst, sector + ' ' + waar).not.toMatch(/20-30%|17-22%|25-35%|70%|PE-norm|PE-kopers|Lage EBITDA|Lage vaste omzet|RODE VLAG|accountingsoftware|Churn <5%|referentie/i);
      const vragen = await page.evaluate(() => SECTIONS.flatMap((s) => s.questions.map((q) => q.q)));
      for (const q of vragen) expect(prompt, sector).toContain('- ' + q + ' Antwoord: ');
    }
    expect(log.fouten).toEqual([]); await page.unrouteAll(); page.removeAllListeners();
  }
});

for (const [naam, breedte, hoogte] of [['desktop', 1440, 900], ['mobiel', 390, 844]]) {
  test(`geen zijwaartse scroll en bruikbare knoppen op ${naam}`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: hoogte });
    await open(page);
    const past = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await past();
    await page.click('.sector-pick[data-sector="accountancy"]'); await page.click('#start-knop'); await past();
    await profiel(page, 'accountancy'); await page.click('#start-scan'); await past();
    const totaal = await page.evaluate(() => SECTIONS.length);
    for (let i = 0; i < totaal; i++) { await beantwoord(page, i); await page.click('#next-btn'); }
    await expect(page.locator('#ai-out')).toContainText('Testrapport'); await past();
  });
}

test('positief geformuleerde stellingen tellen niet meer omgekeerd', async ({ page }) => {
  await open(page);
  for (const sector of SECTOREN) {
    const r = await page.evaluate((sector) => {
      setScanSector(sector);
      const uit = {};
      for (const w of [5, 1]) {
        ST.answers = {}; SECTIONS.forEach((s) => s.questions.forEach((q) => { ST.answers[q.id] = REVERSE.has(q.id) ? 6 - w : w; }));
        uit[w] = calcScores();
      }
      return { uit, omgekeerd: [...REVERSE] };
    }, sector);
    expect(r.omgekeerd, sector).toEqual(sector === 'verhuizingen' ? ['ai1', 'p2'] : ['ai1']);
    // Alles optimaal geeft 100, alles slecht 20, in ieder van de zeven onderdelen.
    for (const id of ZEVEN) { expect(r.uit[5][id], sector + ' ' + id).toBe(100); expect(r.uit[1][id], sector + ' ' + id).toBe(20); }
  }
});

const ZEVEN = ['financieel', 'commercieel', 'partner', 'compliance', 'it', 'juridisch', 'strategisch'];

test('zeven onderdelen per sector, elk even zwaar, met alle eerdere stellingen en de zes nieuwe', async ({ page }) => {
  await open(page);
  for (const sector of SECTOREN) {
    const r = await page.evaluate((sector) => {
      setScanSector(sector);
      const nu = SECTIONS_BY_SECTOR[sector], oud = SECTIONS_OUD[sector];
      const ids = (l) => l.flatMap((s) => s.questions.map((q) => q.id));
      const scores = Object.fromEntries(nu.map((s) => [s.id, 40])); scores.compliance = 100;
      return { nu: nu.map((s) => s.id), ids: ids(nu), oud: ids(oud), overall: overall(scores) };
    }, sector);
    expect(r.nu, sector).toEqual(ZEVEN);
    expect(new Set(r.ids).size, sector).toBe(r.ids.length);
    expect([...r.ids].sort(), sector).toEqual([...r.oud, 'cp1', 'cp2', 'cp3', 'ju1', 'ju2', 'ju3'].sort());
    expect(r.overall, sector).toBe(Math.round((6 * 40 + 100) / 7));
  }
});

test('eerder opgeslagen scores blijven leesbaar in de oude indeling, een nieuwe scan gebruikt zeven onderdelen', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    setScanSector('mkb'); ST._sectorGekozen = true;
    const oud = Object.fromEntries(SECTIONS_OUD.mkb.map((s, i) => [s.id, 41 + i]));
    ST.scores = oud; ST.scenarios = rankScenarios(oud); ST.profile = { ...ST.profile, naam: 'x' }; toonScherm('results');
    const tekst = document.getElementById('app').textContent;
    const uit = { aantal: SECTIONS.length, overall: overall(oud), tekst, labels: SECTIONS_OUD.mkb.map((s) => s.label), radar: kantoorRadar(oud).split('<line').length - 1 };
    toonScherm('intro'); uit.daarna = SECTIONS.length; uit.radarNieuw = kantoorRadar({ financieel: 50 }).split('<line').length - 1;
    return uit;
  });
  expect(r.aantal).toBe(11); expect(r.radar).toBe(11);
  for (const label of r.labels) expect(r.tekst).toContain(label);
  await expect(page.locator('#app')).toContainText('7 onderdelen');
  expect(r.daarna).toBe(7); expect(r.radarNieuw).toBe(7);
});
