# Recording the video preview

The wildlife edition updates the complete 12-second film to **1920 × 1080**, retains its original camera path, and adds the shared native animals and quiet rustle synthesis. For the current reproducible capture controls and checked encoder, see [Wildlife journey](../public/DEVELOPMENT-JOURNEY-3.html) and `scripts/encode-wildlife.ps1`. The historical manual capture description below records the initial 720p version; it is not the current resolution. Current audio uses a fixed seed rather than Math.random, while cross-browser output is still not guaranteed bit-identical.

The original forest-desktop.jpg is a still screenshot. It was never a video.
The playable preview is public/media/forest-preview.mp4, shown by public/preview.html.
The hosted player is https://az9713.github.io/altja-forest-in-motion/preview.html.

## What was captured

- 288 frames at explicit times n/24 for n = 0…287.
- 1280 × 720, 24 fps, 12 seconds, a small eased camera approach.
- Each frame is rendered by the real Three.js scene, read immediately from the WebGL canvas, and encoded as JPEG at quality 0.94.
- The capture page uses ?capture=1 and stops its requestAnimationFrame loop. The export function advances water, foliage, and particles by explicit time. Background browser throttling therefore cannot slow the video clock.
- This is a rendered video preview, not a real-time performance benchmark, a photo-animation model, or a recording of the inspirational YouTube video.

## Reproduce

Start npm run dev and open /?capture=1. After window.__SCENE_READY__ becomes true,
the developer API exposes:

~~~js
window.__ALTJA__.preview.frame(frameNumber / 24); // JPEG data URL
await window.__ALTJA__.preview.audio(12); // base64 stereo PCM WAV
~~~

The frame implementation is src/preview-export.js. A browser automation client
can call frame 288 times, decode the data URLs, and save
artifacts/qa/preview-frames/frame-000000.jpg through frame-000287.jpg.
Decode the audio result to artifacts/qa/river-preview.wav.

The audio source/filter graph is shared with live playback through
createRiverSource in src/audio.js. OfflineAudioContext renders 48 kHz stereo
audio with the same eight-second buffer / seven-second loop recipe. A short
fade-out is added for the recorded clip. Random audio samples are regenerated,
so subsequent exports are distributionally equivalent rather than bit-identical.

Encode using FFmpeg:

~~~sh
ffmpeg -framerate 24 -i artifacts/qa/preview-frames/frame-%06d.jpg \
  -i artifacts/qa/river-preview.wav \
  -vf scale=in_range=pc:out_range=tv:out_color_matrix=bt709 \
  -c:v libx264 -preset medium -crf 23 -maxrate 6M -bufsize 12M \
  -pix_fmt yuv420p -color_range tv -colorspace bt709 \
  -color_trc bt709 -color_primaries bt709 \
  -c:a aac -b:a 160k -movflags +faststart -t 12 \
  public/media/forest-preview.mp4
~~~

The line continuations above are POSIX shell syntax; use one line in PowerShell.
H.264/AAC and fast-start MP4 support conventional browser playback and seeking.
Inspect the actual codec/duration with ffprobe before publishing.

## Publication

The README thumbnail links to a real HTML video player on GitHub Pages.
The live 3D scene and development journey are also served there. GitHub's JPEG
file page remains a still-image viewer. A recorded MP4 and the interactive
application are separate deliverables.

The preview is reference-derived media under the repository's CC BY-SA 4.0
media policy. Retain Margus Opp's original photo credit and identify changes.
