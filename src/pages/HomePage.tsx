import React, { Suspense } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { PRICING_PLANS } from '../config/pricing';
import { getMolliePaymentLink } from '../config/payments';
import { ROUTE_MAP } from '../i18n/routeMap';
import { GUIDE_ARTICLES, getGuidePath } from '../content/articles';
import { SeoHead } from '../components/SeoHead';
import { FaqSection, type FaqEntry } from '../components/FaqSection';

const BeforeAfterDemo = React.lazy(() =>
  import('../components/interactive/BeforeAfterDemo').then((m) => ({ default: m.BeforeAfterDemo }))
);
const FictionalCaseStudy = React.lazy(() =>
  import('../components/interactive/FictionalCaseStudy').then((m) => ({ default: m.FictionalCaseStudy }))
);

interface HomePageProps {
  locale: SupportedLocale;
}

export default function HomePage({ locale }: HomePageProps) {
  const { t } = useTranslation(['homepage', 'pricing', 'faq', 'common', 'errors']);
  const location = useLocation();
  const showMalformedNotice = Boolean(
    (location.state as { malformedUrlRedirect?: boolean } | null)?.malformedUrlRedirect
  );

  const problemCards = t('homepage:problem.cards', { returnObjects: true }) as string[];
  const howSteps = t('homepage:howItWorks.steps', { returnObjects: true }) as Array<{
    step: string;
    title: string;
    description: string;
  }>;
  const differentiators = t('homepage:differentiators.items', { returnObjects: true }) as Array<{
    title: string;
    text: string;
  }>;
  const privacyPoints = t('homepage:privacyPreview.points', { returnObjects: true }) as string[];
  const faqItems = t('faq:items', { returnObjects: true }) as FaqEntry[];
  const isDe = locale === 'de-DE';

  return (
    <>
      <SeoHead routeKey="home" locale={locale} visibleFaqItems={faqItems} />

      {showMalformedNotice && (
        <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs sm:text-sm font-medium text-amber-950">
          {t('errors:malformedUrlLanguage')}
        </div>
      )}

      {/* Hero Section */}
      <section className="py-14 sm:py-20 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isDe
                    ? '100 % lokal im Browser · Keine Server-Uploads'
                    : '100% local in browser · Zero server uploads'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12]">
                {t('homepage:hero.headline')}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                {t('homepage:hero.supporting')}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to={ROUTE_MAP.workspace[locale]}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800 transition-colors"
                >
                  <span>{t('homepage:hero.primaryCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTE_MAP.example[locale]}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  {t('homepage:hero.secondaryCta')}
                </Link>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 pt-1">{t('homepage:hero.trustLine')}</p>
            </div>

            {/* Interactive Workbench Preview Card */}
            <div className="lg:col-span-5">
              <div
                role="region"
                aria-label={t('homepage:hero.flowLabel')}
                className="rounded-2xl border border-slate-200 bg-slate-950 text-white p-6 shadow-xl space-y-5"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    <span>{t('homepage:hero.flowLabel')}</span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400">
                    {isDe ? 'Lokal · Regelbasiert' : 'Local · Deterministic'}
                  </span>
                </div>

                {/* Before -> After Sample Transformation */}
                <div className="space-y-2.5 text-xs font-mono">
                  <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 space-y-1">
                    <p className="text-[11px] font-sans font-semibold text-slate-400">
                      {isDe ? 'Rohexport (gemischte Formate)' : 'Raw export (mixed formats)'}
                    </p>
                    <p className="text-amber-300 truncate">
                      26.11.2026 ; ord-104 ; münchen ; 1.250,50 €
                    </p>
                    <p className="text-rose-300 truncate">
                      01/02/2026 ; ORD-105 ; Berlin ; 1.250
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-900/90 border border-emerald-500/30 p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-sans font-semibold text-emerald-400">
                        {isDe ? 'Normiert & abgestimmt' : 'Normalised & reconciled'}
                      </span>
                      <span className="text-[11px] text-emerald-300 tabular-nums">
                        {isDe ? '1 Geprüft · 1 Prüfliste' : '1 Verified · 1 Exception'}
                      </span>
                    </div>
                    <p className="text-slate-100 truncate">
                      2026-11-26 | ORD-104 | München | {isDe ? '1.250,50 €' : '€1,250.50'}
                    </p>
                    <p className="text-amber-300 truncate">
                      ORD-105 → {isDe ? 'Bestätigung erforderlich (01/02)' : 'Needs confirmation (01/02)'}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    {isDe ? 'Cent-genaue Kontrollsumme' : 'Cent-accurate control total'}
                  </span>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">
                    Δ {isDe ? '0,00 €' : '€0.00'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem -> Solution Band */}
      <section aria-labelledby="problem-heading" className="py-16 bg-slate-50 border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="problem-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('homepage:problem.heading')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {problemCards.map((card, i) => (
              <div key={card} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-mono font-bold text-blue-700 mb-2">0{i + 1}</p>
                <p className="text-sm font-medium text-slate-800 leading-relaxed">{card}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex items-start sm:items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-5 py-4 text-sm font-semibold text-blue-950">
            <CheckCircle2 className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
            <span>{t('homepage:problem.result')}</span>
          </div>
        </div>
      </section>

      {/* Three Automated Browser Tools */}
      <section aria-labelledby="services-heading" className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="services-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('homepage:servicesSection.heading')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              {t('homepage:servicesSection.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
            {/* Tool 1 */}
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500">
                    {t('homepage:servicesSection.cards.excelCleanup.tag')}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-950">
                  {t('homepage:servicesSection.cards.excelCleanup.title')}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {t('homepage:servicesSection.cards.excelCleanup.text')}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  to={`${ROUTE_MAP.workspace[locale]}?tab=cleanup`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  <span>{t('homepage:servicesSection.cards.excelCleanup.cta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTE_MAP.excelCleanup[locale]}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline"
                >
                  {isDe ? 'Details' : 'Specs'}
                </Link>
              </div>
            </article>

            {/* Tool 2 */}
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500">
                    {t('homepage:servicesSection.cards.pdfToExcel.tag')}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-950">
                  {t('homepage:servicesSection.cards.pdfToExcel.title')}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {t('homepage:servicesSection.cards.pdfToExcel.text')}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  to={`${ROUTE_MAP.workspace[locale]}?tab=pdf`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  <span>{t('homepage:servicesSection.cards.pdfToExcel.cta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTE_MAP.pdfToExcel[locale]}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 hover:underline"
                >
                  {isDe ? 'Details' : 'Specs'}
                </Link>
              </div>
            </article>

            {/* Tool 3 (Core Featured) */}
            <article className="rounded-2xl border-2 border-blue-700 bg-slate-50/60 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-mono font-semibold text-blue-800">
                    {t('homepage:servicesSection.cards.reportAutomation.badge')} ·{' '}
                    {t('homepage:servicesSection.cards.reportAutomation.tag')}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-950">
                  {t('homepage:servicesSection.cards.reportAutomation.title')}
                </h3>
                <p className="text-sm text-slate-700 mt-2.5 leading-relaxed">
                  {t('homepage:servicesSection.cards.reportAutomation.text')}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <Link
                  to={`${ROUTE_MAP.workspace[locale]}?tab=report`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                >
                  <span>{t('homepage:servicesSection.cards.reportAutomation.cta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTE_MAP.reportAutomation[locale]}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-950 hover:underline"
                >
                  {isDe ? 'Details' : 'Specs'}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Workflow Steps */}
      <section aria-labelledby="how-heading" className="py-16 bg-slate-50 border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="how-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            {t('homepage:howItWorks.heading')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
            {howSteps.map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-mono font-bold text-blue-700">{s.step}</p>
                <h3 className="text-sm font-bold text-slate-950 mt-2">{s.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs sm:text-sm text-slate-600 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{t('homepage:howItWorks.anonymiseNote')}</span>
          </p>
        </div>
      </section>

      {/* Engineering Guarantees */}
      <section aria-labelledby="diff-heading" className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="diff-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('homepage:differentiators.heading')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">{t('homepage:differentiators.subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 mt-10 pt-8 border-t border-slate-200">
            {differentiators.map((item, idx) => (
              <div key={item.title} className="space-y-1.5">
                <p className="text-xs font-mono font-bold text-blue-700">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Synthetic Demos */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <Suspense fallback={<p className="text-sm text-slate-500">{t('common:loading')}</p>}>
            <BeforeAfterDemo locale={locale} />
            <FictionalCaseStudy locale={locale} compact />
          </Suspense>
        </div>
      </section>

      {/* Pricing Preview */}
      <section aria-labelledby="pricing-preview-heading" className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 id="pricing-preview-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('pricing:title')}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">{t('pricing:bindingNotice')}</p>
            </div>
            <Link
              to={ROUTE_MAP.pricing[locale]}
              className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {isDe ? 'Preise & Pro-Pass →' : 'Pricing & Pro Pass →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {PRICING_PLANS.map((plan) => {
              const features = t(`pricing:plans.${plan.id}.features`, { returnObjects: true }) as string[];
              const isRec = Boolean(plan.recommended);
              const mollieUrl = plan.id === 'free' ? null : getMolliePaymentLink(plan.id);
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between ${
                    isRec
                      ? 'border-2 border-blue-700 bg-slate-50/70 shadow-sm'
                      : 'border border-slate-200 bg-white shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {t(`pricing:plans.${plan.id}.name`)}
                      </p>
                      {isRec && (
                        <span className="text-xs font-bold text-blue-700">{t('pricing:recommendedBadge')}</span>
                      )}
                    </div>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <p className="text-3xl font-extrabold text-slate-950 tabular-nums">
                        {t(`pricing:plans.${plan.id}.price`)}
                      </p>
                      {plan.billingCycle === 'monthly' && (
                        <span className="text-sm font-semibold text-slate-500">{t('pricing:perMonthSuffix')}</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-blue-700 mt-0.5">
                      {t(`pricing:plans.${plan.id}.cycle`)}
                    </p>
                    <ul className="mt-5 space-y-2 text-sm text-slate-700">
                      {features.slice(0, 4).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    {plan.id === 'free' && (
                      <Link
                        to={ROUTE_MAP.workspace[locale]}
                        className="w-full inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        {t('pricing:plans.free.cta')}
                      </Link>
                    )}
                    {plan.id === 'pro' &&
                      (mollieUrl ? (
                        <a
                          href={mollieUrl}
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                        >
                          {t('pricing:plans.pro.cta')}
                        </a>
                      ) : (
                        <Link
                          to={ROUTE_MAP.pricing[locale]}
                          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                        >
                          {t('pricing:plans.pro.fallbackCta')}
                        </Link>
                      ))}
                    {plan.id === 'team' && (
                      <Link
                        to={`${ROUTE_MAP.assessment[locale]}?pkg=team`}
                        className="w-full inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        {t('pricing:plans.team.cta')}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy Architecture */}
      <section aria-labelledby="privacy-preview-heading" className="py-16 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10">
            <h2 id="privacy-preview-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('homepage:privacyPreview.heading')}
            </h2>
            <p className="text-base text-slate-700 mt-2 font-medium">{t('homepage:privacyPreview.lead')}</p>
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
              {privacyPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link to={ROUTE_MAP.privacy[locale]} className="text-sm font-semibold text-blue-700 hover:underline">
                {t('homepage:privacyPreview.linkText')} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Knowledge Base Guides (Internal Topic-Cluster Links) */}
      <section aria-labelledby="home-guides-heading" className="py-14 bg-slate-50 border-t border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 id="home-guides-heading" className="text-2xl font-extrabold tracking-tight text-slate-950">
                {isDe ? 'Praxisratgeber für Buchhaltung, Controlling & DSGVO' : 'Practical Guides for Finance, Ops & GDPR'}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                {isDe
                  ? 'Ausführliche Anleitungen zu DATEV-CSVs, lokaler PDF-Extraktion und sicheren Monatsabschlüssen.'
                  : 'Detailed guides covering European CSV dialects, confidential PDF extraction and safe monthly consolidation.'}
              </p>
            </div>
            <Link
              to={ROUTE_MAP.guides[locale]}
              className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {isDe ? 'Alle Ratgeber ansehen →' : 'Browse all guides →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GUIDE_ARTICLES.slice(0, 3).map((article) => {
              const content = article.locales[locale];
              return (
                <article
                  key={article.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-xs hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{article.updatedIso}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {article.readingMinutes} {isDe ? 'Min.' : 'min'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-950 leading-snug">
                      <Link to={getGuidePath(article, locale)} className="hover:text-blue-700 transition-colors">
                        {content.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{content.excerpt}</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <Link
                      to={getGuidePath(article, locale)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>{isDe ? 'Anleitung lesen' : 'Read guide'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* Final CTA */}
      <section aria-labelledby="final-cta-heading" className="py-16 lg:py-20 bg-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="final-cta-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('homepage:finalCta.heading')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {t('homepage:finalCta.text')}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              <span>{t('homepage:finalCta.button')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTE_MAP.pricing[locale]}
              className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            >
              {t('homepage:finalCta.secondaryButton')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
