import type { GuideArticle } from './articles';

export const KEYWORD_GUIDE_PFLICHT_ARTICLES: readonly GuideArticle[] = [
  // E-Rechnungspflicht: Fristen 2025 (Empfang), 2027 (> 800.000 € Vorjahresumsatz), 2028 (alle inländischen B2B)
  {
    id: 'e-rechnung-pflicht-fristen',
    category: 'einvoice',
    slugs: {
      'de-DE': 'e-rechnung-pflicht-fristen-2025-2027-2028',
      'en-GB': 'germany-e-invoice-mandate-deadlines',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-24',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT5M',
    relatedIds: ['e-rechnung-800000-grenze-gesamtumsatz-2026', 'check-xrechnung-locally', 'batch-check-received-einvoices-gdpr', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'E-Rechnungspflicht in Deutschland: Fristen 2025, 2027 und 2028 einfach erklärt',
        seoTitle: 'E-Rechnung Pflicht: Fristen 2025, 2027, 2028 | TabKlar',
        metaDescription:
          'E-Rechnungspflicht: Empfang seit 1.1.2025 für alle, Versand ab 2027 über 800.000 € Vorjahresumsatz, ab 2028 für alle inländischen B2B. Formate und Checkliste.',
        keywords: ['E-Rechnung Pflicht Fristen', 'E-Rechnungspflicht 2025 2027 2028', '800.000 Euro Vorjahresumsatz E-Rechnung', 'XRechnung ZUGFeRD Pflichtformat', 'E-Rechnung empfangen Pflicht'],
        excerpt: 'Seit dem 1. Januar 2025 muss jedes Unternehmen in Deutschland E-Rechnungen empfangen können. Für den Versand gelten zwei weitere Stichtage: 2027 für größere Unternehmen, 2028 für fast alle (Kleinunternehmer ausgenommen).',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Die E-Rechnungspflicht (§ 14 UStG) läuft in drei Stufen: Seit 1. Januar 2025 müssen alle inländischen Unternehmen E-Rechnungen empfangen und verarbeiten können — eine Zustimmung des Empfängers ist dafür nicht nötig. Ab 1. Januar 2027 müssen Unternehmen mit mehr als 800.000 € Umsatz im Vorjahr (also 2026) E-Rechnungen versenden, ab 1. Januar 2028 alle inländischen B2B-Unternehmen. Als E-Rechnung zählt nur ein strukturiertes Format nach EN 16931 wie XRechnung oder ZUGFeRD ab Version 2.0.1; ein reines PDF ist keine E-Rechnung.',
        sections: [
          {
            heading: 'Die drei Stichtage: Empfang 2025, Versand 2027 und 2028',
            paragraphs: [
              'Die Empfangspflicht gilt bereits: Wer in Deutschland unternehmerisch tätig ist, muss seit 2025 eine eingehende XRechnung oder ZUGFeRD-Datei entgegennehmen, lesbar machen und archivieren können. Es genügt nicht, den Lieferanten um ein PDF zu bitten — für eine echte E-Rechnung braucht er Ihre Zustimmung nicht, und Sie dürfen sie nicht allein wegen des Formats zurückweisen.',
              'Beim Versand gibt es Übergangsfristen. Bis Ende 2026 dürfen Rechnungen weiterhin auf Papier oder — mit Zustimmung des Empfängers — als sonstige elektronische Rechnung wie PDF gestellt werden. 2027 gilt das nur noch für Unternehmen mit höchstens 800.000 € Vorjahresumsatz; ab 2028 ist die strukturierte E-Rechnung für alle inländischen B2B-Umsätze Pflicht — außer für Kleinunternehmer nach § 19 UStG, die nach § 34a UStDV dauerhaft als sonstige Rechnung (Papier oder PDF) ausstellen dürfen, E-Rechnungen aber empfangen können müssen.',
            ],
            bullets: [
              'Maßgeblich für 2027 ist der Gesamtumsatz des Vorjahres 2026, nicht die Unternehmensgröße oder Mitarbeiterzahl.',
              'Eine zentrale Melde- oder Versandplattform gibt es in Deutschland nicht; der Versandweg (z. B. E-Mail) wird mit dem Kunden vereinbart.',
              'Für Rechnungen an öffentliche Auftraggeber gelten zusätzlich deren Vorgaben, etwa Leitweg-ID (BT-10) und Einreichungsportale.',
            ],
          },
          {
            heading: 'Was als E-Rechnung zählt — und was nicht',
            paragraphs: [
              'Eine E-Rechnung ist ein strukturierter Datensatz nach der europäischen Norm EN 16931, den Software ohne Abtippen weiterverarbeiten kann. In Deutschland sind dafür vor allem zwei Formate üblich: die reine XML-Datei XRechnung (in den Syntaxen UBL oder CII) und das Hybridformat ZUGFeRD ab Version 2.0.1, bei dem die XML-Daten in ein PDF eingebettet sind. Bei ZUGFeRD sind die Profile EN 16931 (COMFORT), EXTENDED und XRECHNUNG zulässig; die Profile MINIMUM und BASIC-WL erfüllen die Anforderungen nicht.',
              'Ein reines PDF — auch per E-Mail versandt und auch mit allen Pflichtangaben — ist nur eine sonstige elektronische Rechnung und erfüllt die Pflicht ab 2027 beziehungsweise 2028 nicht. Bei einer hybriden ZUGFeRD-Datei ist umgekehrt der eingebettete XML-Teil die maßgebliche Rechnung, nicht das sichtbare PDF-Bild. Prüfen Sie im Zweifel, ob die Datei wirklich XML enthält:',
            ],
            codeExample: {
              label: 'Woran Sie echte E-Rechnungen erkennen: XML-Datei oder eingebettete XML im PDF',
              code: `rechnung.xml            <!-- XRechnung (UBL oder CII), reines XML -->
rechnung.pdf            <!-- ZUGFeRD: PDF mit eingebetteter Datei -->
  └─ factur-x.xml       <!-- eingebetteter XML-Teil = die Rechnung -->
  └─ xrechnung.xml      <!-- alternativer Name im Profil XRECHNUNG -->

Nur ein PDF ohne eingebettete XML = keine E-Rechnung.`,
            },
            bullets: [
              'Andere EN-16931-Formate sind zulässig, wenn sie die Norm vollständig erfüllen; XRechnung ist der deutsche Standardfall.',
              'EDI-Verfahren dürfen übergangsweise bis Ende 2027 genutzt werden, wenn sich die Pflichtangaben korrekt in ein EN-16931-Format überführen lassen.',
            ],
          },
          {
            heading: 'Wen die Pflicht betrifft — und wen nicht',
            paragraphs: [
              'Die Pflicht gilt für Umsätze zwischen inländischen Unternehmen (B2B), wenn Leistender und Empfänger in Deutschland ansässig sind und es sich um einen steuerbaren Umsatz handelt. Rechnungen an Privatkunden (B2C) und grenzüberschreitende Rechnungen fallen nicht darunter; für Letztere bereitet die EU mit ViDA eigene Regeln vor.',
              'Ausgenommen sind außerdem Umsätze von Kleinunternehmern nach § 19 UStG (§ 34a UStDV: immer sonstige Rechnung erlaubt, Empfangspflicht bleibt), Kleinbetragsrechnungen bis 250 € und Fahrausweise, die weiterhin als sonstige Rechnung ausgestellt werden dürfen, sowie bestimmte steuerfreie Umsätze nach § 4 Nr. 8 bis 29 UStG. Die Empfangspflicht ist davon unberührt: Auch wer selbst nur Kleinbetragsrechnungen schreibt, muss eingehende E-Rechnungen verarbeiten können.',
            ],
          },
          {
            heading: 'Checkliste: Empfang und Versand rechtzeitig vorbereiten',
            paragraphs: [
              'Die meisten Probleme entstehen nicht an den Stichtagen selbst, sondern an fehlenden Stammdaten und ungeprüften Exporten. Wer Empfang und Versand einmal sauber einrichtet und mit einer Testdatei prüft, ist für 2027 und 2028 gerüstet — unabhängig davon, welche der beiden Fristen für das eigene Unternehmen gilt.',
            ],
            bullets: [
              'Empfang klären: E-Mail-Postfach oder Portal für Eingangsrechnungen festlegen und Lieferanten die Adresse mitteilen.',
              'Software prüfen: Kann das Rechnungsprogramm XRechnung oder ZUGFeRD (ab 2.0.1, passendes Profil) erzeugen und eingehende Dateien anzeigen?',
              'Stammdaten vervollständigen: USt-IdNr., vollständige Anschriften und bei öffentlichen Kunden die Leitweg-ID hinterlegen.',
              'Testdatei erzeugen und lokal validieren, bevor die erste echte Rechnung an einen Kunden geht.',
              'Archivierung regeln: Die strukturierte Originaldatei GoBD-konform aufbewahren, nicht nur einen Ausdruck oder Screenshot.',
              'Mit Kunden und Lieferanten Format und Versandweg vereinbaren, statt auf die erste abgelehnte Rechnung zu warten.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'E-Rechnungspflicht: Fristen im Überblick',
          headers: ['Zeitpunkt', 'Pflicht', 'Für wen'],
          rows: [
            ['Seit 1.1.2025', 'E-Rechnungen empfangen und verarbeiten können', 'Alle inländischen Unternehmen'],
            ['Bis 31.12.2026', 'Übergang: Papier oder sonstige elektronische Rechnung mit Zustimmung erlaubt', 'Alle Unternehmen beim Versand'],
            ['Ab 1.1.2027', 'E-Rechnungen versenden', 'Unternehmen mit > 800.000 € Umsatz im Vorjahr 2026'],
            ['Ab 1.1.2028', 'E-Rechnungen versenden', 'Alle inländischen B2B-Unternehmen'],
          ],
        },
        howToTitle: 'Test-E-Rechnung in vier Schritten prüfen',
        howToSteps: [
          { name: 'Testrechnung im eigenen Programm erzeugen', text: 'Erstellen Sie eine Beispielrechnung als XRechnung (UBL/CII) oder ZUGFeRD ab Version 2.0.1 im Profil EN 16931, EXTENDED oder XRECHNUNG.' },
          { name: 'Datei im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die XML- oder ZUGFeRD-PDF-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'Fehlerliste abarbeiten', text: 'Beheben Sie gemeldete Fehler wie fehlende Leitweg-ID (BT-10) in den Stammdaten des Programms und exportieren Sie neu.' },
          { name: 'Erst dann an Kunden versenden', text: 'Senden Sie die geprüfte Datei über den vereinbarten Weg und archivieren Sie das strukturierte Original.' },
        ],
        faqHeading: 'Häufige Fragen zur E-Rechnungspflicht',
        faqs: [
          { q: 'Muss ich als Kleinunternehmer auch E-Rechnungen versenden?', a: 'Nein. Kleinunternehmer nach § 19 UStG sind nach § 34a UStDV von der Ausstellungspflicht ausgenommen und dürfen auch nach 2028 Papier oder — mit Zustimmung — PDF als sonstige Rechnung senden. Empfangen können müssen Sie E-Rechnungen aber schon seit 2025; dafür genügt ein E-Mail-Postfach. Wechseln Sie zur Regelbesteuerung, gilt die Ausstellungspflicht ab dann.' },
          { q: 'Leistung im Dezember 2026, Rechnung erst 2027 — geht noch PDF?', a: 'Nach BMF-FAQ (Stand 30. November 2026) und BMF-Schreiben vom 3. Dezember 2026 dürfen Leistungen aus 2025/2026 noch bis 30. Juni 2027 als sonstige Rechnung (Papier oder PDF mit Zustimmung) ausgestellt und übermittelt werden. Das ist eine Verwaltungsauffassung, kein Gesetz (§ 27 Abs. 38 UStG nennt den 31. Dezember 2026) — dokumentieren Sie den Fall und fragen Sie im Zweifel Ihren Steuerberater. Für Leistungen ab 2027 gilt die Erleichterung nicht.' },
          { q: 'Reicht eine PDF-Rechnung per E-Mail aus?', a: 'Nein. Ein reines PDF ist eine sonstige elektronische Rechnung und erfüllt die Pflicht nicht — bis Ende 2026 ist es mit Zustimmung des Empfängers noch erlaubt, danach nur noch für kleinere Unternehmen bis Ende 2027. Eine ZUGFeRD-Datei ist dagegen ein PDF mit eingebetteter XML und zählt als E-Rechnung.' },
          { q: 'Brauche ich Peppol oder ein staatliches Portal?', a: 'Nein, Deutschland hat keine zentrale Plattform und keine Meldepflicht. Der Versandweg wird mit dem Empfänger vereinbart, E-Mail ist üblich. Nur öffentliche Auftraggeber können Portale und eine Leitweg-ID vorgeben; Peppol ist ein freiwilliger zusätzlicher Kanal.' },
          { q: 'Was passiert, wenn eine E-Rechnung fehlerhaft ist?', a: 'Eine Rechnung, die die Format- oder Inhaltsanforderungen nicht erfüllt, gilt umsatzsteuerlich nicht als ordnungsgemäße Rechnung; der Vorsteuerabzug des Empfängers kann gefährdet sein. Korrigieren Sie die Stammdaten, stellen Sie die Rechnung neu aus und prüfen Sie die Datei vorher lokal auf Fehler.' },
          { q: 'Der Validator sagt „gültig“ — darf ich die Rechnung einfach zahlen?', a: 'Nein, „gültig“ heißt nur: Format und Geschäftsregeln (EN 16931 / BR-DE) sind eingehalten. Ob Leistung, Betrag, Steuersatz und Zahlungsziel inhaltlich stimmen, ob die USt-IdNr. wirklich vergeben ist und ob dieselbe Rechnung schon einmal eingegangen ist, prüft kein Validator — das bleibt Ihre inhaltliche Prüfung vor der Zahlung. Umgekehrt ist ein Formatfehler kein Beweis, dass die Leistung nicht erbracht wurde; lassen Sie die Datei korrigiert neu ausstellen.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'FAQ zur E-Rechnung und BMF-Schreiben zur Einführung der obligatorischen E-Rechnung vom 15.10.2024', source: 'Bundesministerium der Finanzen (BMF)', year: '2024', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'Fristen, Übergangsregeln und zulässige Formate aus Sicht der Finanzverwaltung.' },
          { title: '§ 14 UStG – Ausstellung von Rechnungen', source: 'gesetze-im-internet.de (Bundesministerium der Justiz)', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html', note: 'Gesetzliche Definition der E-Rechnung und der sonstigen Rechnung.' },
          { title: 'Standard XRechnung und EN 16931 in Deutschland', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Deutscher Standard XRechnung (UBL/CII) und seine Geschäftsregeln.' },
        ],
      },
      'en-GB': {
        title: 'Germany E-Invoice Mandate: The 2025, 2027 and 2028 Deadlines Explained',
        seoTitle: 'Germany E-Invoice Mandate Deadlines 2025–2028 | TabKlar',
        metaDescription:
          'Germany e-invoice mandate: receiving since 2025 for all, issuing from 2027 above €800k prior-year turnover, from 2028 for all domestic B2B. Formats, checklist.',
        keywords: ['Germany e-invoice mandate deadlines', 'E-Rechnung Pflicht 2025 2027 2028', '800000 euro turnover e-invoice Germany', 'XRechnung ZUGFeRD mandatory format', 'receive e-invoices Germany obligation'],
        excerpt: 'Since 1 January 2025 every business in Germany must be able to receive e-invoices. Two more deadlines follow for issuing them: 2027 for larger businesses, 2028 for almost everyone (small businesses exempt).',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Germany’s e-invoice mandate (§ 14 UStG, the VAT Act) runs in three stages: since 1 January 2025 all domestic businesses must be able to receive and process e-invoices, and the recipient’s consent is not required. From 1 January 2027, businesses with more than €800,000 turnover in the previous year (2026) must issue e-invoices; from 1 January 2028 this applies to all domestic B2B businesses. Only a structured EN 16931 format such as XRechnung or ZUGFeRD from version 2.0.1 counts — a plain PDF is not an e-invoice.',
        sections: [
          {
            heading: 'The Three Deadlines: Receiving 2025, Issuing 2027 and 2028',
            paragraphs: [
              'The receiving obligation already applies: any business operating in Germany must since 2025 accept an incoming XRechnung or ZUGFeRD file, make it readable and archive it. Asking the supplier for a PDF instead is not enough — a genuine e-invoice needs no consent from you, and you may not reject it just because of its format.',
              'Issuing has transition periods. Until the end of 2026, paper invoices or — with the recipient’s consent — other electronic invoices such as PDFs remain allowed. In 2027 that only holds for businesses with at most €800,000 prior-year turnover; from 2028 the structured e-invoice is mandatory for all domestic B2B supplies — except small businesses under § 19 UStG, who may permanently issue other invoices (paper or PDF) under § 34a UStDV but must still be able to receive e-invoices.',
            ],
            bullets: [
              'What matters for 2027 is total turnover in the previous year 2026, not company size or headcount.',
              'Germany has no central reporting or sending platform; the transmission channel (for example email) is agreed with the customer.',
              'Public-sector customers add their own requirements, such as the Leitweg-ID routing ID (BT-10) and submission portals.',
            ],
          },
          {
            heading: 'What Counts as an E-Invoice — and What Does Not',
            paragraphs: [
              'An e-invoice is a structured data record under the European standard EN 16931 that software can process without retyping. Two formats dominate in Germany: XRechnung, a pure XML file in UBL or CII syntax, and the hybrid ZUGFeRD from version 2.0.1, which embeds the XML data inside a PDF. For ZUGFeRD the EN 16931 (COMFORT), EXTENDED and XRECHNUNG profiles are permitted; the MINIMUM and BASIC-WL profiles do not meet the requirements.',
              'A plain PDF — even sent by email and even with all mandatory details — is only an “other electronic invoice” and does not satisfy the mandate from 2027 or 2028. With a hybrid ZUGFeRD file, conversely, the embedded XML part is the authoritative invoice, not the visible PDF page. If in doubt, check whether the file really contains XML:',
            ],
            codeExample: {
              label: 'How to recognise a real e-invoice: XML file or XML embedded in the PDF',
              code: `invoice.xml             <!-- XRechnung (UBL or CII), pure XML -->
invoice.pdf             <!-- ZUGFeRD: PDF with an embedded file -->
  └─ factur-x.xml       <!-- embedded XML part = the invoice -->
  └─ xrechnung.xml      <!-- alternative name in the XRECHNUNG profile -->

A PDF without embedded XML = not an e-invoice.`,
            },
            bullets: [
              'Other EN 16931 formats are allowed if they fully meet the standard; XRechnung is the German default case.',
              'EDI procedures may be used transitionally until the end of 2027 if the mandatory data can be correctly converted into an EN 16931 format.',
            ],
          },
          {
            heading: 'Who Is Covered — and Who Is Not',
            paragraphs: [
              'The mandate covers supplies between domestic businesses (B2B) where both supplier and recipient are established in Germany and the supply is taxable. Invoices to private consumers (B2C) and cross-border invoices are outside its scope; the EU is preparing separate rules for the latter under ViDA.',
              'Also exempt are supplies by small businesses under § 19 UStG (§ 34a UStDV: other invoices always allowed, receiving duty remains), small-amount invoices up to €250 and transport tickets, which may still be issued as other invoices, plus certain VAT-exempt supplies under § 4 nos. 8 to 29 UStG. The receiving obligation is unaffected: even if you only issue small-amount invoices yourself, you must be able to process incoming e-invoices.',
            ],
          },
          {
            heading: 'Checklist: Prepare Receiving and Issuing in Good Time',
            paragraphs: [
              'Most problems do not arise on the deadline dates themselves but from missing master data and untested exports. Set up receiving and issuing once, prove it with a test file, and you are ready for 2027 and 2028 — whichever of the two deadlines applies to your business.',
            ],
            bullets: [
              'Set up receiving: define an email inbox or portal for incoming invoices and tell your suppliers the address.',
              'Check your software: can it create XRechnung or ZUGFeRD (from 2.0.1, correct profile) and display incoming files?',
              'Complete master data: VAT ID, full addresses, and the Leitweg-ID for public-sector customers.',
              'Generate a test file and validate it locally before the first real invoice goes to a customer.',
              'Fix archiving: keep the structured original file in a GoBD-compliant archive, not just a printout or screenshot.',
              'Agree format and channel with customers and suppliers instead of waiting for the first rejected invoice.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Germany e-invoice mandate: deadlines at a glance',
          headers: ['From', 'Obligation', 'Who'],
          rows: [
            ['Since 1 Jan 2025', 'Be able to receive and process e-invoices', 'All domestic businesses'],
            ['Until 31 Dec 2026', 'Transition: paper or other electronic invoice with consent allowed', 'All businesses when issuing'],
            ['From 1 Jan 2027', 'Issue e-invoices', 'Businesses with > €800,000 turnover in prior year 2026'],
            ['From 1 Jan 2028', 'Issue e-invoices', 'All domestic B2B businesses'],
          ],
        },
        howToTitle: 'Check a Test E-Invoice in Four Steps',
        howToSteps: [
          { name: 'Create a test invoice in your software', text: 'Generate a sample invoice as XRechnung (UBL/CII) or ZUGFeRD from version 2.0.1 in the EN 16931, EXTENDED or XRECHNUNG profile.' },
          { name: 'Open the file in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select the XML or ZUGFeRD PDF file; validation runs locally in your browser with no upload.' },
          { name: 'Work through the findings list', text: 'Fix reported errors such as a missing Leitweg-ID (BT-10) in your software master data and export again.' },
          { name: 'Only then send it to customers', text: 'Send the validated file through the agreed channel and archive the structured original.' },
        ],
        faqHeading: 'Frequently Asked Questions on the E-Invoice Mandate',
        faqs: [
          { q: 'Do small businesses (Kleinunternehmer) also have to issue e-invoices?', a: 'No. Small businesses under § 19 UStG are exempt from the issuing obligation under § 34a UStDV and may keep sending paper or — with consent — PDF as other invoices even after 2028. Receiving e-invoices has been mandatory since 2025, though; an email inbox is enough. If you switch to standard VAT taxation, the issuing obligation applies from then on.' },
          { q: 'Supply in December 2026, invoice in 2027 — is PDF still allowed?', a: 'Under the BMF FAQ (as of 30 November 2026) and the BMF letter of 3 December 2026, supplies from 2025/2026 may still be issued and transmitted as other invoices (paper, or PDF with consent) until 30 June 2027. That is an administrative position, not statute (§ 27(38) UStG still says 31 December 2026) — document the case and ask your tax adviser if in doubt. The relief does not cover supplies from 2027.' },
          { q: 'Is a PDF invoice sent by email enough?', a: 'No. A plain PDF is an “other electronic invoice” and does not meet the mandate — it stays allowed with the recipient’s consent until the end of 2026, and for smaller businesses until the end of 2027. A ZUGFeRD file, by contrast, is a PDF with embedded XML and does count as an e-invoice.' },
          { q: 'Do I need Peppol or a government portal?', a: 'No. Germany has no central platform and no reporting obligation. The channel is agreed with the recipient, and email is common. Only public-sector customers may prescribe portals and a Leitweg-ID; Peppol is an optional extra channel.' },
          { q: 'What happens if an e-invoice is faulty?', a: 'An invoice that fails the format or content requirements is not a proper invoice for VAT purposes, which can put the recipient’s input VAT deduction at risk. Fix the master data, reissue the invoice, and validate the file locally for errors beforehand.' },
          { q: 'The validator says “valid” — can I just pay the invoice?', a: 'No. “Valid” only means the format and business rules (EN 16931 / BR-DE) pass. Whether the supply, amount, tax rate and payment terms are actually correct, whether the VAT ID was really issued, and whether the same invoice already arrived are content checks no validator performs — they stay yours before payment. Conversely, a format error does not prove the supply never happened; ask for a corrected reissue.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'E-invoice FAQ and BMF guidance on introducing the mandatory e-invoice, 15 Oct 2024', source: 'German Federal Ministry of Finance (BMF)', year: '2024', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'Deadlines, transition rules and permitted formats from the tax administration.' },
          { title: '§ 14 UStG – Issuing invoices', source: 'gesetze-im-internet.de (Federal Ministry of Justice)', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html', note: 'Statutory definition of an e-invoice versus other invoices.' },
          { title: 'XRechnung standard and EN 16931 in Germany', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'The German XRechnung standard (UBL/CII) and its business rules.' },
        ],
      },
    },
  },
];
