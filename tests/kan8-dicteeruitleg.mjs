// KAN-8: tijdelijk alleen toesteldictatie. Controleert dat de uitlegregel in mna en adv staat, in beide handleidingen staat
// en dat er geen externe spraakdienst in de code zit (geen Web Speech API, geen opname via getUserMedia).
import fs from 'node:fs';
const l = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
let fout = 0; const ck = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) fout++; };
ck('mna: uitlegregel bij het notitieveld van het gespreksverslag', /data-testid=\\?"dicteer-uitleg\\?"[^]*?dicteerfunctie van je eigen telefoon of computer/.test(l('mna/04-begeleider-dashboard.js')));
ck('adv: uitlegregel bij de notitie van een relatie', /dicteer-uitleg.{1,3}>Dicteren kan met de dicteerfunctie/.test(l('adv-werkruimte.js')));
ck('handleiding mna (stap 13d)', /Dicteren in een notitie- of verslagveld/.test(l('mna/08-handleiding.js')));
ck('handleiding adv (stap 8d)', /Dicteren in een notitie- of verslagveld/.test(l('adv.html')));
const alles = ['mna/01-config-sectorprofielen.js', 'mna/02-state-opslag-documenten.js', 'mna/04-begeleider-dashboard.js', 'mna/07-start-chat.js', 'adv.html', 'adv-werkruimte.js', 'adv-leads.js', 'mna.html'].map(l).join('\n');
ck('geen Web Speech API of microfoonopname in de code', !/SpeechRecognition|webkitSpeechRecognition|getUserMedia/.test(alles));
process.exit(fout ? 1 : 0);
