#!/usr/bin/env python3
"""把 fetch_intraday.py 抓的 1 分 K 打包成演練台用的精簡資料（data.js）。
用法：python3 build_trainer_data.py <1m資料夾> <輸出 data.js>"""
import json, glob, os, sys, collections
NAMES = {'2330':'台積電','2317':'鴻海','2454':'聯發科','2303':'聯電','2308':'台達電','3231':'緯創','2382':'廣達','2603':'長榮',
 '2609':'陽明','2615':'萬海','3035':'智原','2376':'技嘉','3711':'日月光投控','2357':'華碩','6669':'緯穎','3017':'奇鋐','2345':'智邦',
 '2368':'金像電','3443':'創意','3661':'世芯-KY','1519':'華城','2409':'友達','3481':'群創','2344':'華邦電','2408':'南亞科','2337':'旺宏',
 '3037':'欣興','2313':'華通','8046':'南電','6415':'矽力*-KY','4958':'臻鼎-KY','2449':'京元電子','3533':'嘉澤','2059':'川湖',
 '6223':'旺矽','3529':'力旺','5347':'世界','3105':'穩懋','8299':'群聯','6488':'環球晶','0050':'元大台灣50'}
src, out = sys.argv[1], sys.argv[2]
pack = {'note': 'Yahoo 1 分 K（成交量單位：股；缺少的分鐘＝那分鐘沒有資料），收盤集合競價不在 1 分 K 內，未對證交所逐筆核對。', 'stocks': {}}
for f in sorted(glob.glob(os.path.join(src, '*_1m.json'))):
    d = json.load(open(f)); s = d['sym']
    by = collections.defaultdict(list)
    for b in d['bars']: by[b['t'][:10]].append(b)
    dk = sorted(d['daily']); days = {}
    for day, bs in sorted(by.items()):
        prev = [k for k in dk if k < day]
        if not prev or len(bs) < 60: continue
        rows = [[int(b['t'][11:13]) * 60 + int(b['t'][14:16]) - 540, b['o'], b['h'], b['l'], b['c'], round(b['v'] / 1000)] for b in bs]
        days[day] = {'pc': d['daily'][prev[-1]]['c'], 'pv': round((d['daily'][prev[-1]]['v'] or 0) / 1000), 'cl': d['daily'].get(day, {}).get('c'), 'b': rows}
    if days: pack['stocks'][s] = {'name': NAMES.get(s, s), 'mkt': d['market'], 'days': days}
pack['fetched'] = max(json.load(open(f))['fetched'] for f in glob.glob(os.path.join(src, '*_1m.json')))
open(out, 'w').write('window.DT_DATA=' + json.dumps(pack, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(pack['stocks']), os.path.getsize(out))
