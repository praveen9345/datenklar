import type { SupportedLocale } from '../config/business';

export type GuideCategory = 'excel' | 'pdf' | 'reports' | 'privacy';

export interface GuideFaqItem {
  q: string;
  a: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideComparisonTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideHowToStep {
  name: string;
  text: string;
}

export interface LocalizedGuideContent {
  title: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string[];
  excerpt: string;
  directAnswerHeading: string;
  directAnswer: string;
  sections: GuideSection[];
  comparisonTable?: GuideComparisonTable;
  howToTitle: string;
  howToSteps: GuideHowToStep[];
  faqHeading: string;
  faqs: GuideFaqItem[];
}

export interface GuideArticle {
  id: string;
  category: GuideCategory;
  slugs: Record<SupportedLocale, string>;
  publishedIso: string;
  updatedIso: string;
  readingMinutes: number;
  targetWorkspaceTab: 'cleanup' | 'pdf' | 'report';
  emitHowToSchema: boolean;
  howToDurationIso?: string;
  relatedIds: string[];
  locales: Record<SupportedLocale, LocalizedGuideContent>;
}

export const GUIDE_ARTICLES: readonly GuideArticle[] = [
  {
    id: 'datev-csv-excel-cleanup',
    category: 'excel',
    slugs: {
      'de-DE': 'datev-csv-excel-bereinigen-ohne-cloud',
      'en-GB': 'clean-datev-csv-excel-without-cloud',
    },
    publishedIso: '2026-11-12',
    updatedIso: '2026-11-30',
    readingMinutes: 6,
    targetWorkspaceTab: 'cleanup',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['fix-csv-delimiters-decimals', 'gdpr-local-vs-ai-cloud'],
    locales: {
      'de-DE': {
        title: 'DATEV-, Lexware- & Shop-CSV-Dateien DSGVO-konform in Excel bereinigen (ohne Cloud-Upload)',
        seoTitle: 'DATEV & Shop-CSV in Excel bereinigen | TabKlar',
        metaDescription:
          'DATEV EXTF-Kopfzeilen überspringen, Windows-1252-Umlaute dekodieren, Duplikate isolieren und Beträge Cent-genau abstimmen — 100 % lokal im Browser.',
        keywords: [
          'DATEV EXTF CSV Excel bereinigen',
          'Windows-1252 Umlaute CSV reparieren',
          'Buchhaltungsdaten lokal verarbeiten',
          'Kontrollsumme Excel CSV',
        ],
        excerpt:
          'Praxisleitfaden für Steuerbüros, E-Commerce-Teams und KMU: EXTF-Metadatenzeilen sauber überspringen, Zeichencodierung korrigieren und Ausgaben Cent-genau abstimmen.',
        directAnswerHeading: 'Kurzantwort für die Praxis',
        directAnswer:
          'Um DATEV- (EXTF/DTVF), Lexware-, SAP- oder Shop-CSV-Exporte sauber in Excel zu nutzen, müssen vorangestellte Metadatenzeilen vor dem eigentlichen Tabellenkopf übersprungen, UTF-16-/UTF-8-/Windows-1252-Zeichensätze korrekt dekodiert und Beträge (1.250,50 € oder 120,50-) exakt in Cent geparst werden. Lokal im Browser erfolgt dies ohne Server-Upload.',
        sections: [
          {
            heading: 'Warum deutsche Buchhaltungs-CSVs beim Öffnen in Excel scheitern',
            paragraphs: [
              'Wer einen Buchungsstapel aus DATEV, Lexware, SAP oder einem Zahlungsanbieter per Doppelklick in Excel öffnet, stößt auf vier wiederkehrende Stolpersteine: verstümmelte Umlaute (BÃ¤ckerei statt Bäckerei durch ANSI/Windows-1252), verschobene Spalten bei Semikolon- vs. Kommatrennung, nachgestellte Minuszeichen (120,50-) sowie abgeschnittene Nullen bei Beleg- oder Bestellnummern.',
              'Besonders bei DATEV-ASCII-Exporten beginnt Zeile 1 mit einer System-Metadatenzeile wie EXTF;700;21;"Buchungsstapel"... — erst ab Zeile 2 stehen die eigentlichen Spaltenüberschriften. Einfache Import-Skripte scheitern dadurch bereits an der Kopfzeile.',
            ],
            bullets: [
              'Automatische Zeichencodierung: Erkennt UTF-16LE/BE (auch ohne BOM aus SAP/ERP), UTF-8 (mit/ohne BOM) und Windows-1252 (deutsches Excel ANSI) sowie UTF-8-BOM-Ausgabe (\\uFEFF) für saubere Umlaute.',
              'EXTF-/DTVF-Erkennung: Erkennt EXTF/DTVF-Vorspannzeilen in Zeile 1 automatisch und setzt den Tabellenkopf auf Zeile 2; bei anderen Berichten werden bis zu 20 Bannerzeilen bewertet.',
              'Vorzeichen & Gutschriften: Verarbeitet führendes/nachgestelltes Minus (120,50-), Unicode-Minus (−) sowie Klammerbeträge (120,50) und invertiert Beträge automatisch bei Textkennzeichen wie Gutschrift, Retoure, Storno, Refund oder Credit Note.',
              'Zusatzspalten bleiben erhalten: Nicht direkt gemappte Originalspalten (z. B. Kostenstelle, Konto, Gegenkonto oder Buchungstext) werden in Clean_Data und Exceptions ab Spalte M vollständig mitexportiert.',
            ],
          },
          {
            heading: 'Warum deterministische Browser-Regeln hier verlässlicher sind als KI-Chatbots',
            paragraphs: [
              'Generative Sprachmodelle arbeiten probabilistisch und können bei tausenden Zeilen unbemerkt Positionen überspringen, runden oder Werte umformatieren. Für Buchungsstapel und Monatsabschlüsse zählt dagegen Reproduzierbarkeit auf den einzelnen Cent.',
              'Eine deterministische Browser-Engine rechnet jeden Betrag in ganzzahligen Cent (Integer-Cent), hält mehrdeutige Einträge (z. B. 1.250 oder 01/02/2026) in der Prüfliste „Exceptions“ zurück und prüft über das Blatt Control_Totals mit Live-SUMME-Formel (Clean_Data!J2:J...), ob Quellsumme, bereinigte Summe und zurückgehaltene Ausnahmen exakt auf 0,00 € Differenz aufgehen.',
            ],
          },
          {
            heading: 'Grenzen & transparente Hinweise aus der Praxis',
            paragraphs: [
              'Nicht jeder Sonderfall sollte blind automatisiert werden: Enthält ein DATEV-Export beispielsweise lediglich ein isoliertes „S“ oder „H“ als Soll-/Haben-Kennzeichen ohne Storno-/Gutschrift-Schlüsselwort, bleibt diese Kennzahlspalte als eigene Spalte ab Spalte M erhalten, statt Vorzeichen ohne Kontenrahmen-Kontext pauschal umzukehren.',
              'Aus Sicherheitsgründen unterstützt das Werkzeug .csv, .tsv, .txt und moderne .xlsx-Arbeitsmappen bis 100.000 Zeilen pro Datei; veraltete Binärformate (.xls) sowie Makro-Mappen (.xlsm) werden bewusst abgelehnt.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Typische Export-Probleme im DACH-Raum und ihre lokale Bereinigung',
          headers: ['Exportquelle', 'Typischer Fehler in Excel', 'Verhalten der Browser-Engine'],
          rows: [
            ['DATEV EXTF / DTVF', 'Vorspannzeile blockiert echte Überschrift in Zeile 2', 'Automatische EXTF/DTVF-Erkennung & Header-Start in Zeile 2'],
            ['Deutsches ERP (Windows-1252 / UTF-16)', 'Kaputte Umlaute (MÃ¼ller) oder Null-Byte-Salat', 'Automatische UTF-16-, UTF-8- & Windows-1252-Erkennung + BOM-Export'],
            ['Shop / PayPal / Stripe', 'Gemischte Formate (1,250.50 vs. 1.250,50) & Gutschriften', 'Spalten-Dialekt-Prüfung, Sammelauflösung & Storno-Erkennung'],
            ['Wiederholte Zeilen', 'Doppelte Bestellungen verzerren Umsatzsummen', 'Duplikat-Schlüssel & 3-Blatt-Mappe inkl. Control_Totals'],
          ],
        },
        howToTitle: 'Schritt-für-Schritt: CSV & EXTF lokal im Browser bereinigen',
        howToSteps: [
          {
            name: 'Export lokal im Browser öffnen',
            text: 'Wählen Sie Ihre .csv-, .tsv-, .txt- oder .xlsx-Datei direkt im TabKlar Datenwerkzeug (1. Excel & CSV bereinigen). Die Datei wird ausschließlich im lokalen Arbeitsspeicher gelesen.',
          },
          {
            name: 'EXTF-Kopfzeile & Spaltenzuordnung prüfen',
            text: 'Prüfen Sie die automatisch erkannten Kernfelder (Datum, Beleg-/Bestell-ID, Betrag, Währung, Retoure/Vorgang) sowie alle erhaltenen Zusatzspalten ab Spalte M.',
          },
          {
            name: 'Prüfliste (Exceptions) gezielt auflösen',
            text: 'Bestätigen Sie eventuelle Mehrdeutigkeiten wie 1.250 oder 01/02/2026 per Einzelklick oder über die Ein-Klick-Sammelauflösung nach Spaltendialekt.',
          },
          {
            name: 'Abgestimmte Arbeitsmappe exportieren',
            text: 'Laden Sie die geprüfte .xlsx-Datei (Clean_Data, Exceptions, Control_Totals) oder eine UTF-8-BOM-geschützte CSV herunter.',
          },
        ],
        faqHeading: 'Häufige Fragen zur DATEV- und CSV-Bereinigung',
        faqs: [
          {
            q: 'Werden bei der Bereinigung DATEV- oder Mandantendaten hochgeladen?',
            a: 'Nein. Einlesen, Zeichensatz-Dekodierung, Duplikatprüfung und Excel-Export laufen vollständig lokal im Arbeitsspeicher Ihres Browsers (Web Worker).',
          },
          {
            q: 'Bleiben Zusatzspalten wie Kostenstelle, Konto oder Buchungstext erhalten?',
            a: 'Ja. Alle nicht direkt den Kernfeldern zugeordneten Originalspalten werden automatisch ab Spalte M in die Blätter Clean_Data und Exceptions übernommen.',
          },
          {
            q: 'Wie viele Zeilen lassen sich kostenlos und mit Pro-Pass verarbeiten?',
            a: 'Bis 1.000 Zeilen pro Datei ist das Werkzeug dauerhaft kostenlos ohne Anmeldung nutzbar. Der monatlich kündbare Pro-Pass (5 € / Monat) hebt die Grenze auf 100.000 Zeilen pro Datei im Browser an.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Clean EU, UK & DATEV CSV Exports for Excel Without Cloud Uploads (GDPR Guide)',
        seoTitle: 'Clean EU & DATEV CSV Files for Excel | TabKlar',
        metaDescription:
          'Skip DATEV EXTF preamble rows, decode Windows-1252 and UTF-16 ERP exports, isolate duplicates and reconcile totals to the cent locally in your browser.',
        keywords: [
          'clean DATEV EXTF CSV Excel',
          'fix Windows-1252 CSV encoding Excel',
          'European CSV decimal separator',
          'cent accurate reconciliation browser',
        ],
        excerpt:
          'Practical European finance workflow: skip EXTF metadata rows, repair Windows-1252 & BOM-less UTF-16 exports, isolate duplicates and reconcile totals to the exact cent.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'To clean European accounting exports such as DATEV EXTF/DTVF, Lexware, SAP or e-commerce CSVs without uploading client data to external servers, decode character encoding (UTF-16, UTF-8 BOM, Windows-1252) and numeric dialects inside a local browser engine. Ambiguous formats are held for confirmation and verified output totals reconcile to integer cents.',
        sections: [
          {
            heading: 'Why European & UK CSV Exports Break When Opened Directly in Excel',
            paragraphs: [
              'Cross-border finance teams in Germany, Austria, Switzerland, the UK and across the EU routinely combine exports generated under conflicting regional defaults: semicolon vs comma delimiters, legacy Windows-1252 German umlauts turning into mojibake, trailing minus notation (120,50-), and BOM-less UTF-16 exports from ERP systems.',
              'German DATEV ASCII exports also prepend a metadata banner row on line 1 (EXTF;700;21;...) while placing true column names on line 2, causing naive spreadsheet imports to misread the entire table.',
            ],
            bullets: [
              'Encoding auto-detection: Handles UTF-16LE/BE (with or without BOM), strict UTF-8, and automatic Windows-1252 fallback, exporting clean CSVs with UTF-8 BOM (\\uFEFF) for desktop Excel.',
              'EXTF/DTVF header detection: Automatically skips DATEV line-1 preamble metadata and scores up to 20 banner rows on general ERP reports.',
              'Signs & credit notes: Parses leading/trailing minus (120,50-), Unicode minus (−), parentheses (120,50), and auto-inverts amounts tagged with credit note/refund/Storno keywords.',
              'Custom ERP columns preserved: Any unmapped original columns (cost centres, GL accounts, notes) are kept intact starting at column M in Clean_Data and Exceptions.',
            ],
          },
          {
            heading: 'Deterministic Browser Rules vs Statistical AI Guessing',
            paragraphs: [
              'Pasting raw ledgers into generative AI chats introduces GDPR data-transfer obligations as well as probabilistic rounding or skipped lines. Accounting closes require repeatable integer-cent math.',
              'TabKlar evaluates each cell with deterministic rules, isolates ambiguous values (such as 1.250 or 01/02/2026) into Exceptions, and writes a Control_Totals sheet with a live Excel formula =SUM(Clean_Data!J2:J...) proving zero unaccounted cent variance.',
            ],
          },
          {
            heading: 'Practical Boundaries & Supported File Types',
            paragraphs: [
              'For predictable accounting behaviour, TabKlar avoids guessing bare single-letter booking flags without chart-of-accounts context: columns containing literal "S" or "H" codes remain preserved in your custom columns from column M onwards unless explicit refund/Gutschrift/credit-note labels or minus signs are present.',
              'For client-side safety, TabKlar accepts .csv, .tsv, .txt and modern .xlsx files up to 100,000 rows locally while blocking legacy .xls binaries and macro-enabled .xlsm files.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Common DACH & EU spreadsheet failure modes and browser engine behaviour',
          headers: ['Source Format', 'Root Cause in Excel', 'Deterministic Browser Behaviour'],
          rows: [
            ['DATEV EXTF / DTVF', 'Line-1 metadata row blocks true headers on line 2', 'Auto-skips EXTF/DTVF preamble & maps line 2 headers'],
            ['Legacy ERP (Windows-1252 / UTF-16)', 'Corrupted umlauts or null-byte mojibake', 'Detects UTF-16/UTF-8/Windows-1252 & exports UTF-8 BOM'],
            ['Multi-country Stripe / PayPal', 'Mixed 1,250.50 and 1.250,50 formats', 'Column dialect analysis + one-click batch resolution'],
            ['Recurring order logs', 'Unnoticed duplicate settlement lines', 'Key-based deduplication + live Control_Totals tab'],
          ],
        },
        howToTitle: 'Step-by-Step: Clean Accounting CSVs Locally',
        howToSteps: [
          {
            name: 'Select your export locally',
            text: 'Open TabKlar Workspace (Tab 1: Excel & CSV Cleanup) and drop your .csv, .tsv, .txt or .xlsx file. Processing stays in local memory.',
          },
          {
            name: 'Verify auto-detected columns and EXTF skipping',
            text: 'Check the mapped Date, Order ID, Amount, Currency and extra ERP columns preserved from column M onwards.',
          },
          {
            name: 'Resolve flagged exceptions in one batch',
            text: 'Use one-click column dialect buttons (DD/MM/YYYY vs MM/DD/YYYY or DE vs EN decimals) to clear ambiguous rows safely.',
          },
          {
            name: 'Download reconciled Excel workbook',
            text: 'Export a 3-tab .xlsx workbook containing Clean_Data, Exceptions and Control_Totals, or a UTF-8 BOM formula-safe CSV.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does any spreadsheet file leave my company laptop?',
            a: 'No. Parsing, encoding detection, deduplication and Excel generation run client-side inside browser memory.',
          },
          {
            q: 'Are custom ERP columns retained after cleanup?',
            a: 'Yes. Any unmapped original columns from your CSV or Excel sheet are preserved automatically from column M onwards.',
          },
          {
            q: 'What are the row limits on Free vs Pro Pass?',
            a: 'Up to 1,000 rows per file are permanently free with no sign-up required; larger datasets up to 100,000 rows per file unlock with Pro Pass (€5/month).',
          },
        ],
      },
    },
  },
  {
    id: 'pdf-table-excel-gdpr',
    category: 'pdf',
    slugs: {
      'de-DE': 'pdf-tabelle-in-excel-umwandeln-dsgvo',
      'en-GB': 'convert-pdf-table-to-excel-gdpr',
    },
    publishedIso: '2026-11-15',
    updatedIso: '2026-11-30',
    readingMinutes: 6,
    targetWorkspaceTab: 'pdf',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['datev-csv-excel-cleanup', 'gdpr-local-vs-ai-cloud'],
    locales: {
      'de-DE': {
        title: 'PDF-Tabellen und Kontoauszüge DSGVO-konform in Excel umwandeln – Digital & Lokal-OCR',
        seoTitle: 'PDF-Tabelle in Excel umwandeln ohne Upload | TabKlar',
        metaDescription:
          'Mehrseitige PDF-Rechnungen, Kontoauszüge und Berichte bis 250 Seiten direkt im Browser per Linien-, Koordinaten-Analyse & lokalem OCR in Excel umwandeln.',
        keywords: [
          'PDF in Excel umwandeln ohne Upload',
          'PDF Tabelle extrahieren Browser',
          'Kontoauszug PDF in Excel DSGVO',
          'PDF OCR Deutsch lokal',
        ],
        excerpt:
          'Warum Cloud-PDF-Konverter bei B2B-Belegen datenschutzkritisch sind und wie Vektor-Linien-, Stream-Spalten-Erkennung, Rechenprobe und lokales OCR im Browser zusammenspielen.',
        directAnswerHeading: 'Kurzantwort für die Praxis',
        directAnswer:
          'Vertrauliche PDF-Tabellen wie Kontoauszüge, Lieferantenrechnungen oder Behördenberichte lassen sich ohne Server-Upload direkt im Browser in Excel übertragen. Eine zweistufige Engine kombiniert Vektor-Linienerkennung (Lattice) mit X/Y-Koordinaten-Clustering (Stream), prüft erkannte Zeilensummen gegen Dokument-Gesamtsummen und nutzt bei Bild-Scans optional lokales Browser-OCR.',
        sections: [
          {
            heading: 'Warum Online-PDF-Konverter bei Finanzbelegen problematisch sind',
            paragraphs: [
              'Viele frei verfügbare PDF-zu-Excel-Websites übertragen komplette Dokumente auf externe Verarbeitungsserver. Bei Kontoauszügen, Lohnlisten oder Lieferantenrechnungen mit IBANs und Kundennamen entsteht dadurch unmittelbar ein Auftragsverarbeitungs- und Vertraulichkeitsproblem.',
              'Gleichzeitig scheitert einfaches Markieren und Kopieren aus dem PDF-Viewer regelmäßig an mehrseitigen Tabellen, Briefköpfen, gedrehten Seiten, verbundenen Zellen oder rechtsbündigen Betragsspalten.',
            ],
            bullets: [
              'Vektor-Linien-Modus (Lattice): Liest reale horizontale und vertikale PDF-Begrenzungslinien sowie Rechteckkanten aus und entfernt automatisch schmale Leerspalten von Doppelrahmen.',
              'Stream-Spalten-Modus: Bildet bei offenen Kontoauszügen und Preislisten ohne Rahmen ein X/Y-Koordinaten-Histogramm über alle Seiten hinweg.',
              'Wiederholte Seitenköpfe & Mehrfachtabellen: Erkennt wiederkehrende Kopfzeilen ab Seite 2 automatisch und trennt mehrere Tabellen auf einer Seite in umschaltbare Segmente.',
              'Arithmetische Rechenprobe: Erkennt Summenzeilen („Gesamtsumme“, „Zwischensumme“, „Endbetrag“, „Total“) und vergleicht die Zeilensumme automatisch gegen den Dokumentfuß.',
            ],
          },
          {
            heading: 'Lokales OCR, Entzerrung & visueller Raster-Editor für komplexe Layouts',
            paragraphs: [
              'Erkennt die Engine auf einer Seite weniger als 5 native Textelemente, wird die Seite als Scan markiert. Aktivieren Sie „Texterkennung (OCR)“, rendert der Browser die Seite lokal auf bis zu doppelter Auflösung, korrigiert schiefe Winkel (Deskew), wendet eine adaptive Binarisierung (Bradley) an und liest deutsche sowie englische Begriffe per Tesseract-WebAssembly-Worker aus.',
              'Hinweis zur Netzwerk-Transparenz: Bei digitalen PDFs findet nach dem Laden der App keinerlei Netzwerkverkehr statt. Lediglich beim ersten Aktivieren des optionalen Scan-OCR lädt der Browser das benötigte Open-Source-Sprachpaket (deu/eng) einmalig in den lokalen Cache — die PDF-Datei selbst verlässt zu keinem Zeitpunkt Ihr Gerät.',
              'Für eng gesetzte Altdokumente oder mehrspaltige Behördenberichte steht zusätzlich der interaktive visuelle Raster-Editor bereit, mit dem Sie Spaltentrenner direkt auf der PDF-Vorschau setzen und sofort neu auslesen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Welcher Extraktionsmodus greift bei welchem PDF-Dokument?',
          headers: ['PDF-Dokumenttyp', 'Erkennungsmodus', 'Technische Arbeitsweise'],
          rows: [
            ['Systembericht mit Rahmenlinien', 'Vektor-Linien (Lattice)', 'Nutzt PDF-Pfadkoordinaten & Rechteckkanten zur exakten Zellteilung'],
            ['Kontoauszug / Liste ohne Linien', 'Stream-Koordinaten', 'Berechnet konsistente Spaltengrenzen über alle Seiten (X-Histogramm)'],
            ['Gescannte Belege & Fotos', 'Lokal-OCR (deu + eng)', 'Deskew-Entzerrung, Binarisierung & Markierung unsicherer OCR-Zellen'],
            ['Eng gesetzte Sonderlayouts', 'Visueller Raster-Editor', 'Manuelles Setzen/Verschieben vertikaler Spaltenlinien auf der Seite'],
          ],
        },
        howToTitle: 'PDF-Tabellen sicher im Browser in Excel übertragen',
        howToSteps: [
          {
            name: 'PDF im Tab „2. PDF in Excel“ öffnen',
            text: 'Wählen Sie eine digitale oder gescannte PDF-Datei aus. Seiten ohne native Textschicht werden automatisch als Scan erkannt.',
          },
          {
            name: 'Bei Scans lokales OCR aktivieren',
            text: 'Setzen Sie bei Bild-PDFs den Haken bei „Texterkennung (OCR)“, damit deutsche und englische Texte clientseitig per WebAssembly erkannt werden.',
          },
          {
            name: 'Rechenprobe & Spaltenraster prüfen',
            text: 'Kontrollieren Sie den automatischen Summenvergleich und markierte Zellen (Flagged_Values); bei Bedarf können Sie Spalten im visuellen Raster-Editor nachjustieren.',
          },
          {
            name: 'Strukturierte Excel-Mappe exportieren',
            text: 'Laden Sie Extracted_Table, Flagged_Values und Summary als sofort bearbeitbare .xlsx-Datei herunter.',
          },
        ],
        faqHeading: 'Häufige Fragen zur PDF-zu-Excel-Extraktion',
        faqs: [
          {
            q: 'Wie viele PDF-Seiten lassen sich im Browser pro Dokument umwandeln?',
            a: 'Im kostenlosen Tarif sind bis zu 5 Seiten pro PDF-Dokument enthalten. Mit dem Pro-Pass (5 € / Monat) lassen sich mehrseitige PDFs bis zu einem Schutzlimit von 250 Seiten pro Dokument stabil im Arbeitsspeicher Ihres Browsers extrahieren.',
          },
          {
            q: 'Was passiert mit Zwischensummen oder Gesamtsummen am Tabellenende?',
            a: 'TabKlar erkennt Fußzeilen wie „Gesamtsumme“, „Zwischensumme“ oder „Total“, schließt sie aus den Datensätzen aus und nutzt den erkannten Wert als Referenz für die arithmetische Rechenprobe im Blatt Summary.',
          },
          {
            q: 'Wie werden unsichere OCR-Zahlen gekennzeichnet?',
            a: 'Zellen mit geringer OCR-Konfidenz oder mehrdeutigem Zahlen-/Datumsformat erhalten eine Markierung und werden zusätzlich gesammelt auf dem Tabellenblatt Flagged_Values ausgegeben.',
          },
        ],
      },
      'en-GB': {
        title: 'PDF Table to Excel Without Uploading Confidential Invoices or Statements (Browser Guide)',
        seoTitle: 'PDF to Excel Without Uploading Files | TabKlar',
        metaDescription:
          'Convert multi-page PDF tables, bank statements and invoices up to 250 pages locally using vector lattice, stream clustering, arithmetic checks & browser OCR.',
        keywords: [
          'PDF to Excel without upload',
          'GDPR PDF table extractor',
          'client-side PDF OCR Excel',
          'extract multi-page PDF statement Excel',
        ],
        excerpt:
          'Why cloud PDF converters create GDPR exposure on confidential statements and how client-side vector lattice, coordinate clustering, sum proof and local OCR extract tables safely.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Confidential financial PDFs—such as bank statements, supplier invoices and compliance reports—can be converted into structured Excel sheets entirely inside your browser. A multi-strategy engine combines vector lattice line detection, coordinate stream clustering, arithmetic footer checks and optional local German/English OCR with zero file uploads.',
        sections: [
          {
            heading: 'Why Hosted Cloud PDF Converters Risk Client & Payroll Data',
            paragraphs: [
              'Most free online PDF-to-Excel tools queue unencrypted files on external servers outside your immediate control. Sending IBANs, payroll schedules or supplier pricing without a formal Data Processing Agreement creates avoidable GDPR compliance friction.',
              'Meanwhile, manual copy-pasting from a desktop viewer breaks multi-page headers, right-aligned numbers, rotated tables and wrapped descriptions.',
            ],
            bullets: [
              'Vector Lattice Mode: Reads real PDF ruling paths and rectangle edges, automatically stripping double-border sliver columns.',
              'Stream Coordinate Mode: Clusters borderless bank statements and price lists using cross-page X-coordinate histograms.',
              'Repeated Header & Multi-Table Handling: Collapses repeated table headers from page 2 onwards and separates distinct tables into switchable segments.',
              'Arithmetic Verification: Detects footer rows (Total, Subtotal, Gesamtsumme, Balance Due) and checks line-item sums against the document total.',
            ],
          },
          {
            heading: 'Deskewed Browser OCR, Transparency & Interactive Visual Grid Editor',
            paragraphs: [
              'Pages containing fewer than 5 native PDF text tokens are automatically flagged as scans. Enabling local OCR renders each scanned page at 2x resolution, corrects page skew, applies Bradley adaptive thresholding, and runs German + English recognition locally via a Tesseract WebAssembly worker.',
              'Network transparency note: Digital PDFs run strictly offline inside your browser once the page has loaded. Enabling OCR on scanned pages downloads open-source deu/eng language training data directly to your browser cache on first run—your confidential PDF itself never crosses the network.',
              'For tight book gutters or complex legacy reports, an interactive Visual Grid Overlay lets you click and drag vertical column dividers directly over the rendered PDF canvas and re-extract cleanly.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'How TabKlar matches extraction strategy to PDF layout',
          headers: ['Document Type', 'Extraction Engine', 'Technical Behaviour'],
          rows: [
            ['Bordered ERP / compliance tables', 'Vector Lattice', 'Splits cells using PDF ruling lines and filters empty border slivers'],
            ['Borderless bank statements', 'Stream Coordinate Clustering', 'Calculates stable column intervals across multiple pages'],
            ['Scanned paper receipts', 'Local Browser OCR (deu + eng)', 'Deskew rotation, adaptive binarization & low-confidence flagging'],
            ['Legacy cramped reports', 'Visual Grid Editor', 'Interactive page canvas for placing custom column boundaries'],
          ],
        },
        howToTitle: 'How to Convert PDFs to Excel Locally',
        howToSteps: [
          {
            name: 'Select your PDF in Tab 2 (PDF to Excel)',
            text: 'Drop any digital or scanned PDF. TabKlar inspects text layers and detects scanned pages automatically.',
          },
          {
            name: 'Enable local OCR for scanned pages if needed',
            text: 'Tick the OCR checkbox to run deskewed German/English text recognition directly inside your browser.',
          },
          {
            name: 'Inspect arithmetic verification & visual grid',
            text: 'Check the footer sum proof and Flagged_Values preview, or place manual column splits via the Visual Grid Overlay.',
          },
          {
            name: 'Download your structured Excel workbook',
            text: 'Export Extracted_Table, Flagged_Values and Summary ready for PivotTables or accounting import.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'How many pages per PDF can TabKlar process?',
            a: 'Free tier supports up to 5 pages per PDF document. Pro Pass (€5/month) unlocks multi-page extraction up to a 250-page browser memory safeguard per document.',
          },
          {
            q: 'How are subtotals and footer rows handled?',
            a: 'TabKlar detects footer summary labels (Total, Subtotal, Gesamtsumme, Endbetrag), keeps them out of line-item rows to prevent double-counting, and displays an arithmetic check in Summary.',
          },
          {
            q: 'How are low-confidence OCR cells highlighted?',
            a: 'Any OCR cell below confidence threshold or containing an ambiguous numeric/date token is highlighted inline and collected on the Flagged_Values worksheet.',
          },
        ],
      },
    },
  },
  {
    id: 'monthly-excel-reports-smes',
    category: 'reports',
    slugs: {
      'de-DE': 'monatsbericht-excel-automatisieren-kmu',
      'en-GB': 'automate-monthly-excel-reports-smes',
    },
    publishedIso: '2026-11-18',
    updatedIso: '2026-11-30',
    readingMinutes: 6,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['datev-csv-excel-cleanup', 'csv-formula-injection-finance'],
    locales: {
      'de-DE': {
        title: 'Monatsberichte in Excel automatisieren: Schluss mit Copy & Paste beim Monatsabschluss',
        seoTitle: 'Monatsbericht in Excel automatisieren (KMU) | TabKlar',
        metaDescription:
          'Mehrere CSV- und XLSX-Exporte per Berichtsrezept (.json) mit Brutto-, Retouren-, Netto-SUMME-Formeln und Schema-Diagnose monatlich im Browser bündeln.',
        keywords: [
          'Monatsbericht Excel automatisieren',
          'Mehrere CSV XLSX zusammenführen',
          'Berichtsrezept JSON Excel Konsolidierung',
          'Monatsabschluss KMU SUMME Formel',
        ],
        excerpt:
          'Wiederkehrende Auswertungen kosten Controlling und E-Commerce jeden Monat wertvolle Zeit. Deklarative JSON-Berichtsrezepte machen jeden Abschluss reproduzierbar.',
        directAnswerHeading: 'Kurzantwort für die Praxis',
        directAnswer:
          'Anstatt CSV- und Excel-Exporte jeden Monat neu manuell zusammenzukopieren, bündeln Sie Spaltenzuordnung, Duplikatregeln und Gruppierungslogik in einem portablen Berichtsrezept (.json). So werden CSVs und mehrblättrige XLSX-Dateien lokal über eine Arquero-Engine zusammengeführt, fehlende Pflichtspalten pro Datei gemeldet und fertige Mappen mit Live-SUMME-Formeln ausgegeben.',
        sections: [
          {
            heading: 'Warum manuelles Copy & Paste beim Monatsabschluss fehleranfällig ist',
            paragraphs: [
              'Im Mittelstand treffen zum Monatsende Exporte aus Onlineshop, Marktplatz-Abrechnungen, Kassen-CSVs und Retourenlisten in unterschiedlichen Spaltenreihenfolgen, Codierungen und Währungen aufeinander.',
              'Schon ein fehlendes Pflichtfeld in einer einzelnen Lieferantendatei oder eine doppelte Stornozeile über zwei Exporte hinweg verfälscht die Monats-BWA oder Umsatzmeldung — oft ohne jede Warnung beim Kopieren.',
            ],
            bullets: [
              'Dateiübergreifende Duplikatsperre: Prüft Bestell-ID, ISO-Datum, SKU und Cent-Betrag (oder Bestell-ID allein) konsistent über alle geladenen Dateien hinweg.',
              'Schema-Diagnose je Datei: Fehlt eine Pflichtspalte (Datum, Bestell-ID oder Betrag), meldet TabKlar den exakten Dateinamen und verschiebt unvollständige Sätze gezielt in Exception_List.',
              'Cent-genaue Kennzahlen: Bruttoumsatz, Retouren/Gutschriften und Nettoerlös werden getrennt summiert und nach Artikel-ID (SKU), Kategorie, Quelldatei oder Kalendermonat (JJJJ-MM) gruppiert.',
              'Echte Excel-Formeln & Währungsblöcke: KPI_Summary nutzt =SUM(Consolidated_Data!J2:J...) statt starrer Textwerte und weist bei Mischwährungen getrennte Summen für EUR, CHF, GBP und USD aus.',
            ],
          },
          {
            heading: 'Berichtsrezepte (.json) im Vergleich zu VBA-Makros',
            paragraphs: [
              'Makro-Dateien (.xlsm) werden von E-Mail-Gateways und IT-Richtlinien häufig blockiert und verhalten sich zwischen Windows- und macOS-Excel unterschiedlich. Ein deklaratives .json-Berichtsrezept enthält ausschließlich JSON-Konfiguration (Pflichtfelder, Gruppierung, Duplikatmodus, Dateizuordnungen) ohne ausführbaren Programmcode.',
              'Für Teams mit wechselnden Lieferantenformaten oder bestehender Excel-Berichtsstruktur lassen sich die JSON-Rezepte im Team-Tarif zudem um maßgeschneiderte Power-Query-Übergaben ergänzen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Aufbau der exportierten 3-Blatt-Monatsberichtsmappe',
          headers: ['Tabellenblatt', 'Inhalt', 'Besonderheit für das Controlling'],
          rows: [
            ['KPI_Summary', 'Brutto, Retouren, Netto, Bestellungen, Gruppen- & Währungstabelle', 'Live-Excel-Formel =SUM(Consolidated_Data!J2:J...)'],
            ['Consolidated_Data', 'Alle geprüften Einzelzeilen inkl. Quelldateiname & ISO-Datum', 'Bewahrt zusätzliche Originalspalten ab Spalte M'],
            ['Exception_List', 'Duplikate, fehlende IDs oder unklare Formate zur Nachprüfung', 'Getrennt isoliert, ohne Kennzahlen zu verfälschen'],
          ],
        },
        howToTitle: 'Monatsabschluss in vier Schritten wiederholbar machen',
        howToSteps: [
          {
            name: 'Mehrere Monatsdateien gleichzeitig wählen',
            text: 'Öffnen Sie Tab 3 (Monatsbericht automatisieren) und laden Sie alle relevanten CSV-, TSV- und XLSX-Exporte des Monats lokal in den Browser.',
          },
          {
            name: 'Gruppierung wählen & Schema prüfen',
            text: 'Gruppieren Sie nach SKU, Kategorie, Quelldatei oder Monat (JJJJ-MM) und prüfen Sie etwaige Hinweise zu fehlenden Spalten.',
          },
          {
            name: 'Regelsatz als Berichtsrezept (.json) speichern',
            text: 'Exportieren Sie Ihr Setup als kompakte .json-Datei und laden Sie sie beim nächsten Monatsabschluss mit einem Klick wieder ein.',
          },
          {
            name: 'Prüffähige Excel-Mappe herunterladen',
            text: 'Laden Sie KPI_Summary, Consolidated_Data und Exception_List inklusive Live-SUMME-Formel und Kontrollabgleich herunter.',
          },
        ],
        faqHeading: 'Häufige Fragen zur Berichtsautomatisierung',
        faqs: [
          {
            q: 'Wie viele Quelldateien kann ich im Browser zusammenführen?',
            a: 'Im kostenlosen Tarif bis zu 5 Quelldateien und insgesamt 1.000 Zeilen. Mit dem Pro-Pass (5 € / Monat) lassen sich beliebig viele Quelldateien bis 100.000 Zeilen pro Datei lokal kombinieren.',
          },
          {
            q: 'Was passiert, wenn mehrere Dateien unterschiedliche Währungen enthalten?',
            a: 'Erkennt TabKlar mehr als eine Währung (z. B. EUR und CHF), erzeugt KPI_Summary automatisch eine separate Währungs-Untertabelle mit Brutto-, Retouren- und Netto-Summen je Währung.',
          },
          {
            q: 'Kann mein Team ein individuelles Setup oder Power-Query-Vorlagen erhalten?',
            a: 'Ja. Im Tarif Team & Vorlage (29 € / Monat, monatlich kündbar) richten wir anhand Ihrer Musterdateien passende Berichtsrezepte und Power-Query-Vorlagen für bis zu 5 Arbeitsplätze ein.',
          },
        ],
      },
      'en-GB': {
        title: 'Automating Monthly Excel Consolidation for European SMEs Without Copy-and-Paste',
        seoTitle: 'Automate Monthly Excel Reports (SMEs) | TabKlar',
        metaDescription:
          'Merge multiple CSV and multi-sheet XLSX exports locally with portable JSON recipes, live Excel SUM formulas, schema checks and cent-accurate KPIs.',
        keywords: [
          'automate monthly Excel reports',
          'merge multiple CSV XLSX files browser',
          'portable JSON report recipe',
          'monthly close consolidation SME',
        ],
        excerpt:
          'Finance teams lose hours merging shop, marketplace and refund spreadsheets every month-end. Declarative JSON recipes make browser consolidation identical every cycle.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Instead of manually copying CSV and Excel exports together each month-end, save column mappings, deduplication rules and KPI grouping into a portable .json report recipe. TabKlar merges CSV and multi-sheet XLSX files locally via an Arquero columnar engine, flags missing columns by filename and outputs a 3-tab Excel workbook with live SUM formulas.',
        sections: [
          {
            heading: 'Why Manual Month-End Copy-and-Paste Silently Breaks Reports',
            paragraphs: [
              'European SMEs routinely reconcile monthly exports from webshops, Amazon/eBay marketplaces, payment gateways and credit-note spreadsheets—often mixing column names, encodings and currencies.',
              'Missing one required column in a supplier sheet or pasting duplicate settlement lines across two files quietly distorts quarterly net revenue.',
            ],
            bullets: [
              'Cross-file deduplication: Checks composite keys (Order ID | ISO Date | SKU | Cents) or Order-ID-only across every uploaded source file.',
              'Per-file schema diagnostics: Alerts you immediately with the exact filename and missing required fields (date, orderId, amount) rather than silently producing zeros.',
              'Integer-cent KPI rollups: Separates Gross Revenue, Refunds and Net Revenue grouped by SKU, Category, Source File or Calendar Month (YYYY-MM).',
              'Live Excel formulas & multi-currency subtotals: KPI_Summary includes =SUM(Consolidated_Data!J2:J...) plus dedicated currency sub-tables when EUR, CHF, GBP or USD mix.',
            ],
          },
          {
            heading: 'Portable JSON Recipes vs Macro-Enabled Spreadsheets',
            paragraphs: [
              'Macro workbooks (.xlsm) are routinely quarantined by corporate email filters and behave inconsistently across Windows and macOS Excel builds. A declarative .json report recipe stores only plain-text configuration with zero executable code.',
              'For multi-person finance teams needing ongoing supplier format adjustments or tailored Excel/Power Query templates, the Team & Custom plan adds shared recipe onboarding.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Structure of the exported 3-sheet monthly workbook',
          headers: ['Worksheet', 'Contents', 'Audit & Accounting Value'],
          rows: [
            ['KPI_Summary', 'Gross, Refunds, Net, Orders, Group & Currency rollups', 'Live Excel formula =SUM(Consolidated_Data!J2:J...)'],
            ['Consolidated_Data', 'Verified rows with Source File and ISO dates', 'Retains custom ERP columns from column M onwards'],
            ['Exception_List', 'Duplicates, missing IDs or incomplete schema rows', 'Isolated cleanly without distorting KPI totals'],
          ],
        },
        howToTitle: 'How to Standardise Your Monthly Close',
        howToSteps: [
          {
            name: 'Drop all monthly exports into Tab 3',
            text: 'Select CSV, TSV and multi-sheet XLSX files simultaneously inside your browser.',
          },
          {
            name: 'Choose your rollup grouping dimension',
            text: 'Aggregate KPIs by Product SKU, Category, Source File or Calendar Month (YYYY-MM).',
          },
          {
            name: 'Save your configuration as a .json recipe',
            text: 'Download your mappings once and reload them instantaneously at next month-end.',
          },
          {
            name: 'Export KPI_Summary, Consolidated_Data & Exception_List',
            text: 'Receive a fully reconciled .xlsx workbook ready for management review or accounting sign-off.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'How many source files can be consolidated at once?',
            a: 'Up to 5 files / 1,000 rows are permanently free. Pro Pass (€5/month) unlocks unlimited source files up to 100,000 rows per file locally.',
          },
          {
            q: 'What if multiple files contain mixed currencies such as EUR, CHF and GBP?',
            a: 'When TabKlar detects more than one currency across your inputs, KPI_Summary automatically appends a per-currency breakdown of Gross Revenue, Refunds, Net Revenue and order count.',
          },
          {
            q: 'Can your team configure bespoke recipes or Power Query templates for us?',
            a: 'Yes. Team & Custom (€29/month) covers up to 5 seats, custom recipe onboarding and ongoing adjustments when supplier exports change.',
          },
        ],
      },
    },
  },
  {
    id: 'fix-csv-delimiters-decimals',
    category: 'excel',
    slugs: {
      'de-DE': 'csv-trennzeichen-komma-semikolon-datumsfehler-loesen',
      'en-GB': 'fix-csv-delimiter-decimal-date-errors-excel',
    },
    publishedIso: '2026-11-21',
    updatedIso: '2026-11-30',
    readingMinutes: 5,
    targetWorkspaceTab: 'cleanup',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['datev-csv-excel-cleanup', 'csv-formula-injection-finance'],
    locales: {
      'de-DE': {
        title: 'CSV-Fehler in Excel beheben: Komma vs. Semikolon, 1.250 vs. 1,250 und TT/MM/JJJJ',
        seoTitle: 'CSV-Trennzeichen & Zahlenfehler in Excel lösen | TabKlar',
        metaDescription:
          'Warum Excel aus 1.250 ein Datum macht, wie Komma- vs. Semikolon-Konflikte entstehen und wie Sie gemischte DE/CH/UK/US-CSVs ohne Ratefehler bereinigen.',
        keywords: [
          'Excel macht aus Zahl Datum',
          'CSV Semikolon statt Komma',
          '1.250 vs 1,250 Excel Problem',
          'Schweizer Apostroph Zahlenformat CSV',
        ],
        excerpt:
          'Ein häufiger Stolperstein im EU-Handel: US-Plattformen exportieren mit Punkt-Dezimalen und MM/TT/JJJJ, deutsches Excel erwartet Komma und Semikolon.',
        directAnswerHeading: 'Kurzantwort für die Praxis',
        directAnswer:
          'Wenn internationale CSV-Dateien mit Punkt-Dezimalen (12.50) im deutschen Excel geöffnet werden, interpretiert Excel den Wert oft als Kalenderdatum oder tausendfach verschoben. Eine dialektbewusste Browser-Engine erkennt Spaltentrenner (; , Tab |), prüft Datums- und Zahlenmuster spaltenweit nach eindeutigen Zeugen und isoliert echte Zweifelsfälle wie 1.250 zur gezielten Bestätigung.',
        sections: [
          {
            heading: 'Drei typische Konflikte zwischen DACH-, UK- und US-Exporten',
            paragraphs: [
              'Sobald ein Unternehmen im DACH-Raum über Stripe, Shopify, Amazon oder britische/US-amerikanische Plattformen abrechnet, prallen verschiedene Regionalformate in derselben Tabelle aufeinander.',
              'Besonders fehlerträchtig sind Werte mit genau drei Ziffern nach einem einzelnen Trennzeichen wie 1.250 oder Daten wie 01/02/2026: Ohne Kontext weiß keine Software verlässlich, ob eintausendzweihundertfünfzig oder eins komma zweifünf bzw. der 1. Februar oder der 2. Januar gemeint ist.',
            ],
            bullets: [
              'Konsistentes Delimiter-Scoring: Bewertet die ersten 25 nicht-leeren Zeilen außerhalb von Anführungszeichen für Semikolon (;), Komma (,), Tab und Pipe (|).',
              'Regionale Betragsformate: Unterstützt deutsches 1.250,50 €, Schweizer Apostroph-Tausender (CHF 1\'250.50), Leerzeichen-Tausender (1 250,50) sowie 1–8 Nachkommastellen bei Wechselkursen/Stückpreisen.',
              'Datumserkennung inkl. Excel-Seriennummern: Verarbeitet TT.MM.JJJJ, ISO JJJJ-MM-TT, deutsche/englische Monatsnamen (März, Jänner, Dez) sowie numerische Excel-Datumscodes (z. B. 46352).',
              'Kein stilles Raten: Zweifelsfälle landen sauber mit Kandidaten-Vorschlägen in Exceptions und lassen sich pro Spalte mit einem Klick einheitlich auflösen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Vergleich europäischer und US-amerikanischer CSV-Dialekte',
          headers: ['Region / System', 'Zahlenformat', 'Datumsformat', 'Typischer CSV-Trenner'],
          rows: [
            ['Deutschland / Österreich', '1.250,50 €', 'TT.MM.JJJJ (26.11.2026)', 'Semikolon (;)'],
            ['Schweiz (CH)', "CHF 1'250.50 / 1.250,50", 'TT.MM.JJJJ', 'Semikolon (;)'],
            ['Vereinigtes Königreich (UK)', '£1,250.50 / €1,250.50', 'DD/MM/YYYY', 'Komma (,)'],
            ['US / API-Exporte', '$1,250.50', 'MM/DD/YYYY oder ISO', 'Komma (,) / Tab'],
          ],
        },
        howToTitle: 'Gemischte Zahlen- und Datumsformate sauber vereinheitlichen',
        howToSteps: [
          {
            name: 'CSV oder XLSX lokal im Werkzeug öffnen',
            text: 'Wählen Sie Ihren Export in TabKlar (1. Excel & CSV bereinigen) aus — Trennzeichen und Zeichencodierung werden lokal ermittelt.',
          },
          {
            name: 'Automatisch normierte Zeilen prüfen',
            text: 'Eindeutige Daten erscheinen als ISO JJJJ-MM-TT und Beträge als echte Zahlenwerte auf den Cent genau.',
          },
          {
            name: 'Grenzfälle per Spalten-Dialekt auflösen',
            text: 'Bestätigen Sie bei markierten Zeilen mit einem Klick, ob TT/MM/JJJJ oder MM/TT/JJJJ bzw. DE- oder EN-Zahlenformat gilt.',
          },
          {
            name: 'Einheitliche Excel-Datei exportieren',
            text: 'Die exportierte .xlsx-Mappe öffnet auf deutschen, Schweizer, britischen und US-Rechnern mit identischen Rechenwerten.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Formatkonflikten',
        faqs: [
          {
            q: 'Warum markiert TabKlar Werte wie 1.250 als prüfungsbedürftig?',
            a: 'Weil 1.250 im deutschen Format 1.250,00 bedeutet, im englischen Format jedoch 1,250. Damit niemals ein Faktor-1.000-Fehler unbemerkt durchrutscht, verlangt die Engine eine einmalige Bestätigung.',
          },
          {
            q: 'Werden Schweizer Beträge wie CHF 1\'250.50 erkannt?',
            a: 'Ja. Sowohl gerade als auch typografische Apostroph-Tausendertrennzeichen (1\'250.50 und 1’250.50) sowie CHF/EUR/GBP/USD werden direkt unterstützt.',
          },
          {
            q: 'Wie geht die Engine mit genauen Wechselkursen oder Stückpreisen (z. B. 0,2885 oder 7,453044) um?',
            a: 'Werte mit 1 bis 8 Nachkommastellen werden ohne Fehlinterpretation als Tausenderpunkt erkannt und kaufmännisch auf ganze Cent gerundet.',
          },
        ],
      },
      'en-GB': {
        title: 'Fixing European vs. US CSV Delimiters, Decimal Separators, and Date Swaps in Excel',
        seoTitle: 'Fix EU vs UK CSV Delimiters & Decimals | TabKlar',
        metaDescription:
          'Prevent Excel from turning 1.250 or 04/05/2026 into calendar dates or 1,000x errors when merging German, Swiss, UK and US CSV exports locally.',
        keywords: [
          'fix CSV comma vs semicolon Excel',
          'European decimal separator Excel CSV',
          '01/02/2026 UK vs US date swap',
          'Swiss apostrophe number format CSV',
        ],
        excerpt:
          'Cross-border European businesses regularly merge US comma CSVs with German semicolon exports. Learn how locale-aware parsing prevents silent 1,000x errors.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Opening US dot-decimal CSV files in a German Excel locale often silently turns numbers into calendar dates or shifts decimals by 1,000x. A locale-aware browser parser scores consistent delimiters (; , Tab |), converts verified dates to ISO YYYY-MM-DD and amounts to integer cents, and isolates ambiguous inputs (1.250 or 01/02/2026) for one-click batch resolution.',
        sections: [
          {
            heading: 'Why Cross-Border European Teams Hit Silent Spreadsheet Corruption',
            paragraphs: [
              'Even within Europe, spreadsheet formats diverge sharply: Germany and Austria default to semicolons and comma decimals (1.250,50 €), the UK uses comma thousands and DD/MM/YYYY dates, Switzerland often uses apostrophe thousands (1\'250.50), and US APIs output MM/DD/YYYY.',
              'Inputs such as 1.250 or 04/05/2026 are syntactically valid under multiple regional conventions, creating subtle 1,000x calculation shifts or swapped months if guessed silently.',
            ],
            bullets: [
              'Delimiter consistency scoring: Inspects the first 25 non-empty lines ignoring quoted text to pick ;, ,, Tab or | cleanly.',
              'Multi-dialect money support: Parses DE (1.250,50 €), UK/US (£1,250.50), Swiss apostrophe (CHF 1\'250.50), space thousands (1 250,50) and 1–8 decimal unit/FX rates rounded cleanly to integer cents.',
              'Date & serial support: Normalises DD.MM.YYYY, ISO YYYY-MM-DD, German/English month names and 1900-epoch Excel serial day numbers (e.g. 46352).',
              'Batch column dialect buttons: Resolve an entire column of slash dates or ambiguous decimals in one click inside Exceptions.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'European & US regional CSV dialect matrix',
          headers: ['Locale / Source', 'Number Format', 'Date Format', 'Default Delimiter'],
          rows: [
            ['Germany / Austria', '1.250,50 €', 'DD.MM.YYYY', 'Semicolon (;)'],
            ['Switzerland', "CHF 1'250.50 / 1.250,50", 'DD.MM.YYYY', 'Semicolon (;)'],
            ['United Kingdom', '£1,250.50 / €1,250.50', 'DD/MM/YYYY', 'Comma (,)'],
            ['US / Global APIs', '$1,250.50', 'MM/DD/YYYY or ISO', 'Comma (,) / Tab'],
          ],
        },
        howToTitle: 'Standardise Mixed Locale CSVs in 4 Steps',
        howToSteps: [
          {
            name: 'Select your mixed CSV or XLSX file locally',
            text: 'TabKlar auto-detects the delimiter, encoding and header row inside browser memory.',
          },
          {
            name: 'Check automatically normalised rows',
            text: 'Unambiguous dates convert to ISO YYYY-MM-DD and amounts convert cleanly to integer cents.',
          },
          {
            name: 'Apply batch column dialect on any flagged rows',
            text: 'Confirm DD/MM vs MM/DD or DE vs EN decimals across all open rows in one click.',
          },
          {
            name: 'Export clean ISO Excel workbook',
            text: 'Download strictly typed numeric and ISO date columns that open cleanly across German, Swiss, UK and US Excel setups.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Why does TabKlar flag 1.250 as ambiguous?',
            a: 'Without surrounding decimal context, 1.250 means 1,250 in German notation or 1.25 in UK/US notation. Flagging prevents silent 1,000x miscalculations.',
          },
          {
            q: 'Are Swiss apostrophe thousands supported?',
            a: 'Yes. Values such as CHF 1\'250.50 and typographic apostrophes parse cleanly without manual pre-editing.',
          },
          {
            q: 'What happens to multi-decimal FX or unit rates like 7.453044?',
            a: 'Numbers with 1 to 8 decimal places parse cleanly rather than triggering false 3-digit thousand-separator errors and round half-up cleanly to integer cents.',
          },
        ],
      },
    },
  },
  {
    id: 'gdpr-local-vs-ai-cloud',
    category: 'privacy',
    slugs: {
      'de-DE': 'dsgvo-ki-upload-risiken-finanzdaten-lokal-verarbeiten',
      'en-GB': 'gdpr-local-browser-processing-vs-ai-cloud-tools',
    },
    publishedIso: '2026-11-24',
    updatedIso: '2026-11-30',
    readingMinutes: 6,
    targetWorkspaceTab: 'cleanup',
    emitHowToSchema: false,
    relatedIds: ['datev-csv-excel-cleanup', 'pdf-table-excel-gdpr'],
    locales: {
      'de-DE': {
        title: 'Warum Finanz- und Rechnungsdaten nicht in KI-Cloud-Tools gehören (DSGVO & Browser-Verarbeitung)',
        seoTitle: 'DSGVO Datenaufbereitung ohne Cloud-Upload | TabKlar',
        metaDescription:
          'Cloud-KI-Chatbots vs. lokale Browser-Engines im DSGVO-Vergleich: Warum Finanzdaten auf Ihrem Gerät bleiben sollten und feste Rechenregeln nötig sind.',
        keywords: [
          'DSGVO Finanzdaten lokal verarbeiten',
          'Privacy by Design Art 25 Excel',
          'Deterministische Datenbereinigung statt KI',
          'CSV PDF ohne Server-Upload',
        ],
        excerpt:
          'Dürfen Roh-CSVs mit Kundennamen oder PDF-Rechnungen unbedacht in Cloud-KI-Chatbots geladen werden? Technischer und organisatorischer Vergleich für Unternehmen.',
        directAnswerHeading: 'Kurzantwort für Geschäftsführung & Datenschutz',
        directAnswer:
          'Das Hochladen echter Kunden-, Personal- oder Rechnungsdaten in externe Cloud-KI-Dienste löst nach DSGVO Prüfpflichten zu Rechtsgrundlage, Auftragsverarbeitung (Art. 28 DSGVO) und eventuellem Drittlandtransfer aus — und birgt zusätzlich das Risiko probabilistischer Rechenfehler. Läuft die Aufbereitung über deterministische Regeln im lokalen Browser, bleiben die Dateien vollständig auf Ihrem Endgerät.',
        sections: [
          {
            heading: 'Zwei Risiken bei Cloud-KI-Tools im Controlling',
            paragraphs: [
              'Im Arbeitsalltag werden monatliche Verkaufs-CSVs, Gehaltslisten oder PDF-Rechnungen häufig schnell in Chatbots hochgeladen, um Spalten zu bereinigen oder Tabellen zusammenzuführen. Dabei verlassen Klarnamen, E-Mail-Adressen, IBANs und Einkaufskonditionen das Unternehmensnetzwerk in Richtung externer Server.',
              'Mindestens genauso kritisch für Buchhaltung und Controlling: Große Sprachmodelle erzeugen Ausgaben wahrscheinlichkeitsbasiert. Bei langen Tabellen mit tausenden Zeilen kommt es leicht zu unbemerkten Auslassungen, stillen Rundungen oder geratenen Datumsformaten ohne rechnerische Gegenprobe.',
            ],
            bullets: [
              'Datenschutz durch Technikgestaltung (Privacy by Design, Art. 25 DSGVO): Dateieingaben werden in Browser-Web-Workern verarbeitet und gar nicht erst an TabKlar-Server gesendet.',
              'Kein KI-Training auf Geschäftsdaten: Weder Umsatzzahlen noch Kundenlisten landen in externen KI-Prompts oder Logs.',
              '100 % Reproduzierbarkeit: Identische Eingabedateien ergeben unter festen Regeln stets exakt dasselbe Ergebnis.',
              'Transparente Kontrollsumme: Jede Ausgabedatei belegt über Quellsumme vs. Ausgabesumme, dass kein einzelner Cent verloren ging.',
            ],
          },
          {
            heading: 'Transparente Architektur & ehrliche Netzwerk-Hinweise',
            paragraphs: [
              'Alle Parser, Bereinigungsregeln, die Vektor- und Stream-PDF-Extraktion, die Arquero-Berichtskonsolidierung sowie der Excel-Export (.xlsx) arbeiten ohne Server-API direkt im Arbeitsspeicher Ihres Browsers. Lediglich beim erstmaligen Aktivieren der optionalen Scan-Texterkennung (OCR) lädt der Browser das Open-Source-Sprachpaket (deu/eng) von Tesseract in den lokalen Cache — die gescannte PDF-Datei selbst verlässt den Rechner nicht.',
              'Ebenso wichtig zur Einordnung: Ein technisches Browser-Werkzeug ersetzt keine steuerliche, rechtliche oder buchhalterische Beratung, erleichtert Unternehmen aber datensparsame Abläufe erheblich.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Architekturvergleich: Cloud-KI vs. gehostete Konverter vs. lokale Browser-Engine',
          headers: ['Kriterium', 'Cloud-KI-Chatbot', 'Cloud-Konverter', 'TabKlar (Lokal im Browser)'],
          rows: [
            ['Verbleib der Dateien', 'Upload auf Server des KI-Anbieters', 'Upload auf App-Backend', 'Kein Datei-Upload; bleibt lokal auf dem Gerät'],
            ['Rechenlogik', 'Probabilistisch (Rundungs-/Auslassungsrisiko)', 'Heuristisch, serverseitig', 'Deterministisch in Integer-Cent (0 Cent Abweichung)'],
            ['Mehrdeutige Werte (1.250)', 'Oft unbemerkt geraten', 'Oft still konvertiert', 'Explizite Prüfliste (Exceptions) mit Bestätigung'],
            ['Rechenkosten & Preismodell', 'Server-/GPU-Rechenkosten pro Nutzer', 'Server-Kontingente pro Datei', '0 € Kostenlos · Pro 5 € / Monat · Team 29 € / Monat'],
          ],
        },
        howToTitle: 'Empfohlene Routine für datensparsame Tabellenprozesse',
        howToSteps: [
          {
            name: 'Verarbeitung konsequent lokal im Browser durchführen',
            text: 'Nutzen Sie für Kundenlisten, DATEV-Exporte und Kontoauszüge lokale Client-Werkzeuge ohne Server-Upload.',
          },
          {
            name: 'Kontrollsummen als Pflichtprüfung verankern',
            text: 'Prüfen Sie nach jedem Lauf im Blatt Control_Totals bzw. Summary die exakte Übereinstimmung von Quell- und Zielsumme.',
          },
          {
            name: 'Strukturregeln ohne personenbezogene Daten teilen',
            text: 'Speichern und teilen Sie innerhalb des Teams ausschließlich schlanke .json-Berichtsrezepte ohne reale Kundenzeilen.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Datenschutz & Architektur',
        faqs: [
          {
            q: 'Verbindet sich das Datenwerkzeug während der Dateiverarbeitung mit einem KI- oder Cloud-Server?',
            a: 'Für CSV-/XLSX-Bereinigung, digitale PDF-Tabellen und Monatsberichte finden nach dem Laden der Anwendung keinerlei Datei-Uploads oder Server-Rechenaufrufe statt. Nur bei aktivierter Scan-OCR-Option wird einmalig das lokale Tesseract-Sprachmodell geladen.',
          },
          {
            q: 'Warum liegt der Pro-Pass bei nur 5 € / Monat?',
            a: 'Da Ihr eigener Browser die komplette Rechenarbeit (Parsing, Deduplizierung, OCR, Excel-Generierung) lokal ausführt, fallen für TabKlar keine teuren GPU- oder Dateiserver-Kosten pro Export an.',
          },
          {
            q: 'Welche Bezahl- und Rechnungsoptionen gibt es für Unternehmen in Deutschland und der EU?',
            a: 'Einzelnutzer wählen flexibel den Pro-Pass (5 € / Monat, jährlich 4 € / Monat), Teams bis 5 Arbeitsplätze nutzen Team & Vorlage (29 € / Monat) inkl. Rechnung mit ausgewiesener USt. und SEPA.',
          },
        ],
      },
      'en-GB': {
        title: "Why Financial Spreadsheets Don't Belong in Cloud AI Tools: Deterministic Local Processing Explained",
        seoTitle: 'GDPR Local Processing vs Cloud AI Tools | TabKlar',
        metaDescription:
          'Compare cloud AI chatbots vs browser-local deterministic cleanup engines for GDPR Privacy by Design (Art. 25), zero uploads and cent-accurate accounting math.',
        keywords: [
          'GDPR financial spreadsheets local processing',
          'Privacy by Design Art 25 Excel',
          'deterministic spreadsheet cleanup no AI',
          'client-side PDF Excel converter',
        ],
        excerpt:
          'Pasting customer ledgers or supplier invoices into cloud AI chats creates GDPR transfer risk and silent arithmetic drift. Compare deterministic browser processing side by side.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Uploading real customer ledgers, IBANs or invoices into external cloud AI tools triggers GDPR transfer obligations, Art. 28 DPA scrutiny and probabilistic rounding errors. Executing deterministic validation rules inside your local browser keeps raw files on your device while mathematically reconciling every cent.',
        sections: [
          {
            heading: 'Privacy & Accuracy Trade-Offs Every Finance Team Should Know',
            paragraphs: [
              'General-purpose LLM chats are built for drafting and summarising text, not auditing 10,000-row accounting ledgers. Pasting raw sales exports or supplier invoices into external chats exposes customer emails, addresses and negotiated supplier pricing to third-party infrastructure.',
              'Equally critical for finance teams: language models predict tokens probabilistically and can drop middle rows, round fractions silently or reinterpret ambiguous slash dates with no reconciliation audit trail.',
            ],
            bullets: [
              'Privacy by Design (GDPR Art. 25): Spreadsheets and PDFs execute inside client-side Web Workers with zero file uploads to TabKlar servers.',
              'Zero AI training exposure: Company figures are never transmitted as prompts to external language models.',
              '100% deterministic repeatability: Identical inputs produce byte-identical totals under fixed validation rules.',
              'Explicit cent reconciliation: Every workbook pairs Clean_Data and Exceptions against Control_Totals.',
            ],
          },
          {
            heading: 'Architecture Transparency & Optional OCR Behaviour',
            paragraphs: [
              'CSV/XLSX cleanup, digital vector/stream PDF extraction, Arquero monthly rollups and Excel workbook export run purely inside local browser memory after the web app loads. Only if you tick optional OCR on scanned image PDFs does your browser fetch open-source deu/eng Tesseract training data into local cache—your scanned document itself never leaves the device.',
              'As a general compliance reminder, browser-based data tooling reduces upload risk dramatically, though it does not replace formal tax, accounting or legal counsel.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Cloud AI chatbots vs hosted converters vs 100% local browser execution',
          headers: ['Criterion', 'Cloud AI Chatbots', 'Hosted Cloud Converters', 'TabKlar (Local Browser)'],
          rows: [
            ['File Transfer', 'Uploaded to AI provider servers', 'Uploaded to SaaS backend', 'Zero file upload — stays on your device'],
            ['Numeric Logic', 'Probabilistic; row drops or rounding possible', 'Server-side heuristic', 'Deterministic integer cents (0 cent variance)'],
            ['Ambiguous Inputs (1.250)', 'Often guessed silently', 'Often coerced silently', 'Isolated in Exception_List for confirmation'],
            ['Compute Economics', 'Server GPU inference fees per seat', 'Hosted server compute per file', '€0 Free · €5/mo Pro Pass · €29/mo Team'],
          ],
        },
        howToTitle: 'Recommended Routine for Zero-Upload Spreadsheet Workflows',
        howToSteps: [
          {
            name: 'Keep raw ledgers inside the browser tab',
            text: 'Run Excel/CSV cleanup, PDF extraction and multi-file consolidation locally with zero server file uploads.',
          },
          {
            name: 'Verify Control_Totals before sign-off',
            text: 'Check that Source Total matches Output Total + Held Exceptions down to 0.00 variance.',
          },
          {
            name: 'Share data-free JSON recipes across your team',
            text: 'Exchange lightweight structure recipes containing zero personal customer rows.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does TabKlar call any external API or AI service when processing my spreadsheets?',
            a: 'No. CSV/XLSX cleanup, digital PDF extraction and monthly reports require zero API calls during processing. Only optional scanned-page OCR downloads open-source Tesseract deu/eng language data into browser cache on first run.',
          },
          {
            q: 'Why does Pro Pass cost only €5/month?',
            a: 'Because parsing, validation, OCR and .xlsx creation run locally on your own hardware, TabKlar incurs zero per-file GPU or storage-server compute bills.',
          },
          {
            q: 'Are B2B VAT invoices and SEPA supported for European businesses?',
            a: 'Yes. Team & Custom (€29/month) supports company invoicing with VAT details, SEPA Direct Debit and monthly cancellation.',
          },
        ],
      },
    },
  },
  {
    id: 'csv-formula-injection-finance',
    category: 'privacy',
    slugs: {
      'de-DE': 'csv-injection-formel-schutz-buchhaltung',
      'en-GB': 'prevent-csv-formula-injection-finance-exports',
    },
    publishedIso: '2026-11-26',
    updatedIso: '2026-11-30',
    readingMinutes: 5,
    targetWorkspaceTab: 'cleanup',
    emitHowToSchema: true,
    howToDurationIso: 'PT2M',
    relatedIds: ['datev-csv-excel-cleanup', 'monthly-excel-reports-smes'],
    locales: {
      'de-DE': {
        title: 'CSV-Formel-Injection (=CMD, +SUMME) verhindern: Sicherheit beim Excel-Export in KMU',
        seoTitle: 'CSV-Formel-Injection beim Excel-Export verhindern | TabKlar',
        metaDescription:
          'Wie Zeichenfolgen wie =HYPERLINK oder =CMD in Bestell-CSVs gefährliche Formeln in Excel auslösen und wie typisierte .xlsx- & CSV-Exporte sicher bleiben.',
        keywords: [
          'CSV Formula Injection Schutz',
          'Excel Export Formel entschärfen',
          'Sichere CSV Buchhaltung',
          'Negative Beträge CSV Sicherheit',
        ],
        excerpt:
          'Geben Nutzer in Shop- oder Kontaktfeldern Text mit führendem =, +, - oder @ ein, kann Excel beim Öffnen der CSV ungewollt Formeln ausführen. So schützen sich KMU ohne Rechenfehler.',
        directAnswerHeading: 'Kurzantwort für IT & Buchhaltung',
        directAnswer:
          'Bei CSV-Formel-Injection (Formula Injection nach OWASP) gelangen Nutzereingaben mit führendem =, +, -, @, Tabulator oder Zeilenumbruch in Bestell- oder CRM-Exporte und werden von Excel beim Öffnen als Formel interpretiert. Ein typbewusster Export-Prozessor entschärft alle verdächtigen Textzellen mit einem vorangestellten Apostroph (\'), speichert echte negative Beträge in .xlsx-Dateien aber strikt als Zahl.',
        sections: [
          {
            heading: 'Warum pauschales Blockieren in der Buchhaltung scheitert',
            paragraphs: [
              'In nahezu jedem Onlineshop oder B2B-Bestellformular landen frei eingetippte Kunden-, Firmennamen oder Adresszusätze direkt in der CSV-Exportdatei für die Buchhaltung. Öffnet ein Mitarbeiter diese Datei im Desktop-Excel, startet jede Zelle mit führendem =, +, - oder @ eine Formelauswertung.',
              'Viele einfache Filter setzen blind vor jedes führende Minuszeichen ein Hochkomma. In Finanzexporten zerstört das jedoch jede negative Gutschrift (-149,50 €), da Excel den Betrag anschließend als Text statt als Zahl behandelt und SUMME-Formeln falsch rechnen.',
            ],
            bullets: [
              'Sechs geprüfte Präfixe (OWASP): Textzellen, die mit =, +, -, @, Tab (\\t) oder Wagenrücklauf (\\r) beginnen, erhalten beim Export automatisch ein schützendes Apostroph (\').',
              'Strikte Spalten-Typisierung in .xlsx: Betragsspalten schreiben ausschließlich echte numerische Zellen ({ type: Number }) mit Währungsformat — niemals ungeprüften Rohtext.',
              'UTF-8-BOM für Desktop-Excel: Sichere CSV-Exporte werden mit UTF-8 BOM (\\uFEFF) und Semikolon-Trenner geschrieben, damit Umlaute und Anführungszeichen sauber bleiben.',
            ],
          },
          {
            heading: 'CSV-Export vs. strukturierte .xlsx-Arbeitsmappe',
            paragraphs: [
              'Wo immer möglich, empfiehlt sich im Controlling die direkte Übergabe als echte .xlsx-Arbeitsmappe statt loser CSV-Textdateien. Während eine CSV keinerlei Metadaten zu Datentypen speichert, trennt .xlsx Text-Strings, Zahlen und ISO-Daten explizit auf Zellebene.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Wie Text-Payloads und legitime negative Beträge sauber getrennt werden',
          headers: ['Zellinhalt & Spaltentyp', 'Ungeschützte Roh-CSV', 'TabKlar Bereinigung & Export'],
          rows: [
            ['Textfeld: =CMD|\'/C calc\'!A0', 'Wird von Excel als Formel interpretiert', 'Entschärft als \'=CMD... in CSV & String-Zelle in .xlsx'],
            ['Textfeld: +SUMME(A1:A5) oder @info', 'Führt Formel aus / erzeugt #NAME?', 'Entschärft durch führendes Apostroph (\')'],
            ['Betragsspalte: -120,50 € (Gutschrift)', 'Mit naivem Text-Escaping nicht mehr summierbar', 'Als echter negativer Zahlenwert (-120.50) gespeichert'],
          ],
        },
        howToTitle: 'Formelsicheren CSV- & XLSX-Export in drei Schritten erzeugen',
        howToSteps: [
          {
            name: 'Roh-Export lokal in Tab 1 öffnen',
            text: 'Laden Sie Ihre Webshop- oder CRM-CSV direkt in TabKlar (1. Excel & CSV bereinigen) — ohne Cloud-Upload.',
          },
          {
            name: 'Spaltentypen & Prüfliste kontrollieren',
            text: 'Betrags-, Datums- und Textspalten werden getrennt geprüft; unklare Beträge erscheinen in Exceptions.',
          },
          {
            name: 'Formelsichere .xlsx- oder CSV-Datei speichern',
            text: 'Verdächtige Formelpräfixe in Textfeldern sind mit \' entschärft, während negative Rechnungs- und Gutschriftssummen exakt summierbar bleiben.',
          },
        ],
        faqHeading: 'Häufige Fragen zur Export-Sicherheit',
        faqs: [
          {
            q: 'Verfälscht der Formula-Injection-Schutz negative Gutschriften wie -45,00 €?',
            a: 'Nein. In Betragsspalten werden negative Beträge als echte vorzeichenbehaftete Zahlen geparst und im .xlsx-Export als numerischer Zelltyp geschrieben, sodass SUMME-Formeln exakt rechnen.',
          },
          {
            q: 'Welche Präfixe werden beim CSV- und Text-Export entschärft?',
            a: 'Alle nicht-numerischen Textzellen, die mit =, +, -, @, Tabulator (\\t) oder Wagenrücklauf (\\r) beginnen, erhalten automatisch ein vorangestelltes Apostroph (\').',
          },
          {
            q: 'Warum sollte die Buchhaltung .xlsx gegenüber reinen CSV-Dateien bevorzugen?',
            a: 'Weil .xlsx explizite Datentypen pro Zelle (Zahl, Text, Datum) erzwingt, feste Spaltenformate mitbringt und die Ergebnisse direkt mit Control_Totals abgleicht.',
          },
        ],
      },
      'en-GB': {
        title: 'Preventing CSV Formula Injection in E-Commerce & Finance Exports',
        seoTitle: 'Prevent CSV Formula Injection in Excel | TabKlar',
        metaDescription:
          'Stop =CMD, +SUM or @HYPERLINK payloads typed into customer checkout fields from executing inside Excel while keeping genuine negative refunds numeric.',
        keywords: [
          'CSV formula injection prevention',
          'safe CSV export accounting',
          'neutralise =CMD spreadsheet cells',
          'preserve negative refunds xlsx',
        ],
        excerpt:
          'When webshop checkout forms contain =HYPERLINK or =CMD payloads, opening the raw CSV in Excel can execute unintended formulas. Learn how column-aware escaping solves this cleanly.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'CSV Formula Injection (OWASP CWE-1236) occurs when untrusted user inputs starting with =, +, -, @, Tab or CR are exported into spreadsheets and evaluated by Excel. A column-aware processor escapes dangerous prefixes inside text columns with a leading apostrophe (\') while writing verified negative accounting refunds strictly as typed numeric cells.',
        sections: [
          {
            heading: 'Why Finance Teams Cannot Afford Naive Minus-Sign Stripping',
            paragraphs: [
              'In nearly every e-commerce storefront or CRM form, customer names, order notes and street lines flow directly into finance CSV exports. Opening raw files in desktop Excel causes cells starting with =, +, - or @ to be treated as active formulas.',
              'Naive security sanitizers blindly prepend an apostrophe before every cell starting with a minus sign—breaking real negative credit notes (-149.50) so Excel stops including them in SUM totals.',
            ],
            bullets: [
              'Six OWASP trigger prefixes covered: Text cells starting with =, +, -, @, Tab (\\t) or Carriage Return (\\r) are automatically escaped with a leading apostrophe (\').',
              'Typed .xlsx cells: Verified Amount columns write strict numeric cells ({ type: Number }) with currency formatting—never raw unparsed text.',
              'UTF-8 BOM CSV option: Safe CSV downloads include UTF-8 BOM (\\uFEFF) and clean quote escaping so European umlauts open reliably in desktop Excel.',
            ],
          },
          {
            heading: 'Why Strictly Typed .xlsx Workbooks Beat Raw CSV Handovers',
            paragraphs: [
              'Whenever accounting teams can consume .xlsx instead of raw text CSVs, strict per-cell typing enforces a clear boundary between narrative strings and signed monetary values—paired with an automated Control_Totals reconciliation check.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Separating malicious formula payloads from genuine accounting refunds',
          headers: ['Cell Value & Column Role', 'Unprotected Raw CSV', 'TabKlar Safe Export'],
          rows: [
            ['Order Note: =CMD|\'/C calc\'!A0', 'Evaluated as active formula in Excel', 'Neutralised as \'=CMD... in CSV & strict String cell in .xlsx'],
            ['Customer field: +SUM(A1:A5) or @info', 'Triggers formula evaluation / #NAME?', 'Escaped cleanly with leading apostrophe (\')'],
            ['Amount column: -120.50 (Credit Note)', 'Broken into text if minus is naively escaped', 'Stored as true signed numeric (-120.50) for SUM()'],
          ],
        },
        howToTitle: 'Generate Formula-Safe Spreadsheets in Seconds',
        howToSteps: [
          {
            name: 'Open raw webshop or CRM export locally',
            text: 'Run your export through Tab 1 (Excel & CSV Cleanup) inside browser memory.',
          },
          {
            name: 'Verify separated text vs numeric columns',
            text: 'Confirm mapped Amount vs narrative columns and review any flagged rows in Exceptions.',
          },
          {
            name: 'Download formula-safe .xlsx or UTF-8 BOM CSV',
            text: 'Payloads such as =CMD() are safely escaped as \'=CMD() while signed negative refunds remain numeric.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does escaping affect genuine negative invoices or credit notes?',
            a: 'No. Typed amount columns store credit notes as true signed numbers so Excel SUM formulas and control totals calculate accurately.',
          },
          {
            q: 'Which leading characters are neutralised in text cells?',
            a: 'TabKlar escapes any text cell beginning with =, +, -, @, Tab (\\t) or Carriage Return (\\r) using a leading apostrophe (\').',
          },
          {
            q: 'Is UTF-8 BOM included when downloading cleaned CSV files?',
            a: 'Yes. Cleaned CSV exports prepend a UTF-8 BOM (\\uFEFF) so German umlauts and European symbols display cleanly in desktop Microsoft Excel.',
          },
        ],
      },
    },
  },
];

export function getGuideById(id: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((a) => a.id === id);
}

export function getGuideBySlug(slug: string, locale?: SupportedLocale): GuideArticle | undefined {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '');
  if (!clean) return undefined;
  if (locale) {
    return GUIDE_ARTICLES.find((a) => a.slugs[locale] === clean);
  }
  return GUIDE_ARTICLES.find((a) => a.slugs['de-DE'] === clean || a.slugs['en-GB'] === clean);
}

export function getGuidePath(article: GuideArticle, locale: SupportedLocale): string {
  const base = locale === 'de-DE' ? '/de/ratgeber' : '/en/guides';
  return `${base}/${article.slugs[locale]}`;
}

export function getAllGuideRoutePairs(): Array<{
  id: string;
  'de-DE': string;
  'en-GB': string;
  updatedIso: string;
}> {
  return GUIDE_ARTICLES.map((a) => ({
    id: a.id,
    'de-DE': getGuidePath(a, 'de-DE'),
    'en-GB': getGuidePath(a, 'en-GB'),
    updatedIso: a.updatedIso,
  }));
}
