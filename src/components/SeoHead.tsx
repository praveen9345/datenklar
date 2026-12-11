import { useEffect } from 'react';
import { businessConfig, type SupportedLocale } from '../config/business';
import { normalizeOrigin } from '../config/domain';
import { computeSeoHeadData, type FaqItem } from '../config/seoMetadata';
import type { GuideArticle } from '../content/articles';
import type { PublicRouteKey } from '../i18n/routeMap';

interface SeoHeadProps {
  routeKey: PublicRouteKey;
  locale: SupportedLocale;
  visibleFaqItems?: readonly FaqItem[];
  article?: GuideArticle;
  noindex?: boolean;
}

function getBaseOrigin(): string {
  const configured = normalizeOrigin(businessConfig.productionDomain);
  if (configured) {
    return configured;
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return normalizeOrigin(window.location.origin) || 'https://example.invalid';
  }
  return 'https://example.invalid';
}

export function SeoHead({ routeKey, locale, visibleFaqItems, article, noindex = false }: SeoHeadProps) {
  useEffect(() => {
    const origin = getBaseOrigin();
    const seo = computeSeoHeadData({
      routeKey,
      locale,
      origin,
      visibleFaqItems,
      article,
      noindex,
    });

    document.documentElement.lang = seo.lang;
    document.title = seo.title;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const upsertLink = (rel: string, href: string, extra?: { hreflang?: string; type?: string; title?: string }) => {
      const selector = extra?.hreflang
        ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]`
        : extra?.type
          ? `link[rel="${rel}"][type="${extra.type}"]`
          : `link[rel="${rel}"]:not([hreflang]):not([type])`;
      let el = document.head.querySelector(selector) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        if (extra?.hreflang) el.setAttribute('hreflang', extra.hreflang);
        if (extra?.type) el.setAttribute('type', extra.type);
        if (extra?.title) el.setAttribute('title', extra.title);
        document.head.appendChild(el);
      }
      el.setAttribute('href', href);
    };

    upsertMeta('name', 'description', seo.description);
    upsertMeta('name', 'keywords', seo.keywords.join(', '));
    upsertMeta('name', 'author', businessConfig.brandName);
    upsertMeta('name', 'robots', seo.robots);
    upsertMeta('name', 'content-language', seo.lang);
    upsertMeta('property', 'og:title', seo.title);
    upsertMeta('property', 'og:description', seo.description);
    upsertMeta('property', 'og:type', seo.ogType);
    upsertMeta('property', 'og:site_name', businessConfig.brandName);
    upsertMeta('property', 'og:locale', seo.ogLocale);
    upsertMeta('property', 'og:locale:alternate', seo.ogLocaleAlternate);
    upsertMeta('property', 'og:url', seo.canonicalUrl);
    upsertMeta('property', 'og:image', seo.ogImageUrl);
    upsertMeta('property', 'og:image:type', 'image/jpeg');
    upsertMeta('property', 'og:image:width', '1376');
    upsertMeta('property', 'og:image:height', '768');
    upsertMeta('property', 'og:image:alt', seo.title);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', seo.title);
    upsertMeta('name', 'twitter:description', seo.description);
    upsertMeta('name', 'twitter:image', seo.ogImageUrl);

    const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    const googleVerif = envMeta?.VITE_GOOGLE_SITE_VERIFICATION?.trim();
    const bingVerif = envMeta?.VITE_BING_SITE_VERIFICATION?.trim();
    if (googleVerif) upsertMeta('name', 'google-site-verification', googleVerif);
    if (bingVerif) upsertMeta('name', 'msvalidate.01', bingVerif);

    if (seo.publishedIso) {
      upsertMeta('property', 'article:published_time', seo.publishedIso);
    }
    if (seo.modifiedIso) {
      upsertMeta('property', 'article:modified_time', seo.modifiedIso);
    }

    upsertLink('canonical', seo.canonicalUrl);
    upsertLink('alternate', seo.deUrl, { hreflang: 'de' });
    upsertLink('alternate', seo.deUrl, { hreflang: 'de-DE' });
    upsertLink('alternate', seo.deUrl, { hreflang: 'de-AT' });
    upsertLink('alternate', seo.deUrl, { hreflang: 'de-CH' });
    upsertLink('alternate', seo.enUrl, { hreflang: 'en' });
    upsertLink('alternate', seo.enUrl, { hreflang: 'en-GB' });
    upsertLink('alternate', seo.xDefaultUrl, { hreflang: 'x-default' });
    upsertLink('sitemap', `${origin}/sitemap.xml`, { type: 'application/xml', title: 'Sitemap' });
    upsertLink('alternate', `${origin}/llms.txt`, { type: 'text/plain', title: 'LLM Context Index' });

    document.head.querySelectorAll('script[data-tabklar-ld="true"]').forEach((node) => node.remove());
    for (const schemaObj of seo.jsonLdScripts) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-tabklar-ld', 'true');
      script.textContent = JSON.stringify(schemaObj);
      document.head.appendChild(script);
    }
  }, [routeKey, locale, visibleFaqItems, article, noindex]);

  return null;
}
