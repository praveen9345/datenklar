import dotenv from 'dotenv';
dotenv.config();

import fs from 'node:fs';
import path from 'node:path';
import { DIRECTORY_INDEX_PATHS, isProductionOriginValid, normalizeOrigin } from '../src/config/domain';
import { ROUTE_MAP } from '../src/i18n/routeMap';
import {
  buildLocalizedSitemapXml,
  getIndexableSitemapEntries,
  validateHreflangAndCanonical,
} from '../src/i18n/sitemapAndHreflang';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const originArgIndex = args.indexOf('--origin');
const cliOrigin = originArgIndex !== -1 ? args[originArgIndex + 1] : undefined;

const candidateOrigin = normalizeOrigin(
  cliOrigin || process.env.VITE_PRODUCTION_DOMAIN || process.env.PRODUCTION_DOMAIN || process.env.URL || ''
);
const origin = candidateOrigin || 'https://tabklar.com';

if (strict && !isProductionOriginValid(candidateOrigin)) {
  console.error(
    `SEO validation FAILED (--strict): Invalid or missing HTTPS canonical PRODUCTION_DOMAIN (${candidateOrigin || 'unset'})`
  );
  process.exit(1);
}

const xml = buildLocalizedSitemapXml(origin);
const report = validateHreflangAndCanonical(origin, xml);

// Verify route map uniqueness across both locales
const seenDe = new Set<string>();
const seenEn = new Set<string>();
for (const [key, paths] of Object.entries(ROUTE_MAP)) {
  if (seenDe.has(paths['de-DE'])) {
    report.errors.push(`Duplicate de-DE path for key ${key}: ${paths['de-DE']}`);
  }
  if (seenEn.has(paths['en-GB'])) {
    report.errors.push(`Duplicate en-GB path for key ${key}: ${paths['en-GB']}`);
  }
  seenDe.add(paths['de-DE']);
  seenEn.add(paths['en-GB']);
}

// Verify pre-rendered dist/ artifacts when dist/ exists
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  for (const requiredFile of ['sitemap.xml', 'robots.txt', 'llms.txt', '404.html', 'site.webmanifest', 'og-image.jpg']) {
    if (!fs.existsSync(path.join(distDir, requiredFile))) {
      report.errors.push(`Missing built SEO/GEO artifact in dist/: ${requiredFile}`);
    }
  }
  const builtSitemap = fs.existsSync(path.join(distDir, 'sitemap.xml'))
    ? fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf-8')
    : '';
  if (builtSitemap && !builtSitemap.includes(`<loc>${origin}/de/</loc>`)) {
    report.errors.push(`Built dist/sitemap.xml does not match expected canonical origin (${origin})`);
  }
  const entries = getIndexableSitemapEntries(origin);
  for (const entry of entries) {
    const pathname = new URL(entry.loc).pathname.replace(/^\/+|\/+$/g, '');
    const flatPath = path.join(distDir, `${pathname}.html`);
    const dirIndexPath = path.join(distDir, pathname, 'index.html');
    // Parent routes are directory index pages; leaf routes are flat .html.
    // Having both forms for one route makes Netlify redirect /de to itself.
    const isDirectoryIndex = DIRECTORY_INDEX_PATHS.has(`/${pathname}`);
    const htmlPath = isDirectoryIndex ? dirIndexPath : flatPath;
    if (fs.existsSync(flatPath) && fs.existsSync(dirIndexPath)) {
      report.errors.push(`Both flat .html and directory index.html exist (Netlify redirect loop): /${pathname}`);
    }
    if (!fs.existsSync(htmlPath)) {
      report.errors.push(`Missing pre-rendered HTML for sitemap URL: /${pathname}`);
    } else {
      const html = fs.readFileSync(htmlPath, 'utf-8');
      if (!html.includes('rel="canonical"')) {
        report.errors.push(`Pre-rendered HTML missing rel="canonical": /${pathname}`);
      }
      if (!html.includes('hreflang="de"') || !html.includes('hreflang="en"') || !html.includes('hreflang="x-default"') || html.includes('hreflang="de-AT"') || html.includes('name="keywords"')) {
        report.errors.push(`Pre-rendered HTML hreflang/keywords not trimmed (de/en/x-default, no meta keywords): /${pathname}`);
      }
      if (!html.includes('application/ld+json')) {
        report.errors.push(`Pre-rendered HTML missing JSON-LD structured data: /${pathname}`);
      }
      if (!html.includes('property="og:url"') || !html.includes('name="twitter:card"')) {
        report.errors.push(`Pre-rendered HTML missing OpenGraph/Twitter card metadata: /${pathname}`);
      }
      const ogLocaleMatches = html.match(/property="og:locale"/g) ?? [];
      if (ogLocaleMatches.length !== 1) {
        report.errors.push(`Expected exactly 1 og:locale tag (found ${ogLocaleMatches.length}) in /${pathname}`);
      }
      const contentLangMatches = html.match(/name="content-language"/g) ?? [];
      if (contentLangMatches.length !== 1) {
        report.errors.push(`Expected exactly 1 content-language tag (found ${contentLangMatches.length}) in /${pathname}`);
      }
      const decodeEntities = (s: string) =>
        s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const titleMatch = html.match(/<title>([^<]*)<\/title>/);
      const visibleTitle = titleMatch ? decodeEntities(titleMatch[1]) : '';
      if (!titleMatch || visibleTitle.length < 15 || visibleTitle.length > 65) {
        report.errors.push(`Title length out of optimal bounds (${visibleTitle.length} chars) in /${pathname}`);
      }
      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
      const visibleDesc = descMatch ? decodeEntities(descMatch[1]) : '';
      if (!descMatch || visibleDesc.length < 95 || visibleDesc.length > 165) {
        report.errors.push(`Meta description length out of optimal bounds (${visibleDesc.length} chars) in /${pathname}`);
      }
    }
  }
}

if (!report.valid || report.errors.length > 0) {
  console.error('SEO / hreflang / sitemap validation FAILED:');
  for (const err of report.errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `SEO / hreflang / sitemap validation PASSED (${report.routePairCount} route pairs, ${report.urlCount} indexable URLs, origin=${origin}).`
);
