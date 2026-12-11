import type { PackageId } from '../config/pricing';

export type GoalOption =
  | 'excel_cleanup'
  | 'pdf_to_excel'
  | 'report_automation'
  | 'einvoice_onboarding'
  | 'unsure';
export type FrequencyOption = 'one_off' | 'weekly' | 'monthly' | 'quarterly' | 'irregular';
export type TimeSpentOption = 'under_30m' | '30_to_60m' | '1_to_3h' | '3_to_8h' | 'over_8h';
export type FileTypeOption = 'xlsx' | 'xls' | 'csv' | 'pdf' | 'image' | 'other';
export type ComplexityLevel = 'simple' | 'medium' | 'individual_review';
export type SuitabilityBand = 'individual_analysis' | 'partially_automatable' | 'strong_candidate';

export interface AssessmentInput {
  goal: GoalOption;
  frequency: FrequencyOption;
  currentTimeSpent: TimeSpentOption;
  recipientCount: number;
  currentOutput: string;
  manualStepsCount: number;
  recurringProblemsCount: number;

  fileType: FileTypeOption;
  fileCount: number;
  pageCount: number;
  rowCount: number;
  repeatingStructure: boolean;
  repeatingColumns: boolean;
  isScannedPdf: boolean;
  hasHandwriting: boolean;
  poorScanQuality: boolean;
  isPasswordProtected: boolean;
  multiPageTables: boolean;
  irregularLayout: boolean;
  layoutCount: number;
  sourceTotalsAvailable: boolean;
  containsPersonalData: boolean;
  canAnonymiseSample: boolean;
  hasLegacyMacros: boolean;
  hasExternalDbLinks: boolean;
  crossFileMatching: boolean;
  unclearDuplicateRules: boolean;
  reconstructFormulas: boolean;
  unpredictableFormatChanges: boolean;
  subjectiveInterpretation: boolean;

  desiredOutputFormat: 'xlsx' | 'csv' | 'both' | 'power_query_workbook';
  kpiCount: number;
  clearOutputRequirements: boolean;
  repeatableBusinessRules: boolean;
  sourceSystemsCount: number;
  sourceFieldsChangeMonthly: boolean;
  manualCorrectionsRequired: boolean;
  rowByRowJudgement: boolean;
  unclearSourceOwnership: boolean;
  inconsistentIdentifiers: boolean;
  needsLiveApi: boolean;
  needsAccountingWriteAccess: boolean;
  needsRealTime: boolean;
  needsComplexPermissions: boolean;
  needsForecasting: boolean;
  needsLegalTaxInterpretation: boolean;
}

export interface SuitabilityFactor {
  key: string;
  impact: 'positive' | 'negative';
  points: number;
}

export interface AssessmentResult {
  complexity: ComplexityLevel;
  likelyStarterPackage: PackageId;
  suitabilityScore: number;
  suitabilityBand: SuitabilityBand;
  suitabilityFactors: SuitabilityFactor[];
  riskFlags: string[];
  missingInformation: string[];
  recommendedNextStepKey: string;
}

export const DEFAULT_ASSESSMENT_INPUT: AssessmentInput = {
  goal: 'report_automation',
  frequency: 'monthly',
  currentTimeSpent: '1_to_3h',
  recipientCount: 3,
  currentOutput: '',
  manualStepsCount: 3,
  recurringProblemsCount: 2,

  fileType: 'xlsx',
  fileCount: 2,
  pageCount: 0,
  rowCount: 2500,
  repeatingStructure: true,
  repeatingColumns: true,
  isScannedPdf: false,
  hasHandwriting: false,
  poorScanQuality: false,
  isPasswordProtected: false,
  multiPageTables: false,
  irregularLayout: false,
  layoutCount: 1,
  sourceTotalsAvailable: true,
  containsPersonalData: false,
  canAnonymiseSample: true,
  hasLegacyMacros: false,
  hasExternalDbLinks: false,
  crossFileMatching: false,
  unclearDuplicateRules: false,
  reconstructFormulas: false,
  unpredictableFormatChanges: false,
  subjectiveInterpretation: false,

  desiredOutputFormat: 'power_query_workbook',
  kpiCount: 4,
  clearOutputRequirements: true,
  repeatableBusinessRules: true,
  sourceSystemsCount: 1,
  sourceFieldsChangeMonthly: false,
  manualCorrectionsRequired: false,
  rowByRowJudgement: false,
  unclearSourceOwnership: false,
  inconsistentIdentifiers: false,
  needsLiveApi: false,
  needsAccountingWriteAccess: false,
  needsRealTime: false,
  needsComplexPermissions: false,
  needsForecasting: false,
  needsLegalTaxInterpretation: false,
};

export function evaluateAssessment(input: AssessmentInput): AssessmentResult {
  const state: { complexity: ComplexityLevel } = { complexity: 'simple' };
  const riskFlags: string[] = [];
  const missingInformation: string[] = [];

  const elevate = (target: ComplexityLevel) => {
    if (target === 'individual_review') {
      state.complexity = 'individual_review';
    } else if (target === 'medium' && state.complexity === 'simple') {
      state.complexity = 'medium';
    }
  };

  // Excel & CSV rules
  const isExcelOrGeneral = input.goal === 'excel_cleanup' || input.fileType === 'xlsx' || input.fileType === 'xls' || input.fileType === 'csv';
  if (isExcelOrGeneral) {
    if (input.rowCount > 10000) {
      elevate('medium');
      riskFlags.push('over_10k_rows');
    }
    if (input.fileCount > 3) {
      elevate('medium');
      riskFlags.push('over_3_files');
    }
    if (input.crossFileMatching) {
      elevate('medium');
      riskFlags.push('cross_file_matching');
    }
    if (input.unclearDuplicateRules) {
      elevate('medium');
      riskFlags.push('unclear_duplicate_rules');
      missingInformation.push('define_duplicate_key_rule');
    }
    if (input.reconstructFormulas) {
      elevate('medium');
      riskFlags.push('formula_reconstruction');
    }

    if (input.rowCount > 100000) {
      elevate('individual_review');
      riskFlags.push('over_100k_rows');
    }
    if (input.isPasswordProtected) {
      elevate('individual_review');
      riskFlags.push('protected_workbook');
    }
    if (input.hasLegacyMacros) {
      elevate('individual_review');
      riskFlags.push('legacy_macros');
    }
    if (input.hasExternalDbLinks) {
      elevate('individual_review');
      riskFlags.push('external_db_links');
    }
    if (input.containsPersonalData && !input.canAnonymiseSample) {
      elevate('individual_review');
      riskFlags.push('sensitive_personal_data_not_anonymisable');
    }
    if (input.unpredictableFormatChanges) {
      elevate('individual_review');
      riskFlags.push('unpredictable_source_changes');
    }
  }

  // PDF rules
  const isPdf = input.goal === 'pdf_to_excel' || input.fileType === 'pdf' || input.fileType === 'image';
  if (isPdf) {
    if (input.isScannedPdf) {
      elevate('medium');
      riskFlags.push('scanned_pdf_ocr');
    }
    if (input.pageCount > 20) {
      elevate('medium');
      riskFlags.push('over_20_pages');
    }
    if (input.multiPageTables) {
      elevate('medium');
      riskFlags.push('multi_page_tables');
    }
    if (input.irregularLayout) {
      elevate('medium');
      riskFlags.push('irregular_layout');
    }
    if (input.layoutCount > 1) {
      elevate('medium');
      riskFlags.push('multiple_pdf_layouts');
    }

    if (input.hasHandwriting) {
      elevate('individual_review');
      riskFlags.push('handwriting_present');
    }
    if (input.poorScanQuality) {
      elevate('individual_review');
      riskFlags.push('poor_scan_quality');
    }
    if (input.isPasswordProtected) {
      elevate('individual_review');
      riskFlags.push('password_protected_pdf');
    }
    if (input.layoutCount > 5) {
      elevate('individual_review');
      riskFlags.push('over_5_layouts');
    }
    if (input.containsPersonalData && !input.canAnonymiseSample) {
      elevate('individual_review');
      riskFlags.push('personal_data_anonymisation_unclear');
    }
    if (input.subjectiveInterpretation) {
      elevate('individual_review');
      riskFlags.push('subjective_field_interpretation');
    }
  }

  // Report automation & B2B onboarding rules
  const isAutomation =
    input.goal === 'report_automation' ||
    input.goal === 'einvoice_onboarding' ||
    input.frequency === 'monthly' ||
    input.frequency === 'weekly' ||
    input.frequency === 'quarterly';
  if (isAutomation) {
    if (input.sourceSystemsCount > 1 || input.fileCount > 1) {
      elevate('medium');
      if (input.sourceSystemsCount > 1) riskFlags.push('multiple_sources');
    }
    if (input.kpiCount > 5) {
      elevate('medium');
      riskFlags.push('over_5_kpis');
    }
    if (input.sourceFieldsChangeMonthly) {
      elevate('medium');
      riskFlags.push('monthly_changing_fields');
    }
    if (input.crossFileMatching) {
      elevate('medium');
      if (!riskFlags.includes('cross_file_matching')) riskFlags.push('cross_file_matching');
    }
    if (input.manualCorrectionsRequired) {
      elevate('medium');
      riskFlags.push('manual_corrections_dependency');
    }

    if (input.needsLiveApi) {
      elevate('individual_review');
      riskFlags.push('live_api_required');
    }
    if (input.needsAccountingWriteAccess) {
      elevate('individual_review');
      riskFlags.push('accounting_write_access_required');
    }
    if (input.needsRealTime) {
      elevate('individual_review');
      riskFlags.push('real_time_reporting_required');
    }
    if (input.needsComplexPermissions) {
      elevate('individual_review');
      riskFlags.push('complex_permissions_required');
    }
    if (input.needsForecasting) {
      elevate('individual_review');
      riskFlags.push('forecasting_requested');
    }
    if (input.needsLegalTaxInterpretation) {
      elevate('individual_review');
      riskFlags.push('legal_tax_interpretation_excluded');
    }
    if (input.sourceSystemsCount > 3) {
      elevate('individual_review');
      riskFlags.push('over_3_source_systems');
    }
  }

  // Missing information checks
  if (!input.currentOutput.trim()) {
    missingInformation.push('describe_target_output');
  }
  if (!input.sourceTotalsAvailable) {
    missingInformation.push('clarify_control_totals');
  }
  if (input.goal === 'unsure') {
    missingInformation.push('clarify_primary_goal');
  }
  if (input.kpiCount === 0 && input.goal === 'report_automation') {
    missingInformation.push('list_required_kpis');
  }
  missingInformation.push('provide_anonymised_sample_file');

  // Suitability Score (0 - 100)
  let score = 50;
  const factors: SuitabilityFactor[] = [];

  const addFactor = (key: string, impact: 'positive' | 'negative', points: number) => {
    score = impact === 'positive' ? score + points : score - points;
    factors.push({ key, impact, points });
  };

  if (input.frequency === 'monthly' || input.frequency === 'weekly' || input.frequency === 'quarterly') {
    addFactor('recurring_frequency', 'positive', 14);
  }
  if (input.repeatingStructure) {
    addFactor('stable_file_structure', 'positive', 12);
  }
  if (input.repeatingColumns) {
    addFactor('recurring_column_names', 'positive', 8);
  }
  if (input.currentTimeSpent !== 'under_30m') {
    addFactor('measurable_manual_time', 'positive', 6);
  }
  if (input.clearOutputRequirements) {
    addFactor('clear_output_requirements', 'positive', 7);
  }
  if (input.sourceTotalsAvailable) {
    addFactor('available_control_totals', 'positive', 7);
  }
  if (input.repeatableBusinessRules) {
    addFactor('repeatable_business_rules', 'positive', 8);
  }
  if (input.layoutCount <= 2) {
    addFactor('low_exceptional_layouts', 'positive', 5);
  }

  // Negative factors
  if (input.hasHandwriting) {
    addFactor('handwriting_detected', 'negative', 25);
  }
  if (input.sourceFieldsChangeMonthly || input.unpredictableFormatChanges) {
    addFactor('frequent_layout_changes', 'negative', 16);
  }
  if (!input.clearOutputRequirements || (input.goal === 'report_automation' && input.kpiCount === 0)) {
    addFactor('undefined_kpis_or_output', 'negative', 10);
  }
  if (input.sourceSystemsCount > 3 || input.fileCount > 5) {
    addFactor('many_data_sources', 'negative', 12);
  }
  if (input.rowByRowJudgement || input.subjectiveInterpretation) {
    addFactor('row_by_row_judgement', 'negative', 18);
  }
  if (input.unclearSourceOwnership) {
    addFactor('unclear_source_ownership', 'negative', 10);
  }
  if (!input.sourceTotalsAvailable) {
    addFactor('missing_control_totals', 'negative', 8);
  }
  if (input.inconsistentIdentifiers) {
    addFactor('inconsistent_identifiers', 'negative', 12);
  }

  const boundedScore = Math.max(0, Math.min(100, score));
  let suitabilityBand: SuitabilityBand = 'partially_automatable';
  if (boundedScore <= 39) {
    suitabilityBand = 'individual_analysis';
  } else if (boundedScore >= 70) {
    suitabilityBand = 'strong_candidate';
  }

  let likelyStarterPackage: PackageId = 'excel_rescue';
  if (input.goal === 'report_automation' || input.goal === 'einvoice_onboarding') {
    likelyStarterPackage = 'refresh_report';
  } else if (input.goal === 'pdf_to_excel' || input.fileType === 'pdf') {
    likelyStarterPackage = 'pdf_data_rescue';
  } else if (input.goal === 'unsure') {
    likelyStarterPackage = input.frequency === 'monthly' ? 'refresh_report' : 'excel_rescue';
  }

  const recommendedNextStepKey =
    state.complexity === 'individual_review'
      ? 'schedule_scope_review_with_anonymised_sample'
      : 'send_anonymised_sample_for_fixed_quote';

  return {
    complexity: state.complexity,
    likelyStarterPackage,
    suitabilityScore: boundedScore,
    suitabilityBand,
    suitabilityFactors: factors,
    riskFlags: Array.from(new Set(riskFlags)),
    missingInformation: Array.from(new Set(missingInformation)),
    recommendedNextStepKey,
  };
}
