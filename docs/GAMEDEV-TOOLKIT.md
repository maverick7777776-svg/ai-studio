# 0 元遊戲開發工具組

> 2026-12-27 Quan：「0 元打造自己的遊戲開發工作室：遊戲引擎 Godot、3D 建模 Blender、畫素美術 LibreSprite、材質貼圖 Poly Haven、遊戲素材 Kenney、音效 Bfxr、音樂製作 LMMS、版本控制 Git。能用就用。」
>
> 八套全部接進工作室：雲端機器裝好實測過，Quan 的 Windows 電腦一鍵安裝，角色用工具櫃一行指令就能用，並做了一款串起八套工具的小遊戲「螢火小島」當示範與範本。

## 一覽

| 用途 | 工具（版本，2026-12-27 查的最新穩定版） | 授權 | 工作室怎麼用 | 誰用 |
|---|---|---|---|---|
| 遊戲引擎 | Godot 4.8 | MIT | `studio kit godot <專案> --test --shot 圖.png --export Web` | 鑄樁匠、展圖匠、踩霧匠 |
| 3D 建模 | Blender 5.3.1 | GPL（做出來的模型歸自己） | `studio kit blender <建模腳本.py｜.blend> --glb 輸出.glb` | 彩圖師、掌光人 |
| 畫素美術 | LibreSprite 1.1 | GPL | `studio kit sprite <.ase｜第一格.png> --sheet 精靈表.png` | 彩圖師 |
| 材質貼圖 | Poly Haven（API） | 素材 CC0 | `studio kit polyhaven <代號> --res 1k --dest 資料夾`、`--search 關鍵字` | 彩圖師、掌光人、展圖匠 |
| 遊戲素材 | Kenney | 素材 CC0 | `studio kit kenney <zip｜OpenGameArt 網址｜代號> --only "Models/GLB format"` | 彩圖師、展圖匠 |
| 音效 | Bfxr 網頁版＋sfxr 引擎（vendor/jsfxr） | Unlicense | `studio kit sfx <pickupCoin｜jump｜…> --wav 輸出.wav --seed 7` | 磨音匠、聽霧師 |
| 音樂製作 | LMMS 1.2.2（1.3 還是 alpha） | GPL | `studio kit lmms <.mid｜.mmp> --audio 音樂.ogg --loop` | 聽霧師、磨音匠 |
| 版本控制 | Git | GPL | 工作室本來就全在 Git／GitHub；遊戲專案附 `.gitignore`（不收 Godot 快取） | 全員 |

每個指令加 `--role 自己的 id` 會把報告存進作品集。`node tools/studio.mjs doctor` 看這台機器缺什麼。

## 安裝

**Quan 的 Windows 電腦**（不需要系統管理員；LMMS 安裝會跳一次權限確認）：

```powershell
cd C:\Users\Youqu\ai-studio
powershell -ExecutionPolicy Bypass -File tools\setup\install-gamedev.ps1
# 要從 Godot 匯出 .exe 或網頁版，再加 -WithTemplates（1.3 GB）
```

- Godot、Blender、LibreSprite 裝到 `%LOCALAPPDATA%\GameDevKit\`，桌面會有三個捷徑；LMMS 裝到 `C:\Program Files\LMMS`；Git 用 winget。
- 工具櫃自動找得到這些位置；裝到別處就設環境變數 `GODOT`、`BLENDER`、`LMMS`、`LIBRESPRITE`。
- Bfxr 不用裝：直接開 https://www.bfxr.net/ ，調好按 Export Wav。

**雲端環境**：`bash tools/setup/install-gamedev.sh`（約 2 分鐘；`NO_TEMPLATES=1` 跳過 1.3 GB 的匯出範本）。容器每次重開會清掉，要常駐就把它貼進雲端環境的 Setup script。

## 示範與範本：螢火小島（`projects/zero-cost-game/`）

黃昏的浮島上，Kenney 的小機器人要在 120 秒內收集 8 隻螢火蟲。鍵盤、滑鼠點地面、手機觸控都能玩。

| 部分 | 用的工具 | 檔案 |
|---|---|---|
| 島嶼、懸崖、碼頭、路燈、樹 | Blender 程式化建模（改 SEED 換一座島） | `art/blender/build_island.py` → `game/assets/models/island.glb`、`island.json`、`art/blender/island.blend` |
| 草地、岩壁、木板貼圖，夕陽天空 | Poly Haven（CC0，含 SOURCE.md） | `game/assets/polyhaven/` |
| 主角機器人（含走、跳、待機動畫） | Kenney Mini Characters（CC0） | `game/assets/kenney/mini-characters/` |
| 螢火蟲 6 格像素動畫 | LibreSprite 存 .ase、輸出精靈表 | `art/sprites/firefly.ase` → `game/assets/sprites/firefly_sheet.png` |
| 撿到、跳、過關、失敗音效 | sfxr（Bfxr 同款），參數 .sfxr.json 可貼回 sfxr.me 微調 | `game/assets/audio/*.wav` |
| 主題曲（16 小節循環） | Python 寫 MIDI → LMMS 專案（SF2 音色）→ ogg，-16 LUFS | `audio/music/compose_theme.py`、`theme.mmp` → `game/assets/audio/theme.ogg` |
| 遊戲本體 | Godot 4.8（電腦 Forward+，網頁與手機自動改 Compatibility） | `game/` |

```bash
bash projects/zero-cost-game/build.sh            # 從原始檔重建全部素材＋自動測試（約 30 秒）
bash projects/zero-cost-game/build.sh --export   # 再匯出網頁版與 Windows 版到 export/
```

- 自動測試：`godot --headless --path game -- --autotest`，自動駕駛把 8 隻撿完印 `AUTOTEST PASS`（2026-12-27：8/8、12.6 秒、0 次落海）。
- 截圖：`-- --shot=圖.png [--cam=overview]`。新遊戲照這兩個約定寫，`studio kit godot --test --shot` 就能直接驗收。
- 第一次實測遇到的坑（已修）：碼頭與岸之間的縫會讓角色卡進地面底下 → 碼頭加實心底座、碰撞開雙面；小石頭不給碰撞。

## 已知限制與做法

- **kenney.nl 的下載鈕擋機器**：雲端改走 Kenney 本人上傳到 OpenGameArt 的版本（也是 CC0）；最新最全的包請在 kenney.nl 按 Download，再 `studio kit kenney 下載的.zip`。
- **Poly Haven** 官方要求程式帶可辨識的 User-Agent，工具已處理；下載的素材不用署名，SOURCE.md 仍記來源。
- **LMMS 專案裡的音色庫路徑**是產生時那台機器的；Windows 上打開若沒聲音，在 SF2 Player 重新指定 .sf2（或轉檔時用 `mid2mmp.py --sf2 路徑`）。LMMS 1.3 正式版出來後再升級。
- **雲端截圖沒有 GPU**：用 Xvfb＋軟體繪圖，Forward+ 一張約 20 秒。換機器後若 Godot 出現 Illegal instruction，清掉 `~/.cache/mesa_shader_cache` 再跑。
- **美術流程照舊**：正式場景仍照 Quan 規則先出 2D 圖再做 3D；螢火小島是工具鏈示範，不是工作室正式場景。
