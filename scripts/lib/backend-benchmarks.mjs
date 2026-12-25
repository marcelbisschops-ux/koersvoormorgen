// Sinds P1-IP-2 staan de sectorbenchmarkwaarden (multiples, omvangsgrens) niet meer in mna/01 (daar null): ze komen bij het
// inloggen van de backend (GET /mna/sectorprofielen overschrijft SECTOR_PROFIELEN). Een validator die alleen mna/01 + mna/03
// laadt rekent dus zonder multiple. Deze helper legt de backendwaarden erover, zoals de browser dat bij het inloggen doet.
// Bron: de private backend-repo als die lokaal aanwezig is (KVM_BACKEND_WORKER of ../koersvoormorgen-backend), anders de
// vaste terugval hieronder (stand 25-12-2026, productie-BE 37c786d; bronnen: SECTORPROFIEL-BRONNEN.md).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const VELDEN = ['multipleBasis', 'multipleLaag', 'multipleHoog', 'multipleGrootFteGrens', 'multipleBasisGroot', 'multipleLaagGroot', 'multipleHoogGroot'];
export const TERUGVAL = {
  accountancy: { multipleBasis: 'ebitda', multipleLaag: 4.5, multipleHoog: 5.5 },
  mkb: { multipleBasis: 'ebitda', multipleLaag: 2.5, multipleHoog: 4.5 },
  zorg: { multipleBasis: 'omzet', multipleLaag: 1, multipleHoog: 3, multipleGrootFteGrens: 5, multipleBasisGroot: 'ebitda', multipleLaagGroot: 6, multipleHoogGroot: 7.3 },
  itsoftware: { multipleBasis: 'ebitda', multipleLaag: 6.7, multipleHoog: 7.5 },
};
export function laadBackendProfielen() {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const pad = process.env.KVM_BACKEND_WORKER || path.join(dir, '..', '..', '..', 'koersvoormorgen-backend', 'backend', 'cloudflare-worker.js');
  if (!fs.existsSync(pad)) return { bron: 'vaste terugval in scripts/lib/backend-benchmarks.mjs', profielen: TERUGVAL };
  const regel = fs.readFileSync(pad, 'utf8').split('\n').find((l) => l.startsWith('const DEFAULT_SECTOR_PROFIELEN'));
  if (!regel) return { bron: 'vaste terugval (backendregel niet gevonden)', profielen: TERUGVAL };
  return { bron: 'backend ' + pad.replace(/^.*\/GitHub\//, '').replace(/^.*\/Developer\//, ''), profielen: (0, eval)(regel.replace('const DEFAULT_SECTOR_PROFIELEN', 'var __DSP') + ';__DSP') };
}
export function pasBackendBenchmarksToe(sectorProfielen) {
  const { bron, profielen } = laadBackendProfielen();
  for (const k of Object.keys(profielen)) if (sectorProfielen[k]) for (const v of VELDEN) if (profielen[k][v] !== undefined) sectorProfielen[k][v] = profielen[k][v];
  console.log('  (sectorbenchmarks uit ' + bron + ')');
}
