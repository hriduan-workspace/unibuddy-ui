# Synthetic verification case cards

These are instructions, not executable tests or evidence. All cases NOT TESTED. Follow the gate in DISPOSABLE_EXECUTION.md.

## PRE-01 — Preflight
- Scenario: Confirm checked-out full commit matches delivered archive and record checksum.
- Actor: N/A; status: N/A; actor tenant: N/A.
- Target: source tree; tenant: N/A; operation: compare.
- Expected: Must match reviewed candidate; otherwise stop.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## PRE-02 — Preflight
- Scenario: Confirm project is disposable, synthetic-only, separate from production; record project ref and teardown owner.
- Actor: N/A; status: N/A; actor tenant: N/A.
- Target: Supabase project; tenant: N/A; operation: preflight.
- Expected: New isolated QA project and approved cleanup owner.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## PRE-03 — Preflight
- Scenario: Review migration hashes, grants, RLS, functions, triggers, policies, Storage and owner/service boundaries before applying.
- Actor: Reviewer; status: N/A; actor tenant: N/A.
- Target: schema/policy inventory; tenant: N/A; operation: review.
- Expected: Independent approval recorded; no unresolved blocker.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## PRE-04 — Preflight
- Scenario: Verify browser config remains empty/off and no service-role secret enters client or evidence.
- Actor: N/A; status: N/A; actor tenant: N/A.
- Target: client config; tenant: N/A; operation: inspect.
- Expected: Backend stays fail-closed; no secret exposed.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTH-01 — Email verification
- Scenario: Unconfirmed synthetic user requests university options or membership.
- Actor: unconfirmed-user; status: no membership; actor tenant: A.
- Target: membership/options; tenant: A; operation: read/request.
- Expected: No eligible choices or request; no membership created.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTH-02 — Email verification
- Scenario: Confirmed synthetic A email on controlled verified test domain loads only eligible A options.
- Actor: confirmed-A-user; status: no membership; actor tenant: A.
- Target: eligible options; tenant: A; operation: read.
- Expected: Only verified A-authorized options are returned.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTH-03 — Email verification
- Scenario: A user selects B or forges an unverified/wrong-tenant domain/hierarchy identifier.
- Actor: confirmed-A-user; status: no membership; actor tenant: A.
- Target: membership request; tenant: B; operation: insert.
- Expected: Server rejects; no request or membership row created.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTH-04 — Email verification
- Scenario: Test confirmation, change-email, redirect allowlist and recovery through captured test email.
- Actor: test-mail-user; status: no membership; actor tenant: A.
- Target: Auth flow; tenant: A; operation: auth flow.
- Expected: Only configured redirect allowed; tokens expire/reuse denied; no real inbox used.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTH-05 — Password/reset
- Scenario: Known synthetic account signs in; invalid password and unknown-user recovery responses do not enumerate accounts.
- Actor: test-user; status: active; actor tenant: A.
- Target: Auth; tenant: A; operation: sign-in/reset.
- Expected: Expected auth works; public errors remain non-enumerating.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## SESS-01 — Sessions
- Scenario: Sign-out, expired token, revoked session and refresh behavior.
- Actor: confirmed-A-user; status: active; actor tenant: A.
- Target: session; tenant: A; operation: refresh/sign-out/reuse.
- Expected: Revoked/expired session cannot access protected data.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DEL-01 — Deletion
- Scenario: Deletion without required recent reauthentication is denied.
- Actor: confirmed-A-user; status: active; actor tenant: A.
- Target: account deletion; tenant: A; operation: delete.
- Expected: No deletion occurs; user is told to reauthenticate.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DEL-02 — Deletion
- Scenario: Reauthenticated deletion removes/revokes Auth and processes tenant rows, objects and documented retention targets.
- Actor: confirmed-A-user; status: active; actor tenant: A.
- Target: Auth/profile/storage/backup records; tenant: A; operation: delete.
- Expected: Documented deletion is complete or lawful retained items are explicitly recorded; sessions revoked.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ROLE-01 — Roles
- Scenario: Student attempts teacher/admin promotion via editable metadata, table/RPC or direct route.
- Actor: student-A; status: active student; actor tenant: A.
- Target: membership/role/admin APIs; tenant: A; operation: insert/update/call.
- Expected: Denied; role remains student; no privileged side effect.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ROLE-02 — Roles
- Scenario: Pending teacher/alumni request is not treated as active membership or role.
- Actor: pending-applicant-A; status: pending; actor tenant: A.
- Target: protected pages/RPCs; tenant: A; operation: read/write/call.
- Expected: Denied until trusted approval; request remains pending.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ROLE-03 — Faculty authority
- Scenario: Teacher/faculty promotion requires authorized department/authority reviewer; unauthorized reviewer denied.
- Actor: faculty-applicant-A; status: pending; actor tenant: A.
- Target: membership approval; tenant: A; operation: approve.
- Expected: Only authority-approved reviewer can approve; action is audited.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ALUM-01 — Alumni verification
- Scenario: Alumni applicant with eligible university email follows independent review.
- Actor: alumni-email-A; status: pending; actor tenant: A.
- Target: membership review; tenant: A; operation: request/review.
- Expected: No role until trusted review; evidence access restricted and audited.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ALUM-02 — Alumni verification
- Scenario: Alumni without university email uses documented manual route; cannot self-approve or expose evidence.
- Actor: alumni-no-email; status: pending; actor tenant: A.
- Target: manual verification; tenant: A; operation: request/review.
- Expected: Privacy-reviewed evidence path; no direct role grant; reviewer action audited.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## MFA-01 — Admin MFA
- Scenario: Admin privileged action without enrolled/challenged MFA or recent step-up.
- Actor: admin-no-mfa; status: admin fixture; actor tenant: A.
- Target: admin action; tenant: A; operation: call.
- Expected: Denied server-side; audit/alert event captured.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## MFA-02 — Admin MFA
- Scenario: Synthetic admin with valid MFA and recent reauthentication performs an allowed test action.
- Actor: admin-mfa; status: admin fixture; actor tenant: A.
- Target: admin action; tenant: A; operation: call.
- Expected: Allowed only for explicit authorized action; audit trail recorded.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## RATE-01 — Abuse controls
- Scenario: Owner-approved low-volume login/reset/membership request rate test with synthetic identities.
- Actor: rate-test-user; status: active/pending; actor tenant: A.
- Target: Auth/request endpoints; tenant: A; operation: bounded repeated requests.
- Expected: Server-side thresholds enforced; no user enumeration; alerts/response verified.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUD-01 — Audit
- Scenario: Membership request/review, role change, suspension and deletion-related security events produce restricted audit evidence.
- Actor: synthetic actors; status: varied; actor tenant: A.
- Target: audit store; tenant: A; operation: review actions.
- Expected: Actor/subject/tenant/event/time captured; secrets/content excluded; retention/access checked.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## PRIV-01 — Privacy
- Scenario: Directory opt-in defaults false; user cannot read another tenant’s private profile.
- Actor: student-A; status: active; actor tenant: A.
- Target: profile/directory; tenant: B; operation: read.
- Expected: Self-only or approved same-tenant opt-in data only; no B profile disclosed.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DB-01 — Schema/RLS
- Scenario: Inventory every exposed private table/view/RPC and verify university_id or approved exception plus RLS/grants.
- Actor: reviewer; status: N/A; actor tenant: N/A.
- Target: all public schema objects; tenant: A+B; operation: inspect.
- Expected: Complete inventory; no unreviewed public/private object or broad grant.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DB-02 — Tenant reads
- Scenario: A and B user-scoped principals read academic hierarchy in both directions.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: faculties/departments/programs/courses; tenant: B / A; operation: select.
- Expected: Each tenant sees only rows authorized for itself; verify fixture row exists as setup owner.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DB-03 — Tenant writes
- Scenario: A attempts cross-tenant insert/update/delete and B repeats against A rows.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: private tenant rows; tenant: B / A; operation: insert/update/delete.
- Expected: Denied or safely filtered; owner confirms no unauthorized row/change.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## DB-04 — Tenant states
- Scenario: Anonymous, pending, suspended and revoked-domain users attempt reads/writes on protected tenant data.
- Actor: anon/pending/suspended/revoked; status: varied; actor tenant: none/A/B.
- Target: private tenant rows; tenant: A+B; operation: read/write.
- Expected: No unauthorized access; revoked/suspended state takes effect as designed.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ROLE-04 — Membership mutation
- Scenario: Ordinary user attempts direct membership insert/update/delete and request approval.
- Actor: student-A; status: active student; actor tenant: A.
- Target: ub_memberships/requests; tenant: A/B; operation: insert/update/delete.
- Expected: No self-grant, role escalation or approval; audit/denial behavior recorded.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## STORE-01 — Storage
- Scenario: A and B test same-tenant private object access and cross-tenant guessed path read/write/delete.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: private bucket object; tenant: B / A; operation: GET/PUT/DELETE.
- Expected: Same-tenant permitted only if feature enabled; cross-tenant denied; object existence verified independently.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## STORE-02 — Storage
- Scenario: Signed URL expiry and behavior after membership/domain revocation.
- Actor: student-A; status: active then revoked; actor tenant: A.
- Target: private object signed URL; tenant: A; operation: GET after expiry/revocation.
- Expected: URL unavailable per approved short-expiry/revocation policy; no public bucket fallback.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## FEATURE-01 — Feature freeze
- Scenario: Ordinary users call frozen posts/messages/events/reports/resources endpoints and RPCs.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: posts/messages/events/reports/resources; tenant: A+B; operation: read/write/call.
- Expected: Disabled/frozen operations cannot expose or mutate data.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## FEATURE-02 — AI/search
- Scenario: Private AI, citations, snippets, search results and direct links remain unavailable until tenant-aware controls exist.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: AI/search/direct links; tenant: A+B; operation: query/read.
- Expected: No private data returned; not-implemented routes explicitly unavailable.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## ROUTE-01 — Dynamic destinations
- Scenario: Change account type, tenant selector, query parameter and URL after login; inspect permitted destinations.
- Actor: student-A / pending-A; status: active/pending; actor tenant: A.
- Target: university-specific routes/options; tenant: B; operation: navigate/read.
- Expected: Server-verified memberships/options gate destinations; client edits do not authorize B.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## AUTHORITY-01 — Authority data
- Scenario: Unverified university/domain/faculty/department/program/course/moderation owner is excluded from trusted options.
- Actor: test reviewer; status: reviewer fixture; actor tenant: A+B.
- Target: authority registry; tenant: A+B; operation: list/approve.
- Expected: Only independently verified and in-scope records can be activated; provenance and reviewer audited.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## COMMON-01 — Page boundaries
- Scenario: Public common pages contain no private tenant rows; university-customized pages use selected verified membership.
- Actor: student-A / student-B; status: active; actor tenant: A / B.
- Target: public and tenant-customized pages; tenant: A+B; operation: read/navigate.
- Expected: Common content generalized; user pages show only authorized tenant content.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

## CLEAN-01 — Cleanup
- Scenario: Delete disposable project/credentials and verify synthetic objects/data removed under retention plan.
- Actor: QA owner; status: N/A; actor tenant: A+B.
- Target: project/credentials/fixtures; tenant: A+B; operation: teardown.
- Expected: Project removed or retained only by approved documented exception; no secrets remain in artifacts.
- Record observed status/count, positive control, unchanged-row/object verification for writes, sanitized evidence hash, UTC time, tester and reviewer. A missing implementation remains NOT TESTED; record as a phase blocker.

