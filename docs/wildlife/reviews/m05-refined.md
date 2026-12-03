# M05 independent quality review

**Date:** 3 December 2026. **Reviewer:** `/root/review_m05`, a separate model execution, not a human expert.

Frozen source `6cfb1a6e952f56f12bdb5c18931f9103ae55641b`; Pages `b78b4e65ed7a7b822a12b1c303738fa9f1f93b7b`. Future M06 work is excluded. Live URLs may advance; these commits identify the reviewed candidate.

## Verdict

| Dimension | M04 | M05 |
| --- | --- | --- |
| Sensory fidelity | U | U |
| Physical / ecological credibility | 2 | 2 |
| Continuity / identity | U | U |
| Artistic fitness | 2 | 2 |
| Operational fitness | 3 | 3 |
| Explanatory integrity | 3 | 3 |

**Complete substantive refinement; no aggregate ordinal score improves. Recommend plateau count 1.** This is not a release-quality pass or an exceptional-quality claim. U stays unknown, not zero. Geometry and exposition improve within existing score bands.

M05 changes the two anchors, permanently revises planting openings, aligns feet to terrain normals, rerenders both films, and adds annotated comparisons/equations. It is more than another opinion on M04. Both complete films, live world, players and explanation remain present and publicly delivered.

## High finding: identical time does not produce an identical pose

On the frozen public M05 capture page, warm the wildlife with four `update(12,12)` calls, copy head quaternions, then repeat the identical call. The deer changes by **0.008730435892758119rad**, the fox by **0.04032153502827473rad**. After 100 identical calls their angular distances from the warmed pose are **0.8730435893087543rad** and **2.2510318043541853rad** (quaternion distance wraps).

The frozen `src/wildlife-actors.js:125` multiplies the head quaternion after mixer sampling. Three.js PropertyMixer compares cached accumulator values and can skip writing an unchanged native clip result back to the object. It does not notice the external quaternion modification. Repeated calls can therefore behave like `q_n = q_0 * q_delta^n` rather than recomputing one bounded offset.

Frozen `src/main.js:288` calls `wildlife.update(t,seasonTime)` every animation frame even while pause holds `t` constant. The source and direct same-time experiment establish a real paused-pose failure, not a hypothetical visual concern. This mechanism also exists in M04, so it is newly discovered evidence rather than a defect proved to be introduced by M05.

**Primary dimension:** continuity. Film visual continuity is provisionally 3; live visual continuity is capped at 1. The aggregate remains U because perceptual audio continuity is unassessed. Operational delivery is scored separately to avoid counting the same pose defect twice.

Restore the pre-procedural authored transforms before sampling; cache the new authored result, then apply the head offset and IK from that base. Cover every externally modified bone. Test100same-time calls, Aâ†’Bâ†’A seeks and actual pause with complete bone-matrix invariance. Fix this before using repeated-time native pose samples as an anatomical-deviation reference.

## Rendered quality and support

Native decoded summer/winter frames and the M05 close views were inspected. Bank openings make animals/support more readable. Winter silhouettes improve; summer wildlife remains small and peripheral. The doe still has an awkward front-limb bend/splay, and the fox retains smooth simplified anatomy/fur. Foliage cards, streaked water and constructed snow also remain visible. Visual fidelity and artistic fitness remain 2.

The supplied 401-time contact sweep reports deer/fox maximum joint errors 0.114/0.0316 mm, minimum sole heightsâˆ’0.113/+0.153mm and maximum clearances 6.38/9.73 mm. These are useful sampled metrics, not proof of natural joint configuration. The conservative 104-capsule audit ignores rocks and alpha foliage and is a rest-pose proxy. It does not certify whole-motion collision clearance. Physical/ecological credibility remains2.

After restoring authored poses correctly, test source-pose deviation, body support-plane fitting and anatomically constrained limb bending. Keep native scale and the unchanged camera rather than compensating by enlarging or concealing animals.

## Independently checked delivery and explanation

- Frozen MP4 hashes match the M05 audit. Full FFmpeg decoding succeeded:12s/288frames and40s/960frames,1920Ã—1080,24fps,H.264/yuv420p and stereo48kHzAAC.
- Both public films played to `ended` in Chrome. Summer: 288 total frames / 0 dropped. Seasons: 960 total frames / 2 dropped. Both had 0 waiting / 0 stalled events and no media error. The small drop count under uncontrolled desktop load is not evidence of an encoded-frame loss or portable performance regression.
- Public range requests returned 206 and 1024 bytes with the expected total lengths.
- Published journey bytes equal the frozen file:13 equations, 12 embedded source hashes all matching the commit,4 figures, 1 footer and no unresolved placeholders.
- GitHub CI 47124309260 independently reports success for the exact frozen source SHA.
- A separate detached clean checkout ran `npm ci` and `npm run verify`, then produced a complete **1-second,24-frame1080p** capture plus WAV/manifest in about 4.17 seconds. The isolated server was stopped. This is a short reproduction test, not a fresh rendering of the entire 52 seconds.

Operational fitness remains 3. Explanatory integrity remains 3: the new outcome comparisons and equations help, but the cached-binding/idempotence failure must enter the explanation. Passing absolute time to the clips does not establish a history-independent complete pose; embedded hashes certify integrity rather than algorithmic correctness.

No perceptual listening was performed. Enabled audio, valid AAC and uninterrupted delivery do not establish natural timbre or inaudible seams, so sensory/audio-continuity components remain U. Physical phones, controlled foreground performance, human learning and whole-motion anatomical/force validation were not assessed.

Detailed measurements and per-artifact findings are in `m05-refined.json`. Additional frozen media, source checks, playback results and reproduction files are retained locally under ignored `artifacts/qa/m05-review`; this report includes the essential reproducible numerical findings.
