# 虛擬工作室翻新第二批（最高配優化）

結論：修 PR #114 三項、開放世界接進現有 3D 餘裕之境、不做三套世界兩套書目。身高體重作息為虛擬老闆角色，留在公開庫。

## 修復
- 120Hz 走路速度：`moveBoss` 改 dt 秒數驅動（4.2 格/秒、dt 封頂 0.05s），60/120Hz 同一秒同距離，測試鎖定。3D 橋接同理 3.2 m/s。
- 小地圖位置：平面頁 draw 全用同一 ox/oy/scale（健身標籤、白鶴不再用主畫布座標）；核心 `worldToMap` 等比映射測試四角中心；3D 小地圖單一 transform 畫本層房間與角色。
- 測試入正式測試：`package.json` test 加入 `tests/open-world.test.mjs`（8 項）。

## 接進現有 3D（dashboard/open-world-bridge.js）
- office3d.html 載入橋接：右下「老闆操控」開關，操控現有大掌錨在現有大樓走動，碰撞沿用 `__navBlocked`、沿牆滑動、邊界封頂。
- 走近 2m 開對話、走開 4m 結束（遲滯），面板＋角色泡泡；WASD/方向鍵/手機 44px 按鍵。
- 健身房接 7F 現有健身房、藏經閣接投資研究圖書館（archive）；十區、里程面板（今日分數/上限 25、暫行計分、localStorage、離線同刺激只結算一次）、一套書目列表。
- 效能/手機/減動效：橋接 rAF 只在操控時跑、頁面隱藏不移動、prefers-reduced-motion 關動畫；3D 本體已有自動降解析度與光源預算不動。

## 一套書目
books.json v2：單一 catalog、每本 kind=original|research、14 集 locked 不要動；含 GitHub 技能清單與 Claude 191 Skill 對照研究條目。

## 技能/影片運用
WorkAdventure 走近規則、AI Town 記憶日程（結算防重）、three.js 效能、Tiled plan 單一真版本、wger/free-exercise-db 健身結構、anthropics/skills 盤點格式、仙俠浮島紅橋藏經閣、水晶宮玻璃光線、平面變 3D。只學方法不抄。

## 缺口（誠實標）
- 主分支既有 6 個測試失敗：本環境克隆內容觸發執行風險檢查，未執行 repo 既有程式，無法在此重跑定位；需 Claude/Codex 在專案內跑 npm test 定位修復，或 CI 證據。本批新測試在獨立暫存區實跑。
- 畫面截圖：未實拍 3D 操控/小地圖/健身面板/手機寬度，不宣稱畫面驗收；serve 後開 office3d.html 點「老闆操控」實拍。
- 健身公式三項仍 provisional；里程計分為暫行值 config 可調。
