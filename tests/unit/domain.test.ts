import { describe, expect, it } from 'vitest';
import {
  checkCleanupQuota,
  checkEInvoiceBatchQuota,
  checkEInvoiceLineQuota,
  checkPdfQuota,
  checkReportQuota,
  FREE_TIER_LIMITS,
  getEInvoiceEntitlements,
  PRICING_PLANS,
} from '../../src/config/pricing';
import {
  activateOfflineLicense,
  clearActiveLicense,
  createOfflineLicenseKey,
  readActiveLicense,
  verifyLicenseKeyFormat,
} from '../../src/config/licensing';
import { calculateDeletionDeadline, getRetentionStatus } from '../../src/config/retention';
import { DEFAULT_ASSESSMENT_INPUT, evaluateAssessment } from '../../src/domain/assessmentEngine';
import {
  applyExceptionResolution,
  escapeSpreadsheetFormula,
  parseCsvText,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import { reconcileControlTotal } from '../../src/domain/controlTotal';
import { buildSyntheticValidationReport } from '../../src/domain/dataQualityPreview';
import { renderBilingualEmail } from '../../src/domain/emailTemplates';
import { buildSafeCsvExport } from '../../src/domain/exportWorkbook';
import { validateSampleFileDescriptor } from '../../src/domain/fileValidation';
import {
  addCents,
  formatCurrencyCents,
  formatDateLocalized,
  formatInteger,
  parseLocaleDate,
  parseLocaleMoney,
} from '../../src/domain/moneyAndDates';
import { extractTableFromPositionedItems, generateSampleInvoicePdfBytes } from '../../src/domain/pdfTableEngine';
import { buildMonthlyReportWithArquero, buildSampleMonthlySourceFiles, DEFAULT_REPORT_RECIPE } from '../../src/domain/reportEngine';
import { deResources, enResources } from '../../src/i18n/index';
import { detectLocaleFromBrowser } from '../../src/i18n/localeConfig';
import { checkTranslationParity } from '../../src/i18n/parityCheck';
import { translateRoutePath } from '../../src/i18n/routeMap';

describe('Money and Date Parsing & Formatting', () => {
  it('parses German money formats accurately in integer cents', () => {
    expect(parseLocaleMoney('1.250,50 €')).toMatchObject({ cents: 125050, ambiguous: false, detectedLocale: 'de-DE' });
    expect(parseLocaleMoney('85.430,20 €')).toMatchObject({ cents: 8543020, ambiguous: false });
    expect(parseLocaleMoney('-19,99 €')).toMatchObject({ cents: -1999, ambiguous: false });
  });

  it('parses English/international money formats accurately in integer cents', () => {
    expect(parseLocaleMoney('1,250.50')).toMatchObject({ cents: 125050, ambiguous: false, detectedLocale: 'en-GB' });
    expect(parseLocaleMoney('85,430.20')).toMatchObject({ cents: 8543020, ambiguous: false });
    expect(parseLocaleMoney('-19.99')).toMatchObject({ cents: -1999, ambiguous: false });
  });

  it('flags ambiguous number separators instead of silently guessing', () => {
    expect(parseLocaleMoney('1.250')).toMatchObject({
      cents: null,
      ambiguous: true,
      confidence: 'confirmation_required',
    });
    expect(parseLocaleMoney('1,250')).toMatchObject({
      cents: null,
      ambiguous: true,
      confidence: 'confirmation_required',
    });
  });

  it('parses German and ISO dates cleanly and flags ambiguous dates', () => {
    expect(parseLocaleDate('26.11.2026')).toMatchObject({ isoDate: '2026-11-26', ambiguous: false });
    expect(parseLocaleDate('1.2.2026')).toMatchObject({ isoDate: '2026-02-01', ambiguous: false });
    expect(parseLocaleDate('01.02.26')).toMatchObject({ isoDate: '2026-02-01', ambiguous: false });
    expect(parseLocaleDate('2026-11-26')).toMatchObject({ isoDate: '2026-11-26', ambiguous: false, detectedLocale: 'iso' });

    expect(parseLocaleDate('01/02/2026')).toMatchObject({
      isoDate: null,
      ambiguous: true,
      confidence: 'confirmation_required',
    });
    expect(parseLocaleDate('10.11.12')).toMatchObject({
      isoDate: null,
      ambiguous: true,
      confidence: 'confirmation_required',
    });
  });

  it('formats currency, numbers, and dates with Intl for de-DE and en-GB', () => {
    const deMoney = formatCurrencyCents(125050, 'de-DE').replace(/\u00a0/g, ' ');
    expect(deMoney).toBe('1.250,50 €');
    expect(formatCurrencyCents(125050, 'en-GB')).toBe('€1,250.50');
    expect(formatInteger(12500, 'de-DE')).toBe('12.500');
    expect(formatInteger(12500, 'en-GB')).toBe('12,500');
    expect(formatDateLocalized('2026-11-26', 'de-DE')).toBe('26.11.2026');
    expect(formatDateLocalized('2026-11-26', 'en-GB')).toBe('26/11/2026');
    expect(addCents(10, 20)).toBe(30);

    // Prevent negative zero sign rendering
    expect(formatCurrencyCents(-0, 'de-DE').replace(/\u00a0/g, ' ')).toBe('0,00 €');
    expect(formatCurrencyCents(-0, 'en-GB')).toBe('€0.00');
  });
});

describe('Internationalization, Route Translation & Parity', () => {
  it('preserves equivalent page across German and English route translation', () => {
    expect(translateRoutePath('/de/pdf-in-excel', 'en-GB')).toBe('/en/pdf-to-excel');
    expect(translateRoutePath('/en/file-assessment', 'de-DE', '?service=pdf_to_excel&secret=ignore')).toBe(
      '/de/dateipruefung?service=pdf_to_excel'
    );
    expect(translateRoutePath('/de/unknown-route', 'en-GB')).toBe('/en');
  });

  it('detects German vs English browser preference correctly', () => {
    expect(detectLocaleFromBrowser(['de-AT', 'en-GB'])).toBe('de-DE');
    expect(detectLocaleFromBrowser(['fr-FR', 'en-US'])).toBe('en-GB');
  });

  it('maintains 100% key parity and zero unresolved placeholders across all 19 namespaces', () => {
    const report = checkTranslationParity(deResources, enResources);
    expect(report.missingInEn).toEqual([]);
    expect(report.missingInDe).toEqual([]);
    expect(report.unresolvedPlaceholders).toEqual([]);
    expect(report.ok).toBe(true);
  });
});

describe('Pricing Quotas, Offline Licensing, Assessment Rules & Control Totals', () => {
  it('defines DACH/EU €0 Free, €5/mo Pro Pass and €29/mo Team plans with -20% annual rates', () => {
    expect(PRICING_PLANS).toEqual([
      { id: 'free', priceCents: 0, billingCycle: 'free' },
      {
        id: 'pro',
        priceCents: 500,
        annualMonthlyPriceCents: 400,
        annualTotalPriceCents: 4800,
        billingCycle: 'monthly',
        recommended: true,
      },
      {
        id: 'team',
        priceCents: 2900,
        annualMonthlyPriceCents: 2300,
        annualTotalPriceCents: 27600,
        billingCycle: 'monthly',
      },
    ]);
  });

  it('enforces Free tier limits cleanly and unlocks all quotas for Pro Pass', () => {
    expect(checkCleanupQuota(FREE_TIER_LIMITS.maxCleanupRows, false).allowed).toBe(true);
    expect(checkCleanupQuota(FREE_TIER_LIMITS.maxCleanupRows + 1, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'rows',
      actualCount: 1001,
      limitCount: 1000,
    });
    expect(checkCleanupQuota(25000, true).allowed).toBe(true);

    expect(checkPdfQuota(FREE_TIER_LIMITS.maxPdfPages, false).allowed).toBe(true);
    expect(checkPdfQuota(FREE_TIER_LIMITS.maxPdfPages + 1, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'pages',
    });
    expect(checkPdfQuota(40, true).allowed).toBe(true);

    expect(checkReportQuota(FREE_TIER_LIMITS.maxReportFiles, 500, false).allowed).toBe(true);
    expect(checkReportQuota(FREE_TIER_LIMITS.maxReportFiles + 1, 500, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'files',
    });
    expect(checkReportQuota(2, FREE_TIER_LIMITS.maxReportRows + 1, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'rows',
    });
    expect(checkReportQuota(12, 50000, true).allowed).toBe(true);

    expect(FREE_TIER_LIMITS.maxEInvoiceLines).toBe(100);
    expect(checkEInvoiceLineQuota(100, false).allowed).toBe(true);
    expect(checkEInvoiceLineQuota(101, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'einvoiceLines',
      actualCount: 101,
      limitCount: 100,
    });
    expect(checkEInvoiceLineQuota(120, true).allowed).toBe(true);
    expect(checkEInvoiceBatchQuota(1, false).allowed).toBe(true);
    expect(checkEInvoiceBatchQuota(3, false)).toMatchObject({
      allowed: false,
      exceededMetric: 'einvoiceBatchFiles',
      actualCount: 3,
      limitCount: 1,
    });
    expect(checkEInvoiceBatchQuota(50, true).allowed).toBe(true);
    expect(getEInvoiceEntitlements(false)).toMatchObject({
      tier: 'free',
      maxLines: 100,
      maxBatchFiles: 1,
      canBatch: false,
      canDownloadEvidenceReports: false,
      canViewCorrectionGuides: false,
    });
    expect(getEInvoiceEntitlements(true)).toMatchObject({
      tier: 'pro',
      maxLines: 10_000,
      maxBatchFiles: 50,
      canBatch: true,
      canDownloadEvidenceReports: true,
      canViewCorrectionGuides: true,
    });
  });

  it('generates and verifies deterministic offline Pro & Team license keys cleanly', () => {
    const proKey = createOfflineLicenseKey('pro', '2026', 'AB12');
    expect(proKey).toMatch(/^TKPRO-2026-AB12-[2-9A-HJ-NP-Z]{4}$/);
    expect(verifyLicenseKeyFormat(proKey.toLowerCase())).toMatchObject({ valid: true, tier: 'pro' });

    const teamKey = createOfflineLicenseKey('team', 'TEAM', '9001');
    expect(teamKey).toMatch(/^TKTEAM-TEAM-9001-[2-9A-HJ-NP-Z]{4}$/);
    expect(verifyLicenseKeyFormat(teamKey)).toMatchObject({ valid: true, tier: 'team' });

    // Tampered checksum fails verification
    const tampered = `${proKey.slice(0, -1)}${proKey.endsWith('A') ? 'B' : 'A'}`;
    expect(verifyLicenseKeyFormat(tampered).valid).toBe(false);
    expect(verifyLicenseKeyFormat('RANDOM-INVALID-KEY').valid).toBe(false);

    clearActiveLicense();
    expect(readActiveLicense()).toBeNull();
    const act = activateOfflineLicense(proKey);
    expect(act.ok).toBe(true);
    expect(readActiveLicense()).toMatchObject({ tier: 'pro' });
    clearActiveLicense();
  });

  it('evaluates complexity rules and suitability score deterministically', () => {
    const simpleRes = evaluateAssessment({
      ...DEFAULT_ASSESSMENT_INPUT,
      goal: 'excel_cleanup',
      frequency: 'one_off',
      fileType: 'csv',
      fileCount: 1,
      rowCount: 1200,
    });
    expect(simpleRes.complexity).toBe('simple');

    const reviewRes = evaluateAssessment({
      ...DEFAULT_ASSESSMENT_INPUT,
      goal: 'pdf_to_excel',
      fileType: 'pdf',
      hasHandwriting: true,
      needsLiveApi: true,
    });
    expect(reviewRes.complexity).toBe('individual_review');
    expect(reviewRes.suitabilityScore).toBeLessThan(simpleRes.suitabilityScore);

    const einvoiceRes = evaluateAssessment({
      ...DEFAULT_ASSESSMENT_INPUT,
      goal: 'einvoice_onboarding',
    });
    expect(einvoiceRes.likelyStarterPackage).toBe('refresh_report');
  });

  it('reconciles control totals with integer cents and exceptions', () => {
    const rec = reconcileControlTotal({
      metric: 'invoice_total',
      sourceCount: 1250,
      sourceAmountCents: 8543020,
      validOutputCount: 1247,
      exceptionCount: 3,
      outputAmountCents: 8543020,
      excludedValidAmountCents: 0,
      toleranceCents: 0,
    });
    expect(rec.amountReconciles).toBe(true);
    expect(rec.countReconciles).toBe(true);
    expect(rec.statusKey).toBe('reconciled_with_exceptions');

    const mismatch = reconcileControlTotal({
      metric: 'invoice_total',
      sourceCount: 1250,
      sourceAmountCents: 8543020,
      validOutputCount: 1247,
      exceptionCount: 3,
      outputAmountCents: 8518020,
      excludedValidAmountCents: 24998,
      toleranceCents: 0,
    });
    expect(mismatch.amountReconciles).toBe(false);
    expect(mismatch.statusKey).toBe('difference_exceeds_tolerance');

    const tolerated = reconcileControlTotal({
      metric: 'invoice_total',
      sourceCount: 1250,
      sourceAmountCents: 8543020,
      validOutputCount: 1247,
      exceptionCount: 3,
      outputAmountCents: 8518020,
      excludedValidAmountCents: 24998,
      toleranceCents: 5,
    });
    expect(tolerated.amountReconciles).toBe(true);
    expect(tolerated.statusKey).toBe('reconciled_with_exceptions');
  });

  it('builds localized synthetic validation rows for German and English', () => {
    const deRows = buildSyntheticValidationReport(['duplicates', 'total_mismatch'], 'de-DE');
    expect(deRows[0].affectedRows).toBe('Zeile 2 (ORD-1041)');
    expect(deRows[1].affectedRows).toBe('Stapelsumme (-1.250,50 €)');

    const enRows = buildSyntheticValidationReport(['duplicates', 'total_mismatch'], 'en-GB');
    expect(enRows[0].affectedRows).toBe('Row 2 (ORD-1041)');
    expect(enRows[1].affectedRows).toBe('Batch summary (-€1,250.50)');
  });
});

describe('File Validation, Retention & Email Templates', () => {
  it('validates allowed file extensions and MIME types and rejects dangerous formats', () => {
    expect(
      validateSampleFileDescriptor({
        filename: 'orders.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        sizeBytes: 1024,
      }).valid
    ).toBe(true);

    expect(
      validateSampleFileDescriptor({
        filename: 'macros.xlsm',
        mimeType: 'application/vnd.ms-excel.sheet.macroEnabled.12',
        sizeBytes: 1024,
      })
    ).toMatchObject({ valid: false, errorCode: 'rejected_extension' });

    expect(
      validateSampleFileDescriptor({
        filename: 'spoof.pdf',
        mimeType: 'text/html',
        sizeBytes: 1024,
      })
    ).toMatchObject({ valid: false, errorCode: 'mime_mismatch' });
  });

  it('calculates retention deadlines and due/overdue statuses accurately', () => {
    const deadline = calculateDeletionDeadline('2026-11-01T10:00:00.000Z', 14);
    expect(deadline.startsWith('2026-11-15')).toBe(true);
    expect(getRetentionStatus(deadline, null, new Date('2026-11-10T10:00:00.000Z'))).toBe('due_soon');
    expect(getRetentionStatus(deadline, null, new Date('2026-11-20T10:00:00.000Z'))).toBe('overdue');
    expect(getRetentionStatus(deadline, '2026-11-12T10:00:00.000Z', new Date('2026-11-20T10:00:00.000Z'))).toBe(
      'deleted'
    );
  });

  it('renders localized email templates in German and English without file content', () => {
    const deMail = renderBilingualEmail('request_received', 'de-DE', {
      projectId: 'DK-2026-9001',
      contactName: 'Frau Beispiel',
      companyName: 'Test GmbH',
      serviceLabel: 'Monatsreport-Automatisierung',
      responseDays: 2,
    });
    expect(deMail.subject).toContain('DK-2026-9001');
    expect(deMail.body).toContain('innerhalb von 2 Werktagen');

    const enMail = renderBilingualEmail('request_received', 'en-GB', {
      projectId: 'DK-2026-9001',
      contactName: 'Ms Example',
      companyName: 'Test Ltd',
      serviceLabel: 'Monthly Report Automation',
      responseDays: 2,
    });
    expect(enMail.body).toContain('within 2 working days');
  });
});

describe('Automated Cleanup, PDF Table & Arquero Monthly Report Engines', () => {
  it('cleans German & English CSV formats, isolates duplicates/ambiguous rows, resolves inline, and escapes formulas', () => {
    expect(escapeSpreadsheetFormula('=CMD()')).toBe("'=CMD()");
    expect(escapeSpreadsheetFormula('+123')).toBe("'+123");

    const csv = [
      'Order Date;Order ID;Customer;Email;City;SKU;Amount',
      '26.11.2026;ORD-1;Muster GmbH;info@muster.de;hamburg;SKU-1;1.250,50 €',
      '26.11.2026;ORD-1;Muster GmbH;info@muster.de;hamburg;SKU-1;1.250,50 €',
      '01/02/2026;ORD-2;=BAD();bad@@mail;Berlin;SKU-2;1.250',
    ].join('\n');

    const sheet = parseCsvText(csv, 'orders.csv');
    expect(sheet.delimiter).toBe(';');
    const result = runSpreadsheetCleanup(sheet);
    expect(result.verifiedRows).toHaveLength(1);
    expect(result.verifiedRows[0].city).toBe('Hamburg');
    expect(result.verifiedRows[0].amountCents).toBe(125050);
    expect(result.exceptionRows).toHaveLength(2);
    expect(result.exceptionRows[0].exceptionReasons).toContain('duplicate_row');
    expect(result.exceptionRows[1].exceptionReasons).toEqual(
      expect.arrayContaining(['invalid_email', 'ambiguous_date', 'ambiguous_amount'])
    );

    // Inline resolve ambiguous row
    const resolved = applyExceptionResolution(result, {
      rowId: result.exceptionRows[1].rowId,
      action: 'confirm_clean',
      resolvedIsoDate: '2026-02-01',
      resolvedAmountCents: 125000,
    });
    expect(resolved.verifiedRows).toHaveLength(2);
    expect(resolved.outputAmountCents).toBe(250050);

    const safeCsv = buildSafeCsvExport(resolved.verifiedRows);
    expect(safeCsv).toContain('ORD-1');
    expect(safeCsv.startsWith('\uFEFF')).toBe(true);
  });

  it('clusters positioned PDF spans into tables, flags ambiguous values, and generates valid synthetic PDF bytes', () => {
    const sampleBytes = generateSampleInvoicePdfBytes();
    const headerStr = new TextDecoder().decode(sampleBytes.slice(0, 8));
    expect(headerStr).toBe('%PDF-1.4');

    const table = extractTableFromPositionedItems([
      { text: 'Date', x: 40, y: 700, width: 30, pageNumber: 1 },
      { text: 'Invoice', x: 140, y: 700, width: 40, pageNumber: 1 },
      { text: 'Amount', x: 300, y: 700, width: 40, pageNumber: 1 },
      { text: '26.11.2026', x: 40, y: 680, width: 50, pageNumber: 1 },
      { text: 'INV-1', x: 140, y: 680, width: 40, pageNumber: 1 },
      { text: '450,00 €', x: 300, y: 680, width: 50, pageNumber: 1 },
      { text: '01/02/2026', x: 40, y: 660, width: 50, pageNumber: 1 },
      { text: 'INV-2', x: 140, y: 660, width: 40, pageNumber: 1 },
      { text: '1.250', x: 300, y: 660, width: 30, pageNumber: 1 },
    ]);

    expect(table.headers).toEqual(['Date', 'Invoice', 'Amount']);
    expect(table.rows).toHaveLength(2);
    expect(table.rows[0].hasFlaggedCell).toBe(false);
    expect(table.rows[1].hasFlaggedCell).toBe(true);
    expect(table.flaggedCellCount).toBe(2);
    expect(table.detectedAmountSumCents).toBe(45000);
  });

  it('consolidates multi-file monthly CSVs using Arquero with exact integer-cent rollups', () => {
    const sampleFiles = buildSampleMonthlySourceFiles();
    const sheets = sampleFiles.map((f) => parseCsvText(f.content, f.name));
    const report = buildMonthlyReportWithArquero(sheets, DEFAULT_REPORT_RECIPE);

    expect(report.schemaIssues).toEqual([]);
    expect(report.totalSourceRows).toBe(10);
    expect(report.ordersCount).toBe(5);
    expect(report.refundCount).toBe(2);
    expect(report.grossRevenueCents).toBe(443050);
    expect(report.refundsCents).toBe(22950);
    expect(report.netRevenueCents).toBe(420100);
    expect(report.exceptionRows).toHaveLength(3);
    expect(report.groupSummaries.length).toBeGreaterThanOrEqual(2);
    expect(report.controlTotal.amountReconciles).toBe(true);
  });
});

