from start import *
import csv,sys,hashlib
ev=ROOT/'evidence'
def write(n,v):
 (ev/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=1))
with sync_playwright() as p:
 b=browser(p);pg=page(b,760,540)
 def js(f):return pg.evaluate(f)
 pg.evaluate("lab.people[1].say=0;lab.personCard(lab.people[1]);Array.from(document.querySelectorAll('#content button')).find(i=>i.innerText==='交談').click();lab.hide()")
 allres=[];objects=[];ids={};zones=[]
 for i in range(1,27):
  a=js("""()=>{lab.enter(%d);const {S,z,roster,nav}=lab.snap()
  let ok=[],problem=[]
  for(let t of z.items){lab.details(t);let enough=document.getElementById('hd').innerText===t.n
   let pass=t.op?nav.path(z.spawn,t.op).length>0:true
   if(t.op){let ov=t.over.map(k=>lab.findItem(k));let btn=()=>Array.from(document.querySelectorAll('#content button')).find(e=>e.innerText.includes('檢修'))
   btn().click();if(!lab.flag(t)||ov.some(o=>lab.inter(o)!==t.k))problem.push(t.k);btn().click();if(lab.flag(t))problem.push('release'+t.k)}
   ok.push([z.no+'-'+t.k,t.n,enough,pass,t.over?.length||0])
  }
  lab.hide()
  return [ok,problem,[z.id,z.name,z.ext.length,z.items.length,roster.length,lab.counters]]
  }"""%i)
  objects+=a[0];zones.append([a[2],a[1]])
  print(i,len(a[0]),a[1],a[2][4],flush=True)
 write('objects',objects);write('zones',zones)
 ns=js("lab.N.map(x=>[x.id,x.area,x.prev,x.season])")
 for stage in [1,2]:
  todo=[a for a in ns if a[3]==stage]
  while todo:
   n0=len(todo)
   for i in sorted(set(a[1]for a in todo)):
    batch=[n for n in todo if n[1]==i and (not n[2]or n[2]in ids or any(s[0]==n[2]and s[1]==i for s in todo))]
    if not batch:continue
    arr=pg.evaluate("""([i,batch])=>{lab.enter(i);let a=[]
    let S=lab.getState();for(let pass=0;pass<12;pass++){
     let tick=0;for(let [id]of batch){let n=lab.N.find(v=>v.id===id);if(S.done[id]||lab.reason(n))continue
     let t=lab.findItem(n.spot);lab.details(t);let el=Array.from(document.querySelectorAll('#content button')).find(b=>b.innerText.startsWith(n.id+'　'))
     if(!el)throw Error('no node '+id);el.click();let metric=document.querySelector('#metric')
     if(!metric)throw Error('no metric '+id+' '+document.getElementById('content').innerText)
     let submit=Array.from(document.querySelectorAll('#content button')).find(b=>b.innerText===n.program)
     metric.value='';submit.click();if(S.done[id])throw Error('missing metric')
     metric.value=n.metric;submit.click()
     if(!S.done[id]||S.lots[id]!==n.output||n.prev&&!S.lots[n.prev])throw Error('failed '+id)
     tick++;a.push([id,n.season,lab.z.no+'-'+n.spot,n.prev,n.program,S.lots[id],lab.nav.path(lab.z.spawn,t.op).length])
    }if(!tick)break}lab.hide();return a}""",[i,batch])
    for a in arr:ids[a[0]]=1
    todo=[n for n in todo if n[0]not in ids];allres+=arr;print('nodes',i,len(allres),flush=True)
   if len(todo)==n0:raise Exception(str(todo[:3]))
  write('nodes',allres)
 pg.reload();pg.wait_for_function('window.lab && lab.snap().stats.frames>0')
 after=js('Object.keys(lab.getState().done).length');assert after==645
 print('reload',after)
 write('nodeReload',{'retained':after,'all':645,'season':js('lab.getState().season')})
 b.close()
