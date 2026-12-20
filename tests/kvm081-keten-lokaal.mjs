// KVM-081: owner-cockpit tegen een LOKALE backend (werkregel 75): echte Worker-code, lokale D1, geen staging/productie, geen communicatie.
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN;
if (!/^http:\/\/localhost:\d+$/.test(L) || !A) { console.error('WEIGERT: alleen tegen een lokale backend.'); process.exit(2); }
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const api = async (m, b, key) => { const r = await fetch(L + '/mna/admin/cockpit/snapshot', { method: m, headers: { 'Content-Type': 'application/json', ...(key ? { 'x-admin-key': key } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => null) }; };
const F = (o) => Object.assign({ 'Niet gestart': 0, 'In ontwikkeling': 0, 'Gebouwd': 0, 'Getest': 0, 'Onafhankelijk goedgekeurd': 0, 'Gereed voor release': 0, 'LIVE / afgerond': 0, 'Geblokkeerd': 0, 'Geparkeerd of opgegaan': 0 }, o);
const snap = { bron: 'lokale-proef', master: { bron: 'synthetisch', per_categorie: [{ categorie: 'MUST', totaal: 5, fases: F({ 'LIVE / afgerond': 2, 'Niet gestart': 3 }) }] }, budget: { werkelijk_totaal_usd: 1, werkelijk_dag_usd: 0, gereserveerd_usd: 0, beschikbaar_dag_usd: 1 }, engine: { open: 2, alarmen: 0, export_stale: false } };
ck('zonder sleutel GET 401', (await api('GET')).s === 401);
ck('verkeerde sleutel POST 401', (await api('POST', snap, 'fout')).s === 401);
const p = await api('POST', snap, A); ck('owner POST 200', p.s === 200 && p.j.ok === true, JSON.stringify(p));
const g = await api('GET', null, A); ck('owner GET actueel met juiste tellingen', g.s === 200 && g.j.actualiteit.status === 'actueel' && g.j.snapshot.master.per_categorie[0].fases['LIVE / afgerond'] === 2 && g.j.snapshot.master.must_live === 2, JSON.stringify(g.j).slice(0, 200));
ck('lege snapshot geweigerd', (await api('POST', {}, A)).s === 400);
const g2 = await api('GET', null, A); ck('eerdere snapshot blijft na geweigerde POST', g2.j.snapshot.engine.open === 2);
console.log(`\n${goed} geslaagd, ${mis} mislukt`); process.exit(mis ? 1 : 0);
