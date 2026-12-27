import type { Document as XmlDocument, Element as XmlElement } from '@xmldom/xmldom';
import type {
  DetectedInvoiceFormat,
  ExtractedInvoiceData,
  LineSummary,
  TaxBreakdownSummary,
} from '../types';
import { CII_RAM_NS, CII_RSM_NS, UBL_CAC_NS, UBL_CBC_NS } from './formatDetector';

export interface CanonicalAllowanceCharge {
  chargeIndicator: boolean;
  amountLexical?: string;
  reasonCode?: string;
  vatCategoryCode?: string;
  vatRatePercent?: string;
  location: string;
}

export interface CanonicalTaxSubtotal {
  taxableAmountLexical?: string;
  taxAmountLexical?: string;
  categoryCode?: string;
  ratePercentLexical?: string;
  exemptionReasonCode?: string;
  exemptionReasonText?: string;
  location: string;
}

export interface CanonicalInvoiceLine {
  lineId: string;
  name?: string;
  quantityLexical?: string;
  unitCode?: string;
  priceAmountLexical?: string;
  baseQuantityLexical?: string;
  lineExtensionAmountLexical?: string;
  vatCategoryCode?: string;
  vatRatePercent?: string;
  periodStart?: string;
  periodEnd?: string;
  location: string;
  allowancesCharges: CanonicalAllowanceCharge[];
}

export interface CanonicalPaymentAccount {
  paymentMeansCode?: string;
  iban?: string;
  bic?: string;
  location: string;
}

export interface CanonicalInvoiceModel {
  syntax: 'UBL' | 'CII';
  documentType: 'INVOICE' | 'CREDIT_NOTE';
  invoiceNumber?: string;
  issueDate?: string;
  dueDate?: string;
  invoiceTypeCode?: string;
  currencyCode?: string;
  taxCurrencyCode?: string;
  buyerReference?: string;
  invoicePeriodStart?: string;
  invoicePeriodEnd?: string;
  actualDeliveryDate?: string;
  notes?: string[];
  precedingInvoiceIds?: string[];
  sellerName?: string;
  sellerAddressLines?: string[];
  sellerCity?: string;
  sellerPostcode?: string;
  sellerCountryCode?: string;
  sellerVatId?: string;
  sellerTaxRegistrationId?: string;
  sellerEndpointId?: string;
  sellerEndpointScheme?: string;
  buyerName?: string;
  buyerAddressLines?: string[];
  buyerCity?: string;
  buyerPostcode?: string;
  buyerCountryCode?: string;
  buyerVatId?: string;
  buyerEndpointId?: string;
  buyerEndpointScheme?: string;
  paymentMeansCode?: string;
  iban?: string;
  bic?: string;
  paymentAccounts: CanonicalPaymentAccount[];
  attachmentFilenames: Array<{ filename: string; location: string }>;
  documentReferenceIds: string[];
  lineExtensionTotalLexical?: string;
  allowanceTotalLexical?: string;
  chargeTotalLexical?: string;
  taxExclusiveAmountLexical?: string;
  taxTotalAmountLexical?: string;
  taxInclusiveAmountLexical?: string;
  prepaidAmountLexical?: string;
  payableRoundingLexical?: string;
  payableAmountLexical?: string;
  documentAllowancesCharges: CanonicalAllowanceCharge[];
  taxSubtotals: CanonicalTaxSubtotal[];
  lines: CanonicalInvoiceLine[];
}

function directChildrenNS(parent: XmlElement | null | undefined, ns: string, localName: string): XmlElement[] {
  if (!parent) return [];
  const out: XmlElement[] = [];
  for (let n = parent.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1) {
      const el = n as XmlElement;
      if (el.localName === localName && el.namespaceURI === ns) {
        out.push(el);
      }
    }
  }
  return out;
}

function firstChildNS(parent: XmlElement | null | undefined, ns: string, localName: string): XmlElement | null {
  if (!parent) return null;
  for (let n = parent.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1) {
      const el = n as XmlElement;
      if (el.localName === localName && el.namespaceURI === ns) {
        return el;
      }
    }
  }
  return null;
}

function firstTextNS(parent: XmlElement | null | undefined, ns: string, localName: string): string | undefined {
  const el = firstChildNS(parent, ns, localName);
  if (!el) return undefined;
  const txt = (el.textContent ?? '').trim();
  return txt === '' ? undefined : txt;
}

function firstAttr(el: XmlElement | null | undefined, attrName: string): string | undefined {
  if (!el) return undefined;
  const val = el.getAttribute(attrName)?.trim();
  return val || undefined;
}

function extractUblModel(domDoc: XmlDocument, format: DetectedInvoiceFormat): CanonicalInvoiceModel {
  const root = domDoc.documentElement;
  const isCreditNote = format.documentType === 'CREDIT_NOTE';

  const invoiceNumber = firstTextNS(root, UBL_CBC_NS, 'ID');
  const issueDate = firstTextNS(root, UBL_CBC_NS, 'IssueDate');
  const dueDate = firstTextNS(root, UBL_CBC_NS, 'DueDate');
  const invoiceTypeCode = isCreditNote
    ? firstTextNS(root, UBL_CBC_NS, 'CreditNoteTypeCode')
    : firstTextNS(root, UBL_CBC_NS, 'InvoiceTypeCode');
  const currencyCode = firstTextNS(root, UBL_CBC_NS, 'DocumentCurrencyCode');
  const taxCurrencyCode = firstTextNS(root, UBL_CBC_NS, 'TaxCurrencyCode');
  const buyerReference = firstTextNS(root, UBL_CBC_NS, 'BuyerReference');

  const invPeriod = firstChildNS(root, UBL_CAC_NS, 'InvoicePeriod');
  const delivery = firstChildNS(root, UBL_CAC_NS, 'Delivery');
  const actualDeliveryDate = firstTextNS(delivery, UBL_CBC_NS, 'ActualDeliveryDate');
  const notes = directChildrenNS(root, UBL_CBC_NS, 'Note').map((n)=>(n.textContent??'').trim()).filter(Boolean);
  const precedingInvoiceIds = directChildrenNS(root, UBL_CAC_NS, 'BillingReference').map((b)=>firstTextNS(firstChildNS(b, UBL_CAC_NS, 'InvoiceDocumentReference'), UBL_CBC_NS, 'ID')).filter(Boolean) as string[];
  const invoicePeriodStart = firstTextNS(invPeriod, UBL_CBC_NS, 'StartDate');
  const invoicePeriodEnd = firstTextNS(invPeriod, UBL_CBC_NS, 'EndDate');

  // Seller
  const supplierPartyWrap = firstChildNS(root, UBL_CAC_NS, 'AccountingSupplierParty');
  const supplierParty = firstChildNS(supplierPartyWrap, UBL_CAC_NS, 'Party');
  const sellerEndpointEl = firstChildNS(supplierParty, UBL_CBC_NS, 'EndpointID');
  const sellerEndpointId = sellerEndpointEl ? (sellerEndpointEl.textContent ?? '').trim() || undefined : undefined;
  const sellerEndpointScheme = firstAttr(sellerEndpointEl, 'schemeID');
  const supplierPartyName = firstChildNS(supplierParty, UBL_CAC_NS, 'PartyName');
  const supplierLegal = firstChildNS(supplierParty, UBL_CAC_NS, 'PartyLegalEntity');
  const sellerName =
    firstTextNS(supplierLegal, UBL_CBC_NS, 'RegistrationName') ??
    firstTextNS(supplierPartyName, UBL_CBC_NS, 'Name');
  const supplierPostal = firstChildNS(supplierParty, UBL_CAC_NS, 'PostalAddress');
  const sellerAddressLines = [firstTextNS(supplierPostal, UBL_CBC_NS, 'StreetName'), firstTextNS(supplierPostal, UBL_CBC_NS, 'AdditionalStreetName')].filter(Boolean) as string[];
  const sellerCity = firstTextNS(supplierPostal, UBL_CBC_NS, 'CityName');
  const sellerPostcode = firstTextNS(supplierPostal, UBL_CBC_NS, 'PostalZone');
  const supplierCountry = firstChildNS(supplierPostal, UBL_CAC_NS, 'Country');
  const sellerCountryCode = firstTextNS(supplierCountry, UBL_CBC_NS, 'IdentificationCode');

  let sellerVatId: string | undefined;
  let sellerTaxRegistrationId: string | undefined;
  for (const pts of directChildrenNS(supplierParty ?? root, UBL_CAC_NS, 'PartyTaxScheme')) {
    if (!supplierParty) break;
    const companyId = firstTextNS(pts, UBL_CBC_NS, 'CompanyID');
    const scheme = firstTextNS(firstChildNS(pts, UBL_CAC_NS, 'TaxScheme'), UBL_CBC_NS, 'ID');
    if (scheme === 'VAT' || (!scheme && companyId)) {
      sellerVatId = companyId;
    } else if (companyId) {
      sellerTaxRegistrationId = companyId;
    }
  }

  // Buyer
  const customerPartyWrap = firstChildNS(root, UBL_CAC_NS, 'AccountingCustomerParty');
  const customerParty = firstChildNS(customerPartyWrap, UBL_CAC_NS, 'Party');
  const buyerEndpointEl = firstChildNS(customerParty, UBL_CBC_NS, 'EndpointID');
  const buyerEndpointId = buyerEndpointEl ? (buyerEndpointEl.textContent ?? '').trim() || undefined : undefined;
  const buyerEndpointScheme = firstAttr(buyerEndpointEl, 'schemeID');
  const customerPartyName = firstChildNS(customerParty, UBL_CAC_NS, 'PartyName');
  const customerLegal = firstChildNS(customerParty, UBL_CAC_NS, 'PartyLegalEntity');
  const buyerName =
    firstTextNS(customerLegal, UBL_CBC_NS, 'RegistrationName') ??
    firstTextNS(customerPartyName, UBL_CBC_NS, 'Name');
  const customerPostal = firstChildNS(customerParty, UBL_CAC_NS, 'PostalAddress');
  const buyerAddressLines = [firstTextNS(customerPostal, UBL_CBC_NS, 'StreetName'), firstTextNS(customerPostal, UBL_CBC_NS, 'AdditionalStreetName')].filter(Boolean) as string[];
  const buyerCity = firstTextNS(customerPostal, UBL_CBC_NS, 'CityName');
  const buyerPostcode = firstTextNS(customerPostal, UBL_CBC_NS, 'PostalZone');
  const customerCountry = firstChildNS(customerPostal, UBL_CAC_NS, 'Country');
  const buyerCountryCode = firstTextNS(customerCountry, UBL_CBC_NS, 'IdentificationCode');
  const buyerTaxScheme = customerParty ? firstChildNS(customerParty, UBL_CAC_NS, 'PartyTaxScheme') : null;
  const buyerVatId = firstTextNS(buyerTaxScheme, UBL_CBC_NS, 'CompanyID');

  // Payment means
  const paymentAccounts: CanonicalPaymentAccount[] = [];
  const paymentMeansList = directChildrenNS(root, UBL_CAC_NS, 'PaymentMeans');
  for (let i = 0; i < paymentMeansList.length; i++) {
    const pm = paymentMeansList[i];
    const code = firstTextNS(pm, UBL_CBC_NS, 'PaymentMeansCode');
    const payeeAcc = firstChildNS(pm, UBL_CAC_NS, 'PayeeFinancialAccount');
    const payerAcc = firstChildNS(firstChildNS(pm, UBL_CAC_NS, 'PaymentMandate'), UBL_CAC_NS, 'PayerFinancialAccount');
    const acc = payeeAcc ?? payerAcc;
    const iban = firstTextNS(acc, UBL_CBC_NS, 'ID');
    const finInst = firstChildNS(acc, UBL_CAC_NS, 'FinancialInstitutionBranch');
    const bic = firstTextNS(finInst, UBL_CBC_NS, 'ID');
    paymentAccounts.push({
      paymentMeansCode: code,
      iban,
      bic,
      location: `/PaymentMeans[${i + 1}]`,
    });
  }
  const paymentMeansCode = paymentAccounts[0]?.paymentMeansCode;
  const iban = paymentAccounts[0]?.iban;
  const bic = paymentAccounts[0]?.bic;

  // Document References & Attachments (BG-24)
  const attachmentFilenames: Array<{ filename: string; location: string }> = [];
  const documentReferenceIds: string[] = [];
  const addDocs = directChildrenNS(root, UBL_CAC_NS, 'AdditionalDocumentReference');
  for (let i = 0; i < addDocs.length; i++) {
    const ad = addDocs[i];
    const id = firstTextNS(ad, UBL_CBC_NS, 'ID');
    if (id) documentReferenceIds.push(id);
    const att = firstChildNS(ad, UBL_CAC_NS, 'Attachment');
    const bin = firstChildNS(att, UBL_CBC_NS, 'EmbeddedDocumentBinaryObject');
    const filename = firstAttr(bin, 'filename');
    if (filename) {
      attachmentFilenames.push({
        filename,
        location: `/AdditionalDocumentReference[${i + 1}]/Attachment`,
      });
    }
  }

  // Document allowances & charges
  const documentAllowancesCharges: CanonicalAllowanceCharge[] = [];
  const docAcNodes = directChildrenNS(root, UBL_CAC_NS, 'AllowanceCharge');
  for (let i = 0; i < docAcNodes.length; i++) {
    const ac = docAcNodes[i];
    const ind = firstTextNS(ac, UBL_CBC_NS, 'ChargeIndicator');
    const taxCat = firstChildNS(ac, UBL_CAC_NS, 'TaxCategory');
    documentAllowancesCharges.push({
      chargeIndicator: ind === 'true' || ind === '1',
      amountLexical: firstTextNS(ac, UBL_CBC_NS, 'Amount'),
      reasonCode: firstTextNS(ac, UBL_CBC_NS, 'AllowanceChargeReasonCode'),
      vatCategoryCode: firstTextNS(taxCat, UBL_CBC_NS, 'ID'),
      vatRatePercent: firstTextNS(taxCat, UBL_CBC_NS, 'Percent'),
      location: `/AllowanceCharge[${i + 1}]`,
    });
  }

  // TaxTotal & TaxSubtotal
  const taxSubtotals: CanonicalTaxSubtotal[] = [];
  let taxTotalAmountLexical: string | undefined;
  const taxTotals = directChildrenNS(root, UBL_CAC_NS, 'TaxTotal');
  for (let i = 0; i < taxTotals.length; i++) {
    const tt = taxTotals[i];
    const taEl = firstChildNS(tt, UBL_CBC_NS, 'TaxAmount');
    const taCur = firstAttr(taEl, 'currencyID');
    const taText = taEl ? (taEl.textContent ?? '').trim() : undefined;
    if (i === 0 || (taCur && taCur === currencyCode)) {
      taxTotalAmountLexical = taText;
    }
    const subNodes = directChildrenNS(tt, UBL_CAC_NS, 'TaxSubtotal');
    for (let j = 0; j < subNodes.length; j++) {
      const sub = subNodes[j];
      const taxCat = firstChildNS(sub, UBL_CAC_NS, 'TaxCategory');
      taxSubtotals.push({
        taxableAmountLexical: firstTextNS(sub, UBL_CBC_NS, 'TaxableAmount'),
        taxAmountLexical: firstTextNS(sub, UBL_CBC_NS, 'TaxAmount'),
        categoryCode: firstTextNS(taxCat, UBL_CBC_NS, 'ID'),
        ratePercentLexical: firstTextNS(taxCat, UBL_CBC_NS, 'Percent'),
        exemptionReasonCode: firstTextNS(taxCat, UBL_CBC_NS, 'TaxExemptionReasonCode'),
        exemptionReasonText: firstTextNS(taxCat, UBL_CBC_NS, 'TaxExemptionReason'),
        location: `/TaxTotal[${i + 1}]/TaxSubtotal[${j + 1}]`,
      });
    }
  }

  // LegalMonetaryTotal
  const lmt = firstChildNS(root, UBL_CAC_NS, 'LegalMonetaryTotal');
  const lineExtensionTotalLexical = firstTextNS(lmt, UBL_CBC_NS, 'LineExtensionAmount');
  const allowanceTotalLexical = firstTextNS(lmt, UBL_CBC_NS, 'AllowanceTotalAmount');
  const chargeTotalLexical = firstTextNS(lmt, UBL_CBC_NS, 'ChargeTotalAmount');
  const taxExclusiveAmountLexical = firstTextNS(lmt, UBL_CBC_NS, 'TaxExclusiveAmount');
  const taxInclusiveAmountLexical = firstTextNS(lmt, UBL_CBC_NS, 'TaxInclusiveAmount');
  const prepaidAmountLexical = firstTextNS(lmt, UBL_CBC_NS, 'PrepaidAmount');
  const payableRoundingLexical = firstTextNS(lmt, UBL_CBC_NS, 'PayableRoundingAmount');
  const payableAmountLexical = firstTextNS(lmt, UBL_CBC_NS, 'PayableAmount');

  // Invoice/CreditNote Lines
  const lineElName = isCreditNote ? 'CreditNoteLine' : 'InvoiceLine';
  const qtyElName = isCreditNote ? 'CreditedQuantity' : 'InvoicedQuantity';
  const lineNodes = directChildrenNS(root, UBL_CAC_NS, lineElName);
  const lines: CanonicalInvoiceLine[] = [];
  for (let i = 0; i < lineNodes.length; i++) {
    const ln = lineNodes[i];
    const lineId = firstTextNS(ln, UBL_CBC_NS, 'ID') ?? '';
    const qtyEl = firstChildNS(ln, UBL_CBC_NS, qtyElName);
    const quantityLexical = qtyEl ? (qtyEl.textContent ?? '').trim() : undefined;
    const unitCode = firstAttr(qtyEl, 'unitCode');
    const lineExtensionAmountLexical = firstTextNS(ln, UBL_CBC_NS, 'LineExtensionAmount');
    const item = firstChildNS(ln, UBL_CAC_NS, 'Item');
    const name = firstTextNS(item, UBL_CBC_NS, 'Name');
    const classifiedTax = firstChildNS(item, UBL_CAC_NS, 'ClassifiedTaxCategory');
    const vatCategoryCode = firstTextNS(classifiedTax, UBL_CBC_NS, 'ID');
    const vatRatePercent = firstTextNS(classifiedTax, UBL_CBC_NS, 'Percent');
    const linePeriod = firstChildNS(ln, UBL_CAC_NS, 'InvoicePeriod');
    const periodStart = firstTextNS(linePeriod, UBL_CBC_NS, 'StartDate');
    const periodEnd = firstTextNS(linePeriod, UBL_CBC_NS, 'EndDate');
    const price = firstChildNS(ln, UBL_CAC_NS, 'Price');
    const priceAmountLexical = firstTextNS(price, UBL_CBC_NS, 'PriceAmount');
    const baseQuantityLexical = firstTextNS(price, UBL_CBC_NS, 'BaseQuantity');

    const lineAcs: CanonicalAllowanceCharge[] = [];
    const acList = directChildrenNS(ln, UBL_CAC_NS, 'AllowanceCharge');
    for (let j = 0; j < acList.length; j++) {
      const ac = acList[j];
      const ind = firstTextNS(ac, UBL_CBC_NS, 'ChargeIndicator');
      lineAcs.push({
        chargeIndicator: ind === 'true' || ind === '1',
        amountLexical: firstTextNS(ac, UBL_CBC_NS, 'Amount'),
        reasonCode: firstTextNS(ac, UBL_CBC_NS, 'AllowanceChargeReasonCode'),
        location: `/${lineElName}[${i + 1}]/AllowanceCharge[${j + 1}]`,
      });
    }

    lines.push({
      lineId,
      name,
      quantityLexical,
      unitCode,
      priceAmountLexical,
      baseQuantityLexical,
      lineExtensionAmountLexical,
      vatCategoryCode,
      vatRatePercent,
      periodStart,
      periodEnd,
      location: `/${lineElName}[${i + 1}]`,
      allowancesCharges: lineAcs,
    });
  }

  return {
    syntax: 'UBL',
    documentType: isCreditNote ? 'CREDIT_NOTE' : 'INVOICE',
    invoiceNumber,
    issueDate,
    dueDate,
    invoiceTypeCode,
    currencyCode,
    taxCurrencyCode,
    buyerReference,
    invoicePeriodStart,
    invoicePeriodEnd,
    actualDeliveryDate,
    notes,
    precedingInvoiceIds,
    sellerName,
    sellerAddressLines,
    sellerCity,
    sellerPostcode,
    sellerCountryCode,
    sellerVatId,
    sellerTaxRegistrationId,
    sellerEndpointId,
    sellerEndpointScheme,
    buyerName,
    buyerAddressLines,
    buyerCity,
    buyerPostcode,
    buyerCountryCode,
    buyerVatId,
    buyerEndpointId,
    buyerEndpointScheme,
    paymentMeansCode,
    iban,
    bic,
    paymentAccounts,
    attachmentFilenames,
    documentReferenceIds,
    lineExtensionTotalLexical,
    allowanceTotalLexical,
    chargeTotalLexical,
    taxExclusiveAmountLexical,
    taxTotalAmountLexical,
    taxInclusiveAmountLexical,
    prepaidAmountLexical,
    payableRoundingLexical,
    payableAmountLexical,
    documentAllowancesCharges,
    taxSubtotals,
    lines,
  };
}

function getCiiDateValue(parent: XmlElement | null | undefined): string | undefined {
  if (!parent) return undefined;
  for (let n = parent.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 1) {
      const el = n as XmlElement;
      if (el.localName === 'DateTimeString') {
        const txt = (el.textContent ?? '').trim();
        return txt || undefined;
      }
    }
  }
  return undefined;
}

function extractCiiModel(domDoc: XmlDocument): CanonicalInvoiceModel {
  const root = domDoc.documentElement;
  const exDoc = firstChildNS(root, CII_RSM_NS, 'ExchangedDocument');
  const invoiceNumber = firstTextNS(exDoc, CII_RAM_NS, 'ID');
  const invoiceTypeCode = firstTextNS(exDoc, CII_RAM_NS, 'TypeCode');
  const issueDate = getCiiDateValue(firstChildNS(exDoc, CII_RAM_NS, 'IssueDateTime'));

  const sct = firstChildNS(root, CII_RSM_NS, 'SupplyChainTradeTransaction');
  const agreement = firstChildNS(sct, CII_RAM_NS, 'ApplicableHeaderTradeAgreement');
  const buyerReference = firstTextNS(agreement, CII_RAM_NS, 'BuyerReference');

  const sellerParty = firstChildNS(agreement, CII_RAM_NS, 'SellerTradeParty');
  const sellerName = firstTextNS(sellerParty, CII_RAM_NS, 'Name');
  const sellerPostal = firstChildNS(sellerParty, CII_RAM_NS, 'PostalTradeAddress');
  const sellerAddressLines = [firstTextNS(sellerPostal, CII_RAM_NS, 'LineOne'), firstTextNS(sellerPostal, CII_RAM_NS, 'LineTwo')].filter(Boolean) as string[];
  const sellerCity = firstTextNS(sellerPostal, CII_RAM_NS, 'CityName');
  const sellerPostcode = firstTextNS(sellerPostal, CII_RAM_NS, 'PostcodeCode');
  const sellerCountryCode = firstTextNS(sellerPostal, CII_RAM_NS, 'CountryID');
  const sellerUri = firstChildNS(sellerParty, CII_RAM_NS, 'URIUniversalCommunication');
  const sellerEndpointEl = firstChildNS(sellerUri, CII_RAM_NS, 'URIID');
  const sellerEndpointId = sellerEndpointEl ? (sellerEndpointEl.textContent ?? '').trim() || undefined : undefined;
  const sellerEndpointScheme = firstAttr(sellerEndpointEl, 'schemeID');

  let sellerVatId: string | undefined;
  let sellerTaxRegistrationId: string | undefined;
  for (const st of directChildrenNS(sellerParty ?? root, CII_RAM_NS, 'SpecifiedTaxRegistration')) {
    if (!sellerParty) break;
    const idEl = firstChildNS(st, CII_RAM_NS, 'ID');
    const scheme = firstAttr(idEl, 'schemeID');
    const val = idEl ? (idEl.textContent ?? '').trim() || undefined : undefined;
    if (scheme === 'VA' && val) sellerVatId = val;
    else if (val) sellerTaxRegistrationId = val;
  }

  const buyerParty = firstChildNS(agreement, CII_RAM_NS, 'BuyerTradeParty');
  const buyerName = firstTextNS(buyerParty, CII_RAM_NS, 'Name');
  const buyerPostal = firstChildNS(buyerParty, CII_RAM_NS, 'PostalTradeAddress');
  const buyerAddressLines = [firstTextNS(buyerPostal, CII_RAM_NS, 'LineOne'), firstTextNS(buyerPostal, CII_RAM_NS, 'LineTwo')].filter(Boolean) as string[];
  const buyerCity = firstTextNS(buyerPostal, CII_RAM_NS, 'CityName');
  const buyerPostcode = firstTextNS(buyerPostal, CII_RAM_NS, 'PostcodeCode');
  const buyerCountryCode = firstTextNS(buyerPostal, CII_RAM_NS, 'CountryID');
  const buyerUri = firstChildNS(buyerParty, CII_RAM_NS, 'URIUniversalCommunication');
  const buyerEndpointEl = firstChildNS(buyerUri, CII_RAM_NS, 'URIID');
  const buyerEndpointId = buyerEndpointEl ? (buyerEndpointEl.textContent ?? '').trim() || undefined : undefined;
  const buyerEndpointScheme = firstAttr(buyerEndpointEl, 'schemeID');
  let buyerVatId: string | undefined;
  for (const bt of directChildrenNS(buyerParty ?? root, CII_RAM_NS, 'SpecifiedTaxRegistration')) {
    if (!buyerParty) break;
    const idEl = firstChildNS(bt, CII_RAM_NS, 'ID');
    if (firstAttr(idEl, 'schemeID') === 'VA') {
      buyerVatId = (idEl?.textContent ?? '').trim() || undefined;
    }
  }

  // Attachments
  const attachmentFilenames: Array<{ filename: string; location: string }> = [];
  const documentReferenceIds: string[] = [];
  const addDocs = agreement ? directChildrenNS(agreement, CII_RAM_NS, 'AdditionalReferencedDocument') : [];
  for (let i = 0; i < addDocs.length; i++) {
    const ad = addDocs[i];
    const id = firstTextNS(ad, CII_RAM_NS, 'IssuerAssignedID');
    if (id) documentReferenceIds.push(id);
    const bin = firstChildNS(ad, CII_RAM_NS, 'AttachmentBinaryObject');
    const filename = firstAttr(bin, 'filename');
    if (filename) {
      attachmentFilenames.push({
        filename,
        location: `/ApplicableHeaderTradeAgreement/AdditionalReferencedDocument[${i + 1}]`,
      });
    }
  }

  const settlement = firstChildNS(sct, CII_RAM_NS, 'ApplicableHeaderTradeSettlement');
  const currencyCode = firstTextNS(settlement, CII_RAM_NS, 'InvoiceCurrencyCode');
  const taxCurrencyCode = firstTextNS(settlement, CII_RAM_NS, 'TaxCurrencyCode');

  const paymentAccounts: CanonicalPaymentAccount[] = [];
  const pmNodes = settlement ? directChildrenNS(settlement, CII_RAM_NS, 'SpecifiedTradeSettlementPaymentMeans') : [];
  for (let i = 0; i < pmNodes.length; i++) {
    const pm = pmNodes[i];
    const code = firstTextNS(pm, CII_RAM_NS, 'TypeCode');
    const payeeAcc = firstChildNS(pm, CII_RAM_NS, 'PayeePartyCreditorFinancialAccount');
    const payerAcc = firstChildNS(pm, CII_RAM_NS, 'PayerPartyDebtorFinancialAccount');
    const acc = payeeAcc ?? payerAcc;
    const iban = firstTextNS(acc, CII_RAM_NS, 'IBANID');
    const inst = firstChildNS(pm, CII_RAM_NS, 'PayeeSpecifiedCreditorFinancialInstitution');
    const bic = firstTextNS(inst, CII_RAM_NS, 'BICID');
    paymentAccounts.push({
      paymentMeansCode: code,
      iban,
      bic,
      location: `/SpecifiedTradeSettlementPaymentMeans[${i + 1}]`,
    });
  }

  const delivery = firstChildNS(sct, CII_RAM_NS, 'ApplicableHeaderTradeDelivery');
  const actualDeliveryDate = getCiiDateValue(firstChildNS(firstChildNS(delivery, CII_RAM_NS, 'ActualDeliverySupplyChainEvent'), CII_RAM_NS, 'OccurrenceDateTime'));
  const notes = exDoc ? directChildrenNS(exDoc, CII_RAM_NS, 'IncludedNote').map((n)=>firstTextNS(n, CII_RAM_NS, 'Content')).filter(Boolean) as string[] : [];
  const precedingInvoiceIds = settlement ? directChildrenNS(settlement, CII_RAM_NS, 'InvoiceReferencedDocument').map((d)=>firstTextNS(d, CII_RAM_NS, 'IssuerAssignedID')).filter(Boolean) as string[] : [];
  const billingPeriod = firstChildNS(settlement, CII_RAM_NS, 'BillingSpecifiedPeriod');
  const invoicePeriodStart = getCiiDateValue(firstChildNS(billingPeriod, CII_RAM_NS, 'StartDateTime'));
  const invoicePeriodEnd = getCiiDateValue(firstChildNS(billingPeriod, CII_RAM_NS, 'EndDateTime'));

  const terms = firstChildNS(settlement, CII_RAM_NS, 'SpecifiedTradePaymentTerms');
  const dueDate = getCiiDateValue(firstChildNS(terms, CII_RAM_NS, 'DueDateDateTime'));

  const documentAllowancesCharges: CanonicalAllowanceCharge[] = [];
  const headerAcs = settlement ? directChildrenNS(settlement, CII_RAM_NS, 'SpecifiedTradeAllowanceCharge') : [];
  for (let i = 0; i < headerAcs.length; i++) {
    const ac = headerAcs[i];
    const ciEl = firstChildNS(ac, CII_RAM_NS, 'ChargeIndicator');
    const indText = (ciEl?.textContent ?? '').trim().toLowerCase();
    const catTax = firstChildNS(ac, CII_RAM_NS, 'CategoryTradeTax');
    documentAllowancesCharges.push({
      chargeIndicator: indText === 'true' || indText === '1',
      amountLexical: firstTextNS(ac, CII_RAM_NS, 'ActualAmount'),
      reasonCode: firstTextNS(ac, CII_RAM_NS, 'ReasonCode'),
      vatCategoryCode: firstTextNS(catTax, CII_RAM_NS, 'CategoryCode'),
      vatRatePercent: firstTextNS(catTax, CII_RAM_NS, 'RateApplicablePercent'),
      location: `/SpecifiedTradeAllowanceCharge[${i + 1}]`,
    });
  }

  const taxSubtotals: CanonicalTaxSubtotal[] = [];
  const tradeTaxes = settlement ? directChildrenNS(settlement, CII_RAM_NS, 'ApplicableTradeTax') : [];
  for (let i = 0; i < tradeTaxes.length; i++) {
    const tt = tradeTaxes[i];
    taxSubtotals.push({
      taxableAmountLexical: firstTextNS(tt, CII_RAM_NS, 'BasisAmount'),
      taxAmountLexical: firstTextNS(tt, CII_RAM_NS, 'CalculatedAmount'),
      categoryCode: firstTextNS(tt, CII_RAM_NS, 'CategoryCode'),
      ratePercentLexical: firstTextNS(tt, CII_RAM_NS, 'RateApplicablePercent'),
      exemptionReasonCode: firstTextNS(tt, CII_RAM_NS, 'ExemptionReasonCode'),
      exemptionReasonText: firstTextNS(tt, CII_RAM_NS, 'ExemptionReason'),
      location: `/ApplicableHeaderTradeSettlement/ApplicableTradeTax[${i + 1}]`,
    });
  }

  const summary = firstChildNS(settlement, CII_RAM_NS, 'SpecifiedTradeSettlementHeaderMonetarySummation');
  const lineExtensionTotalLexical = firstTextNS(summary, CII_RAM_NS, 'LineTotalAmount');
  const chargeTotalLexical = firstTextNS(summary, CII_RAM_NS, 'ChargeTotalAmount');
  const allowanceTotalLexical = firstTextNS(summary, CII_RAM_NS, 'AllowanceTotalAmount');
  const taxExclusiveAmountLexical = firstTextNS(summary, CII_RAM_NS, 'TaxBasisTotalAmount');

  let taxTotalAmountLexical: string | undefined;
  if (summary) {
    for (const ttEl of directChildrenNS(summary, CII_RAM_NS, 'TaxTotalAmount')) {
      const c = firstAttr(ttEl, 'currencyID');
      const txt = (ttEl.textContent ?? '').trim();
      if (!c || c === currencyCode || taxTotalAmountLexical === undefined) {
        taxTotalAmountLexical = txt || undefined;
      }
    }
  }

  const taxInclusiveAmountLexical = firstTextNS(summary, CII_RAM_NS, 'GrandTotalAmount');
  const prepaidAmountLexical = firstTextNS(summary, CII_RAM_NS, 'TotalPrepaidAmount');
  const payableRoundingLexical = firstTextNS(summary, CII_RAM_NS, 'RoundingAmount');
  const payableAmountLexical = firstTextNS(summary, CII_RAM_NS, 'DuePayableAmount');

  const lines: CanonicalInvoiceLine[] = [];
  const lineNodes = sct ? directChildrenNS(sct, CII_RAM_NS, 'IncludedSupplyChainTradeLineItem') : [];
  for (let i = 0; i < lineNodes.length; i++) {
    const ln = lineNodes[i];
    const lineDoc = firstChildNS(ln, CII_RAM_NS, 'AssociatedDocumentLineDocument');
    const lineId = firstTextNS(lineDoc, CII_RAM_NS, 'LineID') ?? '';
    const prod = firstChildNS(ln, CII_RAM_NS, 'SpecifiedTradeProduct');
    const name = firstTextNS(prod, CII_RAM_NS, 'Name');

    const lineAg = firstChildNS(ln, CII_RAM_NS, 'SpecifiedLineTradeAgreement');
    const netPrice = firstChildNS(lineAg, CII_RAM_NS, 'NetPriceProductTradePrice');
    const priceAmountLexical = firstTextNS(netPrice, CII_RAM_NS, 'ChargeAmount');
    const basisQtyEl = firstChildNS(netPrice, CII_RAM_NS, 'BasisQuantity');
    const baseQuantityLexical = basisQtyEl ? (basisQtyEl.textContent ?? '').trim() || undefined : undefined;

    const lineDel = firstChildNS(ln, CII_RAM_NS, 'SpecifiedLineTradeDelivery');
    const qtyEl = firstChildNS(lineDel, CII_RAM_NS, 'BilledQuantity');
    const quantityLexical = qtyEl ? (qtyEl.textContent ?? '').trim() || undefined : undefined;
    const unitCode = firstAttr(qtyEl, 'unitCode');

    const lineSet = firstChildNS(ln, CII_RAM_NS, 'SpecifiedLineTradeSettlement');
    const lineTax = firstChildNS(lineSet, CII_RAM_NS, 'ApplicableTradeTax');
    const vatCategoryCode = firstTextNS(lineTax, CII_RAM_NS, 'CategoryCode');
    const vatRatePercent = firstTextNS(lineTax, CII_RAM_NS, 'RateApplicablePercent');
    const linePeriod = firstChildNS(lineSet, CII_RAM_NS, 'BillingSpecifiedPeriod');
    const periodStart = getCiiDateValue(firstChildNS(linePeriod, CII_RAM_NS, 'StartDateTime'));
    const periodEnd = getCiiDateValue(firstChildNS(linePeriod, CII_RAM_NS, 'EndDateTime'));
    const lineSum = firstChildNS(lineSet, CII_RAM_NS, 'SpecifiedTradeSettlementLineMonetarySummation');
    const lineExtensionAmountLexical = firstTextNS(lineSum, CII_RAM_NS, 'LineTotalAmount');

    const lineAcs: CanonicalAllowanceCharge[] = [];
    const acList = lineSet ? directChildrenNS(lineSet, CII_RAM_NS, 'SpecifiedTradeAllowanceCharge') : [];
    for (let j = 0; j < acList.length; j++) {
      const ac = acList[j];
      const ciEl = firstChildNS(ac, CII_RAM_NS, 'ChargeIndicator');
      const indText = (ciEl?.textContent ?? '').trim().toLowerCase();
      lineAcs.push({
        chargeIndicator: indText === 'true' || indText === '1',
        amountLexical: firstTextNS(ac, CII_RAM_NS, 'ActualAmount'),
        reasonCode: firstTextNS(ac, CII_RAM_NS, 'ReasonCode'),
        location: `/IncludedSupplyChainTradeLineItem[${i + 1}]/SpecifiedTradeAllowanceCharge[${j + 1}]`,
      });
    }

    lines.push({
      lineId,
      name,
      quantityLexical,
      unitCode,
      priceAmountLexical,
      baseQuantityLexical,
      lineExtensionAmountLexical,
      vatCategoryCode,
      vatRatePercent,
      periodStart,
      periodEnd,
      location: `/IncludedSupplyChainTradeLineItem[${i + 1}]`,
      allowancesCharges: lineAcs,
    });
  }

  return {
    syntax: 'CII',
    documentType: 'INVOICE',
    invoiceNumber,
    issueDate,
    dueDate,
    invoiceTypeCode,
    currencyCode,
    taxCurrencyCode,
    buyerReference,
    invoicePeriodStart,
    invoicePeriodEnd,
    actualDeliveryDate,
    notes,
    precedingInvoiceIds,
    sellerName,
    sellerAddressLines,
    sellerCity,
    sellerPostcode,
    sellerCountryCode,
    sellerVatId,
    sellerTaxRegistrationId,
    sellerEndpointId,
    sellerEndpointScheme,
    buyerName,
    buyerAddressLines,
    buyerCity,
    buyerPostcode,
    buyerCountryCode,
    buyerVatId,
    buyerEndpointId,
    buyerEndpointScheme,
    paymentMeansCode: paymentAccounts[0]?.paymentMeansCode,
    iban: paymentAccounts[0]?.iban,
    bic: paymentAccounts[0]?.bic,
    paymentAccounts,
    attachmentFilenames,
    documentReferenceIds,
    lineExtensionTotalLexical,
    allowanceTotalLexical,
    chargeTotalLexical,
    taxExclusiveAmountLexical,
    taxTotalAmountLexical,
    taxInclusiveAmountLexical,
    prepaidAmountLexical,
    payableRoundingLexical,
    payableAmountLexical,
    documentAllowancesCharges,
    taxSubtotals,
    lines,
  };
}

export function extractCanonicalInvoiceModel(
  domDoc: XmlDocument,
  format: DetectedInvoiceFormat
): CanonicalInvoiceModel {
  if (format.syntax === 'UBL') {
    return extractUblModel(domDoc, format);
  }
  return extractCiiModel(domDoc);
}

export function toExtractedInvoiceData(
  model: CanonicalInvoiceModel,
  includePreview: boolean
): ExtractedInvoiceData {
  const currency = model.currencyCode || 'EUR';

  const taxBreakdowns: TaxBreakdownSummary[] = model.taxSubtotals.map((ts) => ({
    categoryCode: ts.categoryCode || '-',
    ratePercent: ts.ratePercentLexical || '0',
    taxableAmount: ts.taxableAmountLexical || '0.00',
    taxAmount: ts.taxAmountLexical || '0.00',
    currency,
    exemptionReasonCode: ts.exemptionReasonCode,
  }));

  const mappedLines: LineSummary[] = includePreview
    ? model.lines.slice(0, 100).map((ln) => ({
        lineId: ln.lineId,
        name: ln.name,
        quantity: ln.quantityLexical,
        unitCode: ln.unitCode,
        unitPrice: ln.priceAmountLexical,
        netAmount: ln.lineExtensionAmountLexical,
        vatCategoryCode: ln.vatCategoryCode,
        vatRatePercent: ln.vatRatePercent,
      }))
    : [];

  return {
    invoiceNumber: model.invoiceNumber,
    issueDate: model.issueDate,
    dueDate: model.dueDate,
    invoiceTypeCode: model.invoiceTypeCode,
    currencyCode: model.currencyCode,
    taxCurrencyCode: model.taxCurrencyCode,
    buyerReference: model.buyerReference,
    sellerName: model.sellerName,
    sellerCountryCode: model.sellerCountryCode,
    sellerVatId: model.sellerVatId,
    sellerEndpointId: model.sellerEndpointId,
    sellerEndpointScheme: model.sellerEndpointScheme,
    buyerName: model.buyerName,
    buyerCountryCode: model.buyerCountryCode,
    buyerVatId: model.buyerVatId,
    buyerEndpointId: model.buyerEndpointId,
    buyerEndpointScheme: model.buyerEndpointScheme,
    paymentMeansCode: model.paymentMeansCode,
    iban: model.iban,
    bic: model.bic,
    lineCount: model.lines.length,
    lineExtensionTotal: model.lineExtensionTotalLexical,
    allowanceTotal: model.allowanceTotalLexical,
    chargeTotal: model.chargeTotalLexical,
    taxExclusiveAmount: model.taxExclusiveAmountLexical,
    taxTotalAmount: model.taxTotalAmountLexical,
    taxInclusiveAmount: model.taxInclusiveAmountLexical,
    prepaidAmount: model.prepaidAmountLexical,
    payableRoundingAmount: model.payableRoundingLexical,
    payableAmount: model.payableAmountLexical,
    taxBreakdowns: includePreview ? taxBreakdowns : [],
    linesPreview: mappedLines,
    linesTruncated: includePreview && model.lines.length > 100,
  };
}
