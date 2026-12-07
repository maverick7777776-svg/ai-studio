import os,json,numpy as np,pandas as pd
def load(sym,d=os.environ.get('FUSION_DATA','/tmp/data')):
    x=pd.DataFrame(json.load(open(f'{d}/p{sym}.json'))['data'])
    x=x.rename(columns={'max':'high','min':'low','Trading_Volume':'vol','Trading_money':'amt'})
    x['date']=pd.to_datetime(x['date']);x=x.set_index('date')[['open','high','low','close','vol','amt']].astype(float)
    x=x[(x.close>0)&(x.open>0)]
    return x
def ema(s,n): return s.ewm(span=n,adjust=False).mean()
def add(x):
    c=x.close
    x['dif']=ema(c,12)-ema(c,26);x['dea']=ema(x.dif,9);x['hist']=x.dif-x.dea
    lo=x.low.rolling(9).min();hi=x.high.rolling(9).max();rsv=(100*(c-lo)/(hi-lo)).fillna(50)
    k=[50.];d=[50.]
    for v in rsv.values[1:]:
        k.append(k[-1]*2/3+v/3);d.append(d[-1]*2/3+k[-1]/3)
    x['k']=k;x['d']=d
    ch=c.diff();up=ch.clip(lower=0).ewm(alpha=1/14,adjust=False).mean();dn=(-ch.clip(upper=0)).ewm(alpha=1/14,adjust=False).mean()
    x['rsi']=100-100/(1+up/dn)
    for n in(5,10,20,60,120,240): x[f'ma{n}']=c.rolling(n).mean()
    tr=pd.concat([x.high-x.low,(x.high-c.shift()).abs(),(x.low-c.shift()).abs()],axis=1).max(axis=1)
    x['atr']=tr.ewm(alpha=1/14,adjust=False).mean();x['atr_sma']=tr.rolling(14).mean()
    x['v5']=x.vol.rolling(5).mean();x['v20']=x.vol.rolling(20).mean();x['amt20']=x.amt.rolling(20).mean()
    x['ret']=c.pct_change()
    return x
