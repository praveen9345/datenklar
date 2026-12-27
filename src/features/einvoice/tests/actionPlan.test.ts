import { describe, expect, it } from 'vitest';
import { buildActionPlan, categorizeFinding } from '../reports/actionPlan';
import type { RuleFinding, ValidationResult } from '../types';
const f=(p:Partial<RuleFinding>):RuleFinding=>({ruleId:'BR-DE-15',source:'XRECHNUNG',severity:'fatal',message:'m',businessTerms:['BT-10'],official:true,...p} as RuleFinding);
const r=(fs:RuleFinding[])=>({officialFindings:fs} as unknown as ValidationResult);
describe('action plan by error type',()=>{
 it('groups totals/vat/mandatory/payment/format, dedupes',()=>{
  expect(buildActionPlan(r([f({ruleId:'BR-CO-15'}),f({ruleId:'BR-CO-10'}),f({ruleId:'BR-S-08'}),f({}),f({ruleId:'BR-DE-1',businessTerms:['BT-84']}),f({ruleId:'XSD-1',source:'SCHEMA'}),f({ruleId:'BR-CO-15'})])))
   .toEqual([{category:'totals',ruleIds:['BR-CO-15','BR-CO-10']},{category:'vat',ruleIds:['BR-S-08']},{category:'mandatory',ruleIds:['BR-DE-15']},{category:'payment',ruleIds:['BR-DE-1']},{category:'format',ruleIds:['XSD-1']}]);
 });
 it('ignores warnings',()=>{expect(buildActionPlan(r([f({severity:'warning'})]))).toEqual([]); expect(categorizeFinding(f({ruleId:'BR-CO-17'}))).toBe('vat');});
});
