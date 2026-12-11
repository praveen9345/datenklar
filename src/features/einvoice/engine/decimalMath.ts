import Decimal from 'decimal.js';
import type { MoneyValue } from '../types';

Decimal.set({ precision: 34, rounding: Decimal.ROUND_HALF_UP });

export { Decimal };

export const ZERO = new Decimal(0);

export function dec(value: string | number | Decimal): Decimal {
  return value instanceof Decimal ? value : new Decimal(value);
}

export function addDec(a: Decimal, b: Decimal): Decimal {
  return a.plus(b);
}

export function subDec(a: Decimal, b: Decimal): Decimal {
  return a.minus(b);
}

export function mulDec(a: Decimal, b: Decimal): Decimal {
  return a.times(b);
}

export function divDec(a: Decimal, b: Decimal): Decimal {
  return a.dividedBy(b);
}

export function sumDec(values: Decimal[]): Decimal {
  let acc = ZERO;
  for (const v of values) {
    acc = acc.plus(v);
  }
  return acc;
}

export function absDiff(a: Decimal, b: Decimal): Decimal {
  return a.minus(b).abs();
}

export function roundHalfUp(value: Decimal, decimalPlaces = 2): Decimal {
  return value.toDecimalPlaces(decimalPlaces, Decimal.ROUND_HALF_UP);
}

export function formatFixed2(value: Decimal): string {
  return roundHalfUp(value, 2).toFixed(2);
}

export function withinTolerance(a: Decimal, b: Decimal, tolerance: Decimal): boolean {
  return absDiff(a, b).lte(tolerance);
}

export function isValidXmlDecimalLexical(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed);
}

export type ParsedMoneyResult =
  | {
      ok: true;
      decimal: Decimal;
      value: MoneyValue;
    }
  | {
      ok: false;
      reason: 'MISSING' | 'INVALID_DECIMAL_LEXICAL';
      originalLexical: string;
    };

export function parseMoneyValue(
  rawLexical: string | undefined,
  currency: string,
  businessTerm: string,
  location: string
): ParsedMoneyResult {
  if (rawLexical === undefined) {
    return { ok: false, reason: 'MISSING', originalLexical: '' };
  }
  const trimmed = rawLexical.trim();
  if (trimmed === '') {
    return { ok: false, reason: 'MISSING', originalLexical: rawLexical };
  }
  if (!isValidXmlDecimalLexical(trimmed)) {
    return {
      ok: false,
      reason: 'INVALID_DECIMAL_LEXICAL',
      originalLexical: rawLexical,
    };
  }
  try {
    const d = new Decimal(trimmed);
    const dotIdx = trimmed.indexOf('.');
    const scale = dotIdx >= 0 ? trimmed.length - dotIdx - 1 : 0;
    return {
      ok: true,
      decimal: d,
      value: {
        originalLexical: trimmed,
        normalizedDecimal: d.toFixed(),
        currency,
        scale,
        businessTerm,
        location,
      },
    };
  } catch {
    return {
      ok: false,
      reason: 'INVALID_DECIMAL_LEXICAL',
      originalLexical: rawLexical,
    };
  }
}
