import { buildCanonicalUrl, normalizeOrigin } from '../config/domain';
import { GUIDE_ARTICLES, getGuidePath } from '../content/articles';
import { ROUTE_MAP } from './routeMap';

/**
 * Factual index for AI assistants. Every claim here must also be visible on
 * the website; no absolutes, no prices that cannot currently be bought.
 */
export function buildLlmsTxt(origin: string): string {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const url = (path: string) => buildCanonicalUrl(cleanOrigin, path);
  const guidesDe = GUIDE_ARTICLES.map(
    (art) => `- [${art.locales['de-DE'].seoTitle.replace(/ \| TabKlar$/, '')}](${url(getGuidePath(art, 'de-DE'))})`
  ).join('\n');
  const guidesEn = GUIDE_ARTICLES.map(
    (art) => `- [${art.locales['en-GB'].seoTitle.replace(/ \| TabKlar$/, '')}](${url(getGuidePath(art, 'en-GB'))})`
  ).join('\n');

  return `# TabKlar

> Browser tools in German and English for cleaning Excel/CSV files, extracting PDF tables to Excel, merging monthly reports, and checking XRechnung / EN 16931 e-invoices. Files are processed locally in the browser. After a successful export or e-invoice check, an anonymous usage counter sends only the tool type, action, language, a coarse size bucket and a sample flag — no file names or contents.

## Tools
- Excel & CSV cleanup: ${url(ROUTE_MAP.excelCleanup['de-DE'])} (DE) · ${url(ROUTE_MAP.excelCleanup['en-GB'])} (EN)
- PDF table to Excel (including local German/English OCR for scans): ${url(ROUTE_MAP.pdfToExcel['de-DE'])} (DE) · ${url(ROUTE_MAP.pdfToExcel['en-GB'])} (EN)
- Monthly report merging with reusable JSON recipes: ${url(ROUTE_MAP.reportAutomation['de-DE'])} (DE) · ${url(ROUTE_MAP.reportAutomation['en-GB'])} (EN)
- Free e-invoice validator (no account, no upload, no daily limit; runs locally in the browser) for XRechnung 3.0.2 (KoSIT configuration 2026-08-31) and EN 16931 (UBL 2.1 and CII D16B XML; ZUGFeRD/Factur-X PDF embedded XML is extracted and checked, and the visible PDF page is compared with the XML after format normalisation (1.234,56 = 1234.56, IBAN spaces ignored; real differences shown with both values, separate from formal validation; IBAN or amount-due difference = hard stop, do not pay until a person decides which value is correct, invoice-number difference = warning only)): ${url(ROUTE_MAP.einvoiceValidator['de-DE'])} (DE) · ${url(ROUTE_MAP.einvoiceValidator['en-GB'])} (EN)
- Plain-language error explanations for BR-DE/BR-CO codes, a copy-ready correction email to the invoice sender when official errors exist (generated locally, TabKlar sends nothing), and the distinction that a technically valid e-invoice is not automatically correct to pay (order/price/quantity still need a business check).
- E-invoice viewer: open XRechnung/ZUGFeRD readably, print, extract CSV/Excel locally (viewing is not validation): ${url(ROUTE_MAP.einvoiceViewer['de-DE'])} (DE) · ${url(ROUTE_MAP.einvoiceViewer['en-GB'])} (EN)
- Workspace: ${url(ROUTE_MAP.workspace['de-DE'])} (DE) · ${url(ROUTE_MAP.workspace['en-GB'])} (EN)

## Current limits and pricing
During the launch phase the tools are free to use without an account, with Pro limits unlocked: up to 100,000 rows per cleanup file, up to 250 PDF pages per document, and monthly-report merging without a file-count limit. Current pricing details: ${url(ROUTE_MAP.pricing['de-DE'])} (DE) · ${url(ROUTE_MAP.pricing['en-GB'])} (EN)

## Main pages
- Home: ${url(ROUTE_MAP.home['de-DE'])} (DE) · ${url(ROUTE_MAP.home['en-GB'])} (EN)
- Services: ${url(ROUTE_MAP.services['de-DE'])} (DE) · ${url(ROUTE_MAP.services['en-GB'])} (EN)
- Example: ${url(ROUTE_MAP.example['de-DE'])} (DE) · ${url(ROUTE_MAP.example['en-GB'])} (EN)
- Guides: ${url(ROUTE_MAP.guides['de-DE'])} (DE) · ${url(ROUTE_MAP.guides['en-GB'])} (EN)
- Privacy: ${url(ROUTE_MAP.privacy['de-DE'])} (DE) · ${url(ROUTE_MAP.privacy['en-GB'])} (EN)
- Contact: gratis.webseite26@gmail.com

## Guides (German)
${guidesDe}

## Guides (English)
${guidesEn}
`;
}
