# M00 — Independent pre-wildlife baseline

Date: 3 December 2026, Pacific. Reviewer: Codex agent `/root/review_m00`.
Source baseline: `70047f0`. Rubric: `public/wildlife-brief-and-rubric.html#rubric`.

This is a baseline, not a completed wildlife iteration. It is not eligible to
increment the five-iteration plateau counter. A same-model reviewer is weaker
than an external human expert, particularly for acoustic and ecological quality.

| Artifact | Sensory | Physical/ecological | Continuity | Artistic brief | Operational | Explanation |
|---|---:|---:|---:|---:|---:|---:|
| 12-second film | U | 0 | U | 0 | 2 | — |
| 40-second film | U | 0 | U | 0 | 2 | — |
| Live world | U | 0 | U | 0 | U | — |
| Wildlife documentation | — | — | — | — | — | 0 |
| Conservative aggregate | U | 0 | U | 0 | U | 0 |

`U` blocks acceptance. It is not silently averaged away. For bookkeeping only,
the blocking numerical floor is `[0,0,0,0,0,0]`; this does not assert that every
part of the existing forest is visually broken.

## Observed evidence

Both MP4s were independently decoded with FFprobe. They have the declared
12.000/40.000-second durations and 288/960 frames. SHA-256 values match the
prior export records. Local and public HTML players return HTTP 200 and contain
video/source elements. Audio streams contain signal with headroom: summer
mean/peak −20.7/−6.6 dB, seasonal −21.2/−4.2 dB. None of those measurements
certifies natural sound, browser seeking, or live-world speed.

The reviewer inspected decoded frames at summer 5 s and seasonal 3, 22, and
35 s. The same diagonal timber and main landmarks remain recognizable across
the selected seasonal frames. Forest imagery is visually substantial but
provisionally about 2/4: flat fern/leaf cards, repeated shapes, streaked foam,
artificial split timber, and winter snow faceting remain visible. Audio timbre
was not auditioned and complete temporal playback was not reviewed, so the
full sensory/continuity dimensions remain unassessed.

No visible wildlife appears in those frames, and no animal implementation is
present in the inspected source. The only bird reference is illustrative
synthetic chirps. The new wildlife encounter and biological/contact requirements
are missing. They cannot receive credit from the quality of the earlier forest.

The existing documentation is candid about approximations and texture upscaling.
It does not yet explain a wildlife implementation, species choices, animal
asset provenance, gait/contact construction, or an updated export. That new
explanatory deliverable is absent at baseline.

## Highest-impact next work

1. Establish a small sourced species/season brief and make readable encounters
   in both existing camera paths.
2. Test world-space contact and motion; inspect side/back/off-path views.
3. Render and review both complete films with audio, including every transition.
4. Keep the existing forest's fidelity weaknesses in scope; a good animal does
   not automatically make the complete image exceptional.
5. Reproduce the exports and exercise the actual browser deliverables on named
   devices. Update the source-to-equation explanation and evidence trail.

The JSON report contains detailed scores, evidence scope, limitations, and gates.
