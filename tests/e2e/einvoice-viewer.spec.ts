import { test, expect } from '@playwright/test';

test('viewer shows sample invoice DE with print/download actions', async ({ page }) => {
  await page.goto('/de/werkzeug/e-rechnung-anzeigen');
  await expect(page.getByRole('heading', { name: /E-Rechnung anzeigen: XRechnung & ZUGFeRD-Viewer kostenlos/ })).toBeVisible();
  await page.locator('#einvoice-viewer-sample').click();
  await expect(page.locator('#invoice-view')).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole('button', { name: /Drucken/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /CSV herunterladen/ })).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /CSV herunterladen/ }).click()]);
  expect(dl.suggestedFilename()).toContain('.csv');
});

test('viewer EN page loads', async ({ page }) => {
  await page.goto('/en/tool/e-invoice-viewer');
  await expect(page.getByRole('heading', { name: /View e-invoice: XRechnung & ZUGFeRD viewer free/ })).toBeVisible();
});
