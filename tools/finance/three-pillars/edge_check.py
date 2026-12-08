"""數學閘：讀 dtlab 回放結果（或任何 {策略: {n, win, avgR, payoff}}），每個策略給「期望值、凱利、允許的演練單位」。
規則（共通原則 v7 第 23 條）：
  - 期望值 ≤ 0 或樣本 < 100 筆 → 凱利＝0，只准用「演練單位」每筆 0.1%（切 1,000 份），且不得進正式帳戶。
  - 期望值 > 0 且樣本 ≥ 100 → 上限＝min(帳戶規則, 半凱利（用 95% 下緣期望值算）)。
python3 -I edge_check.py <dtlab.json> [--md]
"""
import sys, json, math

def kelly_from_stats(win, payoff):
    """二元近似：f* = p − (1−p)/b（b＝平均贏／平均輸）。只當上限參考，真實分布用 math_sim.py 的 log 成長法。"""
    if not (payoff and payoff > 0): return 0.0
    p = win / 100 if win > 1 else win
    return max(0.0, p - (1 - p) / payoff)

def p_streak(q, n, k):
    st = [0.0] * k; st[0] = 1.0; hit = 0.0
    for _ in range(n):
        new = [0.0] * k; new[0] = sum(st) * (1 - q)
        for i in range(1, k): new[i] = st[i - 1] * q
        hit += st[-1] * q; st = new
    return hit

def gate(row, account_cap=0.005):
    n, avgR, win, payoff = row.get('n', 0), row.get('avgR'), row.get('win'), row.get('payoff')
    k = kelly_from_stats(win or 0, payoff or 0) if avgR and avgR > 0 else 0.0
    ok = bool(avgR and avgR > 0 and n >= 100)
    cap = min(account_cap, k / 2) if ok else 0.001
    q = 1 - (win / 100 if win and win > 1 else (win or 0))
    return dict(筆數=n, 平均R=avgR, 勝率=win, 賺賠比=payoff, 凱利=round(k * 100, 2),
                判定='可用正式風險' if ok else ('期望值≤0：只准演練單位' if not (avgR and avgR > 0) else '樣本未滿100筆：只准演練單位'),
                每筆風險上限pct=round(cap * 100, 2), 百筆內連虧10筆機率pct=round(p_streak(q, 100, 10) * 100, 1) if q < 1 else None)

def main():
    d = json.load(open(sys.argv[1], encoding='utf-8'))
    block = d.get('全期', d)
    rows = {}
    for name, v in block.items():
        if name == 'random' or not isinstance(v, dict): continue
        row = v.get('all', v)
        if isinstance(row, dict) and 'n' in row: rows[name] = gate(row)
    if '--md' in sys.argv:
        print('## 數學閘（期望值／凱利／演練單位，共通原則第 23 條）\n')
        print('| 策略 | 筆數 | 平均R | 勝率% | 賺賠比 | 凱利% | 判定 | 每筆風險上限% | 百筆內連虧10筆機率% |')
        print('|---|---|---|---|---|---|---|---|---|')
        for k, r in rows.items():
            print(f"| {k} | {r['筆數']} | {r['平均R']} | {r['勝率']} | {r['賺賠比']} | {r['凱利']} | {r['判定']} | {r['每筆風險上限pct']} | {r['百筆內連虧10筆機率pct']} |")
        print('\n凱利≤0 的策略下多少都是負成長；演練單位 0.1%＝連錯十次只虧約 1%，用來累積樣本與練紀律，不用來賺錢。')
    else:
        print(json.dumps(rows, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
