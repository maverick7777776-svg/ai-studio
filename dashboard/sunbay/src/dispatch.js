let productionTab='work',filterD='',episodeFilter=0,zoneFocus='',checkFilter='all'
const stLabel=k=>live(k)?'已放行':lot().faults[k]?'故障':lot().records[k]?.state==='隔離'?'隔離':blocked(k)?'待前置':lot().draft[k]?'草稿':lot().records[k]?.state||'可操作'
const statusEl=s=>'<span class="pill '+(['已放行','已掛註','相符'].includes(s)?'green':['故障','隔離','過期','缺欄'].includes(s)?'red':'')+'">'+safe(s)+'</span>'
const pTag=(n,t)=>'<div class="datum"><small>'+safe(t)+'</small><b>'+safe(n??'—')+'</b></div>'
const dpane=(id,name,content,wide=false)=>show(id,name,'<div class="dispatch">'+content+'</div>',wide)
const fold=(name,html,open=false)=>'<details '+(open?'open':'')+'><summary>'+safe(name)+'</summary>'+html+'</details>'
function nodeLink(k){
 let o=OP[k];return btn('<span>'+safe(k+'　'+o.n)+'</span>'+statusEl(stLabel(k))+'<small>'+safe(portName(o.t)+' '+resource(o.t).n+'　'+who1(o.t))+'</small>',()=>openProcess(k),'taskline',true)
}
function quick(k){return btn((live(k)?'✓ ':'')+k+' '+OP[k].n,()=>openProcess(k),live(k)?'passed':'')}
function checkLink(k){
 let v=QC[k],x=initD().evidence[k]
 return btn('<span>'+k+'　'+safe(v.n)+'</span>'+statusEl(x?.ok?'已掛註':x?'缺欄':'待核')+'<small>'+safe(v.work)+' · '+safe(v.aim)+'</small>',()=>openCheck(k),'taskline',true)
}
function stationLink(t){
 let all=codesAt(t),ev=cardsAt(t),st=stationLock(t),n=all.filter(k=>live(k)).length
 return tile(portName(t)+'　'+resource(t).n,(st||Z1[roomCode(t)].acts[+unitCode(t)-1])+'　'+(all.length?n+'/'+all.length+' 工序':'')+(ev.length?ev.length+' 張查核':'')+(lot().services[t]?.ok?' · 已登記':''),()=>stationD(t))
}
function goStation(t){
 let r=+roomCode(t),targetItem=resource(t)
 if(z.id!==r)enter(r)
 if(inspectOnly)view('view')
 selectObj(targetItem);glance=0
}
function atStation(t){goStation(t);follow(resource(t),()=>{view('close',player.p.slice());yaw=towards[resource(t).side]+.41;zoom=mobile()?1.7:1.13;camDirty=true;note(portName(t)+' · '+resource(t).n+'　點標籤操作')})}
function rank1(k){let a=OP[k],d=QC[k],t=(a||d).t;return [k,(a||d).n,portName(t),R[+roomCode(t)].name,resource(t).n,who1(t),a?.u||d?.work].join(' ').toLowerCase()}
function prodSearch(term){
 if(!term)return ''
 let s=term.toLowerCase();return stages.filter(k=>rank1(k).includes(s)).map(nodeLink).join('')+cards1.filter(k=>rank1(k).includes(s)).map(checkLink).join('')
}
function metricsPanel(){
 let b=lot(),v=metrics1(b),q=done1(),pct=Math.round(q*100/151)
 return '<section class="summary1"><div class="ordinal"><b>'+b.id+'　'+(b.receipt?'已交付':'整櫃工單')+'</b><b>'+q+' / 151</b></div><div class="meter"><i style="width:'+pct+'%"></i></div><div class="dataGrid">'+pTag(v.power,'取得 kW')+pTag(v.heat,'移熱 kW')+pTag(v.link,'Gb/s')+pTag(v.backup,'備援秒')+'</div></section>'
}
function controlRoom(tab='work',term=''){
 productionTab=tab;filterD=term
 let b=lot(),d=initD(),n=next1(),summary=metricsPanel(),rr=z.no,rec=b.log.at(-1)
 let tabs=row(...[['work','工單'],['episodes','14 集'],['checks','查核 '+checkCount()],['stations','工位'],['history','紀錄']].map(([v,s])=>btn(s,()=>{episodeFilter=0;controlRoom(v)},tab===v?'on':'')))
 let body=''
 if(tab==='work'){
 let issues=stages.filter(k=>b.faults[k]||b.records[k]?.state==='隔離')
 body=(b.receipt?flagBox('已交付一櫃　回執 '+b.receipt):n?tile('下一站　'+n+' '+OP[n].n,portName(OP[n].t)+'　'+OP[n].u,()=>openProcess(n),'on'):'')+
 row(btn('整櫃流向',lineMap),btn('匯入量測',csvDesk),btn('切換／新工單',batchDesk),btn('饋線預約',slotDesk),btn('匯出履歷',exportD))+
 queuePanel()+(issues.length?h2('需要處理')+issues.map(nodeLink).join(''):'')+
 (rec?small('最近事件　'+(rec.node||'')+'　'+rec.state+'　'+rec.id):small('預填數值是可調整的模擬工單。試算後覆核送出，故障與重測會影響後站。'))+
 (Z1[rr]?h2(rr+' '+Z1[rr].tag)+para(Z1[rr].brief)+'<div class="cards">'+z.items.slice(0,5).map(t=>stationLink(rr+t.k)).join('')+'</div>':'')+
 row(btn('原園區 645 節點',()=>chains()),btn('待辦與日程',tasks),btn('存檔與設定',settings))
 }else if(tab==='episodes'){
 body=row(btn('整櫃流向',lineMap))+'<input id="dsearch" placeholder="工序代碼、材料、角色、區域" aria-label="搜尋工序" value="'+safe(term)+'"><div id="dList"></div>'
 }else if(tab==='checks'){
 body=small('查核只掛分工註記，與工序簽章分開。93 家集內、13 家補充，另列通路。')+'<input id="dsearch" aria-label="搜尋企業" placeholder="公司、股票代碼、查核卡" value="'+safe(term)+'">'+row(select('epSelect',[[0,'全部集數'],...batchKeys.map(e=>[+e,'EP '+fmt(e)+' '+EP[e].n]),[-1,'月報補充']],episodeFilter),select('checkSelect',[['all','所有狀態'],['todo','待核與缺欄'],['done','已掛註']],checkFilter))+'<div id="dList"></div>'
 }else if(tab==='stations'){
 body=h2('第一季　16 區 · 80 主工位')+'<div class="cards">'+Object.keys(Z1).sort().map(i=>tile(i+'　'+R[+i].name,Z1[i].tag+'　'+stages.filter(k=>roomCode(OP[k].t)===i).length+' 節點',()=>{enter(+i);stationD(i+'01')})).join('')+'</div>'
 }else{
 body=row(btn('匯出完整 JSON',exportD),btn('工單管理',batchDesk))+small('本批最後 60 筆，匯出包含歷次簽章、前版、故障與查核欄位。')+
 b.log.slice(-60).reverse().map(x=>fold((x.id||'')+'　'+(x.node||'')+'　'+x.state,'<pre>'+safe(JSON.stringify(x,null,2))+'</pre>'+(OP[x.node]?quick(x.node):''))).join('')+
 h2('全域查核紀錄')+d.qlog.slice(-30).reverse().map(x=>tile(x.k+' · '+x.val+'/3　'+x.actor,'第 '+x.rev+' 版　'+x.when,()=>openCheck(x.k))).join('')
 }
 dpane('SUNBAY   /   S1     ·     D01','生產調度',summary+tabs+body,true)
 if($('dsearch')){
  let render=()=>{
   filterD=$('dsearch').value.trim().toLowerCase()
   if(tab==='checks'){
    let list=cards1.filter(k=>rank1(k).includes(filterD)&&(!episodeFilter||(episodeFilter<0?!QC[k].es.length:QC[k].es.includes(episodeFilter)))&&(checkFilter==='all'||(!!d.evidence[k]?.ok)===(checkFilter==='done')))
    $('dList').innerHTML=h2('查核清單 · '+list.length)+'<div class="cards">'+list.map(checkLink).join('')+'</div>'
   }else if(filterD)$('dList').innerHTML=stages.filter(k=>rank1(k).includes(filterD)).map(nodeLink).join('')||para('無符合工序')
   else $('dList').innerHTML='<div class="cards">'+batchKeys.map(e=>{let keys=[...ofEp(e),axis(e)],count=keys.filter(k=>live(k)).length;return tile('EP '+fmt(e)+'　'+EP[e].n+'　'+count+'/'+keys.length,(EP[e].dep.length?'前置 '+EP[e].dep.map(fmt).join('、'):'可獨立開單')+'　'+portName(EP[e].t),()=>episodeD(+e),count===keys.length?'on':'')}).join('')+'</div>'
  }
  $('dsearch').oninput=render
  if(tab==='checks'){$('epSelect').onchange=e=>{episodeFilter=+e.target.value;render()};$('checkSelect').onchange=e=>{checkFilter=e.target.value;render()}}
  render()
 }
}
function batchDesk(){
 const d=initD()
 dpane('S1   /   WORK ORDERS','工單管理',row(btn('新增一櫃工單',newLot,'on'),btn('回調度台',()=>controlRoom()))+small('工序、預約、退件按批隔離。企業查核與實體檢修鎖跨批共用。')+d.lots.map((b,i)=>tile(b.id+'　'+(b.receipt?'交付 '+b.receipt:done1(b)+'/151'),b.slot+' 槽　已保留 '+b.grant+' kW',()=>{d.i=i;updateD();controlRoom()},d.i===i?'on':'')).join(''))
}
function slotDesk(){
 let b=lot(),d=initD()
 dpane('22-03   /   '+b.id,'饋線容量與排隊',para('每時段 120 kW，每櫃申請 100 kW。AX-12 覆核時扣帳。釋放會撤回本單供電與交付許可。')+
 row(...['A','B','C'].map(s=>btn(s+' 槽 · 餘 '+(120-d.lots.filter(x=>x.slot===s).reduce((n,t)=>n+t.grant,0)),()=>{if(b.grant)return noteD('先釋回舊預約才能換時段');d.jobs=d.jobs.filter(x=>x!==b.id);b.slot=s;updateD();slotDesk()},b.slot===s?'on':'')))+
 flagBox('本單 '+b.slot+'　已取得 '+b.grant+' kW　／　候位 '+(d.jobs.join('、')||'無'))+
 row(btn('前往 AX-12',()=>openProcess('AX-12'),'on'),b.grant?btn('釋回並撤證',()=>{if(confirm('釋放此單容量並撤回上下游相關簽章？')){revoke1('AX-12','退回容量');updateD();slotDesk()}}):'',d.jobs.includes(b.id)?btn('取消候位',()=>{d.jobs=d.jobs.filter(id=>id!==b.id);updateD();slotDesk()}):'',btn('切換工單',batchDesk),btn('回調度台',()=>controlRoom()))+'<p id="dmsg" role="status"></p>')
}
function exportD(){
 const f=new Blob([JSON.stringify({edition:'D01',time:new Date().toISOString(),...initD()},null,2)],{type:'application/json'})
 let a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=lot().id+'-履歷.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function episodeD(e){
 let a=EP[e],ks=ofEp(e),q=cards1.filter(k=>QC[k].es.includes(e))
 dpane('EP '+fmt(e)+'   /   '+lot().id,a.n,para(a.b)+row(btn('全部集數',()=>controlRoom('episodes')),btn('調度台',()=>controlRoom()),btn('本集查核 '+q.length,()=>{episodeFilter=e;checkFilter='all';controlRoom('checks')}))+
 (a.dep.length?small('先決放行')+row(...a.dep.map(i=>quick(axis(i)))):'')+nodeLink(axis(e))+h2('工序 · '+ks.filter(k=>live(k)).length+'/'+ks.length)+'<div class="cards">'+ks.map(nodeLink).join('')+'</div>'+row(...a.out.map(i=>btn('→ EP '+fmt(i)+' '+EP[i].n,()=>episodeD(i))))+
 fold('作者索引與查證範圍',para('2026-12-22 · 依免費總表、工作區筆記與公開資料設計。原片與海外名單未逐段核清。'+([8,9].includes(e)?'報告讀至公開段。':'付費內容跳過。'))+row(link('原影片',a.links[0]),link('原報告',a.links[1]))),true)
}
function noteD(s){if($('dmsg')){$('dmsg').textContent=s;$('dmsg').scrollIntoView({block:'nearest'})}else note(s)}
function dActions(t){
 return row(btn('現場定位',()=>atStation(t)),btn('設備與檢修',()=>details(resource(t))),btn('工位',()=>stationD(t)),btn('調度台',()=>controlRoom()))
}
function fieldForm(f,values,lock=false,labels){
 return '<div class="fieldgrid">'+numSpecs[f].map(([lab,min,max],i)=>{
 let s=labels?.[i]||lab,id='pv'+i
 return '<label for="'+id+'">'+safe(s)+(f==='B'?select(id,[[1,'是'],[0,'否']],values[i]):f==='H'&&i===2?select(id,[[8,'8 層'],[12,'12 層']],values[i]):'<input type="number" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+(isWhole(f,i)?'1':'any')+'" id="'+id+'" value="'+safe(values[i])+'" '+(lock?'readonly':'')+' >')+'</label>'
 }).join('')+'</div>'
}
function formValues(f){return numSpecs[f].map((_,i)=>{let a=$('pv'+i).value;return a.trim()===''?null:Number(a)})}
function reportMeasure(f,x){
 return x.error?'<div class="hold">'+safe(x.error)+'</div>':'<div class="'+(x.ok?'accept':'hold')+'"><b>'+safe(x.val)+' '+safe(x.u)+'</b>　'+(x.ok?'符合條件':'未達門檻')+small(FORM[f][7])+'</div>'
}
function openProcess(k,notice=''){
 let o=OP[k],t=o.t,b=lot(),rec=b.records[k],f=o.f,why=blocked(k),m=FORM[f],saved=b.draft[k]||rec?.input,vals=f==='G'?gen(k):saved||gen(k),labels=BNotes[k]?.split(' ')||null
 goStation(t)
 let reviewer=cast.find(a=>a.id&&a.home===z.id&&a.role!==resource(t).role)?.name||'第二席'
 const idle=live(k)?'已放行':stLabel(k)
 let warnings=why?'<div class="hold">'+safe(why)+row(...checksFor(k).filter(x=>!live(x)).map(quick))+'</div>':''
 const tags=Array.from(new Set([...o.co,...cards1.filter(a=>annotationTargets(a).includes(k))]))
 let parts=checksFor(k)
 const xf=f==='G'?D1.interfaces[o.e-1]:null, pack=xf&&ready1(k)?contract(k):null
 const port=xf?fold('交接單 · '+(o.out.join(' / ')||'01-05'),para(xf[1])+small(xf[2])+(pack?.err?flagBox(pack.err):'')+'<pre>'+safe(pack?JSON.stringify(live(k)?rec.transfer:pack.payload,null,2):xf[0])+'</pre>',!!pack?.err):''
 let recInfo=(b.draft[k]?flagBox('草稿讀值 · 覆核才會改變簽章'):'')+(rec?small('第 '+rec.rev+' 版　'+rec.id+'　'+rec.state+'　'+(rec.reason||rec.reviewer||'')):'')
 dpane('EP '+fmt(o.e)+'　/　'+b.id+'　/　'+portName(t),k+'　'+o.n,
 '<div class="ordinal">'+statusEl(idle)+small(resource(t).n+'　'+who1(t))+'</div>'+warnings+recInfo+
 (notice?flagBox(notice):'')+h2(o.u)+fieldForm(f,vals,f==='G',labels)+small(m[2])+'<div id="dout" aria-live="polite"></div>'+port+
 '<div id="dmsg" role="status"></div>'+
 (!why?row(btn('試算',()=>paint(),'linecalc'),btn('保存草稿',()=>{b.draft[k]=formValues(f);updateD();noteD('草稿已保存，未改變放行狀態')}),btn('送交'+reviewer+'覆核',()=>submit(),'on commit')):'')+
 (padQueue().some(q=>q.id===b.id&&q.key===k)?row(btn('取消候位',()=>{dequeue(k);updateD();openProcess(k)})):stationLock(t)||heldBy(k)?row(btn('保存讀值並排隊',()=>{b.draft[k]=formValues(f);waitForPad(k)})):'')+
 (b.faults[k]?row(btn('維修復歸，再量測',()=>{if(stationLock(t))return noteD(stationLock(t));lockFault(k,false);openProcess(k)},'on')):'')+
 (live(k)?row(...o.out.map(quick),next1()?btn('下一個可操作站',()=>openProcess(next1()),'on'):btn('查看交付回執',()=>controlRoom('history'),'on')):'')+
 (k==='AX-13'&&b.receipt?row(btn('01-05 交付存證',()=>stationD('0105'),'on')):'')+
 (k==='AX-12'?row(btn('查容量／換時段',slotDesk)):'')+
 fold('製程風險與重測',para(o.bad)+small('模擬量測值，非真廠生產參數。'+m[1])+row(...(f==='G'?[]:[btn('重載基準',()=>loadValues(gen(k))),btn('代入異常樣本',()=>loadValues(m[5].split(',').map(Number)))]),!b.faults[k]?btn('登記故障',()=>{if(confirm('撤回此站及受影響的下游簽章？')){lockFault(k);openProcess(k)}}):'')+small('重測會使下游舊版失效，歷次輸入留存在工單紀錄內。'))+
 fold('上游 '+parts.length+'　下游 '+o.out.length,h2('輸入簽章')+(parts.length?parts.map(x=>{let y=b.records[x];return tile(x+' '+OP[x].n,y?y.state+' · '+y.id+' · '+(y.val??'')+' '+(y.u||''):'未收件',()=>openProcess(x))}).join(''):para('新工單'))+h2('送往')+(o.out.map(nodeLink).join('')||small('01-05 交付回執')))+
 (tags.length?fold('分工查核　'+tags.filter(k=>initD().evidence[k]?.ok).length+'/'+tags.length,tags.map(checkLink).join('')):'')+
 row(btn('EP '+fmt(o.e)+' 全流程',()=>episodeD(o.e)),btn('本批履歷',()=>controlRoom('history')))+dActions(t))
 function paint(){let x=calculate(f,formValues(f));$('dout').innerHTML=reportMeasure(f,x)+measureNote(f,formValues(f),x)+(x.ok||x.error?'':small(o.bad));return x}
 function loadValues(v){v.forEach((x,i)=>$('pv'+i).value=x);paint();$('dout').scrollIntoView({block:'center'})}
 function submit(){
  let vv=formValues(f),x=paint()
  if(x.error)return
  if(live(k)&&JSON.stringify(rec.input)!==JSON.stringify(vv)&&!confirm('變更已簽讀值會撤回下游簽章，確認重測？'))return
  let r=register1(k,vv,true,b.id+'/'+k+'/'+(rec?.rev||0)+'/'+vv.join('-'),JSON.stringify(b.imported?.[k])===JSON.stringify(vv)?'CSV 量測':f==='G'?'系統簽章':'本機模擬讀值')
  if(r.error)return noteD(r.error)
  openProcess(k,r.ok?(b.receipt?'一櫃交付完成 · '+b.receipt:'簽章有效 · '+r.id):'已隔離 · '+o.bad)
 }
 numSpecs[f].forEach((_,i)=>$('pv'+i).oninput=paint);paint()
}
function openCheck(k){
 let a=QC[k],t=a.t,d=initD(),rec=d.evidence[k],ref=a.es.join('、')||'月報增補',code=a.n.split(' ').at(-1)
 goStation(t)
 let parent=OP[a.aim],options=Array.from(new Set([a.work,...[5,27,55].map(n=>QC[cards1[(cards1.indexOf(k)+n)%107]].work)])).sort()
 let epRefs=Array.from(new Set([ref,'月報增補',...a.es.map(e=>String(e)),String((a.fit+5)%14+1),'1、2、3'])).sort()
 dpane('查核  /  '+portName(t)+'　'+who1(t),k+'　'+a.n,
 (rec?flagBox((rec.ok?'已附分工註記':'退回，缺少或不符的欄位有 '+['代碼','分工','原集'].filter((s,i)=>!rec.inputs[i]).join('、'))+'　'+rec.val+'/3 · 第 '+rec.rev+' 版'):'')+
 para(a.flag+'　·　'+a.work)+small('原集標記　'+ref+'　／　2026-12-22　·　工作區名單')+
 row(link('分工來源','https://learninvest.co/monthly/2026-12-ai-rack-14-stations'),link('企業查核入口',a.url))+
 small('僅核對本機名單的三欄一致性。未證實訂單，原片與海外名單待核。')+
 '<label>登錄股票代碼<input id="corpcode" inputmode="numeric" value="'+safe(rec?.code||'')+'" maxlength="8" placeholder="四位數代碼"></label>'+
 '<label>業務範圍'+select('corpwork',[['','未填'],...options.map(s=>[s,s])],rec?.role||'')+'</label><label>來源集別'+select('corpsource',[['','未填'],...epRefs.map(x=>[x,x])],rec?.ref||'')+'</label>'+
 '<div id="dmsg" role="status"></div>'+row(btn('載入名單欄位',()=>{$('corpcode').value=code;$('corpwork').value=a.work;$('corpsource').value=ref;noteD('已帶入三欄，請比對上方證據再送出')}),btn('查核並存證',()=>{let x=cardReview(k,$('corpcode').value,$('corpwork').value,$('corpsource').value);if(x.error)return noteD(x.error);openCheck(k)},'on checkCommit'))+
 (a.es.length?fold('逐集掛接 · '+a.es.length,row(...annotationTargets(k).map(quick))):'')+
 row(btn('附註點 '+a.aim+' '+parent.n,()=>openProcess(a.aim)),btn('查核清單',()=>controlRoom('checks',filterD)),btn('下一張待核',()=>{let i=cards1.indexOf(k);let next=cards1.slice(i+1).concat(cards1.slice(0,i+1)).find(x=>!d.evidence[x]?.ok);if(next)openCheck(next);else controlRoom('checks')}))+dActions(t))
}
function stationD(t){
 goStation(t)
 let b=lot(),a=Z1[z.no],v=resource(t),f=a.f,ks=codesAt(t),cs=cardsAt(t),prev=b.services[t],values=prev?.input||FORM[f][3].split(',').map(Number),why=stationLock(t),act=a.acts[+v.k-1]
 let snapshot=f==='M',q='2317'
 dpane(b.id+'  /  '+z.name+'  /  '+portName(t),v.n,(t==='0105'&&b.receipt?flagBox('交付存證 '+b.receipt+'　整櫃 '+b.records['AX-13'].transfer.rackSerial)+quick('AX-13'):'')+para(who1(t)+'　·　'+act)+small(a.bridge)+
 (why?flagBox(why):'')+row(btn('走到操作面',()=>atStation(t)),btn('設備與檢修',()=>details(v)),btn('調度台',()=>controlRoom(),'on'))+
 deskTools(t)+
 (ks.length?h2('工序與放行　'+ks.filter(k=>live(k)).length+' / '+ks.length)+ks.map(nodeLink).join(''):'')+
 (cs.length?fold('查核卡　'+cs.length,cs.map(checkLink).join('')):'')+
 fold(a.tag+'　/　'+act,small(a.brief)+
 (prev?small('最近登記　'+prev.id+'　'+(prev.ok?'已交接':'已退件')+'　'+prev.val+' '+prev.u):'')+
 (snapshot?row(select('dStock',Object.keys(market).map(i=>[i,i+' '+tickerNames[i]]),q),select('dDay',prices(q).map(x=>[x[0],x[0]]),prices(q).at(-1)[0]))+small('持股 8 檔 · FinMind 日 K 快照至 2026-12-24 · 非即時'):'')+
 fieldForm(f,values,snapshot)+small(FORM[f][2])+'<div id="sout"></div><div id="dmsg" role="status"></div>'+
 row(btn('計算並交接',()=>{
 let x=paint();if(x.error||stationLock(t))return noteD(stationLock(t)||x.error)
 if(t==='0801'&&b.shop?.['08']?.valid===false)return noteD('樣材錯配，請重掃 ABF')
 let obj={input:formValues(f),...x,id:serial(b),actor:who1(t),station:portName(t),task:act,when:new Date().toISOString(),node:portName(t),state:x.ok?'服務交接':'退件',to:a.bridge}
 if(snapshot)Object.assign(obj,{code:$('dStock').value,date:$('dDay').value})
 b.services[t]=obj;b.log.push(obj);record(v,act+' · '+x.val+' '+x.u+' · '+obj.state);updateD();noteD(obj.id+' '+obj.state+'　'+(x.ok?a.bridge:a.bad))
 },'on recordService'),z.id<=14&&z.id!==13?btn('原用設備',()=>activity(v)):'',snapshot?btn('開日 K',()=>kline($('dStock').value)):'')+small('退件規則　'+a.bad),!ks.length)+
 h2('本區操作面')+row(...z.items.slice(0,5).map(x=>btn(x.k+' '+x.n,()=>stationD(z.no+x.k),x===v?'on':''))))
 function paint(){
 if(snapshot){let row1=prices($('dStock').value).find(x=>x[0]===$('dDay').value)
 if(!row1){$('sout').innerHTML=flagBox('缺交易日，禁止補值');return {error:'缺資料'}}
 row1.slice(1).forEach((x,i)=>$('pv'+i).value=x)}
 let x=calculate(f,formValues(f));$('sout').innerHTML=reportMeasure(f,x)+measureNote(f,formValues(f),x);return x}
 if(snapshot)$('dStock').onchange=$('dDay').onchange=paint
 numSpecs[f].forEach((v,i)=>$('pv'+i).oninput=paint);paint()
}
function stationEntry(t){
 if(!Z1[z.no]||!t.op||!(+t.k<=5))return ''
 let code=z.no+t.k,ks=codesAt(code),cs=cardsAt(code)
 return tile('S1　'+Z1[z.no].acts[+t.k-1],(ks.length?ks.filter(k=>live(k)).length+'/'+ks.length+' 工序　':'')+(cs.length?cs.length+' 張查核卡　':'')+'開啟現場工單',()=>stationD(code),'on')
}
const lampBank=[]
function dataDisplay(c,t){
 const id=z.no+t.k,ks=codesAt(id),cs=cardsAt(id),a=Z1[z.no],b=lot(),p=ks.find(k=>!live(k,b))||ks.at(-1)
 let item=b.services[id],nr=ks.filter(k=>live(k,b)).length,good=cs.filter(k=>initD().evidence[k]?.ok).length
 c.fillStyle='#0c2933';c.fillRect(0,0,480,280)
 print(c,b.id+'    /    '+portName(id)+'   '+a.tag,20,34,25,'#83e4c3',437)
 print(c,p?p+'  '+OP[p].n:a.acts[+t.k-1],20,86,36,milk,438)
 let n=ks.length?nr:cs.length?good:item?.ok?1:0,m=ks.length||cs.length||1
 print(c,n+' / '+m,20,153,45,'#ffcf77');print(c,stationLock(id)?'檢修中':p?stLabel(p):cs.length?'分工查核':item?item.state:'等待工單',260,153,26,glass,194)
 c.fillStyle='#355764';c.fillRect(20,193,435,13);c.fillStyle='#60e1bb';c.fillRect(20,193,435*n/m,13)
 let prev=b.log.slice().reverse().find(x=>x.station===portName(id))
 print(c,prev?prev.node+'  '+prev.state+'  '+(prev.val??'')+' '+(prev.u||''):t.n+'  /  '+t.power+' W',20,244,23,milk,436)
}
function syncStation(){
 for(let [v,o,screen] of lampBank){
 let t=z.no+v.k,ks=codesAt(t),last=lot().services[t]
 if(screen){let map=o.material.map,cv=map.image;dataDisplay(cv.getContext('2d'),v);cv._pixels=null;map.needsUpdate=true;continue}
 let bad=stationLock(t)||ks.some(k=>lot().faults[k]||lot().records[k]?.state==='隔離')||last&&!last.ok
 o.material=mat(bad?'#ff583d':ks.length&&ks.every(k=>live(k))||last?.ok?'#6ef3a8':'#ffcc67',false)
 }
}
function dFixtures(g,t,w,d,h){
 if(!Z1[z.no]||!(+t.k<=5))return
 let x=-w*.35,ht=h+.025
 if(['desk','scope','deck'].includes(t.type))ht=.846
 if(['table','bench','round'].includes(t.type)){
 let p=group(g,w*.18,.796,0,.13),r=Math.min(w*.47,d*.69,.83)
 if([8,13,14,11].includes(z.id)){
  cube(p,0,.02,0,r,.039,r*.65,'#226757')
  for(let j=-2;j<=2;j++){cube(p,j*.153*r,.051,-.075*r,r*.113,.028,.21*r,black);for(let s of [-1,1])cube(p,j*.153*r,.054,.058*r*s-.075*r,.09*r,.024,.017,brass)}
  for(let j=0;j<11;j++)cube(p,(-.39+j*.076)*r,.045,r*.254,.03*r,.011,.1*r,brass)
 }else if(z.id===4){for(let j=0;j<3;j++)cube(p,0,.04*j,0,r*.55,.04,r*.6,[coral,blue,milk][j])}
 }
 if(['camera','sofa','bed','lamp','curve','piano','access','sink'].includes(t.type))return
 let o=cube(g,x,ht,.02,Math.min(.24,w*.23),.041,.093,brass,false);o.userData.live=true;lampBank.push([t,o,0])
}
