# Curated Correction Guide Process (`CORRECTION_GUIDE_VERSION = "2026-12-06.1"`)

## Non-AI, Deterministically Mapped Remediation

TabKlar never generates dynamic advice or free-form AI explanations at runtime. Instead, `src/features/einvoice/correctionGuide/index.ts` matches each finding's `ruleId` against an immutable, reviewed JSON knowledge base:

- **German (`de`)**: `src/features/einvoice/correctionGuide/de/{en16931,xrechnung,schema,tabklar}.json` (`40` reviewed entries total: `20` EN 16931, `12` XRechnung, `2` Schema, `6` TabKlar plausibility)
- **English (`en`)**: `src/features/einvoice/correctionGuide/en/{en16931,xrechnung,schema,tabklar}.json` (`40` reviewed entries total: `20` EN 16931, `12` XRechnung, `2` Schema, `6` TabKlar plausibility)

When a finding's `ruleId` starts with `XSD-`, `lookupCorrectionGuide()` maps it cleanly to the curated `XSD` guide entry so schema location errors always show actionable syntax remediation without fabrication. Findings without a curated entry display raw official rule metadata cleanly with `correctionGuide: null`.

## Editorial Schema Requirements

Every entry in `{de,en}/*.json` adheres to `CorrectionGuideEntry` (`src/features/einvoice/types.ts`):

- `ruleId`: Exact official rule identifier (e.g. `BR-DE-15`, `BR-CO-15`, `TK-PL-IBAN-MOD97`)
- `source`: `'EN16931' | 'XRECHNUNG' | 'SCHEMA' | 'TABKLAR'`
- `title`, `meaning`, `likelyCauses[]`, `correctionSteps[]`: Plain, concise, technical ERP/XML remediation instructions
- `businessTerms[]`: Explicit CEN Business Terms / Groups (`BT-*`, `BG-*`)
- `officialRule`: `true` for XSD/EN 16931/XRechnung, `false` for additional TabKlar plausibility rules
- `reviewed`: `true` (only `reviewed === true` entries are indexed at runtime!)
- `reviewedDate`: ISO date of editorial sign-off (e.g. `"2026-12-06"`)

## Quality & Language Guardrails

1. Every entry added to `de/*.json` MUST have a matching parity entry in `en/*.json` covering the exact same `ruleId` and `businessTerms`.
2. Remediation text MUST explain technical XML structure and ERP field mapping only — never legal interpretation, tax advice, or claims of guaranteed recipient acceptance.
3. All schema changes bump `CORRECTION_GUIDE_VERSION` (`src/features/einvoice/correctionGuide/index.ts`) so exported validation evidence reports record the exact editorial guide version.
4. Automated unit tests verify guide resolution, `reviewed === true` gating, and exact `de`/`en` symmetry.
