import type { ArithmeticCheck, EInvoiceLocale, RuleFinding } from '../types';
import {
  Decimal,
  ZERO,
  absDiff,
  addDec,
  dec,
  divDec,
  formatFixed2,
  mulDec,
  parseMoneyValue,
  roundHalfUp,
  subDec,
  sumDec,
  withinTolerance,
} from './decimalMath';
import type { CanonicalInvoiceModel } from './invoiceExtractor';

export interface ArithmeticReconciliationResult {
  checks: ArithmeticCheck[];
  lexicalErrors: RuleFinding[];
  allTotalsReconcile: boolean;
}

export function reconcileInvoiceArithmetic(
  model: CanonicalInvoiceModel,
  locale: EInvoiceLocale
): ArithmeticReconciliationResult {
  const checks: ArithmeticCheck[] = [];
  const lexicalErrors: RuleFinding[] = [];
  const currency = model.currencyCode || 'EUR';

  const recordLexicalError = (bt: string, location: string, raw: string) => {
    lexicalErrors.push({
      ruleId: 'TK-DECIMAL-LEXICAL',
      source: 'TABKLAR',
      severity: 'error',
      message:
        locale === 'de-DE'
          ? `Ungültige maschinenlesbare Dezimalschreibweise in ${bt}: "${raw.trim()}"`
          : `Invalid machine-readable decimal lexical syntax in ${bt}: "${raw.trim()}"`,
      location,
      businessTerms: [bt],
      suppliedValue: raw.trim(),
      expectedCondition: 'Strict XML xs:decimal (e.g. 1234.56)',
      official: false,
    });
  };

  // 1. Reconcile each invoice line net amount & accumulate sum(BT-131)
  const parsedLineTotals: Decimal[] = [];
  for (const line of model.lines) {
    const lineExtRes = parseMoneyValue(
      line.lineExtensionAmountLexical,
      currency,
      'BT-131',
      `${line.location}/LineExtensionAmount`
    );
    if (!lineExtRes.ok) {
      if (lineExtRes.reason === 'INVALID_DECIMAL_LEXICAL') {
        recordLexicalError('BT-131', `${line.location}/LineExtensionAmount`, lineExtRes.originalLexical);
      }
      continue;
    }
    parsedLineTotals.push(lineExtRes.decimal);

    // Recalculate line allowances (BT-136) and charges (BT-141)
    const lineAllowances: Decimal[] = [];
    const lineCharges: Decimal[] = [];
    for (const ac of line.allowancesCharges) {
      const bt = ac.chargeIndicator ? 'BT-141' : 'BT-136';
      const amtRes = parseMoneyValue(ac.amountLexical, currency, bt, ac.location);
      if (!amtRes.ok) {
        if (amtRes.reason === 'INVALID_DECIMAL_LEXICAL') {
          recordLexicalError(bt, ac.location, amtRes.originalLexical);
        }
        continue;
      }
      if (ac.chargeIndicator) {
        lineCharges.push(amtRes.decimal);
      } else {
        lineAllowances.push(amtRes.decimal);
      }
    }

    const qtyRes = parseMoneyValue(line.quantityLexical, '', 'BT-129', line.location);
    if (!qtyRes.ok && qtyRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-129', `${line.location}/Quantity`, qtyRes.originalLexical);
    }
    const priceRes = parseMoneyValue(line.priceAmountLexical, currency, 'BT-146', line.location);
    if (!priceRes.ok && priceRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-146', `${line.location}/PriceAmount`, priceRes.originalLexical);
    }
    const baseQtyRes = line.baseQuantityLexical
      ? parseMoneyValue(line.baseQuantityLexical, '', 'BT-149', line.location)
      : null;
    if (baseQtyRes && !baseQtyRes.ok && baseQtyRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-149', `${line.location}/BaseQuantity`, baseQtyRes.originalLexical);
    }

    if (qtyRes.ok && priceRes.ok) {
      const baseQty = baseQtyRes && baseQtyRes.ok && !baseQtyRes.decimal.isZero()
        ? baseQtyRes.decimal
        : dec(1);
      const grossLine = mulDec(divDec(qtyRes.decimal, baseQty), priceRes.decimal);
      const calcLineNet = roundHalfUp(
        addDec(subDec(grossLine, sumDec(lineAllowances)), sumDec(lineCharges)),
        2
      );
      const diff = absDiff(lineExtRes.decimal, calcLineNet);
      const tol = dec('0.02');
      checks.push({
        checkId: `LINE-${line.lineId || checks.length + 1}`,
        businessTerm: 'BT-131',
        labelKey: 'einvoiceValidation:arithmetic.lineNet',
        supplied: formatFixed2(lineExtRes.decimal),
        calculated: formatFixed2(calcLineNet),
        difference: diff.toFixed(2),
        currency,
        tolerance: '0.02',
        passed: diff.lte(tol),
        relatedRuleIds: ['BT-131', 'BT-129', 'BT-146', 'BT-149'],
      });
    }
  }

  // 2. Document allowances (BT-92 -> BT-107) and charges (BT-99 -> BT-108)
  const docAllowances: Decimal[] = [];
  const docCharges: Decimal[] = [];
  for (const ac of model.documentAllowancesCharges) {
    const bt = ac.chargeIndicator ? 'BT-99' : 'BT-92';
    const res = parseMoneyValue(ac.amountLexical, currency, bt, ac.location);
    if (!res.ok) {
      if (res.reason === 'INVALID_DECIMAL_LEXICAL') {
        recordLexicalError(bt, ac.location, res.originalLexical);
      }
      continue;
    }
    if (ac.chargeIndicator) docCharges.push(res.decimal);
    else docAllowances.push(res.decimal);
  }

  const sumLines = roundHalfUp(sumDec(parsedLineTotals), 2);
  const sumAllowances = roundHalfUp(sumDec(docAllowances), 2);
  const sumCharges = roundHalfUp(sumDec(docCharges), 2);

  // BT-106 = sum(BT-131) [BR-CO-10, tolerance 0.00]
  const lineExtTotalRes = parseMoneyValue(model.lineExtensionTotalLexical, currency, 'BT-106', 'LegalMonetaryTotal');
  if (lineExtTotalRes.ok) {
    const diff = absDiff(lineExtTotalRes.decimal, sumLines);
    checks.push({
      checkId: 'BR-CO-10',
      businessTerm: 'BT-106',
      labelKey: 'einvoiceValidation:arithmetic.lineExtensionTotal',
      supplied: formatFixed2(lineExtTotalRes.decimal),
      calculated: formatFixed2(sumLines),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(lineExtTotalRes.decimal, sumLines, ZERO),
      relatedRuleIds: ['BR-CO-10'],
    });
  } else if (lineExtTotalRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-106', 'LegalMonetaryTotal/LineExtensionAmount', lineExtTotalRes.originalLexical);
  }

  // BT-107 = sum(BT-92) [BR-CO-11, tolerance 0.00]
  const allowanceTotRes = parseMoneyValue(model.allowanceTotalLexical, currency, 'BT-107', 'LegalMonetaryTotal');
  if (allowanceTotRes.ok) {
    const diff = absDiff(allowanceTotRes.decimal, sumAllowances);
    checks.push({
      checkId: 'BR-CO-11',
      businessTerm: 'BT-107',
      labelKey: 'einvoiceValidation:arithmetic.allowanceTotal',
      supplied: formatFixed2(allowanceTotRes.decimal),
      calculated: formatFixed2(sumAllowances),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(allowanceTotRes.decimal, sumAllowances, ZERO),
      relatedRuleIds: ['BR-CO-11'],
    });
  } else if (allowanceTotRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-107', 'LegalMonetaryTotal/AllowanceTotalAmount', allowanceTotRes.originalLexical);
  }

  // BT-108 = sum(BT-99) [BR-CO-12, tolerance 0.00]
  const chargeTotRes = parseMoneyValue(model.chargeTotalLexical, currency, 'BT-108', 'LegalMonetaryTotal');
  if (chargeTotRes.ok) {
    const diff = absDiff(chargeTotRes.decimal, sumCharges);
    checks.push({
      checkId: 'BR-CO-12',
      businessTerm: 'BT-108',
      labelKey: 'einvoiceValidation:arithmetic.chargeTotal',
      supplied: formatFixed2(chargeTotRes.decimal),
      calculated: formatFixed2(sumCharges),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(chargeTotRes.decimal, sumCharges, ZERO),
      relatedRuleIds: ['BR-CO-12'],
    });
  } else if (chargeTotRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-108', 'LegalMonetaryTotal/ChargeTotalAmount', chargeTotRes.originalLexical);
  }

  // BT-109 = BT-106 + BT-108 - BT-107 [BR-CO-13, tolerance 0.00]
  const taxExclRes = parseMoneyValue(model.taxExclusiveAmountLexical, currency, 'BT-109', 'LegalMonetaryTotal');
  if (taxExclRes.ok && lineExtTotalRes.ok) {
    const allowanceVal = allowanceTotRes.ok ? allowanceTotRes.decimal : ZERO;
    const chargeVal = chargeTotRes.ok ? chargeTotRes.decimal : ZERO;
    const calcTaxExcl = roundHalfUp(subDec(addDec(lineExtTotalRes.decimal, chargeVal), allowanceVal), 2);
    const diff = absDiff(taxExclRes.decimal, calcTaxExcl);
    checks.push({
      checkId: 'BR-CO-13',
      businessTerm: 'BT-109',
      labelKey: 'einvoiceValidation:arithmetic.taxExclusiveAmount',
      supplied: formatFixed2(taxExclRes.decimal),
      calculated: formatFixed2(calcTaxExcl),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(taxExclRes.decimal, calcTaxExcl, ZERO),
      relatedRuleIds: ['BR-CO-13'],
    });
  } else if (!taxExclRes.ok && taxExclRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-109', 'LegalMonetaryTotal/TaxExclusiveAmount', taxExclRes.originalLexical);
  }

  // VAT breakdown checks (BT-116 vs lines/allowances/charges, BT-117 vs BT-116 * rate/100) & BT-110
  const vatTaxAmounts: Decimal[] = [];
  for (let i = 0; i < model.taxSubtotals.length; i++) {
    const ts = model.taxSubtotals[i];
    const taxableRes = parseMoneyValue(ts.taxableAmountLexical, currency, 'BT-116', ts.location);
    const taxAmtRes = parseMoneyValue(ts.taxAmountLexical, currency, 'BT-117', ts.location);
    const rateRes = ts.ratePercentLexical
      ? parseMoneyValue(ts.ratePercentLexical, '', 'BT-119', ts.location)
      : null;

    if (!taxableRes.ok && taxableRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-116', ts.location, taxableRes.originalLexical);
    }
    if (!taxAmtRes.ok && taxAmtRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-117', ts.location, taxAmtRes.originalLexical);
    }
    if (rateRes && !rateRes.ok && rateRes.reason === 'INVALID_DECIMAL_LEXICAL') {
      recordLexicalError('BT-119', `${ts.location}/Percent`, rateRes.originalLexical);
    }

    if (taxAmtRes.ok) {
      vatTaxAmounts.push(taxAmtRes.decimal);
    }

    const cat = (ts.categoryCode || '').trim();
    const rate = rateRes && rateRes.ok ? rateRes.decimal : ZERO;

    if (taxableRes.ok) {
      // Check VAT taxable amount matches matching lines + doc charges - doc allowances
      const matchingLineNets = model.lines
        .filter((l) => {
          const lc = (l.vatCategoryCode || '').trim();
          if (lc !== cat) return false;
          if (!rateRes || !rateRes.ok) return true;
          const lr = l.vatRatePercent ? parseMoneyValue(l.vatRatePercent, '', 'BT-152', l.location) : null;
          return !lr || !lr.ok || lr.decimal.eq(rate);
        })
        .map((l) => parseMoneyValue(l.lineExtensionAmountLexical, currency, 'BT-131', l.location))
        .filter((r): r is Extract<typeof r, { ok: true }> => r.ok)
        .map((r) => r.decimal);

      const matchingDocAllowances = model.documentAllowancesCharges
        .filter((ac) => {
          if (ac.chargeIndicator) return false;
          if ((ac.vatCategoryCode || '').trim() !== cat) return false;
          if (!rateRes || !rateRes.ok) return true;
          const ar = ac.vatRatePercent ? parseMoneyValue(ac.vatRatePercent, '', 'BT-96', ac.location) : null;
          return !ar || !ar.ok || ar.decimal.eq(rate);
        })
        .map((ac) => parseMoneyValue(ac.amountLexical, currency, 'BT-92', ac.location))
        .filter((r): r is Extract<typeof r, { ok: true }> => r.ok)
        .map((r) => r.decimal);

      const matchingDocCharges = model.documentAllowancesCharges
        .filter((ac) => {
          if (!ac.chargeIndicator) return false;
          if ((ac.vatCategoryCode || '').trim() !== cat) return false;
          if (!rateRes || !rateRes.ok) return true;
          const ar = ac.vatRatePercent ? parseMoneyValue(ac.vatRatePercent, '', 'BT-103', ac.location) : null;
          return !ar || !ar.ok || ar.decimal.eq(rate);
        })
        .map((ac) => parseMoneyValue(ac.amountLexical, currency, 'BT-99', ac.location))
        .filter((r): r is Extract<typeof r, { ok: true }> => r.ok)
        .map((r) => r.decimal);

      const expectedTaxable = roundHalfUp(
        subDec(addDec(sumDec(matchingLineNets), sumDec(matchingDocCharges)), sumDec(matchingDocAllowances)),
        2
      );
      const diffTaxable = absDiff(taxableRes.decimal, expectedTaxable);
      const usesOneUnitTol = ['S', 'AA', 'L', 'M'].includes(cat);
      const taxableTol = usesOneUnitTol ? dec('0.99') : ZERO;
      checks.push({
        checkId: `VAT-TAXABLE-${i + 1}-${cat || 'NA'}`,
        businessTerm: 'BT-116',
        labelKey: 'einvoiceValidation:arithmetic.vatCategoryTaxable',
        supplied: formatFixed2(taxableRes.decimal),
        calculated: formatFixed2(expectedTaxable),
        difference: diffTaxable.toFixed(2),
        currency,
        tolerance: usesOneUnitTol ? '< 1.00' : '0.00',
        passed: usesOneUnitTol ? diffTaxable.lt(dec(1)) : diffTaxable.lte(taxableTol),
        relatedRuleIds: cat === 'S' ? ['BR-S-08'] : [`BR-${cat || 'S'}-08`],
      });
    }

    if (taxableRes.ok && taxAmtRes.ok) {
      const calcVat = roundHalfUp(mulDec(taxableRes.decimal, divDec(rate, dec(100))), 2);
      const diffVat = absDiff(taxAmtRes.decimal, calcVat);
      // EN 16931 BR-CO-17: abs(TaxAmount) within < 1 of rounded taxable * rate/100; if rate is 0 then rounded must be 0
      const passed = rate.isZero()
        ? roundHalfUp(taxAmtRes.decimal, 0).isZero()
        : diffVat.lt(dec(1));
      checks.push({
        checkId: `BR-CO-17-${i + 1}-${cat || 'NA'}`,
        businessTerm: 'BT-117',
        labelKey: 'einvoiceValidation:arithmetic.vatCategoryTax',
        supplied: formatFixed2(taxAmtRes.decimal),
        calculated: formatFixed2(calcVat),
        difference: diffVat.toFixed(2),
        currency,
        tolerance: rate.isZero() ? '0.00' : '< 1.00',
        passed,
        relatedRuleIds: ['BR-CO-17'],
      });
    }
  }

  // BT-110 = sum(BT-117) [BR-CO-14, tolerance 0.00]
  const taxTotalRes = parseMoneyValue(model.taxTotalAmountLexical, currency, 'BT-110', 'TaxTotal');
  if (taxTotalRes.ok && model.taxSubtotals.length > 0) {
    const sumTax = roundHalfUp(sumDec(vatTaxAmounts), 2);
    const diff = absDiff(taxTotalRes.decimal, sumTax);
    checks.push({
      checkId: 'BR-CO-14',
      businessTerm: 'BT-110',
      labelKey: 'einvoiceValidation:arithmetic.taxTotal',
      supplied: formatFixed2(taxTotalRes.decimal),
      calculated: formatFixed2(sumTax),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(taxTotalRes.decimal, sumTax, ZERO),
      relatedRuleIds: ['BR-CO-14'],
    });
  } else if (!taxTotalRes.ok && taxTotalRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-110', 'TaxTotal/TaxAmount', taxTotalRes.originalLexical);
  }

  // BT-112 = BT-109 + BT-110 [BR-CO-15, tolerance 0.00]
  const taxInclRes = parseMoneyValue(model.taxInclusiveAmountLexical, currency, 'BT-112', 'LegalMonetaryTotal');
  if (taxInclRes.ok && taxExclRes.ok && taxTotalRes.ok) {
    const calcTaxIncl = roundHalfUp(addDec(taxExclRes.decimal, taxTotalRes.decimal), 2);
    const diff = absDiff(taxInclRes.decimal, calcTaxIncl);
    checks.push({
      checkId: 'BR-CO-15',
      businessTerm: 'BT-112',
      labelKey: 'einvoiceValidation:arithmetic.taxInclusiveAmount',
      supplied: formatFixed2(taxInclRes.decimal),
      calculated: formatFixed2(calcTaxIncl),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(taxInclRes.decimal, calcTaxIncl, ZERO),
      relatedRuleIds: ['BR-CO-15'],
    });
  } else if (!taxInclRes.ok && taxInclRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-112', 'LegalMonetaryTotal/TaxInclusiveAmount', taxInclRes.originalLexical);
  }

  // BT-115 = BT-112 - BT-113 + BT-114 [BR-CO-16, tolerance 0.00]
  const prepaidRes = parseMoneyValue(model.prepaidAmountLexical, currency, 'BT-113', 'LegalMonetaryTotal');
  const roundingRes = parseMoneyValue(model.payableRoundingLexical, currency, 'BT-114', 'LegalMonetaryTotal');
  const payableRes = parseMoneyValue(model.payableAmountLexical, currency, 'BT-115', 'LegalMonetaryTotal');

  if (!prepaidRes.ok && prepaidRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-113', 'LegalMonetaryTotal/PrepaidAmount', prepaidRes.originalLexical);
  }
  if (!roundingRes.ok && roundingRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-114', 'LegalMonetaryTotal/PayableRoundingAmount', roundingRes.originalLexical);
  }
  if (payableRes.ok && taxInclRes.ok) {
    const prepaid = prepaidRes.ok ? prepaidRes.decimal : ZERO;
    const rounding = roundingRes.ok ? roundingRes.decimal : ZERO;
    const calcPayable = roundHalfUp(addDec(subDec(taxInclRes.decimal, prepaid), rounding), 2);
    const diff = absDiff(payableRes.decimal, calcPayable);
    checks.push({
      checkId: 'BR-CO-16',
      businessTerm: 'BT-115',
      labelKey: 'einvoiceValidation:arithmetic.payableAmount',
      supplied: formatFixed2(payableRes.decimal),
      calculated: formatFixed2(calcPayable),
      difference: diff.toFixed(2),
      currency,
      tolerance: '0.00',
      passed: withinTolerance(payableRes.decimal, calcPayable, ZERO),
      relatedRuleIds: ['BR-CO-16'],
    });
  } else if (!payableRes.ok && payableRes.reason === 'INVALID_DECIMAL_LEXICAL') {
    recordLexicalError('BT-115', 'LegalMonetaryTotal/PayableAmount', payableRes.originalLexical);
  }

  // Exclude per-line tolerance advisories from strict header failure unless line mismatch fails summary;
  // header checks BR-CO-10..16 + lexical errors determine total reconciliation cleanly.
  const headerChecks = checks.filter((c) => !c.checkId.startsWith('LINE-'));
  const allTotalsReconcile =
    lexicalErrors.length === 0 && headerChecks.every((c) => c.passed);

  return {
    checks,
    lexicalErrors,
    allTotalsReconcile,
  };
}
