import { expect, test } from '@playwright/test';

// Regression guard for the 2026-12-20 live incident: production CSP lacked
// 'unsafe-eval', so the worker could not eval the verified SaxonJS runtime
// and schematron silently produced no findings (valid = "not ready",
// faulty = 0 official errors) while all local tests passed.
// This suite runs the production build WITH production CSP headers.
const SAMPLES = [
  { id: 'valid', rule: null },
  { id: 'faulty', rule: 'BR-DE-15' },
  { id: 'br-de-18', rule: 'BR-DE-18' },
  { id: 'br-co-15', rule: 'BR-CO-15' },
] as const;

for (const lang of [
  {
    route: '/de/werkzeug/e-rechnung-pruefen',
    check: 'E-Rechnung jetzt prüfen',
    again: 'Weitere Datei prüfen',
    valid: 'Technisch gültig',
    invalid: 'Technisch ungültig',
    senderReply: 'Antwort an den Absender (fertig formuliert)',
    actionPlan: 'Was jetzt zu tun ist – in dieser Reihenfolge',
  },
  {
    route: '/en/tool/e-invoice-validator',
    check: 'Check e-invoice now',
    again: 'Validate another file',
    valid: 'Technically valid',
    invalid: 'Technically invalid',
    senderReply: 'Reply to the sender (ready to send)',
    actionPlan: 'What to do now — in this order',
  },
]) {
  test(`prod CSP ${lang.route}: all 4 samples validate with official findings`, async ({
    page,
  }) => {
    await page.goto(lang.route);
    for (const sample of SAMPLES) {
      await page.locator(`#einvoice-load-sample-${sample.id}`).click();
      await page.getByRole('button', { name: lang.check }).click();
      await expect(
        page.getByText(sample.rule ? lang.invalid : lang.valid, { exact: true }).first()
      ).toBeVisible({ timeout: 60000 });
      if (sample.rule) {
        await expect(page.getByText(sample.rule).first()).toBeVisible();
        // Sender-reply template appears only with official errors.
        await expect(page.getByText(lang.senderReply)).toBeVisible();
        await expect(page.getByText(lang.actionPlan)).toBeVisible();
        await expect(page.locator('#einvoice-sender-reply-text')).toHaveValue(
          new RegExp(sample.rule)
        );
        await expect(page.locator('#einvoice-copy-sender-reply')).toBeVisible();
      } else {
        await expect(page.locator('#einvoice-sender-reply-text')).toHaveCount(0);
      }
      await page.getByRole('button', { name: lang.again }).click();
      await expect(page.locator('#einvoice-load-sample-valid')).toBeVisible({
        timeout: 15000,
      });
    }
  });
}
