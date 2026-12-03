# Altja — Four Seasons

The wildlife edition re-renders all 960 frames with the shared roe-deer adaptation and red fox, fixed foot targets, continuous coat shading and filtered rustle synthesis. The scene uses the current instanced snow caps. [Development Journey 3](../public/DEVELOPMENT-JOURNEY-3.html) documents the wildlife models and exact capture controls. Use `npm run capture` and `scripts/encode-wildlife.ps1` for the current checked export path; older descriptions below retain the first seasonal-film history.

[Watch the film](https://az9713.github.io/altja-forest-in-motion/seasons.html) · [Development journey](https://az9713.github.io/altja-forest-in-motion/DEVELOPMENT-JOURNEY-2.html)

40 seconds, 1920 × 1080, 24 fps, H.264/AAC. This second film uses one
continuous 3D scene and camera move. No scene cuts, independently generated
seasonal images, or music clips are spliced together. The original preview
remains available separately.

## Seasonal model

`src/seasons.js` supplies material shader hooks, rock snow caps, instanced
leaf litter, tumbling leaves, snow particles, lighting palettes, and sound.
`src/main.js` shares it between the live explorer and `?capture=1&seasons=1`
export pages. The original single-season preview capture remains available.

## Explore the seasons yourself

Open **Seasons** in the header to reveal four season buttons and a continuous
year slider. The menu starts closed, closes after a button choice or pointer
release on the slider, and dismisses with Escape, its close button, or a click
back into the forest. Keyboard slider adjustment keeps the menu open. This
replaced the first persistent panel after the user reported that it obscured
the scene. Atmosphere and Seasons menus do not overlap.
They change a target seasonal coordinate without changing the camera or static
world transforms. The displayed coordinate follows an exact critically damped
response with omega = 1.8 per second, solving
value'' + 2*omega*value' + omega^2*(value − target) = 0 while the target is fixed.
Position and velocity are retained when
the target changes, so reversing the slider does not reset a transition.

For displacement x = value − target, c = velocity + omega*x and elapsed time d:
value' = target + (x + c*d) exp(−omega*d),
velocity' = (velocity − omega*c*d) exp(−omega*d).
The parameter is bounded to the slider's [0,40] interval. A separate motion
clock continues snow and leaf animation while you hold a season. The Pause
control freezes visual motion; manual seasonal selection still responds.

The live sound toggle retains river synthesis, with seasonally changing gain
and filtering. The film additionally includes the synthesized wind/chirp track.
Snow caps now share one instanced geometry for live rendering. The recorded
film predates this draw-call optimization; it remains a valid fixed-camera
render of the same seasonal construction.

With S(x) = clamp(x,0,1)^2 [3 − 2 clamp(x,0,1)], define
a = S((t−6)/4), b = S((t−16)/4), c = S((t−26)/5).
The weights (1−a, a−b, b−c, c) sum to one. This yields zero endpoint
slopes and gradual four/five-second seasonal transitions. Both material and
audio parameters use these weights. Static trees, terrain, rocks, and logs
retain their transforms. Seasonal objects are created once before capture.

The camera follows the original preview's eased approach, stretched over
40 seconds, without resetting at boundaries. Existing texture detail, PBR
shading, bump relief, planar reflection, water noise, and foam remain active.
Fine world-space dithering removes deciduous foliage gradually. Snow favors
upward normals, with noisy coverage and additional raised rock caps.

One OfflineAudioContext renders the whole soundtrack. The shared river recipe
continues uninterrupted, with gradual gain/low-pass changes. Seeded filtered
wind and brief panned sine chirps provide seasonal cues. Parameter ramps join
targets at 0.125-second intervals; there is no restart at a season boundary.
The synthesized chirps are illustrative, not species recordings.

## Reproduce

Run `npm ci` and `npm run dev`. Open `/?capture=1&seasons=1` in a
WebGL 2 browser. Wait for `window.__SCENE_READY__` and the seasons API.

```js
// For each n = 0 … 959, evaluate in the same browser page:
window.__ALTJA__.seasons.frame(n / 24); // 1920×1080 JPEG data URL
// Decode and save as frame-000000.jpg … frame-000959.jpg.
await window.__ALTJA__.seasons.audio(); // base64 48 kHz stereo PCM16 WAV
```

Save frames under `artifacts/qa/seasons/frames/` and audio as
`artifacts/qa/seasons/seasonal-ambience.wav`. Capture uses explicit simulation
time and waits for completed WebGL rendering. It is not a real-time fps test.
The original captures used the CUA browser's CDP Runtime.evaluate interface.

Run the portable encoder from PowerShell:

```powershell
./scripts/encode-seasons.ps1
```

It encodes H.264 with CRF 23, a maximum rate of 8 Mbit/s and a 16 Mbit buffer,
AAC at 160 kbit/s, yuv420p, explicit BT.709 limited-range conversion/metadata,
and faststart. Fading text is defined in `scripts/seasons-titles.ass`.
The H.264 metadata filter explicitly sets the bitstream's color primaries,
transfer, matrix, and limited-range flag; command-line tags alone did not
populate every field in the first encode.
FFmpeg needs libx264, AAC and libass support; the original encoder was 7.1.1.
Georgia is selected by the encoder's installed fonts; it is not redistributed.

The poster is copied from captured frame 528 (t=22 s); it is a still,
linked to the actual movie player. Native frames and WAV are ignored temporary
files; the MP4, poster, source and verification record are retained.

## Verification and scope

`node scripts/check-seasons.mjs` checks bounded normalized weights and C1
transition boundaries. `node scripts/analyze-season-frames.mjs` records
adjacent frame differences at reduced resolution. Static textured mesh
matrices were hashed at t=0,8,18,28,39.9 in the capture browser: all matched.
FFprobe verifies 960 frames, 40 seconds, 1080p, stereo, and the delivery codecs.
See `artifacts/seasons-export.json` for the evidence and file SHA-256.

Continuous parameters and unchanged transforms establish the construction;
small frame differences support visual continuity but do not certify perfect
perception across every display. Seasonal changes are artistic extrapolations
from one reference image, not observed phenology, climate, hydrology, snowpack,
ice dynamics, or field audio. Browser/driver differences can change pixels.

The original photograph remains credited to Margus Opp. This video and poster
are adaptations under the repository's CC BY-SA 4.0 media policy; see
`ATTRIBUTION.md`. No new generated images or third-party recordings were added.
