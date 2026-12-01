import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../config/business';
import { LOCALE_DISPLAY_NAMES, persistLocalePreference } from '../i18n/localeConfig';
import { setActiveLocale } from '../i18n/index';
import { translateRoutePath } from '../i18n/routeMap';

interface LanguageSwitcherProps {
  locale: SupportedLocale;
  variant?: 'header' | 'footer';
}

export function LanguageSwitcher({ locale, variant = 'header' }: LanguageSwitcherProps) {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();

  const handleSwitch = (targetLocale: SupportedLocale) => {
    if (targetLocale === locale) return;
    persistLocalePreference(targetLocale);
    void setActiveLocale(targetLocale);
    const targetUrl = translateRoutePath(location.pathname, targetLocale, location.search);
    navigate(targetUrl);
  };

  return (
    <div
      role="group"
      aria-label={t('languageSwitcherLabel')}
      className={`inline-flex items-center rounded-lg border border-slate-200 p-0.5 text-xs ${
        variant === 'footer' ? 'bg-slate-50' : 'bg-slate-100/80'
      }`}
    >
      {(['de-DE', 'en-GB'] as const).map((lang) => {
        const active = locale === lang;
        const ariaLabel = lang === 'de-DE' ? t('switchToGerman') : t('switchToEnglish');
        return (
          <button
            key={lang}
            type="button"
            onClick={() => handleSwitch(lang)}
            aria-pressed={active}
            aria-label={ariaLabel}
            lang={lang}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {LOCALE_DISPLAY_NAMES[lang]}
          </button>
        );
      })}
    </div>
  );
}
