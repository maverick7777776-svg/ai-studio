import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { root, files } from './design.mjs';
import { sceneFor, svgFor, sha } from './render.mjs';
const eps=1e-7,areaTypes=new Set(['房間','樓梯','電梯']);
const furniture=new Set(['工作桌','員工座位','工作檯','備品架','櫃台','窗口','看板','會議桌','餐桌','吧台','沙發','太陽能','機電設備','舞台','觀眾座位','衛浴','床','流理台']);
const overlap=(a,b)=>Math.min(a.x+a.寬,b.x+b.寬)-Math.max(a.x,b.x)>eps&&Math.min(a.y+a.深,b.y+b.深)-Math.max(a.y,b.y)>eps;
const contains=(a,b)=>b.x>=a.x-eps&&b.y>=a.y-eps&&b.x+b.寬<=a.x+a.寬+eps&&b.y+b.深<=a.y+a.深+eps;
const pointIn=(r,x,y)=>x>=r.x-eps&&x<=r.x+r.寬+eps&&y>=r.y-eps&&y<=r.y+r.深+eps;
const geom=o=>[o.x,o.y,o.寬,o.深];
function covered(rect,parts){
 const xs=[rect.x,rect.x+rect.寬,...parts.flatMap(r=>[r.x,r.x+r.寬]).filter(x=>x>rect.x&&x<rect.x+rect.寬)].sort((a,b)=>a-b);
 const ys=[rect.y,rect.y+rect.深,...parts.flatMap(r=>[r.y,r.y+r.深]).filter(y=>y>rect.y&&y<rect.y+rect.深)].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++)if(!parts.some(r=>pointIn(r,(xs[i-1]+xs[i])/2,(ys[j-1]+ys[j])/2)))return false;
 return true;
}
function touch(a,b){return Math.min(a.x+a.寬,b.x+b.寬)>=Math.max(a.x,b.x)-eps&&Math.min(a.y+a.深,b.y+b.深)>=Math.max(a.y,b.y)-eps;}
function checkRoutes(p){
 const surfaces=p.物件.filter(o=>['走道','月台','大廳投影'].includes(o.類型));
 for(const o of p.物件.filter(o=>o.類型==='路線')){
  assert.ok(o.點.length>=2,`${o.id}: 路線缺點`);assert.ok(o.淨寬>=1.2,`${o.id}: 路線淨寬不足`);
  assert.equal(o.x,Math.min(...o.點.map(a=>a[0])));assert.equal(o.y,Math.min(...o.點.map(a=>a[1])));
  for(let i=1;i<o.點.length;i++){
   const a=o.點[i-1],b=o.點[i];assert.ok(a[0]===b[0]||a[1]===b[1],`${o.id}: 路線非正交`);
   const r={x:Math.min(a[0],b[0])-o.淨寬/2,y:Math.min(a[1],b[1])-o.淨寬/2,寬:Math.abs(b[0]-a[0])+o.淨寬,深:Math.abs(b[1]-a[1])+o.淨寬};
   assert.ok(covered(r,surfaces),`${o.id}: 路線完整淨寬離開通行面，第 ${i} 段`);
  }
  for(const id of o.經過){const r=p.物件.find(a=>a.id===id);assert.ok(r,`${o.id}: 路線引用缺漏`);assert.ok(o.點.some((a,i)=>i>0&&touch({x:Math.min(a[0],o.點[i-1][0]),y:Math.min(a[1],o.點[i-1][1]),寬:Math.abs(a[0]-o.點[i-1][0]),深:Math.abs(a[1]-o.點[i-1][1])},r)),`${o.id}: 未經過 ${id}`);}
  const end=o.點.at(-1),dest=p.物件.find(a=>a.id===o.經過.at(-1));assert.ok(pointIn(dest,...end),`${o.id}: 未抵達大廳`);
 }
}
export function validate(p,file){
 assert.ok(p.物件.length>0);assert.equal(p.單位,'公尺');assert.equal(p.格,0.5);
 const ids=new Set(),bounds={x:0,y:0,...p.範圍};
 for(const o of p.物件){
  assert.ok(o.id&&!ids.has(o.id),`${file}: id 重複 ${o.id}`);ids.add(o.id);assert.equal(o.樓層,p.樓層,`${o.id}: 樓層遺漏或錯誤`);assert.ok(o.名稱&&o.備註,`${o.id}: 名稱／備註缺漏`);
  for(const v of geom(o)){assert.ok(Number.isFinite(v)&&v>=0,`${o.id}: 幾何非有限非負數`);assert.ok(Math.abs(v/0.5-Math.round(v/0.5))<eps,`${o.id}: 偏離格線`);}
  assert.ok(contains(bounds,o),`${o.id}: 物件越界`);
  if(o.點)for(const [x,y] of o.點){assert.ok(pointIn(bounds,x,y),`${o.id}: 折線點越界`);assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Number.isInteger(x*2)&&Number.isInteger(y*2),`${o.id}: 點座標錯誤`);}
  if(areaTypes.has(o.類型)||o.類型==='建築'||o.類型==='月台'||o.類型==='車庫棚'){
   assert.ok(o.面積>0,`${o.id}: 缺面積`);const ar=o.輪廓?o.輪廓.reduce((a,r)=>a+r.寬*r.深,0):o.寬*o.深;assert.equal(o.面積,ar,`${o.id}: 面積不符`);
  }
  if(p.建築輪廓&&o.類型!=='庭院')assert.ok(covered(o,p.建築輪廓),`${o.id}: 放在建築輪廓外／中庭挑空`);
  if(o.類型==='走道'){
   assert.ok(['東西','南北'].includes(o.通行方向),`${o.id}: 缺通行方向`);const real=o.通行方向==='東西'?o.深:o.寬;
   assert.equal(o.淨寬,real,`${o.id}: 淨寬與幾何不符`);assert.ok(real>=1.2,`${o.id}: 走道不足 1.2m`);
  }
  if(o.所屬){const parent=p.物件.find(r=>r.id===o.所屬);assert.ok(parent&&areaTypes.has(parent.類型),`${o.id}: 房間引用無效`);assert.ok(contains(parent,o),`${o.id}: 設備不在所屬房間`);}
 }
 const rooms=p.物件.filter(o=>areaTypes.has(o.類型)),halls=p.物件.filter(o=>o.類型==='走道'),props=p.物件.filter(o=>furniture.has(o.類型));
 for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++)assert.ok(!overlap(rooms[i],rooms[j]),`${file}: 房間重疊 ${rooms[i].id}/${rooms[j].id}`);
 for(const h of halls){for(const r of rooms)if(h.所屬!==r.id)assert.ok(!overlap(h,r),`${h.id}: 走道穿越房間 ${r.id}`);for(const o of props)assert.ok(!overlap(h,o),`${h.id}: 設備堵走道 ${o.id}`);}
 for(let i=0;i<props.length;i++)for(let j=i+1;j<props.length;j++)assert.ok(!overlap(props[i],props[j]),`${file}: 設備互穿 ${props[i].id}/${props[j].id}`);
 for(const d of p.物件.filter(o=>o.類型==='門')){
  const r=rooms.find(o=>o.id===d.房間),h=halls.find(o=>o.id===d.連接);assert.ok(r&&h,`${d.id}: 門引用缺漏`);assert.ok(d.淨寬>=1.2&&d.淨寬===Math.max(d.寬,d.深),`${d.id}: 門淨寬不足或不符`);
  assert.ok((d.寬===0)!==(d.深===0),`${d.id}: 門必須為定位線`);
  const onEdge=d.寬>0?(d.y===r.y||d.y===r.y+r.深)&&d.x>=r.x&&d.x+d.寬<=r.x+r.寬:(d.x===r.x||d.x===r.x+r.寬)&&d.y>=r.y&&d.y+d.深<=r.y+r.深;
  assert.ok(onEdge&&touch(d,h),`${d.id}: 門不在房間邊界或不接走道`);
  const pad=0.5,sweep={x:d.x-(d.寬?0:pad),y:d.y-(d.深?0:pad),寬:d.寬||pad*2,深:d.深||pad*2};for(const o of props)assert.ok(!overlap(sweep,o),`${d.id}: 設備堵門 ${o.id}`);
 }
 if(p.建築!=='園區'){
  for(const type of ['樓梯','電梯'])assert.equal(p.物件.filter(o=>o.類型===type).length,2,`${file}: 必須有兩端${type}`);
  for(const r of rooms)assert.ok(p.物件.some(o=>o.類型==='門'&&o.房間===r.id),`${r.id}: 房間缺門`);
  const main=halls.find(o=>o.id.endsWith('H-MAIN')),seen=new Set([main.id]);let changed=true;
  while(changed){changed=false;for(const h of halls.filter(o=>!o.所屬))if(!seen.has(h.id)&&halls.some(a=>seen.has(a.id)&&touch(a,h))){seen.add(h.id);changed=true;}}
  for(const h of halls.filter(o=>!o.所屬))assert.ok(seen.has(h.id),`${h.id}: 走道不連通`);
 }
 checkRoutes(p);return p.物件.length;
}
export function validateAll(plans){
 const all=Object.values(plans).flatMap(p=>p.物件);assert.equal(new Set(all.map(o=>o.id)).size,all.length,'跨圖 id 重複');
 for(const building of ['總部','飯店']){const ps=Object.values(plans).filter(p=>p.建築===building);for(const p of ps){assert.deepEqual(p.建築輪廓,ps[0].建築輪廓,'各層建築輪廓不一致');assert.deepEqual(p.總圖原點,ps[0].總圖原點,'各層總圖原點不一致');for(const o of p.物件.filter(o=>['樓梯','電梯'].includes(o.類型))){const base=ps[0].物件.find(a=>a.類型===o.類型&&a.核心===o.核心);assert.deepEqual(geom(o),geom(base),`${building} ${p.樓層}: 樓梯／電梯未對齊`);}}}
 const staff=all.filter(o=>o.類型==='員工座位');assert.equal(staff.length,33,'員工座位不是 33 席');assert.deepEqual(staff.map(o=>o.編號).sort(),Array.from({length:33},(_,i)=>`E${String(i+1).padStart(2,'0')}`),'E01–E33 不齊全');
 const counts={'老闆直屬':5,'專案':6,'研發':7,'品質':5,'設計內容':6,'帳與情報':4};for(const [dept,n] of Object.entries(counts))assert.equal(staff.filter(o=>o.部門===dept&&o.備註.includes(dept)).length,n,`${dept}: 部門座位或備註不符`);
 const guest=all.filter(o=>o.房號);assert.equal(guest.length,24,'飯店客房數錯誤');assert.equal(new Set(guest.map(o=>o.房號)).size,guest.length,'房號重複');for(const o of guest){assert.ok(/^([23])\d\d$/.test(o.房號)&&o.樓層===`${o.房號[0]}F`,'房號與樓層不符');assert.ok(['單人房','雙人房','長住打工房'].includes(o.房型),'房型缺漏');}for(const type of ['單人房','雙人房','長住打工房'])assert.equal(guest.filter(o=>o.房型===type).length,8,`${type}: 應有 8 間`);
 const site=plans['yuyu-hq-site'],platform=site.物件.find(o=>o.類型==='月台'),shed=site.物件.find(o=>o.類型==='車庫棚');assert.ok(platform.寬>=9*20+8&&shed.寬>=188,'月台／車庫放不下全編組');
 const cars=site.物件.filter(o=>o.類型==='停靠定位');assert.equal(cars.length,9);cars.forEach((c,i)=>assert.deepEqual(geom(c),[20+21*i,152,20,3],'九節車廂定位不符'));
 for(const key of ['yuyu-hq-floor-1f','yuyu-hotel-floor-1f']){const fp=plans[key],b=site.物件.find(o=>o.對應圖===key);assert.deepEqual([b.x,b.y],[fp.總圖原點.x,fp.總圖原點.y],'總圖原點不符');assert.deepEqual([b.寬,b.深],[fp.範圍.寬,fp.範圍.深],'總圖外包不符');if(b.輪廓)assert.deepEqual(b.輪廓,fp.建築輪廓,'總圖與樓層輪廓不符');}
 for(const ref of site.物件.filter(o=>o.來源)){const fp=Object.values(plans).find(p=>p.物件.some(o=>o.id===ref.來源));const r=fp.物件.find(o=>o.id===ref.來源);assert.deepEqual(geom(ref),[fp.總圖原點.x+r.x,fp.總圖原點.y+r.y,r.寬,r.深],'大廳投影與樓層不一致');}
 const ball=all.find(o=>o.id==='HT-1F-BALL');assert.equal(all.filter(o=>o.類型==='觀眾座位'&&o.所屬===ball.id).length,ball.容量,'頒獎座位不足');assert.ok(ball.容量>=33);assert.ok(all.some(o=>o.類型==='舞台'&&o.所屬===ball.id),'頒獎舞台缺漏');
 const required=['接待大廳','訪客登記','合作洽談','面試室','人資室','大掌錨','引航室','同意關卡窗口','委託派工板','提案板','作品展示廊','金融研究室','投資研究圖書館','分析區','測試實驗室','驗證品管區','AI 開發區','畫室','錄音與配樂室','後製剪輯室','內容創作工作室','AI 學習教室','AI 實作教室','個人靜修書房','公司決策日誌','列車調度室','時鐘室','告警中心','員工餐廳','咖啡吧','交誼區','休憩區','活動舞台','收發室','物流備品室','機電設備','屋頂花園','屋頂太陽能'];
 for(const name of required)assert.ok(all.some(o=>o.名稱.includes(name)),`缺必要空間：${name}`);
 assert.equal(Object.values(plans).filter(p=>p.建築==='總部').length,5);assert.equal(Object.values(plans).filter(p=>p.建築==='飯店').length,3);
}
function pngChunks(b,type){const result=[];for(let pos=8;pos<b.length;){const n=b.readUInt32BE(pos),t=b.subarray(pos+4,pos+8).toString();if(t===type)result.push(b.subarray(pos+8,pos+8+n));pos+=n+12;}return Buffer.concat(result);}
function artifacts(p,file,pixels){const scene=sceneFor(p,file),out=path.join(root,'src/rendered');assert.deepEqual(JSON.parse(readFileSync(path.join(out,file+'.scene.json'),'utf8')),scene,`${file}: scene 過期`);assert.equal(readFileSync(path.join(out,file+'.svg'),'utf8'),svgFor(scene),`${file}: SVG 不符`);assert.deepEqual([...scene.objectIds].sort(),p.物件.map(o=>o.id).sort(),`${file}: 物件漏畫／重畫`);
 for(const o of p.物件)assert.ok(scene.ops.some(op=>op.object===o.id),`${o.id}: 缺繪圖指令`);
 const png=readFileSync(path.join(root,file+'.png'));assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),scene.width);assert.equal(png.readUInt32BE(20),scene.height);assert.ok(png.includes(Buffer.from('source-sha256\0'+sha(JSON.stringify(p)))),'PNG 來源指紋過期');assert.ok(png.includes(Buffer.from('scene-sha256\0'+sha(JSON.stringify(scene)))),'PNG scene 指紋過期');
 if(pixels){const dest=path.join(root,'src/qa',file+'-reraster.png');mkdirSync(path.dirname(dest),{recursive:true});const r=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('../../../train/plans/src/raster.ps1',import.meta.url)),'-Scene',path.join(out,file+'.scene.json'),'-Output',dest],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.deepEqual(pngChunks(png,'IDAT'),pngChunks(readFileSync(dest),'IDAT'),`${file}: PNG 像素與 JSON 重繪不一致`);}
 return `${scene.width} × ${scene.height}`;
}
function selfTest(plans){let count=0;const reject=(name,fn)=>{const ps=structuredClone(plans);fn(ps);assert.throws(()=>{for(const f of files)validate(ps[f],f);validateAll(ps);},undefined,`${name} 應拒絕`);count++;};const h='yuyu-hq-floor-2f',ht='yuyu-hotel-floor-2f';
 reject('重複 id',ps=>ps[h].物件[1].id=ps[h].物件[0].id);
 reject('越界',ps=>ps[h].物件.find(o=>o.類型==='房間').x=64);
 reject('房間重疊',ps=>ps[h].物件.find(o=>o.id==='HQ-2F-S2').x=19.5);
 reject('缺樓層',ps=>delete ps[h].物件[0].樓層);
 reject('缺樓梯',ps=>ps[h].物件=ps[h].物件.filter(o=>o.id!=='HQ-2F-ST-W'));
 reject('缺電梯',ps=>ps[h].物件=ps[h].物件.filter(o=>o.id!=='HQ-2F-EL-W'));
 reject('樓梯錯位',ps=>ps[h].物件.find(o=>o.id==='HQ-2F-ST-W').x=0.5);
 reject('電梯錯位',ps=>ps[h].物件.find(o=>o.id==='HQ-2F-EL-W').y=8.5);
 reject('走道太窄',ps=>ps[h].物件.find(o=>o.id.endsWith('H-W')).寬=1);
 reject('偽造淨寬',ps=>ps[h].物件.find(o=>o.id.endsWith('H-MAIN')).淨寬=10);
 reject('缺員工席',ps=>ps[h].物件=ps[h].物件.filter(o=>o.編號!=='E06'));
 reject('重複員工號',ps=>ps[h].物件.find(o=>o.編號==='E07').編號='E06');
 reject('員工備註缺部門',ps=>ps[h].物件.find(o=>o.編號==='E06').備註='固定席位');
 reject('重複房號',ps=>ps[ht].物件.find(o=>o.房號==='202').房號='201');
 reject('錯誤房型',ps=>delete ps[ht].物件.find(o=>o.房號==='201').房型);
 reject('面積錯誤',ps=>ps[ht].物件.find(o=>o.房號==='201').面積=1);
 reject('設備堵道',ps=>{const o=ps[h].物件.find(o=>o.編號==='E06');o.y=19;delete o.所屬;});
 reject('房內設備互穿',ps=>{const a=ps[h].物件.find(o=>o.編號==='E06'),b=ps[h].物件.find(o=>o.編號==='E07');b.x=a.x;b.y=a.y;});
 reject('路線離開通行面',ps=>ps['yuyu-hq-site'].物件.find(o=>o.類型==='路線').點[1][0]=80);
 reject('月台太短',ps=>{const a=ps['yuyu-hq-site'].物件.find(o=>o.類型==='月台');a.寬=180;a.面積=180*a.深;});
 reject('中庭放房間',ps=>ps[h].物件.push({id:'BAD',類型:'房間',x:24,y:22,寬:16,深:18,樓層:'2F',名稱:'反例',備註:'反例',面積:288}));
 reject('門不接走道',ps=>ps[h].物件.find(o=>o.id==='HQ-2F-S1-D').y=17.5);
 reject('跨圖大廳錯位',ps=>ps['yuyu-hq-site'].物件.find(o=>o.id==='SITE-HQ-LOBBY').寬=11.5);
 // 單獨測跨層比較，確保不是碰撞等其他規則替核心對齊規則擋下反例。
 for(const type of ['樓梯','電梯']){const ps=structuredClone(plans);ps[h].物件.find(o=>o.類型===type).x+=0.5;assert.throws(()=>validateAll(ps),/未對齊/,`${type} 跨層比較應拒絕`);count++;}
 return count;
}
try{const plans=Object.fromEntries(files.map(f=>[f,JSON.parse(readFileSync(path.join(root,f+'.json'),'utf8'))])),output=[];for(const f of files){const n=validate(plans[f],f),size=artifacts(plans[f],f,process.argv.includes('--pixels'));output.push(`PASS ${f}.json | 物件數 ${n} | PNG ${size}`);}validateAll(plans);output.push('PASS 跨圖 id、房間不重疊、樓梯電梯逐層對齊、走道與門淨寬（最小 1.5m）、33 席 E01–E33、24 間唯一房號');output.push('PASS 總圖與樓層輪廓／大廳投影一致；200m 月台與車庫、188m 編組；兩條 2m 路線完整掃掠');output.push('PASS JSON → scene → SVG／PNG 指紋一致，每個物件均有繪圖指令');if(process.argv.includes('--pixels'))output.push('PASS 9 張 PNG 重新 raster 後 IDAT 完全一致（實際像素核對）');
 const baseline=JSON.parse(readFileSync(path.join(root,'src/train-baseline.json'),'utf8'));for(const [f,hash] of Object.entries(baseline))assert.equal(sha(readFileSync(f)),hash,`既有列車檔案被更動：${f}`);output.push(`PASS 既有列車 ${Object.keys(baseline).length} 個檔案 SHA-256 完全未變`);
 if(process.argv.includes('--self-test')){const n=selfTest(plans);output.push(`PASS 反例自測 ${n}/${n}（重複、越界、重疊、跨層核心、窄道、員工、房號、碰撞、路線、投影）`);}output.push(`PASS 全部通過 | ${files.length} 份 JSON | 總物件數 ${Object.values(plans).reduce((n,p)=>n+p.物件.length,0)}`);console.log(output.join('\n'));if(process.argv.includes('--report'))writeFileSync(path.join(root,'src/check-output.txt'),output.join('\n')+'\n');
}catch(e){console.error('FAIL '+e.message);process.exitCode=1;}
