import type { GuideArticle } from './articles';

export const EINVOICE_ERROR_ARTICLES_C: readonly GuideArticle[] = [
  // 1. BR-DE-3 / BR-DE-4 seller city (BT-37) and post code (BT-38)
  {
    id: 'br-de-3-4-seller-city-postcode',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-3-br-de-4-verkaeufer-ort-plz-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-3-br-de-4-seller-city-postcode',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-8-9-buyer-city-postcode', 'einvoice-master-data-iban-vat', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-3 & BR-DE-4 beheben: Verkäuferort BT-37 und PLZ BT-38 fehlen',
        seoTitle: 'BR-DE-3 & BR-DE-4 Verkäuferort und PLZ BT-37/BT-38 | TabKlar',
        metaDescription:
          'BR-DE-3 und BR-DE-4 bedeuten: In der Verkäuferanschrift (BG-5) fehlen Ort (BT-37) oder Postleitzahl (BT-38). So finden Sie die Felder in UBL und CII und.',
        keywords: ['BR-DE-3 XRechnung Fehler', 'BR-DE-4 Seller post code BT-38', 'BT-37 Seller city fehlt', 'Verkäuferanschrift BG-5 XRechnung', 'PostalAddress CityName PostalZone'],
        excerpt: 'Praxisbeispiel: Nach einem Firmenumzug steht die neue Straße im ERP, aber Ort und PLZ bleiben in einem alten Mandantenfeld leer — die XRechnung scheitert an BR-DE-3 und BR-DE-4.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-3 und BR-DE-4 sind fatale Fehler der XRechnung: Die Verkäuferanschrift (BG-5) muss den Ort des Verkäufers (BT-37) und seine Postleitzahl (BT-38) enthalten. Ein leeres Element zählt wie ein fehlendes, und die allgemeine EN 16931 verlangt diese Felder nicht in dieser Schärfe — erst die deutsche Zusatzregel macht sie zur Pflicht. Korrigieren Sie die Firmenstammdaten im Rechnungsprogramm und exportieren Sie neu, statt die XML-Datei von Hand zu ergänzen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Umzug im ERP, Ort und PLZ bleiben leer',
            paragraphs: [
              'Ein Sanitärbetrieb zieht von Köln nach Leverkusen. Im ERP wird die Straße im Firmenstamm aktualisiert, die Felder für Ort und PLZ liegen aber in einer zweiten Registerkarte und bleiben leer. Auf dem PDF-Briefkopf fällt das nicht auf, weil dort ein festes Logo mit Adresse gedruckt wird. Die erste XRechnung an eine Kommune wird dagegen mit BR-DE-3 und BR-DE-4 abgelehnt: In BG-5 stehen Straße und Ländercode, aber kein CityName und keine PostalZone.',
              'Dasselbe Muster entsteht bei Neugründungen und Mandantenwechseln: Der Export läuft, die Rechnung sieht vollständig aus, aber zwei strukturierte Adressfelder wurden nie befüllt. Entscheidend ist nicht, was auf dem Briefkopf steht, sondern was in den XML-Elementen der Verkäuferanschrift ankommt.',
            ],
            codeExample: {
              label: 'UBL 2.1: Verkäuferanschrift BG-5 ohne und mit BT-37/BT-38',
              code: `<!-- Fehler BR-DE-3/BR-DE-4: Ort und PLZ fehlen -->
<cac:AccountingSupplierParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Handwerkerstraße 12</cbc:StreetName>
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingSupplierParty>

<!-- Korrekt: BT-37 CityName und BT-38 PostalZone ergänzt -->
<cac:AccountingSupplierParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Handwerkerstraße 12</cbc:StreetName>
  <cbc:CityName>Leverkusen</cbc:CityName>          <!-- BT-37 -->
  <cbc:PostalZone>51373</cbc:PostalZone>           <!-- BT-38 -->
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingSupplierParty>`,
            },
            bullets: [
              'BR-DE-3 prüft BT-37 (Seller city), BR-DE-4 prüft BT-38 (Seller post code) — beide als fataler Fehler, nicht als Warnung.',
              'Leere Elemente wie ein CityName ohne Inhalt zählen als fehlend und lösen zusätzlich PEPPOL-EN16931-R008 aus.',
              'Die PLZ als Text pflegen, damit führende Nullen (z. B. 01067 Dresden) nicht durch eine Zahlenspalte verloren gehen.',
            ],
          },
          {
            heading: 'Ursachen und die CII-Schreibweise',
            paragraphs: [
              'Häufigste Ursachen sind unvollständige Firmenstammdaten nach Umzug, Neugründung oder ERP-Wechsel, eine Adresse, die nur als Freitextblock gepflegt wird und beim Export nicht in Ort und PLZ zerlegt werden kann, oder ein zweiter Mandant, dessen Adressfelder nie befüllt wurden. Pflegen Sie Straße, Ort, PLZ und Land als getrennte Felder, damit der Export sie einzeln abbilden kann.',
              'In CII steht die Verkäuferanschrift als ram:PostalTradeAddress unter ram:SellerTradeParty, mit ram:CityName für BT-37 und ram:PostcodeCode für BT-38. Wer beide Syntaxen exportiert, muss die Stammdaten nur einmal korrigieren, sollte aber je Syntax eine Testdatei prüfen, weil die Feldzuordnung in den Exportvorlagen getrennt gepflegt sein kann.',
            ],
            codeExample: {
              label: 'CII D16B: BT-37 und BT-38 in der PostalTradeAddress',
              code: `<ram:SellerTradeParty>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>51373</ram:PostcodeCode>     <!-- BT-38 -->
    <ram:LineOne>Handwerkerstraße 12</ram:LineOne>
    <ram:CityName>Leverkusen</ram:CityName>       <!-- BT-37 -->
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:SellerTradeParty>`,
            },
            bullets: [
              'Nach der Korrektur eine neue Rechnung exportieren und erneut prüfen — alte Dateien bleiben fehlerhaft.',
              'Bei mehreren Niederlassungen klären, welche Anschrift als Verkäuferanschrift BG-5 gelten soll, und diese vollständig pflegen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-DE-3 und BR-DE-4 im Überblick',
          headers: ['Regel', 'Pflichtfeld', 'UBL / CII'],
          rows: [
            ['BR-DE-3 (fatal)', 'BT-37 Seller city', 'cbc:CityName / ram:CityName'],
            ['BR-DE-4 (fatal)', 'BT-38 Seller post code', 'cbc:PostalZone / ram:PostcodeCode'],
            ['BR-08 (EN 16931)', 'Verkäuferanschrift BG-5 vorhanden', 'cac:PostalAddress / ram:PostalTradeAddress'],
            ['PEPPOL-EN16931-R008', 'Keine leeren Elemente', 'Leeres Feld ganz weglassen statt leer exportieren'],
          ],
        },
        howToTitle: 'BR-DE-3 und BR-DE-4 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-DE-3/BR-DE-4 in der Fehlerliste ablesen', text: 'Kontrollieren Sie, ob Ort (BT-37), PLZ (BT-38) oder beide Felder der Verkäuferanschrift fehlen.' },
          { name: 'Firmenstammdaten vervollständigen', text: 'Tragen Sie Ort und Postleitzahl in den getrennten Adressfeldern des Firmenstamms ein, die PLZ als Text mit führender Null.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis BR-DE-3 und BR-DE-4 verschwinden.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-3 und BR-DE-4',
        faqs: [
          { q: 'Reicht die Adresse im Briefkopf oder als Freitext in der Straße?', a: 'Nein. Geprüft werden die strukturierten Elemente BT-37 und BT-38 in BG-5. Ein Freitext wie „51373 Leverkusen“ in der Straßenzeile füllt weder CityName noch PostalZone.' },
          { q: 'Gilt die Pflicht auch für ausländische Verkäufer?', a: 'Ja, sobald das Dokument als XRechnung deklariert ist. Auch ein Verkäufer außerhalb Deutschlands muss Ort und Postleitzahl in BG-5 übermitteln, im Format seines Landes.' },
          { q: 'Warum meldet die Prüfung zusätzlich leere Elemente?', a: 'Exportiert das Programm ein leeres CityName-Element, zählt es für BR-DE-3 als fehlend und verstößt zugleich gegen PEPPOL-EN16931-R008, das leere Elemente verbietet. Feld befüllen oder Element weglassen.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregeln BR-DE-3 und BR-DE-4 (BT-37/BT-38)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Deutsche Pflichtfelder der Verkäuferanschrift in der CIUS XRechnung.' },
          { title: 'Peppol BIS Billing 3.0 – Seller postal address (BG-5)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantische Definition von BT-37 und BT-38 in der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-3 & BR-DE-4: Seller City BT-37 and Post Code BT-38 Missing',
        seoTitle: 'Fix BR-DE-3 & BR-DE-4 Seller City and Post Code | TabKlar',
        metaDescription:
          'BR-DE-3 and BR-DE-4 mean the seller postal address (BG-5) lacks the city (BT-37) or post code (BT-38). Find the fields in UBL and CII and fix the export at.',
        keywords: ['fix BR-DE-3 XRechnung error', 'BR-DE-4 seller post code BT-38', 'BT-37 seller city missing', 'seller postal address BG-5', 'PostalAddress CityName PostalZone'],
        excerpt: 'Real-world case: after an office move the new street is in the ERP, but city and post code stay empty in an old company field — and the XRechnung fails BR-DE-3 and BR-DE-4.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-3 and BR-DE-4 are fatal XRechnung errors: the seller postal address (BG-5) must contain the seller city (BT-37) and the seller post code (BT-38). An empty element counts as missing, and plain EN 16931 does not require these fields this strictly — the German extension makes them mandatory. Fix the company master data in your billing software and re-export instead of hand-editing the XML file.',
        sections: [
          {
            heading: 'Real-World Case: Office Move in the ERP, City and Post Code Left Empty',
            paragraphs: [
              'A plumbing firm moves from Cologne to Leverkusen. The street is updated in the ERP company record, but the city and post code fields sit on a second tab and stay empty. Nobody notices on the PDF letterhead, which prints a fixed logo block with the address. The first XRechnung to a municipality, however, is rejected with BR-DE-3 and BR-DE-4: BG-5 contains street and country code, but no CityName and no PostalZone.',
              'The same pattern appears with new companies and ERP migrations: the export runs, the invoice looks complete, but two structured address fields were never filled. What counts is not the letterhead but the XML elements of the seller address.',
            ],
            codeExample: {
              label: 'UBL 2.1: seller address BG-5 without and with BT-37/BT-38',
              code: `<!-- Errors BR-DE-3/BR-DE-4: city and post code missing -->
<cac:AccountingSupplierParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Handwerkerstraße 12</cbc:StreetName>
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingSupplierParty>

<!-- Correct: BT-37 CityName and BT-38 PostalZone added -->
<cac:AccountingSupplierParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Handwerkerstraße 12</cbc:StreetName>
  <cbc:CityName>Leverkusen</cbc:CityName>          <!-- BT-37 -->
  <cbc:PostalZone>51373</cbc:PostalZone>           <!-- BT-38 -->
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingSupplierParty>`,
            },
            bullets: [
              'BR-DE-3 checks BT-37 (seller city), BR-DE-4 checks BT-38 (seller post code) — both fatal, not warnings.',
              'Empty elements such as a CityName without content count as missing and also trigger PEPPOL-EN16931-R008.',
              'Store the post code as text so leading zeros (for example 01067 Dresden) survive numeric columns.',
            ],
          },
          {
            heading: 'Root Causes and the CII Spelling',
            paragraphs: [
              'The usual causes are incomplete company master data after a move, incorporation or ERP change, an address kept only as a free-text block that the export cannot split into city and post code, or a second company entity whose address fields were never filled. Keep street, city, post code and country in separate fields so the export can map each one.',
              'In CII the seller address is ram:PostalTradeAddress under ram:SellerTradeParty, with ram:CityName for BT-37 and ram:PostcodeCode for BT-38. If you export both syntaxes, one master-data fix is enough, but validate a test file per syntax because the field mapping may be maintained separately in each export template.',
            ],
            codeExample: {
              label: 'CII D16B: BT-37 and BT-38 in PostalTradeAddress',
              code: `<ram:SellerTradeParty>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>51373</ram:PostcodeCode>     <!-- BT-38 -->
    <ram:LineOne>Handwerkerstraße 12</ram:LineOne>
    <ram:CityName>Leverkusen</ram:CityName>       <!-- BT-37 -->
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:SellerTradeParty>`,
            },
            bullets: [
              'After fixing the data, export a fresh invoice and validate again — old files stay invalid.',
              'With several branches, decide which address is the seller address BG-5 and maintain it completely.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BR-DE-3 and BR-DE-4 at a glance',
          headers: ['Rule', 'Mandatory field', 'UBL / CII'],
          rows: [
            ['BR-DE-3 (fatal)', 'BT-37 seller city', 'cbc:CityName / ram:CityName'],
            ['BR-DE-4 (fatal)', 'BT-38 seller post code', 'cbc:PostalZone / ram:PostcodeCode'],
            ['BR-08 (EN 16931)', 'Seller address BG-5 present', 'cac:PostalAddress / ram:PostalTradeAddress'],
            ['PEPPOL-EN16931-R008', 'No empty elements', 'Omit an empty field instead of exporting it empty'],
          ],
        },
        howToTitle: 'Fix BR-DE-3 and BR-DE-4 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-DE-3/BR-DE-4 in the findings list', text: 'Check whether the city (BT-37), the post code (BT-38) or both seller-address fields are missing.' },
          { name: 'Complete the company master data', text: 'Enter city and post code in the separate address fields of your company record, the post code as text with any leading zero.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until BR-DE-3 and BR-DE-4 disappear.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-3 and BR-DE-4',
        faqs: [
          { q: 'Is the address in the letterhead or as free text in the street line enough?', a: 'No. Validation checks the structured BT-37 and BT-38 elements in BG-5. Free text such as "51373 Leverkusen" inside the street line fills neither CityName nor PostalZone.' },
          { q: 'Does the requirement also apply to foreign sellers?', a: 'Yes, as soon as the document is declared as XRechnung. A seller outside Germany must also transmit city and post code in BG-5, in the format of their country.' },
          { q: 'Why does validation also report empty elements?', a: 'If the software exports an empty CityName element, it counts as missing for BR-DE-3 and also breaks PEPPOL-EN16931-R008, which forbids empty elements. Fill the field or omit the element.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rules BR-DE-3 and BR-DE-4 (BT-37/BT-38)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'German mandatory seller-address fields in the XRechnung CIUS.' },
          { title: 'Peppol BIS Billing 3.0 – Seller postal address (BG-5)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantic definition of BT-37 and BT-38 in EN 16931.' },
        ],
      },
    },
  },
  // 2. BR-DE-8 / BR-DE-9 buyer city (BT-52) and post code (BT-53)
  {
    id: 'br-de-8-9-buyer-city-postcode',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-8-br-de-9-kaeufer-ort-plz-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-8-br-de-9-buyer-city-postcode',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-3-4-seller-city-postcode', 'br-de-15-leitweg-id-bt10', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-8 & BR-DE-9 beheben: Käuferort BT-52 und PLZ BT-53 fehlen',
        seoTitle: 'BR-DE-8 & BR-DE-9 Käuferort und PLZ BT-52/BT-53 | TabKlar',
        metaDescription:
          'BR-DE-8 und BR-DE-9 bedeuten: In der Käuferanschrift (BG-8) fehlen Ort (BT-52) oder Postleitzahl (BT-53). So ergänzen Sie Kundenstammdaten und Lieferanschrift.',
        keywords: ['BR-DE-8 XRechnung Fehler', 'BR-DE-9 Buyer post code BT-53', 'BT-52 Buyer city fehlt', 'Käuferanschrift BG-8 XRechnung', 'BR-DE-10 BR-DE-11 Lieferanschrift'],
        excerpt: 'Praxisbeispiel: Ein neuer Behördenkunde wird nur mit Leitweg-ID und E-Mail angelegt — Ort und PLZ fehlen im Kundenstamm und lösen BR-DE-8 und BR-DE-9 aus.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-8 und BR-DE-9 sind fatale Fehler der XRechnung: Die Käuferanschrift (BG-8) muss den Ort des Käufers (BT-52) und seine Postleitzahl (BT-53) enthalten. Das gilt auch, wenn der Versand elektronisch erfolgt und gar keine Postanschrift gebraucht wird. Wird zusätzlich eine Lieferanschrift (BG-15) übermittelt, verlangen BR-DE-10 und BR-DE-11 dort ebenfalls Ort (BT-77) und PLZ (BT-78). Vervollständigen Sie die Kundenstammdaten und exportieren Sie neu.',
        sections: [
          {
            heading: 'Praxisbeispiel: Behördenkunde nur mit Leitweg-ID angelegt',
            paragraphs: [
              'Ein Büroausstatter gewinnt eine Stadtverwaltung als Kunden. Für die XRechnung trägt die Buchhaltung die Leitweg-ID in BT-10 und die E-Mail-Adresse für den Versand ein — die Anschrift bleibt leer, weil die Rechnung ja elektronisch geht. Die Prüfung meldet BR-DE-8 und BR-DE-9: In BG-8 stehen Name und Ländercode, aber kein CityName und keine PostalZone.',
              'Der Fehler tritt fast immer bei neu angelegten Kunden auf, deren Stammdaten aus einer Bestellung, einer E-Mail-Signatur oder einem Portal übernommen wurden. Bestandskunden mit vollständiger Postanschrift sind selten betroffen, weshalb der Fehler oft erst beim ersten öffentlichen Auftraggeber auffällt.',
            ],
            codeExample: {
              label: 'UBL 2.1: Käuferanschrift BG-8 ohne und mit BT-52/BT-53',
              code: `<!-- Fehler BR-DE-8/BR-DE-9: Ort und PLZ des Käufers fehlen -->
<cac:AccountingCustomerParty><cac:Party><cac:PostalAddress>
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingCustomerParty>

<!-- Korrekt: BT-52 CityName und BT-53 PostalZone ergänzt -->
<cac:AccountingCustomerParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Rathausplatz 1</cbc:StreetName>
  <cbc:CityName>Bonn</cbc:CityName>                <!-- BT-52 -->
  <cbc:PostalZone>53111</cbc:PostalZone>           <!-- BT-53 -->
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingCustomerParty>`,
            },
            bullets: [
              'BR-DE-8 prüft BT-52 (Buyer city), BR-DE-9 prüft BT-53 (Buyer post code) — beide fatal.',
              'Die Leitweg-ID in BT-10 ersetzt die Anschrift nicht; beides wird getrennt geprüft.',
              'PLZ als Text pflegen, damit führende Nullen erhalten bleiben.',
            ],
          },
          {
            heading: 'Lieferanschrift BG-15 und die CII-Schreibweise',
            paragraphs: [
              'Wird eine abweichende Lieferanschrift (BG-15) übermittelt, greifen dieselben Pflichten dort: BR-DE-10 verlangt den Lieferort (BT-77), BR-DE-11 die Liefer-PLZ (BT-78). Eine nur halb ausgefüllte Lieferanschrift ist deshalb schlechter als gar keine — wer BG-15 exportiert, muss sie vollständig füllen oder ganz weglassen, wenn sie nicht gebraucht wird.',
              'In CII steht die Käuferanschrift als ram:PostalTradeAddress unter ram:BuyerTradeParty, mit ram:CityName für BT-52 und ram:PostcodeCode für BT-53. Die Lieferanschrift hängt unter ram:ShipToTradeParty. Prüfen Sie nach der Stammdatenkorrektur je Syntax eine Testdatei, weil UBL- und CII-Vorlagen die Kundenfelder getrennt zuordnen können.',
            ],
            codeExample: {
              label: 'CII D16B: BT-52 und BT-53 unter BuyerTradeParty',
              code: `<ram:BuyerTradeParty>
  <ram:Name>Stadtverwaltung Bonn</ram:Name>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>53111</ram:PostcodeCode>     <!-- BT-53 -->
    <ram:LineOne>Rathausplatz 1</ram:LineOne>
    <ram:CityName>Bonn</ram:CityName>             <!-- BT-52 -->
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>`,
            },
            bullets: [
              'Neue Kunden mit einer Checkliste anlegen: Name, Straße, Ort, PLZ, Land, Leitweg-ID und Versandadresse.',
              'Bei ausländischen Käufern Ort und PLZ im Landesformat eintragen; die Pflicht gilt unabhängig vom Land.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Adresspflichten der XRechnung im Überblick',
          headers: ['Regel', 'Pflichtfeld', 'Gruppe'],
          rows: [
            ['BR-DE-8 (fatal)', 'BT-52 Buyer city', 'BG-8 Käuferanschrift'],
            ['BR-DE-9 (fatal)', 'BT-53 Buyer post code', 'BG-8 Käuferanschrift'],
            ['BR-DE-10 (fatal)', 'BT-77 Deliver to city', 'BG-15 Lieferanschrift, falls übermittelt'],
            ['BR-DE-11 (fatal)', 'BT-78 Deliver to post code', 'BG-15 Lieferanschrift, falls übermittelt'],
          ],
        },
        howToTitle: 'BR-DE-8 und BR-DE-9 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-DE-8/BR-DE-9 in der Fehlerliste ablesen', text: 'Kontrollieren Sie, ob Käuferort (BT-52), Käufer-PLZ (BT-53) oder zusätzlich Lieferort und Liefer-PLZ fehlen.' },
          { name: 'Kundenstammdaten vervollständigen', text: 'Tragen Sie Ort und Postleitzahl in den getrennten Adressfeldern des Kundenstamms ein und prüfen Sie eine etwaige Lieferanschrift gleich mit.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis BR-DE-8 und BR-DE-9 verschwinden.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-8 und BR-DE-9',
        faqs: [
          { q: 'Braucht eine elektronische Rechnung wirklich eine Postanschrift des Käufers?', a: 'In der XRechnung ja: BR-DE-8 und BR-DE-9 machen Ort und PLZ in BG-8 zur Pflicht, unabhängig vom Versandweg. Die allgemeine EN 16931 ist hier großzügiger, die deutsche Regel nicht.' },
          { q: 'Was gilt, wenn Rechnungs- und Lieferanschrift verschieden sind?', a: 'Dann braucht BG-8 Ort und PLZ des Käufers und die Lieferanschrift BG-15 zusätzlich BT-77 und BT-78 nach BR-DE-10 und BR-DE-11. Eine unvollständige Lieferanschrift lieber ganz weglassen, wenn sie nicht verlangt wird.' },
          { q: 'Darf ich Ort und PLZ in die Straßenzeile schreiben?', a: 'Nein, geprüft werden die eigenen Elemente BT-52 und BT-53. Freitext in der Straße füllt sie nicht und der Fehler bleibt.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregeln BR-DE-8 bis BR-DE-11 (BT-52/BT-53/BT-77/BT-78)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Deutsche Pflichtfelder für Käufer- und Lieferanschrift in der CIUS XRechnung.' },
          { title: 'Peppol BIS Billing 3.0 – Buyer postal address (BG-8)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantische Definition von BT-52 und BT-53 in der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-8 & BR-DE-9: Buyer City BT-52 and Post Code BT-53 Missing',
        seoTitle: 'Fix BR-DE-8 & BR-DE-9 Buyer City and Post Code | TabKlar',
        metaDescription:
          'BR-DE-8 and BR-DE-9 mean the buyer postal address (BG-8) lacks the city (BT-52) or post code (BT-53). Complete the customer master data and delivery address.',
        keywords: ['fix BR-DE-8 XRechnung error', 'BR-DE-9 buyer post code BT-53', 'BT-52 buyer city missing', 'buyer postal address BG-8', 'BR-DE-10 BR-DE-11 delivery address'],
        excerpt: 'Real-world case: a new public-sector customer is created with only a Leitweg-ID and email — city and post code are missing and trigger BR-DE-8 and BR-DE-9.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-8 and BR-DE-9 are fatal XRechnung errors: the buyer postal address (BG-8) must contain the buyer city (BT-52) and the buyer post code (BT-53), even when delivery is electronic and no postal address is needed. If a delivery address (BG-15) is transmitted as well, BR-DE-10 and BR-DE-11 additionally require its city (BT-77) and post code (BT-78). Complete the customer master data and re-export.',
        sections: [
          {
            heading: 'Real-World Case: Public-Sector Customer Created With Only a Leitweg-ID',
            paragraphs: [
              'An office supplier wins a city administration as a customer. For the XRechnung, accounting enters the Leitweg-ID in BT-10 and the delivery email address — the postal address stays empty because the invoice travels electronically anyway. Validation reports BR-DE-8 and BR-DE-9: BG-8 contains name and country code, but no CityName and no PostalZone.',
              'This error almost always hits newly created customers whose master data came from an order, an email signature or a portal. Long-standing customers with complete postal addresses are rarely affected, which is why the problem often surfaces only with the first public-sector buyer.',
            ],
            codeExample: {
              label: 'UBL 2.1: buyer address BG-8 without and with BT-52/BT-53',
              code: `<!-- Errors BR-DE-8/BR-DE-9: buyer city and post code missing -->
<cac:AccountingCustomerParty><cac:Party><cac:PostalAddress>
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingCustomerParty>

<!-- Correct: BT-52 CityName and BT-53 PostalZone added -->
<cac:AccountingCustomerParty><cac:Party><cac:PostalAddress>
  <cbc:StreetName>Rathausplatz 1</cbc:StreetName>
  <cbc:CityName>Bonn</cbc:CityName>                <!-- BT-52 -->
  <cbc:PostalZone>53111</cbc:PostalZone>           <!-- BT-53 -->
  <cac:Country><cbc:IdentificationCode>DE</cbc:IdentificationCode></cac:Country>
</cac:PostalAddress></cac:Party></cac:AccountingCustomerParty>`,
            },
            bullets: [
              'BR-DE-8 checks BT-52 (buyer city), BR-DE-9 checks BT-53 (buyer post code) — both fatal.',
              'The Leitweg-ID in BT-10 does not replace the address; both are checked separately.',
              'Store the post code as text so leading zeros are preserved.',
            ],
          },
          {
            heading: 'Delivery Address BG-15 and the CII Spelling',
            paragraphs: [
              'If a separate delivery address (BG-15) is transmitted, the same duties apply there: BR-DE-10 requires the delivery city (BT-77) and BR-DE-11 the delivery post code (BT-78). A half-filled delivery address is therefore worse than none — either complete BG-15 or omit it entirely when it is not needed.',
              'In CII the buyer address is ram:PostalTradeAddress under ram:BuyerTradeParty, with ram:CityName for BT-52 and ram:PostcodeCode for BT-53; the delivery address sits under ram:ShipToTradeParty. After fixing the master data, validate one test file per syntax, because UBL and CII templates may map customer fields separately.',
            ],
            codeExample: {
              label: 'CII D16B: BT-52 and BT-53 under BuyerTradeParty',
              code: `<ram:BuyerTradeParty>
  <ram:Name>Stadtverwaltung Bonn</ram:Name>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>53111</ram:PostcodeCode>     <!-- BT-53 -->
    <ram:LineOne>Rathausplatz 1</ram:LineOne>
    <ram:CityName>Bonn</ram:CityName>             <!-- BT-52 -->
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>`,
            },
            bullets: [
              'Create new customers with a checklist: name, street, city, post code, country, Leitweg-ID and delivery address.',
              'For foreign buyers, enter city and post code in the local format; the duty applies regardless of country.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'XRechnung address requirements at a glance',
          headers: ['Rule', 'Mandatory field', 'Group'],
          rows: [
            ['BR-DE-8 (fatal)', 'BT-52 buyer city', 'BG-8 buyer address'],
            ['BR-DE-9 (fatal)', 'BT-53 buyer post code', 'BG-8 buyer address'],
            ['BR-DE-10 (fatal)', 'BT-77 deliver-to city', 'BG-15 delivery address, if transmitted'],
            ['BR-DE-11 (fatal)', 'BT-78 deliver-to post code', 'BG-15 delivery address, if transmitted'],
          ],
        },
        howToTitle: 'Fix BR-DE-8 and BR-DE-9 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-DE-8/BR-DE-9 in the findings list', text: 'Check whether buyer city (BT-52), buyer post code (BT-53) or also delivery city and post code are missing.' },
          { name: 'Complete the customer master data', text: 'Enter city and post code in the separate address fields of the customer record and check any delivery address at the same time.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until BR-DE-8 and BR-DE-9 disappear.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-8 and BR-DE-9',
        faqs: [
          { q: 'Does an electronic invoice really need the buyer postal address?', a: 'In XRechnung, yes: BR-DE-8 and BR-DE-9 make city and post code in BG-8 mandatory regardless of the delivery channel. Plain EN 16931 is more lenient here; the German rule is not.' },
          { q: 'What applies when billing and delivery addresses differ?', a: 'BG-8 then needs the buyer city and post code, and the delivery address BG-15 additionally needs BT-77 and BT-78 under BR-DE-10 and BR-DE-11. Omit an incomplete delivery address entirely if it is not required.' },
          { q: 'Can I write city and post code into the street line?', a: 'No — validation checks the dedicated BT-52 and BT-53 elements. Free text in the street line does not fill them and the error remains.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rules BR-DE-8 to BR-DE-11 (BT-52/BT-53/BT-77/BT-78)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'German mandatory fields for buyer and delivery addresses in the XRechnung CIUS.' },
          { title: 'Peppol BIS Billing 3.0 – Buyer postal address (BG-8)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantic definition of BT-52 and BT-53 in EN 16931.' },
        ],
      },
    },
  },
  // 3. BR-DE-5/6/7 seller contact fields BT-41/42/43, format warnings BR-DE-27/28
  {
    id: 'br-de-5-6-7-seller-contact-fields',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-5-br-de-6-br-de-7-kontakt-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-5-br-de-6-br-de-7-seller-contact',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-2-seller-contact', 'einvoice-master-data-iban-vat', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-5, BR-DE-6 & BR-DE-7 beheben: Kontaktname, Telefon und E-Mail in BG-6',
        seoTitle: 'BR-DE-5/6/7 Verkäuferkontakt BT-41 BT-42 BT-43 | TabKlar',
        metaDescription:
          'BR-DE-5, BR-DE-6 und BR-DE-7 bedeuten: Im Verkäuferkontakt BG-6 fehlen Ansprechpartner (BT-41), Telefon (BT-42) oder E-Mail (BT-43).',
        keywords: ['BR-DE-5 XRechnung Fehler', 'BR-DE-6 BT-42 Telefonnummer', 'BR-DE-7 BT-43 E-Mail Verkäuferkontakt', 'BR-DE-27 BR-DE-28 Format Warnung', 'Seller contact point BG-6'],
        excerpt: 'Praxisbeispiel: Der Kontaktblock existiert, aber nur mit einer E-Mail-Adresse — Name und Telefon fehlen, und die E-Mail enthält einen Tippfehler mit zwei @-Zeichen.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-5, BR-DE-6 und BR-DE-7 sind fatale Fehler: Der Verkäuferkontakt (BG-6) muss einen Ansprechpartner (BT-41), eine Telefonnummer (BT-42) und eine E-Mail-Adresse (BT-43) enthalten — alle drei, nicht nur eines davon. Zusätzlich warnen BR-DE-27, wenn BT-42 weniger als drei Ziffern enthält, und BR-DE-28, wenn BT-43 nicht genau ein @-Zeichen mit mindestens zwei Zeichen auf beiden Seiten hat. BR-DE-2 meldet dagegen, dass die ganze Gruppe BG-6 fehlt.',
        sections: [
          {
            heading: 'Praxisbeispiel: Kontaktblock vorhanden, aber nur halb gefüllt',
            paragraphs: [
              'Ein IT-Dienstleister pflegt im ERP eine zentrale Rechnungs-E-Mail und exportiert sie als Verkäuferkontakt. Name und Telefon bleiben leer, weil Rückfragen ohnehin per E-Mail laufen. Die Prüfung meldet BR-DE-5 und BR-DE-6 als fatale Fehler — BG-6 ist zwar vorhanden, aber zwei der drei Pflichtfelder fehlen. In einer zweiten Datei steht in BT-43 „rechnung@@firma.example“, was BR-DE-28 als Warnung auslöst.',
              'Der Unterschied zu BR-DE-2 ist wichtig für die Fehlersuche: Fehlt die Gruppe BG-6 komplett, erscheint BR-DE-2. Ist sie vorhanden, aber unvollständig, erscheinen BR-DE-5, BR-DE-6 und/oder BR-DE-7 für jedes fehlende Feld einzeln.',
            ],
            codeExample: {
              label: 'UBL 2.1: BG-6 unvollständig vs. vollständig mit BT-41/BT-42/BT-43',
              code: `<!-- Fehler BR-DE-5/BR-DE-6: nur E-Mail, Name und Telefon fehlen -->
<cac:Contact>
  <cbc:ElectronicMail>rechnung@firma.example</cbc:ElectronicMail>  <!-- BT-43 -->
</cac:Contact>

<!-- Korrekt: alle drei Pflichtfelder, Telefon mit Ländervorwahl -->
<cac:Contact>
  <cbc:Name>Buchhaltung, Anna Beispiel</cbc:Name>                    <!-- BT-41 -->
  <cbc:Telephone>+49 221 123456</cbc:Telephone>                     <!-- BT-42 -->
  <cbc:ElectronicMail>rechnung@firma.example</cbc:ElectronicMail>   <!-- BT-43 -->
</cac:Contact>`,
            },
            bullets: [
              'BT-41 darf eine Person oder eine Abteilung sein, z. B. „Buchhaltung“ — Hauptsache, ein Ansprechpartner ist benannt.',
              'BR-DE-27 (Warnung): In BT-42 müssen mindestens drei Ziffern stehen; eine Durchwahl wie „-0“ allein genügt nicht.',
              'BR-DE-28 (Warnung): BT-43 braucht genau ein @, mindestens zwei Zeichen davor und danach, kein Leerzeichen oder Punkt direkt am @.',
            ],
          },
          {
            heading: 'Ursachen und die CII-Schreibweise',
            paragraphs: [
              'Typische Ursachen sind ein Kontakt, der nur aus der Versand-E-Mail besteht, Telefonnummern, die im CRM, aber nicht im Faktura-Mandanten gepflegt sind, und Platzhalter wie „n/a“ oder „-“ in den Stammdaten. Platzhalter sind besonders tückisch: Sie füllen das Feld formal, scheitern aber an den Formatwarnungen BR-DE-27 und BR-DE-28 und sind für den Empfänger wertlos.',
              'In CII steht der Kontakt als ram:DefinedTradeContact unter ram:SellerTradeParty: BT-41 als ram:PersonName oder ram:DepartmentName, BT-42 als ram:TelephoneUniversalCommunication mit ram:CompleteNumber, BT-43 als ram:EmailURIUniversalCommunication mit ram:URIID. Pflegen Sie die drei Felder zentral im Firmenstamm, damit UBL- und CII-Export dieselben Werte nutzen.',
            ],
            codeExample: {
              label: 'CII D16B: DefinedTradeContact mit BT-41, BT-42 und BT-43',
              code: `<ram:DefinedTradeContact>
  <ram:PersonName>Buchhaltung, Anna Beispiel</ram:PersonName>       <!-- BT-41 -->
  <ram:TelephoneUniversalCommunication>
    <ram:CompleteNumber>+49 221 123456</ram:CompleteNumber>        <!-- BT-42 -->
  </ram:TelephoneUniversalCommunication>
  <ram:EmailURIUniversalCommunication>
    <ram:URIID>rechnung@firma.example</ram:URIID>                   <!-- BT-43 -->
  </ram:EmailURIUniversalCommunication>
</ram:DefinedTradeContact>`,
            },
            bullets: [
              'Eine Sammeladresse wie rechnung@ ist erlaubt und oft sinnvoller als eine persönliche Adresse.',
              'Telefon mit Ländervorwahl (+49) angeben, damit die Nummer auch international eindeutig ist.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Kontaktregeln BR-DE-2 und BR-DE-5 bis BR-DE-7, BR-DE-27/28',
          headers: ['Regel', 'Prüft', 'Stufe'],
          rows: [
            ['BR-DE-2', 'Gruppe BG-6 vorhanden', 'Fatal'],
            ['BR-DE-5', 'BT-41 Ansprechpartner', 'Fatal'],
            ['BR-DE-6', 'BT-42 Telefonnummer', 'Fatal'],
            ['BR-DE-7', 'BT-43 E-Mail-Adresse', 'Fatal'],
            ['BR-DE-27', 'BT-42 mit mindestens drei Ziffern', 'Warnung'],
            ['BR-DE-28', 'BT-43 mit genau einem @ und gültiger Form', 'Warnung'],
          ],
        },
        howToTitle: 'BR-DE-5, BR-DE-6 und BR-DE-7 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'Fehlende Kontaktfelder ablesen', text: 'Kontrollieren Sie, ob BR-DE-5 (Name), BR-DE-6 (Telefon), BR-DE-7 (E-Mail) oder die Formatwarnungen BR-DE-27/BR-DE-28 gemeldet werden.' },
          { name: 'Kontakt im Firmenstamm vervollständigen', text: 'Tragen Sie Ansprechpartner, Telefon mit Ländervorwahl und eine gültige E-Mail-Adresse in den Kontaktfeldern des Firmenstamms ein.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis keine Kontaktfehler oder -warnungen mehr erscheinen.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-5, BR-DE-6 und BR-DE-7',
        faqs: [
          { q: 'Darf BT-41 eine Abteilung statt einer Person sein?', a: 'Ja. BT-41 ist der Kontaktpunkt und kann eine Abteilung wie „Buchhaltung“ sein; in CII steht er dann als ram:DepartmentName statt ram:PersonName.' },
          { q: 'Reicht eine E-Mail-Adresse ohne Telefon?', a: 'Nein. BR-DE-6 macht die Telefonnummer BT-42 in der XRechnung zur Pflicht, auch wenn Rückfragen nur per E-Mail gewünscht sind.' },
          { q: 'Sind BR-DE-27 und BR-DE-28 nur Warnungen, die ich ignorieren kann?', a: 'Sie machen die Rechnung allein nicht ungültig, zeigen aber fast immer Platzhalter oder Tippfehler an. Ein Empfänger, der den Kontakt braucht, läuft sonst ins Leere — korrigieren Sie die Stammdaten.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregeln BR-DE-5 bis BR-DE-7, BR-DE-27 und BR-DE-28', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Pflichtfelder und Formatvorgaben des Verkäuferkontakts BG-6.' },
          { title: 'Peppol BIS Billing 3.0 – Seller contact (BG-6)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantische Definition von BT-41, BT-42 und BT-43 in der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-5, BR-DE-6 & BR-DE-7: Contact Name, Phone and Email in BG-6',
        seoTitle: 'Fix BR-DE-5/6/7 Seller Contact BT-41 BT-42 BT-43 | TabKlar',
        metaDescription:
          'BR-DE-5, BR-DE-6 and BR-DE-7 mean the seller contact BG-6 lacks the contact point (BT-41), telephone (BT-42) or email (BT-43).',
        keywords: ['fix BR-DE-5 XRechnung error', 'BR-DE-6 BT-42 telephone number', 'BR-DE-7 BT-43 seller contact email', 'BR-DE-27 BR-DE-28 format warning', 'seller contact point BG-6'],
        excerpt: 'Real-world case: the contact block exists but holds only an email address — name and phone are missing, and the email contains a typo with two @ signs.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-5, BR-DE-6 and BR-DE-7 are fatal errors: the seller contact (BG-6) must contain a contact point (BT-41), a telephone number (BT-42) and an email address (BT-43) — all three, not just one of them. In addition, BR-DE-27 warns when BT-42 contains fewer than three digits, and BR-DE-28 warns when BT-43 does not have exactly one @ sign with at least two characters on both sides. BR-DE-2, by contrast, reports that the whole BG-6 group is missing.',
        sections: [
          {
            heading: 'Real-World Case: Contact Block Present but Only Half Filled',
            paragraphs: [
              'An IT services firm maintains a central billing email in its ERP and exports it as the seller contact. Name and phone stay empty because queries are handled by email anyway. Validation reports BR-DE-5 and BR-DE-6 as fatal errors — BG-6 exists, but two of its three mandatory fields are missing. In a second file BT-43 reads "rechnung@@firma.example", which triggers the BR-DE-28 warning.',
              'The distinction from BR-DE-2 matters when troubleshooting: if the BG-6 group is missing entirely, BR-DE-2 appears. If it exists but is incomplete, BR-DE-5, BR-DE-6 and/or BR-DE-7 appear individually for each missing field.',
            ],
            codeExample: {
              label: 'UBL 2.1: BG-6 incomplete vs complete with BT-41/BT-42/BT-43',
              code: `<!-- Errors BR-DE-5/BR-DE-6: email only, name and phone missing -->
<cac:Contact>
  <cbc:ElectronicMail>rechnung@firma.example</cbc:ElectronicMail>  <!-- BT-43 -->
</cac:Contact>

<!-- Correct: all three mandatory fields, phone with country code -->
<cac:Contact>
  <cbc:Name>Accounts, Anna Beispiel</cbc:Name>                       <!-- BT-41 -->
  <cbc:Telephone>+49 221 123456</cbc:Telephone>                     <!-- BT-42 -->
  <cbc:ElectronicMail>rechnung@firma.example</cbc:ElectronicMail>   <!-- BT-43 -->
</cac:Contact>`,
            },
            bullets: [
              'BT-41 may be a person or a department such as "Accounts" — what matters is a named contact point.',
              'BR-DE-27 (warning): BT-42 must contain at least three digits; an extension such as "-0" alone is not enough.',
              'BR-DE-28 (warning): BT-43 needs exactly one @, at least two characters before and after it, and no space or dot directly next to the @.',
            ],
          },
          {
            heading: 'Root Causes and the CII Spelling',
            paragraphs: [
              'Typical causes are a contact consisting only of the delivery email, phone numbers kept in the CRM but not in the billing entity, and placeholders such as "n/a" or "-" in the master data. Placeholders are especially treacherous: they fill the field formally but fail the BR-DE-27 and BR-DE-28 format warnings and are worthless to the buyer.',
              'In CII the contact is ram:DefinedTradeContact under ram:SellerTradeParty: BT-41 as ram:PersonName or ram:DepartmentName, BT-42 as ram:TelephoneUniversalCommunication with ram:CompleteNumber, BT-43 as ram:EmailURIUniversalCommunication with ram:URIID. Maintain the three fields centrally in the company record so UBL and CII exports use the same values.',
            ],
            codeExample: {
              label: 'CII D16B: DefinedTradeContact with BT-41, BT-42 and BT-43',
              code: `<ram:DefinedTradeContact>
  <ram:PersonName>Accounts, Anna Beispiel</ram:PersonName>          <!-- BT-41 -->
  <ram:TelephoneUniversalCommunication>
    <ram:CompleteNumber>+49 221 123456</ram:CompleteNumber>        <!-- BT-42 -->
  </ram:TelephoneUniversalCommunication>
  <ram:EmailURIUniversalCommunication>
    <ram:URIID>rechnung@firma.example</ram:URIID>                   <!-- BT-43 -->
  </ram:EmailURIUniversalCommunication>
</ram:DefinedTradeContact>`,
            },
            bullets: [
              'A shared mailbox such as rechnung@ is allowed and often more sensible than a personal address.',
              'Give the phone number with country code (+49) so it stays unambiguous internationally.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Contact rules BR-DE-2 and BR-DE-5 to BR-DE-7, BR-DE-27/28',
          headers: ['Rule', 'Checks', 'Severity'],
          rows: [
            ['BR-DE-2', 'BG-6 group present', 'Fatal'],
            ['BR-DE-5', 'BT-41 contact point', 'Fatal'],
            ['BR-DE-6', 'BT-42 telephone number', 'Fatal'],
            ['BR-DE-7', 'BT-43 email address', 'Fatal'],
            ['BR-DE-27', 'BT-42 with at least three digits', 'Warning'],
            ['BR-DE-28', 'BT-43 with exactly one @ in valid form', 'Warning'],
          ],
        },
        howToTitle: 'Fix BR-DE-5, BR-DE-6 and BR-DE-7 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read the missing contact fields', text: 'Check whether BR-DE-5 (name), BR-DE-6 (phone), BR-DE-7 (email) or the format warnings BR-DE-27/BR-DE-28 are reported.' },
          { name: 'Complete the contact in the company record', text: 'Enter contact point, phone with country code and a valid email address in the contact fields of your company master data.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until no contact errors or warnings remain.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-5, BR-DE-6 and BR-DE-7',
        faqs: [
          { q: 'May BT-41 be a department instead of a person?', a: 'Yes. BT-41 is the contact point and can be a department such as "Accounts"; in CII it then appears as ram:DepartmentName instead of ram:PersonName.' },
          { q: 'Is an email address without a phone number enough?', a: 'No. BR-DE-6 makes the telephone number BT-42 mandatory in XRechnung, even if queries are only wanted by email.' },
          { q: 'Are BR-DE-27 and BR-DE-28 just warnings I can ignore?', a: 'They do not invalidate the invoice on their own, but they almost always indicate placeholders or typos. A buyer who needs the contact would hit a dead end — fix the master data.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rules BR-DE-5 to BR-DE-7, BR-DE-27 and BR-DE-28', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Mandatory fields and format requirements of the seller contact BG-6.' },
          { title: 'Peppol BIS Billing 3.0 – Seller contact (BG-6)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantic definition of BT-41, BT-42 and BT-43 in EN 16931.' },
        ],
      },
    },
  },
  // 4. BR-DE-22 unique embedded attachment filenames
  {
    id: 'br-de-22-attachment-filename',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-22-anhang-dateiname-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-22-attachment-filename',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['security-zugferd-pdf-xxe-triage', 'check-xrechnung-locally', 'ubl-vs-cii-xrechnung-erp-datev'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-22 beheben: Dateinamen eingebetteter Anhänge müssen eindeutig sein',
        seoTitle: 'BR-DE-22 Anhang-Dateiname eindeutig EmbeddedDocument | TabKlar',
        metaDescription:
          'BR-DE-22 bedeutet: Zwei eingebettete Anhänge tragen denselben filename. So benennen Sie Leistungsnachweise und Stundenzettel in UBL und CII eindeutig und.',
        keywords: ['BR-DE-22 XRechnung Fehler', 'EmbeddedDocumentBinaryObject filename eindeutig', 'XRechnung Anhang Leistungsnachweis', 'AdditionalDocumentReference Anhang', 'AttachmentBinaryObject filename CII'],
        excerpt: 'Praxisbeispiel: Zwei Stundenzettel heißen beide „nachweis.pdf“ — erst beim Einbetten in die XRechnung wird daraus der fatale Fehler BR-DE-22.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-22 ist ein fataler Fehler: Das filename-Attribut aller eingebetteten Anhänge (EmbeddedDocumentBinaryObject in UBL, AttachmentBinaryObject in CII) muss innerhalb einer Rechnung eindeutig sein. Heißen zwei Anhänge gleich, etwa zweimal „nachweis.pdf“, wird die Datei abgelehnt, weil der Empfänger die Anhänge nicht sicher auseinanderhalten und referenzieren kann. Vergeben Sie sprechende, eindeutige Dateinamen, zum Beispiel mit Zeitraum oder Positionsbezug, und exportieren Sie neu.',
        sections: [
          {
            heading: 'Praxisbeispiel: Zwei Stundenzettel mit demselben Namen',
            paragraphs: [
              'Ein Personaldienstleister rechnet zwei Einsätze ab und bettet je Einsatz einen Stundenzettel als PDF in die XRechnung ein. Beide Dateien kommen aus demselben Export des Zeiterfassungssystems und heißen „nachweis.pdf“. Lokal liegen sie in verschiedenen Ordnern, im XML aber stehen zwei Anhänge mit identischem filename — die Prüfung meldet BR-DE-22 als fatalen Fehler.',
              'Dasselbe passiert mit Scans namens „scan.pdf“, Fotos namens „IMG_0001.jpg“ aus zwei Baustellen oder einem Anhang, der versehentlich zweimal angehängt wurde. Entscheidend ist allein das filename-Attribut im XML, nicht der Ordner auf der Festplatte.',
            ],
            codeExample: {
              label: 'UBL 2.1: zwei Anhänge mit gleichem vs. eindeutigem filename',
              code: `<!-- Fehler BR-DE-22: filename zweimal identisch -->
<cac:AdditionalDocumentReference>
  <cbc:ID>ANL-1</cbc:ID>
  <cac:Attachment>
    <cbc:EmbeddedDocumentBinaryObject mimeCode="application/pdf"
      filename="nachweis.pdf">JVBERi0xLjQK...</cbc:EmbeddedDocumentBinaryObject>
  </cac:Attachment>
</cac:AdditionalDocumentReference>
<cac:AdditionalDocumentReference>
  <cbc:ID>ANL-2</cbc:ID>
  <cac:Attachment>
    <cbc:EmbeddedDocumentBinaryObject mimeCode="application/pdf"
      filename="nachweis.pdf">JVBERi0xLjQK...</cbc:EmbeddedDocumentBinaryObject>
  </cac:Attachment>
</cac:AdditionalDocumentReference>

<!-- Korrekt: eindeutige, sprechende Dateinamen -->
<!-- filename="stundenzettel-2026-11-einsatz-a.pdf" -->
<!-- filename="stundenzettel-2026-11-einsatz-b.pdf" -->`,
            },
            bullets: [
              'Geprüft wird das filename-Attribut, nicht die Dokumenten-ID (BT-122) — auch unterschiedliche IDs retten gleiche Dateinamen nicht.',
              'Eindeutigkeit gilt pro Rechnung; derselbe Name in zwei verschiedenen Rechnungen ist unproblematisch.',
              'Anhänge, die nur verlinkt statt eingebettet sind (BT-124), haben kein filename-Attribut und fallen nicht unter BR-DE-22.',
            ],
          },
          {
            heading: 'Ursachen, Benennungsschema und CII-Schreibweise',
            paragraphs: [
              'Ursache ist fast immer ein Export- oder Scanprozess, der immer denselben Standardnamen vergibt. Lösen Sie das an der Quelle: Ein Benennungsschema mit Belegnummer, Zeitraum oder Position, etwa „leistungsnachweis-RE-2026-1042-pos1.pdf“, macht Anhänge eindeutig und für den Empfänger sofort zuordenbar. Reine Zähler wie „anhang1.pdf“ und „anhang2.pdf“ bestehen die Prüfung, helfen der Buchhaltung aber wenig.',
              'In CII heißen die Elemente ram:AdditionalReferencedDocument mit ram:AttachmentBinaryObject und demselben filename-Attribut. Achten Sie außerdem auf den korrekten MIME-Typ im mimeCode-Attribut und darauf, dass wirklich die gemeinten Dateien eingebettet sind — ein doppelt angehängter Stundenzettel mit neuem Namen besteht BR-DE-22, ist inhaltlich aber falsch.',
            ],
            codeExample: {
              label: 'CII D16B: AttachmentBinaryObject mit eindeutigem filename',
              code: `<ram:AdditionalReferencedDocument>
  <ram:IssuerAssignedID>ANL-1</ram:IssuerAssignedID>
  <ram:TypeCode>916</ram:TypeCode>
  <ram:AttachmentBinaryObject mimeCode="application/pdf"
    filename="stundenzettel-2026-11-einsatz-a.pdf">JVBERi0xLjQK...</ram:AttachmentBinaryObject>
</ram:AdditionalReferencedDocument>
<ram:AdditionalReferencedDocument>
  <ram:IssuerAssignedID>ANL-2</ram:IssuerAssignedID>
  <ram:TypeCode>916</ram:TypeCode>
  <ram:AttachmentBinaryObject mimeCode="application/pdf"
    filename="stundenzettel-2026-11-einsatz-b.pdf">JVBERi0xLjQK...</ram:AttachmentBinaryObject>
</ram:AdditionalReferencedDocument>`,
            },
            bullets: [
              'Dateinamen ohne Leerzeichen und Sonderzeichen vergeben, damit Portale sie unverändert übernehmen.',
              'Vor dem Versand Anhangliste und Dateinamen im Prüfbericht kontrollieren, nicht nur die Fehlerfreiheit.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Anhang-Fehler und ihre Regeln',
          headers: ['Befund', 'Regel', 'Behebung'],
          rows: [
            ['Zwei Anhänge, gleicher filename', 'BR-DE-22 (fatal)', 'Eindeutige, sprechende Dateinamen vergeben'],
            ['Anhang ohne Dokumenten-ID', 'BR-52 / BT-122', 'ID je Anhang in BG-24 ergänzen'],
            ['Falscher MIME-Typ am Anhang', 'BR-CL-24', 'mimeCode aus der zugelassenen Liste verwenden'],
            ['Nur Link statt eingebetteter Datei', 'BT-124, kein BR-DE-22', 'Absolute URL angeben oder Datei einbetten'],
          ],
        },
        howToTitle: 'BR-DE-22 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-DE-22 und doppelte Dateinamen ablesen', text: 'Kontrollieren Sie in der Fehlerliste, ob BR-DE-22 gemeldet wird, und suchen Sie im XML nach mehrfach vorkommenden filename-Attributen.' },
          { name: 'Anhänge eindeutig benennen', text: 'Vergeben Sie im Rechnungsprogramm oder im Quellsystem eindeutige Dateinamen mit Zeitraum, Position oder Belegbezug.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung mit den umbenannten Anhängen neu und prüfen Sie sie erneut lokal, bis BR-DE-22 verschwindet.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-22',
        faqs: [
          { q: 'Genügt es, nur die Dokumenten-IDs der Anhänge zu unterscheiden?', a: 'Nein. BR-DE-22 prüft ausdrücklich das filename-Attribut der eingebetteten Dateien. Unterschiedliche IDs bei gleichem Dateinamen lösen den Fehler weiterhin aus.' },
          { q: 'Darf derselbe Dateiname in der nächsten Rechnung wieder vorkommen?', a: 'Ja, die Eindeutigkeit gilt innerhalb einer Rechnung. „stundenzettel-2026-12.pdf“ in der Dezemberrechnung ist kein Problem, solange er dort nur einmal vorkommt.' },
          { q: 'Was ist mit Anhängen, die nur als Link angegeben sind?', a: 'Ein externer Link in BT-124 hat kein eingebettetes Binary und kein filename-Attribut, fällt also nicht unter BR-DE-22. Die URL muss dafür absolut und gültig sein.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-22 (eindeutige Anhang-Dateinamen)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Deutsche Zusatzregel für eingebettete Anhänge in BG-24.' },
          { title: 'Peppol BIS Billing 3.0 – Additional supporting documents (BG-24)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantik von BT-122 bis BT-125 für Anhänge und externe Dokumente.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-22: Embedded Attachment Filenames Must Be Unique',
        seoTitle: 'Fix BR-DE-22 Unique Attachment Filename | TabKlar',
        metaDescription:
          'BR-DE-22 means two embedded attachments share the same filename. Give timesheets and supporting documents unique names in UBL and CII, then re-validate locally.',
        keywords: ['fix BR-DE-22 XRechnung error', 'EmbeddedDocumentBinaryObject unique filename', 'XRechnung attachment supporting document', 'AdditionalDocumentReference attachment', 'AttachmentBinaryObject filename CII'],
        excerpt: 'Real-world case: two timesheets are both called "nachweis.pdf" — once embedded in the XRechnung, that becomes the fatal BR-DE-22 error.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-22 is a fatal error: the filename attribute of all embedded attachments (EmbeddedDocumentBinaryObject in UBL, AttachmentBinaryObject in CII) must be unique within one invoice. If two attachments share a name, for example "nachweis.pdf" twice, the file is rejected because the buyer cannot reliably tell the attachments apart or reference them. Assign descriptive, unique filenames, for example with period or line reference, and re-export.',
        sections: [
          {
            heading: 'Real-World Case: Two Timesheets With the Same Name',
            paragraphs: [
              'A staffing agency bills two assignments and embeds one timesheet PDF per assignment in the XRechnung. Both files come from the same time-tracking export and are called "nachweis.pdf". Locally they sit in different folders, but in the XML there are two attachments with an identical filename — validation reports BR-DE-22 as a fatal error.',
              'The same happens with scans called "scan.pdf", photos called "IMG_0001.jpg" from two construction sites, or an attachment added twice by mistake. Only the filename attribute in the XML matters, not the folder on disk.',
            ],
            codeExample: {
              label: 'UBL 2.1: two attachments with identical vs unique filename',
              code: `<!-- Error BR-DE-22: filename identical twice -->
<cac:AdditionalDocumentReference>
  <cbc:ID>ANL-1</cbc:ID>
  <cac:Attachment>
    <cbc:EmbeddedDocumentBinaryObject mimeCode="application/pdf"
      filename="nachweis.pdf">JVBERi0xLjQK...</cbc:EmbeddedDocumentBinaryObject>
  </cac:Attachment>
</cac:AdditionalDocumentReference>
<cac:AdditionalDocumentReference>
  <cbc:ID>ANL-2</cbc:ID>
  <cac:Attachment>
    <cbc:EmbeddedDocumentBinaryObject mimeCode="application/pdf"
      filename="nachweis.pdf">JVBERi0xLjQK...</cbc:EmbeddedDocumentBinaryObject>
  </cac:Attachment>
</cac:AdditionalDocumentReference>

<!-- Correct: unique, descriptive filenames -->
<!-- filename="timesheet-2026-11-assignment-a.pdf" -->
<!-- filename="timesheet-2026-11-assignment-b.pdf" -->`,
            },
            bullets: [
              'Validation checks the filename attribute, not the document identifier (BT-122) — different IDs do not rescue identical filenames.',
              'Uniqueness applies per invoice; the same name in two different invoices is fine.',
              'Attachments that are only linked instead of embedded (BT-124) have no filename attribute and are outside BR-DE-22.',
            ],
          },
          {
            heading: 'Root Causes, Naming Scheme and the CII Spelling',
            paragraphs: [
              'The cause is almost always an export or scanning process that always assigns the same default name. Fix it at the source: a naming scheme with document number, period or line, such as "supporting-doc-RE-2026-1042-line1.pdf", makes attachments unique and immediately assignable for the buyer. Pure counters such as "attachment1.pdf" and "attachment2.pdf" pass validation but help accounting very little.',
              'In CII the elements are ram:AdditionalReferencedDocument with ram:AttachmentBinaryObject and the same filename attribute. Also check the correct MIME type in the mimeCode attribute and that the intended files are really embedded — a duplicated timesheet under a new name passes BR-DE-22 but is still wrong in content.',
            ],
            codeExample: {
              label: 'CII D16B: AttachmentBinaryObject with unique filename',
              code: `<ram:AdditionalReferencedDocument>
  <ram:IssuerAssignedID>ANL-1</ram:IssuerAssignedID>
  <ram:TypeCode>916</ram:TypeCode>
  <ram:AttachmentBinaryObject mimeCode="application/pdf"
    filename="timesheet-2026-11-assignment-a.pdf">JVBERi0xLjQK...</ram:AttachmentBinaryObject>
</ram:AdditionalReferencedDocument>
<ram:AdditionalReferencedDocument>
  <ram:IssuerAssignedID>ANL-2</ram:IssuerAssignedID>
  <ram:TypeCode>916</ram:TypeCode>
  <ram:AttachmentBinaryObject mimeCode="application/pdf"
    filename="timesheet-2026-11-assignment-b.pdf">JVBERi0xLjQK...</ram:AttachmentBinaryObject>
</ram:AdditionalReferencedDocument>`,
            },
            bullets: [
              'Use filenames without spaces or special characters so portals accept them unchanged.',
              'Before sending, check the attachment list and filenames in the report, not just the absence of errors.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Attachment errors and their rules',
          headers: ['Finding', 'Rule', 'Fix'],
          rows: [
            ['Two attachments, same filename', 'BR-DE-22 (fatal)', 'Assign unique, descriptive filenames'],
            ['Attachment without document ID', 'BR-52 / BT-122', 'Add an ID per attachment in BG-24'],
            ['Wrong MIME type on attachment', 'BR-CL-24', 'Use a mimeCode from the permitted list'],
            ['Link only instead of embedded file', 'BT-124, no BR-DE-22', 'Give an absolute URL or embed the file'],
          ],
        },
        howToTitle: 'Fix BR-DE-22 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-DE-22 and the duplicated filenames', text: 'Check the findings list for BR-DE-22 and search the XML for filename attributes that occur more than once.' },
          { name: 'Name attachments uniquely', text: 'Assign unique filenames with period, line or document reference in your billing software or source system.' },
          { name: 'Re-export and validate again', text: 'Export the invoice with the renamed attachments and re-validate locally until BR-DE-22 disappears.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-22',
        faqs: [
          { q: 'Is it enough to distinguish only the attachment document IDs?', a: 'No. BR-DE-22 explicitly checks the filename attribute of the embedded files. Different IDs with the same filename still trigger the error.' },
          { q: 'May the same filename appear again in the next invoice?', a: 'Yes, uniqueness applies within one invoice. "timesheet-2026-12.pdf" in the December invoice is fine as long as it occurs only once there.' },
          { q: 'What about attachments given only as a link?', a: 'An external link in BT-124 has no embedded binary and no filename attribute, so it is outside BR-DE-22. The URL must be absolute and valid instead.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rule BR-DE-22 (unique attachment filenames)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'German extension rule for embedded attachments in BG-24.' },
          { title: 'Peppol BIS Billing 3.0 – Additional supporting documents (BG-24)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantics of BT-122 to BT-125 for attachments and external documents.' },
        ],
      },
    },
  },
  // 5. BR-DE-23/24/25 payment means code (BT-81) vs group BG-17/18/19
  {
    id: 'br-de-23-24-25-payment-means-group',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-23-br-de-24-br-de-25-zahlungsart-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-23-br-de-24-br-de-25-payment-means',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-1-payment-instructions-bt23-process', 'br-de-19-20-sepa-iban-bt84-bt91', 'br-de-30-31-direct-debit-creditor-iban'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-23, BR-DE-24 & BR-DE-25 beheben: Zahlungsart BT-81 passt nicht zur Gruppe BG-17/18/19',
        seoTitle: 'BR-DE-23/24/25 Zahlungsart BT-81 BG-17 BG-18 BG-19 | TabKlar',
        metaDescription:
          'BR-DE-23, BR-DE-24 und BR-DE-25 bedeuten: Der Zahlungsartcode BT-81 (30/58, 48/54/55 oder 59) passt nicht zur übermittelten Gruppe BG-17, BG-18 oder BG-19.',
        keywords: ['BR-DE-23 XRechnung Fehler', 'BR-DE-24 Kartenzahlung BG-18', 'BR-DE-25 Lastschrift BG-19', 'BT-81 Payment means type code 58 59', 'BG-17 CREDIT TRANSFER fehlt'],
        excerpt: 'Praxisbeispiel: Das ERP setzt Zahlungsart 58 für SEPA-Überweisung, exportiert aber zusätzlich die alten Lastschriftdaten — BR-DE-23-b lehnt die Kombination ab.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-23, BR-DE-24 und BR-DE-25 sind fatale Fehler: Der Zahlungsartcode BT-81 bestimmt genau eine passende Gruppe. Überweisung (30 oder 58) verlangt BG-17 CREDIT TRANSFER und verbietet BG-18/BG-19 (BR-DE-23-a/b). Kartenzahlung (48, 54 oder 55) verlangt genau BG-18 PAYMENT CARD INFORMATION (BR-DE-24-a/b). Lastschrift (59) verlangt genau BG-19 DIRECT DEBIT (BR-DE-25-a/b). Code und Gruppe müssen aus derselben Zahlungsart stammen; überzählige Gruppen aus anderen Zahlungsarten entfernen.',
        sections: [
          {
            heading: 'Praxisbeispiel: SEPA-Code mit alten Lastschriftdaten im Export',
            paragraphs: [
              'Ein Versandhändler stellt einen Kunden von Lastschrift auf Überweisung um. Das ERP setzt BT-81 korrekt auf 58 und exportiert die IBAN in BG-17, hängt aber aus dem Kundenstamm weiterhin die Mandatsdaten als BG-19 an. Die Prüfung meldet BR-DE-23-b: Bei Überweisung dürfen BG-18 und BG-19 nicht übermittelt werden. Umgekehrt meldet BR-DE-25-a, wenn Code 59 gesetzt ist, die Lastschriftgruppe BG-19 aber fehlt.',
              'Der Fehler entsteht fast immer bei Zahlungsartwechseln und bei Vorlagen, die alle Zahlungsgruppen „vorsorglich“ exportieren. Die XRechnung will dagegen eine eindeutige Aussage: eine Zahlungsart, eine dazu passende Gruppe.',
            ],
            codeExample: {
              label: 'UBL 2.1: Code 58 mit verbotener BG-19 vs. korrekter BG-17 allein',
              code: `<!-- Fehler BR-DE-23-b: BT-81=58, aber BG-19 zusätzlich vorhanden -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 SEPA-Überweisung -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>                <!-- BT-84 IBAN -->
  </cac:PayeeFinancialAccount>
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>                           <!-- BG-19: hier verboten -->
  </cac:PaymentMandate>
</cac:PaymentMeans>

<!-- Korrekt: nur BG-17 zur Überweisung -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'BR-DE-23-a: Code 30/58 ohne BG-17. BR-DE-23-b: Code 30/58 mit BG-18 oder BG-19.',
              'BR-DE-24-a/b: Code 48/54/55 verlangt genau BG-18, BG-17 und BG-19 sind dann verboten.',
              'BR-DE-25-a/b: Code 59 verlangt genau BG-19, BG-17 und BG-18 sind dann verboten.',
            ],
          },
          {
            heading: 'Welche Gruppe zu welchem Code gehört — auch in CII',
            paragraphs: [
              'Entscheiden Sie zuerst die tatsächliche Zahlungsart und leiten Sie Code und Gruppe daraus ab, statt beide getrennt zu pflegen. Überweisung heißt 30 (allgemein) oder 58 (SEPA) mit BG-17 und IBAN in BT-84. Kartenzahlung heißt 48, 54 oder 55 mit BG-18 und maskierter Kartennummer in BT-87. SEPA-Lastschrift heißt 59 mit BG-19, Gläubiger-ID in BT-90 und Käufer-IBAN in BT-91; dazu kommen die Pflichten aus BR-DE-30 und BR-DE-31.',
              'In CII steht BT-81 als ram:TypeCode in ram:SpecifiedTradeSettlementPaymentMeans, BG-17 als ram:PayeePartyCreditorFinancialAccount, BG-18 als ram:ApplicableTradeSettlementFinancialCard und BG-19 über ram:DirectDebitMandateID samt ram:PayerPartyDebtorFinancialAccount. Die Kombinationsregeln gelten in beiden Syntaxen identisch.',
            ],
            codeExample: {
              label: 'CII D16B: Lastschrift Code 59 mit BG-19 (Mandat und Käufer-IBAN)',
              code: `<ram:SpecifiedTradeSettlementPaymentMeans>
  <ram:TypeCode>59</ram:TypeCode>                          <!-- BT-81 SEPA-Lastschrift -->
  <ram:DirectDebitMandateID>MANDAT-4711</ram:DirectDebitMandateID>  <!-- BT-89 -->
  <ram:PayerPartyDebtorFinancialAccount>
    <ram:IBANID>DE27100777770209299700</ram:IBANID>        <!-- BT-91 -->
  </ram:PayerPartyDebtorFinancialAccount>
</ram:SpecifiedTradeSettlementPaymentMeans>
<!-- Gläubiger-ID BT-90 steht in CreditorReferenceID der Abrechnung -->`,
            },
            bullets: [
              'Mehrere Zahlungsarten in einer Rechnung sind möglich, aber jede BG-16-Gruppe braucht ihren eigenen passenden Code.',
              'Nach einem Zahlungsartwechsel im Kundenstamm eine Testrechnung exportieren und die Zahlungsgruppe kontrollieren.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Zahlungsartcode BT-81 und die einzig passende Gruppe',
          headers: ['BT-81', 'Zahlungsart', 'Pflichtgruppe / verboten'],
          rows: [
            ['30 / 58', 'Überweisung / SEPA-Überweisung', 'BG-17 Pflicht; BG-18, BG-19 verboten (BR-DE-23)'],
            ['48 / 54 / 55', 'Kartenzahlung', 'Genau BG-18; BG-17, BG-19 verboten (BR-DE-24)'],
            ['59', 'SEPA-Lastschrift', 'Genau BG-19; BG-17, BG-18 verboten (BR-DE-25)'],
            ['Andere Codes', 'z. B. Barzahlung', 'Keine der drei Gruppen aus diesen Regeln erzwungen'],
          ],
        },
        howToTitle: 'BR-DE-23, BR-DE-24 und BR-DE-25 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'Code und Gruppe aus dem Befund ablesen', text: 'Kontrollieren Sie, welche Regel gemeldet wird und welcher Wert in BT-81 steht; daraus ergibt sich die einzig passende Gruppe.' },
          { name: 'Zahlungsart im ERP eindeutig einstellen', text: 'Stellen Sie die Zahlungsart so ein, dass nur die passende Gruppe BG-17, BG-18 oder BG-19 exportiert wird und Altgruppen entfallen.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis keine BR-DE-23/24/25-Fehler mehr erscheinen.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-23, BR-DE-24 und BR-DE-25',
        faqs: [
          { q: 'Darf ich Überweisungs- und Lastschriftdaten gleichzeitig angeben?', a: 'Nicht in derselben Zahlungsgruppe: Zu Code 30/58 sind BG-18 und BG-19 verboten, zu Code 59 sind BG-17 und BG-18 verboten. Zwei Zahlungsarten brauchen zwei getrennte BG-16-Gruppen mit jeweils passendem Code.' },
          { q: 'Was ist der Unterschied zwischen Code 30 und 58?', a: '30 ist die allgemeine Überweisung, 58 ausdrücklich die SEPA-Überweisung. Nur bei 58 prüft BR-DE-19 zusätzlich die IBAN in BT-84 auf korrekte Prüfziffern.' },
          { q: 'Warum meldet die Prüfung BR-DE-23-a, obwohl eine IBAN im XML steht?', a: 'Dann steht die IBAN vermutlich nicht in BG-17, sondern an anderer Stelle, etwa als allgemeine Kontoverbindung. Geprüft wird die Gruppe CREDIT TRANSFER innerhalb der Zahlungsangaben BG-16.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregeln BR-DE-23, BR-DE-24 und BR-DE-25 (BT-81)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Kombinationsregeln für Zahlungsartcode und Zahlungsgruppen.' },
          { title: 'Peppol BIS Billing 3.0 – Payment instructions (BG-16)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantik von BT-81 und den Gruppen BG-17, BG-18 und BG-19.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-23, BR-DE-24 & BR-DE-25: Payment Means BT-81 Does Not Match BG-17/18/19',
        seoTitle: 'Fix BR-DE-23/24/25 Payment Means BT-81 Groups | TabKlar',
        metaDescription:
          'BR-DE-23, BR-DE-24 and BR-DE-25 mean the payment means code BT-81 (30/58, 48/54/55 or 59) does not match the transmitted group BG-17, BG-18 or BG-19.',
        keywords: ['fix BR-DE-23 XRechnung error', 'BR-DE-24 card payment BG-18', 'BR-DE-25 direct debit BG-19', 'BT-81 payment means type code 58 59', 'BG-17 credit transfer missing'],
        excerpt: 'Real-world case: the ERP sets payment means 58 for SEPA transfer but also exports the old direct-debit data — BR-DE-23-b rejects the combination.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-23, BR-DE-24 and BR-DE-25 are fatal errors: the payment means type code BT-81 determines exactly one matching group. Credit transfer (30 or 58) requires BG-17 CREDIT TRANSFER and forbids BG-18/BG-19 (BR-DE-23-a/b). Card payment (48, 54 or 55) requires exactly BG-18 PAYMENT CARD INFORMATION (BR-DE-24-a/b). Direct debit (59) requires exactly BG-19 DIRECT DEBIT (BR-DE-25-a/b). Code and group must come from the same payment method; remove surplus groups from other methods.',
        sections: [
          {
            heading: 'Real-World Case: SEPA Code With Old Direct-Debit Data in the Export',
            paragraphs: [
              'An online retailer switches a customer from direct debit to credit transfer. The ERP correctly sets BT-81 to 58 and exports the IBAN in BG-17, but still attaches the mandate data from the customer record as BG-19. Validation reports BR-DE-23-b: with a credit transfer, BG-18 and BG-19 must not be transmitted. Conversely, BR-DE-25-a fires when code 59 is set but the direct-debit group BG-19 is missing.',
              'This error almost always arises from payment-method changes and from templates that export all payment groups "just in case". XRechnung wants an unambiguous statement instead: one payment method, one matching group.',
            ],
            codeExample: {
              label: 'UBL 2.1: code 58 with forbidden BG-19 vs correct BG-17 alone',
              code: `<!-- Error BR-DE-23-b: BT-81=58 but BG-19 also present -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>          <!-- BT-81 SEPA transfer -->
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>                <!-- BT-84 IBAN -->
  </cac:PayeeFinancialAccount>
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>                           <!-- BG-19: forbidden here -->
  </cac:PaymentMandate>
</cac:PaymentMeans>

<!-- Correct: BG-17 only for the transfer -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'BR-DE-23-a: code 30/58 without BG-17. BR-DE-23-b: code 30/58 with BG-18 or BG-19.',
              'BR-DE-24-a/b: code 48/54/55 requires exactly BG-18; BG-17 and BG-19 are then forbidden.',
              'BR-DE-25-a/b: code 59 requires exactly BG-19; BG-17 and BG-18 are then forbidden.',
            ],
          },
          {
            heading: 'Which Group Belongs to Which Code — Including CII',
            paragraphs: [
              'Decide the actual payment method first and derive code and group from it, instead of maintaining both separately. Credit transfer means 30 (generic) or 58 (SEPA) with BG-17 and the IBAN in BT-84. Card payment means 48, 54 or 55 with BG-18 and the masked card number in BT-87. SEPA direct debit means 59 with BG-19, creditor identifier in BT-90 and buyer IBAN in BT-91, plus the duties from BR-DE-30 and BR-DE-31.',
              'In CII, BT-81 is ram:TypeCode in ram:SpecifiedTradeSettlementPaymentMeans, BG-17 is ram:PayeePartyCreditorFinancialAccount, BG-18 is ram:ApplicableTradeSettlementFinancialCard and BG-19 is expressed via ram:DirectDebitMandateID plus ram:PayerPartyDebtorFinancialAccount. The combination rules apply identically in both syntaxes.',
            ],
            codeExample: {
              label: 'CII D16B: direct debit code 59 with BG-19 (mandate and buyer IBAN)',
              code: `<ram:SpecifiedTradeSettlementPaymentMeans>
  <ram:TypeCode>59</ram:TypeCode>                          <!-- BT-81 SEPA direct debit -->
  <ram:DirectDebitMandateID>MANDAT-4711</ram:DirectDebitMandateID>  <!-- BT-89 -->
  <ram:PayerPartyDebtorFinancialAccount>
    <ram:IBANID>DE27100777770209299700</ram:IBANID>        <!-- BT-91 -->
  </ram:PayerPartyDebtorFinancialAccount>
</ram:SpecifiedTradeSettlementPaymentMeans>
<!-- Creditor identifier BT-90 sits in CreditorReferenceID of the settlement -->`,
            },
            bullets: [
              'Several payment methods on one invoice are possible, but each BG-16 group needs its own matching code.',
              'After changing the payment method in the customer record, export a test invoice and inspect the payment group.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Payment means code BT-81 and its only matching group',
          headers: ['BT-81', 'Payment method', 'Required group / forbidden'],
          rows: [
            ['30 / 58', 'Credit transfer / SEPA transfer', 'BG-17 required; BG-18, BG-19 forbidden (BR-DE-23)'],
            ['48 / 54 / 55', 'Card payment', 'Exactly BG-18; BG-17, BG-19 forbidden (BR-DE-24)'],
            ['59', 'SEPA direct debit', 'Exactly BG-19; BG-17, BG-18 forbidden (BR-DE-25)'],
            ['Other codes', 'e.g. cash', 'None of the three groups forced by these rules'],
          ],
        },
        howToTitle: 'Fix BR-DE-23, BR-DE-24 and BR-DE-25 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read code and group from the finding', text: 'Check which rule is reported and which value sits in BT-81; that determines the only matching group.' },
          { name: 'Set the payment method unambiguously in the ERP', text: 'Configure the payment method so only the matching group BG-17, BG-18 or BG-19 is exported and legacy groups drop out.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until no BR-DE-23/24/25 errors remain.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-23, BR-DE-24 and BR-DE-25',
        faqs: [
          { q: 'May I state transfer and direct-debit details at the same time?', a: 'Not within the same payment group: with code 30/58, BG-18 and BG-19 are forbidden; with code 59, BG-17 and BG-18 are forbidden. Two payment methods need two separate BG-16 groups, each with its matching code.' },
          { q: 'What is the difference between code 30 and 58?', a: '30 is the generic credit transfer, 58 explicitly the SEPA credit transfer. Only for 58 does BR-DE-19 additionally check the IBAN in BT-84 for valid check digits.' },
          { q: 'Why does validation report BR-DE-23-a although an IBAN is in the XML?', a: 'Then the IBAN probably sits outside BG-17, for example as a general account reference. Validation checks the CREDIT TRANSFER group inside the payment instructions BG-16.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rules BR-DE-23, BR-DE-24 and BR-DE-25 (BT-81)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Combination rules for payment means code and payment groups.' },
          { title: 'Peppol BIS Billing 3.0 – Payment instructions (BG-16)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantics of BT-81 and the groups BG-17, BG-18 and BG-19.' },
        ],
      },
    },
  },
  // 6. BR-DE-26 corrected invoice (384) preceding invoice reference BG-3
  {
    id: 'br-de-26-corrected-invoice-reference',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-26-korrekturrechnung-384-bezug-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-26-corrected-invoice-384-reference',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-17-invoice-type-code', 'stornorechnung-creditnote-381-xrechnung', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-26 beheben: Korrekturrechnung 384 braucht Bezug zur Vorgängerrechnung BG-3',
        seoTitle: 'BR-DE-26 Korrekturrechnung 384 Vorgängerbezug BT-25 | TabKlar',
        metaDescription:
          'BR-DE-26 warnt: Eine Korrekturrechnung mit Typcode 384 sollte die Vorgängerrechnung in BG-3 mit BT-25 referenzieren.',
        keywords: ['BR-DE-26 XRechnung Warnung', 'Korrekturrechnung 384 Bezug Vorgängerrechnung', 'BT-25 Preceding invoice reference', 'BG-3 BillingReference UBL', 'InvoiceReferencedDocument CII'],
        excerpt: 'Praxisbeispiel: Eine fehlerhafte Rechnung wird als 384 neu ausgestellt, aber ohne Verweis auf die alte Rechnungsnummer — der Käufer kann beide Belege nicht zuordnen.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-26 ist eine Warnung der XRechnung: Wird der Rechnungsartcode 384 (Korrekturrechnung) in BT-3 verwendet, soll die Gruppe PRECEDING INVOICE REFERENCE (BG-3) mindestens einmal vorhanden sein, also die Nummer der ersetzten Rechnung in BT-25, sinnvollerweise mit deren Ausstellungsdatum in BT-26. Ohne diesen Bezug weiß der Käufer nicht, welche Rechnung ersetzt wird, und zahlt im Zweifel doppelt oder gar nicht. Tragen Sie den Vorgängerbezug im ERP ein und exportieren Sie neu.',
        sections: [
          {
            heading: 'Praxisbeispiel: Korrigierte Rechnung ohne Verweis auf das Original',
            paragraphs: [
              'Ein Großhändler stellt fest, dass auf Rechnung RE-2026-0815 ein falscher Steuersatz steht. Er storniert intern und stellt eine neue Rechnung mit Typcode 384 aus, vergisst aber den Verweis auf die alte Nummer. Die Prüfung meldet BR-DE-26 als Warnung, und die Buchhaltung des Käufers fragt nach: Ersetzt die neue Rechnung RE-2026-0815 oder ist sie eine zusätzliche Forderung?',
              'Genau diese Zuordnung leistet BG-3. Die Warnung ist deshalb mehr als Formalismus: Ohne Vorgängerbezug bleibt offen, ob die ursprüngliche Rechnung zu stornieren, bereits bezahlt oder noch offen ist.',
            ],
            codeExample: {
              label: 'UBL 2.1: Typcode 384 ohne und mit BillingReference BG-3',
              code: `<!-- Warnung BR-DE-26: 384 ohne Vorgängerbezug -->
<cbc:InvoiceTypeCode>384</cbc:InvoiceTypeCode>            <!-- BT-3 -->

<!-- Korrekt: BG-3 mit BT-25 und BT-26 -->
<cbc:InvoiceTypeCode>384</cbc:InvoiceTypeCode>
<cac:BillingReference>
  <cac:InvoiceDocumentReference>
    <cbc:ID>RE-2026-0815</cbc:ID>                         <!-- BT-25 Vorgängernummer -->
    <cbc:IssueDate>2026-11-03</cbc:IssueDate>              <!-- BT-26 Vorgängerdatum -->
  </cac:InvoiceDocumentReference>
</cac:BillingReference>`,
            },
            bullets: [
              'BR-DE-26 ist eine Warnung, kein fataler Fehler — viele Käufer verlangen den Bezug trotzdem und fragen sonst nach.',
              'BT-25 ist die Nummer der ersetzten Rechnung, nicht die Nummer der Korrekturrechnung selbst.',
              'Bei mehreren ersetzten Rechnungen BG-3 mehrfach übermitteln, je Vorgänger einmal.',
            ],
          },
          {
            heading: '384 oder 381 — und die CII-Schreibweise',
            paragraphs: [
              'Verwechseln Sie Korrekturrechnung und Gutschrift nicht: Code 384 ersetzt eine fehlerhafte Rechnung durch eine korrigierte Fassung und braucht den Vorgängerbezug. Code 381 ist eine Gutschrift beziehungsweise Stornorechnung mit Betrag zugunsten des Käufers; auch dort ist ein Bezug auf die Ursprungsrechnung sinnvoll, BR-DE-26 zielt aber ausdrücklich auf 384. Welcher Vorgang vorliegt, entscheidet die Buchhaltung.',
              'In CII steht BG-3 als ram:InvoiceReferencedDocument in der Abrechnung ram:ApplicableHeaderTradeSettlement, mit ram:IssuerAssignedID für BT-25 und ram:FormattedIssueDateTime für BT-26. Der Typcode 384 steht als ram:TypeCode im ExchangedDocument. Pflegen Sie den Vorgängerbezug als eigenes Feld im Beleg, nicht als Freitext in einer Notiz.',
            ],
            codeExample: {
              label: 'CII D16B: InvoiceReferencedDocument mit BT-25 und BT-26',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:InvoiceReferencedDocument>
    <ram:IssuerAssignedID>RE-2026-0815</ram:IssuerAssignedID>   <!-- BT-25 -->
    <ram:FormattedIssueDateTime>
      <qdt:DateTimeString format="102">20261103</qdt:DateTimeString>  <!-- BT-26 -->
    </ram:FormattedIssueDateTime>
  </ram:InvoiceReferencedDocument>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'Ein Freitext wie „Ersatz für RE-2026-0815“ in BT-22 ersetzt BG-3 nicht; geprüft wird die strukturierte Gruppe.',
              'Nach der Korrektur prüfen, ob auch Beträge und Steuer der neuen Rechnung vollständig neu berechnet wurden.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Korrekturrechnung 384 und Gutschrift 381 im Vergleich',
          headers: ['Vorgang', 'BT-3', 'Vorgängerbezug'],
          rows: [
            ['Fehlerhafte Rechnung ersetzen', '384 Korrekturrechnung', 'BG-3 mit BT-25 nach BR-DE-26 erwartet'],
            ['Betrag zugunsten des Käufers', '381 Gutschrift', 'Bezug sinnvoll, von BR-DE-26 nicht erzwungen'],
            ['Normale Rechnung', '380 Handelsrechnung', 'Kein Vorgängerbezug nötig'],
            ['Teil-/Anzahlungsrechnung', '326 Teilrechnung', 'Bezug auf Schlussrechnung umgekehrt üblich'],
          ],
        },
        howToTitle: 'BR-DE-26 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-DE-26 und Typcode 384 ablesen', text: 'Kontrollieren Sie, ob die Warnung BR-DE-26 erscheint und ob BT-3 tatsächlich 384 ist oder ein anderer Vorgang vorliegt.' },
          { name: 'Vorgängerbezug im ERP eintragen', text: 'Tragen Sie Nummer (BT-25) und Ausstellungsdatum (BT-26) der ersetzten Rechnung im dafür vorgesehenen Feld des Belegs ein.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Korrekturrechnung neu und prüfen Sie sie erneut lokal, bis BR-DE-26 verschwindet.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-26',
        faqs: [
          { q: 'Ist BR-DE-26 ein Fehler oder nur eine Warnung?', a: 'Eine Warnung: Die Rechnung wird dadurch allein nicht ungültig. Ohne Vorgängerbezug kann der Käufer die Korrektur aber nicht zuordnen, deshalb sollte BG-3 bei Code 384 immer gefüllt sein.' },
          { q: 'Reicht ein Hinweis in den Rechnungsnotizen?', a: 'Nein. Geprüft wird die strukturierte Gruppe BG-3 mit BT-25. Ein Freitext in BT-22 löst die Warnung nicht auf und ist für die automatische Verarbeitung wertlos.' },
          { q: 'Was, wenn die Korrektur mehrere Rechnungen ersetzt?', a: 'Dann wird BG-3 mehrfach übermittelt, einmal je Vorgängerrechnung mit deren Nummer und Datum. BR-DE-26 verlangt mindestens einen Bezug, weitere sind erlaubt.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-26 (Korrekturrechnung 384, BG-3)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Erwarteter Vorgängerbezug bei Rechnungsartcode 384.' },
          { title: 'Peppol BIS Billing 3.0 – Preceding invoice reference (BG-3)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantik von BT-25 und BT-26 in der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Warning BR-DE-26: Corrected Invoice 384 Needs a Preceding Invoice Reference BG-3',
        seoTitle: 'Fix BR-DE-26 Corrected Invoice 384 Reference BT-25 | TabKlar',
        metaDescription:
          'BR-DE-26 warns: a corrected invoice with type code 384 should reference the preceding invoice in BG-3 with BT-25. Enter the original number and date correctly.',
        keywords: ['BR-DE-26 XRechnung warning', 'corrected invoice 384 preceding reference', 'BT-25 preceding invoice reference', 'BG-3 BillingReference UBL', 'InvoiceReferencedDocument CII'],
        excerpt: 'Real-world case: a faulty invoice is reissued as type 384 but without a reference to the old invoice number — the buyer cannot match the two documents.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-26 is an XRechnung warning: when invoice type code 384 (corrected invoice) is used in BT-3, the PRECEDING INVOICE REFERENCE group (BG-3) should be present at least once, carrying the number of the replaced invoice in BT-25 and ideally its issue date in BT-26. Without that reference the buyer does not know which invoice is being replaced and may pay twice or not at all. Enter the preceding reference in your ERP and re-export.',
        sections: [
          {
            heading: 'Real-World Case: Corrected Invoice Without a Reference to the Original',
            paragraphs: [
              'A wholesaler notices a wrong VAT rate on invoice RE-2026-0815. It cancels internally and issues a new invoice with type code 384, but forgets the reference to the old number. Validation reports BR-DE-26 as a warning, and the buyer accounting team asks back: does the new invoice replace RE-2026-0815 or is it an additional claim?',
              'That matching is exactly what BG-3 provides. The warning is therefore more than formalism: without a preceding reference it stays unclear whether the original invoice is to be cancelled, already paid or still open.',
            ],
            codeExample: {
              label: 'UBL 2.1: type code 384 without and with BillingReference BG-3',
              code: `<!-- Warning BR-DE-26: 384 without preceding reference -->
<cbc:InvoiceTypeCode>384</cbc:InvoiceTypeCode>            <!-- BT-3 -->

<!-- Correct: BG-3 with BT-25 and BT-26 -->
<cbc:InvoiceTypeCode>384</cbc:InvoiceTypeCode>
<cac:BillingReference>
  <cac:InvoiceDocumentReference>
    <cbc:ID>RE-2026-0815</cbc:ID>                         <!-- BT-25 preceding number -->
    <cbc:IssueDate>2026-11-03</cbc:IssueDate>              <!-- BT-26 preceding date -->
  </cac:InvoiceDocumentReference>
</cac:BillingReference>`,
            },
            bullets: [
              'BR-DE-26 is a warning, not a fatal error — many buyers still require the reference and will query it otherwise.',
              'BT-25 is the number of the replaced invoice, not the number of the corrected invoice itself.',
              'If several invoices are replaced, transmit BG-3 once per preceding invoice.',
            ],
          },
          {
            heading: '384 or 381 — and the CII Spelling',
            paragraphs: [
              'Do not confuse corrected invoices and credit notes: code 384 replaces a faulty invoice with a corrected version and needs the preceding reference. Code 381 is a credit note with an amount in the buyer favour; a reference to the original invoice is sensible there too, but BR-DE-26 targets 384 specifically. Which case applies is an accounting decision.',
              'In CII, BG-3 is ram:InvoiceReferencedDocument inside the settlement ram:ApplicableHeaderTradeSettlement, with ram:IssuerAssignedID for BT-25 and ram:FormattedIssueDateTime for BT-26. Type code 384 sits as ram:TypeCode in the ExchangedDocument. Maintain the preceding reference as a dedicated field on the document, not as free text in a note.',
            ],
            codeExample: {
              label: 'CII D16B: InvoiceReferencedDocument with BT-25 and BT-26',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:InvoiceReferencedDocument>
    <ram:IssuerAssignedID>RE-2026-0815</ram:IssuerAssignedID>   <!-- BT-25 -->
    <ram:FormattedIssueDateTime>
      <qdt:DateTimeString format="102">20261103</qdt:DateTimeString>  <!-- BT-26 -->
    </ram:FormattedIssueDateTime>
  </ram:InvoiceReferencedDocument>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'Free text such as "replacement for RE-2026-0815" in BT-22 does not replace BG-3; the structured group is what is checked.',
              'After correcting, verify that amounts and VAT on the new invoice were fully recalculated as well.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Corrected invoice 384 vs credit note 381',
          headers: ['Case', 'BT-3', 'Preceding reference'],
          rows: [
            ['Replace a faulty invoice', '384 corrected invoice', 'BG-3 with BT-25 expected by BR-DE-26'],
            ['Amount in buyer favour', '381 credit note', 'Reference sensible, not forced by BR-DE-26'],
            ['Normal invoice', '380 commercial invoice', 'No preceding reference needed'],
            ['Partial / down-payment invoice', '326 partial invoice', 'Reference from final invoice is the usual direction'],
          ],
        },
        howToTitle: 'Fix BR-DE-26 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-DE-26 and type code 384', text: 'Check whether the BR-DE-26 warning appears and whether BT-3 really is 384 or a different case applies.' },
          { name: 'Enter the preceding reference in the ERP', text: 'Enter the number (BT-25) and issue date (BT-26) of the replaced invoice in the dedicated field of the document.' },
          { name: 'Re-export and validate again', text: 'Export the corrected invoice again and re-validate locally until BR-DE-26 disappears.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-26',
        faqs: [
          { q: 'Is BR-DE-26 an error or only a warning?', a: 'A warning: the invoice does not become invalid from it alone. Without a preceding reference, however, the buyer cannot match the correction, so BG-3 should always be filled for code 384.' },
          { q: 'Is a note in the invoice remarks enough?', a: 'No. Validation checks the structured BG-3 group with BT-25. Free text in BT-22 does not clear the warning and is useless for automated processing.' },
          { q: 'What if the correction replaces several invoices?', a: 'Then BG-3 is transmitted several times, once per preceding invoice with its number and date. BR-DE-26 requires at least one reference; more are allowed.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rule BR-DE-26 (corrected invoice 384, BG-3)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Expected preceding reference for invoice type code 384.' },
          { title: 'Peppol BIS Billing 3.0 – Preceding invoice reference (BG-3)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantics of BT-25 and BT-26 in EN 16931.' },
        ],
      },
    },
  },
  // 7. BR-DE-30 / BR-DE-31 direct debit creditor identifier BT-90 and debited IBAN BT-91
  {
    id: 'br-de-30-31-direct-debit-creditor-iban',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-30-br-de-31-lastschrift-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-30-br-de-31-direct-debit',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-23-24-25-payment-means-group', 'br-de-19-20-sepa-iban-bt84-bt91', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-30 & BR-DE-31 beheben: Gläubiger-ID BT-90 und Lastschrift-IBAN BT-91 fehlen',
        seoTitle: 'BR-DE-30 & BR-DE-31 Lastschrift BT-90 BT-91 | TabKlar',
        metaDescription:
          'BR-DE-30 und BR-DE-31 bedeuten: Bei Lastschrift BG-19 fehlen Gläubiger-Identifikationsnummer (BT-90) oder IBAN des Käufers (BT-91).',
        keywords: ['BR-DE-30 XRechnung Fehler', 'BR-DE-31 BT-91 Debited account identifier', 'BT-90 Gläubiger-Identifikationsnummer XRechnung', 'SEPA-Lastschrift 59 BG-19 Pflichtfelder', 'PEPPOL-EN16931-R061 Mandatsreferenz'],
        excerpt: 'Praxisbeispiel: Die Lastschrift ist im ERP eingerichtet, aber die Gläubiger-ID steht nur im Bankprogramm — in der XRechnung fehlt BT-90 und BR-DE-30 schlägt zu.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-DE-30 und BR-DE-31 sind fatale Fehler: Ist die Lastschriftgruppe BG-19 vorhanden, müssen die Gläubiger-Identifikationsnummer (BT-90) und die IBAN des belasteten Käuferkontos (BT-91) übermittelt werden. Dazu gehört praktisch immer auch die Mandatsreferenz (BT-89), die PEPPOL-EN16931-R061 für Lastschriften verlangt, und bei Zahlungsart 59 prüft BR-DE-20 die IBAN in BT-91 auf korrekte Prüfziffern. Pflegen Sie Gläubiger-ID, Mandat und Käufer-IBAN in den Stammdaten und exportieren Sie neu.',
        sections: [
          {
            heading: 'Praxisbeispiel: Gläubiger-ID nur im Bankprogramm hinterlegt',
            paragraphs: [
              'Ein Fitnessstudio-Verbund zieht Mitgliedsbeiträge per SEPA-Lastschrift ein und stellt einem Firmenkunden eine XRechnung mit Zahlungsart 59. Mandatsreferenz und Kunden-IBAN exportiert das ERP, die Gläubiger-Identifikationsnummer ist aber nur im Bankprogramm hinterlegt und fehlt im XML. Die Prüfung meldet BR-DE-30 als fatalen Fehler; bei einem zweiten Kunden ohne hinterlegte IBAN kommt BR-DE-31 dazu.',
              'Beide Felder sind für den Einzug unverzichtbar: Ohne BT-90 kann die Bank den Gläubiger nicht identifizieren, ohne BT-91 weiß sie nicht, welches Konto belastet werden soll. Die XRechnung bildet deshalb dieselben Daten ab, die auch die Lastschriftdatei braucht.',
            ],
            codeExample: {
              label: 'UBL 2.1: BG-19 unvollständig vs. vollständig mit BT-89, BT-90, BT-91',
              code: `<!-- Fehler BR-DE-30: Gläubiger-ID BT-90 fehlt -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>          <!-- BT-81 SEPA-Lastschrift -->
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>                           <!-- BT-89 -->
    <cac:PayerFinancialAccount>
      <cbc:ID>DE27100777770209299700</cbc:ID>              <!-- BT-91 Käufer-IBAN -->
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>

<!-- Korrekt: zusätzlich Gläubiger-ID in BT-90 -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>
    <cac:PayerFinancialAccount>
      <cbc:ID>DE27100777770209299700</cbc:ID>
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>
<!-- BT-90 steht in UBL in der FinancialInstitutionBranch des
     Zahlungsempfängerkontos; Wert z. B. DE98ZZZ09999999999 -->`,
            },
            bullets: [
              'BR-DE-30: BG-19 vorhanden, aber BT-90 (Bank assigned creditor identifier) fehlt.',
              'BR-DE-31: BG-19 vorhanden, aber BT-91 (Debited account identifier) fehlt.',
              'PEPPOL-EN16931-R061 verlangt zusätzlich die Mandatsreferenz BT-89 für Lastschriften.',
            ],
          },
          {
            heading: 'Wo BT-90 und BT-91 stehen — UBL und CII',
            paragraphs: [
              'In UBL steht die Käufer-IBAN BT-91 als cbc:ID in cac:PayerFinancialAccount innerhalb von cac:PaymentMandate, die Mandatsreferenz BT-89 als cbc:ID des Mandats. Die Gläubiger-ID BT-90 wird über die FinancialInstitutionBranch des Zahlungsempfängerkontos abgebildet; viele Programme pflegen sie als festen Firmenwert. Entscheidend ist, dass sie einmalig und korrekt im XML ankommt, nicht die USt-IdNr. oder Steuernummer.',
              'In CII steht BT-91 als ram:IBANID in ram:PayerPartyDebtorFinancialAccount, BT-89 als ram:DirectDebitMandateID und BT-90 als ram:CreditorReferenceID in der Abrechnung. Prüfen Sie außerdem die IBAN-Form: Leerzeichen aus dem Mandatsformular lösen bei Code 59 die Warnung BR-DE-20 aus, eine falsche Prüfziffer ebenfalls.',
            ],
            codeExample: {
              label: 'CII D16B: BT-89, BT-90 und BT-91 bei SEPA-Lastschrift',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:CreditorReferenceID>DE98ZZZ09999999999</ram:CreditorReferenceID>  <!-- BT-90 -->
  <ram:SpecifiedTradeSettlementPaymentMeans>
    <ram:TypeCode>59</ram:TypeCode>                        <!-- BT-81 -->
    <ram:DirectDebitMandateID>MANDAT-4711</ram:DirectDebitMandateID>  <!-- BT-89 -->
    <ram:PayerPartyDebtorFinancialAccount>
      <ram:IBANID>DE27100777770209299700</ram:IBANID>      <!-- BT-91 -->
    </ram:PayerPartyDebtorFinancialAccount>
  </ram:SpecifiedTradeSettlementPaymentMeans>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'Gläubiger-ID ist ein fester Firmenwert von der Bundesbank, keine kundenspezifische Nummer.',
              'Käufer-IBAN ohne Leerzeichen und mit korrekter Prüfziffer pflegen, sonst warnt BR-DE-20.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Pflichtfelder der SEPA-Lastschrift in der XRechnung',
          headers: ['Feld', 'Bedeutung', 'Regel bei Fehlen'],
          rows: [
            ['BT-81 = 59', 'Zahlungsart SEPA-Lastschrift', 'BR-DE-25-a ohne BG-19'],
            ['BT-89', 'Mandatsreferenz', 'PEPPOL-EN16931-R061'],
            ['BT-90', 'Gläubiger-Identifikationsnummer', 'BR-DE-30 (fatal)'],
            ['BT-91', 'IBAN des belasteten Käuferkontos', 'BR-DE-31 (fatal), BR-DE-20 bei falscher IBAN'],
          ],
        },
        howToTitle: 'BR-DE-30 und BR-DE-31 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-DE-30/BR-DE-31 in der Fehlerliste ablesen', text: 'Kontrollieren Sie, ob Gläubiger-ID (BT-90), Käufer-IBAN (BT-91) oder beide fehlen und ob zusätzlich R061 oder BR-DE-20 gemeldet wird.' },
          { name: 'Lastschrift-Stammdaten vervollständigen', text: 'Tragen Sie die Gläubiger-ID im Firmenstamm sowie Mandatsreferenz und Käufer-IBAN im Kundenstamm ein.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis BR-DE-30 und BR-DE-31 verschwinden.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-30 und BR-DE-31',
        faqs: [
          { q: 'Ist die Gläubiger-ID dasselbe wie die USt-IdNr.?', a: 'Nein. Die Gläubiger-Identifikationsnummer BT-90 wird von der Deutschen Bundesbank vergeben, beginnt in Deutschland mit DE und enthält die Geschäftsbereichskennung ZZZ. USt-IdNr. und Steuernummer gehören in BT-31 beziehungsweise BT-32.' },
          { q: 'Gelten BR-DE-30 und BR-DE-31 auch ohne Code 59?', a: 'Die Regeln greifen, sobald die Gruppe BG-19 vorhanden ist. Mit Code 59 erzwingt zusätzlich BR-DE-25-a genau diese Gruppe; eine BG-19 bei Überweisungscode wäre umgekehrt nach BR-DE-23-b verboten.' },
          { q: 'Warum warnt die Prüfung zusätzlich mit BR-DE-20?', a: 'BR-DE-20 prüft bei Zahlungsart 59, ob die IBAN in BT-91 formal korrekt ist, also Länge und Prüfziffer stimmen und keine Leerzeichen enthalten sind. IBAN aus den Mandatsdaten neu übernehmen.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – Geschäftsregeln BR-DE-30 und BR-DE-31 (BT-90/BT-91)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Pflichtfelder der Lastschriftgruppe BG-19 in der deutschen CIUS.' },
          { title: 'Peppol BIS Billing 3.0 – Direct debit (BG-19) und Regel R061', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantik von BT-89, BT-90 und BT-91 in der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-DE-30 & BR-DE-31: Creditor Identifier BT-90 and Direct-Debit IBAN BT-91 Missing',
        seoTitle: 'Fix BR-DE-30 & BR-DE-31 Direct Debit BT-90 BT-91 | TabKlar',
        metaDescription:
          'BR-DE-30/31: direct debit BG-19 lacks creditor identifier BT-90 or buyer IBAN BT-91. Plus mandate BT-89 and BR-DE-20.',
        keywords: ['fix BR-DE-30 XRechnung error', 'BR-DE-31 BT-91 debited account identifier', 'BT-90 creditor identifier XRechnung', 'SEPA direct debit 59 BG-19 mandatory fields', 'PEPPOL-EN16931-R061 mandate reference'],
        excerpt: 'Real-world case: direct debit is set up in the ERP, but the creditor identifier lives only in the banking software — BT-90 is missing in the XRechnung and BR-DE-30 fires.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-DE-30 and BR-DE-31 are fatal errors: if the direct-debit group BG-19 is present, the bank-assigned creditor identifier (BT-90) and the IBAN of the buyer account to be debited (BT-91) must be transmitted. In practice the mandate reference (BT-89) belongs there too, required for direct debits by PEPPOL-EN16931-R061, and with payment means 59, BR-DE-20 checks the BT-91 IBAN for valid check digits. Maintain creditor identifier, mandate and buyer IBAN in the master data and re-export.',
        sections: [
          {
            heading: 'Real-World Case: Creditor Identifier Stored Only in the Banking Software',
            paragraphs: [
              'A gym chain collects membership fees by SEPA direct debit and issues an XRechnung with payment means 59 to a corporate customer. The ERP exports mandate reference and customer IBAN, but the creditor identifier is stored only in the banking software and missing from the XML. Validation reports BR-DE-30 as a fatal error; for a second customer without a stored IBAN, BR-DE-31 follows.',
              'Both fields are indispensable for collection: without BT-90 the bank cannot identify the creditor, without BT-91 it does not know which account to debit. The XRechnung therefore carries the same data the direct-debit file needs.',
            ],
            codeExample: {
              label: 'UBL 2.1: BG-19 incomplete vs complete with BT-89, BT-90, BT-91',
              code: `<!-- Error BR-DE-30: creditor identifier BT-90 missing -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>          <!-- BT-81 SEPA direct debit -->
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>                           <!-- BT-89 -->
    <cac:PayerFinancialAccount>
      <cbc:ID>DE27100777770209299700</cbc:ID>              <!-- BT-91 buyer IBAN -->
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>

<!-- Correct: creditor identifier BT-90 added -->
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>59</cbc:PaymentMeansCode>
  <cac:PaymentMandate>
    <cbc:ID>MANDAT-4711</cbc:ID>
    <cac:PayerFinancialAccount>
      <cbc:ID>DE27100777770209299700</cbc:ID>
    </cac:PayerFinancialAccount>
  </cac:PaymentMandate>
</cac:PaymentMeans>
<!-- BT-90 is carried in UBL in the FinancialInstitutionBranch of the
     payee account; value e.g. DE98ZZZ09999999999 -->`,
            },
            bullets: [
              'BR-DE-30: BG-19 present but BT-90 (bank-assigned creditor identifier) missing.',
              'BR-DE-31: BG-19 present but BT-91 (debited account identifier) missing.',
              'PEPPOL-EN16931-R061 additionally requires the mandate reference BT-89 for direct debits.',
            ],
          },
          {
            heading: 'Where BT-90 and BT-91 Sit — UBL and CII',
            paragraphs: [
              'In UBL the buyer IBAN BT-91 is cbc:ID in cac:PayerFinancialAccount inside cac:PaymentMandate, and the mandate reference BT-89 is the mandate cbc:ID. The creditor identifier BT-90 is mapped via the FinancialInstitutionBranch of the payee account; many programs maintain it as a fixed company value. What matters is that it arrives once and correctly in the XML — not the VAT ID or tax number.',
              'In CII, BT-91 is ram:IBANID in ram:PayerPartyDebtorFinancialAccount, BT-89 is ram:DirectDebitMandateID and BT-90 is ram:CreditorReferenceID in the settlement. Also check the IBAN form: spaces copied from the mandate form trigger the BR-DE-20 warning with code 59, as do wrong check digits.',
            ],
            codeExample: {
              label: 'CII D16B: BT-89, BT-90 and BT-91 for SEPA direct debit',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:CreditorReferenceID>DE98ZZZ09999999999</ram:CreditorReferenceID>  <!-- BT-90 -->
  <ram:SpecifiedTradeSettlementPaymentMeans>
    <ram:TypeCode>59</ram:TypeCode>                        <!-- BT-81 -->
    <ram:DirectDebitMandateID>MANDAT-4711</ram:DirectDebitMandateID>  <!-- BT-89 -->
    <ram:PayerPartyDebtorFinancialAccount>
      <ram:IBANID>DE27100777770209299700</ram:IBANID>      <!-- BT-91 -->
    </ram:PayerPartyDebtorFinancialAccount>
  </ram:SpecifiedTradeSettlementPaymentMeans>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'The creditor identifier is a fixed company value issued by the Bundesbank, not a customer-specific number.',
              'Maintain the buyer IBAN without spaces and with correct check digits, otherwise BR-DE-20 warns.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Mandatory SEPA direct-debit fields in XRechnung',
          headers: ['Field', 'Meaning', 'Rule when missing'],
          rows: [
            ['BT-81 = 59', 'Payment means SEPA direct debit', 'BR-DE-25-a without BG-19'],
            ['BT-89', 'Mandate reference', 'PEPPOL-EN16931-R061'],
            ['BT-90', 'Creditor identifier', 'BR-DE-30 (fatal)'],
            ['BT-91', 'IBAN of buyer account to be debited', 'BR-DE-31 (fatal), BR-DE-20 if IBAN invalid'],
          ],
        },
        howToTitle: 'Fix BR-DE-30 and BR-DE-31 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-DE-30/BR-DE-31 in the findings list', text: 'Check whether creditor identifier (BT-90), buyer IBAN (BT-91) or both are missing, and whether R061 or BR-DE-20 is reported as well.' },
          { name: 'Complete the direct-debit master data', text: 'Enter the creditor identifier in the company record and mandate reference plus buyer IBAN in the customer record.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until BR-DE-30 and BR-DE-31 disappear.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-DE-30 and BR-DE-31',
        faqs: [
          { q: 'Is the creditor identifier the same as the VAT ID?', a: 'No. The creditor identifier BT-90 is issued by the Deutsche Bundesbank, starts with DE in Germany and contains the business-area code ZZZ. VAT ID and tax number belong in BT-31 and BT-32.' },
          { q: 'Do BR-DE-30 and BR-DE-31 apply without code 59?', a: 'The rules fire as soon as group BG-19 is present. With code 59, BR-DE-25-a additionally forces exactly that group; a BG-19 under a transfer code would conversely be forbidden by BR-DE-23-b.' },
          { q: 'Why does validation also warn with BR-DE-20?', a: 'With payment means 59, BR-DE-20 checks whether the IBAN in BT-91 is formally correct — length and check digits right, no spaces. Re-enter the IBAN from the mandate data.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – business rules BR-DE-30 and BR-DE-31 (BT-90/BT-91)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Mandatory fields of the direct-debit group BG-19 in the German CIUS.' },
          { title: 'Peppol BIS Billing 3.0 – Direct debit (BG-19) and rule R061', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Semantics of BT-89, BT-90 and BT-91 in EN 16931.' },
        ],
      },
    },
  },
  // 8. BR-CO-11 / BR-CO-12 document allowance/charge totals BT-107 / BT-108
  {
    id: 'br-co-11-12-allowance-charge-totals',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-11-br-co-12-rabatt-zuschlag-summen-beheben',
      'en-GB': 'fix-en16931-error-br-co-11-br-co-12-allowance-charge-totals',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-13-total-without-vat-bt109', 'br-co-10-line-net-sum-bt106-bt131', 'br-co-15-rounding-vat-mismatch'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-CO-11 & BR-CO-12 beheben: Rabatt- und Zuschlagssummen BT-107 und BT-108',
        seoTitle: 'BR-CO-11 & BR-CO-12 Summen BT-107 BT-108 beheben | TabKlar',
        metaDescription:
          'BR-CO-11 und BR-CO-12 bedeuten: BT-107 ist nicht die Summe aller Dokumentenrabatte BT-92 oder BT-108 nicht die Summe aller Zuschläge BT-99.',
        keywords: ['BR-CO-11 XRechnung Fehler', 'BR-CO-12 BT-108 Zuschlagssumme', 'BT-107 Sum of allowances document level', 'BT-92 BT-99 AllowanceCharge Summe', 'EN 16931 Rabatt Zuschlag Kopfsumme'],
        excerpt: 'Praxisbeispiel: Ein zweiter Dokumentenrabatt wird ergänzt, die Kopfsumme BT-107 bleibt aber auf dem alten Wert stehen — BR-CO-11 meldet die Differenz.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-CO-11 und BR-CO-12 sind fatale EN-16931-Rechenregeln: Die Summe der Rabatte auf Dokumentenebene (BT-107) muss exakt die Summe aller einzelnen Rabattbeträge (BT-92) sein, und die Summe der Zuschläge (BT-108) exakt die Summe aller Zuschlagsbeträge (BT-99), jeweils auf zwei Dezimalstellen gerundet. Gibt es keinen Rabatt, darf BT-107 fehlen; steht ein Wert in BT-107 ohne passende BT-92-Einträge, schlägt BR-CO-11 ebenfalls zu. Kopfsummen immer aus den Einzelbeträgen neu berechnen, nie von Hand pflegen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Zweiter Rabatt ergänzt, Kopfsumme vergessen',
            paragraphs: [
              'Ein Baustoffhändler gewährt 150 Euro Projektrabatt und später zusätzlich 40 Euro Treuerabatt, beide als Dokumentenrabatte BG-20 im XML. Die Kopfsumme BT-107 bleibt jedoch bei 150 Euro stehen, weil sie aus einer Vorlage übernommen wurde. Die Prüfung meldet BR-CO-11: 150 ist nicht die Summe aus 150 und 40. Spiegelbildlich meldet BR-CO-12, wenn Versand- und Verpackungszuschläge in BG-21 stehen, BT-108 aber nur einen davon enthält.',
              'Der Fehler ist tückisch, weil die Rechnung für Menschen plausibel aussieht und der Gesamtbetrag ohne Steuer BT-109 oft sogar stimmt — dann meldet sich zusätzlich BR-CO-13, sobald BT-109 mit den falschen Kopfsummen weitergerechnet wurde.',
            ],
            codeExample: {
              label: 'UBL 2.1: zwei Rabatte BT-92, falsche und korrekte Summe BT-107',
              code: `<!-- Rabatte auf Dokumentenebene (BG-20, ChargeIndicator=false) -->
<cac:AllowanceCharge>
  <cbc:ChargeIndicator>false</cbc:ChargeIndicator>
  <cbc:AllowanceChargeReason>Projektrabatt</cbc:AllowanceChargeReason>  <!-- BT-97 -->
  <cbc:Amount currencyID="EUR">150.00</cbc:Amount>                        <!-- BT-92 -->
</cac:AllowanceCharge>
<cac:AllowanceCharge>
  <cbc:ChargeIndicator>false</cbc:ChargeIndicator>
  <cbc:AllowanceChargeReason>Treuerabatt</cbc:AllowanceChargeReason>
  <cbc:Amount currencyID="EUR">40.00</cbc:Amount>                         <!-- BT-92 -->
</cac:AllowanceCharge>

<!-- Fehler BR-CO-11: BT-107 veraltet -->
<cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>

<!-- Korrekt: 150.00 + 40.00 -->
<cbc:AllowanceTotalAmount currencyID="EUR">190.00</cbc:AllowanceTotalAmount>  <!-- BT-107 -->`,
            },
            bullets: [
              'ChargeIndicator=false zählt zu BT-107, ChargeIndicator=true zu BT-108 — ein falsches Vorzeichenflag verschiebt Beträge in die andere Summe.',
              'Positionsrabatte BG-27 gehören nicht in BT-107; sie stecken bereits im Positionsnettobetrag BT-131.',
              'Ohne Dokumentenrabatt BT-107 ganz weglassen statt 0.00 mit leeren Einzelbeträgen zu kombinieren.',
            ],
          },
          {
            heading: 'Ursachen und die CII-Schreibweise',
            paragraphs: [
              'Häufigste Ursachen sind zwischengespeicherte Kopfsummen nach dem Bearbeiten von Rabatten, ein Rabatt, der nur in der Summe, aber nicht als BG-20-Eintrag exportiert wird, und Prozentrabatte, bei denen Basisbetrag und Prozentsatz nicht zum exportierten BT-92 passen. Prüfen Sie deshalb immer beide Richtungen: Jeder BT-92/BT-99 braucht seinen Eintrag, und jede Kopfsumme braucht ihre Einzelbeträge.',
              'In CII stehen die Einzelbeträge als ram:ActualAmount in ram:SpecifiedTradeAllowanceCharge mit ram:ChargeIndicator, die Summen als ram:AllowanceTotalAmount (BT-107) und ram:ChargeTotalAmount (BT-108) in der ram:SpecifiedTradeSettlementHeaderMonetarySummation. Die Rechenregeln BR-CO-11 und BR-CO-12 gelten in beiden Syntaxen gleich.',
            ],
            codeExample: {
              label: 'CII D16B: Zuschläge BT-99 und Summe BT-108',
              code: `<ram:SpecifiedTradeAllowanceCharge>
  <ram:ChargeIndicator><udt:Indicator>true</udt:Indicator></ram:ChargeIndicator>
  <ram:ActualAmount>49.00</ram:ActualAmount>              <!-- BT-99 Versand -->
  <ram:Reason>Versandkosten</ram:Reason>                  <!-- BT-104 -->
</ram:SpecifiedTradeAllowanceCharge>
<ram:SpecifiedTradeAllowanceCharge>
  <ram:ChargeIndicator><udt:Indicator>true</udt:Indicator></ram:ChargeIndicator>
  <ram:ActualAmount>12.50</ram:ActualAmount>              <!-- BT-99 Verpackung -->
  <ram:Reason>Verpackung</ram:Reason>
</ram:SpecifiedTradeAllowanceCharge>
<ram:SpecifiedTradeSettlementHeaderMonetarySummation>
  <ram:ChargeTotalAmount>61.50</ram:ChargeTotalAmount>    <!-- BT-108 = 49.00 + 12.50 -->
</ram:SpecifiedTradeSettlementHeaderMonetarySummation>`,
            },
            bullets: [
              'Jeder Dokumentenrabatt braucht einen Grund oder Grundcode (BT-97/BT-98, BR-CO-21), jeder Zuschlag BT-104/BT-105 (BR-CO-22).',
              'Nach der Korrektur BT-109 nach BR-CO-13 gegenprüfen: BT-106 minus BT-107 plus BT-108.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die Kopfsummen-Regeln BR-CO-10 bis BR-CO-13',
          headers: ['Regel', 'Formel', 'Typischer Fehler'],
          rows: [
            ['BR-CO-10', 'BT-106 = Summe BT-131', 'Stornierte Position in der Kopfsumme'],
            ['BR-CO-11', 'BT-107 = Summe BT-92', 'Zweiter Rabatt nicht in der Summe'],
            ['BR-CO-12', 'BT-108 = Summe BT-99', 'Versandzuschlag nur einzeln exportiert'],
            ['BR-CO-13', 'BT-109 = BT-106 − BT-107 + BT-108', 'Rabatt doppelt abgezogen'],
          ],
        },
        howToTitle: 'BR-CO-11 und BR-CO-12 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'BR-CO-11/BR-CO-12 und Einzelbeträge ablesen', text: 'Kontrollieren Sie, ob Rabatt- oder Zuschlagssumme gemeldet wird, und addieren Sie die BT-92- beziehungsweise BT-99-Beträge aus dem XML.' },
          { name: 'Kopfsummen im ERP neu berechnen lassen', text: 'Stellen Sie den Export so ein, dass BT-107 und BT-108 immer aus den Einzelbeträgen summiert werden statt aus Vorlagen zu stammen.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis BR-CO-11 und BR-CO-12 verschwinden und auch BR-CO-13 stimmt.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-11 und BR-CO-12',
        faqs: [
          { q: 'Darf BT-107 fehlen, wenn es keinen Rabatt gibt?', a: 'Ja. Ohne Dokumentenrabatte darf BT-107 fehlen; steht dagegen ein Wert in BT-107, müssen passende BT-92-Einträge mit derselben Summe existieren, sonst meldet BR-CO-11.' },
          { q: 'Gehören Positionsrabatte in BT-107?', a: 'Nein. BT-107 summiert nur Rabatte auf Dokumentenebene BG-20. Positionsrabatte BG-27 sind bereits im Positionsnettobetrag BT-131 enthalten und würden sonst doppelt zählen.' },
          { q: 'Warum meldet die Prüfung BR-CO-11 und BR-CO-13 gleichzeitig?', a: 'Weil BT-109 aus BT-106, BT-107 und BT-108 berechnet wird. Ist eine Kopfsumme falsch, stimmt meist auch der Gesamtbetrag ohne Steuer nicht mehr. Zuerst BR-CO-11/12 beheben, dann BT-109 nachrechnen.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Peppol BIS Billing 3.0 – Regel BR-CO-11 (BT-107 = Summe BT-92)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-11/', note: 'EN-16931-Rechenregel für die Rabattsumme auf Dokumentenebene.' },
          { title: 'Peppol BIS Billing 3.0 – Regel BR-CO-12 (BT-108 = Summe BT-99)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-12/', note: 'EN-16931-Rechenregel für die Zuschlagssumme auf Dokumentenebene.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Errors BR-CO-11 & BR-CO-12: Allowance and Charge Totals BT-107 and BT-108',
        seoTitle: 'Fix BR-CO-11 & BR-CO-12 Totals BT-107 BT-108 | TabKlar',
        metaDescription:
          'BR-CO-11/12: BT-107 is not the sum of allowances BT-92, or BT-108 not the sum of charges BT-99. Fix header totals.',
        keywords: ['fix BR-CO-11 XRechnung error', 'BR-CO-12 BT-108 charge total', 'BT-107 sum of allowances document level', 'BT-92 BT-99 AllowanceCharge sum', 'EN 16931 allowance charge header total'],
        excerpt: 'Real-world case: a second document allowance is added, but header total BT-107 keeps the old value — BR-CO-11 reports the difference.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-CO-11 and BR-CO-12 are fatal EN 16931 calculation rules: the sum of allowances on document level (BT-107) must exactly equal the sum of all individual allowance amounts (BT-92), and the sum of charges (BT-108) must exactly equal the sum of all charge amounts (BT-99), each rounded to two decimals. With no allowance, BT-107 may be omitted; a BT-107 value without matching BT-92 entries also triggers BR-CO-11. Always recalculate header totals from the individual amounts, never maintain them by hand.',
        sections: [
          {
            heading: 'Real-World Case: Second Allowance Added, Header Total Forgotten',
            paragraphs: [
              'A building-materials dealer grants a 150 euro project allowance and later an additional 40 euro loyalty allowance, both as document-level allowances BG-20 in the XML. Header total BT-107, however, stays at 150 euros because it came from a template. Validation reports BR-CO-11: 150 is not the sum of 150 and 40. Mirrored, BR-CO-12 fires when shipping and packaging charges sit in BG-21 but BT-108 contains only one of them.',
              'The error is treacherous because the invoice looks plausible to humans and the total without VAT BT-109 is often even correct — then BR-CO-13 joins in as soon as BT-109 was calculated from the wrong header totals.',
            ],
            codeExample: {
              label: 'UBL 2.1: two BT-92 allowances, wrong and correct BT-107 total',
              code: `<!-- Document-level allowances (BG-20, ChargeIndicator=false) -->
<cac:AllowanceCharge>
  <cbc:ChargeIndicator>false</cbc:ChargeIndicator>
  <cbc:AllowanceChargeReason>Project allowance</cbc:AllowanceChargeReason>  <!-- BT-97 -->
  <cbc:Amount currencyID="EUR">150.00</cbc:Amount>                           <!-- BT-92 -->
</cac:AllowanceCharge>
<cac:AllowanceCharge>
  <cbc:ChargeIndicator>false</cbc:ChargeIndicator>
  <cbc:AllowanceChargeReason>Loyalty allowance</cbc:AllowanceChargeReason>
  <cbc:Amount currencyID="EUR">40.00</cbc:Amount>                            <!-- BT-92 -->
</cac:AllowanceCharge>

<!-- Error BR-CO-11: BT-107 outdated -->
<cbc:AllowanceTotalAmount currencyID="EUR">150.00</cbc:AllowanceTotalAmount>

<!-- Correct: 150.00 + 40.00 -->
<cbc:AllowanceTotalAmount currencyID="EUR">190.00</cbc:AllowanceTotalAmount>  <!-- BT-107 -->`,
            },
            bullets: [
              'ChargeIndicator=false counts towards BT-107, ChargeIndicator=true towards BT-108 — a wrong flag moves amounts into the other total.',
              'Line allowances BG-27 do not belong in BT-107; they are already inside the line net amount BT-131.',
              'With no document allowance, omit BT-107 entirely instead of combining 0.00 with empty entries.',
            ],
          },
          {
            heading: 'Root Causes and the CII Spelling',
            paragraphs: [
              'The usual causes are cached header totals after editing allowances, an allowance exported only in the total but not as a BG-20 entry, and percentage allowances whose base amount and percentage do not match the exported BT-92. Always check both directions: every BT-92/BT-99 needs its entry, and every header total needs its individual amounts.',
              'In CII the individual amounts are ram:ActualAmount in ram:SpecifiedTradeAllowanceCharge with ram:ChargeIndicator, and the totals are ram:AllowanceTotalAmount (BT-107) and ram:ChargeTotalAmount (BT-108) in ram:SpecifiedTradeSettlementHeaderMonetarySummation. BR-CO-11 and BR-CO-12 apply identically in both syntaxes.',
            ],
            codeExample: {
              label: 'CII D16B: BT-99 charges and BT-108 total',
              code: `<ram:SpecifiedTradeAllowanceCharge>
  <ram:ChargeIndicator><udt:Indicator>true</udt:Indicator></ram:ChargeIndicator>
  <ram:ActualAmount>49.00</ram:ActualAmount>              <!-- BT-99 shipping -->
  <ram:Reason>Shipping costs</ram:Reason>                 <!-- BT-104 -->
</ram:SpecifiedTradeAllowanceCharge>
<ram:SpecifiedTradeAllowanceCharge>
  <ram:ChargeIndicator><udt:Indicator>true</udt:Indicator></ram:ChargeIndicator>
  <ram:ActualAmount>12.50</ram:ActualAmount>              <!-- BT-99 packaging -->
  <ram:Reason>Packaging</ram:Reason>
</ram:SpecifiedTradeAllowanceCharge>
<ram:SpecifiedTradeSettlementHeaderMonetarySummation>
  <ram:ChargeTotalAmount>61.50</ram:ChargeTotalAmount>    <!-- BT-108 = 49.00 + 12.50 -->
</ram:SpecifiedTradeSettlementHeaderMonetarySummation>`,
            },
            bullets: [
              'Every document allowance needs a reason or reason code (BT-97/BT-98, BR-CO-21), every charge BT-104/BT-105 (BR-CO-22).',
              'After fixing, cross-check BT-109 under BR-CO-13: BT-106 minus BT-107 plus BT-108.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Header-total rules BR-CO-10 to BR-CO-13',
          headers: ['Rule', 'Formula', 'Typical error'],
          rows: [
            ['BR-CO-10', 'BT-106 = sum of BT-131', 'Cancelled line left in the header total'],
            ['BR-CO-11', 'BT-107 = sum of BT-92', 'Second allowance missing from the total'],
            ['BR-CO-12', 'BT-108 = sum of BT-99', 'Shipping charge exported only as entry'],
            ['BR-CO-13', 'BT-109 = BT-106 − BT-107 + BT-108', 'Allowance deducted twice'],
          ],
        },
        howToTitle: 'Fix BR-CO-11 and BR-CO-12 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read BR-CO-11/BR-CO-12 and the individual amounts', text: 'Check whether the allowance or charge total is reported, and add up the BT-92 or BT-99 amounts from the XML.' },
          { name: 'Let the ERP recalculate header totals', text: 'Configure the export so BT-107 and BT-108 are always summed from the individual amounts instead of coming from templates.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until BR-CO-11 and BR-CO-12 disappear and BR-CO-13 checks out too.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-CO-11 and BR-CO-12',
        faqs: [
          { q: 'May BT-107 be omitted when there is no allowance?', a: 'Yes. Without document allowances BT-107 may be missing; but if a value sits in BT-107, matching BT-92 entries with the same sum must exist, otherwise BR-CO-11 fires.' },
          { q: 'Do line allowances belong in BT-107?', a: 'No. BT-107 sums only document-level allowances BG-20. Line allowances BG-27 are already contained in the line net amount BT-131 and would otherwise count twice.' },
          { q: 'Why does validation report BR-CO-11 and BR-CO-13 together?', a: 'Because BT-109 is calculated from BT-106, BT-107 and BT-108. If a header total is wrong, the total without VAT is usually wrong too. Fix BR-CO-11/12 first, then recalculate BT-109.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'Peppol BIS Billing 3.0 – rule BR-CO-11 (BT-107 = sum of BT-92)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-11/', note: 'EN 16931 calculation rule for the document-level allowance total.' },
          { title: 'Peppol BIS Billing 3.0 – rule BR-CO-12 (BT-108 = sum of BT-99)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-12/', note: 'EN 16931 calculation rule for the document-level charge total.' },
        ],
      },
    },
  },
  // 9. BR-CO-17 VAT category tax amount BT-117 = BT-116 x rate BT-119
  {
    id: 'br-co-17-vat-category-tax-amount',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-17-steuerbetrag-bt-117-beheben',
      'en-GB': 'fix-en16931-error-br-co-17-vat-category-tax-bt-117',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-14-total-vat-mismatch', 'br-co-15-rounding-vat-mismatch', 'vat-categories-ae-e-kleinunternehmer'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-CO-17 beheben: Steuerbetrag BT-117 muss BT-116 mal Steuersatz BT-119 sein',
        seoTitle: 'BR-CO-17 Steuerbetrag BT-117 BT-116 BT-119 | TabKlar',
        metaDescription:
          'BR-CO-17 bedeutet: Der Steuerbetrag einer Kategorie BT-117 passt nicht zu Bemessungsgrundlage BT-116 und Satz BT-119.',
        keywords: ['BR-CO-17 XRechnung Fehler', 'BT-117 VAT category tax amount', 'BT-116 Bemessungsgrundlage Steuersatz', 'BT-119 VAT category rate', 'EN 16931 Steueraufschlüsselung BG-23'],
        excerpt: 'Praxisbeispiel: Nach einer Steuersatzänderung rechnet das ERP intern mit dem neuen Satz, exportiert aber den alten Satz in BT-119 — BR-CO-17 meldet die Kategorie.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'BR-CO-17 ist eine fatale EN-16931-Rechenregel je Steuerkategorie: Der Steuerbetrag (BT-117) muss die Bemessungsgrundlage (BT-116) mal Steuersatz (BT-119) geteilt durch 100 sein, gerundet auf zwei Dezimalstellen. Die Prüfung erlaubt eine kleine Toleranz unter einem Euro, ein Cent Rundungsdifferenz allein löst BR-CO-17 also nicht aus — gemeldet wird ein echter Rechen- oder Satzfehler. Prüfen Sie je Kategorie BG-23, ob Grundlage, Satz und Steuerbetrag aus derselben Berechnung stammen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Neuer Steuersatz gerechnet, alter Satz exportiert',
            paragraphs: [
              'Ein Softwareanbieter stellt seine Preise auf einen geänderten Steuersatz um. Intern rechnet das ERP mit dem neuen Satz, in der Exportvorlage steht für BT-119 aber noch der alte Wert. Bei einer Bemessungsgrundlage von 10.000 Euro und exportierten 19 Prozent erwartet die Prüfung 1.900 Euro Steuer; im XML stehen aber 1.600 Euro aus der internen Rechnung. BR-CO-17 meldet die Kategorie als fehlerhaft.',
              'Ebenso häufig: Zwei Kategorien mit 19 und 7 Prozent werden in der Steueraufschlüsselung zu einer Zeile zusammengefasst, die Bemessungsgrundlage enthält noch einen Dokumentenrabatt, der nicht abgezogen wurde, oder der Steuerbetrag wurde manuell korrigiert, ohne BT-116 anzupassen. In allen Fällen passen die drei Werte einer BG-23-Zeile nicht zusammen.',
            ],
            codeExample: {
              label: 'UBL 2.1: Steueraufschlüsselung BG-23 falsch vs. korrekt gerechnet',
              code: `<!-- Fehler BR-CO-17: 10000.00 x 19 % sind 1900.00, nicht 1600.00 -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">10000.00</cbc:TaxableAmount>  <!-- BT-116 -->
  <cbc:TaxAmount currencyID="EUR">1600.00</cbc:TaxAmount>           <!-- BT-117 -->
  <cac:TaxCategory>
    <cbc:ID>S</cbc:ID>                                              <!-- BT-118 -->
    <cbc:Percent>19</cbc:Percent>                                   <!-- BT-119 -->
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>

<!-- Korrekt: BT-117 = BT-116 x BT-119 / 100, gerundet -->
<cbc:TaxAmount currencyID="EUR">1900.00</cbc:TaxAmount>             <!-- BT-117 -->`,
            },
            bullets: [
              'Formel je Kategorie: BT-117 = BT-116 × BT-119 / 100, auf zwei Dezimalstellen gerundet.',
              'Toleranz unter einem Euro: Kleine Rundungsdifferenzen sind nicht die Ursache, wenn BR-CO-17 meldet.',
              'Fehlt der Satz BT-119 ganz, greift in der XRechnung zusätzlich BR-DE-14; bei 0 Prozent muss BT-117 null sein.',
            ],
          },
          {
            heading: 'Ursachen, Abgrenzung zu BR-CO-14 und CII-Schreibweise',
            paragraphs: [
              'Suchen Sie in dieser Reihenfolge: Stimmt der exportierte Satz BT-119 mit dem Satz überein, mit dem gerechnet wurde? Enthält BT-116 nur die Positionen dieser Kategorie, abzüglich zugeordneter Rabatte und zuzüglich Zuschläge? Wurde BT-117 aus BT-116 berechnet oder aus einer Positionssteuer-Summe übernommen, die anders gerundet wurde? Positionsweise gerundete Steuerbeträge dürfen von der Kategorierechnung abweichen, maßgeblich ist die Kategorieformel.',
              'Abgrenzung: BR-CO-17 prüft jede Kategorie einzeln, BR-CO-14 prüft, ob die Gesamtsteuer BT-110 die Summe aller BT-117 ist. Beide zusammen zeigen, ob eine Kategorie falsch rechnet oder nur die Summe veraltet ist. In CII stehen BT-116 als ram:BasisAmount, BT-117 als ram:CalculatedAmount und BT-119 als ram:RateApplicablePercent in ram:ApplicableTradeTax.',
            ],
            codeExample: {
              label: 'CII D16B: ApplicableTradeTax mit BT-116, BT-117 und BT-119',
              code: `<ram:ApplicableTradeTax>
  <ram:CalculatedAmount>1900.00</ram:CalculatedAmount>        <!-- BT-117 -->
  <ram:TypeCode>VAT</ram:TypeCode>
  <ram:BasisAmount>10000.00</ram:BasisAmount>                 <!-- BT-116 -->
  <ram:CategoryCode>S</ram:CategoryCode>                      <!-- BT-118 -->
  <ram:RateApplicablePercent>19</ram:RateApplicablePercent>   <!-- BT-119 -->
</ram:ApplicableTradeTax>`,
            },
            bullets: [
              'Bei mehreren Sätzen je Kategorie eine eigene BG-23-Zeile exportieren, nicht zusammenfassen.',
              'Nach der Korrektur BR-CO-14 gegenprüfen: BT-110 muss die Summe aller korrigierten BT-117 sein.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Steuerregeln BR-CO-14, BR-CO-17 und BR-DE-14',
          headers: ['Regel', 'Prüft', 'Typische Ursache'],
          rows: [
            ['BR-CO-17', 'BT-117 = BT-116 × BT-119 / 100 je Kategorie', 'Satzwechsel, falsche Kategorie, manuelle Korrektur'],
            ['BR-CO-14', 'BT-110 = Summe aller BT-117', 'Kategorie in der Gesamtsumme vergessen'],
            ['BR-DE-14', 'BT-119 Steuersatz vorhanden', 'Satzfeld in der Vorlage nicht gemappt'],
            ['BR-CO-18', 'Mindestens eine Steueraufschlüsselung BG-23', 'BG-23 komplett im Export vergessen'],
          ],
        },
        howToTitle: 'BR-CO-17 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'Kategorie aus dem BR-CO-17-Befund ablesen', text: 'Kontrollieren Sie für die gemeldete Kategorie BT-116, BT-117 und BT-119 und rechnen Sie BT-116 mal Satz durch 100 nach.' },
          { name: 'Satz und Grundlage im ERP korrigieren', text: 'Stellen Sie sicher, dass exportierter Satz, Bemessungsgrundlage und Steuerbetrag aus derselben Berechnung und Kategorie stammen.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie die Rechnung neu und prüfen Sie sie erneut lokal, bis BR-CO-17 verschwindet und BR-CO-14 ebenfalls stimmt.' },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-17',
        faqs: [
          { q: 'Löst ein Cent Rundungsdifferenz BR-CO-17 aus?', a: 'Nein. Die Prüfung erlaubt eine Toleranz unter einem Euro zwischen BT-117 und der gerundeten Kategorieformel. Meldet BR-CO-17, liegt ein größerer Rechen-, Satz- oder Zuordnungsfehler vor.' },
          { q: 'Was gilt bei 0 Prozent, etwa Kleinunternehmer oder Reverse Charge?', a: 'Dann muss BT-117 null sein, und die Kategorie braucht je nach Code eine Begründung. Fehlt der Satz BT-119 ganz, meldet die XRechnung zusätzlich BR-DE-14.' },
          { q: 'Warum meldet die Prüfung BR-CO-17 und BR-CO-14 gleichzeitig?', a: 'BR-CO-17 zeigt die falsch rechnende Kategorie, BR-CO-14 die daraus falsche Gesamtsteuer BT-110. Korrigieren Sie zuerst die Kategorie und berechnen Sie dann die Summe neu.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Peppol BIS Billing 3.0 – Regel BR-CO-17 (BT-117 = BT-116 × BT-119 / 100)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-17/', note: 'EN-16931-Rechenregel für den Steuerbetrag je Kategorie.' },
          { title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-14 (BT-119)', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Deutsche Pflicht, den Steuersatz je Kategorie zu übermitteln.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-CO-17: VAT Category Tax BT-117 Must Equal BT-116 Times Rate BT-119',
        seoTitle: 'Fix BR-CO-17 VAT Tax BT-117 BT-116 BT-119 | TabKlar',
        metaDescription:
          'BR-CO-17 means the VAT category tax amount BT-117 does not match taxable amount BT-116 and rate BT-119. Find rate changes, wrong categories and calculation.',
        keywords: ['fix BR-CO-17 XRechnung error', 'BT-117 VAT category tax amount', 'BT-116 taxable amount VAT rate', 'BT-119 VAT category rate', 'EN 16931 VAT breakdown BG-23'],
        excerpt: 'Real-world case: after a VAT rate change the ERP calculates with the new rate but exports the old rate in BT-119 — BR-CO-17 flags the category.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'BR-CO-17 is a fatal EN 16931 calculation rule per VAT category: the category tax amount (BT-117) must equal the taxable amount (BT-116) times the VAT rate (BT-119) divided by 100, rounded to two decimals. Validation allows a small tolerance below one euro, so a one-cent rounding difference alone does not trigger BR-CO-17 — a reported finding means a real calculation or rate error. Check per BG-23 category whether base, rate and tax amount come from the same calculation.',
        sections: [
          {
            heading: 'Real-World Case: New Rate Calculated, Old Rate Exported',
            paragraphs: [
              'A software provider moves its prices to a changed VAT rate. Internally the ERP calculates with the new rate, but the export template still carries the old value for BT-119. With a taxable amount of 10,000 euros and an exported 19 percent, validation expects 1,900 euros of tax; the XML instead contains 1,600 euros from the internal calculation. BR-CO-17 flags the category as incorrect.',
              'Equally common: two categories at 19 and 7 percent are merged into one VAT breakdown line, the taxable amount still contains a document allowance that was not deducted, or the tax amount was corrected manually without adjusting BT-116. In every case the three values of one BG-23 line do not fit together.',
            ],
            codeExample: {
              label: 'UBL 2.1: VAT breakdown BG-23 calculated wrong vs correct',
              code: `<!-- Error BR-CO-17: 10000.00 x 19 % is 1900.00, not 1600.00 -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">10000.00</cbc:TaxableAmount>  <!-- BT-116 -->
  <cbc:TaxAmount currencyID="EUR">1600.00</cbc:TaxAmount>           <!-- BT-117 -->
  <cac:TaxCategory>
    <cbc:ID>S</cbc:ID>                                              <!-- BT-118 -->
    <cbc:Percent>19</cbc:Percent>                                   <!-- BT-119 -->
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>

<!-- Correct: BT-117 = BT-116 x BT-119 / 100, rounded -->
<cbc:TaxAmount currencyID="EUR">1900.00</cbc:TaxAmount>             <!-- BT-117 -->`,
            },
            bullets: [
              'Formula per category: BT-117 = BT-116 × BT-119 / 100, rounded to two decimals.',
              'Tolerance below one euro: small rounding differences are not the cause when BR-CO-17 fires.',
              'If the rate BT-119 is missing entirely, XRechnung also reports BR-DE-14; at 0 percent BT-117 must be zero.',
            ],
          },
          {
            heading: 'Root Causes, Distinction From BR-CO-14 and the CII Spelling',
            paragraphs: [
              'Search in this order: does the exported rate BT-119 match the rate used for calculation? Does BT-116 contain only the lines of this category, minus assigned allowances and plus charges? Was BT-117 calculated from BT-116 or taken from a sum of line taxes rounded differently? Line-level rounded tax amounts may differ from the category calculation; the category formula is what counts.',
              'Distinction: BR-CO-17 checks each category individually, BR-CO-14 checks whether total VAT BT-110 equals the sum of all BT-117 amounts. Together they show whether a category calculates wrongly or only the total is outdated. In CII, BT-116 is ram:BasisAmount, BT-117 is ram:CalculatedAmount and BT-119 is ram:RateApplicablePercent in ram:ApplicableTradeTax.',
            ],
            codeExample: {
              label: 'CII D16B: ApplicableTradeTax with BT-116, BT-117 and BT-119',
              code: `<ram:ApplicableTradeTax>
  <ram:CalculatedAmount>1900.00</ram:CalculatedAmount>        <!-- BT-117 -->
  <ram:TypeCode>VAT</ram:TypeCode>
  <ram:BasisAmount>10000.00</ram:BasisAmount>                 <!-- BT-116 -->
  <ram:CategoryCode>S</ram:CategoryCode>                      <!-- BT-118 -->
  <ram:RateApplicablePercent>19</ram:RateApplicablePercent>   <!-- BT-119 -->
</ram:ApplicableTradeTax>`,
            },
            bullets: [
              'With several rates, export one BG-23 line per category instead of merging them.',
              'After fixing, cross-check BR-CO-14: BT-110 must be the sum of all corrected BT-117 amounts.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'VAT rules BR-CO-14, BR-CO-17 and BR-DE-14',
          headers: ['Rule', 'Checks', 'Typical cause'],
          rows: [
            ['BR-CO-17', 'BT-117 = BT-116 × BT-119 / 100 per category', 'Rate change, wrong category, manual correction'],
            ['BR-CO-14', 'BT-110 = sum of all BT-117', 'Category forgotten in the total'],
            ['BR-DE-14', 'BT-119 VAT rate present', 'Rate field not mapped in the template'],
            ['BR-CO-18', 'At least one VAT breakdown BG-23', 'BG-23 forgotten in the export entirely'],
          ],
        },
        howToTitle: 'Fix BR-CO-17 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read the category from the BR-CO-17 finding', text: 'For the reported category, check BT-116, BT-117 and BT-119 and recalculate BT-116 times rate divided by 100.' },
          { name: 'Correct rate and base in the ERP', text: 'Make sure exported rate, taxable amount and tax amount come from the same calculation and category.' },
          { name: 'Re-export and validate again', text: 'Export the invoice again and re-validate locally until BR-CO-17 disappears and BR-CO-14 checks out too.' },
        ],
        faqHeading: 'Frequently Asked Questions on BR-CO-17',
        faqs: [
          { q: 'Does a one-cent rounding difference trigger BR-CO-17?', a: 'No. Validation allows a tolerance below one euro between BT-117 and the rounded category formula. If BR-CO-17 fires, a larger calculation, rate or assignment error is present.' },
          { q: 'What applies at 0 percent, for example small businesses or reverse charge?', a: 'Then BT-117 must be zero, and the category needs an exemption reason depending on its code. If the rate BT-119 is missing entirely, XRechnung also reports BR-DE-14.' },
          { q: 'Why does validation report BR-CO-17 and BR-CO-14 together?', a: 'BR-CO-17 shows the wrongly calculating category, BR-CO-14 the resulting wrong total VAT BT-110. Fix the category first, then recalculate the total.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'Peppol BIS Billing 3.0 – rule BR-CO-17 (BT-117 = BT-116 × BT-119 / 100)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-17/', note: 'EN 16931 calculation rule for the tax amount per category.' },
          { title: 'XRechnung 3.0.x standard – business rule BR-DE-14 (BT-119)', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'German duty to transmit the VAT rate per category.' },
        ],
      },
    },
  },
  // 10. PEPPOL-EN16931-R008 no empty elements
  {
    id: 'peppol-en16931-r008-empty-elements',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-peppol-en16931-r008-leere-elemente-beheben',
      'en-GB': 'fix-xrechnung-error-peppol-en16931-r008-empty-elements',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'ubl-vs-cii-xrechnung-erp-datev', 'codelist-errors-eas-iso4217-rec20'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler PEPPOL-EN16931-R008 beheben: Keine leeren Elemente im XML',
        seoTitle: 'PEPPOL-EN16931-R008 leere Elemente XRechnung | TabKlar',
        metaDescription:
          'PEPPOL-EN16931-R008 bedeutet: Die Rechnung enthält leere XML-Elemente. So unterscheiden Sie leere von fehlenden Feldern, finden die Stellen und korrigieren die.',
        keywords: ['PEPPOL-EN16931-R008 Fehler', 'Document must not contain empty elements', 'XRechnung leere Elemente XML', 'leeres Element statt fehlendes Feld', 'ERP Export leere Tags entfernen'],
        excerpt: 'Praxisbeispiel: Die Exportvorlage schreibt jede optionale Zeile ins XML, auch ohne Inhalt — die Rechnung ist formal vollständig, scheitert aber an R008.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'PEPPOL-EN16931-R008 ist ein fataler Fehler: Das Dokument darf keine leeren Elemente enthalten. Ein Element ohne Inhalt, nur mit Leerzeichen oder als selbstschließendes Tag zählt als leer und muss entweder mit einem echten Wert gefüllt oder ganz weggelassen werden. Das gilt auch für optionale Felder und ganze Gruppen, die ohne Inhalt exportiert werden. Korrigieren Sie die Exportvorlage so, dass sie Elemente nur bei vorhandenem Wert schreibt, statt die XML-Datei nachträglich zu bereinigen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Vorlage schreibt optionale Felder auch ohne Inhalt',
            paragraphs: [
              'Ein Handwerksbetrieb exportiert seine erste XRechnung aus einer selbstgebauten Vorlage. Die Vorlage schreibt fest alle Felder ins XML, darunter eine leere Bestellreferenz, einen leeren Ansprechpartner des Käufers und eine leere Notiz. Alle Pflichtfelder sind gefüllt, trotzdem meldet die Prüfung PEPPOL-EN16931-R008 gleich mehrfach — einmal je leerem Element.',
              'Der Unterschied zu fehlenden Pflichtfeldern ist entscheidend: Ein optionales Feld darf fehlen, aber nicht leer vorhanden sein. Wer optionale Angaben „vorsorglich“ als leere Tags exportiert, macht aus einer gültigen Rechnung eine ungültige.',
            ],
            codeExample: {
              label: 'UBL 2.1: leere Elemente vs. weggelassen oder gefüllt',
              code: `<!-- Fehler PEPPOL-EN16931-R008: leere Elemente -->
<cbc:Note></cbc:Note>
<cac:OrderReference><cbc:ID>   </cbc:ID></cac:OrderReference>
<cbc:BuyerReference/>

<!-- Korrekt: optionale Elemente ohne Wert ganz weglassen,
     Pflichtfelder wie BT-10 mit echtem Wert füllen -->
<cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>  <!-- BT-10 -->`,
            },
            bullets: [
              'Leer heißt: kein Inhalt, nur Leerzeichen oder Zeilenumbrüche, oder ein selbstschließendes Tag.',
              'Auch eine Gruppe, deren Kinder alle leer sind, erzeugt mehrere R008-Befunde auf einmal.',
              'Ein leeres Pflichtfeld meldet zusätzlich die jeweilige Pflichtregel, etwa BR-DE-15 bei leerem BT-10.',
            ],
          },
          {
            heading: 'Ursachen in Vorlagen und die CII-Schreibweise',
            paragraphs: [
              'Ursache ist fast immer die Erzeugungstechnik: XSLT- oder Template-Vorlagen, die jedes Feld fest ausgeben, Datenbankfelder mit Leerstrings statt NULL, oder ein Mapping, das optionale Gruppen immer anlegt. Die Behebung gehört in die Vorlage: Element nur schreiben, wenn der Wert nach dem Trimmen nicht leer ist, und Gruppen nur, wenn mindestens ein Kind gefüllt ist.',
              'In CII gilt dieselbe Regel, etwa für leere ram:ID, ram:Name oder ram:CityName-Elemente. Suchen Sie im XML nach Mustern wie einem öffnenden und sofort schließenden Tag oder selbstschließenden Elementen; die Fehlerliste des Prüfers nennt die betroffenen Stellen, sodass Sie die Vorlage gezielt korrigieren können.',
            ],
            codeExample: {
              label: 'CII D16B: leere Elemente erkennen und vermeiden',
              code: `<!-- Fehler PEPPOL-EN16931-R008 -->
<ram:BuyerTradeParty>
  <ram:Name></ram:Name>
  <ram:PostalTradeAddress>
    <ram:CityName> </ram:CityName>
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>

<!-- Korrekt: Name und Ort gefüllt, optionale Felder weggelassen -->
<ram:BuyerTradeParty>
  <ram:Name>Stadtverwaltung Bonn</ram:Name>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>53111</ram:PostcodeCode>
    <ram:CityName>Bonn</ram:CityName>
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>`,
            },
            bullets: [
              'Platzhalter wie „-“ oder „n/a“ bestehen R008 formal, sind aber inhaltlich falsch und lösen andere Warnungen aus.',
              'Nach der Vorlagenkorrektur mit einer Rechnung ohne optionale Angaben testen — genau dort entstehen leere Tags.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Leer, fehlend oder gefüllt — was die Prüfung meldet',
          headers: ['Zustand', 'Optionales Feld', 'Pflichtfeld'],
          rows: [
            ['Element fehlt', 'In Ordnung', 'Pflichtregel meldet, z. B. BR-DE-15'],
            ['Element leer vorhanden', 'PEPPOL-EN16931-R008 (fatal)', 'R008 plus Pflichtregel'],
            ['Element mit Wert gefüllt', 'In Ordnung', 'In Ordnung, Wert wird weiter geprüft'],
            ['Nur Leerzeichen im Element', 'PEPPOL-EN16931-R008 (fatal)', 'R008 plus Pflichtregel'],
          ],
        },
        howToTitle: 'PEPPOL-EN16931-R008 in vier Schritten beheben',
        howToSteps: [
          { name: 'XML im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die UBL- oder CII-XML-Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload.' },
          { name: 'R008-Befunde und Stellen ablesen', text: 'Kontrollieren Sie in der Fehlerliste, welche Elemente leer gemeldet werden, und suchen Sie diese Tags im XML.' },
          { name: 'Exportvorlage korrigieren', text: 'Stellen Sie die Vorlage so ein, dass Elemente und Gruppen nur bei vorhandenem, getrimmtem Wert geschrieben werden.' },
          { name: 'Neu exportieren und erneut prüfen', text: 'Exportieren Sie eine Rechnung ohne optionale Angaben neu und prüfen Sie sie erneut lokal, bis kein R008-Befund mehr erscheint.' },
        ],
        faqHeading: 'Häufige Fragen zu PEPPOL-EN16931-R008',
        faqs: [
          { q: 'Warum ist ein leeres optionales Feld schlimmer als ein fehlendes?', a: 'Weil die Regel ausdrücklich leere Elemente verbietet, während optionale Felder fehlen dürfen. Ein leeres Tag ist eine Aussage ohne Inhalt und macht die Datei ungültig.' },
          { q: 'Zählen Leerzeichen oder Zeilenumbrüche als Inhalt?', a: 'Nein. Ein Element nur mit Leerzeichen gilt als leer und löst R008 aus, bei Pflichtfeldern zusätzlich die jeweilige Pflichtregel.' },
          { q: 'Darf ich statt leer einfach einen Platzhalter wie „-“ eintragen?', a: 'Formal besteht das R008, ist aber keine Lösung: Platzhalter verfälschen Daten und lösen bei Kontakt- oder Adressfeldern weitere Warnungen aus. Feld füllen oder Element weglassen.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Peppol BIS Billing 3.0 – Regel PEPPOL-EN16931-R008 (keine leeren Elemente)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Peppol-Regel, die auch im XRechnung-Prüfprofil angewendet wird.' },
          { title: 'Standard XRechnung 3.0.x – Prüfprofil und Schematron-Regeln', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Die XRechnung-Validierung umfasst die Peppol-Regeln der EN 16931.' },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error PEPPOL-EN16931-R008: No Empty Elements in the XML',
        seoTitle: 'Fix PEPPOL-EN16931-R008 Empty Elements | TabKlar',
        metaDescription:
          'PEPPOL-EN16931-R008 means the invoice contains empty XML elements. Distinguish empty from missing fields, find the spots and fix the export template at source.',
        keywords: ['PEPPOL-EN16931-R008 error', 'document must not contain empty elements', 'XRechnung empty elements XML', 'empty element vs missing field', 'remove empty tags ERP export'],
        excerpt: 'Real-world case: the export template writes every optional line into the XML, even without content — the invoice is formally complete but fails R008.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'PEPPOL-EN16931-R008 is a fatal error: the document must not contain empty elements. An element without content, with spaces only, or as a self-closing tag counts as empty and must either be filled with a real value or omitted entirely. That also applies to optional fields and whole groups exported without content. Fix the export template so it writes elements only when a value exists, instead of cleaning up the XML file afterwards.',
        sections: [
          {
            heading: 'Real-World Case: Template Writes Optional Fields Even Without Content',
            paragraphs: [
              'A trades business exports its first XRechnung from a home-grown template. The template writes all fields into the XML unconditionally, including an empty order reference, an empty buyer contact and an empty note. Every mandatory field is filled, yet validation reports PEPPOL-EN16931-R008 several times — once per empty element.',
              'The distinction from missing mandatory fields is decisive: an optional field may be absent, but not present and empty. Exporting optional data "just in case" as empty tags turns a valid invoice into an invalid one.',
            ],
            codeExample: {
              label: 'UBL 2.1: empty elements vs omitted or filled',
              code: `<!-- Error PEPPOL-EN16931-R008: empty elements -->
<cbc:Note></cbc:Note>
<cac:OrderReference><cbc:ID>   </cbc:ID></cac:OrderReference>
<cbc:BuyerReference/>

<!-- Correct: omit optional elements without value entirely,
     fill mandatory fields such as BT-10 with a real value -->
<cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>  <!-- BT-10 -->`,
            },
            bullets: [
              'Empty means: no content, spaces or line breaks only, or a self-closing tag.',
              'A group whose children are all empty produces several R008 findings at once.',
              'An empty mandatory field additionally reports its own rule, for example BR-DE-15 for an empty BT-10.',
            ],
          },
          {
            heading: 'Template Root Causes and the CII Spelling',
            paragraphs: [
              'The cause is almost always the generation technique: XSLT or template files that emit every field unconditionally, database fields holding empty strings instead of NULL, or a mapping that always creates optional groups. The fix belongs in the template: write an element only when the trimmed value is non-empty, and a group only when at least one child is filled.',
              'The same rule applies in CII, for example to empty ram:ID, ram:Name or ram:CityName elements. Search the XML for patterns such as an opening tag immediately followed by its closing tag, or self-closing elements; the validator findings name the affected spots so you can fix the template precisely.',
            ],
            codeExample: {
              label: 'CII D16B: recognising and avoiding empty elements',
              code: `<!-- Error PEPPOL-EN16931-R008 -->
<ram:BuyerTradeParty>
  <ram:Name></ram:Name>
  <ram:PostalTradeAddress>
    <ram:CityName> </ram:CityName>
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>

<!-- Correct: name and city filled, optional fields omitted -->
<ram:BuyerTradeParty>
  <ram:Name>Stadtverwaltung Bonn</ram:Name>
  <ram:PostalTradeAddress>
    <ram:PostcodeCode>53111</ram:PostcodeCode>
    <ram:CityName>Bonn</ram:CityName>
    <ram:CountryID>DE</ram:CountryID>
  </ram:PostalTradeAddress>
</ram:BuyerTradeParty>`,
            },
            bullets: [
              'Placeholders such as "-" or "n/a" pass R008 formally but are wrong in content and trigger other warnings.',
              'After fixing the template, test with an invoice without optional data — that is exactly where empty tags arise.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Empty, missing or filled — what validation reports',
          headers: ['State', 'Optional field', 'Mandatory field'],
          rows: [
            ['Element absent', 'Fine', 'Mandatory rule fires, e.g. BR-DE-15'],
            ['Element present but empty', 'PEPPOL-EN16931-R008 (fatal)', 'R008 plus mandatory rule'],
            ['Element filled with value', 'Fine', 'Fine, value is checked further'],
            ['Spaces only in element', 'PEPPOL-EN16931-R008 (fatal)', 'R008 plus mandatory rule'],
          ],
        },
        howToTitle: 'Fix PEPPOL-EN16931-R008 in Four Steps',
        howToSteps: [
          { name: 'Open the XML in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select your UBL or CII XML file; validation runs locally in your browser with no upload.' },
          { name: 'Read the R008 findings and locations', text: 'Check the findings list for which elements are reported empty, and locate those tags in the XML.' },
          { name: 'Fix the export template', text: 'Configure the template to write elements and groups only when a trimmed value exists.' },
          { name: 'Re-export and validate again', text: 'Export an invoice without optional data again and re-validate locally until no R008 finding remains.' },
        ],
        faqHeading: 'Frequently Asked Questions on PEPPOL-EN16931-R008',
        faqs: [
          { q: 'Why is an empty optional field worse than a missing one?', a: 'Because the rule explicitly forbids empty elements, while optional fields may be absent. An empty tag is a statement without content and invalidates the file.' },
          { q: 'Do spaces or line breaks count as content?', a: 'No. An element containing spaces only counts as empty and triggers R008, plus the respective mandatory rule for mandatory fields.' },
          { q: 'May I enter a placeholder such as "-" instead of leaving it empty?', a: 'Formally that passes R008, but it is not a solution: placeholders falsify data and trigger further warnings on contact or address fields. Fill the field or omit the element.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'Peppol BIS Billing 3.0 – rule PEPPOL-EN16931-R008 (no empty elements)', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Peppol rule that is also applied in the XRechnung validation profile.' },
          { title: 'XRechnung 3.0.x standard – validation profile and Schematron rules', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'XRechnung validation includes the Peppol rules of EN 16931.' },
        ],
      },
    },
  },
];
