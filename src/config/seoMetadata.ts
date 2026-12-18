import { businessConfig, type SupportedLocale } from './business';
import { buildCanonicalUrl, normalizeOrigin } from './domain';
import type { GuideArticle } from '../content/articles';
import { GUIDE_ROUTES, getGuideRoutePath } from '../content/guideRoutes';
import { ROUTE_MAP, type PublicRouteKey } from '../i18n/routeMap';
import deMetadata from '../i18n/de-DE/metadata.json';
import enMetadata from '../i18n/en-GB/metadata.json';
import deNavigation from '../i18n/de-DE/navigation.json';
import enNavigation from '../i18n/en-GB/navigation.json';

export interface FaqItem {
  q: string;
  a: string;
}

export interface ComputedSeoHead {
  lang: SupportedLocale;
  title: string;
  description: string;
  robots: string;
  canonicalUrl: string;
  deUrl: string;
  enUrl: string;
  xDefaultUrl: string;
  ogType: 'website' | 'article';
  ogLocale: string;
  ogLocaleAlternate: string;
  ogImageUrl: string;
  publishedIso?: string;
  modifiedIso?: string;
  jsonLdScripts: Array<Record<string, unknown>>;
}

export function computeSeoHeadData(params: {
  routeKey: PublicRouteKey;
  locale: SupportedLocale;
  origin: string;
  visibleFaqItems?: readonly FaqItem[];
  article?: GuideArticle;
  noindex?: boolean;
}): ComputedSeoHead {
  const { routeKey, locale, origin, article, noindex = false } = params;
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const meta = locale === 'de-DE' ? deMetadata : enMetadata;
  const nav = locale === 'de-DE' ? deNavigation : enNavigation;
  const isDe = locale === 'de-DE';

  const articleLoc = article?.locales[locale];
  const title = articleLoc ? articleLoc.seoTitle : meta.pages[routeKey].title;
  const description = articleLoc ? articleLoc.metaDescription : meta.pages[routeKey].description;

  const isNoindex = noindex || routeKey === 'thankYou';
  const robots = isNoindex
    ? 'noindex, nofollow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  const dePath = article ? `/de/ratgeber/${article.slugs['de-DE']}` : ROUTE_MAP[routeKey]['de-DE'];
  const enPath = article ? `/en/guides/${article.slugs['en-GB']}` : ROUTE_MAP[routeKey]['en-GB'];
  const currentPath = locale === 'de-DE' ? dePath : enPath;

  const canonicalUrl = buildCanonicalUrl(cleanOrigin, currentPath);
  const deUrl = buildCanonicalUrl(cleanOrigin, dePath);
  const enUrl = buildCanonicalUrl(cleanOrigin, enPath);
  const xDefaultUrl = deUrl;
  const ogImageUrl = buildCanonicalUrl(cleanOrigin, '/og-image.jpg');

  const orgId = `${cleanOrigin}/#organization`;
  const appId = `${cleanOrigin}/#software`;

  const organizationSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': orgId,
    name: businessConfig.brandName,
    url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
    logo: buildCanonicalUrl(cleanOrigin, '/favicon.svg'),
    email: businessConfig.emailAddress[locale],
    description: meta.serviceDescription,
    knowsLanguage: ['de', 'en'],
  };

  const softwareSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['SoftwareApplication', 'WebApplication'],
    '@id': appId,
    name: meta.serviceName,
    softwareVersion: '1.0',
    dateModified: '2026-12-18',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: isDe ? 'Tabellenbereinigung, PDF-Tabellenextraktion, Monatsberichte & XRechnung-Prüfung' : 'Spreadsheet cleanup, PDF table extraction, monthly reporting & e-invoice validation',
    operatingSystem: 'Web browser',
    browserRequirements: 'Requires HTML5 & WebAssembly support',
    inLanguage: ['de-DE', 'en-GB'],
    url: canonicalUrl,
    image: ogImageUrl,
    author: { '@id': orgId },
    publisher: { '@id': orgId },
    description: meta.serviceDescription,
    featureList: isDe
      ? [
          'Automatische Excel- und CSV-Bereinigung im Browser (in der Startphase bis 100.000 Zeilen pro Datei)',
          'DATEV EXTF/DTVF-Kopfzeilen & deutsche/internationale Zahlenformate',
          'PDF-zu-Excel mit Vektor-Linien-, Koordinaten-Erkennung & lokalem DE/EN-OCR',
          'Mehrdatei-Monatsbericht-Automatisierung mit Berichtsrezepten (.json)',
          'Cent-genauer Kontrollsummen-Abgleich & formelsicherer Export',
          'Lokale XRechnung-3.0- & EN-16931-XML-Prüfung (UBL 2.1 & CII D16B, XSD + Schematron)',
          'Dateien werden lokal im Browser verarbeitet; anonymer Nutzungszähler nach erfolgreicher Nutzung',
        ]
      : [
          'Automated Excel & CSV cleanup in the browser (up to 100,000 rows per file during the launch phase)',
          'DATEV EXTF/DTVF headers & mixed EU/UK/Swiss/US decimal handling',
          'PDF-to-Excel table extraction using vector lattice, stream clustering & local DE/EN OCR',
          'Multi-file monthly report consolidation with portable .json recipes',
          'Cent-accurate Control_Totals reconciliation & formula-safe exports',
          'Local XRechnung 3.0 & EN 16931 XML validation (UBL 2.1 & CII D16B, XSD + Schematron)',
          'Files are processed locally in the browser; anonymous usage counter after successful use',
        ],
    offers: {
      '@type': 'Offer',
      name: isDe ? 'TabKlar Startphase (kostenlos)' : 'TabKlar launch phase (free)',
      price: '0',
      priceCurrency: 'EUR',
      url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.workspace[locale]),
    },
  };

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: nav.breadcrumbs.home,
      item: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
    },
  ];

  if (article && articleLoc) {
    breadcrumbItems.push(
      {
        '@type': 'ListItem',
        position: 2,
        name: nav.links.guides,
        item: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.guides[locale]),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: articleLoc.title,
        item: canonicalUrl,
      }
    );
  } else if (routeKey !== 'home') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: title.split(' | ')[0],
      item: canonicalUrl,
    });
  }

  const breadcrumbSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  const SOFTWARE_ROUTE_KEYS = new Set<PublicRouteKey>([
    'home',
    'services',
    'excelCleanup',
    'pdfToExcel',
    'reportAutomation',
    'einvoiceValidator',
    'einvoiceViewer',
    'workspace',
    'pricing',
    'example',
  ]);

  const webPageSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: title,
    description,
    inLanguage: locale,
    isPartOf: { '@id': `${cleanOrigin}/#website` },
    publisher: { '@id': orgId },
    primaryImageOfPage: { '@type': 'ImageObject', url: ogImageUrl },
  };

  const jsonLdScripts: Array<Record<string, unknown>> = [
    ...(routeKey === 'home' && !article ? [organizationSchema] : []),
    breadcrumbSchema,
    ...(!isNoindex ? [webPageSchema] : []),
  ];

  if (!article && SOFTWARE_ROUTE_KEYS.has(routeKey)) {
    jsonLdScripts.push(softwareSchema);
  }

  if (routeKey === 'home') {
    jsonLdScripts.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${cleanOrigin}/#website`,
      name: businessConfig.brandName,
      description: meta.serviceDescription,
      url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
      inLanguage: ['de-DE', 'en-GB'],
      publisher: { '@id': orgId },
    });
  }

  if (routeKey === 'guides' && !article) {
    jsonLdScripts.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title.split(' | ')[0],
      description,
      url: canonicalUrl,
      inLanguage: locale,
      publisher: { '@id': orgId },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: GUIDE_ROUTES.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: buildCanonicalUrl(cleanOrigin, getGuideRoutePath(item, locale)),
          name: item.titles[locale],
        })),
      },
    });
  }

  if (article && articleLoc) {
    jsonLdScripts.push({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: articleLoc.title,
      description: articleLoc.metaDescription,
      abstract: articleLoc.directAnswer,
      inLanguage: locale,
      isAccessibleForFree: true,
      datePublished: article.publishedIso,
      dateModified: article.updatedIso,
      image: [ogImageUrl],
      about: { '@id': appId },
      author: {
        '@type': 'Organization',
        name: businessConfig.brandName,
        url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
      },
      publisher: { '@id': orgId },
      ...(articleLoc.references && articleLoc.references.length > 0
        ? {
            citation: articleLoc.references.map((ref) => ({
              '@type': 'CreativeWork',
              name: ref.title,
              url: ref.url,
              publisher: {
                '@type': 'Organization',
                name: ref.source,
              },
              ...(ref.year ? { datePublished: ref.year } : {}),
            })),
          }
        : {}),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    });

  }

  return {
    lang: locale,
    title,
    description,
    robots,
    canonicalUrl,
    deUrl,
    enUrl,
    xDefaultUrl,
    ogType: article ? 'article' : 'website',
    ogLocale: locale.replace('-', '_'),
    ogLocaleAlternate: locale === 'de-DE' ? 'en_GB' : 'de_DE',
    ogImageUrl,
    publishedIso: article?.publishedIso,
    modifiedIso: article?.updatedIso,
    jsonLdScripts,
  };
}
