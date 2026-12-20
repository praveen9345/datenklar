export const SAMPLE_XR_VALID_FILENAME = 'sample-xrechnung-valid-ubl.xml';
export const SAMPLE_XR_FAULTY_FILENAME = 'sample-xrechnung-faulty-bt10.xml';
export const SAMPLE_XR_FAULTY_BR_DE_18_FILENAME = 'sample-xrechnung-faulty-br-de-18-skonto.xml';
export const SAMPLE_XR_FAULTY_BR_CO_15_FILENAME = 'sample-xrechnung-faulty-br-co-15-total.xml';

const BASE_INVOICE_HEAD = `<?xml version="1.0" encoding="UTF-8"?>
<ubl:Invoice xmlns:ubl="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
             xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
             xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>
  <cbc:ID>DEMO-2026-01</cbc:ID>
  <cbc:IssueDate>2026-11-24</cbc:IssueDate>
  <cbc:DueDate>2026-12-24</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>`;

const BASE_INVOICE_TAIL = `  <cac:AccountingSupplierParty>
    <cac:Party>
      <cbc:EndpointID schemeID="EM">billing@nordlicht-demo.example</cbc:EndpointID>
      <cac:PartyIdentification>
        <cbc:ID>SUP-DEMO-10</cbc:ID>
      </cac:PartyIdentification>
      <cac:PostalAddress>
        <cbc:StreetName>Beispielallee 12</cbc:StreetName>
        <cbc:CityName>Hamburg</cbc:CityName>
        <cbc:PostalZone>20095</cbc:PostalZone>
        <cac:Country>
          <cbc:IdentificationCode>DE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>DE299999999</cbc:CompanyID>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Nordlicht Consulting GmbH</cbc:RegistrationName>
      </cac:PartyLegalEntity>
      <cac:Contact>
        <cbc:Name>Klara Beispiel</cbc:Name>
        <cbc:Telephone>+49 40 555010</cbc:Telephone>
        <cbc:ElectronicMail>billing@nordlicht-demo.example</cbc:ElectronicMail>
      </cac:Contact>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cbc:EndpointID schemeID="0204">04011000-99999-42</cbc:EndpointID>
      <cac:PostalAddress>
        <cbc:StreetName>Rathausplatz 4</cbc:StreetName>
        <cbc:CityName>Hannover</cbc:CityName>
        <cbc:PostalZone>30159</cbc:PostalZone>
        <cac:Country>
          <cbc:IdentificationCode>DE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>Stadthaus Musterburg</cbc:RegistrationName>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:Delivery>
    <cbc:ActualDeliveryDate>2026-11-24</cbc:ActualDeliveryDate>
  </cac:Delivery>
  <cac:PaymentMeans>
    <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
    <cac:PayeeFinancialAccount>
      <cbc:ID>DE62370400440532013001</cbc:ID>
    </cac:PayeeFinancialAccount>
  </cac:PaymentMeans>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="EUR">1000.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>19</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="EUR">1000.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="EUR">1000.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="EUR">1190.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="HUR">8</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">800.00</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>Monatliche Daten-Qualitaetspruefung</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>19</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
  <cac:InvoiceLine>
    <cbc:ID>2</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">4</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="EUR">200.00</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>CSV-Export-Regelpaket Wartung</cbc:Name>
      <cac:ClassifiedTaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>19</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>VAT</cbc:ID>
        </cac:TaxScheme>
      </cac:ClassifiedTaxCategory>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="EUR">50.00</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</ubl:Invoice>`;

export function buildSampleXRechnungValidXml(): string {
  return `${BASE_INVOICE_HEAD}\n  <cbc:BuyerReference>04011000-99999-42</cbc:BuyerReference>\n${BASE_INVOICE_TAIL}\n`;
}

export function buildSampleXRechnungFaultyBt10Xml(): string {
  return `${BASE_INVOICE_HEAD}\n${BASE_INVOICE_TAIL}\n`;
}

/**
 * Faulty BR-DE-18 sample: identical to the valid sample except BT-20
 * (cac:PaymentTerms/cbc:Note) carries a #SKONTO# line with a German comma
 * decimal (2,00 instead of 2.00). XRechnung requires uppercase keys and a
 * dot decimal with exactly two fraction digits, so this isolated defect
 * triggers BR-DE-18 and no other official error (asserted in tests).
 */
export function buildSampleXRechnungFaultyBrDe18Xml(): string {
  return buildSampleXRechnungValidXml().replace(
    '  <cac:TaxTotal>',
    '  <cac:PaymentTerms>\n    <cbc:Note>#SKONTO#TAGE=14#PROZENT=2,00#</cbc:Note>\n  </cac:PaymentTerms>\n  <cac:TaxTotal>'
  );
}

/**
 * Faulty BR-CO-15 sample: identical to the valid sample except BT-112
 * (TaxInclusiveAmount) is 1190.01 instead of BT-109 + BT-110 = 1190.00.
 * BT-115 (PayableAmount) follows BT-112 so BR-CO-16 still passes and the
 * isolated defect triggers BR-CO-15 only (asserted in tests).
 */
export function buildSampleXRechnungFaultyBrCo15Xml(): string {
  return buildSampleXRechnungValidXml()
    .replace(
      '<cbc:TaxInclusiveAmount currencyID="EUR">1190.00</cbc:TaxInclusiveAmount>',
      '<cbc:TaxInclusiveAmount currencyID="EUR">1190.01</cbc:TaxInclusiveAmount>'
    )
    .replace(
      '<cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>',
      '<cbc:PayableAmount currencyID="EUR">1190.01</cbc:PayableAmount>'
    );
}

export function buildSampleXRechnungValidFile(): File {
  const xml = buildSampleXRechnungValidXml();
  return new File([xml], SAMPLE_XR_VALID_FILENAME, { type: 'application/xml' });
}

export function buildSampleXRechnungFaultyBt10File(): File {
  const xml = buildSampleXRechnungFaultyBt10Xml();
  return new File([xml], SAMPLE_XR_FAULTY_FILENAME, { type: 'application/xml' });
}

export function buildSampleXRechnungFaultyBrDe18File(): File {
  return new File([buildSampleXRechnungFaultyBrDe18Xml()], SAMPLE_XR_FAULTY_BR_DE_18_FILENAME, {
    type: 'application/xml',
  });
}

export function buildSampleXRechnungFaultyBrCo15File(): File {
  return new File([buildSampleXRechnungFaultyBrCo15Xml()], SAMPLE_XR_FAULTY_BR_CO_15_FILENAME, {
    type: 'application/xml',
  });
}

export type SamplePackId = 'valid' | 'faulty-bt10' | 'faulty-br-de-18' | 'faulty-br-co-15';

export interface SamplePackEntry {
  id: SamplePackId;
  /** Official rule the faulty sample is designed to trigger; null for the valid sample. */
  ruleId: string | null;
  filename: string;
  /** Stable DOM id of the load button (legacy ids kept for valid / faulty-bt10). */
  loadButtonId: string;
  buildXml: () => string;
  buildFile: () => File;
}

/** Downloadable fictional sample pack: one valid file + one isolated defect per rule. */
export const SAMPLE_PACK: SamplePackEntry[] = [
  {
    id: 'valid',
    ruleId: null,
    filename: SAMPLE_XR_VALID_FILENAME,
    loadButtonId: 'einvoice-load-sample-valid',
    buildXml: buildSampleXRechnungValidXml,
    buildFile: buildSampleXRechnungValidFile,
  },
  {
    id: 'faulty-bt10',
    ruleId: 'BR-DE-15',
    filename: SAMPLE_XR_FAULTY_FILENAME,
    loadButtonId: 'einvoice-load-sample-faulty',
    buildXml: buildSampleXRechnungFaultyBt10Xml,
    buildFile: buildSampleXRechnungFaultyBt10File,
  },
  {
    id: 'faulty-br-de-18',
    ruleId: 'BR-DE-18',
    filename: SAMPLE_XR_FAULTY_BR_DE_18_FILENAME,
    loadButtonId: 'einvoice-load-sample-br-de-18',
    buildXml: buildSampleXRechnungFaultyBrDe18Xml,
    buildFile: buildSampleXRechnungFaultyBrDe18File,
  },
  {
    id: 'faulty-br-co-15',
    ruleId: 'BR-CO-15',
    filename: SAMPLE_XR_FAULTY_BR_CO_15_FILENAME,
    loadButtonId: 'einvoice-load-sample-br-co-15',
    buildXml: buildSampleXRechnungFaultyBrCo15Xml,
    buildFile: buildSampleXRechnungFaultyBrCo15File,
  },
];

export interface DemoXmlSnippetLine {
  lineNo: number;
  text: string;
  highlight?: 'ok' | 'error';
  btRef?: string;
}

export const SYNTHETIC_EINVOICE_DEMO = {
  invoiceId: 'DEMO-2026-01',
  issueDateIso: '2026-11-24',
  dueDateIso: '2026-12-24',
  supplierName: 'Nordlicht Consulting GmbH',
  buyerName: 'Stadthaus Musterburg',
  buyerReference: '04011000-99999-42',
  iban: 'DE62370400440532013001',
  currency: 'EUR',
  lineNetCents: 100000,
  taxAmountCents: 19000,
  grossPayableCents: 119000,
  lineCount: 2,
  validXmlLines: [
    { lineNo: 5, text: '<cbc:CustomizationID>...:xrechnung_3.0</cbc:CustomizationID>', btRef: 'BT-24' },
    { lineNo: 7, text: '<cbc:ID>DEMO-2026-01</cbc:ID>', btRef: 'BT-1' },
    { lineNo: 8, text: '<cbc:IssueDate>2026-11-24</cbc:IssueDate>', btRef: 'BT-2' },
    { lineNo: 12, text: '<cbc:BuyerReference>04011000-99999-42</cbc:BuyerReference>', highlight: 'ok', btRef: 'BT-10' },
    { lineNo: 82, text: '<cbc:TaxExclusiveAmount currencyID="EUR">1000.00</cbc:TaxExclusiveAmount>', btRef: 'BT-109' },
    { lineNo: 83, text: '<cbc:TaxInclusiveAmount currencyID="EUR">1190.00</cbc:TaxInclusiveAmount>', highlight: 'ok', btRef: 'BT-112' },
    { lineNo: 84, text: '<cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>', highlight: 'ok', btRef: 'BT-115' },
  ] satisfies DemoXmlSnippetLine[],
  faultyXmlLines: [
    { lineNo: 5, text: '<cbc:CustomizationID>...:xrechnung_3.0</cbc:CustomizationID>', btRef: 'BT-24' },
    { lineNo: 7, text: '<cbc:ID>DEMO-2026-01</cbc:ID>', btRef: 'BT-1' },
    { lineNo: 8, text: '<cbc:IssueDate>2026-11-24</cbc:IssueDate>', btRef: 'BT-2' },
    { lineNo: 12, text: '<!-- MISSING: <cbc:BuyerReference>...</cbc:BuyerReference> -->', highlight: 'error', btRef: 'BT-10 · BR-DE-15' },
    { lineNo: 81, text: '<cbc:TaxExclusiveAmount currencyID="EUR">1000.00</cbc:TaxExclusiveAmount>', btRef: 'BT-109' },
    { lineNo: 82, text: '<cbc:TaxInclusiveAmount currencyID="EUR">1190.00</cbc:TaxInclusiveAmount>', btRef: 'BT-112' },
    { lineNo: 83, text: '<cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>', btRef: 'BT-115' },
  ] satisfies DemoXmlSnippetLine[],
} as const;
