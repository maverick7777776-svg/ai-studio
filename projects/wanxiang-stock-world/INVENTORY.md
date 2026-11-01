# 萬象股界・盤點結果

> 這份文件由 `node tools/studio.mjs inventory` 自動產生，請勿手改；要改規則請改 `project.json`。

- 盤點時間：2026-11-02 00:14（台北）
- 專案 repo：`maverick7777776-svg/wanxiang-stock-world`（只讀連接，未複製檔案）
- 基準提交：`4a7639f`（2026-11-01）簡版公司卡：自動出題（答案由官方數字算出）與金融業說明，補單元與 e2e 測試
- 分支比對方式：local-git
- 結果：**已完成 63**・**進行中 59**・**未完成 10**

## 測試員：測試結果

| 項目 | 結果 | 細節 | 耗時 |
|---|---|---|---|
| 單元測試（vitest） | 通過 | 555/555 通過 | 36s |
| 狀態文件一致性 | 通過 | exit 0 | 2s |

## 各角色的獨立意見

每個角色各自判斷，異議原文保留，不由主管改寫。

| 角色 | 意見 | 判斷方式 | 理由 |
|---|---|---|---|
| 盤點員 | **異議** | 獨立工作階段 | FEATURE_STATUS.md 未記載 2026-10-22 後的 33 項已進 main 提交，A22 測試數字停在 2026-10-20；R2–R8 僅因無同名分支列為未完成，但 e4e3463（每日管線＋簡版公司卡）與 4a7639f（自動出題）疑似已部分完成 R4/R5/R6；A14「真實資料仍未啟用」與 e4e3463 已進 main 矛盾，需確認是否為公開版鎖定；r1-save-data 最後提交主旨與 main 的 9cb2bf9 相同，6 個未合併提交可能是重複，R1 依據偏弱；4b243bd 主旨為「待 Quan 看過截圖再推」卻已在 main，無法在此確認 approvals.md 是否有同意紀錄，交守門員核對 |
| 核驗員 | **異議** | 獨立工作階段 | FEATURE_STATUS（10-22）與 ISSUE_AND_GAP_REGISTER（10-12）落後最新提交（11-01），其間新增的課程、專欄、練習場、官方資料管線與公司小島圖都未反映，以提交紀錄為準；專案 AGENTS.md 與 FEATURE_STATUS 的常態推送授權，等於允許不經同意部署；總規則較嚴，應以總規則為準，建議老闆修正專案文件，之後每次推 main 都須重新同意；claude/a-architecture、claude/official-data-simple-cards、island-bg 皆 ahead 0，daily-1101 與最新提交同一點，可列刪除候選，但刪除須老闆明確同意；r1-save-data 有 6 個未合併提交、落後 main 25 個，且可能與已合併的 island-bg 重複，也可能涉及存檔格式，合併或刪除前須先確認存檔鍵相容性 |
| 測試員 | 同意 | 獨立工作階段 | pnpm test：555 項全過、0 失敗，exit 0，耗時 36 秒；pnpm status:check：exit 0，耗時 2 秒；本次未含 e2e，也不能替代老闆對推 main／部署的明確同意 |

## 核驗員：發現的問題

- 【高】docs/handover/FEATURE_STATUS.md 最後更新 2026-10-22，比最新提交（2026-11-01）落後 11 天，內容可能不是現況
- 【高】docs/handover/ISSUE_AND_GAP_REGISTER.md 最後更新 2026-10-12，比最新提交（2026-11-01）落後 21 天，內容可能不是現況
- 【高】專案 AGENTS.md 允許小幅更新直接推 main（＝部署），比工作室總規則寬鬆；工作室執行時以總規則為準（推 main／部署須老闆明確同意）。
- 【高】FEATURE_STATUS 記載 2026-10-14 的常態推送授權；工作室總規則要求每次推 main 都要重新同意。
- 【低】分支 claude/a-architecture 沒有 main 以外的提交（已合併或空分支），可考慮刪除（刪除需老闆同意）
- 【低】分支 claude/official-data-simple-cards 沒有 main 以外的提交（已合併或空分支），可考慮刪除（刪除需老闆同意）
- 【低】分支 daily-1101 沒有 main 以外的提交（已合併或空分支），可考慮刪除（刪除需老闆同意）
- 【低】分支 island-bg 沒有 main 以外的提交（已合併或空分支），可考慮刪除（刪除需老闆同意）
- 【中】分支 r1-save-data 有 6 個未合併提交，但落後 main 25 個，合併前需要先更新

## 已完成（63）

### A 架構子系統

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| A01 專案核心 | 完成：路由表 src/app/routes.tsx（30 個畫面）、/game/<id> 深層連結、返回鍵關閉畫面、每個畫面的錯誤邊界、建置目標與版本號；功能旗標註冊表 src/app/flags.ts：遊戲公開、真實資料、外部 AI 三項鎖定為 Quan 決定（公開版一律關閉、本機不可覆寫），其餘功能可在本機關閉測試 | `docs/handover/FEATURE_STATUS.md` |
| A02 臺灣全產業資料架構 | 完成：domain/industry 分類版本、市場、群組、概念與跨產業主題；36 類（上市 33／上櫃 30）、4 主題、13 概念登錄並驗證；索引頁改由登錄表產生；分類變更遷移：官方改名、合併、拆分或廢止時登錄變更紀錄（舊 id 永不重用，檢查循環與斷鏈），玩家存檔裡的興趣選擇載入時自動移到新分類，找不到的保留在存 | `docs/handover/FEATURE_STATUS.md` |
| A06 教學與互動引擎 | 完成：情境說明、配對、數字、排序、滑桿四種題型共用評分、逐項回饋、錯因與學習紀錄；滑桿題的結果由公式註冊表計算；通用題型元件讓研究委託可混用題型（a-milestone-12、14）；v0.8 新手旅程三題與數學學院三題已改由引擎評分，保留原獎勵與紀錄 id，並能認出常見錯誤（漏乘 100、分子分母顛倒、把成本加上去等 | `docs/handover/FEATURE_STATUS.md` |
| A07 學習科學與進度 | 完成：學習事件紀錄（對錯、原始輸入、錯因）、熟練度只由證據計算；首次興趣問卷（只問一次、可略過、設定可改，興趣與能力分開）；學習紀錄與複習分成兩個入口，答錯也看得到（a-milestone-05）；懶人包「收藏／加入複習」真的排進複習清單（BUG-03 修正，a-milestone-07）；間隔重複排程：每題依答對的不 | `docs/handover/FEATURE_STATUS.md` |
| A20 玩家存檔 | 完成：Save v2（新鍵 wanxiang-save-v2）、v1 自動遷移且永不改寫、結構驗證與內容參照分離、orphaned／extensions、備份環（匯入／重設／每日前快照）、回滾匯出 toLegacyV1；設定頁列出本機自動備份（時間、原因、XP），可還原任一份，還原前先把目前進度再備份一次（a-mile | `docs/handover/FEATURE_STATUS.md` |

### 美術包（Codex 交付 → Claude 整合）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| ART-P01 星尾貓正式角色包 | 已接入（src/content/art/companion.ts、src/components/Cat.tsx） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P02 食品小街產業城鎮 | 已驗收並接入（2026-10-12）：Claude 核對檔案、檢查碼、熱區（無重疊、全在圖內、橫式皆 ≥240 px）與畫面無文字／角色；接入食品小街頁，手機自動用直式版 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P03 研究小屋正式場景 | 已驗收並整合（2026-10-13）；另三種世界房間 room-forest／room-holo／room-hybrid 於 2026-10-13 下午驗收並接入（依 save.world 切換，ART_ROOMS-P01c_v3_20261013） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P04 世界樹 | 已驗收並整合（2026-10-13） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P05 BBU 拆解設備包 | 併入 P08 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P06 介面圖示與收藏小物包（38 個） | 已接入（src/components/GameIcon.tsx；選單、家具、城鎮、學習入口、回饋；收藏小物待收藏書櫃改版） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P07 萬象世界地圖 | 已驗收並整合（2026-10-13，橫直兩版） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P08 課程教具插圖包（飲料店、BBU、港口、銀行） | 已接入（src/components/lessonArt/，SVG 分層、固定 ID，可點部件） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P09 潮汐港口城鎮 | 已驗收並整合（2026-10-13，橫式）；直式版已於 2026-10-13 下午驗收並接入（ART_P09-P11_P01b-C_v3_20261013，7 熱區皆 ≥150 px） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P10 銀行研究所城鎮 | 已驗收並整合（2026-10-13，橫式）；直式版已於 2026-10-13 下午驗收並接入（ART_P09-P11_P01b-C_v3_20261013，7 熱區皆 ≥150 px） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P11 備援電力工坊城鎮 | 已驗收並整合（2026-10-13，橫式）；直式版已於 2026-10-13 下午驗收並接入（ART_P09-P11_P01b-C_v3_20261013，7 熱區皆 ≥150 px） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P07v2 世界地圖更新版（7 座開放島＋3 座霧島，橫＋直） | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14b 生技研究園城鎮（生技醫療，橫＋直） | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13b 虛構藥研公司主視覺 il-bio-house（晨光藥研） | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P07v3 世界地圖第三版（10 座開放島＋3 座霧島，橫＋直） | 已驗收並整合（2026-10-14）；地圖上汽車、綠能兩座島先畫好但不可點，等 B 批城鎮 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14c 電子零組件城鎮（橫＋直）＋微塵電子公司圖 | 已驗收並整合（2026-10-14）；地圖上汽車、綠能兩座島先畫好但不可點，等 B 批城鎮 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14d 汽車城鎮（橫＋直）＋綠能城鎮（橫＋直）＋鐵砧鋼廠公司圖 | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13e 五張虛構公司主視覺（車廠、綠能、航運、信用社、電池工坊） | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P03d 研究小屋黃昏版（4 張）＋複習橫幅 | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P03n 研究小屋夜晚版（4 張）＋收藏橫幅 | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P01f 每日任務、連續學習、小測驗、學習手帳、設定橫幅（5 張） | 已驗收並整合（2026-10-14） | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14f 化學材料坊、織染工坊、營建水泥工地城鎮（各橫＋直） | 已整合 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13f 清流化材、織雲紡織公司主視覺 | 已整合 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P07v4 世界地圖第四版（16 座島，橫＋直） | 已整合 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14i 通信訊號塔、觀光海灣、貿易商街城鎮（各橫＋直） | 已整合 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13g 訊橋通信、晴港旅宿、街角百貨、築安營造公司主視覺 | 已整合 | `docs/art/CODEX_ART_BACKLOG.md` |

### 已上線但狀態文件未記載（2026-10-22 之後）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| 簡版公司卡：自動出題（答案由官方數字算出）與金融業說明，補單元與 e2e 測試 | 2026-11-01 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `4a7639f` |
| 讀圖練習場：損壞的紀錄（負數、小數種子、答對多於答題）退回空紀錄，補測試 | 2026-11-01 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `0dc81d6` |
| 讀圖練習場第一期：模擬 K 線四種題型（K 棒、爆量、均線交叉、布林寬窄），學過卡片才解鎖，成績存獨立紀錄 | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `6535246` |
| 真實資料：官方開放資料每日更新管線＋全台公司簡版卡（2,363 家，五個問題版） | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `e4e3463` |
| 介面：淡色說明字加深到對比 4.5 以上，9–10px 小字放大到 12px | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `59c156f` |
| 百科：新增第 47 課 NPO 與 CPO：光怎麼靠近晶片（I11–I18，25 題；只教怎麼讀、不預測、不含個股判斷） | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `4ff9a4e` |
| 百科第 46 課 CFET 改為對應 V9 十張圖：卡片、題目、懶人包重寫，十張圖作為卡片圖 | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `9826b24` |
| 百科：新增第 46 課 2027 半導體百大科技革命第 09 項 CFET（I01–I10，31 題；只教怎麼讀、不預測） | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `dac8b52` |
| 公司小島：接入八家 GPT 圖（島圖、封面、徽章、前三個房間圖），共 8 家 × 6 張轉 webp | 2026-10-31 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `7b2a84b` |
| 音效：答錯有輕柔低音、升級有上行四音（皆程式合成，不用外部檔案），百科與看圖練習答題接上 | 2026-10-30 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `c38fa7b` |
| 看圖練習場：用電腦產生的示意走勢練讀圖（紅綠棒、均線、成交量、實體比例），答案由數字算出，不預測不建議 | 2026-10-30 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `1147ed0` |
| 新手 7 天路線：左側選單第一項，每天一課直接開啟百科對應課程（不新增存檔欄位） | 2026-10-30 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `30c0eea` |
| 專欄：左側新分頁，首批兩篇精華（N2P 技術路線、AI 伺服器成本比例怎麼讀） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `20afbdb` |
| 百科：卡片文字支援粗體與條列（原本 156 張卡直接露出 ** 符號、換行被吃掉） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `8e08085` |
| 百科：新增第 45 課 布林通道（T40–T49，41 題；只教怎麼算、怎麼讀，不預測） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `2825ce0` |
| 測試：36 個產業各顯示自己的背景圖 | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `513e2d2` |
| 島嶼頁：36 個產業各自的 GPT 背景圖（1600×900 webp，共約 6MB），加暗幕讓字清楚；沒圖時回到程式調色 | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `d0afdba` |
| 島嶼頁：每個產業的天空色調不同（暫用程式調色，等 GPT 背景圖） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `9cb2bf9` |
| 島嶼頁：拿掉程式畫的漂浮島與光芒（背景改由 GPT 繪製） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `7f0c1a2` |
| 島嶼頁背景：遠方漂浮島群與夕陽光芒；封面框各自顏色的懸停發光 | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `b23648f` |
| 島嶼封面：今國光名字避開橢圓窗邊緣 | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `41ade8e` |
| 島嶼封面：八家公司各一款依產業設計的框（晶圓圓頂、時鐘、多層玻璃、電路板、鏡片、屋頂、貨架、管線） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `52e268a` |
| 島嶼封面：拱門窗金框（程式繪製，玻璃圓頂徽章座與金色點線） | 2026-10-28 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `5f113cc` |
| 測試：懶人包課數 35 → 36（新增 K 線課） | 2026-10-27 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `14f2197` |
| 百科：新增第 44 課 K 線十六種長相（T32–T39，36 題；只教讀圖、不預測） | 2026-10-27 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `59066cc` |
| 島嶼頁：黃昏天空、金邊封面卡與玻璃側欄（待 Quan 看過截圖再推） | 2026-10-26 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `4b243bd` |
| 島嶼 page: full screen with 返回, every official industry on a scrollable rail, 細產業 shelves with company covers; 敬請期待 behind the mentor | 2026-10-25 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `9a8bc29` |
| Rooms for 台表科/台積電/廣達/今國光/南亞科 with bins/line/stack layouts and number exercises | 2026-10-25 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `95c5373` |
| 友達光電小島：面板層次工坊、展示≠量產分級站、數字偵探三個房間（光電業第 4–6 階） | 2026-10-25 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `9a67787` |
| 友達光電（2409）12 張公司卡匯入（第 43 課、第 22 層、O01–O12） | 2026-10-24 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `4a16be5` |
| 測試：公司卡一律標「只有整理」、含日期與不構成建議 | 2026-10-23 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `f8cb5a0` |
| 百科：匯入南亞科（2408）公司卡 12 張與 36 題 | 2026-10-22 已進 main，docs/handover/FEATURE_STATUS.md 尚未記載 | `04fcff8` |

## 進行中（59）

### A 架構子系統

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| A03 供應鏈圖譜 | 大致完成：14 種關係、4 級可信度、時間有效期、上下游與路徑查詢；4 張教學圖（全部標「教學假設」，不含公司）；待補：已核實的公司節點（需真實來源，B 階段） | `docs/handover/FEATURE_STATUS.md` |
| A04 每產業 18 階引擎 | 大致完成：18 階名稱固定、每類與每主題一條課綱、發布檢查與進度計算；階段解鎖規則（先備階完成才開，先備錯誤會被測試擋下）；城鎮頁列出各階課程、學習目標與鎖定原因；食品第 2 階「從茶園到杯子」可玩（a-milestone-12）；食品第 6 階「月增與年增」可玩（選對比較對象、年增率、反推基期、年增率滑桿；月營收是教 | `docs/handover/FEATURE_STATUS.md` |
| A05 世界與地圖 | 大致完成：世界資料（區域、城鎮、建築、旅行路線）與驗證；世界地圖由資料產生；食品小街城鎮頁（18 階進度、建築、產業鏈、路線）；BUG-01 修正：完成新手旅程後進食品小街不再重設，重看需明確按鈕（a-milestone-03）；潮汐港口、銀行研究所、備援電力工坊也有自己的城鎮頁（18 階進度、建築、研究委託、相鄰城鎮 | `docs/handover/FEATURE_STATUS.md` |
| A08 任務系統 | 大致完成：獎勵帳本；每日題目每天換數字（BUG-05）；徽章顯示剩餘題數（BUG-10）；5／10／20 分鐘單一入口（UX-02）；任務定義註冊表（路由、獎勵 key、XP、先備任務，有驗證），每日任務頁推薦「可以接著做」（a-milestone-09）；待補：週任務與長期任務（B 內容） | `docs/handover/FEATURE_STATUS.md` |
| A09 玩家成長 | 大致完成：成就與天賦是宣告式資料；成就頁顯示達成方式，共 21 個；天賦輪替與 7 天冷卻有測試保證並在畫面說明（a-milestone-08）；待補：第二階段數量（B 內容） | `docs/handover/FEATURE_STATUS.md` |
| A10 文明升階 | 大致完成：六類解鎖插槽、世界模板、混血規則；Lv.10 六槽齊全，Lv.20～90 標為規劃中且不可有內容；升階畫面改讀內容資料（世界、混合規則、六個解鎖項目），之後新增一階只需補內容（a-milestone-19）；待補：Lv.20～90 內容（B） | `docs/handover/FEATURE_STATUS.md` |
| A11 角色與 AI 導師 | 大致完成：學習夥伴可改名（驗證、可改回），所有對話跟著新名字；本機規則式導師（輪替台詞、提醒複習、附動畫 cue），外部 AI 導師槽位已宣告但停用；待補：cue 接上正式角色包；星尾角色故事（Quan 2026-10-13 正式設定）已原文放入設定頁，導師台詞語氣改為陪伴觀察、提問、實驗，不當給答案的魔法師 | `docs/handover/FEATURE_STATUS.md` |
| A12 金融數學 | 大致完成：公式註冊表 6 群 33 條（已可計算 29 條）、公式表；數學學院百分比、EPS、本益比改由註冊表計算，並有一致性測試確認課程、公式表與公司圖鑑的數字一致（a-milestone-13）；待補：9 條規劃中公式開課（新增三條皆已有課程）（B 內容） | `docs/handover/FEATURE_STATUS.md` |
| A13 公司基本面 360 | 大致完成：公司模型新增價值鏈、資料來源紀錄與比較提示；公司圖鑑四個分頁全部讀資料檔，每句標示【事實／假設／判斷／風險】，同一頁面可直接套用真實公司（a-milestone-13）；待補：真實公司需一手來源（B 階段） | `docs/handover/FEATURE_STATUS.md` |
| A14 真實資料來源 | 大致完成：資料來源接口（原創 Mock 啟用、官方來源槽位「待批准」停用）、資料信封含時間與授權、驗證；真實資料仍未啟用 | `docs/handover/FEATURE_STATUS.md` |
| A15 知識圖鑑與懶人包 | 大致完成：知識卡模型、公式卡索引、收藏書籤排入複習（BUG-03）；可搜尋詞彙表 36 個名詞，可用中文或英文縮寫（EPS、P/E）查，連到懶人包與練習；懶人包改讀卡片資料並列出用到的公式與相關名詞（a-milestone-11）；待補：隨新課程補卡片與名詞 | `docs/handover/FEATURE_STATUS.md` |
| A16 研究與高階學習 | 大致完成（教新人與年度回顧已有；歷史情境需查證過的真實事件，屬 B 階段）：研究委託註冊表（路由自動產生）＋兩個跨產業委託：「一杯茶裡的海運費」（食品 × 航運）、「利率上升，茶屋少賺多少？」（食品 × 銀行，含利率傳導排序題），都在食品小街接下（a-milestone-14）；歷史情境、教新人、年度回顧為規劃中 | `docs/handover/FEATURE_STATUS.md` |
| A17 AI Agent 學院 | 大致完成：離線代理人模擬器（查資料、計算、記憶、忘掉、發布、失敗重試、來源停擺、記憶上限、權限詢問）；第 1 課排步驟；第 2 課「計畫卡住了」：替卡住的計畫選恢復方法、整理 4 格記憶，完成第 1 課後開放（a-milestone-11）；不使用任何外部 AI；待補：第 3 課以後 | `docs/handover/FEATURE_STATUS.md` |
| A18 美術整合系統 | 大致完成：素材清單與 Codex 待辦交叉檢查；v3.0 靜態美術載入器（一張完成圖＋可點多邊形，熱區檔先驗證才使用，壞檔退回暫代畫面）；食品小街已接上，交付即可顯示；自製圖示 38 個、課程教具 4 張已接入（a-milestone-10） | `docs/handover/FEATURE_STATUS.md` |
| A19 音樂與語音 | 大致完成：背景音樂、按鈕音效、朗讀三個頻道，設定頁可分開開關與調音量，存檔相容（舊存檔照總開關推導）；朗讀只在按下時出聲；設定頁先說明這台裝置能不能朗讀（只用本機臺灣中文語音，沒有時教玩家去系統加入）（a-milestone-19）；待補：正式音樂素材 | `docs/handover/FEATURE_STATUS.md` |
| A21 裝置與效能 | 大致完成：裝置能力判斷（WebGL、記憶體、減少動態、省電）；小屋依裝置自動選畫質，沒有 3D 的裝置一開始就用省電插畫（a-milestone-10）；待補：正式美術依裝置載入全尺寸或半尺寸 | `docs/handover/FEATURE_STATUS.md` |
| A22 測試與工程品質 | 大致完成：src/app/architecture.ts A01～A23 清單＋契約測試；單元 475、E2E 511、離線 6、閘門 4 全過（2026-10-20 release:verify EXIT 0；以最近一次為準） | `docs/handover/FEATURE_STATUS.md` |
| A23 發布與長期維護 | 大致完成（發布檢查表與回滾流程見 docs/release/RELEASE_CHECKLIST.md）：公開閘門完成並測試（docs/release/PUBLIC_GATE.md），已隨 2026-10-13 部署上線；待補：每次發布需 Quan 明確同意 | `docs/handover/FEATURE_STATUS.md` |

### 產業課綱（18 階）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| 水泥工業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 食品工業 | 8 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 塑膠工業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 紡織纖維 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 電機機械 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 電器電纜 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 化學工業 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 生技醫療業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 玻璃陶瓷 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 造紙工業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 鋼鐵工業 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 橡膠工業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 汽車工業 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 半導體業 | 11 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 電腦及週邊設備業 | 9 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 光電業 | 9 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 通信網路業 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 電子零組件業 | 7 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 電子通路業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 資訊服務業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 其他電子業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 建材營造 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 航運業 | 8 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 觀光餐旅 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 金融（銀行子題） | 8 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 貿易百貨 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 油電燃氣業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 綜合 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 綠能環保 | 4 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 數位雲端 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 運動休閒 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 居家生活 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 其他 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 文化創意業 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| 農業科技 | 3 / 18 | `docs/handover/FEATURE_STATUS.md` |
| BBU 備援電力 | 5 / 18 | `docs/handover/FEATURE_STATUS.md` |

### 美術包（Codex 交付 → Claude 整合）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| ART-P01b 星尾繪畫風插圖（開場、升階、官網、收藏卡） | 部分驗收：3 張大場面已接入（開場、升階）或待接（官網）；il-card 已接入；升階與主視覺直式版 2026-10-13 下午已驗收（官網主視覺直式待接官網）；il-lab 學習實驗室橫幅已接入；il-tea-house 已交付，等公司圖鑑（A13／ART-P13）接入 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13a 虛構晶圓公司主視覺 il-wafer-house（晨曦矽材） | 待交付 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14a 晶圓工坊（半導體）與鋼鐵鍛冶坊（鋼鐵）城鎮，各橫式＋直式 | 待交付 | `docs/art/CODEX_ART_BACKLOG.md` |

### 新企劃翻新清單（R1–R8）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| R1 存檔與資料層：難度、時長偏好、五項能力圖、證據卡、研究筆記本、城鎮繁榮度（唯一主進度） | 分支 r1-save-data 有 6 個未合併提交（最後 2026-10-26） | `origin/r1-save-data` |

### 未合併分支

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| 分支 r1-save-data：島嶼頁：每個產業的天空色調不同（暫用程式調色，等 GPT 背景圖） | 6 個未合併提交，最後 2026-10-26 | `origin/r1-save-data` |

## 未完成（10）

### 美術包（Codex 交付 → Claude 整合）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| ART-P12 玩家角色（取代現在的 CSS 小人） | 未開始 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P13 公司 360 圖鑑插圖（虛構公司） | 未開始 | `docs/art/CODEX_ART_BACKLOG.md` |
| ART-P14 其餘產業城鎮（63 類，依 B 進度分批） | 未開始 | `docs/art/CODEX_ART_BACKLOG.md` |

### 新企劃翻新清單（R1–R8）

| 項目 | 狀態依據 | 來源 |
|---|---|---|
| R2 四拍玩法流程（先猜→動手→世界反應→星尾拆解），所有玩法共用 | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R3 難度三段（入門 2 選項、標準 3、挑戰自由）＋自動調整＋長輩友善（字級最大 1.5 倍、觸控 40px 以上） | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R4 五個問題的學習引擎（Q1 做什麼、Q2 在鏈上哪裡、Q3 怎麼被影響、Q4 跟誰有關、Q5 資料可信嗎） | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R5 公司卡兩級（精選卡、自動卡）＋七分頁逐步解鎖 | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R6 每日資料管線＋城鎮事件 | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R7 法規 9 項 | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |
| R8 五種玩法、研究員考核、打開你的 ETF | 路線圖沒有狀態欄：有同名未合併分支算進行中，其餘列為未完成，待核驗員逐項確認 | `docs/handover/ROADMAP_V1_REPLAN.md` |

## 最近提交

- `4a7639f` 2026-11-01 簡版公司卡：自動出題（答案由官方數字算出）與金融業說明，補單元與 e2e 測試
- `0dc81d6` 2026-11-01 讀圖練習場：損壞的紀錄（負數、小數種子、答對多於答題）退回空紀錄，補測試
- `6535246` 2026-10-31 讀圖練習場第一期：模擬 K 線四種題型（K 棒、爆量、均線交叉、布林寬窄），學過卡片才解鎖，成績存獨立紀錄
- `e4e3463` 2026-10-31 真實資料：官方開放資料每日更新管線＋全台公司簡版卡（2,363 家，五個問題版）
- `59c156f` 2026-10-31 介面：淡色說明字加深到對比 4.5 以上，9–10px 小字放大到 12px
- `4ff9a4e` 2026-10-31 百科：新增第 47 課 NPO 與 CPO：光怎麼靠近晶片（I11–I18，25 題；只教怎麼讀、不預測、不含個股判斷）
- `9826b24` 2026-10-31 百科第 46 課 CFET 改為對應 V9 十張圖：卡片、題目、懶人包重寫，十張圖作為卡片圖
- `dac8b52` 2026-10-31 百科：新增第 46 課 2027 半導體百大科技革命第 09 項 CFET（I01–I10，31 題；只教怎麼讀、不預測）
- `7b2a84b` 2026-10-31 公司小島：接入八家 GPT 圖（島圖、封面、徽章、前三個房間圖），共 8 家 × 6 張轉 webp
- `c38fa7b` 2026-10-30 音效：答錯有輕柔低音、升級有上行四音（皆程式合成，不用外部檔案），百科與看圖練習答題接上
- `1147ed0` 2026-10-30 看圖練習場：用電腦產生的示意走勢練讀圖（紅綠棒、均線、成交量、實體比例），答案由數字算出，不預測不建議
- `30c0eea` 2026-10-30 新手 7 天路線：左側選單第一項，每天一課直接開啟百科對應課程（不新增存檔欄位）
- `20afbdb` 2026-10-28 專欄：左側新分頁，首批兩篇精華（N2P 技術路線、AI 伺服器成本比例怎麼讀）
- `8e08085` 2026-10-28 百科：卡片文字支援粗體與條列（原本 156 張卡直接露出 ** 符號、換行被吃掉）
- `2825ce0` 2026-10-28 百科：新增第 45 課 布林通道（T40–T49，41 題；只教怎麼算、怎麼讀，不預測）
