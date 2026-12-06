#!/usr/bin/env python3
"""財務體質選股篩（漂價廳）：把學術與實務選股法變成可重跑的程式。

第一層（全市場，上市＋上櫃，官方 OpenAPI，免費）：
  Altman Z''（新興市場版）、Greenblatt 神奇公式、Graham 防禦型（可算的 4 條）、Graham Number、
  月營收年增、三大法人連買（近 10 個交易日）。
第二層（候選＋觀察名單，FinMind 免費逐檔）：
  Piotroski F-score 九項、月營收驚喜（和自己過去 12 個月比）、Graham 十年盈餘與配息、ROE。

用法：
  python3 tools/finance/fund-screen.py --fetch          # 抓官方資料＋法人 10 天
  python3 tools/finance/fund-screen.py [代號 …]          # 算分；代號＝要額外深算的觀察名單
  選項：--top 15（神奇公式取前幾名進第二層） --no-deep（只跑第一層） --out <資料夾>

紅線：只產生研究分數與理由，不是買賣建議，不下單，不保證獲利。不讀也不寫任何個人持倉成本。
資料限制（照實寫在報告裡）：
  - 官方 OpenAPI 只有最新一季的「累計」損益表與簡明資產負債表；年化＝累計×4/季別，是近似。
  - 簡明資產負債表沒有現金、有息負債、固定資產：神奇公式的 EV 與投入資本用代理變數（見 PROXY_NOTE）。
  - 金融保險業（銀行、證券、保險、金控）財報格式不同，第一層不納入。
  - 歷史財報只能逐檔抓（FinMind 免費約每小時 300 次），所以全市場回測做不到；第二層只算候選。
"""
import json, os, sys, time, math, statistics as st, urllib.request, urllib.parse, datetime as dt

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
C = os.path.join(ROOT, '.cache', 'fund')
FM = os.path.join(C, 'fm')
os.makedirs(FM, exist_ok=True)

OPENAPI = {
    'inc_L': 'https://openapi.twse.com.tw/v1/opendata/t187ap06_L_ci',
    'bs_L': 'https://openapi.twse.com.tw/v1/opendata/t187ap07_L_ci',
    'rev_L': 'https://openapi.twse.com.tw/v1/opendata/t187ap05_L',
    'val_L': 'https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL',
    'px_L': 'https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL',
    'prof_L': 'https://openapi.twse.com.tw/v1/opendata/t187ap03_L',
    'inc_O': 'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap06_O_ci',
    'bs_O': 'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap07_O_ci',
    'rev_O': 'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap05_O',
    'val_O': 'https://www.tpex.org.tw/openapi/v1/tpex_mainboard_peratio_analysis',
    'px_O': 'https://www.tpex.org.tw/openapi/v1/tpex_mainboard_daily_close_quotes',
    'prof_O': 'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O',
}
PROXY_NOTE = ('神奇公式代理：EBIT＝營業利益（年化）；EV≈市值＋負債總計－流動資產（簡明表沒有現金與有息負債，'
              '這樣算偏保守）；投入資本≈max(流動資產－流動負債,0)＋非流動資產（含長期投資與無形資產，會低估 ROC）。')
WATCH_DEFAULT = ['2330', '2603', '3045', '4904', '1216', '2367', '4533', '3293', '1476', '1477', '2610', '2618', '1326', '6152', '1815', '6274']


def get(url, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 research-script'})
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read()
        except Exception as e:
            if k == tries - 1: raise
            time.sleep(3 * (k + 1))


def num(x):
    if x is None: return None
    s = str(x).replace(',', '').replace('%', '').strip()
    if s in ('', '-', '--', 'N/A', '－'): return None
    try: return float(s)
    except ValueError: return None


def J(name):
    p = os.path.join(C, name + '.json')
    return json.load(open(p)) if os.path.exists(p) else []


# ---------- 抓資料 ----------
def fetch(inst_only=False):
    for k, u in ([] if inst_only else OPENAPI.items()):
        b = get(u); open(os.path.join(C, k + '.json'), 'wb').write(b)
        print(f'{k}: {len(json.loads(b))} 筆')
    # 三大法人：往回找 10 個有資料的交易日（上市 T86＋上櫃 dailyTrade）
    inst = {}; d = dt.date.today(); got = 0; tries = 0
    while got < 10 and tries < 25:
        tries += 1
        if d.weekday() < 5:
            ds = d.strftime('%Y%m%d')
            try:
                t = json.loads(get(f'https://www.twse.com.tw/rwd/zh/fund/T86?date={ds}&selectType=ALLBUT0999&response=json'))
                if t.get('stat') == 'OK' and t.get('data'):
                    day = {}
                    for r in t['data']:
                        day[r[0].strip()] = (num(r[4]) or 0) + (num(r[7]) or 0), num(r[10]) or 0
                    roc = f'{d.year - 1911}/{d.month:02d}/{d.day:02d}'
                    o = json.loads(get('https://www.tpex.org.tw/www/zh-tw/insti/dailyTrade?type=Daily&sect=EW&date=' + urllib.parse.quote(f'{d.year}/{d.month:02d}/{d.day:02d}') + '&response=json'))
                    for tb in o.get('tables', []):
                        for r in tb.get('data', []):
                            day[r[0].strip()] = num(r[10]) or 0, num(r[13]) or 0
                    inst[ds] = day; got += 1; print('法人', ds, len(day), roc)
                time.sleep(2.5)  # 證交所限流
            except Exception as e:
                print('法人', ds, '失敗，等 30 秒重試', e)
                if tries < 25: time.sleep(30); continue  # 307＝限流，同一天重試，避免連買天數跨過缺口
        d -= dt.timedelta(days=1)
    json.dump(inst, open(os.path.join(C, 'inst10.json'), 'w'))


# ---------- 第一層 ----------
def layer1():
    shares, ind, name = {}, {}, {}
    for r in J('prof_L'):
        shares[r['公司代號']] = num(r.get('已發行普通股數或TDR原股發行股數')); ind[r['公司代號']] = r.get('產業別'); name[r['公司代號']] = r.get('公司簡稱')
    for r in J('prof_O'):
        c = r['SecuritiesCompanyCode']; shares[c] = num(r.get('IssueShares')); ind[c] = r.get('SecuritiesIndustryCode'); name[c] = r.get('CompanyAbbreviation')
    px, tv = {}, {}
    for r in J('px_L'):
        px[r['Code']] = num(r['ClosingPrice']); tv[r['Code']] = num(r['TradeValue'])
    for r in J('px_O'):
        px[r['SecuritiesCompanyCode']] = num(r['Close']); tv[r['SecuritiesCompanyCode']] = num(r['TransactionAmount'])
    val = {}
    for r in J('val_L'): val[r['Code']] = (num(r['PEratio']), num(r['PBratio']), num(r['DividendYield']))
    for r in J('val_O'): val[r['SecuritiesCompanyCode']] = (num(r['PriceEarningRatio']), num(r['PriceBookRatio']), num(r['YieldRatio']))
    rev = {}
    for r in J('rev_L') + J('rev_O'):
        rev[r['公司代號']] = (r['資料年月'], num(r['營業收入-去年同月增減(%)']), num(r['累計營業收入-前期比較增減(%)']))
    bs = {}
    for r in J('bs_L') + J('bs_O'):
        bs[r.get('公司代號') or r.get('SecuritiesCompanyCode')] = r
    inst = J('inst10') or {}
    days = sorted(inst.keys(), reverse=True)

    out = {}
    for r in J('inc_L') + J('inc_O'):
        c = r.get('公司代號') or r.get('SecuritiesCompanyCode')
        if not (len(c) == 4 and c.isdigit()) or c not in bs: continue
        b = bs[c]; s = int(r.get('季別') or r.get('Season') or 4); ann = 4 / s
        g = lambda k, src=r: num(src.get(k))
        REV, OI, NI = g('營業收入'), g('營業利益（損失）'), g('本期淨利（淨損）')
        NIP = g('淨利（淨損）歸屬於母公司業主')
        CA, NCA, TA, CL, NCL, TL = (num(b.get(k)) for k in ['流動資產', '非流動資產', '資產總計', '流動負債', '非流動負債', '負債總計'])
        RE, EQ, EQP = num(b.get('保留盈餘')), num(b.get('權益總計')), num(b.get('歸屬於母公司業主之權益合計'))
        if not TA or not TL or OI is None: continue
        p, sh = px.get(c), shares.get(c)
        mcap = p * sh / 1000 if p and sh else None  # 財報單位是千元
        o = dict(code=c, name=name.get(c) or r.get('公司名稱') or r.get('CompanyName'), ind=ind.get(c),
                 season=f"{r.get('年度') or r.get('Year')}Q{s}", close=p, mcap_e=round(mcap / 1e5, 1) if mcap else None,
                 tv_m=round(tv[c] / 1e6, 1) if tv.get(c) else None)
        # Altman Z''（不加常數版，門檻 2.6／1.1；加 3.25 是新興市場版，另列）
        X1, X2, X3, X4 = (CA - CL) / TA if CA is not None and CL is not None else None, (RE or 0) / TA, OI * ann / TA, (EQ / TL if EQ is not None else None)
        if None not in (X1, X4):
            z = 6.56 * X1 + 3.26 * X2 + 6.72 * X3 + 1.05 * X4
            o['z2'] = round(z, 2); o['z2_zone'] = '安全' if z > 2.6 else '灰色' if z >= 1.1 else '危險'
        # 神奇公式原始值
        if mcap and CA is not None and CL is not None and NCA is not None:
            ev = mcap + TL - CA; cap = max(CA - CL, 0) + NCA
            o['ey'] = OI * ann / ev if ev > 0 else None
            o['roc'] = OI * ann / cap if cap > 0 else None
        # Graham 防禦型（第一層可算的 4 條，改成台股尺度）
        pe, pb, dy = val.get(c, (None, None, None))
        o.update(pe=pe, pb=pb, dy=dy)
        cr = CA / CL if CL else None
        gchk = {
            '規模：年化營收≥100億': REV is not None and REV * ann >= 1e7,
            '流動比率≥2': cr is not None and cr >= 2,
            '非流動負債≤營運資金': NCL is not None and CA is not None and CL is not None and NCL <= CA - CL,
            '本益比≤15': pe is not None and 0 < pe <= 15,
            '本益比×淨值比≤22.5': pe is not None and pb is not None and 0 < pe * pb <= 22.5,
        }
        o['graham1'] = gchk; o['graham1_n'] = sum(gchk.values()); o['cr'] = round(cr, 2) if cr else None
        eps_ann = (g('基本每股盈餘（元）') or 0) * ann
        bvps = num(b.get('每股參考淨值'))
        if eps_ann > 0 and bvps and bvps > 0:
            o['graham_no'] = round(math.sqrt(22.5 * eps_ann * bvps), 1)
            if p: o['graham_gap'] = round((p / o['graham_no'] - 1) * 100, 1)
        if EQP and NIP is not None: o['roe_ann'] = round(NIP * ann / EQP * 100, 1)
        if REV: o['opm'] = round(OI / REV * 100, 1)
        if c in rev: o['rev_ym'], o['rev_yoy'], o['rev_cum_yoy'] = rev[c]
        # 法人連買（最新日往回數）
        if days:
            def streak(i):
                n = 0
                for d in days:
                    v = inst[d].get(c)
                    if v and v[i] > 0: n += 1
                    else: break
                return n
            fz, it = streak(0), streak(1)
            both = 0
            for d in days:
                v = inst[d].get(c)
                if v and v[0] > 0 and v[1] > 0: both += 1
                else: break
            s10f = sum((inst[d].get(c) or (0, 0))[0] for d in days); s10i = sum((inst[d].get(c) or (0, 0))[1] for d in days)
            o.update(f_streak=fz, it_streak=it, both_streak=both,
                     f10_pct=round(s10f / sh * 100, 3) if sh else None, it10_pct=round(s10i / sh * 100, 3) if sh else None)
        out[c] = o
    # 神奇公式排名：排除金融（17）、油電燃氣（23）、市值<50 億、當日成交值<3000 萬、EBIT≤0
    pool = [o for o in out.values() if o.get('ey') and o.get('roc') and o['ey'] > 0 and o['roc'] > 0 and o.get('mcap_e') and o['mcap_e'] >= 50
            and (o.get('tv_m') or 0) >= 30 and o.get('ind') not in ('17', '23')]
    for key in ('ey', 'roc'):
        for k, o in enumerate(sorted(pool, key=lambda x: -x[key])): o[key + '_rank'] = k + 1
    for o in pool: o['mf_score'] = o['ey_rank'] + o['roc_rank']
    for k, o in enumerate(sorted(pool, key=lambda x: x['mf_score'])): o['mf_rank'] = k + 1
    return out, days, len(pool)


# ---------- 第二層（FinMind 逐檔） ----------
def fm(ds, code, start):
    p = os.path.join(FM, f'{ds}_{code}.json')
    if os.path.exists(p) and time.time() - os.path.getmtime(p) < 86400 * 3:
        return json.load(open(p))
    u = f'https://api.finmindtrade.com/api/v4/data?dataset={ds}&data_id={code}&start_date={start}'
    d = json.loads(get(u))
    if d.get('status') != 200: raise RuntimeError(d.get('msg'))
    json.dump(d['data'], open(p, 'w')); time.sleep(1.2)
    return d['data']


def series(rows, t):
    return {r['date']: r['value'] for r in rows if r['type'] == t}


def qkeys(d):
    return sorted(d.keys())


def ttm(q, end_i, keys):
    seg = keys[end_i - 3:end_i + 1] if end_i >= 3 else None
    return sum(q[k] for k in seg) if seg and len(seg) == 4 else None


def cfo_ttm(cum, date):
    # 現金流是年初累計：TTM＝今年累計＋去年全年－去年同期累計
    y, md = date[:4], date[5:]
    py = str(int(y) - 1)
    if md == '12-31': return cum.get(date)
    a, fy, b = cum.get(date), cum.get(f'{py}-12-31'), cum.get(f'{py}-{md}')
    return a + fy - b if None not in (a, fy, b) else None


def layer2(code):
    res = {}
    inc = fm('TaiwanStockFinancialStatements', code, '2014-01-01')
    bsr = fm('TaiwanStockBalanceSheet', code, '2023-06-01')
    cfr = fm('TaiwanStockCashFlowsStatement', code, '2023-01-01')
    mr = fm('TaiwanStockMonthRevenue', code, '2022-10-01')
    dv = fm('TaiwanStockDividend', code, '2014-01-01')
    NI, REV, GP, EPS = (series(inc, t) for t in ('IncomeAfterTaxes', 'Revenue', 'GrossProfit', 'EPS'))
    TA, CA, CL, NCL, SH = (series(bsr, t) for t in ('TotalAssets', 'CurrentAssets', 'CurrentLiabilities', 'NoncurrentLiabilities', 'OrdinaryShare'))
    CFO = series(cfr, 'CashFlowsFromOperatingActivities')
    ks = qkeys(NI)
    # ---- Piotroski F-score（季資料轉近四季） ----
    if len(ks) >= 8:
        e = len(ks) - 1; d0, d4, d8 = ks[e], ks[e - 4], ks[e - 8] if e >= 8 else None
        ni0, ni1 = ttm(NI, e, ks), ttm(NI, e - 4, ks)
        rv0, rv1 = ttm(REV, e, ks), ttm(REV, e - 4, ks)
        gp0, gp1 = ttm(GP, e, ks), ttm(GP, e - 4, ks)
        ta_b0, ta_b1 = TA.get(d4), TA.get(d8) if d8 else None
        cfo0 = cfo_ttm(CFO, d0)
        roa0 = ni0 / ta_b0 if ni0 is not None and ta_b0 else None
        roa1 = ni1 / ta_b1 if ni1 is not None and ta_b1 else None
        lev = lambda d: NCL[d] / TA[d] if d in NCL and TA.get(d) else None
        crr = lambda d: CA[d] / CL[d] if d in CA and CL.get(d) else None
        items = {
            'ROA>0': None if roa0 is None else roa0 > 0,
            '營業現金流>0': None if cfo0 is None else cfo0 > 0,
            'ROA 比去年高': None if None in (roa0, roa1) else roa0 > roa1,
            '現金流>淨利（應計品質）': None if None in (cfo0, ni0) else cfo0 > ni0,
            '長期負債比下降': None if None in (lev(d0), lev(d4)) else lev(d0) <= lev(d4),
            '流動比率上升': None if None in (crr(d0), crr(d4)) else crr(d0) > crr(d4),
            '沒有增發股本': None if d0 not in SH or d4 not in SH else SH[d0] <= SH[d4] * 1.001,
            '毛利率上升': None if None in (gp0, gp1, rv0, rv1) or not rv0 or not rv1 else gp0 / rv0 > gp1 / rv1,
            '資產周轉率上升': None if None in (rv0, rv1, ta_b0, ta_b1) else rv0 / ta_b0 > rv1 / ta_b1,
        }
        res['f_items'] = items; res['f_score'] = sum(1 for v in items.values() if v); res['f_known'] = sum(1 for v in items.values() if v is not None)
        res['f_asof'] = d0
        if ni0 is not None and ta_b0: res['roa_ttm'] = round(ni0 / ta_b0 * 100, 1)
    # ---- 月營收驚喜 ----
    m = {(r['revenue_year'], r['revenue_month']): r['revenue'] for r in mr}
    if m:
        keys = sorted(m.keys())
        yoy = []
        for (y, mo) in keys:
            p = m.get((y - 1, mo))
            if p: yoy.append(((y, mo), m[(y, mo)] / p - 1))
        if len(yoy) >= 13:
            last = yoy[-1][1]; hist = [v for _, v in yoy[-13:-1]]
            sd = st.pstdev(hist)
            res['rev_last'] = f'{yoy[-1][0][0]}-{yoy[-1][0][1]:02d}'
            res['rev_yoy'] = round(last * 100, 1)
            res['rev_sue'] = round((last - st.mean(hist)) / sd, 2) if sd > 0 else None
        vals = [m[k] for k in keys]
        if len(vals) >= 12:
            res['rev_3_12'] = round(st.mean(vals[-3:]) / st.mean(vals[-12:]), 3)
            res['rev_12m_high'] = vals[-1] >= max(vals[-12:])
    # ---- Graham 十年：盈餘、配息、成長 ----
    yrs = {}
    for d, v in EPS.items():
        yrs.setdefault(int(d[:4]), []).append(v)
    full = {y: sum(v) for y, v in yrs.items() if len(v) == 4}
    fy = sorted(full)[-10:]
    if fy:
        res['eps_years'] = {y: round(full[y], 2) for y in fy}
        res['g_all_pos'] = all(full[y] > 0 for y in fy)
        if len(fy) >= 6:
            a, b = st.mean(full[y] for y in fy[:3]), st.mean(full[y] for y in fy[-3:])
            res['g_eps_growth'] = round((b / a - 1) * 100, 1) if a > 0 else None
        res['eps3_avg'] = round(st.mean(full[y] for y in fy[-3:]), 2)
    paid = sorted({int(r['CashExDividendTradingDate'][:4]) for r in dv if r.get('CashExDividendTradingDate') and (r.get('CashEarningsDistribution') or 0) + (r.get('CashStatutorySurplus') or 0) > 0})
    if paid:
        this = dt.date.today().year
        res['div_years_10'] = sum(1 for y in range(this - 10, this) if y in paid)
    return res


# ---------- 報告 ----------
def fmt(v, d=1):
    return '—' if v is None else (f'{v:.{d}f}' if isinstance(v, float) else str(v))


def pe3(o, f):
    e = f.get('eps3_avg')
    if e is not None and e <= 0: return '近 3 年平均虧損'
    return fmt(o['close'] / e) if e and o.get('close') else '—'


def z_exclude(o, f):
    # Z'' 危險區不單獨排除：零售、電信、航空等負營運資金或高槓桿的產業會被 Z'' 誤判。
    # 危險區＋（F-score ≤4 或 近四季虧損）才排除；危險區但 F-score 高，標「Z 失真」。
    if o.get('z2_zone') != '危險': return None
    fs = f.get('f_score'); roa = f.get('roa_ttm')
    if (fs is not None and fs <= 4) or (roa is not None and roa <= 0) or (o.get('roe_ann') or 0) <= 0: return '排除'
    if fs is None: return '待第二層'
    return 'Z 失真'


def peak(o):
    return '⚠ 可能是循環高峰' if (o.get('rev_yoy') or 0) > 100 or (o.get('rev_cum_yoy') or 0) > 80 else ''


def main():
    args = [a for a in sys.argv[1:]]
    if '--fetch' in args or '--fetch-inst' in args:
        fetch('--fetch-inst' in args); return
    top = int(args[args.index('--top') + 1]) if '--top' in args else 15
    outdir = args[args.index('--out') + 1] if '--out' in args else os.path.join(C, 'report')
    deep = '--no-deep' not in args
    watch = [a for a in args if a.isdigit() and len(a) == 4] or WATCH_DEFAULT
    os.makedirs(outdir, exist_ok=True)
    L1, days, pool_n = layer1()
    mf = sorted([o for o in L1.values() if o.get('mf_rank')], key=lambda o: o['mf_rank'])
    gr = sorted([o for o in L1.values() if o['graham1_n'] == 5 and o.get('z2_zone') == '安全'], key=lambda o: o['pe'] or 99)
    deep_list = list(dict.fromkeys(watch + [o['code'] for o in mf[:top]] + [o['code'] for o in gr[:10]]))
    L2 = {}
    if deep:
        for c in deep_list:
            try: L2[c] = layer2(c)
            except Exception as e: L2[c] = {'err': str(e)}; print(c, '第二層失敗', e)
            if 'level is free' in str(L2[c].get('err', '')) or 'limit' in str(L2[c].get('err', '')).lower(): break
    asof = (days[0] if days else '?')
    seasons = sorted({o['season'] for o in L1.values()})
    json.dump({'asof': asof, 'layer1': L1, 'layer2': L2}, open(os.path.join(outdir, 'fund-screen.json'), 'w'), ensure_ascii=False, indent=1)

    zc = {k: sum(1 for o in L1.values() if o.get('z2_zone') == k) for k in ('安全', '灰色', '危險')}
    W = []
    w = W.append
    w(f'# 財務體質選股篩（{dt.date.today().isoformat()}）\n')
    w(f'> 只做研究，不是買賣建議，不下單，不保證獲利。財報季別：{"、".join(seasons)}（最新一季累計，年化＝×4/季）；法人資料最新到 {asof}，共 {len(days)} 個交易日。')
    w(f'> 全市場一般產業（不含金融保險）{len(L1)} 家；神奇公式排名池 {pool_n} 家（市值≥50 億、當日成交值≥3000 萬、排除金融與油電燃氣）。\n')
    w(f'> {PROXY_NOTE}\n')
    w('## 一、Altman Z\'\'（財務危機濾網）\n')
    w(f'全市場分布：安全 {zc["安全"]}、灰色 {zc["灰色"]}、危險 {zc["危險"]} 家。用法：**危險區＋（F-score ≤4 或虧損）才排除**。Z\'\' 會誤判零售、電信、航空這類負營運資金或高槓桿的產業（例：統一 7-11 的營運資金本來就是負的），所以不單獨用。\n')
    w('## 二、神奇公式前 20（盈餘殖利率＋資本報酬率綜合排名）\n')
    w('| 排名 | 代號 | 名稱 | 收盤 | 市值(億) | EY% | ROC% | Z\'\' | 本益比 | 月營收年增% | 3 年平均 EPS 本益比 | F-score | 高峰警示 |')
    w('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for o in mf[:20]:
        f = L2.get(o['code'], {})
        w(f"| {o['mf_rank']} | {o['code']} | {o['name']} | {fmt(o['close'])} | {fmt(o['mcap_e'])} | {fmt(o['ey']*100)} | {fmt(o['roc']*100)} | {fmt(o.get('z2'),2)} | {fmt(o['pe'])} | {fmt(o.get('rev_yoy'))} | {pe3(o, f)} | {f.get('f_score','—')}/{f.get('f_known','—')} | {peak(o)} |")
    w('\n> 高峰警示：月營收年增>100% 或累計年增>80%。景氣循環股在獲利高峰時本益比最低，用當期盈餘排名會選到高峰（神奇公式與低本益比法最常見的失效）。這時改看「3 年平均 EPS 本益比」（Graham 的做法）。')
    w('\n## 三、Graham 防禦型（第一層 5 條全過＋Z\'\' 安全）\n')
    w('第一層 5 條：年化營收≥100 億、流動比率≥2、非流動負債≤營運資金、本益比≤15、本益比×淨值比≤22.5。十年盈餘全正、十年配息、十年 EPS 成長≥33% 在第二層。\n')
    w('| 代號 | 名稱 | 收盤 | 本益比 | 淨值比 | 殖利率% | Graham Number | 股價離 GN% | 3 年平均 EPS 本益比 | 十年盈餘全正 | 近十年配息年數 | EPS 成長% | F-score | 高峰警示 |')
    w('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for o in gr[:20]:
        f = L2.get(o['code'], {})
        w(f"| {o['code']} | {o['name']} | {fmt(o['close'])} | {fmt(o['pe'])} | {fmt(o['pb'])} | {fmt(o['dy'])} | {fmt(o.get('graham_no'))} | {fmt(o.get('graham_gap'))} | {pe3(o, f)} | {'是' if f.get('g_all_pos') else '否' if 'g_all_pos' in f else '—'} | {f.get('div_years_10','—')} | {fmt(f.get('g_eps_growth'))} | {f.get('f_score','—')}/{f.get('f_known','—')} | {peak(o)} |")
    w(f'\n（第一層全過共 {len(gr)} 家，表上只列前 20，依本益比排。）\n')
    w('## 四、三大法人連買（短線加分項，不是單獨訊號）\n')
    inst_rows = sorted([o for o in L1.values() if (o.get('it_streak') or 0) >= 3 and (o.get('it10_pct') or 0) >= 0.1 and (o.get('tv_m') or 0) >= 30], key=lambda o: -(o.get('it10_pct') or 0))
    w('條件：投信連買≥3 天、10 日投信買超≥發行股數 0.1%、當日成交值≥3000 萬。\n')
    w('| 代號 | 名稱 | 收盤 | 投信連買天 | 外資連買天 | 同步連買天 | 10 日投信占股本% | 10 日外資占股本% | Z\'\' |')
    w('|---|---|---|---|---|---|---|---|---|')
    for o in inst_rows[:25]:
        w(f"| {o['code']} | {o['name']} | {fmt(o['close'])} | {o['it_streak']} | {o['f_streak']} | {o['both_streak']} | {fmt(o['it10_pct'],3)} | {fmt(o['f10_pct'],3)} | {fmt(o.get('z2'),2)} |")
    w('\n## 五、觀察名單逐檔（第一層＋第二層）\n')
    w('| 代號 | 名稱 | Z\'\'（區） | 神奇公式名次 | Graham 5 條 | F-score | 營收驚喜 SUE | 近 3 月/12 月營收 | 年化 ROE% | 投信/外資連買 | 一句話 |')
    w('|---|---|---|---|---|---|---|---|---|---|---|')
    for c in watch:
        o = L1.get(c)
        f = L2.get(c, {})
        if not o:
            w(f'| {c} | — | 金融股或查無財報 | — | — | {f.get("f_score","—")}/{f.get("f_known","—")} | {fmt(f.get("rev_sue"),2)} | {fmt(f.get("rev_3_12"),2)} | — | — | 第一層不適用 |'); continue
        notes = []
        zx = z_exclude(o, f)
        if zx == '排除': notes.append('Z\'\' 危險＋體質弱或虧損，排除')
        elif zx == 'Z 失真': notes.append('Z\'\' 偏低是產業結構（負營運資金或高槓桿），F-score 不差，不排除')
        if (f.get('f_score') or 0) >= 7: notes.append('F-score 強')
        elif f.get('f_score') is not None and f['f_score'] <= 3: notes.append('F-score 弱，體質轉差')
        if f.get('rev_sue') is not None and f['rev_sue'] >= 1.5: notes.append('月營收明顯優於自己常態')
        if f.get('rev_sue') is not None and f['rev_sue'] <= -1.5: notes.append('月營收明顯差於常態')
        if o.get('mf_rank') and o['mf_rank'] <= 50: notes.append('便宜又會賺（神奇公式前 50）')
        if peak(o): notes.append('營收暴增，留意循環高峰')
        w(f"| {c} | {o['name']} | {fmt(o.get('z2'),2)}（{o.get('z2_zone','—')}） | {o.get('mf_rank','池外')} | {o['graham1_n']}/5 | {f.get('f_score','—')}/{f.get('f_known','—')} | {fmt(f.get('rev_sue'),2)} | {fmt(f.get('rev_3_12'),2)} | {fmt(o.get('roe_ann'))} | {o.get('it_streak','—')}/{o.get('f_streak','—')} | {'；'.join(notes) or '沒有特別訊號'} |")
    w('\n### F-score 九項明細（觀察名單）\n')
    for c in watch:
        f = L2.get(c, {})
        if 'f_items' in f:
            w(f"- **{c} {L1.get(c, {}).get('name', '')}**（{f['f_asof']}，{f['f_score']}/{f['f_known']}）：" + '、'.join(f"{'✓' if v else '✗' if v is False else '？'}{k}" for k, v in f['f_items'].items()))
        elif f.get('err'): w(f'- {c}：第二層抓不到（{f["err"]}）')
    errs = [c for c, f in L2.items() if f.get('err')]
    w(f'\n## 六、這份報告沒做到的（照實寫）\n')
    w('- 全市場財報只有最新一季，所以**沒有做全市場歷史回測**；第二層的十年資料只抓了候選，有倖存者偏差。')
    w('- 神奇公式用代理變數（見上方），排名和用完整財報算的會不同。')
    w('- 法人連買只看 10 個交易日；分點、主力、八大行庫查不到。')
    if errs: w(f'- 第二層抓失敗：{", ".join(errs)}（FinMind 免費額度或資料缺）。')
    open(os.path.join(outdir, 'fund-screen.md'), 'w').write('\n'.join(W) + '\n')
    print('寫好', os.path.join(outdir, 'fund-screen.md'))


if __name__ == '__main__':
    main()
