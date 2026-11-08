# 畫師自己動工一次（在 Quan 的 Windows 電腦上跑）：組出彩圖師的人格＋今天的靈感種子，交給 Codex 自己決定畫什麼、出圖、交進待審作品集。
# 用法（在 ai-studio 資料夾）：powershell -ExecutionPolicy Bypass -File tools\atelier\inspire.ps1
# Codex 只在 ai-studio 資料夾內可寫（workspace-write 沙箱）；只動 memory/works/<畫師>/atelier/、作品集與日記，不 git push、不動 main。
# 每天上限看 studio.config.json 的 atelier.dailyMax（Codex 用 Quan 的 ChatGPT Plus，額度有限）。
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location $Root

if (-not (Get-Command codex -ErrorAction SilentlyContinue)) { Write-Error '找不到 codex，先裝 Codex CLI 並用 ChatGPT 登入'; exit 1 }
$prompt = & node tools/studio.mjs atelier prompt 2>&1
if ($LASTEXITCODE -eq 3) { Write-Host "今天不畫了：$prompt"; exit 0 }
if ($LASTEXITCODE -ne 0) { Write-Error "組提示詞失敗：$prompt"; exit 1 }

($prompt -join "`n") | codex exec --sandbox workspace-write -C $Root -
& node tools/studio.mjs atelier gallery | Out-Null
Write-Host '畫好了的話，打開 dashboard\atelier.html 看看。'
