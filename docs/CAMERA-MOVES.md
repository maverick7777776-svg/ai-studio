# 運鏡庫：24 個鏡頭運動（日後所有 3D 場景共用）

來源：Quan 傳的「AI 影片製作用到的 24 個鏡頭運動名稱」。我們學的是**每一招的原理和情緒用途**，畫面一律用自己的原創設計。

程式在 `dashboard/lib/`：

| 檔案 | 做什麼 |
|---|---|
| `lib/cammoves.js` | `window.CamMoves`：24 招鏡頭＋`Director` 排片器＋`apply(camera, s)` |
| `lib/filmpost.js` | `window.FilmPost(renderer)`：電影後製（景深、光暈、甩鏡模糊、ACES 調色、暗角、膠片顆粒、小星球投影） |

第一個用上的是開場動畫 `dashboard/intro.html` + `intro.js`，可以直接照抄它的寫法。

## 怎麼用

```html
<script src="vendor/three.min.js"></script>
<script src="lib/cammoves.js"></script>
<script src="lib/filmpost.js"></script>
```

```js
const CM = CamMoves, post = FilmPost(renderer);
const dir = CM.Director([
  { name: '俯衝', dur: 3,   move: CM.dive({ from: [40, 100, 90], to: [5, 4, 38], look: [0, 10, 11] }) },
  { name: '跟拍', dur: 4.5, move: CM.handheld(CM.tracking({ subject: t => hero.position, offset: [1.4, 1.1, -5] }), 0.06) },
  { name: '甩鏡', dur: 0.9, cut: true, move: CM.whipPan({ pos, lookA, lookB }) },
], { blend: 0.55 });            // 鏡頭之間 0.55 秒平滑交接；cut:true 硬切

function loop(t) {
  const s = dir.at(t);          // {pos, look, fov, roll, focus?, aperture?, blur?, planet?, punch?, timeScale?}
  CM.apply(camera, s);
  post.render(scene, camera, s); // 景深、甩鏡模糊、小星球都吃同一個 s
}
```

- 位置參數吃 `THREE.Vector3` 或 `[x,y,z]`；會動的主體可以傳函式 `t => Vector3`。
- 每一招回傳 `(u, t) => 狀態`，`u` 是這顆鏡頭的進度 0–1，`t` 是全片秒數。
- `CM.NAMES` 是中文名稱對照，`CM.ease` 有 linear / in / out / inOut / expo* / sine。

## 基本 12 招

| 招式 | 函式 | 什麼時候用 |
|---|---|---|
| 固定鏡頭 | `static` | 讓觀眾看清楚一件事、對白、收尾停格 |
| 橫搖 | `pan` | 帶出環境的寬度、從 A 看到 B |
| 上搖 | `tilt` | 由下往上仰看建築或角色，顯得高大（開場用來帶出大樓一層層亮燈） |
| 推鏡 | `dollyIn` | 情緒逐漸加重、把注意力推向主體 |
| 變焦拉近 | `zoomIn` | 鏡頭不動只改焦距，偵查感、窺看感 |
| 拉鏡 | `dollyOut` | 揭露環境、結尾抽離 |
| 橫移 | `truck` | 跟著畫面走、平行展示一排東西 |
| 升降 | `pedestal` | 鏡頭垂直升降，換視角高度 |
| 環繞 | `orbit` | 展示物件或角色全貌 |
| 跟拍 | `tracking` | 跟著角色走，觀眾有「一起去」的感覺 |
| 手持 | `handheld(inner, amp, seed)` | 包住任何一招加真實晃動，紀錄片感、臨場感 |
| 甩鏡 | `whipPan` | 快速轉場，帶水平動態模糊（`blur`） |

## 吸睛 12 招

| 招式 | 函式 | 什麼時候用 |
|---|---|---|
| 升降臂上拉 | `craneUp` | 從地面拉到高處，史詩感、開場或結尾 |
| 空拍 | `aerial` | 大範圍慢繞，交代地理位置 |
| 小星球 | `tinyPlanet` | 把整個場景捲成一顆星球，開場吸睛（後製用 CubeCamera＋立體投影） |
| 360 環繞 | `orbit360` | 繞主體一整圈 |
| 子彈時間 | `bulletTime` | 時間幾乎停住、鏡頭繞著動作轉（回傳 `timeScale`） |
| 滾轉 | `roll(inner, r0, r1)` | 包住任何一招讓畫面旋轉，失重、夢境、轉場 |
| 推拉變焦 | `dollyZoom` | 主體大小不變、背景壓縮或拉開，震驚、頓悟 |
| 變焦轉移 | `rackFocus` | 對焦從前景移到背景（回傳 `focus`、`aperture`），引導視線 |
| 爆衝變焦 | `crashZoom` | 一瞬間衝到臉上，喜劇或強調（回傳 `punch`） |
| 穿越機視角 | `fpv` | 沿路徑高速穿梭、會側傾，速度感 |
| 俯衝 | `dive` | 從高空往下衝到主體，開場切入 |
| 閃電繞行 | `boltCam` | 極快繞到側面再急停，動作高潮 |

## 原則

1. 一部片不要一直用吸睛招，基本招鋪陳、吸睛招只放在節奏點。
2. 硬切（`cut: true`）配白閃或音效；平滑交接用 `blend`。
3. 手機直式要把鏡頭往後退（開場的做法：依畫面比例把相機沿視線拉遠）。
4. 依 Quan 規則，3D 預覽一律全自動，畫面不放按鈕；輕點才叫出控制。

## 熱門剪輯手法（2026-11-20 研究，開場第四版開始用）

Quan 要我們去學全世界點閱最高、最有名的運鏡剪輯。查了短影音剪輯趨勢、單鏡到底的穿越機影片〈Right Up Our Alley〉（光 Twitter 就超過五百萬次觀看）、Apple 發表會影片的轉場分析，共同的做法整理成五條：

| 手法 | 從哪裡學 | 原理 | 我們怎麼做（`intro.js`） |
|---|---|---|---|
| 踩拍剪接 | 短影音（CapCut、TikTok 剪輯趨勢） | 剪點落在音樂重拍，觀眾身體會跟著節奏走 | 配樂 129.2 BPM；室內每層 6 拍、大廳 8 拍；畫面時鐘對齊 `music.currentTime`，剪點永遠在拍子上 |
| 鼓點落點（Drop） | 預告片、短影音 | 前段壓著、累積，在音樂爆開那一拍換場景 | 配樂 24.68 秒鼓點進來 = 穿過大門進大廳；前 2.5 秒放上升音、那一拍放低沉撞擊 |
| 甩鏡匹配轉場 | 短影音 whip transition | 上一顆往某方向甩出去、下一顆同方向甩進來，模糊把接縫藏起來 | `transition()`：出鏡 0.2 秒加速＋拖影，入鏡 0.32 秒同方向煞住；`tr` 可以是 right／left／up／down／in |
| 穿樓層、一鏡到底感 | 穿越機單鏡影片、Apple 發表會「穿過樓板」轉場 | 鏡頭像沒停過，空間連成一條路 | 大廳往下甩到 B1、B2，再一路往上甩過每一層到屋頂、拉到鳥瞰 |
| 變速（Speed ramp） | Apple iPad Pro 廣告、短影音 velocity edit | 慢—快—慢，速度變化本身就是能量 | 每顆鏡頭慢慢移，剪點前 0.2 秒加速甩出，下一顆再煞住 |

聲音也是剪輯的一半：
- 環境音用真錄音（鳥鳴、蟲鳴、車流、大廳人聲），不要用程式合成的正弦波，合成的聽起來很假。
- 每個空間有自己的「聲音名片」：機房低鳴、停車場發動車子、圖書館翻書、開發區打字、攝影棚快門、咖啡吧杯子、廚房煎鍋。
- 風切聲的「峰值」要對準剪點，不是起點對準；同一種聲音不要連續重複，換變體、微調音高。

清晰度原則（Quan：會模糊掉）：
- 不要用溶接疊影當轉場，兩張圖疊在一起就是糊；用硬切＋短拖影。
- 景深只留給「變焦轉移」那一兩顆，其他畫面全清楚。
- 原畫先用 AI 放大（Real-ESRGAN x4plus），手機不降解析度，後製加輕微銳化。
