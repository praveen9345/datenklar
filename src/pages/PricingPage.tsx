import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { PRICING_PLANS } from '../config/pricing';
import { getMolliePaymentLink } from '../config/payments';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';
import { LicenseActivationCard } from '../components/ProUpgradeBanner';

interface PricingPageProps {
  locale: SupportedLocale;
}

export default function PricingPage({ locale }: PricingPageProps) {
  const { t } = useTranslation('pricing');
  const [interval, setInterval] = useState<'monthly' | 'annual'>('monthly');
  const assurancePoints = t('assurance.points', { returnObjects: true }) as Array<{
    title: string;
    text: string;
  }>;

  return (
    <>
      <SeoHead routeKey="pricing" locale={locale} />
      <div className="py-12 sm:py-16 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">{t('title')}</h1>
              <p className="text-base text-slate-600 mt-3 leading-relaxed">{t('subtitle')}</p>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-2">{t('bindingNotice')}</p>
            </div>

            {/* Monthly / Annual (-20%) Billing Switcher */}
            <div
              role="group"
              aria-label={t('billingToggle.label')}
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start lg:self-auto shrink-0"
            >
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                aria-pressed={interval === 'monthly'}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  interval === 'monthly'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {t('billingToggle.monthly')}
              </button>
              <button
                type="button"
                onClick={() => setInterval('annual')}
                aria-pressed={interval === 'annual'}
                className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  interval === 'annual'
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {t('billingToggle.annual')}
              </button>
            </div>
          </div>

          {/* Free Browser Workspace Banner */}
          <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-950">{t('workspaceBanner.title')}</h2>
                <p className="text-sm text-slate-600 mt-0.5">{t('workspaceBanner.description')}</p>
              </div>
            </div>
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <span>{t('workspaceBanner.cta')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 3 Simple Plans: Free (€0), Pro Pass (€5/mo), Team & Custom (€29/mo) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => {
              const features = t(`plans.${plan.id}.features`, { returnObjects: true }) as string[];
              const isRec = Boolean(plan.recommended);
              const mollieUrl = plan.id === 'free' ? null : getMolliePaymentLink(plan.id);
              const isAnnual = interval === 'annual' && plan.billingCycle === 'monthly';
              const displayPrice =
                plan.id === 'free'
                  ? t('plans.free.price')
                  : isAnnual
                    ? t(`plans.${plan.id}.annualPrice`)
                    : t(`plans.${plan.id}.price`);
              const displayCycle =
                plan.id === 'free'
                  ? t('plans.free.cycle')
                  : isAnnual
                    ? t(`plans.${plan.id}.annualCycle`)
                    : t(`plans.${plan.id}.cycle`);

              return (
                <article
                  key={plan.id}
                  className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between ${
                    isRec
                      ? 'border-2 border-blue-700 bg-white shadow-md'
                      : 'border border-slate-200 bg-white shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {t(`plans.${plan.id}.name`)}
                      </p>
                      {isRec && (
                        <span className="text-xs font-bold text-blue-700">{t('recommendedBadge')}</span>
                      )}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1.5">
                      <p className="text-4xl font-extrabold text-slate-950 tabular-nums">{displayPrice}</p>
                      {plan.billingCycle === 'monthly' && (
                        <span className="text-sm font-semibold text-slate-500">{t('perMonthSuffix')}</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-blue-700 mt-1">{displayCycle}</p>
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">{t(`plans.${plan.id}.audience`)}</p>

                    <ul className="mt-6 space-y-2.5 text-sm text-slate-700 pt-5 border-t border-slate-100">
                      {features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 space-y-2.5">
                    {plan.id === 'free' && (
                      <Link
                        to={ROUTE_MAP.workspace[locale]}
                        className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
                      >
                        {t('plans.free.cta')}
                      </Link>
                    )}

                    {plan.id === 'pro' &&
                      (mollieUrl ? (
                        <a
                          href={mollieUrl}
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                        >
                          {t('plans.pro.cta')}
                        </a>
                      ) : (
                        <Link
                          to={`${ROUTE_MAP.assessment[locale]}?pkg=pro`}
                          className="w-full inline-flex items-center justify-center rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                        >
                          {t('plans.pro.fallbackCta')}
                        </Link>
                      ))}

                    {plan.id === 'team' && (
                      <>
                        <Link
                          to={`${ROUTE_MAP.assessment[locale]}?pkg=team`}
                          className="w-full inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
                        >
                          {t('plans.team.cta')}
                        </Link>
                        {mollieUrl && (
                          <a
                            href={mollieUrl}
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-100 transition-colors"
                          >
                            {t('plans.team.mollieCta')}
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 text-center">{t('vatFooterNote')}</p>

          {/* Offline Pro / Team License Activation */}
          <LicenseActivationCard locale={locale} />

          {/* Why Transparent Monthly Pricing */}
          <section aria-labelledby="assurance-heading" className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <h2 id="assurance-heading" className="text-xl font-bold text-slate-950">
              {t('assurance.heading')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-slate-100">
              {assurancePoints.map((pt) => (
                <div key={pt.title} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-slate-950">{pt.title}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{pt.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
