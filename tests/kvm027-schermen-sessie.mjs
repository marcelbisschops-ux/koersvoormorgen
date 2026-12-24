// Offline: intake en organogram blijven gebonden aan het dossier van de selectie (R-K027-INTAKE P1).
import fs from 'node:fs'; import vm from 'node:vm';
let mis = 0, ok = 0; const check = (n, c, x) => { if (c) ok++; else { mis++; console.log('  ✗ ' + n + (x === undefined ? '' : ' | ' + JSON.stringify(x))); } };
const el = () => ({ style: {}, setAttribute() {}, remove() {}, set innerHTML(v) {}, textContent: '', checked: false, value: '' });
const maak = (bestand) => {
  const uploads = [], c = { S: { code: 'A', _entiteiten: [] }, isTussen: () => true, isKoper: () => false, toast() {}, esc: String, WORKER: 'x',
    document: { getElementById: () => el(), createElement: el, body: { appendChild() {} } }, fetchMetTimeout: async () => ({ ok: true, json: async () => ({ ok: true, aantal: 0 }) }),
    setTimeout, console, confirm: () => true };
  c.uploadDocument = async () => { uploads.push(c.S.code); if (c.naUpload) c.naUpload(); return { soort: 'ok' }; };
  vm.createContext(c); vm.runInContext(fs.readFileSync(new URL('../mna/' + bestand, import.meta.url), 'utf8'), c);
  return { c, uploads };
};
const klaarzetten = (c) => vm.runInContext("KVM_INTAKE = { code: 'A', bezig: false, plan: { regels: [{}, {}, {}], samenvatting: {}, ai: {} }, bestanden: [0,1,2].map((i) => ({ naam: 'f' + i, file: {}, fase: 'financieel', aan: true })) }; kvmIntakeRender = () => {};", c);
let { c, uploads } = maak('30-dossierintake.js'); klaarzetten(c); await c.kvmIntakeVerwerk();
check('zelfde dossier: alle drie verwerkt', uploads.join() === 'A,A,A', uploads);
({ c, uploads } = maak('30-dossierintake.js')); klaarzetten(c); c.naUpload = () => { c.S.code = 'B'; }; await c.kvmIntakeVerwerk();
check('dossierwissel tijdens verwerking: niets naar het nieuwe dossier', uploads.join() === 'A', uploads);
({ c, uploads } = maak('30-dossierintake.js')); klaarzetten(c); c.S.code = 'B'; await c.kvmIntakeVerwerk();
check('wissel vóór de start: geen enkele upload', uploads.length === 0, uploads);
({ c } = maak('31-organogram.js'));
let los; c.fetchMetTimeout = () => new Promise((r) => { los = r; });
vm.runInContext("KVM_ORG = { data: null, fout: '', bezig: false, kSel: {}, rSel: {}, melding: '', code: 'A' }; kvmOrgRender = () => {};", c);
c.kvmOrgLaad(); c.S.code = 'B'; los({ ok: true, status: 200, json: async () => ({ knopen: [{ id: 'van-A' }] }) }); await new Promise((r) => setTimeout(r, 20));
check('laat antwoord van het vorige dossier wordt niet getoond', vm.runInContext('KVM_ORG.data', c) === null);
let posts = 0; c.fetchMetTimeout = async () => { posts++; return { ok: true, json: async () => ({}) }; };
vm.runInContext("KVM_ORG.code = 'A'", c); await c.kvmOrgActie({ actie: 'bevestigen' }); check('actie uit een oud scherm wordt niet verstuurd', posts === 0, posts);
({ c, uploads } = maak('30-dossierintake.js'));
let los2; c.fetchMetTimeout = () => new Promise((r) => { los2 = r; }); c.crypto = { subtle: { digest: async () => new ArrayBuffer(32) } };
vm.runInContext("KVM_INTAKE = { bestanden: [], plan: null, bezig: false, code: 'A' }; kvmIntakeRender = () => {};", c);
const oud = c.kvmIntakeKies([{ name: 'a.pdf', size: 1, arrayBuffer: async () => new ArrayBuffer(1) }], false);
await new Promise((r) => setTimeout(r, 20));
vm.runInContext("KVM_INTAKE = { bestanden: [], plan: null, bezig: false, code: 'A', merk: 'nieuw' };", c);
los2({ ok: true, json: async () => ({ ok: true, regels: [{}], ai: {} }) }); await oud;
check('oud antwoord laat een nieuw geopende intake ongemoeid', vm.runInContext("KVM_INTAKE.merk", c) === 'nieuw' && vm.runInContext('KVM_INTAKE.plan', c) === null);
({ c, uploads } = maak('30-dossierintake.js'));
vm.runInContext("KVM_INTAKE = { code: 'A', bezig: false, plan: { regels: [{ leesbaar: false }], samenvatting: {}, ai: {} }, bestanden: [{ naam: 'x.zip', file: {}, fase: 'it', aan: true }] }; kvmIntakeRender = () => {};", c); await c.kvmIntakeVerwerk();
check('niet-leesbaar bestand wordt nooit verstuurd', uploads.length === 0, uploads);
({ c } = maak('31-organogram.js')); let n = 0; c.fetchMetTimeout = () => { n++; return new Promise(() => {}); };
vm.runInContext("KVM_ORG = { data: null, fout: '', bezig: false, kSel: {}, rSel: {}, melding: '', code: 'A' }; kvmOrgRender = () => {};", c);
c.kvmOrgActie({ actie: 'x' }); c.kvmOrgActie({ actie: 'y' }); check('tweede wijziging wacht: geen parallel verzoek', n === 1, n);
console.log((mis ? '❌ ' : '✅ ') + ok + ' geslaagd, ' + mis + ' mislukt'); process.exit(mis ? 1 : 0);
