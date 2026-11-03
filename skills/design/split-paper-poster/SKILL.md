---
name: split-paper-poster
description: 把一張照片做成「上半原圖、下半米白紙紋、主體去背跳出模糊橫框、底部淡入紙面、角落英文詩句」的 3:4 直式畫廊海報。給紙紋師出圖、放燈人做社群貼文時用。
---

# 上下分割紙紋海報

> 2026-11-03 建立。Quan 看到網路上一組這種版型的海報（作者 @cicichang.journal，圖源 Pinterest）覺得不錯，交代工作室參考。
> **那些圖是別人的作品，只借鏡版型，不拿來當素材、不臨摹構圖、不抄上面的英文句子。**

## 誰用

| 角色 | 用在哪 |
|---|---|
| 紙紋師（視覺設計師） | 出圖、調版面、把關品牌一致；成品放 `projects/<案子>/` 或專案檔案 |
| 放燈人（成長行銷） | 社群貼文、活動主視覺（IG 3:4、小紅書 3:4）；英文詩句可請吟籤人寫 |

## 版型重點（每次都要做到）

1. 3:4 直式，上下各一半，**中間不能有白線或縫**。
2. 上半：原圖全出血。
3. 下半：暖米白紙紋底（不是純色，要有顆粒和纖維）。
4. 主體去背、放大、置中；後方一條薄橫框，裡面是原場景同一段的**模糊**裁切。
5. 主體上半部超出橫框（3D 跳出）；底部柔和淡入紙面，帶粒子、陰影或倒影。
6. 左上 3 行、右下 2 行（其中一行開頭是「—」）；大寫、襯線、淺灰、寬字距、字很小。左上 3 行下方一條短橫線。
7. 極簡畫廊海報感，寫實。

## 出圖方式（照現況選）

| 方式 | 什麼時候用 | 怎麼做 |
|---|---|---|
| **A. 本機組圖（預設）** | 隨時可用，免費 | `python3 tools/poster/split_paper_poster.py 照片 輸出.jpg --tl 三行 --br 兩行`（說明見下） |
| B. Figma | 要細修、要給 Quan 改字 | 用 A 做出的去背主體、模糊橫框、紙紋當圖層，在 Figma 排字 |
| C. inkscape | 要向量文字、要印刷 | 用 A 的成品當底圖，文字在 inkscape 上排 |
| D. Codex 生圖 | **2026-11-04 17:48 額度恢復後**才用；之前不要硬跑 | 把下面的英文提示詞貼進去，上傳照片 |

### A. 本機組圖

需要 Pillow、numpy；去背用 rembg（免費開源，`pip install "rembg[cpu]"`，第一次下載約 170MB 模型）。

```bash
python3 tools/poster/split_paper_poster.py photo.jpg poster.jpg \
  --tl "CITY ON THE WATER" "FOUR FLOORS OF LIGHT" "PAPER BOATS AT WORK" \
  --br "— WHERE IDEAS" "FIND THEIR HARBOR"
```

- 去背順序：`--mask 遮罩.png` ＞ 照片本身的透明通道 ＞ rembg。
- 照片是透明 PNG（例如 3D 渲染）時，用 `--backdrop 天空.png` 給上半墊底。
- 常調的參數：`--subject-h`／`--subject-w`（主體大小）、`--subject-top`（主體高低）、`--fade`（淡出多少）、`--band-top`／`--band-h`（橫框位置）、`--font-size`、`--tracking`、`--color`。
- 字型預設 Cormorant Garamond（SIL OFL，檔案在 `tools/poster/fonts/`），找不到會退回 Liberation Serif／Georgia。
- 示範成品：`tools/poster/examples/office-demo.jpg`，素材是工作室自己的 3D 辦公室渲染（`dashboard/office3d.html?h=17.3&m=4`），**僅為風格借鏡示範**。

### D. 生圖提示詞範本

把 `{…}` 換掉；沒填就刪掉那段，讓模型自己決定。

```text
Using the uploaded photo, create a 3:4 vertical poster split into top and bottom
halves that touch seamlessly, with no white line, gap, or border between them.

Top: the original photo, full-bleed.

Bottom: a warm off-white textured paper background. The main subject
({主體，例如 the train / the snowy tree and lamp post}) is cut out, enlarged, and centered.
Behind it, a thin horizontal rectangle shows a blurred crop of the original scene,
and the subject breaks out of the frame (3D pop-out). The subject's base fades
softly into the paper with natural {particles / shadow / reflection}.
Add small uppercase serif text in light grey with wide spacing:
3 short poetic lines at top-left: "{第一行}" / "{第二行}" / "{第三行}",
and 2 lines with a "—" at bottom-right: "— {第四行}" / "{第五行}".
Minimal gallery-poster style, photorealistic.
```

中文意思：用上傳的照片做 3:4 直式海報，上下兩半無縫相接；上半是原圖全出血；下半是暖米白紙紋，主體去背放大置中，後方一條薄橫框放原場景的模糊裁切，主體跳出框外，底部自然淡入紙面並帶粒子／陰影／倒影；淺灰大寫襯線寬字距小字，左上 3 行短詩、右下 2 行含「—」；極簡畫廊海報、寫實。

| 欄位 | 說明 | 例 |
|---|---|---|
| 主體 | 要跳出來的東西，寫具體 | the lighthouse、the girl with the umbrella |
| 淡出方式 | 三選一或混用 | particles（雪、沙、花瓣）、shadow、reflection（水面、雨後路面） |
| 左上 3 行 | 三個短詞組，節奏一樣長 | 場景／動作／感受 |
| 右下 2 行 | 一句話拆兩行，第一行開頭「—」 | — {動詞片語} / {收尾} |

## 交付前檢查

- [ ] 上下之間沒有白線或縫，接縫處不突兀
- [ ] 主體邊緣乾淨（頭髮、樹枝、玻璃這種難去背的要放大看）
- [ ] 橫框裡是**模糊**的原場景，不是純色
- [ ] 主體確實跳出框外，底部淡出不生硬
- [ ] 文字不壓到主體重點；左上 3 行、右下 2 行、有「—」與短橫線
- [ ] 英文句子是自己寫的（吟籤人可代筆），不抄範例
- [ ] 照片有權使用：Quan 或工作室自己拍／自己渲染的，或授權清楚的圖庫；在素材授權紀錄登記出處
- [ ] 社群用時，放燈人確認尺寸（IG 1080×1440）與檔案大小
