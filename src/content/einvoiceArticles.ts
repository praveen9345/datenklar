import type { GuideArticle } from './articles';

export const EINVOICE_GUIDE_ARTICLES: readonly GuideArticle[] = [
  // 1. BR-DE-15 & BT-10 (Leitweg-ID vs B2B Buyer Reference)
  {
    id: 'br-de-15-leitweg-id-bt10',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-br-de-15-leitweg-id-bt10-beheben',
      'en-GB': 'fix-xrechnung-br-de-15-leitweg-id-bt10',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'br-de-18-skonto-payment-terms', 'einvoice-master-data-iban-vat'],
    locales: {
      'de-DE': {
        title: 'XRechnung-Fehler BR-DE-15 & BT-10 beheben: Leitweg-ID vs. B2B-Käuferreferenz',
        seoTitle: 'BR-DE-15 & BT-10 Leitweg-ID Fehler beheben | TabKlar',
        metaDescription:
          'Warum XRechnungen an Behörden (OZG-RE) und B2B-Kunden an BR-DE-15 scheitern, wie BT-10 korrekt befüllt wird und wie Sie die Leitweg-ID lokal prüfen.',
        keywords: [
          'BR-DE-15 XRechnung Fehler',
          'BT-10 BuyerReference Pflichtfeld',
          'XRechnung B2B ohne Leitweg-ID',
          'OZG-RE Ablehnung BR-DE-15',
          'Leitweg-ID Prüfziffer ISO 7064',
        ],
        excerpt:
          'Praxisbeispiel aus dem Handwerk & Mittelstand: Fehlende oder falsch platzierte Käuferreferenzen (BT-10) in UBL und CII vor dem Portalversand lokal erkennen.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & Auftragsbearbeitung',
        directAnswer:
          'Regel BR-DE-15 verlangt in jeder XRechnung zwingend ein ausgefülltes Element BT-10 (BuyerReference) — im Unterschied zur europäischen Basisnorm EN 16931, in der BT-10 optional ist. Öffentliche Stellen erwarten dort die Leitweg-ID (z. B. 04011000-12345-03); reine B2B-Unternehmen verwenden eine vereinbarte Bestell-, Kostenstellen- oder Kundennummer.',
        sections: [
          {
            heading: 'Praxisbeispiel: Wenn die erste Rathaus-Rechnung an BR-DE-15 scheitert',
            paragraphs: [
              'Die Elektro-Meisterbetrieb Brenner GmbH aus Stuttgart (42 Mitarbeitende) rechnet Wartungsarbeiten an einer städtischen Schule erstmals als XRechnung ab. Das Rechnungsprogramm schreibt die Leitweg-ID „08111000-99104-37“ versehentlich ins Bemerkungsfeld (BT-22) oder in die Bestellnummer (BT-13) statt in BT-10. Beim Hochladen auf dem Landesportal wird die XML-Datei sofort mit [BR-DE-15] zurückgewiesen.',
              'Genau derselbe Abbruch passiert häufig bei reinen B2B-Rechnungen an Industriekunden: Private GmbHs besitzen keine Leitweg-ID, erwarten aber eine XRechnung. Bleibt cbc:BuyerReference bzw. ram:BuyerReference leer, meldet die KoSIT-Prüfung einen kritischen Fehler.',
            ],
            codeExample: {
              label: 'UBL 2.1 Beispiel: Fehlerhaftes leeres Element vs. gültige Angabe in BT-10',
              code: `<!-- Fehler: BR-DE-15 (leeres oder fehlendes Element) -->
<cbc:BuyerReference/>

<!-- Korrekt (B2G Behörde mit Leitweg-ID): -->
<cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>

<!-- Korrekt (B2B Privatunternehmen mit vereinbarter Referenz): -->
<cbc:BuyerReference>KST-4100-WERK2</cbc:BuyerReference>`,
            },
            bullets: [
              'B2G (Bund, Länder, Kommunen): Leitweg-ID inklusive aller Bindestriche und zweistelliger Modulo-97-10-Prüfziffer am Ende exakt übernehmen.',
              'B2B (Privatwirtschaft): Eine vom Empfänger vorgegebene Kundennummer, Bestellnummer oder Kostenstelle in BT-10 eintragen.',
              'Lokal prüfen statt hochladen: TabKlar meldet BR-DE-15 samt exakter XPath-Fundstelle sowie den getrennten Hinweis TK-PL-BUYER-REF-MISSING direkt im Browser.',
            ],
          },
          {
            heading: 'Unterschied zwischen EN 16931 Core und XRechnung 3.0 bei BT-10',
            paragraphs: [
              'Viele ERP-Schnittstellen exportieren zunächst nach EN 16931 Core, bei der BT-10 nur bedingt erforderlich ist, ändern dann aber die Spezifikationskennung (BT-24) auf XRechnung 3.0. Erst durch dieses Profil greift BR-DE-15 als verpflichtende deutsche Geschäftsregel.',
              'In TabKlar lässt sich neben der automatischen Profil-Erkennung gezielt zwischen XRechnung 3.0 und CEN EN 16931 umschalten, um exakt nachzuvollziehen, ob ein Export nur an deutschen CIUS-Zusatzregeln scheitert.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-10 (Käuferreferenz) im Vergleich nach Empfänger- und Syntaxtyp',
          headers: ['Empfängertyp', 'Erwarteter Wert in BT-10', 'XML-Pfad (UBL 2.1 / CII D16B)'],
          rows: [
            ['Öffentlicher Auftraggeber (B2G)', 'Leitweg-ID (z. B. 04011000-12345-03)', 'cbc:BuyerReference / ram:BuyerReference'],
            ['Privatunternehmen (B2B XRechnung)', 'Kostenstelle, Abteilungs- oder Kundennummer', 'cbc:BuyerReference / ram:BuyerReference'],
            ['EU-Standard ohne XRechnung (EN 16931)', 'Empfohlen, sofern keine BR-DE-Regeln aktiv', 'Profil-Steuerung über BT-24 (CustomizationID)'],
          ],
        },
        howToTitle: 'BR-DE-15 in vier Schritten lokal erkennen und beheben',
        howToSteps: [
          {
            name: 'XML lokal in TabKlar laden',
            text: 'Öffnen Sie den TabKlar E-Rechnungs-Prüfer und wählen Sie die betroffene UBL- oder CII-XML-Datei auf Ihrem Rechner aus.',
          },
          {
            name: 'Prüfergebnis auf BR-DE-15 & BT-10 kontrollieren',
            text: 'Prüfen Sie in der Fehlerliste, ob BR-DE-15 gemeldet wird und öffnen Sie den Korrektur-Leitfaden zu BT-10.',
          },
          {
            name: 'Referenz im Kundenstamm Ihres ERP hinterlegen',
            text: 'Tragen Sie die Leitweg-ID oder vereinbarte B2B-Käuferreferenz direkt im vorgesehenen Pflichtfeld (nicht im Betreff) Ihres Rechnungsprogramms ein.',
          },
          {
            name: 'Neu exportierte XML erneut lokal gegenprüfen',
            text: 'Exportieren Sie das XML neu und prüfen Sie im Browser, bis BR-DE-15 mit 0 Fehlern verschwindet.',
          },
        ],
        faqHeading: 'Häufige Fragen zu BR-DE-15 und der Leitweg-ID',
        faqs: [
          {
            q: 'Prüft BR-DE-15 auch, ob meine Leitweg-ID beim Empfänger existiert?',
            a: 'Nein. BR-DE-15 prüft technisch nur, dass BT-10 nicht leer ist. Tippfehler in den Ziffern oder der Prüfziffer führen im Behördenportal trotzdem zur Abweisung, weshalb ein Abgleich mit dem Auftrag essenziell bleibt.',
          },
          {
            q: 'Darf im B2B-Geschäft „keine“ oder „0000“ in BT-10 stehen?',
            a: 'Platzhalter erfüllen zwar technisch die Nicht-Leer-Prüfung, verhindern beim Empfänger aber oft die automatische Zuordnung im Einkauf. Nutzen Sie stets die vom Geschäftspartner gewünschte Referenz.',
          },
          {
            q: 'Wo finde ich die Käuferreferenz in einer UN/CEFACT-CII-Datei?',
            a: 'Im CII-XML liegt BT-10 unter rsm:SupplyChainTradeTransaction / ram:ApplicableHeaderTradeAgreement / ram:BuyerReference.',
          },
        ],
        referencesHeading: 'Offizielle Grundlagen & Normen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Nationale Geschäftsregel BR-DE-15',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verbindliche Definition der Käuferreferenz BT-10 in der deutschen CIUS.',
          },
          {
            title: 'Leitweg-ID Spezifikation & ISO/IEC 7064 Modulo 97-10',
            source: 'KoSIT / Bundesministerium des Innern',
            year: '2025',
            url: 'https://www.e-rechnung-bund.de/e-rechnung/leitweg-id/',
            note: 'Aufbau aus Grobadressierung, Feinadressierung und zweistelliger Prüfziffer.',
          },
          {
            title: 'CEN EN 16931-1 Semantisches Datenmodell (BT-10 Buyer Reference)',
            source: 'CEN TC 434 / Connecting Europe',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Europäische Normdefinition von BT-10 als optionales Feld außerhalb nationaler CIUS-Regeln.',
          },
        ],
      },
      'en-GB': {
        title: 'How to Fix XRechnung Error BR-DE-15 (Missing BT-10 Buyer Reference / Leitweg-ID)',
        seoTitle: 'Fix XRechnung BR-DE-15 & BT-10 Leitweg-ID Errors | TabKlar',
        metaDescription:
          'Why German public-sector portals and B2B buyers reject XML invoices with BR-DE-15, how BT-10 differs between B2G and B2B, and how to validate XML locally.',
        keywords: [
          'fix BR-DE-15 XRechnung error',
          'BT-10 BuyerReference mandatory Germany',
          'Leitweg-ID XRechnung B2B vs B2G',
          'OZG-RE rejection BuyerReference',
          'validate XRechnung BT-10 locally',
        ],
        excerpt:
          'Real-world contractor and supplier scenario: spot missing or misplaced BT-10 buyer references in UBL 2.1 and CII XML before gateway submission.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Rule BR-DE-15 makes BT-10 (BuyerReference) strictly mandatory in German XRechnung 3.0 invoices, even though base European EN 16931 leaves BT-10 optional. German public authorities require a structured Leitweg-ID (such as 04011000-12345-03), whereas private German B2B buyers expect an agreed cost centre, order code or customer number.',
        sections: [
          {
            heading: 'Real-World Case: Why First-Time Public & German Corporate Invoices Bounce',
            paragraphs: [
              'A Stuttgart electrical maintenance supplier (42 staff) bills a municipal building authority via XML for the first time. Their billing export writes the authority’s Leitweg-ID ("08111000-99104-37") into the free-text note field (BT-22) instead of cbc:BuyerReference (BT-10). The federal/state intake portal immediately returns a [BR-DE-15] rejection.',
              'Cross-border EU and UK suppliers billing private German GmbHs encounter the same failure: because private companies do not hold a public Leitweg-ID, billing teams leave BT-10 blank while still exporting with the XRechnung 3.0 CustomizationID (BT-24).',
            ],
            codeExample: {
              label: 'UBL 2.1 Example: Failing Empty Element vs Valid BT-10 Values',
              code: `<!-- Invalid: triggers BR-DE-15 -->
<cbc:BuyerReference/>

<!-- Valid for German public sector (Leitweg-ID): -->
<cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>

<!-- Valid for private B2B customer (agreed cost-centre/account reference): -->
<cbc:BuyerReference>KST-4100-WERK2</cbc:BuyerReference>`,
            },
            bullets: [
              'B2G public entities: Copy the complete Leitweg-ID including hyphens and the trailing 2-digit check value.',
              'B2B private buyers: Request their internal reference, cost centre or PO number for BT-10.',
              'Verify in browser RAM: TabKlar reports BR-DE-15, the exact XPath node and the separate TK-PL-BUYER-REF-MISSING advisory locally.',
            ],
          },
          {
            heading: 'Why EN 16931 Core Passes Where XRechnung 3.0 Fails',
            paragraphs: [
              'Standard EU EN 16931 treats BT-10 as optional unless a national profile tightens it. When your ERP stamps XRechnung 3.0 into BT-24 (CustomizationID), KoSIT CIUS rules activate automatically.',
              'Inside TabKlar, you can toggle the validation target between Auto-detect, XRechnung 3.0 and CEN EN 16931 locally to verify whether only German national routing fields are missing.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'BT-10 requirements across German B2G, German B2B and Core EN 16931 profiles',
          headers: ['Recipient Type', 'Expected Value in BT-10', 'XML Path (UBL 2.1 / CII D16B)'],
          rows: [
            ['German Public Authority (B2G)', 'Leitweg-ID (e.g. 04011000-12345-03)', 'cbc:BuyerReference / ram:BuyerReference'],
            ['German B2B Using XRechnung', 'Customer account, PO or cost-centre ID', 'cbc:BuyerReference / ram:BuyerReference'],
            ['Cross-Border EU EN 16931 Core', 'Optional unless buyer CIUS requires it', 'Controlled via BT-24 CustomizationID'],
          ],
        },
        howToTitle: 'Fix BR-DE-15 in Four Local Browser Steps',
        howToSteps: [
          {
            name: 'Load your invoice XML locally',
            text: 'Open the TabKlar E-Invoice Validator and choose your UBL or CII XML file without uploading it anywhere.',
          },
          {
            name: 'Confirm BR-DE-15 & BT-10 findings',
            text: 'Inspect the Findings tab for rule BR-DE-15 and expand the built-in BT-10 correction guide.',
          },
          {
            name: 'Populate customer master data in your ERP',
            text: 'Save the buyer’s Leitweg-ID or internal buyer reference in your ERP’s BuyerReference field rather than invoice notes.',
          },
          {
            name: 'Re-export and verify zero official errors',
            text: 'Re-run local validation on the regenerated XML until BR-DE-15 clears cleanly.',
          },
        ],
        faqHeading: 'Frequently Asked Questions About BR-DE-15',
        faqs: [
          {
            q: 'Does BR-DE-15 confirm that a Leitweg-ID exists at the public agency?',
            a: 'No. BR-DE-15 strictly verifies that BT-10 contains a non-empty string. Typos in digits still cause portal routing rejections, so verify the ID against the official tender or purchase order.',
          },
          {
            q: 'Can we fill dummy text like "N/A" for B2B buyers?',
            a: 'While a placeholder technically clears non-empty XML checks, automated AP systems use BT-10 for workflow routing. Always use an agreed buyer reference.',
          },
          {
            q: 'Where is BT-10 located inside UN/CEFACT CII XML?',
            a: 'In CII D16B files, BT-10 sits at rsm:SupplyChainTradeTransaction / ram:ApplicableHeaderTradeAgreement / ram:BuyerReference.',
          },
        ],
        referencesHeading: 'Standards & Technical References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Business Rule BR-DE-15',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Authoritative German national rule requiring BT-10 Buyer Reference.',
          },
          {
            title: 'Leitweg-ID Specification & ISO/IEC 7064 Check Digits',
            source: 'German Federal Ministry of the Interior (BMI)',
            year: '2025',
            url: 'https://www.e-rechnung-bund.de/e-rechnung/leitweg-id/',
            note: 'Structural rules for public routing identifiers in Germany.',
          },
          {
            title: 'CEN EN 16931-1 Semantic Model & Schematron Validation Artefacts',
            source: 'CEN TC 434 / Connecting Europe',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Base European data model defining BT-10 outside national CIUS constraints.',
          },
        ],
      },
    },
  },

  // 2. BR-DE-18 & #SKONTO# Payment Terms Syntax
  {
    id: 'br-de-18-skonto-payment-terms',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-skonto-richtig-angeben-br-de-18',
      'en-GB': 'xrechnung-skonto-early-payment-discount-br-de-18',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-15-leitweg-id-bt10', 'br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'Skonto in der XRechnung richtig angeben: Fehler BR-DE-18 & #SKONTO#-Syntax lösen',
        seoTitle: 'XRechnung Skonto & Fehler BR-DE-18 lösen | TabKlar',
        metaDescription:
          'So vermeiden Sie Ablehnungen bei BR-DE-18: Exakte #SKONTO#-Zeilensyntax in BT-20 (Großbuchstaben, Punkt statt Komma, zwei Nachkommastellen) lokal vorab prüfen.',
        keywords: [
          'BR-DE-18 XRechnung Skonto',
          'SKONTO TAGE PROZENT Syntax BT-20',
          'XRechnung Zahlungsbedingungen Fehler',
          'Skonto Punkt statt Komma XML',
          'KoSIT BR-DE-18 prüfen',
        ],
        excerpt:
          'Warum Freitext wie „2 % Skonto binnen 14 Tagen“ zur technischen Zurückweisung führt und wie Großhandel & Bau ihre Skontozeilen lokal gegen BR-DE-18 prüfen.',
        directAnswerHeading: 'Kurzantwort für Faktura & Debitoren',
        directAnswer:
          'Weil die europäische Norm EN 16931 kein eigenes Skonto-Feld kennt, verlangt XRechnung bei Skontohinweisen in BT-20 (PaymentTerms) eine maschinenlesbare Zeichenkette wie #SKONTO#TAGE=14#PROZENT=2.00#. Deutsche Kommas (2,00), fehlende Nachkommastellen (2 statt 2.00) oder Kleinbuchstaben lösen unmittelbar den Schematron-Fehler BR-DE-18 aus.',
        sections: [
          {
            heading: 'Praxisbeispiel: Wenn ein gewohnter Rechnungstext den XML-Eingang blockiert',
            paragraphs: [
              'Die Südwest Großhandel KG aus Mannheim gewährt ihren B2B-Stammkunden traditionell „2 % Skonto bei Zahlung innerhalb von 14 Tagen, netto 30 Tage“. Beim Wechsel auf XRechnung exportiert die Warenwirtschaft diesen Satz direkt in das Feld BT-20 — oder schreibt #SKONTO#TAGE=14#PROZENT=2,0# mit deutschem Komma.',
              'Auf Kundenseite bricht die automatische Rechnungsverarbeitung wegen Regel BR-DE-18 sofort ab. Denn sobald ein #SKONTO#-Muster erkannt wird — oder Zahlungsbedingungen maschinell ausgewertet werden — müssen Großbuchstaben, Gleichheitszeichen, Punkt-Dezimalzahlen mit exakt zwei Nachkommastellen sowie abschließende Rautezeichen exakt stimmen.',
            ],
            codeExample: {
              label: 'UBL 2.1 PaymentTerms (BT-20): Fehlerhaft vs. XRechnung-3.0-konform',
              code: `<!-- Fehler: BR-DE-18 (Komma, fehlende 2 Nachkommastellen & Leerzeichen) -->
<cbc:Note>#SKONTO#TAGE=14#PROZENT=2,0# 2% bei Zahlung binnen 14 Tagen</cbc:Note>

<!-- Korrekt: jede Skonto-Zeile in eigenen #...#-Blöcken mit Zeilenumbruch -->
<cbc:Note>#SKONTO#TAGE=14#PROZENT=2.00#
#SKONTO#TAGE=30#PROZENT=0.00#</cbc:Note>

<!-- Korrekt mit Basisbetrag: -->
<cbc:Note>#SKONTO#TAGE=10#PROZENT=3.00#BASISBETRAG=1190.00#</cbc:Note>`,
            },
            bullets: [
              'Nur Großbuchstaben für Schlüsselwörter (#SKONTO#, TAGE=, PROZENT=, BASISBETRAG=).',
              'Dezimaltrennzeichen immer als Punkt mit genau zwei Nachkommastellen (2.00 statt 2 oder 2,00).',
              'Keine Leerzeichen innerhalb der #SKONTO#-Zeile und bei mehreren Zeilen zwingend ein eigener Zeilenumbruch je Skontostufe.',
              'Freitext-Zahlungsziele ohne #SKONTO# vor Versand mit dem lokalen XRechnung-Validator auf unerwünschte Musterkonflikte testen.',
            ],
          },
          {
            heading: 'Warum viele Online-Konverter Skonto stillschweigend verwerfen',
            paragraphs: [
              'Einige einfache PDF-zu-XML-Tools streichen Zahlungsbedingungen komplett oder lassen fehlerhafte Skontozeilen ohne Schematron-Prüfung durch, sodass der Abbruch erst beim Einkaufsportal des Kunden auffällt.',
              'TabKlar führt die komplette gebündelte XRechnung-3.0.2-Schematron-Prüfung (Bundle v2026-08-31) direkt im Browser aus und zeigt exakt den betroffenen BT-20-Knoten an.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Häufige Schreibfehler bei #SKONTO# und ihre Korrektur nach BR-DE-18',
          headers: ['Fehlertyp in BT-20', 'Beispiel (ungültig)', 'Gültiges Format nach XRechnung 3.0'],
          rows: [
            ['Komma statt Punkt', '#SKONTO#TAGE=14#PROZENT=2,00#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Nur eine Nachkommastelle', '#SKONTO#TAGE=14#PROZENT=2#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Kleinbuchstaben / Leerzeichen', '#Skonto# TAGE=14 #PROZENT=2.00#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Basisbetrag falsch formatiert', 'BASISBETRAG=1.000,00', 'BASISBETRAG=1000.00'],
          ],
        },
        howToTitle: 'Skontozeilen vor Rechnungsversand in 4 Schritten prüfen',
        howToSteps: [
          {
            name: 'XML lokal im TabKlar-Prüfer auswählen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und laden Sie Ihren ERP-Export (.xml) ohne Upload in den Browser.',
          },
          {
            name: 'Zielprofil XRechnung 3.0 prüfen',
            text: 'Lassen Sie die automatische Erkennung aktiv oder wählen Sie gezielt XRechnung 3.0, damit BR-DE-18 ausgeführt wird.',
          },
          {
            name: 'BT-20-Textbaustein im ERP bereinigen',
            text: 'Passen Sie bei einem BR-DE-18-Treffer Ihre Zahlungsbedingungs-Vorlage exakt auf Punkt-Notation und zwei Nachkommastellen an.',
          },
          {
            name: 'Nach erneutem Export verifizieren',
            text: 'Testen Sie die aktualisierte XML-Datei noch einmal lokal bis zum Status „Technisch gültig“.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Skonto & BR-DE-18',
        faqs: [
          {
            q: 'Muss ich immer eine #SKONTO#-Zeile angeben?',
            a: 'Nein. Wenn Sie kein Skonto gewähren, genügt ein reguläres Zahlungsziel (z. B. „Zahlbar innerhalb von 30 Tagen ohne Abzug“). Sobald Sie jedoch #SKONTO#-Syntax einsetzen, greift die strenge Schreibregel BR-DE-18.',
          },
          {
            q: 'Darf bei BASISBETRAG ein Tausenderpunkt stehen?',
            a: 'Nein. Wie bei allen XML-Beträgen dürfen auch im optionalen Feld BASISBETRAG keine Tausenderpunkte und keine Kommas vorkommen (z. B. 1250.50).',
          },
          {
            q: 'Gilt BR-DE-18 sowohl für UBL als auch für CII?',
            a: 'Ja. In UBL betrifft die Prüfung cac:PaymentTerms/cbc:Note, in UN/CEFACT CII ram:ApplicableTradePaymentTerms/ram:Description.',
          },
        ],
        referencesHeading: 'Normative Quellen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Spezifikation Skonto (BR-DE-18)',
            source: 'KoSIT – Koordinierungsstelle für IT-Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Syntaxdefinition für frühe Zahlungsabzüge in Payment Terms (BT-20).',
          },
          {
            title: 'CEN EN 16931-1 Business Term BT-20 Payment Terms',
            source: 'Connecting Europe / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Semantische Einordnung von Zahlungsbedingungen auf Dokumentenebene.',
          },
          {
            title: 'XML Schema Part 2: Datatypes (xs:decimal)',
            source: 'W3C Recommendation',
            year: '2012',
            url: 'https://www.w3.org/TR/xmlschema-2/#decimal',
            note: 'Punkt als einzig zulässiges Dezimaltrennzeichen in technischen XML-Werten.',
          },
        ],
      },
      'en-GB': {
        title: 'Fixing XRechnung Early-Payment Discount Errors (BR-DE-18 & #SKONTO# Syntax)',
        seoTitle: 'Fix XRechnung Skonto Error BR-DE-18 in BT-20 | TabKlar',
        metaDescription:
          'Avoid German XRechnung payment-term rejections under BR-DE-18: validate #SKONTO#TAGE=...#PROZENT=...# syntax in BT-20 locally inside your browser.',
        keywords: [
          'BR-DE-18 XRechnung Skonto error',
          'SKONTO TAGE PROZENT BT-20 syntax',
          'German e-invoice early payment discount XML',
          'KoSIT BR-DE-18 validator',
          'validate XRechnung payment terms locally',
        ],
        excerpt:
          'Why prose discount lines break German XML intake gateways and how wholesale and construction suppliers validate exact #SKONTO# lines offline.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Because European norm EN 16931 lacks a dedicated structured early-payment discount element, German XRechnung relies on a strict BT-20 string pattern such as #SKONTO#TAGE=14#PROZENT=2.00#. Using commas instead of decimal dots (2,00), omitting two decimal places (2 instead of 2.00), or adding extra spaces triggers an immediate BR-DE-18 validation failure.',
        sections: [
          {
            heading: 'Real-World Example: A Traditional Payment Clause Blocking Settlement',
            paragraphs: [
              'A Mannheim wholesale supplier (Südwest Großhandel KG) routinely grants B2B trade customers "2% Skonto within 14 days, 30 days net". When exporting to XRechnung, their ERP either outputs #SKONTO#TAGE=14#PROZENT=2,0# with a European decimal comma or appends free text onto the same line.',
              'The customer’s automated accounts-payable validator immediately rejects the invoice under KoSIT rule BR-DE-18: keywords must be uppercase, percentages must carry dot notation with exactly two decimal digits, and each discount tier requires its own newline-delimited #SKONTO# block.',
            ],
            codeExample: {
              label: 'UBL 2.1 PaymentTerms (BT-20): Invalid vs Compliant Syntax',
              code: `<!-- Invalid: triggers BR-DE-18 (comma decimal, trailing prose) -->
<cbc:Note>#SKONTO#TAGE=14#PROZENT=2,0# 2% discount within 14 days</cbc:Note>

<!-- Valid: strict uppercase keywords, dot-two-decimals, newline per tier -->
<cbc:Note>#SKONTO#TAGE=14#PROZENT=2.00#
#SKONTO#TAGE=30#PROZENT=0.00#</cbc:Note>

<!-- Valid with custom base amount: -->
<cbc:Note>#SKONTO#TAGE=10#PROZENT=3.00#BASISBETRAG=1190.00#</cbc:Note>`,
            },
            bullets: [
              'Strict uppercase keywords: #SKONTO#, TAGE=, PROZENT= and optional BASISBETRAG=.',
              'Exact dot decimals with two trailing digits: 2.00 (never 2, never 2,00).',
              'Zero spaces inside each #SKONTO# line and separate line breaks for multi-tier terms.',
              'Local browser check: TabKlar executes pinned KoSIT XRechnung 3.0.2 Schematron rules inside a Web Worker.',
            ],
          },
          {
            heading: 'Why Generic XML Syntax Checks Miss BR-DE-18',
            paragraphs: [
              'Well-formed XML and UBL/CII XSD schema checks only verify that PaymentTerms contains text—they cannot parse German #SKONTO# rules. Only a full Schematron engine catches BR-DE-18 before invoice delivery.',
              'TabKlar combines libxml2-wasm XSD validation with SaxonJS Schematron rules directly in browser RAM so sensitive customer payment terms never leave your laptop.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Common BT-20 #SKONTO# formatting mistakes vs compliant patterns',
          headers: ['Error Cause', 'Rejected Example', 'Compliant XRechnung Pattern'],
          rows: [
            ['Comma decimal separator', '#SKONTO#TAGE=14#PROZENT=2,00#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Missing decimal places', '#SKONTO#TAGE=14#PROZENT=2#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Mixed case / spaces', '#Skonto# TAGE=14 #PROZENT=2.00#', '#SKONTO#TAGE=14#PROZENT=2.00#'],
            ['Formatted base amount', 'BASISBETRAG=1.000,00', 'BASISBETRAG=1000.00'],
          ],
        },
        howToTitle: 'Validate Early-Payment Discount Terms Locally',
        howToSteps: [
          {
            name: 'Open your XML export in TabKlar',
            text: 'Go to /en/tool/e-invoice-validator and load your UBL or CII XML invoice in volatile browser memory.',
          },
          {
            name: 'Keep XRechnung 3.0 rules active',
            text: 'Leave Auto-detect on or select XRechnung 3.0 so KoSIT BR-DE rules including BR-DE-18 execute.',
          },
          {
            name: 'Correct your ERP payment-term template',
            text: 'When BR-DE-18 triggers, update your ERP master template to dot-formatted two-decimal #SKONTO# syntax.',
          },
          {
            name: 'Re-run local validation',
            text: 'Re-export the invoice and verify that the validator returns Technically valid.',
          },
        ],
        faqHeading: 'FAQ on XRechnung Skonto & BR-DE-18',
        faqs: [
          {
            q: 'Is #SKONTO# syntax mandatory if no early-payment discount applies?',
            a: 'No. Standard net payment clauses without discounts work as plain text in BT-20. The strict #SKONTO# grammar is enforced when using structured Skonto lines in XRechnung.',
          },
          {
            q: 'Are thousands separators allowed in BASISBETRAG?',
            a: 'No. Write plain decimal values such as BASISBETRAG=1250.50 without commas or grouping dots.',
          },
          {
            q: 'Does BR-DE-18 apply to both UBL and CII?',
            a: 'Yes. It validates PaymentTerms/Note in UBL 2.1 and ApplicableTradePaymentTerms/Description in UN/CEFACT CII.',
          },
        ],
        referencesHeading: 'Standards & Official References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – BR-DE-18 Skonto Rules',
            source: 'KoSIT – Coordination Office for IT Standards',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Specification of structured early-payment terms in BT-20.',
          },
          {
            title: 'CEN EN 16931-1 Payment Terms (BT-20)',
            source: 'Connecting Europe / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Semantic definition for invoice payment terms across EU e-invoicing.',
          },
          {
            title: 'W3C XML Schema Part 2: xs:decimal Lexical Space',
            source: 'W3C',
            year: '2012',
            url: 'https://www.w3.org/TR/xmlschema-2/#decimal',
            note: 'Underlying XML standard prohibiting commas and thousands separators.',
          },
        ],
      },
    },
  },

  // 3. BR-CO-10, BR-CO-15, BR-CO-17 & BR-S-08 Decimal Rounding Drift
  {
    id: 'br-co-15-rounding-vat-mismatch',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-rundungsfehler-br-co-10-br-co-15-br-s-08-loesen',
      'en-GB': 'fix-en16931-rounding-errors-br-co-10-br-co-15',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 7,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['stornorechnung-creditnote-381-xrechnung', 'check-xrechnung-locally', 'ubl-vs-cii-xrechnung-erp-datev'],
    locales: {
      'de-DE': {
        title: '1-Cent-Rundungsfehler in XRechnung lösen: BR-CO-10, BR-CO-15 & BR-S-08 einfach erklärt',
        seoTitle: 'XRechnung Rundungsfehler BR-CO-10 & BR-CO-15 lösen | TabKlar',
        metaDescription:
          'Warum 1 Cent Unterschied zwischen Positionssumme, Steueraufschlüsselung und Bruttobetrag zu BR-CO-10, BR-CO-15 oder BR-S-08 führt — lokal prüfbar mit decimal.js.',
        keywords: [
          'BR-CO-15 XRechnung Fehler',
          'BR-CO-10 Sum of invoice line net amounts',
          'BR-CO-17 TaxSubtotal Rundung',
          'BR-S-08 Bemessungsgrundlage USt',
          'E-Rechnung 1 Cent Rundungsdifferenz',
        ],
        excerpt:
          'Praxisfall aus Logistik & Großhandel: Wie einzelne Zeilenrundungen vs. Gruppensteuerberechnung EN-16931-Fehler auslösen und wie die TabKlar-Rechenprüfung den Cent-Fehler lokal findet.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Admins',
        directAnswer:
          'Die Fehler BR-CO-10, BR-CO-15, BR-CO-17 und BR-S-08 entstehen fast immer, wenn ein ERP-System die Umsatzsteuer pro Einzelposition auf zwei Nachkommastellen rundet und addiert, EN 16931 aber die Berechnung aus der Netto-Bemessungsgrundlage je Steuersatz (BT-116 × BT-119 / 100) fordert — oder wenn Zahlen mit deutschem Komma statt Dezimalpunkt exportiert werden.',
        sections: [
          {
            heading: 'Praxisbeispiel: 40 Palettenpositionen und 0,01 € Abweichung in BT-110',
            paragraphs: [
              'Die Alpenblick Logistik GmbH in München rechnet monatlich Sammelrechnungen mit 40 Einzelpositionen (z. B. je 12,34 € × 3 Stk. = 37,02 €) ab. Während das Alt-System die 19 % USt je Zeile berechnet und kaufmännisch rundet, addiert die Steueraufschlüsselung (TaxSubtotal) auf Gesamtebene auf einen Cent anders als das Feld LegalMonetaryTotal/TaxInclusiveAmount.',
              'Beim Versand nach EN 16931 schlagen unmittelbar BR-CO-15 (BT-112 ≠ BT-109 + BT-110), BR-CO-14 (BT-110 ≠ Summe BT-117) oder BR-CO-17 an. Oft kommen bei Eigenentwicklungen noch deutsche Dezimalkommas (120,50) in xs:decimal-Feldern hinzu (von TabKlar gesondert als TK-DECIMAL-LEXICAL gemeldet).',
            ],
            codeExample: {
              label: 'UBL LegalMonetaryTotal vs. TaxSubtotal: Rechenkette BT-106 bis BT-115',
              code: `<cac:TaxTotal>
  <!-- BT-110: exakt Summe aller BT-117-Werte -->
  <cbc:TaxAmount currencyID="EUR">281.47</cbc:TaxAmount>
  <cac:TaxSubtotal>
    <!-- BT-116 = Summe aller S-19%-Nettozeilen -->
    <cbc:TaxableAmount currencyID="EUR">1481.40</cbc:TaxableAmount>
    <!-- BT-117 = round(1481.40 * 19 / 100, 2) = 281.47 -->
    <cbc:TaxAmount currencyID="EUR">281.47</cbc:TaxAmount>
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent>...</cac:TaxCategory>
  </cac:TaxSubtotal>
</cac:TaxTotal>
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">1481.40</cbc:LineExtensionAmount> <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1481.40</cbc:TaxExclusiveAmount>  <!-- BT-109 -->
  <cbc:TaxInclusiveAmount currencyID="EUR">1762.87</cbc:TaxInclusiveAmount>  <!-- BT-112 = 1481.40 + 281.47 -->
  <cbc:PayableAmount currencyID="EUR">1762.87</cbc:PayableAmount>       <!-- BT-115 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Exakte Dezimal-Engine: TabKlar rechnet im Reiter „Rechenprüfung“ mit 34-stelliger Dezimalarithmetik (decimal.js 10.6.0) statt fehleranfälliger binärer Gleitkommazahlen.',
              'Komplett-Abgleich: Geprüft werden BR-CO-10 (BT-106 vs Summe BT-131), BR-CO-13 (Nachlässe/Zuschläge), BR-CO-14 (BT-110 vs BT-117), BR-CO-15 (BT-112) und BR-CO-16 (BT-115).',
              'Prüfung vor dem Versand: Spüren Sie den exakt betroffenen Cent in Sekunden auf Ihrem eigenen Gerät auf.',
            ],
          },
          {
            heading: 'Warum ein Rundungsbetrag (BT-114) im Ausnahmefall hilft',
            paragraphs: [
              'Falls eine gedruckte oder kassenseitig fixierte Bruttosumme minimal von der addierten Steuer abweicht, sieht EN 16931 ausschließlich das Feld PayableRoundingAmount (BT-114) zwischen BT-112 und BT-115 vor — niemals das heimliche Verändern von BT-112 gegenüber BT-109 + BT-110.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die fünf häufigsten EN-16931-Rechenregeln im Überblick',
          headers: ['Regel-ID', 'Mathematische Bedingung', 'Typische Ursache im ERP'],
          rows: [
            ['BR-CO-10', 'BT-106 = Σ BT-131', 'Fehlende Zeile oder Zeilenrundung weicht von Kopfsumme ab'],
            ['BR-CO-13', 'BT-109 = BT-106 − BT-107 + BT-108', 'Dokumentenrabatt/-zuschlag nicht korrekt verrechnet'],
            ['BR-CO-14', 'BT-110 = Σ BT-117', 'Kopf-USt. weicht von TaxSubtotal-Summe ab'],
            ['BR-CO-15', 'BT-112 = BT-109 + BT-110', 'Bruttosumme nach Einzelzeilensteuer statt Nettosumme + Gesamtsteuer'],
            ['BR-S-08', 'BT-116 = Σ Netto-Zeilen (Kat. S) − Nachl. + Zuschl.', 'Steuerklasse der Position passt nicht zum TaxSubtotal'],
          ],
        },
        howToTitle: 'Rundungsfehler im TabKlar-Reiter „Rechenprüfung“ aufspüren',
        howToSteps: [
          {
            name: 'XML-Rechnung im lokalen Prüfer laden',
            text: 'Wählen Sie Ihre XML-Datei unter /de/werkzeug/e-rechnung-pruefen aus und starten Sie die Validierung.',
          },
          {
            name: 'Reiter „Rechenprüfung“ öffnen',
            text: 'Vergleichen Sie dort Spalte für Spalte den im XML übergebenen Betrag mit dem exakt per decimal.js berechneten Sollwert.',
          },
          {
            name: 'Steuergruppen-Rundung oder Kommas im ERP beheben',
            text: 'Stellen Sie Ihr ERP auf Steuergruppen-Berechnung (BT-116 × Satz) um oder korrigieren Sie lokale Kommazahlen auf Punkt-Notation.',
          },
          {
            name: 'Neue Datei bis zur 0,00-€-Abweichung prüfen',
            text: 'Laden Sie die korrigierte XML erneut lokal hoch, bis alle BR-CO-Prüfungen grün sind.',
          },
        ],
        faqHeading: 'Häufige Fragen zu EN-16931-Rundungsregeln',
        faqs: [
          {
            q: 'Warum nutzt TabKlar decimal.js statt normaler JavaScript-Zahlen?',
            a: 'Binäre Gleitkommazahlen (IEEE 754) können z. B. bei 0.1 + 0.2 Rundungsartefakte erzeugen. decimal.js arbeitet dezimalexakt mit 34 Stellen Präzision, damit Cent-Differenzen niemals falsch gemeldet werden.',
          },
          {
            q: 'Welche Fehlermeldung erscheint bei einem deutschen Komma im XML?',
            a: 'Sowohl die XSD-Prüfung als auch TabKlars lexikalische Prüfung (TK-DECIMAL-LEXICAL) weisen Kommas oder Tausenderpunkte in Betrags- und Mengenfeldern sofort ab.',
          },
          {
            q: 'Werden auch Nachlässe (BT-107) und Vorauszahlungen (BT-113) eingerechnet?',
            a: 'Ja. TabKlar berücksichtigt Positionen (BT-131), Nachlässe (BT-107), Zuschläge (BT-108), Vorauszahlungen (BT-113) sowie Rundungsbeträge (BT-114) vollständig.',
          },
        ],
        referencesHeading: 'Technische Spezifikationen',
        references: [
          {
            title: 'CEN EN 16931 Schematron Rules BR-CO-10 bis BR-CO-17 & BR-S-08',
            source: 'Connecting Europe / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Verbindliche europäische Berechnungs- und Rundungsvorgaben.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Rounding and Calculation Guidelines',
            source: 'OpenPeppol AISBL',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Best Practices zu Gruppensteuerberechnung und PayableRoundingAmount (BT-114).',
          },
          {
            title: 'W3C XML Schema Decimal Datatype',
            source: 'W3C',
            year: '2012',
            url: 'https://www.w3.org/TR/xmlschema-2/#decimal',
            note: 'Grundlage für die lexikalische Prüfung von Mengenangaben und Beträgen.',
          },
        ],
      },
      'en-GB': {
        title: 'Fixing €0.01 Rounding & VAT Mismatches in EN 16931 XML (BR-CO-10, BR-CO-15 & BR-S-08)',
        seoTitle: 'Fix EN 16931 Rounding Errors BR-CO-10 & BR-CO-15 | TabKlar',
        metaDescription:
          'Diagnose 1-cent VAT rounding drift, TaxSubtotal mismatches (BR-S-08, BR-CO-17) and comma-formatted numbers in XML invoices locally using exact decimal arithmetic.',
        keywords: [
          'fix BR-CO-15 e-invoice rounding error',
          'BR-CO-10 line net amount mismatch',
          'BR-S-08 TaxSubtotal mismatch EN 16931',
          'European e-invoice 1 cent rounding difference',
          'check XML invoice arithmetic decimal.js',
        ],
        excerpt:
          'Real-world logistics case: pinpoint why per-line VAT rounding differs from category-level totals and inspect every BT calculation step locally.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Errors BR-CO-10, BR-CO-15, BR-CO-17 and BR-S-08 typically occur when an ERP rounds VAT on each individual line item and sums those amounts, whereas EN 16931 computes category tax on the combined taxable base (BT-116 × BT-119 / 100)—or when localized commas sneak into xs:decimal XML fields.',
        sections: [
          {
            heading: 'Real-World Case: 40 Freight Lines and a €0.01 VAT Drift',
            paragraphs: [
              'Alpenblick Logistik GmbH in Munich issues monthly consolidated invoices with 40 pallet line items. Their legacy billing tool computes 19% VAT per line and adds rounded line taxes, leaving LegalMonetaryTotal/TaxInclusiveAmount off by €0.01 compared to TaxExclusiveAmount (BT-109) + category TaxAmount (BT-110).',
              'Every gateway rejects the invoice under BR-CO-15 and BR-S-08. Custom CSV-to-XML scripts also frequently slip European commas (120,50) into numeric fields, which TabKlar isolates separately as TK-DECIMAL-LEXICAL.',
            ],
            codeExample: {
              label: 'UBL LegalMonetaryTotal vs TaxSubtotal Equation (BT-106 to BT-115)',
              code: `<cac:TaxTotal>
  <!-- BT-110: exact sum of BT-117 category tax amounts -->
  <cbc:TaxAmount currencyID="EUR">281.47</cbc:TaxAmount>
  <cac:TaxSubtotal>
    <cbc:TaxableAmount currencyID="EUR">1481.40</cbc:TaxableAmount> <!-- BT-116 -->
    <cbc:TaxAmount currencyID="EUR">281.47</cbc:TaxAmount>      <!-- BT-117 -->
    <cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>19</cbc:Percent>...</cac:TaxCategory>
  </cac:TaxSubtotal>
</cac:TaxTotal>
<cac:LegalMonetaryTotal>
  <cbc:LineExtensionAmount currencyID="EUR">1481.40</cbc:LineExtensionAmount> <!-- BT-106 -->
  <cbc:TaxExclusiveAmount currencyID="EUR">1481.40</cbc:TaxExclusiveAmount>  <!-- BT-109 -->
  <cbc:TaxInclusiveAmount currencyID="EUR">1762.87</cbc:TaxInclusiveAmount>  <!-- BT-112 -->
  <cbc:PayableAmount currencyID="EUR">1762.87</cbc:PayableAmount>       <!-- BT-115 -->
</cac:LegalMonetaryTotal>`,
            },
            bullets: [
              'Exact 34-digit decimal arithmetic: TabKlar’s Arithmetic Checks tab computes BT-106 through BT-115 using decimal.js 10.6.0, eliminating binary floating-point bugs.',
              'Line-to-header audit: Displays both supplied XML values and calculated expected totals side-by-side.',
              'Local execution: Sensitive line prices and discounts never leave your browser.',
            ],
          },
          {
            heading: 'When PayableRoundingAmount (BT-114) Is Allowed',
            paragraphs: [
              'If your POS or printed document mandates a cash-rounded payable figure, EN 16931 permits declaring that small adjustment explicitly in BT-114 between BT-112 and BT-115 rather than breaking BT-112 = BT-109 + BT-110.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Key EN 16931 arithmetic validation rules checked locally',
          headers: ['Rule ID', 'Equation Checked', 'Common Root Cause'],
          rows: [
            ['BR-CO-10', 'BT-106 = sum(BT-131)', 'Line net amounts fail to sum cleanly to header total'],
            ['BR-CO-13', 'BT-109 = BT-106 − BT-107 + BT-108', 'Header allowance or charge omitted'],
            ['BR-CO-14', 'BT-110 = sum(BT-117)', 'Header VAT total disagrees with TaxSubtotal breakdown'],
            ['BR-CO-15', 'BT-112 = BT-109 + BT-110', 'Per-line VAT rounding differs from category tax math'],
            ['BR-S-08', 'BT-116 = category S net base', 'Line VAT category mismatches summary TaxSubtotal'],
          ],
        },
        howToTitle: 'Diagnose Arithmetic Errors in 4 Steps',
        howToSteps: [
          {
            name: 'Load your XML locally',
            text: 'Open /en/tool/e-invoice-validator and pick your UBL or CII invoice.',
          },
          {
            name: 'Open the Arithmetic Checks tab',
            text: 'Inspect expected vs supplied values across BT-106, BT-109, BT-110, BT-112 and BT-115.',
          },
          {
            name: 'Switch ERP VAT rounding to category totals',
            text: 'Configure your billing software to calculate VAT once per tax category subtotal (BT-116) and replace commas with dots.',
          },
          {
            name: 'Re-validate locally',
            text: 'Test the updated XML export in your browser until zero BR-CO rules fail.',
          },
        ],
        faqHeading: 'FAQ on EN 16931 Rounding Rules',
        faqs: [
          {
            q: 'Why does TabKlar use decimal.js instead of native JavaScript numbers?',
            a: 'IEEE-754 binary floats suffer precision artefacts on base-10 decimals. decimal.js provides exact 34-digit decimal arithmetic so cent checks remain deterministic.',
          },
          {
            q: 'Does TabKlar catch comma decimals like 12,50 inside XML?',
            a: 'Yes. Both schema validation and TabKlar’s TK-DECIMAL-LEXICAL check flag localized commas or thousands separators immediately.',
          },
          {
            q: 'Are document allowances (BT-107) and prepaid deposits (BT-113) included?',
            a: 'Yes. All document allowances, charges, pre-payments and rounding adjustments are factored into the Arithmetic Checks breakdown.',
          },
        ],
        referencesHeading: 'Standards & References',
        references: [
          {
            title: 'CEN EN 16931 Schematron Artefacts 1.3.16 (BR-CO & BR-S Rules)',
            source: 'Connecting Europe / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Official arithmetic equations across EN 16931 billing.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Totals & Calculation Rules',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Practical guidance on category-level VAT rounding and BT-114.',
          },
          {
            title: 'W3C XML Schema Part 2: Decimal Specification',
            source: 'W3C',
            year: '2012',
            url: 'https://www.w3.org/TR/xmlschema-2/#decimal',
            note: 'Lexical rules forbidding locale commas in XML decimals.',
          },
        ],
      },
    },
  },

  // 4. Stornorechnung & CreditNote (381 vs 380, BR-DE-17, sign traps)
  {
    id: 'stornorechnung-creditnote-381-xrechnung',
    category: 'einvoice',
    slugs: {
      'de-DE': 'stornorechnung-gutschrift-xrechnung-creditnote-381-pruefen',
      'en-GB': 'validate-credit-note-381-stornorechnung-xml-en16931',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'ubl-vs-cii-xrechnung-erp-datev', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'Stornorechnung & Gutschrift als XRechnung: CreditNote (381), BR-DE-17 & Vorzeichen-Fallen',
        seoTitle: 'Stornorechnung & CreditNote 381 in XRechnung prüfen | TabKlar',
        metaDescription:
          'Korrekturrechnungen und Stornos sicher validieren: Unterschied zwischen UBL CreditNote (381) und negativem Invoice (380), Typcode BR-DE-17 und Vorzeichen-Konsistenz.',
        keywords: [
          'Stornorechnung XRechnung XML',
          'CreditNote 381 vs Invoice 380',
          'BR-DE-17 Rechnungsartcode',
          'Gutschrift E-Rechnung prüfen',
          'UBL CreditNote Vorzeichen Fehler',
        ],
        excerpt:
          'Agentur- & Versandhandelsbeispiel: Warum Stornobelege mit falschem Typcode oder gemischten Vorzeichen in der USt.-Berechnung scheitern und wie UBL-CreditNote lokal geprüft wird.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & Versandhandel',
        directAnswer:
          'Eine elektronische Stornorechnung oder kaufmännische Gutschrift nutzt in XRechnung/EN 16931 den Dokumenttyp-Code 381 (in UBL bevorzugt über das Wurzelelement CreditNote mit CreditNoteTypeCode 381, in CII über TypeCode 381) und referenziert den Ursprungsbeleg in BillingReference (BG-3). Falsche Typcodes lösen BR-DE-17 aus; inkonsistente Vorzeichen brechen BR-CO-15.',
        sections: [
          {
            heading: 'Praxisbeispiel: Teilgutschrift einer Medienagentur mit verwechseltem Code und Vorzeichen',
            paragraphs: [
              'Die Rheinwerk Digital GmbH aus Köln storniert eine fehlerhafte Kampagnenposition über 500,00 € netto. Das Fakturatool exportiert jedoch weiterhin ein UBL-<Invoice>-Dokument mit Typcode „380“, setzt Positionsmengen negativ, lässt aber den Header-Steuerbetrag (BT-110) positiv.',
              'Sofort greifen gleich zwei Prüfregeln: Unzulässige bzw. widersprüchliche Rechnungskennung (BT-3 / BR-DE-17) sowie ein arithmetischer Abbruch bei BR-CO-15. Mit einem sauberen UBL-<CreditNote>-Dokument (Code 381) und konsistenten positiven oder durchgängig negativen Vorzeichen über Netto, USt. und Zahlbetrag passiert der Beleg hingegen die Prüfung.',
            ],
            codeExample: {
              label: 'UBL 2.1 CreditNote (Code 381) mit Ursprungsrechnungs-Referenz (BG-3)',
              code: `<CreditNote xmlns="urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"
            xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
            xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ID>ST-2026-0042</cbc:ID>
  <cbc:IssueDate>2026-12-10</cbc:IssueDate>
  <cbc:CreditNoteTypeCode>381</cbc:CreditNoteTypeCode>
  <cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>
  <cac:BillingReference>
    <cac:InvoiceDocumentReference>
      <cbc:ID>RE-2026-1001</cbc:ID>
      <cbc:IssueDate>2026-11-28</cbc:IssueDate>
    </cac:InvoiceDocumentReference>
  </cac:BillingReference>
  <!-- ... -->
</CreditNote>`,
            },
            bullets: [
              'Volle CreditNote-Unterstützung: TabKlar validiert im Gegensatz zu vielen Minimal-Prüfern nicht nur UBL Invoice, sondern das offizielle OASIS UBL 2.1 CreditNote-XSD und alle EN-16931-/XRechnung-Regeln für Typ 381.',
              'Zugelassene deutsche BT-3-Codes (BR-DE-17): 326 (Teilrechnung), 380 (Handelsrechnung), 381 (Gutschrift), 384 (Korrekturrechnung), 389 (Selbstfakturierung) sowie Bauabschlags-Codes 875–877.',
              'Vorzeichen-Check: Überprüft über decimal.js exakt, ob LineExtensionAmount, TaxAmount und PayableAmount rechnerisch zusammenpassen.',
            ],
          },
          {
            heading: 'Stornorechnung vs. umsatzsteuerliche Gutschrift (§ 14 Abs. 2 UStG)',
            paragraphs: [
              'Achtung bei den Begriffen: Eine vom Verkäufer ausgestellte Storno- oder Rückvergütungsrechnung nutzt Typcode 381 (CreditNote). Stellt hingegen der Leistungsempfänger eine Abrechnung aus (echte Gutschrift im Sinne des deutschen UStG), kommt UNTDID-Code 389 (Self-billed invoice) zum Einsatz.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Zulässige Belegarten (BT-3) nach XRechnung 3.0.2 (BR-DE-17)',
          headers: ['UNTDID 1001 Code', 'Bedeutung im DACH-Geschäft', 'Empfohlenes XML-Element'],
          rows: [
            ['380', 'Standard-Handelsrechnung', 'UBL Invoice / CII TypeCode 380'],
            ['381', 'Stornorechnung / kaufmännische Gutschrift', 'UBL CreditNote / CII TypeCode 381'],
            ['384', 'Korrigierte Rechnung (mit Bezug in BG-3)', 'UBL Invoice / CII TypeCode 384'],
            ['389', 'Vom Käufer ausgestellte Gutschrift (Self-Billing)', 'UBL Invoice / CII TypeCode 389'],
          ],
        },
        howToTitle: 'Stornorechnung im Browser auf CreditNote-Konformität prüfen',
        howToSteps: [
          {
            name: 'CreditNote- oder Storno-XML in TabKlar laden',
            text: 'Wählen Sie Ihre Storno-XML-Datei im lokalen Prüfer aus. CreditNote-2-Schemas und CII-381-Dokumente werden automatisch erkannt.',
          },
          {
            name: 'BT-3 Typcode & Ursprungsbeleg prüfen',
            text: 'Prüfen Sie in der Übersicht und im Tab „Rechnungsdaten“, ob Typcode 381/384 und die Referenz zur Ursprungsrechnung (BG-3) vorliegen.',
          },
          {
            name: 'Vorzeichen in der Rechenprüfung kontrollieren',
            text: 'Wechseln Sie in „Rechenprüfung“, um sofort zu erkennen, falls ein Steuer- oder Positionswert das umgekehrte Vorzeichen trägt.',
          },
          {
            name: 'Korrigierten Storno-Export lokal abschließen',
            text: 'Wiederholen Sie die Prüfung nach Anpassung im ERP bis zu „Technisch gültig“.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Stornorechnungen im XML-Format',
        faqs: [
          {
            q: 'Unterstützt TabKlar echte OASIS UBL 2.1 CreditNote-Dateien?',
            a: 'Ja. TabKlar lädt sowohl das UBL-Invoice-2.1- als auch das UBL-CreditNote-2.1-XSD-Schema inklusive aller EN-16931- und XRechnung-3.0.2-Regeln lokal im Worker.',
          },
          {
            q: 'Müssen Werte in einer CreditNote positiv oder negativ angegeben werden?',
            a: 'Im klassischen UBL CreditNote (381) werden Mengen und Beträge üblicherweise positiv geführt, da Typ 381 bereits den Gutschriftscharakter definiert. Entscheidende Pflicht ist jedoch die rechnerische Konsistenz innerhalb von TaxSubtotal und LegalMonetaryTotal.',
          },
          {
            q: 'Welche Regel verbietet frei erfundene Rechnungsartcodes?',
            a: 'Regel BR-DE-17 beschränkt BT-3 in Deutschland strikt auf die von der KoSIT freigegebenen UNTDID-1001-Codes (u. a. 380, 381, 384, 389).',
          },
        ],
        referencesHeading: 'Standards & Spezifikationen',
        references: [
          {
            title: 'OASIS UBL 2.1 CreditNote XML Schema Specification',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Offizielle Schemadefinition für UBL-CreditNote-Dokumente.',
          },
          {
            title: 'Standard XRechnung 3.0.x – BR-DE-17 zugelassene Codewerte',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Einschränkung der UNTDID-1001-Dokumenttypen für Deutschland.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Credit Note Guidance',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Leitlinien zu BillingReference und Vorzeichen bei CreditNote 381.',
          },
        ],
      },
      'en-GB': {
        title: 'Validating XML Credit Notes (Type 381 / Stornorechnung) in XRechnung & EN 16931',
        seoTitle: 'Validate XML Credit Notes (381 / Storno) Locally | TabKlar',
        metaDescription:
          'Avoid BR-DE-17 type-code errors and sign-mismatch rejections on XML credit notes: validate UBL CreditNote (381) and CII cancellations locally inside your browser.',
        keywords: [
          'validate UBL CreditNote 381 XRechnung',
          'BR-DE-17 invoice type code error',
          'German Stornorechnung XML credit note',
          'EN 16931 credit note sign mismatch',
          'self-billed invoice 389 XRechnung',
        ],
        excerpt:
          'Agency and e-commerce example: avoid type-code rejections (BR-DE-17) and mixed-sign VAT arithmetic failures on credit notes.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Electronic cancellation invoices and commercial credit notes require UNTDID document type code 381 (preferably using the OASIS UBL 2.1 CreditNote root element or UN/CEFACT CII TypeCode 381) plus a BillingReference (BG-3) to the original invoice. Proprietary codes fail BR-DE-17, while mismatched VAT signs break BR-CO-15.',
        sections: [
          {
            heading: 'Real-World Case: A Partial Campaign Refund Triggering Dual Errors',
            paragraphs: [
              'Rheinwerk Digital GmbH issues a €500 net partial refund to an enterprise client. Their billing script keeps the UBL <Invoice> root with TypeCode 380, flips line quantities negative, yet exports a positive header TaxAmount (BT-110).',
              'Validation immediately stops on both BR-CO-15 arithmetic inequality and improper type-code handling. Switching to a clean UBL 2.1 <CreditNote> (CreditNoteTypeCode 381) with consistent arithmetic and BillingReference resolves both failures.',
            ],
            codeExample: {
              label: 'UBL 2.1 CreditNote Root (Type 381) With Original Invoice Reference',
              code: `<CreditNote xmlns="urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"
            xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
            xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>
  <cbc:ID>ST-2026-0042</cbc:ID>
  <cbc:IssueDate>2026-12-10</cbc:IssueDate>
  <cbc:CreditNoteTypeCode>381</cbc:CreditNoteTypeCode>
  <cbc:BuyerReference>04011000-12345-03</cbc:BuyerReference>
  <cac:BillingReference>
    <cac:InvoiceDocumentReference>
      <cbc:ID>RE-2026-1001</cbc:ID>
      <cbc:IssueDate>2026-11-28</cbc:IssueDate>
    </cac:InvoiceDocumentReference>
  </cac:BillingReference>
</CreditNote>`,
            },
            bullets: [
              'Full CreditNote schema support: Unlike basic invoice-only checkers, TabKlar validates OASIS UBL 2.1 CreditNote XSD alongside EN 16931 and XRechnung 3.0.2 rules locally.',
              'Approved XRechnung BT-3 codes (BR-DE-17): 326, 380, 381, 384, 389, 875, 876, 877.',
              'Exact sign verification: TabKlar checks all net, tax and payable equations using decimal.js.',
            ],
          },
          {
            heading: 'Commercial Credit Notes (381) vs Buyer Self-Billing (389)',
            paragraphs: [
              'When a supplier reverses an earlier invoice, code 381 applies. When a German or European buyer creates an invoice on the supplier’s behalf (German "Gutschrift" under VAT law § 14 UStG), code 389 inside an Invoice document is expected instead.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Permitted German XRechnung Document Type Codes (BT-3 / BR-DE-17)',
          headers: ['UNTDID 1001 Code', 'Business Meaning', 'Recommended XML Syntax'],
          rows: [
            ['380', 'Commercial Invoice', 'UBL Invoice / CII TypeCode 380'],
            ['381', 'Credit Note / Cancellation Invoice', 'UBL CreditNote / CII TypeCode 381'],
            ['384', 'Corrected Invoice (referencing original)', 'UBL Invoice / CII TypeCode 384'],
            ['389', 'Self-Billed Invoice (issued by buyer)', 'UBL Invoice / CII TypeCode 389'],
          ],
        },
        howToTitle: 'Validate a Credit Note XML in 4 Steps',
        howToSteps: [
          {
            name: 'Select your CreditNote or CII 381 file',
            text: 'Open /en/tool/e-invoice-validator and drop your XML file; CreditNote schemas load automatically.',
          },
          {
            name: 'Inspect extracted BT-3 & BillingReference',
            text: 'Check the Invoice Data tab to verify TypeCode 381 and the linked original invoice ID.',
          },
          {
            name: 'Review Arithmetic Checks for sign drift',
            text: 'Check whether TaxSubtotal and LegalMonetaryTotal share consistent signs.',
          },
          {
            name: 'Re-validate regenerated XML',
            text: 'After correcting your ERP mapping, run a final local pass until status reads Technically valid.',
          },
        ],
        faqHeading: 'Credit Note Validation FAQs',
        faqs: [
          {
            q: 'Does TabKlar support UBL CreditNote-2 XML files?',
            a: 'Yes. TabKlar bundles official OASIS UBL 2.1 XSD schemas for both Invoice-2 and CreditNote-2 alongside UN/CEFACT CII D16B.',
          },
          {
            q: 'Should monetary amounts in a CreditNote 381 be positive?',
            a: 'Under Peppol BIS 3.0 and XRechnung CreditNote rules, line and total amounts are normally positive because code 381 indicates a credit; however, mathematical consistency across lines, tax and totals is mandatory.',
          },
          {
            q: 'Which rule catches non-standard document type codes?',
            a: 'In Germany, KoSIT rule BR-DE-17 enforces approved UNTDID 1001 codes (such as 380, 381, 384 and 389).',
          },
        ],
        referencesHeading: 'Official Standards',
        references: [
          {
            title: 'OASIS Universal Business Language (UBL) 2.1 CreditNote Schema',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Schema specification for electronic CreditNote instances.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Rule BR-DE-17 Code List',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Approved German invoice/credit-note type codes.',
          },
          {
            title: 'Peppol BIS Billing 3.0 – Credit Note Implementation',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/bis/',
            note: 'Guidance on BillingReference and sign conventions.',
          },
        ],
      },
    },
  },

  // 5. Tax Categories: Reverse Charge (AE), Kleinunternehmer § 19 UStG (E), Zero-Rated (Z)
  {
    id: 'vat-categories-ae-e-kleinunternehmer',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-kleinunternehmer-reverse-charge-steuercodes-e-ae-pruefen',
      'en-GB': 'en16931-vat-categories-reverse-charge-ae-exempt-e-xrechnung',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 7,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['br-co-15-rounding-vat-mismatch', 'check-xrechnung-locally', 'einvoice-master-data-iban-vat'],
    locales: {
      'de-DE': {
        title: 'Kleinunternehmer (§ 19 UStG) & Reverse Charge (AE) in XRechnung: Steuercodes E, AE & Z prüfen',
        seoTitle: 'XRechnung Kleinunternehmer § 19 & Reverse Charge AE | TabKlar',
        metaDescription:
          'Fehler BR-E-08, BR-AE-08 & fehlende Steuerbefreiungsgründe (BT-120) vermeiden: Wie Sie §-19-UStG- und EU-Reverse-Charge-XMLs lokal gegen EN 16931 prüfen.',
        keywords: [
          'XRechnung Kleinunternehmer § 19 UStG Steuercode E',
          'Reverse Charge AE XRechnung BR-AE-08',
          'BT-120 Steuerbefreiungsgrund XML',
          'BR-E-08 Fehler lösen',
          'Steuerkategorie Z S E AE O EN 16931',
        ],
        excerpt:
          'Für Freelancer, Berater & EU-Dienstleister: Welche UNCL5305-Steuercodes bei 0 %-Rechnungen erforderlich sind und warum falsche Begründungstexte BR-E-08 auslösen.',
        directAnswerHeading: 'Kurzantwort für Kleinunternehmer & EU-B2B',
        directAnswer:
          'Bei Rechnungen ohne Umsatzsteuerausweis genügt in EN 16931 und XRechnung kein bloßer 0-%-Standardsatz (S): Kleinunternehmer nach § 19 UStG benötigen Kategorie E (Exempt) inklusive Steuerbefreiungsgrund (BT-120, z. B. „Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG“), während EU-Reverse-Charge-Rechnungen Kategorie AE samt USt-IdNr. beider Parteien und 0,00 € Steuerbetrag erfordern.',
        sections: [
          {
            heading: 'Praxisbeispiel: Zwei häufige 0-%-Rechnungen, die regelmäßig abgewiesen werden',
            paragraphs: [
              'Fall 1 (Kleinunternehmer § 19 UStG): Ein freiberuflicher IT-Berater in Hamburg sendet einer Behörde eine XRechnung mit Steuersatz 0 %, lässt die Steuerkategorie aber auf „S“ (Standard) stehen oder vergisst BT-120 (ExemptionReason). Sofort greifen Regelverstöße rund um Kategorie E bzw. S.',
              'Fall 2 (EU-Reverse-Charge): Eine Beratungs-GmbH in München fakturiert Beratungsleistungen an ein Unternehmen in Wien ohne Umsatzsteuer (§ 13b UStG / EU Reverse Charge). Fehlt der Kategorie-Code „AE“ in TaxSubtotal, fehlt eine der beiden USt-IdNrn. oder steht in TaxAmount kein exaktes 0.00, meldet Schematron umgehend BR-AE-Regelfehler.',
            ],
            codeExample: {
              label: 'UBL TaxSubtotal: Kategorie E (§ 19 UStG) vs. Kategorie AE (Reverse Charge)',
              code: `<!-- Kleinunternehmer § 19 UStG: Kategorie E + Befreiungsgrund BT-120 -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">850.00</cbc:TaxableAmount>
  <cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>
  <cac:TaxCategory>
    <cbc:ID>E</cbc:ID>
    <cbc:Percent>0</cbc:Percent>
    <cbc:TaxExemptionReason>Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG.</cbc:TaxExemptionReason>
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>

<!-- Reverse Charge B2B: Kategorie AE + BT-120/BT-121 -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">2400.00</cbc:TaxableAmount>
  <cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>
  <cac:TaxCategory>
    <cbc:ID>AE</cbc:ID>
    <cbc:Percent>0</cbc:Percent>
    <cbc:TaxExemptionReasonCode>VATEX-EU-AE</cbc:TaxExemptionReasonCode>
    <cbc:TaxExemptionReason>Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge)</cbc:TaxExemptionReason>
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>`,
            },
            bullets: [
              'Alle EN-16931-Steuerkategorien lokal geprüft: TabKlar validiert S (Standardsatz), E (Steuerbefreit), AE (Reverse Charge), Z (Nullsatz), K (Innergemeinschaftliche Lieferung), G (Export) und O (Nicht steuerbar).',
              'Gepaarte Konsistenz: Positionssätze (ClassifiedTaxCategory) müssen exakt zur Zusammenfassung in TaxSubtotal passen.',
              'Transparente Abgrenzung: TabKlar prüft technisch, ob Pflichtfelder und Codes der EN 16931 erfüllt sind — eine steuerliche Beratung zur Wahl des §-19- oder Reverse-Charge-Tatbestands ersetzt das Werkzeug nicht.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Steuerkategorien (UNCL5305 / BT-118) für steuerfreie & Null-Prozent-Rechnungen',
          headers: ['Steuercode', 'Typischer Anwendungsfall in DACH/EU', 'Besondere XML-Pflichten (EN 16931)'],
          rows: [
            ['E', 'Steuerbefreit (z. B. § 19 UStG Kleinunternehmer, § 4 UStG)', 'Percent = 0, TaxAmount = 0.00, BT-120/121 Grund'],
            ['AE', 'Reverse Charge (§ 13b UStG, EU B2B Dienstleistung)', 'Percent = 0, TaxAmount = 0.00, USt-IdNr. Verkäufer & Käufer, BT-120/121'],
            ['Z', 'Nullsteuersatz (z. B. Photovoltaik § 12 Abs. 3 UStG)', 'Percent = 0, TaxAmount = 0.00, ohne ExemptionReason-Zwang'],
            ['K', 'Innergemeinschaftliche Lieferung (EU-Warenexport)', 'USt-IdNr. beider Parteien + BT-120/VATEX-EU-IC'],
          ],
        },
        howToTitle: 'Steuerfreie XML-Rechnungen vor dem Versand lokal prüfen',
        howToSteps: [
          {
            name: 'XML in TabKlar öffnen',
            text: 'Laden Sie Ihre UBL- oder CII-Rechnung lokal unter /de/werkzeug/e-rechnung-pruefen.',
          },
          {
            name: 'Steueraufschlüsselung & Fehlerliste kontrollieren',
            text: 'Prüfen Sie in den Tabs „Rechnungsdaten“ und „Regelfunde“, ob Kategorie (E, AE, Z), Prozentwert 0 und BT-120 ohne Fehler (z. B. BR-E-08, BR-AE-08) bestehen.',
          },
          {
            name: 'USt-IdNr. bzw. §-19-UStG-Hinweis ergänzen',
            text: 'Hinterlegen Sie bei Bedarf Ihre Steuernummer/USt-IdNr. sowie den Steuerbefreiungstext in der Fakturierung.',
          },
          {
            name: 'Prüfergebnis lokal bestätigen',
            text: 'Validieren Sie das neu erzeugte XML bis zum fehlerfreien technischen Ergebnis.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Steuerkategorien in der E-Rechnung',
        faqs: [
          {
            q: 'Welchen Code nutzt eine Photovoltaik-Rechnung mit 0 % USt. nach § 12 Abs. 3 UStG?',
            a: 'Für den gesetzlichen Nullsteuersatz wird in der Regel Kategorie Z (Zero rated) verwendet, nicht E — denn der Umsatz ist steuerbar und steuerpflichtig zu 0 %, nicht steuerbefreit.',
          },
          {
            q: 'Müssen Kleinunternehmer ab 2025 trotzdem E-Rechnungen empfangen können?',
            a: 'Ja. Auch Kleinunternehmer nach § 19 UStG unterliegen der Empfangspflicht für strukturierte E-Rechnungen im inländischen B2B-Bereich.',
          },
          {
            q: 'Darf Kategorie S (Standard) jemals mit 0 % angegeben werden?',
            a: 'In EN 16931 verlangt Kategorie S einen Steuersatz größer als 0 % (Regel BR-S-05/BR-S-08). Für 0-%-Umsätze muss zwingend ein passender Code wie E, AE, Z, K oder G gewählt werden.',
          },
        ],
        referencesHeading: 'Quellen & Standards',
        references: [
          {
            title: 'CEN EN 16931 VAT Category Rules (BR-E, BR-AE, BR-Z, BR-K)',
            source: 'CEN TC 434 / Connecting Europe',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Offizielle Schematron-Regeln für jede UNCL5305-Steuerkategorie.',
          },
          {
            title: 'Peppol VATEX Exemption Reason Codes',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/codelist/vatex/',
            note: 'Standardisierte EU-Steuerbefreiungscodes für BT-121.',
          },
          {
            title: 'BMF-Schreiben zur Ausstellung von E-Rechnungen (§ 14 UStG)',
            source: 'Bundesministerium der Finanzen',
            year: '2025',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Hinweise zu Kleinunternehmern und Pflichtangaben bei elektronischen Rechnungen.',
          },
        ],
      },
      'en-GB': {
        title: 'EU Reverse Charge (AE), VAT-Exempt (E) & Zero-Rated (Z) Rules in XRechnung & EN 16931 XML',
        seoTitle: 'Validate Reverse Charge AE & Exempt E XML Invoices | TabKlar',
        metaDescription:
          'Avoid BR-AE-08 and BR-E-08 errors on 0% VAT XML invoices: check UNCL5305 category codes (AE, E, Z, K), VATEX reasons (BT-120) and VAT IDs locally in your browser.',
        keywords: [
          'EN 16931 Reverse Charge AE XML validation',
          'BR-AE-08 BR-E-08 error fix',
          'German Kleinunternehmer XML category E',
          'BT-120 VATEX exemption reason code',
          'validate zero VAT e-invoice locally',
        ],
        excerpt:
          'For EU freelancers and cross-border B2B consultants: pick the right UNCL5305 category (AE, E, Z, K) and catch missing exemption reasons locally.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Zero-VAT European invoices cannot simply leave category S (Standard) at 0%: small-business exemptions (such as German § 19 UStG) require category E with an explicit TaxExemptionReason (BT-120), while cross-border EU Reverse Charge invoices require category AE, a zero tax amount (0.00), both parties’ VAT IDs and an exemption text or VATEX code.',
        sections: [
          {
            heading: 'Real-World Example: Two 0% Invoices That Fail Standard Validation',
            paragraphs: [
              'Case 1 (Exempt Small Business): A solo developer in Hamburg operating under German § 19 UStG exports a 0% XRechnung while keeping TaxCategory S or omitting BT-120. CEN EN 16931 rejects the invoice under category S/E rules.',
              'Case 2 (EU B2B Reverse Charge): A Munich consultancy bills a client in Vienna under EU Reverse Charge. If the XML leaves out TaxCategory AE, omits buyer/seller VAT IDs or miscalculates TaxSubtotal, BR-AE rules trigger immediately.',
            ],
            codeExample: {
              label: 'UBL TaxSubtotal: Category E (Exempt) vs Category AE (Reverse Charge)',
              code: `<!-- VAT Exempt (Category E + BT-120 text) -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">850.00</cbc:TaxableAmount>
  <cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>
  <cac:TaxCategory>
    <cbc:ID>E</cbc:ID>
    <cbc:Percent>0</cbc:Percent>
    <cbc:TaxExemptionReason>Kein Ausweis von Umsatzsteuer, da Kleinunternehmer gemäß § 19 UStG.</cbc:TaxExemptionReason>
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>

<!-- Reverse Charge (Category AE + VATEX-EU-AE) -->
<cac:TaxSubtotal>
  <cbc:TaxableAmount currencyID="EUR">2400.00</cbc:TaxableAmount>
  <cbc:TaxAmount currencyID="EUR">0.00</cbc:TaxAmount>
  <cac:TaxCategory>
    <cbc:ID>AE</cbc:ID>
    <cbc:Percent>0</cbc:Percent>
    <cbc:TaxExemptionReasonCode>VATEX-EU-AE</cbc:TaxExemptionReasonCode>
    <cbc:TaxExemptionReason>Reverse Charge - VAT liability shifted to recipient</cbc:TaxExemptionReason>
    <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
  </cac:TaxCategory>
</cac:TaxSubtotal>`,
            },
            bullets: [
              'Full category coverage: TabKlar runs CEN EN 16931 rules across S, E, AE, Z, K, G and O locally in your browser.',
              'Subtotal-to-line verification: Verifies that every InvoiceLine tax category matches the summary TaxSubtotal bucket.',
              'Clear boundary: Technical validation confirms XML structure and rule conformance—always consult your tax advisor on VAT treatment.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'UNCL5305 VAT categories for 0% European e-invoices',
          headers: ['Category Code', 'Business Case', 'Required XML Fields (EN 16931)'],
          rows: [
            ['E', 'Exempt from VAT (e.g. § 19 UStG small business)', 'Percent 0, TaxAmount 0.00, BT-120/121 reason'],
            ['AE', 'VAT Reverse Charge (cross-border EU B2B / § 13b)', 'Percent 0, TaxAmount 0.00, Seller & Buyer VAT IDs, BT-120/121'],
            ['Z', 'Zero-rated goods/services', 'Percent 0, TaxAmount 0.00 (no exemption reason needed)'],
            ['K', 'Intra-Community Supply of goods (EU)', 'Both VAT IDs + exemption code/reason'],
          ],
        },
        howToTitle: 'Check Zero-VAT XML Invoices in 4 Steps',
        howToSteps: [
          {
            name: 'Select your XML invoice in TabKlar',
            text: 'Open /en/tool/e-invoice-validator and drop your UBL or CII invoice locally.',
          },
          {
            name: 'Inspect TaxSubtotal & rule findings',
            text: 'Review whether categories E, AE or Z trigger BR-E-08, BR-AE-08 or missing VAT ID rules.',
          },
          {
            name: 'Add VAT IDs or BT-120 reason in your ERP',
            text: 'Populate your VAT exemption clause and partner VAT identifiers in your billing template.',
          },
          {
            name: 'Re-validate locally',
            text: 'Test the regenerated XML in the browser until Technically valid is confirmed.',
          },
        ],
        faqHeading: 'FAQ on EN 16931 Zero-VAT Rules',
        faqs: [
          {
            q: 'Can VAT category S (Standard) be exported with 0% tax?',
            a: 'No. Under EN 16931, category S requires a rate above 0%. Zero-tax supplies must use E, AE, Z, K, G or O depending on the legal ground.',
          },
          {
            q: 'Are small businesses in Germany still required to receive e-invoices?',
            a: 'Yes. Since January 2025, domestic German businesses including § 19 UStG small businesses must be able to receive structured EN 16931 e-invoices.',
          },
          {
            q: 'Does TabKlar validate both seller and buyer VAT ID formats?',
            a: 'Yes. Official Schematron checks mandatory presence per tax category, and TabKlar’s separate plausibility check inspects EU VAT ID syntax.',
          },
        ],
        referencesHeading: 'Standards & Official Sources',
        references: [
          {
            title: 'CEN EN 16931 VAT Category Business Rules (BR-E, BR-AE, BR-Z, BR-K)',
            source: 'Connecting Europe / CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Official Schematron category assertions for European e-invoices.',
          },
          {
            title: 'Peppol VATEX Exemption Reason Code List',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/codelist/vatex/',
            note: 'Standardized exemption reason codes mapped to BT-121.',
          },
          {
            title: 'German Federal Ministry of Finance (BMF) B2B E-Invoicing Guidance',
            source: 'BMF Germany',
            year: '2025',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Statutory rules on domestic e-invoice receipt and issuer obligations.',
          },
        ],
      },
    },
  },

  // 6. UBL 2.1 vs UN/CEFACT CII D16B Syntax Comparison
  {
    id: 'ubl-vs-cii-xrechnung-erp-datev',
    category: 'einvoice',
    slugs: {
      'de-DE': 'ubl-vs-cii-xrechnung-unterschied-erp-datev',
      'en-GB': 'ubl-vs-cii-un-cefact-en16931-syntax-comparison',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'stornorechnung-creditnote-381-xrechnung', 'datev-csv-excel-cleanup'],
    locales: {
      'de-DE': {
        title: 'UBL 2.1 vs. UN/CEFACT CII in XRechnung: Welche XML-Syntax für ERP, Peppol & DATEV?',
        seoTitle: 'UBL vs. CII in XRechnung: ERP & DATEV Guide | TabKlar',
        metaDescription:
          'Wann UBL 2.1 und wann UN/CEFACT CrossIndustryInvoice (CII D16B) sinnvoll ist, wie beide zu EN 16931 passen und warum Schemaprüfungen Reihenfolgen streng prüfen.',
        keywords: [
          'UBL vs CII XRechnung Unterschied',
          'CrossIndustryInvoice vs OASIS UBL',
          'DATEV XRechnung UBL oder CII',
          'Peppol UBL Syntax Pflicht',
          'BR-DE-21 CustomizationID prüfen',
        ],
        excerpt:
          'Für IT-Leitung und Buchhaltung: Warum zwei völlig unterschiedliche XML-Dialekte denselben EN-16931-Kern abbilden und wie Sie beide ohne Umschalten lokal prüfen.',
        directAnswerHeading: 'Kurzantwort für ERP, Peppol & Steuerkanzlei',
        directAnswer:
          'Sowohl OASIS UBL 2.1 (Invoice/CreditNote) als auch UN/CEFACT CII D16B (CrossIndustryInvoice) bilden denselben fachlichen EN-16931-Kern ab und sind in Deutschland für XRechnung gleichberechtigt zulässig. UBL dominiert im internationalen Peppol-Netzwerk, während CII die XML-Basis vieler ZUGFeRD-fähiger DACH-ERPs bildet.',
        sections: [
          {
            heading: 'Praxisbeispiel: Zwei Lieferanten, zwei völlig verschiedene XML-Strukturen',
            paragraphs: [
              'Eine mittelständische Fertigungs-GmbH in Nürnberg erhält morgens eine Lieferantenrechnung mit <ubl:Invoice> (aus SAP/Peppol) und nachmittags eine Rechnung mit <rsm:CrossIndustryInvoice> (aus einer DACH-Warenwirtschaft). Beide Dateien enden auf .xml, wirken im Editor aber komplett verschieden.',
              'Beim internen Umstellen des eigenen ERP-Exports treten bei CII oder UBL oft XSD-Fehler durch vertauschte Kind-Elemente oder eine veraltete XRechnung-2.x-Kennung in BT-24 (BR-DE-21) auf — weil UBL und CII eine extrem strikte XML-Elementreihenfolge vorschreiben.',
            ],
            codeExample: {
              label: 'Wurzelelement & Spezifikationskennung (BT-24) in UBL vs. CII',
              code: `<!-- OASIS UBL 2.1 Root + BT-24 -->
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" ...>
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- UN/CEFACT CII D16B Root + BT-24 -->
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" ...>
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>`,
            },
            bullets: [
              'Automatische Syntax-Erkennung: TabKlar wählt im lokalen Web Worker anhand des XML-Namespace automatisch das exakte UBL-2.1- oder CII-D16B-XSD-Schema sowie die passende Schematron-Datei.',
              'Reine XSD- + Schematron-Prüfung: Fehler durch veraltete BT-24-Kennungen (BR-DE-21) oder falsche Elementreihenfolgen fallen sofort mit Zeilenangabe auf.',
              'Neutral für DATEV: DATEV-Eingangsschnittstellen akzeptieren sowohl UBL- als auch CII-XRechnungen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'UBL 2.1 vs. UN/CEFACT CII D16B im direkten Technikvergleich',
          headers: ['Merkmal', 'OASIS UBL 2.1', 'UN/CEFACT CII (D16B)'],
          rows: [
            ['Herausgeber', 'OASIS Standard', 'Vereinte Nationen (UN/CEFACT)'],
            ['Wurzelelement(e)', 'Invoice / CreditNote', 'CrossIndustryInvoice'],
            ['Verbreitungsschwerpunkt', 'Peppol BIS 3.0, EU-B2G, internationale ERPs', 'DACH-ERPs & Basis-XML hinter ZUGFeRD / Factur-X'],
            ['Prüfung in TabKlar', 'UBL XSD + CEN/XRechnung Schematron', 'CII D16B XSD + CEN/XRechnung Schematron'],
          ],
        },
        howToTitle: 'UBL- und CII-Dateien ohne manuelle Umstellung lokal prüfen',
        howToSteps: [
          {
            name: 'Beliebige XML-Syntax im TabKlar-Prüfer öffnen',
            text: 'Ziehen Sie eine oder gemischte UBL- und CII-Dateien gleichzeitig in /de/werkzeug/e-rechnung-pruefen.',
          },
          {
            name: 'Syntax & Profil automatisch ablesen',
            text: 'TabKlar erkennt UBL Invoice, UBL CreditNote oder CII D16B sowie die BT-24-Profilkennung selbstständig.',
          },
          {
            name: 'XSD-Reihenfolge & BR-DE-21 prüfen',
            text: 'Beheben Sie eventuelle Elementreihenfolge-Fehler oder alte XRechnung-2.x-IDs anhand der Zeilenangabe.',
          },
          {
            name: 'Ergebnis als einheitliche Rechnungsdaten ansehen',
            text: 'Unabhängig vom XML-Dialekt stellt TabKlar Positionen, Adressen und Summen einheitlich dar.',
          },
        ],
        faqHeading: 'Häufige Fragen zu UBL und CII',
        faqs: [
          {
            q: 'Muss mein Unternehmen sowohl UBL als auch CII erstellen können?',
            a: 'Für den Versand reicht in der Regel eine der beiden Syntaxen (oft gibt Ihr ERP-System oder Peppol-Zugang eine vor). Beim Empfang sollten Sie bzw. Ihre Prüfwerkzeuge beide akzeptieren.',
          },
          {
            q: 'Welches Format nutzt ZUGFeRD?',
            a: 'ZUGFeRD (ab Version 2.0) bettet technisch immer UN/CEFACT CII XML in ein PDF/A-3 ein. Extrahiertes ZUGFeRD-XML lässt sich als reine .xml-Datei direkt in TabKlar prüfen.',
          },
          {
            q: 'Verstößt eine alte XRechnung-2.3-Kennung gegen BR-DE-21?',
            a: 'Ja. Für XRechnung 3.0 verlangt Regel BR-DE-21 die aktuelle CustomizationID urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0.',
          },
        ],
        referencesHeading: 'Offizielle Standard-Dokumente',
        references: [
          {
            title: 'OASIS UBL 2.1 Standard Specification',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Normative Definition der UBL-2.1-Invoice- und CreditNote-Schemata.',
          },
          {
            title: 'UN/CEFACT Cross Industry Invoice (CII) D16B',
            source: 'UNECE / UN/CEFACT',
            year: '2016',
            url: 'https://unece.org/trade/uncefact',
            note: 'Technisches XML-Schema für CII D16B.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Syntaxbindung & BR-DE-21',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Gleichberechtigte Zulassung von UBL 2.1 und CII D16B.',
          },
        ],
      },
      'en-GB': {
        title: 'UBL 2.1 vs UN/CEFACT CII (CrossIndustryInvoice): Which XML Format for ERP, Peppol & DATEV?',
        seoTitle: 'UBL 2.1 vs UN/CEFACT CII in XRechnung & EN 16931 | TabKlar',
        metaDescription:
          'Understand the difference between OASIS UBL 2.1 and UN/CEFACT CII D16B XML invoices, which syntax Peppol and DATEV prefer, and how to validate both locally.',
        keywords: [
          'UBL vs CII XRechnung difference',
          'CrossIndustryInvoice vs UBL Invoice',
          'Peppol UBL vs German CII ZUGFeRD',
          'BR-DE-21 CustomizationID XRechnung 3.0',
          'validate both UBL and CII XML browser',
        ],
        excerpt:
          'For SME finance & ERP leads: why two incompatible XML tag trees express the exact same EN 16931 invoice model, and how to validate mixed vendor formats cleanly.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Both OASIS UBL 2.1 (Invoice/CreditNote) and UN/CEFACT CII D16B (CrossIndustryInvoice) serialize the exact same EN 16931 semantic model and are equally accepted for German XRechnung. UBL dominates across Peppol BIS 3.0 and international ERPs, whereas CII is the underlying XML grammar used inside German/French ZUGFeRD and Factur-X systems.',
        sections: [
          {
            heading: 'Real-World Example: Receiving Both XML Syntaxes in One Inbox',
            paragraphs: [
              'A Nuremberg manufacturing SME receives a vendor XML rooted in <ubl:Invoice> from an enterprise SAP Peppol gateway in the morning, followed by <rsm:CrossIndustryInvoice> from a local German ERP in the afternoon. Both carry .xml extensions yet share zero tag names.',
              'When teams migrate their own ERP export templates, XSD element-sequence mistakes or outdated XRechnung 2.x strings in BT-24 (BR-DE-21) frequently block delivery because both grammars enforce strict child ordering.',
            ],
            codeExample: {
              label: 'Root Element & CustomizationID (BT-24) in UBL vs CII',
              code: `<!-- OASIS UBL 2.1 Root + BT-24 -->
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" ...>
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</cbc:CustomizationID>

<!-- UN/CEFACT CII D16B Root + BT-24 -->
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" ...>
  <rsm:ExchangedDocumentContext>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>`,
            },
            bullets: [
              'Automatic detection: TabKlar selects the matching UBL 2.1 or CII D16B XSD schema and Schematron ruleset automatically from the XML namespace.',
              'No manual conversion needed: Mixed UBL and CII batches run through the same sequential local queue.',
              'DATEV compatible: German DATEV accounting imports support both UBL and CII XRechnung XMLs.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Technical comparison between OASIS UBL 2.1 and UN/CEFACT CII D16B',
          headers: ['Attribute', 'OASIS UBL 2.1', 'UN/CEFACT CII D16B'],
          rows: [
            ['Maintainer', 'OASIS Open', 'UNECE / UN/CEFACT'],
            ['Root Element(s)', 'Invoice / CreditNote', 'CrossIndustryInvoice'],
            ['Primary Adoption', 'Peppol BIS 3.0, EU public portals, SAP/Oracle', 'DACH ERPs & XML core inside ZUGFeRD / Factur-X'],
            ['TabKlar Engine', 'UBL 2.1 XSD + CEN/KoSIT Schematron', 'CII D16B XSD + CEN/KoSIT Schematron'],
          ],
        },
        howToTitle: 'Validate Mixed UBL and CII Files Locally',
        howToSteps: [
          {
            name: 'Drop mixed XMLs into TabKlar',
            text: 'Open /en/tool/e-invoice-validator and load one or multiple UBL and CII XML files.',
          },
          {
            name: 'Verify auto-detected syntax & BT-24 profile',
            text: 'Check the summary badge showing UBL Invoice, UBL CreditNote or CII D16B.',
          },
          {
            name: 'Fix XSD sequence or legacy BT-24 IDs',
            text: 'If XSD or BR-DE-21 fails, follow the reported line number or update BT-24 to XRechnung 3.0.',
          },
          {
            name: 'Inspect normalized invoice fields',
            text: 'View line items, seller/buyer details and totals in one unified layout regardless of XML dialect.',
          },
        ],
        faqHeading: 'FAQ on UBL vs CII',
        faqs: [
          {
            q: 'Do suppliers have to issue both UBL and CII?',
            a: 'No. Generating one valid EN 16931 syntax—typically whichever your ERP or Peppol access point exports natively—is sufficient, while buyers should handle receiving both.',
          },
          {
            q: 'Which syntax is inside ZUGFeRD PDFs?',
            a: 'ZUGFeRD 2.x always embeds UN/CEFACT CII XML inside a PDF/A-3 container. Standalone extracted ZUGFeRD XML files validate directly in TabKlar.',
          },
          {
            q: 'Does an older XRechnung 2.x identifier fail validation?',
            a: 'Yes. XRechnung 3.0 rule BR-DE-21 requires urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0 in BT-24.',
          },
        ],
        referencesHeading: 'Authoritative References',
        references: [
          {
            title: 'OASIS UBL 2.1 Standard Specification',
            source: 'OASIS Open',
            year: '2013',
            url: 'https://docs.oasis-open.org/ubl/UBL-2.1.html',
            note: 'Normative XML schema specification for UBL Invoice & CreditNote.',
          },
          {
            title: 'UN/CEFACT Cross Industry Invoice (CII) D16B',
            source: 'UNECE',
            year: '2016',
            url: 'https://unece.org/trade/uncefact',
            note: 'XML schema standard underlying CII D16B e-invoices.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Syntax Bindings & BR-DE-21',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Equal recognition of UBL 2.1 and CII D16B under German rules.',
          },
        ],
      },
    },
  },

  // 7. Receiving Mandatory B2B E-Invoices: GDPR Batch Validation & Redacted Evidence
  {
    id: 'batch-check-received-einvoices-gdpr',
    category: 'einvoice',
    slugs: {
      'de-DE': 'eingangs-e-rechnungen-im-stapel-dsgvo-konform-pruefen',
      'en-GB': 'batch-validate-received-einvoices-gdpr-without-upload',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT4M',
    relatedIds: ['gdpr-local-vs-ai-cloud', 'check-xrechnung-locally', 'security-zugferd-pdf-xxe-triage'],
    locales: {
      'de-DE': {
        title: 'Eingangs-E-Rechnungen seit B2B-Empfangspflicht prüfen: Stapelprüfung & Nachweise ohne Upload (DSGVO)',
        seoTitle: 'Eingangs-E-Rechnungen im Stapel prüfen (DSGVO) | TabKlar',
        metaDescription:
          'Wie KMU und Steuerbüros bis zu 50 Lieferanten-XMLs gleichzeitig lokal im Browser prüfen und datensparsame JSON-/HTML-Prüfberichte nach Art. 25 DSGVO erzeugen.',
        keywords: [
          'Eingangs-E-Rechnung prüfen Stapel',
          'XRechnung Stapelprüfung ohne Upload',
          'E-Rechnung Prüfprotokoll HTML JSON',
          'DSGVO Art 25 E-Rechnung prüfen',
          'Steuerkanzlei XML Eingangsrechnungen prüfen',
        ],
        excerpt:
          'Praxisleitfaden für den Rechnungseingang: Warum Kanzleien & KMU Lieferanten-XMLs nicht in fremde Cloud-Tools laden dürfen und wie lokale 50er-Stapel funktionieren.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & Steuerkanzleien',
        directAnswer:
          'Seit der B2B-Empfangspflicht ab 2025 treffen in Postfächern wie rechnung@unternehmen.de monatlich dutzende Lieferanten-XMLs ein, die Konditionen, Bankverbindungen und Kontaktdaten enthalten. Eine lokale Browser-Stapelprüfung validiert bis zu 50 XML-Dateien nacheinander direkt im Arbeitsspeicher und exportiert auf Wunsch datensparsame HTML-/JSON-Prüfberichte ohne Cloud-Upload.',
        sections: [
          {
            heading: 'Praxisbeispiel: Monatsabschluss mit 38 Lieferanten-XMLs in der Kanzlei',
            paragraphs: [
              'Die Kanzlei Weber & Partner sowie das 18-köpfige Bauunternehmen Lindner GmbH sichten am Monatsende 38 neu eingegangene XRechnungen per E-Mail. Einzelnes Hochladen in unbekannte Web-Validatoren kostet viel Zeit und wirft Fragen zu Auftragsverarbeitung (AVV / Art. 28 DSGVO) auf, da jede XML vollständige IBANs, Einkaufspreise und Ansprechpartner enthält.',
              'In TabKlar lassen sich bis zu 50 XML-Dateien gemeinsam in die lokale Stapelwarteschlange ziehen. Der Web Worker arbeitet Beleg für Beleg sequenziell auf dem eigenen Gerät ab — selbst wenn der Rechner offline geschaltet wird, sobald das Regelpaket geladen ist.',
            ],
            codeExample: {
              label: 'Auszug aus dem standardmäßig geschwärzten JSON-Prüfbericht (zero leakage)',
              code: `{
  "schemaVersion": "1.0",
  "ruleBundleVersion": "v2026-08-31",
  "extractedValuesIncluded": false,
  "classification": "TECHNICALLY_VALID",
  "detectedSyntax": "UBL_INVOICE",
  "detectedProfile": "XRECHNUNG",
  "officialErrorCount": 0,
  "plausibilityWarningCount": 0
}`,
            },
            bullets: [
              'Datensparsam ab Werk: JSON- und HTML-Einzelprüfberichte enthalten standardmäßig keine extrahierten Rechnungsbeträge, Namen oder IBANs („extractedValuesIncluded: false“). Klartextdaten lassen sich nur per bewusster Checkbox für interne Belege mit exportieren.',
              'Null Persistenz: Keine Cookies, kein localStorage-Speicher für Rechnungsdaten und Ein-Klick-Schaltfläche „Sitzungsdaten löschen“ zum sofortigen Entfernen aus dem Arbeitsspeicher.',
              'Export für den Ordner: Die komplette Stapelübersicht steht zusätzlich als JSON oder CSV für Ihre Verfahrensdokumentation bereit (ohne Steuer- oder Rechtsberatung zu ersetzen).',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Cloud-Einzelprüfer vs. lokale Browser-Stapelprüfung im Arbeitsalltag',
          headers: ['Kriterium', 'Unbekannter Cloud-Webprüfer', 'TabKlar Lokale Stapelprüfung'],
          rows: [
            ['Datenübertragung', 'XML verlässt Firmennetz / AVV-Klärung nötig', 'Zero Upload — Ausführung im Browser-Worker'],
            ['Stapelgröße', 'Oft nur 1 Datei gleichzeitig', 'Bis zu 50 XML-Dateien sequenziell'],
            ['Nachweisberichte', 'Unterschiedlich; Rohdaten oft gespeichert', 'JSON & HTML, standardmäßig ohne Rechnungsrohwerte'],
            ['Sitzungsbereinigung', 'Server-Retention oft unklar', 'Keine Speicherung + Button „Sitzungsdaten löschen“'],
          ],
        },
        howToTitle: 'Eingangsrechnungen im 50-XML-Stapel DSGVO-konform prüfen',
        howToSteps: [
          {
            name: 'Alle neuen Lieferanten-XMLs in einem Ordner sammeln',
            text: 'Legen Sie die eingegangenen .xml-Dateien (UBL oder CII, je bis 5 MB) lokal in einem Ordner bereit.',
          },
          {
            name: 'Mehrdatei-Auswahl im TabKlar-Prüfer starten',
            text: 'Wählen Sie unter /de/werkzeug/e-rechnung-pruefen bis zu 50 XML-Dateien per Klick oder Drag & Drop aus und starten Sie „Stapelprüfung starten“.',
          },
          {
            name: 'Abgewiesene Belege gezielt anklicken',
            text: 'Öffnen Sie in der Übersichtstabelle per „Prüfergebnis öffnen“ die wenigen Dateien mit offiziellen Fehlern zur Rücksprache mit dem Lieferanten.',
          },
          {
            name: 'Prüfnachweis sichern & Sitzung leeren',
            text: 'Laden Sie bei Bedarf den JSON-/CSV-Stapelbericht herunter und klicken Sie abschließend auf „Sitzungsdaten löschen“.',
          },
        ],
        faqHeading: 'Häufige Fragen zur lokalen Stapelprüfung',
        faqs: [
          {
            q: 'Kostet die 50-XML-Stapelprüfung oder der HTML-/JSON-Bericht aktuell Geld?',
            a: 'Während der aktuellen 0-€-Start-Aktion sind auch große Dateien bis 10.000 Positionen, Stapel bis 50 XMLs und die Einzel-Prüfnachweise kostenlos direkt im Browser freigeschaltet.',
          },
          {
            q: 'Ersetzt das Prüfprotokoll die GoBD-Archivierung der Original-XML?',
            a: 'Nein. Nach den GoBD muss stets die unveränderte Original-XML-Datei aufbewahrt werden; der Prüfbericht dokumentiert ergänzend Ihre technische Eingangsprüfung.',
          },
          {
            q: 'Kann ich prüfen, ob tatsächlich keine Daten ins Netz gehen?',
            a: 'Ja. Sobald das Regelpaket geladen ist, können Sie im Browser oder Rechner die Internetverbindung trennen — alle Validierungen laufen offline weiter.',
          },
        ],
        referencesHeading: 'Rechts- & Fachgrundlagen',
        references: [
          {
            title: 'Art. 25 DSGVO – Datenschutz durch Technikgestaltung (Privacy by Design)',
            source: 'Europäische Union (DSGVO)',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Grundsatz der Datenminimierung direkt durch lokale Architektur.',
          },
          {
            title: 'GoBD – Grundsätze zur ordnungsmäßigen Führung elektronischer Bücher',
            source: 'Bundesministerium der Finanzen',
            year: '2024',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Unveränderbare Aufbewahrung des strukturierten XML-Originals.',
          },
          {
            title: 'KoSIT – Standard XRechnung Spezifikation',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Technische Grundlage der lokal gebündelten Prügregeln.',
          },
        ],
      },
      'en-GB': {
        title: 'How SMEs & Tax Firms Batch-Validate Received Supplier E-Invoices Locally Under GDPR',
        seoTitle: 'Batch-Check Received E-Invoices Offline (GDPR) | TabKlar',
        metaDescription:
          'Validate up to 50 received UBL & CII supplier XML invoices sequentially inside your browser with zero uploads and export redacted JSON/HTML validation evidence.',
        keywords: [
          'batch validate supplier e-invoices offline',
          'GDPR e-invoice validation no upload',
          'redacted XML invoice validation report JSON HTML',
          'German 2025 B2B e-invoice receipt workflow',
          'tax advisor local XRechnung batch check',
        ],
        excerpt:
          'For accounts payable & accounting practices: inspect up to 50 vendor XMLs sequentially in browser RAM and keep vendor bank details out of third-party clouds.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Under Germany’s mandatory B2B e-invoice receipt rules, accounting inboxes receive dozens of supplier XMLs containing IBANs, pricing and contacts. Local browser batch validation runs up to 50 UBL or CII files sequentially in volatile worker memory with zero network transfer and produces redacted-by-default JSON and HTML evidence.',
        sections: [
          {
            heading: 'Real-World Example: Month-End Intake of 38 Vendor XML Invoices',
            paragraphs: [
              'Weber & Partner Tax Advisors and a 18-person construction firm review 38 incoming supplier XMLs at month-end. Pasting vendor invoices one by one into random free cloud tools risks GDPR Art. 25/28 exposure and slows down payable approvals.',
              'TabKlar lets AP staff select up to 50 XML files at once. Each invoice runs deterministically inside the browser Web Worker—and keeps working even if you disable Wi-Fi once the verified rule bundle is loaded.',
            ],
            codeExample: {
              label: 'Excerpt From Default Redacted JSON Evidence Report',
              code: `{
  "schemaVersion": "1.0",
  "ruleBundleVersion": "v2026-08-31",
  "extractedValuesIncluded": false,
  "classification": "TECHNICALLY_VALID",
  "detectedSyntax": "UBL_INVOICE",
  "detectedProfile": "XRECHNUNG",
  "officialErrorCount": 0,
  "plausibilityWarningCount": 0
}`,
            },
            bullets: [
              'Redacted by default: Single-file JSON and HTML reports omit extracted vendor names, line items and IBANs unless explicitly opted in.',
              'Zero storage footprint: Zero cookies, zero invoice fields in localStorage/IndexedDB and an instant Delete session data button.',
              'Actionable triage: Drill directly into failing files from the batch summary table or export a batch JSON/CSV log.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Cloud upload checkers vs TabKlar local batch queue',
          headers: ['Criterion', 'Random Web Upload Tool', 'TabKlar Browser Batch Queue'],
          rows: [
            ['Data Transfer', 'XML leaves your device / DPA review needed', 'Zero Upload — local Web Worker RAM only'],
            ['Batch Volume', 'Typically 1 invoice per upload', 'Up to 50 XMLs sequentially'],
            ['Evidence Privacy', 'Varying server retention policies', 'Redacted JSON/HTML by default (opt-in values)'],
            ['Session Reset', 'Unclear cache lifecycle', 'Volatile RAM + Delete session data action'],
          ],
        },
        howToTitle: 'Validate Up to 50 Incoming XMLs Locally',
        howToSteps: [
          {
            name: 'Save incoming vendor XMLs locally',
            text: 'Place received .xml files (UBL 2.1 or CII D16B up to 5 MB each) in a local inbox folder.',
          },
          {
            name: 'Queue the batch inside TabKlar',
            text: 'Open /en/tool/e-invoice-validator, select up to 50 XMLs and click Run batch validation.',
          },
          {
            name: 'Inspect only flagged failures',
            text: 'Click Open full result on any invalid rows to locate rule IDs (such as BR-DE-15) and request corrected supplier XMLs.',
          },
          {
            name: 'Export redacted evidence & clear RAM',
            text: 'Download batch JSON/CSV or single-file evidence and click Delete session data when done.',
          },
        ],
        faqHeading: 'FAQ on Local Batch E-Invoice Checks',
        faqs: [
          {
            q: 'Can I audit that no invoice data leaves my browser?',
            a: 'Yes. After loading the static SHA-256-verified validator bundle, you can switch offline and run validations continuously in browser memory.',
          },
          {
            q: 'Do validation reports replace archiving the original XML?',
            a: 'No. Tax archiving rules (such as German GoBD) require storing the unaltered original XML file alongside any intake logs.',
          },
          {
            q: 'Are 50-file batches unlocked during the current launch promo?',
            a: 'Yes. The temporary €0 Launch Offer unlocks up to 50 XMLs per batch queue, 10,000 lines per invoice and JSON/HTML evidence downloads free without sign-up.',
          },
        ],
        referencesHeading: 'Regulatory & Technical Sources',
        references: [
          {
            title: 'GDPR Article 25 – Data Protection by Design and by Default',
            source: 'European Union GDPR',
            year: '2016',
            url: 'https://gdpr-info.eu/art-25-gdpr/',
            note: 'Core legal principle for zero-upload client-side validation.',
          },
          {
            title: 'GoBD – German Electronic Accounting Archiving Rules',
            source: 'Federal Ministry of Finance (BMF)',
            year: '2024',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Requirement to preserve original structured XML documents unchanged.',
          },
          {
            title: 'Standard XRechnung 3.0.x Documentation',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Technical specification executed inside the local Web Worker.',
          },
        ],
      },
    },
  },

  // 8. Master Data Failures: BR-DE-2 (Seller Contact), BR-DE-16 (Tax/VAT ID), BR-DE-19 (IBAN) & Due Dates
  {
    id: 'einvoice-master-data-iban-vat',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-stammdaten-fehler-br-de-2-br-de-16-iban-pruefen',
      'en-GB': 'xrechnung-master-data-errors-br-de-2-br-de-16-iban-due-date',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['br-de-15-leitweg-id-bt10', 'br-de-18-skonto-payment-terms', 'check-xrechnung-locally'],
    locales: {
      'de-DE': {
        title: 'Zahlungsverzug durch Stammdaten-Fehler vermeiden: BR-DE-2, BR-DE-16, IBAN & Fälligkeitsdatum prüfen',
        seoTitle: 'XRechnung Stammdaten: BR-DE-2, BR-DE-16 & IBAN | TabKlar',
        metaDescription:
          'Warum fehlende Verkäuferkontakte (BR-DE-2), fehlende Steuernummern (BR-DE-16), Zahlendreher in der IBAN (BR-DE-19) und vertauschte Daten Zahlungen stoppen.',
        keywords: [
          'BR-DE-2 Verkäufer Kontakt BG-6',
          'BR-DE-16 Steuernummer USt-IdNr XRechnung',
          'BR-DE-19 IBAN Prüfziffer SEPA 58',
          'XRechnung Fälligkeitsdatum vor Rechnungsdatum',
          'Stammdaten XRechnung vor Versand prüfen',
        ],
        excerpt:
          'Typische Export-Fallen beim Einrichten neuer ERP-Mandanten: Unvollständige BG-6-Kontakte, vergessene Steuerkennungen, defekte IBANs und vertauschte Zahlungsziele vorab abfangen.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & ERP-Setup',
        directAnswer:
          'Selbst formal gültiges XML wird bei XRechnung abgelehnt, wenn Pflichtstammdaten fehlen: BR-DE-2 erzwingt beim Verkäufer Ansprechpartner-Name, Telefon und E-Mail (BT-41 bis BT-43), BR-DE-16 mindestens USt-IdNr. (BT-31) oder Steuernummer (BT-32) und BR-DE-19 eine Modulo-97-gültige IBAN bei SEPA-Überweisung (Code 58). TabKlar prüft zusätzlich Plausibilitäten wie Fälligkeitsdatum und doppelte Positionsnummern.',
        sections: [
          {
            heading: 'Praxisbeispiel: Neuer Firmenmandant nach Umstieg auf E-Rechnung',
            paragraphs: [
              'Nach der Umstellung auf ein neues Fakturaprogramm schickt ein Ingenieurbüro die ersten zehn B2B-XRechnungen heraus. Weil im neuen Mandanten zwar Firmenname und Adresse, aber keine direkte Telefonnummer (BT-42) hinterlegt war, schlägt BR-DE-2 sofort zu. Bei zwei anderen Rechnungen hat sich beim manuellen Kopieren der neuen Hausbank-IBAN ein Zahlendreher eingeschlichen.',
              'Neben den offiziellen KoSIT-Regeln BR-DE-2, BR-DE-16 und BR-DE-19 prüft TabKlar als klar gekennzeichnete eigene Plausibilitätshinweise auch jede IBAN per Modulo-97-Prüfziffer (TK-PL-IBAN-CHECKSUM), das BIC-Format, USt-IdNr.-Strukturen sowie vertauschte Datumsangaben (TK-PL-DUE-BEFORE-ISSUE).',
            ],
            codeExample: {
              label: 'UBL Pflichtblöcke: Verkäuferkontakt (BG-6), Steuerkennung & SEPA-Konto (Code 58)',
              code: `<cac:AccountingSupplierParty>
  <cac:Party>
    <!-- BT-31 (BR-DE-16) -->
    <cac:PartyTaxScheme>
      <cbc:CompanyID>DE123456789</cbc:CompanyID>
      <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
    <!-- BG-6: Name, Telefon & E-Mail zwingend (BR-DE-2) -->
    <cac:Contact>
      <cbc:Name>Sabine Becker</cbc:Name>
      <cbc:Telephone>+49 711 123456</cbc:Telephone>
      <cbc:ElectronicMail>abrechnung@beispiel-gmbh.example</cbc:ElectronicMail>
    </cac:Contact>
  </cac:Party>
</cac:AccountingSupplierParty>
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID> <!-- Modulo-97 gültige IBAN (BR-DE-19) -->
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'Strikte Trennung in TabKlar: Offizielle Fehler (BR-DE-2, BR-DE-16, BR-DE-19) erscheinen getrennt von TabKlar-Plausibilitätshinweisen (TK-PL-IBAN-CHECKSUM, TK-PL-BIC-FORMAT, TK-PL-DUE-BEFORE-ISSUE, TK-PL-DUPLICATE-LINE-ID).',
              'Direkte Feldzuordnung: Jeder Fund nennt die exakten Business Terms (z. B. BT-41 bis BT-43, BT-31, BT-84).',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Stammdaten-Prüfungen für schnelle Annahme beim Empfänger',
          headers: ['Regel / Hinweis', 'Quelle', 'Geprüfte Stammdaten (BT)'],
          rows: [
            ['BR-DE-2', 'Offiziell (XRechnung)', 'Name (BT-41), Telefon (BT-42) & E-Mail (BT-43) des Verkäufers'],
            ['BR-DE-16', 'Offiziell (XRechnung)', 'Mindestens USt-IdNr. (BT-31) oder Steuernummer (BT-32)'],
            ['BR-DE-19 / TK-PL-IBAN-CHECKSUM', 'XRechnung + TabKlar', 'SEPA-Zahlungskonto BT-84 per IBAN-Modulo-97-Prüfsumme'],
            ['TK-PL-DUE-BEFORE-ISSUE', 'TabKlar Plausibilität', 'Fälligkeitsdatum (BT-9) darf nicht vor Rechnungsdatum (BT-2) liegen'],
          ],
        },
        howToTitle: 'Neuen ERP-Export einmalig lokal auf Stammdaten prüfen',
        howToSteps: [
          {
            name: 'Testrechnung aus neuem Mandanten als XML exportieren',
            text: 'Erzeugen Sie aus Ihrem Rechnungsprogramm eine erste Musterrechnung als UBL oder CII XML.',
          },
          {
            name: 'Plausibilitätsoptionen in TabKlar aktiv lassen',
            text: 'Lassen Sie unter /de/werkzeug/e-rechnung-pruefen sowohl die offiziellen Regeln als auch die TabKlar-Plausibilitätshinweise aktiv.',
          },
          {
            name: 'Fehlende BG-6-Kontakte oder IBAN-Dreher ablesen',
            text: 'Prüfen Sie in den Tabs „Regelfunde“ und „Korrektur-Leitfäden“, ob Telefon, E-Mail, USt-IdNr. und IBAN komplett durchkommen.',
          },
          {
            name: 'Stammdaten korrigieren & erneut prüfen',
            text: 'Hinterlegen Sie fehlende Angaben zentral im Firmenprofil Ihres ERP und testen Sie ein zweites XML.',
          },
        ],
        faqHeading: 'Häufige Fragen zu Stammdaten-Fehlern',
        faqs: [
          {
            q: 'Muss bei BR-DE-2 zwingend ein persönlicher Mitarbeitername stehen?',
            a: 'Für BT-41 wird ein Ansprechpartner oder ersatzweise eine klare Abteilungsbezeichnung (z. B. „Buchhaltung / Abrechnung“) akzeptiert, solange Telefonnummer (BT-42) und E-Mail-Adresse (BT-43) ebenfalls gefüllt sind.',
          },
          {
            q: 'Welcher Zahlungsartencode löst die SEPA-IBAN-Prüfung aus?',
            a: 'Code 58 (SEPA Credit Transfer) sowie 30 (Credit Transfer) aktivieren in XRechnung die Prüfung einer validen Kontoverbindung bzw. IBAN.',
          },
          {
            q: 'Beeinflussen TabKlar-Plausibilitätshinweise das offizielle Validitätsergebnis?',
            a: 'Nein. Offizielle Fehler und TabKlar-Hinweise sind sauber voneinander getrennt — ein reiner Plausibilitätshinweis macht eine formal regelkonforme Rechnung nicht „technisch ungültig“.',
          },
        ],
        referencesHeading: 'Quellen & Spezifikationen',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Regeln BR-DE-2, BR-DE-16 & BR-DE-19',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Pflichtangaben zu Verkäuferkontakt, Steuernummern und SEPA-Konten.',
          },
          {
            title: 'ISO 13616 International Bank Account Number (IBAN Mod-97)',
            source: 'ISO / European Banking',
            year: '2020',
            url: 'https://www.iso.org/standard/81090.html',
            note: 'Grundlage für die mathematische IBAN-Prüfziffer.',
          },
          {
            title: 'CEN EN 16931-1 Business Groups BG-4 & BG-16',
            source: 'CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Semantische Felder für Verkäuferinformationen und Zahlungsanweisungen.',
          },
        ],
      },
      'en-GB': {
        title: 'Prevent Payment Delays: Catching BR-DE-2, BR-DE-16, IBAN Typos & Date Errors Before Sending',
        seoTitle: 'Fix BR-DE-2, BR-DE-16 & IBAN Errors in XRechnung | TabKlar',
        metaDescription:
          'Avoid rejections caused by missing seller phone/email (BR-DE-2), missing VAT/tax IDs (BR-DE-16), mistyped SEPA IBANs (BR-DE-19) or inverted due dates.',
        keywords: [
          'BR-DE-2 seller contact missing XRechnung',
          'BR-DE-16 seller VAT tax ID XML error',
          'BR-DE-19 invalid SEPA IBAN checksum',
          'e-invoice due date before issue date check',
          'validate invoice master data locally',
        ],
        excerpt:
          'Common ERP migration traps: catch incomplete seller contacts, missing tax identifiers, IBAN digit transpositions and inverted due dates before dispatch.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Syntactically valid XML invoices still bounce in Germany if mandatory seller master data is incomplete: BR-DE-2 enforces contact name, telephone and email (BT-41–BT-43), BR-DE-16 requires a VAT ID (BT-31) or tax number (BT-32), and BR-DE-19 validates the payee IBAN under SEPA code 58. TabKlar additionally flags IBAN mod-97 failures, inverted due dates and duplicate line IDs.',
        sections: [
          {
            heading: 'Real-World Example: First Invoices From a New Billing Setup',
            paragraphs: [
              'After migrating to new accounting software, an engineering consultancy exports its first ten B2B XRechnung invoices. Missing the seller’s contact phone number (BT-42) triggers BR-DE-2 across every file, while a transposed digit in the company’s updated bank account fails SEPA validation.',
              'Alongside official KoSIT rules (BR-DE-2, BR-DE-16, BR-DE-19), TabKlar runs clearly separated plausibility checks in the browser—covering IBAN mod-97 checksums (TK-PL-IBAN-CHECKSUM), BIC formatting, EU VAT ID structure, due-date ordering (TK-PL-DUE-BEFORE-ISSUE) and duplicate line identifiers (TK-PL-DUPLICATE-LINE-ID).',
            ],
            codeExample: {
              label: 'UBL Seller Contact (BG-6), Tax ID & SEPA Code 58 Account',
              code: `<cac:AccountingSupplierParty>
  <cac:Party>
    <cac:PartyTaxScheme>
      <cbc:CompanyID>DE123456789</cbc:CompanyID> <!-- BT-31 (BR-DE-16) -->
      <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
    </cac:PartyTaxScheme>
    <cac:Contact> <!-- BG-6 mandatory in XRechnung (BR-DE-2) -->
      <cbc:Name>Sabine Becker</cbc:Name>
      <cbc:Telephone>+49 711 123456</cbc:Telephone>
      <cbc:ElectronicMail>billing@example-supplier.example</cbc:ElectronicMail>
    </cac:Contact>
  </cac:Party>
</cac:AccountingSupplierParty>
<cac:PaymentMeans>
  <cbc:PaymentMeansCode>58</cbc:PaymentMeansCode>
  <cac:PayeeFinancialAccount>
    <cbc:ID>DE89370400440532013000</cbc:ID>
  </cac:PayeeFinancialAccount>
</cac:PaymentMeans>`,
            },
            bullets: [
              'Strict visual separation: Official CEN/KoSIT rules are never mixed into TabKlar advisory plausibility warnings.',
              'Actionable remediation: Each rule maps directly to BT-31, BT-41–BT-43, BT-84 and BT-9.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Master-data & plausibility checks preventing avoidable rejections',
          headers: ['Rule / Advisory ID', 'Source', 'Fields Checked (Business Terms)'],
          rows: [
            ['BR-DE-2', 'Official XRechnung', 'Seller contact name (BT-41), phone (BT-42) & email (BT-43)'],
            ['BR-DE-16', 'Official XRechnung', 'Seller VAT ID (BT-31) or tax registration ID (BT-32)'],
            ['BR-DE-19 / TK-PL-IBAN-CHECKSUM', 'XRechnung + TabKlar', 'Payee IBAN (BT-84) mod-97 check digit under SEPA 58'],
            ['TK-PL-DUE-BEFORE-ISSUE', 'TabKlar Advisory', 'Payment due date (BT-9) compared against IssueDate (BT-2)'],
          ],
        },
        howToTitle: 'Audit New ERP Exports Before Go-Live',
        howToSteps: [
          {
            name: 'Export one sample XML from your billing setup',
            text: 'Generate a realistic draft UBL or CII XML containing your live company profile.',
          },
          {
            name: 'Run TabKlar with plausibility checks enabled',
            text: 'Upload locally in /en/tool/e-invoice-validator keeping extra TabKlar plausibility notices checked.',
          },
          {
            name: 'Resolve missing BT contacts or bank checksums',
            text: 'Inspect official BR-DE errors and advisory TK-PL notices in the Findings tab.',
          },
          {
            name: 'Lock verified master data in your ERP',
            text: 'Save corrected phone, email, tax ID and IBAN fields in your company master record and verify one final XML.',
          },
        ],
        faqHeading: 'FAQ on Seller Master-Data Checks',
        faqs: [
          {
            q: 'Does BT-41 require an individual employee name?',
            a: 'A named department (e.g. "Accounts Receivable") is usually accepted in practice provided BT-41, BT-42 phone and BT-43 email are all populated.',
          },
          {
            q: 'Which PaymentMeansCode activates SEPA IBAN rules?',
            a: 'PaymentMeansCode 58 (SEPA credit transfer) enforces strict IBAN validation under German BR-DE-19.',
          },
          {
            q: 'Do TabKlar advisory warnings fail an otherwise valid invoice?',
            a: 'No. Advisory findings remain clearly separate from official XSD and Schematron errors.',
          },
        ],
        referencesHeading: 'Authoritative References',
        references: [
          {
            title: 'Standard XRechnung 3.0.x – Rules BR-DE-2, BR-DE-16 & BR-DE-19',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Mandatory seller contact, tax ID and SEPA account rules.',
          },
          {
            title: 'ISO 13616 International Bank Account Number (Mod-97)',
            source: 'ISO',
            year: '2020',
            url: 'https://www.iso.org/standard/81090.html',
            note: 'Algorithm underlying IBAN check-digit verification.',
          },
          {
            title: 'CEN EN 16931-1 Business Terms BG-4 & BG-16',
            source: 'CEN TC 434',
            year: '2026',
            url: 'https://github.com/ConnectingEurope/eInvoicing-EN16931',
            note: 'Semantic structure for supplier contact and financial accounts.',
          },
        ],
      },
    },
  },

  // 9. Code-List Rejections (EAS Endpoint IDs, ISO 4217 Currency, UNECE Rec 20 Units)
  {
    id: 'codelist-errors-eas-iso4217-rec20',
    category: 'einvoice',
    slugs: {
      'de-DE': 'xrechnung-codelisten-fehler-eas-einheiten-rec20-iso4217-loesen',
      'en-GB': 'fix-en16931-codelist-errors-eas-iso4217-unece-rec20',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['ubl-vs-cii-xrechnung-erp-datev', 'check-xrechnung-locally', 'br-de-15-leitweg-id-bt10'],
    locales: {
      'de-DE': {
        title: 'Kryptische Codelisten-Fehler in XRechnung lösen: EAS-IDs, ISO 4217 & UNECE-Einheiten (C62, HUR)',
        seoTitle: 'XRechnung Codelisten: EAS, ISO 4217 & UNECE Rec 20 | TabKlar',
        metaDescription:
          'Warum „Stück“ oder „Std.“ statt C62/HUR sowie falsche EAS-Endpunktcodes (BT-34/BT-49) XML-Rechnungen abbrechen — alle CEN-Codelisten direkt lokal im Browser prüfen.',
        keywords: [
          'UNECE Rec 20 Einheiten C62 HUR H87',
          'EAS Code BT-34 BT-49 elektronische Adresse',
          'XRechnung Codeliste ungültig Fehler',
          'ISO 4217 Währungscode XML prüfen',
          'unitCode Stück Stunde EN 16931',
        ],
        excerpt:
          'Typischer Stolperstein bei Handwerk & Software-Exporteuren: Deutsche Text-Einheiten oder veraltete Adress-Schema-Codes brechen Peppol & XRechnung.',
        directAnswerHeading: 'Kurzantwort für ERP-Integrationen',
        directAnswer:
          'EN 16931 und XRechnung erlauben in technischen Attributen keine freien deutschen Bezeichnungen wie „Stück“, „Std.“ oder „Euro“: Mengeneinheiten (BT-130 / BT-150) verlangen UNECE-Rec-20-Codes wie C62/H87 (Stück), HUR (Stunde) oder DAY (Tag), Währungen ISO 4217 (EUR, CHF, GBP) und elektronische Adressen (BT-34/BT-49) gültige EAS-Codes wie 0204, 9930 oder EM.',
        sections: [
          {
            heading: 'Praxisbeispiel: Warum „Std.“ und eine alte Adresskennung einen Export blockieren',
            paragraphs: [
              'Ein Maschinenbau-Zulieferer in Augsburg exportiert seine erste XRechnung für Engineering-Stunden aus dem ERP. Weil das Feld unitCode im Artikelstamm auf „Std.“ bzw. „PCS“ steht und beim Verkäufer für BT-34 ein ungültiges Schema ohne gültigen EAS-Schlüssel eingetragen ist, schlägt die Validierung bei jedem Kunden sofort fehl.',
              'TabKlar prüft jedes hochgeladene XML gegen fest gebündelte, SHA-256-verifizierte CEN-Codelisten direkt im lokalen Worker — darunter ISO 4217 (Währungen), UNECE Rec 20/21 (Maßeinheiten) und das aktuelle Electronic Address Scheme (EAS).',
            ],
            codeExample: {
              label: 'Korrekte Codelisten-Attribute in UBL 2.1 (EAS, ISO 4217 & UNECE Rec 20)',
              code: `<!-- Elektronische Adresse (BT-34) mit gültigem EAS-Code (EM = E-Mail, 0204 = Leitweg-ID) -->
<cbc:EndpointID schemeID="EM">rechnung@zulieferer.example</cbc:EndpointID>

<!-- Mengeneinheit: HUR statt "Std." und Währung ISO 4217 "EUR" statt "€" -->
<cac:InvoiceLine>
  <cbc:ID>1</cbc:ID>
  <cbc:InvoicedQuantity unitCode="HUR">12.50</cbc:InvoicedQuantity>
  <cbc:LineExtensionAmount currencyID="EUR">1500.00</cbc:LineExtensionAmount>
</cac:InvoiceLine>`,
            },
            bullets: [
              'Stück / Einheit: Nutzen Sie C62 („One / Unit“) oder H87 („Piece“) statt „Stk.“ oder „Pcs“.',
              'Arbeitszeit: Nutzen Sie HUR („Hour“) für Stunden, MIN für Minuten und DAY bzw. MON für Tage/Monate.',
              'Elektronische Adresse (BT-34 / BT-49): Seit XRechnung 3.0 Pflichtangabe — verbreitete EAS-Codes sind EM (E-Mail), 0204 (Leitweg-ID) und 9930 (deutsche USt-IdNr.).',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Die häufigsten deutschen Alltagsbegriffe und ihre verbindlichen XML-Codes',
          headers: ['Umgangssprachlich im ERP', 'Verbindlicher Code', 'Betroffene Codeliste / BT'],
          rows: [
            ['Stück / Stk. / Pau.', 'C62 oder H87', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['Stunde / Std. / hrs', 'HUR', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['Tag / Tage & Monat', 'DAY / MON', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['E-Mail / Leitweg-ID / USt-IdNr.', 'EM / 0204 / 9930', 'EAS Electronic Address Scheme (BT-34 / BT-49)'],
          ],
        },
        howToTitle: 'Codelistenfehler in 4 Schritten lokal aufspüren',
        howToSteps: [
          {
            name: 'XML-Rechnung in TabKlar laden',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen und wählen Sie Ihren ERP-Export lokal aus.',
          },
          {
            name: 'Codelisten-Treffer im Reiter „Regelfunde“ prüfen',
            text: 'Lesen Sie die gemeldete Regel-ID samt beanstandetem Attributwert (z. B. unitCode oder schemeID).',
          },
          {
            name: 'Einheiten-Mapping im Artikelstamm anpassen',
            text: 'Verknüpfen Sie deutsche Einheiten wie „Std.“ oder „Stück“ im ERP-Export fest mit HUR bzw. C62/H87.',
          },
          {
            name: 'Erneut lokal validieren',
            text: 'Testen Sie die aktualisierte Datei im Browser bis alle Code-List-Checks ohne Fehler durchlaufen.',
          },
        ],
        faqHeading: 'Häufige Fragen zu EAS- und Einheitencodes',
        faqs: [
          {
            q: 'Was ist der Unterschied zwischen C62 und H87?',
            a: 'C62 steht für die allgemeine Zähleinheit („one / unit“), H87 spezifischer für „Piece / Stück“. Beide gelten in EN 16931 und XRechnung 3.0 als gültige UNECE-Rec-20-Codes.',
          },
          {
            q: 'Warum verlangen viele Empfänger BT-34 mit schemeID="EM" oder "9930"?',
            a: 'XRechnung 3.0 fordert für Verkäufer (BT-34) und Käufer (BT-49) eine elektronische Adresse inklusive EAS-Schema; liegt keine Peppol- oder Leitweg-ID vor, wird oft EM (E-Mail-Adresse) genutzt.',
          },
          {
            q: 'Darf als Währung „€“ oder „EURO“ im XML stehen?',
            a: 'Nein. currencyID verlangt zwingend den dreistelligen Großbuchstaben-Code nach ISO 4217 (z. B. EUR, CHF, GBP).',
          },
        ],
        referencesHeading: 'Codelisten & Referenzen',
        references: [
          {
            title: 'Connecting Europe EN 16931 Official Code Lists (EAS, Rec 20, ISO 4217)',
            source: 'CEN TC 434 / CEF eInvoicing',
            year: '2026',
            url: 'https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/Registry+of+supporting+artefacts+to+implement+EN16931',
            note: 'Offizielle Codelisten-Tabellen für europäische E-Rechnungen.',
          },
          {
            title: 'Peppol BIS Billing 3.0 Code Lists (EAS & Unit Codes)',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/codelist/',
            note: 'Suchbare Übersicht zu EAS, UNECE Rec 20 und ISO 4217.',
          },
          {
            title: 'Standard XRechnung 3.0.x – Elektronische Adresse BT-34 / BT-49',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Verpflichtende Angabe von Endpunkten in XRechnung 3.0.',
          },
        ],
      },
      'en-GB': {
        title: 'Fixing Cryptic Code-List Errors: EAS Endpoint Schemes, ISO 4217 Currencies & UNECE Rec 20 Units',
        seoTitle: 'Fix EAS, ISO 4217 & UNECE Rec 20 XML Code Errors | TabKlar',
        metaDescription:
          'Why hrs, pcs or € symbols fail EN 16931 & XRechnung XML checks: verify UNECE Rec 20 units (C62, HUR, DAY), ISO 4217 currencies and EAS schemes locally.',
        keywords: [
          'UNECE Rec 20 C62 HUR H87 unitCode',
          'EAS schemeID BT-34 BT-49 XRechnung',
          'EN 16931 invalid code list XML error',
          'ISO 4217 currencyID XML validation',
          'validate e-invoice code lists browser',
        ],
        excerpt:
          'Engineering & SaaS exporter pitfall: stop plain-text units ("hrs", "pcs") and invalid endpoint schemes from failing European Schematron checks.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'EN 16931 and XRechnung reject human-readable strings inside coded XML attributes: line quantities (BT-130/BT-150) require UNECE Recommendation 20 codes such as C62/H87 (unit/piece) or HUR (hour), currencies require 3-letter ISO 4217 codes (EUR, CHF, GBP), and electronic addresses (BT-34/BT-49) require valid EAS schemes like 0204, 9930 or EM.',
        sections: [
          {
            heading: 'Real-World Case: When "hrs" and a Missing Endpoint Scheme Break Delivery',
            paragraphs: [
              'An Augsburg engineering supplier bills consultancy hours via a newly built ERP template. Because the ERP outputs unitCode="hrs" and leaves BT-34 EndpointID using an unsupported custom scheme string, both EN 16931 and XRechnung validators reject the export immediately.',
              'TabKlar bundles pinned CEN code lists (ISO 4217, UNECE Rec 20/21, EAS) verified by SHA-256 directly inside the browser worker so coded attributes validate offline in milliseconds.',
            ],
            codeExample: {
              label: 'Compliant Coded Attributes in UBL 2.1 (EAS, ISO 4217 & UNECE Rec 20)',
              code: `<!-- Seller Electronic Address (BT-34) with valid EAS scheme -->
<cbc:EndpointID schemeID="EM">billing@supplier.example</cbc:EndpointID>

<!-- Line unitCode HUR (hours) and ISO 4217 currency EUR -->
<cac:InvoiceLine>
  <cbc:ID>1</cbc:ID>
  <cbc:InvoicedQuantity unitCode="HUR">12.50</cbc:InvoicedQuantity>
  <cbc:LineExtensionAmount currencyID="EUR">1500.00</cbc:LineExtensionAmount>
</cac:InvoiceLine>`,
            },
            bullets: [
              'Units / Pieces: Map internal labels like "pcs" or "Stück" to C62 (one/unit) or H87 (piece).',
              'Time & Services: Map hours to HUR, minutes to MIN, days to DAY and months to MON.',
              'Electronic Addresses (BT-34 / BT-49): Mandatory in XRechnung 3.0; use EM (email), 0204 (Leitweg-ID) or 9930 (German VAT ID).',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Common billing labels mapped to mandatory EN 16931 codes',
          headers: ['Everyday Label in ERP', 'Standard XML Code', 'Code List / Business Term'],
          rows: [
            ['Piece / Unit / Each / Stück', 'C62 or H87', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['Hour / hrs / Stunde', 'HUR', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['Day / Month', 'DAY / MON', 'UNECE Rec 20 (BT-130 / BT-150)'],
            ['Email / Leitweg-ID / German VAT ID', 'EM / 0204 / 9930', 'EAS Scheme (BT-34 / BT-49)'],
          ],
        },
        howToTitle: 'Inspect Code-List Rejections Locally',
        howToSteps: [
          {
            name: 'Load your XML file in TabKlar',
            text: 'Open /en/tool/e-invoice-validator and pick the exported XML locally.',
          },
          {
            name: 'Check coded findings in Rule Findings',
            text: 'Identify the failing rule ID and inspect the offending unitCode, currencyID or schemeID value.',
          },
          {
            name: 'Update unit & endpoint mappings in ERP',
            text: 'Translate text unit names into official UNECE Rec 20 and EAS codes inside your export setup.',
          },
          {
            name: 'Re-run validation locally',
            text: 'Re-check the regenerated XML until zero code-list errors remain.',
          },
        ],
        faqHeading: 'FAQ on EN 16931 Code Lists',
        faqs: [
          {
            q: 'Should we choose C62 or H87 for standard product items?',
            a: 'Both C62 (one/unit) and H87 (piece) are valid UNECE Recommendation 20 codes accepted across XRechnung and Peppol BIS 3.0.',
          },
          {
            q: 'Why does XRechnung 3.0 require BT-34 and BT-49 EndpointIDs?',
            a: 'Both buyer and seller electronic addresses with valid EAS schemes support automated routing; EM (email) is widely used when no Peppol participant ID exists.',
          },
          {
            q: 'Are symbols like "€" or "£" valid in currencyID?',
            a: 'No. Always use uppercase 3-letter ISO 4217 currency codes such as EUR, GBP or CHF.',
          },
        ],
        referencesHeading: 'Official Code Lists & Standards',
        references: [
          {
            title: 'CEN TC 434 EN 16931 Registry of Supporting Code Lists',
            source: 'European Commission / Connecting Europe',
            year: '2026',
            url: 'https://ec.europa.eu/digital-building-blocks/sites/display/DIGITAL/Registry+of+supporting+artefacts+to+implement+EN16931',
            note: 'Authoritative EAS, UNECE Rec 20 and ISO 4217 registries.',
          },
          {
            title: 'Peppol BIS Billing 3.0 Code Lists',
            source: 'OpenPeppol',
            year: '2025',
            url: 'https://docs.peppol.eu/poacc/billing/3.0/codelist/',
            note: 'Developer reference for valid unit and electronic address codes.',
          },
          {
            title: 'Standard XRechnung 3.0.x Electronic Address Rules',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Requirements for BT-34 and BT-49 under German e-invoicing.',
          },
        ],
      },
    },
  },

  // 10. Security & Format Triage: ZUGFeRD PDFs, Spoofed .xml Extensions & XXE Risks
  {
    id: 'security-zugferd-pdf-xxe-triage',
    category: 'einvoice',
    slugs: {
      'de-DE': 'e-rechnung-sicherheit-zugferd-pdf-xml-xxe-abwehr',
      'en-GB': 'einvoice-security-zugferd-pdf-spoofed-xml-xxe-triage',
    },
    publishedIso: '2026-12-10',
    updatedIso: '2026-12-10',
    readingMinutes: 6,
    targetWorkspaceTab: 'einvoice',
    emitHowToSchema: true,
    howToDurationIso: 'PT3M',
    relatedIds: ['check-xrechnung-locally', 'csv-formula-injection-finance', 'batch-check-received-einvoices-gdpr'],
    locales: {
      'de-DE': {
        title: 'Sicherheit & Triage im Rechnungseingang: ZUGFeRD-PDF vs. XML, getarnte Dateien & XXE-Schutz',
        seoTitle: 'E-Rechnung Sicherheit: ZUGFeRD PDF & XXE-Schutz | TabKlar',
        metaDescription:
          'Wie ein Fail-Closed-Sicherheitstor beim Prüfen eingehender E-Rechnungen DOCTYPE/XXE-Risiken, umbenannte PDF/ZIP-Dateien und ZUGFeRD-PDF-Container sauber trennt.',
        keywords: [
          'ZUGFeRD PDF vs XRechnung XML Prüfer',
          'XXE DOCTYPE Sicherheit E-Rechnung XML',
          'getarnte PDF als XML erkennen',
          'sonstige Rechnung PDF vs EN 16931',
          'E-Rechnung sicher im Browser prüfen',
        ],
        excerpt:
          'Für Kreditorenbuchhaltung & IT-Sicherheit: Warum unbekannte Lieferanten-Anhänge zuerst durch ein striktes Browser-Sicherheitstor laufen sollten und wie ZUGFeRD-PDFs korrekt eingeordnet werden.',
        directAnswerHeading: 'Kurzantwort für Buchhaltung & IT-Security',
        directAnswer:
          'Im Rechnungseingang treffen oft gemischte Dateien ein: echte XRechnung-XMLs, hybride ZUGFeRD-/Factur-X-PDFs, einfache Bild-PDFs („sonstige Rechnungen“) sowie gelegentlich umbenannte ZIP-/PDF-Anhänge oder XML mit DOCTYPE-Deklarationen. Ein sicheres Prüfwerkzeug blockiert DOCTYPE, ENTITY, XInclude und getarnte Container vor dem Parsen und weist nicht unterstützte ZUGFeRD-PDFs klar ab.',
        sections: [
          {
            heading: 'Praxisbeispiel: Unbekannte Datei „rechnung_lieferant.xml“ im Kreditoren-Postfach',
            paragraphs: [
              'In der Kreditorenbuchhaltung eines Handelsunternehmens sendet ein neuer internationaler Lieferant eine Datei namens rechnung_2026.xml — tatsächlich verbirgt sich dahinter eine komprimierte ZIP- oder PDF-Datei, ein anderes Mal schickt ein Handwerker ein ZUGFeRD-PDF (PDF/A-3) statt reiner XML-Daten.',
              'Unsichere XML-Parser werten im schlimmsten Fall externe XML-Entitäten (XXE) aus oder liefern bei unvollständig unterstützten Formaten irreführende Teil-Ergebnisse. TabKlar schaltet deshalb vor dem eigentlichen Parsen eine harte 5-MB-, Tiefen- und Magickennungs-Sperre (Fail-Closed Safety Gate) vor.',
            ],
            codeExample: {
              label: 'Beispiele blockierter Sicherheitsmuster (vor XML-Parsing abgewiesen)',
              code: `<!-- 1. DOCTYPE / ENTITY (XXE-Risiko -> sofort abgelehnt) -->
<!DOCTYPE Invoice [ <!ENTITY ext SYSTEM "file:///etc/passwd"> ]>

<!-- 2. Getarnte PDF-Signatur in einer .xml-Datei (%PDF-1.7...) -->
<!-- 3. Hybride ZUGFeRD-/Factur-X-PDFs (v1.0 lehnt PDFs explizit ab) -->
<!-- 4. Übergröße (> 5 MB), Tiefe > 100 oder > 200.000 XML-Knoten -->`,
            },
            bullets: [
              'Keine XXE- oder Billion-Laughs-Angriffe: DOCTYPE, <!ENTITY>, XInclude, Schemalocation-Nachladungen sowie über 200.000 Knoten werden ohne Netzwerkaufruf sofort abgewiesen.',
              'Ehrliche Format-Abgrenzung: ZUGFeRD-/Factur-X-PDFs (PDF/A-3) werden in TabKlar v1.0 ausdrücklich mit klarem Hinweis abgelehnt statt ungefähr geprüft. Extrahiertes CII-XML lässt sich hingegen direkt als .xml prüfen.',
              'Dateinamen-Prüfung auf Anlagen (BG-24): Der Plausibilitätscheck TK-PL-UNSAFE-ATTACHMENT-NAME warnt zusätzlich vor Pfadtraversals („../“) in eingebetteten Anlagenamen.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'Verhalten des TabKlar-Sicherheitstors nach Eingangsdatei-Typ',
          headers: ['Eingangsdatei', 'Erkennung im Safety Gate', 'Verhalten in TabKlar v1.0'],
          rows: [
            ['Reine UBL / CII .xml (bis 5 MB)', 'Gültige XML ohne DOCTYPE', 'Vollständige 10-Stufen-Prüfung lokal im Worker'],
            ['ZUGFeRD / Factur-X .pdf', '.pdf-Endung oder %PDF-Magic-Bytes', 'Klare Ablehnung (kein unvollständiger PDF-Check in v1.0)'],
            ['XML mit <!DOCTYPE> / <!ENTITY>', 'Pre-Parse Byte- & Regex-Gate', 'Sofortige Sicherheitsablehnung vor DOM-/XSD-Parser'],
            ['Umbenanntes ZIP / Binärdatei als .xml', 'Magickennung PK / Null-Bytes', 'Sofortige Ablehnung ohne Parser-Absturz'],
          ],
        },
        howToTitle: 'Unbekannte Lieferantendateien sicher im Browser vorsortieren',
        howToSteps: [
          {
            name: 'Verdächtige oder neue .xml lokal in TabKlar wählen',
            text: 'Öffnen Sie /de/werkzeug/e-rechnung-pruefen im abgeschotteten Browser-Tab.',
          },
          {
            name: 'Safety-Gate-Meldung direkt ablesen',
            text: 'Erkennt TabKlar DOCTYPE, über 5 MB Größe oder umbenannte PDF-/ZIP-Bytes, erscheint sofort eine sichere Meldung.',
          },
          {
            name: 'Bei ZUGFeRD-PDF auf reines XML umstellen oder PDF getrennt prüfen',
            text: 'Fordern Sie bei Bedarf die reine XML-Fassung vom Lieferanten an, um sie vollständig per XSD & Schematron zu testen.',
          },
          {
            name: 'Sitzungsdaten am Ende löschen',
            text: 'Bereinigen Sie den Browser-Arbeitsspeicher mit einem Klick auf „Sitzungsdaten löschen“.',
          },
        ],
        faqHeading: 'Häufige Fragen zur E-Rechnung-Sicherheit & ZUGFeRD-Abgrenzung',
        faqs: [
          {
            q: 'Warum lehnt TabKlar ZUGFeRD-PDFs bewusst ab, statt zumindest das PDF anzuzeigen?',
            a: 'Bei hybriden PDF/A-3-Rechnungen zählt rechtlich der eingebettete CII-XML-Teil. Um keine Scheinsicherheit vorzutäuschen, lehnt v1.0 PDFs ausdrücklich ab, solange volle PDF/A-3-Extraktion noch vorbereitet wird.',
          },
          {
            q: 'Schützt das Browser-Sicherheitstor vor schädlichen XML-Dateien?',
            a: 'Ja. Der Validator blockiert DOCTYPE, interne und externe Entitäten sowie übermäßige XML-Tiefe noch vor dem Parsen im Worker und greift niemals auf Netzwerk oder lokale Dateien zu.',
          },
          {
            q: 'Prüft TabKlar auch Namen von PDF-Anlagen innerhalb einer XRechnung (BG-24)?',
            a: 'Ja. Der Plausibilitätscheck TK-PL-UNSAFE-ATTACHMENT-NAME warnt sofort, wenn ein eingebetteter Dateiname Pfadtrenner wie .. oder Schrägstriche enthält.',
          },
        ],
        referencesHeading: 'Sicherheits- & Standardquellen',
        references: [
          {
            title: 'OWASP XML External Entity (XXE) Prevention Cheat Sheet',
            source: 'OWASP Foundation',
            year: '2025',
            url: 'https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html',
            note: 'Best Practices zum Blockieren von DOCTYPE und ENTITY vor dem XML-Parsing.',
          },
          {
            title: 'Standard XRechnung 3.0.x & Anlagen (BG-24)',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Regeln zu eingebetteten Belegen in elektronischen Rechnungen.',
          },
          {
            title: 'BMF-Schreiben zur E-Rechnung vs. „sonstige Rechnung“ (PDF)',
            source: 'Bundesministerium der Finanzen',
            year: '2025',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Abgrenzung zwischen EN-16931-E-Rechnung und einfachen Bild-PDFs.',
          },
        ],
      },
      'en-GB': {
        title: 'Incoming E-Invoice Security & Format Triage: ZUGFeRD PDFs, Spoofed .xml Files & XXE Prevention',
        seoTitle: 'E-Invoice Security: ZUGFeRD PDF & XXE Triage | TabKlar',
        metaDescription:
          'How a fail-closed browser safety gate catches DOCTYPE/XXE payloads, ZIP/PDF files disguised as .xml, and cleanly refuses unsupported ZUGFeRD PDF containers.',
        keywords: [
          'XML XXE DOCTYPE safety e-invoice validator',
          'ZUGFeRD PDF vs XRechnung XML validator',
          'detect spoofed PDF ZIP renamed xml',
          'EN 16931 attachment filename safety BG-24',
          'safe client-side XML invoice parser',
        ],
        excerpt:
          'For AP teams and security leads: triage unknown supplier attachments safely inside a sandboxed browser Web Worker before touching ERP imports.',
        directAnswerHeading: 'Direct Answer',
        directAnswer:
          'Accounts-payable inboxes receive a mix of valid XRechnung XMLs, hybrid ZUGFeRD/Factur-X PDFs, plain image PDFs and occasionally renamed ZIP/PDF wrappers or DOCTYPE-laden XMLs. A fail-closed browser validator blocks DOCTYPE, ENTITY, XInclude and magic-byte spoofing before parsing while explicitly refusing ZUGFeRD PDF containers rather than guessing.',
        sections: [
          {
            heading: 'Real-World Example: Unfamiliar "invoice_2026.xml" Attachments From New Vendors',
            paragraphs: [
              'An accounts-payable specialist receives an email attachment named invoice_2026.xml from a newly onboarded international supplier—whose magic bytes turn out to be a compressed ZIP or PDF archive. Another supplier sends a hybrid ZUGFeRD PDF/A-3 document expecting standalone XML validation.',
              'Naive XML parsers can choke on oversized entity expansions or return partial misleading statuses on hybrid files. TabKlar enforces a fail-closed pre-parse safety gate enforcing 5 MB caps, nesting-depth limits, binary/PDF signature checks and strict DOCTYPE refusal.',
            ],
            codeExample: {
              label: 'Blocked Pre-Parse Security Patterns in TabKlar Safety Gate',
              code: `<!-- 1. DOCTYPE / ENTITY payloads blocked before parsing -->
<!DOCTYPE Invoice [ <!ENTITY ext SYSTEM "file:///etc/passwd"> ]>

<!-- 2. %PDF- magic bytes disguised with .xml extension -->
<!-- 3. Hybrid ZUGFeRD / Factur-X PDF containers (refused explicitly in v1.0) -->
<!-- 4. Files > 5 MB, XML nesting > 100 or > 200,000 elements -->`,
            },
            bullets: [
              'Zero XXE or entity-expansion risk: DOCTYPE, ENTITY, XInclude and network DTDs are blocked strictly prior to parsing.',
              'Honest format boundaries: ZUGFeRD/Factur-X PDFs are clearly refused in v1.0 so users never receive false-positive approximations; extracted standalone CII XML validates normally.',
              'Attachment path safety (BG-24): TabKlar plausibility check TK-PL-UNSAFE-ATTACHMENT-NAME flags embedded filenames containing traversal sequences like .. or slashes.',
            ],
          },
        ],
        comparisonTable: {
          caption: 'How TabKlar handles incoming invoice file formats safely',
          headers: ['Incoming Attachment', 'Pre-Parse Detection', 'TabKlar v1.0 Action'],
          rows: [
            ['Clean UBL / CII .xml (≤ 5 MB)', 'UTF XML without DOCTYPE', 'Full 10-stage local Web Worker validation'],
            ['ZUGFeRD / Factur-X .pdf', '.pdf extension or %PDF- header', 'Safe explicit refusal (v1.0 handles XML only)'],
            ['XML with <!DOCTYPE> / <!ENTITY>', 'Fail-closed byte/regex gate', 'Blocked prior to DOM/XSD parsing'],
            ['ZIP or binary disguised as .xml', 'PK magic bytes / null bytes', 'Clean user error with zero crashes'],
          ],
        },
        howToTitle: 'Triage Unknown Supplier Files Safely',
        howToSteps: [
          {
            name: 'Load the vendor file in TabKlar’s sandboxed worker',
            text: 'Open /en/tool/e-invoice-validator and pick the file locally without network upload.',
          },
          {
            name: 'Review immediate safety-gate messages',
            text: 'Check whether DOCTYPE declarations, oversized XMLs or renamed ZIP/PDF headers were flagged.',
          },
          {
            name: 'Request standalone XML for hybrid ZUGFeRD invoices',
            text: 'When a ZUGFeRD PDF is refused by v1.0, export or request the pure CII XML attachment to run full rule checks.',
          },
          {
            name: 'Clear session data when finished',
            text: 'Click Delete session data to wipe the file buffer from browser memory.',
          },
        ],
        faqHeading: 'FAQ on Validator Security & ZUGFeRD Scope',
        faqs: [
          {
            q: 'Why does version 1.0 refuse ZUGFeRD PDFs outright?',
            a: 'Because the embedded XML inside a ZUGFeRD PDF/A-3 governs machine validity. Rather than approximating PDF text, v1.0 rejects PDF files cleanly while PDF/A-3 container support is prepared.',
          },
          {
            q: 'Does blocking DOCTYPE stop XXE attacks completely?',
            a: 'Disallowing DOCTYPE and ENTITY declarations prior to XML parsing prevents external entity resolution and Billion Laughs expansion inside the browser worker.',
          },
          {
            q: 'Does TabKlar inspect filenames of embedded attachments (BG-24)?',
            a: 'Yes. Advisory rule TK-PL-UNSAFE-ATTACHMENT-NAME warns whenever embedded binary filenames include directory traversal characters.',
          },
        ],
        referencesHeading: 'Security & Standard References',
        references: [
          {
            title: 'OWASP XML External Entity (XXE) Prevention Cheat Sheet',
            source: 'OWASP Foundation',
            year: '2025',
            url: 'https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html',
            note: 'Recommended pre-parse blocking of DOCTYPE and entity definitions.',
          },
          {
            title: 'Standard XRechnung 3.0.x Embedded Attachments (BG-24)',
            source: 'KoSIT',
            year: '2026',
            url: 'https://xeinkauf.de/xrechnung/',
            note: 'Rules governing embedded supporting files inside XML invoices.',
          },
          {
            title: 'German BMF Guidance on Structured E-Invoices vs Standard PDFs',
            source: 'Federal Ministry of Finance (BMF)',
            year: '2025',
            url: 'https://www.bundesfinanzministerium.de/',
            note: 'Distinction between EN 16931 e-invoices and standard image PDFs.',
          },
        ],
      },
    },
  },
];
