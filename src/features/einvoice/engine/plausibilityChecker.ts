import type { EInvoiceLocale, RuleFinding } from '../types';
import type { ArithmeticReconciliationResult } from './arithmeticReconciler';
import type { CodeListData } from './bundleIntegrity';
import type { CanonicalInvoiceModel } from './invoiceExtractor';
import { runFormalCompletenessChecks } from './formalCompleteness';

export function isValidIbanChecksum(rawIban: string): boolean {
  const normalized = rawIban.replace(/\s+/g, '').trim().toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/.test(normalized) || normalized.length < 15) {
    return false;
  }
  const rearranged = normalized.slice(4) + normalized.slice(0, 4);
  let digits = '';
  for (let i = 0; i < rearranged.length; i++) {
    const code = rearranged.charCodeAt(i);
    digits += code >= 65 && code <= 90 ? String(code - 55) : String(code - 48);
  }
  try {
    return BigInt(digits) % 97n === 1n;
  } catch {
    return false;
  }
}

export function isValidBicStructure(rawBic: string): boolean {
  const normalized = rawBic.replace(/\s+/g, '').trim().toUpperCase();
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(normalized);
}

export function isValidVatIdStructure(rawVatId: string): boolean {
  const normalized = rawVatId.replace(/\s+/g, '').trim().toUpperCase();
  if (!/^[A-Z]{2}[A-Z0-9]{2,14}$/.test(normalized)) {
    return false;
  }
  if (normalized.startsWith('DE')) {
    return /^DE\d{9}$/.test(normalized);
  }
  return normalized.length >= 6;
}

export function parseIsoOrCiiDate(raw: string): { valid: boolean; yyyymmdd?: string } {
  const trimmed = raw.trim();
  let y = 0;
  let m = 0;
  let d = 0;
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  const ciiMatch = /^(\d{4})(\d{2})(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    y = Number(isoMatch[1]);
    m = Number(isoMatch[2]);
    d = Number(isoMatch[3]);
  } else if (ciiMatch) {
    y = Number(ciiMatch[1]);
    m = Number(ciiMatch[2]);
    d = Number(ciiMatch[3]);
  } else {
    return { valid: false };
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) return { valid: false };
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return { valid: false };
  }
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return { valid: true, yyyymmdd: `${y}-${mm}-${dd}` };
}

export function isSafeAttachmentFilename(rawFilename: string): boolean {
  const name = rawFilename.trim();
  if (!name || name.length > 255) return false;
  if (name.includes('..') || name.includes('/') || name.includes('\\') || name.includes('\0')) {
    return false;
  }
  return true;
}

export function runTabKlarPlausibilityChecks(
  model: CanonicalInvoiceModel,
  arithmeticResult: ArithmeticReconciliationResult,
  _codeLists: Record<string, CodeListData>,
  effectiveProfile: 'XRECHNUNG' | 'EN16931' | null,
  locale: EInvoiceLocale
): RuleFinding[] {
  const findings: RuleFinding[] = [...arithmeticResult.lexicalErrors];
  const isDe = locale === 'de-DE';

  // Missing BT-10 Buyer Reference plausibility reminder (separate from official BR-DE-15)
  if (effectiveProfile === 'XRECHNUNG' && !model.buyerReference) {
    findings.push({
      ruleId: 'TK-PL-BUYER-REF-MISSING',
      source: 'TABKLAR',
      severity: 'warning',
      message: isDe
        ? 'Käuferreferenz / Leitweg-ID (BT-10) fehlt. Öffentliche Auftraggeber in Deutschland lehnen XRechnungen ohne BT-10 ab.'
        : 'Buyer reference / Leitweg-ID (BT-10) is missing. German public contracting authorities reject XRechnung invoices without BT-10.',
      location: 'BuyerReference',
      businessTerms: ['BT-10'],
      official: false,
    });
  }

  // IBAN & BIC plausibility checks
  for (const acc of model.paymentAccounts) {
    if (acc.iban && !isValidIbanChecksum(acc.iban)) {
      findings.push({
        ruleId: 'TK-PL-IBAN-CHECKSUM',
        source: 'TABKLAR',
        severity: 'error',
        message: isDe
          ? `Ungültige IBAN-Prüfziffer in ${acc.location}: "${acc.iban}".`
          : `Invalid IBAN mod-97 checksum at ${acc.location}: "${acc.iban}".`,
        location: acc.location,
        businessTerms: ['BT-84'],
        suppliedValue: acc.iban,
        official: false,
      });
    }
    if (acc.bic && !isValidBicStructure(acc.bic)) {
      findings.push({
        ruleId: 'TK-PL-BIC-FORMAT',
        source: 'TABKLAR',
        severity: 'warning',
        message: isDe
          ? `Ungewöhnliches BIC-Format in ${acc.location}: "${acc.bic}".`
          : `Invalid BIC structure at ${acc.location}: "${acc.bic}".`,
        location: acc.location,
        businessTerms: ['BT-86'],
        suppliedValue: acc.bic,
        official: false,
      });
    }
  }

  // VAT ID plausibility
  if (model.sellerVatId && !isValidVatIdStructure(model.sellerVatId)) {
    findings.push({
      ruleId: 'TK-PL-SELLER-VAT-FORMAT',
      source: 'TABKLAR',
      severity: 'warning',
      message: isDe
        ? `USt-IdNr. des Verkäufers (BT-31) entspricht nicht dem gängigen Muster: "${model.sellerVatId}".`
        : `Seller VAT ID (BT-31) does not match expected structure: "${model.sellerVatId}".`,
      location: 'AccountingSupplierParty/PartyTaxScheme',
      businessTerms: ['BT-31'],
      suppliedValue: model.sellerVatId,
      official: false,
    });
  }

  // Date ordering check (due date before issue date)
  if (model.issueDate && model.dueDate) {
    const issueParsed = parseIsoOrCiiDate(model.issueDate);
    const dueParsed = parseIsoOrCiiDate(model.dueDate);
    if (issueParsed.valid && dueParsed.valid && dueParsed.yyyymmdd! < issueParsed.yyyymmdd!) {
      findings.push({
        ruleId: 'TK-PL-DUE-BEFORE-ISSUE',
        source: 'TABKLAR',
        severity: 'warning',
        message: isDe
          ? `Fälligkeitsdatum (${dueParsed.yyyymmdd}) liegt vor dem Ausstellungsdatum (${issueParsed.yyyymmdd}).`
          : `Due date (${dueParsed.yyyymmdd}) is earlier than issue date (${issueParsed.yyyymmdd}).`,
        location: 'DueDate',
        businessTerms: ['BT-9', 'BT-2'],
        official: false,
      });
    }
  }

  // Duplicate invoice line ID check
  const seenLineIds = new Set<string>();
  const duplicateLineIds = new Set<string>();
  for (const ln of model.lines) {
    const id = ln.lineId.trim();
    if (!id) continue;
    if (seenLineIds.has(id)) {
      duplicateLineIds.add(id);
    } else {
      seenLineIds.add(id);
    }
  }
  if (duplicateLineIds.size > 0) {
    findings.push({
      ruleId: 'TK-PL-DUPLICATE-LINE-ID',
      source: 'TABKLAR',
      severity: 'warning',
      message: isDe
        ? `Doppelte Rechnungspositions-IDs gefunden (BT-126): ${[...duplicateLineIds].slice(0, 5).join(', ')}.`
        : `Duplicate invoice line identifiers detected (BT-126): ${[...duplicateLineIds].slice(0, 5).join(', ')}.`,
      location: 'InvoiceLine',
      businessTerms: ['BT-126'],
      official: false,
    });
  }

  // Attachment filename safety check
  for (const att of model.attachmentFilenames) {
    if (!isSafeAttachmentFilename(att.filename)) {
      findings.push({
        ruleId: 'TK-PL-UNSAFE-ATTACHMENT-NAME',
        source: 'TABKLAR',
        severity: 'warning',
        message: isDe
          ? `Verdächtiger Dateiname einer Anlage in ${att.location}: "${att.filename}".`
          : `Suspicious embedded attachment filename at ${att.location}: "${att.filename}".`,
        location: att.location,
        businessTerms: ['BG-24'],
        official: false,
      });
    }
  }

  findings.push(...runFormalCompletenessChecks(model, locale));
  return findings;
}
