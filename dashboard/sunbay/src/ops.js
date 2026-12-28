let atlasFilter=1,flowFilter=0,flowPhase=0,chainTerm='',srch='',stockRef='',goalLabel='',chosenN
function atlas(f=atlasFilter){
 if(typeof f!=='number')f=atlasFilter;atlasFilter=f
 show('SUNBAY   /   27 + 1','園區導覽',row(btn('戶外廣場',()=>enter(0),'on'),...[0,1,2].map((v)=>btn(['全部','第一季','第二季'][v],()=>atlas(v),f===v?'on':'')),btn('樓層索引',floors))+small('全區開放參觀。'+(S.season===2?'第二季生產已解鎖。':'完成一筆第一季交件，與一位同事交談後解鎖第二季生產。'))+'<div class="cards">'+R.slice(1).filter(r=>!f||r.s===f).map(r=>tile(r.no+'　'+r.name+' · S'+r.s,r.shape+'　'+(S.visits[r.id]?'已到訪':'探索'),()=>enter(r.id),z===r?'on':'')).join('')+'</div>',true)
}
function floors(){
 let a=[['RF','景觀層',0],['9F','決策會議',6],['8F','製程調度',13],['7F','影像',10],['6F','創作',8],['5F','量價研究',3],['4F','研究治理',5],['3F','書庫',4],['2F','樂房',2],['1F','接待',1],['B1','物流',11],['B2','機房',12],['27','原本大樓',27]]
 show('01   /   樓層與分館','主樓樓層索引',para('依職能轉往 R02 分館。RF 開啟園區鳥瞰。')+'<div class="cards">'+a.map(([f,n,i])=>tile(f+'　'+n,R[i].name,()=>enter(i,null,i?'view':'bird'))).join('')+'</div>',true)
}
function exits(){
 if(!z.id)return atlas()
 show(z.name,'出入口',para(z.adj)+['南側主門','北側退場','西側進料','東側交接'].map((n,i)=>tile(n,z.id===1&&i===3?'進入 02 音樂室':'自動步行並開門',()=>{hide();moveTo(z.doors[i],()=>through(i))})).join('')+row(btn('直接回廣場',()=>enter(0)),btn('巡檢路線',mapModal)))
}
function personCard(a){
 let bond=S.bonds[a.id]||0,pro=z.id?N.find(n=>n.area===z.id&&n.role===a.role&&!completedP1(n.id))||N.find(n=>n.area===z.id&&!completedP1(n.id)):null
 show(z.name+' · '+a.role,a.name,para(a.pose+'　／　'+(a.station?a.station.n:'巡行中')+'　／　好感 '+bond)+flagBox(a.station?'「'+a.station.act+'。'+z.io[2]+'。」':'「下一班的路線要先留出門口。我可以帶你看本區的工作。」')+row(btn('交談',()=>{S.bonds[a.id]=Math.min(100,bond+1);a.say=clock+3;a.gesture='交談';S.extra.talked=true;unlock();log(a.name+' 交談 · '+a.role);personCard(a)},'on'),btn('揮手',()=>{a.say=clock+2.8;a.gesture='揮手';player.say=a.say;player.gesture='揮手';hide()}),btn('跟拍',()=>{hide();view('close',a.p.slice());yaw=a.yaw;zoom=1.6;camDirty=true}))+(Z1[z.no]?h2('第一季工單')+(a.station&&+a.station.k<=5?stationLink(z.no+a.station.k):btn('查看調度台',()=>controlRoom()))+stages.filter(k=>+roomCode(OP[k].t)===z.id&&who1(OP[k].t).startsWith(a.name+' ·')&&!live(k)).slice(0,2).map(nodeLink).join(''):'')+h2('園區任務')+(pro?tile(pro.id+' '+pro.name,pro.program,()=>nodeCard(pro)):para('巡查人流並協助導覽'))+small('固定席以本區輪值為主，巡行組每三小時交班。')+btn('班表與天氣',schedule))
}
function schedule(){
 show('DAY '+S.day+'   /   '+timeString(),'每日行程',row(...[0,1,2].map((s)=>btn(['晴天','多雲','降雨'][s],()=>{S.sky=s;lighting();schedule();save()},S.sky===s?'on':'')))+row(...[8,12,16,20].map(h=>btn(h+' 時',()=>{if(h*60<S.time)S.day++;S.time=h*60;let i=z.id;enter(i,player.p);lighting();schedule()})))+h2('當班同事')+roster.slice(1).map(a=>tile(a.name+'　'+a.role,a.pose,()=>personCard(a))).join('')+h2('今日待辦')+[[1,'08:00 報到派工'],[5,'10:00 比對證據'],[9,'12:00 午間休息'],[12,'16:00 巡檢機房'],[2,'20:00 夜間選曲']].map(([k,n])=>tile(n,R[k].name+(S.extra['d'+S.day+'-'+k]?'　✓':'　到場操作 01 完成'),()=>{enter(k);details(z.items[0])})).join('')+btn('前進到明天',()=>{S.time=500;S.day++;S.sky=(S.sky+1)%3;enter(z.id);schedule()}))
}
function settings(){
 function controls(name,k,labels,vals){return h2(name)+row(...labels.map((n,i)=>btn(n,()=>{S.pref[k]=vals?vals[i]:i;pref();settings()},S.pref[k]===(vals?vals[i]:i)?'on':'')))}
 show('SUNBAY   /   3D','設定與存檔',controls('字級','size',['16 px','18 px','20 px'],[16,18,20])+controls('畫質','quality',['省電','均衡','細緻'])+controls('標籤密度','density',['只看選取','主要工位','詳細編號'])+row(...[['contrast','高對比'],['motion','減少動畫'],['muted','靜音效'],['freeze','暫停時鐘']].map(([k,v])=>btn((S.pref[k]?'✓ ':'')+v,()=>{S.pref[k]=!S.pref[k];pref();settings()},S.pref[k]?'on':'')))+h2('本機存檔')+small('自動保存。手動保存使用獨立備份槽。匯出檔含遊戲進度，不含匯入書目。')+row(btn('手動保存',()=>alert(save(DB+'.manual')?'已儲存備份槽':'本機空間不足，請匯出存檔')),btn('讀取備份',()=>{let a=restore(DB+'.manual');if(!a)return alert('沒有手動存檔');S=a;revalidateD();enter(S.area);pref()}),btn('匯出',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='Sunbay-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}),btn('匯入',()=>$('load').click()),btn('重置進度',()=>{if(confirm('重置本機進度？保留手動備份、外部書目與介面偏好。')){let p=S.pref;S=blank();S.pref=p;enter(1);pref()}}))+'<input id="load" hidden type="file" accept=".json">'+h2('操作')+para('點地面或 WASD 走路。E 查工位，M 導覽，F 搜尋。拖曳環視，右鍵或 Shift 拖曳平移，雙指縮放及平移。B 鳥瞰、C 剖面、V 跟隨、Q 全室。點同事可交談。')+small('繪圖三角面 '+renderer.info.render.triangles+'　／　切區建置 '+lastEnter.toFixed(1)+' ms'))
 $('load').onchange=async e=>{try{let a=JSON.parse(await e.target.files[0].text());if(!valid(a))throw Error();S=a;revalidateD();enter(a.area);pref()}catch{alert('存檔格式不符')}}
}
function searchAll(){
 show('F   /   依名稱或代碼','搜尋定位','<input id="query" placeholder="例　04-N01、燈、AX-01、金融街" value="'+safe(srch)+'" aria-label="搜尋全區">'+row(btn('圖書檢索',library),btn('日 K',()=>kline()),btn('樂房',music))+ '<div id="out"></div>')
 let q=$('query');q.oninput=()=>{srch=q.value;let v=q.value.trim().toUpperCase(),a=[]
 // 區名別名：園區無獨立健身區，健身/運動導向最接近的生活區並明示，不假裝有
 const ALIAS={2:'音樂 歌曲 樂房',3:'金融 股票 K線',4:'圖書 連結庫 書',7:'健身 運動 跑步 生活 住宅 休息 宿舍',9:'咖啡 吃飯 餐廳',16:'光纖 插損 回損 熔接 盤纖',20:'伺服器 總裝',27:'原本大樓 大廳 樓層 迎賓 健身'}
 if(/健身|運動|跑步/.test(v))a.push(tile('無獨立健身區 → 07 濱水住宅（生活區）','園區目前沒有專門健身房；最接近的是生活／休息區。原本大樓（27 區）內有健身樓層工位，可從底部「原本大樓」直接進入。',()=>enter(7)))
 for(let r of R)if(!v||r.no===v||r.name.includes(v)||(ALIAS[r.id]||'').toUpperCase().includes(v)||(r.purpose||'').includes(v))a.push(tile(r.no+' '+r.name,r.shape,()=>enter(r.id)))
 if(v){
 let dp=prodSearch(v);if(dp)a.push(dp)
 for(let r of R.slice(1))for(let t of r.items)if((r.no+'-'+t.k===v||t.k===v||t.n.toUpperCase().includes(v))&&a.length<90)a.push(tile(r.no+'-'+t.k+' '+t.n,r.name+'　'+t.cls,()=>{if(z.id!==r.id)enter(r.id);if(t.type==='top')inspectMode(true);details(t)}))
 for(let n of N)if((n.id===v||n.name.toUpperCase().includes(v))&&a.length<120)a.push(tile(n.id+' '+n.name,n.chain,()=>nodeCard(n)))
 for(let c of cast.slice(1))if((c.name+c.role).includes(v))a.push(tile(c.name,c.role,()=>{let r=c.id>52?0:c.home;enter(r);let a=roster.find(h=>h.id===c.id);if(a)personCard(a)}))}
 $('out').innerHTML=a.join('')||small('沒有相符結果，請換用代碼或關鍵字。')}
 q.oninput();q.onkeydown=e=>{if(e.key==='Enter')$('out').querySelector('button')?.click()};q.focus()
}
function chains(code=''){
 let prev=flowFilter
 let opts=N.filter(t=>(!flowFilter||flowFilter===t.season)&&(!flowPhase||!completedP1(t.id))).filter(t=>!code||t.code===code)
 show('91 條產業鏈   /   '+count()+' · 645',code?N.find(x=>x.code===code).chain:'產業鏈地圖',row(...[0,1,2].map(i=>btn(i?'S'+i+'　'+count(i)+' / '+[0,235,410][i]:'全部',()=>{flowFilter=i;chains()},flowFilter===i?'on':'')),btn(flowPhase?'看全部狀態':'只看未完',()=>{flowPhase=1-flowPhase;chains(code)}))+(code?btn('回全景',()=>chains()):'')+'<input id="flowQ" aria-label="搜尋鏈或節點" placeholder="輸入節點、代碼或產業" value="'+safe(chainTerm)+'"><div id="results" class="cards"></div>',true)
 let input=$('flowQ')
 input.oninput=()=>{let q=chainTerm=input.value.toUpperCase(),ns=opts.filter(t=>(t.id+t.name+t.role+t.chain+t.station).toUpperCase().includes(q)),list=code||q?ns.map(n=>nodeTile(n)):[...new Set(ns.map(n=>n.code))].map(k=>{let a=ns.filter(n=>n.code===k);return tile(k+'　'+a[0].chain,'S'+a[0].season+' · '+R[a[0].area].name+' · '+(S.progress[k]||0)+' / '+N.filter(n=>n.code===k).length,()=>{chainTerm='';chains(k)})})
 $('results').innerHTML=list.join('')||small('沒有符合條件的節點')}
 input.oninput()
}
function nodeTile(n){return tile((completedP1(n.id)?'✓ ':'')+n.id+'　'+n.name,n.stage+'　'+(reason(n)||n.program)+' → '+(n.next||n.demand),()=>nodeCard(n))}
function nodeCard(n){
 if(OP[n.id])return openProcess(n.id);if(QC[n.id])return openCheck(n.id)
 let r=R[n.area],t=findItem(n.spot,r),d=completedP1(n.id),locked=reason(n),ep=n.code==='AX'&&ai[Number(n.id.split('-')[1])-1],b=n.partner
 let start=()=>{if(z.id!==r.id)enter(r.id);follow(t,()=>nodeCard(n))}
 let html=para(n.chain+' · '+n.stage+'　'+r.no+'-'+t.k+' '+t.n+'　'+n.role)+flagBox(n.input+' → '+n.station+' → '+n.output)+para('指標　'+n.metric+'　／　風險　'+n.risk)+small(n.bridge+'　｜　'+n.source)
 if(ep)html+=h2('助理 '+ep.guide+' · 第 '+ep.ep+' 集')+para(ep.parts+'　／　'+ep.risk+'　／　'+ep.cost)
 if(b)html+=para(b.work+'　·　'+b.grade)+(b.url?link('查核來源',b.url):'')
 html+=row(btn('引路到工位',start),btn('追蹤',()=>{S.active=n.id;log('追蹤 '+n.id);tasks()}),btn('同一條鏈',()=>{flowFilter=0;flowPhase=0;chainTerm='';chains(n.code)}))
 let err=locked|| (inter(t)&&z.id===r.id?'須解除操作帶檢修':S.fault[n.area]?'本區故障，請先復歸':'')
 if(d)html+=flagBox('已交件　D'+d.day+' · '+d.lot)
 else if(err)html+=flagBox(err)
 else if(z.id!==r.id)html+=btn('前往 '+r.name,()=>{enter(r.id);nodeCard(n)},'on')
 else{
 let list=[n.metric,...['溫度','批號','相位','庫存'].filter(x=>x!==n.metric).slice(0,2)];list.push(...list.splice(0,n.seed%3))
 html+=h2('交件任務 · '+n.program)+small('對照上方指標，選擇正確欄位後執行。')+row(select('metric',[['','請選量測欄位'],...list.map(t=>[t,t])],''),btn(n.program,()=>{
 if(!issue(n,$('metric').value,n.program)){$('result').textContent='指標未匹配，未扣料。核對「'+n.metric+'」再送出。';return}
 tone();tick(t);nodeCard(n);updateHud()
 },'on'))+'<div id="result" role="status"></div>'
 }
 let adj=[n.prev,n.next,...N.filter(t=>t.prev===n.id&&t.id!==n.next).map(t=>t.id)].filter(Boolean)
 show('S'+n.season+'  /  '+n.id,n.name,html+(adj.length?h2('上下游與分工')+[...new Set(adj)].map(id=>nodeTile(byId[id])).join(''):small('需求端　'+n.demand)))
}
function tasks(){
 let next=byId[S.active]||N.find(n=>!completedP1(n.id)&&!reason(n))
 show('任務與研究紀錄　/　'+S.xp+' 星','兩季進度',tile('D01　第一季生產調度',done1()+'/151 工序與放行　'+checkCount()+'/107 查核',()=>controlRoom(),'on')+row(btn('原園區產業鏈',()=>chains()))+flagBox(S.season===2?'第二季已解鎖':'第一季開放中。交件一站並跟一位同事交談後解鎖 S2。')+
 [1,2].map(s=>{let m=s===1?235:410;return '<b>S'+s+'　'+count(s)+' / '+m+'</b><progress max="'+m+'" value="'+count(s)+'"></progress>'}).join('')+row(btn('每日行程',schedule),btn('查全部節點',()=>chains()),btn('聯絡同事',()=>personCard(roster[1])),btn('交接帳',()=>{if(!z.id)enter(1);feed(z.items[0])}))+(next?h2('追蹤中')+nodeTile(next):flagBox('全部節點已交件'))+h2('委託清單')+row('<input id="task" placeholder="新增待辦" aria-label="新增待辦" maxlength="64">',btn('加入',()=>{if($('task').value.trim()){S.tasks.push({n:$('task').value,ok:false});save();tasks()}}))+S.tasks.map((t,i)=>tile((t.ok?'✓ ':'○ ')+t.n,'點選切換',()=>{t.ok=!t.ok;save();tasks()})).join('')+h2('最近事件')+S.log.slice(0,24).map(small).join(''))
}

function inspectMode(v=!inspectOnly){hide();if(!ceiling)return;view('bird');inspectOnly=ceiling.visible=v;sel=null;glance=0;updateHud()}
function worklist(f=0){
 if(typeof f!=='number')f=0
 let r=z.id?z.items.filter(t=>f===0?+t.k<=5:f===1?!!t.op:f===2?t.type==='top':t.type==='prop'):[]
 let service=['','樓層','音樂','日 K','館藏'][z.id],job=[null,floors,music,()=>kline(),library][z.id]
 show(z.no+' / '+z.shape,z.name+'互動',para(z.purpose||'走近建築入口，或使用導覽快速前往。')+row(...(job?[btn(service,job,'on')]:[]),btn('同事',()=>personCard(roster[1])),btn('任務',tasks),btn('分線圖',mapModal),z.id?btn('機電投影',()=>inspectMode(true)):btn('全區導覽',atlas))+(mode==='cut'?'<label>剖切高度　<input id="section" type="range" min="1.2" max="4.5" step=".05" value="'+sectionH+'"></label>':'')+
 (z.id?row(...['主工序','設備家具','機電','小物'].map((s,i)=>btn(s,()=>worklist(i),i===f?'on':'')))+small('共 '+r.length+' 項，按距離排列。')+r.sort((a,b)=>dist(player.p,target(a))-dist(player.p,target(b))).map(t=>tile((mem(t)?'✓ ':'')+tag(t)+'　'+t.n,t.act,()=>details(t))).join(''):roster.slice(1).map(t=>tile(t.name,t.role,()=>personCard(t))).join('')))
 if($('section'))$('section').oninput=e=>{sectionH=+e.target.value;camDirty=true;updateHud()}
}
const configs=[
 [],['來訪人數','人',1,12,'訪客證','份'],['速度','BPM',60,140,'每小節','秒'],['核對筆數','筆',1,20,'對照欄位','格'],['歸架書目','件',1,20,'層位查驗','格'],['待核證據','張',1,18,'雙人覆核','次'],['議程','分',5,60,'散會時間','分'],['用餐人數','人',1,5,'備餐','份'],['色相','°',0,359,'樣色','°'],['咖啡粉','g',10,28,'建議注水','g'],['快門分母','s⁻¹',30,300,'曝光時間','ms'],['單箱重量','kg',1,25,'五箱','kg'],['運算分區','個',1,8,'展示負載','W'],['練習題數','題',1,10,'配分','分'],['報修件','件',1,8,'雙程檢驗','筆'],['晶粒','顆',20,120,'抽檢','顆'],['輸入光功率','mW',10,90,'示例損耗後','mW'],['負載','W',30,350,'輸入估計','W'],['溫差','K',1,32,'模擬熱流','W'],['轉速','rpm',10,180,'減速後','rpm'],['機櫃','架',1,18,'需求','kW'],['輸入','kW',10,150,'整流輸出','kW'],['區域需求','MW',20,480,'尖峰缺口','MW'],['發電容量','MW',100,800,'備轉','MW'],['饋線負載','kW',1,500,'用戶分路','kW'],['儲能比例','%',0,100,'可用電量','kWh'],['示例輸入','kW',20,180,'轉換輸出','kW']]
function calc(i,x){return num([0,x,240/x,x*6,x,x*2,Math.floor(S.time)+x,x,x,x*15,1000/x,5*x,240*x,100/x,x*2,Math.ceil(x*.1),x*.92,x/.9,x*12,x/8,x*48,x*.96,Math.max(0,x-350),x-400,x/5,x*2,x*.46][i])}
function use(t){
 if(inter(t))return note('工位已互鎖')
 let viewKey=z.id,code=tag(t),j=+t.k
 if(S.fault[z.id])return
 // 只打開面板不算操作：計次改在真的按下記錄/確認/執行時（tick 由各面板記錄鈕與即時動作呼叫）
 tone()
 if(z.id===27&&ORIG[t.k])return originalStation(t)
 if(z.id===2&&j<=7)return activity(t)
 if(z.id===3&&j===4)return activity(t)
 if(z.id===3&&([1,2,3,5,6].includes(j)||['N01','N02','N08'].includes(t.k)))return kline()
 if(z.id===4&&(j===2||j>=6&&j<=11))return onShelf(t.k)
 if(z.id===4&&j<=12){libQ='';libPage=0;libClass='';libFilter='';return library()}
 if(z.id===1&&j<=4){if(j===2)return floors();if(j===3)return searchAll();if(j===4){hide();moveTo(z.doors[3],()=>through(3));return}}
 if(z.id===16&&['01','02','03','04','05','N04','N05'].includes(t.k))return fiberLab(t)
 if(z.id===12&&SERVER[t.k])return serverRoom(t)
 if(z.id===21&&POWER21[t.k])return powerStation(t)
 if(z.id===22&&GRID22[t.k])return gridStation(t)
 if(z.id===23&&GEN23[t.k])return genStation(t)
 if(t.type==='top'){
  if(t.k==='M07')return schedule()
  if(t.k==='M05')return exits()
  if(t.k==='M03'||t.k==='M08'){tick(t);route(4);hide();return note('演練 · 退場路線已顯示')}
  if(t.k[0]==='L'){tick(t);S.extra.dim=!S.extra.dim;lighting()}
 }
 if(t.type==='prop'){tick(t);S.extra['mark'+code]=!S.extra['mark'+code];S.log.unshift('物件'+(S.extra['mark'+code]?'已登記 ':'歸位 ')+t.n);save()}
 if(t.op&&(!Number.isFinite(j)||j>5)){
 tick(t);let q=S.extra['data'+code]||{n:0,held:false};q.n++;q.held=!q.held;S.extra['data'+code]=q
 if(/椅|凳|榻|沙發|床鋪/.test(t.n)){hide();moveTo(target(t),()=>{sitDown(t);note('已入座 · 移動離席')});return}
 }
 if(t.op&&j<=5&&Z1[z.no])return stationD(z.no+t.k)
 if(t.op&&j<=5)return consoleStation(t)
 details(t)
}
function consoleStation(t){
 let [field,u,min,max,out,unit]=configs[z.id],key='run'+z.no,run=S.extra[key]||{step:0,x:Math.floor((min+max)/2),lots:0},j=+t.k-1
 let blocked=j>run.step,checked=j<run.step,rr=z.items.slice(0,5)
 let text=blocked?'需先處理 '+rr[run.step].n:checked?'此站已核對，本批待後續放行':'可確認本工序'
 show(z.no+'　/　'+t.k+' · 虛擬操作',t.n,para(t.act)+(S.extra['import'+z.no]?flagBox('引用 '+S.extra['import'+z.no].lot+' • '+S.extra['import'+z.no].output):'')+small('本機教學參數，用於模擬流程，與實機無連線。')+flagBox(z.io[0]+' → '+z.io[1])+row(...rr.map((item,k)=>btn((run.step>k?'✓ ':'')+item.k,()=>details(item),j===k?'on':'')))+'<label>'+field+'　<span id="value"></span><input id="slider" type="range" min="'+min+'" max="'+max+'" value="'+run.x+'" '+(j!==0?'disabled':'')+'></label><div id="computed" class="flag"></div>'+small(text+' · 已交 '+run.lots+' 批')+row(btn(blocked||checked?'前往目前工序':'確認 '+t.n,()=>{
 if(blocked||checked)return details(rr[run.step])
 if(inter(t)||S.fault[z.id])return
 run.x=+$('slider').value;run.step++
 if(run.step===5){run.step=0;run.lots++;S.xp+=15;
 let batch={lot:z.no+'-'+S.day+'-'+run.lots,input:run.x+u,output:out+' '+calc(z.id,run.x)+unit,parent:S.extra['import'+z.no]?.lot||'本機教學批',at:timeString()}
 S.extra['batch'+z.id]=batch;record(t,'交付 '+batch.lot+' · '+batch.output);S.lots['zone'+z.id]=z.io[1];log('完成 '+z.name+' 批次 '+run.lots+'　'+z.link)}
 S.extra[key]=run;S.extra[t.field]={at:S.day,x:run.x,result:calc(z.id,run.x)};log(t.n+'　'+field+' '+run.x+u)
 if(!run.step)show(z.name,'完成交件',flagBox(z.io[1])+para(z.link)+row(btn('查看紀錄',tasks),btn('再次操作',()=>details(rr[0]))))
 else{tick(t);let next=rr[run.step];selectObj(next);details(next)}
 },'on'),btn('模擬故障',()=>{S.fault[z.id]=1;log(z.name+'　停機');details(t)}))+para(z.io[2])+small(z.link))
 const update=()=>{let x=+$('slider').value;$('value').textContent=x+' '+u;$('computed').textContent=out+'　'+calc(z.id,x)+' '+unit;if(z.id===8)$('computed').style.borderLeft='40px solid hsl('+x+' 55% 47%)'}
 $('slider').oninput=update;update()
}
function toggleLock(t){let k=tag(t);if(flag(t))delete S.locks[k];else if(S.extra.rest){note('輪休中，請先至 07 回班');return false}else if(!inter(t))S.locks[k]=S.day;else return false;updateD();log(k+' '+(flag(t)?'檢修':'恢復'));return true}
// 16 光纖組裝廠可操作工位（原創園區模型；門檻為教學示意、未查證，不當正式依據）
const FIBER={
 '01':{title:'纖芯放卷',fields:[['len','領纖長度',1,30,'m',10],['tension','放卷張力',0,100,'%',45]],calc:v=>({out:'可用纖長 '+(v.len*(1-Math.abs(v.tension-45)/400)).toFixed(2)+' m',ok:v.tension>=25&&v.tension<=70,msg:v.tension<25?'張力太低，捲盤易鬆散打結':v.tension>70?'張力太高，有拉伸損傷風險':'張力在模型容許帶'})},
 '02':{title:'端面檢查',fields:[['dust','端面污染點',0,20,'點',2],['scratch','刮痕等級',0,10,'級',1]],calc:v=>{let s=Math.max(0,100-v.dust*4-v.scratch*6);return{out:'端面評分 '+s+' / 100',ok:s>=80,msg:s>=80?'端面乾淨，可進耦光對位':'評分不足，先清潔／重研磨再複檢'}}},
 '03':{title:'耦光對位',fields:[['offset','光軸偏移',0,50,'µm(模型)',12],['angle','入射角偏差',0,30,'°(模型)',6]],calc:v=>{let eff=Math.max(0,100-v.offset*1.6-v.angle*1.2);return{out:'耦光效率(模型) '+eff.toFixed(1)+' %',ok:eff>=70,msg:eff>=70?'對位完成，送插損檢測':'效率不足，微調光軸後重測'}}},
 '04':{title:'插損／回損量測',fields:[['pin','輸入光功率',1,100,'mW',50],['pout','輸出光功率',1,100,'mW',42],['refl','反射功率',0,20,'mW',0.1]],calc:v=>{let il=v.pout>0?(-10*Math.log10(v.pout/v.pin)):99,rl=v.refl>0?(-10*Math.log10(v.refl/v.pin)):99;return{out:'插入損耗 '+il.toFixed(2)+' dB · 回損 '+rl.toFixed(2)+' dB',ok:il<=1&&rl>=25,msg:il>1?'插損超模型門檻 1 dB，退回對位／端面複檢':rl<25?'回損不足 25 dB，檢查端面反射':'插損與回損皆在模型容許帶，可放行盤纖'}}},
 '05':{title:'盤纖裝袋',fields:[['radius','盤纖半徑',10,80,'mm',35],['turns','盤繞圈數',1,40,'圈',12]],calc:v=>({out:'盤纖總長約 '+(2*Math.PI*v.radius*v.turns/1000).toFixed(2)+' m',ok:v.radius>=25,msg:v.radius<25?'盤徑太小，彎曲損耗風險高':'盤徑安全，附測試標籤裝袋'})},
 'N04':{title:'回損監看',fields:[['base','基準回損',10,60,'dB',38],['now','目前回損',10,60,'dB',36]],calc:v=>({out:'回損變化 '+(v.now-v.base).toFixed(1)+' dB',ok:v.now>=25&&Math.abs(v.now-v.base)<=5,msg:v.now<25?'回損過低，標記異常端點':Math.abs(v.now-v.base)>5?'變化過大，安排複測':'回損穩定'})},
 'N05':{title:'光纖熔接接續',fields:[['gap','熔接間隙',0,40,'µm(模型)',8],['arc','電弧強度',0,100,'%',55]],calc:v=>{let loss=(v.gap*.02+Math.abs(v.arc-55)*.008);return{out:'熔接損耗(模型) '+loss.toFixed(3)+' dB',ok:loss<=.3,msg:loss<=.3?'熔接完成，送插損檢測':'損耗超模型門檻，切斷重熔'}}}}
function fiberLab(t){
 let spec=FIBER[t.k];if(!spec)return details(t)
 S.extra.fiber=S.extra.fiber||{}
 let saved=S.extra.fiber[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=Object.keys(FIBER).map(k=>{let r=S.extra.fiber[k];return r?.result?tile(k+' '+FIBER[k].title,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day,()=>fiberLab(z.items.find(x=>x.k===k))):''}).join('')
 show('16 光纖組裝廠 / '+t.k+' · 園區模型',spec.title,para(t.act+'。調整輸入即時改變量測輸出；門檻為原創教學模型、未查證，不當正式依據。')+(crew?small('當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose):'')+spec.fields.map(([k,label,min,max,unit])=>'<label>'+label+'　<span id="fv-'+k+'"></span><input id="fi-'+k+'" type="range" min="'+min+'" max="'+max+'" step="any" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')+'<div id="fiberOut" class="flag" role="status"></div>'+row(btn('記錄量測並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('fi-'+k).value)
   let r=spec.calc(vals);S.extra.fiber[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra['data16-'+t.k]={n:(S.extra['data16-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('16-'+t.k+' '+spec.title+'：'+r.out+(r.ok?'（放行）':'（退回複檢）'));save();tone();updateHud();fiberLab(t)
 },'on'),btn('回工位清單',()=>worklist(1)))+(hist?h2('本廠已記錄工位')+hist:''))
 const upd=()=>{spec.fields.forEach(([k,,, ,unit])=>{vals[k]=+$('fi-'+k).value;$('fv-'+k).textContent=vals[k]+' '+unit});let r=spec.calc(vals);$('fiberOut').textContent=r.out+' — '+r.msg}
 spec.fields.forEach(([k])=>$('fi-'+k).oninput=upd);upd()
}
// 12 運算機房可操作工位（取樣→估算→驗收流程；原創園區模型示意、未查證，不當正式依據，不含真實公司數據）
const SERVER={
 '01':{title:'效能取樣台',formula:'公式：估算 FPS＝1000÷平均幀時(ms)；取樣總長＝樣本數×間隔÷1000(秒)。白話：每張畫面花越少毫秒，畫面越順；樣本太少，結論容易被偶然波動騙。',
  fields:[['samples','樣本數',10,600,'個',120,10],['interval','取樣間隔',5,100,'ms',16,1],['frame','平均幀時',4,50,'ms',16,1]],
  calc:v=>{let fps=1000/v.frame,total=v.samples*v.interval/1000;return{out:'估算 '+fps.toFixed(1)+' FPS · 取樣總長 '+total.toFixed(2)+' 秒',ok:fps>=30&&v.samples>=60,msg:fps<30?'幀時太長、畫面會卡，先降畫質或查熱 throttling（模型）':v.samples<60?'樣本太少，先取滿 60 個再下結論':'取樣量與幀時都在模型容許帶，可記錄驗收'}}},
 '02':{title:'冷通道機櫃列 · 功耗與散熱估算',formula:'公式：IT 功耗＝機櫃數×每櫃功耗；總功耗＝IT 功耗×冷卻倍率；需移熱≈IT 功耗（電最後幾乎都變成熱）。白話：冷卻倍率越接近 1，額外花在冷卻的電越少。',
  fields:[['racks','機櫃數',1,24,'櫃',8,1],['per','每櫃功耗',2,20,'kW',8,.5],['pue','冷卻倍率',1.05,1.8,'倍',1.3,.05]],
  calc:v=>{let it=v.racks*v.per,total=it*v.pue;return{out:'IT 功耗 '+it.toFixed(1)+' kW · 總功耗 '+total.toFixed(1)+' kW · 需移熱約 '+it.toFixed(1)+' kW',ok:v.pue<=1.45,msg:v.pue>1.45?'冷卻倍率偏高，冷卻額外耗電 '+(total-it).toFixed(1)+' kW，先查冷熱通道混風':'冷卻倍率在模型容許帶，可記錄驗收'}}},
 '03':{title:'熱回風機櫃列 · 冷熱通道對照',formula:'公式：溫差＝熱通道溫度−冷通道溫度。白話：冷風進、熱風出，溫差拉得開代表冷熱沒有混在一起；熱通道超過上限就要先處理。',
  fields:[['cold','冷通道溫度',16,30,'°C',22,.5],['hot','熱通道溫度',24,45,'°C',34,.5],['limit','熱通道上限',30,50,'°C',40,1]],
  calc:v=>{let dt=v.hot-v.cold;return{out:'冷熱溫差 '+dt.toFixed(1)+' K · 熱通道 '+v.hot+'°C（上限 '+v.limit+'°C）',ok:v.hot<=v.limit&&dt>=6,msg:v.hot>v.limit?'熱通道超上限，先降載或加強回風再驗收':dt<6?'溫差太小，冷熱可能混風，查封堵盲板與通道門':'冷熱分離正常，可記錄驗收'}}},
 '04':{title:'供電與儲能櫃 · 容量規劃',formula:'公式：剩餘櫃位＝櫃位總數−已用櫃位；可撐月數＝剩餘櫃位÷每月新增。白話：先看還剩多少格，再看照現在速度幾個月會用完，提早擴充才不會卡住上線。',
  fields:[['total','櫃位總數',10,200,'櫃',80,1],['used','已用櫃位',0,200,'櫃',52,1],['growth','每月新增',1,20,'櫃',4,1]],
  calc:v=>{let left=Math.max(0,v.total-v.used),months=left/v.growth,util=v.total?v.used/v.total*100:0;return{out:'剩餘 '+left+' 櫃 · 使用率 '+util.toFixed(0)+'% · 約可撐 '+months.toFixed(1)+' 個月',ok:v.used<=v.total&&months>=6,msg:v.used>v.total?'已用超過總數，數字先核對再規劃':months<6?'不到半年就滿，先排擴充或清退舊機':'容量餘裕足夠，可記錄驗收'}}},
 '05':{title:'液冷監控台 · 移熱估算',formula:'公式：可移熱≈流量(L/min)÷60×4.18×進出水溫差(K)，單位 kW。白話：水流越快、進出溫差越大，能帶走的熱越多；要大於設備產生的熱才壓得住。',
  fields:[['flow','冷卻液流量',10,300,'L/min',180,5],['dt','進出水溫差',1,20,'K',8,.5],['load','需移熱負載',10,300,'kW',90,5]],
  calc:v=>{let cap=v.flow/60*4.18*v.dt,margin=cap-v.load;return{out:'可移熱約 '+cap.toFixed(1)+' kW · 餘裕 '+margin.toFixed(1)+' kW',ok:margin>=0,msg:margin<0?'移熱不足，先加大流量或降負載再驗收':'移熱餘裕足夠，可記錄驗收'}}}}
function serverRoom(t){
 let spec=SERVER[t.k];if(!spec)return details(t)
 S.extra.server12=S.extra.server12||{}
 let saved=S.extra.server12[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=(S.extra.server12Hist||[]).slice(0,8).map(r=>tile('12-'+r.k+' '+r.name,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day+' '+r.at,()=>serverRoom(z.items.find(x=>x.k===r.k)))).join('')
 show('12 運算機房 / '+t.k+' · 園區模型示意',spec.title,
  para(t.act+'。流程：取樣 → 估算 → 驗收記錄。調整滑桿即時計算；所有數值為園區模型示意、未查證，不當正式依據。')
  +small('已操作 '+mem(t)+' 次 · 全園工位進度 '+operatedStations()+'/'+stationTotal+(crew?' · 當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose:''))
  +small(spec.formula)
  +spec.fields.map(([k,label,min,max,unit,,step])=>'<label>'+label+'　<span id="sv-'+k+'"></span><input id="si-'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||'any')+'" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')
  +'<div id="serverOut" class="flag" role="status"></div>'
  +row(btn('記錄並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('si-'+k).value)
   let r=spec.calc(vals)
   S.extra.server12[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra.server12Hist=[{k:t.k,name:spec.title,result:r.out,ok:r.ok,day:S.day,at:timeString()},...(S.extra.server12Hist||[])].slice(0,24)
   S.extra['data12-'+t.k]={n:(S.extra['data12-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('12-'+t.k+' '+spec.title+'：'+r.out+(r.ok?'（驗收）':'（待處理）'));save();tone();updateHud();serverRoom(t)
  },'on'),btn('S1 現場工單',()=>stationD('12'+t.k)),btn('回工位清單',()=>worklist(1)))
  +row(...Object.keys(SERVER).map(k=>btn(k+' '+SERVER[k].title.split(' ·')[0],()=>serverRoom(z.items.find(x=>x.k===k)),k===t.k?'on':'')))
  +(hist?h2('本機房記錄歷史（重新整理仍保留）')+hist:small('尚無記錄：按下「記錄並連動角色」後會出現在這裡。')))
 const upd=()=>{spec.fields.forEach(([k,,,,unit])=>{vals[k]=+$('si-'+k).value;$('sv-'+k).textContent=(Math.round(vals[k]*100)/100)+' '+unit});let r=spec.calc(vals);$('serverOut').textContent=r.out+' — '+r.msg}
 spec.fields.forEach(([k])=>$('si-'+k).oninput=upd);upd()
}
// 21 機櫃供電站可操作工位（受電→整流→匯流排→備援→驗收；確定性園區模型示意、未查證，不當正式依據）
const POWER21={
 '01':{title:'受電計量',formula:'公式：三相功率 kW＝√3×電壓(V)×電流(A)×功率因數÷1000；電量 kWh＝kW×小時。白話：電壓電流越大、功率因數越接近 1，真正做功的電越多；累計多久就乘幾小時。',
  fields:[['volt','電壓',360,480,'V',415,1],['amp','電流',20,320,'A',150,1],['pf','功率因數',.8,1,'',.95,.01],['hours','累計時數',1,24,'h',8,1]],
  calc:v=>{let kw=Math.sqrt(3)*v.volt*v.amp*v.pf/1000;return{out:'即時功率 '+kw.toFixed(1)+' kW · '+v.hours+' 小時累計 '+(kw*v.hours).toFixed(1)+' kWh',ok:v.pf>=.9,msg:v.pf<.9?'功率因數偏低，無效電流佔容量，先查補償':'計量正常，可記錄驗收'}}},
 '02':{title:'整流效率',formula:'公式：整流輸出＝輸入×效率；損耗＝輸入−輸出（變成熱）。白話：效率每差 1%，大功率下就是好幾 kW 變成熱要散掉。',
  fields:[['input','整流輸入',10,200,'kW',110,1],['eff','整流效率',85,99,'%',96,.5]],
  calc:v=>{let out=v.input*v.eff/100,loss=v.input-out;return{out:'整流輸出 '+out.toFixed(1)+' kW · 損耗熱 '+loss.toFixed(1)+' kW',ok:v.eff>=94,msg:v.eff<94?'效率偏低、損耗熱過大，先查模組負載分配':'效率在模型容許帶，可記錄驗收'}}},
 '03':{title:'匯流排負載',formula:'公式：總負載＝A 饋線＋B 饋線；負載率＝總負載÷（A+B 容量）；不平衡＝|A−B|÷總負載。白話：兩條饋線要分得平均，一條先滿另一條還空著就是浪費又危險。',
  fields:[['fa','A 饋線負載',0,160,'kW',58,1],['fb','B 饋線負載',0,160,'kW',47,1],['cap','每條饋線容量',60,200,'kW',120,5]],
  calc:v=>{let total=v.fa+v.fb,rate=total/(2*v.cap)*100,imb=total?Math.abs(v.fa-v.fb)/total*100:0;return{out:'總負載 '+total.toFixed(0)+' kW · 負載率 '+rate.toFixed(0)+'% · 不平衡 '+imb.toFixed(0)+'%',ok:v.fa<=v.cap&&v.fb<=v.cap&&imb<=25,msg:v.fa>v.cap||v.fb>v.cap?'單條饋線超容量，先切換部分支路到另一條':imb>25?'兩條饋線不平衡，先重新分配支路':'匯流排負載正常，可記錄驗收'}}},
 '04':{title:'備援切換',formula:'公式：可撐分鐘＝電池電量(kWh)×可用比例÷負載(kW)×60。白話：備援不是看電池多大，是看停電時能撐幾分鐘，夠切換與安全停機才算數。',
  fields:[['load','備援負載',10,200,'kW',90,1],['batt','電池電量',10,400,'kWh',160,5],['usable','可用比例',50,100,'%',85,1]],
  calc:v=>{let mins=v.batt*v.usable/100/v.load*60;return{out:'備援可撐約 '+mins.toFixed(0)+' 分鐘（'+(mins/60).toFixed(1)+' 小時）',ok:mins>=30,msg:mins<30?'可撐不到 30 分鐘，先降備援負載或補電池':'備援時間足夠，可記錄驗收'}}},
 '05':{title:'負載驗收',formula:'公式：餘量＝取得供電−需求；餘量率＝餘量÷需求。白話：簽收前先確認拿到的電比需求多一截，尖峰才不會跳電。',
  fields:[['demand','機櫃需求',10,240,'kW',105,1],['grant','取得供電',10,300,'kW',128,1]],
  calc:v=>{let margin=v.grant-v.demand,rate=v.demand?margin/v.demand*100:0;return{out:'餘量 '+margin.toFixed(0)+' kW · 餘量率 '+rate.toFixed(0)+'%',ok:rate>=10,msg:margin<0?'取得供電不足，先回 22 申請配額':rate<10?'餘量不到一成，尖峰有風險，先降需求或增供電':'餘量足夠，可簽收記錄'}}},
 '07':{title:'轉換損耗',formula:'公式：總效率＝第一段效率×第二段效率；輸出＝輸入×總效率；年損耗電量≈損耗 kW×8760 小時。白話：每多轉換一次就多漏一點，兩段乘起來才是真的到晶片的電。',
  fields:[['input','輸入功率',10,200,'kW',110,1],['e1','第一段效率',85,99,'%',96,.5],['e2','第二段效率',85,99,'%',94,.5]],
  calc:v=>{let eff=v.e1*v.e2/100,out=v.input*eff/100,loss=v.input-out;return{out:'總效率 '+eff.toFixed(1)+'% · 輸出 '+out.toFixed(1)+' kW · 損耗 '+loss.toFixed(1)+' kW（年約 '+(loss*8760).toFixed(0)+' kWh）',ok:eff>=90,msg:eff<90?'兩段總效率偏低，先比對哪一段漏最多':'轉換損耗在模型容許帶，可記錄驗收'}}}}
let powerTimer=0
function powerLiveText(){let m=powerModel(clock);return '即時讀數 '+m.at+'：'+m.volt.toFixed(1)+' V · '+m.amp.toFixed(1)+' A · '+m.kw.toFixed(1)+' kW · 累計 '+m.kwh.toFixed(1)+' kWh · A 饋線 '+m.feederA.toFixed(1)+'/'+m.capA+' kW · B 饋線 '+m.feederB.toFixed(1)+'/'+m.capB+' kW（園區模型示意、未查證，不當正式依據）'}
function powerStation(t){
 let spec=POWER21[t.k];if(!spec)return details(t)
 S.extra.power21=S.extra.power21||{}
 let saved=S.extra.power21[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=(S.extra.power21Hist||[]).slice(0,8).map(r=>tile('21-'+r.k+' '+r.name,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day+' '+r.at,()=>powerStation(z.items.find(x=>x.k===r.k)))).join('')
 show('21 機櫃供電站 / '+t.k+' · 園區模型示意',spec.title,
  para(t.act+'。流程：讀數 → 試算 → 驗收記錄。調整滑桿即時計算；所有數值為園區模型示意、未查證，不當正式依據。')
  +'<div id="powerLive" class="flag" role="status"></div>'
  +small('已操作 '+mem(t)+' 次 · 全園工位進度 '+operatedStations()+'/'+stationTotal+(crew?' · 當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose:''))
  +small(spec.formula)
  +spec.fields.map(([k,label,min,max,unit,,step])=>'<label>'+label+'　<span id="pv-'+k+'"></span><input id="pi-'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||'any')+'" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')
  +'<div id="powerOut" class="flag" role="status"></div>'
  +row(btn('記錄並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('pi-'+k).value)
   let r=spec.calc(vals)
   S.extra.power21[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra.power21Hist=[{k:t.k,name:spec.title,result:r.out,ok:r.ok,day:S.day,at:timeString()},...(S.extra.power21Hist||[])].slice(0,24)
   S.extra['data21-'+t.k]={n:(S.extra['data21-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('21-'+t.k+' '+spec.title+'：'+r.out+(r.ok?'（驗收）':'（待處理）'));save();tone();updateHud();powerStation(t)
  },'on'),+t.k<=5?btn('S1 現場工單',()=>stationD('21'+t.k)):'',btn('回工位清單',()=>worklist(1)))
  +row(...Object.keys(POWER21).map(k=>btn(k+' '+POWER21[k].title,()=>powerStation(z.items.find(x=>x.k===k)),k===t.k?'on':'')))
  +(hist?h2('本供電站記錄歷史（重新整理仍保留）')+hist:small('尚無記錄：按下「記錄並連動角色」後會出現在這裡。')))
 const upd=()=>{spec.fields.forEach(([k,,,,unit])=>{vals[k]=+$('pi-'+k).value;$('pv-'+k).textContent=(Math.round(vals[k]*100)/100)+' '+unit});let r=spec.calc(vals);$('powerOut').textContent=r.out+' — '+r.msg}
 spec.fields.forEach(([k])=>$('pi-'+k).oninput=upd);upd()
 let liveEl=$('powerLive');liveEl.textContent=powerLiveText()
 clearInterval(powerTimer);powerTimer=setInterval(()=>{let el=$('powerLive');if(!el){clearInterval(powerTimer);return}el.textContent=powerLiveText()},1000)
}

// 22 區域電網可操作工位（總覽→沙盤→調度→告警→派報→一線圖；確定性園區模型示意、未查證，不當正式依據）
const GRID22={
 '01':{title:'輸電總覽',formula:'公式：備轉容量＝供電能力−區域需求；備轉率＝備轉容量÷區域需求。白話：備轉就是留著應付突發的餘裕，太薄的話一台機組跳掉就可能要限電。',
  fields:[['demand','區域需求',20,480,'MW',300,5],['cap','供電能力',300,700,'MW',520,5]],
  calc:v=>{let reserve=v.cap-v.demand,rate=v.demand?reserve/v.demand*100:0;return{out:'備轉容量 '+reserve.toFixed(0)+' MW · 備轉率 '+rate.toFixed(0)+'%',ok:reserve>=0&&rate>=10,msg:reserve<0?'需求超過供電能力，先啟動轉供或降載情境':rate<10?'備轉率不到一成，尖峰風險高，先保留原值並提出替代情境':'備轉餘裕足夠，可記錄驗收'}}},
 '02':{title:'負載沙盤',formula:'公式：總負載＝四分區相加；最大分區占比＝最大分區÷總負載。白話：沙盤先看哪一區最重，單區佔太高代表瓶頸集中在那一區，要先分流。',
  fields:[['a','北分區負載',10,200,'MW',95,1],['b','東分區負載',10,200,'MW',82,1],['c','南分區負載',10,200,'MW',70,1],['d','西分區負載',10,200,'MW',58,1]],
  calc:v=>{let total=v.a+v.b+v.c+v.d,max=Math.max(v.a,v.b,v.c,v.d),share=total?max/total*100:0;return{out:'總負載 '+total.toFixed(0)+' MW · 最大分區占比 '+share.toFixed(0)+'%',ok:share<=40&&total<=520,msg:total>520?'總負載超過模型供電能力 520 MW，先標記瓶頸分區':share>40?'單一分區占比過高，先規劃轉供分流':'分區負載均衡，可記錄驗收'}}},
 '03':{title:'區域調度',formula:'公式：調度餘裕＝供電能力＋轉供支援−區域需求；餘裕率＝調度餘裕÷區域需求。白話：自己發的加上鄰區支援，扣掉需求還剩多少，就是調度能喘息的空間。',
  fields:[['cap','供電能力',200,700,'MW',460,5],['support','轉供支援',0,200,'MW',60,5],['demand','區域需求',20,600,'MW',380,5]],
  calc:v=>{let margin=v.cap+v.support-v.demand,rate=v.demand?margin/v.demand*100:0;return{out:'調度餘裕 '+margin.toFixed(0)+' MW · 餘裕率 '+rate.toFixed(0)+'%',ok:margin>=0&&rate>=10,msg:margin<0?'供需缺口 '+Math.abs(margin).toFixed(0)+' MW，先加轉供或降載再派報':rate<10?'餘裕率不到一成，尖峰前先預留支援':'調度餘裕足夠，可記錄驗收'}}},
 '04':{title:'饋線告警',formula:'公式：饋線負載率＝饋線負載÷饋線容量；超過告警門檻就告警。白話：饋線像水管，流量逼近管徑上限就要先分流，不要等跳脫才處理。',
  fields:[['load','饋線負載',10,300,'MW',118,1],['cap','饋線容量',50,400,'MW',150,5],['threshold','告警門檻',50,100,'%',85,1]],
  calc:v=>{let rate=v.cap?v.load/v.cap*100:0;return{out:'饋線負載率 '+rate.toFixed(0)+'%（門檻 '+v.threshold+'%）',ok:rate<v.threshold,msg:rate>=100?'饋線超容量，立即轉供分流':rate>=v.threshold?'已達告警門檻，查異常時間軸並預備分流':'饋線負載正常，可記錄驗收'}}},
 '05':{title:'復盤派報',formula:'公式：派報完成率＝已派報÷事件總數；未派報＝事件總數−已派報。白話：異常路徑要全部送查核，漏派一件，復盤就少一塊拼圖。',
  fields:[['events','事件總數',1,60,'件',18,1],['sent','已派報',0,60,'件',16,1],['avg','平均處理',1,120,'分',24,1]],
  calc:v=>{let left=Math.max(0,v.events-v.sent),rate=v.events?Math.min(100,v.sent/v.events*100):0;return{out:'派報完成率 '+rate.toFixed(0)+'% · 未派報 '+left+' 件 · 平均處理 '+v.avg+' 分',ok:left===0&&v.avg<=30,msg:v.sent>v.events?'已派報超過事件總數，先核對數字':left>0?'還有 '+left+' 件未派報，先補送查核':v.avg>30?'平均處理太久，檢討派報流程':'派報完成，可記錄驗收'}}},
 '07':{title:'一線圖終端',formula:'公式：節點連接率＝（節點總數−未連接節點）÷節點總數；每條饋線平均節點＝節點總數÷饋線數。白話：一線圖要每個節點都接得上饋線，孤島節點代表圖資或現場有一邊錯了。',
  fields:[['nodes','節點總數',4,120,'個',48,1],['feeders','饋線數',1,24,'條',8,1],['orphan','未連接節點',0,30,'個',0,1]],
  calc:v=>{let rate=v.nodes?Math.max(0,(v.nodes-v.orphan)/v.nodes*100):0,avg=v.feeders?v.nodes/v.feeders:0;return{out:'節點連接率 '+rate.toFixed(0)+'% · 每條饋線平均 '+avg.toFixed(1)+' 個節點',ok:v.orphan===0,msg:v.orphan>0?'有 '+v.orphan+' 個孤島節點，先核對節點與饋線關係':'節點全連接，可記錄驗收'}}}}
let gridTimer=0
function gridLiveText(){let m=gridModel(clock);return '即時讀數 '+m.at+'：需求 '+m.demand.toFixed(0)+' MW · 頻率 '+m.freq.toFixed(2)+' Hz · 匯流排 '+m.volt.toFixed(1)+' kV · 備轉 '+m.reserve.toFixed(0)+' MW（'+m.reserveRate.toFixed(0)+'%）· '+m.feeders.map(f=>f.name+' '+f.load.toFixed(0)+'/'+f.cap+' MW').join(' · ')+'（園區模型示意、未查證，不當正式依據）'}
function gridStation(t){
 let spec=GRID22[t.k];if(!spec)return details(t)
 S.extra.grid22=S.extra.grid22||{}
 let saved=S.extra.grid22[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=(S.extra.grid22Hist||[]).slice(0,8).map(r=>tile('22-'+r.k+' '+r.name,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day+' '+r.at,()=>gridStation(z.items.find(x=>x.k===r.k)))).join('')
 show('22 區域電網站 / '+t.k+' · 園區模型示意',spec.title,
  para(t.act+'。流程：讀數 → 試算 → 驗收記錄。調整滑桿即時計算；所有數值為園區模型示意、未查證，不當正式依據。')
  +'<div id="gridLive" class="flag" role="status"></div>'
  +small('已操作 '+mem(t)+' 次 · 全園工位進度 '+operatedStations()+'/'+stationTotal+(crew?' · 當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose:''))
  +small(spec.formula)
  +spec.fields.map(([k,label,min,max,unit,,step])=>'<label>'+label+'　<span id="gv-'+k+'"></span><input id="gi-'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||'any')+'" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')
  +'<div id="gridOut" class="flag" role="status"></div>'
  +row(btn('記錄並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('gi-'+k).value)
   let r=spec.calc(vals)
   S.extra.grid22[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra.grid22Hist=[{k:t.k,name:spec.title,result:r.out,ok:r.ok,day:S.day,at:timeString()},...(S.extra.grid22Hist||[])].slice(0,24)
   S.extra['data22-'+t.k]={n:(S.extra['data22-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('22-'+t.k+' '+spec.title+'：'+r.out+(r.ok?'（驗收）':'（待處理）'));save();tone();updateHud();gridStation(t)
  },'on'),+t.k<=5?btn('S1 現場工單',()=>stationD('22'+t.k)):'',btn('回工位清單',()=>worklist(1)))
  +row(...Object.keys(GRID22).map(k=>btn(k+' '+GRID22[k].title,()=>gridStation(z.items.find(x=>x.k===k)),k===t.k?'on':'')))
  +(hist?h2('本電網站記錄歷史（重新整理仍保留）')+hist:small('尚無記錄：按下「記錄並連動角色」後會出現在這裡。')))
 const upd=()=>{spec.fields.forEach(([k,,,,unit])=>{vals[k]=+$('gi-'+k).value;$('gv-'+k).textContent=(Math.round(vals[k]*100)/100)+' '+unit});let r=spec.calc(vals);$('gridOut').textContent=r.out+' — '+r.msg}
 spec.fields.forEach(([k])=>$('gi-'+k).oninput=upd);upd()
 let liveEl=$('gridLive');liveEl.textContent=gridLiveText()
 clearInterval(gridTimer);gridTimer=setInterval(()=>{let el=$('gridLive');if(!el){clearInterval(gridTimer);return}el.textContent=gridLiveText()},1000)
}

// 23 發電調度可操作工位（可用→預測→平衡→備轉→送出→交班；確定性園區模型示意、未查證，不當正式依據）
// 口徑：三機組容量合計 520 MW＝22 供電能力；總出力＝22 區域需求＋運轉備轉
const GEN23={
 '01':{title:'機組可用',formula:'公式：可用容量＝機組總容量−檢修停機；可用率＝可用容量÷機組總容量。白話：先扣掉不能發的，剩下的才是今天真的能調度的家底。',
  fields:[['cap','機組總容量',200,700,'MW',520,5],['outage','檢修停機',0,300,'MW',60,5]],
  calc:v=>{let avail=Math.max(0,v.cap-v.outage),rate=v.cap?avail/v.cap*100:0;return{out:'可用容量 '+avail.toFixed(0)+' MW · 可用率 '+rate.toFixed(0)+'%',ok:rate>=80,msg:v.outage>v.cap?'檢修停機超過總容量，先核對數字':rate<80?'可用率不到八成，尖峰前先確認替代機組':'機組可用充足，可記錄驗收'}}},
 '02':{title:'發電預測',formula:'公式：預測誤差＝預測出力−實際出力；誤差率＝誤差÷實際出力。白話：預測不是猜中就好，要看差多少、偏哪邊，下一輪才修正得準。',
  fields:[['forecast','預測出力',50,600,'MW',355,5],['actual','實際出力',50,600,'MW',342,5]],
  calc:v=>{let err=v.forecast-v.actual,rate=v.actual?err/v.actual*100:0;return{out:'預測誤差 '+(err>=0?'+':'')+err.toFixed(0)+' MW · 誤差率 '+(rate>=0?'+':'')+rate.toFixed(1)+'%',ok:Math.abs(rate)<=5,msg:Math.abs(rate)>5?'誤差率超過 5%，回頭查天氣與負載假設':'預測在模型容許帶，可記錄驗收'}}},
 '03':{title:'供需平衡',formula:'公式：平衡餘裕＝總出力−區域需求；餘裕率＝平衡餘裕÷區域需求。白話：發的要比用的多一截，多出來的就是運轉備轉，太薄就撐不住突發。',
  fields:[['output','總出力',50,650,'MW',395,5],['demand','區域需求',50,600,'MW',342,5]],
  calc:v=>{let margin=v.output-v.demand,rate=v.demand?margin/v.demand*100:0;return{out:'平衡餘裕 '+margin.toFixed(0)+' MW · 餘裕率 '+rate.toFixed(0)+'%',ok:margin>=0&&rate>=10,msg:margin<0?'出力不足以覆蓋需求，先升載或啟動備用機組':rate<10?'餘裕率不到一成，備轉太薄，先保留升載空間':'供需平衡且備轉足夠，可記錄驗收'}}},
 '04':{title:'備轉沙盤',formula:'公式：備轉率＝運轉備轉÷區域需求；最大機組跳脫後餘裕＝運轉備轉−最大機組出力。白話：備轉要夠接住最大一台突然跳掉，接不住就可能要限電。',
  fields:[['reserve','運轉備轉',0,300,'MW',53,1],['demand','區域需求',50,600,'MW',342,5],['largest','最大機組出力',20,300,'MW',190,5]],
  calc:v=>{let rate=v.demand?v.reserve/v.demand*100:0,after=v.reserve-v.largest;return{out:'備轉率 '+rate.toFixed(0)+'% · 最大機組跳脫後餘裕 '+after.toFixed(0)+' MW',ok:rate>=10,msg:rate<10?'備轉率不到一成，先升載或降需求情境':'備轉率足夠（跳脫情境另看餘裕正負），可記錄驗收'}}},
 '05':{title:'送出記錄',formula:'公式：升降載所需時間＝出力變化量÷升降載率；送出完成率＝已送出指令÷指令總數。白話：指令送出不等于機組到位，要算爬升要多久、漏送幾道。',
  fields:[['delta','出力變化量',0,200,'MW',45,1],['ramp','升降載率',1,30,'MW/分',6,1],['sent','已送出指令',0,40,'道',12,1],['total','指令總數',1,40,'道',12,1]],
  calc:v=>{let mins=v.ramp?v.delta/v.ramp:0,rate=v.total?Math.min(100,v.sent/v.total*100):0;return{out:'升降載約需 '+mins.toFixed(1)+' 分鐘 · 送出完成率 '+rate.toFixed(0)+'%',ok:v.sent>=v.total&&mins<=15,msg:v.sent>v.total?'已送出超過指令總數，先核對數字':v.sent<v.total?'還有 '+(v.total-v.sent)+' 道指令未送出，先補送':mins>15?'爬升太慢，提前下令或分機組並行升載':'指令送出且爬升時間足夠，可記錄驗收'}}},
 '07':{title:'交班講評',formula:'公式：交班完成率＝已確認項目÷交班項目總數；未確認＝總數−已確認。白話：交班漏一項，下一班就少一塊拼圖，機組狀態與備轉都要逐項點交。',
  fields:[['items','交班項目總數',1,40,'項',14,1],['done','已確認項目',0,40,'項',14,1],['avg','平均確認',1,30,'分',6,1]],
  calc:v=>{let left=Math.max(0,v.items-v.done),rate=v.items?Math.min(100,v.done/v.items*100):0;return{out:'交班完成率 '+rate.toFixed(0)+'% · 未確認 '+left+' 項 · 平均確認 '+v.avg+' 分',ok:left===0,msg:v.done>v.items?'已確認超過項目總數，先核對數字':left>0?'還有 '+left+' 項未確認，先逐項點交再交班':'交班項目全確認，可記錄驗收'}}}}
let genTimer=0
function genLiveText(){let m=genModel(clock);return '即時讀數 '+m.at+'：總出力 '+m.total.toFixed(0)+' MW（22 需求 '+m.demand.toFixed(0)+'＋運轉備轉 '+m.reserve.toFixed(0)+'）· 頻率 '+m.freq.toFixed(2)+' Hz · 升降載 '+(m.ramp>=0?'+':'')+m.ramp.toFixed(1)+' MW/分 · '+m.units.map(u=>u.name+' '+u.out.toFixed(0)+'/'+u.cap+' MW').join(' · ')+'（園區模型示意、未查證，不當正式依據）'}
function genStation(t){
 let spec=GEN23[t.k];if(!spec)return details(t)
 S.extra.gen23=S.extra.gen23||{}
 let saved=S.extra.gen23[t.k]||{},vals={}
 spec.fields.forEach(([k,,,,,def])=>vals[k]=saved[k]??def)
 let crew=roster.slice(1).find(a=>a.role===t.role)
 let hist=(S.extra.gen23Hist||[]).slice(0,8).map(r=>tile('23-'+r.k+' '+r.name,(r.ok?'✓ ':'✗ ')+r.result+' · D'+r.day+' '+r.at,()=>genStation(z.items.find(x=>x.k===r.k)))).join('')
 show('23 發電調度站 / '+t.k+' · 園區模型示意',spec.title,
  para(t.act+'。流程：讀數 → 試算 → 驗收記錄。調整滑桿即時計算；所有數值為園區模型示意、未查證，不當正式依據。')
  +'<div id="genLive" class="flag" role="status"></div>'
  +small('已操作 '+mem(t)+' 次 · 全園工位進度 '+operatedStations()+'/'+stationTotal+(crew?' · 當班角色：'+crew.name+'（'+crew.role+'）· '+crew.pose:''))
  +small(spec.formula)
  +spec.fields.map(([k,label,min,max,unit,,step])=>'<label>'+label+'　<span id="gv23-'+k+'"></span><input id="gi23-'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+(step||'any')+'" value="'+vals[k]+'" aria-label="'+label+'"></label>').join('')
  +'<div id="genOut" class="flag" role="status"></div>'
  +row(btn('記錄並連動角色',()=>{
   spec.fields.forEach(([k])=>vals[k]=+$('gi23-'+k).value)
   let r=spec.calc(vals)
   S.extra.gen23[t.k]={...vals,result:r.out,ok:r.ok,day:S.day,at:timeString()}
   S.extra.gen23Hist=[{k:t.k,name:spec.title,result:r.out,ok:r.ok,day:S.day,at:timeString()},...(S.extra.gen23Hist||[])].slice(0,24)
   S.extra['data23-'+t.k]={n:(S.extra['data23-'+t.k]?.n||0)+1,held:!r.ok}
   if(crew){crew.say=clock+3;crew.gesture=r.ok?'交談':'揮手'}
   tick(t);log('23-'+t.k+' '+spec.title+'：'+r.out+(r.ok?'（驗收）':'（待處理）'));save();tone();updateHud();genStation(t)
  },'on'),+t.k<=5?btn('S1 現場工單',()=>stationD('23'+t.k)):'',btn('回工位清單',()=>worklist(1)))
  +row(...Object.keys(GEN23).map(k=>btn(k+' '+GEN23[k].title,()=>genStation(z.items.find(x=>x.k===k)),k===t.k?'on':'')))
  +(hist?h2('本發電調度站記錄歷史（重新整理仍保留）')+hist:small('尚無記錄：按下「記錄並連動角色」後會出現在這裡。')))
 const upd=()=>{spec.fields.forEach(([k,,,,unit])=>{vals[k]=+$('gi23-'+k).value;$('gv23-'+k).textContent=(Math.round(vals[k]*100)/100)+' '+unit});let r=spec.calc(vals);$('genOut').textContent=r.out+' — '+r.msg}
 spec.fields.forEach(([k])=>$('gi23-'+k).oninput=upd);upd()
 let liveEl=$('genLive');liveEl.textContent=genLiveText()
 clearInterval(genTimer);genTimer=setInterval(()=>{let el=$('genLive');if(!el){clearInterval(genTimer);return}el.textContent=genLiveText()},1000)
}

function details(t){
 if(!t)return;selectObj(t);let code=tag(t),ns=N.filter(n=>n.area===z.id&&n.spot===t.k),held=inter(t),q=S.extra['data'+code],j=+t.k
 let status=flag(t)?'檢修中':held?'與 '+held+' 共用操作帶，已鎖定':S.fault[z.id]?'故障停用':'已操作 '+mem(t)+' 次'
 let inspect=t.type==='prop'?'取用／歸位':t.type==='top'?'檢視／切換':/椅|沙發|長凳/.test(t.n)?'入座':j<=5?'操作設備':q?.held?'覆核歸位':'執行並登記'
 show(z.name+'　/　'+code+'　'+t.cls,t.n,stationEntry(t)+flagBox(t.act)+small(status+' · '+t.role+'　'+t.w+' × '+t.d+' m　'+(t.circ||'')+' '+(t.power||0)+' W')+row(!held&&!S.fault[z.id]?btn(inspect,()=>use(t),'on'):'',t.op&&!held&&!S.fault[z.id]&&(j<=5||z.id===4&&j<=11)?btn('上下游單據',()=>feed(t)):'',t.op&&!held&&!S.fault[z.id]&&z.id!==13&&(j<=5&&z.id<=14||z.id===4&&j<=11)?btn(['','櫃台派工','樂手實作','總經播報牆','架面索引','研究與派工','議事表決','晚餐夜讀','打樣台','手沖吧檯','攝影試光','分撥台','取樣與電力','製程調度','報修工單'][z.id],()=>activity(t)):'',t.op&&j<=5&&z.id<5&&!held&&!S.fault[z.id]?btn('批次工序',()=>consoleStation(t)):'',btn('走到這裡',()=>follow(t,()=>{view('close',target(t));player.yaw=towards[t.side]+pi||0;note(t.n)})),btn('近看',()=>{hide();view('close',[t.x,t.y]);if(t.type==='top'){view('bird',[t.x,t.y]);inspectOnly=ceiling.visible=true;zoom=3.4;updateHud();return}yaw=towards[t.side]||0;zoom=1.36;camDirty=true}),t.op?btn(flag(t)?'結束檢修':held?'查互鎖工位':'分時檢修',()=>{if(held&&!flag(t))return details(findItem(held));toggleLock(t);details(t)}):'')+
 (S.fault[z.id]?flagBox(z.io[2])+btn('覆核故障並復歸',()=>{delete S.fault[z.id];log('完成複驗 '+z.name);details(t)},'on'):'')+
 (q?para('交接紀錄 '+q.n+' 次 · '+(q.held?'已登記，待覆核':'已覆核歸位')):'')+(t.type==='prop'?para('目前狀態　'+(S.extra['mark'+code]?'取用登記中':'已歸位')):'')+
 (t.type==='top'?para(z.mep+'　／　'+z.frame):'')+small('本區任務　'+z.fault)+
 (z.id===1?row(btn('派工待辦',tasks),btn('樓層',floors)):'')+
 (t.over?.length?small('互鎖工位　'+t.over.join('、')):'')+
 (ns.length?h2('產業節點 · '+ns.length)+ns.map(nodeTile).join(''):'')+btn('回工位清單',()=>worklist(1)))
}

