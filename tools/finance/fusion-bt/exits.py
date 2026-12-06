import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bt2,numpy as np,pandas as pd
from rep import st
rows=[]
cfg=[('ma20',10),('time',10),('trail',40),('3R',20),('3R',40)]
for mode,mh in cfg:
    T=[]
    for s in bt2.syms: T+=bt2.run(s,mkt=True,exitmode=mode,maxhold=mh)
    d=pd.DataFrame(T);d['cfg']=f'{mode}/{mh}d';rows.append(d)
D=pd.concat(rows);D.to_pickle('exits.pkl')
D['per']=np.where(D.d<'2020-01-01','IS','OOS')
pd.set_option('display.width',220)
print(D.groupby(['cfg','strat']).apply(st)[['n','win','avgR','pf','worstR','gapLoss','avgDays']].round(3))
print(D.groupby(['cfg','per','strat']).apply(st)[['n','avgR','pf']].unstack('per').round(3))
