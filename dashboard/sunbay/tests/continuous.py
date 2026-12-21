from start import *
assert not os.getenv('STILL')
ev=ROOT/'evidence'
rows=[]
with sync_playwright() as p:
 b=browser(p)
 for w,h in [(1200,840),(390,844)]:
  pg=page(b,w,h)
  for i in [15,11]:
   a=pg.evaluate("""async i=>{
   let t=performance.now(),fr=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())))
   lab.enter(i);let start=await fr(),last=start,k=0,sections=[],wall=0
   for(let j=0;j<6;j++){
    let times=[],then=last
    lab.moveTo(lab.z.items[j].op)
    do{let q=await fr();times.push(q-last);last=q;if(!lab.nav.clear(lab.people[0].p))wall++}while(last-then<5000)
    sections.push({ms:last-then,frames:times.length,mean:times.length*1000/(last-then),max_ms:Math.max(...times),over100:times.filter(d=>d>100).length})
   }
   return {i,ms:last-start,switch_ms:start-t,sections,wall,actors:lab.people.length}
   }""",i)
   a.update(width=w,height=h,fps=1000*sum(x['frames']for x in a['sections'])/a['ms'])
   print(w,i,a['fps'],flush=True);rows.append(a);(ev/'continuous.json').write_text(json.dumps(rows,indent=1))
  pg.close()
 b.close()
