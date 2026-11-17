# ASCII source for Windows PowerShell; JSON itself is read as UTF-8.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$name = 'car1-dome-v2'
$doc = Get-Content -LiteralPath (Join-Path $PSScriptRoot "rendered/$name.scene.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$bmp = New-Object System.Drawing.Bitmap(1,1)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$sf = New-Object System.Drawing.StringFormat
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
$fonts = @{}
try {
  foreach ($o in $doc.ops) {
    if ($o.op -eq 'text') {
      $key = "$($o.size)-$($o.bold)"
      if (-not $fonts.ContainsKey($key)) {
        $style = if ($o.bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
        $fonts[$key] = New-Object System.Drawing.Font($doc.font,[single]$o.size,$style,[System.Drawing.GraphicsUnit]::Pixel)
      }
      $size = $g.MeasureString([string]$o.t,$fonts[$key],100000,$sf)
      $lx = switch ($o.align) { 'center' { $o.x-$size.Width/2 }; 'right' { $o.x-$size.Width }; default { $o.x } }
      $ty = $o.y-$size.Height/2
      if ($lx -lt 0 -or $ty -lt 0 -or $lx+$size.Width -gt $doc.width -or $ty+$size.Height -gt $doc.height) { throw "Text outside canvas: $($o.t)" }
    } elseif ($o.op -eq 'line') {
      if ([Math]::Min($o.x1,$o.x2) -lt 0 -or [Math]::Min($o.y1,$o.y2) -lt 0 -or [Math]::Max($o.x1,$o.x2) -gt $doc.width -or [Math]::Max($o.y1,$o.y2) -gt $doc.height) { throw 'Line outside canvas' }
    } else {
      if ($o.x -lt 0 -or $o.y -lt 0 -or $o.x+$o.w -gt $doc.width -or $o.y+$o.h -gt $doc.height) { throw 'Shape outside canvas' }
    }
  }
} finally { foreach ($f in $fonts.Values) { $f.Dispose() }; $sf.Dispose(); $g.Dispose(); $bmp.Dispose() }
$src = [System.Drawing.Image]::FromFile((Join-Path $PSScriptRoot "../$name.png"))
$preview = New-Object System.Drawing.Bitmap(2160,1068)
$pg = [System.Drawing.Graphics]::FromImage($preview)
try {
  $pg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $pg.DrawImage($src,0,0,2160,1068)
  $preview.Save((Join-Path $PSScriptRoot "qa/$name-preview.jpg"),[System.Drawing.Imaging.ImageFormat]::Jpeg)
} finally { $pg.Dispose(); $preview.Dispose(); $src.Dispose() }
$result = 'PASS car1-dome-v2 text and geometry inside canvas; PNG preview saved'
$result | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'qa/car1-dome-v2-layout-check.txt') -Encoding UTF8
$result
