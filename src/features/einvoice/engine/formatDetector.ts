import { DOMParser, type Document as XmlDocument, type Element as XmlElement } from '@xmldom/xmldom';
import type {
  DetectedInvoiceFormat,
  EInvoiceLocale,
  ProfileConflictInfo,
  ValidationTargetProfile,
} from '../types';
import { createSafeError, SafeValidationException } from './safeErrors';

export const UBL_INVOICE_NS = 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2';
export const UBL_CREDIT_NOTE_NS = 'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2';
export const UBL_CBC_NS = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';
export const UBL_CAC_NS = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';

export const CII_RSM_NS = 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100';
export const CII_RAM_NS =
  'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100';
export const CII_UDT_NS = 'urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100';

export const PROFILE_ID_EN16931 = 'urn:cen.eu:en16931:2017';
export const PROFILE_ID_XRECHNUNG_30 =
  'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0';
export const PROFILE_ID_XRECHNUNG_30_EXTENSION =
  'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#conformant#urn:xeinkauf.de:kosit:extension:xrechnung_3.0';
export const PROFILE_ID_XRECHNUNG_30_CVD =
  'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#compliant#urn:xeinkauf.de:kosit:xrechnung:cvd_0.9';

function classifyProfileIdentifier(rawId: string | undefined): {
  profile: 'XRECHNUNG' | 'EN16931' | 'UNKNOWN';
  isExtension: boolean;
  isCvd: boolean;
} {
  const id = (rawId ?? '').trim();
  if (id === PROFILE_ID_XRECHNUNG_30) {
    return { profile: 'XRECHNUNG', isExtension: false, isCvd: false };
  }
  if (id === PROFILE_ID_XRECHNUNG_30_EXTENSION) {
    return { profile: 'XRECHNUNG', isExtension: true, isCvd: false };
  }
  if (id === PROFILE_ID_XRECHNUNG_30_CVD) {
    return { profile: 'XRECHNUNG', isExtension: false, isCvd: true };
  }
  if (id === PROFILE_ID_EN16931) {
    return { profile: 'EN16931', isExtension: false, isCvd: false };
  }
  return { profile: 'UNKNOWN', isExtension: false, isCvd: false };
}

function getDirectChildTextNS(parent: XmlElement, ns: string, localName: string): string | undefined {
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1) {
      const el = child as XmlElement;
      if (el.localName === localName && el.namespaceURI === ns) {
        const text = (el.textContent ?? '').trim();
        return text || undefined;
      }
    }
  }
  return undefined;
}

function getDirectChildElementNS(parent: XmlElement, ns: string, localName: string): XmlElement | null {
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1) {
      const el = child as XmlElement;
      if (el.localName === localName && el.namespaceURI === ns) {
        return el;
      }
    }
  }
  return null;
}

export interface DetectionOutcome {
  domDoc: XmlDocument;
  detectedFormat: DetectedInvoiceFormat;
  effectiveRuleProfile: 'XRECHNUNG' | 'EN16931' | null;
  profileConflict?: ProfileConflictInfo;
  kositScenarioKey:
    | 'XRECHNUNG_UBL_INVOICE'
    | 'XRECHNUNG_UBL_INVOICE_EXTENSION'
    | 'XRECHNUNG_UBL_INVOICE_CVD'
    | 'XRECHNUNG_UBL_CREDIT_NOTE'
    | 'XRECHNUNG_UBL_CREDIT_NOTE_CVD'
    | 'XRECHNUNG_CII'
    | 'XRECHNUNG_CII_EXTENSION'
    | 'XRECHNUNG_CII_CVD'
    | 'EN16931_UBL_INVOICE'
    | 'EN16931_UBL_CREDIT_NOTE'
    | 'EN16931_CII'
    | 'UNSUPPORTED_PROFILE';
}

export function detectInvoiceFormatAndProfile(
  xmlString: string,
  selectedProfile: ValidationTargetProfile,
  locale: EInvoiceLocale
): DetectionOutcome {
  let parseErrors = false;
  const parser = new DOMParser({
    onError: () => {
      parseErrors = true;
    },
  });
  const domDoc = parser.parseFromString(xmlString, 'text/xml');
  const root = domDoc?.documentElement;

  if (parseErrors || !root) {
    throw new SafeValidationException(createSafeError('MALFORMED_XML', 'syntax_detection', locale));
  }

  const rootLocalName = root.localName;
  const rootNamespace = root.namespaceURI ?? '';

  let detectedFormat: DetectedInvoiceFormat;
  let declaredCustomizationId: string | undefined;

  if (rootLocalName === 'Invoice' && rootNamespace === UBL_INVOICE_NS) {
    const customizationId = getDirectChildTextNS(root, UBL_CBC_NS, 'CustomizationID');
    const profileId = getDirectChildTextNS(root, UBL_CBC_NS, 'ProfileID');
    const info = classifyProfileIdentifier(customizationId);
    declaredCustomizationId = customizationId;
    detectedFormat = {
      syntax: 'UBL',
      documentType: 'INVOICE',
      profile: info.profile,
      customizationId,
      profileId,
      isExtension: info.isExtension,
      isCvd: info.isCvd,
      matchedScenarioName:
        info.profile === 'XRECHNUNG'
          ? info.isExtension
            ? 'EN16931 XRechnung Extension (UBL Invoice)'
            : info.isCvd
              ? 'EN16931 XRechnung CVD (UBL Invoice)'
              : 'EN16931 XRechnung (UBL Invoice)'
          : info.profile === 'EN16931'
            ? 'EN16931 (UBL Invoice)'
            : undefined,
    };
  } else if (rootLocalName === 'CreditNote' && rootNamespace === UBL_CREDIT_NOTE_NS) {
    const customizationId = getDirectChildTextNS(root, UBL_CBC_NS, 'CustomizationID');
    const profileId = getDirectChildTextNS(root, UBL_CBC_NS, 'ProfileID');
    const info = classifyProfileIdentifier(customizationId);
    // KoSIT scenarios.xml defines XRechnung Extension scenarios only for UBL Invoice and CII, not UBL CreditNote
    const effectiveProfile = info.isExtension ? 'UNKNOWN' : info.profile;
    declaredCustomizationId = customizationId;
    detectedFormat = {
      syntax: 'UBL',
      documentType: 'CREDIT_NOTE',
      profile: effectiveProfile,
      customizationId,
      profileId,
      isExtension: info.isExtension,
      isCvd: info.isCvd,
      matchedScenarioName:
        effectiveProfile === 'XRECHNUNG'
          ? info.isCvd
            ? 'EN16931 XRechnung CVD (UBL CreditNote)'
            : 'EN16931 XRechnung (UBL CreditNote)'
          : effectiveProfile === 'EN16931'
            ? 'EN16931 (UBL CreditNote)'
            : undefined,
    };
  } else if (rootLocalName === 'CrossIndustryInvoice' && rootNamespace === CII_RSM_NS) {
    const ctx = getDirectChildElementNS(root, CII_RSM_NS, 'ExchangedDocumentContext');
    const param = ctx
      ? getDirectChildElementNS(ctx, CII_RAM_NS, 'GuidelineSpecifiedDocumentContextParameter')
      : null;
    const guidelineId = param ? getDirectChildTextNS(param, CII_RAM_NS, 'ID') : undefined;
    const info = classifyProfileIdentifier(guidelineId);
    declaredCustomizationId = guidelineId;
    detectedFormat = {
      syntax: 'CII',
      documentType: 'INVOICE',
      profile: info.profile,
      guidelineId,
      isExtension: info.isExtension,
      isCvd: info.isCvd,
      matchedScenarioName:
        info.profile === 'XRECHNUNG'
          ? info.isExtension
            ? 'EN16931 XRechnung Extension (CII)'
            : info.isCvd
              ? 'EN16931 XRechnung CVD (CII)'
              : 'EN16931 XRechnung (CII)'
          : info.profile === 'EN16931'
            ? 'EN16931 (CII)'
            : undefined,
    };
  } else {
    throw new SafeValidationException(
      createSafeError('UNSUPPORTED_ROOT_DOCUMENT', 'syntax_detection', locale, {
        rootName: rootLocalName || 'unknown',
      })
    );
  }

  let effectiveRuleProfile: 'XRECHNUNG' | 'EN16931' | null = null;
  let profileConflict: ProfileConflictInfo | undefined;

  if (detectedFormat.profile === 'UNKNOWN') {
    if (selectedProfile !== 'AUTO') {
      profileConflict = {
        selectedProfile,
        detectedProfile: 'UNKNOWN',
        declaredCustomizationId,
        effectiveRuleProfile: selectedProfile,
      };
    }
    return {
      domDoc,
      detectedFormat,
      effectiveRuleProfile: null,
      profileConflict,
      kositScenarioKey: 'UNSUPPORTED_PROFILE',
    };
  }

  if (selectedProfile === 'AUTO') {
    effectiveRuleProfile = detectedFormat.profile;
  } else if (selectedProfile !== detectedFormat.profile) {
    // Do NOT silently override: validate against the declared supported profile while surfacing conflict
    effectiveRuleProfile = detectedFormat.profile;
    profileConflict = {
      selectedProfile,
      detectedProfile: detectedFormat.profile,
      declaredCustomizationId,
      effectiveRuleProfile: detectedFormat.profile,
    };
  } else {
    effectiveRuleProfile = detectedFormat.profile;
  }

  let kositScenarioKey: DetectionOutcome['kositScenarioKey'] = 'UNSUPPORTED_PROFILE';
  if (effectiveRuleProfile === 'XRECHNUNG') {
    if (detectedFormat.syntax === 'UBL' && detectedFormat.documentType === 'INVOICE') {
      kositScenarioKey = detectedFormat.isExtension
        ? 'XRECHNUNG_UBL_INVOICE_EXTENSION'
        : detectedFormat.isCvd
          ? 'XRECHNUNG_UBL_INVOICE_CVD'
          : 'XRECHNUNG_UBL_INVOICE';
    } else if (detectedFormat.syntax === 'UBL' && detectedFormat.documentType === 'CREDIT_NOTE') {
      kositScenarioKey = detectedFormat.isCvd
        ? 'XRECHNUNG_UBL_CREDIT_NOTE_CVD'
        : 'XRECHNUNG_UBL_CREDIT_NOTE';
    } else if (detectedFormat.syntax === 'CII') {
      kositScenarioKey = detectedFormat.isExtension
        ? 'XRECHNUNG_CII_EXTENSION'
        : detectedFormat.isCvd
          ? 'XRECHNUNG_CII_CVD'
          : 'XRECHNUNG_CII';
    }
  } else if (effectiveRuleProfile === 'EN16931') {
    if (detectedFormat.syntax === 'UBL' && detectedFormat.documentType === 'INVOICE') {
      kositScenarioKey = 'EN16931_UBL_INVOICE';
    } else if (detectedFormat.syntax === 'UBL' && detectedFormat.documentType === 'CREDIT_NOTE') {
      kositScenarioKey = 'EN16931_UBL_CREDIT_NOTE';
    } else if (detectedFormat.syntax === 'CII') {
      kositScenarioKey = 'EN16931_CII';
    }
  }

  return {
    domDoc,
    detectedFormat,
    effectiveRuleProfile,
    profileConflict,
    kositScenarioKey,
  };
}
