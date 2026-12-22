"""Build navigable masks from the approved room outlines, wall posts, and actual anchor footprints."""
from scipy.ndimage import label
import numpy as np,json
from pathlib import Path
import math,sys
root=Path(__file__).resolve().parent
f=root/'assets/rooms.json'
rooms=json.loads(f.read_text())
def rebuild(r,step=.05,rad=.38):
 x,y,X,Y=r['bounds']
 x=math.floor(x);y=math.floor(y)
 A,B=np.meshgrid(np.arange(x,X+.02,step),np.arange(y,Y+.02,step))
 inside=np.zeros_like(A,dtype=bool)
 D=np.full_like(A,999)
 for (a,b),(c,d) in zip(r['outline'],r['outline'][1:]):
  if d!=b:inside^=((B>b)!=(B>d))&(A<a+(B-b)*(c-a)/(d-b))
  dx=c-a;dy=d-b
  u=np.clip(((A-a)*dx+(B-b)*dy)/(dx**2+dy**2 or 1),0,1)
  D=np.minimum(D,(A-a-u*dx)**2+(B-b-u*dy)**2)
 for a,b,w,h in [p[:4]for p in r['parts']]+[(t['x']-t['w']/2,t['y']-t['d']/2,t['w'],t['d'])for t in r['items'] if 'op'in t]:
  D=np.minimum(D,np.maximum(np.abs(A-a-w/2)-w/2,0)**2+np.maximum(np.abs(B-b-h/2)-h/2,0)**2)
 mask,n=label(inside&(D>=rad**2-1e-8))
 def index(pt):return round((pt[1]-y)/step),round((pt[0]-x)/step)
 k=mask[index(r['spawn'])];assert k
 good=mask==k
 off=[t['k']for t in r['items'] if t.get('op') and not good[index(t['op'])]]
 YX=np.stack([A[good],B[good]],1)
 dists=[np.sqrt(np.min(((YX-p)**2).sum(1)))for p in r['doors']]
 if off or max(dists)>.65:print(r['no'],off,dists,flush=True)
 r['grid']=[x,y,step,A.shape[1],[np.flatnonzero(np.diff(np.r_[False,row,False])).tolist()for row in good]]
for r in rooms[1:]:rebuild(r)
if '--apply'in sys.argv:f.write_text(json.dumps(rooms,ensure_ascii=False,separators=(',',':')))

