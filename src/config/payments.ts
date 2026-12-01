import type { PaidPlanId } from './pricing';

/**
 * Paste your fixed-price Mollie Payment Link URLs from the Mollie Dashboard here
 * (for example: "https://payment-links.mollie.com/payment/xxxxxxxx").
 * No Mollie secret API keys are ever stored in client code.
 */
export const MOLLIE_PAYMENT_LINKS: Record<PaidPlanId, string> = {
  pro: '',
  team: '',
};

export function getMolliePaymentLink(planId: PaidPlanId): string | null {
  const raw = MOLLIE_PAYMENT_LINKS[planId]?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function hasAnyMolliePaymentLink(): boolean {
  return (Object.keys(MOLLIE_PAYMENT_LINKS) as PaidPlanId[]).some((id) => getMolliePaymentLink(id) !== null);
}
