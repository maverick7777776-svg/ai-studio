from start import *
os.environ.update(STILL='1')
ev=ROOT/'evidence';(ev/'process').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=browser(p);pg=page(b,1050,750);js=pg.evaluate
 rows=[]
 for i in range(1,27):
  rec=js("""i=>{
   let find=n=>Array.from(document.querySelectorAll('#content button')).find(e=>e.innerText===n)
   function hit(n){let el=find(n);if(!el)throw Error('Button '+n+' missing in '+document.getElementById('hd').textContent);el.click()}
   lab.enter(i);lab.view('bird');let r=lab.z,S=lab.getState(),a=lab.people[0],path=[],cnt=0,history=[],missed=0
   function walkTo(p){
    lab.moveTo(p);if(!a.path.length)throw Error('no connection')
    let n=0;while(a.path.length&&n++<2000){
     lab.stepAgent(a,.121)
     if(!lab.nav.clear(a.p))missed++
     if(!(n%3)||!a.path.length)path.push(a.p)
    }
    if(Math.hypot(p[0]-a.p[0],p[1]-a.p[1])>.51)throw Error('missed waypoint')
    cnt+=n
   }
   walkTo(r.doors[2])
   for(let t of r.items.slice(0,5)){
    walkTo(t.op);lab.details(t)
    const pop=()=>hit(i<=4?'批次工序':'操作設備')
    pop()
    if(t.k==='01'){
     hit('模擬故障')
     if(!S.fault[i]||find('操作設備'))throw Error('fault')
     hit('覆核故障並復歸')
     if(S.fault[i])throw Error('clear');pop()
     let e=document.getElementById('slider');e.value=Math.min(+e.max,+e.value+1);e.oninput()
    }
    history.push([t.k,t.n,document.getElementById('computed').innerText,a.p])
    hit('確認 '+t.n)
    if(S.extra['run'+r.no].step!==+t.k%5)throw Error('counter '+i)
   }
   let batch=S.extra['batch'+i];if(!batch||!S.lots['zone'+i])throw Error('missing output')
   lab.hide();walkTo(r.doors[3]);lab.route(2);lab.redraw()
   return {id:i,name:r.name,west:r.doors[2],east:r.doors[3],through:true,stages:history,batch,output:S.lots['zone'+i],faultReset:true,steps:cnt,off:missed,trail:path}
  }""",i)
  print(i,rec['batch']['lot'],rec['steps'],flush=True)
  if i>=15:
   pg.screenshot(path=ev/'process'/('%02d-route.jpg'%i),quality=90)
   js("lab.details(lab.z.items[4]);lab.feed(lab.z.items[4])");pg.screenshot(path=ev/'process'/('%02d-out.jpg'%i),quality=86);js('lab.hide()')
  rows.append(rec)
  (ev/'production.json').write_text(json.dumps(rows,ensure_ascii=False))
 pg.reload();pg.wait_for_function("window.lab && lab.snap().stats.frames>0")
 assert js("Object.keys(lab.getState().extra).filter(k=>k.startsWith('batch')).length")==26
 print('reload OK',flush=True);b.close()
