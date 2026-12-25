// 原本大樓接進園區場景（2026-12-24）：27 區為園區內實體區，與其他區同一套導覽/場景。
// 以 01 中央主樓的樓面幾何為底（單棟大廳精神），工位內容原創、標明園區模型；
// 舊 office3d 全屏版保留為次要備援（載入較慢），不再是主要入口。
(function(){
 const base=DATA.rooms[1],r=JSON.parse(JSON.stringify(base))
 Object.assign(r,{id:27,no:'27',name:'原本大樓',shape:'單棟大廳・樓層主題工位',spot:'園區中心・原本大樓',
  offset:[-8,14],tint:'#8a5a2b',light:'3000',actors:['大廳迎賓員','樓層導覽員'],
  purpose:'原本虛擬大樓的大廳迎賓與各樓層主題工位，已接進園區同一場景',
  io:['來訪人數與想去的樓層','通行號與樓層主題工位','舊版全屏大樓載入較慢，僅作備援直開'],
  fault:'訪客同時抵達時先在迎賓櫃台分流，再依樓層主題工位引導。',
  info:'大廳迎賓在南側，樓層主題工位沿大廳兩翼排開，點標籤即可操作。',
  link:'各樓層主題工位可直接前往對應園區分館（02 樂房、03 金融、04 書庫、06 會議、07 生活、08 創作）',
  adj:'南門回園區廣場；底部「原本大樓」直接進本區，舊版直開為次要備援（載入較慢）。'})
 const main=[
  ['01','大廳迎賓櫃台','大廳迎賓員','登記來訪人數、領取通行號'],
  ['02','樓層導覽牆','樓層導覽員','查看各樓層主題並直接前往分館'],
  ['03','2F 樂房主題工位','樓層導覽員','設定練習拍速，換算每小節秒數'],
  ['04','3F 書庫主題工位','樓層導覽員','登記歸架書目與層位查驗'],
  ['05','5F 量價研究工位','大廳迎賓員','核對研究筆數（園區模型，非即時行情）'],
  ['06','健身樓層工位','大廳迎賓員','排訓練分鐘與強度（園區模型估算）'],
  ['07','會議樓層工位','樓層導覽員','排議程分鐘與與會人數'],
  ['08','創作樓層工位','樓層導覽員','挑主色色相並預覽'],
  ['09','治理派工工位','大廳迎賓員','登記待核證據與雙人覆核']]
 // 01 底圖只有 01–08，補 09 治理派工工位實體（克隆報到桌幾何、放在大廳南側空位）
 if(!r.items.some(t=>t.k==='09')){let src=r.items.find(t=>t.k==='N05'),desk=JSON.parse(JSON.stringify(src));Object.assign(desk,{k:'09',x:6.8,y:2.2,op:[6.8,1.2],pad:[6.4,0.8,7.2,1.6],over:[]});r.items.splice(8,0,desk)}
 for(let t of r.items){
  let m=main.find(x=>x[0]===t.k)
  if(m){t.n=m[1];t.role=m[2];t.act=m[3];t.field='z27.'+t.k}
  else{t.role=t.role==='接待秘書'?'大廳迎賓員':'樓層導覽員';t.field='z27.'+t.k}
 }
 DATA.rooms[27]=r
})()
// 各工位真面板：滑桿即時計算（原創園區模型、未查證，不當正式依據）＋記錄＋前往對應分館
const ORIG={
 '01':{go:0,goName:'回園區廣場',fields:[['guests','來訪人數',1,12,'人',3],['wait','預估等候',0,30,'分',5]],
  calc:v=>({out:'通行號 A-'+String(v.guests*7+v.wait).padStart(3,'0')+' · '+v.guests+' 人',ok:v.wait<=15,msg:v.wait>15?'等候偏久，先到等候弧椅休息再叫號':'可直接由迎賓櫃台引導入廳'})},
 '02':{go:1,goName:'前往 01 中央主樓',fields:[['floor','想去樓層',1,9,'F',3]],
  calc:v=>({out:v.floor+'F 主題：'+['接待大廳','樂房','書庫','研究治理','量價研究','創作','影像','製程調度','決策會議'][v.floor-1],ok:true,msg:'可用下方按鈕直接前往對應分館，或在導覽牆選樓層'})},
 '03':{go:2,goName:'前往 02 主樓音樂室',fields:[['bpm','練習拍速',60,140,'BPM',90]],
  calc:v=>({out:'每小節（4 拍）約 '+(240/v.bpm).toFixed(2)+' 秒',ok:v.bpm<=120,msg:v.bpm>120?'拍速偏快，新手先降速練穩':'拍速適中，可進樂房練習'})},
 '04':{go:4,goName:'前往 04 圖書館',fields:[['books','歸架書目',1,20,'件',6]],
  calc:v=>({out:'需層位查驗 '+v.books+' 格',ok:v.books<=12,msg:v.books>12?'件數多，分兩批歸架避免錯層':'一批歸架即可，記得逐件核對層位'})},
 '05':{go:3,goName:'前往 03 金融街（真日 K）',fields:[['notes','核對筆數',1,20,'筆',8]],
  calc:v=>({out:'對照欄位 '+(v.notes*6)+' 格（園區模型）',ok:true,msg:'此為流程模型、非即時行情；真日 K 請進 03 金融街'})},
 '06':{go:7,goName:'前往 07 濱水住宅（生活區）',fields:[['mins','訓練分鐘',5,90,'分',30],['level','強度',1,10,'級',5]],
  calc:v=>({out:'模型估算消耗約 '+Math.round(v.mins*v.level*1.4)+' 大卡（未查證）',ok:v.level<=8,msg:v.level>8?'強度偏高，注意休息與補水':'強度適中，園區尚無獨立健身房、生活區在 07'})},
 '07':{go:6,goName:'前往 06 策略會議所',fields:[['agenda','議程',5,60,'分',30],['people','與會人數',2,12,'人',5]],
  calc:v=>({out:'散會時間約 '+Math.ceil(v.agenda*(1+v.people*.04))+' 分鐘後（模型）',ok:v.agenda>=v.people*3,msg:v.agenda<v.people*3?'議程太緊，每人發言時間不足':'議程長度足夠，可進會議所開會'})},
 '08':{go:8,goName:'前往 08 設計工作室',fields:[['hue','主色色相',0,359,'°',183]],
  calc:v=>({out:'主色 hsl('+v.hue+' 55% 47%)',ok:true,msg:'已記錄色相，可進設計工作室打樣'})},
 '09':{go:5,goName:'前往 05 研究辦公樓',fields:[['evidence','待核證據',1,18,'張',6]],
  calc:v=>({out:'雙人覆核需 '+(v.evidence*2)+' 次',ok:v.evidence<=10,msg:v.evidence>10?'證據量大，先分批覆核再派工':'可一批覆核後派工'})}}
function originalStation(t){
 let spec=ORIG[t.k];if(!spec)return details(t)
 S.extra.original=S.extra.original||{}
 let saved=S.extra.original[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=Object.keys(ORIG).map(k=>{let r=S.extra.original[k];return r?.result?tile(k+' '+z.items.find(x=>x.k===k).n,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day,()=>originalStation(z.items.find(x=>x.k===k))):''}).join('')
 show('27 原本大樓 / '+t.k+' · 園區模型',t.n,para(t.act+'。調整輸入即時改變輸出；數值為原創園區模型、未查證，不當正式依據。')+(crew?small('當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose):'')+spec.fields.map(([k,label,min,max,unit])=>'<label>'+label+'　<span id="ov-'+k+'"></span><input id="oi-'+k+'" type="range" min="'+min+'" max="'+max+'" step="any" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')+'<div id="origOut" class="flag" role="status"></div>'+row(btn('記錄並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('oi-'+k).value)
   let r=spec.calc(vals);S.extra.original[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra['data27-'+t.k]={n:(S.extra['data27-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('27-'+t.k+' '+t.n+'：'+r.out);save();tone();updateHud();originalStation(t)
 },'on'),btn(spec.goName,()=>enter(spec.go)),btn('樓層導覽',()=>originalStation(z.items[1])),btn('回工位清單',()=>worklist(1)))+(hist?h2('本樓已記錄工位')+hist:''))
 const upd=()=>{spec.fields.forEach(([k,,,,unit])=>{vals[k]=+$('oi-'+k).value;$('ov-'+k).textContent=vals[k]+' '+unit});let r=spec.calc(vals);$('origOut').textContent=r.out+' — '+r.msg;if(t.k==='08')$('origOut').style.borderLeft='40px solid hsl('+vals.hue+' 55% 47%)'}
 spec.fields.forEach(([k])=>$('oi-'+k).oninput=upd);upd()
}
// 底部快捷列：主按鈕直接進 27 區；舊 office3d 全屏版降為次要備援並標明載入較慢
(function(){
 let tries=0
 const timer=setInterval(()=>{
  let b=document.getElementById('btnOffice')
  if(!b){if(++tries>80)clearInterval(timer);return}
  clearInterval(timer)
  if(b.dataset.orig27)return;b.dataset.orig27='1'
  let legacy=b.onclick
  b.onclick=()=>{hide();enter(27)}
  let sub=document.createElement('button');sub.className='sub';sub.id='btnOfficeLegacy'
  sub.textContent='舊版直開（載入較慢）';sub.onclick=legacy
  b.after(sub)
  window.__originalBuilding={open:()=>{hide();enter(27)},legacy:()=>legacy&&legacy()}
 },150)
})()
