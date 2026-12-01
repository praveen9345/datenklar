# Security & Local Privacy Architecture (TabKlar)

> **Scope Notice**: This document describes the technical privacy and security safeguards in the **TabKlar** static web application. It is an engineering reference and does **not** replace formal legal review.

## 1. Zero-Upload Local Browser Processing

All automated data processing in `/de/werkzeug` and `/en/workspace` runs **100% locally in the visitor's browser** inside isolated Web Workers:

- **No Server File Uploads**: Spreadsheets (`.xlsx`, `.xls`, `.csv`) and PDFs never leave the user's device during Workspace processing.
- **No Cloud Storage or Databases**: There is no backend server, no `/api/*` endpoint, no file bucket, and no server-side session database.
- **No AI / External LLM APIs**: Cleanup, PDF table parsing, Tesseract.js OCR language data, and monthly report consolidation run deterministically on the user's machine.

## 2. Spreadsheet & Input Hardening

- **Formula Injection Neutralisation (`src/domain/cleanupEngine.ts`, `src/domain/exportWorkbook.ts`)**: All string cells exported to `.xlsx` and `.csv` prefix dangerous leading formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`) with an apostrophe (`'`) to protect Excel users against CSV/formula injection.
- **Strict Parsing Without Silent Guessing**: Ambiguous European vs. US decimal separators or unrecognized date strings are flagged inline (`confirmation_required`) rather than silently coerced.
- **URL-Validated Payment Links (`src/config/payments.ts`)**: Only strict `https://` URLs with non-empty hostnames are rendered for optional Mollie Payment Links; zero API secrets exist in the repository or bundle.

## 3. Static Hosting Headers (`public/_headers` & `netlify.toml`)

- Enforces `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Permitted-Cross-Domain-Policies: none`, and `Strict-Transport-Security: max-age=31536000; includeSubDomains` across static routes on Netlify.
- `tabklar-assessment` Netlify Form submissions pass an explicit honeypot field (`bot-field`) and exclude any uploaded business files.
