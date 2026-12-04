# P0 release integration — verified follow-up

Date: 3 December 2026 (America/Los_Angeles). Reviewer: `/root/review_v2_release_policy`.

**Verdict: focused integration recheck passed. No remaining P0/high issue found in this bounded follow-up.** Earlier defect reports remain historical evidence, not current unresolved verdicts. No creative artifact is graded here.

## Corrections verified

- Concurrent HTTP begin requests yield exactly one200, one400, and one retained reservation. The shared cross-process exclusive ledger lock protects reservation admission.
- A legacy begin against an existing V2 run returns400 and leaves its manifest byte-identical.
- Encoder finalization calls `registerEncoded` with the run and verified artifact. That helper reloads the current ledger under the common lock, checks expected captured state, current source identity, actual output hash and artifact collisions, then merges completion. It no longer saves the encoder's earlier ledger snapshot.
- CLI select and settle now use the same locked reload/mutate/save transaction.
- The durable store regression specifically verifies that a review added after the encoder's initial snapshot survives registration. It also covers unreserved/completed writes, forged manifests, source mutation and registered media/archive byte changes.
- The release check validates actual reviews against the ledger and verifies registered artifact and frozen-source bytes. Missing human/readability/listening evidence remains unassessed and cannot be supplied by a model-only pass.

## Independently executed checks

`node artifacts/qa/release-policy-probe.mjs`

`node scripts/check-wildlife-v2.mjs`

`node scripts/check-wildlife-v2-acceptance.mjs`

`node scripts/check-wildlife-v2-store.mjs`

All passed. The first command uses an ignored temporary fixture; the other store tests likewise isolate mutations. No real ledger, native asset, source archive or movie was modified by this reviewer.

## Scope and limits

This review checks the corrected admission, state storage, evidence binding and policy integration. It does not certify public deployment, uninterrupted normal-speed viewing, audience interest, listening, animal biomechanics, ecology or photorealism. A clean controller check does not change the actual candidate grades or permit bypassing missing preview evidence. Raw `saveLedger` remains a low-level persistence primitive; production modifying paths reviewed here now wrap their read/modify/write in the common transaction protocol.
