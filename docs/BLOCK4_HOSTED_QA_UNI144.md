# Block 4 hosted disposable QA isolation — uni144 preparation

Status 31 December 2026: PREPARATION ONLY, NO-GO. Backend disabled, all
10 feature flags false, Supabase URL/key/api empty. Hosted isolation
execution has not happened; the evidence matrix stays 35 cases NOT TESTED
hosted. Local synthetic 35/35 PASS (30 Dec) is local evidence only.

## Founder inputs required before execution

1. Disposable hosted QA project in the founder Supabase account: project
   ref plus explicit empty, disposable and separate confirmation. The
   existing UniBuddy project must never be used for destructive QA.
2. Teardown authorisation and named teardown owner.
3. Two controlled test domains with readable captured inboxes, or a
   founder statement that no domain is owned so a free route can be
   proposed first. Login rules stay recorded .edu/.edu.bd/.ac.bd exact.
4. Privileged fixture route: founder-run SQL editor, or keys through the
   secure vault flow. Never keys in chat, repo, logs or evidence.

## Audited state

Migrations 001-004 present; proposals 005 and 006 stay DO_NOT_APPLY
outside the deploy path. Seed disabled. Migration SHA-256 at uni143:
001 1db5d6c2538f, 002 00b4c55ca250, 003 93cd687469cf, 004 6bf384f59176,
proposal 005 a8ce11b8c478, proposal 006 f5d6ec012985. Proposal 006 hash
differs from the older case-matrix staged hash, so 006 needs re-review at
its current hash before any apply decision.

## Execution gates once inputs land

Preflight first, empty-project check, apply 001-004 in order only after
review, synthetic tenants only, positive controls both directions,
redacted evidence, PASS only with positive control plus expected denial,
missing feature is NOT TESTED and a launch blocker. Teardown by the
named owner; QA project never reused for production. Flags stay off; a
hosted PASS still needs a separate founder decision before any pilot.
