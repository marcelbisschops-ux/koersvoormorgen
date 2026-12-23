// D1 (V063-frontendgap): het adviseursformulier voor een nieuwe zoekopdracht heeft omzet vanaf/tot, met namen die de
// live backend (omzetBandbreedte) verwacht. Statische controle op adv.html + handleidingtekst (beide contexten).
import { readFileSync } from 'node:fs';
const adv = readFileSync(new URL('../adv.html', import.meta.url), 'utf8'), hb = readFileSync(new URL('../mna/08-handleiding.js', import.meta.url), 'utf8');
let f = 0; const ok = (c, n) => { console.log((c ? '✓ ' : '✗ ') + n); if (!c) f++; };
const form = (adv.match(/<form id="km-form"[\s\S]*?<\/form>/) || [''])[0];
for (const n of ['omzet_min', 'omzet_max']) {
  const m = form.match(new RegExp('<input[^>]*name="' + n + '"[^>]*>'));
  ok(!!m, 'formulier heeft veld ' + n);
  ok(m && /type="text"/.test(m[0]) && /inputmode="numeric"/.test(m[0]) && !/required/.test(m[0]), n + ' is optioneel tekstveld met numeriek toetsenbord (geen type=number: punt als duizendtal wordt daar stil decimaal)');
  ok(m && new RegExp('<label for="' + (m[0].match(/id="([^"]+)"/) || [,''])[1] + '">').test(form), n + ' heeft een gekoppeld label');
}
ok(/Object\.fromEntries\(new FormData\(formulier\)\)/.test(adv), 'verzending stuurt alle formuliervelden mee (lege string = geen grens, zo valideert de backend)');
ok(/\\d\{1,3\}\(\\\.\\d\{3\}\)\+/.test(adv) && /Vul de omzet in als heel bedrag/.test(adv), 'duizendtalpunten worden genormaliseerd en alle andere notaties geweigerd met een duidelijke melding');
const zin = 'gezochte omzet vanaf en tot';
ok(adv.includes(zin) && hb.includes(zin), 'handleiding in adv.html en mna/08-handleiding.js noemen de omzetvelden');
console.log(f ? 'D1: ' + f + ' fout(en)' : 'D1: alles geslaagd'); process.exit(f ? 1 : 0);
