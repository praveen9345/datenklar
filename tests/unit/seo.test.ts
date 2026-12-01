import { describe, expect, it } from 'vitest';
import { GUIDE_ARTICLES, getGuidePath } from '../../src/content/articles';
import { computeSeoHeadData } from '../../src/config/seoMetadata';
import { buildLlmsFullTxt, buildLlmsTxt } from '../../src/i18n/llmsTxt';
import { translateRoutePath } from '../../src/i18n/routeMap';
import { buildLocalizedSitemapXml, validateHreflangAndCanonical } from '../../src/i18n/sitemapAndHreflang';

describe('DACH & EU SEO, GEO (llms.txt), Guides & Schema.org Graph', () => {
  it('provides 6 bilingual guides with Answer-First blocks, HowTo steps, FAQs, and clean slug translation', () => {
    expect(GUIDE_ARTICLES.length).toBe(6);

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

  it('includes Guides hub and all bilingual articles in sitemap.xml with valid reciprocal hreflang tags', () => {
    const origin = 'https://tabklar.example';
    const xml = buildLocalizedSitemapXml(origin);
    const report = validateHreflangAndCanonical(origin, xml);

    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.routePairCount).toBe(18);
    expect(report.urlCount).toBe(36);
    expect(xml).toContain('/de/ratgeber');
    expect(xml).toContain('/en/guides');
    expect(xml).toContain('/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(xml).toContain('/en/guides/clean-datev-csv-excel-without-cloud');
  });

  it('generates llms.txt and llms-full.txt with exact pricing, GDPR architecture, and guide references', () => {
    const origin = 'https://tabklar.example';
    const llms = buildLlmsTxt(origin);
    const llmsFull = buildLlmsFullTxt(origin);

    expect(llms).toContain('# TabKlar');
    expect(llms).toContain('€5 / month');
    expect(llms).toContain('€29 / month');
    expect(llms).toContain('100,000 rows');
    expect(llms).toContain('https://tabklar.example/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(llms).toContain('https://tabklar.example/en/guides/clean-datev-csv-excel-without-cloud');

    expect(llmsFull).toContain('# Frequently Asked Questions (DE)');
    expect(llmsFull).toContain('# Frequently Asked Questions (EN)');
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
  });
});
