param(
  [Parameter(Mandatory=$true)][ValidatePattern('^[a-z0-9-]{1,48}$')][string]$Run,
  [Parameter(Mandatory=$true)][ValidateSet('summer','seasons')][string]$Film
)
$ErrorActionPreference='Stop'
$project=Split-Path -Parent $PSScriptRoot
$folder=Join-Path $project "artifacts/qa/wildlife-capture/$Run"
$manifest=Get-Content -LiteralPath (Join-Path $folder 'manifest.json') -Raw | ConvertFrom-Json
$duration=if($Film -eq 'seasons'){40}else{12}
if($manifest.state -eq 'capturing' -or -not $manifest.completed){throw 'Capture has not completed'}
if($manifest.film -ne $Film -or $manifest.duration -ne $duration -or $manifest.fps -ne 24 -or $manifest.frames -ne $duration*24){throw 'Capture manifest does not match requested complete film'}
for($i=0;$i -lt $manifest.frames;$i++){
  if(-not(Test-Path -LiteralPath (Join-Path $folder ('frame-{0:D6}.jpg' -f $i)))){throw "Missing frame $i"}
}
$audio=Join-Path $folder 'ambience.wav'
if(-not(Test-Path -LiteralPath $audio)){throw 'Missing audio'}
$output=Join-Path $project $(if($Film -eq 'seasons'){'public/media/forest-four-seasons.mp4'}else{'public/media/forest-preview.mp4'})
$filter='scale=in_range=pc:out_range=tv:out_color_matrix=bt709'
if($Film -eq 'seasons'){$filter+=',ass=scripts/seasons-titles.ass'}
Push-Location $project
try{
  & ffmpeg -hide_banner -y -framerate 24 -i (Join-Path $folder 'frame-%06d.jpg') -i $audio -vf $filter -c:v libx264 -preset medium -crf 22 -maxrate 9M -bufsize 18M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_trc bt709 -color_primaries bt709 -bsf:v 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0' -c:a aac -b:a 160k -movflags +faststart+write_colr -t $duration $output
  if($LASTEXITCODE -ne 0){throw "FFmpeg failed: $LASTEXITCODE"}
}finally{Pop-Location}
