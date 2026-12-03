# Altja — Forest in Motion

A navigable Three.js woodland stream inspired by a still photograph: mossy rocks, rough trunks, ferns, fallen timber, reflective flowing water, light shafts and drifting particles. A native 3D roe-deer adaptation and red fox inhabit opposite banks, with continuous pose animation, seasonal coat shading and optional synthesized river/rustle sound.

The latest river refinement replaces long foam stripes with broken patches and widening wakes around the same rocks. [Development Journey 3](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-3.html) explains the obstacle coordinates, noise advection, derivative filtering and limits of this visual approximation.

Wildlife stance corrections now stay within bounds around the native animated pose, and the doe's shoulder helps place its forefeet. The journey shows the quaternion projection, matched pose images, measured contact/deviation changes and extra CPU cost. These bounds are artistic controls, not validated anatomical ranges.

Foliage sprays now have shallow curvature, ferns have a folded cross-section, and nearby leaf shadows follow the same wind and winter disappearance pattern. Existing forest placement is retained; the journey reports the additional geometry cost and remaining card-based approximation.

Winter cover now follows the actual rock shapes and rotations, with gradual growth and sample coverage driven by the same seasonal weight. Moss strands disappear under winter cover. This remains an authored approximation of snow, with equations and limits documented in the journey.

**[Explore the 3D world in all four seasons](https://az9713.github.io/altja-forest-in-motion/?v=seasons)** — open **Seasons** in the header, then choose Spring / Summer / Autumn / Winter or use the continuous year slider. Walk and look around freely while the same forest changes smoothly around you; changing seasons preserves your camera position. The menu starts closed and dismisses after selection so it does not cover the forest.

[![Play the summer forest film with wildlife](public/media/forest-preview-poster.jpg)](https://az9713.github.io/altja-forest-in-motion/preview.html)

**[Play the 12-second 1080p video with sound](https://az9713.github.io/altja-forest-in-motion/preview.html)** · **[Explore the live 3D scene](https://az9713.github.io/altja-forest-in-motion/)**

**[Watch Altja through four seasons — 40 seconds, 1080p](https://az9713.github.io/altja-forest-in-motion/seasons.html)** — one continuous camera move through the same forest, with gradual foliage, lighting, reflection, leaf-fall, and snow transitions. River, wind, and synthesized bird-like sounds blend continuously. There are no cuts or music splices. [Seasonal development journey](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-2.html) · [Models and reproduction](docs/FOUR-SEASONS.md).

[![Play the four-season film with sound](public/media/forest-four-seasons-poster.jpg)](https://az9713.github.io/altja-forest-in-motion/seasons.html)

Click this autumn thumbnail to open the **playable four-season video**, then choose **Play four seasons with sound**. The same player provides a 1080p MP4 download.

The thumbnail is a still image linked to the video player. Opening the JPG file itself shows only that screenshot.

## Wildlife: how it works

Both films and the explorable world share two skinned GLB animals at native metre scale: an antler-free roe-deer adaptation on the left bank and a red fox on the right. They blend idle and lowered-head clips on independent clocks, keep fixed foot supports through inverse kinematics, and change fur appearance continuously with the season. Nearby cameras reveal additional short skinned fur shells. The animals remain stationary; there is no locomotion, hunting, swimming or ecological simulation. Permanent understory openings improve visibility without moving trees, stones or timber between seasons.

**[Wildlife development journey—with equations, an interactive animation lab and embedded source](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-3.html)** · [Prompt and six-axis rubric](https://az9713.github.io/altja-forest-in-motion/wildlife-brief-and-rubric.html) · [Sources and limitations](docs/wildlife/SOURCES.md) · [Quality ledger](artifacts/wildlife-quality-ledger.json).

Quiet synthesized vegetation rustles follow the pose envelopes. Live panning and attenuation follow the camera; offline films use a fixed bank-perspective approximation. No species-specific mammal call or field recording is claimed. The two model files are by [tevy](https://tevy.dev/), CC0; their native maps are 2048² color, 1024² normal and 512² roughness. Original forest textures retain the separately documented imagegen provenance below.

Pose evaluation restores the authored bone rotations before applying gaze and foot corrections. This fixes a discovered repeated-time/pause bug: the engine can skip unchanged authored values, so applying a procedural rotation without restoring the pose caused head drift. Five 100-repeat matrix tests and a native Pause-button/100-frame check now remain unchanged. A tested body support-plane alternative was rejected because it worsened sampled penetration; its code and failed diagnostics remain documented.

Current visual limits include small wildlife silhouettes in the wide films, timber occlusion of legs, smooth imported anatomy and visible foliage cards. Numerical contact tests and native texture dimensions do not certify photorealism. Independent milestone reviews retain these defects rather than declaring every output exceptional.

To reproduce both films, run `npm run capture`, open `http://127.0.0.1:5174/?capture=1&seasons=1`, and use its temporary export controls. Then run [the checked encoder](scripts/encode-wildlife.ps1) with the displayed run name. The [journey](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-3.html) gives exact commands, numerical models, failed approaches, measured limits and what remains unverified.

**[Read the development journey](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY.html)** ([HTML source](DEVELOPMENT-JOURNEY.html)) — a dark-mode HTML explanation with equations, four interactive labs, eleven embedded source files, exact prompts, source snapshots, failures, and an evidence/limitations audit. After starting the app, open **[the journey locally](http://127.0.0.1:5173/DEVELOPMENT-JOURNEY.html)**. GitHub displays HTML as source; download/open it or serve the project to read the designed page.

## Inspiration and original image

The experiment was inspired by [this YouTube creative-workflow demonstration](https://www.youtube.com/watch?v=NXDwvNO4_HI), supplied by the project author. The local transcript places the forest example around 1:30–2:16. No video footage, soundtrack, or full transcript is redistributed.

The reference photograph is **“Altja jõgi Lahemaal.jpg” by Margus Opp**, dated 27 November 2014, under **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)**.

- [Original Wikimedia Commons file and licensing record](https://commons.wikimedia.org/wiki/File:Altja_j%C3%B5gi_Lahemaal.jpg)
- [Wikipedia media-viewer link supplied by the project author](https://en.wikipedia.org/wiki/Nature_photography#/media/File:Altja_j%C3%B5gi_Lahemaal.jpg)
- [Full attribution and adaptation notice](ATTRIBUTION.md)

The bundled reference is unchanged and matches the Commons SHA-1. Generated materials, the visual target, procedural geometry, animation, and screenshots are interpretations. They are not photographs by Margus Opp and imply no endorsement.

## Run

Use **Node.js 22.12 or newer**.

~~~sh
npm ci
npm run dev
~~~

Open the address printed by Vite, normally [the local scene](http://127.0.0.1:5173/).

~~~sh
npm run verify
npm run build
npm run preview
~~~

The production build contains the scene and DEVELOPMENT-JOURNEY.html. Static files use a relative base path for hosting under a repository subdirectory. The public site is served through GitHub Pages; the dist folder can also be deployed to another static host.

## Explore

- Drag to orbit; scroll or pinch to approach; right-drag to pan.
- WASD or arrow keys translate; Q/E descend/ascend; Shift moves faster.
- Space pauses/resumes visual animation. Sound is controlled separately.
- H hides/shows controls; a touch-accessible Show controls button also restores them.
- Atmosphere changes stream-flow phase speed, shafts/particles, bloom, and quality, or resets the camera.
- Sound on generates the river locally through Web Audio. It requires a user gesture.
- The season buttons choose a destination; the year slider explores intermediate states. Changes ease continuously, including when you reverse direction midway. Snow and falling leaves keep moving while you stay in a season. River level and filtering change gently with the season.
- Reduced-motion preference starts visual animation paused.

There is no character collision system. Touch devices support orbit/pinch; keyboard translation is a desktop control.

## What Codex actually did

Codex interpreted the image, authored procedural geometry and shaders, generated six material images plus one visual target with the built-in imagegen tool, then iterated against browser screenshots. There is **no runtime AI inference**, photo backdrop, recovered mesh, photogrammetry, neural radiance field, Gaussian splatting, fluid solver, or inferred audio track.

The final render is a detailed procedural 3D interpretation with visible differences from the photographic target. The generated visual target is kept separately so it cannot be confused with the delivered browser rendering.

- **Geometry:** tapered/deformed cylinders, perturbed sphere variants, curved fern cards, instanced foliage, roots, moss sprouts, and splintered timber.
- **Materials:** generated color textures, approximate bump mapping, rough nonmetallic PBR shading, and alpha-tested foliage.
- **Water:** a planar mirrored-camera reflection, animated normal sampling, domain-warped value noise, and elliptical rock rim/wake masks.
- **Atmosphere:** exp-squared depth fog, feathered transparent shaft planes, sinusoidally drifting points, global bloom, and ACES display mapping.
- **Sound:** independent stereo leaky-noise plus white-noise buffers, low-pass 4100 Hz, high-pass 160 Hz, and an exponential gain ramp. The eight-second buffer has a seven-second steady loop.

The journey derives these constructions and distinguishes implemented approximations from possible physical models.

## How the seasons are animated

One forest is built once. A continuous seasonal coordinate blends four appearance presets using cubic smoothstep weights that sum to one. The live slider follows a critically damped spring with angular rate 1.8 per second, preserving both its current value and velocity when you change direction. The movie advances along the same seasonal coordinate on an explicit 40-second timeline.

The programming separates **seasonal appearance** from **animation time**: stopping the slider holds the season while snow, water, wind, and leaves keep moving. Shaders recolor textured foliage, dissolve deciduous leaves gradually, favor snow on upward-facing surfaces, and blend light/fog/water parameters. Instanced geometry supplies leaf litter and rock snow caps. Existing geometry and the live camera are not regenerated or reset.

The [seasonal journey with equations](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-2.html) explains the blending functions, exact damping solution, snow coverage masks, particle trajectories, audio envelopes, failures and verification. [The reproduction guide](docs/FOUR-SEASONS.md) connects those models to the actual source and video exporter.

## Texture provenance: 2K delivery, smaller native originals

All six imagegen outputs measured **1254 × 1254**, despite requests for 2048 × 2048. They were resampled with Lanczos3 to **2048 × 2048 WebP delivery maps**, preserving foliage alpha. Upsampling does not create independent native detail.

- [Exact prompts](artifacts/generation-prompts.md)
- [Native generated PNG originals](artifacts/generated-originals/)
- [Delivered WebP textures](public/assets/)
- [Conversion metadata](artifacts/asset-manifest.json)
- [File hashes](artifacts/provenance.json)

The texture download payload is about 8.13 MiB. A simple six-map RGBA8-plus-mipmap GPU-memory estimate is approximately 128 MiB before render targets and geometry. Exact image-generation costs, provider-side seeds, and backend model identifiers were not exposed and are not invented here.

Rebuild maps from the bundled originals with:

~~~sh
node scripts/prepare-assets.mjs --force
npm run provenance
~~~

The original encoder settings are recorded per map. The converter no longer depends on a local home-directory path. Exact generation cannot be reproduced from prompts alone; retaining originals is essential.

[Video export details](docs/VIDEO-PREVIEW.md) explain the explicit-time WebGL frame capture, shared offline audio synthesis, and FFmpeg encoding. The video is a rendered preview, not a frame-rate benchmark.

## Repository guide

| Path | Purpose |
| --- | --- |
| src/world.js | Terrain, vegetation, rocks, timber, texture loading, instancing |
| src/math.js | Seeded placement, river/ground functions, segment transforms |
| src/water.js | Reflected water and procedural foam shader modifications |
| src/atmosphere.js | Shafts, particles, shared atmospheric strength |
| src/audio.js | Local stereo noise synthesis, filtering, loop, gain |
| src/main.js | Camera, lighting, timer, postprocessing, controls, diagnostics |
| docs/journey-content.html | Editable narrative and equations |
| docs/journey.js and docs/journey.css | Interactive explanatory labs and styling |
| scripts/build-journey.mjs | Builds HTML with embedded math fonts, thumbnails, and source |
| scripts/check-assets.mjs and scripts/check-docs.mjs | Asset and documentation/model checks |
| scripts/provenance.mjs | SHA-256 publication manifest and verification |
| artifacts/verification.md | Original scene checks and candid limitations |
| ATTRIBUTION.md and THIRD_PARTY_NOTICES.md | Media credit, licenses, and dependency notices |

[Publication verification](artifacts/publication-verification.md) records the documentation, model, and subpath-hosting checks.

## Evidence and limits

Desktop and phone-sized browser layouts, camera movement/reset, visual pause, sound initialization, settings, texture loading, and production builds were checked. Final counts were 315 trunks, 9,523 fern fronds, 16,060 canopy sprays, and 159 rocks.

Original diagnostics were roughly 3.61 million triangles / 156 calls across scene, reflection, shadow, and postprocessing passes. This is not unique visible geometry or a portable frame-rate benchmark. Frame scheduling varied dramatically; the journey records the premature shadow-performance diagnosis and its correction.

Physical phones, Safari, Firefox, a complete camera-path realism study, and independently recorded acoustic evaluation were not verified. Water and shafts are visual approximations; foliage cards remain visible at some angles; material maps are not a calibrated PBR scan set. The scene may request Google Fonts; system fonts provide a network-free fallback. The journey embeds its mathematical fonts and scripts.

## Licensing

Source code and original explanatory documentation: **ISC**, matching the package's original license metadata. The original photo is **CC BY-SA 4.0**. As a conservative reference-based media policy, generated visual assets and scene screenshots are distributed under CC BY-SA 4.0 to the extent licensing rights are available. See [ATTRIBUTION.md](ATTRIBUTION.md); dependencies retain their own licenses.
