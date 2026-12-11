// Bevindingen MFA-productieproef 11-12-2026: KANDIDATENLINK-1211 en MAILVERZONDEN-INVALID-1211 (frontenddeel).
// Draait de echte functiebronnen (op naam geëxtraheerd) in een vm-context.
import fs from 'node:fs'; import vm from 'node:vm';
let ok = 0, fout = 0; const check = (c, m) => { if (c) ok++; else { fout++; console.log('FAIL', m); } };
function bron(f, naam) { const s = fs.readFileSync(f, 'utf8'); const i = s.indexOf('function ' + naam + '('); if (i < 0) throw new Error(naam + ' ontbreekt in ' + f); let d = 0, j = s.indexOf('{', i); for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) break; } return s.slice(i, j + 1); }
// 1. mtStartScherm
const MT = "var MT_SCHERMEN=[['dashboard'],['dd'],['documenten'],['kandidaten'],['communicatie'],['analyse'],['toegang']];";
for (const [q, exp] of [['?code=X&screen=kandidaten', 'kandidaten'], ['?code=X', 'dashboard'], ['?screen=handleiding', 'dashboard'], ['?screen=onzin', 'dashboard'], ['?screen=dd', 'dd']]) {
  const c = { location: { search: q }, URLSearchParams }; vm.createContext(c); vm.runInContext(MT + bron('mna/24-mandaattabs.js', 'mtStartScherm'), c);
  check(vm.runInContext('mtStartScherm()', c) === exp, 'mtStartScherm ' + q + ' -> ' + exp);
}
check(/MT\.scherm = mtStartScherm\(\);/.test(fs.readFileSync('mna/24-mandaattabs.js', 'utf8')), 'mtMount gebruikt mtStartScherm');
// 2. psKandidatenInDossier
const opened = []; let fallback = null;
const c2 = { G: { trajecten: [{ id: 'T1' }] }, WORKER: 'w', _WORKER_WHITELIST: ['a', 'b'], window: { open: (u, t) => opened.push([u, t]) }, openTraject: (t) => { fallback = t; },
  p1cEigenTrajectCode: (l, t) => t === 'T1' ? 'CODE1' : null, p1cMnaUrl: (code) => 'https://x/mna.html?code=' + code };
vm.createContext(c2); vm.runInContext(bron('adv-persoonlijk.js', 'psKandidatenInDossier'), c2);
vm.runInContext("psKandidatenInDossier('T1')", c2);
check(opened.length === 1 && opened[0][0].endsWith('&screen=kandidaten') && opened[0][1] === '_blank', 'kandidatenknop opent dossier op scherm Kandidaten');
vm.runInContext("psKandidatenInDossier('T9')", c2);
check(fallback === 'T9' && opened.length === 1, 'zonder eigen code valt de knop terug op openTraject');
check(/psKandidatenInDossier\(this\.dataset\.t\)/.test(fs.readFileSync('adv-persoonlijk.js', 'utf8')), 'Matching-knop roept psKandidatenInDossier aan');
// 3. wrUitnodigingTekst
const c3 = {}; vm.createContext(c3); vm.runInContext(bron('adv-werkruimte.js', 'wrUitnodigingTekst'), c3);
const t = (j, e) => vm.runInContext('wrUitnodigingTekst(' + JSON.stringify(j) + ',' + JSON.stringify(e) + ')', c3);
check(!/verstuurd aan/.test(t({ mail_verzonden: false, mail_overgeslagen: true }, 'a@b.invalid')) && /geen e-mail verstuurd/.test(t({ mail_overgeslagen: true }, 'a@b.invalid')), 'testadres: nooit "verstuurd aan"');
check(/kon niet worden verstuurd/.test(t({ mail_verzonden: false }, 'a@b.nl')), 'mislukt: foutmelding');
check(t({ mail_verzonden: true }, 'a@b.nl') === 'Uitnodiging verstuurd aan a@b.nl.', 'echt verzonden: verstuurd aan');
check(/opnieuw verstuurd/.test(t({ mail_verzonden: true })) && /geen e-mail/.test(t({ mail_overgeslagen: true })), 'opnieuw uitnodigen: beide varianten');
const wr = fs.readFileSync('adv-werkruimte.js', 'utf8');
check(/if \(typeof ok === 'function'\) ok = ok\(r\.json\);/.test(wr) && /'opnieuw-uitnodigen\\',\{\},wrUitnodigingTekst\)/.test(wr), 'wrMedNa/opnieuw-uitnodigen gebruiken de tekstfunctie');
// 4. overige schermen
const adv = fs.readFileSync('adv.html', 'utf8'), mna4 = fs.readFileSync('mna/04-begeleider-dashboard.js', 'utf8'), mar = fs.readFileSync('marilyn.html', 'utf8');
check((adv.match(/==='overgeslagen'\)uitnHtml/g) || []).length === 2, 'adv: nieuw traject toont overgeslagen voor verkoper en koper');
check((mna4.match(/rd\.overgeslagen\?'<span style="color:var\(--muted\)">Testadres: niet verstuurd/g) || []).length === 2, 'mna: beide uitnodigingsknoppen tonen testadres');
check((mar.match(/\b(rd|d)\.mail_overgeslagen \?/g) || []).length === 4, 'marilyn: uitnodigen en opnieuw sturen tonen testadres');
// Herstel na Codex FAIL R-BEVINDINGEN-1211: alle drie de schermen die /mna/mail-begeleider gebruiken lezen de overgeslagen-status.
check(/rd\.overgeslagen\?'<span style="color:var\(--muted\)">Testadres: niet verstuurd/.test(mna4), 'mna/04 begeleider uitnodigen: testadres-melding');
check(/toast\(er\.overgeslagen\?'Informatieverzoek klaargezet\. Dit is een testadres/.test(mna4), 'mna/04 informatieverzoek: testadres-melding');
check(/if\(d\.overgeslagen\)document\.getElementById\('bg-ok'\)\.textContent='Testadres/.test(mar) && /btn\.textContent=d\.overgeslagen\?'Testadres: niet verstuurd':'Verstuurd'/.test(mar), 'marilyn begeleider uitnodigen: testadres-melding');
console.log(ok + '/' + (ok + fout) + ' geslaagd'); process.exit(fout ? 1 : 0);
