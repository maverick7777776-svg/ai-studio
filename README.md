# AI 虛擬工作室（ai-studio）

> 備份與資料夾對照見 [BACKUP-INDEX.md](BACKUP-INDEX.md)。

獨立的工作室專案：用角色分工去「接」各個專案。工作室**只連接**專案的 repo，不搬檔案；專案資料留在原 repo。

- 總規則：[AGENTS.md](AGENTS.md)（推 main、部署一定要 Quan 明確同意；`.claude/settings.json` 的紅線守衛會在執行前擋下）
- 目前狀態：[STATUS.md](STATUS.md)（自動產生）
- 看板：`dashboard/index.html`（單檔網頁，直接開就能看；`npm run serve` 會即時更新）
- 3D 辦公室：`dashboard/office3d.html`（萬錨島：中央主館加引航、墨工、驗圖、繪籤、漂價、契檯、心象七座館，各蹲在一塊浮岩上、用石橋相連，右下角是出霧關與錨契碼頭。名冊上每一位都有一個 Q 版小人（人數與部門讀 `dashboard/roster.js`，由 `roles/*.json` 自動產生，新增職位會自動排進部門座位）頭上掛職位名牌，會自己走路、跑跳、說話、穿錨門換館、去茶水間或觀霧花園；天色、日照、作息與季節景物都跟著台灣時間（清晨、上午、中午、下午、晚上、凌晨；春夏秋冬）自動變化。角色之間會閒聊、交件（可能被退件挨罵）、開會，老闆會巡視；點小人會打開筆記本，看他今天做了什麼、日誌和決策。聲音：看全島時播背景音樂，依時段（早上、下午、傍晚、深夜）與季節輪流換曲，共 22 首 Pixabay Music 的真人演奏器樂曲（可商用，來源與授權見 `dashboard/audio/source/SOURCES.md`；新增曲子後跑 `node tools/music/playlist.mjs` 更新清單）；單看一館時聽那館的音樂與音效，腳步聲和講話聲只聽鏡頭附近的人。右上角可以調音量並會記住；瀏覽器規定第一次點擊後才會出聲。左側館別鍵（主、引、墨、驗、繪、漂、契、心）可單看一館，自由旋轉縮放。直接雙擊開就能看；`npm run serve` 時開 `/office3d.html` 會每 15 秒讀 `/data.json`，主狀態以資料為準，小動作自己換。網址加 `?debug` 會出現狀態圖鑑等測試按鈕，`?h=19.5&m=1` 可以指定時刻與月份來預覽）

- [八層工作室與驗收報告](docs/astra63/README.md) 位於 `dashboard/yuyu-office/astra/`。首次執行 `npm ci`、`npm run build`、`npm run serve`，再點看板的「八層辦公大樓」。

## 結構

| 資料夾／檔案 | 內容 |
|---|---|
| `studio.config.json` | 四種狀態、同時開工與每日用量上限、紅線清單、執行引擎 |
| `roles/` | 一個角色一個 JSON：層級（老闆／秘書／主管／員工）、回報對象、人格（個性、語氣、決策風格）、職責、執行引擎 |
| `projects/registry.json` | 專案索引（可登記上千個） |
| `projects/<id>/project.json` | 專案設定：GitHub 位置、紅線、盤點規則、測試指令 |
| `projects/<id>/INVENTORY.md` | 盤點結果（自動產生） |
| `workflows/` | 流程：哪個角色依序做什麼 |
| `memory/` | 長期記憶、老闆同意紀錄、用量與執行帳本、角色日記（`journals/`）、提案（`proposals/`） |
| `dashboard/` | 狀態看板 |
| `references/` | 參考資料重點與借鏡 |
| `tools/` | 執行器（Node 18+，零依賴） |

## 使用

```bash
# 1. 把要接的專案 clone 到工作室旁邊（或在 studio.local.json 指定路徑）
git clone https://github.com/maverick7777776-svg/wanxiang-stock-world ../wanxiang-stock-world

# 2. 盤點（加 --with-tests 讓測試員實際跑測試）
node tools/studio.mjs run inventory wanxiang-stock-world --with-tests

# 3. 全部驗證，並自動更新 INVENTORY.md、STATUS.md、看板
npm run verify

# 其他
node tools/studio.mjs status                 # 角色狀態與今日用量
node tools/studio.mjs register my-app --name 我的專案 --github owner/repo
node tools/studio.mjs run release wanxiang-stock-world   # 守門員：沒有同意就停在「等待」
npm run serve                                # http://127.0.0.1:4321/

# 接任何項目（不需要 repo）
node tools/studio.mjs take slogan --name 想一句標語 --kind creative --brief "幫工作室想一句標語" --assignee builder
node tools/studio.mjs run task slogan --agents                    # 預設 minimal：只派負責人
node tools/studio.mjs run task slogan --agents --rigor standard   # 加主管拆解、上級審、審查員（full 再加複核）
node tools/studio.mjs take banner --name 改看板 --brief "…" --screen dashboard/index.html  # 有畫面：要截圖才算完成

# 公司生活
node tools/studio.mjs propose --role tester --title 測試先跑快的 --idea "先跑單元再跑 e2e"
node tools/studio.mjs contest --agents       # 創意大賽：每個角色自己投票、發獎
node tools/studio.mjs journal verifier       # 看核驗員的日記；journal company 看公司決策日誌
node tools/studio.mjs reviews                # 到期要回顧的決策
node tools/studio.mjs doctor                 # 工具櫃：每項免費工具有沒有裝好
node tools/studio.mjs kit secrets . --role reviewer   # 用工具櫃做事，報告進作品集（docs/TOOLKIT.md）
node tools/studio.mjs kit shot dashboard/index.html --role tester   # 畫面截圖，抓畫到視窗外的元素
```

## 怎麼加角色

在 `roles/` 新增一個 JSON，`npm run validate` 會檢查：

```json
{
  "id": "analyst", "name": "分析師", "level": "staff", "reportsTo": "manager", "engine": "claude-code",
  "persona": { "personality": "…", "tone": "…", "decisionStyle": "…" },
  "duties": ["…"], "inputs": [], "outputs": [],
  "permissions": { "approve": false, "pushMain": false, "deploy": false }
}
```

- `level`：`boss`／`secretary`／`manager`／`staff`；老闆只能有一位，回報鏈不能循環。
- `engine`：`claude-code`（建置與執行）、`codex`（美術圖）、`human`。
- AI 角色的 `pushMain`、`deploy` 一律是 `false`。

## 怎麼接新專案

1. `node tools/studio.mjs register <id> --name 名稱 --github owner/repo`
2. 在 `projects/<id>/project.json` 的 `inventory.sources` 寫狀態文件的讀法（哪個檔案、哪個標題底下的表格、哪一欄是狀態、狀態字怎麼對應到已完成／進行中／未完成）。範例見萬象股界的設定。
3. `node tools/studio.mjs run inventory <id>`

`inventory.sources` 欄位：`file`、`section`（標題開頭文字）、`idPattern`、`idColumn`／`titleColumn`／`statusColumn`（從 0 起算）、`rules`（依序比對 `pattern` → `bucket`）、`defaultBucket`、`ratio`（狀態欄是「3 / 18」這種比例）、`branchHint`（項目 id 對上未合併分支名稱就算進行中）、`emptyStatusUsesLastCell`（狀態欄空白時改看該列最後一格）。
其他：`freshness`（文件日期落後最新提交幾天就警告；`undocumentedCommits` 會把文件日期之後的提交列為「已上線但未記載」）、`policyChecks`（專案規則與總規則衝突時警告）、`tests`（測試員要跑的指令）。
