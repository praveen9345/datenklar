import { describe, expect, it } from 'vitest';
import { comparePdfTextToXml, normaliseAmount, normaliseIban } from '../engine/pdfXmlCompare';

const xml = {
  invoiceNumber: 'RE-2026-0042',
  payableAmount: '1234.56',
  taxInclusiveAmount: '1234.56',
  iban: 'DE89370400440532013000',
  lineCount: 1,
  taxBreakdowns: [],
  linesPreview: [],
  linesTruncated: false,
};

describe('pdfXmlCompare normalisation (Ali requirement)', () => {
  it('normalises German and English amounts to the same value', () => {
    expect(normaliseAmount('1.234,56')).toBe('1234.56');
    expect(normaliseAmount('1,234.56')).toBe('1234.56');
    expect(normaliseAmount('1234.56')).toBe('1234.56');
    expect(normaliseAmount('1 234,56 €')).toBe('1234.56');
    expect(normaliseAmount('0,00')).toBe('0.00');
  });
  it('format-only differences are a match, not an alarm', () => {
    const pdf = 'Rechnungsnummer: RE-2026-0042 Gesamtbetrag: 1.234,56 € Zahlbetrag 1.234,56 IBAN: DE89 3704 0044 0532 0130 00';
    const r = comparePdfTextToXml(pdf, xml);
    expect(r.map((c) => c.status)).toEqual(['match', 'match', 'match', 'match']);
  });
  it('real labelled difference shows both values', () => {
    const pdf = 'Rechnungsnummer: RE-2026-9999 Gesamtbetrag: 1.300,00 € IBAN: DE89 3704 0044 0532 0130 01';
    const r = comparePdfTextToXml(pdf, xml);
    const byField = Object.fromEntries(r.map((c) => [c.field, c]));
    expect(byField.invoiceNumber.status).toBe('differs');
    expect(byField.invoiceNumber.pdfValue).toContain('9999');
    expect(byField.taxInclusiveAmount.status).toBe('differs');
    expect(byField.taxInclusiveAmount.pdfValue).toContain('1.300,00');
    expect(byField.iban.status).toBe('differs');
    expect(normaliseIban(byField.iban.pdfValue!)).not.toBe(xml.iban);
  });
  it('IBAN/payable mismatch is hard-stop, invoice number is warning (Ali 2026-12-30)', () => {
    const pdf = 'Rechnungsnummer: RE-2026-9999 Zahlbetrag: 1.300,00 € IBAN: DE89 3704 0044 0532 0130 01';
    const byField = Object.fromEntries(comparePdfTextToXml(pdf, xml).map((c) => [c.field, c]));
    expect(byField.iban.severity).toBe('hard-stop');
    expect(byField.payableAmount.severity).toBe('hard-stop');
    expect(byField.invoiceNumber.severity).toBe('warning');
    const ok = comparePdfTextToXml('Rechnungsnummer: RE-2026-0042 Zahlbetrag 1.234,56 IBAN: DE89 3704 0044 0532 0130 00', xml);
    expect(ok.every((c) => c.severity === 'none')).toBe(true);
  });
  it('two different seller VAT IDs = warning human check, both values shown (Ali 2026-12-31)', () => {
    const withVat = { ...xml, sellerVatId: 'DE123456789' };
    const diff = comparePdfTextToXml('USt-IdNr.: DE 987 654 321', withVat).find((c) => c.field === 'sellerVatId')!;
    expect(diff.status).toBe('differs');
    expect(diff.severity).toBe('warning');
    expect(diff.pdfValue).toContain('987');
    expect(diff.xmlValue).toBe('DE123456789');
    const same = comparePdfTextToXml('USt-IdNr. DE123456789', withVat).find((c) => c.field === 'sellerVatId')!;
    expect(same.status).toBe('match');
    const absent = comparePdfTextToXml('Vielen Dank.', withVat).find((c) => c.field === 'sellerVatId')!;
    expect(absent.status).toBe('not-found');
  });
  it('absence is not-found, never a claimed mismatch', () => {
    const r = comparePdfTextToXml('Vielen Dank für Ihren Auftrag.', xml);
    expect(r.every((c) => c.status === 'not-found')).toBe(true);
  });
});
