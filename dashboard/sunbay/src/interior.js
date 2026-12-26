let walls=[],doors=[],ceiling,hot=[],pings=[],routeGroup,lamps=[],moving=[],groundSet=[]
// 12 運算機房機櫃狀態面板：燈號/負載依時間變化（園區模型示意、未查證），前後兩面都有，不再全黑空白
let rackScreens=[],rackClock=-1
function rackPanelMat(t){
 let seed=hash(t.k+t.n)
 let draw=(c,W,H,time)=>{
  c.fillStyle='#14273c';c.fillRect(0,0,W,H)
  c.fillStyle='#1d3a56';c.fillRect(0,0,W,54)
  print(c,'12-'+t.k+'  '+t.n,18,28,27,'#aee9d8',470)
  let tickN=Math.floor(time*2)
  for(let col=0;col<4;col++)for(let rowI=0;rowI<9;rowI++){
   let x=18+col*122,y=72+rowI*46
   c.fillStyle=(rowI+col)%2?'#243d59':'#2b4a6b';c.fillRect(x,y,110,36)
   c.fillStyle='#3f6d94';c.fillRect(x+8,y+8,52,7);c.fillRect(x+8,y+21,38,6)
   for(let led=0;led<3;led++){
    let on=((seed+col*7+rowI*13+led*29+tickN*(led+1))%5)!==0
    c.fillStyle=!on?'#33506e':led===2&&((seed+rowI+tickN)%11===0)?'#ffb454':led===1?'#59d8ff':'#5cf2a0'
    c.beginPath();c.arc(x+76+led*13,y+18,5,0,7);c.fill()
   }
  }
  let load=.45+.3*Math.sin(time*.7+seed%9),temp=31+4*Math.sin(time*.45+seed%5)
  c.fillStyle='#0d1c2c';c.fillRect(18,492,476,34)
  c.fillStyle='#59d8ff';c.fillRect(18,492,476*load,34)
  print(c,'負載 '+Math.round(load*100)+'% · 回風 '+temp.toFixed(1)+'°C · 模型示意',26,510,21,'#eafff5',460)
 }
 let m=painting(512,544,c=>draw(c,512,544,0))
 rackScreens.push({m,draw,seed})
 return m
}
function tickRackScreens(time){
 if(!rackScreens.length||time-rackClock<.45)return
 rackClock=time
 for(let s of rackScreens){let cv=s.m.map.image;s.draw(cv.getContext('2d'),cv.width,cv.height,time);cv._pixels=null;s.m.map.needsUpdate=true}
}
// 21 機櫃供電站即時讀數（確定性園區模型示意、未查證，不當正式依據）：依園區時間/時段變化
function powerModel(sec=0){
 let mins=S.time,h=mins/60,dayCurve=.62+.38*Math.sin((h-7)/24*2*pi),load=58+52*Math.max(.18,dayCurve)+3.2*Math.sin(sec*.9)+1.6*Math.sin(sec*2.7+1)
 let kw=Math.max(24,load),pf=.93+.02*Math.sin(sec*.35),volt=415+4*Math.sin(sec*.5+2),amp=kw*1000/(Math.sqrt(3)*volt*pf)
 let shareA=.54+.05*Math.sin(mins/47),kwh=(S.day-1)*1960+kw*h*.86+mins*.42
 return {volt,amp,kw,kwh,pf,feederA:kw*shareA,feederB:kw*(1-shareA),capA:120,capB:120,at:timeString()}
}
function powerPanelMat(t){
 let seed=hash(t.k+t.n)
 let draw=(c,W,H,time)=>{
  let m=powerModel(time),tickN=Math.floor(time*2)
  c.fillStyle='#10243a';c.fillRect(0,0,W,H)
  c.fillStyle='#1b3a5c';c.fillRect(0,0,W,56)
  print(c,'21-'+t.k+'  '+t.n,18,29,27,'#aee9d8',400)
  for(let led=0;led<3;led++){let on=((seed+led*7+tickN*(led+1))%4)!==0;c.fillStyle=!on?'#33506e':led===2?'#ffb454':'#5cf2a0';c.beginPath();c.arc(448+led*24,28,7,0,7);c.fill()}
  let rows=[['電壓',m.volt.toFixed(1)+' V'],['電流',m.amp.toFixed(1)+' A'],['即時功率',m.kw.toFixed(1)+' kW'],['累計電量',m.kwh.toFixed(1)+' kWh'],['功率因數',m.pf.toFixed(2)]]
  rows.forEach(([k,v],i)=>{let y=80+i*42;c.fillStyle=i%2?'#18334f':'#1e4066';c.fillRect(18,y-20,476,38);print(c,k,30,y,24,'#9fd8e8');print(c,v,300,y,27,'#fff3cf',180)})
  ;[['A 饋線',m.feederA,m.capA,'#59d8ff'],['B 饋線',m.feederB,m.capB,'#5cf2a0']].forEach(([k,v,cap,col],i)=>{
   let y=286+i*50;print(c,k+'  '+v.toFixed(1)+' / '+cap+' kW',18,y,23,milk,300)
   c.fillStyle='#0d1c2c';c.fillRect(18,y+18,476,20);c.fillStyle=col;c.fillRect(18,y+18,476*Math.min(1,v/cap),20)
  })
  print(c,m.at+' · 園區模型示意、未查證',18,382,20,'#ffd98a',470)
 }
 let m=painting(512,400,c=>draw(c,512,400,0))
 rackScreens.push({m,draw,seed})
 return m
}
function powerScreen(p,x,y,b,w,h,t){
 cube(p,x,y,b-.04,w+.064,h+.061,.078,'#31485e')
 return mesh(p,quadG,powerPanelMat(t),x,y,b+.004,w,h)
}

const towards={S:0,N:pi,E:pi/2,W:-pi/2}
function inside(r){
 let g=group(world),outline=r.outline,top=r.h,tint=r.tint
 flat(g,outline,-.03,ink,.42);floorMat(flat(g,outline,0,milk),r)
 for(let [x,y,w,d,k] of r.parts){
  let a=x+w/2,b=y+d/2
  if(k==='C'){cube(g,a,1.25,b,w,2.5,d,ink);cube(g,a,1.97,b,w+.04,.1,d+.04,brass);continue}
  let h=k==='L'?.92:1.46;cube(g,a,.31,b,w,.62,d,mix(r.mat[1],ink,.37));cube(g,a,h,b,w,.057,d,tint)
  if(k==='G')mesh(g,boxG,glassMat,a,h*.65,b,w,h*.61,d)
  else for(let j=0;j<Math.max(w,d)*5;j++)cube(g,x+(w>.3?(j+.5)*.2:w/2),h*.58,y+(d>.3?(j+.5)*.2:d/2),w>.3?.084:w,h*.8,d>.3?.084:d,r.mat[3])
 }
 for(let j=1;j<outline.length;j++){
 let a=outline[j-1],b=outline[j],d=dist(a,b),v=[(b[0]-a[0])/d,(b[1]-a[1])/d],ang=-Math.atan2(v[1],v[0]),normal=[v[1],-v[0]]
 let foot=(p)=>(p[0]-a[0])*v[0]+(p[1]-a[1])*v[1]
 let side=p=>Math.abs((p[0]-a[0])*v[1]-(p[1]-a[1])*v[0])<.003&&foot(p)>-.002&&foot(p)<d+.002
 let gaps=[]
 r.doors.forEach((p,i)=>{if(side(p)){let t=foot(p),l=[.9,.7,.8,.8][i];gaps.push([t-l,t+l,i])}})
 r.windows.forEach(([p,q])=>{if(side(p)&&side(q))gaps.push([Math.min(foot(p),foot(q)),Math.max(foot(p),foot(q)),5])})
 let m=group(world,a[0],0,a[1],ang),core=group(g,a[0],0,a[1],ang),th=r.thick
 walls.push({m,normal})
 function wall(l,u,k=4){
 let x=(l+u)/2,len=u-l;if(len<.005)return
 if(k>=4){
 cube(core,x,.081,-th/2,len,.16,th,tint)
 cube(m,x,.44,-th/2,len,.76,th,mix(tint,ink,.27))
 cube(m,x,.827,0,len,.08,.085,brass)
 if(k===5){
 cube(m,x,1,-th/2,len,.38,th,r.mat[1]);cube(m,x,1.83,-th/2,len,1.32,.052,'#a4d9e7',false)
 for(let i=0;i<Math.ceil(len/1.1);i++)cube(m,l+i*len/Math.ceil(len/1.1),1.84,-.03,.056,1.31,.075,ink)
 cube(m,x,1.22,0,len,.09,th+.08,r.mat[3])
 }else{
 cube(m,x,1.662,-th/2,len,1.68,th,mix(r.mat[1],milk,.38))
 for(let i=l+.4;i<u;i+=.84)cube(m,i,1.66,.008,.035,1.64,.033,mix(tint,milk,.57))
 if(len>3.2){cube(m,x,1.66,.05,2.71,.78,.095,ink);logo(m,x,1.66,.107,2.61,.602,r.no+'   '+r.name,tint)}
 }
 }else{
 for(let v of [l,u])cube(m,v,1.2,-.06,.058,2.4,.17,ink)
 let gate=group(world,...[a[0]+v[0]*x,0,a[1]+v[1]*x],ang)
 let pair=[]
 for(let q of [-1,1]){
 let leaf=group(gate,q*len/4,0,0)
 mesh(leaf,boxG,glassMat,0,1.15,0,len/2,2.3,.048);cube(leaf,0,1.14,0,len/2,.07,.067,brass);cube(leaf,-q*len*.23,1.1,0,.05,2.2,.045,ink)
 pair.push(leaf)}
 if(k===1){let pivot=group(world,r.ex||r.doors[1][0]-.70,0,0);pivot.attach(gate);gate=pivot}
 doors.push({gate,k,pair,len,val:0,p:r.doors[k]})
 cube(core,x,.014,0,len,.025,.47,k===1?'#72c499':'#ffbb50')
 logo(m,x,2.59,.123,1.58,.325,[r.no+'  正門','安全出口','西  進料','東  交接'][k],ink)
 }
 cube(m,x,2.72,-th/2,len,.46,th,ink);cube(m,x,2.91,0,len,.068,.13,brass)
 cube(m,x,(2.96+top)/2,-th/2,len,Math.max(.02,top-2.96),th,mix(tint,milk,.49))
 }
 let last=0
 for(let [l,u,k] of gaps.sort((x,y)=>x[0]-y[0])){wall(last,l);wall(l,u,k);last=u}wall(last,d)
 batch(m)
 }
 ceiling=group(world)
 for(let [a,b]of r.beams)stick(ceiling,a,b,r.h-.04,.19,.14,ink)
 for(let [x,y,w,d,k]of r.parts.filter(a=>a[4]==='C'))cube(ceiling,x+w/2,(2.5+top)/2,y+d/2,w,top-2.5,d,ink)
 for(let e of r.ext)for(let i=1;i<e.length;i++)stick(ceiling,e[i-1],e[i],top-.06,.16,.16,brass)
 for(let t of r.items.filter(o=>o.op))fixture(g,t)
 for(let t of r.items.filter(o=>o.type==='prop'))prop(g,t)
 for(let t of r.items.filter(o=>o.type==='top')){
 let x=t.x,b=t.y,h=t.level,l=t.k[0]==='L'
 let co=l?'#ffe6a1':t.circ==='AL'?coral:t.circ==='IT'?blue:stone
 cube(ceiling,x,h,b,t.w,.095,t.d,co,!l);span(ceiling,x,h,b,x,top,b,.034,ink)
 if(t.k==='M06')logo(ceiling,x,h-.28,b,t.w*2,.41,r.name,tint)
 if(t.k==='M01'||t.k==='M02')for(let i=-2;i<=2;i++)cube(ceiling,x,h-.052,b+i*.045,.47,.015,.019,ink)
 t.height=h
 }
 if(r.id===21){
  stick(g,[2.65,4.15],[12.6,4.15],.045,.09,.16,'#59d8ff');stick(g,[2.65,4.32],[12.6,4.32],.045,.09,.16,'#5cf2a0')
  for(let x of [2.65,6.05,9.6,12.6]){stick(g,[x,3.9],[x,4.4],.05,.1,.2,brass);cube(g,x,.14,4.24,.34,.28,.3,'#31485e');cube(g,x,.3,4.24,.2,.05,.2,'#ffb454',false)}
  stick(g,[7.8,4.3],[7.8,8.6],.04,.08,.14,coral);stick(g,[9.6,4.3],[10.6,8.7],.04,.08,.14,blue)
 }
 batch(g);batch(ceiling);ceiling.visible=false
}
function fixture(p,t){
 let a=t.w,b=t.d,s=t.type,rot=towards[t.side],front=t.side==='E'||t.side==='W',w=front?b:a,d=front?a:b
 let g=group(p,t.x,0,t.y,rot),wood=mix(z.mat[3],'#cb9262',.45),hue=z.tint,accent=t.k.startsWith('N')?mix(hue,wood,.38):hue,metal='#d4dedf',rnd=rand(hash(t.n)),h=.78
 const B=(x,y,b,w,h,d,c)=>cube(g,x,y,b,w,h,d,c),L=(x,y,b,w,h,c)=>tube(g,x,y,b,w,h,c)
 let legs=()=>{for(let k of [-1,1])for(let q of [-1,1])B(k*w*.415,.37,q*d*.38,.063,.74,.063,ink)}
 if(['desk','table','bench','round','map','sink','piano','deck','scope','scale'].includes(s)){
 legs();B(0,.66,0,w-.05,.105,d-.065,accent);B(0,.747,0,w,.087,d,s==='bench'?metal:wood)
 if(s==='desk'||s==='deck'||s==='scope'){
 let m=Math.min(1.21,w*.76);B(0,.9,-d*.2,.071,.31,.079,ink)
 ;(z.id===21?powerScreen:panel)(g,0,1.19,-d*.2,m,Math.min(.625,m*.65),t)
 B(0,.806,d*.16,w*.54,.034,.16,black)
 for(let i=0;i<7;i++)B((i-3)*w*.068,.827,d*.16,.023,.016,.11,stone)
 L(-w*.38,.887,d*.25,.11,.185,milk);L(-w*.38,.985,d*.25,.083,.01,'#7d4e39')
 if(s==='scope'){B(w*.3,1,.02,.18,.44,.12,ink);L(w*.3,1.24,.04,.22,.24,metal).rotation.x=.45}
 if(s==='deck'){for(let i=0;i<6;i++)L((i-2.5)*w*.12,.851,d*.32,.044,.068,i%2?brass:coral)}
 }else if(s==='piano'){
 B(0,.84,0,w,.12,d,black);for(let i=0;i<28;i++){B((i-13.5)*w/29,.91,.04,w/31,.044,d*.59,milk);if(![2,6].includes(i%7))B((i-13)*w/29,.94,-.08,w/54,.094,d*.4,black)}h=.97
 }else if(s==='sink'){B(-w*.12,.8,0,w*.55,.036,d*.64,stone);B(-w*.12,.82,0,w*.49,.024,d*.57,ink);L(0,.99,-d*.35,.054,.4,stone);B(0,1.18,-d*.21,.044,.065,d*.28,stone);L(w*.31,.95,0,.22,.3,milk)}
 else if(s==='map'){B(0,.82,0,w*.85,.08,d*.84,ink);for(let i=0;i<14;i++)B((rnd()-.5)*w*.68,.96,(rnd()-.5)*d*.6,.09,.3*rnd()+.18,.105,i%4?glass:brass)}
 else{for(let j=-1;j<=1;j+=2){B(.21*j*w,.804,-j*.19*d,.29*w,.021,.23*d,milk);B(.21*j*w,.825,-j*.19*d,.23*w,.02,.05,accent)}
 if(s==='bench'){B(0,.936,-d*.24,.6*w,.29,.25*d,ink);for(let i=-1;i<=1;i++)L(i*w*.18,1.112,-d*.24,.11,.092,coral)}}
 }else if(s==='sofa'||s==='bed'){
 B(0,.24,0,w*.97,.4,d*.96,ink);B(0,.456,0,w,.16,d,mix(wood,milk,.44));B(0,.71,-d*.42,w,.66,d*.15,accent)
 for(let k of [-1,1]){B(k*w*.44,.56,0,w*.105,.32,d,accent);B(k*w*.28,.67,-d*.185,w*.2,.26,d*.3,k>0?milk:brass).rotation.z=.19*k}
 if(s==='bed')B(0,.57,d*.17,w*.8,.13,d*.57,milk);h=.555
 }else if(s==='chair'){seat(g,0,0,pi,accent);h=.47}
 else if(s==='plant'){leaf(g,0,0,0,1.14,hash(t.n));h=1.16}
 else if(s==='camera'||s==='lamp'){
 for(let i=0;i<3;i++)span(g,0,1,0,Math.sin(i*2.095)*w*.4,.03,Math.cos(i*2.095)*d*.42,.055,ink)
 L(0,1.08,0,.07,.57,stone);B(0,1.35,0,w*.66,.42,d*.55,black);L(0,1.35,.2,.34,.22,s==='lamp'?milk:blue).rotation.x=pi/2;h=1.56
 }else if(['store','shelf','mop','coat','bin','cart'].includes(s)){
 h=s==='shelf'?1.9:s==='bin'?.76:s==='cart'?.94:s==='store'?1.28:1.34
 let islib=z.id===4&&(/^B0/.test(t.n)||t.k==='02'),flip=w<d&&s!=='cart'
 if(flip){g.rotation.y+=pi/2;[w,d]=[d,w]}
 B(0,.12,0,w*.94,.18,d*.86,ink);B(0,h,0,w,.06,d,wood)
 if(z.id===21){B(0,h-.1,d*.52,w*.92,.055,.03,'#5cf2a0');for(let i=0;i<Math.max(2,Math.round(w*2));i++)B((i/(Math.max(2,Math.round(w*2))-1)-.5)*w*.8,h*.62,d*.52,.16,.3,.04,[glass,brass,coral,blue][i%4])}
 for(let k of [-1,1])B(k*(w/2-.032),h/2,0,.06,h,d,accent)
 if(s==='shelf'||islib||s==='cart'){
 let rows=islib?5:s==='cart'?2:3
 for(let m=0;m<rows;m++){let y=.205+m*(h-.21)/rows;B(0,y,0,w,.049,d,wood)
 let n=islib?0:Math.floor(w*3.1)
 for(let v of islib&&t.k!=='02'?[-1,1]:[1]){
 if(islib){let stock=shelfRecords(t.k,m,v);stock.forEach((r,i)=>{let sz=Math.min(.09,w*.92/(stock.length||1)),hi=(h-.24)/rows*(.61+.25*rnd());B(-w*.46+i*sz,y+.03+hi/2,d*.23*v,sz*.86,hi,d*.42,[blue,coral,pine,milk,brass,ink][hash(r.id)%6])})}
 else for(let j=0;j<n;j++){let h1=.18+rnd()*.15;B((j-(n-1)*.5)*w*.92/n,y+h1/2+.02,0,w*.8/n,h1,d*.75,[wood,milk,stone,coral][j%4])}
 }}
 if(s==='cart')for(let k of [-1,1])for(let l of [-1,1])ball(g,k*w*.41,.09,l*d*.37,.08,.086,.045,black)
 }else{
 B(0,h*.52,0,w*.91,h*.87,d*.94,s==='bin'?pine:mix(wood,milk,.49))
 for(let i=1;i<4;i++){B(0,h*i/4,d*.48,w*.89,.022,.04,wood);B(0,h*i/4+.09,d*.5,Math.min(w*.4,.28),.03,.047,brass)}
 if(s==='coat')for(let q of [-1,1]){B(q*w*.22,h-.2,d*.48,.16,.54,.1,q>0?blue:ink);B(q*w*.22,h+.05,d*.46,.04,.17,.05,brass)}
 }
 }else if(s==='wall'||s==='access'||s==='baffle'||s==='curve'){
 if(w<d){g.rotation.y+=t.side==='W'?pi/2:-pi/2;[w,d]=[d,w]}
 h=s==='access'?1.57:2.07
 B(0,.1,0,w,.18,d,ink);B(0,h*.51,-d*.15,w*.97,h*.93,.12,accent)
 if(s==='curve'||s==='baffle'){B(0,h/2,0,w*.96,h,.1,milk);B(0,.09,.08,w,.1,d,milk)}
 else {(z.id===21?powerScreen:panel)(g,0,h*.62,.05,w*.93,Math.min(1.32,w*.66),t);B(0,h+.01,0,w,.055,d*.85,brass)}
 }else if(s==='speaker'||s==='power'||s==='rack'){
 h=s==='speaker'?1.25:s==='rack'?2.12:1.65
 if(d>w*1.45&&s!=='speaker'){g.rotation.y+=pi/2;[w,d]=[d,w]}
 B(0,h*.5,0,w,h,d,(z.id===12||z.id===21)?'#31485e':ink);let cols=Math.max(1,Math.round(w/.76))
 if((z.id===12||z.id===21)&&(s==='rack'||s==='power')){
  let pm=z.id===21?powerPanelMat(t):rackPanelMat(t)
  mesh(g,quadG,pm,0,h*.52,d/2+.016,w*.97,h*.9)
  let back=mesh(g,quadG,pm,0,h*.52,-d/2-.016,w*.97,h*.9);back.rotation.y=pi
  let bar=cube(g,0,h+.045,0,w*.96,.07,.09,'#5cf2a0',false);bar.userData.live=true
  B(0,.06,d/2+.01,w*.97,.1,.03,'#59d8ff');B(0,.06,-d/2-.01,w*.97,.1,.03,'#59d8ff')
 }
 for(let i=0;i<cols;i++){let c=(i-(cols-1)/2)*w/cols,u=w/cols
 B(c,h*.5,d*.495,u*.935,h*.94,.025,s==='power'?metal:black)
 if(s==='power'&&z.id!==12&&z.id!==21){B(c,1.24,d*.52,u*.75,.43,.07,accent);B(c,1.27,d*.56,u*.49,.19,.058,ink);for(let l=0;l<5;l++)B(c,.25+l*.065,d*.53,u*.56,.032,.03,stone);L(c, .84,d*.55,.117,.09,coral).rotation.x=pi/2}
 else if(s==='rack'&&z.id!==12&&z.id!==21){for(let l=0;l<13;l++){B(c,.18+l*.141,d*.506,u*.79,.08,.06,stone);B(c-u*.23,.18+l*.141,d*.54,u*.21,.025,.04,l%5?glass:coral)}}
 else for(let l of [.37,.89])L(c,l,d*.52,.33,.08,stone).rotation.x=pi/2}
 }else if(s==='roller'||s==='coil'){
 h=.79;legs();B(0,.56,0,w,.27,d,accent);let n=Math.round(d*7)+1;for(let j=0;j<n;j++){let v=L(0,.739,(j-(n-1)/2)*d/n,.112,w*.93,metal);v.rotation.z=pi/2}
 if(s==='coil'){for(let k of [-1,1])L(k*w*.31,1.18,0,.85,.09,ink).rotation.z=pi/2;L(0,1.18,0,.62,w*.62,brass).rotation.z=pi/2}
 else{let m=group(world,t.x,.91,t.y,rot);cube(m,0,0,0,w*.46,.23,d*.23,wood);cube(m,0,.13,0,w*.15,.03,d*.23,milk);moving.push({m,t})}
 }else{
 B(0,.46,0,w,.92,d,accent);B(0,1.03,0,w*.96,.24,d*.98,metal);B(0,1.42,-d*.33,w*.87,.63,d*.24,black)
 for(let k of [-1,1]){B(w*.384*k,1.37,0,w*.075,.74,d*.85,metal);B(w*.384*k,1.81,0,w*.08,.09,d*.94,brass)}
 B(0,1.83,-.1,w,.13,d*.87,milk);L(0,1.32,0,Math.min(.64,d*.52),.24,s==='chip'?brass:stone);L(0,1.6,0,.22,.26,ink);L(w*.4,2.01,-.28,.102,.25,coral);h=1.94
 }
 if(z.id>=15&&Number(t.k)<=5){
 let k=Number(t.k)
 if(['mill','chip','press'].includes(s)){
 let radius=Math.min(w*.65,d*.66,1.1)
 if(z.id===15){L(0,1.161,d*.11,radius,.038,'#8884c6')
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6)B(i*radius*.159,1.185,j*radius*.159+d*.11,radius*.141,.018,radius*.141,blue)}
 if(z.id===18||z.id===26)for(let m=-5;m<=5;m++)B(m*w*.052,1.25,d*.2,.035,.22,d*.33,stone)
 if(z.id===19){for(let i=0;i<12;i++){let j=i*pi/6;B(radius*.4*Math.cos(j),1.22,d*.18+radius*.4*Math.sin(j),.088,.122,.086,brass)}L(0,1.21,d*.18,radius*.79,.105,brass);L(0,1.27,d*.18,radius*.34,.012,ink)}
 if(z.id===17||z.id===20){B(0,1.17,d*.15,w*.62,.04,d*.44,pine);for(let l=-2;l<=2;l++)B(l*w*.1,1.215,d*.22,w*.068,.051,d*.15,black)}
 if(z.id===16)for(let i=-1;i<=1;i++)L(i*.16,1.18,d*.2,.113,.085,brass)
 }
 if(s==='power'||s==='rack'){for(let i=-1;i<=1;i++)B(i*.09,1.5,d*.55,.052,.06,.045,i===1?coral:glass)}
 }
 dFixtures(g,t,w,d,h);t.height=h
}
function prop(p,t){
 const q=findItem(t.parent),y=q.height+.022,x=t.x,b=t.y,k=hash(t.n),c=[coral,milk,brass,blue,pine][k%5]
 if(/瓶|杯|筒|筒燈|壺|筆|筒/.test(t.n)){tube(p,x,y+.086,b,.107,.17,c);tube(p,x,y+.18,b,.084,.021,ink)}
 else if(/線|環|帶|扣|盤/.test(t.n)){for(let j=0;j<3;j++)tube(p,x,y+.02*j,b,.133-j*.008,.018,ink);tube(p,x,y+.064,b,.045,.016,coral)}
 else if(/牌|盒|箱|儀|具|包/.test(t.n)){cube(p,x,y+.059,b,.145,.113,.1,c);cube(p,x,y+.12,b,.031,.014,.1,brass)}
 else{let g=group(p,x,y,b,(k%5-2)*.15);cube(g,0,0,0,.18,.015,.112,milk);for(let j=0;j<3;j++)cube(g,-.01,.01,j*.025-.034,.12-j*.023,.006,.008,ink);cube(g,.067,.015,.019,.046,.013,.047,c)}
 t.height=y+.1
}
const glassMat=new T.MeshBasicMaterial({color:0x77d1e4,opacity:.31,transparent:true,depthWrite:false})

