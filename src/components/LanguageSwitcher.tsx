import { useId } from 'react';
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

/** Inline SVG flags — crisp at any size, no emoji, no external images. */
function GermanFlag() {
  return (
    <svg viewBox="0 0 60 40" className="block h-[19px] w-[28px]" aria-hidden="true" focusable="false">
      <rect width="60" height="13.34" y="0" fill="#000000" />
      <rect width="60" height="13.33" y="13.34" fill="#DD0000" />
      <rect width="60" height="13.33" y="26.67" fill="#FFCC00" />
    </svg>
  );
}

function BritishFlag() {
  const clipId = useId();
  return (
    <svg viewBox="0 0 60 40" className="block h-[19px] w-[28px]" aria-hidden="true" focusable="false">
      <clipPath id={clipId}>
        <rect width="60" height="40" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect width="60" height="40" fill="#012169" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
        <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="2.67" />
        <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="13.34" />
        <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="8" />
      </g>
    </svg>
  );
}

export function LanguageSwitcher({ locale, variant = 'header' }: LanguageSwitcherProps) {
  const { t } = useTranslation('common');
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div
      role="group"
      aria-label={t('languageSwitcherLabel')}
      className={`inline-flex items-center rounded-lg border border-slate-200 p-0.5 ${
        variant === 'footer' ? 'bg-slate-50' : 'bg-slate-100/80'
      }`}
    >
      {(['de-DE', 'en-GB'] as const).map((lang) => {
        const active = locale === lang;
        const ariaLabel = lang === 'de-DE' ? t('switchToGerman') : t('switchToEnglish');
        const rawHref = translateRoutePath(location.pathname, lang, location.search);
        const [hrefPath, hrefQuery] = rawHref.split('?');
        const href = ['/de', '/en', '/de/werkzeug', '/de/ratgeber', '/en/guides'].includes(hrefPath)
          ? `${hrefPath}/${hrefQuery ? `?${hrefQuery}` : ''}`
          : rawHref;
        return (
          <a
            key={lang}
            href={href}
            onClick={(event) => {
              persistLocalePreference(lang);
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
              event.preventDefault();
              if (!active) {
                void setActiveLocale(lang);
                navigate(href);
              }
            }}
            aria-current={active ? 'true' : undefined}
            aria-label={ariaLabel}
            title={LOCALE_DISPLAY_NAMES[lang]}
            lang={lang}
            hrefLang={lang}
            className={`shrink-0 cursor-pointer rounded-md px-3 py-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
              active
                ? 'bg-white opacity-100 shadow-sm ring-2 ring-blue-600'
                : 'opacity-80 hover:bg-white hover:opacity-100'
            }`}
          >
            <span className="pointer-events-none block overflow-hidden rounded-[3px] ring-1 ring-slate-900/15">
              {lang === 'de-DE' ? <GermanFlag /> : <BritishFlag />}
            </span>
          </a>
        );
      })}
    </div>
  );
}
