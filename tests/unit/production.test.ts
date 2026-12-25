import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCanonicalUrl, isProductionOriginValid, normalizeOrigin } from '../../src/config/domain';
import { getFeatureFlags } from '../../src/config/featureFlags';
import { getMolliePaymentLink, hasAnyMolliePaymentLink } from '../../src/config/payments';
import { evaluateProductionReadiness, evaluatePublicConfigurationStatus } from '../../src/domain/productionReadiness';
import { buildLocalizedSitemapXml, validateHreflangAndCanonical } from '../../src/i18n/sitemapAndHreflang';

describe('Netlify Static Production: Domain, Sitemap & Hreflang', () => {
  it('validates canonical HTTPS production origins and rejects placeholder/localhost domains', () => {
    expect(normalizeOrigin('HTTPS://TabKlar.DE/')).toBe('https://tabklar.de');
    expect(isProductionOriginValid('https://tabklar.de')).toBe(true);
    expect(isProductionOriginValid('http://tabklar.de')).toBe(false);
    expect(isProductionOriginValid('https://localhost:3000')).toBe(false);
    expect(isProductionOriginValid('https://example.invalid')).toBe(false);
    expect(buildCanonicalUrl('https://tabklar.de/', '/en/pdf-to-excel/')).toBe(
      'https://tabklar.de/en/pdf-to-excel'
    );
  });

  it('builds localized sitemap XML with symmetric de-DE/en-GB hreflang links including workspace and excluding thankYou', () => {
    const origin = 'https://tabklar.de';
    const xml = buildLocalizedSitemapXml(origin);
    const validation = validateHreflangAndCanonical(origin, xml);

    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(validation.routePairCount).toBe(62);
    expect(validation.urlCount).toBe(124);
    expect(xml).toContain('<loc>https://tabklar.de/de/pdf-in-excel</loc>');
    expect(xml).toContain('<loc>https://tabklar.de/de/werkzeug/e-rechnung-pruefen</loc>');
    expect(xml).toContain('<loc>https://tabklar.de/en/tool/e-invoice-validator</loc>');
    expect(xml).toContain('<loc>https://tabklar.de/en/workspace</loc>');
    expect(xml).toContain('<loc>https://tabklar.de/de/werkzeug/</loc>');
    expect(xml).toContain('hreflang="en" href="https://tabklar.de/en/pdf-to-excel"');
    expect(xml).toContain('hreflang="x-default" href="https://tabklar.de/de/pdf-in-excel"');
    expect(xml).not.toContain('/admin');
    expect(xml).not.toContain('/danke');
    expect(xml).not.toContain('/thank-you');
  });
});

describe('Netlify Static Production: Readiness, Netlify Drop Files & Mollie Config', () => {
  it('surfaces blocking warnings across legal, operator, and language when incomplete', () => {
    const report = evaluateProductionReadiness({
      translationParityOk: false,
      unresolvedPlaceholdersCount: 2,
      legalReviewConfirmed: false,
      configuredOrigin: '',
      hreflangValid: false,
    });

    expect(report.ready).toBe(false);
    expect(report.blockedCategories).toEqual(expect.arrayContaining(['legal', 'operator', 'language']));
    expect(report.blockingCount).toBeGreaterThanOrEqual(5);

    const publicReport = evaluatePublicConfigurationStatus();
    expect(publicReport.ready).toBe(false);
    expect(publicReport.blockedCategories).toContain('legal');
    expect(publicReport.blockedCategories).toContain('operator');
    expect(publicReport.blockedCategories).toContain('language');
  });

  it('includes Netlify config files, keeps .env.example free of secrets, and validates Mollie links', () => {
    const root = process.cwd();
    const envExample = fs.readFileSync(path.join(root, '.env.example'), 'utf-8');
    expect(envExample).not.toContain('SESSION_SECRET');
    expect(envExample).not.toContain('GEMINI_API_KEY');
    expect(envExample).toContain('VITE_PRODUCTION_DOMAIN');

    const netlifyToml = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf-8');
    expect(netlifyToml).not.toMatch(/from\s*=\s*"\/(?:de|en)\/"/);
    expect(netlifyToml).toContain('from = "/de.html"');
    expect(netlifyToml).toContain('to = "/de/"');
    expect(netlifyToml).not.toContain('to = "/de.html"');
    expect(netlifyToml).not.toContain(':splat');
    const redirects = fs.readFileSync(path.join(root, 'public/_redirects'), 'utf-8');
    expect(redirects).not.toMatch(/^\/(?:de|en)\/\s+\/(?:de|en)\s+301!?/m);
    expect(redirects).toContain('/de.html /de/ 301');
    expect(redirects).toContain('/en.html /en/ 301');
    expect(redirects).not.toContain('301!'); // Netlify force syntax is not valid on Cloudflare Pages
    expect(redirects).not.toContain('/de /de.html');
    expect(redirects).not.toContain(':splat');
    expect(redirects).not.toContain('/* /index.html 200'); // no soft-404 catch-all
    expect(redirects).toContain('/ /de/ 301');
    expect(fs.existsSync(path.join(root, 'public/404.html'))).toBe(true);
    const headers = fs.readFileSync(path.join(root, 'public/_headers'), 'utf-8');
    expect(headers).toContain('Strict-Transport-Security');
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    // Regression 2026-12-20: validator worker evals hash-verified SaxonJS;
    // without 'unsafe-eval' live schematron silently returns no findings.
    expect(headers).toContain("script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' blob:");

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
    expect(indexHtml).not.toContain('data-netlify'); // Cloudflare Pages: no Netlify Forms
    expect(fs.existsSync(path.join(root, 'functions/api/assessment.js'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'functions/api/verify-license.js'))).toBe(true);

    const flags = getFeatureFlags();
    expect(flags.ENABLE_LOCAL_PROCESSING).toBe(true);
    expect(flags.ENABLE_ANALYTICS).toBe(true); // anonymous usage counter on by default
    expect(flags.ENABLE_MARKETING_COOKIES).toBe(false);

    expect(hasAnyMolliePaymentLink()).toBe(false);
    expect(getMolliePaymentLink('pro')).toBeNull();
    expect(getMolliePaymentLink('team')).toBeNull();
  });
});
