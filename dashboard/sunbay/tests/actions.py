from start import *
ev=ROOT/'evidence'
os.environ.update(STILL='1')
with sync_playwright() as p:
 b=browser(p)
 for w,h,tag in [(390,844,'phone'),(1200,840,'desk')]:
  pg=page(b,w,h);pg.set_default_timeout(12000);pg.on('dialog',lambda d:d.accept());js=pg.evaluate
  def click(n):
   if w==390:pg.locator('#content').get_by_role('button',name=n,exact=True).first.tap()
   else:pg.locator('#content').get_by_role('button',name=n,exact=True).first.click()
  def shot(k):pg.screenshot(path=ev/(k+'-'+tag+'.jpg'),quality=88)
  def see(k):pg.locator('#'+k).tap()if tag=='phone'else pg.locator('#'+k).click()
  def setv(k,x):pg.fill('#'+k,x)
  a=[]
  def done(name,flag):
   print(tag,name,flag,flush=True)
   assert flag
   a.append(name);(ev/('actions-'+tag+'.json')).write_text(json.dumps(a,ensure_ascii=False))
  see('gonav');click('第二季')
  done('S2',pg.locator('.cards button').count()==10)
  click('第一季');done('S1',pg.locator('.cards button').count()==16)
  click('樓層索引');done('RF-B2',pg.locator('.cards button').count()==12)
  pg.locator('.cards button').nth(0).evaluate('e=>e.click()');js('lab.redraw()')
  done('outdoor bird',js("lab.z.id===0&&lab.snap().mode==='bird'"))
  see('gosearch');setv('query','04-N01');pg.locator('#out button').first.evaluate('e=>e.click()')
  done('locate',js("lab.z.id===4&&lab.snap().active.k==='N01'"))
  js('lab.hide()')
  see('goflow');setv('flowQ','AX-01');pg.locator('#results button').first.evaluate('e=>e.click()')
  done('AX-01',js("document.getElementById('hd').textContent===lab.N.find(n=>n.id==='AX-01').name"));shot('node')
  js("lab.hide();lab.enter(3);lab.redraw();lab.personCard(lab.people[1])")
  click('交談');js('lab.redraw()');shot('chat')
  done('dialog',js("lab.people[1].pose==='交談'&&lab.getState().bonds[5]===1"))
  click('揮手');js('lab.redraw()')
  done('wave',js("lab.people[1].pose==='揮手'&&lab.people[0].pose==='揮手'"))
  see('time');click('20 時');click('降雨');js('lab.hide();lab.redraw()');shot('night')
  done('night+raining',js("lab.getState().time>=1200 && lab.getState().sky===2 && document.body.classList.contains('night')"))
  see('time');click('8 時');click('晴天');js('lab.hide()')
  see('gocut');js('lab.redraw()');see('goact')
  js("document.getElementById('section').value=2;document.getElementById('section').dispatchEvent(new Event('input'));lab.hide();lab.redraw()")
  done('section 2m',js("document.getElementById('hint').textContent.includes('2.00')"))
  see('goview');js('lab.redraw()');done('exit cut',js("lab.snap().mode==='view'"))
  see('goact');click('機電投影');js("lab.redraw()");shot('MEP')
  done('MEP',js("document.getElementById('hint').textContent.includes('機電')"))
  see('goview');see('mapBtn');pg.locator('#content button').first.evaluate("e=>e.click()");click('沿線行走')
  done('guided path',js("lab.people[0].path.length>0"))
  js('lab.enter(1);lab.redraw()');see('settings');click('20 px');click('高對比');click('詳細編號');click('減少動畫');click('省電');click('手動保存');js('lab.hide();lab.redraw()');shot('contrast')
  js('lab.enter(5);lab.settings()');click('讀取備份')
  done('manual save restore',js("lab.z.id===1&&lab.getState().pref.size===20&&lab.getState().pref.contrast&&lab.getState().pref.density===2&&lab.getState().pref.quality===0&&lab.getState().pref.motion"))
  widths=[]
  for width in ([320,390,844]if w<500 else[1200]):
   pg.set_viewport_size(dict(width=width,height=390 if width==844 else h))
   widths+=js("""()=>{let r=[];for(let i=1;i<=26;i++){
    let el=document.getElementById('title');el.textContent=lab.R[i].no+'　'+lab.R[i].name
    for(let id of ['rail','brand','settings','dock','mapBtn','time']){
     let x=document.getElementById(id).getBoundingClientRect()
     if(x.left<-.5||x.top<-.5||x.right>innerWidth+.5||x.bottom>innerHeight+.5)r.push([innerWidth,i,id])
    }
   }return r}""")
  pg.set_viewport_size(dict(width=w,height=h));done('HUD in bounds',len(widths)==0)
  js("lab.settings()");click('16 px');click('重置進度')
  done('reset',js("Object.keys(lab.getState().bonds).length===0&&lab.getState().xp===0"))
  pg.close()
 q=page(b,1040,760)
 x=q.evaluate("""()=>{
  let find=n=>Array.from(document.querySelectorAll('#content button')).find(e=>e.innerText===n)
  function hit(n){let el=find(n);if(!el)throw Error('no button '+n+' / '+document.getElementById('hd').innerText);el.click()}
  let r=[];function check(k,x){if(!x)throw Error(k);r.push(k)}
  function activity(i,k=1){lab.enter(i);lab.activity(lab.z.items[k-1])}
  let S=lab.getState(),X=S.extra
  activity(1);hit('發通行單');check('派工',S.tasks.length===1)
  activity(2,3);hit('Do');hit('Mi');hit('回放');check('琴鍵',X.notes.length===2)
  activity(3,4);document.querySelector('.tile').click();check('廣度',document.getElementById('chart'))
  activity(4,6);check('寄存架',document.getElementById('rack').value==='06')
  activity(5);check('研究',document.querySelectorAll('#content .tile').length===14);document.querySelector('.tile').click();hit('保留反例')
  activity(6);hit('11 點');document.querySelectorAll('#content .row')[2].children[1].click();document.querySelectorAll('#content .row')[3].children[1].click();hit('簽出決議');check('議事',S.tickets[0].value.includes('通過'))
  activity(7);hit('煮 南瓜湯');hit('邀請共餐');check('共餐',S.bonds[13]===2)
  activity(8);hit('送攝影棚');check('送樣',!!X.swatch)
  activity(9);for(let j of [1,2,3])hit('注水 '+j+' / 3');hit('取杯與回收');check('手沖',!X.cafe&&S.tickets[0].value.includes('回收'))
  activity(10);hit('選片送研究室');check('試光',X.proof10.length===1)
  activity(11);hit('封箱並送貨');check('出貨',S.tasks.at(-1).n.includes('簽收'))
  activity(12);check('取樣',document.getElementById('content').innerText.includes('FPS'))
  activity(13);hit(lab.R[2].items[0].n);check('定位',lab.z.id===2)
  activity(14);document.querySelector('.tile').click();check('停機',S.fault[1]);document.querySelector('.tile').click();check('修復',!S.fault[1])
  return r
 }""")
 (ev/'special.json').write_text(json.dumps(x,ensure_ascii=False));print(x);b.close()

