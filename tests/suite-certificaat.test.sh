#!/bin/bash
# N-63: scripttest (zonder netwerk) voor scripts/suite-certificaat.mjs — indeling A/B/C, gedeelde testinfrastructuur,
# certificaat (alleen exact dezelfde productbestanden + stagingversie, nooit bij een vuile productboom) en de
# netwerkregel (alleen als ÁLLE fouten ondubbelzinnige netwerkfouten zijn; time-out/assertie blijft blokkeren).
set -u
for v in $(git rev-parse --local-env-vars 2>/dev/null); do unset "$v"; done
BRON="$(cd "$(dirname "$0")/.." && pwd)/scripts/suite-certificaat.mjs"
T=$(mktemp -d -t kvm-suitecert.XXXXXX); trap 'rm -rf "$T"' EXIT
cd "$T" && git init -q && git config user.email t@t.invalid && git config user.name t && git config commit.gpgsign false
mkdir -p tests scripts && cp "$BRON" scripts/
echo 'a' > app.html; echo '# doc' > LEES.md
echo "import './gedeeld.mjs';" > tests/a.spec.js; echo 'x' > tests/gedeeld.mjs; echo 'y' > tests/los.mjs
git add -A && git commit -qm basis; B0=$(git rev-parse HEAD)
S="node scripts/suite-certificaat.mjs"; F=0; ok(){ if [ "$2" = "$3" ]; then echo "  ✓ $1"; else echo "  ✗ $1 (verwacht $3, kreeg $2)"; F=$((F+1)); fi; }
nieuw(){ echo "$RANDOM$1" >> "$1"; git add -A; git commit -qm "$1"; }
nieuw LEES.md;            ok 'alleen .md → C' "$($S klasse $B0 HEAD)" C
B1=$(git rev-parse HEAD); nieuw tests/a.spec.js; ok 'losse spec (+ doc) → B' "$($S klasse $B0 HEAD)" B
B2=$(git rev-parse HEAD); nieuw tests/los.mjs;   ok 'los testscript → B' "$($S klasse $B2 HEAD)" B
B3=$(git rev-parse HEAD); nieuw tests/gedeeld.mjs; ok 'gedeelde testhelper → A' "$($S klasse $B3 HEAD)" A
B4=$(git rev-parse HEAD); nieuw app.html;        ok 'productbestand → A' "$($S klasse $B4 HEAD)" A
ok 'onbekende basis → A (bij twijfel A)' "$($S klasse deadbeef HEAD 2>/dev/null)" A
ok 'lege diff → A' "$($S klasse HEAD HEAD)" A
# Certificaat
$S schrijf stag-1 241 >/dev/null
$S geldig stag-1 >/dev/null; ok 'certificaat geldig voor dezelfde boom + staging' $? 0
$S geldig stag-2 >/dev/null; ok 'andere stagingversie → ongeldig' $? 1
$S geldig '' >/dev/null;     ok 'stagingversie onbekend → ongeldig' $? 1
nieuw tests/a.spec.js; $S geldig stag-1 >/dev/null; ok 'alleen spec gewijzigd → certificaat blijft geldig' $? 0
nieuw tests/gedeeld.mjs; $S geldig stag-1 >/dev/null; ok 'gedeelde helper gewijzigd → ongeldig' $? 1
$S schrijf stag-1 241 >/dev/null; echo vuil >> app.html
$S geldig stag-1 >/dev/null; ok 'vuile productboom → ongeldig' $? 1
$S schrijf stag-9 1 >/dev/null; git checkout -q app.html
$S geldig stag-9 >/dev/null; ok 'geen certificaat geschreven bij vuile productboom' $? 1
# Codex R-N63 (FAIL 1): nieuw, nog niet gevolgd productbestand in de geteste werkboom
$S schrijf stag-1 241 >/dev/null; echo nieuw > extra.js
$S geldig stag-1 >/dev/null; ok 'ongevolgd productbestand → ongeldig' $? 1
$S schrijf stag-8 1 >/dev/null; $S geldig stag-8 >/dev/null; ok 'geen certificaat bij ongevolgd productbestand' $? 1
rm extra.js; $S geldig stag-1 >/dev/null; ok 'na verwijderen weer geldig' $? 0
# Codex R-N63-R2: hernoemen van een productbestand naar een niet-productpad
git mv app.html HERNOEMD.md; $S geldig stag-1 >/dev/null; ok 'productbestand hernoemd naar .md → ongeldig' $? 1
git mv HERNOEMD.md app.html; $S geldig stag-1 >/dev/null; ok 'terug hernoemd → weer geldig' $? 0
echo wijz >> app.html; $S geldig stag-1 >/dev/null; ok 'gewijzigd eerste porcelainveld (spatie vooraan) → ongeldig' $? 1; git checkout -q app.html
# Netwerkregel
mk(){ printf '{"suites":[{"specs":[{"file":"%s","title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"%s"}]}]}]}]}]}' "$1" "$2" > r.json; }
mk x.spec.js 'TypeError: fetch failed'; ok 'fetch failed → herhalen' "$($S netwerk r.json)" tests/x.spec.js
mk x.spec.js 'Error: HTTP 0 (geen verbinding met de testserver)'; ok 'HTTP 0 → herhalen' "$($S netwerk r.json)" tests/x.spec.js
mk x.spec.js 'expected 200, HTTP 0'; $S netwerk r.json >/dev/null; ok 'statusverwachting met HTTP 0 → geen herhaling (fail-closed)' $? 3
mk x.spec.js 'Timeout 15000ms exceeded'; $S netwerk r.json >/dev/null; ok 'time-out → geen herhaling (exit 3)' $? 3
mk x.spec.js 'Expected: 200 Received: 403'; $S netwerk r.json >/dev/null; ok 'functionele fout → geen herhaling' $? 3
printf '{"suites":[{"specs":[{"file":"a.spec.js","title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"fetch failed"}]}]}]},{"file":"b.spec.js","title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"Expected 2 got 3"}]}]}]}]}]}' > r.json
$S netwerk r.json >/dev/null; ok 'gemengd netwerk + functioneel → geen herhaling' $? 3
# Codex R-N63 (FAIL 2): globale rapportfouten of onbekende rapportvorm nooit als netwerkfout
printf '{"errors":[{"message":"Error in globalSetup: expected 200"}],"suites":[{"specs":[{"file":"x.spec.js","title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"fetch failed"}]}]}]}]}]}' > r.json
$S netwerk r.json >/dev/null; ok 'globale setupfout + fetch failed → geen herhaling' $? 3
printf '{"suites":[{"specs":[{"file":"x.spec.js","title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"fetch failed"},{"message":"Expected: 200 Received: 403"}]}]}]}]}]}' > r.json
$S netwerk r.json >/dev/null; ok 'één resultaat met netwerk- én functionele fout → geen herhaling' $? 3
printf '{"suites":[{"specs":[{"file":"x.spec.js","title":"t","tests":[{"results":[{"status":"failed","errors":[]}]}]}]}]}' > r.json
$S netwerk r.json >/dev/null; ok 'gefaald resultaat zonder foutmelding → geen herhaling' $? 3
mk x.spec.js 'Error: expect(received).toBe(expected) Expected: 200 Received: 403 Response body: fetch failed'; $S netwerk r.json >/dev/null; ok 'assertie met fetch failed in de responsetekst → geen herhaling' $? 3
mk x.spec.js 'AssertionError: status 500 — fetch failed'; $S netwerk r.json >/dev/null; ok 'AssertionError met netwerkwoord → geen herhaling' $? 3
mk x.spec.js 'Test timeout of 30000ms exceeded. fetch failed'; $S netwerk r.json >/dev/null; ok 'testtime-out met netwerkwoord → geen herhaling' $? 3
mk x.spec.js 'page.goto: net::ERR_CONNECTION_RESET at https://x'; ok 'zuivere netwerkfout (net::ERR_CONNECTION_RESET) → herhalen' "$($S netwerk r.json)" tests/x.spec.js
mk x.spec.js 'connect ETIMEDOUT 1.2.3.4:443'; ok 'zuivere ETIMEDOUT → herhalen' "$($S netwerk r.json)" tests/x.spec.js
printf '{"errors":[]}' > r.json; $S netwerk r.json >/dev/null; ok 'rapport zonder suites → geen herhaling' $? 3
printf '{"errors":"x","suites":[]}' > r.json; $S netwerk r.json >/dev/null; ok 'onbekende foutvorm → geen herhaling' $? 3
# 21-12-2026: BE-commit-gebonden certificaat + stagingmarker (nieuwe Workerversie van dezelfde backendcommit blijft geldig)
BE=$(mktemp -d -t kvm-be.XXXXXX); ( cd "$BE" && git init -q && git config user.email t@t.invalid && git config user.name t && git config commit.gpgsign false && echo b > w.js && git add -A && git commit -qm be )
export KVM_BE_DIR="$BE"; rm -f r.json
git checkout -q app.html 2>/dev/null; $S schrijf stag-A 100 >/dev/null
$S geldig stag-B >/dev/null; ok 'andere stagingversie zonder marker → ongeldig' $? 1
$S staging-marker stag-B >/dev/null; $S geldig stag-B >/dev/null; ok 'nieuwe stagingversie, zelfde backendcommit, marker aanwezig → geldig' $? 0
$S geldig stag-C >/dev/null; ok 'andere stagingversie dan de marker → ongeldig' $? 1
( cd "$BE" && echo c >> w.js && git add -A && git commit -qm be2 ); $S geldig stag-B >/dev/null; ok 'andere backendcommit → ongeldig' $? 1
( cd "$BE" && git reset -q --hard HEAD~1 ); $S geldig stag-B >/dev/null; ok 'terug naar dezelfde backendcommit → weer geldig' $? 0
D=$(mktemp -d -t kvm-wt.XXXXXX); git worktree add -q "$D/w2" HEAD
( cd "$D/w2" && cp ../../scripts/suite-certificaat.mjs scripts/ 2>/dev/null; node scripts/suite-certificaat.mjs geldig stag-B >/dev/null ); ok 'certificaat geldt ook in een andere werkboom met dezelfde productbestanden' $? 0
git worktree remove --force "$D/w2"; unset KVM_BE_DIR
# gefaald: grens 25 (13 specs bij een D1-storing zijn geldig herhaalbaar), onleesbaar rapport blijft geweigerd
python3 - <<'PYX'
import json
def spec(i): return {"file":"s%d.spec.js"%i,"title":"t","tests":[{"results":[{"status":"failed","errors":[{"message":"x"}]}]}]}
json.dump({"suites":[{"specs":[spec(i) for i in range(13)]}]},open("/tmp/kvm-r13.json","w"))
json.dump({"suites":[{"specs":[spec(i) for i in range(30)]}]},open("/tmp/kvm-r30.json","w"))
PYX
$S gefaald /tmp/kvm-r13.json >/dev/null; ok '13 gefaalde specs → herhaalbaar' $? 0
$S gefaald /tmp/kvm-r30.json >/dev/null; ok '30 gefaalde specs → niet herhaalbaar (systemisch)' $? 3
[ "$F" = 0 ] && echo "✓ suite-certificaat: alle controles groen" || { echo "✗ suite-certificaat: $F gefaald"; exit 1; }
