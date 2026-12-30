// © 2026 Bisschops Financing B.V. Alle rechten voorbehouden.
// N-83 (27 sep 2026) — edge-blokkade van interne/gevoelige bestanden die per ongeluk fysiek in de
// Cloudflare Pages-deploymap staan. Ontstaan doordat empirisch is bevestigd dat `wrangler pages
// deploy .` .gitignore NIET raadpleegt (in tegenstelling tot GitHub Pages, dat wél leest wat in de
// git-repo staat) — sinds de migratie naar Cloudflare Pages (12 sep 2026) stonden CLAUDE.md,
// MASTER-WERKLIJST-KOERS-VOOR-MORGEN.md, SECURITY-INVARIANTS.md, AUTORISATIEMATRIX.md, schema.sql
// en oude .claude/worktrees/-snapshots (met o.a. niet-gesaneerde proprietary sectorbenchmarkdata)
// alsnog publiek op koersvoormorgen.nl, ondanks dat ze uit git-tracking waren gehaald. Dit is de
// daadwerkelijke publicatieblokkade — .gitignore blijft alleen voor git-hygiëne.
//
// Bewust een ALLOWLIST-achtige DENYLIST hier (niet een allowlist van de hele site — dat zou een veel
// grotere, risicovollere wijziging zijn dan deze gerichte fix): elk pad dat hieronder matcht wordt
// geweigerd (404, geen bevestiging van bestaan), al het overige gaat ongewijzigd door naar de
// normale static-asset-afhandeling.
// V-20261230-122 (Marcel 30-12-2026): openbare bedrijfsscan TIJDELIJK uit. Terugzetten = deze set en de regel in onRequest
// verwijderen en de menuverwijzingen herstellen (git revert van deze commit). Bestanden en data blijven bestaan.
const SCAN_UIT = new Set(['/bedrijfsscan', '/bedrijfsscan-start', '/kantoorscan']);
export function scanUit(pathname) {
  const p = normaliseer(pathname);
  return p !== null && SCAN_UIT.has(p.toLowerCase().replace(/(\.html)?\/*$/, ''));
}

const GEBLOKKEERDE_PADEN_EXACT = new Set([
  '/CLAUDE.md',
  '/MASTER-WERKLIJST-KOERS-VOOR-MORGEN.md',
  '/SECURITY-INVARIANTS.md',
  '/AUTORISATIEMATRIX.md',
  '/BACKLOG.md',
  '/OPEN-BEVINDINGEN.md',
  '/schema.sql',
  '/.gevoelige-termen.local.txt',
  '/.cloudflare-api-token.local',
  '/tests/.env.staging.local',
]);

const GEBLOKKEERDE_PREFIXEN = [
  '/.claude/',
  '/.git/',
  '/legal/',
  '/tests/rapporten/',
  '/reports/',
  '/.wrangler/',
];

// N-89 (30 sep 2026): interne ontwikkel-/test-/buildbestanden zonder publieke runtimefunctie. Deze
// zijn sinds N-83 ook uit de build gehaald (scripts/build-frontend-release.mjs); dit is de tweede
// laag. Mappen worden zowel met als zonder afsluitende slash geblokkeerd.
const N89_MAPPEN = ['/tests', '/scripts', '/_src', '/_mock', '/_gearchiveerd', '/.githooks'];
const N89_BESTANDEN = new Set(['/build.py', '/extract.js', '/test_adviseur.sh', '/package.json', '/package-lock.json', '/playwright.config.js']);

// Uitzondering (zie .gitignore, 18 sep 2026): LOAD-BEARING-PAGES.md is een getrackt CI-bronbestand
// zonder gevoelige inhoud en moet publiek/leesbaar blijven zoals voorheen.
const EXPLICIETE_UITZONDERINGEN = new Set(['/LOAD-BEARING-PAGES.md']);

// N-89: vergelijk op een genormaliseerd pad (eenmaal gedecodeerd, dubbele slashes samengevoegd,
// kleine letters voor de N-89-regels), zodat /TESTS/, /%74ests/ of //tests/ niet langs de blokkade
// glippen. Een onleesbare codering wordt geweigerd i.p.v. doorgelaten.
function normaliseer(pathname) {
  let p;
  try { p = decodeURIComponent(pathname); } catch (e) { return null; }
  return p.replace(/\/{2,}/g, '/');
}

// Elk overig root-niveau .md-bestand (behalve de uitzondering hierboven) is per definitie interne
// documentatie (zie .gitignore /*.md-regel) — geen allowlist per bestandsnaam nodig/gewenst, deze
// categorie is bewust generiek geblokkeerd.
function isGeblokkeerd(ruwPathname) {
  const pathname = normaliseer(ruwPathname);
  if (pathname === null) return true;
  if (EXPLICIETE_UITZONDERINGEN.has(pathname)) return false;
  if (GEBLOKKEERDE_PADEN_EXACT.has(pathname)) return true;
  if (/^\/[^/]+\.md$/i.test(pathname)) return true;
  if (GEBLOKKEERDE_PREFIXEN.some((p) => pathname.startsWith(p))) return true;
  const klein = pathname.toLowerCase();
  if (N89_BESTANDEN.has(klein)) return true;
  if (N89_MAPPEN.some((m) => klein === m || klein.startsWith(m + '/'))) return true;
  // Dotfiles/dotmappen op elk niveau (.gitignore, .assetsignore, .nojekyll, ...), behalve
  // /.well-known/ (standaardlocatie voor o.a. certificaatvalidatie en security.txt).
  if (!klein.startsWith('/.well-known/') && klein.split('/').some((deel) => deel.startsWith('.'))) return true;
  return false;
}

// N-224 (04-12-2026, Codex-review R-N224 P1): demo en previews (*.pages.dev) mogen nooit naar productie posten, ook niet
// zonder JavaScript. assets/kvm-omgeving.js zet statische formulieren in de browser om; deze edge-laag doet hetzelfde in de
// HTML zelf (HTMLRewriter) en zet daarnaast een CSP form-action die alleen de eigen site en staging toestaat, zodat de
// browser een productie-POST vanaf de demo ook weigert als de omzetting om welke reden ook niet plaatsvindt.
// Productie (koersvoormorgen.nl) wordt niet geraakt. Bewaakt door tests/n224-omgevingsscheiding.mjs.
const N224_PROD = 'https://kantoorinzicht.marcel-bisschops.workers.dev';
const N224_STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev';
function isDemoHost(hostname) { return /\.pages\.dev$/i.test(String(hostname || '')); }
function demoFormAction(action) {
  const a = String(action || '');
  return a === N224_PROD || a.startsWith(N224_PROD + '/') ? N224_STAGING + a.slice(N224_PROD.length) : a;
}
function demoAfscherming(response) {
  const r = new Response(response.body, response);
  r.headers.append('Content-Security-Policy', "form-action 'self' " + N224_STAGING);
  if (!/text\/html/i.test(r.headers.get('Content-Type') || '') || typeof HTMLRewriter === 'undefined') return r;
  return new HTMLRewriter().on('form[action]', { element(el) { el.setAttribute('action', demoFormAction(el.getAttribute('action'))); } }).transform(r);
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (isGeblokkeerd(url.pathname)) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
  }
  // 302 en no-store: tijdelijk, zodat browsers en zoekmachines de doorverwijzing niet onthouden.
  if (scanUit(url.pathname)) {
    return new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store' } });
  }
  const antwoord = await context.next();
  return isDemoHost(url.hostname) ? demoAfscherming(antwoord) : antwoord;
}
