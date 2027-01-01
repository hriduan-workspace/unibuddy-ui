# Disposable synthetic HTTP probes — incomplete; independent review required

This is not a complete 35-case verification suite. Do not use against production. No network calls were made in this delivery. The matrix stays **NOT TESTED**. The runner performs a small set of read-only REST/Storage probes after two synthetic password sign-ins; sign-in itself creates sessions. It does not set up, approve, mutate, revoke or clean up any fixtures. It never uses a database/service-role key or creates accounts.

> **Current delivery:** This original partial-runner guide is supplemented by `SYNTHETIC_EXTENDED_PROBES.md`. The input archive, not a Git checkout, is the baseline. Case coverage remains incomplete; all 35 cases remain NOT TESTED.

## Safety and authorization gates

Before even preparing credentials, independently confirm the actual project and its dashboard ref, a fresh empty isolated project, owner permission, reviewed candidate derived from the supplied archive, exact migrations 001–003 and their independent review, pre-001 Storage inventory, no unknown users/data/policies, approved teardown owner and synthetic-only written approval. Confirm no seeds. Apply reviewed migrations only under the separate gated operator procedure in `DISPOSABLE_EXECUTION.md`. Sign off fixtures and tests with an independent security reviewer. Stop if any gate fails. The harness checks the ref and an acknowledgement string; it **cannot** authenticate the operator's assertions or inspect the project contents and cannot replace these gates. Do not reset, delete, overwrite or attempt to repair an unknown environment.

Prepare two separately approved synthetic users, synthetic tenants, self profiles and verified hierarchy rows for each of faculties, departments, programs and courses. A privileged fixture observer must independently prove the target rows exist and record tenant, IDs, fixture provenance and post-run state in restricted evidence, without disclosing sensitive details. The runner's self-row checks are not proof that a foreign fixture exists. Active membership alone may not be sufficient: domain verification, eligibility and hierarchy verification are required by the proposed schema. Any operator setup must be independently reviewed and is **not** automated here. There is no implicit seed. Never use real people or student data.

To enable optional Storage reads, an authorized owner must independently create and record two small, non-sensitive synthetic `.txt` objects in private `ub-private` paths of the form `<tenant UUID>/synthetic/<safe-name>.txt`. The current proposed policy freezes Storage; same-tenant access may not work. In that case the probe correctly reports missing positive controls and **not** isolation. No object write/delete is attempted. Do not weaken policy to make the probe pass. 404 is ambiguous and not a standalone proof of denial. For both directions, the script requires owner-as-user GET 200 for both objects before a 404/401/403 is counted as a partial denial observation. Signed URLs are not created or followed.

## Operator-only configuration

Create a private directory outside the repository with mode 700. Create a JSON config there with mode 600. Do not use shell history, paste into chat, commit it, add it to a zip, place it in frontend assets or record credentials in evidence. Use only the project's **public anon/publishable** API key; never a service-role/secret key, database URL, JWT from a privileged principal or production credentials. Placeholders below are illustrative, not working credentials; replace outside the repository. The user must protect and delete this file after authorized teardown.

```json
{
  "project_ref": "fpiutvsyvoimmwxzejbo",
  "acknowledgement": "I-CONFIRM-DISPOSABLE-SYNTHETIC-ONLY",
  "baseline_archive_sha256": "9d29ca640bc2916d84e1915c14d53aedd0db2643f73e712d9d73efd26fe5d7d2",
  "reviewer": "independent-reviewer-id",
  "tester": "tester-id",
  "teardown_owner": "owner-id",
  "approval_ref": "approval-ticket-id",
  "anon_key": "PROJECT_PUBLIC_ANON_OR_PUBLISHABLE_KEY",
  "actors": {
    "A": {"email": "SYNTHETIC_A_EMAIL", "password": "PASSWORD", "user_id": "UUID", "university_id": "UUID", "fixtures": {"ub_faculties": "UUID", "ub_departments": "UUID", "ub_programs": "UUID", "ub_courses": "UUID"}},
    "B": {"email": "SYNTHETIC_B_EMAIL", "password": "PASSWORD", "user_id": "UUID", "university_id": "UUID", "fixtures": {"ub_faculties": "UUID", "ub_departments": "UUID", "ub_programs": "UUID", "ub_courses": "UUID"}}
  }
}
```

All UUIDs must be lowercase canonical form, actor/tenant and per-table row IDs must differ. An optional `storage_objects` object with `A` and `B` paths may be added, with each path rooted in that actor's university UUID as described above. Approval metadata allows only letters, digits and `._:/-`, max 120 characters; no names/emails/tokens needed. The baseline hash identifies the supplied input archive; the runner checks the configured string, not the archive itself. Record a separately computed candidate tree digest and reviewer approval before use. No Git checkout is required. The runner accepts only an anon-role legacy JWT whose ref matches the target, or an `sb_publishable_` key; user sessions are created by password sign-in and verified against expected user IDs/`authenticated` role. It does not independently verify token signatures and its key-type checks are not a security review. HTTPS host is pinned, proxy use and redirects are disabled. No email/reset requests, SQL, mutation endpoints, logout, teardown, load testing or signing URLs occur.

After all gates, reviewer approval and fixture controls are documented, run from project root. Provide real private paths through the terminal without exposing secret values:

```sh
python3 scripts/verification/preflight.py
python3 scripts/verification/test_synthetic_http.py
python3 scripts/verification/synthetic_http.py --config /secure/operator-config.json --evidence /secure/run-001.json --run-live
```

Evidence destination must not exist and its parent must be private (mode 700); evidence is mode 600 and created exclusively. The result records categorical observations, status codes, input archive SHA-256 as an **unverified claim**, source migration hashes, UTC time, review fields and all 35 case outcomes as NOT TESTED. It deliberately excludes headers, response bodies, emails, tokens, passwords, object paths and row IDs. It prints only the output hash and an alert on observed possible leakage. Save the resulting file and complementary evidence outside the archive in approved restricted storage; record its URI and SHA-256 in a separate restricted run record. A failure before the end does not save partial evidence. Record stop/failure separately without secrets. Output checksum is not a security attestation.

## Coverage and interpretation

- `AUTH-05`: positive password sign-ins only, not invalid-password or recovery non-enumeration; sign-in creates live sessions.
- `DB-02`: A→B and B→A filtered reads for faculties, departments, programs and courses, with each user's own-row positive control. A target row visible cross-tenant is a leak even if the local control is missing. Empty cross responses **do not** prove the owner-side fixture exists.
- `PRIV-01`: bidirectional self versus foreign profile reads, but no directory-default audit or privileged observer.
- `STORE-01`: optional bidirectional object reads with same-user controls, not writes/deletes, signed links, owner-side storage inventory or real proof of a correctly scoped feature.
- `FEATURE-01`: GET access check for posts, messages, events, reports and resources; 401/403 means only that the probe received a denial, not that valid tokens, every endpoint/RPC and all writes are safely frozen.
- All other cases have no executable coverage here. None of the partial observations automatically changes a case to PASS or FAIL. A positive `visible-leak` is an incident/stop signal; investigate independently. Missing controls, login failure, unavailable endpoints, 404/500 and test transport errors are never passes. Existing 35 case cards describe further work, not automation.

A full case result requires actual execution of **every** required scenario, independent fixture existence and affected-state verification where applicable, separate reviewer sign-off, database version, environment/owner/tenant/actor context, expected/observed codes and counts, restricted evidence URI and checksum, candidate/migration hashes, timestamps and remediation/rerun details. No secret or raw content belongs there. Test missing product implementations as missing/blockers rather than treating a 404 as security. The runner has not been tested against a real Supabase project; independent code review and a live synthetic-only qualification run are needed before reliance.
