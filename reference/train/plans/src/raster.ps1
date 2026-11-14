param([Parameter(Mandatory=$true)][string]$Scene,[Parameter(Mandatory=$true)][string]$Output)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$doc = Get-Content -LiteralPath $Scene -Raw -Encoding UTF8 | ConvertFrom-Json
$bmp = New-Object System.Drawing.Bitmap([int]$doc.width,[int]$doc.height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::White)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$fonts = @{}
$sf = New-Object System.Drawing.StringFormat
$sf.LineAlignment = [System.Drawing.StringAlignment]::Center
$sf.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
try {
  foreach ($o in $doc.ops) {
    $pen = $null; $brush = $null
    try {
      if ($o.c -and $o.op -ne 'text') {
        $weight = if ($o.op -eq 'line') { $o.w } else { $o.lw }
        $pen = New-Object System.Drawing.Pen([System.Drawing.ColorTranslator]::FromHtml($o.c),[single]$weight)
        if ($o.dash) { $pen.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash }
      }
      if ($o.fill) { $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($o.fill)) }
      switch ($o.op) {
        'line' { $g.DrawLine($pen,[single]$o.x1,[single]$o.y1,[single]$o.x2,[single]$o.y2) }
        'rect' {
          if ($brush) { $g.FillRectangle($brush,[single]$o.x,[single]$o.y,[single]$o.w,[single]$o.h) }
          if ($pen) { $g.DrawRectangle($pen,[single]$o.x,[single]$o.y,[single]$o.w,[single]$o.h) }
        }
        'ellipse' {
          if ($brush) { $g.FillEllipse($brush,[single]$o.x,[single]$o.y,[single]$o.w,[single]$o.h) }
          if ($pen) { $g.DrawEllipse($pen,[single]$o.x,[single]$o.y,[single]$o.w,[single]$o.h) }
        }
        'text' {
          $key = "$($o.size)-$($o.bold)"
          if (-not $fonts.ContainsKey($key)) {
            $style = if ($o.bold) { [System.Drawing.FontStyle]::Bold } else { [System.Drawing.FontStyle]::Regular }
            $fonts[$key] = New-Object System.Drawing.Font($doc.font,[single]$o.size,$style,[System.Drawing.GraphicsUnit]::Pixel)
            if ($fonts[$key].Name -notmatch 'JhengHei|正黑') { throw 'Microsoft JhengHei unavailable' }
          }
          $sf.Alignment = switch ($o.align) { 'center' { [System.Drawing.StringAlignment]::Center }; 'right' { [System.Drawing.StringAlignment]::Far }; default { [System.Drawing.StringAlignment]::Near } }
          $brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml($o.c))
          $g.DrawString([string]$o.t,$fonts[$key],$brush,[single]$o.x,[single]$o.y,$sf)
        }
      }
    } finally { if ($pen) { $pen.Dispose() }; if ($brush) { $brush.Dispose() } }
  }
  $bmp.Save($Output,[System.Drawing.Imaging.ImageFormat]::Png)
} finally { foreach ($font in $fonts.Values) { $font.Dispose() }; $sf.Dispose(); $g.Dispose(); $bmp.Dispose() }
