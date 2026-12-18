import dotenv from 'dotenv';
dotenv.config();

import { normalizeOrigin } from '../src/config/domain';
import { evaluateProductionReadiness } from '../src/domain/productionReadiness';
import { deResources } from '../src/i18n/resources-de';
import { enResources } from '../src/i18n/resources-en';
import { checkTranslationParity } from '../src/i18n/parityCheck';
import { validateHreflangAndCanonical } from '../src/i18n/sitemapAndHreflang';

const parity = checkTranslationParity(deResources, enResources);
const configuredOrigin = normalizeOrigin(
  process.env.VITE_PRODUCTION_DOMAIN || process.env.PRODUCTION_DOMAIN || ''
);
const sitemapReport = validateHreflangAndCanonical(configuredOrigin || 'https://example.invalid');

const report = evaluateProductionReadiness({
  translationParityOk: parity.ok,
  unresolvedPlaceholdersCount: parity.unresolvedPlaceholders.length,
  legalReviewConfirmed: process.env.LEGAL_REVIEW_CONFIRMED === 'true',
  configuredOrigin,
  hreflangValid: sitemapReport.valid,
});

console.log('TabKlar Static Production Readiness Report');
console.log('==========================================');
for (const item of report.items) {
  console.log(`[${item.status.toUpperCase().padEnd(8)}] [${item.category.padEnd(8)}] ${item.id} (${item.messageKey})`);
}
console.log('------------------------------------------');
console.log(
  `Blocking: ${report.blockingCount} | Warnings: ${report.warningCount} | Blocked categories: ${
    report.blockedCategories.length > 0 ? report.blockedCategories.join(', ') : 'none'
  }`
);

if (!report.ready) {
  process.exit(1);
}
