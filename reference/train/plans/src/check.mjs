import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { root, files, sceneFor, svgFor, sha } from './render.mjs';
import { validateExterior, validateInterior, validateLinks } from './check-more.mjs';
import { validateV2, selfTestV2 } from './check-v2.mjs';
const eps=1e-7;
const navigable=new Set(['走道','風擋','踏板','坡道','樓梯','上層平台','街道','觀察平台']);
const obstacles=new Set(['座位','暖氣','行李架','長椅','告示牌','乘務員站位','樓梯','上層平台','書架','卡片目錄櫃','閱讀桌','吧台','餐桌','廚房備餐區','洗滌台','製圖桌','委託板','圖紙櫃','共用工作檯','分信格','分信工作檯','包裹架','櫃台','床位','留聲機','唱片櫃','試聽操作檯','工作檯','工具牆','零件櫃','車長值勤台','運行紀錄櫃','休息鋪','值勤置物櫃']);
for(const type of ['圓几','服務台','行李壁櫃'])obstacles.add(type);
const barriers=new Set(['牆','隔牆','護欄','窗']);
const portals=new Set(['車門','連通門','出口','內門']);
const grid=n=>Number.isFinite(n)&&Math.abs(n*2-Math.round(n*2))<eps;
function overlap(a,b) {return Math.min(a.x+a.寬,b.x+b.寬)-Math.max(a.x,b.x)>eps&&Math.min(a.y+a.深,b.y+b.深)-Math.max(a.y,b.y)>eps;}
function connected(a,b) {return Math.min(a.x+a.寬,b.x+b.寬)-Math.max(a.x,b.x)>=-eps&&Math.min(a.y+a.深,b.y+b.深)-Math.max(a.y,b.y)>=-eps;}
function barrierIn(b,a){
  if(b.寬===0)return b.x>a.x+eps&&b.x<a.x+a.寬-eps&&Math.min(b.y+b.深,a.y+a.深)-Math.max(b.y,a.y)>eps;
  return b.y>a.y+eps&&b.y<a.y+a.深-eps&&Math.min(b.x+b.寬,a.x+a.寬)-Math.max(b.x,a.x)>eps;
}
export function validate(p,file) {
  const must=(condition,msg)=>assert.ok(condition,`${file}: ${msg}`);
  for(const k of ['名稱','單位','原點','北','格','範圍','物件','製圖','排版','建模約定']) must(k in p,`缺少 ${k}`);
  must(p.單位==='公尺'&&p.原點==='圖左下'&&p.北==='上'&&p.格===0.5,'座標規則錯誤');
  must(grid(p.範圍.寬)&&p.範圍.寬>0&&grid(p.範圍.深)&&p.範圍.深>0,'圖框尺寸錯誤');
  must(Array.isArray(p.物件)&&p.物件.length>0,'物件清單不得為空');
  if(file==='train-exterior')return validateExterior(p);
  const ids=new Set();
  for(const o of p.物件) {
    for(const k of ['id','類型','x','y','寬','深','備註'])must(k in o,`${o.id??'?'} 缺少 ${k}`);
    must(typeof o.id==='string'&&o.id.length>0&&!ids.has(o.id),`id 重複或空白：${o.id}`);ids.add(o.id);
    must(typeof o.類型==='string'&&o.類型.length&&typeof o.備註==='string'&&o.備註.length,`${o.id} 類型／備註空白`);
    for(const k of ['x','y','寬','深','高','標高','淨寬','起點標高','終點標高']) if(k in o) must(grid(o[k])&&o[k]>=0,`${o.id}.${k} 未對齊 0.5m 格或不是非負數`);
    must(o.x+o.寬<=p.範圍.寬+eps&&o.y+o.深<=p.範圍.深+eps,`${o.id} 超出圖框`);
    if(navigable.has(o.類型)&&o.類型!=='街道') {
      must(grid(o.淨寬)&&o.淨寬>=0.9,`${o.id} 走道淨寬小於 0.9m 或未宣告`);
      const actual=o.通行方向==='南北'?o.寬:o.通行方向==='東西'?o.深:Math.min(o.寬,o.深);
      must(actual>=o.淨寬,`${o.id} 實際幾何寬度小於宣告淨寬`);
    }
    if(portals.has(o.類型)) {
      must(o.淨寬>=0.9&&Math.max(o.寬,o.深)===o.淨寬&&Math.min(o.寬,o.深)===0,`${o.id} 門開口淨寬錯誤`);
      must(['南','北','西','東'].includes(o.側),`${o.id} 缺少門朝向`);
    }
    if(o.類型==='路線') {
      must(Array.isArray(o.點)&&o.點.length>=2,`${o.id} 缺少折線點`);
      must(o.淨寬>=0.9&&grid(o.淨寬),`${o.id} 缺少有效路線淨寬`);
      for(const a of o.點)must(a.length===2&&a.every(grid)&&a[0]>=0&&a[0]<=p.範圍.寬&&a[1]>=0&&a[1]<=p.範圍.深,`${o.id} 折線點越界或不在格上`);
      must(o.x===Math.min(...o.點.map(a=>a[0]))&&o.y===Math.min(...o.點.map(a=>a[1])),`${o.id} 路線定位點需為全部折線點的左下界`);
    }
  }
  const floorBlocks=p.物件.filter(o=>(obstacles.has(o.類型)||(o.類型==='燈'&&o.層!=='天花'))&&o.寬>0&&o.深>0);
  const aisles=p.物件.filter(o=>['走道','風擋','踏板','坡道','觀察平台'].includes(o.類型));
  for(const a of aisles) {
    for(const b of floorBlocks)must(!overlap(a,b),`${a.id} 被地面物件 ${b.id} 侵入`);
    for(const b of p.物件.filter(o=>barriers.has(o.類型)))must(!barrierIn(b,a),`${a.id} 被 ${b.id} 阻斷`);
  }
  // 除投影、照明與通行標線外，地面家具不得互穿。
  for(let i=0;i<floorBlocks.length;i++)for(let j=i+1;j<floorBlocks.length;j++)must(!overlap(floorBlocks[i],floorBlocks[j]),`${floorBlocks[i].id} 與 ${floorBlocks[j].id} 地面重疊`);
  // 連通圖要求共邊至少 0.9m，不接受只有一個角相接。
  const nav=p.物件.filter(o=>navigable.has(o.類型));
  function joins(a,b){if(!connected(a,b))return false;const dx=Math.min(a.x+a.寬,b.x+b.寬)-Math.max(a.x,b.x),dy=Math.min(a.y+a.深,b.y+b.深)-Math.max(a.y,b.y);return Math.max(dx,dy)>=0.9-eps;}
  const visited=new Set([nav[0]?.id]);let changed=true;
  while(changed){changed=false;for(const a of nav)if(visited.has(a.id))for(const b of nav)if(!visited.has(b.id)&&joins(a,b)){visited.add(b.id);changed=true;}}
  for(const a of nav)must(visited.has(a.id),`${a.id} 未連接到通行網`);
  // 門必須實際落在通行區邊上，且不得與牆窗重疊。
  for(const d of p.物件.filter(o=>portals.has(o.類型))) {
    must(nav.some(a=>joins(d,a)),`${d.id} 沒有接到通行區`);
    for(const b of p.物件.filter(o=>barriers.has(o.類型))) {
      const sameHorizontal=d.深===0&&b.深===0&&d.y===b.y;
      const sameVertical=d.寬===0&&b.寬===0&&d.x===b.x;
      must(!(sameHorizontal&&Math.min(d.x+d.寬,b.x+b.寬)>Math.max(d.x,b.x)+eps)&&!(sameVertical&&Math.min(d.y+d.深,b.y+b.深)>Math.max(d.y,b.y)+eps),`${d.id} 開口被 ${b.id} 蓋住`);
    }
  }
  const inside=(x,y)=>nav.some(a=>x>=a.x-eps&&x<=a.x+a.寬+eps&&y>=a.y-eps&&y<=a.y+a.深+eps);
  for(const r of p.物件.filter(o=>o.類型==='路線')) {
    for(let i=1;i<r.點.length;i++) {
      const a=r.點[i-1],b=r.點[i],dx=b[0]-a[0],dy=b[1]-a[1];
      must((dx===0)!==(dy===0),`${r.id} 應使用非零正交路段`);
      // 軸向矩形掃掠，含端點轉彎空間；0.125m 採樣小於最小 0.5m 幾何格。
      const h=r.淨寬/2, swept={x:Math.min(a[0],b[0])-(dy?h:0),y:Math.min(a[1],b[1])-(dx?h:0),寬:Math.abs(dx)+(dy?2*h:0),深:Math.abs(dy)+(dx?2*h:0)};
      for(const block of floorBlocks)must(!overlap(swept,block),`${r.id} 路線淨寬碰撞 ${block.id}`);
      for(const wall of p.物件.filter(o=>barriers.has(o.類型)))must(!barrierIn(wall,swept),`${r.id} 路線穿過 ${wall.id}`);
      const n=Math.ceil(Math.hypot(dx,dy)/0.125);
      for(let k=0;k<=n;k++) {
        const x=a[0]+dx*k/n,y=a[1]+dy*k/n;
        for(const [ox,oy] of [[-h,-h],[-h,h],[h,-h],[h,h],[0,0]])must(inside(x+ox,y+oy),`${r.id} 路線在 (${x}, ${y}) 沒有 ${r.淨寬}m 通行面`);
      }
    }
  }
  if(['train-overview','patrol-route'].includes(file)) {
    must(p.範圍.寬===188&&p.範圍.深===3,'列車圖框應為 188×3m');
    const cars=p.物件.filter(o=>o.類型==='車廂').sort((a,b)=>a.車序-b.車序);
    must(cars.length===9,'應有九節車廂');
    cars.forEach((c,i)=>{
      must(c.x===21*i&&c.y===0&&c.寬===20&&c.深===3,`${c.id} 車廂位置／尺寸錯誤`);
      for(const side of ['南','北'])must(p.物件.filter(o=>o.類型==='車門'&&o.車廂===c.id&&o.側===side).length>=2,`${c.id} ${side}側車門不足兩扇`);
    });
    must(p.物件.filter(o=>o.類型==='連通門').length===16,'風擋兩端共須十六扇連通門');
    const gs=p.物件.filter(o=>o.類型==='風擋');must(gs.length===8,'風擋應為八段');
    gs.forEach((g,i)=>must(g.x===20+21*i&&g.y===1&&g.寬===1&&g.深===1,`${g.id} 風擋位置錯誤`));
  }
  if(file==='car1-dome') {
    must(p.範圍.寬===20&&p.範圍.深===3,'觀景車應為 20×3m');
    const seats=p.物件.filter(o=>o.類型==='座位');must(seats.length===24,'應有二十四席');
    for(let i=1;i<=24;i++)must(seats.some(o=>o.id===`D${String(i).padStart(2,'0')}`&&o.可預約),`D${i} 缺少或不可預約`);
    for(const [type,prefix,count] of [['燈','L',6],['暖氣','H',4],['窗','W',12]]) {
      const os=p.物件.filter(o=>o.類型===type);must(os.length===count,`${type} 數量錯誤`);
      for(let i=1;i<=count;i++)must(os.some(o=>o.id===prefix+String(i).padStart(2,'0')),`${type} 編號缺漏`);
    }
    for(const type of ['乘務員站位','樓梯','上層平台'])must(p.物件.some(o=>o.類型===type),`缺少 ${type}`);
  }
  if(file==='platform-door') {
    const get=id=>p.物件.find(o=>o.id===id),step=get('STEP'),edge=get('EDGE'),safe=get('SAFE'),ramp=get('RA'),door=get('E01');
    must(step.x===door.x&&step.寬===door.寬&&step.y===edge.y&&step.y+step.深===door.y,'踏板未完整對準月台與門');
    must(edge.y-safe.y===1,'安全線距邊緣應為 1m');must(ramp.深/ramp.高===12&&ramp.淨寬===1.5,'坡道應為 1:12、淨寬 1.5m');
    must(get('EXIT').y===ramp.y+ramp.深&&ramp.y===get('ROAD').y+get('ROAD').深,'出口／坡道／街道未接合');
  }
  if(file==='patrol-route') {
    const ps=p.物件.filter(o=>o.類型==='巡檢點').sort((a,b)=>a.順序-b.順序),r=p.物件.find(o=>o.類型==='路線');
    must(ps.length>=8&&ps.length<=12,'巡檢點應為八至十二個');
    ps.forEach((o,i)=>{must(o.id===`P${String(i+1).padStart(2,'0')}`&&o.順序===i+1,'巡檢點編號與順序不符');must(ids.has(o.對象)&&o.檢查內容.length>0,`${o.id} 對象或檢查內容缺少`);must(r.巡檢順序[i]===o.id&&r.點[i][0]===o.x&&r.點[i][1]===o.y,`${o.id} 與路線點不一致`);});
    must(ps[0].x>=168&&ps.at(-1).x<=20,'應從守車走到一號車');
    for(let i=1;i<ps.length;i++)must(ps[i].x<ps[i-1].x,'巡檢順序應由東向西');
  }
  if(file==='car1-dome-v2')validateV2(p);
  validateInterior(p,file);
  return p.物件.length;
}
function verifyArtifacts(p,file) {
  const scene=sceneFor(p,file),dir=path.join(root,'src','rendered');
  const stored=JSON.parse(readFileSync(path.join(dir,file+'.scene.json'),'utf8'));
  assert.deepEqual(stored,scene,`${file}: 繪圖指令不是目前 JSON 的結果`);
  assert.equal(readFileSync(path.join(dir,file+'.svg'),'utf8'),svgFor(scene),`${file}: SVG 與 JSON 不一致`);
  assert.deepEqual([...new Set(scene.objectIds)].sort(),p.物件.map(o=>o.id).sort(),`${file}: 有物件未繪製`);
  const png=readFileSync(path.join(root,file+'.png'));
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a','PNG 簽名錯誤');
  assert.equal(png.readUInt32BE(16),scene.width);assert.equal(png.readUInt32BE(20),scene.height);assert.ok(scene.width>=2400);
  assert.ok(png.includes(Buffer.from('source-sha256\0'+sha(JSON.stringify(p)))),`${file}: PNG 來源 JSON 指紋過期`);
  assert.ok(png.includes(Buffer.from('scene-sha256\0'+sha(JSON.stringify(scene)))),`${file}: PNG 繪圖指令指紋過期`);
  return `${scene.width} × ${scene.height}`;
}
const plans=Object.fromEntries(files.map(f=>[f,JSON.parse(readFileSync(path.join(root,f+'.json'),'utf8'))]));
const output=[];
try {
  for(const file of files){const count=validate(plans[file],file),size=verifyArtifacts(plans[file],file);output.push(`PASS ${file}.json | 物件數 ${count} | PNG ${size}`);}
  // 巡檢圖中的既有列車物件必須逐欄相同。
  for(const o of plans['train-overview'].物件)assert.deepEqual(plans['patrol-route'].物件.find(a=>a.id===o.id),o,`巡檢圖與總平面 ${o.id} 不一致`);
  // 觀景車的邊界、門和中央走道與總圖相同；窗及家具是放大圖的額外細節。
  const overview=plans['train-overview'],dome=plans['car1-dome'];
  for(const o of dome.物件.filter(o=>portals.has(o.類型))){const found=overview.物件.find(a=>a.車廂==='C1'&&a.類型===o.類型&&a.側===o.側&&a.x===o.x&&a.y===o.y);assert.ok(found,`觀景車 ${o.id} 與總圖門位置不符`);assert.equal(found.寬,o.寬);assert.equal(found.深,o.深);}
  output.push('PASS 跨圖座標、車門位置與列車共用物件一致');
  validateLinks(plans);
  output.push('PASS 九節內裝門位、外觀雙視圖門窗投影、圓頂與跨車座位／床位編號');
  const legacy=JSON.parse(readFileSync(path.join(root,'src','legacy-hashes.json'),'utf8'));
  for(const [file,hash] of Object.entries(legacy))assert.equal(sha(readFileSync(path.join(root,file))),hash,`${file}: 既有檔案被更動`);
  output.push('PASS 既有四組 PNG／JSON 的 SHA-256 均未變動');
  if(process.argv.includes('--self-test')) {
    const expectReject=(name,mutate)=>{const p=structuredClone(dome);mutate(p);assert.throws(()=>validate(p,'car1-dome'),undefined,`${name} 應拒絕`);};
    expectReject('重複 id',p=>p.物件[1].id=p.物件[0].id);
    expectReject('座位越界',p=>p.物件.find(o=>o.id==='D01').x=20);
    expectReject('偏離格線',p=>p.物件.find(o=>o.id==='D01').x=3.1);
    expectReject('走道不足',p=>p.物件.find(o=>o.id==='A01').深=0.5);
    expectReject('家具堵塞',p=>p.物件.find(o=>o.id==='D01').y=1);
    expectReject('牆阻斷',p=>p.物件.push({id:'BAD',類型:'牆',x:10,y:0,寬:0,深:3,備註:'測試'}));
    expectReject('門被牆封住',p=>p.物件.push({id:'BAD',類型:'牆',x:1,y:0,寬:1,深:0,備註:'測試'}));
    const pr=structuredClone(plans['patrol-route']);pr.物件.find(o=>o.id==='R01').點[0][1]=0;assert.throws(()=>validate(pr,'patrol-route'));
    output.push('PASS 檢查器反例自測 8/8（重複、越界、格線、窄道、家具、牆、封門、錯誤路線）');
    let added=0;
    const reject=(file,name,fn)=>{const p=structuredClone(plans[file]);fn(p);assert.throws(()=>validate(p,file),undefined,`${name} 應拒絕`);added++;};
    reject('train-exterior','立面超高',p=>p.物件.find(o=>o.id==='EL-DOME').z=5);
    reject('train-exterior','立面負高度',p=>p.物件.find(o=>o.id==='EL-DOME').高=-0.5);
    reject('train-exterior','立面混用 y',p=>p.物件.find(o=>o.id==='EL-DOME').y=0);
    reject('train-exterior','立面偏離格',p=>p.物件.find(o=>o.id==='EL-DOME').z=3.1);
    reject('train-exterior','俯視越界',p=>p.物件.find(o=>o.id==='TOP-DOME').y=3);
    reject('train-exterior','缺少視圖',p=>delete p.物件[0].視圖);
    reject('train-exterior','設備雙視圖錯位',p=>p.物件.find(o=>o.id==='EL-POWER').x+=0.5);
    reject('car2-library','書架堵走道',p=>p.物件.find(o=>o.id==='SH01').y=1);
    reject('car2-library','家具互穿',p=>p.物件.find(o=>o.id==='CAT').x=3);
    reject('car3-dining','餐座重複編號',p=>p.物件.find(o=>o.id==='T02').編號='T01');
    reject('car6-sleeper','床位不可預約',p=>p.物件.find(o=>o.id==='B01').可預約=false);
    reject('car6-sleeper','床位編號重複',p=>p.物件.find(o=>o.id==='B02').編號='B01');
    reject('car6-sleeper','側走道不足',p=>p.物件.find(o=>o.id==='A01').深=0.5);
    reject('car6-sleeper','包廂門被隔牆封住',p=>p.物件.push({id:'BAD',類型:'隔牆',x:3,y:1,寬:1,深:0,備註:'反例'}));
    reject('car9-caboose','觀察平台越界',p=>p.物件.find(o=>o.id==='OBS').x=20);
    const rejectLink=(name,fn)=>{const ps=structuredClone(plans);fn(ps);assert.throws(()=>validateLinks(ps),undefined,`${name} 應拒絕`);added++;};
    rejectLink('車門錯位',ps=>ps['car2-library'].物件.find(o=>o.id==='C2-南門1').x=1.5);
    rejectLink('車門缺漏',ps=>ps['car5-mail'].物件=ps['car5-mail'].物件.filter(o=>o.id!=='C5-北門2'));
    rejectLink('立面車門錯位',ps=>ps['train-exterior'].物件.find(o=>o.id==='EL-C1-南門2').x=18);
    rejectLink('立面窗錯位',ps=>ps['train-exterior'].物件.find(o=>o.id==='EL-C2-W01').x+=0.5);
    rejectLink('跨車編號重複',ps=>ps['car4-work'].物件.find(o=>o.id==='K01').編號='R01');
    output.push(`PASS 新圖反例自測 ${added}/${added}（立面、混軸、設備碰撞、床位、隔牆、門窗投影與跨車編號）`);
    const v2Count=selfTestV2(plans['car1-dome-v2'],validate);
    output.push(`PASS 圓頂車 v2 反例自測 ${v2Count}/${v2Count}（雙席圓几、斜椅、朝窗、淨寬、固定座標、光帶與迎賓角）`);
  }
  output.push('PASS 全部檢查通過；最小通行淨寬 1 公尺（門、風擋、踏板皆納入）');
  console.log(output.join('\n'));
  if(process.argv.includes('--report'))writeFileSync(path.join(root,'src','check-output.txt'),output.join('\n')+'\n');
}catch(e){console.error(`FAIL ${e.message}`);process.exitCode=1;}
