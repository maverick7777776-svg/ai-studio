#!/usr/bin/env python3
"""Colab 資料包：先檢查當沖資料完整度，再打包成 4MB 分包（Google 雲端硬碟連接器單檔上傳有大小上限）。

用法（ai-studio 根目錄）：
  python3 tools/finance/daytrade/colab/pack.py --check            只檢查，不打包（有問題 exit 1）
  python3 tools/finance/daytrade/colab/pack.py --out /home/user/colab01   檢查＋打包

資料來源預設 /mnt/project-files/ai-studio/finance/當沖資料（--src 可改）。打包內容：
  intraday/1m、intraday/5m、alerts.json、universe.json、資料版本.txt → 當沖資料.tgz.part00…
  dtlab.py、colab_backtest.py → 程式.tgz（解開後在 code/）
檢查項目：JSON 壞檔（常是寫到一半）、每個交易日幾檔有資料、哪些檔落後最新交易日、交易日之間有沒有斷天。
當沖統計完全獨立：不讀任何持倉、成本、帳戶資料。
"""
import argparse, collections, datetime as dt, glob, hashlib, io, json, os, sys, tarfile

HERE = os.path.dirname(os.path.abspath(__file__))
DT = os.path.dirname(HERE)
PART = 4 * 1000 * 1000  # 4MB（十進位，留一點餘裕）


def scan(folder):
    """回傳 {'files': n, 'bad': [...], 'days': Counter(日期→檔數), 'last': {sym: 最後日期}}"""
    bad, days, last = [], collections.Counter(), {}
    files = sorted(glob.glob(os.path.join(folder, '*.json')))
    for f in files:
        try:
            d = json.load(open(f, encoding='utf-8'))
            ds = {b['t'][:10] for b in d['bars']}
        except Exception as e:  # 壞檔：寫到一半、格式不對
            bad.append(f'{os.path.basename(f)}（{type(e).__name__}）'); continue
        if not ds: bad.append(f'{os.path.basename(f)}（沒有 K 棒）'); continue
        for k in ds: days[k] += 1
        last[d.get('sym', os.path.basename(f))] = max(ds)
    return {'files': len(files), 'bad': bad, 'days': days, 'last': last}


def gaps(days):
    """週一到週五、檔數掉到中位數一半以下或整天沒有的交易日（國定假日會被列出，請人工確認）。"""
    if not days: return []
    ks = sorted(days); med = sorted(days.values())[len(days) // 2]
    d0, d1 = dt.date.fromisoformat(ks[0]), dt.date.fromisoformat(ks[-1]); out = []
    while d0 <= d1:
        k = d0.isoformat()
        if d0.weekday() < 5 and days.get(k, 0) < med / 2: out.append(f'{k}（{days.get(k, 0)} 檔）')
        d0 += dt.timedelta(days=1)
    return out


def check(src):
    rep, ok = [], True
    for sub in ('intraday/1m', 'intraday/5m'):
        s = scan(os.path.join(src, sub))
        if not s['files']:
            rep.append(f'❌ {sub}：沒有檔案'); ok = False; continue
        newest = max(s['days']); lag = sorted(k for k, v in s['last'].items() if v < newest)
        rep.append(f'{sub}：{s["files"]} 檔，{len(s["days"])} 個交易日 {min(s["days"])}～{newest}')
        if s['bad']: ok = False; rep.append(f'  ❌ 壞檔 {len(s["bad"])}：' + '、'.join(s['bad'][:10]))
        if lag: rep.append(f'  ⚠️ 落後最新日的 {len(lag)} 檔：' + '、'.join(f'{k}→{s["last"][k]}' for k in lag[:10]) + ('…' if len(lag) > 10 else ''))
        g = gaps(s['days'])
        if g: rep.append('  ⚠️ 斷天或檔數偏少：' + '、'.join(g))
    for f in ('alerts.json', 'universe.json'):
        p = os.path.join(src, f) if f == 'alerts.json' else os.path.join(src, 'intraday', f)
        if not os.path.exists(p): p = os.path.join(src, f)
        try:
            j = json.load(open(p, encoding='utf-8'))
            rep.append(f'{f}：OK' + (f'（更新 {j.get("updated")}）' if isinstance(j, dict) and j.get('updated') else ''))
        except Exception as e:
            ok = False; rep.append(f'❌ {f}：{type(e).__name__}')
    return ok, rep


def pack(src, out, rep):
    os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, '當沖資料.tgz.part*')): os.remove(f)
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode='w:gz') as tar:
        for sub in ('1m', '5m'):
            for f in sorted(glob.glob(os.path.join(src, 'intraday', sub, '*.json'))):
                tar.add(f, arcname=f'intraday/{sub}/{os.path.basename(f)}')
        tar.add(os.path.join(src, 'alerts.json'), arcname='alerts.json')
        uni = os.path.join(src, 'intraday', 'universe.json')
        tar.add(uni if os.path.exists(uni) else os.path.join(src, 'universe.json'), arcname='universe.json')
        info = ('打包時間 ' + dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).strftime('%Y-%m-%d %H:%M') + '（台灣）\n' + '\n'.join(rep) + '\n').encode()
        ti = tarfile.TarInfo('資料版本.txt'); ti.size = len(info); tar.addfile(ti, io.BytesIO(info))
    data = buf.getvalue(); parts = []
    for i in range(0, len(data), PART):
        p = os.path.join(out, f'當沖資料.tgz.part{i // PART:02d}'); open(p, 'wb').write(data[i:i + PART]); parts.append(p)
    code = os.path.join(out, '程式.tgz')
    with tarfile.open(code, 'w:gz') as tar:
        for f in ('dtlab.py', 'colab_backtest.py'): tar.add(os.path.join(DT, f), arcname=f'code/{f}')
    man = {'parts': [os.path.basename(p) for p in parts], 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'check': rep}
    json.dump(man, open(os.path.join(out, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return parts, code, man


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default='/mnt/project-files/ai-studio/finance/當沖資料')
    ap.add_argument('--out'); ap.add_argument('--check', action='store_true')
    ap.add_argument('--force', action='store_true', help='檢查有壞檔也照樣打包（不建議）')
    a = ap.parse_args()
    ok, rep = check(a.src); print('\n'.join(rep))
    if a.check or not a.out: sys.exit(0 if ok else 1)
    if not ok and not a.force: print('有壞檔，不打包（先重抓，或加 --force）'); sys.exit(1)
    parts, code, man = pack(a.src, a.out, rep)
    print(f'已打包 {len(parts)} 個分包（{man["bytes"] / 1e6:.1f} MB，sha256 {man["sha256"][:12]}）＋ 程式.tgz → {a.out}')
