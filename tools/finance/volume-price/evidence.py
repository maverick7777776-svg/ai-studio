"""把回測結果分級：以「同一天全部股票平均」為對照（無未來資訊），樣本內外同方向且 |t|≥2 才算穩定。
用法：python3 -I evidence.py res250.json evidence.json"""
import json,sys
r=json.load(open(sys.argv[1]))['res']
# 口訣原本主張的方向：+1 之後會比較強，-1 之後會比較弱，0 對照或觀望
claim={'01':-1,'02':1,'03':1,'03b':0,'04':-1,'04a':-1,'04b':-1,'05':1,'06':1,'06c':0,'07':1,'08':1,'09a':1,'09b':1,'10a':-1,'10b':1,'11a':0,'11b':0,'12a':-1,'12b':1,'13a':1,'13b':-1,'14a':1,'14b':-1,'15a':1,'15b':0,'16a':1,'16b':1,'17a':1,'17b':1,'18':-1}
out={}
for k,v in sorted(r.items()):
  code=k.split()[0]
  if code=='00':continue
  best=None
  for H in ('10','20'):
    a,b=v['IS'][H],v['OOS'][H]; s1,s2=a['ex2'],b['ex2']
    if s1*s2>0 and abs(a['t2'])>=2 and abs(b['t2'])>=2: g=2
    elif s1*s2>0 and max(abs(a['t2']),abs(b['t2']))>=2: g=1
    else: g=0
    if best is None or g>best[0]: best=(g,H,s1,s2,a,b)
  g,H,s1,s2,a,b=best
  grade=['無穩定差異','偏弱','穩定'][g]
  sign=1 if s1+s2>0 else -1; c=claim.get(code,0)
  verdict='資料不支持' if g==0 else ('對照組' if c==0 else ('資料支持' if sign==c else '資料相反'))
  out[code]=dict(name=k[len(code)+1:],horizon=int(H),isEx=s1,isT=a['t2'],oosEx=s2,oosT=b['t2'],nIS=a['n'],nOOS=b['n'],grade=grade,verdict=verdict)
  print(code,out[code]['name'],H,s1,a['t2'],s2,b['t2'],grade,verdict)
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
