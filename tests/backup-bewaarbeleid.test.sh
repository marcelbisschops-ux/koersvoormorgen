#!/bin/bash
# Test bewaarbeleid (GO 03-12-2026): 400 dagelijkse synthetische runs; zonder --uitvoeren niets weg; met --uitvoeren
# precies: alles <=30 dagen, eerste per week <=84 dagen, eerste per maand <=365 dagen, plus de nieuwste.
set -euo pipefail
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
S="$(cd "$(dirname "$0")/.." && pwd)/scripts/backup-bewaarbeleid.py"
/usr/bin/python3 -I - "$T" <<'PY'
import datetime as dt, os, sys
t = sys.argv[1]; eind = dt.date(2026, 12, 3)
for i in range(400):
    d = (eind - dt.timedelta(days=i)).isoformat()
    open(f'{t}/kantoorinzicht_{d}_2000.sql', 'w').write('x'); open(f'{t}/kantoorinzicht_{d}_2000.sql.sha256', 'w').write('x')
    os.mkdir(f'{t}/lokale-documentatie_{d}_2000'); open(f'{t}/documenten-manifest_{d}.sha256', 'w').write('x')
open(f'{t}/niet-van-ons.txt', 'w').write('x')
PY
voor=$(ls "$T" | wc -l)
/usr/bin/python3 -I "$S" "$T" --nu 2026-12-03 >/dev/null
[ "$(ls "$T" | wc -l)" = "$voor" ] || { echo "FOUT: zonder --uitvoeren is iets verwijderd"; exit 1; }
/usr/bin/python3 -I "$S" "$T" --nu 2026-12-03 --uitvoeren >/dev/null
/usr/bin/python3 -I - "$T" <<'PY'
import datetime as dt, os, re, sys
t = sys.argv[1]; nu = dt.date(2026, 12, 3)
over = sorted({re.search(r'(\d{4}-\d{2}-\d{2})', n).group(1) for n in os.listdir(t) if n.startswith('kantoorinzicht_')})
alle = [nu - dt.timedelta(days=i) for i in range(400)]
w, m, verwacht = {}, {}, set()
for d in sorted(alle):
    w.setdefault(d.isocalendar()[:2], d); m.setdefault((d.year, d.month), d)
for d in alle:
    a = (nu - d).days
    if a <= 30 or (w[d.isocalendar()[:2]] == d and a <= 84) or (m[(d.year, d.month)] == d and a <= 365): verwacht.add(d.isoformat())
assert set(over) == verwacht, (len(over), len(verwacht))
for d in over:
    for n in (f'kantoorinzicht_{d}_2000.sql.sha256', f'lokale-documentatie_{d}_2000', f'documenten-manifest_{d}.sha256'):
        assert os.path.exists(f'{t}/{n}'), n
assert os.path.exists(f'{t}/niet-van-ons.txt')
print(f'PASS bewaarbeleid: {len(over)} runs bewaard van 400 (30 dagelijks + wekelijks + maandelijks), bijbehorende bestanden gelijk, vreemd bestand onaangeroerd, zonder --uitvoeren niets weg')
PY
