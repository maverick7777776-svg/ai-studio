function network(r){
 const [x,y,s,w,rows]=r.grid,h=rows.length,points=new Uint8Array(h*w),queue=new Int32Array(h*w),link=new Int32Array(h*w),seen=new Int32Array(h*w);
 rows.forEach((line,j)=>{for(let i=0;i<line.length;i+=2)points.fill(1,j*w+line[i],j*w+line[i+1])})
 const deltas=new Int32Array([w,-w,1,-1])
 const id=(a,b)=>a<0||b<0||a>=w||b>=h?-1:b*w+a,at=p=>id(Math.round((p[0]-x)/s),Math.round((p[1]-y)/s)),pos=i=>[x+i%w*s,y+Math.floor(i/w)*s],clear=p=>!!points[at(p)]
 let epoch=0,cache=new Map()
 function nearest(p){
  let i=at(p);if(points[i])return i
  let a=clamp(Math.round((p[0]-x)/s),0,w-1),b=clamp(Math.round((p[1]-y)/s),0,h-1)
  let limit=Math.max(w,h),best=-1,D=Infinity
  for(let j=1;j<limit;j++){
   for(let u=-j;u<=j;u++)for(let l of [id(a+u,b-j),id(a+u,b+j),id(a-j,b+u),id(a+j,b+u)])if(points[l]&&dist(p,pos(l))<D){best=l;D=dist(p,pos(l))}
   if(best>=0)return best
  }throw Error('無可行路徑')
 }
 function straight(a,b){
  let A=at(a),B=at(b),dx=B%w-A%w,dy=(B/w|0)-(A/w|0),sx=Math.sign(dx),sy=Math.sign(dy)*w,i=0,j=0
  dx=Math.abs(dx);dy=Math.abs(dy)
  while(i<dx||j<dy){
   let v=(2*i+1)*dy-(2*j+1)*dx
   if(v===0&&(!points[A+sx]||!points[A+sy]))return false
   if(v<=0){i++;A+=sx}
   if(v>=0){j++;A+=sy}
   if(!points[A])return false
  }
  return true
 }
 function path(a,b){
  let A=nearest(a),B=nearest(b),k=A+'_'+B
  if(cache.has(k))return cache.get(k).slice()
  epoch++;queue[0]=A;seen[A]=epoch;let l=0,m=1
  while(l<m&&seen[B]!==epoch){
   let i=queue[l++]
   for(let d=0;d<4;d++){let v=i+deltas[d];if(points[v]&&seen[v]!==epoch){queue[m++]=v;link[v]=i;seen[v]=epoch}}
  }
  if(seen[B]!==epoch)return []
  let p=[pos(B)];for(let q=B;q!==A;){q=link[q];p.push(pos(q))}
  p.reverse();let line=[p[0]]
  for(let q=0;q<p.length-1;){let j=q+1;while(j+1<p.length&&straight(p[q],p[j+1]))j++;line.push(p[j]);q=j}
  if(cache.size>180)cache.clear();cache.set(k,line);return line.slice()
 }
 return {clear,path,pos,nearest,snap:p=>pos(nearest(p)),straight}
}
function target(t){return t.op||t.parent&&findItem(t.parent)?.op||[t.x,t.y]}
function aim(a,p){a.path=nav.path(a.p,p);a.goal=p;a.stall=0;return a.path.length}
function stepAgent(a,amount){
 let start=a.p,steps=0
 while(a.path.length&&amount>0&&steps++<12){
 let p=a.path[0],d=dist(a.p,p);if(d<.0005){a.path.shift();continue}
 const u=Math.min(amount/d,1),dx=p[0]-a.p[0],dy=p[1]-a.p[1],q=[a.p[0]+dx*u,a.p[1]+dy*u]
 if(!nav.clear(q)){a.stall++;a.p=nav.snap(q);a.recover++;a.path=nav.path(a.p,a.goal);break}
 a.yaw=Math.atan2(dx,dy);a.p=q;amount-=d;if(u>=1)a.path.shift()
 }
 if(a.path.length&&dist(a.p,start)<.0001)a.stall++;else a.stall=0
 if(a.stall>=20){a.stall=0;a.p=nav.snap(a.p);aim(a,a.goal);a.recover++}
 return dist(a.p,start)>.0001
}
function entry(r,k=0){let d=r.doors[k];return [d[0]+r.offset[0]+[0,0,-1.1,1.1][k],d[1]+r.offset[1]+[1.1,-1.1,0,0][k]]}
function moveTo(p,after=null){if(seatKey&&mode==='close')followCam=true;seatKey='';dest=p;walk=after;aim(player,p);if(!player.path.length){note('請改走最近的通道');walk=null}}
function follow(t,after){hide();focusKey=t.k;selectObj(t);moveTo(target(t),()=>{if(after)after();else details(t)})}
function drive(dx,dy,dt){
 let p=player.p,a=Math.hypot(dx,dy)||1,d=dt*(keys.has('ShiftLeft')?6:4.1)/a,ax=Math.cos(yaw)*dx+Math.sin(yaw)*dy,ay=-Math.sin(yaw)*dx+Math.cos(yaw)*dy
 player.path=[];walk=null;dest=null;if(seatKey&&mode==='close')followCam=true;seatKey='';player.yaw=Math.atan2(ax,ay)
 for(let j=0;j<Math.ceil(d/.07);j++){
 let f=d/Math.ceil(d/.07);for(let q of [[p[0]+ax*f,p[1]+ay*f],[p[0]+ax*f,p[1]],[p[0],p[1]+ay*f]])if(nav.clear(q)&&dist(p,q)>1e-6){player.p=p=q;break}
 }
 if(travelDelay<=0){
 if(z.id){let i=z.doors.findIndex((g,j)=>dist(g,p)<.68&&[ay>.3,ay<-.3,ax<-.3,ax>.3][j]);if(i>=0)through(i)}
 else if(ay<-.35){let r=R.slice(1).find(r=>dist(entry(r),p)<.94);if(r)enter(r.id)}
 }
}
let nav

