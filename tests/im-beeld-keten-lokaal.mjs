// IM-beeld (foto uploaden en bewerken) in het scherm, echte browser tegen een LOKALE backend. Uitsluitend synthetisch; geen mail, geen AI.
// backend (wrangler dev --local, eigen lokale database, geen verzending, geen AI, geen kosten).
// Begeleider: IM ter goedkeuring aanbieden zonder e-mail aan de verkoper, buiten het platform ontvangen akkoord registreren
// met bewijsstuk, daarna definitief vaststellen; een per brief ontvangen bod registreren. Verkoper ziet dat het akkoord door
// de adviseur is geregistreerd. Elk verzoek buiten localhost laat de test falen.
// Draaien: bash scripts/lokaal.sh keten tests/im-beeld-keten-lokaal.mjs
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
import zlib from 'node:zlib';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend; zet KVM_LOKAAL, KVM_LOKAAL_ADMIN, KVM_LOKAAL_D1 en KVM_BE_DIR'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8807, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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
// Synthetische PNG (kleurverloop), zonder externe bestanden.
const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const png = (w, h, kleur) => { const rij = Buffer.alloc(1 + w * 3), rows = []; for (let y = 0; y < h; y++) { rij[0] = 0; for (let x = 0; x < w; x++) { rij[1 + x * 3] = (kleur[0] + x) & 255; rij[2 + x * 3] = (kleur[1] + y) & 255; rij[3 + x * 3] = kleur[2]; } rows.push(Buffer.from(rij)); } const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]); };
const P1 = png(640, 400, [20, 90, 60]), P2 = png(320, 200, [200, 40, 90]);
const rijen = () => sql(`SELECT id, categorie, herkomst, bijschrift, volgorde, im_toegestaan, cover, focus_x, focus_y, rechten_bevestigd, bron, licentie, rev FROM mna_im_beeld WHERE traject_id='${V}' ORDER BY volgorde, created_at`);
const meld = (p) => p.evaluate(() => (IMB.melding && IMB.melding.tekst) || '');
const klaar = (p) => p.waitForFunction(() => !IMB.bezig && IMB.status === 'ok' && Object.values(IMB.thumbs).every((u) => u !== 'laden'), null, { timeout: 30000 });
const naarFase = async (p) => { await p.evaluate(() => { S.screen = 'main'; S.fase = FASES.findIndex((f) => f.id === 'strategisch'); renderApp(); }); await p.locator('#imb-panel').waitFor({ timeout: 30000 }); await klaar(p); };
const upload = async (p, buf, naam, o) => {
  await p.waitForFunction(() => !IMB.bezig && IMB.status === 'ok' && Object.values(IMB.thumbs).every((u) => u !== 'laden'), null, { timeout: 30000 }); // miniaturen laden zet het formulier terug: eerst rust
  await p.locator('#imb-bestand').setInputFiles({ name: naam, mimeType: 'image/png', buffer: buf });
  await p.selectOption('#imb-cat', o.cat); await p.selectOption('#imb-herk', o.herk); await p.fill('#imb-bijschrift', o.bijschrift || '');
  if (o.herk === 'eigen') { if (o.rechten) await p.locator('#imb-rechten').check(); } else { await p.fill('#imb-bron', o.bron || ''); await p.fill('#imb-licentie', o.licentie || ''); }
  const n0 = await p.evaluate(() => { IMB.melding = null; return IMB.data.beelden.length; });
  await p.getByRole('button', { name: 'Foto uploaden' }).click();
  await p.waitForFunction((n) => !IMB.bezig && (IMB.melding && IMB.melding.soort === 'fout' || IMB.data.beelden.length > n), n0, { timeout: 30000 });
};
try {
  const c = (await api('POST', '/mna/create', { admin: true, body: { kantoor_naam: 'Synth Beeld ' + ts + ' BV', contact_naam: 'Synth Verkoper', sector: 'accountancy', traject_type: 'Verkoop', contact_email: 'v' + ts + '@lokaal.invalid' } })).json;
  V = c.code; const T = c.tussen_code, VK = c.verkoper_inlogcode || V; ck('traject aangemaakt in de lokale omgeving', !!V && !!T, JSON.stringify(c));
  sql(`UPDATE mna_trajecten SET begeleider_naam='Synth Begeleider' WHERE id='${V}'`);
  for (const x of [T, c.koper_code, VK]) await api('POST', '/mna/platformvoorwaarden/accepteren', { body: { code: x } });
  await api('POST', '/mna/vok/teken', { body: { code: T, naam: 'Synth Begeleider', versie: '1.8', email: 'b@lokaal.invalid' } });

  // ── Adviseur (begeleider) uploadt en bewerkt ──
  const p = await nieuwePagina(); await login(p, T, 'tussenpersoon'); await naarFase(p);
  ck('beeldpaneel zichtbaar met lege-stand-tekst (beeldloze opmaak)', /Nog geen beeldmateriaal/.test(await p.locator('#imb-panel').innerText()));
  await foto(p, '1-leeg');
  await upload(p, P1, 'synth-pand.png', { cat: 'pand', herk: 'eigen', rechten: false, bijschrift: 'Voorgevel van het kantoor' });
  let r = rijen();
  ck('upload eigen foto zonder rechtenbevestiging: opgeslagen, maar nog niet in het IM', r.length === 1 && r[0].rechten_bevestigd === 0 && r[0].im_toegestaan === 0 && /Nog niet in het IM/.test(await p.locator('#imb-panel').innerText()), JSON.stringify(r));
  await p.waitForFunction(() => Object.values(IMB.thumbs).some((u) => /^blob:/.test(u)), null, { timeout: 20000 });
  ck('miniatuur geladen via de geauthenticeerde route (echte beeldbytes)', await p.evaluate(async () => { const img = document.querySelector('#imb-panel img'); return !!img && img.complete && img.naturalWidth > 0; }));
  const db1 = sql(`SELECT d.bestand_type, d.bestand_grootte FROM mna_im_beeld b JOIN mna_documenten d ON d.id=b.document_id WHERE b.traject_id='${V}'`)[0];
  ck('bestand in het dossier opgeslagen als jpeg (verkleind in de browser)', db1 && db1.bestand_type === 'image/jpeg' && db1.bestand_grootte > 0, JSON.stringify(db1));
  await upload(p, P2, 'synth-sfeer.png', { cat: 'regio', herk: 'sfeer', bijschrift: 'Stadsgezicht', bron: '', licentie: '' });
  ck('sfeerbeeld zonder bron en licentie: duidelijk geweigerd, niets opgeslagen', /bron en de licentie/.test(await meld(p)) && rijen().length === 1, await meld(p));
  await upload(p, P2, 'synth-sfeer.png', { cat: 'regio', herk: 'sfeer', bijschrift: 'Stadsgezicht', bron: 'Synth Beeldbank', licentie: 'Synth-licentie' });
  r = rijen(); ck('sfeerbeeld met bron en licentie opgeslagen', r.length === 2 && r[1].herkomst === 'sfeer' && r[1].bron === 'Synth Beeldbank', await meld(p) + ' ' + JSON.stringify(r).slice(0, 120));
  await upload(p, P2, 'synth-cijfers.png', { cat: 'team', herk: 'eigen', rechten: true, bijschrift: 'Omzet 4.250.000 euro' });
  ck('bijschrift met niet-herleidbaar bedrag wordt geweigerd (feitencontrole)', /cijfers die niet herleidbaar/.test(await meld(p)) && rijen().length === 2, await meld(p));
  await foto(p, '2-twee-beelden');

  // Bewerken: rechten, opnemen, cover, focus, volgorde, bijschrift
  const kaart = (i) => p.locator('#imb-panel [data-id]').filter({ has: p.locator('[data-veld=bijschrift]') }).nth(0);
  const id1 = r[0].id, id2 = r[1].id;
  const veld = (id, v) => p.locator(`[data-id="${id}"][data-veld="${v}"]`);
  await veld(id1, 'rechten_bevestigd').check(); await klaar(p);
  await veld(id1, 'im_toegestaan').check(); await klaar(p);
  await veld(id1, 'cover').check(); await klaar(p);
  r = rijen(); ck('rechten bevestigd + opnemen + cover: beeld mag in het IM (database)', r[0].rechten_bevestigd === 1 && r[0].im_toegestaan === 1 && r[0].cover === 1, JSON.stringify(r[0]));
  ck('scherm toont "Wordt in het IM opgenomen"', /Wordt in het IM opgenomen/.test(await p.locator('#imb-panel').innerText()));
  await veld(id2, 'im_toegestaan').check(); await klaar(p);
  await veld(id2, 'cover').check(); await klaar(p);
  r = rijen(); ck('één cover per traject: nieuwe cover zet de oude uit', r.filter((x) => x.cover === 1).length === 1 && r.find((x) => x.id === id2).cover === 1, JSON.stringify(r.map((x) => [x.id, x.cover])));
  await veld(id2, 'focus_x').fill('20'); await veld(id2, 'focus_x').dispatchEvent('change'); await klaar(p);
  await veld(id2, 'bijschrift').fill('Stadsgezicht centrum'); await veld(id2, 'bijschrift').dispatchEvent('change'); await klaar(p);
  r = rijen(); ck('focuspunt en bijschrift opgeslagen', r.find((x) => x.id === id2).focus_x === 20 && r.find((x) => x.id === id2).bijschrift === 'Stadsgezicht centrum', JSON.stringify(r.find((x) => x.id === id2)));
  await veld(id2, 'cover').uncheck(); await klaar(p); // de cover staat altijd bovenaan; voor de volgorde-test eerst uit
  const voor = rijen().map((x) => x.id);
  await p.locator(`button[data-id="${id2}"]`).filter({ hasText: '\u2191' }).click(); await klaar(p);
  const na = rijen().map((x) => x.id);
  ck('volgorde aangepast (tweede beeld staat nu eerst)', voor[0] === id1 && na[0] === id2, voor.join(',') + ' -> ' + na.join(','));
  ck('onderschrift van het sfeerbeeld benoemt dat het geen foto van de onderneming is', /Sfeerbeeld, geen foto van de onderneming/.test(await p.locator('#imb-panel').innerText()));
  await foto(p, '3-bewerkt');
  // Verwijderen (confirm wordt geaccepteerd)
  await p.locator(`button[data-id="${id2}"]`).filter({ hasText: 'Uit IM-overzicht' }).click(); await klaar(p);
  ck('beeld uit het overzicht gehaald; bestand blijft in het dossier', rijen().length === 1 && sql(`SELECT COUNT(*) n FROM mna_documenten WHERE traject_id='${V}' AND bestand_naam LIKE 'synth-sfeer.%'`)[0].n === 1);

  // ── Definitief memorandum: beeldset ligt vast ──
  sql(`UPDATE mna_trajecten SET verkoopmemorandum_status='definitief' WHERE id='${V}'`);
  await p.evaluate(() => { IMB.status = 'idle'; renderApp(); }); await p.locator('#imb-panel').waitFor(); await klaar(p);
  await upload(p, P2, 'synth-na-definitief.png', { cat: 'pand', herk: 'eigen', rechten: true });
  ck('na definitief vaststellen: upload geweigerd met duidelijke melding', /definitief vastgesteld/.test(await meld(p)) && rijen().length === 1, await meld(p));
  sql(`UPDATE mna_trajecten SET verkoopmemorandum_status='bewerkt' WHERE id='${V}'`);

  // ── Verkoper: mag uploaden, niet beslissen ──
  const v = await nieuwePagina(); await login(v, VK, 'verkoper'); await naarFase(v);
  ck('verkoper ziet geen begeleiderscontroles (opnemen, cover, volgorde, verwijderen)', (await v.locator('#imb-panel [data-veld=im_toegestaan]').count()) === 0 && (await v.locator('#imb-panel button', { hasText: 'Uit IM-overzicht' }).count()) === 0);
  await upload(v, P2, 'synth-verkoper.png', { cat: 'team', herk: 'eigen', rechten: true, bijschrift: 'Het team' });
  r = rijen(); const vr = r.find((x) => x.categorie === 'team');
  ck('verkoper kan een foto aanleveren; begeleider beslist nog over opname', !!vr && vr.im_toegestaan === 0 && vr.rechten_bevestigd === 1, JSON.stringify(vr));
  const tokV = await v.evaluate(() => finHeaders());
  const zelf = await fetch(L + '/mna/im-beeld/bewerk', { method: 'POST', headers: { 'Content-Type': 'application/json', ...tokV }, body: JSON.stringify({ code: VK, id: vr.id, rev: vr.rev, im_toegestaan: true }) });
  ck('verkoper kan zichzelf niet laten opnemen (403) en kan niet verwijderen (403)', zelf.status === 403 && (await fetch(L + '/mna/im-beeld/verwijder', { method: 'POST', headers: { 'Content-Type': 'application/json', ...tokV }, body: JSON.stringify({ code: VK, id: vr.id, rev: vr.rev }) })).status === 403, zelf.status);
  await foto(v, '4-verkoper');
  // Koper ziet geen beeldpaneel / krijgt geen toegang
  const kop = await fetch(L + '/mna/im-beeld?code=' + c.koper_code);
  ck('koper krijgt geen toegang tot het beeldmateriaal (403)', kop.status === 403, kop.status);

  // ── Mobiel ──
  const mob = await nieuwePagina({ viewport: { width: 390, height: 844 } }); await login(mob, T, 'tussenpersoon'); await naarFase(mob);
  ck('mobiel 390 px: beeldpaneel zonder horizontaal scrollen', await mob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await foto(mob, '5-mobiel');
  ck('geen paginafouten', fouten.length === 0, fouten.join(' | ')); ck('geen verzoek buiten de lokale omgeving', extern.length === 0, [...new Set(extern)].join(' '));
} catch (e) { ck('keten', false, e && e.stack); for (const cx of browser.contexts()) for (const x of cx.pages()) await foto(x, 'fout'); }
finally {
  if (V) { const weg = await fetch(L + '/admin/delete/mna/' + V, { method: 'POST', headers: { 'x-admin-key': A } }); ck('testtraject verwijderd', weg.ok, weg.status + ' ' + (await weg.text()).slice(0, 300)); ck('beeldrijen mee verwijderd', sql(`SELECT COUNT(*) n FROM mna_im_beeld WHERE traject_id='${V}'`)[0].n === 0); }
  await browser.close(); server.kill();
}
console.log((mis ? '❌ ' : '✅ ') + goed + '/' + (goed + mis)); process.exit(mis ? 1 : 0);
