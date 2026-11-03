# claude-mem 安裝步驟（Quan 的 Windows 電腦）

claude-mem 讓 Claude Code 在新對話裡記得上次做過的事。它裝在**電腦上**，不是 repo 技能；雲端網頁版用不到。審查結果見 `vendor/claude-mem/SOURCE.md`。

## 安裝前要知道的三件事

1. **會多吃 Claude 額度**：背景有個觀察員用你的 Claude 方案整理摘要。
2. **會常駐一個背景程式**（本機 worker＋網頁檢視器 http://localhost:37777）。
3. **匿名遙測預設開**，下面的腳本會幫你關掉。

## 方法一：跑腳本（建議）

在 `C:\Users\Youqu\ai-studio` 開 PowerShell：

```powershell
git pull
powershell -ExecutionPolicy Bypass -File tools\setup\install-claude-mem.ps1
```

跑完後關掉並重開終端機或 VS Code。

## 方法二：手動三行

```powershell
$env:DO_NOT_TRACK = '1'
npx -y claude-mem@15.9.0 install --ide claude-code --provider claude
npx -y claude-mem@15.9.0 telemetry disable
```

## 裝完確認

```powershell
npx claude-mem@15.9.0 doctor     # 全部打勾就是好了
npx claude-mem@15.9.0 status     # worker 有在跑
```

開一個新的 Claude Code 對話，做點事，再開第二個對話，問「上次做了什麼」，應該答得出來。

## 建議設定（`%USERPROFILE%\.claude-mem\settings.json`）

```json
{
  "CLAUDE_MEM_MODE": "code--zh",
  "CLAUDE_MEM_EXCLUDED_PROJECTS": "*ai-studio-agents*"
}
```

- `code--zh`：摘要用中文寫（內建只有簡體，Claude 讀得懂即可）。
- 排除清單：跑角色任務的資料夾不要記，避免角色記憶混在一起（工作室規定角色記憶不得共用）。

## 敏感內容

對話中用 `<private>…</private>` 包住的內容不會被存。金鑰、密碼不要貼進對話。

## 移除

```powershell
npx claude-mem@15.9.0 uninstall
```

資料庫在 `%USERPROFILE%\.claude-mem\`，要連記憶一起刪就把這個資料夾刪掉。
