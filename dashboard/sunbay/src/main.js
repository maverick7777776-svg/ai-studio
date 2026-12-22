function magnify(a){zoom=clamp(zoom*a,.55,6);camDirty=true}
const touches=new Map();let drag0=null,lastGap=0
function inputs(){
 surface.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0014))}
 surface.oncontextmenu=e=>e.preventDefault()
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);drag0=[e.clientX,e.clientY];if(touches.size>1){lastGap=dist(...touches.values());drag0=null}}
 surface.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 let p=touches.get(e.pointerId),q=[e.clientX,e.clientY];touches.set(e.pointerId,q)
 if(touches.size>=2){let gap=dist(...touches.values());if(lastGap>3&&gap>3)magnify(gap/lastGap);lastGap=gap;pan(p,q);return}
 if(drag0&&dist(q,drag0)<5)return
 drag0=null
 if(e.buttons===2||e.shiftKey||mode==='bird'||mode==='cut')pan(p,q)
 else{yaw-=(q[0]-p[0])*.008;pitch=clamp(pitch+(q[1]-p[1])*.007,.34,1.48);camDirty=true}
 }
 surface.onpointercancel=e=>{touches.delete(e.pointerId);drag0=null}
 surface.onpointerup=e=>{touches.delete(e.pointerId);if(drag0)pickWorld(e.clientX,e.clientY);drag0=null}
 function pan(p,q){let a=unproj(...p),b=unproj(...q);center=[center[0]+a[0]-b[0],center[1]+a[1]-b[1]];camDirty=true;followCam=false}
 window.onkeydown=e=>{
 if($('sheet').open)return
 if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','ShiftLeft'].includes(e.code)){keys.add(e.code);e.preventDefault();return}
 if(e.repeat)return
 let f={KeyP:()=>controlRoom(),KeyM:atlas,KeyE:worklist,KeyF:searchAll,KeyQ:()=>view('view'),KeyV:()=>view('close'),KeyB:()=>view('bird'),KeyC:()=>view('cut'),Equal:()=>magnify(1.26),Minus:()=>magnify(.8),Escape:()=>view('view')}[e.code]
 if(f)f()
 };window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>keys.clear()
}
function pickWorld(x,y){
 let p=unproj(x,y)
 for(let a of roster.slice(1))if(dist([x,y],proj(a.p[0],.94,a.p[1]))<clamp(innerHeight*.51*zoom/baseZoom,14,62))return personCard(a)
 if(!z.id){let r=R.slice(1).find(r=>{let q=unproj(x,y,r.h*.56);return [p,q].some(([a,b])=>a>=r.offset[0]+r.bounds[0]&&a<=r.offset[0]+r.bounds[2]&&b>=r.offset[1]+r.bounds[1]&&b<=r.offset[1]+r.bounds[3])});if(r){if(mode==='bird')return enter(r.id);return moveTo(entry(r),()=>enter(r.id))}}
 else{
 let i=z.doors.findIndex(d=>dist(p,d)<.93);if(i>=0)return moveTo(z.doors[i],()=>through(i))
 let hit=null,dd=1e5
 for(let t of z.items){
 if((t.type==='top')!==inspectOnly)continue
 let h=mode==='cut'?Math.min(t.height,sectionH):t.height
 for(let v of [0,h*.6,h]){let q=unproj(x,y,v);if(Math.abs(q[0]-t.x)<=t.w/2+.08&&Math.abs(q[1]-t.y)<=t.d/2+.08){let d=dist(q,[t.x,t.y]);if(d<dd){hit=t;dd=d}}}
 }
 if(hit)return details(hit)
 }
 focusObj.visible=false;sel=null;moveTo(p)
}
let last=0,statHud=0
function frame(ms){
 if(document.hidden){last=ms;requestAnimationFrame(frame);return}
 let raw=(ms-last)/1000,dt=clamp(raw,0,.09);last=ms
 if(loaded){clock+=dt;if(!S.pref.freeze)cycleTime(dt*.78)
 if(raw>0){frameTimes.push(raw);if(frameTimes.length>500)frameTimes.shift()}
 if(clock>statHud){updateHud();lighting();statHud=clock+.9}
 drawFrame(clock,dt)}
 requestAnimationFrame(frame)
}
function boot(){try{
 revalidateD();openShelf();drawUI();initScene();pref();inputs();enter(S.area);$('loading').remove();requestAnimationFrame(frame);setInterval(syncMusic,200)
 document.addEventListener('visibilitychange',()=>{keys.clear();last=now();if(document.hidden&&loaded)save()});setInterval(()=>{if(loaded&&!document.hidden)save()},15000);window.addEventListener('pagehide',()=>save())
 if(location.hash==='#review')window.lab={D:{lot,gen,initD,openProcess,openCheck,cardReview,register1,metrics1,stLabel,blocked,live,done1,ready1,controlRoom,episodeD,checkCount,newLot,calculate,lockFault,stationD,stationLock,toggleLock,OP,QC,D1,invalidSet,slotLeft,FORM,stages,cards1,axes:axis,updateD,slotDesk,who1},R,N,cast,tracks,activity,consoleStation,feed,onShelf,skinActor,redraw:()=>{drawFrame(clock,.016);updateMarks();paintMap()},searchAll,schedule,exits,floors,tasks,mapModal,use,setFocus:(a,x)=>{view('close',a.p.slice());yaw=a.yaw;zoom=x;camDirty=true},raw:()=>{camDirty=true;onCam();renderer.render(scene,cam)},audioData:()=>source?.buffer.getChannelData(0),drive,enter,view,through,pose,navAt:network,patrol,tours,aim,selectObj,snap:()=>({S,z,roster,player,world,cam,stats,nav,mode,renderer,lastEnter,active:sel,frameTimes,audio,analyser,elapsed:elapsed(),track,playing,volume,repeat,shuffle,bookView,extraBooks,prices,doors,hotAt}),hide,blind:()=>{$('marks').style.opacity=0},showPins:()=>{$('marks').style.opacity=1},route,moveTo,follow,proj,unproj,details,library,music,kline,book,issue,save,chains,nodeCard,personCard,inspectCatalog,settings,worklist,inter,mem,reason,inspect:inspectMode,getState:()=>S,setClock:v=>clock=v,drawFrame,stress:(v)=>{nav=v},stepAgent,findItem,flag,unlock,atlas,get t(){return clock},get z(){return z},get people(){return roster},get step(){return frameTimes},get nav(){return nav},get counters(){return {draws:renderer.info.render.calls,tri:renderer.info.render.triangles}},reset:()=>{S=blank();enter(1)}}
 }catch(e){if($('loading'))$('loading').textContent='無法開啟 3D。請使用支援 WebGL 的瀏覽器。'+e.message;throw e}}
boot()
