import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectInvoiceFormatAndProfile } from '../engine/formatDetector';
import {
  extractEmbeddedInvoiceXml,
  isPdfInvoiceFile,
  selectEmbeddedXmlAttachment,
} from '../engine/pdfEmbeddedXml';
import { SafeValidationException } from '../engine/safeErrors';
import { runFileSafetyGate, SAFETY_LIMITS } from '../engine/safetyGate';

// Mustang-generated ZUGFeRD 2.3 / Factur-X EN 16931 sample (38 KB), copied
// from the QA data set so the test is self-contained.
const MUSTANG_PDF = new Uint8Array(
  fs.readFileSync(
    path.join(
      process.cwd(),
      'test-fixtures',
      'einvoice',
      'pdf',
      'zugferd-en16931-einfach-mustang.pdf'
    )
  )
);

const MINIMAL_PDF_WITHOUT_ATTACHMENT = new TextEncoder().encode(
  [
    '%PDF-1.4',
    '1 0 obj',
    '<< /Type /Catalog /Pages 2 0 R >>',
    'endobj',
    '2 0 obj',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    'endobj',
    '3 0 obj',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>',
    'endobj',
    'trailer',
    '<< /Root 1 0 R >>',
    '%%EOF',
  ].join('\n')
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

describe('ZUGFeRD/Factur-X PDF embedded XML extraction', () => {
  it('extracts factur-x.xml from the Mustang PDF fixture', async () => {
    const extracted = await extractEmbeddedInvoiceXml(MUSTANG_PDF, 'de-DE');
    expect(extracted.attachmentFilename).toBe('factur-x.xml');
    expect(extracted.pdfSizeBytes).toBe(MUSTANG_PDF.byteLength);
    expect(extracted.xmlBytes.byteLength).toBeGreaterThan(1000);
    expect(extracted.xmlBytes.byteLength).toBeLessThanOrEqual(SAFETY_LIMITS.MAX_FILE_BYTES);

    const xmlString = new TextDecoder('utf-8', { fatal: true }).decode(extracted.xmlBytes);
    expect(xmlString).toContain('CrossIndustryInvoice');
    expect(xmlString).toContain('urn:cen.eu:en16931:2017');
  });

  it('extracted XML passes the safety gate and detects as CII / EN 16931', async () => {
    const extracted = await extractEmbeddedInvoiceXml(MUSTANG_PDF, 'en-GB');

    const gate = await runFileSafetyGate({
      bytes: extracted.xmlBytes,
      filename: extracted.attachmentFilename,
      mimeType: 'application/xml',
      locale: 'en-GB',
    });
    expect(gate.invoiceLineCount).toBeGreaterThan(0);

    const detection = detectInvoiceFormatAndProfile(gate.xmlString, 'AUTO', 'en-GB');
    expect(detection.detectedFormat.syntax).toBe('CII');
    expect(detection.detectedFormat.documentType).toBe('INVOICE');
    expect(detection.detectedFormat.profile).toBe('EN16931');
    expect(detection.effectiveRuleProfile).toBe('EN16931');
  });

  it('fails closed with a friendly error when the PDF has no embedded XML', async () => {
    await expectSafeError(
      () => extractEmbeddedInvoiceXml(MINIMAL_PDF_WITHOUT_ATTACHMENT, 'de-DE'),
      'PDF_NO_EMBEDDED_XML'
    );
  });

  it('fails closed on non-PDF and corrupt PDF bytes', async () => {
    await expectSafeError(
      () => extractEmbeddedInvoiceXml(new TextEncoder().encode('<Invoice/>'), 'en-GB'),
      'PDF_EXTRACTION_FAILED'
    );
    await expectSafeError(
      () =>
        extractEmbeddedInvoiceXml(
          new TextEncoder().encode('%PDF-1.7\n%ZUGFeRD\nnot a real pdf'),
          'en-GB'
        ),
      'PDF_EXTRACTION_FAILED'
    );
  });

  it('enforces the 5 MB size limit and rejects empty input', async () => {
    await expectSafeError(
      () => extractEmbeddedInvoiceXml(new Uint8Array(0), 'de-DE'),
      'EMPTY_FILE'
    );
    const oversized = new Uint8Array(SAFETY_LIMITS.MAX_FILE_BYTES + 1);
    oversized.set(new TextEncoder().encode('%PDF-'));
    await expectSafeError(
      () => extractEmbeddedInvoiceXml(oversized, 'de-DE'),
      'FILE_TOO_LARGE'
    );
  });

  it('selects embedded XML by well-known name in priority order, case-insensitively', () => {
    expect(
      selectEmbeddedXmlAttachment([
        { id: 'a', filename: 'xrechnung.xml' },
        { id: 'b', filename: 'ZUGFeRD-invoice.xml' },
        { id: 'c', filename: 'factur-x.xml' },
        { id: 'd', filename: 'logo.png' },
      ])?.id
    ).toBe('c');
    expect(
      selectEmbeddedXmlAttachment([
        { id: 'a', filename: 'invoice.xml' },
        { id: 'b', filename: 'zugferd-invoice.xml' },
      ])?.id
    ).toBe('b');
    expect(
      selectEmbeddedXmlAttachment([{ id: 'a', filename: 'invoice.xml' }])
    ).toBeNull();
    expect(selectEmbeddedXmlAttachment([])).toBeNull();
  });

  it('recognises PDF files by extension or MIME type', () => {
    expect(isPdfInvoiceFile('rechnung.pdf')).toBe(true);
    expect(isPdfInvoiceFile('RECHNUNG.PDF', '')).toBe(true);
    expect(isPdfInvoiceFile('rechnung', 'application/pdf')).toBe(true);
    expect(isPdfInvoiceFile('rechnung.xml', 'application/xml')).toBe(false);
    expect(isPdfInvoiceFile('rechnung.xml')).toBe(false);
  });
});
