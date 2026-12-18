// © 2026 Bisschops Financing B.V. — Haalt ALLE objecten uit de productie-documentopslag op via de lokale backuplezer
// (scripts/r2-backuplezer.js), onafhankelijk van de documententabel (18-12-2026, GO Marcel back-upherstel).
// Incrementeel: een bestand met dezelfde grootte en MD5 (= R2-etag bij gewone uploads) wordt niet opnieuw opgehaald.
// Een bestaand bestand met andere inhoud wordt nooit overschreven zonder kopie: het oude blijft staan als
// <naam>.vorige-<tijdstempel>. Controleert per bestand grootte en MD5 en geeft een samenvatting als JSON.
// Exitcode 1 als niet elk object aantoonbaar in de back-up staat.
// Gebruik: node scripts/r2-backup-ophalen.mjs <lezer-url> <doelmap> <tijdstempel>
import { createHash } from 'node:crypto';
import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
const [LEZER, DOEL, STAMP] = process.argv.slice(2);
if (!LEZER || !DOEL || !STAMP) { console.error('gebruik: <lezer-url> <doelmap> <tijdstempel>'); process.exit(2); }
const basis = resolve(DOEL); mkdirSync(basis, { recursive: true });
const md5 = (b) => createHash('md5').update(b).digest('hex');
const lijst = await (await fetch(LEZER + '/lijst')).json().catch(() => null);
if (!Array.isArray(lijst)) { console.log(JSON.stringify({ fout: 'geen objectlijst ontvangen' })); process.exit(1); }
let nieuw = 0, aanwezig = 0, bewaardOud = 0, ok = 0; const fouten = [];
for (const o of lijst) {
  const pad = resolve(basis, o.key);
  if (!pad.startsWith(basis + sep) || o.key.includes('\0')) { fouten.push('ongeldige sleutel'); continue; }
  const etagMd5 = /^[0-9a-f]{32}$/i.test(String(o.etag || '')) ? String(o.etag).toLowerCase() : null;
  if (existsSync(pad)) {
    const b = readFileSync(pad);
    if (b.length === o.size && (!etagMd5 || md5(b) === etagMd5)) { aanwezig++; ok++; continue; }
  }
  let gelukt = false;
  for (let poging = 0; poging < 3 && !gelukt; poging++) {
    const r = await fetch(LEZER + '/object?key=' + encodeURIComponent(o.key)).catch(() => null);
    if (!r || !r.ok) continue;
    const b = Buffer.from(await r.arrayBuffer());
    if (b.length !== o.size || (etagMd5 && md5(b) !== etagMd5)) continue;
    mkdirSync(dirname(pad), { recursive: true });
    if (existsSync(pad)) { renameSync(pad, pad + '.vorige-' + STAMP); bewaardOud++; }
    writeFileSync(pad + '.deel', b); renameSync(pad + '.deel', pad);
    gelukt = true; nieuw++; ok++;
  }
  if (!gelukt) fouten.push('niet opgehaald of controle mislukt (' + o.key.split('/')[0] + '/…)');
}
const sam = { objecten_in_opslag: lijst.length, aantoonbaar_in_backup: ok, nieuw, al_aanwezig: aanwezig, oude_versie_bewaard: bewaardOud, bytes: lijst.reduce((a, o) => a + (o.size || 0), 0), fouten: fouten.length, fout_voorbeelden: [...new Set(fouten)].slice(0, 5) };
console.log(JSON.stringify(sam));
process.exit(fouten.length || ok !== lijst.length ? 1 : 0);
