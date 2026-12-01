import { subtractCents } from './moneyAndDates';

export type ControlTotalMetric =
  | 'invoice_total'
  | 'order_value_sum'
  | 'record_count'
  | 'quantity_total'
  | 'unique_order_ids';

export interface ControlTotalInput {
  metric: ControlTotalMetric;
  sourceCount: number;
  sourceAmountCents: number;
  validOutputCount: number;
  exceptionCount: number;
  outputAmountCents: number;
  excludedValidAmountCents: number;
  toleranceCents: number;
}

export interface ControlTotalReconciliation {
  amountDifferenceCents: number;
  adjustedAmountDifferenceCents: number;
  countDifference: number;
  amountReconciles: boolean;
  countReconciles: boolean;
  statusKey: 'reconciled_with_exceptions' | 'reconciled_exact' | 'difference_exceeds_tolerance';
}

export function reconcileControlTotal(input: ControlTotalInput): ControlTotalReconciliation {
  const adjustedOutputCents = input.outputAmountCents + input.excludedValidAmountCents;
  const amountDifferenceCents = subtractCents(input.sourceAmountCents, input.outputAmountCents);
  const adjustedAmountDifferenceCents = subtractCents(input.sourceAmountCents, adjustedOutputCents);
  const countDifference = input.sourceCount - (input.validOutputCount + input.exceptionCount);

  const amountReconciles = Math.abs(adjustedAmountDifferenceCents) <= Math.abs(input.toleranceCents);
  const countReconciles = countDifference === 0;

  let statusKey: ControlTotalReconciliation['statusKey'] = 'difference_exceeds_tolerance';
  if (amountReconciles && countReconciles) {
    statusKey = input.exceptionCount > 0 ? 'reconciled_with_exceptions' : 'reconciled_exact';
  }

  return {
    amountDifferenceCents,
    adjustedAmountDifferenceCents,
    countDifference,
    amountReconciles,
    countReconciles,
    statusKey,
  };
}
