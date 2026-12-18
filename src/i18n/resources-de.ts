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
