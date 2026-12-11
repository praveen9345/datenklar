# Privacy & Volatile-Memory Architecture

## Zero Upload & Zero External Processing

- **100% Client-Side Execution**: Selected e-invoice XML files remain exclusively on the user's device. Neither invoice files nor extracted fields (`BT-1`, seller/buyer names, VAT IDs, IBANs, amounts, line descriptions, or `buyerReference` / `Leitweg-ID`) are ever transmitted to TabKlar servers or third-party endpoints.
- **Static Pinned Assets Only**: Browser network activity consists solely of loading static app assets and `/validators/*` rule assets (checked offline once loaded into the warm Web Worker). No invoice parameters or hashes leave the browser.
- **URL Safety**: Only non-sensitive UI target selection (`?profile=AUTO|XRECHNUNG|EN16931`) is stored in URL query parameters (`SAFE_QUERY_KEYS` in `src/i18n/routeMap.ts`).

## Zero Persistent Browser Storage

The e-invoice validator guarantees zero writes to:

- `window.localStorage`
- `window.sessionStorage`
- `IndexedDB`
- `document.cookie`
- `Cache Storage` (`window.caches`)

This invariant is continuously audited inside Playwright Chromium E2E tests (`tests/e2e/einvoice.spec.ts`, test `15-18`) which assert zero network leakage of invoice tokens and zero storage entries before, during, and after validation.

## Volatile Memory Scrubbing & Session Erasure

- **Worker Buffer Lifecycle**: Uploaded `File` bytes are transferred into `einvoiceValidator.worker.ts`, processed inside a single `finally`-guarded run, and zeroed via `byteView.fill(0)` immediately when pipeline execution finishes or throws.
- **Instant User Erasure (`Delete session data` / `Sitzungsdaten löschen`)**:
  - Terminates the Web Worker immediately (`worker.terminate()`), releasing all WASM heaps, SaxonJS objects, and parsed trees.
  - Revokes all created Blob Object URLs (`URL.revokeObjectURL`).
  - Clears all volatile React state (`result`, `selectedFile`, `safeError`, transient marked-corrected IDs, `<input type="file">`).
- **Route Unmount Cleanup**: Navigating away from the validator route triggers the same `useEffect` cleanup (worker termination + Object URL revocation).

## Redacted-by-Default Evidence Reports & Preview Controls

- **Redacted Reports Default (`includeExtractedValues: false`)**: Downloading a JSON or HTML validation report omits extracted personal/commercial invoice values (`sellerName`, `buyerName`, `invoiceNumber`, `buyerReference`, `sellerVatId`, `iban`, etc.) unless the user explicitly enables the opt-in checkbox `"Include selected extracted invoice values in JSON/HTML evidence report"`.
- **Workspace Preview Toggle**: Users can uncheck `"Display extracted invoice data preview in the workspace"` prior to validation so invoice header/party/line data remains hidden in the `Invoice data` tab until explicitly revealed for the active session.
- **Zero Analytics / Error-Log Forwarding**: Telemetry scripts (`telemetryClient.ts`) are never invoked by the validator engine or results workspace with invoice data or validation findings.
