# vercel-labs/skills（技能安裝工具）來源說明

- 來源：Vercel 官方 `vercel-labs/skills`（npm 套件名 `skills`）
- 版本：commit `7a5e920bead4b1039a6d6df5d7e1163b7b09423a`（2026-11-03），npm `skills@1.7.6`
- 授權：MIT（見同資料夾 LICENSE），免費可用、可改
- 收進來的：`find-skills/SKILL.md`（官方附的唯一一個技能，教 AI 幫人找技能、驗品質、再安裝），原文未改動
- 沒收進來的：CLI 原始碼本身。它是 Node 指令工具，用 `npx skills@1.7.6 …` 直接跑最省事，不需要放進 repo。

## 它是什麼

一個「技能套件管理員」，像 npm 之於程式套件。指令：

| 指令 | 用途 |
| --- | --- |
| `npx skills find <關鍵字>` | 到 skills.sh 搜尋技能 |
| `npx skills add <owner/repo> --list` | 先列出某 repo 有哪些技能，不安裝 |
| `npx skills add <owner/repo> --skill <名稱> -a claude-code` | 安裝指定技能到 Claude Code |
| `npx skills list` / `check` / `update` / `remove` | 列出、檢查更新、更新、移除 |
| `npx skills init <名稱>` | 產生新技能範本 |

支援 Claude Code、Codex、Cursor 等 79 種 AI 工具；Claude Code 裝在 `.claude/skills/`（專案）或 `~/.claude/skills/`（全域，加 `-g`），Codex 裝在 `~/.agents/skills/`。

## 安全檢視（2026-11-03）

- 沒有 postinstall 之類的安裝時自動執行腳本；執行期依賴只有 `tar`、`yaml` 兩個常見套件。
- 會連線的地方：GitHub（下載技能）、skills.sh（搜尋、技能快取下載、遙測、安全評分查詢）。
- **遙測預設開啟**：安裝、搜尋時會把來源 repo、技能名、使用的 AI 工具名送到 skills.sh（官方說只送公開 repo 的資訊）。工作室規定一律加 `DISABLE_TELEMETRY=1` 關掉。關掉後也不會查 skills.sh 的安全評分，所以技能內容要自己看。
- 若電腦設了 `GITHUB_TOKEN`／`GH_TOKEN`，只會送到 GitHub API，不會送到 skills.sh。私有 repo 會透過 `gh` 指令登入狀態下載。
- `skills use --agent` 會直接啟動 AI 工具並把技能內容當提示詞餵進去，等於讓陌生內容直接驅動 AI，工作室不用這個指令。
- 結論：工具本身可信（Vercel 官方、MIT、程式碼乾淨）。**風險在它裝進來的技能**：技能就是給 AI 的指令，裝之前一定要先 `--list` 看清楚、讀過 SKILL.md 和附帶腳本。

## 工作室使用規則

1. 一律關遙測：`DISABLE_TELEMETRY=1`（Windows PowerShell：`$env:DISABLE_TELEMETRY="1"`）。
2. 鎖版本：用 `npx skills@1.7.6`，要升級時先重新檢視再改版號。
3. 先列再裝：`add … --list` 看清楚 → 讀 SKILL.md → 再用 `--skill <名稱>` 只裝需要的，不用 `--all`。
4. 來源偏好官方（anthropics、vercel-labs、microsoft 等），安裝數少、星數少的先不裝。
5. 免費就自己裝；技能要求付費服務、帳號或金鑰的，照工作室規矩問 Quan。
6. 不用 `skills use --agent`。

電腦安裝步驟見 `docs/SKILLS-CLI.md`。
