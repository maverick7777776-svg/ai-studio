import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('walkfix regressions',()=>{
 const ow=read('dashboard/openworld.js'), html=read('dashboard/office3d.html'), main=read('dashboard/office3d.js'), dist=read('dashboard/realism/districts.js');
 assert.match(ow,/minD = out \? 2\.4 : 3\.4/); assert.match(ow,/owPrompt\{[^}]*max-width/);
 assert.match(html,/#floors\{left:8px;right:8px;top:auto/); assert.doesNotMatch(html,/:root\[data-theme="night"\] @media/);
 assert.match(main,/OPENWORLD\.exit\(\)/); assert.match(main,/layoutMoving <= 0\) renderer\.shadowMap\.needsUpdate/);
 assert.match(dist,/遠景站體：地坪＋背牆＋四柱＋屋頂/); assert.match(dist,/finance-screens|DoubleSide/); assert.match(dist,/設備螢幕本體/);
});
test('walkfix2: 出生面向/直式FOV/撞牆/剖面/RF/HUD/走速/玻璃門/金融牆/名牌',()=>{
 const ow=read('dashboard/openworld.js'), html=read('dashboard/office3d.html'), main=read('dashboard/office3d.js'), dist=read('dashboard/realism/districts.js');
 assert.match(ow,/S\.yaw = d\.heading/);                       // 出生鏡頭在背後、面向正門
 assert.match(ow,/camera\.fov = innerWidth < innerHeight \? 68 : 52/); // 直式 FOV
 assert.match(ow,/navFree\(g, camera\.position\)/);            // 撞牆灰屏拉回
 assert.match(ow,/openYaw\(boss\.heading\)/);                  // 電梯出生鏡頭找空方向
 assert.match(ow,/run \? 1\.3 : 1\.55/);                       // 走路加速
 assert.match(ow,/hud\.prepend\(playBtn\)/);                   // 鳥瞰鈕不被擠出 HUD
 assert.match(main,/innerWidth < innerHeight \? 44 : CAM_FOV/); // 鳥瞰直式 FOV
 assert.match(main,/need \* 1\.3/);                            // 整棟不縮成細條
 assert.match(main,/FLOORS\[focus\]\.roof/);                   // RF 畫環境不黑
 assert.match(main,/mode === 'cut' && renderer\.getPixelRatio\(\) > 1\.25/); // 剖面降解析度防凍結
 assert.match(main,/dx - 1\.35/);                              // 玻璃門通道加寬
 assert.match(main,/cand\.slice\(14\)/);                       // 名牌上限
 assert.match(main,/dot\(camDir2\) >= 0/);                     // 鏡頭後方不掛名牌
 assert.match(html,/body\.ow\.clean \.hud/);                   // HUD 常駐不隱藏
 assert.match(html,/20261216-walkfix2/);                       // 破快取版號
 assert.match(dist,/LIVE 數據播報牆/); assert.match(dist,/總經簡報牆/); assert.match(dist,/量化證據桌/);
 assert.match(dist,/示意資料・非即時行情/);
});
