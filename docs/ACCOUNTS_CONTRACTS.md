# Accounts, profile and settings contracts (Block 3)

Status: contract and mocked tests only. No real account creation, no network,
backend flags stay off, NO-GO unchanged. Synthetic data only.

## Decisions locked by test

- Auth forms disabled in raw HTML (login, signup, reset) root and public;
  verify and account pages carry no inputs; not-connected wording intact.
  Profile and settings controls are device-data only and never imply a
  server account while flags are off.
- Session restore: absent or expired session is signed out, never a
  fabricated profile. University comes from the verified session only;
  client-supplied role or university is ignored.
- Membership true-active check server-side: pending, rejected, suspended,
  revoked domain, unconfirmed email, suspended university or suspended user
  all deny. Membership rows are provisioned only by a trusted reviewer.
- Own profile create and read only; other-user profile denied both ways,
  including inside the same university.
- Account export: own data only, redacted (email, phone, student id, bearer
  token), rate-limited by the server layer, audit entry before release.
- Account deletion held at 503 until retention and legal policy resolve.
  Workflow design: request, identity confirm, grace period, purge, audit.
  No silent delete.
- Admin: MFA required, least-privilege scopes, audit; no admin action from
  a client-supplied role.

## Gate

Mocked contract tests pass (`npm run test:accounts`), zero network while
flags off, honest not-connected wording intact. Real login stays disabled
until Phase 2 isolation proof and founder decisions land: disposable QA
project, two controlled verified test domains, privileged fixture path,
test-mail capture, teardown owner, AIUB authority route, lawyer review.
