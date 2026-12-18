import type { GuideArticle } from './articles';

// Weekly deep-research article, 18 Dec 2026: BMF relief of 3 Dec 2026 is not a
// postponement; ZUGFeRD 2.6 valid 4 Jan 2027; readiness studies labelled by sample.
export const WEEKLY_ARTICLE_20261218: readonly GuideArticle[] = [
  {
    id: 'e-rechnung-nicht-verschoben-dezember-2026',
    category: 'einvoice',
    slugs: {
      'de-DE': 'e-rechnungspflicht-nicht-verschoben-bmf-dezember-2026',
      'en-GB': 'germany-e-invoice-mandate-not-postponed-december-2026',
    },
    publishedIso: '2026-12-18',
    updatedIso: '2026-12-18',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT10M',
    relatedIds: ['e-rechnung-pflicht-fristen', 'zugferd-pdf-pruefen', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'Nicht verschoben, nur entschärft: Ihr PDF sieht richtig aus, die XML entscheidet',
        seoTitle: 'E-Rechnung nicht verschoben: BMF Dez. 2026 | TabKlar',
        metaDescription:
          'BMF-Erleichterung vom 3.12.2026 ist keine Verschiebung: 2027-Pflicht bleibt, ZUGFeRD 2.6 gilt ab 4.1.2027. Studien, Fehler und Checkliste zum Jahreswechsel.',
        keywords: ['E-Rechnungspflicht verschoben', 'BMF 3 Dezember 2026 E-Rechnung', 'ZUGFeRD 2.6 ab wann', 'Dezember Leistung Januar Rechnung E-Rechnung', 'Vorsteuerabzug PDF Rechnung 2027'],
        excerpt: 'Drei Daten in vier Wochen: BMF-Erleichterung am 3. Dezember, ZUGFeRD 2.6 ab 4. Januar, Versandpflicht ab 1. Januar 2027. Wer sie verwechselt, rechnet im Januar falsch ab.',
        directAnswerHeading: 'Kurzantwort',
        directAnswer:
          'Die E-Rechnungspflicht wurde nicht verschoben. Ab 1. Januar 2027 müssen Unternehmen mit mehr als 800.000 € Gesamtumsatz im Jahr 2026 für inländische B2B-Umsätze E-Rechnungen versenden, ab 2028 fast alle. Neu ist nur eine Entschärfung am Jahreswechsel: Für Leistungen aus 2025 und 2026 darf eine sonstige Rechnung (Papier oder PDF mit Zustimmung) noch bis 30. Juni 2027 ausgestellt und übermittelt werden — so BMF-FAQ und BMF-Schreiben an den Steuerberaterverband vom 3. Dezember 2026. Für Leistungen ab 2027 gilt diese Erleichterung nicht. Dazu kommt ZUGFeRD 2.6, gültig ab 4. Januar 2027. Entscheidend ist in allen Fällen die strukturierte XML, nicht das sichtbare PDF.',
        sections: [
          {
            heading: 'Was das BMF am 3. Dezember wirklich geändert hat',
            paragraphs: [
              'Die praktische Frage vieler Betriebe lautete: Leistung im Dezember 2026, Rechnung erst im Januar 2027 — muss das schon eine E-Rechnung sein? Nach der neuen BMF-Auffassung nicht zwingend: Umsätze aus 2025 und 2026 dürfen noch als sonstige Rechnung abgerechnet werden, wenn Ausstellung und Übermittlung bis spätestens 30. Juni 2027 erfolgen. EY und Baker Tilly berichten übereinstimmend über die FAQ-Anpassung und das Schreiben an den Deutschen Steuerberaterverband vom 3. Dezember 2026.',
              'Wichtig ist die Einschränkung, die in vielen Kurzmeldungen fehlt: Es handelt sich um eine FAQ und ein Verbandsschreiben, nicht um ein Gesetz und nicht um ein förmliches BMF-Schreiben. EY weist ausdrücklich auf die unsichere Rechtsgrundlage hin, weil § 27 Abs. 38 UStG die Übergangsregelung eigentlich an Leistung, Ausstellung und Übermittlung vor dem 1. Januar 2027 knüpft. Unterschiedliche Praxis der Finanzämter ist deshalb nicht ausgeschlossen. Wer sich auf die Erleichterung beruft, sollte den Vorgang dokumentieren — und sie nie auf Leistungen aus 2027 übertragen.',
              'Auch zum Vorsteuerabzug gibt es Klarstellung: Das falsche Format allein vernichtet den Abzug nicht automatisch, wenn die Rechnung inhaltlich vollständig und richtig ist und der Empfänger vernünftigerweise annehmen durfte, der Aussteller dürfe noch die Übergangsregelung nutzen. Eine Pflicht, den 800.000-€-Status jedes Lieferanten zu prüfen, besteht nicht. Das senkt das Risiko auf Empfängerseite — ersetzt aber keine Prüfung der Rechnung selbst.',
            ],
            bullets: [
              'Leistung 2026, Rechnung bis 30.6.2027: sonstige Rechnung nach neuer BMF-Auffassung noch möglich (FAQ/Verbandsschreiben, kein Gesetz).',
              'Leistung ab 1.1.2027: keine Erleichterung — über 800.000 € Gesamtumsatz 2026 heißt E-Rechnung.',
              'Genau 800.000 € ist noch nicht „mehr als 800.000 €“; maßgeblich ist der Gesamtumsatz nach § 19 Abs. 2 UStG, nicht die BWA.',
              'Kein Bußgeld allein fürs falsche Format — das reale Risiko sind Ablehnung, Nichtzahlung und Vorsteuer-Streit.',
            ],
          },
          {
            heading: 'ZUGFeRD 2.6 kommt am 4. Januar — drei Tage nach der Pflicht',
            paragraphs: [
              'Das Forum elektronische Rechnung Deutschland (FeRD) hat das Paket ZUGFeRD 2.6 / Factur-X 1.10 am 2. Dezember 2026 bereitgestellt, gültig ab 4. Januar 2027. Codelisten und Validierungsartefakte wurden auf den Stand 15. November 2026 gebracht; alte Artefakte bezeichnet FeRD als veraltet und warnt, sie könnten Validierungsprobleme verursachen. Wer im Januar mit alter Software prüft, kann also Fehler sehen, die keine sind — oder echte übersehen.',
              'Neu sind im Profil EXTENDED unter anderem negative Einzelpreise und Bruttopreise (inklusive Umsatzsteuer). Genau hier warnt FeRD für Deutschland: Maßgeblich bleibt das BMF-Schreiben vom 15. Oktober 2026 (Randnummer 19); wer die Brutto-Elemente hierzulande nutzt, tut es auf eigenes Risiko. Für Shops mit Bruttopreisen ist das keine Kleinigkeit: EN 16931 rechnet netto, und die BMF-Nichtbeanstandung für Bruttorechnungen läuft nur bis 31. Dezember 2027 und nur unter Bedingungen. Einfach „das neue Feld befüllen“ ist deshalb die falsche Januar-Strategie.',
            ],
          },
          {
            heading: 'Bereitschaft: Die Studien zeigen ein ehrliches Bild — mit Stichproben',
            paragraphs: [
              'Wie bereit sind die Unternehmen? Drei Erhebungen aus 2026, bewusst nicht vermischt: YouGov für easybill befragte im Juni 2026 502 deutsche Unternehmen (als repräsentativ beschrieben, Auftraggeber ist ein E-Rechnungs-Anbieter): Nur 24 % hatten die Umstellung abgeschlossen, 29 % kaum oder gar nicht begonnen, 33 % hatten noch nie eine E-Rechnung versandt. Quadient/OpinionWay befragte im März/April 2026 308 Unternehmen mit mindestens 20 Beschäftigten: 56 % nutzten kein konformes Format, nur 6 % erfüllten nach Selbsteinschätzung alle Anforderungen — trotzdem waren 89 % zuversichtlich, die Frist zu schaffen.',
              'Die eurofactura-Umfrage (August/September 2026, 471 ausgewertete Nutzer, ausdrücklich nicht repräsentativ und eher fortgeschritten) zeigt, wo es im Alltag klemmt: Validierung ist mit 33,5 % die größte Problemstufe, vor Erstellung (31,4 %) und Verarbeitung (29,7 %). 27,7 % der Versender prüfen ausgehende Rechnungen gar nicht oder wissen es nicht, und nur 18,1 % bewahren den Validierungsbericht auf. Selbst bei fortgeschrittenen Nutzern sagt also die Mehrheit: Das Prüfen ist der Engpass, nicht das Erstellen.',
            ],
            bullets: [
              'YouGov/easybill, n=502, Jun 2026: 24 % fertig, 29 % kaum begonnen, 33 % nie versandt.',
              'Quadient/OpinionWay, n=308, Mär/Apr 2026: 56 % ohne konformes Format, 6 % erfüllen alles, 89 % zuversichtlich.',
              'eurofactura, n=471 Nutzer, Aug/Sep 2026, nicht repräsentativ: Validierung Problem Nr. 1 (33,5 %).',
            ],
          },
          {
            heading: 'Ihr PDF sieht richtig aus. Die XML entscheidet.',
            paragraphs: [
              'Der häufigste Januar-Fehler wird kein Formatfehler sein, sondern ein Inhaltsfehler in einer formal gültigen Datei. Nach dem BMF-Schreiben vom 15. Oktober 2026 gehören alle Pflichtangaben in die strukturierte XML; die XML geht dem PDF-Bild vor. Steht die Leistungsbeschreibung nur im sichtbaren Teil oder in einer Anlage, ist die Rechnung angreifbar — auch wenn das PDF perfekt aussieht. Umgekehrt gilt: Ein reiner Geschäftsregel-Fehler macht eine Datei nicht automatisch zur Nicht-E-Rechnung; entscheidend ist, ob eine umsatzsteuerliche Pflichtangabe fehlt oder falsch ist. Für die Praxis heißt das dreistufig sortieren: Formatfehler stoppen, Pflichtangaben-Fehler korrigieren und neu ausstellen, Akzeptanz-Fehler wie fehlende Käuferreferenz (BT-10, Regel BR-DE-15) vor dem Versand beheben, weil Empfänger sie sonst ablehnen.',
              'Die wiederkehrenden Fehler sind bekannt: fehlende Käuferreferenz/Leitweg-ID (BR-DE-15), fehlende Zahlungsanweisungen (BR-DE-1), unvollständige Verkäufer-Kontaktdaten (BR-DE-2 bis 7), Summen, die um einen Cent abweichen, weil PDF-Layout und XML-Aggregation getrennt gerundet wurden (BR-CO-10/15), falsche Spezifikations-ID (BT-24) und ZUGFeRD-Profile MINIMUM oder BASIC-WL, die gar keine E-Rechnung sind. Dazu der DATEV-Klassiker: DATEV Upload Mail nimmt keine reine XRechnung-XML an; dafür braucht es Upload online, Belegtransfer oder das E-Rechnungspostfach. Wer das erst beim Steuerberater merkt, verliert den Januar.',
            ],
            codeExample: {
              label: 'Drei Dateien, drei Urteile — nur die XML zählt',
              code: `rechnung.pdf            <!-- nur PDF, kein XML: sonstige Rechnung -->
rechnung.pdf            <!-- ZUGFeRD MINIMUM/BASIC-WL: keine E-Rechnung -->
  └─ factur-x.xml
rechnung.pdf            <!-- ZUGFeRD EN 16931/EXTENDED/XRECHNUNG: E-Rechnung -->
  └─ factur-x.xml       <!-- diese XML entscheidet, nicht das PDF-Bild -->`,
            },
          },
          {
            heading: 'Checkliste zum Jahreswechsel: Dezember trennen, Januar testen',
            paragraphs: [
              'Die gute Nachricht: Der Jahreswechsel ist mit einer ruhigen Reihenfolge beherrschbar. Trennen Sie zuerst die Leistungszeiträume, prüfen Sie dann je Kanal eine echte Datei — nicht eine Musterrechnung des Softwareanbieters — und bewahren Sie den Prüfbericht auf. Genau das tun laut eurofactura nur 18,1 %; wer es tut, hat bei Rückfragen von Kunde, Steuerberater oder Finanzamt den Nachweis in der Hand.',
            ],
            bullets: [
              'Leistungen 2025/2026 von Leistungen ab 2027 trennen; für alte Leistungen die 30.-Juni-2027-Erleichterung nur dokumentiert und bewusst nutzen.',
              'Eigenen Status klären: Gesamtumsatz 2026 über oder unter 800.000 € — das entscheidet über die Versandpflicht ab 1.1.2027.',
              'Stammdaten einmal richtig pflegen: Käuferreferenz/Leitweg-ID, Verkäufer-Kontakt, Zahlungsdaten, USt-IdNr. und Anschriften.',
              'Eine echte B2B-Rechnung je Kanal testen (E-Mail, DATEV, Portal/Peppol), dazu eine Gutschrift und einen Dezember-Leistungsfall.',
              'Ausgehend und eingehend lokal validieren; Profil prüfen (MINIMUM/BASIC-WL ist keine E-Rechnung), PDF-Summen gegen XML-Summen abgleichen.',
              'DATEV-Weg je Format klären: Upload Mail für ZUGFeRD-PDF, nicht für reine XRechnung-XML.',
              'Ab 4. Januar 2027 mit ZUGFeRD-2.6-Regeln erneut prüfen; Brutto-Elemente in Deutschland nicht ohne steuerliche Klärung nutzen.',
              'Originaldatei und Validierungsbericht archivieren — Ausdruck oder Screenshot ist nicht der Beleg.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die drei Daten zum Jahreswechsel 2026/2027',
          headers: ['Datum', 'Was gilt', 'Für wen'],
          rows: [
            ['3.12.2026', 'BMF-Erleichterung: sonstige Rechnung für Leistungen 2025/2026 bis 30.6.2027 (FAQ/Verbandsschreiben)', 'Aussteller mit alten Leistungen'],
            ['1.1.2027', 'Versandpflicht E-Rechnung beginnt', 'Gesamtumsatz 2026 über 800.000 €'],
            ['4.1.2027', 'ZUGFeRD 2.6 / Factur-X 1.10 gültig', 'Alle ZUGFeRD-Nutzer'],
            ['1.1.2028', 'Versandpflicht für fast alle inländischen B2B', 'Auch unter 800.000 €'],
          ],
        },
        howToTitle: 'Januar-Test in vier Schritten: echte Rechnung lokal prüfen',
        howToSteps: [
          { name: 'Echte Rechnung exportieren', text: 'Erzeugen Sie in Ihrem Programm eine echte B2B-Rechnung als XRechnung (UBL/CII) oder ZUGFeRD-PDF — keine Anbietervorlage.' },
          { name: 'Im TabKlar-Prüfer öffnen', text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie die Datei; die Prüfung läuft lokal in Ihrem Browser, ohne Upload der Rechnungsdatei.' },
          { name: 'Fehler nach Stufe sortieren', text: 'Formatfehler stoppen, Pflichtangaben in den Stammdaten korrigieren, BT-10/BR-DE-15 und Summen (BR-CO-10/15) vor dem Versand beheben.' },
          { name: 'Bericht aufbewahren, dann versenden', text: 'Archivieren Sie Originaldatei und Prüfergebnis und senden Sie erst die geprüfte Datei über den vereinbarten Kanal.' },
        ],
        faqHeading: 'Häufige Fragen zur BMF-Erleichterung und ZUGFeRD 2.6',
        faqs: [
          { q: 'Wurde die E-Rechnungspflicht auf 2028 verschoben?', a: 'Nein. Es gibt kein Verschiebe-Gesetz; die Bundesregierung sah laut Berichterstattung vom November 2026 keinen Änderungsbedarf. Neu ist nur die BMF-Erleichterung für Leistungen aus 2025/2026 bis 30. Juni 2027. Für Leistungen ab 2027 gilt ab 1. Januar 2027 die Versandpflicht für Unternehmen über 800.000 € Gesamtumsatz 2026.' },
          { q: 'Leistung im Dezember 2026, Rechnung im Januar 2027 — geht noch PDF?', a: 'Nach BMF-FAQ und dem Schreiben an den Steuerberaterverband vom 3. Dezember 2026 ja, wenn Ausstellung und Übermittlung bis 30. Juni 2027 erfolgen. Das ist aber kein Gesetz; EY weist auf die unsichere Grundlage hin. Dokumentieren Sie den Fall und klären Sie ihn im Zweifel mit Ihrem Steuerberater.' },
          { q: 'Muss ich prüfen, ob mein Lieferant über 800.000 € Umsatz hat?', a: 'Nein, eine solche Prüfpflicht besteht nach der BMF-Klarstellung nicht. Das falsche Format allein gefährdet den Vorsteuerabzug nicht automatisch, wenn die Rechnung inhaltlich vollständig und richtig ist und Sie vernünftigerweise annehmen durften, der Aussteller nutze zu Recht die Übergangsregelung.' },
          { q: 'Was ändert ZUGFeRD 2.6 ab 4. Januar 2027 für mich?', a: 'Aktualisierte Codelisten und Validierungsartefakte sowie neue EXTENDED-Elemente wie Bruttopreise. Für Deutschland warnt FeRD vor den Brutto-Elementen und verweist auf das BMF-Schreiben vom 15. Oktober 2026. Prüfen Sie Ihre Dateien ab 4. Januar mit aktuellen Regeln erneut, statt alte Artefakte weiterzunutzen.' },
        ],
        referencesHeading: 'Quellen und Referenzen (Stand 18.12.2026)',
        references: [
          { title: 'E-Rechnung: BMF mit neuer FAQ und Antwort an den Steuerberaterverband', source: 'EY', year: '2026', url: 'https://www.ey.com/de_de/technical/steuernachrichten/e-rechnung-bmf-mit-neuer-faq-und-einer-antwort-an-den-steuerberaterverband', note: '30.-Juni-2027-Erleichterung, Vorsteuer-Klarstellung und Hinweis auf fehlende Gesetzesgrundlage.' },
          { title: 'E-Rechnung: BMF schafft Erleichterungen für den Jahreswechsel', source: 'Baker Tilly', year: '2026', url: 'https://www.bakertilly.de/beitrag/e-rechnung-bmf-schafft-erleichterungen-fuer-den-jahreswechsel', note: 'Einordnung: FAQ/Verbandsschreiben statt förmlichem BMF-Schreiben.' },
          { title: 'ZUGFeRD 2.6 (English) — Paket und Gültigkeit ab 4.1.2027', source: 'FeRD – Forum elektronische Rechnung Deutschland', year: '2026', url: 'https://www.ferd-net.de/en/downloads/publications/details/zugferd-26-english', note: 'Primärquelle: Paket 2.12.2026, gültig 4.1.2027, Warnung zu Brutto-Elementen in Deutschland.' },
          { title: 'Studie zur E-Rechnungspflicht (YouGov, n=502)', source: 'easybill', year: '2026', url: 'https://www.easybill.de/ratgeber/studie-zur-e-rechnungspflicht/', note: '24 % Umstellung abgeschlossen, 29 % kaum begonnen, 33 % nie versandt (Jun 2026).' },
          { title: 'E-Invoicing Report Germany 2026 (n=308)', source: 'Quadient / OpinionWay', year: '2026', url: 'https://resources.quadient.com/asset/9b1fddbb-0f73-4d57-8c8e-33a68612353c/Quadient_E-Invoicing_Report_Germany_2026.pdf', note: '56 % ohne konformes Format, 6 % erfüllen alle Anforderungen (Selbsteinschätzung).' },
          { title: 'Ergebnisse der eurofactura-Umfrage (n=471 Nutzer, nicht repräsentativ)', source: 'eurofactura', year: '2026', url: 'https://eurofactura.org/en/neuigkeiten/2026/10/21/results-eurofactura-survey/', note: 'Validierung größte Problemstufe (33,5 %); nur 18,1 % bewahren den Validierungsbericht auf.' },
          { title: 'FAQ zur E-Rechnung', source: 'Bundesministerium der Finanzen (BMF)', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'Offizielle FAQ der Finanzverwaltung zu Fristen, Formaten und Übergangsregeln.' },
        ],
      },
      'en-GB': {
        title: 'Not Postponed, Only Softened: Your PDF Looks Right, the XML Decides',
        seoTitle: 'E-Invoice Mandate Not Postponed: BMF Dec 2026 | TabKlar',
        metaDescription:
          'The BMF relief of 3 Dec 2026 is not a postponement: the 2027 mandate stands, ZUGFeRD 2.6 applies from 4 Jan 2027. Studies, errors and a year-end checklist.',
        keywords: ['Germany e-invoice mandate postponed', 'BMF 3 December 2026 e-invoice', 'ZUGFeRD 2.6 from when', 'December supply January invoice e-invoice Germany', 'input VAT PDF invoice 2027 Germany'],
        excerpt: 'Three dates in four weeks: BMF relief on 3 December, ZUGFeRD 2.6 from 4 January, the issuing mandate from 1 January 2027. Confuse them and January invoicing goes wrong.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Germany’s e-invoice mandate has not been postponed. From 1 January 2027, businesses with more than €800,000 total turnover in 2026 must issue e-invoices for domestic B2B supplies; from 2028 almost all must. What is new is only a year-end softening: supplies from 2025 and 2026 may still be invoiced as an “other invoice” (paper, or PDF with consent) if issued and transmitted by 30 June 2027 — per the BMF FAQ and the BMF letter to the tax advisers’ association of 3 December 2026. That relief does not cover supplies from 2027. On top of that, ZUGFeRD 2.6 becomes valid on 4 January 2027. In every case the structured XML decides, not the visible PDF.',
        sections: [
          {
            heading: 'What the BMF Actually Changed on 3 December',
            paragraphs: [
              'The practical question in many businesses was: supply in December 2026, invoice in January 2027 — must that already be an e-invoice? Under the new BMF position, not necessarily: supplies from 2025 and 2026 may still be billed as an other invoice if issued and transmitted by 30 June 2027 at the latest. EY and Baker Tilly both report the FAQ update and the 3 December 2026 letter to the German tax advisers’ association (DStV).',
              'The caveat missing from most headlines matters: this is an FAQ plus an association letter, not a statute and not a formal BMF guidance letter. EY expressly flags the uncertain legal basis, because § 27(38) UStG ties the transition to supply, issue and transmission before 1 January 2027. Divergent practice by local tax offices cannot be ruled out. If you rely on the relief, document the case — and never extend it to supplies from 2027.',
              'There is also clarity on input VAT: the wrong format alone does not automatically destroy the deduction if the invoice is complete and correct in content and the recipient could reasonably assume the issuer was still entitled to use the transition. There is no duty to check every supplier’s €800,000 status. That lowers recipient-side risk — but it does not replace checking the invoice itself.',
            ],
            bullets: [
              'Supply in 2026, invoice by 30 Jun 2027: other invoice still possible under the new BMF position (FAQ/letter, not statute).',
              'Supply from 1 Jan 2027: no relief — over €800,000 total turnover in 2026 means e-invoice.',
              'Exactly €800,000 is not “more than €800,000”; total turnover under § 19(2) UStG counts, not management accounts.',
              'No fine for the wrong format alone — the real risks are rejection, non-payment and input-VAT disputes.',
            ],
          },
          {
            heading: 'ZUGFeRD 2.6 Arrives on 4 January — Three Days After the Mandate',
            paragraphs: [
              'FeRD, the German e-invoice forum, published the ZUGFeRD 2.6 / Factur-X 1.10 package on 2 December 2026, valid from 4 January 2027. Code lists and validation artefacts were updated to their 15 November 2026 versions; FeRD calls the old ones obsolete and warns they may cause validation issues. Checking in January with old software can therefore show errors that are not real — or miss ones that are.',
              'New in the EXTENDED profile are, among other things, negative unit prices and gross (VAT-inclusive) prices. Exactly here FeRD warns for Germany: the BMF guidance of 15 October 2026 (margin no. 19) remains decisive, and using the gross elements in Germany is at your own risk. For shops with gross prices this is no detail: EN 16931 calculates net, and the BMF non-objection for gross invoices runs only until 31 December 2027 and only under conditions. Simply “filling in the new field” is the wrong January strategy.',
            ],
          },
          {
            heading: 'Readiness: What the Studies Show — Samples Labelled',
            paragraphs: [
              'How ready are businesses? Three 2026 surveys, deliberately not blended: YouGov for easybill surveyed 502 German companies in June 2026 (described as representative; the sponsor sells e-invoicing): only 24% had completed the transition, 29% had barely or not started, and 33% had never sent an e-invoice. Quadient/OpinionWay surveyed 308 companies with at least 20 employees in March/April 2026: 56% used no compliant format, only 6% met all requirements by self-assessment — yet 89% were confident about the deadline.',
              'The eurofactura survey (August/September 2026, 471 users analysed, expressly non-representative and rather advanced) shows where daily work sticks: validation is the biggest problem stage at 33.5%, ahead of creation (31.4%) and processing (29.7%). 27.7% of senders do not check outgoing invoices at all, or do not know, and only 18.1% keep the validation report. Even among advanced users, the bottleneck is checking, not creating.',
            ],
            bullets: [
              'YouGov/easybill, n=502, Jun 2026: 24% done, 29% barely started, 33% never sent one.',
              'Quadient/OpinionWay, n=308, Mar/Apr 2026: 56% no compliant format, 6% meet everything, 89% confident.',
              'eurofactura, n=471 users, Aug/Sep 2026, non-representative: validation is problem no. 1 (33.5%).',
            ],
          },
          {
            heading: 'Your PDF Looks Right. The XML Decides.',
            paragraphs: [
              'The most common January failure will not be a format error but a content error inside a formally valid file. Under the BMF guidance of 15 October 2026, all mandatory details belong in the structured XML, and the XML prevails over the PDF image. If the service description exists only in the visible part or in an attachment, the invoice is vulnerable — however perfect the PDF looks. Conversely, a pure business-rule error does not automatically turn a file into a non-e-invoice; what matters is whether a VAT mandatory detail is missing or wrong. In practice, triage in three levels: stop on format errors, correct and reissue on mandatory-detail errors, and fix acceptance errors such as a missing buyer reference (BT-10, rule BR-DE-15) before sending, because recipients will reject them.',
              'The recurring errors are well documented: missing buyer reference/Leitweg-ID (BR-DE-15), missing payment instructions (BR-DE-1), incomplete seller contact details (BR-DE-2 to 7), totals off by one cent because PDF layout and XML aggregation rounded separately (BR-CO-10/15), a wrong specification identifier (BT-24), and ZUGFeRD MINIMUM or BASIC-WL profiles that are not e-invoices at all. Add the DATEV classic: DATEV Upload Mail does not accept pure XRechnung XML; that needs Upload online, Belegtransfer or the e-invoice mailbox. Discovering that at your tax adviser costs you January.',
            ],
            codeExample: {
              label: 'Three files, three verdicts — only the XML counts',
              code: `invoice.pdf             <!-- PDF only, no XML: other invoice -->
invoice.pdf             <!-- ZUGFeRD MINIMUM/BASIC-WL: not an e-invoice -->
  └─ factur-x.xml
invoice.pdf             <!-- ZUGFeRD EN 16931/EXTENDED/XRECHNUNG: e-invoice -->
  └─ factur-x.xml       <!-- this XML decides, not the PDF page -->`,
            },
          },
          {
            heading: 'Year-End Checklist: Separate December, Test January',
            paragraphs: [
              'The good news: the year-end is manageable in a calm sequence. First separate the supply periods, then test one real file per channel — not a vendor sample invoice — and keep the validation report. According to eurofactura only 18.1% do that; those who do have the evidence ready when a customer, tax adviser or tax office asks.',
            ],
            bullets: [
              'Separate 2025/2026 supplies from supplies from 2027; use the 30 June 2027 relief only deliberately and documented.',
              'Clarify your own status: total turnover 2026 above or below €800,000 decides the issuing duty from 1 Jan 2027.',
              'Fix master data once: buyer reference/Leitweg-ID, seller contact, payment details, VAT ID and addresses.',
              'Test one real B2B invoice per channel (email, DATEV, portal/Peppol), plus one credit note and one December-supply case.',
              'Validate outgoing and incoming locally; check the profile (MINIMUM/BASIC-WL is not an e-invoice) and reconcile PDF totals against XML totals.',
              'Clarify the DATEV route per format: Upload Mail for ZUGFeRD PDF, not for pure XRechnung XML.',
              'Re-validate under ZUGFeRD 2.6 rules from 4 January 2027; do not use gross elements in Germany without tax clarification.',
              'Archive the original file and the validation report — a printout or screenshot is not the record.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'The three year-end dates 2026/2027',
          headers: ['Date', 'What applies', 'Who'],
          rows: [
            ['3 Dec 2026', 'BMF relief: other invoice for 2025/2026 supplies until 30 Jun 2027 (FAQ/association letter)', 'Issuers with old supplies'],
            ['1 Jan 2027', 'E-invoice issuing mandate begins', 'Total turnover 2026 over €800,000'],
            ['4 Jan 2027', 'ZUGFeRD 2.6 / Factur-X 1.10 valid', 'All ZUGFeRD users'],
            ['1 Jan 2028', 'Issuing mandate for almost all domestic B2B', 'Also below €800,000'],
          ],
        },
        howToTitle: 'January Test in Four Steps: Validate a Real Invoice Locally',
        howToSteps: [
          { name: 'Export a real invoice', text: 'Create a real B2B invoice in your software as XRechnung (UBL/CII) or ZUGFeRD PDF — not a vendor template.' },
          { name: 'Open it in the TabKlar validator', text: 'Go to /en/tool/e-invoice-validator and select the file; validation runs locally in your browser with no upload of the invoice file.' },
          { name: 'Triage the findings', text: 'Stop on format errors, fix mandatory details in master data, and resolve BT-10/BR-DE-15 and totals (BR-CO-10/15) before sending.' },
          { name: 'Keep the report, then send', text: 'Archive the original file and the validation result, and only send the checked file through the agreed channel.' },
        ],
        faqHeading: 'Frequently Asked Questions on the BMF Relief and ZUGFeRD 2.6',
        faqs: [
          { q: 'Has the e-invoice mandate been postponed to 2028?', a: 'No. There is no postponement law; reporting from November 2026 says the federal government saw no need to change the deadlines. What is new is only the BMF relief for 2025/2026 supplies until 30 June 2027. For supplies from 2027, the issuing mandate applies from 1 January 2027 to businesses over €800,000 total turnover in 2026.' },
          { q: 'Supply in December 2026, invoice in January 2027 — is PDF still allowed?', a: 'Under the BMF FAQ and the 3 December 2026 letter to the tax advisers’ association, yes, if issued and transmitted by 30 June 2027. But that is not a statute; EY flags the uncertain basis. Document the case and clarify with your tax adviser if in doubt.' },
          { q: 'Must I check whether my supplier is over €800,000 turnover?', a: 'No, the BMF clarification imposes no such duty. The wrong format alone does not automatically endanger input VAT deduction if the invoice is complete and correct in content and you could reasonably assume the issuer was entitled to use the transition.' },
          { q: 'What does ZUGFeRD 2.6 change for me from 4 January 2027?', a: 'Updated code lists and validation artefacts, plus new EXTENDED elements such as gross prices. For Germany, FeRD warns against the gross elements and points to the BMF guidance of 15 October 2026. Re-validate your files under the current rules from 4 January instead of keeping old artefacts.' },
        ],
        referencesHeading: 'Sources and References (as of 18 Dec 2026)',
        references: [
          { title: 'E-invoice: BMF with new FAQ and reply to the tax advisers’ association', source: 'EY', year: '2026', url: 'https://www.ey.com/de_de/technical/steuernachrichten/e-rechnung-bmf-mit-neuer-faq-und-einer-antwort-an-den-steuerberaterverband', note: '30 June 2027 relief, input-VAT clarification and the missing statutory basis.' },
          { title: 'E-invoice: BMF creates year-end relief', source: 'Baker Tilly', year: '2026', url: 'https://www.bakertilly.de/beitrag/e-rechnung-bmf-schafft-erleichterungen-fuer-den-jahreswechsel', note: 'Context: FAQ/association letter rather than formal BMF guidance.' },
          { title: 'ZUGFeRD 2.6 (English) — package and validity from 4 Jan 2027', source: 'FeRD – German E-Invoice Forum', year: '2026', url: 'https://www.ferd-net.de/en/downloads/publications/details/zugferd-26-english', note: 'Primary source: package 2 Dec 2026, valid 4 Jan 2027, gross-element warning for Germany.' },
          { title: 'E-invoice mandate study (YouGov, n=502)', source: 'easybill', year: '2026', url: 'https://www.easybill.de/ratgeber/studie-zur-e-rechnungspflicht/', note: '24% transition complete, 29% barely started, 33% never sent one (Jun 2026).' },
          { title: 'E-Invoicing Report Germany 2026 (n=308)', source: 'Quadient / OpinionWay', year: '2026', url: 'https://resources.quadient.com/asset/9b1fddbb-0f73-4d57-8c8e-33a68612353c/Quadient_E-Invoicing_Report_Germany_2026.pdf', note: '56% without a compliant format, 6% meet all requirements (self-assessment).' },
          { title: 'eurofactura survey results (n=471 users, non-representative)', source: 'eurofactura', year: '2026', url: 'https://eurofactura.org/en/neuigkeiten/2026/10/21/results-eurofactura-survey/', note: 'Validation the biggest problem stage (33.5%); only 18.1% keep the validation report.' },
          { title: 'E-invoice FAQ', source: 'German Federal Ministry of Finance (BMF)', year: '2026', url: 'https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-e-rechnung.html', note: 'Official tax-administration FAQ on deadlines, formats and transition rules.' },
        ],
      },
    },
  },
];
