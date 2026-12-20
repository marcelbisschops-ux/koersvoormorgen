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
const CERT = git('rev-parse', '--git-path', 'kvm-suite-certificaat');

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
// Alleen ontwikkelbranches: een bekende presentatie-delta is geen releasebewijs.
// Nieuwe/gewijzigde rasterassets en zuivere CSS-inhoud in de echte head-style;
// bij verwijdering, hernoeming, uitvoerbare code, gedeelde CSS, onbekende data: volledige suite.
function headStyle(html) {
  const head = html.match(/<head>[\s\S]*?<\/head>/i);
  if (!head) return null;
  const blocks = [...head[0].matchAll(/^<style>\r?\n([\s\S]*?)^<\/style>[ \t]*\r?$/gm)];
  if (blocks.length !== 1 || (head[0].match(/<style\b/gi) || []).length !== 1) return null;
  const b = blocks[0], start = head.index + b.index;
  const before = html.slice(0, start), after = html.slice(start + b[0].length);
  // Een style-tag in een commentaar/script is geen echte style-section.
  const context = before.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  if (/<!--|<script\b/i.test(context) || /[<]/.test(b[1])) return null;
  return { before, after, css: b[1] };
}
function raster(buf, ext) {
  if (buf.length < 16 || buf.length > 10 * 1024 * 1024) return false;
  const p = buf.subarray(0, 12);
  if (ext === 'png') return p.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (ext === 'jpg' || ext === 'jpeg') return p[0] === 255 && p[1] === 216 && p[2] === 255;
  if (ext === 'webp') return p.toString('ascii', 0, 4) === 'RIFF' && p.toString('ascii', 8, 12) === 'WEBP';
  if (ext === 'gif') return /^GIF8[79]a$/.test(p.toString('ascii', 0, 6));
  return false;
}
function visueleDelta(basis, kandidaat) {
  try {
    const paths = execFileSync('git', ['diff', '--name-status', '-z', '--no-renames', basis, kandidaat],
      { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).split('\0');
    if (paths.pop() !== '' || !paths.length || paths.length % 2 !== 0) return false;
    for (let i=0; i<paths.length; i+=2) {
      const [status, f] = paths.slice(i,i+2);
      if (!/^[AM]$/.test(status) || /[\r\n\t]/.test(f)) return false;
      const mode = git('ls-tree', kandidaat, '--', f).split(' ')[0];
      if (!/^100(644|755)$/.test(mode)) return false;
      const ext = f.match(/^assets\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif)$/i);
      if (ext) {
        const buf = execFileSync('git', ['show', kandidaat+':'+f], { maxBuffer: 11 * 1024 * 1024 });
        if (!raster(buf, ext[1].toLowerCase())) return false;
        continue;
      }
      if (status !== 'M' || !/^(marilyn|mna|adv|inloggen)\.html$/.test(f)) return false;
      const get = ref => execFileSync('git', ['show', ref+':'+f], { encoding:'utf8', maxBuffer:16*1024*1024 });
      const a = headStyle(get(basis)), b = headStyle(get(kandidaat));
      if (!a || !b || a.before !== b.before || a.after !== b.after || a.css === b.css) return false;
      // Geen nieuwe externe CSS-bronnen/escapes/imports; een gewijzigde bron kan ook security-impact hebben.
      const refs = css => (css.match(/url\s*\([^)]*\)|@import[^;]*;|\\[^\s]+/gi) || []).join('\n');
      if (refs(a.css) !== refs(b.css)) return false;
    }
    return true;
  } catch { return false; }
}
const exacteBoom = () => git('rev-parse', 'HEAD^{tree}');
const exactSchoon = () => git('status', '--porcelain', '--untracked-files=all') === '';
// Exacte suitebinding omvat ook testbestanden/configuratie. Geen geheimen in certificaat of log.
// Omgevingsinstellingen met effect op testselectie worden uitsluitend als hash bewaard.
function exactConfig() {
  const flags = Object.keys(process.env).filter(k => /^(KVM_(DOE_|PVW|TEST|UI|E2E)|WORKER_URL$|NODE_ENV$|KNOPPENTEST_DAG$)/.test(k)).sort();
  const values = flags.map(k => [k, process.env[k]]);
  const envFile = existsSync('tests/.env.staging.local') ? readFileSync('tests/.env.staging.local') : Buffer.alloc(0);
  return createHash('sha256').update(JSON.stringify([process.version, Math.floor(Date.now()/864e5), values])).update(envFile).digest('hex');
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
function lees() { try { return JSON.parse(readFileSync(CERT, 'utf8')); } catch (e) { return []; } }

const [cmd, a1, a2] = process.argv.slice(2);
if (cmd === 'klasse') { console.log(klasse(a1, a2)); }
else if (cmd === 'visuele-delta') { process.exit(visueleDelta(a1,a2) ? 0 : 1); }
else if (cmd === 'hash') { console.log(hash()); }
else if (cmd === 'staging-versie') {
  const be = process.env.KVM_BE_DIR || process.env.HOME + '/Developer/KVM/wt-bev1210-be/backend';
  try {
    const uit = execFileSync('npx', ['wrangler', 'deployments', 'status', '--env=staging'], { cwd: be, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
    const m = uit.match(/\(100%\)\s+([0-9a-f-]{36})/); console.log(m ? m[1] : '');
  } catch (e) { console.log(''); }
}
else if (cmd === 'schrijf') {
  if (!a1) { console.error('suite-certificaat: geen stagingversie, geen certificaat'); process.exit(0); }
  const vuil = productSchoon();
  if (vuil) { console.error('suite-certificaat: productbestanden wijken af van HEAD (' + vuil.slice(0, 3).join(', ') + '), geen certificaat'); process.exit(0); }
  const certs = lees().filter((c) => Date.now() - c.ts < 14 * 86400000).slice(-20);
  certs.push({ applicatieboom: hash(), staging: a1, commit: git('rev-parse', 'HEAD'), tests: Number(a2) || null, ts: Date.now() });
  writeFileSync(CERT, JSON.stringify(certs, null, 1));
  console.log('suite-certificaat vastgelegd voor applicatieboom ' + certs.at(-1).applicatieboom.slice(0, 12) + ' + staging ' + a1.slice(0, 8));
}
else if (cmd === 'exact-start') {
  if (!exactSchoon()) process.exit(1);
  console.log(exacteBoom() + ':' + exactConfig());
}
else if (cmd === 'schrijf-exact') {
  const start = process.argv[5], rapport = process.argv[6];
  if (!a1 || !a2 || !rapport || !exactSchoon() || start !== exacteBoom()+':'+exactConfig()) process.exit(1);
  let stats;
  try { stats = JSON.parse(readFileSync(rapport,'utf8')).stats; } catch { process.exit(1); }
  if (!stats || !Number.isInteger(stats.expected) || stats.expected <= 0 || stats.unexpected !== 0 || (stats.flaky || 0) !== 0) process.exit(1);
  const old = lees().filter(c => Date.now()-c.ts < 14*86400000).slice(-20);
  old.push({ applicatieboom: hash(), staging: a1, commit:git('rev-parse','HEAD'),
    tests:stats.expected, ts:Date.now(), exacteBoom:exacteBoom(), exactConfig:exactConfig() });
  writeFileSync(CERT, JSON.stringify(old,null,1));
  console.log('Exact volledig suitebewijs vastgelegd voor dezelfde code, tests en staging.');
}
else if (cmd === 'geldig-exact') {
  if (!a1 || !exactSchoon()) process.exit(1);
  const found = lees().find(c => c.exacteBoom === exacteBoom() && c.exactConfig === exactConfig() &&
    c.staging === a1 && Number.isInteger(c.tests) && c.tests > 0 && Date.now()-c.ts >= 0 && Date.now()-c.ts < 14*86400000);
  if (!found) process.exit(1);
  console.log('Exacte integrale suite geldig (' + found.tests + ' tests).');
}
else if (cmd === 'geldig') {
  if (!a1) { console.log('ongeldig: stagingversie onbekend'); process.exit(1); }
  const vuil = productSchoon(); if (vuil) { console.log('ongeldig: productbestanden wijken af van HEAD'); process.exit(1); }
  const h = hash(); const c = lees().find((x) => x.applicatieboom === h && x.staging === a1);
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
else { console.error('gebruik: klasse|hash|schrijf|geldig|staging-versie|netwerk'); process.exit(2); }
