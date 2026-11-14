# 夜航列車・成品示意圖

本組為依平面圖 JSON 生成的完成後氛圍示意，已逐張目視檢查；建模尺寸、設備數量與座標仍以原 JSON 為準。圖片中不印設備編號或文字，座位／窗的遠景遮擋處不能視為已完成逐件驗收。

## 工具與實際尺寸

- 工具：Codex 內建 GPT 生圖工具 `image_gen.imagegen`，採生成及圖片編輯模式。未使用外部 API、CLI 生圖，未用程式、SVG、Canvas 繪圖或後製圖片。
- 四張均要求最高可用細節與畫質；工具介面只有提示詞與參考圖片等參數，未提供獨立的畫質／像素尺寸設定，也未公開底層模型版號。
- 提示詞先要求 3840×2160，再明確要求 2048×1152 或 1536×864；實際原生輸出均為 **1672×941 PNG**，已讀 PNG 檔頭核對。
- **寬至少 1536 已達成；精確 16:9 未達成。** 實際比例約 1.77683:1，16:9 為 1.77778:1，相差約 0.053%。保留工具原生像素，沒有以程式裁切、拉伸、補邊或放大。
- 生成檔原存於 `C:/Users/Youqu/.codex/generated_images/01a1db3d-84e5-7ae2-a36f-9e1e0de53ef2/`，所選成品原樣複製至本資料夾。工具呼叫均成功，沒有可記入 ERRORS.md 的生成錯誤原文。
- 本次僅寫入 `reference/train/renders/`；未 commit、未 push。工作目錄的 .git 指向無效，無法核對使用者指定的分支，亦未嘗試修復。

| 圖片 | 對應平面圖／JSON | 實際尺寸 |
|---|---|---|
| [全列車外觀](render-train-exterior.png) | [九節編組總平面](../plans/train-overview.json) | 1672×941 |
| [觀景圓頂車室內](render-car1-dome.png) | [1 號觀景圓頂車](../plans/car1-dome.json) | 1672×941 |
| [燈籠渡口月台](render-platform.png) | [月台與車門](../plans/platform-door.json) | 1672×941 |
| [車長夜間巡檢](render-patrol.png) | [巡檢路線](../plans/patrol-route.json) | 1672×941 |

## 1. render-train-exterior.png

### JSON 基準

C1–C9 由西向東排列，分別為觀景圓頂、圖書、餐、工作、郵務、臥鋪、唱片、檢修、守車。每節 20×3 公尺，車間 8 段風擋各長 1 公尺、淨寬 1 公尺；全九節與風擋合計 188 公尺。各節南北側各兩扇 1 公尺滑門，位於各節局部 x=1 與 18.5。蒸汽車頭與星光軌道是使用者要求的補充，總平面 JSON 沒有它們的尺寸與物件。

### 對得上的地方

- 目視可數出一部蒸汽車頭後接九節車廂：圓頂、書架、餐桌、工作設備、郵務格架、單節臥鋪、唱片設備、檢修設備、尾端守車。
- 第一節圓頂緊接車頭，守車在最後；車廂間可見連接風擋，窗內為暖光。
- 夜藍背景、星光軌道、深綠車身、黃銅與胡桃木，以及紙雕雲層的手作質感一致。

### 對不上／無法核對的地方

- 車廂長度經美術壓縮，守車尤其較短，沒有維持九節皆 20 公尺的等長比例。
- 第一節側面目視約四扇主要矩形窗，未達 car1-dome.json 的同側六扇窗。
- 大多數一般車廂可見兩端側門，但守車尾端造型與其他車不同；無法確認守車同側兩扇門完整呈現。背面的兩扇門皆不可見，不能宣稱全車 36 扇上下車門已驗收。
- 風擋可辨識，但 1 公尺長／淨寬、整列 188 公尺與車身 3 公尺寬無法由此透視圖量測。
- 車頭、月亮、山水與花草為氛圍補充，沒有總平面座標依據。
- 尺寸比例限制同上：1672×941，非精確 16:9。

## 2. render-car1-dome.png

### JSON 基準

從西端看向東端，北側在畫面左、南側在右。D01–D12 位於南側 y=0.5，D13–D24 位於北側 y=2，皆於 x=3 至 14 每公尺一席、朝向中央走道；走道 y=1 至 2，淨寬 1 公尺。每側六扇固定窗，起點 x=3、5、7、9、11、13。六盞燈位於 x=3.5、6、8.5、11、13.5、16，沿 y=1.5 排列，底部標高 2.5。暖氣每側兩組，在 x=4.5 與 11.5。樓梯在東端北側 x=15、y=2，向東升高 1.5 公尺，接 x=17.5 的上層平台。

### 對得上的地方

- 視點由西向東，兩排單席面向中央，中央紅毯走道通往東端連通門。
- 六盞吊燈可辨識為中央單列；每側約六扇主要固定窗，側門另計。
- 樓梯已經生圖編輯移至左後方，即東端北側，留出中央通行路徑。
- 玻璃圓頂外可見星空；座椅、木牆、紅毯、黃銅與琥珀燈光相互一致。

### 對不上／無法核對的地方

- 座位呈現兩側密集單席列，近端可分辨、遠端互相遮擋；無法可靠逐席確認南北各十二席及其一公尺間距，不能保證總數恰為 24。圖片沒有 D01–D24 編號。
- 明確可見的暖氣只有左右近端各一組；另兩組未能清楚辨識，不能確認四組都畫出。
- 吊燈的六個位置可見，但其精確間距與底部 2.5 公尺標高未量測。
- 圓頂被畫成幾乎覆蓋整個視野的連續拱頂；JSON 的圓頂為 x=2.5 至 17.5、y=0.5 至 2.5 的上層投影，不宜把圖中的拱頂邊界直接用作建模尺寸。
- 樓梯方向符合，但上層平台、1.5 公尺升高與東側門前支道的關係未完整呈現。近端側門可見，遠端側門無法核對。
- 透視讓室內與走道看起來較寬；20×3 公尺、走道 1 公尺不能由圖直接量取。
- 尺寸比例限制同上：1672×941，非精確 16:9。

## 3. render-platform.png

### JSON 基準

列車局部位於北側 y=14 至 17；車門 E01 於 x=12、y=14，踏板寬 1 公尺、跨越 0.5 公尺間隙。月台範圍 x=0 至 28、y=8 至 13.5，標高 +0.5；安全線 y=12.5，距邊緣一公尺。南側出口接 x=12 至 13.5、y=2 至 8 的坡道，長 6 公尺、寬 1.5，向南下降 0.5 公尺，坡度 1:12。街道位於 y=0 至 2、標高 0，接坡道後向東行走。長椅在西側、告示牌在東側；兩盞立燈分別位於 (4,11) 與 (24,11)。

### 對得上的地方

- 北側列車、南側月台與街道，以及中央垂直列車的出口坡道，前後關係可讀。
- 車門處有平接踏板；旅客分布於車門、月台、坡道與下方街道，街道旅客向右／東行走。
- 左側長椅、右側空白告示牌、兩盞高立燈及護欄開口均可辨識。
- 坡道落在乾燥步行街，水路在其外側；角色為圓潤大眼的 Q 版造型，燈籠光與夜藍水面呼應。

### 對不上／無法核對的地方

- 月台縱深與坡道被透視壓縮；坡道看起來偏短、偏陡，無法確認長 6 公尺、淨寬 1.5 公尺及 1:12 坡度。橫向木板接縫也可能被誤讀成階梯，不能拿來取代坡道施工設計。
- 安全線貼近列車一側，未明確呈現距月台邊緣完整 1 公尺的退距。
- 車身與月台間隙不夠明顯，踏板跨度 0.5 公尺與其 1 公尺淨寬未能從圖驗證。
- 月台 28×5.5 公尺、落差 0.5 公尺、立燈高 3 公尺與家具座標均為提示詞約束，未成為可量測成果。
- 圖中車身為室外可見面；原局部平面標在北側的四扇窗不能與此圖可見窗列一一對號。
- 街道地燈、水面燈籠、渡船、遠景建築、樹與旗幟是氛圍補充；兩盞「月台高立燈」之外還有街道小燈，不能把全部發光物合計為平面圖的兩盞燈。
- 尺寸比例限制同上：1672×941，非精確 16:9。

## 4. render-patrol.png

### JSON 基準

巡檢由守車 P01 (177.5,1.5) 向西走至觀景車 P10 (3.5,1.5)，全程 174 公尺。本圖選取工作車 P06 (73.5,1.5) 的局部情境，檢查 F06 暖氣；F06 位於南牆 (73.5,0)，尺寸 1×0.5 公尺。由東向西看，南側是畫面左。工作車西端連通門位於 x=63、y=1 至 2，通向前一節餐車。

### 對得上的地方

- 提燈車長以背面／側面呈現，朝向遠處連通門，呼應由守車往西／車頭巡檢。
- 左側壁邊暖氣對應工作車南側 F06；中央紅毯走道保持連續，遠端可見滑門與風擋及下一節內部。
- 兩側座椅、夜色窗景、木作、織物與黃銅暖光符合要求；車長是圓潤大眼 Q 版造型。

### 對不上／無法核對的地方

- 本圖只畫 P06 的單一場景，沒有呈現十個巡檢點或完整 174 公尺路線；方向是依鏡位設定，圖中沒有方位標示可獨立驗證。
- patrol-route.json 沒有列出工作車座位與窗的數量、款式或配置；圖中兩側座椅、窗列、裝潢為依使用者要求添加的美術示意，不可視為 JSON 已定稿的內裝。
- JSON 的工作車只有 F06 這一組指定暖氣，本圖僅明確畫出左側一組；沒有借用觀景車四組暖氣的數量。
- 車長所在的精確座標、走道一公尺淨寬、風擋一公尺長度，以及暖氣 1×0.5 公尺尺寸無法從圖精確量測。
- 可見多盞室內燈與下一節照明；巡檢 JSON 只列特定受檢設備，沒有規定本圖完整的照明設計。
- 尺寸比例限制同上：1672×941，非精確 16:9。

## 生成提示詞紀錄

以下保留實際送入工具的提示詞。外觀與觀景車各生成後再作一次針對性圖片編輯；只有最後選用成品存入本資料夾，未選初稿保留在工具預設位置。提示詞寫有尺寸或數量，不等於圖片已達成；以上核對結果為實際目視／檔頭檢查所得。

<details>
<summary>外觀：初次生成</summary>

```text
Use case: stylized-concept. A finished scene from the original Night Voyage setting. Highest available image quality, very detailed polished handcrafted miniature art: layered cut-paper scenery, walnut wood scale models with visible grain and carved edges, woven fabric carpet, deep green leather chairs with hand-stitched seams, matte clay characters if people appear (chibi proportions, rounded shapes, large eyes; never realistic people). Warm amber lantern light contrasts with cool blue night. Strict shared palette: night blue #1C2346, walnut #6E3418, deep leather green #2E4A34, carpet red #8E1E1E, brass #C08A3A, amber #F4B860, ivory #EDE2C8. Original designs only. No text, no labels, no typography, no watermark, no logos, no brands, no existing fictional franchise, no Wanxiang stock-world or Wanmao elements, no imitation of any existing game or artwork. Landscape 16:9 frame, request 3840 by 2160 pixels, at least 1536 pixels wide. Render with maximum available fine detail. A single image, no panels or diagram overlays. This is an illustration of the built environment, not a floor plan.
Asset: render-train-exterior.png. Show the entire stationary night train on rails made of starlight, a magical deep blue night with layered paper clouds and stars. High oblique nearly-side-on panoramic view; complete engine nose and last caboose both visible with generous margin. Straight continuous train, not curved or folded, no cropped cars. The exact consist is ONE steam locomotive followed by NINE separate full-length carriages (TEN vehicles total). Left to right: steam locomotive, carriage 1 glass observation dome, carriage 2 library, carriage 3 dining, carriage 4 workroom, carriage 5 mail, carriage 6 sleeper, carriage 7 record lounge, carriage 8 maintenance, carriage 9 rear guard caboose. Do not add a separate tender vehicle; use a compact tank steam locomotive. The observation dome is on the FIRST carriage immediately behind the engine, not farther down the train. Nine equal passenger car bodies each 20m long, 3m wide, 4.5m overall height, eight clearly visible short covered accordion gangways connecting the nine carriage ends. Each carriage has exactly TWO narrow brass-trimmed boarding sliding doors on the visible south side, one near either end (local x=1m and x=18.5m), with matching two doors on the hidden north side. Windows glow warmly. Carriage 1 has SIX side windows between its two doors and an elongated clear glass dome through which stars and hints of warm wood and green seating can be seen. Other carriages use consistent window and door design. Prioritize a countable full train silhouette with all nine carriage bodies separated visibly; use shallow perspective so the tail does not vanish. Walnut wood and deep green carriage sides, navy roofs, restrained brass fittings, amber-lit ivory curtains. Steam curls from engine chimney as tactile paper wisps. No people needed. Rails sparkle beneath the wheels, train is parked, no motion blur.
```

</details>

<details>
<summary>外觀：最後編輯</summary>

```text
Edit the supplied train exterior illustration. Preserve its wonderful original paper-cut, walnut, brass, deep-green handcrafted miniature visual style, full train side view, night sky, warm windows, star rails, moon and landscape. Correct the consist: currently there are TEN carriages behind the steam engine, because two consecutive identical curtain sleeper cars appear near the right half. REMOVE ONE of those two consecutive curtain sleeper carriages, reconnect the adjacent gangways, and recompose to fill the frame beautifully. Final exact count: ONE steam tank locomotive plus NINE carriages total behind it: first dome, second library, third dining, fourth workroom, fifth mail, sixth ONE sleeper, seventh record lounge, eighth maintenance, ninth caboose. All nine separated carriage bodies visible and countable, full engine and tail included. Nine carriages, not ten. Keep two doors per visible side per carriage and the six side windows of the first dome car. Keep same style and palette, no lettering or watermark. Deliver a strict 16:9 landscape image, 2048x1152 pixels or 1536x864 pixels, highest available quality. Do not retain the 1672x941 source dimensions; use an exact 16:9 canvas.
```

</details>

<details>
<summary>觀景車：初次生成</summary>

```text
Use case: stylized-concept. A finished scene from the original Night Voyage setting. Highest available image quality, very detailed polished handcrafted miniature art: layered cut-paper scenery, walnut wood scale models with visible grain and carved edges, woven fabric carpet, deep green leather chairs with hand-stitched seams, matte clay characters if people appear (chibi proportions, rounded shapes, large eyes; never realistic people). Warm amber lantern light contrasts with cool blue night. Strict shared palette: night blue #1C2346, walnut #6E3418, deep leather green #2E4A34, carpet red #8E1E1E, brass #C08A3A, amber #F4B860, ivory #EDE2C8. Original designs only. No text, no labels, no typography, no watermark, no logos, no brands, no existing fictional franchise, no Wanxiang stock-world or Wanmao elements, no imitation of any existing game or artwork. Landscape 16:9 frame, request 3840 by 2160 pixels, at least 1536 pixels wide. Render with maximum available fine detail. A single image, no panels or diagram overlays. This is an illustration of the built environment, not a floor plan.
Asset: render-car1-dome.png. An immersive finished interior of carriage 1 observation dome, precisely based on the provided floor plan, camera at the WEST end looking EAST down the center of a long slender 20m x 3m carriage. North is LEFT in this view, south is RIGHT. Symmetric one-point perspective, slightly elevated wide lens to make repeated objects readable, full room width visible, no fisheye. A clear one-meter-wide red woven carpet central aisle runs uninterrupted to a centered east connecting door at the far end. EXACTLY TWELVE individual deep-green single seats along the LEFT/north wall and TWELVE individual deep-green single seats along the RIGHT/south wall, total 24. These are two SINGLE longitudinal rows, not double-width paired rows or benches. Each chair BACK is against its outer wall, chair FACES INWARD across the aisle toward the opposite row, not facing the camera or the far end. Chairs occupy longitudinal x positions 3,4,5,6,7,8,9,10,11,12,13,14 meters; 0.5m square footprints; keep distinct gaps. No seat numbers or lettering. Exactly SIX single hanging amber/brass lanterns evenly spaced in ONE straight line over the aisle at x3.5,6,8.5,11,13.5,16m; lowest part 2.5m above floor. Exactly SIX fixed rectangular windows on EACH side, at x3,5,7,9,11,13m, 1m wide and 1.5m tall, ivory curtain edges. Exactly FOUR small wall radiators, TWO per side behind chair gaps, one near x4.5m and one near x11.5m, outside the clear aisle. Long arched transparent glass dome overhead with delicate brass ribs, a clear starry blue night visible through it; dome covers x2.5 to17.5m and rises above the main roof. At FAR LEFT/northeast, a narrow straight walnut staircase hugs the north wall from x15 to17.5m, rising EAST by 1.5m to a small 1m landing at x17.5m. Steps ascend away from camera, not toward center and not blocking the aisle. The EAST END centered door is still reachable along the main floor. Four side boarding doors, one near each end of each side; back pair may be outside camera field. Tiny luggage rack near west entrance on north side can be at left edge. Empty interior, no people, no extra furniture or lamps. Prioritize countable 24 INWARD-FACING seats, six pendant lanterns and north-east staircase. Match the handmade walnut, deep-green leather, red fabric, brass and amber palette of the earlier exterior, beautifully tactile surfaces and soft miniature shadows. Request strict 16:9, 2048x1152 pixel final canvas, highest available quality and detail.
```

</details>

<details>
<summary>觀景車：最後編輯</summary>

```text
Correct the supplied interior illustration while preserving its handmade original walnut/green-leather/red-carpet/brass/amber night palette, glass dome, stars, composition, central far-end connecting door and inward-facing single seat rows. Camera is at WEST looking EAST, so NORTH is IMAGE LEFT. 1) Move the distant staircase AND upper landing from the RIGHT of the far door to the LEFT of the far door, hugging image-left north wall. Stair climbs away from viewer to the east, one-meter width, 1.5m rise, leaves centered aisle open. RIGHT of the far door should be plain walnut wall and the end of the south seat row, NO staircase on the right. 2) Replace ALL existing overhead lanterns with exactly SIX pendant lanterns in ONE centerline receding down the aisle. Do not have lateral pairs. Six lanterns total and no wall lamps. 3) Exactly TWELVE distinct single inward-facing chairs on EACH side, 24 total. Six rectangular windows per side. Four small brass wall radiators total: TWO on left, TWO on right, in gaps behind chairs, not in aisle. Do not add chairs at end wall. 4) Glass dome should have longitudinal scale and a small loft landing on far left. No text, symbols, watermark or people. Deliver strict landscape 16:9 at 2048x1152 or 1536x864, highest possible detail. Key priorities: staircase LEFT, six lanterns only, twelve seats each side.
```

</details>

<details>
<summary>月台：最終生成</summary>

```text
Use case: stylized-concept. A finished scene from the original Night Voyage setting. Highest available image quality, very detailed polished handcrafted miniature art: layered cut-paper scenery, walnut wood scale models with visible grain and carved edges, woven fabric carpet, deep green leather chairs with hand-stitched seams, matte clay characters if people appear (chibi proportions, rounded shapes, large eyes; never realistic people). Warm amber lantern light contrasts with cool blue night. Strict shared palette: night blue #1C2346, walnut #6E3418, deep leather green #2E4A34, carpet red #8E1E1E, brass #C08A3A, amber #F4B860, ivory #EDE2C8. Original designs only. No text, no labels, no typography, no watermark, no logos, no brands, no existing fictional franchise, no Wanxiang stock-world or Wanmao elements, no imitation of any existing game or artwork. Landscape 16:9 frame, request 3840 by 2160 pixels, at least 1536 pixels wide. Render with maximum available fine detail. A single image, no panels or diagram overlays. This is an illustration of the built environment, not a floor plan.
Asset: render-platform.png. Finished Lantern Ferry platform at night, a beautifully crafted miniature environment, elevated oblique view FROM THE SOUTH looking NORTH, west LEFT and east RIGHT. A long dark-green walnut train is parked ACROSS THE BACK/top of frame, parallel to an east-west platform. Platform spans 28m east-west and 5.5m north-south, raised only 0.5m above the street. Show the doorway in a LOCAL section of the train, not a short disconnected railcar. One sliding boarding doorway at approximately x12.5m opens toward foreground SOUTH. At the doorway a flat brass/wood BOARDING PLATE exactly 1m wide bridges a SHORT 0.5m gap to the platform; no stairs between train and platform, train floor, plate, platform all at the SAME elevation +0.5m. Safety line runs along train-facing edge of platform, 1m BACK from its edge, behind passengers after crossing. A continuous clear straight walking route comes from train door over flat plate, across platform toward foreground to a 1.5m wide opening in the SOUTH railing, then a straight ramp continues SOUTH/foreground DOWN to the street. Ramp is SIX meters long, 1.5m wide, drops only 0.5m at gentle slope 1:12. Both ramp sides have simple brass/wood handrails. Ramp is NOT a stairway and NOT a bridge over a canal; short gentle solid ramp to a DRY pedestrian street. Ramp lies PERPENDICULAR to train, in center of scene. Street at bottom of ramp runs EAST-WEST across foreground at elevation 0, people turn EAST/right along street after descending. Beyond the dry waterfront street in front, show a calm blue waterway with abundant glowing HANGING paper lanterns and tiny ferry boats, reflections. Keep canal outside the dry walking route. EXACTLY TWO tall platform lamp posts with lantern heads, one on left at x4m and one far right at x24m, both 3m high. One long bench at left/southwest x3 to6m, and one blank wood-framed noticeboard at right/southeast x19 to21m; blank noticeboard contains NO LETTERING. Warm windows in the train, cool indigo sky and layered paper distant ferry architecture. Rounded big-eyed CHIBI CLAY travellers with little fabric coats and luggage: one stepping over the flat boarding plate, one crossing platform, one gently descending the ramp, one turning right along dry street. All clear safe walking surfaces. Show the complete descending route and its geometry from door to street without obstruction. Handcrafted paper/wood/fabric/clay original style matching train exterior, no realistic people. Strict 16:9 landscape, request 2048x1152 pixels, maximum available quality.
```

</details>

<details>
<summary>巡檢：最終生成</summary>

```text
Use case: stylized-concept. A finished scene from the original Night Voyage setting. Highest available image quality, very detailed polished handcrafted miniature art: layered cut-paper scenery, walnut wood scale models with visible grain and carved edges, woven fabric carpet, deep green leather chairs with hand-stitched seams, matte clay characters if people appear (chibi proportions, rounded shapes, large eyes; never realistic people). Warm amber lantern light contrasts with cool blue night. Strict shared palette: night blue #1C2346, walnut #6E3418, deep leather green #2E4A34, carpet red #8E1E1E, brass #C08A3A, amber #F4B860, ivory #EDE2C8. Original designs only. No text, no labels, no typography, no watermark, no logos, no brands, no existing fictional franchise, no Wanxiang stock-world or Wanmao elements, no imitation of any existing game or artwork. Landscape 16:9 frame, request 3840 by 2160 pixels, at least 1536 pixels wide. Render with maximum available fine detail. A single image, no panels or diagram overlays. This is an illustration of the built environment, not a floor plan.
Asset: render-patrol.png. One evocative finished cinematic interior scene at deepest night: a CHIBI CLAY train conductor with a round head, big expressive eyes, short rounded body, tiny hands, navy fabric uniform and cap with plain brass fittings, carefully patrols a long narrow carriage holding ONE glowing amber hand lantern low by their side. Camera at the EAST end looking WEST toward the front of train, so SOUTH is image LEFT and NORTH image RIGHT. The conductor walks WEST AWAY from the camera toward a centered open connecting doorway at far end, head slightly turned in a gentle three-quarter/profile so the clay face and large eye are visible, lantern illuminating the wall radiator they are checking. Not walking toward camera. Place scene in carriage 4 workroom near patrol point P06, corresponding to global coordinates x73.5,y1.5. The train car is 20m long and 3m wide; an uninterrupted ONE-METER-WIDE red woven carpet center aisle at y1 to2 leads straight to the far WEST connecting door, local west x63, global. The west end doorway has a sliding walnut door, brass fittings, one-meter clear opening and a SHORT covered accordion vestibule beyond; a glimpse of the next carriage farther west shows connected aisle, not stars or outdoors through this door. On BOTH sides of the aisle are single deep-green leather seats facing INWARD, backs near outer walls, slim walnut bases, alternating chair gaps, no benches or two-abreast rows. This seating is illustrative furnishing, do not add texts. On image LEFT/south wall near the conductor, show ONE compact brass cast radiator, one meter long, half-meter deep, below the windows and behind a gap in the chairs; it does not obstruct the central aisle. This is the specific heater being inspected at P06. Window views show cold deep-blue starry night and layered paper landscape; walnut wall panels and tiny fabric curtains. Ordinary softly arched ivory ceiling with walnut ribs, NOT a glass dome in this carriage. A few very dim ceiling lanterns farther away, conductor's handheld lantern is primary light source; calm hush with strong amber versus midnight-blue contrast. Entire scene tactile hand-built miniature paper/wood/fabric and chibi clay character, not realistic human, not toy-brand imitation. Low eye-level perspective near conductor height, full body and the distant connecting door clearly in frame, no oversized character blocking the aisle. No text, no badges with symbols, no logos, no watermarks. Strict 16:9, request 2048x1152 pixels, highest available detail.
```

</details>

