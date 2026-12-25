// F4 (besluit Marcel 25-12-2026): zonder werkkapitaal nooit een stilzwijgende 0 in het dealvoorstel; expliciet 0 is wel een waarde.
import fs from 'node:fs'; import vm from 'node:vm';
const s = fs.readFileSync(new URL('../mna/16-financieel.js', import.meta.url), 'utf8');
const a = s.indexOf('function finEqHintHtml('), code = s.slice(a, s.indexOf('\n}', a) + 2);
const c = { finGeld: (n) => String(n), Math }; vm.createContext(c); vm.runInContext(code, c);
let mis = 0; const ck = (n, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + n); if (!ok) mis++; };
const basis = { aantal_goedgekeurd: 2, netto_schuld: 150000, debt_like: 0 }, h = (o) => c.finEqHintHtml({ equity_bridge: { ...basis, ...o } });
ck('werkkapitaal ontbreekt: geen overneemknop', !h({ werkkapitaal_correctie: null, ontbreekt: ['werkkapitaal'] }).includes('<button'));
ck('andere kernpost ontbreekt: geen overneemknop', !h({ werkkapitaal_correctie: 0, ontbreekt: ['liquide_middelen'] }).includes('<button'));
ck('expliciet 0 en compleet: knop met 0', h({ werkkapitaal_correctie: 0, ontbreekt: [] }).includes('data-wc="0"'));
ck('correctie -50.000: knop met omgekeerd teken', h({ werkkapitaal_correctie: -50000, ontbreekt: [] }).includes('data-wc="50000"'));
process.exit(mis ? 1 : 0);
