from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,time,json,traceback
ROOT=Path(__file__).resolve().parent.parent
uri=(ROOT/'Sunbay-World.html').as_uri()+os.getenv('SUNBAY_MODE','')+'#review'
def browser(p):
 if os.getenv('CPU_ONLY') or Path(sys.argv[0]).name in ['actions.py','doors.py','media.py','continuous.py']:
  return p.chromium.launch(executable_path=os.getenv('SUNBAY_BROWSER') or ('/tmp/chromium' if Path('/tmp/chromium').exists() else None),headless=True,args=['--no-sandbox','--disable-gpu','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-software-rasterizer','--disable-dev-shm-usage'])
 return p.chromium.launch(executable_path=os.getenv('SUNBAY_BROWSER') or ('/tmp/chromium' if Path('/tmp/chromium').exists() else None),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--allow-file-access-from-files','--no-first-run','--ignore-gpu-blocklist'])
def page(b,w=1250,h=840):
 pg=b.new_page(viewport={'width':w,'height':h},is_mobile=w<700,has_touch=w<700,locale='zh-TW',offline=True)
 pg.on('console',lambda m:print('web',m.text[:210],flush=True) if m.type=='error'else None)
 pg.on('pageerror',lambda e:print(str(e),e.stack[:550],flush=True))
 if os.getenv('STILL'):pg.add_init_script('const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>f.name==="frame"&&window.lab?.snap()?.stats.frames>=1?0:raf(f)')
 pg.goto((ROOT/'Sunbay-World.html').as_uri()+os.getenv('SUNBAY_MODE','')+'#review');pg.wait_for_function('window.lab && lab.snap().stats.frames>0',timeout=12000);return pg
if __name__=='__main__':
 with sync_playwright() as p:
  pg=page(browser(p))
  for i in ['1','3','16','0']:
   pg.evaluate('lab.enter('+i+')');pg.wait_for_timeout(600);pg.screenshot(path='/tmp/a'+i+'.png')
   print(i,pg.evaluate('[lab.counters,lab.step.slice(-4),lab.people.length]'),flush=True)
