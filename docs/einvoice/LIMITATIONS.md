# Technical Limitations & Explicit Boundaries (v1.0)

## Out-of-Scope Formats & Features in v1.0

1. **ZUGFeRD / Factur-X Hybrid PDFs (PDF/A-3)**:
   Hybrid PDFs are accepted: the embedded invoice XML (`factur-x.xml`, `zugferd-invoice.xml` or `xrechnung.xml`) is extracted locally in the browser with pdf.js (`src/features/einvoice/engine/pdfEmbeddedXml.ts`, 5 MB cap on both the PDF and the extracted XML, no network fetch, no rendering) and validated through the same pipeline as a standalone `.xml` file. The result is labelled as extracted from PDF. What is **not** checked: the visible PDF rendering (Sichtbeleg), PDF/A-3 conformance, and consistency between the PDF image and the embedded XML. Plain PDFs without an embedded invoice XML fail closed with `PDF_NO_EMBEDDED_XML`; unreadable/encrypted PDFs with `PDF_EXTRACTION_FAILED`; a PDF renamed to `.xml` with `UNSUPPORTED_PDF_V1`.
2. **Peppol BIS / Transport / SMP Reachability**:
   TabKlar does not validate Peppol BIS Billing 3.0 CIUS extensions, AS4 transmission envelopes, SBDH headers, or live Peppol participant lookup.
3. **Recipient-Specific Portal & Authority Rules**:
   Public authorities, ERP portals, and large buyers sometimes enforce bespoke validation rules beyond XRechnung `3.0.x` / CEN EN 16931. TabKlar always marks `recipientRequirementsChecked: false`.
4. **Digital Signatures & Seals (XAdES / XMLDSig)**:
   Signature elements are tolerated structurally under UBL schemas where permitted, but cryptographic certificate chains, CRL/OCSP checks, and timestamps are not verified.
5. **Tax, Legal & Factual Accounting Review**:
   Technical syntax and arithmetic conformance does not establish VAT liability, deductibility, contractual pricing accuracy, or tax compliance.
6. **Automatic XML Repair**:
   TabKlar is strictly read-only on uploaded invoice files and never alters or re-writes XML invoices.

## Browser Execution Constraints & Scaling Notes

- **Security Limits (`SAFETY_LIMITS`)**: Inputs exceeding `5 MB`, nesting depth `100`, `200,000` XML elements, `10,000` invoice lines, `20,000` characters per field, or `10 MB` decoded text are rejected fail-closed before validation.
- **15-Second Timeout (`TIMEOUT_MS = 15,000`)**: The browser UI terminates long-running Web Worker executions at `15 s` (`VALIDATION_TIMEOUT`) to protect tab responsiveness. Note that CEN EN 16931 XSLT2 Schematron stylesheets (`EN16931-UBL-validation.sef.json` at `~9.99 MB`, `EN16931-CII-validation.sef.json` at `~7.74 MB`) scale super-linearly with multi-thousand-line invoices under browser JS execution; very dense multi-thousand-line invoices can exceed the `15 s` browser timeout depending on client CPU speed.
- **Warm Bundle Offline Lifecycle**: Offline execution (`context.setOffline(true)`) works cleanly for subsequent files as long as the e-invoice route initialized and warmed up the Web Worker (`getVerifiedValidatorBundle`) while online, or when `Delete session data` has not been clicked yet (which intentionally terminates the worker).
- **Precision IBAN Workaround (`BR-DE-19` / `BR-DE-20`)**: Saxon-JS `2.7.0` uses IEEE-754 numbers for `xs:integer`; `schematronRunner.ts` compensates deterministically with native `BigInt` mod-97 checks for payment means codes `58` and `59`.
