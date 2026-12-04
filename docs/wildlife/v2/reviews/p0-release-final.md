# P0 release focused follow-up

Date: 3 December 2026 (America/Los_Angeles). Reviewer: `/root/review_v2_release_policy`.

**Verdict: one remaining high-priority integration issue.** Earlier reports remain preserved. This report grades no creative artifact.

## Corrected and independently verified

The original concurrent-reservation probe now gives exactly one 200, one 400, and one retained reservation. The legacy-begin probe returns 400 and leaves the manifest byte-identical. The ordinary policy, positive-acceptance and expanded isolated store tests all pass. Existing V2 reviews now validate against registrations; actual media and archived-source mutation tests are present and pass. These resolve the two original admission counterexamples and the release-integrity omission.

## High: unlocked stale writers can still erase locked transactions

`scripts/encode-wildlife-v2.mjs:16` loads a whole ledger before FFmpeg/audit work; line164 writes that stale object with `saveLedger` without taking the new lock or merging a fresh ledger. A review appended by the protected `appendReview` while encoding is in progress is silently lost at encoder completion. `scripts/wildlife-v2-cli.mjs` select and settle have the same unlocked read/modify/write pattern. The lock correctly protects reserve/mark/append, but it cannot protect those operations from another writer that ignores it.

An isolated ignored probe reproduces the exact state transition: load an encoder-style snapshot, append a schema-valid review through the new locked `appendReview`, then save the old snapshot. The review count changes from1 to0. This probe simulates the encoder's storage sequence; it does not claim a real movie was encoded or touch the real ledger. See ignored `artifacts/qa/stale-writer-probe.mjs`.

Minimal fix: every modifying path must use the same transaction protocol. Either hold `withLedgerLock` across encoder load/work/save and CLI decision/load/save, or encode outside the lock and then reload, revalidate and merge the registration under the lock. The latter must check that the capture/source state is still the expected one. Make direct unlocked `saveLedger` explicitly an internal primitive. Add a regression showing a prior review survives final registration, or that a concurrent writer is rejected rather than silently overwritten.

## Boundaries

No remaining bypass of the specific reservation/legacy-overwrite fixes was found in the focused probes. This is not a comprehensive adversarial audit. No human readability, interest, listening, photorealism or final acceptance claim is made. Only this report and its JSON companion were added to durable project files.
