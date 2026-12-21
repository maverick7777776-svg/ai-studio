// Applied activities use the same addresses and save as the production line.
function record(t,value){
 const line={key:tag(t),day:S.day,time:timeString(),value}
 S.tickets.unshift(line);if(S.tickets.length>180)S.tickets.length=180
 S.extra['record'+line.key]=line;tick(t);log(line.key+'　'+value)
}
function takeTask(t,owner,subject){
 S.tasks.push({n:owner+' • '+subject,ok:false});record(t,'派予 '+owner+' '+subject);tasks()
}
const infeed={1:[5],2:[8],3:[5],4:[5],5:[3,4,21,22,23,24,25,26],6:[3,5],7:[9],8:[5],9:[7],10:[8],11:[15,16,17,18,19,20],12:[20,21],13:[1,4],14:[12,20],15:[11],16:[11],17:[11],18:[11],19:[11],20:[15,16,17,18,19],21:[24,25,26],22:[23],23:[25],24:[22],25:[23,24],26:[24]}
function feed(t){
 let body=flagBox(z.link)+small('下列為本機工作紀錄，未交批次可以先去上游操作。')
 for(let id of infeed[z.id]){
 let v=S.extra['batch'+id],r=R[id]
 body+=tile(r.no+'　'+r.name,v?v.lot+'　'+v.input+' → '+v.output:'尚無批次 · 前往上游',()=>{if(!v){enter(id);details(z.items[0]);return}
 let k='import'+z.no
 S.extra[k]=Object.assign({},v);record(t,'引用上游 '+v.lot);details(t)},v?'on':'')
 }
 show(tag(t),'上游交接單',body+h2('近期紀錄')+(S.tickets.slice(0,15).map(q=>para('D'+q.day+' '+q.key+' '+q.value)).join('')||small('尚無工位交接'))+btn('回工作站',()=>details(t)))
}
function keyboardRoom(t){
 let bpm=S.extra.tempo||90,ticks=S.extra.notes||[],last=0,stamp=0
 show(tag(t),'鋼琴練習與節拍',small('先選拍速，再彈琴。保留最近 32 次琴鍵與落拍間隔。')+row(...[72,90,105,128].map(k=>btn(k+' BPM',()=>{S.extra.tempo=k;keyboardRoom(t)},bpm===k?'on':'')))+
 row(...['Do','Re','Mi','Fa','Sol','La','Si','Do⁺'].map((k,i)=>btn(k,()=>{
 let at=now(),dt=last?Math.round(at-last):0;last=at;ticks.push({i,dt:Math.min(dt,2000),k})
 if(ticks.length>32)ticks.shift()
 S.extra.notes=ticks;save();ping(i);update()
 })))+'<p id="takes"></p>'+row(btn('回放',()=>{createAudio();let n=0;for(let [i,q]of ticks.entries()){n+=i?q.dt*.001:0;ping(q.i,n)}if(!ticks.length)$('takes').textContent='請先彈奏幾個音。'},'on'),btn('清除錄音',()=>{S.extra.notes=[];save();keyboardRoom(t)}),btn('音樂清單',music)))
 function ping(i,d=0){createAudio();let f=audio.createOscillator(),v=audio.createGain(),a=audio.currentTime+d;f.frequency.value=261.625*2**([0,2,4,5,7,9,11,12][i]/12);v.gain.setValueAtTime(.1,a);v.gain.exponentialRampToValueAtTime(.0001,a+.72);f.connect(v);v.connect(gain);f.start(a);f.stop(a+.73)}
 function update(){let q=ticks.at(-1);$('takes').textContent=ticks.map(q=>q.k).join('　')+(q?.dt?'　上一次偏差 '+Math.round(q.dt-60000/bpm)+' ms':'')}
 update()
}
function onShelf(k='06',face=1,level=0){
 let books=bookView.filter(b=>b.rack===k&&b.side===face&&b.l===level&&(!extraBooks.length||b.group!=='工作室'))
 show('04　/　架位索引','開架書庫',row(select('rack', ['02','06','07','08','09','10','11'].map(v=>[v,findItem(v).n]),k),select('face',[[1,'正面'],[-1,'反面']],face),select('level',[0,1,2,3,4].map(v=>[v,v+1+' 層']),level))+
 small('此層 '+books.length+' 筆 · 空架不計館藏')+row(btn('前往架面',()=>{let t=findItem(k);follow(t,()=>{view('close',[t.x,t.y]);yaw=towards[t.side]+(t.w<t.d?pi/2:0)+(face<0?pi:0);camDirty=true})}),btn('檢索',library))+
 (books.length?books.map(b=>tile(b.slot+'　'+b.title,S.loans[b.id]?'借閱中':b.call||'待核',()=>book(b.index))).join(''):para('此架面未載入書目。')))
 for(let id of ['rack','face','level'])$(id).onchange=()=>onShelf($('rack').value,+$('face').value,+$('level').value)
}
function swatch(t){
 const photo=z.id===10,base=S.extra.swatch||183
 let opts=photo?[['光圈 × 10',14,160,40],['快門分母',20,600,80],['曝光補償',-3,3,0],['主光方向',-80,80,24],['色溫 K',2700,6500,4900],['反板 %',0,100,30]]:[['色相',0,359,base],['明度',20,90,52],['裁樣寬',20,220,140],['裁樣高',20,170,88],['色溫 K',2800,6500,5200]]
 let history=S.extra['proof'+z.id]||[]
 show(tag(t),photo?'棚拍試光':'材質打樣','<canvas style="width:100%" id="proof" width=600 height=255></canvas>'+opts.map(([s,l,h,v],i)=>'<label>'+s+'　<b id="v'+i+'"></b><input type="range" id="o'+i+'" min="'+l+'" max="'+h+'" value="'+v+'"></label>').join('')+row(btn(photo?'選片送研究室':'送攝影棚',()=>{let q=get();if(!photo)S.extra.swatch=q[0];history.unshift(q);S.extra['proof'+z.id]=history.slice(0,4);record(t,(photo?'棚拍':'樣材')+' '+q.join(' / '));takeTask(t,photo?'研究員':'攝影師',photo?'比對選片':'拍攝色樣 '+q[0]+'°')},'on'),btn('復原上一版',()=>{if(!history[0]){opts.forEach((q,i)=>$('o'+i).value=q[3])}else history[0].forEach((v,i)=>$('o'+i).value=v);paint()}))+small('圖示用於光影比較，直方圖採下方畫布的亮度分布。'))
 function get(){return opts.map((q,i)=>+$('o'+i).value)}
 function paint(){let q=get();q.forEach((v,i)=>$('v'+i).textContent=photo&&!i?(v/10).toFixed(1):v)
 let c=$('proof').getContext('2d'),f=photo?clamp(1600/(q[0]**2)*80/q[1]*2**q[2],.18,2):1
 c.fillStyle='#173747';c.fillRect(0,0,600,255);c.fillStyle='#f7efe0';c.fillRect(0,0,380,255)
 c.save();c.translate(182,127);c.shadowColor='rgba(20,35,45,'+(photo?1-q[5]/100:.46)+')';c.shadowBlur=17;c.shadowOffsetX=photo?-q[3]/1.6:8;c.shadowOffsetY=16
 let a=photo?base:q[0],l=photo?Math.min(91,50*f):q[1],g=c.createLinearGradient(-90,0,80,0)
 g.addColorStop(0,'hsl('+a+',54%,'+l+'%)');g.addColorStop(1,'hsl('+a+',58%,'+(l*.7)+'%)');c.fillStyle=g
 let w=photo?163:q[2],h=photo?120:q[3];c.fillRect(-w/2,-h/2,w,h);c.restore();c.fillStyle=q[4]>4500?'rgba(66,150,240,'+(q[4]-4500)/11000+')':'rgba(247,134,63,'+(4500-q[4])/6800+')';c.fillRect(0,0,380,255)
 let v=c.getImageData(0,0,380,255).data,bins=new Array(24).fill(0);for(let i=0;i<v.length;i+=4)bins[Math.min(23,(v[i]*.019+v[i+1]*.065+v[i+2]*.009)|0)]++
 c.fillStyle='#69c5b2';bins.forEach((v,i)=>c.fillRect(394+8*i,219,6,-Math.sqrt(v)*.575));print(c,'LUMA',395,38,20,milk)}
 opts.forEach((v,i)=>$('o'+i).oninput=paint);paint()
}
function activity(t){
 const i=z.id,k=+t.k,x=S.extra,other=roster[1]
 if(inter(t)||S.fault[i])return details(t)
 const head=(n,s)=>show(tag(t)+'  /  '+z.name,n,s+row(btn('回工位',()=>details(t)),btn('上下游',()=>feed(t))))
 let team=cast.filter(c=>c.id&&c.id<=52)
 if(i===1||i===5&&k===5){
 head('櫃台派工',para('選任務與收件人，確認後寫入待辦。')+select('job',[[0,'帶訪客到會議室'],[1,'借調證據卡'],[2,'查核日 K 行情'],[3,'回報故障']],'0')+select('recipient',team.map(q=>[q.id,q.name+' · '+q.role]),9)+btn('發通行單',()=>takeTask(t,cast[+$('recipient').value].name,'D'+S.day+' '+$('job').selectedOptions[0].text),'on'));return}
 if(i===2){
 if([3,4].includes(k))return keyboardRoom(t)
 if(k===2){hide();moveTo(target(t),()=>{sitDown(t);music()});return}
 if(k===5){x.cans=!x.cans;record(t,x.cans?'領用耳機':'歸還耳機');volume=x.cans?.23:.45;if(gain)gain.gain.value=volume}
 return music()}
 if(i===3){
 let keys=Object.keys(market),days=prices('2330').map(d=>d[0])
 return head('總經播報牆',small('8 檔樣本的每日漲跌廣度。未載入總經發布資料，宏觀指標待核。')+days.slice(1).reverse().map((d,j)=>{let n=19-j,b=keys.filter(k=>prices(k)[n][4]>prices(k)[n-1][4]).length
 return tile(d,'收高 '+b+' / 8 · 打開當日十字線',()=>{kline('2330',20);$('cursor').value=n;$('cursor').dispatchEvent(new Event('input'))})}).join(''))}
 if(i===4)return onShelf(t.k==='02'||k>=6&&k<=11?t.k:'06')
 if(i===5)return head('研究助理與證據牆',row(...R.slice(21).map(r=>btn(r.name,()=>enter(r.id))))+h2('原集研究順序')+ai.map((e,j)=>tile(fmt(j+1)+'　'+e.title,e.guide+' · '+e.risk,()=>{let n=byId['AX-'+fmt(j+1)];show('第 '+e.ep+' 集',e.title,para(e.parts)+flagBox('供應限制　'+e.risk)+para(e.cost)+row(btn('保留反例',()=>takeTask(t,other.name,'覆核 '+e.title+' · '+e.risk)),btn('節點與來源',()=>nodeCard(n)),btn('研究目次',()=>activity(t))))})).join(''))
 if(i===6){
 let m=x.meeting||{slot:0,votes:{},topic:'確認批次排程'}
 const upd=()=>{x.meeting=m;save();activity(t)}
 return head('議事與表決',row(...[9,11,14,16].map(t=>btn(t+' 點',()=>{m.slot=t;upd()},t===m.slot?'on':'')))+row(...['確認批次排程','核准研究證據','安排交接'].map(s=>btn(s,()=>{m.topic=s;m.votes={};upd()},m.topic===s?'on':'')))+
 roster.slice(1).map(a=>row(btn(a.name,()=>personCard(a)),...[1,-1].map(v=>btn(v>0?'贊成':'反對',()=>{m.votes[a.id]=v;upd()},m.votes[a.id]===v?'on':'')))).join('')+
 btn('簽出決議',()=>{if(!m.slot||Object.keys(m.votes).length<2)return $('err').textContent='先選時段，至少兩人表決。';record(t,m.slot+' 時 '+m.topic+' • '+(Object.values(m.votes).reduce((a,b)=>a+b,0)>0?'通過':'退回'));delete x.meeting;details(t)},'on')+'<p id="err" role="status"></p>')}
 if(i===7)return head('晚餐與夜讀',row(...['南瓜湯','蔬菜烘蛋','海鹽麵包'].map(n=>btn('煮 '+n,()=>{x.meal=n;cycleTime(20);record(t,n);activity(t)})))+para(x.meal||'還沒備餐')+row(btn('邀請共餐',()=>{if(!x.meal)return $('mealmsg').textContent='請先選餐點';S.bonds[other.id]=(S.bonds[other.id]||0)+2;record(t,'與 '+other.name+' 分享 '+x.meal);delete x.meal;activity(t)}),btn('拉簾',()=>{x.dim=!x.dim;lighting();save();hide()}),btn('睡到明早',()=>{cycleTime(1440-S.time+450);enter(i)}))+'<p id="mealmsg"></p>')
 if(i===8||i===10)return swatch(t)
 if(i===9){
 let o=x.cafe||{n:1,g:16,step:0}
 return head('手沖吧檯',flagBox('水粉比 15 比 1　·　'+o.n+' 杯')+row(...[1,2,3].map(n=>btn(n+' 杯',()=>{x.cafe={n,g:o.g,step:0};activity(t)},o.n===n?'on':'')))+
 para('每杯 '+o.g+' g · 已注水 '+o.g*5*o.step*o.n+' / '+o.g*15*o.n+' g')+row(...[12,16,20].map(g=>btn(g+' g',()=>{x.cafe={n:o.n,g,step:0};activity(t)},o.g===g?'on':'')))+
 btn(o.step===3?'取杯與回收':'注水 '+(o.step+1)+' / 3',()=>{if(o.step===3){record(t,'出杯 '+o.n+' 杯 · 回收 '+o.n);delete x.cafe;details(t)}else{x.cafe=o;o.step++;cycleTime(1);save();activity(t)}},'on'))}
 if(i===11)return head('分撥出貨',select('ship',R.slice(1).filter(q=>q.id!==11).map(r=>[r.id,r.name]),20)+select('pack',['防靜電袋','紙箱','緩衝箱'].map(q=>[q,q]),'紙箱')+btn('封箱並送貨',()=>{let q=R[+$('ship').value];takeTask(t,q.actors[0],'簽收 '+$('pack').value+' 至 '+q.name)}))
 if(i===12)return head('當區取樣',flagBox('最近 '+frameTimes.length+' 幀　／　'+(frameTimes.length/Math.max(.01,frameTimes.reduce((a,b)=>a+b,0))).toFixed(1)+' FPS')+para('載入 '+num(lastEnter)+' ms · '+(renderer.software?'CPU':'WebGL')+' · '+innerWidth+' × '+innerHeight)+row(...R.slice(21).map(q=>btn(q.name,()=>enter(q.id)))))
 if(i===13){let a=R[S.day%26+1]
 return head('定位練習',para(a.name+' 的第一站是哪一台？')+row(...[1,0,2].map(j=>btn(a.items[j].n,()=>{if(j){$('score').textContent='請沿 '+a.no+'-01 重新找第一站。';x.retry=a.no;save()}else{if(!x['quiz'+S.day])S.xp+=5;x['quiz'+S.day]=true;record(t,'定位答對 '+a.name);enter(a.id);details(a.items[0])}})))+'<p id="score"></p>')}
 if(i===14)return head('工單與複驗',para('選擇停機區，建立檢修工單或放行。')+R.slice(1).filter(q=>q.id!==14).map(q=>tile(q.name,(S.fault[q.id]?'複驗開機 • ':'建立工單 • ')+q.fault,()=>{if(S.fault[q.id])delete S.fault[q.id];else S.fault[q.id]=1;record(t,q.name+(S.fault[q.id]?' 報修':' 結案'));activity(t)})).join(''))
 return consoleStation(t)
}
