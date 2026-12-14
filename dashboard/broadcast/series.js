export const sample =
  '時段,紅線負載,藍線供給\n0,18,49\n1,26,46\n2,23,37\n3,38,32\n4,40,38\n5,54,36\n6,46,43\n7,39,51\n8,50,52\n9,58,49\n10,66,56';
const decimal = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
function num(s) {
  const n = Number(s);
  if (!decimal.test(s) || !Number.isFinite(n) || Math.abs(n) > 1e12) throw Error('數值請填有限數字，絕對值上限 10¹²');
  return n;
}
const day = /^\d{4}-\d{2}-\d{2}$/;
export function parse(csv) {
  if (typeof csv !== 'string' || csv.length > 200000) throw Error('檔案超過 20 萬字元');
  const lines = csv
    .trim()
    .split(/\r?\n/)
    .map((l) =>
      l
        .trim()
        .split(/[,\t]/)
        .map((s) => s.trim())
    );
  const labels = lines.shift();
  if (labels.length !== 3 || labels.some((s) => !s || s.length > 32) || labels[1] === labels[2])
    throw Error('第一列請填時間與兩個不同的數列名稱');
  if (lines.length < 2 || lines.length > 2000) throw Error('請提供 2 到 2000 列資料');
  const dated = day.test(lines[0][0]);
  let prev = -Infinity;
  const rows = lines.map((v, i) => {
    if (v.length !== 3) throw Error('第 ' + (i + 2) + ' 列必須有三欄');
    const [t, r, b] = v,
      x = dated ? Date.parse(t) : num(t);
    if (dated && (!day.test(t) || !Number.isFinite(x) || new Date(x).toISOString().slice(0, 10) !== t))
      throw Error('日期請用有效的 YYYY-MM-DD');
    if (x <= prev) throw Error('時間必須遞增且不可重複');
    prev = x;
    return { x, r: num(r), b: num(b) };
  });
  const first = rows[0].x,
    span = rows.at(-1).x - first;
  for (const p of rows) p.u = (p.x - first) / span;
  const events = [];
  let last;
  for (const [idx, p] of rows.entries()) {
    const d = p.r - p.b;
    if (!d) continue;
    if (last && Math.sign(d) !== Math.sign(last.r - last.b)) {
      const before = rows[idx - 1];
      const a = before.r - before.b;
      const f = a / (a - d);
      events.push({
        u: before.u + (p.u - before.u) * f,
        value: before.r + (p.r - before.r) * f,
        leader: d > 0 ? 1 : 2
      });
    }
    last = p;
  }
  return { rows, labels, events, first, span, dated };
}
export function readAt(s, u) {
  if (!Number.isFinite(u) || u < 0 || u > 1) throw Error('游標位置超界');
  const event = s.events.find((e) => Math.abs(e.u - u) < 1e-12);
  let lo = 0,
    hi = s.rows.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (s.rows[mid].u <= u) lo = mid;
    else hi = mid;
  }
  const a = s.rows[lo],
    b = s.rows[hi],
    f = (u - a.u) / (b.u - a.u);
  const r = event?.value ?? a.r + f * (b.r - a.r),
    blue = event?.value ?? a.b + f * (b.b - a.b);
  const x = s.first + u * s.span;
  const time = s.dated
    ? new Date(Math.round(x)).toISOString().slice(0, 16).replace('T', ' ')
    : String(+x.toPrecision(10));
  return { r, b: blue, time, event, lead: r === blue ? 0 : r > blue ? 1 : 2 };
}
export const nextEvent = (s, u, end) => s.events.find((e) => e.u > u + 1e-12 && e.u <= end);
