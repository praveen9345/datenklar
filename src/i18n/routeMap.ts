import type { SupportedLocale } from '../config/business';
import { getAllGuideRoutePairsLight, getGuideRouteBySlug, getGuideRoutePath } from '../content/guideRoutes';

export type PublicRouteKey =
  | 'home'
  | 'services'
  | 'excelCleanup'
  | 'pdfToExcel'
  | 'reportAutomation'
  | 'einvoiceValidator'
  | 'einvoiceViewer'
  | 'workspace'
  | 'guides'
  | 'assessment'
  | 'pricing'
  | 'example'
  | 'privacy'
  | 'terms'
  | 'thankYou';

export const ROUTE_MAP: Record<PublicRouteKey, Record<SupportedLocale, string>> = {
  home: {
    'de-DE': '/de',
    'en-GB': '/en',
  },
  services: {
    'de-DE': '/de/leistungen',
    'en-GB': '/en/services',
  },
  excelCleanup: {
    'de-DE': '/de/excel-bereinigung',
    'en-GB': '/en/excel-cleanup',
  },
  pdfToExcel: {
    'de-DE': '/de/pdf-in-excel',
    'en-GB': '/en/pdf-to-excel',
  },
  reportAutomation: {
    'de-DE': '/de/monatsreport-automatisierung',
    'en-GB': '/en/monthly-report-automation',
  },
  einvoiceValidator: {
    'de-DE': '/de/werkzeug/e-rechnung-pruefen',
    'en-GB': '/en/tool/e-invoice-validator',
  },
  einvoiceViewer: {
    'de-DE': '/de/werkzeug/e-rechnung-anzeigen',
    'en-GB': '/en/tool/e-invoice-viewer',
  },
  workspace: {
    'de-DE': '/de/werkzeug',
    'en-GB': '/en/workspace',
  },
  guides: {
    'de-DE': '/de/ratgeber',
    'en-GB': '/en/guides',
  },
  assessment: {
    'de-DE': '/de/dateipruefung',
    'en-GB': '/en/file-assessment',
  },
  pricing: {
    'de-DE': '/de/preise',
    'en-GB': '/en/pricing',
  },
  example: {
    'de-DE': '/de/beispiel',
    'en-GB': '/en/example',
  },
  privacy: {
    'de-DE': '/de/datenschutz',
    'en-GB': '/en/privacy',
  },
  terms: {
    'de-DE': '/de/agb-hinweise',
    'en-GB': '/en/terms-notice',
  },
  thankYou: {
    'de-DE': '/de/danke',
    'en-GB': '/en/thank-you',
  },
};

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function getRouteKeyFromPath(pathname: string): PublicRouteKey | null {
  const norm = normalizePathname(pathname);
  for (const [key, paths] of Object.entries(ROUTE_MAP) as Array<[PublicRouteKey, Record<SupportedLocale, string>]>) {
    if (paths['de-DE'] === norm || paths['en-GB'] === norm) {
      return key;
    }
  }
  return null;
}

export function getArticleFromPath(pathname: string) {
  const norm = normalizePathname(pathname);
  if (norm.startsWith('/de/ratgeber/')) {
    return getGuideRouteBySlug(norm.slice('/de/ratgeber/'.length), 'de-DE') ?? null;
  }
  if (norm.startsWith('/en/guides/')) {
    return getGuideRouteBySlug(norm.slice('/en/guides/'.length), 'en-GB') ?? null;
  }
  return null;
}

export function getLocaleFromPath(pathname: string): SupportedLocale | null {
  const norm = normalizePathname(pathname);
  if (norm === '/de' || norm.startsWith('/de/')) return 'de-DE';
  if (norm === '/en' || norm.startsWith('/en/')) return 'en-GB';
  return null;
}

const SAFE_QUERY_KEYS = new Set(['service', 'step', 'tab', 'month', 'ref', 'pkg', 'profile']);

export function sanitizeQueryString(search: string): string {
  if (!search) return '';
  const params = new URLSearchParams(search);
  const safe = new URLSearchParams();
  for (const [k, v] of params.entries()) {
    if (SAFE_QUERY_KEYS.has(k) && v.length <= 64) {
      safe.set(k, v);
    }
  }
  const str = safe.toString();
  return str ? `?${str}` : '';
}

export function translateRoutePath(pathname: string, targetLocale: SupportedLocale, search = ''): string {
  const safeSearch = sanitizeQueryString(search);
  const article = getArticleFromPath(pathname);
  if (article) {
    return `${getGuideRoutePath(article, targetLocale)}${safeSearch}`;
  }
  const key = getRouteKeyFromPath(pathname);
  if (key) {
    return `${ROUTE_MAP[key][targetLocale]}${safeSearch}`;
  }
  return `${ROUTE_MAP.home[targetLocale]}${safeSearch}`;
}

export function getAllPublicLocalizedPaths(): string[] {
  const paths: string[] = [];
  for (const routes of Object.values(ROUTE_MAP)) {
    paths.push(routes['de-DE'], routes['en-GB']);
  }
  for (const pair of getAllGuideRoutePairsLight()) {
    paths.push(pair['de-DE'], pair['en-GB']);
  }
  return paths;
}
