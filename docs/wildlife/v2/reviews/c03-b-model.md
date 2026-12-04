# C03-b independent model review

Date: 3 December 2026 (Pacific). Reviewer: `/root/review_v2_c03_b`.

**Disposition: do not select yet.** The animals now travel and settle on shallower routes, but the actual wide film still stages much of the meaningful action behind trunks and timber. Numerical support guards are improved; clear visual support, unfamiliar-human readability/interest and listening evidence are incomplete. There is no grade-4 or final acceptance claim.

Candidate: `v2-c03-b`  
Method: `level-bank-settle-ik`  
Source: `9fa52c527fd26be4aef27501529b472a1460f34f7c5cfc9d712914850014810c`  
Video: `2d76230b32dff887b93cb46ab9c220be2ffdba7bbf609e7cedb29a5d5ec90436`

## What was checked

The actual MP4 hash and 28 frozen source/native binary hashes match. Full FFmpeg decoding succeeds: 8 seconds, 192 frames, H.264/yuv420p, 1280×720, 24 fps, no audio stream. Inspected 16 wide half-second samples, 32 quarter-second enlarged crops per animal, native frames at 2 and 5.5 seconds, and consecutive frames 41–44 around the largest hoof displacement. No shared browser, uninterrupted normal-speed perceptual playback or listening assessment is claimed.

A separate frozen-source native-rig run reproduces the trace values and identical Float32 bone quaternions over 20 repeated t=2 evaluations and a 2→7→1→2 seek. An independent all-frame raw-trace calculation gives:

| Measurement | Deer | Fox |
| --- | ---: | ---: |
| Root travel (m) | 2.433105012 | 1.264911064 |
| Phase-qualified stance slip (m) | 0.000053534 | 0.011491097 |
| Sampled sole penetration (m) | 0.000998669 | 0.000984936 |
| Intended-stance positive sole clearance (m) | 0.000044426 | 0.014307425 |
| Maximum target error (m) | 0.000198933 | 0.066091532 |

The revised slip metric excludes intended swing samples. It is **not a like-for-like comparison** with the earlier geometric-only slip measure. Positive rest clearance is a separately added test. Neither number certifies contact force, anatomy, balance or complete wood collisions.

The 0.170815274-m adjacent deer hind-hoof displacement at 1.75→1.791667 seconds is a raised swing, with sole minima 0.073326/0.072255 m, `intendedStance=false/false`, and 0.052295-m root movement. The neighboring decoded crops show continued stride. It is not established evidence of a planted-foot teleport.

## Artifact-specific rubric and gates

| Dimension | State |
| --- | --- |
| Sensory fidelity | N/A for preview under this contract |
| Behavioral/physical/ecological credibility | 2/4 |
| Continuity | U combined; visual facet 3/4, auditory U |
| Encounter readability/engagement | U; provisional model observation 2/4 is not a human grade |
| Operational fitness | N/A for preview |
| Explanation | N/A for preview |

Model gate assessments: locomotion pass; inspected visual continuity pass; readability U; coupling U; seasonal/delivery N/A. Tool and human evidence requirements remain separate.

## Findings

**Medium: staging remains weak.** At roughly 1.75–3.5 seconds the deer rump and hind limbs are visible while its head/forebody/supporting terrain are repeatedly hidden by the large left trunk, vegetation and timber. Later lowered-head inspection also overlaps the trunk. The fox moves but remains a small right-trunk-edge view over dark bank timber. The sequence can still read as nearly static except for water. The static mask survey did not establish visibility for the full animated pose and moving-camera interval.

Use actual RGB motion at multiple timestamps to choose an inspection gap that retains the head/torso and key supports. Then run the declared unprompted unfamiliar-viewer pilot. No human failure/pass is inferred from this model observation.

**Medium: hidden support remains unverified.** The shallower route, capped body lean, settling steps and signed sole correction are substantive changes. However, the wide film does not expose complete animals and relevant supports, particularly near the fox’s 6.6-cm target-error neighborhood. Clear frozen-source off-path support views should inspect deer 1.75–1.833/3.5 seconds and fox 4.125/6–7 seconds. Those diagnostics could reveal a particular limb/wood-contact defect or support a narrowly scoped physical-coupling judgment. Keep the wide-camera readability requirement separate.

## Limits

This is a separate model execution, not independent human or ecological/biomechanical expert validation. Imported smooth anatomy/coating and alpha-card foliage remain visibly synthetic under enlargement. No full seasonal/live or auditory assessment is supplied. Actual motion is demonstrated, but engagement, exceptional photorealism and complete acceptance are not.

The machine-readable report records the exact evidence, conditions, grades, gates and corrective findings in `c03-b-model.json`.
