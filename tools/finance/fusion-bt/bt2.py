import sys,glob,os;import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ind import *
FEE=0.001425;TAX=0.003;SLIP=0.001
mk=add(load('TAIEX'));mk['mkt_ok']=(mk.close>mk.ma60)
syms=[os.path.basename(f)[1:-5] for f in glob.glob(os.environ.get('FUSION_DATA','/tmp/data')+'/p*.json') if 'TAIEX' not in f]
rand_p={}
def signals(x):
    s={}
    gc=(x.dif>x.dea)&(x.dif.shift()<=x.dea.shift())
    s['S0_MACD金叉']=gc
    s['S1_零軸上金叉+柱轉正']=gc&(x.dif>0)&(x['hist']>0)&(x['hist'].shift()<=0)
    # wait pullback: within 1-3 days after S1, a day with vol<0.8*v5 and close>=ma20 and close<prev close
    base=s['S1_零軸上金叉+柱轉正']
    recent=base.shift(1).rolling(3).max().fillna(0)>0
    pb=recent&(x.vol<0.8*x.v5)&(x.close<x.close.shift())&(x.close>=x.ma20)&(x.dif>0)
    s['S2_+等拉回量縮']=pb
    # KD path: K>80 >=3 days then first drop below 80; then within 10 days vol shrink & close back above ma20
    hot=(x.k>80).astype(int);run=hot.groupby((hot!=hot.shift()).cumsum()).cumsum()
    drop=(x.k<80)&(x.k.shift()>=80)&(run.shift()>=3)
    armed=drop.rolling(10).max().fillna(0)>0
    s['S3_KD鈍化後量縮站回']=armed&(x.vol<0.8*x.v5)&(x.close>x.ma20)&(x.low<=x.ma20*1.01)&(x.dif>0)
    # RSI top divergence: price at 20d high but rsi < 20d max rsi - 3
    div=(x.close>=x.close.rolling(20).max())&(x.rsi<x.rsi.rolling(20).max().shift()-3)
    kdok=(x.k>x.d)|(x.k>80)
    full=(s['S2_+等拉回量縮']|s['S3_KD鈍化後量縮站回'])&kdok&~div.rolling(5).max().fillna(0).astype(bool)
    s['S4_三指標全過']=full
    return s
def run(sym,stopATR=2.0,maxhold=10,mkt=False,variant=None,exitmode='ma20',rand=None):
    x=add(load(sym));x=x.join(mk[['mkt_ok']],how='left');x['mkt_ok']=x.mkt_ok.ffill().fillna(False)
    sg=signals(x);out=[]
    O,H,L,C=x.open.values,x.high.values,x.low.values,x.close.values;A=x.atr.values;M20=x.ma20.values;idx=x.index
    for name,sig in sg.items():
        if variant and name not in variant: continue
        sv=sig.fillna(False).values
        if rand is not None: sv=rand.random(len(sv))<rand_p.get(name,0.01)
        mo=x.mkt_ok.values;i=60;n=len(x)
        while i<n-1:
            if sv[i] and (not mkt or mo[i]) and x.amt20.iat[i]>3e7:
                e=O[i+1]*(1+SLIP);st=C[i]-stopATR*A[i];risk=e-st
                if risk<=0: i+=1;continue
                j=i+1;ex=None;why='';hh=e
                while j<n:
                    if exitmode=='trail':
                        st=max(st,hh-3*A[j-1])
                    if exitmode=='3R' and H[j]>=e+3*risk and j>i+1 or exitmode=='3R' and j==i+1 and H[j]>=e+3*risk: ex=max(O[j],e+3*risk);why='target';break
                    if j>i+1 and O[j]<=st: ex=O[j];why='gap';break
                    if L[j]<=st: ex=st;why='stop';break
                    if j-(i+1)>=maxhold: ex=C[j];why='time';break
                    if exitmode=='ma20' and C[j]<M20[j] and j>i+1: ex=C[j];why='ma20';break
                    hh=max(hh,C[j])
                    j+=1
                if ex is None: break
                ex*=(1-SLIP);pnl=ex*(1-FEE-TAX)-e*(1+FEE)
                out.append(dict(sym=sym,strat=name,d=idx[i+1],x=idx[j],e=e,R=pnl/risk,ret=pnl/e,why=why,days=j-i-1,mkt=mo[i]))
                i=j
            i+=1
    return out
