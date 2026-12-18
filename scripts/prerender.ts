import dotenv from 'dotenv';
dotenv.config();

import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { I18nextProvider } from 'react-i18next';
import { StaticRouter, Route, Routes } from 'react-router-dom';

import i18n, { setActiveLocale } from '../src/i18n/index';
import deFaq from '../src/i18n/de-DE/faq.json';
import enFaq from '../src/i18n/en-GB/faq.json';

import { AssessmentProvider } from '../src/context/AssessmentContext';
import { FeedbackProvider } from '../src/context/FeedbackContext';
import { Layout } from '../src/components/Layout';
import { DIRECTORY_INDEX_PATHS, normalizeOrigin } from '../src/config/domain';
import { computeSeoHeadData, type FaqItem } from '../src/config/seoMetadata';
import { getRouteKeyFromPath, type PublicRouteKey } from '../src/i18n/routeMap';
import { getGuideBySlug, type GuideArticle } from '../src/content/articles';
import { getIndexableSitemapEntries } from '../src/i18n/sitemapAndHreflang';
import type { SupportedLocale } from '../src/config/business';

import HomePage from '../src/pages/HomePage';
import ServicesOverviewPage from '../src/pages/ServicesOverviewPage';
import ServiceDetailPage from '../src/pages/ServiceDetailPage';
import AssessmentWizardPage from '../src/pages/AssessmentWizardPage';
import PricingPage from '../src/pages/PricingPage';
import ExamplePage from '../src/pages/ExamplePage';
import LegalPage from '../src/pages/LegalPages';
import ThankYouPage from '../src/pages/ThankYouPage';
import WorkspacePage from '../src/pages/WorkspacePage';
import GuidesPage from '../src/pages/GuidesPage';
import ArticlePage from '../src/pages/ArticlePage';
import EInvoiceValidatorPage from '../src/pages/EInvoiceValidatorPage';

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getVisibleFaqForRoute(routeKey: PublicRouteKey, locale: SupportedLocale): readonly FaqItem[] | undefined {
  if (
    routeKey === 'home' ||
    routeKey === 'excelCleanup' ||
    routeKey === 'pdfToExcel' ||
    routeKey === 'reportAutomation'
  ) {
    return (locale === 'de-DE' ? deFaq : enFaq).items;
  }
  return undefined;
}

function routeEl(
  routePath: string,
  locale: SupportedLocale,
  node: React.ReactElement
): React.ReactElement {
  return React.createElement(Route, {
    key: routePath,
    path: routePath,
    element: React.createElement(Layout, { locale, children: node }),
  });
}

function SsrRouterTree() {
  const routes: React.ReactElement[] = [
    routeEl('/de', 'de-DE', React.createElement(HomePage, { locale: 'de-DE' })),
    routeEl('/de/leistungen', 'de-DE', React.createElement(ServicesOverviewPage, { locale: 'de-DE' })),
    routeEl('/de/excel-bereinigung', 'de-DE', React.createElement(ServiceDetailPage, { locale: 'de-DE', serviceType: 'excelCleanup' })),
    routeEl('/de/pdf-in-excel', 'de-DE', React.createElement(ServiceDetailPage, { locale: 'de-DE', serviceType: 'pdfToExcel' })),
    routeEl('/de/monatsreport-automatisierung', 'de-DE', React.createElement(ServiceDetailPage, { locale: 'de-DE', serviceType: 'reportAutomation' })),
    routeEl('/de/werkzeug', 'de-DE', React.createElement(WorkspacePage, { locale: 'de-DE' })),
    routeEl('/de/werkzeug/e-rechnung-pruefen', 'de-DE', React.createElement(EInvoiceValidatorPage, { locale: 'de-DE' })),
    routeEl('/de/ratgeber', 'de-DE', React.createElement(GuidesPage, { locale: 'de-DE' })),
    routeEl('/de/ratgeber/:slug', 'de-DE', React.createElement(ArticlePage, { locale: 'de-DE' })),
    routeEl('/de/dateipruefung', 'de-DE', React.createElement(AssessmentWizardPage, { locale: 'de-DE' })),
    routeEl('/de/preise', 'de-DE', React.createElement(PricingPage, { locale: 'de-DE' })),
    routeEl('/de/beispiel', 'de-DE', React.createElement(ExamplePage, { locale: 'de-DE' })),
    routeEl('/de/datenschutz', 'de-DE', React.createElement(LegalPage, { locale: 'de-DE', kind: 'privacy' })),
    routeEl('/de/agb-hinweise', 'de-DE', React.createElement(LegalPage, { locale: 'de-DE', kind: 'terms' })),
    routeEl('/de/danke', 'de-DE', React.createElement(ThankYouPage, { locale: 'de-DE' })),

    routeEl('/en', 'en-GB', React.createElement(HomePage, { locale: 'en-GB' })),
    routeEl('/en/services', 'en-GB', React.createElement(ServicesOverviewPage, { locale: 'en-GB' })),
    routeEl('/en/excel-cleanup', 'en-GB', React.createElement(ServiceDetailPage, { locale: 'en-GB', serviceType: 'excelCleanup' })),
    routeEl('/en/pdf-to-excel', 'en-GB', React.createElement(ServiceDetailPage, { locale: 'en-GB', serviceType: 'pdfToExcel' })),
    routeEl('/en/monthly-report-automation', 'en-GB', React.createElement(ServiceDetailPage, { locale: 'en-GB', serviceType: 'reportAutomation' })),
    routeEl('/en/workspace', 'en-GB', React.createElement(WorkspacePage, { locale: 'en-GB' })),
    routeEl('/en/tool/e-invoice-validator', 'en-GB', React.createElement(EInvoiceValidatorPage, { locale: 'en-GB' })),
    routeEl('/en/guides', 'en-GB', React.createElement(GuidesPage, { locale: 'en-GB' })),
    routeEl('/en/guides/:slug', 'en-GB', React.createElement(ArticlePage, { locale: 'en-GB' })),
    routeEl('/en/file-assessment', 'en-GB', React.createElement(AssessmentWizardPage, { locale: 'en-GB' })),
    routeEl('/en/pricing', 'en-GB', React.createElement(PricingPage, { locale: 'en-GB' })),
    routeEl('/en/example', 'en-GB', React.createElement(ExamplePage, { locale: 'en-GB' })),
    routeEl('/en/privacy', 'en-GB', React.createElement(LegalPage, { locale: 'en-GB', kind: 'privacy' })),
    routeEl('/en/terms-notice', 'en-GB', React.createElement(LegalPage, { locale: 'en-GB', kind: 'terms' })),
    routeEl('/en/thank-you', 'en-GB', React.createElement(ThankYouPage, { locale: 'en-GB' })),
  ];
  return React.createElement(Routes, null, ...routes);
}

async function main() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const templatePath = path.join(distDir, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing built dist/index.html at ${templatePath}. Run vite build first.`);
  }

  const templateHtml = fs.readFileSync(templatePath, 'utf-8');
  const origin =
    normalizeOrigin(
      process.env.VITE_PRODUCTION_DOMAIN || process.env.PRODUCTION_DOMAIN || process.env.URL || ''
    ) || 'https://tabklar.com';

  const entries = getIndexableSitemapEntries(origin);
  const renderTargets: Array<{
    pathname: string;
    locale: SupportedLocale;
    routeKey: PublicRouteKey;
    article?: GuideArticle;
    noindex?: boolean;
  }> = entries.map((entry) => {
    const pathname = new URL(entry.loc).pathname;
    const article = pathname.startsWith('/de/ratgeber/')
      ? getGuideBySlug(pathname.slice('/de/ratgeber/'.length), 'de-DE')
      : pathname.startsWith('/en/guides/')
        ? getGuideBySlug(pathname.slice('/en/guides/'.length), 'en-GB')
        : undefined;
    const routeKey: PublicRouteKey = article ? 'guides' : getRouteKeyFromPath(pathname) ?? 'home';
    return { pathname, locale: entry.locale, routeKey, article };
  });

  // Also pre-render thank-you pages with explicit noindex so direct crawler hits never index them
  renderTargets.push(
    { pathname: '/de/danke', locale: 'de-DE', routeKey: 'thankYou', noindex: true },
    { pathname: '/en/thank-you', locale: 'en-GB', routeKey: 'thankYou', noindex: true }
  );

  let count = 0;

  for (const target of renderTargets) {
    await setActiveLocale(target.locale);
    const visibleFaq = getVisibleFaqForRoute(target.routeKey, target.locale);

    const seo = computeSeoHeadData({
      routeKey: target.routeKey,
      locale: target.locale,
      origin,
      article: target.article,
      visibleFaqItems: visibleFaq,
      noindex: target.noindex,
    });

    const appHtml = ReactDOMServer.renderToString(
      React.createElement(
        I18nextProvider,
        { i18n },
        React.createElement(
          AssessmentProvider,
          null,
          React.createElement(
            FeedbackProvider,
            null,
            React.createElement(
              StaticRouter,
              { location: target.pathname },
              React.createElement(SsrRouterTree)
            )
          )
        )
      )
    );

    const headInjection = [
      `<meta name="keywords" content="${escapeHtmlAttr(seo.keywords.join(', '))}" />`,
      `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<link rel="alternate" hreflang="de" href="${escapeHtmlAttr(seo.deUrl)}" />`,
      `<link rel="alternate" hreflang="de-DE" href="${escapeHtmlAttr(seo.deUrl)}" />`,
      `<link rel="alternate" hreflang="de-AT" href="${escapeHtmlAttr(seo.deUrl)}" />`,
      `<link rel="alternate" hreflang="de-CH" href="${escapeHtmlAttr(seo.deUrl)}" />`,
      `<link rel="alternate" hreflang="en" href="${escapeHtmlAttr(seo.enUrl)}" />`,
      `<link rel="alternate" hreflang="en-GB" href="${escapeHtmlAttr(seo.enUrl)}" />`,
      `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(seo.xDefaultUrl)}" />`,
      `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
      `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.title)}" />`,
      ...(seo.publishedIso ? [`<meta property="article:published_time" content="${escapeHtmlAttr(seo.publishedIso)}" />`] : []),
      ...(seo.modifiedIso ? [`<meta property="article:modified_time" content="${escapeHtmlAttr(seo.modifiedIso)}" />`] : []),
      ...seo.jsonLdScripts.map(
        (schema) => `<script type="application/ld+json" data-tabklar-ld="true">${JSON.stringify(schema)}</script>`
      ),
    ].join('\n    ');

    const html = templateHtml
      .replace(/<html lang="[^"]*">/, `<html lang="${seo.lang}">`)
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlAttr(seo.title)}</title>`)
      .replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
        `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`
      )
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`
      )
      .replace(
        /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:type" content="${seo.ogType}" />`
      )
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImageUrl)}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`
      )
      .replace(
        /<meta\s+name="content-language"\s+content="[^"]*"\s*\/?>/,
        `<meta name="content-language" content="${escapeHtmlAttr(seo.lang)}" />`
      )
      .replace(
        /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:locale" content="${escapeHtmlAttr(seo.ogLocale)}" />`
      )
      .replace(
        /<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:locale:alternate" content="${escapeHtmlAttr(seo.ogLocaleAlternate)}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImageUrl)}" />`
      )
      .replace(
        /<link\s+rel="sitemap"[^>]*>/,
        `<link rel="sitemap" type="application/xml" title="Sitemap" href="${escapeHtmlAttr(`${origin}/sitemap.xml`)}" />`
      )
      .replace('</head>', `    ${headInjection}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    // Leaf routes are flat .html files (dist/de/preise.html) served extensionless.
    // Parent routes with children (DIRECTORY_INDEX_PATHS) must be directory index
    // pages (dist/de/index.html): a flat dist/de.html beside a dist/de/ directory
    // makes Netlify answer /de with a 301 to itself (ERR_TOO_MANY_REDIRECTS).
    const cleanRelative = target.pathname.replace(/^\/+|\/+$/g, '');
    const outFile = DIRECTORY_INDEX_PATHS.has(`/${cleanRelative}`)
      ? path.join(distDir, cleanRelative, 'index.html')
      : path.join(distDir, `${cleanRelative}.html`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf-8');
    count += 1;
  }

  // Enrich root dist/index.html with German-first canonical, full DACH+EU hreflang hints, and noscript crawl links
  const rootHomeSeo = computeSeoHeadData({ routeKey: 'home', locale: 'de-DE', origin });
  const rootHeadInjection = [
    `<meta name="keywords" content="${escapeHtmlAttr(rootHomeSeo.keywords.join(', '))}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<link rel="alternate" hreflang="de" href="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<link rel="alternate" hreflang="de-DE" href="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<link rel="alternate" hreflang="de-AT" href="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<link rel="alternate" hreflang="de-CH" href="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtmlAttr(rootHomeSeo.enUrl)}" />`,
    `<link rel="alternate" hreflang="en-GB" href="${escapeHtmlAttr(rootHomeSeo.enUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(rootHomeSeo.xDefaultUrl)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(rootHomeSeo.deUrl)}" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(rootHomeSeo.title)}" />`,
    ...rootHomeSeo.jsonLdScripts.map(
      (schema) => `<script type="application/ld+json" data-tabklar-ld="true">${JSON.stringify(schema)}</script>`
    ),
  ].join('\n    ');
  const rootNoscriptNav = `<noscript><nav aria-label="TabKlar DACH & EU Navigation"><a href="/de">TabKlar Deutschland &amp; DACH (Startseite)</a> · <a href="/de/werkzeug">Browser-Datenwerkzeug</a> · <a href="/de/ratgeber">Ratgeber</a> · <a href="/de/preise">Preise</a> · <a href="/en">English (EU)</a></nav></noscript>`;
  const updatedRootHtml = templateHtml
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${escapeHtmlAttr(rootHomeSeo.ogImageUrl)}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${escapeHtmlAttr(rootHomeSeo.ogImageUrl)}" />`)
    .replace(
      /<link\s+rel="sitemap"[^>]*>/,
      `<link rel="sitemap" type="application/xml" title="Sitemap" href="${escapeHtmlAttr(`${origin}/sitemap.xml`)}" />`
    )
    .replace('</head>', `    ${rootHeadInjection}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"></div>\n    ${rootNoscriptNav}`);
  fs.writeFileSync(templatePath, updatedRootHtml, 'utf-8');

  console.log(`Static SEO pre-rendering complete: ${count} localized HTML pages generated in dist/.`);
}

main().catch((err) => {
  console.error('Static pre-rendering failed:', err);
  process.exit(1);
});
