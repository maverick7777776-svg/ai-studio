// Extra actions linked to the district service desks, independent of gate signatures.
function journalTask(t,state,detail){
 const b=lot(),key=portName(t),e={id:serial(b),node:key,station:key,state,detail,actor:who1(t),when:new Date().toISOString()}
 b.log.push(e);updateD();return e
}
const alertTypes={'漏液':['LC-02',[880,440,880,440]],'心跳失聯':['CP-07',[360,360,360]],'回水超溫':['LC-07',[494,622,784,988]]}
function alarmSound(n,pan){
 let txt=$('alarmText'),tones=alertTypes[n][1]
 txt.textContent=n+' · '+(pan===-1?'左聲道':pan===1?'右聲道':'雙聲道')+' · '+tones.join(' / ')+' Hz · '+tones.length*.2+' 秒'
 if(S.pref.muted){txt.textContent+=' · 靜音中';return}
 try{
 createAudio()
 for(let [j,hz] of tones.entries()){
 let o=audio.createOscillator(),v=audio.createGain(),s=audio.createStereoPanner(),t=audio.currentTime+.025+j*.2
 o.frequency.value=hz;s.pan.value=pan;o.connect(v);v.connect(s);s.connect(gain);v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.17,t+.018);v.gain.exponentialRampToValueAtTime(.001,t+.175);o.start(t);o.stop(t+.19)
 }
 }catch{txt.textContent+=' · 音源不可用，保留字幕'}
}
function deskTools(t){
 let b=lot(),d=initD(),no=roomCode(t),u=+no,store=b.shop??={},v=store[no]??={},ret=()=>stationD(t),again=()=>{updateD();ret()},j=+unitCode(t),rec=(s,x)=>{let e=journalTask(t,s,x);v.note=e.id+' '+s+' · '+x;again()},a=Z1[no]
 const num=(id,title,n,max=1000000)=>'<label>'+title+'<input type="number" inputmode="numeric" id="'+id+'" min="0" max="'+max+'" value="'+n+'"></label>'
 const n=(k,min=0,max=1000000)=>{let e=$(k),x=e.valueAsNumber;return Number.isInteger(x)&&x>=min&&x<=max?x:null}
 let output='',why=stationLock(t),label=''
 if(why)return flagBox(why)
 if(u===1){
 label='批號與到港簽收'
 output=para(b.id+' · '+(b.receipt?'可簽收 '+b.receipt:'等候裝配與出廠簽章'))+row(btn('指派卸貨點 11-01',()=>{v.dock='11-01';rec('派工',b.id+' → '+v.dock)}),btn('到貨掃碼',()=>openProcess('RK-01')),btn('開聲測單',()=>{v.audio=true;stationD('0201')}),btn('封存交付包',()=>{
 if(!b.receipt)return noteD('未收到 AX-13')
 if(j!==5)return stationD('0105')
 if(v.receipt===b.receipt)return noteD('已簽收 '+v.receipt)
 v.receipt=b.receipt;rec('到港簽收',b.receipt)
 },'on'))
 }else if(u===2||u===12||u===14){
 label=u===2?'聲道與警報試音':u===12?'熱測與故障注入':'檢修收件箱'
 let e=Object.keys(alertTypes).find(x=>b.faults[alertTypes[x][0]])||v.alarm||'漏液',alarm=()=>$('alertType').value
 output=select('alertType',Object.keys(alertTypes).map(x=>[x,x+' · '+alertTypes[x][0]]),e)+
 '<p role="status" id="alarmText">'+(store['01']?.audio?'已收到聲測預約':'使用耳機前請調低音量')+'</p>'+
 row(...['左耳','雙耳','右耳'].map((x,j)=>btn(x,()=>alarmSound(alarm(),j-1))),
 btn('保存音型',()=>{v.alarm=alarm();rec('音型',alarm()+' '+alertTypes[alarm()][1].join('/')+' Hz')}),
 u===12?btn('模擬故障並派修',()=>{let k=alertTypes[alarm()][0];if(confirm('登記 '+k+' 故障並撤回本批下游簽章？')){lockFault(k);v.alarm=alarm();rec('報修',k+' → 14-01')}}):btn('熱測台',()=>stationD('1205')))+
 (u===12?metricsPanel():'')+h2('待修 '+Object.keys(b.faults).length)+Object.keys(b.faults).map(k=>tile(k+' · '+OP[k].n,b.faults[k]+'　前往復歸',()=>openProcess(k))).join('')+
 row(btn('維修工坊',()=>stationD('1401')),btn('音樂室',()=>stationD('0201')),btn('時鐘量測',()=>openProcess('CP-03')))
 }else if(u===3){
 label='行情交叉核對'
 let r=Object.values(b.services).filter(x=>x.code).at(-1)
 output=small('在下方登記收盤快照。僅計市場背景，不回填成本。')+row(btn('日線與同日比較',()=>kline('2317')),btn('鎖存本席出處',()=>{let x=b.services[t];if(!x?.ok)return noteD('請先在本站計算並交接行情');v.source={code:x.code,date:x.date,close:x.input[3],rev:x.id};rec('市場註記',x.code+' '+x.date+' 收 '+x.input[3])}),btn('送研究席',()=>stationD('0502')))+(r?small(r.code+' 最近登記 '+r.date):'')
 }else if(u===4){
 label='查核索引'
 output=para('本批已掛 '+checkCount()+' 張公司分工註記。引用編號與實際借閱分開。')+row(btn('查原集',()=>controlRoom('episodes')),btn('待核名單',()=>{checkFilter='todo';episodeFilter=0;controlRoom('checks')}),btn('架位與借閱',()=>library()),btn('最近掛註',()=>{let k=d.qlog.at(-1)?.k;if(k)openCheck(k);else noteD('尚無記錄')}))
 }else if(u===5){
 label='同工量方案比價'
 let p=store['03']?.source
 output=(p?small('行情註記 '+p.code+' · '+p.date+' · '+p.close):'')+'<div class="fieldgrid">'+num('wu','工作量',v.wu??200)+num('costA','專用晶片固定費',1200)+num('costB','自購固定費',600)+num('costC','租用單價',8)+'</div>'+small('沙盒點數。專用晶片每單位另加 3、自購另加 5，租用無固定費。')+row(btn('比價送議決',()=>{
 const w=n('wu',1),prices=[n('costA'),n('costB'),n('costC')];if(!w||prices.includes(null))return noteD('工量須為正整數，金額不得為負')
 const [x,y,h]=prices;v.wu=w;v.rates=[x/w+3,y/w+5,h];let i=v.rates.indexOf(Math.min(...v.rates));v.choice=['專用','自購','租用'][i];v.rev=b.seq+1;rec('同單位價',v.rates.map(x=>x.toFixed(2)).join(' / ')+' → '+v.choice)
 },'on'),btn('議決席',()=>stationD('0605')))
 }else if(u===6){
 label='單版議決'
 let plan=store['05']
 output=small((plan?.choice?'第 '+plan.rev+' 版 · '+plan.note:'尚未收到比價資料')+' ／ 電力 '+(b.grant||0)+' kW')+row(btn('開比價',()=>stationD('0502')),btn('覆核本版',()=>{
 if(!plan?.choice)return noteD('先向 05 索取可比報價')
 if(v.rev===plan.rev)return noteD('本版已簽，重送不增列')
 v.rev=plan.rev;rec('議決',plan.choice+' · '+plan.rev)
 }),btn('饋線預約',slotDesk),quick('AX-13'))
 }else if(u===7){
 label='值班與輪休'
 output=para((S.extra.rest?'輪休，不能取得新檢修鎖':'值班中')+' · '+timeString())+row(btn(S.extra.rest?'回班':'輪休',()=>{S.extra.rest=!S.extra.rest;rec('出勤',S.extra.rest?'輪休':'值班')}),btn('切換日夜',()=>{S.time=S.time>=1110?480:1200;lighting();rec('輪班',timeString())}),btn('交接補給',()=>stationD('0901')),btn('當班行程',schedule))
 }else if(u===8){
 label='疊層樣材'
 output=select('bomType',[['ABF','ABF 載板'],['BT','BT 基材']],v.scan||'ABF')+row(btn('掃入 ABF 批次',()=>{v.scan=$('bomType').value;v.valid=v.scan==='ABF';rec(v.valid?'領樣':'退件',v.scan+' · '+b.id)}),quick('AB-03'),quick('AB-04'),btn('送攝影棚',()=>stationD('1003')))
 }else if(u===9){
 label='班次餐票'
 if(v.stock==null)v.stock=12
 output=para('杯架 '+v.stock+' ／ 12，借出 '+(v.out||0)+' 杯')+num('cups','領用杯數',4,12)+row(btn('取餐扣杯',()=>{let x=n('cups',1,12);if(!x||v.stock<x||v.out)return noteD('缺杯、輸入錯誤或本批已領。未扣庫存');v.stock-=x;v.out=x;rec('取餐',b.id+' · '+x+' 杯')}),btn('回收全批',()=>{if(!v.out)return noteD('無待回收杯');v.stock+=v.out;v.out=0;rec('回收',v.stock+' 杯在架')}),btn('通知物流',()=>stationD('1101')))
 }else if(u===10){
 label='樣片標記'
 output=small('點方格切換缺陷位置。校準通過才可送到 13 區。')+'<div class="pixels">'+Array.from({length:12},(_,i)=>btn(String.fromCharCode(65+Math.floor(i/4))+(i%4+1),()=>{v.marks=(v.marks||0)^(1<<i);v.sent=null;again()},(v.marks>>i)&1?'on':'')).join('')+'</div>'+row(btn('簽出樣片',()=>{if(!b.services[t]?.ok)return noteD('先在本站計算並交接校準值');v.sent=b.services[t].id;rec('缺陷位',Array.from({length:12},(_,i)=>(v.marks>>i)&1?String.fromCharCode(65+Math.floor(i/4))+(i%4+1):'').filter(Boolean).join('、')||'無')}),btn('複判',()=>stationD('1305')))
 }else if(u===11){
 label='箱號點收'
 output=para('到貨 '+b.id+'-RK · '+(store['01']?.dock||'預設收發口'))+row(btn('掃描接料',()=>{if(v.scan)return noteD('箱號已登記，未重扣');v.scan=b.id+'-RK';rec('收件',v.scan)}),quick('RK-01'),quick('RK-07'),quick('AX-01'))
 }else if(u===13){
 label='遠端試批'
 output=small((store['10']?.sent?store['10'].note:'尚無簽出樣片')+' ／ '+(store['08']?.note||'尚無樣材'))+row(btn('新批號',batchDesk),btn('查看排程',()=>controlRoom('work')),quick('ME-05'),quick('CO-02'),quick('IC-07'))
 }else if(u===21||u===22){
 label='饋線與母排'
 output=para(b.slot+' 槽 · 本批取得 '+b.grant+' kW · 待驗備援 '+(metrics1().backup??'—')+' 秒')+row(btn('預約與釋回',slotDesk),quick('AX-12'),quick('PS-01'),quick('PS-05'),quick('AX-11'))
 }
 return fold(label,output+(v.note?flagBox(v.note):''),!codesAt(t).length&&j===1)
}


function lineMap(){
 // 3 columns keep line labels above 16 px at 360 CSS pixels.
 const names=['','整櫃','晶片','TSV','堆疊','封裝','載板','網路','設計','冷板','排熱','母排','饋線','交付','開機']
 const grid={8:[0,0],3:[1,0],6:[2,0],2:[0,1],4:[1,1],7:[0,2],5:[1,2],9:[0,3],1:[1,3],12:[2,3],10:[0,4],14:[1,4],11:[2,4],13:[1,5]}
 let edges='',boxes=''
 for(let [i,[x,y]]of Object.entries(grid)){
 const a=+i,ok=live(axis(a)),ks=ofEp(a),n=ks.filter(k=>live(k)).length,work=ks.some(k=>!live(k)&&!blocked(k))||ready1(axis(a))
 boxes+='<div style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'">'+btn('<b>'+fmt(a)+' '+names[a]+'</b><small>'+(ok?'✓ 放行':(n+'/'+ks.length))+'</small>',()=>episodeD(a),ok?'on':work?'ready':'quiet',true)+'</div>'
 for(let j of EP[i].out){
 let [u,v]=grid[j],xx=x*100+50,yy=y*100+50,U=u*100+50,V=v*100+50
 let path=a===7&&j===14?'M50 250 H99 V420 H150 V450':a===1&&j===13?'M150 350 H201 V550 H150':a===2||a===6||a===10?'M'+xx+' '+yy+' V'+(V-50)+' H'+U+' V'+V:'M'+xx+' '+yy+' V'+V+' H'+U
 edges+='<path d="'+path+'" fill="none" stroke="'+(ok?'#087967':'#8ba1a1')+'" stroke-width="2.7" stroke-linejoin="round" '+(ok?'':'stroke-dasharray="5 4"')+'/>'
 }
 }
 dpane('S1   /   '+lot().id,'整櫃流向',small('由上往下交接。橙色框可作業，實線表示上游已放行，點站名可查缺項。')+
 '<div class="linemap"><svg aria-hidden="true" viewBox="0 0 300 600" preserveAspectRatio="none">'+edges+'</svg>'+boxes+'</div>'+row(btn('工單',()=>controlRoom()),btn('全部工序',()=>controlRoom('episodes'))))
}
function measureNote(f,a,res){
 if(res.error)return ''
 let [x,y,z1]=a,n=res.val
 let messages={B:()=>['規格','校驗','自檢'].filter((_,i)=>!a[i]).join('、')||'三項均有效',K:()=>n<0?'缺 '+(-n)+' 件':'可保留 '+n+' 件',Y:()=>'隔離 '+(x-n)+' 件，需至少 '+Math.ceil(x*.9)+' 良品',H:()=>Array.from({length:z1},(_,i)=>'L'+(i+1)+' '+Math.floor(x*y**(i+1))).join(' · ')+'，實際驗收另看 ME-08',T:()=>'容許 '+dround(y*.98)+' – '+dround(y*1.02),C:()=>'每機 '+Math.floor(y/z1)+' 件，缺口 '+Math.max(0,40-n),R:()=>'尚缺 '+(18-x)+' 運算盤，'+(9-y)+' 交換盤',J:()=>'待補 '+Math.max(0,72-x)+' 顆同版良晶',N:()=>'距 300 Gb/s 餘 '+dround(n-300),D:()=>'逾時 '+Math.max(0,n-8)+' 小時',U:()=>'攤提 '+dround(x/y)+' ＋ 變動 '+z1,W:()=>'相對 100 kW 餘 '+dround(n-100)+' kW',P:()=>'可用總額 '+dround(x*y)+' kW，已用 '+z1+' kW',E:()=>'備援缺口 '+Math.max(0,dround(60-n))+' 秒',V:()=>'此值僅供單一支路，總額另見 AX-11',G:()=>'已簽 '+y+' / '+x,F:()=>'本時窗淨取水 '+n+' L/h'}
 return messages[f]?small(messages[f]()):''
}


const BNotes={
'RK-02':'軌長一致 扣具到位 滑動正常','RK-06':'座型相符 方向鍵正確 插座完好','RK-08':'端點表同版 導通有效 無錯接','IC-02':'光罩版次一致 清潔已簽 盒體完好','ZSI-02':'工序順序正確 清潔批號一致 無缺站','ZTS-01':'晶圓同批 清洗已簽 表面無異常','ZTS-03':'支撐片相容 治具在效期 貼合無裂損','ZTS-04':'卡座相合 探針校驗有效 接點正常','HB-01':'記憶體類型相符 分流表已簽 無混批','ZPK-02':'清潔機已綁定 履歷同批 無殘留','CO-06':'上蓋版本一致 治具有效 接觸正常','ZPK-04':'序號唯一 槽別覆核 通道暢通','AB-04':'材料類別相符 物料表同版 無混料','NW-02':'端子配置吻合 圖面已核 接點無短路','ZOP-07':'板號相符 密度規格有效 無斷路','ZOP-08':'選型已核 介面相容 測試正常','AI-01':'權利範圍相符 委託版本一致 授權有效','AS-07':'參考板同版 介面相容 試機通過','LC-01':'壓合料號一致 檢查已簽 冷板完整','LC-02':'插合到底 感測器已校驗 無漏液','LC-04':'沖洗同批 換濾材已簽 流路暢通','IM-01':'介質相容或旁路 方案已簽 異常已排除','PS-02':'直流方案一致 母線相容 無混用','ZPW-02':'遙測序號一致 回報有效 無錯碼','GP-05':'聯鎖回報一致 模擬狀態已核 無故障票','DC-02':'工廠電源同版 試驗已簽 無告警','DC-04':'封條齊全 箱號吻合 無破損','DC-06':'管路相符 沖洗已簽 無洩漏','CL-06':'服務等級相符 驗收已簽 事件已結案','DC-08':'交接清單同批 證據齊全 無開放故障','CP-01':'資產標籤相符 心跳有效 無告警','CP-02':'控制器版本一致 回應碼已核 未逾時','CP-04':'版本准用 簽章相符 自檢正常','CP-05':'晶片身分相符 里程碑已核 啟動正常','CP-07':'資產標籤一致 回報已簽 健康狀態正常'}
function annotationTargets(k){
 let a=QC[k];return a.es.map(e=>OP[a.aim].e===+e?a.aim:axis(e))
}
function importDrafts(b,txt){
 let lines=txt.replace(/^\uFEFF/,'').trim().split(/\r?\n/),found=new Set(),temp={}
 if(lines.shift()?.trim()!=='lot,node,model,values')throw Error('首行必須是 lot,node,model,values')
 if(lines.length<1||lines.length>137)throw Error('請提供 1 至 137 筆讀值')
 for(let [i,line]of lines.entries()){
  let row=line.split(',').map(x=>x.trim()),[id,k,f,a]=row,m='第 '+(i+2)+' 列 '
  if(row.length!==4||!a)throw Error(m+'欄位數或讀值錯誤')
  if(id!==b.id||!stages.includes(k)||OP[k].f!==f||f==='G'||found.has(k))throw Error(m+'工單、工序、模型或重複碼有誤')
  let input=a.split('|').map(x=>x.trim()===''?null:Number(x)),x=calculate(f,input)
  if(x.error)throw Error(m+x.error)
  found.add(k);temp[k]=input
 }
 Object.assign(b.draft,temp);b.imported=Object.assign(b.imported||{},temp);b.log.push({id:serial(b),node:'CSV',state:'量測草稿匯入',count:found.size,when:new Date().toISOString()})
 updateD();return found.size
}
function csvDesk(){
 const b=lot()
 dpane('D01   /   CSV · '+b.id,'批次量測讀值',para('以目前工單匯出 137 站基準，修改末欄後匯入。可只留需要重驗的工序。每站依畫面從左至右用 | 分隔數字，判定是填 1、否填 0。')+
 small('UTF-8 · 禁止混批、同站重複、超限、缺欄或預填放行簽章。任一列錯誤則整份退回。只寫入草稿，須逐站覆核。')+
 '<pre>lot,node,model,values\n'+b.id+',RK-01,K,99|100\n'+b.id+',RK-02,B,1|0|1</pre>'+
 row(btn('下載基準 CSV',()=>{
 let data=['lot,node,model,values',...stages.filter(k=>OP[k].f!=='G').map(k=>[b.id,k,OP[k].f,gen(k).join('|')].join(','))].join('\r\n'),l=document.createElement('a')
 l.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv'}));l.download=b.id+'-readings.csv';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),1200)
 }),btn('匯入讀值',()=>$('readings').click(),'on'),btn('回工單',()=>controlRoom()))+'<input id="readings" type="file" accept=".csv" hidden><div id="dmsg" role="status"></div><div id="imports"></div>')
 $('readings').onchange=async e=>{
  try{let f=e.target.files[0];if(!f)return;if(f.size>100000)throw Error('請使用 100 KB 以內的量測表')
   let txt=await f.text();if(b!==lot()||!$('imports'))return
   let n=importDrafts(b,txt);noteD('已載入 '+n+' 筆草稿，未變更現有簽章。')
   $('imports').innerHTML=Object.keys(b.draft).map(nodeLink).join('')
  }catch(err){noteD('退回 · '+err.message)}
  finally{e.target.value=''}
 }
}

