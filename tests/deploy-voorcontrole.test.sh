#!/bin/bash
# Releasevoorcontrole (Marcel 02-12-2026): release_voorcontrole uit scripts/deploy.sh stopt vóór elke deploy- of teststap bij
# een verkeerde werkboom, een niet-gepubliceerde of verouderde commit, ontbrekende testbestanden of een onjuiste GO-parameter.
# Echte functie, tijdelijke repo's (bare 'origin' lokaal), geen netwerk, geen Cloudflare.
set -u
# Nooit de omringende repository raken (zie releaseherkomst-schone-werkboom.test.sh, incident 19-11-2026).
for v in $(git rev-parse --local-env-vars); do unset "$v"; done
unset GIT_CONFIG_PARAMETERS GIT_CONFIG_COUNT KVM_RELEASE_GO
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FUNC="$(awk '/^release_voorcontrole\(\) \{/{f=1} f{print} f&&/^\}/{exit}' "$ROOT/scripts/deploy.sh")"
[ -n "$FUNC" ] || { echo "✗ release_voorcontrole niet gevonden"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
G() { git -c user.email=t@t.invalid -c user.name=t "$@"; }
# Frontend: bare origin + releasewerkboom
git init -q --bare -b main "$T/fe-bron"; git clone -q "$T/fe-bron" "$T/fe" 2>/dev/null; cd "$T/fe"
[ "$(git remote get-url origin)" = "$T/fe-bron" ] || { echo "✗ veiligheidsstop: origin frontend is niet de tijdelijke repo"; exit 1; }
mkdir -p tests scripts; printf 'tests/.env.staging.local\n' > .gitignore; echo t > tests/e2e-3rollen-regressie.spec.js; echo s > scripts/deploy.sh
echo 'WORKER_URL=x' > tests/.env.staging.local
G add . && G commit -q -m fe1 && git push -q origin HEAD:main 2>/dev/null; git fetch -q origin
# Backend: bare origin + werkboom met backend/
git init -q --bare -b main "$T/be-bron"; git clone -q "$T/be-bron" "$T/be" 2>/dev/null; cd "$T/be"
[ "$(git remote get-url origin)" = "$T/be-bron" ] || { echo "✗ veiligheidsstop: origin backend is niet de tijdelijke repo"; exit 1; }
mkdir -p backend; echo w > backend/cloudflare-worker.js; echo c > backend/wrangler.toml
G add . && G commit -q -m be1 && git push -q origin HEAD:main 2>/dev/null; git fetch -q origin
FE12=$(git -C "$T/fe" rev-parse HEAD | cut -c1-12); BE12=$(git -C "$T/be" rev-parse HEAD | cut -c1-12)
# Een tweede, achterlopende frontend-checkout (zoals de oude hoofdcheckout op 02-12)
git clone -q "$T/fe-bron" "$T/fe-oud" 2>/dev/null
fouten=0; n=0
probeer() { # $1 = omschrijving, $2 = verwachte exitcode, $3 = modus, $4 = SCRIPT_REPO, $5 = FE_DIR, $6 = BE_DIR, $7 = GO
  n=$((n+1))
  ( SCRIPT_REPO="$4"; FE_DIR="$5"; BE_DIR="$6"; [ -n "$7" ] && export KVM_RELEASE_GO="$7"; eval "$FUNC"; release_voorcontrole "$3" ) </dev/null >"$T/uit" 2>&1; local rc=$?
  if [ "$rc" = "$2" ]; then echo "✓ $1"; else echo "✗ $1 (exit $rc, verwacht $2)"; sed 's/^/    /' "$T/uit"; fouten=$((fouten+1)); fi
}
probeer "frontend: juiste werkboom, GO klopt → door" 0 frontend "$T/fe" "$T/fe" "" "$FE12"
probeer "frontendmap ≠ werkboom van het script (incident 02-12) → stop" 1 backend "$T/fe" "$T/fe-oud" "$T/be/backend" "$BE12"
probeer "backend: alles klopt → door" 0 backend "$T/fe" "$T/fe" "$T/be/backend" "$BE12"
probeer "standaardpad: GO als kommalijst met beide commits → door" 0 alles "$T/fe" "$T/fe" "$T/be/backend" "$BE12,$FE12"
probeer "standaardpad: GO mist de frontendcommit → stop" 1 alles "$T/fe" "$T/fe" "$T/be/backend" "$BE12"
probeer "productie zonder GO en zonder terminal → stop" 1 frontend "$T/fe" "$T/fe" "" ""
probeer "backendmap zonder cloudflare-worker.js → stop" 1 backend "$T/fe" "$T/fe" "$T/be" "$BE12"
probeer "staging zonder GO → door (geen productie)" 0 staging "$T/fe" "$T/fe" "$T/be/backend" ""
# Frontend loopt achter op origin/main: tests zouden niet van de te publiceren versie zijn.
cd "$T/fe-oud"; echo nieuw > nieuw.txt; G add . && G commit -q -m fe2 && git push -q origin HEAD:main 2>/dev/null
probeer "frontend achter op origin/main → stop" 1 frontend "$T/fe" "$T/fe" "" "$FE12"
git -C "$T/fe" pull -q origin main 2>/dev/null; FE12=$(git -C "$T/fe" rev-parse HEAD | cut -c1-12)
probeer "na bijwerken weer door" 0 frontend "$T/fe" "$T/fe" "" "$FE12"
echo los > "$T/fe/los.html"
probeer "niet-vastgelegd bestand in frontend → stop" 1 frontend "$T/fe" "$T/fe" "" "$FE12"
rm "$T/fe/los.html"; rm "$T/fe/tests/.env.staging.local"
probeer "backend zonder tests/.env.staging.local → stop" 1 backend "$T/fe" "$T/fe" "$T/be/backend" "$BE12"
echo 'WORKER_URL=x' > "$T/fe/tests/.env.staging.local"
cd "$T/be"; echo v2 > backend/cloudflare-worker.js; G commit -q -am be2
probeer "backendcommit nog niet op GitHub → stop" 1 staging "$T/fe" "$T/fe" "$T/be/backend" ""
git push -q origin HEAD:refs/heads/zijtak 2>/dev/null; git fetch -q origin
probeer "backendcommit alleen op een zijtak: staging door" 0 staging "$T/fe" "$T/fe" "$T/be/backend" ""
probeer "backendcommit alleen op een zijtak: productie stop" 1 backend "$T/fe" "$T/fe" "$T/be/backend" "$(git -C "$T/be" rev-parse HEAD | cut -c1-12)"
# Review 02-12: backend achter op origin/main mag nooit naar productie (stille terugrol); staging stelt geen frontendeisen.
cd "$T/be"; git checkout -q main 2>/dev/null || git checkout -q -b main origin/main; git reset -q --hard origin/main
BEOUD=$(git rev-parse HEAD | cut -c1-12); git clone -q "$T/be-bron" "$T/be2" 2>/dev/null
cd "$T/be2"; echo v3 > backend/cloudflare-worker.js; G commit -q -am be3; git push -q origin HEAD:main 2>/dev/null
git -C "$T/be" fetch -q origin
probeer "backend achter op origin/main: productie stop" 1 backend "$T/fe" "$T/fe" "$T/be/backend" "$BEOUD"
echo vuil > "$T/fe/vuil.txt"
probeer "staging met niet-vastgelegd frontendbestand: door" 0 staging "$T/fe" "$T/fe" "$T/be/backend" ""
rm "$T/fe/vuil.txt"
[ "$fouten" = 0 ] && echo "$n/$n geslaagd" || { echo "✗ $fouten/$n gefaald"; exit 1; }
