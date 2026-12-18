import { describe, expect, it } from 'vitest';
import { GUIDE_ARTICLES, getGuidePath } from '../../src/content/articles';
import { computeSeoHeadData } from '../../src/config/seoMetadata';
import { buildLlmsFullTxt, buildLlmsTxt } from '../../src/i18n/llmsTxt';
import { translateRoutePath } from '../../src/i18n/routeMap';
import { buildLocalizedSitemapXml, validateHreflangAndCanonical } from '../../src/i18n/sitemapAndHreflang';

describe('DACH & EU SEO, GEO (llms.txt), Guides & Schema.org Graph', () => {
  it('provides 43 bilingual guides with Answer-First blocks, HowTo steps, FAQs, and clean slug translation', () => {
    expect(GUIDE_ARTICLES.length).toBe(43);

    for (const article of GUIDE_ARTICLES) {
      for (const locale of ['de-DE', 'en-GB'] as const) {
        const loc = article.locales[locale];
        expect(loc.seoTitle.length).toBeGreaterThanOrEqual(30);
        expect(loc.metaDescription.length).toBeGreaterThanOrEqual(110);
        expect(loc.directAnswer.split(/\s+/).length).toBeGreaterThanOrEqual(25);
        expect(loc.howToSteps.length).toBeGreaterThanOrEqual(3);
        expect(loc.faqs.length).toBeGreaterThanOrEqual(2);
      }

      const dePath = getGuidePath(article, 'de-DE');
      const enPath = getGuidePath(article, 'en-GB');
      expect(translateRoutePath(dePath, 'en-GB')).toBe(enPath);
      expect(translateRoutePath(enPath, 'de-DE')).toBe(dePath);
    }
  });

  it('includes Guides hub and all bilingual articles in sitemap.xml with German-first priority and valid DACH + EU hreflang tags', () => {
    const origin = 'https://tabklar.example';
    const xml = buildLocalizedSitemapXml(origin);
    const report = validateHreflangAndCanonical(origin, xml);

    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.routePairCount).toBe(56);
    expect(report.urlCount).toBe(112);
    expect(xml).toContain('/de/ratgeber');
    expect(xml).toContain('/en/guides');
    expect(xml).toContain('/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(xml).toContain('/en/guides/clean-datev-csv-excel-without-cloud');
    expect(xml).toContain('/de/ratgeber/shopify-monatsreport-excel-automatisieren');
    expect(xml).toContain('/en/guides/automate-shopify-monthly-report-excel');
    expect(xml).toContain('/de/ratgeber/xrechnung-br-de-15-leitweg-id-bt10-beheben');
    expect(xml).toContain('/en/guides/fix-xrechnung-br-de-15-leitweg-id-bt10');
    expect(xml).toContain('/de/ratgeber/xrechnung-skonto-richtig-angeben-br-de-18');
    expect(xml).toContain('/en/guides/xrechnung-skonto-early-payment-discount-br-de-18');
    expect(xml).toContain('/de/ratgeber/e-rechnung-sicherheit-zugferd-pdf-xml-xxe-abwehr');
    expect(xml).toContain('/en/guides/einvoice-security-zugferd-pdf-spoofed-xml-xxe-triage');
    expect(xml).toContain('hreflang="de"');
    expect(xml).toContain('hreflang="de-AT"');
    expect(xml).toContain('hreflang="de-CH"');
    expect(xml).toContain('hreflang="en"');
    // German URLs appear first in sitemap before European English fallback URLs
    expect(xml.indexOf('<loc>https://tabklar.example/de/ratgeber/</loc>')).toBeLessThan(
      xml.indexOf('<loc>https://tabklar.example/en/</loc>')
    );
  });

  it('generates German-first llms.txt and llms-full.txt with exact pricing, GDPR architecture, and guide references', () => {
    const origin = 'https://tabklar.example';
    const llms = buildLlmsTxt(origin);
    const llmsFull = buildLlmsFullTxt(origin);

    expect(llms).toContain('# TabKlar');
    expect(llms).toContain('100.000 Zeilen');
    expect(llms).toContain('5 € / Monat');
    expect(llms).toContain('€5 / month');
    expect(llms).toContain('€29 / month');
    expect(llms).toContain('100,000 rows');
    expect(llms).toContain('Alle 43 deutschen Praxisleitfäden');
    expect(llms).toContain('All 43 practical B2B guides');
    expect(llms).toContain('https://tabklar.example/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(llms).toContain('https://tabklar.example/en/guides/clean-datev-csv-excel-without-cloud');
    expect(llms).toContain('https://tabklar.example/de/ratgeber/xrechnung-br-de-15-leitweg-id-bt10-beheben');
    expect(llms).toContain('https://tabklar.example/en/guides/fix-xrechnung-br-de-15-leitweg-id-bt10');
    expect(llms.indexOf('## Deutsche Hauptseiten')).toBeLessThan(llms.indexOf('## European English Secondary Market'));

    expect(llmsFull).toContain('# Frequently Asked Questions (DE)');
    expect(llmsFull).toContain('# Frequently Asked Questions (EN)');
    expect(llmsFull.indexOf('# Frequently Asked Questions (DE)')).toBeLessThan(
      llmsFull.indexOf('# Frequently Asked Questions (EN)')
    );
    expect(llmsFull).toContain('Direct Answer');
  });

  it('emits clean spam-free JSON-LD: TechArticle/HowTo/FAQPage on tutorial articles, omits HowTo on conceptual guides, and restricts SoftwareApplication to product pages', () => {
    const firstGuide = GUIDE_ARTICLES[0];
    const seoArticle = computeSeoHeadData({
      routeKey: 'guides',
      locale: 'de-DE',
      origin: 'https://tabklar.example',
      article: firstGuide,
    });

    expect(seoArticle.ogType).toBe('article');
    expect(seoArticle.ogLocale).toBe('de_DE');
    expect(seoArticle.ogLocaleAlternate).toBe('en_GB');
    expect(seoArticle.ogImageUrl).toBe('https://tabklar.example/og-image.jpg');

    const articleTypes = seoArticle.jsonLdScripts.flatMap((s) =>
      Array.isArray(s['@type']) ? s['@type'] : [s['@type']]
    );
    expect(articleTypes).toContain('Organization');
    expect(articleTypes).toContain('BreadcrumbList');
    expect(articleTypes).toContain('TechArticle');
    expect(articleTypes).toContain('HowTo');
    expect(articleTypes).toContain('FAQPage');
    expect(articleTypes).not.toContain('SoftwareApplication');

    const shopifyGuide = GUIDE_ARTICLES.find((a) => a.id === 'shopify-monthly-report-excel');
    const seoShopify = computeSeoHeadData({
      routeKey: 'guides',
      locale: 'de-DE',
      origin: 'https://tabklar.example',
      article: shopifyGuide,
    });
    const techArticle = seoShopify.jsonLdScripts.find((s) => s['@type'] === 'TechArticle');
    expect(Array.isArray(techArticle?.citation)).toBe(true);
    expect((techArticle?.citation as unknown[]).length).toBeGreaterThanOrEqual(4);

    const privacyGuide = GUIDE_ARTICLES.find((a) => a.id === 'gdpr-local-vs-ai-cloud');
    const seoPrivacy = computeSeoHeadData({
      routeKey: 'guides',
      locale: 'en-GB',
      origin: 'https://tabklar.example',
      article: privacyGuide,
    });
    const privacyTypes = seoPrivacy.jsonLdScripts.flatMap((s) =>
      Array.isArray(s['@type']) ? s['@type'] : [s['@type']]
    );
    expect(privacyTypes).toContain('TechArticle');
    expect(privacyTypes).not.toContain('HowTo');

    const seoPricing = computeSeoHeadData({
      routeKey: 'pricing',
      locale: 'en-GB',
      origin: 'https://tabklar.example',
    });
    const pricingTypes = seoPricing.jsonLdScripts.flatMap((s) =>
      Array.isArray(s['@type']) ? s['@type'] : [s['@type']]
    );
    expect(pricingTypes).toContain('SoftwareApplication');

    const seoGuidesHub = computeSeoHeadData({
      routeKey: 'guides',
      locale: 'de-DE',
      origin: 'https://tabklar.example',
    });
    const collection = seoGuidesHub.jsonLdScripts.find((s) => s['@type'] === 'CollectionPage');
    const listItems = (collection?.mainEntity as { itemListElement?: unknown[] } | undefined)?.itemListElement;
    expect(Array.isArray(listItems)).toBe(true);
    expect(listItems?.length).toBe(43);

    const seoHomeDe = computeSeoHeadData({
      routeKey: 'home',
      locale: 'de-DE',
      origin: 'https://tabklar.example',
    });
    const orgSchema = seoHomeDe.jsonLdScripts.find((s) => s['@type'] === 'Organization');
    expect((orgSchema?.contactPoint as { email?: string } | undefined)?.email).toBe('gratis.webseite26@gmail.com');
    const webPage = seoHomeDe.jsonLdScripts.find((s) => s['@type'] === 'WebPage');
    expect((webPage?.speakable as { '@type'?: string } | undefined)?.['@type']).toBe('SpeakableSpecification');

    const llmsEn = buildLlmsTxt('https://tabklar.example');
    expect(llmsEn).toContain('/en/excel-cleanup');
    expect(llmsEn).toContain('/en/pdf-to-excel');
    expect(llmsEn).toContain('/en/monthly-report-automation');
    expect(llmsEn).toContain('/en/file-assessment');
    expect(llmsEn).toContain('BR-DE-15');
  });
});
