import { describe, expect, it } from 'vitest';
import { bookingDecisionForFinding, overallBookingDecision } from '../reports/bookingGuidance';
import type { RuleFinding } from '../types';

const f = (p: Partial<RuleFinding>): RuleFinding => ({
  ruleId: 'BR-DE-15', source: 'XRECHNUNG', severity: 'warning', message: 'm',
  businessTerms: [], official: true, ...p,
});

describe('booking guidance (Stefan warning-clarity)', () => {
  it('official warning: booking can proceed', () => {
    expect(bookingDecisionForFinding(f({}))).toBe('proceed');
    expect(bookingDecisionForFinding(f({ source: 'EN16931' }))).toBe('proceed');
    expect(bookingDecisionForFinding(f({ severity: 'information' }))).toBe('proceed');
  });
  it('TabKlar formal/plausibility warning: wait for human check', () => {
    expect(bookingDecisionForFinding(f({ source: 'TABKLAR', official: false }))).toBe('wait');
    expect(bookingDecisionForFinding(f({ official: false }))).toBe('wait');
  });
  it('error/fatal: stop, do not book', () => {
    expect(bookingDecisionForFinding(f({ severity: 'error' }))).toBe('stop');
    expect(bookingDecisionForFinding(f({ severity: 'fatal' }))).toBe('stop');
  });
  it('overall is worst decision', () => {
    expect(overallBookingDecision([])).toBe('proceed');
    expect(overallBookingDecision([f({}), f({ source: 'TABKLAR', official: false })])).toBe('wait');
    expect(overallBookingDecision([f({ source: 'TABKLAR', official: false }), f({ severity: 'error' })])).toBe('stop');
  });
});
