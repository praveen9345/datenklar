import type { GuideArticle } from './articles';

export const KEYWORD_GUIDE_VIEWER_ARTICLES: readonly GuideArticle[] = [
  {
    id: 'xrechnung-oeffnen-anzeigen',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-oeffnen-und-anzeigen-xml-lesbar-machen',
      'en-GB': 'open-and-view-xrechnung-xml-readable',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 4,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'ubl-vs-cii-xrechnung-erp-datev', 'security-zugferd-pdf-xxe-triage'],
    locales: {
      'de-DE': {
        title: 'XRechnung öffnen und anzeigen: So machen Sie die XML-Datei lesbar',
        seoTitle: 'XRechnung öffnen & anzeigen: XML lesbar | TabKlar',
        metaDescription:
          'XRechnung-XML öffnen und lesbar anzeigen: ELSTER-Viewer, Browser oder lokale Vorschau der Kernfelder im TabKlar-Prüfer – ohne Upload, ehrlich erklärt.',
        keywords: ['XRechnung öffnen', 'XRechnung anzeigen Viewer', 'XML Rechnung lesbar machen', 'ELSTER E-Rechnung Viewer', 'XRechnung XML Vorschau ohne Upload'],
        excerpt: 'Eine XRechnung ist keine PDF-Seite, sondern strukturierte XML. Welche Wege sie lesbar machen – und was die lokale TabKlar-Vorschau kann und nicht kann.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Eine XRechnung ist kein PDF: Die XML enthält Daten als Elemente, aber kein Layout. Lesbar wird sie über den offiziellen ELSTER-Viewer, roh im Browser oder als Kernfeld-Vorschau im Ergebnis der lokalen TabKlar-Prüfung. TabKlar ist kein eigenständiger Viewer und kein Druckprogramm: Nach der Prüfung ohne Upload zeigt das Ergebnis die wichtigsten Felder, ersetzt aber keine vollständige Visualisierung oder einen Ausdruck.',
        sections: [
          {
            heading: 'Warum die XML-Datei für Menschen kaum lesbar ist',
            paragraphs: [
              'Per Doppelklick geöffnet, zeigt eine XRechnung meist nur spitze Klammern. Kein Fehler: UBL- und CII-XML beschreiben jeden Wert mit einem Elementnamen — Rechnungsnummer, Verkäufer, Steuersatz, Zahlbetrag. Für Buchhaltungsprogramme ideal, weil jedes Feld eindeutig ist. Menschen fehlt dagegen Briefkopf, Tabelle und Summenzeile an fester Stelle.',
              'Kürzel wie cac, cbc oder ram kennzeichnen nur die Syntax. Werte stehen zwischen den Elementen, sind per Suche findbar, erschließen sich aber erst im Zusammenhang. Bearbeiten Sie die Datei zum Lesen nicht: Ein gespeichertes Leerzeichen oder eine geänderte Codierung kann sie unbrauchbar machen. Original unverändert archivieren, nur Kopie oder Vorschau lesen.',
            ],
            codeExample: {
              label: 'Ausschnitt roher UBL-XML',
              code: `<cbc:ID>RE-2026-1042</cbc:ID>                         <!-- BT-1 Rechnungsnummer -->
<cbc:IssueDate>2026-12-18</cbc:IssueDate>             <!-- BT-2 Rechnungsdatum -->
<cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>  <!-- BT-115 Zahlbetrag -->`,
            },
            bullets: [
              'XML ist ein Datenformat, kein Seitenlayout — es gibt nichts zu „blättern“.',
              'UBL und CII enthalten dieselben EN-16931-Felder, nur mit anderen Elementnamen.',
              'Original nie zum Lesen öffnen und speichern; immer unverändert archivieren.',
            ],
          },
          {
            heading: 'Die Wege zur lesbaren Anzeige im Vergleich',
            paragraphs: [
              'Der offizielle ELSTER-Viewer der Finanzverwaltung visualisiert die E-Rechnung als lesbares Dokument — geeignet für vollständige Darstellung oder Ausdruck. Prüfen Sie vorher, wie die Datei dort verarbeitet wird und ob das für vertrauliche Daten zulässig ist: Ein Viewer, der die Datei entgegennimmt, ist keine rein lokale Anzeige.',
              'Im Browser oder Texteditor öffnen Sie die XML lokal ohne Konto, sehen die Elementstruktur und suchen gezielt nach Rechnungsnummer oder Zahlbetrag. Für einen schnellen Blick reicht das, geprüft ist es nicht: Feldzuordnung müssen Sie selbst erkennen, Summen werden nicht nachgerechnet. Nur vertrauenswürdige Dateien öffnen, keine Makros oder externen Inhalte aktivieren.',
              'Dritter Weg: die Vorschau im TabKlar-Prüfer. Prüfung lokal im Browser ohne Upload, im Ergebnis erscheinen Kernfelder wie Parteien, Rechnungsnummer, Datum und Beträge lesbar neben den Prüfergebnissen. Ehrlich: eine Ergebnisvorschau nach Validierung, kein eigenständiger Viewer — keine seitengetreue Darstellung, kein Druck-/PDF-Export, keine Bearbeitung. Für Belegausdrucke ELSTER oder das eigene ERP nutzen.',
            ],
          },
          {
            heading: 'ZUGFeRD: Das PDF-Bild ist nicht die XML',
            paragraphs: [
              'Bei ZUGFeRD/Factur-X zeigt das PDF ein lesbares Bild und enthält zusätzlich die XML. Beide Teile können auseinanderlaufen, etwa bei älterer PDF-Vorlage oder nur sichtbar korrigiertem Betrag. Maßgeblich für die Verarbeitung ist die eingebettete XML, nicht die PDF-Seite.',
              'Vergleichen Sie Kernwerte beider Teile: Nummer, Gesamtbetrag, Steuer, IBAN im Bild gegen die XML-Felder. TabKlar extrahiert und prüft die XML lokal; die Vorschau zeigt deren Felder, prüft aber nicht die Übereinstimmung mit dem PDF-Bild. Bei Abweichungen Aussteller kontaktieren statt sichtbar zu zahlen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Wege, eine XRechnung lesbar zu machen',
          headers: ['Weg', 'Was Sie sehen', 'Upload / Grenze'],
          rows: [
            ['ELSTER-Viewer', 'Vollständige lesbare Darstellung, Ausdruck möglich', 'Datei wird dem Dienst übergeben — Verarbeitung vorher prüfen'],
            ['Browser / Texteditor', 'Rohe XML-Elemente, per Suche durchsuchbar', 'Lokal, aber keine Interpretation und keine Summenprüfung'],
            ['TabKlar-Prüfergebnis', 'Vorschau der Kernfelder neben den Prüfergebnissen', 'Lokal ohne Upload — kein eigenständiger Viewer, kein Druck'],
            ['ERP / Buchhaltung', 'Rechnung im gewohnten Programm mit Buchungslogik', 'Nur, wenn die Software E-Rechnungen einlesen kann'],
          ],
        },
        howToTitle: 'XRechnung sicher öffnen und lesbar prüfen – ohne Upload',
        howToSteps: [
          { name: 'Original unverändert ablegen', text: 'Speichern Sie die erhaltene XML- oder ZUGFeRD-Datei unverändert im Rechnungseingang und arbeiten Sie nur mit Kopie oder Vorschau.' },
          { name: 'Datei im TabKlar-Prüfer wählen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die Datei; Prüfung und Vorschau laufen lokal im Browser, ohne Upload.' },
          { name: 'Kernfelder und Prüfergebnis lesen', text: 'Lesen Sie Parteien, Rechnungsnummer, Datum und Beträge in der Vorschau und kontrollieren Sie, ob die Prüfung Fehler meldet.' },
          { name: 'Bei ZUGFeRD Bild und XML vergleichen', text: 'Stimmen Rechnungsnummer, Gesamtbetrag, Steuer und IBAN im PDF-Bild mit den XML-Feldern überein? Sonst Aussteller kontaktieren.' },
          { name: 'Für Ausdruck ELSTER oder ERP nutzen', text: 'Brauchen Sie eine vollständige Darstellung oder einen Ausdruck, nutzen Sie den ELSTER-Viewer oder Ihr Buchhaltungsprogramm.' },
        ],
        faqHeading: 'Häufige Fragen zum Öffnen einer XRechnung',
        faqs: [
          { q: 'Kann ich eine XRechnung einfach ausdrucken?', a: 'Die XML selbst hat kein Drucklayout. Für einen lesbaren Ausdruck nutzen Sie den ELSTER-Viewer oder Ihr ERP-/Buchhaltungsprogramm. TabKlar bietet bewusst keinen Druck- oder PDF-Export, sondern nur die Kernfeld-Vorschau im Prüfergebnis.' },
          { q: 'Warum öffnet sich die XML in Excel oder Word als Zeichensalat?', a: 'Excel und Word sind keine E-Rechnungs-Viewer, zeigen die Elemente unstrukturiert und können die Datei beim Speichern verändern. Öffnen Sie sie im Browser, in einem Viewer oder über die lokale TabKlar-Prüfung.' },
          { q: 'Bedeutet eine lesbare Vorschau, dass die Rechnung gültig ist?', a: 'Nein. Die Vorschau zeigt nur die enthaltenen Kernfelder. Ob die Rechnung den EN-16931- und XRechnung-Regeln genügt, sagt das Prüfergebnis daneben — die sachliche Richtigkeit prüfen Sie selbst.' },
        ],
        referencesHeading: 'Offizielle Grundlagen',
        references: [
          { title: 'Standard XRechnung 3.0.x – deutsche CIUS zur EN 16931', source: 'KoSIT – Koordinierungsstelle für IT-Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Spezifikation der strukturierten XML-Rechnung in UBL und CII.' },
          { title: 'Peppol BIS Billing 3.0 – semantisches Rechnungsmodell', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Definition der Kernfelder BT-1, BT-2 und BT-115.' },
        ],
      },
      'en-GB': {
        title: 'Open and View an XRechnung: How to Make the XML File Readable',
        seoTitle: 'Open & View XRechnung: Make XML Readable | TabKlar',
        metaDescription:
          'Open an XRechnung XML and view it readably: ELSTER viewer, browser, or local key-field preview in the TabKlar validator – no upload, honestly explained.',
        keywords: ['open XRechnung XML', 'view XRechnung viewer', 'make XML invoice readable', 'ELSTER e-invoice viewer', 'XRechnung XML preview no upload'],
        excerpt: 'An XRechnung is structured XML, not a PDF page: ways to read it, and TabKlar preview limits.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'An XRechnung is not a PDF: the XML holds data as elements, with no layout. It becomes readable via the official ELSTER viewer, raw in a browser, or as a key-field preview in the local TabKlar check result. TabKlar is no standalone viewer and no printing tool: after the no-upload check it shows the key fields, but replaces neither a full visualisation nor a printed record copy.',
        sections: [
          {
            heading: 'Why the XML File Is Barely Readable for Humans',
            paragraphs: [
              'Double-clicked, an XRechnung usually shows only angle brackets. No error: UBL and CII XML label every value — invoice number, seller, tax rate, amount due. Ideal for accounting software, as each field is unambiguous. Humans miss letterhead, table and a totals line in a fixed place.',
              'Prefixes such as cac, cbc or ram only mark the syntax. Values sit between elements, findable by search but meaningful only in context. Never edit the file just to read it: one saved space or changed encoding can break it. Archive the original unchanged; read a copy or preview.',
            ],
            codeExample: {
              label: 'Snippet of raw UBL XML',
              code: `<cbc:ID>RE-2026-1042</cbc:ID>                         <!-- BT-1 invoice number -->
<cbc:IssueDate>2026-12-18</cbc:IssueDate>             <!-- BT-2 issue date -->
<cbc:PayableAmount currencyID="EUR">1190.00</cbc:PayableAmount>  <!-- BT-115 amount due -->`,
            },
            bullets: [
              'XML is data, not a page layout.',
              'UBL and CII: same EN 16931 fields, different element names.',
              'Never save the original just to read it.',
            ],
          },
          {
            heading: 'The Ways to a Readable View, Compared',
            paragraphs: [
              'The official ELSTER viewer of the German tax administration renders the e-invoice readably — right for a complete view or printout. Check first how the file is processed there and whether that suits confidential data: a viewer receiving the file is not a purely local display.',
              'In a browser or text editor you open the XML locally, no account needed, and search for invoice number or amount due. Fine for a quick look, but unchecked: you must map values to fields yourself, totals are not recalculated. Open only trusted files; enable no macros or external content.',
              'Third route: the TabKlar validator preview. The check runs locally with no upload; the result shows key fields — parties, number, date, amounts — next to the findings. Honestly, a post-validation preview, not a standalone viewer: no page-true rendering, no print/PDF export, no editing. For record copies use ELSTER or your ERP.',
            ],
          },
          {
            heading: 'ZUGFeRD: The PDF Image Is Not the XML',
            paragraphs: [
              'With ZUGFeRD/Factur-X the PDF shows a readable image and contains the XML. Both parts can diverge — older PDF template, or an amount corrected only visibly. Machine processing follows the embedded XML, not the PDF page.',
              'Compare key values of both parts: number, total, tax, IBAN in the image against the XML fields. TabKlar extracts and validates the XML locally; its preview does not check the PDF image matches. If they differ, ask the issuer — do not just pay the visible amount.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Ways to make an XRechnung readable',
          headers: ['Route', 'What you see', 'Upload / limit'],
          rows: [
            ['ELSTER viewer', 'Full rendering, printout possible', 'File goes to the service — check processing'],
            ['Browser / text editor', 'Raw XML elements, searchable', 'Local, no interpretation or totals check'],
            ['TabKlar check result', 'Key-field preview beside findings', 'Local, no upload — no viewer, no print'],
            ['ERP / accounting', 'Invoice in your software, with posting logic', 'Only if it imports e-invoices'],
          ],
        },
        howToTitle: 'Open an XRechnung Safely, With No Upload',
        howToSteps: [
          { name: 'Store the original unchanged', text: 'Save the XML/ZUGFeRD file unchanged; work with a copy or preview.' },
          { name: 'Select the file in the TabKlar validator', text: 'Open /en/tool/e-invoice-validator, select the file — check and preview run locally, no upload.' },
          { name: 'Read key fields and result', text: 'Read parties, number, date and amounts; check for validation errors.' },
          { name: 'With ZUGFeRD, compare image and XML', text: 'Do number, total, tax and IBAN in the image match the XML? If not, ask the issuer.' },
          { name: 'Use ELSTER or your ERP for a printout', text: 'For a full rendering or printout, use ELSTER or your accounting software.' },
        ],
        faqHeading: 'FAQs on Opening an XRechnung',
        faqs: [
          { q: 'Can I simply print an XRechnung?', a: 'XML has no print layout — use ELSTER or your ERP for printouts. TabKlar offers no print/PDF export, only the preview.' },
          { q: 'Why does the XML open as gibberish in Excel or Word?', a: 'Excel/Word are no e-invoice viewers and can alter the file when saving. Use a browser, viewer or TabKlar instead.' },
          { q: 'Does a readable preview mean the invoice is valid?', a: 'No — it shows key fields only. Rule compliance is in the check result; factual correctness is yours to verify.' },
        ],
        referencesHeading: 'Official Sources',
        references: [
          { title: 'XRechnung 3.0.x standard – German CIUS of EN 16931', source: 'KoSIT – Coordination Office for IT Standards', year: '2026', url: 'https://xeinkauf.de/xrechnung/', note: 'Structured XML invoice in UBL and CII.' },
          { title: 'Peppol BIS Billing 3.0 – semantic invoice model', source: 'OpenPeppol AISBL', year: '2026', url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/', note: 'Definition of key fields BT-1, BT-2 and BT-115.' },
        ],
      },
    },
  },
];

export const KEYWORD_GUIDE_VIEWER = KEYWORD_GUIDE_VIEWER_ARTICLES;
