import type { CodeListCheck } from '../types';
import type { CodeListData } from './bundleIntegrity';
import type { CanonicalInvoiceModel } from './invoiceExtractor';

export function runCodeListChecks(
  model: CanonicalInvoiceModel,
  codeLists: Record<string, CodeListData>,
  _effectiveProfile: 'XRECHNUNG' | 'EN16931' | null
): CodeListCheck[] {
  const checks: CodeListCheck[] = [];

  const verifyCode = (
    listKey: string,
    suppliedCode: string | undefined,
    businessTerm: string,
    location?: string
  ) => {
    const val = suppliedCode?.trim();
    if (!val) return;
    const list = codeLists[listKey];
    if (!list) return;
    const valid = list.codes.includes(val);
    checks.push({
      suppliedCode: val,
      listName: list.name,
      listId: listKey,
      listVersion: list.version,
      businessTerm,
      location,
      valid,
      allowedAlternatives: !valid ? list.codes.slice(0, 6) : undefined,
    });
  };

  verifyCode('iso4217', model.currencyCode, 'BT-5', 'DocumentCurrencyCode');
  if (model.taxCurrencyCode) {
    verifyCode('iso4217', model.taxCurrencyCode, 'BT-6', 'TaxCurrencyCode');
  }

  verifyCode('iso3166', model.sellerCountryCode, 'BT-40', 'Seller/CountryCode');
  verifyCode('iso3166', model.buyerCountryCode, 'BT-55', 'Buyer/CountryCode');

  verifyCode('eas', model.sellerEndpointScheme, 'BT-34-1', 'Seller/EndpointID@schemeID');
  verifyCode('eas', model.buyerEndpointScheme, 'BT-49-1', 'Buyer/EndpointID@schemeID');

  verifyCode('untdid_1001', model.invoiceTypeCode, 'BT-3', 'TypeCode');
  verifyCode('untdid_4461', model.paymentMeansCode, 'BT-81', 'PaymentMeansCode');

  for (const ts of model.taxSubtotals) {
    verifyCode('untdid_5305', ts.categoryCode, 'BT-118', ts.location);
    if (ts.exemptionReasonCode) {
      verifyCode('vatex', ts.exemptionReasonCode, 'BT-121', ts.location);
    }
  }

  for (const ln of model.lines) {
    verifyCode('unece_rec20_21', ln.unitCode, 'BT-130', ln.location);
    verifyCode('untdid_5305', ln.vatCategoryCode, 'BT-151', ln.location);
    if (checks.length >= 120) break;
  }

  return checks;
}
