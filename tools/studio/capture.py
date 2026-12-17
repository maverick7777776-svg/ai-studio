"""Run with Python 3 and playwright, using a local Chromium with WebGL2."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
AREAS = 'finance power ai gov create life RF 9F 8F 7F 6F 5F 4F 3F 2F 1F B1 B2'.split()
SIZES = {'desktop':(1440,900), 'phone':(390,844)}
# Keep the real renderer. Advance its frame clock explicitly so animation poses
# and the open-door intermediate frame can also be checked on a software GPU.
STEP = """
let queue=[], n=350;
window.requestAnimationFrame=f=>queue.push(f);
window.advance=()=>{let a=queue;queue=[];n+=100;a.forEach(f=>f(n))};
"""
AUDIT = """() => {
 const keys=['place','modes','actions','help','reset'];
 const rect=keys.map(k=>document.getElementById(k).getBoundingClientRect());
 const fits=rect.every((a,i)=>a.top>=0 && a.left>=0 && a.bottom<=innerHeight+.5 &&
    a.right<=innerWidth+.5 && rect.slice(i+1).every(b=>b.left>=a.right ||
    b.right<=a.left || b.top>=a.bottom || b.bottom<=a.top));
 const {hands,frames,...info}=Yard.info();
 return {...info,title:document.getElementById('location').textContent, fits,
     rects:rect.map(a=>[a.x,a.y,a.width,a.height]),actorCount:hands.length};
}"""
class Local(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def serve():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=ROOT/'dashboard'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/office3d.html'

def launch(pw):
    return pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), headless=True,
        args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])

def load(browser, target, device, errors, size=None, controlled=True):
    w,h=size or SIZES[device]
    mobile=device=='phone'
    p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile)
    p.set_default_timeout(90000)
    p.on('pageerror', lambda e:errors.append(str(e.stack)))
    p.on('console', lambda msg:errors.append(msg.text[:350]) if msg.type=='error' else None)
    if controlled:
        p.add_init_script(STEP)
    p.goto(target+'?area=1F')
    p.wait_for_function("window.Yard?.info && AI_SERVER.S.loaded && AI_SERVER.power",polling=100)
    assert p.evaluate('Yard.order')==AREAS
    return p

def goto(p,area):
    p.evaluate("""id=>{ document.getElementById('place').click();
        document.querySelector('[data-area="'+id+'"]').click() }""",area)
    assert p.evaluate('Yard.info().id')==area

def mode(p,key):
    p.evaluate("""m=>{document.querySelector('[data-mode='+m+']').click(); advance()}""",key)
    assert p.evaluate('Yard.info().mode')==key

def capture(browser,url,folder,device,scenes,extra):
    dest=folder/device
    dest.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=load(browser,url,device,errors)
    def shot(key):
        r=p.evaluate(AUDIT)
        assert r['fits'] and r['actors']>=1 and r['seated']>=1 and r['areas']==1 and r['calls']>0, r
        assert not errors,errors
        p.screenshot(path=dest/(key+'.jpg'),quality=93)
        (dest/(key+'.json')).write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf8')
        print(device,key,r['title'],r['calls'],r['textures'],flush=True)
    for area in scenes:
        goto(p,area)
        shot(area)
    if extra:
        for area in ['RF','1F','finance']:
            goto(p,area)
            for key in ['cut','bird','walk']:
                mode(p,key)
                if key!='walk':
                    shot(area+'-'+key)
        goto(p,'1F')
        if device=='phone':
            session=p.context.new_cdp_session(p)
            def touch(event,y):
                pts=[{'x':85,'y':y,'id':1}] if y else []
                session.send('Input.dispatchTouchEvent',{'type':'touch'+event,'touchPoints':pts})
            touch('Start',580)
            touch('Move',487)
        else:
            p.keyboard.down('Shift')
            p.keyboard.down('w')
        trail=[]
        opened=False
        for i in range(32):
            r=p.evaluate("()=>{advance();const {pos,open,id}=Yard.info();return {pos,open,id}}")
            trail.append(r)
            if r['id']=='finance':
                break
            if r['open']>.76 and not opened:
                shot('door-open')
                opened=True
        if device=='phone':
            touch('End',0)
        else:
            p.keyboard.up('w')
            p.keyboard.up('Shift')
        (dest/'walk-out.json').write_text(json.dumps(trail,indent=2))
        assert opened and r['id']=='finance',trail
        shot('door-exit')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,default=Path('captures'))
    ap.add_argument('--device',choices=list(SIZES))
    ap.add_argument('--areas',nargs='*',default=AREAS,choices=AREAS)
    ap.add_argument('--skip-extra',action='store_true')
    opts=ap.parse_args()
    with sync_playwright() as pw:
        url=serve()
        browser=launch(pw)
        for device in [opts.device] if opts.device else SIZES:
            capture(browser,url,opts.out,device,opts.areas,not opts.skip_extra)
        browser.close()
