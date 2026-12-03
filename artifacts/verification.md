# Verification — 2 December 2026

## Desktop and mobile visual checks

Reference: user-supplied `Altja_jõgi_Lahemaal.jpg`. Image-generated art-direction target: `visual-target.png` (1672 × 941). The reference photograph, generated target, and rendered screenshots were inspected with the image viewer. Browser screenshots were captured through the browser tool, not reconstructed from the source code.

Verified in the in-app browser at the target's native 1672 × 941 size and a 390 × 844 phone viewport. Also loaded and visually checked in desktop Chrome at its existing 1920 × 869 viewport. The phone check is a browser viewport test, not a physical phone test. Temporary viewport overrides were reset. Screenshots: `forest-desktop.jpg`, `forest-mobile.jpg`, `forest-chrome.jpg`.

| Comparison point | Reference / target | Render review and correction |
| --- | --- | --- |
| Composition | Low view along a rocky stream, dominant diagonal fallen trunk | Built in 3D, framed with trunks on both sides; camera reset restores the composition. |
| Vegetation | Fern-lined banks, deciduous leaves and hanging conifer foliage | Curved fern rosettes, alder sprays, and a separate generated spruce texture; added overhead foliage to reduce the open sky gap. |
| Surface materials | Rough bark, mossy granite, exposed pale timber | Six supplied material maps load at 2048 × 2048; bump mapping, irregular rock shapes, moss sprouts, roots, and shattered timber add depth. |
| Water | Dark reflections interrupted by flowing whitewater | Replaced the initially pale surface with darker reflections; refined regular white streaks into multiscale moving foam and wakes around stones. |
| Atmosphere | Cool green forest, depth haze, soft light shafts | Layered fog, feathered light shafts, small suspended particles, and restrained water bloom. |
| UI and typography | Generated target contains no UI | Added a small, consistent, code-native control layer for interaction. No landing-page sections. Controls fit phone width; hidden controls have a touch-accessible restore button. |
| Shadow cost | Dappled woodland light | Limited alpha-tested shadow casting to 64 nearby canopy sprays, avoiding full-forest foliage shadow overdraw. |

Fidelity was checked directly against the supplied photograph and generated visual target. The result preserves the main composition, material palette, and atmospheric elements as a procedural 3D interpretation. It is not a pixel-identical or fully photorealistic reconstruction: vegetation still uses textured cards, the terrain and boulders are procedurally modeled, and light shafts are feathered transparent geometry. These are material differences from the photographic target, rather than a claim of 10/10 photographic fidelity.

The above-the-fold copy audit found only intentional utility copy: Altja, Forest in motion, Sound off/on, Pause/Resume, Atmosphere, geographic inspiration, navigation hints, Hide/Show controls, and the settings labels. An optional fullscreen button was removed after it failed in the embedded browser.

## Controls

- Pause changed to Resume and held both the scene time and water time exactly at `9.92650000000371` across subsequent checks; Resume continued animation.
- Sound toggled on and off through the real Web Audio initialization/resume path. This was a state/API check; no independent acoustic measurement was made.
- Stream flow changed from 1 to 1.05; the scene's flow state matched.
- Light shafts changed from 0.65 to 0.70; bloom changed from 0.35 to 0.40, matching the postprocessing strength.
- Balanced quality changed renderer pixel ratio to 1. High quality was restored.
- Holding W moved the camera from approximately `(0.400, 3.561, 14.389)` to `(0.373, 3.561, 12.561)`.
- Camera reset restored the river viewpoint.
- Hide controls removed the chrome; Show controls restored it. Phone settings remained within the viewport.
- Final preview is left with motion enabled, sound off, default atmosphere values, and controls visible.

## Build, assets, and runtime

- `node --check` passed for the scene, world, water, atmosphere, and audio modules.
- `npm run check` passed: all six WebP textures are 2048 × 2048, with alpha on the fern, alder, and spruce assets. Total texture payload: 8.13 MiB.
- `npm run build` passed. Vite reports the expected large Three.js bundle warning: roughly 610 kB raw / 153 kB gzip for the JavaScript bundle.
- Final counts: 315 trunks, 9,523 fern fronds, 16,060 canopy sprays, 159 rocks. Runtime rendering statistics were approximately 3.61 million triangles over the scene, shadow, reflection, and postprocessing passes, with 156 calls.
- Final in-app browser monitoring returned no new runtime exceptions or browser log entries during the final check interval. Chrome's profile produced a duplicate custom-element exception from an installed extension, separate from the scene's source.
- Browser animation scheduling varied: earlier interactive checks reported over 120 FPS, while later background checks were throttled to 1–2 scheduled frames per second. Forcing a complete final frame and synchronizing the GPU measured 2.9–3.7 ms on this machine. These observations do not establish a portable sustained frame-rate benchmark. The initial attribution of the scheduling slowdown solely to foliage shadows was not established by measurement; the smaller shadow set remains a useful overdraw reduction.

## Remaining practical limits

All texture originals returned by imagegen were 1254 × 1254 and were resampled to 2048 × 2048. The water is a flat reflection surface with visual foam approximation; there is no fluid solver or collision-aware first-person character. Actual phone GPU performance, Safari, and Firefox were not tested. Optional Google Fonts may fall back to local serif/sans-serif fonts without network access.
