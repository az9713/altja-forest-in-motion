# P0 release integration recheck

Date: 3 December 2026 (America/Los_Angeles). Reviewer: `/root/review_v2_release_policy`.

**Verdict: changes required. No artifact quality was graded.** The ordinary policy, positive acceptance and isolated store checks all pass. Two additional isolated HTTP probes expose integration gaps that those tests do not exercise.

## High: reservation check/save is not atomic

`scripts/lib/wildlife-v2-store.mjs:52` reads the ledger, authorizes, awaits source hashing, then writes its snapshot. Two simultaneous valid begin requests both returned 200, but the resulting ledger retained only `fixture-b`. The one-capture rule and reservation counters therefore rely on sequential callers rather than enforced atomic admission. Two browser tabs can trigger this without editing the ledger.

Serialize capture requests or protect the read/authorize/write transaction with a per-root lock. Add a concurrent-request regression: exactly one request succeeds, the other is rejected, and every successful reservation remains recorded. Ledger writes from review/encode paths should also avoid stale-snapshot overwrites if those operations can run concurrently.

## High: legacy begin can overwrite a V2 manifest

`scripts/capture-middleware.mjs:55` checks existing reservations only for non-begin writes. A bare/non-v2 Referer with omitted protocol can issue `begin` for an already reserved V2 run. The isolated probe returned 200 and changed the run's manifest while its ledger record remained `rendering`. This can corrupt a capture awaiting encoding even though later V2 writes and transitions are guarded.

Reject begin for any existing ledger run or existing manifest, regardless of Referer/protocol. Prefer exclusive-create so concurrent requests cannot pass an existence test together. Retain V1 capture support with fresh unique IDs. Regression: the legacy request returns 400 and the existing manifest remains byte-identical.

## Medium: release verification does not rebind existing reviews to bytes

`scripts/check-wildlife-v2.mjs:28` calls `reviewErrors(c,r)` without the ledger and checks only V1 baseline bytes. Appending a review and encoding check actual bytes at admission, which is useful, but the normal release check does not recheck existing V2 registrations, output hashes or source archives against their candidate records. Regenerating the generic provenance manifest would accept a later changed file without detecting the stale candidate hash.

Pass the ledger into review validation and recompute every registered V2 artifact hash and archived text-file hash before release. Add one isolated media-byte mutation and one archive-byte mutation regression.

## Verified boundaries

The new non-begin writes require an active rendering reservation and unchanged source; captured/failed transitions are one-way. Source-bound encoding performs actual FFmpeg decoding and records output bytes. Positive synthetic acceptance exists, and missing human/readability/listening evidence cannot be converted into a model pass. Those strengths do not resolve the two admission issues above.

Probe implementation: ignored `artifacts/qa/release-policy-probe.mjs`, using copied source files and a temporary fixture ledger. No real ledger, source, native asset or movie was changed. The JSON companion freezes reviewed file hashes and exact probe outcomes. This is a focused integration review, not a public-network security audit or a creative quality certificate.
