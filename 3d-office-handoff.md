# 3D 等角辦公室：交接筆記（未寫程式）

來源：ai-studio 名冊／制度那串，2026-11-01。只做了調查與設計，沒有提交任何程式。

## 已確認的事實
- 看板資料：`tools/lib/dashboard.mjs` 的 `collectDashboardData()`；模板用 `/*__STUDIO_DATA__*/null` 佔位，`buildDashboard()` 寫出 `dashboard/index.html`。`studio serve` 提供 `/data.json`（可輪詢），但 .js 檔目前回 `application/octet-stream`，要加 js 的 content-type。
- 每個角色有 `department`、`post`、`state.status`（working/waiting/done/error）、`state.mood {kind, text}`、`state.message`。
- mood 種類（studio.config.json 的 moods）：working.daily；waiting.daily/queue/approval；done.daily/rejected/approved；error.scolded/suspended/daily。姿勢可依 kind 加文字關鍵字判斷，例如「打盹／趴在／補眠」為打盹，「摸魚／手遊／追番／接龍／偷瞄」為摸魚，「奶茶／咖啡／泡麵…」為吃點心。
- 部門（6 個，studio.config.json 的 departments）：老闆直屬 3 人、專案部 4 人、研發部 3 人、品質部 6 人、設計內容部 4 人、帳與情報部 3 人。
- Three.js：npm 可下載。r160.1 是最後一版附 UMD `build/three.min.js`（全域 THREE），可以 vendoring 到 `dashboard/vendor/`，直接用 file:// 開也能跑（MIT，要附 LICENSE）。r161 以後只有 ES module，file:// 開不了。

## 設計草案（可參考）
- 正交相機做等角視角，只允許在 15° 到 75° 之間旋轉，牆面就一直在後面。滾輪縮放。
- 部門分成 3×2 區，每區 3×2 個座位，主管座位放大，每區立一塊部門牌。
- 小人用 capsule、sphere、圓角盒組成，大頭，大眼睛帶白色高光，黑外套配部門色絨毛領（MeshPhysicalMaterial 的 sheen），奶油白 T 恤。
- 燈光：暖色主光帶 PCFSoft 陰影，冷色半球補光，後方冷色輪廓光，ACES 色調映射。
- 牆面做奶油白雲朵浮雕，加紫色愛心和星星（ExtrudeGeometry 帶 bevel），配圓潤的盆栽。
- 畫風目標見 ai-studio `references/README.md` 第 4-3 節（Quan 自己的圖）。他人作品只借概念。
