import type { GuideArticle } from './articles';

export const EINVOICE_ERROR_ARTICLES_A: readonly GuideArticle[] = [
  // 1. BR-DE-21 & BT-24 (Specification identifier)
  {
    id: 'br-de-21-bt24-specification-identifier',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-21-bt24-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-21-bt24',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'br-de-15-leitweg-id-bt10', 'einvoice-master-data-iban-vat'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-21 beheben: Spezifikationskennung BT-24 fehlt oder ist veraltet',
        seoTitle: 'BR-DE-21 & BT-24 Spezifikationskennung beheben | TabKlar',
        metaDescription:
          'BR-DE-21 bedeutet: BT-24 nennt nicht die XRechnung-3.0-Kennung. So ersetzen Sie alte 2.x-Werte, Peppol-IDs und Tippfehler in UBL und CII und prüfen lokal nach.',
        keywords: [
          'BR-DE-21 XRechnung Fehler',
          'BT-24 Specification identifier',
          'CustomizationID XRechnung 3.0',
          'xrechnung_2.3 veraltet BT-24',
          'GuidelineSpecifiedDocumentContextParameter ID',
        ],
        excerpt:
          'Praxisbeispiel: Ein ERP-Update stellt das Rechnungsformat um, lässt aber die alte Spezifikationskennung im XML-Kopf stehen — der Empfänger erkennt die Datei nicht als XRechnung 3.0.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Admins',
        directAnswer:
          'BR-DE-21 ist eine Warnung der deutschen XRechnung-Regeln: Das Element „Specification identifier“ (BT-24) soll syntaktisch der Kennung des Standards XRechnung entsprechen, für XRechnung 3.0 also exakt „urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0“. Fehlt BT-24 ganz, greift zusätzlich die EN-16931-Regel BR-01, denn eine Rechnung muss eine Spezifikationskennung haben. Alte Werte wie xrechnung_2.3, eine reine EN-16931-Kennung oder ein Tippfehler lösen BR-DE-21 aus.',
        sections: [
          {
            heading: 'Praxisbeispiel: Neues Format gewählt, alte Kennung im XML-Kopf',
            paragraphs: [
              'Ein IT-Dienstleister aus Köln stellt sein Fakturaprogramm auf „XRechnung 3.0“ um und exportiert die erste Rechnung an eine Bundesbehörde. Die Positionen, die Leitweg-ID in BT-10 und die Zahlungsangaben stimmen — im XML-Kopf steht aber noch die Kennung der Vorgängerversion mit „xrechnung_2.3“, weil eine eigene Exportvorlage den Wert fest verdrahtet hatte. Die Prüfung meldet BR-DE-21 als Warnung: Die Datei gibt sich nicht als XRechnung 3.0 zu erkennen, obwohl sie nach deren Regeln geprüft wird.',
              'Dieselbe Warnung erscheint, wenn ein Programm eine allgemeine EN-16931- oder Peppol-Rechnung erzeugt, der Empfänger aber ausdrücklich eine XRechnung verlangt. Dann ist nicht nur die Kennung falsch: Es können auch deutsche Pflichtangaben wie die Käuferreferenz (BT-10, BR-DE-15) oder der Verkäuferkontakt (BG-6) fehlen, weil das Ausgangsprofil sie gar nicht verlangt hat.',
            ],
            codeExample: {
              label: 'UBL 2.1 (cbc:CustomizationID) und CII (ram:ID): veraltet vs. XRechnung 3.0',
              code: `<!-- Fehler/Warnung BR-DE-21: veraltete Version -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_2.3</cbc:CustomizationID>

<!-- Korrekt für XRechnung 3.0 (UBL): -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- Korrekt für XRechnung 3.0 (CII): -->
<ram:GuidelineSpecifiedDocumentContextParameter>
  <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</ram:ID>
</ram:GuidelineSpecifiedDocumentContextParameter>`,
            },
            bullets: [
              'Zeichengenau vergleichen: Groß-/Kleinschreibung, die Rauten (#) und der Unterstrich in xrechnung_3.0 müssen exakt stimmen; Leerzeichen am Anfang oder Ende entfernen.',
              'Nur die Kennung tauschen reicht nicht, wenn das Ausgangsprofil ein anderes war: Danach die komplette Datei gegen die XRechnung-Regeln prüfen, nicht nur BR-DE-21.',
              'Extension- und CVD-Dateien nutzen erweiterte Kennungen mit #conformant#-Zusatz — diese nicht durch die einfache CIUS-Kennung ersetzen, wenn die Zusatzfelder gebraucht werden.',
              'TabKlar prüft UBL- und CII-XML lokal im Browser und meldet nicht lesbare Dateien als Fehler statt als gültig (fail-closed); ZUGFeRD-PDFs werden nicht als PDF geprüft.',
            ],
          },
          {
            heading: 'Ursachen: Woher falsche BT-24-Werte in der Praxis kommen',
            paragraphs: [
              'Häufigste Ursachen sind fest verdrahtete Werte in selbstgebauten Exportvorlagen, ein Versionswechsel des Standards ohne Anpassung der Vorlage, das Kopieren einer Beispielrechnung aus einer alten Dokumentation oder ein Formatwechsel im Programm, bei dem nur die Oberfläche, nicht aber die XML-Erzeugung umgestellt wurde.',
              'Entscheiden Sie zuerst, was der Empfänger verlangt: eine XRechnung (dann die 3.0-Kennung setzen und alle BR-DE-Regeln erfüllen) oder eine allgemeine EN-16931-/Peppol-Rechnung (dann die passende Kennung stehen lassen und gegen dieses Profil prüfen). Eine Warnung zu ignorieren ist riskant, weil viele Empfängerportale die Kennung als Erkennungsmerkmal nutzen und die Datei sonst gar nicht erst dem richtigen Prüfprofil zuordnen.',
            ],
            bullets: [
              'Im ERP die Formatvorlage zentral pflegen statt die Kennung in jeder Rechnung von Hand zu ändern.',
              'Nach jedem Programm-Update eine Testrechnung exportieren und BT-24 im XML-Kopf kontrollieren.',
              'Beispielrechnungen aus dem Internet nie ungeprüft als Vorlage übernehmen — Version und Kennung können veraltet sein.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-24-Werte und ihre Bedeutung bei der Prüfung',
          headers: ['Wert in BT-24', 'Befund', 'Was zu tun ist'],
          rows: [
            ['…#urn:xeinkauf.de:kosit:xrechnung_3.0', 'XRechnung 3.0 erkannt', 'Keine Änderung; übrige BR-DE-Regeln prüfen'],
            ['…#urn:xeinkauf.de:kosit:xrechnung_2.3', 'BR-DE-21 (Warnung, veraltet)', 'Auf xrechnung_3.0 aktualisieren und neu prüfen'],
            ['Nur EN-16931-/Peppol-Kennung', 'BR-DE-21, wenn als XRechnung geprüft', 'Profil klären: XRechnung erzeugen oder passend prüfen'],
            ['Element fehlt komplett', 'BR-01 (Fehler) plus BR-DE-21', 'BT-24 im Export ergänzen, nicht von Hand ins XML schreiben'],
          ],
        },
        howToTitle: 'BR-DE-21 in vier Schritten lokal erkennen und beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei aus; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'Befund BR-DE-21 und BT-24-Wert ablesen',
            text: 'Kontrollieren Sie in der Ergebnisliste, welcher Wert aktuell in BT-24 steht und ob zusätzlich BR-01 gemeldet wird.',
          },
          {
            name: 'Kennung in der Exportvorlage korrigieren',
            text: 'Stellen Sie im Rechnungsprogramm das Zielformat auf XRechnung 3.0 bzw. ersetzen Sie den fest verdrahteten BT-24-Wert durch die 3.0-Kennung.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu und prüfen Sie die Datei erneut lokal, bis BR-DE-21 verschwindet und keine weiteren BR-DE-Fehler auftreten.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-21 und BT-24',
        faqs: [
          {
            q: 'Ist BR-DE-21 ein Fehler oder nur eine Warnung?',
            a: 'In der KoSIT-Konfiguration ist BR-DE-21 eine Warnung: Die Rechnung wird dadurch allein nicht ungültig. Verlangt der Empfänger aber eine XRechnung, muss die Kennung stimmen, sonst wird die Datei möglicherweise nicht als XRechnung erkannt oder einem falschen Prüfprofil zugeordnet.',
          },
          {
            q: 'Darf ich die Kennung einfach im XML-Editor austauschen?',
            a: 'Zum Testen ja, für den Versand nein: Ändert sich nur BT-24, fehlen bei einer ursprünglichen EN-16931-Rechnung womöglich deutsche Pflichtfelder. Korrigieren Sie die Exportvorlage und erzeugen Sie die Datei neu, damit Kennung und Inhalt zusammenpassen.',
          },
          {
            q: 'Wo steht BT-24 in UBL und in CII?',
            a: 'In UBL 2.1 als cbc:CustomizationID direkt unter dem Wurzelelement Invoice bzw. CreditNote. In UN/CEFACT CII als ram:ID innerhalb von ram:GuidelineSpecifiedDocumentContextParameter im ExchangedDocumentContext.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Regel BR-DE-21 und Spezifikationskennung BT-24',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Kennung der XRechnung 3.0 sowie der Extension- und CVD-Varianten.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Specification Identifier (BT-24)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Einordnung von BT-24 und BT-23 in der Prozesssteuerung (BG-2) der EN 16931.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-21: Specification Identifier BT-24 Missing or Outdated',
        seoTitle: 'Fix BR-DE-21 & BT-24 Specification Identifier | TabKlar',
        metaDescription:
          'BR-DE-21 means BT-24 does not carry the XRechnung 3.0 identifier. Replace old 2.x values, Peppol IDs and typos in UBL and CII, then re-validate locally.',
        keywords: [
          'fix BR-DE-21 XRechnung error',
          'BT-24 specification identifier',
          'CustomizationID XRechnung 3.0',
          'outdated xrechnung_2.3 identifier',
          'GuidelineSpecifiedDocumentContextParameter ID',
        ],
        excerpt:
          'Real-world case: an ERP update switches the invoice format but leaves the old specification identifier in the XML header, so the buyer cannot recognise the file as XRechnung 3.0.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-21 is a warning in the German XRechnung rules: the "Specification identifier" element (BT-24) should syntactically match the XRechnung standard identifier, which for XRechnung 3.0 is exactly "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0". If BT-24 is missing entirely, EN 16931 rule BR-01 also fires because every invoice must carry a specification identifier. Old values such as xrechnung_2.3, a plain EN 16931 identifier or a simple typo all trigger BR-DE-21.',
        sections: [
          {
            heading: 'Real-World Case: New Format Selected, Old Identifier Left in the Header',
            paragraphs: [
              'A Cologne IT services firm switches its billing software to "XRechnung 3.0" and exports its first invoice to a federal agency. Line items, the Leitweg-ID in BT-10 and payment details are all correct — but the XML header still carries the previous version identifier ending in "xrechnung_2.3", hard-coded in a home-grown export template. Validation reports BR-DE-21 as a warning: the file does not identify itself as XRechnung 3.0 even though it is being checked against those rules.',
              'The same warning appears when software produces a generic EN 16931 or Peppol invoice while the buyer explicitly requires an XRechnung. In that case the identifier is not the only problem: German mandatory fields such as the buyer reference (BT-10, BR-DE-15) or the seller contact group (BG-6) may also be missing because the source profile never required them.',
            ],
            codeExample: {
              label: 'UBL 2.1 (cbc:CustomizationID) and CII (ram:ID): outdated vs XRechnung 3.0',
              code: `<!-- BR-DE-21 warning: outdated version -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_2.3</cbc:CustomizationID>

<!-- Correct for XRechnung 3.0 (UBL): -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- Correct for XRechnung 3.0 (CII): -->
<ram:GuidelineSpecifiedDocumentContextParameter>
  <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</ram:ID>
</ram:GuidelineSpecifiedDocumentContextParameter>`,
            },
            bullets: [
              'Compare character by character: case, the hash signs (#) and the underscore in xrechnung_3.0 must match exactly; strip leading or trailing spaces.',
              'Swapping the identifier alone is not enough if the source profile differed: re-validate the whole file against the XRechnung rules, not just BR-DE-21.',
              'Extension and CVD invoices use extended identifiers with a #conformant# suffix — do not replace those with the plain CIUS identifier if the extra fields are needed.',
              'TabKlar validates UBL and CII XML locally in your browser and reports unreadable files as errors rather than valid (fail-closed); ZUGFeRD PDFs are not checked as PDFs.',
            ],
          },
          {
            heading: 'Root Causes: Where Wrong BT-24 Values Come From',
            paragraphs: [
              'The usual causes are hard-coded values in custom export templates, a standard version change without updating the template, copying a sample invoice from old documentation, or a format switch in the software that changed the user interface but not the XML generation.',
              'First decide what the buyer requires: an XRechnung (then set the 3.0 identifier and satisfy every BR-DE rule) or a generic EN 16931/Peppol invoice (then keep the matching identifier and validate against that profile). Ignoring the warning is risky because many buyer portals use the identifier to recognise the document and route it to the right validation profile.',
            ],
            bullets: [
              'Maintain the format template centrally in your ERP instead of editing the identifier on each invoice.',
              'After every software update, export a test invoice and inspect BT-24 in the XML header.',
              'Never reuse sample invoices from the internet as templates without checking version and identifier.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-24 values and what validation makes of them',
          headers: ['Value in BT-24', 'Finding', 'What to do'],
          rows: [
            ['…#urn:xeinkauf.de:kosit:xrechnung_3.0', 'XRechnung 3.0 recognised', 'No change; check the remaining BR-DE rules'],
            ['…#urn:xeinkauf.de:kosit:xrechnung_2.3', 'BR-DE-21 warning (outdated)', 'Update to xrechnung_3.0 and re-validate'],
            ['Plain EN 16931 / Peppol identifier', 'BR-DE-21 when checked as XRechnung', 'Clarify the profile: generate XRechnung or validate accordingly'],
            ['Element missing entirely', 'BR-01 error plus BR-DE-21', 'Add BT-24 in the export, not by hand-editing the XML'],
          ],
        },
        howToTitle: 'Fix BR-DE-21 in Four Local Browser Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.',
          },
          {
            name: 'Read the BR-DE-21 finding and current BT-24 value',
            text: 'Check the findings list for the value currently stored in BT-24 and whether BR-01 is reported as well.',
          },
          {
            name: 'Correct the identifier in your export template',
            text: 'Set the target format in your billing software to XRechnung 3.0, or replace the hard-coded BT-24 value with the 3.0 identifier.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again and re-check the file locally until BR-DE-21 disappears and no further BR-DE errors remain.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-21 and BT-24',
        faqs: [
          {
            q: 'Is BR-DE-21 an error or just a warning?',
            a: 'In the KoSIT configuration BR-DE-21 is a warning, so it does not by itself make the invoice invalid. But if the buyer requires an XRechnung, the identifier must match, otherwise the file may not be recognised as an XRechnung or may be routed to the wrong validation profile.',
          },
          {
            q: 'Can I simply swap the identifier in an XML editor?',
            a: 'For testing yes, for sending no: if the original was a plain EN 16931 invoice, German mandatory fields may be missing even after changing BT-24. Fix the export template and regenerate the file so identifier and content agree.',
          },
          {
            q: 'Where does BT-24 sit in UBL and in CII?',
            a: 'In UBL 2.1 as cbc:CustomizationID directly under the Invoice or CreditNote root element. In UN/CEFACT CII as ram:ID inside ram:GuidelineSpecifiedDocumentContextParameter within the ExchangedDocumentContext.',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Rule BR-DE-21 and Specification Identifier BT-24',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative XRechnung 3.0 identifier, including Extension and CVD variants.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Specification Identifier (BT-24)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'How BT-24 and BT-23 sit in the EN 16931 process control group (BG-2).',
          },
        ],
      },
    },
  },

  // 2. BR-CO-10 (BT-106 = sum of BT-131)
  {
    id: 'br-co-10-line-net-sum-bt106-bt131',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-10-bt106-bt131-beheben',
      'en-GB': 'fix-xrechnung-error-br-co-10-bt106-bt131',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-CO-10 beheben: Positionssumme BT-106 stimmt nicht mit BT-131 überein',
        seoTitle: 'BR-CO-10 Fehler beheben: BT-106 vs. BT-131 | TabKlar',
        metaDescription:
          'BR-CO-10: BT-106 ist nicht die Summe der Positions-Nettobeträge BT-131. Gelöschte Zeilen, Gutschriften und Rundung als Ursachen finden und lokal prüfen.',
        keywords: [
          'BR-CO-10 XRechnung Fehler',
          'BT-106 Summe Positionsnettobeträge',
          'BT-131 Invoice line net amount',
          'LineExtensionAmount Summe falsch',
          'EN 16931 Rechenfehler Positionen',
        ],
        excerpt:
          'Praxisbeispiel aus dem Garten- und Landschaftsbau: Eine stornierte Position bleibt in der Kopfsumme stehen, obwohl sie im XML gar nicht mehr existiert.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Admins',
        directAnswer:
          'Regel BR-CO-10 der EN 16931 verlangt exakt: Summe der Positions-Nettobeträge (BT-106) = Summe aller einzelnen Positions-Nettobeträge (BT-131). Es gibt keine Toleranz — schon ein Cent Abweichung ist ein fataler Fehler. In UBL steht BT-106 in cac:LegalMonetaryTotal/cbc:LineExtensionAmount, BT-131 in jeder cac:InvoiceLine/cbc:LineExtensionAmount; in CII entsprechen dem ram:LineTotalAmount im Kopf bzw. in der Positions-Summe. Dokumentenrabatte gehören nicht in BT-106, sondern in BT-107.',
        sections: [
          {
            heading: 'Praxisbeispiel: Gelöschte Position, alte Kopfsumme',
            paragraphs: [
              'Ein Gartenbaubetrieb aus Freiburg rechnet eine Außenanlage mit drei Positionen ab: Erdarbeiten 1.240,00 €, Pflasterung 2.860,50 € und eine Bepflanzung für 640,00 €. Vor dem Versand streicht der Kunde die Bepflanzung; die Sachbearbeitung löscht die Position im Programm, die Kopfsumme BT-106 wird aber aus einem zwischengespeicherten Wert übernommen und bleibt bei 4.740,50 € statt der korrekten 4.100,50 €. Der Empfänger lehnt die Datei mit BR-CO-10 ab, obwohl jede verbliebene Position für sich korrekt ist.',
              'Ähnlich entsteht der Fehler, wenn eine Gutschrift- oder Korrekturposition mit negativem BT-131 in den Positionen steht, die Kopfsumme aber nur die positiven Zeilen addiert — oder wenn ein Dokumentenrabatt bereits in BT-106 abgezogen wurde, statt ihn gesondert in BT-107 auszuweisen. Dann meldet die Prüfung meist BR-CO-10 und BR-CO-13 gemeinsam.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-131 je Position und BT-106 im LegalMonetaryTotal',
              code: `<!-- Positionen (BT-131): 1240.00 + 2860.50 = 4100.50 -->
<cac:InvoiceLine>
  <cbc:ID>1</cbc:ID>
  <cbc:LineExtensionAmount currencyID="EUR">1240.00</cbc:LineExtensionAmount>
</cac:InvoiceLine>
<cac:InvoiceLine>
  <cbc:ID>2</cbc:ID>
  <cbc:LineExtensionAmount currencyID="EUR">2860.50</cbc:LineExtensionAmount>
</cac:InvoiceLine>

<!-- Fehler BR-CO-10: gelöschte Position noch in der Kopfsumme -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">4740.50</cbc:LineExtensionAmount> <!-- BT-106 falsch -->
</cac:LegalMonetaryTotal>

<!-- Korrekt: BT-106 = Summe aller BT-131 -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">4100.50</cbc:LineExtensionAmount> <!-- BT-106 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Jede Position zählt mit ihrem Vorzeichen: Negative Korrekturzeilen (BT-131 < 0) müssen in BT-106 eingerechnet, nicht übersprungen werden.',
              'BT-131 selbst prüfen: Menge (BT-129) × Nettopreis (BT-146) zuzüglich Positionszuschläge (BT-141) und abzüglich Positionsrabatte (BT-136), gerundet auf zwei Nachkommastellen.',
              'Dokumentenrabatte und -zuschläge nicht in BT-106 verstecken — sie gehören in BT-107/BT-108 und wirken erst auf BT-109 (BR-CO-13).',
              'TabKlar rechnet die Summenkette lokal im Browser nach (UBL und CII, fail-closed bei nicht lesbaren Dateien; keine ZUGFeRD-PDF-Prüfung).',
            ],
          },
          {
            heading: 'Ursachen und die richtige Reihenfolge beim Beheben',
            paragraphs: [
              'Die häufigsten Ursachen sind zwischengespeicherte Kopfsummen nach dem Bearbeiten von Positionen, unterschiedliche Rundung (Positionen aus ungerundeten Zwischenergebnissen summiert statt aus den gerundeten BT-131-Werten), doppelt exportierte oder fehlende Zeilen sowie Eigenentwicklungen, die BT-106 aus der Bruttosumme zurückrechnen.',
              'Beheben Sie den Fehler immer an der Quelle: Positionen im Programm korrigieren, Kopfsumme vom Programm neu berechnen lassen und die Datei neu exportieren. Wer nur BT-106 im XML-Editor anpasst, erzeugt oft den nächsten Fehler in der Kette (BR-CO-13, BR-CO-15), weil BT-109 und die Steueraufschlüsselung dann nicht mehr zur korrigierten Summe passen.',
            ],
            bullets: [
              'Erst alle BT-131-Werte aus dem XML addieren und mit BT-106 vergleichen — die Differenz verrät meist die fehlende oder doppelte Position.',
              'Danach BT-109 (BR-CO-13) und die Steuerbeträge kontrollieren, weil sich eine korrigierte Positionssumme durch die ganze Kette zieht.',
              'Bei Eigenentwicklungen: BT-106 immer aus den final gerundeten BT-131-Werten bilden, nie aus Rohwerten mit mehr Nachkommastellen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-CO-10: Feldpaar, Syntax und typische Abweichung',
          headers: ['Element', 'UBL 2.1', 'CII D16B'],
          rows: [
            ['BT-106 Summe Positionsnetto', 'cac:LegalMonetaryTotal/cbc:LineExtensionAmount', 'ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:LineTotalAmount'],
            ['BT-131 Positionsnetto', 'cac:InvoiceLine/cbc:LineExtensionAmount', 'ram:SpecifiedLineTradeSettlement/ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount'],
            ['Erlaubte Abweichung', '0,00 € — keine Toleranz', '0,00 € — keine Toleranz'],
          ],
        },
        howToTitle: 'BR-CO-10 in vier Schritten lokal finden und beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die betroffene UBL- oder CII-XML-Datei; die Prüfung läuft lokal im Browser ohne Upload.',
          },
          {
            name: 'Differenz zwischen BT-106 und BT-131-Summe ablesen',
            text: 'Vergleichen Sie im Prüfergebnis den gemeldeten BT-106-Wert mit der Summe aller BT-131-Positionen und suchen Sie die Differenz als Betrag einer fehlenden, doppelten oder gelöschten Position.',
          },
          {
            name: 'Positionen im Rechnungsprogramm korrigieren',
            text: 'Stellen Sie die Positionsliste im Programm richtig (Zeile ergänzen, löschen oder Vorzeichen korrigieren) und lassen Sie die Kopfsumme neu berechnen.',
          },
          {
            name: 'Neu exportieren und Summenkette erneut prüfen',
            text: 'Prüfen Sie die neue Datei lokal, bis BR-CO-10 verschwindet und auch BR-CO-13 sowie die Steuerregeln ohne Fehler bleiben.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-10',
        faqs: [
          {
            q: 'Gibt es bei BR-CO-10 eine Rundungstoleranz von einem Cent?',
            a: 'Nein. Die Regel verlangt eine exakte Gleichheit von BT-106 und der Summe aller BT-131. Wer Positionen mit mehr Nachkommastellen rechnet, muss zuerst jede Position auf zwei Stellen runden und dann die gerundeten Werte summieren.',
          },
          {
            q: 'Warum meldet die Prüfung BR-CO-10 und BR-CO-13 gleichzeitig?',
            a: 'Weil BT-109 aus BT-106 abzüglich Dokumentenrabatten (BT-107) zuzüglich Dokumentenzuschlägen (BT-108) entsteht. Ist BT-106 falsch oder wurde ein Rabatt schon in BT-106 abgezogen, stimmen beide Gleichungen nicht mehr.',
          },
          {
            q: 'Darf eine Position einen negativen Nettobetrag haben?',
            a: 'Ja, zum Beispiel bei Korrektur- oder Gutschriftzeilen innerhalb einer Rechnung. Entscheidend ist, dass BT-106 die algebraische Summe aller BT-131 ist, also inklusive der negativen Werte.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – EN-16931-Regeln BR-CO-10 bis BR-CO-16',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Deutsche CIUS auf Basis der EN 16931 inklusive der Rechenregeln zur Summenkette.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Totals und Regel BR-CO-10',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Definition von BT-106 und BT-131 sowie der exakten Summenbildung ohne Toleranz.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-CO-10: Line Net Total BT-106 Does Not Match BT-131',
        seoTitle: 'Fix BR-CO-10 Error: BT-106 vs BT-131 Sum | TabKlar',
        metaDescription:
          'BR-CO-10 means BT-106 is not the sum of all invoice line net amounts BT-131. Find deleted lines, credit lines and rounding causes, then re-validate locally.',
        keywords: [
          'fix BR-CO-10 e-invoice error',
          'BT-106 sum of line net amounts',
          'BT-131 invoice line net amount',
          'LineExtensionAmount total mismatch',
          'EN 16931 arithmetic error lines',
        ],
        excerpt:
          'Landscaping example: a cancelled line item stays in the header total even though it no longer exists anywhere in the XML.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'EN 16931 rule BR-CO-10 requires an exact equation: Sum of invoice line net amount (BT-106) = sum of all Invoice line net amounts (BT-131). There is no tolerance — even a one-cent difference is a fatal error. In UBL, BT-106 sits in cac:LegalMonetaryTotal/cbc:LineExtensionAmount and BT-131 in each cac:InvoiceLine/cbc:LineExtensionAmount; in CII the equivalents are ram:LineTotalAmount in the header summation and in each line summation. Document-level allowances do not belong in BT-106; they go in BT-107.',
        sections: [
          {
            heading: 'Real-World Case: Deleted Line, Stale Header Total',
            paragraphs: [
              'A Freiburg landscaping firm bills a garden project with three lines: groundworks €1,240.00, paving €2,860.50 and planting €640.00. Before sending, the customer cancels the planting; the clerk deletes the line in the software, but the header total BT-106 is taken from a cached value and stays at €4,740.50 instead of the correct €4,100.50. The buyer rejects the file under BR-CO-10 even though every remaining line is correct on its own.',
              'The same error appears when a credit or correction line with a negative BT-131 exists in the lines but the header total only adds the positive rows — or when a document-level discount has already been deducted inside BT-106 instead of being shown separately in BT-107. Validation then usually reports BR-CO-10 and BR-CO-13 together.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-131 per line and BT-106 in LegalMonetaryTotal',
              code: `<!-- Lines (BT-131): 1240.00 + 2860.50 = 4100.50 -->
<cac:InvoiceLine>
  <cbc:ID>1</cbc:ID>
  <cbc:LineExtensionAmount currencyID="EUR">1240.00</cbc:LineExtensionAmount>
</cac:InvoiceLine>
<cac:InvoiceLine>
  <cbc:ID>2</cbc:ID>
  <cbc:LineExtensionAmount currencyID="EUR">2860.50</cbc:LineExtensionAmount>
</cac:InvoiceLine>

<!-- BR-CO-10 error: deleted line still in the header total -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">4740.50</cbc:LineExtensionAmount> <!-- BT-106 wrong -->
</cac:LegalMonetaryTotal>

<!-- Correct: BT-106 = sum of all BT-131 values -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">4100.50</cbc:LineExtensionAmount> <!-- BT-106 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Every line counts with its sign: negative correction lines (BT-131 < 0) must be included in BT-106, not skipped.',
              'Check BT-131 itself: quantity (BT-129) × net price (BT-146) plus line charges (BT-141) minus line allowances (BT-136), rounded to two decimals.',
              'Do not hide document allowances or charges inside BT-106 — they belong in BT-107/BT-108 and only affect BT-109 (BR-CO-13).',
              'TabKlar recalculates the totals chain locally in your browser (UBL and CII, fail-closed on unreadable files; no ZUGFeRD PDF checking).',
            ],
          },
          {
            heading: 'Root Causes and the Right Order to Fix Them',
            paragraphs: [
              'The most common causes are cached header totals after editing lines, inconsistent rounding (summing unrounded intermediate results instead of the rounded BT-131 values), duplicated or missing exported lines, and custom code that back-calculates BT-106 from the gross total.',
              'Always fix the error at the source: correct the lines in your software, let it recalculate the header total and export again. Editing only BT-106 in an XML editor often creates the next error in the chain (BR-CO-13, BR-CO-15) because BT-109 and the VAT breakdown no longer match the corrected sum.',
            ],
            bullets: [
              'First add up every BT-131 value in the XML and compare with BT-106 — the difference usually equals the missing or duplicated line.',
              'Then check BT-109 (BR-CO-13) and the tax amounts, because a corrected line sum flows through the whole chain.',
              'For custom exports: always build BT-106 from the final rounded BT-131 values, never from raw values with more decimals.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-CO-10: field pair, syntax and permitted deviation',
          headers: ['Element', 'UBL 2.1', 'CII D16B'],
          rows: [
            ['BT-106 sum of line net amounts', 'cac:LegalMonetaryTotal/cbc:LineExtensionAmount', 'ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:LineTotalAmount'],
            ['BT-131 line net amount', 'cac:InvoiceLine/cbc:LineExtensionAmount', 'ram:SpecifiedLineTradeSettlement/ram:SpecifiedTradeSettlementLineMonetarySummation/ram:LineTotalAmount'],
            ['Permitted deviation', '€0.00 — no tolerance', '€0.00 — no tolerance'],
          ],
        },
        howToTitle: 'Find and Fix BR-CO-10 in Four Local Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and select the affected UBL or CII XML file; validation runs locally in your browser with no upload.',
          },
          {
            name: 'Read the gap between BT-106 and the BT-131 sum',
            text: 'Compare the reported BT-106 value with the sum of all BT-131 lines and look for the difference as the amount of a missing, duplicated or deleted line.',
          },
          {
            name: 'Correct the lines in your billing software',
            text: 'Fix the line list in the software (add, remove or re-sign a line) and let it recalculate the header total.',
          },
          {
            name: 'Re-export and re-check the totals chain',
            text: 'Validate the new file locally until BR-CO-10 disappears and BR-CO-13 plus the VAT rules stay clean as well.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-CO-10',
        faqs: [
          {
            q: 'Is there a one-cent rounding tolerance for BR-CO-10?',
            a: 'No. The rule requires BT-106 to equal the sum of all BT-131 values exactly. If you calculate lines with more decimals, round each line to two decimals first and then sum the rounded values.',
          },
          {
            q: 'Why does validation report BR-CO-10 and BR-CO-13 together?',
            a: 'Because BT-109 is derived from BT-106 minus document allowances (BT-107) plus document charges (BT-108). If BT-106 is wrong, or a discount was already deducted inside BT-106, both equations break.',
          },
          {
            q: 'May a line have a negative net amount?',
            a: 'Yes, for example correction or credit lines within an invoice. What matters is that BT-106 is the algebraic sum of all BT-131 values, including the negative ones.',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – EN 16931 Rules BR-CO-10 to BR-CO-16',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'German CIUS based on EN 16931, including the arithmetic rules for the totals chain.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Totals and Rule BR-CO-10',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Definitions of BT-106 and BT-131 and exact summation without tolerance.',
          },
        ],
      },
    },
  },

  // 3. BR-CO-13 (BT-109 = BT-106 - BT-107 + BT-108)
  {
    id: 'br-co-13-total-without-vat-bt109',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-13-bt109-beheben',
      'en-GB': 'fix-xrechnung-error-br-co-13-bt109',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally', 'einvoice-master-data-iban-vat'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-CO-13 beheben: Gesamtbetrag ohne USt. BT-109 falsch berechnet',
        seoTitle: 'BR-CO-13 Fehler beheben: BT-109 Berechnung | TabKlar',
        metaDescription:
          'BR-CO-13 heißt: BT-109 muss BT-106 minus Dokumentenrabatte BT-107 plus Dokumentenzuschläge BT-108 sein. Doppelt abgezogene Rabatte und fehlende Fracht lokal finden.',
        keywords: [
          'BR-CO-13 XRechnung Fehler',
          'BT-109 Gesamtbetrag ohne Umsatzsteuer',
          'BT-107 Dokumentenrabatt AllowanceTotalAmount',
          'BT-108 Dokumentenzuschlag ChargeTotalAmount',
          'TaxExclusiveAmount falsch berechnet',
        ],
        excerpt:
          'Praxisbeispiel aus einer Werbeagentur: Der Projektrabatt wird zweimal abgezogen — einmal in den Positionen und noch einmal als Dokumentenrabatt.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Admins',
        directAnswer:
          'Regel BR-CO-13 der EN 16931 verlangt exakt: Gesamtbetrag ohne Umsatzsteuer (BT-109) = Summe der Positions-Nettobeträge (BT-106) − Summe der Dokumentenrabatte (BT-107) + Summe der Dokumentenzuschläge (BT-108). In UBL sind das cbc:TaxExclusiveAmount = cbc:LineExtensionAmount − cbc:AllowanceTotalAmount + cbc:ChargeTotalAmount im cac:LegalMonetaryTotal, in CII ram:TaxBasisTotalAmount. Gibt es weder Rabatte noch Zuschläge auf Dokumentenebene, muss BT-109 exakt BT-106 entsprechen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Projektrabatt doppelt abgezogen, Fracht vergessen',
            paragraphs: [
              'Eine Werbeagentur aus Hamburg stellt eine Kampagne über 2.000,00 € netto in Rechnung (BT-106), gewährt einen Projektrabatt von 150,00 € auf Dokumentenebene (BT-107) und berechnet 49,00 € Versandkosten als Dokumentenzuschlag (BT-108). Korrekt ist BT-109 = 2.000,00 − 150,00 + 49,00 = 1.899,00 €. Das Programm zieht den Rabatt aber zusätzlich schon von den Positionspreisen ab und vergisst die Fracht in der Kopfberechnung — im XML steht BT-109 = 1.850,00 €, und die Prüfung meldet BR-CO-13.',
              'Der umgekehrte Fall ist genauso häufig: Ein Rabatt steht als cac:AllowanceCharge auf Dokumentenebene im XML, fehlt aber in der Summe BT-107 (AllowanceTotalAmount). Dann greifen BR-CO-11 (BT-107 muss die Summe aller Dokumentenrabatt-Beträge BT-92 sein) und BR-CO-13 gemeinsam; bei Zuschlägen sind es BR-CO-12 (BT-108 = Summe BT-99) und BR-CO-13.',
            ],
            codeExample: {
              label: 'UBL 2.1 LegalMonetaryTotal: falsche und korrekte BT-109-Berechnung',
              code: `<!-- Positionen BT-106 = 2000.00, Rabatt BT-107 = 150.00, Zuschlag BT-108 = 49.00 -->
<!-- Fehler BR-CO-13: Rabatt doppelt abgezogen, Fracht fehlt -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">2000.00</cbc:LineExtensionAmount>   <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1850.00</cbc:TaxExclusiveAmount>     <!-- BT-109 falsch -->
  <cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>   <!-- BT-107 -->
  <cbc:ChargeTotalAmount currencyID="EUR">49.00</cbc:ChargeTotalAmount>         <!-- BT-108 -->
</cac:LegalMonetaryTotal>

<!-- Korrekt: 2000.00 - 150.00 + 49.00 = 1899.00 -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">2000.00</cbc:LineExtensionAmount>   <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1899.00</cbc:TaxExclusiveAmount>     <!-- BT-109 -->
  <cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>   <!-- BT-107 -->
  <cbc:ChargeTotalAmount currencyID="EUR">49.00</cbc:ChargeTotalAmount>         <!-- BT-108 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Rabatt nur einmal: Entweder als Positionsrabatt (BT-136, wirkt auf BT-131) oder als Dokumentenrabatt (BT-92/BT-107) — nie beides für denselben Nachlass.',
              'Jeder Dokumentenrabatt und -zuschlag braucht eine eigene cac:AllowanceCharge-Angabe mit Betrag (BT-92/BT-99) und Steuerkategorie (BT-95/BT-102), sonst stimmen auch die Steuergruppen nicht.',
              'Fracht, Verpackung und Mindermengenzuschläge sind Dokumentenzuschläge (BT-108), keine Positionen — es sei denn, sie werden bewusst als eigene Rechnungsposition mit Menge und Preis geführt.',
              'TabKlar prüft die Gleichung lokal im Browser für UBL- und CII-XML und meldet nicht lesbare Dateien als Fehler (fail-closed); ZUGFeRD-PDFs werden nicht als PDF geprüft.',
            ],
          },
          {
            heading: 'Ursachen und Folgefehler in der Summenkette',
            paragraphs: [
              'Typische Ursachen sind Rabattlogiken, die im Programm sowohl auf Positions- als auch auf Kopfebene greifen, Zuschläge aus dem Versandmodul, die nicht in die XML-Kopfberechnung übernommen werden, sowie Prozentrabatte, die auf den Bruttobetrag statt auf die Nettosumme angewendet wurden.',
              'Ein falsches BT-109 zieht Folgefehler nach sich: Die Bemessungsgrundlage je Steuersatz (BT-116) muss zu BT-109 passen, und der Bruttobetrag BT-112 entsteht aus BT-109 + BT-110 (BR-CO-15). Korrigieren Sie deshalb immer Rabatt- und Zuschlagslogik im Programm und exportieren Sie neu, statt nur BT-109 im XML anzupassen.',
            ],
            bullets: [
              'Differenz ausrechnen: BT-106 − BT-107 + BT-108 − BT-109 ergibt den fehlenden oder doppelt gezählten Betrag.',
              'Prüfen, ob BT-107/BT-108 zu den einzelnen AllowanceCharge-Beträgen passen (BR-CO-11/BR-CO-12).',
              'Nach der Korrektur die Steueraufschlüsselung kontrollieren: Die Summe der BT-116-Bemessungsgrundlagen muss BT-109 ergeben.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die vier Beträge der BR-CO-13-Gleichung im Überblick',
          headers: ['Betrag', 'Bedeutung', 'UBL-Element im LegalMonetaryTotal'],
          rows: [
            ['BT-106', 'Summe aller Positions-Nettobeträge (BT-131)', 'cbc:LineExtensionAmount'],
            ['BT-107', 'Summe der Dokumentenrabatte (BT-92)', 'cbc:AllowanceTotalAmount'],
            ['BT-108', 'Summe der Dokumentenzuschläge (BT-99)', 'cbc:ChargeTotalAmount'],
            ['BT-109', 'Gesamtbetrag ohne USt. = BT-106 − BT-107 + BT-108', 'cbc:TaxExclusiveAmount'],
          ],
        },
        howToTitle: 'BR-CO-13 in vier Schritten lokal finden und beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal im Browser ohne Upload.',
          },
          {
            name: 'Die vier Beträge BT-106 bis BT-109 vergleichen',
            text: 'Rechnen Sie BT-106 − BT-107 + BT-108 nach und vergleichen Sie das Ergebnis mit dem gemeldeten BT-109; die Differenz ist der doppelt gezählte oder fehlende Betrag.',
          },
          {
            name: 'Rabatt- und Zuschlagslogik im Programm korrigieren',
            text: 'Entfernen Sie doppelte Rabatte, ergänzen Sie fehlende Zuschläge wie Fracht als Dokumentenzuschlag und lassen Sie die Kopfsummen neu berechnen.',
          },
          {
            name: 'Neu exportieren und Summenkette erneut prüfen',
            text: 'Prüfen Sie die neue Datei lokal, bis BR-CO-13 verschwindet und auch Steueraufschlüsselung und Bruttobetrag ohne Fehler bleiben.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-13',
        faqs: [
          {
            q: 'Was gilt, wenn es keine Rabatte und keine Zuschläge gibt?',
            a: 'Dann fehlen BT-107 und BT-108 im XML oder stehen auf 0, und BT-109 muss exakt BT-106 entsprechen. Weichen die beiden Werte trotzdem ab, liegt meist ein versteckter Rabatt in den Positionen oder eine veraltete Kopfsumme vor (siehe auch BR-CO-10).',
          },
          {
            q: 'Gehört Skonto in BT-107?',
            a: 'Nein. Skonto ist ein Zahlungsabzug für frühe Zahlung und wird in der XRechnung als #SKONTO#-Angabe in den Zahlungsbedingungen (BT-20) ausgewiesen, nicht als Dokumentenrabatt. BT-107 enthält nur unbedingte Nachlässe auf Dokumentenebene.',
          },
          {
            q: 'Warum meldet die Prüfung zusätzlich Fehler in der Steueraufschlüsselung?',
            a: 'Weil die Bemessungsgrundlagen der Steuergruppen (BT-116) zusammen BT-109 ergeben müssen und jeder Dokumentenrabatt bzw. -zuschlag einer Steuerkategorie zugeordnet ist. Ändert sich BT-109, müssen auch BT-116 und die Steuerbeträge neu berechnet werden.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – EN-16931-Regeln BR-CO-11 bis BR-CO-13',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Deutsche CIUS auf Basis der EN 16931 inklusive Dokumentenrabatten und -zuschlägen.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Document Level Allowances and Charges',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Definitionen von BT-107, BT-108 und BT-109 sowie deren Steuerkategorien.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-CO-13: Total Without VAT BT-109 Calculated Incorrectly',
        seoTitle: 'Fix BR-CO-13 Error: BT-109 Calculation | TabKlar',
        metaDescription:
          'BR-CO-13 means BT-109 must equal BT-106 minus document allowances BT-107 plus document charges BT-108. Find double-counted discounts and missing freight locally.',
        keywords: [
          'fix BR-CO-13 e-invoice error',
          'BT-109 invoice total without VAT',
          'BT-107 document allowances AllowanceTotalAmount',
          'BT-108 document charges ChargeTotalAmount',
          'TaxExclusiveAmount miscalculated',
        ],
        excerpt:
          'Agency example: the project discount is deducted twice — once inside the line prices and again as a document-level allowance.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'EN 16931 rule BR-CO-13 requires an exact equation: Invoice total amount without VAT (BT-109) = Sum of invoice line net amount (BT-106) − Sum of allowances on document level (BT-107) + Sum of charges on document level (BT-108). In UBL that is cbc:TaxExclusiveAmount = cbc:LineExtensionAmount − cbc:AllowanceTotalAmount + cbc:ChargeTotalAmount inside cac:LegalMonetaryTotal; in CII it is ram:TaxBasisTotalAmount. With no document allowances or charges at all, BT-109 must equal BT-106 exactly.',
        sections: [
          {
            heading: 'Real-World Case: Project Discount Deducted Twice, Freight Forgotten',
            paragraphs: [
              'A Hamburg advertising agency invoices a campaign at €2,000.00 net (BT-106), grants a €150.00 project discount at document level (BT-107) and charges €49.00 shipping as a document charge (BT-108). The correct total is BT-109 = 2,000.00 − 150.00 + 49.00 = €1,899.00. But the software also deducts the discount from the line prices and forgets the freight in the header calculation, so the XML shows BT-109 = €1,850.00 and validation reports BR-CO-13.',
              'The mirror image is just as common: an allowance exists as a document-level cac:AllowanceCharge in the XML but is missing from the BT-107 total (AllowanceTotalAmount). Then BR-CO-11 (BT-107 must equal the sum of document allowance amounts BT-92) and BR-CO-13 fire together; for charges the pair is BR-CO-12 (BT-108 = sum of BT-99) and BR-CO-13.',
            ],
            codeExample: {
              label: 'UBL 2.1 LegalMonetaryTotal: wrong and correct BT-109 calculation',
              code: `<!-- Lines BT-106 = 2000.00, allowance BT-107 = 150.00, charge BT-108 = 49.00 -->
<!-- BR-CO-13 error: discount deducted twice, freight missing -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">2000.00</cbc:LineExtensionAmount>   <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1850.00</cbc:TaxExclusiveAmount>     <!-- BT-109 wrong -->
  <cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>   <!-- BT-107 -->
  <cbc:ChargeTotalAmount currencyID="EUR">49.00</cbc:ChargeTotalAmount>         <!-- BT-108 -->
</cac:LegalMonetaryTotal>

<!-- Correct: 2000.00 - 150.00 + 49.00 = 1899.00 -->
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">2000.00</cbc:LineExtensionAmount>   <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1899.00</cbc:TaxExclusiveAmount>     <!-- BT-109 -->
  <cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>   <!-- BT-107 -->
  <cbc:ChargeTotalAmount currencyID="EUR">49.00</cbc:ChargeTotalAmount>         <!-- BT-108 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Discount only once: either as a line allowance (BT-136, affecting BT-131) or as a document allowance (BT-92/BT-107) — never both for the same reduction.',
              'Every document allowance and charge needs its own cac:AllowanceCharge entry with amount (BT-92/BT-99) and VAT category (BT-95/BT-102), otherwise the VAT breakdown breaks too.',
              'Freight, packaging and small-order surcharges are document charges (BT-108), not lines — unless you deliberately invoice them as a separate line with quantity and price.',
              'TabKlar checks the equation locally in your browser for UBL and CII XML and reports unreadable files as errors (fail-closed); ZUGFeRD PDFs are not checked as PDFs.',
            ],
          },
          {
            heading: 'Root Causes and Knock-On Errors in the Totals Chain',
            paragraphs: [
              'Typical causes are discount logic that applies at both line and header level, surcharges from a shipping module that never reach the XML header calculation, and percentage discounts applied to the gross amount instead of the net sum.',
              'A wrong BT-109 causes follow-up errors: the taxable amount per VAT category (BT-116) must add up to BT-109, and the gross total BT-112 is BT-109 + BT-110 (BR-CO-15). So always fix the allowance and charge logic in your software and re-export, rather than patching BT-109 in the XML.',
            ],
            bullets: [
              'Compute the difference: BT-106 − BT-107 + BT-108 − BT-109 gives the missing or double-counted amount.',
              'Check whether BT-107/BT-108 match the individual AllowanceCharge amounts (BR-CO-11/BR-CO-12).',
              'After fixing, verify the VAT breakdown: the BT-116 taxable amounts must sum to BT-109.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'The four amounts in the BR-CO-13 equation at a glance',
          headers: ['Amount', 'Meaning', 'UBL element in LegalMonetaryTotal'],
          rows: [
            ['BT-106', 'Sum of all line net amounts (BT-131)', 'cbc:LineExtensionAmount'],
            ['BT-107', 'Sum of document-level allowances (BT-92)', 'cbc:AllowanceTotalAmount'],
            ['BT-108', 'Sum of document-level charges (BT-99)', 'cbc:ChargeTotalAmount'],
            ['BT-109', 'Total without VAT = BT-106 − BT-107 + BT-108', 'cbc:TaxExclusiveAmount'],
          ],
        },
        howToTitle: 'Find and Fix BR-CO-13 in Four Local Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and select the UBL or CII XML file; validation runs locally in your browser with no upload.',
          },
          {
            name: 'Compare the four amounts BT-106 to BT-109',
            text: 'Recalculate BT-106 − BT-107 + BT-108 and compare with the reported BT-109; the difference is the double-counted or missing amount.',
          },
          {
            name: 'Fix allowance and charge logic in your software',
            text: 'Remove duplicate discounts, add missing charges such as freight as document charges and let the software recalculate the header totals.',
          },
          {
            name: 'Re-export and re-check the totals chain',
            text: 'Validate the new file locally until BR-CO-13 disappears and the VAT breakdown and gross total stay clean as well.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-CO-13',
        faqs: [
          {
            q: 'What applies when there are no allowances and no charges?',
            a: 'Then BT-107 and BT-108 are absent or zero, and BT-109 must equal BT-106 exactly. If the two still differ, there is usually a hidden discount inside the lines or a stale header total (see also BR-CO-10).',
          },
          {
            q: 'Does an early-payment discount (Skonto) belong in BT-107?',
            a: 'No. Skonto is a deduction for paying early and is stated in XRechnung as a #SKONTO# entry in the payment terms (BT-20), not as a document allowance. BT-107 only holds unconditional document-level reductions.',
          },
          {
            q: 'Why does validation also flag the VAT breakdown?',
            a: 'Because the taxable amounts of the VAT categories (BT-116) must sum to BT-109, and every document allowance or charge is assigned to a VAT category. When BT-109 changes, BT-116 and the tax amounts must be recalculated too.',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – EN 16931 Rules BR-CO-11 to BR-CO-13',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'German CIUS based on EN 16931, including document-level allowances and charges.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Document Level Allowances and Charges',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Definitions of BT-107, BT-108 and BT-109 and their VAT categories.',
          },
        ],
      },
    },
  },

  // 4. BR-DE-19 / BR-DE-20 (SEPA IBAN BT-84 / BT-91, codes 58/59)
  {
    id: 'br-de-19-20-sepa-iban-bt84-bt91',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-19-br-de-20-sepa-iban-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-19-br-de-20-sepa-iban',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['einvoice-master-data-iban-vat', 'check-xrechnung-locally', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-19 & BR-DE-20 beheben: Ungültige SEPA-IBAN bei Zahlungsart 58/59',
        seoTitle: 'BR-DE-19 & BR-DE-20 SEPA-IBAN Fehler beheben | TabKlar',
        metaDescription:
          'BR-DE-19 prüft die IBAN in BT-84 (SEPA-Überweisung, Code 58), BR-DE-20 die IBAN in BT-91 (Lastschrift, Code 59). Fehler lokal finden und beheben.',
        keywords: [
          'BR-DE-19 XRechnung IBAN',
          'BR-DE-20 SEPA Lastschrift BT-91',
          'BT-84 Payment account identifier IBAN',
          'Zahlungsart 58 59 XRechnung',
          'IBAN Prüfziffer E-Rechnung Fehler',
        ],
        excerpt:
          'Praxisbeispiel aus der Hausverwaltung: Die IBAN wird mit Leerzeichen aus dem Briefkopf kopiert — die Rechnung geht durch, die Zahlung aber nicht.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & Stammdatenpflege',
        directAnswer:
          'Zwei Warnregeln der XRechnung prüfen SEPA-IBANs: BR-DE-19 verlangt, dass die Kontokennung des Zahlungsempfängers (BT-84) eine korrekte IBAN enthält, wenn die Zahlungsart (BT-81) mit Code 58 eine SEPA-Überweisung fordert. BR-DE-20 verlangt dasselbe für die Kennung des belasteten Kontos (BT-91) bei Code 59, der SEPA-Lastschrift. „Korrekt“ heißt: gültige Länderlänge und gültige Prüfziffern nach ISO 13616 — geschrieben als eine zusammenhängende Zeichenkette ohne Leerzeichen.',
        sections: [
          {
            heading: 'Praxisbeispiel: IBAN mit Leerzeichen aus dem Briefkopf übernommen',
            paragraphs: [
              'Eine Hausverwaltung aus Leipzig stellt ihre Bankverbindung auf ein neues Konto um und trägt die IBAN im Programm so ein, wie sie im Briefkopf steht: in Vierergruppen mit Leerzeichen. Die nächste XRechnung an einen gewerblichen Mieter enthält Zahlungsart 58 (SEPA-Überweisung) und in BT-84 die IBAN samt Leerzeichen. Die Prüfung meldet BR-DE-19 als Warnung — die Rechnung ist formal nicht ungültig, aber das Zahlungssystem des Mieters kann die Kontokennung nicht als IBAN lesen und überweist nicht.',
              'Bei Lastschriften ist die Lage spiegelbildlich: Steht Zahlungsart 59 im XML, prüft BR-DE-20 die IBAN des Käufers in BT-91. Ein Zahlendreher beim Erfassen des Kundenmandats oder eine alte, durch eine Fusion geänderte Bankleitzahl führt zur Warnung — und im Ernstfall zu einer fehlgeschlagenen Abbuchung mit Rücklastschriftgebühren.',
            ],
            codeExample: {
              label: 'UBL 2.1 PaymentMeans: Code 58 mit BT-84 und Code 59 mit BT-91',
              code: `<!-- Warnung BR-DE-19: Leerzeichen und falsche Prüfziffer in BT-84 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 SEPA-Überweisung -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE88 3704 0044 0532 0130 00</cbc:ID>          <!-- BT-84 ungültig -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>

<!-- Korrekt: eine Zeichenkette, gültige Prüfziffern -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>               <!-- BT-84 -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>

<!-- SEPA-Lastschrift: Code 59, Gläubiger-ID BT-90, Käufer-IBAN BT-91 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>          <!-- BT-81 SEPA-Lastschrift -->
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-2026-0815</cbc:ID>                     <!-- BT-89 Mandatsreferenz -->
    <cac:PayerFinancialAccount>
      <cbc:ID>DE89370400440532013000</cbc:ID>             <!-- BT-91 -->
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>`,
            },
            bullets: [
              'IBAN immer ohne Leerzeichen und ohne „IBAN:“-Vorsatz exportieren; die Vierergruppierung ist nur eine Druckdarstellung.',
              'Code 58 (SEPA-Überweisung) braucht die Empfänger-IBAN in BT-84 (BG-17); Code 59 (SEPA-Lastschrift) braucht Gläubiger-ID (BT-90), Mandatsreferenz (BT-89) und Käufer-IBAN in BT-91 (BG-19).',
              'Code 30 ist die allgemeine Überweisung — BR-DE-19 greift nur bei 58. Wer SEPA meint, sollte 58 verwenden und eine gültige IBAN liefern statt auf 30 auszuweichen.',
              'TabKlar prüft UBL- und CII-XML lokal im Browser, sodass IBANs das Gerät nicht verlassen (fail-closed bei nicht lesbaren Dateien; keine ZUGFeRD-PDF-Prüfung).',
            ],
          },
          {
            heading: 'Ursachen: Zahlendreher, alte Konten und falsche Zahlungsart',
            paragraphs: [
              'Die häufigsten Ursachen sind manuell abgetippte IBANs mit Zahlendrehern, Leerzeichen aus kopierten Briefköpfen, veraltete Konten nach Bankfusionen, eine Kontonummer statt einer IBAN sowie die falsche Zahlungsart: Steht 58 im XML, obwohl per Lastschrift eingezogen wird, prüft die Regel das falsche Feld und die eigentliche Abbuchungs-IBAN fehlt.',
              'Beide Regeln sind Warnungen, keine fatalen Fehler. Ignorieren ist trotzdem teuer: Die Rechnung wird angenommen, aber nicht bezahlt — oder die Lastschrift platzt. Korrigieren Sie die IBAN in den Stammdaten (eigenes Konto für BT-84, Kundenmandat für BT-91) und exportieren Sie neu, statt die XML-Datei von Hand zu ändern.',
            ],
            bullets: [
              'IBAN aus dem Onlinebanking oder der Bankkarte übernehmen, nicht aus alten Briefköpfen oder E-Mails abtippen.',
              'Nach Bankfusionen und Kontowechseln die Stammdaten aller Kunden und des eigenen Kontos aktualisieren.',
              'Zahlungsart und Kontogruppe müssen zusammenpassen: 58 mit BG-17, 59 mit BG-19 — gemischte Gruppen melden zusätzliche BR-DE-Fehler.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'SEPA-Zahlungsarten in der XRechnung und ihre IBAN-Regeln',
          headers: ['Zahlungsart BT-81', 'Geprüfte IBAN', 'Regel und Schwere'],
          rows: [
            ['58 SEPA-Überweisung', 'BT-84 Empfängerkonto (BG-17)', 'BR-DE-19 (Warnung)'],
            ['59 SEPA-Lastschrift', 'BT-91 belastetes Käuferkonto (BG-19)', 'BR-DE-20 (Warnung)'],
            ['30 Überweisung (allgemein)', 'BT-84 muss vorhanden sein (BR-DE-23-a)', 'Keine IBAN-Prüfziffernregel'],
          ],
        },
        howToTitle: 'BR-DE-19/BR-DE-20 in vier Schritten lokal beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; IBANs bleiben dabei lokal in Ihrem Browser.',
          },
          {
            name: 'Regel und Feld ablesen: BT-84 oder BT-91',
            text: 'Prüfen Sie, ob BR-DE-19 (eigenes Konto, Code 58) oder BR-DE-20 (Käuferkonto, Code 59) gemeldet wird, und vergleichen Sie die IBAN Zeichen für Zeichen mit der Bankangabe.',
          },
          {
            name: 'IBAN in den Stammdaten korrigieren',
            text: 'Tragen Sie die IBAN ohne Leerzeichen im eigenen Firmenstamm bzw. im Kundenmandat ein und kontrollieren Sie die Zahlungsart 58 oder 59.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu und prüfen Sie lokal, bis keine der beiden Warnungen mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-19 und BR-DE-20',
        faqs: [
          {
            q: 'Sind BR-DE-19 und BR-DE-20 Fehler, die zur Ablehnung führen?',
            a: 'Nein, beide sind in der KoSIT-Konfiguration Warnungen. Die Rechnung bleibt formal gültig, aber die Zahlung kann scheitern, weil Banken und Zahlungssysteme eine lesbare IBAN mit gültigen Prüfziffern brauchen.',
          },
          {
            q: 'Warum wird meine IBAN mit Leerzeichen beanstandet, obwohl sie stimmt?',
            a: 'Die Vierergruppierung ist eine reine Druckdarstellung. Im XML muss die IBAN als zusammenhängende Zeichenkette stehen; mit Leerzeichen erkennt die Prüfung sie nicht als korrekte IBAN und meldet BR-DE-19 bzw. BR-DE-20.',
          },
          {
            q: 'Was ist der Unterschied zwischen Zahlungsart 30 und 58?',
            a: 'Code 30 ist die allgemeine Überweisung, Code 58 ausdrücklich die SEPA-Überweisung. Nur bei 58 prüft BR-DE-19 die IBAN in BT-84. Bei beiden Codes muss die Kontogruppe BG-17 mit BT-84 vorhanden sein (BR-DE-23-a).',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Regeln BR-DE-19 und BR-DE-20 (SEPA-IBAN)',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Definition der Zahlungsarten 58/59 und der IBAN-Felder BT-84/BT-91.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Payment Instructions (BG-16 bis BG-19)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Aufbau der Zahlungsangaben und Zuordnung der Kontogruppen zur Zahlungsart.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-19 & BR-DE-20: Invalid SEPA IBAN for Payment Means 58/59',
        seoTitle: 'Fix BR-DE-19 & BR-DE-20 SEPA IBAN Errors | TabKlar',
        metaDescription:
          'BR-DE-19 checks the IBAN in BT-84 (SEPA credit transfer, code 58), BR-DE-20 the IBAN in BT-91 (direct debit, code 59). Find and fix errors locally.',
        keywords: [
          'fix BR-DE-19 XRechnung IBAN',
          'BR-DE-20 SEPA direct debit BT-91',
          'BT-84 payment account identifier IBAN',
          'payment means code 58 59 XRechnung',
          'IBAN check digits e-invoice error',
        ],
        excerpt:
          'Property-management example: the IBAN is copied from the letterhead with spaces — the invoice is accepted, but the payment never happens.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Two XRechnung warning rules check SEPA IBANs: BR-DE-19 requires the payee payment account identifier (BT-84) to contain a correct IBAN when the payment means type code (BT-81) demands a SEPA credit transfer with code 58. BR-DE-20 requires the same for the debited account identifier (BT-91) under code 59, the SEPA direct debit. "Correct" means valid country length and valid check digits under ISO 13616, written as one continuous string without spaces.',
        sections: [
          {
            heading: 'Real-World Case: IBAN Copied from the Letterhead with Spaces',
            paragraphs: [
              'A Leipzig property management firm moves to a new bank account and enters the IBAN into its software exactly as printed on the letterhead: in groups of four separated by spaces. The next XRechnung to a commercial tenant carries payment means 58 (SEPA credit transfer) and the spaced IBAN in BT-84. Validation reports BR-DE-19 as a warning — the invoice is not formally invalid, but the tenant payment system cannot read the account identifier as an IBAN and never pays.',
              'For direct debits the picture is mirrored: with payment means 59 in the XML, BR-DE-20 checks the buyer IBAN in BT-91. Transposed digits when capturing the customer mandate, or an old bank code changed by a bank merger, triggers the warning — and in the worst case a failed debit with return fees.',
            ],
            codeExample: {
              label: 'UBL 2.1 PaymentMeans: code 58 with BT-84 and code 59 with BT-91',
              code: `<!-- BR-DE-19 warning: spaces and wrong check digits in BT-84 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 SEPA credit transfer -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE88 3704 0044 0532 0130 00</cbc:ID>          <!-- BT-84 invalid -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>

<!-- Correct: one continuous string, valid check digits -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>               <!-- BT-84 -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>

<!-- SEPA direct debit: code 59, creditor ID BT-90, buyer IBAN BT-91 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>          <!-- BT-81 SEPA direct debit -->
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-2026-0815</cbc:ID>                     <!-- BT-89 mandate reference -->
    <cac:PayerFinancialAccount>
      <cbc:ID>DE89370400440532013000</cbc:ID>             <!-- BT-91 -->
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>`,
            },
            bullets: [
              'Always export the IBAN without spaces and without an "IBAN:" prefix; grouping in fours is only a print layout.',
              'Code 58 (SEPA credit transfer) needs the payee IBAN in BT-84 (BG-17); code 59 (SEPA direct debit) needs the creditor identifier (BT-90), mandate reference (BT-89) and buyer IBAN in BT-91 (BG-19).',
              'Code 30 is the generic credit transfer — BR-DE-19 only applies to 58. If you mean SEPA, use 58 with a valid IBAN instead of dodging to 30.',
              'TabKlar validates UBL and CII XML locally in your browser, so IBANs never leave your device (fail-closed on unreadable files; no ZUGFeRD PDF checking).',
            ],
          },
          {
            heading: 'Root Causes: Transposed Digits, Stale Accounts, Wrong Payment Means',
            paragraphs: [
              'The most common causes are manually typed IBANs with transposed digits, spaces copied from letterheads, stale accounts after bank mergers, a plain account number instead of an IBAN, and the wrong payment means: if the XML says 58 while you actually collect by direct debit, the rule checks the wrong field and the real debit IBAN is missing.',
              'Both rules are warnings, not fatal errors. Ignoring them is still expensive: the invoice is accepted but not paid, or the direct debit bounces. Correct the IBAN in your master data (your own account for BT-84, the customer mandate for BT-91) and re-export instead of hand-editing the XML file.',
            ],
            bullets: [
              'Copy IBANs from online banking or the bank card, not from old letterheads or emails.',
              'After bank mergers and account changes, update master data for your own account and every customer mandate.',
              'Payment means and account group must match: 58 with BG-17, 59 with BG-19 — mixed groups trigger additional BR-DE errors.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'SEPA payment means in XRechnung and their IBAN rules',
          headers: ['Payment means BT-81', 'IBAN checked', 'Rule and severity'],
          rows: [
            ['58 SEPA credit transfer', 'BT-84 payee account (BG-17)', 'BR-DE-19 (warning)'],
            ['59 SEPA direct debit', 'BT-91 debited buyer account (BG-19)', 'BR-DE-20 (warning)'],
            ['30 Credit transfer (generic)', 'BT-84 must be present (BR-DE-23-a)', 'No IBAN check-digit rule'],
          ],
        },
        howToTitle: 'Fix BR-DE-19/BR-DE-20 in Four Local Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and select the UBL or CII XML file; IBANs stay local in your browser throughout.',
          },
          {
            name: 'Read which rule and field fired: BT-84 or BT-91',
            text: 'Check whether BR-DE-19 (your account, code 58) or BR-DE-20 (buyer account, code 59) is reported, and compare the IBAN character by character with the bank record.',
          },
          {
            name: 'Correct the IBAN in master data',
            text: 'Enter the IBAN without spaces in your company master data or the customer mandate, and verify payment means 58 or 59.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again and check locally until neither warning appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-19 and BR-DE-20',
        faqs: [
          {
            q: 'Do BR-DE-19 and BR-DE-20 cause rejection?',
            a: 'No, both are warnings in the KoSIT configuration. The invoice stays formally valid, but payment can fail because banks and payment systems need a readable IBAN with valid check digits.',
          },
          {
            q: 'Why is my IBAN flagged when the digits are right but grouped with spaces?',
            a: 'Grouping in fours is purely a print layout. In XML the IBAN must be one continuous string; with spaces, validation does not recognise it as a correct IBAN and reports BR-DE-19 or BR-DE-20.',
          },
          {
            q: 'What is the difference between payment means 30 and 58?',
            a: 'Code 30 is the generic credit transfer, code 58 is explicitly the SEPA credit transfer. Only for 58 does BR-DE-19 check the IBAN in BT-84. For both codes the account group BG-17 with BT-84 must be present (BR-DE-23-a).',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Rules BR-DE-19 and BR-DE-20 (SEPA IBAN)',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative definitions of payment means 58/59 and IBAN fields BT-84/BT-91.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Payment Instructions (BG-16 to BG-19)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Structure of payment instructions and how account groups map to payment means.',
          },
        ],
      },
    },
  },

  // 5. BR-DE-1 (BG-16 payment instructions) & BT-23 (BG-2 business process)
  {
    id: 'br-de-1-payment-instructions-bt23-process',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-1-bt23-prozesssteuerung-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-1-bt23-business-process',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'einvoice-master-data-iban-vat', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-1 & fehlendes BT-23 beheben: Zahlungsangaben und Prozesssteuerung',
        seoTitle: 'BR-DE-1 & BT-23 Prozesssteuerung beheben | TabKlar',
        metaDescription:
          'BR-DE-1: Zahlungsangaben BG-16 fehlen. Fehlt die Prozesskennung BT-23 (BG-2), greift PEPPOL-EN16931-R001. Beide Fälle unterscheiden und lokal beheben.',
        keywords: [
          'BR-DE-1 XRechnung Zahlungsangaben BG-16',
          'BT-23 Business process type fehlt',
          'BG-2 Prozesssteuerung ProfileID',
          'PEPPOL-EN16931-R001 BT-23',
          'urn fdc peppol billing 01 1.0',
        ],
        excerpt:
          'Praxisbeispiel aus dem Maschinenbau: Die Exportvorlage lässt sowohl die Zahlungsangaben als auch die Prozesskennung weg — zwei verschiedene Fehler mit ähnlichem Klang.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Admins',
        directAnswer:
          'Zwei oft verwechselte Befunde: BR-DE-1 ist ein fataler Fehler und heißt „Eine Rechnung muss Angaben zu den Zahlungsangaben (BG-16) enthalten“ — mindestens die Zahlungsart (BT-81), bei Überweisung zusätzlich die Kontogruppe BG-17 mit IBAN (BT-84). Fehlt dagegen die Prozesskennung „Business process type“ (BT-23) in der Prozesssteuerung (BG-2), meldet die Prüfung PEPPOL-EN16931-R001, und in der XRechnung 3.0 ist BT-23 Pflicht (Kardinalität 1..1). Üblicher Wert ist „urn:fdc:peppol.eu:2017:poacc:billing:01:1.0“, sofern der Käufer keinen eigenen Prozess vorgibt.',
        sections: [
          {
            heading: 'Praxisbeispiel: Vorlage ohne Zahlungsblock und ohne Prozesskennung',
            paragraphs: [
              'Ein Maschinenbauer aus Augsburg baut eine eigene XML-Vorlage für Rechnungen an einen Großkunden. Positionen, Steuern und Leitweg-ID stimmen, aber die Vorlage enthält weder einen Zahlungsblock noch die Prozesssteuerung im Kopf. Die Prüfung meldet gleich zwei Befunde: BR-DE-1, weil die Zahlungsangaben (BG-16) komplett fehlen, und PEPPOL-EN16931-R001, weil BT-23 nicht angegeben ist. Der Kunde kann die Rechnung weder einem Prozess zuordnen noch bezahlen, weil Zahlungsart und IBAN fehlen.',
              'In vielen Programmen entstehen beide Lücken aus derselben Ursache: Das Zielformat steht auf „EN 16931 allgemein“ statt auf „XRechnung 3.0“. In der Basisnorm ist BG-16 optional und BT-23 nicht zwingend; erst das deutsche Profil macht Zahlungsangaben zur Pflicht und BT-23 zum Pflichtfeld. Wer nur einen der beiden Befunde behebt, bekommt die Datei beim nächsten Versuch erneut zurück.',
            ],
            codeExample: {
              label: 'UBL 2.1: Prozesssteuerung BG-2 (BT-23/BT-24) und Zahlungsangaben BG-16',
              code: `<!-- Fehler: BT-23 fehlt (PEPPOL-EN16931-R001), nur BT-24 vorhanden -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- Korrekt: BT-23 (ProfileID) plus BT-24 (CustomizationID) -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
<cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>

<!-- Fehler BR-DE-1: kein cac:PaymentMeans-Block (BG-16) in der Rechnung -->
<!-- Korrekt: Zahlungsart BT-81 = 58 mit Empfängerkonto BG-17 / BT-84 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>               <!-- BT-84 -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'BT-23 steht in UBL als cbc:ProfileID, in CII als ram:ID in ram:BusinessProcessSpecifiedDocumentContextParameter — nicht mit BT-24 (CustomizationID) verwechseln.',
              'BT-23 beschreibt den Geschäftsprozess und wird vom Käufer vorgegeben; ohne Vorgabe den üblichen Peppol-Billing-Wert urn:fdc:peppol.eu:2017:poacc:billing:01:1.0 verwenden.',
              'BG-16 braucht immer die Zahlungsart BT-81; dazu passend BG-17 (Überweisung 30/58), BG-18 (Karte) oder BG-19 (Lastschrift 59) — falsche Kombinationen melden weitere BR-DE-Regeln.',
              'TabKlar prüft UBL- und CII-XML lokal im Browser und meldet nicht lesbare Dateien als Fehler statt als gültig (fail-closed); ZUGFeRD-PDFs werden nicht als PDF geprüft.',
            ],
          },
          {
            heading: 'Ursachen und Abgrenzung der beiden Befunde',
            paragraphs: [
              'BR-DE-1 entsteht, wenn Zahlungsdaten nur im PDF-Briefkopf oder im E-Mail-Text stehen, das Programm sie aber nicht in den XML-Zahlungsblock übernimmt — oder wenn eine Rechnung als „bereits bezahlt“ markiert und der Zahlungsblock deshalb weggelassen wird. Auch dann verlangt die XRechnung BG-16; die Zahlungsart muss trotzdem angegeben werden.',
              'Ein fehlendes BT-23 entsteht meist durch Vorlagen aus der Zeit vor XRechnung 3.0 oder durch Exporte im allgemeinen EN-16931-Profil. Prüfen Sie im Programm zuerst das Zielformat: Steht es auf XRechnung 3.0, setzen gute Programme BT-23 und BT-24 automatisch und übernehmen die Zahlungsangaben aus den Stammdaten. Bleiben die Befunde, fehlen meist IBAN oder Zahlungsart in den Firmen- bzw. Kundenstammdaten.',
            ],
            bullets: [
              'Zielformat im Programm auf XRechnung 3.0 stellen, nicht auf EN 16931 allgemein oder Peppol, wenn der Empfänger eine XRechnung verlangt.',
              'Zahlungsart und IBAN in den Stammdaten pflegen, damit BG-16 bei jedem Export automatisch entsteht.',
              'Gibt der Käufer eine eigene Prozesskennung vor, diese exakt übernehmen statt den Standardwert zu verwenden.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-DE-1 und fehlendes BT-23 im Vergleich',
          headers: ['Befund', 'Bedeutung', 'Behebung'],
          rows: [
            ['BR-DE-1 (Fehler)', 'Zahlungsangaben BG-16 fehlen komplett', 'Zahlungsart BT-81 plus passende Kontogruppe (z. B. BG-17 mit BT-84) ergänzen'],
            ['PEPPOL-EN16931-R001', 'Prozesskennung BT-23 in BG-2 fehlt', 'cbc:ProfileID bzw. CII-BusinessProcess-Parameter mit Prozesswert setzen'],
            ['BR-DE-21 (Warnung)', 'Spezifikationskennung BT-24 ist keine XRechnung-Kennung', 'BT-24 auf die XRechnung-3.0-Kennung setzen'],
          ],
        },
        howToTitle: 'BR-DE-1 und BT-23 in vier Schritten lokal beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal im Browser ohne Upload.',
          },
          {
            name: 'Befunde trennen: BG-16 oder BT-23',
            text: 'Lesen Sie ab, ob BR-DE-1 (Zahlungsangaben fehlen), PEPPOL-EN16931-R001 (BT-23 fehlt) oder beide gemeldet werden.',
          },
          {
            name: 'Zielformat und Stammdaten im Programm korrigieren',
            text: 'Stellen Sie das Exportformat auf XRechnung 3.0 und pflegen Sie Zahlungsart, IBAN und gegebenenfalls die vom Käufer vorgegebene Prozesskennung in den Stammdaten.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu und prüfen Sie lokal, bis BR-DE-1 und der BT-23-Befund verschwinden und keine weiteren Zahlungsregeln anschlagen.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-1 und BT-23',
        faqs: [
          {
            q: 'Ist BR-DE-1 der Fehler für ein fehlendes BT-23?',
            a: 'Nein. BR-DE-1 verlangt die Zahlungsangaben (BG-16). Ein fehlendes BT-23 in der Prozesssteuerung (BG-2) meldet die Regel PEPPOL-EN16931-R001; in der XRechnung 3.0 ist BT-23 zusätzlich als Pflichtfeld (Kardinalität 1..1) definiert.',
          },
          {
            q: 'Welchen Wert trage ich in BT-23 ein, wenn der Käufer nichts vorgibt?',
            a: 'Den üblichen Wert für den Peppol-Billing-Prozess: urn:fdc:peppol.eu:2017:poacc:billing:01:1.0. Gibt der Käufer eine eigene Prozesskennung vor, ist diese exakt zu übernehmen, weil er die Rechnung darüber seinem Ablauf zuordnet.',
          },
          {
            q: 'Brauche ich BG-16 auch, wenn die Rechnung schon bezahlt ist?',
            a: 'Ja. BR-DE-1 verlangt Zahlungsangaben in jeder XRechnung, unabhängig vom Zahlungsstand. Geben Sie die Zahlungsart (BT-81) und die passende Kontogruppe an; einen bereits gezahlten Betrag weist BT-113 (Vorauszahlung) aus.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Regel BR-DE-1 (BG-16) und Pflichtfeld BT-23',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Definition der Zahlungsangaben und der Prozesssteuerung BG-2.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Business Process Type (BT-23) und Regel R001',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Üblicher Prozesswert urn:fdc:peppol.eu:2017:poacc:billing:01:1.0 und seine Verwendung.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-1 & Missing BT-23: Payment Instructions and Process Control',
        seoTitle: 'Fix BR-DE-1 & BT-23 Process Control Errors | TabKlar',
        metaDescription:
          'BR-DE-1: payment instructions BG-16 are missing. If process type BT-23 (BG-2) is missing instead, PEPPOL-EN16931-R001 fires. Tell both apart, fix locally.',
        keywords: [
          'BR-DE-1 XRechnung payment instructions BG-16',
          'BT-23 business process type missing',
          'BG-2 process control ProfileID',
          'PEPPOL-EN16931-R001 BT-23',
          'urn fdc peppol billing 01 1.0',
        ],
        excerpt:
          'Machinery example: the export template omits both the payment block and the process identifier — two different errors that sound alike.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Two findings are often confused: BR-DE-1 is a fatal error stating that an invoice must contain payment instructions (BG-16) — at minimum the payment means type code (BT-81), plus the credit transfer group BG-17 with IBAN (BT-84) for transfers. If instead the business process type (BT-23) in the process control group (BG-2) is missing, validation reports PEPPOL-EN16931-R001, and in XRechnung 3.0 BT-23 is mandatory (cardinality 1..1). The usual value is "urn:fdc:peppol.eu:2017:poacc:billing:01:1.0" unless the buyer specifies its own process.',
        sections: [
          {
            heading: 'Real-World Case: Template Without Payment Block or Process Identifier',
            paragraphs: [
              'An Augsburg machinery manufacturer builds a custom XML template for invoices to a key account. Lines, taxes and Leitweg-ID are correct, but the template contains neither a payment block nor the process control header. Validation reports two findings at once: BR-DE-1 because payment instructions (BG-16) are missing entirely, and PEPPOL-EN16931-R001 because BT-23 is not stated. The customer can neither route the invoice to a process nor pay it, because payment means and IBAN are absent.',
              'In many software products both gaps share one cause: the target format is set to "EN 16931 generic" instead of "XRechnung 3.0". In the base norm BG-16 is optional and BT-23 is not mandatory; only the German profile makes payment instructions compulsory and BT-23 a required field. Fixing just one of the two findings gets the file returned again on the next attempt.',
            ],
            codeExample: {
              label: 'UBL 2.1: process control BG-2 (BT-23/BT-24) and payment instructions BG-16',
              code: `<!-- Error: BT-23 missing (PEPPOL-EN16931-R001), only BT-24 present -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- Correct: BT-23 (ProfileID) plus BT-24 (CustomizationID) -->
<cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
<cbc:ProfileID>urn:fdc:peppol.eu:2017:poacc:billing:01:1.0</cbc:ProfileID>

<!-- BR-DE-1 error: no cac:PaymentMeans block (BG-16) in the invoice -->
<!-- Correct: payment means BT-81 = 58 with payee account BG-17 / BT-84 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>               <!-- BT-84 -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'BT-23 is cbc:ProfileID in UBL and ram:ID inside ram:BusinessProcessSpecifiedDocumentContextParameter in CII — do not confuse it with BT-24 (CustomizationID).',
              'BT-23 identifies the business process and is specified by the buyer; without a buyer value, use the usual Peppol billing value urn:fdc:peppol.eu:2017:poacc:billing:01:1.0.',
              'BG-16 always needs the payment means code BT-81, matched by BG-17 (transfer 30/58), BG-18 (card) or BG-19 (direct debit 59) — wrong combinations trigger further BR-DE rules.',
              'TabKlar validates UBL and CII XML locally in your browser and reports unreadable files as errors rather than valid (fail-closed); ZUGFeRD PDFs are not checked as PDFs.',
            ],
          },
          {
            heading: 'Root Causes and How the Two Findings Differ',
            paragraphs: [
              'BR-DE-1 arises when payment details exist only on the PDF letterhead or in the email text but the software never writes them into the XML payment block — or when an invoice is marked "already paid" and the payment block is dropped for that reason. XRechnung still requires BG-16; the payment means must be stated regardless.',
              'A missing BT-23 usually comes from templates predating XRechnung 3.0 or from exports in the generic EN 16931 profile. Check the target format in your software first: set to XRechnung 3.0, good products write BT-23 and BT-24 automatically and take payment instructions from master data. If the findings persist, the IBAN or payment means is usually missing in company or customer master data.',
            ],
            bullets: [
              'Set the export format to XRechnung 3.0, not generic EN 16931 or Peppol, when the buyer requires an XRechnung.',
              'Maintain payment means and IBAN in master data so BG-16 is generated on every export.',
              'If the buyer specifies its own process identifier, copy it exactly instead of using the default value.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-DE-1 and missing BT-23 compared',
          headers: ['Finding', 'Meaning', 'Fix'],
          rows: [
            ['BR-DE-1 (error)', 'Payment instructions BG-16 missing entirely', 'Add payment means BT-81 plus the matching account group (e.g. BG-17 with BT-84)'],
            ['PEPPOL-EN16931-R001', 'Business process type BT-23 in BG-2 missing', 'Set cbc:ProfileID or the CII business process parameter with the process value'],
            ['BR-DE-21 (warning)', 'Specification identifier BT-24 is not an XRechnung identifier', 'Set BT-24 to the XRechnung 3.0 identifier'],
          ],
        },
        howToTitle: 'Fix BR-DE-1 and BT-23 in Four Local Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and select the UBL or CII XML file; validation runs locally in your browser with no upload.',
          },
          {
            name: 'Separate the findings: BG-16 or BT-23',
            text: 'Read whether BR-DE-1 (payment instructions missing), PEPPOL-EN16931-R001 (BT-23 missing) or both are reported.',
          },
          {
            name: 'Fix target format and master data in your software',
            text: 'Set the export format to XRechnung 3.0 and maintain payment means, IBAN and, where given, the buyer process identifier in master data.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again and check locally until BR-DE-1 and the BT-23 finding disappear and no further payment rules fire.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-1 and BT-23',
        faqs: [
          {
            q: 'Is BR-DE-1 the error for a missing BT-23?',
            a: 'No. BR-DE-1 requires the payment instructions (BG-16). A missing BT-23 in the process control group (BG-2) is reported by rule PEPPOL-EN16931-R001; in XRechnung 3.0 BT-23 is additionally defined as a mandatory field (cardinality 1..1).',
          },
          {
            q: 'What value do I put in BT-23 if the buyer specifies nothing?',
            a: 'The usual Peppol billing process value: urn:fdc:peppol.eu:2017:poacc:billing:01:1.0. If the buyer specifies its own process identifier, copy that exactly, because the buyer uses it to route the invoice into its workflow.',
          },
          {
            q: 'Do I need BG-16 even if the invoice is already paid?',
            a: 'Yes. BR-DE-1 requires payment instructions in every XRechnung regardless of payment status. State the payment means (BT-81) and the matching account group; an amount already paid is shown in BT-113 (paid amount).',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Rule BR-DE-1 (BG-16) and Mandatory BT-23',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative definitions of payment instructions and process control BG-2.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Business Process Type (BT-23) and Rule R001',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'The usual process value urn:fdc:peppol.eu:2017:poacc:billing:01:1.0 and how it is used.',
          },
        ],
      },
    },
  },
];
