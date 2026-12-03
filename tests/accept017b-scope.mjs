// R-ACC017B P1 (03-12-2026): late antwoorden op opslaanverzoeken mogen nooit in een ander dossier/sessie landen.
// Offline: laadt de echte mna/16-financieel.js in een VM met een stub-transport (geen netwerk, geen model).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(dir, '..', 'mna', '16-financieel.js'), 'utf8');
let ok = 0, fail = 0; const t = (naam, c) => { if (c) { ok++; console.log('  ✓ ' + naam); } else { fail++; console.log('  ✗ ' + naam); } };
function omgeving() {
  const wacht = []; const posts = [];
  const el = () => ({ value: '', setAttribute() {}, getAttribute() { return null; }, innerHTML: '' });
  const ctx = {
    S: { code: 'A', rol: 'tussen', fase: 0, _bgKey: 'sessie-1' }, FASES: [{ id: 'financieel' }], WORKER: 'https://stub',
    isTussen: () => true, isVerkoper: () => false, renderApp() {}, ge: () => null, veldInvoer: (e) => e.value,
    confirm: () => true, setTimeout: (f) => 0, console,
    document: { getElementById: () => null, querySelectorAll: () => [], body: { contains: () => true } },
    fetchMetTimeout(url, opts) { return new Promise((res) => { const r = { url, opts, antwoord(status, d) { res({ status, json: () => Promise.resolve(d) }); } }; wacht.push(r); if (opts && opts.method === 'POST') posts.push(r); }); },
  };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
  return { ctx, wacht, posts, vlak: () => new Promise((r) => setImmediate(r)) };
}
const EA = (rev, tag) => ({ equityanalyse: { rev, data: { tag, twistpunten: [] } } });
const TV = (rev, tag) => ({ transactievorm: { rev, tag } });
const WK = (rev, tag) => ({ werkkapitaal: { rev, tag } });

async function scenario(naam, opzet, bewaar, laadB, antwoord, controleer) {
  console.log(naam);
  const o = omgeving(); const c = o.ctx;
  opzet(c, o); await o.vlak();
  bewaar(c); const post = o.posts[o.posts.length - 1];
  laadB(c, o); await o.vlak();
  post.antwoord(...antwoord); await o.vlak(); await o.vlak();
  controleer(c, post);
}
// Opzet: dossier A geladen, gebruiker slaat op, stapt over naar B (B geladen), dan komt het late A-antwoord.
const eaOpzet = (c, o) => { c.finEaLaad(); o.wacht.shift().antwoord(200, EA(2, 'A')); };
const eaNaarB = (c, o) => { c.S.code = 'B'; c.S._bgKey = 'sessie-2'; c.finEaLaad(); o.wacht.filter((w) => w.opts.method === 'GET').pop().antwoord(200, EA(9, 'B')); };
for (const [status, d] of [[200, EA(3, 'A')], [409, EA(5, 'A')], [500, { error: 'x' }], [0, null]]) {
  await scenario('Equity-analyse: laat ' + status + ' van A na overstap naar B', eaOpzet, (c) => c.finEaBewaar(), eaNaarB, [status, d], (c) => {
    t('data blijft van B', c.FIN_EA.data.data.tag === 'B' && c.FIN_EA.data.rev === 9);
    t('concept blijft van B', c.FIN_EA.concept.tag === 'B');
    t('geen melding van A', c.FIN_EA.melding === null);
    t('niet bezig in B', c.FIN_EA.bezig === false);
  });
}
await scenario('Equity-analyse: uitloggen en opnieuw inloggen (zelfde dossier, nieuwe sessie)', eaOpzet, (c) => c.finEaBewaar(), (c) => { c.S._bgKey = 'sessie-nieuw'; }, [200, EA(3, 'A-oud')], (c) => {
  t('antwoord uit vorige sessie genegeerd', c.FIN_EA.data.rev === 2 && c.FIN_EA.melding === null);
  t('bezig-vlag vrijgegeven (geen nieuwer verzoek)', c.FIN_EA.bezig === false);
});
await scenario('Equity-analyse: zelfde dossier, normaal antwoord wordt verwerkt (positief)', eaOpzet, (c) => c.finEaBewaar(), () => {}, [200, EA(3, 'A')], (c) => {
  t('opgeslagen versie 3 verwerkt', c.FIN_EA.data.rev === 3 && c.FIN_EA.melding && c.FIN_EA.melding.soort === 'ok');
});
// Transactievorm (bewijs: bewaarknop leest DOM; lege tabel = lege posten, voldoende om de callback te raken)
const tvOpzet = (c, o) => { c.finTvLaad(); o.wacht.shift().antwoord(200, TV(1, 'A')); };
for (const [status, d] of [[200, TV(2, 'A')], [409, TV(4, 'A')]]) {
  await scenario('Transactievorm: laat ' + status + ' van A na overstap naar B', tvOpzet, (c) => c.finTvBewaar(), (c, o) => { c.S.code = 'B'; c.finTvLaad(); o.wacht.filter((w) => w.opts.method === 'GET').pop().antwoord(200, TV(7, 'B')); }, [status, d], (c) => {
    t('data blijft van B', c.FIN_TV.data.tag === 'B' && c.FIN_TV.data.rev === 7);
    t('geen melding van A', c.FIN_TV.melding === null);
    t('niet bezig in B', c.FIN_TV.bezig === false);
  });
}
// Werkkapitaal
const wkOpzet = (c, o) => { c.finWkLaad(); o.wacht.shift().antwoord(200, WK(1, 'A')); };
await scenario('Werkkapitaal: laat 409 van A na overstap naar B', wkOpzet, (c) => c.finWkBewaar({}, 'ok'), (c, o) => { c.S.code = 'B'; c.finWkLaad(); o.wacht.filter((w) => w.opts.method === 'GET').pop().antwoord(200, WK(6, 'B')); }, [409, WK(3, 'A')], (c) => {
  t('data blijft van B', c.FIN_WK.data.tag === 'B');
  t('geen melding van A', c.FIN_WK.melding === null && c.FIN_WK.bezig === false);
});
// Basispaneel (finPost): A-antwoord mag FIN.data van B niet overschrijven
await scenario('Financieel basispaneel: laat 200 van A na overstap naar B', (c, o) => { c.finLaad(); o.wacht.shift().antwoord(200, { ok: true, jaren: [], tag: 'A' }); }, (c) => c.finPost('posten', {}, 'ok'), (c, o) => { c.S.code = 'B'; c.finLaad(); o.wacht.filter((w) => w.opts.method === 'GET').pop().antwoord(200, { ok: true, jaren: [], tag: 'B' }); }, [200, { ok: true, jaren: [], tag: 'A2' }], (c) => {
  t('data blijft van B', c.FIN.data.tag === 'B');
  t('geen melding van A', c.FIN.melding === null && c.FIN.bezig === false);
});
// Dealvoorstel-hint: EBITDA van A nooit in het dealvoorstel van B
{
  console.log('Dealvoorstel-hint: laat antwoord van A na overstap naar B');
  const o = omgeving(); const c = o.ctx; const doel = { innerHTML: 'leeg', querySelector: () => null };
  c.finDealvoorstelHint(doel); c.S.code = 'B';
  o.wacht.shift().antwoord(200, { ok: true, jaren: [{ jaar: 2025, genormaliseerd: { ebitda: 123456, omzet: 1 } }], normalisaties: [], prognose: { status: 'concept', jaren: [] } }); await o.vlak(); await o.vlak();
  t('geen EBITDA-bron van A gezet', c.FIN_EBITDA_BRON === null);
  t('hint niet getekend', doel.innerHTML === 'leeg');
}
console.log(`\n${ok} geslaagd, ${fail} mislukt`); process.exit(fail ? 1 : 0);
