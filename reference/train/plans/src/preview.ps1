# 產生原始 PNG 的裁切證據與縮圖；不重新繪製任何設計內容。
param([switch]$NewOnly)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$qa = Join-Path $PSScriptRoot 'qa'
New-Item -ItemType Directory -Path $qa -Force | Out-Null
function Crop-Plan($name,$dest,$x,$y,$w,$h) {
  $img = [System.Drawing.Bitmap]::FromFile((Join-Path $root "$name.png"))
  try {
    $area = New-Object System.Drawing.Rectangle($x,$y,$w,$h)
    $crop = $img.Clone($area,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try { $crop.Save((Join-Path $qa "$dest.jpg"),[System.Drawing.Imaging.ImageFormat]::Jpeg) } finally { $crop.Dispose() }
  } finally { $img.Dispose() }
}
if (-not $NewOnly) {
Crop-Plan 'train-overview' 'overview-west' 65 215 4150 680
Crop-Plan 'train-overview' 'overview-east' 8040 215 4240 680
Crop-Plan 'patrol-route' 'patrol-west' 65 215 4150 680
Crop-Plan 'patrol-route' 'patrol-east' 8040 215 4240 680
Crop-Plan 'patrol-route' 'patrol-checks-west' 65 1000 4150 330
Crop-Plan 'patrol-route' 'patrol-checks-east' 8040 1000 4240 330
}
Crop-Plan 'train-exterior' 'exterior-west' 0 230 4215 1180
Crop-Plan 'train-exterior' 'exterior-middle' 4120 230 4150 1180
Crop-Plan 'train-exterior' 'exterior-east' 8110 230 4178 1180
# 供 README 及快速檢視使用，實際建模請開根目錄原尺寸圖。
$names = @('train-exterior','car2-library','car3-dining','car4-work','car5-mail','car6-sleeper','car7-record','car8-repair','car9-caboose')
if (-not $NewOnly) { $names = @('train-overview','car1-dome','platform-door','patrol-route') + $names }
foreach($name in $names) {
  $img = [System.Drawing.Bitmap]::FromFile((Join-Path $root "$name.png"))
  try {
    $w = 2000; $h = [int][Math]::Round($img.Height*$w/$img.Width)
    $thumb = New-Object System.Drawing.Bitmap($w,$h)
    $g = [System.Drawing.Graphics]::FromImage($thumb)
    try {
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.DrawImage($img,0,0,$w,$h)
      $thumb.Save((Join-Path $qa "$name-preview.jpg"),[System.Drawing.Imaging.ImageFormat]::Jpeg)
    } finally { $g.Dispose(); $thumb.Dispose() }
  } finally { $img.Dispose() }
}
Write-Output 'QA crops and previews saved in src/qa/'
