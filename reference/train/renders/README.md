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



## 2026-11-15 追加：南側外觀與 2–9 號車室內（九張）

**目前位置更新**：生成並核對尺寸後，最後檢查時發現另一個流程已將本次九張 PNG 移至本資料夾下的 `v1-extra/`。本次保留該歸檔安排，沒有搬回、覆蓋或修改圖片；下表連結已指向實際位置。另一流程新增的 `LEARNING.md` 未由本次建立或更動。

本次先讀既有四張成品及本 README，再讀各車 JSON 的家具、門窗、照明與通路配置。九張皆由 **Codex 內建 GPT 生圖 `image_gen.imagegen`** 產生，以對話中已載入的既有成品／同系列新圖作風格參照；沒有以程式、SVG、Canvas 畫圖，也沒有裁切、縮放、修色或其他程式後製。生成 PNG 從工具預設目錄原樣複製至本資料夾。

- 全部要求最高可用細節、橫式、2048×1152；工具未提供獨立畫質或尺寸參數，**實際九張都是 1672×941 PNG**，已讀 PNG 檔頭確認，均達寬至少 1536。這是近似 16:9，並非精確 16:9，保留原生像素。
- 工具來源目錄：`C:/Users/Youqu/.codex/generated_images/01a1db48-a289-7592-9d2a-2bb3c3519140/`。
- 外觀第一次參照本機圖片失敗，已將錯誤原文寫入 [ERRORS.md](ERRORS.md)，並先繼續八張室內；之後以對話內參考圖補做外觀成功。其餘八張均成功。總計十次呼叫，九張成品。
- 實際提示詞與參照方式見 [PROMPTS-2026-11-15.md](PROMPTS-2026-11-15.md)。提示詞中要求的精確數量，不等於生成圖已實現。
- 已逐張目視檢查。以下「對得上」僅表示圖上可辨識的內容；遮擋或遠景無法確認的數量不列為已驗收。這些是美術氛圍成品示意，建模仍以 JSON 為準。
- 本次工作區寫入僅限本資料夾：新增九張 PNG、錯誤與提示詞紀錄，並追加本 README；既有四張 PNG 的 SHA-256 前後一致。未 commit、未 push。沒有執行會重寫其他專案檔案的驗證流程。

| 新增成品 | 對應平面／立面 PNG | 配置來源 JSON | 實際尺寸 |
|---|---|---|---|
| [南側全列車外觀](v1-extra/render-train-exterior-side.png) | [車頂俯視與南側立面](../plans/train-exterior.png) | [train-exterior.json](../plans/train-exterior.json) | 1672×941 |
| [2 號圖書車](v1-extra/render-car2-library.png) | [圖書車平面](../plans/car2-library.png) | [car2-library.json](../plans/car2-library.json) | 1672×941 |
| [3 號餐車](v1-extra/render-car3-dining.png) | [餐車平面](../plans/car3-dining.png) | [car3-dining.json](../plans/car3-dining.json) | 1672×941 |
| [4 號工作車](v1-extra/render-car4-work.png) | [工作車平面](../plans/car4-work.png) | [car4-work.json](../plans/car4-work.json) | 1672×941 |
| [5 號郵務車](v1-extra/render-car5-mail.png) | [郵務車平面](../plans/car5-mail.png) | [car5-mail.json](../plans/car5-mail.json) | 1672×941 |
| [6 號臥鋪車](v1-extra/render-car6-sleeper.png) | [臥鋪車平面](../plans/car6-sleeper.png) | [car6-sleeper.json](../plans/car6-sleeper.json) | 1672×941 |
| [7 號唱片車](v1-extra/render-car7-record.png) | [唱片車平面](../plans/car7-record.png) | [car7-record.json](../plans/car7-record.json) | 1672×941 |
| [8 號檢修車](v1-extra/render-car8-repair.png) | [檢修車平面](../plans/car8-repair.png) | [car8-repair.json](../plans/car8-repair.json) | 1672×941 |
| [9 號守車](v1-extra/render-car9-caboose.png) | [守車平面](../plans/car9-caboose.png) | [car9-caboose.json](../plans/car9-caboose.json) | 1672×941 |

### 室內圖共同基準及限制

八張室內圖均採**西端朝東看，北側為畫面左、南側為右**。車廂為 20×3m；2–5、7–9 號車中央走道為 y=1…2，6 號車改用南側 y=0…1 走道。各車南北側各八扇固定窗，起點 x=3、5、7、9、11、13、15、17，寬 1m、窗台高 1m、窗高 1.5m。各側兩扇上下車滑門在 x=1 與 18，寬 1m；2–8 號另有東西端連通門，守車只有西端連通門。六盞燈的 x=3.5、6、8.5、11、13.5、16，底部標高 2.5m；一般車在 y=1.5，臥鋪在 y=0.5。一般車暖氣位於南側 x=2 與北側 x=17；臥鋪兩組都在北側。

**共同未驗收項目**：透視不能精確量測 20×3m、走道 1m、家具占地、標高與門窗間距。各圖近端可見側門造型，遠端兩側上下車門未完整清楚呈現，不能宣稱四扇滑門與其滑動機構全部符合。窗列有高櫃遮擋及遠端重疊，不能把看得到星空或窗簾視為每側恰好八窗的證據。每張具體情況另列如下。

### 5. render-train-exterior-side.png

**JSON 基準**：C1–C9 原點 x=0、21、42、63、84、105、126、147、168，每節長 20m，車間八段各 1m，九節總長 188m。南側 C1 六窗、C2–C9 各八窗；每節兩側門，C1 南側第二門局部 x=18.5，其餘局部 x=18。C1 圓頂在 x=2.5…17.5；C2–C9 各一通風罩在局部 x=5…7；餐車另有 x=10…11 排煙帽；檢修車另有 x=11…14 折疊框式集電器。

**對得上**：

- 可數出一部蒸汽車頭後接九節獨立車廂，順序為圓頂、圖書、餐、工作、郵務、臥鋪、唱片、檢修、守車；圓頂在第一節。
- 由南側近正側面呈現，車頭與尾端皆完整入畫；八段車間連接可辨。中間車廂長度相近，尾端守車已較舊圖接近一般車廂長度。
- C2–C9 屋頂各可見一個低矮通風構件，餐車額外煙囪、檢修車折疊框架，以及守車有頂尾平台與護欄可辨。
- 夜藍紙雕雲層、胡桃木／深綠／黃銅車身、暖窗與星光軌道延續既有外觀風格。

**對不上／無法核對**：

- **九節仍非嚴格等長**：圓頂車與含平台的守車看起來略長於部分中間車廂；沒有達成每節相同 20m 的精確比例。
- 車側窗數被美術合併／減少，未達成「C1 六窗、其餘每節八窗」的完整逐扇核驗；不能以暖光窗格當成符合外觀 JSON 的證明。
- 一般車廂可見兩端窄門，但守車東側尾段被觀察平台造型取代，第二扇側門未能清楚確認；全部門的局部 x 座標與 1m 淨寬也未驗證。
- 通風罩被簡化為矮帽，雙鰓結構不清；設備尺寸、精確位置及集電器收合機構無法核對。尾端另有裝飾外燈，非 JSON 設備。
- **獨立蒸汽車頭是使用者要求的新增**：外觀 JSON 原有車頭其實是包含在第一節內的 1m 短鼻罩；本圖沒有照搬該短鼻，而在九節之前加蒸汽車頭。188m 只適用 JSON 九節，不含新增車頭。
- 實際 1672×941；無程式調整比例或尺寸。

### 6. render-car2-library.png

**JSON 基準**：北側四座 2×0.5m、高 2m 書架在 x=3、6、9、12；1.5×0.5m 目錄櫃在 x=15。南側四張 2×0.5m 閱讀桌在 x=3、6、9、12，八席在 x=3、4.5、6、7.5、9、10.5、12、13.5，全部面北。

**對得上**：

- 左側高書架與較遠的抽屜式卡片目錄櫃、右側靠窗閱讀桌及向走道的深綠座位，分側關係正確；一位 Q 版讀者正在閱讀。
- 中央紅毯保持通往遠端連通門；本車中央單列六盞吊燈可辨，門後另見下一節照明。
- 木作、織物、皮革與暖燈／冷夜色符合系列。

**對不上／無法核對**：

- 明確可辨三組高書架，第四組未能獨立確認，不能宣稱四書架都畫到。
- 右側遠端桌面與椅背重疊，無法可靠確認四桌、恰好八席及每席位置；近端椅朝向符合面北。
- 北側窗多被書架擋住，16 扇窗未完整核對；近端右暖氣可見，遠端左暖氣未清楚辨識。
- 增加花瓶、植物與地球儀等美術陳設，並非平面物件；四扇側門的完整核驗及尺寸限制同共同說明。
- 實際 1672×941。

### 7. render-car3-dining.png

**JSON 基準**：北側吧台 x=3…7、y=2…2.5，備餐區 x=8…12、y=2…3，洗滌台 x=13…16.5、y=2…3。南側四張 2.5×0.5m 餐桌起點 x=3、6.5、10、13.5；每桌兩席，合計八席，皆面北。

**對得上**：

- 左側近至遠有服務吧台、料理工作區、帶水龍頭的洗滌台；右側為餐桌和綠椅，沒有改成左右兩排餐桌。
- 小廚師、茶杯、麵包與布料延續手作氛圍；中央紅毯與六盞本車吊燈清楚，左右端暖氣可辨。

**對不上／無法核對**：

- **餐椅朝向不符**：椅背主要朝走道、座面朝右側窗邊，形成面南用餐方式；JSON 規定八席面北。提示詞有要求面北，但生成結果沒有遵循。
- 遠端餐桌／椅子重疊，無法可靠逐組確認恰好四桌八席，亦不能確認桌長 2.5m 與間隔。
- 左側櫃檯分區可讀，但吧台 0.5m 深度、與北牆的間隙及三區精確界線未達尺寸驗收。
- 窗列未可靠數滿每側八扇；遠端側門未完整呈現。額外瓶罐、花瓶、掛鍋為美術補充。
- 實際 1672×941。

### 8. render-car4-work.png

**JSON 基準**：南側四張 2.5×0.5m 製圖桌在 x=3、6.5、10、13.5；各一席在 x=4、7.5、11、14.5，皆面南。北側委託板 x=3…8、圖紙櫃 x=9…12、共用工作檯 x=13…16.5。

**對得上**：

- 右側**四張傾斜製圖桌與四席**清楚可數；座位面向右側桌面，即南側，與 JSON 相符。
- 左側依近至遠為一塊委託板、一座淺抽屜圖紙櫃、一張附小模型的共用工作檯；中央走道沒有被桌子截斷。
- 小畫師正在近端工作，六盞本車吊燈、右近端與左遠端暖氣可辨。

**對不上／無法核對**：

- 家具組數及分側可辨，但委託板 5m 長、製圖桌 2.5m 長等比例與原座標間距沒有精確重現／量測；桌面傾斜與模型造型是美術詮釋。
- 左側部分窗被委託板遮住，16 窗未完整確認；遠端側門也未全部可辨。
- 紙上幾何草圖、桌上工具、植物與模型為額外陳設，不是 JSON 中的獨立設備。
- 實際 1672×941。

### 9. render-car5-mail.png

**JSON 基準**：北側分信格 x=3…9、y=2.5…3；分信工作檯 x=10…16.5、y=2…3。南側櫃台 x=3…7，三座 2×1m 包裹架起點 x=8、11、14，高 2m。

**對得上**：

- 左分信格、右近端收寄櫃台、右側後方**三座分開且有繫帶的包裹架**可辨，沒有增加座位。
- 信封、紙包、布袋與小郵務員表達用途；中央紅毯與六盞本車吊燈、兩端暖氣可辨。

**對不上／無法核對**：

- **北側工作檯位置不符**：生成圖把主要分信工作檯放到近端分信格正前方，兩者縱向重疊；JSON 是分信格 x=3…9，之後才是 x=10…16.5 工作檯。
- 分信格與工作檯前後應有的 1m 間隔未忠實呈現。右側三架雖可數，2m 長度、1m 間隔與櫃台 4m 長仍未量測。
- 高櫃遮住部分窗，無法完整核對 16 窗與遠端側門；秤、封蠟、信封數量及包裹內容為美術補充。
- 實際 1672×941。

### 10. render-car6-sleeper.png

**JSON 基準**：北側五間 2×2m 包廂，起點 x=3、6、9、12、15，範圍 y=1…3；各有一扇朝南的 1m 滑門。每間一張 2×1m 單床在 y=2…3，床頭朝西；南側 y=0…1 為 1m 走道，兩端轉接中央端門。六盞燈位於南側走道上方，兩組暖氣都在北側。

**對得上**：

- 左側可辨**五間包廂門面：近端一間開、後面四間關**；右側是有窗的走道，沒有做成中央兩側房間。
- 開門包廂可見一張單床與靠近西端的枕頭，沒有上下舖；紅毯與六盞吊燈沿右側走道排列。
- 左近端及左遠端暖氣可辨，未放到右走道；滑門有外露軌道與把手。

**對不上／無法核對**：

- 只看得到開門房一床，另外四床在關門後不可見；因此五間門面可驗，**不能宣稱五張床已逐床目視驗收**。
- 包廂間原有的 1m 空隙在圖中多被連續牆面／門框吸收，無法確認每間獨立 2m 長度及空隙。
- **多了一盞包廂內壁燈**，故全圖不只 JSON 的六盞天花燈；吊燈六盞與壁燈要分開計算。
- 遠端通路看起來直接接端門，JSON 的側走道轉接中央端門幾何未清楚呈現；包廂內北窗及總共 16 窗、四扇側門未完整核對。
- 實際 1672×941。

### 11. render-car7-record.png

**JSON 基準**：北側留聲機在 x=3、y=2，占地 1×1m；三座 3×0.5m 唱片櫃在 x=5、9、13。南側八席在 x=3 至 13.5，每 1.5m 一席，面北；1×1m 試聽操作檯位於南側遠端 x=15.5。

**對得上**：

- 左近端一部大喇叭留聲機，其後**三座唱片櫃**與黑膠唱片可辨；右側為面向左／北側的單席綠椅列。
- 一位小聆聽者坐在右近端，中央紅毯通往遠端連通門；六盞本車吊燈與近端右暖氣可辨。

**對不上／無法核對**：

- **試聽操作檯位置不符**：圖中位於右側近端、緊鄰聆聽者，JSON 要求在右側遠端 x=15.5。
- 右側遠處椅背密集，無法可靠確認總數恰好八席；不可把這張圖當作八席數量已驗收。椅子間距與櫃體尺寸亦未驗證。
- 唱片櫃遮住北窗，16 窗未完整確認；遠端左暖氣不清楚，四扇側門也未完整呈現。
- 櫃上唱片封套與器材細節是美術補充，沒有印設備編號。
- 實際 1672×941。

### 12. render-car8-repair.png

**JSON 基準**：南側兩張工作檯分別為 x=3…9、6×1m，以及 x=10…16.5、6.5×1m。北側工具牆為 x=3…9、6×0.5m、高 2m；零件櫃為 x=10…16.5、6.5×1m、高 2m。

**對得上**：

- 左近端一面工具牆、左後方一座多抽屜零件櫃；右側**兩張分開的工作檯**可辨，兩側功能沒有交換。
- 近端工作檯有虎鉗，小工匠正在維修，遠檯有機械零件；中央通行空間、六盞本車吊燈與兩端暖氣可辨。
- 無額外乘客座椅，維持紙、木、布料、黃銅與冷夜色風格。

**對不上／無法核對**：

- 兩檯在視覺上被壓縮，無法確認 6m／6.5m 長度與 1m 間隔；工具牆與零件櫃精確尺寸、原 x 座標也不能由透視圖量取。
- 左櫃遮住北側窗，窗總數與遠端側門未完整核對。
- 工具種類、抽屜數量、齒輪、虎鉗與機械造型為新增美術細節，不是 JSON 中有各自座標的物件。
- 實際 1672×941。

### 13. render-car9-caboose.png

**JSON 基準**：北側值勤台 x=3…7、y=2…3；紀錄櫃 x=8…11、y=2.5…3；置物櫃 x=12…16.5、y=2.5…3。南側一張休息鋪 x=4…6、y=0…1，非可預約床。尾平台 x=19…20、跨 y=0…3，含在 20m 車長內；x=20 封閉護欄高 1m，其北側上方另有 W17 固定瞭望窗，無東端連通門。北側 x=17 的 W16 也是瞭望窗。

**對得上**：

- 左近端值勤台與車長、後方低紀錄櫃及置物櫃，右側一張單人休息鋪，分側與用途正確。
- 中央走道通到遠端有頂觀察平台，尾端封閉護欄可辨，未誤畫成通往下一節的連通門；可看見後方星空與鐵軌。
- 六盞中央吊燈、左右兩端暖氣、手作木材／布料／黃銅配色延續系列。

**對不上／無法核對**：

- **W17 尾端固定瞭望窗未清楚畫出**：尾平台後方表現成較寬開放景觀，沒有獨立明確的北側 1m 固定窗；不能宣稱 17 扇窗完整符合。W16 的特殊瞭望功能也只呈一般側窗，未能獨立驗證。
- 尾平台 1m 深、跨 3m 寬與護欄 1m 高沒有精確尺度；全景看起來較寬，不能拿來當建模比例。
- 值勤台、紀錄櫃、置物櫃及休息鋪的精確長度與 x 間距未驗證；遠端兩側上下車門未清楚完整呈現。
- **額外加了一盞值勤桌燈和一張值勤椅**，JSON 未列；車長坐在桌前而非提示詞要求站立。圖中休息鋪仍只有一張。
- 實際 1672×941。

