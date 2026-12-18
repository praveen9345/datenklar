import i18n, { type TFunction } from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { SupportedLocale } from '../config/business';
import { DEFAULT_LOCALE } from './localeConfig';
import type { deResources } from './resources-de';

export const NAMESPACES = [
  'common', 'navigation', 'homepage', 'services', 'excelCleanup', 'pdfToExcel',
  'reportAutomation', 'assessment', 'pricing', 'example', 'privacy', 'legal',
  'faq', 'forms', 'validation', 'emails', 'workspace', 'errors', 'metadata',
  'guides', 'einvoice', 'einvoiceValidation', 'einvoiceCorrectionGuide',
  'einvoiceErrors', 'einvoiceReports',
] as const;

export type TranslationResources = typeof deResources;

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof deResources;
  }
}

const isDev = typeof process !== 'undefined' ? process.env.NODE_ENV !== 'production' : false;

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {},
    lng: DEFAULT_LOCALE,
    fallbackLng: DEFAULT_LOCALE,
    defaultNS: 'common',
    ns: [...NAMESPACES],
    interpolation: { escapeValue: false },
    saveMissing: isDev,
    missingKeyHandler: (lngs, ns, key) => {
      if (isDev) console.warn(`[i18n] Missing translation key: ${lngs.join(',')} -> ${ns}:${key}`);
    },
    parseMissingKeyHandler: (key) => (isDev ? `[MISSING: ${key}]` : ''),
  });
}

const loaded = new Set<SupportedLocale>();

/** Load only the needed locale bundle (keeps the other language out of first load). */
export async function ensureLocaleLoaded(locale: SupportedLocale): Promise<void> {
  if (loaded.has(locale)) return;
  const resources = (locale === 'de-DE'
    ? (await import('./resources-de')).deResources
    : (await import('./resources-en')).enResources) as Record<string, unknown>;
  for (const ns of NAMESPACES) {
    i18n.addResourceBundle(locale, ns, resources[ns] as object, true, true);
  }
  loaded.add(locale);
}

export function tDyn(
  tFn: TFunction<any, any>,
  key: string,
  options?: Record<string, unknown>
): string {
  return (tFn as unknown as (k: string, o?: Record<string, unknown>) => string)(key, options);
}

export async function setActiveLocale(locale: SupportedLocale): Promise<unknown> {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
  await ensureLocaleLoaded(locale);
  return i18n.changeLanguage(locale);
}

export default i18n;
