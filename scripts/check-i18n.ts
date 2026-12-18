import { deResources } from '../src/i18n/resources-de';
import { enResources } from '../src/i18n/resources-en';
import { checkTranslationParity } from '../src/i18n/parityCheck';

const report = checkTranslationParity(deResources, enResources);

if (!report.ok) {
  console.error('Translation parity check FAILED:');
  if (report.missingInEn.length > 0) {
    console.error('  Missing in en-GB:', report.missingInEn);
  }
  if (report.missingInDe.length > 0) {
    console.error('  Missing in de-DE:', report.missingInDe);
  }
  if (report.unresolvedPlaceholders.length > 0) {
    console.error('  Unresolved placeholders:', report.unresolvedPlaceholders);
  }
  process.exit(1);
}

console.log('Translation parity check PASSED (de-DE <-> en-GB 100% matched, zero unresolved placeholders).');
