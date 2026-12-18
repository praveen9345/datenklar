// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { clearCachedValidatorBundle } from '../engine/bundleIntegrity';
import { normalizeUnknownToSafeError } from '../engine/safetyGate';
import { runEInvoiceValidationPipeline } from '../engine/validateEInvoicePipeline';
import { createEInvoiceWorkerClient } from '../engine/workerClient';
import { buildHtmlReportString, buildJsonReportString } from '../reports/reportBuilder';
import { translateRoutePath } from '../../../i18n/routeMap';
import '../../../i18n';
import i18n from '../../../i18n';

const ROOT = process.cwd();
const FIXTURES_DIR = path.join(ROOT, 'test-fixtures', 'einvoice');

function fsAssetFetcher(relativeUrl: string): Promise<Uint8Array> {
  const cleanRel = relativeUrl.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full)) {
    return Promise.reject(new Error(`Missing validator asset: ${full}`));
  }
  return Promise.resolve(new Uint8Array(fs.readFileSync(full)));
}

function readFixture(relPath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_DIR, relPath)));
}

describe('E-Invoice Validator Integration Suite (Real Bundled XSD + CEN + KoSIT Artefacts)', () => {
  it('1-3. Verifies real bundled manifest SHA-256 & validates XRechnung UBL Invoice, CreditNote, and CII as TECHNICALLY_VALID', async () => {
    clearCachedValidatorBundle();

    const ublRes = await runEInvoiceValidationPipeline({
      requestId: 'int-ubl-inv',
      bytes: readFixture('xrechnung/xr-valid-ubl-invoice.xml'),
      originalFilename: 'xr-valid-ubl-invoice.xml',
      mimeType: 'application/xml',
      selectedProfile: 'AUTO',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(ublRes.classification).toBe('TECHNICALLY_VALID');
    expect(ublRes.bundleManifest.sha256).toBe(
      '81fa056d092e4bb848fe3c7816fd454f81ec533c38feec0f966140412dcf2e66'
    );
    expect(ublRes.counts.officialErrors).toBe(0);
    expect(ublRes.counts.officialWarnings).toBe(0);
    expect(ublRes.arithmeticChecks.every((c) => c.passed)).toBe(true);
    expect(ublRes.extractedData?.invoiceNumber).toBe('RE-2026-1001');

    const cnRes = await runEInvoiceValidationPipeline({
      requestId: 'int-ubl-cn',
      bytes: readFixture('xrechnung/xr-valid-ubl-creditnote.xml'),
      originalFilename: 'xr-valid-ubl-creditnote.xml',
      mimeType: 'application/xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(cnRes.classification).toBe('TECHNICALLY_VALID');
    expect(cnRes.detectedFormat.documentType).toBe('CREDIT_NOTE');

    const ciiRes = await runEInvoiceValidationPipeline({
      requestId: 'int-cii',
      bytes: readFixture('xrechnung/xr-valid-cii-invoice.xml'),
      originalFilename: 'xr-valid-cii-invoice.xml',
      mimeType: 'application/xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(ciiRes.classification).toBe('TECHNICALLY_VALID');
    expect(ciiRes.detectedFormat.syntax).toBe('CII');
  }, 30000);

  it('4-5. Separates official rule findings cleanly from TABKLAR plausibility findings and attaches curated correction guides', async () => {
    const res = await runEInvoiceValidationPipeline({
      requestId: 'int-invalid',
      bytes: readFixture('xrechnung/xr-invalid-missing-buyer-ref.xml'),
      originalFilename: 'xr-invalid-missing-buyer-ref.xml',
      mimeType: 'application/xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: false,
      assetFetcher: fsAssetFetcher,
    });

    expect(res.classification).toBe('TECHNICALLY_INVALID');
    expect(res.officialFindings.some((f) => f.ruleId === 'BR-DE-15')).toBe(true);
    expect(res.plausibilityFindings.some((f) => f.ruleId === 'TK-PL-BUYER-REF-MISSING')).toBe(true);
    expect(res.officialFindings.every((f) => f.official && f.source !== 'TABKLAR')).toBe(true);
    expect(res.plausibilityFindings.every((f) => !f.official && f.source === 'TABKLAR')).toBe(true);

    const brDe15 = res.officialFindings.find((f) => f.ruleId === 'BR-DE-15');
    expect(brDe15?.correctionGuide?.reviewed).toBe(true);
    expect(brDe15?.correctionGuide?.businessTerms).toContain('BT-10');
    expect(res.extractedData?.linesPreview).toHaveLength(0);
  });

  it('6-7. Validates official CEN EN 16931 UBL & CII examples under EN16931 profile', async () => {
    const ublEx = await runEInvoiceValidationPipeline({
      requestId: 'int-en-ubl',
      bytes: readFixture('official-en16931/ubl/ubl-tc434-example1.xml'),
      originalFilename: 'ubl-tc434-example1.xml',
      selectedProfile: 'EN16931',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(ublEx.counts.officialErrors).toBe(0);
    expect(ublEx.effectiveRuleProfile).toBe('EN16931');

    const ciiEx = await runEInvoiceValidationPipeline({
      requestId: 'int-en-cii',
      bytes: readFixture('official-en16931/cii/CII_example1.xml'),
      originalFilename: 'CII_example1.xml',
      selectedProfile: 'EN16931',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(ciiEx.counts.officialErrors).toBe(0);
    expect(ciiEx.effectiveRuleProfile).toBe('EN16931');
  });

  it('8-9. Surfaces profile conflict and unsupported profile deterministically without silent override', async () => {
    const conflict = await runEInvoiceValidationPipeline({
      requestId: 'int-conflict',
      bytes: readFixture('xrechnung/xr-valid-ubl-invoice.xml'),
      originalFilename: 'xr-valid-ubl-invoice.xml',
      selectedProfile: 'EN16931',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: false,
      assetFetcher: fsAssetFetcher,
    });
    expect(conflict.profileConflict).toBeDefined();
    expect(conflict.classification).toBe('NOT_READY_FOR_AUTOMATED_ACCEPTANCE');

    const unsupported = await runEInvoiceValidationPipeline({
      requestId: 'int-unsupported',
      bytes: readFixture('xrechnung/unsupported-profile.xml'),
      originalFilename: 'unsupported-profile.xml',
      selectedProfile: 'AUTO',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: false,
      assetFetcher: fsAssetFetcher,
    });
    expect(unsupported.classification).toBe('UNSUPPORTED_PROFILE');
    expect(unsupported.effectiveRuleProfile).toBeNull();

    const cnExtXml = fs
      .readFileSync(path.join(FIXTURES_DIR, 'xrechnung/xr-valid-ubl-creditnote.xml'), 'utf8')
      .replace(
        'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0',
        'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#conformant#urn:xeinkauf.de:kosit:extension:xrechnung_3.0'
      );
    const cnExtRes = await runEInvoiceValidationPipeline({
      requestId: 'int-cn-ext',
      bytes: new TextEncoder().encode(cnExtXml),
      originalFilename: 'cn-ext.xml',
      selectedProfile: 'AUTO',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: false,
      assetFetcher: fsAssetFetcher,
    });
    expect(cnExtRes.classification).toBe('UNSUPPORTED_PROFILE');
    expect(cnExtRes.effectiveRuleProfile).toBeNull();
  });

  it('9b. Verifies all 26 official CEN EN 16931 fixtures deterministically against KoSIT scenarios and header arithmetic', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, 'manifest.json'), 'utf8'));
    const officialEn = manifest.fixtures.filter((f: any) => f.category === 'official-en16931');
    expect(officialEn).toHaveLength(26);

    for (const entry of officialEn) {
      const res = await runEInvoiceValidationPipeline({
        requestId: entry.path,
        bytes: readFixture(entry.path),
        originalFilename: path.basename(entry.path),
        selectedProfile: entry.targetProfile || 'EN16931',
        locale: 'en-GB',
        runPlausibilityChecks: true,
        includeInvoiceDataPreview: true,
        assetFetcher: fsAssetFetcher,
      });

      if (entry.path.endsWith('CII_business_example_02.xml') || entry.path.endsWith('CII_business_example_Z.xml')) {
        // Legacy ZUGFeRD 1.0 comfort GUID causes KoSIT <noScenarioReport> / UNSUPPORTED_PROFILE
        expect(res.classification, entry.path).toBe('UNSUPPORTED_PROFILE');
        expect(res.effectiveRuleProfile, entry.path).toBeNull();
      } else {
        expect(res.counts.officialErrors, entry.path).toBe(0);
        expect(res.effectiveRuleProfile, entry.path).toBe('EN16931');
        expect(['TECHNICALLY_VALID', 'TECHNICALLY_VALID_WITH_WARNINGS'], entry.path).toContain(res.classification);
      }
      const headerChecks = res.arithmeticChecks.filter((c) => !c.checkId.startsWith('LINE-'));
      expect(headerChecks.every((c) => c.passed), entry.path).toBe(true);
    }
  }, 60000);

  it('10-12. Verifies all 7 precision fixtures, all 19 single-defect mutations, and all 15 security fixtures', async () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(FIXTURES_DIR, 'manifest.json'), 'utf8'));

    for (const entry of manifest.fixtures.filter((f: any) => f.category === 'precision')) {
      const res = await runEInvoiceValidationPipeline({
        requestId: entry.path,
        bytes: readFixture(entry.path),
        originalFilename: path.basename(entry.path),
        selectedProfile: entry.targetProfile || 'XRECHNUNG',
        locale: 'de-DE',
        runPlausibilityChecks: true,
        includeInvoiceDataPreview: true,
        assetFetcher: fsAssetFetcher,
      });
      expect(res.classification, entry.path).toBe(entry.expectedClassification);
      expect(res.arithmeticChecks.every((c) => c.passed), entry.path).toBe(true);
      if (entry.path.includes('07-over-100-lines')) {
        expect(res.extractedData?.lineCount).toBe(120);
        expect(res.extractedData?.linesPreview).toHaveLength(100);
        expect(res.extractedData?.linesTruncated).toBe(true);
      }
    }

    for (const entry of manifest.fixtures.filter((f: any) => f.category === 'mutations')) {
      const res = await runEInvoiceValidationPipeline({
        requestId: entry.path,
        bytes: readFixture(entry.path),
        originalFilename: path.basename(entry.path),
        selectedProfile: 'XRECHNUNG',
        locale: 'en-GB',
        runPlausibilityChecks: true,
        includeInvoiceDataPreview: false,
        assetFetcher: fsAssetFetcher,
      });
      if (entry.expectedClassification === 'TECHNICALLY_INVALID') {
        expect(res.classification, entry.path).toBe('TECHNICALLY_INVALID');
      } else if (entry.expectedClassification === 'TECHNICALLY_VALID_WITH_WARNINGS') {
        expect(res.classification, entry.path).toBe('TECHNICALLY_VALID_WITH_WARNINGS');
      } else {
        expect(['TECHNICALLY_INVALID', 'TECHNICALLY_VALID_WITH_WARNINGS'], entry.path).toContain(
          res.classification
        );
      }
    }

    for (const entry of manifest.fixtures.filter((f: any) => f.category === 'security')) {
      let rejectedCode = '';
      try {
        await runEInvoiceValidationPipeline({
          requestId: entry.path,
          bytes: readFixture(entry.path),
          originalFilename: path.basename(entry.path),
          mimeType: 'application/xml',
          selectedProfile: 'AUTO',
          locale: 'de-DE',
          runPlausibilityChecks: true,
          includeInvoiceDataPreview: false,
          assetFetcher: fsAssetFetcher,
        });
      } catch (err) {
        rejectedCode = normalizeUnknownToSafeError(err, 'file_gate', 'de-DE').code;
      }
      expect(rejectedCode, entry.path).toBe(entry.expectedErrorCode);
    }
  }, 60000);

  it('13-15. Supports cancellation mid-pipeline, worker controller lifecycle, and leaves zero state bleed across runs', async () => {
    await expect(
      runEInvoiceValidationPipeline({
        requestId: 'int-cancel',
        bytes: readFixture('xrechnung/xr-valid-ubl-invoice.xml'),
        originalFilename: 'xr-valid-ubl-invoice.xml',
        selectedProfile: 'AUTO',
        locale: 'en-GB',
        runPlausibilityChecks: true,
        includeInvoiceDataPreview: false,
        isCancelled: () => true,
        assetFetcher: fsAssetFetcher,
      })
    ).rejects.toThrow('VALIDATION_CANCELLED_INTERNAL');

    const run1 = await runEInvoiceValidationPipeline({
      requestId: 'seq-1',
      bytes: readFixture('xrechnung/xr-invalid-missing-buyer-ref.xml'),
      originalFilename: 'xr-invalid-missing-buyer-ref.xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    const run2 = await runEInvoiceValidationPipeline({
      requestId: 'seq-2',
      bytes: readFixture('xrechnung/xr-valid-ubl-invoice.xml'),
      originalFilename: 'xr-valid-ubl-invoice.xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    expect(run1.classification).toBe('TECHNICALLY_INVALID');
    expect(run2.classification).toBe('TECHNICALLY_VALID');
    expect(run2.officialFindings).toHaveLength(0);
    expect(run2.plausibilityFindings).toHaveLength(0);

    const client = createEInvoiceWorkerClient(5000);
    expect(typeof client.runValidation).toBe('function');
    expect(typeof client.cancelActive).toBe('function');
    client.terminate();
  });

  it('16-17. Generates compliant DE/EN technical reports and supports bidirectional route + query preservation', async () => {
    const res = await runEInvoiceValidationPipeline({
      requestId: 'rep-1',
      bytes: readFixture('xrechnung/xr-valid-ubl-invoice.xml'),
      originalFilename: 'xr-valid-ubl-invoice.xml',
      selectedProfile: 'XRECHNUNG',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });

    const deJson = JSON.parse(
      buildJsonReportString(res, { locale: 'de-DE', includeExtractedValues: false })
    );
    const enHtml = buildHtmlReportString(res, { locale: 'en-GB', includeExtractedValues: true });

    expect(deJson.classificationLabel).toBe('Technisch gültig');
    expect(deJson.recipientRequirementsChecked).toBe(false);
    expect(enHtml).toContain('Technical validation evidence');
    expect(enHtml).toContain('RE-2026-1001');

    expect(
      translateRoutePath('/de/werkzeug/e-rechnung-pruefen', 'en-GB', '?profile=XRECHNUNG')
    ).toBe('/en/tool/e-invoice-validator?profile=XRECHNUNG');
    expect(
      translateRoutePath('/en/guides/check-xrechnung', 'de-DE')
    ).toBe('/de/ratgeber/xrechnung-pruefen');
    expect(i18n.getResource('de-DE', 'einvoice', 'badge')).toBe('BETA · XRechnung XML & ZUGFeRD-PDF');
    expect(i18n.getResource('en-GB', 'einvoice', 'badge')).toBe('BETA · XRechnung XML & ZUGFeRD PDF');
  });

  it('18. Enforces Free tier maxAllowedLines=100 quota while allowing 120-line invoices under Pro/launch phase', async () => {
    const over100Bytes = readFixture('precision/07-over-100-lines.xml');

    await expect(
      runEInvoiceValidationPipeline({
        requestId: 'int-quota-free',
        bytes: over100Bytes,
        originalFilename: '07-over-100-lines.xml',
        selectedProfile: 'AUTO',
        locale: 'en-GB',
        runPlausibilityChecks: true,
        includeInvoiceDataPreview: false,
        maxAllowedLines: 100,
        assetFetcher: fsAssetFetcher,
      })
    ).rejects.toMatchObject({
      safeError: {
        code: 'QUOTA_EXCEEDED',
        detailParams: { actual: 120, limit: 100 },
      },
    });

    const proRes = await runEInvoiceValidationPipeline({
      requestId: 'int-quota-pro',
      bytes: over100Bytes,
      originalFilename: '07-over-100-lines.xml',
      selectedProfile: 'AUTO',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      maxAllowedLines: 10_000,
      assetFetcher: fsAssetFetcher,
    });
    expect(proRes.classification).toBe('TECHNICALLY_VALID');
    expect(proRes.extractedData?.lineCount).toBe(120);
  }, 30000);
});
