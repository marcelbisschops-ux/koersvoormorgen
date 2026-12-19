// KVM-073 R-K073-2 P2: de factuurmelding 'Testpostvak gezet' hangt af van bewezen opslag (statische controle).
import { readFileSync } from 'node:fs';
const s = readFileSync(new URL('../adv-facturen.js', import.meta.url), 'utf8');
let f = 0; const ok = (c, t) => { console.log((c ? '  ok ' : '  FOUT ') + t); if (!c) f++; };
ok(/r\.json\.testpostvak === true \? 'Tegengehouden en in het Testpostvak gezet/.test(s), 'Testpostvak-melding alleen bij testpostvak === true');
ok(/Het Testpostvak kon het bericht niet opslaan/.test(s), 'aparte veilige tegenhouding zonder opslag');
ok(!/verstuur: 'Tegengehouden en in het Testpostvak gezet/.test(s), 'geen onvoorwaardelijke succesmelding meer');
process.exit(f ? 1 : 0);
