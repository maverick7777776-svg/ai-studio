const tickerNames={'2330':'台積電','2317':'鴻海','2454':'聯發科','3045':'台灣大','3293':'鈊象','2451':'創見','3260':'威剛','6505':'台塑化'}
function prices(code){
 let a=market[code]?.data||[]
 let b=a.map(([d,...q])=>[String(+d.slice(0,3)+1911)+d.slice(3).replaceAll('/','-'),...q.map(s=>Number(s.replaceAll(',','')))]).reverse()
 return b.every(([t,o,h,l,c,v],i)=>l>0&&l<=Math.min(o,c)&&Math.max(o,c)<=h&&v>=0&&(!i||b[i-1][0]<t))?b:[]}
let stock='2330',period=20,barNum=19,comp='',stockTab=0
function kline(code=stock,p=period){
 stock=code;period=p;let data=prices(code).slice(-p);barNum=data.length-1
 show('03   /   歷史行情','金融街日 K',row(select('stock',Object.keys(tickerNames).map(k=>[k,k+' '+tickerNames[k]]),code),... [5,10,20].map(j=>btn(j+' 日',()=>kline(code,j),j===period?'on':'')))+
 (data.length?'<canvas id="chart" width="840" height="540" tabindex="0" aria-label="方向鍵移動十字線"></canvas><b id="read"></b><input type="range" id="cursor" aria-label="交易日" min="0" max="'+barNum+'" value="'+barNum+'">':para('待核／無資料，停用圖表'))+
 para('持股 8 檔（2026-12-28 更新）・來源 FinMind 日 K 快照至 2026-12-24 收盤，非盤中即時。金額為元，成交量為張。點圖、拖曳或用方向鍵查價。')+row(link('開啟來源',market[code]?.url||'#'),btn('保存證據卡',()=>{S.extra.price=[code,...data[barNum]];log('行情證據 '+code+' '+data[barNum].join(' / '));note('已存入研究日誌')},'on'),btn('比對標的',()=>{comp=Object.keys(market)[(Object.keys(market).indexOf(code)+1)%8];compare()}))+'<div id="compare"></div>')
 $('stock').onchange=e=>kline(e.target.value,p)
 if(!data.length){$('content').querySelectorAll('button').forEach(v=>{if(['保存證據卡','比對標的'].includes(v.innerText))v.disabled=true});return}
 let can=$('chart'),c=can.getContext('2d'),max=Math.max(...data.map(a=>a[2])),min=Math.min(...data.map(a=>a[3])),volume=Math.max(1,...data.map(a=>a[5])),step=690/data.length
 let Y=q=>50+(max-q)*303/(max-min||1),X=i=>34+step*(i+.5)
 function chart(i){
 barNum=i=clamp(i,0,data.length-1);$('cursor').value=i
 let [d,o,h,l,v,n]=data[i];$('read').textContent=d+'　開 '+o+'　高 '+h+'　低 '+l+'　收 '+v+'　量 '+n.toLocaleString()
 c.fillStyle='#122d3a';c.fillRect(0,0,840,540);for(let j=0;j<5;j++){c.fillStyle='#315261';c.fillRect(19,50+303*j/4,706,2);print(c,(max-(max-min)*j/4).toFixed(2),733,50+303*j/4,22,milk,105)}
 data.forEach(([dt,o,h,l,v,n],j)=>{let color=v>=o?'#ff887d':'#6de0bd';c.fillStyle=color;c.fillRect(X(j)-2,Y(h),4,Math.max(2,Y(l)-Y(h)));c.fillRect(X(j)-step*.31,Math.min(Y(o),Y(v)),step*.62,Math.max(4,Math.abs(Y(v)-Y(o))));c.fillRect(X(j)-step*.31,475-91*n/volume,step*.62,91*n/volume)})
 c.fillStyle='#ffd075';c.fillRect(X(i),23,2,466);c.fillRect(19,Y(v),709,2);print(c,d,Math.min(643,Math.max(20,X(i)-58)),509,26,'#ffd075')
 }
 function compare(){let q=data[barNum][0],b=prices(comp).find(t=>t[0]===q);$('compare').innerHTML=select('alt',Object.keys(market).map(k=>[k,tickerNames[k]]),comp)+para(q+'　'+(b?'收 '+b[4]+' ／ 量 '+b[5]:'無資料'));$('alt').onchange=e=>{comp=e.target.value;compare()}}
 function go(i){chart(i);if($('alt'))compare()}
 can.onpointerdown=e=>{can.setPointerCapture(e.pointerId);can.onpointermove=drag;drag(e)};can.onpointerup=()=>can.onpointermove=null
 function drag(e){let b=can.getBoundingClientRect();go(Math.floor(((e.clientX-b.left)*840/b.width-34)/step))}
 can.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))go(barNum+(e.key==='ArrowLeft'?-1:1))}
 $('cursor').oninput=e=>go(+e.target.value);chart(barNum)
}
let extraBooks=[],libGroup='',libFilter='',libQ='',libPage=0,libClass='',bookView=[]
function openShelf(){try{extraBooks=JSON.parse(localStorage.getItem(DB+'.books')||'[]')}catch{}mountBooks()}
function mountBooks(){let counts={};bookView=[...catalog,...extraBooks].map((t,i)=>{
 let axis=t.group==='記憶'?'A':t.group==='館藏'?'B':'W',n=counts[axis]||0;counts[axis]=n+1
 let u=axis==='W'?n%6:Math.floor(n/1350),side=axis==='A'||axis==='W'&&n%12<6||axis==='B'&&n%1350<675?1:-1,l=axis==='A'?Math.floor(n/34):axis==='B'?Math.floor(n%675/135):Math.floor(n/12)%5
 let slot=axis==='W'?Math.floor(n/60)+1:axis==='A'?n%34+1:n%135+1
 let rack=axis==='A'?'02':fmt(6+u)
 return {...t,rack,side,l,place:(axis==='W'?'工作室寄存 · ':'')+(axis==='A'?'A':'B0'+(u+1))+' / '+(side===1?'正':'反')+'面 '+(l+1)+' 層 '+slot+' 格',slot,index:i}
 })}
function shelfRecords(k,l,side){return bookView.filter(t=>t.rack===k&&t.l===l&&t.side===side&&!S.loans[t.id]&&(!extraBooks.length||t.group!=='工作室'))}
function inspectCatalog(a){
 let seen=new Set(catalog.map(t=>t.id)),cnt={'記憶':0,'館藏':0},problems=[]
 if(!Array.isArray(a)||!a.length)return ['需提供非空陣列']
 a.forEach((t,i)=>{if(!t||['id','title','group'].some(k=>typeof t[k]!=='string'||!t[k].trim()))problems.push((i+1)+' 缺識別碼、書名或組別')
 else if(['author','call','category','intro','source'].some(k=>t[k]!=null&&typeof t[k]!=='string'))problems.push((i+1)+' 欄位應為文字')
 else if(seen.has(t.id)||t.id in Object.prototype)problems.push((i+1)+' 重複識別碼')
 else if(!['記憶','館藏'].includes(t.group))problems.push((i+1)+' 組別應為記憶或館藏')
 else{seen.add(t.id);cnt[t.group]++;if(!t.author&&!t.category&&!t.call)problems.push((i+1)+' 缺作者、分類及索書號')}})
 if(cnt.記憶>167||cnt.館藏>8046)problems.push('超出目標批次，請確認重複資料');return problems
}
function library(){
 show('04   /   編目與流通','圖書館',para('工作室實目錄 338 筆。原記憶 '+extraBooks.filter(x=>x.group==='記憶').length+' / 167，原館藏 '+extraBooks.filter(x=>x.group==='館藏').length+' / 8,046。'+(extraBooks.length?'匯入前的工作室目錄移至目錄層，實架顯示匯入批次。':'名冊待核，現用 B 架寄存工作室書目。'))+
 '<input id="bookQ" placeholder="搜尋書名、作者或索書號" aria-label="搜尋書名" value="'+safe(libQ)+'">'+row(select('shelves',[['','所有分類'],...Array.from(new Set(bookView.map(t=>t.category||'待核'))).map(v=>[v,v])],libClass),select('filter',[['','全部'],['loan','借閱中'],['fav','收藏'],['記憶','記憶'],['館藏','館藏']],libFilter))+'<div id="results"></div>'+btn('匯入原始 JSON 名冊',()=>{let f=$('importBooks');f.value='';f.click()})+'<input id="importBooks" hidden type="file" accept=".json"><small>每列須含 id、title、group（記憶或館藏），以及 author、category、call 至少一項。通過檢查後替換上次匯入。</small>')
 function refresh(){let rows=bookView.filter(x=>(!libClass||(x.category||'待核')===libClass)&&(!libFilter||(libFilter==='fav'?S.favs[x.id]:libFilter==='loan'?S.loans[x.id]:x.group===libFilter))&&[x.id,x.title,x.author,x.call,x.category].join(' ').toLowerCase().includes(libQ.toLowerCase()));let limit=Math.max(1,Math.ceil(rows.length/12));libPage=clamp(libPage,0,limit-1)
 $('results').innerHTML=row(btn('上一頁',()=>{libPage--;refresh()}),small((libPage+1)+' / '+limit+' · '+rows.length+' 筆'),btn('下一頁',()=>{libPage++;refresh()}))+(rows.length?rows.slice(libPage*12,libPage*12+12).map(t=>tile(t.title,t.place+'　'+(t.author||'待核'),()=>book(t.index))).join(''):flagBox('查無符合「'+(libQ||'目前篩選')+'」的書目（0 筆）。請換關鍵字，或清除搜尋與篩選看全部。')+btn('清除搜尋與篩選',()=>{libQ='';libPage=0;libClass='';libFilter='';library()},'on'))}
 $('bookQ').oninput=e=>{libQ=e.target.value;libPage=0;refresh()};$('shelves').onchange=e=>{libClass=e.target.value;libPage=0;refresh()};$('filter').onchange=e=>{libFilter=e.target.value;libPage=0;refresh()};refresh()
 $('importBooks').onchange=async e=>{try{let a=JSON.parse(await e.target.files[0].text()),err=inspectCatalog(a);if(err.length)return alert('未寫入，'+err.length+' 個錯誤。'+err.slice(0,4).join('、'));let missing=a.filter(t=>!t.author||!t.call||!t.category).length;if(confirm('共 '+a.length+' 筆，'+missing+' 筆有缺欄。要替換匯入批次嗎？')){localStorage.setItem(DB+'.books',JSON.stringify(a));openShelf();enter(4);library()}}catch{alert('格式錯誤或儲存空間不足，未完成匯入')}}
}
function book(i){
 let t=bookView[i],s=t.id
 show('04   /   '+safe(t.group),t.title,para([t.author||'作者待核',t.category||'分類待核',t.call||'索書號待核'].join('　·　'))+para(t.place+'　'+(t.source||s))+para(t.intro||'本筆沒有摘要')+row(btn(S.loans[s]?'歸還':'借閱',()=>{if(S.loans[s])delete S.loans[s];else S.loans[s]=S.day;log((S.loans[s]?'借出 ':'歸還 ')+t.title);if(z.id===4){let p=player.p;enter(4,p)}book(i)},'on'),btn(S.favs[s]?'取消收藏':'收藏',()=>{S.favs[s]=!S.favs[s];save();book(i)}),btn('定位到書架',()=>{if(z.id!==4)enter(4);let item=findItem(t.rack);follow(item,()=>{view('close',target(item));note(t.place)})}),btn('回目錄',library)))
}
const tracks='港岸晨光 松綠的窗 玻璃廊道 螢火報到 喚醒機房 慢讀一頁 摺好的風 量價之間 咖啡冷卻 南側露台 盤纖微光 銅色晚班 下班渡輪 靜電花園 白色浪尖 轉身的雨 跳格日曆 星空送電 晴灣晚安'.split(' ').map((name,i)=>({name,bpm:[84,116,93,102,121,70,95,106,80,110,107,88,113,100,86,98,125,82,68][i],motif:['02475421','41456532','07652213','22742546','55725311','42013342','02462051','21354327','04325756','10756431','06213522','13456347','44216317','02357761','17214432','66342710','53125362','57043123','31026420'][i],key:45+i*5%12,source:'晴灣工作室 · 本機原創合成 / 隨包使用',get len(){return 64*60/this.bpm}}))
let audio=null,source=null,gain,analyser,track=0,playing=false,position=0,startAt=0,repeat=false,shuffle=false,volume=.45
function createAudio(){if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();gain=audio.createGain();analyser=audio.createAnalyser();gain.connect(analyser);analyser.connect(audio.destination);gain.gain.value=volume}audio.resume()}
function tone(){if(!audio||S.pref.muted)return;let a=audio.createOscillator(),g=audio.createGain();a.frequency.value=548;a.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.046,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.14);a.start();a.stop(audio.currentTime+.15)}
function synth(i){
 let t=tracks[i],sr=16000,b=audio.createBuffer(1,Math.round(sr*t.len),sr),d=b.getChannelData(0),step=60/t.bpm,scale=i%3===0?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10],note=n=>t.key+Math.floor(n/7)*12+scale[(n%7+7)%7]
 function put(start,n,l,v,soft=0){let first=Math.floor(start*sr),len=Math.min(d.length-first,Math.round(sr*l)),w=2*pi*440*Math.pow(2,(note(n)-69)/12)/sr
 for(let j=0;j<len;j++){let f=j/len,env=Math.min(1,j/(soft?1100:140))*(1-f)**2;d[first+j]+=v*env*(Math.sin(j*w)+.23*Math.sin(j*w*2.005)+(.05+i%4*.026)*Math.sin(j*w*3))}}
 for(let m=0;m<16;m++){
 let root=[[0,4,5,3],[0,3,1,4],[5,2,3,0],[0,5,1,4]][i%4][m%4],start=m*4*step
 for(let j of [0,2,4])put(start+j*.015,root+j,4.12*step,.098,1)
 put(start,root-7,2.3*step,.21);put(start+2*step,root-3,1.92*step,.14)
 for(let j=0;j<8;j++){if((j+m+i)%7===1)continue;let v=Number(t.motif[(j+(m%4===3?3:0))%8]);put(start+step*(j*.5+(j%2?i%3*.032:0)),7+v+(m%8>3?2:0),step*(j%2?.92:1.42),j%2?.113:.196)}
 }
 return b
}
function elapsed(){return playing?clamp(audio.currentTime-startAt,0,tracks[track].len):position}
function halt(){position=elapsed();playing=false;if(source){source.onended=null;source.stop();source.disconnect();source=null}}
function play(i=track,start=0){try{createAudio();halt();track=(i+19)%19;source=audio.createBufferSource();source.buffer=synth(track);source.connect(gain);position=start;startAt=audio.currentTime-start;source.onended=()=>play(repeat?track:track+1+(shuffle?Math.floor(Math.random()*18):0));source.start(0,start);playing=true;save();syncMusic()}catch{playing=false;note('音訊啟動失敗，請輕觸曲目重試')}}
function mm(t){return Math.floor(t/60)+':'+fmt(Math.floor(t%60))}
function syncMusic(){if(!$('song')||!$('sheet').open)return;$('song').textContent=fmt(track+1)+' · '+tracks[track].name;$('pos').textContent=mm(elapsed())+' / '+mm(tracks[track].len);$('seek').value=elapsed()/tracks[track].len*1000;$('songState').textContent=playing?'暫停':'播放';document.querySelectorAll('.songItem').forEach((e,i)=>e.classList.toggle('on',i===track))}
function music(){
 show('02   /   本機原創 19 首','星灣樂房','<div class="cover"><b id="song"></b><span id="pos"></span><input id="seek" type="range" aria-label="進度" min="0" max="1000"></div>'+row(btn('上首',()=>play(track-1)),btn('<span id="songState">播放</span>',()=>{if(playing)halt();else play(track,position);syncMusic()},'on',true),btn('下首',()=>play(track+1)),btn('單曲循環',()=>{repeat=!repeat;music()},repeat?'on':''),btn('隨機',()=>{shuffle=!shuffle;music()},shuffle?'on':''))+'<label>音量<input id="volume" type="range" max="100" value="'+volume*100+'"></label>'+small('晴灣工作室 · 本機合成曲，隨包使用。未取得舊曲單。')+tracks.map((q,i)=>btn(fmt(i+1)+'　'+q.name+'　·　'+mm(q.len),()=>play(i),'songItem')).join(''))
 $('seek').oninput=e=>{let p=+e.target.value/1000*tracks[track].len;if(playing)play(track,p);else position=p}
 $('volume').oninput=e=>{volume=e.target.value/100;if(gain)gain.gain.value=volume};syncMusic()
}

