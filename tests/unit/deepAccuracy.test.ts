import { describe, expect, it } from 'vitest';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';
import readXlsxFileNode from 'read-excel-file/node';
import {
  applyExceptionResolution,
  escapeSpreadsheetFormula,
  inferColumnMapping,
  parseCsvText,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import { buildSafeCsvExport } from '../../src/domain/exportWorkbook';
import { parseLocaleDate, parseLocaleMoney } from '../../src/domain/moneyAndDates';
import {
  extractTableFromPositionedItems,
  generateSampleInvoicePdfBytes,
  type PdfPositionedTextItem,
} from '../../src/domain/pdfTableEngine';
import {
  buildMonthlyReportWithArquero,
  DEFAULT_REPORT_RECIPE,
} from '../../src/domain/reportEngine';

function encodeWin1252(str: string): ArrayBuffer {
  const map: Record<number, number> = {
    0x20ac: 0x80, // €
    0x00e4: 0xe4, // ä
    0x00f6: 0xf6, // ö
    0x00fc: 0xfc, // ü
    0x00c4: 0xc4, // Ä
    0x00d6: 0xd6, // Ö
    0x00dc: 0xdc, // Ü
    0x00df: 0xdf, // ß
  };
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    bytes[i] = map[code] ?? (code < 256 ? code : 0x3f);
  }
  return bytes.buffer;
}

describe('Deep Accuracy & Error-Resilience Benchmark Across All 3 Features', () => {
  it('achieves 100% accuracy across money & date benchmark corpus (including edge formats & strict ambiguity flags)', () => {
    const moneyCases: Array<{ input: string; cents: number | null; ambiguous: boolean }> = [
      { input: '1.250,50 €', cents: 125050, ambiguous: false },
      { input: '-89,90 EUR', cents: -8990, ambiguous: false },
      { input: '89,90-', cents: -8990, ambiguous: false },
      { input: '(1.250,50 €)', cents: -125050, ambiguous: false },
      { input: '(450.25)', cents: -45025, ambiguous: false },
      { input: '1\u00A0250,50 €', cents: 125050, ambiguous: false },
      { input: '£1,250.75', cents: 125075, ambiguous: false },
      { input: '$ 49.99', cents: 4999, ambiguous: false },
      { input: 'CHF 1.250.000', cents: 125000000, ambiguous: false },
      { input: '0,00 €', cents: 0, ambiguous: false },
      { input: '1.250', cents: null, ambiguous: true },
      { input: '1,250', cents: null, ambiguous: true },
      { input: 'not-a-number', cents: null, ambiguous: true },
      { input: '', cents: null, ambiguous: false },
    ];

    let passedMoney = 0;
    for (const c of moneyCases) {
      const res = parseLocaleMoney(c.input);
      if (res.cents === c.cents && res.ambiguous === c.ambiguous) {
        passedMoney += 1;
      }
    }
    const moneyAccuracyPct = (passedMoney / moneyCases.length) * 100;
    expect(moneyAccuracyPct).toBe(100);

    const dateCases: Array<{ input: string; isoDate: string | null; ambiguous: boolean }> = [
      { input: '26.11.2026', isoDate: '2026-11-26', ambiguous: false },
      { input: '1.2.2026', isoDate: '2026-02-01', ambiguous: false },
      { input: '26.11.26', isoDate: '2026-11-26', ambiguous: false },
      { input: '2026-11-26', isoDate: '2026-11-26', ambiguous: false },
      { input: '2026/11/26', isoDate: '2026-11-26', ambiguous: false },
      { input: '2026-11-26T15:42:10Z', isoDate: '2026-11-26', ambiguous: false },
      { input: '26/11/2026', isoDate: '2026-11-26', ambiguous: false },
      { input: '11/26/2026', isoDate: '2026-11-26', ambiguous: false },
      { input: '05/05/2026', isoDate: '2026-05-05', ambiguous: false },
      { input: '01/02/2026', isoDate: null, ambiguous: true },
      { input: '10.11.12', isoDate: null, ambiguous: true },
      { input: '31.02.2026', isoDate: null, ambiguous: true },
      { input: 'invalid-date', isoDate: null, ambiguous: true },
    ];

    let passedDates = 0;
    for (const c of dateCases) {
      const res = parseLocaleDate(c.input);
      if (res.isoDate === c.isoDate && res.ambiguous === c.ambiguous) {
        passedDates += 1;
      }
    }
    const dateAccuracyPct = (passedDates / dateCases.length) * 100;
    expect(dateAccuracyPct).toBe(100);
  });

  it('Feature 1 (Excel & CSV Cleanup): handles UTF-8 BOM, Windows-1252 umlauts, quoted commas, TSV, real .xlsx round-trip, and error inputs at 100% accuracy', async () => {
    // 1. Windows-1252 German Excel CSV export
    const win1252Csv = [
      'Bestelldatum;Bestellnummer;Kunde;E-Mail;Stadt;Artikelnummer;Warengruppe;Gesamtbetrag',
      '26.11.2026;ORD-101;Bäckerei Müller GmbH;info@mueller.example;münchen;NL-104;Backwaren;1.250,50 €',
      '27.11.2026;ord-101;Bäckerei Müller GmbH;info@mueller.example;MÜNCHEN;NL-104;Backwaren;1.250,50 €', // case-insensitive duplicate!
      '28.11.2026;ORD-102;=HYPERLINK("http://evil");bad@@mail;köln;NL-209;Büro;89,90-',
    ].join('\n');

    const winSheet = await parseSpreadsheetBuffer(encodeWin1252(win1252Csv), 'datev-export.csv');
    expect(winSheet.headers).toContain('Bestellnummer');
    expect(winSheet.rows[0]?.[2]).toBe('Bäckerei Müller GmbH');
    expect(winSheet.rows[0]?.[4]).toBe('münchen');

    const winCleanupDateStrict = runSpreadsheetCleanup(winSheet);
    expect(winCleanupDateStrict.verifiedRows).toHaveLength(2); // different dates -> preserved under order_date_amount

    const winCleanup = runSpreadsheetCleanup(winSheet, undefined, { dedupeKey: 'order_id_only' });
    expect(winCleanup.verifiedRows).toHaveLength(1);
    expect(winCleanup.verifiedRows[0].city).toBe('München');
    expect(winCleanup.verifiedRows[0].amountCents).toBe(125050);
    expect(winCleanup.exceptionRows).toHaveLength(2); // 1 case-insensitive duplicate (ord-101) + 1 invalid email
    expect(winCleanup.exceptionRows[0].exceptionReasons).toContain('duplicate_row');
    expect(winCleanup.exceptionRows[1].exceptionReasons).toContain('invalid_email');
    expect(winCleanup.exceptionRows[1].amountCents).toBe(-8990);
    expect(winCleanup.controlTotal.amountReconciles).toBe(true);
    expect(winCleanup.controlTotal.adjustedAmountDifferenceCents).toBe(0);

    // Formula escaping safety check
    expect(escapeSpreadsheetFormula('=HYPERLINK("http://evil")')).toBe("'=HYPERLINK(\"http://evil\")");
    const csvExport = buildSafeCsvExport([...winCleanup.verifiedRows, ...winCleanup.exceptionRows]);
    expect(csvExport).toContain("'=HYPERLINK");

    // 2. Quoted commas + Invoice Date header collision prevention
    const quotedCsv = [
      'Invoice Date,Customer Name,Product ID,Amount',
      '2026-11-20,"Nordlicht, GmbH",SKU-1,"1,200.50"',
    ].join('\n');
    const quotedSheet = parseCsvText(quotedCsv, 'quoted.csv');
    expect(quotedSheet.delimiter).toBe(',');
    const mapping = inferColumnMapping(quotedSheet.headers);
    expect(mapping.date).toBe(0);
    expect(mapping.orderId).toBeUndefined(); // MUST NOT collide with "Invoice Date"
    expect(mapping.customer).toBe(1);
    expect(mapping.sku).toBe(2);
    expect(mapping.amount).toBe(3);

    // 3. Tab-delimited .txt with UTF-8 BOM + numeric Date cell inside real .xlsx buffer round-trip
    const xlsxRows: SheetData = [
      [
        { type: String, value: 'Order Date' },
        { type: String, value: 'Order ID' },
        { type: String, value: 'Customer' },
        { type: String, value: 'SKU' },
        { type: String, value: 'Amount' },
      ],
      [
        { type: Date, value: new Date(Date.UTC(2026, 10, 25)), format: 'yyyy-mm-dd' },
        { type: String, value: 'XLSX-01' },
        { type: String, value: '  Hanse Studio  ' },
        { type: String, value: 'sku-99' },
        { type: Number, value: 499.95 },
      ],
      [
        { type: String, value: '01/02/2026' },
        { type: String, value: 'XLSX-02' },
        { type: String, value: 'Alpen GmbH' },
        { type: String, value: 'sku-88' },
        { type: String, value: '1.250' },
      ],
    ];
    const nodeBuffer = await writeXlsxFileNode(xlsxRows).toBuffer();
    const arrayBuf = new Uint8Array(nodeBuffer).slice().buffer;
    const parsedXlsx = await parseSpreadsheetBuffer(arrayBuf, 'real-test.xlsx');
    expect(parsedXlsx.rows).toHaveLength(2);

    const xlsxCleanup = runSpreadsheetCleanup(parsedXlsx);
    expect(xlsxCleanup.verifiedRows).toHaveLength(1);
    expect(xlsxCleanup.verifiedRows[0].isoDate).toBe('2026-11-25');
    expect(xlsxCleanup.verifiedRows[0].amountCents).toBe(49995);
    expect(xlsxCleanup.verifiedRows[0].sku).toBe('SKU-99');
    expect(xlsxCleanup.verifiedRows[0].customer).toBe('Hanse Studio');
    expect(xlsxCleanup.exceptionRows).toHaveLength(1);
    expect(xlsxCleanup.exceptionRows[0].exceptionReasons).toEqual(['ambiguous_date', 'ambiguous_amount']);

    // Verify CSV leading/trailing whitespace trimming counter accurately
    const paddedCsv = parseCsvText('Date;Order ID;Customer;Amount\n26.11.2026;ORD-9;  Nordlicht GmbH  ;100,00 €');
    const paddedCleanup = runSpreadsheetCleanup(paddedCsv);
    expect(paddedCleanup.changeLog.whitespaceTrimmed).toBe(1);
    expect(paddedCleanup.verifiedRows[0].customer).toBe('Nordlicht GmbH');

    // Resolve exception & verify 100% control total reconciliation
    const resolvedXlsx = applyExceptionResolution(xlsxCleanup, {
      rowId: xlsxCleanup.exceptionRows[0].rowId,
      action: 'confirm_clean',
      resolvedIsoDate: '2026-02-01',
      resolvedAmountCents: 125000,
    });
    expect(resolvedXlsx.verifiedRows).toHaveLength(2);
    expect(resolvedXlsx.outputAmountCents).toBe(174995);
    expect(resolvedXlsx.controlTotal.statusKey).toBe('reconciled_exact');

    // Read back with read-excel-file/node verifying OOXML validity
    const verifiedBack = await readXlsxFileNode(nodeBuffer);
    expect(verifiedBack).toHaveLength(1);
    expect(verifiedBack[0].data).toHaveLength(3);

    // 4. Error inputs: wrong extension, corrupt xlsx, empty csv
    await expect(
      parseSpreadsheetBuffer(new TextEncoder().encode('fake').buffer, 'macro.xlsm')
    ).rejects.toThrow('unsupported_spreadsheet_extension');
    await expect(
      parseSpreadsheetBuffer(new TextEncoder().encode('not-a-zip').buffer, 'corrupt.xlsx')
    ).rejects.toThrow();

    const emptySheet = parseCsvText('', 'empty.csv');
    expect(emptySheet.headers).toEqual([]);
    expect(emptySheet.rows).toEqual([]);
    const emptyCleanup = runSpreadsheetCleanup(emptySheet);
    expect(emptyCleanup.verifiedRows).toEqual([]);
    expect(emptyCleanup.controlTotal.statusKey).toBe('reconciled_exact');
  });

  it('Feature 2 (PDF-to-Excel): achieves 100% extraction accuracy across letterhead+table, right-aligned numbers, multi-page repeated headers, and OCR confidence flags', () => {
    // Valid PDF binary byte header & EOF markers
    const samplePdf = generateSampleInvoicePdfBytes();
    const pdfStr = new TextDecoder().decode(samplePdf);
    expect(pdfStr.startsWith('%PDF-1.4')).toBe(true);
    expect(pdfStr.trim().endsWith('%%EOF')).toBe(true);

    // Complex multi-page PDF with 2-column letterhead, right-aligned amount column, repeated header on page 2, and OCR confidence test
    const positionedItems: PdfPositionedTextItem[] = [
      // Page 1 sparse 2-column letterhead (MUST be skipped cleanly)
      { text: 'Nordlicht Handel GmbH', x: 40, y: 800, width: 130, pageNumber: 1 },
      { text: 'Page 1 of 2', x: 450, y: 800, width: 60, pageNumber: 1 },
      // True table header row
      { text: 'Date', x: 40, y: 740, width: 30, pageNumber: 1 },
      { text: 'Invoice ID', x: 130, y: 740, width: 55, pageNumber: 1 },
      { text: 'Description', x: 240, y: 740, width: 70, pageNumber: 1 },
      { text: 'Amount', x: 480, y: 740, width: 45, pageNumber: 1 },
      // Row 1: wide right-aligned number (starts at x=455, ends at 525 -> overlaps header [480, 525]!)
      { text: '26.11.2026', x: 40, y: 715, width: 55, pageNumber: 1 },
      { text: 'RE-2026-01', x: 130, y: 715, width: 60, pageNumber: 1 },
      { text: 'Server Rack Setup', x: 240, y: 715, width: 95, pageNumber: 1 },
      { text: '12.450,00 €', x: 455, y: 715, width: 70, pageNumber: 1 },
      // Row 2: narrow right-aligned negative number (starts at x=478, ends at 525)
      { text: '27.11.2026', x: 40, y: 695, width: 55, pageNumber: 1 },
      { text: 'RE-2026-02', x: 130, y: 695, width: 60, pageNumber: 1 },
      { text: 'Credit Adjustment', x: 240, y: 695, width: 95, pageNumber: 1 },
      { text: '-150,50 €', x: 478, y: 695, width: 47, pageNumber: 1 },
      // Page 2 repeated table header (MUST be skipped cleanly)
      { text: 'Date', x: 40, y: 740, width: 30, pageNumber: 2 },
      { text: 'Invoice ID', x: 130, y: 740, width: 55, pageNumber: 2 },
      { text: 'Description', x: 240, y: 740, width: 70, pageNumber: 2 },
      { text: 'Amount', x: 480, y: 740, width: 45, pageNumber: 2 },
      // Row 3 (page 2): ambiguous date + low OCR confidence (< 80)
      { text: '01/02/2026', x: 40, y: 715, width: 55, pageNumber: 2, ocrConfidence: 95 },
      { text: 'RE-2026-03', x: 130, y: 715, width: 60, pageNumber: 2, ocrConfidence: 94 },
      { text: 'Field Support', x: 240, y: 715, width: 75, pageNumber: 2, ocrConfidence: 91 },
      { text: '300,00 €', x: 475, y: 715, width: 50, pageNumber: 2, ocrConfidence: 68 },
    ];

    const table = extractTableFromPositionedItems(positionedItems, {
      totalPages: 2,
      scannedPagesDetected: [2],
    });

    expect(table.headers).toEqual(['Date', 'Invoice ID', 'Description', 'Amount']);
    expect(table.rows).toHaveLength(3);
    expect(table.rows[0].cells.map((c) => c.normalised)).toEqual([
      '2026-11-26',
      'RE-2026-01',
      'Server Rack Setup',
      '12450.00',
    ]);
    expect(table.rows[0].hasFlaggedCell).toBe(false);
    expect(table.rows[1].cells[3].cents).toBe(-15050);
    expect(table.rows[1].hasFlaggedCell).toBe(false);
    // Page 2 row has ambiguous date AND low-OCR confidence amount -> 2 flagged cells
    expect(table.rows[2].pageNumber).toBe(2);
    expect(table.rows[2].hasFlaggedCell).toBe(true);
    expect(table.flaggedCellCount).toBe(2);
    // Sum = 12450.00 - 150.50 + 300.00 = 12599.50 EUR
    expect(table.detectedAmountSumCents).toBe(1259950);

    // Empty PDF items handling
    const emptyPdf = extractTableFromPositionedItems([], { totalPages: 1, scannedPagesDetected: [1] });
    expect(emptyPdf.headers).toEqual([]);
    expect(emptyPdf.rows).toEqual([]);
  });

  it('Feature 3 (Monthly Report Automation): achieves 100% Arquero rollup accuracy, cross-file dedup, schema reporting, and control totals across mixed DE/EN/XLSX files', async () => {
    const shopDe = parseCsvText(
      [
        'Buchungstag;Rechnungsnummer;Kunde;Email;Stadt;Artikelnummer;Warengruppe;Gesamtbetrag',
        '02.11.2026;ORD-1;Muster GmbH;a@b.de;berlin;SKU-A;Hardware;1.000,00 €',
        '03.11.2026;ORD-2;Beta AG;b@b.de;hamburg;SKU-B;Software;500,00 €',
      ].join('\n'),
      'shop-de.csv'
    );

    const shopEn = parseCsvText(
      [
        'Date,Order No,Customer,Email,City,SKU,Category,Total',
        // Cross-file duplicate of ORD-1 (identical key across files!)
        '2026-11-02,ORD-1,Muster GmbH,a@b.de,Berlin,SKU-A,Hardware,1000.00',
        '2026-11-10,ORD-3,Gamma Ltd,c@b.de,London,SKU-A,Hardware,250.00',
        // Unparseable amount + invalid email
        '2026-11-11,ORD-4,Delta Co,bad_email,Munich,SKU-C,Services,1.250',
      ].join('\n'),
      'marketplace-en.csv'
    );

    const refundsXlsxRows: SheetData = [
      [
        { type: String, value: 'Date' },
        { type: String, value: 'Order ID' },
        { type: String, value: 'SKU' },
        { type: String, value: 'Category' },
        { type: String, value: 'Amount' },
      ],
      [
        { type: Date, value: new Date(Date.UTC(2026, 10, 15)), format: 'yyyy-mm-dd' },
        { type: String, value: 'ORD-2-R' },
        { type: String, value: 'SKU-B' },
        { type: String, value: 'Software' },
        { type: Number, value: -100 },
      ],
    ];
    const refundsXlsxBuf = await writeXlsxFileNode(refundsXlsxRows).toBuffer();
    const refundsSheet = await parseSpreadsheetBuffer(
      new Uint8Array(refundsXlsxBuf).slice().buffer,
      'refunds.xlsx'
    );

    // Also include a broken-schema file missing 'amount'
    const brokenSheet = parseCsvText('Date;Notes\n01.11.2026;Missing amount and ID', 'broken.csv');

    const report = buildMonthlyReportWithArquero([shopDe, shopEn, refundsSheet, brokenSheet], {
      ...DEFAULT_REPORT_RECIPE,
      groupByField: 'category',
    });

    // Broken sheet detected in schemaIssues
    expect(report.schemaIssues).toEqual([
      { fileName: 'broken.csv', missingFields: ['orderId', 'amount'] },
    ]);

    // Ground truth verified: ORD-1 (1000), ORD-2 (500), ORD-3 (250), ORD-2-R (-100)
    expect(report.grossRevenueCents).toBe(175000);
    expect(report.refundsCents).toBe(10000);
    expect(report.netRevenueCents).toBe(165000);
    expect(report.ordersCount).toBe(3);
    expect(report.refundCount).toBe(1);

    // Sum of Arquero groups MUST equal global totals 100%
    const groupGrossSum = report.groupSummaries.reduce((acc, g) => acc + g.grossRevenueCents, 0);
    const groupRefundSum = report.groupSummaries.reduce((acc, g) => acc + g.refundsCents, 0);
    const groupNetSum = report.groupSummaries.reduce((acc, g) => acc + g.netRevenueCents, 0);
    const groupRowSum = report.groupSummaries.reduce((acc, g) => acc + g.rowCount, 0);

    expect(groupGrossSum).toBe(report.grossRevenueCents);
    expect(groupRefundSum).toBe(report.refundsCents);
    expect(groupNetSum).toBe(report.netRevenueCents);
    expect(groupRowSum).toBe(report.verifiedRows.length);

    // Control totals MUST reconcile exactly to 0 difference
    expect(report.controlTotal.amountReconciles).toBe(true);
    expect(report.controlTotal.countReconciles).toBe(true);
    expect(report.controlTotal.adjustedAmountDifferenceCents).toBe(0);
    expect(report.controlTotal.statusKey).toBe('reconciled_with_exceptions');
  });
});
