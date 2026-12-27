import { describe, expect, it } from 'vitest';
import { runFormalCompletenessChecks } from '../engine/formalCompleteness';
import type { CanonicalInvoiceModel } from '../engine/invoiceExtractor';
const base = (): CanonicalInvoiceModel => ({ syntax:'UBL', documentType:'INVOICE', invoiceTypeCode:'380',
 sellerName:'A GmbH', sellerAddressLines:['Weg 1'], sellerCity:'Berlin', sellerPostcode:'10115', sellerCountryCode:'DE', sellerVatId:'DE123456789',
 buyerName:'B GmbH', buyerAddressLines:['Str 2'], buyerCity:'Köln', buyerPostcode:'50667', buyerCountryCode:'DE', buyerVatId:'DE987654321',
 paymentAccounts:[], attachmentFilenames:[], documentReferenceIds:[], documentAllowancesCharges:[], taxSubtotals:[{categoryCode:'S',location:'/t'}],
 lines:[{lineId:'1',vatCategoryCode:'S',location:'/l',allowancesCharges:[]}] } as CanonicalInvoiceModel);
const ids=(m:CanonicalInvoiceModel)=>runFormalCompletenessChecks(m,'de-DE').map(f=>f.ruleId);
describe('formal completeness §§14/14a',()=>{
 it('BT-72 missing warns, period/line period/note clears',()=>{
  expect(ids(base())).toContain('TK-FC-SERVICE-DATE');
  expect(ids({...base(),actualDeliveryDate:'2026-12-01'})).not.toContain('TK-FC-SERVICE-DATE');
  expect(ids({...base(),invoicePeriodStart:'2026-12-01'})).not.toContain('TK-FC-SERVICE-DATE');
  const m=base(); m.lines[0].periodStart='2026-12-01'; expect(ids(m)).not.toContain('TK-FC-SERVICE-DATE');
 });
 it('address + tax id',()=>{ const m=base(); m.actualDeliveryDate='2026-12-01'; m.sellerAddressLines=[]; m.buyerCity=undefined; m.sellerVatId=undefined;
  expect(ids(m)).toEqual(expect.arrayContaining(['TK-FC-SELLER-ADDRESS','TK-FC-BUYER-ADDRESS','TK-FC-SELLER-TAX-ID'])); });
 it('credit note ref + self-billed Gutschrift',()=>{
  expect(ids({...base(),actualDeliveryDate:'2026-12-01',documentType:'CREDIT_NOTE',invoiceTypeCode:'381'})).toContain('TK-FC-CREDIT-NOTE-REF');
  expect(ids({...base(),actualDeliveryDate:'2026-12-01',documentType:'CREDIT_NOTE',invoiceTypeCode:'381',precedingInvoiceIds:['R-1']})).not.toContain('TK-FC-CREDIT-NOTE-REF');
  expect(ids({...base(),actualDeliveryDate:'2026-12-01',invoiceTypeCode:'389'})).toContain('TK-FC-SELF-BILLED-GUTSCHRIFT');
 });
 it('reverse charge AE note + buyer VAT',()=>{ const m=base(); m.actualDeliveryDate='2026-12-01'; m.taxSubtotals=[{categoryCode:'AE',location:'/t'}]; m.buyerVatId=undefined;
  expect(ids(m)).toEqual(expect.arrayContaining(['TK-FC-REVERSE-CHARGE-NOTE','TK-FC-REVERSE-CHARGE-BUYER-VAT']));
  m.taxSubtotals=[{categoryCode:'AE',exemptionReasonText:'Steuerschuldnerschaft des Leistungsempfängers',location:'/t'}]; m.buyerVatId='DE1';
  expect(ids(m)).not.toContain('TK-FC-REVERSE-CHARGE-NOTE'); });
 it('warnings separate, not official',()=>{ const f=runFormalCompletenessChecks(base(),'en-GB'); expect(f.every(x=>x.severity==='warning'&&!x.official)).toBe(true); });
});
