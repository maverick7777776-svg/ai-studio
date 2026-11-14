param()
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$qa = Join-Path $PSScriptRoot 'qa'
New-Item -ItemType Directory -Path $qa -Force | Out-Null
$report = [System.Collections.Generic.List[string]]::new()
foreach ($file in Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'rendered') -Filter '*.scene.json') {
  $scene = Get-Content -LiteralPath $file.FullName -Encoding UTF8 -Raw | ConvertFrom-Json
  $plan = Get-Content -LiteralPath (Join-Path $root ($scene.file+'.json')) -Encoding UTF8 -Raw | ConvertFrom-Json
  $img = [System.Drawing.Bitmap]::FromFile((Join-Path $root ($scene.file + '.png')))
  $bmp = New-Object System.Drawing.Bitmap(1800,([int][Math]::Round($img.Height*1800/$img.Width)))
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $measure = [System.Drawing.Graphics]::FromImage($img)
  $sf = New-Object System.Drawing.StringFormat
  $sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
  $fonts = @{}
  try {
    foreach ($o in $scene.ops) {
      if ($o.op -ne 'text') { continue }
      $key = "$($o.size)-$($o.bold)"
      if (-not $fonts.ContainsKey($key)) {
        $style = if ($o.bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
        $fonts[$key] = New-Object System.Drawing.Font($scene.font,([single]$o.size),$style,([System.Drawing.GraphicsUnit]::Pixel))
      }
      $size = $measure.MeasureString([string]$o.t,$fonts[$key],[int]::MaxValue,$sf)
      $left = switch ($o.align) { 'center' { $o.x-$size.Width/2 }; 'right' { $o.x-$size.Width }; default { $o.x } }
      if ($left -lt 0 -or ($left+$size.Width) -gt $scene.width -or ($o.y-$size.Height/2) -lt 0 -or ($o.y+$size.Height/2) -gt $scene.height) { throw "Text outside canvas: $($scene.file) / $($o.t)" }
      $room = $plan.物件 | Where-Object { $_.id -eq $o.object -and $_.類型 -eq '房間' }
      if ($room -and ($o.t -eq $room.名稱 -or $o.t -eq "$($room.面積) m²")) {
        $scale = $plan.製圖.每公尺像素
        $rx = 160+$room.x*$scale; $ry = 320+($plan.範圍.深-$room.y-$room.深)*$scale
        if ($left -lt $rx -or ($left+$size.Width) -gt ($rx+$room.寬*$scale) -or ($o.y-$size.Height/2) -lt $ry -or ($o.y+$size.Height/2) -gt ($ry+$room.深*$scale)) { throw "Room annotation outside room: $($scene.file) / $($o.t)" }
      }
    }
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($img,0,0,$bmp.Width,$bmp.Height)
    $bmp.Save((Join-Path $qa ($scene.file+'-preview.jpg')),[System.Drawing.Imaging.ImageFormat]::Jpeg)
    $report.Add("PASS $($scene.file): all text within canvas; room names and areas within rooms; preview saved")
  } finally { foreach ($font in $fonts.Values) { $font.Dispose() }; $sf.Dispose(); $measure.Dispose(); $g.Dispose(); $bmp.Dispose(); $img.Dispose() }
}
$report.Add('Generated at '+[DateTimeOffset]::Now.ToString('o'))
$report | Set-Content -LiteralPath (Join-Path $qa 'layout-check.txt') -Encoding UTF8
$report
