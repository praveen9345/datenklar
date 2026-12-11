# E-Invoice Validator Release Checklist

Every release changing validator rules, schemas, runtime assets, UI copy, routes, or engine logic must satisfy every gate below prior to deployment.

## 1. Asset & Rule-Bundle Integrity

- [ ] `/public/validators/manifest.json` has `active: true`, updated `bundleVersion`, and exact SHA-256 + byte lengths for all bundle and runtime files.
- [ ] `npm run check:einvoice-assets` passes (`46` verified files matching aggregate bundle SHA-256).
- [ ] `/public/validators/runtime/LICENSE.txt` is present and matches manifest hash.

## 2. Differential & Engine Accuracy

- [ ] `npm run test:einvoice-diff` reports `56/56 (100.00%)` validity agreement, `56/56 (100.00%)` exact rule/severity parity, and `discrepancyCount: 0`.
- [ ] CI pipeline with `KOSIT_VALIDATOR_JAR` + Java also executes reference CLI parity check if target host provides JVM.
- [ ] `npm run test:einvoice` passes (safety gate, `decimal.js` arithmetic, format/profile conflict, tamper checks, worker lifecycle, redacted reports).
- [ ] `npm run perf:einvoice` passes (`100`, `1,000`, and `10,000`-line benchmarks within budgets).

## 3. Localization, Copy & Forbidden-Claim Compliance

- [ ] `npm run check:i18n` passes (`de-DE` <-> `en-GB` 100% key parity across all namespaces including all 5 e-invoice namespaces, zero `[MISSING:` placeholders).
- [ ] Zero forbidden wording across UI, i18n, SEO, reports, and docs (`"guaranteed accepted"`, `"tax compliant"`, `"legally valid"`, `"official validator"`, `"government approved"`, `"100% accepted"`, `"human review"`, `"manual review"`, `"menschliche"`).

## 4. Build, TypeScript, SEO & Browser E2E

- [ ] `npm run lint` (`tsc --noEmit`) completes with `0` errors.
- [ ] `npm test` (entire Vitest suite) passes.
- [ ] `npm run build` (`vite build && tsx scripts/prerender.ts`) succeeds cleanly.
- [ ] `npm run check:seo` and `npm run check:production` pass across all localized routes including `/de/werkzeug/e-rechnung-pruefen`, `/en/tool/e-invoice-validator`, `/de/loesungen/e-rechnung-pruefen`, `/en/solutions/e-invoice-validation`, `/de/ratgeber/xrechnung-pruefen`, and `/en/guides/check-xrechnung`.
- [ ] `npx playwright test --project=chromium` passes (both `app.spec.ts` and all 6 tests in `einvoice.spec.ts`, including offline `setOffline(true)` CII execution, zero network/storage leakage audit, and 320px/640px responsive overflow `= 0`).
