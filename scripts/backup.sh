#!/bin/bash
# ══════════════════════════════════════════════════════════════════
# KantoorInzicht — back-up van klantdata (D1)
#
# Wat dit doet:
#   1. Exporteert de VOLLEDIGE database (alle trajecten, DD-data, gebruikers,
#      documenten-metadata, waarderingen, audit) naar een gedateerd .sql-bestand.
#   2. Haalt de geüploade documenten uit R2 op (incrementeel — alleen nieuwe).
#   3. Kopieert de lokale, bewust niet-gecommitte .md-documentatie (CLAUDE.md, het technisch
#      overdrachtsdocument, BACKLOG.md e.d. — zie .gitignore /*.md) mee, zodat operationele kennis
#      niet uitsluitend op dit ene apparaat bestaat (toegevoegd 13 sep 2026, doorlichtingsopdracht).
#   4. Herinnert eraan om openstaande wijzigingen in de backend-repo te committen/pushen
#      (de backend-code zelf is sinds 25 juli 2026 canoniek in
#      ~/Documents/GitHub/koersvoormorgen-backend/backend/ — dat IS al de git-back-up,
#      dit script hoeft er niets meer naartoe te kopiëren).
#   5. Ruimt database-back-ups ouder dan 60 dagen op.
#
# Bijgewerkt 25 juli 2026 (audit-fix P1/P3): dit script draaide voorheen vanuit/naar
# ~/Downloads, dat na de repo-splitsing van 23 juli 2026 niet meer werd bijgewerkt —
# stap 3 kopieerde daardoor mogelijk VEROUDERDE code overheen in de canonieke
# backend-repo (een "backup" die actief schade had kunnen aanrichten). Gefixt.
#
# De .sql-dump bevat KLANTDATA en wordt bewust BUITEN de git-repo opgeslagen
# (standaard ~/KantoorInzicht-Backups). Zet die map in iCloud Drive of op een
# externe schijf zodat de back-up los van het draaiende systeem (Cloudflare) staat.
#
# Gebruik:   bash scripts/backup.sh
#            BACKUP_DIR="/Volumes/Backup/KI" bash scripts/backup.sh   (eigen locatie)
# ══════════════════════════════════════════════════════════════════
set -euo pipefail
# N-213: nooit een ingetrokken token uit een oude omgeving gebruiken.
. "$(cd "$(dirname "$0")" && pwd)/cf-auth.sh"; cf_auth_opschonen

# Standaard: iCloud Drive (staat los van Cloudflare én van dit apparaat).
# Val terug op de home-map als iCloud Drive niet beschikbaar is.
ICLOUD_BASE="$HOME/Library/Mobile Documents/com~apple~CloudDocs"
if [ -z "${BACKUP_DIR:-}" ]; then
  if [ -d "$ICLOUD_BASE" ]; then
    BACKUP_DIR="$ICLOUD_BASE/KoersVoorMorgen-Backups"
  else
    BACKUP_DIR="$HOME/KoersVoorMorgen-Backups"
  fi
fi
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_REPO_DIR="$HOME/Documents/GitHub/koersvoormorgen-backend"
# 18-11-2026 (back-up-betrouwbaarheid): `npx wrangler` zonder versie vroeg bij elke run het npm-register naar de
# nieuwste versie en installeerde die opnieuw; een trage registry gaf EIDLETIMEOUT (back-ups 14-11 mislukt, zie log).
# Nu een vaste versie uit de lokale npx-cache, eerst offline. Ophogen = deze ene regel aanpassen.
WRANGLER_VERSIE="${KVM_WRANGLER_VERSIE:-4.164.0}"
wrangler_cmd() { npx --yes --prefer-offline "wrangler@$WRANGLER_VERSIE" "$@"; }
BACKEND_DIR="$BACKEND_REPO_DIR/backend"
# KVM-038 (EU-migratie 18-12-2026): productie staat in de EU-jurisdictie. De oude bron (kantoorinzicht /
# kantoorinzicht-docs) blijft als terugvalpad ongewijzigd staan en wordt hier bewust niet meer gelezen.
PROD_D1="kantoorinzicht-eu"
PROD_R2="kantoorinzicht-docs-eu"
STAMP="$(date +%Y-%m-%d_%H%M)"

if [ ! -f "$BACKEND_DIR/wrangler.toml" ]; then
  echo "✗ $BACKEND_DIR/wrangler.toml niet gevonden — kan D1/R2 niet bereiken. Backup gestopt." >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"

# Audit-fix P1 (5 sep 2026): meldt het resultaat van deze run aan de Worker, zodat een mislukking
# een e-mailalert oplevert (bestaande Resend-route, hergebruikt) i.p.v. alleen zichtbaar te zijn in
# een lokaal logbestand dat niemand actief in de gaten houdt. ADMIN_KEY komt uit de omgeving (in de
# launchd-plist gezet, niet in dit script of git) — ontbreekt hij (bijv. een handmatige run zonder
# ~/.zshrc geladen), dan wordt de melding overgeslagen, nooit de back-up zelf geblokkeerd.
# 11 nov 2026: de sleutel uit de launchd-plist bleek verouderd na de rotatie van 19 sep; curl -s negeerde de 401,
# waardoor de mislukte back-ups van 9 en 10 nov nergens gemeld werden. Nu: eerst de macOS-sleutelhanger (dezelfde
# bron als de tests, altijd actueel), dan pas de omgeving; een geweigerde melding (HTTP-fout) wordt gelogd; en bij
# een mislukte back-up verschijnt altijd ook een lokale macOS-melding, los van het netwerk of de worker.
KC_SLEUTEL=$(/usr/bin/security find-generic-password -a "$(id -un)" -s kantoorinzicht-production-admin-key -w 2>/dev/null || true)
[ -n "$KC_SLEUTEL" ] && ADMIN_KEY="$KC_SLEUTEL"
unset KC_SLEUTEL
meld_backup_status() {
  local ok="$1" details="$2"
  if [ "$ok" != "true" ]; then
    /usr/bin/osascript -e 'display notification "Dagelijkse back-up Koers voor Morgen mislukt. Zie ~/Library/Logs/kantoorinzicht-backup.log" with title "Back-up mislukt" sound name "Basso"' >/dev/null 2>&1 || true
  fi
  if [ -z "${ADMIN_KEY:-}" ]; then
    echo "   ⊘ Geen beheersleutel (sleutelhanger of omgeving) — melding aan de worker overgeslagen." >&2
    return 0
  fi
  local code
  code=$(curl -s -m 15 -o /dev/null -w '%{http_code}' -X POST -H "x-admin-key: $ADMIN_KEY" -H "Content-Type: application/json" \
    "https://kantoorinzicht.marcel-bisschops.workers.dev/mna/admin/veiligheid/backup-melding" \
    -d "{\"ok\":$ok,\"details\":$(printf '%s' "$details" | python3 -c 'import json,sys;print(json.dumps(sys.stdin.read()))')}" 2>/dev/null || echo "000")
  if [ "$code" != "200" ]; then
    echo "   ⊘ Melding aan de worker niet aangekomen (HTTP $code) — geen blokkade van de back-up zelf." >&2
    /usr/bin/osascript -e 'display notification "Back-upmelding aan het veiligheidsdashboard is niet aangekomen" with title "Back-up: melding mislukt"' >/dev/null 2>&1 || true
  fi
}

# Audit-fix P1 (24 aug 2026, zevende heraudit): de export hieronder stond drie dagen op rij
# (22/23 augustus) stil, exact ná deze regel, zonder één foutregel in het launchd-logbestand
# (~/Library/Logs/kantoorinzicht-backup.log) — de oorzaak was zelf-veroorzaakte blindheid: alle
# output van het wrangler-commando ging naar /dev/null, dus zelfs een harde fout of een hangende
# interactieve prompt (macOS heeft geen ingebouwde 'timeout'-command, dus zoiets zou voor altijd
# blijven hangen) liet nul sporen na. Twee onafhankelijke maatregelen hieronder:
#  1. Geen output-onderdrukking meer — alles stroomt door naar het launchd-logbestand.
#  2. Een handmatige timeout (10 min) rond het commando, zodat een hang een duidelijke, geloggde
#     mislukking wordt in plaats van een script dat voor altijd blijft hangen.
# WRANGLER_SEND_METRICS/CI verkleinen de kans op een interactieve telemetrie-/consent-prompt die in
# deze niet-interactieve launchd-context nooit een antwoord zou krijgen.
# Root cause NIET vastgesteld binnen deze sessie: een handmatige herhaling van exact hetzelfde
# commando (interactief, in deze sessie) lukte meteen — dat wijst op iets specifiek aan de
# launchd-achtergrondcontext (bijv. een TCC/Full Disk Access-regressie, zelfde categorie als het
# eerdere back-up-incident van 25 juli 2026) die alleen Marcel op zijn eigen Mac kan onderzoeken/
# oplossen (System Settings → Privacy & Security → Full Disk Access controleren, of
# `launchctl kickstart -k` draaien en Console.app/Activiteitenweergave live meekijken).
export WRANGLER_SEND_METRICS=false CI=true
# 18-12-2026 (GO Marcel, back-upherstel): de productie-opslag bevatte 801 objecten terwijl de documententabel leeg is;
# de oude lijst via r2_key nam dus vrijwel niets mee. wrangler kan geen objecten opsommen, daarom start deze functie
# lokaal (127.0.0.1) de alleen-lezen backuplezer (scripts/r2-backuplezer.js) met een remote binding naar de
# productie-opslag. Er wordt niets gedeployed en er komt geen nieuwe sleutel bij (zelfde wrangler-login als de export).
# Uitvoer: JSON-samenvatting van scripts/r2-backup-ophalen.mjs op stdout; exitcode 0 alleen als elk object aantoonbaar
# in de back-up staat. tests/backup-deelstatus.test.sh vervangt deze functie door een nabootsing.
documenten_ophalen() {
  local LEZER_DIR LEZER_POORT LEZER_PID p i rc=1 SCRIPTS
  SCRIPTS="$(cd "$(dirname "$0")" && pwd)"
  LEZER_DIR=$(mktemp -d -t kvm-backuplezer); chmod 700 "$LEZER_DIR"
  cp "$SCRIPTS/r2-backuplezer.js" "$LEZER_DIR/worker.js"
  { echo 'name = "kvm-backuplezer-lokaal"'; echo 'main = "worker.js"'; echo 'compatibility_date = "2026-11-01"'
    echo '[[r2_buckets]]'; echo 'binding = "DOCS"'; echo "bucket_name = \"$PROD_R2\""
    echo 'jurisdiction = "eu"'; echo 'remote = true'; } > "$LEZER_DIR/wrangler.toml"
  LEZER_POORT=""
  for p in $(seq 8851 8899); do if ! /usr/sbin/lsof -nP -iTCP:$p -sTCP:LISTEN >/dev/null 2>&1; then LEZER_POORT=$p; break; fi; done
  if [ -z "$LEZER_POORT" ]; then echo '{"fout":"geen vrije lokale poort voor de backuplezer"}'; rm -rf "$LEZER_DIR"; return 1; fi
  ( cd "$LEZER_DIR" && exec npx --yes --prefer-offline "wrangler@$WRANGLER_VERSIE" dev --port "$LEZER_POORT" --ip 127.0.0.1 > "$LEZER_DIR/dev.log" 2>&1 ) &
  LEZER_PID=$!
  for i in $(seq 1 60); do sleep 2; grep -q "Ready on" "$LEZER_DIR/dev.log" 2>/dev/null && break; done
  if grep -q "Ready on" "$LEZER_DIR/dev.log" 2>/dev/null; then
    node "$SCRIPTS/r2-backup-ophalen.mjs" "http://127.0.0.1:$LEZER_POORT" "$DOCS_DIR" "$STAMP" && rc=0 || rc=1
  else
    echo '{"fout":"backuplezer startte niet"}'
  fi
  pkill -P "$LEZER_PID" 2>/dev/null || true; kill "$LEZER_PID" 2>/dev/null || true
  for p in $(/usr/sbin/lsof -nP -t -iTCP:$LEZER_POORT -sTCP:LISTEN 2>/dev/null); do kill "$p" 2>/dev/null || true; done
  [ "$rc" = 0 ] && rm -rf "$LEZER_DIR" || echo "   (log backuplezer: $LEZER_DIR/dev.log)" >&2
  return "$rc"
}

echo "▶ 1/4  Database exporteren (kantoorinzicht) ..."
OUT="$BACKUP_DIR/kantoorinzicht_$STAMP.sql"
EXPORT_TIMEOUT=600

# Audit-fix P1 (5 sep 2026, na een hernieuwde mislukking op 4→5 sep): het wrangler-debuglog van die
# mislukking liet zien dat het proces vastliep op één enkel netwerkverzoek naar Cloudflare (GET
# /client/v4/memberships), niet op een geweigerde inlog — past bij een kortstondige netwerkhapering
# rond het geplande tijdstip (bijv. Mac net wakker, wifi nog niet volledig verbonden). Eén
# automatische herkansing na een korte pauze vangt precies dit scenario op zonder de wrangler-
# authenticatie zelf aan te hoeven passen.
# Review 02-12: de watchdog stopte alleen de subshell; npx/wrangler draaide als kindproces door en kon daarna nog naar
# $OUT schrijven (ook na een geslaagde herkansing en na hash/herstelproef). Nu: de hele procesboom stoppen (kinderen eerst)
# en vóór elke poging een eventueel half bestand weghalen.
stop_boom() { local c; for c in $(pgrep -P "$1" 2>/dev/null); do stop_boom "$c"; done; kill -TERM "$1" 2>/dev/null || true; }
probeer_export() {
  rm -f "$OUT"
  ( cd "$BACKEND_DIR" && wrangler_cmd d1 export "$PROD_D1" --remote --output="$OUT" ) &
  local export_pid=$!
  ( sleep "$EXPORT_TIMEOUT" && stop_boom "$export_pid" ) &
  local watcher_pid=$!
  if wait "$export_pid" 2>/dev/null; then local status=0; else local status=$?; fi
  kill "$watcher_pid" 2>/dev/null || true
  wait "$watcher_pid" 2>/dev/null || true
  return "$status"
}

# Incident 2 dec 2026 (N-186): de Cloudflare-API gaf op 20:00 en 20:02 een time-out op het aanmaken van de export;
# een handmatige run om 21:33 slaagde direct. Eén herkansing na 2 minuten was te kort voor zo'n storing. Nu maximaal
# 3 herkansingen met oplopende pauze (2, 5 en 10 minuten), zodat een tijdelijke API-storing tot ~20 minuten wordt
# overbrugd. Een export maakt D1 kort onbeschikbaar; vandaar geen snellere of onbeperkte herhaling.
EXPORT_FOUTMELDING=""
EXPORT_POGING=1
if probeer_export; then
  EXPORT_STATUS=0
else
  EXPORT_STATUS=$?
  for PAUZE in 120 300 600; do
    echo "   ⚠ Poging $EXPORT_POGING mislukt/vastgelopen (exitcode $EXPORT_STATUS) — $((PAUZE / 60)) minuten wachten en herkansen ..." >&2
    sleep "$PAUZE"
    EXPORT_POGING=$((EXPORT_POGING + 1))
    if probeer_export; then
      EXPORT_STATUS=0
      echo "   ✓ Herkansing geslaagd (poging $EXPORT_POGING)."
      break
    else
      EXPORT_STATUS=$?
    fi
  done
  [ "$EXPORT_STATUS" -ne 0 ] && EXPORT_FOUTMELDING="Export mislukt of vastgelopen na $EXPORT_POGING pogingen (laatste exitcode $EXPORT_STATUS, timeout ${EXPORT_TIMEOUT}s per poging)."
fi

if [ "$EXPORT_STATUS" -ne 0 ] || [ ! -s "$OUT" ]; then
  [ -z "$EXPORT_FOUTMELDING" ] && EXPORT_FOUTMELDING="Export mislukt — geen (leeg) bestand geschreven, exitcode $EXPORT_STATUS."
  echo "   ✗ $EXPORT_FOUTMELDING Controleer 'npx wrangler whoami' en ~/Library/Logs/kantoorinzicht-backup.log." >&2
  meld_backup_status "false" "$EXPORT_FOUTMELDING"
  exit 1
fi
TABELLEN=$(grep -c "CREATE TABLE" "$OUT" || true)
# Integriteit (11 nov 2026): hash van de export ernaast, zodat een herstel kan aantonen dat het bestand ongewijzigd is.
( cd "$BACKUP_DIR" && shasum -a 256 "$(basename "$OUT")" > "$(basename "$OUT").sha256" ) || echo "   ⚠ hash van de export niet vastgelegd" >&2
echo "   ✓ $(basename "$OUT")  ($(du -h "$OUT" | cut -f1), $TABELLEN tabellen)"
# Herstelproef (18-11-2026): de export wordt dagelijks in een lege, tijdelijke SQLite-database geladen en gecontroleerd
# (integriteit + aantal tabellen). Zo is herstelbaarheid elke dag aantoonbaar, niet alleen bij de maandelijkse C13.
HERSTEL_DB=$(mktemp -t kvm-herstelproef).db
if /usr/bin/sqlite3 "$HERSTEL_DB" < "$OUT" >/dev/null 2>&1 \
   && [ "$(/usr/bin/sqlite3 "$HERSTEL_DB" 'PRAGMA integrity_check;' 2>/dev/null)" = "ok" ]; then
  HERSTEL_TABELLEN=$(/usr/bin/sqlite3 "$HERSTEL_DB" "SELECT COUNT(*) FROM sqlite_master WHERE type='table';" 2>/dev/null || echo 0)
  if [ "${HERSTEL_TABELLEN:-0}" -ge 150 ]; then
    HERSTELPROEF="herstelproef ok ($HERSTEL_TABELLEN tabellen, integriteit ok)"
    echo "   ✓ $HERSTELPROEF"
  else
    HERSTELPROEF="herstelproef ONVOLLEDIG ($HERSTEL_TABELLEN tabellen)"
    echo "   ✗ $HERSTELPROEF" >&2
  fi
else
  HERSTELPROEF="herstelproef MISLUKT (laden of integriteitscontrole faalt)"
  echo "   ✗ $HERSTELPROEF" >&2
fi
rm -f "$HERSTEL_DB"
case "$HERSTELPROEF" in
  "herstelproef ok"*) ;;
  *) meld_backup_status "false" "Export gelukt maar $HERSTELPROEF — back-up niet bruikbaar voor herstel."; exit 1 ;;
esac

echo "▶ 2/4  Documenten (R2) ophalen: alle objecten in $PROD_R2, onafhankelijk van de documententabel ..."
DOCS_DIR="$BACKUP_DIR/documenten"
mkdir -p "$DOCS_DIR"
# 18-11-2026 (Codex-review FAIL): elk deelresultaat telt mee in de eindstatus.
DEELFOUTEN=""  # tekst i.p.v. array: /bin/bash 3.2 (macOS) kent een lege array onder set -u als unbound
DOC_OK=0; DOC_SAMENVATTING=""; DOC_RC=0
DOC_SAMENVATTING=$(documenten_ophalen) || DOC_RC=$?
DOC_VELDEN=$(printf '%s' "$DOC_SAMENVATTING" | python3 -c 'import json,sys
try: d=json.loads(sys.stdin.read() or "{}")
except Exception: d={"fout":"geen leesbare samenvatting"}
print(d.get("nieuw",0), d.get("al_aanwezig",0), d.get("fouten",0), d.get("objecten_in_opslag",0), 1 if d.get("fout") else 0)' 2>/dev/null || echo "0 0 0 0 1")
read -r DOC_OK DOC_SKIP DOC_FOUT DOC_TOTAAL DOC_LIJSTFOUT <<< "$DOC_VELDEN"
if [ "$DOC_LIJSTFOUT" = 1 ]; then
  echo "   ✗ documentlijst niet opvraagbaar — R2-back-up niet uitgevoerd" >&2
  DEELFOUTEN="${DEELFOUTEN}R2: documentlijst niet opvraagbaar; "
else
  echo "   ✓ $DOC_OK nieuw opgehaald, $DOC_SKIP al aanwezig, $DOC_FOUT mislukt, $DOC_TOTAAL in de opslag ($DOCS_DIR)"
  if [ "$DOC_FOUT" -gt 0 ] || [ "$DOC_RC" != 0 ]; then DEELFOUTEN="${DEELFOUTEN}R2: ${DOC_FOUT} document(en) niet opgehaald; "; fi
fi

# Manifest van de documentenmap (11 nov 2026): SHA-256 per bestand, voor een aantoonbare integriteitscontrole bij herstel.
( cd "$BACKUP_DIR" && find documenten -type f | sort | while IFS= read -r f; do shasum -a 256 "$f"; done > "documenten-manifest_$STAMP.sha256" ) 2>/dev/null \
  || { echo "   ✗ documentenmanifest niet vastgelegd" >&2; DEELFOUTEN="${DEELFOUTEN}documentenmanifest niet vastgelegd; "; }
echo "▶ 3/5  Lokale (niet-gecommitte) documentatie back-uppen ..."
# Bevinding 13 sep 2026 (doorlichtingsopdracht, technisch overdrachtsdocument): CLAUDE.md, het
# technisch overdrachtsdocument zelf (kantoorinzicht_documentatie.md), BACKLOG.md en alle overige
# root-level .md-bestanden in deze repo staan bewust in .gitignore (/*.md) — ze bevatten
# infrastructuur-ID's en interne werkafspraken die niet in de publieke repo horen (werkregel 25).
# Daardoor stonden ze NERGENS geback-upt: bij verlies van dit apparaat was alle vastgelegde
# operationele kennis (gouden regels, architectuur, herstelprocedures) weg, los van de D1-data zelf.
# 18-11-2026: de back-up draait vanuit een vaste ops-werkboom op main (launchd), maar deze interne .md-bestanden
# (MASTER, CLAUDE.md, standaarden) staan alleen in de hoofdmap. Bron daarom expliciet, niet afgeleid van de scriptmap.
DOCS_BRON_DIR="${KVM_DOCS_DIR:-$HOME/Documents/GitHub/koersvoormorgen}"
DOCS_BACKUP_DIR="$BACKUP_DIR/lokale-documentatie_$STAMP"
DOC_COUNT=0
DOC_MISLUKT=0  # Codex-review R-BACKUP (19-11-2026, P2): een mislukte kopie is een deelfout, niet stil overslaan.
DOC_MISLUKT_NAMEN=""
if ! mkdir -p "$DOCS_BACKUP_DIR"; then
  echo "   ✗ map $DOCS_BACKUP_DIR niet aan te maken" >&2
  DEELFOUTEN="${DEELFOUTEN}documentatiemap niet aan te maken; "
fi
for f in "$DOCS_BRON_DIR"/*.md; do
  [ -f "$f" ] || continue
  if cp "$f" "$DOCS_BACKUP_DIR/"; then DOC_COUNT=$((DOC_COUNT+1)); else DOC_MISLUKT=$((DOC_MISLUKT+1)); DOC_MISLUKT_NAMEN="${DOC_MISLUKT_NAMEN}$(basename "$f") "; fi
done
if [ "$DOC_MISLUKT" -gt 0 ]; then
  echo "   ✗ $DOC_MISLUKT documentatiebestand(en) niet gekopieerd: $DOC_MISLUKT_NAMEN" >&2
  DEELFOUTEN="${DEELFOUTEN}documentatie: $DOC_MISLUKT bestand(en) niet gekopieerd ($DOC_MISLUKT_NAMEN); "
fi
if [ "$DOC_COUNT" -lt 5 ]; then
  echo "   ✗ slechts $DOC_COUNT .md-bestanden in $DOCS_BRON_DIR — documentatieback-up onvolledig" >&2
  DOCS_STATUS="documentatie ONVOLLEDIG ($DOC_COUNT)"
  DEELFOUTEN="${DEELFOUTEN}documentatie onvolledig: $DOC_COUNT .md-bestanden in $DOCS_BRON_DIR; "
else
  DOCS_STATUS="documentatie $DOC_COUNT bestanden"
fi
echo "   ✓ $DOC_COUNT lokale .md-bestanden gekopieerd naar $DOCS_BACKUP_DIR (bron $DOCS_BRON_DIR)"
# Oudere kopieën van deze documentatie-back-up opruimen (>60 dagen, zelfde bewaartermijn als de
# database-dumps hieronder) — voorkomt dat elke dagelijkse run een aparte, nooit-opgeruimde map achterlaat.

echo "▶ 4/5  Releaseherkomst productie controleren ..."
# 18-11-2026: vervangt de controle op de backend-hoofdmap (die staat op een oude branch en zei niets over productie).
# Dagelijks via deze bestaande planner: is wat in productie draait herleidbaar tot een commit op GitHub-main?
if HERKOMST=$(node "$REPO_DIR/scripts/releaseherkomst.mjs" 2>&1); then
  echo "$HERKOMST" | sed 's/^/   /'
  HERKOMST_STATUS="releaseherkomst ok"
else
  echo "$HERKOMST" | sed 's/^/   /' >&2
  HERKOMST_STATUS="releaseherkomst AFWIJKING (zie log)"
  /usr/bin/osascript -e 'display notification "Productie is niet herleidbaar tot GitHub. Zie ~/Library/Logs/kantoorinzicht-backup.log" with title "KVM releaseherkomst"' >/dev/null 2>&1 || true
fi

echo "▶ 5/5  Bewaarbeleid back-ups (dagelijks 30 dagen, wekelijks 12 weken, maandelijks 12 maanden) ..."
# GO Marcel 03-12-2026. Voorlopig ALLEEN melden, niets verwijderen ("verwijder voorlopig geen bestaande back-ups");
# de oude opruiming na 60 dagen staat daarom uit. Verwijderen pas met KVM_BACKUP_OPRUIMEN=aan, na akkoord.
BEWAAR_ARG=""; [ "${KVM_BACKUP_OPRUIMEN:-}" = "aan" ] && BEWAAR_ARG="--uitvoeren"
/usr/bin/python3 -I "$(cd "$(dirname "$0")" && pwd)/backup-bewaarbeleid.py" "$BACKUP_DIR" $BEWAAR_ARG | sed 's/^/   /' || echo "   ⚠ bewaarbeleid kon niet worden bepaald (geen blokkade van de back-up)" >&2
AANTAL=$(ls -1 "$BACKUP_DIR"/kantoorinzicht_*.sql 2>/dev/null | wc -l | tr -d ' ')
echo "   ✓ $AANTAL database-back-up(s) in $BACKUP_DIR"

SAMENVATTING="$(basename "$OUT"), $TABELLEN tabellen, $DOC_OK nieuwe document(en); $HERSTELPROEF; $DOCS_STATUS; $HERKOMST_STATUS"
if [ -n "$DEELFOUTEN" ]; then
  # Database-export en herstelproef zijn wél geslaagd en blijven bewaard; de back-up als geheel is niet volledig.
  FOUTTEKST="$DEELFOUTEN"
  echo "✗ Back-up ONVOLLEDIG: ${FOUTTEKST%; }" >&2
  meld_backup_status "false" "ONVOLLEDIG — ${FOUTTEKST%; }. Wel gelukt: $SAMENVATTING."
  exit 1
fi
meld_backup_status "true" "OK — $SAMENVATTING."

echo ""
echo "Klaar. Bewaar $BACKUP_DIR op een plek los van Cloudflare (iCloud Drive / externe schijf)."
echo "Terugzetten (in geval van nood): zie scripts/README-backup.md"
