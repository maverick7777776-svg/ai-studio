import json,pathlib,re,sys
from pathlib import Path
base=Path(__file__).resolve().parent
def read(f):return (base/f).read_text()
# DATA 必須含 d01（第一季 D01），模組順序與 index.html 成品一致：
# state→nav→mesh→interior→cast→tiles→raster→world→media→panels→studio→ops→production→workcell→dispatch→main
d={s:json.loads(read('assets/'+s+'.json'))for s in ['rooms','nodes','catalog','market','ai','d01']}
order=['original','state','nav','mesh','interior','cast','tiles','raster','world','media','panels','studio','ops','production','workcell','dispatch','main']
js=read('assets/three.min.js')+'\n;(()=>{"use strict";const DATA='+json.dumps(d,ensure_ascii=False,separators=(',',':'))+';\n'+'\n'.join(read('src/'+p+'.js')for p in order)+'\n})();'
html=read('src/frame.html').replace('/*css*/',read('src/game.css')).replace('/*code*/',js.replace('</script','<\\/script'))
# 原本大樓／資料面板快捷列（assets/original-building.js）由 index.html 載入，版號破快取
html=html.replace('</body></html>','<script src="assets/original-building.js?v=20261226-daily"></script></body></html>')
(base/'Sunbay-World.html').write_text(html)
(base/'index.html').write_text(html)
print('Sunbay-World + index.html',len(html))
