# Third-Party Components & Licenses

All validation schemas, stylesheets, and browser runtimes bundled for TabKlar's local e-invoice validator (`bundleVersion: 2026-08-31`) are attributed below and cataloged in machine-readable form in `docs/einvoice/third-party-licenses.json`.

## Summary Inventory

| Component | Version | Purpose | License |
| --- | --- | --- | --- |
| **KoSIT Validator Configuration XRechnung** | `3.0.2` (`v2026-08-31`, ref `1.6.3`) | XRechnung `scenarios.xml`, UBL & CII `.xsl` Schematron rules | Apache-2.0 |
| **CEN / ConnectingEurope eInvoicing EN 16931** | `1.3.16` | EN 16931 UBL & CII `.xsl` validation rules & example invoices | EUPL-1.2 |
| **OASIS UBL Schemas** | `2.1` | `UBL-Invoice-2.1.xsd`, `UBL-CreditNote-2.1.xsd`, common XSDs | OASIS IPR Policy (Royalty-Free) |
| **UN/CEFACT CrossIndustryInvoice Schemas** | `D16B` (`100pD16B`) | `CrossIndustryInvoice_100pD16B.xsd` & common CII XSDs | UN/CEFACT License |
| **Saxon-JS Browser Runtime (`SaxonJS2.rt.js` / `saxon-js` / `xslt3`)** | `2.7.0` | Browser/Node XSLT 3.0 execution of compiled `.sef.json` stylesheets | Saxonica Saxon-JS Binary License v1.0 (June 2020) |
| **`libxml2-wasm`** | `0.7.2` | In-browser WebAssembly XSD validation (`NONET`, `NO_XXE`) | MIT |
| **`@xmldom/xmldom`** | `^0.9.12` | DOM implementation for worker SVRL parsing & SaxonJS runtime shims | MIT |
| **`decimal.js`** | `10.6.0` | Exact arbitrary-precision decimal invoice arithmetic | MIT |
| **`fast-check`** | `^4.11.0` | Property-based testing (dev/test verification) | MIT |

## Exact Saxon-JS Binary License Notice (`/public/validators/runtime/LICENSE.txt`)

`SaxonJS2.rt.js` (`2.7.0`) is redistributed unmodified inside `/public/validators/runtime/` under the **Saxon-JS License Version 1.0 (June 2020)** by Saxonica Ltd.:

- Redistribution is permitted in binary (unmodified obfuscated JS) form solely as part of an application that makes use of the Software, subject to reproducing copyright/disclaimer notices (`public/validators/runtime/LICENSE.txt`), no reverse engineering/decompilation/disassembly except where explicitly permitted by law, no unauthorized trademark endorsement, and no standalone mirror redistribution making the Software directly available to third parties outside the application.
- Full verbatim text is preserved at `/public/validators/runtime/LICENSE.txt` and checksummed in `/public/validators/manifest.json`.
