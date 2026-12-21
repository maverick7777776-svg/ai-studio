from start import *
ev=ROOT/'evidence'
os.environ['STILL']='yes'
with sync_playwright()as p:
 b=browser(p);pg=page(b,820,680)
 pg.evaluate("lab.enter(1);lab.redraw();lab.exits()");pg.get_by_text('南側主門').first.evaluate("e=>e.click()")
 logs=[]
 for j in range(7):
  info=pg.evaluate("""j=>{for(let i=0;i<(j?8:1);i++){lab.setClock(lab.t+.016);lab.redraw()}
  return {frame:j*8+1,id:lab.z.id,p:lab.people[0].p,door:lab.snap().doors.find(t=>!t.k)?.val}}""",j)
  logs.append(info)
  pg.screenshot(path=ev/('gate-%02d.jpg'%j),quality=90)
 print(logs,flush=True)
 assert logs[-1]['id']==0 and max(g.get('door') or 0 for g in logs)>=.99
 ext=pg.evaluate("""()=>lab.R.slice(1).map(r=>{
 let a=r.doors[0],p=[r.offset[0]+a[0],r.offset[1]+a[1]+1.1],path=lab.nav.path(lab.z.spawn,p)
 return [r.id,p,path.length,Math.hypot(p[0]-path.at(-1)[0],p[1]-path.at(-1)[1])]
 })""")
 assert all(a[2]>0 and a[3]<.94 for a in ext),ext
 (ev/'portals.json').write_text(json.dumps({'sequence':logs,'street-to-doors':ext}))
 b.close()

