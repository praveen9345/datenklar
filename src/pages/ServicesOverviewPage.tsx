import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, FileCheck2, FileSpreadsheet, FileText, Layers } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';

interface ServicesOverviewPageProps {
  locale: SupportedLocale;
}

export default function ServicesOverviewPage({ locale }: ServicesOverviewPageProps) {
  const { t } = useTranslation(['services', 'common']);
  const segments = t('services:segments', { returnObjects: true }) as string[];
  const isDe = locale === 'de-DE';

  const cards = [
    {
      id: 'excelCleanup' as const,
      to: ROUTE_MAP.excelCleanup[locale],
      launchTo: `${ROUTE_MAP.workspace[locale]}?tab=cleanup`,
      icon: <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />,
      recommended: false,
    },
    {
      id: 'pdfToExcel' as const,
      to: ROUTE_MAP.pdfToExcel[locale],
      launchTo: `${ROUTE_MAP.workspace[locale]}?tab=pdf`,
      icon: <FileText className="h-5 w-5" aria-hidden="true" />,
      recommended: false,
    },
    {
      id: 'reportAutomation' as const,
      to: ROUTE_MAP.reportAutomation[locale],
      launchTo: `${ROUTE_MAP.workspace[locale]}?tab=report`,
      icon: <Layers className="h-5 w-5" aria-hidden="true" />,
      recommended: true,
    },
    {
      id: 'einvoiceValidator' as const,
      to: isDe ? '/de/ratgeber/xrechnung-pruefen' : '/en/guides/check-xrechnung',
      launchTo: ROUTE_MAP.einvoiceValidator[locale],
      icon: <FileCheck2 className="h-5 w-5" aria-hidden="true" />,
      recommended: false,
    },
  ];

  return (
    <>
      <SeoHead routeKey="services" locale={locale} />
      <div className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              {t('services:title')}
            </h1>
            <p className="text-base text-slate-600 mt-3 leading-relaxed">{t('services:subtitle')}</p>
          </div>

          <section aria-labelledby="overview-cards-heading">
            <h2 id="overview-cards-heading" className="text-xl font-bold text-slate-950 mb-6">
              {t('services:comparisonHeading')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {cards.map((card) => (
                <article
                  key={card.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between ${
                    card.recommended
                      ? 'border-2 border-blue-700 bg-slate-50/70 shadow-sm'
                      : 'border border-slate-200 bg-white shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          card.recommended ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {card.icon}
                      </span>
                      <span className="text-xs font-mono font-semibold text-slate-500">
                        {t(`services:cards.${card.id}.tag`)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-blue-800">{t(`services:cards.${card.id}.label`)}</p>
                    <h3 className="text-xl font-bold text-slate-950 mt-1">
                      {t(`services:cards.${card.id}.title`)}
                    </h3>
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {t(`services:cards.${card.id}.summary`)}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                    <Link
                      to={card.launchTo}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
                    >
                      <span>{isDe ? 'Im Browser öffnen' : 'Open in Workspace'}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link to={card.to} className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline">
                      {t(`services:cards.${card.id}.linkText`)}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="segments-heading" className="border-t border-slate-200 pt-10">
            <h2 id="segments-heading" className="text-xl font-bold text-slate-950">
              {t('services:segmentsHeading')}
            </h2>
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm text-slate-700">
              {segments.map((seg) => (
                <li key={seg} className="border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 font-medium">
                  {seg}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-slate-950 text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold">{t('services:ctaHeading')}</h2>
              <p className="text-sm text-slate-300 mt-1.5 max-w-xl">{t('services:ctaText')}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to={ROUTE_MAP.workspace[locale]}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
              >
                <span>{isDe ? 'Werkzeug öffnen' : 'Open Workspace'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTE_MAP.assessment[locale]}
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                {t('services:ctaButton')}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
