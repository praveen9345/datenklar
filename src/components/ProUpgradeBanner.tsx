import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, KeyRound, Lock, Sparkles } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import {
  activateLicense,
  clearActiveLicense,
  readActiveLicense,
  verifyStoredLicense,
  type ActiveLicenseState,
} from '../config/licensing';
import { FREE_LAUNCH_PROMO_ACTIVE } from '../config/pricing';
import { getMolliePaymentLink } from '../config/payments';
import { formatInteger } from '../domain/moneyAndDates';
import { ROUTE_MAP } from '../i18n/routeMap';

export function useLicenseState() {
  const [license, setLicense] = useState<ActiveLicenseState | null>(() => readActiveLicense());

  useEffect(() => {
    // Tier is granted only after the server confirms the stored key.
    let cancelled = false;
    void verifyStoredLicense().then((state) => {
      if (!cancelled) setLicense(state);
    });
    const sync = () => setLicense(readActiveLicense());
    window.addEventListener('tabklar-license-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      cancelled = true;
      window.removeEventListener('tabklar-license-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const activate = async (rawKey: string) => {
    const res = await activateLicense(rawKey);
    if (res.ok) {
      setLicense(res.state);
      window.dispatchEvent(new Event('tabklar-license-changed'));
    }
    return res;
  };

  const deactivate = () => {
    clearActiveLicense();
    setLicense(null);
    window.dispatchEvent(new Event('tabklar-license-changed'));
  };

  return {
    license,
    isProActive: FREE_LAUNCH_PROMO_ACTIVE || license !== null,
    isPromoUnlocked: FREE_LAUNCH_PROMO_ACTIVE && license === null,
    activate,
    deactivate,
  };
}

interface LicenseActivationCardProps {
  locale: SupportedLocale;
}

export function LicenseActivationCard({ locale }: LicenseActivationCardProps) {
  const { t } = useTranslation('pricing');
  const { license, activate, deactivate } = useLicenseState();
  const [keyInput, setKeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const res = await activate(keyInput);
    if (!res.ok) {
      setErrorMsg(t('licenseBox.invalidKey'));
      return;
    }
    setKeyInput('');
    setSuccessMsg(t('licenseBox.activatedNotice'));
  };

  const tierLabel =
    locale === 'de-DE'
      ? license?.tier === 'team'
        ? 'Team-Pass'
        : 'Pro-Pass'
      : license?.tier === 'team'
        ? 'TEAM PASS'
        : 'PRO PASS';

  return (
    <section
      aria-labelledby="license-activation-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>{locale === 'de-DE' ? 'Servergeprüfte Aktivierung' : 'Server-verified activation'}</span>
          </div>
          <h2 id="license-activation-heading" className="text-xl font-bold text-slate-950">
            {t('licenseBox.heading')}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {FREE_LAUNCH_PROMO_ACTIVE ? t('licenseBox.promoDescription') : t('licenseBox.description')}
          </p>
        </div>

        {license ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  {t('licenseBox.activeTitle', { tier: tierLabel })}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5 font-mono">
                  {t('licenseBox.activeDetail', { key: license.keyMasked })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={deactivate}
              className="rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 shrink-0 cursor-pointer"
            >
              {t('licenseBox.deactivateButton')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <label htmlFor="pricing-license-input" className="sr-only">
              {t('licenseBox.heading')}
            </label>
            <input
              id="pricing-license-input"
              type="text"
              value={keyInput}
              onChange={(e) => {
                setKeyInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={t('licenseBox.placeholder')}
              className="w-full sm:w-64 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:bg-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              {t('licenseBox.activateButton')}
            </button>
          </form>
        )}
      </div>

      {errorMsg && (
        <p role="alert" className="mt-3 text-xs font-semibold text-red-700">
          {errorMsg}
        </p>
      )}
      {successMsg && !errorMsg && (
        <p role="status" className="mt-3 text-xs font-semibold text-emerald-700">
          {successMsg}
        </p>
      )}
    </section>
  );
}

interface WorkspaceQuotaGateProps {
  locale: SupportedLocale;
  exceededMetric: 'rows' | 'pages' | 'files';
  actualCount: number;
  limitCount: number;
  onUnlocked?: () => void;
}

export function WorkspaceQuotaGate({
  locale,
  exceededMetric,
  actualCount,
  limitCount,
  onUnlocked,
}: WorkspaceQuotaGateProps) {
  const { t } = useTranslation('workspace');
  const { activate } = useLicenseState();
  const [keyInput, setKeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const proUrl = getMolliePaymentLink('pro');

  const formattedActual = formatInteger(actualCount, locale);
  const formattedLimit = formatInteger(limitCount, locale);
  const detailMessage =
    exceededMetric === 'pages'
      ? t('licensing.limitPagesMsg', { actual: formattedActual, limit: formattedLimit })
      : exceededMetric === 'files'
        ? t('licensing.limitFilesMsg', { actual: formattedActual, limit: formattedLimit })
        : t('licensing.limitRowsMsg', { actual: formattedActual, limit: formattedLimit });

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await activate(keyInput);
    if (!res.ok) {
      setErrorMsg(t('licensing.invalidKey'));
      return;
    }
    setKeyInput('');
    onUnlocked?.();
  };

  return (
    <div
      role="status"
      className="rounded-xl border border-blue-200 bg-blue-50/70 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-950">{t('licensing.limitTitle')}</h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">{detailMessage}</p>
          </div>
        </div>
        {proUrl ? (
          <a
            href={proUrl}
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('licensing.unlockCta')}</span>
          </a>
        ) : (
          <Link
            to={ROUTE_MAP.pricing[locale]}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('licensing.unlockCta')}</span>
          </Link>
        )}
      </div>

      <form onSubmit={handleActivate} className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-blue-200/70">
        <input
          type="text"
          value={keyInput}
          onChange={(e) => {
            setKeyInput(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder={t('licensing.keyPlaceholder')}
          aria-label={t('licensing.activatePrompt')}
          className="w-full sm:w-60 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-mono text-slate-900"
        />
        <button
          type="submit"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
        >
          {t('licensing.activateBtn')}
        </button>
        {errorMsg && (
          <span role="alert" className="text-xs font-semibold text-red-700">
            {errorMsg}
          </span>
        )}
      </form>
    </div>
  );
}
