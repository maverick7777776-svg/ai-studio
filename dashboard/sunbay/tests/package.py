from pathlib import Path
from html.parser import HTMLParser
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from collections import Counter
import csv,json,sys
root=Path(__file__).resolve().parent.parent
ev=root/'evidence'
def read(k):return json.loads((ev/(k+'.json')).read_text())
class Links(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.ids=set()
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if 'id'in d:self.ids.add(d['id'])
  for key in ['href','src']:
   v=d.get(key)
   if v and not v.startswith(('http','data:')):self.links.append(v)
for file in ['Gallery.html','Sunbay-Test.html','Sunbay-World.html']:
 parser=Links();parser.feed((root/file).read_text())
 for q in parser.links:
  if q.startswith('#'):assert q=='#top' or q[1:]in parser.ids,q
  else: assert (root/q).is_file(),q
 print(file,len(parser.links),'links')
for dev in ['phone','desk']:
 assert len(read('actions-'+dev))==16
 assert read('library-'+dev)['transient_import_removed']
 assert len(read('audio-'+dev))==19
 for d in ('','cpu/'):
  assert len(read(d+'perf-'+dev)['rows'])==27
  assert len(read(d+'perf-'+dev)['long'])==6
  for i in range(27):
   assert (ev/(d+'perf')/(dev+'-%02d.jpg'%i)).stat().st_size>38000
assert len(read('continuous'))==4
assert len(read('portals')['street-to-doors'])==26
assert len(read('special'))==15
assert len(read('smoke')['webgl'])==4
assert len(read('poses'))==57 and len(list((ev/'poses').glob('Room-*jpg')))==26
assert len(read('nodes'))==645 and len(read('objects'))==1614
gate=read('portals')['sequence'];assert gate[-1]['id']==0 and any(a.get('door')==1 for a in gate)
lst=sorted(p for p in root.rglob('*')if p.is_file()and '__pycache__' not in p.parts and p.name not in ['SHA256SUMS.txt','.DS_Store'] and not p.name.endswith('.pyc'))
def digest(p):return sha256(p.read_bytes()).hexdigest()
check=root/'SHA256SUMS.txt'
check.write_text('\n'.join(digest(p)+'  '+p.relative_to(root).as_posix() for p in lst)+'\n')
target=root.parent/'Sunbay-World-R02.zip'
with ZipFile(target,'w')as z:
 for p in [check]+lst:z.write(p,p.relative_to(root).as_posix(),compress_type=ZIP_STORED if p.suffix in ['.jpg','.png']else ZIP_DEFLATED,compresslevel=6)
with ZipFile(target)as z:
 assert z.testzip() is None
 assert z.read('Sunbay-World.html')==(root.parent/'Sunbay-World.html').read_bytes()==(root/'Sunbay-World.html').read_bytes()
 assert all(sha256(z.read(p.relative_to(root).as_posix())).hexdigest()==digest(p)for p in lst)
 print('verified',len(z.namelist()),target.stat().st_size,Counter(p.suffix for p in lst),digest(target))
