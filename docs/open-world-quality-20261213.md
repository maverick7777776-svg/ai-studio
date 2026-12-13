# 虛擬工作室質感批（2026-12-13）

結論：planned 7 項全落地、兩支新影片技巧應用、原文研究成對一起呈現。未直接改 main，14 集鎖定不動。

## planned 7 落地（只學方法自寫，不導入外部程式）
- Scrollytelling／GSAP 方法：展示廳捲動敘事頁、scrollProgress。
- 鉅墨：mohistTaskFor 逐區任務卡，角色對話顯示技能與產出。
- PixiJS 方法：小地圖分層 minimapLayers。
- SkyOffice 方法：roomSync 房間在場同步狀態機。
- Howler 方法：Web Audio 空間音效 spatialAudio，點擊才出聲。
- ai-office 方法：等角檢視切換 isometricProject。

## 兩支影片技巧
- GPT 6.3 駕駛：黃金時刻逆光、霧、濕路反射、光暈、長影、第一人稱導覽按鈕。
- 廢棄泳池：拱窗光束、灰塵粒子、積水反射、材質陰影、明暗、手電筒。
- 原文保原樣（原檔不進公開 repo，只登記索引），研究 linksTo 原文，藏經閣成對並排一起呈現、不混寫。

## 質感與效能
- 台灣時間光線預設 lightingPreset，材質寫入 plan.quality。
- 手機粒子封頂 60、桌面 160、減動效 0 粒子關光暈，省流量關濕反光。
- 介面玻璃面板、陰影、44px 按鍵、面板收合。

## 驗收
- open-world 測試 15 項、全測試 115 通過 0 失敗 4 跳過（環境缺工具）。
- 畫面實拍：本環境無 Playwright／Chromium，未實拍，不宣稱畫面驗收通過。請 serve 後開 open-world.html 拍黃昏光、光束、導覽、等角、手機寬度。
