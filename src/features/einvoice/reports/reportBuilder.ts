import type {
  EInvoiceLocale,
  ValidationClassification,
  ValidationResult,
} from '../types';

export const PRIVACY_STATEMENTS: Record<EInvoiceLocale, string> = {
  'de-DE': 'Lokale Verarbeitung: Ihre E-Rechnung verlässt dieses Gerät nicht.',
  'en-GB': 'Local processing: Your e-invoice does not leave this device.',
};

export const PRODUCT_STATEMENTS: Record<EInvoiceLocale, string> = {
  'de-DE':
    'Deterministische technische Prüfung gegen die angegebenen versionierten Regelwerke. Keine KI, kein Raten und kein Datei-Upload.',
  'en-GB':
    'Deterministic technical validation against the stated versioned rule sets. No AI, no guessing and no file upload.',
};

export const LIMITATION_NOTICES: Record<EInvoiceLocale, string> = {
  'de-DE':
    'Technische Prüfung, keine Rechts- oder Steuerberatung. TabKlar prüft die Datei gegen die angegebenen technischen Regelwerke und zusätzliche Plausibilitätsregeln. Ein technisch gültiges Ergebnis garantiert weder die sachliche Richtigkeit noch die Annahme durch den Rechnungsempfänger oder die steuerliche Anerkennung.',
  'en-GB':
    'Technical validation, not legal or tax advice. TabKlar checks the file against the stated technical rule sets and additional plausibility rules. A technically valid result does not guarantee factual correctness, acceptance by the recipient, or tax recognition.',
};

const CLASSIFICATION_LABELS: Record<EInvoiceLocale, Record<ValidationClassification, string>> = {
  'de-DE': {
    TECHNICALLY_INVALID: 'Technisch ungültig',
    NOT_READY_FOR_AUTOMATED_ACCEPTANCE: 'Nicht für die automatische Annahme geeignet',
    TECHNICALLY_VALID_WITH_WARNINGS: 'Technisch gültig mit Hinweisen',
    TECHNICALLY_VALID: 'Technisch gültig',
    RECIPIENT_REQUIREMENTS_UNKNOWN: 'Empfängeranforderungen nicht geprüft',
    UNSUPPORTED_PROFILE: 'Profil wird nicht unterstützt',
    SECURITY_REJECTED: 'Datei aus Sicherheitsgründen abgelehnt',
  },
  'en-GB': {
    TECHNICALLY_INVALID: 'Technically invalid',
    NOT_READY_FOR_AUTOMATED_ACCEPTANCE: 'Not ready for automated acceptance',
    TECHNICALLY_VALID_WITH_WARNINGS: 'Technically valid with warnings',
    TECHNICALLY_VALID: 'Technically valid',
    RECIPIENT_REQUIREMENTS_UNKNOWN: 'Recipient requirements not checked',
    UNSUPPORTED_PROFILE: 'Profile is not supported',
    SECURITY_REJECTED: 'File rejected for security reasons',
  },
};

export interface ReportBuildOptions {
  locale: EInvoiceLocale;
  includeExtractedValues: boolean;
}

export interface ValidationEvidenceReportPayload {
  reportTitle: string;
  tabklarVersion: string;
  validatorEngineVersion: string;
  correctionGuideVersion: string;
  ruleBundleManifest: ValidationResult['bundleManifest'];
  ruleBundleSha256: string;
  fileSha256: string;
  fileSizeBytes: number;
  detectedSyntax: string;
  detectedProfile: string;
  detectedDocumentType: string;
  selectedTargetProfile: string;
  effectiveRuleProfile: string | null;
  validationTimestamp: string;
  classification: ValidationClassification;
  classificationLabel: string;
  recipientRequirementsChecked: false;
  officialResultCounts: {
    fatal: number;
    errors: number;
    warnings: number;
    information: number;
    en16931Errors: number;
    xrechnungErrors: number;
  };
  schemaResultCounts: {
    errors: number;
    warnings: number;
  };
  plausibilityResultCounts: {
    errors: number;
    warnings: number;
    information: number;
  };
  arithmeticChecks: ValidationResult['arithmeticChecks'];
  codeListChecks: ValidationResult['codeListChecks'];
  ruleResults: Array<{
    ruleId: string;
    source: string;
    severity: string;
    official: boolean;
    message: string;
    location?: string;
    businessTerms: string[];
    correctionTitle?: string;
    correctionSteps?: string[];
  }>;
  extractedValuesIncluded: boolean;
  extractedValues?: ValidationResult['extractedData'];
  productStatement: string;
  privacyStatement: string;
  limitationNotice: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildEvidenceReportObject(
  result: ValidationResult,
  options: ReportBuildOptions
): ValidationEvidenceReportPayload {
  const { locale, includeExtractedValues } = options;
  const allFindings = [...result.officialFindings, ...result.plausibilityFindings];

  return {
    reportTitle:
      locale === 'de-DE' ? 'Technischer Prüfnachweis' : 'Technical validation evidence',
    tabklarVersion: result.tabklarVersion,
    validatorEngineVersion: result.validatorEngineVersion,
    correctionGuideVersion: result.correctionGuideVersion,
    ruleBundleManifest: result.bundleManifest,
    ruleBundleSha256: result.bundleManifest.sha256,
    fileSha256: result.fileSha256,
    fileSizeBytes: result.fileSizeBytes,
    detectedSyntax: result.detectedFormat.syntax,
    detectedProfile: result.detectedFormat.profile,
    detectedDocumentType: result.detectedFormat.documentType,
    selectedTargetProfile: result.selectedProfile,
    effectiveRuleProfile: result.effectiveRuleProfile,
    validationTimestamp: result.validatedAtIso,
    classification: result.classification,
    classificationLabel: CLASSIFICATION_LABELS[locale][result.classification],
    recipientRequirementsChecked: false,
    officialResultCounts: {
      fatal: result.counts.officialFatal,
      errors: result.counts.officialErrors,
      warnings: result.counts.officialWarnings,
      information: result.counts.officialInformation,
      en16931Errors: result.counts.en16931Errors,
      xrechnungErrors: result.counts.xrechnungErrors,
    },
    schemaResultCounts: {
      errors: result.counts.schemaErrors,
      warnings: result.counts.schemaWarnings,
    },
    plausibilityResultCounts: {
      errors: result.counts.plausibilityErrors,
      warnings: result.counts.plausibilityWarnings,
      information: result.counts.plausibilityInformation,
    },
    arithmeticChecks: result.arithmeticChecks,
    codeListChecks: result.codeListChecks,
    ruleResults: allFindings.map((f) => ({
      ruleId: f.ruleId,
      source: f.source,
      severity: f.severity,
      official: f.official,
      message: f.message,
      location: f.location,
      businessTerms: f.businessTerms,
      correctionTitle: f.correctionGuide?.title,
      correctionSteps: f.correctionGuide?.correctionSteps,
    })),
    extractedValuesIncluded: includeExtractedValues,
    extractedValues: includeExtractedValues ? result.extractedData : undefined,
    productStatement: PRODUCT_STATEMENTS[locale],
    privacyStatement: PRIVACY_STATEMENTS[locale],
    limitationNotice: LIMITATION_NOTICES[locale],
  };
}

export function buildJsonReportString(
  result: ValidationResult,
  options: ReportBuildOptions
): string {
  return JSON.stringify(buildEvidenceReportObject(result, options), null, 2);
}

export function buildHtmlReportString(
  result: ValidationResult,
  options: ReportBuildOptions
): string {
  const payload = buildEvidenceReportObject(result, options);
  const isDe = options.locale === 'de-DE';

  const ruleRows = payload.ruleResults
    .map(
      (r) => `
      <tr>
        <td><code>${escapeHtml(r.ruleId)}</code></td>
        <td>${escapeHtml(r.source)} (${r.official ? (isDe ? 'Offiziell' : 'Official') : 'TabKlar'})</td>
        <td><strong>${escapeHtml(r.severity.toUpperCase())}</strong></td>
        <td>${escapeHtml(r.message)}${r.correctionTitle ? `<br/><small><em>${escapeHtml(r.correctionTitle)}</em></small>` : ''}</td>
        <td><code>${escapeHtml(r.location || '-')}</code></td>
      </tr>`
    )
    .join('\n');

  const arithmeticRows = payload.arithmeticChecks
    .slice(0, 50)
    .map(
      (a) => `
      <tr>
        <td><code>${escapeHtml(a.checkId)}</code> (${escapeHtml(a.businessTerm || '-')})</td>
        <td>${escapeHtml(a.supplied)} ${escapeHtml(a.currency)}</td>
        <td>${escapeHtml(a.calculated)} ${escapeHtml(a.currency)}</td>
        <td>${escapeHtml(a.difference)}</td>
        <td>${escapeHtml(a.tolerance)}</td>
        <td><strong>${a.passed ? (isDe ? 'OK' : 'PASS') : isDe ? 'ABWEICHUNG' : 'MISMATCH'}</strong></td>
      </tr>`
    )
    .join('\n');

  const extractedSection =
    payload.extractedValuesIncluded && payload.extractedValues
      ? `
      <section>
        <h2>${isDe ? 'Ausgewählte extrahierte Rechnungswerte' : 'Selected Extracted Invoice Values'}</h2>
        <table>
          <tbody>
            <tr><th>${isDe ? 'Rechnungsnummer (BT-1)' : 'Invoice number (BT-1)'}</th><td>${escapeHtml(payload.extractedValues.invoiceNumber || '-')}</td></tr>
            <tr><th>${isDe ? 'Ausstellungsdatum (BT-2)' : 'Issue date (BT-2)'}</th><td>${escapeHtml(payload.extractedValues.issueDate || '-')}</td></tr>
            <tr><th>${isDe ? 'Verkäufer (BT-27)' : 'Seller (BT-27)'}</th><td>${escapeHtml(payload.extractedValues.sellerName || '-')}</td></tr>
            <tr><th>${isDe ? 'Käufer (BT-44)' : 'Buyer (BT-44)'}</th><td>${escapeHtml(payload.extractedValues.buyerName || '-')}</td></tr>
            <tr><th>${isDe ? 'Nettobetrag (BT-109)' : 'Tax-exclusive total (BT-109)'}</th><td>${escapeHtml(payload.extractedValues.taxExclusiveAmount || '-')} ${escapeHtml(payload.extractedValues.currencyCode || '')}</td></tr>
            <tr><th>${isDe ? 'Bruttobetrag (BT-112)' : 'Tax-inclusive total (BT-112)'}</th><td>${escapeHtml(payload.extractedValues.taxInclusiveAmount || '-')} ${escapeHtml(payload.extractedValues.currencyCode || '')}</td></tr>
            <tr><th>${isDe ? 'Zahlbetrag (BT-115)' : 'Payable amount (BT-115)'}</th><td>${escapeHtml(payload.extractedValues.payableAmount || '-')} ${escapeHtml(payload.extractedValues.currencyCode || '')}</td></tr>
          </tbody>
        </table>
      </section>`
      : '';

  return `<!DOCTYPE html>
<html lang="${escapeHtml(options.locale)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(payload.reportTitle)} – TabKlar</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; line-height: 1.5; max-width: 1024px; margin: 2rem auto; padding: 0 1rem; }
    h1 { font-size: 1.5rem; margin-bottom: 0.25rem; }
    h2 { font-size: 1.125rem; margin-top: 1.75rem; border-bottom: 1px solid #cbd5e1; padding-bottom: 0.35rem; }
    .notice { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #1d4ed8; padding: 0.9rem 1rem; margin: 1rem 0; border-radius: 6px; font-size: 0.92rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; font-size: 0.88rem; }
    th, td { border: 1px solid #cbd5e1; padding: 0.45rem 0.6rem; text-align: left; vertical-align: top; }
    th { background: #f1f5f9; font-weight: 600; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; word-break: break-all; }
    @media print { body { margin: 0.5cm; } }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(payload.reportTitle)} (TabKlar)</h1>
    <p>${escapeHtml(payload.productStatement)}</p>
    <p><strong>${escapeHtml(payload.privacyStatement)}</strong></p>
  </header>

  <div class="notice">
    <strong>${isDe ? 'Wichtiger Hinweis' : 'Limitation notice'}:</strong> ${escapeHtml(payload.limitationNotice)}
  </div>

  <section>
    <h2>${isDe ? 'Prüfergebnis & Versionen' : 'Validation Outcome & Versions'}</h2>
    <table>
      <tbody>
        <tr><th>${isDe ? 'Technisches Ergebnis' : 'Technical classification'}</th><td><strong>${escapeHtml(payload.classificationLabel)}</strong> (<code>${escapeHtml(payload.classification)}</code>)</td></tr>
        <tr><th>${isDe ? 'Erkanntes Format / Profil' : 'Detected format / profile'}</th><td>${escapeHtml(payload.detectedSyntax)} · ${escapeHtml(payload.detectedDocumentType)} · ${escapeHtml(payload.detectedProfile)}</td></tr>
        <tr><th>${isDe ? 'Regelpaket-Version' : 'Rule-bundle version'}</th><td>${escapeHtml(payload.ruleBundleManifest.bundleVersion)} (XRechnung ${escapeHtml(payload.ruleBundleManifest.xrechnungVersion)}, EN 16931 ${escapeHtml(payload.ruleBundleManifest.cenSchematronVersion)}, KoSIT Ref ${escapeHtml(payload.ruleBundleManifest.kositReferenceVersion)})</td></tr>
        <tr><th>${isDe ? 'Regelpaket SHA-256' : 'Rule-bundle SHA-256'}</th><td><code>${escapeHtml(payload.ruleBundleSha256)}</code></td></tr>
        <tr><th>${isDe ? 'Datei SHA-256' : 'File SHA-256'}</th><td><code>${escapeHtml(payload.fileSha256)}</code></td></tr>
        <tr><th>${isDe ? 'Prüfzeitpunkt' : 'Validation timestamp'}</th><td>${escapeHtml(payload.validationTimestamp)}</td></tr>
        <tr><th>${isDe ? 'TabKlar- / Engine- / Leitfadenversion' : 'TabKlar / Engine / Guide version'}</th><td>${escapeHtml(payload.tabklarVersion)} / ${escapeHtml(payload.validatorEngineVersion)} / ${escapeHtml(payload.correctionGuideVersion)}</td></tr>
      </tbody>
    </table>
  </section>

  <section>
    <h2>${isDe ? 'Zähler' : 'Result Counts'}</h2>
    <table>
      <thead>
        <tr>
          <th>${isDe ? 'Offizielle Fehler' : 'Official Errors'}</th>
          <th>${isDe ? 'Offizielle Warnungen' : 'Official Warnings'}</th>
          <th>${isDe ? 'Schema-Fehler' : 'Schema Errors'}</th>
          <th>${isDe ? 'TabKlar-Plausibilität' : 'TabKlar Plausibility'}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${payload.officialResultCounts.errors}</td>
          <td>${payload.officialResultCounts.warnings}</td>
          <td>${payload.schemaResultCounts.errors}</td>
          <td>${payload.plausibilityResultCounts.errors + payload.plausibilityResultCounts.warnings + payload.plausibilityResultCounts.information}</td>
        </tr>
      </tbody>
    </table>
  </section>

  ${extractedSection}

  <section>
    <h2>${isDe ? 'Prüffunde (Regelwerk & Plausibilität)' : 'Findings (Official Rule Sets & Plausibility)'}</h2>
    ${
      payload.ruleResults.length === 0
        ? `<p>${isDe ? 'Keine Prüffunde gemeldet.' : 'No rule findings reported.'}</p>`
        : `<table><thead><tr><th>Rule ID</th><th>${isDe ? 'Quelle' : 'Source'}</th><th>${isDe ? 'Schweregrad' : 'Severity'}</th><th>${isDe ? 'Meldung' : 'Message'}</th><th>${isDe ? 'Fundstelle' : 'Location'}</th></tr></thead><tbody>${ruleRows}</tbody></table>`
    }
  </section>

  <section>
    <h2>${isDe ? 'Rechnerische Summenprüfung (Dezimal)' : 'Exact Decimal Arithmetic Checks'}</h2>
    ${
      payload.arithmeticChecks.length === 0
        ? `<p>${isDe ? 'Keine Summenprüfungen verfügbar.' : 'No arithmetic checks available.'}</p>`
        : `<table><thead><tr><th>Check</th><th>${isDe ? 'Deklariert' : 'Supplied'}</th><th>${isDe ? 'Berechnet' : 'Calculated'}</th><th>Diff</th><th>Tol.</th><th>Status</th></tr></thead><tbody>${arithmeticRows}</tbody></table>`
    }
  </section>
</body>
</html>`;
}
