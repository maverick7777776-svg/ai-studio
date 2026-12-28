"""盤中 1 分 K 備援：Yahoo 當天 1 分 K 沒出來時，改輪詢證交所 MIS 即時報價自己組 1 分 K。

2026-12-14 實測：雲端 09:06 Yahoo 1m range=1d 只有上週五資料，MIS getStockInfo 可以連。
- 每 N 秒抓一次觀察名單（state.json 的 watch），用成交價（z）與累積量（v，張）組 1 分 K。
- 量換成股（×1000），和 Yahoo 1 分 K 一致。
- 開始輪詢前的成交（09:00 到第一次輪詢）合成一根「起始 K」：開＝MIS 開盤價、高低＝MIS 當日高低、量＝當時累積量。
  這根只用來算 VWAP／累積量，不當訊號 K（look 輸出會看到它比較粗）。
- 輸出 <live>/<day>/mis_1m/<sym>.json：[{t,m,o,h,l,c,v}]，live_paper.fetch_today 在 Yahoo 沒資料時讀它。
只做模擬，不下單。
"""
import argparse, datetime as dt, json, os, time, urllib.request

TZ = dt.timezone(dt.timedelta(hours=8))
URL = 'https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch={}&json=1&delay=0&_={}'


def fnum(x):
    try:
        v = float(str(x).split('_')[0]); return v if v > 0 else None
    except Exception:
        return None


def fetch(syms):
    ch = '|'.join(f'tse_{s}.tw|otc_{s}.tw' for s in syms)
    err = None
    for k in range(6):  # MIS 經雲端代理時常隨機回 502／連線重設，重試幾次通常就過
        try:
            req = urllib.request.Request(URL.format(ch, int(time.time() * 1000)), headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as r:
                return json.load(r).get('msgArray', [])
        except Exception as e:
            err = e; time.sleep(0.7)
    raise err


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default='/mnt/project-files/ai-studio/finance/當沖資料/live')
    ap.add_argument('--day', default=dt.datetime.now(TZ).strftime('%Y-%m-%d'))
    ap.add_argument('--every', type=float, default=8)
    ap.add_argument('--until', default='13:31')
    a = ap.parse_args()
    ddir = os.path.join(a.dir, a.day); odir = os.path.join(ddir, 'mis_1m'); os.makedirs(odir, exist_ok=True)
    syms = list(json.load(open(os.path.join(ddir, 'state.json')))['watch'])
    bars, cum = {}, {}
    for s in syms:  # 重啟時接續
        p = os.path.join(odir, f'{s}.json')
        if os.path.exists(p):
            bars[s] = json.load(open(p)); cum[s] = sum(b['v'] for b in bars[s]) // 1000
    stop_h, stop_m = map(int, a.until.split(':'))
    while True:
        now = dt.datetime.now(TZ)
        if (now.hour, now.minute) >= (stop_h, stop_m): break
        try:
            rows = fetch(syms)
        except Exception as e:
            print(now.strftime('%H:%M:%S'), '抓取失敗', e, flush=True); time.sleep(a.every); continue
        for r in rows:
            s = r.get('c'); px = fnum(r.get('z')) or fnum(r.get('pz'))
            if px is None:  # 這一刻沒成交價（z='-'）→ 用最佳買賣中價
                a1, b1 = fnum(r.get('a')), fnum(r.get('b'))
                px = round((a1 + b1) / 2, 2) if a1 and b1 else (a1 or b1)
            vol = int(fnum(r.get('v')) or 0)
            if s not in syms or px is None or not vol: continue
            hh, mm = now.hour, now.minute  # MIS 的 % 欄位常停在幾分鐘前，用抓取當下歸 K
            m = (hh - 9) * 60 + mm
            if m < 0 or m > 270: continue
            B = bars.setdefault(s, [])
            if not B:  # 起始 K：涵蓋輪詢前的成交
                o, h, l = fnum(r.get('o')) or px, fnum(r.get('h')) or px, fnum(r.get('l')) or px
                B.append(dict(t=f'{a.day}T{hh:02d}:{mm:02d}', m=m, o=o, h=h, l=l, c=px, v=vol * 1000, seed=True))
                cum[s] = vol; continue
            dv = max(0, vol - cum.get(s, vol)); cum[s] = max(cum.get(s, 0), vol)
            b = B[-1]
            if b['m'] == m:
                b['h'] = max(b['h'], px); b['l'] = min(b['l'], px); b['c'] = px; b['v'] += dv * 1000
            elif m > b['m']:
                B.append(dict(t=f'{a.day}T{hh:02d}:{mm:02d}', m=m, o=px, h=px, l=px, c=px, v=dv * 1000))
        for s, B in bars.items():
            tmp = os.path.join(odir, f'.{s}.tmp'); json.dump(B, open(tmp, 'w')); os.replace(tmp, os.path.join(odir, f'{s}.json'))
        time.sleep(a.every)


if __name__ == '__main__':
    main()
