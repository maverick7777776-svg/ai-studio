const paths={
 'nav':'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16','flow':'M4 4h6v6H4zM14 14h6v6h-6zM10 7h7v7M4 16h5m-3-3v6','act':'M7 10V5a2 2 0 0 1 4 0v6-2a2 2 0 0 1 4 0v2a2 2 0 0 1 4 1v5l-3 4H9l-6-8q0-3 3-1l1 1z','book':'M4 3h16v18H4zM8 3v18m3-12h5m-5 4h4','sun':'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0','search':'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6','params':'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M11 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z','cut':'M3 6l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 5 9-5','view':'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10','bird':'M3 3h18v18H3zM3 10h9v11M17 3v7h4','close':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 17q5-5 10 0','plus':'M4 12h16M12 4v16','minus':'M4 12h16','exit':'M11 3H4v18h7M8 12h13m-6-6 6 6-6 6','pin':'M12 21Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 11zM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
let actions=new Map(),seq=0,lastFocus=null,markFn=[]
function btn(label,f,cl='',html=false){actions.set(++seq,f);return '<button class="'+cl+'" data-a="'+seq+'">'+(html?label:safe(label))+'</button>'}
const para=s=>'<p>'+safe(s)+'</p>',small=s=>'<small>'+safe(s)+'</small>',h2=s=>'<h2>'+safe(s)+'</h2>',flagBox=s=>'<div class="flag">'+safe(s)+'</div>',row=(...a)=>'<div class="row">'+a.join('')+'</div>',link=(s,u)=>'<a target="_blank" rel="noopener noreferrer" href="'+safe(u)+'">'+safe(s)+'</a>',select=(id,vals,v)=>'<select aria-label="'+id+'" id="'+id+'">'+vals.map(([a,b])=>'<option value="'+safe(a)+'" '+(String(v)===String(a)?'selected':'')+'>'+safe(b)+'</option>').join('')+'</select>',tile=(title,sub,fn,cl='')=>btn('<b>'+safe(title)+'</b>'+small(sub),fn,'tile '+cl,true)
function show(tag,title,html,wide=false){
 let dialog=$('sheet');$('ey').textContent=tag;$('hd').textContent=title;$('content').innerHTML=html;dialog.classList.toggle('d1',!!$('content').querySelector('.dispatch'));dialog.classList.toggle('wide',wide);if(!dialog.open){lastFocus=document.activeElement;dialog.showModal()}dialog.scrollTop=0;keys.clear()
 if(actions.size>1400){let min=seq-850;for(let k of actions.keys())if(k<min)actions.delete(k)}
}
function hide(){if($('sheet').open)$('sheet').close();keys.clear();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}
function drawUI(){
 $('content').onclick=e=>{let b=e.target.closest('[data-a]');if(b)actions.get(+b.dataset.a)?.()}
 $('sheet').onclick=e=>{if(e.target===$('sheet')){let r=$('sheet').getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top)hide()}}
 $('close').onclick=hide;$('brand').onclick=atlas;$('time').onclick=schedule;$('settings').onclick=settings;$('settings').innerHTML=icon('params');$('xp').onclick=()=>controlRoom();$('xp').title='已操作工位 / 全園工位總數（點開生產調度）';$('xp').setAttribute('aria-label','已操作工位進度，點開生產調度');$('mapBtn').onclick=mapModal
 let mount=(id,defs)=>defs.forEach(([k,s,f])=>{let b=document.createElement('button');b.id='go'+k;b.title=s;b.setAttribute('aria-label',s);b.innerHTML=icon(k)+(id==='dock'?s:'');b.onclick=f;$(id).append(b)})
 mount('rail',[['view','全室',()=>view('view')],['bird','鳥瞰',()=>view('bird')],['cut','剖面',()=>view('cut')],['close','跟隨',()=>view('close')],['plus','放大',()=>magnify(1.26)],['minus','縮小',()=>magnify(1/1.26)]])
 mount('dock',[['nav','導覽',atlas],['search','搜尋',searchAll],['act','互動',worklist],['flow','工單',()=>controlRoom()],['book','任務',tasks],['exit','門口',exits]])
 $('marks').onclick=e=>{let b=e.target.closest('[data-m]');if(b)markFn[+b.dataset.m]?.()}
}
function hudText(id,val){let e=$(id);if(e.textContent!==val)e.textContent=val}
let lastTimeLabel=''
function updateHud(){
 hudText('title',z.no+'　'+z.name);hudText('where','SUNBAY  /  S'+(z.id?z.s:S.mode||1)+(mobile()?'':'    ·    '+lot().id))
 let time=timeString()+' · '+['晴','雲','雨'][S.sky]
 if(lastTimeLabel!==time){$('time').innerHTML=icon('sun')+time;lastTimeLabel=time}
 hudText('xp',operatedStations()+'/'+stationTotal);hudText('mapname',z.id?'動線圖':'街廓圖')
 for(let s of ['view','bird','cut','close'])$('go'+s).classList.toggle('on',mode===s)
 hudText('hint',inspectOnly?'天花機電 · 按全室還原':routeIndex>=0?z.paths[routeIndex][0]+' · '+z.paths[routeIndex][2].toFixed(2)+' m':mode==='cut'?'剖面高 '+sectionH.toFixed(2)+' m · 點互動調整':mode==='close'?'拖曳移鏡 · 點選工位':z.id?(mobile()?'點地面移動 · 點標籤操作':(Z1[z.no]?.tag||'園區')+'　  /　  P 工單　 E 互動　 M 導覽'):'選建築進入 · 點步道散步')
}
function updateMarks(){
 const data=[],w=innerWidth,h=innerHeight,small=mobile(),list=[],busy=[],size=S.pref.size
 if(!loaded)return
 // 底部快捷列/dock/小地圖/提示列等固定 UI 視為障礙，標籤不得被遮擋
 for(let sel of ['#origBar','#dock','.mini','#hint','header','.rail']){let e=document.querySelector(sel);if(e){let r=e.getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(e).display!=='none')busy.push([r.left-4,r.top-4,r.right+4,r.bottom+4])}}
 function mark(p,id,txt,fn,cl=''){
 let [x,y]=p;if(x<-5||x>w+5||y<0||y>h)return
 let width=Math.max(44,Math.ceil(Array.from(txt).reduce((a,k)=>a+(k.charCodeAt(0)<128?.64:1)*size,0)+24)),height=Math.max(44,2.2*size),left0=clamp(x-width/2,6,w-width-6),top0=y-height-15
 // 標籤被擠掉/被固定 UI 遮擋時多段上下左右錯開重試，避免主工位（如 16 區 06）缺號或藏在快捷列下
 let blocked=(lf,tt)=>tt<6||tt+height>h-6||busy.some(([x0,y0,r,b])=>x0<lf+width+3&&r>lf-3&&y0<tt+height+2&&b>tt-2)
 let placed=null
 outer:for(let dy of [0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6])for(let dx of [0,-.55,.55,-1.1,1.1,-1.65,1.65]){
  let lf=clamp(left0+dx*width,6,Math.max(6,w-width-6)),tt=top0+dy*(height+7)
  if(!blocked(lf,tt)){placed=[lf,tt];break outer}
 }
 if(!placed)return
 let [left,top]=placed
 busy.push([left,top,left+width,top+height]);list.push(fn);data.push([id,txt,cl,width,Math.round(left),Math.round(top)])
 }
 if(!z.id){
 let a=R.slice(1).sort((a,b)=>dist(entry(a),center)-dist(entry(b),center))
 for(let r of a){let [x,y]=entry(r);mark(proj(x,2.6,y),r.name,r.no+(mode==='bird'&&small?'':' '+r.name),()=>enter(r.id),r.id===1?'hot':'')}
 }else{
 // 主工位 01–09 優先標籤（依編號），再排其餘；桌機主要密度顯示 9 個主工位不缺號
 let rank=t=>/^\d+$/.test(t.k)?+t.k:100
 let order=z.items.filter(t=>inspectOnly?t.type==='top':t.type!=='top'&&t.type!=='prop').sort((a,b)=>+(b===sel)-+(a===sel)||rank(a)-rank(b))
 if(sel&&!order.includes(sel))order.unshift(sel)
 let max=S.pref.density===0?1:S.pref.density===1?(small?5:9):(small?9:13)
 for(let t of order){
 if(list.length>=max||S.pref.density===0&&t!==sel)break
 mark(proj(t.x,mode==='cut'?Math.min(t.height,sectionH):t.height,t.y),z.no+'-'+t.k+' '+t.n,t.k+' '+t.n,()=>details(t),t===sel||t.k==='01'?'hot':'')
 }
 if(S.pref.density&&mode!=='bird'&&(!small||mode==='close'))for(let a of roster.slice(1))mark(proj(a.p[0],1.47,a.p[1]),a.name,a.name,()=>personCard(a),'who')
 }
 // Keep label nodes and focus stable. Only move a pin that crossed a pixel boundary.
 markFn=list
 const slot=$('marks'),old=new Map(Array.from(slot.children,e=>[e.getAttribute('aria-label'),e]))
 for(let j=0;j<data.length;j++){
  let [id,txt,cl,width,x,y]=data[j],e=old.get(id)
  if(!e){e=document.createElement('button');e.append(document.createElement('span'),document.createElement('i'));e.setAttribute('aria-label',id);slot.append(e)}
  old.delete(id)
  if(e.dataset.m!==String(j))e.dataset.m=j
  if(e.firstChild.textContent!==txt)e.firstChild.textContent=txt
  if(e.className!=='pin '+cl)e.className='pin '+cl
  if(e._w!==width){e.style.width=width+'px';e._w=width}
  if(e._x!==x||e._y!==y){e.style.translate=x+'px '+y+'px';e._x=x;e._y=y}
 }
 for(let e of old.values())e.remove()
}
function mapPaint(el){
 let c=el.getContext('2d',{willReadFrequently:true}),W=el.width,H=el.height,[x,y,b,d]=z.bounds,k=Math.min((W-30)/(b-x),(H-25)/(d-y)),X=a=>W/2+(a-(b+x)/2)*k,Y=b1=>H/2+(b1-(d+y)/2)*k
 c.fillStyle='#ecf3ed';c.fillRect(0,0,W,H)
 function plot(path,fill,stroke,width=2){c.beginPath();path.forEach(([u,v])=>c.lineTo(X(u),Y(v)));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
 plot(z.outline,'white',ink,4)
 if(z.id){
 c.fillStyle='#acc6be';for(let t of z.items.filter(t=>t.op)){c.fillStyle=t===sel?'#f7ad40':'#9db8b4';c.fillRect(X(t.x-t.w/2),Y(t.y-t.d/2),k*t.w,k*t.d)}
 c.fillStyle=ink;for(let [x,y,w,h]of z.parts)c.fillRect(X(x),Y(y),w*k,h*k)
 for(let [a,b]of z.doors){c.fillStyle='#dc803f';c.fillRect(X(a)-6,Y(b)-6,12,12)}
 if(routeIndex>=0)plot(z.paths[routeIndex][1],null,z.paths[routeIndex][3],5)
 }else for(let r of R.slice(1)){plot(r.outline.map(([x,y])=>[x+r.offset[0],y+r.offset[1]]),r.tint,ink);print(c,r.no,X(r.offset[0]+r.width/2)-9,Y(r.offset[1]+r.depth/2),15)}
 if(player.path.length)plot([player.p,...player.path],null,coral,3)
 for(let a of roster){c.fillStyle=a===player?'#dc6234':pine;c.beginPath();c.arc(X(a.p[0]),Y(a.p[1]),a.id?4:8,0,pi*2);c.fill()}
 return (a,b)=>[(a-W/2)/k+(x+z.bounds[2])/2,(b-H/2)/k+(y+d)/2]
}
let mapStamp=''
function paintMap(){
 const key=[zoneChanges,routeIndex,sel?.k,player.path.length,player.goal,...roster.map(a=>a.p.join(','))].join('|')
 if(key!==mapStamp){mapPaint($('map'));mapStamp=key}
}
function syncMap(){updateHud();paintMap();glance=0}
function mapModal(){
 show(z.no+'  /  '+z.name,'路線與樓面','<canvas id="bigmap" width="720" height="490"></canvas>'+small('點地圖移動。橘點為玩家，綠點為同事。')+row(...z.paths.map(([k,p,w],i)=>btn(k+' '+w+'m',()=>{route(i);mapModal();updateHud()},i===routeIndex?'on':'')),routeIndex>=0?btn('沿線行走',()=>{let ps=z.paths[routeIndex][1],j=0;hide();const step=()=>j<ps.length?moveTo(ps[j++],step):note('已到達路線終點');step()},'on'):'',btn('清除',()=>{route(-1);mapModal();updateHud()}),btn('回場景',hide,'on'))+btn('開啟導覽',atlas))
 let el=$('bigmap'),pos=mapPaint(el);el.onclick=e=>{let b=el.getBoundingClientRect(),p=pos((e.clientX-b.left)*el.width/b.width,(e.clientY-b.top)*el.height/b.height);hide();if(!z.id){let r=R.slice(1).find(r=>dist(p,[r.offset[0]+r.width/2,r.offset[1]+r.depth/2])<10);if(r)return enter(r.id)}moveTo(p)}
}
function pref(){
 document.body.style.setProperty('--text',S.pref.size+'px');document.body.classList.toggle('hc',S.pref.contrast);if(renderer){resizeWorld();lighting();updateHud()}save()
}

