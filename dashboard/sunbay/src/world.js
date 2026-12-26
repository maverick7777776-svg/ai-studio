let renderer,scene,cam,world,sky,sun,baseZoom,zoom=1,azimuth=.45,yaw=.45,pitch=.82,center=[0,0],followCam=false,glance=0,hotAt=[],sizeM=0,surface,camDirty=true,focusObj,routeIndex=-1,sectionH=1.46,inspectOnly=false
let lastEnter=0,displayDelay=[],stats={frames:0},frameTimes=[],zoneChanges=0,doorPending=null
const plane=new T.Plane(new T.Vector3(0,1,0),0),castRay=new T.Raycaster()
function plaza(){
 let g=group(world)
 cube(g,0,-.27,-26,220,.51,140,'#bed8b2')
 for(let j=0;j<6;j++){
 cube(g,0,.022,39-j*26,218,.07,5.65,'#819398')
 for(let x=-106;x<108;x+=3.3)cube(g,x,.064,39-j*26,1.52,.018,.12,milk)
 for(let k of [-1,1])cube(g,0,.042,39-j*26+k*3.14,220,.07,.6,'#ddd5b7')}
 for(let x=-105;x<110;x+=30){cube(g,x,.017,-26,5.4,.074,140,'#8d9fa4');for(let j=0;j<6;j++)for(let i=-2;i<=2;i++)cube(g,x+i,.07,35-j*26,.6,.02,1.5,milk)}
 cube(g,0,.012,23,23,.045,34,'#e4d5bd')
 cube(g,0,-.16,54,264,.19,20,'#57a4b6')
 for(let x=-100;x<100;x+=6){cube(g,x,.125,43.7,5.97,.27,.49,milk);cube(g,x,.48,43.7,.12,.85,.12,ink);cube(g,x,.9,43.7,6,.08,.09,woodColor)}
 for(let [x,y,w,d] of z.beds){
 cube(g,x,.195,y,w,.43,d,'#ceaa7e');cube(g,x,.415,y,w*.92,.1,d*.91,'#629f63')
 let n=Math.ceil(w*d*.54)
 for(let i=0;i<n;i++){let xx=x+w*.37*Math.sin(i*3.18+x),yy=y+d*.36*Math.sin(i*5.16+y);ball(g,xx,.74,yy,.44,.44,.44,i%3?'#51915a':'#8ab653');ball(g,xx,1.12,yy,.125,.125,.125,i%2?coral:milk)}
 tube(g,x,1.77,y,.274,2.9,'#875b42');for(let j=0;j<3;j++)ball(g,x+.46*Math.sin(j*3.5),3.18+j*.44,y+Math.cos(j*2.05)*.41,1.17,1.12,1.17,['#3e8056','#62a15d','#77b964'][j])
 }
 for(let r of R.slice(1)){
 let my=group(g,...[r.offset[0],0,r.offset[1]]),a=r.tint,h=r.h+(r.id===1?4:r.id===3?6:r.id<=14?1.1:0)
 flat(my,r.outline,h,mix(a,milk,.39),h);flat(my,r.outline,h+.18,a,.23)
 for(let i=1;i<r.outline.length;i++){let l=r.outline[i-1],u=r.outline[i];stick(my,l,u,h+.24,.23,.29,ink);stick(my,l,u,.27,.56,.14,a)
 for(let k=1;k<h/2.6;k++)stick(my,l,u,h-k*2.24+.37,.97,.122,'#425e72')}
 let x=r.doors[0][0],b=r.depth
 cube(my,x,1.38,b+.03,2.28,2.75,.145,ink);cube(my,x,1.18,b+.14,1.87,2.36,.112,glass);cube(my,x,1.2,b+.23,.041,2.4,.05,ink)
 cube(my,x,2.56,b+.34,4.04,.159,.77,brass);logo(my,x,3.24,b+.25,5.1,1.04,r.no+'  '+r.name,a)
 for(let k of [-1,1])for(let j=0;j<3;j++){let v=x+k*(2.25+j*1.4);if(v>0&&v<r.width)cube(my,v,1.45,b+.08,1.02,1.4,.144,blue)}
 for(let k=0;k<(r.id%4)+1;k++){cube(my,2+1.5*k,h+.7,2,1.16,.86,1.04,stone);tube(my,2+1.5*k,h+1.16,2,.75,.14,ink)}
 if(r.id>14){for(let k=0;k<4;k++)cube(my,r.width-2-k*1.13,h+.79,4,.81,.15,3.15,blue).rotation.x=.25}
 else if(r.id===1){tube(my,8,h+1.3,6,4.24,2.6,milk);tube(my,8,h+2.75,6,4.58,.48,a);tube(my,8,h+4,6,.095,2.23,brass)}
 }
 batch(g)
}
const woodColor='#ab754e'
function initScene(){
 renderer=useCpu()?soft($('canvas')):new T.WebGLRenderer({canvas:$('canvas'),alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});renderer.localClippingEnabled=true;scene=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,.1,650);sky=new T.HemisphereLight(0xfffbef,0xfadbc9,1.88);sun=new T.DirectionalLight(0xfff4db,1.69);sun.position.set(-10,20,11);scene.add(sky,sun);surface=$('canvas');window.addEventListener('resize',resizeWorld)
}
function resizeWorld(){
 let W=innerWidth,H=innerHeight
 renderer.setPixelRatio(Math.min([.75,1.15,2][S.pref.quality],devicePixelRatio,Math.sqrt([600000,1400000,3300000][S.pref.quality]/(W*H))));renderer.setSize(W,H,false);camDirty=true
}
function lighting(){
 let night=S.time<360||S.time>=1110
 sky.intensity=S.extra.dim?.81:night?1.21:S.sky===2?1.48:1.91;sun.intensity=night?1.15:S.sky===2?1:1.83
 sky.color.set(night?'#acb6ff':S.sky===2?'#d1dcfe':'#fffdf2');sun.color.set(night?'#ffc77f':Number(z.light)<3600?'#ffe4bc':'#fff8e8')
 document.body.classList.toggle('night',night);$('rain').hidden=S.sky!==2;$('rain').style.animationPlayState=S.pref.motion?'paused':'running'
}
function onCam(){
 let W=innerWidth,H=innerHeight,aspect=W/H,[x,y,b,d]=z.bounds,h=d-y,w=b-x,phi=mode==='bird'?1.566:mode==='cut'?.5:mode==='close'?.4:pitch,ct=Math.cos(yaw),sn=Math.sin(yaw)
 let wide=Math.abs(w*ct)+Math.abs(h*sn),deep=Math.abs(w*sn)+Math.abs(h*ct),vh=mobile()?.66:.748,vw=.917
 baseZoom=!z.id?(mode==='bird'?Math.max(237/aspect,182):mode==='close'?9:Math.max(36,33/aspect)):mode==='close'?Math.max(6.2,6.45/aspect):Math.max(wide/(vw*aspect),(deep*Math.sin(phi)+(mode==='bird'?.1:2.65)*Math.cos(phi))/vh)
 let m=baseZoom/zoom,off=mobile()?.019:.012
 cam.left=-m*aspect/2;cam.right=-cam.left;cam.top=m*(.5+off);cam.bottom=-m*(.5-off);cam.near=mode==='close'&&(!!seatKey||roster.some(a=>dist(a.p,center)<.38))?207.18:.1;cam.updateProjectionMatrix()
 let [a,b1]=center,ha=mode==='close'?.86:mode==='bird'?0:.87
 cam.position.set(a+sn*Math.cos(phi)*208,ha+Math.sin(phi)*208,b1+ct*Math.cos(phi)*208);cam.lookAt(a,ha,b1);cam.updateMatrixWorld()
 for(let {m,normal} of walls){let dot=sn*normal[0]+ct*normal[1];m.visible=mode!=='bird'&&!(dot<-.045||mode==='close'&&dot<.26);m.scale.y=1}
 for(let door of doors)door.gate.visible=mode!=='bird'&&(door.k===1||mode!=='close')
 renderer.clippingPlanes=mode==='cut'?[new T.Plane(new T.Vector3(0,-1,0),sectionH)]:[]
 camDirty=false
}
function view(which,at=null){
 mode=which;let [x,y,b,d]=z.bounds;zoom=1;followCam=which==='close'&&!at;yaw=which==='bird'?0:which==='cut'?-.16:which==='close'?.14:.42;pitch=.86
 center=at||(!z.id&&which!=='bird'||which==='close'?[...player.p]:[(x+b)/2,(y+d)/2])
 if(ceiling)ceiling.visible=false;inspectOnly=false;camDirty=true;updateHud()
}
function through(k){
 if(doorPending)return;let to=z.id===27?0:z.id===1&&k===3?2:z.id===2&&k===0?1:k===0||k===1?0:({1:11,11:3,12:21,21:12,24:25,25:26,26:24}[z.id]||0)
 if(k===2&&z.id!==27)to=(z.id>=21?14:z.id===11?0:11)
 if(k===3&&z.id!==1&&z.id!==27)to=z.id>=15?11:z.id===11?15:z.id===14?0:z.id===2?10:14
 let p=to?null:entry(z,k);if(z.id===2&&k===0)p=[R[1].width-.73,R[1].doors[3][1]]
 doorPending={time:clock+.42,to,p,k};doorHold=k;player.path=[];walk=null;note('開門中  ·  '+R[to].name)
}
function enter(id,p=null,which='view'){
 let then=now();if(!R[id])return
 hide();S.area=id;z=R[id];if(S.season>=z.s)S.mode=z.s
 S.visits[id]=(S.visits[id]||0)+1;save();keys.clear();dest=null;walk=null;seatKey='';focusKey='';sel=null;travelDelay=.8;doorPending=null;routeIndex=-1
 if(world)clearGroup(world)
 lampBank.length=0;rackScreens.length=0;rackClock=-1;roomSigns.clear()
 walls=[];doors=[];moving=[];ceiling=null;routeGroup=null;world=group(scene);nav=network(z);lighting()
 if(id)inside(z);else plaza()
 newCrowd();syncStation();if(p)player.p=nav.snap(p)
 focusObj=mesh(world,ringGeometry,mat('#ffb137',false),0,.08,0,.5,.5,.5);focusObj.rotation.x=pi/2;focusObj.visible=false
 view(which);onCam();zoneChanges++;syncMap();loaded=true;lastEnter=now()-then
}
function route(i){
 if(routeGroup)clearGroup(routeGroup);routeGroup=group(world);routeIndex=i;if(i<0)return
 let [n,p,w,c]=z.paths[i];for(let j=1;j<p.length;j++){
 stick(routeGroup,p[j-1],p[j],.055,.04,.099,c);tube(routeGroup,p[j][0],.06,p[j][1],.149,.079,c)
 }batch(routeGroup)
}
function selectObj(t){
 sel=t;focusKey=t.k;focusObj.visible=true;focusObj.position.set(t.x,(t.height||.8)+.068,t.y);focusObj.scale.set(Math.max(t.w*.635,.32),Math.max(t.d*.635,.32),.41)
}
function proj(x,h,y){let p=new T.Vector3(x,h,y).project(cam);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2,p.z]}
function unproj(x,y,h=0){castRay.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);plane.constant=-h;let v=new T.Vector3();castRay.ray.intersectPlane(plane,v);return [v.x,v.z]}
function drawFrame(t,dt){
 travelDelay-=dt
 if(doorPending&&clock>=doorPending.time){enter(doorPending.to,doorPending.p);return}
 let moved=false
 if(!$('sheet').open&&!doorPending){
 let dx=+keys.has('KeyD')-keys.has('KeyA')+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('KeyS')-keys.has('KeyW')+keys.has('ArrowDown')-keys.has('ArrowUp')
 if(dx||dy){drive(dx,dy,dt);moved=true}
 else if(player.path.length){
 moved=stepAgent(player,dt*(z.id?4.4:6.8))
 if(!player.path.length){let a=walk;walk=null;dest=null;if(a)a()}
 }}
 animateCast(t,dt,moved)
 if(followCam&&moved){center=[...player.p];camDirty=true}
 if(camDirty)onCam()
 for(let a of doors){
 if(mode==='close')a.gate.visible=a.k===1||!!doorPending||dist(player.p,a.p)<1.38
 let open=(doorPending&&a.k===doorHold)||dist(player.p,a.p)<1.3;a.val=clamp(a.val+(open?dt:-dt)*3.6,0,1)
 if(a.k===1)a.gate.rotation.y=a.val*pi/2;else a.pair.forEach((v,j)=>{v.position.x=(j?1:-1)*a.len/4+(a.k===0?(j?1:-1)*a.len*.525:a.len*.98)*a.val})
 }
 if(!S.pref.motion&&!S.fault[z.id])for(let {m,t:o}of moving){let f=Math.sin(clock*1.17)*.27;m.position.set(o.x+Math.sin(m.rotation.y)*o.d*f,.919,o.y+Math.cos(m.rotation.y)*o.d*f)}
 tickRackScreens(t);renderer.render(scene,cam);stats.frames++;if(clock>=glance){glance=clock+.15;updateMarks();paintMap()}
}

