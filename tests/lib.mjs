// ══════════════════════════════════════════════════════════════════
// Gedeelde helpers voor de KantoorInzicht end-to-end API-tests.
// Geen externe dependencies — draait op kale Node (18+, native fetch).
// ══════════════════════════════════════════════════════════════════

import { execFileSync } from 'node:child_process';
import { registreerGeheim } from './maskeer-geheimen.mjs'; // N-166: maskering van geheimen in alle testuitvoer
import { cfTokenAantoonbaarOngeldig } from '../scripts/cf-token-status.mjs';

// 20-11-2026 (Marcel): tests wijzen NIET standaard naar productie. Besluit 9 van 04-12-2026: ontbrekende testconfiguratie
// is een HARDE STOP, ook geen stille terugval naar staging. Zonder WORKER_URL stopt elke test die deze bibliotheek gebruikt.
// Productie alleen met een expliciete WORKER_URL (bijv. prod-smoke vanuit deploy.sh).
if (!process.env.WORKER_URL || !/^https:\/\/[a-z0-9.-]+$/i.test(process.env.WORKER_URL.replace(/\/+$/, ''))) {
  throw new Error('Testconfiguratie ontbreekt of is ongeldig: WORKER_URL is niet gezet. Laad eerst de staging-testconfiguratie (set -a; . tests/<staging-config>; set +a). Tests vallen nooit terug op een standaardomgeving (besluit Marcel 04-12-2026).');
}
export const WORKER = process.env.WORKER_URL.replace(/\/+$/, '');

// N-68 (26 sep 2026, structurele credential-fix): canonieke bron is de macOS Sleutelhanger —
// versleuteld, geen ~/.zshrc-afhankelijkheid, geen risico op een verouderde/desynchrone waarde in
// een shell-profiel (precies het probleem dat deze fix veroorzaakte: een verlopen ADMIN_KEY-
// omgevingsvariabele gaf stilzwijgend 401 tegen productie). Hetzelfde patroon dat de bridge-.command-
// scripts al gebruikten voor staging (`security find-generic-password ... -s
// kantoorinzicht-staging-admin-key`), nu hier gecentraliseerd zodat ALLE testscripts/tools die via
// deze ene functie lopen hem automatisch krijgen, en uitgebreid met een analoog productie-item.
// Eenmalig instellen/roteren (Marcel typt de waarde zelf in ZIJN eigen terminal, nooit via Claude):
//   security add-generic-password -U -a "$USER" -s kantoorinzicht-staging-admin-key -w
//   security add-generic-password -U -a "$USER" -s kantoorinzicht-production-admin-key -w
// (-U = overschrijf een bestaand item, dus dit is ook het rotatiecommando.)
const _KEYCHAIN_SERVICE = /staging/i.test(WORKER) ? 'kantoorinzicht-staging-admin-key' : 'kantoorinzicht-production-admin-key';

function leesUitSleutelhanger(service) {
  try {
    const account = process.env.USER || process.env.LOGNAME || '';
    if (!account) return '';
    return execFileSync('/usr/bin/security', ['find-generic-password', '-a', account, '-s', service, '-w'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch (e) {
    return ''; // geen item gevonden, geen Sleutelhanger beschikbaar (bijv. CI/Linux), of geweigerd — fail-closed, nooit gokken
  }
}

// De admin-key komt uit: (1) een expliciete --key=...-vlag (eenmalig, overrulet alles), (2) de
// macOS Sleutelhanger (canoniek, zie hierboven), (3) als laatste, zichtbaar-gelogde terugval de
// ADMIN_KEY-omgevingsvariabele (bijv. voor CI/GitHub Actions, waar geen Sleutelhanger bestaat en de
// waarde al expliciet en veilig via GitHub Secrets wordt aangeleverd). NOOIT hardcoden (secret-regel).
// Zonder geldige key draaien alleen de publieke tests.
export function leesAdminKey() { return registreerGeheim(_leesAdminKey()); }
function _leesAdminKey() {
  const argKey = process.argv.find(a => a.startsWith('--key='));
  if (argKey) return argKey.slice('--key='.length);
  const uitSleutelhanger = leesUitSleutelhanger(_KEYCHAIN_SERVICE);
  if (uitSleutelhanger) return uitSleutelhanger;
  if (process.env.ADMIN_KEY) {
    console.error('[leesAdminKey] Sleutelhanger-item "' + _KEYCHAIN_SERVICE + '" niet gevonden — teruggevallen op ADMIN_KEY-omgevingsvariabele (kan verouderd zijn, zie N-68). Overweeg: security add-generic-password -U -a "$USER" -s ' + _KEYCHAIN_SERVICE + ' -w');
    return process.env.ADMIN_KEY;
  }
  return '';
}

export function heeftVlag(naam) {
  return process.argv.includes('--' + naam);
}

// ── Kleuren voor leesbare terminal-output ──
const C = { groen: '\x1b[32m', rood: '\x1b[31m', geel: '\x1b[33m', grijs: '\x1b[90m', vet: '\x1b[1m', reset: '\x1b[0m' };
export function kleur(k, tekst) { return (C[k] || '') + tekst + C.reset; }

// ── Mini test-runner: telt geslaagd/gefaald, print compact ──
export const resultaten = { ok: 0, fail: 0, overgeslagen: 0, fouten: [] };

export function check(omschrijving, voorwaarde, detail) {
  if (voorwaarde) {
    resultaten.ok++;
    console.log('  ' + kleur('groen', '✓') + ' ' + omschrijving);
  } else {
    resultaten.fail++;
    resultaten.fouten.push(omschrijving + (detail ? ' — ' + detail : ''));
    console.log('  ' + kleur('rood', '✗') + ' ' + omschrijving + (detail ? kleur('grijs', '  (' + detail + ')') : ''));
  }
  return voorwaarde;
}

export function sla_over(omschrijving, reden) {
  resultaten.overgeslagen++;
  console.log('  ' + kleur('geel', '⊘') + ' ' + omschrijving + kleur('grijs', ' — overgeslagen: ' + reden));
}

export function kop(tekst) { console.log('\n' + kleur('vet', tekst)); }

// ── HTTP-helper: geeft {status, json, tekst} terug, nooit een throw ──
// N-190 (13-11-2026, Codex-review 8db8b2a): herkent UITSLUITEND de algemene limiet van staging (120 verzoeken/min per IP,
// exact antwoord {"error":"Te veel verzoeken. Wacht even."} met Retry-After 1-60). Geeft het aantal te wachten seconden
// terug (Retry-After, nooit ingekort), anders 0: elke andere 429 (AI-, admin-, login-, berichten-, routespecifieke
// limiet, andere Retry-After, productie of een andere server) blijft gewoon falen. Geen algemene testretry.
export const ALGEMENE_LIMIET_ANTWOORD = '{"error":"Te veel verzoeken. Wacht even."}';
export function algemeneLimietWacht(status, retryAfter, body, worker = WORKER) {
  if (status !== 429) return 0;
  if (worker.replace(/\/+$/, '') !== 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev') return 0;
  if (String(body).trim() !== ALGEMENE_LIMIET_ANTWOORD) return 0;
  const sec = Number(retryAfter);
  if (!Number.isInteger(sec) || sec < 1 || sec > 60) return 0;
  return sec;
}
// Binnen een Playwright-test of -hook wordt de testtijd verlengd met de wachttijd (+30 s), zodat het wachten zelf
// nooit tot een time-out leidt. Buiten Playwright (losse scripts) doet dit niets.
export async function verlengTesttijd(sec) {
  try { const { test } = await import('@playwright/test'); const i = test.info(); i.setTimeout(i.timeout + (sec + 30) * 1000); } catch { /* geen Playwright-context */ }
}

const NIET_VERBONDEN = /^(ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ENETUNREACH|UND_ERR_CONNECT_TIMEOUT)$/;
export async function metVerbindingsHerhaling(doe, naam, { wacht = (ms) => new Promise((z) => setTimeout(z, ms)), log = (m) => console.warn(m) } = {}) {
  for (let i = 0; ; i++) {
    try { return await doe(); } catch (e) {
      const code = e && e.cause && e.cause.code;
      if (i >= 2 || !NIET_VERBONDEN.test(String(code))) { if (code) e.message += ' (' + code + ')'; throw e; }
      log('INFRA: geen verbinding (' + code + ') bij ' + naam + ' — retry ' + (i + 1) + '/2');
      await wacht((i + 1) * 2000);
    }
  }
}

export async function api(method, pad, { body, headers, adminKey } = {}) {
  const opts = { method, headers: { ...(headers || {}) } };
  if (adminKey) opts.headers['x-admin-key'] = adminKey;
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  try {
    // 2 jan 2027: komt er geen verbinding tot stand, dan is het verzoek niet verzonden en mag het veilig opnieuw (ook bij
    // schrijven). Andere netwerkfouten en elk HTTP-antwoord worden niet herhaald.
    let resp = await metVerbindingsHerhaling(() => fetch(WORKER + pad, opts), method + ' ' + pad);
    // N-190 (13-11-2026, na Codex-review): alleen de exacte algemene limiet van staging wordt één keer afgewacht.
    if (resp.status === 429) {
      const t429 = await resp.text();
      const wacht = algemeneLimietWacht(resp.status, resp.headers.get('Retry-After'), t429);
      if (!wacht) { let json = null; try { json = JSON.parse(t429); } catch { /* geen JSON */ } return { status: 429, json, tekst: t429 }; }
      console.log('[api] 429 algemene staginglimiet op ' + method + ' ' + pad + ' — eenmalig opnieuw na ' + wacht + ' s (Retry-After)');
      await verlengTesttijd(wacht);
      await new Promise((z) => setTimeout(z, wacht * 1000));
      resp = await fetch(WORKER + pad, opts);
    }
    const tekst = await resp.text();
    let json = null;
    try { json = JSON.parse(tekst); } catch { /* geen JSON */ }
    return { status: resp.status, json, tekst };
  } catch (e) {
    return { status: 0, json: null, tekst: 'NETWERKFOUT: ' + e.message };
  }
}

// ── Test-only MFA-bypass (12 sep 2026) ──
// Adviseur-login vereist sinds 9 sep 2026 een e-mailcode (MFA). Staging heeft geen RESEND-sleutel,
// dus een geautomatiseerde test kan die code nooit ophalen — zonder deze bypass slaan de CONF-checks
// achter /adviseur/trajecten permanent over. Er is bewust GEEN nieuw productie-/ADMIN_KEY-endpoint
// voor toegevoegd (dat zou een nieuwe, blijvende auth-aanval-oppervlakte zijn voor iets dat alleen
// een testscript nodig heeft) — in plaats daarvan een directe D1-write, met een harde guard die
// alleen tegen kantoorinzicht-staging draait. Vereist een ingelogde `wrangler`-sessie (interactief
// lokaal, of CLOUDFLARE_API_TOKEN in de omgeving); ontbreekt die, dan faalt dit netjes en blijft de
// aanroepende test net als voorheen overslaan (geen harde crash van de hele testrun).
// (execFileSync is al bovenaan dit bestand geïmporteerd, voor leesAdminKey()'s Sleutelhanger-lookup.)

const STAGING_D1_NAAM = 'kantoorinzicht-staging';

// N-213 (27-11-2026): een ingetrokken CLOUDFLARE_API_TOKEN uit een oude omgeving liet alle D1-verificaties falen
// ("niet ingelogd"). Eenmalig per proces aan Cloudflare vragen of een aanwezige token geldig is (waarde via stdin, nooit
// in argv of uitvoer). Ongeldig → wrangler draait zonder die variabele (OAuth-login). Geldig (CI) of geen netwerk → ongewijzigd.
let _wranglerEnv = null;
export function wranglerEnv() {
  if (_wranglerEnv) return _wranglerEnv;
  const env = { ...process.env };
  if (env.CLOUDFLARE_API_TOKEN) {
    let antw = '';
    try { antw = execFileSync('curl', ['-s', '-m', '10', '-H', '@-', 'https://api.cloudflare.com/client/v4/user/tokens/verify'], { input: 'Authorization: Bearer ' + env.CLOUDFLARE_API_TOKEN + '\n', encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }); } catch (e) { antw = ''; }
    if (cfTokenAantoonbaarOngeldig(antw)) { delete env.CLOUDFLARE_API_TOKEN; console.warn('⚠ Ongeldige/ingetrokken CLOUDFLARE_API_TOKEN genegeerd; wrangler gebruikt de OAuth-login.'); }
  }
  _wranglerEnv = env;
  return env;
}

export function zetMfaUitVoorTest(email) {
  if (!/staging/i.test(WORKER)) {
    return { ok: false, reden: 'WORKER_URL is geen staging-omgeving — MFA-bypass geweigerd (veiligheidsgrens, nooit tegen productie)' };
  }
  const sql = "UPDATE bf_gebruikers SET mfa=0 WHERE email='" + String(email).replace(/'/g, "''") + "'";
  try {
    execFileSync('npx', ['wrangler', 'd1', 'execute', STAGING_D1_NAAM, '--remote', '--command', sql],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: wranglerEnv() });
    return { ok: true };
  } catch (e) {
    // Diagnostisch (18 sep 2026): wrangler schrijft zijn eigen foutmelding naar stdout, niet
    // stderr/message — e.message alleen geeft altijd kale "Command failed: ..." zonder inhoud.
    const detail = (e.stdout && String(e.stdout).trim()) || (e.stderr && String(e.stderr).trim()) || String(e.message || e);
    return { ok: false, reden: 'wrangler d1 execute mislukt (staging niet bereikbaar via wrangler, of niet ingelogd): ' + detail.slice(0, 300) };
  }
}

// ── Rechtstreekse D1-verificatie via de wrangler-CLI (18 sep 2026) ──
// Verplaatst uit tests/prod-smoke.mjs naar hier zodat elke test (o.a.
// tests/e2e-3rollen-regressie.spec.js) dezelfde, al bewezen manier van onafhankelijk
// controleren kan hergebruiken i.p.v. een eigen kopie te bouwen. Welke D1-database
// geraakt wordt volgt WORKER_URL — nooit een losse vlag, zodat een staging-WORKER_URL
// nooit per ongeluk tegen de productie-database query't of andersom.
//
// Geen `cwd` naar de backend-repo meer (18 sep 2026, CI-onderzoek): `wrangler d1 execute <naam>
// --remote` resolvet de database rechtstreeks bij naam tegen het geauthenticeerde Cloudflare-
// account — bewezen lokaal vanuit een lege map zonder wrangler.toml. Een cwd naar de private
// backend-repo was dus nooit nodig voor dit commando, en bestond alleen op de Mac — op een verse
// GitHub Actions-runner (geen toegang tot die private repo) gaf dat altijd ENOENT.
export const D1_NAAM = /staging/i.test(WORKER) ? 'kantoorinzicht-staging' : 'kantoorinzicht';

// ── Transportfout-hardening (30 sep 2026, MASTER N-91) ──
// Een tijdelijke netwerkstoring richting de Cloudflare-API liet een wrangler-aanroep eindeloos
// hangen of met "fetch failed" falen — dat werd in de push-gate gepresenteerd als testfout. Nu:
// harde timeout per poging, en maximaal ÉÉN herhaling, uitsluitend bij een aantoonbare
// transportfout vóórdat er enig queryresultaat is. Wrangler rapporteert óók auth- (code 10000) en
// SQL-fouten (code 7500, SQLITE_ERROR) als "A request to the Cloudflare API ... failed" — elke fout
// mét een Cloudflare-API-foutcode is dus GEEN transportfout en blijft direct rood, net als een
// onleesbaar resultaat of een geldig resultaat met een verkeerde waarde (dat laatste beoordeelt de
// aanroeper met zijn eigen expect(), daar komt deze helper niet aan).
// 10 s i.p.v. de voorgestelde 20 s: de centrale Playwright-testlimiet is 30 s (playwright.config.js).
// Met 20 s kon het retry-pad (20 + 1 + 20) de test al afbreken vóór de INFRA-melding. Gemeten
// 30 sep 2026: een complete aanroep kost 1,6–2,1 s (wrangler zelf: mediaan 0,5 s, max 2,4 s, n=271).
export const D1_TIMEOUT_MS = 10000;
const TRANSPORT_PATROON = /fetch failed|ECONNRESET|ECONNREFUSED|ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ENETUNREACH|socket hang up|network (error|timeout)|UND_ERR_/i;

function wranglerFout(e) {
  // Wrangler schrijft zijn eigen (JSON-)foutmelding naar stdout, niet stderr/message (18 sep 2026).
  const detail = (e.stdout && String(e.stdout).trim()) || (e.stderr && String(e.stderr).trim()) || String(e.message || e);
  let apiCode = null, tekst = detail;
  try {
    const j = JSON.parse(e.stdout ? String(e.stdout) : '');
    if (j && j.error) { apiCode = j.error.code ?? null; tekst = String(j.error.text || '') + ' ' + JSON.stringify(j.error.notes || ''); }
  } catch (_) { /* geen JSON — beoordeel de ruwe tekst */ }
  const timeout = e.code === 'ETIMEDOUT' || (e.signal === 'SIGTERM' && e.status === null);
  const transport = timeout || (apiCode === null && TRANSPORT_PATROON.test(tekst));
  return { transport, timeout, detail };
}

function standaardWranglerUitvoer(sql) {
  return execFileSync('npx', ['wrangler', 'd1', 'execute', D1_NAAM, '--remote', '--json', '--command', sql],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: D1_TIMEOUT_MS, killSignal: 'SIGTERM', env: wranglerEnv() });
}

function korteWacht(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

// Los geëxporteerd (met injecteerbare uitvoerder/logger/wacht) zodat het gedrag deterministisch te
// testen is zonder netwerk — zie tests/d1-helper-infra.mjs. Aanroepers gebruiken gewoon d1(sql).
// 2 jan 2027 (releases 3x gestopt op kortstondige "fetch failed"): tot drie herhalingen met oplopende pauze, maar alleen zolang
// de volgende poging nog binnen de testlimiet van 30 s past (dus bij time-outs van 10 s blijft het één herhaling).
const D1_WACHTEN = [1000, 3000, 5000];
const D1_LAATSTE_START_MS = 11000;
// Alleen een enkele leesopdracht mag vaker herhaald worden. Bij schrijven is na een transportfout onbekend of de opdracht is
// uitgevoerd: daar blijft het bij de bestaande ene herhaling.
const alleenLezen = (sql) => /^\s*(SELECT|PRAGMA)\b/i.test(sql) && !String(sql).trim().replace(/;\s*$/, '').includes(';');
export function _d1Met(sql, { uitvoer = standaardWranglerUitvoer, log = (m) => console.warn(m), wacht = korteWacht, nu = () => Date.now() } = {}) {
  let laatste = null, gedaan = 0;
  const wachten = alleenLezen(sql) ? D1_WACHTEN : D1_WACHTEN.slice(0, 1);
  const start = nu();
  for (let poging = 1; poging <= wachten.length + 1; poging++) {
    let out;
    try {
      out = uitvoer(sql);
    } catch (e) {
      const f = wranglerFout(e);
      if (!f.transport) {
        throw new Error('wrangler d1 execute mislukt (D1 "' + D1_NAAM + '" niet bereikbaar via wrangler, of niet ingelogd): ' + f.detail.slice(0, 300));
      }
      laatste = f;
      const pauze = wachten[poging - 1];
      if (pauze !== undefined && nu() - start + pauze <= D1_LAATSTE_START_MS) {
        gedaan = poging;
        log('INFRA: D1-verificatie tijdelijk onbereikbaar — retry ' + poging + '/' + wachten.length + ' (' + (f.timeout ? 'timeout ' + D1_TIMEOUT_MS + ' ms' : f.detail.replace(/\s+/g, ' ').slice(0, 80)) + ')');
        wacht(pauze);
        continue;
      }
      break;
    }
    // Er is een antwoord: vanaf hier nooit meer herhalen. Onleesbare output = direct rood.
    const parsed = JSON.parse(out);
    return (parsed[0] && parsed[0].results) || [];
  }
  throw new Error('INFRA: D1-verificatie onbereikbaar na ' + gedaan + ' retry (D1 "' + D1_NAAM + '", ' + (laatste.timeout ? 'timeout ' + D1_TIMEOUT_MS + ' ms' : laatste.detail.replace(/\s+/g, ' ').slice(0, 200)) + ') — infrastructuur, geen productbevinding');
}

export function d1(sql) {
  return _d1Met(sql);
}

// ── Platformvoorwaarden-acceptatie voor rolcodes (S1.2b-gate) ──
// worker/00d-platformvoorwaarden-gate.js blokkeert elke beschermde /mna/-route (verkoper/koper/
// tussenpersoon) totdat de rol de platformvoorwaarden server-side heeft geaccepteerd
// (POST /mna/platformvoorwaarden/accepteren). Roep dit zo vroeg mogelijk aan, direct na het
// aanmaken/ophalen van de rolcodes en vóór de eerste andere gated /mna/*-aanroep — anders faalt
// die aanroep met 403 voorwaarden_niet_geaccepteerd. Idempotent: de backend vervangt een eerdere
// acceptatie (DELETE + INSERT), dus herhaald aanroepen voor dezelfde code is veilig. Accepteert elke
// niet-lege code uit `codes` (array of {rol: code}-object) en verifieert daarna onafhankelijk via
// GET /mna/platformvoorwaarden/status dat de acceptatie ook als actueel geldt (akkoord:true, zelfde
// versie). Gooit een Error zodra een code niet geaccepteerd blijkt — zonder acceptatie heeft verder
// draaien geen zin, elke volgende gated aanroep zou toch stuklopen.
export async function accepteerPlatformvoorwaarden(codes) {
  const lijst = [...new Set(
    (Array.isArray(codes) ? codes : Object.values(codes || {}))
      .map((c) => (typeof c === 'string' ? c.trim() : ''))
      .filter(Boolean)
  )];
  const resultaten = [];
  for (const code of lijst) {
    const accept = await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code } });
    const acceptOk = accept.status === 200 && !!(accept.json && accept.json.ok);
    const status = await api('GET', '/mna/platformvoorwaarden/status?code=' + encodeURIComponent(code));
    const actueelOk = status.status === 200 && !!(status.json && status.json.akkoord === true && status.json.versie === (accept.json && accept.json.versie));
    const ok = acceptOk && actueelOk;
    resultaten.push({ code, ok, acceptStatus: accept.status, statusStatus: status.status });
    if (!ok) {
      throw new Error('platformvoorwaarden-acceptatie mislukt voor code ' + code + ' (acceptStatus=' + accept.status + ' statusStatus=' + status.status + ')');
    }
  }
  return resultaten;
}

export function samenvatting() {
  const totaal = resultaten.ok + resultaten.fail;
  console.log('\n' + kleur('vet', '─────────── SAMENVATTING ───────────'));
  console.log(kleur('groen', resultaten.ok + ' geslaagd') + '  ·  '
    + (resultaten.fail ? kleur('rood', resultaten.fail + ' gefaald') : '0 gefaald') + '  ·  '
    + kleur('geel', resultaten.overgeslagen + ' overgeslagen') + kleur('grijs', '  (' + totaal + ' checks)'));
  if (resultaten.fouten.length) {
    console.log('\n' + kleur('rood', 'Gefaalde checks:'));
    resultaten.fouten.forEach(f => console.log('  • ' + f));
  }
  return resultaten.fail === 0;
}

// ── N-104 (1 okt 2026): opruimen van EIGEN synthetische testdata op STAGING ──
// Sinds besluit D1 mag ADMIN_KEY een traject van een externe adviseur niet meer verwijderen. Tests die
// via /adviseur/create een (extern) testtraject maken, ruimen het op via de staging-only route
// /test/opruimen (backend worker/39-test-opruiming.js): eigen testsleutel TEST_CLEANUP_KEY (uit
// tests/.env.staging.local, nooit in productie), plus de tussen_code van precies dat traject als
// eigendomsbewijs. De backend weigert alles wat niet aantoonbaar synthetisch is (adviseur op een
// gereserveerd testdomein). Buiten staging doet deze helper niets en meldt dat (fail-closed).
export const IS_STAGING_WORKER = WORKER.replace(/\/+$/, "") === "https://kantoorinzicht-staging.marcel-bisschops.workers.dev";
async function testOpruimAanroep(body) {
  if (!IS_STAGING_WORKER) return { ok: false, status: 0, reden: "test-opruiming alleen op staging" };
  const sleutel = process.env.TEST_CLEANUP_KEY || "";
  if (!sleutel) return { ok: false, status: 0, reden: "TEST_CLEANUP_KEY ontbreekt (tests/.env.staging.local)" };
  // Begrensde herhaling bij 429 (gedeelde staging-rate-limiter) of een netwerkfout: max. 4 pogingen.
  let laatste = { ok: false, status: 0, reden: "niet geprobeerd" };
  for (const wacht of [0, 5000, 10000, 20000]) {
    if (wacht) await new Promise((r) => setTimeout(r, wacht));
    try {
      const r = await fetch(WORKER.replace(/\/+$/, "") + "/test/opruimen", { method: "POST", headers: { "Content-Type": "application/json", "x-test-cleanup-key": sleutel }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => null);
      laatste = { ok: r.status === 200 && !!(j && j.ok), status: r.status, json: j };
      if (r.status !== 429) return laatste;
    } catch (e) { laatste = { ok: false, status: 0, reden: "netwerkfout: " + e.message }; }
  }
  return laatste;
}
export async function ruimTestTrajectOp(code, tussenCode) {
  if (!code || !tussenCode) return { ok: false, status: 0, reden: "code en tussen_code verplicht" };
  return testOpruimAanroep({ type: "traject", code: String(code), tussen_code: String(tussenCode) });
}
export async function ruimTestKoopmandaatOp(id, tussenCode) {
  if (!id || !tussenCode) return { ok: false, status: 0, reden: "id en tussen_code verplicht" };
  return testOpruimAanroep({ type: "koopmandaat", id: String(id), tussen_code: String(tussenCode) });
}

// N-104: generieke opruiming voor suites die alleen de trajectcode bijhouden. Op staging: tussen_code
// van het EIGEN testtraject uit de staging-D1 lezen → test-opruimroute (backend weigert alles wat niet
// aantoonbaar synthetisch is). Alleen als die route het object niet als synthetische testdata
// accepteert (bijv. een eigen/platformtraject zonder adviseur) valt dit terug op de gewone admin-delete,
// die voor eigen trajecten onveranderd is toegestaan en voor externe trajecten (D1) blijft geweigerd.
// Retourvorm compatibel met api(): { ok, status, json }.
export async function ruimTrajectOp(code, adminKey) {
  if (IS_STAGING_WORKER && code) {
    let t = null;
    try { t = d1("SELECT tussen_code FROM mna_trajecten WHERE id='" + String(code).replace(/'/g, "''") + "'")[0] || null; }
    catch (e) { return { ok: false, status: 0, json: { ok: false, reden: 'D1-lookup mislukt: ' + String(e.message).slice(0, 120) } }; }
    if (!t) return { ok: true, status: 404, json: { ok: true, reden: 'traject bestaat niet (meer)' } };
    if (t.tussen_code) {
      const r = await ruimTestTrajectOp(code, t.tussen_code);
      if (r.ok) return { ok: true, status: r.status, json: r.json };
      // Alleen terugvallen op de admin-delete als de route het object expliciet NIET als synthetische
      // testdata herkent (bijv. een eigen/platformtraject). Bij 429/5xx/netwerk: echte reden teruggeven.
      if (!(r.status === 403 && r.json && r.json.error === 'Geen synthetische testdata')) {
        return { ok: false, status: r.status, json: r.json || { ok: false, reden: r.reden } };
      }
    }
  }
  const a = await api('POST', '/admin/delete/mna/' + code, { adminKey });
  return { ok: !!(a.json && a.json.ok), status: a.status, json: a.json };
}

// N-104 / Breaker-bevinding (1 okt 2026): verwijder een testadviseur ALLEEN als er geen traject of
// koopmandaat meer naar verwijst. Anders zou een mislukte trajectopruiming een "wees" achterlaten
// (traject met een niet-bestaande eigenaar telt als extern: niet meer via de API op te ruimen). Bij een
// D1-fout fail-closed: niet verwijderen. Retourvorm compatibel met api(): { ok, status, json }.
export async function verwijderTestGebruiker(gid, adminKey) {
  if (!gid) return { ok: false, status: 0, json: { ok: false, reden: 'geen gebruiker-id' } };
  let nog;
  try {
    const q = "'" + String(gid).replace(/'/g, "''") + "'";
    const r = d1('SELECT (SELECT COUNT(*) FROM mna_trajecten WHERE gebruiker_id=' + q + ') + (SELECT COUNT(*) FROM mna_koopmandaat WHERE gebruiker_id=' + q + ') AS n')[0];
    nog = Number(r && r.n);
  } catch (e) {
    return { ok: false, status: 0, json: { ok: false, reden: 'D1-controle mislukt, testadviseur bewust niet verwijderd' } };
  }
  if (nog !== 0) {
    console.warn('[verwijderTestGebruiker] ' + gid + ' NIET verwijderd: er verwijzen nog ' + nog + ' traject(en)/mandaat(en) naar (opruiming eerder mislukt).');
    return { ok: false, status: 0, json: { ok: false, reden: 'nog ' + nog + ' traject(en)/mandaat(en) gekoppeld' } };
  }
  const a = await api('POST', '/gebruikers/verwijder/' + gid, { adminKey, body: {} });
  return { ok: !!(a.json && a.json.ok), status: a.status, json: a.json };
}

// KVM-024: Marilyn-navigatie met inklapbare hoofdmenu's. Een onderdeel in een dichte groep is niet zichtbaar; open dan
// eerst de groep via de echte groepkop (zoals de gebruiker doet) en klik daarna het onderdeel.
export async function marilynTab(page, id) {
  const knop = page.locator('#' + id);
  await knop.waitFor({ state: 'attached', timeout: 20000 });
  if (!(await knop.isVisible())) {
    const groep = await page.evaluate((i) => { const b = document.getElementById(i); const l = b && b.closest('.mar-lijst'); return l ? l.id.replace(/^gl-/, 'g-') : null; }, id);
    if (groep) await page.locator('#' + groep).click();
  }
  await knop.click();
}
