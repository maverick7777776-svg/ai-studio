# 夜海 3D 化：skill 與開源補齊研究（2026-12-26）

這份研究補充《夜海完整方案》的「要補的 skill」和「開源與依據」兩章。
我沒有安裝任何東西。照 AGENTS.md 紅線第 4 條，裝 skill 要 Quan 每次說「同意」。

## 一、方案裡列的，逐個核對過

12/26 我用 GitHub API 查了每個 repo，結果如下：全部存在、沒有封存，授權和更新日期都跟方案寫的一致。

| 專案 | 授權 | 星數 | 最後更新 |
|---|---|---|---|
| threejs-cinematic-skill-for-agents | MIT | 440 | 12-10 |
| open-3d-skills | MIT | 875 | 11-30 |
| shuohao-skills | Apache-2.0 | 8,038 | 12-25 |
| blender-skills | MIT | 7,616 | 12-23 |
| ui-sound-design-skill | MIT | 51 | 04-08 |
| awesome-gamedev-agent-skills | Apache-2.0 | 18,227 | 12-20 |
| three.js | MIT | 122,739 | 12-24 |
| camera-controls | MIT | 2,486 | 10-21 |
| troika | MIT | 2,018 | 11-28 |
| instanced-mesh | MIT | 491 | 12-15 |
| three-mesh-bvh | MIT | 3,678 | 12-16 |
| three.quarks | MIT | 1,556 | 11-18 |
| detect-gpu | MIT | 1,232 | 12-20 |
| postprocessing | Zlib | 3,175 | 12-23 |
| glTF-Transform | MIT | 2,216 | 12-18 |
| BreezyVoice | Apache-2.0 | 385 | 2025-06-21 |
| faster-whisper | MIT | 27,823 | 12-21 |
| Tone.js | MIT | 15,161 | 12-26 |
| hyperframes | Apache-2.0 | 114,122 | 12-26 |

## 二、方案沒補到的領域，我找到的

| 領域 | 找到的 | 授權／狀態 | 建議 |
|---|---|---|---|
| 3D 程式基本功（材質、光、shader、效能） | [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) | MIT，★5,699，12-23 | **建議裝**：一個領域一份 SKILL.md，裡面有 threejs-performance，正好對手機順不順 |
| WebGPU／TSL 全套 | [linegel/threejs-complete-set-of-skill](https://github.com/linegel/threejs-complete-set-of-skill) | ISC，★37，09-24 | 先不裝：平台用 WebGL，等要換 WebGPU 再看 |
| 天氣 | [CK42BB/procedural-weather-threejs](https://github.com/CK42BB/procedural-weather-threejs) | MIT，★17，02-08 | 只讀做法：雨雪霧切換的寫法可參考，專案小又久沒更新 |
| 天氣（skill 合集） | [MengTo/Skills](https://github.com/MengTo/Skills) 的 threejs-weather | MIT，★14,104，12-21 | 可單拿這一個資料夾讀，不必全裝 |
| 大氣、雲、遠霧 | [takram three-geospatial](https://github.com/takram-design-engineering/three-geospatial) | MIT，★1,830，05-27 | 參考：天空和遠霧做得好，但很重，手機不適合整包用 |
| 地形（島、階地） | [IceCreamYou/THREE.Terrain](https://github.com/IceCreamYou/THREE.Terrain) | MIT，★943，12-24 | **可用**：島群和月曆階地可以用它產地形 |
| 海面 | [jbouny/fft-ocean](https://github.com/jbouny/fft-ocean) | MIT，2015 年後沒更新 | 只讀做法：three.js 自帶的 Water 範例更好接 |
| 轉場 | three.js 內建的 RenderTransitionPass | MIT（three.js 本身） | **直接用**：換區淡變不用另裝 |
| 效能量測 | [stats-gl](https://github.com/RenaudRohlinger/stats-gl) | 沒寫授權 | 只當工具在本機量，不放進平台程式 |
| 中文 3D 字 | troika 能動態產字，但查不到有人驗證過中文 | — | **第 2 步要先試**：中文糊掉就改成 HTML 疊字 |
| 圖示和標誌 | [neonwatty/logo-designer-skill](https://github.com/neonwatty/logo-designer-skill) | MIT，★236，11-28 | 可裝：SVG 標誌一路改到輸出 PNG |
| 手感、鏡頭 | awesome-gamedev-agent-skills 的 game-feel、camera-systems | Apache-2.0 | 同方案：只拿這兩份讀 |
| 前端畫面品質 | [anthropics/skills](https://github.com/anthropics/skills) 的 frontend-design、webapp-testing | 官方，各資料夾自帶授權 | **建議裝**：webapp-testing 用 Playwright 截真畫面，正好對驗收單 |
| 3D 看盤成品 | [hetalhouse/cathode](https://github.com/hetalhouse/cathode) | MIT，★2 | 參考：用 three.js 畫 K 線，但只是平面加曲面效果 |

## 二之一、加入 Higgsfield（Quan 12/26 指定）

方案原本把 higgsfield-video-effects 列在「不建議裝」，因為要付費。Quan 說要加，所以改列進影音流程。skill 已經裝在這台電腦上。

| 用在哪 | 做什麼 |
|---|---|
| 第 8 步每日復盤短片 | 在 HyperFrames 剪好的片上加特效：排行榜、前後對比、圖表動畫、大字幕 |
| 第 9 步劇集「13 點 15 分」 | 開場和轉場的特效鏡頭；三個角色定稿後，用圖生影片試動作 |
| 定調 | 用夜海全景定調圖做幾秒的鏡頭推進，給 Quan 看氣氛 |

規矩：
- 3D 場景和數字仍然由平台自己畫。Higgsfield 只加特效，不產生任何數字。
- 送上去的畫面不能有股票代號、持股和金額。
- 要先連上 Higgsfield 連接器並有點數。每次花點數前，先問 Quan「這支要花多少」（紅線第 4 條：付費服務）。
- 現在這台電腦還沒連上 Higgsfield 連接器，所以還沒試跑過。

## 三、結論：要你點頭的只有這幾個

第 2 步（立體 K 線）開工前建議裝 4 個，不裝也能做：

1. threejs-cinematic-skill（方案原有）
2. open-3d-skills 的 frame-capture、site-check 兩個資料夾（方案原有）
3. cloudai-x/threejs-skills（新補）
4. anthropics/skills 的 webapp-testing（新補）

其他的第 7 步再看。

## 四、還沒做到

- 中文 3D 字沒有實測。
- 上面這些 skill 都沒有安裝，也沒有跑過。
- MengTo/Skills 和 anthropics/skills 只看了 repo 層級，沒逐一打開每個資料夾的 LICENSE。
