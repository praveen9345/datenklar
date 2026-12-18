import { test, expect } from '@playwright/test';

// ZUGFeRD/Factur-X PDF extraction + OCR toggle presence, DE/EN.
test('ZUGFeRD PDF validates via embedded XML (DE)', async ({ page }) => {
  await page.goto('/de/werkzeug/e-rechnung-pruefen');
  await page.locator('#einvoice-file-input').setInputFiles(
    '../tabklar-qa-data/pdf/zugferd-en16931-einfach-mustang.pdf',
  );
  const start = page.getByRole('button', { name: /E-Rechnung jetzt prüfen/ });
  await expect(start).toBeEnabled({ timeout: 30000 });
  await start.click();
  await expect(page.getByText(/Technisch gültig/).first()).toBeVisible({ timeout: 60000 });
});

test('PDF without embedded XML gives friendly error (EN)', async ({ page }) => {
  await page.goto('/en/tool/e-invoice-validator');
  await page.locator('#einvoice-file-input').setInputFiles(
    '../tabklar-qa-data/pdf/camelot-foo.pdf',
  );
  const start = page.getByRole('button', { name: /Check e-invoice now/ });
  await expect(start).toBeEnabled({ timeout: 30000 });
  await start.click();
  await expect(page.getByText(/no embedded|embedded XML|Factur-X/i).first()).toBeVisible({
    timeout: 60000,
  });
});

test('OCR reads scanned PDF page (EN)', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('/en/workspace?tab=pdf');
  await page.getByLabel(/Read scanned pages with text recognition/).check();
  await page
    .locator('#workspace-panel-pdf input[type="file"]')
    .setInputFiles('test-fixtures/feature2-pdf/05-scanned-all-pages.pdf');
  await expect(page.locator('#workspace-panel-pdf').getByText(/Table found/i)).toBeVisible({
    timeout: 150000,
  });
});
