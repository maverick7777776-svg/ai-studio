from start import *
import statistics as st
assert not os.environ.get('STILL')
ev=ROOT/'evidence'
if os.getenv('CPU_ONLY'):ev=ev/'cpu'
(ev/'perf').mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 for w,h,tag in [(1200,840,'desk'),(390,844,'phone')]:
  b=browser(p);pg=b.new_page(viewport=dict(width=w,height=h),locale='zh-TW',has_touch=tag=='phone',is_mobile=tag=='phone',offline=True)
  pg.add_init_script("""window.firstPaint3D=new Promise(done=>{function f(){if(window.lab&&lab.snap().stats.frames)done(performance.now());else requestAnimationFrame(f)};requestAnimationFrame(f)})""")
  pg.goto(uri)
  cold=pg.evaluate('firstPaint3D');cdp=pg.context.new_cdp_session(pg)
  def mb():return round(cdp.send('Runtime.getHeapUsage')['usedSize']/1048576,2)
  report={'browser':b.version,'size':[w,h],'cold_ms':cold,'heap_JS_start_MiB':mb(),'renderer':pg.evaluate("lab.snap().renderer.software?'CPU':'WebGL'"),'rows':[]}
  def save():(ev/('perf-'+tag+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=1))
  print(tag,round(cold),report['renderer'],flush=True)
  for i in [1,15,2,16,3,17,4,18,5,19,6,20,7,23,8,24,9,25,10,26,11,12,13,14,21,22,0]:
   v=pg.evaluate("""async i=>{
    let s=lab.z.s,start=performance.now(),frame=()=>new Promise(r=>requestAnimationFrame(()=>r(performance.now())))
    lab.enter(i);let build=performance.now()-start,dt=(await frame())-start
    await frame();await frame()
    let f=[],now=await frame()
    for(let t=0;t<25;t++){let m=await frame();f.push(+(m-now).toFixed(2));now=m}
    return {id:i,name:lab.z.name,changed:s!==lab.z.s,load_ms:+build.toFixed(2),switch_ms:+dt.toFixed(2),samples:f,actors:lab.people.length}
   }""",i)
   v.update(heap_MiB=mb(),fps=round(1000/st.mean(v['samples']),2),minfps=round(1000/max(v['samples']),2))
   pg.screenshot(path=ev/'perf'/('%s-%02d.jpg'%(tag,i)),quality=82)
   report['rows'].append(v);save();print(tag,i,round(v['switch_ms']),v['fps'],v['minfps'],flush=True)
  report['long']=[]
  pg.evaluate("lab.enter(20);lab.moveTo(lab.z.doors[2]);lab.view('view')")
  for k in range(6):
   stats=pg.evaluate("""async k=>{
    let t=performance.now(),last=t,f=[],begin=lab.snap().stats.frames
    lab.moveTo(lab.z.items[k].op)
    while(last-t<10000){await new Promise(requestAnimationFrame);let p=performance.now();f.push(p-last);last=p}
    let count=lab.snap().stats.frames-begin
    return {elapsed_ms:last-t,frames:count,fps:1000*count/(last-t),maxdt:Math.max(...f),over100:f.filter(d=>d>=100).length,over500:f.filter(d=>d>=500).length}
   }""",k)
   stats['heap_MiB']=mb();report['long'].append(stats);save()
  report['heap_end_before_gc_MiB']=mb();cdp.send('HeapProfiler.collectGarbage');report['heap_after_gc_MiB']=mb()
  f=[d for t in report['rows'][:26]for d in t['samples']]
  report['summary']={k:round(v,2)for k,v in dict(avg_fps=1000/st.mean(f),min_fps=1000/max(f),median_switch_ms=st.median(t['switch_ms']for t in report['rows'][:26]),median_cross_ms=st.median(t['switch_ms']for t in report['rows'][:26] if t['changed']),long_fps=1000*sum(t['frames']for t in report['long'])/sum(t['elapsed_ms']for t in report['long']),max_heap=max(t['heap_MiB'] for t in report['rows']+report['long'])).items()}
  save();print(tag,report['summary'],flush=True);b.close()
