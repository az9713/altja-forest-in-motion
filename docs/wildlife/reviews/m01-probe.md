# M01 — Independent first-wildlife proof review

**Date:** 3 December 2026, Pacific time
**Reviewer:** Codex reviewer agent `/root/review_m01`
**Scope:** Frozen five-second proof and source snapshots under `artifacts/wildlife/m01/`, exact six-axis rubric, diagnostics and provenance. No implementation changes.

## Scores

| Dimension | Prototype score | Evidence and limitation |
| --- | --- | --- |
| Sensory fidelity | **U**; visual-only **2** | Native-resolution JPEG and independently decoded MP4 frames at 0/2.5/4.8 seconds inspected. Deer detail is too small/concealed for a strong anatomy/material assessment. Audio timbre was not auditioned. |
| Physical/ecological credibility | **2** | Regionally plausible roe deer and a native skinned idle pose. No actual sole/contact certificate; seasonal buck treatment is unfinished. |
| Continuity/identity | **U** | Sampled identity and source timing are coherent, but full audiovisual continuity and the 6.033-second idle loop seam were not assessed. The proof lasts only five seconds. |
| Artistic fitness | **1** | A wildlife encounter exists, but its small left-edge silhouette and head/trunk merger make it easy to miss. |
| Operational fitness | **2** | Fresh full decode: 5 seconds, 120 frames, 720p/24, H.264/AAC. Browser seeking, UI and device performance are not certified. |
| Explanatory integrity | **2** | Useful, candid source/asset notes and verified original model hash/structure; full methods, exports, notices and publication remain incomplete. |

This is **not a complete-candidate plateau iteration**. It does not establish completion of either updated full film or the live wildlife world. Unknown scores cannot be averaged away or treated as four.

## Highest-priority finding

The encounter is still too concealed. At native 720p the deer occupies roughly a 50 × 40 pixel region on the far left. Its head/antlers merge into the large trunk and foliage; some feet are obscured. The scene remains atmospheric, but a viewer may not identify the brown patch as the intended wildlife encounter without prompting.

Move/orient the encounter into a genuine gap that exposes its head, torso and some supported feet throughout the existing camera move. Validate the projected silhouette at multiple times, including the end of the full film. Keep native animal scale. Enlarging it to overcome poor staging would damage credibility.

## Contact and motion findings

The frozen source advances a native `AnimationMixer` at explicit absolute times. It does not translate the root or implement terrain-aware stance correction. `diagnostics.json` reports hoof-joint heights of approximately **4.3–8.7 cm** above the sampled terrain. Those are bone origins, not sole vertices: they establish neither floating nor correct contact.

Define actual skinned sole/contact proxies. Check signed support distance and planted-foot drift over the full action cycle, then inspect another camera angle. The current proof's five seconds do not cross the imported idle clip's **6.033-second** loop seam. At least two complete cycles and any action blends need review.

The summer-colored antlered buck has no seasonal state in M01. The implementation notes correctly identify this gap. A supported annual coat/antler treatment or suitable female construction is needed before claiming four-season ecological credibility.

## What the asset evidence establishes

Independent GLB inspection confirms **1,215,616 bytes**, SHA-256 `f4feff979223fe7f24e666a9d8541600a3f65d15fb145eb68250d5f65b701136`, **12,400 triangles**, one **29-joint skin**, and embedded KTX2 maps: color **2048²**, normal **1024²**, roughness **512²**. The hash matches the copied vendor metadata. This is native skinned geometry, not a photo billboard. Metadata and licensing declarations do not establish photorealism or correct gait.

The MP4 SHA-256 is `513d62a654d9ba8d5f6d3c24b97bc427ebba0e5b205f118d8113c1e993eae9fb`. FFmpeg measured audio mean **−21.0 dB** and peak **−7.1 dB**. These show signal/headroom, not natural timbre or seamless perception.

## Next milestone priorities

1. Obtain a clearly readable whole-animal encounter before adding population.
2. Validate support/contact and off-path geometry.
3. Inspect full loop cycles and action transitions.
4. Add supported seasonal behavior/appearance, then render and audit both complete films.
5. Finish the mathematical implementation explanation, asset notices, reproducible exports, README players and publication evidence.

This is a separate same-model review, weaker than independent human perceptual or wildlife-expert validation. Full scores and scope distinctions are recorded in `m01-probe.json`.
