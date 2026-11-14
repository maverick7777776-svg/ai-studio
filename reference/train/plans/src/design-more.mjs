// 第二批：由既有總圖取得車體／門座標；不重寫第一批資料。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
export const interiorFiles=['car2-library','car3-dining','car4-work','car5-mail','car6-sleeper','car7-record','car8-repair','car9-caboose'];
export const newFiles=['train-exterior',...interiorFiles];
const pad=n=>String(n).padStart(2,'0');
const load=f=>JSON.parse(readFileSync(path.join(root,f+'.json'),'utf8'));
function plan(名稱,寬,深,說明,scale=128){return {名稱,單位:'公尺',原點:'圖左下',北:'上',格:0.5,範圍:{寬,深},排版:'單一連續平面；世界座標不重排。紙面標註不屬世界座標。',製圖:{每公尺像素:scale,字型:'Microsoft JhengHei',說明},建模約定:'零厚度牆窗定位線；滑門無掃掠；牆向車外加厚。家具按矩形實際範圍；天花燈不占地面。',物件:[]};}
function add(p,id,類型,x,y,寬,深,備註,extra={}){const o={id,類型,x,y,寬,深,備註,...extra};p.物件.push(o);return o;}
function walls(p,openings){for(const 側 of ['南','北','西','東']){const h=['南','北'].includes(側),len=h?20:3;const cuts=openings.filter(o=>o.側===側).map(o=>h?[o.x,o.x+o.寬]:[o.y,o.y+o.深]).sort((a,b)=>a[0]-b[0]);let from=0,n=0;for(const [a,b] of [...cuts,[len,len]]){if(a>from)add(p,`牆-${側}${++n}`,'牆',h?from:側==='西'?0:20,h?側==='南'?0:3:from,h?a-from:0,h?0:a-from,'外牆定位線；門窗留空');from=b;}}}
export function designMore(){
 const overview=load('train-overview'), interiors=[];
 for(let n=2;n<=9;n++){
  const car=overview.物件.find(o=>o.id===`C${n}`),sleeper=n===6;
  const p=plan(`夜航列車｜${car.名稱}`,20,3,sleeper?'側走道淨寬 1m；五間單床包廂可預約；兩端通路銜接車門。':'內部平面；中央走道與門前支道淨寬 1m；設備依實際矩形範圍。');
  p.車序=n;p.總圖原點={x:car.x,y:car.y};
  add(p,car.id,'車廂',0,0,20,3,car.名稱,{名稱:car.名稱,車序:n,高:car.高});
  add(p,'A01','走道',0,sleeper?0:1,20,1,sleeper?'南側走道；淨寬 1m':'中央走道；淨寬 1m',{淨寬:1,通行方向:'東西'});
  const openings=[];
  for(const d of overview.物件.filter(o=>o.車廂===car.id&&['車門','連通門'].includes(o.類型))){
   openings.push(add(p,d.id,d.類型,d.x-car.x,d.y,d.寬,d.深,d.備註,{側:d.側,淨寬:d.淨寬,總圖id:d.id}));
   if(d.類型==='車門')add(p,`A-${d.側}${d.x-car.x}`,'走道',d.x-car.x,d.側==='南'?0:sleeper?1:2,1,d.側==='北'&&sleeper?2:1,'門前支道；淨寬 1m',{淨寬:1,通行方向:'南北'});
  }
  if(sleeper)for(const [id,x] of [['A-W',0],['A-E',17]])add(p,id,'走道',x,1,3,1,'側走道轉入端部連通門；淨寬 1m',{淨寬:1,通行方向:'東西'});
  for(const [side,y] of [['南',0],['北',3]])for(let i=0;i<8;i++)openings.push(add(p,`W${pad((side==='南'?0:8)+i+1)}`,'窗',3+2*i,y,1,0,'固定窗；窗台標高 1m',{側:side,高:1.5,標高:1}));
  walls(p,openings);
  for(let i=0;i<6;i++)add(p,`L${pad(i+1)}`,'燈',3.5+i*2.5,sleeper?0.5:1.5,0,0,'天花燈定位；底部 2.5m',{層:'天花',標高:2.5,高:0.5});
  for(const [i,x,y] of [[1,2,sleeper?2.5:0],[2,17,2.5]])add(p,`H${pad(i)}`,'暖氣',x,y,0.5,0.5,'壁邊暖氣；避開門前與通路',{高:0.5});
  add(p,'S01','乘務員站位',0,2.5,0.5,0.5,'固定值勤站位；不占通路');
  const furniture=(id,type,x,y,w,d,note=type,extra={})=>add(p,id,type,x,y,w,d,note,{高:1,...extra});
  if(n===2){
   for(let i=0;i<4;i++)furniture(`SH${pad(i+1)}`,'書架',3+i*3,2.5,2,0.5,'沿北壁固定書架',{高:2});
   furniture('CAT','卡片目錄櫃',15,2.5,1.5,0.5,'索引卡片抽屜櫃',{高:1.5});
   for(let i=0;i<8;i++)furniture(`R${pad(i+1)}`,'座位',3+i*1.5,0.5,0.5,0.5,'閱讀座；面向北側走道',{編號:`R${pad(i+1)}`,朝向:'北'});
   for(let i=0;i<4;i++)furniture(`RD${pad(i+1)}`,'閱讀桌',3+i*3,0,2,0.5);
  }else if(n===3){
   furniture('BAR','吧台',3,2,4,0.5,'面向中央走道的服務吧台');
   furniture('PREP','廚房備餐區',8,2,4,1,'備餐工作台占地；作業由中央走道進入');
   furniture('SINK','洗滌台',13,2,3.5,1);
   for(let i=0;i<4;i++){furniture(`DT${pad(i+1)}`,'餐桌',3+i*3.5,0,2.5,0.5);for(let j=0;j<2;j++){const id=`T${pad(i*2+j+1)}`;furniture(id,'座位',3+i*3.5+j*1.5,0.5,0.5,0.5,'餐桌座位；面北',{編號:id,餐桌:`DT${pad(i+1)}`,朝向:'北'});}}
  }else if(n===4){
   for(let i=0;i<4;i++){furniture(`DR${pad(i+1)}`,'製圖桌',3+i*3.5,0,2.5,0.5);const id=`K${pad(i+1)}`;furniture(id,'座位',4+i*3.5,0.5,0.5,0.5,'製圖工作座',{編號:id,朝向:'南'});}
   furniture('BOARD','委託板',3,2.5,5,0.5,'落地委託公告板',{高:2});furniture('MAP','圖紙櫃',9,2.5,3,0.5);furniture('WORK','共用工作檯',13,2,3.5,1);
  }else if(n===5){
   furniture('SORT','分信格',3,2.5,6,0.5,'按目的地分信格櫃',{高:2});furniture('DESK','分信工作檯',10,2,6.5,1);
   furniture('COUNTER','櫃台',3,0,4,1,'郵務收寄櫃台');for(let i=0;i<3;i++)furniture(`PK${pad(i+1)}`,'包裹架',8+i*3,0,2,1,'繫固包裹架',{高:2});
  }else if(n===6){
   for(let i=0;i<5;i++){const x=3+i*3,room=`CP${pad(i+1)}`,bed=`B${pad(i+1)}`;
    add(p,room,'包廂',x,1,2,2,'單床包廂；入口朝南側走道',{床位:bed});
    add(p,`A-${room}`,'走道',x,1,2,1,'包廂內床前通路；淨寬 1m',{淨寬:1,通行方向:'東西'});
    add(p,`I-${room}`,'內門',x,1,1,0,'包廂滑門；淨開口 1m',{淨寬:1,側:'南'});
    for(const [suffix,wx,wy,w,d] of [['W',x,1,0,2],['E',x+2,1,0,2],['S',x+1,1,1,0]])add(p,`${room}-${suffix}`,'隔牆',wx,wy,w,d,'包廂隔牆定位線');
    furniture(bed,'床位',x,2,2,1,'可預約單人鋪；頭朝西',{編號:bed,可預約:true,包廂:room,朝向:'西',高:0.5});
   }
  }else if(n===7){
   furniture('GRAM','留聲機',3,2,1,1,'機械留聲機與喇叭占地',{高:1.5});
   for(let i=0;i<3;i++)furniture(`VIN${pad(i+1)}`,'唱片櫃',5+i*4,2.5,3,0.5,'沿壁唱片分類櫃',{高:2});
   for(let i=0;i<8;i++){const id=`M${pad(i+1)}`;furniture(id,'座位',3+i*1.5,0.5,0.5,0.5,'聆聽座；面北',{編號:id,朝向:'北'});}
   furniture('PLAYER','試聽操作檯',15.5,0,1,1);
  }else if(n===8){
   furniture('BENCH1','工作檯',3,0,6,1);furniture('BENCH2','工作檯',10,0,6.5,1);
   furniture('TOOLS','工具牆',3,2.5,6,0.5,'固定工具掛板與底座',{高:2});furniture('PARTS','零件櫃',10,2,6.5,1,'分類零件抽屜櫃',{高:2});
  }else if(n===9){
   furniture('DUTY','車長值勤台',3,2,4,1);furniture('LOG','運行紀錄櫃',8,2.5,3,0.5);
   furniture('REST','休息鋪',4,0,2,1,'乘務員輪休鋪；非預約床位',{高:0.5});furniture('LOCK','值勤置物櫃',12,2.5,4.5,0.5);
   // 平台納入守車既有 20m 長度內，尾端封閉護欄，不延伸總長。
   add(p,'OBS','觀察平台',19,0,1,3,'後端有頂觀察平台；由中央走道進入',{淨寬:1,通行方向:'南北'});
   p.物件=p.物件.filter(o=>!(o.類型==='牆'&&o.x===20));
   add(p,'RAIL-E','護欄',20,0,0,3,'尾端封閉護欄；不可通往車外',{高:1});
   add(p,'W17','窗',20,2,0,1,'車尾瞭望窗；固定於護欄上方，不作出口',{側:'東',高:1.5,標高:1});
   p.物件.find(o=>o.id==='W16').備註='北側瞭望窗；值勤台向後觀察用';
  }
  interiors.push(p);
 }
 const ex=plan('夜航列車｜外觀：車頂俯視與南側立面',188,3,'上下視圖共用 x；西端車頭，九節編組與總圖門位一致。',64);
 ex.範圍.高=5;ex.排版='上：俯視 x/y；下：南側立面 x/z。兩圖共用 x 軸，僅紙面上下排列。';
 ex.視圖=[{名稱:'俯視',水平軸:'x',垂直軸:'y',範圍:{寬:188,深:3}},{名稱:'立面',水平軸:'x',垂直軸:'z',範圍:{寬:188,高:5},朝向:'南'}];
 ex.建模約定='俯視使用 x/y/寬/深；立面使用 x/z/寬/高，不使用 y/深。z 為距車內地板基準的高度（公尺）。車體含屋頂最大高 4.5m；車頂檐高 3m。';
 function roof(id,type,x,y,w,d,note,extra={}){return add(ex,'TOP-'+id,type,x,y,w,d,note,{視圖:'俯視',...extra});}
 function elev(id,類型,x,z,寬,高,備註,extra={}){ex.物件.push({id:'EL-'+id,類型,視圖:'立面',x,z,寬,高,備註,...extra});}
 const all=[load('car1-dome'),...interiors];
 for(let i=0;i<9;i++){
  const c=overview.物件.find(o=>o.id===`C${i+1}`),p=all[i],x=c.x;
  roof(c.id,'車廂',x,0,20,3,c.名稱,{車序:i+1,名稱:c.名稱,來源:c.id});
  elev(c.id,'車身',x,0,20,3,c.名稱,{車序:i+1,名稱:c.名稱,來源:c.id});
  elev(c.id+'-ROOF','車頂',x,3,20,0.5,'弧頂外包框；立面不透視');
  if(i===0){roof('NOSE','車頭',0,0.5,1,2,'原創短鼻駕駛罩；包含於第一節 20m 內');elev('NOSE','車頭',0,0,1,3,'西端短鼻駕駛罩');roof('DOME','圓頂',2.5,0.5,15,2,'透明圓頂；對應 1 號車 DOME');elev('DOME','圓頂',2.5,3,15,1.5,'上層圓頂；對應 DOME 標高與高度');}
  else {roof(`V${i+1}`,'通風器',x+5,1,2,1,'低矮雙鰓通風罩');elev(`V${i+1}`,'通風器',x+5,3.5,2,0.5,'雙鰓通風罩');}
  if(i===2){roof('FLUE','煙囪',x+10,1,1,1,'餐車封閉式排煙帽');elev('FLUE','煙囪',x+10,3.5,1,1,'餐車排煙帽');}
  if(i===7){roof('POWER','集電器',x+11,0.5,3,2,'原創折疊框式集電器；收起狀態');elev('POWER','集電器',x+11,3.5,3,1,'折疊框式集電器；設計外包框');}
  for(const d of overview.物件.filter(o=>o.車廂===c.id&&o.類型==='車門')){roof(d.id,'車門',d.x,d.y,d.寬,d.深,'側門在車頂投影的定位',{側:d.側,淨寬:d.淨寬,來源:d.id});if(d.側==='南')elev(d.id,'車門',d.x,0,1,2.5,'南側上下車滑門',{側:'南',淨寬:1,來源:d.id});}
  for(const w of p.物件.filter(o=>o.類型==='窗')){roof(`${c.id}-${w.id}`,'窗',x+w.x,w.y,w.寬,w.深,w.備註,{側:w.側,來源圖:i===0?'car1-dome':interiorFiles[i-1],來源:w.id});if(w.側==='南')elev(`${c.id}-${w.id}`,'窗',x+w.x,w.標高,w.寬,w.高,'南側固定窗',{側:'南',來源圖:i===0?'car1-dome':interiorFiles[i-1],來源:w.id});}
  if(i<8){roof(`G${i+1}`,'連結器',x+20,1,1,1,'連結器／風擋投影；與總圖 G 同位置',{來源:`G${i+1}`});elev(`G${i+1}`,'連結器',x+20,0.5,1,0.5,'車鉤外包框；保持 1m 車間距');}
 }
 const entries=[['train-exterior',ex],...interiorFiles.map((f,i)=>[f,interiors[i]])];
 for(const [file,p] of entries){writeFileSync(path.join(root,file+'.json'),JSON.stringify(p,null,2)+'\n');console.log(`${file}.json：已設計 ${p.物件.length} 個物件`);}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))designMore();
