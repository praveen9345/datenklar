# Production Readiness Checklist (TabKlar)

Complete every item below before publishing the live Netlify site. See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for deployment steps.

## 1. Operator & Legal Review (Blocking)
- [ ] Replace every `[PLATZHALTER: ...]` / `[PLACEHOLDER: ...]` value in `src/config/business.ts` (`operatorName`, `legalBusinessName`, `businessAddress`, `emailAddress`, `telephoneNumber`, `vatStatus`, `vatIdPlaceholder`, `commercialRegistrationPlaceholder`).
- [ ] Arrange independent legal review of German `Datenschutzerklärung` and `AGB-Hinweise` and English `Privacy Policy` and `Terms Notice`.
- [ ] Disclose Netlify static hosting, Netlify Forms enquiry handling, and (if configured) Mollie Payment Links accurately in the Privacy Policy.
- [ ] Set `LEGAL_REVIEW_CONFIRMED=true` in the build environment (`npm run check:production` reports `Blocking: 0`).

## 2. Custom Domain, HTTPS & SEO (Blocking)
- [ ] Set an HTTPS URL (without trailing slash) for `VITE_PRODUCTION_DOMAIN` and run `npm run build` so `dist/sitemap.xml` and `dist/robots.txt` use the live domain.
- [ ] Verify Netlify enforces HTTPS (`Strict-Transport-Security` active via `public/_headers`).
- [ ] Run `npm run check:i18n` and verify 100% key parity across `de-DE` and `en-GB`.
- [ ] Run `npm run check:seo -- --strict --origin https://<your-domain>` and verify `sitemap.xml` includes `/de/werkzeug` and `/en/workspace` and excludes `/de/danke` and `/en/thank-you`.

## 3. Netlify Forms & Mollie Payment Links (Optional / Operational)
- [ ] Submit one test enquiry on Netlify and confirm it arrives under **Forms -> tabklar-assessment** with email notifications enabled.
- [ ] Verify Netlify Spam Filtering / honeypot field (`bot-field`) is active.
- [ ] (When ready for direct checkout) Add public Mollie HTTPS Payment Links to `src/config/payments.ts` and rebuild `dist/` (never put `live_...` / `test_...` Mollie API keys into client code).

## 4. Final Verification
- [ ] Run `npm test` (Vitest unit & integration tests).
- [ ] Run `npm run smoke-test -- --url https://<your-domain>` after publishing `dist/`.
