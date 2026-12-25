import fs from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const FIXTURE = (rel: string) => path.join(process.cwd(), 'test-fixtures', 'einvoice', rel);

async function waitBundleReady(page: import('@playwright/test').Page) {
  const startBtn = page.getByRole('button', {
    name: /E-Rechnung jetzt prüfen|Check e-invoice now/,
  });
  await expect(startBtn).toBeVisible({ timeout: 15000 });
  return startBtn;
}

test.describe('E-Invoice Validator Full E2E Suite (Chromium)', () => {
  test('1-2: DE and EN validator and guide pages render cleanly with zero missing keys or forbidden claims', async ({
    page,
  }) => {
    const routes = [
      '/de/werkzeug/e-rechnung-pruefen',
      '/en/tool/e-invoice-validator',
      '/de/ratgeber/xrechnung-pruefen',
      '/en/guides/check-xrechnung',
      '/de/ratgeber/xrechnung-br-de-15-leitweg-id-bt10-beheben',
      '/en/guides/fix-xrechnung-br-de-15-leitweg-id-bt10',
      '/de/ratgeber/xrechnung-skonto-richtig-angeben-br-de-18',
      '/en/guides/xrechnung-skonto-early-payment-discount-br-de-18',
      '/de/ratgeber/xrechnung-rundungsfehler-br-co-10-br-co-15-br-s-08-loesen',
      '/en/guides/fix-en16931-rounding-errors-br-co-10-br-co-15',
      '/de/ratgeber/stornorechnung-gutschrift-xrechnung-creditnote-381-pruefen',
      '/en/guides/validate-credit-note-381-stornorechnung-xml-en16931',
      '/de/ratgeber/xrechnung-kleinunternehmer-reverse-charge-steuercodes-e-ae-pruefen',
      '/en/guides/en16931-vat-categories-reverse-charge-ae-exempt-e-xrechnung',
      '/de/ratgeber/ubl-vs-cii-xrechnung-unterschied-erp-datev',
      '/en/guides/ubl-vs-cii-un-cefact-en16931-syntax-comparison',
      '/de/ratgeber/eingangs-e-rechnungen-im-stapel-dsgvo-konform-pruefen',
      '/en/guides/batch-validate-received-einvoices-gdpr-without-upload',
      '/de/ratgeber/xrechnung-stammdaten-fehler-br-de-2-br-de-16-iban-pruefen',
      '/en/guides/xrechnung-master-data-errors-br-de-2-br-de-16-iban-due-date',
      '/de/ratgeber/xrechnung-codelisten-fehler-eas-einheiten-rec20-iso4217-loesen',
      '/en/guides/fix-en16931-codelist-errors-eas-iso4217-unece-rec20',
      '/de/ratgeber/e-rechnung-sicherheit-zugferd-pdf-xml-xxe-abwehr',
      '/en/guides/einvoice-security-zugferd-pdf-spoofed-xml-xxe-triage',
    ];
    await page.setViewportSize({ width: 320, height: 640 });
    for (const r of routes) {
      await page.goto(r);
      await expect(page.locator('h1')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `320px overflow on ${r}`).toBe(false);
      const body = await page.locator('body').innerText();
      expect(body).not.toContain('[MISSING:');
      for (const forbidden of [
        'guaranteed accepted',
        'tax compliant',
        'legally valid',
        'official validator',
        'government approved',
        '100% accepted',
        'human review',
        'manual review',
        'menschliche',
      ]) {
        expect(body.toLowerCase()).not.toContain(forbidden);
      }
    }
  });

  test('3-5: Valid UBL Invoice, Invalid UBL Invoice + guide, and Valid CII Invoice execute inside Web Worker cleanly', async ({
    page,
  }) => {
    const consoleAndErrorLogs: string[] = [];
    page.on('console', (msg) => consoleAndErrorLogs.push(msg.text()));
    page.on('pageerror', (err) => consoleAndErrorLogs.push(err.message));

    await page.goto('/de/werkzeug/e-rechnung-pruefen');
    const fileInput = page.locator('#einvoice-file-input');

    // 3: Valid UBL Invoice
    await fileInput.setInputFiles(FIXTURE('xrechnung/xr-valid-ubl-invoice.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByRole('heading', { name: /Technisches Ergebnis:/ })).toBeVisible({
      timeout: 30000,
    });
    await expect(page.getByText('Technisch gültig', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('XRECHNUNG').first()).toBeVisible();

    // Check extracted data tab
    await page.locator('#einvoice-tab-invoiceData').click();
    // Sender-reply text also carries the number once preview is revealed; scope to the preview cell.
    await expect(page.getByRole('cell', { name: 'RE-2026-1001' })).toBeVisible();
    await expect(page.getByText('Musterlieferant GmbH')).toBeVisible();

    // Check arithmetic tab
    await page.locator('#einvoice-tab-arithmetic').click();
    await expect(page.getByText(/BR-CO-15/)).toBeVisible();

    // 4: Validate another -> Invalid UBL missing BT-10 (single fatal error BR-DE-15 must count as 1, not 2)
    await page.getByRole('button', { name: 'Weitere Datei prüfen' }).click();
    await fileInput.setInputFiles(FIXTURE('xrechnung/xr-invalid-missing-buyer-ref.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByRole('heading', { name: /Technisches Ergebnis:/ })).toBeVisible({
      timeout: 30000,
    });
    await expect(page.getByText('Technisch ungültig', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('BR-DE-15').first()).toBeVisible();
    const officialErrCard = page
      .locator('div.rounded-xl')
      .filter({ hasText: 'Offizielle Fehler' })
      .first();
    await expect(officialErrCard).toContainText('1');
    await expect(officialErrCard).not.toContainText('2');

    // Keyboard accordion toggle inside FindingsList
    const detailsBtn = page.getByRole('button', { name: /Details & Prüffundstelle anzeigen/ }).first();
    await detailsBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /Details schließen/ }).first()).toBeVisible();

    // Open details & check curated guide without closing
    await page.locator('#einvoice-tab-corrections').click();
    await expect(page.getByRole('heading', { name: /BT-10/ }).first()).toBeVisible();

    // 5: Validate another -> Valid CII Invoice
    await page.getByRole('button', { name: 'Weitere Datei prüfen' }).click();
    await fileInput.setInputFiles(FIXTURE('xrechnung/xr-valid-cii-invoice.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByText('Technisch gültig', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });
    await page.locator('#einvoice-tab-invoiceData').click();
    await expect(page.getByText('CII-2026-3001')).toBeVisible();

    const joinedLogs = consoleAndErrorLogs.join('\n');
    for (const token of ['RE-2026-1001', 'Musterlieferant', 'DE89370400440532013000', 'CII-2026-3001']) {
      expect(joinedLogs, `Console/pageerror leaked ${token}`).not.toContain(token);
    }
  });

  test('6-10: Unsupported profile, DOCTYPE security block, >5MB XML, ZUGFeRD PDF rejection, and clean state reset on 2nd file', async ({
    page,
  }) => {
    await page.goto('/en/tool/e-invoice-validator');
    const fileInput = page.locator('#einvoice-file-input');

    // 6: Unsupported profile
    await fileInput.setInputFiles(FIXTURE('xrechnung/unsupported-profile.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByText('Profile is not supported', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });
    await page.getByRole('button', { name: 'Validate another file' }).click();

    // 7: DOCTYPE security rejection
    await fileInput.setInputFiles(FIXTURE('security/01-doctype.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.locator('[role="alert"]')).toContainText(/DOCTYPE/);

    // 8: >5 MB oversized XML
    await fileInput.setInputFiles(FIXTURE('security/12-oversized-6mb.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.locator('[role="alert"]')).toContainText(/5 MB/);

    // 9: PDF/ZUGFeRD rejection (both .pdf extension and %PDF- signature)
    await fileInput.setInputFiles({
      name: 'zugferd.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.7\n%ZUGFeRD\n', 'utf8'),
    });
    await (await waitBundleReady(page)).click();
    await expect(page.locator('[role="alert"]')).toBeVisible();

    await fileInput.setInputFiles(FIXTURE('security/11-pdf-renamed.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.locator('[role="alert"]')).toContainText(/ZUGFeRD\/Factur-X|PDF/i);

    // 10: Selecting valid file resets prior error alert cleanly
    await fileInput.setInputFiles(FIXTURE('xrechnung/xr-valid-ubl-invoice.xml'));
    await expect(page.locator('[role="alert"]')).toBeHidden();
    await (await waitBundleReady(page)).click();
    await expect(page.getByText('Technically valid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });
  });

  test('11-14: Downloads redacted by default with localized filenames, opt-in report values, Delete session data clears DOM, and DE/EN switch preserves profile safely', async ({
    page,
  }) => {
    await page.goto('/de/werkzeug/e-rechnung-pruefen');

    // Select XRECHNUNG profile -> switches query param safely
    await page.locator('input[name="einvoice-target-profile"][value="XRECHNUNG"]').check();
    await expect(page).toHaveURL(/profile=XRECHNUNG/);

    // Switch DE -> EN preserves profile param cleanly without any invoice data
    await page.getByRole('link', { name: 'Zu Englisch wechseln' }).first().click();
    await expect(page).toHaveURL(/\/en\/tool\/e-invoice-validator\?profile=XRECHNUNG$/);
    await expect(
      page.locator('input[name="einvoice-target-profile"][value="XRECHNUNG"]')
    ).toBeChecked();

    await page
      .locator('#einvoice-file-input')
      .setInputFiles(FIXTURE('xrechnung/xr-valid-ubl-invoice.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByText('Technically valid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });

    // 11: Default JSON download omits extracted invoice values & uses localized EN filename
    const jsonDl1Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download JSON validation report' }).click();
    const jsonDl1 = await jsonDl1Promise;
    expect(jsonDl1.suggestedFilename()).toMatch(/^tabklar-validation-evidence-[a-f0-9]{8}\.json$/);
    const jsonText1 = await fs.readFile((await jsonDl1.path())!, 'utf8');
    const jsonObj1 = JSON.parse(jsonText1);
    expect(jsonObj1.extractedValuesIncluded).toBe(false);
    expect(jsonText1).not.toContain('Musterlieferant GmbH');
    expect(jsonText1).not.toContain('RE-2026-1001');

    // 12: Opt-in toggle includes extracted values in HTML report
    await page.locator('#einvoice-tab-evidence').click();
    await page.getByRole('checkbox', { name: /Include selected extracted invoice values/i }).check();
    const htmlDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download HTML validation report' }).click();
    const htmlDl = await htmlDlPromise;
    expect(htmlDl.suggestedFilename()).toMatch(/^tabklar-validation-evidence-[a-f0-9]{8}\.html$/);
    const htmlText = await fs.readFile((await htmlDl.path())!, 'utf8');
    expect(htmlText).toContain('Musterlieferant GmbH');
    expect(htmlText).toContain('RE-2026-1001');

    // 13: Delete session data removes all rendered invoice values and returns cleanly
    await page.getByRole('button', { name: 'Delete session data' }).first().click();
    await expect(page.locator('#einvoice-file-input')).toBeVisible();
    await expect(page.getByText('Musterlieferant GmbH')).toBeHidden();
    await expect(page.getByText('RE-2026-1001')).toBeHidden();

    // 14: Switch back EN -> DE preserves profile cleanly
    await page.getByRole('link', { name: 'Switch to German' }).first().click();
    await expect(page).toHaveURL(/\/de\/werkzeug\/e-rechnung-pruefen\?profile=XRECHNUNG$/);
  });

  test('15-18: Keyboard tab navigation (ArrowRight/End/ArrowLeft/Home), 320px overflow check, and strict offline & zero-network/storage leakage audit', async ({
    page,
    context,
  }) => {
    const outgoingRequests: Array<{ url: string; postData: string | null }> = [];
    page.on('request', (req) => {
      outgoingRequests.push({ url: req.url(), postData: req.postData() });
    });

    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto('/en/tool/e-invoice-validator');
    await waitBundleReady(page);

    const overflowBefore = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowBefore).toBe(false);

    // Run validation while monitoring all requests & storage APIs
    await page
      .locator('#einvoice-file-input')
      .setInputFiles(FIXTURE('xrechnung/xr-valid-ubl-invoice.xml'));
    await page.getByRole('button', { name: 'Check e-invoice now' }).click();
    await expect(page.getByText('Technically valid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });

    const overflowAfter = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowAfter).toBe(false);

    // Keyboard arrow + Home/End navigation between result tabs
    const tablist = page.locator('[role="tablist"]');
    await expect(tablist).toBeVisible();
    const overviewTab = page.locator('#einvoice-tab-overview');
    await overviewTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#einvoice-tab-errors')).toBeFocused();
    await expect(page.locator('#einvoice-tab-errors')).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(page.locator('#einvoice-tab-privacy')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#einvoice-tab-evidence')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.locator('#einvoice-tab-overview')).toBeFocused();

    // Audit ZERO leakage in any network request
    const sensitiveTokens = [
      'RE-2026-1001',
      'Musterlieferant',
      'DE89370400440532013000',
      'DE123456789',
      '04011000-12345-03',
      'xr-valid-ubl-invoice',
    ];
    for (const req of outgoingRequests) {
      const hay = `${req.url} ${req.postData ?? ''}`;
      for (const token of sensitiveTokens) {
        expect(hay, `Leaked "${token}" in request ${req.url}`).not.toContain(token);
      }
    }

    // Audit browser storage stays 100% free of invoice data
    const storageCheck = await page.evaluate(async () => {
      const ls = JSON.stringify(window.localStorage);
      const ss = JSON.stringify(window.sessionStorage);
      const cookies = document.cookie;
      const cacheKeys = 'caches' in window ? await caches.keys() : [];
      const idbDbs =
        'indexedDB' in window && typeof indexedDB.databases === 'function'
          ? await indexedDB.databases()
          : [];
      return { ls, ss, cookies, cacheKeys, idbDbs };
    });
    expect(storageCheck.cookies).toBe('');
    expect(storageCheck.cacheKeys).toHaveLength(0);
    expect(storageCheck.idbDbs).toHaveLength(0);
    for (const tok of sensitiveTokens) {
      expect(storageCheck.ls).not.toContain(tok);
      expect(storageCheck.ss).not.toContain(tok);
    }

    // 18: Offline verification inside browser context once bundle is loaded in worker RAM
    await context.setOffline(true);
    await page.getByRole('button', { name: 'Validate another file' }).click();
    await page
      .locator('#einvoice-file-input')
      .setInputFiles(FIXTURE('xrechnung/xr-valid-cii-invoice.xml'));
    await page.getByRole('button', { name: 'Check e-invoice now' }).click();
    await expect(page.getByText('Technically valid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });
    await context.setOffline(false);
  });

  test('19-20: HomePage card CTA, scope link removal, unchecked preview reveal, findings filters, and 200%-zoom (640px) legibility', async ({
    page,
  }) => {
    await page.goto('/de');
    await page.locator('main a[href="/de/werkzeug/e-rechnung-pruefen"]').first().click();
    await expect(page).toHaveURL(/\/de\/werkzeug\/e-rechnung-pruefen$/);
    await expect(page.getByText('Vollständigen Prüfumfang & Grenzen lesen')).toBeHidden();

    // Uncheck invoice preview prior to validating
    await page.getByLabel(/Rechnungsdaten-Vorschau im Ergebnis anzeigen/).uncheck();
    await page
      .locator('#einvoice-file-input')
      .setInputFiles(FIXTURE('xrechnung/xr-invalid-missing-buyer-ref.xml'));
    await (await waitBundleReady(page)).click();
    await expect(page.getByText('Technisch ungültig', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });

    // Invoice data preview must stay hidden until explicitly revealed
    await page.locator('#einvoice-tab-invoiceData').click();
    await expect(page.getByText('RE-2026-1001')).toBeHidden();
    await page.getByRole('button', { name: 'Vorschau für diese Sitzung einblenden' }).click();
    // Sender-reply text also carries the number once preview is revealed; scope to the preview cell.
    await expect(page.getByRole('cell', { name: 'RE-2026-1001' })).toBeVisible();

    // Verify transient finding mark-as-corrected toggle & 640px (200% zoom equivalent) width overflow = 0
    await page.locator('#einvoice-tab-errors').click();
    const markBtn = page
      .getByRole('button', { name: 'In dieser Sitzung als behoben markieren' })
      .first();
    await markBtn.click();
    await expect(
      page.getByRole('button', { name: 'Wieder als offen markieren' }).first()
    ).toBeVisible();

    await page.setViewportSize({ width: 640, height: 480 });
    const overflow640 = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow640).toBe(false);
  });

  test('21: Sequential local multi-XML batch queue under launch/Pro unlocks validates 3 XMLs with zero network or storage leakage, plus B2B onboarding preselection', async ({
    page,
  }) => {
    const outgoingRequests: Array<{ url: string; postData: string | null }> = [];
    page.on('request', (req) => {
      outgoingRequests.push({ url: req.url(), postData: req.postData() });
    });

    await page.goto('/en/tool/e-invoice-validator');
    await waitBundleReady(page);

    await page.locator('#einvoice-file-input').setInputFiles([
      FIXTURE('xrechnung/xr-valid-ubl-invoice.xml'),
      FIXTURE('xrechnung/xr-valid-cii-invoice.xml'),
      FIXTURE('xrechnung/xr-invalid-missing-buyer-ref.xml'),
    ]);

    const runBatchBtn = page.getByRole('button', { name: /Check all \(3 files\)/ });
    await expect(runBatchBtn).toBeVisible();
    await runBatchBtn.click();

    await expect(page.getByText('Results for these e-invoices')).toBeVisible({ timeout: 45000 });
    await expect(page.getByRole('button', { name: 'Open the check result' })).toHaveCount(3, {
      timeout: 45000,
    });

    // Inspect third batch result detail and return to batch summary
    await page.getByRole('button', { name: 'Open the check result' }).nth(2).click();
    await expect(page.getByText('BR-DE-15').first()).toBeVisible();
    await page.getByRole('button', { name: 'Back to the overview' }).click();
    await expect(page.getByText('Results for these e-invoices')).toBeVisible();

    // Clear volatile session removes batch summary rows from DOM cleanly
    await page.getByRole('button', { name: 'Delete session data' }).first().click();
    await expect(page.getByText('xr-valid-ubl-invoice.xml')).toBeHidden();

    // Verify zero invoice leakage in network or browser storage
    const sensitiveTokens = [
      'RE-2026-1001',
      'CII-2026-3001',
      'Musterlieferant',
      'DE89370400440532013000',
    ];
    for (const req of outgoingRequests) {
      const hay = `${req.url} ${req.postData ?? ''}`;
      for (const tok of sensitiveTokens) {
        expect(hay).not.toContain(tok);
      }
    }

    const storageDump = await page.evaluate(
      () => `${JSON.stringify(window.localStorage)}${JSON.stringify(window.sessionStorage)}`
    );
    for (const tok of sensitiveTokens) {
      expect(storageDump).not.toContain(tok);
    }

    // Verify Team B2B XRechnung onboarding query param preselects onboarding option in Assessment Wizard
    await page.goto('/de/dateipruefung?pkg=team&service=einvoice_onboarding');
    await expect(
      page.locator('input[name="goal"][value="einvoice_onboarding"]')
    ).toBeChecked();
  });

  test('22: Header E-Invoice link, 4-tab Workspace switcher, Homepage interactive E-Invoice proof, and 1-click synthetic sample XML checks execute cleanly with zero leaks', async ({
    page,
  }) => {
    const outgoingRequests: Array<{ url: string; postData: string | null }> = [];
    page.on('request', (req) => {
      outgoingRequests.push({ url: req.url(), postData: req.postData() });
    });

    // 1. Homepage Hero preview toggle + Band 2 interactive E-Invoice proof
    await page.goto('/en');
    await page.getByRole('button', { name: 'XRechnung XML' }).click();
    await expect(page.getByText('DEMO-2026-01').first()).toBeVisible();

    await page.getByRole('button', { name: /3\. E-Invoice Check/ }).click();
    await expect(page.getByText(/E-invoice validation with fictional XML data/i)).toBeVisible();
    await page.getByRole('button', { name: /Faulty: Missing BT-10/i }).click();
    await page.getByRole('tab', { name: /Rule findings/i }).click();
    await expect(page.getByText(/BR-DE-15/).first()).toBeVisible();

    // 2. Desktop Header or Mobile Drawer navigation -> E-Invoice Validator -> 4-tab Workspace switch round-trip
    const desktopNavLink = page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'E-Invoice' });
    if (await desktopNavLink.isVisible()) {
      await desktopNavLink.click();
    } else {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page
        .getByRole('dialog', { name: 'Mobile menu' })
        .getByRole('link', { name: 'E-Invoice' })
        .click();
    }
    await expect(page).toHaveURL(/\/en\/tool\/e-invoice-validator$/);
    await waitBundleReady(page);

    // 3. 1-click Valid & Faulty sample XML buttons inside Web Worker
    await page.locator('#einvoice-load-sample-valid').click();
    await page.getByRole('button', { name: 'Check e-invoice now' }).click();
    await expect(page.getByText('Technically valid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });

    await page.getByRole('button', { name: 'Validate another file' }).click();
    await page.locator('#einvoice-load-sample-faulty').click();
    await page.getByRole('button', { name: 'Check e-invoice now' }).click();
    await expect(page.getByText('Technically invalid', { exact: true }).first()).toBeVisible({
      timeout: 30000,
    });
    await expect(page.getByText('BR-DE-15').first()).toBeVisible();

    // Clear session & return via 4-tab companion switcher to Workspace Tab 1 and back via Tab 4
    await page.getByRole('button', { name: 'Delete session data' }).first().click();
    await page.getByRole('link', { name: /1\. Clean up Excel & CSV/ }).click();
    await expect(page).toHaveURL(/\/en\/workspace\?tab=cleanup$/);
    await page.locator('#workspace-tab-einvoice').click();
    await expect(page).toHaveURL(/\/en\/tool\/e-invoice-validator$/);

    // Zero sample invoice leakage across network or persistent browser storage
    const sampleTokens = ['DEMO-2026-01', 'Nordlicht Consulting GmbH', 'DE62370400440532013001'];
    for (const req of outgoingRequests) {
      const hay = `${req.url} ${req.postData ?? ''}`;
      for (const tok of sampleTokens) {
        expect(hay).not.toContain(tok);
      }
    }
    const storageDump = await page.evaluate(
      () => `${JSON.stringify(window.localStorage)}${JSON.stringify(window.sessionStorage)}`
    );
    for (const tok of sampleTokens) {
      expect(storageDump).not.toContain(tok);
    }

    // 320px mobile overflow check on Homepage, Example page, Validator & new E-Invoice Guides
    await page.setViewportSize({ width: 320, height: 640 });
    for (const route of [
      '/de',
      '/en',
      '/de/beispiel',
      '/en/example',
      '/de/werkzeug',
      '/de/werkzeug/e-rechnung-pruefen',
      '/de/ratgeber/xrechnung-br-de-15-leitweg-id-bt10-beheben',
      '/en/guides/xrechnung-skonto-early-payment-discount-br-de-18',
      '/de/ratgeber/stornorechnung-gutschrift-xrechnung-creditnote-381-pruefen',
    ]) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Overflow at 320px on ${route}`).toBe(false);
    }

    // Verify codeExample blocks & E-Invoice guide category link work seamlessly
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/de/werkzeug/e-rechnung-pruefen');
    await page.getByRole('link', { name: /BR-DE-15 & BT-10 beheben/i }).click();
    await expect(page).toHaveURL(/\/de\/ratgeber\/xrechnung-br-de-15-leitweg-id-bt10-beheben$/);
    await expect(page.locator('figure pre code')).toContainText('cbc:BuyerReference');
    await expect(page.getByRole('link', { name: 'E-Rechnung prüfen' }).first()).toBeVisible();

    // Verify Browse all e-invoice guides pre-filters to E-Invoice category
    await page.goto('/en/tool/e-invoice-validator');
    await page.getByRole('link', { name: 'Browse all e-invoice guides' }).click();
    await expect(page).toHaveURL(/\/en\/guides\?category=einvoice$/);
    await expect(page.getByRole('button', { name: 'E-Invoices' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('25: Downloadable faulty sample pack BR-DE-18/BR-CO-15 downloads, loads and validates to exactly its rule', async ({
    page,
  }) => {
    await page.goto('/de/werkzeug/e-rechnung-pruefen');
    await waitBundleReady(page);

    for (const sample of [
      {
        id: 'faulty-br-de-18',
        filename: 'sample-xrechnung-faulty-br-de-18-skonto.xml',
        rule: 'BR-DE-18',
        marker: '#SKONTO#TAGE=14#PROZENT=2,00#',
      },
      {
        id: 'faulty-br-co-15',
        filename: 'sample-xrechnung-faulty-br-co-15-total.xml',
        rule: 'BR-CO-15',
        marker: '1190.01',
      },
    ]) {
      // Downloadable XML with exact filename + isolated defect marker
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator(`#einvoice-download-sample-${sample.id}`).click(),
      ]);
      expect(download.suggestedFilename()).toBe(sample.filename);
      const downloadPath = await download.path();
      expect(downloadPath).toBeTruthy();
      const downloadedXml = await fs.readFile(downloadPath as string, 'utf-8');
      expect(downloadedXml).toContain(sample.marker);
      expect(downloadedXml).toContain('<cbc:BuyerReference>04011000-99999-42</cbc:BuyerReference>');

      // One-click load + real worker validation shows the named rule, invalid
      await page.locator(`#einvoice-load-sample-${sample.id.replace('faulty-', '')}`).click();
      await expect(page.getByText(sample.filename, { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'E-Rechnung jetzt prüfen' }).click();
      await expect(page.getByText('Technisch ungültig', { exact: true }).first()).toBeVisible({
        timeout: 30000,
      });
      await expect(page.getByText(sample.rule).first()).toBeVisible();
      await page.getByRole('button', { name: 'Weitere Datei prüfen' }).click();
      await waitBundleReady(page);
    }

    // Pack visible without horizontal overflow at smallest width, DE + EN
    for (const route of ['/de/werkzeug/e-rechnung-pruefen', '/en/tool/e-invoice-validator']) {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(route);
      await expect(page.locator('#einvoice-download-sample-faulty-br-de-18')).toBeVisible();
      await expect(page.locator('#einvoice-download-sample-faulty-br-co-15')).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Overflow at 320px on ${route}`).toBe(false);
    }
  });
});
