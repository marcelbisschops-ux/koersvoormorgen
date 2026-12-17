// KVM-037 criterium 10 (GO Marcel 17-12-2026): beoordelingsstappen in een echte browser tegen een LOKALE kopie van de
// backend (wrangler dev --local, eigen lokale database, geen verzending, geen AI, geen kosten). Begeleider: concept →
// intern beoordeeld → vrijgegeven, status op de afdruk, kenmerk in de PDF, teruguploaden van die PDF geweigerd, inhoud
// wijzigen → opnieuw concept. Verkoper en koper: geen paneel, geen stand. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/kvm037-beoordeling-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8804, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const m45 = await import(pathToFileURL(path.join(BE, 'worker/45-kolommenbalans.js')).href);
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/') || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return r.abort(); // lettertypen, geen gegevens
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
const naarFinancieel = (p) => p.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'financieel'); renderApp(); });
let V = null;
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Beoordeling ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  V = c.code; const T = c.tussen_code, BH = { 'x-tussen-key': T }, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  // Een lege database mist kolommen die in bestaande omgevingen bij eerste gebruik zijn toegevoegd (aanmaken draait eerst de opbouw).
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  sql(`UPDATE mna_trajecten SET begeleider_naam='Synth Begeleider' WHERE id='${V}'`);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });
  const CSV = ['Rekening;Omschrijving;Debet;Credit', '0100;Inventaris;20.000,00;', '0200;Aandelenkapitaal;;18.000,00', '0250;Privé-onttrekkingen;89.900,00;', '0600;Lening bank;;50.000,00', '1100;Bank;41.500,00;', '1300;Debiteuren;60.000,00;',
    '1600;Crediteuren;;15.000,00', '1700;Omzetbelasting af te dragen;;12.000,00', '4000;Salarissen;300.000,00;', '4100;Huur kantoorpand;36.000,00;', '4300;Kantoorkosten;30.000,00;', '4800;Afschrijving inventaris;5.000,00;', '4900;Rentelasten;2.500,00;', '8000;Omzet advieswerk;;500.000,00'].join('\n');
  const regels = m45.parseKolommenbalansRijen(CSV.split('\n').map((r) => r.split(';'))).regels;
  sql(`INSERT INTO mna_kolommenbalans (id, traject_id, jaar, bron_naam, regels_json, rev, created_at, updated_at) VALUES ('${V}_2024','${V}',2024,'synth.csv','${JSON.stringify(regels).replace(/'/g, "''")}',1,${ts},${ts})`);

  // ── Begeleider: concept → intern beoordeeld → vrijgegeven ──
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon'); await naarFinancieel(p);
  const bar = p.locator('#fin-panel [data-testid=fin-ab][data-analyse=analyse]'); await bar.locator('[data-testid=fin-ab-status]').waitFor({ timeout: 30000 });
  ck('statusbalk zichtbaar: concept, versie 1', (await bar.locator('[data-testid=fin-ab-status]').getAttribute('data-status')) === 'concept' && /versie 1/.test(await bar.innerText()), await bar.innerText());
  ck('uitleg: vrijgeven geeft koper en verkoper geen toegang', /Koper en verkoper krijgen geen toegang/.test(await bar.innerText()));
  await foto(p, '1-concept');
  await bar.locator('input').fill('Bronnen en normalisaties gecontroleerd'); await bar.locator('[data-testid=fin-ab-beoordeel]').click();
  await p.waitForFunction(() => { const s = document.querySelector('#fin-ab-analyse [data-testid=fin-ab-status]'); return s && s.getAttribute('data-status') === 'intern_beoordeeld'; });
  ck('na klikken: intern beoordeeld met naam en tijdstip', /beoordeeld door Synth Begeleider/.test(await bar.innerText()), await bar.innerText());
  await bar.locator('[data-testid=fin-ab-vrijgeven]').click();
  await p.waitForFunction(() => { const s = document.querySelector('#fin-ab-analyse [data-testid=fin-ab-status]'); return s && s.getAttribute('data-status') === 'vrijgegeven'; });
  ck('na klikken: vrijgegeven voor professioneel gebruik', /Vrijgegeven voor professioneel gebruik[\s\S]*vrijgegeven door Synth Begeleider/.test(await bar.innerText()), await bar.innerText());
  const rijen = sql(`SELECT versie, status, door_naam, opmerking FROM mna_analyse_beoordeling WHERE traject_id='${V}' AND analyse='analyse' ORDER BY created_at`);
  ck('drie stappen zichtbaar, en bij inloggen met dossiercode geen "dezelfde persoon" maar "niet vast te stellen"', /1 Opstellen ✓[\s\S]*2 Beoordelen ✓[\s\S]*3 Vrijgeven ✓/.test(await bar.locator('[data-testid=fin-ab-stappen]').innerText()) && await bar.locator('[data-testid=fin-ab-zelfde-onbekend]').isVisible() && !(await bar.locator('[data-testid=fin-ab-zelfde]').count()));
  ck('database: twee regels, versie 1, opmerking vastgelegd', rijen.length === 2 && rijen[0].status === 'intern_beoordeeld' && rijen[1].status === 'vrijgegeven' && rijen.every((r) => r.versie === 1) && rijen[0].opmerking === 'Bronnen en normalisaties gecontroleerd', JSON.stringify(rijen));
  ck('audittrail: beide stappen', sql(`SELECT COUNT(*) n FROM mna_audit WHERE code='${V}' AND actie IN ('analyse_intern_beoordeeld','analyse_vrijgegeven')`)[0].n === 2);
  await foto(p, '2-vrijgegeven');

  // ── Afdruk en PDF: status op papier, kenmerk in de titel; teruguploaden geweigerd ──
  const titel0 = await p.title();
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const st = await p.locator('[data-testid=prof-print-status]').innerText();
  ck('afdruk: status, analyse en versie op papier', /Status van de actuele analyse: Vrijgegeven voor professioneel gebruik · Analyse en normalisatie · versie 1 · beoordeeld door Synth Begeleider/.test(st), st);
  ck('afdruk: kenmerk in de documenttitel', (await p.title()).startsWith('KVM-INTERNE-ANALYSE'), await p.title());
  await p.emulateMedia({ media: 'print' });
  ck('afdruk: statusbalk met knoppen staat niet op papier', !(await p.locator('#fin-ab-analyse').isVisible()));
  const pdf = await p.pdf(); await p.emulateMedia({ media: 'screen' });
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  ck('na afdrukken: oorspronkelijke titel terug', (await p.title()) === titel0);
  if (UIT) fs.writeFileSync(path.join(UIT, 'afdruk.pdf'), pdf);
  const fd = new FormData(); fd.append('file', new Blob([pdf], { type: 'application/pdf' }), 'jaarrekening-2024.pdf');
  const up = await fetch(L + '/mna/document/upload?code=' + V + '&fase_id=juridisch', { method: 'POST', body: fd, headers: BH }); const upJ = await up.json().catch(() => ({}));
  ck('dataroom (adviseur): afdruk van de analyse onder andere naam teruguploaden → geweigerd', up.status === 422 && upJ.fout === 'INTERNE_ANALYSE', up.status + ' ' + JSON.stringify(upJ));
  const fdv = new FormData(); fdv.append('file', new Blob([pdf], { type: 'application/pdf' }), 'cijfers.pdf');
  const upv = await fetch(L + '/mna/document/upload?code=' + VK + '&fase_id=financieel', { method: 'POST', body: fdv }); const upvJ = await upv.json().catch(() => ({}));
  ck('dataroom (verkoper): dezelfde afdruk uploaden → geweigerd', upv.status === 422 && upvJ.fout === 'INTERNE_ANALYSE', upv.status + ' ' + JSON.stringify(upvJ));
  const b64r = await fetch(L + '/mna/document/upload-base64', { method: 'POST', headers: { ...BH, 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ data: JSON.stringify({ code: T, fase_id: 'juridisch', bestand_naam: 'stuk.pdf', bestand_type: 'application/pdf', base64: Buffer.from(pdf).toString('base64') }) }) });
  const b64 = { status: b64r.status, json: await b64r.json().catch(() => ({})) };
  ck('upload via base64 → geweigerd', b64.status === 422 && b64.json.fout === 'INTERNE_ANALYSE', b64.status + ' ' + JSON.stringify(b64.json));
  const eigen = await api('POST', '/mna/document/eigen/versturen', { headers: BH, body: { code: T, bestand_base64: Buffer.from(pdf).toString('base64'), bestand_naam: 'analyse.pdf', to: 'v' + ts + '@lokaal.invalid' } });
  ck('als eigen document naar koper/verkoper → geweigerd', eigen.status === 422 && eigen.json.code === 'INTERNE_ANALYSE', eigen.status + ' ' + JSON.stringify(eigen.json));
  const fde = new FormData(); fde.append('file', new Blob(['%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R/Encrypt 2 0 R>>\n%%EOF\n'], { type: 'application/pdf' }), 'beveiligd.pdf');
  const upe = await fetch(L + '/mna/document/upload?code=' + V + '&fase_id=juridisch', { method: 'POST', body: fde, headers: BH }); const upeJ = await upe.json().catch(() => ({}));
  ck('niet te controleren bestand (versleutelde PDF) → geweigerd met eigen melding', upe.status === 422 && upeJ.fout === 'NIET_CONTROLEERBAAR', upe.status + ' ' + JSON.stringify(upeJ));
  const tk = []; for (const [code, doc] of [[T, 'nda'], [VK, 'nda'], [T, 'bem'], [VK, 'bem']]) { const r = await api('POST', '/mna/teken', { body: { code, document: doc, naam: 'Synth Tekenaar', eigen_pdf_base64: Buffer.from(pdf).toString('base64'), eigen_pdf_naam: 'getekend.pdf', eigen_pdf_mime: 'application/pdf' } }); tk.push(doc + ':' + r.status + ':' + (r.json.code || r.json.fout || String(r.json.error || '').slice(0, 60))); }
  ck('ondertekening: afdruk als bewijsstuk → geweigerd (waar tekenen mag)', tk.some((x) => /:422:INTERNE_ANALYSE/.test(x)) && !tk.some((x) => /:200:/.test(x)), tk.join(' | '));
  const dr = sql(`SELECT COALESCE(r2_key,'') r2 FROM mna_documenten WHERE traject_id='${V}'`); ck('geen bestand opgeslagen; vier weigeringen zichtbaar geregistreerd', dr.length === 4 && dr.every((x) => x.r2 === ''), JSON.stringify(dr));
  const gewoon = new FormData(); gewoon.append('file', new Blob(['Rekening;Omschrijving;Debet;Credit\n8000;Omzet;;500000\n'], { type: 'text/csv' }), 'gewone-cijfers.csv');
  const g2 = await fetch(L + '/mna/document/upload?code=' + V + '&fase_id=juridisch&alleen_bewijsstuk=true', { method: 'POST', body: gewoon, headers: BH });
  ck('een gewoon bestand wordt niet geweigerd', g2.status === 200, String(g2.status) + ' ' + (await g2.text()).slice(0, 200));

  // ── Inhoud wijzigen → opnieuw concept, nieuwe versie ──
  const nm = await api('POST', '/mna/financieel/normalisatie', { headers: BH, body: { code: T, jaar: 2024, post: 'personeel', soort: 'partnerbeloning', bedrag: -30000, omschrijving: 'Marktconforme beloning DGA', bron: 'Loonstrook 2024', karakter: 'structureel', zekerheid: 'midden', motivering: 'Onder marktniveau' } });
  ck('normalisatie toegevoegd', nm.status === 200, JSON.stringify(nm.json).slice(0, 200));
  await p.evaluate(() => { FIN.status = 'idle'; finAbOpnieuw('analyse'); renderApp(); }); await naarFinancieel(p);
  await p.waitForFunction(() => { const s = document.querySelector('#fin-ab-analyse [data-testid=fin-ab-status]'); return s && s.getAttribute('data-status') === 'concept'; });
  ck('na wijziging: concept, versie 2, melding opnieuw beoordelen', /versie 2/.test(await p.locator('#fin-ab-analyse').innerText()) && await p.locator('#fin-ab-analyse [data-testid=fin-ab-opnieuw]').isVisible());
  await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  ck('afdruk van de gewijzigde versie: herkenbaar als CONCEPT', /CONCEPT \(nog niet beoordeeld\) · Analyse en normalisatie · versie 2/.test(await p.locator('[data-testid=prof-print-status]').innerText()));
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint'))); await foto(p, '3-opnieuw-concept');
  await p.evaluate(() => { S.screen = 'begeleider'; renderApp(); }); await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  ck('dashboard afdrukken: geen status = behandel als concept', /Behandel de inhoud als concept/.test(await p.locator('[data-testid=prof-print-status]').innerText().catch(() => '')));
  await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));

  // ── Waarderingsscherm ──
  await p.evaluate(() => { S.screen = 'waardering'; renderApp(); });
  await p.locator('[data-testid=fin-ab][data-analyse=waardering] [data-testid=fin-ab-status]').waitFor();
  ck('waarderingsscherm: eigen statusbalk', (await p.locator('[data-testid=fin-ab][data-analyse=waardering] [data-testid=fin-ab-status]').getAttribute('data-status')) === 'concept');

  // ── Verkoper en koper: niets ──
  for (const [code, rol] of [[VK, 'verkoper'], [c.koper_code, 'koper']]) {
    const q = await nieuwePagina(); await login(q, code, rol);
    if (rol === 'verkoper') await naarFinancieel(q);
    await q.waitForTimeout(1500);
    ck(rol + ': geen analysepaneel en geen statusbalk', (await q.locator('#fin-panel').count()) === 0 && (await q.locator('[data-testid=fin-ab]').count()) === 0);
    const r = await api('GET', '/mna/analyse/beoordeling?code=' + encodeURIComponent(code));
    ck(rol + ': stand opvragen via de API → 403', r.status === 403 && !/hash|versie/.test(JSON.stringify(r.json)), r.status + ' ' + JSON.stringify(r.json));
  }

  // ── Mobiel ──
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(mob, T, 'tussenpersoon'); await naarFinancieel(mob);
  await mob.locator('#fin-ab-analyse [data-testid=fin-ab-status]').waitFor({ timeout: 30000 });
  ck('mobiel: statusbalk zichtbaar, geen horizontale scroll door de balk', await mob.locator('#fin-ab-analyse').isVisible() && await mob.evaluate(() => { const b = document.getElementById('fin-ab-analyse').getBoundingClientRect(); return b.right <= window.innerWidth + 1; }));
  await foto(mob, '4-mobiel');

  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status + ' ' + (await weg.text()).slice(0, 300)); ck('beoordelingen mee verwijderd', sql(`SELECT COUNT(*) n FROM mna_analyse_beoordeling WHERE traject_id='${V}'`)[0].n === 0); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
