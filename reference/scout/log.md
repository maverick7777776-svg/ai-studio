# 巡港日誌（每日外部成果整合）

> 每日排程照 `docs/daily-scout-prompt.md` 執行，最新的寫在最上面。
> 格式：日期 → 看過（名稱、連結、一句判斷）→ 收進來 → 只學原理 → 拒絕與原因。

<!-- 新紀錄寫在這行下面 -->

## 2026-12-14

**看過**
- itsthecsguy/ratchet（MIT，Rust）把 AGENTS.md／SKILL.md 的規則寫成可機器檢查的 `rule` 區塊，在代理執行指令前用掛勾擋下 → **只學原理**，不裝：要裝 Rust 執行檔並改 `.claude/settings.json` 掛勾，屬於改 Quan 環境，且工作室已有紅線守衛（PR #19，`tests/guard.test.mjs`）。可借的三點：
  1. 每條規則旁邊放「好例子／壞例子」，守衛的測試直接拿這兩個例子跑，規則和測試不會脫節。
  2. 被擋時回一句「為什麼」和「改用什麼」，代理能自己改正，不只是拒絕。
  3. 既有違規先記成基準線，之後只擋「新增」的違規，舊專案也能漸進採用。
  交給驗墨師、關印司評估是否套進現有守衛。

**收進來**：無
**只學原理**：ratchet（三點）
**合併**：main 測試已恢復全綠（127/127），連同 12/13 日誌一起合併


## 2026-12-13

**看過**
- itsthecsguy/ratchet（MIT）把 CLAUDE.md、AGENTS.md、SKILL.md 裡的規則變成可自動檢查的測試 → 下次細看：工作室 AGENTS.md 的紅線（不自動下單、進 main 要同意）可以照這個思路寫成檢查
- kwakseongjae/oh-my-design（MIT）500 多套設計系統 → 跟 hallmark、ui-ux-pro-max 重疊，先不收
- srizzon/git-city（AGPL-3.0）GitHub 資料變 3D 像素城市 → AGPL 不收，只當靈感
- nexu-io/opengame（Apache-2.0）Unity／Unreal 遊戲代理 → 用不到

**收進來**：無
**不合併**：main 目前 6 項測試失敗（PR #103 後名冊人數未同步），依規則測試沒過不合併


## 2026-12-12（12/09–12/11 因用量上限沒跑，今天補一次）

**看過**
- SahilK-027/Elemental-Serenity（MIT）Three.js 四季小島：雨、雪、落葉、螢火蟲、閃電 → 不收。拿來對照 `dashboard/weather.js`，雨絲隨風斜、閃電、濕地反光我們都已有，它的雨（800 條線段）比我們簡單。只記兩個原理給每日寫實升級參考：
  1. 閃電打地時加一團往外散的火花粒子，配 0.3 秒以內的輕微鏡頭晃動，比只閃白光有重量。
  2. 換季（或晴轉雨）時，天空、草地、樹葉顏色用數秒慢慢過渡，不要瞬間切換。
- Agentshire/Agentshire（MIT）→ 仍觀察
- alchaincyf/huashu-md-html（MIT）→ 仍觀察

**收進來**：無
**只學原理**：Elemental-Serenity（兩點，交給寫實升級排程挑用）
**拒絕**：無


## 2026-12-08

**看過**
- joonspk-research/generative_agents（Apache-2.0，★2.2 萬，史丹佛論文實作）→ **只學原理**：記憶三分（新近、重要、相關）、累積重要度觸發反思、一天計畫逐層拆細並隨時重排。寫成 `docs/CHARACTER-MIND.md`。程式不收（研究用、要 OpenAI 付費金鑰）
- Agentshire/Agentshire（MIT）把 AI 代理畫成 3D 小鎮 NPC → 觀察，下次看它的社交行為怎麼排
- SahilK-027/Elemental-Serenity（MIT）Three.js 四季切換、雨雪 shader → 下次評，對照餘裕之境天氣系統
- alchaincyf/huashu-md-html（MIT）→ 仍觀察
- md2wechat-skill、raptor（授權不明）→ 拒絕（同前）

**收進來**：無外部原檔
**只學原理**：Generative Agents → CHARACTER-MIND.md
**拒絕**：無新增


## 2026-12-07

**看過**
- taux-io/twse-mcp（MIT）證交所／期交所開放資料 MCP → **收資料與文件**（275 資料集目錄、休市日、授權查證），程式不收。附帶發現：工具抓的 www.twse.com.tw/rwd T86、STOCK_DAY 可能違反網站自動下載條款，記入 SOURCE.md 待評估
- alchaincyf/huashu-md-html（MIT）→ 仍在觀察
- microsoft/SkillOpt（MIT）→ 只學原理：技能文字可以用「跑評測→改寫→再評測」迭代優化，點墨師調角色提示詞時可用同樣流程（已有 promptfoo）

**收進來**：twse-mcp-catalog → vendor/twse-mcp-catalog，分給點島客、守漂哨、觀漂令、刻契人
**只學原理**：SkillOpt
**拒絕**：無


## 2026-12-06

**看過**
- Vincentwei1021/video-shotcraft（Apache-2.0，★2.5 萬）124 張鏡頭卡＋Remotion 宣傳片流程 → **只學原理**：部分卡研究自未授權商業宣傳片，且以 2D 網頁動效為主。抽 6 個節奏與情緒原則，用自己的話寫進 `docs/CAMERA-MOVES.md`
- kaomei/stickman-video-director（MIT）火柴人影片 → 不符工作室畫風，不收
- rehan-remade/universal-modder（MIT）改 PC 遊戲 → 用不到
- alchaincyf/huashu-md-html（MIT）md／html 互轉流水線 → 觀察，掌屜書記整理文件可能用到，要先確認依賴的 Pandoc 等工具
- microsoft/skills（MIT）各 SDK 技能 → 偏 Azure，用不到
- md2wechat-skill、raptor（授權不明）→ 拒絕進 repo

**收進來**：無外部原檔
**只學原理**：video-shotcraft → CAMERA-MOVES.md「進階：節奏與情緒 6 原則」
**拒絕**：md2wechat-skill、raptor（授權不明）


## 2026-12-05（補 12/03–12/05 三天，前兩次排程中斷沒跑完）

**看過**
- gamedev-skills/awesome-gamedev-agent-skills（Apache-2.0，★1.3 萬，79 技能）→ **收 6 個**（Three.js 三個、鏡頭、行為樹效用 AI、效能）
- tt-a1i/archify（Apache-2.0＋MIT 雙授權，★10 萬）想法或程式碼畫成互動圖 → 不收：repo 135 MB、整套網站與工具鏈，工作室已有 artifact-diagramming；只學它「一頁回答」的版面原理
- coreyhaines31/marketingskills（MIT）→ 先不收，與已裝 marketing 外掛、searchfit-seo 大幅重疊

**收進來**：gamedev-skills 六技能 → vendor/gamedev-skills
**只學原理**：archify
**拒絕**：無


## 2026-12-02

**看過**
- img2threejs/img2threejs（Apache-2.0，★2.2 萬）參考圖用程式重建 Three.js 模型 → **收**
- pascalorg/editor（MIT，★2.6 萬）瀏覽器 3D 建築編輯器（BIM、MCP）→ 只學原理：樓層、牆、門窗用參數描述的資料結構，日後大樓改版可借鏡；整套太大不收
- gamedev-skills/awesome-gamedev-agent-skills（Apache-2.0）79 個遊戲開發技能 → 下次評，挑 Three.js／網頁相關的
- htdt/godogen（MIT）遊戲引擎類技能 → 觀察
- lemomo-ai/lemo-opuscar（授權不明）程式做電影風格 → 拒絕進 repo，運鏡原理下次看
- microsoft/SkillOpt（MIT）自動優化技能文字 → 觀察，點墨師可能用得到
- Illyism/seo-skills（MIT）30 個 SEO 技能 → 跟已裝 searchfit-seo 重疊，先不收
- 昨天排隊的 marketingskills、archify：今天 GitHub 權限只開工作室 repo，讀不到細節，改用 clone 下次評

**收進來**：img2threejs → vendor/img2threejs，分給展圖匠、彩圖師
**只學原理**：pascalorg/editor
**拒絕**：lemo-opuscar（授權不明）


## 2026-12-01（第一次試跑）

**看過**
- Nutlope/hallmark（MIT，★6.4 萬）反 AI 感網頁設計技能 → **收**
- coreyhaines31/marketingskills（MIT，★6.4 萬）行銷技能包：CRO、文案、SEO → 下次評，先比對已裝的 marketing 外掛有無重疊
- tt-a1i/archify（Apache-2.0，★10 萬）把想法或程式碼畫成互動圖 → 下次評，可能給索典人、量步師
- Graphify-Labs/graphify（Apache-2.0，★15 萬）把 repo 變可查詢知識圖 → 觀察，工作室 repo 還不大
- affaan-m/ECC（MIT，★31 萬）代理框架效能優化（技能、記憶、安全）→ 只學原理，下次細看記憶與安全那段
- taux-io/twse-mcp（MIT）證交所開放資料 MCP；jiansoft/stock-mcp-go（MIT）唯讀台股 MCP → 觀察，金融辦公室已有 tw-stock-research；要執行外部程式需先在 Quan 電腦試
- Imbad0202/academic-research-skills（授權不明）→ 拒絕進 repo
- hesreallyhim/awesome-claude-code（授權不明）→ 只當索引用

**收進來**：hallmark → vendor/hallmark，分給展圖匠、量步師、彩圖師
**只學原理**：ECC
**拒絕**：academic-research-skills（授權不明）

