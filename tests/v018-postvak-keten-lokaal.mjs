// V-20261219-018: MARILYN Postvak in een echte browser tegen een LOKALE backend. 55 technische bewakingsberichten (zoals in de melding van Marcel)
// + echte berichten staan in de lokale database; de standaardweergave toont alleen echte berichten, de badge telt alleen die, het technisch
// archief bewaart de rest, en nieuwe routinemeldingen geven geen ongelezen bericht. Raakt staging en productie niet, verstuurt niets.
import { chromium } from 'playwright';
import { spawnSync, spawn } from 'node:child_process';
import path from 'node:path';
const L = process.env.KVM_LOKAAL || '', A = process.env.KVM_LOKAAL_ADMIN, D1 = process.env.KVM_LOKAAL_D1, BE = process.env.KVM_BE_DIR, UIT = process.env.KVM_UIT || '';
if (!/^http:\/\/localhost:\d+$/.test(L) || !A || !D1 || !BE) { console.error('WEIGERT: alleen tegen een lokale backend (scripts/lokaal.sh keten).'); process.exit(2); }
const STAGING = 'https://kantoorinzicht-staging.marcel-bisschops.workers.dev', POORT = 8806, FE = 'http://localhost:' + POORT, ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let goed = 0, mis = 0; const ck = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || x === undefined ? '' : ' (' + String(x).slice(0, 300) + ')')); ok ? goed++ : mis++; };
const api = async (m, p, body) => { const r = await fetch(L + p, { method: m, headers: { 'Content-Type': 'application/json', 'x-admin-key': A }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, json: await r.json().catch(() => ({})) }; };
const sql = (q) => { const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'kantoorinzicht-staging', '--env=staging', '--local', '--persist-to', D1, '--json', '--command', q], { cwd: BE, encoding: 'utf8' }); if (r.status !== 0) throw new Error('lokale database: ' + (r.stderr || r.stdout).slice(0, 300)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('[')))[0].results; };
const server = spawn(process.execPath, ['tests/statische-server.mjs', String(POORT)], { cwd: ROOT, stdio: 'ignore' });
const browser = await chromium.launch(); const extern = [], fouten = [];
try {
  await api('GET', '/mna/admin/postvak');   // zorgt dat het schema bestaat
  sql('DELETE FROM platform_postvak');
  const ins = (cat, ond, gel) => sql(`INSERT INTO platform_postvak (ts,categorie,onderwerp,ontvanger,body_html,gelezen) VALUES (${Date.now()},'${cat}','${ond}','marcel@bisschopsfinancing.nl','<pre>fictief</pre>',${gel})`);
  for (let i = 0; i < 30; i++) ins('bewaking', '[KVM HOOG] dead-letter-V-20261221-0' + (90 + i % 4), 0);
  for (let i = 0; i < 15; i++) ins('bewaking', '[KVM HOOG] uitvoering-wacht-221-0' + (95 + i % 3), 0);
  for (let i = 0; i < 10; i++) ins('bewaking', '[KVM HERSTELD] uitvoering-wacht-221-0' + (96 + i % 2), 0);
  ins('bewaking', '[KVM KRITIEK] Regie Engine uitgevallen', 0); ins('lead', 'Nieuwe leadaanvraag', 0); ins('proefaanvraag', 'Nieuwe proefaanvraag', 0);
  ck('uitgangssituatie: 58 berichten, allemaal ongelezen', sql('SELECT COUNT(*) n FROM platform_postvak WHERE gelezen=0')[0].n === 58);

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage();
  p.on('pageerror', (e) => fouten.push(String(e))); p.setDefaultTimeout(20000); p.on('dialog', (d) => d.accept());
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.protocol === 'data:' || u.protocol === 'blob:' || u.origin === FE) return r.continue();
    if (u.origin !== STAGING) { extern.push(u.origin); return r.abort(); }
    const q = r.request(), h = { ...q.headers() }; delete h.host;
    const a = await fetch(L + u.pathname + u.search, { method: q.method(), headers: h, body: ['GET', 'HEAD'].includes(q.method()) ? undefined : q.postDataBuffer() });
    const kop = Object.fromEntries(a.headers); delete kop['content-encoding']; delete kop['content-length']; kop['access-control-allow-origin'] = FE;
    return r.fulfill({ status: a.status, headers: kop, body: Buffer.from(await a.arrayBuffer()) });
  });
  await p.goto(FE + '/marilyn.html?worker=' + encodeURIComponent(STAGING));
  await p.waitForFunction(() => typeof startMetSleutel === 'function');
  ck('inloggen met de lokale beheersleutel (noodtoegang)', await p.evaluate((k) => startMetSleutel(k), A));
  await p.locator('#t-postvak').click({ timeout: 20000 }).catch(async () => { await p.evaluate(() => { activeTab = 'postvak'; renderDashboard(); }); });
  await p.waitForSelector('.pv-row');
  const rij = async () => (await p.locator('.pv-row').allTextContents()).map((t) => t.replace(/\s+/g, ' '));
  let r = await rij();
  ck('standaardweergave: alleen de 3 echte berichten (geen 55 technische)', r.length === 3 && !r.some((t) => /dead-letter|uitvoering-wacht/.test(t)), r.length);
  ck('echte uitval en zakelijke berichten zichtbaar', r.some((t) => /Regie Engine uitgevallen/.test(t)) && r.some((t) => /leadaanvraag/.test(t)) && r.some((t) => /proefaanvraag/.test(t)));
  const kop = await p.locator('#pv-w-technisch').innerText();
  ck('knop Technisch archief toont 55', /\(55/.test(kop), kop);
  const badge = await p.locator('#t-postvak').innerText().catch(() => '');
  ck('menubadge telt alleen standaard (3), niet 58', /3/.test(badge) && !/58|55/.test(badge), badge);
  await p.screenshot({ path: path.join(UIT || '/tmp', 'postvak-standaard.png') }).catch(() => {});

  await p.locator('#pv-w-technisch').click(); await p.waitForSelector('.pv-row');
  r = await rij(); ck('technisch archief: 55 berichten, alleen technisch', r.length === 55 && r.every((t) => /dead-letter|uitvoering-wacht/.test(t)), r.length);
  ck('in het archief geen "Postvak legen" en geen "Alles als gelezen"', (await p.locator('#pv-legen').count()) === 0 && (await p.locator('#pv-alles-gelezen').count()) === 0);
  await p.screenshot({ path: path.join(UIT || '/tmp', 'postvak-technisch.png') }).catch(() => {});

  await p.locator('#pv-w-standaard').click(); await p.waitForSelector('#pv-alles-gelezen');
  await p.locator('#pv-alles-gelezen').click(); await p.waitForFunction(() => document.getElementById('pv-alles-gelezen').disabled);
  ck('Alles als gelezen in standaard: technisch archief blijft ongelezen', sql("SELECT COUNT(*) n FROM platform_postvak WHERE gelezen=0 AND onderwerp LIKE '%dead-letter%' OR onderwerp LIKE '%uitvoering-wacht%'")[0].n === 55 && sql('SELECT COUNT(*) n FROM platform_postvak WHERE gelezen=0')[0].n === 55);
  ck('niets verwijderd', sql('SELECT COUNT(*) n FROM platform_postvak')[0].n === 58);

  // nieuwe meldingen via de echte route: routine => archief, geen mail/ongelezen; echt signaal => ongelezen in standaard
  let a = await api('POST', '/admin/bewaking/melding', { sleutel: 'dead-letter-V-20261221-777', ernst: 'hoog', tekst: 'fictief routine' });
  ck('routinemelding: technisch, geen mail', a.status === 200 && a.json.technisch === true && a.json.mail && a.json.mail.verstuurd === false, JSON.stringify(a.json));
  a = await api('POST', '/admin/bewaking/melding', { sleutel: 'preflight-netwerk', ernst: 'hoog', tekst: 'fictief echt signaal' });
  ck('echt signaal: niet als technisch behandeld', a.status === 200 && !a.json.technisch, JSON.stringify(a.json));
  await p.locator('#pv-w-technisch').click(); await p.locator('#pv-w-standaard').click(); await p.waitForSelector('.pv-row');
  r = await rij(); ck('standaard blijft 3 berichten: de routinemelding is er niet bij (echt-signaalpad met mail: zie tests/v018-meldingsruis.mjs; lokaal is er geen mailsleutel)', r.length === 3 && !r.some((t) => /dead-letter-V-20261221-777/.test(t)), r.length);
  await p.locator('#pv-w-technisch').click(); await p.waitForSelector('.pv-row'); r = await rij();
  ck('technisch archief heeft de nieuwe routinemelding erbij (56)', r.length === 56 && r.some((t) => /dead-letter-V-20261221-777/.test(t)), r.length);
  ck('geen externe verzoeken, geen scriptfouten', extern.length === 0 && fouten.length === 0, JSON.stringify({ extern, fouten }));
} catch (e) { ck('keten zonder uitzondering', false, e && e.message); }
await browser.close(); server.kill();
console.log(`\n${goed} geslaagd, ${mis} mislukt`); process.exit(mis ? 1 : 0);
