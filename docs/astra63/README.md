# 八層虛擬工作室 · 移植、優化與驗收

**未達標項目**　SwiftShader 的 60 FPS 及 p95 ≤ 16.7 ms 未過，部分近景也超過原 33.3 ms 目標。19 動作通過限定的連續碰撞證書，尚不能保證任意網格、全程進出機台與全棟人群都零穿模。三份指定原稿未找齊。金融生成管線有模擬測試，未取得憑證做外部連線驗收。**待老闆批准合併，請勿自動 merge**。

[逐件淨空與 228 張動作圖](acceptance.md) · [效能及聽覺量測](performance.md) · [實拍目錄](../../projects/astra63/evidence) · [常駐名冊](roster.md) · [追溯矩陣](../virtual-office-astra63-traceability.md) · [原文搜尋範圍和雜湊](sources.md) · [測試紀錄](checks.md)

## 使用與位置

目標庫是 maverick7777776-svg/ai-studio，分支 `feat/virtual-office-astra63`，基準 `23f7c74399ac607b629a825bc650eaae4c442555`。程式在 [dashboard/yuyu-office/astra/](../../dashboard/yuyu-office/astra/)，入口是 [index.html](../../dashboard/yuyu-office/astra/index.html)。工作室 README、框架、角色及 dashboard 產生器的依據見 [sources.md](sources.md)。原看板、產生模板與 office3d 入口共用此處。金融專案只需既有的本機唯讀服務。此次未改動金融專案，未帶入私人圖片、帳戶紀錄、上傳原檔或模型密鑰。

使用 Node 22，從 ai-studio 根目錄啟動本機工作室。建置會核對 100 份角色資料並將鎖定的 Three.js 及授權複製至本地靜態目錄。伺服器依原有專案行為可能重建看板及盤點檔，驗收使用獨立工作樹。

```sh
npm ci
npm run build
node tools/studio.mjs serve --port 4327
```

用瀏覽器開啟 `http://127.0.0.1:4327/yuyu-office/astra/index.html`。以 WASD／方向鍵行走、E 操作、M 選樓層，也可用畫面按鍵、地圖與觸控。F2 或 `?hud` 開啟建築師控制台。可切樓、重設出生點、跟拍、選角色、服裝與表情、指定時間、天象與材質、召集會議、檢查教練階段與切換聲場。效能讀數為滾動 180 幀，HUD 的距離是當前平面障礙餘裕。3D 課程另列該幀配對及相交數。按截圖匯出場景畫布合成 PNG，匯出 QA 取得 JSON。正式畫面截圖含 DOM，另由 Playwright 產出。在沙盒切換和重置不覆寫正式存檔。角色和研究筆記只保存於該來源的 localStorage，沿用 `quantdesk.office.v1` 和舊樓層別名。換連接埠或瀏覽器不會同步舊存檔。

## 逐層實拍

|樓層|常駐|主色／地面 HEX|檢視重點|畫面|
|---|---:|---|---|---|
|1F 接待大廳|8|187566／e3caa8|接待台接任務、查公告及選工位，入口導覽連到樓層圖|[全景](../../projects/astra63/evidence/floor-1.jpg) · [近景](../../projects/astra63/evidence/close-1.jpg)|
|2F 金融交易|22|176185／97acb8|查看合成行情、研究與風控席，跳轉 QuantDesk|[全景](../../projects/astra63/evidence/floor-2.jpg) · [近景](../../projects/astra63/evidence/close-2.jpg)|
|3F 圖書館與金融 AI|16|925137／d5a574|分類書牆、暖光閱讀桌、金融 AI 研究終端及筆記|[全景](../../projects/astra63/evidence/floor-3.jpg) · [近景](../../projects/astra63/evidence/close-3.jpg)|
|4F 策略會議|14|855076／c7b4ab|召集同事、指派座位、記錄決議、簡報與專注艙|[全景](../../projects/astra63/evidence/floor-4.jpg) · [近景](../../projects/astra63/evidence/close-4.jpg)|
|5F AI 員工與開發|18|51528e／a0afba|代理工位、設計與資料桌、任務看板及機房|[全景](../../projects/astra63/evidence/floor-5.jpg) · [近景](../../projects/astra63/evidence/close-5.jpg)|
|6F 體能訓練|12|186d71／6c8589|獨立整層，評估、教學、負重調整與恢復|[全景](../../projects/astra63/evidence/floor-6.jpg) · [近景](../../projects/astra63/evidence/close-6.jpg)|
|7F 生活與社交|6|a84d32／edc9a0|手沖咖啡、輪展、休息及交流長桌|[全景](../../projects/astra63/evidence/floor-7.jpg) · [近景](../../projects/astra63/evidence/close-7.jpg)|
|8F 老闆與指揮中心|4|324661／b08162|專席、決策桌、接待與觀景窗。室內切面沿用牆界，未另外開放戶外行走|[全景](../../projects/astra63/evidence/floor-8.jpg) · [近景](../../projects/astra63/evidence/close-8.jpg)|

[地圖與電梯](../../projects/astra63/evidence/map.jpg) · [名冊](../../projects/astra63/evidence/roster.jpg) · [百人合照](../../projects/astra63/evidence/all-100.jpg) · [行走](../../projects/astra63/evidence/walking-2.jpg) · [工位回報](../../projects/astra63/evidence/task.jpg) · [老闆互動](../../projects/astra63/evidence/conversation.jpg) · [巡樓](../../projects/astra63/evidence/patrol.jpg) · [展覽](../../projects/astra63/evidence/gallery.jpg) · [手機](../../projects/astra63/evidence/mobile.jpg) · [手機課程](../../projects/astra63/evidence/mobile-lesson.jpg)

角色引用工作室公開 ID。老闆計入 100，玩家另計。每人有搭檔、個性、任務、班次和席位。當前樓層使用離線狀態機，按時間、個人偏移、任務與精力安排走動、讓路、休息、閱讀、喝水、會議、暖身等。腳步由移動距離驅動，轉身、手勢、頭飾及椅墊使用程序動畫。[全息狀態](../../projects/astra63/evidence/status.jpg) 按距離、遮擋及畫面占用顯示最多三位。百人合照用批次圖像，非百個全精度人物同時進行全棟物理。不同樓層共享角色資料，未模擬所有員工同時搭乘連續移動的電梯轎廂。拿放及衣物用關節附著與次級擺動，尚無逐指抓握或布料解算。

### 時間、鏡頭與會議

[春季06時](../../projects/astra63/evidence/weather-0.jpg) · [夏季12時](../../projects/astra63/evidence/weather-1.jpg) · [秋季18時](../../projects/astra63/evidence/weather-2.jpg) · [冬季23時](../../projects/astra63/evidence/weather-3.jpg) · [跟拍](../../projects/astra63/evidence/status.jpg) · [第一人稱](../../projects/astra63/evidence/first-person.jpg) · [會議](../../projects/astra63/evidence/meeting.jpg) · [側拍](../../projects/astra63/evidence/meeting-side.jpg) · [全息白板](../../projects/astra63/evidence/whiteboard.jpg)

世界時鐘按台北時區起始，時間、粒子、作息共用模擬時間，窗景與靜態陰影按 15 個遊戲分鐘更新，也可手動切換。四季自動對應花粉、雨、落葉、雪。主光、補光、輪廓、窗光、閱讀光池、程序木紋、書脊色帶、玻璃、接觸影和霧結合。金屬粗糙度 0.30、金屬度 0.53，玻璃粗糙度 0.12。標準與精細模式具深度取樣遮蔽及短距離螢幕空間反射，會漏掉畫外物件。一般角色用 Phong，精細角色用標準材質。光暈與動態可關閉，省電減少像素與後製。鏡頭採正交剖面、遮擋前裁切和透視第一人稱。質感屬程序化風格，未做全場光追、光學景深或每張表面的獨立法線貼圖。

[meeting.js](../../dashboard/yuyu-office/astra/meeting.js) 選最多三人，已有席位的人先保留空位或讓座。議程、輪流發言、圖表、任務卡、白板畫筆、換頁清除與決議可操作。散會解除座位並規劃回工位路線。[audit.mjs](../../tools/astra/audit.mjs) 驗證畫筆像素、換頁返回、議程重載、沙盒隔離、16 次換樓切季及兩種匯出。

### 6F 全部設施

[深蹲](../../projects/astra63/evidence/zone-1.jpg) · [羅馬尼亞硬舉](../../projects/astra63/evidence/zone-2.jpg) · [臥推](../../projects/astra63/evidence/zone-3.jpg) · [肩推](../../projects/astra63/evidence/zone-4.jpg) · [坐姿划船](../../projects/astra63/evidence/zone-5.jpg) · [滑輪下拉](../../projects/astra63/evidence/zone-6.jpg) · [輔助引體向上](../../projects/astra63/evidence/zone-7.jpg) · [弓步](../../projects/astra63/evidence/zone-8.jpg) · [腿推](../../projects/astra63/evidence/zone-9.jpg) · [臀推](../../projects/astra63/evidence/zone-10.jpg) · [滑輪夾胸](../../projects/astra63/evidence/zone-11.jpg) · [二頭彎舉](../../projects/astra63/evidence/zone-12.jpg) · [三頭下壓](../../projects/astra63/evidence/zone-13.jpg) · [棒式](../../projects/astra63/evidence/zone-14.jpg) · [跑步機](../../projects/astra63/evidence/zone-15.jpg) · [飛輪](../../projects/astra63/evidence/zone-16.jpg) · [划船機](../../projects/astra63/evidence/zone-17.jpg) · [壺鈴擺盪](../../projects/astra63/evidence/zone-18.jpg) · [側伸活動度](../../projects/astra63/evidence/zone-19.jpg) · [暖身活動度](../../projects/astra63/evidence/zone-20.jpg) · [更衣置物](../../projects/astra63/evidence/zone-21.jpg) · [營養補給](../../projects/astra63/evidence/zone-22.jpg) · [教練站](../../projects/astra63/evidence/zone-23.jpg) · [入口評估](../../projects/astra63/evidence/zone-24.jpg)

[主動評估](../../projects/astra63/evidence/coach.jpg) · [器材一覽](../../projects/astra63/evidence/equipment.jpg) · [進階安全鎖](../../projects/astra63/evidence/advanced.jpg) · [教練示範](../../projects/astra63/evidence/demo.jpg) · [三維起始](../../projects/astra63/evidence/volume.jpg) · [旋轉視角](../../projects/astra63/evidence/rotated.jpg) · [節拍糾正](../../projects/astra63/evidence/correction.jpg) · [跟做](../../projects/astra63/evidence/follow.jpg) · [完成與屬性](../../projects/astra63/evidence/summary.jpg) · [存檔重載](../../projects/astra63/evidence/reload.jpg)

目標、經驗及當前狀態決定推薦。可略過、重播、分段定格、調整難度與負重、切體型和鏡像。用空白鍵或跟拍鍵對準頂峰。分數由輸入時機得出，未用鏡頭分析人體姿勢。肌群、呼吸、動作鏈、起迄、範圍、錯誤與安全提示見 [exercises.js](../../dashboard/yuyu-office/astra/exercises.js)。同一動作每天最多一次經驗獎勵，最多三個有獎動作。有效完成可獲 8 經驗、專項 +2、專注 +3、精力 −2，疲勞 5 分鐘、辦公專注加成 15 分鐘，時限覆寫。皆為遊戲常數。教學供一般教育，量力而為，有不適應停止。

## 老闆三張參考逐項對照

只保留遊戲模型、描述和色碼。頭占比以頭頂至下巴除頭頂至鞋底計，參考值為原構圖估讀，模型值由 [roster.mjs](../../tools/astra/roster.mjs) 量取頂點，含坐姿的可見身高，不能視為臉部相似度。共用暖膚色 #ffd7bc、圓頰、短深髮 #241e26、弧眉、棕眼 #45261f。[參數及比例](looks.json) 由 [boss-reference.js](../../dashboard/yuyu-office/astra/boss-reference.js) 及 [actors.js](../../dashboard/yuyu-office/astra/actors.js) 共用。

|參考|特徵、姿勢及差異|原圖約值 → 模型|新拍|
|---|---|---|---|
|A 珍奶坐姿|圓臉、蓬鬆瀏海、圓眼，奶油帽衣 #f2e3cd、深藍長褲、白鞋。雙手合抱珍珠杯，吸管向唇，坐下收腿。把承托改為室內座墊。|50% → 49.81%|[正面](../../projects/astra63/evidence/look-2.jpg) · [側面](../../projects/astra63/evidence/side-2.jpg) · [背面](../../projects/astra63/evidence/back-2.jpg) · [表情](../../projects/astra63/evidence/expression-2.jpg)|
|B 米色連帽衫|黑色層疊短髮、柔眉、大眼、頭頂圖表墨鏡、米色 #dfbf92 帽衣與工裝口袋，站立一手文件一手飲料。鏡片圖表為程序線條。|31.5% → 32.36%|[正面](../../projects/astra63/evidence/look-1.jpg) · [側面](../../projects/astra63/evidence/side-1.jpg) · [背面](../../projects/astra63/evidence/back-1.jpg) · [表情](../../projects/astra63/evidence/expression-1.jpg)|
|C 深藍棒球外套，預設|瀏海、晶片髮夾、深眉棕眼、圓下巴，深藍 #222e54、白帽 #f6f1ec、金章 #ffc565。單側挾銀色筆電 #bfc6d1，正面站姿。袖口、徽記與機殼紋路已幾何化。|32% → 32.36%|[正面](../../projects/astra63/evidence/look-0.jpg) · [側面](../../projects/astra63/evidence/side-0.jpg) · [背面](../../projects/astra63/evidence/back-0.jpg) · [表情](../../projects/astra63/evidence/expression-0.jpg)|

同一個 boss ID 巡樓實拍　[大廳](../../projects/astra63/evidence/rounds-1.jpg) · [圖書館](../../projects/astra63/evidence/rounds-3.jpg) · [健身房](../../projects/astra63/evidence/rounds-6.jpg) · [辦公室](../../projects/astra63/evidence/rounds-8.jpg)。站姿頭占比原先 40.92%，重製後 32.36%。這是對比例、輪廓、持物和色票的校準，表情、頭髮束與服裝皺摺仍是風格化近似。

## 3F 金融生成助理

[書架與搜尋](../../projects/astra63/evidence/library.jpg) · [閱讀桌](../../projects/astra63/evidence/reading.jpg) · [無結果](../../projects/astra63/evidence/empty.jpg) · [離線重試](../../projects/astra63/evidence/offline.jpg) · [筆記](../../projects/astra63/evidence/notes.jpg) · [模擬問答](../../projects/astra63/evidence/financial-stream.jpg) · [正式服務無金鑰](../../projects/astra63/evidence/finance-no-key.jpg)

使用原有 `tools/studio.mjs serve`，由 [後端](../../tools/astra/research.mjs) 讀取以下伺服器環境變數。把機密放在執行環境的秘密管理設定，不寫入 shell 歷史、版本庫或瀏覽器。重新啟動本機伺服器才會讀取。

|變數|用途|
|---|---|
|OPENAI_API_KEY|後端呼叫 OpenAI 所需的金鑰|
|STUDIO_FINANCE_MODEL|選擇帳戶已授權、支援串流 Chat Completions 的模型|
|STUDIO_RESEARCH_ENABLED|設為 1 才允許對外提交研究問題|
|STUDIO_QUANTDESK_ORIGIN|選填。本機 HTTP 的 127.0.0.1 或 localhost 加埠號，預設 3010。驗收用 3107 的測試資料服務|

瀏覽器讀取同源 `/api/astra/session`。僅接受本機連線、允許的 Host、同源 POST、JSON 和當次服務的工作階段標記。只適合單機使用，沒有跨使用者帳號隔離。檢索工具唯讀載入 `/api/market`，只接受 TW-SYN- 前綴，取許可欄位、版本、來源與資料時間。禁止重新導向。輸入過長、含網址或常見覆寫指令會拒絕。只發送問題及最多 4 筆公開館藏／合成資料，不送使用者筆記、交易帳戶或登入資料。使用者不可指定工具網址。服務限制同時 2 個、每分鐘 6 次、每 UTC 日 40 次，每次最多 600 個輸出 token、18 秒，這些計數在程序內，重啟會歸零。紀錄只含事件、耗時、狀態、段數和測試標記。

供應端 SSE 經伺服器按完整段落查核後，再以 NDJSON 傳到 [工作台](../../dashboard/yuyu-office/astra/research.js)。引用 ID 必須命中檢索集，來源及引文由後端填入。檔外數字、未知引用、輸出中的 URL 或標記會拒絕。可展開查原始段落。此機制不能證明所有自然語言推論正確，仍應複核。研究用途，不是即時行情或投資指示。MOCK 資料即使接上生成模型也仍標為 MOCK。

本機已測 `2330 AI 伺服器 研究` 的模擬串流、來源與時間。正式服務連到 TW-SYN-20261202.1 共 9 筆合成資料，無模型設定時僅本地檢索。[bridge.mjs](../../tools/astra/bridge.mjs) 會在有金鑰時拒絕執行，避免誤送費用。[測試](../../tests/office-research.test.js) 另以模擬供應端驗證串流切片、拒絕及錯誤。尚未對外實測。啟用後可在 3F 選「金融 AI 工作台」，確認生成提示，再以公開研究題核對每段 ID 和展開的資料。不要輸入私人資料。

## 看、聽、修正與重測

|輪次及嚴重度|觀察與根因|修正檔案|重測與差異|
|---|---|---|---|
|1 視覺，高|[舊造型](../../projects/astra63/evidence/before/look-0.jpg) 頭占比過大、拇指離筆電，坐姿仍帶步態，控制台亮底影響對比|actors.js、boss-reference.js、office.css，校正頭部、指節、袖口、裝飾及控制台背景|[原量測](../../projects/astra63/evidence/before/looks.json) 對 [新量測](looks.json)，重拍三套四視圖與巡樓。本輪也逐層重看 16 張遠近圖及百人名冊|
|2 行為與物理，高|[會議](../../projects/astra63/evidence/before/meeting.jpg) 與工位搶座，[第一人稱](../../projects/astra63/evidence/before/first-person.jpg) 懸牌橫穿視野，弓步卸力地面反例|meeting.js 保留讓座區，render.js 近場公告牌處理，kinematics.js 修髖支點|[會議新圖](../../projects/astra63/evidence/meeting.jpg)、[視角新圖](../../projects/astra63/evidence/first-person.jpg) 及 [19 動作逐項證據](acceptance.md)|
|3 聲場與效能，高|[原音](../../projects/astra63/evidence/before/review.wav) 翻書、金屬與門聲均像短敲擊，重疊明顯。每幀全場著色拖累近景|sound.js 加獨立包絡、窄帶掃頻、泛音、重複抑制。render.js 分離靜態景深與人物批次|[新音](../../projects/astra63/evidence/review.wav) 紙聲有沙響，金屬音尾可辨，40 音壓力峰值從 0.279 降到 0.253。[效能](performance.md) 有改善，仍未穩定達到 60 FPS|
|4 課堂構圖，高|[舊滑輪](../../projects/astra63/evidence/before/rig-06-2.jpg) 和 [舊視窗](../../projects/astra63/evidence/before/volume.jpg) 上緣被黏附標題擋住|office.css、office-browser.mjs，調整標題、滾動置中，截圖前以 elementFromPoint 查四角|[修後](../../projects/astra63/evidence/rig-06-2.jpg)。重新產出 152 張三維、76 張跟做圖，逐項核 phase、角色及相交狀態|
|5 會議介面，中|[原白板](../../projects/astra63/evidence/before/whiteboard.jpg) 核取方塊繼承全寬，書寫區被推離視窗|office.css 和 audit.mjs，限定表單網格、控件寬度與畫板位置|[新白板](../../projects/astra63/evidence/whiteboard.jpg) 換頁、清除、返回後檢查筆畫像素；正式議程重載及沙盒還原通過|
|6 避讓，高|[原路徑](../../projects/astra63/evidence/before/routes.json) 半徑 0.32 m 低估轉身。擴大後中間座位會卡住|world.js、passage.js、meeting.js 與 navigation.mjs 逐邊檢查，繞人、延後巡邏，快取固定圖邊|[新路徑](routes.json) 0.512 m，618 條。四種 dt 0.025／0.033／0.05／0.09 秒皆通過三人 15 秒內入座與散會回歸|
|7 支點及銜接，高|[舊弓步](../../projects/astra63/evidence/before/rig-08-0.jpg) 後腳離地 5 cm，[舊棒式](../../projects/astra63/evidence/before/rig-14-0.jpg) 腳尖離地 3 cm。無限平面把異側踏板誤列接觸，切換跟做時會跳回起始|rig.js、studio.js、prove.mjs、coach.js 和 office-contacts.test.js，修前掌、手心高度，加有限表面見證，沿原軌跡回程|[新弓步](../../projects/astra63/evidence/rig-08-0.jpg)、[新棒式](../../projects/astra63/evidence/rig-14-0.jpg)，同側踏板、腕點與趾尖回歸通過。重新產生完整證書|
|8 鏡頭及聲音，中|視錐外的配件仍送進 GPU，玻璃與吸音隔間原先同樣衰減|render.js、atmosphere.js、rig-view.js、sound.js、passage.js、profile.mjs，逐實例包圍球剔除，限制緩衝上傳，分材質濾波，記錄主執行緒分段|[最終量測](performance.md) 同時列較慢批次。軟體繪圖仍有長幀，未取得硬體 GPU。224 項離線音訊記錄通過|

仍影響批准的條件見首段。回滾時先退出功能分支與本機伺服器，移除專用環境設定。若日後採用合併提交，可另開回滾分支執行 `git revert -m 1 <merge-sha>` 並送審。壓縮合併則還原單一提交。無伺服器資料庫遷移，保留既有本機存檔。
