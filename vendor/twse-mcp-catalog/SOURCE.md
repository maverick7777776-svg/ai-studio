# 證交所／期交所開放資料目錄與授權查證（來源說明）

- 來源：`taux-io/twse-mcp`（taux.io），2026-12-07 每日外部成果整合帶回
- 版本：commit `3cf5d47d8e0b77b84813dc12122bcbd9c215d03f`（2026-12-04）
- 授權：MIT（見同資料夾 LICENSE）。目錄內容整理自證交所 OpenAPI swagger 與期交所 data.gov.tw 資料集說明。
- 收錄範圍：**只收資料與文件，不收程式**（原 repo 是部署在 Cloudflare 的 MCP 伺服器，我們不跑）。原檔未改動。
  - `catalog.generated.json`：275 個資料集（證交所 143、期交所 132），每個有中文名稱、說明、分類、欄位
  - `holidays.generated.json`：2026 年休市日
  - `docs/licensing-twse-web.md`、`docs/licensing-taifex.md`：作者查證「哪些證交所／期交所端點可以自動抓取」的紀錄

## 給誰用

| 角色 | 怎麼用 |
|------|-------|
| 點島客（fin-research） | 找資料時先查目錄：有沒有現成的開放資料集、欄位叫什麼 |
| 守漂哨（fin-watch） | 休市日判斷、盤後資料集清單 |
| 觀漂令（fin-chief） | 出稿前核對資料來源是不是「可合法自動取得」的那一類 |
| 刻契人（legal） | 資料使用條款的法遵依據 |

## ⚠️ 重要發現：我們有工具在抓可能不被允許自動下載的端點

作者 2026-10-21 查證證交所網站使用條款的結論（**我今天想直接打開條款頁核對，頁面需要瀏覽器執行才看得到，沒能獨立確認，標「待核對」**）：

- 證交所網站條款預設**禁止用程式自動下載網站資料**，唯一豁免是「已授權政府資料開放平臺（data.gov.tw）」的資料。
- `openapi.twse.com.tw` 與 `www.tpex.org.tw/openapi` 在豁免內，可以用。
- `www.twse.com.tw/rwd/...` 的 `T86`（三大法人）、`BFI82U`、`STOCK_DAY`（個股按月日成交）**不在豁免內**；`BWIBBU_d` 在。能打開、能回 CSV 不代表被允許。

工作室目前用到的 `www.twse.com.tw/rwd` 端點（2026-12-07 掃 repo）：

| 端點 | 用在 | 作者結論 |
|---|---|---|
| `fund/T86` 三大法人 | `tools/finance/desk.mjs`、`levels.mjs`、`fund-screen.py` | 不在豁免內 |
| `afterTrading/STOCK_DAY` | `desk.mjs`、`levels.mjs` | 不在豁免內 |
| `marginTrading/MI_MARGN` 融資融券 | `desk.mjs`、`levels.mjs` | 作者沒查，待核對 |
| `exRight/TWT49U` 除權息 | `levels.mjs` | 作者沒查，待核對 |
| `afterTrading/MI_INDEX` | `trading-room.mjs` | 作者沒查，待核對 |

替代做法（作者建議）：每天從 OpenAPI 抓「最新一日」自己累積成歷史（例如 `STOCK_DAY_ALL`、`BWIBBU_ALL`），不回頭抓網站的歷史查詢。

**這次不改金融工具**（那是漂價廳的工作，而且要 Quan 決定是否改走累積法）。只先記錄，交給觀漂令與刻契人評估。
