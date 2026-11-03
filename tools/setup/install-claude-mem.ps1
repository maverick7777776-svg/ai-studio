# 在 Quan 的 Windows 電腦上安裝 claude-mem（Claude Code 跨對話記憶外掛）
# 用法：在 PowerShell 執行
#   powershell -ExecutionPolicy Bypass -File tools\setup\install-claude-mem.ps1
# 說明與審查結果：vendor/claude-mem/SOURCE.md、docs/CLAUDE-MEM.md
#
# 這支腳本的選擇：
#   - 固定版本 15.9.0（已審查過的版本），不追最新版
#   - --provider claude：用你自己的 Claude 方案做摘要，不需要 cmem.ai 帳號、不跳登入
#   - --ide claude-code：只裝給 Claude Code
#   - 安裝完立刻關掉匿名遙測

$ErrorActionPreference = 'Stop'
$Version = '15.9.0'

Write-Host '== 檢查 Node.js（需要 20 以上）'
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { throw '找不到 Node.js，請先到 https://nodejs.org 安裝 LTS 版再重跑。' }
$major = [int]((node -v).TrimStart('v').Split('.')[0])
if ($major -lt 20) { throw "Node.js 版本太舊（$(node -v)），需要 20 以上。" }
Write-Host "   Node $(node -v) OK"

Write-Host '== 檢查 Claude Code'
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
  Write-Warning '找不到 claude 指令。claude-mem 是 Claude Code 外掛，請確認 Claude Code 已安裝。'
}

# 安裝期間就不送遙測
$env:DO_NOT_TRACK = '1'
$env:CLAUDE_MEM_ONLINE_OPTIN = 'false'

Write-Host "== 安裝 claude-mem $Version"
npx -y "claude-mem@$Version" install --ide claude-code --provider claude
if ($LASTEXITCODE -ne 0) { throw "安裝失敗（exit $LASTEXITCODE）。可試 npx claude-mem@$Version doctor" }

Write-Host '== 關閉匿名遙測'
npx -y "claude-mem@$Version" telemetry disable

Write-Host '== 健康檢查'
npx -y "claude-mem@$Version" doctor

Write-Host ''
Write-Host '完成。請「關掉並重開」終端機或 IDE，讓 Claude Code 讀到新的 PATH。'
Write-Host '記憶檢視器：http://localhost:37777'
Write-Host "要移除：npx claude-mem@$Version uninstall"
