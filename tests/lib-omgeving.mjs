// N-224: laadt de ECHTE omgevingsconfiguratie (assets/kvm-omgeving.js) voor vm-harnassen die een paginascript
// uitvoeren. Standaard host koersvoormorgen.nl, zodat het gedrag gelijk is aan de browser op productie.
import fs from 'node:fs';
import vm from 'node:vm';
export const OMGEVING_BRON = fs.readFileSync(new URL('../assets/kvm-omgeving.js', import.meta.url), 'utf8');
export function kvmOmgeving(search = '', hostname = 'koersvoormorgen.nl') {
  const w = { location: { hostname, search } };
  vm.runInNewContext(OMGEVING_BRON, { window: w, URLSearchParams });
  return w.KVM_OMGEVING;
}
