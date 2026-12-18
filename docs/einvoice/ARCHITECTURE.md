# E-Invoice Validator Architecture (`tabklar-einvoice-1.0.0`)

## Design Principles

TabKlar's browser-local e-invoice validator (`E-Rechnung prüfen` / `Check an e-invoice`) runs deterministic, version-pinned XML validation completely inside the user's browser tab:

- **Zero AI & Zero Server Uploads**: No file bytes, parsed fields, identifiers, IBANs, or findings leave the device. No LLM inference or external validation endpoints are called.
- **Zero Persistent Browser Storage**: Nothing is written to `localStorage`, `sessionStorage`, `IndexedDB`, cookies, or `Cache Storage`. Validation results and previews live solely in volatile React state and Web Worker RAM.
- **Fail-Closed Execution**: Missing or checksum-mismatched rule bundles, parser anomalies, unsafe XML constructs (`DOCTYPE`, external entities, `XInclude`), unsupported formats (e.g. plain PDFs without embedded invoice XML), or engine failures never fall back to approximate heuristics.

## Runtime Components

- **Routes & Pages**
  - DE tool workspace: `/de/werkzeug/e-rechnung-pruefen` (`src/pages/EInvoiceValidatorPage.tsx`)
  - EN tool workspace: `/en/tool/e-invoice-validator`
  - DE scope & limits page: `/de/loesungen/e-rechnung-pruefen` (`src/pages/EInvoiceSolutionsPage.tsx`)
  - EN scope & limits page: `/en/solutions/e-invoice-validation`
  - Feature flag: `ENABLE_EINVOICE_VALIDATOR` in `src/config/featureFlags.ts`
- **Dedicated Module Web Worker (`src/features/einvoice/workers/einvoiceValidator.worker.ts`)**
  - Spawned via `createEInvoiceWorkerClient` (`src/features/einvoice/engine/workerClient.ts`) using Vite module workers (`{ type: 'module' }`).
  - Emits `{ type: 'ready' }` only after top-level WASM/module initialization completes (including `libxml2-wasm`), preventing race conditions on first submission.
  - Transfers the `ArrayBuffer` of the selected XML file directly to the worker, runs the 10-stage pipeline, and overwrites `byteView.fill(0)` before dropping references in `finally`.
  - Kept warm in worker RAM across consecutive **"Validate another file"** runs (allowing 100% offline subsequent validations once loaded), and immediately terminated via `worker.terminate()` on **"Delete session data"**, timeout (`15,000 ms`), explicit cancel, or route unmount.

## 10-Stage Validation Pipeline (`src/features/einvoice/engine/validateEInvoicePipeline.ts`)

1. **`file_gate` — Bundle Integrity & Pre-Flight**
   - `getVerifiedValidatorBundle` (`src/features/einvoice/engine/bundleIntegrity.ts`) loads `/validators/manifest.json` (`bundleVersion: "2026-08-31"`, `active: true`), verifies every individual file's byte length and Web Crypto SHA-256 digest across all 46 bundle + runtime files, and verifies the sorted aggregate bundle SHA-256 (`81fa056d092e4bb848fe3c7816fd454f81ec533c38feec0f966140412dcf2e66`).
2. **`secure_parse` — Fail-Closed XML Security Gate (`src/features/einvoice/engine/safetyGate.ts`)**
   - Enforces `.xml` extension, MIME allowlist, size limit (`5 MB`), magic-byte rejection of PDFs/archives/executables/UTF-16/32 BOM/NUL bytes, strict UTF-8 decoding, structural well-formedness scan, and hard blocks on `<!DOCTYPE`, `<!ENTITY`, `XInclude`, unsafe processing instructions, external `schemaLocation` hints, depth (`100`), element count (`200,000`), line count (`10,000`), field length (`20,000`), and total decoded text (`10 MB`).
3. **`syntax_detection` — Syntax & Profile Detection (`src/features/einvoice/engine/formatDetector.ts`)**
   - Identifies root namespace & local element name: OASIS UBL 2.1 `Invoice`, OASIS UBL 2.1 `CreditNote`, or UN/CEFACT `CrossIndustryInvoice` (CII D16B).
   - Inspects `BT-24` (`CustomizationID` / `GuidelineSpecifiedDocumentContextParameter/ID`) to determine declared profile (`XRECHNUNG`, `EN16931`, or unsupported CIUS/profile) and resolves KoSIT `scenarios.xml` scenario keys and conflict notices without silently overriding declared profiles.
4. **`schema_validation` — XSD Schema Check (`src/features/einvoice/engine/xsdValidator.ts`)**
   - Validates in-memory against pinned OASIS UBL 2.1 or UN/CEFACT D16B XSDs via `libxml2-wasm@0.7.2` with `XML_PARSE_NONET | XML_PARSE_NO_XXE | XML_PARSE_NO_SYS_CATALOG` and a `mem://` custom input provider serving only manifest-verified schema bytes.
5. **`en16931_validation` — CEN EN 16931 Schematron (`1.3.16`)**
   - Executes compiled `.sef.json` stylesheets inside `SaxonJS2.rt.js` (`saxon-js@2.7.0`) backed by `@xmldom/xmldom@0.9.12` worker DOM shims, applying KoSIT `customLevel` severity overrides.
6. **`profile_validation` — XRechnung `3.0.x` Schematron (`KoSIT 1.6.3 / 2026-08-31`)**
   - Executes compiled XRechnung `.sef.json` rules in SaxonJS.
   - **Precision IBAN Workaround (`BR-DE-19` / `BR-DE-20`)**: Because SaxonJS `2.7.0` represents `xs:integer` as IEEE-754 floating-point numbers (~15 digits of precision), `xr:checkIBAN()` inside XPath fails on 22+ digit IBANs (`mod 97`). `schematronRunner.ts` verifies `BR-DE-19` (code `58`) and `BR-DE-20` (code `59`) using exact arbitrary-precision `BigInt` mod-97 arithmetic matching the official Java Saxon XPath result.
7. **`arithmetic_validation` — Canonical Extraction, Exact Decimal Math & Code Lists**
   - `invoiceExtractor.ts` builds a canonical syntax-neutral model (`BT-*` / `BG-*` fields, lines, VAT breakdown).
   - `arithmeticReconciler.ts` uses `decimal.js@10.6.0` (never IEEE-754 `number`) to verify line net amounts, `BT-106`, `BT-107`, `BT-108`, `BT-109`, `BT-116`, `BT-117`, `BT-110`, `BT-112`, `BT-115`, and strict XML lexical decimals.
   - `codeListChecker.ts` validates extracted codes (`BT-3`, `BT-5`, VAT categories/exemptions, countries, payment means, allowances/charges, `EAS`, `ICD`, `Rec 20/21`, `UNTDID 1153`) against pinned JSON lists in the verified bundle.
8. **`plausibility_validation` — Additional TabKlar Checks (Strictly Separated)**
   - Optional (`plausibilityChecker.ts`) deterministic checks (`TK-PL-*`: IBAN mod-97, issue/due date ordering, duplicate invoice line IDs, buyer reference advisories) reported in a dedicated section separate from official XSD/EN 16931/XRechnung findings.
9. **`correction_guide` — Curated Guide Attachment**
   - Attaches reviewed bilingual explanations (`CORRECTION_GUIDE_VERSION = "2026-12-06.1"`) by exact `ruleId` match with zero AI generation (`src/features/einvoice/correctionGuide/index.ts`).
10. **`report_generation` — Deterministic Classification & Redacted-by-Default Evidence**
    - Computes the 7-state `ValidationClassification` (`classification.ts`) and builds the volatile `ValidationResult`. JSON/HTML report builders (`src/features/einvoice/reports/reportBuilder.ts`) omit extracted invoice values by default unless explicitly opted in.
