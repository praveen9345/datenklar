import type { RuleFinding, ValidationResult } from '../types';
import { officialErrorFindings } from './senderReply';

/** Gregor Malovrh learning 2026-12-27: result order = what is wrong ->
 * who corrects source data -> re-check new file -> release. Short action
 * recommendation grouped by error type for SMEs. Pure/local only. */
export type ActionCategory = 'totals' | 'vat' | 'mandatory' | 'payment' | 'format' | 'other';

export interface ActionGroup { category: ActionCategory; ruleIds: string[]; }

export function categorizeFinding(f: RuleFinding): ActionCategory {
  const id = f.ruleId.toUpperCase();
  const terms = (f.businessTerms || []).join(' ');
  if (/BR-CO-(10|13|14|15|16)\b/.test(id)) return 'totals';
  if (/BR-CO-17\b/.test(id) || /^BR-(S|Z|E|AE|K|G|IC)-/.test(id)) return 'vat';
  if (id === 'BR-DE-1' || /BT-84|BT-81|BT-82/.test(terms)) return 'payment';
  if (f.source === 'SCHEMA' || /XSD|SCHEMA/.test(id)) return 'format';
  if (/^BR-DE-/.test(id) || /^BR-\d/.test(id)) return 'mandatory';
  return 'other';
}

export function buildActionPlan(result: ValidationResult): ActionGroup[] {
  const groups = new Map<ActionCategory, string[]>();
  for (const f of officialErrorFindings(result)) {
    const c = categorizeFinding(f);
    const list = groups.get(c) || [];
    if (!list.includes(f.ruleId)) list.push(f.ruleId);
    groups.set(c, list);
  }
  return [...groups.entries()].map(([category, ruleIds]) => ({ category, ruleIds }));
}
