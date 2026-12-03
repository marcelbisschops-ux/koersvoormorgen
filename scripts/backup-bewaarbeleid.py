#!/usr/bin/env python3
"""Bewaarbeleid back-ups (GO Marcel 03-12-2026): dagelijks 30 dagen, wekelijks 12 weken, maandelijks 12 maanden.

Gebruik: backup-bewaarbeleid.py <back-upmap> [--uitvoeren] [--nu JJJJ-MM-DD]
Zonder --uitvoeren wordt NIETS verwijderd; het script meldt alleen wat volgens het beleid weg zou mogen
("voorlopig geen bestaande back-ups verwijderen"). Datum komt uit de bestandsnaam (_JJJJ-MM-DD_UUMM), nooit uit
de bestandsdatum: iCloud kan die wijzigen.

Een back-up blijft bewaard als hij:
  - hoogstens 30 dagen oud is (dagelijks), of
  - de eerste back-up van zijn ISO-week is en hoogstens 12 weken (84 dagen) oud is (wekelijks), of
  - de eerste back-up van zijn kalendermaand is en hoogstens 12 maanden (365 dagen) oud is (maandelijks).
De nieuwste back-up blijft altijd bewaard. Bij elkaar horende bestanden (export, hash, documentmanifest,
documentatiemap van dezelfde run) volgen dezelfde beslissing.
"""
import datetime as dt
import os
import re
import shutil
import sys

PATRONEN = [
    re.compile(r'^kantoorinzicht_(\d{4}-\d{2}-\d{2})_(\d{4})\.sql(\.sha256)?$'),
    re.compile(r'^documenten-manifest_(\d{4}-\d{2}-\d{2})(?:_(\d{4}))?\.sha256$'),
    re.compile(r'^lokale-documentatie_(\d{4}-\d{2}-\d{2})_(\d{4})$'),
]


def runs_in(map_):
    """{(datum, tijd): [paden]} voor alle herkende back-upbestanden."""
    uit = {}
    for naam in sorted(os.listdir(map_)):
        for p in PATRONEN:
            m = p.match(naam)
            if m:
                datum = dt.date.fromisoformat(m.group(1))
                uit.setdefault((datum, m.group(2) or '0000'), []).append(os.path.join(map_, naam))
                break
    return uit


def te_bewaren(sleutels, vandaag):
    """Verzameling sleutels (datum, tijd) die volgens het beleid blijven."""
    sleutels = sorted(sleutels)
    bewaar = set()
    if sleutels:
        bewaar.add(sleutels[-1])
    eerste_week, eerste_maand = {}, {}
    for s in sleutels:
        d = s[0]
        eerste_week.setdefault(tuple(d.isocalendar()[:2]), s)
        eerste_maand.setdefault((d.year, d.month), s)
    for s in sleutels:
        leeftijd = (vandaag - s[0]).days
        if leeftijd <= 30:
            bewaar.add(s)
        if eerste_week[tuple(s[0].isocalendar()[:2])] == s and leeftijd <= 84:
            bewaar.add(s)
        if eerste_maand[(s[0].year, s[0].month)] == s and leeftijd <= 365:
            bewaar.add(s)
    return bewaar


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    map_ = argv[1]
    uitvoeren = '--uitvoeren' in argv
    vandaag = dt.date.today()
    if '--nu' in argv:
        vandaag = dt.date.fromisoformat(argv[argv.index('--nu') + 1])
    runs = runs_in(map_)
    # Een documentmanifest zonder tijd hoort bij de run van die dag: koppel op datum.
    per_dag = {}
    for (d, t), paden in runs.items():
        per_dag.setdefault(d, []).append((t, paden))
    sleutels = {k for k in runs if k[1] != '0000'} or set(runs)
    bewaar = te_bewaren(sleutels, vandaag)
    bewaar_dagen = {d for d, _ in bewaar}
    weg = [p for (d, t), paden in runs.items() if (d, t) not in bewaar and not (t == '0000' and d in bewaar_dagen) for p in paden]
    print(f'Bewaarbeleid: {len(sleutels)} back-uprun(s), {len(bewaar)} blijven, {len({(d, t) for (d, t) in sleutels} - bewaar)} vallen buiten het beleid ({len(weg)} bestand(en)).')
    if not uitvoeren:
        print('Voorlopig: niets verwijderd (alleen melding). Verwijderen pas met --uitvoeren na akkoord.')
        return 0
    for p in weg:
        if os.path.isdir(p):
            shutil.rmtree(p)
        else:
            os.remove(p)
    print(f'{len(weg)} bestand(en)/map(pen) verwijderd.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
