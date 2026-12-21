from start import *
ev=ROOT/'evidence'
with sync_playwright() as p:
 b=browser(p);pg=page(b,720,640)
 rows=[]
 for i in range(27):
  rec=pg.evaluate("""i=>{
   let r=lab.R[i],nav=lab.navAt(r);lab.stress(nav)
   let stats={no:r.no,name:r.name,actors:i?6:4,seconds:900,dt:.05,started:0,arrivals:0,replans:0,blocked:0,stuck:0,off:0,doorStall:0,routes:[],log:[]}
   let people=Array.from({length:stats.actors},(_,j)=>{let t=lab.patrol(r,j);return {id:j+1,tour:t,p:nav.snap(t[0]),path:[],idx:1,wait:0,stall:0,recover:0,delay:0,atDoor:0}})
   let D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
   for(let step=0;step<18000;step++){
    let prev=people.map(a=>a.p);lab.tours(people,.05,stats)
    for(let [j,a] of people.entries()){
     if(!nav.clear(a.p))stats.off++
     if(a.path.length&&D(prev[j],a.p)<.0001){a.delay++;if(a.delay===60)stats.stuck++}else a.delay=0
     if(r.doors.some(d=>D(d,a.p)<.66)){a.atDoor++;if(a.atDoor===60)stats.doorStall++}else a.atDoor=0
     if(a.wait<=0&&!a.path.length)stats.blocked++
    }
    if(step%600===0)stats.log.push([step*.05,people.map(a=>a.p.map(x=>+x.toFixed(3))),stats.arrivals])
   }
   stats.replans=people.reduce((n,a)=>n+a.recover,0)
   for(let [name,path]of r.paths){
    let a={p:nav.snap(path[0]),path:[],stall:0,recover:0},miss=0,frames=0
    for(let m of path.slice(1)){lab.aim(a,m);for(let j=0;j<800&&a.path.length;j++){lab.stepAgent(a,.083);frames++;if(!nav.clear(a.p))stats.off++}if(D(a.p,nav.snap(m))>.01)miss++}
    stats.routes.push({name,steps:frames,miss,correct:a.recover})
   }
   stats.portals=r.doors.map(d=>[nav.path(r.spawn,d).length,+D(nav.snap(d),d).toFixed(3)])
   if(!i)stats.beds=r.beds.map(([x,y,w,h])=>[x,y,nav.clear([x,y]),nav.snap([x,y]),nav.path([x,y],[0,12]).length])
   lab.stress(lab.navAt(lab.z));return stats
  }""",i)
  rows.append(rec)
  print(i,*[rec[k]for k in ('arrivals','replans','blocked','stuck','off','doorStall')],sum(t['miss']for t in rec['routes']),flush=True)
 (ev/'walk.json').write_text(json.dumps(rows,ensure_ascii=False))
 pg.set_viewport_size(dict(width=1170,height=800))
 pg.evaluate("lab.enter(1);lab.view('bird')");pg.wait_for_timeout(1250);pg.keyboard.down('ArrowDown')
 pg.wait_for_function("lab.z.id===0",timeout=9000)
 pg.keyboard.up('ArrowDown');pg.wait_for_timeout(400);print('arrowDown OK')
 pg.evaluate("lab.enter(1);lab.exits()")
 pg.get_by_text('南側主門').first.click()
 logs=[]
 for i in range(22):
  info=pg.evaluate("()=>[lab.z.id,lab.t,lab.people[0].p,lab.snap().doors.find(v=>v.k===0)?.val]")
  logs.append(info)
  pg.screenshot(path=ev/('door-%02d.jpg'%i),quality=89)
  if not info[0]:break
 pg.wait_for_function('lab.z.id===0',timeout=5000)
 (ev/'door.json').write_text(json.dumps({'keyboard':'pass','menu':logs}))
 pg.screenshot(path=ev/'door-out.jpg',quality=90)
 print('door OK');b.close()

