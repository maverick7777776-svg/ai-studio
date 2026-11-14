# PNG 與 SVG 共用指令的畫布範圍驗收；使用與 raster.ps1 相同的字型量測。
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$names = @('train-exterior','car2-library','car3-dining','car4-work','car5-mail','car6-sleeper','car7-record','car8-repair','car9-caboose')
$bmp = New-Object System.Drawing.Bitmap(1,1)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$sf = New-Object System.Drawing.StringFormat
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
$fonts = @{}
$report = @()
try {
 foreach ($name in $names) {
  $doc = Get-Content -LiteralPath (Join-Path $PSScriptRoot "rendered/$name.scene.json") -Raw -Encoding UTF8 | ConvertFrom-Json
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
    if ($lx -lt 0 -or $ty -lt 0 -or $lx+$size.Width -gt $doc.width -or $ty+$size.Height -gt $doc.height) { throw "$name text outside canvas: $($o.t)" }
   } elseif ($o.op -eq 'line') {
    if ([Math]::Min($o.x1,$o.x2) -lt 0 -or [Math]::Min($o.y1,$o.y2) -lt 0 -or [Math]::Max($o.x1,$o.x2) -gt $doc.width -or [Math]::Max($o.y1,$o.y2) -gt $doc.height) { throw "$name line outside canvas" }
   } else {
    if ($o.x -lt 0 -or $o.y -lt 0 -or $o.x+$o.w -gt $doc.width -or $o.y+$o.h -gt $doc.height) { throw "$name shape outside canvas" }
   }
  }
  $report += "PASS $name text and geometry inside canvas"
 }
 $report | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'qa/layout-check.txt') -Encoding UTF8
 $report
} finally { foreach ($f in $fonts.Values) { $f.Dispose() }; $sf.Dispose(); $g.Dispose(); $bmp.Dispose() }
