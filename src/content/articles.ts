import type { SupportedLocale } from '../config/business';
import { EINVOICE_GUIDE_ARTICLES } from './einvoiceArticles';
import { EINVOICE_ERROR_ARTICLES_A } from './einvoiceErrorArticlesA';
import { EINVOICE_ERROR_ARTICLES_B } from './einvoiceErrorArticlesB';
import { EINVOICE_ERROR_ARTICLES_C } from './einvoiceErrorArticlesC';
import { KEYWORD_GUIDE_PFLICHT_ARTICLES } from './keywordGuidePflicht';
import { KEYWORD_GUIDE_VIEWER_ARTICLES } from './keywordGuideViewer';
import { KEYWORD_GUIDE_ZUGFERD_ARTICLES } from './keywordGuideZugferd';
import { WEEKLY_ARTICLE_20261218 } from './weeklyArticle20261218';
import { WEEKLY_ARTICLE_20261225 } from './weeklyArticle20261225';
import { DAILY_ARTICLE_20261231 } from './dailyArticle20261231';
import { WEEKLY_ARTICLE_20270101 } from './weeklyArticle20270101';

export type GuideCategory = 'excel' | 'pdf' | 'reports' | 'einvoice' | 'privacy';

export interface GuideFaqItem {
  q: string;
  a: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  codeExample?: {
    label: string;
    code: string;
  };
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

export interface GuideReference {
  title: string;
  source: string;
  year?: string;
  url: string;
  note: string;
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
  referencesHeading?: string;
  references?: GuideReference[];
}

export interface GuideArticle {
  id: string;
  category: GuideCategory;
  slugs: Record<SupportedLocale, string>;
  publishedIso: string;
  updatedIso: string;
  readingMinutes: number;
  targetWorkspaceTab: 'cleanup' | 'pdf' | 'report' | 'einvoice';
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
        title: 'DATEV-, Lexware- & Shop-CSV-Dateien DSGVO-freundlich in Excel bereinigen (ohne Cloud-Upload)',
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
            text: 'Wählen Sie Ihre .csv-, .tsv-, .txt- oder .xlsx-Datei direkt im TabKlar Werkzeuge (1. Excel & CSV bereinigen). Die Datei wird ausschließlich im lokalen Arbeitsspeicher gelesen.',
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
            q: 'Wie viele Zeilen lassen sich kostenlos und im Pro-Tarif verarbeiten?',
            a: 'Während der aktuellen Startphase (kostenlos) sind bis zu 100.000 Zeilen pro Datei komplett kostenlos und ohne Anmeldung freigeschaltet. Regulär umfasst der Free-Tarif 1.000 Zeilen kostenlos und der monatlich kündbare Pro-Pass (5 € / Monat) hebt die Grenze auf 100.000 Zeilen im Browser an.',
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
            a: 'During our €0 during launch phase, up to 100,000 rows per file are unlocked free for everyone with no sign-up required. Regularly, Free includes up to 1,000 rows and Pro Pass (€5/month) expands runs up to 100,000 rows locally.',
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
        title: 'PDF-Tabellen und Kontoauszüge DSGVO-freundlich in Excel umwandeln – Digital & Lokal-OCR',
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
            a: 'Während der aktuellen In der Startphase kostenlos sind bis zu 250 PDF-Seiten pro Dokument direkt im Browser freigeschaltet. Regulär umfasst der kostenlose Tarif bis zu 5 Seiten und der Pro-Pass (5 € / Monat) schaltet mehrseitige PDFs bis zum Schutzlimit von 250 Seiten frei.',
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
            a: 'During our €0 during launch phase, up to 250 pages per PDF document are unlocked free inside your browser. Regularly, Free covers up to 5 pages and Pro Pass (€5/month) unlocks multi-page extraction up to a 250-page memory safeguard.',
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
            a: 'Während der aktuellen In der Startphase kostenlos lassen sich beliebig viele Quelldateien bis 100.000 Zeilen pro Datei kostenlos lokal kombinieren. Regulär gilt im Free-Tarif ein Limit von 5 Quelldateien bzw. 1.000 Zeilen; der Pro-Pass (5 € / Monat) schaltet unbegrenzte Dateien frei.',
          },
          {
            q: 'Was passiert, wenn mehrere Dateien unterschiedliche Währungen enthalten?',
            a: 'Erkennt TabKlar mehr als eine Währung (z. B. EUR und CHF), erzeugt KPI_Summary automatisch eine separate Währungs-Untertabelle mit Brutto-, Retouren- und Netto-Summen je Währung.',
          },
          {
            q: 'Kann mein Team ein individuelles Setup oder Power-Query-Vorlagen erhalten?',
            a: 'Ja. Im Rahmen der In der Startphase kostenlos (regulär Team & Vorlage für 29 € / Monat) können Sie direkt eine unverbindliche Anfrage für individuelle Berichtsrezepte und Power-Query-Vorlagen an gratis.webseite26@gmail.com senden.',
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
            a: 'During our €0 during launch phase, unlimited source files up to 100,000 rows per file are unlocked free for everyone. Regularly, Free allows up to 5 files / 1,000 rows and Pro Pass (€5/month) unlocks unlimited files.',
          },
          {
            q: 'What if multiple files contain mixed currencies such as EUR, CHF and GBP?',
            a: 'When TabKlar detects more than one currency across your inputs, KPI_Summary automatically appends a per-currency breakdown of Gross Revenue, Refunds, Net Revenue and order count.',
          },
          {
            q: 'Can your team configure bespoke recipes or Power Query templates for us?',
            a: 'Yes. Under the €0 launch phase (regular Team & Custom €29/month), submit your workflow request directly to gratis.webseite26@gmail.com for bespoke recipes and Power Query templates.',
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
            ['Rechenkosten & Preismodell', 'Server-/GPU-Rechenkosten pro Nutzer', 'Server-Kontingente pro Datei', 'Aktuell In der Startphase kostenlos (alle Pro-Limits) · Regulär Pro 5 € / Team 29 €'],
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
            q: 'Verbindet sich das Werkzeuge während der Dateiverarbeitung mit einem KI- oder Cloud-Server?',
            a: 'Für CSV-/XLSX-Bereinigung, digitale PDF-Tabellen und Monatsberichte finden nach dem Laden der Anwendung keinerlei Datei-Uploads oder Server-Rechenaufrufe statt. Nur bei aktivierter Scan-OCR-Option wird einmalig das lokale Tesseract-Sprachmodell geladen.',
          },
          {
            q: 'Warum ist TabKlar so günstig bzw. aktuell für 0 € nutzbar?',
            a: 'Da Ihr eigener Browser die komplette Rechenarbeit (Parsing, Deduplizierung, OCR, Excel-Generierung) lokal ausführt, fallen keine teuren GPU- oder Dateiserver-Kosten pro Export an. Zum Start sind daher alle Funktionen bis 100k Zeilen und 250 PDF-Seiten vorübergehend für 0 € freigeschaltet (regulär 5 € bzw. 29 € / Monat).',
          },
          {
            q: 'Wie erreiche ich euch bei Fragen oder für eine Team-Anfrage?',
            a: 'Nutzen Sie direkt das Anfrageformular für individuelle Workflows oder schreiben Sie bei Rückfragen an gratis.webseite26@gmail.com (aktuell In der Startphase kostenlos statt regulär 29 € / Monat für Team & Vorlage).',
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
            ['Compute Economics', 'Server GPU inference fees per seat', 'Hosted server compute per file', 'Currently €0 launch phase (all Pro limits) · Reg. €5/mo Pro · €29/mo Team'],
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
            q: 'Why can TabKlar offer €0 launch access and low €5/month regular pricing?',
            a: 'Because parsing, validation, OCR and .xlsx creation run locally on your own hardware, TabKlar incurs zero per-file GPU or storage-server compute bills—allowing a €0 during launch phase unlocking 100k rows & 250 PDF pages free (reg. €5/mo Pro, €29/mo Team).',
          },
          {
            q: 'How can our team submit a custom workflow or recipe request?',
            a: 'Submit the online request form directly to gratis.webseite26@gmail.com to request bespoke JSON recipes or Power Query setups (currently €0 launch phase vs regular €29/month Team & Custom).',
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
  {
    id: 'shopify-monthly-report-excel',
    category: 'reports',
    slugs: {
      'de-DE': 'shopify-monatsreport-excel-automatisieren',
      'en-GB': 'automate-shopify-monthly-report-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 6,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['shopify-orders-returns-analysis', 'ecommerce-monthly-report'],
    locales: {
      'de-DE': {
        title: 'Shopify Monatsreport in Excel automatisieren – ohne Copy & Paste',
        seoTitle: 'Shopify Monatsreport Excel automatisieren | TabKlar',
        metaDescription:
          'Shopify CSV-Exporte monatlich mit 1 Klick in Excel auswerten: doppelte Zeilen abfangen, Retouren trennen und SUMME-Formeln lokal im Browser erzeugen.',
        keywords: [
          'Shopify Monatsreport Excel automatisieren',
          'Shopify CSV Export Excel auswerten',
          'Shopify Bestellungen Excel Monatsabschluss',
          'Shopify Retouren Umsatz Excel',
        ],
        excerpt:
          'Shopify schreibt jeden Artikel einer Bestellung in eine eigene Zeile. So erstellen Sie jeden Monat eine fehlerfreie Excel-Auswertung.',
        directAnswerHeading: 'Kurzantwort für Shop-Teams',
        directAnswer:
          'Laden Sie Ihre Shopify-CSVs direkt in TabKlar Tab 3. Das Werkzeug korrigiert englische Punkt-Zahlen, fängt doppelte Bestellsummen ab und trennt Retouren sauber vom Umsatz. Sie speichern Ihr Setup einmal als .json-Datei und erstellen jeden Monat eine geprüfte Excel-Mappe.',
        sections: [
          {
            heading: 'Warum rohe Shopify-CSVs in Excel falsche Umsätze zeigen',
            paragraphs: [
              'Kaufen Kunden zwei Artikel in einer Bestellung, legt Shopify zwei Zeilen an. Gesamtsummen wie „Total“ wiederholen sich laut Shopify-Hilfe oft in weiteren Spalten.',
              'Addieren Sie die Spalte einfach mit SUMME, zählen Sie manche Bestellungen doppelt. Zudem nutzt Shopify englische Punkt-Beträge (129.90). Deutsches Excel liest diese Zahlen oft falsch.',
            ],
            bullets: [
              'Klare Zahlen: Macht aus Punkt-Beträgen echte Euro-Zahlen und saubere Daten.',
              'Schutz vor Doppelzählung: Prüft Bestellnummern (#1042), Datum und Betrag auf den Cent genau.',
              'Brutto, Retouren und Netto: Trennt Gutschriften und Erstattungen automatisch vom Umsatz.',
              'Vorlage für jeden Monat: Speichern Sie Ihre Spalten-Regeln als kleine .json-Datei.',
            ],
          },
          {
            heading: 'Was Studien über Fehler in Excel-Berichten zeigen',
            paragraphs: [
              'Studien von Prof. Raymond Panko (EuSpRIG) belegen ein hohes Risiko. Im Schnitt enthalten rund 94 % aller geprüften Firmen-Tabellen ernste Fehler.',
              'Beim manuellen Prüfen finden Menschen oft nur 50 % bis 80 % dieser Fehler. TabKlar rechnet jeden Betrag in ganzen Cent (nach David Goldberg). Das Blatt Control_Totals zeigt am Ende exakt 0,00 € Abweichung.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Manueller Shopify-Export vs. automatischer Bericht im Browser',
          headers: ['Aufgabe im Monat', 'Manuell in Excel', 'Mit TabKlar im Browser'],
          rows: [
            ['Punkt-Zahlen (129.90)', 'Oft als Datum falsch gelesen', 'Sicher als echte Zahl gespeichert'],
            ['Doppelte Bestellzeilen', 'Umsatz wird doppelt gezählt', 'Sofort erkannt und getrennt markiert'],
            ['Nächster Monat', 'Spalten neu sortieren', '1 Klick über Ihr .json-Rezept'],
            ['Datenschutz (DSGVO)', 'Upload in fremde Cloud-Tools', 'Bleibt zu 100 % auf Ihrem PC'],
          ],
        },
        howToTitle: 'Shopify Monatsreport in 4 Schritten erstellen',
        howToSteps: [
          {
            name: 'Bestellungen in Shopify exportieren',
            text: 'Wählen Sie im Shopify-Admin Ihren Monat aus und laden Sie die CSV-Datei.',
          },
          {
            name: 'Datei lokal in Tab 3 öffnen',
            text: 'Ziehen Sie die Shopify-CSV sowie PayPal- oder Stripe-CSVs in das Browser-Werkzeug.',
          },
          {
            name: 'Gruppierung wählen und Rezept sichern',
            text: 'Wählen Sie Artikel (SKU) oder Monat und speichern Sie Ihr Setup als .json-Datei.',
          },
          {
            name: 'Fertige Excel-Mappe laden',
            text: 'Laden Sie KPI_Summary, Consolidated_Data und Exception_List mit echten SUMME-Formeln.',
          },
        ],
        faqHeading: 'Häufige Fragen zum Shopify Monatsreport',
        faqs: [
          {
            q: 'Klappt das mit deutschen und englischen Shopify-Exports?',
            a: 'Ja. TabKlar erkennt englische Spalten wie Name oder Total sowie deutsche Spaltennamen.',
          },
          {
            q: 'Kann ich Shopify mit PayPal- oder Stripe-Dateien bündeln?',
            a: 'Ja. In Tab 3 laden Sie alle Monatsdateien zusammen in einen Bericht.',
          },
          {
            q: 'Was kostet der Monatsreport bei TabKlar?',
            a: 'In der In der Startphase kostenlos verarbeiten Sie bis zu 100.000 Zeilen je Datei kostenlos.',
          },
        ],
        referencesHeading: 'Quellen, Studien & Dokumentation',
        references: [
          {
            title: 'Exporting orders to a CSV file (Shopify Help Center)',
            source: 'Shopify Inc.',
            url: 'https://help.shopify.com/en/manual/orders/export-orders',
            note: 'Zeigt den genauen Aufbau von Bestellzeilen und Summenspalten in Shopify-CSVs.',
          },
          {
            title: "What We Don't Know About Spreadsheet Errors Today (arXiv:1602.02601)",
            source: 'Raymond R. Panko / EuSpRIG',
            year: '2016',
            url: 'https://arxiv.org/abs/1602.02601',
            note: 'Studie zu Fehlerquoten (~94 % fehlerhafte Tabellen) und Grenzen beim Prüfen.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Erklärt Rundungsfehler bei Gleitkommazahlen und warum Finanz-Apps in Cent rechnen.',
          },
          {
            title: 'Art. 25 DSGVO – Datenschutz durch Technikgestaltung',
            source: 'DSGVO (EU 2016/679)',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Regelt datensparsame, lokale Verarbeitung von Kundendaten ohne Cloud-Upload.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Automate Your Shopify Monthly Excel Report Without Copy-and-Paste',
        seoTitle: 'Automate Shopify Monthly Excel Report | TabKlar',
        metaDescription:
          'Turn monthly Shopify CSV exports into clean Excel workbooks locally: catch duplicate rows, split refunds and save reusable JSON recipes.',
        keywords: [
          'automate Shopify monthly Excel report',
          'Shopify CSV export Excel report',
          'Shopify monthly sales summary Excel',
          'GDPR Shopify Excel reporting',
        ],
        excerpt:
          'Shopify repeats order totals across product rows and uses US decimals. Build an accurate monthly Excel close locally in four clicks.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Drop your monthly Shopify CSV files into TabKlar Tab 3. The browser tool fixes dates and decimal points, catches duplicate order rows and splits refunds from sales. Save your rules once in a .json file so next month runs in one click with zero uploads.',
        sections: [
          {
            heading: 'Why Raw Shopify CSVs Break Simple Excel Sums',
            paragraphs: [
              'Shopify Help docs note that multi-item orders span several rows. Order totals like Total and Subtotal repeat across lines.',
              'A plain Excel SUM counts those repeated totals twice. Opening dot-decimal Shopify CSVs in European Excel also breaks numbers and dates.',
            ],
            bullets: [
              'Clean numbers: Turns US dot decimals and timestamps into true typed Excel values.',
              'No double-counting: Flags duplicate Order IDs (#1042) to the exact cent.',
              'Gross, Refunds & Net: Splits credit notes and refunds cleanly from gross sales.',
              'Reusable monthly recipe: Save your column setup once as a small .json file.',
            ],
          },
          {
            heading: 'What Research Says About Manual Excel Reports',
            paragraphs: [
              'Audits by Prof. Raymond Panko and EuSpRIG show ~94% of business spreadsheets contain errors. Manual checks catch only 50% to 80% of mistakes.',
              'Following David Goldberg’s math proof on binary rounding drift, TabKlar counts every amount in whole cents. Your Control_Totals sheet proves exact 0.00 variance.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Manual Shopify work vs automated local reporting',
          headers: ['Monthly Task', 'Manual Excel Copy-Paste', 'TabKlar in Browser'],
          rows: [
            ['Multi-item order lines', 'Easy to sum order totals twice', 'Duplicate checks + Exception_List'],
            ['Mixed EU / US decimals', 'Numbers turn into dates or shift', 'Typed numeric Excel cells to the cent'],
            ['Next month close', 'Rebuild PivotTables again', 'One-click reload via .json recipe'],
            ['Customer privacy (GDPR)', 'Emails uploaded to cloud tools', 'Zero uploads — stays on your PC'],
          ],
        },
        howToTitle: 'Automate Your Shopify Monthly Report in 4 Steps',
        howToSteps: [
          {
            name: 'Export monthly orders from Shopify',
            text: 'Open Orders in Shopify Admin, pick your month and export the CSV file.',
          },
          {
            name: 'Drop the CSV into Tab 3',
            text: 'Add your Shopify CSV alongside any PayPal or Stripe files inside your browser.',
          },
          {
            name: 'Pick SKU or Month grouping',
            text: 'Check your KPI totals and save your rules as a small .json file.',
          },
          {
            name: 'Download your 3-tab Excel file',
            text: 'Export KPI_Summary, Consolidated_Data and Exception_List with live =SUM() formulas.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does TabKlar handle mixed currencies like EUR and GBP?',
            a: 'Yes. KPI_Summary builds a separate Gross, Refund and Net table for each currency.',
          },
          {
            q: 'Are customer names or emails sent to a server?',
            a: 'No. Every step runs inside your browser with zero file uploads.',
          },
          {
            q: 'How many rows can I process right now?',
            a: 'During our Free during launch phase, up to 100,000 rows per file are unlocked free.',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: 'Exporting orders to a CSV file (Shopify Help Center)',
            source: 'Shopify Inc.',
            url: 'https://help.shopify.com/en/manual/orders/export-orders',
            note: 'Official guide explaining line-item CSV rows and repeated order-level columns.',
          },
          {
            title: "What We Don't Know About Spreadsheet Errors Today (arXiv:1602.02601)",
            source: 'Raymond R. Panko / EuSpRIG',
            year: '2016',
            url: 'https://arxiv.org/abs/1602.02601',
            note: 'Research review showing ~94% spreadsheet defect rates and manual checking limits.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Explains why binary floating-point rounds pennies and why whole cents stay exact.',
          },
          {
            title: 'GDPR Article 25 – Data Protection by Design and by Default',
            source: 'European Union GDPR',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Privacy rule supporting local browser handling of customer order files.',
          },
        ],
      },
    },
  },
  {
    id: 'shopify-orders-returns-analysis',
    category: 'reports',
    slugs: {
      'de-DE': 'shopify-bestellungen-und-retouren-auswerten',
      'en-GB': 'analyse-shopify-orders-and-refunds-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 6,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['shopify-monthly-report-excel', 'ecommerce-monthly-report'],
    locales: {
      'de-DE': {
        title: 'Shopify Bestellungen und Retouren sauber in Excel auswerten',
        seoTitle: 'Shopify Bestellungen & Retouren auswerten | TabKlar',
        metaDescription:
          'Brutto-Umsatz, Retouren und Nettoerlös pro Artikel (SKU) in Shopify richtig berechnen – ohne doppelte Bestellungen oder vergessene Gutschriften.',
        keywords: [
          'Shopify Bestellungen und Retouren auswerten',
          'Shopify Retourenquote Excel berechnen',
          'Shopify Gutschrift Storno Excel',
          'Nettoumsatz Shopify CSV berechnen',
        ],
        excerpt:
          'In Deutschland kommt fast jedes vierte Paket zurück. Trennen Sie Retouren in Shopify sauber vom Umsatz, damit Ihre Margen stimmen.',
        directAnswerHeading: 'Kurzantwort für Shop-Teams',
        directAnswer:
          'Trennen Sie Brutto-Umsatz, Retouren und Netto je Artikel (SKU) oder Monat. TabKlar erkennt „Refund“, „Retoure“, „Storno“ und Minus-Beträge direkt in der Shopify-CSV. Doppelte Bestellzeilen landen sauber in einer Prüfliste und jede Summe stimmt auf den Cent genau.',
        sections: [
          {
            heading: 'Warum eine klare Retouren-Sicht den Gewinn schützt',
            paragraphs: [
              'Forscher der Universität Bamberg zeigen: Im deutschen Onlinehandel gehen rund 24 % aller Pakete zurück. Das sind über 550 Millionen Pakete im Jahr.',
              'Eine Studie des EHI Retail Institute zeigt starke Unterschiede nach Branche. Bei Mode melden 67,5 % der Händler über 20 % Retouren. Bei Elektronik bleiben 94,5 % unter 10 %. Ohne genaue Zahlen je Artikel bleiben teure Ladenhüter unentdeckt.',
            ],
            bullets: [
              'Retouren sofort abgezogen: Minus-Beträge, Refund, Retoure und Storno erkennt das Tool von selbst.',
              'Klare SKU-Tabelle: Sehen Sie Brutto, Erstattungen und Netto je Artikel auf einen Blick.',
              'Keine Doppelzählung: Mehrfache Bestellnummern wandern sauber in Exception_List.',
              'Echte Excel-Formeln: KPI_Summary rechnet mit live =SUMME()-Formeln.',
            ],
          },
          {
            heading: 'Typische Fallen in Shopify-Retouren',
            paragraphs: [
              'Teil-Erstattungen stehen in Shopify oft in „Refunded Amount“ oder als eigene Zahlungszeile. Eine Studie von Powell, Baker und Lawson (Tuck School / EuSpRIG) zeigt: Versteckte Formelfehler kosten Firmen schnell viel Geld.',
              'Deshalb erstellt TabKlar immer eine klare Gegenprobe. Quellsumme minus Ausnahmen ergibt exakt Ihre Ausgabesumme.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Diese Kennzahlen berechnet TabKlar aus Ihren Shopify-Daten',
          headers: ['Kennzahl', 'Was sie zeigt', 'Platz in Excel'],
          rows: [
            ['Bruttoumsatz', 'Alle positiven Bestellungen vor Retouren', 'KPI_Summary & je SKU'],
            ['Retouren & Gutschriften', 'Alle erkannten Erstattungen und Stornos', 'Getrennt ausgewiesen'],
            ['Nettoerlös', 'Bruttoumsatz minus Retouren', 'Live SUMME-Formel'],
            ['Prüffälle (Exceptions)', 'Doppelte IDs oder unklare Formate', 'Blatt Exception_List'],
          ],
        },
        howToTitle: 'Bestellungen und Retouren in 4 Schritten auswerten',
        howToSteps: [
          {
            name: 'Bestell-CSV aus Shopify laden',
            text: 'Laden Sie Ihren Monatszeitraum als CSV aus dem Shopify-Admin.',
          },
          {
            name: 'Datei in Tab 3 öffnen',
            text: 'Wählen Sie eine oder mehrere Dateien lokal im Browser aus.',
          },
          {
            name: 'Nach SKU gruppieren',
            text: 'Wählen Sie SKU, um sofort Retouren und Netto je Artikel zu sehen.',
          },
          {
            name: 'Excel-Mappe speichern',
            text: 'Laden Sie die 3-Blatt-Mappe und das .json-Rezept herunter.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Retouren',
        faqs: [
          {
            q: 'Wie erkennt TabKlar Retouren und Gutschriften?',
            a: 'Das Werkzeug erkennt Minus-Beträge, Refund-Spalten sowie Wörter wie Retoure, Refund oder Storno.',
          },
          {
            q: 'Kann ich nach Artikel-SKU und Monat auswerten?',
            a: 'Ja. Sie wechseln per Klick zwischen SKU, Kategorie, Datei und Monat.',
          },
          {
            q: 'Bleiben Kundendaten auf meinem Computer?',
            a: 'Ja. Alle Daten bleiben lokal in Ihrem Browser ohne Upload.',
          },
        ],
        referencesHeading: 'Quellen, Studien & Dokumentation',
        references: [
          {
            title: 'Europäischer Retourentacho im Onlinehandel',
            source: 'Universität Bamberg (Retourenmanagement)',
            url: 'https://retourenforschung.de',
            note: 'Aktuelle Zahlen zu Retourenquoten (~24 % der Pakete, >550 Mio. Pakete pro Jahr).',
          },
          {
            title: 'Versand-, Verpackungs- und Retourenmanagement im E-Commerce',
            source: 'EHI Retail Institute',
            url: 'https://www.ehi.org',
            note: 'Zeigt Retouren nach Branche: Mode 67,5 % über 20 % vs. Elektronik 94,5 % bis 10 %.',
          },
          {
            title: 'Exporting orders & transaction histories (CSV)',
            source: 'Shopify Help Center',
            url: 'https://help.shopify.com/en/manual/orders/export-orders',
            note: 'Erklärt Bestell- und Erstattungs-Spalten im offiziellen Shopify CSV-Export.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Zeigt die Folgen von Fehlern in ungesicherten Firmen-Tabellen.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Analyse Shopify Orders and Refunds in Excel Without Double-Counting',
        seoTitle: 'Shopify Orders & Refunds Excel Analysis | TabKlar',
        metaDescription:
          'Split Shopify gross sales, refunds and net revenue by SKU locally: stop double-counting order lines and prove exact cent totals.',
        keywords: [
          'analyse Shopify orders and refunds Excel',
          'Shopify refund report Excel',
          'Shopify net sales by SKU spreadsheet',
          'stop double counting Shopify CSV',
        ],
        excerpt:
          'Parcel return rates average ~24% in major European markets. Split orders from refunds by SKU without double-counting multi-item rows.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Split gross orders, refunds and net sales at the SKU or month level. TabKlar reads Refund columns, minus signs and Credit Note tags inside your Shopify CSV. Duplicate order rows move into Exception_List and totals reconcile to the exact cent.',
        sections: [
          {
            heading: 'Why Splitting Refunds by SKU Protects Margins',
            paragraphs: [
              'Research from the University of Bamberg shows ~24% of German e-commerce parcels come back—over 550 million returns per year.',
              'An EHI Retail Institute study also shows huge gaps by product type. About 67.5% of fashion shops see >20% returns, while 94.5% of electronics stores stay under 10%. Without SKU-level numbers, high-return items silently eat your profit.',
            ],
            bullets: [
              'Auto refund detection: Reads Refund Amount columns, negative numbers and Credit Note tags.',
              'Clear SKU rollup: View Gross Sales, Refunds and Net Revenue per SKU side by side.',
              'Duplicate guard: Overlapping dates or extra lines move into Exception_List.',
              'Exact cent math: Whole-cent sums stop 1-cent rounding leaks across big sheets.',
            ],
          },
          {
            heading: 'Closing the Spreadsheet Error Gap',
            paragraphs: [
              'A study by Powell, Baker and Lawson (Tuck School / EuSpRIG) found major errors hidden inside live company spreadsheets.',
              'Instead of trusting silent formulas, TabKlar exports Exception_List and Control_Totals so you verify 100% of rows in seconds.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Order & refund metrics included in your Excel export',
          headers: ['Metric', 'How It Works', 'Sheet Location'],
          rows: [
            ['Gross Revenue', 'Verified positive orders before refunds', 'KPI_Summary & per SKU'],
            ['Refunds & Credit Notes', 'Parsed refund fields and negative lines', 'Shown separately per currency'],
            ['Net Revenue', 'Gross Revenue minus verified Refunds', 'Live Excel =SUM() formula'],
            ['Exception Rows', 'Duplicate IDs or unclear decimals', 'Kept safe on Exception_List'],
          ],
        },
        howToTitle: 'Analyse Orders & Refunds in 4 Steps',
        howToSteps: [
          {
            name: 'Export Shopify Orders CSV',
            text: 'Download your monthly Orders CSV from Shopify Admin.',
          },
          {
            name: 'Open the CSV in Tab 3',
            text: 'Load one or more Shopify files directly in browser memory.',
          },
          {
            name: 'Group by Product SKU',
            text: 'Pick SKU grouping to see gross vs net sales and refunds per item.',
          },
          {
            name: 'Download your Excel workbook',
            text: 'Export KPI_Summary, Consolidated_Data and Exception_List locally.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'How are partial refunds handled?',
            a: 'TabKlar reads Refund Amount columns and negative lines and totals them separately from Gross Sales.',
          },
          {
            q: 'Can I switch between SKU and monthly grouping?',
            a: 'Yes. Switch between SKU, Category, File and Month before downloading.',
          },
          {
            q: 'Does my store customer list leave my computer?',
            a: 'Never. Everything runs locally inside your browser.',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: 'European Returns Monitor (Europäischer Retourentacho)',
            source: 'University of Bamberg · Returns Research Group',
            url: 'https://retourenforschung.de',
            note: 'Shows ~24% B2C parcel return rate and >550M annual returns in Germany.',
          },
          {
            title: 'Shipping, Packaging & Returns Management in E-Commerce',
            source: 'EHI Retail Institute',
            url: 'https://www.ehi.org',
            note: 'Benchmarks showing >20% returns at 67.5% of fashion shops vs <=10% at 94.5% of electronics shops.',
          },
          {
            title: 'Exporting orders to a CSV file',
            source: 'Shopify Help Center',
            url: 'https://help.shopify.com/en/manual/orders/export-orders',
            note: 'Official Shopify layout for order line items, repeated totals and transaction CSVs.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Study quantifying real business risks from hidden spreadsheet mistakes.',
          },
        ],
      },
    },
  },
  {
    id: 'amazon-seller-export-merge',
    category: 'reports',
    slugs: {
      'de-DE': 'amazon-seller-export-zusammenfuehren',
      'en-GB': 'merge-amazon-seller-exports-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 6,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['ecommerce-monthly-report', 'merge-monthly-csv-files'],
    locales: {
      'de-DE': {
        title: 'Amazon Seller Exporte für Europa sauber in Excel zusammenführen',
        seoTitle: 'Amazon Seller Export in Excel zusammenführen | TabKlar',
        metaDescription:
          'Amazon DE, UK & EU Berichte (.csv, .tsv, .txt) mit verschiedenen Währungen und Zahlenformaten lokal im Browser zu einer Excel-Mappe verbinden.',
        keywords: [
          'Amazon Seller Export zusammenführen',
          'Amazon Transaktionsbericht Excel CSV',
          'Amazon FBA Bericht DE UK Währungen',
          'Seller Central CSV zusammenführen',
        ],
        excerpt:
          'Amazon DE, UK und FR nutzen gemischte Trennzeichen, Währungen und Datumsformate. Führen Sie alle Berichte sicher im Browser zusammen.',
        directAnswerHeading: 'Kurzantwort für Amazon-Händler',
        directAnswer:
          'Laden Sie Ihre Amazon-Dateien (CSV, TSV oder TXT) zusammen in TabKlar Tab 3. Das Werkzeug erkennt Tabulator, Semikolon und Komma von selbst und überspringt Vorspann-Zeilen. Es rechnet DE- und UK-Zahlen in Cent um und baut getrennte Tabellen für EUR, GBP und USD.',
        sections: [
          {
            heading: 'Warum Amazon-Berichte in Excel oft Chaos erzeugen',
            paragraphs: [
              'Im Seller Central unterscheiden sich Berichte stark je Land und Typ. Zeitraum-Berichte haben oft Hinweistexte vor der ersten Spaltenzeile. Viele FBA-Berichte sind Tab-getrennte .txt- oder .tsv-Dateien.',
              'Mischen Sie Umsätze in EUR (Deutschland), GBP (Großbritannien) und USD, rechnet Excel schnell falsch. Oft gehen Komma und Punkt durcheinander oder Währungen werden blind addiert.',
            ],
            bullets: [
              'Alle Trennzeichen erkannt: Verarbeitet Komma, Semikolon, Tabulator und Pipe sicher.',
              'Kopfzeilen finden: Überspringt Info-Zeilen am Anfang und startet am echten Tabellenkopf.',
              'Währungen sauber getrennt: Zeigt eigene Blöcke für EUR, GBP, CHF und USD in KPI_Summary.',
              'Keine doppelten Bestellungen: Prüft Order ID, Datum, SKU und Betrag über alle Dateien.',
            ],
          },
          {
            heading: 'Klare Hinweise zu den Grenzen bei Amazon',
            paragraphs: [
              'TabKlar arbeitet rein lokal mit Ihren Export-Dateien. Sie geben keine Amazon-API-Schlüssel weiter und es gibt keinen Live-Abruf.',
              'Hat eine Datei mehrere Geldspalten nebeneinander (wie Product Sales und Fees), summiert TabKlar Ihre Hauptspalte (z. B. Total). Alle anderen Spalten bleiben ab Spalte M komplett erhalten.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Wie TabKlar verschiedene Amazon-Berichte sicher verarbeitet',
          headers: ['Amazon-Bericht', 'Typisches Problem', 'Lösung im Browser'],
          rows: [
            ['Zeitraum-Bericht (DE / FR)', 'Vorspann + deutsches Komma', 'Kopfzeile gefunden + DE-Zahlen erkannt'],
            ['Amazon UK (.co.uk)', 'Punkt-Zahlen + GBP-Währung', 'Eigener GBP-Block in KPI_Summary'],
            ['FBA Bericht (.txt / .tsv)', 'Spalten verrutschen in Excel', 'Sicheres Tab-Parsing + .xlsx-Export'],
            ['Doppelte Zeiträume', 'Gleiche Order ID in zwei Dateien', 'Sofort in Exception_List getrennt'],
          ],
        },
        howToTitle: 'Amazon-Exporte in 4 Schritten zusammenführen',
        howToSteps: [
          {
            name: 'Berichte im Seller Central laden',
            text: 'Speichern Sie Ihre CSV-, TSV- oder TXT-Berichte je Land auf Ihrem PC.',
          },
          {
            name: 'Alle Dateien in Tab 3 ablegen',
            text: 'Wählen Sie alle Monatsdateien zusammen im Browser aus.',
          },
          {
            name: 'Ausnahmen mit 1 Klick klären',
            text: 'Wählen Sie bei gemischten DE/UK-Spalten das passende Datums- oder Zahlenformat.',
          },
          {
            name: 'Fertige Excel-Mappe laden',
            text: 'Exportieren Sie KPI_Summary (mit Währungen), Consolidated_Data und Exception_List.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Amazon-Exporten',
        faqs: [
          {
            q: 'Liest TabKlar auch Tab-getrennte .txt- und .tsv-Dateien?',
            a: 'Ja. Der Parser erkennt Komma, Semikolon, Tabulator und Pipe automatisch.',
          },
          {
            q: 'Werden EUR und GBP einfach zusammengezählt?',
            a: 'Nein. Bei Mischwährungen baut KPI_Summary eigene Untertabellen je Währung.',
          },
          {
            q: 'Muss ich mein Amazon-Konto per API verbinden?',
            a: 'Nein. Sie laden nur Ihre lokalen Dateien in den Browser – ohne Passwort oder API-Key.',
          },
        ],
        referencesHeading: 'Quellen, Standards & Studien',
        references: [
          {
            title: 'Amazon Selling Partner Docs – Reports & Financial Feeds',
            source: 'Amazon Seller Central Docs',
            url: 'https://developer-docs.amazon.com/sp-api/',
            note: 'Erklärt Berichtsformate, Transaktionstypen und Abrechnungen bei Amazon.',
          },
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'Technischer Standard für Trennzeichen und Textfelder in CSV-Dateien.',
          },
          {
            title: 'Spreadsheet Errors: What We Know. What We Think We Can Do (arXiv:0802.3457)',
            source: 'Raymond R. Panko',
            year: '2008',
            url: 'https://arxiv.org/abs/0802.3457',
            note: 'Zeigt hohe Fehlerquoten beim manuellen Zusammenführen großer Tabellen.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Belegt, warum exakte Währungs-Summen mit ganzen Cent arbeiten müssen.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Merge Amazon Seller Central Exports Across EU & UK Stores in Excel',
        seoTitle: 'Merge Amazon Seller Exports in Excel | TabKlar',
        metaDescription:
          'Merge Amazon DE, UK & EU CSV, TSV and TXT reports locally without broken decimals or mixed EUR/GBP totals. Clean Excel output in seconds.',
        keywords: [
          'merge Amazon Seller exports Excel',
          'Amazon Date Range transaction CSV Excel',
          'combine Amazon DE UK reports Excel',
          'multi-currency Amazon reconciliation',
        ],
        excerpt:
          'Amazon.de, .co.uk and .fr export CSV and tab-delimited TXT files with mixed decimals and currencies. Merge them cleanly inside your browser.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Drop all Amazon Seller Central CSV, TSV or TXT files into TabKlar Tab 3 together. The tool detects delimiters (comma, semicolon or Tab) and skips intro banner rows. It converts EU and UK decimals into whole cents and creates clean EUR, GBP and USD tables.',
        sections: [
          {
            heading: 'Why European Amazon Files Break in Desktop Excel',
            paragraphs: [
              'Amazon Seller Central outputs Date Range CSVs with intro notes above the header row. Fulfilment reports often arrive as tab-delimited .txt or .tsv files.',
              'Mixing UK GBP rows with German EUR exports by hand quickly swaps decimal dots and commas. Even worse, plain sums mix different currencies into one wrong total.',
            ],
            bullets: [
              'Auto delimiter checks: Reads comma, semicolon, Tab and pipe formats cleanly.',
              'Skips intro rows: Checks up to 20 banner lines to find the real header row.',
              'Currency sub-tables: Splits EUR, GBP, CHF and USD cleanly inside KPI_Summary.',
              'Cross-file duplicate checks: Stops overlapping export ranges from double-counting.',
            ],
          },
          {
            heading: 'Clear Scope Notes for Amazon Sellers',
            paragraphs: [
              'TabKlar runs 100% locally on your downloaded files. You share no Seller Central API keys and no background sync runs.',
              'If a CSV holds several money columns side by side (like Product Sales and Fees), TabKlar sums your main Total column and keeps every other column intact from column M.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'How TabKlar handles regional Amazon exports',
          headers: ['Amazon Export Type', 'Common Excel Issue', 'TabKlar Browser Behaviour'],
          rows: [
            ['Date Range CSV (DE / FR)', 'Intro lines + comma decimals', 'Skips banners + parses EU numbers'],
            ['Amazon UK (.co.uk) CSV', 'Dot decimals + GBP currency', 'Separate GBP block in KPI_Summary'],
            ['FBA Reports (.txt / .tsv)', 'Broken columns on double-click', 'Clean Tab parsing + typed .xlsx output'],
            ['Overlapping date ranges', 'Same Order ID in two files', 'Flagged cleanly in Exception_List'],
          ],
        },
        howToTitle: 'Merge Multi-Country Amazon Files in 4 Steps',
        howToSteps: [
          {
            name: 'Download your Seller Central reports',
            text: 'Save your Date Range or Order CSV/TSV/TXT exports locally per store.',
          },
          {
            name: 'Drop all files into Tab 3',
            text: 'Select all monthly exports together with zero cloud upload.',
          },
          {
            name: 'Resolve any flagged dialects',
            text: 'Use one-click dialect buttons if EU and UK formats mix.',
          },
          {
            name: 'Download your reconciled workbook',
            text: 'Export KPI_Summary, Consolidated_Data and Exception_List with live =SUM() formulas.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does TabKlar read tab-delimited Amazon .txt and .tsv files?',
            a: 'Yes. It checks comma, semicolon, Tab and pipe delimiters across every file.',
          },
          {
            q: 'Will EUR and GBP ever be added into one blind sum?',
            a: 'No. Mixed currencies automatically show separate breakdown tables in KPI_Summary.',
          },
          {
            q: 'Do I have to connect my Amazon account via API?',
            a: 'No. Just drop your exported files locally in the browser.',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: 'Amazon Selling Partner Docs – Reports & Financial Feeds',
            source: 'Amazon Seller Central Docs',
            url: 'https://developer-docs.amazon.com/sp-api/',
            note: 'Official reference on Amazon transaction, settlement and order export formats.',
          },
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'Core CSV specification for quoted cells, delimiters and header rows.',
          },
          {
            title: 'Spreadsheet Errors: What We Know. What We Think We Can Do (arXiv:0802.3457)',
            source: 'Raymond R. Panko',
            year: '2008',
            url: 'https://arxiv.org/abs/0802.3457',
            note: 'Study highlighting high defect rates in manual spreadsheet merges.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Shows why exact accounting rollups rely on integer-cent math.',
          },
        ],
      },
    },
  },
  {
    id: 'ebay-sales-report-excel',
    category: 'excel',
    slugs: {
      'de-DE': 'ebay-verkaufsbericht-excel-auswerten',
      'en-GB': 'analyse-ebay-sales-report-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 5,
    targetWorkspaceTab: 'cleanup',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['datev-csv-excel-cleanup', 'ecommerce-monthly-report'],
    locales: {
      'de-DE': {
        title: 'eBay Verkaufsbericht im Verkäufer-Cockpit Pro sauber in Excel auswerten',
        seoTitle: 'eBay Verkaufsbericht in Excel auswerten | TabKlar',
        metaDescription:
          'eBay Bestell- und Zahlungsberichte ohne kaputte Umlaute, gekürzte Postleitzahlen oder Formel-Risiken sauber in Excel öffnen – lokal im Browser.',
        keywords: [
          'eBay Verkaufsbericht Excel auswerten',
          'eBay Verkäufer Cockpit Pro CSV Excel',
          'eBay Transaktionsbericht bereinigen',
          'eBay Bestellbericht Postleitzahl Null',
        ],
        excerpt:
          'Excel schneidet beim Öffnen von eBay-CSVs oft Nullen bei Postleitzahlen ab und zerstört Umlaute. So bereiten Sie den Bericht sauber auf.',
        directAnswerHeading: 'Kurzantwort für eBay-Händler',
        directAnswer:
          'Laden Sie Ihren eBay-Bestellbericht oder Zahlungs-Bericht direkt in TabKlar Tab 1. Das Werkzeug rettet deutsche Umlaute, schützt führende Nullen bei Bestellnummern und Postleitzahlen und entschärft riskante Formel-Zeichen (OWASP CWE-1236). Am Ende laden Sie eine fertig geprüfte Excel-Datei herunter.',
        sections: [
          {
            heading: 'Drei typische Excel-Fehler bei eBay-CSVs',
            paragraphs: [
              'Im eBay Verkäufer-Cockpit Pro gibt es zwei wichtige CSVs: den Bestellbericht für den Versand und den Zahlungs-Bericht für Buchhaltung und Umsätze.',
              'Öffnet Excel diese UTF-8-Dateien per Doppelklick, fehlt oft die BOM-Markierung. Aus „München“ wird „MÃ¼nchen“, lange Nummern werden zu „2,54E+11“ und Postleitzahlen wie 01067 verlieren die führende Null.',
            ],
            bullets: [
              'Klare Umlaute: Erkennt UTF-8 und Windows-1252 und exportiert mit UTF-8 BOM.',
              'Sichere Nummern: Bestell- und Artikelnummern bleiben als exakter Text erhalten.',
              'Schutz vor Formeln: Käufernotizen mit =, +, - oder @ werden nach OWASP-Regel entschärft.',
              'Exakte Summen: Negative Erstattungen bleiben echte Zahlen und stimmen auf den Cent.',
            ],
          },
          {
            heading: 'Wichtig für die Buchhaltung: Bestellbericht vs. Zahlungs-Bericht',
            paragraphs: [
              'Der normale eBay-Bestellbericht enthält Artikel, Versandkosten und Adressen, aber keine eBay-Gebühren. Für vollständige Finanzzahlen laden Sie im Verkäufer-Cockpit Pro zusätzlich den Bericht unter Zahlungen > Berichte.',
              'Beide Dateien lassen sich in Tab 1 einzeln bereinigen oder in Tab 3 mit Shopify und Amazon bündeln.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'eBay-CSV per Doppelklick vs. Bereinigung mit TabKlar',
          headers: ['Feld im Bericht', 'Doppelklick in Excel', 'Mit TabKlar'],
          rows: [
            ['Umlaute (Name / Stadt)', 'Oft kaputt (MÃ¼nchen)', 'Sauber dekodiert + UTF-8 BOM'],
            ['Bestell- & Artikelnummer', 'Wird zu 2,54E+11 gekürzt', 'Exakt als Text im .xlsx erhalten'],
            ['Notizen mit = oder +', 'Können Formeln starten', 'Nach OWASP CWE-1236 entschärft'],
            ['Umsatz & Rückerstattung', 'Textzellen stören SUMME', 'Echte Zahlen + 0,00 € Gegenprobe'],
          ],
        },
        howToTitle: 'eBay-Bericht in 4 Schritten sicher aufbereiten',
        howToSteps: [
          {
            name: 'CSV im Verkäufer-Cockpit Pro laden',
            text: 'Laden Sie Ihren Bestell- oder Zahlungs-Bericht lokal herunter.',
          },
          {
            name: 'Datei in TabKlar (Tab 1) öffnen',
            text: 'Ziehen Sie die CSV-Datei in Tab 1 – ohne Cloud-Upload.',
          },
          {
            name: 'Spalten und Prüfliste prüfen',
            text: 'Prüfen Sie Datum, Bestellnummer und Betrag; Zusatzspalten bleiben ab Spalte M.',
          },
          {
            name: 'Saubere Excel-Datei laden',
            text: 'Speichern Sie Clean_Data, Exceptions und Control_Totals als .xlsx-Datei.',
          },
        ],
        faqHeading: 'Häufige Fragen zu eBay-Berichten',
        faqs: [
          {
            q: 'Bleiben Zusatzspalten wie Versandkosten und Artikelnummer erhalten?',
            a: 'Ja. Alle weiteren Spalten übernimmt TabKlar komplett ab Spalte M.',
          },
          {
            q: 'Schützt TabKlar vor gefährlichen Formeln in Käufernotizen?',
            a: 'Ja. Textzellen mit =, +, -, @ oder Tab am Anfang erhalten ein Schutz-Apostroph.',
          },
          {
            q: 'Kann ich eBay mit Shopify und Amazon gemeinsam auswerten?',
            a: 'Ja. Nutzen Sie dafür einfach Tab 3 (Monatsbericht automatisieren).',
          },
        ],
        referencesHeading: 'Quellen, Standards & Dokumentation',
        references: [
          {
            title: 'eBay Verkäufer-Cockpit Pro – Bestell- und Zahlungsberichte',
            source: 'eBay Deutschland',
            url: 'https://www.ebay.de/sh/ovw',
            note: 'Unterscheidet Bestell-Exporte für Versand und Zahlungsberichte für Buchhaltung.',
          },
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'CSV-Standard und Erklärung, warum Excel ohne BOM oft falsche Zeichen zeigt.',
          },
          {
            title: 'CSV Injection (OWASP CWE-1236 Prevention)',
            source: 'OWASP Foundation',
            url: 'https://owasp.org/www-community/attacks/CSV_Injection',
            note: 'Sicherheitsregel zum Schutz vor schädlichen Formel-Präfixen in Bestelldaten.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Zeigt typische Fehlerfolgen bei ungeprüften Tabellenimporten.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Clean and Analyse eBay Seller Hub Sales Reports in Excel',
        seoTitle: 'Analyse eBay Sales Reports in Excel | TabKlar',
        metaDescription:
          'Clean eBay Seller Hub Orders and Payment CSVs locally without garbled characters, lost leading zeros or formula risks. Ready for Excel.',
        keywords: [
          'analyse eBay sales report Excel',
          'eBay Seller Hub CSV Excel',
          'fix eBay CSV encoding leading zeros',
          'eBay transaction report Excel cleanup',
        ],
        excerpt:
          'Opening eBay CSVs directly in Excel often strips leading zeros from postcodes and breaks German umlauts or IDs. Clean them safely in seconds.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Drop your eBay Seller Hub Orders or Payment CSV into TabKlar Tab 1. The browser tool decodes UTF-8 and Windows-1252 text cleanly, keeps order IDs intact and blocks risky formula prefixes (OWASP CWE-1236). Export a verified .xlsx file ready for your bookkeeper.',
        sections: [
          {
            heading: 'Three Excel Issues When Opening eBay CSVs',
            paragraphs: [
              'eBay Seller Hub offers two main CSV exports: the Orders Report (shipping and item lines) and the Payment Transaction Report (sales, refunds and payouts).',
              'Opening raw UTF-8 files via Excel double-click often omits the Byte Order Mark (BOM). City names like München turn into MÃ¼nchen, long item IDs shrink to 2.54E+11 and leading zeros vanish from postcodes.',
            ],
            bullets: [
              'Clean UTF-8 BOM text: European names and umlauts display properly in desktop Excel.',
              'Intact IDs: Keeps eBay Order Numbers and Item IDs as exact strings.',
              'OWASP CWE-1236 safety: Escapes risky =, +, - or @ prefixes in buyer notes.',
              'Exact totals: Keeps refunds numeric and proves 0.00 variance in Control_Totals.',
            ],
          },
          {
            heading: 'Orders Report vs Payment Report',
            paragraphs: [
              'Remember that eBay’s Orders Report covers shipping and buyer prices without final value fees. For full accounting figures, download the Payment Report under Seller Hub > Payments > Reports.',
              'You can clean either CSV in Tab 1 or merge them with Shopify and Amazon in Tab 3.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Raw Excel double-click vs TabKlar cleanup for eBay CSVs',
          headers: ['eBay CSV Column', 'Raw Excel Double-Click', 'After TabKlar Cleanup'],
          rows: [
            ['Buyer names & cities', 'Broken text (MÃ¼nchen)', 'Decoded cleanly + UTF-8 BOM'],
            ['Order & Item IDs', 'Shrunk to 2.54E+11', 'Saved cleanly as exact text'],
            ['Notes starting with =', 'Can trigger Excel formulas', 'Escaped safely per OWASP CWE-1236'],
            ['Sales & Refunds', 'Text cells break SUM()', 'Typed numbers + Control_Totals proof'],
          ],
        },
        howToTitle: 'Clean eBay Sales Reports in 4 Steps',
        howToSteps: [
          {
            name: 'Download your eBay CSV report',
            text: 'Save the Orders or Payments CSV locally from eBay Seller Hub.',
          },
          {
            name: 'Drop the file into TabKlar Tab 1',
            text: 'Open Excel & CSV Cleanup in your browser with zero file upload.',
          },
          {
            name: 'Check mapped fields & extra columns',
            text: 'Verify Date, Order ID, SKU and Amount; extra fields stay intact from column M.',
          },
          {
            name: 'Download your clean .xlsx workbook',
            text: 'Export Clean_Data, Exceptions and Control_Totals or a UTF-8 BOM CSV.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Are extra eBay columns like shipping cost preserved?',
            a: 'Yes. Unmapped columns from your CSV stay intact from column M onwards.',
          },
          {
            q: 'How do you handle formula injection in buyer notes?',
            a: 'Text starting with =, +, -, @ or Tab gets a leading apostrophe, while negative refunds stay numbers.',
          },
          {
            q: 'Can I merge eBay with Shopify and Amazon files?',
            a: 'Yes. Drop all monthly files together in Tab 3 (Monthly Report Automation).',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: 'eBay Seller Hub – Orders & Payments Reports Overview',
            source: 'eBay Inc.',
            url: 'https://www.ebay.de/sh/ovw',
            note: 'Platform guide comparing Orders shipping CSVs with Payments transaction CSVs.',
          },
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'CSV standard explaining delimiter rules and Excel character encoding.',
          },
          {
            title: 'CSV Injection (OWASP CWE-1236 Mitigation)',
            source: 'OWASP Foundation',
            url: 'https://owasp.org/www-community/attacks/CSV_Injection',
            note: 'Security guide to stop untrusted checkout strings running formulas in Excel.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Study highlighting risks in unverified spreadsheet imports.',
          },
        ],
      },
    },
  },
  {
    id: 'ecommerce-monthly-report',
    category: 'reports',
    slugs: {
      'de-DE': 'monatsreport-fuer-onlinehandel',
      'en-GB': 'monthly-ecommerce-reporting-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 6,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['shopify-monthly-report-excel', 'amazon-seller-export-merge'],
    locales: {
      'de-DE': {
        title: 'Monatsreport für den Onlinehandel: Shopify, Amazon & eBay sauber bündeln',
        seoTitle: 'Monatsreport für Onlinehandel in Excel | TabKlar',
        metaDescription:
          'Shop- und Marktplatz-Exporte (Shopify, Amazon, eBay, PayPal) jeden Monat lokal im Browser bündeln – mit SUMME-Formeln und .json-Rezept.',
        keywords: [
          'Monatsreport für Onlinehandel',
          'Ecommerce Monatsabschluss Excel',
          'Multichannel Umsatz Retouren Bericht',
          'Shopify Amazon eBay Excel zusammenführen',
        ],
        excerpt:
          'Onlinehändler verlieren am Monatsende oft Stunden mit Datei-Chaos. So bündeln Sie Shopify, Amazon und eBay in unter fünf Minuten.',
        directAnswerHeading: 'Kurzantwort für Onlinehändler',
        directAnswer:
          'Laden Sie Ihre Monats-CSVs aus Shopify, Amazon, eBay und PayPal gemeinsam in TabKlar Tab 3. Das Werkzeug prüft alle Spalten, fängt doppelte Bestellungen ab und rechnet Brutto, Retouren und Netto auf den Cent genau. Sie erhalten eine fertige 3-Blatt-Excel-Mappe ohne Cloud-Upload.',
        sections: [
          {
            heading: 'Warum Berichte über mehrere Kanäle oft Fehler haben',
            paragraphs: [
              'Am Monatsende treffen sehr verschiedene Dateien zusammen. Shopify nutzt Punkt-Zahlen, Amazon sendet Tab-Dateien in mehreren Währungen und eBay liefert deutsche CSVs.',
              'Laut Prof. Raymond Panko enthalten rund 94 % aller manuell gepflegten Tabellen Fehler. Zudem zeigt die Uni Bamberg rund 24 % Retouren im deutschen Onlinehandel. Wer Daten per Hand kopiert, verliert schnell den Überblick.',
            ],
            bullets: [
              'Alle Kanäle zusammen: CSV-, TSV-, TXT- und XLSX-Dateien in einem Lauf einlesen.',
              'Cent-genau rechnen: Ganzzahl-Cent-Logik nach David Goldberg verhindert Rundungsfehler.',
              'Währungen getrennt: EUR, CHF, GBP und USD stehen in eigenen Summenblöcken.',
              'Rezept wieder nutzen: Einmal als .json speichern und jeden Monat per Klick laden.',
            ],
          },
          {
            heading: 'Datenschutz (DSGVO) und Nachweise (GoBD)',
            paragraphs: [
              'Bestell-CSVs enthalten Namen, Adressen und E-Mails Ihrer Kunden. In TabKlar bleiben alle Daten lokal auf Ihrem Rechner (Art. 25 DSGVO).',
              'Für saubere Unterlagen nach GoBD liefert Control_Totals zusammen mit Exception_List einen klaren Abgleich. Hinweis: Ein Tool ersetzt kein Archivsystem und keine Steuerberatung, spart Ihrem Steuerbüro aber viel Sucharbeit.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Alle Verkaufskanäle sauber in einem Monatsbericht',
          headers: ['Kanal', 'Typisches Problem', 'Ausgabe in TabKlar'],
          rows: [
            ['Shopify', 'Punkt-Zahlen + doppelte Zeilen', 'ISO-Datum + Netto je SKU'],
            ['Amazon Seller', 'Tab-Dateien + Mischwährungen', 'Eigene Währungs-Blöcke'],
            ['eBay Cockpit', 'Umlaute + gekürzte IDs', 'UTF-8 sauber + exakte Text-IDs'],
            ['PayPal / Stripe', 'Minus-Gebühren & Stornos', 'Sauber als Retoure / Abzug gebucht'],
          ],
        },
        howToTitle: 'Onlinehandel-Monatsreport in 4 Schritten erstellen',
        howToSteps: [
          {
            name: 'Alle Kanal-Exporte sammeln',
            text: 'Laden Sie Ihre Monatsberichte aus Shopify, Amazon, eBay und PayPal herunter.',
          },
          {
            name: 'Dateien gemeinsam in Tab 3 öffnen',
            text: 'Ziehen Sie alle Dateien zusammen in Tab 3 im Browser.',
          },
          {
            name: 'Nach Kanal oder SKU auswerten',
            text: 'Wählen Sie „Quelldatei“ für Kanäle oder „SKU“ für Produkte und Retouren.',
          },
          {
            name: 'Excel-Mappe und Rezept laden',
            text: 'Exportieren Sie KPI_Summary, Consolidated_Data und Exception_List plus .json-Rezept.',
          },
        ],
        faqHeading: 'Häufige Fragen zum Monatsreport',
        faqs: [
          {
            q: 'Kann ich den Umsatz je Verkaufskanal getrennt sehen?',
            a: 'Ja. Wählen Sie „Quelldatei“ als Gruppe, dann zeigt KPI_Summary jede Quelle einzeln.',
          },
          {
            q: 'Was passiert, wenn einer Datei eine Pflichtspalte fehlt?',
            a: 'TabKlar nennt genau den Dateinamen und verschiebt diese Zeilen in Exception_List.',
          },
          {
            q: 'Wie viele Dateien lassen sich aktuell kostenlos bündeln?',
            a: 'In der In der Startphase kostenlos bündeln Sie beliebig viele Dateien bis je 100.000 Zeilen.',
          },
        ],
        referencesHeading: 'Quellen, Studien & Grundlagen',
        references: [
          {
            title: "What We Don't Know About Spreadsheet Errors Today (arXiv:1602.02601)",
            source: 'Raymond R. Panko / EuSpRIG',
            year: '2016',
            url: 'https://arxiv.org/abs/1602.02601',
            note: 'Zeigt die hohe Fehlerquote in manuell gebauten Berichts-Tabellen.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Zeigt mathematisch, warum Finanzberichte auf ganzen Cent basieren sollten.',
          },
          {
            title: 'Europäischer Retourentacho im Onlinehandel',
            source: 'Universität Bamberg (Retourenmanagement)',
            url: 'https://retourenforschung.de',
            note: 'Belegt ~24 % Retourenquote und den Nutzen getrennter Brutto/Netto-Zahlen.',
          },
          {
            title: 'GoBD – Grundsätze elektronischer Buchführung',
            source: 'Bundesministerium der Finanzen (BMF)',
            url: 'https://www.bundesfinanzministerium.de',
            note: 'Vorgaben für nachvollziehbare und prüfbare Auswertungen in Unternehmen.',
          },
        ],
      },
      'en-GB': {
        title: 'Monthly Reporting for Online Shops: Merging Shopify, Amazon & eBay in Excel',
        seoTitle: 'Monthly Ecommerce Excel Reporting Guide | TabKlar',
        metaDescription:
          'Combine Shopify, Amazon, eBay and payment CSV exports locally: exact gross, refunds and net KPIs with reusable JSON recipes.',
        keywords: [
          'monthly ecommerce reporting Excel',
          'merge Shopify Amazon eBay Excel',
          'multi-channel ecommerce monthly close',
          'GDPR ecommerce spreadsheet consolidation',
        ],
        excerpt:
          'Online retailers waste hours stitching together Shopify, Amazon and eBay spreadsheets every month. Merge all channels locally in minutes.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Drop your monthly files from Shopify, Amazon, eBay and payment tools together into TabKlar Tab 3. The browser tool checks every file’s columns, prevents cross-file duplicates and calculates Gross, Refunds and Net Revenue in whole cents. Export one 3-tab Excel file with zero uploads.',
        sections: [
          {
            heading: 'Why Multi-Channel Ecommerce Reports Drift',
            paragraphs: [
              'At month-end, finance teams mix very different exports. Shopify sends dot decimals, Amazon sends Tab files in mixed currencies and eBay exports local CSVs.',
              'Audits by Prof. Raymond Panko find errors in ~94% of live spreadsheets. Meanwhile, Bamberg University studies track ~24% B2C parcel return rates in key EU markets. Manual copy-pasting hides true net profit.',
            ],
            bullets: [
              'One run for all tools: Combine CSV, TSV, TXT and XLSX files together.',
              'Whole-cent math: Avoids floating-point penny drift across large order tables.',
              'Separate currency tables: Lists EUR, GBP, CHF and USD cleanly on KPI_Summary.',
              'Portable JSON recipes: Save your setup once and run next month in one click.',
            ],
          },
          {
            heading: 'Privacy by Design for Order Data',
            paragraphs: [
              'Store exports hold customer names, emails and home cities. Running reports client-side keeps customer data safely on your device (GDPR Art. 25).',
              'Each workbook pairs KPI_Summary with Exception_List and Control_Totals so external accountants verify every euro or pound quickly.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Multi-channel exports unified in one workbook',
          headers: ['Sales Channel', 'Typical Raw Issue', 'TabKlar Output'],
          rows: [
            ['Shopify', 'Repeated totals + US dots', 'Deduplicated + SKU / Month view'],
            ['Amazon Seller', 'Tab files + mixed EUR/GBP', 'Clean currency blocks in KPI_Summary'],
            ['eBay Seller Hub', 'Broken accents + ID formatting', 'UTF-8 clean + exact text IDs'],
            ['PayPal / Stripe', 'Fee and refund signs', 'Separated cleanly into Refunds & Net'],
          ],
        },
        howToTitle: 'Build Your Monthly Ecommerce Report in 4 Steps',
        howToSteps: [
          {
            name: 'Gather your monthly channel exports',
            text: 'Save your Shopify, Amazon, eBay and payment files in one local folder.',
          },
          {
            name: 'Drop all files together into Tab 3',
            text: 'Select every monthly export at once inside your browser.',
          },
          {
            name: 'Group by Source File or SKU',
            text: 'Pick Source File to compare channels or SKU for product and refund insights.',
          },
          {
            name: 'Download workbook and JSON recipe',
            text: 'Export KPI_Summary, Consolidated_Data, Exception_List and your .json recipe.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Can I compare revenue by sales channel automatically?',
            a: 'Yes. Pick Source File grouping to see Gross, Refunds and Net per channel file.',
          },
          {
            q: 'What if one export misses a required column?',
            a: 'TabKlar alerts you with the exact filename and isolates those rows in Exception_List.',
          },
          {
            q: 'How many files can I merge right now?',
            a: 'Under our Free during launch phase, unlimited source files up to 100,000 rows per file are free.',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: "What We Don't Know About Spreadsheet Errors Today (arXiv:1602.02601)",
            source: 'Raymond R. Panko / EuSpRIG',
            year: '2016',
            url: 'https://arxiv.org/abs/1602.02601',
            note: 'Shows why manual multi-sheet consolidation often produces hidden defects.',
          },
          {
            title: 'What Every Computer Scientist Should Know About Floating-Point Arithmetic',
            source: 'David Goldberg · ACM Computing Surveys',
            year: '1991',
            url: 'https://doi.org/10.1145/103162.103163',
            note: 'Explains why whole-cent integer math keeps accounting totals exact.',
          },
          {
            title: 'European Returns Monitor (Europäischer Retourentacho)',
            source: 'University of Bamberg · Returns Research Group',
            url: 'https://retourenforschung.de',
            note: 'Tracks ~24% B2C parcel return rates showing why Net vs Gross separation matters.',
          },
          {
            title: 'GoBD – Principles for Electronic Accounting Records',
            source: 'German Federal Ministry of Finance (BMF)',
            url: 'https://www.bundesfinanzministerium.de',
            note: 'Framework for traceable and unaltered transaction record keeping in Germany.',
          },
        ],
      },
    },
  },
  {
    id: 'merge-monthly-csv-files',
    category: 'reports',
    slugs: {
      'de-DE': 'csv-dateien-monatlich-zusammenfuehren',
      'en-GB': 'merge-monthly-csv-files-excel',
    },
    publishedIso: '2026-12-01',
    updatedIso: '2026-12-02',
    readingMinutes: 5,
    targetWorkspaceTab: 'report',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['fix-csv-delimiters-decimals', 'monthly-excel-reports-smes'],
    locales: {
      'de-DE': {
        title: 'CSV-Dateien monatlich zusammenführen – ohne Spaltenchaos und kaputte Umlaute',
        seoTitle: 'CSV-Dateien monatlich zusammenführen | TabKlar',
        metaDescription:
          'CSV-, TSV- und Excel-Dateien trotz Semikolon/Komma-Mix, anderer Spaltenfolge und Umlaut-Fehlern monatlich in eine geprüfte Excel-Mappe verbinden.',
        keywords: [
          'CSV Dateien monatlich zusammenführen',
          'Mehrere CSV in eine Excel Datei',
          'CSV Semikolon Komma zusammenführen',
          'CSV Dateien ohne Makro verbinden',
        ],
        excerpt:
          'Verschiedene Trennzeichen, andere Spaltenfolgen und alte Zeichensätze stören beim Kopieren. So verbinden Sie Monats-CSVs sicher im Browser.',
        directAnswerHeading: 'Kurzantwort für die Praxis',
        directAnswer:
          'Ziehen Sie alle Monats-CSVs (.csv, .tsv, .txt, .xlsx) gemeinsam in TabKlar Tab 3. Das Werkzeug prüft Trennzeichen und Zeichensätze für jede Datei einzeln und ordnet abweichende Spaltennamen richtig zu. Fehlende Pflichtspalten meldet es sofort mit Dateiname.',
        sections: [
          {
            heading: 'Warum reines Aneinanderhängen von CSVs scheitert',
            paragraphs: [
              'Zwei CSV-Dateien zu verbinden wirkt auf den ersten Blick leicht. Oft nutzt Datei A jedoch Semikolon und Windows-1252, während Datei B nach RFC 4180 mit Komma und UTF-8 arbeitet.',
              'Steht die Betrags-Spalte einmal an Position 3 und einmal an Position 5, verrutschen bei simplen Kopien ganze Zahlenreihen. Studien von Powell, Baker und Lawson zeigen, wie teuer solche versteckten Fehler werden.',
            ],
            bullets: [
              'Prüfung je Datei: Erkennt Trennzeichen und Codierung (UTF-16, UTF-8, Windows-1252) einzeln.',
              'Spalten unabhängig von Position: Erkennt deutsche und englische Spaltennamen sicher.',
              'Klare Warnung mit Dateiname: Meldet sofort, wo Datum, ID oder Betrag fehlt.',
              'Schutz vor Formeln (OWASP CWE-1236): Entschärft riskante Zeichen in Textzellen.',
            ],
          },
          {
            heading: 'Sicherer als VBA-Makros oder Online-Merger',
            paragraphs: [
              'Makro-Mappen (.xlsm) blockieren oft in Firmen-Postfächern. Öffentliche Online-Tools laden sensible Kundenlisten dagegen auf fremde Server (DSGVO Art. 25).',
              'In TabKlar läuft der Abgleich rein lokal in Ihrem Browser. Sie laden am Ende eine saubere .xlsx-Datei ohne Makros herunter.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Was beim Verbinden von Monats-CSVs automatisch geprüft wird',
          headers: ['Prüfpunkt je Datei', 'Copy & Paste', 'TabKlar im Browser'],
          rows: [
            ['Semikolon vs. Komma vs. Tab', 'Alles landet in Spalte A', 'Je Datei über 25 Zeilen erkannt'],
            ['Andere Spaltenfolge', 'Zahlen landen falsch', 'Logisch zugeordnet + Rest ab Spalte M'],
            ['Fehlende Pflichtspalte', 'Stille Null-Summen', 'Exakter Dateiname wird gemeldet'],
            ['Doppelte Zeilen', 'Zählen doppelt mit', 'Sauber in Exception_List getrennt'],
          ],
        },
        howToTitle: 'Mehrere CSV-Dateien in 4 Schritten verbinden',
        howToSteps: [
          {
            name: 'Alle Monatsdateien auswählen',
            text: 'Wählen Sie mehrere .csv-, .tsv-, .txt- oder .xlsx-Dateien zusammen in Tab 3.',
          },
          {
            name: 'Spalten-Warnungen kurz prüfen',
            text: 'Prüfen Sie, ob Datum, ID und Betrag in allen Quellen gefunden wurden.',
          },
          {
            name: 'Gruppe wählen & Rezept sichern',
            text: 'Gruppieren Sie nach Datei, Monat oder SKU und sichern Sie ein .json-Rezept.',
          },
          {
            name: 'Excel-Mappe herunterladen',
            text: 'Laden Sie Consolidated_Data, KPI_Summary und Exception_List als .xlsx-Datei.',
          },
        ],
        faqHeading: 'Häufige Fragen zum Verbinden von CSVs',
        faqs: [
          {
            q: 'Darf ich deutsche Semikolon-CSVs mit englischen Komma-CSVs mischen?',
            a: 'Ja. TabKlar prüft Trennzeichen und Codierung für jede Datei einzeln vor dem Verbinden.',
          },
          {
            q: 'Kann ich neben CSVs auch mehrblättrige Excel-Dateien (.xlsx) laden?',
            a: 'Ja. Sie können CSV, TSV, TXT und XLSX frei mischen und das Tabellenblatt wählen.',
          },
          {
            q: 'Bleiben eigene Zusatzspalten wie Kostenstelle erhalten?',
            a: 'Ja. Alle weiteren Spalten erscheinen komplett ab Spalte M in Consolidated_Data.',
          },
        ],
        referencesHeading: 'Quellen, Standards & Studien',
        references: [
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'Technischer Standard für Trennzeichen, Anführungszeichen und Zeilenenden in CSVs.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Zeigt die finanziellen Folgen verrutschter Spalten beim Verbinden von Tabellen.',
          },
          {
            title: 'CSV Injection (OWASP CWE-1236 Prevention)',
            source: 'OWASP Foundation',
            url: 'https://owasp.org/www-community/attacks/CSV_Injection',
            note: 'Regeln zum Schutz exportierter Tabellen vor unerwünschter Formelausführung.',
          },
          {
            title: 'Art. 25 DSGVO – Datenschutz durch Technikgestaltung',
            source: 'DSGVO (EU 2016/679)',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Rechtsrahmen für lokale Browser-Arbeit ohne Versand von Firmendaten.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Merge Multiple Monthly CSV Files Into One Reconciled Excel Workbook',
        seoTitle: 'Merge Monthly CSV Files Into Excel | TabKlar',
        metaDescription:
          'Merge CSV, TSV and XLSX exports monthly even when delimiters, encodings and column orders differ. Local browser tool with duplicate checks.',
        keywords: [
          'merge monthly CSV files Excel',
          'combine multiple CSV files without macros',
          'merge semicolon and comma CSVs',
          'consolidated Excel workbook from CSVs',
        ],
        excerpt:
          'Mixed delimiters, broken accents and shifted columns break naive CSV append tools. Merge monthly files safely inside your browser.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Drop your monthly .csv, .tsv, .txt and .xlsx files into TabKlar Tab 3. The tool detects delimiters and encodings per file and aligns shifting columns automatically. It flags missing required fields by filename and exports one clean 3-tab Excel file.',
        sections: [
          {
            heading: 'Why Blind CSV Merging Fails in Practice',
            paragraphs: [
              'Merging two CSVs looks simple at first. Yet file A often uses semicolons with Windows-1252 text, while file B follows RFC 4180 commas with UTF-8.',
              'If Amount sits in column 3 in one export and column 5 in another, copy-pasting aligns wrong numbers. Research by Powell, Baker and Lawson shows how often hidden merge slips corrupt totals.',
            ],
            bullets: [
              'Per-file checks: Detects delimiters and encoding (UTF-16, UTF-8, Windows-1252) on each file.',
              'Order-free headers: Matches English and German headers regardless of column spot.',
              'Filename error alerts: Shows the exact filename if Date, Order ID or Amount is missing.',
              'OWASP CWE-1236 protection: Escapes risky leading formula characters in combined text.',
            ],
          },
          {
            heading: 'Safer Than VBA Macros or Cloud Mergers',
            paragraphs: [
              'Macro workbooks (.xlsm) often get blocked by email filters. Public web mergers upload private customer lists to outside servers (GDPR Art. 25).',
              'TabKlar merges everything purely in local browser memory and writes clean .xlsx workbooks with zero macros.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Manual copy-paste vs schema-checked merging',
          headers: ['Merge Check', 'Manual Append', 'TabKlar in Browser'],
          rows: [
            ['Semicolon vs comma vs Tab', 'All data collapses into Column A', 'Scored cleanly across 25 lines per file'],
            ['Shifted column positions', 'Amounts land under wrong headers', 'Mapped logically + custom columns kept from M'],
            ['Missing required field', 'Silent zeros or broken sums', 'Exact filename flagged + rows isolated'],
            ['Duplicate rows across files', 'Hidden double-counting', 'Flagged cleanly in Exception_List'],
          ],
        },
        howToTitle: 'Merge Monthly CSV Files in 4 Steps',
        howToSteps: [
          {
            name: 'Pick all monthly files together',
            text: 'Drop multiple .csv, .tsv, .txt and .xlsx exports into Tab 3.',
          },
          {
            name: 'Verify per-file column checks',
            text: 'Check that Date, ID and Amount matched cleanly across every file.',
          },
          {
            name: 'Pick grouping & save your recipe',
            text: 'Group by Source File, Month or SKU and save a .json recipe for next month.',
          },
          {
            name: 'Download your clean .xlsx workbook',
            text: 'Export KPI_Summary, Consolidated_Data and Exception_List checked to the cent.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Can I mix German semicolon CSVs with UK comma CSVs?',
            a: 'Yes. Delimiters, encoding and headers are checked per file before merging.',
          },
          {
            q: 'Can I mix CSVs with multi-sheet .xlsx workbooks?',
            a: 'Yes. Tab 3 handles CSV, TSV, TXT and XLSX files together in one run.',
          },
          {
            q: 'Do custom columns stay intact after merging?',
            a: 'Yes. Extra columns from your source exports stay preserved from column M onwards.',
          },
        ],
        referencesHeading: 'Research Papers & Official References',
        references: [
          {
            title: 'Common Format and MIME Type for CSV Files (RFC 4180)',
            source: 'IETF · Y. Shafranovich',
            year: '2005',
            url: 'https://datatracker.ietf.org/doc/html/rfc4180',
            note: 'Standard defining CSV delimiters, header rows and text quoting rules.',
          },
          {
            title: 'Impact of Errors in Operational Spreadsheets (arXiv:0801.0715)',
            source: 'Powell, Baker & Lawson · Tuck School / EuSpRIG',
            year: '2008',
            url: 'https://arxiv.org/abs/0801.0715',
            note: 'Shows real financial impact from misaligned columns and unverified merges.',
          },
          {
            title: 'CSV Injection (OWASP CWE-1236 Prevention)',
            source: 'OWASP Foundation',
            url: 'https://owasp.org/www-community/attacks/CSV_Injection',
            note: 'Security standard stopping untrusted text cells from running formulas in Excel.',
          },
          {
            title: 'GDPR Article 25 – Data Protection by Design and by Default',
            source: 'European Union GDPR',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Supports merging sensitive company exports locally inside browser memory.',
          },
        ],
      },
    },
  },
  {
    id: 'check-xrechnung-locally',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-pruefen',
      'en-GB': 'check-xrechnung',
    },
    publishedIso: '2026-12-06',
    updatedIso: '2026-12-06',
    readingMinutes: 7,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: [
      'br-de-15-leitweg-id-bt10',
      'br-de-18-skonto-payment-terms',
      'br-co-15-rounding-vat-mismatch',
      'batch-check-received-einvoices-gdpr',
    ],
    locales: {
      'de-DE': {
        title: 'XRechnung lokal im Browser prüfen: XML, EN 16931 & typische Fehler ohne Upload',
        seoTitle: 'XRechnung lokal prüfen: XML & EN 16931 | TabKlar',
        metaDescription:
          'Wie Sie XRechnung-3.0-XML-Dateien (UBL 2.1 & CII D16B) gegen XSD, EN 16931 Schematron und Arithmetik lokal im Browser ohne Server-Upload prüfen.',
        keywords: [
          'XRechnung lokal prüfen',
          'XRechnung Validator ohne Upload',
          'EN 16931 Schematron Prüfung Browser',
          'BR-DE-15 Leitweg-ID prüfen',
          'E-Rechnung XML prüfen DSGVO',
        ],
        excerpt:
          'Prüfen Sie XRechnung-XML (UBL 2.1 & UN/CEFACT CII) deterministisch gegen XSD, EN 16931 und XRechnung 3.0 direkt auf Ihrem eigenen Gerät — ohne Server-Upload und ohne KI.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & IT',
        directAnswer:
          'Eine lokale XRechnung-Prüfung validiert XML-Dateien (UBL 2.1 Invoice/CreditNote und UN/CEFACT CII D16B) direkt im Browser-Arbeitsspeicher gegen gebündelte XSD-Schemata, CEN EN 16931 Schematron (1.3.16), XRechnung 3.0 (v2026-08-31) und exakte Dezimalarithmetik. Rechnungsdaten verlassen Ihr Gerät zu keinem Zeitpunkt und ersetzen dennoch keine rechtliche, steuerliche oder empfängerspezifische Annahmeprüfung.',
        sections: [
          {
            heading: 'Was bei einer technischen XRechnung-Prüfung genau getestet wird',
            paragraphs: [
              'Seit der schrittweisen Einführung der E-Rechnungspflicht im deutschen B2B- und B2G-Geschäft führen formale XML-Fehler wie fehlende Leitweg-IDs, ungültige EAS-Codes oder abweichende Steuerrundungen sofort zur technischen Abweisung durch Rechnungseingänge.',
              'TabKlar führt im Browser nacheinander zehn deterministische Prüfstufen aus: XML-Sicherheitstor, Syntax- und Profilerkennung, XSD-Schema-Validierung via libxml2-wasm, offizielle CEN-EN-16931- und XRechnung-Schematron-Regeln via SaxonJS, exakte Betragsabstimmung mit decimal.js (34 Stellen) sowie gepinnte ISO-/UNTDID-Codelisten.',
            ],
            bullets: [
              'Sicherheit zuerst: DOCTYPE, ENTITY, XInclude, versteckte PDF/ZIP-Dateien und XML-Dateien über 5 MB werden vor dem Parsen abgewiesen.',
              'Klare 7-Klassen-Einordnung: Statt vager Prozentwerte erhalten Sie eindeutige Status wie „Technisch gültig“, „Technisch ungültig“ oder „Profil wird nicht unterstützt“.',
              'Getrennte Plausibilitätsregeln: Zusätzliche TabKlar-Prüfungen (IBAN-Mod-97-Prüfziffer, Datumsfolge, doppelte Positions-IDs) sind klar von offiziellen KoSIT-/CEN-Regeln getrennt.',
              'Praxisnahe Korrekturhinweise: Zu häufigen Regeln wie BR-DE-15, BR-DE-2, BR-CO-15 oder BR-CO-17 zeigt TabKlar das betroffene Business-Term-Feld (z. B. BT-10) und konkrete Behebungsschritte.',
            ],
          },
          {
            heading: 'Grenzen der technischen Prüfung & ZUGFeRD/PDF-Status',
            paragraphs: [
              'Eine technische Prüfung ersetzt weder Steuer- noch Rechtsberatung und prüft keine individuellen Empfängerregeln, Peppol-Transportwege oder elektronische Signaturen.',
              'ZUGFeRD- und Factur-X-PDF-Dateien: TabKlar extrahiert die eingebettete XML-Datei lokal im Browser und prüft sie vollständig; das sichtbare PDF-Bild wird zusätzlich mit der XML verglichen (Formate vorher normalisiert; IBAN-/Zahlbetrag-Abweichung = harter Stopp, Rechnungsnummer = Warnung). PDFs ohne eingebettete XML werden mit klarem Hinweis abgelehnt.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Prüfstufen und offizielle Grenzen in TabKlar BETA · XRechnung XML',
          headers: ['Prüfbereich', 'In TabKlar v1.0 enthalten', 'Abgrenzung / Hinweis'],
          rows: [
            ['UBL 2.1 & CII D16B XSD + EN 16931 + XRechnung 3.0', 'Ja (Bundle v2026-08-31)', 'SHA-256-verifizierte lokale Regelartefakte'],
            ['Dezimalarithmetik (BT-106 bis BT-115)', 'Ja (decimal.js 10.6.0)', 'Keine binären Gleitkomma-Rundungsfehler'],
            ['ZUGFeRD / Factur-X PDF (eingebettete XML) & Peppol-Routing', 'XML-Extraktion ja, Routing nein', 'Kein Ersatz für SMP/SML oder Signaturprüfung'],
            ['Datenspeicherung & Upload', 'Zero Upload / Zero Storage', 'Prüfberichte optional ohne Rohwerte ladbar'],
          ],
        },
        howToTitle: 'XRechnung XML in vier Schritten lokal prüfen',
        howToSteps: [
          {
            name: 'XML-Datei im lokalen Prüfer öffnen',
            text: 'Wählen Sie unter /de/werkzeug/e-rechnung-pruefen Ihre UBL-2.1- oder CII-D16B-XML-Datei bis 5 MB direkt auf Ihrem Gerät aus.',
          },
          {
            name: 'Prüfziel wählen (Automatisch, XRechnung 3.0 oder EN 16931)',
            text: 'Lassen Sie das Profil über CustomizationID automatisch erkennen oder erzwingen Sie gezielt XRechnung 3.0 bzw. EN 16931 Core.',
          },
          {
            name: 'Fehler, Fundstelle und Korrekturschritte sichten',
            text: 'Prüfen Sie offizielle Regel-IDs (z. B. BR-DE-15), den exakten XML-Pfad (XPath) und die zugehörigen BT-Felder.',
          },
          {
            name: 'Nachweisbericht datensparsam herunterladen',
            text: 'Laden Sie bei Bedarf den JSON- oder HTML-Prüfbericht (standardmäßig ohne extrahierte Rechnungswerte) und löschen Sie am Ende die Sitzungsdaten.',
          },
        ],
        faqHeading: 'Häufige Fragen zur lokalen XRechnung-Prüfung',
        faqs: [
          {
            q: 'Verlässt meine XML-Rechnung bei der Prüfung meinen Rechner?',
            a: 'Nein. Nach dem Laden der statischen, SHA-256-geprüften Regelartefakte arbeitet der Validator komplett offline im Web Worker Ihres Browsers — ohne Server-Upload, KI oder lokale Dauerspeicherung.',
          },
          {
            q: 'Warum lehnt das Werkzeug ZUGFeRD-PDF-Dateien in Version 1.0 ab?',
            a: 'PDF- und PDF/A-3-Container-Prüfungen für ZUGFeRD/Factur-X befinden sich in Vorbereitung. Statt unvollständig zu prüfen, weist v1.0 PDF-Dateien ausdrücklich zurück.',
          },
          {
            q: 'Garantiert ein „Technisch gültig“-Ergebnis die Annahme beim Empfänger?',
            a: 'Nein. Es bestätigt das Bestehen der angegebenen technischen Regelwerke (XSD, EN 16931, XRechnung 3.0), prüft aber weder sachliche/steuerliche Richtigkeit noch spezifische Empfängeranforderungen.',
          },
        ],
        referencesHeading: 'Offizielle Standards & Regelwerksquellen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x & KoSIT-Konfiguration (2026-08-31 / Referenz 1.6.3)',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Spezifikation und Schematron-Regeln für die deutsche XRechnung.',
          },
          {
            title: 'CEN EN 16931-1 Semantic Data Model & Schematron Validation Artefacts (1.3.16)',
            source: 'Connecting Europe Facility / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Europäische Kernnorm und Schematron-Regelwerke für UBL 2.1 und UN/CEFACT CII.',
          },
          {
            title: 'OASIS Universal Business Language (UBL) Version 2.1',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Offizielle XSD-Schemadefinitionen für Invoice und CreditNote.',
          },
          {
            title: 'Art. 25 DSGVO – Datenschutz durch Technikgestaltung',
            source: 'DSGVO (EU 2016/679)',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Rechtsgrundlage für datensparsame, rein lokale Browser-Validierung.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Check XRechnung & EN 16931 XML Locally in Your Browser Without Uploads',
        seoTitle: 'Check XRechnung XML Locally Without Uploads | TabKlar',
        metaDescription:
          'Validate German XRechnung 3.0 & European EN 16931 e-invoices (UBL 2.1 & CII D16B) locally in your browser against XSD, Schematron and exact decimal math.',
        keywords: [
          'check XRechnung locally',
          'XRechnung XML validator no upload',
          'EN 16931 Schematron browser validator',
          'BR-DE-15 Leitweg-ID error fix',
          'GDPR offline e-invoice checker',
        ],
        excerpt:
          'Validate XRechnung XML (UBL 2.1 & UN/CEFACT CII D16B) deterministically against bundled XSD, EN 16931 Schematron 1.3.16 and XRechnung 3.0 inside your browser with zero file uploads.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Checking an XRechnung locally validates UBL 2.1 Invoice/CreditNote and UN/CEFACT CII D16B XML documents inside browser memory against pinned XSD schemas, CEN EN 16931 Schematron 1.3.16, XRechnung 3.0 (v2026-08-31) and decimal arithmetic. Invoice data never leaves your device, though technical checks remain separate from legal, tax or recipient-specific acceptance checks.',
        sections: [
          {
            heading: 'What the Deterministic Validation Pipeline Checks',
            paragraphs: [
              'Under German B2B and public-sector e-invoicing rules, formal XML mistakes such as missing buyer references (BT-10 / Leitweg-ID), invalid electronic address schemes or rounding mismatches cause immediate gateway rejections.',
              'TabKlar runs ten deterministic stages inside a local Web Worker: an XML security gate, syntax and profile detection, XSD validation via libxml2-wasm, CEN EN 16931 & XRechnung Schematron rules via SaxonJS, exact decimal math (34-digit precision via decimal.js) and pinned ISO/UNTDID code-list verification.',
            ],
            bullets: [
              'Fail-closed XML security gate: Blocks DOCTYPE, ENTITY, XInclude, PDF/ZIP payloads and files larger than 5 MB prior to XML parsing.',
              'Clear 7-category classification: Assigns unambiguous outcomes such as Technically valid, Technically invalid or Profile is not supported instead of misleading percentage scores.',
              'Strict source separation: Official CEN/KoSIT findings are strictly separated from optional TabKlar plausibility notices (IBAN mod-97, date order, duplicate line IDs).',
              'Curated non-AI correction guides: High-frequency rules such as BR-DE-15, BR-DE-2, BR-CO-15 and BR-CO-17 display mapped BT fields and actionable remediation steps.',
            ],
          },
          {
            heading: 'Explicit Scope Boundaries & ZUGFeRD PDF Notice',
            paragraphs: [
              'Technical validation is not legal or tax advice and does not check recipient-specific procurement rules, Peppol SMP/SML reachability or cryptographic signatures.',
              'ZUGFeRD and Factur-X PDF (PDF/A-3) support is not included in version 1.0 and PDFs are explicitly refused rather than approximated.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Validation layers & boundaries in TabKlar BETA · XRechnung XML',
          headers: ['Validation Layer', 'Included in v1.0', 'Scope / Boundary Note'],
          rows: [
            ['UBL 2.1 & CII D16B XSD + EN 16931 + XRechnung 3.0', 'Yes (Bundle v2026-08-31)', 'Verified locally by SHA-256 manifest'],
            ['Exact Decimal Reconciliation (BT-106 to BT-115)', 'Yes (decimal.js 10.6.0)', 'Eliminates binary floating-point rounding drift'],
            ['ZUGFeRD / Factur-X PDF & Peppol delivery', 'No (PDFs refused in v1.0)', 'No signature, SMP/SML or recipient check'],
            ['Network & Browser Persistence', 'Zero Upload / Zero Storage', 'JSON/HTML reports omit invoice values by default'],
          ],
        },
        howToTitle: 'Validate an XRechnung XML File Locally in 4 Steps',
        howToSteps: [
          {
            name: 'Select your XML invoice locally',
            text: 'Open /en/tool/e-invoice-validator and pick an UBL 2.1 Invoice/CreditNote or CII D16B XML file up to 5 MB.',
          },
          {
            name: 'Confirm your target rule profile',
            text: 'Keep Auto-detect enabled or force XRechnung 3.0 or EN 16931 core validation explicitly.',
          },
          {
            name: 'Review official findings & correction guides',
            text: 'Inspect rule IDs (such as BR-DE-15), exact XML XPath locations and mapped BT fields with step-by-step fix instructions.',
          },
          {
            name: 'Export redacted evidence & clear session state',
            text: 'Download JSON or HTML evidence (values omitted by default) and click Delete session data when finished.',
          },
        ],
        faqHeading: 'Frequently Asked Questions',
        faqs: [
          {
            q: 'Does my invoice XML leave my device during validation?',
            a: 'No. Once static SHA-256-verified validator assets load, validation runs strictly inside browser memory inside a Web Worker with zero uploads, AI calls or persistent storage.',
          },
          {
            q: 'How are ZUGFeRD PDF files checked?',
            a: 'TabKlar extracts the embedded XML from ZUGFeRD/Factur-X PDFs locally in your browser and validates it fully; the visible PDF page is also compared with the XML (formats normalised first; IBAN/amount-due difference = hard stop, invoice-number difference = warning). PDFs without embedded XML are rejected with a clear message.',
          },
          {
            q: 'Does a Technically valid status guarantee recipient acceptance?',
            a: 'No. It proves conformance against the selected technical rule sets (XSD, EN 16931, XRechnung 3.0) only, without checking factual tax accuracy or recipient-specific business rules.',
          },
        ],
        referencesHeading: 'Official Standards & Documentation',
        references: [
          {
            title: 'Standard XRechnung 3.0.x & KoSIT Configuration (2026-08-31 / Reference 1.6.3)',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Official German XRechnung specification and Schematron rule configuration.',
          },
          {
            title: 'CEN EN 16931 Semantic Data Model & Schematron Artefacts (1.3.16)',
            source: 'Connecting Europe Facility / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'European Core Invoice specification and Schematron rules for UBL 2.1 and CII.',
          },
          {
            title: 'OASIS Universal Business Language (UBL) Version 2.1',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Official OASIS XML Schema definitions for UBL Invoice and CreditNote.',
          },
          {
            title: 'GDPR Article 25 – Data Protection by Design and by Default',
            source: 'European Union GDPR',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Privacy-by-design basis for purely local browser-side invoice validation.',
          },
        ],
      },
    },
  },
  ...EINVOICE_GUIDE_ARTICLES,
  ...EINVOICE_ERROR_ARTICLES_A,
  ...EINVOICE_ERROR_ARTICLES_B,
  ...EINVOICE_ERROR_ARTICLES_C,
  ...KEYWORD_GUIDE_PFLICHT_ARTICLES,
  ...KEYWORD_GUIDE_VIEWER_ARTICLES,
  ...KEYWORD_GUIDE_ZUGFERD_ARTICLES,
  ...WEEKLY_ARTICLE_20261218,
  ...WEEKLY_ARTICLE_20261225,
  ...DAILY_ARTICLE_20261231,
  ...WEEKLY_ARTICLE_20270101,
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
