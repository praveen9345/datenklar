// Lightweight guide route/index data (id, slugs, titles) so routeMap, homepage
// and SEO head code do not pull the full guide article corpus into the main
// client bundle. Full article bodies stay in articles.ts (lazy guide routes).
// Keep in sync with GUIDE_ARTICLES in articles.ts (unit test enforces parity).
import type { SupportedLocale } from '../config/business';

export interface GuideRouteEntry {
  id: string;
  slugs: Record<SupportedLocale, string>;
  updatedIso: string;
  readingMinutes: number;
  titles: Record<SupportedLocale, string>;
  excerpts: Record<SupportedLocale, string>;
}

export const GUIDE_ROUTES: readonly GuideRouteEntry[] = [
  {
    "id": "datev-csv-excel-cleanup",
    "slugs": {
      "de-DE": "datev-csv-excel-bereinigen-ohne-cloud",
      "en-GB": "clean-datev-csv-excel-without-cloud"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "DATEV-, Lexware- & Shop-CSV-Dateien DSGVO-freundlich in Excel bereinigen (ohne Cloud-Upload)",
      "en-GB": "How to Clean EU, UK & DATEV CSV Exports for Excel Without Cloud Uploads (GDPR Guide)"
    },
    "excerpts": {
      "de-DE": "Praxisleitfaden für Steuerbüros, E-Commerce-Teams und KMU: EXTF-Metadatenzeilen sauber überspringen, Zeichencodierung korrigieren und Ausgaben Cent-genau abstimmen.",
      "en-GB": "Practical European finance workflow: skip EXTF metadata rows, repair Windows-1252 & BOM-less UTF-16 exports, isolate duplicates and reconcile totals to the exact cent."
    }
  },
  {
    "id": "pdf-table-excel-gdpr",
    "slugs": {
      "de-DE": "pdf-tabelle-in-excel-umwandeln-dsgvo",
      "en-GB": "convert-pdf-table-to-excel-gdpr"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "PDF-Tabellen und Kontoauszüge DSGVO-freundlich in Excel umwandeln – Digital & Lokal-OCR",
      "en-GB": "PDF Table to Excel Without Uploading Confidential Invoices or Statements (Browser Guide)"
    },
    "excerpts": {
      "de-DE": "Warum Cloud-PDF-Konverter bei B2B-Belegen datenschutzkritisch sind und wie Vektor-Linien-, Stream-Spalten-Erkennung, Rechenprobe und lokales OCR im Browser zusammenspielen.",
      "en-GB": "Why cloud PDF converters create GDPR exposure on confidential statements and how client-side vector lattice, coordinate clustering, sum proof and local OCR extract tables safely."
    }
  },
  {
    "id": "monthly-excel-reports-smes",
    "slugs": {
      "de-DE": "monatsbericht-excel-automatisieren-kmu",
      "en-GB": "automate-monthly-excel-reports-smes"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Monatsberichte in Excel automatisieren: Schluss mit Copy & Paste beim Monatsabschluss",
      "en-GB": "Automating Monthly Excel Consolidation for European SMEs Without Copy-and-Paste"
    },
    "excerpts": {
      "de-DE": "Wiederkehrende Auswertungen kosten Controlling und E-Commerce jeden Monat wertvolle Zeit. Deklarative JSON-Berichtsrezepte machen jeden Abschluss reproduzierbar.",
      "en-GB": "Finance teams lose hours merging shop, marketplace and refund spreadsheets every month-end. Declarative JSON recipes make browser consolidation identical every cycle."
    }
  },
  {
    "id": "fix-csv-delimiters-decimals",
    "slugs": {
      "de-DE": "csv-trennzeichen-komma-semikolon-datumsfehler-loesen",
      "en-GB": "fix-csv-delimiter-decimal-date-errors-excel"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "CSV-Fehler in Excel beheben: Komma vs. Semikolon, 1.250 vs. 1,250 und TT/MM/JJJJ",
      "en-GB": "Fixing European vs. US CSV Delimiters, Decimal Separators, and Date Swaps in Excel"
    },
    "excerpts": {
      "de-DE": "Ein häufiger Stolperstein im EU-Handel: US-Plattformen exportieren mit Punkt-Dezimalen und MM/TT/JJJJ, deutsches Excel erwartet Komma und Semikolon.",
      "en-GB": "Cross-border European businesses regularly merge US comma CSVs with German semicolon exports. Learn how locale-aware parsing prevents silent 1,000x errors."
    }
  },
  {
    "id": "gdpr-local-vs-ai-cloud",
    "slugs": {
      "de-DE": "dsgvo-ki-upload-risiken-finanzdaten-lokal-verarbeiten",
      "en-GB": "gdpr-local-browser-processing-vs-ai-cloud-tools"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Warum Finanz- und Rechnungsdaten nicht in KI-Cloud-Tools gehören (DSGVO & Browser-Verarbeitung)",
      "en-GB": "Why Financial Spreadsheets Don't Belong in Cloud AI Tools: Deterministic Local Processing Explained"
    },
    "excerpts": {
      "de-DE": "Dürfen Roh-CSVs mit Kundennamen oder PDF-Rechnungen unbedacht in Cloud-KI-Chatbots geladen werden? Technischer und organisatorischer Vergleich für Unternehmen.",
      "en-GB": "Pasting customer ledgers or supplier invoices into cloud AI chats creates GDPR transfer risk and silent arithmetic drift. Compare deterministic browser processing side by side."
    }
  },
  {
    "id": "csv-formula-injection-finance",
    "slugs": {
      "de-DE": "csv-injection-formel-schutz-buchhaltung",
      "en-GB": "prevent-csv-formula-injection-finance-exports"
    },
    "updatedIso": "2026-11-30",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "CSV-Formel-Injection (=CMD, +SUMME) verhindern: Sicherheit beim Excel-Export in KMU",
      "en-GB": "Preventing CSV Formula Injection in E-Commerce & Finance Exports"
    },
    "excerpts": {
      "de-DE": "Geben Nutzer in Shop- oder Kontaktfeldern Text mit führendem =, +, - oder @ ein, kann Excel beim Öffnen der CSV ungewollt Formeln ausführen. So schützen sich KMU ohne Rechenfehler.",
      "en-GB": "When webshop checkout forms contain =HYPERLINK or =CMD payloads, opening the raw CSV in Excel can execute unintended formulas. Learn how column-aware escaping solves this cleanly."
    }
  },
  {
    "id": "shopify-monthly-report-excel",
    "slugs": {
      "de-DE": "shopify-monatsreport-excel-automatisieren",
      "en-GB": "automate-shopify-monthly-report-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Shopify Monatsreport in Excel automatisieren – ohne Copy & Paste",
      "en-GB": "How to Automate Your Shopify Monthly Excel Report Without Copy-and-Paste"
    },
    "excerpts": {
      "de-DE": "Shopify schreibt jeden Artikel einer Bestellung in eine eigene Zeile. So erstellen Sie jeden Monat eine fehlerfreie Excel-Auswertung.",
      "en-GB": "Shopify repeats order totals across product rows and uses US decimals. Build an accurate monthly Excel close locally in four clicks."
    }
  },
  {
    "id": "shopify-orders-returns-analysis",
    "slugs": {
      "de-DE": "shopify-bestellungen-und-retouren-auswerten",
      "en-GB": "analyse-shopify-orders-and-refunds-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Shopify Bestellungen und Retouren sauber in Excel auswerten",
      "en-GB": "How to Analyse Shopify Orders and Refunds in Excel Without Double-Counting"
    },
    "excerpts": {
      "de-DE": "In Deutschland kommt fast jedes vierte Paket zurück. Trennen Sie Retouren in Shopify sauber vom Umsatz, damit Ihre Margen stimmen.",
      "en-GB": "Parcel return rates average ~24% in major European markets. Split orders from refunds by SKU without double-counting multi-item rows."
    }
  },
  {
    "id": "amazon-seller-export-merge",
    "slugs": {
      "de-DE": "amazon-seller-export-zusammenfuehren",
      "en-GB": "merge-amazon-seller-exports-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Amazon Seller Exporte für Europa sauber in Excel zusammenführen",
      "en-GB": "How to Merge Amazon Seller Central Exports Across EU & UK Stores in Excel"
    },
    "excerpts": {
      "de-DE": "Amazon DE, UK und FR nutzen gemischte Trennzeichen, Währungen und Datumsformate. Führen Sie alle Berichte sicher im Browser zusammen.",
      "en-GB": "Amazon.de, .co.uk and .fr export CSV and tab-delimited TXT files with mixed decimals and currencies. Merge them cleanly inside your browser."
    }
  },
  {
    "id": "ebay-sales-report-excel",
    "slugs": {
      "de-DE": "ebay-verkaufsbericht-excel-auswerten",
      "en-GB": "analyse-ebay-sales-report-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "eBay Verkaufsbericht im Verkäufer-Cockpit Pro sauber in Excel auswerten",
      "en-GB": "How to Clean and Analyse eBay Seller Hub Sales Reports in Excel"
    },
    "excerpts": {
      "de-DE": "Excel schneidet beim Öffnen von eBay-CSVs oft Nullen bei Postleitzahlen ab und zerstört Umlaute. So bereiten Sie den Bericht sauber auf.",
      "en-GB": "Opening eBay CSVs directly in Excel often strips leading zeros from postcodes and breaks German umlauts or IDs. Clean them safely in seconds."
    }
  },
  {
    "id": "ecommerce-monthly-report",
    "slugs": {
      "de-DE": "monatsreport-fuer-onlinehandel",
      "en-GB": "monthly-ecommerce-reporting-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Monatsreport für den Onlinehandel: Shopify, Amazon & eBay sauber bündeln",
      "en-GB": "Monthly Reporting for Online Shops: Merging Shopify, Amazon & eBay in Excel"
    },
    "excerpts": {
      "de-DE": "Onlinehändler verlieren am Monatsende oft Stunden mit Datei-Chaos. So bündeln Sie Shopify, Amazon und eBay in unter fünf Minuten.",
      "en-GB": "Online retailers waste hours stitching together Shopify, Amazon and eBay spreadsheets every month. Merge all channels locally in minutes."
    }
  },
  {
    "id": "merge-monthly-csv-files",
    "slugs": {
      "de-DE": "csv-dateien-monatlich-zusammenfuehren",
      "en-GB": "merge-monthly-csv-files-excel"
    },
    "updatedIso": "2026-12-02",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "CSV-Dateien monatlich zusammenführen – ohne Spaltenchaos und kaputte Umlaute",
      "en-GB": "How to Merge Multiple Monthly CSV Files Into One Reconciled Excel Workbook"
    },
    "excerpts": {
      "de-DE": "Verschiedene Trennzeichen, andere Spaltenfolgen und alte Zeichensätze stören beim Kopieren. So verbinden Sie Monats-CSVs sicher im Browser.",
      "en-GB": "Mixed delimiters, broken accents and shifted columns break naive CSV append tools. Merge monthly files safely inside your browser."
    }
  },
  {
    "id": "check-xrechnung-locally",
    "slugs": {
      "de-DE": "xrechnung-pruefen",
      "en-GB": "check-xrechnung"
    },
    "updatedIso": "2026-12-06",
    "readingMinutes": 7,
    "titles": {
      "de-DE": "XRechnung lokal im Browser prüfen: XML, EN 16931 & typische Fehler ohne Upload",
      "en-GB": "How to Check XRechnung & EN 16931 XML Locally in Your Browser Without Uploads"
    },
    "excerpts": {
      "de-DE": "Prüfen Sie XRechnung-XML (UBL 2.1 & UN/CEFACT CII) deterministisch gegen XSD, EN 16931 und XRechnung 3.0 direkt auf Ihrem eigenen Gerät — ohne Server-Upload und ohne KI.",
      "en-GB": "Validate XRechnung XML (UBL 2.1 & UN/CEFACT CII D16B) deterministically against bundled XSD, EN 16931 Schematron 1.3.16 and XRechnung 3.0 inside your browser with zero file uploads."
    }
  },
  {
    "id": "br-de-15-leitweg-id-bt10",
    "slugs": {
      "de-DE": "xrechnung-br-de-15-leitweg-id-bt10-beheben",
      "en-GB": "fix-xrechnung-br-de-15-leitweg-id-bt10"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-15 & BT-10 beheben: Leitweg-ID vs. B2B-Käuferreferenz",
      "en-GB": "How to Fix XRechnung Error BR-DE-15 (Missing BT-10 Buyer Reference / Leitweg-ID)"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel aus dem Handwerk & Mittelstand: Fehlende oder falsch platzierte Käuferreferenzen (BT-10) in UBL und CII vor dem Portalversand lokal erkennen.",
      "en-GB": "Real-world contractor and supplier scenario: spot missing or misplaced BT-10 buyer references in UBL 2.1 and CII XML before gateway submission."
    }
  },
  {
    "id": "br-de-18-skonto-payment-terms",
    "slugs": {
      "de-DE": "xrechnung-skonto-richtig-angeben-br-de-18",
      "en-GB": "xrechnung-skonto-early-payment-discount-br-de-18"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Skonto in der XRechnung richtig angeben: Fehler BR-DE-18 & #SKONTO#-Syntax lösen",
      "en-GB": "Fixing XRechnung Early-Payment Discount Errors (BR-DE-18 & #SKONTO# Syntax)"
    },
    "excerpts": {
      "de-DE": "Warum Freitext wie „2 % Skonto binnen 14 Tagen“ zur technischen Zurückweisung führt und wie Großhandel & Bau ihre Skontozeilen lokal gegen BR-DE-18 prüfen.",
      "en-GB": "Why prose discount lines break German XML intake gateways and how wholesale and construction suppliers validate exact #SKONTO# lines offline."
    }
  },
  {
    "id": "br-co-15-rounding-vat-mismatch",
    "slugs": {
      "de-DE": "xrechnung-rundungsfehler-br-co-10-br-co-15-br-s-08-loesen",
      "en-GB": "fix-en16931-rounding-errors-br-co-10-br-co-15"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 7,
    "titles": {
      "de-DE": "1-Cent-Rundungsfehler in XRechnung lösen: BR-CO-10, BR-CO-15 & BR-S-08 einfach erklärt",
      "en-GB": "Fixing €0.01 Rounding & VAT Mismatches in EN 16931 XML (BR-CO-10, BR-CO-15 & BR-S-08)"
    },
    "excerpts": {
      "de-DE": "Praxisfall aus Logistik & Großhandel: Wie einzelne Zeilenrundungen vs. Gruppensteuerberechnung EN-16931-Fehler auslösen und wie die TabKlar-Rechenprüfung den Cent-Fehler lokal findet.",
      "en-GB": "Real-world logistics case: pinpoint why per-line VAT rounding differs from category-level totals and inspect every BT calculation step locally."
    }
  },
  {
    "id": "stornorechnung-creditnote-381-xrechnung",
    "slugs": {
      "de-DE": "stornorechnung-gutschrift-xrechnung-creditnote-381-pruefen",
      "en-GB": "validate-credit-note-381-stornorechnung-xml-en16931"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Stornorechnung & Gutschrift als XRechnung: CreditNote (381), BR-DE-17 & Vorzeichen-Fallen",
      "en-GB": "Validating XML Credit Notes (Type 381 / Stornorechnung) in XRechnung & EN 16931"
    },
    "excerpts": {
      "de-DE": "Agentur- & Versandhandelsbeispiel: Warum Stornobelege mit falschem Typcode oder gemischten Vorzeichen in der USt.-Berechnung scheitern und wie UBL-CreditNote lokal geprüft wird.",
      "en-GB": "Agency and e-commerce example: avoid type-code rejections (BR-DE-17) and mixed-sign VAT arithmetic failures on credit notes."
    }
  },
  {
    "id": "vat-categories-ae-e-kleinunternehmer",
    "slugs": {
      "de-DE": "xrechnung-kleinunternehmer-reverse-charge-steuercodes-e-ae-pruefen",
      "en-GB": "en16931-vat-categories-reverse-charge-ae-exempt-e-xrechnung"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 7,
    "titles": {
      "de-DE": "Kleinunternehmer (§ 19 UStG) & Reverse Charge (AE) in XRechnung: Steuercodes E, AE & Z prüfen",
      "en-GB": "EU Reverse Charge (AE), VAT-Exempt (E) & Zero-Rated (Z) Rules in XRechnung & EN 16931 XML"
    },
    "excerpts": {
      "de-DE": "Für Freelancer, Berater & EU-Dienstleister: Welche UNCL5305-Steuercodes bei 0 %-Rechnungen erforderlich sind und warum falsche Begründungstexte BR-E-08 auslösen.",
      "en-GB": "For EU freelancers and cross-border B2B consultants: pick the right UNCL5305 category (AE, E, Z, K) and catch missing exemption reasons locally."
    }
  },
  {
    "id": "ubl-vs-cii-xrechnung-erp-datev",
    "slugs": {
      "de-DE": "ubl-vs-cii-xrechnung-unterschied-erp-datev",
      "en-GB": "ubl-vs-cii-un-cefact-en16931-syntax-comparison"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "UBL 2.1 vs. UN/CEFACT CII in XRechnung: Welche XML-Syntax für ERP, Peppol & DATEV?",
      "en-GB": "UBL 2.1 vs UN/CEFACT CII (CrossIndustryInvoice): Which XML Format for ERP, Peppol & DATEV?"
    },
    "excerpts": {
      "de-DE": "Für IT-Leitung und Buchhaltung: Warum zwei völlig unterschiedliche XML-Dialekte denselben EN-16931-Kern abbilden und wie Sie beide ohne Umschalten lokal prüfen.",
      "en-GB": "For SME finance & ERP leads: why two incompatible XML tag trees express the exact same EN 16931 invoice model, and how to validate mixed vendor formats cleanly."
    }
  },
  {
    "id": "batch-check-received-einvoices-gdpr",
    "slugs": {
      "de-DE": "eingangs-e-rechnungen-im-stapel-dsgvo-konform-pruefen",
      "en-GB": "batch-validate-received-einvoices-gdpr-without-upload"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Eingangs-E-Rechnungen seit B2B-Empfangspflicht prüfen: Stapelprüfung & Nachweise ohne Upload (DSGVO)",
      "en-GB": "How SMEs & Tax Firms Batch-Validate Received Supplier E-Invoices Locally Under GDPR"
    },
    "excerpts": {
      "de-DE": "Praxisleitfaden für den Rechnungseingang: Warum Kanzleien & KMU Lieferanten-XMLs nicht in fremde Cloud-Tools laden dürfen und wie lokale 50er-Stapel funktionieren.",
      "en-GB": "For accounts payable & accounting practices: inspect up to 50 vendor XMLs sequentially in browser RAM and keep vendor bank details out of third-party clouds."
    }
  },
  {
    "id": "einvoice-master-data-iban-vat",
    "slugs": {
      "de-DE": "xrechnung-stammdaten-fehler-br-de-2-br-de-16-iban-pruefen",
      "en-GB": "xrechnung-master-data-errors-br-de-2-br-de-16-iban-due-date"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Zahlungsverzug durch Stammdaten-Fehler vermeiden: BR-DE-2, BR-DE-16, IBAN & Fälligkeitsdatum prüfen",
      "en-GB": "Prevent Payment Delays: Catching BR-DE-2, BR-DE-16, IBAN Typos & Date Errors Before Sending"
    },
    "excerpts": {
      "de-DE": "Typische Export-Fallen beim Einrichten neuer ERP-Mandanten: Unvollständige BG-6-Kontakte, vergessene Steuerkennungen, defekte IBANs und vertauschte Zahlungsziele vorab abfangen.",
      "en-GB": "Common ERP migration traps: catch incomplete seller contacts, missing tax identifiers, IBAN digit transpositions and inverted due dates before dispatch."
    }
  },
  {
    "id": "codelist-errors-eas-iso4217-rec20",
    "slugs": {
      "de-DE": "xrechnung-codelisten-fehler-eas-einheiten-rec20-iso4217-loesen",
      "en-GB": "fix-en16931-codelist-errors-eas-iso4217-unece-rec20"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Kryptische Codelisten-Fehler in XRechnung lösen: EAS-IDs, ISO 4217 & UNECE-Einheiten (C62, HUR)",
      "en-GB": "Fixing Cryptic Code-List Errors: EAS Endpoint Schemes, ISO 4217 Currencies & UNECE Rec 20 Units"
    },
    "excerpts": {
      "de-DE": "Typischer Stolperstein bei Handwerk & Software-Exporteuren: Deutsche Text-Einheiten oder veraltete Adress-Schema-Codes brechen Peppol & XRechnung.",
      "en-GB": "Engineering & SaaS exporter pitfall: stop plain-text units (\"hrs\", \"pcs\") and invalid endpoint schemes from failing European Schematron checks."
    }
  },
  {
    "id": "security-zugferd-pdf-xxe-triage",
    "slugs": {
      "de-DE": "e-rechnung-sicherheit-zugferd-pdf-xml-xxe-abwehr",
      "en-GB": "einvoice-security-zugferd-pdf-spoofed-xml-xxe-triage"
    },
    "updatedIso": "2026-12-10",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Sicherheit & Triage im Rechnungseingang: ZUGFeRD-PDF vs. XML, getarnte Dateien & XXE-Schutz",
      "en-GB": "Incoming E-Invoice Security & Format Triage: ZUGFeRD PDFs, Spoofed .xml Files & XXE Prevention"
    },
    "excerpts": {
      "de-DE": "Für Kreditorenbuchhaltung & IT-Sicherheit: Warum unbekannte Lieferanten-Anhänge zuerst durch ein striktes Browser-Sicherheitstor laufen sollten und wie ZUGFeRD-PDFs korrekt eingeordnet werden.",
      "en-GB": "For AP teams and security leads: triage unknown supplier attachments safely inside a sandboxed browser Web Worker before touching ERP imports."
    }
  },
  {
    "id": "br-de-21-bt24-specification-identifier",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-21-bt24-beheben",
      "en-GB": "fix-xrechnung-error-br-de-21-bt24"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-21 beheben: Spezifikationskennung BT-24 fehlt oder ist veraltet",
      "en-GB": "Fix XRechnung Error BR-DE-21: Specification Identifier BT-24 Missing or Outdated"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Ein ERP-Update stellt das Rechnungsformat um, lässt aber die alte Spezifikationskennung im XML-Kopf stehen — der Empfänger erkennt die Datei nicht als XRechnung 3.0.",
      "en-GB": "Real-world case: an ERP update switches the invoice format but leaves the old specification identifier in the XML header, so the buyer cannot recognise the file as XRechnung 3.0."
    }
  },
  {
    "id": "br-co-10-line-net-sum-bt106-bt131",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-10-bt106-bt131-beheben",
      "en-GB": "fix-xrechnung-error-br-co-10-bt106-bt131"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-CO-10 beheben: Positionssumme BT-106 stimmt nicht mit BT-131 überein",
      "en-GB": "Fix XRechnung Error BR-CO-10: Line Net Total BT-106 Does Not Match BT-131"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel aus dem Garten- und Landschaftsbau: Eine stornierte Position bleibt in der Kopfsumme stehen, obwohl sie im XML gar nicht mehr existiert.",
      "en-GB": "Landscaping example: a cancelled line item stays in the header total even though it no longer exists anywhere in the XML."
    }
  },
  {
    "id": "br-co-13-total-without-vat-bt109",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-13-bt109-beheben",
      "en-GB": "fix-xrechnung-error-br-co-13-bt109"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-CO-13 beheben: Gesamtbetrag ohne USt. BT-109 falsch berechnet",
      "en-GB": "Fix XRechnung Error BR-CO-13: Total Without VAT BT-109 Calculated Incorrectly"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel aus einer Werbeagentur: Der Projektrabatt wird zweimal abgezogen — einmal in den Positionen und noch einmal als Dokumentenrabatt.",
      "en-GB": "Agency example: the project discount is deducted twice — once inside the line prices and again as a document-level allowance."
    }
  },
  {
    "id": "br-de-19-20-sepa-iban-bt84-bt91",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-19-br-de-20-sepa-iban-beheben",
      "en-GB": "fix-xrechnung-error-br-de-19-br-de-20-sepa-iban"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-19 & BR-DE-20 beheben: Ungültige SEPA-IBAN bei Zahlungsart 58/59",
      "en-GB": "Fix XRechnung Errors BR-DE-19 & BR-DE-20: Invalid SEPA IBAN for Payment Means 58/59"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel aus der Hausverwaltung: Die IBAN wird mit Leerzeichen aus dem Briefkopf kopiert — die Rechnung geht durch, die Zahlung aber nicht.",
      "en-GB": "Property-management example: the IBAN is copied from the letterhead with spaces — the invoice is accepted, but the payment never happens."
    }
  },
  {
    "id": "br-de-1-payment-instructions-bt23-process",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-1-bt23-prozesssteuerung-beheben",
      "en-GB": "fix-xrechnung-error-br-de-1-bt23-business-process"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-1 & fehlendes BT-23 beheben: Zahlungsangaben und Prozesssteuerung",
      "en-GB": "Fix XRechnung Error BR-DE-1 & Missing BT-23: Payment Instructions and Process Control"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel aus dem Maschinenbau: Die Exportvorlage lässt sowohl die Zahlungsangaben als auch die Prozesskennung weg — zwei verschiedene Fehler mit ähnlichem Klang.",
      "en-GB": "Machinery example: the export template omits both the payment block and the process identifier — two different errors that sound alike."
    }
  },
  {
    "id": "br-de-2-seller-contact",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-2-verkaeuferkontakt-beheben",
      "en-GB": "fix-xrechnung-error-br-de-2-seller-contact"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-2 beheben: Verkäuferkontakt BG-6 mit BT-41, BT-42 und BT-43",
      "en-GB": "Fix XRechnung Error BR-DE-2: Seller Contact BG-6 with BT-41, BT-42 and BT-43"
    },
    "excerpts": {
      "de-DE": "Warum eine Rechnung mit vollständigem Briefkopf trotzdem an BR-DE-2 scheitert: Der strukturierte Verkäuferkontakt BG-6 ist ein eigenes Pflicht-Element.",
      "en-GB": "Why an invoice with a complete letterhead still fails BR-DE-2: the structured seller contact BG-6 is a separate mandatory element in the XML."
    }
  },
  {
    "id": "br-de-16-seller-vat-id",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-16-ust-idnr-bt-31-bt-32-beheben",
      "en-GB": "fix-xrechnung-error-br-de-16-seller-vat-id-bt-31"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-16 beheben: USt-IdNr. (BT-31) oder Steuernummer (BT-32) fehlt",
      "en-GB": "Fix XRechnung Error BR-DE-16: Seller VAT ID (BT-31) or Tax Number (BT-32) Missing"
    },
    "excerpts": {
      "de-DE": "Kleinunternehmer, Neugründung oder falsches Schema-Kürzel: Warum BR-DE-16 auftritt und welche der beiden Nummern in BT-31 oder BT-32 gehört.",
      "en-GB": "Small businesses without a VAT ID, new companies and wrong scheme codes: why BR-DE-16 occurs and which number belongs in BT-31 or BT-32."
    }
  },
  {
    "id": "br-de-17-invoice-type-code",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-17-rechnungsartcode-bt-3-beheben",
      "en-GB": "fix-xrechnung-error-br-de-17-invoice-type-code-bt-3"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-17 beheben: Zulässige Rechnungsartcodes in BT-3 (380, 381, 384 …)",
      "en-GB": "Fix XRechnung Error BR-DE-17: Allowed Invoice Type Codes in BT-3 (380, 381, 384 …)"
    },
    "excerpts": {
      "de-DE": "Proforma, interne Belegart oder falsches Mapping aus dem ERP: Welche BT-3-Codes die XRechnung erlaubt und welcher Code zu welchem Vorgang gehört.",
      "en-GB": "Pro forma invoices and internal document types in the export: which BT-3 codes XRechnung permits and which code belongs to which business case."
    }
  },
  {
    "id": "br-co-14-total-vat-mismatch",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-14-gesamt-ust-bt-110-bt-117-beheben",
      "en-GB": "fix-en16931-error-br-co-14-total-vat-bt-110-bt-117"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "Fehler BR-CO-14 beheben: Gesamt-USt. BT-110 muss Summe der BT-117-Beträge sein",
      "en-GB": "Fix Error BR-CO-14: Total VAT BT-110 Must Equal the Sum of BT-117 Category Amounts"
    },
    "excerpts": {
      "de-DE": "Zwei Steuersätze, eine vergessene Kategorie oder eine manuelle Korrektur nur im Kopf: Warum BT-110 und die BT-117-Summe auseinanderlaufen.",
      "en-GB": "Two VAT rates, a forgotten category or a manual correction in the header only: why BT-110 and the BT-117 sum drift apart."
    }
  },
  {
    "id": "br-co-16-amount-due-mismatch",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-16-zahlbetrag-bt-115-anzahlung-beheben",
      "en-GB": "fix-en16931-error-br-co-16-amount-due-bt-115-prepaid"
    },
    "updatedIso": "2026-12-17",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "Fehler BR-CO-16 beheben: Zahlbetrag BT-115 = Brutto BT-112 minus Anzahlung BT-113 plus Rundung BT-114",
      "en-GB": "Fix Error BR-CO-16: Amount Due BT-115 = Total BT-112 Minus Prepaid BT-113 Plus Rounding BT-114"
    },
    "excerpts": {
      "de-DE": "Anzahlung geleistet, aber der volle Bruttobetrag als fällig exportiert: Warum BT-115 falsch wird und warum Skonto kein Rundungsbetrag ist.",
      "en-GB": "Deposit already paid but the full gross amount exported as due: why BT-115 goes wrong and why early-payment discount is not a rounding amount."
    }
  },
  {
    "id": "br-de-3-4-seller-city-postcode",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-3-br-de-4-verkaeufer-ort-plz-beheben",
      "en-GB": "fix-xrechnung-error-br-de-3-br-de-4-seller-city-postcode"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-3 & BR-DE-4 beheben: Verkäuferort BT-37 und PLZ BT-38 fehlen",
      "en-GB": "Fix XRechnung Errors BR-DE-3 & BR-DE-4: Seller City BT-37 and Post Code BT-38 Missing"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Nach einem Firmenumzug steht die neue Straße im ERP, aber Ort und PLZ bleiben in einem alten Mandantenfeld leer — die XRechnung scheitert an BR-DE-3 und BR-DE-4.",
      "en-GB": "Real-world case: after an office move the new street is in the ERP, but city and post code stay empty in an old company field — and the XRechnung fails BR-DE-3 and BR-DE-4."
    }
  },
  {
    "id": "br-de-8-9-buyer-city-postcode",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-8-br-de-9-kaeufer-ort-plz-beheben",
      "en-GB": "fix-xrechnung-error-br-de-8-br-de-9-buyer-city-postcode"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-8 & BR-DE-9 beheben: Käuferort BT-52 und PLZ BT-53 fehlen",
      "en-GB": "Fix XRechnung Errors BR-DE-8 & BR-DE-9: Buyer City BT-52 and Post Code BT-53 Missing"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Ein neuer Behördenkunde wird nur mit Leitweg-ID und E-Mail angelegt — Ort und PLZ fehlen im Kundenstamm und lösen BR-DE-8 und BR-DE-9 aus.",
      "en-GB": "Real-world case: a new public-sector customer is created with only a Leitweg-ID and email — city and post code are missing and trigger BR-DE-8 and BR-DE-9."
    }
  },
  {
    "id": "br-de-5-6-7-seller-contact-fields",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-5-br-de-6-br-de-7-kontakt-beheben",
      "en-GB": "fix-xrechnung-error-br-de-5-br-de-6-br-de-7-seller-contact"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-5, BR-DE-6 & BR-DE-7 beheben: Kontaktname, Telefon und E-Mail in BG-6",
      "en-GB": "Fix XRechnung Errors BR-DE-5, BR-DE-6 & BR-DE-7: Contact Name, Phone and Email in BG-6"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Der Kontaktblock existiert, aber nur mit einer E-Mail-Adresse — Name und Telefon fehlen, und die E-Mail enthält einen Tippfehler mit zwei @-Zeichen.",
      "en-GB": "Real-world case: the contact block exists but holds only an email address — name and phone are missing, and the email contains a typo with two @ signs."
    }
  },
  {
    "id": "br-de-22-attachment-filename",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-22-anhang-dateiname-beheben",
      "en-GB": "fix-xrechnung-error-br-de-22-attachment-filename"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-22 beheben: Dateinamen eingebetteter Anhänge müssen eindeutig sein",
      "en-GB": "Fix XRechnung Error BR-DE-22: Embedded Attachment Filenames Must Be Unique"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Zwei Stundenzettel heißen beide „nachweis.pdf“ — erst beim Einbetten in die XRechnung wird daraus der fatale Fehler BR-DE-22.",
      "en-GB": "Real-world case: two timesheets are both called \"nachweis.pdf\" — once embedded in the XRechnung, that becomes the fatal BR-DE-22 error."
    }
  },
  {
    "id": "br-de-23-24-25-payment-means-group",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-23-br-de-24-br-de-25-zahlungsart-beheben",
      "en-GB": "fix-xrechnung-error-br-de-23-br-de-24-br-de-25-payment-means"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-23, BR-DE-24 & BR-DE-25 beheben: Zahlungsart BT-81 passt nicht zur Gruppe BG-17/18/19",
      "en-GB": "Fix XRechnung Errors BR-DE-23, BR-DE-24 & BR-DE-25: Payment Means BT-81 Does Not Match BG-17/18/19"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Das ERP setzt Zahlungsart 58 für SEPA-Überweisung, exportiert aber zusätzlich die alten Lastschriftdaten — BR-DE-23-b lehnt die Kombination ab.",
      "en-GB": "Real-world case: the ERP sets payment means 58 for SEPA transfer but also exports the old direct-debit data — BR-DE-23-b rejects the combination."
    }
  },
  {
    "id": "br-de-26-corrected-invoice-reference",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-26-korrekturrechnung-384-bezug-beheben",
      "en-GB": "fix-xrechnung-error-br-de-26-corrected-invoice-384-reference"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-26 beheben: Korrekturrechnung 384 braucht Bezug zur Vorgängerrechnung BG-3",
      "en-GB": "Fix XRechnung Warning BR-DE-26: Corrected Invoice 384 Needs a Preceding Invoice Reference BG-3"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Eine fehlerhafte Rechnung wird als 384 neu ausgestellt, aber ohne Verweis auf die alte Rechnungsnummer — der Käufer kann beide Belege nicht zuordnen.",
      "en-GB": "Real-world case: a faulty invoice is reissued as type 384 but without a reference to the old invoice number — the buyer cannot match the two documents."
    }
  },
  {
    "id": "br-de-30-31-direct-debit-creditor-iban",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-de-30-br-de-31-lastschrift-beheben",
      "en-GB": "fix-xrechnung-error-br-de-30-br-de-31-direct-debit"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-DE-30 & BR-DE-31 beheben: Gläubiger-ID BT-90 und Lastschrift-IBAN BT-91 fehlen",
      "en-GB": "Fix XRechnung Errors BR-DE-30 & BR-DE-31: Creditor Identifier BT-90 and Direct-Debit IBAN BT-91 Missing"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Die Lastschrift ist im ERP eingerichtet, aber die Gläubiger-ID steht nur im Bankprogramm — in der XRechnung fehlt BT-90 und BR-DE-30 schlägt zu.",
      "en-GB": "Real-world case: direct debit is set up in the ERP, but the creditor identifier lives only in the banking software — BT-90 is missing in the XRechnung and BR-DE-30 fires."
    }
  },
  {
    "id": "br-co-11-12-allowance-charge-totals",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-11-br-co-12-rabatt-zuschlag-summen-beheben",
      "en-GB": "fix-en16931-error-br-co-11-br-co-12-allowance-charge-totals"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-CO-11 & BR-CO-12 beheben: Rabatt- und Zuschlagssummen BT-107 und BT-108",
      "en-GB": "Fix XRechnung Errors BR-CO-11 & BR-CO-12: Allowance and Charge Totals BT-107 and BT-108"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Ein zweiter Dokumentenrabatt wird ergänzt, die Kopfsumme BT-107 bleibt aber auf dem alten Wert stehen — BR-CO-11 meldet die Differenz.",
      "en-GB": "Real-world case: a second document allowance is added, but header total BT-107 keeps the old value — BR-CO-11 reports the difference."
    }
  },
  {
    "id": "br-co-17-vat-category-tax-amount",
    "slugs": {
      "de-DE": "xrechnung-fehler-br-co-17-steuerbetrag-bt-117-beheben",
      "en-GB": "fix-en16931-error-br-co-17-vat-category-tax-bt-117"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler BR-CO-17 beheben: Steuerbetrag BT-117 muss BT-116 mal Steuersatz BT-119 sein",
      "en-GB": "Fix XRechnung Error BR-CO-17: VAT Category Tax BT-117 Must Equal BT-116 Times Rate BT-119"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Nach einer Steuersatzänderung rechnet das ERP intern mit dem neuen Satz, exportiert aber den alten Satz in BT-119 — BR-CO-17 meldet die Kategorie.",
      "en-GB": "Real-world case: after a VAT rate change the ERP calculates with the new rate but exports the old rate in BT-119 — BR-CO-17 flags the category."
    }
  },
  {
    "id": "peppol-en16931-r008-empty-elements",
    "slugs": {
      "de-DE": "xrechnung-fehler-peppol-en16931-r008-leere-elemente-beheben",
      "en-GB": "fix-xrechnung-error-peppol-en16931-r008-empty-elements"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "XRechnung-Fehler PEPPOL-EN16931-R008 beheben: Keine leeren Elemente im XML",
      "en-GB": "Fix XRechnung Error PEPPOL-EN16931-R008: No Empty Elements in the XML"
    },
    "excerpts": {
      "de-DE": "Praxisbeispiel: Die Exportvorlage schreibt jede optionale Zeile ins XML, auch ohne Inhalt — die Rechnung ist formal vollständig, scheitert aber an R008.",
      "en-GB": "Real-world case: the export template writes every optional line into the XML, even without content — the invoice is formally complete but fails R008."
    }
  },
  {
    "id": "e-rechnung-pflicht-fristen",
    "slugs": {
      "de-DE": "e-rechnung-pflicht-fristen-2025-2027-2028",
      "en-GB": "germany-e-invoice-mandate-deadlines"
    },
    "updatedIso": "2026-12-24",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "E-Rechnungspflicht in Deutschland: Fristen 2025, 2027 und 2028 einfach erklärt",
      "en-GB": "Germany E-Invoice Mandate: The 2025, 2027 and 2028 Deadlines Explained"
    },
    "excerpts": {
      "de-DE": "Seit dem 1. Januar 2025 muss jedes Unternehmen in Deutschland E-Rechnungen empfangen können. Für den Versand gelten zwei weitere Stichtage: 2027 für größere Unternehmen, 2028 für fast alle (Kleinunternehmer ausgenommen).",
      "en-GB": "Since 1 January 2025 every business in Germany must be able to receive e-invoices. Two more deadlines follow for issuing them: 2027 for larger businesses, 2028 for almost everyone (small businesses exempt)."
    }
  },
  {
    "id": "xrechnung-oeffnen-anzeigen",
    "slugs": {
      "de-DE": "xrechnung-oeffnen-und-anzeigen-xml-lesbar-machen",
      "en-GB": "open-and-view-xrechnung-xml-readable"
    },
    "updatedIso": "2026-12-20",
    "readingMinutes": 4,
    "titles": {
      "de-DE": "XRechnung öffnen und anzeigen: So machen Sie die XML-Datei lesbar",
      "en-GB": "Open and View an XRechnung: How to Make the XML File Readable"
    },
    "excerpts": {
      "de-DE": "Eine XRechnung ist keine PDF-Seite, sondern strukturierte XML. Welche Wege sie lesbar machen – und was die lokale TabKlar-Vorschau kann und nicht kann.",
      "en-GB": "An XRechnung is structured XML, not a PDF page: ways to read it, and TabKlar preview limits."
    }
  },
  {
    "id": "zugferd-pdf-pruefen",
    "slugs": {
      "de-DE": "zugferd-pdf-pruefen-eingebettete-xml-validieren",
      "en-GB": "validate-zugferd-factur-x-pdf-embedded-xml"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "ZUGFeRD-PDF prüfen: Eingebettete factur-x.xml extrahieren und validieren",
      "en-GB": "Validate a ZUGFeRD / Factur-X PDF: Extract and Check the Embedded factur-x.xml"
    },
    "excerpts": {
      "de-DE": "So prüfen Sie Profil, Regeln und Abweichungen zum sichtbaren Beleg — lokal im Browser, auch im Stapel.",
      "en-GB": "Check the profile, rules and any mismatch with the visible page — locally, in batches too."
    }
  },
  {
    "id": "e-rechnung-nicht-verschoben-dezember-2026",
    "slugs": {
      "de-DE": "e-rechnungspflicht-nicht-verschoben-bmf-dezember-2026",
      "en-GB": "germany-e-invoice-mandate-not-postponed-december-2026"
    },
    "updatedIso": "2026-12-18",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Nicht verschoben, nur entschärft: Ihr PDF sieht richtig aus, die XML entscheidet",
      "en-GB": "Not Postponed, Only Softened: Your PDF Looks Right, the XML Decides"
    },
    "excerpts": {
      "de-DE": "Drei Daten in vier Wochen: BMF-Erleichterung am 3. Dezember, ZUGFeRD 2.6 ab 4. Januar, Versandpflicht ab 1. Januar 2027. Wer sie verwechselt, rechnet im Januar falsch ab.",
      "en-GB": "Three dates in four weeks: BMF relief on 3 December, ZUGFeRD 2.6 from 4 January, the issuing mandate from 1 January 2027. Confuse them and January invoicing goes wrong."
    }
  },
{
    "id": "eingangs-e-rechnung-archivieren-gobd-2027",
    "slugs": {
      "de-DE": "eingangs-e-rechnung-archivieren-gobd-8-jahre-xml",
      "en-GB": "archive-incoming-e-invoices-germany-gobd-8-years-xml"
    },
    "updatedIso": "2026-12-25",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "Eingangs-E-Rechnung ab Januar 2027 archivieren: Die XML bleibt 8 Jahre, der Ausdruck reicht nicht",
      "en-GB": "Archiving Incoming E-Invoices From January 2027: The XML Stays 8 Years, a Printout Is Not Enough"
    },
    "excerpts": {
      "de-DE": "Versenden ist ab Januar 2027 die Pflicht der Großen — Archivieren ist ab dem ersten Eingang die Pflicht aller. Wer nur ausdruckt oder das PDF-Bild ablegt, löscht genau den Teil, der zählt.",
      "en-GB": "Issuing becomes the big companies’ duty in January 2027 — archiving is everyone’s duty from the first invoice received. Print it or file only the PDF image and you delete the part that counts."
    }
  },
  {
    "id": "einvoice-warning-or-error-reject",
    "slugs": {
      "de-DE": "e-rechnung-warnung-oder-fehler-zurueckweisen",
      "en-GB": "e-invoice-warning-or-error-reject-germany"
    },
    "updatedIso": "2026-12-31",
    "readingMinutes": 5,
    "titles": {
      "de-DE": "E-Rechnung: Warnung oder Fehler – darf ich sie zurückweisen?",
      "en-GB": "E-invoice: warning or error — may I reject it in Germany?"
    },
    "excerpts": {
      "de-DE": "Eine Warnmeldung allein ist kein Ablehnungsgrund. Entscheidend ist, ob eine Pflichtangabe fehlt/falsch ist oder die Datei gar keine E-Rechnung ist.",
      "en-GB": "A warning alone is no reason to reject. What matters is a missing/wrong mandatory detail or a file that is not an e-invoice at all."
    }
  },
  {
    "id": "e-rechnung-800000-grenze-gesamtumsatz-2026",
    "slugs": {
      "de-DE": "e-rechnung-800000-euro-grenze-gesamtumsatz-berechnen",
      "en-GB": "germany-e-invoice-800000-euro-threshold-total-turnover"
    },
    "updatedIso": "2027-01-01",
    "readingMinutes": 6,
    "titles": {
      "de-DE": "E-Rechnung 2027: Die 800.000-Euro-Grenze richtig berechnen — Gesamtumsatz 2026, Organschaft, genau 800.000",
      "en-GB": "Germany e-invoicing 2027: calculating the €800,000 threshold — 2026 total turnover, VAT groups, exactly €800,000"
    },
    "excerpts": {
      "de-DE": "Seit heute gilt die Versandpflicht für die Großen. Ob Sie dazugehören, steht nicht in der BWA und nicht im Gewinn — sondern im Gesamtumsatz 2026 nach § 19 UStG.",
      "en-GB": "The issuing mandate for larger businesses is live since today. Whether you are one of them is not in your profit figure — it is in your 2026 total turnover under § 19 UStG."
    }
  }
];

export function getGuideRoutePath(entry: GuideRouteEntry, locale: SupportedLocale): string {
  const base = locale === 'de-DE' ? '/de/ratgeber' : '/en/guides';
  return `${base}/${entry.slugs[locale]}`;
}

export function getGuideRouteBySlug(slug: string, locale?: SupportedLocale): GuideRouteEntry | undefined {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '');
  if (!clean) return undefined;
  if (locale) return GUIDE_ROUTES.find((a) => a.slugs[locale] === clean);
  return GUIDE_ROUTES.find((a) => a.slugs['de-DE'] === clean || a.slugs['en-GB'] === clean);
}

export function getAllGuideRoutePairsLight(): Array<{ id: string; 'de-DE': string; 'en-GB': string; updatedIso: string }> {
  return GUIDE_ROUTES.map((a) => ({ id: a.id, 'de-DE': getGuideRoutePath(a, 'de-DE'), 'en-GB': getGuideRoutePath(a, 'en-GB'), updatedIso: a.updatedIso }));
}