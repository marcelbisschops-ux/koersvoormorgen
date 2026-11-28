// Alleen foutvelden of expliciete tokenstatus zijn afwijzingsbewijs; messages zijn informatief.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function cfTokenAantoonbaarOngeldig(raw) {
  let antwoord;
  try { antwoord = JSON.parse(raw); } catch { return false; }
  if (!antwoord || typeof antwoord !== 'object' || Array.isArray(antwoord)) return false;
  const status = antwoord.result?.status;
  if (antwoord.success === true && status === 'active') return false;
  if (status === 'disabled' || status === 'expired') return true;
  return antwoord.success === false && Array.isArray(antwoord.errors) && antwoord.errors.some((e) =>
    e && (e.code === 1000 || e.code === 10000 || /Invalid API Token/i.test(String(e.message || ''))));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  // grep-conventie voor cf-auth.sh: exit0 = aantoonbaar ongeldig. Geen response of credential afdrukken.
  process.exitCode = cfTokenAantoonbaarOngeldig(fs.readFileSync(0, 'utf8')) ? 0 : 1;
}
