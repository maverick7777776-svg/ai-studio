// 金融街修空：三站一條街、大螢幕/證據桌本體、招牌塔、版號破快取
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const src=f=>fs.readFileSync(fileURLToPath(new URL(f,import.meta.url)),'utf8');
const ctx=vm.createContext({console:{log(){},warn(){}}}); ctx.globalThis=ctx; ctx.window=ctx; ctx.self=ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'),ctx);
for(const f of ['world/zoning.js','world/districts.js','realism/districts.js']) vm.runInContext(src('../dashboard/'+f),ctx);
const D=ctx.YUYU_DISTRICTS,V=ctx.YUYU_DISTRICTS_VIEW,T=ctx.THREE,Z=ctx.YUYU_ZONING;
test('finance street: 一條街座標、設備本體、預算、版號',()=>{
 const fin=Z.districtVenues.filter(v=>v.district==='finance');
 assert.deepEqual(Array.from(fin,v=>[v.id,v.anchor.x,v.anchor.z]),[['scan',-58,-16],['quant',-82,-16],['macro',-70,-16]]);
 const d=D.DISTRICTS.find(q=>q.id==='finance'); assert.deepEqual(JSON.parse(JSON.stringify(d.lane)),[[-48,-10],[-58,-10],[-58,-14.4],[-82,-14.4]]);
 const near=V.buildNear(T,d,{}), st=near.children.find(o=>o.name==='district-stations-finance');
 assert.ok(st.children.some(o=>o.name==='district-station-body-finance'));
 const s=V.stats(near); assert.ok(s.calls<=25&&s.lights===0,JSON.stringify(s));
 assert.equal(V.stats(V.buildFar(T,d)).calls,1);
 const code=src('../dashboard/realism/districts.js'); assert.match(code,/finance-screens/); assert.match(code,/招牌塔/); assert.match(code,/證據桌＋雙螢幕/);
 const html=src('../dashboard/office3d.html');
 for(const f of ['world/zoning.js','world/districts.js','realism/districts.js'])
  assert.ok(html.includes('src="'+f+'"'), f);
 assert.match(html,/js\.src=source\.src\+"\?v=20261216-walkfix2-room1"/);
});
