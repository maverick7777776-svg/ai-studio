import sys,statistics as st
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import dtlab as L, dtlab_pool as Pm
data=L.load_folder('5m');days=sorted({k for s,d in data.items() if not s.startswith('^') for k in d['days']});P=L.prepare(data,days[1:])
for rr in (1.0,1.5,2.0,3.0,99):
    for msa in (0.15,0.3,0.5):
        rows=[t for t in Pm.pool(P,dict(L.CFG,rr=rr,min_stop_atr=msa)) if t['strat']!='random']
        al=[t for t in rows if t['ms_align']>0]
        f=lambda xs:(len(xs),round(st.mean(t['R'] for t in xs),3))
        print('rr',rr,'最小停損ATR',msa,'全部',f(rows),'大盤同向',f(al),'IS/OOS 同向',f([t for t in al if t['day']<'2026-11-11']),f([t for t in al if t['day']>='2026-11-11']))
