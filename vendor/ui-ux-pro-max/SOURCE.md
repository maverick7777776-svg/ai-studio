# UI/UX Pro Max 技能包（來源說明）

- 來源：`nextlevelbuilder/ui-ux-pro-max-skill`（Next Level Builder）
- 版本：v2.15.0，commit `713eef51b04efc98d6fa565323b495f7c9c89fd4`（2026-11-02）
- 授權：MIT（見同資料夾 LICENSE），免費可用、可改。`skills/ui-styling/canvas-fonts/` 的字型是 SIL OFL，各字型授權檔附在旁邊。
- 收錄範圍：只收原 repo 的 `.claude/skills/`（7 個技能），原檔未改動，只刪掉一個測試覆蓋率暫存檔 `.coverage`。
- 刻意**沒有**收進來的：`cli/`（npm 安裝器，和技能內容重複）、`src/`（同一份資料的原始碼版）、`stack/`、`gallery/`、`preview/`、截圖與各國語言 README。

## 七個技能在做什麼

| 技能 | 用途 | 要不要錢／金鑰 |
|------|------|---------------|
| `ui-ux-pro-max`（主角） | 本機設計資料庫搜尋：79 種 UI 風格、192 組產品配色、74 組字型搭配、119 條 UX 準則、25 種圖表、22 種技術棧（含 Three.js、React、Tailwind、SwiftUI）。輸入「產品類型＋關鍵字」就產出一份完整設計系統（風格、色票、字型、間距、動效、反模式清單） | 免費，純 Python 標準庫，不連網 |
| `design-system` | 三層設計 token（primitive → semantic → component）、CSS 變數、元件規格、HTML 簡報產生與 token 檢查 | 免費 |
| `ui-styling` | shadcn/ui＋Tailwind 元件寫法、深色模式、無障礙元件；附 60 多款 OFL 字型做海報 | 免費（`shadcn_add.py` 會跑 `npx shadcn`，要在專案裡才用） |
| `brand` | 品牌語氣、視覺識別、素材管理、品牌一致性檢查 | 免費 |
| `banner-design` | 社群、廣告、網站主視覺、印刷橫幅，22 種風格 | 免費 |
| `slides` | Chart.js HTML 簡報、文案公式 | 免費 |
| `design` | 總入口：Logo、企業識別（CIP）、圖示、社群圖 | **Logo／圖示／CIP 出圖要 Gemini、Atlas Cloud 或 MuAPI 金鑰（付費），依規則暫不使用**；其餘部分免費 |

## 安全檢查結果（2026-11-03）

- 主技能 `ui-ux-pro-max/scripts/`（core.py、search.py、design_system.py）只用 Python 標準庫，不連網、不執行外部指令。唯一寫檔的地方是加了 `--persist` 才會在指定資料夾寫 `design-system/<專案>/MASTER.md`，預設不覆蓋舊檔。
- 會連網的只有 `design/scripts/logo|icon|cip/generate.py`：呼叫 Gemini、Atlas Cloud、MuAPI 的出圖 API，金鑰從環境變數或 `~/.claude/.env` 讀取，沒有金鑰就直接報錯。工作室不給金鑰，所以不會發出請求。
- `brand/scripts/sync-brand-to-tokens.cjs` 用 `execFileSync('node', …)` 呼叫同資料夾的 token 產生腳本；`slide-token-validator.py` 呼叫同資料夾的驗證器。都是固定指令、不接外部輸入拼接。
- `fetch-background.py` 只組出 Pexels 圖片網址回傳，不下載。
- SKILL.md 與參考文件沒有提示注入、外傳資料、讀取金鑰之類的指示。沒有遙測或追蹤。
- 雲端這邊的自動審查擋下「直接執行外部下載的程式」，所以這次只做靜態閱讀，沒有實跑搜尋。要實跑請在合併後由角色在專案資料夾裡執行（`python3 vendor/ui-ux-pro-max/skills/ui-ux-pro-max/scripts/search.py "<關鍵字>" --design-system`）。

## 給哪些角色用

| 角色 | 什麼時候用 |
|------|-----------|
| 描舷師（ux，體驗設計師） | 主要使用者。新專案起手先跑 `--design-system` 產出設計系統；審稿時對照 119 條 UX 準則與無障礙規則 |
| 帆面匠（frontend，前端工程師） | 實作時查技術棧準則（`--stack react`／`threejs`／`html-tailwind`）、shadcn＋Tailwind 寫法、design token |
| 紙紋師（artist，視覺設計師） | 橫幅、社群圖、品牌視覺、字型搭配；Logo AI 出圖部分要付費金鑰，暫不用，正式圖照舊走 Codex／Figma |
| 放燈人（growth，成長行銷） | 廣告與社群橫幅（banner-design）、落地頁結構與 CTA 建議（`--domain landing`） |

3D 等角辦公室那串（Three.js）也可以用 `--stack threejs` 查準則。

## 中文使用注意

- 資料庫是英文，搜尋關鍵字請用英文（例如 `fintech dashboard`、`glassmorphism`）。
- 字型建議多是西文 Google Fonts，中文介面要另外配 Noto Sans TC／思源黑體。
- 配色與風格是建議，Quan 自己的畫風（奶油白、黑、紫、圓潤）優先。
