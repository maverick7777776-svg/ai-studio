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
