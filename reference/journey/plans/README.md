# 夜航旅程・站點平面配置圖

這些圖全部由這台電腦上的 Codex CLI（ChatGPT 登入）用內建 image_gen 生圖工具產生，同名 .json 也由 Codex 依圖填寫。給雲端照圖蓋成可以走動的 3D 場景用。

> 圖檔（PNG，每張約 3 MB）留在 `codex/journey-plans` 分支的同一個資料夾，這裡只放 json 與說明，避免主分支變肥。場景程式讀的是 `dashboard/journey/plans.js`（由這些 json 精簡而來）。

座標：單位公尺，原點在圖左下角，x 向右、y 向上；場地 200 × 120 公尺；列車由左往右行駛。json 的 zone x,y 是矩形左下角。

| 檔名 | 站 | 尺寸 | 重畫次數 | 備註 |
|---|---|---|---|---|
| depot.png | 晨庫 | 1619×971 | 0 | 一次合格。variation 是圖畫好後另請 Codex 看圖補寫（季節／時段要求在這張出圖之後才加入，圖上沒有季節標記）。 |
| ferry.png | 燈籠渡口 | 1619×971 | 0 | 一次合格。 |
| midnight.png | 十二點便利站 | 1536×1024 | 0 | 一次合格。販賣機畫了 48 台。 |
| mine.png | 回聲礦坑 | 1619×971 | 0 | 一次合格。四層：-8、-16、-24、-32 公尺。 |
| blank.png | 空白站 | 1536×1024 | 1 | Codex 自己檢查發現第一版鐵軌穿過月台，用編修模式把鐵軌往下移（算重畫 1 次）；我檢查後沒有再要求重畫。 |

檢查標準（我逐張打開看過）：正上方俯視、繁中字看得懂、有比例尺、有列車行進方向或指北、★下車點在月台上、從下車點有路到各重點。

## 交給 Codex 的工單

每張都是同一份外框＋共同要求＋該站內容。

### 外框

```
你是工作室的畫師。請用你內建的圖片生成功能（image generation）畫一張圖，不要用程式碼、SVG、Python 或任何繪圖程式去畫，一定要是生圖模型生成的圖片。

完成後：
1. 把生成的 PNG 存到 reference/journey/plans/<name>.png（橫式，寬至少 1536 px；如果原圖寬度不到 1536，可以用工具等比放大到 1536 寬，但不要改內容）。
2. 依你畫出來的那張圖，寫 reference/journey/plans/<name>.json，格式：
{ "name": "...", "size_m": [200, 120], "track": { "y": 鐵軌中心y, "x0": 0, "x1": 200, "direction": "+x", "note": "..." }, "arrival": [x, y], "zones": [{ "id", "label", "kind": "walk|building|water|pit|prop|hero", "x", "y", "w", "h", "note" }], "paths": [[x,y],...], "variation": { "spring", "summer", "autumn", "winter", "early_morning", "morning", "noon", "afternoon", "evening", "late_night" } }
座標單位公尺，原點在圖的左下角，x 向右、y 向上；zone 的 x,y 是該矩形左下角。json 要和圖一致（區塊名稱、位置大致吻合）。paths 是從下車點走到各重點的主要路線折線。variation 每項用一兩句繁體中文寫這張圖在那個季節或時段有什麼不同（要對應圖上標的季節／時段元素）。
3. 只寫這兩個檔，不要動其他檔案，不要 git commit、不要 push。
4. 最後一行回覆你給生圖用的完整提示詞原文，前面加「PROMPT:」。

以下是這張圖的要求：
```

### 共同要求

（最後一條「季節與時段」是 depot 畫完後才加入的。）

```
【共同要求】
- 正上方俯視的 2D 平面配置圖，像遊戲關卡設計圖或建築配置圖。不是透視圖、不是效果圖、不要人物特寫。
- 橫式。畫的範圍是實際 200 公尺 × 120 公尺，圖上有 10 公尺的淡格線、比例尺、指北或「列車行進方向」箭頭。
- 一條鐵軌水平橫貫整張圖（左到右是列車行進方向），位置在圖的中間偏下。月台緊貼鐵軌，月台上用★標出「下車點」。
- 每個區塊用淡彩色塊分開，標上繁體中文名稱。清楚區分：可以走的地面與路徑（步道、橋、樓梯、棧橋）、建築物（畫出牆和門的位置）、水面、不能走的地方。從下車點走到每個重點都要有路可以到。
- 乾淨的線稿加淡彩，米色紙底，字要清楚好讀。
- 全部原創設計，不要照任何現成的遊戲、動畫或地圖。世界觀是一列叫「夜航」的蒸汽夜行列車沿途停靠的站，手作模型感（紙雕、木頭、布料），住的是 Q 版黏土小人。
- 場景會依台灣時間自動變化：四季（春夏秋冬）加六個時段（早晨、早上、中午、下午、晚上、深夜）。平面配置本身不變，但請在圖上用小圖示或小字標出會跟著季節或時段變的東西：樹與花的位置、會結冰或積雪的地方、夏天才擺出來的攤子或座位、不同時段才亮的燈。
```

## depot（晨庫）

### 該站內容

```
【這張的內容】depot（晨庫）：列車每晚出發、天亮前回來的車庫。要有：鐵骨玻璃拱頂的大車棚（鐵軌穿過它）、庫門（門外的軌道是用星光鋪出來的，請標「星光鋪軌從這裡開始」）、轉車盤、水塔、煤台、號誌樓、站務小屋、員工宿舍或茶水間、一小片菜園或晾衣場這類生活感的角落。版面配置由你自己設計。
```

### Codex 實際給生圖工具的提示詞

```
原創遊戲關卡配置圖「晨庫｜夜航列車的家」。請直接生成一張橫式 PNG 圖片，寬至少 1536 像素，建議 2000×1280。這是美術化但可讀的建築／關卡平面圖：嚴格正上方 90 度俯視、正交投影、純 2D，沒有地平線、沒有側面立面、沒有透視或等角效果。整座基地實際為 200 公尺寬×120 公尺高，矩形場地比例嚴格 5:3；場地外留窄紙邊放標題和圖例。米色紙底、細緻深褐線稿、淡彩功能色塊、淡淡木紋紙雕布料質感，像手作模型的設計圖。世界觀是蒸汽夜行列車「夜航」每晚出發、天亮前返回的車庫，住著 Q 版黏土小人；小人如出現僅為極小的俯視比例點景，絕不畫人物特寫。所有設計原創，不參照現成遊戲或動畫。

製圖基準：場地原點在左下角，x 向右 0–200 公尺，y 向上 0–120 公尺。全場鋪 10 公尺間隔的淡灰格線，外框標示 0、50、100、150、200 與 0、40、80、120 公尺；下邊紙邊畫「0—10—20 公尺」比例尺，上邊紙邊畫北向箭頭。不要把座標說明文字全部印上圖。

請依下列大致公尺座標配置，保持清楚易讀，不必在圖面印座標數值：
1. 一條主鐵軌中心 y=40，水平直線從 x=0 貫通到 x=200；枕木、雙鋼軌清楚，軌道帶不可步行。主軌全程水平，不彎曲。右側標出明確向右箭頭和繁體中文「列車行進方向 →」。
2. 左側大車棚矩形 x=12–90、y=27–63，主軌從棚內水平穿過。鐵骨玻璃拱頂用俯視的透明青灰玻璃格架表示，透見軌道與一台小蒸汽機車；絕不可畫拱頂立面。粗牆和門洞清楚，北牆 x=56 有人行門。棚內主軌北側有可步行維修走廊。繁體中文大標「鐵骨玻璃大車棚」。東牆 x=90、y=40 是「庫門」，畫門扇平面符號。庫門以右 x=90–200 的主軌是星光鋪成的軌道，保留清楚的軌形但枕木變成細碎金色星點；庫門外以引線標註原文「星光鋪軌從這裡開始」。
3. 月台 x=98–150、y=45–54，緊貼主軌北緣，淡暖黃，邊緣有安全線；在 (112,50) 畫醒目的紅褐色「★ 下車點」。平台北側有出口連通步道。
4. 圓形「轉車盤」中心 (123,88)，半徑 17 公尺，灰紫色圓形深坑，金屬轉橋和旋轉圓環清楚。從主軌 (100,40) 分出一條支線，向東北接到轉車盤南側，軌道清楚連接。環形坑不可步行，以護欄和淡斜線表示；西側安排可走的觀景維修棧台及小階梯，從主步道通達，不能以人行路直接穿坑。
5. 北側補給區：「水塔」x=19–39、y=81–102，俯視圓形藍色水槽與支架、北方沒有巨大立面；「煤台」x=49–76、y=80–102，淡赭色有矮牆的黑煤料格，南側有階梯與工作台。煤堆不能走，工作台可走。水塔南側門／梯和煤台南側階梯都接步道。
6. 「號誌樓」x=165–184、y=55–72，有明確外牆和西側門、室內樓梯符號；旁邊小號誌裝置。從主步道直接走到西門。
7. 東北生活區「員工宿舍・茶水間」x=160–191、y=84–106，以屋頂切開的平面畫外牆、內牆、南側門洞，裡面有床位、茶桌、布料小地毯。南門接生活區支路。
8. 南側「站務小屋」x=126–150、y=12–30，屋頂切開看見牆、北側門、櫃台及時刻表桌，北門接步道。「菜園與晾衣場」x=164–193、y=12–31，菜畦、窄田埂、俯視晾衣繩與彩色布，西北入口接步道。左下「雨水池」x=18–41、y=12–29，淡藍色水面，圍欄清楚，東北岸有木棧橋觀察點，由步道可達；水面不能走。
9. 步道淡奶油黃色，以清楚雙邊線畫可行走範圍。主步道沿 y=68 從 x=8 到 x=193，繞開建築和支軌，跨越支軌處畫帶護欄的人行小橋，橋面覆蓋支軌但不斷開軌道。月台從 (112,54) 接到主步道；主步道分支到大車棚北門、水塔南梯、煤台南梯、轉車盤西側棧台、號誌樓西門、宿舍南門。南側步道沿 y=34，從 x=42 到 x=193；用 x=113 的指定人行平交道從月台往南越過主軌，清楚畫安全鋪面、柵欄和「人行平交道」，接南側步道，分支到站務小屋北門、菜園入口、雨水池東北棧橋。所有重點都能從★下車點循可走步道抵達，不用穿牆、走入煤堆、下坑或涉水。

文字：所有標籤必須是清晰正確的繁體中文，大小足以閱讀，採端正手寫印刷字感，避免文字與鐵軌、格線、物件重疊；必要時用短引線與米色標籤底。上邊紙邊標題「晨庫」，小副標「夜航列車的家｜200 × 120 公尺」。精簡圖例放紙邊：「可行走」「建築」「水面」「不可通行」。建築淡灰藍／淡赭紅，步道奶油黃，生活區淡綠，水面淡藍，坑洞灰紫；禁行區以淡斜線與邊界表示。視覺重點是完整、可玩、路線相通的平面配置與準確的繁體中文，乾淨留白、細節精巧、不擁擠，無寫實光影、無戲劇鏡頭、無浮空立體建築。
```

## ferry（燈籠渡口）

### 該站內容

```
【這張的內容】ferry（燈籠渡口）：河邊的水路夜市。主角是一面立在河裡、很長的皮影戲幕（和鐵軌平行，長約 120 公尺）；岸上有一盞打光的大燈，鐵軌在燈和幕之間，列車開過時影子會被打在幕上。要有：夜市街（兩排攤位）、碼頭與伸進河裡的棧橋、看戲的船停靠區、可以走上去的水上看台、操偶人的後台走道、掛燈籠的橋、放紙燈的河階。版面配置由你自己設計。
```

### Codex 實際給生圖工具的提示詞

```
Use case: infographic-diagram.
請生成一張完整原創、可讀性高的「夜航」蒸汽夜行列車沿途站點關卡平面配置圖。標題繁體中文「燈籠渡口」，副標「夜航｜河上皮影與水路夜市」。橫式高解析 PNG，優先 2560×1600，寬至少1536。全圖只有正上方垂直俯視的2D正投影平面圖，沒有透視、沒有等角視角、沒有立體效果圖，建築用屋頂移除的牆線、門洞與開門弧表示。細緻乾淨的深褐線稿、淡彩區塊、米色紙底，紙雕邊緣、木紋、布料的手作模型質感；少量極小Q版黏土居民只畫頭頂辨識尺度，不能有人物特寫。全部名稱、圖例、小字都用清晰好讀的繁體中文，禁止簡體字。這是一張設計師能據此製作關卡的地圖，重視通路、比例與標示。

版面：中央是一個精確200公尺寬×120公尺高的矩形世界範圍，20欄×12列的10公尺淡格線，四邊有公尺刻度，左下為(0,0)，向右x增加，向上y增加。世界矩形必須保持5:3比例。標題與圖例放在矩形外的窄紙邊，不佔用世界尺寸。下邊有「0　10　20　40公尺」比例尺。右上指北箭頭「北」。區塊採奶油黃可走地面、粉桃建築、青藍水面、淺木色棧橋、斜線不能走區、淡金光路。不要把示意光路誤畫成道路。各區塊有獨立中文標籤，文字不要壓住門或路線。

嚴格的主要幾何關係（座標是公尺，原點左下）：
一條且只有一條連續鐵軌由(0,43)水平貫通到(200,43)，單線雙鋼軌加枕木，鐵軌中心y=43，中間偏下；在鐵軌上畫一列短短的蒸汽列車俯視輪廓，位置約x90到112，不遮鐵軌連續性，文字「夜航」，旁有向右箭頭「列車行進方向 →」。鐵道用地y39到46標「鐵道禁入」，旅客不得平交穿越。
月台緊貼鐵軌北側，x16到58、y46到54，畫黃色安全線，用明顯★在(38,50)標「★ 下車點」。月台東端接北岸步道，西端接跨軌天橋。跨軌天橋在x6到12、y30到58，用俯視橋面、兩端樓梯與橋下虛線鐵軌，標「跨軌天橋」，確保南北岸陸地行人跨鐵軌有安全通道。

整條河位於y66到120，青藍色水面，清楚標「燈河｜水面不可步行」。河岸是水平而略帶手切紙邊的y66線，岸邊一條連續寬6公尺的「北岸步道」，y56到62，連接月台、所有入水棧橋、河階與橋。
最重要主角：一面立在河中的巨大長條布製「皮影長幕｜長120公尺」，x40到160、中心y94，與鐵軌完全平行。正俯視必須只畫長幕的細長布邊和木立柱平面，不要豎起畫成透視牆，不要整片立面朝觀眾。以非常清楚的長120公尺尺寸線強調長度。屏幕上以幾個平面示意符號註明「列車影子投映」。屏幕北側有連續「操偶人後台走道」，x36到164、y98到103，淺木棧道加扶手，西端連接燈籠橋；幕東西兩端各有短連接棧道銜接後台。小型「偶具房」在x8到22、y100到112，畫牆與朝東的門，以木棧道接後台。
「投影大燈」位在南岸陸地(100,17)，圓形底座直徑8公尺，朝北照長幕。用半透明極淡金色扇形與兩條細虛線連到幕兩端，圖上明寫「大燈 → 列車 → 長幕」及「光束越過低矮看台」。燈與幕之間一定有鐵軌，沿x100的投影中軸不能放高建築、樹木。大燈能從南側步道走到，底座有維護小平台。

「夜市街」位在南岸左側x16到76、y6到36，兩排整齊攤位，南排y8到16、北排y28到36，中間x16到76、y18到26是寬敞可走的「夜市街」主路；攤位用粉桃色、牆板線、面向中間街道的開口和布篷，明確看見是兩排。由跨軌天橋南端沿x12接入夜市街西端，夜市東端經y22步道到大燈。標幾個攤種「茶攤」「紙燈攤」「熱食攤」。南岸右側x130到172、y12到30是「夏季涼席」及「夏季冰攤」，用虛線範圍及太陽小圖示，非夏季收起，步道在南側y8接大燈及天橋。
「掛燈籠的橋」在x23到31、y62到103，南端接北岸步道，北端右轉接後台走道、左轉接偶具房。畫連續可走橋面和兩側燈籠圓點，標「燈籠橋｜晚上亮燈」，保留水下不可走區。
「水上看台」x56到142、y71到80，寬闊低矮木平台，有數排簡化座椅、清楚走道、扶手、正北面朝長幕。由(60,62)到(60,74)以及(138,62)到(138,74)兩支木棧橋與北岸相連，觀眾能步行上去。標「水上看台｜低矮不擋光」。
「看戲船停靠區」x46到152、y83到91，畫數艘朝長幕的小型平底船俯視形和繫纜點，船與看台之間有短登船板，水面本身不可走；中文標籤放旁邊，用細線指向船區，不蓋住船。
「碼頭」在x164到190、y71到78，一條x173到179、y62到78的「入河棧橋」連岸，船位在x162到192、y82到91。以木紋甲板、繫船柱、俯視船隻清楚區分。北岸x181到194、y48到58有小型「渡口屋」，牆與朝西門洞、門前步道通岸路。
「放紙燈河階」在x150到166、y59到68，用平行階梯線逐階降到水邊，旁有小字「傍晚放燈」，紙燈浮點只在附近小塊水面。接北岸步道，最低濕階畫斜線、標「濕階止步」。

季節與台灣時間的變化標記要落在實際元素旁，不改變配置：北岸西端x3到16、y58到64的樹與花壇標「春花／秋葉」；東岸x184到197、y61到66的岸樹標「夏蔭／冬雪」；後台北側及河沿小圖示標「冬：棧橋薄雪、岸緣薄冰」，結冰水面仍不能走。夏季涼席和冰攤標「夏限定」。不同時段燈火以小圓圖示表示，底部圖例用短而清楚的六項：「早晨：河霧、引路燈」「早上：備攤、清掃」「中午：遮棚、燈熄」「下午：操偶排練」「晚上：亮燈、開演、放紙燈」「深夜：收攤、橋燈微亮」。再用細小引線或相同圖示對應到河霧水域、攤位、看台遮棚、後台、大燈、燈籠橋、河階。白天淡彩底圖中可用暖色小光點標記晚間燈的位置，不要整張畫得很暗。
最後附一個很小的地圖圖例：「可走地面／建築與門／水面禁入／木橋與棧道／季節變化／時段燈火」。地圖上從★下車點到每個重點都有實體連續可走的步道、橋面或門洞，細橘色虛線只沿可走地面提示主遊線。不要額外支線鐵軌，不要寫英文地名，不要任何現成遊戲或動畫元素，不要浮水印，不要照片。
```

## midnight（十二點便利站）

### 該站內容

```
【這張的內容】midnight（十二點便利站）：永遠停在半夜十二點的雨夜小站。主角是沿著月台排成長龍、會跟人打招呼的販賣機（至少四十台，排成一長排）。要有：一間不打烊的便利商店（畫出店內貨架、櫃台、座位區）、停車場、公車亭、電話亭、時鐘停在 12:00 的立牌、積水的窪地、回收桶與長椅的角落、屋頂可以上去的樓梯。版面配置由你自己設計。
```

### Codex 實際給生圖工具的提示詞

```
Use case: infographic-diagram. Generate ONE original high-resolution landscape PNG, ideally 2400×1600 or at least 1536 pixels wide. This is an accurate readable game level floor PLAN, titled「夜航｜十二點便利站」, subtitle「MIDNIGHT・永遠停在 12:00 的雨夜」. Strict orthographic straight-down 2D plan, camera exactly vertical, NO isometric, NO perspective, NO angled facades, NO 3D rendering. Clean delicate charcoal architectural linework and pale watercolor zoning on warm beige paper, handcrafted paper-cut / wood / cloth world inhabited by tiny chibi clay people, only a few tiny overhead figures for scale, no portraits. No existing franchise, no real brands.
MAP GEOMETRY: a clearly outlined rectangular 200 m wide ×120 m high site, x rightward, y upward, origin at lower-left; accurate faint square 10 m grid (20 columns ×12 rows), small coordinate ticks 0,50,100,150,200 horizontally and 0,30,60,90,120 vertically. Map fills almost the whole page with slim title and legend margins. Keep north upward. Print a 0–10–20 m scale bar and arrow「列車行進方向 →」. The following positions are in meters measured from site lower-left and must guide the drawn arrangement, not appear as paragraphs.
RAIL AND HERO: ONE railway runs perfectly horizontally across the entire site from x=0 to200 centered at y=35, track bed y31–39; sleepers, two rails. NO second railway. Left to right travel. Warm pale ochre platform x=6–194, y40–61, immediately adjoining the north rail edge. Add tactile safety strip and bold star at (100,44), label「★ 下車點」. The main subject is EXACTLY 48 distinct friendly vending machines arranged in ONE SINGLE UNBROKEN STRAIGHT HORIZONTAL ROW along the platform, x=16–184, y54–59; all identical footprint and facing south, pastel alternating pale mint/coral/cream/blue, lit little smiling displays and a few speech bubbles「晚安」「你好」. Draw them as small overhead rectangular equipment footprints, with a tiny visible display symbol on the south edge, not perspective buildings. Visually countable 48 individual rectangular units, no stacked rows, no omissions. Label the row「會打招呼的販賣機長龍・48 台」 with a clean leader. Leave the ENTIRE platform aisle y42–52 clear. At west x8–14 and east x186–192 there are continuous routes around the two ends of the machine row leading north to the main promenade y63–71. The machine row is never cut by an exit.
BUILDINGS AND DESTINATIONS NORTH OF TRACK: convenience store cutaway footprint x70–132,y78–110, label「不打烊便利商店」 and「24H」. Clear solid outer walls, a large south door at (100,78) opening to a short entrance path from the promenade; show THREE internal parallel shelf aisles labeled「貨架」, checkout near southeast labeled「櫃台」, table/chair seating at northeast labeled「座位區」. Interior must be a readable true top-down floor plan with reachable aisles. Attached eastern stairwell x134–142,y76–88 with treads and upward arrow labeled「上屋頂樓梯」, reached from the promenade. Leads north to accessible little rooftop terrace x134–154,y88–110, label「可上屋頂」; show flat deck, perimeter railing and landing linked to the top of stairwell, guard rails with clear entry. This annex alone shows its roof deck; store stays a cutaway plan.
Parking x12–58,y82–110, slate lavender pavement labeled「停車場」, six marked bays and two small overhead cars, a clearly separate pedestrian sidewalk on the east/south boundary connecting to promenade. Bus shelter x14–34,y70–78 labeled「公車亭」, bench and a small overhead roof outline, open south frontage connected to promenade. Telephone booth x43–49,y70–77 labeled「電話亭」, wall outline and south door. A freestanding stopped digital clock sign near (100,67), top-down small base with a legible leader plaque「時鐘立牌 12:00」, it does not obstruct the walk.
East rain garden: an irregular pale blue puddled depression roughly x163–191,y85–109, label「積水窪地・不可步入」; dashed dark rim and blue ripple hatching differentiate nonwalkable water. A narrow wooden accessible jetty from dry path at (157,96) to (177,96) extends over puddle's west edge and has a railing, label「觀雨棧橋」. A dry permeable walking path x153–160 from promenade to jetty, and a clear loop around the outside of the depression. At x163–190,y72–81 draw a pleasant paved recycling/bench corner labeled「回收桶與長椅」 with three distinct recycling bins and two wood benches on accessible paving. Warm lamps along promenade and terrace, reflect in rain.
SEASON / TIME FEATURES, ALL IN TRADITIONAL CHINESE: mark tree and flower positions in small planting islands along north boundary and east/west edges; attach tiny icons/short leaders「春・花開」「夏・濃蔭」「秋・落葉」「冬・積雪」. On puddle label「冬・薄冰」, store/terrace roof edges「冬・積雪」. A dashed optional footprint with folding tables and small cart in west-central plaza x52–66,y72–81, label「夏季限定・冰飲攤／座位」; it does not block routes. Near lamps, machines, store window, put tiny understandable clock/sun/moon icons. In lower southern site band y4–23, place neat small legend cards, separated from railway by a low planted drainage/maintenance buffer at y25–29, never clutter main northern plan. Legend「時段變化｜台灣時間」with six short readable entries:「早晨・露珠微亮」「早上・花圃甦醒」「中午・遮棚展開」「下午・暖色窗光」「晚上・步道燈亮」「深夜・販賣機全亮」. State「天空永遠雨夜，12:00 不走；時段僅改變燈光與活動」 in small clear print. Seasonal tiny legend「春花／夏攤／秋葉／冬冰雪」. Include key「米黃＝可走　粉色＝建築　藍色＝水面　斜線＝禁入」, so all surfaces are unambiguous.
CONNECTIVITY: draw broad cream pedestrian promenade across x8–192,y63–71; show clear connected branches to all doors, parking sidewalk, bus shelter, phone booth, clock sign, seasonal cart, stairwell, recycling/bench corner and jetty. From star, walk along platform to either END of vending row, then north and along promenade. Highlight this route with subtle dotted gold arrows; never route through equipment, walls, tracks or water. Hand-drawn raindrop ripples and soft puddle reflections suggest perpetual midnight rain, yet the plan is bright, beige and legible, no dark full-screen overlay. All labels large readable Traditional Chinese, minimal orderly callout leaders, no English paragraphs, no perspective. Elegant original production quality, functional navigable layout.
```

## mine（回聲礦坑）

### 該站內容

```
【這張的內容】mine（回聲礦坑）：階梯狀的露天礦坑，一圈一圈往下，岩壁嵌滿封著聲音的水晶。鐵軌是星光鋪的，直接橫跨坑口上空。要有：坑緣的月台、礦工小屋、收聲音用的銅喇叭陣、往下走的之字形步道與一座升降籠、每一層平台上的水晶叢、坑底最大的一顆水晶、試音台（對著礦坑喊話的地方）。請用等高線或層次色標出每一層的深度。版面配置由你自己設計。
```

### Codex 實際給生圖工具的提示詞

```
Use case: infographic-diagram. Generate ONE original, high-resolution landscape PNG, ideally 2560 × 1536 or larger, aspect ratio 5:3. This is a finished 2D game level FLOOR PLAN of 「夜航｜回聲礦坑」, a 200 m × 120 m station for an original steam night train world inhabited by tiny chibi clay people. STRICT ORTHOGRAPHIC TOP VIEW looking vertically down: flat cartographic plan, no perspective, no isometric, no tilted camera, no horizon, no building facade illustrations, no large characters. Beautiful precise dark brown linework, pale watercolor zoning, warm beige paper, subtle paper-cut edges, wood and fabric details. Plan clarity and readable Traditional Chinese typography come first.

FRAME AND SCALE: use one main rectangular map occupying nearly the whole canvas, with 200 m horizontal extent and 120 m vertical extent, a very faint square 10 m grid (20 columns and 12 rows), and a neatly defined coordinate frame. Coordinates below use metres, origin at LOWER LEFT, +x right, +y up. Put restrained coordinate ticks 0, 50, 100, 150, 200 along the map bottom and 0, 40, 80, 120 on its left. Keep a compact title in the upper left; a north arrow and a 0–10–20 m scale bar in the upper right. Any legend stays compact in unused margins, never over key structures. All map labels are Traditional Chinese, large enough to read, correctly spelled, clean printed lettering.

MAIN LAYOUT: an enormous stepped open-pit mine, approximately elliptical, centered near (123,63), outside bounds x=55..190, y=12..111. Draw nested, irregular, clearly separated contour bands like a precise quarry plan, NOT a cross-section. Four depth levels with readable labels 「第一層 −8m」「第二層 −16m」「第三層 −24m」「坑底 −32m」. Walkable flat terrace bands in pale peach, pale ochre, pale lilac and pale blue-green; steep rock wall bands between them in darker muted violet with tight hatching and labels 「岩壁・不可通行」. Railings at exposed edges. Many small clusters of faceted crystals embedded in EACH level's rock walls and standing on each terrace, with small sound-wave curls sealed inside them. Title these 「封聲水晶叢」. Near (131,61), in the bottom basin, draw the biggest top-view faceted turquoise/amethyst crystal of all, surrounded by an accessible viewing ring, labelled 「坑底主晶」. It must clearly be the destination.

RAIL AND ARRIVAL: one and only one perfectly straight HORIZONTAL railway runs unbroken from left map edge x=0 to right map edge x=200 at y=38, middle-lower portion. It is made of starlight: two pale luminous blue rails, tiny gold star sleepers, and a narrow transparent-looking lattice bridge spanning the open mine from its west rim to east rim. Draw dotted contours visible underneath the elevated span. Write 「星光鐵軌・坑口上空」 and a clear rightward arrow labelled 「列車行進方向 →」. It never bends or descends into the mine. On the north side of the rail at the WEST rim, place a long wooden platform approximately x=7..55, y=40..50, exactly adjoining the railway, labelled 「坑緣月台」. On it put a very clear golden ★ near (31,45), labelled 「★ 下車點」. There is a safe exit from the platform northward into the walking network; pedestrians do not walk along railway tracks.

WEST RIM FACILITIES: a small miner's hut roughly x=9..35, y=83..101, labelled 「礦工小屋」. Show this as an actual architectural floor plan, roof omitted, wall thickness, workbench, bunks, a clear south-facing doorway and its opening arc. A copper sound-collecting horn array roughly x=10..38, y=60..76, labelled 「銅喇叭陣」, has six bronze trumpet bells oriented toward the pit, joined by thin copper tubes and record bottles. A fenced wooden shouting/testing deck projects over the west rim near x=44..65, y=63..74, labelled 「試音台」, open toward the quarry with small concentric echo arcs. Connect the hut doorway, horn array, testing deck and platform by continuous broad cream-colored WALKABLE paths.

DESCENT AND LIFT: prominently show a continuous guarded ZIGZAG footpath and stair ramps descending the WEST/interior slope, approximately through (60,85), (94,85), (72,75), (105,75), (84,65), (115,65), (102,54), (128,54). Label 「之字形步道」. Its turns land on all four terraces; make each landing connect laterally to that terrace's crystal clusters. Use real visible stairs where slopes change, route arrows and railings, not floating lines across impassable walls. Continue from the final landing to the viewing ring of the biggest crystal. On the EAST side near (169,68), draw one square wooden/copper caged elevator, top view, labelled 「升降籠」, with landings at every depth and a dashed vertical-transport indication in plan. A narrow safe radial access deck connects the east rim walk to the lift, and the lowest landing connects to the bottom viewing ring. Draw a walkable outer rim circuit connecting back to the west facilities and platform, so both the lift and walking descent are reachable from ★. Do not turn the mine's rock walls into walkable ground.

SEASON/TIME ANCHORS INSIDE THIS SAME PLAN, not separate inset scenes: plant a few marked cherry trees and flower beds on the northwest rim, deciduous trees and lamps along the northeast rim, a compact summer-only tea cart with folding seats near the hut on an existing paved pad, a small pale blue non-walkable seepage pool at the southeast rim marked 「滲水池・冬結冰」, and snowflake marks on outer rim railings marked 「冬積雪」. Put small flower, sun, leaf and snowflake icons with concise labels 「春花」「夏攤」「秋葉」「冬雪」 next to their actual locations. Lamps on the platform, hut doorway, path turns and elevator are marked 「夜燈」. Place a compact, readable six-time-key near the lower left without blocking paths: 「早晨｜晶露」「早上｜採聲」「中午｜遮棚」「下午｜試音」「晚上｜燈亮」「深夜｜星軌」. These indicate time-dependent details: dew on crystals, opened horn shutters, summer fabric shade, active testing deck, warm lit lamps, and intensified starlight rails. Keep the physical layout identical across variations. One calm neutral daytime base plan with icons for the seasonal/time changes, not a collage of seasons.

LEGEND: small color swatches labelled 「可行走」「建築」「水面」「岩壁禁入」; distinct walkable cream paths and terraces versus hatched forbidden walls and blue water. A few tiny overhead clay workers may establish scale but must not obscure the plan. No unrelated decorations, no real franchise references, no photographic mockup, no oblique rendering. The whole image must be an elegant, highly legible original level-design plan with clear connectivity from the star arrival to every named attraction.
```

## blank（空白站）

### 該站內容

```
【這張的內容】blank（空白站）：還沒畫完的車站，整個世界只有鉛筆線，走過的地方才會上色。要有：只畫了輪廓的月台、站牌與站房；散在原野上的巨大文具（一枝大鉛筆、一塊橡皮擦、一把尺、一個削鉛筆機）可以爬上去；幾塊等著被上色的區域（一片田、一小片樹林、一個池塘、一間小屋、一座風車），每塊標上「待上色」；一條彎彎的小路把它們串起來。版面配置由你自己設計。
```

### Codex 實際給生圖工具的提示詞（第 1 次）

```
請以內建生圖模型原創繪製一張《夜航・空白站 blank》遊戲關卡平面配置圖，輸出橫式 PNG，建議 2400×1440 或更大，寬至少1536像素。絕對正上方90度俯視、正投影的2D平面，不是鳥瞰透視、不是立體效果圖；所有物件像建築平面圖一樣畫頂面及輪廓，禁止地平線、立面、人物特寫、現成IP。世界觀是蒸汽夜行列車「夜航」停靠的未完成車站，紙雕、木頭、布料與Q版黏土小人居住的手作世界，但本圖以清晰地圖為主，可不畫居民。米色紙底、精細石墨鉛筆線、少量極淡粉彩分區：世界大部分只有未完成的鉛筆輪廓，只有★下車點附近已走過的幾公尺路面有實際柔和顏色與逐漸淡去的彩色腳印；其餘區塊的極淡色只是規劃色碼，並非已上色。繁體中文標籤清晰、工整、對比足夠，不要簡體字或密密麻麻長段落。畫面是一個完整200公尺×120公尺的長方形地圖，地圖網格在x、y方向每10公尺一格，20欄12列，兩軸等比例；原點在地圖左下角，x向右y向上。四邊有細邊框，底部及左側適量數值刻度；標題放上方邊框外，圖例與比例尺放下方邊框外，不遮地圖。比例尺標「0　10　20公尺」。以下位置皆為公尺，大致遵守，圖中不必印出所有座標。單一鐵軌中心y=30，從x=0水平直通x=200，不彎曲，左右端接到圖框；用兩條軌線和枕木畫出，旁標「夜航鐵軌」，有醒目向右箭頭「列車行進方向 →」。鐵軌不可步行，無需畫列車。只畫輪廓的月台緊貼鐵軌北側，範圍約x82至118、y34至42，在(100,38)畫★與「下車點」。站牌立於月台西端，標「空白站」。輪廓站房約x68至86、y44至57，拆去屋頂顯示牆線與南側門洞，連接月台與步道，標「站房・輪廓」。可走步道用淡米黃雙線，不可走的未繪原野用稀疏斜線並標「未繪原野・不可走」。設計一條連續彎曲環形小路：從下車點向北離開月台，到(100,47)後向西經(70,55)、(45,64)、(30,68)，再向北蜿蜒經田地南側、樹林南側(75,78)、池塘南側(120,74)、小屋南側(170,80)，繞至風車東側(187,65)，再向南經(180,44)、(140,44)，回到(100,47)；路線不可穿過建築牆、水面或文具實體。以短支路連接每個景點入口，不留孤島。五塊待上色區：左上x14至44、y78至100為鉛筆線田畦「田地｜待上色」；中上x60至88、y88至110為樹木頂視輪廓「樹林｜待上色」，林間小徑接主路；右中上x110至142、y84至105是未上色池塘「池塘｜待上色」，岸線內用極淡藍規劃色及波紋，水面不可走，南岸木棧橋可達並清楚畫出；右上x164至182、y88至104為「小屋｜待上色」，剖屋頂平面顯示牆和南側門；右側x163至181、y52至72為「風車｜待上色」，圓形底座及俯視四葉風車，西南側入口連支路。四件巨型文具可爬上去，散落在原野：左中x20至60、y49至57是橫放「巨鉛筆」；x44至62、y63至74是「橡皮擦」；中央x87至125、y60至67是有刻度的「巨尺」；x132至150、y53至69是有削筆孔及把手的「削鉛筆機」。文具用鉛筆輪廓呈現，頂面用輕淡紫色規劃色，每件都有接到主路的木梯或斜坡，標「可攀爬」與入口箭頭；削筆機的刀口、筆尖等危險位置小區域用斜線標「禁入」，攀登步道繞開。建築、步道、池塘、禁行地、文具頂面用非常淺且可辨識的規劃色碼區分，圖例標「步道／建築／水面／禁行／可攀爬」，並寫「只有走過的地方才上色」。季節和時段只以局部小圖示與短字註記，不畫成多張小圖，不改地形：在樹林旁畫花與落葉小圖示，標「春花／夏蔭／秋葉／冬雪」；池塘旁標雪花圖示「冬季薄冰・禁行」；小屋南側留一小塊虛線框，畫折疊桌椅與遮棚輪廓標「夏季座位」；月台邊、路口、小屋門口畫小燈符號，旁註「晚上亮燈／深夜微光」；田地旁畫露珠圖示標「早晨露珠」；樹林小徑旁畫小太陽標「早上花開」；巨尺旁畫短影符號標「中午短影」；風車旁畫風與長影小圖示標「下午風起」。版面乾淨留白，所有名稱與圖示有足夠間距，畫面有未完成設計稿的詩意，同時能清楚閱讀各區與連通路線。不要以程式、SVG或矢量程式繪製，必須是生成模型直接產生的完整圖片。
```

### Codex 實際給生圖工具的提示詞（第 2 次：編修）

```
編修上一張由生圖模型生成的《夜航・空白站 blank》平面配置圖。只修正鐵軌與月台的相鄰關係，其餘版面、文字、物件、線稿、淡彩、格線、比例尺和圖例全部維持原樣。這仍是200公尺×120公尺、原點左下角的正上方2D遊戲關卡平面圖。現在鐵軌穿過月台，必須修正：把整條橫貫地圖的鐵軌和枕木向下平移，鐵軌中心改在y=19公尺，鐵軌最上緣在y=23公尺，恰好緊貼原本月台的南側邊界；保持原本月台大約x=67至110、y=23至35公尺的形狀、位置、★下車點、空白站站牌與其上所有內容。兩條軌線與枕木只能經過月台南方，不得穿越或被月台遮住。鐵軌必須從圖框x=0到x=200水平連續貫穿，移走後原y=26至31公尺兩側的舊鐵軌要還原成米色紙底、淡格線與原野斜線。把「夜航鐵軌」標牌和「列車行進方向 →」箭頭一併移到新的軌道位置，完整保留文字與向右方向。其餘全部不變，特別保留田地、樹林、池塘、小屋、風車各自的「待上色」標記；四件巨型文具及可攀爬木梯與禁入區；月台通往各重點的彎曲連續步道、棧橋與門洞；春花／夏蔭／秋葉／冬雪、冬季薄冰・禁行、夏季座位、早晨露珠、早上花開、中午短影、下午風起（長影）、晚上亮燈／深夜微光等所有圖示和繁體中文。維持橫式PNG、寬至少1536像素，原本清楚可讀的鉛筆線與米色手作設計稿風格，不添加其他元素。必須由生圖模型編修，不以程式或SVG重畫。
```

## depot variation 補寫工單

```
請打開 reference/journey/plans/depot.png 看圖，並在 reference/journey/plans/depot.json 加一欄 "variation"：
{ "spring", "summer", "autumn", "winter", "early_morning", "morning", "noon", "afternoon", "evening", "late_night" }
每項用一兩句繁體中文寫這張圖（晨庫：夜航列車每晚出發、天亮前回來的車庫）在那個季節或時段有什麼不同，要對應圖上真的有的東西（樹叢、雨水池、菜園與晾衣場、玻璃拱頂、星光鋪軌、路燈、號誌樓、宿舍等）。台灣的氣候為準。不要改其他欄位、不要改圖、不要動其他檔，不要 commit。完成後確認 json 能被解析。
```
