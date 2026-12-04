# P0 protocol review

Date: 3 December 2026 (America/Los_Angeles). Fresh model reviewer: /root/review_v2_protocol.

**Verdict: changes required before capture. No films were graded.** The supplied check script passes independently, but synthetic in-memory adversarial fixtures show the defects below. Production ledger and runtime were not modified.

## P0-01: Zero-valued facets can receive all-4 acceptance (high)

Location: reviewErrors / acceptance.

Observed: Same-candidate full synthetic artifact set: all parent grades4, visual/auditory facets state=scored,value=0. Every review validates and acceptance returns true.

Correction: Validate facet ordinals/evidence and parent <= minimum applicable facet. All-4 acceptance must require all required facets4.

## P0-02: Unrelated blocker bypasses method escalation (high)

Location: authorizeRender.

Observed: After two readability/path-a failures, a C01/path-a revision with blockerId=snow is authorized.

Correction: Bind revision target to current unresolved blocker(s); unrelated improvements cannot authorize another exhausted method.

## P0-03: Acceptance is not bound to completed registered artifacts (high)

Location: candidateGates / acceptance / authorizeRender.

Observed: Passing synthetic reviews produce acceptance=true with ledger={reviews}, no captures or completed candidate registrations. Selected preview gate checks likewise lack completed capture/source binding.

Correction: Require completed candidate registration and exact review source/media hash equality; verify bytes/frozen source at CLI or capture boundary.

## P0-04: Failure counters count reports instead of distinct attempts (medium)

Location: blockers.

Observed: Two reports for candidateId=one-attempt produce failures2. A resolved readability finding under path-b does not clear old path-a state.

Correction: Deduplicate completed candidate/attempt IDs and clear evidence-resolved blocker state across methods.

## P0-05: Preview completion can prematurely force evidence waiting (medium)

Location: nextAction.

Observed: Three completed concept captures return awaiting_evidence without examining failed actionable gates or remaining revisions.

Correction: Continue allowed blocker-directed experiments for assessable failures; distinguish those from unavailable human/audio evidence.

## P0-06: Malformed error magnitudes pass tool gates (medium)

Location: measurementGate.

Observed: coupling with maxStanceSlipMeters=-20 and maxSolePenetrationMeters=-20 returns true. Infinity root travel passes locomotion threshold.

Correction: Require finite nonnegative magnitudes; distinguish signed clearance from nonnegative penetration/slide.

Revalidate fixes with rejection cases plus a genuine positive acceptance fixture, so the test suite cannot pass by always returning false. JSON companion records the source/evidence boundary.
