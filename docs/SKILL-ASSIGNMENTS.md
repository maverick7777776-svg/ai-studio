# 技能分配表

> 2026-11-03 建立。Quan 2026-11-02 晚上在 claude.ai 帳號新增了 5 個技能，依他的指示分配：
> 交易模擬時光機進金融辦公室；自動找技能全員隨時用，並替現有職位補缺；其餘依職位分配。
> 角色的實際設定以 `roles/<id>.json` 的 `toolkit` 與 `roles/prompts/<id>.md` 的「工具箱」為準。

## 昨晚新增的 5 個技能

| 技能 | 做什麼 | 分給誰 |
|---|---|---|
| trade-timemachine | 用歷史 5 分 K 對一筆交易模擬一萬種走勢，算先停利、先停損、都沒碰到的機率 | 金融辦公室：度量匠（估值建模師）、點星客（股票研究員）。只做內部情境研究，不對外給進出場建議（投顧法紅線） |
| auto-skill-finder | 缺技能時先找已安裝的，再找未啟用的，最後查 skills.sh | **全體 27 位**，隨時用；新增角色或辦公室時由點靈師必跑一次（AGENTS.md 第十二節） |
| video-vfx | 影片做成 9:16 星空背景＋橘色漸層大標題，10 種風格 | 紙紋師（視覺設計師，負責影片剪輯與動態圖） |
| higgsfield-video-effects | 用 Higgsfield 幫口播影片加排行榜、對比、圖表、字幕等特效 | 紙紋師；需要 Higgsfield 連接器授權，已列入她的「要 Quan 提供」 |
| save-token-quota | 選對模型、減少重複讀檔與多餘程式碼，省用量 | 排舟令官（控同時開工數與用量）、點靈師（角色模型選型）、城舵公（用量預算） |

## 用 auto-skill-finder 替現有職位補的缺

先查已安裝技能（帳號技能與外掛），職位該有卻沒配的補上：

| 角色 | 補上的技能 | 補的是哪項職能 |
|---|---|---|
| 紙紋師 | hyperframes-talking-head-edit | 影片剪輯（口播剪點、字幕、配樂） |
| 潮音師 | hyperframes-talking-head-edit | 影片配樂與響度 |
| 龍骨匠 | receiving-code-review、verification-before-completion、testing-strategy | 收審查意見、完成前驗證、CI 測試 |
| 帆面匠 | receiving-code-review、verification-before-completion、wanxiang-scene-pwa | 同上；萬象股界 2.5D 場景與 PWA |
| 問舟人 | wanxiang-learning-engine、product-tracking-design-tracking-plan | 萬象股界學習系統；上線指標追蹤 |
| 千渠閘印師、試水匠、照艙鏡師 | skill-1 | 萬象股界修改的驗收 |
| 試水匠 | verification-before-completion、debug | 缺陷重現與驗證 |
| 觀潮令、驗木師 | verification-before-completion | 出稿／放行前實際核對 |
| 數浪人 | explore-data、sql-queries、validate-data | 資料探索、查詢、驗證 |
| 放燈人 | statistical-analysis、keyword-cluster | A/B 測試顯著性、關鍵字分群 |
| 吟籤人 | create-content | SEO 文章 |
| 描舷師 | design-critique、research-synthesis | 設計審查、研究整理 |
| 排舟令官 | task-management | 待辦追蹤 |
| 秤銀師 | close-management | 每月結帳 |
| 遠望塔哨 | synthesize-research | 研究整理 |
| 渠圖師、點艙師 | documentation | ADR、文件清冊 |
| 掌燈書記、契紋師、渡口守、迎港使 | docs | 可分享、可留言的文件 |

## 已安裝技能補不到、查 skills.sh 的結果（未安裝，要 Quan 同意）

| 缺口 | 推薦 | 安裝數／來源 | 判斷 |
|---|---|---|---|
| 契紋師：合約審閱 | `anthropics/knowledge-work-plugins@review-contract` | 3.8K／Anthropic 官方 | **2026-11-03 Quan 同意，已安裝**到 `~/.claude/skills/review-contract`，寫進契紋師 `toolkit.ready`（裝前看過 SKILL.md：純說明文字，沒有腳本） |
| 渡口守：客服 | `googleworkspace/cli@persona-customer-support` | 30.4K／Google Workspace | 偏 Google Workspace 操作，跟目前客服職能不太合，暫不推薦 |
| 契紋師：法遵 | 搜尋結果安裝數都在 400 以下、來源不明 | — | 不推薦 |

安裝指令（已執行）：`npx -y skills@1.7.6 add anthropics/knowledge-work-plugins --skill review-contract -a claude-code -g`
