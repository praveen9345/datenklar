# Validation Scope & Pinned Standards (v1.0)

## Pinned Rule Bundle (`2026-08-31`)

All validation rules and schema files are version-pinned in `/public/validators/manifest.json` (`bundleVersion: "2026-08-31"`, `publishedDate: "2026-09-02"`, aggregate SHA-256 `acaae70f6d257b35eec353dfce8acfc56cc950adddc46b2e058598b677e7c70d`):

- **XRechnung**: `3.0.x` (`3.0.2` configuration release `v2026-08-31`)
- **KoSIT Validator Configuration Reference**: `1.6.3` (`scenarios.xml` severity overrides mapped cleanly per syntax/extension/CVD scenario)
- **CEN EN 16931 Schematron**: `1.3.16` (compiled UBL and CII `.sef.json` rule sets)
- **Supported XML Syntaxes**:
  - OASIS UBL 2.1 `Invoice` (`urn:oasis:names:specification:ubl:schema:xsd:Invoice-2`)
  - OASIS UBL 2.1 `CreditNote` (`urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2`)
  - UN/CEFACT `CrossIndustryInvoice` CII D16B (`urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100`)

## Target Profile Selection & Conflict Handling

Users select `AUTO` (default), `XRECHNUNG`, or `EN16931` (`?profile=...` URL query parameter):

- **`AUTO`**: Runs EN 16931 rules for core EN 16931 invoices, or EN 16931 + XRechnung rules when `BT-24` declares XRechnung (`3.0` / `xrechnung` URN), or classifies unrecognized CIUS/non-supported profiles as `UNSUPPORTED_PROFILE`.
- **Conflict Visibility**: If a user explicitly targets `EN16931` while `BT-24` declares `XRECHNUNG` (or vice versa), TabKlar validates against the declared profile and surfaces a non-silent `profileConflict` status banner explaining the selected target, declared profile, and effective rule set.

## What Each Technical Check Covers

1. **XML Well-Formedness & Security Gate**: Strict UTF-8, single root element, size/depth/element/line bounds, rejection of DTDs, external entities, XInclude, and binary archives/PDFs.
2. **XML Schema Validation (XSD)**: Full structural element order, cardinality, and datatype conformance against bundled OASIS UBL 2.1 / UN/CEFACT D16B schemas via `libxml2-wasm`.
3. **CEN EN 16931 Business Rules (`BR-*`, `BR-CO-*`, `BR-CL-*`, `BR-S-*`, etc.)**: Official Schematron assertions with KoSIT `customLevel` severities.
4. **XRechnung `3.0.x` National Rules (`BR-DE-*`, `UBL-CR-*`, `CII-SR-*`, extension & CVD scenarios)**: Official German CIUS rules plus BigInt mod-97 IBAN verification for `BR-DE-19` / `BR-DE-20`.
5. **Exact Decimal Arithmetic Verification**: Deterministic checks via `decimal.js@10.6.0` covering line net totals, document allowances/charges (`BT-107` / `BT-108`), `BT-106`, `BT-109`, VAT category breakdown (`BT-116` / `BT-117`), `BT-110`, `BT-112`, `BT-115`, and lexical decimal formatting.
6. **Code Lists**: Local verification against 16 pinned code-list JSON assets (`eas`, `iso3166`, `iso4217`, `iso6523_icd`, `unece_rec20_21`, `untdid1001_*`, `untdid1153`, `untdid4461_payment_means`, `untdid5189_allowance`, `untdid7161_charge`, `vat_categories`, `vatex`).
7. **Additional TabKlar Plausibility Checks (`TK-PL-*`)**: Optional deterministic checks kept strictly separated from official XSD/Schematron counts and outcomes.

## Result Classifications (7 States)

- `TECHNICALLY_VALID` — Zero official errors/fatals, zero official warnings, zero schema errors, zero plausibility warnings/errors.
- `TECHNICALLY_VALID_WITH_WARNINGS` — Zero official errors/fatals, but official warnings/information or plausibility notices exist.
- `TECHNICALLY_INVALID` — One or more official `fatal` or `error` findings (XSD, EN 16931, or XRechnung).
- `NOT_READY_FOR_AUTOMATED_ACCEPTANCE` — Schematron execution failed to produce verifiable output while parsing otherwise ran.
- `RECIPIENT_REQUIREMENTS_UNKNOWN` — Supported status reserved when recipient-specific rules could not be assessed.
- `UNSUPPORTED_PROFILE` — Valid XML syntax whose declared profile/CIUS is outside XRechnung `3.0.x` / EN 16931 Core.
- `SECURITY_REJECTED` — Rejected pre-validation by the XML security gate.

Every result carries `recipientRequirementsChecked: false` and explicit scope notices.

## Explicitly Excluded in v1.0

- **ZUGFeRD / Factur-X PDF rendering & PDF/A-3 conformance**: The embedded invoice XML of hybrid PDFs is extracted locally and validated (see Limitations); the visible PDF rendering (Sichtbeleg), PDF/A-3 conformance and PDF/XML consistency are not checked. Plain PDFs without embedded invoice XML fail closed with `PDF_NO_EMBEDDED_XML`.
- **Peppol BIS / Peppol Transport / Participant Reachability**.
- **Recipient-Specific Portal Rules or Procurement-Authority Special Profiles**.
- **Digital Signatures / XAdES / Timestamp Cryptographic Verification**.
- **Tax, Legal, Accounting, or Factual Content Verification** (TabKlar performs technical validation only, never legal or tax advice).
- **Automatic XML Modification / Auto-Fix**.
