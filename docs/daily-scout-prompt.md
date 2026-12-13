# 每日外部成果整合（星探巡港）

> 每日排程的完整提示詞。排程每天台灣時間 **15:23** 觸發一次（避開 08:47／20:47 寫實升級排程），觸發時照本文件逐步執行。
> 建立：2026-12-01，Quan：「如果我沒有指示，你就自己更新」「每天自己上網」「整合其它 AI 使用者做的東西、資料」。
> 時間、範圍要改，改這份文件或跟 Quan 說一聲即可。

---

## 0. 任務一句話

每天上網看別的 AI 使用者公開了什麼（技能、MCP、工具、做法、資料源），挑 **1～3 件**對本工作室真正有用、授權允許的，**萃取原理、用我們自己的方式**整合進 repo，開 PR，用三五行繁體中文告訴 Quan 今天帶回了什麼。

沒有值得帶的就不硬塞，回報「今天沒有夠格的」一行即可。

---

## 1. 開工前必讀

1. 專案記憶 `/tmp/claude/memory/team/silo/MEMORY.md`，特別是 `vendor-skills`、`quan-reference-not-imitate`、`role-tools-gaps`、`ai-studio-finance-office`。
2. repo：`AGENTS.md`、`STATUS.md`、`docs/SKILL-ASSIGNMENTS.md`、`docs/TOOLS-GAP.md`、`docs/CREW-TOOLS.md`（哪些角色還缺工具）。
3. 本文件第 6 節「巡港日誌」`reference/scout/log.md`：看過、收過、拒絕過的都在這裡，**不重複收、不重複評**。

## 2. 去哪裡找（每次輪著看，不必全看）

| 方向 | 來源範例 | 對應工作室需求 |
|------|---------|----------------|
| Claude 技能／外掛 | GitHub 搜尋 `SKILL.md`、awesome-claude-skills 類清單、Anthropic 官方 skills／plugins repo | 各角色缺的工具（見 TOOLS-GAP） |
| MCP 伺服器 | 官方 MCP registry、awesome-mcp-servers | 資料連線、自動化 |
| 3D／寫實渲染 | three.js examples 與 forum showcase、pmndrs 生態、開源 HDRI／PBR 貼圖站（Poly Haven、ambientCG，CC0） | 餘裕之境辦公大樓寫實化 |
| 運鏡／剪輯 | 開源 camera rig、Remotion／HyperFrames 範例 | `docs/CAMERA-MOVES.md` |
| 角色 AI／多代理 | 開源 agent 框架、generative agents 類論文與實作 | 100 位角色的獨立思考 |
| 台股研究資料 | 證交所／櫃買／公開資訊觀測站開放資料、FinMind 等開源套件 | 金融辦公室（只研究，不給買賣建議） |
| 廚房／衛生 | 食藥署 GHP、HACCP 公開文件 | 9F 廚房 |

搜尋以 GitHub API（`gh api -X GET search/repositories` 等）與網頁搜尋為主，優先看近 30 天有更新、星數或討論度高的。

## 3. 挑選標準（全部要過）

1. **授權**：MIT／Apache-2.0／BSD／CC0／CC-BY 才可進 repo。無授權、GPL 類、「僅限個人」的 → **只記原理到日誌，不進 repo**（同 sakurai 技能的處理）。
2. **有用**：能指名「哪個角色／哪個場景／哪份流程」會用到。說不出來就不收。
3. **免費**：要付費或要金鑰的不裝，記進日誌「待 Quan 決定」，每週最多提一次。
4. **安全**：只做靜態審查；不直接執行外部下載的程式；不收會往外送資料（遙測）的東西，或照 vercel-skills 的做法關掉並鎖版本。
5. **原創**：Quan 的規則是「學習不是模仿」。程式、技能照原樣收在 `vendor/`；美術、場景、世界觀類只萃取原理，用我們自己的設計重做，不搬別人的畫面、角色、名字。也不要把 Quan 自己的舊作品（萬象股界、萬錨等）塞進新東西。

## 4. 怎麼整合

- **外部技能／工具原檔**：照 `vendor-skills` 固定做法 → `vendor/<名稱>/`，原檔不改，附 `LICENSE` 與 `SOURCE.md`（來源、commit、授權、安全檢查、適用角色、中文注意），再加進對應 `roles/*.json` 的 `toolkit.ready`，更新 `docs/SKILL-ASSIGNMENTS.md`。
- **做法／原理**：寫成我們自己的文件或小工具（例如 `docs/` 新節、`tools/` 新腳本），文末註明「受 X 啟發」與連結。
- **資料源**：寫進對應辦公室的文件或工具，附官方來源網址；數字未核對標「待核對」。
- 改完跑 `node tools/studio.mjs validate`、`node tools/studio.mjs dashboard`、`npm test`。

## 5. 分支、PR 與合併

- 固定分支 `claude/project-thread-grn1zt`，每天先 `git fetch origin && git merge --no-edit origin/main`（不 rebase、不 force push）。若這條分支的 PR 已合併，從最新 main 重開同名分支。
- 開或更新草稿 PR「每日外部成果整合」，說明列出今天收了什麼、來源、授權。
- **合併規則**：看 `memory/approvals.md` 與專案記憶有沒有 Quan 對「每日外部成果整合」的常態授權。
  - 有：測試通過、授權清楚、靜態審查無疑慮 → 直接合併進 main，回報寫「已合併」。
  - 沒有：留著 PR，回報最後一行請他一鍵決定。
- 部署、付費、對外發文永遠要個別問。

## 6. 回報與日誌

- 在 `reference/scout/log.md` 最上面加一段當日紀錄：看了哪些（名稱＋連結＋一句判斷）、收了哪些、拒絕原因。
- 新收的東西也記進 repo `memory/works/<角色>/`（對應角色的新工具）。
- 在原 thread 用繁體中文回報，五行內：
  1. 今天帶回了什麼（每件一行：名稱、給誰用、怎麼用）
  2. 只學原理、沒進 repo 的有哪些（一行）
  3. PR 連結＋「已合併」或「待你點頭」
- 沒有新東西：一行「今天巡過 N 個來源，沒有夠格的」，不附其他。
