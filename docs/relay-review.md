# 餘裕之境｜建造候選 01–18 與分區驗收

依 2026-12-14 補交報告「漏給虛擬工作室清單」逐字保留原名與順序，另列第 18 項。已停止 15 棟方案。以下以完整重建分支為準。供 #120 的獨立增量只異動第 18 項，沿用該分支其餘場地，不能用此表代替 #120 全館驗收。

證據在私人包 evidence/new/，檔名前加 desk- 或 mobile-，未列副檔名者為 .jpg。手機為 Chromium 觸控模擬。測試程式在分支 tests/。各區由 GPT 方實作及準備提交，Muse 代推，建議 Claude 複查整合、Duet 獨立驗收。其餘各方未簽核。各區可由電梯選樓，步行到工作台正面後操作，見 walk.json。主館與研究室保留各自入口。

|編號|正式候選|樓層與動線|可用操作與缺口|證據短名|
|---|---|---|---|---|
|1|learn.invest——AI 伺服器 1–14＋第二季電力助理工作區（重要）|東廊、4F、B1、B2、屋頂 → 3F|14 集可查、篩選、改參數和送研究。四流和四電力站有連動。原版名單與新貼全文待核|episodes.json、energy.json、companies.json、ep01 至 ep14、power0 至 power3|
|2|guliuguliu__888——平台事件卡與晨報牆設計方法|3F 證據桌 → 2F|填事件、假設、來源、反證、時間與順序。到期才入晨報，移交工單後退出佇列|morning、handoff、extra.json|
|3|ox.snsheng——60 年故事展牆＋闖關閉環（弱）|7F 港城課 → 3F|部分完成。虛構六十年三幕推理、答錯再試、通關存檔。未建逐年史料展牆，須先核對年表|retry、mentor、extra.json|
|4|haimajay——分級課程與復盤工具介面（弱）|7F 導師 → 3F|追溯、反證、稽核三階。作答前先寫理由，保存錯題及回饋，研究桌可讀|retry、mentor、extra.json|
|5|aiposthub——Skill 規範、socratic 導師 NPC、技能樹|7F 導師及 6F 角色席|部分完成。依回答解鎖三段技能，100 角色執行既有工具。尚缺可編輯技能規範與分支技能樹|mentor、skills.json|
|6|ken680124——A／B／C／H 四角色會議分工|2F 議事廳 → 原白板|召集四席。A 立式、B 改參數、C 重算及退回、H 決策，原白板可雙向交換。角色由使用者操作|seat0 至 seat3、original-board.json、readback|
|7|claudeai——Duet 秘書 NPC 與批准關口工作流|1F 接待 → 6F → 8F|改派、提醒、移交、凍結、解除與人工覆核。未接外部帳號或背景推送|secretary、trace.json、final|
|8|leverage_volatility_life——曝險儀表板場景|3F 證據桌|輸入情境本金、同向部位與變動幅度，量化曝險和損益，保存後可隨議案交接。無即時行情|risk、extra.json|
|9|a_random_samoyed——計算機／儀表板工具桌|3F 試算 → 2F|調整上限與幅度，計算每 1% 敏感度和上限使用率。工單保留當時引用|risk、handoff、extra.json|
|10|gptsavyy——AI 影片動畫與知識庫創作流程|5F 聲畫工坊 → 3F|部分完成。選決議、互動製圖、輸出 PNG、字幕、短片及存引用。未串生成模型或外部知識庫|creative、card.png、clip.webm、research|
|11|da_vinci1452415——供應鏈證據牆與晨會流程|3F 供應鏈圖 → 2F 晨會|研究候選查找、篩選，當前公司帶入事件，來源與已算結果進四席。供應關係待核|map、morning、handoff、extra.json|
|12|el_howeed——AI 遊戲互動音樂與代理技能|5F 聲畫工坊及 6F|部分完成。四音可選，振幅改節奏，合成播放、保存音程、交給研究區。未串外部代理，未實機聽測|music、extra.json、skills.json|
|13|alpha_kitev——環境燈號水位面板（弱）|3F 情境計算機|依自訂曝險上限，未達 80% 綠燈、達 80% 黃燈、達 100% 紅燈。試算結果隨引用保存。非市場訊號|risk、extra.json、office-brief.test.js|
|14|aalpha_kids——角色化教學敘事方法（弱）|7F 港城課 → 3F|迎帆人、晶片師、稽核員分別提問。選錯留級，通關後開放回查|mentor、retry、extra.json|
|15|raraco.lab——AI 早報助理與產業地圖牆|3F 晨報與產業地圖|部分完成。由已錄入事件組成本機日報並綁定候選，未接自動新聞擷取及外部生成|morning、map、extra.json|
|16|wei272063／台股江湖——江湖敘事與 NPC 故事線方法|7F 港城課 → 3F|部分完成。原創港城人物三幕故事，依選項產生回饋和後續進度。未延伸為長篇分支劇情|retry、mentor、extra.json|
|17|Ruflo——多角色治理、監控室、權限與稽核|6F 協作席 → 8F|角色負載、逾期、分工、凍結、解除及追蹤。僅本機流程限制，未部署外部平台或伺服器身分授權|govern、freeze、trace.json、final|
|18|learn.invest——數據播報牆|3F 金融辦公室量化證據桌旁|換入時間序列、播放、暫停、拖曳與跳交叉。數值、講解和游標同步，保存至證據桌並步行返回。5F 僅作創作|integration-cross、integration-return、relay-reload、integration-verification.json、relay-drag-verification.json|

## 第 18 項的實際位置

#120 固定在 bd722c6 的 3F。證據桌中心 (−13.3, 6)，播報牆中心 (−11.3, 6)，站位同在 z = 4.9。工作台間每隔 0.1 共查 21 點。重建版的室內格網是 (5, 1) 與 (2, 1)，同層相鄰工作台。主館由量化證據桌呼叫行走，研究區由步行選單選擇。兩者共用同一套播報程式與計算。原貼未能核實全文，依使用者指定方法獨立製作，沒有帶入貼文的原圖、數列或措辭。

## 採用的資料範圍


附件記載 ken 有部分閱讀，未完成的登入頁仍待核。席位依老闆指定規則自製，未取得完整原文。gptsavyy、el_howeed 僅有附件標題層線索，未讀完，未安裝來源套件。創作功能是使用者操控的程序繪圖及決議轉分鏡，沒有串接生成模型。秘書採本機派工和到期提醒，未連接 Claude.ai 或傳出訊息。治理借鑑多角色監控概念，未部署 Ruflo。會議由使用者輪流操作四席，非四個外部模型自主發言。原白板的舊版 3D 圓桌仍為原座位容量，四席工作流程在 2F 控制，原白板保存四筆紀錄。

第一季依既有研究索引自編試算與複習。第二季依委託四個主題加上公開定義自編。原作者全文、12/14 快複習與第二季逐篇資料未取得，不能宣稱全文核實。未購買內容或繞過登入。未取得原版完整公司清單，僅能對到台積電、鴻海、緯創、川湖。106 家獨立研究候選按公開公司資料整理，其他 102 家原版身分待核，供應關係及分集均不得視為已確認。

- [第一季索引一](https://www.threads.com/@learn.invest/post/Dfmu8zykhcT) 與 [索引二](https://www.threads.com/@learn.invest/post/DguqUkfEUKq)
- [獨立研究候選](https://valueledger.co/supply-chain/) 與 [Ruflo 公開專案](https://github.com/ruvnet/ruflo)
- [發電量與容量](https://www.eia.gov/tools/FAQs/faq.php?id=101&t=3)、[輸配](https://www.eia.gov/tools/glossary/index.php?id=t)、[儲能](https://www.eia.gov/energyexplained/electricity/energy-storage-for-electricity-generation.php)、[燃料電池](https://www.energy.gov/cmei/fuels/doe-technical-targets-fuel-cell-systems-stationary-combined-heat-and-power-applications)

## GPT 方七項意見

|主題|決定與理由|影響、證據和未完成|
|---|---|---|
|時間|台北 1 倍速，主機 Date 加單調時鐘，離線回訪補算，抑制重複和異常跳動|Claude 可複查時差，Duet 重播 core.log。未有簽章時間，仍需可信後端。生命週期未定版|
|角色|沿用原名冊與職務，避免另建重複人員|Muse 可查角色表，Duet 抽測。100 人共用 4 類本機工具，不宣稱百種專業能力|
|伺服器|14 集按實際方法分站，先接確實可算的工具|連動 3F、2F、6F、8F。未接 14 台實體主機或外部模型|
|量化|只讀既有量序歷史資料和工單試算，避免混用行情|Muse 核對來源與日期。未接即時行情、私人持股、新聞或交易|
|媒體|使用可啟動的瀏覽器功能，無裝置不承諾通話|錄影見 clip.webm。待實體攝影機、麥克風與持續模式驗證|
|場地|延用主館風格，步行室採 11 × 8 格，走道獨立於工作台，畫質只改特效|Claude 核對原主館邊界，Duet 可看 hall 與效能表。未全館無縫漫遊|
|資料|IndexedDB 保存研究，本機白板以原儲存區交換，備份附摘要|私人包與公開程式分離。需後續伺服器權限、跨裝置、加密及抗竄改稽核|
