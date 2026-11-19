param([string]$In,[string]$Out,[int]$W=1672,[int]$H=941)
Add-Type -AssemblyName System.Drawing
$src=[System.Drawing.Image]::FromFile($In)
$s=[Math]::Max($W/$src.Width,$H/$src.Height)
$nw=[int][Math]::Ceiling($src.Width*$s);$nh=[int][Math]::Ceiling($src.Height*$s)
$bmp=New-Object System.Drawing.Bitmap $W,$H
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode='HighQualityBicubic';$g.SmoothingMode='HighQuality';$g.PixelOffsetMode='HighQuality'
$g.DrawImage($src,[int](($W-$nw)/2),[int](($H-$nh)/2),$nw,$nh)
$bmp.Save($Out,[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bmp.Dispose();$src.Dispose()
