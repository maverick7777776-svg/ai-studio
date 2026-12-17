# 餘裕之境的分區漫遊

從專案根目錄執行 `python3 -m http.server 8080 --directory dashboard`，在瀏覽器開啟 `http://localhost:8080/office3d.html`。左上角換區，右上角切換漫遊、目前場景剖面與鳥瞰。首頁按鈕回入口，問號可查看工作站及同事。按 M 選區、Q 選站、E 互動、R 回入口，WASD 搭配拖曳視角，Shift 加速。手機左側拖曳走動，右側轉向，雙指縮放。從 1F 地毯前進會開門到金融街。

## 場景生命週期

- 預設入口只建立一個 Three.js renderer。每個區域建立自己的 Scene、材質及幾何。切區時釋放前一區與教材模型、圖表參照及 render lists。名冊、研究資料、共用程式與本機紀錄跨區保留。
- `studio/places.js` 決定空間及工作站，沿用 `world/zoning.js` 的識別碼。新增區域必須同時檢查角色名冊、碰撞、戶外與室內站名的對應及直式取景。
- `kit.js` 批次繪製重複物件，`people.js` 計算人物關節及工具，`equipment.js` 建構設備，`walls.js` 從工作台資料繪製螢幕，`controls.js` 處理輸入、視角及工作台介面。教材以一座模型台切換。操作者進入靠牆近景會隱藏自身模型以免遮擋。
- 互動紀錄存在此瀏覽器。正式作業仍需人工確認，無交易或對外派單。交易室快照及聯準會預測均標示資料日期。原集檔未入庫時，讀者看到登記卡。研究資料的未核對與缺漏標記保留。
- `?area=RF` 等參數指定區域，`?classic=1` 可回到原全園版。原有 `still`、`shot` 入口保持原流程。單檔版只包含分區漫遊模式。

## 驗收與離線打包

在倉庫根目錄執行。Node 依賴使用 lockfile。瀏覽器檢查使用 Python 3、Playwright 與支援 WebGL 的 Chromium，可用環境變數 `CHROMIUM` 指定執行檔。預設使用 Playwright 安裝的 Chromium。

```sh
npm ci --ignore-scripts
node --test tests/office-studio.test.js
python3 tools/studio/capture.py --out captures
python3 tools/studio/workflow.py captures/workflow
python3 tools/studio/navigation.py captures/navigation.json
python3 tools/studio/offline.py AI-Studio.html
```

- capture 在 localhost 啟動唯讀靜態站，逐區點選選單。透過 Playwright 保存瀏覽器原畫面與幾何、鏡頭、HUD 數值。截圖時將動畫時鐘分步推進，使軟體渲染也能截到開門瞬間。手機使用直式 viewport 及觸控事件模擬，無法由此推算實機幀率。
- workflow 由空白瀏覽器資料開始，檢查 14 集、4 站、會議、派工、作品、生活、巡檢、兩種簡報牆、證據桌、重載及登記卡。navigation 驗證方向、觸控、換區資源量與 HUD。各腳本使用隔離的瀏覽器上下文。
- offline 從同一個入口收集 JS、CSS、研究資料及兩本對應館藏。外部來源連結仍須上網。製作單檔時不更動原始資料。用支援 WebGL 的瀏覽器開啟下載的 HTML。瀏覽器對本機檔的儲存權限因裝置而異。
