const boxG=new T.BoxGeometry(1,1,1),ballG=new T.SphereGeometry(1,12,9),tubeG=new T.CylinderGeometry(.5,.5,1,14),hexG=new T.CylinderGeometry(.15,.5,1,7),quadG=new T.PlaneGeometry(1,1),materials=new Map()
const ink='#173747',brass='#d7a250',milk='#fff8e4',glass='#8ce2e3',pine='#247063',coral='#ef8559',blue='#387798',stone='#82939a',black='#23303b'
const col=s=>new T.Color(s),mix=(a,b,p)=>'#'+col(a).lerp(col(b),p).getHexString()
function mat(c,lit=true){let k=c+lit;if(!materials.has(k))materials.set(k,lit?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c}));return materials.get(k)}
function group(p,x=0,y=0,b=0,a=0){let g=new T.Group();g.position.set(x,y,b);g.rotation.y=a;p.add(g);return g}
function mesh(p,g,m,x,y,b,w=1,h=1,d=1){let a=new T.Mesh(g,m);a.position.set(x,y,b);a.scale.set(w,h,d);p.add(a);return a}
function cube(p,x,y,b,w,h,d,c,lit=true){return mesh(p,boxG,mat(c,lit),x,y,b,w,h,d)}
function ball(p,x,y,b,w,h,d,c){return mesh(p,ballG,mat(c),x,y,b,w,h,d)}
function tube(p,x,y,b,w,h,c){return mesh(p,tubeG,mat(c),x,y,b,w,h,w)}
function span(p,x,y,b,X,Y,B,w,c){let d=new T.Vector3(X-x,Y-y,B-b),o=tube(p,(X+x)/2,(Y+y)/2,(B+b)/2,w,d.length(),c);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function stick(p,a,b,h,w,d,c){let l=dist(a,b),o=cube(p,(a[0]+b[0])/2,h,(a[1]+b[1])/2,l,w,d,c);o.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);return o}
function flat(p,coords,h,c,depth=0){let form=new T.Shape(coords.map(([x,y])=>new T.Vector2(x,-y))),geometry=depth?new T.ExtrudeGeometry(form,{depth,bevelEnabled:false}):new T.ShapeGeometry(form);geometry.userData.local=true;let o=mesh(p,geometry,mat(c),0,h-depth,0);o.rotation.x=-pi/2;return o}
function painting(w,h,fn,lit=false){
 let a=document.createElement('canvas');a.width=w;a.height=h;let ctx=a.getContext('2d',{willReadFrequently:true});fn(ctx,w,h);let texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 let m=lit?new T.MeshLambertMaterial({map:texture}):new T.MeshBasicMaterial({map:texture});m.userData.local=true;return m}
function print(c,text,x,y,h,color=milk,max=900,bold=700){c.fillStyle=color;c.font=bold+' '+h+'px "Noto Sans CJK TC", "Microsoft JhengHei",sans-serif';c.textBaseline='middle';c.fillText(text,x,y,max)}
let roomSigns=new Map()
function logo(p,x,y,b,w,h,label,bg,fg=milk){let key=label+bg+fg,m=roomSigns.get(key)||painting(512,112,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=brass;c.fillRect(9,12,6,88);print(c,label,34,54,58,fg,453)});roomSigns.set(key,m);return mesh(p,quadG,m,x,y,b,w,h)}
function panel(p,x,y,b,w,h,t,label=t.n||z.name){
 let m=painting(480,280,(c,W,H)=>{
 c.fillStyle='#0d2134';c.fillRect(0,0,W,H);let a=hash(label),tickcol=['#56d9cd','#f2ae68','#94dcec','#e9ea95'][a%4]
 print(c,z.no+'   /   '+label,21,37,31,'#fcf7eb',435);print(c,'SUNBAY    '+t.k+'    •    '+(z.s===1?'S1':'S2'),22,81,19,tickcol);c.fillStyle='#1e3a4d';c.fillRect(20,100,440,2)
 if(z.id==3){
 let rows=prices('2330'),lo0=Math.min(...rows.map(r=>r[3])),hi0=Math.max(...rows.map(r=>r[2]));rows.forEach(([d,o,hi,lo,cl],j)=>{let y=v=>238-(v-lo0)*128/Math.max(1,hi0-lo0);let color=cl>=o?'#ff8274':'#59e4bf';c.fillStyle=color;c.fillRect(30+j*22,y(hi),3,Math.max(1,y(lo)-y(hi)));c.fillRect(25+j*22,Math.min(y(cl),y(o)),13,Math.max(2,Math.abs(y(cl)-y(o))))});print(c,'2330   '+rows.at(-1)[0]+'   '+rows.at(-1)[4],20,256,21,milk)
 }else{
 let it=z.items.slice(0,5)
 if(a%3===1){c.strokeStyle=tickcol;c.lineWidth=15;c.beginPath();c.arc(95,185,53,-pi/2,pi*(.1+count()/645));c.stroke();print(c,count(),68,184,32,milk);print(c,'/ 645',80,218,17,glass);it.slice(0,4).forEach((u,j)=>{print(c,u.n,191,131+j*37,22,milk,162);print(c,u.power+'W',365,131+j*37,20,tickcol)})}
 else it.forEach((v,i)=>{print(c,v.k+'  '+v.n,20,125+32*i,19,milk,174);c.fillStyle='#314a5e';c.fillRect(212,119+i*32,148,12);c.fillStyle=tickcol;c.fillRect(212,119+i*32,Math.min(145,v.power*.65+3),12);print(c,v.power+' W',375,126+32*i,18,tickcol)})}
 })
 cube(p,x,y,b-.04,w+.064,h+.061,.078,black)
 let output=mesh(p,quadG,m,x,y,b+.004,w,h);if(Z1[z.no]&&z.id!==3&&+t.k<=5&&t.op)lampBank.push([t,output,1]);return output
}
function batch(root){
 root.updateWorldMatrix(true,true)
 let tmpMat=new T.Matrix4(),set=new Map(),inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.map||o.geometry.userData.local||o.material.transparent||o.userData.live)return
 let key=o.geometry.id+'_'+o.material.type
 if(!set.has(key))set.set(key,[]);set.get(key).push(o)})
 for(let list of set.values()){
 if(list.length<(renderer.software?3:2))continue
 let m=mat('#ffffff',list[0].material.type!=='MeshBasicMaterial')
 let b=new T.InstancedMesh(list[0].geometry,m,list.length)
 list.forEach((o,j)=>{b.setMatrixAt(j,tmpMat.multiplyMatrices(inv,o.matrixWorld));b.setColorAt(j,o.material.color);o.removeFromParent()});if(!renderer.software)b.computeBoundingSphere();root.add(b)}
}
function clearGroup(g){
 let disposed=new Set()
 g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry?.userData.local)o.geometry.dispose();if(o.material?.userData.local&&!disposed.has(o.material)){disposed.add(o.material);o.material.map?.dispose();o.material.dispose()}})
 g.removeFromParent()
}
function leaf(p,x,y,b,h=.86,seed=1){
 tube(p,x,y+h*.185,b,h*.38,h*.37,'#be7450');tube(p,x,y+h*.32,b,h*.43,h*.086,'#e6af7e');tube(p,x,y+h*.37,b,h*.33,.018,'#674d37')
 for(let i=0;i<8;i++){let a=i*2.4+seed;let L=ball(p,x+Math.sin(a)*h*.15,y+h*(.57+i*.023),b+Math.cos(a)*h*.15,h*.115,h*.282,h*.095,['#408657','#6cac69','#96ba69','#377f60'][i%4]);L.rotation.set(.47*Math.cos(a),0,-.58*Math.sin(a))}
}
function seat(p,x,b,a,c,high=false){let g=group(p,x,0,b,a)
 tube(g,0,.21,0,.072,.38,ink);tube(g,0,.055,0,.4,.064,stone);cube(g,0,.427,0,.52,.104,.51,c);cube(g,0,.74,-.239,.5,high?.51:.32,.087,c).rotation.x=-.12;cube(g,0,.62,-.24,.09,.33,.06,ink)}
function floorMat(shape,r){
 let [x,y,X,Y]=r.bounds,w=X-x,h=Y-y,n=r.id>10?1:.6
 let m=painting(1024,1024,(c,W,H)=>{
 c.scale(W/w,H/h);c.translate(-x,-y);let rnd=rand(r.id*65)
 c.fillStyle=mix(r.mat[0],milk,.43);c.fillRect(x,y,w,h)
 for(let j=Math.floor(y);j<Y;j+=n)for(let i=Math.floor(x)-1+(r.id<11?rnd()*.9:0);i<X;i+=r.id<11?1.83:1){
 c.fillStyle='rgba(147,105,77,'+(rnd()*.09)+')';c.fillRect(i,j,1.85,n);c.lineWidth=.018;c.strokeStyle='rgba(47,62,67,.15)';c.strokeRect(i,j,r.id<11?1.83:1,n)}
 let glow=c.createLinearGradient(x,y,X,Y)
 glow.addColorStop(0,'#25435223');glow.addColorStop(.46,'#ffffef19');glow.addColorStop(1,'#55452e24')
 c.fillStyle=glow;c.fillRect(x,y,w,h)
 if(r.id>=15){
 c.lineWidth=.085;c.strokeStyle=r.tint+'95';c.beginPath();r.outline.forEach(p=>c.lineTo(...p));c.stroke()
 for(let t of r.items.slice(0,5)){
 let [l,m,b,k]=t.pad;c.save();c.translate((l+b)/2,(m+k)/2);c.rotate(-towards[t.side]);c.font="bold .285px sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink+'AC';c.fillText(t.k,0,0);c.restore()
 }
 }else if(/磨石|樹脂|軟木/.test(r.coat[0])){
 for(let i=0;i<5300;i++){c.fillStyle=i%3?'#69463317':'#fffbee58';c.fillRect(x+w*rnd(),y+h*rnd(),.046,.026)}}
 for(let a of r.items.filter(t=>t.type==='top'&&t.k.startsWith('L'))){
 let grad=c.createRadialGradient(a.x,a.y,0,a.x,a.y,2.25);grad.addColorStop(0,r.light<3600?'#fff4bd69':'#ecfeff66');grad.addColorStop(1,'#fff7d700')
 c.fillStyle=grad;c.fillRect(a.x-2.25,a.y-2.25,4.5,4.5)}
 c.strokeStyle=r.tint+'60';c.lineWidth=.09;c.setLineDash([.24,.12]);let ps=r.paths[r.id>10?2:3][1];c.beginPath();ps.forEach(([x,y])=>c.lineTo(x,y));c.stroke();c.setLineDash([])
 for(let t of r.items.filter(o=>o.op)){
 c.shadowColor='#2c2620a0';c.shadowBlur=17;c.shadowOffsetY=5;c.shadowOffsetX=-4;c.fillStyle='#6453476b';c.fillRect(t.x-t.w/2,t.y-t.d/2,t.w,t.d);c.shadowBlur=0;c.shadowColor='transparent'
 if(t.k.startsWith('N'))continue
 let [l,q,g,u]=t.pad;c.lineWidth=.037;c.strokeStyle=r.id>10?'#e3a63a':'#38746c99';c.strokeRect(l,q,g-l,u-q)
 }
 },true)
 let G=shape.geometry,A=G.attributes.position,UV=G.attributes.uv;for(let i=0;i<A.count;i++)UV.setXY(i,(A.getX(i)-x)/w,1-(-A.getY(i)-y)/h);shape.material=m
}

