# Block 7 catalogue, accessibility, performance and security

Status: evidence gate added 2026-12-29 (uni106). Read-only checks, synthetic
only, no network in the gate itself. Passing this gate is evidence for these
slices only. It does not prove real-user readiness: the backend stays
disabled and the 35 synthetic isolation cases stay NOT TESTED.

## Catalogue honesty
- 14 universities. Public totals reconcile from source data: 75 faculties,
  schools and colleges (70 listed plus AIUB 5), 213 departments (179 plus
  34), 396 programs (371 plus 25), 5,844 courses (3,992 stated as listed
  from official pages for the other 13 plus AIUB 1,852).
- 276 pending official lists stay counted and visible. Where no official
  source was found the section shows No Official Sources. Confidential is
  used only for information that is not legal to share.
- Authority verification stays pending for every university until a
  university authority verifies its own structure. Nothing is presented as
  authority-confirmed before that.

## Accessibility
- All 74 root pages carry lang and viewport, no positive tabindex, and
  every image carries alt text (checked by count, not by sampling).
- The global focus-visible ring in the shared sheet covers pages that also
  load small sheets without their own focus rules; the gate proves the
  shared sheet is present on those pages.
- Reduced-motion rules are present in the shared sheet. Keyboard order,
  contrast on a real phone and screen-reader behaviour still need checker
  and real-device evidence; this gate does not claim them.

## Performance
- Size budgets are enforced for the home page, the largest script and the
  largest stylesheet so regressions fail loudly. Sizes alone are not a
  performance pass; phone-width rendering evidence belongs to the checker.

## Security
- Security headers match between the static headers file and the Vercel
  configuration: nosniff, strict-origin-when-cross-origin referrer, frame
  DENY, camera microphone geolocation off, HSTS one year.
- No content security policy yet: inline scripts exist, so a policy must be
  designed and tested report-only first instead of added blindly.
- Robots private disallows cover clean and .html forms, the sitemap holds
  25 public urls, and no sitemap url is robots-disallowed; the two files
  are checked together so they cannot drift apart.
- Public assets and data are scanned for secret patterns. The public
  config keeps the master backend flag off, backend urls and keys empty,
  and every per-feature flag false, so flag-off means zero backend network.

## Remaining
Checker evidence per area on phone widths light and dark, real-phone
acceptance, content security policy report-only design, and the founder
decisions for Phase 2 isolation. NO-GO for real users stays.
