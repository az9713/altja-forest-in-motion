# M03 independent review: complete local wildlife films

Date: 2026-12-03. Reviewer: separate Codex agent `/root/review_m03`.

This review uses the six-axis rubric in `public/wildlife-brief-and-rubric.html`. It is an independent execution from the same model family, not independent human validation.

The **local-film candidate vector is [U, 2, U, 2, 2, 3]**. For the full requested delivery it is **[U, 2, U, 2, U, 3]**, because live/deployed operation was not independently verified. Visual fidelity alone is2; visual continuity is provisionally3. Audio timbre and audible continuity were not perceptually auditioned. U cannot be promoted to a passing score.

**M03 is not eligible for the plateau counter.** Complete local files exist, but publication and complete live/delivery checks remain pending. This milestone neither reaches all4 nor establishes a quality plateau.

## Artifact-specific scores

| Artifact | Sensory | Credibility | Continuity | Artistic | Operational | Explanation |
| --- | --- | --- | --- | --- | --- | --- |
| 12-second summer film | U | 2 | U | 2 | 2 | 3 |
| 40-second seasonal film | U | 2 | U | 2 | 2 | 3 |
| Shared live world | U | 2 | U | 2 | U | 3 |

The live scores use supplied native off-path stills and frozen source, not an independent runtime study. Reviewer CUA returned `Browser is not available: iab`. No actual browser playback, seeking, sound-button, input-latency or live frame-rate result is claimed.

## What the complete files prove

Both MP4s were independently inspected with FFprobe and fully decoded with FFmpeg without decode errors.

| File | Duration / frames | Delivery | SHA-256 |
| --- | --- | --- | --- |
| `public/media/forest-preview.mp4` | 12.000s /288 | 1920×1080,24fps,H.264,stereo48kHz AAC | `f08fe3c7138458b56f3fe436a2a54c123f18752f96915fc6fc936dfaa3e8e750` |
| `public/media/forest-four-seasons.mp4` | 40.000s /960 | 1920×1080,24fps,H.264,stereo48kHz AAC | `1119192b078382ee35166fab9a02652b9aad04b60245ada0b890607ba939bd12` |

Both use limited-range BT.709 space/transfer/primaries. Local byte-range GETs returned206,video/mp4 and the requested1024bytes. README thumbnails link HTML players, whose source paths reference the new movies. This supports local delivery, not public publication or observed UI seeking.

FFmpeg measured summer mean/peak at−20.8/−6.8dB and seasons at−21.2/−4.1dB. These establish a present, non-clipping measured signal; they do not establish natural sound, good balance or inaudible seams.

Native summer/winter frames and an eight-time seasonal overview were independently decoded. Both animals appear in the full films. Their identities and forest landmarks persist; all four seasons are recognizable. The fox is still a very small orange detail, and foreground roots/timber conceal meaningful foot silhouettes. Increasing resolution does not remove that staging limitation.

## Findings requiring action

1. **High: capture order can produce a winter-world summer export.** Frozen `src/capture-session.js` uses `preview.frame` for summer. That updates wildlife season but does not reset world season. Starting summer after a seasonal run therefore retains winter world materials. The supplied runs used summer first, so their movie content is not invalidated. Reset world appearance to12 per summer export, or centralize appearance updates. Test both orders and repeats.
2. **High: readable support silhouettes are still missing.** The doe's head/torso can be noticed, but legs merge with timber; the fox is tiny. Find a real gap exposing head, torso and support through all poses without enlarging animals or moving established landmarks.
3. **High: fur and close anatomy remain synthetic.** `doe-river.jpg` and `fox-river.jpg` still show smooth, simplified forms. The doe's front-leg pose looks awkward. Extra shader fibers/shells are not evidence of convincing fur by themselves. Improve anatomical posing and inspect encoded close motion against species references.
4. **Medium: contact metrics do not validate anatomy or collision.** The actual-triangle interpolant is a meaningful improvement, independently checked by the terrain-ray test. But selected sole vertices and fixed joint targets do not establish body/root/log clearance, balance or anatomical bend limits. CCD freely rotates three ancestors. Add constrained bending and body/limb checks.
5. **Medium: audiovisual/live continuity remains unassessed.** Native-frame measurements and smooth code paths do not certify audible transitions, velocity continuity, interrupted live controls or the9m fur-LOD boundary. Review these directly and keep missing evidence markedU.
6. **Medium: finish reproduction/publication evidence.** Run the fresh-checkout capture path, verify public served bytes and actual players, declare runtime/device conditions, then update the ledger. Do not count this incomplete delivery milestone as a plateau iteration.

## Numerical continuity and support evidence

All960 seasonal frames were decoded into fixed animal-area crops, downsampled to96×72 grayscale. Adjacent mean absolute difference includes background/camera motion; it does not isolate skinning or certify perception. Deer median/p95/max were0.660/3.214/5.879 eight-bit levels; fox0.383/1.649/3.808. Maxima occurred during the snow transition. Neighborhoods around native idle/graze loop times and six seasonal boundaries were not exceptional against those broader transition changes. This supports provisional visual continuity3, not combined audiovisual continuity.

The saved actual-terrain sweep reports worst joint-target error4.85mm, minimum sampled sole clearance−4.65mm and maximum18.25mm, with deterministic seeking true. This replaces M02's narrower analytic-ground metric. A curved sole on a slope explains why maximum clearance alone is not a whole-foot floating verdict. It also does not excuse an unnatural-looking leg pose.

Independent `node scripts/check-wildlife.mjs` and `node scripts/check-seasons.mjs` passed. Their scope includes native asset hashes/semantic texture dimensions, bounded behavior weights, the terrain interpolant versus real mesh raycasts, seasonal partition-of-unity/C1 weights and live damping mathematics. They do not cover whole-body collisions, perceptual sound, actual live input response or all browser devices.

## Documentation assessment

The new journey merits explanatory3: it connects equations to implemented skinning, clip blending, CCD, triangle interpolation, derivative-filtered fur, seasons and spatial noise. It candidly separates authored approximations from simulation and imported assets from imagegen materials. It preserves failures, native map resolutions, numerical caveats and correlated-review limits. The source-insertion callback avoids interpreting PowerShell dollar sequences as JavaScript replacement tokens.

Fresh-checkout export, public source/media identity and an unfamiliar reader's reproduction remain unfinished. They prevent a4. The complete JSON review retains exact evidence and measurement scope.
