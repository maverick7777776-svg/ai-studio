from start import *
ev=ROOT/'evidence'
with sync_playwright()as p:
 b=browser(p);pg=b.new_page(offline=True,viewport=dict(width=1024,height=720));pg.goto(uri.split('#')[0]);pg.wait_for_selector('#goview')
 pg.keyboard.press('m');pg.wait_for_selector('#content .cards');pg.keyboard.press('Escape')
 pg.keyboard.press('f');pg.fill('#query','04-N01');pg.keyboard.press('Enter');pg.wait_for_function('document.getElementById("hd").textContent==="還書分揀桌"')
 print('regular no hash launch & keyboard OK',flush=True)
 pg.close()
 os.environ.update(STILL='yes',SUNBAY_MODE='?cpu')
 pg=page(b,980,740)
 seat=pg.evaluate("""()=>{
 lab.enter(2);let t=lab.z.items[1],a=lab.people[0];lab.use(t)
 for(let i=0;i<200&&a.path.length;i++){
  if(a.path.length>1||Math.hypot(t.op[0]-a.p[0],t.op[1]-a.p[1])>.2)lab.stepAgent(a,.078);else lab.redraw()
 }
 lab.hide();lab.redraw();return [t.k,t.x,t.y,a.g.position.x,a.g.position.z,a.pose]
 }""")
 print(seat,flush=True);assert seat[1:3]==seat[3:5]and seat[-1]=='坐下'
 pg.screenshot(path=ev/'seated.jpg',quality=92)
 pg.evaluate('lab.moveTo(lab.z.spawn);lab.redraw()')
 assert pg.evaluate("lab.people[0].pose==='行走'")
 pg.close()
 os.environ['SUNBAY_MODE']='?gpu'
 pg=page(b,680,510)
 result=[]
 for i in [1,4,15,21]:
  info=pg.evaluate("""i=>{lab.enter(i);lab.redraw();let s=lab.snap(),gl=s.renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');let px=new Uint8Array(680*510*4);gl.readPixels(0,0,680,510,gl.RGBA,gl.UNSIGNED_BYTE,px);return [i,e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'WebGL',lab.counters,px.filter((q,k)=>k%4===3&&q>0).length,gl.getError()]}""",i)
  print(info,flush=True);assert info[3]>10000 and info[-1]==0
  result.append(info)
  pg.screenshot(path=ev/('gpu-%02d.jpg'%i),quality=89)
 (ev/'smoke.json').write_text(json.dumps({'normal_launch_keyboard':'pass','seat':seat,'exit_seat':'pass','webgl':result},ensure_ascii=False));b.close()
