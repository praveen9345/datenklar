# Security Controls & Fail-Closed XML Gate

All untrusted invoice XML inputs are inspected in `src/features/einvoice/engine/safetyGate.ts` before reaching any DOM parser, XSD validator, or XSLT/Schematron runtime.

## Enforced Resource Limits (`SAFETY_LIMITS`)

| Control | Enforced Bound | Error Code |
| --- | --- | --- |
| Maximum file size | `5,242,880` bytes (`5 MB`) | `FILE_TOO_LARGE` |
| Maximum element nesting depth | `100` levels | `EXCESSIVE_DEPTH` |
| Maximum total XML elements | `200,000` elements | `EXCESSIVE_ELEMENTS` |
| Maximum invoice lines (`InvoiceLine`, `CreditNoteLine`, `IncludedSupplyChainTradeLineItem`) | `10,000` lines | `EXCESSIVE_INVOICE_LINES` |
| Maximum single field / attribute / CDATA length | `20,000` characters | `EXCESSIVE_TEXT_PER_FIELD` |
| Maximum total decoded XML text | `10,485,760` bytes (`10 MB`) | `EXCESSIVE_TOTAL_TEXT` |
| End-to-end worker validation timeout | `15,000 ms` (`15 s`) | `VALIDATION_TIMEOUT` |

Exceeding `15,000 ms` causes the main-thread `workerClient` to terminate the worker immediately via `worker.terminate()` and return a localized `VALIDATION_TIMEOUT` error.

## Pre-Parse Magic-Byte & Type Inspection

- **Extension & MIME Check**: Only `.xml` filenames with empty MIME, `application/xml`, `text/xml`, or `application/octet-stream` pass (`INVALID_EXTENSION`, `INVALID_MIME`).
- **Archive & Container Signatures**: Rejects `PK` ZIP/OOXML/ODF/JAR containers, gzip (`1F 8B`), 7z, and RAR archives (`DISALLOWED_ARCHIVE`).
- **PDF / ZUGFeRD Handling**: A `.pdf` file (or `application/pdf`) is parsed locally with pdf.js in `pdfEmbeddedXml.ts` — in-memory bytes only, worker fetch/Wasm/XFA/font loading disabled, 5 MB cap on the PDF and on the extracted XML, 15 s extraction timeout, password-protected PDFs refused. Only the well-known embedded names `factur-x.xml`, `zugferd-invoice.xml`, `xrechnung.xml` are extracted (only that one attachment's content is fetched) and then run through the full XML safety gate below. No embedded invoice XML fails closed with `PDF_NO_EMBEDDED_XML`, an unreadable PDF with `PDF_EXTRACTION_FAILED`, and `%PDF-` magic bytes inside an `.xml` file with `UNSUPPORTED_PDF_V1`.
- **Executable / Binary Rejection**: Blocks `MZ` (PE), `ELF`, Mach-O, WASM (`\0asm`), and OLE2 (`D0 CF 11 E0`) headers, NUL bytes (`0x00`), and disallowed ASCII control characters (`DISALLOWED_EXECUTABLE`, `DISALLOWED_BINARY_OR_NULL`).
- **Encoding Lock**: Rejects UTF-16/UTF-32 BOMs and non-UTF-8 `<?xml ... encoding="..." ?>` declarations (`UNSUPPORTED_ENCODING`); decodes strictly via `new TextDecoder('utf-8', { fatal: true })` (`MALFORMED_UTF8`).

## XML Injection & XXE Mitigations

- **DTD / DOCTYPE Prohibition**: Both streaming tag scanning and full-document regex guard reject any `<!DOCTYPE` (`DISALLOWED_DOCTYPE`) and `<!ENTITY` (`DISALLOWED_ENTITY`).
- **Custom Entity Reference Blocking**: Character references (`&#...;` / `&#x...;`) are range-validated (no NUL or invalid code points), and only XML's 5 built-in named entities (`lt`, `gt`, `amp`, `apos`, `quot`) are allowed (`DISALLOWED_EXTERNAL_ENTITY_REF`).
- **XInclude Prohibition**: Blocks `http://www.w3.org/2001/XInclude` namespace declarations and `xi:include` elements (`DISALLOWED_XINCLUDE`).
- **Processing Instructions**: Allows only a single leading `<?xml ...?>` declaration; rejects `xml-stylesheet`, `php`, or arbitrary processing instructions (`UNSAFE_PROCESSING_INSTRUCTION`).
- **External `schemaLocation` Blocking**: Rejects `http://`, `https://`, `ftp://`, `file://`, and UNC network paths in `schemaLocation` / `noNamespaceSchemaLocation`, permitting only inert OASIS UBL canonical documentation namespace prefixes without fetching them (`DISALLOWED_EXTERNAL_SCHEMA_LOCATION`).

## Libxml2 & Worker Network Isolation

- **Libxml2 Parse Options**: `validateWithBundledXsd` (`xsdValidator.ts`) compiles and runs schemas with `ParseOption.XML_PARSE_NONET | ParseOption.XML_PARSE_NO_XXE | ParseOption.XML_PARSE_NO_SYS_CATALOG` and registers a virtual `mem://` `XmlInputProvider` backed strictly by manifest-verified in-memory `Uint8Array` buffers.
- **Asset Tamper Detection (`bundleIntegrity.ts`)**: All 46 validator assets (`SaxonJS2.rt.js`, compiled `.sef.json`, upstream `.xsl`, XSDs, code lists) are SHA-256 verified against `/validators/manifest.json` inside the worker before evaluating `SaxonJS2.rt.js` or any rules.
- **Sanitized Error Output**: Exceptions are mapped through `safeErrors.ts` (`normalizeUnknownToSafeError`) so stack traces, internal filesystem paths, or partial invoice contents are never surfaced in UI alerts or telemetry.
- **No Raw HTML / Script Injection**: React renders findings as text nodes; HTML validation reports escape every interpolated value via strict HTML entity encoding (`escapeHtml` in `reportBuilder.ts`).
