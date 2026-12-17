import Papa from 'papaparse';
import readXlsxFile from 'read-excel-file/universal';
import { reconcileControlTotal, type ControlTotalReconciliation } from './controlTotal';
import {
  detectCurrencyToken,
  inferColumnDialects,
  parseLocaleDate,
  parseLocaleMoney,
  type ColumnDialectProfile,
  type CurrencyCode,
} from './moneyAndDates';

export const MAX_CLIENT_ROWS = 100000;

export type CleanupFieldKey =
  | 'date'
  | 'orderId'
  | 'customer'
  | 'email'
  | 'city'
  | 'sku'
  | 'category'
  | 'amount'
  | 'currency'
  | 'debitCredit'
  | 'refundAmount';

export type ColumnMapping = Partial<Record<CleanupFieldKey, number>>;

export type ExceptionReasonCode =
  | 'duplicate_row'
  | 'ambiguous_date'
  | 'ambiguous_amount'
  | 'invalid_email'
  | 'missing_order_id'
  | 'missing_sku'
  | 'low_ocr_confidence';

export interface ParsedTabularSheet {
  fileName: string;
  sheetName: string;
  availableSheets?: string[];
  datevDetected?: boolean;
  delimiter: string;
  hasBom: boolean;
  headers: string[];
  rows: Array<Array<string | number | boolean | Date | null>>;
  truncated: boolean;
}

export interface CleanedDataRow {
  rowId: string;
  sourceRowNumber: number;
  sourceFile: string;
  isoDate: string;
  orderId: string;
  customer: string;
  email: string;
  city: string;
  sku: string;
  category: string;
  amountCents: number;
  currency?: CurrencyCode;
  extraColumns?: Record<string, string>;
  status: 'verified' | 'exception';
  exceptionReasons: ExceptionReasonCode[];
  rawDate: string;
  rawAmount: string;
  resolutionCandidates?: {
    dates?: Array<{ label: string; isoDate: string }>;
    amounts?: Array<{ label: string; cents: number }>;
  };
}

export interface CleanupChangeLog {
  totalSourceRows: number;
  verifiedCount: number;
  exceptionCount: number;
  duplicatesIsolated: number;
  datesNormalised: number;
  amountsNormalised: number;
  whitespaceTrimmed: number;
  emailsInvalid: number;
  missingSkuOrOrderId: number;
}

export interface CurrencySubtotal {
  verifiedCents: number;
  exceptionCents: number;
  rowCount: number;
}

export interface CleanupResult {
  headers: string[];
  extraHeaders?: string[];
  mapping: ColumnMapping;
  verifiedRows: CleanedDataRow[];
  exceptionRows: CleanedDataRow[];
  changeLog: CleanupChangeLog;
  controlTotal: ControlTotalReconciliation;
  sourceAmountCents: number;
  outputAmountCents: number;
  excludedAmountCents: number;
  columnDialects?: ColumnDialectProfile;
  currencyBreakdown?: Partial<Record<CurrencyCode, CurrencySubtotal>>;
}

export interface CleanupOptions {
  dedupeByOrderAndAmount?: boolean;
  dedupeKey?: 'order_date_amount' | 'order_id_only';
  toleranceCents?: number;
  sourceFileName?: string;
  dateSlashHint?: 'dd/mm/yyyy' | 'mm/dd/yyyy';
  numberLocaleHint?: 'de-DE' | 'en-GB';
  allowExcelSerial?: boolean;
}

const CORE_CLEANUP_FIELDS: readonly CleanupFieldKey[] = [
  'date',
  'orderId',
  'customer',
  'email',
  'city',
  'sku',
  'category',
  'amount',
];

const OPTIONAL_ACCOUNTING_FIELDS: readonly CleanupFieldKey[] = [
  'currency',
  'debitCredit',
  'refundAmount',
];

const HEADER_ALIASES: Record<CleanupFieldKey, string[]> = {
  date: [
    'date',
    'datum',
    'datum uhrzeit',
    'date time',
    'order date',
    'bestelldatum',
    'rechnungsdatum',
    'invoice date',
    'buchungsdatum',
    'buchungstag',
    'belegdatum',
    'bescheiddatum',
    'leistungsdatum',
    'valuta',
    'wertstellung',
    'transaktionsdatum',
    'transaction date',
    'datum der transaktion',
    'transaction creation date',
    'created at',
    'erstellt am',
    'purchase date',
    'zahlungsdatum',
    'posted date',
  ],
  orderId: [
    'order id',
    'orderid',
    'order no',
    'order number',
    'order',
    'amazon order id',
    'bestell nr',
    'bestellnr',
    'bestellnummer',
    'bestellname',
    'bestellung',
    'verkaufsprotokollnummer',
    'auftragsnummer',
    'auftragsnr',
    'auftrag',
    'beleg',
    'beleg nr',
    'belegnr',
    'belegnummer',
    'belegfeld 1',
    'vbeln',
    'invoice',
    'invoice id',
    'invoice no',
    'invoice number',
    'rechnungsnr',
    'rechnungsnummer',
    'inez nummer',
    'aktenzeichen',
    'voucher',
    'tx id',
    'transaktionsnummer',
    'id',
  ],
  customer: [
    'customer',
    'customer name',
    'customer id',
    'billing name',
    'shipping name',
    'buyer name',
    'name des käufers',
    'name des kaufers',
    'kunde',
    'kundenname',
    'kunden id',
    'kundennr',
    'kundennummer',
    'client',
    'firma',
    'company',
    'name',
    'empfänger',
    'empfaenger',
    'geschäftspartner',
    'geschaeftspartner',
    'buchungstext',
    'gegenkonto',
  ],
  email: ['email', 'e mail', 'mail', 'e mail adresse', 'email address', 'mailadresse'],
  city: [
    'city',
    'billing city',
    'shipping city',
    'ship to city',
    'order city',
    'stadt',
    'ort',
    'ort der bestellung',
    'ort des käufers',
    'ort des kaufers',
    'ort des empfängers',
    'town',
    'location',
    'lieferort',
    'wohnort',
  ],
  sku: [
    'sku',
    'lineitem sku',
    'artikel sku',
    'product id',
    'artikel id',
    'artikelnummer',
    'artikelnr',
    'art nr',
    'artnr',
    'bestandseinheit',
    'custom label',
    'product',
    'produkt',
    'artikel',
    'material',
    'materialnummer',
    'pos nr',
  ],
  category: [
    'category',
    'kategorie',
    'warengruppe',
    'produktgruppe',
    'department',
    'abteilung',
    'kostenstelle',
    'konto',
  ],
  amount: [
    'amount',
    'betrag',
    'gesamtbetrag',
    'nettobetrag',
    'bruttobetrag',
    'rechnungsbetrag',
    'total',
    'gesamt',
    'summe',
    'umsatz',
    'umsatz ohne soll haben kz',
    'gross transaction amount',
    'net amount',
    'item price',
    'revenue',
    'netto',
    'brutto',
    'preis',
    'price',
    'wert',
    'value',
    'zahlbetrag',
  ],
  currency: [
    'currency',
    'währung',
    'waehrung',
    'transaktionswährung',
    'transaction currency',
    'wkz',
    'wkz umsatz',
    'curr',
    'ccy',
  ],
  debitCredit: [
    'soll haben kennzeichen',
    'soll haben',
    'sh',
    's h',
    'vorgang',
    'typ',
    'type',
    'kind',
    'transaction type',
    'financial status',
    'zahlungsstatus',
    'payment status',
    'buchungsart',
  ],
  refundAmount: [
    'refund',
    'refund amount',
    'refunded amount',
    'erstattung',
    'erstatteter betrag',
    'gutschrift',
    'retoure',
    'rückerstattung',
    'rückforderung',
    'rückforderungen',
  ],
};

function normaliseHeaderTokens(rawHeader: string): { spaced: string; compact: string } {
  const spaced = rawHeader
    .trim()
    .toLowerCase()
    .replace(/[._:/()\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    spaced,
    compact: spaced.replace(/\s+/g, ''),
  };
}

/**
 * Neutralises CSV spreadsheet formula injection (=, +, -, @, tab, CR).
 */
export function escapeSpreadsheetFormula(value: string): string {
  if (!value) return value;
  const first = value.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@' || first === '\t' || first === '\r') {
    return `'${value}`;
  }
  return value;
}

/**
 * Scores CSV delimiters across up to 25 non-empty lines by column-count consistency,
 * preventing stray punctuation in banner rows or text notes from hijacking delimiter choice.
 */
export function detectCsvDelimiter(sampleText: string): string {
  const sampleLines = sampleText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 25);

  if (sampleLines.length === 0) return ',';

  const unquotedLines = sampleLines.map((line) => line.replace(/"[^"]*"/g, '""'));
  const candidates = [';', ',', '\t', '|'];
  let best = ';';
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = unquotedLines.map((line) => line.split(delim).length - 1);
    const nonZeroCounts = counts.filter((c) => c > 0);
    if (nonZeroCounts.length === 0) continue;

    // Mode / median column delimiter count among lines that have at least one delimiter
    const freq = new Map<number, number>();
    for (const c of nonZeroCounts) {
      freq.set(c, (freq.get(c) ?? 0) + 1);
    }
    let modalCount = nonZeroCounts[0];
    let modalFreq = 0;
    for (const [cnt, f] of freq.entries()) {
      if (f > modalFreq) {
        modalFreq = f;
        modalCount = cnt;
      }
    }

    const totalHits = counts.reduce((a, b) => a + b, 0);
    // Reward lines matching modalCount >= 1 and multi-column breadth
    const score = modalFreq * (modalCount + 1) * 10 + totalHits;
    if (score > bestScore) {
      bestScore = score;
      best = delim;
    }
  }

  return bestScore > 0 ? best : ',';
}

/**
 * Decodes UTF-16LE/BE (BOM or null-byte SAP/ERP exports), UTF-8 (with or without BOM),
 * and falls back cleanly to Windows-1252 (German Excel ANSI CSVs).
 */
export function decodeSpreadsheetText(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length === 0) return '';

  // UTF-16LE BOM
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le', { ignoreBOM: false }).decode(bytes);
  }
  // UTF-16BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    const swapped = new Uint8Array(bytes.length - 2);
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      swapped[i - 2] = bytes[i + 1];
      swapped[i - 1] = bytes[i];
    }
    return new TextDecoder('utf-16le').decode(swapped);
  }

  // Heuristic BOM-less UTF-16LE/BE detection (SAP/ERP exports often omit BOM)
  const checkLen = Math.min(bytes.length, 256);
  if (checkLen >= 8 && bytes.length % 2 === 0) {
    let oddNulls = 0;
    let evenNulls = 0;
    for (let i = 0; i < checkLen; i += 1) {
      if (bytes[i] === 0) {
        if (i % 2 === 1) oddNulls += 1;
        else evenNulls += 1;
      }
    }
    if (oddNulls > checkLen * 0.25 && evenNulls < oddNulls * 0.25) {
      return new TextDecoder('utf-16le').decode(bytes);
    }
    if (evenNulls > checkLen * 0.25 && oddNulls < evenNulls * 0.25) {
      const swapped = new Uint8Array(bytes.length);
      for (let i = 0; i + 1 < bytes.length; i += 2) {
        swapped[i] = bytes[i + 1];
        swapped[i + 1] = bytes[i];
      }
      return new TextDecoder('utf-16le').decode(swapped);
    }
  }

  // UTF-8 BOM or strict UTF-8 decoding; fallback to Windows-1252
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

function findLikelyHeaderRowIndex(
  rows: Array<Array<string | number | boolean | Date | null | undefined>>
): { headerIdx: number; datevDetected: boolean } {
  if (rows.length <= 1) return { headerIdx: 0, datevDetected: false };

  // DATEV EXTF / DTVF ASCII CSV exports always store metadata in row 0 and field headers in row 1
  const firstCell = String(rows[0]?.[0] ?? '').trim().toUpperCase();
  const row1NonEmpty = (rows[1] ?? []).filter(
    (c) => c !== null && c !== undefined && String(c).trim() !== ''
  ).length;
  if ((firstCell === 'EXTF' || firstCell === 'DTVF') && row1NonEmpty >= 3) {
    return { headerIdx: 1, datevDetected: true };
  }

  const countCoreHits = (cells: string[]): number => {
    const map = inferColumnMapping(cells);
    return CORE_CLEANUP_FIELDS.filter((f) => map[f] !== undefined).length;
  };

  const limit = Math.min(20, rows.length);
  const row0Cells = (rows[0] ?? []).map((c) => String(c ?? '').trim());
  const row0NonEmpty = row0Cells.filter(Boolean);
  const row0CoreHits = countCoreHits(row0Cells);

  // If row 0 already has >=2 mapped core columns, keep it cleanly
  if (row0CoreHits >= 2) {
    return { headerIdx: 0, datevDetected: false };
  }

  let bestIdx = 0;
  let bestScore = -1e9;

  for (let i = 0; i < limit; i += 1) {
    const candidate = rows[i] ?? [];
    const cells = candidate.map((c) => String(c ?? '').trim());
    const nonEmpty = cells.filter(Boolean);
    if (nonEmpty.length === 0) continue;

    const pureNumericOrDateCount = nonEmpty.filter(
      (c) =>
        /^[+-]?\d[\d.,]*$/.test(c) ||
        /^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(c) ||
        /^[-/.]$/.test(c)
    ).length;
    const currencyUnitTokenCount = nonEmpty.filter((c) => /^(?:EUR|CHF|USD|GBP)$/i.test(c)).length;
    const longProseCount = nonEmpty.filter((c) => c.length > 30 || c.split(/\s+/).length >= 4).length;
    const shortLabelCount = Math.max(
      0,
      nonEmpty.length - pureNumericOrDateCount - currencyUnitTokenCount - longProseCount
    );
    const coreHits = countCoreHits(cells);

    // Only skip past row 0 if row 0 is a narrow banner (<= 1 non-empty) OR row i matches >= 2 core fields
    if (i > 0 && row0NonEmpty.length >= 2 && coreHits < 2) {
      continue;
    }

    let score =
      coreHits * 15 +
      shortLabelCount * 3 -
      pureNumericOrDateCount * 4 -
      currencyUnitTokenCount * 6 -
      longProseCount * 5;
    if (nonEmpty.length <= 1 && coreHits === 0) {
      score -= 12;
    }
    if (i + 1 < rows.length) {
      const nextNonEmpty = (rows[i + 1] ?? []).filter(
        (c) => c !== null && c !== undefined && String(c).trim() !== ''
      ).length;
      if (nextNonEmpty >= Math.max(2, Math.floor(nonEmpty.length * 0.6))) {
        score += 4;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  return { headerIdx: bestIdx, datevDetected: false };
}

export function parseCsvText(rawText: string, fileName = 'data.csv'): ParsedTabularSheet {
  const hasBom = rawText.charCodeAt(0) === 0xfeff;
  const cleanText = hasBom ? rawText.slice(1) : rawText;
  const delimiter = detectCsvDelimiter(cleanText);

  const parsed = Papa.parse<string[]>(cleanText, {
    header: false,
    delimiter,
    skipEmptyLines: 'greedy',
  });

  const rawRows = parsed.data.filter(
    (row) => Array.isArray(row) && row.some((c) => String(c ?? '').trim() !== '')
  );
  if (rawRows.length === 0) {
    return {
      fileName,
      sheetName: 'CSV',
      availableSheets: ['CSV'],
      datevDetected: false,
      delimiter,
      hasBom,
      headers: [],
      rows: [],
      truncated: false,
    };
  }

  const { headerIdx, datevDetected } = findLikelyHeaderRowIndex(rawRows);
  const headers = rawRows[headerIdx].map((cell, idx) => {
    const clean = String(cell ?? '').trim();
    return clean || `Column_${idx + 1}`;
  });
  const bodyRows = rawRows.slice(headerIdx + 1);
  const truncated = bodyRows.length > MAX_CLIENT_ROWS;
  const boundedRows = bodyRows.slice(0, MAX_CLIENT_ROWS).map((row) =>
    headers.map((_, colIdx) => (row[colIdx] !== undefined ? String(row[colIdx]) : ''))
  );

  return {
    fileName,
    sheetName: 'CSV',
    availableSheets: ['CSV'],
    datevDetected,
    delimiter,
    hasBom,
    headers,
    rows: boundedRows,
    truncated,
  };
}

export async function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  options?: { sheetName?: string }
): Promise<ParsedTabularSheet> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.tsv') || lower.endsWith('.txt')) {
    const text = decodeSpreadsheetText(buffer);
    return parseCsvText(text, fileName);
  }

  if (!lower.endsWith('.xlsx')) {
    throw new Error('unsupported_spreadsheet_extension');
  }

  const sheets = await readXlsxFile(buffer);
  const availableSheets = sheets.map((s, idx) => s.sheet || `Sheet${idx + 1}`);

  let selected = sheets[0];
  if (options?.sheetName) {
    const requested = sheets.find((s, idx) => (s.sheet || `Sheet${idx + 1}`) === options.sheetName);
    if (requested) selected = requested;
  } else if (sheets.length > 1) {
    // Score all sheets so cover/readme tabs don't hide the main transaction dataset
    let bestScore = -1;
    for (const candidateSheet of sheets) {
      const nonEmpty = (candidateSheet.data ?? []).filter((r) =>
        r.some((c) => c !== null && c !== undefined && String(c).trim() !== '')
      );
      if (nonEmpty.length === 0) continue;
      const { headerIdx } = findLikelyHeaderRowIndex(nonEmpty);
      const hdrs = (nonEmpty[headerIdx] ?? []).map((c) => String(c ?? '').trim());
      const mappedHits = Object.keys(inferColumnMapping(hdrs)).length;
      const bodyLen = Math.max(0, nonEmpty.length - headerIdx - 1);
      const score = mappedHits * 50 + Math.min(bodyLen, 500) + hdrs.filter(Boolean).length * 2;
      if (score > bestScore) {
        bestScore = score;
        selected = candidateSheet;
      }
    }
  }

  const nonEmptyRows = (selected?.data ?? []).filter((r) =>
    r.some((c) => c !== null && c !== undefined && String(c).trim() !== '')
  );

  if (!selected || nonEmptyRows.length === 0) {
    return {
      fileName,
      sheetName: selected?.sheet || 'Sheet1',
      availableSheets,
      delimiter: '',
      hasBom: false,
      headers: [],
      rows: [],
      truncated: false,
    };
  }

  const { headerIdx, datevDetected } = findLikelyHeaderRowIndex(nonEmptyRows);
  const headerRow = nonEmptyRows[headerIdx] ?? [];
  const headers = headerRow.map((cell, idx) => {
    const clean = String(cell ?? '').trim();
    return clean || `Column_${idx + 1}`;
  });
  const body = nonEmptyRows.slice(headerIdx + 1);
  const truncated = body.length > MAX_CLIENT_ROWS;

  return {
    fileName,
    sheetName: selected.sheet || 'Sheet1',
    availableSheets,
    datevDetected,
    delimiter: 'xlsx',
    hasBom: false,
    headers,
    rows: body.slice(0, MAX_CLIENT_ROWS),
    truncated,
  };
}

export function inferColumnMapping(
  headers: string[],
  sampleRows?: Array<Array<string | number | boolean | Date | null | undefined>>
): ColumnMapping {
  const mapping: ColumnMapping = {};
  const usedCols = new Set<number>();
  const normalisedHeaders = headers.map(normaliseHeaderTokens);
  const allFields = [...CORE_CLEANUP_FIELDS, ...OPTIONAL_ACCOUNTING_FIELDS];

  // Shopify exports use exact header "Name" for Order IDs (#1042) alongside Billing/Shipping/Customer Name
  const exactNameIdx = normalisedHeaders.findIndex((h) => h.spaced === 'name');
  if (exactNameIdx !== -1) {
    const hasExplicitCustomerCol = normalisedHeaders.some(
      (h, idx) =>
        idx !== exactNameIdx &&
        [
          'billing name',
          'shipping name',
          'buyer name',
          'customer name',
          'customer',
          'kunde',
          'kundenname',
          'name des käufers',
          'name des kaufers',
        ].includes(h.spaced)
    );
    const hasExplicitOrderIdCol = normalisedHeaders.some(
      (h, idx) =>
        idx !== exactNameIdx &&
        HEADER_ALIASES.orderId.includes(h.spaced)
    );
    let sampleLooksLikeOrderIds = false;
    if (sampleRows && sampleRows.length > 0) {
      const sampleVals = sampleRows
        .slice(0, 25)
        .map((r) => formatCellAsString(r[exactNameIdx]))
        .filter(Boolean);
      if (sampleVals.length > 0) {
        const orderIdHits = sampleVals.filter((v) => /^(?:#\d+|(?:[A-Z]{1,6}-)?\d[\d-]{2,})$/i.test(v)).length;
        sampleLooksLikeOrderIds = orderIdHits / sampleVals.length >= 0.6;
      }
    }
    if (!hasExplicitOrderIdCol && (hasExplicitCustomerCol || sampleLooksLikeOrderIds)) {
      mapping.orderId = exactNameIdx;
      usedCols.add(exactNameIdx);
    }
  }

  // Pass 1: exact alias matches across all fields first (prevents partial collisions such as "Invoice Date" -> orderId)
  allFields.forEach((field) => {
    if (mapping[field] !== undefined) return;
    const aliases = HEADER_ALIASES[field];
    const aliasCompacts = aliases.map((a) => a.replace(/\s+/g, ''));
    const exactIdx = normalisedHeaders.findIndex(
      (h, idx) =>
        !usedCols.has(idx) && (aliases.includes(h.spaced) || aliasCompacts.includes(h.compact))
    );
    if (exactIdx !== -1) {
      mapping[field] = exactIdx;
      usedCols.add(exactIdx);
    }
  });

  // Pass 2: partial alias matches only on remaining unmapped columns & fields
  const exactOnlyAliases = new Set(['id', 'name', 'order', 'datum', 'date']);
  const samplePreview = sampleRows ? sampleRows.slice(0, 25) : [];
  const columnIsProseForAmount = (colIdx: number): boolean => {
    if (samplePreview.length === 0) return false;
    const vals = samplePreview.map((r) => formatCellAsString(r[colIdx])).filter(Boolean);
    if (vals.length < 3) return false;
    const numHits = vals.filter((v) => !parseLocaleMoney(v).ambiguous).length;
    const textHits = vals.filter((v) => /[a-zäöüß]{4,}/i.test(v) && !/(?:€|EUR|CHF|USD|GBP|\$|£)/i.test(v)).length;
    return numHits === 0 && textHits / vals.length >= 0.6;
  };
  // Statistical qualifiers mean the column is an index/rate, not money:
  // "cons.price.idx" must not partial-match the amount alias "price".
  const statisticalHeaderTokens = new Set([
    'idx',
    'index',
    'rate',
    'ratio',
    'percent',
    'percentage',
    'prozent',
    'quote',
    'score',
  ]);
  const partialFields = new Set<CleanupFieldKey>();
  allFields.forEach((field) => {
    if (mapping[field] !== undefined) return;
    const aliases = HEADER_ALIASES[field];
    const partialIdx = normalisedHeaders.findIndex((h, idx) => {
      if (usedCols.has(idx)) return false;
      const matched = aliases.some((a) => {
        if (exactOnlyAliases.has(a)) return false;
        const compactA = a.replace(/\s+/g, '');
        return (a.length >= 4 && h.spaced.includes(a)) || (compactA.length >= 5 && h.compact.includes(compactA));
      });
      if (!matched) return false;
      if (field === 'amount' || field === 'refundAmount') {
        if (h.spaced.split(' ').some((token) => statisticalHeaderTokens.has(token))) {
          return false;
        }
        if (columnIsProseForAmount(idx)) {
          return false;
        }
      }
      return true;
    });
    if (partialIdx !== -1) {
      mapping[field] = partialIdx;
      usedCols.add(partialIdx);
      partialFields.add(field);
    }
  });

  // Pass 3 (optional conservative content-based fallback ONLY for email / date / amount if missed by header text)
  if (sampleRows && sampleRows.length > 0) {
    const sample = sampleRows.slice(0, 25);

    if (mapping.email === undefined) {
      const emailIdx = headers.findIndex((_, colIdx) => {
        if (usedCols.has(colIdx)) return false;
        const vals = sample.map((r) => formatCellAsString(r[colIdx])).filter(Boolean);
        if (vals.length === 0) return false;
        const hits = vals.filter((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)).length;
        return hits / vals.length >= 0.75;
      });
      if (emailIdx !== -1) {
        mapping.email = emailIdx;
        usedCols.add(emailIdx);
      }
    }

    if (mapping.date === undefined) {
      const dateIdx = headers.findIndex((_, colIdx) => {
        if (usedCols.has(colIdx)) return false;
        const vals = sample.map((r) => formatCellAsString(r[colIdx])).filter(Boolean);
        if (vals.length === 0) return false;
        const hits = vals.filter((v) => {
          if (/^\d+$/.test(v)) return false;
          const d = parseLocaleDate(v);
          return !d.ambiguous && Boolean(d.isoDate);
        }).length;
        return hits / vals.length >= 0.75;
      });
      if (dateIdx !== -1) {
        mapping.date = dateIdx;
        usedCols.add(dateIdx);
      }
    }

    if (mapping.amount === undefined) {
      const amountIdx = headers.findIndex((h, colIdx) => {
        if (usedCols.has(colIdx)) return false;
        if (/id|nr|no|num|code|zip|plz|phone|tel|note|notiz/i.test(h)) return false;
        if (
          normalisedHeaders[colIdx].spaced
            .split(' ')
            .some((token) => statisticalHeaderTokens.has(token))
        ) {
          return false;
        }
        const vals = sample.map((r) => formatCellAsString(r[colIdx])).filter(Boolean);
        if (vals.length === 0) return false;
        const hits = vals.filter((v) => {
          if (!/[.,]\d{1,2}\b|€|EUR|CHF|USD|GBP|£|\$/i.test(v)) return false;
          const m = parseLocaleMoney(v);
          return !m.ambiguous && m.cents !== null;
        }).length;
        return hits / vals.length >= 0.8;
      });
      if (amountIdx !== -1) {
        mapping.amount = amountIdx;
        usedCols.add(amountIdx);
      }
    }
  }

  // Low-confidence demotion: a lone partial amount/date guess (no other core
  // field mapped, e.g. a generic non-financial table) whose sampled values are
  // mostly ambiguous must not flag nearly every row as an exception. Drop the
  // guess so rows pass through as generic verified table rows; an explicit
  // exact header or a financial file with other core columns keeps its mapping
  // (and its legitimate per-row exceptions).
  if (sampleRows && sampleRows.length > 0) {
    const otherCoreMapped = (except: CleanupFieldKey) =>
      CORE_CLEANUP_FIELDS.some((f) => f !== except && mapping[f] !== undefined);
    const sampledCells = (colIdx: number) =>
      sampleRows
        .slice(0, 100)
        .map((r) => r[colIdx])
        .filter((c) => formatCellAsString(c) !== '');

    if (mapping.amount !== undefined && partialFields.has('amount') && !otherCoreMapped('amount')) {
      const cells = sampledCells(mapping.amount);
      if (cells.length >= 5) {
        const ambiguous = cells.filter((c) => parseCellAmount(c).ambiguous).length;
        if (ambiguous / cells.length > 0.5) {
          delete mapping.amount;
        }
      }
    }
    if (mapping.date !== undefined && partialFields.has('date') && !otherCoreMapped('date')) {
      const cells = sampledCells(mapping.date);
      if (cells.length >= 5) {
        const ambiguous = cells.filter((c) => parseCellDate(c).ambiguous).length;
        if (ambiguous / cells.length > 0.5) {
          delete mapping.date;
        }
      }
    }
  }

  return mapping;
}

function toTitleCaseCity(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatCellAsString(cell: string | number | boolean | Date | null | undefined): string {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date) {
    return Number.isNaN(cell.getTime()) ? '' : cell.toISOString().slice(0, 10);
  }
  return String(cell).trim();
}

function parseCellDate(
  cell: string | number | boolean | Date | null | undefined,
  options?: { hintSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; allowExcelSerial?: boolean }
): {
  raw: string;
  isoDate: string;
  ambiguous: boolean;
  normalised: boolean;
  candidates?: Array<{ label: string; isoDate: string }>;
} {
  if (cell instanceof Date && !Number.isNaN(cell.getTime())) {
    const isoDate = cell.toISOString().slice(0, 10);
    return { raw: isoDate, isoDate, ambiguous: false, normalised: false };
  }
  const raw = formatCellAsString(cell);
  if (!raw) {
    return { raw: '', isoDate: '', ambiguous: true, normalised: false };
  }
  const parsed = parseLocaleDate(raw, {
    hintSlashFormat: options?.hintSlashFormat,
    allowExcelSerial: options?.allowExcelSerial ?? true,
  });
  if (!parsed.ambiguous && parsed.isoDate) {
    return {
      raw,
      isoDate: parsed.isoDate,
      ambiguous: false,
      normalised: parsed.isoDate !== raw,
    };
  }

  // Generate explicit candidates for UI resolution when slash date is ambiguous (e.g. 01/02/2026)
  const candidates: Array<{ label: string; isoDate: string }> = [];
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw);
  if (slashMatch) {
    const a = Number(slashMatch[1]);
    const b = Number(slashMatch[2]);
    const y = Number(slashMatch[3]);
    if (a <= 12 && b <= 12 && a !== b) {
      const ddmm = `${y}-${String(b).padStart(2, '0')}-${String(a).padStart(2, '0')}`;
      const mmdd = `${y}-${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`;
      candidates.push(
        { label: `DD/MM/YYYY (${ddmm})`, isoDate: ddmm },
        { label: `MM/DD/YYYY (${mmdd})`, isoDate: mmdd }
      );
    }
  }

  return { raw, isoDate: raw, ambiguous: true, normalised: false, candidates };
}

function parseCellAmount(
  cell: string | number | boolean | Date | null | undefined,
  options?: { hintLocale?: 'de-DE' | 'en-GB' }
): {
  raw: string;
  cents: number | null;
  currency: CurrencyCode;
  currencyExplicit: boolean;
  ambiguous: boolean;
  normalised: boolean;
  candidates?: Array<{ label: string; cents: number }>;
} {
  if (typeof cell === 'number' && Number.isFinite(cell)) {
    const cents = Math.round(cell * 100);
    return {
      raw: String(cell),
      cents,
      currency: 'EUR',
      currencyExplicit: false,
      ambiguous: false,
      normalised: false,
    };
  }
  const raw = formatCellAsString(cell);
  if (!raw) {
    return {
      raw: '',
      cents: null,
      currency: 'EUR',
      currencyExplicit: false,
      ambiguous: true,
      normalised: false,
    };
  }
  const parsed = parseLocaleMoney(raw, options);
  if (!parsed.ambiguous && parsed.cents !== null) {
    return {
      raw,
      cents: parsed.cents,
      currency: parsed.currency,
      currencyExplicit: parsed.currencyExplicit,
      ambiguous: false,
      normalised: true,
    };
  }

  // Build explicit candidates for ambiguous separator values like "1.250" or "1,250"
  const candidates: Array<{ label: string; cents: number }> = [];
  const digitsMatch = /^([+-])?(\d{1,3})[.,](\d{3})$/.exec(
    raw.replace(/\s*(?:€|EUR|£|GBP|\$|USD|CHF)\s*/gi, '').trim()
  );
  if (digitsMatch) {
    const sign = digitsMatch[1] === '-' ? -1 : 1;
    const wholeThousands = sign * (Number(digitsMatch[2]) * 1000 + Number(digitsMatch[3])) * 100;
    const decimalThree = sign * Math.round((Number(digitsMatch[2]) + Number(digitsMatch[3]) / 1000) * 100);
    candidates.push(
      { label: `${(wholeThousands / 100).toFixed(2)} ${parsed.currency}`, cents: wholeThousands },
      { label: `${(decimalThree / 100).toFixed(2)} ${parsed.currency}`, cents: decimalThree }
    );
  }

  return {
    raw,
    cents: null,
    currency: parsed.currency,
    currencyExplicit: parsed.currencyExplicit,
    ambiguous: true,
    normalised: false,
    candidates,
  };
}

function normaliseCurrencyCode(raw: string, fallback: CurrencyCode): CurrencyCode {
  const upper = raw.trim().toUpperCase();
  if (upper === 'CHF' || upper === 'SFR' || upper === 'FR.' || upper === 'FR') return 'CHF';
  if (upper === 'GBP' || upper === '£') return 'GBP';
  if (upper === 'USD' || upper === '$') return 'USD';
  if (upper === 'EUR' || upper === '€') return 'EUR';
  return fallback;
}

function recomputeCurrencyBreakdown(
  verifiedRows: CleanedDataRow[],
  exceptionRows: CleanedDataRow[]
): Partial<Record<CurrencyCode, CurrencySubtotal>> {
  const breakdown: Partial<Record<CurrencyCode, CurrencySubtotal>> = {};
  for (const r of verifiedRows) {
    const ccy: CurrencyCode = r.currency ?? 'EUR';
    const bucket = breakdown[ccy] ?? { verifiedCents: 0, exceptionCents: 0, rowCount: 0 };
    bucket.rowCount += 1;
    bucket.verifiedCents += r.amountCents;
    breakdown[ccy] = bucket;
  }
  for (const r of exceptionRows) {
    const ccy: CurrencyCode = r.currency ?? 'EUR';
    const bucket = breakdown[ccy] ?? { verifiedCents: 0, exceptionCents: 0, rowCount: 0 };
    bucket.rowCount += 1;
    if (!r.exceptionReasons.includes('ambiguous_amount')) {
      bucket.exceptionCents += r.amountCents;
    }
    breakdown[ccy] = bucket;
  }
  return breakdown;
}

export function runSpreadsheetCleanup(
  sheet: ParsedTabularSheet,
  customMapping?: ColumnMapping,
  options: CleanupOptions = {}
): CleanupResult {
  const mapping = customMapping ?? inferColumnMapping(sheet.headers, sheet.rows);
  const dedupeKeyMode = options.dedupeKey ?? 'order_date_amount';
  const toleranceCents = options.toleranceCents ?? 0;

  // Keep Column M+ backwards-compatible: genuinely unmapped columns (e.g. Kostenstelle, PLZ) come first,
  // followed by optional accounting metadata columns (Soll-/Haben-Kennzeichen, WKZ, Retoure).
  const mappedCoreIndices = new Set<number>(
    CORE_CLEANUP_FIELDS.map((f) => mapping[f]).filter((v): v is number => typeof v === 'number')
  );
  const mappedOptionalIndices = new Set<number>(
    OPTIONAL_ACCOUNTING_FIELDS.map((f) => mapping[f]).filter((v): v is number => typeof v === 'number')
  );
  const allIndexedHeaders = sheet.headers.map((header, colIdx) => ({ header, colIdx }));
  const unmappedExtraEntries = allIndexedHeaders.filter(
    (item) => !mappedCoreIndices.has(item.colIdx) && !mappedOptionalIndices.has(item.colIdx)
  );
  const optionalExtraEntries = allIndexedHeaders.filter(
    (item) => mappedOptionalIndices.has(item.colIdx) && !mappedCoreIndices.has(item.colIdx)
  );
  const extraHeaderEntries = [...unmappedExtraEntries, ...optionalExtraEntries];
  const extraHeaders = extraHeaderEntries.map((e) => e.header);

  const rawDatesForProfile: string[] = [];
  const rawAmountsForProfile: string[] = [];
  sheet.rows.forEach((rawRow) => {
    if (mapping.date !== undefined) rawDatesForProfile.push(formatCellAsString(rawRow[mapping.date]));
    if (mapping.amount !== undefined) rawAmountsForProfile.push(formatCellAsString(rawRow[mapping.amount]));
  });
  const columnDialects = inferColumnDialects(rawDatesForProfile, rawAmountsForProfile);
  const amountHeaderCurrency =
    mapping.amount !== undefined
      ? detectCurrencyToken(sheet.headers[mapping.amount] ?? '')
      : { currency: 'EUR' as CurrencyCode, explicit: false };
  if (
    !columnDialects.hasMixedCurrencies &&
    columnDialects.dominantCurrency === 'EUR' &&
    amountHeaderCurrency.explicit &&
    amountHeaderCurrency.currency !== 'EUR'
  ) {
    const anyCellExplicit = rawAmountsForProfile.some((v) => detectCurrencyToken(v).explicit);
    if (!anyCellExplicit) {
      columnDialects.dominantCurrency = amountHeaderCurrency.currency;
    }
  }

  const seenCompositeKeys = new Set<string>();
  const verifiedRows: CleanedDataRow[] = [];
  const exceptionRows: CleanedDataRow[] = [];
  const currencyBreakdown: Partial<Record<CurrencyCode, CurrencySubtotal>> = {};

  const changeLog: CleanupChangeLog = {
    totalSourceRows: sheet.rows.length,
    verifiedCount: 0,
    exceptionCount: 0,
    duplicatesIsolated: 0,
    datesNormalised: 0,
    amountsNormalised: 0,
    whitespaceTrimmed: 0,
    emailsInvalid: 0,
    missingSkuOrOrderId: 0,
  };

  let sourceAmountCents = 0;
  let outputAmountCents = 0;
  let excludedAmountCents = 0;

  sheet.rows.forEach((rawRow, idx) => {
    const rowNum = idx + 1;
    const getCell = (key: CleanupFieldKey) => {
      const colIdx = mapping[key];
      return colIdx !== undefined ? rawRow[colIdx] : undefined;
    };

    const rawOrderId = getCell('orderId');
    const rawCustomer = getCell('customer');
    const rawEmail = getCell('email');
    const rawCity = getCell('city');
    const rawSku = getCell('sku');
    const rawCategory = getCell('category');
    const rawCurrency = getCell('currency');
    const rawDebitCredit = getCell('debitCredit');

    const orderId = formatCellAsString(rawOrderId);
    const customer = formatCellAsString(rawCustomer);
    const emailRaw = formatCellAsString(rawEmail);
    const email = emailRaw.toLowerCase();
    const cityRaw = formatCellAsString(rawCity);
    const city = toTitleCaseCity(cityRaw);
    const sku = formatCellAsString(rawSku).toUpperCase();
    const category = formatCellAsString(rawCategory);
    const debitCreditStr = formatCellAsString(rawDebitCredit);

    if (
      (typeof rawOrderId === 'string' && rawOrderId !== rawOrderId.trim()) ||
      (typeof rawCustomer === 'string' && rawCustomer !== rawCustomer.trim()) ||
      (typeof rawCity === 'string' && rawCity !== rawCity.trim())
    ) {
      changeLog.whitespaceTrimmed += 1;
    }

    const dateRes =
      mapping.date !== undefined
        ? parseCellDate(getCell('date'), {
            hintSlashFormat: options.dateSlashHint,
            allowExcelSerial: options.allowExcelSerial ?? true,
          })
        : { raw: '', isoDate: '', ambiguous: false, normalised: false };

    let amountRes =
      mapping.amount !== undefined
        ? parseCellAmount(getCell('amount'), { hintLocale: options.numberLocaleHint })
        : {
            raw: '',
            cents: 0 as number | null,
            currency: 'EUR' as CurrencyCode,
            currencyExplicit: false,
            ambiguous: false,
            normalised: false,
          };

    // Handle separate Refund / Credit Note column if primary amount is 0/empty
    if (mapping.refundAmount !== undefined) {
      const rawRefundCell = getCell('refundAmount');
      const rawRefundStr = formatCellAsString(rawRefundCell);
      if (rawRefundStr && (amountRes.cents === null || amountRes.cents === 0)) {
        const refundParsed = parseCellAmount(rawRefundCell, { hintLocale: options.numberLocaleHint });
        if (!refundParsed.ambiguous && refundParsed.cents !== null && refundParsed.cents !== 0) {
          amountRes = {
            ...refundParsed,
            cents: -Math.abs(refundParsed.cents),
          };
        }
      }
    }

    // Invert sign when explicit debit/credit or transaction-type text indicates refund/credit note and value is positive
    const refundKeywordRe = /\b(retoure|gutschrift|storno|refund|refunded|rückerstattung|erstattung|credit\s*note)\b/i;
    const auxiliaryTypeHit = sheet.headers.some((hdr, colIdx) => {
      if (mappedCoreIndices.has(colIdx) || colIdx === mapping.debitCredit) return false;
      const hNorm = normaliseHeaderTokens(hdr).spaced;
      if (!/(vorgang|typ|type|kind|status|buchungsart)/i.test(hNorm)) return false;
      return refundKeywordRe.test(formatCellAsString(rawRow[colIdx]));
    });
    if (
      amountRes.cents !== null &&
      amountRes.cents > 0 &&
      (refundKeywordRe.test(debitCreditStr) || auxiliaryTypeHit)
    ) {
      amountRes = {
        ...amountRes,
        cents: -Math.abs(amountRes.cents),
      };
    }

    const resolvedCurrency: CurrencyCode = rawCurrency
      ? normaliseCurrencyCode(formatCellAsString(rawCurrency), amountRes.currency)
      : amountRes.currencyExplicit
        ? amountRes.currency
        : columnDialects.dominantCurrency;

    if (dateRes.normalised) changeLog.datesNormalised += 1;
    if (amountRes.normalised) changeLog.amountsNormalised += 1;

    const exceptionReasons: ExceptionReasonCode[] = [];

    if (mapping.orderId !== undefined && !orderId) {
      exceptionReasons.push('missing_order_id');
      changeLog.missingSkuOrOrderId += 1;
    }
    if (mapping.sku !== undefined && !sku) {
      exceptionReasons.push('missing_sku');
      changeLog.missingSkuOrOrderId += 1;
    }
    if (mapping.email !== undefined && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      exceptionReasons.push('invalid_email');
      changeLog.emailsInvalid += 1;
    }
    if (mapping.date !== undefined && dateRes.ambiguous) {
      exceptionReasons.push('ambiguous_date');
    }
    if (mapping.amount !== undefined && amountRes.ambiguous) {
      exceptionReasons.push('ambiguous_amount');
    }

    const resolvedAmountCents = amountRes.cents ?? 0;
    if (!amountRes.ambiguous && amountRes.cents !== null) {
      sourceAmountCents += amountRes.cents;
    }

    // Composite deduplication: include SKU so two distinct line items on one order ID don't falsely collide,
    // and preserve raw date/amount tokens when ambiguous so two unparsed rows don't falsely collide on "0"
    if (options.dedupeByOrderAndAmount !== false && orderId) {
      const normOrder = orderId.toUpperCase();
      const dateKey = dateRes.ambiguous ? `RAW:${dateRes.raw}` : dateRes.isoDate;
      const amtKey = amountRes.ambiguous ? `RAW:${amountRes.raw}` : String(resolvedAmountCents);
      const composite =
        dedupeKeyMode === 'order_id_only'
          ? normOrder
          : `${normOrder}|${dateKey}|${sku}|${amtKey}`;
      if (seenCompositeKeys.has(composite)) {
        exceptionReasons.push('duplicate_row');
        changeLog.duplicatesIsolated += 1;
      } else {
        seenCompositeKeys.add(composite);
      }
    }

    const extraColumns: Record<string, string> = {};
    for (const entry of extraHeaderEntries) {
      extraColumns[entry.header] = formatCellAsString(rawRow[entry.colIdx]);
    }

    const rowObj: CleanedDataRow = {
      rowId: `row-${rowNum}`,
      sourceRowNumber: rowNum,
      sourceFile: options.sourceFileName ?? sheet.fileName,
      isoDate: dateRes.isoDate,
      orderId,
      customer,
      email,
      city,
      sku,
      category,
      amountCents: resolvedAmountCents,
      currency: resolvedCurrency,
      extraColumns,
      status: exceptionReasons.length === 0 ? 'verified' : 'exception',
      exceptionReasons,
      rawDate: dateRes.raw,
      rawAmount: amountRes.raw,
      resolutionCandidates: {
        dates: dateRes.candidates,
        amounts: amountRes.candidates,
      },
    };

    const bucket = currencyBreakdown[resolvedCurrency] ?? {
      verifiedCents: 0,
      exceptionCents: 0,
      rowCount: 0,
    };
    bucket.rowCount += 1;

    if (rowObj.status === 'verified') {
      verifiedRows.push(rowObj);
      outputAmountCents += rowObj.amountCents;
      bucket.verifiedCents += rowObj.amountCents;
    } else {
      exceptionRows.push(rowObj);
      if (!amountRes.ambiguous && amountRes.cents !== null) {
        excludedAmountCents += rowObj.amountCents;
        bucket.exceptionCents += rowObj.amountCents;
      }
    }
    currencyBreakdown[resolvedCurrency] = bucket;
  });

  changeLog.verifiedCount = verifiedRows.length;
  changeLog.exceptionCount = exceptionRows.length;

  const controlTotal = reconcileControlTotal({
    metric: 'order_value_sum',
    sourceCount: sheet.rows.length,
    sourceAmountCents,
    validOutputCount: verifiedRows.length,
    exceptionCount: exceptionRows.length,
    outputAmountCents,
    excludedValidAmountCents: excludedAmountCents,
    toleranceCents,
  });

  return {
    headers: sheet.headers,
    extraHeaders,
    mapping,
    verifiedRows,
    exceptionRows,
    changeLog,
    controlTotal,
    sourceAmountCents,
    outputAmountCents,
    excludedAmountCents,
    columnDialects,
    currencyBreakdown,
  };
}

export interface RowResolutionPatch {
  rowId: string;
  action: 'confirm_clean' | 'discard_duplicate';
  resolvedIsoDate?: string;
  resolvedAmountCents?: number;
  resolvedSku?: string;
  resolvedEmail?: string;
}

/**
 * Resolves an exception row deterministically and recomputes control totals without floating point drift.
 */
export function applyExceptionResolution(
  current: CleanupResult,
  patch: RowResolutionPatch,
  toleranceCents = 0
): CleanupResult {
  const target = current.exceptionRows.find((r) => r.rowId === patch.rowId);
  if (!target) return current;

  const remainingExceptions = current.exceptionRows.filter((r) => r.rowId !== patch.rowId);
  const nextVerified = [...current.verifiedRows];

  const wasAmountKnownBefore = !target.exceptionReasons.includes('ambiguous_amount');
  let nextSourceAmountCents = current.sourceAmountCents;

  if (patch.action === 'confirm_clean') {
    const resolvedCents =
      patch.resolvedAmountCents !== undefined ? patch.resolvedAmountCents : target.amountCents;
    if (!wasAmountKnownBefore) {
      nextSourceAmountCents += resolvedCents;
    }
    const updatedRow: CleanedDataRow = {
      ...target,
      isoDate: patch.resolvedIsoDate ?? target.isoDate,
      amountCents: resolvedCents,
      sku: patch.resolvedSku !== undefined ? patch.resolvedSku.trim().toUpperCase() : target.sku,
      email: patch.resolvedEmail !== undefined ? patch.resolvedEmail.trim().toLowerCase() : target.email,
      status: 'verified',
      exceptionReasons: [],
    };
    nextVerified.push(updatedRow);
    nextVerified.sort((a, b) => a.sourceRowNumber - b.sourceRowNumber);
  }

  const nextOutputAmountCents = nextVerified.reduce((acc, r) => acc + r.amountCents, 0);
  const nextExcludedAmountCents = remainingExceptions.reduce(
    (acc, r) => (r.exceptionReasons.includes('ambiguous_amount') ? acc : acc + r.amountCents),
    0
  );

  // If discarded duplicate was in source, track it inside total count cleanly by matching source count minus discarded
  const discardedCount = current.changeLog.totalSourceRows - (nextVerified.length + remainingExceptions.length);
  if (patch.action === 'discard_duplicate' && wasAmountKnownBefore) {
    nextSourceAmountCents -= target.amountCents;
  }

  const controlTotal = reconcileControlTotal({
    metric: 'order_value_sum',
    sourceCount: current.changeLog.totalSourceRows - discardedCount,
    sourceAmountCents: nextSourceAmountCents,
    validOutputCount: nextVerified.length,
    exceptionCount: remainingExceptions.length,
    outputAmountCents: nextOutputAmountCents,
    excludedValidAmountCents: nextExcludedAmountCents,
    toleranceCents,
  });

  return {
    ...current,
    verifiedRows: nextVerified,
    exceptionRows: remainingExceptions,
    changeLog: {
      ...current.changeLog,
      verifiedCount: nextVerified.length,
      exceptionCount: remainingExceptions.length,
    },
    controlTotal,
    sourceAmountCents: nextSourceAmountCents,
    outputAmountCents: nextOutputAmountCents,
    excludedAmountCents: nextExcludedAmountCents,
    currencyBreakdown: recomputeCurrencyBreakdown(nextVerified, remainingExceptions),
  };
}

/**
 * Batch-resolves open date/amount ambiguities across exception rows using a user-confirmed column dialect.
 */
export function applyColumnDialectToExceptions(
  current: CleanupResult,
  patch: {
    dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy';
    numberLocale?: 'de-DE' | 'en-GB';
  },
  toleranceCents = 0
): CleanupResult {
  const nextVerified = [...current.verifiedRows];
  const nextExceptions: CleanedDataRow[] = [];
  let nextSourceAmountCents = current.sourceAmountCents;

  for (const row of current.exceptionRows) {
    let updatedReasons = [...row.exceptionReasons];
    let updatedIsoDate = row.isoDate;
    let updatedAmountCents = row.amountCents;

    if (patch.dateSlashFormat && updatedReasons.includes('ambiguous_date')) {
      const parsedDate = parseLocaleDate(row.rawDate, {
        hintSlashFormat: patch.dateSlashFormat,
        allowExcelSerial: true,
      });
      if (!parsedDate.ambiguous && parsedDate.isoDate) {
        updatedIsoDate = parsedDate.isoDate;
        updatedReasons = updatedReasons.filter((r) => r !== 'ambiguous_date');
      }
    }

    if (patch.numberLocale && updatedReasons.includes('ambiguous_amount')) {
      const parsedMoney = parseLocaleMoney(row.rawAmount, { hintLocale: patch.numberLocale });
      if (!parsedMoney.ambiguous && parsedMoney.cents !== null) {
        updatedAmountCents = parsedMoney.cents;
        updatedReasons = updatedReasons.filter((r) => r !== 'ambiguous_amount');
        nextSourceAmountCents += updatedAmountCents;
      }
    }

    const updatedRow: CleanedDataRow = {
      ...row,
      isoDate: updatedIsoDate,
      amountCents: updatedAmountCents,
      exceptionReasons: updatedReasons,
      status: updatedReasons.length === 0 ? 'verified' : 'exception',
    };

    if (updatedRow.status === 'verified') {
      nextVerified.push(updatedRow);
    } else {
      nextExceptions.push(updatedRow);
    }
  }

  nextVerified.sort((a, b) => a.sourceRowNumber - b.sourceRowNumber);
  const nextOutputAmountCents = nextVerified.reduce((acc, r) => acc + r.amountCents, 0);
  const nextExcludedAmountCents = nextExceptions.reduce(
    (acc, r) => (r.exceptionReasons.includes('ambiguous_amount') ? acc : acc + r.amountCents),
    0
  );

  const discardedCount = current.changeLog.totalSourceRows - (nextVerified.length + nextExceptions.length);
  const controlTotal = reconcileControlTotal({
    metric: 'order_value_sum',
    sourceCount: current.changeLog.totalSourceRows - discardedCount,
    sourceAmountCents: nextSourceAmountCents,
    validOutputCount: nextVerified.length,
    exceptionCount: nextExceptions.length,
    outputAmountCents: nextOutputAmountCents,
    excludedValidAmountCents: nextExcludedAmountCents,
    toleranceCents,
  });

  return {
    ...current,
    verifiedRows: nextVerified,
    exceptionRows: nextExceptions,
    changeLog: {
      ...current.changeLog,
      verifiedCount: nextVerified.length,
      exceptionCount: nextExceptions.length,
    },
    controlTotal,
    sourceAmountCents: nextSourceAmountCents,
    outputAmountCents: nextOutputAmountCents,
    excludedAmountCents: nextExcludedAmountCents,
    currencyBreakdown: recomputeCurrencyBreakdown(nextVerified, nextExceptions),
  };
}
