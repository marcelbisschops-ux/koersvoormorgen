#!/bin/bash
# ══════════════════════════════════════════════════════════════════
# Koers voor Morgen — standaard deploy
#
# Twee onderdelen, in deze volgorde:
#   1. BACKEND (Cloudflare Worker)   — staging → verplichte regressietest → productie
#   2. FRONTEND (Cloudflare Pages)   — wrangler pages deploy: preview → productie
#
# Gebruik:
#   scripts/deploy.sh            # BACKEND (staging → regressie → productie) + FRONTEND (preview → productie)
#   scripts/deploy.sh staging    # alleen backend-staging (geen productie)
#   scripts/deploy.sh backend    # alleen backend: staging → regressie → productie
#   scripts/deploy.sh frontend   # alleen frontend: preview → productie
#
# Releaseparameters (gecontroleerd door release_voorcontrole vóór elke deploy- of teststap):
#   start het script uit de releasewerkboom van de frontend (tests en build komen daaruit; KVM_FE_DIR alleen gelijk daaraan);
#   KVM_BE_DIR=<backendwerkboom>/backend;  KVM_RELEASE_GO=<backend12>,<frontend12> (één commit bij backend of frontend).
#
# Beleid productie-doorgang (Marcel, 23 sep 2026 — vervangt de eerdere "altijd expliciet
# akkoord per keer"-afspraak van 12 sep 2026 voor het standaardpad van dit script):
#   🟢 staging-deploy + verplichte regressietest volledig groen → het script gaat
#      automatisch door naar productie, zonder aparte bevestigingsvraag.
#   🟠 / 🔴 (regressietest faalt, of staging-/preview-deploy faalt) → productie wordt
#      NIET gestart; het script stopt vóór productie met een duidelijke melding.
#   Dit geldt voor het standaardpad van dit script. Het ontslaat niemand van de aparte,
#   inhoudelijke staging-beoordeling die voor risicovolle wijzigingen nodig kan zijn
#   (zie CLAUDE.md) — dat is een menselijke afweging vóórdat dit script gestart wordt,
#   geen stap die dit script zelf afdwingt.
#
# scripts/deploy-worker.sh is GEEN regulier releasepad meer (verouderd, niet bijgewerkt
# voor dit beleid) — gebruik dit script.
#
# De backend-deploy draait AUTOMATISCH eerst backend/predeploy.sh (syntaxcheck +
# tests/audit-backend.mjs + melding aan het veiligheidsdashboard) via [build] in
# wrangler.toml. Bij een auditbevinding breekt de deploy af.
# Noodgeval (audit bewust overslaan, alleen met reden):
#   KVM_SKIP_PREDEPLOY=1 npx wrangler deploy cloudflare-worker.js
#
# 18 sep 2026 (Checkpoint 2): ná de staging-deploy draait hier ook de vaste 3-rollen-
# regressietest (tests/e2e-3rollen-regressie.spec.js) als release-kwaliteitshek — 16/16
# deterministisch is altijd verplicht; de 2 AI-tests alleen op expliciet verzoek (zie
# draai_regressietest() hieronder). De uitkomst wordt expliciet als 🟢/🔴 vastgelegd in
# $REGRESSIE_STATUS en vóór elke productiestap gecontroleerd.
# ══════════════════════════════════════════════════════════════════
set -euo pipefail
# N-213: nooit een ingetrokken token uit een oude omgeving gebruiken.
. "$(cd "$(dirname "$0")" && pwd)/cf-auth.sh"; cf_auth_opschonen

# 12-11-2026 (releasegate N-203): releases worden vanuit een releasewerkboom gebouwd, niet vanuit de hoofdcheckout.
# Zonder deze overschrijving werd het script in de praktijk omzeild met losse commando's (precies waar de gate brak).
# 02-12-2026 (procedurefout): de standaardwaarde wees naar de hoofdcheckout, die achterliep; de regressietest draaide daardoor
# met verouderde tests en faalde pas na de staging-deploy. Standaard is nu de repository waar dit script zelf in staat, en
# release_voorcontrole() hieronder stopt vóór elke deploy- of teststap bij een afwijkende map, commit of parameter.
SCRIPT_REPO="$(git -C "$(cd "$(dirname "$0")" && pwd)" rev-parse --show-toplevel)"
FE_DIR="${KVM_FE_DIR:-$SCRIPT_REPO}"
BE_DIR="${KVM_BE_DIR:-$HOME/Documents/GitHub/koersvoormorgen-backend/backend}"
WORKER_URL="https://kantoorinzicht.marcel-bisschops.workers.dev"
# Vaste productie-URL: draai_regressietest exporteert WORKER_URL=staging, dus na de regressie wijst WORKER_URL naar staging.
PROD_WORKER_URL="https://kantoorinzicht.marcel-bisschops.workers.dev"
PAGES_PROJECT="kantoorinzicht-frontend"
WAT="${1:-alles}"
REGRESSIE_STATUS="onbekend"
VC_FE_HEAD=""

# ── Releaseherkomst (Marcel 18-11-2026) ─────────────────────────────────────────────────────────────────────
# GitHub is leidend. Elke deploy komt uit een schone werkboom met een commit die op GitHub staat; productie alleen
# uit de geschiedenis van main. Elke Worker-versie krijgt de commit als tag. Na productie controleert
# scripts/releaseherkomst.mjs of wat werkelijk draait herleidbaar is; bij een afwijking: waarschuwen en stoppen,
# nooit automatisch overschrijven. Productie vraagt altijd Marcels expliciete GO per release (besluit 18-11-2026).
herkomst_controle() { # $1 = repo-map, $2 = 'main' (productie) of 'branch' (staging/preview); zet HERKOMST_COMMIT
  local map="$1" eis="$2" root
  root=$(git -C "$map" rev-parse --show-toplevel)
  # Codex-review 18-11 (P2): ook niet-vastgelegde (niet-genegeerde) bestanden weigeren. De frontendbuild neemt die mee
  # (git ls-files --others --exclude-standard); zonder deze eis kon een los bestand worden gepubliceerd dat niet in de
  # gecontroleerde commit staat. Met deze eis is de build-uitvoer exact de vastgelegde inhoud van HERKOMST_COMMIT.
  local vuil
  vuil=$(git -C "$root" status --porcelain --untracked-files=all)
  if [ -n "$vuil" ]; then
    echo "🔴 Releaseherkomst: werkboom $root bevat wijzigingen of niet-vastgelegde bestanden — niet uitrollen:"; echo "$vuil" | head -20; exit 1
  fi
  git -C "$root" fetch -q origin
  HERKOMST_COMMIT=$(git -C "$root" rev-parse HEAD)
  if [ "$eis" = "main" ]; then
    git -C "$root" merge-base --is-ancestor "$HERKOMST_COMMIT" origin/main \
      || { echo "🔴 Releaseherkomst: commit ${HERKOMST_COMMIT:0:12} staat niet in de geschiedenis van origin/main — productie alleen vanaf main."; exit 1; }
  else
    [ -n "$(git -C "$root" branch -r --contains "$HERKOMST_COMMIT" 2>/dev/null)" ] \
      || { echo "🔴 Releaseherkomst: commit ${HERKOMST_COMMIT:0:12} staat nog niet op GitHub — eerst pushen."; exit 1; }
  fi
  echo "🟢 Releaseherkomst: ${HERKOMST_COMMIT:0:12} ($(git -C "$root" log -1 --format=%s "$HERKOMST_COMMIT" | cut -c1-70))"
}
vraag_release_go() { # $1 = onderdeel; vereist expliciete GO voor exact deze commit
  local kort="${HERKOMST_COMMIT:0:12}" antw
  # KVM_RELEASE_GO mag één commit bevatten of een kommalijst (backend,frontend) bij het standaardpad.
  case ",${KVM_RELEASE_GO:-}," in *",$kort,"*) echo "🟢 GO Marcel voor $1 ${kort} (KVM_RELEASE_GO)."; return 0 ;; esac
  if [ -t 0 ]; then
    read -rp "Productierelease $1 commit $kort. Alleen met GO van Marcel: typ 'GO $kort' om door te gaan: " antw
    [ "$antw" = "GO $kort" ] && return 0
  fi
  echo "🔴 Geen expliciete GO voor $1 ${kort} — productie wordt NIET gestart."; exit 1
}
controleer_productieherkomst() {
  if node "$FE_DIR/scripts/releaseherkomst.mjs" "$@"; then return 0; fi
  echo "🔴 AFWIJKING: de draaiende productie is niet herleidbaar tot GitHub (zie hierboven). Niets overschreven; onderzoek voordat je verdergaat."
  exit 1
}

# N-220 (04-12-2026): na een deploy met een hogere SCHEMA_VERSION voert de eerste niet-/health-aanvraag de volledige
# initDB-migratie uit (~100 s). Zelf opwarmen, zodat noch de regressietest noch de eerste gebruiker daarop wacht.
# /health slaat initDB bewust over; /mna/versie is openbaar en zonder gegevens. Tweede aanvraag moet snel en 200 zijn.
warm_op() { # $1 = worker-basis-URL; geeft 1 terug als de worker na opwarmen niet snel antwoordt
  local eerste tweede
  eerste=$(curl -s -o /dev/null -m 300 -w '%{http_code} %{time_total}s' "$1/mna/versie") || eerste="mislukt"
  tweede=$(curl -s -o /dev/null -m 30 -w '%{http_code} %{time_total}' "$1/mna/versie") || tweede="000 99"
  echo "Opwarmen $1: eerste aanvraag $eerste, tweede ${tweede% *} ${tweede#* }s"
  [ "${tweede% *}" = "200" ] && awk -v t="${tweede#* }" 'BEGIN{exit !(t+0 < 10)}'
}
# 16-12-2026 (stagingproef KVM-040): warm_op raakte direct na een deploy nog de oude versie, waarna korte aanvragen de lange
# migratie steeds afbraken en het schema op de oude versie bleef staan. Daarom telt alleen het schemastempel in de database
# (kv_store.schema_version, alleen lezen) als bewijs dat de migratie klaar is; tot die tijd rustig opnieuw opwarmen.
schema_gereed() { # $1 = worker-basis-URL, $2 = databasenaam, $3.. = extra wrangler-argumenten; werkmap = backend
  local url="$1" db="$2" eis stand poging; shift 2
  eis=$(sed -n 's/^const SCHEMA_VERSION = \([0-9][0-9]*\);.*/\1/p' cloudflare-worker.js)
  [ -n "$eis" ] || { echo "🔴 SCHEMA_VERSION niet gevonden in cloudflare-worker.js."; return 1; }
  for poging in 1 2 3 4 5 6; do
    stand=$(npx wrangler d1 execute "$db" "$@" --remote --json --command "SELECT waarde FROM kv_store WHERE sleutel='schema_version'" 2>/dev/null | sed -n 's/.*"waarde": *"\([0-9][0-9]*\)".*/\1/p' | head -1)
    if [ -n "$stand" ] && [ "$stand" -ge "$eis" ]; then echo "🟢 Databaseschema op versie $stand (vereist $eis)."; return 0; fi
    echo "Databaseschema op ${stand:-onbekend}, vereist $eis; opwarmen (poging $poging, kan enkele minuten duren)."
    sleep 20
    curl -s -o /dev/null -m 400 "$url/mna/versie" || true
  done
  echo "🔴 Databaseschema niet aantoonbaar op versie $eis."; return 1
}

deploy_backend_staging() {
  echo ""
  echo "════════ BACKEND · STAGING ════════"
  herkomst_controle "$BE_DIR" branch
  cd "$BE_DIR"
  npx wrangler deploy cloudflare-worker.js --env=staging --tag "${HERKOMST_COMMIT:0:12}" --message "commit $HERKOMST_COMMIT"
  echo ""
  echo "Staging live: https://kantoorinzicht-staging.marcel-bisschops.workers.dev/health"
  warm_op "https://kantoorinzicht-staging.marcel-bisschops.workers.dev" \
    || echo "🟠 Staging reageert na opwarmen nog niet snel (N-220); de regressietest kan daardoor op een time-out falen."
  schema_gereed "https://kantoorinzicht-staging.marcel-bisschops.workers.dev" kantoorinzicht-staging --env=staging || exit 1
  # 21-12-2026: stagingmarker (backendcommit + actieve stagingversie); een nieuwe Workerversie van dezelfde commit maakt een
  # eerder suitecertificaat zo niet ongeldig, een andere backendcommit wel.
  ( cd "$FE_DIR" && sv=$(KVM_BE_DIR="$BE_DIR" node scripts/suite-certificaat.mjs staging-versie) && KVM_BE_DIR="$BE_DIR" node scripts/suite-certificaat.mjs staging-marker "$sv" ) || true
  echo "Test daar de gewijzigde route(s) vóór je verdergaat."
}

# Release-kwaliteitshek (Checkpoint 2, 18 sep 2026): draait de vaste 3-rollen-regressietest tegen
# staging. 16/16 deterministisch is ALTIJD verplicht — geen manier om dit over te slaan. De 2 echte
# AI-tests (document-extractie + risicoraamwerk) draaien alleen als hier expliciet "ja" op wordt
# geantwoord; standaard "nee" laat de dagelijkse CI-cron die dekking leveren. Bewust geen
# automatische detectie van "raakt deze wijziging AI-bestanden" — Marcel, 18 sep 2026: te fragiel,
# een directe vraag aan de mens die de wijziging het beste kent is simpeler en feilloos actueel.
draai_regressietest() {
  echo ""
  echo "════════ REGRESSIETEST · STAGING (release-kwaliteitshek) ════════"
  cd "$FE_DIR"
  if [ -n "${VC_FE_HEAD:-}" ] && { [ "$(git rev-parse HEAD)" != "$VC_FE_HEAD" ] || [ -n "$(git status --porcelain --untracked-files=all)" ]; }; then
    echo "🔴 Frontendwerkboom is sinds de voorcontrole gewijzigd (commit of niet-vastgelegde bestanden; voorcontrole ${VC_FE_HEAD:0:12}, nu $(git rev-parse --short=12 HEAD)); regressietest niet gestart."; REGRESSIE_STATUS="rood"; return 0
  fi
  set -a && source tests/.env.staging.local && set +a
  export WORKER_URL="https://kantoorinzicht-staging.marcel-bisschops.workers.dev"

  echo ""
  read -rp "Deze deploy bevat wijzigingen die AI-functionaliteit kunnen beïnvloeden. Wil je de 2 AI-regressietests uitvoeren? (ja/nee): " DOE_AI_NU
  if [ "$DOE_AI_NU" = "ja" ]; then
    echo "→ 18/18 (incl. 2 echte AI-tests — kost enkele centen, duurt ~2 min)"
    if KVM_DOE_AI=1 npx playwright test tests/e2e-3rollen-regressie.spec.js; then
      echo "🟢 18/18 groen."
      REGRESSIE_STATUS="groen"
    else
      echo "🔴 Regressietest gefaald (niet alle 18 groen)."
      REGRESSIE_STATUS="rood"
    fi
  else
    echo "→ 16/16 deterministische tests (verplichte release gate)"
    if npx playwright test tests/e2e-3rollen-regressie.spec.js; then
      echo "🟢 16/16 groen."
      REGRESSIE_STATUS="groen"
    else
      # Besluit Marcel 21-12-2026: alleen het gefaalde onderdeel opnieuw testen. De 3-rollenregressie is één samenhangend,
      # toestandsafhankelijk bestand (B3 leest wat V-tests opslaan), dus dat bestand wordt één keer volledig herhaald.
      echo "⚠ Regressietest niet groen; het (samenhangende) regressiebestand wordt één keer opnieuw uitgevoerd."
      if npx playwright test tests/e2e-3rollen-regressie.spec.js; then
        echo "🟢 16/16 groen bij herhaling (eerste run niet groen; zie hierboven)."
        REGRESSIE_STATUS="groen"
      else
        echo "🔴 Regressietest gefaald (niet alle 16 groen), ook bij herhaling."
        REGRESSIE_STATUS="rood"
      fi
    fi
  fi
  [ "$REGRESSIE_STATUS" = "groen" ] && suite_certificaat_poort
}

# N-63 (GO Marcel 11-12-2026): elke productierelease vereist een volledig groene suite op de exacte releasekandidaat.
# Geldig is alleen een certificaat voor exact deze productbestanden (applicatieboom van HEAD, schone werkboom) én de
# staging-Workerversie die hierboven net is gedeployed. Ontbreekt dat, dan draait hier eerst de volledige suite.
suite_certificaat_poort() {
  echo ""
  echo "════════ VOLLEDIGE SUITE · EXACTE RELEASEKANDIDAAT (N-63) ════════"
  cd "$FE_DIR"
  local sv; sv=$(KVM_BE_DIR="$BE_DIR" node scripts/suite-certificaat.mjs staging-versie)
  if node scripts/suite-certificaat.mjs geldig "$sv"; then
    echo "🟢 Volledige suite al groen op exact deze kandidaat en stagingversie."
    return 0
  fi
  echo "→ Geen geldig certificaat: volledige suite draait nu (~20 min)."
  . "$FE_DIR/scripts/fe-suite-slot.sh"
  fe_suite_slot_pak || { REGRESSIE_STATUS="rood"; return 0; }
  local rap; rap=$(mktemp -t kvm-suite.XXXXXX)
  if PLAYWRIGHT_JSON_OUTPUT_NAME="$rap" npx playwright test --reporter=list,json; then
    node scripts/suite-certificaat.mjs schrijf "$sv" "$(node -e "try{const s=require('$rap').stats;console.log(s.expected)}catch(e){}")"
    echo "🟢 Volledige suite groen op de releasekandidaat."
  else
    local gf; gf=$(node scripts/suite-certificaat.mjs gefaald "$rap" || true)
    if [ -n "$gf" ]; then
      echo "⚠ Suite niet groen; alleen de gefaalde specs worden opnieuw getest (besluit Marcel 21-12-2026): $gf"
      if npx playwright test $gf; then
        node scripts/suite-certificaat.mjs schrijf "$sv" "$(node -e "try{const s=require('$rap').stats;console.log(s.expected)}catch(e){}")"
        echo "🟢 Gefaalde specs groen bij herhaling; volledige suite telt als groen."
      else
        echo "🔴 Gefaalde specs ook bij herhaling rood; productie gaat niet door."
        REGRESSIE_STATUS="rood"
      fi
    else
      echo "🔴 Volledige suite niet groen op de releasekandidaat; productie gaat niet door."
      REGRESSIE_STATUS="rood"
    fi
  fi
  rm -f "$rap"
  fe_suite_slot_geef; trap - EXIT
}

# Beleid: tot 18-11-2026 ging het standaardpad bij 🟢 automatisch door naar productie (23 sep 2026); sinds
# 18-11-2026 vraagt productie altijd Marcels expliciete GO per release (vraag_release_go). Bij alles anders dan 🟢 (🔴 hier;
# een eventuele 🟠 — automatisch deel groen maar een menselijke controle nog open — is voor
# dit script gelijk aan stoppen, want dit script kan die controle zelf niet vaststellen)
# stopt het script vóór productie.
deploy_backend_prod() {
  echo ""
  if [ "$REGRESSIE_STATUS" != "groen" ]; then
    echo "🔴 Geen groen regressiebewijs (status: $REGRESSIE_STATUS) — productie wordt NIET gestart."
    echo "Los eerst de fout op en start het script opnieuw."
    exit 1
  fi
  echo "🟢 Staging + regressietest volledig groen."
  herkomst_controle "$BE_DIR" main
  # Review 02-12: origin/main kan tijdens staging/regressie zijn verschoven; productie alleen als dit nog de actuele main is.
  [ "$HERKOMST_COMMIT" = "$(git -C "$BE_DIR" rev-parse origin/main)" ] \
    || { echo "🔴 Backend-main is sinds de voorcontrole verschoven (nu $(git -C "$BE_DIR" rev-parse --short=12 origin/main)); productie NIET gestart (anders terugrol). Opnieuw starten vanaf de actuele main."; exit 1; }
  vraag_release_go backend
  echo ""
  echo "════════ BACKEND · PRODUCTIE ════════"
  cd "$BE_DIR"
  npx wrangler deploy cloudflare-worker.js --tag "${HERKOMST_COMMIT:0:12}" --message "commit $HERKOMST_COMMIT (main)"
  echo ""
  echo -n "Health check: "
  curl -s "$PROD_WORKER_URL/health" || echo "(health-check mislukt — controleer handmatig)"
  echo ""
  warm_op "$PROD_WORKER_URL" || echo "🟠 Productie reageert na opwarmen nog niet snel (N-220); controleer handmatig vóór gebruikers."
  schema_gereed "$PROD_WORKER_URL" kantoorinzicht-eu || { echo "🔴 STOP: databaseschema van productie niet bijgewerkt. Onderzoek of zet de vorige Version ID terug."; exit 1; }
  controleer_productieherkomst --expect-worker-commit "$HERKOMST_COMMIT"
  if [ "${KVM_SKIP_PREDEPLOY:-}" != "1" ]; then
    bash ./predeploy.sh --rapporteer-productie
  fi
  echo "Rollback indien nodig: vorige Version ID opnieuw deployen (staat in de output hierboven)."
}

# Frontend-publicatie sinds 12 sep 2026: Cloudflare Pages (project "$PAGES_PROJECT"),
# niet meer GitHub Pages (die staat er nog, ongebruikt, als bewuste noodval — zie CLAUDE.md
# "Infrastructuur"). Elke `wrangler pages deploy` krijgt een eigen preview-URL; alleen een
# deploy op de productie-branch (main) raakt ook koersvoormorgen.nl. Preview eerst, dan pas
# productie — zelfde 🟢/🔴-beleid als de backend hierboven.
#
# N-83 (27 sep 2026, structurele fix): deployt sindsdien NIET meer de hele repo-map (`.`), maar een
# allowlist-gebaseerde build-output (`scripts/build-frontend-release.mjs` → `.pages-dist/`) — zie dat
# script voor de toelichting. `functions/_middleware.js` blijft als tweede verdedigingslaag bestaan.
# Vóór én ná elke deploy draait de verplichte negatieve releasetest
# (`tests/verify-n83-geen-publieke-lek.mjs`) — faalt die, dan stopt het script vóór productie.
deploy_frontend() {
  echo ""
  echo "════════ FRONTEND · BUILD (allowlist-gebaseerd, N-83) ════════"
  cd "$FE_DIR"
  # Codex-review R-HERKOMST (19-11-2026, P2): herkomst en GO vóór de build en de preview, niet erna. Daarna wordt de
  # build-uitvoer bestand voor bestand aan exact die commit gebonden (scripts/build-herkomst-check.mjs), vóór de
  # preview én opnieuw vlak vóór productie (samen met de controle dat HEAD nog dezelfde commit is).
  herkomst_controle "$FE_DIR" main
  FE_RELEASE_COMMIT="$HERKOMST_COMMIT"
  vraag_release_go frontend
  node scripts/build-frontend-release.mjs
  node scripts/build-herkomst-check.mjs "$FE_RELEASE_COMMIT" || { echo "🔴 Build niet gebonden aan ${FE_RELEASE_COMMIT:0:12} — geen preview, productie wordt NIET aangeraakt."; exit 1; }

  echo ""
  echo "════════ FRONTEND · CLOUDFLARE PAGES (preview) ════════"
  PREVIEW_LOG=$(mktemp)
  if npx wrangler pages deploy .pages-dist --project-name="$PAGES_PROJECT" --branch=preview | tee "$PREVIEW_LOG"; then
    echo ""
    echo "🟢 Preview-deploy gelukt (preview-URL hierboven)."
  else
    echo ""
    echo "🔴 Preview-deploy gefaald — productie (koersvoormorgen.nl) wordt NIET aangeraakt."
    rm -f "$PREVIEW_LOG"
    exit 1
  fi
  # N-83-nasleep (27 sep 2026): de branch-ALIAS-URL (preview.kantoorinzicht-frontend.pages.dev) bleek
  # in de praktijk verouderde/gecachte responses te kunnen teruggeven kort na een deploy — de
  # negatieve test daartegen gaf dan valse meldingen. Test daarom tegen de exacte, unieke
  # deployment-hash-URL die wrangler zelf net printte (nooit gecached van een eerdere deploy).
  PREVIEW_URL=$(grep -oE 'https://[a-z0-9]+\.kantoorinzicht-frontend\.pages\.dev' "$PREVIEW_LOG" | head -1)
  rm -f "$PREVIEW_LOG"
  if [ -z "$PREVIEW_URL" ]; then
    echo "🔴 Kon de preview-deployment-URL niet uit de wrangler-output halen — productie wordt NIET aangeraakt."
    exit 1
  fi

  echo ""
  echo "════════ FRONTEND · NEGATIEVE RELEASETEST (N-83, verplicht vóór productie) ════════"
  # Releasegate (12-11-2026): het previewresultaat wordt vastgelegd voor exact deze build. Rood = harde
  # blokkade voor deze build, ook als een latere controle groen zou zijn (scripts/frontend-release-gate.mjs).
  if ! node scripts/frontend-release-gate.mjs preview "$PREVIEW_URL"; then
    echo ""
    echo "🔴 N-83-releasegate faalt op de preview — productie (koersvoormorgen.nl) wordt NIET aangeraakt."
    exit 1
  fi
  echo "🟢 Negatieve releasetest groen."
  herkomst_controle "$FE_DIR" main
  if [ "$HERKOMST_COMMIT" != "$FE_RELEASE_COMMIT" ]; then
    echo "🔴 Releaseherkomst: commit veranderd tijdens de release (${FE_RELEASE_COMMIT:0:12} → ${HERKOMST_COMMIT:0:12}) — productie wordt NIET aangeraakt."; exit 1
  fi

  echo ""
  echo "════════ FRONTEND · CLOUDFLARE PAGES (productie) ════════"
  if ! node scripts/frontend-release-gate.mjs check; then
    echo "🔴 Releasegate: geen geldige groene preview voor deze build — productie wordt NIET aangeraakt."
    exit 1
  fi
  node scripts/build-herkomst-check.mjs "$FE_RELEASE_COMMIT" || { echo "🔴 Build wijkt vlak vóór productie af van ${FE_RELEASE_COMMIT:0:12} — productie wordt NIET aangeraakt."; exit 1; }
  npx wrangler pages deploy .pages-dist --project-name="$PAGES_PROJECT" --branch=main
  controleer_productieherkomst
  echo ""
  echo "════════ FRONTEND · NEGATIEVE RELEASETEST (N-83, controle op productie zelf) ════════"
  if ! node tests/verify-n83-geen-publieke-lek.mjs "https://koersvoormorgen.nl"; then
    echo ""
    echo "🔴 N-83-releasegate faalt op PRODUCTIE zelf — direct onderzoeken (mogelijk een CDN-cache-"
    echo "vertraging; her-run dit losse commando over enkele seconden voordat je iets anders aanneemt)."
    exit 1
  fi
  echo "🟢 Productie geverifieerd: geen interne bestanden publiek bereikbaar."
  echo ""
  echo "Live op https://koersvoormorgen.nl — vraag Marcel om een hard-refresh (Cmd+Shift+R)."
}

# ── Voorcontrole (Marcel 02-12-2026) ─────────────────────────────────────────────────────────────────────────
# Controleert vóór elke deploy- of teststap: juiste frontend- en backendwerkboom, schone werkbomen, commits op GitHub/main,
# tests uit dezelfde versie als de release, en de releaseparameters. Bij een afwijking direct stoppen.
release_voorcontrole() { # $1 = modus (staging|backend|frontend|alles)
  local modus="$1" fe_root be_root fe_head be_head nodig="" c
  vc_fout() { echo "🔴 Voorcontrole: $1"; echo "   Er is niets gedeployd en geen test gestart."; exit 1; }
  case "$modus" in staging|backend|frontend|alles) ;; *) return 0 ;; esac
  fe_root=$(git -C "$FE_DIR" rev-parse --show-toplevel 2>/dev/null) || vc_fout "frontendmap $FE_DIR is geen git-werkboom (KVM_FE_DIR)."
  [ "$(cd "$fe_root" && pwd -P)" = "$(cd "$SCRIPT_REPO" && pwd -P)" ] \
    || vc_fout "dit script draait uit $SCRIPT_REPO, maar de frontendmap (tests en build) is $fe_root. Start het script uit de releasewerkboom of zet KVM_FE_DIR gelijk."
  if [ "$modus" != "staging" ]; then # staging draait geen test en geen frontendstap
    [ -f "$fe_root/tests/e2e-3rollen-regressie.spec.js" ] || vc_fout "regressietest ontbreekt in $fe_root/tests."
    [ -z "$(git -C "$fe_root" status --porcelain --untracked-files=all)" ] || vc_fout "frontendwerkboom $fe_root bevat niet-vastgelegde wijzigingen."
    git -C "$fe_root" fetch -q origin 2>/dev/null || vc_fout "kon origin van de frontend niet ophalen (netwerk?)."
  fi
  fe_head=$(git -C "$fe_root" rev-parse HEAD)
  if [ "$modus" != "frontend" ]; then
    [ "$modus" = "staging" ] || [ -f "$fe_root/tests/.env.staging.local" ] || vc_fout "tests/.env.staging.local ontbreekt in $fe_root (nodig voor de regressietest op staging)."
    [ -f "$BE_DIR/cloudflare-worker.js" ] && [ -f "$BE_DIR/wrangler.toml" ] || vc_fout "backendmap $BE_DIR bevat geen cloudflare-worker.js/wrangler.toml (KVM_BE_DIR)."
    be_root=$(git -C "$BE_DIR" rev-parse --show-toplevel 2>/dev/null) || vc_fout "backendmap $BE_DIR is geen git-werkboom."
    [ -z "$(git -C "$be_root" status --porcelain --untracked-files=all)" ] || vc_fout "backendwerkboom $be_root bevat niet-vastgelegde wijzigingen."
    git -C "$be_root" fetch -q origin 2>/dev/null || vc_fout "kon origin van de backend niet ophalen (netwerk?)."
    be_head=$(git -C "$be_root" rev-parse HEAD)
    [ -n "$(git -C "$be_root" branch -r --contains "$be_head" 2>/dev/null)" ] || vc_fout "backendcommit ${be_head:0:12} staat nog niet op GitHub."
  fi
  if [ "$modus" != "staging" ]; then
    # Productie: de tests moeten van dezelfde versie zijn als wat live gaat, dus de frontend staat exact op origin/main.
    [ "$fe_head" = "$(git -C "$fe_root" rev-parse origin/main)" ] \
      || vc_fout "frontend staat op ${fe_head:0:12}, origin/main is $(git -C "$fe_root" rev-parse --short=12 origin/main). Tests en build moeten van de te publiceren versie zijn."
    [ "$modus" = "frontend" ] || nodig="${be_head:0:12}"
    [ "$modus" = "backend" ] || nodig="${nodig:+$nodig,}${fe_head:0:12}"
    if [ "$modus" != "frontend" ]; then
      [ "$be_head" = "$(git -C "$be_root" rev-parse origin/main)" ] \
        || vc_fout "backend staat op ${be_head:0:12}, origin/main is $(git -C "$be_root" rev-parse --short=12 origin/main). Productie alleen vanaf de actuele main (anders stille terugrol)."
    fi
    if [ -n "${KVM_RELEASE_GO:-}" ]; then
      for c in ${nodig//,/ }; do
        case ",$KVM_RELEASE_GO," in *",$c,"*) ;; *) vc_fout "KVM_RELEASE_GO bevat niet de te publiceren commit $c (nodig: $nodig)." ;; esac
      done
    elif [ ! -t 0 ]; then
      vc_fout "geen KVM_RELEASE_GO en geen interactieve terminal voor de GO-vraag (nodig: KVM_RELEASE_GO=$nodig)."
    fi
  fi
  VC_FE_HEAD="$fe_head"
  echo "🟢 Voorcontrole ($modus): frontend ${fe_head:0:12} in $fe_root${be_head:+; backend ${be_head:0:12} in $be_root}${nodig:+; GO voor $nodig}"
}
release_voorcontrole "$WAT"

case "$WAT" in
  staging)   deploy_backend_staging ;;
  ""|alles)  deploy_backend_staging; draai_regressietest; deploy_backend_prod; deploy_frontend ;;
  backend)   deploy_backend_staging; draai_regressietest; deploy_backend_prod ;;
  frontend)  deploy_frontend ;;
  *) echo "Gebruik: scripts/deploy.sh [backend|staging|frontend]"; exit 2 ;;
esac

echo ""
echo "Klaar."
