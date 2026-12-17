// KVM-045: volledige keten in een echte browser tegen een LOKALE kopie van de backend (wrangler dev --local: eigen lokale
// database en documentopslag, geen verzending, geen kosten). Begeleider verstrekt → ontvanger vraagt code aan → bekijkt →
// downloadt → begeleider ziet het logboek, verlengt en trekt in. Raakt staging en productie niet: elk verzoek aan een
// andere host dan localhost laat de test falen. Starten: zie tests/LOKALE-TESTOMGEVING.md.
// Draaien: KVM_LOKAAL=http://localhost:8790 KVM_LOKAAL_ADMIN=<synthetische sleutel> KVM_LOKAAL_D1=<map> KVM_BE_DIR=<backendmap> node tests/kvm045-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8803, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sha = (t) => createHash('sha256').update(t).digest('hex'), ts = Date.now();
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 400) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, o = {}) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', ...(o.admin ? { 'x-admin-key': A } : {}), ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); let extern = [], fouten = [];
const nieuwePagina = async (opt = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, ...opt }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.href.startsWith('https://koersvoormorgen.nl/fonts/')) return r.abort(); // lettertypen van de documentopmaak, geen gegevens
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers(), origin: 'http://localhost:8799' }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  return p;
};
const foto = async (p, n) => { if (UIT) await p.screenshot({ path: path.join(UIT, n + '.png'), fullPage: true }); };
try {
  // Een lege database mist kolommen die in bestaande omgevingen bij eerste gebruik zijn toegevoegd.
  for (const k of ['teaser_tekst', 'verkoopmemorandum_tekst', 'verkoopmemorandum_status']) { try { sql('ALTER TABLE mna_trajecten ADD COLUMN ' + k + ' TEXT'); } catch (e) { if (!/duplicate column/i.test(e.message)) throw e; } }
  // ── Voorbereiding: fictief traject, kandidaat met NDA-bewijs, definitief memorandum ──
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Verstrekking ' + ts + ' BV', contact_naam: 'Synth Opdrachtgever', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  const V = c.code, T = c.tussen_code, BH = { 'x-tussen-key': T }; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  for (const x of [T, c.koper_code, c.verkoper_inlogcode || V]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  const vok = await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } }); ck('verwerkersovereenkomst vastgelegd', vok.json.ok, JSON.stringify(vok));
  const fd = new FormData(); fd.append('file', new Blob(['%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n'], { type: 'application/pdf' }), 'nda-alfa-getekend.pdf');
  const up = await (await fetch(L + '/mna/document/upload?code=' + V + '&fase_id=juridisch&alleen_bewijsstuk=true', { method: 'POST', body: fd, headers: BH })).json(); ck('NDA-bewijs in het dossier', up.ok && up.doc_id, JSON.stringify(up));
  const B = (p, b) => api('POST', p, { headers: BH, body: { code: T, ...b } });
  const k = (await B('/mna/kandidaten/toevoegen', { naam: 'Synth Alfa', plaats: 'Utrecht', contact_naam: 'Anna Alfa', email: 'anna@alfa.invalid', idem: 'a' + ts })).json.kandidaat; if (!k) throw new Error('kandidaat: ' + JSON.stringify(await B('/mna/kandidaten/toevoegen', { naam: 'x', email: 'x@alfa.invalid', idem: 'b' + ts })) + JSON.stringify(vok.json));
  let rev = k.rev; for (const [g, e] of [['teaser_verstuurd'], ['interesse'], ['nda_getekend', { doc_id: up.doc_id }]]) { const r = await B('/mna/kandidaten/registreer', { kandidaat_id: k.id, gebeurtenis: g, rev, ...(e || {}) }); rev = (r.json.kandidaat || {}).rev; }
  const IM = '# Informatiememorandum\n\n## Profiel van de onderneming\n\nEen volledig fictieve onderneming, alleen voor deze test.\n\n## Markt en positie\n\nDe onderneming bedient fictieve klanten in een fictieve regio.';
  sql(`UPDATE mna_trajecten SET verkoopmemorandum_tekst='${IM}', verkoopmemorandum_status='definitief' WHERE id='${V}'`);
  sql(`INSERT INTO mna_wijzigingen (id, traject_id, type, rol, auteur_naam, nieuwe_waarde, created_at) VALUES ('w${ts}','${V}','verkoopmemorandum_definitief','begeleider','Synth Begeleider','${JSON.stringify({ schema: 'verkoopmemorandum-lifecycle/1', definitief_versie: 2, tekst_sha256: sha(IM) })}',${ts})`);

  // ── Begeleider verstrekt vanuit het scherm ──
  const p = await nieuwePagina(); await p.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING));
  await p.fill('#l-code', T); await p.click('#l-btn'); await p.waitForFunction(() => typeof S !== 'undefined' && S.screen === 'begeleider', null, { timeout: 30000 });
  await p.waitForFunction(() => typeof KD !== 'undefined' && KD.data && typeof kdOpen === 'function'); await p.evaluate(() => kdOpen('bg-tab-longlist'));
  await p.getByRole('button', { name: 'IM verstrekken' }).click();
  const f = p.locator('[data-testid=kv-form]'); await f.waitFor();
  ck('formulier vooraf ingevuld met contactpersoon en strenge standaard', await f.locator('[name=ontvanger_email]').inputValue() === 'anna@alfa.invalid' && await f.locator('[name=watermerk]').isChecked() && !(await f.locator('[name=download]').isChecked()) && !(await f.locator('[name=bevestigd]').isChecked()));
  await f.locator('[name=download]').check(); await f.locator('[name=ontvanger_email]').fill('iemand@elders.invalid'); await f.locator('[name=bevestigd]').check(); await foto(p, '1-formulier');
  await f.locator('button[type=submit]').click(); await p.locator('#kd-paneel .kd-rood-bg').waitFor();
  ck('ander domein geweigerd; ingevulde gegevens blijven staan, opnieuw bevestigen', /domein/.test(await p.locator('#kd-paneel .kd-rood-bg').innerText()) && await f.locator('[name=download]').isChecked() && !(await f.locator('[name=bevestigd]').isChecked()));
  await f.locator('[name=ontvanger_email]').fill('anna@alfa.invalid'); await f.locator('[name=bevestigd]').check(); await f.locator('button[type=submit]').click();
  const rij = p.locator('[data-kv-rij]').first(); await rij.waitFor(); ck('register toont de verstrekking', /Informatiememorandum[\s\S]*versie 2[\s\S]*Synth Alfa[\s\S]*anna@alfa\.invalid[\s\S]*Toegang actief[\s\S]*nda-alfa-getekend\.pdf[\s\S]*Nog niet bekeken/.test(await rij.innerText()), await rij.innerText());
  await foto(p, '2-register'); ck('geen horizontale scroll op desktop', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));

  // ── Ontvanger: link met bekend token (de echte link gaat alleen per mail en is nergens leesbaar opgeslagen) ──
  const tok = randomBytes(32).toString('hex'); sql(`UPDATE mna_kandidaat_uitnodiging SET token_hash='${sha(tok)}' WHERE traject_id='${V}' AND soort='im'`);
  const vs = sql(`SELECT id FROM mna_kandidaat_verstrekking WHERE traject_id='${V}' AND soort='im'`)[0].id;
  const o = await nieuwePagina(); await o.goto(FE + '/kandidaat.html?t=' + tok); await o.locator('#im-code').waitFor();
  ck('pagina vóór de code: geen bedrijfsnaam, adres afgeschermd, link uit de adresbalk', !/Synth Verstrekking|Anna/.test(await o.locator('#kd').innerText()) && /a\*\*\*@alfa\.invalid/.test(await o.locator('#kd').innerText()) && !o.url().includes(tok)); await foto(o, '3-ontvanger-start');
  await o.click('#im-code'); await o.locator('#im-form').waitFor();
  sql(`UPDATE mna_kandidaat_verstrekking SET code_hash='${sha('kvm-im-code:' + vs + ':135790')}' WHERE id='${vs}'`);
  await o.fill('#im-form input', '000001'); await o.click('#im-form button[type=submit]'); await o.locator('#kd-m.kd-fout').waitFor(); ck('foute code geeft een duidelijke melding', /klopt niet/.test(await o.locator('#kd-m').innerText()));
  await o.fill('#im-form input', '135 790'); await o.click('#im-form button[type=submit]'); await o.locator('#im-open').waitFor(); await o.click('#im-open');
  const doc = o.frameLocator('iframe.kd-doc'); await doc.locator('body').waitFor(); const dt = await doc.locator('body').innerText();
  ck('document leesbaar met watermerk op naam', /fictieve onderneming/.test(dt) && await doc.locator('.kvm-wm').count() === 1 && decodeURIComponent(await doc.locator('style').last().innerText()).includes('Anna Alfa'), dt.slice(0, 200)); await foto(o, '4-ontvanger-document');
  const [dl] = await Promise.all([o.waitForEvent('download', { timeout: 60000 }), o.click('#im-pdf')]); const pdf = fs.readFileSync(await dl.path());
  ck('pdf gedownload (' + pdf.length + ' bytes)', pdf.subarray(0, 5).toString() === '%PDF-' && pdf.length > 5000); if (UIT) fs.writeFileSync(path.join(UIT, 'im.pdf'), pdf);
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await mob.goto(FE + '/kandidaat.html?t=' + tok); await mob.locator('#im-code').waitFor(); ck('ontvangerpagina past op een telefoon', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)); await foto(mob, '5-telefoon');

  // ── Begeleider: logboek, verlengen, intrekken ──
  await p.click('[data-kd-tab=shortlist]'); await p.click('[data-kd-tab=verstrekkingen]'); await p.waitForFunction(() => /1 keer bekeken/.test(document.querySelector('[data-kv-rij]').innerText));
  ck('begeleider ziet inzage en download', /1 keer bekeken, 1 keer gedownload/.test(await rij.innerText()));
  await rij.getByRole('button', { name: 'Logboek' }).click(); const log = p.locator('[data-testid=kv-log]'); await log.waitFor(); ck('logboek: alle gebeurtenissen op naam', /gedownload · Anna Alfa[\s\S]*ingezien · Anna Alfa[\s\S]*onjuiste code[\s\S]*code aangevraagd[\s\S]*verstrekt · /.test(await log.innerText()), await log.innerText()); await foto(p, '6-logboek');
  await rij.getByRole('button', { name: 'Verlengen' }).click(); await p.fill('#kv-dagen', '60'); await p.click('[data-kv=verleng-ja]'); await p.locator('#kd-paneel .kd-groen-bg', { hasText: 'verlengd' }).waitFor(); ck('verlengen bevestigd', true);
  await rij.getByRole('button', { name: 'Intrekken' }).click(); await p.fill('#kv-reden', 'proces gestopt'); await p.click('[data-kv=intrek-ja]'); await p.waitForFunction(() => /Ingetrokken[\s\S]*proces gestopt/.test(document.querySelector('[data-kv-rij]').innerText)); ck('intrekken zichtbaar met reden', true);
  await o.goto(FE + '/kandidaat.html?t=' + tok); await o.locator('#kd .kd-fout').waitFor(); ck('link van de ontvanger is direct dicht', /ongeldig of verlopen/.test(await o.locator('#kd').innerText()));
  const kop = await nieuwePagina(); await kop.goto(FE + '/mna.html?worker=' + encodeURIComponent(STAGING)); await kop.fill('#l-code', c.koper_code); await kop.click('#l-btn'); await kop.waitForFunction(() => typeof S !== 'undefined' && S.rol === 'koper', null, { timeout: 30000 }); ck('koper ziet geen verstrekregister', await kop.locator('[data-kd-tab=verstrekkingen]').count() === 0);
  const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); const over = sql(`SELECT (SELECT COUNT(*) FROM mna_kandidaat_verstrekking WHERE traject_id='${V}') + (SELECT COUNT(*) FROM mna_kandidaat_verstrekking_log WHERE traject_id='${V}') AS n`)[0].n; ck('traject verwijderen ruimt register en logboek op', weg.status === 200 && over === 0, weg.status + ' ' + over);
  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const c of browser.contexts()) for (const x of c.pages()) { console.log('SCHERM: ' + (await x.locator('#kd-paneel, #kd').first().innerText().catch(() => '-')).slice(0, 600)); await foto(x, 'fout'); } console.log(fouten.join('|')); }
finally { await browser.close(); server.kill(); }
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
