import type { GuideArticle } from './articles';

// Weekly deep-research article, 25 Dec 2026: from 1 Jan 2027 the first
// issuing wave (>800k) reaches recipients; archiving the structured XML
// for 8 years (GoBD 14 Jul 2025, § 14b UStG) is the recipient-side gap.
export const WEEKLY_ARTICLE_20261225: readonly GuideArticle[] = [
  {
    id: 'eingangs-e-rechnung-archivieren-gobd-2027',
    category: 'einvoice',
    slugs: {
      'de-DE': 'eingangs-e-rechnung-archivieren-gobd-8-jahre-xml',
      'en-GB': 'archive-incoming-e-invoices-germany-gobd-8-years-xml',
    },
    publishedIso: '2026-12-25',
    updatedIso: '2026-12-25',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT10M',
    relatedIds: ['batch-check-received-einvoices-gdpr', 'zugferd-pdf-pruefen', 'check-xrechnung-locally', 'einvoice-master-data-iban-vat'],
    locales: {
      'de-DE': {
        title: 'Eingangs-E-Rechnung ab Januar 2027 archivieren: Die XML bleibt 8 Jahre, der Ausdruck reicht nicht',
        seoTitle: 'E-Rechnung archivieren GoBD: 8 Jahre XML | TabKlar',
        metaDescription:
          'Ab 1.1.2027 kommen mehr E-Rechnungen an: strukturierte XML 8 Jahre unverändert aufbewahren (§ 14b UStG, GoBD), Ausdruck reicht nicht. Checkliste inkl. DATEV.',
        keywords: ['E-Rechnung archivieren GoBD', 'Eingangsrechnung E-Rechnung Aufbewahrung 8 Jahre', 'ZUGFeRD PDF oder XML aufbewahren', 'XRechnung archivieren Ausdruck reicht nicht', 'DATEV E-Rechnungspostfach Archiv Belege online'],
        excerpt: 'Versenden ist ab Januar 2027 die Pflicht der Großen — Archivieren ist ab dem ersten Eingang die Pflicht aller. Wer nur ausdruckt oder das PDF-Bild ablegt, löscht genau den Teil, der zählt.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Jede ein- und ausgehende Rechnung ist acht Jahre aufzubewahren (§ 14b Abs. 1 UStG; Frist ab Schluss des Kalenderjahres der Ausstellung, eine Rechnung aus 2027 also bis Ende 2035). Bei einer E-Rechnung muss zumindest der strukturierte Teil — die XML der XRechnung bzw. die eingebettete XML der ZUGFeRD-Datei — unversehrt in seiner ursprünglichen Form vorliegen (BMF-FAQ Frage 13; BMF-Schreiben 15.10.2025, Rn. 60). Ein Ausdruck, ein Screenshot oder ein in TIFF/Bild umgewandeltes PDF ersetzt die XML nicht; die GoBD (Fassung 14.7.2025, Rz. 118/119/131) verlangen inhaltliche, nicht bildliche Übereinstimmung und verbieten, die XML durch Formatumwandlung zu löschen. Das PDF-Bild einer ZUGFeRD-Rechnung müssen Sie nur zusätzlich behalten, wenn es steuerlich bedeutsame Zusatz- oder Abweichungsinformationen enthält, etwa Buchungsvermerke. Praktisch heißt das ab Januar 2027: Originaldatei unverändert ablegen, lokal validieren, Prüfbericht dazu, erst dann buchen und zahlen.',
        sections: [
          {
            heading: 'Warum das Thema genau jetzt kommt: Die Empfänger-Welle ab 1. Januar 2027',
            paragraphs: [
              'Empfangen müssen inländische Unternehmen E-Rechnungen schon seit 1. Januar 2025, ein E-Mail-Postfach genügt dafür (BMF-Schreiben 15.10.2024, Rn. 40). Was sich am 1. Januar 2027 ändert, ist die Menge: Unternehmen mit mehr als 800.000 € Gesamtumsatz 2026 müssen für inländische B2B-Leistungen E-Rechnungen ausstellen, ab 2028 fast alle. Für Empfänger — auch kleine Betriebe und Kleinunternehmer, die selbst noch PDF senden dürfen — heißt das: Ab Januar landen deutlich mehr reine XML-Dateien und hybride ZUGFeRD-PDFs im Postfach, neben Papier und PDF für Leistungen aus 2025/2026, die nach der BMF-Erleichterung vom 3. Dezember 2026 noch bis 30. Juni 2027 als sonstige Rechnung eintreffen dürfen.',
              'Genau diese Mischung ist die Fehlerquelle. Ein Ordner „Rechnungen 2027“ mit Ausdrucken und weitergeleiteten PDFs sieht geordnet aus, ist aber für E-Rechnungen kein Archiv: Die umsatzsteuerlichen Pflichtangaben müssen im strukturierten Teil stehen, und nur aus der XML lässt sich die Vorsteuer sauber ziehen. Wer die XML wegwirft, behält das Bild der Rechnung und verliert die Rechnung.',
            ],
            bullets: [
              'Empfangspflicht: seit 1.1.2025 für alle inländischen Unternehmen, E-Mail-Postfach genügt.',
              'Ab 1.1.2027: Versandpflicht für Aussteller über 800.000 € Gesamtumsatz 2026 — mehr XML im Eingang aller.',
              'Bis 30.6.2027: sonstige Rechnungen (Papier/PDF) für Leistungen 2025/2026 noch möglich — Formate im Eingang mischen sich.',
              'Aufbewahrung: 8 Jahre ab Jahresende der Ausstellung (§ 14b UStG; Buchungsbelege ebenso § 147 Abs. 3 AO, Bücher/Jahresabschlüsse 10 Jahre).',
            ],
          },
          {
            heading: 'Was genau ins Archiv gehört: XML immer, PDF-Bild nur bei Mehrwert',
            paragraphs: [
              'Die GoBD-Änderung vom 14. Juli 2025 hat das ausdrücklich klargestellt, weil die E-Rechnungspflicht es nötig machte: Bei E-Rechnungen genügt die Aufbewahrung des strukturierten Teils, wenn die übrigen GoBD-Anforderungen erfüllt sind (Rz. 119). Eingehende Rechnungen sind in dem Format aufzubewahren, in dem sie empfangen wurden (Rz. 131). Für empfangene strukturierte Datensätze genügt inhaltliche statt bildlicher Übereinstimmung (Rz. 118) — und das Beispiel in Rz. 125 sagt klar, dass der strukturierte Teil nicht durch eine Formatumwandlung, etwa in TIFF, gelöscht werden darf.',
              'Für ZUGFeRD folgt daraus eine einfache Regel mit einer Ausnahme: Die eingebettete XML ist der maßgebliche Teil und bleibt; das sichtbare PDF müssen Sie nur dann zusätzlich aufbewahren, wenn es zusätzliche oder abweichende steuerlich bedeutsame Informationen enthält, zum Beispiel Buchungsvermerke oder eine qualifizierte elektronische Signatur (Rz. 119/131). Weil Sie das beim Eingang selten sicher wissen, ist die sichere Praxis für kleine Betriebe: die komplette ZUGFeRD-Datei unverändert behalten. Das kostet Speicherplatz, aber keine Prüfung. Umgekehrt ist die gefährliche Praxis: PDF ausdrucken, XML-Anhang löschen, E-Mail aufräumen.',
              'Eine Erleichterung sollten Sie kennen, aber nicht überdehnen: Allein die Speicherung außerhalb eines GoBD-konformen Systems ist umsatzsteuerlich regelmäßig kein Verstoß gegen § 14b UStG, solange die XML unversehrt in ursprünglicher Form vorliegt (BMF-FAQ Frage 13; BMF 15.10.2025, Rn. 60). Für andere als umsatzsteuerliche Zwecke verweist das BMF aber auf die GoBD (Rn. 61) — Unveränderbarkeit, Ordnung, Auffindbarkeit, maschinelle Auswertbarkeit und eine kurze Verfahrensdokumentation bleiben der Maßstab der Betriebsprüfung. Ein normaler E-Mail-Ordner oder ein beschreibbares Netzlaufwerk erfüllt das von Haus aus regelmäßig nicht.',
            ],
            codeExample: {
              label: 'Was von jeder Eingangsrechnung bleiben muss',
              code: `XRechnung:   rechnung.xml          -> Original-XML 8 Jahre, unveraendert
ZUGFeRD:     rechnung.pdf          -> Datei unveraendert behalten
               └─ factur-x.xml     -> dieser Teil zaehlt; PDF-Bild nur
                                      bei Zusatzinfo (z. B. Buchungsvermerk)
Nur PDF/Papier (sonstige Rechnung) -> diese Datei bzw. das Papier selbst
Ausdruck/Screenshot/TIFF der XML   -> ersetzt die XML NICHT`,
            },
          },
          {
            heading: 'Prüfen vor dem Ablegen: Gültig heißt nicht automatisch zahlbar',
            paragraphs: [
              'Archivieren ohne Prüfen konserviert Fehler für acht Jahre. Der Empfänger muss die Rechnung auf Vollständigkeit und Richtigkeit prüfen; auf das technische Ergebnis einer geeigneten Validierung (Format und Geschäftsregeln) darf er sich mit der Sorgfalt eines ordentlichen Kaufmanns verlassen — die inhaltliche Prüfung ersetzt sie nicht. Bewahren Sie den Prüfbericht mit der Originaldatei auf: Er ist Ihr Nachweis, dass und wie geprüft wurde.',
              'Drei Prüfungen gehören vor Buchung und Zahlung, und keine davon leistet der Ausdruck: Erstens das Profil — eine ZUGFeRD-Datei mit Profil MINIMUM oder BASIC-WL ist keine E-Rechnung, auch wenn sie wie eine aussieht. Zweitens die Übereinstimmung — bei ZUGFeRD zählt die XML; weicht das PDF-Bild bei Betrag, Steuersatz oder IBAN ab, ist das ein Prüfanlass, kein Schönheitsfehler. Drittens die Zahlungsdaten gegen Ihre Stammdaten: Eine technisch gültige XML beweist das Format, nicht den Absender und nicht, dass die IBAN (BT-84) Ihrem Lieferanten gehört. Eine neue oder geänderte Bankverbindung gehört nie ungeprüft aus der Rechnung in die Überweisung, sondern über einen Rückruf unter einer bereits bekannten Nummer bestätigt.',
            ],
            bullets: [
              'Profil prüfen: MINIMUM/BASIC-WL ist keine E-Rechnung; EN 16931/EXTENDED/XRECHNUNG ist es.',
              'XML gegen PDF-Bild abgleichen: Betrag, Umsatzsteuer, Leistungsbeschreibung, IBAN.',
              'IBAN (BT-84) und Zahlungsempfänger gegen Stammdaten prüfen; Änderung nur per Rückruf bestätigen.',
              'Duplikate erkennen: gleiche Rechnungsnummer + Lieferant + Betrag nicht zweimal buchen/zahlen.',
              'Prüfbericht mit Originaldatei archivieren, nicht getrennt im Postfach verstauben lassen.',
            ],
          },
          {
            heading: 'DATEV-Falle: Das E-Rechnungspostfach ist kein Archiv',
            paragraphs: [
              'Wer mit Steuerberater und DATEV arbeitet, sollte Eingang und Archiv sauber trennen. Nach DATEV-Angaben empfängt, validiert und visualisiert das E-Rechnungspostfach der E-Rechnungsplattform (Kanäle TRAFFIQX, Peppol und E-Mail), archiviert aber nicht; Buchung und Ablage laufen über DATEV Unternehmen online mit Belege online, das DATEV als revisionssichere Ablage beschreibt und das eingehende E-Rechnungen gegen EN 16931 validiert und die XML visualisiert. Wer sich darauf verlässt, dass „die Rechnung ja im Postfach liegt“, hat am Ende weder Archiv noch Nachweis.',
              'Klären Sie deshalb vor dem Januar-Ansturm mit Ihrer Kanzlei drei Fragen: Über welchen Weg kommen E-Rechnungen in Belege online (Upload Mail, Upload online oder E-Rechnungspostfach)? Bleibt dort die Original-XML unverändert erhalten — ja oder nein, nicht „wahrscheinlich“? Und wer prüft IBAN-Änderungen und Duplikate, Sie oder die Kanzlei? Die Antworten gehören in Ihre kurze Verfahrensdokumentation: Eingangskanal, Prüfschritt, Ablageort, Zugriff, Aufbewahrungsfrist.',
            ],
          },
          {
            heading: 'Checkliste für den Januar-Eingang',
            paragraphs: [
              'Sie brauchen keine neue Software, um die Pflicht zu erfüllen — Sie brauchen eine Reihenfolge, die niemand im Alltag überspringt. Richten Sie einen zentralen Rechnungseingang ein, legen Sie die Originaldatei vor jeder Weiterverarbeitung unverändert ab und machen Sie Validierung plus Stammdaten-Abgleich zum Tor vor Buchung und Zahlung.',
            ],
            bullets: [
              'Zentralen Eingang nutzen (z. B. rechnungen@-Postfach); XML-Anhänge nicht vom Mailprogramm blockieren lassen.',
              'Originaldatei sofort unverändert ablegen: XRechnung als XML, ZUGFeRD als komplette Datei; nichts ausdrucken-und-löschen.',
              'Lokal validieren (Profil, EN-16931-Regeln, Summen) und Prüfbericht zur Datei legen.',
              'Sachlich prüfen: Leistung, Betrag, Steuersatz, Duplikat, IBAN gegen Stammdaten; Änderung nur per Rückruf.',
              'Erst dann buchen/zahlen und an Steuerberater/DATEV über den vereinbarten Weg übergeben (Original, kein Ausdruck).',
              'Ablage so ordnen, dass Lieferant + Datum + Rechnungsnummer in Minuten findbar sind; Zugriff und Löschschutz regeln.',
              'Verfahrensdokumentation kurz schriftlich festhalten und bei Kanalwechsel (z. B. Peppol) aktualisieren.',
              'Frist im Kalender: Rechnung aus 2027 frühestens nach Ende 2035 löschen — und nur, wenn keine Festsetzungsfrist offen ist.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Was aufbewahren? Nach Eingangsformat',
          headers: ['Eingang', 'Aufbewahren (8 Jahre)', 'Nicht ausreichend'],
          rows: [
            ['XRechnung (XML)', 'Original-XML unverändert', 'Ausdruck, Screenshot, TIFF-Umwandlung'],
            ['ZUGFeRD (PDF + XML)', 'Strukturierte XML; sicher: ganze Datei unverändert', 'Nur PDF-Bild/Ausdruck ohne XML'],
            ['ZUGFeRD mit Buchungsvermerk im PDF', 'XML + PDF-Teil mit der Zusatzinformation', 'Nur XML ohne den Vermerk'],
            ['Sonstige Rechnung (PDF/Papier)', 'Diese Datei bzw. das Papieroriginal', '—'],
            ['Prüfbericht/Validierung', 'Mit der Originaldatei ablegen (Nachweis)', 'Nur im Postfach lassen'],
          ],
        },
        howToTitle: 'Eingangs-E-Rechnung in vier Schritten prüfen und archivieren',
        howToSteps: [
          { name: 'Original sichern', text: 'Speichern Sie die eingegangene Datei unverändert (XML bzw. komplette ZUGFeRD-Datei), bevor Sie sie öffnen, umbenennen oder weiterleiten.' },
          { name: 'Lokal validieren', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die Datei; Profil- und Regelprüfung laufen lokal im Browser ohne Upload der Rechnungsdatei.' },
          { name: 'Sachlich abgleichen', text: 'Vergleichen Sie Betrag, Steuer, Leistung und IBAN (BT-84) mit Bestellung und Stammdaten; bestätigen Sie IBAN-Änderungen nur per Rückruf.' },
          { name: 'Mit Bericht archivieren', text: 'Legen Sie Originaldatei und Prüfergebnis gemeinsam geordnet ab (Lieferant, Datum, Rechnungsnummer) und übergeben Sie erst dann an Buchhaltung/DATEV.' },
        ],
        faqHeading: 'Häufige Fragen zum Archivieren von Eingangs-E-Rechnungen',
        faqs: [
          { q: 'Reicht es, die E-Rechnung auszudrucken und den Ausdruck abzuheften?', a: 'Nein. Aufzubewahren ist zumindest der strukturierte Teil unversehrt in ursprünglicher Form (§ 14b UStG, BMF-FAQ Frage 13). Ein Ausdruck oder Bild ersetzt die XML nicht; die GoBD verbieten, sie durch Formatumwandlung zu löschen (Rz. 118/125).' },
          { q: 'Wie lange muss ich Eingangsrechnungen aufbewahren?', a: 'Acht Jahre ab Schluss des Kalenderjahres, in dem die Rechnung ausgestellt wurde (§ 14b Abs. 1 UStG; für Buchungsbelege § 147 Abs. 3 AO). Eine Rechnung aus 2027 bleibt also bis Ende 2035. Bücher und Jahresabschlüsse bleiben bei zehn Jahren, und solange eine Festsetzungsfrist offen ist, läuft die Frist nicht ab.' },
          { q: 'Muss ich bei ZUGFeRD PDF und XML aufbewahren?', a: 'Rechtlich genügt der strukturierte XML-Teil; das PDF-Bild nur, wenn es steuerlich bedeutsame Zusatz- oder Abweichungsinformationen enthält, etwa Buchungsvermerke (GoBD Rz. 119/131). Praktisch sicher ist, die komplette Datei unverändert zu behalten.' },
          { q: 'Ist mein E-Mail-Postfach oder ein Ordner auf dem Server ein Archiv?', a: 'Für den Empfang genügt ein E-Mail-Postfach, für die Aufbewahrung regelmäßig nicht: GoBD verlangen Unveränderbarkeit, Ordnung, Auffindbarkeit und maschinelle Auswertbarkeit. Umsatzsteuerlich ist Speicherung außerhalb eines GoBD-Systems allein kein Verstoß gegen § 14b UStG, wenn die XML unversehrt vorliegt — für die Betriebsprüfung bleibt die GoBD aber der Maßstab.' },
          { q: 'Archiviert das DATEV E-Rechnungspostfach meine Eingangsrechnungen?', a: 'Nein. Nach DATEV-Angaben empfängt, validiert und visualisiert das Postfach; Archivierung läuft über DATEV Unternehmen online mit Belege online. Klären Sie mit Ihrer Kanzlei, dass dort die Original-XML unverändert erhalten bleibt.' },
        ],
        referencesHeading: 'Quellen und Referenzen (Stand 25.12.2026)',
        references: [
          { title: '§ 14b UStG – Aufbewahrung von Rechnungen (8 Jahre)', source: 'gesetze-im-internet.de (BMJ)', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14b.html', note: 'Primärquelle: 8 Jahre, Fristbeginn Schluss des Kalenderjahres der Ausstellung.' },
          { title: '§ 147 AO – Ordnungsvorschriften für die Aufbewahrung', source: 'gesetze-im-internet.de (BMJ)', year: '2026', url: 'https://www.gesetze-im-internet.de/ao_1977/__147.html', note: 'Buchungsbelege 8 Jahre, Bücher/Jahresabschlüsse 10 Jahre, sonstige Unterlagen 6 Jahre.' },
          { title: 'Fragen und Antworten zur obligatorischen E-Rechnung (Frage 13: Aufbewahrung)', source: 'Bundesministerium der Finanzen (BMF)', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.htm', note: 'Strukturierter Teil unversehrt in ursprünglicher Form; Hinweis: FAQ ohne Rechtsbindung.' },
          { title: 'BMF-Schreiben 15.10.2025 zur E-Rechnung (Rn. 60/61 Aufbewahrung)', source: 'Bundesministerium der Finanzen (BMF)', year: '2025', url: 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/Umsatzsteuer-Anwendungserlass/2025-10-15-einfuehrung-obligatorische-e-rechnung.pdf?__blob=publicationFile', note: 'Rn. 60: XML unversehrt, Nicht-GoBD-Speicherung allein kein §-14b-Verstoß; Rn. 61: GoBD-Verweis.' },
          { title: 'GoBD, 2. Änderung vom 14.7.2025 (Rz. 118/119/125/131)', source: 'Bundesministerium der Finanzen (BMF)', year: '2025', url: 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Weitere_Steuerthemen/Abgabenordnung/2025-07-14-GoBD-2-aenderung.pdf?__blob=publicationFile&v=3', note: 'Strukturierter Teil genügt; PDF nur bei Zusatzinfo; XML nicht durch Umwandlung löschen.' },
          { title: 'Belege online (DATEV Unternehmen online)', source: 'DATEV', year: '2026', url: 'https://www.datev.de/web/de/shop/produkt-details/95157', note: 'Herstellerangaben: EN-16931-Validierung, XML-Visualisierung, revisionssichere Ablage.' },
        ],
      },
      'en-GB': {
        title: 'Archiving Incoming E-Invoices From January 2027: The XML Stays 8 Years, a Printout Is Not Enough',
        seoTitle: 'Archive E-Invoices Germany GoBD: 8-Year XML | TabKlar',
        metaDescription:
          'More e-invoices arrive from 1 Jan 2027: keep the structured XML unchanged for 8 years (§ 14b UStG, GoBD); a printout is not enough. Checklist incl. DATEV.',
        keywords: ['archive e-invoice Germany GoBD', 'incoming e-invoice retention 8 years', 'ZUGFeRD keep PDF or XML', 'archive XRechnung printout not enough', 'DATEV e-invoice mailbox archive Belege online'],
        excerpt: 'Issuing becomes the big companies’ duty in January 2027 — archiving is everyone’s duty from the first invoice received. Print it or file only the PDF image and you delete the part that counts.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Every invoice issued or received must be kept for eight years (§ 14b(1) UStG; the period runs from the end of the calendar year of issue, so a 2027 invoice stays until the end of 2035). For an e-invoice, at least the structured part — the XRechnung XML or the XML embedded in a ZUGFeRD file — must be retained intact in its original form (BMF FAQ question 13; BMF guidance of 15 Oct 2025, margin no. 60). A printout, screenshot or PDF converted to an image/TIFF does not replace the XML: the GoBD (version of 14 Jul 2025, margin nos. 118/119/131) require agreement in content, not in image, and forbid deleting the XML through format conversion. You only need to keep the visible PDF part of a ZUGFeRD invoice as well if it carries additional or differing tax-relevant information, such as posting notes. In practice from January 2027: file the original unchanged, validate locally, keep the report with it, then post and pay.',
        sections: [
          {
            heading: 'Why This Lands Now: The Recipient Wave From 1 January 2027',
            paragraphs: [
              'Domestic businesses have had to be able to receive e-invoices since 1 January 2025, and an email inbox is enough for that (BMF guidance of 15 Oct 2024, margin no. 40). What changes on 1 January 2027 is volume: businesses with more than €800,000 total turnover in 2026 must issue e-invoices for domestic B2B supplies, and from 2028 almost all must. For recipients — including small businesses and Kleinunternehmer who may still send PDFs themselves — that means far more pure XML files and hybrid ZUGFeRD PDFs in the inbox from January, alongside paper and PDF for 2025/2026 supplies, which under the BMF relief of 3 December 2026 may still arrive as other invoices until 30 June 2027.',
              'That mix is exactly the failure source. A “Invoices 2027” folder full of printouts and forwarded PDFs looks tidy but is not an archive for e-invoices: the VAT mandatory details must sit in the structured part, and input VAT can only be drawn cleanly from the XML. Throw the XML away and you keep the picture of the invoice while losing the invoice.',
            ],
            bullets: [
              'Receiving duty: since 1 Jan 2025 for all domestic businesses; an email inbox suffices.',
              'From 1 Jan 2027: issuing duty for issuers over €800,000 total turnover in 2026 — more XML in everyone’s inbox.',
              'Until 30 Jun 2027: other invoices (paper/PDF) for 2025/2026 supplies still possible — formats mix in the inbox.',
              'Retention: 8 years from the end of the year of issue (§ 14b UStG; accounting vouchers likewise § 147(3) AO; books/financial statements 10 years).',
            ],
          },
          {
            heading: 'What Belongs in the Archive: XML Always, PDF Image Only If It Adds Something',
            paragraphs: [
              'The GoBD amendment of 14 July 2025 spelled this out precisely because the e-invoice mandate made it necessary: for e-invoices, keeping the structured part is sufficient if the other GoBD requirements are met (margin no. 119). Incoming invoices are kept in the format in which they were received (margin no. 131). For structured records received, agreement in content rather than image is enough (margin no. 118) — and the example in margin no. 125 states clearly that the structured part must not be deleted through a format conversion such as TIFF.',
              'For ZUGFeRD that gives a simple rule with one exception: the embedded XML is the decisive part and stays; you only need to keep the visible PDF as well if it contains additional or differing tax-relevant information, for example posting notes or a qualified electronic signature (margin nos. 119/131). Because you rarely know that for certain on arrival, the safe practice for small businesses is to keep the complete ZUGFeRD file unchanged. That costs disk space, not an audit. The dangerous practice is the reverse: print the PDF, delete the XML attachment, tidy the mailbox.',
              'One relief is worth knowing but not stretching: storing e-invoices outside a GoBD-compliant system is, for VAT purposes alone, regularly not a breach of § 14b UStG as long as the XML is intact in its original form (BMF FAQ question 13; BMF 15 Oct 2025, margin no. 60). For purposes other than VAT, however, the BMF points to the GoBD (margin no. 61) — immutability, order, findability, machine evaluability and a short procedure documentation remain the audit standard. A normal email folder or a writable network drive regularly does not meet that by itself.',
            ],
            codeExample: {
              label: 'What must survive from every incoming invoice',
              code: `XRechnung:   invoice.xml           -> original XML, 8 years, unchanged
ZUGFeRD:     invoice.pdf           -> keep the file unchanged
               └─ factur-x.xml     -> this part counts; PDF image only
                                      if it adds info (e.g. posting note)
PDF/paper only (other invoice)     -> that file or the paper itself
Printout/screenshot/TIFF of XML    -> does NOT replace the XML`,
            },
          },
          {
            heading: 'Check Before Filing: Valid Does Not Automatically Mean Payable',
            paragraphs: [
              'Archiving without checking preserves errors for eight years. The recipient must check the invoice for completeness and correctness; they may rely, with the care of a prudent merchant, on the technical result of suitable validation (format and business rules) — but that does not replace checking the content. Keep the validation report with the original file: it is your evidence that and how you checked.',
              'Three checks belong before posting and payment, and none of them is done by the printout. First, the profile: a ZUGFeRD file with profile MINIMUM or BASIC-WL is not an e-invoice, however much it looks like one. Second, consistency: with ZUGFeRD the XML counts; if the PDF image differs on amount, VAT rate or IBAN, that is a reason to investigate, not a cosmetic flaw. Third, payment details against your master data: a technically valid XML proves the format, not the sender, and not that the IBAN (BT-84) belongs to your supplier. A new or changed bank account must never travel unchecked from invoice to payment; confirm it by calling back on a number you already know.',
            ],
            bullets: [
              'Check the profile: MINIMUM/BASIC-WL is not an e-invoice; EN 16931/EXTENDED/XRECHNUNG is.',
              'Reconcile XML against the PDF image: amount, VAT, service description, IBAN.',
              'Check IBAN (BT-84) and payee against master data; confirm any change by call-back only.',
              'Spot duplicates: same invoice number + supplier + amount must not be posted or paid twice.',
              'Archive the validation report with the original file, not left to gather dust in the inbox.',
            ],
          },
          {
            heading: 'The DATEV Trap: The E-Invoice Mailbox Is Not an Archive',
            paragraphs: [
              'If you work with a tax adviser and DATEV, keep receiving and archiving cleanly apart. According to DATEV, the e-invoice mailbox (E-Rechnungspostfach) of its e-invoice platform receives, validates and visualises (channels TRAFFIQX, Peppol and email) but does not archive; posting and filing run through DATEV Unternehmen online with Belege online, which DATEV describes as audit-proof storage and which validates incoming e-invoices against EN 16931 and visualises the XML. Relying on “the invoice is in the mailbox somewhere” leaves you with neither archive nor evidence.',
              'So settle three questions with your adviser before the January rush: Which route takes e-invoices into Belege online (Upload Mail, Upload online or the e-invoice mailbox)? Does the original XML survive there unchanged — yes or no, not “probably”? And who checks IBAN changes and duplicates, you or the adviser? The answers belong in your short procedure documentation: receiving channel, checking step, storage location, access, retention period.',
            ],
          },
          {
            heading: 'Checklist for the January Inbox',
            paragraphs: [
              'You do not need new software to meet the duty — you need a sequence nobody skips in daily work. Set up one central invoice inbox, file the original unchanged before any further processing, and make validation plus master-data reconciliation the gate before posting and payment.',
            ],
            bullets: [
              'Use one central inbox (e.g. invoices@); make sure XML attachments are not blocked by the mail system.',
              'File the original immediately and unchanged: XRechnung as XML, ZUGFeRD as the complete file; no print-and-delete.',
              'Validate locally (profile, EN 16931 rules, totals) and put the report with the file.',
              'Check content: service, amount, VAT rate, duplicates, IBAN against master data; changes by call-back only.',
              'Only then post/pay and hand the original — not a printout — to bookkeeping/DATEV via the agreed route.',
              'File so supplier + date + invoice number are findable in minutes; regulate access and deletion protection.',
              'Write the procedure documentation down briefly and update it when the channel changes (e.g. Peppol).',
              'Calendar the period: a 2027 invoice is deleted at the earliest after the end of 2035 — and only if no assessment period is open.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'What to keep, by incoming format',
          headers: ['Received', 'Keep (8 years)', 'Not sufficient'],
          rows: [
            ['XRechnung (XML)', 'Original XML, unchanged', 'Printout, screenshot, TIFF conversion'],
            ['ZUGFeRD (PDF + XML)', 'Structured XML; safest: whole file unchanged', 'PDF image/printout only, without XML'],
            ['ZUGFeRD with posting note in PDF', 'XML + the PDF part carrying the extra info', 'XML only, without the note'],
            ['Other invoice (PDF/paper)', 'That file or the paper original', '—'],
            ['Validation report', 'Filed with the original (evidence)', 'Left in the mailbox only'],
          ],
        },
        howToTitle: 'Check and Archive an Incoming E-Invoice in Four Steps',
        howToSteps: [
          { name: 'Secure the original', text: 'Save the received file unchanged (XML or the complete ZUGFeRD file) before opening, renaming or forwarding it.' },
          { name: 'Validate locally', text: 'Go to /en/tool/e-invoice-validator and select the file; profile and rule checks run locally in your browser with no upload of the invoice file.' },
          { name: 'Reconcile the content', text: 'Compare amount, VAT, service and IBAN (BT-84) with the order and master data; confirm IBAN changes by call-back only.' },
          { name: 'Archive with the report', text: 'File the original and the validation result together in order (supplier, date, invoice number), then hand over to bookkeeping/DATEV.' },
        ],
        faqHeading: 'Frequently Asked Questions on Archiving Incoming E-Invoices',
        faqs: [
          { q: 'Is printing the e-invoice and filing the printout enough?', a: 'No. At least the structured part must be kept intact in its original form (§ 14b UStG, BMF FAQ question 13). A printout or image does not replace the XML; the GoBD forbid deleting it through format conversion (margin nos. 118/125).' },
          { q: 'How long must I keep incoming invoices?', a: 'Eight years from the end of the calendar year in which the invoice was issued (§ 14b(1) UStG; for accounting vouchers § 147(3) AO). A 2027 invoice therefore stays until the end of 2035. Books and financial statements remain at ten years, and the period does not expire while an assessment period is still open.' },
          { q: 'With ZUGFeRD, must I keep both PDF and XML?', a: 'Legally the structured XML part suffices; the PDF image only if it carries additional or differing tax-relevant information such as posting notes (GoBD margin nos. 119/131). The practically safe route is keeping the complete file unchanged.' },
          { q: 'Is my email inbox or a server folder an archive?', a: 'An email inbox suffices for receiving, regularly not for retention: the GoBD require immutability, order, findability and machine evaluability. For VAT alone, storage outside a GoBD system is not a breach of § 14b UStG if the XML is intact — but the GoBD remain the audit standard.' },
          { q: 'Does the DATEV e-invoice mailbox archive my incoming invoices?', a: 'No. According to DATEV, the mailbox receives, validates and visualises; archiving runs through DATEV Unternehmen online with Belege online. Confirm with your adviser that the original XML survives there unchanged.' },
        ],
        referencesHeading: 'Sources and References (as of 25 Dec 2026)',
        references: [
          { title: '§ 14b UStG – Retention of invoices (8 years)', source: 'gesetze-im-internet.de (Federal Ministry of Justice)', year: '2026', url: 'https://www.gesetze-im-internet.de/ustg_1980/__14b.html', note: 'Primary source: 8 years, period from the end of the year of issue.' },
          { title: '§ 147 AO – Retention rules for records', source: 'gesetze-im-internet.de (Federal Ministry of Justice)', year: '2026', url: 'https://www.gesetze-im-internet.de/ao_1977/__147.html', note: 'Accounting vouchers 8 years, books/financial statements 10 years, other records 6 years.' },
          { title: 'E-invoice FAQ (question 13: retention)', source: 'German Federal Ministry of Finance (BMF)', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/e-rechnung.htm', note: 'Structured part intact in original form; note the FAQ is not legally binding.' },
          { title: 'BMF guidance of 15 Oct 2025 on e-invoicing (margin nos. 60/61, retention)', source: 'German Federal Ministry of Finance (BMF)', year: '2025', url: 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Steuerarten/Umsatzsteuer/Umsatzsteuer-Anwendungserlass/2025-10-15-einfuehrung-obligatorische-e-rechnung.pdf?__blob=publicationFile', note: 'Margin no. 60: XML intact, non-GoBD storage alone no § 14b breach; no. 61: GoBD reference.' },
          { title: 'GoBD, 2nd amendment of 14 Jul 2025 (margin nos. 118/119/125/131)', source: 'German Federal Ministry of Finance (BMF)', year: '2025', url: 'https://www.bundesfinanzministerium.de/Content/DE/Downloads/BMF_Schreiben/Weitere_Steuerthemen/Abgabenordnung/2025-07-14-GoBD-2-aenderung.pdf?__blob=publicationFile&v=3', note: 'Structured part suffices; PDF only with extra info; never delete XML by conversion.' },
          { title: 'Belege online (DATEV Unternehmen online)', source: 'DATEV', year: '2026', url: 'https://www.datev.de/web/de/shop/produkt-details/95157', note: 'Vendor statements: EN 16931 validation, XML visualisation, audit-proof storage.' },
        ],
      },
    },
  },
];
