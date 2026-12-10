// N-166 (10-12-2026): structurele maskering van geheimen in de uitvoer van testhulpmiddelen.
// Wordt geladen door tests/lib.mjs en door de productiecontrolescripts. Vanaf het laden wordt elke waarde van een
// omgevingsvariabele met KEY/TOKEN/SECRET/PASSWORD/WACHTWOORD in de naam (minimaal 12 tekens) in alles wat via
// process.stdout / process.stderr (dus ook console.log/error en testreporters in hetzelfde proces) wordt geschreven,
// vervangen door [GEHEIM]. Extra waarden (bijv. een uit de sleutelhanger gelezen sleutel) registreer je met
// registreerGeheim(waarde). Dit is een vangnet naast de bestaande discipline en de geheimen-bewaker-hook, geen vervanging.
const NAAM = /(KEY|TOKEN|SECRET|PASSWORD|WACHTWOORD|PASS)\b|_KEY|_TOKEN|_SECRET/i;
const MIN = 12;
const geheimen = new Set();

export function registreerGeheim(waarde) {
  if (typeof waarde === 'string' && waarde.length >= MIN) geheimen.add(waarde);
  return waarde;
}
for (const [k, v] of Object.entries(process.env)) if (NAAM.test(k)) registreerGeheim(v);

export function maskeer(tekst) {
  let s = tekst;
  for (const g of geheimen) if (s.includes(g)) s = s.split(g).join('[GEHEIM]');
  return s;
}

function omwikkel(stroom) {
  if (stroom.__kvmGemaskeerd) return;
  const orig = stroom.write.bind(stroom);
  stroom.write = (chunk, ...rest) => {
    if (geheimen.size && (typeof chunk === 'string' || Buffer.isBuffer(chunk))) {
      const tekst = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      const gemaskeerd = maskeer(tekst);
      if (gemaskeerd !== tekst) chunk = typeof chunk === 'string' ? gemaskeerd : Buffer.from(gemaskeerd, 'utf8');
    }
    return orig(chunk, ...rest);
  };
  stroom.__kvmGemaskeerd = true;
}
omwikkel(process.stdout);
omwikkel(process.stderr);
