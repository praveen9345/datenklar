export * from './extensions';

export type EInvoiceLocale = 'de-DE' | 'en-GB';

export type ValidationTargetProfile = 'AUTO' | 'XRECHNUNG' | 'EN16931';

export type ValidationProgressStage =
  | 'file_gate'
  | 'secure_parse'
  | 'syntax_detection'
  | 'schema_validation'
  | 'en16931_validation'
  | 'profile_validation'
  | 'arithmetic_validation'
  | 'plausibility_validation'
  | 'correction_guide'
  | 'report_generation';

export type FindingSource = 'EN16931' | 'XRECHNUNG' | 'SCHEMA' | 'TABKLAR';

export type FindingSeverity = 'fatal' | 'error' | 'warning' | 'information';

export type ValidationClassification =
  | 'TECHNICALLY_INVALID'
  | 'NOT_READY_FOR_AUTOMATED_ACCEPTANCE'
  | 'TECHNICALLY_VALID_WITH_WARNINGS'
  | 'TECHNICALLY_VALID'
  | 'RECIPIENT_REQUIREMENTS_UNKNOWN'
  | 'UNSUPPORTED_PROFILE'
  | 'SECURITY_REJECTED';

export type DetectedInvoiceFormat =
  | {
      syntax: 'UBL';
      documentType: 'INVOICE';
      profile: 'XRECHNUNG' | 'EN16931' | 'UNKNOWN';
      customizationId?: string;
      profileId?: string;
      isExtension?: boolean;
      isCvd?: boolean;
      matchedScenarioName?: string;
    }
  | {
      syntax: 'UBL';
      documentType: 'CREDIT_NOTE';
      profile: 'XRECHNUNG' | 'EN16931' | 'UNKNOWN';
      customizationId?: string;
      profileId?: string;
      isExtension?: boolean;
      isCvd?: boolean;
      matchedScenarioName?: string;
    }
  | {
      syntax: 'CII';
      documentType: 'INVOICE';
      profile: 'XRECHNUNG' | 'EN16931' | 'UNKNOWN';
      guidelineId?: string;
      isExtension?: boolean;
      isCvd?: boolean;
      matchedScenarioName?: string;
    };

export interface CorrectionGuideEntry {
  ruleId: string;
  source: FindingSource;
  title: string;
  plainSummary: string;
  meaning: string;
  likelyCauses: string[];
  correctionSteps: string[];
  businessTerms: string[];
  documentationLinks: string[];
  officialRule: boolean;
  reviewed: boolean;
  reviewedDate: string;
}

export interface RuleFinding {
  ruleId: string;
  source: FindingSource;
  severity: FindingSeverity;
  rawSchematronSeverity?: FindingSeverity;
  message: string;
  location?: string;
  testExpression?: string;
  businessTerms: string[];
  suppliedValue?: string;
  expectedCondition?: string;
  official: boolean;
  correctionGuide?: CorrectionGuideEntry | null;
}

export interface MoneyValue {
  originalLexical: string;
  normalizedDecimal: string;
  currency: string;
  scale: number;
  businessTerm: string;
  location: string;
}

export interface ArithmeticCheck {
  checkId: string;
  businessTerm?: string;
  labelKey: string;
  supplied: string;
  calculated: string;
  difference: string;
  currency: string;
  tolerance: string;
  passed: boolean;
  relatedRuleIds: string[];
}

export interface CodeListCheck {
  suppliedCode: string;
  listName: string;
  listId: string;
  listVersion: string;
  businessTerm: string;
  location?: string;
  valid: boolean;
  allowedAlternatives?: string[];
}

export interface TaxBreakdownSummary {
  categoryCode: string;
  ratePercent: string;
  taxableAmount: string;
  taxAmount: string;
  currency: string;
  exemptionReasonCode?: string;
}

export interface LineSummary {
  lineId: string;
  name?: string;
  quantity?: string;
  unitCode?: string;
  unitPrice?: string;
  netAmount?: string;
  vatCategoryCode?: string;
  vatRatePercent?: string;
}

export interface ExtractedInvoiceData {
  invoiceNumber?: string;
  issueDate?: string;
  dueDate?: string;
  invoiceTypeCode?: string;
  currencyCode?: string;
  taxCurrencyCode?: string;
  buyerReference?: string;
  sellerName?: string;
  sellerCountryCode?: string;
  sellerVatId?: string;
  sellerEndpointId?: string;
  sellerEndpointScheme?: string;
  buyerName?: string;
  buyerCountryCode?: string;
  buyerVatId?: string;
  buyerEndpointId?: string;
  buyerEndpointScheme?: string;
  paymentMeansCode?: string;
  iban?: string;
  bic?: string;
  lineCount: number;
  lineExtensionTotal?: string;
  allowanceTotal?: string;
  chargeTotal?: string;
  taxExclusiveAmount?: string;
  taxTotalAmount?: string;
  taxInclusiveAmount?: string;
  prepaidAmount?: string;
  payableRoundingAmount?: string;
  payableAmount?: string;
  taxBreakdowns: TaxBreakdownSummary[];
  linesPreview: LineSummary[];
  linesTruncated: boolean;
}

export interface ProfileConflictInfo {
  selectedProfile: ValidationTargetProfile;
  detectedProfile: 'XRECHNUNG' | 'EN16931' | 'UNKNOWN';
  declaredCustomizationId?: string;
  effectiveRuleProfile: 'XRECHNUNG' | 'EN16931';
}

export interface ValidatorFileChecksumEntry {
  sha256: string;
  sizeBytes: number;
}

export interface ValidatorBundleManifest {
  bundle: string;
  bundleVersion: string;
  xrechnungVersion: string;
  kositReferenceVersion: string;
  cenSchematronVersion: string;
  publishedDate: string;
  sha256: string;
  supportedSyntaxes: Array<'UBL_INVOICE' | 'UBL_CREDIT_NOTE' | 'CII'>;
  active: boolean;
  basePath: string;
  runtimeBasePath: string;
  runtimeFiles: Record<string, ValidatorFileChecksumEntry>;
  files: Record<string, ValidatorFileChecksumEntry>;
}

export interface ResultCounts {
  officialFatal: number;
  officialErrors: number;
  officialWarnings: number;
  officialInformation: number;
  schemaErrors: number;
  schemaWarnings: number;
  en16931Errors: number;
  en16931Warnings: number;
  xrechnungErrors: number;
  xrechnungWarnings: number;
  plausibilityErrors: number;
  plausibilityWarnings: number;
  plausibilityInformation: number;
  totalFindings: number;
}

export interface PdfXmlFieldComparison {
  field: 'invoiceNumber' | 'payableAmount' | 'taxInclusiveAmount' | 'iban' | 'sellerVatId';
  xmlValue: string;
  pdfValue?: string;
  status: 'match' | 'differs' | 'not-found';
  /** Ali Kousha 2026-12-30: IBAN/payable-amount mismatch = hard stop
   * (hold payment until a person picks the correct value);
   * invoice-number mismatch = warning only. */
  severity: 'hard-stop' | 'warning' | 'none';
}

export interface ValidationResult {
  requestId: string;
  tabklarVersion: string;
  validatorEngineVersion: string;
  correctionGuideVersion: string;
  bundleManifest: {
    bundle: string;
    bundleVersion: string;
    xrechnungVersion: string;
    kositReferenceVersion: string;
    cenSchematronVersion: string;
    publishedDate: string;
    sha256: string;
  };
  fileSha256: string;
  fileSizeBytes: number;
  selectedProfile: ValidationTargetProfile;
  effectiveRuleProfile: 'XRECHNUNG' | 'EN16931' | null;
  profileConflict?: ProfileConflictInfo;
  detectedFormat: DetectedInvoiceFormat;
  classification: ValidationClassification;
  recipientRequirementsChecked: false;
  counts: ResultCounts;
  officialFindings: RuleFinding[];
  plausibilityFindings: RuleFinding[];
  arithmeticChecks: ArithmeticCheck[];
  codeListChecks: CodeListCheck[];
  extractedData?: ExtractedInvoiceData;
  pdfXmlComparison?: PdfXmlFieldComparison[];
  validatedAtIso: string;
  durationMs: number;
  plausibilityChecksEnabled: boolean;
}

export type SafeErrorCode =
  | 'INVALID_EXTENSION'
  | 'INVALID_MIME'
  | 'EMPTY_FILE'
  | 'FILE_TOO_LARGE'
  | 'DISALLOWED_ARCHIVE'
  | 'UNSUPPORTED_PDF_V1'
  | 'PDF_NO_EMBEDDED_XML'
  | 'PDF_EXTRACTION_FAILED'
  | 'DISALLOWED_EXECUTABLE'
  | 'DISALLOWED_BINARY_OR_NULL'
  | 'MALFORMED_UTF8'
  | 'UNSUPPORTED_ENCODING'
  | 'DISALLOWED_DOCTYPE'
  | 'DISALLOWED_ENTITY'
  | 'DISALLOWED_EXTERNAL_ENTITY_REF'
  | 'DISALLOWED_XINCLUDE'
  | 'DISALLOWED_EXTERNAL_SCHEMA_LOCATION'
  | 'UNSAFE_PROCESSING_INSTRUCTION'
  | 'MALFORMED_XML'
  | 'MULTIPLE_ROOTS'
  | 'UNSUPPORTED_ROOT_DOCUMENT'
  | 'UNSUPPORTED_PROFILE'
  | 'EXCESSIVE_DEPTH'
  | 'EXCESSIVE_ELEMENTS'
  | 'EXCESSIVE_TEXT_PER_FIELD'
  | 'EXCESSIVE_TOTAL_TEXT'
  | 'EXCESSIVE_INVOICE_LINES'
  | 'QUOTA_EXCEEDED'
  | 'BUNDLE_INTEGRITY_FAILED'
  | 'BUNDLE_INACTIVE'
  | 'VALIDATION_TIMEOUT'
  | 'VALIDATION_CANCELLED'
  | 'ENGINE_FAILURE';

export interface SafeValidationError {
  code: SafeErrorCode;
  stage: ValidationProgressStage;
  securityRejected: boolean;
  titleKey: string;
  messageKey: string;
  fallbackTitle: string;
  fallbackMessage: string;
  detailParams?: Record<string, string | number>;
}

/** Provenance shown when the validated XML was extracted from a hybrid PDF. */
export interface ExtractedFromPdfInfo {
  pdfFilename: string;
  pdfSizeBytes: number;
  attachmentFilename: string;
}

export interface WorkerValidationRequest {
  requestId: string;
  fileBytes: ArrayBuffer;
  originalFilename: string;
  mimeType?: string;
  selectedProfile: ValidationTargetProfile;
  locale: EInvoiceLocale;
  options: {
    runPlausibilityChecks: boolean;
    includeInvoiceDataPreview: boolean;
    maxAllowedLines?: number;
  };
}

export interface WorkerProgressMessage {
  type: 'progress';
  requestId: string;
  stage: ValidationProgressStage;
  stageIndex: number;
  totalStages: number;
}

export interface WorkerCancelMessage {
  type: 'cancel';
  requestId: string;
}

export interface WorkerReadyMessage {
  type: 'ready';
}

export interface WorkerValidationResponse {
  type: 'result';
  requestId: string;
  status: 'completed' | 'rejected' | 'failed' | 'cancelled';
  result?: ValidationResult;
  error?: SafeValidationError;
}

export interface RuleIndexEntry {
  ruleId: string;
  source: 'EN16931' | 'XRECHNUNG';
  defaultSeverity: FindingSeverity;
  syntaxes: Array<'UBL' | 'CII'>;
  businessTerms: string[];
  sampleMessage: string;
}

export interface RuleIndexFile {
  bundleVersion: string;
  cenSchematronVersion: string;
  xrechnungVersion: string;
  generatedAt: string;
  ruleCount: number;
  rules: RuleIndexEntry[];
}
