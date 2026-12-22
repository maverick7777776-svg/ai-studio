// S1 D01 / a serial, local work-order journal. All fields are sandbox measurements.
R[13].items.slice(0,5).forEach((v,i)=>{v.act=DATA.d01.workstations['13'].acts[i];v.field='z13.batch.'+v.k})
R[13].name="製程調度室";R[13].purpose="工單分派與遠端機時調度";R[13].fault="共享帶占用時暫停排機"
const D1=DATA.d01, OP=D1.process, QC=D1.checks, Z1=D1.workstations, EP=D1.episodes, FORM=D1.profiles
const stages=Object.keys(OP), cards1=Object.keys(QC), batchKeys=Object.keys(EP)
const portName=t=>t.slice(0,2)+'-'+t.slice(2), resource=t=>R[+t.slice(0,2)].items.find(v=>v.k===t.slice(2)), roomCode=t=>t.slice(0,2), unitCode=t=>t.slice(2)
const who1=t=>{const h=+roomCode(t),role=resource(t).role,a=cast.find(x=>x.home===h&&x.role===role)||cast[2*h-(+unitCode(t)%2)];return a.name+' · '+a.role}
const axis=e=>'AX-'+fmt(+e), ofEp=e=>stages.filter(k=>OP[k].e===+e&&!k.startsWith('AX-')),codesAt=t=>stages.filter(k=>OP[k].t===t),cardsAt=t=>cards1.filter(k=>QC[k].t===t)
const numSpecs={
 B:[['規格相符',0,1],['校驗有效',0,1],['無故障',0,1]],K:[['可用數',0,100000],['本次需求',1,100000]],
 Y:[['樣本數',1,100000],['合格比例',0,1]],T:[['讀值',0,1e4],['基準',.000001,1e4]],
 C:[['並行機數',1,64],['時窗 min',1,1440],['節拍 min',1,240]],J:[['同版良晶',0,1e5]],
 R:[['運算盤',0,18],['交換盤',0,9]],H:[['起始組數',1,1e4],['單層良率',0,1],['層數',8,12]],
 N:[['通道數',1,512],['單道 Gb/s',1,800],['利用率',0,1]],
 D:[['在排件數',0,1e4],['新增件數',1,1e3],['件 / 小時',1,1000]],U:[['固定費',0,1e8],['工作量',1,1e8],['變動費',0,1000]],
 W:[['流量 kg/s',0,20],['溫升 K',0,30]],P:[['額定 kW',0,1e5],['可用比',0,1],['佔用 kW',0,1e5]],
 F:[['補水 L/h',0,1e5],['回收 L/h',0,1e5]],V:[['端電壓 V',0,1000],['電流 A',0,1e4]],
 E:[['電量 kWh',0,100],['效率',0,1],['負載 kW',1,1000]],Q:[['等候人數',0,1000],['窗口',1,10],['每次 min',1,60]],
 M:[['開',.000001,1e9],['高',.000001,1e9],['低',.000001,1e9],['收',.000001,1e9],['量 · 原表',0,1e12]],G:[['需簽工序',1,200],['有效簽章',0,200]],X:[['代碼',0,1],['分工',0,1],['出處',0,1]]
}
const isWhole=(f,i)=>'BKJRGX'.includes(f)||['Y0','C0','H0','H2','N0','D0','D1','Q0','Q1','M4'].includes(f+i)
const dround=x=>Math.round((x+Number.EPSILON)*1e8)/1e8
function calculate(f,arr){
 const spec=numSpecs[f];if(!spec||!Array.isArray(arr)||spec.length!==arr.length)return {error:'輸入欄位數不符'}
 for(let [i,[lab,min,max]] of spec.entries()){
 let x=arr[i];if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max||isWhole(f,i)&&!Number.isInteger(x)||f==='H'&&i===2&&![8,12].includes(x))return {error:lab+' 請填 '+(f==='H'&&i===2?'8 或 12':min+' 至 '+max+(isWhole(f,i)?' 的整數':''))}
 }
 const [a,b,c,d]=arr,fl=Math.floor,ce=Math.ceil
 if(f==='G'&&b>a)return {error:'有效簽章不可多於工序數'}
 const [raw,pass,u]=({
 B:()=>[a*b*c,v=>v===1,'許可'],K:()=>[a-b,v=>v>=0,'餘量'],Y:()=>[fl(dround(a*b)),v=>v>=a*.9,'良品'],T:()=>[100*Math.abs(a-b)/b,v=>v<=2,'% 偏差'],
 C:()=>[a*fl(b/c),v=>v>=40,'件'],J:()=>[fl(a/2),v=>v>=36,'組 · 餘晶 '+a%2],
 R:()=>[Math.min(fl(a/18),fl(b/9)),v=>v===1,'櫃 · '+2*a+' CPU / '+4*a+' GPU'],
 H:()=>[fl(a*b**c),v=>v>=.8*a,'組預估'],N:()=>[a*b*c,v=>v>=300,'Gb/s'],D:()=>[ce((a+b)/c),v=>v<=8,'小時'],
 U:()=>[a/b+c,v=>v<=10,'點 / 單位'],W:()=>[4.18*a*b,v=>v>=100,'kW'],P:()=>[a*b-c,v=>v>=100,'kW'],
 F:()=>[a-b,v=>v>=0&&v<=50,'L/h'],V:()=>[a*b/1000,v=>v<=5,'kW'],E:()=>[3600*a*b/c,v=>v>=60,'秒'],Q:()=>[ce(a/b)*c,v=>v<=15,'分鐘'],
 M:()=>[+(c<=Math.min(a,d)&&Math.max(a,d)<=b),v=>v===1,'行情格式'],G:()=>[a-b,v=>v===0,'筆未簽'],X:()=>[a+b+c,v=>v===3,'/ 3 核對']
 })[f]();const val=dround(raw);return {val,ok:pass(val),u}
}
function mkLot(i){return {id:'SB-'+String(i).padStart(3,'0'),seq:0,records:{},log:[],draft:{},faults:{},services:{},receipt:'',grant:0,queue:[],slot:'A',want:100}}
function initD(){
 if(!S.d01)S.d01={schema:1,i:0,lots:[mkLot(1)],evidence:{},qlog:[],paid:{},jobs:[]}
 return S.d01
}
function lot(){let v=initD();return v.lots[v.i]}
function live(k,b=lot()){return b.records[k]?.state==='已放行'}
function done1(b=lot()){return stages.filter(k=>live(k,b)).length}
function checkCount(){return cards1.filter(k=>initD().evidence[k]?.ok).length}
function checksFor(k,b=lot()){return k.startsWith('AX-')?ofEp(OP[k].e):OP[k].pre}
function ready1(k,b=lot()){return checksFor(k,b).every(x=>live(x,b))}
function invalidSet(k,b=lot()){
 let set=new Set(),q=[k]
 while(q.length){let n=q.pop();if(set.has(n))continue;set.add(n);q.push(...OP[n].out)}
 return [...set]
}
function stationLock(t){
 const v=resource(t),a=+roomCode(t)
 if(S.fault[a])return R[a].name+' 故障，至設備卡覆核復歸'
 const k=[v.k,...(v.over||[])].find(id=>S.locks[roomCode(t)+'-'+id])
 return k?'檢修鎖 '+roomCode(t)+'-'+k:''
}
function blocked(k,b=lot()){
 let o=OP[k];return stationLock(o.t)||heldBy(k,b)||b.faults[k]||(!ready1(k,b)?'待 '+checksFor(k,b).filter(x=>!live(x,b)).join('、'):'')
}
function gen(k,b=lot()){
 let o=OP[k],p=o.f
 if(p==='G'){let a=ofEp(o.e);return [a.length,a.filter(x=>live(x,b)).length]}
 return FORM[p][3].split(',').map(Number)
}
function next1(b=lot()){
 return stages.find(k=>!live(k,b)&&!blocked(k,b))||stages.find(k=>!live(k,b))
}
function serial(b){return b.id+'-'+String(++b.seq).padStart(4,'0')}
function addEvent(b,k,o,state,v,extra={}){
 let n={id:serial(b),node:k,lot:b.id,rev:(b.records[k]?.rev||0)+1,state,station:portName(o.t),actor:who1(o.t),when:new Date().toISOString(),day:S.day,time:timeString(),...v,...extra}
 b.records[k]=n;b.log.push(n);return n
}
function revoke1(k,why,b=lot()){
 const hits=invalidSet(k,b).filter(x=>live(x,b))
 for(let x of hits){let p=b.records[x];addEvent(b,x,OP[x],'過期',{reason:k+' · '+why,prior:p.id,val:p.val,u:p.u});delete b.draft[x]}
 if(hits.includes('AX-13'))b.receipt=''
 if(hits.includes('AX-12'))b.grant=0
 return hits
}
function slotLeft(b=lot()){return 120-initD().lots.filter(x=>x!==b&&x.slot===b.slot).reduce((s,x)=>s+x.grant,0)}
function metrics1(b=lot()){
 function min(f){let a=stages.filter(k=>OP[k].f===f&&live(k,b)).map(k=>b.records[k].val);return a.length?Math.min(...a):null}
 let v={power:b.grant||null,heat:min('W'),link:min('N'),backup:min('E'),racks:min('R')}
 v.count=Math.min(v.racks||0,Math.floor(v.power/100),Math.floor(v.heat/100),Math.floor(v.link/300),Math.floor(v.backup/60))
 return v
}
let stationRev=0
function updateD(msg){
 stationRev++;if(loaded){syncStation();updateHud();glance=0}
 if(!save())note('本機容量不足，請在設定匯出存檔')
 else if(msg)note(msg)
}
function lockFault(k,on=true){
 let b=lot(),o=OP[k];if(on){b.faults[k]=o.bad;dequeue(k,b);let count=revoke1(k,o.bad).length;b.log.push({id:serial(b),node:k,state:'故障',when:new Date().toISOString(),reason:o.bad});updateD('停機，'+count+' 筆簽章已過期')}
 else{delete b.faults[k];b.log.push({id:serial(b),node:k,state:'復歸待重驗',when:new Date().toISOString()});updateD('已復歸，仍需重新量測')}
}
function register1(k,arr,review=false,eventId='',source='工位讀值'){
 let b=lot(),o=OP[k],last=b.records[k]
 if(!o||+roomCode(o.t)!==z.id)return {error:'請先到指定區域'}
 if(eventId){let prev=b.log.find(x=>x.eventId===eventId);if(prev)return prev}
 let why=blocked(k,b);if(why)return {error:why}
 if(o.f==='G')arr=gen(k,b)
 let x=calculate(o.f,arr);if(x.error)return x
 if(last?.state==='已放行'&&JSON.stringify(last.input)===JSON.stringify(arr)){dequeue(k,b);delete b.draft[k];save();return last}
 if(x.ok&&!review)return {error:'請由第二席覆核'}
 if(k==='AB-03'&&b.shop?.['08']?.valid===false)return {error:'08-01 材料錯配，請回工作室掃入 ABF 批次'}
 const pack=o.f==='G'?contract(k,b):null
 if(pack?.err)return {error:pack.err}
 if(k==='AX-12'&&slotLeft(b)<b.want){
  if(!initD().jobs.includes(b.id))initD().jobs.push(b.id)
  updateD('容量不足，已進入等候列');return {error:'饋線餘 '+slotLeft(b)+' kW，需 '+b.want+' kW。換槽或釋回前單。'}
 }
 if(k==='AX-12'&&initD().jobs.find(id=>initD().lots.some(j=>j.id===id&&j.slot===b.slot))&&initD().jobs.find(id=>initD().lots.some(j=>j.id===id&&j.slot===b.slot))!==b.id)return {error:'前單候位中，請先處理或取消'}
 if(k==='AX-13'&&metrics1(b).count<1)return {error:'電力、散熱、頻寬、備援或枚舉未達整櫃要求'}
 if(live(k,b))revoke1(k,'重測',b)
 dequeue(k,b)
 let record=addEvent(b,k,o,x.ok?'已放行':'隔離',{...x,lock:padCodes(o.t),input:arr.slice(),source,reason:x.ok?'':o.bad,upstream:Object.fromEntries(checksFor(k,b).map(i=>[i,b.records[i].id])),reviewer:x.ok?cast.find(p=>p.home===z.id&&p.id&&p.role!==resource(o.t).role)?.name||'第二席':'',eventId:eventId||undefined})
 if(pack)record.transfer=pack.payload
 record.path='sun.s1/'+b.id+'/'+k+'/'+record.rev
 if(x.ok){
  if(k==='AX-12'){b.grant=b.want;initD().jobs=initD().jobs.filter(id=>id!==b.id)}
  if(k==='AX-13'){b.receipt=record.id;record.dispatch=metrics1(b)}
  if(!initD().paid[k]){initD().paid[k]=true;S.xp+=o.f==='G'?12:5}
  if(S.extra.talked)S.season=2
  delete b.draft[k]
 }else b.draft[k]=arr.slice()
 S.ops[portName(o.t)]=1+(S.ops[portName(o.t)]||0)
 cycleTime(2);updateD();return record
}
function cardReview(k,code,role,ref){
 let a=QC[k],d=initD()
 if(!a||+roomCode(a.t)!==z.id)return {error:'請定位查核工位'}
 let why=stationLock(a.t);if(why)return {error:why}
 let inputs=[+(String(code).trim()===a.n.split(' ').at(-1)),+(role===a.work),+(ref===(a.es.join('、')||'月報增補'))],x=calculate('X',inputs)
 let rec={...x,k,rev:(d.evidence[k]?.rev||0)+1,inputs,code,role,ref,aim:a.aim,station:portName(a.t),when:new Date().toISOString(),actor:who1(a.t)}
 d.evidence[k]=rec;d.qlog.push(rec)
 if(x.ok&&!d.paid[k]){d.paid[k]=true;S.xp+=3}
 updateD();return rec
}
function newLot(){
 const d=initD();if(d.lots.length>=12)return note('本存檔最多 12 張工單，請先匯出備份')
 d.lots.push(mkLot(d.lots.length+1));d.i=d.lots.length-1;updateD();controlRoom()
}
function dValid(x){
 if(x===undefined)return true
 return x?.schema===1&&Array.isArray(x.lots)&&x.lots.length>0&&x.lots.length<=12&&Number.isInteger(x.i)&&!!x.lots[x.i]&&x.lots.every(b=>b&&b.records&&b.draft&&b.faults&&b.services&&b.id&&Array.isArray(b.log)&&Object.keys(b.records).every(k=>!!DATA.d01.process[k]&&typeof b.records[k]?.state==='string'))&&x.evidence&&x.paid&&Array.isArray(x.qlog)&&Array.isArray(x.jobs)&&(!x.waiters||Array.isArray(x.waiters)&&x.waiters.every(q=>q&&DATA.d01.process[q.key]&&Array.isArray(q.pads)&&x.lots.some(b=>q.id===b.id)))
}

// Immutable per-gate transfers. Numbers below are sandbox BOMs, not supplier capacities.
function contract(k,b=lot()){
 const e=OP[k].e, r=b.records, v=x=>r[x]?.val??0, a=(x,n=0)=>r[x]?.input?.[n]??0
 const low=(f,ep=e)=>Math.min(...ofEp(ep).filter(x=>OP[x].f===f).map(v))
 const id=b.id+'/'+k+'/v'+((r[k]?.rev||0)+1)
 const prior=n=>r[axis(n)]?.transfer||{}
 const tag1=n=>b.id+'-'+n, rev=n=>r[n]?.id, shortage=(x,n,t)=>x<n?'短缺 '+(n-x)+' '+t+'，請重測對應上游':''
 let payload={},err=''
 switch(e){
 case 1:payload={rackSerial:tag1('RK'),trayMask:'1'.repeat(a('RK-07')),switchMask:'1'.repeat(a('RK-07',1)),packages:prior(5).packageId,fabric:prior(7).fabricRev};break
 case 2:payload={maskRev:rev('IC-02'),goodPairs:v('IC-07'),reservedPair:tag1('PAIR-01')};break
 case 3:payload={probeRev:rev('ZTS-04'),goodDies:v('ZTS-05'),dieRange:tag1('D1')+'..D'+v('ZTS-05')};err=shortage(payload.goodDies,12,'顆裸晶 · ZTS-05');break
 case 4:payload={stackId:id,testedGood:v('ME-08'),forecastOnly:v('ME-05'),probeRev:prior(3).probeRev,allocatedLayers:a('ME-05',2)};err=shortage(payload.testedGood,8,'組堆疊 · ME-08')||shortage(prior(3).goodDies,payload.allocatedLayers,'顆裸晶');break
 case 5:payload={packageId:id,testedPackages:v('CO-08'),bomQty:72,stackId:prior(4).stackId,substrate:prior(6).substrateLot,pair:prior(2).reservedPair};err=shortage(payload.testedPackages,72,'件封裝 · CO-08');break
 case 6:payload={substrateLot:id,panelCount:Math.min(a('AB-08'),v('AB-07')),bomRev:tag1('BOM1')};err=shortage(payload.panelCount,72,'片載板 · AB-07 / AB-08');break
 case 7:payload={fabricRev:id,payloadGbps:low('N'),test:rev('NW-08')};break
 case 8:payload={specRev:id,units:a('AS-02',1),targetHours:v('AS-08'),costs:['AS-02','AS-03','AS-04'].map(v)};if(['AS-03','AS-04'].some(x=>a(x,1)!==payload.units))err='AS-02、03、04 工作量須相同才可比價';break
 case 9:payload={loopId:id,removedKW:low('W'),leak:a('LC-02',2)!==1};if(payload.leak)err='快接頭漏液，停機';break
 case 10:payload={coolingRev:id,rejectKW:Math.min(low('W'),prior(9).removedKW),loop:prior(9).loopId,flush:rev('LC-04')};break
 case 11:payload={busId:id,usableKW:Math.min(low('P'),prior(12).grantKW),reserveSec:v('PS-05'),feeder:prior(12).feeder};if(payload.usableKW<100)err='整櫃供電不足';break
 case 12:payload={feeder:tag1('FEED'),slot:b.slot,grantKW:b.want,availableKW:Math.min(low('P'),slotLeft(b))};break
 case 13:payload={receipt:b.id+'-'+String(b.seq+1).padStart(4,'0'),lot:b.id,revisions:Object.fromEntries(stages.filter(i=>i!==k).map(i=>[i,rev(i)])),rackSerial:prior(1).rackSerial,destination:'01-05'};if(stages.some(i=>i!==k&&!live(i,b)))err='仍有未結站，交付中止';break
 case 14:payload={asset:prior(1).rackSerial,firmwareRev:rev('CP-04'),enumerated:v('CP-06'),clock:rev('CP-03'),heartbeat:rev('CP-07')};if(a('CP-06')!==a('RK-07')||a('CP-06',1)!==a('RK-07',1))err='盤位與出貨不符';break
 }
 return {payload,err}
}
function completedP1(k){return OP[k]?live(k):QC[k]?initD().evidence[k]?.ok:S.done[k]}


function padCodes(t){let r=resource(t);return [r.k,...r.over||[]].map(i=>roomCode(t)+'-'+i).sort()}
function padQueue(){return initD().waiters??=[]}
function heldBy(k,b=lot()){
 let p=padCodes(OP[k].t)
 for(let q of padQueue()){
  if(q.id===b.id&&q.key===k)break
  if(q.pads.some(x=>p.includes(x)))return q.id+' '+q.key+' 在前，請先處理或退排'
 }
 return ''
}
function dequeue(k,b=lot()){initD().waiters=padQueue().filter(q=>q.id!==b.id||q.key!==k)}
function waitForPad(k){
 let b=lot(),o=OP[k]
 if(!padQueue().some(q=>q.id===b.id&&q.key===k)){
  padQueue().push({id:b.id,key:k,pads:padCodes(o.t),when:new Date().toISOString()})
  b.log.push({id:serial(b),node:k,state:'候位',when:new Date().toISOString()})
 }
 updateD();openProcess(k)
}
function queuePanel(){
 return padQueue().length?h2('操作帶候位')+padQueue().map((q,i)=>tile((i+1)+' · '+q.id+' '+q.key,q.pads.join('、'),()=>{let d=initD();d.i=d.lots.findIndex(x=>x.id===q.id);updateD();openProcess(q.key)})).join(''):''
}
function revalidateD(){
 const d=initD()
 for(let b of d.lots){
 for(let k of stages.filter(k=>live(k,b))){
 const r=b.records[k]
 if(!r?.input||!calculate(OP[k].f,r.input).ok||checksFor(k,b).some(x=>!live(x,b)||b.records[x].id!==r.upstream?.[x]))revoke1(k,'重載版次不合',b)
 }
 if(!live('AX-12',b))b.grant=0
 if(!live('AX-13',b))b.receipt=''
 }
}

