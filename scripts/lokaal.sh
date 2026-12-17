#!/usr/bin/env bash
# Volledig lokaal ontwikkelen en testen, zonder Cloudflare-kosten en zonder echte communicatie (werkregel 75, Marcel 17-12-2026).
#
# Wat dit doet: start de backend met `wrangler dev --local` op deze computer. Database (D1) en bestanden (R2) worden lokaal
# nagebootst in een eigen map; er is geen verbinding met staging of productie. In de lokale configuratie staat alleen een
# lokaal gegenereerde beheersleutel: geen AI-sleutel (AI-routes geven een nette fout, geen kosten) en geen mailsleutel (er gaat
# nooit mail weg). Pdf-weergave via Browser Rendering werkt lokaal niet; die controle hoort op staging.
#
# Gebruik (vanuit de frontend-werkboom):
#   bash scripts/lokaal.sh start <backend-map>     start op poort 8790 (backend-map = .../backend van de werkboom)
#   bash scripts/lokaal.sh status                  draait hij, en vanuit welke map
#   bash scripts/lokaal.sh keten <testbestand>     draai een lokale browserketen (tests/*-keten-lokaal.mjs) tegen de lokale server
#   bash scripts/lokaal.sh stop                    stop de lokale server
#   bash scripts/lokaal.sh wis                     stop en wis de lokale database (alleen synthetische testgegevens)
#
# De beheersleutel wordt nooit getoond; hij staat alleen in de lokale configuratie en gaat in-process naar de test.
set -euo pipefail
POORT="${KVM_LOKAAL_POORT:-8790}"
MAP="${KVM_LOKAAL_MAP:-$HOME/.kvm-lokaal}"
mkdir -p "$MAP" && chmod 700 "$MAP"
ENVF="$MAP/lokaal.env"; PIDF="$MAP/server.pid"; BEF="$MAP/backend-map"; LOG="$MAP/server.log"
draait() { [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF")" 2>/dev/null; }
stop() { if draait; then pkill -P "$(cat "$PIDF")" 2>/dev/null || true; kill "$(cat "$PIDF")" 2>/dev/null || true; sleep 1; fi; rm -f "$PIDF"; }

case "${1:-}" in
  start)
    BE="${2:-}"; [ -f "$BE/cloudflare-worker.js" ] || { echo "Geef de backend-map op (met cloudflare-worker.js)."; exit 2; }
    BE="$(cd "$BE" && pwd)"
    if lsof -nP -iTCP:"$POORT" -sTCP:LISTEN >/dev/null 2>&1 && ! draait; then echo "Poort $POORT is bezet door een ander programma. Stop dat eerst of kies KVM_LOKAAL_POORT."; exit 2; fi
    stop
    # Eén lokaal gegenereerde beheersleutel; verder bewust niets (geen AI-, mail- of andere externe sleutels).
    [ -f "$ENVF" ] || { umask 077; printf 'ADMIN_KEY=%s\n' "$(openssl rand -hex 24)" > "$ENVF"; }
    if grep -qv '^ADMIN_KEY=' "$ENVF"; then echo "De lokale configuratie bevat meer dan de beheersleutel. Controleer $ENVF: externe sleutels horen hier niet."; exit 2; fi
    echo "$BE" > "$BEF"
    ( cd "$BE" && nohup npx wrangler dev cloudflare-worker.js --env=staging --local --port "$POORT" --persist-to "$MAP/d1" --env-file "$ENVF" > "$LOG" 2>&1 & echo $! > "$PIDF" )
    for _ in $(seq 1 60); do curl -sf -o /dev/null "http://localhost:$POORT/health" && { echo "Lokale server draait op poort $POORT (backend: $BE)."; exit 0; }; sleep 1; done
    echo "Lokale server start niet; zie $LOG"; exit 1 ;;
  status)
    if draait && curl -sf -o /dev/null "http://localhost:$POORT/health"; then echo "Draait op poort $POORT (backend: $(cat "$BEF" 2>/dev/null))."; else echo "Draait niet."; fi ;;
  keten)
    T="${2:-}"; [ -f "$T" ] || { echo "Geef een testbestand op, bijvoorbeeld tests/bill1-keten-lokaal.mjs."; exit 2; }
    draait || { echo "Start eerst de lokale server: bash scripts/lokaal.sh start <backend-map>"; exit 2; }
    UIT="$MAP/uitvoer/$(basename "$T" .mjs)"; mkdir -p "$UIT"
    KVM_LOKAAL="http://localhost:$POORT" KVM_LOKAAL_D1="$MAP/d1" KVM_BE_DIR="$(cat "$BEF")" KVM_UIT="$UIT" \
      KVM_LOKAAL_ADMIN="$(sed -n 's/^ADMIN_KEY=//p' "$ENVF")" node "$T"
    echo "Schermafbeeldingen: $UIT" ;;
  stop) stop; echo "Gestopt." ;;
  wis) stop; rm -rf "$MAP/d1" "$MAP/uitvoer"; echo "Lokale database en uitvoer gewist." ;;
  *) sed -n '2,20p' "$0"; exit 2 ;;
esac
