import type { EInvoiceLocale, ExtractedFromPdfInfo } from '../types';
import { detectInvoiceFormatAndProfile } from './formatDetector';
import { extractCanonicalInvoiceModel, type CanonicalInvoiceModel } from './invoiceExtractor';
import { extractEmbeddedInvoiceXml, isPdfInvoiceFile } from './pdfEmbeddedXml';
import { runFileSafetyGate } from './safetyGate';

export interface ViewableInvoice {
  model: CanonicalInvoiceModel;
  xmlString: string;
  xmlFilename: string;
  extractedFromPdf?: ExtractedFromPdfInfo;
  syntax: 'UBL' | 'CII';
  profile: string;
}

/** Browser-local, fail-closed: same safety gate + format detection as validator. Viewing is not validation. */
export async function parseInvoiceForViewing(input: {
  bytes: Uint8Array; filename: string; mimeType?: string; locale: EInvoiceLocale;
}): Promise<ViewableInvoice> {
  let bytes = input.bytes; let filename = input.filename; let mimeType = input.mimeType;
  let extractedFromPdf: ExtractedFromPdfInfo | undefined;
  if (isPdfInvoiceFile(filename, mimeType)) {
    const ex = await extractEmbeddedInvoiceXml(bytes, input.locale);
    extractedFromPdf = { pdfFilename: filename, pdfSizeBytes: ex.pdfSizeBytes, attachmentFilename: ex.attachmentFilename };
    bytes = ex.xmlBytes; filename = ex.attachmentFilename; mimeType = 'application/xml';
  }
  const safe = await runFileSafetyGate({ bytes, filename, mimeType, locale: input.locale });
  const detection = detectInvoiceFormatAndProfile(safe.xmlString, 'AUTO', input.locale);
  const model = extractCanonicalInvoiceModel(detection.domDoc, detection.detectedFormat);
  return { model, xmlString: safe.xmlString, xmlFilename: filename, extractedFromPdf,
    syntax: detection.detectedFormat.syntax, profile: detection.detectedFormat.profile };
}

function csvCell(v: string | undefined): string {
  let s = v ?? '';
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // formula-injection guard
  return `"${s.replace(/"/g, '""')}"`;
}

export function invoiceLinesToCsv(inv: ViewableInvoice): string {
  const m = inv.model;
  const head = ['invoice_number','issue_date','due_date','seller','buyer','currency','line_id','description','quantity','unit','unit_price','vat_category','vat_rate_percent','net_amount'];
  const rows = m.lines.map(l => [m.invoiceNumber, m.issueDate, m.dueDate, m.sellerName, m.buyerName, m.currencyCode,
    l.lineId, l.name, l.quantityLexical, l.unitCode, l.priceAmountLexical, l.vatCategoryCode, l.vatRatePercent, l.lineExtensionAmountLexical]
    .map(csvCell).join(';'));
  const total = [m.invoiceNumber, m.issueDate, m.dueDate, m.sellerName, m.buyerName, m.currencyCode,
    '', 'TOTAL_PAYABLE', '', '', '', '', '', m.payableAmountLexical].map(csvCell).join(';');
  return `\uFEFF${[head.join(';'), ...rows, total].join('\r\n')}`;
}

export function invoiceExcelRows(inv: ViewableInvoice): Array<Array<string | number>> {
  const m = inv.model; const num = (v?: string) => { const n = Number(v); return v !== undefined && Number.isFinite(n) ? n : (v ?? ''); };
  return [
    ['Invoice', m.invoiceNumber ?? '', 'Issue date', m.issueDate ?? '', 'Due date', m.dueDate ?? ''],
    ['Seller', m.sellerName ?? '', 'Buyer', m.buyerName ?? '', 'Currency', m.currencyCode ?? ''],
    [],
    ['Line', 'Description', 'Quantity', 'Unit', 'Unit price', 'VAT %', 'Net amount'],
    ...m.lines.map(l => [l.lineId, l.name ?? '', num(l.quantityLexical), l.unitCode ?? '', num(l.priceAmountLexical), num(l.vatRatePercent), num(l.lineExtensionAmountLexical)]),
    [],
    ['', '', '', '', '', 'Net total', num(m.taxExclusiveAmountLexical)],
    ['', '', '', '', '', 'VAT total', num(m.taxTotalAmountLexical)],
    ['', '', '', '', '', 'Payable', num(m.payableAmountLexical)],
  ];
}
