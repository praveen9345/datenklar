import type { GuideArticle } from './articles';

// Daily article 2026-12-31 (Kai pack, fact-checked vs BMF 15.10.2025 +
// 15.10.2026): warning vs error — when may a recipient reject an e-invoice?
export const DAILY_ARTICLE_20261231: readonly GuideArticle[] = [
  {
    id: 'einvoice-warning-or-error-reject',
    category: 'einvoice',
    slugs: {
      'de-DE': 'e-rechnung-warnung-oder-fehler-zurueckweisen',
      'en-GB': 'e-invoice-warning-or-error-reject-germany',
    },
    publishedIso: '2026-12-31',
    updatedIso: '2027-01-02',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT5M',
    relatedIds: ['zugferd-pdf-pruefen', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'E-Rechnung: Warnung oder Fehler – darf ich sie zurückweisen?',
        seoTitle: 'E-Rechnung Warnung oder Fehler zurückweisen? | TabKlar',
        metaDescription: 'Validator zeigt Warnungen oder BR-Fehler: Wann darf eine Eingangs-E-Rechnung zurückgewiesen werden und wann nicht? BMF-Regeln einfach erklärt, mit Prüfliste.',
        keywords: ['E-Rechnung Warnung zurückweisen', 'Validator Warnung Fehler Unterschied', 'BR-DE-15 Rechnung ablehnen', 'Eingangsrechnung E-Rechnung zurückweisen BMF'],
        excerpt: 'Eine Warnmeldung allein ist kein Ablehnungsgrund. Entscheidend ist, ob eine Pflichtangabe fehlt/falsch ist oder die Datei gar keine E-Rechnung ist.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer: 'Eine Warnmeldung des Validators allein ist kein Grund, eine E-Rechnung pauschal zurückzuweisen. Nach den BMF-Schreiben vom 15.10.2025 und 15.10.2026 ist entscheidend, ob eine umsatzsteuerliche Pflichtangabe (§§ 14/14a UStG) fehlt oder falsch ist, ob ein Formatfehler die Verarbeitung verhindert, oder ob die Datei gar keine E-Rechnung ist (reines PDF ohne XML, ZUGFeRD MINIMUM/BASIC-WL). Ein technischer Geschäftsregelfehler ohne betroffene Pflichtangabe macht die Rechnung nicht automatisch steuerlich unwirksam. Prüfen Sie zuerst die Art der Meldung, dann entscheiden Sie: buchen und Hinweis geben, Korrektur verlangen oder — nur bei fremder/nicht erhaltener Leistung — ablehnen.',
        sections: [
          {
            heading: 'Die drei Arten von Meldungen',
            paragraphs: [
              'Formatfehler (Syntax): Die XML folgt nicht dem Schema (UBL 2.1 oder CII), ein Feld steht falsch oder ein Datum ist falsch geschrieben, etwa Beträge mit deutschem Komma (1.234,56) statt Punkt (1234.56) in der XML. Solche Dateien lassen sich oft nicht korrekt auslesen.',
              'Geschäftsregel-Fehler (EN 16931 / BR-DE): Die Datei ist lesbar, aber Inhalte stimmen nicht — Käuferreferenz (BT-10) fehlt (BR-DE-15), Spezifikationskennung veraltet (BR-DE-21) oder Summen gehen um einen Cent nicht auf (BR-CO-15). Hier zählt, ob eine Pflichtangabe betroffen ist.',
              'Warnungen: Der Validator weist auf etwas hin, das geprüft werden sollte, die Rechnung aber nicht automatisch ungültig macht. Warnungen sind ein Hinweis für die Buchhaltung, kein Ablehnungsgrund für sich allein.',
            ],
          },
          {
            heading: 'Wann nicht zurückweisen, wann Korrektur verlangen?',
            paragraphs: ['Nicht pauschal zurückweisen bei reinen Warnungen ohne fehlende/falsche Pflichtangabe und bei Rundungsdifferenzen von einem Cent, wenn alle Pflichtangaben vorhanden und die Rechnung inhaltlich prüfbar ist — hier hilft eine Rückfrage mehr als eine Ablehnung. Auch BR-DE-15 (fehlende Käuferreferenz/Leitweg-ID) ist zwischen Unternehmen keine §-14-Pflichtangabe: buchen, zahlen, Absender hinweisen — bei Behörden kann die fehlende Leitweg-ID dagegen praktisch zur Ablehnung führen, weil sie zur Zuordnung gebraucht wird.'],
            bullets: [
              'Korrektur verlangen: fehlende/falsche Pflichtangabe (Steuernummer/USt-IdNr., Rechnungsnummer, Leistungsdatum, Steuersatz, Steuerbetrag, Leistungsbeschreibung).',
              'Korrektur verlangen: keine echte E-Rechnung (reines PDF ohne eingebettete XML oder ZUGFeRD MINIMUM/BASIC-WL), wenn eine E-Rechnung geschuldet ist.',
              'Harter Stopp vor Zahlung: XML und sichtbare PDF-Seite zeigen unterschiedliche IBAN oder unterschiedlichen Zahlbetrag — maßgeblich ist die XML, aber erst muss eine Person klären, welcher Wert gilt. Eine abweichende Rechnungsnummer ist eine Warnung, kein Zahlungsstopp.',
              'Ablehnen (nicht buchen, nicht zahlen) nur, wenn die Rechnung nicht für Ihr Unternehmen ist oder die Leistung nie erhalten wurde.',
            ],
          },
          {
            heading: 'Formal gültig heißt nicht automatisch zahlbar',
            paragraphs: ['Auch eine technisch gültige E-Rechnung müssen Sie inhaltlich prüfen: Stimmen Bestellung, Preis, Menge und IBAN gegen Ihre Stammdaten? Die Validierung ersetzt diese kaufmännische Prüfung nicht. Und umgekehrt kann eine Rechnung mit Warnmeldung inhaltlich völlig korrekt sein. Dieser Ratgeber ersetzt keine Steuerberatung.'],
          },
        ],
        comparisonTable: {
          caption: 'Meldung einordnen: Was tun?',
          headers: ['Meldung', 'Aktion', 'Vorsteuer'],
          rows: [
            ['Nur Warnungen', 'Buchen/zahlen, Hinweis an Absender', 'Nicht betroffen'],
            ['BR-Fehler ohne Pflichtangabe (z. B. BR-DE-15 B2B)', 'Buchen/zahlen, Absender hinweisen', 'Nicht automatisch gefährdet'],
            ['Pflichtangabe fehlt/falsch', 'Korrektur als E-Rechnung verlangen', 'Bis Korrektur gefährdet'],
            ['Formatfehler / kein XML', 'Korrekte E-Rechnung verlangen', 'Gefährdet (sonstige Rechnung)'],
            ['PDF≠XML bei IBAN/Zahlbetrag', 'Harter Stopp: nicht zahlen, klären lassen', 'Erst nach Klärung zahlen'],
            ['Nicht Ihre Rechnung / keine Leistung', 'Ablehnen, nicht buchen/zahlen', 'Kein Abzug'],
          ],
        },
        howToTitle: 'Eingangsrechnung in vier Schritten einordnen',
        howToSteps: [
          { name: 'Anzeigen', text: 'Machen Sie die XML lesbar: /de/werkzeug/e-rechnung-anzeigen' },
          { name: 'Prüfen', text: 'Prüfen Sie lokal ohne Upload gegen EN 16931 und BR-DE: /de/werkzeug/e-rechnung-pruefen' },
          { name: 'Einordnen', text: 'Warnung, Geschäftsregel- oder Formatfehler? Ist eine Pflichtangabe betroffen? Weichen PDF und XML bei IBAN/Zahlbetrag ab (harter Stopp)?' },
          { name: 'Reagieren', text: 'Bei echten Fehlern kurze Korrektur-Nachricht mit Fehlercode an den Absender; TabKlar erstellt sie lokal und versendet nichts selbst.' },
        ],
        faqHeading: 'Häufige Fragen',
        faqs: [
          { q: 'Der Validator zeigt BR-DE-15. Ist die Rechnung ungültig?', a: 'BR-DE-15 heißt: Käuferreferenz (BT-10) fehlt. Zwischen Unternehmen ist das keine §-14-Pflichtangabe — buchen, zahlen, Absender hinweisen. Bei Behörden steht dort die Leitweg-ID; ohne sie kann die Rechnung praktisch abgelehnt werden.' },
          { q: 'Ein Cent Differenz bei BR-CO-15 — ablehnen?', a: 'Nicht automatisch. Prüfen Sie, ob alle Pflichtangaben stimmen, und melden Sie die Differenz dem Absender zur Korrektur.' },
          { q: 'PDF und XML zeigen verschiedene Beträge oder IBAN. Was gilt?', a: 'Die XML ist die eigentliche Rechnung. Bei IBAN- oder Zahlbetrag-Abweichung gilt in TabKlar ein harter Stopp: nicht zahlen, bis eine Person klärt, welcher Wert gilt, und der Aussteller korrigiert. Eine abweichende Rechnungsnummer ist nur eine Warnung. Zeigen PDF und XML zwei verschiedene USt-IdNr. des Ausstellers, zeigt TabKlar beide Werte mit Quelle (PDF/XML) als Warnung zur menschlichen Prüfung; fehlt USt-IdNr. und Steuernummer ganz, ist das ein formaler Fehler (§ 14 Abs. 4 Nr. 2 UStG).' },
          { q: 'Warnung im Validator: Kann die Buchung weitergehen oder muss sie warten?', a: 'TabKlar sagt es bei jeder Warnung klar dazu: „Buchung kann weitergehen“ bei einer rein offiziellen Warnung (allein kein Ablehnungsgrund, inhaltliche Prüfung bleibt) und „Warten – erst menschlich prüfen“ bei formellen/Plausibilitäts-Hinweisen (z. B. §§ 14/14a UStG, PDF≠XML), die eine Pflichtangabe oder den Vorsteuerabzug betreffen können. Bei offiziellen Fehlern gilt: nicht buchen/zahlen, Korrektur anfordern.' },
          { q: 'Muss ich E-Rechnungen überhaupt annehmen?', a: 'Ja, seit 1.1.2025 müssen inländische Unternehmen E-Rechnungen empfangen können. Ausstellen müssen ab 1.1.2027 Unternehmen über 800.000 € Vorjahresumsatz, ab 2028 fast alle.' },
        ],
        referencesHeading: 'Quellen',
        references: [
          { title: 'BMF-Schreiben zur E-Rechnung', source: 'Bundesministerium der Finanzen', year: '2025/2026', url: 'https://www.ihk.de/koeln/hauptnavigation/recht-steuern/steuern/bmf-schreiben-zur-e-rechnung-vom-15-10-2025-6774012', note: 'Schreiben 15.10.2025 und 15.10.2026: Format-/Geschäftsregel-/Inhaltsfehler, Pflichtangaben entscheidend.' },
        ],
      },
      'en-GB': {
        title: 'E-invoice: warning or error — may I reject it in Germany?',
        seoTitle: 'E-Invoice Warning or Error: Reject It? | TabKlar',
        metaDescription: 'Validator shows warnings or BR errors: when may you reject an incoming German e-invoice and when not? BMF rules in plain language, with a checklist.',
        keywords: ['reject e-invoice warning Germany', 'validator warning vs error', 'BR-DE-15 reject invoice', 'BMF faulty e-invoice'],
        excerpt: 'A warning alone is no reason to reject. What matters is a missing/wrong mandatory detail or a file that is not an e-invoice at all.',
        directAnswerHeading: 'Short answer',
        directAnswer: 'A validator warning alone is no reason to reject an e-invoice outright. Under the BMF letters of 15 Oct 2025 and 15 Oct 2026, what matters is whether a VAT mandatory detail (§§14/14a UStG) is missing or wrong, whether a format error prevents processing, or whether the file is not an e-invoice at all (plain PDF without XML, ZUGFeRD MINIMUM/BASIC-WL). A technical business-rule error that touches no mandatory detail does not automatically make the invoice tax-invalid. Classify the message first, then decide: book and notify, request a correction, or — only for a supply never received — reject.',
        sections: [
          {
            heading: 'The three kinds of message',
            paragraphs: [
              'Format errors (syntax): the XML does not follow the schema (UBL 2.1 or CII), e.g. amounts with a German comma (1.234,56) instead of a dot (1234.56) in the XML. Such files often cannot be read correctly.',
              'Business-rule errors (EN 16931 / BR-DE): the file is readable but content is wrong — buyer reference (BT-10) missing (BR-DE-15), outdated specification identifier (BR-DE-21), or totals off by a cent (BR-CO-15). What matters is whether a mandatory detail is affected.',
              'Warnings: the validator flags something to check that does not automatically invalidate the invoice. Warnings are a note for accounting, not a rejection ground on their own.',
            ],
          },
          {
            heading: 'When not to reject, when to request a correction',
            paragraphs: ['Do not reject outright for warnings without a missing/wrong mandatory detail, or for one-cent rounding differences when all mandatory details are present and the invoice is substantively checkable. BR-DE-15 (missing buyer reference/Leitweg-ID) between businesses is not a §14 mandatory detail: book, pay, tell the sender — public buyers may still reject in practice without the Leitweg-ID they need for routing.'],
            bullets: [
              'Request a correction: missing/wrong mandatory detail (tax number/VAT ID, invoice number, service date, VAT rate/amount, supply description).',
              'Request a correction: not a real e-invoice (plain PDF without embedded XML or ZUGFeRD MINIMUM/BASIC-WL) where an e-invoice is owed.',
              'Hard stop before payment: XML and visible PDF page show a different IBAN or amount due — the XML is authoritative, but a person must first decide which value is correct. A differing invoice number is a warning, not a payment stop.',
              'Reject (do not book or pay) only if the invoice is not for your business or the supply was never received.',
            ],
          },
          {
            heading: 'Formally valid does not mean automatically payable',
            paragraphs: ['Even a technically valid e-invoice needs a substantive check: order, price, quantity and IBAN against your master data. Validation does not replace that check — and an invoice with a warning can be completely correct in substance. This guide is not tax advice.'],
          },
        ],
        comparisonTable: {
          caption: 'Classify the message: what to do',
          headers: ['Message', 'Action', 'Input VAT'],
          rows: [
            ['Warnings only', 'Book/pay, notify sender', 'Not affected'],
            ['BR error, no mandatory detail (e.g. BR-DE-15 B2B)', 'Book/pay, tell sender', 'Not automatically at risk'],
            ['Mandatory detail missing/wrong', 'Request correction as e-invoice', 'At risk until corrected'],
            ['Format error / no XML', 'Request a correct e-invoice', 'At risk (other invoice)'],
            ['PDF≠XML on IBAN/amount due', 'Hard stop: do not pay, clarify', 'Pay only after clarification'],
            ['Not your invoice / no supply', 'Reject, do not book/pay', 'No deduction'],
          ],
        },
        howToTitle: 'Classify an incoming invoice in four steps',
        howToSteps: [
          { name: 'View', text: 'Make the XML readable: /en/tool/e-invoice-viewer' },
          { name: 'Check', text: 'Check locally without upload against EN 16931 and BR-DE: /en/tool/e-invoice-validator' },
          { name: 'Classify', text: 'Warning, business-rule or format error? Is a mandatory detail affected? Do PDF and XML differ on IBAN/amount due (hard stop)?' },
          { name: 'React', text: 'For real errors, send the issuer a short correction note with the error code; TabKlar drafts it locally and sends nothing itself.' },
        ],
        faqHeading: 'Frequently asked questions',
        faqs: [
          { q: 'The validator shows BR-DE-15. Is the invoice invalid?', a: 'BR-DE-15 means the buyer reference (BT-10) is missing. Between businesses that is not a §14 mandatory detail — book, pay, tell the sender. For public buyers the Leitweg-ID goes there and its absence can lead to practical rejection.' },
          { q: 'One cent difference on BR-CO-15 — reject?', a: 'Not automatically. Check the mandatory details and report the difference to the issuer for correction.' },
          { q: 'PDF and XML show different amounts or IBAN. What counts?', a: 'The XML is the actual invoice. For an IBAN or amount-due difference TabKlar shows a hard stop: do not pay until a person decides which value is correct and the issuer corrects it. A differing invoice number is only a warning. If PDF and XML show two different seller VAT IDs, TabKlar shows both values with their source (PDF/XML) as a warning for a human check; if both VAT ID and tax number are missing entirely, that is a formal error (§ 14 (4) no. 2 UStG).' },
          { q: 'Validator warning: can booking proceed or must it wait?', a: 'TabKlar states it on every warning: “Booking can proceed” for a purely official warning (no rejection ground on its own, substantive check still applies) and “Wait — human check first” for formal/plausibility hints (e.g. §§14/14a UStG, PDF≠XML) that can affect a mandatory detail or input VAT. For official errors: do not book/pay, request a correction.' },
          { q: 'Must I accept e-invoices at all?', a: 'Yes — since 1 Jan 2025 German businesses must be able to receive e-invoices. Issuing becomes mandatory from 1 Jan 2027 above €800,000 prior-year turnover, and for almost all from 2028.' },
        ],
      },
    },
  },
];
