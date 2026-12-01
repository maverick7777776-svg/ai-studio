# hallmark 設計技能（來源說明）

- 來源：`Nutlope/hallmark`（Hallmark contributors），2026-12-01 每日外部成果整合帶回
- 版本：commit `04977e15f3dfd6ee4b74c887dac3eb52665d6c92`（2026-11-11），外掛版本 2.0.0
- 授權：MIT（見同資料夾 LICENSE），免費可用、可改
- 收錄範圍：只收 `skills/hallmark/`（SKILL.md、references/、scripts/、主題示意圖），原檔未改動；repo 的 .github、外掛清單沒收。約 7 MB，其中 5 MB 是主題示意圖。
- 用途：做網頁、落地頁、面板時，避免「一看就是 AI 做的」版面。內含 21 種版面骨架、30 多套主題（字型、配色、質感）、出手前的抽籤式構圖（避免每頁長一樣），以及 `sloplint.mjs` 檢查器：掃出 AI 慣用的版面毛病（紫色漸層、千篇一律的三欄卡片、空洞的標語等），截圖逐條給 FAIL／REFLEX。

## 靜態安全審查（2026-12-01）

- 沒有遙測、沒有開機自動連線。
- 會連網的只有兩處，且都要人手動下指令才跑：
  - `scripts/imagegen.mjs`：呼叫 Together AI 生圖，**要付費金鑰 `TOGETHER_API_KEY`，工作室不用**（沒設金鑰就不會跑）。
  - `scripts/theme.mjs photos --save`：只從 Wikimedia Commons 下載公有授權照片。
- `scripts/install.mjs`、`scripts/install-hook.mjs` 會寫進 `~/.claude/skills` 與 `settings.json`（裝全域掛勾）。**不要執行**；要裝到 Quan 電腦須先經他同意。
- `sloplint-render.mjs`、`capture.mjs` 會叫起本機 Chrome／Chromium 截圖（雲端環境已內建 Chromium）。

## 給哪些角色用

| 角色 | 什麼時候用 |
|------|-----------|
| 展圖匠（frontend） | 做網頁、面板、預覽頁時照骨架與主題出版，交件前跑 `node vendor/hallmark/skills/hallmark/scripts/sloplint.mjs <檔案> --render` |
| 量步師（ux） | 版面與資訊架構，從 21 種骨架挑合用的，不套萬用三欄卡片 |
| 彩圖師（artist） | 海報、橫幅的字型與配色搭配參考 |

## 中文與工作室注意

- 主題字型多是西文字體，中文頁面要配 Noto Sans TC／Noto Serif TC 等，字距與行高以中文排版為準。
- 主題與骨架只當「原理」用：Quan 的規則是學習不是模仿，配色與質感仍以餘裕之境與 Quan 的審美為主，不整套照搬別人的主題。
- 3D 場景（餘裕之境大樓）不適用本技能，那是 `docs/YUYU-FRAMEWORK.md` 的範圍。
