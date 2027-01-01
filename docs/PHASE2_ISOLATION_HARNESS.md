# Phase 2 isolation harness and operator workflow

Status 29 December 2026: preparation only. All 35 authenticated synthetic
isolation cases remain NOT TESTED. Backend disabled, overall NO-GO.

## What shipped in uni101

- `backend/isolation/harness.cjs` parses the 35 case cards in
  `docs/SYNTHETIC_CASE_CARDS.md`, so the executable manifest cannot drift
  from the reviewed cards. Every case runs both directions, A to B and
  B to A, with a positive control, an unchanged-row or object check after
  denied writes, a cleanup step and a redacted evidence format.
- Dry run is the default: `node backend/isolation/harness.cjs` validates
  the manifest and reports 35 NOT TESTED with every founder blocker named.
- Execute mode refuses to run unless all gates below are present in the
  operator environment. It ships no network code and no credentials; the
  operator supplies a local adapter exporting `runCase(caseDef, direction)`.
  The named production project is denied by hash, so this harness can never
  be pointed at it.
- `tests/isolation-harness-check.cjs` proves the guards: 35 unique cases,
  both directions, controls present, execute refused without gates, same
  test domain blocked, evidence redaction, no network code, no secret.

## Founder decision still needed before any execution

1. Disposable QA Supabase project, separate from production.
2. Two controlled verified test domains, one per synthetic university.
3. Privileged fixture path for creating synthetic tenants and memberships.
4. Test-mail capture for confirmation, change-email and recovery flows.
5. Named teardown owner with authority to delete the QA project.

Credentials move through the secure flow only, never chat, frontend,
repository or logs. Synthetic data only, no real student data.

## Operator workflow design

- University, domain and membership approval: request enters a queue,
  reviewer checks authority evidence, approval and rejection both need a
  reason, every decision writes a redacted audit row.
- Operator and admin accounts require MFA before any approval, role or
  membership action. Break-glass access is time-boxed, separately approved
  and audited.
- Membership becomes active only when email domain, university, faculty,
  department, program and role all agree. A true-active check runs on
  every protected read and write, never on the frontend alone.
- Migration 005 stays a proposal outside the deploy path until disposable
  rehearsal and the 35 cases pass, then an independent checker repeats
  the run before any flag is considered.

## Gate

Phase 2 passes only when all 35 cases pass both directions with positive
controls on the disposable project, signed URL and privilege cases are
proven, cleanup is verified, and the checker repeats the evidence
independently. Until then backend flags stay off and NO-GO stands.
