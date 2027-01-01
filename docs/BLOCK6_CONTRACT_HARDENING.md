# Block 6 contract hardening (uni135 increment 1, uni136 increment 2, uni137 increment 3)

Backend disabled, all feature flags false, status NO-GO. Nothing here is
mounted or connected. Hosted disposable QA isolation rerun is still
required before any real user, upload or admin action.

## Shipped this increment

- `backend/hardening/contracts.cjs`: pure synthetic server decisions.
  - `forceTrustFields`: client status, official, rights lane, tenant,
    owner, scan and moderation values are stripped and replaced from the
    verified session. Files start quarantined, link-only starts pending
    amber, official always false.
  - `quarantineGate`: promotion only from `ub-quarantine` with sniffed
    type, 50 MB cap, archive entry and expansion caps, nested archive
    denial, trusted scanner attestation bound to resource and checksum,
    clean verdict, and a same-tenant reviewer who is not the owner.
  - `adminAllowlist`: allowlisted actions only, server-verified admin or
    moderator role, MFA AAL2, fresh authentication within 10 minutes,
    audit event on every denial. Client-stored role is never read.
- `tests/block6-hardening-check.cjs`: gate for forged trust fields,
  quarantine abuse cases and admin denials, plus proposal and flag checks.
- `backend/supabase/proposals/202612310006_isolation_workflows_REVIEW_DO_NOT_APPLY.sql`:
  migration 006 review pack. DO NOT APPLY. It carries membership and
  alumni review, deletion workflow, admin MFA step-up, tenant-scoped
  search, upload quarantine with scan-gated promotion and client
  trust-field removal, rehearsed locally 35/35 synthetic.

## Decision records

- Signed URL revocation: server-mediated download with live revocation
  recheck is the required design before pilot; a bare 120-second expiry
  window alone is not accepted for withdrawn or suspended content.
  Access version bumps on suspension, withdrawal, deletion and role
  change. Implementation lands with storage wiring, not this increment.
- Scanner attestation identity is a trusted server identity only. A
  client, reviewer or owner can never attest a clean scan.
- Admin actions are RPC-only through the allowlist. No direct table
  writes from any client, admin routes included.

## Increment 2 (uni136)

- `reportIntake`: signed-in same-tenant reporter, known reasons only,
  exam-leak and assignment-selling high priority, self-report denied.
- `moderationAction`: server-verified moderator or admin role, same
  tenant, rule-linked action, own content never moderated by its owner,
  client-stored role ignored, denials audited.
- `appealReview`: reviewer differs from original moderator, appellant
  never reviews own appeal, uphold or overturn only.
- `lifecycleTransition`: quarantined, pending, approved, rejected,
  withdrawn, removed, expired with only listed transitions; quarantine
  cannot skip review, approved never returns to pending, expired terminal.
- `rightsLane`: own work green, teacher material and library link amber,
  publisher material upload denied, takedown path always recorded.
- `quotaCheck`: per-user hourly and total, per-tenant hourly and total,
  server counters only.
- `withdrawResource`: owner or same-tenant moderator, listing removed
  immediately, access_version bump kills signed URLs, byte erasure
  scheduled, audit stub kept, double withdraw denied.

## Increment 3 (uni137)

- `exportBundle`: own data only, named sections profile, memberships,
  uploads metadata, posts, messages metadata, requests and audit-visible
  events; password hashes, refresh tokens, service keys and other users
  private data always excluded, retention note attached.
- `deletionWorkflow`: reauthentication, 7-day request expiry,
  cancellation window, trusted-server execution only, session revocation,
  Storage API byte erasure, audit anonymisation, salted-hash retention log.
- `passwordPolicy`: minimum 12 enforced server-side at signup and reset,
  password never returned or logged by the contract.
- `eduDomainServerCheck`: exact recorded domain or subdomain, recorded
  domain ending .edu, .edu.bd or .ac.bd only; lookalike, hyphen variant,
  personal mail and unrecorded suffix denied; proves mailbox only, role
  approval stays separate.
- `corsDecision`: canonical origins only, exact match, wildcard denied,
  credentials never paired with a reflected unknown origin.
- `healthDecision`: disabled reports disabled, configured without a real
  probe reports unprobed, ok only after database and storage probes pass.
- `tokenHandling`: refresh token out of JavaScript reach, access lifetime
  capped at 15 minutes, rotation required, reuse revokes session family.
- Block 6 contract slicing complete. Contracts stay unmounted, flags off.

## Next

- Block 7 Buddy live readiness: registry, retrieval, citations, benchmark
  design, cost and safety evaluation, synthetic only until gates pass.
- Block 5 hosted QA rerun when founder disposable project inputs land.
- Canonical domain decision plus mirror redirect or retirement before
  accounts; catalogue split per university in its own tested increment.
