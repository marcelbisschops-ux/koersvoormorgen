// KVM-075 (18-12-2026): kandidaatkopertraject zonder account voor de opdrachtgever, in een echte browser tegen een LOKALE
// backend (geen verzending, geen AI, geen kosten). De adviseur legt het per brief ontvangen besluit van de opdrachtgever over
// een kandidaat op de shortlist vast met bewijsstuk; daarna kan het traject verder (gesprek). De opdrachtgever ziet het besluit
// als registratie door de adviseur. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm075-kandidaat-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8806, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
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
const login = async (p, code, rol) => { await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING)); await p.fill('#l-code', code); await p.click('#l-btn'); await p.waitForFunction((r) => typeof S !== 'undefined' && S.rol === r && S.traject, rol, { timeout: 30000 }); };
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Kandidaat ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  const IM = '## Profiel\nSynthetisch adviesbureau met een vaste klantenkring.\n\n## Transactie\nVerkoop van alle aandelen.';
  sql(`UPDATE mna_trajecten SET begeleider_naam='Synth Begeleider', verkoopmemorandum_tekst='${IM.replace(/'/g, "''")}', verkoopmemorandum_status='bewerkt' WHERE id='${V}'`);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  sql(`INSERT INTO mna_documenten (id, traject_id, fase_id, bestand_naam, bestand_type, bestand_grootte, bewaard, uploaded_at) VALUES ('doc-nda-${ts}','${V}','juridisch','nda-kandidaat-getekend.pdf','application/pdf',1000,0,${ts})`);
  sql(`INSERT INTO mna_documenten (id, traject_id, fase_id, bestand_naam, bestand_type, bestand_grootte, bewaard, uploaded_at) VALUES ('doc-besl-${ts}','${V}','juridisch','besluit-opdrachtgever-brief.pdf','application/pdf',1000,0,${ts})`);
  const K = (p, body) => api('POST', p, { body: { code: T, ...body }, headers: { 'x-tussen-key': T } });
  let kd = (await K('/mna/kandidaten/toevoegen', { naam: 'Synth Overnemer BV', plaats: 'Synthstad', idem: 'k' + ts, criteria: { werkgebied: 80 } })).json.kandidaat;
  for (const [g, x] of [['teaser_verstuurd'], ['interesse'], ['nda_getekend', { doc_id: 'doc-nda-' + ts }], ['im_gedeeld']]) kd = (await K('/mna/kandidaten/registreer', { kandidaat_id: kd.id, gebeurtenis: g, rev: kd.rev, ...(x || {}) })).json.kandidaat || kd;
  await K('/mna/kandidaten/bulk/uitvoeren', { actie: 'shortlist', ids: [kd.id], idem: 'b' + ts });
  const vl = await K('/mna/kandidaten/voorleggen', { rev: 0 });
  ck('kandidaat op de shortlist en voorgelegd', vl.json.voorgelegd === true && sql(`SELECT stap FROM mna_kandidaat WHERE id='${kd.id}'`)[0].stap === 'shortlist', JSON.stringify(vl.json));
  const mailVoor = sql(`SELECT COUNT(*) n FROM mna_maillog WHERE traject_id='${V}'`)[0].n;

  // ── Begeleider registreert het besluit van de opdrachtgever ──
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon');
  await p.getByRole('button', { name: 'Kandidaten' }).first().click().catch(async () => { await p.getByText('Kandidaten', { exact: true }).first().click(); });
  await p.locator('[data-testid=kd-besluit-reg]').waitFor({ timeout: 30000 });
  await p.locator('[data-testid=kd-besluit-reg]').click();
  await p.locator('[data-testid=kd-besluit-reg-form]').waitFor();
  await p.waitForFunction((id) => !!document.querySelector('#kd-breg-bewijs option[value="' + id + '"]'), 'doc-besl-' + ts, { timeout: 30000 });
  await p.locator('[data-testid=kd-besluit-reg-opslaan]').click();
  await p.getByText('Vul in van wie het stuk afkomstig is', { exact: false }).first().waitFor({ timeout: 10000 });
  ck('zonder naam: duidelijke melding, formulier blijft open, niets vastgelegd', await p.locator('[data-testid=kd-besluit-reg-form]').isVisible() && sql(`SELECT besluit FROM mna_kandidaat WHERE id='${kd.id}'`)[0].besluit === null);
  await p.fill('#kd-breg-naam', 'Synth Opdrachtgever');
  await p.selectOption('#kd-breg-wijze', 'brief');
  await p.selectOption('#kd-breg-bewijs', 'doc-besl-' + ts);
  await p.fill('#kd-breg-reden', 'Past bij de wens van de opdrachtgever');
  await p.locator('[data-testid=kd-besluit-reg-opslaan]').click();
  await p.locator('[data-testid=kd-besluit-bron]').first().waitFor({ timeout: 20000 });
  const bron = await p.locator('[data-testid=kd-besluit-bron]').first().innerText();
  ck('besluit zichtbaar als geregistreerd door de adviseur met bewijsstuk', /geregistreerd door de adviseur/.test(bron) && /besluit-opdrachtgever-brief\.pdf/.test(bron), bron);
  const rij = sql(`SELECT besluit, stap, besluit_registratie FROM mna_kandidaat WHERE id='${kd.id}'`)[0];
  ck('database: akkoord, stap akkoord, registratie met bewijs', rij.besluit === 'akkoord' && rij.stap === 'akkoord' && JSON.parse(rij.besluit_registratie).bewijs_document_id === 'doc-besl-' + ts, JSON.stringify(rij));
  ck('geen e-mail aangeboden', sql(`SELECT COUNT(*) n FROM mna_maillog WHERE traject_id='${V}'`)[0].n === mailVoor);
  await foto(p, '1-besluit-geregistreerd');
  const verder = await p.locator('button[data-kd-reg="gesprek"]').count();
  ck('traject kan verder: "gesprek" als volgende stap', verder === 1);

  // ── Opdrachtgever ziet het besluit als registratie door de adviseur ──
  const v = await nieuwePagina(); await login(v, VK, 'verkoper');
  await v.evaluate(() => { if (typeof kdLaad === 'function') { var el = document.getElementById('kd-plek'); if (!el) { el = document.createElement('div'); el.id = 'kd-plek'; document.body.appendChild(el); } kdLaad(kdTeken); } });
  await v.getByText('Je adviseur heeft dit besluit vastgelegd', { exact: false }).first().waitFor({ timeout: 30000 }).catch(() => {});
  const vt = await v.locator('body').innerText();
  ck('opdrachtgever: besluit staat als vastgelegd door de adviseur, geen besluitknoppen meer', /Je adviseur heeft dit besluit vastgelegd/.test(vt) && (await v.locator('[data-kd-besluit]').count()) === 0, vt.slice(0, 300));
  await foto(v, '2-opdrachtgever');

  // ── Mobiel ──
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(mob, T, 'tussenpersoon');
  await mob.getByRole('button', { name: 'Kandidaten' }).first().click().catch(async () => { await mob.getByText('Kandidaten', { exact: true }).first().click(); });
  await mob.locator('[data-testid=kd-besluit-bron]').first().waitFor({ timeout: 30000 });
  ck('mobiel: besluit zichtbaar', await mob.locator('[data-testid=kd-besluit-bron]').first().isVisible());
  await foto(mob, '3-mobiel');

  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status); ck('kandidaten mee verwijderd', sql(`SELECT COUNT(*) n FROM mna_kandidaat WHERE traject_id='${V}'`)[0].n === 0); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
