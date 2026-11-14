import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const files=['yuyu-hq-site',...['1f','2f','3f','4f','rf'].map(f=>`yuyu-hq-floor-${f}`),...['1f','2f','3f'].map(f=>`yuyu-hotel-floor-${f}`)];
export const hqParts=[{x:0,y:0,寬:64,深:22},{x:0,y:22,寬:24,深:18},{x:40,y:22,寬:24,深:18}];
const pad=n=>String(n).padStart(2,'0');
function plan(名稱,w,d,s,樓層,建築,說明){return {名稱,單位:'公尺',原點:'圖左下',北:'上',格:0.5,範圍:{寬:w,深:d},樓層,建築,排版:'單一連續等比例平面；紙面標註不是世界座標。',製圖:{每公尺像素:s,字型:'Microsoft JhengHei',說明},建模約定:'零厚度房間邊界；門為無掃掠滑門。標註淨尺寸，建牆時向房間內側另預留，不能減少走道。房間是空間容器，設備可以位於所屬房間內。',物件:[]};}
function add(p,id,類型,x,y,寬,深,名稱,extra={}){const o={id,類型,x,y,寬,深,名稱,備註:名稱,樓層:p.樓層,...extra};p.物件.push(o);return o;}
function room(p,id,x,y,w,d,name,note=''){return add(p,id,'房間',x,y,w,d,name,{面積:w*d,備註:note||name});}
function hall(p,id,x,y,w,d,dir,name='走道'){return add(p,id,'走道',x,y,w,d,name,{通行方向:dir,淨寬:dir==='東西'?d:w});}
function door(p,id,r,x,y,w,d,連接){return add(p,id,'門',x,y,w,d,'滑門',{房間:r,連接,淨寬:Math.max(w,d)});}
function attach(p,r,side='北'){
  const x=r.x+r.寬/2-1,y=side==='北'?r.y+r.深:r.y;
  door(p,r.id+'-D',r.id,x,y,2,0,'H-MAIN');
}
function furnishing(p,r,id,type,dx,dy,w,d,name,extra={}){return add(p,id,type,r.x+dx,r.y+dy,w,d,name,{所屬:r.id,...extra});}
function seats(p,r,nums,department){nums.forEach((n,i)=>{const x=1.5+(i%3)*3,y=3+Math.floor(i/3)*4;
  furnishing(p,r,`HQ-${p.樓層}-DESK-${pad(n)}`,'工作桌',x,y+1,2,1,`E${pad(n)} 工作桌`);
  furnishing(p,r,`HQ-${p.樓層}-E${pad(n)}`,'員工座位',x+0.5,y,1,1,`E${pad(n)}`,{編號:`E${pad(n)}`,部門:department,備註:`所屬部門：${department}；固定席位`});});}
function hqBase(f,title){
  const p=plan(`餘裕之境｜總部 ${f}・${title}`,64,40,46,f,'總部','四層開口庭院樓；南側橫翼＋東西雙翼，北側中央留空。主廊 4m，核心支廊 2m。');
  p.總圖原點={x:44,y:58};p.建築輪廓=hqParts;p.設計='原創「留白雙翼」庭院總部：四層低樓，向北開放的 16×18m 中庭；不使用既有大樓外型。';
  hall(p,'H-MAIN',0,18,64,4,'東西','主廊・淨寬 4m');
  hall(p,'H-W',6,0,2,18,'南北','西核心支廊・2m');hall(p,'H-E',56,0,2,18,'南北','東核心支廊・2m');
  for(const [key,x,side] of [['W',0,'東'],['E',58,'西']]){
    const st=add(p,`HQ-${f}-ST-${key}`,'樓梯',x,0,6,8,`${key==='W'?'西':'東'}樓梯`,{核心:key,面積:48,備註:'各層對齊，連至屋頂；寬 2m 折返梯與平台'});
    const el=add(p,`HQ-${f}-EL-${key}`,'電梯',x,8,6,4,`${key==='W'?'西':'東'}電梯`,{核心:key,面積:24,備註:'各層相同井道，含候梯空間'});
    const wc=room(p,`HQ-${f}-WC-${key}`,x,12,6,6,'無障礙洗手間');
    for(const o of [st,el,wc])door(p,o.id+'-D',o.id,side==='東'?x+6:x,o.y+o.深/2-1,0,2,`H-${key}`);
  }
  add(p,`HQ-${f}-COURT`,'庭院',24,22,16,18,f==='RF'?'中庭挑空・非樓板':'露天庭院／中庭挑空',{面積:288,備註:f==='1F'?'一樓可進入的地面庭院；北向開口':'無樓板；投影範圍，不可放置室內設備'});
  if(f==='1F')add(p,'HQ-1F-ENTRY','出入口',8,0,4,0,'總部南入口',{淨寬:4,連接:'HQ-1F-S1'});
  return p;
}
function hqFloor(n){
 const f=`${n}F`,titles=['接待與日常','研發與營運','決策與學習','創作與交流'];const p=hqBase(f,titles[n-1]);
 const names={
  1:['接待大廳與訪客登記','合作洽談會議室','面試室','人資室','收發室','物流備品室','員工餐廳','咖啡吧與交誼區'],
  2:['專案部辦公區','研發部・AI 開發區','測試實驗室','品質部辦公區','列車調度室','時鐘室與告警中心','驗證品管區','會議室・公司決策日誌'],
  3:['老闆室・大掌錨','老闆直屬辦公區・引航室','帳與情報部辦公區','分析區','金融研究室','投資研究圖書館','AI 學習教室','AI 實作教室'],
  4:['設計內容部辦公區','內容創作工作室','畫室','後製剪輯室','錄音與配樂室','個人靜修書房','休憩區','活動舞台室']
 }[n];
 const specs=[[8,0,12,18],[20,0,12,18],[32,0,12,18],[44,0,12,18],[0,22,12,18],[12,22,12,18],[40,22,12,18],[52,22,12,18]];
 const rs=specs.map(([x,y,w,d],i)=>{const r=room(p,`HQ-${f}-${i<4?'S':'N'}${i%4+1}`,x,y,w,d,names[i]);attach(p,r,i<4?'北':'南');return r;});
 if(n===1){
  furnishing(p,rs[0],'HQ-1F-REGISTER','櫃台',1,4,6,1.5,'訪客登記櫃台');
  furnishing(p,rs[0],'HQ-1F-GATE','窗口',8,8,2,1,'同意關卡窗口');
  furnishing(p,rs[0],'HQ-1F-WORKBOARD','看板',1,13,4,0.5,'委託派工板');
  furnishing(p,rs[0],'HQ-1F-PROPOSAL','看板',7,13,4,0.5,'提案板');
  add(p,'HQ-1F-GALLERY','展示',24,20.5,16,1,'作品展示廊',{淨空不占地:true,備註:'主廊北牆展示帶，懸掛式；不侵入 4m 走道淨寬'});
  for(const i of [1,2])furnishing(p,rs[i],`HQ-1F-TABLE-${i}`,'會議桌',3,5,6,3,i===1?'合作洽談桌':'面試桌');
  furnishing(p,rs[3],'HQ-1F-HR-DESK','工作桌',2,4,7,2,'人資服務工作檯');
  furnishing(p,rs[4],'HQ-1F-MAIL','備品架',1,5,8,1,'信件與包裹分揀架');
  furnishing(p,rs[5],'HQ-1F-STOCK','備品架',1,5,8,2,'物流備品架');
  furnishing(p,rs[6],'HQ-1F-MEAL','餐桌',2,7,8,4,'員工共餐長桌');
  furnishing(p,rs[7],'HQ-1F-COFFEE','吧台',1,12,8,1.5,'咖啡吧');
  furnishing(p,rs[7],'HQ-1F-SOCIAL','沙發',2,5,7,2,'交誼沙發');
 }
 if(n===2){
  seats(p,rs[0],[6,7,8,9,10,11],'專案');seats(p,rs[1],[12,13,14,15,16,17,18],'研發');seats(p,rs[3],[19,20,21,22,23],'品質');
  for(const [i,label] of [[2,'隔離測試檯'],[4,'列車調度控制檯'],[5,'時鐘同步與告警控制檯'],[6,'獨立驗證工作檯'],[7,'公司決策會議桌']])furnishing(p,rs[i],`HQ-2F-BENCH-${i}`,'工作檯',2,6,8,3,label);
 }
 if(n===3){
  seats(p,rs[0],[1],'老闆直屬');seats(p,rs[1],[2,3,4,5],'老闆直屬');seats(p,rs[2],[30,31,32,33],'帳與情報');
  furnishing(p,rs[3],'HQ-3F-ANALYSIS','工作檯',2,6,8,3,'分析工作檯');
  furnishing(p,rs[4],'HQ-3F-REPLAY','工作檯',2,6,8,3,'復盤與操盤研究檯');
  for(let i=0;i<3;i++)furnishing(p,rs[5],`HQ-3F-LIB-${i}`,'書架',1+i*3.5,6,1.5,8,'投資研究書架');
  for(const i of [6,7])furnishing(p,rs[i],`HQ-3F-CLASS-${i}`,'工作檯',2,6,8,4,i===6?'AI 學習共桌':'AI 實作電腦檯');
 }
 if(n===4){
  seats(p,rs[0],[24,25,26,27,28,29],'設計內容');
  for(const [i,label] of [[1,'內容創作共桌'],[2,'繪畫工作檯'],[3,'後製剪輯台'],[4,'錄音與配樂控制檯'],[5,'個人靜修書桌'],[6,'休憩躺椅']])furnishing(p,rs[i],`HQ-4F-WORK-${i}`,'工作檯',2,6,8,3,label);
  furnishing(p,rs[7],'HQ-4F-STAGE','舞台',1,12,10,4,'交流活動舞台');
 }
 return p;
}
function hqRoof(){const p=hqBase('RF','花園與能源');
 for(const [id,x,y,w,d,name] of [['G1',8,0,24,18,'屋頂花園・西庭'],['G2',32,0,24,18,'屋頂花園・東庭'],['M',0,22,12,18,'機電設備室'],['P1',12,22,12,18,'屋頂太陽能・西陣列'],['P2',40,22,12,18,'屋頂太陽能・東陣列'],['G3',52,22,12,18,'屋頂花園・觀景庭']]){
  const r=room(p,`HQ-RF-${id}`,x,y,w,d,name);attach(p,r,y===0?'北':'南');
  if(id.startsWith('P'))furnishing(p,r,`HQ-RF-SOLAR-${id}`,'太陽能',1.5,4,9,10,'太陽能板陣列',{備註:'板陣列外包範圍；其餘空間為檢修帶'});
  if(id==='M')furnishing(p,r,'HQ-RF-MEP','機電設備',2,5,8,8,'機電主機群');
 }return p;}
function hotelBase(n){const p=plan(`餘裕之境｜飯店 ${n}F・${n===1?'抵達與頒獎':'客房與長住'}`,48,20,60,`${n}F`,'飯店','三層花園旅宿；雙側採光客房，中央主廊 4m，兩端獨立樓梯與電梯。');
 p.總圖原點={x:142,y:72};p.建築輪廓=[{x:0,y:0,寬:48,深:20}];
 hall(p,'H-MAIN',0,8,48,4,'東西','客房主廊・淨寬 4m');hall(p,'H-W',6,0,2,8,'南北','西核心支廊・2m');hall(p,'H-E',40,0,2,8,'南北','東核心支廊・2m');
 for(const [key,sx,ex,edge] of [['W',0,3,6],['E',45,42,42]]){
  const st=add(p,`HT-${n}F-ST-${key}`,'樓梯',sx,0,3,8,`${key==='W'?'西':'東'}樓梯`,{核心:key,面積:24,備註:'各層對齊，含折返平台'});
  const el=add(p,`HT-${n}F-EL-${key}`,'電梯',ex,0,3,3,`${key==='W'?'西':'東'}電梯`,{核心:key,面積:9});
  // 樓梯在主廊直接開門，電梯經 2m 支廊抵達主廊。
  door(p,st.id+'-D',st.id,sx+0.5,8,2,0,'H-MAIN');door(p,el.id+'-D',el.id,edge,0.5,0,2,`H-${key}`);
  const wc=room(p,`HT-${n}F-WC-${key}`,ex,3,3,5,n===1?'公共洗手間':'布巾與清潔室');door(p,wc.id+'-D',wc.id,edge,5,0,2,`H-${key}`);
 }return p;}
function hotelFloor(n){const p=hotelBase(n);
 if(n===1){
  const lobby=room(p,'HT-1F-LOBBY',8,0,16,8,'飯店大廳與櫃台');attach(p,lobby);add(p,'HT-1F-ENTRY','出入口',14,0,4,0,'飯店南入口',{淨寬:4,連接:lobby.id});
  furnishing(p,lobby,'HT-1F-COUNTER','櫃台',2,2,7,1.5,'入住櫃台・包裹寄放');furnishing(p,lobby,'HT-1F-PARCEL','備品架',12,1,2,2,'包裹寄放櫃');
  const dining=room(p,'HT-1F-DINING',24,0,16,8,'餐廳與酒吧');attach(p,dining);furnishing(p,dining,'HT-1F-BAR','吧台',1,1,6,1.5,'酒吧');furnishing(p,dining,'HT-1F-TABLE','餐桌',9,2,5,3,'餐廳共桌');
  const luggage=room(p,'HT-1F-LUGGAGE',0,12,8,8,'行李寄放');attach(p,luggage,'南');furnishing(p,luggage,'HT-1F-BAGS','備品架',1,4,6,2,'行李寄放架');
  const kitchen=room(p,'HT-1F-KITCHEN',8,12,8,8,'備餐廚房');attach(p,kitchen,'南');furnishing(p,kitchen,'HT-1F-PREP','工作檯',1,4,6,2,'備餐檯');
  const ball=room(p,'HT-1F-BALL',16,12,32,8,'會議宴會廳・創意頒獎');door(p,ball.id+'-D',ball.id,36.5,12,1.5,0,'H-MAIN');ball.容量=36;ball.備註='創意大賽頒獎：36 席，東側舞台，兩條 2m 橫向走道';
  furnishing(p,ball,'HT-1F-STAGE','舞台',22,2,8,4,'創意大賽頒獎舞台');
  for(let r=0;r<3;r++)for(let c=0;c<12;c++)furnishing(p,ball,`HT-1F-A${pad(r*12+c+1)}`,'觀眾座位',2+c*1.5,0.5+r*2.5,0.5,0.5,`A${pad(r*12+c+1)}`,{編號:`A${pad(r*12+c+1)}`});
  hall(p,'HT-1F-AISLE-1',17,13,20,2,'東西','宴會廳席間走道・2m').所屬=ball.id;
  hall(p,'HT-1F-AISLE-2',17,15.5,20,2,'東西','宴會廳席間走道・2m').所屬=ball.id;
  hall(p,'HT-1F-AISLE-3',36.5,12,1.5,8,'南北','舞台前通道・1.5m').所屬=ball.id;
 }else{
  let index=0;
  const specs=[...Array.from({length:8},(_,i)=>[i*6,12,6,8]),...Array.from({length:4},(_,i)=>[8+i*8,0,8,8])];
  for(const [x,y,w,d] of specs){const rn=String(n*100+(++index)),type=index<=4?'單人房':index<=8?'雙人房':'長住打工房';const r=room(p,`HT-${n}F-R${rn}`,x,y,w,d,`${rn} ${type}`);r.房號=rn;r.房型=type;r.備註=`${type}；${type==='長住打工房'?'附簡易流理台、工作桌與洗衣位':'附私人衛浴'}；門前保留通路`;attach(p,r,y===0?'北':'南');
   const bath=furnishing(p,r,`HT-${rn}-BATH`,'衛浴',w-2.5,3,2.5,3,'私人衛浴');bath.面積=7.5;
   furnishing(p,r,`HT-${rn}-BED`,'床',0.5,3, type==='雙人房'?2:1.5,2,type==='雙人房'?'雙人床':'單人床');
   furnishing(p,r,`HT-${rn}-DESK`,'工作桌',0.5,5.5,2,1,'客房工作桌');
   if(type==='長住打工房')furnishing(p,r,`HT-${rn}-PANTRY`,'流理台',4,0.5,3,1,'長住流理台與洗衣位');
  }
 }return p;}
function site(){const p=plan('餘裕之境｜園區總平面',280,180,16,'基地','園區','北側雙線抵達與日間整備，南側庭院總部、三層飯店與獨立宿舍；所有尺寸為公尺。');
 p.設計='原創「留白雙翼」低層庭院園區；總部 4F＋RF、飯店 3F、宿舍 3F。';
 add(p,'SITE-TRACK-MAIN','軌道',0,152,280,3,'列車進站軌道',{備註:'西端進站，東端接整備支線；軌道走廊寬 3m'});
 add(p,'SITE-SHED','車庫棚',14,166,200,12,'白天停車車庫棚',{面積:2400,備註:'200m 棚長，可停 188m 全編組；兩端各留 6m'});
 add(p,'SITE-TRACK-SHED','軌道',14,170.5,200,3,'棚內整備軌道');
 add(p,'SITE-TURNOUT','軌道',214,153.5,0,0,'東端整備轉線',{點:[[214,153.5],[238,153.5],[260,172],[214,172]],備註:'線形示意，轉轍與曲線半徑留待軌道工程深化'});
 add(p,'SITE-PLATFORM','月台',14,142,200,8,'訪客下車月台・200m',{面積:1600,淨寬:8,備註:'列車 9×20＋8×1＝188m；月台長 200m，兩端各留 6m'});
 add(p,'SITE-SAFE','安全線',14,149,200,0,'月台安全線・距北緣 1m');
 for(let i=0;i<9;i++){add(p,`SITE-BERTH-C${i+1}`,'停靠定位',20+i*21,152,20,3,`C${i+1}`,{車序:i+1,備註:'進站停靠投影，不是第二列車'});if(i<8)add(p,`SITE-BERTH-G${i+1}`,'連通定位',40+i*21,153,1,1,`G${i+1}`);}
 const hq=add(p,'SITE-HQ','建築',44,58,64,40,'公司總部・4F＋RF',{面積:2272,輪廓:hqParts,對應圖:'yuyu-hq-floor-1f',備註:'三段實際輪廓；外包矩形內北側 16×18m 為庭院，並非樓板'});
 add(p,'SITE-HOTEL','建築',142,72,48,20,'飯店・3F',{面積:960,對應圖:'yuyu-hotel-floor-1f'});
 add(p,'SITE-DORM-E','建築',206,72,48,20,'員工宿舍・3F',{面積:960});add(p,'SITE-DORM-P','建築',206,42,48,20,'打工者宿舍・3F',{面積:960});
 add(p,'SITE-COURT-IN','庭院',68,80,16,18,'總部留白庭院',{面積:288});add(p,'SITE-GARDEN','庭院',114,52,20,46,'雨水花園',{面積:920});add(p,'SITE-COURT-DORM','庭院',206,64,48,6,'宿舍共享庭院',{面積:288});
 hall(p,'SITE-WALK-HQ-N',72,114,6,28,'南北','月台至公司大門步道');hall(p,'SITE-WALK-HQ-C',74,76,4,40,'南北','中庭接待步道');
 hall(p,'SITE-HQ-HALL',44,76,64,4,'東西','總部一樓主廊投影');add(p,'SITE-HQ-LOBBY','大廳投影',52,58,12,18,'接待大廳投影',{來源:'HQ-1F-S1'});
 add(p,'SITE-HQ-GATE','出入口',72,116,6,0,'公司大門',{淨寬:6});
 hall(p,'SITE-WALK-HT-N',162,102,4,40,'南北','飯店月台步道');hall(p,'SITE-WALK-HT-X',134,102,32,4,'東西','飯店北庭步道');hall(p,'SITE-WALK-HT-W',134,64,4,42,'南北','飯店西側步道');hall(p,'SITE-WALK-HT-S',134,64,26,4,'東西','飯店南側步道');hall(p,'SITE-WALK-HT-IN',156,64,4,8,'南北','飯店入口步道');
 add(p,'SITE-HT-LOBBY','大廳投影',150,72,16,8,'飯店大廳投影',{來源:'HT-1F-LOBBY'});add(p,'SITE-HT-ENTRY','出入口',156,72,4,0,'飯店入口',{淨寬:4});
 add(p,'SITE-DRIVE','車道',8,8,264,8,'園區服務車道',{淨寬:8});add(p,'SITE-ACCESS-W','出入口',8,8,0,8,'西側園區出入口',{淨寬:8});add(p,'SITE-ACCESS-E','出入口',272,8,0,8,'東側服務出入口',{淨寬:8});
 add(p,'SITE-ROUTE-HQ','路線',58,72,0,0,'訪客：月台 → 大門 → 接待大廳',{點:[[74,146],[74,117],[76,117],[76,78],[58,78],[58,72]],淨寬:2,經過:['SITE-PLATFORM','SITE-HQ-GATE','SITE-HQ-LOBBY']});
 add(p,'SITE-ROUTE-HT','路線',136,66,0,0,'住宿：月台 → 飯店大廳',{點:[[164,146],[164,104],[136,104],[136,66],[158,66],[158,76]],淨寬:2,經過:['SITE-PLATFORM','SITE-HT-ENTRY','SITE-HT-LOBBY']});
 return p;}
export function designAll(){mkdirSync(root,{recursive:true});const ps=[site(),...[1,2,3,4].map(hqFloor),hqRoof(),...[1,2,3].map(hotelFloor)];for(let i=0;i<files.length;i++){
 const p=ps[i],aliases=Object.fromEntries(p.物件.filter(o=>/^H-(MAIN|W|E)$/.test(o.id)).map(o=>[o.id,`${p.建築==='總部'?'HQ':'HT'}-${p.樓層}-${o.id}`]));
 for(const o of p.物件){o.id=aliases[o.id]||o.id;if(o.連接)o.連接=aliases[o.連接]||o.連接;}
 writeFileSync(path.join(root,files[i]+'.json'),JSON.stringify(p,null,2)+'\n');console.log(`${files[i]}.json | 物件數 ${p.物件.length}`);}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))designAll();
