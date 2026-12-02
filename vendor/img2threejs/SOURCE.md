# img2threejs 參考圖轉 Three.js 技能（來源說明）

- 來源：`img2threejs/img2threejs`，2026-12-02 每日外部成果整合帶回（GitHub 約 2.2 萬星）
- 版本：commit `0c0c49bc168e648dbaf9c8c080474de0b3a941b6`（2026-11-05），技能版本 2.0.1
- 授權：Apache-2.0（見同資料夾 LICENSE），免費可用、可改，需保留授權與來源
- 收錄範圍：SKILL.md、CLAUDE.md、README、CHANGELOG、grimoire/（各階段做法文件）、forge/（Python 腳本，不含 tests/）、docs/、skills/、scripts/、bin/。原檔未改動。
  - **沒收**：`integrations/`（角色 GLB 管線與影像辨識，要另裝套件並從 Google 下載 MediaPipe 模型）、`.github/`、`assets/`（贊助商圖）。
  - 作者的展示作品（含知名遊戲、電影角色的重建）在另一個 repo，**沒收也不參考**。

## 它做什麼

把參考圖裡的「一件物體或角色」用純程式（基本形體、程序材質、生成幾何）重建成 Three.js 模型，不是掃描、不下載模型檔。五個階段，每階段有關卡：
1. intake：讀圖、列細節清單、定品質合約
2. spec：寫雕塑規格（部件、比例、材質）
3. build：產生 Three.js 工廠程式
4. review：渲染截圖和參考圖並排比對，自我修正
5. rig：需要動畫時加骨架與掛點

## 為什麼對工作室有用

Quan 的規則：做 3D 前先出 2D 圖，再照圖做 3D；他也不滿意過 3D 和 2D 原畫差太多。這套流程正好補這段：**核准的 2D 原畫裡的家具、道具、招牌，照圖用程式重建，再並排比對直到夠像**。可以用在餘裕之境大樓的室內道具。

## 靜態安全審查（2026-12-02）

- `forge/` 只用 Python 3.10 標準函式庫，沒有網路連線、沒有遙測。
- `forge/stage3_build/emit_target.py` 會用子程序執行轉檔目標（只在指定 `--target` 時）。
- `bin/img2threejs.mjs` 是安裝器，會在 `~/.claude` 等處建捷徑。**不要執行**；要裝到 Quan 電腦須先經他同意。直接讀 `vendor/img2threejs/SKILL.md` 照做即可。

## 給哪些角色用

| 角色 | 什麼時候用 |
|------|-----------|
| 展圖匠（frontend） | 照核准 2D 原畫重建大樓道具、家具、招牌；交件前跑第 4 階段並排比對 |
| 彩圖師（artist） | 出 2D 原畫時順手列「細節清單」（第 1 階段），讓 3D 照得準 |

## 工作室注意

- 只重建 Quan 核准的原創 2D 圖，不重建別人的作品或知名角色。
- 角色本體依 Quan 規則不做真人化；這套用在物件為主，角色要用先問。
- 大樓場景整體仍以 `docs/YUYU-FRAMEWORK.md` 為準；這套是單件物體的工具。
