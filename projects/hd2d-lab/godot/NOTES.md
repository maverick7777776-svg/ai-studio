# 鷺汀坡（Godot 4.4 版 HD-2D）做法說明

原創場景：台灣南部河邊坡地小巷，雨後黃昏。紅磚兩層老屋＋木造騎樓、左側大榕樹與石階、右側水圳一路延伸到遠方、坡頂屋列、電線桿、檳榔樹、遠山晚霞。
所有像素材質、角色、構圖都是程式生成的原創內容；參考圖只拿來看光影、分層、景深的原理，沒有放進 repo。

## 檔案

| 路徑 | 內容 |
|---|---|
| `project.godot` | Forward+、MSAA 4x、陰影 8192、體積霧 192×192×128、SSAO/SSIL/SSR 最高品質、圓形散景最高品質；網頁版自動改用 Compatibility |
| `main.tscn` | 只有一個根節點，掛 `scripts/main.gd` |
| `scripts/main.gd` | 用程式組出整個場景：地面、水圳、老屋、騎樓、石階、榕樹、遠景、小物、角色、植物、粒子、霧、後製、輕點控制、時段／天氣 |
| `shaders/foliage.gdshader` | 植物、樹冠、氣根、晾衣的風擺（世界座標、陣風、底部或頂部固定）＋背光透射 |
| `shaders/pixel_sprite.gdshader` | 像素角色與小物：最近鄰、輪廓鼓起法線、面光側邊緣光（rim）、呼吸 |
| `shaders/ground.gdshader` | 濕石板＋草地混合、水窪（粗糙度 0.015 交給 SSR 反射）、下雨時的像素格漣漪 |
| `shaders/water.gdshader` | 水圳：不透明鏡面（才吃得到 SSR）、往鏡頭流的法線、漣漪圈、岸邊泡沫；法線以 1/24 m 像素格量化 |
| `shaders/sky.gdshader` | 時段漸層、柔和繪畫感晚霞雲（與像素地面對比）、太陽光暈、夜間星星 |
| `shaders/post.gdshader` | 色彩分級（暗部藍紫、亮部偏暖）、暗角、輕微色差、底片顆粒 |
| `tools/gen_concept.py` | 2D 構圖色稿 → `concept-2d.png` |
| `tools/gen_textures.py` | 生成全部像素材質 → `assets/tex/*.png`（56 張） |
| `tools/shot.sh` | 截圖：`tools/shot.sh 輸出.png 1600x900 --t=dusk [--rain]` |
| `tools/motion.sh` | 動態：Movie Maker 固定 24fps 連續幀 → ffmpeg 合成 mp4＋gif |
| `tools/xvfb.sh` | 起一個常駐 Xvfb（:77） |
| `tools/measure.py` | 截圖量測（亮度 p1/p50/p99、標準差、飽和度、最暗 10% 色），與審查代理同算法 |
| `shaders/voxel.gdshader` | 第 2 輪：體素葉團（每顆方塊一色、整團隨陣風擺） |
| `shaders/wind.gdshaderinc` | 第 2 輪：共用陣風（沿 +x 前進的波），草、樹冠、晾衣、風鈴同一條公式 |
| `export_presets.cfg` | 網頁匯出（Compatibility、無 threads） |
| `shots/` | 每輪截圖：`round1-desktop.png`（1600×900 黃昏）、`round1-phone.png`（390×844）、`round1-night.png`、`round1-rain.png`、`round1-motion.mp4`／`.gif`（800×450、4 秒、24fps） |
| `concept-2d.png` | 2D 構圖色稿（先做的關鍵畫面） |

## 怎麼跑

```bash
# 1. 生材質（已生好，改了才需要重跑）
python3 tools/gen_textures.py assets/tex
# 2. 第一次要先匯入資源
godot --headless --path . --import
# 3. 開啟（自動播放，無常駐 UI；點一下畫面才出 5 顆小按鈕，3 秒自動收）
godot --path .
godot --path . -- --t=night --rain      # 強制時段／下雨
```

命令列參數（放在 `--` 後面）：`--t=dusk|day|night`、`--rain`、`--no-rain`、`--shot=路徑.png --shot-frame=N`（截圖後自動結束）、`--hide-ui`。
沒有指定時段時依台灣時間（UTC+8）：06:30–15:30 白天、15:30–18:36 與 05:00–06:30 黃昏、其他夜晚；天氣每 4 分鐘有 50 秒細雨，切換時光線、天空、霧、濕度都平滑漸變。

Quan 電腦（Windows）：下載 Godot 4.4.1 stable（Windows 版），在 `C:\Users\Youqu\ai-studio\projects\hd2d-lab\godot` 執行
`Godot_v4.4.1-stable_win64.exe --path . --import`，再 `Godot_v4.4.1-stable_win64.exe --path .`。有獨立顯卡就能跑全部 Forward+ 效果；截圖用
`Godot_v4.4.1-stable_win64.exe --path . --resolution 1600x900 --fixed-fps 30 -- --t=dusk --shot=shots/x.png --shot-frame=45`。

## 雲端截圖環境

- Forward+ 在雲端用 **lavapipe（mesa-vulkan-drivers 的 CPU Vulkan）＋ Xvfb** 可以完整跑起來，體積霧、SSR、SSAO/SSIL、景深都有，所以截圖就是 Forward+ 的真實結果，不是降級版。
- 速度：1600×900 約 1.5–3.7 秒一幀。截圖用 `--fixed-fps 30`，讓時間與粒子固定前進，第 45 幀存圖（粒子用 preprocess 預跑、體積霧時間重投影收斂）。
- 坑：`xvfb-run` 在這個容器重開機後會卡住，改成自己起 `Xvfb :77`；腳本加 `--quit-after` 避免腳本錯誤時卡死。

## 做法摘要（對應審查 14 條）

1. **分層**：失焦前景（野薑花、芒草、竹籬）／角色＋石板路／老屋＋騎樓＋榕樹／坡頂屋列、電線桿、檳榔樹、水圳延伸／遠山／天空雲。
2. **光**：DirectionalLight 低角度（約 29°）暖色斜陽從左前方打，天空與環境光偏冷紫；窗內 OmniLight 暖燈。
3. **體積光**：全域體積霧很淡，榕樹周圍加一顆橢圓 FogVolume、水面加一層低矮 FogVolume；DirectionalLight `volumetric_fog_energy=3`，樹冠的 alpha-scissor 葉卡會把陰影投進霧裡形成光束；塵埃粒子是受光材質，只有在陽光裡才亮。
4. **陰影**：8192 陰影圖、PSSM 4 段、柔化最高；SSAO＋SSIL 做接觸陰影與色溢；扁平像素物件另加一張「只投影、轉向太陽」的投影片，影子才不會變成一條線。
5. **反射**：地面水窪粗糙度 0.015、水圳不透明鏡面，都吃 SSR；SSR 只反射畫面內的東西，所以把右側擋土牆拿掉，讓水圳一路延伸到遠方，水面才反射得到天空與遠景。
6. **景深**：CameraAttributesPractical 近景與遠景都模糊，焦點每幀鎖角色距離；散景形狀圓形、品質最高。
7. **會動的**：草花芒草野薑花（陣風）、樹冠、氣根、晾衣、風鈴、落葉、塵埃、蝴蝶、白鷺、炊煙、水圳流動與漣漪、雨＋水花、水窪雨滴漣漪、雲飄、鏡頭極慢呼吸、角色呼吸。
8. **像素一致**：全部材質 24 texel／公尺；方塊用世界座標 triplanar、uv 縮放到 24/貼圖寬；Sprite3D `pixel_size = 1/24`；最近鄰（含 mipmap）；水面與漣漪法線也量化到 1/24 m 格。
9. **色彩**：主色系＝磚紅、黑瓦、榕綠、夕陽橙、天空紫藍；後製把暗部推向藍紫、亮部推暖。
10. **細節**：九層塔／蘭花／辣椒盆栽、藍白拖、老腳踏車（含菜籃）、晾衣、風鈴、紅招牌、電錶箱、冷氣機、排水管、鐵皮雨遮、橘貓、落葉、電線、石板橋、路燈。
11. **角色**：原創 2 頭身小孩（草帽、白上衣、斜背書包、黃雨鞋），20×30 像素，站在石階下（左三分點），面光側有 rim。
12. **鏡頭**：FOV 28°（長焦），俯角 6°。為了讓天空晚霞與遠山入鏡，俯角比清單建議的 20–35° 小（見弱點）。手機直向改用固定水平視角、鏡頭往角色與老屋靠。
13. **後製**：泛光（HDR 門檻 0.9、只給亮部）、ACES、色彩調整、暗角、色差、顆粒。
14. **原創**：場景、角色、配色都是為「鷺汀坡」自己設計。

## 查到的資料

- Godot 官方「Volumetric fog and fog volumes」：體積霧只有 Forward+ 有；開了陰影的燈，陰影會出現在霧裡；可以全域密度很低、用 FogVolume 只在局部加霧；單次散射所以需要一點 emission／ambient inject 讓陰影不要太硬；`use_filter` 讓霧平滑。https://docs.godotengine.org/en/4.4/tutorials/3d/volumetric_fog.html
- Godot 官方部落格「Fog Volumes arrive in Godot 4」：提高 volume size 能在小範圍得到很銳利的光束（效能代價高，這裡拉到 192×192×128）。https://godotengine.org/article/fog-volumes-arrive-in-godot-4
- Godot 4 Beginners 的「Volumetric Fog and God Rays」：用遮擋物＋方向光陰影做光束的步驟。https://bramwell.itch.io/godot-4-beginners/devlog/588028/volumetric-fog-and-god-rays
- GDQuest「Setting up pixel art graphics in Godot 4」：像素材質要關壓縮、最近鄰取樣。https://www.gdquest.com/library/pixel_art_setup_godot4/
- Godot 論壇「Issue with 3D Sprite and Far DOF」：Sprite3D 透明混合會被遠景 DOF 誤糊，所以角色用 alpha scissor（discard）寫入深度。https://forum.godotengine.org/t/issue-with-3d-sprite-and-far-dof/78070
- Sprite3D 加法線貼圖的做法（用自訂 shader 取代內建材質）：https://eliornadir.github.io/gamedev/GodotSprite3DNormal

## 已知限制與弱點（round1）

- 俯角只有 6°，比 HD-2D 典型的 20–35° 平；這是為了讓簡報要求的晚霞、遠山入鏡的取捨。
- 光束（god rays）在主光從左前方打時不夠明顯；主光改成從後方逆光會更戲劇化，但老屋正面就會變暗。
- 角色在畫面上約 70–90 px 高，偏小；沒有走動動畫。
- 水窪反射存在但偏淡；SSR 只反射畫面內的東西，畫面外的天空只能靠天空 cubemap（沒有雲）。
- 樹冠是 1500 張葉叢卡，近看會有「卡片感」。
- 網頁版（Compatibility）沒有體積霧、SSR、SSAO/SSIL、FogVolume，畫面明顯比較平，只當預覽。

## 網頁匯出（預覽用）

- 已下載 4.4.1 export templates（1.2 GB 的 tpz 放在 `/home/user/tools`，只解出 `web_nothreads_release.zip`），匯出成功：
  `godot --headless --path . --export-release "Web" web-export/index.html`（約 6 秒）。
- 產物 43 MB（幾乎都是引擎的 `index.wasm`），所以 `web-export/` 列進 `.gitignore` 不進 repo，要用時用上面一行重產，再用任何靜態伺服器開 `web-export/index.html`（無 threads，不需要 COOP/COEP 標頭）。
- 雲端用 headless Chromium（swiftshader）只確認到頁面與引擎載入畫面，wasm 在軟體 GPU 上編譯太慢，沒等到場景畫面；實際畫面請在有 GPU 的瀏覽器看。
- Compatibility 渲染沒有體積霧、FogVolume、SSR、SSAO/SSIL，景深與泛光較簡化；只當構圖與動態預覽，不代表最終畫質。


---

# 第 2 輪修改（對應 `review-round1.md`）

新參數：`--no-drift`（固定鏡頭，截圖與動態都用）、`--rain-at=秒`（第幾秒開始下雨，做晴→雨過場）。

| 要求 | 怎麼改 |
|---|---|
| P1 鏡頭 | 桌機 pitch 22°、yaw −15°、FOV 20°、KEEP_HEIGHT；距離由公式 `D = H / (2·tan(fov/2)·24·k)` 算，900 高時 k=4 → D≈26.6 m，焦點面 1 texel = 4 螢幕 px（720 高 k=3、450 高 k=2）。鏡頭位置吸附 1/96 m 格；呼吸幅度降為 1/3，`--no-drift` 完全固定。角色約 120 px 高。 |
| P2 側逆光＋光束 | 黃昏太陽改左後方 `(-22°, -140°)`；`light_volumetric_fog_energy` 6；全域體積霧 0.001、anisotropy 0.5、時間重投影 0.9、少量冷色 emission。榕樹 FogVolume 改成沿光線方向擺放的細長橢球（只放在樹冠陰影裡，才切得出明暗）。樹冠沿太陽方向挖 5 條「光隧道」，切出 4–5 道斜光束。`light_angular_distance` 0.8。老屋正面轉背光，由窗燈＋暖色補光 OmniLight（0.35）＋SSIL 撐住。 |
| P3 去橘 | AgX；saturation 0.94、contrast 1.2；環境光改固定冷色 `AMBIENT_SOURCE_COLOR (0.3,0.36,0.66)`；`sun_col (1,.74,.5)`、`fog_col` 紫灰、體積霧 albedo 中性白。post 重寫：暗部乘 `(0.66,0.78,1.25)` 去紅加藍（不整體提亮）、亮部 split 0.1、顆粒 0.015 只加中間調、色差只在外圈 15%。 |
| P4 樹冠 | 改體素葉團：7 團、方塊 3/24 m、約 4 萬顆，噪聲橢球殼＋挖洞 40%，顏色依朝向 4 階（頂黃綠、底藍綠），軸對齊不旋轉 → 像素方正、有自陰影；`voxel.gdshader` 以 0.5 m 為單位整塊隨陣風擺。背景樹也改體素。 |
| P5 反射 | 水窪改為 shader 內 5 個形狀清楚的解析式水窪（邊緣用噪聲並量化到像素格），其中一個在老屋窗燈→鏡頭的反射路徑上；粗糙度 0.01。水面再降 0.13 m，albedo 壓暗、自加菲涅耳權重。天空 cubemap pass 也畫一層雲，radiance 512；加 box-projection `ReflectionProbe`；SSR depth tolerance 0.2、fade out 3。 |
| P6 角色 | 換到樹下石階前；3 格 idle（原樣／眨眼／草帽帶與衣角飄，每格留 1px 透明邊防滲色），`Sprite3D.hframes=3` 由腳本切換；rim 2.5，rim 方向跟著太陽在螢幕上的左右自動算；腳下加柔邊冷色接觸陰影 Decal。 |
| P7 雨天 | 太陽 ×0.08、天空與雲全面冷灰、cover 0.97、無太陽暈；環境光 (0.42,0.48,0.6)；窗燈 ×1.6、路燈 0.8；地面濕度 1、粗糙度 0.05；post 亮部改白、暗部藍灰。 |
| P8 手機 | KEEP_WIDTH、水平 FOV 18°、pitch 28°、yaw −20°、target x −4.6；像素比 2 → D=W/(2·tan9°·24·2)。加只在直向顯示的前景芒草。 |
| P9 像素一致 | 各向異性過濾關掉（0）；Decal 濾鏡最近鄰；所有植物卡只繞 Y 軸；樹冠改軸對齊體素。 |
| P10 遠景 | 背景樹改體素；景深遠端 transition 25、amount 0.09，遠景保留輪廓。（22° 俯角下遠山已不入鏡，只在水面反射可見。） |
| P11 前景 | 前景只留左下一叢（芒草背光透射 1.2、野薑花 albedo 降到 (0.85,0.82,0.75)）；glow 門檻 1.1；上緣加失焦的體素榕枝（只在桌機）。 |
| P12 生活痕跡＋台灣元素 | 46 個像素 Decal（苔蘚、裂縫、落葉堆）、水溝蓋；盆栽增加、貓移到門檻、藍白拖放大；水圳岸生鏽鐵欄杆、水桶、竹畚箕、岸邊野薑花；**鐵窗花**（二樓兩扇）、**屋頂不鏽鋼水塔**、**榕樹下土地公小祠**（紅牆、神龕暖光）、**騎樓下機車**；前景電線斜拉過畫面上緣，停 3 隻小鳥。 |
| P13 動態 | `round2-motion.mp4`：10 秒、1280×720、24fps、固定鏡頭。陣風做成沿 +x 前進的波（`wind.gdshaderinc`），草、體素樹冠、晾衣、風鈴依序被吹到；白鷺改 4 格拍翅、沿坡頂邊緣低飛；2 隻蝴蝶在盆栽邊；炊煙順風。另交 `round2-rain-transition.mp4`（6 秒，第 1.5 秒開始下雨，光線與天空漸變）。 |
| P14 夜景 | 月光改右後方冷色 0.25；環境光 0.45、曝光 1.7。 |

已知取捨：
- 22° 俯角下天空與遠山不入鏡（照審查裁決），白鷺改成在暗色坡頂前飛過，晚霞只出現在水面反射與光的顏色。
- 光隧道是「刻意的」：只靠隨機挖洞的話，兩層葉殼疊起來幾乎不透光，切不出光束。

## 第 2 輪量測（`python3 tools/measure.py shots/*.png`）

| 圖 | p1 | p50 | p99 | 標準差 | 飽和度 | 暗部色 RGB |
|---|---|---|---|---|---|---|
| round1-desktop.png | 26 | 95 | 229 | 47 | 169 | (56, 28, 12) |
| round1-rain.png | 41 | 77 | 221 | 39 | 148 | (69, 38, 24) |
| round2-desktop.png | 8 | 76 | 219 | 43 | 117 | (22, 17, 23) |
| round2-phone.png | 10 | 62 | 202 | 52 | 115 | (13, 12, 18) |
| round2-rain.png | 13 | 35 | 226 | 38 | 81 | (15, 16, 25) |
| round2-night.png | 1 | 25 | 225 | 51 | 129 | (1, 2, 4) |

- 桌機黃昏：飽和度 169 → 117（目標 95–125 ✓）；最暗 10% 從褐橘 (56,28,12) 變成 B>R 的藍紫 (22,17,23) ✓；p1 26 → 8 ✓。標準差 43，未達目標 58（逆光後大面積是暗部，中間調集中；第 3 輪再拉）。
- 雨天：飽和度 81（≤100 ✓）、暗部 (15,16,25) 藍灰 ✓、p1 13（≤18 ✓）；標準差 38，未達 50。
- 對比圖：`shots/round1-vs-round2.jpg`（左第 1 輪、右第 2 輪；黃昏／雨／夜）。鏡頭本身改了，所以不是同機位。

## 第 2 輪交件

- `shots/round2-desktop.png`（1600×900 黃昏）、`round2-phone.png`（390×844）、`round2-night.png`、`round2-rain.png`
- `shots/round2-motion.mp4`／`.gif`（10 秒、1280×720、24fps、固定鏡頭）
- `shots/round2-rain-transition.mp4`／`.gif`（6 秒、960×540，第 1.5 秒起轉雨）
- `shots/round1-vs-round2.jpg`

已知弱點（第 2 輪）：
- 標準差 43（目標 58）：逆光後畫面以暗部為主，亮部集中在窗燈與光束；可再壓暗部或加亮光束落點。
- 動態影片開頭幾秒光束最明顯，之後體積霧時間重投影收斂後光束變柔。
- 夜景角色只剩很弱的冷色邊緣光，讀起來像淡淡的輪廓；路燈光圈沒照到角色。
- 22° 俯角下天空與遠山不入鏡；白鷺在暗色坡頂前飛過，縮圖裡不易看到。
- 手機版老屋只露左側、樹冠在上緣，像素比 2（桌機是 4），像素顆粒比較細。
