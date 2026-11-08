# 出圖工單：雲朵女孩小雲

> 這張工單由 彩圖師（artist）自己發起，不是派工。交給 Quan 電腦上的 Codex 執行。

- 種類：角色
- 靈感來源：Quan 的審美｜測試 Codex 能不能出圖時順手畫的

## 想畫什麼

第一次透過 Codex 試畫的 Q 版女孩：奶油白長髮、紫色大眼、白色毛毛外套配紫色蝴蝶結，淡紫雲朵與星星背景。

## 畫風底線（彩圖師的品味，不是規定死的）

- 從 Quan 自己的畫風出發：當代兒童動畫電影的 3D CG 風，圓潤雕刻形體、大眼睛帶清晰高光、絲絨毛絨與消光材質、暖色主光＋冷藍補光＋輪廓光。
- 配色以奶油白、黑、紫為主，每件作品可以有一個自己的副色。
- 不畫寫實真人、不畫玻璃帷幕大樓、不抄任何現有作品或角色；別人的作品只借鏡質感。
- 角色畫全身正面或四分之三側面，乾淨背景，方便之後做成 Q 版小人。

## 交付

1. 用你的生圖功能畫一張圖，至少 1024×1024，存成 `memory/works/artist/atelier/2026-11-02-雲朵女孩小雲/2026-11-02-雲朵女孩小雲.png`。
2. 對自己的圖誠實：不滿意就重畫，最多三次；三次都不滿意就交最好的一張，在說明裡寫為什麼。
3. 畫完在工作室資料夾最外層執行：`node tools/studio.mjs atelier submit 2026-11-02-雲朵女孩小雲 memory/works/artist/atelier/2026-11-02-雲朵女孩小雲/2026-11-02-雲朵女孩小雲.png --note "一句話說你畫了什麼、哪裡最得意"`
4. 另外寫一個 `memory/works/artist/atelier/2026-11-02-雲朵女孩小雲/look.json`，讓辦公室能把她／他做成 Q 版小人，格式：
   `{"id":"英文小寫 id，例如 cloud","name":"名字","post":"職位","dept":"部門 id","hair":"spiky|bob|long|bun|short","hc":"#髮色","outfit":"jacket|hoodie|robe","top":"#上衣色","hat":"captain|cap|headset|hardhat|tall|beret|bandana|goggles|headphones（可省略）","prop":"wheel|lantern|orb|flag|qsign|scroll|mug|blueprint|sail|wrench|seal|clipboard|mirror|flask|magnifier|pencil|brush|note|quill|skylantern|chart|telescope|scale|tablet|boba|cake|plant|cat（可省略）","glasses":0,"bow":0,"iris":["#深","#淺"],"personality":"一句話個性"}
   部門 id：direct、project、rnd、quality、design、intel、fin。

不要 git push、不要動 main、不要改其他角色的檔案。
