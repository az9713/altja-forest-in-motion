# M11 camera-aware sound candidate

Both default films now use the actual authored camera position/heading for
rustle attenuation and panning, sharing `src/preview-camera.js` with frame export.
Live sound already follows the interactive camera. Horizontal distance remains
an approximation; no HRTF, propagation, acoustic occlusion or room model exists.

- `camera-path-check.json`: nine times, frozen public M10 rendered matrices
  compared with the M11 observer and M11 frame path. Maximum errors are below
  3.56e-15 and1.12e-16. The field of view does not affect the listener basis.
- `audio-replacement.json`: frozen-M10 input hashes, identical before/after
  encoded video-packet hashes, and changed PCM sample/RMS/peak measurements.
  Numeric differences do not prove audibility, natural timbre or mix quality.
- `media-audit.json`: complete updated MP4 decode and format checks.
- `source/`: exact helper/frame/season audio source at WAV generation.

The local WAVs were generated with `preview.audio(12)` and `seasons.audio(40)`
on a fresh capture page. They were muxed with the M10 video using FFmpeg
`-map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 160k`, fast-start and the
original12/40-second duration. No frames were newly invented or re-encoded.

Run `node scripts/check-preview-camera.mjs` for the portable coordinate tests.
`scripts/check-movie-audio.mjs` also needs the retained M10 MP4/WAV and M11 WAV
inputs in the ignored QA folders described in its relative paths. On a new
checkout, regenerate baseline audio from M10 source commit
`aa606913827b2d4f803a9dbaab9f4b9c713b0ef9` and new audio from M11 using the
capture-page audio functions. Preserve the original M10 MP4s before replacing
sound. Browser floating-point differences can affect exact PCM hashes.

The video bitstream certificate applies to these delivered files. Custom frame
camera overrides need a corresponding custom audio observer, which is not
implemented. Perceptual audio remains U unless genuinely auditioned and scored.
