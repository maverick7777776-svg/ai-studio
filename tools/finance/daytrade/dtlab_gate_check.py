import sys,os,json,statistics as st
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import dtlab as L, dtlab_pool as Pm
for iv,split in (('5m','2026-11-11'),('1m','2026-11-25')):
    data=L.load_folder(iv)
    days=sorted({k for s,d in data.items() if not s.startswith('^') for k in d['days']})
    P=L.prepare(data,days[1:])
    for disc in (0.3,1.0):
        rows=[t for t in Pm.pool(P,dict(L.CFG,disc=disc)) if t['strat']!='random']
        gate=lambda t:t['ms_align']>0 and (t['breadth_align'] or 0)>0.15 and t['atr_pct']>4.5 and t['bar_rel']>=1.5 and t['m']<=120
        for nm,ds in (('IS',lambda d:d<split),('OOS',lambda d:d>=split)):
            g=[t for t in rows if gate(t) and ds(t['day'])]; a=[t for t in rows if ds(t['day'])]
            by={}
            for t in g: by.setdefault(t['strat'],[]).append(t['R'])
            print(iv,disc,nm,'全部',len(a),round(st.mean(t['R'] for t in a),3),'| 五道閘',len(g),round(st.mean(t['R'] for t in g),3) if g else None,
                  {k:(len(v),round(st.mean(v),2)) for k,v in sorted(by.items())})
