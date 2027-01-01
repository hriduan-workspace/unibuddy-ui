# UniStudio lifecycle and Integrity Tier 2 readiness (Block 6)

Status: contract logic and readiness design only. Nothing here is mounted
or live. UniStudio stays device-only with honest not-connected wording
and the `unistudio` flag stays off until the Phase 2 isolation proof
passes. Integrity Tier 1 stays on-device. Tier 2 is readiness only: no
detector is connected, no corpus is built from real student work and no
evasion claim is made. An AI-writing signal is never a verdict.

Contract code: `backend/unistudio/contracts.cjs` (pure synthetic logic,
no network, no credentials). Tests: `tests/unistudio-contracts-check.cjs`.

## UniStudio draft versioning by field name

Every draft save records the named fields changed and the version they
changed from. Two devices editing different fields merge cleanly. The
same field edited from a stale version is a visible conflict naming the
fields, never a silent overwrite. Only the author saves a draft.

## Course picker contract

The course must come from the student's own university catalogue with a
course id and code, matched to Mid or Final. A course from another
university can never be picked and free-text course names never create
catalogue rows.

## Visibility and rights mapping

Only Video and Announcement may be Public. Notes, Slides, Books and
Links top out at University, and University is the safe default when no
visibility is chosen. Books are link only, unclear rights are never
hosted, a link-only item carries no uploaded file, and a Public choice
never carries a course file because course files stay inside the own
university.

## Publish lifecycle

States: draft, in review, scheduled, published, unlisted, private,
withdrawn and removed. Movement follows named transitions only; a draft
cannot skip review into published. Publishing or scheduling needs rights,
visibility and review checks passed, and scheduling needs a future time.
Removed is terminal for the creator; only a moderation appeal can reopen
it. Every transition writes an audit entry naming item, states and actor.

## Video and announcement table proposals

Design records only, for a later migration rehearsal that must prove
isolation before any table is created: `ub_unistudio_videos`,
`ub_unistudio_announcements` and `ub_unistudio_draft_versions`, each with
university, author, visibility or changed fields, lifecycle state and
created time as named in the contract code. Nothing is added to the
deploy path in this block.

## Integrity Tier 2 licence register

A source enters a future similarity corpus only with a recorded licence
basis. Own-university student work needs consent and isolation proof and
stays own-university only. Open-access sources need their licence
recorded before full text is used. Paywalled sources stay metadata only.
Unclear sources are not admitted.

## Bangladeshi English calibration plan

Before any Tier 2 threshold is used, a labelled synthetic calibration
set covering Bangladeshi English writing patterns must report false
positive and false negative rates, because writers using English as an
additional language face higher false-positive risk from generic
detectors. Rates are shown beside any signal, a human review path must
exist, and calibration uses synthetic writing only, never real student
work without consent and isolation proof.

## Human review and appeal

Similarity is evidence with sources named. The AI-writing signal is a
signal with its error rates. No result is worded as proof, a verdict or
a misconduct finding, and no automated action follows from a signal. A
human decides, and the student can appeal to a different reviewer.

## Gate

Contract tests pass on synthetic data and page wording stays honest.
Real publishing, corpus search and Tier 2 checks stay disabled until
accounts, isolation proof, licence review, calibration evidence and
moderator staffing exist. Founder decisions still needed: Phase 2 QA
project and domains, AIUB authority route, lawyer review, real-phone
acceptance and moderator staffing.
