import type { SupportedLocale } from '../config/business';

export type DataQualityIssueId =
  | 'duplicates'
  | 'missing_ids'
  | 'inconsistent_dates'
  | 'decimal_conflicts'
  | 'blank_mandatory'
  | 'invalid_emails'
  | 'unmatched_skus'
  | 'unexpected_columns'
  | 'total_mismatch';

export type SeverityLevel = 'low' | 'medium' | 'high';

export interface ValidationReportRow {
  issueId: DataQualityIssueId;
  affectedRows: string;
  severity: SeverityLevel;
  treatmentKey: string;
  confirmationRequired: boolean;
}

const CATALOG: Record<
  DataQualityIssueId,
  {
    affectedRows: Record<SupportedLocale, string>;
    severity: SeverityLevel;
    treatmentKey: string;
    confirmationRequired: boolean;
  }
> = {
  duplicates: {
    affectedRows: {
      'de-DE': 'Zeile 2 (ORD-1041)',
      'en-GB': 'Row 2 (ORD-1041)',
    },
    severity: 'medium',
    treatmentKey: 'treat_duplicates',
    confirmationRequired: true,
  },
  missing_ids: {
    affectedRows: {
      'de-DE': 'Zeile 5 (ORD-1044)',
      'en-GB': 'Row 5 (ORD-1044)',
    },
    severity: 'high',
    treatmentKey: 'treat_missing_ids',
    confirmationRequired: true,
  },
  inconsistent_dates: {
    affectedRows: {
      'de-DE': 'Zeilen 3, 4, 7',
      'en-GB': 'Rows 3, 4, 7',
    },
    severity: 'medium',
    treatmentKey: 'treat_inconsistent_dates',
    confirmationRequired: true,
  },
  decimal_conflicts: {
    affectedRows: {
      'de-DE': 'Zeilen 3, 7, 10',
      'en-GB': 'Rows 3, 7, 10',
    },
    severity: 'high',
    treatmentKey: 'treat_decimal_conflicts',
    confirmationRequired: true,
  },
  blank_mandatory: {
    affectedRows: {
      'de-DE': 'Zeile 5 (Artikel-ID)',
      'en-GB': 'Row 5 (Product SKU)',
    },
    severity: 'high',
    treatmentKey: 'treat_blank_mandatory',
    confirmationRequired: true,
  },
  invalid_emails: {
    affectedRows: {
      'de-DE': 'Zeile 4 (rechnungen@@rheinwerk.example)',
      'en-GB': 'Row 4 (rechnungen@@rheinwerk.example)',
    },
    severity: 'low',
    treatmentKey: 'treat_invalid_emails',
    confirmationRequired: false,
  },
  unmatched_skus: {
    affectedRows: {
      'de-DE': 'Zeile 5',
      'en-GB': 'Row 5',
    },
    severity: 'medium',
    treatmentKey: 'treat_unmatched_skus',
    confirmationRequired: true,
  },
  unexpected_columns: {
    affectedRows: {
      'de-DE': 'Kopfzeile Spalte 9 (LegacyNote)',
      'en-GB': 'Header col 9 (LegacyNote)',
    },
    severity: 'low',
    treatmentKey: 'treat_unexpected_columns',
    confirmationRequired: false,
  },
  total_mismatch: {
    affectedRows: {
      'de-DE': 'Stapelsumme (-1.250,50 €)',
      'en-GB': 'Batch summary (-€1,250.50)',
    },
    severity: 'high',
    treatmentKey: 'treat_total_mismatch',
    confirmationRequired: true,
  },
};

export function buildSyntheticValidationReport(
  selectedIssues: readonly DataQualityIssueId[],
  locale: SupportedLocale = 'de-DE'
): ValidationReportRow[] {
  const unique = Array.from(new Set(selectedIssues));
  return unique.map((issueId) => {
    const entry = CATALOG[issueId];
    return {
      issueId,
      affectedRows: entry.affectedRows[locale],
      severity: entry.severity,
      treatmentKey: entry.treatmentKey,
      confirmationRequired: entry.confirmationRequired,
    };
  });
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportSyntheticValidationCsv(
  rows: readonly ValidationReportRow[],
  locale: SupportedLocale,
  labels: {
    headers: {
      issue: string;
      affectedRows: string;
      severity: string;
      treatment: string;
      confirmationRequired: string;
      notice: string;
    };
    issueNames: Record<DataQualityIssueId, string>;
    severities: Record<SeverityLevel, string>;
    treatments: Record<string, string>;
    yes: string;
    no: string;
    demoNotice: string;
  }
): string {
  const delimiter = locale === 'de-DE' ? ';' : ',';
  const headerLine = [
    labels.headers.issue,
    labels.headers.affectedRows,
    labels.headers.severity,
    labels.headers.treatment,
    labels.headers.confirmationRequired,
    labels.headers.notice,
  ]
    .map(escapeCsvCell)
    .join(delimiter);

  const bodyLines = rows.map((row) =>
    [
      labels.issueNames[row.issueId],
      row.affectedRows,
      labels.severities[row.severity],
      labels.treatments[row.treatmentKey] ?? row.treatmentKey,
      row.confirmationRequired ? labels.yes : labels.no,
      labels.demoNotice,
    ]
      .map(escapeCsvCell)
      .join(delimiter)
  );

  return '\uFEFF' + [headerLine, ...bodyLines].join('\n');
}

export function exportSyntheticValidationJson(
  rows: readonly ValidationReportRow[],
  locale: SupportedLocale,
  demoNotice: string
): string {
  return JSON.stringify(
    {
      syntheticDemoOnly: true,
      notice: demoNotice,
      locale,
      generatedAt: new Date().toISOString(),
      findings: rows,
    },
    null,
    2
  );
}
