import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';
import { BeforeAfterDemo } from '../components/interactive/BeforeAfterDemo';
import { FictionalCaseStudy } from '../components/interactive/FictionalCaseStudy';
import { DataQualityPreview } from '../components/interactive/DataQualityPreview';
import { ControlTotalDesigner } from '../components/interactive/ControlTotalDesigner';
import { ChangeImpactChecker } from '../components/interactive/ChangeImpactChecker';
import { EInvoiceDemo } from '../components/interactive/EInvoiceDemo';

interface ExamplePageProps {
  locale: SupportedLocale;
}

export default function ExamplePage({ locale }: ExamplePageProps) {
  const { t } = useTranslation('example');
  const isDe = locale === 'de-DE';

  return (
    <>
      <SeoHead routeKey="example" locale={locale} />
      <div className="py-12 sm:py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-slate-200 pb-8">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">{t('pageTitle')}</h1>
              <p className="text-base text-slate-600 mt-3 leading-relaxed">{t('pageSubtitle')}</p>
            </div>
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 shadow-xs whitespace-nowrap shrink-0"
            >
              <span>{isDe ? 'Eigene Datei im Werkzeug testen' : 'Test your own file in Workspace'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <BeforeAfterDemo locale={locale} />
          <EInvoiceDemo locale={locale} />
          <FictionalCaseStudy locale={locale} />
          <DataQualityPreview locale={locale} />
          <ControlTotalDesigner locale={locale} />
          <ChangeImpactChecker />
        </div>
      </div>
    </>
  );
}
