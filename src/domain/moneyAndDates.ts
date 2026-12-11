import type { SupportedLocale } from '../config/business';

export type ConfidenceCategory = 'high' | 'confirmation_required' | 'invalid';
export type CurrencyCode = 'EUR' | 'CHF' | 'USD' | 'GBP';

export interface ParsedMoneyResult {
  originalValue: string;
  cents: number | null;
  currency: CurrencyCode;
  currencyExplicit: boolean;
  interpretedValue: string | null;
  detectedLocale: 'de-DE' | 'en-GB' | 'ambiguous' | 'unknown';
  confidence: ConfidenceCategory;
  ambiguous: boolean;
  appliedTransformation: string;
}

export interface ParsedDateResult {
  originalValue: string;
  isoDate: string | null;
  interpretedValue: string | null;
  detectedLocale: 'de-DE' | 'en-GB' | 'iso' | 'ambiguous' | 'unknown';
  confidence: ConfidenceCategory;
  ambiguous: boolean;
  appliedTransformation: string;
}

export interface ColumnDialectProfile {
  dateDominant: 'dd/mm/yyyy' | 'mm/dd/yyyy' | 'de-dot' | 'iso' | 'mixed' | 'unknown';
  dateWitnessCount: number;
  numberDominant: 'de-DE' | 'en-GB' | 'mixed' | 'unknown';
  numberWitnessCount: number;
  dominantCurrency: CurrencyCode;
  hasMixedCurrencies: boolean;
}

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1,
  januar: 1,
  january: 1,
  jänner: 1,
  feb: 2,
  februar: 2,
  february: 2,
  mär: 3,
  mrz: 3,
  maerz: 3,
  märz: 3,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  mai: 5,
  may: 5,
  jun: 6,
  juni: 6,
  june: 6,
  jul: 7,
  juli: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oct: 10,
  oktober: 10,
  october: 10,
  nov: 11,
  november: 11,
  dez: 12,
  dec: 12,
  dezember: 12,
  december: 12,
};

export function addCents(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new Error('Monetary amounts must be integer cents');
  }
  return a + b;
}

export function subtractCents(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b)) {
    throw new Error('Monetary amounts must be integer cents');
  }
  return a - b;
}

export function sumCents(values: readonly number[]): number {
  return values.reduce((acc, v) => addCents(acc, v), 0);
}

export function formatCurrencyCents(
  cents: number,
  locale: SupportedLocale,
  currency: CurrencyCode = 'EUR'
): string {
  const safeCents = cents === 0 ? 0 : cents;
  const units = safeCents / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(units);
}

export function formatInteger(value: number, locale: SupportedLocale): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateLocalized(isoOrDate: string | Date, locale: SupportedLocale): string {
  const date = typeof isoOrDate === 'string' ? parseIsoDateSafe(isoOrDate) : isoOrDate;
  if (!date || Number.isNaN(date.getTime())) {
    return typeof isoOrDate === 'string' ? isoOrDate : '';
  }
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatTimeLocalized(date: Date, locale: SupportedLocale): string {
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

function parseIsoDateSafe(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return new Date(Date.UTC(year, month - 1, day));
  }
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toCentsFromParts(sign: number, wholeDigits: string, fracDigits: string): number {
  const whole = Number.parseInt(wholeDigits || '0', 10);
  if (!fracDigits) {
    const total = whole * 100;
    return sign < 0 ? -total : total;
  }
  // Keep integer euro/CHF/GBP units separate from fractional cents to prevent float drift on large totals
  const fracNum = Number.parseFloat(`0.${fracDigits}`);
  const total = whole * 100 + Math.round(fracNum * 100);
  return sign < 0 ? -total : total;
}

export function detectCurrencyToken(raw: string): { currency: CurrencyCode; explicit: boolean } {
  if (/(?:CHF|SFr\.?|(?:^|[^A-Za-z])Fr\.)/i.test(raw)) return { currency: 'CHF', explicit: true };
  if (/£|(?:^|[^A-Za-z])GBP(?:[^A-Za-z]|$)/i.test(raw)) return { currency: 'GBP', explicit: true };
  if (/\$|(?:^|[^A-Za-z])USD(?:[^A-Za-z]|$)/i.test(raw)) return { currency: 'USD', explicit: true };
  if (/€|(?:^|[^A-Za-z])EUR(?:[^A-Za-z]|$)/i.test(raw)) return { currency: 'EUR', explicit: true };
  return { currency: 'EUR', explicit: false };
}

/**
 * Parses monetary/number strings cleanly without guessing ambiguous patterns such as "1.250" or "1,250".
 * Supports Unicode minus, trailing minus (before or after currency), space thousands, and 1..4 decimals.
 */
export function parseLocaleMoney(
  raw: string,
  options?: { hintLocale?: 'de-DE' | 'en-GB' }
): ParsedMoneyResult {
  const originalValue = raw;
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      originalValue,
      cents: null,
      currency: 'EUR',
      currencyExplicit: false,
      interpretedValue: null,
      detectedLocale: 'unknown',
      confidence: 'invalid',
      ambiguous: false,
      appliedTransformation: 'empty_value',
    };
  }

  const { currency, explicit: currencyExplicit } = detectCurrencyToken(trimmed);

  // Normalise NBSP, thin space, and Unicode minus/en-dash/em-dash
  let rawClean = trimmed
    .replace(/[\u00A0\u202F\u2009]/g, ' ')
    .replace(/[\u2212\u2013\u2014]/g, '-');

  let parenNegative = false;
  if (/^\(.*\)$/.test(rawClean)) {
    parenNegative = true;
    rawClean = rawClean.slice(1, -1).trim();
  }

  // Strip currency symbols/codes anywhere around the number while preserving sign
  const withoutCurrency = rawClean
    .replace(/(?:€|EUR|£|GBP|\$|USD|CHF|SFr\.?|\bFr\.)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Check trailing minus OR leading minus (e.g. "1.250,50- €", "- 1.250,50", "EUR 1.250,50-")
  let workingStr = withoutCurrency;
  let negativeSign = parenNegative;
  if (workingStr.endsWith('-')) {
    negativeSign = true;
    workingStr = workingStr.slice(0, -1).trim();
  }
  if (workingStr.startsWith('-')) {
    negativeSign = true;
    workingStr = workingStr.slice(1).trim();
  } else if (workingStr.startsWith('+')) {
    workingStr = workingStr.slice(1).trim();
  }
  const sign = negativeSign ? -1 : 1;
  let body = workingStr.replace(/\s+/g, ' ').trim();

  // Normalise space thousands separators (e.g. "1 250,50" or "1 250 000" -> "1250,50")
  if (/^\d{1,3}( \d{3})+([.,]\d{1,8})?$/.test(body)) {
    body = body.replace(/ /g, '');
  }

  // Swiss apostrophe thousands (e.g. "1'250.50" or "1’250.50")
  if (/^\d{1,3}(['’]\d{3})+([.,]\d{1,8})?$/.test(body)) {
    body = body.replace(/['’]/g, '');
  }

  // Unambiguous zero-leading 3-8 decimal value (e.g. "0,125" or "0.125" or "0.123456" -> 0 thousands makes no sense)
  if (/^0[.,]\d{3,8}$/.test(body)) {
    const sep = body.charAt(1);
    const frac = body.slice(2);
    const cents = toCentsFromParts(sign, '0', frac);
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: sep === ',' ? 'de-DE' : 'en-GB',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_sub_unit_decimal',
    };
  }

  // Ambiguous single-separator with exactly 3 trailing digits and leading 1..999:
  // e.g. "1.250" or "1,250" (could be 1250 or 1.250) unless an explicit column dialect hint was requested
  if (/^[1-9]\d{0,2}[.,]\d{3}$/.test(body)) {
    if (options?.hintLocale === 'de-DE') {
      const whole = body.includes('.') ? body.replace(/\./g, '') : body.split(',')[0];
      const frac = body.includes(',') ? body.split(',')[1] : '00';
      const cents = toCentsFromParts(sign, whole, frac);
      return {
        originalValue,
        cents,
        currency,
        currencyExplicit,
        interpretedValue: (cents / 100).toFixed(2),
        detectedLocale: 'de-DE',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'resolved_by_de_dialect_hint',
      };
    }
    if (options?.hintLocale === 'en-GB') {
      const whole = body.includes(',') ? body.replace(/,/g, '') : body.split('.')[0];
      const frac = body.includes('.') ? body.split('.')[1] : '00';
      const cents = toCentsFromParts(sign, whole, frac);
      return {
        originalValue,
        cents,
        currency,
        currencyExplicit,
        interpretedValue: (cents / 100).toFixed(2),
        detectedLocale: 'en-GB',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'resolved_by_en_dialect_hint',
      };
    }
    return {
      originalValue,
      cents: null,
      currency,
      currencyExplicit,
      interpretedValue: null,
      detectedLocale: 'ambiguous',
      confidence: 'confirmation_required',
      ambiguous: true,
      appliedTransformation: 'flagged_ambiguous_thousands_or_decimal',
    };
  }

  // German format: optional thousands dots + comma decimal (1..8 decimals): e.g. 1.250,50 | 0,2885 | 7,453044
  if (/^\d{1,3}(\.\d{3})*,\d{1,8}$/.test(body) || /^\d+,\d{1,8}$/.test(body)) {
    const [wholePart, fracPart] = body.split(',');
    const cleanWhole = wholePart.replace(/\./g, '');
    const cents = toCentsFromParts(sign, cleanWhole, fracPart);
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: 'de-DE',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_de_DE_decimal_comma',
    };
  }

  // English/international format: optional thousands commas + dot decimal (1..8 decimals): e.g. 1,250.50 | 7.453044
  if (/^\d{1,3}(,\d{3})*\.\d{1,8}$/.test(body) || /^\d+\.\d{1,8}$/.test(body)) {
    const [wholePart, fracPart] = body.split('.');
    const cleanWhole = wholePart.replace(/,/g, '');
    const cents = toCentsFromParts(sign, cleanWhole, fracPart);
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: 'en-GB',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_en_GB_decimal_dot',
    };
  }

  // Pure integer (no separator): e.g. 1250
  if (/^\d+$/.test(body)) {
    const cents = toCentsFromParts(sign, body, '00');
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: 'unknown',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_plain_integer',
    };
  }

  // Multiple thousands groups with no decimal (e.g. 1.250.000 or 1,250,000)
  if (/^\d{1,3}(\.\d{3}){2,}$/.test(body)) {
    const cents = toCentsFromParts(sign, body.replace(/\./g, ''), '00');
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: 'de-DE',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_de_DE_thousands_only',
    };
  }
  if (/^\d{1,3}(,\d{3}){2,}$/.test(body)) {
    const cents = toCentsFromParts(sign, body.replace(/,/g, ''), '00');
    return {
      originalValue,
      cents,
      currency,
      currencyExplicit,
      interpretedValue: (cents / 100).toFixed(2),
      detectedLocale: 'en-GB',
      confidence: 'high',
      ambiguous: false,
      appliedTransformation: 'parsed_en_GB_thousands_only',
    };
  }

  return {
    originalValue,
    cents: null,
    currency,
    currencyExplicit,
    interpretedValue: null,
    detectedLocale: 'unknown',
    confidence: 'confirmation_required',
    ambiguous: true,
    appliedTransformation: 'unrecognised_number_format',
  };
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}

function formatIso(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Converts an Excel 1900-epoch serial day number (e.g. 46352) cleanly into YYYY-MM-DD.
 */
export function parseExcelSerialDate(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 25569 || serial > 73050) return null;
  const wholeDays = Math.floor(serial);
  // Excel treats 1900 as a leap year (offset 25569 days from 1970-01-01)
  const utcMs = (wholeDays - 25569) * 86400 * 1000;
  const dt = new Date(utcMs);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 10);
}

/**
 * Parses ISO, German (DD.MM.YYYY / timestamps / German month names / DD.MM.YY), YYYYMMDD, and UK slash dates.
 * Flags ambiguous values such as "01/02/2026" or "10.11.12" for confirmation instead of guessing unless hintSlashFormat is provided.
 */
export function parseLocaleDate(
  raw: string,
  options?: { hintSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; allowExcelSerial?: boolean }
): ParsedDateResult {
  const originalValue = raw;
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      originalValue,
      isoDate: null,
      interpretedValue: null,
      detectedLocale: 'unknown',
      confidence: 'invalid',
      ambiguous: false,
      appliedTransformation: 'empty_value',
    };
  }

  // Optional Excel serial date when explicitly enabled by date-mapped column context
  if (options?.allowExcelSerial && /^\d{5}(?:\.\d+)?$/.test(trimmed)) {
    const isoSerial = parseExcelSerialDate(Number(trimmed));
    if (isoSerial) {
      return {
        originalValue,
        isoDate: isoSerial,
        interpretedValue: isoSerial,
        detectedLocale: 'iso',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_excel_serial_date',
      };
    }
  }

  // ISO: YYYY-MM-DD or YYYY/MM/DD or ISO timestamp (YYYY-MM-DDTHH:mm... / Shopify "2026-11-03 14:22:10 +0100")
  const isoMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ]\d{1,2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:\s*(?:Z|[+-]\d{2}:?\d{2}|UTC|GMT|CET|CEST|MEZ|MESZ|PST|PDT|EST|EDT))?)?$/i.exec(
    trimmed
  );
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (isValidCalendarDate(year, month, day)) {
      const isoDate = formatIso(year, month, day);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'iso',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'validated_iso_date',
      };
    }
  }

  // Compact YYYYMMDD (common in DATEV / banking exports)
  const compactIso = /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed);
  if (compactIso) {
    const year = Number(compactIso[1]);
    const month = Number(compactIso[2]);
    const day = Number(compactIso[3]);
    if (year >= 1990 && year <= 2099 && isValidCalendarDate(year, month, day)) {
      const isoDate = formatIso(year, month, day);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'iso',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_compact_yyyymmdd',
      };
    }
  }

  // German/English Month Names: "26. Nov 2026", "26. November 2026", "26. Mär. 2026", "Nov 26, 2026 10:15:30 AM PST"
  const deNamedMatch = /^(\d{1,2})\.?\s+([A-Za-zÄÖÜäöüß]+)\.?\s+(\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:AM|PM|Uhr))?(?:\s*(?:UTC|GMT|CET|CEST|MEZ|MESZ|PST|PDT|EST|EDT))?)?$/i.exec(trimmed);
  if (deNamedMatch) {
    const day = Number(deNamedMatch[1]);
    const monthKey = deNamedMatch[2].toLowerCase();
    const month = MONTH_NAME_MAP[monthKey];
    const year = Number(deNamedMatch[3]);
    if (month && isValidCalendarDate(year, month, day)) {
      const isoDate = formatIso(year, month, day);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'de-DE',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_named_month_date',
      };
    }
  }
  const enNamedMatch = /^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:AM|PM))?(?:\s*(?:UTC|GMT|CET|CEST|MEZ|MESZ|PST|PDT|EST|EDT))?)?$/i.exec(trimmed);
  if (enNamedMatch) {
    const month = MONTH_NAME_MAP[enNamedMatch[1].toLowerCase()];
    const day = Number(enNamedMatch[2]);
    const year = Number(enNamedMatch[3]);
    if (month && isValidCalendarDate(year, month, day)) {
      const isoDate = formatIso(year, month, day);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'en-GB',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_en_named_month_date',
      };
    }
  }

  // Strip optional trailing time & timezone component on dot/slash dates (e.g. "26.11.2026 14:32:00 UTC" or "26/11/2026 08:15")
  const dateOnly = trimmed
    .replace(/\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*(?:AM|PM|Uhr))?(?:\s*(?:UTC|GMT|CET|CEST|MEZ|MESZ|PST|PDT|EST|EDT))?$/i, '')
    .trim();

  // Dot-separated: D.M.YYYY or DD.MM.YYYY or DD.MM.YY
  const dotMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(dateOnly);
  if (dotMatch) {
    const p1 = Number(dotMatch[1]);
    const p2 = Number(dotMatch[2]);
    const yearRaw = dotMatch[3];

    // 2-digit year where all 3 segments <= 12 (e.g. 10.11.12) is ambiguous unless resolved explicitly!
    if (yearRaw.length === 2 && p1 <= 12 && p2 <= 12 && Number(yearRaw) <= 12) {
      return {
        originalValue,
        isoDate: null,
        interpretedValue: null,
        detectedLocale: 'ambiguous',
        confidence: 'confirmation_required',
        ambiguous: true,
        appliedTransformation: 'flagged_ambiguous_short_year_dot_date',
      };
    }

    const year = yearRaw.length === 2 ? 2000 + Number(yearRaw) : Number(yearRaw);
    if (isValidCalendarDate(year, p2, p1)) {
      const isoDate = formatIso(year, p2, p1);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'de-DE',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: yearRaw.length === 2 ? 'parsed_de_DE_short_year' : 'parsed_de_DE_dot_date',
      };
    }
  }

  // Slash-separated: DD/MM/YYYY vs MM/DD/YYYY (also supports DD-MM-YYYY)
  const slashMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(dateOnly);
  if (slashMatch) {
    const first = Number(slashMatch[1]);
    const second = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);

    if (first <= 12 && second <= 12 && first !== second) {
      if (options?.hintSlashFormat === 'dd/mm/yyyy' && isValidCalendarDate(year, second, first)) {
        const isoDate = formatIso(year, second, first);
        return {
          originalValue,
          isoDate,
          interpretedValue: isoDate,
          detectedLocale: 'en-GB',
          confidence: 'high',
          ambiguous: false,
          appliedTransformation: 'resolved_slash_dd_mm_yyyy_by_hint',
        };
      }
      if (options?.hintSlashFormat === 'mm/dd/yyyy' && isValidCalendarDate(year, first, second)) {
        const isoDate = formatIso(year, first, second);
        return {
          originalValue,
          isoDate,
          interpretedValue: isoDate,
          detectedLocale: 'en-GB',
          confidence: 'high',
          ambiguous: false,
          appliedTransformation: 'resolved_slash_mm_dd_yyyy_by_hint',
        };
      }
      return {
        originalValue,
        isoDate: null,
        interpretedValue: null,
        detectedLocale: 'ambiguous',
        confidence: 'confirmation_required',
        ambiguous: true,
        appliedTransformation: 'flagged_ambiguous_slash_date_day_month',
      };
    }

    if (first > 12 && second <= 12 && isValidCalendarDate(year, second, first)) {
      const isoDate = formatIso(year, second, first);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'en-GB',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_en_GB_slash_date',
      };
    }

    if (first <= 12 && second > 12 && isValidCalendarDate(year, first, second)) {
      const isoDate = formatIso(year, first, second);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'en-GB',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_mm_dd_yyyy_slash_date',
      };
    }

    if (first === second && isValidCalendarDate(year, second, first)) {
      const isoDate = formatIso(year, second, first);
      return {
        originalValue,
        isoDate,
        interpretedValue: isoDate,
        detectedLocale: 'en-GB',
        confidence: 'high',
        ambiguous: false,
        appliedTransformation: 'parsed_symmetric_slash_date',
      };
    }
  }

  return {
    originalValue,
    isoDate: null,
    interpretedValue: null,
    detectedLocale: 'unknown',
    confidence: 'confirmation_required',
    ambiguous: true,
    appliedTransformation: 'unrecognised_date_format',
  };
}

/**
 * Computes statistical column dialect profile across all raw values in a column
 * without altering strict individual-cell parsing unless user confirms batch dialect resolution.
 */
export function inferColumnDialects(
  rawDates: readonly string[],
  rawAmounts: readonly string[]
): ColumnDialectProfile {
  let ddMm = 0;
  let mmDd = 0;
  let deDot = 0;
  let iso = 0;

  for (const val of rawDates) {
    const res = parseLocaleDate(val);
    if (res.ambiguous || !res.isoDate) continue;
    if (res.appliedTransformation === 'parsed_en_GB_slash_date') ddMm += 1;
    else if (res.appliedTransformation === 'parsed_mm_dd_yyyy_slash_date') mmDd += 1;
    else if (res.detectedLocale === 'de-DE') deDot += 1;
    else if (res.detectedLocale === 'iso') iso += 1;
  }

  let dateDominant: ColumnDialectProfile['dateDominant'] = 'unknown';
  const dateWitnessCount = ddMm + mmDd + deDot + iso;
  if (ddMm > 0 && mmDd === 0) dateDominant = 'dd/mm/yyyy';
  else if (mmDd > 0 && ddMm === 0) dateDominant = 'mm/dd/yyyy';
  else if (ddMm > 0 && mmDd > 0) dateDominant = 'mixed';
  else if (deDot > 0 && iso === 0) dateDominant = 'de-dot';
  else if (iso > 0 && deDot === 0) dateDominant = 'iso';
  else if (dateWitnessCount > 0) dateDominant = 'mixed';

  let deNum = 0;
  let enNum = 0;
  const seenCurrencies = new Set<CurrencyCode>();
  let explicitCurrencyCount = 0;

  for (const val of rawAmounts) {
    const res = parseLocaleMoney(val);
    if (res.currencyExplicit) {
      seenCurrencies.add(res.currency);
      explicitCurrencyCount += 1;
    }
    if (res.ambiguous || res.cents === null) continue;
    if (res.detectedLocale === 'de-DE') deNum += 1;
    else if (res.detectedLocale === 'en-GB') enNum += 1;
  }

  const numberWitnessCount = deNum + enNum;
  let numberDominant: ColumnDialectProfile['numberDominant'] = 'unknown';
  if (deNum > 0 && enNum === 0) numberDominant = 'de-DE';
  else if (enNum > 0 && deNum === 0) numberDominant = 'en-GB';
  else if (deNum > 0 && enNum > 0) {
    numberDominant = deNum >= enNum * 4 ? 'de-DE' : enNum >= deNum * 4 ? 'en-GB' : 'mixed';
  }

  const dominantCurrency: CurrencyCode =
    seenCurrencies.size === 1 ? Array.from(seenCurrencies)[0] : 'EUR';
  const hasMixedCurrencies = seenCurrencies.size > 1 || (seenCurrencies.size === 1 && explicitCurrencyCount > 0 && !seenCurrencies.has('EUR'));

  return {
    dateDominant,
    dateWitnessCount,
    numberDominant,
    numberWitnessCount,
    dominantCurrency,
    hasMixedCurrencies: seenCurrencies.size > 1,
  };
}
