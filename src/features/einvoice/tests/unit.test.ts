import fs from 'node:fs';
import path from 'node:path';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  clearCachedValidatorBundle,
  verifyAndLoadValidatorBundle,
} from '../engine/bundleIntegrity';
import { classifyValidationResult, computeResultCounts } from '../engine/classification';
import { runCodeListChecks } from '../engine/codeListChecker';
import {
  Decimal,
  addDec,
  formatFixed2,
  isValidXmlDecimalLexical,
  mulDec,
  parseMoneyValue,
  roundHalfUp,
} from '../engine/decimalMath';
import { detectInvoiceFormatAndProfile } from '../engine/formatDetector';
import { extractCanonicalInvoiceModel } from '../engine/invoiceExtractor';
import {
  isSafeAttachmentFilename,
  isValidBicStructure,
  isValidIbanChecksum,
  isValidVatIdStructure,
  parseIsoOrCiiDate,
  runTabKlarPlausibilityChecks,
} from '../engine/plausibilityChecker';
import { reconcileInvoiceArithmetic } from '../engine/arithmeticReconciler';
import { SafeValidationException } from '../engine/safeErrors';
import { runFileSafetyGate } from '../engine/safetyGate';
import { lookupCorrectionGuide } from '../correctionGuide';
import { buildHtmlReportString, buildJsonReportString } from '../reports/reportBuilder';
import type { RuleFinding, ValidationResult } from '../types';

const enc = new TextEncoder();

const MINIMAL_VALID_UBL = fs.readFileSync(
  path.join(process.cwd(), 'test-fixtures', 'einvoice', 'xrechnung', 'xr-valid-ubl-invoice.xml'),
  'utf8'
);
const MINIMAL_VALID_CN = fs.readFileSync(
  path.join(process.cwd(), 'test-fixtures', 'einvoice', 'xrechnung', 'xr-valid-ubl-creditnote.xml'),
  'utf8'
);
const MINIMAL_VALID_CII = fs.readFileSync(
  path.join(process.cwd(), 'test-fixtures', 'einvoice', 'xrechnung', 'xr-valid-cii-invoice.xml'),
  'utf8'
);

async function expectSafeError(fn: () => Promise<unknown>, expectedCode: string) {
  let caught: unknown = null;
  try {
    await fn();
  } catch (err) {
    caught = err;
  }
  expect(caught).toBeInstanceOf(SafeValidationException);
  expect((caught as SafeValidationException).safeError.code).toBe(expectedCode);
}

describe('E-Invoice Unit Tests: Security & File Safety Gate', () => {
  it('1. Rejects non-.xml extension and disallowed MIME types', async () => {
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(MINIMAL_VALID_UBL),
          filename: 'invoice.txt',
          mimeType: 'text/plain',
          locale: 'de-DE',
        }),
      'INVALID_EXTENSION'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(MINIMAL_VALID_UBL),
          filename: 'invoice.xml',
          mimeType: 'application/json',
          locale: 'en-GB',
        }),
      'INVALID_MIME'
    );
  });

  it('2. Rejects empty, whitespace-only, and >5 MB files', async () => {
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: new Uint8Array(0),
          filename: 'empty.xml',
          mimeType: 'application/xml',
          locale: 'de-DE',
        }),
      'EMPTY_FILE'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode('   \n\t  '),
          filename: 'blank.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EMPTY_FILE'
    );
    const oversized = new Uint8Array(5 * 1024 * 1024 + 10);
    oversized.fill(0x41);
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: oversized,
          filename: 'huge.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'FILE_TOO_LARGE'
    );
  });

  it('3. Rejects disguised ZIP, PDF, executable (MZ), UTF-16 BOM, and NUL bytes by magic signature', async () => {
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]),
          filename: 'zip.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'DISALLOWED_ARCHIVE'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode('%PDF-1.7\n%ZUGFeRD\n'),
          filename: 'zugferd.xml',
          mimeType: 'application/xml',
          locale: 'de-DE',
        }),
      'UNSUPPORTED_PDF_V1'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
          filename: 'exe.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'DISALLOWED_EXECUTABLE'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: new Uint8Array([0xff, 0xfe, 0x3c, 0x00]),
          filename: 'utf16.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'UNSUPPORTED_ENCODING'
    );
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode('<?xml version="1.0"?><Invoice>\x00</Invoice>'),
          filename: 'nul.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'DISALLOWED_BINARY_OR_NULL'
    );
  });

  it('4. Strips UTF-8 BOM cleanly and rejects malformed UTF-8 or non-UTF-8 encoding decl', async () => {
    const bomBytes = new Uint8Array([0xef, 0xbb, 0xbf, ...enc.encode(MINIMAL_VALID_UBL)]);
    const pass = await runFileSafetyGate({
      bytes: bomBytes,
      filename: 'bom.xml',
      mimeType: 'text/xml',
      locale: 'de-DE',
    });
    expect(pass.xmlString.startsWith('<?xml')).toBe(true);
    expect(pass.sha256Hex).toMatch(/^[a-f0-9]{64}$/);

    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: new Uint8Array([0x3c, 0x3f, 0xff, 0xfe, 0x3e]),
          filename: 'badutf8.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'MALFORMED_UTF8'
    );

    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode('<?xml version="1.0" encoding="ISO-8859-1"?><Invoice/>'),
          filename: 'latin1.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'UNSUPPORTED_ENCODING'
    );

    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`${' '.repeat(700)}<?xml version="1.0" encoding="ISO-8859-1"?><Invoice/>`),
          filename: 'latin1-padded.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'UNSUPPORTED_ENCODING'
    );
  });

  it('5. Blocks DOCTYPE, ENTITY, billion laughs, custom entity refs, XInclude, external schemaLocation, unsafe PIs, multiple roots, depth>100, elements>200k, and excessive field/lines', async () => {
    const cases: Array<[string, string]> = [
      ['<!DOCTYPE foo><Invoice/>', 'DISALLOWED_DOCTYPE'],
      ['<Invoice><!ENTITY a "b"></Invoice>', 'DISALLOWED_ENTITY'],
      ['<Invoice>&xxe;</Invoice>', 'DISALLOWED_EXTERNAL_ENTITY_REF'],
      ['<Invoice xmlns:xi="http://www.w3.org/2001/XInclude"><xi:include href="file:///etc/passwd"/></Invoice>', 'DISALLOWED_XINCLUDE'],
      ['<Invoice xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="urn:a https://evil.example/evil.xsd"/>', 'DISALLOWED_EXTERNAL_SCHEMA_LOCATION'],
      ['<?xml version="1.0"?><?xml-stylesheet href="http://evil.invalid/x.xsl"?><Invoice/>', 'UNSAFE_PROCESSING_INSTRUCTION'],
      ['<Invoice/><Invoice/>', 'MULTIPLE_ROOTS'],
    ];

    for (const [payload, code] of cases) {
      await expectSafeError(
        () =>
          runFileSafetyGate({
            bytes: enc.encode(payload),
            filename: 'attack.xml',
            mimeType: 'application/xml',
            locale: 'en-GB',
          }),
        code
      );
    }

    const deepOpen = Array.from({ length: 102 }, (_, i) => `<d${i}>`).join('');
    const deepClose = Array.from({ length: 102 }, (_, i) => `</d${101 - i}>`).join('');
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`<Invoice>${deepOpen}v${deepClose}</Invoice>`),
          filename: 'deep.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EXCESSIVE_DEPTH'
    );

    const manyEls = Array.from({ length: 200_002 }, () => '<a/>').join('');
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`<Invoice>${manyEls}</Invoice>`),
          filename: 'many-els.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EXCESSIVE_ELEMENTS'
    );

    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`<Invoice><Note>${'x'.repeat(20_005)}</Note></Invoice>`),
          filename: 'longfield.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EXCESSIVE_TEXT_PER_FIELD'
    );

    const manyLines = Array.from({ length: 10_002 }, () => '<InvoiceLine/>').join('');
    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`<Invoice>${manyLines}</Invoice>`),
          filename: 'manylines.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EXCESSIVE_INVOICE_LINES'
    );
  });
});

describe('E-Invoice Unit Tests: Syntax Detection, Profile Conflict & Extraction', () => {
  it('6. Detects UBL Invoice, UBL CreditNote, CII Invoice, unsupported root, CreditNote Extension rejection, and unsupported profile accurately', () => {
    const ublDet = detectInvoiceFormatAndProfile(MINIMAL_VALID_UBL, 'AUTO', 'de-DE');
    expect(ublDet.detectedFormat.syntax).toBe('UBL');
    expect(ublDet.detectedFormat.documentType).toBe('INVOICE');
    expect(ublDet.detectedFormat.profile).toBe('XRECHNUNG');
    expect(ublDet.kositScenarioKey).toBe('XRECHNUNG_UBL_INVOICE');

    const cnDet = detectInvoiceFormatAndProfile(MINIMAL_VALID_CN, 'AUTO', 'de-DE');
    expect(cnDet.detectedFormat.documentType).toBe('CREDIT_NOTE');
    expect(cnDet.kositScenarioKey).toBe('XRECHNUNG_UBL_CREDIT_NOTE');

    const cnExtXml = MINIMAL_VALID_CN.replace(
      'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0',
      'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#conformant#urn:xeinkauf.de:kosit:extension:xrechnung_3.0'
    );
    const cnExtDet = detectInvoiceFormatAndProfile(cnExtXml, 'AUTO', 'de-DE');
    expect(cnExtDet.detectedFormat.profile).toBe('UNKNOWN');
    expect(cnExtDet.kositScenarioKey).toBe('UNSUPPORTED_PROFILE');
    expect(cnExtDet.effectiveRuleProfile).toBeNull();

    const cnCvdXml = MINIMAL_VALID_CN.replace(
      'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0',
      'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#compliant#urn:xeinkauf.de:kosit:xrechnung:cvd_0.9'
    );
    const cnCvdDet = detectInvoiceFormatAndProfile(cnCvdXml, 'AUTO', 'de-DE');
    expect(cnCvdDet.kositScenarioKey).toBe('XRECHNUNG_UBL_CREDIT_NOTE_CVD');
    expect(cnCvdDet.detectedFormat.matchedScenarioName).toBe('EN16931 XRechnung CVD (UBL CreditNote)');

    const ciiDet = detectInvoiceFormatAndProfile(MINIMAL_VALID_CII, 'AUTO', 'en-GB');
    expect(ciiDet.detectedFormat.syntax).toBe('CII');
    expect(ciiDet.kositScenarioKey).toBe('XRECHNUNG_CII');

    expect(() =>
      detectInvoiceFormatAndProfile('<CustomRoot xmlns="urn:foo:bar"/>', 'AUTO', 'en-GB')
    ).toThrow(SafeValidationException);

    const unknownProfileXml = MINIMAL_VALID_UBL.replace(
      'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0',
      'urn:custom:cius:unsupported'
    );
    const unkDet = detectInvoiceFormatAndProfile(unknownProfileXml, 'AUTO', 'en-GB');
    expect(unkDet.detectedFormat.profile).toBe('UNKNOWN');
    expect(unkDet.kositScenarioKey).toBe('UNSUPPORTED_PROFILE');
    expect(unkDet.effectiveRuleProfile).toBeNull();
  });

  it('7. Surfaces explicit target vs detected profile conflicts instead of silently overriding', () => {
    const conflictDet = detectInvoiceFormatAndProfile(MINIMAL_VALID_UBL, 'EN16931', 'en-GB');
    expect(conflictDet.profileConflict).toBeDefined();
    expect(conflictDet.profileConflict?.selectedProfile).toBe('EN16931');
    expect(conflictDet.profileConflict?.detectedProfile).toBe('XRECHNUNG');
    expect(conflictDet.effectiveRuleProfile).toBe('XRECHNUNG');
  });
});

describe('E-Invoice Unit Tests: Exact Decimal Arithmetic, Code Lists, Plausibility & Classification', () => {
  it('8. Evaluates decimal.js arithmetic cleanly without float drift and enforces strict lexical decimals', () => {
    expect(formatFixed2(addDec(new Decimal('0.10'), new Decimal('0.20')))).toBe('0.30');
    expect(formatFixed2(roundHalfUp(mulDec(new Decimal('10.05'), new Decimal('1.19')), 2))).toBe('11.96');
    expect(isValidXmlDecimalLexical('1234.56')).toBe(true);
    expect(isValidXmlDecimalLexical('-0.01')).toBe(true);
    expect(isValidXmlDecimalLexical('12,50')).toBe(false);
    expect(isValidXmlDecimalLexical('1e5')).toBe(false);
    expect(isValidXmlDecimalLexical('NaN')).toBe(false);

    const parsed = parseMoneyValue('12,50', 'EUR', 'BT-115', 'test');
    expect(parsed.ok).toBe(false);
  });

  it('9. Reconciles invoice header/line arithmetic and detects lexical/rounding mismatches', () => {
    const det = detectInvoiceFormatAndProfile(MINIMAL_VALID_UBL, 'XRECHNUNG', 'en-GB');
    const model = extractCanonicalInvoiceModel(det.domDoc, det.detectedFormat);
    const rec = reconcileInvoiceArithmetic(model, 'en-GB');
    expect(rec.lexicalErrors).toHaveLength(0);
    expect(rec.allTotalsReconcile).toBe(true);

    const brokenXml = MINIMAL_VALID_UBL.replace(
      '<cbc:PayableAmount currencyID="EUR">238.00</cbc:PayableAmount>',
      '<cbc:PayableAmount currencyID="EUR">250.00</cbc:PayableAmount>'
    );
    const det2 = detectInvoiceFormatAndProfile(brokenXml, 'XRECHNUNG', 'en-GB');
    const rec2 = reconcileInvoiceArithmetic(
      extractCanonicalInvoiceModel(det2.domDoc, det2.detectedFormat),
      'en-GB'
    );
    expect(rec2.allTotalsReconcile).toBe(false);
    expect(rec2.checks.find((c) => c.checkId === 'BR-CO-16')?.passed).toBe(false);

    const commaXml = MINIMAL_VALID_UBL
      .replace('<cbc:InvoicedQuantity unitCode="C62">2</cbc:InvoicedQuantity>', '<cbc:InvoicedQuantity unitCode="C62">2,0</cbc:InvoicedQuantity>')
      .replace('<cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount>', '<cbc:PriceAmount currencyID="EUR">100,00</cbc:PriceAmount>')
      .replace('<cbc:Percent>19</cbc:Percent>', '<cbc:Percent>19,0</cbc:Percent>');
    const detComma = detectInvoiceFormatAndProfile(commaXml, 'XRECHNUNG', 'en-GB');
    const recComma = reconcileInvoiceArithmetic(
      extractCanonicalInvoiceModel(detComma.domDoc, detComma.detectedFormat),
      'en-GB'
    );
    expect(recComma.allTotalsReconcile).toBe(false);
    expect(recComma.lexicalErrors.map((e) => e.businessTerms[0])).toEqual(
      expect.arrayContaining(['BT-129', 'BT-146', 'BT-119'])
    );
  });

  it('10. Validates IBAN mod-97, BIC, VAT ID structure, calendar dates, attachments, code lists & plausibility warnings', () => {
    expect(isValidIbanChecksum('DE89370400440532013000')).toBe(true);
    expect(isValidIbanChecksum('DE89370400440532013099')).toBe(false);
    expect(isValidBicStructure('COBADEFFXXX')).toBe(true);
    expect(isValidBicStructure('BAD')).toBe(false);
    expect(isValidVatIdStructure('DE123456789')).toBe(true);
    expect(isValidVatIdStructure('DE123')).toBe(false);
    expect(parseIsoOrCiiDate('2026-02-29').valid).toBe(false);
    expect(parseIsoOrCiiDate('20261115').yyyymmdd).toBe('2026-11-15');
    expect(isSafeAttachmentFilename('../etc/passwd')).toBe(false);
    expect(isSafeAttachmentFilename('rechnung.pdf')).toBe(true);

    const detBad = detectInvoiceFormatAndProfile(
      MINIMAL_VALID_UBL.replace('DE89370400440532013000', 'DE89370400440532013099')
        .replace('<cbc:DueDate>2026-12-15</cbc:DueDate>', '<cbc:DueDate>2026-10-01</cbc:DueDate>')
        .replace('unitCode="C62"', 'unitCode="BADUNIT"'),
      'XRECHNUNG',
      'en-GB'
    );
    const modelBad = extractCanonicalInvoiceModel(detBad.domDoc, detBad.detectedFormat);
    const codeListData = {
      iso4217: { name: 'ISO 4217', version: '2024', sourceRuleIds: [], codes: ['EUR'] },
      unece_rec20_21: { name: 'Rec20', version: '2024', sourceRuleIds: [], codes: ['C62'] },
      eas: { name: 'EAS', version: '2024', sourceRuleIds: [], codes: ['EM', '0204'] },
    };
    const cl = runCodeListChecks(modelBad, codeListData, 'XRECHNUNG');
    expect(cl.some((c) => c.businessTerm === 'BT-130' && !c.valid)).toBe(true);

    const plaus = runTabKlarPlausibilityChecks(
      modelBad,
      reconcileInvoiceArithmetic(modelBad, 'en-GB'),
      codeListData,
      'XRECHNUNG',
      'en-GB'
    );
    expect(plaus.some((p) => p.ruleId === 'TK-PL-IBAN-CHECKSUM')).toBe(true);
    expect(plaus.some((p) => p.ruleId === 'TK-PL-DUE-BEFORE-ISSUE')).toBe(true);
  });

  it('11. Produces exact 7-state deterministic classification without any confidence heuristic', () => {
    const det = detectInvoiceFormatAndProfile(MINIMAL_VALID_UBL, 'AUTO', 'en-GB');
    const makeCounts = (
      official: Partial<RuleFinding>[] = [],
      plaus: Partial<RuleFinding>[] = []
    ) =>
      computeResultCounts(
        official.map((f, i) => ({
          ruleId: `R-${i}`,
          source: 'XRECHNUNG',
          severity: 'error',
          message: 'err',
          businessTerms: [],
          official: true,
          ...f,
        })),
        plaus.map((f, i) => ({
          ruleId: `P-${i}`,
          source: 'TABKLAR',
          severity: 'warning',
          message: 'warn',
          businessTerms: [],
          official: false,
          ...f,
        }))
      );

    expect(
      classifyValidationResult({
        detection: det,
        counts: makeCounts([]),
        schemaValid: true,
        schematronProducedOutput: true,
      })
    ).toBe('TECHNICALLY_VALID');

    expect(
      classifyValidationResult({
        detection: det,
        counts: makeCounts([{ severity: 'error' }]),
        schemaValid: true,
        schematronProducedOutput: true,
      })
    ).toBe('TECHNICALLY_INVALID');

    expect(
      classifyValidationResult({
        detection: det,
        counts: makeCounts([], [{ severity: 'warning' }]),
        schemaValid: true,
        schematronProducedOutput: true,
      })
    ).toBe('TECHNICALLY_VALID_WITH_WARNINGS');

    expect(
      classifyValidationResult({
        detection: det,
        counts: makeCounts([]),
        schemaValid: false,
        schematronProducedOutput: true,
      })
    ).toBe('NOT_READY_FOR_AUTOMATED_ACCEPTANCE');

    const unkDet = detectInvoiceFormatAndProfile(
      MINIMAL_VALID_UBL.replace(
        'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0',
        'urn:unknown:profile'
      ),
      'AUTO',
      'en-GB'
    );
    expect(
      classifyValidationResult({
        detection: unkDet,
        counts: makeCounts([]),
        schemaValid: true,
        schematronProducedOutput: true,
      })
    ).toBe('UNSUPPORTED_PROFILE');
  });
});

describe('E-Invoice Unit Tests: Correction Guides, Evidence Reports & Bundle SHA-256 Tamper Detection', () => {
  it('12. Returns curated reviewed guides in DE/EN and returns null for unknown rules without fabricating copy', () => {
    const brDe15De = lookupCorrectionGuide('BR-DE-15', 'de-DE');
    const brDe15En = lookupCorrectionGuide('BR-DE-15', 'en-GB');
    expect(brDe15De?.reviewed).toBe(true);
    expect(brDe15En?.reviewed).toBe(true);
    expect(brDe15De?.title).not.toBe(brDe15En?.title);
    expect(brDe15De?.plainSummary).toContain('Leitweg-ID');
    expect(brDe15En?.plainSummary).toContain('customer reference');
    expect(brDe15De?.plainSummary).not.toBe(brDe15En?.plainSummary);
    expect(lookupCorrectionGuide('XSD-001', 'de-DE')?.ruleId).toBe('XSD');
    expect(lookupCorrectionGuide('NON_EXISTENT_RULE_999', 'de-DE')).toBeNull();
    for (const ruleId of ['BR-DE-16', 'BR-DE-18', 'BR-E-08', 'BR-AE-08']) {
      const deGuide = lookupCorrectionGuide(ruleId, 'de-DE');
      const enGuide = lookupCorrectionGuide(ruleId, 'en-GB');
      expect(deGuide?.reviewed).toBe(true);
      expect(enGuide?.reviewed).toBe(true);
      expect(deGuide?.correctionSteps.length).toBeGreaterThanOrEqual(2);
      expect(enGuide?.correctionSteps.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('13. Excludes invoice data from JSON/HTML reports by default and HTML-escapes XSS payloads when opted in', () => {
    const fakeResult: ValidationResult = {
      requestId: 'r-1',
      tabklarVersion: '1.0.0',
      validatorEngineVersion: 'tabklar-einvoice-1.0.0',
      correctionGuideVersion: '2026-12-06.1',
      bundleManifest: {
        bundle: 'xrechnung',
        bundleVersion: '2026-08-31',
        xrechnungVersion: '3.0.2',
        kositReferenceVersion: '1.6.3',
        cenSchematronVersion: '1.3.16',
        publishedDate: '2026-09-02',
        sha256: 'abc',
      },
      fileSha256: 'deadbeef',
      fileSizeBytes: 1000,
      selectedProfile: 'AUTO',
      effectiveRuleProfile: 'XRECHNUNG',
      detectedFormat: {
        syntax: 'UBL',
        documentType: 'INVOICE',
        profile: 'XRECHNUNG',
      },
      classification: 'TECHNICALLY_VALID',
      recipientRequirementsChecked: false,
      counts: computeResultCounts([], []),
      officialFindings: [],
      plausibilityFindings: [],
      arithmeticChecks: [],
      codeListChecks: [],
      extractedData: {
        invoiceNumber: '<script>alert(1)</script>',
        sellerName: 'Acme & Co <GmbH>',
        lineCount: 1,
        taxBreakdowns: [],
        linesPreview: [],
        linesTruncated: false,
      },
      validatedAtIso: '2026-12-06T12:00:00Z',
      durationMs: 42,
      plausibilityChecksEnabled: true,
    };

    const jsonDefault = buildJsonReportString(fakeResult, {
      locale: 'en-GB',
      includeExtractedValues: false,
    });
    expect(jsonDefault).not.toContain('Acme & Co');
    expect(JSON.parse(jsonDefault).extractedValuesIncluded).toBe(false);

    const htmlOptIn = buildHtmlReportString(fakeResult, {
      locale: 'de-DE',
      includeExtractedValues: true,
    });
    expect(htmlOptIn).not.toContain('<script>alert(1)</script>');
    expect(htmlOptIn).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(htmlOptIn).toContain('Acme &amp; Co &lt;GmbH&gt;');
  });

  it('14. Rejects tampered validator manifest checksum and inactive bundles (fail-closed)', async () => {
    clearCachedValidatorBundle();
    const validManifestBytes = fs.readFileSync(
      path.join(process.cwd(), 'public', 'validators', 'manifest.json')
    );
    const parsedManifest = JSON.parse(new TextDecoder().decode(validManifestBytes));

    await expectSafeError(
      () =>
        verifyAndLoadValidatorBundle('de-DE', async (rel) => {
          if (rel === '/validators/manifest.json') {
            return enc.encode(JSON.stringify({ ...parsedManifest, active: false }));
          }
          return new Uint8Array(
            fs.readFileSync(path.join(process.cwd(), 'public', rel.replace(/^\/+/, '')))
          );
        }),
      'BUNDLE_INACTIVE'
    );

    await expectSafeError(
      () =>
        verifyAndLoadValidatorBundle('en-GB', async (rel) => {
          if (rel === '/validators/manifest.json') {
            return enc.encode(JSON.stringify({ ...parsedManifest, sha256: '0'.repeat(64) }));
          }
          return new Uint8Array(
            fs.readFileSync(path.join(process.cwd(), 'public', rel.replace(/^\/+/, '')))
          );
        }),
      'BUNDLE_INTEGRITY_FAILED'
    );
  });
});

describe('E-Invoice Property-Based Tests (fast-check)', () => {
  it('15. Decimal arithmetic obeys commutativity and safety gate rejects fuzz payloads strictly via SafeValidationException', async () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -1_000_000, max: 1_000_000 }),
        fc.integer({ min: -1_000_000, max: 1_000_000 }),
        (aCents, bCents) => {
          const a = new Decimal(aCents).dividedBy(100);
          const b = new Decimal(bCents).dividedBy(100);
          expect(addDec(a, b).equals(addDec(b, a))).toBe(true);
        }
      ),
      { numRuns: 100 }
    );

    await fc.assert(
      fc.asyncProperty(fc.string({ maxLength: 120 }), async (fuzz) => {
        try {
          await runFileSafetyGate({
            bytes: enc.encode(fuzz),
            filename: 'fuzz.xml',
            mimeType: 'application/xml',
            locale: 'en-GB',
          });
        } catch (err) {
          expect(err).toBeInstanceOf(SafeValidationException);
        }
      }),
      { numRuns: 50 }
    );
  });

  it('16. Permits legitimate BT-125 EmbeddedDocumentBinaryObject & AttachmentBinaryObject payloads >20k chars while still blocking arbitrary oversized text nodes', async () => {
    const base64Payload = 'JVBERi0xLjQK' + 'QUJDREVGRw=='.repeat(2_500);
    const ublRes = await runFileSafetyGate({
      bytes: enc.encode(
        `<Invoice><AdditionalDocumentReference><Attachment><EmbeddedDocumentBinaryObject mimeCode="application/pdf">${base64Payload}</EmbeddedDocumentBinaryObject></Attachment></AdditionalDocumentReference></Invoice>`
      ),
      filename: 'with-attachment-ubl.xml',
      mimeType: 'application/xml',
      locale: 'de-DE',
    });
    expect(ublRes.totalTextLength).toBeGreaterThan(20_000);

    const ciiRes = await runFileSafetyGate({
      bytes: enc.encode(
        `<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"><ram:AttachmentBinaryObject mimeCode="application/pdf">${base64Payload}</ram:AttachmentBinaryObject></rsm:CrossIndustryInvoice>`
      ),
      filename: 'with-attachment-cii.xml',
      mimeType: 'application/xml',
      locale: 'en-GB',
    });
    expect(ciiRes.totalTextLength).toBeGreaterThan(20_000);

    await expectSafeError(
      () =>
        runFileSafetyGate({
          bytes: enc.encode(`<Invoice><Description>${'A'.repeat(25_000)}</Description></Invoice>`),
          filename: 'oversized-desc.xml',
          mimeType: 'application/xml',
          locale: 'en-GB',
        }),
      'EXCESSIVE_TEXT_PER_FIELD'
    );
  });
});
