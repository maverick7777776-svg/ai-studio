import assert from 'node:assert/strict';
import { interiorFiles } from './design-more.mjs';
const grid=n=>Number.isFinite(n)&&n>=0&&Math.abs(n*2-Math.round(n*2))<1e-7;
const same=(a,b,keys,msg)=>keys.forEach(k=>assert.equal(a[k],b[k],`${msg}.${k}`));
export function validateExterior(p){
 const must=(c,m)=>assert.ok(c,`train-exterior: ${m}`);
 must(p.範圍.寬===188&&p.範圍.深===3&&p.範圍.高===5,'範圍應為 x188 / y3 / z5');
 assert.deepEqual(p.視圖,[{名稱:'俯視',水平軸:'x',垂直軸:'y',範圍:{寬:188,深:3}},{名稱:'立面',水平軸:'x',垂直軸:'z',範圍:{寬:188,高:5},朝向:'南'}]);
 const ids=new Set();
 for(const o of p.物件){
  for(const k of ['id','類型','視圖','x','寬','備註'])must(k in o,`物件缺少 ${k}`);
  must(typeof o.id==='string'&&o.id.length&&!ids.has(o.id),`id 重複或空白 ${o.id}`);ids.add(o.id);
  must(typeof o.備註==='string'&&o.備註.length&&typeof o.類型==='string'&&o.類型.length,`${o.id} 缺少文字`);
  must(['俯視','立面'].includes(o.視圖),`${o.id} 未知視圖`);
  const el=o.視圖==='立面',v=el?'z':'y',d=el?'高':'深';
  for(const k of ['x','寬',v,d])must(grid(o[k]),`${o.id}.${k} 非 0.5m 非負格線數`);
  must(el?(!('y'in o)&&!('深'in o)):(!('z'in o)),`${o.id} 混用平面／立面座標`);
  must(o.x+o.寬<=188&&o[v]+o[d]<=(el?5:3),`${o.id} ${el?'立面':'俯視'}越界`);
  if(o.類型==='車門')must(o.寬===1&&o.淨寬===1&&(el?o.z===0&&o.高===2.5:o.深===0&&[0,3].includes(o.y)),`${o.id} 車門尺寸錯誤`);
  if(el&&o.類型==='窗')must(o.z===1&&o.高===1.5&&o.寬===1,`${o.id} 窗台／窗高錯誤`);
 }
 for(const type of ['車頭','圓頂','通風器','煙囪','集電器','連結器','車門','窗'])for(const view of ['俯視','立面'])must(p.物件.some(o=>o.類型===type&&o.視圖===view),`缺少 ${view} ${type}`);
 for(const view of ['俯視','立面']){
  const bodies=p.物件.filter(o=>o.視圖===view&&o.類型===(view==='俯視'?'車廂':'車身')).sort((a,b)=>a.車序-b.車序);
  must(bodies.length===9,`${view} 非九節車體`);
  bodies.forEach((o,i)=>must(o.x===21*i&&o.寬===20&&o.車序===i+1,`${o.id} 車體位置錯誤`));
  const gs=p.物件.filter(o=>o.視圖===view&&o.類型==='連結器');must(gs.length===8,`${view} 需八段連結器`);
  gs.forEach((o,i)=>must(o.x===20+21*i&&o.寬===1,`${o.id} 連結器錯位`));
 }
 for(const top of p.物件.filter(o=>o.視圖==='俯視'&&['車頭','圓頂','通風器','煙囪','集電器','連結器'].includes(o.類型))){const el=p.物件.find(o=>o.id===top.id.replace(/^TOP-/,'EL-'));must(el&&el.類型===top.類型,`${top.id} 缺少對應立面`);same(top,el,['x','寬'],`${top.id} 雙視圖投影`);}
 for(const o of p.物件.filter(o=>o.視圖==='立面'))must(o.z+o.高<=4.5,`${o.id} 超過既有車體最大高 4.5m`);
 return p.物件.length;
}
export function validateInterior(p,file){
 if(!interiorFiles.includes(file))return;
 const n=interiorFiles.indexOf(file)+2,must=(c,m)=>assert.ok(c,`${file}: ${m}`);
 must(p.車序===n&&p.總圖原點.x===21*(n-1)&&p.總圖原點.y===0,'總圖定位錯誤');
 must(p.範圍.寬===20&&p.範圍.深===3,'應為 20×3m');
 const car=p.物件.filter(o=>o.類型==='車廂');must(car.length===1&&car[0].x===0&&car[0].y===0&&car[0].寬===20&&car[0].深===3,'車體範圍錯誤');
 for(const [type,prefix,count] of [['燈','L',6],['暖氣','H',2],['窗','W',n===9?17:16],['乘務員站位','S',1]]){
  const os=p.物件.filter(o=>o.類型===type);must(os.length===count,`${type} 數量錯誤`);
  for(let i=1;i<=count;i++)must(os.some(o=>o.id===prefix+String(i).padStart(2,'0')),`${type} 編號缺漏`);
 }
 const needs={2:['書架','卡片目錄櫃','閱讀桌'],3:['吧台','餐桌','廚房備餐區'],4:['製圖桌','委託板'],5:['分信格','包裹架','櫃台'],6:['包廂','床位'],7:['留聲機','唱片櫃'],8:['工作檯','工具牆','零件櫃'],9:['車長值勤台','休息鋪','觀察平台']};
 for(const type of needs[n])must(p.物件.some(o=>o.類型===type),`缺少 ${type}`);
 const numbered={2:['座位','R',8],3:['座位','T',8],4:['座位','K',4],6:['床位','B',5],7:['座位','M',8]}[n];
 if(numbered){const [type,prefix,count]=numbered,os=p.物件.filter(o=>o.類型===type);must(os.length===count,`${type} 數量不符`);const codes=new Set();for(const o of os){must(typeof o.編號==='string'&&!codes.has(o.編號)&&o.編號===o.id,'座位／床位編號重複或與 id 不一致');codes.add(o.編號);if(n===6)must(o.可預約===true,'床位必須可預約');}for(let i=1;i<=count;i++)must(codes.has(prefix+String(i).padStart(2,'0')),'座位／床位編號缺漏');}
 if(n===6){const a=p.物件.find(o=>o.id==='A01');must(a.y===0&&a.深===1&&a.寬===20,'缺少南側貫通走道');for(const b of p.物件.filter(o=>o.類型==='床位')){const room=p.物件.find(o=>o.id===b.包廂);must(room?.床位===b.id&&b.x>=room.x&&b.x+b.寬<=room.x+room.寬&&b.y>=room.y&&b.y+b.深<=room.y+room.深,`${b.id} 包廂連結或範圍錯誤`);}}
 if(n===9){const o=p.物件.find(o=>o.id==='OBS');must(o.x===19&&o.y===0&&o.寬===1&&o.深===3,'觀察平台應在 20m 車體內');must(p.物件.some(o=>o.類型==='窗'&&o.側==='東'),'缺少車尾瞭望窗');}
}
export function validateLinks(plans){
 const ov=plans['train-overview'],ex=plans['train-exterior'];
 const codes=new Set();
 for(const file of ['car1-dome',...interiorFiles]){
  const p=plans[file],n=file==='car1-dome'?1:p.車序,offset=21*(n-1);
  const expected=ov.物件.filter(o=>o.車廂===`C${n}`&&['車門','連通門'].includes(o.類型));
  const actual=p.物件.filter(o=>['車門','連通門'].includes(o.類型));assert.equal(actual.length,expected.length,`${file}: 車門／端門總數不符`);
  for(const d of actual){const found=expected.find(o=>o.類型===d.類型&&o.側===d.側&&o.x===d.x+offset&&o.y===d.y);assert.ok(found,`${file}: ${d.id} 與總圖門位置不符`);same(d,found,['寬','深','淨寬'],`${file} ${d.id}`);}
  for(const o of p.物件.filter(o=>['座位','床位'].includes(o.類型))){const code=o.編號??o.id;assert.ok(!codes.has(code),`跨車座位／床位編號重複 ${code}`);codes.add(code);}
 }
 for(const view of ['俯視','立面']){
  const el=view==='立面',doors=ex.物件.filter(o=>o.視圖===view&&o.類型==='車門'),ds=ov.物件.filter(o=>o.類型==='車門'&&(!el||o.側==='南'));
  assert.equal(doors.length,ds.length,`${view} 外觀門數不符`);
  for(const d of ds){const o=doors.find(o=>o.來源===d.id);assert.ok(o,`${view} 外觀缺少門 ${d.id}`);same(o,d,['x','寬','側','淨寬'],`${view} ${d.id}`);if(!el)same(o,d,['y','深'],`${view} ${d.id}`);}
  const windows=ex.物件.filter(o=>o.視圖===view&&o.類型==='窗');let total=0;
  for(const [i,file] of ['car1-dome',...interiorFiles].entries())for(const w of plans[file].物件.filter(o=>o.類型==='窗'&&(!el||o.側==='南'))){total++;const o=windows.find(o=>o.來源圖===file&&o.來源===w.id);assert.ok(o,`${view} 外觀缺少窗 ${file}/${w.id}`);assert.equal(o.x,w.x+21*i,`${file}/${w.id} 外觀窗 x 不符`);same(o,w,['寬','側'],`${file}/${w.id}`);if(el){assert.equal(o.z,w.標高);assert.equal(o.高,w.高);}else same(o,w,['y','深'],`${file}/${w.id}`);}
  assert.equal(windows.length,total,`${view} 外觀窗數不符`);
 }
 const dome=plans['car1-dome'].物件.find(o=>o.id==='DOME'),top=ex.物件.find(o=>o.id==='TOP-DOME'),elev=ex.物件.find(o=>o.id==='EL-DOME');same(top,dome,['x','y','寬','深'],'圓頂俯視');assert.equal(elev.x,dome.x);assert.equal(elev.寬,dome.寬);assert.equal(elev.z,dome.標高);assert.equal(elev.高,dome.高);
}
