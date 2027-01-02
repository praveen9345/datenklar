import type { ExtractedInvoiceData, PdfXmlFieldComparison } from '../types';

/** PDF-visible-text vs embedded-XML comparison (Ali Kousha requirement,
 * 2026-12-27): normalise formats BEFORE comparing, so 1.234,56 (PDF) vs
 * 1234.56 (XML) and IBANs with spaces are a match, not a false alarm.
 * A field is only reported as "differs" when a labelled value is found in
 * the visible PDF text and its normalised form differs from the XML value;
 * absence is "not-found", never a claimed mismatch (layout/scan limits).
 * Separate from formal EN 16931/XRechnung validation. */

export function normaliseAmount(raw: string): string | null {
  let s = raw.replace(/[€$£\s  ]/g, '').trim();
  if (!/^-?\d[\d.,]*$/.test(s)) return null;
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  let intPart = s;
  let frac = '';
  if (lastComma > lastDot) {
    // German: 1.234,56 or 1234,56
    intPart = s.slice(0, lastComma).replace(/\./g, '');
    frac = s.slice(lastComma + 1);
  } else if (lastDot > lastComma) {
    const after = s.slice(lastDot + 1);
    if (after.length === 3 && lastComma === -1 && s.indexOf('.') === lastDot && intPart.length <= 4 && !/^0/.test(s)) {
      // Ambiguous 1.234 could be German thousands; invoice totals carry
      // cents, so treat a lone 3-digit group as thousands separator.
      intPart = s.replace(/\./g, '');
    } else {
      intPart = s.slice(0, lastDot).replace(/,/g, '');
      frac = after;
    }
  }
  if (!/^\d+$/.test(intPart) || (frac && !/^\d+$/.test(frac))) return null;
  intPart = intPart.replace(/^0+(?=\d)/, '');
  frac = (frac + '00').slice(0, 2);
  const value = `${intPart}.${frac}`;
  return neg && value !== '0.00' ? `-${value}` : value;
}

export function normaliseIban(raw: string): string {
  return raw.replace(/[\s  -]/g, '').toUpperCase();
}

export function normaliseInvoiceNumber(raw: string): string {
  return raw.replace(/[\s  ]/g, '').toUpperCase();
}

const AMOUNT_TOKEN = /-?\d{1,3}(?:[.\s  ]\d{3})*(?:,\d{2})|-?\d+(?:[.,]\d{2})/g;
const IBAN_TOKEN = /[A-Za-z]{2}\d{2}(?:[\s  ]?[A-Za-z0-9]{4}){2,7}(?:[\s  ]?[A-Za-z0-9]{1,3})?/g;

function labelledValue(text: string, labels: RegExp, valuePattern: RegExp): string | null {
  const m = labels.exec(text);
  if (!m) return null;
  const window = text.slice(m.index, m.index + 120);
  const v = new RegExp(valuePattern.source, valuePattern.flags.replace('g','')).exec(window.slice(m[0].length));
  return v ? v[0].trim() : null;
}

export function pdfXmlSeverity(
  field: PdfXmlFieldComparison['field'],
  status: PdfXmlFieldComparison['status']
): PdfXmlFieldComparison['severity'] {
  if (status !== 'differs') return 'none';
  return field === 'iban' || field === 'payableAmount' ? 'hard-stop' : 'warning';
}

export function comparePdfTextToXml(
  pdfText: string,
  xml: ExtractedInvoiceData
): PdfXmlFieldComparison[] {
  if (!pdfText.trim()) return [];
  const out: PdfXmlFieldComparison[] = [];

  if (xml.invoiceNumber) {
    const labelled = labelledValue(
      pdfText,
      /(?:Rechnungsnummer|Rechnung\s*Nr\.?|Invoice\s*(?:number|no\.?))\s*[:#]?/i,
      /[A-Za-z0-9][A-Za-z0-9\-_/]{2,}/
    );
    const found =
      normaliseInvoiceNumber(pdfText).includes(normaliseInvoiceNumber(xml.invoiceNumber));
    out.push({
      field: 'invoiceNumber',
      xmlValue: xml.invoiceNumber,
      pdfValue: labelled ?? undefined,
      status: found ? 'match' : labelled ? 'differs' : 'not-found',
      severity: 'none',
    });
  }

  const amountsInPdf = new Set<string>();
  for (const token of pdfText.match(AMOUNT_TOKEN) ?? []) {
    const n = normaliseAmount(token);
    if (n) amountsInPdf.add(n);
  }
  const totalFields: Array<['payableAmount' | 'taxInclusiveAmount', string | undefined, RegExp]> = [
    ['payableAmount', xml.payableAmount, /(?:Zahlbetrag|zu zahlen|Amount due|Payable(?: amount)?)\s*[:]?/i],
    ['taxInclusiveAmount', xml.taxInclusiveAmount, /(?:Gesamtbetrag|Rechnungsbetrag|Bruttobetrag|Gesamtsumme|Grand total|Total(?: amount)?)\s*[:]?/i],
  ];
  for (const [field, xmlRaw, label] of totalFields) {
    if (!xmlRaw) continue;
    const xmlNorm = normaliseAmount(xmlRaw);
    if (!xmlNorm) continue;
    if (amountsInPdf.has(xmlNorm)) {
      out.push({ field, xmlValue: xmlRaw, status: 'match', severity: 'none' });
      continue;
    }
    const labelled = labelledValue(pdfText, label, /-?[\d][\d.\s  ]*(?:,\d{2})|-?\d+(?:[.,]\d{2})/);
    const labelledNorm = labelled ? normaliseAmount(labelled) : null;
    out.push({
      field,
      xmlValue: xmlRaw,
      pdfValue: labelledNorm ? labelled ?? undefined : undefined,
      status: labelledNorm && labelledNorm !== xmlNorm ? 'differs' : 'not-found',
      severity: 'none',
    });
  }

  if (xml.iban) {
    const xmlNorm = normaliseIban(xml.iban);
    const candidates = (pdfText.match(IBAN_TOKEN) ?? [])
      .map((c) => ({ raw: c.trim(), norm: normaliseIban(c) }))
      .filter((c) => c.norm.length >= 15 && c.norm.length <= 34);
    if (candidates.some((c) => c.norm === xmlNorm)) {
      out.push({ field: 'iban', xmlValue: xml.iban, status: 'match', severity: 'none' });
    } else {
      const labelled = labelledValue(pdfText, /IBAN\s*[:]?/i, IBAN_TOKEN);
      const labelledNorm = labelled ? normaliseIban(labelled) : '';
      out.push({
        field: 'iban',
        xmlValue: xml.iban,
        pdfValue: labelledNorm.length >= 15 ? labelled ?? undefined : undefined,
        status: labelledNorm.length >= 15 && labelledNorm !== xmlNorm ? 'differs' : 'not-found',
        severity: 'none',
      });
    }
  }
  if (xml.sellerVatId) {
    // Ali Kousha 2026-12-31: two different tax IDs (PDF vs XML) = human
    // check (warning, both values source-labelled); a missing VAT/tax ID
    // is already a formal-completeness error, not handled here.
    const norm = (v: string) => v.replace(/[\s.\-]/g, '').toUpperCase();
    const xmlNorm = norm(xml.sellerVatId);
    if (norm(pdfText).includes(xmlNorm)) {
      out.push({ field: 'sellerVatId', xmlValue: xml.sellerVatId, status: 'match', severity: 'none' });
    } else {
      const labelled = labelledValue(
        pdfText,
        /(?:USt[-\s]?IdNr\.?|Umsatzsteuer[-\s]?Identifikationsnummer|VAT\s*(?:ID|No\.?|number))\s*[:#]?/i,
        /[A-Za-z]{2}[\s.\-]?\d[\d\s.\-]{6,14}\d/
      );
      const labelledNorm = labelled ? norm(labelled) : '';
      out.push({
        field: 'sellerVatId',
        xmlValue: xml.sellerVatId,
        pdfValue: labelledNorm.length >= 8 ? labelled ?? undefined : undefined,
        status: labelledNorm.length >= 8 && labelledNorm !== xmlNorm ? 'differs' : 'not-found',
        severity: 'none',
      });
    }
  }
  return out.map((c) => ({ ...c, severity: pdfXmlSeverity(c.field, c.status) }));
}
