# Backend, AI and database integration

Status 29 December 2026: integrated in code behind default-off flags.
Not connected for real users. Overall NO-GO unchanged.

## Integrated in code
- Per-feature flags in public config, all false: auth, membershipRequest,
  catalogue, files, unichat, universe, unidrive, unistudio, buddy, directory.
  Master flag, feature flag, valid Supabase HTTPS host and publishable key are
  all required before any network call. While off, calls fail locally with
  "This service is not connected yet. Nothing was sent."
- Browser client contracts: auth session, membership request, verified
  catalogue only, UniVerse posts, UniChat messages, file upload, approved file
  list, withdraw, signed URL capped at 120 seconds, own profile, account
  export contract, Buddy not-connected contract, health and status.
- Server layer `backend/integration/server.cjs`: default off, health and
  status, session required, university from verified session only, rate
  limit, redacted audit, Buddy ask with approved own-university documents
  only, cite-or-unknown fallback, account export, deletion held at 503 until
  a trusted workflow exists. It is not mounted in production.
- Buddy models reconciled separately to .37 synthetic data. No generative
  model is trained or connected. Provider registry stays keyless and
  unmounted; exact external names appear only after a real connection.
- Migration 005 is a proposal outside the deploy path. Committing it into
  `supabase/migrations` would apply it to the live project, so it must not
  move there until disposable rehearsal and isolation proof pass.

## Still disabled
Real login, uploads, posting, messaging, drive connection, payments, payouts,
live Buddy answers and native apps. Public wording stays not connected.

## Exact blocker and founder decision
Phase 2 needs: disposable QA Supabase project, not production; two controlled
verified test domains; privileged fixture path; test-mail capture; teardown
owner. Then run 35 authenticated synthetic isolation cases both directions,
signed URL and privilege proof, independent checker repeat. Credentials go
through the secure flow only, never chat, frontend, repository or logs.
