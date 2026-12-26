// Scanrapport, scans en terugbelverzoeken in marilyn: invoer van een anonieme bezoeker mag nooit als HTML worden uitgevoerd.
// Lokaal en zonder netwerk: elk verzoek wordt onderschept. Draaien: node tests/marilyn-scanrapport-xss.mjs [pad-naar-marilyn.html]
import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
const bestand = process.argv[2] || path.join(import.meta.dirname, '..', 'marilyn.html');
const gif = '<img src=x onerror="window.__xss=(window.__xss||0)+1">';
const aanval = {
  id: 'r1', created_at: 1, kantoor_naam: 'TEST ' + gif, regio: gif, ambitie: gif, omzet: gif, top_scenario: gif + ' x',
  overall: gif,
  rapport_tekst: '## Kop ' + gif + '\n\n**vet ' + gif + '**\n\n' + gif + '\n\n<script>window.__xss=99</script>\n\n<svg onload="window.__xss=98"></svg>\n\n<p onmouseover="window.__xss=97">x</p>',
};
const gewoon = { id: 'r2', created_at: 1, kantoor_naam: 'TEST Jansen', overall: 72, rapport_tekst: '## Samenvatting\n\nTekst met **nadruk** en 3 < 5 & meer.\n\nTweede alinea.' };
const b = await chromium.launch();
const p = await b.newPage();
p.on('pageerror', (e) => console.log('paginafout:', e.message.slice(0, 120)));
const buiten = [];
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
const vijandig = 'Tekst ' + gif + ' </textarea>' + gif + '\n\n## Kop ' + gif;
await p.context().route('**/*', (r) => {
  const u = new URL(r.request().url());
  if (/genereer/.test(u.pathname)) return r.fulfill({ json: { ok: true, tekst: vijandig }, headers: cors });
  if (/T1/.test(u.pathname + u.search) && u.hostname !== 'test.localhost') return r.fulfill({ json: { traject: { id: 'T1', kantoor_naam: 'TEST ' + gif, contact_naam: gif, contact_email: gif, status: 'actief', sector: 'mkb', traject_type: 'Verkoop', created_at: 1 }, data: [], fases: [], documenten: [], logboek: [], gesprekken: [] }, headers: cors });
  if (u.pathname.endsWith('/marilyn.html')) return r.fulfill({ contentType: 'text/html', body: readFileSync(bestand, 'utf8') });
  if (u.pathname.includes('/admin/rapport/')) return r.fulfill({ json: u.pathname.endsWith('r2') ? gewoon : aanval, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
  if (u.hostname !== 'test.localhost') { buiten.push(u.hostname); return r.abort(); }
  const eigen = path.join(import.meta.dirname, '..', path.normalize(u.pathname));
  return existsSync(eigen) && /\.(js|css)$/.test(eigen) ? r.fulfill({ path: eigen }) : r.abort();
});
await p.goto('http://test.localhost/marilyn.html');
await p.waitForFunction(() => typeof renderRapportenTab === 'function' && typeof leesRapport === 'function');
let fout = 0;
const meld = (naam, ok) => { console.log((ok ? 'PASS ' : 'FAIL ') + naam); if (!ok) fout++; };
const toets = async () => { await p.waitForTimeout(600); return p.evaluate(() => window.__xss || 0); };
await p.evaluate((r) => { window.__xss = 0; rapporten = [r]; const el = document.createElement('div'); el.id = 'proef'; document.body.appendChild(el); renderRapportenTab(el); }, aanval);
meld('lijst: niets uitgevoerd', (await toets()) === 0);
meld('lijst: geen ingevoegde elementen', (await p.locator('#proef img, #proef svg[onload], #proef script').count()) === 0);
await p.evaluate(() => leesRapport('r1')); await p.locator('#rapp-body h3').first().waitFor();
meld('rapport: niets uitgevoerd', (await toets()) === 0);
meld('rapport: geen ingevoegde elementen', (await p.locator('#rapp-body img, #rapp-body svg, #rapp-body script, #rapp-body [onmouseover]').count()) === 0);
meld('rapport: invoer leesbaar als tekst', (await p.locator('#rapp-body').innerText()).includes('onerror='));
await p.locator('#rapp-sluit').click();
await p.evaluate(() => leesRapport('r2')); await p.locator('#rapp-body h3').first().waitFor();
const html = await p.locator('#rapp-body').innerHTML(), tekst = await p.locator('#rapp-body').innerText();
meld('gewoon rapport: kop, nadruk en alinea behouden', html.includes('>Samenvatting</h3>') && html.includes('<strong>nadruk</strong>') && html.includes('<p>Tweede alinea.</p>'));
meld('gewoon rapport: tekens als < en & leesbaar', tekst.includes('3 < 5 & meer'));
await p.evaluate((r) => { rapporten = [r]; renderRapportenTab(document.getElementById('proef')); }, gewoon);
meld('lijst: score 72 getoond', (await p.locator('#proef .score-badge').innerText()) === '72');
for (const [naam, fn, data] of [
  ['scans', 'renderScansTab', { id: 's1', created_at: 1, group_id: 'SOLO', office_name: gif, office_email: gif, region: gif, fte: gif, revenue: gif, overall: gif, top_scenario: gif, scores: { [gif]: gif } }],
  ['terugbelverzoeken', 'renderCallbacksTab', { id: 'c1', created_at: 1, naam: gif, tel: gif, email: gif, tijd: gif, kantoor: JSON.stringify({ naam: gif, regio: gif }), totaal: gif, scenario: gif }],
]) {
  await p.evaluate(([fn, d]) => { window.__xss = 0; const el = document.getElementById('proef'); el.innerHTML = ''; if (fn === 'renderScansTab') { isSuperAdmin = true; scans = [d]; scanFilter = ''; openRow = 0; } else callbacks = [d]; window.__el = el; eval(fn)(el); }, [fn, data]);
  meld(naam + ': niets uitgevoerd', (await toets()) === 0);
  meld(naam + ': geen ingevoegde elementen', (await p.locator('#proef img, #proef svg[onload], #proef script').count()) === 0);
  meld(naam + ': invoer leesbaar als tekst', (await p.locator('#proef').innerText()).includes('onerror='));
}
// Dossier dat uit een scan is aangemaakt: naam en AI-tekst op het scherm en in het afdrukvenster.
await p.evaluate((n) => { window.__xss = 0; document.getElementById('proef').innerHTML = ''; toonDetail('T1', n); }, 'TEST ' + gif);
await p.locator('#det-ai-btn').waitFor({ timeout: 8000 }); await p.waitForTimeout(1200);
meld('dossier: niets uitgevoerd', (await toets()) === 0);
meld('dossier: echt geladen', (await p.locator('#detail-body').innerText()).includes('Sector:'));
for (const k of ['ai', 'bem', 'nda', 'loi', 'excl']) {
  const knop = p.locator('#det-' + k + '-btn');
  if (!(await knop.count()) || !(await knop.isVisible())) { meld('dossier ' + k + ': knop aanwezig', false); continue; }
  await p.evaluate(() => { window.__xss = 0; }); await knop.click(); await p.waitForTimeout(900);
  meld('dossier ' + k + ': uitvoer getoond', (await p.evaluate((k) => { const o = document.getElementById(k === 'ai' ? 'mna-ai-out' : k + '-output'); const t = o && o.querySelector('textarea'); return t ? t.value : o ? o.innerText : ''; }, k)).includes('onerror='));
  meld('dossier ' + k + ': niets uitgevoerd', (await toets()) === 0);
  const druk = p.locator('#' + k + '-print-btn');
  if (k !== 'ai') {
    if (!(await druk.count())) { meld('dossier ' + k + ': afdrukknop aanwezig', false); continue; }
    const venster = p.context().waitForEvent('page', { timeout: 5000 });
    await p.evaluate(() => { window.__xss = 0; }); await druk.click();
    const v = await venster; await v.waitForTimeout(700).catch(() => {});
    meld('afdrukvenster ' + k + ': niets uitgevoerd, niets ingevoegd', (await toets()) === 0 && (await v.locator('img').count()) === 0);
    await v.close().catch(() => {});
  }
}
await p.evaluate(() => { window.__xss = 0; const el = document.getElementById('proef'); el.innerHTML = ''; isSuperAdmin = true; scans = [{ id: 's2', created_at: 1, group_id: 'SOLO', office_name: 'TEST Nul', overall: 0, scores: { Winst: 0 } }]; scanFilter = ''; openRow = 0; renderScansTab(el); });
meld('scans: score 0 blijft 0/100', (await p.locator('#proef .detail-val').first().textContent()) === '0/100');
meld('waarderings-AI escapet de tekst (broncontrole)', readFileSync(bestand, 'utf8').includes('tekst=esc(tekst).replace(/^## (.+)$/gm,'));
await b.close();
console.log(fout ? fout + ' FAIL' : 'ALLES GESLAAGD', '| geblokkeerde externe hosts:', [...new Set(buiten)].join(',') || 'geen');
process.exit(fout ? 1 : 0);
