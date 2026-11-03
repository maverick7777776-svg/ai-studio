# 在 Quan 的電腦裝 skills 技能安裝工具（Windows）

來源與安全檢視見 `vendor/vercel-skills/SOURCE.md`。工具不用「安裝」，用 `npx` 每次直接執行即可。

## 前提

- Node.js 22.20 以上（Quan 電腦目前是 Node 24，已符合）。確認：`node --version`

## 步驟（PowerShell）

```powershell
# 1. 關閉遙測（永久設定，之後開新視窗都生效）
setx DISABLE_TELEMETRY 1
$env:DISABLE_TELEMETRY = "1"      # 讓目前這個視窗也立刻生效

# 2. 確認工具能跑
npx -y skills@1.7.6 --help

# 3. 把工作室的 find-skills 技能裝進 Claude Code（全域）
cd C:\Users\Youqu\ai-studio
git pull
npx -y skills@1.7.6 add .\vendor\vercel-skills --skill find-skills -a claude-code -g --copy -y

# 4. 看裝了什麼
npx -y skills@1.7.6 list -g
```

說明：

- `--copy`：Windows 建立捷徑（symlink）常需要系統管理員或開發人員模式，用複製比較穩。
- `-g`：裝到 `C:\Users\Youqu\.claude\skills\`，所有專案都能用。若只想給 ai-studio 用，拿掉 `-g`，會裝到 `ai-studio\.claude\skills\`。
- 也要給 Codex 用的話，把 `-a claude-code` 改成 `-a claude-code codex`。

## 之後裝其他技能

```powershell
npx -y skills@1.7.6 find 關鍵字                          # 搜尋
npx -y skills@1.7.6 add anthropics/skills --list          # 先看有哪些
npx -y skills@1.7.6 add anthropics/skills --skill pdf -a claude-code -g --copy
```

裝之前先讀過那個技能的 SKILL.md；有附腳本的也要看。

## 移除

```powershell
npx -y skills@1.7.6 remove find-skills -g
```
