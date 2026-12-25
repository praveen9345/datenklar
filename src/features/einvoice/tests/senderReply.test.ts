import { describe, expect, it } from 'vitest';
import { buildSenderReply, officialErrorFindings } from '../reports/senderReply';
import type { RuleFinding, ValidationResult } from '../types';

function finding(partial: Partial<RuleFinding>): RuleFinding {
  return {
    ruleId: 'BR-DE-15',
    source: 'XRECHNUNG',
    severity: 'fatal',
    message: 'official message',
    businessTerms: ['BT-10'],
    official: true,
    correctionGuide: {
      ruleId: 'BR-DE-15',
      source: 'XRECHNUNG',
      title: 't',
      plainSummary: 'Die Leitweg-ID (Käuferreferenz) fehlt.',
      meaning: 'm',
      likelyCauses: [],
      correctionSteps: [],
      businessTerms: ['BT-10'],
      documentationLinks: [],
      officialRule: true,
      reviewed: true,
      reviewedDate: '2026-12-22',
    },
    ...partial,
  };
}

function result(findings: RuleFinding[]): ValidationResult {
  return {
    officialFindings: findings,
    extractedData: { invoiceNumber: 'RE-2026-001', issueDate: '2026-12-01', lineCount: 1, taxBreakdowns: [], linesPreview: [], linesTruncated: false },
  } as unknown as ValidationResult;
}

describe('sender reply template', () => {
  it('builds DE subject+body with code, plain summary, correction ask, archive note', () => {
    const reply = buildSenderReply(result([finding({})]), 'de-DE');
    expect(reply).not.toBeNull();
    expect(reply!.subject).toContain('RE-2026-001');
    expect(reply!.fullText).toContain('Betreff:');
    expect(reply!.body).toContain('- BR-DE-15: Die Leitweg-ID (Käuferreferenz) fehlt.');
    expect(reply!.body).toContain('korrigierte E-Rechnung');
    expect(reply!.body).toContain('Original-XML archivieren wir unverändert');
    expect(reply!.errorRuleIds).toEqual(['BR-DE-15']);
  });

  it('builds EN template', () => {
    const reply = buildSenderReply(result([finding({})]), 'en-GB');
    expect(reply!.fullText).toContain('Subject:');
    expect(reply!.body).toContain('corrected e-invoice');
    expect(reply!.body).toContain('archive the original XML unchanged');
  });

  it('returns null without official errors (warnings/plausibility only)', () => {
    expect(buildSenderReply(result([finding({ severity: 'warning' })]), 'de-DE')).toBeNull();
    expect(buildSenderReply(result([finding({ official: false })]), 'de-DE')).toBeNull();
    expect(buildSenderReply(result([]), 'en-GB')).toBeNull();
  });

  it('de-duplicates repeated rule IDs and falls back to official message', () => {
    const noGuide = finding({ ruleId: 'BR-CO-15', correctionGuide: null, message: 'Totals differ.' });
    const reply = buildSenderReply(result([finding({}), finding({}), noGuide]), 'en-GB');
    expect(reply!.errorRuleIds).toEqual(['BR-DE-15', 'BR-CO-15']);
    expect(reply!.body).toContain('- BR-CO-15: Totals differ.');
    expect(officialErrorFindings(result([finding({}), finding({})]))).toHaveLength(1);
  });

  it('omits invoice number/date when preview is hidden (privacy choice)', () => {
    const reply = buildSenderReply(result([finding({})]), 'de-DE', false);
    expect(reply).not.toBeNull();
    expect(reply!.fullText).not.toContain('RE-2026-001');
    expect(reply!.fullText).not.toContain('2026-12-01');
    expect(reply!.fullText).toContain('BR-DE-15');
  });
});
