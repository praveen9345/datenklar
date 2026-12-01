import React, { Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';
import { FaqSection, type FaqEntry } from '../components/FaqSection';

const DataQualityPreview = React.lazy(() =>
  import('../components/interactive/DataQualityPreview').then((m) => ({ default: m.DataQualityPreview }))
);

interface ServiceDetailPageProps {
  locale: SupportedLocale;
  serviceType: 'excelCleanup' | 'pdfToExcel' | 'reportAutomation';
}

export default function ServiceDetailPage({ locale, serviceType }: ServiceDetailPageProps) {
  const { t } = useTranslation([serviceType, 'faq', 'common']);

  const ns = serviceType;
  const problems = t(`${ns}:problems`, { returnObjects: true }) as string[];
  const suitableCases = t(`${ns}:suitableCases`, { returnObjects: true }) as string[];
  const unsuitableCases = t(`${ns}:unsuitableCases`, { returnObjects: true }) as string[];
  const deliverables = t(`${ns}:deliverables`, { returnObjects: true }) as string[];
  const exclusions = t(`${ns}:exclusions`, { returnObjects: true }) as string[];
  const processSteps = t(`${ns}:processSteps`, { returnObjects: true }) as string[];
  const quoteRequirements = t(`${ns}:quoteRequirements`, { returnObjects: true }) as string[];
  const faqItems = t('faq:items', { returnObjects: true }) as FaqEntry[];

  const assessmentParam =
    serviceType === 'excelCleanup'
      ? 'excel_cleanup'
      : serviceType === 'pdfToExcel'
        ? 'pdf_to_excel'
        : 'report_automation';

  const workspaceTab =
    serviceType === 'excelCleanup' ? 'cleanup' : serviceType === 'pdfToExcel' ? 'pdf' : 'report';

  const isDe = locale === 'de-DE';

  return (
    <>
      <SeoHead routeKey={serviceType} locale={locale} visibleFaqItems={faqItems} />

      <div className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Header */}
          <div className="border-b border-slate-200 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-mono font-semibold text-blue-700">
                {t(`${ns}:startingPriceLabel`)} · {t(`${ns}:startingPriceValue`)}
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 mt-2 break-words hyphens-auto">
                {t(`${ns}:title`)}
              </h1>
              <p className="text-base text-slate-600 mt-3 leading-relaxed">{t(`${ns}:subtitle`)}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to={`${ROUTE_MAP.workspace[locale]}?tab=${workspaceTab}`}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 shadow-xs"
              >
                <span>{isDe ? 'Jetzt im Browser starten' : 'Launch in Workspace'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={`${ROUTE_MAP.assessment[locale]}?service=${assessmentParam}`}
                className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {t(`${ns}:ctaButton`)}
              </Link>
            </div>
          </div>

          {/* Problems */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-950">{t(`${ns}:problemHeading`)}</h2>
            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
              {problems.map((p) => (
                <li key={p} className="flex items-start gap-2.5 bg-white border border-slate-200 rounded-lg px-4 py-3">
                  <Info className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {serviceType === 'excelCleanup' && (
              <p className="mt-5 text-sm font-medium text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-4">
                {t('excelCleanup:exceptionRuleNotice')}
              </p>
            )}
          </section>

          {/* Service-specific sections */}
          {serviceType === 'pdfToExcel' && (
            <>
              <section className="space-y-5">
                <h2 className="text-xl font-bold text-slate-950">{t('pdfToExcel:categoriesHeading')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {(
                    t('pdfToExcel:categories', { returnObjects: true }) as Array<{
                      name: string;
                      description: string;
                    }>
                  ).map((cat) => (
                    <div key={cat.name} className="border border-slate-200 rounded-xl p-5 bg-slate-50/60">
                      <h3 className="text-sm font-bold text-slate-950">{cat.name}</h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{cat.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4 overflow-x-auto">
                <h2 className="text-xl font-bold text-slate-950">{t('pdfToExcel:comparisonHeading')}</h2>
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <table className="min-w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                        <th className="p-3.5 font-semibold">{t('pdfToExcel:comparisonHeaders.aspect')}</th>
                        <th className="p-3.5 font-semibold">{t('pdfToExcel:comparisonHeaders.simple')}</th>
                        <th className="p-3.5 font-semibold">{t('pdfToExcel:comparisonHeaders.verified')}</th>
                        <th className="p-3.5 font-semibold">{t('pdfToExcel:comparisonHeaders.repeatable')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(
                        t('pdfToExcel:comparisonRows', { returnObjects: true }) as Array<{
                          aspect: string;
                          simple: string;
                          verified: string;
                          repeatable: string;
                        }>
                      ).map((row) => (
                        <tr key={row.aspect} className="hover:bg-slate-50/70">
                          <td className="p-3.5 font-semibold text-slate-900">{row.aspect}</td>
                          <td className="p-3.5 text-slate-600">{row.simple}</td>
                          <td className="p-3.5 text-emerald-700 font-semibold">{row.verified}</td>
                          <td className="p-3.5 text-blue-700 font-semibold">{row.repeatable}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {serviceType === 'reportAutomation' && (
            <>
              <section className="space-y-5">
                <h2 className="text-xl font-bold text-slate-950">{t('reportAutomation:beforeAfterHeading')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50">
                    <h3 className="text-base font-bold text-slate-900">{t('reportAutomation:beforeTitle')}</h3>
                    <ol className="mt-4 space-y-2 text-sm text-slate-600 list-decimal pl-5">
                      {(t('reportAutomation:beforeSteps', { returnObjects: true }) as string[]).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="border-2 border-blue-700 rounded-2xl p-6 bg-white shadow-xs">
                    <h3 className="text-base font-bold text-slate-950">{t('reportAutomation:afterTitle')}</h3>
                    <ol className="mt-4 space-y-2.5 text-sm text-slate-800 font-medium list-decimal pl-5">
                      {(t('reportAutomation:afterSteps', { returnObjects: true }) as string[]).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="text-xl font-bold text-slate-950">{t('reportAutomation:toolsHeading')}</h2>
                <p className="text-sm text-slate-600">{t('reportAutomation:toolsSubtitle')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(
                    t('reportAutomation:tools', { returnObjects: true }) as Array<{ name: string; note: string }>
                  ).map((tool) => (
                    <div key={tool.name} className="border border-slate-200 rounded-xl p-4 bg-slate-50/60">
                      <h3 className="text-sm font-bold text-slate-950">{tool.name}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{tool.note}</p>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Scannable Scope & Boundaries Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-200 pt-10">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t(`${ns}:suitableHeading`)}</h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {suitableCases.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t(`${ns}:unsuitableHeading`)}</h2>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {unsuitableCases.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <XCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-200 pt-10">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t(`${ns}:deliverablesHeading`)}</h2>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">{t(`${ns}:exclusionsHeading`)}</h2>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {exclusions.map((e) => (
                  <li key={e} className="flex items-start gap-2.5">
                    <XCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Custom Setup Process & Requirements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <div>
              <h2 className="text-base font-bold text-slate-950">{t(`${ns}:processHeading`)}</h2>
              <ol className="mt-3 space-y-2 text-sm text-slate-700 list-decimal pl-5">
                {processSteps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-950">{t(`${ns}:quoteRequirementsHeading`)}</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5">
                {quoteRequirements.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>
          </div>

          {serviceType === 'excelCleanup' && (
            <Suspense fallback={<p className="text-sm text-slate-500">{t('common:loading')}</p>}>
              <DataQualityPreview locale={locale} />
            </Suspense>
          )}

          {/* Footer CTA */}
          <div className="rounded-2xl bg-slate-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-300 max-w-xl">{t(`${ns}:privacyNote`)}</p>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to={`${ROUTE_MAP.workspace[locale]}?tab=${workspaceTab}`}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
              >
                <span>{isDe ? 'Werkzeug öffnen' : 'Open Workspace'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={`${ROUTE_MAP.assessment[locale]}?service=${assessmentParam}`}
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 whitespace-nowrap"
              >
                {t(`${ns}:ctaButton`)}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <FaqSection />
    </>
  );
}
