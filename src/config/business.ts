export type SupportedLocale = 'de-DE' | 'en-GB';

export interface BusinessConfig {
  brandName: string;
  companySlogan: Record<SupportedLocale, string>;
  operatorName: Record<SupportedLocale, string>;
  legalBusinessName: Record<SupportedLocale, string>;
  businessAddress: {
    street: Record<SupportedLocale, string>;
    postalCode: Record<SupportedLocale, string>;
    city: Record<SupportedLocale, string>;
    country: Record<SupportedLocale, string>;
  };
  emailAddress: Record<SupportedLocale, string>;
  telephoneNumber: Record<SupportedLocale, string>;
  serviceArea: Record<SupportedLocale, string>;
  vatStatus: Record<SupportedLocale, string>;
  vatIdPlaceholder: Record<SupportedLocale, string>;
  commercialRegistrationPlaceholder: Record<SupportedLocale, string>;
  productionDomain: string;
  currency: 'EUR';
  supportedCountries: readonly string[];
  supportedLanguages: readonly SupportedLocale[];
  maxUploadSizeBytes: number;
  maxUploadSizeMb: number;
  fileRetentionDays: number;
  responseTimeWorkingDays: number;
  legalPageLinks: Record<SupportedLocale, { privacy: string; termsNotice: string }>;
  socialLinks: {
    linkedin: string;
    github: string;
  };
  analyticsSettings: {
    provider: string;
    cookielessMode: boolean;
    requiresConsent: boolean;
    stripFilenames: boolean;
    stripProjectNotes: boolean;
    stripContactDetails: boolean;
  };
  emailSettings: {
    senderName: string;
    senderEmailPlaceholder: Record<SupportedLocale, string>;
    replyToPlaceholder: Record<SupportedLocale, string>;
  };
}

function readProductionDomain(): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    if (metaEnv?.VITE_PRODUCTION_DOMAIN) {
      return metaEnv.VITE_PRODUCTION_DOMAIN.replace(/\/+$/, '');
    }
  } catch {
    // ignore
  }
  if (typeof process !== 'undefined' && process.env?.PRODUCTION_DOMAIN) {
    return process.env.PRODUCTION_DOMAIN.replace(/\/+$/, '');
  }
  return '';
}

export const businessConfig: BusinessConfig = {
  brandName: 'TabKlar',
  companySlogan: {
    'de-DE': 'Wiederkehrende Excel-Berichte ohne monatliches Kopieren und Einfügen',
    'en-GB': 'Recurring Excel reports without monthly copy-and-paste',
  },
  operatorName: {
    'de-DE': '[PLATZHALTER: Vor- und Nachname / Vertretungsberechtigte Person]',
    'en-GB': '[PLACEHOLDER: Full name / Authorised representative]',
  },
  legalBusinessName: {
    'de-DE': '[PLATZHALTER: Unternehmensname und Rechtsform]',
    'en-GB': '[PLACEHOLDER: Legal business name and entity type]',
  },
  businessAddress: {
    street: {
      'de-DE': '[PLATZHALTER: Straße und Hausnummer]',
      'en-GB': '[PLACEHOLDER: Street and house number]',
    },
    postalCode: {
      'de-DE': '[PLATZHALTER: PLZ]',
      'en-GB': '[PLACEHOLDER: Postcode]',
    },
    city: {
      'de-DE': '[PLATZHALTER: Ort]',
      'en-GB': '[PLACEHOLDER: Town / City]',
    },
    country: {
      'de-DE': 'Deutschland',
      'en-GB': 'Germany',
    },
  },
  emailAddress: {
    'de-DE': '[PLATZHALTER: kontakt@beispiel-domain.invalid]',
    'en-GB': '[PLACEHOLDER: contact@example-domain.invalid]',
  },
  telephoneNumber: {
    'de-DE': '[PLATZHALTER: +49 (0) 000 000000]',
    'en-GB': '[PLACEHOLDER: +49 (0) 000 000000]',
  },
  serviceArea: {
    'de-DE': 'Online-Service deutschlandweit und EU-weit nach Vereinbarung',
    'en-GB': 'Online service across Germany and the EU by agreement',
  },
  vatStatus: {
    'de-DE': '[PLATZHALTER: Umsatzsteuerstatus vor Veröffentlichung ergänzen]',
    'en-GB': '[PLACEHOLDER: Confirm VAT status prior to publication]',
  },
  vatIdPlaceholder: {
    'de-DE': '[PLATZHALTER: DE000000000]',
    'en-GB': '[PLACEHOLDER: DE000000000]',
  },
  commercialRegistrationPlaceholder: {
    'de-DE': '[PLATZHALTER: Registergericht & Registernummer, falls vorhanden]',
    'en-GB': '[PLACEHOLDER: Commercial register court and number, if applicable]',
  },
  productionDomain: readProductionDomain(),
  currency: 'EUR',
  supportedCountries: ['DE', 'AT', 'CH', 'GB', 'NL', 'FR', 'BE', 'LU', 'OTHER_EU'],
  supportedLanguages: ['de-DE', 'en-GB'],
  maxUploadSizeBytes: 10 * 1024 * 1024,
  maxUploadSizeMb: 10,
  fileRetentionDays: 14,
  responseTimeWorkingDays: 2,
  legalPageLinks: {
    'de-DE': {
      privacy: '/de/datenschutz',
      termsNotice: '/de/agb-hinweise',
    },
    'en-GB': {
      privacy: '/en/privacy',
      termsNotice: '/en/terms-notice',
    },
  },
  socialLinks: {
    linkedin: '',
    github: '',
  },
  analyticsSettings: {
    provider: 'none',
    cookielessMode: true,
    requiresConsent: true,
    stripFilenames: true,
    stripProjectNotes: true,
    stripContactDetails: true,
  },
  emailSettings: {
    senderName: 'TabKlar',
    senderEmailPlaceholder: {
      'de-DE': '[PLATZHALTER: anfragen@beispiel-domain.invalid]',
      'en-GB': '[PLACEHOLDER: enquiries@example-domain.invalid]',
    },
    replyToPlaceholder: {
      'de-DE': '[PLATZHALTER: antwort@beispiel-domain.invalid]',
      'en-GB': '[PLACEHOLDER: reply@example-domain.invalid]',
    },
  },
};
