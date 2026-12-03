// Lettertypen lokaal (GO Marcel 03-12-2026): geen enkele aanvraag naar Google, en de lettertypen laden echt.
import { test, expect } from '@playwright/test';

const PAGINAS = ['/index.html', '/privacy.html', '/inloggen.html', '/platform/index.html', '/inzichten/index.html', '/bedrijfsscan.html', '/adv.html', '/marilyn.html'];

for (const p of PAGINAS) {
  test('lokale lettertypen ' + p, async ({ page }) => {
    const extern = [];
    page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) extern.push(r.url()); });
    const fontFouten = [];
    page.on('response', (r) => { if (/\/fonts\//.test(r.url()) && r.status() >= 400) fontFouten.push(r.status() + ' ' + r.url()); });
    await page.goto(p, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const geladen = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + ' ' + f.weight));
    expect(extern, 'geen Google-aanvragen').toEqual([]);
    expect(fontFouten, 'geen 404 op /fonts/').toEqual([]);
    // Elke pagina gebruikt minstens één van de eigen lettertypen.
    expect(geladen.some((x) => /Inter|Newsreader|IBM Plex Sans|Playfair Display/.test(x)), 'eigen lettertype geladen: ' + geladen.join(', ')).toBeTruthy();
  });
}

test('fonts.css verwijst alleen naar bestaande lokale bestanden', async ({ request }) => {
  const css = await (await request.get('/fonts/fonts.css')).text();
  const urls = [...css.matchAll(/url\((\/fonts\/[^)]+)\)/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThan(10);
  expect(css).not.toMatch(/https?:\/\//);
  for (const u of new Set(urls)) expect((await request.get(u)).status(), u).toBe(200);
});
