import { businessConfig } from '../config/business';
import { isProductionOriginValid, normalizeOrigin } from '../config/domain';

export type ReadinessCategory = 'legal' | 'operator' | 'language';

export interface ReadinessCheckItem {
  id: string;
  category: ReadinessCategory;
  status: 'pass' | 'warning' | 'blocking';
  messageKey: string;
}

export interface ReadinessReport {
  ready: boolean;
  blockingCount: number;
  warningCount: number;
  categoriesSummary: Record<ReadinessCategory, { blocking: number; warning: number }>;
  blockedCategories: ReadinessCategory[];
  items: ReadinessCheckItem[];
}

function summarizeReadiness(items: ReadinessCheckItem[]): ReadinessReport {
  const categoriesSummary: Record<ReadinessCategory, { blocking: number; warning: number }> = {
    legal: { blocking: 0, warning: 0 },
    operator: { blocking: 0, warning: 0 },
    language: { blocking: 0, warning: 0 },
  };

  for (const item of items) {
    if (item.status === 'blocking') categoriesSummary[item.category].blocking += 1;
    if (item.status === 'warning') categoriesSummary[item.category].warning += 1;
  }

  const blockingCount = items.filter((i) => i.status === 'blocking').length;
  const warningCount = items.filter((i) => i.status === 'warning').length;
  const blockedCategories = (Object.keys(categoriesSummary) as ReadinessCategory[]).filter(
    (cat) => categoriesSummary[cat].blocking > 0
  );

  return {
    ready: blockingCount === 0,
    blockingCount,
    warningCount,
    categoriesSummary,
    blockedCategories,
    items,
  };
}

function hasOperatorPlaceholders(): boolean {
  return (
    businessConfig.operatorName['de-DE'].includes('PLATZHALTER') ||
    businessConfig.legalBusinessName['de-DE'].includes('PLATZHALTER') ||
    businessConfig.businessAddress.street['de-DE'].includes('PLATZHALTER') ||
    businessConfig.businessAddress.postalCode['de-DE'].includes('PLATZHALTER') ||
    businessConfig.businessAddress.city['de-DE'].includes('PLATZHALTER') ||
    businessConfig.emailAddress['de-DE'].includes('PLATZHALTER') ||
    businessConfig.telephoneNumber['de-DE'].includes('PLATZHALTER')
  );
}

function hasLegalPlaceholders(): boolean {
  return (
    businessConfig.vatIdPlaceholder['de-DE'].includes('PLATZHALTER') ||
    businessConfig.vatStatus['de-DE'].includes('PLATZHALTER') ||
    businessConfig.commercialRegistrationPlaceholder['de-DE'].includes('PLATZHALTER')
  );
}

export function evaluateProductionReadiness(options?: {
  translationParityOk?: boolean;
  unresolvedPlaceholdersCount?: number;
  legalReviewConfirmed?: boolean;
  configuredOrigin?: string;
  hreflangValid?: boolean;
}): ReadinessReport {
  const items: ReadinessCheckItem[] = [];

  // 1. Operator configuration
  const operatorPlaceholder = hasOperatorPlaceholders();
  items.push({
    id: 'operator_details',
    category: 'operator',
    status: operatorPlaceholder ? 'blocking' : 'pass',
    messageKey: operatorPlaceholder ? 'check_operator_missing' : 'check_operator_ok',
  });

  // 2. Legal configuration
  const vatPlaceholder = hasLegalPlaceholders();
  items.push({
    id: 'legal_privacy_config',
    category: 'legal',
    status: vatPlaceholder ? 'blocking' : 'pass',
    messageKey: vatPlaceholder ? 'check_legal_incomplete' : 'check_legal_ok',
  });

  const legalUnconfirmed = options?.legalReviewConfirmed === false;
  items.push({
    id: 'legal_review_signoff',
    category: 'legal',
    status: legalUnconfirmed ? 'blocking' : options?.legalReviewConfirmed === true ? 'pass' : 'warning',
    messageKey:
      options?.legalReviewConfirmed === true ? 'check_legal_review_ok' : 'check_legal_review_unconfirmed',
  });

  // 3. Language & canonical/hreflang SEO configuration
  items.push({
    id: 'translation_parity',
    category: 'language',
    status: options?.translationParityOk === false ? 'blocking' : 'pass',
    messageKey: options?.translationParityOk === false ? 'check_i18n_mismatch' : 'check_i18n_ok',
  });

  const unresolved = options?.unresolvedPlaceholdersCount ?? 0;
  items.push({
    id: 'translation_placeholders',
    category: 'language',
    status: unresolved > 0 ? 'blocking' : 'pass',
    messageKey: unresolved > 0 ? 'check_unresolved_placeholders' : 'check_placeholders_ok',
  });

  const originCandidate = options?.configuredOrigin || businessConfig.productionDomain;
  const originValid = isProductionOriginValid(originCandidate);
  const hreflangValid = options?.hreflangValid !== false;
  const domainInvalid = !originValid || !hreflangValid;
  items.push({
    id: 'production_domain_hreflang',
    category: 'language',
    status: domainInvalid ? 'blocking' : 'pass',
    messageKey: domainInvalid ? 'check_domain_missing' : 'check_domain_ok',
  });

  return summarizeReadiness(items);
}

/**
 * Client-safe configuration check for legal, operator, and canonical domain readiness.
 */
export function evaluatePublicConfigurationStatus(): ReadinessReport {
  const origin = normalizeOrigin(businessConfig.productionDomain);
  const items: ReadinessCheckItem[] = [
    {
      id: 'operator_details',
      category: 'operator',
      status: hasOperatorPlaceholders() ? 'blocking' : 'pass',
      messageKey: hasOperatorPlaceholders() ? 'check_operator_missing' : 'check_operator_ok',
    },
    {
      id: 'legal_privacy_config',
      category: 'legal',
      status: hasLegalPlaceholders() ? 'blocking' : 'pass',
      messageKey: hasLegalPlaceholders() ? 'check_legal_incomplete' : 'check_legal_ok',
    },
    {
      id: 'production_domain_hreflang',
      category: 'language',
      status: isProductionOriginValid(origin) ? 'pass' : 'blocking',
      messageKey: isProductionOriginValid(origin) ? 'check_domain_ok' : 'check_domain_missing',
    },
  ];

  return summarizeReadiness(items);
}
