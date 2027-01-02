import type { RuleFinding } from '../types';

/**
 * Stefan Dirnberger feedback (2027-01-01): a warning must state clearly
 * whether booking can proceed or must wait for a human check.
 *
 * - proceed: official warning / information only. A warning alone is no
 *   rejection ground (BMF letters 15 Oct 2025 / 15 Oct 2026); booking may
 *   proceed after the usual substantive check, sender gets a note.
 * - wait: TabKlar formal/plausibility warning (§§14/14a UStG completeness,
 *   PDF-vs-XML difference, plausibility). These can touch a mandatory
 *   detail / input VAT, so a person must check before booking/payment.
 * - stop: official error/fatal. Do not book/pay until corrected.
 */
export type BookingDecision = 'proceed' | 'wait' | 'stop';

export function bookingDecisionForFinding(finding: RuleFinding): BookingDecision {
  if (finding.severity === 'error' || finding.severity === 'fatal') return 'stop';
  if (finding.severity === 'information') return 'proceed';
  // severity === 'warning'
  if (finding.official && finding.source !== 'TABKLAR') return 'proceed';
  return 'wait';
}

/** Worst decision across findings: stop > wait > proceed. */
export function overallBookingDecision(findings: RuleFinding[]): BookingDecision {
  let result: BookingDecision = 'proceed';
  for (const f of findings) {
    const d = bookingDecisionForFinding(f);
    if (d === 'stop') return 'stop';
    if (d === 'wait') result = 'wait';
  }
  return result;
}
