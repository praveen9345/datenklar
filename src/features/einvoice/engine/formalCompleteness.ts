import type { EInvoiceLocale, RuleFinding } from '../types';
import type { CanonicalInvoiceModel } from './invoiceExtractor';

/** Formal completeness (§§14/14a UStG) separate from EN 16931/XRechnung
 * validation: XML can validate yet be formally incomplete (Nuh Taspinar
 * 2026-12-27, e.g. BT-72 optional in EN 16931, mandatory §14 Abs.4 Nr.6).
 * Warnings only, never official errors. Issuer corrects source data. */
export function runFormalCompletenessChecks(model: CanonicalInvoiceModel, locale: EInvoiceLocale): RuleFinding[] {
  const de = locale === 'de-DE';
  const out: RuleFinding[] = [];
  const notes = (model.notes || []).join(' ');
  const add = (ruleId: string, terms: string[], location: string, deMsg: string, enMsg: string) =>
    out.push({ ruleId, source: 'TABKLAR', severity: 'warning', message: de ? deMsg : enMsg, location, businessTerms: terms, official: false });
  const whoDe = 'Aussteller korrigiert im Quellsystem und stellt korrigierte Rechnung aus; nicht selbst in XML ändern, vor Buchung/Zahlung klären.';
  const whoEn = 'Issuer corrects in the source system and reissues; do not edit the XML yourself, clarify before booking/payment.';

  const allLinesPeriod = model.lines.length > 0 && model.lines.every((l) => l.periodStart || l.periodEnd);
  const serviceNote = /leistungsdatum|leistungszeitraum|delivery date|service date/i.test(notes);
  if (!model.actualDeliveryDate && !model.invoicePeriodStart && !model.invoicePeriodEnd && !allLinesPeriod && !serviceNote) {
    add('TK-FC-SERVICE-DATE', ['BT-72', 'BG-14', 'BG-26'], 'Delivery/InvoicePeriod',
      `Formell unvollständig (§ 14 Abs. 4 Nr. 6 UStG): Leistungsdatum/-zeitraum fehlt – weder BT-72 noch BG-14 (BT-73/BT-74) noch BG-26 in jeder Position. EN 16931 macht BT-72 optional, die XML kann also validieren und trotzdem formell unvollständig sein (Kalendermonat genügt, § 31 Abs. 4 UStDV). ${whoDe}`,
      `Formally incomplete (§14(4) no.6 UStG): service/delivery date or period missing – no BT-72, no BG-14 (BT-73/BT-74), no BG-26 on every line. EN 16931 makes BT-72 optional, so XML can validate yet be formally incomplete (calendar month suffices). ${whoEn}`);
  }

  const addr = (who: 'seller' | 'buyer') => {
    const name = who === 'seller' ? model.sellerName : model.buyerName;
    const lines = who === 'seller' ? model.sellerAddressLines : model.buyerAddressLines;
    const city = who === 'seller' ? model.sellerCity : model.buyerCity;
    const zip = who === 'seller' ? model.sellerPostcode : model.buyerPostcode;
    const country = who === 'seller' ? model.sellerCountryCode : model.buyerCountryCode;
    const missing = [!name && (de ? 'Name' : 'name'), !(lines && lines.length) && (de ? 'Straße/Hausnummer' : 'street'), !zip && (de ? 'PLZ' : 'postcode'), !city && (de ? 'Ort' : 'city'), !country && (de ? 'Land' : 'country')].filter(Boolean);
    if (missing.length) {
      const bt = who === 'seller' ? 'BT-27/BG-5' : 'BT-44/BG-8';
      add(who === 'seller' ? 'TK-FC-SELLER-ADDRESS' : 'TK-FC-BUYER-ADDRESS', [bt], who === 'seller' ? 'AccountingSupplierParty' : 'AccountingCustomerParty',
        `Formell unvollständig (§ 14 Abs. 4 Nr. 1 UStG): vollständige Anschrift ${who === 'seller' ? 'Verkäufer' : 'Käufer'} (${bt}) – fehlt: ${missing.join(', ')}. ${whoDe}`,
        `Formally incomplete (§14(4) no.1 UStG): full ${who} address (${bt}) – missing: ${missing.join(', ')}. ${whoEn}`);
    }
  };
  addr('seller'); addr('buyer');

  if (!model.sellerVatId && !model.sellerTaxRegistrationId) {
    add('TK-FC-SELLER-TAX-ID', ['BT-31', 'BT-32'], 'AccountingSupplierParty/PartyTaxScheme',
      `Formell unvollständig (§ 14 Abs. 4 Nr. 2 UStG): Steuernummer (BT-32) oder USt-IdNr. (BT-31) des Leistenden fehlt. ${whoDe}`,
      `Formally incomplete (§14(4) no.2 UStG): seller tax number (BT-32) or VAT ID (BT-31) missing. ${whoEn}`);
  }

  const isCredit = model.documentType === 'CREDIT_NOTE' || model.invoiceTypeCode === '381';
  if (isCredit && !(model.precedingInvoiceIds && model.precedingInvoiceIds.length) && !notes) {
    add('TK-FC-CREDIT-NOTE-REF', ['BT-3', 'BT-25', 'BG-1'], 'BillingReference',
      `Gutschrift/Korrektur (BT-3=381): Bezug zur ursprünglichen Rechnung (BT-25) und Grund (BG-1) fehlen – Empfänger kann Zuordnung/Grund nicht prüfen. ${whoDe}`,
      `Credit note (BT-3=381): reference to original invoice (BT-25) and reason (BG-1) missing – recipient cannot trace it. ${whoEn}`);
  }
  if (model.invoiceTypeCode === '389' && !/gutschrift/i.test(notes)) {
    add('TK-FC-SELF-BILLED-GUTSCHRIFT', ['BT-3', 'BG-1'], 'Note',
      `Formell unvollständig (§ 14 Abs. 4 Nr. 10 UStG): Abrechnung durch Leistungsempfänger (BT-3=389) ohne Angabe „Gutschrift“ (BG-1). ${whoDe}`,
      `Formally incomplete (§14(4) no.10 UStG): self-billed invoice (BT-3=389) without the word “Gutschrift” (BG-1). ${whoEn}`);
  }

  const ae = model.taxSubtotals.filter((t) => (t.categoryCode || '').toUpperCase() === 'AE');
  const aeLine = model.lines.some((l) => (l.vatCategoryCode || '').toUpperCase() === 'AE');
  if (ae.length || aeLine) {
    const reason = ae.some((t) => t.exemptionReasonText || t.exemptionReasonCode) || /steuerschuldnerschaft|reverse charge|13b/i.test(notes);
    if (!reason) add('TK-FC-REVERSE-CHARGE-NOTE', ['BT-118', 'BT-120', 'BT-121'], 'TaxSubtotal',
      `Reverse Charge (Kategorie AE, BT-118): Hinweis „Steuerschuldnerschaft des Leistungsempfängers“ (§ 14a/§ 13b UStG) als BT-120/BT-121 fehlt. ${whoDe}`,
      `Reverse charge (category AE, BT-118): legal note “Steuerschuldnerschaft des Leistungsempfängers” (§14a/§13b UStG) as BT-120/BT-121 missing. ${whoEn}`);
    if (!model.buyerVatId) add('TK-FC-REVERSE-CHARGE-BUYER-VAT', ['BT-48'], 'AccountingCustomerParty',
      `Reverse Charge: USt-IdNr. des Leistungsempfängers (BT-48) fehlt – für § 14a/innereuropäische Leistung erforderlich. ${whoDe}`,
      `Reverse charge: buyer VAT ID (BT-48) missing – required for §14a/intra-EU supply. ${whoEn}`);
  }
  return out;
}
