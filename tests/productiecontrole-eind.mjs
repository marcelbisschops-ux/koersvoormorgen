// Eindoordeel productiecontroles (Codex R-UX-0412-G P2): het proces eindigt alleen met 0 als er geen
// uitzondering was, elke verplichte controle is uitgevoerd én PASS is, en een aangemaakt synthetisch
// dossier aantoonbaar is verwijderd (verwijderen 200 en daarna 404). Anders exitcode 1, zodat een
// commandoketen een GESTOPT, een FAIL of achtergebleven testdata nooit als groen kan lezen.
export function eindoordeel(BEWIJS, verplicht, dossierAangemaakt) {
  const ids = (BEWIJS.controles || []).map((c) => c.id);
  const ontbrekend = (verplicht || []).filter((id) => !ids.includes(id));
  const gefaald = (BEWIJS.controles || []).filter((c) => c.resultaat !== 'PASS').map((c) => c.id);
  const op = BEWIJS.opruiming;
  const opruimingOk = !dossierAangemaakt || !!(op && op.verwijderen === 200 && op.daarna_traject === 404);
  const redenen = [];
  if (BEWIJS.fout) redenen.push('uitzondering: ' + BEWIJS.fout);
  if (gefaald.length) redenen.push('FAIL: ' + gefaald.join(', '));
  if (ontbrekend.length) redenen.push('niet uitgevoerd: ' + ontbrekend.join(', '));
  if (!opruimingOk) redenen.push('opruiming niet aantoonbaar (' + JSON.stringify(op) + ')');
  BEWIJS.eindoordeel = redenen.length ? { resultaat: 'NIET GROEN', redenen } : { resultaat: 'GROEN' };
  console.log('Eindoordeel: ' + (redenen.length ? 'NIET GROEN — ' + redenen.join('; ') : 'GROEN'));
  process.exitCode = redenen.length ? 1 : 0;
  return !redenen.length;
}
