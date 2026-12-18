import { businessConfig, type SupportedLocale } from './business';
import { buildCanonicalUrl, normalizeOrigin } from './domain';
import { FREE_LAUNCH_PROMO_ACTIVE } from './pricing';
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
  keywords: string[];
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
  const { routeKey, locale, origin, visibleFaqItems, article, noindex = false } = params;
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const meta = locale === 'de-DE' ? deMetadata : enMetadata;
  const nav = locale === 'de-DE' ? deNavigation : enNavigation;
  const isDe = locale === 'de-DE';

  const articleLoc = article?.locales[locale];
  const title = articleLoc ? articleLoc.seoTitle : meta.pages[routeKey].title;
  const description = articleLoc ? articleLoc.metaDescription : meta.pages[routeKey].description;
  const keywords = articleLoc
    ? articleLoc.keywords
    : isDe
      ? [
          'Excel CSV bereinigen',
          'PDF in Excel umwandeln',
          'XRechnung XML prüfen',
          'EN 16931 E-Rechnung lokal prüfen',
          'DATEV CSV Bereinigung',
          'Monatsbericht automatisieren',
          'DSGVO Datenaufbereitung lokal',
          'TabKlar',
        ]
      : [
          'Excel CSV cleanup',
          'PDF to Excel converter GDPR',
          'XRechnung EN 16931 XML validator',
          'validate e-invoice locally browser',
          'automate monthly Excel reports',
          'client-side spreadsheet cleanup',
          'TabKlar',
        ];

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
    alternateName: 'TabKlar DACH & EU',
    url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
    logo: {
      '@type': 'ImageObject',
      url: ogImageUrl,
      width: 1200,
      height: 630,
    },
    email: businessConfig.emailAddress[locale],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: isDe ? 'Kundensupport & Team-Anfragen' : 'Customer Support & Team Onboarding',
      email: businessConfig.emailAddress[locale],
      availableLanguage: ['German', 'English'],
      areaServed: ['DE', 'AT', 'CH', 'EU', 'GB'],
    },
    description: meta.serviceDescription,
    areaServed: [
      { '@type': 'Country', name: 'DE' },
      { '@type': 'Country', name: 'AT' },
      { '@type': 'Country', name: 'CH' },
      { '@type': 'AdministrativeArea', name: 'European Union' },
      { '@type': 'Country', name: 'NL' },
      { '@type': 'Country', name: 'BE' },
      { '@type': 'Country', name: 'FR' },
      { '@type': 'Country', name: 'LU' },
      { '@type': 'Country', name: 'PL' },
      { '@type': 'Country', name: 'IT' },
      { '@type': 'Country', name: 'ES' },
      { '@type': 'Country', name: 'GB' },
    ],
    knowsLanguage: ['de-DE', 'de-AT', 'de-CH', 'de', 'en', 'en-GB'],
  };

  const softwareSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['SoftwareApplication', 'WebApplication'],
    '@id': appId,
    name: meta.serviceName,
    softwareVersion: '1.0',
    dateModified: '2026-12-11',
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: isDe
      ? 'Tabellenbereinigung, PDF-Tabellenextraktion, Monatsberichte & XRechnung-XML-Prüfung (DACH & EU)'
      : 'Spreadsheet Cleanup, PDF Table Extraction, Monthly Reporting & E-Invoice Validation (DACH & EU)',
    operatingSystem: 'All (Windows, macOS, Linux, Chrome, Firefox, Safari, Edge)',
    browserRequirements: 'Requires HTML5 & WebAssembly support',
    inLanguage: isDe ? ['de-DE', 'de-AT', 'de-CH', 'de', 'en', 'en-GB'] : ['en', 'en-GB', 'de-DE'],
    countriesSupported: ['DE', 'AT', 'CH', 'EU', 'GB'],
    url: canonicalUrl,
    screenshot: ogImageUrl,
    image: ogImageUrl,
    author: { '@id': orgId },
    publisher: { '@id': orgId },
    description: meta.serviceDescription,
    featureList: isDe
      ? [
          'Automatische Excel- und CSV-Bereinigung bis 100.000 Zeilen im Browser',
          'DATEV EXTF/DTVF-Kopfzeilen & deutsche/internationale Zahlenformate',
          'PDF-zu-Excel mit Vektor-Linien-, Koordinaten-Erkennung & lokalem DE/EN-OCR',
          'Mehrdatei-Monatsbericht-Automatisierung mit Berichtsrezepten (.json)',
          'Cent-genauer Kontrollsummen-Abgleich & formelsicherer Export',
          'Lokale XRechnung-3.0- & EN-16931-XML-Prüfung (UBL 2.1 & CII D16B, XSD + Schematron)',
          '100 % lokale Verarbeitung ohne Server-Upload (DSGVO)',
        ]
      : [
          'Automated Excel & CSV cleanup up to 100,000 rows locally in browser',
          'DATEV EXTF/DTVF headers & mixed EU/UK/Swiss/US decimal handling',
          'PDF-to-Excel table extraction using vector lattice, stream clustering & local DE/EN OCR',
          'Multi-file monthly report consolidation with portable .json recipes',
          'Cent-accurate Control_Totals reconciliation & formula-safe exports',
          'Local XRechnung 3.0 & EN 16931 XML validation (UBL 2.1 & CII D16B, XSD + Schematron)',
          '100% client-side GDPR execution with zero cloud uploads',
        ],
    offers: [
      {
        '@type': 'Offer',
        name: isDe ? 'TabKlar Kostenlos (0 €)' : 'TabKlar Free (€0)',
        price: '0.00',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.workspace[locale]),
      },
      {
        '@type': 'Offer',
        name: FREE_LAUNCH_PROMO_ACTIVE
          ? isDe
            ? 'TabKlar Pro-Pass – Start-Aktion (0 €, regulär 5 € / Monat)'
            : 'TabKlar Pro Pass – Launch Promo (€0, regularly €5 / month)'
          : isDe
            ? 'TabKlar Pro-Pass (5 € / Monat)'
            : 'TabKlar Pro Pass (€5 / month)',
        price: FREE_LAUNCH_PROMO_ACTIVE ? '0.00' : '5.00',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: FREE_LAUNCH_PROMO_ACTIVE ? '0.00' : '5.00',
          priceCurrency: 'EUR',
          billingDuration: 1,
          unitCode: 'MON',
        },
        url: buildCanonicalUrl(
          cleanOrigin,
          FREE_LAUNCH_PROMO_ACTIVE ? ROUTE_MAP.workspace[locale] : ROUTE_MAP.pricing[locale]
        ),
      },
      {
        '@type': 'Offer',
        name: FREE_LAUNCH_PROMO_ACTIVE
          ? isDe
            ? 'TabKlar Team & Vorlage – Start-Aktion (0 €, regulär 29 € / Monat)'
            : 'TabKlar Team & Custom – Launch Promo (€0, regularly €29 / month)'
          : isDe
            ? 'TabKlar Team & Vorlage (29 € / Monat)'
            : 'TabKlar Team & Custom (€29 / month)',
        price: FREE_LAUNCH_PROMO_ACTIVE ? '0.00' : '29.00',
        priceCurrency: 'EUR',
        availability: 'https://schema.org/InStock',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: FREE_LAUNCH_PROMO_ACTIVE ? '0.00' : '29.00',
          priceCurrency: 'EUR',
          billingDuration: 1,
          unitCode: 'MON',
        },
        url: buildCanonicalUrl(
          cleanOrigin,
          FREE_LAUNCH_PROMO_ACTIVE ? ROUTE_MAP.assessment[locale] : ROUTE_MAP.pricing[locale]
        ),
      },
    ],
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
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', 'header p', '[data-speakable="true"]'],
    },
  };

  const jsonLdScripts: Array<Record<string, unknown>> = [
    organizationSchema,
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
      name: isDe ? meta.serviceName : `${businessConfig.brandName} – European Browser Spreadsheet, PDF & E-Invoice Tools`,
      alternateName: businessConfig.brandName,
      description: meta.serviceDescription,
      url: buildCanonicalUrl(cleanOrigin, ROUTE_MAP.home[locale]),
      inLanguage: isDe ? ['de-DE', 'de-AT', 'de-CH', 'de', 'en', 'en-GB'] : ['en', 'en-GB', 'de-DE'],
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
      spatialCoverage: isDe ? ['Deutschland', 'Österreich', 'Schweiz', 'Europäische Union'] : ['European Union', 'DACH', 'United Kingdom'],
      isAccessibleForFree: true,
      datePublished: article.publishedIso,
      dateModified: article.updatedIso,
      keywords: articleLoc.keywords.join(', '),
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

    if (article.emitHowToSchema && articleLoc.howToSteps.length > 0) {
      jsonLdScripts.push({
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: articleLoc.howToTitle,
        description: articleLoc.directAnswer,
        inLanguage: locale,
        totalTime: article.howToDurationIso || 'PT3M',
        tool: [
          {
            '@type': 'HowToTool',
            name: businessConfig.brandName,
          },
        ],
        step: articleLoc.howToSteps.map((st, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: st.name,
          text: st.text,
          url: `${canonicalUrl}#step-${idx + 1}`,
        })),
      });
    }
  }

  const effectiveFaqs = articleLoc?.faqs?.length ? articleLoc.faqs : visibleFaqItems;
  if (effectiveFaqs && effectiveFaqs.length > 0) {
    jsonLdScripts.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: locale,
      mainEntity: effectiveFaqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return {
    lang: locale,
    title,
    description,
    keywords,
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
