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

> 100% browser-local deterministic Excel/CSV cleanup, PDF-to-Excel table extraction (digital + local DE/EN OCR), and monthly report consolidation built for German (DACH) and European SMEs — zero cloud file uploads, zero AI hallucinations, cent-accurate control totals.

## Core Capabilities & Guarantees
- **100% Client-Side Execution (GDPR Privacy by Design)**: All file parsing (PapaParse, read-excel-file, pdfjs-dist, Tesseract.js WebAssembly OCR, Arquero, write-excel-file) executes strictly inside local browser Web Workers. Customer spreadsheets, DATEV EXTF exports, bank statements and PDFs never leave the user's device.
- **Three Integrated Workspace Tools**:
  1. **Excel & CSV Cleanup**: Auto-detects UTF-16 (with/without BOM), UTF-8 and Windows-1252 encoding, CSV delimiters (\`;\`, \`,\`, Tab, \`|\`), DATEV \`EXTF\`/\`DTVF\` metadata rows, German/Swiss/UK/US numeric dialects (\`1.250,50 €\`, \`CHF 1'250.50\`, \`1,250.50\`), deduplicates orders, neutralises CSV formula injection, and reconciles source vs output totals down to integer cents.
  2. **PDF to Excel**: Extracts multi-page tables (up to 250 pages per document locally) via Vector Lattice line detection + Stream X/Y coordinate clustering + optional deskewed German/English browser OCR + visual interactive column grid editor + arithmetic footer sum proof.
  3. **Monthly Report Consolidation**: Combines multiple recurring CSV and multi-sheet XLSX exports via portable JSON recipes (\`.json\`), computes gross sales, refunds/credit notes and net revenue by SKU/category/month/file, and exports 3-tab workbooks with live Excel \`SUM\` formulas.
- **Pricing (DACH & Europe, excl. VAT, monthly cancel anytime or -20% annually)**:
  - **Free (€0 forever)**: Up to 1,000 rows per file, 5 PDF pages per document, 5 source files / 1,000 report rows — no account required.
  - **Pro Pass (€5 / month, or €4/mo billed €48/year)**: Up to 100,000 rows per file locally, multi-page PDFs up to 250 pages per document with local OCR (DE/EN), unlimited consolidation files, reusable JSON recipes.
  - **Team & Custom (€29 / month, or €23/mo billed €276/year)**: Up to 5 seats, custom report recipes & Power Query templates, ongoing format maintenance, SEPA & B2B VAT invoice billing.

## German Pages (de-DE / DACH)
- [Startseite (DE)](${url(ROUTE_MAP.home['de-DE'])}): Übersicht zu automatisierter Excel-, CSV- und PDF-Aufbereitung im Browser.
- [Browser-Datenwerkzeug](${url(ROUTE_MAP.workspace['de-DE'])}): Alle drei Werkzeuge sofort lokal im Browser testen (kostenlos bis 1.000 Zeilen).
- [Lösungen im Überblick](${url(ROUTE_MAP.services['de-DE'])}): Excel-/CSV-Bereinigung, PDF-zu-Excel und Monatsbericht-Automatisierung.
- [Preise & Tarife (DE)](${url(ROUTE_MAP.pricing['de-DE'])}): Kostenlos (0 €), Pro-Pass (5 € / Monat) und Team & Vorlage (29 € / Monat).
- [Vorher-Nachher-Beispiel](${url(ROUTE_MAP.example['de-DE'])}): Interaktives Beispiel mit Kontrollsummen-Designer und Prüfliste.
- [Ratgeber-Übersicht (DE)](${url(ROUTE_MAP.guides['de-DE'])}): Fachartikel zu DATEV CSV, PDF-zu-Excel, DSGVO und Monatsberichten.

## English Pages (en-GB / Europe)
- [Homepage (EN)](${url(ROUTE_MAP.home['en-GB'])}): Overview of deterministic local browser data cleanup, PDF extraction and reporting.
- [Browser Workspace](${url(ROUTE_MAP.workspace['en-GB'])}): Run all 3 tools directly inside your browser (free up to 1,000 rows).
- [Solutions Overview](${url(ROUTE_MAP.services['en-GB'])}): Detailed specifications for Excel cleanup, PDF extraction and monthly reports.
- [Pricing & Plans (EN)](${url(ROUTE_MAP.pricing['en-GB'])}): Free (€0), Pro Pass (€5 / month) and Team & Custom (€29 / month).
- [Interactive Example](${url(ROUTE_MAP.example['en-GB'])}): Interactive before-and-after case study with control-total reconciliation.
- [Guides & Articles (EN)](${url(ROUTE_MAP.guides['en-GB'])}): Practical B2B guides on European CSVs, PDF extraction, GDPR and formula safety.

## German Guides (Ratgeber)
${guideLinksDe}

## English Guides
${guideLinksEn}

## Optional Full Context
- [Full RAG Markdown Dossier](${url('/llms-full.txt')}): Complete bilingual Q&A pairs, comparison tables, and step-by-step instructions.
`;
}

export function buildLlmsFullTxt(origin: string): string {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const url = (path: string) => buildCanonicalUrl(cleanOrigin, path);

  const faqBlockDe = deFaq.items.map((item) => `### ${item.q}\n${item.a}`).join('\n\n');
  const faqBlockEn = enFaq.items.map((item) => `### ${item.q}\n${item.a}`).join('\n\n');

  const guidesMarkdown = GUIDE_ARTICLES.map((art) => {
    const de = art.locales['de-DE'];
    const en = art.locales['en-GB'];
    const deSteps = de.howToSteps.map((s, idx) => `${idx + 1}. **${s.name}**: ${s.text}`).join('\n');
    const enSteps = en.howToSteps.map((s, idx) => `${idx + 1}. **${s.name}**: ${s.text}`).join('\n');
    return `---
## [DE] ${de.title}
URL: ${url(getGuidePath(art, 'de-DE'))}
Updated: ${art.updatedIso}

**${de.directAnswerHeading}:** ${de.directAnswer}

### ${de.howToTitle}
${deSteps}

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
# Frequently Asked Questions (DE)
${faqBlockDe}

---
# Frequently Asked Questions (EN)
${faqBlockEn}

---
# Full Guide Summaries & Step-by-Step Procedures
${guidesMarkdown}
`;
}
