import writeXlsxFile, { type SheetData } from 'write-excel-file/browser';
import { escapeSpreadsheetFormula, type CleanedDataRow, type CleanupResult } from './cleanupEngine';
import type { CurrencyCode } from './moneyAndDates';
import type { PdfTableExtractionResult } from './pdfTableEngine';
import type { MonthlyReportResult } from './reportEngine';

function buildHeaderRow(labels: string[]) {
  return labels.map((label) => ({
    value: label,
    fontWeight: 'bold' as const,
    backgroundColor: '#F1F5F9',
    borderBottomColor: '#CBD5E1',
    borderBottomStyle: 'thin' as const,
  }));
}

function collectExtraHeaders(rows: CleanedDataRow[], explicitHeaders?: string[]): string[] {
  const seen = new Set<string>(explicitHeaders ?? []);
  for (const r of rows) {
    if (r.extraColumns) {
      for (const k of Object.keys(r.extraColumns)) {
        if (k) seen.add(k);
      }
    }
  }
  return Array.from(seen);
}

function excelFormatForCurrency(currency?: CurrencyCode): string {
  if (currency === 'CHF') return '#,##0.00 "CHF"';
  if (currency === 'USD') return '$#,##0.00';
  if (currency === 'GBP') return '£#,##0.00';
  return '#,##0.00 €';
}

function buildCleanedDataRows(rows: CleanedDataRow[], explicitExtraHeaders?: string[]): SheetData {
  const extraHeaders = collectExtraHeaders(rows, explicitExtraHeaders);
  const header = buildHeaderRow([
    'Source Row',
    'Source File',
    'Date (ISO)',
    'Order ID',
    'Customer',
    'Email',
    'City',
    'SKU',
    'Category',
    'Amount (EUR)',
    'Status',
    'Flags',
    ...extraHeaders,
  ]);

  const body = rows.map((r) => [
    { type: Number, value: r.sourceRowNumber },
    { type: String, value: escapeSpreadsheetFormula(r.sourceFile) },
    { type: String, value: r.isoDate || r.rawDate },
    { type: String, value: escapeSpreadsheetFormula(r.orderId) },
    { type: String, value: escapeSpreadsheetFormula(r.customer) },
    { type: String, value: escapeSpreadsheetFormula(r.email) },
    { type: String, value: escapeSpreadsheetFormula(r.city) },
    { type: String, value: escapeSpreadsheetFormula(r.sku) },
    { type: String, value: escapeSpreadsheetFormula(r.category) },
    {
      type: Number,
      value: Number((r.amountCents / 100).toFixed(2)),
      format: excelFormatForCurrency(r.currency),
    },
    { type: String, value: r.status },
    { type: String, value: r.exceptionReasons.join(', ') },
    ...extraHeaders.map((hdr) => ({
      type: String,
      value: escapeSpreadsheetFormula(r.extraColumns?.[hdr] ?? ''),
    })),
  ]);

  return [header, ...body];
}

export async function exportCleanupWorkbookBlob(result: CleanupResult): Promise<Blob> {
  const allRows = [...result.verifiedRows, ...result.exceptionRows];
  const extraHeaders = collectExtraHeaders(allRows, result.extraHeaders);

  const cleanSheetData = buildCleanedDataRows(result.verifiedRows, extraHeaders);
  const exceptionSheetData = buildCleanedDataRows(result.exceptionRows, extraHeaders);

  const lastCleanRow = Math.max(2, result.verifiedRows.length + 1);
  const controlSheetData: SheetData = [
    buildHeaderRow(['Control Metric', 'Value', 'Notes']),
    [
      { type: String, value: 'Verified Output Total (Formula)' },
      result.verifiedRows.length > 0
        ? { type: 'Formula', value: `SUM(Clean_Data!J2:J${lastCleanRow})`, format: '#,##0.00 €' }
        : { type: Number, value: 0, format: '#,##0.00 €' },
      { type: String, value: 'Live Excel SUM of Clean_Data column J' },
    ],
    [
      { type: String, value: 'Verified Row Count' },
      { type: Number, value: result.verifiedRows.length },
      { type: String, value: 'Passed all format & duplicate checks' },
    ],
    [
      { type: String, value: 'Exception Row Count' },
      { type: Number, value: result.exceptionRows.length },
      { type: String, value: 'Isolated in Exceptions sheet' },
    ],
    [
      { type: String, value: 'Reconciliation Status' },
      { type: String, value: result.controlTotal.statusKey },
      { type: String, value: `Difference: ${(result.controlTotal.adjustedAmountDifferenceCents / 100).toFixed(2)} EUR` },
    ],
    [
      { type: String, value: 'Dates Normalised' },
      { type: Number, value: result.changeLog.datesNormalised },
      { type: String, value: 'Converted cleanly to ISO YYYY-MM-DD' },
    ],
    [
      { type: String, value: 'Amounts Normalised' },
      { type: Number, value: result.changeLog.amountsNormalised },
      { type: String, value: 'Parsed strictly without silent ambiguity guessing' },
    ],
  ];

  const currencyEntries = Object.entries(result.currencyBreakdown ?? {}) as Array<
    [CurrencyCode, { verifiedCents: number; exceptionCents: number; rowCount: number }]
  >;
  if (currencyEntries.length > 1 || (currencyEntries.length === 1 && currencyEntries[0][0] !== 'EUR')) {
    controlSheetData.push([], buildHeaderRow(['Currency', 'Verified Subtotal', 'Rows']));
    for (const [ccy, sub] of currencyEntries) {
      controlSheetData.push([
        { type: String, value: ccy },
        { type: Number, value: Number((sub.verifiedCents / 100).toFixed(2)), format: excelFormatForCurrency(ccy) },
        { type: Number, value: sub.rowCount },
      ]);
    }
  }

  return writeXlsxFile([
    { sheet: 'Clean_Data', data: cleanSheetData, stickyRowsCount: 1 },
    { sheet: 'Exceptions', data: exceptionSheetData, stickyRowsCount: 1 },
    { sheet: 'Control_Totals', data: controlSheetData, stickyRowsCount: 1 },
  ]).toBlob();
}

export async function exportPdfTableWorkbookBlob(result: PdfTableExtractionResult): Promise<Blob> {
  const header = buildHeaderRow(['Page', ...result.headers, 'Confirmation Flagged']);
  const body = result.rows.map((row) => [
    { type: Number, value: row.pageNumber },
    ...row.cells.map((cell) => {
      if (cell.type === 'number' && cell.cents !== null) {
        return {
          type: Number,
          value: Number((cell.cents / 100).toFixed(2)),
          format: excelFormatForCurrency(cell.currency),
        };
      }
      return { type: String, value: escapeSpreadsheetFormula(cell.normalised) };
    }),
    { type: String, value: row.hasFlaggedCell ? 'Needs confirmation' : 'Verified' },
  ]);

  const flaggedRows = result.rows.filter((r) => r.hasFlaggedCell);
  const flaggedBody = flaggedRows.map((row) => [
    { type: Number, value: row.pageNumber },
    ...row.cells.map((cell) => ({
      type: String,
      value: escapeSpreadsheetFormula(cell.needsConfirmation ? `${cell.raw} [CHECK]` : cell.normalised),
    })),
  ]);

  const summarySheet: SheetData = [
    buildHeaderRow(['Metric', 'Value']),
    [{ type: String, value: 'Total PDF Pages' }, { type: Number, value: result.totalPages }],
    [{ type: String, value: 'Extracted Rows' }, { type: Number, value: result.rows.length }],
    [{ type: String, value: 'Flagged Cells' }, { type: Number, value: result.flaggedCellCount }],
    [
      { type: String, value: 'Detected Amount Sum' },
      { type: Number, value: Number((result.detectedAmountSumCents / 100).toFixed(2)), format: '#,##0.00 €' },
    ],
  ];

  if (result.detectedFooterTotalCents !== undefined && result.detectedFooterTotalCents !== null) {
    summarySheet.push([
      { type: String, value: 'Document Footer Subtotal' },
      { type: Number, value: Number((result.detectedFooterTotalCents / 100).toFixed(2)), format: '#,##0.00 €' },
    ]);
  }

  return writeXlsxFile([
    { sheet: 'Extracted_Table', data: [header, ...body], stickyRowsCount: 1 },
    { sheet: 'Flagged_Values', data: [buildHeaderRow(['Page', ...result.headers]), ...flaggedBody], stickyRowsCount: 1 },
    { sheet: 'Summary', data: summarySheet, stickyRowsCount: 1 },
  ]).toBlob();
}

export async function exportMonthlyReportWorkbookBlob(report: MonthlyReportResult): Promise<Blob> {
  const verifiedLastRow = Math.max(2, report.verifiedRows.length + 1);
  const allRows = [...report.verifiedRows, ...report.exceptionRows];
  const extraHeaders = collectExtraHeaders(allRows);
  const kpiFmt = excelFormatForCurrency(report.dominantCurrency);

  const kpiSheetData: SheetData = [
    buildHeaderRow(['KPI', 'Value', 'Formula / Source']),
    [
      { type: String, value: 'Gross Revenue' },
      { type: Number, value: Number((report.grossRevenueCents / 100).toFixed(2)), format: kpiFmt },
      { type: String, value: 'Positive verified transactions' },
    ],
    [
      { type: String, value: 'Refunds' },
      { type: Number, value: Number((report.refundsCents / 100).toFixed(2)), format: kpiFmt },
      { type: String, value: 'Negative refund entries' },
    ],
    [
      { type: String, value: 'Net Revenue (Live Formula)' },
      report.verifiedRows.length > 0
        ? { type: 'Formula', value: `SUM(Consolidated_Data!J2:J${verifiedLastRow})`, format: kpiFmt }
        : { type: Number, value: 0, format: kpiFmt },
      { type: String, value: 'Live Excel SUM of Consolidated_Data!J' },
    ],
    [
      { type: String, value: 'Verified Orders' },
      { type: Number, value: report.ordersCount },
      { type: String, value: 'Count of positive transactions' },
    ],
    [
      { type: String, value: 'Exception Rows' },
      { type: Number, value: report.exceptionRows.length },
      { type: String, value: 'Isolated in Exception_List tab' },
    ],
    [
      { type: String, value: 'Control Reconciliation Status' },
      { type: String, value: report.controlTotal.statusKey },
      { type: String, value: report.recipe.recipeName },
    ],
    [],
    buildHeaderRow(['Group / SKU', 'Gross Revenue', 'Refunds', 'Net Revenue', 'Rows']),
    ...report.groupSummaries.map((g) => [
      { type: String, value: escapeSpreadsheetFormula(g.groupKey) },
      { type: Number, value: Number((g.grossRevenueCents / 100).toFixed(2)), format: kpiFmt },
      { type: Number, value: Number((g.refundsCents / 100).toFixed(2)), format: kpiFmt },
      { type: Number, value: Number((g.netRevenueCents / 100).toFixed(2)), format: kpiFmt },
      { type: Number, value: g.rowCount },
    ]),
  ];

  const ccyEntries = Object.entries(report.currencySummaries ?? {}) as Array<
    [CurrencyCode, { grossRevenueCents: number; refundsCents: number; netRevenueCents: number; ordersCount: number; refundCount: number }]
  >;
  if (ccyEntries.length > 1 || (ccyEntries.length === 1 && ccyEntries[0][0] !== 'EUR')) {
    kpiSheetData.push([], buildHeaderRow(['Currency', 'Gross Revenue', 'Refunds', 'Net Revenue', 'Orders']));
    for (const [ccy, sub] of ccyEntries) {
      const fmt = excelFormatForCurrency(ccy);
      kpiSheetData.push([
        { type: String, value: ccy },
        { type: Number, value: Number((sub.grossRevenueCents / 100).toFixed(2)), format: fmt },
        { type: Number, value: Number((sub.refundsCents / 100).toFixed(2)), format: fmt },
        { type: Number, value: Number((sub.netRevenueCents / 100).toFixed(2)), format: fmt },
        { type: Number, value: sub.ordersCount },
      ]);
    }
  }

  return writeXlsxFile([
    { sheet: 'KPI_Summary', data: kpiSheetData, stickyRowsCount: 1 },
    { sheet: 'Consolidated_Data', data: buildCleanedDataRows(report.verifiedRows, extraHeaders), stickyRowsCount: 1 },
    { sheet: 'Exception_List', data: buildCleanedDataRows(report.exceptionRows, extraHeaders), stickyRowsCount: 1 },
  ]).toBlob();
}

export function buildSafeCsvExport(rows: CleanedDataRow[], delimiter = ';'): string {
  const extraHeaders = collectExtraHeaders(rows);
  const headers = [
    'SourceRow',
    'SourceFile',
    'IsoDate',
    'OrderId',
    'Customer',
    'Email',
    'City',
    'Sku',
    'Category',
    'AmountEur',
    'Status',
    'Flags',
    ...extraHeaders,
  ];

  const csvCell = (val: string) => {
    const safe = escapeSpreadsheetFormula(val);
    if (safe.includes(delimiter) || safe.includes('"') || safe.includes('\n')) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  };

  const lines = [
    headers.join(delimiter),
    ...rows.map((r) =>
      [
        String(r.sourceRowNumber),
        csvCell(r.sourceFile),
        csvCell(r.isoDate || r.rawDate),
        csvCell(r.orderId),
        csvCell(r.customer),
        csvCell(r.email),
        csvCell(r.city),
        csvCell(r.sku),
        csvCell(r.category),
        (r.amountCents / 100).toFixed(2),
        csvCell(r.status),
        csvCell(r.exceptionReasons.join('|')),
        ...extraHeaders.map((hdr) => csvCell(r.extraColumns?.[hdr] ?? '')),
      ].join(delimiter)
    ),
  ];

  return `\uFEFF${lines.join('\n')}`;
}
