# 技能分配表

> 2026-11-03 建立。Quan 2026-11-02 晚上在 claude.ai 帳號新增了 5 個技能，依他的指示分配：
> 交易模擬時光機進金融辦公室；自動找技能全員隨時用，並替現有職位補缺；其餘依職位分配。
> 角色的實際設定以 `roles/<id>.json` 的 `toolkit` 與 `roles/prompts/<id>.md` 的「工具箱」為準。

## 昨晚新增的 5 個技能

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| trade-timemachine | 用歷史 5 分 K 對一筆交易模擬一萬種走勢，算先停利、先停損、都沒碰到的機率 | 金融辦公室：秤島匠（估值建模師）、點島客（股票研究員）。只做內部情境研究，不對外給進出場建議（投顧法紅線） |
| auto-skill-finder | 缺技能時先找已安裝的，再找未啟用的，最後查 skills.sh | **全體 35 位**，隨時用；新增角色或辦公室時由點墨師必跑一次（AGENTS.md 第十二節） |
| video-vfx | 影片做成 9:16 星空背景＋橘色漸層大標題，10 種風格 | 彩圖師（視覺設計師，負責影片剪輯與動態圖） |
| higgsfield-video-effects | 用 Higgsfield 幫口播影片加排行榜、對比、圖表、字幕等特效 | 彩圖師；需要 Higgsfield 連接器授權，已列入她的「要 Quan 提供」 |
| save-token-quota | 選對模型、減少重複讀檔與多餘程式碼，省用量 | 引航令（控同時開工數與用量）、點墨師（角色模型選型）、大掌錨（用量預算） |

## 用 auto-skill-finder 替現有職位補的缺

先查已安裝技能（帳號技能與外掛），職位該有卻沒配的補上：

| 角色 | 補上的技能 | 補的是哪項職能 |
|---|---|---|
| 彩圖師 | hyperframes-talking-head-edit | 影片剪輯（口播剪點、字幕、配樂） |
| 聽霧師 | hyperframes-talking-head-edit | 影片配樂與響度 |
| 鑄樁匠 | receiving-code-review、verification-before-completion、testing-strategy | 收審查意見、完成前驗證、CI 測試 |
| 展圖匠 | receiving-code-review、verification-before-completion、wanxiang-scene-pwa | 同上；萬象股界 2.5D 場景與 PWA |
| 問霧人 | wanxiang-learning-engine、product-tracking-design-tracking-plan | 萬象股界學習系統；上線指標追蹤 |
| 關印司、踩霧匠、對跡師 | skill-1 | 萬象股界修改的驗收 |
| 踩霧匠 | verification-before-completion、debug | 缺陷重現與驗證 |
| 觀漂令、驗墨師 | verification-before-completion | 出稿／放行前實際核對 |
| 數漂人 | explore-data、sql-queries、validate-data | 資料探索、查詢、驗證 |
| 插旗人 | statistical-analysis、keyword-cluster | A/B 測試顯著性、關鍵字分群 |
| 題籤人 | create-content | SEO 文章 |
| 量步師 | design-critique、research-synthesis | 設計審查、研究整理 |
| 引航令 | task-management | 待辦追蹤 |
| 秤契師 | close-management | 每月結帳 |
| 遠鏡客 | synthesize-research | 研究整理 |
| 繪界師、點屜師 | documentation | ADR、文件清冊 |
| 掌屜書記、刻契人、關口守、說契使 | docs | 可分享、可留言的文件 |

## 已安裝技能補不到、查 skills.sh 的結果（未安裝，要 Quan 同意）

| 缺口 | 推薦 | 安裝數／來源 | 判斷 |
|---|---|---|---|
| 刻契人：合約審閱 | `anthropics/knowledge-work-plugins@review-contract` | 3.8K／Anthropic 官方 | **2026-11-03 Quan 同意，已安裝**到 `~/.claude/skills/review-contract`，寫進刻契人 `toolkit.ready`（裝前看過 SKILL.md：純說明文字，沒有腳本） |
| 關口守：客服 | `googleworkspace/cli@persona-customer-support` | 30.4K／Google Workspace | 偏 Google Workspace 操作，跟目前客服職能不太合，暫不推薦 |
| 刻契人：法遵 | 搜尋結果安裝數都在 400 以下、來源不明 | — | 不推薦 |

安裝指令（已執行）：`npx -y skills@1.7.6 add anthropics/knowledge-work-plugins --skill review-contract -a claude-code -g`

## 2026-11-03 新增：上下分割紙紋海報

Quan 看到網路上一組海報版型覺得不錯，交代參考（原圖是他人作品，只借鏡版型）。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| split-paper-poster（`skills/design/split-paper-poster/`） | 3:4 直式，上半原圖、下半米白紙紋，主體去背跳出模糊橫框、底部淡入紙面，角落英文詩句；附生圖提示詞範本與本機組圖程式 `tools/poster/split_paper_poster.py` | 彩圖師（出圖）、插旗人（社群貼文）；Codex 額度 11/4 17:48 恢復前用本機組圖、Figma 或 inkscape |

## 2026-11-03 新增：工具櫃（studio kit）

已裝的免費開源工具包成 10 個一行指令，分給 18 位角色，見 [TOOLKIT.md](TOOLKIT.md)。

## 2026-11-24 新增：tarot 塔羅（vendor/tarot）

Quan 給了 `daman-ovo-0404/tarot-skill`。MIT 授權，已放進 repo；靜態審查無網路、遙測、子程序（細節與已知落差見 `vendor/tarot/SOURCE.md`）。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| tarot | 用 `draw.py` 抽牌（附 seed 與時段因子可重現），把牌面當「提問鏡子」做自我觀察與創意啟發；6 種牌陣 | 問霧人（需求訪談、回顧時逼出更好的問題）、彩圖師（靈感、世界觀、角色象徵） |

判斷：不新增專屬角色。塔羅不是工作室的營運職能，是兩個現有職位的思考工具；另開角色會跟問霧人的「三問破霧」重疊。紅線：只做自我觀察與創意，不預測股價、不給買賣建議，漂價廳角色不使用；安全轉介改用台灣專線（1925／1995／1980），原技能的大陸熱線不適用。

## 2026-12-01 新增：hallmark 反 AI 感版面（vendor/hallmark）

每日外部成果整合帶回的第一件：`Nutlope/hallmark`，MIT 授權，GitHub 約 6.4 萬星。靜態審查無遙測；生圖腳本要付費金鑰（不用），安裝腳本會寫 `~/.claude`（不跑），細節見 `vendor/hallmark/SOURCE.md`。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| hallmark | 21 種版面骨架、30 多套主題，出版前抽籤決定構圖避免每頁長一樣；`sloplint.mjs` 截圖掃出 AI 慣用版面毛病（紫色漸層、萬用三欄卡片、空洞標語） | 展圖匠（網頁、面板交件前檢查）、量步師（版面骨架）、彩圖師（字型配色參考） |

判斷：跟 ui-ux-pro-max 互補。ui-ux-pro-max 管設計系統與技術棧準則，hallmark 管「看起來像不像 AI 做的」與版面多樣性。只用原理，配色仍照 Quan 的審美。

## 2026-12-02 新增：img2threejs 參考圖轉 Three.js（vendor/img2threejs）

每日外部成果整合帶回：`img2threejs/img2threejs`，Apache-2.0，GitHub 約 2.2 萬星。forge 腳本只用 Python 標準庫、無網路；安裝器不跑，影像辨識整合沒收（細節見 `vendor/img2threejs/SOURCE.md`）。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| img2threejs | 參考圖裡的物體用純程式重建成 Three.js 模型：讀圖→規格→產生程式→截圖並排比對自我修正→（需要時）加骨架 | 展圖匠（照核准 2D 原畫重建大樓道具）、彩圖師（2D 原畫附細節清單） |

判斷：直接補 Quan「先 2D 再 3D、3D 要跟 2D 一樣」的流程缺口。只重建工作室自己核准的原創圖。

## 2026-12-05 新增：gamedev-skills 精選六技能（vendor/gamedev-skills）

每日外部成果整合帶回：`gamedev-skills/awesome-gamedev-agent-skills`（Apache-2.0）79 個技能挑 6 個，全是 Markdown、無程式。

| 技能 | 分給誰 |
|---|---|
| threejs-scene-setup、threejs-materials-lighting、threejs-gltf-loading | 展圖匠（餘裕之境大樓寫實升級） |
| camera-systems | 展圖匠、映霧師（配 CAMERA-MOVES 運鏡） |
| ai-behavior-trees-utility-ai | 點墨師、展圖匠（角色依性格權重自己選行動，不寫死） |
| performance-optimization | 展圖匠、試機匠（手機分級畫質，不降質） |

## 2026-12-03 新增：Claude 外掛大全 42 項

Quan 傳來 42 項外掛清單，逐項查證後收進 6 個（superpowers、impeccable、taste-skill、emil-design-eng、humanizer、caveman），其餘已有、免費加進安裝腳本、要金鑰或暫不裝，完整表格與分配見 [PLUGIN-42.md](PLUGIN-42.md)。

## 2026-12-07 新增：證交所／期交所開放資料目錄（vendor/twse-mcp-catalog）

每日外部成果整合帶回：`taux-io/twse-mcp`（MIT），只收資料目錄、休市日與授權查證文件，不收伺服器程式。分給點島客、守漂哨、觀漂令、刻契人。附帶發現：工具裡部分證交所網站端點可能不在自動下載豁免內，記在 SOURCE.md 待評估。

## 2026-12-14 新增：機制四步講解（skills/ai-server/mechanism-explain）

老闆 21:23 交代，學 learn.invest 貼文的講解方法（只學方法）。講任何機制都照「零件 → 動作 → 改變了什麼 → 下一個卡點」；哪一步講不具體就標「還沒懂」並開查證單，不硬講。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| mechanism-explain（`skills/ai-server/mechanism-explain/`） | AI 伺服器 14 集各站、電力四站的研究卡顯示「機制四步」，缺步驟一鍵開查證單；2F 四方會議 A 建模附四步、C 稽核多一條「四步齊全」 | 引覽客（tour-guide，各站導覽）、巡脈人（facility，電力站）、秤島匠（fin-model，四方會議 A 建模） |

## 2026-12-27 新增：大型專案重構與效能優化（skills/engineering/deep-refactor）

Quan 要求「大型專案開發與深度效能重構做成 skill 並進行排程」。12/27 再加上 UI/UX（「排程加上UI/UX」）。同一天又補上 3D 幾何／遮擋／比例／空間排列與自動拍圖檢查、前端網頁與互動設計、找現成技能與 GitHub 專案。六條線：跨檔案修補與架構升級、載入與演算法效能、數據與回測系統、3D 建模空間與超長文本分析、前端網頁與互動、找現成的。附六支不用安裝的工具：依賴圖、新舊版比速度、量網頁、檢查介面、檢查 3D 場景、找技能和專案。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| deep-refactor（`skills/engineering/deep-refactor/`） | 先量基準、訂數字目標，改完用同一把尺再量；排程每週日 03:11 接續一輪 | 鑄樁匠（builder，重構與除錯）、疾風測（perf-tester，量測與驗收）、繪界師（architect，依賴圖與分層）、描舷師（ux，介面與操作）、展圖匠（frontend，前端、3D 場景與互動） |

12/29 Quan 再列一整份項目，要求全部進排程、全面自行檢查、大的慢慢仔細。技能加上八個主題，每項的檢查方法和通過標準在 [`references/全面檢查表.md`](../skills/engineering/deep-refactor/references/全面檢查表.md)：看得清、好操作、光與材質、立體空間、會動的、聽的和說的、程式、資料與文字。每週日一個主題，八輪走完再從頭。3D 和動畫的項目直接用下面 anim-3d-verify 的 92 項。

## 2026-12-28 新增：3D 動畫驗證清單（skills/design/anim-3d-verify）

Quan 給了 Threads 上 mr_blackbear 分享的 92 項標題（原文沒有附技能檔），要求「安裝好、自行檢修」。檢查方法和通過標準是我們自己寫的，附兩支工具：把會動的網頁一格一格拍下來、量閃爍／閃光安全／空白格／鏡頭長度／亮暗／音量。

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| anim-3d-verify（`skills/design/anim-3d-verify/`） | 3D 動畫、3D 網頁場景、AI 影片交件前逐項自檢自修 | 映霧師（video）、彩圖師（artist）、掌光人（lighting-artist，光影）、踩霧匠（tester，量測與驗收） |
