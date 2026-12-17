"""Bundle only the default room UI, its records and the two referenced readers.
Usage: python3 tools/studio/offline.py /path/to/AI-Studio.html
"""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / 'dashboard'

def read(name):
    return (D/name).read_text(encoding='utf-8')

def script(source):
    return '<script>'+re.sub(r'</script',r'<\\/script',source,flags=re.I)+'</script>\n'

def build(out):
    doc=read('office3d.html')
    page=doc.split('<body>')[0]+'<body>\n'
    room=doc.split('<template id="work">')[1].split('</template>')[0]
    page += '<style>'+read('studio/room.css')+'</style>'
    page += room.split('<script')[0].split('>',1)[1]
    page += script('window.ROOM_OFFLINE=true;window.roomBooks={};window.__LIBBOOK__=b=>roomBooks[b.id]=b;')
    books=json.loads(read('library/catalog.js').split('=',1)[1].strip().rstrip(';'))['books']
    for b in books:
        if b['title'] in ['AI 伺服器 1–14 集','AI 伺服器 1–14 集研究']:
            page+=script(read('library/books/'+b['id']+'.js'))
    for src in re.findall(r'<script src="([^"]+)"',room):
        source=read(src)
        if src=='realism/ai-server.js':
            for call,file in [('fetch(url)','teardown-1-14.json'),
                              ("fetch(new URL('ai-server/power-s2.json', document.baseURI).href)",'power-s2.json')]:
                assert source.count(call)==1
                data=read('ai-server/'+file)
                json.loads(data)
                source=source.replace(call,'Promise.resolve({ok:true,json:()=>('+data+')})')
        if src=='library/library3d.js':
            key='function loadBook(id) {'
            assert key in source
            source=source.replace(key,key+' if(roomBooks[id])return Promise.resolve(roomBooks[id]);')
        if src=='vendor/three.min.js':
            licence=(ROOT/'node_modules/three/LICENSE').read_text()
            source='/* '+licence+' */\n'+source
        page += script(source)
    out.write_text(page+'</body></html>\n',encoding='utf-8')

if __name__=='__main__':
    build(Path(sys.argv[1]))
