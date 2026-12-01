import type { SupportedLocale } from '../config/business';

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['de-DE', 'en-GB'] as const;
export const DEFAULT_LOCALE: SupportedLocale = 'de-DE';

export const LOCALE_STORAGE_KEY = 'tabklar_preferred_locale';
export const LOCALE_COOKIE_NAME = 'tk_locale';
export const VISITED_STORAGE_KEY = 'tabklar_first_visit_done';

export const URL_PREFIX_TO_LOCALE: Record<'de' | 'en', SupportedLocale> = {
  de: 'de-DE',
  en: 'en-GB',
};

export const LOCALE_TO_URL_PREFIX: Record<SupportedLocale, 'de' | 'en'> = {
  'de-DE': 'de',
  'en-GB': 'en',
};

export const LOCALE_DISPLAY_NAMES: Record<SupportedLocale, string> = {
  'de-DE': 'Deutsch',
  'en-GB': 'English',
};

export function detectLocaleFromBrowser(navigatorLanguages?: readonly string[] | string): SupportedLocale {
  const candidates = Array.isArray(navigatorLanguages)
    ? navigatorLanguages
    : typeof navigatorLanguages === 'string'
      ? [navigatorLanguages]
      : typeof navigator !== 'undefined'
        ? navigator.languages?.length
          ? navigator.languages
          : [navigator.language]
        : [];

  for (const lang of candidates) {
    if (typeof lang === 'string' && lang.trim().toLowerCase().startsWith('de')) {
      return 'de-DE';
    }
    if (typeof lang === 'string' && lang.trim().length > 0) {
      return 'en-GB';
    }
  }
  return DEFAULT_LOCALE;
}

export function getPersistedLocale(): SupportedLocale | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === 'de-DE' || saved === 'en-GB') {
        return saved;
      }
    }
    if (typeof document !== 'undefined' && document.cookie) {
      const match = /(?:^|;\s*)tk_locale=(de-DE|en-GB)/.exec(document.cookie);
      if (match) {
        return match[1] as SupportedLocale;
      }
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

export function persistLocalePreference(locale: SupportedLocale): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
      window.localStorage.setItem(VISITED_STORAGE_KEY, '1');
    }
    if (typeof document !== 'undefined') {
      document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
    }
  } catch {
    // ignore
  }
}

export function resolveInitialLocale(): SupportedLocale {
  const persisted = getPersistedLocale();
  if (persisted) {
    return persisted;
  }
  return DEFAULT_LOCALE;
}
