// ══════════════════════════════════════════════════════════════════
// Koers voor Morgen — End-to-end UI-tests (Deel B, Playwright)
//
// Draait tegen lokale mna.html (static-server op :8799) + de LIVE worker.
// Drie groepen:
//   1. Rekenkern      — pure dealvoorstel-functies, exacte waarden (geen kosten)
//   2. Login & rollen  — eigen tijdelijk testtraject (verkoper + begeleider), foutpad
//   3. Dashboard-gating — module "contracten" uit → documentknoppen vergrendeld
//
// Groep 2 en 3 maken hun eigen testdata via de worker-API en ruimen die aan het
// eind volledig op. Beide vereisen een admin-key (ADMIN_KEY env of --key=);
// anders worden ze overgeslagen. Er wordt GEEN vast demodossier meer gebruikt —
// eerder draaide dit op het De Vries-dossier (UZ24377), maar dat traject is
// niet meer beschikbaar en hoeft niet opnieuw aangemaakt te worden.
// ══════════════════════════════════════════════════════════════════

import { test, expect } from '@playwright/test';
import { api, leesAdminKey, WORKER, accepteerPlatformvoorwaarden, ruimTestTrajectOp, verwijderTestGebruiker, algemeneLimietWacht, verlengTesttijd } from './lib.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';

const ADMIN = leesAdminKey();
const WW = 'TestWachtwoord123!';
// mna.html's eigen WORKER-constante (mna/01-config-sectorprofielen.js) is hardcoded op productie,
// maar ondersteunt al een ?worker=-override in de URL. Zonder deze regel zou een browser-gedreven
// test altijd tegen PRODUCTIE draaien, ongeacht WORKER_URL — dat werd pas ontdekt bij het optuigen
// van tests/run-rolflows.sh (12 sep 2026, werkregel 29): de node-kant (api()) respecteerde
// WORKER_URL al wel, de browser-kant niet. Beide moeten hetzelfde doel raken.
const IS_STANDAARD_PRODUCTIE = WORKER === 'https://kantoorinzicht.marcel-bisschops.workers.dev';

// VOK-versie live uit de bron lezen i.p.v. hardcoden — anders faalt de gating-test stil zodra
// VOK_VERSIE in mna/04 wordt opgehoogd (gebeurd: 1.2 → 1.5, test bleef op 1.2 staan en de
// VOK-popup blokkeerde daardoor het dashboard). Nu volgt de test de bron automatisch.
const VOK_VERSIE = (() => {
  try {
    const src = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'mna', '04-begeleider-dashboard.js'), 'utf8');
    const m = src.match(/VOK_VERSIE\s*=\s*'([^']+)'/);
    return (m && m[1]) || '1.5';
  } catch { return '1.5'; }
})();

async function login(page, code) {
  const url = IS_STANDAARD_PRODUCTIE ? '/mna.html' : ('/mna.html?worker=' + encodeURIComponent(WORKER));
  // N-190 (13-11-2026, na Codex-review): alleen de exacte algemene staginglimiet (zie algemeneLimietWacht in lib.mjs)
  // wordt één keer afgewacht; elke andere 429 (o.a. de inloglimiet) laat de test gewoon falen.
  const bodies = [];
  const let429 = (r) => { if (r.status() === 429 && r.url().startsWith(WORKER)) bodies.push(r.text().then((t) => algemeneLimietWacht(429, r.headers()['retry-after'], t)).catch(() => 0)); };
  page.on('response', let429);
  await page.goto(url);
  await page.locator('#l-code').fill(code);
  await page.locator('#l-btn').click();
  await page.waitForTimeout(1500);
  page.off('response', let429);
  const uitslagen = await Promise.all(bodies);
  const wacht = uitslagen.length && uitslagen.every((w) => w > 0) ? Math.max(...uitslagen) : 0;
  if (wacht) {
    console.log('[login] 429 algemene staginglimiet — eenmalig opnieuw na ' + wacht + ' s (Retry-After)');
    await verlengTesttijd(wacht);
    await page.waitForTimeout(wacht * 1000);
    await page.goto(url);
    await page.locator('#l-code').fill(code);
    await page.locator('#l-btn').click();
  }
}

// Design 2.0 (N-174): de documentkaarten staan bij de begeleider in het eigen Journey-scherm. Open dat scherm
// alleen als Design 2.0 aan staat; in de vorige vormgeving (?ui=1) doet deze helper niets.
// Documentkaarten staan na het laden van de journey in hun eigen (ingeklapte) fase: open die fase vóór een
// zichtbaarheidscontrole, zoals een gebruiker doet. Staat de kaart niet in een fase, dan verandert er niets.
async function toonKaart(page, id) {
  await page.evaluate((id) => { const k = document.getElementById(id); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } }, id);
}
async function naarJourneyBijUi2(page) {
  if (!(await page.evaluate(() => document.documentElement.getAttribute('data-ui') === '2'))) return;
  await page.waitForSelector('#mt-zij [data-mt-naar="journey"]', { timeout: 20000 });
  await page.click('#mt-zij [data-mt-naar="journey"]');
  // Na het laden van de journey staat elke documentkaart in zijn eigen (ingeklapte) fase: open die fase, zoals een gebruiker.
  await page.waitForTimeout(800);
  await page.evaluate(() => { const k = document.getElementById('bg-nda-composer-actie'); const p = k && k.closest('[data-jr-paneel]'); if (p && p.hidden) { const b = document.querySelector('#jr-begeleider [data-jr-fase="' + p.getAttribute('data-jr-paneel') + '"]'); if (b) b.click(); } });
}

// ───────────────────── 1. REKENKERN ─────────────────────
// De dealvoorstel-berekeningen zijn de commerciële kern: één foute wijziging
// hier zet verkeerde bedragen in een echt voorstel. Deze tests draaien de
// pure functies met bekende input en asserten de exacte uitkomst.
test.describe('Rekenkern dealvoorstel', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/mna.html'); });

  test('closing en earn-up exact', async ({ page }) => {
    const r = await page.evaluate(() => dvBerekenClosing({
      ebitdaBewezen: 310000, multipleBasis: 4.5, multipleBovengrens: 5.5,
      ebitdaPrognose: 403000, belangPct: 51
    }));
    expect(r.evBasis).toBe(1395000);            // 310.000 × 4,5
    expect(r.deelKoperBasis).toBe(711450);       // × 51%
    expect(r.evPrognose).toBe(2216500);          // 403.000 × 5,5
    expect(Math.round(r.earnUp)).toBe(418965);   // koperdeel prognose − koperdeel basis
  });

  test('prijsmechanisme: cliff, interpolatie en bovengrens', async ({ page }) => {
    const s = await page.evaluate(() => dvBerekenPrijsmechanisme({
      ebitdaBewezen: 310000, ebitdaPrognose: 403000, belangPct: 51,
      cliffPct: 70, multipleBasis: 4.5, multipleBovengrens: 5.5
    }));
    expect(s[0].multiple).toBe(4.5);                 // onder de cliff → basis-multiple
    expect(s[1].multiple).toBeCloseTo(5.0, 6);       // halverwege → lineair 5,0
    expect(s[2].multiple).toBe(5.5);                 // prognose gehaald → bovengrens
    expect(s[2].ev).toBe(2216500);                   // 403.000 × 5,5
  });

  test('buy-and-build: instelbare aannames werken door (regressie #13)', async ({ page }) => {
    const basis = {
      belangPct: 51, horizonJaren: 5, multipleBovengrens: 5.5, baPlatformMultipleMax: 9.5,
      baOvernamesPerJaar: 2, baOmvangEbitda: 1400000, baAcqMultiple: 5.5
    };
    const laatste = { ebitda: 400000, nettoSchuld: 600000 };
    const [standaard, aangepast] = await page.evaluate(([b, l]) => {
      const p1 = Object.assign({}, b, { baAcqSchuldPct: 55, baAflossingPct: 15 });
      const p2 = Object.assign({}, b, { baAcqSchuldPct: 70, baAflossingPct: 5 });
      return [dvBerekenBuyAndBuild(p1, l)[0], dvBerekenBuyAndBuild(p2, l)[0]];
    }, [basis, laatste]);
    expect(standaard.groepsEbitda).toBe(3200000);    // 400k + 2×1,4M
    expect(standaard.nettoSchuld).toBe(8980000);     // 55%-schuld, 15%-aflossing
    expect(aangepast.nettoSchuld).toBe(11350000);    // 70%-schuld, 5%-aflossing → hoger
  });

  // Aandelenruil (27 augustus 2026, backlog "De M van M&A" punt 4) — GOUDEN STANDAARD: de
  // koperswaarde komt nooit uit dit platform (koper doorloopt geen DD), dus dit beschermt vooral
  // dat (a) zonder koperswaarde het resultaat null blijft (nooit een misleidende tabel) en (b) het
  // percentage en het afgeleide aantal nieuwe aandelen onderling consistent blijven.
  test('ruilverhouding: waarde-evenredig en consistent met aandelenaantal', async ({ page }) => {
    const r = await page.evaluate(() => dvBerekenRuilverhouding(
      { aandelenruilAan: true, koperswaardeExtern: 8000000, aandelenKoperAantal: 1000000 },
      { deelKoperBasis: 2000000 }
    ));
    expect(r.pctVerkoper).toBe(20);                  // 2M / (2M+8M)
    expect(r.pctKoper).toBe(80);
    expect(r.nieuweAandelen).toBe(250000);           // 1M × (2M/8M)
    // Cross-check: het percentage afgeleid uit het aandelenaantal moet exact overeenkomen met pctVerkoper
    const pctViaAandelen = r.nieuweAandelen / (1000000 + r.nieuweAandelen) * 100;
    expect(pctViaAandelen).toBeCloseTo(r.pctVerkoper, 6);
  });

  test('ruilverhouding: zonder koperswaarde nooit een gegokt resultaat', async ({ page }) => {
    const r = await page.evaluate(() => dvBerekenRuilverhouding(
      { aandelenruilAan: true, koperswaardeExtern: 0 },
      { deelKoperBasis: 2000000 }
    ));
    expect(r).toBeNull();
  });

  // Maatschap-waardering (backlogpunt 9-B4, werkregel 13) — grondslag is winst ná een marktconform
  // ondernemersloon (proxy: veld eigenaar-/partnerbeloning), sector-multiple daarop, geen VpB.
  // Beschermt (a) de maatschap-rekenwijze en (b) dat de BV-tak exact ongewijzigd blijft.
  test('maatschap: grondslag = winst ná ondernemersloon, geen VpB; BV ongewijzigd', async ({ page }) => {
    const res = await page.evaluate(() => {
      // P1-IP-2 (live sinds 26 sep 2026): sector-multiples staan niet meer in de frontend-bron, ze
      // komen pas na login via GET /mna/sectorprofielen. Deze rekenkerntest draait zonder login en
      // zet daarom zelf een FICTIEVE range (3×–7×, mid 5,0×) — bewust niet de echte benchmark.
      SECTOR_PROFIELEN.accountancy.multipleLaag = 3;
      SECTOR_PROFIELEN.accountancy.multipleHoog = 7;
      SECTOR_PROFIELEN.accountancy.multipleBasis = 'ebitda';
      const run = (structuur, data) => {
        window.S = { traject: { sector: 'accountancy', structuur_type: structuur, koper_naam: '' },
          _groepData: Object.assign({}, data), data: Object.assign({}, data) };
        const v = dvBerekenWaardering();
        const d = dvGetDefaults();
        return { multipleType: v.multipleType, grondslag: v.multipleTypeBedrag, wMid: v.wMid,
          onbekend: v.maatschapGrondslagOnbekend, defVpb: d.vpbPct, defBewezen: d.ebitdaBewezen };
      };
      const basis = { financieel_ebitdaNorm: '600000', financieel_partnerBel: '300000',
        financieel_omzet3: '2000000', financieel_ebitdaMarge: '30' };
      return {
        maatschap: run('maatschap', basis),
        maatschapLeeg: run('maatschap', { financieel_ebitdaNorm: '600000', financieel_omzet3: '2000000', financieel_ebitdaMarge: '30' }),
        bv: run('bv', basis),
      };
    });
    // maatschap: 600k − 300k = 300k grondslag; mid-multiple 5,0 → 1,5M; VpB-default 0
    expect(res.maatschap.multipleType).toBe('maatschap');
    expect(res.maatschap.grondslag).toBe(300000);
    expect(res.maatschap.wMid).toBe(1500000);
    expect(res.maatschap.defVpb).toBe(0);
    expect(res.maatschap.defBewezen).toBe(300000);
    // maatschap zonder ondernemersloon → geen gegokt cijfer
    expect(res.maatschapLeeg.wMid).toBeNull();
    expect(res.maatschapLeeg.onbekend).toBe(true);
    expect(res.maatschapLeeg.defBewezen).toBe(0);
    // BV-regressie: partnerbeloning NIET afgetrokken, VpB-default 25,8 — exact als voorheen
    expect(res.bv.multipleType).toBe('ebitda');
    expect(res.bv.grondslag).toBe(600000);
    expect(res.bv.wMid).toBe(3000000);
    expect(res.bv.defVpb).toBe(25.8);
    expect(res.bv.defBewezen).toBe(600000);
  });

  // Management- & retentiescan (backlogpunt 8 stap 3) — kwalitatieve laag/midden/hoog-indicatie,
  // NOOIT een correctie op de waardering. Beschermt de banding + het "onvoldoende ingevuld"-pad.
  test('managementrisico: banding en "onvoldoende ingevuld" bij te veel onbekend', async ({ page }) => {
    const res = await page.evaluate(() => {
      const run = (data) => { window.S = { data: Object.assign({}, data) }; return dvManagementRisico(); };
      return {
        hoog: run({ partner_keyPersonAfhank: '55', partner_tweedeEchelon: 'geen tweede laag, alles via de eigenaar',
          partner_verandering: 'laag, veel weerstand', partner_mgmtRetentie: 'geen', partner_opvolging: 'geen' }),
        laag: run({ partner_keyPersonAfhank: '8', partner_tweedeEchelon: 'sterk MT van 3 personen',
          partner_verandering: 'hoog, staan er open voor', partner_mgmtRetentie: 'retentiebonus + lock-up overeengekomen', partner_opvolging: 'ja, interne kandidaat' }),
        leeg: run({ partner_keyPersonAfhank: '', partner_tweedeEchelon: '', partner_verandering: '' }),
      };
    });
    expect(res.hoog.band).toBe('hoog');
    expect(res.hoog.onvoldoendeData).toBe(false);
    expect(res.laag.band).toBe('laag');
    // key-person leeg + tweede echelon leeg + veranderbereidheid leeg = 3 onbekend → geen oordeel
    expect(res.leeg.onvoldoendeData).toBe(true);
    expect(res.leeg.band).toBe('onvoldoende ingevuld');
  });

  // Opbrengst-brug (backlogpunt 7) — headline-EV minus aftrekposten → equity value → cash bij closing.
  // Beschermt de rekenkundige opbouw; alle aftrekposten zijn begeleider-aannames, geen platformgok.
  test('opbrengst-brug: EV → equity value → cash bij closing exact', async ({ page }) => {
    const b = await page.evaluate(() => {
      const p = { ebitdaBewezen: 400000, multipleBasis: 5.0, ebitdaPrognose: 520000, multipleBovengrens: 6.0, belangPct: 51,
        nettoSchuld: 300000, debtLikeItems: 100000, werkkapitaalCorrectie: 50000, transactiekostenPct: 2,
        escrowPct: 12, escrowMaanden: 18, earnOutAan: true, earnOutPct: 20 };
      return dvBerekenOpbrengstBrug(p, dvBerekenClosing(p));
    });
    expect(b.ev).toBe(2000000);                    // 400k × 5,0
    expect(b.transactiekosten).toBe(40000);        // 2% van EV
    expect(b.equityValue100).toBe(1510000);        // 2M − 300k − 100k − 50k − 40k
    expect(Math.round(b.verkochtBelangWaarde)).toBe(770100);   // × 51%
    expect(Math.round(b.escrowBedrag)).toBe(92412);            // 12%
    expect(Math.round(b.earnOutUitgesteld)).toBe(154020);      // 20%
    expect(Math.round(b.cashBijClosing)).toBe(523668);
    expect(Math.round(b.verwachteGerealiseerd)).toBe(770100);  // escrow + earn-out komen terug
  });

  test('opbrengst-brug #91 (besluit 13-11): netto kaspositie telt mee, uit de bridge én handmatig (geen afkapping op 0)', async ({ page }) => {
    const r = await page.evaluate(() => {
      const basis = { ebitdaBewezen: 400000, multipleBasis: 5.0, ebitdaPrognose: 520000, multipleBovengrens: 6.0, belangPct: 100,
        nettoSchuld: -240000, debtLikeItems: 8000, werkkapitaalCorrectie: -3000, transactiekostenPct: 0, escrowPct: 0, earnOutAan: false };
      const bridge = dvBerekenOpbrengstBrug({ ...basis, nettoSchuldBron: 'equitybridge' }, dvBerekenClosing(basis));
      const handmatig = dvBerekenOpbrengstBrug({ ...basis, nettoSchuldBron: 'handmatig' }, dvBerekenClosing(basis));
      const html = dvTabelOpbrengstBrug(bridge);
      return { eqB: bridge.equityValue100, nsB: bridge.nettoSchuld, eqH: handmatig.equityValue100, nsH: handmatig.nettoSchuld, kas: /Netto kaspositie/.test(html), dubbelMin: /&minus;&minus;|−-|&minus;-/.test(html) };
    });
    expect(r.nsB).toBe(-240000);
    expect(r.eqB).toBe(2235000);   // 2M + 240k − 8k + 3k (wc-correctie −3k = werkkapitaal boven normaal)
    expect(r.nsH).toBe(-240000);   // besluit Marcel 13-11: ook handmatig geen afkapping op 0
    expect(r.eqH).toBe(2235000);
    expect(r.kas).toBe(true);
    expect(r.dubbelMin).toBe(false);
  });

  test('gevoeligheid #91 B2: aandelenwaarde per EBITDA × multiple en werkkapitaalstappen, handmatig nagerekend', async ({ page }) => {
    const r = await page.evaluate(() => {
      const p = { ebitdaBewezen: 400000, multipleBasis: 5.0, ebitdaPrognose: 500000, multipleBovengrens: 6.0, belangPct: 100,
        nettoSchuld: 300000, nettoSchuldBron: 'handmatig', debtLikeItems: 100000, werkkapitaalCorrectie: 50000, transactiekostenPct: 2, escrowPct: 0, earnOutAan: false };
      const brug = dvBerekenOpbrengstBrug(p, dvBerekenClosing(p));
      const a = dvBerekenGevoeligheidAandelen(dvBerekenGevoeligheid(p), brug);
      const kas = dvBerekenGevoeligheidAandelen(dvBerekenGevoeligheid(p), dvBerekenOpbrengstBrug({ ...p, nettoSchuld: -200000, nettoSchuldBron: 'equitybridge' }, dvBerekenClosing(p)));
      const leeg = dvBerekenGevoeligheidAandelen(dvBerekenGevoeligheid({ ...p, ebitdaBewezen: 0, ebitdaPrognose: 0 }), brug);
      return { cel: a.cellen[1].waarden.map((w) => Math.round(w.aandelen)), laag: Math.round(a.cellen[0].waarden[0].aandelen), wc: a.werkkapitaal.map((w) => Math.round(w.aandelen)),
        kasCel: Math.round(kas.cellen[1].waarden[0].aandelen), leeg, html: dvTabelGevoeligheidAandelen(a).length > 100 && !/&amp;minus;|&minus;/.test(dvTabelGevoeligheidAandelen(a)),
        keten: (() => { const brugK = dvBerekenOpbrengstBrug({ ...p, nettoSchuld: -200000, nettoSchuldBron: 'equitybridge' }, dvBerekenClosing(p)); const fin = { jaren: [{ jaar: 2024, gerapporteerd: { ebitda: 430000 }, normalisatie_totaal: -30000, genormaliseerd: { ebitda: 400000 } }], normalisaties: [{ jaar: 2024, status: 'goedgekeurd' }, { jaar: 2024, status: 'voorstel' }] };
          const h = dvTabelWaarderingsketen(fin, { ...p, nettoSchuldBron: 'equitybridge' }, dvBerekenClosing(p), brugK); const h0 = dvTabelWaarderingsketen(null, p, dvBerekenClosing(p), brug);
          return { kas: /Netto kaspositie/.test(h), bron: /Goedgekeurde equity bridge/.test(h), gelijk: /Gelijk aan de genormaliseerde EBITDA/.test(h), nm: /1 goedgekeurd door de adviseur/.test(h), geenEntity: !/&amp;|&minus;/.test(h + h0), zonderFin: /Geen gereed kolommenbalansjaar/.test(h0), eq: Math.round(brugK.equityValue100) }; })() };
    });
    // Bewezen 400k: EV 2,0 / 2,2 / 2,4 mln; aandelen = EV − 300k − 100k − 50k − 2%·EV
    expect(r.cel).toEqual([1510000, 1706000, 1902000]);
    expect(r.laag).toBe(1314000);            // 360k × 5 = 1,8 mln − 450k − 36k
    // Werkkapitaal bij basis-EV 2,0 mln: stappen −2/−1/0/+1/+2% = −40k/−20k/0/+20k/+40k extra correctie
    expect(r.wc).toEqual([1550000, 1530000, 1510000, 1490000, 1470000]);
    expect(r.kasCel).toBe(2010000);          // 2,0 mln + 200k − 100k − 50k − 40k
    expect(r.leeg).toBe(null);
    expect(r.html).toBe(true);
    expect(r.keten).toEqual({ kas: true, bron: true, gelijk: true, nm: true, geenEntity: true, zonderFin: true, eq: 2010000 });
  });

  test('aansluiting #91 B4: omzet jaarrekening (#73) tegen kolommenbalans, verschil gemeld, onbekend jaar niet vergeleken', async ({ page }) => {
    const r = await page.evaluate(() => {
      const oud = { g: S._groepData, d: S.data, j: S._docJaar, o: S._opySlotJaar };
      S._groepData = { financieel_omzet1: '480.000', financieel_omzet2: '500.400', financieel_omzet3: '455.000' };
      S._docJaar = { financieel_omzet1: '2023', financieel_omzet2: '2024' };
      S._opySlotJaar = {};
      const d = { jaren: [{ jaar: 2023, gerapporteerd: { omzet: 475000 } }, { jaar: 2024, gerapporteerd: { omzet: 500000 } }] };
      const uit = finHistorieAansluiting(d);
      const html = finHistorieAansluitingHtml(d);
      S._groepData = oud.g; S.data = oud.d; S._docJaar = oud.j; S._opySlotJaar = oud.o;
      return { st: uit.map((x) => x.jaar + ':' + x.status), v: uit[0].verschil, html: /verschil: controleer/.test(html) };
    });
    // 2023: 480.000 vs 475.000 → verschil 5.000 > max(1.000; 2.375) → melding; 2024: 400 ≤ 2.500 → sluit aan; omzet3 zonder jaar → niet vergeleken
    expect(r.st).toEqual(['2023:verschil', '2024:sluit_aan', 'null:jaar_onbekend']);
    expect(r.v).toBe(5000);
    expect(r.html).toBe(true);
  });

  test('Codex-review 13-11 #91: ontbrekende KB-omzet is geen aansluiting; bron per component in de waarderingsketen', async ({ page }) => {
    const r = await page.evaluate(() => {
      const oud = { g: S._groepData, j: S._docJaar, o: S._opySlotJaar };
      S._groepData = { financieel_omzet1: '100.000' }; S._docJaar = { financieel_omzet1: '2024' }; S._opySlotJaar = {};
      const st = [undefined, null, '', 'abc'].map((om) => finHistorieAansluiting({ jaren: [{ jaar: 2024, gerapporteerd: om === undefined ? {} : { omzet: om } }] })[0].status);
      S._groepData = oud.g; S._docJaar = oud.j; S._opySlotJaar = oud.o;
      // Bridge overnemen en daarna alleen debt-like handmatig wijzigen: alleen die component wordt 'handmatig'.
      const w = document.createElement('div');
      w.innerHTML = '<input id="dv-nettoschuld" value="0"><input id="dv-debtlike" value="0"><input id="dv-wccorr" value="0">';
      document.body.appendChild(w);
      const k = document.createElement('button'); k.setAttribute('data-ns', '8500'); k.setAttribute('data-dl', '1000'); k.setAttribute('data-wc', '-825');
      finEqNeemOver(k);
      document.getElementById('dv-debtlike').value = '99999';
      const bronnen = [dvVeldBron('dv-nettoschuld'), dvVeldBron('dv-debtlike'), dvVeldBron('dv-wccorr')];
      w.remove();
      const p = { ebitdaBewezen: 400000, multipleBasis: 5, ebitdaPrognose: 400000, multipleBovengrens: 5, belangPct: 100, nettoSchuld: 8500, debtLikeItems: 99999, werkkapitaalCorrectie: -825, transactiekostenPct: 0, escrowPct: 0, earnOutAan: false,
        nettoSchuldBron: bronnen[0], debtLikeBron: bronnen[1], wcCorrectieBron: bronnen[2] };
      const h = dvTabelWaarderingsketen(null, p, dvBerekenClosing(p), dvBerekenOpbrengstBrug(p, dvBerekenClosing(p)));
      const rij = (n) => { const m = h.match(new RegExp(n + '\\.[^<]*<\\/td>[^<]*<td[^>]*>[^<]*<\\/td>[^<]*<td[^>]*>([^<]*)<')); return m && m[1]; };
      return { st, bronnen, r7: rij('7'), r8: rij('8'), r9: rij('9') };
    });
    expect(r.st).toEqual(['kolommenbalans_onvolledig', 'kolommenbalans_onvolledig', 'kolommenbalans_onvolledig', 'kolommenbalans_onvolledig']);
    expect(r.bronnen).toEqual(['equitybridge', 'handmatig', 'equitybridge']);
    expect(r.r7).toBe('Goedgekeurde equity bridge');
    expect(r.r8).toBe('Door de adviseur ingevoerd');
    expect(r.r9).toMatch(/^Goedgekeurde equity bridge/);
  });

  test('ZOPA trade-space: buckets sommeren exact op verkocht belang + earn-up + behouden belang', async ({ page }) => {
    const r = await page.evaluate(() => {
      const p = { ebitdaBewezen: 400000, multipleBasis: 5.0, ebitdaPrognose: 520000, multipleBovengrens: 6.0, belangPct: 51,
        nettoSchuld: 300000, debtLikeItems: 100000, werkkapitaalCorrectie: 50000, transactiekostenPct: 2,
        escrowPct: 12, escrowMaanden: 18, earnOutAan: true, earnOutPct: 20, vendorLoanAan: true, vendorLoanBedrag: 200000 };
      const b = dvBerekenOpbrengstBrug(p, dvBerekenClosing(p));
      const z = dvBerekenZopaTradeSpace(p, dvBerekenClosing(p), b);
      return { b, z };
    });
    const { b, z } = r;
    // Kerninvariant (sinds ChatGPT-review 31 aug 2026): totaal == verkocht belang + earn-up(verkoper-basis) + behouden belang
    expect(Math.round(z.totaal)).toBe(Math.round(b.verkochtBelangWaarde + z.earnUp + z.behoudenBelangWaarde));
    expect(Math.round(z.zekerNu + z.escrow + z.voorwaardelijk + z.behoudenBelangWaarde)).toBe(Math.round(z.totaal));
    // Vendor loan wordt van "zeker" naar "voorwaardelijk" geschoven, niet opgeteld
    expect(Math.round(z.vendorLoan)).toBe(200000);
    expect(Math.round(z.zekerNu)).toBe(Math.round(b.cashBijClosing - 200000));  // 523.668 − 200.000
    // voorwaardelijk = uitgestelde earn-out + verkoperslening + voorwaardelijke earn-up
    expect(Math.round(z.voorwaardelijk)).toBe(Math.round(b.earnOutUitgesteld + 200000 + z.earnUp));
    expect(z.earnUp).toBeGreaterThan(0);  // earn-up bestaat → "voorwaardelijk" mag nooit 0 zijn
    expect(z.pctZekerBijClosing + z.pctEscrow + z.pctVoorwaardelijk + z.pctBehoudenBelang).toBeCloseTo(100, 4);
    // Behouden belang = equity value × (1 − belang)
    expect(Math.round(z.behoudenBelangWaarde)).toBe(Math.round(b.equityValue100 * 0.49));
  });

  test('BATNA & walk-away: BOVEN/KRAP/ONDER op de juiste drempels, nooit een gegokte ondergrens', async ({ page }) => {
    const r = await page.evaluate(() => {
      const base = { ebitdaBewezen: 400000, multipleBasis: 5.0, ebitdaPrognose: 520000, multipleBovengrens: 6.0, belangPct: 51,
        nettoSchuld: 300000, debtLikeItems: 100000, werkkapitaalCorrectie: 50000, transactiekostenPct: 2,
        escrowPct: 12, escrowMaanden: 18, earnOutAan: true, earnOutPct: 20 };
      const calc = (extra) => {
        const p = { ...base, ...extra };
        const b = dvBerekenOpbrengstBrug(p, dvBerekenClosing(p));
        return dvBerekenBatna(p, dvBerekenClosing(p), b);
      };
      return {
        leeg: calc({ walkAwayPrijs: 0 }).status,
        boven: calc({ walkAwayPrijs: 400000 }).status,      // < cash 523.668
        krap: calc({ walkAwayPrijs: 600000 }).status,       // tussen cash en totaal 770.100
        onder: calc({ walkAwayPrijs: 850000 }).status,      // > totaal
        grens: calc({ walkAwayPrijs: 523668 }).status,      // == cash
      };
    });
    expect(r.leeg).toBe('nietIngevuld');   // GOUDEN STANDAARD: geen gegokte ondergrens
    expect(r.boven).toBe('ruimBoven');
    expect(r.krap).toBe('krap');
    expect(r.onder).toBe('onder');
    expect(r.grens).toBe('ruimBoven');
  });

  test('LoI-checklist: 15 kern-economics, earn-out/retentie data-afhankelijk, disclaimer aanwezig', async ({ page }) => {
    const r = await page.evaluate(() => {
      window.S = { data: {} };
      const zonder = dvTabelLoiChecklist({ earnOutAan: false });
      window.S = { data: { partner_mgmtRetentie: 'jaarbonus 20% over 3 jaar', partner_keyPersonAfhank: '40' } };
      const met = dvTabelLoiChecklist({ earnOutAan: true });
      return { zonder, met };
    });
    // 15 items → 15 <tr> in de body (+1 header rij)
    expect((r.zonder.match(/<tr>/g) || []).length).toBe(16);
    // earn-out uit → "leg vast in LoI"; earn-out aan → "gedekt"
    expect(r.zonder).toContain('Sluit een earn-out expliciet uit');
    expect(r.met).toContain('Percentage, doelgroei en looptijd staan in dit voorstel');
    // retentieveld gevuld → "vertaal ze naar concrete LoI-punten"
    expect(r.met).toContain('vertaal ze naar concrete LoI-punten');
    expect(r.zonder).toContain('Nog geen retentie-afspraken vastgelegd');
    // altijd: geen juridisch advies + niet delen met de koper
    expect(r.zonder).toContain('geen juridisch advies');
    expect(r.zonder).toContain('niet delen met de koper');
  });

  test('bod-vergelijker: euro-herrekening exact, gewogen totaalscore, <2 biedingen → geen matrix', async ({ page }) => {
    const r = await page.evaluate(() => {
      const A = { naam: 'Alfa', ev: 3000000, cashPct: 60, escrowPct: 15, earnOutPct: 10, behoudenPct: 15,
        vendorLoan: 0, aantalVoorwaarden: 2, financiering: 'eigen', wekenTotClosing: 12, strategischeFit: 'hoog' };
      const B = { naam: 'Beta', ev: 2600000, cashPct: 80, escrowPct: 10, earnOutPct: 0, behoudenPct: 10,
        vendorLoan: 200000, aantalVoorwaarden: 4, financiering: 'commitment', wekenTotClosing: 20, strategischeFit: 'midden' };
      const v = dvBerekenBiedingVergelijking([A, B]);
      return { status: v.status, a: v.biedingen[0], b: v.biedingen[1], kop: v.ranglijst[0].naam,
        leeg: dvBerekenBiedingVergelijking([A]).status };
    });
    expect(r.status).toBe('ok');
    expect(Math.round(r.a.cashNu)).toBe(1800000);          // 3M × 60%
    expect(Math.round(r.b.cashNu)).toBe(1880000);          // 2,6M × 80% − 200k vendor loan
    expect(r.a.sPrijs).toBe(100);                          // hoogste ev
    expect(r.a.totaal).toBe(83);                           // gedocumenteerde gewogen som
    expect(r.b.totaal).toBe(67);
    expect(r.kop).toBe('Alfa');
    expect(r.leeg).toBe('onvoldoende');                    // GOUDEN STANDAARD: geen misleidende matrix
  });
});

// ───────────────────── 1B. ROL CLICK-THROUGH: DOCUMENTCONTENT-RACE ─────────────────────
// Regressie 12 sep 2026 (KVM-QUALITY-GATE.md): een live adviseurstest (begeleider-rol) toonde dat
// het printen van een NDA de inhoud van een andere composer (LoI/MOU) liet zien. Oorzaak:
// bgMouComposer()/bgMouRender() lazen/schreven een gedeelde module-variabele (_mouProfile/
// _mouDocId) zonder generatie-bewaking — een tweede klik (LoI vlak na NDA) overschreef die
// variabele terwijl de eerste, nog lopende async-keten zijn eigen (inmiddels verouderde) inhoud
// alsnog toonde. Deze test klikt écht op de twee composer-knoppen vlak na elkaar (geen kunstmatige
// vertraging nodig — de fix maakt de uitkomst onafhankelijk van netwerktiming) en bewijst dat het
// scherm na afloop altijd overeenkomt met de LAATST geklikte knop. Zelfde opzet als "Login en
// rollen" hierboven: eigen adviseur + traject, module contracten AAN, ADMIN-key vereist.
test.describe('Rol Click-Through: documentcontent-race (regressie 12 sep 2026)', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — race-test overgeslagen');

  let email, gid, verkoperCode, vTrajectId, tussenCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-mourace-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E MouRace', bedrijf: 'E2E MouRace BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E MouRace Kantoor BV', traject_type: 'Verkoop' } } });
    vTrajectId = c.json.code; verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, tussenpersoon: tussenCode });
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
  });

  test.afterAll(async () => {
    if (vTrajectId) await ruimTestTrajectOp(vTrajectId, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('snel na elkaar NDA dan LoI openen toont uiteindelijk alléén de LoI', async ({ page }) => {
    await login(page, tussenCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
    await naarJourneyBijUi2(page);
    const ndaBtn = page.locator('#bg-nda-composer-actie');
    const loiBtn = page.locator('#bg-loi-composer-actie');
    // De tweede laadronde kan een net geopende fase weer inklappen; open hem dan opnieuw, zoals een gebruiker.
    await expect(async () => { await toonKaart(page, 'bg-nda-composer-actie'); await expect(ndaBtn).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 20000 });
    await expect(async () => { await toonKaart(page, 'bg-loi-composer-actie'); await expect(loiBtn).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 20000 });
    // Het dashboard tekent zich kort na het inloggen nog één keer opnieuw (tweede laadronde); een composer die vóór die
    // ronde opent wordt daarbij gewist. Een gebruiker klikt na het laden: wacht dus tot het netwerk rustig is (N-170).
    await page.waitForLoadState('networkidle');
    // N-170 (05-11-2026): de NDA-klik opent de composer direct en verbergt daarmee de LoI-kaart, zodat een tweede
    // Playwright-klik via de interface niet meer kan. De race zit in de twee asynchrone ketens die vlak na elkaar
    // starten; die starten we daarom in hetzelfde moment (beide knoppen bestaan dan nog), zonder wachttijd.
    await page.evaluate(() => { document.getElementById('bg-nda-composer-actie').click(); document.getElementById('bg-loi-composer-actie').click(); });
    // Bugfix 12 sep 2026 (gevonden via live staging-run, niet via codelezing): de composer-kop is
    // op enig moment van "LoI-composer"/"NDA-composer" (met een <span>) veranderd naar "Letter of
    // Intent — composer" / "Geheimhoudingsovereenkomst (NDA) — composer" (in een <div>) — deze test
    // bleef op de oude markup wachten en timede daardoor altijd uit, ook al werkte de onderliggende
    // race-fix zelf nog gewoon correct (handmatig geverifieerd tegen staging: alleen de LoI-composer
    // verschijnt, nooit de NDA). Nu op de actuele kop-tekst i.p.v. verouderde tag-structuur.
    await page.waitForFunction(() => {
      var out = document.getElementById('bg-doc-out');
      return out && /composer/.test(out.innerHTML) && !/laden/.test(out.innerHTML);
    }, null, { timeout: 20000 });
    const html = await page.locator('#bg-doc-out').innerHTML();
    expect(html).toContain('Letter of Intent — composer');
    expect(html).not.toContain('Geheimhoudingsovereenkomst (NDA) — composer');
  });
});

// ───────────────────── 2. LOGIN & ROLLEN ─────────────────────
// Het foutpad heeft geen testtraject nodig en draait altijd.
test.describe('Login — foutpad', () => {
  test('ongeldige code toont foutmelding', async ({ page }) => {
    await login(page, 'ZZZZ9999');
    await expect(page.locator('#l-err')).toBeVisible({ timeout: 10000 });
  });
});

// De rollen-tests (verkoper/begeleider-weergave) hebben een echt traject nodig.
// Maakt een eigen adviseur + traject (module "contracten" AAN, zodat alle zes
// documentknoppen actief horen te zijn) en ruimt alles aan het eind weer op —
// zelfde patroon als de module-gating-groep hieronder. Overgeslagen zonder
// admin-key.
test.describe('Login en rollen (eigen testtraject)', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — rollen-test overgeslagen');

  let email, gid, verkoperCode, vTrajectId, tussenCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-rollen-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E Rollen', bedrijf: 'E2E Rollen BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    // Limiet 1, alle modules aan (dit is de rollen-test, geen gating-test)
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E Rollen Kantoor BV', traject_type: 'Verkoop' } } });
    vTrajectId = c.json.code; verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, tussenpersoon: tussenCode });
    // Verwerkersovereenkomst vooraf tekenen, anders blokkeert de VOK-popup het dashboard.
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
  });

  test.afterAll(async () => {
    if (vTrajectId) await ruimTestTrajectOp(vTrajectId, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('verkoper-code opent verkopersweergave', async ({ page }) => {
    await login(page, verkoperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 });
    const rol = await page.evaluate(() => S.rol);
    expect(rol).toBe('verkoper');
    // Verkoper ziet géén begeleider-documentknoppen
    await expect(page.locator('#bg-nda-composer-actie')).toHaveCount(0);
  });

  test('begeleider-code opent dashboard met alle documentknoppen', async ({ page }) => {
    await login(page, tussenCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
    await naarJourneyBijUi2(page);
    // Alle zeven documentknoppen aanwezig en (module contracten AAN) actief
    for (const id of ['bg-nda-composer-actie', 'bg-loi-composer-actie', 'bg-bem-actie', 'bg-excl-actie', 'bg-dealvoorstel-actie', 'bg-bieding-actie', 'bg-spa-actie']) {
      await toonKaart(page, id);
      await expect(page.locator('#' + id)).toBeVisible();
      await expect(page.locator('#' + id)).toBeEnabled();
    }
  });

  // Regressietest 12 sep 2026 (Marcel, expliciet: "NEE, MOET VERKOPER DOEN" — begeleider mag
  // fase Financieel niet aanpassen). Dit is een ECHTE rol-click-through: rechtstreeks tegen de
  // live server, niet alleen een codelezing. Getest wordt zowel de serverafdwinging (de enige
  // echte autoriteit) als de UI-weergave (fields read-only, upload-knop weg) — en, minstens zo
  // belangrijk, dat de blokkade NIET te breed is: verkoper en andere fases blijven werken.
  test('begeleider kan fase Financieel niet opslaan; verkoper en andere fases wel', async () => {
    const dataJson = { omzet3: { value: '999999', label: 'Omzet jaar 3' } };
    // 1. Begeleider op fase Financieel → geweigerd
    const r1 = await api('POST', '/mna/save', { headers: { 'x-tussen-key': tussenCode }, body: { code: tussenCode, fase_id: 'financieel', data_json: dataJson, checklist_json: {} } });
    expect(r1.status).toBe(403);
    expect(r1.json && r1.json.error).toMatch(/verkoper/i);
    // 2. Begeleider op een ANDERE fase → gewoon toegestaan (geen te brede blokkade)
    const r2 = await api('POST', '/mna/save', { headers: { 'x-tussen-key': tussenCode }, body: { code: tussenCode, fase_id: 'strategisch', data_json: { niche: { value: 'E2E-testniche', label: 'Niche' } }, checklist_json: {} } });
    expect(r2.status).toBe(200);
    expect(r2.json && r2.json.error).toBeFalsy();
    // 3. Verkoper op fase Financieel → gewoon toegestaan (geen regressie)
    const r3 = await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'financieel', data_json: dataJson, checklist_json: {} } });
    expect(r3.status).toBe(200);
    expect(r3.json && r3.json.error).toBeFalsy();
    // 4. Bankmutaties-upload door begeleider → geweigerd (zelfde blokkade, apart endpoint)
    const fd = new FormData();
    fd.append('code', tussenCode);
    fd.append('file', new Blob(['datum,bedrag,omschrijving\n2026-01-01,100,test'], { type: 'text/csv' }), 'test.csv');
    const r4resp = await fetch(WORKER + '/mna/bankmutaties/upload', { method: 'POST', body: fd });
    expect(r4resp.status).toBe(403);
  });

  test('UI: fase Financieel toont read-only voor begeleider, invulveld/upload-knop voor verkoper', async ({ page }) => {
    // Begeleider: velden read-only, geen "Document toevoegen"-knop op deze fase.
    await login(page, tussenCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
    // Begeleider start op S.screen='begeleider' (het dashboard), niet 'main' (het invulscherm) —
    // openBegeleiderFase() is de echte navigatie die de begeleider ook zelf gebruikt. Alleen
    // S.fase zetten (zoals de eerste versie van deze test deed) liet de test op het verkeerde
    // scherm staan, waardoor de assertie voor de verkeerde reden zou "slagen". Gevonden doordat de
    // test écht tegen staging draaide, niet doordat de code ernaast werd gelezen.
    await page.evaluate(() => { openBegeleiderFase('financieel'); });
    await page.waitForFunction(() => window.S && S.screen === 'main', null, { timeout: 15000 });
    await expect(page.locator('#df_omzet3')).toHaveCount(0);
    await expect(page.locator('.readonly-val').first()).toBeVisible();
    await expect(page.getByText('Document toevoegen')).toHaveCount(0);
    // Regressie 12 sep 2026 ("verkoper is ultimo verantwoordelijk voor zijn antwoorden" — geldt voor
    // veldwaarden ÉN checklist/notitie): een checklist-vinkje mocht eerder nog lokaal "aanvinken"
    // (S.checked wisselde en de UI rerenderde) terwijl de server de opslag toch al weigerde — een
    // misleidende bevestiging. Nu mag een klik op zo'n item S.checked niet meer wijzigen.
    const chkKeyVoor = await page.evaluate(() => JSON.stringify(S.checked));
    const chkItem = page.locator('.chk-item[data-key]').first();
    if (await chkItem.count()) {
      await chkItem.click();
      const chkKeyNa = await page.evaluate(() => JSON.stringify(S.checked));
      expect(chkKeyNa).toBe(chkKeyVoor);
    }
    // Notitieveld: geen tekstinvoer, alleen de statische (evt. lege) weergave.
    await expect(page.locator('#notitie_financieel')).toHaveCount(0);
    // Verkoper op dezelfde fase: gewoon een invulveld en de upload-knop.
    await login(page, verkoperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
    // Een verse verkoper start op het cover-letter-scherm, niet 'main' (dat gebeurt pas automatisch
    // ná een getekende LoI + afgeronde fase 1) — expliciet naar 'main' zetten om dezelfde reden als
    // hierboven bij de begeleider: alleen S.fase zetten laat het scherm ongewijzigd.
    await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
    await expect(page.locator('#df_omzet3')).toBeVisible();
    await expect(page.getByText('Document toevoegen')).toBeVisible();
  });
});

// ───────────────────── 2b. ROL CLICK-THROUGH: KOPER ─────────────────────
// Werkregel 27-dekkingsgap (13 sep 2026): tot nu toe testte alleen verkoper/begeleider.
// Koper krijgt hier een echte browser-login + de al bestaande, bewezen negatieve
// serverchecks (waardering/geschiedenis 401) samen in één rolgerichte test, plus
// een echte UI-content-check (niet alleen "API geeft array terug"): na vrijgave
// van een categorie moet de koper de data ook daadwerkelijk op het scherm zien.
test.describe('Rol Click-Through: koper', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — koper-rollentest overgeslagen');

  let email, gid, verkoperCode, koperCode, tussenCode, trajectCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-koper-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E Koper', bedrijf: 'E2E Koper BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E Koper Kantoor BV', koper_naam: 'E2E Koper Tegenpartij BV', traject_type: 'Verkoop' } } });
    trajectCode = c.json.code;
    verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    koperCode = c.json.koper_code;
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, koper: koperCode, tussenpersoon: tussenCode });
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
    // Verkoper vult een herkenbare, unieke waarde in fase 'financieel' — dit is de waarde die de
    // koper na vrijgave op het scherm moet zien (echte content-check, geen kale JSON-aanwezigheid).
    await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'financieel', data_json: { omzet3: { value: 'E2E-KOPER-731954', label: 'Omzet jaar 3' } }, checklist_json: {} } });
  });

  test.afterAll(async () => {
    if (trajectCode) await ruimTestTrajectOp(trajectCode, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('koper-code opent koperweergave, geen begeleider-knoppen', async ({ page }) => {
    await login(page, koperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 });
    const rol = await page.evaluate(() => S.rol);
    expect(rol).toBe('koper');
    await expect(page.locator('#bg-nda-composer-actie')).toHaveCount(0);
  });

  test('negatief: koper krijgt Unauthorized op begeleider-only route (waardering/geschiedenis)', async () => {
    const r = await api('GET', '/mna/waardering/geschiedenis/' + koperCode);
    expect(r.status).toBe(401);
  });

  test('positief: koper ziet vrijgegeven data pas ná vrijgave, dan écht op het scherm', async ({ page }) => {
    // Vóór vrijgave: entiteiten-endpoint leeg voor koper (bestaand, bewezen patroon).
    const voor = await api('GET', '/mna/entiteiten/' + koperCode);
    expect(Array.isArray(voor.json) ? voor.json.length : -1).toBe(0);
    // Begeleider geeft categorie 'financieel' vrij aan de koper.
    // N-81-patroon (4e keer, 30 sep 2026): dit traject is via /adviseur/create aangemaakt (extern) —
    // sinds de muur van 25 sep (SECURITY-INVARIANTS.md #9) weigert /mna/koper-categorieen/ terecht
    // een ADMIN_KEY-aanroep. Gebruik de tussen_code van dit traject, zoals een echte begeleider.
    await api('POST', '/mna/koper-categorieen/' + trajectCode + '?force=1', { headers: { 'x-tussen-key': tussenCode }, body: { categorieen: ['financieel'] } });
    // N-151/N-163 (N-170, 05-11-2026): een vrijgave geeft pas toegang na een geldige NDA. Eerst negatief: vrijgave zonder
    // NDA geeft nog geen data. Dan de NDA via de bestaande documentflow, door de koper zelf getekend (zelfde stappen als
    // tests/e2e-3rollen-regressie.spec.js K3). Ontvanger is het Resend-testadres: geldig voor isEchtEmail, niemand ontvangt een mail.
    const zonderNda = await api('GET', '/mna/entiteiten/' + koperCode);
    expect(Array.isArray(zonderNda.json) ? zonderNda.json.length : -1).toBe(0);
    const BH = { 'x-tussen-key': tussenCode };
    const upd = await api('POST', '/adviseur/traject/update/' + trajectCode, { body: { email, wachtwoord: WW, kantoor_naam: 'E2E Koper Kantoor BV',
      koper_naam: 'E2E Koper Tegenpartij BV', koper_contact: 'E2E Koper', koper_email: 'delivered@resend.dev' } });
    expect(upd.json && upd.json.ok).toBe(true);
    await api('POST', '/mna/tos/activeer/' + trajectCode, { headers: BH });
    const mk = await api('POST', '/mna/tos/document', { headers: BH, body: { profile: 'NDA' } });
    const ndaId = mk.json && mk.json.document_id;
    expect(ndaId, 'NDA-document aangemaakt').toBeTruthy();
    expect((await api('POST', '/mna/tos/document/' + ndaId + '/review-alles', { headers: BH, body: { naam: 'Synth Jurist', hoedanigheid: 'advocaat' } })).status).toBe(200);
    expect((await api('POST', '/mna/tos/document/' + ndaId + '/finaliseer', { headers: BH })).status).toBe(200);
    const vst = await api('POST', '/mna/tos/document/' + ndaId + '/verstuur', { headers: BH, body: { adressaten: ['koper'] } });
    expect(vst.status, 'NDA verstuurd naar het testadres: ' + JSON.stringify(vst.json).slice(0, 200)).toBe(200);
    expect(((await api('POST', '/mna/tos/document/' + ndaId + '/reageren', { headers: { 'x-tussen-key': koperCode }, body: { actie: 'akkoord' } })).json || {}).ok).toBe(true);
    expect(((await api('POST', '/mna/teken', { body: { code: koperCode, document: 'nda', naam: 'Synth Koper Tekenaar' } })).json || {}).ok).toBe(true);
    // Nu moet de koper de daadwerkelijke waarde ook in de UI zien — niet alleen in een API-response.
    await login(page, koperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'koper', null, { timeout: 15000 });
    await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
    await expect(page.getByText('E2E-KOPER-731954')).toBeVisible({ timeout: 10000 });
  });
});

// ───────────────────── 2c. ROL CLICK-THROUGH: MEEKIJKER ─────────────────────
// Meekijker heeft geen mna.html-login maar een apart, volledig read-only portaal
// (viewer.html). Test: echte inlog + voorwaarden-acceptatie + scope_fase-filtering
// zichtbaar in de UI (niet alleen server-side) + het platform belooft "u kunt niets
// wijzigen" — geverifieerd door te controleren dat er buiten het inlogscherm geen
// enkel invoerveld in de DOM staat.
test.describe('Rol Click-Through: meekijker', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — meekijker-rollentest overgeslagen');

  let email, gid, verkoperCode, tussenCode, trajectCode, viewerCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-meekijker-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E Meekijker', bedrijf: 'E2E Meekijker BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true, meekijker: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E Meekijker Kantoor BV', traject_type: 'Verkoop' } } });
    trajectCode = c.json.code;
    verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, tussenpersoon: tussenCode });
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
    // Twee fases gevuld — de meekijker mag straks alleen 'financieel' zien, NIET 'strategisch'.
    await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'financieel', data_json: { omzet3: { value: 'E2E-VIEWER-ZICHTBAAR-482', label: 'Omzet jaar 3' } }, checklist_json: {} } });
    await api('POST', '/mna/save', { body: { code: verkoperCode, fase_id: 'strategisch', data_json: { niche: { value: 'E2E-VIEWER-VERBORGEN-917', label: 'Niche' } }, checklist_json: {} } });
    const v = await api('POST', '/mna/admin/viewer/aanmaken', {
      headers: { 'x-tussen-key': tussenCode },
      body: { traject_id: trajectCode, viewer_naam: 'E2E Testbank', viewer_type: 'bank', scope_fase: 'financieel', toestemming_bevestigd: true },
    });
    viewerCode = v.json && v.json.viewer_code;
  });

  test.afterAll(async () => {
    if (trajectCode) await ruimTestTrajectOp(trajectCode, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('viewer-code werkt, voorwaarden-gate, scope_fase-filtering zichtbaar in UI', async ({ page }) => {
    expect(viewerCode).toBeTruthy();
    const url = IS_STANDAARD_PRODUCTIE ? '/viewer.html' : ('/viewer.html?worker=' + encodeURIComponent(WORKER));
    await page.goto(url);
    await page.locator('#vc-input').fill(viewerCode);
    await page.locator('#vc-login').click();
    // Vertrouwelijkheidsverklaring moet eerst geaccepteerd worden — geen data zonder akkoord.
    await expect(page.locator('#vw-akkoord')).toBeVisible({ timeout: 10000 });
    await page.locator('#vw-akkoord').check();
    await page.locator('#vw-verder').click();
    // Positief: de vrijgegeven fase is echt op het scherm zichtbaar.
    await expect(page.getByText('E2E-VIEWER-ZICHTBAAR-482')).toBeVisible({ timeout: 10000 });
    // Negatief: de NIET-vrijgegeven fase (scope_fase='financieel') staat nergens op het scherm.
    await expect(page.getByText('E2E-VIEWER-VERBORGEN-917')).toHaveCount(0);
    // "Alleen-lezen" is geen loze belofte: buiten het (inmiddels verdwenen) inlogscherm staat geen
    // enkel invoerveld/knop-om-te-wijzigen in de DOM.
    await expect(page.locator('input, textarea')).toHaveCount(0);
  });

  test('negatief: elke schrijfpoging op /mna/viewer/* wordt geweigerd (405)', async () => {
    const r = await api('POST', '/mna/viewer/data', { body: { code: viewerCode } });
    expect(r.status).toBe(405);
  });
});

// ───────────────────── 2d. ROL CLICK-THROUGH: EIGEN SPECIALIST ─────────────────────
// Eigen specialist heeft GEEN eigen portaal-login (bewust, zie worker/34-eigen-specialisten.js)
// — het is een privacy-invariant: Marcel mag de identiteit nooit zien, in geen enkel endpoint.
// De "click-through" voor déze rol is dus geen browserlogin maar het bewijs dat die
// vertrouwelijkheid daadwerkelijk standhoudt: begeleider ziet de specialist, ADMIN_KEY niet —
// zelfs niet via het traject-pad, terwijl ADMIN_KEY vrijwel overal elders wél werkt.
test.describe('Rol Click-Through: eigen specialist', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — eigen-specialist-test overgeslagen');

  let email, gid, tussenCode, trajectCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-eigenspec-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E EigenSpec', bedrijf: 'E2E EigenSpec BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E EigenSpec Kantoor BV', traject_type: 'Verkoop' } } });
    trajectCode = c.json.code;
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: c.json.verkoper_inlogcode || trajectCode, tussenpersoon: tussenCode }); // N-120 batch F
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
  });

  test.afterAll(async () => {
    if (trajectCode) await ruimTestTrajectOp(trajectCode, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('begeleider voegt eigen specialist toe en ziet die terug', async () => {
    const naam = 'E2E Notaris Jansen';
    const toev = await api('POST', '/mna/eigen-specialist', {
      headers: { 'x-tussen-key': tussenCode },
      body: { naam, hoedanigheid: 'Notaris', kantoor: 'E2E Notariskantoor', email: 'notaris@e2e-test.invalid' },
    });
    expect(toev.status).toBe(200);
    expect(toev.json && toev.json.ok).toBe(true);
    const lijst = await api('GET', '/mna/eigen-specialisten/' + trajectCode, { headers: { 'x-tussen-key': tussenCode } });
    expect(lijst.status).toBe(200);
    const namen = (lijst.json.specialisten || []).map(s => s.naam);
    expect(namen).toContain(naam);
  });

  test('negatief: ADMIN_KEY krijgt de identiteit van de eigen specialist NOOIT te zien', async () => {
    // Privacy-invariant (Marcel, 11 sep 2026, verbatim): "ik hoef en mag niet weten wie hij
    // inhuurt." Dit endpoint accepteert daarom UITSLUITEND een echte begeleider-tussen_code —
    // in tegenstelling tot vrijwel elk ander endpoint in dit platform werkt de ADMIN_KEY hier
    // bewust NIET, ook niet via ?code=.
    const viaAdminHeader = await api('GET', '/mna/eigen-specialisten/' + trajectCode, { adminKey: ADMIN });
    expect(viaAdminHeader.status).not.toBe(200);
    const viaAdminAlsCode = await fetch(WORKER + '/mna/eigen-specialisten/' + trajectCode + '?code=' + encodeURIComponent(ADMIN));
    expect(viaAdminAlsCode.status).not.toBe(200);
  });
});

// ───────────────────── 3. DASHBOARD MODULE-GATING ─────────────────────
// Maakt een eigen testtraject via een adviseur met module "contracten" UIT,
// logt in met de tussen-code en verifieert dat de documentknoppen vergrendeld
// (disabled) zijn. Ruimt alle testdata op. Overgeslagen zonder admin-key.
test.describe('Documentknoppen module-gating', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — gating-test overgeslagen');

  let email, gid, tussenCode, trajectCode;

  test.beforeAll(async () => {
    email = 'e2e-ui-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E UI', bedrijf: 'E2E UI BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    // AV + Gebruiksvoorwaarden accepteren (verplicht sinds 5 juli 2026, anders blokkeert /adviseur/create)
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    // Limiet 1, module traject AAN maar contracten UIT
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: false } } });
    // P1-PLAT-1 (live sinds 26 sep 2026): voor een account met kantoor_id heeft het modules-veld
    // van /gebruikers/verkoop geen effect meer — modules zijn per kantoor (kantoor_modules). Het
    // kantoor van een net uitgenodigd account is 'K' + gebruiker-id (zie verify-p1plat1-kantoor.mjs).
    await api('POST', '/mna/admin/kantoren/K' + gid + '/module', { adminKey: ADMIN, body: { module_id: 'contracten', enabled: false } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E UI Gating Kantoor BV', traject_type: 'Verkoop' } } });
    trajectCode = c.json.code;
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: c.json.verkoper_inlogcode || trajectCode, tussenpersoon: tussenCode }); // N-120 batch F
    // Verwerkersovereenkomst vooraf tekenen, anders blokkeert de VOK-popup het dashboard.
    // LET OP: versie moet gelijk zijn aan VOK_VERSIE in mna/04-begeleider-dashboard.js — anders
    // wordt de popup (terecht) opnieuw getoond en faalt deze test.
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });
  });

  test.afterAll(async () => {
    if (trajectCode) await ruimTestTrajectOp(trajectCode, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('module contracten uit → documentknoppen vergrendeld', async ({ page }) => {
    await login(page, tussenCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'tussenpersoon', null, { timeout: 15000 });
    await naarJourneyBijUi2(page);
    // Knoppen bestaan maar zijn disabled (vergrendelde variant)
    for (const id of ['bg-nda-composer-actie', 'bg-dealvoorstel-actie', 'bg-bieding-actie', 'bg-spa-actie']) {
      await toonKaart(page, id);
      await expect(page.locator('#' + id)).toBeVisible();
      await expect(page.locator('#' + id)).toBeDisabled();
    }
  });
});

// ───────────────────── 4. CROSS-ENTITEIT DATABEVEILIGING ─────────────────────
// Regressietest voor de save-race-bug (18 augustus 2026): saveCurrent() las de
// data pas uit op het moment dat de 800ms-debounce-timer afging, niet op het
// moment van aanroepen. Wisselde je binnen die 800ms van entiteit (via de
// "Invullen voor"-kiezer), dan verstuurde de vertraagde save de cijfers van de
// inmiddels actieve entiteit, gelabeld met het entiteit_id van de vorige — de
// twee entiteiten kregen zo elkaars cijfers. Fix: saveCurrent() legt de data nu
// synchroon vast (snapshot) bij aanroepen, niet pas bij het afgaan van de timer.
//
// Mutation-waarden (111111/222222, geen realistische bedragen als 950.000/
// 620.000) zodat besmetting tussen de twee entiteiten onmogelijk te missen is.
test.describe('Cross-entiteit databeveiliging (regressie 18 aug 2026)', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — cross-entiteit-test overgeslagen');

  let email, gid, verkoperCode, vTrajectId, tussenCode, noordId, zuidId;

  test.beforeAll(async () => {
    email = 'e2e-ui-crossentiteit-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E CrossEntiteit', bedrijf: 'E2E CrossEntiteit BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E CrossEntiteit Kantoor BV', traject_type: 'Verkoop' } } });
    vTrajectId = c.json.code; verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, tussenpersoon: tussenCode });
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });

    // begeleiderOfVerkoperAuth vereist bij een begeleidercode expliciet de x-tussen-key-header
    // (verkoper-/traject-id zelf is impliciet toegestaan, tussen_code niet — zie begeleiderAuth()
    // in cloudflare-worker.js). Zonder deze header faalt dit stil met 401, blijven noordId/zuidId
    // undefined, en loopt de test pas later vast op de wachttijd voor S._entiteiten.
    const eNoord = await api('POST', '/mna/entiteiten/' + tussenCode, { headers: { 'x-tussen-key': tussenCode }, body: { naam: 'E2E Regressie Noord B.V.', kvk: '95000001' } });
    noordId = eNoord.json && eNoord.json.id;
    const eZuid = await api('POST', '/mna/entiteiten/' + tussenCode, { headers: { 'x-tussen-key': tussenCode }, body: { naam: 'E2E Regressie Zuid B.V.', kvk: '95000002' } });
    zuidId = eZuid.json && eZuid.json.id;
    if (!noordId || !zuidId) {
      throw new Error('Entiteiten niet aangemaakt in beforeAll — Noord: ' + JSON.stringify(eNoord.json) + ' · Zuid: ' + JSON.stringify(eZuid.json));
    }
  });

  test.afterAll(async () => {
    if (vTrajectId) await ruimTestTrajectOp(vTrajectId, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
  });

  test('snel wisselen van entiteit tijdens invullen mag data niet bij de verkeerde entiteit opslaan', async ({ page }) => {
    // Was: ingelogd als begeleider (tussenCode). Sinds de fase-Financieel-blokkade voor de
    // begeleider (12 sep 2026, "NEE, MOET VERKOPER DOEN") is dat veld voor die rol read-only, dus
    // deze — verder ongerelateerde — cross-entiteit-race kon niet meer via de begeleider getest
    // worden. De race zelf gaat over saveCurrent()'s snapshot-timing, niet over wélke rol tikt, dus
    // overgezet naar de verkoper (die deze fase nog gewoon mag invullen) — de entiteiten zelf blijven
    // via de begeleider-API aangemaakt in beforeAll, dat is ongewijzigd begeleider-only.
    await login(page, verkoperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol === 'verkoper', null, { timeout: 15000 });
    // loadEntiteiten() (aangeroepen tijdens login) is een aparte, niet-afgewachte fetch — expliciet
    // wachten tot beide testentiteiten geladen zijn vóórdat we naar de fase navigeren, anders is de
    // "Invullen voor"-kiezer (die alleen rendert als S._entiteiten al gevuld is) een race conditie.
    await page.waitForFunction(() => window.S && Array.isArray(S._entiteiten) && S._entiteiten.length >= 2, null, { timeout: 15000 });

    // Verkoper heeft geen openBegeleiderFase() (dat is een begeleider-dashboardfunctie) — een verse
    // verkoper start bovendien op het cover-letter-scherm, niet 'main'. Zelfde directe aanpak als
    // de fase-Financieel-UI-test hierboven.
    await page.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex(f => f.id === 'financieel'); renderApp(); });
    await page.waitForSelector('#df_omzet3', { timeout: 15000 });

    // Default moet al op de eerste werkmaatschappij staan (fix "entiteiten vóór groep", 18 aug 2026).
    const actiefBijStart = await page.evaluate(() => S._actieveEntiteit);
    expect(actiefBijStart).toBe(noordId);

    // Noord invullen, meteen wisselen — NIET wachten op de 800ms-debounce.
    await page.locator('#df_omzet3').fill('111111');
    await page.locator('#entiteit-kiezer-form').selectOption(zuidId);

    // Zuid invullen, meteen terugwisselen — weer geen wachttijd.
    await page.locator('#df_omzet3').fill('222222');
    await page.locator('#entiteit-kiezer-form').selectOption(noordId);

    // Nu pas wachten tot alle gedebouncede saves (elk 800ms) daadwerkelijk zijn voltooid.
    await page.waitForTimeout(2000);

    // Verifiëren via een verse API-fetch, niet via in-memory state (die kan toevallig kloppen
    // terwijl de database alsnog het verkeerde cijfer kreeg).
    const terug = await api('POST', '/mna/traject/' + verkoperCode, { body: {} });
    const rijen = (terug.json && terug.json.data) || [];
    const rijNoord = rijen.find(r => r.fase_id === 'financieel' && r.entiteit_id === noordId);
    const rijZuid = rijen.find(r => r.fase_id === 'financieel' && r.entiteit_id === zuidId);
    expect(rijNoord, 'Noord-rij niet gevonden').toBeTruthy();
    expect(rijZuid, 'Zuid-rij niet gevonden').toBeTruthy();
    const djNoord = typeof rijNoord.data_json === 'string' ? JSON.parse(rijNoord.data_json) : rijNoord.data_json;
    const djZuid = typeof rijZuid.data_json === 'string' ? JSON.parse(rijZuid.data_json) : rijZuid.data_json;

    expect(djNoord.omzet3 && djNoord.omzet3.value).toBe('111111');
    expect(djZuid.omzet3 && djZuid.omzet3.value).toBe('222222');
  });
});

// ───────────────────── 5. GELIJKTIJDIGE MULTI-UPLOAD ─────────────────────
// Regressietest voor de batchupload-bug (juli 2026): bij meerdere bestanden
// tegelijk selecteren liep gedeelde state (S._conflicts) door elkaar en konden
// meerdere conflict-dialogen tegelijk opstapelen (zwart scherm). Inmiddels
// gefixt door bestanden sequentieel te verwerken (uploadDocumentenSequentieel)
// + een wachtrij voor conflict-dialogen (S._conflictWachtrij). Deze test
// simuleert exact het oorspronkelijke scenario: één multi-file-select met
// bestanden die elkaar tegenspreken.
//
// Bewust GEEN echte AI-documenten (kost geld, niet-deterministisch) — de drie
// testbestanden zijn CSV's in het "veld,waarde"-formaat, dat de worker 100%
// deterministisch parst zonder AI-aanroep (zie backend/worker/14-document-
// upload-analyse.js). Ze geven bewust een oplopend afwijkend cijfer voor
// dezelfde jaaromzet (boekjaar 2025), zodat bestand 2 conflicteert met
// bestand 1 én bestand 3 conflicteert met bestand 2 — twee conflict-dialogen
// die vlak na elkaar zouden willen openen.
test.describe('Gelijktijdige multi-upload', () => {
  test.skip(!ADMIN, 'Geen admin-key (ADMIN_KEY / --key=) — multi-upload-test overgeslagen');

  let email, gid, verkoperCode, vTrajectId, tussenCode, tmpDir;

  test.beforeAll(async () => {
    email = 'e2e-ui-multiupload-' + Date.now() + '@bisschopsfinancing.test';
    const uit = await api('POST', '/gebruikers/uitnodigen', { adminKey: ADMIN, body: { naam: 'E2E MultiUpload', bedrijf: 'E2E MultiUpload BV', email } });
    gid = uit.json.id;
    await api('POST', '/gebruikers/activeer', { body: { token: uit.json.token, wachtwoord: WW } });
    await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } });
    await api('POST', '/gebruikers/verkoop/' + gid, { adminKey: ADMIN, body: { traject_limiet: 1, modules: { traject: true, contracten: true } } });
    const c = await api('POST', '/adviseur/create', { body: { email, wachtwoord: WW, traject: { kantoor_naam: 'E2E MultiUpload Kantoor BV', traject_type: 'Verkoop' } } });
    vTrajectId = c.json.code; verkoperCode = c.json.verkoper_inlogcode || c.json.code; // N-120 batch F: werkende verkoper-inlogcode
    tussenCode = c.json.tussen_code;
    await accepteerPlatformvoorwaarden({ verkoper: verkoperCode, tussenpersoon: tussenCode });
    await api('POST', '/mna/vok/teken', { body: { code: tussenCode, naam: 'E2E Test', versie: VOK_VERSIE, email } });

    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e-multiupload-'));
    const inhoud = (omzet) => `veld,waarde\nomzet,${omzet}\nboekjaar,2025\n`;
    fs.writeFileSync(path.join(tmpDir, 'doc1.csv'), inhoud(1000000));
    fs.writeFileSync(path.join(tmpDir, 'doc2.csv'), inhoud(1200000));
    fs.writeFileSync(path.join(tmpDir, 'doc3.csv'), inhoud(1500000));
  });

  test.afterAll(async () => {
    if (vTrajectId) await ruimTestTrajectOp(vTrajectId, tussenCode); // N-104: extern testtraject → staging-only opruimroute
    if (gid) await verwijderTestGebruiker(gid, ADMIN);
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('drie bestanden tegelijk: geen dropped bestand, dialogen stapelen niet op', async ({ page }) => {
    await login(page, verkoperCode);
    await page.waitForFunction(() => window.S && S.traject && S.rol, null, { timeout: 15000 });
    await page.evaluate(() => {
      S.screen = 'main';
      var fi = FASES.findIndex(function (f) { return f.id === 'financieel'; });
      S.fase = fi >= 0 ? fi : 0;
      renderApp();
    });

    const input = page.locator('input[type="file"][multiple]');
    await input.setInputFiles([
      path.join(tmpDir, 'doc1.csv'),
      path.join(tmpDir, 'doc2.csv'),
      path.join(tmpDir, 'doc3.csv'),
    ]);

    // Alle drie bestanden verwerkt (sequentieel) — status-tekst is dan weer leeg.
    await page.waitForFunction(() => {
      var el = document.getElementById('upload-status-financieel');
      return el && el.textContent === '';
    }, null, { timeout: 30000 });

    // Geen enkel bestand kwijtgeraakt (het oorspronkelijke batchupload-bug-symptoom).
    const aantalDocs = await page.evaluate(() => (DOCS['financieel'] || []).length);
    expect(aantalDocs).toBe(3);

    // Twee echte conflicten verwacht (doc2 vs doc1, doc3 vs doc2) — maar nooit meer dan
    // één dialoog gelijktijdig op het scherm; de tweede moet in de wachtrij staan (of iets later
    // alsnog verschijnen als de eigen 300ms-timer nog niet was afgevuurd toen de eerste al openging).
    // Race-conditie-fix (26 juli 2026, herzien na een tweede, live-productie-flake): eerder wachtte
    // deze test EERST op _conflictWachtrij.length>=1 vóórdat de dialoog gecheckt werd. Dat neemt aan
    // dat doc2's dialoog-timer altíjd eerder vuurt dan doc3's — in theorie zo (doc2 wordt eerder
    // gescheduled, sequentieel vóór doc3), maar bij variabele productie-latency (echte fetch-
    // round-trips naar de live worker, i.p.v. lokale timing) bleek dat niet hard genoeg gegarandeerd.
    // Nu: direct wachten op de zichtbare dialoogtekst zelf (ongeacht via welk pad — meteen getoond
    // of via de wachtrij), en pas ná het wegklikken van de eerste controleren dat de wachtrij leeg is.
    // Dat test dezelfde garantie (geen dropped/gestapelde dialogen) zonder aanname over vuurvolgorde.
    //
    // Diagnostiek (5 sep 2026): deze test bleek intermitterend te falen (0 dialogen na 10s), maar
    // alléén wanneer hij ná de andere 17 tests in de volledige suite draait (8/8 geslaagd in
    // isolatie) — wijst op timing die gevoelig is voor systeembelasting/netwerklatency naar de
    // live worker, niet een altijd-foute logicafout. Bij een volgende mislukking dit meteen loggen
    // i.p.v. alleen "Expected 1, Received 0" te zien — scheelt een hele herhaal-sessie.
    if ((await page.getByText('Afwijkende waarden gevonden').count()) === 0) {
      const diag = await page.evaluate(() => ({
        conflicts: window.S && window.S._conflicts,
        wachtrij: window.S && window.S._conflictWachtrij,
        dialoogOpen: window.S && window.S._conflictDialoogOpen,
        opySlotJaar: window.S && window.S._opySlotJaar,
        opy: window.S && window.S._opy,
        docSource: window.S && window.S._docSource,
        financieelOmzet3: window.S && window.S.data && window.S.data.financieel_omzet3,
      })).catch(e => ({ evalError: String(e) }));
      console.log('DIAGNOSE multi-upload (vóór de assertion, dialoog nog niet zichtbaar):', JSON.stringify(diag));
    }
    await expect(page.getByText('Afwijkende waarden gevonden')).toHaveCount(1, { timeout: 10000 });

    // Eerste dialoog wegklikken → de tweede (al in de wachtrij, of alsnog net op tijd) moet nu verschijnen.
    await page.getByRole('button', { name: 'Alles behouden' }).click();
    await expect(page.getByText('Afwijkende waarden gevonden')).toHaveCount(1, { timeout: 10000 });
    let wachtrijLengte = await page.evaluate(() => (S._conflictWachtrij || []).length);
    expect(wachtrijLengte).toBe(0);

    // Tweede dialoog ook wegklikken → alles opgelost, geen dialoog meer over.
    await page.getByRole('button', { name: 'Alles behouden' }).click();
    await expect(page.getByText('Afwijkende waarden gevonden')).toHaveCount(0);
    const dialoogOpen = await page.evaluate(() => !!S._conflictDialoogOpen);
    expect(dialoogOpen).toBe(false);
  });
});
