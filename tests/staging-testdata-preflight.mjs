// CI-poort vóór synthetische testdata: alleen vaste staging-D1, expliciete Readcredential, vaste SELECT.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DOEL = Object.freeze({
  worker: 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev',
  account: '280ee5671bc3c27b895246a620dbc97b',
  database: 'c0b3c4f9-936f-40ed-ae2e-21bd67372870',
  naam: 'kantoorinzicht-staging',
  sql: 'SELECT 1 AS leescontrole',
});
function leesStaging(env) {
  const map = mkdtempSync(path.join(tmpdir(), 'kvm-staging-leespoort-'));
  try {
    const config = path.join(map, 'wrangler.json');
    writeFileSync(config, JSON.stringify({ name: 'kvm-staging-leespoort', account_id: DOEL.account,
      d1_databases: [{ binding: 'DB', database_name: DOEL.naam, database_id: DOEL.database }] }), { mode: 0o600 });
    // Alleen deze expliciete credential. Geen API-key, e-mail of OAuth-aanmelding als alternatief.
    const childEnv = {};
    for (const k of ['PATH', 'HOME', 'USER', 'LOGNAME', 'TMPDIR', 'TMP', 'TEMP', 'SystemRoot']) {
      if (env[k]) childEnv[k] = env[k];
    }
    Object.assign(childEnv, { CLOUDFLARE_API_TOKEN: env.CLOUDFLARE_API_TOKEN,
      CLOUDFLARE_ACCOUNT_ID: DOEL.account, CI: 'true', WRANGLER_SEND_METRICS: 'false' });
    const raw = execFileSync('npx', ['wrangler', 'd1', 'execute', 'DB', '--config', config,
      '--remote', '--json', '--command', DOEL.sql], { env: childEnv, encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'], timeout: 30000 });
    return JSON.parse(raw);
  } finally { rmSync(map, { recursive: true, force: true }); }
}
export function controleerStagingToegang(env = process.env, lees = leesStaging) {
  if (env.WORKER_URL !== DOEL.worker || env.CLOUDFLARE_ACCOUNT_ID !== DOEL.account)
    throw new Error('Staging-leespoort: verkeerde Worker/account; geen testdata aangemaakt.');
  for (const k of ['CLOUDFLARE_API_TOKEN', 'TEST_CLEANUP_KEY']) {
    if (typeof env[k] !== 'string' || !env[k].trim())
      throw new Error('Staging-leespoort: ' + k + ' ontbreekt; geen testdata aangemaakt.');
  }
  let antwoord;
  try { antwoord = lees(env); }
  catch { throw new Error('Staging-D1-leescontrole mislukt. Herstel CLOUDFLARE_API_TOKEN_D1_READ; geen testdata aangemaakt.'); }
  if (!Array.isArray(antwoord) || antwoord.length !== 1 || antwoord[0]?.success !== true
      || antwoord[0]?.error || antwoord[0]?.errors?.length || !Array.isArray(antwoord[0]?.results)
      || antwoord[0].results.length !== 1 || antwoord[0].results[0]?.leescontrole !== 1)
    throw new Error('Staging-D1-leescontrole gaf geen geldig resultaat; geen testdata aangemaakt.');
  return true;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try { controleerStagingToegang(); console.log('Staging-leespoort PASS: expliciete Readcredential kan de vaste staging-D1 lezen.'); }
  catch (e) { console.error('::error::' + e.message); process.exitCode = 1; }
}
