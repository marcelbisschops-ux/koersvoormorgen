// KVM-038 besluit 6: browserproef op de echte scanpagina. De AI-aanvraag wordt onderschept (geen echte AI, geen kosten);
// gecontroleerd wordt wat de pagina werkelijk zou versturen en dat namen in het getoonde antwoord lokaal terugkomen.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const POORT = 8797, ROOT = new URL('..', import.meta.url).pathname;
const srv = spawn('node', ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let pass = 0, fail = 0; const ck = (m, c, d) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m + (d !== undefined ? '  ' + String(d).slice(0, 300) : '')); } };
const NAAM = 'Synth Klimaattechniek B.V.', CTX = 'Opvolging Synth Klimaattechniek lastig; bel 06-12345678 of mail eigenaar@synth-klimaat.nl, postcode 5611 AB.';
const verstuurd = [], extern = []; const errors = [];
const browser = await chromium.launch();
try {
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    verstuurd.length = 0;
    const page = await browser.newPage({ viewport: vp });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', async (route) => {
      const u = route.request().url();
      if (u.startsWith('http://localhost:' + POORT)) return route.continue();
      if (/\/ai$/.test(new URL(u).pathname)) {
        const body = route.request().postData() || ''; verstuurd.push(body);
        const tekst = /Deelnemer A/.test(body) ? '## Analyse\nDeelnemer A heeft een sterke vaste omzet.' : '## Scorekaart en samenvatting\nUw bedrijf scoort gemiddeld.';
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: tekst }) });
      }
      if (/\/benchmarks$/.test(u)) return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      extern.push(u); return route.fulfill({ status: 204, body: '' });
    });
    await page.goto('http://localhost:' + POORT + '/bedrijfsscan-start.html');
    await page.waitForFunction(() => typeof generateAI === 'function' && typeof ST === 'object');
    const r = await page.evaluate(async ({ NAAM, CTX }) => {
      setScanSector('mkb');
      const sc = {}; (SECTIONS || []).forEach((s) => { sc[s.id] = 60; }); ST.scores = sc; ST.scenarios = rankScenarios(sc);
      ST.profile = { naam: NAAM, naamAnon: false, saveConsent: false, kantoorType: 'installatiebedrijf', email: 'eigenaar@synth-klimaat.nl', regio: 'Brabant', fte: '14', omzet: '2100000', specialisme: 'warmtepompen voor Synth Klimaattechniek-klanten', doelgroep: 'mkb', software: 'Synthsoft', sbi: '', ambitie: 'verkoop', context: CTX, omzetfte: '', ebitda: '12', recurring: '40' };
      try { await generateAI(); } catch (e) { return 'fout: ' + e.message; }
      const c = document.createElement('div'); document.body.appendChild(c);
      await genereerKantoorAI({ name: NAAM, overall: 64, ebitda: 12, recurring: 40, revenue: 2100000, fte: 14, ambitie: 'verkoop', specialisme: 'installatie', scores: {}, top_scenario: '' }, c);
      const tekst = c.innerText;
      ST.profile = { ...ST.profile, naam: 'AB', omzet: '1000000', specialisme: 'installatie', software: 'eigen pakket', context: 'AB wil groeien met van alles' };
      ST.aiText = null; await generateAI();
      return tekst;
    }, { NAAM, CTX });
    const alles = verstuurd.slice(0, 2).join('\n'), kort = JSON.parse(verstuurd[2] || '{}').messages?.[0]?.content || '';
    const tag = vp.width + 'px: ';
    ck(tag + 'drie AI-aanvragen onderschept (rapport, deelnemer, rapport korte naam)', verstuurd.length === 3, verstuurd.length + ' / ' + r);
    ck(tag + 'bedrijfsnaam niet verstuurd (ook niet zonder rechtsvorm, ook niet in vrije tekst)', !/Synth Klimaattechniek/i.test(alles), alles.match(/.{0,40}Synth Klimaattechniek.{0,40}/i));
    ck(tag + 'e-mail, telefoon, domein en postcode niet verstuurd', !/eigenaar@|06-12345678|synth-klimaat\.nl|5611 AB/.test(alles), alles.match(/.{0,30}(eigenaar@|06-1234|5611).{0,30}/));
    ck(tag + 'zakelijke inhoud wel verstuurd (omzet, FTE, context zonder identificatie)', /2100000|2\.100\.000/.test(alles) && /14/.test(alles) && /Opvolging/.test(alles));
    ck(tag + 'antwoord toont de echte naam weer (lokaal teruggezet)', r.includes(NAAM) && !r.includes('Deelnemer A'), r);
    ck(tag + 'korte naam "AB" niet verstuurd, ook niet in de context', !/(^|[^A-Za-z])AB([^A-Za-z]|$)/.test(kort), kort.match(/.{0,30}AB.{0,30}/));
    ck(tag + 'cijfers en gewone woorden onbeschadigd (1000000, "van alles")', /1000000|1\.000\.000/.test(kort) && /van alles/.test(kort));
    await page.close();
  }
  ck('geen scriptfouten op de pagina', errors.length === 0, errors.join(' | '));
  ck('geen verzoeken naar een AI-aanbieder', !extern.some((u) => /anthropic|claude\.ai/.test(u)), extern.filter((u) => /anthropic/.test(u)).join(','));
} finally { await browser.close(); srv.kill(); }
console.log(`\n${pass} geslaagd, ${fail} gefaald`); process.exit(fail ? 1 : 0);
