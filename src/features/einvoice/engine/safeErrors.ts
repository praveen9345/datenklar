import type { EInvoiceLocale, SafeErrorCode, SafeValidationError, ValidationProgressStage } from '../types';

const SECURITY_REJECTED_CODES = new Set<SafeErrorCode>([
  'DISALLOWED_ARCHIVE',
  'UNSUPPORTED_PDF_V1',
  'DISALLOWED_EXECUTABLE',
  'DISALLOWED_BINARY_OR_NULL',
  'DISALLOWED_DOCTYPE',
  'DISALLOWED_ENTITY',
  'DISALLOWED_EXTERNAL_ENTITY_REF',
  'DISALLOWED_XINCLUDE',
  'DISALLOWED_EXTERNAL_SCHEMA_LOCATION',
  'UNSAFE_PROCESSING_INSTRUCTION',
  'EXCESSIVE_DEPTH',
  'EXCESSIVE_ELEMENTS',
  'EXCESSIVE_TEXT_PER_FIELD',
  'EXCESSIVE_TOTAL_TEXT',
  'EXCESSIVE_INVOICE_LINES',
]);

const FALLBACK_COPY: Record<
  SafeErrorCode,
  {
    'de-DE': { title: string; message: string };
    'en-GB': { title: string; message: string };
  }
> = {
  INVALID_EXTENSION: {
    'de-DE': {
      title: 'Ungültige Dateiendung',
      message: 'Bitte wählen Sie eine XML-Rechnungsdatei (.xml) oder ein ZUGFeRD-/Factur-X-PDF (.pdf) aus.',
    },
    'en-GB': {
      title: 'Invalid file extension',
      message: 'Please select an XML invoice file (.xml) or a ZUGFeRD/Factur-X PDF (.pdf).',
    },
  },
  INVALID_MIME: {
    'de-DE': {
      title: 'Nicht unterstützter Dateityp',
      message: 'Der Dateityp entspricht nicht einer XML-E-Rechnung (application/xml oder text/xml).',
    },
    'en-GB': {
      title: 'Unsupported file MIME type',
      message: 'The supplied MIME type is not accepted for XML e-invoice validation.',
    },
  },
  EMPTY_FILE: {
    'de-DE': {
      title: 'Leere Datei',
      message: 'Die ausgewählte Datei enthält keinen Inhalt.',
    },
    'en-GB': {
      title: 'Empty file',
      message: 'The selected file contains no content.',
    },
  },
  FILE_TOO_LARGE: {
    'de-DE': {
      title: 'Datei überschreitet 5 MB',
      message: 'E-Rechnungen (XML oder ZUGFeRD-/Factur-X-PDF) sind lokal auf maximal 5 MB begrenzt.',
    },
    'en-GB': {
      title: 'File exceeds 5 MB limit',
      message: 'E-invoices (XML or ZUGFeRD/Factur-X PDF) are limited to 5 MB for safe browser processing.',
    },
  },
  DISALLOWED_ARCHIVE: {
    'de-DE': {
      title: 'Archiv- oder ZIP-Container abgelehnt',
      message: 'Archivdateien (z. B. ZIP, GZIP, Office-Container) werden aus Sicherheitsgründen abgelehnt.',
    },
    'en-GB': {
      title: 'Archive or ZIP container rejected',
      message: 'Archive containers (ZIP, GZIP, OOXML) are rejected for security reasons.',
    },
  },
  UNSUPPORTED_PDF_V1: {
    'de-DE': {
      title: 'PDF-Inhalt in einer .xml-Datei erkannt',
      message:
        'Diese Datei ist ein PDF (z. B. ZUGFeRD/Factur-X), trägt aber die Endung .xml. Bitte wählen Sie sie als .pdf aus — TabKlar extrahiert dann lokal das eingebettete Rechnungs-XML und prüft es.',
    },
    'en-GB': {
      title: 'PDF content detected in an .xml file',
      message:
        'This file is a PDF (e.g. ZUGFeRD/Factur-X) but carries an .xml extension. Please select it as .pdf — TabKlar then extracts the embedded invoice XML locally and validates it.',
    },
  },
  PDF_NO_EMBEDDED_XML: {
    'de-DE': {
      title: 'Kein eingebettetes Rechnungs-XML im PDF gefunden',
      message:
        'Dieses PDF enthält kein eingebettetes E-Rechnungs-XML (factur-x.xml, zugferd-invoice.xml oder xrechnung.xml) und ist daher keine prüfbare ZUGFeRD-/Factur-X-Rechnung. Bitte fordern Sie beim Absender eine E-Rechnung als XML oder ZUGFeRD-/Factur-X-PDF an.',
    },
    'en-GB': {
      title: 'No embedded invoice XML found in this PDF',
      message:
        'This PDF contains no embedded e-invoice XML (factur-x.xml, zugferd-invoice.xml or xrechnung.xml), so it is not a validatable ZUGFeRD/Factur-X invoice. Please ask the sender for an e-invoice as XML or a ZUGFeRD/Factur-X PDF.',
    },
  },
  PDF_EXTRACTION_FAILED: {
    'de-DE': {
      title: 'PDF konnte nicht gelesen werden',
      message:
        'Dieses PDF ist beschädigt, passwortgeschützt oder kein gültiges PDF, sodass kein eingebettetes Rechnungs-XML extrahiert werden konnte. Bitte wählen Sie die Originaldatei als .pdf oder das Rechnungs-XML (.xml).',
    },
    'en-GB': {
      title: 'PDF could not be read',
      message:
        'This PDF is damaged, password-protected or not a valid PDF, so no embedded invoice XML could be extracted. Please select the original file as .pdf or the invoice XML (.xml).',
    },
  },
  DISALLOWED_EXECUTABLE: {
    'de-DE': {
      title: 'Ausführbare oder binäre Datei abgelehnt',
      message: 'Diese Datei beginnt mit einer binären Programm- oder Office-Signatur und wurde blockiert.',
    },
    'en-GB': {
      title: 'Executable or binary file rejected',
      message: 'This file matches an executable or legacy binary header and was blocked.',
    },
  },
  DISALLOWED_BINARY_OR_NULL: {
    'de-DE': {
      title: 'Unerlaubte Binär- oder Null-Bytes erkannt',
      message: 'Die Datei enthält Null-Bytes oder nicht druckbare Steuerzeichen.',
    },
    'en-GB': {
      title: 'Disallowed binary or NUL bytes detected',
      message: 'The file contains NUL bytes or disallowed binary control characters.',
    },
  },
  MALFORMED_UTF8: {
    'de-DE': {
      title: 'Ungültige UTF-8-Zeichencodierung',
      message: 'Die XML-Datei konnte nicht fehlerfrei als UTF-8 dekodiert werden.',
    },
    'en-GB': {
      title: 'Malformed UTF-8 encoding',
      message: 'The XML file contains invalid UTF-8 byte sequences.',
    },
  },
  UNSUPPORTED_ENCODING: {
    'de-DE': {
      title: 'Nicht unterstützte Zeichencodierung',
      message: 'Es wird ausschließlich UTF-8 für XML-E-Rechnungen unterstützt.',
    },
    'en-GB': {
      title: 'Unsupported character encoding',
      message: 'Only UTF-8 encoded XML invoices are supported.',
    },
  },
  DISALLOWED_DOCTYPE: {
    'de-DE': {
      title: 'Unsicheres XML-Konstrukt (DOCTYPE) blockiert',
      message: 'XML-Dokumenttypdeklarationen (DOCTYPE) werden zum Schutz vor XXE-Angriffen blockiert.',
    },
    'en-GB': {
      title: 'Unsafe XML construct (DOCTYPE) blocked',
      message: 'XML Document Type Declarations (DOCTYPE) are blocked to prevent XXE attacks.',
    },
  },
  DISALLOWED_ENTITY: {
    'de-DE': {
      title: 'XML-ENTITY-Deklaration blockiert',
      message: 'Benutzerdefinierte XML-Entities sind aus Sicherheitsgründen unzulässig.',
    },
    'en-GB': {
      title: 'XML ENTITY declaration blocked',
      message: 'Custom XML ENTITY declarations are not permitted.',
    },
  },
  DISALLOWED_EXTERNAL_ENTITY_REF: {
    'de-DE': {
      title: 'Unzulässige Entity-Referenz blockiert',
      message: 'Es wurden benutzerdefinierte Entity-Referenzen außerhalb der fünf XML-Standard-Entities gefunden.',
    },
    'en-GB': {
      title: 'Disallowed entity reference blocked',
      message: 'Custom XML entity references outside standard predefined entities are blocked.',
    },
  },
  DISALLOWED_XINCLUDE: {
    'de-DE': {
      title: 'XInclude-Verweis blockiert',
      message: 'Externe oder interne XInclude-Direktiven werden aus Sicherheitsgründen blockiert.',
    },
    'en-GB': {
      title: 'XInclude directive blocked',
      message: 'XInclude directives are blocked for security reasons.',
    },
  },
  DISALLOWED_EXTERNAL_SCHEMA_LOCATION: {
    'de-DE': {
      title: 'Externer schemaLocation-Verweis blockiert',
      message: 'Nicht kanonische externe schemaLocation-URLs wurden aus Sicherheitsgründen abgelehnt.',
    },
    'en-GB': {
      title: 'External schemaLocation reference blocked',
      message: 'Non-canonical external schemaLocation URLs are blocked for security.',
    },
  },
  UNSAFE_PROCESSING_INSTRUCTION: {
    'de-DE': {
      title: 'Unsichere Verarbeitungsanweisung (PI) blockiert',
      message: 'Zusätzliche XML Processing Instructions (z. B. xml-stylesheet) sind nicht zulässig.',
    },
    'en-GB': {
      title: 'Unsafe processing instruction blocked',
      message: 'Extra XML processing instructions (such as xml-stylesheet) are blocked.',
    },
  },
  MALFORMED_XML: {
    'de-DE': {
      title: 'Fehlerhafte XML-Syntax',
      message: 'Die Datei ist kein wohlgeformtes XML-Dokument.',
    },
    'en-GB': {
      title: 'Malformed XML syntax',
      message: 'The file is not well-formed XML.',
    },
  },
  MULTIPLE_ROOTS: {
    'de-DE': {
      title: 'Mehrere XML-Wurzelelemente erkannt',
      message: 'Eine gültige E-Rechnung darf nur genau ein XML-Wurzelelement enthalten.',
    },
    'en-GB': {
      title: 'Multiple XML root elements',
      message: 'An XML invoice must contain exactly one root element.',
    },
  },
  UNSUPPORTED_ROOT_DOCUMENT: {
    'de-DE': {
      title: 'Kein unterstütztes E-Rechnungs-Wurzelelement',
      message:
        'Unterstützt werden ausschließlich UBL Invoice, UBL CreditNote und UN/CEFACT CrossIndustryInvoice (CII).',
    },
    'en-GB': {
      title: 'Unsupported XML root document',
      message: 'Only UBL Invoice, UBL CreditNote, and UN/CEFACT CrossIndustryInvoice (CII) roots are supported.',
    },
  },
  UNSUPPORTED_PROFILE: {
    'de-DE': {
      title: 'Nicht unterstütztes Rechnungsprofil',
      message: 'Das deklarierte Profil (BT-24) wird vom gebündelten KoSIT-Regelsatz nicht unterstützt.',
    },
    'en-GB': {
      title: 'Unsupported invoice profile',
      message: 'The declared profile (BT-24) is not supported by the bundled rule set.',
    },
  },
  EXCESSIVE_DEPTH: {
    'de-DE': {
      title: 'Maximale XML-Verschachtelungstiefe überschritten',
      message: 'Die Verschachtelungstiefe überschreitet das Sicherheitslimit von 100 Ebenen.',
    },
    'en-GB': {
      title: 'Maximum XML depth exceeded',
      message: 'XML element nesting exceeds the 100-level security limit.',
    },
  },
  EXCESSIVE_ELEMENTS: {
    'de-DE': {
      title: 'Maximale Elementanzahl überschritten',
      message: 'Das Dokument überschreitet das Limit von 200.000 XML-Elementen.',
    },
    'en-GB': {
      title: 'Maximum element count exceeded',
      message: 'The document exceeds the 200,000 XML element limit.',
    },
  },
  EXCESSIVE_TEXT_PER_FIELD: {
    'de-DE': {
      title: 'Feldlänge überschritten',
      message: 'Ein einzelner Text- oder Attributwert überschreitet das Limit von 20.000 Zeichen.',
    },
    'en-GB': {
      title: 'Field length limit exceeded',
      message: 'A text node or attribute exceeds the 20,000 character limit.',
    },
  },
  EXCESSIVE_TOTAL_TEXT: {
    'de-DE': {
      title: 'Maximale Textgröße überschritten',
      message: 'Der gesamte dekodierte Textinhalt überschreitet 10 MB.',
    },
    'en-GB': {
      title: 'Maximum decoded text limit exceeded',
      message: 'Total decoded text content exceeds 10 MB.',
    },
  },
  EXCESSIVE_INVOICE_LINES: {
    'de-DE': {
      title: 'Maximale Rechnungspositions-Anzahl überschritten',
      message: 'Das Dokument überschreitet das technische Limit von 10.000 Positionen.',
    },
    'en-GB': {
      title: 'Maximum invoice line limit exceeded',
      message: 'The invoice exceeds the technical limit of 10,000 lines.',
    },
  },
  QUOTA_EXCEEDED: {
    'de-DE': {
      title: 'Tariflimit für Rechnungspositionen erreicht',
      message:
        'Diese Rechnung überschreitet das kostenlose Limit von 100 Rechnungspositionen. Schalten Sie den Pro-Pass frei, um bis zu 10.000 Positionen lokal zu prüfen.',
    },
    'en-GB': {
      title: 'Free tier invoice line limit reached',
      message:
        'This invoice exceeds the Free limit of 100 line items. Unlock Pro Pass to validate up to 10,000 lines locally.',
    },
  },
  BUNDLE_INTEGRITY_FAILED: {
    'de-DE': {
      title: 'Integritätsprüfung des Regelpakets fehlgeschlagen',
      message: 'Die SHA-256-Prüfsumme der gebündelten Prüfdateien stimmt nicht überein (Fail-Closed).',
    },
    'en-GB': {
      title: 'Rule-bundle integrity check failed',
      message: 'The SHA-256 checksum verification of the local validator bundle failed.',
    },
  },
  BUNDLE_INACTIVE: {
    'de-DE': {
      title: 'Regelpaket deaktiviert',
      message: 'Das gebündelte Regelpaket ist als inaktiv markiert und darf nicht verwendet werden.',
    },
    'en-GB': {
      title: 'Rule bundle is inactive',
      message: 'The bundled validator manifest is marked inactive.',
    },
  },
  VALIDATION_TIMEOUT: {
    'de-DE': {
      title: 'Zeitlimit überschritten',
      message: 'Die lokale Prüfung hat das 15-Sekunden-Zeitlimit überschritten und wurde abgebrochen.',
    },
    'en-GB': {
      title: 'Validation timed out',
      message: 'Local validation exceeded the 15-second limit and was terminated.',
    },
  },
  VALIDATION_CANCELLED: {
    'de-DE': {
      title: 'Prüfung abgebrochen',
      message: 'Die lokale Prüfung wurde auf Ihren Wunsch hin abgebrochen.',
    },
    'en-GB': {
      title: 'Validation cancelled',
      message: 'Local validation was cancelled at your request.',
    },
  },
  ENGINE_FAILURE: {
    'de-DE': {
      title: 'Interner Prüffehler',
      message: 'Die lokale Prüf-Engine konnte das Dokument nicht vollständig verarbeiten.',
    },
    'en-GB': {
      title: 'Internal validation engine failure',
      message: 'The local validation engine could not complete execution.',
    },
  },
};

export function createSafeError(
  code: SafeErrorCode,
  stage: ValidationProgressStage,
  locale: EInvoiceLocale,
  detailParams?: Record<string, string | number>
): SafeValidationError {
  const copy = FALLBACK_COPY[code]?.[locale] ?? FALLBACK_COPY.ENGINE_FAILURE[locale];
  return {
    code,
    stage,
    securityRejected: SECURITY_REJECTED_CODES.has(code),
    titleKey: `einvoiceErrors:${code}.title`,
    messageKey: `einvoiceErrors:${code}.message`,
    fallbackTitle: copy.title,
    fallbackMessage: copy.message,
    detailParams,
  };
}

export class SafeValidationException extends Error {
  public readonly safeError: SafeValidationError;

  constructor(safeError: SafeValidationError) {
    super(`${safeError.code}: ${safeError.fallbackTitle}`);
    this.name = 'SafeValidationException';
    this.safeError = safeError;
  }
}
