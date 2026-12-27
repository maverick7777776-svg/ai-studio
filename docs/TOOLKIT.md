# 工具櫃（studio kit）

> 2026-11-03 建立。盤點發現：`tools/setup/install-free-tools.sh` 裝好的 18 項免費開源工具，有 15 項沒有任何流程或指令在用，只寫在文件裡。工具櫃把它們包成一行指令，角色上工就能直接用，結果自動寫成報告、登記進作品集。

## 怎麼用

```bash
node tools/studio.mjs doctor                         # 每項工具有沒有裝好、誰會用到
node tools/studio.mjs kit                            # 列出全部工具與用法
node tools/studio.mjs kit secrets . --role reviewer  # 驗墨師掃整個工作室有沒有外洩金鑰
```

- 加 `--role <角色 id>`：報告存到 `memory/works/<角色>/files/`，並在該角色作品集加一列；角色的第一件作品自動標「🎖 初作」。
- 加 `--out 報告.md`：只存報告，不登記作品集。
- 工具沒裝時會直接說缺什麼，不會假裝跑過。補裝：`bash tools/setup/install-free-tools.sh`。

## 十一項工具

| 指令 | 做什麼 | 底層工具 | 誰用 |
|---|---|---|---|
| `kit secrets <資料夾>` | 找外洩金鑰（自動略過 vendor、產生出來的看板與盤點檔） | detect-secrets | 驗墨師、關印司、鑄樁匠 |
| `kit sast <資料夾> [--config p/javascript,p/python]` | 程式碼資安掃描，分必改／建議（規則要連 semgrep.dev） | semgrep | 驗墨師、關印司、鑄樁匠 |
| `kit a11y <網址或 html>` | 無障礙檢查 WCAG 2.2 AA | axe-core＋Playwright | 踩霧匠、展圖匠、量步師 |
| `kit lighthouse <網址或 html>` | 效能、無障礙、最佳做法、SEO 分數；本機檔案會自動開臨時伺服器 | lighthouse | 展圖匠、插旗人、踩霧匠 |
| `kit zhtw <文字檔> [--write]` | 中國用語改台灣正體（軟件→軟體、視頻→影片） | opencc s2twp | 題籤人、驗墨師、關口守 |
| `kit ocr <pdf 或圖片>` | PDF 取文字，掃描頁自動改用繁中 OCR | pymupdf＋tesseract | 刻契人、點屜師、掌屜書記、秤契師 |
| `kit chart <csv> --x 欄 --y 欄 [--kind bar]` | CSV 畫成圖表（中文字型、工作室配色）並附統計摘要 | pandas＋matplotlib | 數漂人、秤契師、秤島匠、插旗人 |
| `kit sql <檔案> "SELECT … FROM data"` | 用 SQL 查 CSV／Parquet／JSON | duckdb | 數漂人、秤契師、點島客 |
| `kit vectorize <png/jpg> [--threshold 50]` | 點陣圖轉向量 SVG（單色線稿） | ImageMagick＋potrace | 彩圖師、量步師 |
| `kit score <midi> [--pdf 輸出.pdf]` | MIDI 排成樂譜 PDF，留 .ly 與 .musicxml 可手改 | music21＋LilyPond | 聽霧師 |
| `kit shot <網址或 html> [--width 1280] [--height 800]` | 畫面截圖，抓頁面錯誤與畫到視窗外的元素；截圖存進作品集 `evidence/` | Playwright＋Chromium | 踩霧匠、展圖匠、量步師 |
| `kit godot <專案> [--test] [--shot 圖.png] [--export Web]` | Godot 專案匯入、開機抓錯、自動測試、截圖、匯出網頁／Windows | Godot 4.8 | 鑄樁匠、展圖匠、踩霧匠 |
| `kit blender <腳本.py｜.blend> [--glb 輸出.glb]` | 跑建模腳本或把 .blend 轉 glTF，附物件／面數／材質統計 | Blender 5.3 | 彩圖師、掌光人 |
| `kit sprite <.ase｜第一格.png> [--sheet 表.png] [--scale 2]` | 像素動畫轉精靈表＋JSON，或存成 .ase | LibreSprite 1.1 | 彩圖師 |
| `kit polyhaven <代號> [--res 1k] [--search 關鍵字]` | 下載 CC0 材質／HDRI／模型，校驗 md5、寫 SOURCE.md | Poly Haven API | 彩圖師、掌光人、展圖匠 |
| `kit kenney <zip｜OpenGameArt 網址> [--only 資料夾]` | 匯入 Kenney CC0 素材包（確認授權、只取需要的資料夾） | Kenney | 彩圖師、展圖匠 |
| `kit sfx <預設｜分享碼> [--wav 檔] [--seed 7]` | 產生 8-bit 音效（Bfxr／sfxr 同款），附參數檔可重現 | jsfxr | 磨音匠、聽霧師 |
| `kit lmms <.mid｜.mmp> [--audio 音樂.ogg] [--loop]` | MIDI 轉 LMMS 專案並轉出音樂，自動調到 -16 LUFS | LMMS 1.2.2＋FluidR3 | 聽霧師、磨音匠 |

## 接進了哪些流程

- **發布前閘門**（`workflows/release.json`）：測試之後多一步「驗墨師掃外洩金鑰」，真的找到就否決、停在錯誤；機器沒裝工具會照實寫「沒掃」並記異議。
- **截圖驗收**（`workflows/task.json`、`release.json`）：項目有畫面（`visual` 或 `screens`）時，踩霧匠用 `kit shot` 截圖；沒有截圖就停在等待，畫到視窗外會記異議。
- **遊戲開發**（2026-12-27 加）：Godot、Blender、LibreSprite、Poly Haven、Kenney、Bfxr、LMMS 七項，安裝與示範遊戲見 [GAMEDEV-TOOLKIT.md](GAMEDEV-TOOLKIT.md)。
- **角色工具箱**：上面 18 位角色的 `roles/<id>.json` 的 `toolkit.ready` 與提示詞「現在就能用的工具」都已寫入對應指令。

## 第一次體檢工作室（2026-11-03）

| 項目 | 結果 |
|---|---|
| 外洩金鑰 | 3 處疑似，全是誤判（git 版本號、角色 id「secretary」、測試用的 AWS 範例金鑰），已排除或加註解；現在 0 處 |
| 資安掃描 semgrep | 整個 repo 0 項 |
| 看板無障礙 | 0 違規 |
| 看板 lighthouse | 效能 61→93、SEO 90→100、無障礙 99→100（修好載入時版面跳動 CLS 0.89） |
| 3D 大樓 | 無障礙 1 項：viewport 禁止縮放（交 3D 那串決定，觸控旋轉可能需要）；lighthouse 因為動畫一直跑測不到載入完成 |

## 限制

- OCR 對低解析度掃描會認錯字（測試把「第」認成「弟」），合約與發票的數字一定要人工對過。
- MIDI 自動排譜是草稿等級：多聲部可能併成一行、節奏量化不完美，正式譜要手修 .ly。
- semgrep 規則與 lighthouse 都在雲端機器上跑；Quan 的 Windows 電腦沒裝這些工具時，`doctor` 會列出缺什麼。
- promptfoo（提示詞評測）要呼叫模型 API 金鑰，暫不放進工具櫃。
