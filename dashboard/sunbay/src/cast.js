const names='禾禾 阿澈 米可 小律 若晴 祐寧 采書 晨光 小硯 秋實 季安 允文 窩窩 思梅 霏霏 映青 麥仔 可露 拾光 阿影 悠里 阿箱 小牧 星湛 陶陶 知夏 佑城 小米 椒鹽 小晶 光舟 葉子 十瓦 阿錫 水澄 熱可 阿軸 芽芽 阿凱 冬冬 燈燈 穆川 定海 星汐 觀漂令 霽陽 巡脈人 遠星 秤島匠 春雨 遠鏡客 小氫 澄澄 樂樂 蘇木 達達'.split(' ')
const cast=[{id:0,name:'晴灣旅人',role:'玩家',home:1},...names.map((name,j)=>({name,id:j+1,home:j<52?1+Math.floor(j/2):0,role:j<52?R[1+Math.floor(j/2)].actors[j%2]:['總務秘書','材料快遞','園區巡檢','導覽志工'][j-52]})),{id:57,name:'迎賓阿棠',home:27,role:R[27].actors[0]},{id:58,name:'導覽小樓',home:27,role:R[27].actors[1]}]
function skinActor(c,p,theta=0){
 let g=group(world,...[p[0],0,p[1]],theta),k=c.id,face=['#f8cda4','#ffd5ae','#e6aa7b','#c58660','#ffd1a0'][k%5],hair=['#342735','#693c28','#a55d37','#202e45','#71605e','#433536'][k%6],color=k?['#297486','#d17851','#544e89','#236e60','#e1a33f','#356593','#d26777'][k%7]:'#e38032',body=group(g),head=group(body,0,1.02,0),eyes=group(head),arms=[],legs=[],hand=group(body),main=group(head)
 const dot=(x,y,b,a,h,d,C)=>ball(main,x,y,b,a,h,d,C)
 dot(0,0,0,.373,.369,.348,hair);dot(0,-.042,.058,.354,.329,.317,face)
 dot(0,.21,-.005,.355,.166,.341,hair)
 for(let l of [-1,1]){
 dot(l*.333,-.086,.072,.047,.063,.04,face)
 dot(l*.208,-.127,.301,.06,.026,.022,'#e68971')
 dot(l*.308,.005,.119,.061,.12+.034*(k%3),.132,hair)
 if(k%4===1)dot(l*.269,.237,-.132,.142,.136,.122,hair)
 if(k%4===2)dot(l*.264,-.097,-.13,.116,.208,.173,hair)
 ball(eyes,l*.133,-.055,.35,.043,.062,.026,ink)
 ball(eyes,l*.127,-.034,.373,.014,.019,.011,'#ffffff')
 if(k%5===2){let gg=mesh(main,ringGeometry,mat(ink),l*.133,-.054,.369);gg.scale.setScalar(.079)}
 dot(l*.137,.047,.341,.05,.011,.016,hair).rotation.z=l*.14
 }
 for(let i=-2;i<=2;i++)dot(i*.091,.16+Math.abs(i)*.01,.286-.013*Math.abs(i),.08,.086+(k+i+4)%3*.019,.058,hair).rotation.z=(k%2?.48:-.33)
 let mouth=ball(head,0,-.157,.359,.04,.012,.012,'#914739')
 if(k%5===2)cube(main,0,-.055,.37,.113,.013,.019,ink)
 if(c.home>=14&&k%2||!k){
 let cap=k?(k%3?brass:milk):'#28a592'
 dot(0,.23,0,.374,.15,.351,cap);dot(0,.196,.251,.376,.037,.19,cap);cube(main,0,.295,.322,.11,.073,.025,milk)
 }else if(k%3===1){dot(-.245,.138,.288,.068,.044,.039,brass);dot(-.174,.14,.306,.041,.046,.04,milk)}
 else if(k%3===0)for(let v of [-1,1])dot(v*.362,0,0,.059,.126,.11,blue)
 let torso=group(body)
 ball(torso,0,.465,0,.197,.236,.15,color);tube(torso,0,.402,0,.338,.197,color)
 cube(torso,0,.525,.146,.071,.124,.022,milk)
 cube(torso,.098,.456,.132,.071,.056,.027,brass);cube(torso,0,.308,0,.279,.092,.204,ink)
 if(k%4===0)cube(torso,0,.47,-.156,.305,.28,.125,pine)
 for(let s of [-1,1]){
 let a=group(body,.182*s,.552,.015);arms.push(a);ball(a,0,-.092,0,.063,.113,.069,color);ball(a,0,-.196,.003,.063,.067,.067,face)
 let f=group(body,.087*s,.309,0);legs.push(f);ball(f,0,-.121,0,.077,.161,.092,ink);ball(f,0,-.245,.032,.084,.065,.123,k%2?black:milk)
 batch(a);batch(f)}
 let shade=mesh(g,quadG,shadeMat,0,.012,0,.99,.87);shade.rotation.x=-pi/2
 batch(main);batch(eyes);batch(torso)
 let actor={...c,p:[...p],g,head,body,legs,arms,eyes,mouth,yaw:theta,pose:'站立',path:[],stall:0,recover:0,phase:k*1.932,wait:0,say:0,station:null,override:null}
 return actor
}
const ringGeometry=new T.TorusGeometry(1,.094,5,19),shadeMat=painting(128,128,c=>{let gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#19201ca6');gr.addColorStop(.54,'#242a2352');gr.addColorStop(1,'#33333300');c.fillStyle=gr;c.fillRect(0,0,128,128)})
shadeMat.transparent=true;shadeMat.depthWrite=false;shadeMat.userData.local=false
function pose(a,p,t){
 let tm=S.pref.motion?1:t+a.phase,w=p==='行走',seat=['坐下','工作','開會','演奏','看盤'].includes(p),wave=p==='揮手',chat=p==='交談',work=seat&&p!=='坐下'||['維修','沖煮'].includes(p),blink=p==='微笑'||(!S.pref.motion&&tm%4.5<.11)
 a.pose=p;a.g.position.set(a.p[0],0,a.p[1]);a.g.rotation.y=a.yaw
 a.body.position.y=seat?.112:w?.056*Math.abs(Math.sin(tm*9)):.007*Math.sin(tm*3)
 a.head.rotation.z=chat?.118*Math.sin(tm*4):wave?-.125:.024*Math.sin(tm*2)
 a.head.rotation.x=work?.133+.051*Math.sin(tm*4):0
 a.eyes.scale.y=blink?.16:1;a.mouth.scale.y=.012*(chat?1.5+Math.abs(Math.sin(tm*8))*2.7:wave||blink?2.8:1)
 for(let i=0;i<2;i++){
 let s=i*2-1;a.legs[i].rotation.x=seat?-1.33:w?s*Math.cos(tm*9)*.62:0
 let arm=a.arms[i];arm.rotation.x=w?-s*Math.cos(tm*9)*.61:work?-1.28+.24*Math.sin(tm*9+i*3):chat?-.87+s*.39*Math.sin(tm*5):wave&&i?-2.92:-.17
 arm.rotation.z=wave&&i?.63+.32*Math.sin(tm*8):.139*s
 }}
let shift=-1
function newCrowd(){
 shift=Math.floor(S.time/180)
 roster=[];player=skinActor(cast[0],nav.snap(z.spawn),.55);roster.push(player)
 let candidates=z.items.filter(t=>t.op),occupied=[]
 if(z.id){
 let options=candidates.filter(t=>['desk','table','piano','deck','round','scope','bench','map','sink'].includes(t.type))
 let ix=0
 for(let t of [...options,...candidates]){
  if(occupied.some(p=>dist(t.op,p)<1.24)||dist(player.p,t.op)<1.02||z.doors.some(d=>dist(t.op,d)<1.09))continue
  let member=cast.filter(c=>c.id&&c.home===z.id)[ix]||cast[z.id*2-1+ix],p=nav.snap(t.op)
  // 12 機房／21 供電站／22 區域電網：當班角色站到走道面對設備，身體與名牌對齊、不被桌櫃遮住（修幽靈名牌）
  if(z.id===12)p=t.k==='01'?[6.35,10.85]:t.k==='05'?[14.35,9.15]:p
  if(z.id===21)p=ix===0?[4.7,5.35]:[10.9,5.15]
  if(z.id===22)p=ix===0?[7,7.95]:[11.2,7.8]
  if(z.id===23)p=ix===0?[10,8.05]:[4.75,6.35]
  let a=skinActor(member,p,z.id===12?.5:z.id===21?pi+.35:z.id===22||z.id===23?pi:towards[t.side]+pi)
  a.station=t;a.job=(z.id===12||z.id===21||z.id===22||z.id===23)?'維修':['sink','bench'].includes(t.type)?(z.id===9||z.id===7?'沖煮':'維修'):t.type==='piano'?'演奏':z.id===6?'開會':z.id===3?'看盤':'工作'
  if(!['沖煮','維修'].includes(a.job)){let c=group(world);seat(c,p[0],p[1],a.yaw,z.tint);batch(c)}
  occupied.push(p);roster.push(a)
  if(++ix===2)break
 }
 }
 let pals=z.id?[53+(z.id+Math.floor(S.time/180))%4,53+(z.id+1+Math.floor(S.time/180))%4]:[53,54,55,56]
 for(let [i,k]of pals.entries()){
 let path=patrol(z,i),a=skinActor(cast[k],nav.snap(path[0]));a.tour=path;a.idx=1;a.wait=i*.65;roster.push(a)
 }
 for(let a of roster)pose(a,a.job||'站立',0)
}
function patrol(r,i){
 // 21 巡行走中央走道，身體可見、名牌貼著人，不穿進機櫃
 if(r.id===21)return i%2?[[13.2,5.15],[9.6,5.35],[6.05,5.15],[2.65,5.35],[6.05,5.6],[9.6,5.6]]:[[2.65,5.35],[6.05,5.15],[9.6,5.35],[13.2,5.15],[9.6,5.6],[6.05,5.6]]
 // 23 巡行走中央電纜槽走道，身體可見、名牌貼著人，不穿機組列與平衡桌
 if(r.id===23)return i%2?[[13,8.15],[10.5,8.15],[7,8.15],[3.5,8.15],[7,7.9],[10.5,7.9]]:[[3.5,8.15],[7,8.15],[10.5,8.15],[13,8.15],[10.5,7.9],[7,7.9]]
 // 22 巡行走中央電纜槽走道，身體可見、名牌貼著人，不穿沙盤與調度台
 if(r.id===22)return i%2?[[15.3,7.8],[11,8.15],[7,8.15],[3,7.8],[7,7.55],[11,7.55]]:[[3,7.8],[7,8.15],[11,8.15],[15.3,7.8],[11,7.55],[7,7.55]]
 if(!r.id)return [[[-10,15],[1,9],[10,12],[-6,18]],[[10,18],[-2,15],[-9,11],[3,10]],[[8,23],[1,20],[-7,27],[0,32]],[[17,12],[13,22],[19,24],[26,17]]][i%4]
 let p=r.items.filter(t=>t.op);return [0,1,2,3,4].map((x)=>p[(i*4+x*(i+2)+1)%p.length].op)
}
function tours(list,dt,stats){
 for(let a of list){
 if(!a.tour||a.say>clock||a.override)continue
 a.wait-=dt;if(a.wait>0)continue
 if(!a.path.length){aim(a,a.tour[a.idx%a.tour.length]);a.idx++;if(stats)stats.started++}
 let q=a.path[0];if(!q)continue
 if(a.path.length>1&&dist(a.p,q)<.09)q=a.path[1]
 let yieldTo=list.find(b=>b!==a&&b.tour&&b.id<a.id&&b.path.length&&dist(a.p,b.p)<.82&&dist(b.p,q)<dist(a.p,b.p))
 if(yieldTo&&(a.pause||0)<.44){a.pause=(a.pause||0)+dt;continue}
 a.pause=0;a.moving=stepAgent(a,dt*1.64)
 if(!a.path.length){a.wait=.95+(a.idx%4)*.25;a.moving=false;if(stats)stats.arrivals++}
 }}
function sitDown(t){
 seatKey=t.k;player.yaw=towards[t.side]+(t.type==='chair'?pi:0)
 view('close',[t.x,t.y]);yaw=player.yaw+.31;camDirty=true
}
function animateCast(t,dt,movingPlayer){
 if(z.id&&shift!==Math.floor(S.time/180)&&!$('sheet').open){
 shift=Math.floor(S.time/180)
 for(let j=0;j<2;j++){
 let a=roster[3+j];if(!a)continue
 let b=skinActor(cast[53+(z.id+j+shift)%4],a.p,a.yaw)
 clearGroup(a.g);Object.assign(b,{idx:a.idx,tour:a.tour,path:a.path,goal:a.goal,wait:a.wait});roster[3+j]=b
 }}
 tours(roster,dt)
 for(let a of roster){
 let p=a.override||(a.say>clock?a.gesture:a.id===0?(movingPlayer?'行走':seatKey?'坐下':'站立'):a.station?((t+a.phase)%16<2?'坐下':a.job):a.wait>0?(a.idx%2?'揮手':'交談'):'行走')
 pose(a,p,t)
 if(a===player&&seatKey){
 let seat=findItem(seatKey);a.g.position.set(seat.x,seat.type==='sofa'?.076:seat.type==='table'?.32:seat.type==='bed'?.11:0,seat.y)
 }
 }}

