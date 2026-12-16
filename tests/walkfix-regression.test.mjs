import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('walkfix regressions',()=>{
 const ow=read('dashboard/openworld.js'), html=read('dashboard/office3d.html'), main=read('dashboard/office3d.js'), dist=read('dashboard/realism/districts.js');
 assert.match(ow,/minD = out \? 2\.2 : 2\.6/); assert.match(ow,/owPrompt\{[^}]*max-width/);
 assert.match(html,/#floors\{left:8px;right:8px;top:auto/); assert.doesNotMatch(html,/:root\[data-theme="night"\] @media/);
 assert.match(main,/OPENWORLD\.exit\(\)/); assert.match(main,/layoutMoving <= 0\) renderer\.shadowMap\.needsUpdate/);
 assert.match(dist,/遠景站體：地坪＋背牆＋四柱＋屋頂/); assert.match(dist,/finance-screens|DoubleSide/); assert.match(dist,/設備螢幕本體/);
});
