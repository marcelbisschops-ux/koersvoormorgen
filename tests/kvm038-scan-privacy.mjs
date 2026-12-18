// KVM-038 besluit 6 (Marcel 18-12-2026): de openbare bedrijfsscan stuurt geen bedrijfs-/groepsnaam en geen herkenbare
// contactgegevens naar de AI-dienst. Offline: haalt de helpers uit bedrijfsscan-start.html en toetst ze. Alleen
// gebruikersvelden worden bewerkt; vaste instructies en cijfers niet (Codex R-K038-BESLUIT18 FAIL, 18-12).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../bedrijfsscan-start.html', import.meta.url), 'utf8');
const a = html.indexOf('function scanEsc('), b = html.indexOf('async function callAI(');
if (a < 0 || b < 0) { console.error('helpers niet gevonden'); process.exit(1); }
const ctx = {}; vm.createContext(ctx); vm.runInContext(html.slice(a, b), ctx);
const { scanVeld, scanHerstel, scanLabel, scanVeiligProfiel, scanVeiligKantoor } = ctx;
let pass = 0, fail = 0; const ck = (m, c, d) => { if (c) { pass++; console.log('  ✓ ' + m); } else { fail++; console.log('  ✗ ' + m + (d !== undefined ? '  ' + JSON.stringify(d) : '')); } };

const naam = 'Synth Installatie Techniek B.V.', P = [[naam, 'uw bedrijf']];
const vrij = 'Wij (Synth Installatie Techniek) willen verkopen. Bel 06-12345678 of +31 20 123 4567, mail info@synth-it.nl, zie www.synth-it.nl of synth-it.nl. KvK 12345678, btw NL123456789B01, IBAN NL91 ABNA 0417 1643 00, Hoofdstraat 1, 1234 AB Utrecht. Synth Installatie Techniek B.V. groeit.';
const m = scanVeld(vrij, P);
ck('volledige bedrijfsnaam weg', !/Synth Installatie Techniek B\.V\./i.test(m), m);
ck('naam zonder rechtsvorm weg', !/Synth Installatie Techniek/.test(m), m);
for (const [l, re] of [['mobiel nummer', /06-12345678/], ['vast nummer +31', /123 4567/], ['e-mail', /@/], ['website www', /www\./], ['kaal domein', /synth-it\.nl/], ['KvK-nummer', /12345678\b/], ['btw-nummer', /NL123456789B01/], ['IBAN', /ABNA/], ['postcode', /1234 AB/]])
  ck(l + ' weg', !re.test(m), m);
ck('label staat op de plek van de naam', /uw bedrijf/.test(m), m);

// Codex-reproducties (R-K038-BESLUIT18)
ck('korte naam "AB" in vrije context wordt vervangen', scanVeld('Context: AB wil groeien', [['AB', 'uw bedrijf']]) === 'Context: uw bedrijf wil groeien', scanVeld('Context: AB wil groeien', [['AB', 'uw bedrijf']]));
ck('korte naam alleen als heel woord (ABN, LAB blijven)', scanVeld('ABN en LAB', [['AB', 'X']]) === 'ABN en LAB');
ck('naam "100 B.V." beschadigt "1000000" niet', scanVeld('Omzet: 1000000, 100 klanten', [['100 B.V.', 'uw bedrijf']]) === 'Omzet: 1000000, 100 klanten', scanVeld('Omzet: 1000000, 100 klanten', [['100 B.V.', 'uw bedrijf']]));
ck('naam "Van B.V." beschadigt "van" en "omvang" niet', scanVeld('Gegevens van klanten en omvang', [['Van B.V.', 'uw bedrijf']]) === 'Gegevens van klanten en omvang');
ck('naam "Van B.V." volledig genoemd wordt wel vervangen', scanVeld('Van B.V. groeit', [['Van B.V.', 'uw bedrijf']]) === 'uw bedrijf groeit');
ck('naam binnen een woord blijft staan (Synthetisch)', scanVeld('Synthetisch materiaal', [['Synth', 'X']]) === 'Synthetisch materiaal');
ck('naam met accent als heel woord', scanVeld('Café Één groeit, Café Éénhoorn niet', [['Café Één', 'X']]) === 'X groeit, Café Éénhoorn niet', scanVeld('Café Één groeit, Café Éénhoorn niet', [['Café Één', 'X']]));
ck('regex-tekens in naam veilig', scanVeld('Q+Partners (Zuid) groeit', [['Q+Partners (Zuid)', 'uw bedrijf']]) === 'uw bedrijf groeit');
ck('anonieme naam wordt niet als zoekterm gebruikt', scanVeld('Anoniem kantoor groeit', [['Anoniem kantoor', 'uw kantoor']]) === 'Anoniem kantoor groeit');

// Profiel: alleen vrije velden bewerkt, cijfers en keuzes ongemoeid
const prof = { naam, naamAnon: false, omzet: '1000000', fte: '14', ebitda: '18', recurring: '40', ambitie: 'Verkoop', sbi: '43', email: 'x@y.nl', kantoorType: 'installateur', regio: 'Brabant', specialisme: 'warmtepompen ' + naam, doelgroep: 'mkb', software: 'Synthsoft', context: 'bel 0612345678' };
const vp = scanVeiligProfiel(prof, P);
ck('profiel: cijfers en keuzes gelijk', ['omzet', 'fte', 'ebitda', 'recurring', 'ambitie', 'sbi', 'naam'].every((k) => vp[k] === prof[k]));
ck('profiel: vrije velden bewerkt', vp.specialisme === 'warmtepompen uw bedrijf' && vp.context === 'bel [weggelaten]', [vp.specialisme, vp.context]);
ck('profiel: origineel ongewijzigd', prof.specialisme.includes(naam));
const vk = scanVeiligKantoor({ name: 'Alfa BV', specialisme: 'fiscaal voor Alfa BV', overall: 70, revenue: 1000000 }, [['Alfa BV', 'Deelnemer A', true]]);
ck('deelnemer: specialisme bewerkt, cijfers gelijk', vk.specialisme === 'fiscaal voor Deelnemer A' && vk.overall === 70 && vk.revenue === 1000000, vk);

// Groep: labels heen en terug
const paren = [['Alfa Accountants BV', scanLabel(0), true], ['Beta Advies', scanLabel(1), true], ['Regiogroep Zuid', 'Groep X', true], ['', scanLabel(2), true]];
const terug = scanHerstel('Deelnemer A scoort hoger dan Deelnemer B binnen Groep X.', paren);
ck('antwoord: labels lokaal teruggezet naar de echte namen', terug === 'Alfa Accountants BV scoort hoger dan Beta Advies binnen Regiogroep Zuid.', terug);
ck('label zonder naam (anoniem) wordt niet vervangen', scanHerstel('Deelnemer C', paren) === 'Deelnemer C');
ck('"Deelnemer A" raakt "Deelnemer AA" niet', scanHerstel('Deelnemer AA', [['Alfa', 'Deelnemer A', true]]) === 'Deelnemer AA');
ck('label AA na Z', scanLabel(26) === 'Deelnemer AA' && scanLabel(25) === 'Deelnemer Z');

// Bron: alleen gebruikersvelden worden bewerkt; vaste prompt en cijfers gaan ongemoeid
ck('generateAI bouwt de prompt uit het bewerkte profiel', /const p=scanVeiligProfiel\(ST\.profile,/.test(html));
ck("hoofdrapport: geen '- Naam: '+naam meer in de prompt", !/'- Naam: '\+naam/.test(html));
ck('callAI bewerkt de prompt zelf niet meer (geen bewerking van instructies)', !/scanMaskeer/.test(html) && !/prompt = scan/.test(html));
ck('per deelnemer en groep: velden bewerkt vóór de prompt', /o = scanVeiligKantoor\(o,/.test(html) && /offices = offices\.map\(function\(o\)\{ return scanVeiligKantoor/.test(html) && /officesAI=offices\.map\(function\(o\)\{return scanVeiligKantoor/.test(html));
ck('groepsknop: prompt uit bewerkte deelnemers', /var kantoorInfo=officesAI\.map\(/.test(html));
ck('geen echte naam in de prompts: naamregel per deelnemer via label', (html.match(/o\.name\?scanLabel\(/g) || []).length === 3);
console.log(`\n${pass} geslaagd, ${fail} gefaald`); process.exit(fail ? 1 : 0);
