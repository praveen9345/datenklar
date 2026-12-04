import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CONTACT_RECIPIENT_EMAIL, type SupportedLocale } from '../config/business';
import { formatDateLocalized } from '../domain/moneyAndDates';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';

interface ThankYouPageProps {
  locale: SupportedLocale;
}

interface ThankYouState {
  projectId?: string;
  preferredLanguage?: SupportedLocale;
  deletionDeadlineIso?: string;
}

export default function ThankYouPage({ locale }: ThankYouPageProps) {
  const { t } = useTranslation(['assessment', 'common', 'forms']);
  const location = useLocation();
  const state = (location.state as ThankYouState | null) ?? {};
  const params = new URLSearchParams(location.search);

  const projectId = state.projectId || params.get('ref') || 'TK-2026-PENDING';
  const preferredLanguage = state.preferredLanguage || locale;
  const deletionDeadlineIso = state.deletionDeadlineIso || '';

  return (
    <>
      <SeoHead routeKey="thankYou" locale={locale} noindex />
      <div className="py-16 bg-slate-50">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="border border-emerald-200 bg-white rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 mb-4">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('assessment:thankYou.heading')}
            </h1>
            <p className="mt-3 text-base text-slate-700 leading-relaxed">
              {t('assessment:thankYou.confirmation', { projectId })}
            </p>
          </div>

          <div className="mt-6 border border-slate-200 rounded-2xl p-6 bg-white shadow-xs">
            <h2 className="text-base font-bold text-slate-950">{t('assessment:thankYou.detailsHeading')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-slate-100 pb-2.5">
                <dt className="text-slate-600">{t('assessment:thankYou.referenceLabel')}</dt>
                <dd className="font-mono font-bold text-slate-950 break-words">{projectId}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-slate-100 pb-2.5">
                <dt className="text-slate-600">{t('assessment:thankYou.languageLabel')}</dt>
                <dd className="font-medium text-slate-900">
                  {t(`forms:preferredLanguage.options.${preferredLanguage}`)}
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-slate-100 pb-2.5">
                <dt className="text-slate-600">{t('assessment:thankYou.recipientLabel')}</dt>
                <dd className="font-mono text-slate-900 break-all sm:break-normal">{CONTACT_RECIPIENT_EMAIL}</dd>
              </div>
              {deletionDeadlineIso && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-slate-100 pb-2.5">
                  <dt className="text-slate-600">{t('assessment:thankYou.retentionLabel')}</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">
                    {formatDateLocalized(deletionDeadlineIso, locale)}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-4 text-xs text-slate-500">{t('common:uploadDisabledNotice')}</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 shadow-xs"
            >
              <span>{locale === 'de-DE' ? 'Datenwerkzeug öffnen' : 'Open browser workspace'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTE_MAP.home[locale]}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t('assessment:thankYou.backHome')}
            </Link>
            <Link
              to={ROUTE_MAP.example[locale]}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {t('assessment:thankYou.viewExample')}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
