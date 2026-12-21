#!/usr/bin/env node
// N-63 testefficiëntie (GO Marcel 11-12-2026, opdrachten/20261211-besluiten-mfa-efficientie.md punt 2+3).
// Deterministisch, zonder netwerk behalve het opvragen van de stagingversie. Subcommando's:
//   klasse <basis-sha> <kandidaat-sha>  → print A | B | C (A product, B alleen test, C alleen documentatie; bij twijfel A)
//   hash                                → print de applicatieboom-hash van HEAD (alles behalve losse tests en *.md)
//   schrijf <staging-versie> <aantal>   → legt na een volledig groene suite het certificaat vast (alleen bij schone productboom)
//   geldig <staging-versie>             → exit 0 als er een certificaat is voor exact deze applicatieboom + stagingversie
//   staging-versie                      → print de actieve staging-Workerversie (leeg als onbekend: dan nooit geldig)
//   netwerk <playwright-json>           → print de specs om één keer geïsoleerd te herhalen, alleen als ÁLLE fouten
//                                         aantoonbaar netwerkfouten zijn; exit 3 (en niets) zodra één fout iets anders is.
// Ontwerpkeuzes (zie MASTER N-63): een testbestand dat door een ander bestand wordt gebruikt telt als product (gedeelde
// testinfrastructuur); playwright.config, .githooks, scripts/, functions/ zijn product. Het certificaat staat buiten de
// repo-inhoud (git-path), wordt nooit gecommit en geldt alleen voor exact dezelfde productbestanden én stagingversie.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim();
// Gedeelde git-map (niet per werkboom): het certificaat is inhoudsgebonden (hash van de productbestanden), dus geldig voor
// elke werkboom met exact dezelfde productbestanden. Per werkboom opslaan liet bewijs uit de push-werkboom onbruikbaar in
// de releasewerkboom van scripts/deploy.sh (21-12-2026).
const GEDEELD = (f) => require_pad(git('rev-parse', '--git-common-dir'), f);
function require_pad(d, f) { return (d.startsWith('/') ? d : process.cwd() + '/' + d) + '/' + f; }
const CERT = GEDEELD('kvm-suite-certificaat');

const isDoc = (f) => /\.md$/i.test(f);
const isLosseTestKandidaat = (f) => /^tests\/[^/]+\.(spec\.js|mjs)$/.test(f);
let _gedeeld = null;
function gedeeldeTests() { // tests/X die elders (tests, config, hooks, scripts) bij naam gebruikt wordt
  if (_gedeeld) return _gedeeld;
  const alle = git('ls-files').split('\n').filter(Boolean);
  const bronnen = alle.filter((f) => /^(tests\/[^/]+\.(mjs|js|sh)|playwright\.config\.[a-z]+|\.githooks\/.+|scripts\/.+)$/.test(f));
  const inhoud = Object.fromEntries(bronnen.map((f) => [f, existsSync(f) ? readFileSync(f, 'utf8') : '']));
  _gedeeld = new Set(alle.filter(isLosseTestKandidaat).filter((f) => {
    const naam = f.slice('tests/'.length);
    return bronnen.some((b) => b !== f && inhoud[b].includes(naam));
  }));
  return _gedeeld;
}
const isLosseTest = (f) => isLosseTestKandidaat(f) && !gedeeldeTests().has(f);
const isProduct = (f) => !isDoc(f) && !isLosseTest(f) && !f.startsWith('tests/rapporten/');

function klasse(basis, kandidaat) {
  let files;
  try { files = git('diff', '--name-only', basis + '..' + kandidaat).split('\n').filter(Boolean); } catch (e) { return 'A'; }
  if (!files.length) return 'A'; // niets vast te stellen → bij twijfel A
  if (files.every(isDoc)) return 'C';
  if (files.every((f) => isDoc(f) || isLosseTest(f))) return 'B';
  return 'A';
}
function hash() {
  const regels = git('ls-tree', '-r', 'HEAD').split('\n').filter(Boolean)
    .map((l) => { const [meta, pad] = l.split('\t'); return { pad, blob: meta.split(' ')[2] }; })
    .filter((x) => isProduct(x.pad)).sort((a, b) => (a.pad < b.pad ? -1 : 1));
  return createHash('sha256').update(regels.map((x) => x.pad + ' ' + x.blob).join('\n')).digest('hex');
}
function productSchoon() { // getest wordt de werkboom: alleen geldig als die voor productbestanden gelijk is aan HEAD
  // Codex R-N63 (FAIL 1): ook nieuwe, nog niet gevolgde productbestanden tellen (die zitten wel in de geteste werkboom).
  // Codex R-N63-R2: bij hernoemen/kopiëren telt zowel bron- als doelpad (-z: geen quoting, oorspronkelijk pad als los veld).
  const delen = execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).split('\0'), paden = []; // niet trimmen: eerste veld kan met een spatie beginnen
  for (let i = 0; i < delen.length; i++) {
    const r = delen[i]; if (!r) continue;
    paden.push(r.slice(3));
    if (/[RC]/.test(r.slice(0, 2)) && delen[i + 1]) paden.push(delen[++i]);
  }
  const gewijzigd = paden.filter(isProduct);
  return gewijzigd.length === 0 ? null : gewijzigd;
}
// 21-12-2026 (structurele fix certificaatverwerking): een certificaat is gebonden aan de productbestanden van de
// frontend EN aan de backendcommit die op staging draaide. Een nieuwe Workerversie-ID van dezelfde backendcommit
// (scripts/deploy.sh zet staging altijd opnieuw uit) maakt het bewijs niet ongeldig, mits deploy.sh zelf een
// stagingmarker schreef voor precies die commit en de actieve stagingversie nog die van de marker is.
const MARKER = GEDEELD('kvm-staging-marker');
function beCommit() {
  const be = process.env.KVM_BE_DIR || process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend';
  try { return execFileSync('git', ['-C', be, 'rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return ''; }
}
function markerOk(versie) {
  try { const m = JSON.parse(readFileSync(MARKER, 'utf8')); const be = beCommit(); return !!be && m.be === be && m.versie === versie; } catch (e) { return false; }
}
function lees() { try { return JSON.parse(readFileSync(CERT, 'utf8')); } catch (e) { return []; } }

const [cmd, a1, a2] = process.argv.slice(2);
if (cmd === 'klasse') { console.log(klasse(a1, a2)); }
else if (cmd === 'hash') { console.log(hash()); }
else if (cmd === 'staging-versie') {
  const be = process.env.KVM_BE_DIR || process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend';
  try {
    const uit = execFileSync('npx', ['wrangler', 'deployments', 'status', '--env=staging'], { cwd: be, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
    const m = uit.match(/\(100%\)\s+([0-9a-f-]{36})/); console.log(m ? m[1] : '');
  } catch (e) { console.log(''); }
}
else if (cmd === 'staging-marker') { // door deploy.sh direct na een geslaagde staging-uitrol vanuit de backendwerkboom
  if (!a1 || !beCommit()) { console.error('staging-marker: stagingversie of backendcommit onbekend, geen marker'); process.exit(0); }
  writeFileSync(MARKER, JSON.stringify({ be: beCommit(), versie: a1, ts: Date.now() }));
  console.log('staging-marker: backend ' + beCommit().slice(0, 12) + ' op stagingversie ' + a1.slice(0, 8));
}
else if (cmd === 'schrijf') {
  if (!a1) { console.error('suite-certificaat: geen stagingversie, geen certificaat'); process.exit(0); }
  const vuil = productSchoon();
  if (vuil) { console.error('suite-certificaat: productbestanden wijken af van HEAD (' + vuil.slice(0, 3).join(', ') + '), geen certificaat'); process.exit(0); }
  const certs = lees().filter((c) => Date.now() - c.ts < 14 * 86400000).slice(-20);
  certs.push({ applicatieboom: hash(), staging: a1, be: beCommit(), commit: git('rev-parse', 'HEAD'), tests: Number(a2) || null, ts: Date.now() });
  writeFileSync(CERT, JSON.stringify(certs, null, 1));
  console.log('suite-certificaat vastgelegd voor applicatieboom ' + certs.at(-1).applicatieboom.slice(0, 12) + ' + staging ' + a1.slice(0, 8));
}
else if (cmd === 'geldig') {
  if (!a1) { console.log('ongeldig: stagingversie onbekend'); process.exit(1); }
  const vuil = productSchoon(); if (vuil) { console.log('ongeldig: productbestanden wijken af van HEAD'); process.exit(1); }
  const h = hash(); const c = lees().find((x) => x.applicatieboom === h && (x.staging === a1 || (x.be && x.be === beCommit() && markerOk(a1))));
  if (!c) { console.log('ongeldig: geen groene volledige suite voor deze applicatieboom + stagingversie'); process.exit(1); }
  console.log('geldig: volledige suite groen op ' + new Date(c.ts).toISOString() + ' (commit ' + c.commit.slice(0, 12) + ', ' + c.tests + ' tests)');
}
else if (cmd === 'netwerk') {
  // Alleen ondubbelzinnige netwerksignalen. Een time-out, een verkeerde status of een assertie telt NIET als netwerkfout.
  const NET = /fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|socket hang up|net::ERR_(CONNECTION|NETWORK|INTERNET|NAME_NOT_RESOLVED|TIMED_OUT)|\bHTTP 0\b/;
  const rapport = JSON.parse(readFileSync(a1, 'utf8')); const fouten = [];
  const loop = (s) => { for (const sp of s.specs || []) for (const t of sp.tests || []) for (const r of t.results || []) if (r.status !== 'passed' && r.status !== 'skipped') fouten.push({ file: sp.file, titel: sp.title, berichten: (r.errors || []).map((e) => (e && e.message) || '').concat(r.error ? [r.error.message || ''] : []) }); (s.suites || []).forEach(loop); };
  (rapport.suites || []).forEach(loop);
  // Codex R-N63 (FAIL 2): globale rapportfouten (setup, teardown, laadfouten) zijn nooit een netwerkfout; onbekende vorm ook niet.
  if (!Array.isArray(rapport.suites) || (Array.isArray(rapport.errors) && rapport.errors.length) || (rapport.errors && !Array.isArray(rapport.errors))) process.exit(3);
  // Codex R-N63-R2: elke afzonderlijke fout moet een netwerkfout zijn; een resultaat zonder foutmelding telt niet als netwerk.
  // Codex R-N63-R3: assertie-, status- en time-outmeldingen eerst uitsluiten; pas daarna telt een positief netwerksignaal
  // (een responsebody met "fetch failed" in een expect-melding is geen netwerkfout). Bij twijfel: geen herhaling.
  const GEEN_NET = /expect\(|\bExpected\b|\bReceived\b|\bto(Be|Equal|Have|Contain|Match|BeVisible|BeTruthy)\w*|AssertionError|\bassert|Timeout \d+ms|Test timeout|timed out after|\bstatus(code)?\s*[:=]?\s*[1-5]\d\d\b/i;
  const isNet = (m) => !GEEN_NET.test(m) && NET.test(m);
  if (!fouten.length || !fouten.every((f) => f.berichten.length && f.berichten.every(isNet))) process.exit(3);
  console.log([...new Set(fouten.map((f) => 'tests/' + f.file.replace(/^tests\//, '')))].join(' '));
}
else if (cmd === 'gefaald') {
  // Besluit Marcel 21-12-2026 (permanent): na een niet-groene volledige suite worden uitsluitend de gefaalde specs
  // opnieuw getest (en zo nodig opgelost); zijn die daarna groen, dan is de suite groen voor de release.
  // Geen herhaling bij een onleesbaar rapport, globale rapportfouten (setup/teardown) of meer dan 25 gefaalde specs
  // (dan is er iets systemisch aan de hand). 21-12: grens van 6 naar 25; 13 specs faalden door een tijdelijke D1-storing
  // en waren in isolatie allemaal groen: dat isolatiebewijs is wél geldig en wordt door de hook automatisch gebruikt.
  const rapport = JSON.parse(readFileSync(a1, 'utf8')); const specs = new Set();
  const loop = (s) => { for (const sp of s.specs || []) for (const t of sp.tests || []) for (const r of t.results || []) if (r.status !== 'passed' && r.status !== 'skipped') specs.add('tests/' + sp.file.replace(/^tests\//, '')); (s.suites || []).forEach(loop); };
  (rapport.suites || []).forEach(loop);
  if (!Array.isArray(rapport.suites) || (Array.isArray(rapport.errors) && rapport.errors.length) || (rapport.errors && !Array.isArray(rapport.errors))) process.exit(3);
  if (!specs.size || specs.size > 25) process.exit(3);
  console.log([...specs].join(' '));
}
else { console.error('gebruik: klasse|hash|schrijf|geldig|staging-versie|staging-marker|netwerk|gefaald'); process.exit(2); }
