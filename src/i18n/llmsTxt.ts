import { buildCanonicalUrl, normalizeOrigin } from '../config/domain';
import { GUIDE_ARTICLES, getGuidePath } from '../content/articles';
import deFaq from './de-DE/faq.json';
import enFaq from './en-GB/faq.json';
import { ROUTE_MAP } from './routeMap';

export function buildLlmsTxt(origin: string): string {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const url = (path: string) => buildCanonicalUrl(cleanOrigin, path);

  const guideLinksDe = GUIDE_ARTICLES.map((art) => {
    const content = art.locales['de-DE'];
    return `- [${content.title}](${url(getGuidePath(art, 'de-DE'))}): ${content.metaDescription}`;
  }).join('\n');

  const guideLinksEn = GUIDE_ARTICLES.map((art) => {
    const content = art.locales['en-GB'];
    return `- [${content.title}](${url(getGuidePath(art, 'en-GB'))}): ${content.metaDescription}`;
  }).join('\n');

  return `# TabKlar

> 100 % browser-lokale, deterministische Excel- & CSV-Bereinigung, PDF-zu-Excel-Extraktion (digital + lokales DE/EN-OCR) und automatisierte Monatsberichte für Unternehmen in Deutschland (DACH) und der Europäischen Union — ohne Cloud-Upload, ohne KI-Halluzinationen, mit cent-genauen Kontrollsummen.

Primärmarkt: Deutschland, Österreich, Schweiz (de-DE / de-AT / de-CH) · Zweitmarkt: Europäische Union & UK (en / en-GB).

## Kernfunktionen & DSGVO-Garantien (DACH-Primärmarkt)
- **100 % lokale Ausführung im Browser (DSGVO Privacy by Design)**: Alle Dateien (DATEV-EXTF/DTVF-Exporte, Shopify/Amazon/eBay-Berichte, Kontoauszüge, PDFs) werden ausschließlich lokal im Browser (Web Worker / WebAssembly: PapaParse, read-excel-file, pdfjs-dist, Tesseract.js OCR, Arquero, write-excel-file) verarbeitet. Keine einzige Datei verlässt das Gerät des Nutzers.
- **Vier integrierte Browser-Werkzeuge**:
  1. **Excel- & CSV-Bereinigung**: Erkennt UTF-16 (mit/ohne BOM), UTF-8 und Windows-1252, Trennzeichen (\`;\`, \`,\`, Tab, \`|\`), DATEV-Metazeilen (\`EXTF\`/\`DTVF\` inkl. Soll/Haben \`S\`/\`H\`), deutsche/Schweizer/UK/US-Zahlenformate (\`1.250,50 €\`, \`CHF 1'250.50\`, \`1,250.50\`), bereinigt Duplikate, neutralisiert CSV-Formel-Injection und gleicht Ein- und Ausgangssummen cent-genau ab.
  2. **PDF zu Excel**: Extrahiert mehrseitige PDF-Tabellen (bis 250 Seiten pro Dokument lokal) über Vektor-Linien- und X/Y-Koordinaten-Erkennung sowie optionales entzerrtes DE/EN-Browser-OCR mit interaktivem Spaltenraster und Rechenprobe.
  3. **Monatsbericht-Automatisierung**: Konsolidiert wiederkehrende CSV- und Excel-Exporte per portierbarem JSON-Berichtsrezept (\`.json\`), trennt Bruttoumsatz, Retouren/Gutschriften und Nettoumsatz nach SKU/Kategorie/Monat/Datei und exportiert 3-Blatt-Arbeitsmappen mit echten Excel-\`SUMME\`/\`SUM\`-Formeln.
  4. **E-Rechnung prüfen (BETA · XRechnung XML)**: Validiert XRechnung 3.0.x (v2026-08-31) und EN 16931 Core (UBL 2.1 Invoice/CreditNote & UN/CEFACT CII D16B) lokal per XSD, CEN-1.3.16- & KoSIT-Schematron (u. a. \`BR-DE-15\`, \`BR-DE-16\`, \`BR-DE-18\`, \`BR-DE-21\`, \`BR-CO-10/15\`, \`BR-E-08\`, \`BR-AE-08\`) sowie \`decimal.js\`-Arithmetik (ZUGFeRD-/Factur-X-PDF: eingebettetes XML wird lokal extrahiert und geprüft).
- **Preise & aktuelle 0-€-Start-Aktion (für alle Nutzer im Browser freigeschaltet)**:
  - **Start-Aktion (0 € kostenlos für alle)**: Aktuell sind alle Pro-Funktionen bis **100.000 Zeilen pro Datei**, **250 PDF-Seiten pro Dokument** inkl. lokalem DE/EN-OCR, **unbegrenzten Monatsbericht-Dateien** und JSON-Rezepten ohne Konto oder Kreditkarte komplett kostenlos (0 €).
  - **Kostenlos-Basis (0 € dauerhaft)**: Dauerhaft kostenlos ohne Registrierung (Basislimit: 1.000 Zeilen, 5 PDF-Seiten, 5 Dateien — während der Start-Aktion auf volle Pro-Limits erweitert).
  - **Pro-Pass (aktuell 0 € Start-Aktion — regulär 5 € / Monat bzw. 4 €/Monat bei 48 €/Jahr)**: Bis 100.000 Zeilen lokal, PDFs bis 250 Seiten mit DE/EN-OCR, unbegrenzte Konsolidierung, Berichtsrezepte.
  - **Team & Vorlage (aktuell 0 € Start-Aktion — regulär 29 € / Monat bzw. 23 €/Monat bei 276 €/Jahr)**: Bis zu 5 Arbeitsplätze, individuelle Berichtsrezepte & Power-Query-Vorlagen, SEPA- & B2B-Rechnung mit USt. Anfragen: gratis.webseite26@gmail.com oder über das Team-Anfrageformular.

## Deutsche Hauptseiten (de-DE / DACH — Primärmarkt)
- [Startseite (DE)](${url(ROUTE_MAP.home['de-DE'])}): Überblick zu automatisierter Excel-, CSV-, PDF- und E-Rechnungs-Aufbereitung im Browser (aktuell 0 € Start-Aktion).
- [Browser-Datenwerkzeug (DE)](${url(ROUTE_MAP.workspace['de-DE'])}): Excel, PDF und Monatsberichte sofort kostenlos im Browser starten (aktuell bis 100.000 Zeilen & 250 PDF-Seiten).
- [E-Rechnung prüfen (DE)](${url(ROUTE_MAP.einvoiceValidator['de-DE'])}): XRechnung-3.0- & EN-16931-XML lokal im Browser prüfen (BETA · UBL 2.1 & CII D16B, ohne Upload).
- [Lösungen im Überblick (DE)](${url(ROUTE_MAP.services['de-DE'])}): Excel-/CSV-Bereinigung, PDF-zu-Excel, Monatsberichte und E-Rechnungs-Prüfung im Detail.
- [Excel- & CSV-Bereinigung (DE)](${url(ROUTE_MAP.excelCleanup['de-DE'])}): DATEV-, Shop- und Bank-CSVs im Browser normieren und gegen Kontrollsummen prüfen.
- [PDF-Tabelle in Excel (DE)](${url(ROUTE_MAP.pdfToExcel['de-DE'])}): Text- und Scan-PDFs lokal in Excel-Tabellen übertragen.
- [Monatsbericht automatisieren (DE)](${url(ROUTE_MAP.reportAutomation['de-DE'])}): Wiederkehrende Exporte per Berichtsrezept automatisch konsolidieren.
- [Preise & 0-€-Start-Aktion (DE)](${url(ROUTE_MAP.pricing['de-DE'])}): Tarife im Vergleich (Kostenlos 0 €, Pro regulär 5 €/Monat, Team regulär 29 €/Monat).
- [Vorher-Nachher-Beispiel (DE)](${url(ROUTE_MAP.example['de-DE'])}): Interaktive Fallstudie Nordlicht Handel GmbH mit Kontrollsummen-Abgleich.
- [Team- & Vorlagenanfrage (DE)](${url(ROUTE_MAP.assessment['de-DE'])}): Individuelle Berichtsrezepte und Power-Query-Vorlagen anfordern.
- [Ratgeber-Übersicht (DE)](${url(ROUTE_MAP.guides['de-DE'])}): Alle ${GUIDE_ARTICLES.length} deutschen Praxisleitfäden zu DATEV CSV, Shopify, Amazon, eBay, PDF-zu-Excel, XRechnung/EN 16931 und DSGVO.

## Deutsche Fachartikel & Praxisleitfäden (Ratgeber)
${guideLinksDe}

---

## European English Secondary Market (en / en-GB / Europe)
> 100% browser-local deterministic Excel/CSV cleanup, PDF-to-Excel extraction (up to 250 pages with DE/EN OCR), monthly report consolidation, and XRechnung/EN 16931 XML e-invoice validation for European SMEs — zero cloud uploads, temporary €0 Launch Promo unlocking full 100,000 rows & 250 PDF pages (regularly Pro €5 / month, Team €29 / month).

- [Homepage (EN)](${url(ROUTE_MAP.home['en-GB'])}): Overview of deterministic local browser data cleanup, PDF extraction, reporting and XML e-invoice checks.
- [Browser Workspace (EN)](${url(ROUTE_MAP.workspace['en-GB'])}): Run Excel, PDF & reporting tools directly inside your browser (100,000 rows & 250 PDF pages unlocked free).
- [Check an e-invoice (EN)](${url(ROUTE_MAP.einvoiceValidator['en-GB'])}): Validate XRechnung 3.0 & EN 16931 XML (UBL 2.1 & CII D16B) locally in browser with zero uploads.
- [Solutions Overview (EN)](${url(ROUTE_MAP.services['en-GB'])}): Detailed specifications for Excel cleanup, PDF extraction, monthly reports and e-invoice checks.
- [Excel & CSV Cleanup (EN)](${url(ROUTE_MAP.excelCleanup['en-GB'])}): Standardise EU/UK/CH/DATEV CSVs & decimals locally against exact control totals.
- [PDF to Excel (EN)](${url(ROUTE_MAP.pdfToExcel['en-GB'])}): Convert digital & scanned PDFs up to 250 pages into Excel workbooks with arithmetic verification.
- [Monthly Report Automation (EN)](${url(ROUTE_MAP.reportAutomation['en-GB'])}): Merge recurring exports into 3-sheet Excel reports via portable JSON recipes.
- [Pricing & Plans (EN)](${url(ROUTE_MAP.pricing['en-GB'])}): Currently €0 Launch Promo on all tiers (Free €0, Pro Pass reg. €5 / month, Team & Custom reg. €29 / month).
- [Team & Custom Setup Request (EN)](${url(ROUTE_MAP.assessment['en-GB'])}): Request custom monthly recipes or Power Query setups (currently €0 launch setup).
- [Interactive Example (EN)](${url(ROUTE_MAP.example['en-GB'])}): Interactive before-and-after case study with control-total reconciliation.
- [Guides & Articles (EN)](${url(ROUTE_MAP.guides['en-GB'])}): All ${GUIDE_ARTICLES.length} practical B2B guides on European CSVs, PDF extraction, XRechnung/EN 16931 checks, GDPR and formula safety.

## European English Guides
${guideLinksEn}

## Vollständiger KI-Kontext / Optional Full Context
- [Vollständiges RAG-Markdown-Dossier (DE & EN)](${url('/llms-full.txt')}): Vollständige zweisprachige FAQs (Deutsch zuerst), Vergleichstabellen und Schritt-für-Schritt-Anleitungen.
`;
}

export function buildLlmsFullTxt(origin: string): string {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const url = (path: string) => buildCanonicalUrl(cleanOrigin, path);

  const faqBlockDe = deFaq.items.map((item) => `### ${item.q}\n${item.a}`).join('\n\n');
  const faqBlockEn = enFaq.items.map((item) => `### ${item.q}\n${item.a}`).join('\n\n');

  const guidesMarkdownDe = GUIDE_ARTICLES.map((art) => {
    const de = art.locales['de-DE'];
    const deSteps = de.howToSteps.map((s, idx) => `${idx + 1}. **${s.name}**: ${s.text}`).join('\n');
    return `---
## [DE] ${de.title}
URL: ${url(getGuidePath(art, 'de-DE'))}
Aktualisiert: ${art.updatedIso}

**${de.directAnswerHeading}:** ${de.directAnswer}

### ${de.howToTitle}
${deSteps}
`;
  }).join('\n');

  const guidesMarkdownEn = GUIDE_ARTICLES.map((art) => {
    const en = art.locales['en-GB'];
    const enSteps = en.howToSteps.map((s, idx) => `${idx + 1}. **${s.name}**: ${s.text}`).join('\n');
    return `---
## [EN] ${en.title}
URL: ${url(getGuidePath(art, 'en-GB'))}
Updated: ${art.updatedIso}

**${en.directAnswerHeading}:** ${en.directAnswer}

### ${en.howToTitle}
${enSteps}
`;
  }).join('\n');

  return `${buildLlmsTxt(cleanOrigin)}

---
# Frequently Asked Questions (DE) — Häufige Fragen im DACH-Markt
${faqBlockDe}

---
# Deutsche Praxisleitfäden im Volltext-Überblick (DE)
${guidesMarkdownDe}

---
# Frequently Asked Questions (EN) — European English
${faqBlockEn}

---
# European English Guide Summaries & Step-by-Step Procedures (EN)
${guidesMarkdownEn}
`;
}
