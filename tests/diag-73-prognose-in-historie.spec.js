// #73 reproductie (13-11-2026): komen prognosecijfers stil in de historische velden omzet1/2/3 terecht? Zonder AI:
// de bestaande vullogica (_autoFillFromExtractionBody, mna/02) wordt in de browser aangeroepen met synthetische
// extractieresultaten (zoals de AI ze aanlevert). Geen upload, geen backendmutatie, geen kosten.
import { test, expect } from '@playwright/test';

test('prognosedocument verdringt historische jaren in omzet1/2/3', async ({ page }) => {
  await page.goto('/mna.html');
  await page.waitForFunction(() => typeof window._autoFillFromExtractionBody === 'function' || typeof _autoFillFromExtractionBody === 'function');
  const r = await page.evaluate(() => {
    S.data = {}; S._opy = {}; S._opySlotJaar = {}; S._docSource = {}; S._docJaar = {}; S._conflicts = [];
    const fill = (velden, naam) => { S._conflicts = []; _autoFillFromExtractionBody('financieel', velden, false, naam, {}); return S._conflicts.slice(); };
    const J = new Date().getFullYear(); // jaren lopen mee: een vast jaartal is na Oud en Nieuw geen toekomstjaar meer
    fill({ omzet_per_jaar: { [J - 3]: '1000000', [J - 2]: '1100000', [J - 1]: '1200000' }, boekjaar: String(J - 1) }, 'Jaarrekening ' + (J - 1) + '.pdf');
    const naJaarrekening = { o1: S.data.financieel_omzet1, o2: S.data.financieel_omzet2, o3: S.data.financieel_omzet3, slots: JSON.stringify(S._opySlotJaar) };
    const conflicten = fill({ omzet_per_jaar: { [J]: '1350000', [J + 1]: '1500000' } }, 'Prognose ' + J + '-' + (J + 1) + '.xlsx');
    return { naJaarrekening, naPrognose: { o1: S.data.financieel_omzet1, o2: S.data.financieel_omzet2, o3: S.data.financieel_omzet3, slots: JSON.stringify(S._opySlotJaar), bron3: S._docSource.financieel_omzet3 }, conflicten: conflicten.map((c) => c.key + ':' + c.huidig + '->' + c.nieuw) };
  });
  console.log(JSON.stringify(r, null, 1));
  // Verwacht gedrag volgens #73: historische velden blijven de drie afgesloten jaren uit de jaarrekening.
  expect.soft(r.naPrognose.o3, 'omzet3 (meest recent historisch) blijft het laatste afgesloten jaar uit de jaarrekening').toBe('1200000');
});
