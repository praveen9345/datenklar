import fs from 'fs/promises';
import { expect, test } from '@playwright/test';
import readXlsxFileNode from 'read-excel-file/node';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';

const PUBLIC_DE_ROUTES = [
  '/de',
  '/de/leistungen',
  '/de/excel-bereinigung',
  '/de/pdf-in-excel',
  '/de/monatsreport-automatisierung',
  '/de/werkzeug',
  '/de/werkzeug/e-rechnung-pruefen',
  '/de/ratgeber',
  '/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud',
  '/de/ratgeber/xrechnung-pruefen',
  '/de/ratgeber/xrechnung-br-de-15-leitweg-id-bt10-beheben',
  '/de/ratgeber/xrechnung-skonto-richtig-angeben-br-de-18',
  '/de/ratgeber/eingangs-e-rechnungen-im-stapel-dsgvo-konform-pruefen',
  '/de/dateipruefung',
  '/de/preise',
  '/de/beispiel',
  '/de/datenschutz',
  '/de/agb-hinweise',
  '/de/danke',
];

const PUBLIC_EN_ROUTES = [
  '/en',
  '/en/services',
  '/en/excel-cleanup',
  '/en/pdf-to-excel',
  '/en/monthly-report-automation',
  '/en/workspace',
  '/en/tool/e-invoice-validator',
  '/en/guides',
  '/en/guides/clean-datev-csv-excel-without-cloud',
  '/en/guides/check-xrechnung',
  '/en/guides/fix-xrechnung-br-de-15-leitweg-id-bt10',
  '/en/guides/xrechnung-skonto-early-payment-discount-br-de-18',
  '/en/guides/batch-validate-received-einvoices-gdpr-without-upload',
  '/en/file-assessment',
  '/en/pricing',
  '/en/example',
  '/en/privacy',
  '/en/terms-notice',
  '/en/thank-you',
];

test.describe('TabKlar Full E2E Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://script.google.com/macros/s/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });
  });

  test('1-2 & 16: German & English routes render cleanly without missing keys or Human Review wording', async ({ page }) => {
    for (const route of [...PUBLIC_DE_ROUTES, ...PUBLIC_EN_ROUTES]) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      const bodyText = await page.locator('body').innerText();
      expect(bodyText).not.toContain('[MISSING:');
      expect(bodyText.toLowerCase()).not.toContain('human review');
      expect(bodyText.toLowerCase()).not.toContain('menschliche');
      expect(bodyText.toLowerCase()).not.toContain('manual review');
    }
  });

  test('3-5 & 17: Root defaults to /de, German-English switching preserves equivalent route and hreflang tags', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/de$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE');

    await page.goto('/de/pdf-in-excel');
    await expect(page.locator('h1')).toContainText('PDF in Excel');

    const hreflangDe = await page.locator('link[rel="alternate"][hreflang="de-DE"]').getAttribute('href');
    const hreflangDeAt = await page.locator('link[rel="alternate"][hreflang="de-AT"]').getAttribute('href');
    const hreflangDeCh = await page.locator('link[rel="alternate"][hreflang="de-CH"]').getAttribute('href');
    const hreflangEn = await page.locator('link[rel="alternate"][hreflang="en-GB"]').getAttribute('href');
    const hreflangEnGeneric = await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href');
    const xDefault = await page.locator('link[rel="alternate"][hreflang="x-default"]').getAttribute('href');
    expect(hreflangDe).toContain('/de/pdf-in-excel');
    expect(hreflangDeAt).toContain('/de/pdf-in-excel');
    expect(hreflangDeCh).toContain('/de/pdf-in-excel');
    expect(hreflangEn).toContain('/en/pdf-to-excel');
    expect(hreflangEnGeneric).toContain('/en/pdf-to-excel');
    expect(xDefault).toContain('/de/pdf-in-excel');

    await page.getByRole('button', { name: 'Zu Englisch wechseln' }).first().click();
    await expect(page).toHaveURL(/\/en\/pdf-to-excel$/);
    await expect(page.locator('h1')).toContainText('PDF to Excel with Validation Checks');

    await page.getByRole('button', { name: 'Switch to German' }).first().click();
    await expect(page).toHaveURL(/\/de\/pdf-in-excel$/);

    // Trailing-slash normalization removes duplicate slash URLs indexed in Search Console
    await page.goto('/en/guides/automate-monthly-excel-reports-smes/');
    await expect(page).toHaveURL(/\/en\/guides\/automate-monthly-excel-reports-smes$/);
    const articleCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(articleCanonical).toMatch(/\/en\/guides\/automate-monthly-excel-reports-smes$/);
  });

  test('6-9: Single-page team request form in German & English, language switch preservation, validation errors, and Netlify form submission', async ({ page }) => {
    await page.goto('/de/dateipruefung');
    await page.getByLabel('PDF-Tabelle in Excel übertragen').check();
    await page.locator('#contact-company').fill('Test Handels GmbH');

    await page.getByRole('button', { name: 'Zu Englisch wechseln' }).first().click();
    await expect(page).toHaveURL(/\/en\/file-assessment$/);
    await expect(page.getByLabel('Transfer a PDF table to Excel')).toBeChecked();
    await expect(page.locator('#contact-company')).toHaveValue('Test Handels GmbH');

    await page.getByRole('button', { name: 'Submit non-binding file assessment' }).click();
    await expect(page.getByText('Please review the highlighted fields')).toBeVisible();

    await page.locator('#contact-person').fill('Alex Example');
    await page.locator('#contact-email').fill('alex@example.invalid');
    await page.locator('#priv-anonymised').check();
    await page.locator('#priv-minimal').check();
    await page.locator('#priv-read').check();
    await page.getByRole('button', { name: 'Submit non-binding file assessment' }).click();

    await expect(page).toHaveURL(/\/en\/thank-you/);
    await expect(page.getByText(/TK-\d{4}-\d+/).first()).toBeVisible();
    await expect(page.getByText('gratis.webseite26@gmail.com').first()).toBeVisible();
  });

  test('10-11: Free/Pro/Team €0 launch promo pricing page, before-and-after demo, and automated browser Workspace features work end-to-end', async ({ page }) => {
    await page.goto('/de/preise');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '5 €' }).first()).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '29 €' }).first()).toBeVisible();
    await expect(page.getByText('0 €').first()).toBeVisible();
    await page.getByRole('button', { name: /Jährlich \(-20 %\)/i }).click();
    await expect(page.locator('del').filter({ hasText: '4 €' }).first()).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '23 €' }).first()).toBeVisible();
    await page.getByRole('button', { name: /^Monatlich$/i }).click();

    await page.getByRole('button', { name: 'Zu Englisch wechseln' }).first().click();
    await expect(page).toHaveURL(/\/en\/pricing$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '€5' }).first()).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '€29' }).first()).toBeVisible();
    await expect(page.getByText('€0').first()).toBeVisible();
    await page.getByRole('button', { name: /Annual \(-20%\)/i }).click();
    await expect(page.locator('del').filter({ hasText: '€4' }).first()).toBeVisible();
    await expect(page.locator('del').filter({ hasText: '€23' }).first()).toBeVisible();

    await page.goto('/en/example');
    await page.getByRole('tab', { name: /Exception list/i }).click();
    await expect(page.getByText(/Needs confirmation/i).first()).toBeVisible();

    // Test all 3 automated tools in Browser Workspace
    await page.goto('/en/workspace');
    await page.getByRole('button', { name: 'Load sample data' }).click();
    await expect(page.getByText(/Cent-Accurate Control-Total Reconciliation/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Excel Workbook/i })).toBeVisible();

    await page.getByRole('tab', { name: /2\. PDF to Excel/i }).click();
    await page.getByRole('button', { name: /Load Sample PDF/i }).click();
    await expect(page.getByText(/Extracted Table/i)).toBeVisible();
    await expect(page.getByText('INV-401')).toBeVisible();

    await page.getByRole('tab', { name: /3\. Monthly Report Automation/i }).click();
    await page.getByRole('button', { name: /Load Sample/i }).click();
    await expect(page.getByText(/Grouped Breakdown/i)).toBeVisible();
    await expect(page.getByText('NL-104').first()).toBeVisible();
  });

  test('12-13, 18: Responsive mobile navigation, keyboard focus trap, and zero horizontal overflow across all routes at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const route of [...PUBLIC_DE_ROUTES, ...PUBLIC_EN_ROUTES]) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow detected at 320px on ${route}`).toBe(false);
    }

    await page.goto('/de');
    const openMenuBtn = page.getByRole('button', { name: 'Menü öffnen' });
    await openMenuBtn.click();
    await expect(page.getByRole('dialog', { name: 'Mobiles Menü' })).toBeVisible();
    await page.keyboard.press('Tab');
    const activeInsideDrawer = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('#mobile-navigation-drawer'))
    );
    expect(activeInsideDrawer).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Mobiles Menü' })).toBeHidden();
  });

  test('14-15: Production blocker banner on legal page and static SEO/AI crawler assets (robots.txt, sitemap.xml, llms.txt)', async ({ page, request }) => {
    await page.goto('/de/datenschutz');
    await expect(page.getByRole('alert')).toContainText('Veröffentlichung noch blockiert');
    await page.goto('/en/legal-notice');
    await expect(page).toHaveURL(/\/(de|en)$/);

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('Allow: /');
    expect(robotsText).toContain('Disallow: /de/danke');
    expect(robotsText).toContain('OAI-SearchBot');
    expect(robotsText).toContain('ClaudeBot');
    expect(robotsText).toContain('Google-Extended');

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapText = await sitemapRes.text();
    expect(sitemapText).toContain('/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(sitemapText).toContain('/en/guides/clean-datev-csv-excel-without-cloud');

    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsText = await llmsRes.text();
    expect(llmsText).toContain('# TabKlar');
    expect(llmsText).toContain('€5 / month');

    const llmsFullRes = await request.get('/llms-full.txt');
    expect(llmsFullRes.status()).toBe(200);
    expect(await llmsFullRes.text()).toContain('Direct Answer');

    // Interactive Guides hub filtering & article switching DE -> EN
    await page.goto('/de/ratgeber');
    await page.getByRole('button', { name: 'PDF & OCR' }).click();
    await page.getByRole('link', { name: /PDF-Tabellen und Kontoauszüge/i }).first().click();
    await expect(page).toHaveURL(/\/de\/ratgeber\/pdf-tabelle-in-excel-umwandeln-dsgvo$/);
    await expect(page.locator('h1')).toContainText('PDF-Tabellen und Kontoauszüge');
    await page.getByRole('button', { name: 'Zu Englisch wechseln' }).first().click();
    await expect(page).toHaveURL(/\/en\/guides\/convert-pdf-table-to-excel-gdpr$/);
    await expect(page.locator('h1')).toContainText('PDF Table to Excel Without Uploading');
  });

  test('19: Deep file & error test across all 3 Workspace tools (real XLSX/CSV/PDF uploads, downloads, and error rejections)', async ({ page }) => {
    await page.goto('/en/workspace');

    // --- FEATURE 1: Cleanup ---
    // 1A: Unsupported format (.xlsm) and corrupt .xlsx show explicit alert
    const cleanupInput = page.locator('#workspace-panel-cleanup input[type="file"]');
    await cleanupInput.setInputFiles({
      name: 'macro-evil.xlsm',
      mimeType: 'application/vnd.ms-excel.sheet.macroEnabled.12',
      buffer: Buffer.from('fake-macro'),
    });
    await expect(page.locator('#workspace-panel-cleanup [role="alert"]')).toBeVisible();

    await cleanupInput.setInputFiles({
      name: 'corrupt.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from('not-a-valid-zip'),
    });
    await expect(page.locator('#workspace-panel-cleanup [role="alert"]')).toBeVisible();

    // 1B: Valid real .xlsx upload + .xlsx download round-trip
    const xlsxInputRows: SheetData = [
      [
        { type: String, value: 'Order Date' },
        { type: String, value: 'Order ID' },
        { type: String, value: 'Customer' },
        { type: String, value: 'City' },
        { type: String, value: 'SKU' },
        { type: String, value: 'Amount' },
      ],
      [
        { type: Date, value: new Date(Date.UTC(2026, 10, 26)), format: 'yyyy-mm-dd' },
        { type: String, value: 'REAL-101' },
        { type: String, value: 'Nordlicht GmbH' },
        { type: String, value: 'münchen' },
        { type: String, value: 'nl-104' },
        { type: Number, value: 1250.5 },
      ],
      [
        { type: String, value: '01/02/2026' },
        { type: String, value: 'REAL-102' },
        { type: String, value: 'Alpen Studio' },
        { type: String, value: 'hamburg' },
        { type: String, value: 'nl-209' },
        { type: String, value: '1.250' },
      ],
    ];
    const realXlsxBuffer = await writeXlsxFileNode(xlsxInputRows).toBuffer();
    await cleanupInput.setInputFiles({
      name: 'real-orders.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: realXlsxBuffer,
    });

    await expect(page.getByRole('button', { name: /Resolve Exceptions Inline \(1\)/i })).toBeVisible();
    await expect(page.getByText('REAL-102')).toBeVisible();
    await page.getByRole('button', { name: /Verified Records \(1\)/i }).click();
    await expect(page.getByText('REAL-101')).toBeVisible();

    const cleanupDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download Excel Workbook/i }).click();
    const cleanupDownload = await cleanupDownloadPromise;
    const cleanupDlPath = await cleanupDownload.path();
    expect(cleanupDlPath).toBeTruthy();
    const exportedCleanupSheets = await readXlsxFileNode(await fs.readFile(cleanupDlPath!));
    expect(exportedCleanupSheets.map((s) => s.sheet)).toEqual(['Clean_Data', 'Exceptions', 'Control_Totals']);
    expect(exportedCleanupSheets[0].data).toHaveLength(2); // Header + 1 verified row
    expect(exportedCleanupSheets[1].data).toHaveLength(2); // Header + 1 exception row

    // --- FEATURE 2: PDF to Excel (real pdfjs-dist worker extraction) ---
    await page.getByRole('tab', { name: /2\. PDF to Excel/i }).click();
    const pdfInput = page.locator('#workspace-panel-pdf input[type="file"]');

    // 2A: Corrupt PDF error
    await pdfInput.setInputFiles({
      name: 'broken.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('NOT-A-PDF-HEADER'),
    });
    await expect(page.locator('#workspace-panel-pdf [role="alert"]')).toBeVisible();

    // 2B: Scanned / image-only PDF (valid PDF page with 0 text spans) triggers scanned warning
    const emptyTextPdf = buildTestPdf([
      [], // Page 1 has 0 selectable text items -> detected as scanned
    ]);
    await pdfInput.setInputFiles({
      name: 'scanned-page.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(emptyTextPdf),
    });
    await expect(page.locator('#workspace-panel-pdf [role="status"]').filter({ hasText: /scanned/i })).toBeVisible();

    // 2C: Multi-page digital PDF with 2-column letterhead + right-aligned numbers + repeated page 2 header
    const multiPagePdf = buildTestPdf([
      [
        [48, 795, 'Nordlicht Handel GmbH'],
        [440, 795, 'Page 1 of 2'],
        [48, 730, 'Date'],
        [140, 730, 'Invoice ID'],
        [250, 730, 'Description'],
        [480, 730, 'Amount'],
        [48, 705, '26.11.2026'],
        [140, 705, 'PDF-901'],
        [250, 705, 'Thermal Bottle Pack'],
        [458, 705, '1.250,50 EUR'],
      ],
      [
        [48, 730, 'Date'],
        [140, 730, 'Invoice ID'],
        [250, 730, 'Description'],
        [480, 730, 'Amount'],
        [48, 705, '27.11.2026'],
        [140, 705, 'PDF-902'],
        [250, 705, 'Desk Lamp'],
        [476, 705, '349,50 EUR'],
      ],
    ]);
    await pdfInput.setInputFiles({
      name: 'multipage-statement.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(multiPagePdf),
    });
    await expect(page.getByText('PDF-901')).toBeVisible();
    await expect(page.getByText('PDF-902')).toBeVisible();

    const pdfDownloadPromise = page.waitForEvent('download');
    await page.locator('#workspace-panel-pdf').getByRole('button', { name: /Download Excel Workbook/i }).click();
    const pdfDownload = await pdfDownloadPromise;
    const pdfDlPath = await pdfDownload.path();
    const exportedPdfSheets = await readXlsxFileNode(await fs.readFile(pdfDlPath!));
    expect(exportedPdfSheets.map((s) => s.sheet)).toEqual(['Extracted_Table', 'Flagged_Values', 'Summary']);
    expect(exportedPdfSheets[0].data).toHaveLength(3); // Header + 2 extracted rows (no duplicate header or letterhead!)

    // --- FEATURE 3: Monthly Report Consolidation ---
    await page.getByRole('tab', { name: /3\. Monthly Report Automation/i }).click();
    const reportInput = page.locator('#workspace-panel-report input[type="file"][multiple]');

    // 3A: Reject invalid extension
    await reportInput.setInputFiles([
      {
        name: 'invalid.json',
        mimeType: 'application/json',
        buffer: Buffer.from('{}'),
      },
    ]);
    await expect(page.locator('#workspace-panel-report [role="alert"]')).toBeVisible();

    // 3B: Consolidate mixed CSV + real XLSX + schema-mismatch CSV simultaneously
    const csvPart = Buffer.from(
      [
        'Buchungstag;Rechnungsnummer;Kunde;SKU;Warengruppe;Gesamtbetrag',
        '26.11.2026;RPT-01;Nordlicht GmbH;NL-104;Drinkware;1.000,00 €',
        '26.11.2026;RPT-02;Alpen AG;NL-209;Workspace;-100,00 €',
      ].join('\n'),
      'utf-8'
    );
    const missingSchemaCsv = Buffer.from('Notes;Owner\nCheck;Ops', 'utf-8');
    await reportInput.setInputFiles([
      { name: 'shop.csv', mimeType: 'text/csv', buffer: csvPart },
      {
        name: 'marketplace.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: realXlsxBuffer,
      },
      { name: 'incomplete.csv', mimeType: 'text/csv', buffer: missingSchemaCsv },
    ]);

    await expect(page.getByText(/Missing required columns/i)).toBeVisible();
    await expect(page.getByText('NL-104').first()).toBeVisible();

    const reportDownloadPromise = page.waitForEvent('download');
    await page.locator('#workspace-panel-report').getByRole('button', { name: /Download Excel Workbook/i }).click();
    const reportDownload = await reportDownloadPromise;
    const reportDlPath = await reportDownload.path();
    const exportedReportSheets = await readXlsxFileNode(await fs.readFile(reportDlPath!));
    expect(exportedReportSheets.map((s) => s.sheet)).toEqual([
      'KPI_Summary',
      'Consolidated_Data',
      'Exception_List',
    ]);
    expect(exportedReportSheets[1].data.length).toBeGreaterThanOrEqual(4); // Header + 3 verified rows across CSV + XLSX
  });

  test('20: Full disk fixture suite & error-matrix verification in Chromium across all 3 Workspace features', async ({ page }) => {
    const fixture = (relPath: string) => `test-fixtures/${relPath}`;

    await page.goto('/en/workspace');

    // =========================================================================
    // FEATURE 1: Excel & CSV Cleanup disk fixtures + errors + inline resolution
    // =========================================================================
    const cleanupInput = page.locator('#workspace-panel-cleanup input[type="file"]');

    // Error files rejected with role="alert"
    for (const badFile of [
      'feature1-cleanup/10-empty-0bytes.csv',
      'feature1-cleanup/11-whitespace-only.csv',
      'feature1-cleanup/12-corrupt-invalid.xlsx',
      'feature1-cleanup/13-unsupported-macro.xlsm',
      'feature1-cleanup/14-unsupported-legacy.xls',
    ]) {
      await cleanupInput.setInputFiles(fixture(badFile));
      await expect(page.locator('#workspace-panel-cleanup [role="alert"]'), `${badFile} must show alert`).toBeVisible();
    }

    // Oversized > 10 MB file rejected cleanly
    await cleanupInput.setInputFiles({
      name: 'oversized-11mb.csv',
      mimeType: 'text/csv',
      buffer: Buffer.alloc(10 * 1024 * 1024 + 64, 0x41),
    });
    await expect(page.locator('#workspace-panel-cleanup [role="alert"]')).toContainText(/10 MB/);

    // Clean DE UTF-8 BOM CSV -> 4 verified, 0 exceptions
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/01-clean-de-utf8-bom.csv'));
    await expect(page.getByRole('button', { name: /Verified Records \(4\)/i })).toBeVisible();
    await expect(page.getByText('Bäckerei Groß GmbH')).toBeVisible();
    await expect(page.getByText('Bad Homburg')).toBeVisible();

    // Windows-1252 umlauts & trailing minus CSV -> 3 verified, 0 exceptions
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/02-win1252-umlauts-excel-de.csv'));
    await expect(page.getByRole('button', { name: /Verified Records \(3\)/i })).toBeVisible();
    await expect(page.getByText('Bäckerei Müller & Söhne')).toBeVisible();
    await expect(page.getByText('Weißensee Handel GmbH')).toBeVisible();

    // UK/EN quoted commas & CRLF -> 4 verified, 0 exceptions
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/03-uk-en-commas-quotes-crlf.csv'));
    await expect(page.getByRole('button', { name: /Verified Records \(4\)/i })).toBeVisible();
    await expect(page.getByText('Nordlicht, GmbH')).toBeVisible();

    // Tab-delimited .txt with padded whitespace -> 2 verified
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/04-tsv-tab-padded.txt'));
    await expect(page.getByRole('button', { name: /Verified Records \(2\)/i })).toBeVisible();
    await expect(page.getByText('TSV-401')).toBeVisible();

    // Header collision & headers-only edge cases
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/08-header-collision-and-custom.csv'));
    await expect(page.getByRole('button', { name: /Verified Records \(2\)/i })).toBeVisible();
    await expect(page.getByText('ORD-801')).toBeVisible();

    await cleanupInput.setInputFiles(fixture('feature1-cleanup/09-headers-only-no-rows.csv'));
    await expect(page.getByRole('button', { name: /Verified Records \(0\)/i })).toBeVisible();

    // Real .xlsx with banner rows & real .xlsx with errors
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/07-banner-leading-rows.xlsx'));
    await expect(page.getByRole('button', { name: /Verified Records \(2\)/i })).toBeVisible();
    await expect(page.getByText('BANNER-701')).toBeVisible();

    await cleanupInput.setInputFiles(fixture('feature1-cleanup/06-real-clean-and-errors.xlsx'));
    await expect(page.getByRole('button', { name: /Resolve Exceptions Inline \(1\)/i })).toBeVisible();
    await expect(page.getByText('XLS-603')).toBeVisible();

    // All-data-errors CSV: resolve ambiguous row inline & verify formula-safe CSV export
    await cleanupInput.setInputFiles(fixture('feature1-cleanup/05-all-data-errors.csv'));
    await expect(page.getByRole('button', { name: /Resolve Exceptions Inline \(5\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Verified Records \(2\)/i })).toBeVisible();

    // Resolve first ambiguous row (ERR-502) and discard duplicate (err-501)
    await page.getByRole('button', { name: /Discard duplicate/i }).first().click();
    await expect(page.getByRole('button', { name: /Resolve Exceptions Inline \(4\)/i })).toBeVisible();
    await page.getByRole('button', { name: /Confirm as verified/i }).first().click();
    await expect(page.getByRole('button', { name: /Verified Records \(3\)/i })).toBeVisible();

    // Verify safe CSV download neutralises formula payloads (=CMD, -2+3, etc.)
    const safeCsvPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download Cleaned CSV/i }).click();
    const safeCsvDl = await safeCsvPromise;
    const safeCsvText = await fs.readFile((await safeCsvDl.path())!, 'utf8');
    expect(safeCsvText).toContain("'=CMD");

    // =========================================================================
    // FEATURE 2: PDF-to-Excel disk fixtures + scanned + encrypted + corrupt
    // =========================================================================
    await page.getByRole('tab', { name: /2\. PDF to Excel/i }).click();
    const pdfInput = page.locator('#workspace-panel-pdf input[type="file"]');

    for (const badPdf of [
      'feature2-pdf/06-password-encrypted.pdf',
      'feature2-pdf/07-corrupt-invalid.pdf',
      'feature2-pdf/08-empty-0bytes.pdf',
    ]) {
      await pdfInput.setInputFiles(fixture(badPdf));
      await expect(page.locator('#workspace-panel-pdf [role="alert"]'), `${badPdf} must show alert`).toBeVisible();
    }

    await pdfInput.setInputFiles(fixture('feature2-pdf/05-scanned-all-pages.pdf'));
    await expect(page.locator('#workspace-panel-pdf [role="status"]').filter({ hasText: /scanned/i })).toBeVisible();

    await pdfInput.setInputFiles(fixture('feature2-pdf/04-scanned-no-text-page.pdf'));
    await expect(page.getByText('SCN-401')).toBeVisible();
    await expect(page.locator('#workspace-panel-pdf [role="status"]').filter({ hasText: /2/ })).toBeVisible();

    await pdfInput.setInputFiles(fixture('feature2-pdf/03-invoice-mixed-subtotal-and-footer.pdf'));
    await expect(page.getByText('SUB-301')).toBeVisible();
    await expect(page.getByText('SUB-302')).toBeVisible();
    await expect(page.getByText('Gesamtsumme')).toBeHidden();

    await pdfInput.setInputFiles(fixture('feature2-pdf/01-clean-digital-statement.pdf'));
    await expect(page.getByText('CLN-101')).toBeVisible();
    await expect(page.getByText('CLN-103')).toBeVisible();

    await pdfInput.setInputFiles(fixture('feature2-pdf/02-letterhead-right-aligned-multipage.pdf'));
    await expect(page.getByText('MP-201')).toBeVisible();
    await expect(page.getByText('MP-203')).toBeVisible();

    // =========================================================================
    // FEATURE 3: Monthly Report Consolidation disk fixtures + recipes + errors
    // =========================================================================
    await page.getByRole('tab', { name: /3\. Monthly Report Automation/i }).click();
    const reportInput = page.locator('#workspace-panel-report input[type="file"][multiple]');
    const recipeInput = page.locator('#workspace-panel-report input[type="file"][accept=".json"]');

    for (const badReport of [
      'feature3-report/05-empty-0bytes.csv',
      'feature3-report/06-corrupt.xlsx',
      'feature3-report/07-invalid-format.json',
    ]) {
      await reportInput.setInputFiles([fixture(badReport)]);
      await expect(page.locator('#workspace-panel-report [role="alert"]'), `${badReport} must show alert`).toBeVisible();
    }

    // Invalid JSON recipe must trigger alert cleanly
    await recipeInput.setInputFiles(fixture('feature3-report/09-invalid-recipe.json'));
    await expect(page.locator('#workspace-panel-report [role="alert"]')).toBeVisible();

    // Valid JSON recipe (group by category)
    await recipeInput.setInputFiles(fixture('feature3-report/08-valid-recipe.json'));
    await expect(page.locator('#report-groupby')).toHaveValue('category');

    // Upload all 4 monthly fixture files together
    await reportInput.setInputFiles([
      fixture('feature3-report/01-shop-de-november.csv'),
      fixture('feature3-report/02-marketplace-en-november.csv'),
      fixture('feature3-report/03-refunds-november.xlsx'),
      fixture('feature3-report/04-missing-required-columns.csv'),
    ]);

    await expect(page.getByText(/Missing required columns.*04-missing-required-columns\.csv/i)).toBeVisible();
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: 'Drinkware' })).toBeVisible();
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: 'Workspace' })).toBeVisible();
    await expect(page.locator('#workspace-panel-report')).toContainText('1,600.00');

    const reportExportPromise = page.waitForEvent('download');
    await page.locator('#workspace-panel-report').getByRole('button', { name: /Download Excel Workbook/i }).click();
    const reportExportDl = await reportExportPromise;
    const exportedSheets = await readXlsxFileNode(await fs.readFile((await reportExportDl.path())!));
    expect(exportedSheets.map((s) => s.sheet)).toEqual(['KPI_Summary', 'Consolidated_Data', 'Exception_List']);
    expect(exportedSheets[1].data).toHaveLength(5); // Header + 4 verified rows
    expect(exportedSheets[2].data).toHaveLength(6); // Header + 5 exception rows (cross-file dup, bad email+amount, missing SKU, 2 broken-schema rows)
  });

  test('21: Temporary €0 Launch Promo unlocks >1,000-row datasets immediately and Pricing retains offline Pro key activation', async ({ page }) => {
    await page.goto('/en/workspace');
    await page.evaluate(() => window.localStorage.removeItem('tabklar_license_v1'));
    await page.reload();

    await expect(page.getByText(/€0 Launch Offer:.*Up to 100k rows & 250 PDF pages unlocked/i)).toBeVisible();

    // Generate 1,050-row valid CSV — processes immediately with zero paywall gate during Launch Promo
    const rows = ['Order Date;Order ID;Customer;Email;City;SKU;Amount'];
    for (let i = 1; i <= 1050; i += 1) {
      rows.push(`26.11.2026;BIG-${i};Nordlicht GmbH;ops@nordlicht.de;Hamburg;NL-104;10,00 €`);
    }
    const cleanupInput = page.locator('#workspace-panel-cleanup input[type="file"]');
    await cleanupInput.setInputFiles({
      name: 'large-export-1050.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(rows.join('\n'), 'utf8'),
    });

    await expect(page.getByRole('button', { name: /Verified Records \(1,050\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Excel Workbook/i })).toBeVisible();

    // Server-verified license card: old forgeable offline keys must fail,
    // and only a server-confirmed TK1 key activates.
    await page.route('**/api/verify-license', async (route) => {
      const body = JSON.parse(route.request().postData() || '{}');
      const valid = typeof body.key === 'string' && body.key.startsWith('TK1.pro.');
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify(
          valid
            ? { valid: true, tier: 'pro', expiry: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString() }
            : { valid: false }
        ),
      });
    });
    await page.goto('/en/pricing');
    const keyInput = page.getByPlaceholder('TK1.pro.…');
    await keyInput.fill('TKPRO-BAD1-KEY2-ZZZZ');
    await page.getByRole('button', { name: 'Activate Key' }).click();
    await expect(page.getByText(/Invalid license key/i)).toBeVisible();

    const validKey = `TK1.pro.${Math.floor(Date.now() / 1000) + 365 * 24 * 3600}.testnonce1.${'A'.repeat(43)}`;
    await keyInput.fill(validKey);
    await page.getByRole('button', { name: 'Activate Key' }).click();
    await expect(page.getByText(/PRO PASS active on this device/i)).toBeVisible();
  });

  test('22: Worst-case real benchmark PDFs (tabula-frx & camelot-twotables), Visual Grid Overlay, multi-sheet XLSX switching & batch dialect resolution in DE/EN', async ({ page }) => {
    const benchmark = (name: string) => `test-fixtures/benchmark-worst-case/${name}`;

    // 1. German Workspace: Multi-sheet XLSX auto-pick + worksheet switch + DATEV & Batch Dialect Resolution + Column M+ export
    await page.goto('/de/werkzeug');
    const multiSheets = await writeXlsxFileNode([
      {
        sheet: 'Deckblatt',
        data: [[{ type: String, value: 'Monatsreport Übersicht' }]],
      },
      {
        sheet: 'Bestellungen',
        data: [
          [
            { type: String, value: 'Bestelldatum' },
            { type: String, value: 'Bestell-Nr.' },
            { type: String, value: 'Kunde' },
            { type: String, value: 'SKU' },
            { type: String, value: 'Betrag' },
            { type: String, value: 'Projektcode' },
          ],
          [
            { type: String, value: '26.11.2026' },
            { type: String, value: 'DE-100' },
            { type: String, value: 'Hanse Handel GmbH' },
            { type: String, value: 'SKU-A' },
            { type: String, value: '450,00 €' },
            { type: String, value: 'KST-700' },
          ],
          [
            { type: String, value: '27.11.2026' },
            { type: String, value: 'DE-101' },
            { type: String, value: 'Nordlicht GmbH' },
            { type: String, value: 'SKU-A' },
            { type: String, value: '120,50 €' },
            { type: String, value: 'KST-700' },
          ],
          [
            { type: String, value: '01/02/2026' },
            { type: String, value: 'DE-102' },
            { type: String, value: 'Alpen AG' },
            { type: String, value: 'SKU-B' },
            { type: String, value: '1.250' },
            { type: String, value: 'KST-800' },
          ],
        ],
      },
    ]).toBuffer();

    const cleanupInput = page.locator('#workspace-panel-cleanup input[type="file"]');
    await cleanupInput.setInputFiles({
      name: 'multisheet-erp.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: multiSheets,
    });

    // Auto-picked Bestellungen over Deckblatt, exposes #cleanup-sheet-select, preserves Projektcode, shows 1-click Batch Dialect card
    await expect(page.locator('#cleanup-sheet-select')).toHaveValue('Bestellungen');
    await expect(page.getByText('DE-102')).toBeVisible();

    await page.getByRole('button', { name: 'TT/MM/JJJJ auf offene Daten anwenden' }).click();
    await page.getByRole('button', { name: /Deutsches Zahlenformat .* auf offene Beträge/i }).click();
    await expect(page.getByRole('button', { name: /Geprüfte Datensätze \(3\)/i })).toBeVisible();

    // Verify Column M+ Projektcode survived into XLSX download
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Excel-Arbeitsmappe .* herunterladen/i }).click();
    const dlPath = await (await dlPromise).path();
    const dlSheets = await readXlsxFileNode(await fs.readFile(dlPath!));
    expect(dlSheets[0].data[0][12]).toBe('Projektcode');
    expect(dlSheets[0].data[1][12]).toBe('KST-700');

    // 2. German Workspace PDF-to-Excel: real tabula-frx.pdf (44 rows Lattice) + camelot-twotables.pdf + Visual Grid Overlay
    await page.getByRole('tab', { name: /2\. PDF in Excel/i }).click();
    const pdfInput = page.locator('#workspace-panel-pdf input[type="file"]');

    await pdfInput.setInputFiles(benchmark('tabula-frx.pdf'));
    await expect(page.getByText('AALAEI, BEHZAD')).toBeVisible();
    await expect(page.getByText('Linien-Erkennung')).toBeVisible();

    await pdfInput.setInputFiles(benchmark('camelot-twotables.pdf'));
    await expect(page.locator('#pdf-segment-select')).toBeVisible();

    // Open Visual Grid Overlay editor, verify canvas renders, re-extract cleanly with user grid override
    await page.getByRole('button', { name: 'Visuellen Raster-Editor öffnen' }).click();
    await expect(page.getByText('Visueller Spalten- & Bereichseditor')).toBeVisible();
    const gridCanvas = page.locator('#workspace-panel-pdf canvas');
    await expect(gridCanvas).toBeVisible();
    await page.getByRole('button', { name: 'Mit Raster neu extrahieren' }).click();
    await expect(page.getByText('Benutzer-Raster')).toBeVisible();
  });

  test('23: 1,000+ Scale Germany & European + Worst-Case E2E Accuracy Across All 3 Workspace Features & XLSX Downloads', async ({ page }) => {
    await page.goto('/en/workspace');

    // Feature 1 (Cleanup): 1,000 clean DE/AT/CH/FR/UK rows + 100 worst-case rows = 1,100 rows total
    const cleanupLines = [
      'Date;Order ID;Customer;Email;City;SKU;Category;Amount;Kostenstelle',
    ];
    for (let i = 1; i <= 1000; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const amt = i % 3 === 0 ? `CHF 1'250.50` : i % 3 === 1 ? `1.250,50 €` : `£1,000.00`;
      const city = i % 2 === 0 ? 'münchen' : 'zürich';
      cleanupLines.push(
        `${day}.11.2026;EU-${i};Bäckerei Nord ${i};ops${i}@firma.de;${city};SKU-${(i % 20) + 1};Hardware;${amt};KST-${i % 10}`
      );
    }
    // 50 invalid emails + 50 exact duplicates
    for (let i = 1; i <= 50; i += 1) {
      cleanupLines.push(
        `01.11.2026;BAD-${i};Bad Co;bad@@mail;berlin;SKU-1;Hardware;100,00 €;KST-ERR`
      );
    }
    for (let i = 1; i <= 50; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const amt = i % 3 === 0 ? `CHF 1'250.50` : i % 3 === 1 ? `1.250,50 €` : `£1,000.00`;
      cleanupLines.push(
        `${day}.11.2026;eu-${i};Bäckerei Nord ${i};ops${i}@firma.de;münchen;SKU-${(i % 20) + 1};Hardware;${amt};KST-DUP`
      );
    }

    const cleanupInput = page.locator('#workspace-panel-cleanup input[type="file"]');
    await cleanupInput.setInputFiles({
      name: 'europe-1100-cleanup.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(cleanupLines.join('\n'), 'utf-8'),
    });

    await expect(page.getByRole('button', { name: /Verified Records \(1,000\)/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Resolve Exceptions Inline \(100\)/i })).toBeVisible();

    const dl1Promise = page.waitForEvent('download');
    await page.locator('#workspace-panel-cleanup').getByRole('button', { name: 'Download Excel Workbook (.xlsx)' }).click();
    const dl1Path = await (await dl1Promise).path();
    const dl1Sheets = await readXlsxFileNode(await fs.readFile(dl1Path!));
    expect(dl1Sheets[0].data).toHaveLength(1001); // Header + 1,000 verified rows
    expect(dl1Sheets[1].data).toHaveLength(101);  // Header + 100 exception rows

    // Feature 2 (PDF-to-Excel): 35-page (1,050 rows) European PDF + Gesamtsumme footer proof
    await page.getByRole('tab', { name: /2\. PDF to Excel/i }).click();
    const pages35: Array<Array<[number, number, string]>> = [];
    let expectedPdfCents = 0;
    for (let p = 1; p <= 35; p += 1) {
      const lines: Array<[number, number, string]> = [
        [48, 765, 'Date'],
        [140, 765, 'Invoice ID'],
        [250, 765, 'Description'],
        [465, 765, 'Amount'],
      ];
      for (let r = 0; r < 30; r += 1) {
        const idx = (p - 1) * 30 + r + 1;
        const y = 740 - r * 20;
        const cents = idx % 20 === 0 ? -15000 : 25000 + (idx % 50) * 100;
        expectedPdfCents += cents;
        const amtFmt = `${(cents / 100).toFixed(2).replace('.', ',')} EUR`;
        lines.push([48, y, '26.11.2026'], [140, y, `INV-${idx}`], [250, y, `EU Item ${idx}`], [465, y, amtFmt]);
      }
      if (p === 35) {
        lines.push([48, 108, 'Gesamtsumme'], [465, 108, `${(expectedPdfCents / 100).toFixed(2).replace('.', ',')} EUR`]);
      }
      pages35.push(lines);
    }

    const pdfInput = page.locator('#workspace-panel-pdf input[type="file"]');
    await pdfInput.setInputFiles({
      name: 'eu-35-pages-1050-rows.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(buildTestPdf(pages35)),
    });

    await expect(page.locator('#workspace-panel-pdf').getByText(/Arithmetic proof verified/i)).toBeVisible({ timeout: 15000 });
    const dl2Promise = page.waitForEvent('download');
    await page.locator('#workspace-panel-pdf').getByRole('button', { name: 'Download Excel Workbook (.xlsx)' }).click();
    const dl2Path = await (await dl2Promise).path();
    const dl2Sheets = await readXlsxFileNode(await fs.readFile(dl2Path!));
    expect(dl2Sheets[0].data).toHaveLength(1051); // Header + 1,050 extracted PDF rows

    // Feature 3 (Monthly Report): 1,100 rows across DE + CH + UK CSVs + 1 broken-schema worst-case file
    await page.getByRole('tab', { name: /3\. Monthly Report/i }).click();
    const deFile = ['Datum;Bestell-Nr.;Kunde;SKU;Kategorie;Betrag'];
    for (let i = 1; i <= 500; i += 1) {
      deFile.push(`26.11.2026;DE-R-${i};Nord GmbH;SKU-${i % 10};Hardware;100,00 €`);
    }
    const chFile = ['Datum;Order ID;Customer;SKU;Category;Amount'];
    for (let i = 1; i <= 300; i += 1) {
      chFile.push(`27.11.2026;CH-R-${i};Alpen AG;SKU-${i % 10};Software;CHF 200.00`);
    }
    const ukFile = ['Date,Order ID,Customer,SKU,Category,Amount'];
    for (let i = 1; i <= 300; i += 1) {
      ukFile.push(`2026-11-28,UK-R-${i},Thames Ltd,SKU-${i % 10},Hardware,£150.00`);
    }
    const brokenFile = 'Datum;Notes\n01.11.2026;Broken schema file without ID or Amount';

    const reportInput = page.locator('#workspace-panel-report input[type="file"][multiple]');
    await reportInput.setInputFiles([
      { name: 'de-500.csv', mimeType: 'text/csv', buffer: Buffer.from(deFile.join('\n'), 'utf-8') },
      { name: 'ch-300.csv', mimeType: 'text/csv', buffer: Buffer.from(chFile.join('\n'), 'utf-8') },
      { name: 'uk-300.csv', mimeType: 'text/csv', buffer: Buffer.from(ukFile.join('\n'), 'utf-8') },
      { name: 'broken-schema.csv', mimeType: 'text/csv', buffer: Buffer.from(brokenFile, 'utf-8') },
    ]);

    await expect(
      page.locator('#workspace-panel-report').getByText(/Missing required columns in broken-schema\.csv/i)
    ).toBeVisible();
    await expect(page.locator('#workspace-panel-report').getByText('1,100').first()).toBeVisible();

    const dl3Promise = page.waitForEvent('download');
    await page.locator('#workspace-panel-report').getByRole('button', { name: 'Download Excel Workbook (.xlsx)' }).click();
    const dl3Path = await (await dl3Promise).path();
    const dl3Sheets = await readXlsxFileNode(await fs.readFile(dl3Path!));
    const consTab = dl3Sheets.find((s) => s.sheet === 'Consolidated_Data')?.data ?? [];
    expect(consTab).toHaveLength(1101); // Header + 1,100 consolidated rows
  });

  test('24: Article Claims E2E (DATEV S/H & eBay 01067 Text, Shopify Name/#1042 & Refunds, Amazon .txt & Tab 3 Batch Dialect, Recipe Switch & XLSX)', async ({ page }) => {
    await page.goto('/en/workspace');

    // 1. Tab 1 Cleanup: DATEV S/H + eBay leading zero PLZ 01067 + 12-digit Item ID
    const ebayDatevCsv = [
      'EXTF;700;21;"Buchungsstapel";12;20261101;20261130;"NL";;;01.11.2026;30.11.2026',
      'Belegdatum;Belegfeld 1;Buchungstext;Soll-/Haben-Kennzeichen;Vorgang;PLZ;Item ID;Umsatz',
      '26.11.2026;EB-01;Bäckerei Nord GmbH;S;Verkauf;01067;254012345678;250,00 €',
      '27.11.2026;EB-02;Bäckerei Nord GmbH;H;Erstattung;01067;254012345678;50,00 €',
    ].join('\n');

    await page.locator('#workspace-panel-cleanup input[type="file"]').setInputFiles({
      name: 'datev-ebay.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(ebayDatevCsv, 'utf8'),
    });

    await expect(page.getByRole('button', { name: /Verified Records \(2\)/i })).toBeVisible();
    const dl1Promise = page.waitForEvent('download');
    await page.locator('#workspace-panel-cleanup').getByRole('button', { name: 'Download Excel Workbook (.xlsx)' }).click();
    const dl1Path = await (await dl1Promise).path();
    const dl1Sheets = await readXlsxFileNode(await fs.readFile(dl1Path!));
    const hdr1 = dl1Sheets[0].data[0].map(String);
    expect(hdr1).toContain('Soll-/Haben-Kennzeichen');
    expect(dl1Sheets[0].data[1][hdr1.indexOf('Soll-/Haben-Kennzeichen')]).toBe('S');
    expect(dl1Sheets[0].data[1][hdr1.indexOf('PLZ')]).toBe('01067');
    expect(dl1Sheets[0].data[1][hdr1.indexOf('Item ID')]).toBe('254012345678');
    expect(dl1Sheets[0].data[2][9]).toBe(-50);

    // 2. Tab 3 Monthly Report: Shopify Orders CSV + Amazon .txt (with ambiguous date/number) + eBay CSV
    await page.getByRole('tab', { name: /3\. Monthly Report/i }).click();

    const shopifyCsv = [
      'Name,Email,Financial Status,Created at,Currency,Total,Billing Name,Billing City,Lineitem sku',
      '#1042,anna@shop.de,paid,2026-11-03 14:22:10 +0100,EUR,120.00,Anna Becker,berlin,SHP-100',
      '#1043,max@shop.de,refunded,2026-11-05 09:15:00 +0100,EUR,20.00,Max Klein,hamburg,SHP-100',
    ].join('\n');

    const amazonTxt = [
      'Datum/Uhrzeit\tBestellnummer\tTyp\tSKU\tGesamt',
      '01/02/2026\t302-9999999-1111111\tBestellung\tAMZ-200\t1.250',
      '10.11.2026\t302-8888888-2222222\tErstattung\tAMZ-200\t30,00 €',
    ].join('\n');

    const reportInput = page.locator('#workspace-panel-report input[type="file"][multiple]');
    await reportInput.setInputFiles([
      { name: 'shopify_orders.csv', mimeType: 'text/csv', buffer: Buffer.from(shopifyCsv, 'utf8') },
      { name: 'amazon_de.txt', mimeType: 'text/plain', buffer: Buffer.from(amazonTxt, 'utf8') },
    ]);

    // Tab 3 shows 3 verified + 1 open ambiguous exception (01/02/2026 + 1.250), exposes 1-click batch dialect bar
    const applyDdMmBtn = page.locator('#workspace-panel-report').getByRole('button', { name: /Apply DD\/MM\/YYYY to open dates/i });
    await expect(applyDdMmBtn).toBeVisible();
    await applyDdMmBtn.click();

    const applyDeNumBtn = page.locator('#workspace-panel-report').getByRole('button', { name: /Apply German decimals \(1\.250,50\) to open amounts/i });
    await expect(applyDeNumBtn).toBeVisible();
    await applyDeNumBtn.click();

    // Wait for dialect resolution to finish: 4 verified rows, Net Revenue = 120 - 20 + 1250 - 30 = €1,320.00
    await expect(page.locator('#workspace-panel-report')).toContainText('1,320.00');

    // Switch Grouping in Tab 3 to Month & Source File dynamically
    await page.locator('#report-groupby').selectOption('month');
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: '2026-11' })).toBeVisible();
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: '2026-02' })).toBeVisible();

    await page.locator('#report-groupby').selectOption('sourceFile');
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: 'shopify_orders.csv' })).toBeVisible();
    await expect(page.locator('#workspace-panel-report').getByRole('cell', { name: 'amazon_de.txt' })).toBeVisible();

    const dl3Promise = page.waitForEvent('download');
    await page.locator('#workspace-panel-report').getByRole('button', { name: 'Download Excel Workbook (.xlsx)' }).click();
    const dl3Path = await (await dl3Promise).path();
    const dl3Sheets = await readXlsxFileNode(await fs.readFile(dl3Path!));
    expect(dl3Sheets.map((s) => s.sheet)).toEqual(['KPI_Summary', 'Consolidated_Data', 'Exception_List']);
    expect(dl3Sheets[1].data).toHaveLength(5); // Header + 4 resolved verified rows
    expect(dl3Sheets[2].data).toHaveLength(1); // Header only, 0 remaining exceptions
  });

  test('25: Non-blocking post-export Feedback prompt & FeedbackDialog modal work cleanly in DE and EN (including 320px mobile)', async ({ page }) => {
    const capturedRequests: Array<{ url: string; body: Record<string, unknown> }> = [];
    page.on('request', (req) => {
      if (req.url().includes('script.google.com/macros/s/') && req.method() === 'POST') {
        try {
          capturedRequests.push({
            url: req.url(),
            body: JSON.parse(req.postData() || '{}') as Record<string, unknown>,
          });
        } catch {
          // ignore
        }
      }
    });

    // 1. German Workspace: upload real CSV, export XLSX -> non-blocking banner appears, open dialog via 5-star button
    await page.goto('/de/werkzeug');
    const csvContent = 'Datum;Bestell-Nr.;Kunde;Betrag\n26.11.2026;ORD-901;Muster GmbH;149,00 €\n';
    await page.locator('#workspace-panel-cleanup input[type="file"]').setInputFiles({
      name: 'real-orders.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csvContent, 'utf-8'),
    });

    await expect(page.getByRole('button', { name: /Geprüfte Datensätze \(1\)/i })).toBeVisible();
    const dlPromise = page.waitForEvent('download');
    await page.locator('#workspace-panel-cleanup').getByRole('button', { name: 'Excel-Arbeitsmappe (.xlsx) herunterladen' }).click();
    await dlPromise;

    const promptBanner = page.getByRole('complementary', { name: /Export abgeschlossen/i });
    await expect(promptBanner).toBeVisible();

    // Ensure non-blocking banner lets user still click Workspace tabs freely before opening dialog
    await promptBanner.getByRole('button', { name: /5 von 5 Sternen auswählen/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#tabklar-fb-tool')).toHaveValue('cleanup');

    await dialog.locator('#tabklar-fb-message').fill('DATEV- und Shopify-Spalten wurden sauber erkannt.');
    await dialog.locator('#tabklar-fb-email').fill('team@beispiel.de');
    await dialog.getByRole('button', { name: 'Feedback senden' }).click();

    await expect(dialog.getByText('Vielen Dank für Ihr Feedback!')).toBeVisible();
    await expect(dialog.getByText(/Referenz: FB-/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Schließen', exact: true }).click();
    await expect(dialog).toBeHidden();

    // Anonymous usage counter is ON by default: a usage payload (tool/action/
    // locale/scale bucket only) is sent on export. Feedback also sends.
    expect(capturedRequests.some((r) => r.body.type === 'usage' && r.body.tool === 'cleanup')).toBe(true);
    expect(capturedRequests.some((r) => r.body.type === 'feedback' && r.body.rating === 5 && r.body.tool === 'cleanup')).toBe(true);

    // 2. English Workspace at 320px mobile: open FeedbackDialog from header button, check zero horizontal overflow
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/en/workspace');
    await page.getByRole('button', { name: 'Give feedback' }).first().click();

    const enDialog = page.getByRole('dialog');
    await expect(enDialog).toBeVisible();
    await enDialog.locator('#tabklar-fb-category').selectOption('feature_request');
    await enDialog.locator('#tabklar-fb-message').fill('Please add Klarna payout CSV preset.');
    await enDialog.getByRole('button', { name: 'Send feedback' }).click();

    await expect(enDialog.getByText('Thank you for your feedback!')).toBeVisible();
    await enDialog.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(enDialog).toBeHidden();

    const overflowPx = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflowPx).toBeLessThanOrEqual(1);
  });

  test('26: Desktop header has unique destinations, Homepage cards have accessible link names, and 320px Pricing CTAs do not clip', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/de');

    // 1. Desktop header links should have unique hrefs (no duplicate /werkzeug or overlapping /leistungen in top bar)
    const headerHrefs = await page.evaluate(() => {
      const header = document.querySelector('header');
      if (!header) return [];
      return Array.from(header.querySelectorAll('a[href]'))
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => el.getAttribute('href') || '');
    });
    expect(new Set(headerHrefs).size).toBe(headerHrefs.length);
    expect(headerHrefs).toContain('/de/werkzeug/e-rechnung-pruefen');
    expect(headerHrefs).toContain('/de/werkzeug');

    // 2. All links inside Homepage Quick-Tools cards must have non-empty accessible text
    const emptyHomeLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('main a[href]'))
        .filter((a) => !(a.textContent || a.getAttribute('aria-label') || '').trim())
        .map((a) => a.getAttribute('href'));
    });
    expect(emptyHomeLinks).toEqual([]);

    // 3. Footer still exposes Solutions Overview & individual tool SEO routes
    await expect(page.locator('footer a[href="/de/leistungen"]')).toBeVisible();
    await expect(page.locator('footer a[href="/de/excel-bereinigung"]')).toBeVisible();
    await expect(page.locator('footer a[href="/de/pdf-in-excel"]')).toBeVisible();
    await expect(page.locator('footer a[href="/de/monatsreport-automatisierung"]')).toBeVisible();

    // 4. At 320px viewport on Pricing and Home pages, no CTA button overflows horizontally
    await page.setViewportSize({ width: 320, height: 740 });
    for (const url of ['/de/preise', '/en/pricing', '/de', '/en']) {
      await page.goto(url);
      const metrics = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        const clippedBtns = Array.from(document.querySelectorAll('main a[href], main button'))
          .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
          .map((el) => `${el.textContent?.trim()} (${el.scrollWidth}>${el.clientWidth})`);
        return { overflow, clippedBtns };
      });
      expect(metrics.overflow, `Horizontal overflow on ${url}`).toBeLessThanOrEqual(1);
      expect(metrics.clippedBtns, `Clipped CTAs on ${url}`).toEqual([]);
    }
  });
});

function buildTestPdf(pages: Array<Array<[number, number, string]>>): Uint8Array {
  const pageCount = pages.length;
  const pageObjStart = 4; // 1=Catalog, 2=Pages, 3=Helvetica Font
  const pageRefs = pages.map((_, idx) => `${pageObjStart + idx * 2} 0 R`).join(' ');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${pageRefs}] /Count ${pageCount} >>\nendobj\n`,
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  pages.forEach((lines, idx) => {
    const pageObjId = pageObjStart + idx * 2;
    const contentObjId = pageObjId + 1;
    const stream =
      lines.length > 0
        ? [
            'BT',
            '/F1 10 Tf',
            ...lines.map(([x, y, txt]) => `1 0 0 1 ${x} ${y} Tm (${txt.replace(/[()\\]/g, '\\$&')}) Tj`),
            'ET',
          ].join('\n')
        : 'q Q';
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentObjId} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`
    );
    objects.push(`${contentObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}
