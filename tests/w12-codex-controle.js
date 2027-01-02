// Geschreven door Codex op 2 januari 2027, uitsluitend op basis van een beschrijving van de rekenregels. Niet aanpassen aan de rekenkern.
function controle(p) {
  const num = x => x ?? 0;
  const begrens = (x, min, max) => Math.max(min, Math.min(max, x));
  const pct = x => begrens(num(x), 0, 100) / 100;
  const deel = x => begrens(x, 0, 1);

  const a0 = num(p.leeftijd);
  const aowLft = p.aowLft ?? 67.25;
  const pAowLft = p.pAowLft ?? 67.25;
  const stop = p.stopOp ?? Math.ceil(aowLft);
  const partnerStop = p.partnerStopOp ?? Math.ceil(pAowLft);
  const verkoop = Math.max(a0, p.verkoopOp ?? stop);
  const pensioenOp = p.pensioenOp ?? aowLft;
  const pPensioenOp = p.pPensioenOp ?? pAowLft;

  const horizon = num(p.horizon) > a0
    ? Math.min(120, p.horizon)
    : 0;
  const einde = Math.max(105, horizon, a0 + 1);

  const fiscaal = !!(p.partner && p.fiscaalPartner);
  const N = begrens(Math.round(num(p.uitkeerJaren)), 1, 40);
  const holding = num(p.holding);
  const h = Math.max(0, holding);
  const lening = num(p.lening);
  const schuld = num(p.schuldPrive);
  const belegdDeel = pct(p.beleggingPct ?? 100);
  const aandeel = pct(p.aandeel ?? 100);

  function belastingBox2(x, jaar) {
    const grens = fiscaal ? 137686 : 68843;
    const laag = jaar < 2031 ? 0.235 : 0.245;
    const hoog = jaar < 2031 ? 0.29 : 0.31;
    const bedrag = Math.max(0, x);

    return Math.min(bedrag, grens) * laag
      + Math.max(0, bedrag - grens) * hoog;
  }

  function holdingUitkering(jaar) {
    if (p.heffingHolding != null) return 0;
    return jaar >= 2027 && jaar < 2027 + N ? h / N : 0;
  }

  let holdingBelasting = 0;

  if (p.heffingHolding != null) {
    holdingBelasting = h * pct(p.heffingHolding);
  } else if (p.box2) {
    for (let j = 0; j < N; j++) {
      holdingBelasting += belastingBox2(h / N, 2027 + j);
    }
  }

  function zaakWaarde(s) {
    const factor = p.factor?.[s];

    if (
      !p.zaak ||
      p.ebitda == null ||
      factor == null ||
      p.zaakSchuld == null
    ) {
      return null;
    }

    return Math.max(0, p.ebitda * factor - p.zaakSchuld) * aandeel;
  }

  function belastingVerkoop(w, jaar) {
    if (w == null) return 0;

    if (p.heffingVerkoop != null) {
      return w * pct(p.heffingVerkoop);
    }

    if (!p.box2) return 0;

    let jaren;
    let verkoopDeel;

    if (p.rechtsvorm === "prive") {
      jaren = 1;
      verkoopDeel = Math.max(0, w - num(p.verkrijgingsprijs));
    } else if (p.rechtsvorm === "holding") {
      jaren = N;
      verkoopDeel = w / N;
    } else {
      return 0;
    }

    let belasting = 0;

    for (let j = 0; j < jaren; j++) {
      const kalenderjaar = jaar + j;
      const uitkering = holdingUitkering(kalenderjaar);

      belasting += belastingBox2(uitkering + verkoopDeel, kalenderjaar)
        - belastingBox2(uitkering, kalenderjaar);
    }

    return belasting;
  }

  function belastingBox3(bezit) {
    if (!p.box3) return 0;

    const drempel = fiscaal ? 7800 : 3900;
    const vrijstelling = fiscaal ? 120560 : 60280;

    const beleggingen = bezit * belegdDeel;
    const bank = bezit - beleggingen;
    const aftrekbareSchuld = Math.max(0, schuld - drempel);

    const rendementsgrondslag = bezit - aftrekbareSchuld;
    const grondslag = Math.max(0, rendementsgrondslag - vrijstelling);

    if (grondslag <= 0 || rendementsgrondslag <= 0) return 0;

    const fractie = Math.round(
      (grondslag / rendementsgrondslag) * 10000
    ) / 10000;

    const forfaitairRendement =
      bank * 0.0127
      + beleggingen * 0.0638
      - aftrekbareSchuld * 0.0285;

    return Math.max(0, forfaitairRendement * fractie * 0.36);
  }

  const vrij = num(p.spaarPrive) - schuld + holding - holdingBelasting;
  const huis = num(p.woning) - num(p.hypotheek);
  const nettoHolding = Math.max(0, holding - holdingBelasting);

  const huisJaar = num(p.huisVrij) > 0 && p.huisOp != null
    ? Math.max(0, Math.ceil(p.huisOp - a0))
    : null;

  const kinderen = p.kinderen ?? [];

  const resultaat = {
    holdingBelasting,
    vrij,
    huis,
    zaak: {},
    zaakNa: {},
    eind: {},
    box3: {},
    verkoopBelasting: {},
    opOp: {}
  };

  for (const s of ["v", "g", "o"]) {
    const w = zaakWaarde(s);
    const r = pct(p.scen?.[s]?.r);
    const i = pct(p.scen?.[s]?.i);
    const reeel = (1 + r) / (1 + i) - 1;

    resultaat.zaak[s] = !p.zaak
      ? 0
      : w == null ? null : w + lening;

    resultaat.zaakNa[s] = !p.zaak
      ? 0
      : w == null ? null : w - belastingVerkoop(w, 2027) + lening;

    resultaat.eind[s] = [];
    resultaat.box3[s] = [];
    resultaat.verkoopBelasting[s] = [];
    resultaat.opOp[s] = null;

    let saldo = vrij;
    let vt = null;
    let nettoVerkoopZonderLening = 0;

    for (let t = 0; a0 + t < einde; t++) {
      const a = a0 + t;
      const jaar = 2027 + t;

      // Box 3 op 1 januari, vóór alle bijschrijvingen.
      let bezit;

      if (t === 0) {
        bezit = Math.max(0, num(p.spaarPrive));
      } else {
        let nogInHolding = nettoHolding * Math.max(0, N - t) / N;

        if (p.rechtsvorm === "holding" && vt != null && vt < t) {
          nogInHolding += Math.max(0, nettoVerkoopZonderLening)
            * Math.max(0, N - (t - vt)) / N;
        }

        bezit = Math.max(0, saldo + schuld - nogInHolding);
      }

      const box3 = belastingBox3(bezit);

      // Uitgaven en eenmalige hulp aan kinderen.
      let basis = num(p.uitgavenPm) * 12;
      let studie = 0;
      let hulp = 0;

      for (const kind of kinderen) {
        const kl0 = num(kind.leeftijd);
        const kl = kl0 + t;

        const nuThuis = kind.thuis
          && (kind.uit == null || kl0 < kind.uit);

        if (nuThuis && kind.uit != null && kl >= kind.uit) {
          basis -= num(kind.kosten) * 12;
        }

        if (
          kind.studieVan != null &&
          kind.studieTot != null &&
          kl >= kind.studieVan &&
          kl < kind.studieTot
        ) {
          studie += num(kind.studiePm) * 12;
        }

        if (
          num(kind.hulp) > 0 &&
          kind.hulpOp != null &&
          t === Math.ceil(kind.hulpOp - kl0)
        ) {
          hulp += kind.hulp;
        }
      }

      const werkDeel = deel(stop - a);

      basis += num(p.naStopPm) * 12 * (1 - werkDeel);
      basis = Math.max(0, basis);

      const hypotheek = t < num(p.hypJaren)
        ? num(p.hypPm) * 12 / Math.pow(1 + i, t)
        : 0;

      const zorg = t < num(p.zorgJaren)
        ? num(p.zorgPm) * 12
        : 0;

      const uitgaven = basis + hypotheek + zorg + studie;

      // Inkomen uit werk, AOW, pensioen en overige inkomsten.
      const volDeel = p.minderOp == null
        ? werkDeel
        : Math.min(werkDeel, deel(p.minderOp - a));

      const werk = (
        num(p.inkomen) * volDeel
        + num(p.inkomenMinder) * (werkDeel - volDeel)
      ) * 12;

      const aow = num(p.aowPm) * 12 * deel(a + 1 - aowLft);
      const pensioen = num(p.pensioenPm) * 12 * deel(a + 1 - pensioenOp);

      let partnerInkomen = 0;

      if (p.partner) {
        const pa = num(p.partnerLeeftijd) + t;

        partnerInkomen =
          num(p.partnerInkomen) * 12 * deel(partnerStop - pa)
          + num(p.pAowPm) * 12 * deel(pa + 1 - pAowLft)
          + num(p.pPensioenPm) * 12 * deel(pa + 1 - pPensioenOp);
      }

      const inkomen = werk + aow + pensioen
        + partnerInkomen + num(p.overigPm) * 12;

      // Eenmalige opbrengsten.
      let eenmalig = 0;
      let verkoopBelasting = 0;

      if (p.zaak && !p.nietVerkopen && vt == null && a >= verkoop) {
        vt = t;
        verkoopBelasting = belastingVerkoop(w, jaar);
        nettoVerkoopZonderLening = num(w) - verkoopBelasting;
        eenmalig += nettoVerkoopZonderLening + lening;
      }

      if (t === huisJaar) {
        eenmalig += p.huisVrij;
      }

      // Jaarafsluiting in geld van nu.
      const start = saldo + eenmalig;
      const rendement = start > 0 ? start * reeel : 0;

      saldo = start + rendement + inkomen - uitgaven - hulp - box3;

      resultaat.eind[s].push(saldo);
      resultaat.box3[s].push(box3);
      resultaat.verkoopBelasting[s].push(verkoopBelasting);

      if (saldo < 0 && resultaat.opOp[s] == null) {
        resultaat.opOp[s] = a;
      }
    }
  }

  return resultaat;
}
