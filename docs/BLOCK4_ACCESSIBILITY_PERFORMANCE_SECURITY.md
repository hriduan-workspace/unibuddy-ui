# Block 4 accessibility, performance and security

Status: increment 1 shipped in uni131 (2026-12-30), increment 2 in uni134 (2026-12-31): build generator CSP parity fix, inline scripts externalised, script-src unsafe-inline dropped, security.txt, UniScholar https-only links and query disclosure. Style attributes, catalogue split, accessibility evidence and CSP enforcement remain. Block 3 catalogue work
stays open for the 60 programs with no official coded course list published;
nothing was invented for them, and Block 4 starts without closing Block 3.
NO-GO stands: backend disabled, every feature flag off, 35 hosted synthetic
isolation cases NOT TESTED (local proof is separate), no real login, money,
live AI or native app. Documents still lag at the uni106 edition until
Block 8.

## Increment 1: content security policy, report-only

The preview now sends `Content-Security-Policy-Report-Only` on every route,
identical in `vercel.json`, root `_headers` and `public/_headers`, so all
three hosts carry the same policy. Report-only blocks nothing; it exists to
surface violations before any enforcing policy is considered.

Policy shape, matched to what the site actually loads today:

- `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`,
  `form-action 'self'`, `frame-ancestors 'none'`, `manifest-src 'self'`.
- `script-src` and `style-src` keep `'unsafe-inline'` for now because inline
  scripts and style attributes still ship. Dropping it requires removing or
  hashing those first; that is later Block 4 work, not a silent flip.
- `connect-src` allows only self plus the three UniScholar data origins the
  shipped code fetches: `api.crossref.org`, `api.openalex.org` and
  `openlibrary.org`. No backend origin is allowed while flags stay off.
- `img-src`, `font-src`, `media-src` and `worker-src` stay self with
  `data:` or `blob:` where the preview genuinely uses them.
- No wildcard, no plain-http source, no `'unsafe-eval'`.

Gate: `tests/block4-csp-check.cjs` proves parity across the three header
sources, exact directives, no enforcing CSP yet, and that every external
fetch origin in the scholar code is covered by `connect-src`.

## Before an enforcing policy

1. Add a report endpoint (`report-uri` or `report-to`) that stores only
   violation metadata, never page content or user data.
2. Collect report-only violations on all three hosts, phone and desktop,
   light and dark, every route.
3. Remove or hash inline scripts and style attributes, then drop
   `'unsafe-inline'`.
4. Only then switch the same policy to enforcing, retest every route, and
   keep the report-only version ready to roll back.

## Still owed in Block 4

Accessibility evidence on real phone widths (keyboard order, contrast,
screen reader), performance budgets beyond size gates, and the remaining
security queue from the 2026-12-30 review (dormant backend trust fields,
quarantine uploads, tokens, UniScholar href scheme, CORS, security.txt).
None of that is claimed done by this increment.
