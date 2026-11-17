# 《夜航列車》2D 建築平面圖

這十三張圖供後續建立可走動的原創 3D 遊戲場景使用。每張正式 PNG 均有同名 JSON；**JSON 是物件座標的唯一依據**。程式直接讀 JSON 產生共用繪圖指令，再輸出 SVG 與 PNG，沒有使用圖片生成模型推測位置。

| 圖片／資料 | 內容 | 世界範圍 | PNG 像素 | 物件數 |
| --- | --- | --- | --- | --- |
| [train-overview.png](train-overview.png)／[JSON](train-overview.json) | 由西至東：觀景圓頂車、圖書車、餐車、工作車、郵務車、臥鋪車、唱片車、檢修車、守車；車門、走道及八段風擋 | 188 × 3 公尺 | 12288 × 1260 | 202 |
| [car1-dome.png](car1-dome.png)／[JSON](car1-dome.json) | D01–D24 可預約座位、L01–L06 天花燈、H01–H04 暖氣、W01–W12 固定窗、乘務員站位、行李架、樓梯與上層平台 | 20 × 3 公尺 | 2880 × 1424 | 83 |
| [platform-door.png](platform-door.png)／[JSON](platform-door.json) | 燈籠渡口的車廂局部、車門、踏板、月台邊緣、安全線、出口、坡道與街道行走路線 | 28 × 18 公尺 | 3232 × 2832 | 35 |
| [patrol-route.png](patrol-route.png)／[JSON](patrol-route.json) | 車長從守車 P01 往西走到 1 號車 P10；十個巡檢點、順序、檢查內容與對象 id；路線長 174 公尺 | 188 × 3 公尺 | 12288 × 1550 | 220 |
| [train-exterior.png](train-exterior.png)／[JSON](train-exterior.json) | 車頂俯視與南側立面；車頭、九節車體、連結器、圓頂、通風器、排煙帽、折疊集電器、門窗 | x188 × y3；立面 x188 × z5 公尺 | 12288 × 1920 | 332 |
| [car2-library.png](car2-library.png)／[JSON](car2-library.json) | 書架 SH01–SH04、CAT 卡片目錄櫃、閱讀桌 RD01–RD04、閱讀座 R01–R08 | 20 × 3 公尺 | 2880 × 1640 | 78 |
| [car3-dining.png](car3-dining.png)／[JSON](car3-dining.json) | BAR 吧台、PREP 廚房備餐區、SINK 洗滌台、餐桌 DT01–DT04、座位 T01–T08 | 20 × 3 公尺 | 2880 × 1640 | 76 |
| [car4-work.png](car4-work.png)／[JSON](car4-work.json) | 製圖桌 DR01–DR04、工作座 K01–K04、BOARD 委託板、MAP 圖紙櫃、WORK 共用工作檯 | 20 × 3 公尺 | 2880 × 1640 | 72 |
| [car5-mail.png](car5-mail.png)／[JSON](car5-mail.json) | SORT 分信格、DESK 分信工作檯、COUNTER 櫃台、包裹架 PK01–PK03 | 20 × 3 公尺 | 2880 × 1640 | 67 |
| [car6-sleeper.png](car6-sleeper.png)／[JSON](car6-sleeper.json) | 包廂 CP01–CP05、可預約床位 B01–B05、包廂滑門、南側走道、床前通道與兩端轉接 | 20 × 3 公尺 | 2880 × 1640 | 98 |
| [car7-record.png](car7-record.png)／[JSON](car7-record.json) | GRAM 留聲機、唱片櫃 VIN01–VIN03、聆聽座 M01–M08、PLAYER 試聽操作檯 | 20 × 3 公尺 | 2880 × 1640 | 74 |
| [car8-repair.png](car8-repair.png)／[JSON](car8-repair.json) | 工作檯 BENCH1／BENCH2、TOOLS 工具牆、PARTS 零件櫃 | 20 × 3 公尺 | 2880 × 1640 | 65 |
| [car9-caboose.png](car9-caboose.png)／[JSON](car9-caboose.json) | DUTY 車長值勤台、LOG 紀錄櫃、REST 休息鋪、LOCK 置物櫃、W16／W17 瞭望窗、OBS 後端觀察平台 | 20 × 3 公尺 | 2880 × 1640 | 65 |

總平面與巡檢圖刻意保持一排等比例，請以原尺寸開啟並水平捲動閱讀。所有圖都有圖名、指北針、公尺比例尺及 0.5 公尺淡格線；繁體中文使用已確認可用的微軟正黑體。原圖文字為 17–52 像素。

## 座標與建模規則

- 單位為公尺，原點是**平面圖框**左下角；圖名、表格與比例尺所在的紙面留白不屬於世界座標。x 向東、y 向北，北在上。
- 矩形的 `x`、`y` 是左下角，`寬` 沿東西方向，`深` 沿南北方向。所有空間數值，包括選填的高度、標高及淨寬，均對齊 0.5 公尺格。
- `高` 是物件本身高度，`標高` 是物件底部高度，未指定標高的主層設備以當地地面為基準。`車序`、`順序` 是整數編號，製圖像素不是公尺。
- 牆、窗、門、護欄、月台邊緣與安全線採零厚度定位線。線的可見粗細是製圖樣式，不是額外的 JSON 幾何。建立牆厚時，車牆向外側加厚，維持標示淨寬。窗為固定窗；只有標示門的開口可以通行。
- 車門與連通門均為滑門，沒有侵占走道的開門掃掠區。每節南北各有兩扇上下車門，門前支道接中央走道。風擋長、寬均為 1 公尺；十八個車端中，最西與最東端封閉，其餘十六個車端有連通門。
- 列車各車起點為 `x = 21 × (車序 − 1)`，每節 20 × 3 公尺。九節加八段 1 公尺風擋，總長為 188 公尺。總圖與巡檢圖使用完全相同的座標；1 號車放大圖不用位移即可重合，門位置也相同。
- 1 號車的中央走道為 `y = 1…2`，淨寬 1 公尺。座位南側 D01–D12、北側 D13–D24，各排由西往東編號。燈為天花定位點，不占主層走道。`DOME` 是上層圓頂投影；`ST01` 樓梯向東上行 1.5 公尺至 `ST02` 上層平台。樓梯踏線為符號，未把踏步細節當成額外物件。
- 月台圖使用獨立的局部座標。車廂只截取 10 公尺，兩端剖切線表示仍向外延續。踏板南北長 0.5 公尺、東西淨寬 1 公尺，跨接車門與月台。踏板的 `通行方向: 南北` 表示驗證其東西淨寬，不能把 0.5 公尺跨距誤當成走道寬度。
- 月台、車門地板與踏板平接於標高 +0.5 公尺；街道標高 0。坡道長 6 公尺、淨寬 1.5 公尺、落差 0.5 公尺，坡度 1:12。安全線距月台邊緣 1 公尺。
- `類型: 路線` 的 `點` 是依行進順序排列的世界座標。其 `x`、`y` 為所有點的左下界，`寬`、`深` 為 0；真正折線由 `點` 決定。巡檢點另有 `順序`、`檢查內容` 與 `對象`，可直接連到遊戲觸發器。
- 零尺寸的燈與巡檢點以圓形符號顯示定位，不代表圓形碰撞體。家具與立燈底座按 JSON 的實際矩形範圍繪製。走道、安全線、路線、圓頂投影及圖框外標註不應建立實體碰撞體。

### 第 2–9 節內部平面

- 延用原有 JSON 欄位；`車序` 與 `總圖原點` 記錄局部座標到總圖的轉換：`總圖 x = 本圖 x + 21 × (車序 − 1)`，y 不變。車體、上下車門與端部連通門均由 `train-overview.json` 讀取，車門的 `總圖id` 可追溯來源。第 2–9 節南北側門為局部 x=1、18；第 1 節仍是 x=1、18.5，未更動。
- 各新內裝皆有 L01–L06 天花燈、H01–H02 暖氣、S01 乘務員站位、南側 W01–W08 與北側 W09–W16 固定窗。守車另有東端 W17 瞭望窗。L/H/W/S 是各圖內的設備編號，跨圖引用需同時指定檔名。
- R／T／K／M 為閱讀／餐桌／工作／聆聽座，`編號` 與 id 相同，餐桌座位另以 `餐桌` 指向 DT id。臥鋪 B01–B05 為五張 2×1m 單人鋪，均有 `可預約: true`、`包廂`；包廂的 `床位` 反向指向床。座位／床位編號在九節內裝間不重複；1 號車的 B01 行李架不屬床位。
- 一般中央走道 y=1…2；臥鋪車側走道 y=0…1。臥鋪兩端轉接區 x=0…3、17…20，北側門支道 x=1…2、18…19 延伸至 y=3；每間包廂床前通道為 2×1m，透過 1m 滑門連到側走道。所有通路、門與端部轉接的淨寬都至少 1m，圖上另標主走道尺寸。
- 包廂框線表示房間範圍，不是地面家具；`隔牆` 為零厚度實體定位線。床、家具、乘務員站位與暖氣不能侵入走道。後端觀察平台 x=19…20、y=0…3，已包含於守車既有 20m 長度內；車尾護欄封閉。

### 外觀雙視圖與立面格式

- 每個外觀物件必填 `視圖: "俯視"` 或 `視圖: "立面"`。紙面上方為 x/y 車頂俯視，下方為 x/z 南側立面，兩者以相同 64px/m 對齊 x；紙面上下間距不是世界座標。
- 俯視仍用 `x`、`y`、`寬`、`深`。**立面使用 `x`、`z`、`寬`、`高`，不填 `y` 或 `深`**。z 是底部相對車內地板基準的高度，`高` 是沿 z 的物件高度，單位皆為公尺。立面圖框 `範圍.高 = 5`；各視圖軸與範圍另在根層 `視圖` 陣列宣告。圖框留有頂部餘量，車體與設備最高為 4.5m。立面必要欄位以 z／高取代平面規則的 y／深。
- 外觀 id 加 TOP-／EL- 前綴。車門的 `來源` 指向總圖門 id；窗的 `來源圖`／`來源` 指向各節內裝 JSON 和 W 編號，全部由程式投影。每側九節共 18 扇上下車門；俯視標出南北共 36 扇，南立面標出 18 扇。
- 車體檐高 z=3m，普通屋頂 z=3…3.5m；1 號車 DOME x=2.5…17.5、z=3…4.5，與既有內裝圓頂投影／標高一致。C2–C9 通風罩 z=3.5…4，C3 排煙帽與 C8 收起的折疊集電器最高 4.5m。既有總圖 `高:4.5` 解作車體含屋頂設備的最大外包高度。設備是原創設計外包框，內部機械細節不在這批圖的範圍。
- 南立面門底 z=0、高 2.5m；固定窗底 z=1、高 1.5m。連結器俯視與總圖 1×1m 風擋重合，立面車鉤 z=0.5…1。短鼻車頭包含在第一節 x=0…1，沒有加長或位移列車。

## 重新產生

需求：Windows、Node.js 18 以上、內建 Windows PowerShell／System.Drawing，以及 Microsoft JhengHei 字型。不需 npm 套件、網路、帳號或外部服務。此環境已實際以 Node.js 24 與上述字型產生並檢查完成。

本輪只重新設計／繪製新增九份資料；在工作區根目錄依序執行：

```powershell
node reference/train/plans/src/design.mjs --new
node reference/train/plans/src/render.mjs --new
node reference/train/plans/src/check.mjs --self-test --report
powershell.exe -NoProfile -ExecutionPolicy Bypass -File reference/train/plans/src/preview.ps1 -NewOnly
powershell.exe -NoProfile -ExecutionPolicy Bypass -File reference/train/plans/src/qa-layout.ps1
```

`design.mjs --new` 呼叫 `design-more.mjs`，先完成九份設計 JSON。`render.mjs --new` 呼叫 `render-more.mjs`，只讀 JSON 建立 scene，沿用 `raster.ps1` 產生 PNG。只改 JSON 時可略過 design 步驟，避免重設手動設計。

如要從現有十三份 JSON 全部重新繪圖（會重寫舊 PNG，但不重設 JSON）：

```powershell
node reference/train/plans/src/render.mjs
node reference/train/plans/src/check.mjs --self-test --report
powershell.exe -NoProfile -ExecutionPolicy Bypass -File reference/train/plans/src/preview.ps1
```

如要從程式化的原始設計**重設第一批四份 JSON**，使用不帶旗標的 design 指令。這一步會覆寫手動編輯的 JSON，本輪沒有執行：

```powershell
node reference/train/plans/src/design.mjs
```

`render.mjs` 先讀取 JSON 生成 `src/rendered/*.scene.json`；`raster.ps1` 用相同指令與指定字型繪製 PNG。`src/rendered/*.svg` 也是同一份指令的向量版本，方便放大查閱。PNG 內嵌來源 JSON 與繪圖指令的 SHA-256 指紋，檢查器會核對，避免改了 JSON 卻沿用舊 PNG。PowerShell 腳本使用 UTF-8 BOM，避免 Windows PowerShell 誤判繁體中文編碼。

所有輸出均在本資料夾內。`src/qa/*.jpg` 是直接裁切或縮小原始 PNG 的目視驗收證據，不是替代座標資料；正式圖請使用根目錄的十三張 PNG。新增九張各有預覽；外觀另有 `exterior-west/middle/east.jpg` 三段雙視圖近照。`src/check-output.txt` 保存實際檢查輸出。

## 檢查與目視驗收

`check.mjs` 檢查必要欄位、id 唯一性、0.5 公尺格、非負值與圖框範圍、門的淨開口、通行區幾何淨寬至少 0.9 公尺、地面家具互穿、家具／牆窗侵入走道、通行區連通、門與通行區連接、路線完整淨寬掃掠及路線點的可走性。這組設計實際最小淨寬為 1 公尺。

路線採正交線段，以完整寬度檢查碰撞，並用 0.125 公尺間距檢查通行面的覆蓋。另檢查編組位置、車門數量、風擋、座位與設備編號、月台跨接、巡檢順序、跨圖一致性、PNG 尺寸／指紋、SVG 與繪圖指令逐項一致，以及每個物件是否確實送進繪圖流程。

保留原八組反例自測：重複 id、越界、偏離格線、走道過窄、家具堵塞、橫牆阻斷、牆封住門，以及離開通行面的巡檢路線。另加二十組新圖反例，涵蓋立面超高／負高度／格線／混軸、缺少視圖、設備雙視圖錯位、俯視越界、書架堵道、家具互穿、餐座／床位編號重複、床位不可預約、側走道不足、隔牆封包廂門、平台越界、內裝門錯位／缺漏、立面門窗錯位與跨車編號重複。合計 28/28 通過。

`check-more.mjs` 由主檢查器呼叫，另核對九節內裝所有邊界車門與總圖的門數、位置、方向與尺寸，外觀門窗對各來源逐一投影、屋頂設備的雙視圖 x／寬、圓頂原有幾何、各車主要家具與設備編號、床位預約與包廂連結、跨車座位／床位編號不重複。立面單獨驗證 z／高與範圍，不套用平面走道碰撞規則。

`src/legacy-hashes.json` 保存本輪開始前既有四組 PNG／JSON 的 SHA-256；主檢查器核對八個檔案均未變動。`qa-layout.ps1` 使用與光柵程式相同的 System.Drawing 字型量測，確認新九張所有文字與幾何都在畫布內，結果存於 `src/qa/layout-check.txt`。

第一批已檢視總圖／巡檢裁切、圓頂車、月台。第二批已開啟八張內裝預覽和外觀西／中／東三段雙視圖裁切，確認窗門、包廂、編號、家具及走道。端門標籤與尺寸線已錯開，繁體中文字型正常，圖名、尺寸、比例尺及北針均在畫布內。截圖證據由 PNG 直接裁切／縮小，保存在 `src/qa/`。

實際執行 `node reference/train/plans/src/check.mjs --self-test --report` 的輸出：

```text
PASS train-overview.json | 物件數 202 | PNG 12288 × 1260
PASS car1-dome.json | 物件數 83 | PNG 2880 × 1424
PASS platform-door.json | 物件數 35 | PNG 3232 × 2832
PASS patrol-route.json | 物件數 220 | PNG 12288 × 1550
PASS train-exterior.json | 物件數 332 | PNG 12288 × 1920
PASS car2-library.json | 物件數 78 | PNG 2880 × 1640
PASS car3-dining.json | 物件數 76 | PNG 2880 × 1640
PASS car4-work.json | 物件數 72 | PNG 2880 × 1640
PASS car5-mail.json | 物件數 67 | PNG 2880 × 1640
PASS car6-sleeper.json | 物件數 98 | PNG 2880 × 1640
PASS car7-record.json | 物件數 74 | PNG 2880 × 1640
PASS car8-repair.json | 物件數 65 | PNG 2880 × 1640
PASS car9-caboose.json | 物件數 65 | PNG 2880 × 1640
PASS 跨圖座標、車門位置與列車共用物件一致
PASS 九節內裝門位、外觀雙視圖門窗投影、圓頂與跨車座位／床位編號
PASS 既有四組 PNG／JSON 的 SHA-256 均未變動
PASS 檢查器反例自測 8/8（重複、越界、格線、窄道、家具、牆、封門、錯誤路線）
PASS 新圖反例自測 20/20（立面、混軸、設備碰撞、床位、隔牆、門窗投影與跨車編號）
PASS 全部檢查通過；最小通行淨寬 1 公尺（門、風擋、踏板皆納入）
```

本次依指定範圍只操作 `reference/train/plans/`，未執行 commit 或 push。工作區 `.git` 原先指向無效的工作樹位置，無法取得分支與 Git 差異；未嘗試修復或更改 Git 設定。沒有執行會重新產生工作室其他檔案的全域 `npm run verify`，本項目以以上專用檢查驗證。

## 1 號觀景圓頂車 v2・夜空畫廊

新增 [car1-dome-v2.png](car1-dome-v2.png)／[car1-dome-v2.json](car1-dome-v2.json)，共 **94 個物件**，PNG **2880 × 1424**。連同上面十三組原圖，目前共十四組；舊版 `car1-dome.json`／`car1-dome.png` 保持原始 SHA-256。

- 圖名為「1 號觀景圓頂車（v2・夜空畫廊）」。範圍 20×3m，中央走道 y=1…2、淨寬 1m；四扇上下車門、東端連通門、ST01 樓梯、ST02 上層平台、DOME 與 W01–W12 全部直接沿用舊版物件，座標及尺寸不變。
- D01–D12 南排、D13–D24 北排，各六組、每組兩席。每席為低背旋轉躺椅，外接保留框 0.5×1m、對齊 0.5m 格，南排 y=0…1、北排 y=2…3。淡虛線為含斜擺／旋轉的保留範圍；實線椅身符號斜擺 30°，箭頭朝窗外。T01–T06 南排、T07–T12 北排為直徑 0.5m 小圓几，實際位於同組兩席之間；座位以 `共用圓几` 指向 T id，圓几以 `座位` 列出兩席，雙向核對。
- 角度採椅軸與正反面分開記錄：`朝向角` 僅填 30 或 -30（度），0＝朝北、順時針為正。南排 `朝向反轉:true`，北排為 false；觀看方向為 `(sin θ, cos θ) × (反轉 ? -1 : 1)`。這讓兩排均朝窗外，且保留指定的 ±30° 椅軸欄位。根層 `角度約定`、各椅 `備註` 與 PNG 圖例均明示此約定。
- 移除 L01–L06。LS01／LS02 是南北窗台下間接光帶（標高 0.5m），LC01／LC02 是南北頂棚邊間接光帶（標高 3m），均為 `類型:"光帶"`、2700K 暖光。兩種光帶都沿牆、平面投影局部重合；細實線表示 LS、金色寬虛線表示 LC，線寬為製圖符號，沒有額外平面厚度。圓頂中央保留夜空視線。
- H01–H04 移至組間牆邊。西端迎賓角含 WC01 小服務台、其西側台後 S01 站位，以及貼西牆的 B01 行李壁櫃；各物件與門前支道、中央走道均無重疊。

只重新產生 v2（先設計 JSON，再由 JSON 製圖）：

```powershell
node reference/train/plans/src/design-v2.mjs
node reference/train/plans/src/render.mjs --v2
node reference/train/plans/src/check.mjs --self-test --report
powershell.exe -NoProfile -ExecutionPolicy Bypass -File reference/train/plans/src/qa-v2.ps1
```

`design-v2.mjs` 讀舊版並另存 v2；只手動改 v2 JSON 時略過這一步。`render.mjs --v2` 只輸出 v2 的 PNG、SVG 與 scene。主檢查器的預設清單已包含 v2，因此不帶旗標的 render 現在會重繪全部十四張；本次使用 `--v2`，保留全部既有圖檔。

`check-v2.mjs` 由 `check.mjs` 呼叫，檢查 24 席唯一編號、南北各六組、每組雙席與單一圓几的雙向連結及實際位置、圓形尺寸、斜角／觀看方向、低背與外接框、全通路 ≥1m、與舊版相同的門窗／樓梯／平台／圓頂、無吊燈、南北兩層間接暖光、四組暖氣與迎賓角台後關係。圓几、服務台與壁櫃也加入既有地面碰撞檢查。SVG／scene 逐項重算比對 JSON，PNG 檢查尺寸及 JSON／scene 指紋。

保留既有 8＋20 組反例，另加 v2 28 組，合計 **56/56 通過**。本次實際檢查結果：

```text
PASS car1-dome-v2.json | 物件數 94 | PNG 2880 × 1424
PASS 既有四組 PNG／JSON 的 SHA-256 均未變動
PASS 檢查器反例自測 8/8
PASS 新圖反例自測 20/20
PASS 圓頂車 v2 反例自測 28/28
PASS 全部檢查通過；最小通行淨寬 1 公尺（門、風擋、踏板皆納入）
PASS car1-dome-v2 text and geometry inside canvas; PNG preview saved
```

完整十四張檢查輸出在 [src/check-output.txt](src/check-output.txt)。已開啟正式 PNG 目視檢查座位方向、編號、圓几、迎賓角、門窗、樓梯與光帶；PNG 直接縮圖的驗收證據是 [src/qa/car1-dome-v2-preview.jpg](src/qa/car1-dome-v2-preview.jpg)，字型量測與畫布邊界檢查在 [src/qa/car1-dome-v2-layout-check.txt](src/qa/car1-dome-v2-layout-check.txt)。本輪所有寫入均限定於 `reference/train/plans/`，未執行 commit、push 或全域 verify。
