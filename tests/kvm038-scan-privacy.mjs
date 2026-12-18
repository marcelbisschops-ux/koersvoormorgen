// KVM-038 besluit 6 (Marcel 18-12-2026): de openbare bedrijfsscan stuurt geen bedrijfs-/groepsnaam en geen herkenbare
// contactgegevens naar de AI-dienst. Offline: haalt de helpers uit bedrijfsscan-start.html en toetst ze, plus dat de
// vaste instructieteksten van de scan ongewijzigd blijven (geen schade door het maskeren).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../bedrijfsscan-start.html', import.meta.url), 'utf8');
const a = html.indexOf('function scanEsc('), b = html.indexOf('async function callAI(');
if (a < 0 || b < 0) { console.error('helpers niet gevonden'); process.exit(1); }
const ctx = {}; vm.createContext(ctx); vm.runInContext(html.slice(a, b), ctx);
const { scanMaskeer, scanHerstel, scanLabel } = ctx;
let pass = 0, fail = 0; const ck = (m, c, d) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m + (d !== undefined ? '  ' + JSON.stringify(d) : '')); } };

const naam = 'Synth Installatie Techniek B.V.';
const vrij = 'Wij (Synth Installatie Techniek) willen verkopen. Bel 06-12345678 of +31 20 123 4567, mail info@synth-it.nl, zie www.synth-it.nl of synth-it.nl. KvK 12345678, btw NL123456789B01, IBAN NL91 ABNA 0417 1643 00, Hoofdstraat 1, 1234 AB Utrecht.';
const m = scanMaskeer('- Context: "' + vrij + '"\nBedrijf: ' + naam + ' | Omzet: €12500000 | FTE 14 | EBITDA 18%', [[naam, 'uw bedrijf']]);
ck('volledige bedrijfsnaam weg', !/Synth Installatie Techniek B\.V\./i.test(m), m);
ck('naam zonder rechtsvorm weg', !/Synth Installatie Techniek/i.test(m), m);
for (const [l, re] of [['mobiel nummer', /06-12345678/], ['vast nummer +31', /123 4567/], ['e-mail', /@/], ['website www', /www\./], ['kaal domein', /synth-it\.nl/], ['KvK-nummer', /12345678\b/], ['btw-nummer', /NL123456789B01/], ['IBAN', /ABNA/], ['postcode', /1234 AB/]])
  ck(l + ' weg', !re.test(m), m);
ck('financiële cijfers blijven staan (omzet 8 cijfers, FTE, marge)', /€12500000/.test(m) && /FTE 14/.test(m) && /18%/.test(m), m);
ck('label staat op de plek van de naam', /uw bedrijf/.test(m), m);

// Groep: labels heen en terug
const paren = [['Alfa Accountants BV', scanLabel(0), true], ['Beta Advies', scanLabel(1), true], ['Regiogroep Zuid', 'Groep X', true], ['', scanLabel(2), true]];
const g = scanMaskeer('1. Alfa Accountants BV | 2. Beta Advies | groep Regiogroep Zuid', paren);
ck('groepsprompt bevat geen deelnemer- of groepsnamen', !/Alfa|Beta|Regiogroep/.test(g), g);
const terug = scanHerstel('Deelnemer A scoort hoger dan Deelnemer B binnen Groep X.', paren);
ck('antwoord: labels lokaal teruggezet naar de echte namen', terug === 'Alfa Accountants BV scoort hoger dan Beta Advies binnen Regiogroep Zuid.', terug);
ck('label zonder naam (anoniem) wordt niet vervangen', scanHerstel('Deelnemer C', paren) === 'Deelnemer C');
ck('label AA na Z', scanLabel(26) === 'Deelnemer AA' && scanLabel(25) === 'Deelnemer Z', [scanLabel(25), scanLabel(26)]);
ck('anonieme naam wordt niet als zoekterm gebruikt', scanMaskeer('Anoniem kantoor groeit', [['Anoniem kantoor', 'uw kantoor']]) === 'Anoniem kantoor groeit');
ck('korte naam (<3 tekens) maskeert geen gewone woorden', scanMaskeer('de AB-analyse', [['AB', 'x']]) === 'de AB-analyse');
ck('regex-tekens in naam veilig', !/Q\+Partners/.test(scanMaskeer('Q+Partners (Zuid) groeit', [['Q+Partners (Zuid)', 'uw bedrijf']])));

// Vaste instructieteksten mogen niet veranderen door het maskeren
const vast = [...html.matchAll(/(?:const|var) (TAAL_REGELS|NIET_ACC_DIAGNOSE)\s*=\s*('(?:[^'\\]|\\.)*'(?:\s*\+\s*'(?:[^'\\]|\\.)*')*)/g)];
ck('vaste instructieteksten gevonden', vast.length >= 1, vast.map((x) => x[1]));
for (const x of vast) { const t = vm.runInNewContext(x[2]); ck(x[1] + ' ongewijzigd na maskeren', scanMaskeer(t, []) === t, t.slice(0, 80)); }
const sac = html.match(/(?:const|var) SECTOR_AI_CONTEXT\s*=\s*\{[\s\S]*?\n\};/);
if (sac) { const o = vm.runInNewContext('(' + sac[0].replace(/^(?:const|var) SECTOR_AI_CONTEXT\s*=\s*/, '').replace(/;$/, '') + ')'); for (const k of Object.keys(o)) ck('SECTOR_AI_CONTEXT.' + k + ' ongewijzigd', scanMaskeer(o[k], []) === o[k]); }

// Bron: hoofdrapport stuurt geen naamregel meer; alle AI-aanroepen gaan via het maskeren
ck("hoofdrapport: geen '- Naam: '+naam meer in de prompt", !/'- Naam: '\+naam/.test(html));
ck('alle callAI-aanroepen geven namenparen mee', [...html.matchAll(/await callAI\(([^;]*)\);/g)].every((x) => /,\s*\[\[|offices\.map/.test(x[1])), [...html.matchAll(/await callAI\(([^;]*)\);/g)].map((x) => x[1].slice(0, 60)));
ck('callAI maskeert de prompt vóór verzending', html.includes('prompt = scanMaskeer(prompt, paren);'));
const directe = [...html.matchAll(/fetch\(WORKER\s*\+\s*'\/ai'[^;]*;/g)].map((x) => x[0]);
ck('directe /ai-aanroepen maskeren hun prompt', directe.length === 2 && directe.every((x) => /scanMaskeer|content: prompt \}/.test(x) || /scanMaskeer/.test(x)), directe.map((x) => x.slice(0, 120)));
console.log(`\n${pass} geslaagd, ${fail} gefaald`); process.exit(fail ? 1 : 0);
