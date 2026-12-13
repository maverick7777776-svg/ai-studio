# 虛擬工作室翻新第一批 P0（開放式世界＋健身房）

使用者 2026-12-13 批准開工，範圍更正：AI 伺服器 14 集先放圖書館、不要動、不做拆解塔。本批主要是健身房與開放式世界，應用圖書館技能影片與 Muse／GPT／Claude 技能翻新。

## 本批交付
- `dashboard/open-world.html`：老闆角色 WASD／方向鍵／手機按鍵移動，走近 2 格開對話、走開 4 格結束，區域標籤、小地圖、快速跳藏經閣／健身房／主館。
- `dashboard/world/plan.json`：單一真版本（平面圖變 3D 方法），浮島分區、紅橋連接（仙俠影片方法）、每區不同風格玻璃光線（水晶宮方法）。
- `dashboard/world/world-core.mjs`：純函式移動／對話遲滯／區域／結算防重複，可測。
- `dashboard/library/books.json`：藏經閣原文區／研究區分區骨架，原文保原樣、研究放結論；14 集只登記。
- `dashboard/gym/gym-config.json`：健身房一層十區、170cm／65kg、23:00–06:00 睡、06:30 跑、離線同刺激只結算一次；蛋白質／熬夜／800 大卡等未定案公式放 config 標 provisional、不寫死，SMM／體脂 null 不編造。
- `tests/open-world.test.mjs`：移動邊界、對話距離、區域分區、十區作息、結算防重複、圖書館分區。

## 技能應用對照
GPT 大腦規則／風險、Claude 工匠架構、Muse 手腳驗收巡檢、Duet 先驗證據；鉅墨玩法檢查、平面變 3D、仙俠浮島紅橋藏經閣、水晶宮玻璃光線、Scrollytelling 後續導覽預留、健身 57 筆文獻證據層。只學方法，不抄內容設計文案程式。

## 驗收／截圖說明
- 邏輯測試：`node --test tests/open-world.test.mjs`
- 畫面：用 `npm run serve` 後開 `/open-world.html`，或雙擊檔案（書目 fetch 需伺服器，畫布有 fallback）。截圖須由驗收者在瀏覽器實拍：主館、走近對話、藏經閣、健身房十區、手機寬度。未附實拍前不宣稱畫面驗收通過。

## 未完成缺口
- 尚未把 P0 併入既有 office3d 萬錨島 3D（本批獨立頁驗證互動，避免一次推翻）；下一批接 roster／roles home 座標與三鏡頭。
- 健身公式三項待定案、小遊戲與結算引擎未做；圖書館翻書搜尋未做；STATUS 12/07 更新未做。
- 手機真機 fps、減動效、存檔匯出匯入待實測。
