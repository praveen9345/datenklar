import type { GuideArticle } from './articles';

export const KEYWORD_GUIDE_ZUGFERD_ARTICLES: readonly GuideArticle[] = [
  {
    id: 'zugferd-pdf-pruefen',
    category: 'einvoice',
    slugs: {
      'de-DE': 'zugferd-pdf-pruefen-eingebettete-xml-validieren',
      'en-GB': 'validate-zugferd-factur-x-pdf-embedded-xml',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: [
      'check-xrechnung-locally',
      'security-zugferd-pdf-xxe-triage',
      'batch-check-received-einvoices-gdpr',
    ],
    locales: {
      'de-DE': {
        title: 'ZUGFeRD-PDF prüfen: Eingebettete factur-x.xml extrahieren und validieren',
        seoTitle: 'ZUGFeRD-PDF prüfen: factur-x.xml validieren | TabKlar',
        metaDescription:
          'ZUGFeRD- oder Factur-X-PDF lokal prüfen: eingebettete factur-x.xml extrahieren, Profil erkennen und Fehler ohne Upload finden.',
        keywords: [
          'ZUGFeRD PDF prüfen',
          'Factur-X PDF validieren',
          'factur-x.xml eingebettet extrahieren',
          'ZUGFeRD MINIMUM BASIC-WL E-Rechnung',
          'Sichtbeleg XML Abweichung ZUGFeRD',
        ],
        excerpt:
          'So prüfen Sie Profil, Regeln und Abweichungen zum sichtbaren Beleg — lokal im Browser, auch im Stapel.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Geprüft wird die eingebettete CII-XML (factur-x.xml) aus dem PDF/A-3, validiert gegen EN 16931 bzw. XRechnung — nicht der sichtbare Text per OCR. TabKlar extrahiert sie lokal im Browser, ohne Upload. MINIMUM und BASIC-WL sind in Deutschland keine gültige E-Rechnung.',
        sections: [
          {
            heading: 'Hybridformat: Sichtbeleg plus eingebettete XML',
            paragraphs: [
              'ZUGFeRD (in Frankreich Factur-X) verbindet die lesbare PDF-Seite mit einer strukturierten UN/CEFACT-CII-XML als Dateianhang im PDF/A-3. Aktuell heißt er factur-x.xml; ältere Dateien nutzen zugferd-invoice.xml, manche Erzeuger xrechnung.xml. Entscheidend ist der Anhang mit dem Rechnungsdatensatz.',
              'TabKlar sucht lokal nach diesen Anhangsnamen, liest nur die gewählte XML und prüft sie wie eine reine XML-Rechnung: Sicherheitstor, Syntax, Profilkennung (BT-24) und Geschäftsregeln. Ein PDF ohne eingebettete Rechnungs-XML wird klar abgelehnt, statt Seitentext zu raten; passwortgeschützte, beschädigte oder über 5 MB große Dateien ebenfalls.',
            ],
            bullets: [
              'Kein Upload: IBANs und Beträge verlassen den Browser nicht.',
              'Kein OCR: Geprüft wird der strukturierte Datensatz, nicht die gedruckte Seite.',
              'Fail-closed: Fehlt die XML oder ist sie nicht lesbar, lautet das Ergebnis Fehler — niemals „gültig“.',
            ],
          },
          {
            heading: 'Profile: MINIMUM und BASIC-WL sind keine E-Rechnung in Deutschland',
            paragraphs: [
              'MINIMUM enthält nur wenige Kopfdaten, BASIC-WL („without lines“) keine Rechnungspositionen. Beide erfüllen die EN 16931 nicht vollständig und gelten in Deutschland nicht als E-Rechnung — allenfalls als sonstige Rechnung im PDF. Infrage kommen erst Profile mit vollständigem EN-16931-Kern (EN 16931 oder XRECHNUNG), und nur bei fehlerfreier Prüfung.',
              'Das beanspruchte Profil steht in der Kennung BT-24 der XML, nicht im Dateinamen. TabKlar erkennt die EN-16931- und XRechnung-3.0-Kennung und prüft mit dem passenden Regelwerk. Andere Kennungen — etwa MINIMUM oder BASIC-WL — werden als nicht unterstütztes Profil gemeldet statt als gültig markiert. Fordern Sie dann ein EN-16931- oder XRechnung-Profil an.',
            ],
            codeExample: {
              label: 'BT-24: Profilkennung in der eingebetteten CII-XML',
              code: `<ram:GuidelineSpecifiedDocumentContextParameter>
  <!-- EN 16931: als E-Rechnung prüfbar -->
  <ram:ID>urn:cen.eu:en16931:2017</ram:ID>
  <!-- MINIMUM / BASIC-WL wären dagegen:
       urn:factur-x.eu:1p0:minimum
       urn:factur-x.eu:1p0:basicwl -->
</ram:GuidelineSpecifiedDocumentContextParameter>`,
            },
          },
          {
            heading: 'Sichtbeleg gegen XML: Abweichungen sind ein Reklamationsgrund',
            paragraphs: [
              'Seite und XML werden getrennt erzeugt und können auseinanderlaufen: Die Seite zeigt 1.190,00 € und eine alte IBAN, die XML 1.129,00 € und die neue Bankverbindung. Verarbeitet wird der strukturierte Datensatz, doch gebucht und gezahlt werden darf nicht widersprüchlich. Abweichungen bei Betrag, Steuer, Fälligkeit, Nummer oder Zahlungsdaten sind ein Reklamationsgrund — fordern Sie eine korrigierte Fassung an, statt eine Version selbst zu ändern.',
              'Ehrliche Grenze: TabKlar validiert die XML, vergleicht sie aber nicht per OCR mit dem Bild und prüft weder PDF/A-3-Konformität noch Signaturen. Gleichen Sie daher Rechnungsnummer, Betrag, USt-Satz und IBAN mit der Seite ab, bevor Sie buchen oder zahlen.',
            ],
            bullets: [
              'Typische Fehler: keine eingebettete XML, falscher Anhangsname, MINIMUM/BASIC-WL-Profil, unbekannte BT-24-Kennung.',
              'Regelfehler in der XML (z. B. Summen BR-CO oder fehlende Pflichtfelder BR-DE) bleiben auch im schönen PDF Fehler.',
              'Bei Abweichung Sichtbeleg/XML: nicht zahlen, Korrektur anfordern, beide Fassungen als Nachweis aufbewahren.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'ZUGFeRD-/Factur-X-Profile und ihre Bedeutung in Deutschland',
          headers: ['Profil', 'Inhalt', 'Als E-Rechnung (DE)'],
          rows: [
            ['MINIMUM', 'Nur wenige Kopfdaten', 'Nein — EN 16931 nicht erfüllt'],
            ['BASIC-WL', 'Ohne Rechnungspositionen', 'Nein — EN 16931 nicht erfüllt'],
            ['EN 16931', 'Vollständiger europäischer Kern', 'Ja, wenn alle Regeln bestehen'],
            ['XRECHNUNG', 'EN 16931 plus deutsche Zusatzregeln', 'Ja, wenn alle Regeln bestehen'],
          ],
        },
        howToTitle: 'ZUGFeRD-PDFs im TabKlar-Prüfer einzeln oder im Stapel prüfen',
        howToSteps: [
          {
            name: 'E-Rechnungs-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen — lokal, ohne Konto und Upload.',
          },
          {
            name: 'PDFs auswählen — auch mehrere auf einmal',
            text: 'Wählen Sie ein PDF oder einen ganzen Stapel eingegangener PDFs und XMLs; geprüft wird nacheinander auf Ihrem Gerät.',
          },
          {
            name: 'Stapelprüfung starten und Übersicht lesen',
            text: 'Starten Sie „Alle prüfen“; die Übersicht zeigt je Datei, ob die XML extrahiert wurde und ob sie gültig, fehlerhaft oder abgelehnt ist.',
          },
          {
            name: 'Einzelergebnis öffnen',
            text: 'Öffnen Sie auffällige Dateien einzeln für Profilkennung, Fehlercodes und betroffene Felder.',
          },
          {
            name: 'Sichtbeleg abgleichen und Nachweis sichern',
            text: 'Vergleichen Sie Nummer, Betrag und IBAN mit der Seite; exportieren Sie die Übersicht als CSV oder JSON.',
          },
        ],
        faqHeading: 'Häufige Fragen zum ZUGFeRD-PDF-Prüfen',
        faqs: [
          {
            q: 'Mein PDF sieht aus wie eine Rechnung, wird aber abgelehnt. Warum?',
            a: 'Wahrscheinlich fehlt die eingebettete XML: Ein reines Bild-/Text-PDF ist eine sonstige Rechnung. Bitten Sie um ein echtes ZUGFeRD-/Factur-X-PDF oder eine XRechnung-XML.',
          },
          {
            q: 'Reicht das Profil BASIC-WL für die E-Rechnungspflicht?',
            a: 'Nein. MINIMUM und BASIC-WL erfüllen die EN 16931 nicht vollständig. Verlangen Sie ein EN-16931- oder XRechnung-Profil mit Positionen.',
          },
          {
            q: 'Was zählt bei Widerspruch zwischen PDF-Seite und XML?',
            a: 'Verarbeitet wird die XML, aber ein Widerspruch ist ein Mangel. Zahlen Sie nicht, sondern fordern Sie eine korrigierte, übereinstimmende Fassung an.',
          },
          {
            q: 'Werden meine Rechnungen beim Prüfen hochgeladen?',
            a: 'Nein. Extraktion und Validierung laufen lokal im Browser, auch im Stapel.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'E-Rechnung in Deutschland – Anforderungen und EN 16931',
            source: 'Bundesministerium der Finanzen',
            year: '2026',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Strukturiertes Format nach EN 16931; reduzierte Profile genügen nicht.',
          },
          {
            title: 'Standard XRechnung 3.0.x',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Deutsche Zusatzregeln (BR-DE) für das XRechnung-Profil.',
          },
        ],
      },
      'en-GB': {
        title: 'Validate a ZUGFeRD / Factur-X PDF: Extract and Check the Embedded factur-x.xml',
        seoTitle: 'Validate ZUGFeRD / Factur-X PDF XML | TabKlar',
        metaDescription:
          'Validate a ZUGFeRD or Factur-X PDF locally: extract the embedded factur-x.xml, check the profile and find errors without uploading.',
        keywords: [
          'validate ZUGFeRD PDF',
          'Factur-X PDF validator',
          'extract embedded factur-x.xml',
          'ZUGFeRD MINIMUM BASIC-WL e-invoice',
          'visual PDF vs XML mismatch ZUGFeRD',
        ],
        excerpt:
          'Check the profile, rules and any mismatch with the visible page — locally, in batches too.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'The embedded CII XML (factur-x.xml) is extracted from the PDF/A-3 and checked against EN 16931 or XRechnung — not the visible text via OCR. TabKlar extracts it locally in your browser, with no upload. MINIMUM and BASIC-WL are not valid e-invoices in Germany.',
        sections: [
          {
            heading: 'Hybrid Format: Visible Page Plus Embedded XML',
            paragraphs: [
              'ZUGFeRD (Factur-X in France) combines the readable PDF page with a structured UN/CEFACT CII XML attachment inside the PDF/A-3. It is currently called factur-x.xml; older files use zugferd-invoice.xml, some generators xrechnung.xml. What matters is the attachment carrying the invoice data.',
              'TabKlar searches locally for these attachment names, reads only the chosen XML and checks it like a standalone XML invoice: safety gate, syntax, profile identifier (BT-24) and business rules. A PDF without embedded invoice XML is rejected instead of guessing page text; password-protected, damaged or over-5 MB files likewise.',
            ],
            bullets: [
              'No upload: IBANs and amounts never leave the browser.',
              'No OCR: the structured data set is checked, not the printed page.',
              'Fail-closed: if the XML is missing or unreadable, the result is an error — never "valid".',
            ],
          },
          {
            heading: 'Profiles: MINIMUM and BASIC-WL Are Not E-Invoices in Germany',
            paragraphs: [
              'MINIMUM holds only a few header items, BASIC-WL ("without lines") no invoice lines. Neither fully implements EN 16931, so neither counts as an e-invoice in Germany — at best an other invoice in a PDF. Only full-core profiles (EN 16931 or XRECHNUNG) can qualify, and only if every rule passes.',
              'The claimed profile is in the BT-24 identifier inside the XML, not the filename. TabKlar recognises the EN 16931 and XRechnung 3.0 identifiers and applies the matching rules. Other identifiers — MINIMUM or BASIC-WL, say — are reported as unsupported, never silently marked valid. Then ask the sender for an EN 16931 or XRECHNUNG profile.',
            ],
            codeExample: {
              label: 'BT-24: profile identifier in the embedded CII XML',
              code: `<ram:GuidelineSpecifiedDocumentContextParameter>
  <!-- EN 16931: validatable as an e-invoice -->
  <ram:ID>urn:cen.eu:en16931:2017</ram:ID>
  <!-- MINIMUM / BASIC-WL would instead read:
       urn:factur-x.eu:1p0:minimum
       urn:factur-x.eu:1p0:basicwl -->
</ram:GuidelineSpecifiedDocumentContextParameter>`,
            },
          },
          {
            heading: 'Visible Page vs XML: A Mismatch Is Grounds for Complaint',
            paragraphs: [
              'Page and XML are generated separately and can drift apart: the page shows €1,190.00 and an old IBAN, the XML €1,129.00 and new bank details. Processing uses the structured data, but booking and payment must not contradict each other. Discrepancies in amount, tax, due date, number or payment details are grounds to request a corrected version — not to edit either rendering yourself.',
              'An honest boundary: TabKlar validates the XML but does not OCR-compare it with the page, nor check PDF/A-3 conformance or signatures. So compare invoice number, amount, VAT rate and IBAN with the page before booking or paying.',
            ],
            bullets: [
              'Typical errors: no embedded XML, wrong attachment name, MINIMUM/BASIC-WL profile, unknown BT-24 identifier.',
              'Rule errors inside the XML (for example BR-CO totals or missing BR-DE fields) stay errors even inside a polished PDF.',
              'On a page/XML mismatch: do not pay, request a correction, and keep both renderings as evidence.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'ZUGFeRD/Factur-X profiles and what they mean in Germany',
          headers: ['Profile', 'Contents', 'E-invoice in Germany'],
          rows: [
            ['MINIMUM', 'Only a few header data items', 'No — EN 16931 not met'],
            ['BASIC-WL', 'Without invoice lines', 'No — EN 16931 not met'],
            ['EN 16931', 'Full European core', 'Yes, if all rules pass'],
            ['XRECHNUNG', 'EN 16931 plus German rules', 'Yes, if all rules pass'],
          ],
        },
        howToTitle: 'Check ZUGFeRD PDFs in TabKlar, Singly or as a Batch',
        howToSteps: [
          {
            name: 'Open the e-invoice validator',
            text: 'Go to /en/tool/e-invoice-validator — local, no account, no upload.',
          },
          {
            name: 'Select PDFs — several at once if you like',
            text: 'Choose one PDF or a whole batch of received PDFs and XML files; they are checked sequentially on your device.',
          },
          {
            name: 'Run the batch and read the overview',
            text: 'Start "Check all"; the overview shows per file whether the XML was extracted and is valid, faulty or rejected.',
          },
          {
            name: 'Open individual results',
            text: 'Open flagged files individually for the profile identifier, error codes and affected fields.',
          },
          {
            name: 'Compare the visible page and save evidence',
            text: 'Compare number, amount and IBAN with the page; export the overview as CSV or JSON.',
          },
        ],
        faqHeading: 'Frequently Asked Questions on Validating ZUGFeRD PDFs',
        faqs: [
          {
            q: 'My PDF looks like an invoice but is rejected. Why?',
            a: 'The embedded XML is probably missing: a plain image/text PDF is an other invoice. Ask for a genuine ZUGFeRD/Factur-X PDF or XRechnung XML.',
          },
          {
            q: 'Does the BASIC-WL profile satisfy the German e-invoice mandate?',
            a: 'No. MINIMUM and BASIC-WL do not fully implement EN 16931. Ask for an EN 16931 or XRECHNUNG profile with lines.',
          },
          {
            q: 'What counts when the PDF page and the XML disagree?',
            a: 'Processing uses the XML, but a disagreement is a defect. Do not pay; request a corrected, consistent reissue.',
          },
          {
            q: 'Are my invoices uploaded during validation?',
            a: 'No. Extraction and validation run locally in your browser, including batches.',
          },
        ],
        referencesHeading: 'Official Sources',
        references: [
          {
            title: 'E-invoicing in Germany – requirements and EN 16931',
            source: 'Federal Ministry of Finance (BMF)',
            year: '2026',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Structured format under EN 16931; reduced profiles do not suffice.',
          },
          {
            title: 'XRechnung 3.0.x standard',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'German additional rules (BR-DE) for the XRECHNUNG profile.',
          },
        ],
      },
    },
  },
];
