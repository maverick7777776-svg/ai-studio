# 0 元遊戲開發工具組（Windows）：一鍵安裝 Godot、Blender、LibreSprite、LMMS、Git，全部免費開源。
# 用法（PowerShell，不需要系統管理員）：
#   powershell -ExecutionPolicy Bypass -File tools\setup\install-gamedev.ps1
#   加 -WithTemplates 會再下載 Godot 匯出範本（1.3 GB，要從 Godot 匯出 .exe／網頁版才需要；也可以之後在 Godot 編輯器裡按一下下載）
# 裝到 %LOCALAPPDATA%\GameDevKit\<工具>，工具櫃（node tools\studio.mjs kit …）會自動找到。
# LMMS 用官方安裝程式靜默安裝到 C:\Program Files\LMMS（會跳一次 Windows 權限確認）；Git 用 winget 安裝。
# Poly Haven、Kenney、Bfxr 不用裝：素材直接從官網下載（工具櫃 kit polyhaven／kenney），Bfxr 用網頁版 https://www.bfxr.net/
# 版本：2026-12-27 查過的最新穩定版。要更新改下面的版本號再跑一次。
param([switch]$WithTemplates)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # 關掉進度條，下載快很多
$GodotVer = '4.8'
$BlenderSeries = '5.3'; $BlenderVer = '5.3.1'
$LibreSpriteVer = 'v1.1'
$LmmsVer = '1.2.2'
$Root = Join-Path $env:LOCALAPPDATA 'GameDevKit'
New-Item -ItemType Directory -Force -Path $Root | Out-Null
$ok = @(); $fail = @()

function Step($name, [scriptblock]$do) {
  Write-Host "== $name"
  try { & $do; $script:ok += $name } catch { Write-Host "   失敗：$($_.Exception.Message)"; $script:fail += $name }
}
function Get-Zip($url, $dest) {
  $zip = Join-Path $env:TEMP ([IO.Path]::GetRandomFileName() + '.zip')
  Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
  if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
  Expand-Archive -Path $zip -DestinationPath $dest -Force
  Remove-Item $zip
}
# 解壓後若只有一層資料夾，把內容往上搬一層，讓路徑固定成 GameDevKit\<工具>\xxx.exe
function Flatten($dir) {
  $items = Get-ChildItem $dir
  if ($items.Count -eq 1 -and $items[0].PSIsContainer) {
    Get-ChildItem $items[0].FullName | Move-Item -Destination $dir
    Remove-Item $items[0].FullName
  }
}

Step "Godot $GodotVer" {
  $d = Join-Path $Root 'godot'
  Get-Zip "https://downloads.godotengine.org/?version=$GodotVer&flavor=stable&slug=win64.exe.zip" $d
  Flatten $d
  $exe = Get-ChildItem $d -Filter 'Godot_v*_win64.exe' | Where-Object { $_.Name -notmatch 'console' } | Select-Object -First 1
  Copy-Item $exe.FullName (Join-Path $d 'godot.exe') -Force
}
if ($WithTemplates) {
  Step "Godot 匯出範本" {
    $t = Join-Path $env:APPDATA "Godot\export_templates\$GodotVer.stable"
    $tmp = Join-Path $env:TEMP 'godot-tpl'
    Get-Zip "https://downloads.godotengine.org/?version=$GodotVer&flavor=stable&slug=export_templates.tpz" $tmp
    New-Item -ItemType Directory -Force -Path $t | Out-Null
    Get-ChildItem (Join-Path $tmp 'templates') | Move-Item -Destination $t -Force
    Remove-Item -Recurse -Force $tmp
  }
}
Step "Blender $BlenderVer" {
  $d = Join-Path $Root 'blender'
  Get-Zip "https://download.blender.org/release/Blender$BlenderSeries/blender-$BlenderVer-windows-x64.zip" $d
  Flatten $d
}
Step "LibreSprite $LibreSpriteVer" {
  $d = Join-Path $Root 'libresprite'
  Get-Zip "https://github.com/LibreSprite/LibreSprite/releases/download/$LibreSpriteVer/libresprite-development-windows-x86_64.zip" $d
  Flatten $d
}
Step "LMMS $LmmsVer" {
  $exe = Join-Path $env:TEMP "lmms-$LmmsVer-win64.exe"
  Invoke-WebRequest -Uri "https://github.com/LMMS/lmms/releases/download/v$LmmsVer/lmms-$LmmsVer-win64.exe" -OutFile $exe -UseBasicParsing
  Start-Process -FilePath $exe -ArgumentList '/S' -Verb RunAs -Wait   # NSIS 靜默安裝
  Remove-Item $exe
}
Step "Git" {
  if (Get-Command git -ErrorAction SilentlyContinue) { Write-Host '   已經有 Git，略過'; return }
  winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
}

# 桌面捷徑：Godot、Blender、LibreSprite 一鍵打開
$ws = New-Object -ComObject WScript.Shell
foreach ($app in @(@('Godot', 'godot\godot.exe'), @('Blender', 'blender\blender.exe'), @('LibreSprite', 'libresprite\libresprite.exe'))) {
  $target = Join-Path $Root $app[1]
  if (Test-Path $target) {
    $lnk = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) "$($app[0]).lnk"))
    $lnk.TargetPath = $target; $lnk.Save()
  }
}

Write-Host ''
Write-Host "安裝成功：$($ok.Count) 項"; $ok | ForEach-Object { Write-Host "  ✓ $_" }
if ($fail.Count) { Write-Host "安裝失敗：$($fail.Count) 項"; $fail | ForEach-Object { Write-Host "  ✗ $_" } }
Write-Host '檢查：node tools\studio.mjs doctor'
Write-Host '試玩示範遊戲：用 Godot 打開 projects\zero-cost-game\game\project.godot，按 F5'
