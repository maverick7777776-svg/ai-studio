from start import *
ev=ROOT/'evidence'
with sync_playwright() as p:
 os.environ['STILL']='yes'
 b=browser(p)
 for w,h,tag in [(390,844,'phone'),(1200,840,'desk')]:
  pg=page(b,w,h);base=ev/tag;base.mkdir(exist_ok=True)
  pg.evaluate("lab.getState().pref.freeze=true;lab.setClock(1.35)")
  for i in (range(27) if len(sys.argv)==1 else map(int,sys.argv[1:])):
   if i:
    pg.evaluate("lab.atlas(0)");pg.locator('#content .cards button').nth(i-1).evaluate('e=>e.click()');assert pg.evaluate("lab.z.id")==i
   else:pg.evaluate("lab.enter(0)")
   for mode in ['view','bird','cut','close']:
    if os.getenv("NEAR") and mode!="close":continue
    if i==0 and mode in ['cut','close']:continue
    pg.evaluate("""async m=>{lab.getState().pref.density=+(m==='view'||m==='bird'&&!lab.z.id)
    if(m==='close'){let a=lab.people[0];lab.setFocus(a,window.innerWidth<600?1.97:2.13)}
    else lab.view(m)
    lab.redraw()
    }""",mode)
    pg.wait_for_timeout(30)
    pg.screenshot(path=base/('%02d-%s.jpg'%(i,mode)),quality=92)
   print(tag,i,flush=True)
  pg.close()
 b.close()
