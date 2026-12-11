// R-BEVINDINGEN-1211-B herstel: elke UI-melding van een verzending gebruikt de overgeslagen-status en telt een
// overgeslagen testadres nooit als verstuurd. Echte helper uit mna/01 in een VM + bron van alle consumenten.
import fs from 'node:fs'; import vm from 'node:vm';
let ok = 0, fout = 0; const check = (c, n, d) => { if (c) ok++; else { fout++; console.log('FAIL ' + n + (d ? ' — ' + d : '')); } };
const b01 = fs.readFileSync('mna/01-config-sectorprofielen.js', 'utf8'); const i = b01.indexOf('function mailVerzendLabel(');
const ctx = {}; vm.createContext(ctx); vm.runInContext(b01.slice(i, b01.indexOf('\n}\n', i) + 3), ctx);
const L = ctx.mailVerzendLabel;
check(L({ ok: true }) === null, 'niets overgeslagen: gewone melding blijft');
check(L({ ok: true, mail_overgeslagen: true }) === 'Testadres: niet verstuurd', 'enkele verzending overgeslagen');
check(L({ ok: true, mail_verstuurd: 0, mail_overgeslagen: 2 }) === 'Testadres: niet verstuurd', 'alle partijen overgeslagen');
check(L({ ok: true, mail_verstuurd: 1, mail_overgeslagen: 2 }) === '1 verstuurd, 2 testadressen overgeslagen', 'deels overgeslagen: aparte aantallen', L({ ok: true, mail_verstuurd: 1, mail_overgeslagen: 2 }));
check(L({ ok: true, mail_verstuurd: 0, mail_overgeslagen: true }) === 'Testadres: niet verstuurd', 'TOS: geen doelen');
const m4 = fs.readFileSync('mna/04-begeleider-dashboard.js', 'utf8');
check(!/if\(ed\.ok\)\{ebtn\.textContent='✓ Verstuurd'/.test(m4), 'mna/04: geen onvoorwaardelijke ✓ Verstuurd meer na documentverzending');
check((m4.match(/mailVerzendLabel\(ed\)\|\|'✓ Verstuurd'/g) || []).length === 4, 'mna/04: NDA/LoI/BEM/excl (2x), dealvoorstel, bieding gebruiken de label');
for (const [n, re] of [['teaser', /toast\(mailVerzendLabel\(r\)\?\('Teaser: '/], ['memorandum', /toast\(mailVerzendLabel\(r\)\?\('Verkoopmemorandum: '/], ['eigen document', /toast\(mailVerzendLabel\(d\)\?\('Document: '/], ['eigen bestand MoU', /toast\(mailVerzendLabel\(re\)\?/], ['MoU (TOS)', /toast\(mailVerzendLabel\(r\.json\)\?/]]) check(re.test(m4), 'mna/04 ' + n);
const mar = fs.readFileSync('marilyn.html', 'utf8');
check(!/if\(ed\.ok\)\{ebtn\.textContent='✓ Verstuurd'/.test(mar) && (mar.match(/ebtn\.textContent=ed\.mail_overgeslagen\?/g) || []).length === 4, 'marilyn: BEM/NDA/LoI/excl eerlijk');
check(/res\.mail_overgeslagen\?'Testadres: niet doorgestuurd'/.test(mar) && /res\.mail_overgeslagen\?'Testadres: antwoord niet verstuurd'/.test(mar), 'marilyn postvak');
console.log(ok + '/' + (ok + fout) + ' geslaagd'); process.exit(fout ? 1 : 0);
