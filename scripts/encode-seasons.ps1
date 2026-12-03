param(
  [string]$FrameDirectory = "",
  [string]$AudioFile = ""
)
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
if (-not $FrameDirectory) { $FrameDirectory = Join-Path $projectRoot "artifacts/qa/seasons/frames" }
if (-not $AudioFile) { $AudioFile = Join-Path $projectRoot "artifacts/qa/seasons/seasonal-ambience.wav" }
for ($frameIndex=0; $frameIndex -lt 960; $frameIndex++) {
  $framePath = Join-Path $FrameDirectory ("frame-{0:D6}.jpg" -f $frameIndex)
  if (-not (Test-Path -LiteralPath $framePath)) { throw "Missing frame: $framePath" }
}
if (-not (Test-Path -LiteralPath $AudioFile)) { throw "Missing audio: $AudioFile" }
Push-Location $projectRoot
try {
  & ffmpeg -hide_banner -y -framerate 24 -i (Join-Path $FrameDirectory "frame-%06d.jpg") -i $AudioFile -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,ass=scripts/seasons-titles.ass" -c:v libx264 -preset medium -crf 23 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_trc bt709 -color_primaries bt709 -bsf:v "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0" -c:a aac -b:a 160k -movflags +faststart+write_colr -t 40 public/media/forest-four-seasons.mp4
  if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed with exit code $LASTEXITCODE" }
} finally { Pop-Location }
