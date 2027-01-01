# WriteBuddy Integrity Studio — design, tiers and licence audit

Founder order 2026-12-28 22:16 Asia/Dhaka, clarifications 22:18 Asia/Dhaka.

## Tier design (honest)

- **Tier 1 · On-device base — live.** UniBuddy original rules, winnowing
  fingerprints and transparent heuristics. The base model covers the same
  knowledge scope as other AI models, but with limited power and effective
  result: less accurate, precise, consistent and premium than a purpose-built
  specialist model. Guidance only; no accuracy claim.
- **Tier 2 · UniBuddy enhanced — planned.** Server-side specialist engines
  behind verified accounts: deeper grammar, semantic similarity against the
  student's own-university corpus and UniScholar sources, code similarity.
  Gates: 35-case isolation proof, licence review per engine, calibration,
  rate limits, audit, human review and appeal.
- **Tier 3 · Purpose-built specialist — future.** Models trained and
  calibrated for Bangladeshi academic English with measured false-positive
  rates. Only this tier may support institutional decisions, never from a
  detector score alone.

## Open-source base points (design patterns, no code shipped)

| Area | Base point | Licence | UniBuddy use |
|---|---|---|---|
| Grammar | Harper | Apache-2.0 | Local-first rule pattern; adapter later |
| Grammar | LanguageTool | LGPL-2.1-or-later | Server second checker later; copyleft review |
| Code similarity | Dolos | MIT | Programming-course similarity later |
| Code similarity | JPlag | GPL-3.0 | Reference only; stronger obligations |
| Semantic similarity | Sentence Transformers | Apache-2.0 | Tier 2 embeddings; checkpoint licence check |
| AI signal | Desklib detector | MIT weights | Tier 2/3 ensemble candidate; calibration required |
| AI signal | SlopTotal | MIT | Ensemble-vote pattern; audit before adoption |
| Paraphrase | Self-hosted instruction model | Per-checkpoint | Tier 2; verify exact licence before deploy |

No third-party code, weights or text ship in Tier 1. Every Tier 2 engine
needs a fresh licence and security audit before integration.

## Safety and data-leak defence

- Tier 1 runs fully in the browser: no upload, storage, logging or sale.
- Inputs length-limited (30,000 chars) and rendered as text, never code.
- Paraphrase locks numbers, citations, DOI values and quotes; meaning-drift
  warning; never marketed as detector evasion or humanisation.
- Similarity is evidence for human review, never automatic plagiarism proof.
- AI output is a signal with published heuristics, minimum 80 words, private
  to the writer; no grade, strike or misconduct record from a signal alone.
- Course files stay inside the student's university; cross-university
  comparison stays blocked until isolation proof passes.
- Backend remains disabled; no external AI, payment or real data involved.
