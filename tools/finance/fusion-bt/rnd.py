import sys;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bt2,numpy as np,pandas as pd
from rep import st
res=[]
for seed in range(5):
    r=np.random.default_rng(seed);T=[]
    bt2.rand_p={'S0_MACD金叉':0.006}
    for s in bt2.syms: T+=bt2.run(s,mkt=True,exitmode='trail',maxhold=40,variant=['S0_MACD金叉'],rand=r)
    d=pd.DataFrame(T);d['per']=np.where(d.d<'2020-01-01','IS','OOS')
    g=d.groupby('per').apply(st)[['n','win','avgR','pf']];g['seed']=seed;res.append(g)
print(pd.concat(res).round(3))
