import type { SupportedLocale } from '../config/business';
import { formatDateLocalized } from './moneyAndDates';

export type EmailTemplateId =
  | 'request_received'
  | 'more_info_required'
  | 'secure_transfer_required'
  | 'sample_unsuitable'
  | 'feasibility_confirmed'
  | 'quotation_ready'
  | 'delivery_available'
  | 'upcoming_deletion'
  | 'deletion_confirmed'
  | 'project_closed';

export interface EmailTemplateContext {
  projectId: string;
  contactName: string;
  companyName: string;
  serviceLabel: string;
  deletionDeadlineIso?: string | null;
  responseDays?: number;
}

export interface RenderedEmail {
  templateId: EmailTemplateId;
  locale: SupportedLocale;
  subject: string;
  body: string;
}

export interface EmailProvider {
  sendEmail(params: { to: string; subject: string; body: string; projectId: string }): Promise<{ delivered: boolean; mode: 'disabled' | 'console_preview' | 'provider' }>;
}

const TEMPLATES: Record<
  SupportedLocale,
  Record<EmailTemplateId, { subject: string; body: string }>
> = {
  'de-DE': {
    request_received: {
      subject: '[{{projectId}}] Ihre Anfrage bei DatenKlar ist eingegangen',
      body: 'Guten Tag {{contactName}},\n\nvielen Dank für Ihre Anfrage für {{companyName}} ({{serviceLabel}}). Ihre Vorgangsnummer lautet {{projectId}}.\n\nSie erhalten in der Regel innerhalb von {{responseDays}} Werktagen eine Rückmeldung zur Machbarkeit und zu gegebenenfalls noch benötigten Angaben.\n\nHinweis: Bitte senden Sie ohne ausdrückliche Rückfrage keine echten personenbezogenen Daten per E-Mail.\n\nFreundliche Grüße\nDatenKlar',
    },
    more_info_required: {
      subject: '[{{projectId}}] Rückfrage zur Machbarkeitsprüfung',
      body: 'Guten Tag {{contactName}},\n\nfür die Einschätzung Ihres Vorgangs {{projectId}} ({{serviceLabel}}) benötigen wir noch ergänzende Angaben zum gewünschten Zielaufbau oder zu den Kontrollsummen.\n\nBitte teilen Sie uns kurz mit, ob eine anonymisierte Beispieldatei vorliegt.\n\nFreundliche Grüße\nDatenKlar',
    },
    secure_transfer_required: {
      subject: '[{{projectId}}] Sicherer Übertragungsweg für Ihre Beispieldatei',
      body: 'Guten Tag {{contactName}},\n\nder direkte Dateiupload im Formular ist derzeit deaktiviert. Für Ihren Vorgang {{projectId}} stellen wir Ihnen auf Wunsch einen separaten, geschützten Übertragungsweg bereit.\n\nBitte entfernen oder anonymisieren Sie unnötige personenbezogene Daten vor der Übermittlung.\n\nFreundliche Grüße\nDatenKlar',
    },
    sample_unsuitable: {
      subject: '[{{projectId}}] Hinweis zur eingereichten Beispieldatei',
      body: 'Guten Tag {{contactName}},\n\ndie vorliegende Beispieldatei zu Vorgang {{projectId}} ist für eine zuverlässige Strukturprüfung leider noch nicht ausreichend (z. B. fehlende Spaltenköpfe, Passwortschutz oder unleserlicher Scan).\n\nGerne prüfen wir eine angepasste, anonymisierte Beispieldatei.\n\nFreundliche Grüße\nDatenKlar',
    },
    feasibility_confirmed: {
      subject: '[{{projectId}}] Erste Machbarkeit bestätigt',
      body: 'Guten Tag {{contactName}},\n\nwir haben Ihre Angaben zu Vorgang {{projectId}} ({{serviceLabel}}) geprüft. Der beschriebene Ablauf eignet sich grundsätzlich für eine strukturierte Umsetzung.\n\nIm nächsten Schritt bereiten wir eine transparente Leistungsabgrenzung und ein Festpreisangebot vor.\n\nFreundliche Grüße\nDatenKlar',
    },
    quotation_ready: {
      subject: '[{{projectId}}] Ihr Angebot mit Leistungsabgrenzung',
      body: 'Guten Tag {{contactName}},\n\nfür Ihren Vorgang {{projectId}} ({{companyName}}) liegt ein Angebot mit klarem Leistungsumfang, Prüfschritten und Ausschlüssen vor.\n\nBitte prüfen Sie die beschriebenen Abgrenzungen und geben Sie uns bei Rückfragen kurz Bescheid.\n\nFreundliche Grüße\nDatenKlar',
    },
    delivery_available: {
      subject: '[{{projectId}}] Ergebnisse und Dokumentation bereit',
      body: 'Guten Tag {{contactName}},\n\ndie Ergebnisse für Vorgang {{projectId}} ({{serviceLabel}}) einschließlich Prüfliste und Änderungsübersicht stehen bereit.\n\nDie vereinbarte Löschfrist für bereitgestellte Projektdateien endet am {{deletionDate}}.\n\nFreundliche Grüße\nDatenKlar',
    },
    upcoming_deletion: {
      subject: '[{{projectId}}] Erinnerung: Bevorstehende Löschung am {{deletionDate}}',
      body: 'Guten Tag {{contactName}},\n\ngemäß unserem vereinbarten Löschkonzept werden alle zu Vorgang {{projectId}} abgelegten Projektdateien am {{deletionDate}} gelöscht.\n\nSollten Sie die Ergebnisdateien erneut benötigen, melden Sie sich bitte vor diesem Datum.\n\nFreundliche Grüße\nDatenKlar',
    },
    deletion_confirmed: {
      subject: '[{{projectId}}] Löschbestätigung zu Ihrem Projekt',
      body: 'Guten Tag {{contactName}},\n\ndie zu Vorgang {{projectId}} gespeicherten Projektdateien wurden vereinbarungsgemäß gelöscht. Der Löschvorgang wurde ohne Speicherung von Dateiinhalten protokolliert.\n\nFreundliche Grüße\nDatenKlar',
    },
    project_closed: {
      subject: '[{{projectId}}] Vorgang abgeschlossen',
      body: 'Guten Tag {{contactName}},\n\nder Vorgang {{projectId}} für {{companyName}} wurde abgeschlossen. Vielen Dank für die Zusammenarbeit.\n\nFreundliche Grüße\nDatenKlar',
    },
  },
  'en-GB': {
    request_received: {
      subject: '[{{projectId}}] Your DatenKlar request has been received',
      body: 'Hello {{contactName}},\n\nThank you for your enquiry for {{companyName}} ({{serviceLabel}}). Your reference number is {{projectId}}.\n\nYou will normally receive a response within {{responseDays}} working days regarding feasibility and any additional information required.\n\nNote: Please do not send unredacted personal data by email unless explicitly requested.\n\nKind regards,\nDatenKlar',
    },
    more_info_required: {
      subject: '[{{projectId}}] Additional details needed for feasibility check',
      body: 'Hello {{contactName}},\n\nTo assess reference {{projectId}} ({{serviceLabel}}), we need a few further details regarding the target output structure or available control totals.\n\nPlease let us know whether an anonymised sample file is available.\n\nKind regards,\nDatenKlar',
    },
    secure_transfer_required: {
      subject: '[{{projectId}}] Secure transfer method for your sample file',
      body: 'Hello {{contactName}},\n\nDirect file upload in the form is currently disabled. For reference {{projectId}}, we can provide a separate protected transfer method if required.\n\nPlease remove or anonymise unnecessary personal data before transferring any sample.\n\nKind regards,\nDatenKlar',
    },
    sample_unsuitable: {
      subject: '[{{projectId}}] Note regarding your sample file',
      body: 'Hello {{contactName}},\n\nThe sample file provided for reference {{projectId}} cannot currently be assessed reliably (for example due to missing headers, password protection, or low scan legibility).\n\nWe would be pleased to review an updated anonymised sample.\n\nKind regards,\nDatenKlar',
    },
    feasibility_confirmed: {
      subject: '[{{projectId}}] Initial feasibility confirmed',
      body: 'Hello {{contactName}},\n\nWe have reviewed your details for reference {{projectId}} ({{serviceLabel}}). The workflow described is suitable for a structured implementation.\n\nNext, we will prepare a clear scope definition and fixed-price quotation.\n\nKind regards,\nDatenKlar',
    },
    quotation_ready: {
      subject: '[{{projectId}}] Your quotation and scope definition',
      body: 'Hello {{contactName}},\n\nA fixed-price quotation with defined deliverables, validation checks and exclusions is now ready for reference {{projectId}} ({{companyName}}).\n\nPlease let us know if you have any questions about the scope.\n\nKind regards,\nDatenKlar',
    },
    delivery_available: {
      subject: '[{{projectId}}] Deliverables and documentation ready',
      body: 'Hello {{contactName}},\n\nThe deliverables for reference {{projectId}} ({{serviceLabel}}), including the exception list and change log, are now ready.\n\nAccording to the agreed retention schedule, project files will be deleted on {{deletionDate}}.\n\nKind regards,\nDatenKlar',
    },
    upcoming_deletion: {
      subject: '[{{projectId}}] Notice: Scheduled file deletion on {{deletionDate}}',
      body: 'Hello {{contactName}},\n\nIn accordance with our agreed deletion schedule, project files associated with reference {{projectId}} are due to be deleted on {{deletionDate}}.\n\nPlease contact us before that date if you require another copy of the deliverables.\n\nKind regards,\nDatenKlar',
    },
    deletion_confirmed: {
      subject: '[{{projectId}}] Confirmation of file deletion',
      body: 'Hello {{contactName}},\n\nProject files associated with reference {{projectId}} have been deleted as scheduled. The deletion event was logged without retaining any file contents.\n\nKind regards,\nDatenKlar',
    },
    project_closed: {
      subject: '[{{projectId}}] Project closed',
      body: 'Hello {{contactName}},\n\nReference {{projectId}} for {{companyName}} has now been closed. Thank you for working with us.\n\nKind regards,\nDatenKlar',
    },
  },
};

function sanitizeEmailField(value: string | undefined, maxLen: number): string {
  if (!value) return '';
  return value.replace(/[\r\n\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function renderBilingualEmail(
  templateId: EmailTemplateId,
  locale: SupportedLocale,
  context: EmailTemplateContext
): RenderedEmail {
  const tpl = TEMPLATES[locale][templateId];
  if (!tpl) {
    throw new Error('Invalid email template requested');
  }
  const deletionDate = context.deletionDeadlineIso
    ? formatDateLocalized(context.deletionDeadlineIso, locale)
    : locale === 'de-DE'
      ? 'gemäß Vereinbarung'
      : 'as agreed';

  const safeProjectId = sanitizeEmailField(context.projectId, 32);
  const safeContactName =
    sanitizeEmailField(context.contactName, 120) || (locale === 'de-DE' ? 'Damen und Herren' : 'there');
  const safeCompanyName = sanitizeEmailField(context.companyName, 120) || '-';
  const safeServiceLabel = sanitizeEmailField(context.serviceLabel, 120);
  const safeDays = String(Math.max(1, Math.min(30, Number(context.responseDays ?? 2) || 2)));

  const replaceVars = (str: string) =>
    str
      .replace(/\{\{projectId\}\}/g, safeProjectId)
      .replace(/\{\{contactName\}\}/g, safeContactName)
      .replace(/\{\{companyName\}\}/g, safeCompanyName)
      .replace(/\{\{serviceLabel\}\}/g, safeServiceLabel)
      .replace(/\{\{deletionDate\}\}/g, deletionDate)
      .replace(/\{\{responseDays\}\}/g, safeDays);

  return {
    templateId,
    locale,
    subject: replaceVars(tpl.subject),
    body: replaceVars(tpl.body),
  };
}
