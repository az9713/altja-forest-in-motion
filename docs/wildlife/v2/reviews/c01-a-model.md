# C01-a independent model review

Date: 3 December 2026, America/Los_Angeles.

Candidate: `v2-c01-a` / concept `C01` / method `native-distance-ik`.

Verdict: **Do not select this candidate for complete-film production.** A real approach and head-down inspection now exist, but support and articulated pose continuity fail. Human readability and engagement remain unassessed.

## Identity and scope

- Source hash: `7b1b8cfd3d3c25d54bdbdc63e8f617d3b2d9a521b2e40f718736f36b4f2db920`.
- Media: `public/media/wildlife-v2/v2-c01-a.mp4`.
- Media SHA-256: `c04c188bf727721d3561c5a2f666551ff8a91f061d70c228cf43ab31b905f5db`.
- Independently verified the MP4 bytes and all 27 registered frozen source/asset hashes. Read the frozen implementation rather than the root agent's evolving current motion code.
- Independently decoded the entire MP4: 8.000 seconds, 192 frames, 1280×720, H.264/yuv420p, zero audio streams.
- Inspected decoded native frames at 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5.5 and 7.5 seconds, plus targeted foreleg crops and exact frames 126–129.
- Browser playback could not be opened because the shared Chrome profile was already in use. I did not stop the parent browser. No uninterrupted normal-speed perceptual playback, human pilot or listening result is claimed.

The JSON companion is validated by `reviewErrors(contract, review, ledger)`. No runtime, capture, media, ledger or other review file was modified.

## Grades and gates

| Dimension | Grade | Reason |
|---|---|---|
| Sensory fidelity | Not applicable | The current contract does not score this dimension on motion previews. |
| Behavioral/physical/ecological credibility | **1/4** | The required translating action exists, but support and forelimb deformation have major defects. |
| Continuity/identity | **U** | Visual continuity is provisionally 2/4; auditory assessment is absent. |
| Encounter readability/engagement | **U** | Requires the declared unfamiliar-human assessment. The separate model opinion is 2/4. |
| Operational fitness | Not applicable | The current preview scope excludes this dimension; decode/format checks are technical evidence, not a delivery grade. |
| Explanatory integrity | Not applicable | This is not a documentation assessment. |

| Gate | Result |
|---|---|
| Human readability | U |
| Purposeful locomotion | Model pass: an approach followed by inspection is present; support fails separately. |
| Seasonal development | Not applicable |
| Continuity | **Fail** at the articulated foot transition; scenery/root/camera identity is coherent in the checked preview. |
| Physical coupling | **Fail** |
| Delivery | Not applicable |

## Blocking observations

### High: support is not planted through travel and the browse transition

Independent recomputation from the retained trace reproduces 0.401403092 m of grounded-band displacement for `hind_hoof_L` from 0.000 to 1.666667 seconds. Much of that interval is hidden by the foreground trunk/understory: this magnitude is numerical evidence, not a claim that the entire slide is clearly visible.

The stronger visible counterexample is the foreleg shape around 5.000–5.500 seconds. As the head lowers, the legs splay and rearrange. The trace reports a 0.214695995 m `front_hoof_L` target error at 5.166667 seconds. Root travel and an imported walk clip therefore do not establish credible support.

The frozen method recomputes each horizontal foot target from the current moving/blended pose. It does not preserve a touchdown anchor throughout stance. A corrective experiment should introduce explicit stance/swing ownership and world-space planted targets, then compare the actual encoded approach and stopping/browse transition. The sampled slip must meet the declared 0.05 m gate, while visual shape and remaining target error are inspected separately.

### High: a front hoof jumps during the stationary-root transition

The largest adjacent hoof-joint displacement is **0.236682375 m in one 24-fps interval**, from frame 127 (5.291667 s) to frame 128 (5.333333 s), for `front_hoof_L`. The root has already stopped. Exact decoded frames 126–129 were inspected, so this is not a fractional-seek label artifact.

Make the contact-state/target transition continuous instead of allowing an abrupt correction branch during the browse blend. Inspect every adjacent frame over 4.8–5.6 seconds and retain the maximum joint displacement as a diagnostic; a smooth camera and stable identity cannot hide an articulated pose pop.

### Medium: discoverability remains uncertain

The deer is substantially concealed during the initial 0–1.5 seconds and becomes more readily identifiable around 2 seconds. It remains small and peripheral in the unchanged wide shot. Later frames do show an approach followed by a lowered head, which is a substantive behavioral improvement over the stationary v1 arrangement.

This is a discoverability risk, not a certified human failure. Keep readability and engagement U. After correcting the gait/support defect, test whether unfamiliar viewers can locate and describe the action without a cue about the left bank. Route/reveal timing should expose head, torso and meaningful support through an existing opening; material polish is not the relevant experiment.

## What did pass its narrower check

A separate headless reconstruction used the frozen native geometry, skeleton, clips, stance solver and encounter controller without textures. One hundred repeated evaluations at t=3 gave identical Float32 bone matrices. Seeking 1→7→3 also reproduced the initial t=3 matrices exactly. Maximum matrix delta was zero in both checks.

The retained camera audit reports maximum matrix difference 7.11×10⁻¹⁵ from the original authored path. Native decoded samples retain the same scene and animal identity. These findings support repeatability and place identity; they do not erase the physical or pose-transition failures.

## Evidence and reproduction

Durable evidence is the retained MP4, `capture.json`, `media.json`, `motion-audit.json`, and the source directory named by the source hash. Independent transient extracts live under ignored `artifacts/qa/c01-a-independent-review`; they are reproducible from the MP4 and are not a publication dependency.

For exact adjacent frames, use FFmpeg's frame selector (`select=eq(n\,127)` and `select=eq(n\,128)`), rather than a rounded fractional `-ss` time. The inspection used native crops and some 2× enlargements; enlarging does not create additional image detail.

This review does not establish an 18-second live-loop pass, interrupted-season behavior, off-path collision freedom, seasonal development or either complete final film. A separate model execution remains weaker than independent human or ecological-expert validation.
