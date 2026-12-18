// KVM-077 (Marcel 18-12-2026): Plan een gesprek met automatische interne blokkades, echte browser tegen een LOKALE backend.
// Bezoeker ziet geblokkeerde tijden uitsluitend als 'Niet beschikbaar' (desktop en mobiel), tijden blijven gelijk bij verversen,
// een boekbaar slot boeken werkt nog, marilyn kan de blokkades instellen en uitschakelen. Geen mail, geen externe agenda.
// Draaien: bash scripts/lokaal.sh keten tests/kvm077-afspraak-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8809, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.type() === 'prompt' ? d.accept('Synthetische onderbouwing (test)') : d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/') || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return r.abort();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };

let geboekt = null;
try {
  // 1) Bezoeker, desktop
  await api('POST', '/mna/admin/agenda/instellingen', { admin: true, body: { aan: true, min_uren: 2, max_uren: 3, min_boekbaar_pct: 40 } });
  const p = await nieuwePagina();
  await p.goto(FE + '/afspraak.html?worker=' + encodeURIComponent(STAGING));
  await p.locator('.afspr-dag').first().waitFor({ timeout: 30000 });
  const dagen = await p.locator('.afspr-dag').count();
  ck('dagen zichtbaar', dagen > 0, dagen);
  const lees = async (pg, i) => { await pg.locator('.afspr-dag').nth(i).click(); await pg.locator('.afspr-tijden').waitFor(); const t = await pg.locator('.afspr-tijd').evaluateAll((l) => l.map((b) => ({ t: b.dataset.t || b.textContent.trim().slice(0, 5), uit: b.disabled, txt: b.textContent.trim() }))); await pg.locator('#af-wijzig-dag').click(); return t; };
  const eerste = []; for (let i = 0; i < Math.min(dagen, 6); i++) eerste.push(await lees(p, i));
  ck('elke dag toont vier tijden met minimaal 2 boekbaar en minimaal 1 niet beschikbaar', eerste.every((d) => d.length === 4 && d.filter((x) => !x.uit).length >= 2 && d.filter((x) => x.uit).length >= 1), JSON.stringify(eerste.map((d) => d.map((x) => x.uit ? 'x' : 'o').join(''))));
  ck('geblokkeerd staat als "Niet beschikbaar", zonder reden', eerste.every((d) => d.filter((x) => x.uit).every((x) => /Niet beschikbaar/.test(x.txt))) && !/voorbereiding|intern|werkzaamheden/i.test(await p.locator('#afspraak-app').innerText()));
  const patronen = new Set(eerste.map((d) => d.map((x) => x.uit ? 'x' : 'o').join('')));
  ck('de blokken verschillen per dag', patronen.size >= 2, [...patronen].join(','));
  await foto(p, '1-desktop-tijden');
  // verversen: exact dezelfde tijdsblokken
  await p.reload(); await p.locator('.afspr-dag').first().waitFor({ timeout: 30000 });
  const tweede = []; for (let i = 0; i < Math.min(dagen, 6); i++) tweede.push(await lees(p, i));
  ck('na verversen exact dezelfde tijdsblokken', JSON.stringify(eerste) === JSON.stringify(tweede));
  // rechtstreeks een geblokkeerd slot boeken: geweigerd
  const sl = (await (await fetch(L + '/agenda/slots')).json()).slots[0];
  const dicht = sl.overzicht.find((o) => !o.beschikbaar), vrij = sl.overzicht.find((o) => o.beschikbaar);
  const rb = await api('POST', '/agenda/boek', { body: { naam: 'Synth Bezoeker', email: 'synth@lokaal.invalid', datum: sl.datum, tijd: dicht.tijd, type: 'advies' } });
  ck('rechtstreeks een niet beschikbaar slot boeken wordt geweigerd', rb.status === 409, JSON.stringify(rb).slice(0, 200));
  // boeken via de pagina op een vrij slot
  await p.locator('.afspr-dag[data-d="' + sl.datum + '"]').click();
  await p.locator('.afspr-tijd:not([disabled])[data-t="' + vrij.tijd + '"]').click();
  await p.fill('#af-naam', 'Synth Bezoeker'); await p.fill('#af-mail', 'synth@lokaal.invalid'); await p.fill('#af-onderwerp', 'Synthetische test');
  await p.click('#af-boek');
  await p.waitForTimeout(3000);
  const rij = sql("SELECT id, datum, tijd, status FROM agenda_afspraken WHERE naam='Synth Bezoeker'");
  geboekt = rij[0] && rij[0].id;
  ck('boeken van een boekbaar slot werkt nog (bestaande boeking behouden)', rij.length === 1 && rij[0].datum === sl.datum && rij[0].tijd === vrij.tijd && rij[0].status === 'bevestigd', JSON.stringify(rij));
  await foto(p, '2-boeking');
  // 2) Mobiel
  const pm = await nieuwePagina({ viewport: { width: 390, height: 800 } });
  await pm.goto(FE + '/afspraak.html?worker=' + encodeURIComponent(STAGING));
  await pm.locator('.afspr-dag').first().waitFor({ timeout: 30000 });
  const mt = await lees(pm, 0);
  await pm.locator('.afspr-dag').first().click(); await pm.locator('.afspr-tijden').waitFor();
  ck('mobiel: vier tijden, niet beschikbaar zichtbaar', mt.length === 4 && mt.some((x) => x.uit) && (await pm.locator('[data-testid=afspr-niet-beschikbaar]').first().isVisible()), JSON.stringify(mt));
  ck('mobiel: past in de breedte', await pm.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  await foto(pm, '3-mobiel-tijden');
  // 3) Marilyn: instellen en uitschakelen
  const m = await nieuwePagina();
  await m.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
  await m.locator('#nood summary').click(); await m.fill('#ak', A); await m.click('#login-btn');
  await m.waitForFunction(() => typeof adminKey === 'string' && adminKey.length > 0 && typeof renderAgendaTab === 'function', null, { timeout: 30000 });
  await m.evaluate(() => { const b = document.getElementById('t-agenda'); if (b) b.click(); else { activeTab = 'agenda'; renderTab(); } });
  await m.locator('#ag-bl-opsl').waitFor({ timeout: 30000 });
  ck('marilyn toont de instellingen: aan, 2 tot 3 uur, minimaal 40%', await m.locator('#ag-bl-aan').isChecked() && (await m.inputValue('#ag-bl-min')) === '2' && (await m.inputValue('#ag-bl-max')) === '3' && (await m.inputValue('#ag-bl-pct')) === '40');
  ck('marilyn: de 40%-ondergrens zit in het veld', (await m.getAttribute('#ag-bl-pct', 'min')) === '40');
  await foto(m, '4-marilyn');
  await m.locator('#ag-bl-aan').uncheck(); await m.click('#ag-bl-opsl');
  await m.locator('#ag-bl-opsl').waitFor();
  await m.waitForFunction(() => !document.getElementById('ag-bl-aan').checked, null, { timeout: 15000 });
  const uit = (await (await fetch(L + '/agenda/slots')).json()).slots;
  ck('uitgeschakeld: alle tijden boekbaar op de publieke pagina', uit.length > 0 && uit.every((x) => x.tijden.length === 4));
  await m.locator('#ag-bl-aan').check(); await m.click('#ag-bl-opsl');
  await m.waitForFunction(() => document.getElementById('ag-bl-aan').checked, null, { timeout: 15000 });
  const aan = (await (await fetch(L + '/agenda/slots')).json()).slots;
  ck('weer ingeschakeld: blokken terug', aan.every((x) => x.tijden.length >= 2 && x.tijden.length <= 3));
  ck('geen verzoeken buiten localhost/lokale backend', extern.length === 0, [...new Set(extern)].join(','));
  ck('geen scriptfouten', fouten.length === 0, fouten.join(' | '));
} catch (e) { ck('keten', false, e && e.stack); }
finally {
  try { sql("DELETE FROM agenda_afspraken WHERE naam='Synth Bezoeker'"); sql("DELETE FROM agenda_instellingen"); } catch (e) { /* opruiming */ }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
