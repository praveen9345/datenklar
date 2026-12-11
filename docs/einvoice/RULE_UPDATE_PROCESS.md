# Validator Rule & Asset Update Process

TabKlar treats e-invoice rule bundles as pinned, immutable build artifacts verified by SHA-256 checksums.

## Current Upstream Sources (`2026-08-31`)

Configured in `scripts/einvoice/prepare-validation-assets.mjs`:

1. **KoSIT XRechnung Validator Configuration (`3.0.2` / `v2026-08-31`)**
   `xrechnung-3.0.2-validator-configuration-2026-08-31.zip` (XRechnung `3.0.x`, KoSIT reference `1.6.3`, `scenarios.xml`, XRechnung UBL & CII `.xsl`).
2. **CEN EN 16931 UBL Validation (`1.3.16`)**
   `en16931-ubl-1.3.16.zip` (OASIS UBL 2.1 schemas + EN 16931 UBL `.xsl`).
3. **CEN EN 16931 CII Validation (`1.3.16`)**
   `en16931-cii-1.3.16.zip` (UN/CEFACT D16B schemas + EN 16931 CII `.xsl`).
4. **Saxon-JS Browser Runtime (`2.7.0`)**
   `SaxonJS-2.7.zip` (`SaxonJS2.rt.js` + `LICENSE.txt`).

## Step-by-Step Upgrade Procedure

1. **Pin New Release Coordinates**
   Update `BUNDLE_VERSION`, upstream release URLs/tags, and metadata (`xrechnungVersion`, `kositReferenceVersion`, `cenSchematronVersion`, `publishedDate`) in `scripts/einvoice/prepare-validation-assets.mjs`.
2. **Re-Build Pinned Assets & Compiled SEFs**
   Run `node scripts/einvoice/prepare-validation-assets.mjs`:
   - Downloads/unpacks official upstream releases into `.cache/einvoice-sources/`.
   - Copies XSDs and upstream `.xsl` + `scenarios.xml` into `/public/validators/xrechnung/<bundleVersion>/`.
   - Compiles each `.xsl` into `.sef.json` via `xslt3` (`-nogo`) for SaxonJS browser execution.
   - Extracts pinned JSON code lists (`code-lists/*.json`) from upstream Schematron/XSLT sources.
   - Computes individual file SHA-256 digests + sorted aggregate bundle SHA-256 and writes `/public/validators/manifest.json`.
3. **Sync Runtime & Scenario Metadata**
   - Review changes in `scenarios.xml` and update `KOSIT_SCENARIO_CUSTOM_LEVELS` in `src/features/einvoice/engine/schematronRunner.ts` if KoSIT added or changed `<customLevel>` rules.
   - Update fallback version displays if any UI strings/badges hardcode the bundle release date (`src/pages/EInvoiceValidatorPage.tsx`, `src/pages/EInvoiceSolutionsPage.tsx`, `src/features/einvoice/ruleIndex/`).
   - Regenerate rule & test manifests if applicable (`scripts/einvoice/generate-rule-index.mjs`, `scripts/einvoice/generate-test-manifest.mjs`).
4. **Audit Curated Correction Guides**
   Compare new/changed rule IDs against `src/features/einvoice/correctionGuide/{de,en}/*.json` and update `CORRECTION_GUIDE_VERSION` in `src/features/einvoice/correctionGuide/index.ts`.
5. **Run Full Verification Gate**
   Run `npm run release:check:einvoice` and Playwright E2E (`npx playwright test --project=chromium`), confirming `npm run check:einvoice-assets` (`46` verified files), `npm run test:einvoice-diff` (`0` discrepancies), all unit/integration/performance tests, and build/SEO checks pass before release.
