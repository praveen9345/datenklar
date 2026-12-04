import * as aq from 'arquero';
import {
  inferColumnMapping,
  runSpreadsheetCleanup,
  type CleanedDataRow,
  type ColumnMapping,
  type ParsedTabularSheet,
} from './cleanupEngine';
import { reconcileControlTotal, type ControlTotalReconciliation } from './controlTotal';
import type { CurrencyCode } from './moneyAndDates';

export interface ReportRecipe {
  recipeVersion: 1;
  recipeName: string;
  requiredLogicalFields: Array<'date' | 'orderId' | 'amount'>;
  groupByField: 'category' | 'sku' | 'sourceFile' | 'month';
  dedupeKey: 'order_date_amount' | 'order_id_only';
  toleranceCents: number;
  fileMappings?: Record<string, ColumnMapping>;
  sheetSelections?: Record<string, string>;
}

export const DEFAULT_REPORT_RECIPE: ReportRecipe = {
  recipeVersion: 1,
  recipeName: 'Monthly Sales & Exception Consolidation',
  requiredLogicalFields: ['date', 'orderId', 'amount'],
  groupByField: 'sku',
  dedupeKey: 'order_date_amount',
  toleranceCents: 0,
};

export interface SchemaValidationIssue {
  fileName: string;
  missingFields: string[];
}

export interface MonthlyGroupSummary {
  groupKey: string;
  grossRevenueCents: number;
  refundsCents: number;
  netRevenueCents: number;
  rowCount: number;
}

export interface CurrencyReportSummary {
  grossRevenueCents: number;
  refundsCents: number;
  netRevenueCents: number;
  ordersCount: number;
  refundCount: number;
}

export interface MonthlyReportResult {
  recipe: ReportRecipe;
  schemaIssues: SchemaValidationIssue[];
  totalSourceRows: number;
  verifiedRows: CleanedDataRow[];
  exceptionRows: CleanedDataRow[];
  grossRevenueCents: number;
  refundsCents: number;
  netRevenueCents: number;
  ordersCount: number;
  refundCount: number;
  groupSummaries: MonthlyGroupSummary[];
  currencySummaries?: Partial<Record<CurrencyCode, CurrencyReportSummary>>;
  dominantCurrency?: CurrencyCode;
  hasMixedCurrencies?: boolean;
  controlTotal: ControlTotalReconciliation;
  sourceAmountCents: number;
  outputAmountCents: number;
  excludedAmountCents: number;
}

/**
 * Consolidates 1..N monthly CSV/XLSX sources using a declarative ReportRecipe,
 * Arquero columnar rollups, strict integer-cent accounting, and control-total reconciliation.
 */
export function buildMonthlyReportWithArquero(
  sheets: ParsedTabularSheet[],
  recipe: ReportRecipe = DEFAULT_REPORT_RECIPE,
  customMappings?: Record<string, ColumnMapping>
): MonthlyReportResult {
  const schemaIssues: SchemaValidationIssue[] = [];
  const allVerified: CleanedDataRow[] = [];
  const allExceptions: CleanedDataRow[] = [];

  let totalSourceRows = 0;
  let sourceAmountCents = 0;
  let outputAmountCents = 0;
  let excludedAmountCents = 0;

  sheets.forEach((sheet, idx) => {
    const mapping =
      customMappings?.[sheet.fileName] ??
      recipe.fileMappings?.[sheet.fileName] ??
      inferColumnMapping(sheet.headers, sheet.rows);

    const missingFields = recipe.requiredLogicalFields.filter((f) => mapping[f] === undefined);
    if (missingFields.length > 0) {
      schemaIssues.push({
        fileName: sheet.fileName,
        missingFields,
      });
    }

    const cleaned = runSpreadsheetCleanup(sheet, mapping, {
      dedupeKey: recipe.dedupeKey,
      toleranceCents: recipe.toleranceCents,
      sourceFileName: sheet.fileName,
    });

    totalSourceRows += cleaned.changeLog.totalSourceRows;
    sourceAmountCents += cleaned.sourceAmountCents;

    if (missingFields.length > 0) {
      const schemaReasons = [
        ...(missingFields.includes('orderId') ? (['missing_order_id'] as const) : []),
        ...(missingFields.includes('date') ? (['ambiguous_date'] as const) : []),
        ...(missingFields.includes('amount') ? (['ambiguous_amount'] as const) : []),
      ];
      excludedAmountCents += cleaned.excludedAmountCents + cleaned.outputAmountCents;
      for (const row of [...cleaned.verifiedRows, ...cleaned.exceptionRows]) {
        const mergedReasons = Array.from(new Set([...row.exceptionReasons, ...schemaReasons]));
        allExceptions.push({
          ...row,
          rowId: `f${idx}-${row.rowId}`,
          status: 'exception',
          exceptionReasons: mergedReasons,
        });
      }
      return;
    }

    outputAmountCents += cleaned.outputAmountCents;
    excludedAmountCents += cleaned.excludedAmountCents;

    for (const row of cleaned.verifiedRows) {
      allVerified.push({
        ...row,
        rowId: `f${idx}-${row.rowId}`,
      });
    }
    for (const row of cleaned.exceptionRows) {
      allExceptions.push({
        ...row,
        rowId: `f${idx}-${row.rowId}`,
      });
    }
  });

  // Cross-file deduplication for verified rows on composite key across merged files
  const crossSeen = new Set<string>();
  const finalVerified: CleanedDataRow[] = [];
  let adjustedOutputAmountCents = 0;

  for (const row of allVerified) {
    const normOrderId = row.orderId.toUpperCase();
    const key =
      recipe.dedupeKey === 'order_id_only'
        ? normOrderId
        : `${normOrderId}|${row.isoDate}|${row.sku}|${row.amountCents}`;
    if (normOrderId && crossSeen.has(key)) {
      allExceptions.push({
        ...row,
        status: 'exception',
        exceptionReasons: ['duplicate_row'],
      });
      excludedAmountCents += row.amountCents;
    } else {
      if (row.orderId) crossSeen.add(key);
      finalVerified.push(row);
      adjustedOutputAmountCents += row.amountCents;
    }
  }

  outputAmountCents = adjustedOutputAmountCents;

  // Use Arquero columnar dataframe for deterministic grouping & rollup
  let groupSummaries: MonthlyGroupSummary[] = [];
  if (finalVerified.length > 0) {
    const tableRows = finalVerified.map((r) => ({
      groupKey:
        recipe.groupByField === 'month'
          ? r.isoDate
            ? r.isoDate.slice(0, 7)
            : 'Unknown'
          : recipe.groupByField === 'sourceFile'
            ? r.sourceFile
            : recipe.groupByField === 'category'
              ? r.category || 'Uncategorised'
              : r.sku || 'UNSPECIFIED',
      grossCents: r.amountCents > 0 ? r.amountCents : 0,
      refundCents: r.amountCents < 0 ? Math.abs(r.amountCents) : 0,
      netCents: r.amountCents,
    }));

    const grouped = aq
      .from(tableRows)
      .groupby('groupKey')
      .rollup({
        grossRevenueCents: aq.op.sum('grossCents'),
        refundsCents: aq.op.sum('refundCents'),
        netRevenueCents: aq.op.sum('netCents'),
        rowCount: aq.op.count(),
      })
      .orderby(aq.desc('netRevenueCents'));

    groupSummaries = grouped.objects() as MonthlyGroupSummary[];
  }

  const currencySummaries: Partial<Record<CurrencyCode, CurrencyReportSummary>> = {};
  for (const r of finalVerified) {
    const ccy: CurrencyCode = r.currency ?? 'EUR';
    const cur = currencySummaries[ccy] ?? {
      grossRevenueCents: 0,
      refundsCents: 0,
      netRevenueCents: 0,
      ordersCount: 0,
      refundCount: 0,
    };
    if (r.amountCents > 0) {
      cur.grossRevenueCents += r.amountCents;
      cur.ordersCount += 1;
    } else if (r.amountCents < 0) {
      cur.refundsCents += Math.abs(r.amountCents);
      cur.refundCount += 1;
    }
    cur.netRevenueCents += r.amountCents;
    currencySummaries[ccy] = cur;
  }

  const activeCurrencies = Object.keys(currencySummaries) as CurrencyCode[];
  const dominantCurrency: CurrencyCode =
    activeCurrencies.length === 1 ? activeCurrencies[0] : 'EUR';
  const hasMixedCurrencies = activeCurrencies.length > 1;

  const grossRevenueCents = finalVerified.reduce((acc, r) => (r.amountCents > 0 ? acc + r.amountCents : acc), 0);
  const refundsCents = finalVerified.reduce(
    (acc, r) => (r.amountCents < 0 ? acc + Math.abs(r.amountCents) : acc),
    0
  );
  const netRevenueCents = grossRevenueCents - refundsCents;
  const ordersCount = finalVerified.filter((r) => r.amountCents > 0).length;
  const refundCount = finalVerified.filter((r) => r.amountCents < 0).length;

  const controlTotal = reconcileControlTotal({
    metric: 'order_value_sum',
    sourceCount: totalSourceRows,
    sourceAmountCents,
    validOutputCount: finalVerified.length,
    exceptionCount: allExceptions.length,
    outputAmountCents,
    excludedValidAmountCents: excludedAmountCents,
    toleranceCents: recipe.toleranceCents,
  });

  return {
    recipe,
    schemaIssues,
    totalSourceRows,
    verifiedRows: finalVerified,
    exceptionRows: allExceptions,
    grossRevenueCents,
    refundsCents,
    netRevenueCents,
    ordersCount,
    refundCount,
    groupSummaries,
    currencySummaries,
    dominantCurrency,
    hasMixedCurrencies,
    controlTotal,
    sourceAmountCents,
    outputAmountCents,
    excludedAmountCents,
  };
}

/**
 * Generates deterministic multi-file synthetic CSV strings for one-click Monthly Report testing.
 */
export function buildSampleMonthlySourceFiles(): Array<{ name: string; content: string }> {
  const shopOrders = [
    'Order Date;Order ID;Customer;Email;City;SKU;Category;Amount',
    '03.11.2026;NL-3001;Musterbau Nord GmbH;einkauf@musterbau.example;hamburg;NL-104;Drinkware;1.250,50 €',
    '05.11.2026;NL-3002;Alpenlogistik AG;buchhaltung@alpenlogistik.example;MÜNCHEN;NL-209;Workspace;890,00 €',
    '08.11.2026;NL-3003;Rheinwerk Service KG;rechnungen@@rheinwerk.example;Köln;NL-315;Workspace;420,00 €',
    '10.11.2026;NL-3004;Elbhandel OHG;order@elbhandel.example;bremen;NL-104;Drinkware;640,00 €',
  ].join('\n');

  const marketplaceOrders = [
    'Date,Order ID,Customer,Email,City,Product ID,Category,Total',
    '2026-11-12,NL-3005,Hanse Versand GmbH,versand@hanse.example,Lübeck,NL-209,Workspace,1120.00',
    '2026-11-12,NL-3005,Hanse Versand GmbH,versand@hanse.example,Lübeck,NL-209,Workspace,1120.00',
    '01/02/2026,NL-3006,Klarform Studio,info@klarform.example,Berlin,NL-104,Drinkware,1.250',
    '14/11/2026,NL-3007,Donau Technik GmbH,team@donau.example,Regensburg,NL-315,Workspace,530.00',
  ].join('\n');

  const refunds = [
    'Date;Order ID;Customer;SKU;Category;Amount',
    '18.11.2026;NL-3001-R;Musterbau Nord GmbH;NL-104;Drinkware;-149,50 €',
    '20.11.2026;NL-3004-R;Elbhandel OHG;NL-104;Drinkware;-80,00 €',
  ].join('\n');

  return [
    { name: 'shop-orders-2026-11.csv', content: shopOrders },
    { name: 'marketplace-orders-2026-11.csv', content: marketplaceOrders },
    { name: 'refunds-2026-11.csv', content: refunds },
  ];
}
