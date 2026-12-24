import type {
  CorrectionGuideEntry,
  EInvoiceLocale,
  FindingSource,
  RuleFinding,
} from '../types';

export const CORRECTION_GUIDE_VERSION = '2026-12-22.1';

const REVIEWED_DATE = '2026-12-22';

/**
 * One plain-language sentence per curated rule, written for accounting
 * staff without XML knowledge (LinkedIn feedback 2026-12-21: error codes
 * must be understandable in plain language). Shown before the technical
 * meaning; the rule itself is unchanged.
 */
const PLAIN_SUMMARIES: Record<string, { de: string; en: string }> = {
  'BR-DE-1': {
    de: 'Der Rechnung fehlt die Kennung, die sie als deutsche XRechnung ausweist – Ihr Programm muss diese Kennung automatisch mitschicken.',
    en: 'The invoice is missing the identifier that marks it as a German XRechnung – your software must include it automatically.',
  },
  'BR-DE-2': {
    de: 'Auf der Rechnung fehlt ein Ansprechpartner des Verkäufers mit Name, Telefon und E-Mail – diese Angaben in den Firmendaten ergänzen.',
    en: 'The invoice has no seller contact person with name, phone and email – add these details to your company data.',
  },
  'BR-DE-15': {
    de: 'Die Referenz des Kunden (bei Behörden die Leitweg-ID) fehlt – ohne sie kann der Empfänger die Rechnung nicht zuordnen und weist sie ab.',
    en: 'The customer reference (the Leitweg-ID for public authorities) is missing – without it the recipient cannot assign the invoice and rejects it.',
  },
  'BR-DE-16': {
    de: 'Ihre Umsatzsteuer-ID oder Steuernummer fehlt auf der Rechnung – sie gehört in die Firmendaten Ihres Rechnungsprogramms.',
    en: 'Your VAT ID or tax number is missing from the invoice – it belongs in your invoicing software’s company data.',
  },
  'BR-DE-17': {
    de: 'Die Rechnungsart (z. B. Rechnung oder Gutschrift) hat einen Code, den die XRechnung nicht erlaubt – im Programm die richtige Rechnungsart wählen.',
    en: 'The invoice type (e.g. invoice or credit note) uses a code XRechnung does not allow – choose the correct invoice type in your software.',
  },
  'BR-DE-18': {
    de: 'Die Skonto-Angabe in den Zahlungsbedingungen ist nicht in der vorgeschriebenen Schreibweise – Skonto-Tage und -Prozent im Programm korrekt hinterlegen.',
    en: 'The early-payment discount (Skonto) in the payment terms is not written in the required format – store the discount days and percentage correctly in your software.',
  },
  'BR-DE-19': {
    de: 'Für die SEPA-Überweisung fehlt eine gültige IBAN des Zahlungsempfängers – Bankverbindung in den Firmendaten prüfen.',
    en: 'A valid IBAN for the SEPA credit transfer is missing – check the bank details in your company data.',
  },
  'BR-DE-21': {
    de: 'Die Rechnung sagt nicht eindeutig, dass sie eine XRechnung in der aktuellen Version ist – Ihr Programm muss die aktuelle Kennung verwenden.',
    en: 'The invoice does not clearly state that it is a current-version XRechnung – your software must use the current identifier.',
  },
  'BR-CO-10': {
    de: 'Die Summe aller Rechnungspositionen stimmt nicht mit der angegebenen Zwischensumme überein – Positionen und Summen nachrechnen.',
    en: 'The invoice lines do not add up to the stated subtotal – recalculate the lines and totals.',
  },
  'BR-CO-13': {
    de: 'Der Nettogesamtbetrag passt nicht zu Positionen, Rabatten und Zuschlägen – die Berechnung im Programm prüfen.',
    en: 'The total net amount does not match the lines, discounts and charges – check the calculation in your software.',
  },
  'BR-CO-14': {
    de: 'Die ausgewiesene Umsatzsteuer insgesamt passt nicht zur Steueraufschlüsselung nach Steuersätzen – beide Angaben müssen gleich sein.',
    en: 'The total VAT shown does not match the VAT breakdown by rate – both figures must be equal.',
  },
  'BR-CO-15': {
    de: 'Der Bruttobetrag ist nicht Netto plus Umsatzsteuer – hier liegt ein Rechen- oder Rundungsfehler vor.',
    en: 'The gross amount is not net plus VAT – there is a calculation or rounding error.',
  },
  'BR-CO-16': {
    de: 'Der zu zahlende Betrag stimmt nicht: Brutto minus bereits gezahlte Beträge muss den Zahlbetrag ergeben.',
    en: 'The amount due is wrong: gross minus amounts already paid must equal the amount payable.',
  },
  'BR-S-08': {
    de: 'Die Bemessungsgrundlage für den Regelsteuersatz passt nicht zu den Positionen mit diesem Steuersatz.',
    en: 'The taxable base for the standard VAT rate does not match the lines taxed at that rate.',
  },
  'BR-E-08': {
    de: 'Bei steuerbefreiten Umsätzen (z. B. Kleinunternehmer) fehlen Bemessungsgrundlage oder der Befreiungsgrund auf der Rechnung.',
    en: 'For VAT-exempt sales (e.g. small-business scheme) the taxable base or the exemption reason is missing.',
  },
  'BR-AE-08': {
    de: 'Bei Reverse Charge (§ 13b UStG) passen Bemessungsgrundlage oder der Hinweis auf die Steuerschuldnerschaft des Empfängers nicht.',
    en: 'For reverse charge (§ 13b UStG) the taxable base or the note that the recipient owes the VAT does not match.',
  },
  'TK-DECIMAL-LEXICAL': {
    de: 'Ein Betrag steht mit deutschem Komma in der Datei – in der E-Rechnung müssen Beträge mit Punkt geschrieben werden, das macht Ihr Programm automatisch.',
    en: 'An amount uses a German decimal comma in the file – e-invoice amounts must use a dot, which your software should do automatically.',
  },
  'TK-PL-IBAN-CHECKSUM': {
    de: 'Die IBAN ist vermutlich falsch abgetippt – ihre Prüfziffer stimmt nicht, bitte die Bankverbindung kontrollieren.',
    en: 'The IBAN was probably mistyped – its check digits do not match, so please verify the bank details.',
  },
  'TK-PL-DUE-BEFORE-ISSUE': {
    de: 'Das Zahlungsziel liegt vor dem Rechnungsdatum – eines der beiden Daten ist falsch.',
    en: 'The payment due date is before the invoice date – one of the two dates is wrong.',
  },
  'TK-PL-BUYER-REF-MISSING': {
    de: 'Hinweis: Ohne Kundenreferenz (bei Behörden die Leitweg-ID) wird die Rechnung von öffentlichen Stellen abgewiesen.',
    en: 'Note: without a customer reference (the Leitweg-ID for public authorities) public-sector recipients reject the invoice.',
  },
  XSD: {
    de: 'Die Datei ist technisch falsch aufgebaut – das kann nur das Programm beheben, das die Rechnung erzeugt hat; bitte den Absender bzw. Software-Anbieter kontaktieren.',
    en: 'The file is technically malformed – only the software that created it can fix this; please contact the sender or software provider.',
  },
};

interface BilingualGuideTemplate {
  ruleId: string;
  source: FindingSource;
  officialRule: boolean;
  businessTerms: string[];
  documentationLinks: string[];
  de: {
    title: string;
    meaning: string;
    likelyCauses: string[];
    correctionSteps: string[];
  };
  en: {
    title: string;
    meaning: string;
    likelyCauses: string[];
    correctionSteps: string[];
  };
}

const CURATED_GUIDES: Record<string, BilingualGuideTemplate> = {
  'BR-DE-1': {
    ruleId: 'BR-DE-1',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BG-2'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Angabe der Prozess-Spezifikation (BG-2) fehlt oder weicht ab',
      meaning: 'Eine XRechnung benötigt eine eindeutige Geschäftsvorfall-Kennung (BG-2 / BT-23).',
      likelyCauses: ['ProfileID fehlt im XML-Kopf oder enthält einen veralteten Wert.'],
      correctionSteps: [
        'Prüfen Sie cbc:ProfileID (UBL) bzw. ram:BusinessProcessSpecifiedDocumentContextParameter/ram:ID (CII).',
        'Setzen Sie urn:fdc:peppol.eu:2017:poacc:billing:01:1.0.',
      ],
    },
    en: {
      title: 'Missing or invalid Business Process (BG-2)',
      meaning: 'XRechnung requires a standard process specification identifier (BT-23).',
      likelyCauses: ['Missing or non-standard ProfileID in the document header.'],
      correctionSteps: [
        'Inspect cbc:ProfileID (UBL) or ram:BusinessProcessSpecifiedDocumentContextParameter/ram:ID (CII).',
        'Set it to urn:fdc:peppol.eu:2017:poacc:billing:01:1.0.',
      ],
    },
  },
  'BR-DE-2': {
    ruleId: 'BR-DE-2',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BG-4', 'BT-41', 'BT-42', 'BT-43'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Kontaktdaten des Verkäufers (BG-6) unvollständig',
      meaning: 'In Deutschland müssen Name (BT-41), Telefonnummer (BT-42) und E-Mail-Adresse (BT-43) eines Ansprechpartners beim Verkäufer angegeben werden.',
      likelyCauses: ['Das Element Contact / DefinedTradeContact des Verkäufers fehlt oder eines der drei Felder ist leer.'],
      correctionSteps: [
        'Ergänzen Sie cac:AccountingSupplierParty/cac:Party/cac:Contact mit Name, Telephone und ElectronicMail (UBL).',
        'Ergänzen Sie ram:SellerTradeParty/ram:DefinedTradeContact mit PersonName, TelephoneUniversalCommunication und EmailURIUniversalCommunication (CII).',
      ],
    },
    en: {
      title: 'Incomplete seller contact details (BG-6)',
      meaning: 'XRechnung mandates seller contact name (BT-41), telephone (BT-42), and email (BT-43).',
      likelyCauses: ['Seller Contact element omitted or missing phone/email.'],
      correctionSteps: [
        'Populate Contact Name, Telephone, and ElectronicMail on the seller party.',
        'Validate again locally until BR-DE-2 clears.',
      ],
    },
  },
  'BR-DE-15': {
    ruleId: 'BR-DE-15',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-10'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Käuferreferenz / Leitweg-ID (BT-10) fehlt',
      meaning: 'Jede XRechnung muss eine nicht-leere Käuferreferenz (BT-10, bei öffentlichen Auftraggebern die Leitweg-ID) enthalten.',
      likelyCauses: [
        'Das Pflichtfeld BuyerReference wurde im ERP-Export nicht befüllt.',
        'Im B2G-Auftrag wurde die vom Auftraggeber mitgeteilte Leitweg-ID nicht hinterlegt.',
      ],
      correctionSteps: [
        'Fragen Sie die Leitweg-ID bzw. interne Käuferreferenz (BT-10) beim Rechnungsempfänger an.',
        'Tragen Sie den Wert in cbc:BuyerReference (UBL) bzw. ram:BuyerReference (CII) ein.',
        'Exportieren Sie das XML neu und wiederholen Sie die Prüfung.',
      ],
    },
    en: {
      title: 'Missing Buyer Reference / Leitweg-ID (BT-10)',
      meaning: 'XRechnung strictly requires a non-empty buyer reference (BT-10), such as a Leitweg-ID for public authorities.',
      likelyCauses: [
        'BuyerReference element omitted in the accounting export.',
        'Leitweg-ID or internal buyer cost center missing from customer master data.',
      ],
      correctionSteps: [
        'Obtain the valid buyer reference / Leitweg-ID (BT-10) from the recipient.',
        'Populate cbc:BuyerReference (UBL) or ram:BuyerReference (CII).',
        'Re-export the XML invoice and re-run validation.',
      ],
    },
  },
  'BR-DE-16': {
    ruleId: 'BR-DE-16',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-31', 'BT-32'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Steuerregistrierung des Verkäufers (BT-31 / BT-32) fehlt',
      meaning: 'In Deutschland muss entweder die Umsatzsteuer-Identifikationsnummer (BT-31, z. B. DE123456789) oder die nationale Steuernummer (BT-32, Schema FC) des Verkäufers angegeben sein.',
      likelyCauses: [
        'Weder USt-IdNr. noch Steuernummer wurden im Verkäufer-Block hinterlegt.',
        'Die Steuernummer wurde im falschen Schema-Attribut (schemeID="FC" statt VAT bzw. fehlende schemeID) exportiert.',
      ],
      correctionSteps: [
        'Ergänzen Sie BT-31 (PartyTaxScheme mit TaxScheme/ID = VAT) oder BT-32 (TaxScheme/ID = FC).',
        'Achten Sie darauf, dass keine Leerzeichen oder Bindestriche in der USt-IdNr. stehen.',
      ],
    },
    en: {
      title: 'Missing seller VAT ID or local tax registration (BT-31 / BT-32)',
      meaning: 'XRechnung requires the seller to supply either a VAT identifier (BT-31) or a local tax number (BT-32, scheme FC).',
      likelyCauses: [
        'Seller PartyTaxScheme omitted from ERP company master data.',
        'Incorrect TaxScheme ID (must be VAT for BT-31 or FC for BT-32).',
      ],
      correctionSteps: [
        'Add seller VAT ID in BT-31 (TaxScheme ID VAT) or local tax number in BT-32 (TaxScheme ID FC).',
        'Remove spaces from the VAT identifier before re-exporting.',
      ],
    },
  },
  'BR-DE-17': {
    ruleId: 'BR-DE-17',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-3'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Unzulässiger Rechnungsartcode (BT-3) für XRechnung',
      meaning: 'In XRechnung sind für BT-3 nur ausgewählte UNTDID-1001-Codes zulässig (z. B. 326, 380, 381, 384, 389, 875, 876, 877).',
      likelyCauses: ['ERP exportiert einen nicht unterstützten Code oder gemappte Storno-/Gutschriftsart.'],
      correctionSteps: [
        'Prüfen Sie cbc:InvoiceTypeCode / cbc:CreditNoteTypeCode (UBL) bzw. ram:TypeCode (CII).',
        'Verwenden Sie 380 für Handelsrechnung oder 381 für Gutschrift.',
      ],
    },
    en: {
      title: 'Unsupported Invoice Type Code (BT-3) in XRechnung',
      meaning: 'XRechnung restricts BT-3 to approved UNTDID 1001 codes (such as 326, 380, 381, 384, 389, 875, 876, 877).',
      likelyCauses: ['Export uses a proprietary or disallowed document type code.'],
      correctionSteps: [
        'Set InvoiceTypeCode / CreditNoteTypeCode (UBL) or TypeCode (CII) to an approved code such as 380 or 381.',
      ],
    },
  },
  'BR-DE-18': {
    ruleId: 'BR-DE-18',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-20'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Maschinenlesbare Skonto-Syntax in den Zahlungsbedingungen (BT-20) verletzt',
      meaning: 'Enthält BT-20 Skonto-Angaben, verlangt XRechnung eine strikt strukturierte Zeile beginnend mit #SKONTO#TAGE=...#PROZENT=...# (Großbuchstaben, Punkt als Dezimaltrenner).',
      likelyCauses: [
        'Freitext wie „2 % Skonto innerhalb 14 Tagen“ steht zusammen mit oder statt der #SKONTO#-Zeile.',
        'Deutsches Komma (2,00) statt XML-Punkt (2.00) bei PROZENT oder BASISBETRAG, oder kleingeschriebene Schlüsselwörter.',
      ],
      correctionSteps: [
        'Formatieren Sie jede Skontostufe exakt als #SKONTO#TAGE=14#PROZENT=2.00# (optional #BASISBETRAG=1190.00#) und schließen Sie jede Zeile mit # ab.',
        'Setzen Sie normale Freitext-Zahlungshinweise in BT-22 (Note) statt hinter die #SKONTO#-Zeile.',
      ],
    },
    en: {
      title: 'Invalid machine-readable #SKONTO# syntax in payment terms (BT-20)',
      meaning: 'When Skonto early-payment discounts appear in BT-20 under XRechnung, lines must match #SKONTO#TAGE=<int>#PROZENT=<dot-2-decimals># (optionally #BASISBETRAG=<dot-2-decimals>#) with uppercase keys.',
      likelyCauses: [
        'Prose discount text mixed into BT-20 instead of strict #SKONTO# tokens.',
        'Comma decimal separator (e.g. 2,00 instead of 2.00), missing trailing #, or lowercase keywords.',
      ],
      correctionSteps: [
        'Format each discount tier on its own line as #SKONTO#TAGE=14#PROZENT=2.00# with dot decimals.',
        'Move human-readable prose explanations into BT-22 (Note).',
      ],
    },
  },
  'BR-DE-19': {
    ruleId: 'BR-DE-19',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-81', 'BT-84'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Zahlungskonto / IBAN bei SEPA-Überweisung (Code 58) ungültig',
      meaning: 'Bei Angabe des Zahlungsmittelcodes 58 (SEPA-Überweisung) muss BT-84 eine nach Modulo-97 gültige IBAN sein.',
      likelyCauses: ['Zahlendreher oder Leerzeichen-/Ländercodefehler in der Empfänger-IBAN.'],
      correctionSteps: [
        'Prüfen Sie die Empfänger-IBAN in BT-84 Zeichen für Zeichen.',
        'Entfernen Sie ungültige Sonderzeichen und testen Sie die Prüfsumme erneut.',
      ],
    },
    en: {
      title: 'Invalid Payee IBAN for SEPA credit transfer (BR-DE-19)',
      meaning: 'When PaymentMeansCode 58 (SEPA credit transfer) is used, the account ID (BT-84) must pass IBAN mod-97 validation.',
      likelyCauses: ['Typo, wrong check digits, or truncated IBAN in PayeeFinancialAccount.'],
      correctionSteps: [
        'Verify the full payee IBAN (BT-84) and correct any transposed characters.',
      ],
    },
  },
  'BR-DE-21': {
    ruleId: 'BR-DE-21',
    source: 'XRECHNUNG',
    officialRule: true,
    businessTerms: ['BT-24'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'XRechnung-Spezifikationskennung (BT-24) fehlt oder ist veraltet',
      meaning: 'BT-24 muss bei XRechnung 3.0 exakt urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0 lauten.',
      likelyCauses: ['Veraltete XRechnung-2.x-Kennung oder bloße EN-16931-Kennung im Export.'],
      correctionSteps: [
        'Aktualisieren Sie CustomizationID (UBL) bzw. GuidelineSpecifiedDocumentContextParameter/ID (CII) auf XRechnung 3.0.',
      ],
    },
    en: {
      title: 'Missing or outdated XRechnung CustomizationID (BT-24)',
      meaning: 'XRechnung 3.0 requires CustomizationID urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0.',
      likelyCauses: ['Export uses legacy XRechnung 2.x or plain EN 16931 identifier.'],
      correctionSteps: [
        'Update BT-24 in your ERP export profile to the current XRechnung 3.0 identifier.',
      ],
    },
  },
  'BR-CO-10': {
    ruleId: 'BR-CO-10',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-106', 'BT-131'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-10/'],
    de: {
      title: 'Summe der Positions-Nettobeträge (BT-106) stimmt nicht',
      meaning: 'BT-106 (LineExtensionAmount) muss exakt der Summe aller Positions-Nettobeträge (BT-131) entsprechen.',
      likelyCauses: ['Rundungsdifferenz zwischen Zeilen und Summenblock oder fehlende Rechnungsposition.'],
      correctionSteps: [
        'Vergleichen Sie die berechnete Positionssumme im Tab "Rechenprüfung" mit BT-106.',
        'Korrigieren Sie die Zeilen-Nettobeträge oder BT-106 auf den exakten Wert.',
      ],
    },
    en: {
      title: 'Sum of invoice line net amounts mismatch (BT-106 vs sum(BT-131))',
      meaning: 'BT-106 (LineExtensionAmount) must equal the exact sum of all BT-131 line net amounts.',
      likelyCauses: ['Line rounding mismatch or omitted line item in export.'],
      correctionSteps: [
        'Compare the computed total in the Arithmetic Checks tab against BT-106.',
        'Update either individual BT-131 line totals or BT-106 in the source export.',
      ],
    },
  },
  'BR-CO-13': {
    ruleId: 'BR-CO-13',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-106', 'BT-107', 'BT-108', 'BT-109'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-13/'],
    de: {
      title: 'Gesamtbetrag ohne USt. (BT-109) rechnerisch fehlerhaft',
      meaning: 'BT-109 muss exakt BT-106 - BT-107 (Nachlässe) + BT-108 (Zuschläge) ergeben.',
      likelyCauses: ['Dokumentenabschlag/-zuschlag nicht in LegalMonetaryTotal verrechnet.'],
      correctionSteps: [
        'Prüfen Sie Nachlässe (BT-107) und Zuschläge (BT-108) im Abschnitt "Rechenprüfung".',
      ],
    },
    en: {
      title: 'Tax-exclusive total calculation mismatch (BT-109)',
      meaning: 'BT-109 must equal BT-106 - BT-107 (allowances) + BT-108 (charges).',
      likelyCauses: ['Document-level allowance or charge omitted from TaxExclusiveAmount.'],
      correctionSteps: [
        'Inspect BT-106, BT-107, BT-108, and BT-109 in the Arithmetic Checks tab.',
      ],
    },
  },
  'BR-CO-14': {
    ruleId: 'BR-CO-14',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-110', 'BT-117'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-14/'],
    de: {
      title: 'Gesamt-USt.-Betrag (BT-110) stimmt nicht mit Steueraufschlüsselung (BT-117) überein',
      meaning: 'BT-110 (TaxTotal/TaxAmount) muss der exakten Summe aller BT-117-Steuerbeträge je Kategorie entsprechen.',
      likelyCauses: ['Manuelle Steuerkorrektur ohne Aktualisierung von TaxSubtotal.'],
      correctionSteps: ['Gleichen Sie TaxTotal/TaxAmount mit der Summe der TaxSubtotal/TaxAmount-Werte ab.'],
    },
    en: {
      title: 'Total VAT amount (BT-110) does not match sum of VAT category tax amounts (BT-117)',
      meaning: 'BT-110 must exactly equal the sum of all BT-117 category tax amounts.',
      likelyCauses: ['Header TaxAmount differs from TaxSubtotal rows due to manual override.'],
      correctionSteps: ['Reconcile TaxTotal/TaxAmount with the sum of TaxSubtotal/TaxAmount entries.'],
    },
  },
  'BR-CO-15': {
    ruleId: 'BR-CO-15',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-109', 'BT-110', 'BT-112'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-15/'],
    de: {
      title: 'Bruttobetrag (BT-112) ergibt nicht Netto + USt.',
      meaning: 'BT-112 (TaxInclusiveAmount) muss exakt BT-109 + BT-110 ergeben.',
      likelyCauses: ['Rundungsabweichung zwischen Positionsebene und Rechnungsendsumme.'],
      correctionSteps: ['Korrigieren Sie BT-112 in Ihrem ERP auf den exakt addierten Bruttowert BT-109 + BT-110.'],
    },
    en: {
      title: 'Tax-inclusive amount (BT-112) does not equal BT-109 + BT-110',
      meaning: 'Invoice gross amount (BT-112) must equal TaxExclusiveAmount (BT-109) plus TaxAmount (BT-110).',
      likelyCauses: ['Header rounding discrepancy against VAT breakdown.'],
      correctionSteps: ['Align TaxInclusiveAmount (BT-112) to equal BT-109 + BT-110 cleanly.'],
    },
  },
  'BR-CO-16': {
    ruleId: 'BR-CO-16',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-112', 'BT-113', 'BT-114', 'BT-115'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-16/'],
    de: {
      title: 'Fälliger Zahlbetrag (BT-115) stimmt nicht überein',
      meaning: 'BT-115 (PayableAmount) muss exakt BT-112 - BT-113 (Vorauszahlung) + BT-114 (Rundungsbetrag) ergeben.',
      likelyCauses: ['Anzahlung (BT-113) oder Skonto/Rundungsbetrag (BT-114) falsch verbucht.'],
      correctionSteps: [
        'Prüfen Sie Vorauszahlungen (BT-113) und Rundung (BT-114) in der Summenübersicht.',
        'Setzen Sie BT-115 exakt auf BT-112 - BT-113 + BT-114.',
      ],
    },
    en: {
      title: 'Amount due for payment (BT-115) calculation mismatch',
      meaning: 'PayableAmount (BT-115) must equal BT-112 - BT-113 (paid amount) + BT-114 (rounding amount).',
      likelyCauses: ['Prepaid deposit or rounding adjustment not reflected in PayableAmount.'],
      correctionSteps: [
        'Check PrepaidAmount (BT-113) and PayableRoundingAmount (BT-114) in the Arithmetic tab.',
      ],
    },
  },
  'BR-S-08': {
    ruleId: 'BR-S-08',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-116', 'BT-118', 'BT-131'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-S-08/'],
    de: {
      title: 'Bemessungsgrundlage der USt.-Kategorie S (BT-116) weicht ab',
      meaning: 'Für jedes USt.-Segment (z. B. Kategorie S / 19 %) muss BT-116 der Summe der zugehörigen Netto-Positionen abzgl. Nachlässe zzgl. Zuschläge entsprechen.',
      likelyCauses: ['Steuerklasse einer Position weicht vom Steuersubtotal-Satz ab.'],
      correctionSteps: [
        'Prüfen Sie in allen Positionen (BT-151/BT-152), ob Steuersatz und Kategorie korrekt der Steueraufschlüsselung (BT-118/BT-119) zugeordnet sind.',
      ],
    },
    en: {
      title: 'Standard VAT category taxable base (BT-116) mismatch',
      meaning: 'TaxSubtotal TaxableAmount for category S must match the net lines, charges, and allowances assigned to that rate.',
      likelyCauses: ['Line VAT rate or category differs from the summary TaxSubtotal bucket.'],
      correctionSteps: ['Align line ClassifiedTaxCategory / ApplicableTradeTax with the TaxSubtotal summary rows.'],
    },
  },
  'BR-E-08': {
    ruleId: 'BR-E-08',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-116', 'BT-118', 'BT-120', 'BT-121'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-E-08/'],
    de: {
      title: 'Steuerbefreite Kategorie E (z. B. § 19 UStG): Bemessungsgrundlage / Begründung fehlt',
      meaning: 'Bei Kategorie E (0 % steuerbefreit) müssen BT-116 mit der Summe der E-Positionen übereinstimmen sowie ein Befreiungsgrund (BT-120 / BT-121) hinterlegt sein.',
      likelyCauses: [
        'Kleinunternehmer-Rechnung nutzt irrtümlich Kategorie Z oder S mit 0 % statt Kategorie E.',
        'TaxExemptionReason (BT-120) bzw. TaxExemptionReasonCode (BT-121) fehlt im Steuerblock.',
      ],
      correctionSteps: [
        'Setzen Sie den Kategoriecode auf E mit Steuersatz 0.00.',
        'Ergänzen Sie einen klaren Steuerbefreiungsgrund in BT-120 (z. B. „Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG“).',
      ],
    },
    en: {
      title: 'Exempt VAT category E (e.g. § 19 UStG): Taxable base or exemption reason mismatch',
      meaning: 'For VAT category E (exempt at 0%), BT-116 must match the sum of category-E net lines and a valid exemption reason (BT-120 / BT-121) is required.',
      likelyCauses: [
        'Invoice uses category Z or S at 0% instead of exempt category E.',
        'Missing TaxExemptionReason (BT-120) in TaxSubtotal.',
      ],
      correctionSteps: [
        'Set category code E with Percent 0.00 on lines and TaxSubtotal.',
        'Populate TaxExemptionReason (BT-120) stating the statutory exemption ground.',
      ],
    },
  },
  'BR-AE-08': {
    ruleId: 'BR-AE-08',
    source: 'EN16931',
    officialRule: true,
    businessTerms: ['BT-116', 'BT-118', 'BT-120', 'BT-121'],
    documentationLinks: ['https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-AE-08/'],
    de: {
      title: 'Reverse Charge Kategorie AE (§ 13b UStG): Bemessungsgrundlage / Begründung prüfen',
      meaning: 'Bei Steuerschuldumkehr (Kategorie AE, 0 %) muss BT-116 der Summe der AE-Nettopositionen entsprechen und ein Hinweis auf die Umkehr der Steuerschuldnerschaft (BT-120/BT-121, z. B. ATEU-AE) vorliegen.',
      likelyCauses: [
        'Positions-Steuerkategorie und TaxSubtotal verwenden unterschiedliche Codes (z. B. Z statt AE).',
        'Pflichthinweis „Steuerschuldnerschaft des Leistungsempfängers“ in BT-120 fehlt.',
      ],
      correctionSteps: [
        'Setzen Sie Kategoriecode AE (0.00 %) konsistent auf Positions- und Summenebene.',
        'Hinterlegen Sie BT-121 = AE sowie BT-120 mit Hinweis auf § 13b UStG / Reverse Charge.',
      ],
    },
    en: {
      title: 'Reverse Charge VAT category AE (§ 13b UStG): Taxable base or reason mismatch',
      meaning: 'For Reverse Charge category AE (0%), BT-116 must match the sum of AE net lines and include a reverse-charge exemption reason (BT-120/BT-121).',
      likelyCauses: [
        'Line tax category and TaxSubtotal mismatch (e.g. Z instead of AE).',
        'Missing reverse-charge reason text in BT-120.',
      ],
      correctionSteps: [
        'Assign category code AE with 0.00% consistently on lines and TaxSubtotal.',
        'Populate BT-121 = AE and BT-120 indicating reverse charge / § 13b UStG.',
      ],
    },
  },
  'TK-DECIMAL-LEXICAL': {
    ruleId: 'TK-DECIMAL-LEXICAL',
    source: 'TABKLAR',
    officialRule: false,
    businessTerms: ['BT-115', 'BT-129', 'BT-131', 'BT-146'],
    documentationLinks: ['https://www.w3.org/TR/xmlschema-2/#decimal'],
    de: {
      title: 'Deutsches Komma statt XML-Punkt in Dezimalzahl',
      meaning: 'XML-E-Rechnungen (xs:decimal) erfordern einen Punkt als Dezimaltrennzeichen (z. B. 1234.56) und erlauben keine Kommas oder Tausenderpunkte.',
      likelyCauses: ['Zahlen wurden mit deutschem Zahlenformat (12,50) statt neutraler Punktnotation exportiert.'],
      correctionSteps: [
        'Ersetzen Sie Kommas durch Dezimalpunkte und entfernen Sie Tausendertrennzeichen im XML-Export.',
      ],
    },
    en: {
      title: 'Non-standard decimal syntax (comma instead of dot)',
      meaning: 'XML schema xs:decimal requires an optional sign and dot decimal separator (e.g. 1234.56), never commas or thousands separators.',
      likelyCauses: ['Numbers exported with locale formatting such as commas instead of dots.'],
      correctionSteps: ['Format numeric fields using standard dot notation before exporting XML.'],
    },
  },
  'TK-PL-IBAN-CHECKSUM': {
    ruleId: 'TK-PL-IBAN-CHECKSUM',
    source: 'TABKLAR',
    officialRule: false,
    businessTerms: ['BT-84'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'IBAN besteht Modulo-97-Prüfzifferntest nicht',
      meaning: 'Die angegebene IBAN enthält vermutlich einen Tippfehler bei Ländercode, Prüfziffer oder Kontonummer.',
      likelyCauses: ['Zahlendreher bei manueller Stammdatenpflege.'],
      correctionSteps: ['Kontrollieren Sie die IBAN anhand der Bankverbindung des Zahlungsempfängers.'],
    },
    en: {
      title: 'IBAN failed mod-97 checksum plausibility check',
      meaning: 'The supplied IBAN fails standard international mod-97 validation.',
      likelyCauses: ['Typographical error or incorrect check digits in vendor master data.'],
      correctionSteps: ['Verify the IBAN characters against the vendor’s bank details.'],
    },
  },
  'TK-PL-DUE-BEFORE-ISSUE': {
    ruleId: 'TK-PL-DUE-BEFORE-ISSUE',
    source: 'TABKLAR',
    officialRule: false,
    businessTerms: ['BT-2', 'BT-9'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Fälligkeitsdatum liegt vor Rechnungsdatum',
      meaning: 'Das Zahlungsziel (BT-9) liegt kalendarisch vor dem Ausstellungsdatum (BT-2).',
      likelyCauses: ['Vertauschtes Datum oder negatives Zahlungsziel in den Stammdaten.'],
      correctionSteps: ['Prüfen Sie Ausstellungsdatum (BT-2) und Fälligkeitsdatum (BT-9) im Ausgangsbeleg.'],
    },
    en: {
      title: 'Due date precedes invoice issue date',
      meaning: 'The payment due date (BT-9) is chronologically earlier than IssueDate (BT-2).',
      likelyCauses: ['Swapped date fields or negative payment term days.'],
      correctionSteps: ['Correct BT-2 or BT-9 in your billing system before sending.'],
    },
  },
  'TK-PL-BUYER-REF-MISSING': {
    ruleId: 'TK-PL-BUYER-REF-MISSING',
    source: 'TABKLAR',
    officialRule: false,
    businessTerms: ['BT-10'],
    documentationLinks: ['https://xeinkauf.de/xrechnung/'],
    de: {
      title: 'Hinweis: Käuferreferenz (BT-10) für XRechnung erforderlich',
      meaning: 'Ohne Leitweg-ID oder Käuferreferenz in BT-10 wird eine XRechnung von öffentlichen Stellen automatisch abgewiesen.',
      likelyCauses: ['Feld im ERP leer gelassen.'],
      correctionSteps: ['Hinterlegen Sie die vom Empfänger angegebene Referenz in BT-10.'],
    },
    en: {
      title: 'Advisory: Missing Buyer Reference (BT-10) for XRechnung',
      meaning: 'Without BT-10 populated, public-sector XRechnung portals reject the document automatically.',
      likelyCauses: ['BuyerReference omitted during invoice generation.'],
      correctionSteps: ['Populate BT-10 with the recipient’s Leitweg-ID or internal buyer code.'],
    },
  },
  XSD: {
    ruleId: 'XSD',
    source: 'SCHEMA',
    officialRule: true,
    businessTerms: [],
    documentationLinks: ['https://docs.oasis-open.org/ubl/UBL-2.1.html'],
    de: {
      title: 'XML-Schema-Verstoß (UBL 2.1 / UN/CEFACT CII)',
      meaning: 'Das XML-Dokument verletzt die strukturelle Reihenfolge, Elementnamen oder Datentypen des offiziellen XSD-Schemas.',
      likelyCauses: [
        'Falsche Elementreihenfolge innerhalb eines UBL- oder CII-Blocks.',
        'Ungültiges Datums- oder Dezimalformat laut XSD-Typdefinition.',
      ],
      correctionSteps: [
        'Lesen Sie die genaue Element- und Zeilenangabe in der Fundstelle.',
        'Prüfen Sie Elementreihenfolge und Namespace gegen das jeweilige Schema (UBL 2.1 oder CII D16B).',
      ],
    },
    en: {
      title: 'XML Schema structure/datatype violation (XSD)',
      meaning: 'The XML instance violates element ordering, required child tags, or datatype definitions in the official UBL 2.1 / CII D16B schema.',
      likelyCauses: [
        'Out-of-order child elements or unknown element names.',
        'Malformed XML date or numeric literal failing XSD lexical rules.',
      ],
      correctionSteps: [
        'Check the exact line and element path reported in the finding details.',
        'Align element sequence and namespaces with UBL 2.1 or UN/CEFACT CII D16B.',
      ],
    },
  },
};

export function lookupCorrectionGuide(
  ruleId: string,
  locale: EInvoiceLocale
): CorrectionGuideEntry | null {
  const normalizedId = ruleId.trim();
  const key =
    normalizedId.startsWith('XSD-') || normalizedId === 'XML-PARSE' ? 'XSD' : normalizedId;
  const tpl = CURATED_GUIDES[key];
  if (!tpl) {
    return null;
  }
  const localized = locale === 'de-DE' ? tpl.de : tpl.en;
  return {
    ruleId: tpl.ruleId,
    source: tpl.source,
    title: localized.title,
    plainSummary: PLAIN_SUMMARIES[key]?.[locale === 'de-DE' ? 'de' : 'en'] ?? localized.meaning,
    meaning: localized.meaning,
    likelyCauses: localized.likelyCauses,
    correctionSteps: localized.correctionSteps,
    businessTerms: tpl.businessTerms,
    documentationLinks: tpl.documentationLinks,
    officialRule: tpl.officialRule,
    reviewed: true,
    reviewedDate: REVIEWED_DATE,
  };
}

export function enrichFindingsWithCorrectionGuides(
  findings: RuleFinding[],
  locale: EInvoiceLocale
): RuleFinding[] {
  return findings.map((f) => ({
    ...f,
    correctionGuide: lookupCorrectionGuide(f.ruleId, locale),
  }));
}
