import { buildCanonicalUrl, normalizeOrigin } from '../config/domain';
import { getAllGuideRoutePairs } from '../content/articles';
import { ROUTE_MAP, type PublicRouteKey } from './routeMap';

const EXCLUDED_INDEX_ROUTES: ReadonlySet<PublicRouteKey> = new Set(['thankYou']);

export interface SitemapUrlEntry {
  routeKey: string;
  locale: 'de-DE' | 'en-GB';
  loc: string;
  de: string;
  en: string;
  xDefault: string;
  lastMod?: string;
  changeFreq: 'weekly' | 'monthly';
  priority: string;
}

function getRouteSeoHints(
  key: PublicRouteKey,
  locale: 'de-DE' | 'en-GB'
): { changeFreq: 'weekly' | 'monthly'; priority: string } {
  const isDe = locale === 'de-DE';
  if (key === 'home' || key === 'workspace') {
    return { changeFreq: 'weekly', priority: isDe ? '1.0' : '0.85' };
  }
  if (key === 'einvoiceValidator' || key === 'guides' || key === 'pricing' || key === 'services') {
    return { changeFreq: 'weekly', priority: isDe ? '0.95' : key === 'einvoiceValidator' ? '0.85' : '0.80' };
  }
  if (key === 'excelCleanup' || key === 'pdfToExcel' || key === 'reportAutomation' || key === 'example') {
    return { changeFreq: 'monthly', priority: isDe ? '0.90' : '0.75' };
  }
  if (key === 'privacy' || key === 'terms') {
    return { changeFreq: 'monthly', priority: isDe ? '0.40' : '0.35' };
  }
  return { changeFreq: 'monthly', priority: isDe ? '0.75' : '0.65' };
}

export function getIndexableSitemapEntries(origin: string): SitemapUrlEntry[] {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const deEntries: SitemapUrlEntry[] = [];
  const enEntries: SitemapUrlEntry[] = [];

  for (const [key, paths] of Object.entries(ROUTE_MAP) as Array<[PublicRouteKey, Record<'de-DE' | 'en-GB', string>]>) {
    if (EXCLUDED_INDEX_ROUTES.has(key)) continue;
    const de = buildCanonicalUrl(cleanOrigin, paths['de-DE']);
    const en = buildCanonicalUrl(cleanOrigin, paths['en-GB']);
    deEntries.push({
      routeKey: key,
      locale: 'de-DE',
      loc: de,
      de,
      en,
      xDefault: de,
      ...getRouteSeoHints(key, 'de-DE'),
    });
    enEntries.push({
      routeKey: key,
      locale: 'en-GB',
      loc: en,
      de,
      en,
      xDefault: de,
      ...getRouteSeoHints(key, 'en-GB'),
    });
  }

  for (const articlePair of getAllGuideRoutePairs()) {
    const de = buildCanonicalUrl(cleanOrigin, articlePair['de-DE']);
    const en = buildCanonicalUrl(cleanOrigin, articlePair['en-GB']);
    deEntries.push({
      routeKey: `guide:${articlePair.id}`,
      locale: 'de-DE',
      loc: de,
      de,
      en,
      xDefault: de,
      lastMod: articlePair.updatedIso,
      changeFreq: 'monthly',
      priority: '0.90',
    });
    enEntries.push({
      routeKey: `guide:${articlePair.id}`,
      locale: 'en-GB',
      loc: en,
      de,
      en,
      xDefault: de,
      lastMod: articlePair.updatedIso,
      changeFreq: 'monthly',
      priority: '0.75',
    });
  }

  // German (DACH primary market) URLs first, followed by European English (EU secondary market)
  return [...deEntries, ...enEntries];
}

export function buildLocalizedSitemapXml(origin: string, lastModIso = new Date().toISOString().slice(0, 10)): string {
  const entries = getIndexableSitemapEntries(origin);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastMod ?? lastModIso}</lastmod>
    <changefreq>${entry.changeFreq}</changefreq>
    <priority>${entry.priority}</priority>
    <xhtml:link rel="alternate" hreflang="de" href="${entry.de}" />
    <xhtml:link rel="alternate" hreflang="de-DE" href="${entry.de}" />
    <xhtml:link rel="alternate" hreflang="de-AT" href="${entry.de}" />
    <xhtml:link rel="alternate" hreflang="de-CH" href="${entry.de}" />
    <xhtml:link rel="alternate" hreflang="en" href="${entry.en}" />
    <xhtml:link rel="alternate" hreflang="en-GB" href="${entry.en}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${entry.xDefault}" />
  </url>`
  )
  .join('\n')}
</urlset>`;
}

export interface HreflangValidationReport {
  valid: boolean;
  errors: string[];
  routePairCount: number;
  urlCount: number;
}

export function validateHreflangAndCanonical(origin: string, sitemapXml?: string): HreflangValidationReport {
  const errors: string[] = [];
  const cleanOrigin = normalizeOrigin(origin);
  if (!cleanOrigin) {
    errors.push('Canonical origin is invalid or empty');
    return { valid: false, errors, routePairCount: 0, urlCount: 0 };
  }

  const entries = getIndexableSitemapEntries(cleanOrigin);
  const seenLocs = new Set<string>();
  const deToEn = new Map<string, string>();
  const enToDe = new Map<string, string>();

  for (const entry of entries) {
    if (seenLocs.has(entry.loc)) {
      errors.push(`Duplicate sitemap URL: ${entry.loc}`);
    }
    seenLocs.add(entry.loc);

    if (entry.loc.includes('/admin') || entry.loc.includes('/api') || entry.loc.includes('/danke') || entry.loc.includes('/thank-you')) {
      errors.push(`Non-indexable URL leaked into sitemap: ${entry.loc}`);
    }
    if (!entry.loc.startsWith(cleanOrigin) || !entry.de.startsWith(cleanOrigin) || !entry.en.startsWith(cleanOrigin)) {
      errors.push(`Inconsistent canonical origin for ${entry.loc}`);
    }
    if (entry.xDefault !== entry.de) {
      errors.push(`x-default mismatch for ${entry.loc}`);
    }

    if (entry.locale === 'de-DE') {
      deToEn.set(entry.de, entry.en);
    } else {
      enToDe.set(entry.en, entry.de);
    }
  }

  for (const [deUrl, enUrl] of deToEn.entries()) {
    if (enToDe.get(enUrl) !== deUrl) {
      errors.push(`Missing reciprocal hreflang link between ${deUrl} and ${enUrl}`);
    }
  }

  if (sitemapXml) {
    for (const entry of entries) {
      if (!sitemapXml.includes(`<loc>${entry.loc}</loc>`)) {
        errors.push(`Generated XML missing <loc>${entry.loc}</loc>`);
      }
    }
    if (sitemapXml.includes('/admin') || sitemapXml.includes('/danke') || sitemapXml.includes('/thank-you')) {
      errors.push('Generated XML contains restricted/noindex route');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    routePairCount: deToEn.size,
    urlCount: entries.length,
  };
}
