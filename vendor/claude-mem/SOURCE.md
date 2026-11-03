# claude-mem（跨工作階段記憶外掛）來源與審查說明

- 來源：`thedotmack/claude-mem`（作者 Alex Newman）
- 審查版本：v15.9.0，commit `02584c4ac9d92fea45adf5c61e22c546b5738621`（2026-11-02）
- 授權：Apache License 2.0（見同資料夾 LICENSE、NOTICE），免費可用
- 本資料夾**只放說明與授權**，不放程式碼。原專案約 82 MB、是要裝在電腦上的 Claude Code 外掛，放進 repo 沒有用處。

## 它是什麼

Claude Code 的「記憶外掛」。每次對話時，它用掛鉤（hooks）記下 Claude 做了什麼（讀了哪些檔、改了什麼、跑了什麼指令），另外請一個 AI「觀察員」把這些整理成摘要，存進電腦上的 SQLite 資料庫。下次開新對話時，自動把相關摘要塞回給 Claude，所以 Claude 會「記得」上次做到哪裡。

另外附：
- 4 個 MCP 搜尋工具（search、timeline、get_observations 等），讓 Claude 自己查舊記憶
- 本機網頁檢視器（http://localhost:37777）可以瀏覽記憶
- 約 30 個附帶技能（mem-search、make-plan、handoff、standup 等）

## 安全與隱私審查結果

| 項目 | 結果 |
|------|------|
| 資料存在哪 | 預設存在自己電腦 `~/.claude-mem/`（SQLite＋Chroma 向量庫），不上雲 |
| 雲端同步 | 預設**關閉**（`CLAUDE_MEM_CLOUD_SYNC_HUB_URL` 為空） |
| 帳號登入 | 互動安裝時會**邀請**登入 cmem.ai（30 天免費試用、之後付費）。用 `--provider claude` 安裝就**不需要帳號**、不會跳登入 |
| 匿名遙測 | **預設開啟**（回傳用量統計，非對話內容）。建議關掉：`npx claude-mem telemetry disable` 或設環境變數 `DO_NOT_TRACK=1` |
| 額度消耗 | 觀察員用 Quan 自己的 Claude 方案在背景做摘要，**會多吃 Claude 用量額度** |
| 背景程式 | 會常駐一個本機 worker（Bun）與網頁檢視器；需要 Node.js 20 以上，會自動裝 Bun 與 uv |
| 敏感內容 | 用 `<private>…</private>` 包起來的內容不會被存 |
| 安裝方式 | `npx` 直接從 npm 下載執行，等於信任作者的發布版本。建議固定版本號安裝 |

結論：開源、授權乾淨、資料預設留在本機，**可以用**；要注意的是遙測預設開、會多吃額度、會常駐背景程式。

## 和工作室規則的衝突（重要）

工作室規定每個角色有**自己的記憶**，不得共用、也不讀別人的記憶（見 `AGENTS.md`）。claude-mem 是「依資料夾」記憶：在同一個資料夾（例如 `C:\Users\Youqu\ai-studio`）開的所有 Claude Code 對話，會共用同一份記憶。如果用同一個資料夾輪流扮演不同角色，記憶會混在一起。

處理方式：
1. claude-mem 只當 **Quan 個人**在電腦上用 Claude Code 的記憶，不當角色記憶。角色記憶照舊走 `memory/roles/<id>.md`。
2. 跑 `studio --agents` 這類角色任務的資料夾，加進排除清單：在 `~/.claude-mem/settings.json` 設 `"CLAUDE_MEM_EXCLUDED_PROJECTS": "*ai-studio-agents*"`（依實際路徑調整）。

## 雲端（claude.ai 網頁版）能不能用

不適合。雲端每次都是新的臨時機器，資料庫跟著機器一起消失，背景 worker 也留不住。雲端的記憶繼續用專案記憶。claude-mem 只裝在 Quan 的 Windows 電腦上。

## 安裝

見 `tools/setup/install-claude-mem.ps1`（Windows PowerShell），步驟說明在 `docs/CLAUDE-MEM.md`。
