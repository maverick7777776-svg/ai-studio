"""Verify the screenshot files, their dimensions, and scene texture in the centre.
   Nothing is written to the original photographs."""
from pathlib import Path
import hashlib, csv, json
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parent.parent
ev=root/'evidence'
values=[];flag=[]
for f in sorted(ev.rglob('*.jpg')):
 path=f.relative_to(ev).as_posix()
 with Image.open(f) as im:
  w,h=im.size
  if path.startswith('phone/') or 'perf/phone-' in path:assert (w,h)==(390,844)
  if path.startswith('desk/') or 'perf/desk-' in path:assert (w,h)==(1200,840)
  a=np.asarray(im.convert('L'))[h*3//8:h*5//8,w*3//10:w*7//10]
  edge=round(float(np.mean(np.abs(np.diff(a.astype('int16'),axis=1))>20))*100,3)
  check=path.startswith(('phone/','desk/','perf/','cpu/perf/','gate-','gpu-','seated','shelf','night','MEP','contrast'))
  if check and edge<1.2:flag.append([path,edge])
  values.append([path,w,h,edge,hashlib.sha256(f.read_bytes()).hexdigest()])
with (ev/'images.csv').open('w',encoding='utf-8-sig',newline='')as out:
 csv.writer(out).writerows([['路徑','寬','高','中央高差像素比例%','SHA256']]+values)
print('images',len(values),'review',flag)
for d in ['desk','phone','perf','cpu/perf']:
 q=[r for r in values if r[0].startswith(d+'/')];print(d,len(q),min(r[3]for r in q))

