// Timingfix (19-12-2026): het voorstel uit notities wordt pas getekend nadat het huidige profiel er is; het laden zelf tekent niet opnieuw (stil).
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const s = fs.readFileSync(path.join(ROOT, 'adv-bezoek.js'), 'utf8');
let ok = 0, mis = 0; const ck = (n, g) => { console.log((g ? 'PASS ' : 'FAIL ') + n); g ? ok++ : mis++; };
const laad = s.slice(s.indexOf('function bvLaadHuidigProfiel'), s.indexOf('function bvProfielVoorstellen'));
ck('profiel laden geeft een belofte terug en tekent alleen als stil niet gezet is', /function bvLaadHuidigProfiel\(stil\)/.test(laad) && /return bvApi\('GET'/.test(laad) && /if \(!stil\) bvTeken\(\)/.test(laad));
ck('een mislukte profielaanvraag zet de foutstand (geen onafgevangen belofte)', /\.catch\(function \(\) \{[^}]*_fout: true/.test(laad));
const vraag = s.slice(s.indexOf('function bvVoorstelVraag'), s.indexOf('function bvVoorstelVink'));
ck('voorstel: eerst profiel laden (stil), dan precies een keer tekenen', /bvLaadHuidigProfiel\(true\)/.test(vraag) && /Promise\.all\(\[klaar, BV\.briefingP \|\| Promise\.resolve\(\)\]\)\.then\(function \(\) \{ if \(bvVensterActueel\(venster\)\) bvTeken\(\); \}\)/.test(vraag));
ck('voorstel: geen directe bvTeken() tussen toekennen van het voorstel en het laden van het profiel', !/BV\.voorstel = r\.json\.voorstel;[^]*?bvTeken\(\);[^]*?klaar\.then/.test(vraag.slice(0, vraag.indexOf('Promise.all'))));
ck('briefing-belofte wordt bewaard in BV.briefingP', /BV\.briefingP = bvApi\('GET', '\/gebruikers\/crm\/bezoek\/briefing/.test(s));
ck('late briefing hertekent het voorstel niet', /if \(BV\.voorstel\) BV\.laatTekenen = true; else bvTeken\(\);/.test(s));
console.log((mis ? '❌ ' : '✅ ') + ok + '/' + (ok + mis)); process.exit(mis ? 1 : 0);
