# Video preview verification

The JPEG remains a still screenshot. A new rendered preview contains 288 frames at 24 fps, 1280 × 720, with 12-second H.264 video and stereo AAC audio at 48 kHz. FFprobe counted all 288 frames. The MP4 uses fast-start metadata and BT.709 limited-range color.

Local browser playback was observed with duration 12, currentTime 5.690538, paused false, readyState 4, and video dimensions 1280 × 720. The player has explicit video controls and a user-gesture play-with-sound button. This checks decoding and playback state; it is not an independent acoustic-quality assessment.

Frame capture uses explicit simulation times in src/preview-export.js, not background frame scheduling. Audio is rendered through the same createRiverSource factory used by the live scene. Encoding details and file hash are in preview-export.json. The video is a rendered appearance preview, not a sustained-frame-rate benchmark.
