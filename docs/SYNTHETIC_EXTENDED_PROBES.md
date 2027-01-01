# Extended synthetic probes — partial, NOT a complete suite

The input archive is the baseline; ignore files only in GitHub. This adds probes, not case completion. Independent review and explicit authorization of the candidate, exact 001–003 migrations, fixtures and disposable project are required before any network execution. No seed, legacy SQL, real data, service-role key or privileged session belongs in the runner. No live runs were performed.

Follow `DISPOSABLE_EXECUTION.md` and `SYNTHETIC_HTTP_GUIDE.md` first. Use a private external mode-600 JSON config and a new evidence file in a mode-700 external directory. `baseline_archive_sha256` replaces the previously required Git SHA; use `9d29ca640bc2916d84e1915c14d53aedd0db2643f73e712d9d73efd26fe5d7d2`. This is a configured claim, not a runner-verified hash of the source; independently hash the input and reviewed output tree and record both. Reviewers must verify the live project is truly fresh and disposable, source hashes, test scope, fixtures, roles and teardown before authorizing execution. HTTP sign-ins create sessions. Status actors must be able to log in: `suspended` means a suspended membership, not an Auth-disabled account.

## State, anonymous, membership and optional signing

Extend the existing JSON from `SYNTHETIC_HTTP_GUIDE.md` with these fields. Each identity is synthetic, distinct from A/B and the other state identities. The assigned tenant refers to an owner-created fixture in that tenant. A and B must be independently verified **active student** users; fixture owners must prove pending, suspended and revoked-domain state independently. Do not enter credentials into this document or the archive.

```json
"state_acknowledgement": "I-CONFIRM-SYNTHETIC-STATE-FIXTURES",
"state_actors": {
  "pending": {"user_id":"UUID", "tenant":"A", "email":"SYNTHETIC_EMAIL", "password":"SYNTHETIC_PASSWORD"},
  "suspended": {"user_id":"UUID", "tenant":"A", "email":"SYNTHETIC_EMAIL", "password":"SYNTHETIC_PASSWORD"},
  "revoked_domain": {"user_id":"UUID", "tenant":"B", "email":"SYNTHETIC_EMAIL", "password":"SYNTHETIC_PASSWORD"}
}
```

After the gates: `python3 scripts/verification/state_and_signed_probes.py --config /secure/config.json --evidence /secure/state.json --run-live`. It signs in all five principals, checks owner-visible fixtures in four hierarchy tables, tests anonymous access in both tenants, and tests the three restricted states against their selected tenant. It queries membership in both directions and privileged role checks for both students. A row visible to a restricted state or foreign member result triggers an alert. Owner controls are not a privileged inventory; separately verify fixture states and existence. No write or cleanup is performed.

Optional: additionally supply existing `storage_objects` for A/B in the original guide and `"signed_url_acknowledgement":"I-CONFIRM-SYNTHETIC-SIGNED-URL-PROBES"`, then add `--signing`. Four sign requests issue 30-second URLs if allowed. URL contents are not printed, stored or followed; a cross-tenant signature raises an alert. A denial alone does not establish that an object exists. This does **not** test expiry, token forwarding, public bucket access, downloads or behavior after revocation. Current proposed Storage policies are frozen; missing same-tenant access is a blocker for positive tests, not proof of isolation. No automatic waiting or revocation occurs.

## Potentially mutating probes — separate explicit approval

Only after independent reviewer approves dedicated disposable synthetic rows and a response/restore plan, add `"mutation_acknowledgement":"I-CONFIRM-SYNTHETIC-WRITES-MAY-ALTER-DATA"` to the private config and execute:

`python3 scripts/verification/mutation_probes.py --config /secure/config.json --evidence /secure/mutation.json --run-live --allow-synthetic-mutations`

The script attempts an A→B and B→A profile `bio` update, reading the target before and after as its owner. It also attempts direct self-promotion of each active student membership to university_admin, checking the role before and after. It skips a target with missing positive controls, and stops after an unexpected change or inconclusive post-check. An unauthorized success **really can modify** a profile or grant a role; an owner must immediately quarantine, inspect, revoke any unauthorized access and restore or dispose of the isolated project. There is no automatic rollback. A transport interruption can occur after a mutation and before evidence is saved: inspect independently even if the script fails. HTTP 204 with unchanged user-visible data is an observation, not proof; use an independent privileged observer to check affected state and audit records.

No insert/delete, request approval, role metadata escalation, six report-target variants, feature mutations, or storage write/delete are covered. The scripts do not implement product functionality. Both evidence files are sanitized and contain **all 35 outcomes NOT TESTED**, not certification; no raw tokens, emails, object paths or response bodies should be included. The candidate still needs complete executable scenarios, independent live fixture/after-state evidence, review and sign-off. Stop on alerts, missing controls, errors or unexpected status; never weaken a policy to make a probe pass.
