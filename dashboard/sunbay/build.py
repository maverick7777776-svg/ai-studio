import json,pathlib,re,sys
from pathlib import Path
base=Path(__file__).resolve().parent
def read(f):return (base/f).read_text()
d={s:json.loads(read('assets/'+s+'.json'))for s in ['rooms','nodes','catalog','market','ai']}
js=read('assets/three.min.js')+'\n;(()=>{"use strict";const DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n'+'\n'.join(read('src/'+p+'.js')for p in ['state','nav','mesh','interior','cast','raster','world','media','panels','studio','ops','main']if(base/('src/'+p+'.js')).is_file())+'\n})();'
html=read('src/frame.html').replace('/*css*/',read('src/game.css')).replace('/*code*/',js.replace('</script','<\\/script'))
(base/'Sunbay-World.html').write_text(html)
print('Sunbay-World',len(html))
