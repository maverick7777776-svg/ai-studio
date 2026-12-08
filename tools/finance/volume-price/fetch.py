import json,subprocess,time,os,sys,re
src=open(sys.argv[1]).read()
L=re.search(r'L="([^"]+)"',src).group(1).split(); O=re.search(r'O="([^"]+)"',src).group(1).split()
u=json.load(open(sys.argv[2]))
syms={s+'.TW' for s in L}|{s+'.TWO' for s in O}
for x in u: syms.add(x['sym']+('.TW' if x['mkt']=='TWSE' else '.TWO'))
syms=sorted(syms)+['^TWII']
out=sys.argv[3]; ok=0
for s in syms:
  f=f'{out}/{s}.json'
  if os.path.exists(f) and os.path.getsize(f)>5000: ok+=1; continue
  for k in range(3):
    r=subprocess.run(['curl','-s','-m','40','-A','Mozilla/5.0',f'https://query1.finance.yahoo.com/v8/finance/chart/{s}?range=10y&interval=1d&events=div,split'],capture_output=True,text=True)
    if r.stdout.startswith('{"chart":{"result":[{'): open(f,'w').write(r.stdout); ok+=1; break
    time.sleep(3)
  else: print('fail',s,r.stdout[:80])
  time.sleep(0.3)
print('done',ok,len(syms))
