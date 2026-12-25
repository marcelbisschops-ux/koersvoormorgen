// KVM-066 (ACC-4): waarschuwingsvenster bij ondertekenen in de testomgeving. Netwerk volledig gemockt, geen staging nodig.
import { test, expect } from '@playwright/test';

const TITEL = 'Ondertekenen in de testomgeving';
const P1 = 'Je bevindt je in de acceptatieomgeving van Koers voor Morgen.';
const P2 = 'Deze ondertekening wordt gesimuleerd en heeft geen rechtsgevolgen. Er wordt geen daadwerkelijk ondertekenverzoek verstuurd en er worden geen e-mails verzonden.';

async function akkoordPagina(page, { productie }) {
  const calls = [];
  if (productie) {
    await page.route('**/assets/kvm-omgeving.js', (r) => r.fulfill({ contentType: 'application/javascript', body: "window.KVM_OMGEVING={PROD:'https://p.invalid',STAGING:'https://s.invalid',worker:'https://p.invalid',isProductie:true};" }));
  }
  await page.route(/https:\/\/[^/]+\.invalid\/mna\/akkoordlink\/.*|https:\/\/kantoorinzicht[^/]*\.workers\.dev\/mna\/akkoordlink\/.*/, async (r) => {
    const u = r.request().url();
    calls.push(u.split('/').pop());
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: h });
    if (u.endsWith('/bekijk')) return r.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify({ doc_type: 'nda', versie: 1, verstuurd_op: '2026-12-20T10:00:00Z', verloopt_op: '2027-01-20T10:00:00Z' }) });
    return r.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await page.goto('/akkoord.html#t=SYNTHETISCH');
  await page.fill('#ak-mail', 'tester@maes-acceptatie.invalid');
  await page.check('#ak-ja');
  return calls;
}

test('testomgeving: eigen venster met vaste tekst, Annuleren legt niets vast, Simuleren gaat door', async ({ page }) => {
  const dialogen = []; page.on('dialog', (d) => { dialogen.push(d.message()); d.dismiss(); });
  const calls = await akkoordPagina(page, { productie: false });
  await page.click('#ak-knop');
  const dlg = page.locator('#kvm-testondertekening [role=dialog]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('h2')).toHaveText(TITEL);
  await expect(dlg.locator('p').nth(0)).toHaveText(P1);
  await expect(dlg.locator('p').nth(1)).toHaveText(P2);
  await expect(dlg.getByRole('button')).toHaveText(['Annuleren', 'Ondertekening simuleren']);
  await expect(page.locator('#kvm-tond-annuleren')).toBeFocused();
  await page.click('#kvm-tond-annuleren');
  await expect(page.locator('#kvm-testondertekening')).toHaveCount(0);
  expect(calls.includes('bevestig'), 'Annuleren legt niets vast').toBe(false);
  await expect(page.locator('#ak-knop')).toBeEnabled();
  await page.click('#ak-knop');
  await page.click('#kvm-tond-simuleren');
  await expect(page.locator('#ak h1')).toHaveText('Bedankt');
  expect(calls.filter((c) => c === 'bevestig').length).toBe(1);
  expect(dialogen, 'geen browser-confirm').toEqual([]);
});

test('testomgeving: Escape en klik naast het venster annuleren ook', async ({ page }) => {
  const calls = await akkoordPagina(page, { productie: false });
  await page.click('#ak-knop');
  await expect(page.locator('#kvm-testondertekening')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#kvm-testondertekening')).toHaveCount(0);
  await page.click('#ak-knop');
  await page.mouse.click(5, 5);
  await expect(page.locator('#kvm-testondertekening')).toHaveCount(0);
  expect(calls.includes('bevestig')).toBe(false);
});

test('productie (backend = productie): geen venster, akkoord gaat direct door zoals voorheen', async ({ page }) => {
  const calls = await akkoordPagina(page, { productie: true });
  await page.click('#ak-knop');
  await expect(page.locator('#ak h1')).toHaveText('Bedankt');
  await expect(page.locator('#kvm-testondertekening')).toHaveCount(0);
  expect(calls.filter((c) => c === 'bevestig').length).toBe(1);
});

test('venster is een no-op zonder omgevingsobject of met isProductie ontbrekend (fail-closed richting productie-gedrag)', async ({ page }) => {
  await page.goto('/akkoord.html');
  const r = await page.evaluate(async () => {
    const uit = {};
    window.KVM_OMGEVING = { isProductie: undefined }; uit.undef = KVM_TESTONDERTEKENEN.actief();
    window.KVM_OMGEVING = null; uit.nul = KVM_TESTONDERTEKENEN.actief();
    window.KVM_OMGEVING = { isProductie: true }; uit.prod = KVM_TESTONDERTEKENEN.actief(); uit.prodVraag = await KVM_TESTONDERTEKENEN.vraag();
    window.KVM_OMGEVING = { isProductie: false }; uit.test = KVM_TESTONDERTEKENEN.actief();
    return uit;
  });
  expect(r).toEqual({ undef: false, nul: false, prod: false, prodVraag: true, test: true });
});

test('tweede gelijktijdige aanroep legt niets vast', async ({ page }) => {
  await page.goto('/akkoord.html');
  const r = await page.evaluate(async () => {
    window.KVM_OMGEVING = { isProductie: false };
    const eerste = KVM_TESTONDERTEKENEN.vraag();
    const tweede = await KVM_TESTONDERTEKENEN.vraag();
    document.getElementById('kvm-tond-simuleren').click();
    return { tweede, eerste: await eerste };
  });
  expect(r).toEqual({ tweede: false, eerste: true });
});
