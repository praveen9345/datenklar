import { describe, expect, it } from 'vitest';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';
import readXlsxFileNode from 'read-excel-file/node';
import { checkPdfQuota } from '../../src/config/pricing';
import {
  applyColumnDialectToExceptions,
  escapeSpreadsheetFormula,
  inferColumnMapping,
  parseCsvText,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import {
  buildSafeCsvExport,
  exportCleanupWorkbookBlob,
  exportMonthlyReportWorkbookBlob,
  exportPdfTableWorkbookBlob,
} from '../../src/domain/exportWorkbook';
import { parseLocaleDate, parseLocaleMoney } from '../../src/domain/moneyAndDates';
import {
  extractTableFromPositionedItems,
  type PdfPositionedTextItem,
  type PdfVectorLine,
} from '../../src/domain/pdfTableEngine';
import {
  applyColumnDialectToReport,
  buildMonthlyReportWithArquero,
  DEFAULT_REPORT_RECIPE,
  type ReportRecipe,
} from '../../src/domain/reportEngine';

function encodeWin1252(str: string): ArrayBuffer {
  const map: Record<number, number> = {
    0x20ac: 0x80,
    0x00e4: 0xe4,
    0x00f6: 0xf6,
    0x00fc: 0xfc,
    0x00c4: 0xc4,
    0x00d6: 0xd6,
    0x00dc: 0xdc,
    0x00df: 0xdf,
    0x00e9: 0xe9,
    0x2013: 0x96, // Windows-1252 en-dash
  };
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    bytes[i] = map[code] ?? (code < 256 ? code : 0x3f);
  }
  return bytes.buffer;
}

function encodeBomlessUtf16Le(str: string): ArrayBuffer {
  const buf = new ArrayBuffer(str.length * 2);
  const view = new DataView(buf);
  for (let i = 0; i < str.length; i += 1) {
    view.setUint16(i * 2, str.charCodeAt(i), true);
  }
  return buf;
}

async function blobToSheets(blob: Blob) {
  const arrayBuf = await blob.arrayBuffer();
  return readXlsxFileNode(Buffer.from(arrayBuf));
}

describe('All 12 Article Claims Verified Against All 3 TabKlar Services', () => {
  it('Article 1 (DATEV CSV & Excel Cleanup): skips EXTF banner, decodes Win-1252 & BOM-less UTF-16, inverts credit signs, keeps bare S/H in Col M+, exports 3-sheet XLSX & BOM CSV', async () => {
    const datevCsv = [
      'EXTF;700;21;"Buchungsstapel";12;20261101;20261130;"NL";;;01.11.2026;30.11.2026',
      'Belegdatum;Belegfeld 1;Buchungstext;Konto;WKZ;Soll-/Haben-Kennzeichen;Vorgang;Umsatz',
      '26.11.2026;BELEG-01;Bäckerei Müller GmbH;8400;EUR;S;Verkauf;1.250,50 €',
      '27.11.2026;BELEG-02;Spedition Nord KG;8400;EUR;H;Storno;120,50',
      '28.11.2026;BELEG-03;Kunde Drei AG;8400;EUR;S;Gutschrift;45,00 €',
      '29.11.2026;BELEG-04;Kunde Vier OHG;8400;EUR;H;Retoure;(30,00)',
      '30.11.2026;BELEG-05;Kunde Fünf GmbH;8400;EUR;S;;80,00-',
      '30.11.2026;BELEG-06;Kunde Sechs GmbH;8400;EUR;S;;\u201325,00',
    ].join('\n');

    const parsed = await parseSpreadsheetBuffer(encodeWin1252(datevCsv), 'datev-extf.csv');
    expect(parsed.datevDetected).toBe(true);
    expect(parsed.headers[0]).toBe('Belegdatum');
    expect(parsed.rows).toHaveLength(6);

    const res = runSpreadsheetCleanup(parsed);
    expect(res.verifiedRows).toHaveLength(6);
    expect(res.exceptionRows).toHaveLength(0);
    expect(res.verifiedRows[0].customer).toBe('Bäckerei Müller GmbH');
    expect(res.verifiedRows.map((r) => r.amountCents)).toEqual([
      125050,
      -12050,
      -4500,
      -3000,
      -8000,
      -2500,
    ]);
    // UTF-8 Unicode minus U+2212 also parses accurately
    expect(parseLocaleMoney('\u221225,00 €').cents).toBe(-2500);
    // Bare 'S' and 'H' must remain untouched and preserved in Column M+
    expect(res.verifiedRows[0].extraColumns?.['Soll-/Haben-Kennzeichen']).toBe('S');
    expect(res.verifiedRows[1].extraColumns?.['Soll-/Haben-Kennzeichen']).toBe('H');
    expect(res.verifiedRows[0].extraColumns?.WKZ).toBe('EUR');
    expect(res.controlTotal.statusKey).toBe('reconciled_exact');
    expect(res.controlTotal.adjustedAmountDifferenceCents).toBe(0);

    // Exported XLSX has 3 required sheets, live SUM formula, and S/H in Col M+
    const xlsxBlob = await exportCleanupWorkbookBlob(res);
    const sheets = await blobToSheets(xlsxBlob);
    expect(sheets.map((s) => s.sheet)).toEqual(['Clean_Data', 'Exceptions', 'Control_Totals']);
    const cleanHeaders = sheets[0].data[0].map(String);
    expect(cleanHeaders).toContain('Soll-/Haben-Kennzeichen');
    expect(sheets[0].data[1][9]).toBe(1250.5); // Column J numeric EUR
    expect(sheets[0].data[2][9]).toBe(-120.5);
    expect(sheets[2].data[1][0]).toBe('Verified Output Total (Formula)');

    // UTF-8 BOM CSV output & BOM-less UTF-16LE input + .xlsm rejection
    const csvOut = buildSafeCsvExport(res.verifiedRows);
    expect(csvOut.startsWith('\uFEFF')).toBe(true);

    const utf16Csv = 'Date\tOrder ID\tAmount\n26.11.2026\tSAP-01\t450,00 €';
    const parsedUtf16 = await parseSpreadsheetBuffer(encodeBomlessUtf16Le(utf16Csv), 'sap-export.tsv');
    expect(parsedUtf16.delimiter).toBe('\t');
    expect(parsedUtf16.rows[0]?.[1]).toBe('SAP-01');

    await expect(
      parseSpreadsheetBuffer(new TextEncoder().encode('fake').buffer, 'macro.xlsm')
    ).rejects.toThrow('unsupported_spreadsheet_extension');
  });

  it('Article 2 (PDF-to-Excel GDPR): validates Lattice & Stream modes, multi-table segments, repeated header stripping, arithmetic footer proof, OCR flags, user grid override & quota', async () => {
    // 1. Lattice mode with vertical/horizontal ruling lines + footer Gesamtsumme + page 2 repeated header
    const itemsLattice: PdfPositionedTextItem[] = [
      { text: 'Date', x: 50, y: 740, width: 35, pageNumber: 1 },
      { text: 'Order ID', x: 145, y: 740, width: 55, pageNumber: 1 },
      { text: 'Description', x: 255, y: 740, width: 70, pageNumber: 1 },
      { text: 'Amount', x: 465, y: 740, width: 45, pageNumber: 1 },
      { text: '26.11.2026', x: 50, y: 710, width: 55, pageNumber: 1 },
      { text: 'PDF-101', x: 145, y: 710, width: 45, pageNumber: 1 },
      { text: 'Consulting', x: 255, y: 710, width: 60, pageNumber: 1 },
      { text: '1.200,00 €', x: 465, y: 710, width: 60, pageNumber: 1, ocrConfidence: 95 },
      // Page 2 repeated header + OCR low confidence row
      { text: 'Date', x: 50, y: 740, width: 35, pageNumber: 2 },
      { text: 'Order ID', x: 145, y: 740, width: 55, pageNumber: 2 },
      { text: 'Description', x: 255, y: 740, width: 70, pageNumber: 2 },
      { text: 'Amount', x: 465, y: 740, width: 45, pageNumber: 2 },
      { text: '27.11.2026', x: 50, y: 710, width: 55, pageNumber: 2 },
      { text: 'PDF-102', x: 145, y: 710, width: 45, pageNumber: 2, ocrConfidence: 64 },
      { text: 'Hardware', x: 255, y: 710, width: 55, pageNumber: 2 },
      { text: '300,00 €', x: 465, y: 710, width: 50, pageNumber: 2 },
      // Footer total excluded from extracted data rows and checked arithmetically
      { text: 'Gesamtsumme', x: 50, y: 660, width: 80, pageNumber: 2 },
      { text: '1.500,00 €', x: 465, y: 660, width: 60, pageNumber: 2 },
    ];
    const latticeLines: PdfVectorLine[] = [1, 2].flatMap((pageNumber) => [
      // Vertical column separators (including duplicate double-line within 4px to verify sliver collapsing)
      ...[40, 130, 245, 450, 540].map((x) => ({
        x1: x,
        y1: 680,
        x2: x,
        y2: 755,
        pageNumber,
      })),
      { x1: 132, y1: 680, x2: 132, y2: 755, pageNumber },
      { x1: 40, y1: 755, x2: 540, y2: 755, pageNumber },
      { x1: 40, y1: 725, x2: 540, y2: 725, pageNumber },
      { x1: 40, y1: 695, x2: 540, y2: 695, pageNumber },
    ]);

    const latticeRes = extractTableFromPositionedItems(itemsLattice, {
      totalPages: 2,
      scannedPagesDetected: [],
      vectorLines: latticeLines,
    });
    expect(latticeRes.extractionMode).toBe('lattice');
    expect(latticeRes.rows).toHaveLength(2);
    expect(latticeRes.flaggedCellCount).toBeGreaterThanOrEqual(1);
    expect(latticeRes.detectedAmountSumCents).toBe(150000);
    expect(latticeRes.detectedFooterTotalCents).toBe(150000);
    expect(latticeRes.arithmeticProofMatch).toBe(true);

    // Exported PDF workbook has Extracted_Table, Flagged_Values, and Summary
    const pdfBlob = await exportPdfTableWorkbookBlob(latticeRes);
    const pdfSheets = await blobToSheets(pdfBlob);
    expect(pdfSheets.map((s) => s.sheet)).toEqual(['Extracted_Table', 'Flagged_Values', 'Summary']);
    expect(pdfSheets[0].data).toHaveLength(3); // Header + 2 rows
    expect(pdfSheets[1].data.length).toBeGreaterThanOrEqual(2); // Header + flagged OCR row

    // 2. Manual userOverride interior grid dividers (for 4 columns)
    const userRes = extractTableFromPositionedItems(itemsLattice, {
      totalPages: 2,
      scannedPagesDetected: [],
      vectorLines: latticeLines,
      userOverride: { columnSplitsX: [130, 245, 450] },
    });
    expect(userRes.extractionMode).toBe('user_grid');
    expect(userRes.rows).toHaveLength(2);

    // 3. Multi-table Stream PDF (2 distinct stacked tables selectable via activeTableIndex)
    const twoTableItems: PdfPositionedTextItem[] = [
      // Table 0
      { text: 'Date', x: 50, y: 760, width: 35, pageNumber: 1 },
      { text: 'Invoice', x: 180, y: 760, width: 45, pageNumber: 1 },
      { text: 'Amount', x: 450, y: 760, width: 45, pageNumber: 1 },
      { text: '01.11.2026', x: 50, y: 740, width: 55, pageNumber: 1 },
      { text: 'T1-01', x: 180, y: 740, width: 35, pageNumber: 1 },
      { text: '100,00 €', x: 450, y: 740, width: 50, pageNumber: 1 },
      // Big Y gap + second header -> Table 1
      { text: 'Date', x: 50, y: 500, width: 35, pageNumber: 1 },
      { text: 'Order', x: 180, y: 500, width: 40, pageNumber: 1 },
      { text: 'Total', x: 450, y: 500, width: 35, pageNumber: 1 },
      { text: '02.11.2026', x: 50, y: 480, width: 55, pageNumber: 1 },
      { text: 'T2-01', x: 180, y: 480, width: 35, pageNumber: 1 },
      { text: '250,00 €', x: 450, y: 480, width: 50, pageNumber: 1 },
    ];
    const multiStream = extractTableFromPositionedItems(twoTableItems, {
      totalPages: 1,
      scannedPagesDetected: [],
      userOverride: { activeTableIndex: 1 },
    });
    expect(multiStream.extractionMode).toBe('stream');
    expect((multiStream.segments ?? []).length).toBeGreaterThanOrEqual(2);
    expect(multiStream.activeTableIndex).toBe(1);
    expect(multiStream.rows[0].cells.some((c) => c.raw === 'T2-01')).toBe(true);

    // 4. Quota limit validation: Free tier 5 vs Pro/Promo 250
    expect(checkPdfQuota(5, false).allowed).toBe(true);
    expect(checkPdfQuota(6, false).allowed).toBe(false);
    expect(checkPdfQuota(250, true).allowed).toBe(true);
  });

  it('Articles 3, 4, 5 & 6 (Monthly Reports, Delimiters/Decimals, Anti-Mistake & CWE-1236 Formula Safety): checks all promised formatting & security safeguards', async () => {
    // Delimiters ignoring quotes + Swiss apostrophe + space thousands + 1-8 decimals rounding + DE/EN months + Excel serial + Formula Injection
    const trickyCsv = [
      'Order Date,Order ID,Customer,Email,City,SKU,Amount',
      '26. Mär. 2026,ORD-01,"Nordlicht, GmbH",ok@nordlicht.de,münchen,SKU-A,"CHF 1\'250.50"',
      '15. Jänner 2026,ORD-02,"Alpen, AG",ok@alpen.ch,zürich,SKU-B,"1 250,50 €"',
      '46352,ORD-03,=CMD|" /C calc"!A0,ok@test.de,berlin,SKU-C,0,2885',
      '26.11.2026,ORD-04,+SUM(1+1),ok@test.de,köln,SKU-D,7.453044',
      '26.11.2026,ORD-05,-evilformula,ok@test.de,bonn,SKU-E,-120,50 €',
      '01/02/2026,ORD-06,@badcell,ok@test.de,wien,SKU-F,1.250',
    ].join('\n');

    // Note: trailing line has unquoted comma inside -120,50 so build cleanly with semicolon or quoted numbers
    const cleanDelimsCsv = trickyCsv
      .replace(',0,2885', ',"0,2885"')
      .replace(',-120,50 €', ',"-120,50 €"');

    const sheet = parseCsvText(cleanDelimsCsv, 'mixed-formats.csv');
    expect(sheet.delimiter).toBe(',');
    const cleanup = runSpreadsheetCleanup(sheet);
    expect(cleanup.verifiedRows).toHaveLength(5);
    expect(cleanup.exceptionRows).toHaveLength(1);
    expect(cleanup.exceptionRows[0].exceptionReasons).toEqual(['ambiguous_date', 'ambiguous_amount']);

    // Verify Excel serial 46352 -> 2026-11-26, 0,2885 -> 29 cents, 7.453044 -> 745 cents, and negative -120,50 € -> -12050
    expect(cleanup.verifiedRows.map((r) => [r.isoDate, r.amountCents])).toEqual([
      ['2026-03-26', 125050],
      ['2026-01-15', 125050],
      ['2026-11-26', 29],
      ['2026-11-26', 745],
      ['2026-11-26', -12050],
    ]);

    // Resolving dialect turns row 6 clean without drift
    const dialectFixed = applyColumnDialectToExceptions(cleanup, {
      dateSlashFormat: 'dd/mm/yyyy',
      numberLocale: 'de-DE',
    });
    expect(dialectFixed.verifiedRows).toHaveLength(6);
    expect(dialectFixed.verifiedRows[5].isoDate).toBe('2026-02-01');
    expect(dialectFixed.verifiedRows[5].amountCents).toBe(125000);
    expect(dialectFixed.controlTotal.adjustedAmountDifferenceCents).toBe(0);

    // Formula escaping check in CSV and XLSX while numeric Column J remains negative number
    expect(escapeSpreadsheetFormula('\tcmd')).toBe("'\tcmd");
    expect(escapeSpreadsheetFormula('\rcmd')).toBe("'\rcmd");
    const safeCsv = buildSafeCsvExport(dialectFixed.verifiedRows);
    expect(safeCsv).toContain("'=CMD");
    expect(safeCsv).toContain("'+SUM(1+1)");
    expect(safeCsv).toContain("'-evilformula");
    expect(safeCsv).toContain("'@badcell");

    const xlsxBlob = await exportCleanupWorkbookBlob(dialectFixed);
    const xlsxSheets = await blobToSheets(xlsxBlob);
    expect(xlsxSheets[0].data[3][4]).toBe('\'=CMD|" /C calc"!A0');
    expect(xlsxSheets[0].data[5][9]).toBe(-120.5); // Genuine negative number untouched!

    // Floating-point sum check (1000 * (0.10 + 0.20) must equal exact 30000 cents, zero float drift)
    expect(parseLocaleMoney('0,10 €').cents! + parseLocaleMoney('0,20 €').cents!).toBe(30);
    expect(parseLocaleDate('26.11.2026').isoDate).toBe('2026-11-26');
  });

  it('Articles 7 & 8 (Shopify Monthly Report & Orders/Returns): handles English Shopify Name (#1042), timezone Created at, Lineitem sku, paid/refunded/partially_refunded & German headers', async () => {
    const shopifyOrdersEn = [
      'Name,Email,Financial Status,Created at,Currency,Total,Billing Name,Billing City,Lineitem sku,Refunded Amount',
      '#1042,anna@kunde.de,paid,2026-11-03 14:22:10 +0100,EUR,120.00,Anna Becker,berlin,NL-104,0.00',
      '#1042,anna@kunde.de,paid,2026-11-03 14:22:10 +0100,EUR,80.00,Anna Becker,berlin,NL-209,0.00',
      '#1042,anna@kunde.de,paid,2026-11-03 14:22:10 +0100,EUR,120.00,Anna Becker,berlin,NL-104,0.00', // true duplicate
      '#1043,max@kunde.de,refunded,2026-11-10 09:05:00 +0100,EUR,50.00,Max Klein,hamburg,NL-104,50.00',
      '#1044,lisa@kunde.de,partially_refunded,2026-11-12 18:10:00 +0100,EUR,200.00,Lisa Grau,köln,NL-209,30.00',
    ].join('\n');

    const shopifyTxCsv = [
      'Order,Date,Kind,Currency,Amount',
      '#1045,2026-11-15 10:00:00 UTC,sale,EUR,90.00',
      '#1045-R,2026-11-16 11:00:00 UTC,refund,EUR,25.00',
    ].join('\n');

    const shopifyDeCsv = [
      'Bestellname;Erstellt am;Kunde;Ort der Bestellung;Artikel-SKU;Zahlungsstatus;Gesamt',
      '#DE-201;20.11.2026;Otto GmbH;münchen;NL-104;paid;150,00 €',
    ].join('\n');

    const parsedSheets = [
      parseCsvText(shopifyOrdersEn, 'shopify_orders_en.csv'),
      parseCsvText(shopifyTxCsv, 'shopify_transactions.csv'),
      parseCsvText(shopifyDeCsv, 'shopify_bestellungen_de.csv'),
    ];

    // Confirm Name -> orderId & Created at -> date & Lineitem sku -> sku
    const enMap = inferColumnMapping(parsedSheets[0].headers, parsedSheets[0].rows);
    expect(enMap.orderId).toBe(0);
    expect(enMap.customer).toBe(6);
    expect(enMap.city).toBe(7);
    expect(enMap.sku).toBe(8);
    expect(enMap.date).toBe(3);

    const skuReport = buildMonthlyReportWithArquero(parsedSheets, {
      ...DEFAULT_REPORT_RECIPE,
      groupByField: 'sku',
    });

    expect(skuReport.schemaIssues).toEqual([]);
    expect(skuReport.verifiedRows).toHaveLength(7); // 4 valid EN + 2 TX + 1 DE
    expect(skuReport.exceptionRows).toHaveLength(1); // 1 exact duplicate (#1042 + NL-104 + 120.00)
    // Gross = 120 + 80 + 200 + 90 + 150 = 640.00 EUR (64000); Refunds = 50 + 25 = 75.00 EUR (7500); Net = 565.00 EUR (56500)
    expect(skuReport.grossRevenueCents).toBe(64000);
    expect(skuReport.refundsCents).toBe(7500);
    expect(skuReport.netRevenueCents).toBe(56500);
    expect(skuReport.controlTotal.statusKey).toBe('reconciled_with_exceptions');
    expect(skuReport.controlTotal.amountReconciles).toBe(true);
    expect(skuReport.controlTotal.adjustedAmountDifferenceCents).toBe(0);

    // Group by month
    const monthReport = buildMonthlyReportWithArquero(parsedSheets, {
      ...DEFAULT_REPORT_RECIPE,
      groupByField: 'month',
    });
    expect(monthReport.groupSummaries).toHaveLength(1);
    expect(monthReport.groupSummaries[0].groupKey).toBe('2026-11');
    expect(monthReport.groupSummaries[0].netRevenueCents).toBe(56500);
  });

  it('Article 9 (Amazon Seller Export Merge): skips Amazon DE banner, handles Erstattung, UK dot decimals, FBA .txt TSV, multi-currency summaries & Tab 3 batch dialect fix', async () => {
    const amazonDeCsv = [
      '"Enthält Daten von 01.11.2026 bis 30.11.2026"',
      '"Alle Beträge in EUR"',
      'Datum/Uhrzeit;Bestellnummer;Typ;SKU;Produktverkäufe;Verkaufsgebühren;Gesamt',
      '03.11.2026 14:20:00 MEZ;302-1111111-1111111;Bestellung;AMZ-101;100,00 €;-15,00 €;85,00 €',
      '08.11.2026 09:15:00 CET;302-2222222-2222222;Erstattung;AMZ-101;-40,00 €;6,00 €;40,00 €',
      '01/02/2026;302-3333333-3333333;Bestellung;AMZ-102;60,00 €;-9,00 €;51,00 €',
    ].join('\n');

    const amazonUkCsv = [
      'Date/Time,Order ID,Type,SKU,Product Sales,Selling Fees,Total',
      '14 Nov 2026 12:00:00 GMT,204-1111111-1111111,Order,AMZ-101,£200.00,-£30.00,£170.00',
    ].join('\n');

    const amazonFbaTxt = [
      'purchase-date\tamazon-order-id\tsku\tcurrency\titem-price',
      '2026-11-18T10:00:00Z\t114-1111111-1111111\tAMZ-202\tUSD\t110.00',
    ].join('\n');

    const sheets = [
      parseCsvText(amazonDeCsv, 'amazon_de_nov.csv'),
      parseCsvText(amazonUkCsv, 'amazon_uk_nov.csv'),
      parseCsvText(amazonFbaTxt, 'amazon_fba_orders.txt'),
    ];

    expect(sheets[0].headers[0]).toBe('Datum/Uhrzeit');
    expect(sheets[2].delimiter).toBe('\t');

    const reportBeforeFix = buildMonthlyReportWithArquero(sheets);
    expect(reportBeforeFix.schemaIssues).toEqual([]);
    expect(reportBeforeFix.exceptionRows).toHaveLength(1); // 01/02/2026 ambiguous slash date
    expect(reportBeforeFix.verifiedRows.some((r) => r.amountCents === -4000)).toBe(true); // Erstattung inverted!
    expect(reportBeforeFix.hasMixedCurrencies).toBe(true);
    expect(Object.keys(reportBeforeFix.currencySummaries ?? {}).sort()).toEqual(['EUR', 'GBP', 'USD']);
    // Extra columns preserved
    expect(reportBeforeFix.verifiedRows[0].extraColumns?.['Produktverkäufe']).toBe('100,00 €');

    // Tab 3 batch dialect resolution clears ambiguous slash date & updates currency + control total
    const fixedReport = applyColumnDialectToReport(reportBeforeFix, { dateSlashFormat: 'dd/mm/yyyy' });
    expect(fixedReport.exceptionRows).toHaveLength(0);
    expect(fixedReport.verifiedRows).toHaveLength(5);
    expect(fixedReport.verifiedRows.find((r) => r.orderId === '302-3333333-3333333')?.isoDate).toBe('2026-02-01');
    expect(fixedReport.controlTotal.statusKey).toBe('reconciled_exact');

    const xlsxBlob = await exportMonthlyReportWorkbookBlob(fixedReport);
    const xlsxSheets = await blobToSheets(xlsxBlob);
    expect(xlsxSheets.map((s) => s.sheet)).toEqual(['KPI_Summary', 'Consolidated_Data', 'Exception_List']);
    expect(xlsxSheets[0].data.some((row) => row[0] === 'GBP')).toBe(true);
    expect(xlsxSheets[0].data.some((row) => row[0] === 'USD')).toBe(true);
  });

  it('Articles 10, 11 & 12 (eBay Sales Report & Multi-File Ecommerce Monthly Merge): preserves leading zero PLZ & 12-digit Item IDs as Text in XLSX, merges Shopify+Amazon+eBay+MultiSheet XLSX+broken schema CSV at 0 variance', async () => {
    const ebayDeCsv = [
      'Verkaufsprotokollnummer;Zahlungsdatum;Name des Käufers;Ort des Käufers;PLZ;Item ID;Bestandseinheit;Käufernotiz;Gesamtbetrag',
      'EB-5001;24.11.2026;Max Mustermann;münchen;01067;254012345678;EB-SKU-1;=CMD("test");79,90 €',
    ].join('\n');

    const ebayUkCsv = [
      'Transaction creation date,Order number,Buyer name,Ship to city,Custom label,Transaction currency,Net amount',
      '2026-11-25 16:40:00 UTC,EB-UK-901,Jane Doe,london,EB-SKU-2,GBP,45.50',
    ].join('\n');

    // Test Tab 1 eBay XLSX preservation of 01067 and 254012345678 as strings
    const ebaySheet = await parseSpreadsheetBuffer(encodeWin1252(ebayDeCsv), 'ebay-de.csv');
    const ebayCleanup = runSpreadsheetCleanup(ebaySheet);
    expect(ebayCleanup.verifiedRows).toHaveLength(1);
    expect(ebayCleanup.verifiedRows[0].city).toBe('München');
    expect(ebayCleanup.verifiedRows[0].extraColumns?.PLZ).toBe('01067');
    expect(ebayCleanup.verifiedRows[0].extraColumns?.['Item ID']).toBe('254012345678');

    const ebayBlob = await exportCleanupWorkbookBlob(ebayCleanup);
    const ebayXlsx = await blobToSheets(ebayBlob);
    const hdrs = ebayXlsx[0].data[0].map(String);
    const plzCol = hdrs.indexOf('PLZ');
    const itemCol = hdrs.indexOf('Item ID');
    const noteCol = hdrs.indexOf('Käufernotiz');
    expect(ebayXlsx[0].data[1][plzCol]).toBe('01067');
    expect(typeof ebayXlsx[0].data[1][plzCol]).toBe('string');
    expect(ebayXlsx[0].data[1][itemCol]).toBe('254012345678');
    expect(typeof ebayXlsx[0].data[1][itemCol]).toBe('string');
    expect(ebayXlsx[0].data[1][noteCol]).toBe('\'=CMD("test")');

    // Multi-sheet XLSX source (with cover sheet + shifted column order)
    const payPalXlsxBuf = await writeXlsxFileNode([
      { sheet: 'Hinweise', data: [[{ type: String, value: 'PayPal Monatsauszug' }]] },
      {
        sheet: 'Transaktionen',
        data: [
          [
            { type: String, value: 'Amount' },
            { type: String, value: 'SKU' },
            { type: String, value: 'Customer' },
            { type: String, value: 'Order ID' },
            { type: String, value: 'Date' },
          ],
          [
            { type: Number, value: -19.9 },
            { type: String, value: 'EB-SKU-1' },
            { type: String, value: 'Max Mustermann' },
            { type: String, value: 'PP-REF-1' },
            { type: Date, value: new Date(Date.UTC(2026, 10, 26)), format: 'yyyy-mm-dd' },
          ],
        ] satisfies SheetData,
      },
    ]).toBuffer();

    const brokenSchemaCsv = 'Datum;Notiz\n28.11.2026;Fehlende Betragsspalte';

    const consolidatedSources = [
      ebaySheet,
      parseCsvText(ebayUkCsv, 'ebay-uk.csv'),
      await parseSpreadsheetBuffer(new Uint8Array(payPalXlsxBuf).slice().buffer, 'paypal-refunds.xlsx'),
      parseCsvText(brokenSchemaCsv, 'broken-export.csv'),
    ];

    const recipe: ReportRecipe = {
      ...DEFAULT_REPORT_RECIPE,
      groupByField: 'sourceFile',
    };
    const merged = buildMonthlyReportWithArquero(consolidatedSources, recipe);

    expect(merged.schemaIssues).toHaveLength(1);
    expect(merged.schemaIssues[0].fileName).toBe('broken-export.csv');
    expect(merged.schemaIssues[0].missingFields).toEqual(expect.arrayContaining(['orderId', 'amount']));
    expect(merged.verifiedRows).toHaveLength(3); // ebay-de + ebay-uk + paypal-refunds
    expect(merged.exceptionRows).toHaveLength(1); // broken-export isolated cleanly
    expect(merged.groupSummaries.map((g) => g.groupKey).sort()).toEqual([
      'ebay-de.csv',
      'ebay-uk.csv',
      'paypal-refunds.xlsx',
    ]);
    expect(merged.controlTotal.statusKey).toBe('reconciled_with_exceptions');
    expect(merged.controlTotal.amountReconciles).toBe(true);
    expect(merged.controlTotal.adjustedAmountDifferenceCents).toBe(0);
  });
});
