# 餘裕之境・園區建築平面圖

本批為原創遊戲場景的九張等比例 2D 平面圖：園區一張、總部四層與屋頂五張、飯店三層三張。沿用列車圖的繁體中文 JSON、黑灰線條、淡格線、指北針、公尺比例尺與空間索引。**JSON 是唯一座標來源，先設計 JSON，再由程式產生 PNG；沒有手繪回填或生成式圖片。**

總部採「留白雙翼」配置：南側橫翼連接東西兩翼，北側中央為 16×18m 露天庭院；四層低樓，上方為屋頂花園與太陽能。飯店為三層獨立旅宿，另有兩棟員工／打工者宿舍。宿舍本輪只畫園區位置與量體，內部樓層不在本批範圍。

## 圖片與 JSON

| 圖片／資料 | 內容 | 世界外包範圍 | PNG 像素 | 物件數 |
| --- | --- | --- | --- | ---: |
| [yuyu-hq-site.png](yuyu-hq-site.png)／[JSON](yuyu-hq-site.json) | 進站軌道、200m 月台、200m 白天車庫棚、九節車定位、總部、飯店、兩棟宿舍、庭院、出入口、兩條訪客路線 | 280×180m | 4800×3756 | 47 |
| [yuyu-hq-floor-1f.png](yuyu-hq-floor-1f.png)／[JSON](yuyu-hq-floor-1f.json) | 接待與登記、合作洽談、面試、人資、同意窗口、委託派工板、提案板、作品展示廊、收發、物流、員工餐廳、咖啡交誼 | 64×40m | 3264×2950 | 46 |
| [yuyu-hq-floor-2f.png](yuyu-hq-floor-2f.png)／[JSON](yuyu-hq-floor-2f.json) | 專案、研發與 AI 開發、品質、測試實驗室、驗證品管、列車調度、時鐘與告警、公司決策日誌會議室 | 64×40m | 3264×2950 | 73 |
| [yuyu-hq-floor-3f.png](yuyu-hq-floor-3f.png)／[JSON](yuyu-hq-floor-3f.json) | 大掌錨老闆室、老闆直屬與引航室、帳與情報、分析、金融復盤與操盤研究、投資圖書館、AI 學習與實作教室 | 64×40m | 3264×2950 | 57 |
| [yuyu-hq-floor-4f.png](yuyu-hq-floor-4f.png)／[JSON](yuyu-hq-floor-4f.json) | 設計內容、內容創作、畫室、後製剪輯、錄音配樂、個人靜修書房、休憩區與活動舞台 | 64×40m | 3264×2950 | 51 |
| [yuyu-hq-floor-rf.png](yuyu-hq-floor-rf.png)／[JSON](yuyu-hq-floor-rf.json) | 三區屋頂花園、東西太陽能陣列、機電設備室；中庭保持挑空 | 64×40m | 3264×2872 | 31 |
| [yuyu-hotel-floor-1f.png](yuyu-hotel-floor-1f.png)／[JSON](yuyu-hotel-floor-1f.json) | 大廳、櫃台與包裹寄放、行李寄放、餐廳酒吧、備餐廚房、創意大賽頒獎宴會廳（36 席＋舞台） | 48×20m | 3200×2232 | 72 |
| [yuyu-hotel-floor-2f.png](yuyu-hotel-floor-2f.png)／[JSON](yuyu-hotel-floor-2f.json) | 201–212：單人房 4 間、雙人房 4 間、長住打工房 4 間；私人衛浴、工作桌、長住流理台 | 48×20m | 3200×2388 | 79 |
| [yuyu-hotel-floor-3f.png](yuyu-hotel-floor-3f.png)／[JSON](yuyu-hotel-floor-3f.json) | 301–312：同二樓房型配置；獨立房號 | 48×20m | 3200×2388 | 79 |

合計 **535 個物件**。客房共 24 間，單人、雙人、長住打工房各 8 間；一般客房 48m²，長住房 64m²，均含私人衛浴範圍。圖上每間房標名稱與面積；樓梯、電梯另標面積。

## 固定員工座位

`類型: 員工座位` 的 `編號` 為 E01–E33；每個座位都有 `部門`，並在 `備註` 明寫所屬部門。工作桌另建物件，不計成第二個員工座位。人資、接待、研究與創作共用工作檯也不會被誤計為固定座位。

| 部門 | 座位 | 樓層／位置 | 席數 |
| --- | --- | --- | ---: |
| 老闆直屬 | E01–E05 | 3F；E01 在大掌錨老闆室，其餘在引航室 | 5 |
| 專案 | E06–E11 | 2F 專案部辦公區 | 6 |
| 研發 | E12–E18 | 2F 研發部／AI 開發區 | 7 |
| 品質 | E19–E23 | 2F 品質部辦公區 | 5 |
| 設計內容 | E24–E29 | 4F 設計內容部辦公區 | 6 |
| 帳與情報 | E30–E33 | 3F 帳與情報部辦公區 | 4 |

## 座標與建模規則

- 單位公尺，原點是世界圖框左下；x 向東、y 向北、北在上。紙面標題、索引、尺寸與比例尺不屬世界座標。
- 沿用列車的 `名稱、單位、原點、北、格、範圍、製圖、建模約定、物件` 格式。矩形 `x/y` 是左下角，`寬/深` 是東西／南北尺寸，對齊 0.5m 格線。每個物件都另有 `樓層`；總圖填 `基地`，總部填 `1F`–`4F`／`RF`，飯店填 `1F`–`3F`。
- `房間` 為空間容器；面積等於 `寬×深`。設備以 `所屬` 指向房間，允許設備在房間內，不允許房間互相重疊、設備互穿或堵塞走道。衛浴是客房內的設備範圍，包含在客房面積中。屋頂花園及太陽能檢修區也以有面積的空間容器標示。
- 所有 id 跨本批九張圖唯一。房號使用獨立 `房號`、`房型` 欄位，依樓層編碼。`E01` 等人員編號另存 `編號`，不依字串猜測其用途。
- 總部外包為 64×40m，但實際輪廓是三個矩形的聯集：南翼 `(0,0,64,22)`、西翼 `(0,22,24,18)`、東翼 `(40,22,24,18)`。每層樓板投影 2272m²，中央 288m² 是一樓庭院／上層挑空，不是房間或可放設備的樓板。原創造型由這個真實輪廓表示。
- 樓層轉總圖：總部加 `(44,58)`，飯店加 `(142,72)`；`總圖原點` 記錄平移。園區兩個大廳投影直接對應一樓房間，檢查器逐欄核對。
- 總部東西各一組樓梯與電梯，1F–4F–RF 位置完全一致；飯店東西各一組，1F–3F 一致。主廊 4m、核心支廊 2m，宴會廳橫向通道 2m、舞台前通道 1.5m，皆高於要求的 1.2m。門通常 2m；宴會廳門 1.5m。門為無掃掠滑門。
- 牆線採零厚度空間邊界，門在邊界上擦除形成開口；繪圖線寬不是世界幾何。後續建立牆厚時應另預留房間內側尺寸，保持走道的標示淨寬。樓梯踏線、電梯交叉線、太陽能分格是物件內部符號，不另增加物件。
- 作品展示廊為懸掛式牆面展示帶，`淨空不占地: true`，不會被當作占用主廊的地面家具。
- 九節列車長 `9×20＋8×1＝188m`。200m 月台兩端各留 6m；200m 車庫棚也能容納全編組。`停靠定位`／`連通定位` 是車廂泊位投影，不表示基地同時有第二列列車。整備轉線的折線是基地連接示意，曲線半徑與轉轍細節不在本批場景平面幾何內。
- `類型: 路線` 沿用列車規則：`點` 為依序的世界座標折線，`x/y` 是所有點的左下界，`寬/深` 填 0，`淨寬` 是完整通行帶寬。訪客路線依序經過月台→公司大門→接待大廳；住宿路線經月台→西側花園步道→飯店南入口→飯店大廳。兩條路線均寬 2m，檢查整段與轉角的完整掃掠，不只測中心線。

## 重新產生

需求與列車相同：Windows、Node.js 18+、Windows PowerShell、System.Drawing、Microsoft JhengHei。不需 npm 套件、網路、外部 API 或帳號。以下在工作區根目錄執行：

```powershell
node reference/yuyu/plans/src/design.mjs
node reference/yuyu/plans/src/render.mjs
node reference/yuyu/plans/src/check.mjs --self-test --pixels --report
powershell.exe -NoProfile -ExecutionPolicy Bypass -File reference/yuyu/plans/src/preview.ps1
```

`design.mjs` 會重設九份設計 JSON。若是手動調整既有 JSON，只跑後三步，避免把手動設計覆寫。單獨重畫指定圖可用：

```powershell
node reference/yuyu/plans/src/render.mjs yuyu-hotel-floor-1f
```

工具全部在本目錄，**只共用讀取** `reference/train/plans/src/render.mjs` 的 SHA-256／SVG 序列化，以及 `raster.ps1`。不呼叫列車設計或列車批次渲染，也不重寫任何列車檔案。

每張 JSON 產生 `src/rendered/<圖名>.scene.json` 與 `.svg`，共用同一份繪圖指令輸出根目錄的正式 PNG。PNG 嵌入來源 JSON、scene 的 SHA-256 指紋。`--pixels` 另外從目前 scene 重繪到 `src/qa/*-reraster.png`，比較 PNG 的 IDAT 資料，避免僅憑標籤判斷一致。該檢查需要相同 raster 程式、字型與 Windows 繪圖環境。

`preview.ps1` 從正式 PNG 產生 `src/qa/*-preview.jpg`，並用實際字型量測：所有文字在畫布內，每個房名與面積都在自己的房間內。腳本使用 UTF-8 BOM，避免 Windows PowerShell 誤讀中文。已逐張目視檢查九張圖；預覽只是驗收證據，正式建模請用 JSON 與原尺寸 PNG。

本輪只寫入 `reference/yuyu/plans/`。未執行會改寫工作室其他位置的全域 `npm run verify`，改用本批專屬檢查。沒有 commit、push 或部署。

## 檢查結果

`src/check.mjs` 檢查 id、樓層、格線、範圍、面積、建築輪廓、房間互不重疊、設備所屬與互穿、走道實際淨寬與堵塞、門的位置及通路連接、房間具備門、跨層核心對齊、33 個唯一員工號與部門備註、24 個唯一房號及三種房型、必要空間名稱、編組長度、總圖與樓層投影、路線完整淨寬、逐物件繪製、SVG／scene／PNG 一致性。

保留 25 組反例自測；其中樓梯與電梯錯位另獨立測試跨層比較，確定由對齊規則擋下。`src/train-baseline.json` 保存本輪寫入前讀取的 87 個既有列車檔案雜湊；檢查器逐檔確認未變，不自動重建基準。

實際輸出見 [src/check-output.txt](src/check-output.txt)；版面驗收見 [src/qa/layout-check.txt](src/qa/layout-check.txt)。

```text
PASS yuyu-hq-site.json | 物件數 47 | PNG 4800 × 3756
PASS yuyu-hq-floor-1f.json | 物件數 46 | PNG 3264 × 2950
PASS yuyu-hq-floor-2f.json | 物件數 73 | PNG 3264 × 2950
PASS yuyu-hq-floor-3f.json | 物件數 57 | PNG 3264 × 2950
PASS yuyu-hq-floor-4f.json | 物件數 51 | PNG 3264 × 2950
PASS yuyu-hq-floor-rf.json | 物件數 31 | PNG 3264 × 2872
PASS yuyu-hotel-floor-1f.json | 物件數 72 | PNG 3200 × 2232
PASS yuyu-hotel-floor-2f.json | 物件數 79 | PNG 3200 × 2388
PASS yuyu-hotel-floor-3f.json | 物件數 79 | PNG 3200 × 2388
PASS 跨圖 id、房間不重疊、樓梯電梯逐層對齊、走道與門淨寬（最小 1.5m）、33 席 E01–E33、24 間唯一房號
PASS 總圖與樓層輪廓／大廳投影一致；200m 月台與車庫、188m 編組；兩條 2m 路線完整掃掠
PASS JSON → scene → SVG／PNG 指紋一致，每個物件均有繪圖指令
PASS 9 張 PNG 重新 raster 後 IDAT 完全一致（實際像素核對）
PASS 既有列車 87 個檔案 SHA-256 完全未變
PASS 反例自測 25/25（重複、越界、重疊、跨層核心、窄道、員工、房號、碰撞、路線、投影）
PASS 全部通過 | 9 份 JSON | 總物件數 535
```
