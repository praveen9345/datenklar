import type { GuideArticle } from './articles';

// Weekly deep-research article, 1 Jan 2027: the issuing mandate is live
// since today for >800k prior-year turnover. The open question in January
// is not the date but the threshold arithmetic: Gesamtumsatz 2026 per
// § 19 UStG definition, whole business, VAT group (Organschaft) whole
// group per BMF letter 15.10.2024 Rn. 64, exactly 800k keeps transition.
export const WEEKLY_ARTICLE_20270101: readonly GuideArticle[] = [
  {
    id: 'e-rechnung-800000-grenze-gesamtumsatz-2026',
    category: 'einvoice',
    slugs: {
      'de-DE': 'e-rechnung-800000-euro-grenze-gesamtumsatz-berechnen',
      'en-GB': 'germany-e-invoice-800000-euro-threshold-total-turnover',
    },
    publishedIso: '2027-01-01',
    updatedIso: '2027-01-01',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT10M',
    relatedIds: ['e-rechnung-pflicht-fristen', 'check-xrechnung-locally', 'xrechnung-oeffnen-anzeigen'],
    locales: {
      'de-DE': {
        title: 'E-Rechnung 2027: Die 800.000-Euro-Grenze richtig berechnen — Gesamtumsatz 2026, Organschaft, genau 800.000',
        seoTitle: '800.000-Euro-Grenze E-Rechnung berechnen | TabKlar',
        metaDescription:
          'Seit 1.1.2027 entscheidet der Gesamtumsatz 2026, ob Sie E-Rechnungen ausstellen müssen. Was zählt, was nicht, Organschaft, genau 800.000 € — mit Beispiel.',
        keywords: ['800.000 Euro Grenze E-Rechnung berechnen', 'Gesamtumsatz 2026 E-Rechnungspflicht', 'E-Rechnung 2027 wer muss ausstellen', 'Organschaft Gesamtumsatz E-Rechnung', 'genau 800000 Euro E-Rechnung Übergang'],
        excerpt: 'Seit heute gilt die Versandpflicht für die Großen. Ob Sie dazugehören, steht nicht in der BWA und nicht im Gewinn — sondern im Gesamtumsatz 2026 nach § 19 UStG.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Seit 1. Januar 2027 müssen Unternehmen für inländische B2B-Leistungen E-Rechnungen ausstellen, wenn ihr Gesamtumsatz im Jahr 2026 mehr als 800.000 € betragen hat (§ 27 Abs. 38 UStG). Maßgeblich ist der Gesamtumsatz im Sinne des § 19 UStG: steuerbare Umsätze ohne Umsatzsteuer, berechnet nach vereinnahmten Entgelten — also was Kunden 2026 tatsächlich bezahlt haben, nicht was fakturiert wurde. Es zählt der Umsatz des ganzen Unternehmens inklusive Privatkunden und aller Betriebe/Kanäle, nicht nur B2B und nicht der Gewinn. Bei einer umsatzsteuerlichen Organschaft zählt der Umsatz des gesamten Organkreises (BMF-Schreiben 15.10.2024, Rn. 64). Genau 800.000 € bleibt unter der Pflicht: Die Übergangsregel verlangt „nicht mehr als“ 800.000 €, erst darüber greift die Pflicht für 2027; ab 2028 müssen fast alle ausstellen. Leistungen aus 2025/2026 dürfen nach der BMF-Erleichterung vom 3. Dezember 2026 noch bis 30. Juni 2027 als sonstige Rechnung abgerechnet werden — unabhängig vom Umsatz.',
        sections: [
          {
            heading: 'Was zum Gesamtumsatz zählt — und was nicht',
            paragraphs: [
              'Der Gesamtumsatz nach § 19 UStG ist eine eigene Steuergröße, keine Zahl aus der betriebswirtschaftlichen Auswertung. Er umfasst die steuerbaren Umsätze nach § 1 Abs. 1 Nr. 1 UStG, berechnet nach vereinnahmten Entgelten: Anzahlungen zählen bei Vereinnahmung, eine im Dezember 2026 gestellte, aber erst im Januar 2027 bezahlte Rechnung zählt für die Grenze 2027 nicht mit — umgekehrt zählt eine 2025 gestellte Rechnung mit, wenn sie 2026 bezahlt wurde. Die Umsatzsteuer gehört nicht zum Entgelt; 800.000 € netto entsprechen bei durchgehend 19 % einem Brutto von 952.000 €.',
              'Nicht enthalten sind Einfuhren aus dem Drittland und innergemeinschaftliche Erwerbe sowie Umsätze, für die Sie selbst als Leistungsempfänger die Steuer schulden. Enthalten sind dagegen Umsätze, für die Ihr Kunde die Steuer schuldet (Reverse Charge, etwa Bauleistungen nach § 13b UStG). Umsatzsteuerlich hat ein Unternehmer nur ein Unternehmen: Wer zwei Betriebe mit je 500.000 € führt, liegt über der Grenze, auch wenn jeder Betrieb einzeln darunter bliebe. Bei Einzelunternehmern zählen weitere selbständige Tätigkeiten mit.',
            ],
            bullets: [
              'Zählt: alle steuerbaren Umsätze des ganzen Unternehmens, B2B und B2C, alle Kanäle und Betriebe.',
              'Zählt: vereinnahmte Entgelte 2026 (Zahlungseingang), ohne Umsatzsteuer.',
              'Zählt nicht: Gewinn, BWA-Umsatz, offene Forderungen zum 31.12.2026.',
              'Organschaft: Umsatz des gesamten Organkreises (BMF 15.10.2024, Rn. 64).',
              'Gutschriftverfahren: Es zählt der Gesamtumsatz dessen, der die Gutschrift ausstellt; stellt ein Dritter (z. B. Kanzlei) die Rechnung aus, zählt der Umsatz des Mandanten.',
            ],
          },
          {
            heading: 'Rechenbeispiel: Knapp über der Grenze, obwohl die BWA darunter liegt',
            paragraphs: [
              'Ein Händler zeigt in der BWA 2026 einen Umsatz von 780.000 €. Für die Grenze zählt aber der Zahlungseingang: Kunden haben 2026 zusätzlich 45.000 € für Rechnungen aus 2025 bezahlt, während 30.000 € aus Dezember-Rechnungen erst im Januar 2027 eingehen. Gesamtumsatz 2026 also 780.000 + 45.000 − 30.000 = 795.000 € — noch unter der Grenze, Übergang bis Ende 2027 nutzbar. Hätte derselbe Händler einen zweiten Betrieb mit 20.000 € vereinnahmten Entgelten, läge er bei 815.000 € und müsste seit heute E-Rechnungen ausstellen. Wer knapp an der Grenze liegt, sollte die Ermittlung mit dem Steuerberater abstimmen und schriftlich festhalten; dieser Ratgeber ersetzt keine Steuerberatung.',
              'Für Empfänger gilt umgekehrt: Sie können einem Lieferanten nicht ansehen, ob er 2027 schon ausstellen muss. Erhalten Sie für eine Leistung aus 2027 nur ein PDF, fragen Sie nach der E-Rechnung — musste der Aussteller eine senden, ist das PDF keine ordnungsgemäße Rechnung und der Vorsteuerabzug steht in Frage. Prüfen Sie eingehende Dateien lokal, bevor Sie buchen: Anzeigen und Validieren geht ohne Upload unter /de/werkzeug/e-rechnung-anzeigen und /de/werkzeug/e-rechnung-pruefen.',
            ],
          },
          {
            heading: 'Die drei Daten im Januar nicht verwechseln',
            paragraphs: [
              '1. Januar 2027: Versandpflicht für Unternehmen über 800.000 € Gesamtumsatz 2026 (inländische B2B-Leistungen, Ausnahmen u. a. Kleinbeträge bis 250 €, Fahrausweise, Kleinunternehmer beim Ausstellen). 4. Januar 2027: ZUGFeRD 2.6 / Factur-X 1.10 wird gültig — alte Validierungsartefakte sind dann veraltet. 30. Juni 2027: letzte sonstige Rechnung für Leistungen aus 2025/2026 nach der BMF-Erleichterung. EDI-Verfahren dürfen mit Zustimmung des Empfängers noch bis 31. Dezember 2027 weiterlaufen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Grenze prüfen: Fall und Ergebnis für Leistungen aus 2027',
          headers: ['Gesamtumsatz 2026', 'Ergebnis 2027', 'Ab 2028'],
          rows: [
            ['Über 800.000 €', 'E-Rechnung ausstellen (inländisch B2B)', 'E-Rechnung'],
            ['Genau 800.000 €', 'Übergang nutzbar: Papier/PDF mit Zustimmung', 'E-Rechnung'],
            ['Unter 800.000 €', 'Übergang nutzbar bis 31.12.2027', 'E-Rechnung'],
            ['Organschaft, Gruppe über 800.000 €', 'E-Rechnung ausstellen', 'E-Rechnung'],
            ['Kleinunternehmer (§ 19 UStG)', 'Darf sonstige Rechnung ausstellen, muss empfangen', 'Wie 2027'],
            ['Leistung aus 2025/2026', 'Sonstige Rechnung bis 30.6.2027 möglich', '—'],
          ],
        },
        howToTitle: 'Gesamtumsatz 2026 in vier Schritten ermitteln',
        howToSteps: [
          { name: 'Zahlungseingänge 2026', text: 'Alle 2026 vereinnahmten Entgelte ohne Umsatzsteuer aus der Buchhaltung ziehen, inklusive B2C und aller Betriebe/Kanäle.' },
          { name: 'Korrekturen', text: 'Einfuhren, innergemeinschaftliche Erwerbe und Reverse-Charge-Eingänge herausrechnen; Reverse-Charge-Ausgänge bleiben drin.' },
          { name: 'Organschaft prüfen', text: 'Bei Organschaft den Umsatz des gesamten Organkreises ansetzen (BMF 15.10.2024, Rn. 64).' },
          { name: 'Ergebnis festhalten', text: 'Über 800.000 €: ab sofort E-Rechnungen ausstellen und eingehende Dateien lokal prüfen (/de/werkzeug/e-rechnung-pruefen). Knapp an der Grenze: Ermittlung mit Steuerberater schriftlich festhalten.' },
        ],
        faqHeading: 'Häufige Fragen zur 800.000-Euro-Grenze',
        faqs: [
          { q: 'Zählt der Umsatz mit Privatkunden für die Grenze mit?', a: 'Ja. Maßgeblich ist der Gesamtumsatz des ganzen Unternehmens nach § 19 UStG, inklusive B2C. Die Pflicht selbst gilt nur für Rechnungen an inländische Unternehmen.' },
          { q: 'Mein Gesamtumsatz 2026 liegt genau bei 800.000 €. Muss ich ausstellen?', a: 'Nein, nicht für Leistungen aus 2027. Die Übergangsregel gilt bei „nicht mehr als“ 800.000 €; erst darüber greift die Pflicht. Ab 2028 müssen fast alle ausstellen.' },
          { q: 'Zählt eine Dezember-Rechnung, die erst im Januar bezahlt wurde?', a: 'Für die Grenze 2027 nicht: Berechnet wird nach vereinnahmten Entgelten, also Zahlungseingang 2026. Umgekehrt zählen 2026 bezahlte Rechnungen aus 2025 mit.' },
          { q: 'Wir sind eine Organschaft. Wessen Umsatz zählt?', a: 'Der Umsatz des gesamten Organkreises (BMF-Schreiben 15.10.2024, Rn. 64), nicht nur der einzelnen Gesellschaft.' },
          { q: 'Lieferant schickt 2027 nur ein PDF. Darf ich die Vorsteuer ziehen?', a: 'Musste der Aussteller eine E-Rechnung senden, ist ein reines PDF keine ordnungsgemäße Rechnung und der Vorsteuerabzug steht in Frage. Fordern Sie die E-Rechnung an und prüfen Sie die Datei lokal unter /de/werkzeug/e-rechnung-pruefen, bevor Sie buchen.' },
        ],
        referencesHeading: 'Quellen',
        references: [
          { title: 'FAQ zur E-Rechnung', source: 'Bundesministerium der Finanzen', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'BMF-FAQ: Empfang, Übergangsregeln, Erleichterung für Leistungen 2025/2026 bis 30.6.2027.' },
          { title: '§ 14 UStG — Ausstellung von Rechnungen', source: 'gesetze-im-internet.de', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html', note: 'Gesetzestext; Übergangsregel § 27 Abs. 38 UStG, Gesamtumsatz-Definition § 19 UStG.' },
        ],
      },
      'en-GB': {
        title: 'Germany e-invoicing 2027: calculating the €800,000 threshold — 2026 total turnover, VAT groups, exactly €800,000',
        seoTitle: '€800,000 E-Invoice Threshold Germany | TabKlar',
        metaDescription:
          'Since 1 Jan 2027 your 2026 total turnover decides whether you must issue e-invoices in Germany. What counts, VAT groups, exactly €800,000 — with an example.',
        keywords: ['800000 euro threshold e-invoice Germany', 'total turnover 2026 e-invoicing obligation', 'who must issue e-invoices Germany 2027', 'VAT group Organschaft e-invoice threshold', 'exactly 800000 e-invoice transition'],
        excerpt: 'The issuing mandate for larger businesses is live since today. Whether you are one of them is not in your profit figure — it is in your 2026 total turnover under § 19 UStG.',
        directAnswerHeading: 'Short answer',
        directAnswer:
          'Since 1 January 2027, businesses must issue e-invoices for domestic B2B supplies in Germany if their total turnover (Gesamtumsatz) in 2026 exceeded €800,000 (§ 27(38) UStG). The measure is total turnover as defined in § 19 UStG: taxable supplies excluding VAT, calculated on payments actually received — what customers paid in 2026, not what was invoiced. The whole business counts, including private customers and every branch or channel, not only B2B and not profit. For a VAT group (Organschaft) the whole group’s turnover counts (BMF letter of 15 Oct 2024, para. 64). Exactly €800,000 stays outside the duty: the transition covers “no more than” €800,000, so only above that does the 2027 duty bite; from 2028 almost all must issue. Supplies from 2025/2026 may still be billed as an “other invoice” until 30 June 2027 under the BMF relief of 3 December 2026, regardless of turnover.',
        sections: [
          {
            heading: 'What counts towards total turnover — and what does not',
            paragraphs: [
              'Total turnover under § 19 UStG is its own tax measure, not a management-accounts figure. It covers taxable supplies under § 1(1) no. 1 UStG on a cash-received basis: advance payments count when received, a December 2026 invoice paid in January 2027 does not count for the 2027 threshold, and a 2025 invoice paid in 2026 does. VAT is not part of the consideration; €800,000 net equals €952,000 gross at a flat 19%.',
              'Excluded are imports from third countries, intra-EU acquisitions, and supplies where you as recipient owe the VAT. Included are supplies where your customer owes the VAT (reverse charge, e.g. construction under § 13b UStG). For VAT purposes an entrepreneur has only one business: two branches at €500,000 each are above the threshold even though each alone is below it, and a sole trader’s other self-employed activities count too.',
            ],
            bullets: [
              'Counts: all taxable supplies of the whole business, B2B and B2C, every channel and branch.',
              'Counts: payments received in 2026, excluding VAT.',
              'Does not count: profit, management-accounts revenue, receivables open at 31 Dec 2026.',
              'VAT group: the whole group’s turnover (BMF 15 Oct 2024, para. 64).',
              'Self-billing: the turnover of whoever issues the self-billed invoice; if a third party (e.g. an accounting firm) issues, the client’s turnover counts.',
            ],
          },
          {
            heading: 'Worked example: above the threshold although the accounts say otherwise',
            paragraphs: [
              'A trader’s management accounts show 2026 revenue of €780,000. On a cash basis, customers also paid €45,000 in 2026 for 2025 invoices, while €30,000 of December invoices arrives only in January 2027. Total turnover 2026 is therefore €780,000 + €45,000 − €30,000 = €795,000 — still below the threshold, transition usable through 2027. With a second branch taking €20,000 in 2026 payments, the same trader would be at €815,000 and would have to issue e-invoices since today. If you are close to the line, agree the calculation with your tax adviser and record it in writing; this guide is not tax advice.',
              'For recipients the mirror image applies: you cannot tell whether a supplier must already issue in 2027. If you receive only a PDF for a 2027 supply, ask for the e-invoice — if the issuer had to send one, the PDF is not a proper invoice and your input VAT deduction is at risk. Check incoming files locally before booking: viewing and validating without upload works at /en/tool/e-invoice-viewer and /en/tool/e-invoice-validator.',
            ],
          },
          {
            heading: 'Do not confuse the three January dates',
            paragraphs: [
              '1 January 2027: issuing duty for businesses above €800,000 total turnover in 2026 (domestic B2B supplies; exceptions include small amounts up to €250, travel tickets, and small businesses issuing). 4 January 2027: ZUGFeRD 2.6 / Factur-X 1.10 becomes valid, so old validation artefacts are outdated. 30 June 2027: last “other invoice” for 2025/2026 supplies under the BMF relief. EDI procedures may continue with the recipient’s consent until 31 December 2027.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Threshold check: case and result for 2027 supplies',
          headers: ['Total turnover 2026', 'Result in 2027', 'From 2028'],
          rows: [
            ['Above €800,000', 'Issue e-invoices (domestic B2B)', 'E-invoice'],
            ['Exactly €800,000', 'Transition usable: paper/PDF with consent', 'E-invoice'],
            ['Below €800,000', 'Transition usable until 31 Dec 2027', 'E-invoice'],
            ['VAT group above €800,000', 'Issue e-invoices', 'E-invoice'],
            ['Small business (§ 19 UStG)', 'May issue other invoices, must receive', 'As 2027'],
            ['Supply from 2025/2026', 'Other invoice possible until 30 June 2027', '—'],
          ],
        },
        howToTitle: 'Work out 2026 total turnover in four steps',
        howToSteps: [
          { name: 'Payments received in 2026', text: 'Pull all 2026 payments received excluding VAT from your bookkeeping, including B2C and every branch/channel.' },
          { name: 'Adjustments', text: 'Remove imports, intra-EU acquisitions and reverse-charge purchases; reverse-charge sales stay in.' },
          { name: 'Check VAT group', text: 'For a VAT group use the whole group’s turnover (BMF 15 Oct 2024, para. 64).' },
          { name: 'Record the result', text: 'Above €800,000: issue e-invoices now and check incoming files locally (/en/tool/e-invoice-validator). Close to the line: record the calculation with your tax adviser in writing.' },
        ],
        faqHeading: 'Frequently asked questions on the €800,000 threshold',
        faqs: [
          { q: 'Does turnover with private customers count?', a: 'Yes. The measure is the whole business’s total turnover under § 19 UStG, including B2C. The duty itself only covers invoices to domestic businesses.' },
          { q: 'My 2026 total turnover is exactly €800,000. Must I issue?', a: 'No, not for 2027 supplies. The transition covers “no more than” €800,000; only above that does the duty bite. From 2028 almost all must issue.' },
          { q: 'Does a December invoice paid in January count?', a: 'Not for the 2027 threshold: the basis is payments received in 2026. Conversely, 2025 invoices paid in 2026 do count.' },
          { q: 'We are a VAT group. Whose turnover counts?', a: 'The whole group’s turnover (BMF letter of 15 Oct 2024, para. 64), not the individual company’s.' },
          { q: 'A supplier sends only a PDF in 2027. Can I deduct input VAT?', a: 'If the issuer had to send an e-invoice, a plain PDF is not a proper invoice and the deduction is at risk. Request the e-invoice and check the file locally at /en/tool/e-invoice-validator before booking.' },
        ],
        referencesHeading: 'Sources',
        references: [
          { title: 'E-invoicing FAQ (German)', source: 'Federal Ministry of Finance (BMF)', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'BMF FAQ: receiving duty, transitions, relief for 2025/2026 supplies until 30 June 2027.' },
          { title: '§ 14 UStG — issuing invoices (German)', source: 'gesetze-im-internet.de', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html', note: 'Statute text; transition in § 27(38) UStG, total-turnover definition in § 19 UStG.' },
        ],
      },
    },
  },
];
