import type { GuideArticle } from './articles';

export const EINVOICE_ERROR_ARTICLES_B: readonly GuideArticle[] = [
  // 1. BR-DE-2 seller contact (BG-6: BT-41, BT-42, BT-43)
  {
    id: 'br-de-2-seller-contact',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-2-verkaeuferkontakt-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-2-seller-contact',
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
        title: 'XRechnung-Fehler BR-DE-2 beheben: Verkäuferkontakt BG-6 mit BT-41, BT-42 und BT-43',
        seoTitle: 'BR-DE-2 Verkäuferkontakt BT-41 BT-42 BT-43 beheben | TabKlar',
        metaDescription:
          'BR-DE-2 bedeutet: Name, Telefonnummer und E-Mail des Verkäufer-Ansprechpartners fehlen in der XRechnung. So ergänzen Sie BG-6 in UBL und CII korrekt.',
        keywords: [
          'BR-DE-2 XRechnung Fehler',
          'BG-6 Verkäuferkontakt BT-41 BT-42 BT-43',
          'XRechnung Ansprechpartner Telefon E-Mail Pflicht',
          'cac Contact AccountingSupplierParty UBL',
          'DefinedTradeContact CII XRechnung',
        ],
        excerpt:
          'Warum eine Rechnung mit vollständigem Briefkopf trotzdem an BR-DE-2 scheitert: Der strukturierte Verkäuferkontakt BG-6 ist ein eigenes Pflicht-Element.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Regel BR-DE-2 verlangt in jeder XRechnung einen Verkäuferkontakt (BG-6) mit allen drei Angaben: Name des Ansprechpartners (BT-41), Telefonnummer (BT-42) und E-Mail-Adresse (BT-43). Fehlt der Kontaktblock komplett oder ist nur eines der drei Felder leer, wird die Rechnung abgewiesen — auch wenn Telefon und E-Mail im PDF-Briefkopf oder im Freitext stehen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Telefonnummer im Briefkopf, aber nicht im XML',
            paragraphs: [
              'Die Tischlerei Hoffmann GmbH aus Bielefeld stellt ihre erste XRechnung an ein kommunales Bauamt. Im Rechnungsprogramm sind Firmenname, Adresse und IBAN gepflegt, Telefon und E-Mail stehen nur in der Druckvorlage. Der XML-Export enthält deshalb keinen Kontaktblock beim Verkäufer, und das Portal meldet BR-DE-2.',
              'Häufige Ursachen sind ein leerer Ansprechpartner im Firmenstamm, ein Export, der den Kontakt nur beim Käufer statt beim Verkäufer schreibt, oder eine E-Mail-Adresse, die nur als Webseiten-URL (BT-34) statt als Kontakt-E-Mail (BT-43) exportiert wird.',
            ],
            codeExample: {
              label: 'UBL 2.1: fehlender Kontakt (BR-DE-2) vs. vollständiger BG-6-Block beim Verkäufer',
              code: `<!-- Fehler: BR-DE-2, kein cac:Contact beim Verkäufer -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyName><cbc:Name>Tischlerei Hoffmann GmbH</cbc:Name></cac:PartyName>
    <!-- Adresse vorhanden, aber kein Kontakt -->
  </cac:Party>
</cac:AccountingSupplierParty>

<!-- Korrekt: BT-41, BT-42 und BT-43 vollständig -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyName><cbc:Name>Tischlerei Hoffmann GmbH</cbc:Name></cac:PartyName>
    <cac:Contact>
      <cbc:Name>Sabine Hoffmann</cbc:Name>                  <!-- BT-41 -->
      <cbc:Telephone>+49 521 123456</cbc:Telephone>          <!-- BT-42 -->
      <cbc:ElectronicMail>rechnung@beispiel.de</cbc:ElectronicMail> <!-- BT-43 -->
    </cac:Contact>
  </cac:Party>
</cac:AccountingSupplierParty>`,
            },
            bullets: [
              'Alle drei Felder sind Pflicht: Nur Name plus E-Mail ohne Telefonnummer löst BR-DE-2 weiterhin aus.',
              'Der Kontakt gehört zum Verkäufer (AccountingSupplierParty), nicht zum Käufer oder Zahlungsempfänger.',
              'Ein Funktionspostfach wie rechnung@beispiel.de ist zulässig, solange Name und Telefonnummer ebenfalls angegeben sind.',
            ],
          },
          {
            heading: 'So steht BG-6 in CII und was die Prüfung nicht kontrolliert',
            paragraphs: [
              'In UN/CEFACT CII liegt der Verkäuferkontakt unter ram:SellerTradeParty/ram:DefinedTradeContact mit PersonName (BT-41), TelephoneUniversalCommunication/CompleteNumber (BT-42) und EmailURIUniversalCommunication/URIID (BT-43). Wer zwischen UBL und CII wechselt, muss die Felder in beiden Exportprofilen pflegen.',
              'BR-DE-2 prüft nur, dass die drei Elemente vorhanden und nicht leer sind. Ob die Telefonnummer erreichbar ist oder das Postfach gelesen wird, kontrolliert die Regel nicht — für Rückfragen des Empfängers sollten die Angaben trotzdem aktuell sein.',
            ],
            codeExample: {
              label: 'CII D16B: Verkäuferkontakt BG-6 korrekt befüllt',
              code: `<ram:SellerTradeParty>
  <ram:Name>Tischlerei Hoffmann GmbH</ram:Name>
  <ram:DefinedTradeContact>
    <ram:PersonName>Sabine Hoffmann</ram:PersonName> <!-- BT-41 -->
    <ram:TelephoneUniversalCommunication>
      <ram:CompleteNumber>+49 521 123456</ram:CompleteNumber> <!-- BT-42 -->
    </ram:TelephoneUniversalCommunication>
    <ram:EmailURIUniversalCommunication>
      <ram:URIID>rechnung@beispiel.de</ram:URIID> <!-- BT-43 -->
    </ram:EmailURIUniversalCommunication>
  </ram:DefinedTradeContact>
</ram:SellerTradeParty>`,
            },
            bullets: [
              'Telefonnummer mit Ländervorwahl angeben, zum Beispiel +49, damit sie auch international eindeutig ist.',
              'Keine Platzhalter wie „-“ oder „0000“ verwenden: Sie bestehen die Prüfung, helfen dem Empfänger aber nicht.',
              'Nach Stammdatenänderung eine Testrechnung exportieren und erneut prüfen, statt alte XML-Dateien zu versenden.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die drei Pflichtfelder des Verkäuferkontakts BG-6 nach BR-DE-2',
          headers: ['Feld', 'Inhalt', 'XML-Pfad (UBL / CII)'],
          rows: [
            ['BT-41', 'Name des Ansprechpartners', 'cac:Contact/cbc:Name / ram:DefinedTradeContact/ram:PersonName'],
            ['BT-42', 'Telefonnummer des Ansprechpartners', 'cac:Contact/cbc:Telephone / ram:TelephoneUniversalCommunication/ram:CompleteNumber'],
            ['BT-43', 'E-Mail-Adresse des Ansprechpartners', 'cac:Contact/cbc:ElectronicMail / ram:EmailURIUniversalCommunication/ram:URIID'],
          ],
        },
        howToTitle: 'BR-DE-2 in vier Schritten beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie die betroffene UBL- oder CII-XML-Datei. Die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'BR-DE-2 in der Fehlerliste bestätigen',
            text: 'Prüfen Sie, ob BR-DE-2 gemeldet wird, und sehen Sie im Korrektur-Hinweis, welches der Felder BT-41, BT-42 oder BT-43 fehlt.',
          },
          {
            name: 'Kontakt im Firmenstamm ergänzen',
            text: 'Tragen Sie Name, Telefonnummer und E-Mail des Ansprechpartners im Verkäufer- beziehungsweise Firmenstamm Ihres Rechnungsprogramms ein, nicht nur in der Druckvorlage.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu als XML und prüfen Sie sie erneut im TabKlar-Prüfer, bis BR-DE-2 nicht mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-2',
        faqs: [
          {
            q: 'Reicht eine allgemeine Firmen-E-Mail ohne persönlichen Namen?',
            a: 'Nein. BR-DE-2 verlangt zusätzlich einen Namen in BT-41 und eine Telefonnummer in BT-42. Ein Funktionspostfach ist als BT-43 in Ordnung, ersetzt aber die beiden anderen Felder nicht.',
          },
          {
            q: 'Gilt BR-DE-2 auch für B2B-XRechnungen an private Unternehmen?',
            a: 'Ja. Sobald das Dokument als XRechnung deklariert ist, greifen die deutschen Regeln unabhängig davon, ob der Empfänger eine Behörde oder ein Unternehmen ist.',
          },
          {
            q: 'Warum besteht meine EN-16931-Rechnung ohne Kontakt, die XRechnung aber nicht?',
            a: 'In der europäischen Basisnorm ist der Verkäuferkontakt optional. Die deutsche XRechnung verschärft dies über BR-DE-2 und macht BT-41, BT-42 und BT-43 zur Pflicht.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-2 und Verkäuferkontakt BG-6',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Definition der Pflichtfelder BT-41, BT-42 und BT-43 in der deutschen CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Seller contact (BG-6)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantische Einordnung von BT-41 bis BT-43 im europäischen Rechnungsmodell.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-2: Seller Contact BG-6 with BT-41, BT-42 and BT-43',
        seoTitle: 'Fix BR-DE-2 Seller Contact BT-41 BT-42 BT-43 | TabKlar',
        metaDescription:
          'BR-DE-2 means the seller contact name, telephone number or email is missing from your XRechnung. Here is how to populate BG-6 correctly in UBL and CII.',
        keywords: [
          'fix BR-DE-2 XRechnung error',
          'BG-6 seller contact BT-41 BT-42 BT-43',
          'XRechnung seller telephone email mandatory',
          'UBL AccountingSupplierParty Contact element',
          'CII DefinedTradeContact seller',
        ],
        excerpt:
          'Why an invoice with a complete letterhead still fails BR-DE-2: the structured seller contact BG-6 is a separate mandatory element in the XML.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-DE-2 requires every XRechnung to carry a seller contact (BG-6) with all three details: contact name (BT-41), telephone number (BT-42) and email address (BT-43). If the contact block is missing entirely or even one of the three fields is empty, the invoice is rejected, even when phone and email appear in a PDF letterhead or free-text note.',
        sections: [
          {
            heading: 'Real-World Case: Phone Number on the Letterhead, Missing in the XML',
            paragraphs: [
              'A joinery firm in Bielefeld sends its first XRechnung to a municipal building office. Company name, address and IBAN are maintained in the billing software, but telephone and email exist only in the print template. The XML export therefore contains no seller contact block, and the portal reports BR-DE-2.',
              'Common causes include an empty contact person in company master data, an export that writes the contact under the buyer instead of the seller, or an email address exported only as a website URL (BT-34) rather than as contact email (BT-43).',
            ],
            codeExample: {
              label: 'UBL 2.1: missing contact (BR-DE-2) vs complete BG-6 block on the seller',
              code: `<!-- Invalid: BR-DE-2, no cac:Contact on the seller party -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyName><cbc:Name>Tischlerei Hoffmann GmbH</cbc:Name></cac:PartyName>
    <!-- address present, but no contact -->
  </cac:Party>
</cac:AccountingSupplierParty>

<!-- Valid: BT-41, BT-42 and BT-43 all populated -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyName><cbc:Name>Tischlerei Hoffmann GmbH</cbc:Name></cac:PartyName>
    <cac:Contact>
      <cbc:Name>Sabine Hoffmann</cbc:Name>                  <!-- BT-41 -->
      <cbc:Telephone>+49 521 123456</cbc:Telephone>          <!-- BT-42 -->
      <cbc:ElectronicMail>rechnung@beispiel.de</cbc:ElectronicMail> <!-- BT-43 -->
    </cac:Contact>
  </cac:Party>
</cac:AccountingSupplierParty>`,
            },
            bullets: [
              'All three fields are mandatory: name plus email without a telephone number still triggers BR-DE-2.',
              'The contact belongs to the seller (AccountingSupplierParty), not to the buyer or payee.',
              'A functional mailbox such as rechnung@beispiel.de is acceptable as long as name and telephone are also given.',
            ],
          },
          {
            heading: 'Where BG-6 Sits in CII and What the Rule Does Not Check',
            paragraphs: [
              'In UN/CEFACT CII the seller contact lives under ram:SellerTradeParty/ram:DefinedTradeContact with PersonName (BT-41), TelephoneUniversalCommunication/CompleteNumber (BT-42) and EmailURIUniversalCommunication/URIID (BT-43). If you export both syntaxes, maintain the fields in both export profiles.',
              'BR-DE-2 only checks that the three elements exist and are non-empty. It does not verify that the number is reachable or the mailbox is monitored, so keep the details current for buyer queries regardless.',
            ],
            codeExample: {
              label: 'CII D16B: seller contact BG-6 populated correctly',
              code: `<ram:SellerTradeParty>
  <ram:Name>Tischlerei Hoffmann GmbH</ram:Name>
  <ram:DefinedTradeContact>
    <ram:PersonName>Sabine Hoffmann</ram:PersonName> <!-- BT-41 -->
    <ram:TelephoneUniversalCommunication>
      <ram:CompleteNumber>+49 521 123456</ram:CompleteNumber> <!-- BT-42 -->
    </ram:TelephoneUniversalCommunication>
    <ram:EmailURIUniversalCommunication>
      <ram:URIID>rechnung@beispiel.de</ram:URIID> <!-- BT-43 -->
    </ram:EmailURIUniversalCommunication>
  </ram:DefinedTradeContact>
</ram:SellerTradeParty>`,
            },
            bullets: [
              'Give the telephone number with country code, for example +49, so it stays unambiguous internationally.',
              'Avoid placeholders such as a dash or 0000: they pass the check but do not help the recipient.',
              'After changing master data, export a test invoice and validate again instead of sending older XML files.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'The three mandatory BG-6 seller contact fields under BR-DE-2',
          headers: ['Field', 'Content', 'XML path (UBL / CII)'],
          rows: [
            ['BT-41', 'Contact person name', 'cac:Contact/cbc:Name / ram:DefinedTradeContact/ram:PersonName'],
            ['BT-42', 'Contact telephone number', 'cac:Contact/cbc:Telephone / ram:TelephoneUniversalCommunication/ram:CompleteNumber'],
            ['BT-43', 'Contact email address', 'cac:Contact/cbc:ElectronicMail / ram:EmailURIUniversalCommunication/ram:URIID'],
          ],
        },
        howToTitle: 'Fix BR-DE-2 in Four Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and load the affected UBL or CII XML file. Validation runs locally in your browser, with no upload.',
          },
          {
            name: 'Confirm BR-DE-2 in the findings',
            text: 'Check that BR-DE-2 is reported and see in the correction hint which of BT-41, BT-42 or BT-43 is missing.',
          },
          {
            name: 'Add the contact to company master data',
            text: 'Enter contact name, telephone number and email in the seller or company master data of your billing software, not only in the print template.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again as XML and re-check it in the TabKlar validator until BR-DE-2 no longer appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-2',
        faqs: [
          {
            q: 'Is a general company email without a personal name enough?',
            a: 'No. BR-DE-2 also requires a name in BT-41 and a telephone number in BT-42. A functional mailbox is fine for BT-43 but does not replace the other two fields.',
          },
          {
            q: 'Does BR-DE-2 also apply to B2B XRechnung invoices to private companies?',
            a: 'Yes. Once a document is declared as XRechnung, the German rules apply regardless of whether the recipient is a public authority or a private business.',
          },
          {
            q: 'Why does my EN 16931 invoice pass without a contact while XRechnung fails?',
            a: 'In the European base standard the seller contact is optional. German XRechnung tightens this through BR-DE-2 and makes BT-41, BT-42 and BT-43 mandatory.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Business Rule BR-DE-2 and Seller Contact BG-6',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative definition of mandatory fields BT-41, BT-42 and BT-43 in the German CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Seller Contact (BG-6)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantic placement of BT-41 to BT-43 in the European invoice model.',
          },
        ],
      },
    },
  },
  // 2. BR-DE-16 seller VAT ID (BT-31) or tax number (BT-32)
  {
    id: 'br-de-16-seller-vat-id',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-16-ust-idnr-bt-31-bt-32-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-16-seller-vat-id-bt-31',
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
        title: 'XRechnung-Fehler BR-DE-16 beheben: USt-IdNr. (BT-31) oder Steuernummer (BT-32) fehlt',
        seoTitle: 'BR-DE-16 USt-IdNr. BT-31 oder Steuernummer BT-32 | TabKlar',
        metaDescription:
          'BR-DE-16 heißt: Weder USt-IdNr. (BT-31) noch Steuernummer (BT-32) des Verkäufers steht im XML. So tragen Sie die Steuerregistrierung in UBL und CII ein.',
        keywords: [
          'BR-DE-16 XRechnung Fehler',
          'BT-31 USt-IdNr Verkäufer XRechnung',
          'BT-32 Steuernummer Schema FC',
          'PartyTaxScheme TaxScheme VAT UBL',
          'SpecifiedTaxRegistration CII VA FC',
        ],
        excerpt:
          'Kleinunternehmer, Neugründung oder falsches Schema-Kürzel: Warum BR-DE-16 auftritt und welche der beiden Nummern in BT-31 oder BT-32 gehört.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Regel BR-DE-16 verlangt, dass der Verkäufer in der XRechnung entweder seine Umsatzsteuer-Identifikationsnummer in BT-31 (zum Beispiel DE123456789, Schema VAT beziehungsweise VA) oder seine nationale Steuernummer in BT-32 (Schema FC) angibt. Fehlen beide Angaben oder steht die Nummer unter einem falschen Schema-Kürzel, wird die Rechnung als ungültig zurückgewiesen.',
        sections: [
          {
            heading: 'Praxisbeispiel: Kleinunternehmer ohne USt-IdNr. stellt erste XRechnung',
            paragraphs: [
              'Der IT-Freelancer Jonas Weber aus Freiburg rechnet als Kleinunternehmer nach § 19 UStG ohne Umsatzsteuer ab und besitzt keine USt-IdNr. Sein Rechnungsprogramm lässt das Feld für die Steuerregistrierung deshalb komplett leer. Die XRechnung an eine Hochschule scheitert an BR-DE-16, obwohl bei Kleinunternehmern gar keine USt. ausgewiesen wird.',
              'Die Lösung ist in diesem Fall BT-32: die vom Finanzamt vergebene Steuernummer mit dem Schema FC. Umgekehrt scheitern größere Unternehmen oft daran, dass die USt-IdNr. zwar im Firmenstamm steht, der Export sie aber als allgemeine Firmenkennung statt als PartyTaxScheme mit TaxScheme VAT schreibt.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-31 (VAT) oder BT-32 (FC) beim Verkäufer',
              code: `<!-- Variante A: USt-IdNr. in BT-31 -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyTaxScheme>
      <cbc:CompanyID>DE123456789</cbc:CompanyID>   <!-- BT-31 -->
      <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
  </cac:Party>
</cac:AccountingSupplierParty>

<!-- Variante B: Steuernummer in BT-32 (z. B. Kleinunternehmer) -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyTaxScheme>
      <cbc:CompanyID>123/456/78901</cbc:CompanyID> <!-- BT-32 -->
      <cac:TaxScheme><cbc:ID>FC</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
  </cac:Party>
</cac:AccountingSupplierParty>`,
            },
            bullets: [
              'Mindestens eine der beiden Nummern muss vorhanden sein; beide zusammen sind erlaubt.',
              'USt-IdNr. ohne Leerzeichen und Bindestriche schreiben, also DE123456789 statt DE 123 456 789.',
              'Das Schema-Kürzel entscheidet: VAT kennzeichnet BT-31, FC kennzeichnet BT-32. Ein falsches Kürzel zählt wie eine fehlende Nummer.',
            ],
          },
          {
            heading: 'Steuerregistrierung in CII und typische Verwechslungen',
            paragraphs: [
              'In CII steht die Registrierung unter ram:SellerTradeParty/ram:SpecifiedTaxRegistration. Das Attribut schemeID trägt VA für die USt-IdNr. (BT-31) und FC für die Steuernummer (BT-32). Wer UBL und CII parallel exportiert, sollte beide Profile mit denselben Stammdaten testen.',
              'Nicht verwechseln: Die Handelsregisternummer oder die Steuernummer des Käufers erfüllt BR-DE-16 nicht. Geprüft wird ausschließlich die Steuerregistrierung des Verkäufers. Auch eine USt-IdNr., die nur im Freitext oder im Briefkopf steht, zählt nicht.',
            ],
            codeExample: {
              label: 'CII D16B: SpecifiedTaxRegistration mit schemeID VA oder FC',
              code: `<ram:SellerTradeParty>
  <ram:Name>Jonas Weber IT-Dienstleistungen</ram:Name>
  <!-- BT-32: Steuernummer, wenn keine USt-IdNr. vorhanden -->
  <ram:SpecifiedTaxRegistration>
    <ram:ID schemeID="FC">123/456/78901</ram:ID>
  </ram:SpecifiedTaxRegistration>
  <!-- Alternativ BT-31: <ram:ID schemeID="VA">DE123456789</ram:ID> -->
</ram:SellerTradeParty>`,
            },
            bullets: [
              'Kleinunternehmer ohne USt-IdNr. nutzen BT-32 mit ihrer Steuernummer und Schema FC.',
              'Bei Reverse Charge oder innergemeinschaftlichen Leistungen ist BT-31 mit der USt-IdNr. der Regelfall.',
              'Nach einer Neugründung die Nummer erst nach Erteilung durch das Finanzamt eintragen, keine vorläufigen Platzhalter verwenden.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-31 und BT-32 im Vergleich: welche Nummer erfüllt BR-DE-16?',
          headers: ['Feld', 'Nummer', 'Schema-Kürzel (UBL / CII)'],
          rows: [
            ['BT-31', 'Umsatzsteuer-Identifikationsnummer, z. B. DE123456789', 'VAT / VA'],
            ['BT-32', 'Nationale Steuernummer des Finanzamts', 'FC / FC'],
            ['Nicht ausreichend', 'Handelsregisternummer, Käufer-USt-IdNr., Freitext', 'Kein PartyTaxScheme beim Verkäufer'],
          ],
        },
        howToTitle: 'BR-DE-16 in vier Schritten beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie die UBL- oder CII-XML-Datei. Die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'BR-DE-16 in der Fehlerliste bestätigen',
            text: 'Prüfen Sie, ob BR-DE-16 gemeldet wird, und ob im XML eine Steuerregistrierung beim Verkäufer vorhanden ist.',
          },
          {
            name: 'USt-IdNr. oder Steuernummer im Firmenstamm pflegen',
            text: 'Tragen Sie die USt-IdNr. (BT-31) oder ersatzweise die Steuernummer (BT-32) im Firmenstamm Ihres Rechnungsprogramms ein und achten Sie auf das richtige Schema.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu als XML und prüfen Sie sie erneut im TabKlar-Prüfer, bis BR-DE-16 nicht mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-16',
        faqs: [
          {
            q: 'Ich bin Kleinunternehmer und habe keine USt-IdNr. Was trage ich ein?',
            a: 'Ihre Steuernummer in BT-32 mit dem Schema FC. Damit ist BR-DE-16 erfüllt, auch wenn Sie nach § 19 UStG keine Umsatzsteuer ausweisen.',
          },
          {
            q: 'Dürfen USt-IdNr. und Steuernummer gleichzeitig in der Rechnung stehen?',
            a: 'Ja. BT-31 und BT-32 können beide angegeben werden. BR-DE-16 verlangt mindestens eine der beiden Angaben beim Verkäufer.',
          },
          {
            q: 'Meine USt-IdNr. steht im XML, BR-DE-16 kommt trotzdem. Warum?',
            a: 'Meist steht sie an der falschen Stelle oder mit falschem Schema-Kürzel, zum Beispiel als allgemeine Firmenkennung statt als PartyTaxScheme mit TaxScheme VAT beziehungsweise schemeID VA in CII.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-16 (BT-31 / BT-32)',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Regel zur Steuerregistrierung des Verkäufers in der deutschen CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Seller VAT identifier (BT-31)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantische Definition von BT-31 und BT-32 im europäischen Rechnungsmodell.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-16: Seller VAT ID (BT-31) or Tax Number (BT-32) Missing',
        seoTitle: 'Fix BR-DE-16 Seller VAT ID BT-31 or Tax Number BT-32 | TabKlar',
        metaDescription:
          'BR-DE-16 means neither the seller VAT ID (BT-31) nor the tax number (BT-32) is present in the XML. Here is how to add the tax registration in UBL and CII.',
        keywords: [
          'fix BR-DE-16 XRechnung error',
          'BT-31 seller VAT identifier XRechnung',
          'BT-32 tax number scheme FC',
          'UBL PartyTaxScheme TaxScheme VAT',
          'CII SpecifiedTaxRegistration VA FC',
        ],
        excerpt:
          'Small businesses without a VAT ID, new companies and wrong scheme codes: why BR-DE-16 occurs and which number belongs in BT-31 or BT-32.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-DE-16 requires the seller in an XRechnung to state either the VAT identifier in BT-31 (for example DE123456789, scheme VAT or VA) or the national tax number in BT-32 (scheme FC). If both values are missing, or the number is exported under the wrong scheme code, the invoice is rejected as invalid by German validation.',
        sections: [
          {
            heading: 'Real-World Case: Small Business Without a VAT ID Sends Its First XRechnung',
            paragraphs: [
              'A freelance IT consultant in Freiburg invoices under the German small-business scheme (§ 19 UStG) without charging VAT and holds no VAT ID. The billing software therefore leaves the tax registration empty, and the XRechnung to a university fails with BR-DE-16 even though no VAT is shown.',
              'The fix in this case is BT-32: the tax number issued by the tax office, with scheme FC. Larger companies hit the opposite variant: the VAT ID exists in master data, but the export writes it as a general company identifier instead of a PartyTaxScheme with TaxScheme VAT.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-31 (VAT) or BT-32 (FC) on the seller party',
              code: `<!-- Option A: VAT ID in BT-31 -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyTaxScheme>
      <cbc:CompanyID>DE123456789</cbc:CompanyID>   <!-- BT-31 -->
      <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
  </cac:Party>
</cac:AccountingSupplierParty>

<!-- Option B: tax number in BT-32 (e.g. small business) -->
<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyTaxScheme>
      <cbc:CompanyID>123/456/78901</cbc:CompanyID> <!-- BT-32 -->
      <cac:TaxScheme><cbc:ID>FC</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
  </cac:Party>
</cac:AccountingSupplierParty>`,
            },
            bullets: [
              'At least one of the two numbers must be present; giving both is allowed.',
              'Write the VAT ID without spaces or hyphens, so DE123456789 rather than DE 123 456 789.',
              'The scheme code decides: VAT marks BT-31, FC marks BT-32. A wrong code counts like a missing number.',
            ],
          },
          {
            heading: 'Tax Registration in CII and Common Mix-Ups',
            paragraphs: [
              'In CII the registration sits under ram:SellerTradeParty/ram:SpecifiedTaxRegistration. The schemeID attribute carries VA for the VAT ID (BT-31) and FC for the tax number (BT-32). If you export both syntaxes, test both profiles against the same master data.',
              'Do not confuse this with other identifiers: a commercial register number or the buyer VAT ID does not satisfy BR-DE-16. Only the seller tax registration is checked, and a VAT ID that appears only in free text or on the letterhead does not count.',
            ],
            codeExample: {
              label: 'CII D16B: SpecifiedTaxRegistration with schemeID VA or FC',
              code: `<ram:SellerTradeParty>
  <ram:Name>Jonas Weber IT-Dienstleistungen</ram:Name>
  <!-- BT-32: tax number when no VAT ID exists -->
  <ram:SpecifiedTaxRegistration>
    <ram:ID schemeID="FC">123/456/78901</ram:ID>
  </ram:SpecifiedTaxRegistration>
  <!-- Alternatively BT-31: <ram:ID schemeID="VA">DE123456789</ram:ID> -->
</ram:SellerTradeParty>`,
            },
            bullets: [
              'Small businesses without a VAT ID use BT-32 with their tax number and scheme FC.',
              'For reverse charge or intra-EU supplies, BT-31 with the VAT ID is the normal case.',
              'New companies should enter the number only once the tax office has issued it, never a provisional placeholder.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-31 versus BT-32: which number satisfies BR-DE-16?',
          headers: ['Field', 'Number', 'Scheme code (UBL / CII)'],
          rows: [
            ['BT-31', 'VAT identifier, e.g. DE123456789', 'VAT / VA'],
            ['BT-32', 'National tax number from the tax office', 'FC / FC'],
            ['Not sufficient', 'Commercial register number, buyer VAT ID, free text', 'No PartyTaxScheme on the seller'],
          ],
        },
        howToTitle: 'Fix BR-DE-16 in Four Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and load the UBL or CII XML file. Validation runs locally in your browser, with no upload.',
          },
          {
            name: 'Confirm BR-DE-16 in the findings',
            text: 'Check that BR-DE-16 is reported and whether any seller tax registration is present in the XML at all.',
          },
          {
            name: 'Maintain VAT ID or tax number in master data',
            text: 'Enter the VAT ID (BT-31) or, failing that, the tax number (BT-32) in the company master data of your billing software, with the correct scheme.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again as XML and re-check it in the TabKlar validator until BR-DE-16 no longer appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-16',
        faqs: [
          {
            q: 'I am a small business without a VAT ID. What do I enter?',
            a: 'Your tax number in BT-32 with scheme FC. That satisfies BR-DE-16 even if you charge no VAT under the German small-business scheme (§ 19 UStG).',
          },
          {
            q: 'Can the VAT ID and the tax number both appear on the invoice?',
            a: 'Yes. BT-31 and BT-32 may both be given. BR-DE-16 requires at least one of the two values for the seller.',
          },
          {
            q: 'My VAT ID is in the XML, yet BR-DE-16 still appears. Why?',
            a: 'Usually it sits in the wrong place or carries the wrong scheme code, for example as a general company identifier instead of a PartyTaxScheme with TaxScheme VAT, or schemeID VA in CII.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Business Rule BR-DE-16 (BT-31 / BT-32)',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative rule on seller tax registration in the German CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Seller VAT Identifier (BT-31)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantic definition of BT-31 and BT-32 in the European invoice model.',
          },
        ],
      },
    },
  },
  // 3. BR-DE-17 invoice type code (BT-3) allowed values
  {
    id: 'br-de-17-invoice-type-code',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-de-17-rechnungsartcode-bt-3-beheben',
      'en-GB': 'fix-xrechnung-error-br-de-17-invoice-type-code-bt-3',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['stornorechnung-creditnote-381-xrechnung', 'check-xrechnung-locally', 'br-co-15-rounding-vat-mismatch'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-17 beheben: Zulässige Rechnungsartcodes in BT-3 (380, 381, 384 …)',
        seoTitle: 'BR-DE-17 Rechnungsartcode BT-3 zulässige Codes | TabKlar',
        metaDescription:
          'BR-DE-17 heißt: Der Rechnungsartcode BT-3 ist in der XRechnung nicht zugelassen. Erlaubt sind nur 326, 380, 381, 384, 389, 875, 876 und 877.',
        keywords: [
          'BR-DE-17 XRechnung Fehler',
          'BT-3 Rechnungsartcode 380 381 384',
          'InvoiceTypeCode XRechnung zulässig',
          'UNTDID 1001 Code XRechnung',
          'CreditNoteTypeCode 381 UBL TypeCode CII',
        ],
        excerpt:
          'Proforma, interne Belegart oder falsches Mapping aus dem ERP: Welche BT-3-Codes die XRechnung erlaubt und welcher Code zu welchem Vorgang gehört.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Regel BR-DE-17 schränkt den Rechnungsartcode BT-3 in der XRechnung auf eine feste Liste ein: 326 (Teilrechnung), 380 (Handelsrechnung), 381 (Gutschrift), 384 (Korrekturrechnung), 389 (Selbstfakturierung) sowie die Bau-Codes 875, 876 und 877. Jeder andere UNTDID-1001-Code, etwa für Proformarechnungen oder interne Belegarten, löst BR-DE-17 aus und muss auf einen erlaubten Code gemappt werden.',
        sections: [
          {
            heading: 'Praxisbeispiel: Proformarechnung und interne Belegart im Export',
            paragraphs: [
              'Ein Maschinenbauer aus Augsburg erstellt für eine Anzahlung zunächst eine Proformarechnung. Das ERP exportiert sie als XRechnung mit dem Typcode der Proformarechnung, und der Kunde lehnt die Datei mit BR-DE-17 ab: Für eine echte Anzahlungs- beziehungsweise Teilrechnung ist in der XRechnung der Code 326 vorgesehen.',
              'Ebenso häufig: Das ERP nutzt eigene Belegarten wie „RE“, „GS“ oder dreistellige interne Codes und schreibt sie unverändert in BT-3. Die Prüfung kennt aber nur die acht zugelassenen Werte; alles andere ist ungültig, selbst wenn der Rest der Rechnung korrekt ist.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-3 als InvoiceTypeCode beziehungsweise CreditNoteTypeCode',
              code: `<!-- Fehler: BR-DE-17, Code nicht in der XRechnung-Liste -->
<cbc:InvoiceTypeCode>325</cbc:InvoiceTypeCode>

<!-- Korrekt: Handelsrechnung -->
<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>

<!-- Korrekt: Teilrechnung (z. B. Anzahlung) -->
<cbc:InvoiceTypeCode>326</cbc:InvoiceTypeCode>

<!-- Korrekt: Gutschrift als UBL CreditNote -->
<cbc:CreditNoteTypeCode>381</cbc:CreditNoteTypeCode>`,
            },
            bullets: [
              'Erlaubt sind ausschließlich 326, 380, 381, 384, 389, 875, 876 und 877.',
              'Der Code muss zum Vorgang passen: Eine Gutschrift mit Code 380 besteht BR-DE-17, ist aber inhaltlich falsch zugeordnet.',
              'Interne ERP-Belegarten gehören in ein Mapping auf BT-3, nicht unverändert ins XML.',
            ],
          },
          {
            heading: 'BT-3 in CII und der Unterschied zwischen 381 und 384',
            paragraphs: [
              'In CII steht BT-3 als ram:TypeCode im Element ram:ExchangedDocument. Auch dort gilt dieselbe Liste. Wer UBL und CII exportiert, muss das Belegarten-Mapping in beiden Profilen identisch pflegen, sonst besteht die eine Syntax und die andere scheitert an BR-DE-17.',
              'Verwechslungsgefahr besteht zwischen 381 und 384: Code 381 ist die Gutschrift beziehungsweise Stornorechnung, die einen Betrag zugunsten des Käufers ausweist. Code 384 ist eine Korrekturrechnung, die eine fehlerhafte Rechnung durch eine korrigierte Fassung ersetzt. Welcher Vorgang vorliegt, entscheidet die Buchhaltung, nicht das Exportprogramm.',
            ],
            codeExample: {
              label: 'CII D16B: BT-3 als TypeCode im ExchangedDocument',
              code: `<ram:ExchangedDocument>
  <ram:ID>RE-2026-1042</ram:ID>
  <ram:TypeCode>380</ram:TypeCode> <!-- BT-3: Handelsrechnung -->
  <ram:IssueDateTime>
    <udt:DateTimeString format="102">20261217</udt:DateTimeString>
  </ram:IssueDateTime>
</ram:ExchangedDocument>
<!-- Gutschrift: <ram:TypeCode>381</ram:TypeCode> -->
<!-- Korrekturrechnung: <ram:TypeCode>384</ram:TypeCode> -->`,
            },
            bullets: [
              'Selbstfakturierung durch den Käufer erhält Code 389, nicht den normalen Rechnungscode 380.',
              'Die Codes 875 bis 877 sind für Abschlags- und Schlussrechnungen im Baubereich vorgesehen.',
              'Nach einem Mapping-Wechsel je Belegart eine Testdatei exportieren und lokal prüfen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Alle in der XRechnung zugelassenen Rechnungsartcodes BT-3 nach BR-DE-17',
          headers: ['Code BT-3', 'Bedeutung', 'Typischer Einsatz'],
          rows: [
            ['326', 'Teilrechnung', 'Anzahlung oder Teilabrechnung einer Leistung'],
            ['380', 'Handelsrechnung', 'Normale Rechnung für Lieferung oder Leistung'],
            ['381', 'Gutschrift', 'Storno oder Betrag zugunsten des Käufers'],
            ['384', 'Korrekturrechnung', 'Ersetzt eine fehlerhafte Rechnung'],
            ['389', 'Selbstfakturierung', 'Käufer erstellt die Rechnung im Namen des Verkäufers'],
            ['875 / 876 / 877', 'Bau-Abschlags- und Schlussrechnungen', 'Abrechnung von Bauleistungen in Etappen'],
          ],
        },
        howToTitle: 'BR-DE-17 in vier Schritten beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie die UBL- oder CII-XML-Datei. Die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'BR-DE-17 und den exportierten Code ablesen',
            text: 'Prüfen Sie in der Fehlerliste, ob BR-DE-17 gemeldet wird, und welcher Wert in BT-3 steht.',
          },
          {
            name: 'Belegarten-Mapping im ERP korrigieren',
            text: 'Ordnen Sie jede interne Belegart einem der erlaubten Codes 326, 380, 381, 384, 389, 875, 876 oder 877 zu.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie je Belegart eine Testrechnung und prüfen Sie sie erneut im TabKlar-Prüfer, bis BR-DE-17 nicht mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-17',
        faqs: [
          {
            q: 'Darf ich eine Proformarechnung als XRechnung versenden?',
            a: 'Nicht mit einem eigenen Proforma-Code: Er steht nicht auf der Liste von BR-DE-17. Eine echte Teil- oder Anzahlungsrechnung erhält Code 326, eine reine Proforma ohne Zahlungsanspruch ist keine XRechnung.',
          },
          {
            q: 'Was ist der Unterschied zwischen Gutschrift 381 und Korrekturrechnung 384?',
            a: 'Code 381 weist einen Betrag zugunsten des Käufers aus, etwa bei Storno oder Rückvergütung. Code 384 ersetzt eine fehlerhafte Rechnung durch eine korrigierte Fassung und sollte auf den Ursprungsbeleg verweisen.',
          },
          {
            q: 'Gilt die Code-Liste auch für reine EN-16931-Rechnungen ohne XRechnung?',
            a: 'Die Einschränkung ist eine deutsche Zusatzregel. Sobald das Dokument als XRechnung deklariert ist, greift BR-DE-17 mit genau den acht genannten Codes.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Geschäftsregel BR-DE-17 (BT-3)',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Liste der zugelassenen Rechnungsartcodes in der deutschen CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Invoice type code (BT-3)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantische Definition von BT-3 und Verweis auf die UNTDID-1001-Codeliste.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix XRechnung Error BR-DE-17: Allowed Invoice Type Codes in BT-3 (380, 381, 384 …)',
        seoTitle: 'Fix BR-DE-17 Invoice Type Code BT-3 Allowed Values | TabKlar',
        metaDescription:
          'BR-DE-17 means the invoice type code BT-3 is not permitted in XRechnung. Only 326, 380, 381, 384, 389, 875, 876 and 877 are allowed. Here is the mapping.',
        keywords: [
          'fix BR-DE-17 XRechnung error',
          'BT-3 invoice type code 380 381 384',
          'InvoiceTypeCode allowed XRechnung values',
          'UNTDID 1001 code German e-invoice',
          'CreditNoteTypeCode 381 UBL TypeCode CII',
        ],
        excerpt:
          'Pro forma invoices and internal document types in the export: which BT-3 codes XRechnung permits and which code belongs to which business case.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-DE-17 restricts the invoice type code BT-3 in XRechnung to a fixed list: 326 (partial invoice), 380 (commercial invoice), 381 (credit note), 384 (corrected invoice), 389 (self-billed invoice) and the construction codes 875, 876 and 877. Any other UNTDID 1001 code, for example for pro forma invoices or internal document types, triggers BR-DE-17 and must be mapped to an allowed code.',
        sections: [
          {
            heading: 'Real-World Case: Pro Forma Invoice and Internal Document Type in the Export',
            paragraphs: [
              'A machinery manufacturer in Augsburg first issues a pro forma invoice for a down payment. The ERP exports it as XRechnung with the pro forma type code, and the customer rejects the file with BR-DE-17: a genuine partial or down-payment invoice uses code 326 in XRechnung.',
              'Equally common: the ERP uses internal document types such as RE or GS, or proprietary three-digit codes, and writes them unchanged into BT-3. Validation knows only the eight permitted values; everything else is invalid, even if the rest of the invoice is correct.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-3 as InvoiceTypeCode or CreditNoteTypeCode',
              code: `<!-- Invalid: BR-DE-17, code not on the XRechnung list -->
<cbc:InvoiceTypeCode>325</cbc:InvoiceTypeCode>

<!-- Valid: commercial invoice -->
<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>

<!-- Valid: partial invoice (e.g. down payment) -->
<cbc:InvoiceTypeCode>326</cbc:InvoiceTypeCode>

<!-- Valid: credit note as UBL CreditNote -->
<cbc:CreditNoteTypeCode>381</cbc:CreditNoteTypeCode>`,
            },
            bullets: [
              'Only 326, 380, 381, 384, 389, 875, 876 and 877 are permitted.',
              'The code must match the business case: a credit note coded as 380 passes BR-DE-17 but is classified incorrectly.',
              'Internal ERP document types belong in a mapping to BT-3, not unchanged in the XML.',
            ],
          },
          {
            heading: 'BT-3 in CII and the Difference Between 381 and 384',
            paragraphs: [
              'In CII, BT-3 appears as ram:TypeCode inside ram:ExchangedDocument, and the same list applies. If you export both UBL and CII, maintain the document-type mapping identically in both profiles, or one syntax will pass while the other fails BR-DE-17.',
              'Codes 381 and 384 are easily confused: 381 is the credit note that shows an amount in favour of the buyer. Code 384 is a corrected invoice that replaces an erroneous invoice with a corrected version. Which case applies is an accounting decision, not an export setting.',
            ],
            codeExample: {
              label: 'CII D16B: BT-3 as TypeCode in ExchangedDocument',
              code: `<ram:ExchangedDocument>
  <ram:ID>RE-2026-1042</ram:ID>
  <ram:TypeCode>380</ram:TypeCode> <!-- BT-3: commercial invoice -->
  <ram:IssueDateTime>
    <udt:DateTimeString format="102">20261217</udt:DateTimeString>
  </ram:IssueDateTime>
</ram:ExchangedDocument>
<!-- Credit note: <ram:TypeCode>381</ram:TypeCode> -->
<!-- Corrected invoice: <ram:TypeCode>384</ram:TypeCode> -->`,
            },
            bullets: [
              'Self-billing by the buyer takes code 389, not the normal invoice code 380.',
              'Codes 875 to 877 are intended for partial and final construction invoices.',
              'After changing a mapping, export one test file per document type and validate locally.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'All invoice type codes BT-3 permitted in XRechnung under BR-DE-17',
          headers: ['Code BT-3', 'Meaning', 'Typical use'],
          rows: [
            ['326', 'Partial invoice', 'Down payment or partial billing of a service'],
            ['380', 'Commercial invoice', 'Standard invoice for goods or services'],
            ['381', 'Credit note', 'Cancellation or amount in favour of the buyer'],
            ['384', 'Corrected invoice', 'Replaces an erroneous invoice'],
            ['389', 'Self-billed invoice', 'Buyer issues the invoice on behalf of the seller'],
            ['875 / 876 / 877', 'Construction partial and final invoices', 'Staged billing of construction work'],
          ],
        },
        howToTitle: 'Fix BR-DE-17 in Four Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and load the UBL or CII XML file. Validation runs locally in your browser, with no upload.',
          },
          {
            name: 'Read BR-DE-17 and the exported code',
            text: 'Check the findings for BR-DE-17 and note which value was exported in BT-3.',
          },
          {
            name: 'Correct the document-type mapping in the ERP',
            text: 'Map every internal document type to one of the allowed codes 326, 380, 381, 384, 389, 875, 876 or 877.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export one test invoice per document type and re-check each in the TabKlar validator until BR-DE-17 no longer appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-17',
        faqs: [
          {
            q: 'Can I send a pro forma invoice as XRechnung?',
            a: 'Not with a dedicated pro forma code: it is not on the BR-DE-17 list. A genuine partial or down-payment invoice takes code 326; a pure pro forma without a payment claim is not an XRechnung.',
          },
          {
            q: 'What is the difference between credit note 381 and corrected invoice 384?',
            a: 'Code 381 shows an amount in favour of the buyer, for example a cancellation or rebate. Code 384 replaces an erroneous invoice with a corrected version and should reference the original document.',
          },
          {
            q: 'Does the code list also apply to plain EN 16931 invoices without XRechnung?',
            a: 'The restriction is a German additional rule. As soon as a document is declared as XRechnung, BR-DE-17 applies with exactly the eight codes listed.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Business Rule BR-DE-17 (BT-3)',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative list of permitted invoice type codes in the German CIUS.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Invoice Type Code (BT-3)',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Semantic definition of BT-3 with a reference to the UNTDID 1001 code list.',
          },
        ],
      },
    },
  },
  // 4. BR-CO-14 total VAT (BT-110) = sum of category tax amounts (BT-117)
  {
    id: 'br-co-14-total-vat-mismatch',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-14-gesamt-ust-bt-110-bt-117-beheben',
      'en-GB': 'fix-en16931-error-br-co-14-total-vat-bt-110-bt-117',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally', 'stornorechnung-creditnote-381-xrechnung'],
    locales: {
      'de-DE': {
        title: 'Fehler BR-CO-14 beheben: Gesamt-USt. BT-110 muss Summe der BT-117-Beträge sein',
        seoTitle: 'BR-CO-14 Gesamt-USt. BT-110 Summe BT-117 beheben | TabKlar',
        metaDescription:
          'BR-CO-14 bedeutet: Der Gesamt-USt.-Betrag BT-110 stimmt nicht mit der Summe der Steuerbeträge je Kategorie BT-117 überein. Ursachen und Korrektur in UBL/CII.',
        keywords: [
          'BR-CO-14 XRechnung Fehler',
          'BT-110 Gesamtsteuerbetrag Summe BT-117',
          'TaxTotal TaxAmount TaxSubtotal UBL',
          'ApplicableTradeTax CalculatedAmount CII',
          'USt Aufschlüsselung 19 Prozent 7 Prozent XML',
        ],
        excerpt:
          'Zwei Steuersätze, eine vergessene Kategorie oder eine manuelle Korrektur nur im Kopf: Warum BT-110 und die BT-117-Summe auseinanderlaufen.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Regel BR-CO-14 verlangt, dass der Gesamtbetrag der Umsatzsteuer (BT-110) exakt der Summe aller Steuerbeträge je USt.-Kategorie (BT-117) entspricht. Gibt es zum Beispiel Kategorien mit 19 Prozent und 7 Prozent, muss BT-110 beide BT-117-Werte addieren. Eine Abweichung von auch nur einem Cent, etwa durch eine vergessene Kategorie oder manuelles Überschreiben des Kopfbetrags, löst BR-CO-14 aus.',
        sections: [
          {
            heading: 'Praxisbeispiel: Buchhandlung mit 19 Prozent und 7 Prozent',
            paragraphs: [
              'Die Buchhandlung Lindenberg aus Göttingen verkauft Fachbücher zum ermäßigten Satz von 7 Prozent und zusätzlich Schreibwaren zu 19 Prozent. In der Steueraufschlüsselung stehen 190,00 Euro USt. für die 19-Prozent-Kategorie und 14,00 Euro für die 7-Prozent-Kategorie. Als Gesamt-USt. BT-110 exportiert das Programm aber nur 190,00 Euro, weil die zweite Kategorie erst nachträglich angelegt wurde.',
              'Die Prüfung addiert alle BT-117-Werte (190,00 + 14,00 = 204,00) und vergleicht sie mit BT-110. Da 190,00 ungleich 204,00 ist, meldet sie BR-CO-14. Derselbe Fehler entsteht, wenn eine manuelle Steuerkorrektur nur im Kopfbetrag, nicht aber in der Aufschlüsselung vorgenommen wird.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-110 als Summe aller BT-117 in den TaxSubtotal-Blöcken',
              code: `<!-- Fehler: BR-CO-14, BT-110 vergisst die 7-Prozent-Kategorie -->
<cac:TaxTotal>
  <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount> <!-- BT-110 falsch -->
  <cac:TaxSubtotal>
    <cbc:TaxableAmount currencyID="EUR">1000.00</cbc:TaxableAmount> <!-- BT-116 -->
    <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>         <!-- BT-117 -->
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent></cac:TaxCategory>
  </cac:TaxSubtotal>
  <cac:TaxSubtotal>
    <cbc:TaxableAmount currencyID="EUR">200.00</cbc:TaxableAmount>  <!-- BT-116 -->
    <cbc:TaxAmount currencyID="EUR">14.00</cbc:TaxAmount>          <!-- BT-117 -->
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>7</cbc:Percent></cac:TaxCategory>
  </cac:TaxSubtotal>
</cac:TaxTotal>
<!-- Korrekt: BT-110 = 190.00 + 14.00 = 204.00 -->`,
            },
            bullets: [
              'Jede USt.-Kategorie mit eigenem Satz braucht einen eigenen TaxSubtotal-Block mit BT-116 und BT-117.',
              'BT-110 wird nicht eigenständig berechnet, sondern ist immer die Summe der BT-117-Werte.',
              'Auch Kategorien mit 0 Prozent, etwa Reverse Charge oder Kleinunternehmer, gehören mit BT-117 gleich 0,00 in die Aufschlüsselung.',
            ],
          },
          {
            heading: 'BR-CO-14 in CII und der Cent-Unterschied durch Rundung',
            paragraphs: [
              'In CII steht BT-110 als ram:TaxTotalAmount in der ram:ApplicableHeaderTradeSettlement, während jeder BT-117 als ram:CalculatedAmount in einem eigenen ram:ApplicableTradeTax-Block steht. Auch hier muss die Summe aller CalculatedAmount-Werte exakt den TaxTotalAmount ergeben.',
              'Ein Cent Unterschied entsteht, wenn das ERP die USt. pro Position rundet und addiert, BT-117 aber aus der Bemessungsgrundlage der Kategorie (BT-116 mal Satz) berechnet wird. Dann weicht die Positionssteuer von der Kategoriesteuer ab, und eine der beiden Summen passt nicht zu BT-110. Korrigiert wird die Berechnung im ERP, nicht der Kopfbetrag von Hand.',
            ],
            codeExample: {
              label: 'CII D16B: TaxTotalAmount BT-110 gegen CalculatedAmount BT-117',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:ApplicableTradeTax>
    <ram:CalculatedAmount>190.00</ram:CalculatedAmount> <!-- BT-117 -->
    <ram:TypeCode>VAT</ram:TypeCode>
    <ram:BasisAmount>1000.00</ram:BasisAmount>          <!-- BT-116 -->
    <ram:CategoryCode>S</ram:CategoryCode>
    <ram:RateApplicablePercent>19</ram:RateApplicablePercent>
  </ram:ApplicableTradeTax>
  <ram:ApplicableTradeTax>
    <ram:CalculatedAmount>14.00</ram:CalculatedAmount>  <!-- BT-117 -->
    <ram:TypeCode>VAT</ram:TypeCode>
    <ram:BasisAmount>200.00</ram:BasisAmount>           <!-- BT-116 -->
    <ram:CategoryCode>S</ram:CategoryCode>
    <ram:RateApplicablePercent>7</ram:RateApplicablePercent>
  </ram:ApplicableTradeTax>
  <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    <ram:TaxTotalAmount currencyID="EUR">204.00</ram:TaxTotalAmount> <!-- BT-110 -->
  </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'Steuer je Kategorie aus BT-116 und Satz berechnen, nicht gerundete Positionssteuern addieren.',
              'Manuelle Korrekturen immer in der Aufschlüsselung und im Kopfbetrag gemeinsam vornehmen.',
              'Bei nur einer Kategorie muss BT-110 exakt dem einzigen BT-117 entsprechen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Rechenkette der Umsatzsteuer: von BT-116 über BT-117 zu BT-110',
          headers: ['Feld', 'Bedeutung', 'Berechnung'],
          rows: [
            ['BT-116', 'Bemessungsgrundlage je Kategorie', 'Summe der Nettobeträge dieser Kategorie'],
            ['BT-117', 'Steuerbetrag je Kategorie', 'BT-116 mal Steuersatz, auf Cent gerundet'],
            ['BT-110', 'Gesamtbetrag der USt.', 'Summe aller BT-117-Werte (BR-CO-14)'],
            ['BT-112', 'Bruttobetrag der Rechnung', 'BT-109 plus BT-110 (BR-CO-15)'],
          ],
        },
        howToTitle: 'BR-CO-14 in vier Schritten beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie die UBL- oder CII-XML-Datei. Die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'BT-110 und alle BT-117-Werte vergleichen',
            text: 'Prüfen Sie in der Fehlerliste und der Rechenprüfung, welcher BT-117-Wert in der Summe fehlt oder abweicht.',
          },
          {
            name: 'Steuerberechnung im ERP korrigieren',
            text: 'Stellen Sie sicher, dass jede Kategorie einen eigenen Aufschlüsselungsblock erhält und BT-110 als Summe der BT-117-Werte gebildet wird.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu als XML und prüfen Sie sie erneut im TabKlar-Prüfer, bis BR-CO-14 nicht mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-14',
        faqs: [
          {
            q: 'Muss eine Kategorie mit 0 Prozent USt. in die Aufschlüsselung?',
            a: 'Ja. Auch Reverse Charge, Steuerbefreiung oder Kleinunternehmer brauchen einen eigenen Block mit BT-116 und BT-117 gleich 0,00, damit die Summe zu BT-110 passt und der Grund erkennbar ist.',
          },
          {
            q: 'Darf BT-110 um einen Cent von der BT-117-Summe abweichen?',
            a: 'Nein. BR-CO-14 verlangt exakte Gleichheit. Ein Rundungsbetrag gehört nicht in BT-110, sondern gegebenenfalls als BT-114 zwischen Bruttobetrag und Zahlbetrag.',
          },
          {
            q: 'Was ist der Unterschied zwischen BR-CO-14 und BR-CO-15?',
            a: 'BR-CO-14 vergleicht BT-110 mit der Summe der Kategorie-Steuerbeträge BT-117. BR-CO-15 prüft danach, ob der Bruttobetrag BT-112 aus Netto BT-109 plus Gesamt-USt. BT-110 besteht.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'EN 16931 Regel BR-CO-14 – Gesamt-USt. BT-110 und Kategoriebeträge BT-117',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-14/',
            note: 'Regeldefinition: BT-110 muss der Summe aller BT-117-Werte entsprechen.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Umsatzsteueraufschlüsselung BG-23',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Deutsche Anwendung der EN-16931-Steueraufschlüsselung in UBL und CII.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix Error BR-CO-14: Total VAT BT-110 Must Equal the Sum of BT-117 Category Amounts',
        seoTitle: 'Fix BR-CO-14 Total VAT BT-110 Sum of BT-117 | TabKlar',
        metaDescription:
          'BR-CO-14 means the total VAT amount BT-110 does not match the sum of the VAT category tax amounts BT-117. Causes and correction in UBL and CII explained.',
        keywords: [
          'fix BR-CO-14 e-invoice error',
          'BT-110 total VAT amount sum BT-117',
          'UBL TaxTotal TaxAmount TaxSubtotal',
          'CII ApplicableTradeTax CalculatedAmount',
          'VAT breakdown 19 percent 7 percent XML',
        ],
        excerpt:
          'Two VAT rates, a forgotten category or a manual correction in the header only: why BT-110 and the BT-117 sum drift apart.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-CO-14 requires the total VAT amount (BT-110) to equal exactly the sum of all VAT category tax amounts (BT-117). With categories at 19 percent and 7 percent, for example, BT-110 must add both BT-117 values. A difference of even one cent, caused by a forgotten category or a manually overwritten header amount, triggers BR-CO-14 during EN 16931 validation.',
        sections: [
          {
            heading: 'Real-World Case: Bookshop With 19 Percent and 7 Percent VAT',
            paragraphs: [
              'A bookshop in Göttingen sells specialist books at the reduced 7 percent rate and stationery at 19 percent. The VAT breakdown shows 190.00 euro of VAT for the 19 percent category and 14.00 euro for the 7 percent category. As total VAT BT-110, however, the software exports only 190.00 euro because the second category was added later.',
              'Validation adds all BT-117 values (190.00 + 14.00 = 204.00) and compares the result with BT-110. Since 190.00 does not equal 204.00, it reports BR-CO-14. The same error occurs when a manual tax correction is applied only to the header amount and not to the breakdown.',
            ],
            codeExample: {
              label: 'UBL 2.1: BT-110 as the sum of all BT-117 values in the TaxSubtotal blocks',
              code: `<!-- Invalid: BR-CO-14, BT-110 forgets the 7 percent category -->
<cac:TaxTotal>
  <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount> <!-- BT-110 wrong -->
  <cac:TaxSubtotal>
    <cbc:TaxableAmount currencyID="EUR">1000.00</cbc:TaxableAmount> <!-- BT-116 -->
    <cbc:TaxAmount currencyID="EUR">190.00</cbc:TaxAmount>         <!-- BT-117 -->
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent></cac:TaxCategory>
  </cac:TaxSubtotal>
  <cac:TaxSubtotal>
    <cbc:TaxableAmount currencyID="EUR">200.00</cbc:TaxableAmount>  <!-- BT-116 -->
    <cbc:TaxAmount currencyID="EUR">14.00</cbc:TaxAmount>          <!-- BT-117 -->
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>7</cbc:Percent></cac:TaxCategory>
  </cac:TaxSubtotal>
</cac:TaxTotal>
<!-- Valid: BT-110 = 190.00 + 14.00 = 204.00 -->`,
            },
            bullets: [
              'Every VAT category with its own rate needs its own TaxSubtotal block with BT-116 and BT-117.',
              'BT-110 is never calculated independently; it is always the sum of the BT-117 values.',
              'Zero-percent categories such as reverse charge or small-business exemption also belong in the breakdown with BT-117 equal to 0.00.',
            ],
          },
          {
            heading: 'BR-CO-14 in CII and the One-Cent Rounding Difference',
            paragraphs: [
              'In CII, BT-110 is ram:TaxTotalAmount inside ram:ApplicableHeaderTradeSettlement, while each BT-117 is ram:CalculatedAmount in its own ram:ApplicableTradeTax block. Here too, the sum of all CalculatedAmount values must equal TaxTotalAmount exactly.',
              'A one-cent difference arises when the ERP rounds VAT per line and adds the results, while BT-117 is computed from the category taxable base (BT-116 times rate). Line tax and category tax then disagree, and one of the sums no longer matches BT-110. Fix the calculation in the ERP, not the header amount by hand.',
            ],
            codeExample: {
              label: 'CII D16B: TaxTotalAmount BT-110 against CalculatedAmount BT-117',
              code: `<ram:ApplicableHeaderTradeSettlement>
  <ram:ApplicableTradeTax>
    <ram:CalculatedAmount>190.00</ram:CalculatedAmount> <!-- BT-117 -->
    <ram:TypeCode>VAT</ram:TypeCode>
    <ram:BasisAmount>1000.00</ram:BasisAmount>          <!-- BT-116 -->
    <ram:CategoryCode>S</ram:CategoryCode>
    <ram:RateApplicablePercent>19</ram:RateApplicablePercent>
  </ram:ApplicableTradeTax>
  <ram:ApplicableTradeTax>
    <ram:CalculatedAmount>14.00</ram:CalculatedAmount>  <!-- BT-117 -->
    <ram:TypeCode>VAT</ram:TypeCode>
    <ram:BasisAmount>200.00</ram:BasisAmount>           <!-- BT-116 -->
    <ram:CategoryCode>S</ram:CategoryCode>
    <ram:RateApplicablePercent>7</ram:RateApplicablePercent>
  </ram:ApplicableTradeTax>
  <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    <ram:TaxTotalAmount currencyID="EUR">204.00</ram:TaxTotalAmount> <!-- BT-110 -->
  </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
</ram:ApplicableHeaderTradeSettlement>`,
            },
            bullets: [
              'Compute tax per category from BT-116 and rate instead of adding rounded line taxes.',
              'Apply manual corrections to the breakdown and the header amount together.',
              'With a single category, BT-110 must equal that one BT-117 value exactly.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'The VAT calculation chain: from BT-116 via BT-117 to BT-110',
          headers: ['Field', 'Meaning', 'Calculation'],
          rows: [
            ['BT-116', 'Taxable base per category', 'Sum of net amounts in that category'],
            ['BT-117', 'Tax amount per category', 'BT-116 times rate, rounded to cents'],
            ['BT-110', 'Total VAT amount', 'Sum of all BT-117 values (BR-CO-14)'],
            ['BT-112', 'Invoice total with VAT', 'BT-109 plus BT-110 (BR-CO-15)'],
          ],
        },
        howToTitle: 'Fix BR-CO-14 in Four Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and load the UBL or CII XML file. Validation runs locally in your browser, with no upload.',
          },
          {
            name: 'Compare BT-110 with every BT-117 value',
            text: 'Use the findings and the arithmetic check to see which BT-117 value is missing from the sum or differs.',
          },
          {
            name: 'Correct the tax calculation in the ERP',
            text: 'Make sure every category gets its own breakdown block and that BT-110 is formed as the sum of the BT-117 values.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again as XML and re-check it in the TabKlar validator until BR-CO-14 no longer appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-CO-14',
        faqs: [
          {
            q: 'Does a zero-percent VAT category belong in the breakdown?',
            a: 'Yes. Reverse charge, exemption or small-business cases need their own block with BT-116 and BT-117 equal to 0.00, so the sum matches BT-110 and the reason stays visible.',
          },
          {
            q: 'May BT-110 differ from the BT-117 sum by one cent?',
            a: 'No. BR-CO-14 requires exact equality. A rounding amount does not belong in BT-110; if needed, it goes in BT-114 between the invoice total and the amount due.',
          },
          {
            q: 'What is the difference between BR-CO-14 and BR-CO-15?',
            a: 'BR-CO-14 compares BT-110 with the sum of category tax amounts BT-117. BR-CO-15 then checks that the invoice total BT-112 consists of net BT-109 plus total VAT BT-110.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'EN 16931 Rule BR-CO-14 – Total VAT BT-110 and Category Amounts BT-117',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-14/',
            note: 'Rule definition: BT-110 must equal the sum of all BT-117 values.',
          },
          {
            title: 'Standard XRechnung 3.0.x – VAT Breakdown BG-23',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'German application of the EN 16931 VAT breakdown in UBL and CII.',
          },
        ],
      },
    },
  },
  // 5. BR-CO-16 amount due (BT-115) = BT-112 - BT-113 + BT-114
  {
    id: 'br-co-16-amount-due-mismatch',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-fehler-br-co-16-zahlbetrag-bt-115-anzahlung-beheben',
      'en-GB': 'fix-en16931-error-br-co-16-amount-due-bt-115-prepaid',
    },
    publishedIso: '2026-12-17',
    updatedIso: '2026-12-17',
    readingMinutes: 5,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally', 'stornorechnung-creditnote-381-xrechnung'],
    locales: {
      'de-DE': {
        title: 'Fehler BR-CO-16 beheben: Zahlbetrag BT-115 = Brutto BT-112 minus Anzahlung BT-113 plus Rundung BT-114',
        seoTitle: 'BR-CO-16 Zahlbetrag BT-115 Anzahlung BT-113 beheben | TabKlar',
        metaDescription:
          'BR-CO-16 bedeutet: Der fällige Zahlbetrag BT-115 ergibt sich nicht aus BT-112 minus Vorauszahlung BT-113 plus Rundungsbetrag BT-114. So korrigieren Sie ihn.',
        keywords: [
          'BR-CO-16 XRechnung Fehler',
          'BT-115 Zahlbetrag PayableAmount',
          'BT-113 Vorauszahlung Anzahlung XRechnung',
          'BT-114 Rundungsbetrag PayableRoundingAmount',
          'LegalMonetaryTotal PrepaidAmount UBL CII',
        ],
        excerpt:
          'Anzahlung geleistet, aber der volle Bruttobetrag als fällig exportiert: Warum BT-115 falsch wird und warum Skonto kein Rundungsbetrag ist.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Regel BR-CO-16 verlangt, dass der fällige Zahlbetrag (BT-115) exakt aus dem Bruttobetrag (BT-112) minus bereits geleisteten Vorauszahlungen (BT-113) plus einem eventuellen Rundungsbetrag (BT-114) berechnet wird. Wer eine Anzahlung in BT-113 einträgt, aber BT-115 unverändert auf dem vollen Brutto lässt, oder Skonto als Rundung verbucht, löst BR-CO-16 aus.',
        sections: [
          {
            heading: 'Praxisbeispiel: Schlussrechnung nach Anzahlung beim Küchenstudio',
            paragraphs: [
              'Das Küchenstudio Berger aus Dresden liefert eine Einbauküche für 11.900,00 Euro brutto. Der Kunde hat bei Auftragserteilung 3.000,00 Euro angezahlt. In der Schlussrechnung trägt das Programm die Anzahlung korrekt als Vorauszahlung BT-113 ein, lässt den Zahlbetrag BT-115 aber auf 11.900,00 Euro stehen, weil das Feld aus der Angebotsvorlage übernommen wurde.',
              'Die Prüfung rechnet 11.900,00 minus 3.000,00 plus 0,00 Rundung und erwartet BT-115 gleich 8.900,00 Euro. Weil 11.900,00 davon abweicht, meldet sie BR-CO-16 — zu Recht, denn der Kunde würde sonst die Anzahlung ein zweites Mal zahlen.',
            ],
            codeExample: {
              label: 'UBL 2.1 LegalMonetaryTotal: BT-112, BT-113, BT-114 und BT-115',
              code: `<!-- Fehler: BR-CO-16, Anzahlung nicht vom Zahlbetrag abgezogen -->
<cac:LegalMonetaryTotal>
  <cbc:TaxInclusiveAmount currencyID="EUR">11900.00</cbc:TaxInclusiveAmount> <!-- BT-112 -->
  <cbc:PrepaidAmount currencyID="EUR">3000.00</cbc:PrepaidAmount>            <!-- BT-113 -->
  <cbc:PayableAmount currencyID="EUR">11900.00</cbc:PayableAmount>           <!-- BT-115 falsch -->
</cac:LegalMonetaryTotal>

<!-- Korrekt: BT-115 = 11900.00 - 3000.00 + 0.00 = 8900.00 -->
<cac:LegalMonetaryTotal>
  <cbc:TaxInclusiveAmount currencyID="EUR">11900.00</cbc:TaxInclusiveAmount> <!-- BT-112 -->
  <cbc:PrepaidAmount currencyID="EUR">3000.00</cbc:PrepaidAmount>            <!-- BT-113 -->
  <cbc:PayableRoundingAmount currencyID="EUR">0.00</cbc:PayableRoundingAmount> <!-- BT-114 -->
  <cbc:PayableAmount currencyID="EUR">8900.00</cbc:PayableAmount>            <!-- BT-115 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'BT-113 enthält nur bereits gezahlte Beträge, zum Beispiel Anzahlungen, keine künftigen Raten.',
              'Ohne Vorauszahlung und Rundung muss BT-115 exakt BT-112 entsprechen.',
              'BT-114 ist ein kleiner Rundungsbetrag, typischerweise wenige Cent, kein Rabatt und kein Skonto.',
            ],
          },
          {
            heading: 'BR-CO-16 in CII und die Skonto-Verwechslung',
            paragraphs: [
              'In CII stehen die Werte in der ram:SpecifiedTradeSettlementHeaderMonetarySummation: ram:GrandTotalAmount ist BT-112, ram:TotalPrepaidAmount ist BT-113 und ram:DuePayableAmount ist BT-115. Dieselbe Formel gilt: DuePayableAmount gleich GrandTotalAmount minus TotalPrepaidAmount plus Rundungsbetrag.',
              'Ein häufiger Fehler ist, gewährtes Skonto als negativen Rundungsbetrag BT-114 abzuziehen. Skonto ist eine bedingte Zahlungsbedingung und gehört in der XRechnung als strukturierte Angabe in die Zahlungsbedingungen BT-20, nicht in die Summenrechnung. Der Zahlbetrag BT-115 bleibt der Betrag ohne Skontoabzug, solange die Bedingung nicht erfüllt ist.',
            ],
            codeExample: {
              label: 'CII D16B: GrandTotalAmount, TotalPrepaidAmount und DuePayableAmount',
              code: `<ram:SpecifiedTradeSettlementHeaderMonetarySummation>
  <ram:TaxBasisTotalAmount>10000.00</ram:TaxBasisTotalAmount>       <!-- BT-109 -->
  <ram:TaxTotalAmount currencyID="EUR">1900.00</ram:TaxTotalAmount> <!-- BT-110 -->
  <ram:GrandTotalAmount>11900.00</ram:GrandTotalAmount>             <!-- BT-112 -->
  <ram:TotalPrepaidAmount>3000.00</ram:TotalPrepaidAmount>          <!-- BT-113 -->
  <ram:DuePayableAmount>8900.00</ram:DuePayableAmount>              <!-- BT-115 -->
</ram:SpecifiedTradeSettlementHeaderMonetarySummation>
<!-- BR-CO-16: 8900.00 = 11900.00 - 3000.00 + 0.00 -->`,
            },
            bullets: [
              'Skonto gehört in BT-20, niemals als Abzug in BT-114 oder BT-115.',
              'Bei Gutschriften die Vorzeichen aller vier Beträge konsistent führen, damit die Formel aufgeht.',
              'Wird die Anzahlung erst nach Rechnungsstellung geleistet, gehört sie nicht in BT-113 dieser Rechnung.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die vier Beträge der BR-CO-16-Formel im Überblick',
          headers: ['Feld', 'Bedeutung', 'Vorzeichen in der Formel'],
          rows: [
            ['BT-112', 'Bruttobetrag inklusive USt.', 'Ausgangsbetrag'],
            ['BT-113', 'Bereits geleistete Vorauszahlungen', 'Wird abgezogen'],
            ['BT-114', 'Rundungsbetrag, wenige Cent', 'Wird addiert, kann negativ sein'],
            ['BT-115', 'Fälliger Zahlbetrag', 'Ergebnis: BT-112 − BT-113 + BT-114'],
          ],
        },
        howToTitle: 'BR-CO-16 in vier Schritten beheben',
        howToSteps: [
          {
            name: 'XML im TabKlar-Prüfer öffnen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie die UBL- oder CII-XML-Datei. Die Prüfung läuft lokal in Ihrem Browser, ohne Upload.',
          },
          {
            name: 'BT-112 bis BT-115 in der Rechenprüfung vergleichen',
            text: 'Prüfen Sie, ob Anzahlung BT-113 oder Rundung BT-114 eingetragen sind und welcher Zahlbetrag BT-115 sich daraus ergeben muss.',
          },
          {
            name: 'Summenlogik im ERP korrigieren',
            text: 'Stellen Sie sicher, dass BT-115 immer als BT-112 minus BT-113 plus BT-114 berechnet und Skonto nur in BT-20 angegeben wird.',
          },
          {
            name: 'Neu exportieren und erneut prüfen',
            text: 'Exportieren Sie die Rechnung neu als XML und prüfen Sie sie erneut im TabKlar-Prüfer, bis BR-CO-16 nicht mehr erscheint.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-CO-16',
        faqs: [
          {
            q: 'Darf ich Skonto vom Zahlbetrag BT-115 abziehen?',
            a: 'Nein. Skonto ist eine bedingte Zahlungsbedingung in BT-20. BT-115 bleibt der volle fällige Betrag; der Abzug erfolgt erst bei Zahlung innerhalb der Skontofrist.',
          },
          {
            q: 'Was trage ich ein, wenn keine Anzahlung geleistet wurde?',
            a: 'Dann entfallen BT-113 und BT-114 oder stehen auf 0,00, und BT-115 muss exakt dem Bruttobetrag BT-112 entsprechen.',
          },
          {
            q: 'Wie groß darf der Rundungsbetrag BT-114 sein?',
            a: 'Er ist für Cent-Rundungen gedacht, typischerweise wenige Cent. Größere Differenzen deuten auf einen Rechenfehler in Positionen oder Steuer hin und gehören nicht in BT-114 versteckt.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          {
            title: 'EN 16931 Regel BR-CO-16 – Zahlbetrag BT-115 aus BT-112, BT-113 und BT-114',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-16/',
            note: 'Regeldefinition: BT-115 gleich BT-112 minus BT-113 plus BT-114.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Summen und Zahlungsbedingungen BT-20',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Deutsche Anwendung inklusive strukturierter Skonto-Angabe in BT-20 statt in den Summen.',
          },
        ],
      },
      'en-GB': {
        title: 'Fix Error BR-CO-16: Amount Due BT-115 = Total BT-112 Minus Prepaid BT-113 Plus Rounding BT-114',
        seoTitle: 'Fix BR-CO-16 Amount Due BT-115 Prepaid BT-113 | TabKlar',
        metaDescription:
          'BR-CO-16 means the amount due BT-115 does not follow from BT-112 minus prepaid amount BT-113 plus rounding amount BT-114. Here is how to correct it.',
        keywords: [
          'fix BR-CO-16 e-invoice error',
          'BT-115 amount due PayableAmount',
          'BT-113 prepaid amount deposit XRechnung',
          'BT-114 rounding amount PayableRoundingAmount',
          'LegalMonetaryTotal PrepaidAmount UBL CII',
        ],
        excerpt:
          'Deposit already paid but the full gross amount exported as due: why BT-115 goes wrong and why early-payment discount is not a rounding amount.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-CO-16 requires the amount due for payment (BT-115) to be calculated exactly as the invoice total with VAT (BT-112) minus prepaid amounts already paid (BT-113) plus any rounding amount (BT-114). Entering a deposit in BT-113 while leaving BT-115 at the full gross total, or booking an early-payment discount as rounding, triggers BR-CO-16.',
        sections: [
          {
            heading: 'Real-World Case: Final Invoice After a Deposit at a Kitchen Studio',
            paragraphs: [
              'A kitchen studio in Dresden supplies a fitted kitchen for 11,900.00 euro including VAT. The customer paid a 3,000.00 euro deposit when placing the order. In the final invoice the software correctly records the deposit as prepaid amount BT-113, but leaves the amount due BT-115 at 11,900.00 euro because the field was carried over from the quotation template.',
              'Validation computes 11,900.00 minus 3,000.00 plus 0.00 rounding and expects BT-115 to equal 8,900.00 euro. Since 11,900.00 differs, it reports BR-CO-16, correctly, because the customer would otherwise pay the deposit a second time.',
            ],
            codeExample: {
              label: 'UBL 2.1 LegalMonetaryTotal: BT-112, BT-113, BT-114 and BT-115',
              code: `<!-- Invalid: BR-CO-16, deposit not deducted from amount due -->
<cac:LegalMonetaryTotal>
  <cbc:TaxInclusiveAmount currencyID="EUR">11900.00</cbc:TaxInclusiveAmount> <!-- BT-112 -->
  <cbc:PrepaidAmount currencyID="EUR">3000.00</cbc:PrepaidAmount>            <!-- BT-113 -->
  <cbc:PayableAmount currencyID="EUR">11900.00</cbc:PayableAmount>           <!-- BT-115 wrong -->
</cac:LegalMonetaryTotal>

<!-- Valid: BT-115 = 11900.00 - 3000.00 + 0.00 = 8900.00 -->
<cac:LegalMonetaryTotal>
  <cbc:TaxInclusiveAmount currencyID="EUR">11900.00</cbc:TaxInclusiveAmount> <!-- BT-112 -->
  <cbc:PrepaidAmount currencyID="EUR">3000.00</cbc:PrepaidAmount>            <!-- BT-113 -->
  <cbc:PayableRoundingAmount currencyID="EUR">0.00</cbc:PayableRoundingAmount> <!-- BT-114 -->
  <cbc:PayableAmount currencyID="EUR">8900.00</cbc:PayableAmount>            <!-- BT-115 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'BT-113 contains only amounts already paid, such as deposits, never future instalments.',
              'Without prepayment and rounding, BT-115 must equal BT-112 exactly.',
              'BT-114 is a small rounding amount, typically a few cents, not a discount and not Skonto.',
            ],
          },
          {
            heading: 'BR-CO-16 in CII and the Early-Payment Discount Mix-Up',
            paragraphs: [
              'In CII the values sit in ram:SpecifiedTradeSettlementHeaderMonetarySummation: ram:GrandTotalAmount is BT-112, ram:TotalPrepaidAmount is BT-113 and ram:DuePayableAmount is BT-115. The same formula applies: DuePayableAmount equals GrandTotalAmount minus TotalPrepaidAmount plus the rounding amount.',
              'A common mistake is deducting an early-payment discount (Skonto) as a negative rounding amount BT-114. Skonto is a conditional payment term and belongs in XRechnung as a structured entry in payment terms BT-20, not in the totals. The amount due BT-115 stays the amount without the discount until the condition is met.',
            ],
            codeExample: {
              label: 'CII D16B: GrandTotalAmount, TotalPrepaidAmount and DuePayableAmount',
              code: `<ram:SpecifiedTradeSettlementHeaderMonetarySummation>
  <ram:TaxBasisTotalAmount>10000.00</ram:TaxBasisTotalAmount>       <!-- BT-109 -->
  <ram:TaxTotalAmount currencyID="EUR">1900.00</ram:TaxTotalAmount> <!-- BT-110 -->
  <ram:GrandTotalAmount>11900.00</ram:GrandTotalAmount>             <!-- BT-112 -->
  <ram:TotalPrepaidAmount>3000.00</ram:TotalPrepaidAmount>          <!-- BT-113 -->
  <ram:DuePayableAmount>8900.00</ram:DuePayableAmount>              <!-- BT-115 -->
</ram:SpecifiedTradeSettlementHeaderMonetarySummation>
<!-- BR-CO-16: 8900.00 = 11900.00 - 3000.00 + 0.00 -->`,
            },
            bullets: [
              'Skonto belongs in BT-20, never as a deduction in BT-114 or BT-115.',
              'On credit notes, keep the signs of all four amounts consistent so the formula balances.',
              'A deposit paid only after the invoice was issued does not belong in BT-113 of that invoice.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'The four amounts in the BR-CO-16 formula at a glance',
          headers: ['Field', 'Meaning', 'Sign in the formula'],
          rows: [
            ['BT-112', 'Invoice total including VAT', 'Starting amount'],
            ['BT-113', 'Prepaid amounts already paid', 'Subtracted'],
            ['BT-114', 'Rounding amount, a few cents', 'Added, may be negative'],
            ['BT-115', 'Amount due for payment', 'Result: BT-112 − BT-113 + BT-114'],
          ],
        },
        howToTitle: 'Fix BR-CO-16 in Four Steps',
        howToSteps: [
          {
            name: 'Open the XML in the TabKlar validator',
            text: 'Go to /en/tool/e-invoice-validator and load the UBL or CII XML file. Validation runs locally in your browser, with no upload.',
          },
          {
            name: 'Compare BT-112 to BT-115 in the arithmetic check',
            text: 'See whether prepaid amount BT-113 or rounding BT-114 are present and which amount due BT-115 must result from them.',
          },
          {
            name: 'Correct the totals logic in the ERP',
            text: 'Make sure BT-115 is always calculated as BT-112 minus BT-113 plus BT-114, and that Skonto is stated only in BT-20.',
          },
          {
            name: 'Re-export and validate again',
            text: 'Export the invoice again as XML and re-check it in the TabKlar validator until BR-CO-16 no longer appears.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-CO-16',
        faqs: [
          {
            q: 'May I deduct an early-payment discount from the amount due BT-115?',
            a: 'No. Skonto is a conditional payment term in BT-20. BT-115 remains the full amount due; the deduction happens only when payment is made within the discount period.',
          },
          {
            q: 'What do I enter when no deposit was paid?',
            a: 'Then BT-113 and BT-114 are omitted or set to 0.00, and BT-115 must equal the invoice total BT-112 exactly.',
          },
          {
            q: 'How large may the rounding amount BT-114 be?',
            a: 'It is meant for cent rounding, typically a few cents. Larger differences point to a calculation error in lines or tax and should not be hidden in BT-114.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'EN 16931 Rule BR-CO-16 – Amount Due BT-115 from BT-112, BT-113 and BT-114',
            source: 'OpenPeppol AISBL',
            year: '2026',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/rules/en16931/BR-CO-16/',
            note: 'Rule definition: BT-115 equals BT-112 minus BT-113 plus BT-114.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Totals and Payment Terms BT-20',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'German application, including structured Skonto in BT-20 rather than in the totals.',
          },
        ],
      },
    },
  },
];
