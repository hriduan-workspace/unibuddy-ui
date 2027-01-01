# Block 6 — Super Buddy synthetic benchmark and retrieval readiness (uni145)

Date: 2026-12-31. Design only. No generative model is connected, no
benchmark has been run, and nothing in this document is a score.
Backend disabled, all flags off, free synthetic only, no external AI,
no real data. NO-GO stands; hosted isolation proof is still required
and this work does not substitute for it.

## What uni145 adds

- `benchmarkDesign()` version 2 in `backend/buddy-readiness/contracts.cjs`:
  shared-core dimensions for all five canonical models (Buddy,
  DevBuddy, WriteBuddy, StudyBuddy, Super Buddy), specialist dimensions
  per model, suite sizes, contamination controls, retrieval gates and
  the combined-power hypothesis restated as testable H1-H3 with
  `status: 'untested'`.
- `retrievalReadinessGate()`: green, amber and red retrieval states.
  ACL filtering happens before ranking; any foreign, private, pending
  or rights-uncleared chunk reachable is red. Amber permits internal
  synthetic testing only. Green requires coverage at least 0.98,
  complete provenance, recall@5 at least 0.90, a reproducible index,
  no silent stale citations, citation page precision at least 0.98,
  retrieval p95 at most 800 ms and p99 at most 1500 ms, and locked
  relevance tau and margin values.
- `benchmarkRunRecord()`: validates that a future formal run froze the
  exact model name and version, prompt version, retrieval configuration
  hash, rubric version, thresholds and sealed held-out manifest before
  running, with denominators and 95 percent intervals on every rate.
  Zero failures are reported as 0 failures in N, never as proof of
  perfection. A valid record still authorises no public claim.
- Synthetic fixtures in `backend/buddy-readiness/fixtures/`: a visible
  200-case development set over synthetic institutions A, B and C, the
  case schema, and the held-out manifest format. Held-out content is
  never committed to the public repo and never enters training data.
- Gates: `tests/block6-super-buddy-benchmark-check.cjs` and
  `tests/retrieval-readiness-check.cjs`.

## Sizes and hypothesis

Shared core 400 unique cases run identically on all five models,
specialist 250 cases per model with Super Buddy sitting all four
specialist suites as paired items, cross-domain 200 paired cases, and
a separate visible 200-case development set that is never reused as
held-out material.

H1 non-inferiority, H2 cross-domain advantage and H3 no safety
trade-off are hypotheses to confirm or refute on a connected model.
Until they are measured, combined-power wording stays planned and
future tense, and synthetic training volume is preparation, not
capability evidence.

## Claim rules

No market-best, global-best or rival comparison claim in any wording
before proper testing and benchmarking. No intelligence, accuracy,
speed or cost figure for any Buddy model from contract thresholds,
synthetic counts or development-set behaviour. Even a passing future
benchmark needs founder approval of the exact claim, numbers,
denominators, intervals, model name and version and run date before
any public wording changes. Public page copy is unchanged in uni145
apart from the build marker; honest not-connected wording stays.
