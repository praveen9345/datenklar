import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';
import readXlsxFileNode from 'read-excel-file/node';
import {
  applyColumnDialectToExceptions,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import { exportCleanupWorkbookBlob, buildSafeCsvExport } from '../../src/domain/exportWorkbook';
import {
  extractTableFromPositionedItems,
  type PdfTableExtractionResult,
  type PdfTableUserOverride,
} from '../../src/domain/pdfTableEngine';
import { buildMonthlyReportWithArquero, type ReportRecipe } from '../../src/domain/reportEngine';
import { estimateSkewAngleDeg } from '../../src/utils/ocrPreprocessor';
import { extractCanonicalPageData } from '../../src/utils/pdfGeometry';

const BENCHMARK_DIR = path.resolve(process.cwd(), 'test-fixtures/benchmark-worst-case');

async function extractBenchmarkPdf(
  fileName: string,
  override?: PdfTableUserOverride
): Promise<PdfTableExtractionResult> {
  const bytes = await fs.readFile(path.join(BENCHMARK_DIR, fileName));
  const loadingTask = getDocument({ data: new Uint8Array(bytes), verbosity: 0 });
  try {
    const doc = await loadingTask.promise;
    const allItems = [];
    const allLines = [];
    for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
      const page = await doc.getPage(pageNum);
      const canon = await extractCanonicalPageData(page, pageNum);
      allItems.push(...canon.items);
      allLines.push(...canon.vectorLines);
    }
    return extractTableFromPositionedItems(allItems, {
      totalPages: doc.numPages,
      vectorLines: allLines,
      userOverride: override,
    });
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

function encodeUtf16LeNoBom(str: string): ArrayBuffer {
  const buf = new Uint8Array(str.length * 2);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    buf[i * 2] = code & 0xff;
    buf[i * 2 + 1] = code >> 8;
  }
  return buf.buffer;
}

function buildSyntheticSkewedGray(width: number, height: number, tiltDeg: number): Uint8Array {
  const gray = new Uint8Array(width * height).fill(255);
  const rad = (tiltDeg * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const lineYs = [80, 120, 160, 200, 240, 280, 320];

  for (const baseLineY of lineYs) {
    for (let lx = 60; lx < width - 60; lx += 1) {
      // Simulate character strokes (clusters of 5px ink + 2px gap)
      if (lx % 11 === 0 || lx % 11 === 1) continue;
      for (let dy = -2; dy <= 2; dy += 1) {
        const dx = lx - cx;
        const y0 = baseLineY + dy - cy;
        const rx = Math.round(dx * Math.cos(rad) - y0 * Math.sin(rad) + cx);
        const ry = Math.round(dx * Math.sin(rad) + y0 * Math.cos(rad) + cy);
        if (rx >= 0 && rx < width && ry >= 0 && ry < height) {
          gray[ry * width + rx] = 20;
        }
      }
    }
  }
  return gray;
}

describe('Worst-Case Internet PDF Benchmarks & German SME Torture Suite', () => {
  it('extracts all 10 real public worst-case benchmark PDFs cleanly (Lattice + Stream + Rotated + Colspan + Book-Gutter + Multi-Table)', async () => {
    // 1. camelot-background.pdf (shaded cells + vector rules)
    const bg = await extractBenchmarkPdf('camelot-background.pdf');
    expect(bg.extractionMode).toBe('lattice');
    expect(bg.headers).toHaveLength(8);
    expect(bg.rows.length).toBeGreaterThanOrEqual(5);
    expect(bg.rows.some((r) => r.cells.some((c) => c.raw.includes('Delhi')))).toBe(true);

    // 2. camelot-colspan.pdf (colspan super-headers must NOT merge underlying numeric columns!)
    const colspan = await extractBenchmarkPdf('camelot-colspan.pdf');
    expect(colspan.headers).toHaveLength(8);
    expect(colspan.rows).toHaveLength(48);
    expect(colspan.rows[1].cells.map((c) => c.raw)).toEqual([
      '1.',
      '1967',
      '4999',
      '126762',
      '25.4',
      '38829',
      '7.8',
      '2.2',
    ]);

    // 3. camelot-foo.pdf (multi-table page selecting main ruled metrics table automatically)
    const foo = await extractBenchmarkPdf('camelot-foo.pdf');
    expect(foo.extractionMode).toBe('lattice');
    expect(foo.headers).toHaveLength(7);
    expect(foo.rows.some((r) => r.cells[0]?.raw === '2012_2')).toBe(true);

    // 4. camelot-rotated.pdf (90° rotated PDF page + 90° rotated vector rectangles)
    const camRot = await extractBenchmarkPdf('camelot-rotated.pdf');
    expect(camRot.extractionMode).toBe('lattice');
    expect(camRot.headers.length).toBeGreaterThanOrEqual(10);
    expect(camRot.rows.length).toBeGreaterThanOrEqual(10);
    expect(camRot.rows.some((r) => r.cells[0]?.raw.includes('Alcona'))).toBe(true);

    // 5. camelot-rowspan.pdf (4-col lattice table with vertical rowspan)
    const rowspan = await extractBenchmarkPdf('camelot-rowspan.pdf');
    expect(rowspan.extractionMode).toBe('lattice');
    expect(rowspan.headers).toEqual(['Plan Type', 'County', 'Plan Name', 'Totals']);
    expect(rowspan.rows).toHaveLength(10);
    expect(rowspan.rows[0].cells[1].raw).toBe('San Diego');

    // 6. camelot-twotables.pdf (double-border rounded cells -> sliver cols pruned + multi-table switchable)
    const two = await extractBenchmarkPdf('camelot-twotables.pdf');
    expect(two.extractionMode).toBe('lattice');
    expect(two.headers).toHaveLength(10);
    expect((two.segments?.length ?? 0) >= 2).toBe(true);

    // User Visual Grid Override switching to another segment + custom dividers
    const firstSegIdx = 0;
    const customTwo = await extractBenchmarkPdf('camelot-twotables.pdf', {
      activeTableIndex: firstSegIdx,
      columnSplitsX: [180, 320, 460],
    });
    expect(customTwo.extractionMode).toBe('user_grid');
    expect(customTwo.activeTableIndex).toBe(firstSegIdx);
    expect(customTwo.headers).toHaveLength(4);

    // 7. icdar-eu-002.pdf (headless numeric-first-row table — must preserve row 0 instead of eating it as header!)
    const eu002 = await extractBenchmarkPdf('icdar-eu-002.pdf');
    expect(eu002.extractionMode).toBe('lattice');
    expect(eu002.rows.some((r) => r.cells[0]?.raw.includes('New EU-27'))).toBe(true);

    // 8. icdar-us-020.pdf (6-page PDF with 2-col prose, Table A-1 7 cols, Table A-2 8 cols + 18pt recto/verso gutter shift)
    const us020 = await extractBenchmarkPdf('icdar-us-020.pdf');
    expect(us020.headers).toHaveLength(8);
    expect(us020.rows[0].cells.map((c) => c.raw)).toEqual([
      'Australia',
      '290',
      '284',
      '275',
      '5',
      '280',
      '6,709',
      '6,126',
    ]);
    // Verify Segment 2 (Table A-1) also split cleanly into 7 columns!
    const segA1 = us020.segments?.find((s) => s.pageNumber === 2 && s.headers.length === 7);
    expect(segA1).toBeDefined();
    expect(segA1?.rows.some((r) => r.cells[0]?.raw === 'Australia' && r.cells[1]?.raw === '100')).toBe(true);

    // 9. tabula-frx.pdf (44 rows real payment disclosures with $USD totals)
    const frx = await extractBenchmarkPdf('tabula-frx.pdf');
    expect(frx.extractionMode).toBe('lattice');
    expect(frx.headers).toHaveLength(5);
    expect(frx.rows).toHaveLength(44);
    expect(frx.detectedAmountSumCents).toBe(1053262);
    expect(frx.rows[0].cells[4].currency).toBe('USD');

    // 10. tabula-rotated.pdf (wide 16-column rotated financial budget table)
    const tabRot = await extractBenchmarkPdf('tabula-rotated.pdf');
    expect(tabRot.headers.length).toBeGreaterThanOrEqual(15);
    expect(tabRot.rows).toHaveLength(26);
    expect(tabRot.rows[0].cells[0].raw).toContain('Defense');
    expect(tabRot.rows[0].cells[1].raw).toBe('699');
    // 10 real PDFs via pdf.js: exceeds the 5s default under parallel suite load
  }, 60000);

  it('estimates OCR document skew angle within ±0.75° on synthetic skewed grayscale scans', () => {
    const posSkew = buildSyntheticSkewedGray(600, 420, 4.5);
    const estPos = estimateSkewAngleDeg(posSkew, 600, 420);
    expect(Math.abs(estPos - 4.5)).toBeLessThanOrEqual(0.75);

    const negSkew = buildSyntheticSkewedGray(600, 420, -6.25);
    const estNeg = estimateSkewAngleDeg(negSkew, 600, 420);
    expect(Math.abs(estNeg - -6.25)).toBeLessThanOrEqual(0.75);

    const flat = buildSyntheticSkewedGray(600, 420, 0);
    expect(Math.abs(estimateSkewAngleDeg(flat, 600, 420))).toBeLessThanOrEqual(0.5);
  });

  it('cleans worst-case German SME exports (DATEV EXTF, BOM-less UTF-16LE SAP TSV, multi-sheet XLSX, timestamps/months/serials, Unicode minus, CHF, multi-SKU, batch dialect resolution, extra col M+ export)', async () => {
    // A. DATEV EXTF 700 preamble + dot headers (Bestell-Nr., Art.-Nr.) + Unicode/trailing minus + German timestamp/month
    const datevCsv = [
      '"EXTF";700;21;"Buchungsstapel";13;20261126091500;;"RE";"Nordlicht";"";"1000";;;20261101;20261130;"EUR"',
      'Bestell-Nr.;Belegdatum;Kunde;E-Mail;Stadt;Art.-Nr.;Kategorie;Bruttobetrag;Retoure;Soll/Haben;Kostenstelle',
      'ORD-10;26.11.2026 14:32:00;Bäckerei Groß;info@gross.de;münchen;SKU-1;Backwaren;1.250,50 €;;S;KST-100',
      'ORD-11;26. März 2026;Alpen AG;finance@alpen.ch;zürich;SKU-2;Hardware;CHF 1\'250.50;;S;KST-200',
      'ORD-12;46352;Gutschrift GmbH;buchhaltung@gut.de;köln;SKU-3;Retoure;;−150,00 €;H;KST-100',
      // Multi-SKU same Order ID & same amount — must NOT falsely flag as duplicate!
      'ORD-13;27.11.2026;Studio Nord;nord@studio.de;hamburg;SKU-A;Zubehör;50,00 €;;S;KST-300',
      'ORD-13;27.11.2026;Studio Nord;nord@studio.de;hamburg;SKU-B;Zubehör;50,00 €;;S;KST-300',
      // Ambiguous slash dates & 3-digit dot separator -> triggers ColumnDialectProfile & 1-click batch resolution!
      'ORD-14;01/02/2026;Test UK Ltd;uk@test.co.uk;london;SKU-9;Hardware;1.250;;S;KST-400',
      'ORD-15;03/04/2026;Test UK Ltd;uk@test.co.uk;london;SKU-9;Hardware;2.500;;S;KST-400',
    ].join('\n');

    const datevSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(datevCsv).buffer,
      'datev-extf.csv'
    );
    expect(datevSheet.datevDetected).toBe(true);
    expect(datevSheet.headers[0]).toBe('Bestell-Nr.');

    const res = runSpreadsheetCleanup(datevSheet);
    // ORD-10, ORD-11, ORD-12, ORD-13(SKU-A), ORD-13(SKU-B) = 5 verified!
    expect(res.verifiedRows).toHaveLength(5);
    expect(res.exceptionRows).toHaveLength(2);
    expect(res.verifiedRows[0].isoDate).toBe('2026-11-26');
    expect(res.verifiedRows[0].extraColumns?.['Kostenstelle']).toBe('KST-100');
    expect(res.verifiedRows[1].isoDate).toBe('2026-03-26');
    expect(res.verifiedRows[1].currency).toBe('CHF');
    expect(res.verifiedRows[1].amountCents).toBe(125050);
    expect(res.verifiedRows[2].amountCents).toBe(-15000); // Retoure negated cleanly
    expect(Object.keys(res.currencyBreakdown ?? {}).length).toBeGreaterThan(1);
    expect(res.currencyBreakdown?.CHF?.rowCount).toBe(1);

    // 1-click Batch Dialect Resolution resolves both ORD-14 and ORD-15 together
    const batchResolved = applyColumnDialectToExceptions(res, {
      dateSlashFormat: 'dd/mm/yyyy',
      numberLocale: 'de-DE',
    });
    expect(batchResolved.verifiedRows).toHaveLength(7);
    expect(batchResolved.exceptionRows).toHaveLength(0);
    expect(batchResolved.verifiedRows.find((r) => r.orderId === 'ORD-14')?.isoDate).toBe('2026-02-01');
    expect(batchResolved.verifiedRows.find((r) => r.orderId === 'ORD-14')?.amountCents).toBe(125000);

    // Round-trip XLSX & CSV export preserving Column M+ Kostenstelle
    const safeCsv = buildSafeCsvExport(batchResolved.verifiedRows);
    expect(safeCsv).toContain('Kostenstelle');
    expect(safeCsv).toContain('KST-400');

    const blob = await exportCleanupWorkbookBlob(batchResolved);
    const exportedSheets = await readXlsxFileNode(Buffer.from(await blob.arrayBuffer()));
    const cleanRows = exportedSheets[0].data;
    expect(cleanRows[0][9]).toBe('Amount (EUR)');
    expect(cleanRows[0][12]).toBe('Kostenstelle');
    expect(cleanRows[1][12]).toBe('KST-100');

    // B. BOM-less UTF-16LE SAP TSV
    const sapTsv = 'Order\tDatum\tCustomer\tSKU\tBetrag\nSAP-1\t26.11.2026\tWerk Süd GmbH\tMAT-9\t990,00- €\n';
    const sapSheet = await parseSpreadsheetBuffer(encodeUtf16LeNoBom(sapTsv), 'sap-export.tsv');
    expect(sapSheet.delimiter).toBe('\t');
    const sapClean = runSpreadsheetCleanup(sapSheet);
    expect(sapClean.verifiedRows).toHaveLength(1);
    expect(sapClean.verifiedRows[0].amountCents).toBe(-99000);

    // C. Multi-sheet XLSX auto-scoring + explicit sheet switching
    const coverData: SheetData = [
      [{ type: String, value: 'Monatsabschluss Deckblatt' }],
      [{ type: String, value: 'Erstellt am: 26.11.2026' }],
    ];
    const ordersData: SheetData = [
      [
        { type: String, value: 'Date' },
        { type: String, value: 'Order ID' },
        { type: String, value: 'Customer' },
        { type: String, value: 'SKU' },
        { type: String, value: 'Amount' },
      ],
      [
        { type: String, value: '2026-11-26' },
        { type: String, value: 'MS-1' },
        { type: String, value: 'Nord GmbH' },
        { type: String, value: 'S-1' },
        { type: Number, value: 250.5 },
      ],
    ];
    const multiBuf = await writeXlsxFileNode([
      { sheet: 'Deckblatt', data: coverData },
      { sheet: 'Bestellungen', data: ordersData },
    ]).toBuffer();
    const multiArrayBuf = new Uint8Array(multiBuf).slice().buffer;
    const autoPicked = await parseSpreadsheetBuffer(multiArrayBuf, 'multi.xlsx');
    expect(autoPicked.sheetName).toBe('Bestellungen');
    expect(autoPicked.availableSheets).toEqual(['Deckblatt', 'Bestellungen']);

    const manualCover = await parseSpreadsheetBuffer(multiArrayBuf, 'multi.xlsx', {
      sheetName: 'Deckblatt',
    });
    expect(manualCover.sheetName).toBe('Deckblatt');

    // D. Mixed-currency report check with custom file mapping
    const usdSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode('Datum;Bestellung;Artikel;Betrag\n2026-11-26;US-1;US-SKU-1;$100.00\n').buffer,
      'us-sales.csv'
    );
    const recipe: ReportRecipe = {
      recipeVersion: 1,
      recipeName: 'Multi-Currency Nov',
      requiredLogicalFields: ['date', 'orderId', 'amount'],
      groupByField: 'sourceFile',
      dedupeKey: 'order_date_amount',
      toleranceCents: 0,
      fileMappings: {
        'us-sales.csv': { date: 0, orderId: 1, sku: 2, amount: 3 },
      },
    };
    const report = buildMonthlyReportWithArquero([sapSheet, usdSheet], recipe);
    expect(report.hasMixedCurrencies).toBe(true);
    expect(report.currencySummaries?.USD?.grossRevenueCents).toBe(10000);
    expect(report.currencySummaries?.EUR?.refundsCents).toBe(99000);

    // E. German GovData/Destatis multi-banner statistical CSV: prose label "Haushaltsbruttoeinkommen"
    // must NOT falsely match amount and EUR data row must NOT be chosen as header row.
    const destatisCsv = [
      'Tabelle: 63221-501i;;;;;',
      'Einkommen/Einnahmen und Ausgaben privater Haushalte;;;;;',
      'Nordrhein-Westfalen;;;;;',
      ';;;Jahr;Jahr;Jahr',
      ';;;2023;2022;2021',
      'Einnahmen/Ausgaben (je Haushalt in EUR);Haushaltsbruttoeinkommen;EUR;5562;-;-',
      'Einnahmen/Ausgaben (je Haushalt in EUR);  Bruttoeinkommen aus nichtselbststaendiger Arbeit;EUR;3263;-;-',
      'Einnahmen/Ausgaben (je Haushalt in EUR);  Einnahmen aus Vermoegen;EUR;480;-;-',
    ].join('\n');
    const destatisSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(destatisCsv).buffer,
      'destatis_haushalt.csv'
    );
    const destatisClean = runSpreadsheetCleanup(destatisSheet);
    expect(destatisClean.mapping.amount).toBeUndefined();
    expect(destatisClean.exceptionRows).toHaveLength(0);

    // E2. Generic non-financial table (UCI bank-additional shape): statistical
    // headers "cons.price.idx" / "emp.var.rate" must not be guessed as amount,
    // otherwise 3-decimal index values flag nearly every row ambiguous_amount.
    const genericCsv = [
      'age;job;month;emp.var.rate;cons.price.idx;cons.conf.idx;euribor3m;y',
      ...Array.from({ length: 20 }, (_, i) => `${30 + i};admin.;may;1.1;93.994;-36.4;4.857;no`),
    ].join('\n');
    const genericSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(genericCsv).buffer,
      'bank-additional-like.csv'
    );
    const genericClean = runSpreadsheetCleanup(genericSheet);
    expect(genericClean.mapping.amount).toBeUndefined();
    expect(genericClean.verifiedRows).toHaveLength(20);
    expect(genericClean.exceptionRows).toHaveLength(0);

    // E3. Lone partial amount guess with mostly ambiguous values is demoted
    // (generic pass-through), but the same partial header in a financial file
    // with date/order columns keeps its mapping and per-row exceptions.
    const lonePartialCsv = [
      'label;gesamt wert',
      ...Array.from({ length: 10 }, (_, i) => `row${i};93.99${i}`),
    ].join('\n');
    const loneSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(lonePartialCsv).buffer,
      'lone-partial.csv'
    );
    const loneClean = runSpreadsheetCleanup(loneSheet);
    expect(loneClean.exceptionRows).toHaveLength(0);

    const financialCsv = [
      'Datum;Bestellnummer;Total Price',
      ...Array.from({ length: 10 }, (_, i) => `01.11.2026;ORD-${i};93.99${i}`),
    ].join('\n');
    const financialSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(financialCsv).buffer,
      'financial-partial.csv'
    );
    const financialClean = runSpreadsheetCleanup(financialSheet);
    expect(financialClean.mapping.amount).toBe(2);
    expect(financialClean.exceptionRows.length).toBeGreaterThan(0);

    // F. Swiss OpenData underscored currency header ("betrag_chf") propagates CHF currency cleanly
    const swissCsv = [
      'jahr,quelle,ziel,betrag_chf',
      '2022,Juristische Personen,Steuerverwaltung,2019000',
      '2022,Natuerliche Personen,Steuerverwaltung,1100500',
    ].join('\n');
    const swissSheet = await parseSpreadsheetBuffer(
      new TextEncoder().encode(swissCsv).buffer,
      'zug_steuerfluss.csv'
    );
    const swissClean = runSpreadsheetCleanup(swissSheet);
    expect(swissClean.columnDialects?.dominantCurrency).toBe('CHF');
    expect(swissClean.verifiedRows.every((r) => r.currency === 'CHF')).toBe(true);

    // G. PDF intra-word kerning items ("Basisbetr" + "ag" at gap 0.5pt) must merge without space,
    // while real spaced words ("Netto" + "Betrag" at gap 3.2pt) retain a single space.
    const kerningPdf = extractTableFromPositionedItems(
      [
        { text: 'Position', x: 40, y: 700, width: 38, height: 10, pageNumber: 1 },
        { text: 'Netto', x: 200, y: 700, width: 24, height: 10, pageNumber: 1 },
        { text: 'Betr', x: 227.2, y: 700, width: 18, height: 10, pageNumber: 1 },
        { text: 'ag', x: 245.6, y: 700, width: 10, height: 10, pageNumber: 1 },
        { text: '1', x: 40, y: 680, width: 6, height: 10, pageNumber: 1 },
        { text: '160,00', x: 215, y: 680, width: 32, height: 10, pageNumber: 1 },
        { text: '2', x: 40, y: 660, width: 6, height: 10, pageNumber: 1 },
        { text: '240,00', x: 215, y: 660, width: 32, height: 10, pageNumber: 1 },
      ],
      { totalPages: 1 }
    );
    expect(kerningPdf.headers).toEqual(['Position', 'Netto Betrag']);
    expect(kerningPdf.rows).toHaveLength(2);
  });
});
