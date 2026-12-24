// KVM-040 herstel (review R-KVM040-zonec P2-2): wrMedWijzig stuurt alleen gewijzigde velden mee. Offline, echte functietekst uit
// adv-werkruimte.js in een vm met stubs. Fictieve gegevens.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('../adv-werkruimte.js', import.meta.url), 'utf8');
const m = src.match(/function wrMedWijzig\(e, id\) \{[\s\S]*?\n\}\n/);
assert.ok(m, 'wrMedWijzig gevonden');
let n = 0; const ok = (c, t) => { assert.ok(c, t); n++; console.log('✓ ' + t); };
function draai(oud, nieuw) {
  const calls = []; let melding = null;
  const ctx = { WR: { bezig: false }, wrApi: (me, pad, b) => { calls.push({ me, pad, b }); return Promise.resolve({ status: 200, json: {} }); }, wrMedVan: () => oud, wrMedNa: (r, t) => { melding = t; }, encodeURIComponent, Object };
  vm.createContext(ctx); vm.runInContext(m[0], ctx);
  const veld = (v) => ({ value: v });
  const f = { naam: veld(nieuw.naam), rol: veld(nieuw.rol), relatietoegang: veld(nieuw.relatietoegang), querySelector: () => ({ disabled: false }) };
  if ('financien' in nieuw) f.financien = veld(nieuw.financien);
  const ev = { preventDefault() {}, target: f };
  const ret = ctx.wrMedWijzig(ev, 'gL');
  return { calls, ret };
}
const oud = { id: 'gL', naam: 'Synth Lid', rol: 'lid', relatietoegang: 'team', financien: 'mutatie' };
let r = draai(oud, { naam: 'Synth Lid Nieuw', rol: 'lid', relatietoegang: 'team', financien: 'mutatie' });
ok(r.calls.length === 1 && JSON.stringify(r.calls[0].b) === JSON.stringify({ naam: 'Synth Lid Nieuw' }), 'alleen de gewijzigde naam gaat mee, het (verouderde) financiële recht niet');
r = draai(oud, { naam: 'Synth Lid', rol: 'lid', relatietoegang: 'team', financien: 'inzage' });
ok(JSON.stringify(r.calls[0].b) === JSON.stringify({ financien: 'inzage' }), 'alleen het gewijzigde financiële recht gaat mee');
r = draai(oud, { naam: 'Synth Lid', rol: 'lid', relatietoegang: 'eigen', financien: 'mutatie' });
ok(JSON.stringify(r.calls[0].b) === JSON.stringify({ relatietoegang: 'eigen' }), 'alleen de gewijzigde relatietoegang gaat mee');
r = draai({ id: 'gO', naam: 'Synth Eigenaar', rol: 'eigenaar', relatietoegang: 'team', financien: 'mutatie' }, { naam: 'Synth Eigenaar', rol: 'lid', relatietoegang: 'team' });
ok(JSON.stringify(r.calls[0].b) === JSON.stringify({ rol: 'lid' }) && !('financien' in r.calls[0].b), 'eigenaar → medewerker: alleen de rol gaat mee (geen financieel formulierveld voor een eigenaar)');
r = draai(oud, { naam: 'Synth Lid', rol: 'lid', relatietoegang: 'team', financien: 'mutatie' });
ok(r.calls.length === 1 && JSON.stringify(r.calls[0].b) === '{}', 'niets gewijzigd: lege wijziging, geen terugzetting');
ok(r.ret === false, 'formulier wordt niet native verzonden');
console.log('\n✓ KVM-040 wijzigformulier: ' + n + ' controles groen');
