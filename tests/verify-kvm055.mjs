// KVM-055 (16-12-2026): runtimeproef van het testcentrum op STAGING met twee fictieve testers; .invalid-adressen, geen AI, geen mail, ruimt op.
// Gebruik: (set -a; . tests/.env.staging.local; set +a; WORKER_URL=<staging> KVM_BE_DIR=<backend> node tests/verify-kvm055.mjs)
import { spawnSync } from 'child_process';
import { WORKER, leesAdminKey, api, check, kop, samenvatting, zetMfaUitVoorTest, d1 } from './lib.mjs';
if (!/kantoorinzicht-staging/.test(WORKER)) { console.log('Alleen tegen staging.'); process.exit(1); }
const ADMIN = leesAdminKey(); if (!ADMIN) { console.log('Geen staging-admin-key.'); process.exit(1); }
const stamp = Date.now(), WW = 'FictiefTest!K055_' + stamp, TC = '/mna/testcentrum', ids = [], A = { adminKey: ADMIN };
async function nieuw(naam) {
  const email = 'k055-' + naam.toLowerCase() + '-' + stamp + '@e2e-test.koersvoormorgen.invalid';
  const u = await api('POST', '/gebruikers/uitnodigen', { ...A, body: { naam: 'DAILY_QA K055 ' + naam, bedrijf: 'DAILY_QA K055 Kantoor ' + naam, email } });
  if (!u.json || !u.json.token) throw new Error('uitnodigen: HTTP ' + u.status);
  ids.push(u.json.id); await api('POST', '/gebruikers/activeer', { body: { token: u.json.token, wachtwoord: WW } });
  await api('POST', '/gebruiker/voorwaarden/accepteren', { body: { email, wachtwoord: WW } }); zetMfaUitVoorTest(email);
  return { id: u.json.id, h: { headers: { 'x-gebruiker-token': (await api('POST', '/adviseur/trajecten', { body: { email, wachtwoord: WW } })).json.sessie_token } } };
}
const png = 'data:image/png;base64,' + Buffer.concat([Buffer.from('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='.split(',')[1], 'base64'), Buffer.alloc(64)]).toString('base64'); // server eist minimaal 100 bytes
let bid;
try {
  const a = await nieuw('Een'), b = await nieuw('Twee'), ses = async (g) => (await api('POST', TC + '/sessie', { ...g.h, body: {} })).json;
  kop('Toewijzen en sessie');
  check('zonder toewijzing: niet toegewezen', (await ses(a)).toegewezen === false);
  check('beheer zonder sleutel: 401', (await api('GET', TC + '/beheer/overzicht')).status === 401);
  check('beheer met adviseurssessie: 401', (await api('GET', TC + '/beheer/overzicht', a.h)).status === 401);
  for (const g of [a, b]) check('toegewezen', (await api('POST', TC + '/beheer/toewijzen', { ...A, body: { programma: 'maes-acceptatie', gebruiker_id: g.id } })).status === 200);
  const S = async (g) => ({ headers: { 'x-test-sessie': (await ses(g)).sessie } }), sa = await S(a), sb = await S(b);
  const mijn = (await api('GET', TC + '/mijn', sa)).json; check('testomgeving herkenbaar, versie bekend', mijn.omgeving === 'Testomgeving' && mijn.versie !== 'onbekend', mijn.versie);
  check('zonder sessie: 401', (await api('GET', TC + '/mijn')).status === 401);
  kop('Resultaat, bevinding en hertest');
  const res = (t, b2, s) => api('POST', TC + '/resultaat', { ...(s || sa), body: { test_id: t, stappen: [], notitie: '', werkelijk: '', rev: 0, ...b2 } });
  check('voortgang bewaard', (await res('B1', { status: 'bezig', stappen: [0] })).status === 200);
  const niet = mijn.tests.find((t) => !t.gereed); check('NOT READY niet uitvoerbaar (409)', (await res(niet.id, { status: 'geslaagd' })).status === 409, niet.id);
  const m = { idem: 'verify' + stamp, titel: 'DAILY_QA fictieve fout', toelichting: 'Bij code E9GZ8RHX en wachtwoord: Geheim123! ging het mis', soort: 'functioneel', scherm: 'Relaties', rol: 'adviseur', test_id: 'B1', beeld: png, technisch: { pagina: '/adv.html', fouten: [], mislukte_aanvragen: ['GET /mna/x gaf 500'] } };
  const n = await api('POST', TC + '/bevinding', { ...sa, body: m }), n2 = await api('POST', TC + '/bevinding', { ...sa, body: m }); bid = n.json.bevinding && n.json.bevinding.id;
  check('melding bewaard, dubbel versturen geeft dezelfde', n.status === 200 && n2.json.bevinding.id === bid, n.status);
  const rij = (await api('GET', TC + '/beheer/bevinding/' + bid, A)); check('geen code of wachtwoord in de melding', rij.status === 200 && !/E9GZ8RHX|Geheim123/.test(JSON.stringify(rij.json)));
  const bld = async (p, h) => fetch(WORKER + TC + p, { headers: h }); const eigen = await bld('/bevinding/' + bid + '/beeld', sa.headers); check('afbeelding terug uit opslag', eigen.status === 200 && eigen.headers.get('content-type') === 'image/png');
  check('andere tester: melding en afbeelding 404', (await api('GET', TC + '/bevinding/' + bid, sb)).status === 404 && (await bld('/bevinding/' + bid + '/beeld', sb.headers)).status === 404);
  check('geslaagd geweigerd zolang fout open is', (await res('B1', { status: 'geslaagd', rev: 1 })).json.code === 'OPEN_FOUT');
  let rev = Number(rij.json.bevinding.rev); for (const st of ['in_beoordeling', 'in_behandeling', 'opgelost', 'gereed_hertest']) { const r = await api('POST', TC + '/beheer/bevinding/' + bid, { ...A, body: { rev, status: st, soort: 'functioneel', master: 'KVM-010', toelichting: 'Fictief hersteld' } }); check('beheer: ' + st, r.status === 200, r.status); rev = Number(r.json.bevinding && r.json.bevinding.rev); }
  check('beheer keurt de hertest niet goed', (await api('POST', TC + '/beheer/bevinding/' + bid, { ...A, body: { rev, status: 'hertest_geslaagd', soort: 'functioneel', toelichting: 'x' } })).status >= 400);
  check('hertest door de tester', (await api('POST', TC + '/bevinding/' + bid + '/hertest', { ...sa, body: { geslaagd: true, toelichting: '' } })).status === 200);
  const g = await res('B1', { status: 'geslaagd', stappen: [0, 1, 2, 3], rev: 1 }); check('daarna geslaagd', g.status === 200, g.status);
  const ex = await api('POST', TC + '/beheer/export', { ...A, body: { ids: [bid] } }); check('export met MASTER-koppeling', /KVM-010/.test(ex.json.tekst || ''));
} finally {
  kop('OPRUIMEN');
  const L = ids.map((i) => "'" + i + "'").join(',');
  if (L) {
    const k = d1('SELECT beeld_sleutel s FROM test_bevinding WHERE beeld_sleutel IS NOT NULL AND gebruiker_id IN (' + L + ')') || [], dir = process.env.KVM_BE_DIR;
    for (const r of (Array.isArray(k) ? k : k.results || [])) { const x = spawnSync('npx', ['wrangler', 'r2', 'object', 'delete', 'kantoorinzicht-docs-staging/' + r.s, '--remote'], { cwd: dir, encoding: 'utf8' }); check('testafbeelding verwijderd', x.status === 0); }
    d1('DELETE FROM test_bevinding_log WHERE bevinding_id IN (SELECT id FROM test_bevinding WHERE gebruiker_id IN (' + L + '))');
    d1('DELETE FROM test_resultaat WHERE toewijzing_id IN (SELECT id FROM test_toewijzing WHERE gebruiker_id IN (' + L + '))');
    for (const t of ['test_bevinding', 'test_toewijzing']) d1('DELETE FROM ' + t + ' WHERE gebruiker_id IN (' + L + ')');
    for (const i of ids) { await api('POST', '/gebruikers/deactiveer/' + i, A); for (const t of ['kantoor_module_audit', 'kantoor_modules']) d1('DELETE FROM ' + t + " WHERE kantoor_id='K" + i + "'"); d1("DELETE FROM kantoren WHERE id='K" + i + "'"); }
    const o = d1('SELECT COUNT(*) n FROM test_toewijzing WHERE gebruiker_id IN (' + L + ')'); check('geen testcentrumgegevens over', /"?n"?:\s*0/.test(JSON.stringify(o)), JSON.stringify(o));
  }
  samenvatting();
}
