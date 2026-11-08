# 畫師自己動工一次（在 Quan 的 Windows 電腦上跑）：組出彩圖師的人格＋今天的靈感種子，交給 Codex 自己決定畫什麼、出圖、交進待審作品集。
# 用法（在 ai-studio 資料夾）：
#   powershell -ExecutionPolicy Bypass -File tools\atelier\inspire.ps1             # 現在就讓畫師動工一次
#   powershell -ExecutionPolicy Bypass -File tools\atelier\inspire.ps1 -Install    # 排進工作排程器：每天 -At 之後 3 小時內隨機一個時間自己動工（Quan 2026-11-08 同意）
#   powershell -ExecutionPolicy Bypass -File tools\atelier\inspire.ps1 -Uninstall  # 取消排程
# Codex 只在 ai-studio 資料夾內可寫（workspace-write 沙箱）；只動 memory/works/<畫師>/atelier/、作品集與日記，不 git push、不動 main。
# 每天上限看 studio.config.json 的 atelier.dailyMax（Codex 用 Quan 的 ChatGPT Plus，額度有限）。
param([switch]$Install, [switch]$Uninstall, [string]$At = '14:00')
$ErrorActionPreference = 'Stop'
$TaskName = 'AI工作室-畫師自己動工'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location $Root

if ($Uninstall) { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false; Write-Host "已取消排程 $TaskName"; exit 0 }
if ($Install) {
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`"" -WorkingDirectory $Root
  $trigger = New-ScheduledTaskTrigger -Daily -At $At -RandomDelay (New-TimeSpan -Hours 3)
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 40)
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description '彩圖師有靈感就用 Codex 出圖，畫好放進待審作品集等 Quan 看（每天上限見 studio.config.json atelier.dailyMax）' -Force | Out-Null
  Write-Host "已排程 $TaskName：每天 $At 之後隨機時間。取消：加 -Uninstall"
  exit 0
}

if (-not (Get-Command codex -ErrorAction SilentlyContinue)) { Write-Error '找不到 codex，先裝 Codex CLI 並用 ChatGPT 登入'; exit 1 }
$prompt = & node tools/studio.mjs atelier prompt 2>&1
if ($LASTEXITCODE -eq 3) { Write-Host "今天不畫了：$prompt"; exit 0 }
if ($LASTEXITCODE -ne 0) { Write-Error "組提示詞失敗：$prompt"; exit 1 }

($prompt -join "`n") | codex exec --sandbox workspace-write -C $Root -
& node tools/studio.mjs atelier gallery | Out-Null
Write-Host '畫好了的話，打開 dashboard\atelier.html 看看。'
