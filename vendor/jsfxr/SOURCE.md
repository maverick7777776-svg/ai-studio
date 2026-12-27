# jsfxr 來源說明

- 來源：https://github.com/chr15m/jsfxr（npm 套件 `jsfxr`）
- 版本：1.4.1（2026-12-27 從 npm 取得 tarball）
- 授權：Unlicense（公有領域，見同資料夾 UNLICENSE）；riffwave.js 也是 Public Domain
- 收進來的：sfxr.js、riffwave.js、package.json、README.md、UNLICENSE，原檔未改
- 是什麼：sfxr（Bfxr 的前身、同一套合成法）的 JavaScript 版，純計算、沒有網路連線、沒有遙測
- 安全檢視（靜態，2026-12-27）：只有音訊合成與 WAV 編碼；`window`／`AudioContext` 只在瀏覽器播放時用到，Node 跑不會碰
- 誰在用：`tools/gamedev/sfx.mjs`（工具櫃 `studio kit sfx`）；磨音匠、聽霧師
- 和 Bfxr 的關係：Bfxr 是 sfxr 加了更多波形與濾波器的擴充版，有網頁版 https://www.bfxr.net/（免安裝）。
  要手調就用 Bfxr／sfxr.me 調好匯出 WAV 放進專案；要大量、可重現地產生音效就用這支（同一個 seed 每次一樣）。
