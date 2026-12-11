import i18n, { type TFunction } from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { SupportedLocale } from '../config/business';
import { DEFAULT_LOCALE } from './localeConfig';
import { checkTranslationParity } from './parityCheck';

import deCommon from './de-DE/common.json';
import deNavigation from './de-DE/navigation.json';
import deHomepage from './de-DE/homepage.json';
import deServices from './de-DE/services.json';
import deExcelCleanup from './de-DE/excelCleanup.json';
import dePdfToExcel from './de-DE/pdfToExcel.json';
import deReportAutomation from './de-DE/reportAutomation.json';
import deAssessment from './de-DE/assessment.json';
import dePricing from './de-DE/pricing.json';
import deExample from './de-DE/example.json';
import dePrivacy from './de-DE/privacy.json';
import deLegal from './de-DE/legal.json';
import deFaq from './de-DE/faq.json';
import deForms from './de-DE/forms.json';
import deValidation from './de-DE/validation.json';
import deEmails from './de-DE/emails.json';
import deWorkspace from './de-DE/workspace.json';
import deErrors from './de-DE/errors.json';
import deMetadata from './de-DE/metadata.json';
import deGuides from './de-DE/guides.json';
import deEinvoice from './de-DE/einvoice.json';
import deEinvoiceValidation from './de-DE/einvoiceValidation.json';
import deEinvoiceCorrectionGuide from './de-DE/einvoiceCorrectionGuide.json';
import deEinvoiceErrors from './de-DE/einvoiceErrors.json';
import deEinvoiceReports from './de-DE/einvoiceReports.json';

import enCommon from './en-GB/common.json';
import enNavigation from './en-GB/navigation.json';
import enHomepage from './en-GB/homepage.json';
import enServices from './en-GB/services.json';
import enExcelCleanup from './en-GB/excelCleanup.json';
import enPdfToExcel from './en-GB/pdfToExcel.json';
import enReportAutomation from './en-GB/reportAutomation.json';
import enAssessment from './en-GB/assessment.json';
import enPricing from './en-GB/pricing.json';
import enExample from './en-GB/example.json';
import enPrivacy from './en-GB/privacy.json';
import enLegal from './en-GB/legal.json';
import enFaq from './en-GB/faq.json';
import enForms from './en-GB/forms.json';
import enValidation from './en-GB/validation.json';
import enEmails from './en-GB/emails.json';
import enWorkspace from './en-GB/workspace.json';
import enErrors from './en-GB/errors.json';
import enMetadata from './en-GB/metadata.json';
import enGuides from './en-GB/guides.json';
import enEinvoice from './en-GB/einvoice.json';
import enEinvoiceValidation from './en-GB/einvoiceValidation.json';
import enEinvoiceCorrectionGuide from './en-GB/einvoiceCorrectionGuide.json';
import enEinvoiceErrors from './en-GB/einvoiceErrors.json';
import enEinvoiceReports from './en-GB/einvoiceReports.json';

export const deResources = {
  common: deCommon,
  navigation: deNavigation,
  homepage: deHomepage,
  services: deServices,
  excelCleanup: deExcelCleanup,
  pdfToExcel: dePdfToExcel,
  reportAutomation: deReportAutomation,
  assessment: deAssessment,
  pricing: dePricing,
  example: deExample,
  privacy: dePrivacy,
  legal: deLegal,
  faq: deFaq,
  forms: deForms,
  validation: deValidation,
  emails: deEmails,
  workspace: deWorkspace,
  errors: deErrors,
  metadata: deMetadata,
  guides: deGuides,
  einvoice: deEinvoice,
  einvoiceValidation: deEinvoiceValidation,
  einvoiceCorrectionGuide: deEinvoiceCorrectionGuide,
  einvoiceErrors: deEinvoiceErrors,
  einvoiceReports: deEinvoiceReports,
} as const;

export const enResources = {
  common: enCommon,
  navigation: enNavigation,
  homepage: enHomepage,
  services: enServices,
  excelCleanup: enExcelCleanup,
  pdfToExcel: enPdfToExcel,
  reportAutomation: enReportAutomation,
  assessment: enAssessment,
  pricing: enPricing,
  example: enExample,
  privacy: enPrivacy,
  legal: enLegal,
  faq: enFaq,
  forms: enForms,
  validation: enValidation,
  emails: enEmails,
  workspace: enWorkspace,
  errors: enErrors,
  metadata: enMetadata,
  guides: enGuides,
  einvoice: enEinvoice,
  einvoiceValidation: enEinvoiceValidation,
  einvoiceCorrectionGuide: enEinvoiceCorrectionGuide,
  einvoiceErrors: enEinvoiceErrors,
  einvoiceReports: enEinvoiceReports,
} as const;

export const resources = {
  'de-DE': deResources,
  'en-GB': enResources,
} as const;

export const NAMESPACES = Object.keys(deResources) as Array<keyof typeof deResources>;

export type TranslationResources = typeof deResources;

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: typeof deResources;
  }
}

const isDev = typeof process !== 'undefined' ? process.env.NODE_ENV !== 'production' : false;

if (isDev) {
  const parity = checkTranslationParity(deResources, enResources);
  if (!parity.ok) {
    console.warn('[i18n] Translation parity issue detected:', parity);
  }
}

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources,
    lng: DEFAULT_LOCALE,
    fallbackLng: DEFAULT_LOCALE,
    defaultNS: 'common',
    ns: NAMESPACES,
    interpolation: {
      escapeValue: false,
    },
    saveMissing: isDev,
    missingKeyHandler: (lngs, ns, key) => {
      if (isDev) {
        console.warn(`[i18n] Missing translation key: ${lngs.join(',')} -> ${ns}:${key}`);
      }
    },
    parseMissingKeyHandler: (key) => {
      return isDev ? `[MISSING: ${key}]` : '';
    },
  });
}

export function tDyn(
  tFn: TFunction<any, any>,
  key: string,
  options?: Record<string, unknown>
): string {
  return (tFn as unknown as (k: string, o?: Record<string, unknown>) => string)(key, options);
}

export function setActiveLocale(locale: SupportedLocale): Promise<unknown> {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
  return i18n.changeLanguage(locale);
}

export default i18n;
