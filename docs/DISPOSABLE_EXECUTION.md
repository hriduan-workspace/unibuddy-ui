# Disposable verification — blocked execution pack

**Current delivery:** the archive is the baseline; repository-only files are out of scope and no checkout reconciliation is required. See `SYNTHETIC_EXTENDED_PROBES.md` for additional still-partial probes. All 35 cases remain NOT TESTED.

**Earlier update:** partial Auth sign-in, read-only REST and optional Storage probes are now provided in `SYNTHETIC_HTTP_GUIDE.md`; these do not cover complete cases and are not live tested. Continue to treat all cases as NOT TESTED.

**Status: PREPARATION ONLY.** No database, Auth or Storage execution was performed. Project `fpiutvsyvoimmwxzejbo` was named by the user, but its identity, ownership, emptiness, access and suitability have not been independently confirmed. Do not assume the named project is empty, isolated, or safe merely because it is on a Free plan. The operator must verify that it is the intended disposable project in the Supabase dashboard and have explicit teardown authorization. No real students, staff, university records or production traffic.

## Hard stop gates

1. Use the supplied input archive as the baseline; ignore repository-only files and do not use legacy SQL. Record its SHA-256 and a digest of the actual modified candidate. Obtain an independent human review of the candidate and exact SQL, including function owners/search paths, grants, RLS, Storage, trigger dependencies, report FKs, deletion impact and rollback. Verify that the project is disposable and get separate authorization to reset/destroy it. Record reviewer and teardown owner. **Stop if any gate is missing.**
2. Keep browser backend false and both browser public config fields empty. Do not place privileged secrets in the frontend, repo, archive, shell history, logs or evidence. Supply connection details through an operator-managed protected psql service file or equivalent. Never use a privileged connection to claim user authorization works. Do not use user tokens in logs.
3. Before applying 001, inspect current Auth users, public tables, buckets/objects, policies, grants, extensions and actual project ref; stop if anything exists that is not part of a fresh, explicitly disposable project. `empty_project_preflight.sql` is an additional fail-closed check, not project-identity verification or an exhaustive audit. 001 itself drops policies by name before 003's later preflight: **do not rely on 003 to prevent changes to pre-existing objects**. Do not clear unknown policies or overwrite existing data to make a check pass.
4. No auto-seeding: `backend/supabase/config.toml` now has `db.seed.enabled = false` and `sql_paths = []`. Do not run either seed or import catalogue data during this phase. Existing catalogue SQL is included for possible future review only and is not authoritative.

## Operator commands — only after all gates pass

Run from repository root. `psql` is not included in this handoff's execution environment. Use an operator-owned secure connection configuration; do not put passwords or URLs in arguments or command output. Store only sanitized artifacts outside this repository in restricted storage.

```sh
python3 scripts/verification/preflight.py
python3 scripts/verification/create_case_checklist.py > /tmp/unibuddy-cases.md
# Set up secure psql connection separately; confirm actual ref via dashboard.
psql -X -v ON_ERROR_STOP=1 -f scripts/verification/empty_project_preflight.sql
# STOP on error; inspect and obtain renewed approval, do not remove unknown objects.
psql -X -v ON_ERROR_STOP=1 -f backend/supabase/migrations/202612260001_unibuddy_core.sql
psql -X -v ON_ERROR_STOP=1 -f backend/supabase/migrations/202612260002_account_isolation.sql
psql -X -v ON_ERROR_STOP=1 -f backend/supabase/migrations/202612260003_migration_findings.sql
psql -X -v ON_ERROR_STOP=1 -f scripts/verification/inventory.sql
psql -X -v ON_ERROR_STOP=1 -f backend/supabase/tests/tenant_isolation.sql
```

Each migration commits separately; a later failure leaves earlier changes in place. Stop immediately; do not rerun blindly. Reset only after authorized disposal and root-cause review. These commands have NOT been run and are not independently reviewed. The SQL isolation script rolls its synthetic fixtures back, subject to connection and PostgreSQL behavior; it simulates JWT claims/roles inside SQL and cannot verify actual Auth, HTTP or Storage. It covers only a subset of the matrix and no complete report-kind suite. Its B→A controls were added but are unexecuted.

## Execute and capture every case

- `SYNTHETIC_CASE_CARDS.md` lists all 35 named cases, actors, exact target, operation, expected result and capture requirement. It is a checklist, not 35 executable scripts. `SECURE_FOUNDATION_EVIDENCE_MATRIX.csv` is the authoritative blank template; copy it to restricted evidence storage. No row in the delivered template is changed from NOT TESTED.
- Create distinct fake tenants and synthetic identities, with controlled test inboxes only. Record owner-side positive controls proving target fixture exists; perform actual Auth/REST/Storage calls under real synthetic user sessions in both directions. Capture status and row counts, and have a separate privileged observer verify no change after denied writes. Never include privileged credentials, email addresses, passwords, tokens, Authorization/Cookie headers or content in logs.
- Complete executable HTTP/Auth/Storage case coverage, all report-kind tests and verification endpoints for missing features are not yet provided; the partial probes are described in `SYNTHETIC_HTTP_GUIDE.md`. Write and independently review those scripts and controlled test inbox/fixtures before live execution. It is not valid to mark a feature PASS simply because it has no endpoint or UI. Deletion, MFA, institutional authority, alternate alumni route and related controls remain missing; treat them as blockers and record NOT TESTED until an actual test is executed.
- For every executed case record target project ref, full commit, all migration hashes, exact sanitized operation, synthetic actor/status, tenant, expected/observed code/count, positive control, affected row or object check, run time UTC, tester and independent reviewer, restricted evidence URI, evidence SHA-256, outcome and rerun reference. Outcomes are PASS only if all required conditions and positive controls meet the expectation, FAIL on a demonstrated mismatch, NOT TESTED if no valid execution. Missing implementations are launch blockers, not passes.
- Separately test anon, unconfirmed, pending, suspended and domain-revoked principals; both A→B and B→A; role changes, all six typed report references, guessed/direct URLs and signed links. Confirm freezes on social, messages, files, AI and search. Never print secrets in evidence. The SQL inventory and role simulation alone do not prove service authorization.
- A separate authorized owner executes and verifies teardown: revoke disposable credentials, delete objects/users and destroy project or document the approved exception and retention. Record cleanup evidence without secrets. Never reuse this environment for production.
