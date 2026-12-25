import type { EInvoiceLocale, RuleFinding, ValidationResult } from '../types';

/**
 * Pre-written reply to the invoice sender when official validation errors
 * exist (LinkedIn learning 2026-12-24: accounting wants a ready email back
 * to the sender instead of translating error codes by hand).
 *
 * Pure and browser-local: built from the in-memory result only, nothing is
 * sent anywhere. The user copies, checks and sends it themselves.
 */
export interface SenderReplyTemplate {
  subject: string;
  body: string;
  /** Full copyable text: subject line + blank line + body. */
  fullText: string;
  errorRuleIds: string[];
}

/** Official fatal/error findings, de-duplicated by rule ID (first wins). */
export function officialErrorFindings(result: ValidationResult): RuleFinding[] {
  const seen = new Set<string>();
  const errors: RuleFinding[] = [];
  for (const finding of result.officialFindings) {
    if (!finding.official) continue;
    if (finding.severity !== 'fatal' && finding.severity !== 'error') continue;
    if (seen.has(finding.ruleId)) continue;
    seen.add(finding.ruleId);
    errors.push(finding);
  }
  return errors;
}

function plainLine(finding: RuleFinding): string {
  const summary = finding.correctionGuide?.plainSummary?.trim();
  return summary && summary.length > 0 ? summary : finding.message.trim();
}

export function buildSenderReply(
  result: ValidationResult,
  locale: EInvoiceLocale,
  includeInvoiceRef = true
): SenderReplyTemplate | null {
  const errors = officialErrorFindings(result);
  if (errors.length === 0) return null;

  const de = locale === 'de-DE';
  // Respect the preview privacy choice: no invoice number/date anywhere
  // (incl. this copyable text) while the preview is hidden.
  const invoiceNumber = includeInvoiceRef ? result.extractedData?.invoiceNumber?.trim() : undefined;
  const issueDate = includeInvoiceRef ? result.extractedData?.issueDate?.trim() : undefined;
  const ref = invoiceNumber
    ? de
      ? `Rechnung ${invoiceNumber}${issueDate ? ` vom ${issueDate}` : ''}`
      : `invoice ${invoiceNumber}${issueDate ? ` dated ${issueDate}` : ''}`
    : de
      ? 'Ihre E-Rechnung'
      : 'your e-invoice';

  const subject = de
    ? `Korrektur erbeten: ${ref} – E-Rechnung technisch ungültig`
    : `Correction requested: ${ref} – e-invoice technically invalid`;

  const lines = errors.map((f) => `- ${f.ruleId}: ${plainLine(f)}`);

  const body = de
    ? [
        'Sehr geehrte Damen und Herren,',
        '',
        `vielen Dank für ${ref}. Bei der technischen Prüfung (XRechnung / EN 16931) sind folgende Fehler aufgefallen, sodass wir die Rechnung so nicht verarbeiten können:`,
        '',
        ...lines,
        '',
        'Bitte senden Sie uns eine korrigierte E-Rechnung (korrigierte Rechnung bzw. Storno und Neu-Ausstellung, wie in Ihrem System vorgesehen). Das Original-XML archivieren wir unverändert; bitte ändern Sie die bereits gesendete Datei nicht nachträglich.',
        '',
        'Bei Fragen zu einem Fehlercode melden Sie sich gern bei uns.',
        '',
        'Mit freundlichen Grüßen',
        '[Ihr Name / Ihre Buchhaltung]',
      ].join('\n')
    : [
        'Dear Sir or Madam,',
        '',
        `thank you for ${ref}. Our technical check (XRechnung / EN 16931) found the following errors, so we cannot process the invoice as it stands:`,
        '',
        ...lines,
        '',
        'Please send us a corrected e-invoice (corrected invoice, or cancellation and re-issue, as your system provides). We archive the original XML unchanged; please do not edit the file already sent.',
        '',
        'If any error code is unclear, just let us know.',
        '',
        'Kind regards',
        '[Your name / your accounting team]',
      ].join('\n');

  const fullText = `${de ? 'Betreff' : 'Subject'}: ${subject}\n\n${body}`;
  return { subject, body, fullText, errorRuleIds: errors.map((f) => f.ruleId) };
}
