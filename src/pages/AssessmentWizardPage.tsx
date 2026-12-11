import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { CONTACT_RECIPIENT_EMAIL, businessConfig, type SupportedLocale } from '../config/business';
import { FREE_LAUNCH_PROMO_ACTIVE } from '../config/pricing';
import { calculateDeletionDeadline } from '../config/retention';
import { useAssessmentDraft } from '../context/AssessmentContext';
import {
  evaluateAssessment,
  type FileTypeOption,
  type FrequencyOption,
  type GoalOption,
} from '../domain/assessmentEngine';
import { formatDateLocalized } from '../domain/moneyAndDates';
import { ROUTE_MAP } from '../i18n/routeMap';
import { tDyn } from '../i18n';
import { SeoHead } from '../components/SeoHead';

interface AssessmentWizardPageProps {
  locale: SupportedLocale;
}

interface ValidationErrorItem {
  fieldId: string;
  message: string;
}

export default function AssessmentWizardPage({ locale }: AssessmentWizardPageProps) {
  const { t } = useTranslation(['assessment', 'forms', 'validation', 'errors', 'pricing', 'common']);
  const location = useLocation();
  const navigate = useNavigate();
  const {
    draft,
    restoreFailed,
    updateAssessment,
    updateOutputDetails,
    updatePrivacy,
    updateContact,
    applyQueryPreselectionOnce,
    resetDraft,
  } = useAssessmentDraft();

  const [websiteUrl, setWebsiteUrl] = useState('');
  const [startedAt] = useState(() => Date.now() - 3500);
  const [validationErrors, setValidationErrors] = useState<ValidationErrorItem[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const getFieldError = (fieldId: string) => validationErrors.find((e) => e.fieldId === fieldId)?.message;

  const params = new URLSearchParams(location.search);
  const pkgParam = params.get('pkg');
  const requestedPlanId = pkgParam === 'pro' || pkgParam === 'team' ? pkgParam : null;

  // Sync optional query pre-selection (?service=...&pkg=...) once per query string so language switching keeps user edits
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const serviceParam = searchParams.get('service');
    const pkg = searchParams.get('pkg');
    const patch: Partial<Parameters<typeof updateAssessment>[0]> = {};
    if (
      serviceParam === 'excel_cleanup' ||
      serviceParam === 'pdf_to_excel' ||
      serviceParam === 'report_automation' ||
      serviceParam === 'einvoice_onboarding' ||
      serviceParam === 'unsure'
    ) {
      patch.goal = serviceParam;
    }
    if (pkg === 'team') {
      if (!patch.goal) {
        patch.goal = 'report_automation';
      }
      patch.frequency = 'monthly';
    }
    if (Object.keys(patch).length > 0) {
      applyQueryPreselectionOnce(location.search, patch);
    }
  }, [location.search, applyQueryPreselectionOnce]);

  const effectivePreferredLang: SupportedLocale = draft.contact.preferredLanguage ?? locale;
  const evaluation = evaluateAssessment(draft.assessment);
  const proposedDeletionIso = calculateDeletionDeadline(new Date().toISOString());

  const validateAll = (): ValidationErrorItem[] => {
    const errors: ValidationErrorItem[] = [];
    if (draft.contact.companyName.trim().length < 2) {
      errors.push({ fieldId: 'contact-company', message: t('validation:requiredField') });
    }
    if (draft.contact.contactPerson.trim().length < 2) {
      errors.push({ fieldId: 'contact-person', message: t('validation:requiredField') });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contact.businessEmail.trim())) {
      errors.push({ fieldId: 'contact-email', message: t('validation:invalidEmail') });
    }
    if (
      !draft.privacy.anonymisedConfirmed ||
      !draft.privacy.minimalDataConfirmed ||
      !draft.privacy.privacyReadConfirmed
    ) {
      errors.push({
        fieldId: 'priv-anonymised',
        message: t('validation:privacyConsentRequired'),
      });
    }
    if (draft.assessment.containsPersonalData && !draft.privacy.personalDataAckConfirmed) {
      errors.push({
        fieldId: 'priv-personal-ack',
        message: t('validation:personalDataConfirmRequired'),
      });
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateAll();
    if (errors.length > 0) {
      setValidationErrors(errors);
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    if (websiteUrl.trim().length > 0 || Date.now() - startedAt < 1000) {
      setServerError(t('errors:formValidationFailed'));
      return;
    }

    setValidationErrors([]);
    setServerError(null);
    setIsSubmitting(true);

    try {
      const year = new Date().getFullYear();
      const seq = 1000 + Math.floor(Math.random() * 9000);
      const projectId = `TK-${year}-${seq}`;

      const formParams = new URLSearchParams();
      formParams.set('form-name', 'tabklar-assessment');
      formParams.set('bot-field', websiteUrl);
      formParams.set('projectReference', projectId);
      formParams.set('goal', draft.assessment.goal);
      formParams.set('frequency', draft.assessment.frequency);
      formParams.set('fileType', draft.assessment.fileType);
      formParams.set('complexity', evaluation.complexity);
      formParams.set('suitabilityScore', String(evaluation.suitabilityScore));
      formParams.set('recommendedPackage', requestedPlanId ?? evaluation.likelyStarterPackage);
      formParams.set('companyName', draft.contact.companyName.trim());
      formParams.set('contactPerson', draft.contact.contactPerson.trim());
      formParams.set('businessEmail', draft.contact.businessEmail.trim());
      formParams.set('telephone', draft.contact.telephone.trim());
      formParams.set('city', draft.contact.city.trim());
      formParams.set('country', draft.contact.country);
      formParams.set('preferredLanguage', effectivePreferredLang);
      formParams.set('preferredContactMethod', draft.contact.preferredContactMethod);
      formParams.set('projectNote', draft.contact.projectNote.trim());
      formParams.set(
        'assessmentSummaryJson',
        JSON.stringify({
          requestedPlanId,
          assessment: draft.assessment,
          outputDetails: {
            ...draft.outputDetails,
            kpiNames: draft.outputDetails.kpiNames.map((k) => k.trim()).filter(Boolean),
          },
          evaluation: {
            complexity: evaluation.complexity,
            suitabilityScore: evaluation.suitabilityScore,
          },
        })
      );

      const isLocalPreview =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

      if (isLocalPreview) {
        const resp = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formParams.toString(),
        });

        if (!resp.ok && resp.status !== 404 && resp.status !== 405) {
          setServerError(t('errors:serverUnavailable'));
          setIsSubmitting(false);
          return;
        }
      } else {
        const recommendedPkg = requestedPlanId ?? evaluation.likelyStarterPackage;
        const emailPayload = {
          _subject: `[TabKlar ${recommendedPkg.toUpperCase()}] Neue Anfrage ${projectId} – ${draft.contact.companyName.trim()}`,
          _replyto: draft.contact.businessEmail.trim(),
          _template: 'table',
          _captcha: 'false',
          projectReference: projectId,
          recommendedPackage: recommendedPkg,
          promoActive: FREE_LAUNCH_PROMO_ACTIVE ? '0 EUR Launch Promo' : 'Regular',
          goal: draft.assessment.goal,
          frequency: draft.assessment.frequency,
          fileType: draft.assessment.fileType,
          fileCount: String(draft.assessment.fileCount),
          pageCount: String(draft.assessment.pageCount),
          rowCount: String(draft.assessment.rowCount),
          desiredOutputFormat: draft.assessment.desiredOutputFormat,
          complexity: evaluation.complexity,
          suitabilityScore: `${evaluation.suitabilityScore}/100`,
          companyName: draft.contact.companyName.trim(),
          contactPerson: draft.contact.contactPerson.trim(),
          businessEmail: draft.contact.businessEmail.trim(),
          telephone: draft.contact.telephone.trim() || '-',
          country: draft.contact.country,
          preferredLanguage: effectivePreferredLang,
          requiredColumns: draft.outputDetails.requiredColumns.trim() || '-',
          projectNote: draft.contact.projectNote.trim() || '-',
        };

        const mailResp = await fetch(`https://formsubmit.co/ajax/${CONTACT_RECIPIENT_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(emailPayload),
        });

        // Best-effort backup capture on Netlify Forms (non-blocking)
        void fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formParams.toString(),
        }).catch(() => undefined);

        if (!mailResp.ok) {
          setServerError(t('errors:serverUnavailable'));
          setIsSubmitting(false);
          return;
        }
      }

      resetDraft();
      navigate(`${ROUTE_MAP.thankYou[locale]}?ref=${encodeURIComponent(projectId)}`, {
        state: {
          projectId,
          preferredLanguage: effectivePreferredLang,
          deletionDeadlineIso: proposedDeletionIso,
        },
      });
    } catch {
      setServerError(t('errors:serverUnavailable'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead routeKey="assessment" locale={locale} />
      <div className="py-10 sm:py-14 bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2">
            {requestedPlanId && (
              <p className="text-xs font-bold text-blue-800">
                {t(`pricing:plans.${requestedPlanId}.name`)} ·{' '}
                {FREE_LAUNCH_PROMO_ACTIVE
                  ? `${t('pricing:plans.free.price')} (${locale === 'de-DE' ? 'Start-Aktion, regulär ' : 'Launch Promo, reg. '}${t(`pricing:plans.${requestedPlanId}.price`)})`
                  : t(`pricing:plans.${requestedPlanId}.price`)}
              </p>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              {t('assessment:title')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t('assessment:subtitle')}</p>
            <p className="text-xs text-slate-500">{t('assessment:localProgressSaved')}</p>
          </div>

          {/* Direct Workspace Shortcut Banner */}
          <div className="rounded-xl border border-blue-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 mt-0.5">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-950">{t('assessment:workspaceShortcut.title')}</p>
                <p className="text-xs text-slate-600 mt-0.5">{t('assessment:workspaceShortcut.description')}</p>
              </div>
            </div>
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3.5 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 whitespace-nowrap shrink-0"
            >
              <span>{t('assessment:workspaceShortcut.cta')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {restoreFailed && (
            <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              {t('errors:localProgressRestoreFailed')}
            </div>
          )}

          {/* Accessible Error Summary */}
          {validationErrors.length > 0 && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              aria-labelledby="validation-summary-title"
              className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              <h2 id="validation-summary-title" className="font-bold">
                {t('validation:summaryTitle')}
              </h2>
              <ul className="mt-2 list-disc pl-5 space-y-1">
                {validationErrors.map((err) => (
                  <li key={err.fieldId}>
                    <a href={`#${err.fieldId}`} className="underline font-medium">
                      {err.message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {serverError && (
            <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* Honeypot hidden from human users */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website-url-hp">Website</label>
              <input
                id="website-url-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            {/* Section 1: Scope & Process */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <fieldset className="space-y-3">
                <legend className="text-base sm:text-lg font-bold text-slate-950">
                  {t('assessment:step1.question')}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      'excel_cleanup',
                      'pdf_to_excel',
                      'report_automation',
                      'einvoice_onboarding',
                      'unsure',
                    ] as const
                  ).map((goal) => {
                    const selected = draft.assessment.goal === goal;
                    return (
                      <label
                        key={goal}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                          selected ? 'border-blue-700 bg-blue-50/50' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="goal"
                          value={goal}
                          checked={selected}
                          onChange={() => updateAssessment({ goal: goal as GoalOption })}
                          className="mt-0.5"
                        />
                        <span className="text-sm font-medium text-slate-900">
                          {t(`assessment:step1.options.${goal}`)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label htmlFor="step2-frequency" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('assessment:step2.frequencyLabel')}
                  </label>
                  <select
                    id="step2-frequency"
                    value={draft.assessment.frequency}
                    onChange={(e) => updateAssessment({ frequency: e.target.value as FrequencyOption })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {(['one_off', 'weekly', 'monthly', 'quarterly', 'irregular'] as const).map((f) => (
                      <option key={f} value={f}>
                        {t(`assessment:step2.frequencies.${f}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="step3-filetype" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('assessment:step3.fileTypeLabel')}
                  </label>
                  <select
                    id="step3-filetype"
                    value={draft.assessment.fileType}
                    onChange={(e) => updateAssessment({ fileType: e.target.value as FileTypeOption })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {(['xlsx', 'xls', 'csv', 'pdf', 'image', 'other'] as const).map((ft) => (
                      <option key={ft} value={ft}>
                        {t(`assessment:step3.fileTypes.${ft}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="step3-files" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('assessment:step3.fileCountLabel')}
                  </label>
                  <input
                    id="step3-files"
                    type="number"
                    min={1}
                    max={500}
                    value={draft.assessment.fileCount}
                    onChange={(e) => updateAssessment({ fileCount: Math.max(1, Number(e.target.value) || 1) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="step4-format" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('assessment:step4.outputFormatLabel')}
                  </label>
                  <select
                    id="step4-format"
                    value={draft.assessment.desiredOutputFormat}
                    onChange={(e) =>
                      updateAssessment({
                        desiredOutputFormat: e.target.value as 'xlsx' | 'csv' | 'both' | 'power_query_workbook',
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {(['xlsx', 'csv', 'both', 'power_query_workbook'] as const).map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {t(`assessment:step4.outputFormats.${fmt}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Optional expandable technical details */}
              <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 group">
                <summary className="flex items-center justify-between cursor-pointer text-xs sm:text-sm font-semibold text-slate-800 list-none">
                  <span>
                    {locale === 'de-DE'
                      ? 'Optionale Dateimerkmale & Kennzahlen ergänzen'
                      : 'Add optional file characteristics & KPIs'}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label htmlFor="step3-pages" className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('assessment:step3.pageCountLabel')}
                      </label>
                      <input
                        id="step3-pages"
                        type="number"
                        min={0}
                        max={5000}
                        value={draft.assessment.pageCount}
                        onChange={(e) => updateAssessment({ pageCount: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="step3-rows" className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('assessment:step3.rowCountLabel')}
                      </label>
                      <input
                        id="step3-rows"
                        type="number"
                        min={0}
                        step={500}
                        max={5000000}
                        value={draft.assessment.rowCount}
                        onChange={(e) => updateAssessment({ rowCount: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="step4-cols" className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('assessment:step4.requiredColumnsLabel')}
                      </label>
                      <input
                        id="step4-cols"
                        type="text"
                        maxLength={400}
                        value={draft.outputDetails.requiredColumns}
                        onChange={(e) => updateOutputDetails({ requiredColumns: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(
                      [
                        'repeatingStructure',
                        'isScannedPdf',
                        'containsPersonalData',
                        'multiPageTables',
                        'crossFileMatching',
                        'sourceTotalsAvailable',
                      ] as const
                    ).map((flagKey) => (
                      <label
                        key={flagKey}
                        className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={draft.assessment[flagKey]}
                          onChange={(e) => updateAssessment({ [flagKey]: e.target.checked })}
                          className="mt-0.5"
                        />
                        <span>{t(`assessment:step3.flags.${flagKey}`)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </details>
            </section>

            {/* Section 2: Contact Details */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <h2 className="text-base sm:text-lg font-bold text-slate-950">{t('assessment:step7.heading')}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-company" className="block text-xs font-semibold text-slate-700">
                    {t('forms:companyName.label')} *
                  </label>
                  <p className="text-xs text-slate-500 mb-1">{t('forms:companyName.hint')}</p>
                  <input
                    id="contact-company"
                    type="text"
                    required
                    maxLength={120}
                    aria-invalid={Boolean(getFieldError('contact-company'))}
                    aria-describedby={getFieldError('contact-company') ? 'contact-company-error' : undefined}
                    value={draft.contact.companyName}
                    onChange={(e) => updateContact({ companyName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  {getFieldError('contact-company') && (
                    <p id="contact-company-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {getFieldError('contact-company')}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-person" className="block text-xs font-semibold text-slate-700">
                    {t('forms:contactPerson.label')} *
                  </label>
                  <p className="text-xs text-slate-500 mb-1">{t('forms:contactPerson.hint')}</p>
                  <input
                    id="contact-person"
                    type="text"
                    required
                    maxLength={120}
                    aria-invalid={Boolean(getFieldError('contact-person'))}
                    aria-describedby={getFieldError('contact-person') ? 'contact-person-error' : undefined}
                    value={draft.contact.contactPerson}
                    onChange={(e) => updateContact({ contactPerson: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  {getFieldError('contact-person') && (
                    <p id="contact-person-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {getFieldError('contact-person')}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700">
                    {t('forms:businessEmail.label')} *
                  </label>
                  <p className="text-xs text-slate-500 mb-1">{t('forms:businessEmail.hint')}</p>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={160}
                    aria-invalid={Boolean(getFieldError('contact-email'))}
                    aria-describedby={getFieldError('contact-email') ? 'contact-email-error' : undefined}
                    value={draft.contact.businessEmail}
                    onChange={(e) => updateContact({ businessEmail: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  {getFieldError('contact-email') && (
                    <p id="contact-email-error" role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {getFieldError('contact-email')}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700">
                    {t('forms:telephone.label')}
                  </label>
                  <p className="text-xs text-slate-500 mb-1">{t('forms:telephone.hint')}</p>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={40}
                    value={draft.contact.telephone}
                    onChange={(e) => updateContact({ telephone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="contact-country" className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('forms:country.label')}
                  </label>
                  <select
                    id="contact-country"
                    value={draft.contact.country}
                    onChange={(e) => updateContact({ country: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {businessConfig.supportedCountries.map((c) => (
                      <option key={c} value={c}>
                        {tDyn(t, `forms:country.options.${c}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-pref-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('forms:preferredLanguage.label')}
                  </label>
                  <select
                    id="contact-pref-lang"
                    value={effectivePreferredLang}
                    onChange={(e) => updateContact({ preferredLanguage: e.target.value as SupportedLocale })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="de-DE">{t('forms:preferredLanguage.options.de-DE')}</option>
                    <option value="en-GB">{t('forms:preferredLanguage.options.en-GB')}</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="contact-note" className="block text-xs font-semibold text-slate-700">
                    {t('forms:projectNote.label')}
                  </label>
                  <p className="text-xs text-slate-500 mb-1">{t('forms:projectNote.hint')}</p>
                  <textarea
                    id="contact-note"
                    rows={3}
                    maxLength={1500}
                    value={draft.contact.projectNote}
                    onChange={(e) => updateContact({ projectNote: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Privacy & Submit */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />
                <h2 className="text-base sm:text-lg font-bold text-slate-950">{t('assessment:step5.heading')}</h2>
              </div>

              {getFieldError('priv-anonymised') && (
                <p id="priv-consent-error" role="alert" className="text-xs font-medium text-red-700">
                  {getFieldError('priv-anonymised')}
                </p>
              )}

              <div className="space-y-2.5">
                <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-xs sm:text-sm cursor-pointer hover:bg-slate-50">
                  <input
                    id="priv-anonymised"
                    type="checkbox"
                    checked={draft.privacy.anonymisedConfirmed}
                    aria-invalid={Boolean(getFieldError('priv-anonymised') && !draft.privacy.anonymisedConfirmed)}
                    aria-describedby={getFieldError('priv-anonymised') ? 'priv-consent-error' : undefined}
                    onChange={(e) => updatePrivacy({ anonymisedConfirmed: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>{t('assessment:step5.checkboxes.anonymised')}</span>
                </label>

                <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-xs sm:text-sm cursor-pointer hover:bg-slate-50">
                  <input
                    id="priv-minimal"
                    type="checkbox"
                    checked={draft.privacy.minimalDataConfirmed}
                    aria-invalid={Boolean(getFieldError('priv-anonymised') && !draft.privacy.minimalDataConfirmed)}
                    aria-describedby={getFieldError('priv-anonymised') ? 'priv-consent-error' : undefined}
                    onChange={(e) => updatePrivacy({ minimalDataConfirmed: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>{t('assessment:step5.checkboxes.minimalData')}</span>
                </label>

                <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-xs sm:text-sm cursor-pointer hover:bg-slate-50">
                  <input
                    id="priv-read"
                    type="checkbox"
                    checked={draft.privacy.privacyReadConfirmed}
                    aria-invalid={Boolean(getFieldError('priv-anonymised') && !draft.privacy.privacyReadConfirmed)}
                    aria-describedby={getFieldError('priv-anonymised') ? 'priv-consent-error' : undefined}
                    onChange={(e) => updatePrivacy({ privacyReadConfirmed: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>{t('assessment:step5.checkboxes.readPrivacy')}</span>
                </label>
              </div>

              {draft.assessment.containsPersonalData && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2.5 text-xs sm:text-sm text-amber-950">
                  <h3 className="font-bold">{t('assessment:step5.personalDataWarningTitle')}</h3>
                  <p>{t('assessment:step5.personalDataWarningBody')}</p>
                  <label className="flex items-start gap-2.5 pt-1 font-semibold cursor-pointer">
                    <input
                      id="priv-personal-ack"
                      type="checkbox"
                      checked={draft.privacy.personalDataAckConfirmed}
                      aria-invalid={Boolean(getFieldError('priv-personal-ack'))}
                      aria-describedby={getFieldError('priv-personal-ack') ? 'priv-personal-ack-error' : undefined}
                      onChange={(e) => updatePrivacy({ personalDataAckConfirmed: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span>{t('assessment:step5.personalDataConfirmLabel')}</span>
                  </label>
                  {getFieldError('priv-personal-ack') && (
                    <p id="priv-personal-ack-error" role="alert" className="text-xs font-medium text-red-700">
                      {getFieldError('priv-personal-ack')}
                    </p>
                  )}
                </div>
              )}

              {/* Compact Evaluation & Retention Strip */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-800">{t('assessment:step8.labels.suitabilityTitle')}: </span>
                  <span className="font-mono font-bold text-blue-800">{evaluation.suitabilityScore}/100</span>
                  {' · '}
                  <span>{t(`assessment:step8.complexity.${evaluation.complexity}`)}</span>
                </div>
                <div className="tabular-nums">
                  {t('assessment:step6.retentionPreview', {
                    date: formatDateLocalized(proposedDeletionIso, locale),
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-500">{t('assessment:step6.disabledBanner')}</p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{isSubmitting ? t('assessment:step7.submitting') : t('assessment:step7.submitButton')}</span>
                </button>
              </div>
            </section>
          </form>
        </div>
      </div>
    </>
  );
}
