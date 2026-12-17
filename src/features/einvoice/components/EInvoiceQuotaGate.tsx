import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { KeyRound, Lock } from 'lucide-react';
import type { EInvoiceLocale } from '../types';
import { useLicenseState } from '../../../components/ProUpgradeBanner';
import { getMolliePaymentLink } from '../../../config/payments';
import { formatInteger } from '../../../domain/moneyAndDates';
import { ROUTE_MAP } from '../../../i18n/routeMap';

export type EInvoiceQuotaMetric =
  | 'einvoiceLines'
  | 'einvoiceBatchFiles'
  | 'evidenceReports'
  | 'correctionGuides';

export interface EInvoiceQuotaGateProps {
  locale: EInvoiceLocale;
  exceededMetric: EInvoiceQuotaMetric;
  actualCount?: number;
  limitCount?: number;
  onUnlocked?: () => void;
}

export function EInvoiceQuotaGate({
  locale,
  exceededMetric,
  actualCount = 0,
  limitCount = 0,
  onUnlocked,
}: EInvoiceQuotaGateProps) {
  const { t } = useTranslation('einvoiceValidation');
  const { activate } = useLicenseState();
  const [keyInput, setKeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const proUrl = getMolliePaymentLink('pro');

  const formattedActual = formatInteger(actualCount, locale);
  const formattedLimit = formatInteger(limitCount, locale);

  const detailMessage =
    exceededMetric === 'einvoiceLines'
      ? t('licensing.limitLinesMsg', { actual: formattedActual, limit: formattedLimit })
      : exceededMetric === 'einvoiceBatchFiles'
        ? t('licensing.limitBatchFilesMsg', { actual: formattedActual, limit: formattedLimit })
        : exceededMetric === 'evidenceReports'
          ? t('licensing.limitEvidenceReportsMsg')
          : t('licensing.limitCorrectionGuidesMsg');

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
      role="region"
      aria-label={t('licensing.limitTitle')}
      className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-950">
              {t('licensing.limitTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
              {detailMessage}
            </p>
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

      <form
        onSubmit={handleActivate}
        className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3 border-t border-blue-200/80"
      >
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
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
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
