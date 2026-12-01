import { useTranslation } from 'react-i18next';
import { AlertCircle } from 'lucide-react';
import { type SupportedLocale } from '../config/business';
import { evaluatePublicConfigurationStatus, type ReadinessReport } from '../domain/productionReadiness';
import { SeoHead } from '../components/SeoHead';

interface LegalPageProps {
  locale: SupportedLocale;
  kind: 'privacy' | 'terms';
}

function ProductionBlockerBanner({ status }: { status: ReadinessReport }) {
  const { t } = useTranslation('legal');
  if (status.blockingCount === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      className="rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5"
    >
      <p className="font-semibold text-slate-900 flex items-center gap-2">
        <AlertCircle className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
        <span>{t('configBlocker.heading')}</span>
      </p>
      <p className="text-slate-600">{t('configBlocker.body')}</p>
      <ul className="list-disc pl-5 text-slate-600 space-y-0.5">
        {status.blockedCategories.map((cat) => (
          <li key={cat}>{t(`configBlocker.categories.${cat}`)}</li>
        ))}
      </ul>
    </div>
  );
}

export default function LegalPage({ locale, kind }: LegalPageProps) {
  const { t } = useTranslation(['privacy', 'legal']);
  const publicConfigStatus = evaluatePublicConfigurationStatus();

  if (kind === 'privacy') {
    const sections = t('privacy:sections', { returnObjects: true }) as Array<{ heading: string; body: string }>;
    return (
      <>
        <SeoHead routeKey="privacy" locale={locale} />
        <div className="py-12 sm:py-16 bg-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="border-b border-slate-200 pb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 break-words hyphens-auto">
                {t('privacy:title')}
              </h1>
              <p className="mt-2.5 text-base font-medium text-slate-600 leading-relaxed">{t('privacy:lead')}</p>
            </div>

            <div className="space-y-6">
              {sections.map((sec) => (
                <section key={sec.heading} className="border-b border-slate-100 pb-6 last:border-b-0">
                  <h2 className="text-lg font-bold text-slate-950 break-words">{sec.heading}</h2>
                  <p className="mt-2 text-sm text-slate-700 leading-relaxed">{sec.body}</p>
                </section>
              ))}
            </div>

            <ProductionBlockerBanner status={publicConfigStatus} />
          </div>
        </div>
      </>
    );
  }

  const termSections = t('legal:terms.sections', { returnObjects: true }) as Array<{ heading: string; body: string }>;
  return (
    <>
      <SeoHead routeKey="terms" locale={locale} />
      <div className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="border-b border-slate-200 pb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 break-words hyphens-auto">
              {t('legal:terms.title')}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{t('legal:terms.subtitle')}</p>
          </div>

          <div className="space-y-6">
            {termSections.map((sec) => (
              <section key={sec.heading} className="border-b border-slate-100 pb-6 last:border-b-0">
                <h2 className="text-lg font-bold text-slate-950">{sec.heading}</h2>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <ProductionBlockerBanner status={publicConfigStatus} />
        </div>
      </div>
    </>
  );
}
