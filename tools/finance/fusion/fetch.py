"""下載回測用日線（Yahoo，10 年，含除權息調整欄）到 ./yh/，美股 VIX、SOX 到 ./yh_ext_*.json。
用法：python3 -I fetch.py（在要放資料的資料夾執行，資料不進 repo）"""
import json,subprocess,time,os,sys
L="2330 2317 2454 2308 2382 2412 2881 2882 2891 2303 3711 2886 2884 1216 2885 2357 2892 3034 2345 2327 3231 2880 5880 2002 1303 1301 2890 2887 3008 2379 2603 4938 2207 1101 3037 6669 2395 2301 5871 3045 2912 4904 1326 2883 6505 3661 2059 3017 2360 1590 2609 2615 2618 2610 2408 2344 2337 2449 3443 3533 3653 6415 2368 6213 2383 3044 2313 2367 2376 2377 2385 2347 2353 2356 2324 1402 1476 1477 9910 2105 1504 1513 1519 1503 1605 2049 2006 2014 2027 2201 2204 1707 4958 3005 2492 2458 2404 3023 3702 2474 6285 2439 3406 6278 8046 6239".split()
O="3260 5347 6488 8299 3105 5483 6147 3293 8069 5274 4966 3529 6274 8027 3324 6121 4105 5904 8086 3264 6182 3211 6223 3587 6187 5536 3680 4743 1815 6152".split()
os.makedirs('yh',exist_ok=True)
syms=[s+'.TW' for s in L]+[s+'.TWO' for s in O]+['^TWII','^VIX','^SOX']
for s in syms:
  f=f'yh_ext_{s}.json' if s in('^VIX','^SOX') else f'yh/{s}.json'
  if os.path.exists(f) and os.path.getsize(f)>5000: continue
  for k in range(3):
    r=subprocess.run(['curl','-s','-m','40','-A','Mozilla/5.0',f'https://query1.finance.yahoo.com/v8/finance/chart/{s}?range=10y&interval=1d&events=div,split'],capture_output=True,text=True)
    if r.stdout.startswith('{"chart":{"result":[{'): open(f,'w').write(r.stdout); break
    time.sleep(3)
  else: print('fail',s,r.stdout[:100])
  time.sleep(0.4)
print('done',len(os.listdir('yh')))
