# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 10

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Query Parameter Crash / Unvalidated Template | `server.ts` | 262 | `req.query.template` was cast without allowlist validation before indexing `TEMPLATES`, causing an unhandled `TypeError` on invalid input. | Medium | Fixed | Added strict Zod query schema (`emailPreviewQuerySchema`) and parameter validation (`projectIdParamSchema`). |
| CSRF Token Replay & Origin Checks | `server/security.ts` | 22 | CSRF tokens could be replayed repeatedly within 12 hours, and `Origin: null` / `Sec-Fetch-Site: cross-site` checks were incomplete. | Medium | Fixed | Switched to domain-separated signing keys, 2-hour TTL, single-use nonce consumption (`consumeCsrfToken`), and stricter origin/fetch-site validation. |
| Missing Session Revocation on Sign-Out | `server/security.ts`, `server.ts` | 157 | Signing out cleared only browser state, leaving issued Bearer session tokens valid server-side until expiry. | Medium | Fixed | Added `POST /api/admin/logout` and server-side token ID (`jti`) revocation tracking in `revokeAdminSessionToken`. |
| Unbounded Request/Error Details | `server.ts` | 96, 331 | Validation errors returned internal Zod issue metadata and Express lacked a JSON catch-all error handler for malformed JSON or oversized bodies. | Medium | Fixed | Returned generic `errorCode` responses only, added JSON 404 `/api` catch-all, and added safe JSON error middleware for `400`/`413`/`500`. |
| Unstrict Request Object Schemas | `server/schemas.ts` | 22 | Request objects did not reject unexpected keys, control/CRLF characters, unbounded `startedAt` timestamps, or non-allowlisted countries. | Medium | Fixed | Added `.strict()` to all nested schemas, rejected control/CRLF characters, enforced country enum, and bounded anti-spam completion timestamps. |
| MIME, Double-Extension & Magic Bytes | `src/domain/fileValidation.ts` | 29, 98 | `.xlsx` permitted generic `application/octet-stream`, double extensions (`report.pdf.exe`) were not checked, `Math.random()` existed as a fallback, and binary signatures were not verified. | High | Fixed | Removed `application/octet-stream`, blocked intermediate dangerous extensions and bidi/control chars, added `inspectSampleFileSignature`, and required CSPRNG opaque IDs. |
| Sample Upload Gate & Scanner Interface | `server.ts`, `server/malwareScanner.ts` | 146 | `/api/uploads/sample` only checked two flags and had no concrete fail-closed malware scanner interface. | High | Fixed | Implemented `evaluateUploadSafeguards()` requiring uploads flag + configured scanner + persistence + verified rules, plus `FailClosedMalwareScanner`. |
| Incomplete Redaction & Deleted State Lock | `server/store.ts` | 326, 385 | Deleted projects could still be modified via `PATCH`, and `outputDetails` / `internalNotes` were not redacted upon project deletion. | Medium | Fixed | Blocked mutations on `'deleted'` projects (`DeletedProjectImmutableError` -> HTTP 409) and redacted notes/output details alongside contact PII. |
| Sensitive Log & Email Header Safety | `server/emailService.ts`, `src/domain/emailTemplates.ts` | 9, 138 | Preview logs included recipient email domains/subjects, and template interpolation did not strip CR/LF control characters. | Medium | Fixed | Removed recipient domains, subjects, and raw error messages from logs; stripped CR/LF/control chars from email context fields. |
| Missing Database & Storage Rules | `firestore.rules`, `storage.rules` | — | No Firebase Firestore or Cloud Storage security rules files existed in the repository root. | High | Fixed | Added fail-closed `firestore.rules` (admin-only, schema/size validated, immutable audits) and `storage.rules` (zero public reads, blocked direct writes). |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Secrets & Key Separation | `server/security.ts`, `.env.example` | Signing keys come from `SESSION_SECRET` / `CSRF_SECRET` with HMAC subkey derivation and no hardcoded fallback credentials. |
| Rate Limiting & Brute-Force | `server/security.ts`, `server.ts` | Memory-bounded rate limiters throttle form submissions, uploads, CSRF requests, and admin login attempts (`429` with `Retry-After`). |
| Session & Client Storage | `src/pages/AdminPage.tsx` | Admin Bearer tokens remain strictly in React state memory (`no-store` API headers) and are revoked server-side on sign-out. |

## PoC Verification

### 1. Invalid Email Template Name Crash & Arbitrary Path Parameter
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated query/path parameter reaching template lookup |
| Impact | Medium |
| Affected File | `server.ts:262` |
| Test Scenario | `GET /api/admin/projects/DK-2026-1001/email-preview?template=__proto__&lang=en-GB` |

#### How It Was Fixed
Added Zod validation (`projectIdParamSchema` and `emailPreviewQuerySchema`) constraining `projectId` to `^DK-\d{4}-\d{1,8}$` and `template` to the explicit allowlist of email templates before rendering.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Authenticated request arrives at `GET /api/admin/projects/:projectId/email-preview` | Enters route handler |
| 2 | `emailPreviewQuerySchema.safeParse(...)` checks `template` against `EMAIL_TEMPLATE_IDS` | Rejects `__proto__` |
| 3 | Handler immediately returns `400` JSON `{ errorCode: 'formValidationFailed' }` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Invalid template names or malformed project IDs fail validation with HTTP 400 and never reach template indexing or leak errors.

---

### 2. Masked Executable / Active-Payload Upload Bypass
#### Summary
| Field | Value |
|---|---|
| Issue Type | Extension/MIME spoofing & unconfigured upload transport |
| Impact | High |
| Affected File | `src/domain/fileValidation.ts`, `server/malwareScanner.ts`, `server.ts` |
| Test Scenario | Uploading `report.pdf.exe` or a `PK\x03\x04...vbaProject.bin` `.xlsx` payload to `POST /api/uploads/sample` |

#### How It Was Fixed
`POST /api/uploads/sample` rejects requests with `403 uploadsDisabled` unless all four production safeguards are enabled simultaneously, while `validateSampleFileDescriptor` and `inspectSampleFileSignature` block embedded executable extensions, non-OOXML MIME types, and embedded macro/script signatures.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/uploads/sample` passes origin/CSRF checks and calls `evaluateUploadSafeguards()` | Missing safeguards detected |
| 2 | Handler returns `403 { errorCode: 'uploadsDisabled' }` before transport processing | Upload blocked |
| 3 | Even inside `validateSampleFileDescriptor` / `inspectSampleFileSignature`, `report.pdf.exe` and `vbaProject.bin` are rejected | **Handled Safely** |

#### Conclusion
**Fix Verified** - Uploads remain strictly disabled by default and malicious double-extensions or active-content files are blocked at validation boundaries.

---

### 3. Mutating a Deleted Customer Project / Session Reuse After Logout
#### Summary
| Field | Value |
|---|---|
| Issue Type | Post-deletion mutation & unrevoked Bearer token reuse |
| Impact | Medium |
| Affected File | `server/store.ts`, `server/security.ts`, `server.ts` |
| Test Scenario | Calling `PATCH /api/admin/projects/DK-2026-1001` after `DELETE`, or reusing an admin token after `POST /api/admin/logout` |

#### How It Was Fixed
`deleteProject` redacts personal/output/note fields and transitions status to `'deleted'`, `updateProject` throws `DeletedProjectImmutableError` (mapped to HTTP 409) for deleted projects, and `POST /api/admin/logout` records the token `jti` in `revokedSessionJtis`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `DELETE /api/admin/projects/DK-2026-1001` sets `status: 'deleted'` and redacts fields | Audit event recorded |
| 2 | Subsequent `PATCH` hits `if (project.status === 'deleted') throw new DeletedProjectImmutableError()` | Returns HTTP 409 |
| 3 | `POST /api/admin/logout` stores `jti`; next `GET /api/admin/projects` hits `revokedSessionJtis.get(jti)` | Returns HTTP 401 **Handled Safely** |

#### Conclusion
**Fix Verified** - Deleted records are immutable, customer details are redacted, and logged-out tokens are rejected immediately.
