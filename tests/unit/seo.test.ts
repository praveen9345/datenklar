import { describe, expect, it } from 'vitest';
import { GUIDE_ARTICLES, getGuidePath } from '../../src/content/articles';
import { computeSeoHeadData } from '../../src/config/seoMetadata';
import { buildLlmsTxt } from '../../src/i18n/llmsTxt';
import { translateRoutePath } from '../../src/i18n/routeMap';
import { buildLocalizedSitemapXml, validateHreflangAndCanonical } from '../../src/i18n/sitemapAndHreflang';

describe('SEO, llms.txt, Guides & Schema.org (anti-spam trimmed)', () => {
  it('provides 47 bilingual guides with Answer-First blocks, HowTo steps, FAQs, and clean slug translation', () => {
    expect(GUIDE_ARTICLES.length).toBe(47);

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

  it('sitemap: 120 URLs, de/en/x-default hreflang only, no changefreq/priority, honest lastmod', () => {
    const origin = 'https://tabklar.example';
    const xml = buildLocalizedSitemapXml(origin);
    const report = validateHreflangAndCanonical(origin, xml);

    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.routePairCount).toBe(60);
    expect(report.urlCount).toBe(120);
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
    expect(xml).toContain('hreflang="en"');
    expect(xml).toContain('hreflang="x-default"');
    expect(xml).not.toContain('hreflang="de-AT"');
    expect(xml).not.toContain('<changefreq>');
    expect(xml).not.toContain('<priority>');
    // German URLs appear first in sitemap before European English fallback URLs
    expect(xml.indexOf('<loc>https://tabklar.example/de/ratgeber/</loc>')).toBeLessThan(
      xml.indexOf('<loc>https://tabklar.example/en/</loc>')
    );
  });

  it('llms.txt is a short factual index without absolutes or unbuyable prices', () => {
    const llms = buildLlmsTxt('https://tabklar.example');
    expect(llms).toContain('# TabKlar');
    expect(llms).toContain('100,000 rows');
    expect(llms).toContain('anonymous usage counter');
    expect(llms).toContain('https://tabklar.example/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(llms).toContain('https://tabklar.example/en/guides/clean-datev-csv-excel-without-cloud');
    expect(llms).not.toContain('Garantie');
    expect(llms).not.toContain('100 %');
    expect(llms).not.toContain('100%');
    expect(llms).not.toContain('unbegrenzt');
    expect(llms).not.toContain('llms-full');
    expect(llms.length).toBeLessThan(18000);
  });

  it('JSON-LD trimmed: no FAQ/HowTo/Speakable, Organization home-only, free-only offer without InStock', () => {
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
    expect(articleTypes).not.toContain('Organization');
    expect(articleTypes).toContain('BreadcrumbList');
    expect(articleTypes).toContain('TechArticle');
    expect(articleTypes).not.toContain('HowTo');
    expect(articleTypes).not.toContain('FAQPage');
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
    expect(listItems?.length).toBe(47);

    const seoHomeDe = computeSeoHeadData({
      routeKey: 'home',
      locale: 'de-DE',
      origin: 'https://tabklar.example',
    });
    const orgSchema = seoHomeDe.jsonLdScripts.find((s) => s['@type'] === 'Organization');
    expect(orgSchema?.email).toBe('gratis.webseite26@gmail.com');
    expect(orgSchema?.alternateName).toBeUndefined();
    expect(orgSchema?.areaServed).toBeUndefined();
    const webPage = seoHomeDe.jsonLdScripts.find((s) => s['@type'] === 'WebPage');
    expect(webPage?.speakable).toBeUndefined();
    const software = seoHomeDe.jsonLdScripts.find((s) => Array.isArray(s['@type']));
    const offers = software?.offers as { price?: string; availability?: string } | undefined;
    expect(offers?.price).toBe('0');
    expect(offers?.availability).toBeUndefined();
    expect(JSON.stringify(seoHomeDe.jsonLdScripts)).not.toContain('InStock');

    const llmsEn = buildLlmsTxt('https://tabklar.example');
    expect(llmsEn).toContain('/en/excel-cleanup');
    expect(llmsEn).toContain('/en/pdf-to-excel');
    expect(llmsEn).toContain('/en/monthly-report-automation');
    expect(llmsEn).toContain('/de/werkzeug/e-rechnung-pruefen');
  });
});
