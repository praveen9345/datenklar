import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseInvoiceForViewing, invoiceLinesToCsv, invoiceExcelRows } from '../engine/invoiceViewer';
import { buildSampleXRechnungValidFile } from '../samples/syntheticSamples';

describe('invoice viewer', () => {
  it('parses UBL sample with parties, lines, totals, payment', async () => {
    const f = buildSampleXRechnungValidFile();
    const inv = await parseInvoiceForViewing({ bytes: new Uint8Array(await f.arrayBuffer()), filename: f.name, locale: 'de-DE' });
    expect(inv.syntax).toBe('UBL');
    expect(inv.model.sellerName).toBeTruthy();
    expect(inv.model.buyerName).toBeTruthy();
    expect(inv.model.lines.length).toBeGreaterThan(0);
    expect(inv.model.payableAmountLexical).toBeTruthy();
    const csv = invoiceLinesToCsv(inv);
    expect(csv).toContain('TOTAL_PAYABLE');
    expect(invoiceExcelRows(inv).flat()).toContain('Payable');
  });
  it('extracts and views ZUGFeRD PDF embedded XML', async () => {
    const bytes = new Uint8Array(fs.readFileSync(path.join(process.cwd(), 'test-fixtures/einvoice/pdf/zugferd-en16931-einfach-mustang.pdf')));
    const inv = await parseInvoiceForViewing({ bytes, filename: 'zugferd.pdf', mimeType: 'application/pdf', locale: 'en-GB' });
    expect(inv.extractedFromPdf?.attachmentFilename.toLowerCase()).toContain('.xml');
    expect(inv.model.invoiceNumber).toBeTruthy();
    expect(inv.model.lines.length).toBeGreaterThan(0);
  });
  it('rejects XXE / DOCTYPE fail-closed', async () => {
    const xml = `<?xml version="1.0"?><!DOCTYPE Invoice [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><Invoice>&xxe;</Invoice>`;
    await expect(parseInvoiceForViewing({ bytes: new TextEncoder().encode(xml), filename: 'x.xml', locale: 'de-DE' })).rejects.toThrow();
  });
  it('CSV escapes formula injection', async () => {
    const f = buildSampleXRechnungValidFile();
    const inv = await parseInvoiceForViewing({ bytes: new Uint8Array(await f.arrayBuffer()), filename: f.name, locale: 'de-DE' });
    inv.model.lines[0].name = '=SUM(A1:A9)';
    expect(invoiceLinesToCsv(inv)).toContain(`"'=SUM(A1:A9)"`);
  });
});
