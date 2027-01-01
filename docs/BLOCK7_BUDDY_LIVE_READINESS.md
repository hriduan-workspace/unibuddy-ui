# Block 7 Buddy live readiness

Date: 2026-12-31. Build marker uni138. Synthetic only, flags off,
backend disabled, no generative model trained or connected, no
external AI contacted by this increment.

## What exists

- Provider registry contract in `backend/model-registry/` and gate in
  `backend/buddy-readiness/contracts.cjs`: admin with MFA, exact model
  name and version from the provider response, key only in the server
  secret store, connection test before public listing, rate caps of
  30 per minute and 2,000 per day, monthly budget cap required.
- Retrieval gate: only approved, rights-cleared, non-private, fresh
  documents from the actor own institution, each with a page citation.
  Anything else is excluded and the answer mode is unknown.
- Answer contract: cite-or-unknown. Every claim needs a retrieved
  citation, Buddy stays read-only, uncited or foreign-cited claims are
  denied.
- Benchmark design: synthetic suites for cite-or-unknown, own
  institution isolation, prompt injection as data, integrity refusal,
  Bangla and English clarity and latency p95, with fresh held-out sets
  each run. No rival, GPT-Ada, speed or intelligence claim without
  UniBuddy own benchmark evidence on the connected model.
- Cost and safety evaluation: token budget, monthly budget, rate
  limit, secret-sharing refusal, document text treated as data never
  instructions, redacted audit with no full prompt stored.
- Server handler contract: 503 while backend or Buddy flag is off,
  verified institution membership required, canonical models only
  Buddy, DevBuddy, WriteBuddy, StudyBuddy and Super Buddy, unknown answer without
  citations, and no provider call executed in this increment.

## Still required before live Buddy

Hosted isolation rerun, a connected free provider evaluated
server-side, retrieval over approved own-institution documents with
page citations, benchmark results on the connected model, cost and
rate evidence, and founder acceptance. Until then Buddy chat stays
not connected and UniBuddy remains NO-GO for real users.
