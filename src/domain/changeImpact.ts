export type SourceChangeType =
  | 'column_renamed'
  | 'optional_column_added'
  | 'required_column_removed'
  | 'date_format_changed'
  | 'decimal_separator_changed'
  | 'worksheet_name_changed'
  | 'new_pdf_layout'
  | 'encoding_changed'
  | 'duplicate_rule_changed';

export type ChangeImpactLevel =
  | 'no_material_change'
  | 'mapping_update_required'
  | 'validation_warning'
  | 'workflow_repair_required'
  | 'new_feasibility_assessment_required';

export interface ChangeImpactResult {
  changeType: SourceChangeType;
  impactLevel: ChangeImpactLevel;
  reasonKey: string;
  actionKey: string;
  maintenanceClassKey: string;
}

const IMPACT_MATRIX: Record<SourceChangeType, Omit<ChangeImpactResult, 'changeType'>> = {
  column_renamed: {
    impactLevel: 'mapping_update_required',
    reasonKey: 'reason_column_renamed',
    actionKey: 'action_column_renamed',
    maintenanceClassKey: 'class_report_care',
  },
  optional_column_added: {
    impactLevel: 'no_material_change',
    reasonKey: 'reason_optional_column_added',
    actionKey: 'action_optional_column_added',
    maintenanceClassKey: 'class_no_cost',
  },
  required_column_removed: {
    impactLevel: 'workflow_repair_required',
    reasonKey: 'reason_required_column_removed',
    actionKey: 'action_required_column_removed',
    maintenanceClassKey: 'class_separate_quote_if_structural',
  },
  date_format_changed: {
    impactLevel: 'validation_warning',
    reasonKey: 'reason_date_format_changed',
    actionKey: 'action_date_format_changed',
    maintenanceClassKey: 'class_report_care',
  },
  decimal_separator_changed: {
    impactLevel: 'validation_warning',
    reasonKey: 'reason_decimal_separator_changed',
    actionKey: 'action_decimal_separator_changed',
    maintenanceClassKey: 'class_report_care',
  },
  worksheet_name_changed: {
    impactLevel: 'mapping_update_required',
    reasonKey: 'reason_worksheet_name_changed',
    actionKey: 'action_worksheet_name_changed',
    maintenanceClassKey: 'class_report_care',
  },
  new_pdf_layout: {
    impactLevel: 'new_feasibility_assessment_required',
    reasonKey: 'reason_new_pdf_layout',
    actionKey: 'action_new_pdf_layout',
    maintenanceClassKey: 'class_new_assessment',
  },
  encoding_changed: {
    impactLevel: 'mapping_update_required',
    reasonKey: 'reason_encoding_changed',
    actionKey: 'action_encoding_changed',
    maintenanceClassKey: 'class_report_care',
  },
  duplicate_rule_changed: {
    impactLevel: 'workflow_repair_required',
    reasonKey: 'reason_duplicate_rule_changed',
    actionKey: 'action_duplicate_rule_changed',
    maintenanceClassKey: 'class_separate_quote_if_structural',
  },
};

export function evaluateSourceChangeImpact(changeType: SourceChangeType): ChangeImpactResult {
  return {
    changeType,
    ...IMPACT_MATRIX[changeType],
  };
}
