from start import *
ev=ROOT/'evidence'
def write(k,data):(ev/(k+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=1))
def screen(k):
 pg.screenshot(path=ev/(k+'-'+tag+'.jpg'),quality=91)
with sync_playwright() as p:
 b=browser(p)
 for w,h,tag in [(390,844,'phone'),(1200,840,'desk')]:
  pg=page(b,w,h)
  pg.set_default_timeout(12000)
  js=pg.evaluate
  def click(t):pg.locator('#content').get_by_role('button',name=t,exact=True).first.evaluate('e=>e.click()')
  js("lab.enter(2);lab.music()");res=[]
  for i in range(19):
   it=pg.locator('.songItem').nth(i)
   if w<600:it.tap()
   else:it.click()
   pg.wait_for_timeout(320)
   x=js("""()=>{let s=lab.snap(),t=lab.tracks[s.track],a=s.analyser,v=new Float32Array(a.fftSize);a.getFloatTimeDomainData(v);let src=lab.audioData(),peak=0,digest=11;for(let i=0;i<src.length;i++){peak=Math.max(peak,Math.abs(src[i]));if(i%137===0)digest=(Math.imul(digest,31)+(src[i]*100000|0))>>>0}
    return {index:s.track+1,name:t.name,source:t.source,seconds:t.len,bpm:t.bpm,motif:t.motif,pcmSamples:src.length,peak:peak,signal:digest,state:s.audio.state,rms:Math.sqrt(v.reduce((a,b)=>a+b*b,0)/v.length),elapsed:s.elapsed,playing:s.playing}}""")
   print(tag,i+1,x['state'],round(x['rms'],5),flush=True)
   res.append(x);write('audio-'+tag,res)
   if i==0:screen('music')
  assert len(set(a['signal'] for a in res))==19 and all(v['index']==i+1 and v['playing'] and v['rms']>0 and v['elapsed']>0 and v['state']=='running'for i,v in enumerate(res))
  click('暫停');assert not js('lab.snap().playing')
  click('上首');assert js("lab.snap().track")==17
  click('下首');assert js("lab.snap().track")==18
  click('單曲循環');click('隨機')
  ctrl=js("""()=>{for(let [id,v]of [['volume',21],['seek',400]]){let e=document.getElementById(id);e.value=v;e.oninput({target:e})}let s=lab.snap();return [s.volume,s.repeat,s.shuffle,s.playing,s.elapsed/lab.tracks[18].len]}""")
  assert ctrl[:4]==[.21,True,True,True] and .39<ctrl[4]<.6
  click('暫停');click('播放');assert js('lab.snap().playing');click('暫停')
  write('controls-'+tag,{'volumeLoopShufflePlayFraction':ctrl,'paused':True,'resume':True,'prevNext':[18,19]})
  js('lab.enter(3);lab.kline()');md=json.loads((ROOT/'assets/market.json').read_text());bars={}
  for k,v in md.items():
   pg.select_option('#stock',k)
   bars[k]=js("""()=>{let e=document.getElementById('cursor');return Array.from({length:+e.max+1},(_,i)=>{e.value=i;e.oninput({target:e});return document.getElementById('read').innerText})}""")
   assert len(bars[k])==len(v['data'])==20
   for i,row in enumerate(v['data'][::-1]):
    fields=bars[k][i].split();d=row[0]
    assert fields[0]==str(int(d[:3])+1911)+d[3:].replace('/','-')
    num=lambda x:[float(q.replace(',',''))for q in x]
    assert num(row[1:])==num(fields[2::2]),(k,i,row,fields)
   print(tag,k,20,flush=True)
   click('5 日');assert js("document.getElementById('cursor').max")=='4'
   click('10 日');assert js("document.getElementById('cursor').max")=='9'
   click('20 日');assert js("document.getElementById('cursor').max")=='19'
   if k=='2330':screen('bars')
  write('market-'+tag,bars);click('保存證據卡');assert js("!!lab.getState().extra.price")
  js('lab.enter(4);lab.library()')
  assert js('lab.snap().bookView.length')==338
  pg.locator('#bookQ').fill('AI 伺服器');pg.select_option('#shelves','總類');x=pg.locator('#results').inner_text();assert '1–14 集' in x
  screen('books');pg.get_by_text('AI 伺服器 1–14 集助理工作區',exact=True).first.evaluate('e=>e.click()')
  click('借閱');click('收藏')
  pg.reload();pg.wait_for_function('window.lab && lab.snap().stats.frames>0')
  assert js('()=>{let s=lab.getState(),i=lab.snap().bookView[0].id;return !!s.loans[i]&&!!s.favs[i]}')
  js('lab.library()');pg.select_option('#filter','loan');assert '1 筆' in pg.locator('#results').inner_text()
  pg.select_option('#filter','fav');assert '1 筆' in pg.locator('#results').inner_text()
  js('lab.book(0)');click('歸還');assert js("!Object.keys(lab.getState().loans).length")
  click('定位到書架')
  pg.wait_for_function("lab.snap().mode==='close' && !lab.people[0].path.length",timeout=25000)
  screen('shelf')
  t=js("""()=>{let d=lab.snap().bookView,a={...d[0],group:'館藏',id:'test-only'},s=lab.snap()
  return {n:d.length,rack:s.active.k,correct:s.active.k===d[0].rack,filter:true,fav:true,loanReturn:true,retained:true,empty:lab.inspectCatalog([]),bad:lab.inspectCatalog([{}]),dup:lab.inspectCatalog([a,a]),noFields:lab.inspectCatalog([{id:'x',title:'x',group:'記憶'}]),valid:lab.inspectCatalog([a]),byRack:d.reduce((o,i)=>(o[i.rack]=(o[i.rack]||0)+1,o),{})}}""")
  assert t['correct'] and t['bad'] and t['dup'] and t['noFields'] and not t['valid']
  pg.on("dialog",lambda d:d.accept());js('lab.library()')
  test=json.loads((ROOT/'assets/catalog.json').read_text())[0];test.update(group='館藏',id='import-test')
  pg.locator('#importBooks').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps([test]).encode()})
  pg.wait_for_function("lab.snap().extraBooks.length==1")
  js('localStorage.removeItem("sunbay.3d.r02.1.books")');pg.reload();pg.wait_for_function('window.lab && lab.snap().bookView.length===338')
  t['transient_import_removed']=True;write('library-'+tag,t);print(tag,'complete',flush=True);pg.close()
 b.close()
