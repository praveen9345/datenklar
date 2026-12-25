import React, { Suspense, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { FREE_LAUNCH_PROMO_ACTIVE, PRICING_PLANS } from '../config/pricing';
import { getMolliePaymentLink } from '../config/payments';
import { ROUTE_MAP } from '../i18n/routeMap';
import { GUIDE_ROUTES, getGuideRoutePath } from '../content/guideRoutes';
import { SeoHead } from '../components/SeoHead';
import { FaqSection, type FaqEntry } from '../components/FaqSection';

const BeforeAfterDemo = React.lazy(() =>
  import('../components/interactive/BeforeAfterDemo').then((m) => ({ default: m.BeforeAfterDemo }))
);
const FictionalCaseStudy = React.lazy(() =>
  import('../components/interactive/FictionalCaseStudy').then((m) => ({ default: m.FictionalCaseStudy }))
);
const EInvoiceDemo = React.lazy(() =>
  import('../components/interactive/EInvoiceDemo').then((m) => ({ default: m.EInvoiceDemo }))
);

interface HomePageProps {
  locale: SupportedLocale;
}

export default function HomePage({ locale }: HomePageProps) {
  const { t } = useTranslation(['homepage', 'pricing', 'faq', 'common', 'errors', 'einvoice']);
  const location = useLocation();
  const [proofView, setProofView] = useState<'beforeAfter' | 'caseStudy' | 'einvoice'>('beforeAfter');
  const [heroPreviewMode, setHeroPreviewMode] = useState<'spreadsheet' | 'einvoice'>('spreadsheet');
  const showMalformedNotice = Boolean(
    (location.state as { malformedUrlRedirect?: boolean } | null)?.malformedUrlRedirect
  );

  const howSteps = t('homepage:howItWorks.steps', { returnObjects: true }) as Array<{
    step: string;
    title: string;
    description: string;
  }>;
  const privacyPoints = t('homepage:privacyPreview.points', { returnObjects: true }) as string[];
  const faqItems = t('faq:items', { returnObjects: true }) as FaqEntry[];
  const isDe = locale === 'de-DE';

  const quickTools = [
    {
      id: 'cleanup',
      to: `${ROUTE_MAP.workspace[locale]}?tab=cleanup`,
      specTo: ROUTE_MAP.excelCleanup[locale],
      icon: FileSpreadsheet,
      title: t('homepage:hero.quickTools.cleanup.title'),
      io: t('homepage:hero.quickTools.cleanup.io'),
      cta: t('homepage:hero.quickTools.cleanup.cta'),
      specLabel: isDe ? 'Details' : 'Specs',
    },
    {
      id: 'pdf',
      to: `${ROUTE_MAP.workspace[locale]}?tab=pdf`,
      specTo: ROUTE_MAP.pdfToExcel[locale],
      icon: FileText,
      title: t('homepage:hero.quickTools.pdf.title'),
      io: t('homepage:hero.quickTools.pdf.io'),
      cta: t('homepage:hero.quickTools.pdf.cta'),
      specLabel: isDe ? 'Details' : 'Specs',
    },
    {
      id: 'report',
      to: `${ROUTE_MAP.workspace[locale]}?tab=report`,
      specTo: ROUTE_MAP.reportAutomation[locale],
      icon: Layers,
      badge: undefined as string | undefined,
      title: t('homepage:hero.quickTools.report.title'),
      io: t('homepage:hero.quickTools.report.io'),
      cta: t('homepage:hero.quickTools.report.cta'),
      specLabel: isDe ? 'Details' : 'Specs',
    },
    {
      id: 'einvoice',
      to: ROUTE_MAP.einvoiceValidator[locale],
      specTo: isDe ? '/de/ratgeber/xrechnung-pruefen' : '/en/guides/check-xrechnung',
      icon: FileCheck2,
      badge: t('einvoice:badge'),
      title: t('einvoice:homeCard.title'),
      io: t('einvoice:homeCard.description'),
      cta: t('einvoice:homeCard.primaryCta'),
      specLabel: t('einvoice:homeCard.secondaryLink'),
    },
  ];

  return (
    <>
      <SeoHead routeKey="home" locale={locale} visibleFaqItems={faqItems.slice(0, 6)} />

      {showMalformedNotice && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs sm:text-sm font-medium text-amber-950"
        >
          {t('errors:malformedUrlLanguage')}
        </div>
      )}

      {/* BAND 1: Hero + Single Bold Red Free during launch phase + Direct 3-Tool Quick-Launcher */}
      <section className="pt-8 pb-10 sm:pt-12 sm:pb-12 bg-white border-b border-slate-200/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              {FREE_LAUNCH_PROMO_ACTIVE ? (
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-xs sm:text-sm">
                  <span className="font-extrabold uppercase tracking-wide text-red-700 border-b-2 border-red-600 pb-0.5">
                    {t('homepage:hero.promoTag')}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-semibold text-slate-700">{t('homepage:hero.promoDetail')}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isDe
                      ? '100 % lokal im Browser · Keine Server-Uploads'
                      : '100% local in browser · Zero server uploads'}
                  </span>
                </div>
              )}

              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-slate-950 leading-[1.1]">
                {t('homepage:hero.headline')}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                {t('homepage:hero.supporting')}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to={ROUTE_MAP.workspace[locale]}
                  className="inline-flex max-w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 sm:px-6 py-3.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-blue-800 transition-colors"
                >
                  <span>{t('homepage:hero.primaryCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={ROUTE_MAP.example[locale]}
                  className="inline-flex max-w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  {t('homepage:hero.secondaryCta')}
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1.5 text-slate-700">
                  <Lock className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  {isDe ? 'Dateien bleiben auf Ihrem Gerät' : 'Files stay on your device'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isDe ? 'Keine Registrierung' : 'No account required'}</span>
                <span aria-hidden="true">·</span>
                <span>DATEV · Excel · PDF · XRechnung XML</span>
              </div>
            </div>

            {/* Crisp Visual Input -> Output Transformation Frame */}
            <div className="lg:col-span-5">
              <div
                role="region"
                aria-label={t('homepage:hero.flowLabel')}
                className="rounded-2xl border border-slate-200 bg-slate-950 text-white p-5 sm:p-6 shadow-xl space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                    <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    <span>{t('homepage:hero.flowLabel')}</span>
                  </div>
                  <div
                    role="group"
                    aria-label={isDe ? 'Vorschau-Modus wählen' : 'Switch preview mode'}
                    className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs font-semibold"
                  >
                    <button
                      type="button"
                      aria-pressed={heroPreviewMode === 'spreadsheet'}
                      onClick={() => setHeroPreviewMode('spreadsheet')}
                      className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        heroPreviewMode === 'spreadsheet'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isDe ? 'Excel / CSV' : 'Excel / CSV'}
                    </button>
                    <button
                      type="button"
                      aria-pressed={heroPreviewMode === 'einvoice'}
                      onClick={() => setHeroPreviewMode('einvoice')}
                      className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        heroPreviewMode === 'einvoice'
                          ? 'bg-blue-700 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isDe ? 'XRechnung XML' : 'XRechnung XML'}
                    </button>
                  </div>
                </div>

                {heroPreviewMode === 'spreadsheet' ? (
                  <>
                    {/* Stage 1: Raw Input */}
                    <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-1.5 text-xs font-mono">
                      <div className="flex items-center justify-between font-sans">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {isDe ? 'Eingang · Gemischte Exporte' : 'Input · Mixed raw export'}
                        </span>
                        <span className="text-[11px] text-rose-300">
                          {isDe ? 'Formatkonflikte' : 'Format conflicts'}
                        </span>
                      </div>
                      <p className="text-amber-300 break-all">26.11.2026 ; ord-104 ; münchen ; 1.250,50 €</p>
                      <p className="text-rose-300 break-all">01/02/2026 ; ORD-105 ; Berlin ; 1.250</p>
                    </div>

                    {/* Stage 2: Reconciled Output */}
                    <div className="rounded-xl bg-slate-900/90 border border-emerald-500/35 p-3.5 space-y-1.5 text-xs font-mono">
                      <div className="flex items-center justify-between font-sans">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          {isDe ? 'Ausgabe · Geprüfte Excel-Mappe' : 'Output · Verified Excel workbook'}
                        </span>
                        <span className="text-[11px] text-emerald-300 tabular-nums">
                          {isDe ? '1 Geprüft · 1 Prüfliste' : '1 Verified · 1 Exception'}
                        </span>
                      </div>
                      <p className="text-slate-100 break-all">
                        2026-11-26 | ORD-104 | München | {isDe ? '1.250,50 €' : '€1,250.50'}
                      </p>
                      <p className="text-amber-300 break-all">
                        ORD-105 → {isDe ? 'Prüfliste: Format bestätigen' : 'Exceptions: confirm 01/02'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {isDe ? 'Cent-genaue Kontrollsumme' : 'Control total reconciliation'}
                      </span>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        Δ {isDe ? '0,00 €' : '€0.00'}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Stage 1: Raw UBL/CII XML Input */}
                    <div className="rounded-xl bg-slate-900 border border-slate-800 p-3.5 space-y-1.5 text-xs font-mono">
                      <div className="flex items-center justify-between font-sans">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {isDe ? 'Eingang · UBL 2.1 / CII D16B XML' : 'Input · UBL 2.1 / CII D16B XML'}
                        </span>
                        <span className="text-[11px] text-blue-300">
                          XRechnung 3.0.2
                        </span>
                      </div>
                      <p className="text-slate-200 break-all">&lt;cbc:ID&gt;DEMO-2026-01&lt;/cbc:ID&gt;</p>
                      <p className="text-amber-300 break-all">&lt;cbc:BuyerReference&gt;04011000-99999-42&lt;/cbc:BuyerReference&gt;</p>
                    </div>

                    {/* Stage 2: XSD + Schematron + Decimal Output */}
                    <div className="rounded-xl bg-slate-900/90 border border-emerald-500/35 p-3.5 space-y-1.5 text-xs font-mono">
                      <div className="flex items-center justify-between font-sans">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          {isDe ? 'Ausgabe · XSD + Schematron + Arithmetik' : 'Output · XSD + Schematron + Decimal math'}
                        </span>
                        <span className="text-[11px] text-emerald-300 tabular-nums">
                          {isDe ? '0 Fehler' : '0 Errors'}
                        </span>
                      </div>
                      <p className="text-slate-100 break-all">
                        {isDe ? 'Netto 1.000,00 € + USt 190,00 € = 1.190,00 €' : 'Net €1,000.00 + VAT €190.00 = €1,190.00'}
                      </p>
                      <p className="text-emerald-300 break-all">
                        BR-DE-15 · PECH-01 · {isDe ? 'JSON-/HTML-Nachweis bereit' : 'JSON/HTML evidence ready'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {isDe ? 'Auf Ihrem PC · SHA-256 verifiziert' : 'On your PC · SHA-256 verified'}
                      </span>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        {isDe ? 'Technisch gültig' : 'Technically valid'}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Direct 4-Tool Quick-Launcher Strip inside Hero */}
          <div className="mt-8 pt-7 border-t border-slate-200">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3.5">
              {t('homepage:servicesSection.heading')}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col justify-between hover:border-blue-300 hover:bg-white transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        {tool.badge && (
                          <p className="text-xs font-bold uppercase tracking-wider text-blue-800 mb-0.5">
                            {tool.badge}
                          </p>
                        )}
                        <h3 className="text-base font-bold text-slate-950">{tool.title}</h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tool.io}</p>
                      </div>
                    </div>
                    <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 flex items-center justify-between gap-2 flex-wrap">
                      <Link
                        to={tool.to}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap"
                      >
                        <span>{tool.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {tool.specLabel && (
                        <Link
                          to={tool.specTo}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-950 hover:underline whitespace-nowrap"
                        >
                          {tool.specLabel}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Tabbed Interactive Proof (Before->After OR Monthly Case Study) */}
      <section className="py-12 lg:py-14 bg-slate-50 border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="group"
              aria-label={isDe ? 'Interaktive Live-Beispiele umschalten' : 'Switch interactive proof view'}
              className="inline-flex flex-wrap max-w-full items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start gap-1"
            >
              <button
                type="button"
                aria-pressed={proofView === 'beforeAfter'}
                onClick={() => setProofView('beforeAfter')}
                className={`rounded-lg px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  proofView === 'beforeAfter'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {isDe ? '1. Vorher → Nachher' : '1. Before → After'}
              </button>
              <button
                type="button"
                aria-pressed={proofView === 'caseStudy'}
                onClick={() => setProofView('caseStudy')}
                className={`rounded-lg px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  proofView === 'caseStudy'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {isDe ? '2. Monatsabschluss' : '2. Monthly Case Study'}
              </button>
              <button
                type="button"
                aria-pressed={proofView === 'einvoice'}
                onClick={() => setProofView('einvoice')}
                className={`rounded-lg px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  proofView === 'einvoice'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {isDe ? '3. E-Rechnung-Prüfung' : '3. E-Invoice Check'}
              </button>
            </div>

            <Link
              to={ROUTE_MAP.example[locale]}
              className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {isDe ? 'Vollständige Beispiel-Analyse öffnen →' : 'Open full interactive example →'}
            </Link>
          </div>

          <Suspense fallback={<p className="text-sm text-slate-600">{t('common:loading')}</p>}>
            {proofView === 'beforeAfter' ? (
              <BeforeAfterDemo locale={locale} />
            ) : proofView === 'caseStudy' ? (
              <FictionalCaseStudy locale={locale} compact />
            ) : (
              <EInvoiceDemo locale={locale} />
            )}
          </Suspense>
        </div>
      </section>

      {/* BAND 3: How It Works & Local GDPR Privacy Architecture (Focused 2-Column Split) */}
      <section aria-labelledby="how-heading" className="py-12 lg:py-16 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: 4 Clear Deterministic Steps */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h2 id="how-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  {t('homepage:howItWorks.heading')}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-2">{t('homepage:howItWorks.anonymiseNote')}</p>
              </div>

              <ol className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {howSteps.map((s) => (
                  <li key={s.step} className="py-3.5 flex items-start gap-4">
                    <span className="font-mono text-sm font-bold text-blue-700 pt-0.5 tabular-nums">{s.step}</span>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">{s.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{s.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Right: Privacy & Local Guarantee Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{isDe ? 'Architektur & Datenschutz' : 'Privacy by Architecture'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                  {t('homepage:privacyPreview.heading')}
                </h2>
                <p className="text-sm text-slate-700 font-medium leading-relaxed">
                  {t('homepage:privacyPreview.lead')}
                </p>
                <ul className="space-y-2 text-sm text-slate-700 pt-2 border-t border-slate-200">
                  {privacyPoints.slice(0, 3).map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-1">
                  <Link
                    to={ROUTE_MAP.privacy[locale]}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    <span>{t('homepage:privacyPreview.linkText')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4: Concise Pricing Preview (Single €0 Launch Accent on Pro Card) */}
      <section aria-labelledby="pricing-preview-heading" className="py-12 lg:py-16 bg-slate-50 border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 id="pricing-preview-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {FREE_LAUNCH_PROMO_ACTIVE ? t('pricing:promoTitle') : t('pricing:title')}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                {FREE_LAUNCH_PROMO_ACTIVE ? t('pricing:promoBindingNotice') : t('pricing:bindingNotice')}
              </p>
            </div>
            <Link
              to={ROUTE_MAP.pricing[locale]}
              className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {isDe ? 'Alle Preisdetails ansehen →' : 'View full pricing details →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-7">
            {PRICING_PLANS.map((plan) => {
              const isPromo = FREE_LAUNCH_PROMO_ACTIVE;
              const features = (
                isPromo && plan.id === 'free'
                  ? t('pricing:plans.free.promoFeatures', { returnObjects: true })
                  : t(`pricing:plans.${plan.id}.features`, { returnObjects: true })
              ) as string[];
              const isRec = Boolean(plan.recommended);
              const mollieUrl = plan.id === 'free' || isPromo ? null : getMolliePaymentLink(plan.id);
              const zeroPrice = t('pricing:plans.free.price');
              const regularPrice = t(`pricing:plans.${plan.id}.price`);
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-5 sm:p-6 flex flex-col justify-between ${
                    isRec
                      ? 'border-2 border-blue-700 bg-white shadow-sm'
                      : 'border border-slate-200 bg-white shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {t(`pricing:plans.${plan.id}.name`)}
                      </p>
                      {isPromo && isRec ? (
                        <span className="text-xs sm:text-sm font-extrabold text-red-700 border-b-2 border-red-600 pb-0.5">
                          {t('pricing:promoPlanTag')}
                        </span>
                      ) : isRec ? (
                        <span className="text-xs font-bold text-blue-700">{t('pricing:recommendedBadge')}</span>
                      ) : plan.id === 'team' ? (
                        <span className="text-xs font-semibold text-slate-600">{t('pricing:teamRegularTag')}</span>
                      ) : null}
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                      {isPromo && plan.billingCycle === 'monthly' ? (
                        <>
                          <del className="text-xl font-bold text-slate-600 line-through decoration-rose-600 decoration-2 tabular-nums">
                            {regularPrice}
                          </del>
                          <p className="text-3xl font-extrabold text-slate-950 tabular-nums">{zeroPrice}</p>
                        </>
                      ) : (
                        <p className="text-3xl font-extrabold text-slate-950 tabular-nums">{regularPrice}</p>
                      )}
                      {plan.billingCycle === 'monthly' && (
                        <span className="text-sm font-semibold text-slate-600">{t('pricing:perMonthSuffix')}</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-blue-700 mt-1">
                      {isPromo ? t(`pricing:plans.${plan.id}.promoCycle`) : t(`pricing:plans.${plan.id}.cycle`)}
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-700">
                      {features.slice(0, 5).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5">
                    {plan.id === 'free' && (
                      <Link
                        to={ROUTE_MAP.workspace[locale]}
                        className="w-full inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors sm:whitespace-nowrap text-center leading-snug"
                      >
                        {t('pricing:plans.free.cta')}
                      </Link>
                    )}
                    {plan.id === 'pro' &&
                      (isPromo ? (
                        <Link
                          to={ROUTE_MAP.workspace[locale]}
                          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors sm:whitespace-nowrap text-center leading-snug"
                        >
                          {t('pricing:plans.pro.promoCta')}
                        </Link>
                      ) : mollieUrl ? (
                        <a
                          href={mollieUrl}
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors sm:whitespace-nowrap text-center leading-snug"
                        >
                          {t('pricing:plans.pro.cta')}
                        </a>
                      ) : (
                        <Link
                          to={ROUTE_MAP.pricing[locale]}
                          className="w-full inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors sm:whitespace-nowrap text-center leading-snug"
                        >
                          {t('pricing:plans.pro.fallbackCta')}
                        </Link>
                      ))}
                    {plan.id === 'team' && (
                      <Link
                        to={`${ROUTE_MAP.assessment[locale]}?pkg=team`}
                        className="w-full inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors sm:whitespace-nowrap text-center leading-snug"
                      >
                        {isPromo ? t('pricing:plans.team.promoCta') : t('pricing:plans.team.cta')}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 5: Featured Knowledge Base Guides */}
      <section aria-labelledby="home-guides-heading" className="py-12 bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 id="home-guides-heading" className="text-2xl font-extrabold tracking-tight text-slate-950">
                {isDe ? 'E-Rechnungspflicht, XRechnung & DATEV: Praxisratgeber' : 'Practical Guides for Finance, Ops & GDPR'}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {isDe
                  ? 'Fristen 2025/2027/2028, XRechnung öffnen und prüfen, ZUGFeRD-PDFs, DATEV-CSVs und sichere Monatsabschlüsse – verständlich erklärt.'
                  : 'Guides covering European CSV dialects, confidential PDF extraction, XRechnung XML checks and safe monthly closes.'}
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
            {(isDe
              ? [
                  'e-rechnung-pflicht-fristen',
                  'e-rechnung-nicht-verschoben-dezember-2026',
                  'check-xrechnung-locally',
                  'xrechnung-oeffnen-anzeigen',
                  'zugferd-pdf-pruefen',
                  'datev-csv-excel-cleanup',
                ]
                  .map((id) => GUIDE_ROUTES.find((a) => a.id === id))
                  .filter((a): a is (typeof GUIDE_ROUTES)[number] => Boolean(a))
              : [
                  GUIDE_ROUTES[0],
                  GUIDE_ROUTES[1],
                  GUIDE_ROUTES.find((a) => a.id === 'check-xrechnung-locally') ?? GUIDE_ROUTES[2],
                ]
            ).map((article) => {
              const content = { title: article.titles[locale], excerpt: article.excerpts[locale] };
              return (
                <article
                  key={article.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between shadow-xs hover:border-blue-300 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <span>{article.updatedIso}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {article.readingMinutes} {isDe ? 'Min.' : 'min'}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-950 leading-snug">
                      <Link to={getGuideRoutePath(article, locale)} className="hover:text-blue-700 transition-colors">
                        {content.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{content.excerpt}</p>
                  </div>
                  <div className="pt-3.5 mt-3.5 border-t border-slate-100">
                    <Link
                      to={getGuideRoutePath(article, locale)}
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

      {/* BAND 6: Concise 6-Question Preview FAQ (Expandable) */}
      <FaqSection previewLimit={6} guidesTo={ROUTE_MAP.guides[locale]} />

      {/* BAND 7: Final CTA */}
      <section aria-labelledby="final-cta-heading" className="py-14 lg:py-16 bg-slate-950 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="final-cta-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {t('homepage:finalCta.heading')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {t('homepage:finalCta.text')}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <span>{t('homepage:finalCta.button')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTE_MAP.pricing[locale]}
              className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {t('homepage:finalCta.secondaryButton')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
