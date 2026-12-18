#!/bin/bash
# Back-up export-watchdog (review 02-12-2026): bij een vastgelopen export moet de HELE procesboom stoppen (ook het
# kindproces dat in werkelijkheid npx/wrangler is) en mag er geen half bestand blijven staan. Echte functies uit
# scripts/backup.sh, nagebootste wrangler, korte time-out, geen netwerk.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
F1="$(grep '^stop_boom() ' "$ROOT/scripts/backup.sh")"
F2="$(awk '/^probeer_export\(\) \{/{f=1} f{print} f&&/^\}/{exit}' "$ROOT/scripts/backup.sh")"
[ -n "$F1" ] && [ -n "$F2" ] || { echo "✗ stop_boom/probeer_export niet gevonden"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fouten=0; n=0
check() { n=$((n+1)); if eval "$2"; then echo "✓ $1"; else echo "✗ $1"; fouten=$((fouten+1)); fi; }
eval "$F1"; eval "$F2"
BACKEND_DIR="$T"; PROD_D1=kantoorinzicht-eu; OUT="$T/uit.sql"; EXPORT_TIMEOUT=2
# Hangende export: schrijft half bestand en blijft als kleinkind hangen (zoals npx → node).
MARK="kvmwd$$"
wrangler_cmd() { bash -c "echo half > '$OUT'; sleep 30; echo laat > '$OUT'" "$MARK" & wait; }
echo oud > "$OUT"
probeer_export; rc=$?
sleep 1
check "vastgelopen export geeft een foutcode" '[ "$rc" -ne 0 ]'
check "geen achtergebleven exportproces" '! pgrep -f "$MARK" >/dev/null'
check "oud bestand weggehaald vóór de poging" '[ "$(cat "$OUT" 2>/dev/null)" != "oud" ]'
sleep 3
check "geen late schrijfactie na de time-out" '[ "$(cat "$OUT" 2>/dev/null)" != "laat" ]'
# Geslaagde export: status 0, bestand blijft staan.
wrangler_cmd() { echo goed > "$OUT"; }
probeer_export; rc=$?
check "geslaagde export: status 0 en inhoud behouden" '[ "$rc" -eq 0 ] && [ "$(cat "$OUT")" = goed ]'
[ "$fouten" = 0 ] && echo "$n/$n geslaagd" || { echo "✗ $fouten/$n gefaald"; exit 1; }
