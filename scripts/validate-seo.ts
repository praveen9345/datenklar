import dotenv from 'dotenv';
dotenv.config();

import { isProductionOriginValid, normalizeOrigin } from '../src/config/domain';
import { ROUTE_MAP } from '../src/i18n/routeMap';
import { buildLocalizedSitemapXml, validateHreflangAndCanonical } from '../src/i18n/sitemapAndHreflang';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const originArgIndex = args.indexOf('--origin');
const cliOrigin = originArgIndex !== -1 ? args[originArgIndex + 1] : undefined;

const candidateOrigin = normalizeOrigin(cliOrigin || process.env.PRODUCTION_DOMAIN || process.env.APP_URL || '');
const origin = candidateOrigin || 'https://preview.example';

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
