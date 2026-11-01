# 角色狀態目錄

> 由 `node tools/studio.mjs verify` 從 `studio.config.json` 的 `moods` 自動產生，請改設定檔，不要手改這份。

大狀態固定四種，底下的小狀態描述「現在在幹嘛」，有些會真的影響工作（見「什麼時候出現」）。

## 資料格式（給看板與 3D 辦公室）

每個步驟紀錄（`memory/ledger/runs.json` 的 `steps[]`）與看板資料（`roles[].state`）都有：

```json
{ "status": "working", "mood": { "kind": "slacking", "id": "watch-show", "pose": "watch-show", "trope": "…", "effect": "…", "text": "螢幕角落開著一集追番，聲音調到最小" } }
```

- `status`：working／waiting／done／error，對應工作中／等待／完成／錯誤。
- `mood.kind`：小狀態種類（下表）。看板另外會補兩種：`idle`（還沒派工，pose `idle`）與回家反省中的 `suspended`（pose `absent`）。
- `mood.id`：在同一個大狀態內穩定、不重複，可以拿來對應動畫。
- `mood.pose`：姿勢代碼。3D 辦公室只要認得 pose，就不用解析中文。
- `mood.trope`：漫畫效果（例如靈魂出竅、背景火焰），可以沒有。
- `mood.effect`：只有真的影響工作的才有（例如回家反省會停止派工）。

## 工作中（working）

| 種類 | 什麼時候出現 | id | 小狀態 | pose | 漫畫效果 | 實際作用 |
|---|---|---|---|---|---|---|
| 日常（daily） | 隨機（依 seed 穩定） | `focus` | 埋頭苦幹，鍵盤冒煙 | `typing` | 頭上冒蒸氣 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `headphones` | 戴著耳機進入心流，周圍出現閃亮集中線 | `typing-headphones` | 集中線 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `fired-up` | 背後燃起熊熊火焰，進入熱血模式 | `typing-fired-up` | 背景火焰 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `chant` | 對著電腦小聲唸咒語：拜託這次要過 | `praying-at-screen` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `whiteboard` | 在白板上畫了一張只有自己看得懂的圖 | `whiteboard` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `pen-spin` | 邊工作邊轉筆，第 47 次掉到地上 | `pen-spin` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `glasses-glint` | 推了一下眼鏡，鏡片反光：「原來如此」 | `glasses-glint` | 眼鏡反光 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `sticky-notes` | 便利貼貼滿螢幕邊框，最後連自己身上都貼了一張 | `sticky-notes` |  |  |
| 摸魚（slacking） | 隨機 | `peek-boss` | 一邊摸魚一邊偷瞄主管座位 | `slack-peek` |  |  |
| 摸魚（slacking） | 隨機 | `watch-show` | 螢幕角落開著一集追番，聲音調到最小 | `watch-show` |  |  |
| 摸魚（slacking） | 隨機 | `solitaire` | 打開試算表假裝很忙，其實在玩接龍 | `fake-busy` |  |  |
| 摸魚（slacking） | 隨機 | `mobile-game` | 偷偷在桌下打手遊，聽到腳步聲秒切回終端機 | `mobile-game` | 秒切畫面 |  |
| 摸魚（slacking） | 隨機 | `online-shopping` | 把購物車加滿又全部刪掉，假裝在做比價研究 | `phone-scroll` |  |  |
| 摸魚（slacking） | 隨機 | `angel-devil` | 頭頂一個天使一個惡魔在吵要不要先摸魚 | `head-scratch` | 天使惡魔 |  |
| 打盹（dozing） | 隨機 | `nap-drool` | 趴在桌上打盹三分鐘，口水差點滴到鍵盤 | `nap-desk` |  |  |
| 打盹（dozing） | 隨機 | `snot-bubble` | 打盹時鼻子吹出一顆大泡泡，泡泡破掉才驚醒 | `nap-bubble` | 鼻涕泡 |  |
| 打盹（dozing） | 隨機 | `soul-leaving` | 盯著進度條太久，靈魂從嘴巴飄出來 | `soul-leaving` | 靈魂出竅 |  |

## 等待（waiting）

| 種類 | 什麼時候出現 | id | 小狀態 | pose | 漫畫效果 | 實際作用 |
|---|---|---|---|---|---|---|
| 日常（daily） | 隨機（依 seed 穩定） | `chairs-bed` | 到茶水間補眠，椅子拼成一張床 | `sleep-chairs` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `pineapple-cake` | 吃鳳梨酥配烏龍茶 | `snack` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `boba` | 喝珍珠奶茶半糖少冰，等名額 | `drink` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `onigiri` | 啃飯糰盯著進度條 | `snack` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `rooftop-cat` | 在頂樓餵貓 | `feed-cat` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `anime-chat` | 跟隔壁同事聊昨晚的動畫結局 | `chat` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `instant-noodles` | 泡了一碗泡麵，等三分鐘的人生 | `noodle` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `oden` | 去便利商店買關東煮，順便集點 | `snack` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `pantry-gossip` | 在茶水間聽八卦，背景冒出一圈「竊竊私語」字樣 | `chat` | 背景擬聲字 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `energy-drink` | 喝了第三罐能量飲料，瞳孔變成星星 | `drink` | 星星眼 |  |
| 等名額（queue） | 同時開工名額滿了 | `ticket` | 在門口排隊等開工名額，手上拿著號碼牌 | `queue-ticket` |  |  |
| 等名額（queue） | 同時開工名額滿了 | `coffee-first` | 被告知名額滿了，先去沖杯咖啡 | `drink` |  |  |
| 等簽核（approval） | 被千渠閘印師否決、等 Quan 同意 | `stand-at-door` | 拿著簽呈站在主管辦公室門口罰站 | `stand-holding-paper` |  |  |
| 等簽核（approval） | 被千渠閘印師否決、等 Quan 同意 | `in-tray` | 把文件放進「待簽」盒，雙手合十祈禱 | `praying` |  |  |

## 完成（done）

| 種類 | 什麼時候出現 | id | 小狀態 | pose | 漫畫效果 | 實際作用 |
|---|---|---|---|---|---|---|
| 日常（daily） | 隨機（依 seed 穩定） | `hand-over` | 把成果雙手奉上交給{boss} | `hand-over` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `stretch` | 交件後伸了個懶腰，骨頭喀啦作響 | `stretch` |  |  |
| 日常（daily） | 隨機（依 seed 穩定） | `peek-reaction` | 交給{boss}，偷偷在旁邊觀察表情 | `peek` |  |  |
| 被退回修改（rejected） | 上級退回（--agents，最多 review.maxRevisions 次） | `red-circles` | 被{boss}用紅筆畫滿圈圈退回，第 {n} 次修改 | `rework-slump` |  |  |
| 被退回修改（rejected） | 上級退回（--agents，最多 review.maxRevisions 次） | `not-quite` | {boss}說「感覺不太對」，回座位改第 {n} 版 | `rework-slump` |  |  |
| 被退回修改（rejected） | 上級退回（--agents，最多 review.maxRevisions 次） | `pushed-back` | {boss}嘆了一口氣，把稿子推回來：第 {n} 次 | `rework-slump` |  |  |
| 被退回修改（rejected） | 上級退回（--agents，最多 review.maxRevisions 次） | `mushroom-corner` | 被退回第 {n} 次，蹲在角落種蘑菇 | `mushroom-corner` | 陰暗角落長蘑菇 |  |
| 被退回修改（rejected） | 上級退回（--agents，最多 review.maxRevisions 次） | `stone` | 聽到「再改一版」瞬間石化，裂開，然後默默打開檔案 | `petrified` | 石化 |  |
| 過關（approved） | 上級審過 | `stamp-fist` | {boss}點頭蓋章，偷偷握拳歡呼 | `cheer-small` |  |  |
| 過關（approved） | 上級審過 | `highest-praise` | 過關！{boss}說「嗯，可以」，這已經是最高評價 | `cheer` |  |  |
| 過關（approved） | 上級審過 | `sparkle` | 被{boss}稱讚，全身冒出小花和閃光 | `cheer` | 背景小花 |  |

## 錯誤（error）

| 種類 | 什麼時候出現 | id | 小狀態 | pose | 漫畫效果 | 實際作用 |
|---|---|---|---|---|---|---|
| 日常（daily） | 隨機（依 seed 穩定） | `sweat` | 搞砸了，冷汗直流 | `sweat` | 大汗滴 |  |
| 日常（daily） | 隨機（依 seed 穩定） | `spiral-eyes` | 看到錯誤訊息，眼睛變成蚊香漩渦 | `spiral-eyes` | 漩渦眼 |  |
| 挨罵、重做（scolded） | 當天第一次出錯，自動重做一次 | `meeting-room` | 被{boss}叫進會議室挨罵，出來時眼神死 | `scolded` | 眼神死 |  |
| 挨罵、重做（scolded） | 當天第一次出錯，自動重做一次 | `public-lecture` | 被{boss}當眾念了五分鐘，耳朵發燙，默默重做 | `scolded` |  |  |
| 挨罵、重做（scolded） | 當天第一次出錯，自動重做一次 | `menacing` | {boss}背後出現「轟轟轟」的壓迫感字樣，只能低頭重做 | `scolded` | 壓迫感擬聲字 |  |
| 回家反省（suspended） | 當天再出錯，回家反省到明天，期間不能派工 | `go-home` | 嚴重失誤，被{boss}請回家反省，明天不用來上班 | `packing-box` |  | 當天不能派工 |
| 回家反省（suspended） | 當天再出錯，回家反省到明天，期間不能派工 | `box` | 收拾紙箱回家反省，背影有點落寞 | `packing-box` |  | 當天不能派工 |
| 回家反省（suspended） | 當天再出錯，回家反省到明天，期間不能派工 | `burnt-white` | 坐在椅子上燃燒殆盡成白色，被請回家反省 | `burnt-white` | 燃燒殆盡變白 | 當天不能派工 |

## 姿勢代碼一覽

| pose | 用在 |
|---|---|
| `absent` | 看板：回家反省中，座位空著 |
| `burnt-white` | error.burnt-white |
| `chat` | waiting.anime-chat、waiting.pantry-gossip |
| `cheer` | done.highest-praise、done.sparkle |
| `cheer-small` | done.stamp-fist |
| `drink` | waiting.boba、waiting.energy-drink、waiting.coffee-first |
| `fake-busy` | working.solitaire |
| `feed-cat` | waiting.rooftop-cat |
| `glasses-glint` | working.glasses-glint |
| `hand-over` | done.hand-over |
| `head-scratch` | working.angel-devil |
| `idle` | 看板：還沒派工 |
| `mobile-game` | working.mobile-game |
| `mushroom-corner` | done.mushroom-corner |
| `nap-bubble` | working.snot-bubble |
| `nap-desk` | working.nap-drool |
| `noodle` | waiting.instant-noodles |
| `packing-box` | error.go-home、error.box |
| `peek` | done.peek-reaction |
| `pen-spin` | working.pen-spin |
| `petrified` | done.stone |
| `phone-scroll` | working.online-shopping |
| `praying` | waiting.in-tray |
| `praying-at-screen` | working.chant |
| `queue-ticket` | waiting.ticket |
| `rework-slump` | done.red-circles、done.not-quite、done.pushed-back |
| `scolded` | error.meeting-room、error.public-lecture、error.menacing |
| `slack-peek` | working.peek-boss |
| `sleep-chairs` | waiting.chairs-bed |
| `snack` | waiting.pineapple-cake、waiting.onigiri、waiting.oden |
| `soul-leaving` | working.soul-leaving |
| `spiral-eyes` | error.spiral-eyes |
| `stand-holding-paper` | waiting.stand-at-door |
| `sticky-notes` | working.sticky-notes |
| `stretch` | done.stretch |
| `sweat` | error.sweat |
| `typing` | working.focus |
| `typing-fired-up` | working.fired-up |
| `typing-headphones` | working.headphones |
| `watch-show` | working.watch-show |
| `whiteboard` | working.whiteboard |
