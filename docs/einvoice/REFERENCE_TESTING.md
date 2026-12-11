# Reference Testing & Differential Verification

## Fixture Corpus (`72` Total / `56` Differential-Approved)

Indexed in `/test-fixtures/einvoice/manifest.json` with per-file SHA-256 checksums, origin metadata, license attribution, and target profile:

- **`official-en16931/` (`ConnectingEurope/eInvoicing-EN16931 v1.3.16`, EUPL-1.2)**
  Official UBL and CII conformance examples.
- **`xrechnung/`**
  Valid XRechnung 3.0 UBL Invoice, UBL CreditNote, CII Invoice, extension scenario invoices, missing `BT-10`, arithmetic mismatches, invalid IBAN, and unsupported profiles.
- **`mutations/`**
  Targeted single-rule fault mutations (duplicate line IDs, VAT math drift, missing seller/buyer terms, invalid code-list codes, future date inversions).
- **`precision/`**
  Floating-point edge cases (`0.1 + 0.2`, multi-line rounding boundaries, lexical decimal formatting) verifying `decimal.js@10.6.0` exact arithmetic.
- **`security/`**
  Adversarial inputs excluded from `differentialApproved`: `DOCTYPE` declarations, external entities, billion-laughs patterns, XInclude, processing instructions, external `schemaLocation`, UTF-16, NUL/binary, archives, renamed `%PDF-` files, and oversized `>5 MB` / deep-nesting payloads.

## Differential Comparison Harness (`npm run test:einvoice-diff`)

Script chain: `scripts/einvoice/compare-browser-reference.mjs` -> `compare-browser-reference-runner.ts` -> `run-reference-validator.mjs` + `normalize-reference-result.mjs` + `compare-reference-results.mjs`.

1. **In-Browser Engine Under Test**: Executes `runEInvoiceValidationPipeline()` against `/public/validators/*` using compiled `.sef.json` assets and `libxml2-wasm`.
2. **Reference Engine (`run-reference-validator.mjs`)**:
   - Compiles upstream raw `.xsl` stylesheets (`EN16931-UBL-validation.xsl`, `EN16931-CII-validation.xsl`, `XRechnung-UBL-validation.xsl`, `XRechnung-CII-validation.xsl`) fresh via `xslt3`, applies KoSIT `scenarios.xml` `<customLevel>` rules directly from XML, validates XSDs with `libxml2-wasm`, and applies exact BigInt IBAN check parity.
   - Supports optional external Java KoSIT Validator CLI verification when `KOSIT_VALIDATOR_JAR` and `java` are installed in CI (absent in lightweight container environments without a JVM).
3. **Comparison Criteria (`compare-reference-results.mjs`)**:
   Asserts **100.00% agreement** across all `56` differential-approved fixtures on both overall technical validity (`valid` / `invalid`) AND exact normalized `(ruleId, source, severity)` rule sets. Latest verified run: **`56/56 (100.00%)`** validity agreement, **`56/56 (100.00%)`** exact rule and severity parity, **`0` discrepancies**.

## Automated Test Suites

- **`npm run test:einvoice`** (`src/features/einvoice/tests/unit.test.ts` + `integration.test.ts`): Covers safety gate limits, `decimal.js` precision & tolerances, format/profile conflict detection, worker cancellation/timeout/second-file reset, bundle integrity tampering (`clearCachedValidatorBundle` failures), curated guide matching, and redacted vs opt-in reports.
- **`npm run perf:einvoice`** (`src/features/einvoice/tests/performance.test.ts`): Validates `100`-line, `1,000`-line, and `10,000`-line XRechnung invoices inside strict latency budgets and checks 5 consecutive runs for memory stability.
- **`npx playwright test --project=chromium tests/e2e/einvoice.spec.ts`**: 6 end-to-end tests in real Chromium verifying DE/EN routes, UBL & CII Web Worker validation, invalid file correction guides, security & ZUGFeRD rejections, redacted/opt-in downloads, `Delete session data`, zero network/storage leakage, **true offline execution via `context.setOffline(true)`**, keyboard tab navigation, and `320px`/`640px` responsive overflow.
