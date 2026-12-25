// FIN-1 herstel: een kolommenbalans die wordt ingelezen terwijl het scherm de bestaande balansen nog laadt, mag niet stil verloren lijken te gaan.
// Het laden wordt hier bewust vertraagd (4 s) zodat de race elke keer optreedt. Lokaal, synthetisch, geen communicatie.
import * as H from './harness.mjs'; import fs from 'node:fs';
const T = await H.nieuwTraject('TEST Eerste inlezing'); await H.start();
const csv = H.PAKKET + '/testgegevens/TEST-Jansen-kolommenbalans-2023.csv';
const jaren = async (p) => ((await p.locator('#kb-panel').innerText()).match(/Boekjaar \d+ · \w+/g) || []);
try {
  H.test('FIN-1-eerste-inlezing');
  const p = await H.pagina();
  await p.route('**/mna/kolommenbalans?*', async (r) => { await new Promise((x) => setTimeout(x, 4000)); await r.fallback(); });
  await H.inloggen(p, T.B, 'begeleider'); await H.naarFase(p, 'financieel'); await p.locator('#kb-panel').waitFor();
  const lees = async () => { await p.selectOption('#kb-jaar', '2023'); await p.setInputFiles('#kb-bestand', csv); await p.locator('#kb-panel button', { hasText: 'Inlezen' }).click(); };
  await lees(); await new Promise((x) => setTimeout(x, 800));
  const txt = await p.locator('#kb-panel').innerText(); 
  H.ck('direct inlezen tijdens het laden: duidelijke melding, geen stil verlies', /nog geladen/.test(txt), txt.slice(0, 200));
  H.ck('direct inlezen tijdens het laden: er is niets half opgeslagen', H.sql("SELECT COUNT(*) n FROM mna_kolommenbalans WHERE traject_id=" + H.q(T.V))[0].n === 0);
  await p.waitForFunction(() => !document.getElementById('kb-panel').innerText.includes('Laden'), null, { timeout: 15000 }).catch(() => {});
  await new Promise((x) => setTimeout(x, 6000));
  H.ck('ook ná het late antwoord van het laden is er niets ingelezen (geen verloren of heimelijk uitgevoerde inlezing)', H.sql("SELECT COUNT(*) n FROM mna_kolommenbalans WHERE traject_id=" + H.q(T.V))[0].n === 0 && (await jaren(p)).length === 0, JSON.stringify(await jaren(p)));
  await lees(); await p.waitForFunction(() => !/Bezig…/.test(document.getElementById('kb-panel').innerText), null, { timeout: 25000 }); await new Promise((x) => setTimeout(x, 800));
  H.ck('na het laden: inlezen lukt en het jaar staat in het scherm', (await jaren(p)).some((j) => /2023 · Gereed/.test(j)), JSON.stringify(await jaren(p)));
  const p2 = await H.pagina(); await H.inloggen(p2, T.B, 'begeleider'); await H.naarFase(p2, 'financieel'); await p2.locator('#kb-panel').waitFor(); await new Promise((x) => setTimeout(x, 2500));
  H.ck('in een nieuwe sessie staat het jaar er nog (opgeslagen)', (await jaren(p2)).some((j) => /2023 · Gereed/.test(j)), JSON.stringify(await jaren(p)));
  // Laden mislukt: geen eeuwige "worden nog geladen"-melding; de gebruiker krijgt de juiste melding en kan opnieuw laden.
  const p3 = await H.pagina(); let eerste = true;
  await p3.route('**/mna/kolommenbalans?*', async (r) => { if (eerste) { eerste = false; await r.abort(); } else await r.fallback(); });
  await H.inloggen(p3, T.B, 'begeleider'); await H.naarFase(p3, 'financieel'); await p3.locator('#kb-panel').waitFor();
  await p3.locator('[data-testid=kb-opnieuw]').waitFor({ timeout: 40000 });
  await p3.selectOption('#kb-jaar', '2022'); await p3.setInputFiles('#kb-bestand', csv); await p3.locator('#kb-panel button', { hasText: 'Inlezen' }).click();
  const t3 = await p3.locator('#kb-panel').innerText();
  H.ck('laden mislukt: melding zegt dat laden mislukte (niet "nog geladen") en dat er niets is gewijzigd', /konden niet worden geladen/.test(t3) && !/worden nog geladen/.test(t3), t3.slice(0, 260));
  H.ck('laden mislukt: het gekozen boekjaar blijft staan', (await p3.locator('#kb-jaar').inputValue()) === '2022');
  H.ck('laden mislukt: niets opgeslagen', H.sql("SELECT COUNT(*) n FROM mna_kolommenbalans WHERE traject_id=" + H.q(T.V) + " AND jaar=2022")[0].n === 0);
  await p3.locator('[data-testid=kb-opnieuw]').click(); await p3.waitForFunction(() => !document.getElementById('kb-panel').innerText.includes('Laden…') && !document.querySelector('[data-testid=kb-opnieuw]'), null, { timeout: 40000 });
  H.ck('opnieuw laden herstelt: de bestaande balans (2023) staat er', (await jaren(p3)).some((j) => /2023/.test(j)), JSON.stringify(await jaren(p3)));
  H.ck('geen scriptfouten', H.fouten.length === 0, H.fouten.join('|').slice(0, 200));
} catch (e) { console.log('FOUT', e.stack.slice(0, 500)); H.ck('uitvoering zonder uitzondering', false, e.message); }
await H.opruimen(T.V); await H.stop(); H.bewaar('fin1');
