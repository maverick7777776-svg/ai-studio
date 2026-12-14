import { checkTrail } from './council.js';
export const zones = {
  '1F': '晨港接待',
  E: '東廊拆解室',
  '4F': '晶片實驗室',
  B1: '物流驗收',
  B2: '水電機房',
  RF: '屋頂換熱站',
  '3F': '金融辦公室',
  '2F': '議事廳',
  '6F': '協作席',
  '5F': '聲畫工坊',
  '7F': '動作訓練',
  '9F': '餐飲休息',
  '8F': '指揮書房'
};
export const specs = [
  ['E', '機櫃功率', '單元數', '每單元 W', 'kW', '數量 × 單元耗電 ÷ 1000', (a, b) => (a * b) / 1000],
  ['4F', '可用晶粒', '投入顆數', '良率 %', '顆', '投入 × 良率，取整數', (a, b) => Math.floor((a * b) / 100)],
  [
    '4F',
    '通孔良率',
    '通孔數',
    '單孔通過率 %',
    '%',
    '假設獨立，單孔通過率的孔數次方',
    (a, b) => 100 * (b / 100) ** a
  ],
  ['4F', '堆疊厚度', '層數', '每層含接合厚度 μm', 'mm', '層數 × 厚度 ÷ 1000', (a, b) => (a * b) / 1000],
  ['4F', '封裝交期', '待加工件數', '每日產能', '日', '待加工 ÷ 產能，無條件進位', (a, b) => Math.ceil(a / b)],
  [
    'B1',
    '載板採購量',
    '合格需求',
    '驗收率 %',
    '片',
    '需求 ÷ 驗收率，無條件進位',
    (a, b) => Math.ceil((100 * a) / b)
  ],
  ['E', '總頻寬', '鏈路數', '每條 Gb/s', 'GB/s', '鏈路 × 速率 ÷ 8，未扣協議開銷', (a, b) => (a * b) / 8],
  ['4F', '每瓦吞吐', '每秒件數', '功耗 W', '件/J', '吞吐 ÷ 功耗', (a, b) => a / b],
  ['B2', '水側帶熱', '水流量 L/s', '溫差 °C', 'kW', '4.18 × 水流量 × 溫差，水 1 kg/L', (a, b) => 4.18 * a * b],
  ['RF', '排熱餘裕', '能力 kW', '熱負載 kW', 'kW', '能力 − 負載，負值為不足', (a, b) => a - b],
  ['B2', '轉換損耗', '輸入 kW', '效率 %', 'kW', '輸入 × (1 − 效率)', (a, b) => (a * (100 - b)) / 100],
  ['B2', '供電缺口', '需求 kW', '可用 kW', 'kW', '需求減供給，最低為零', (a, b) => Math.max(0, a - b)],
  ['B1', '完工比例', '調試完成數', '交付目標', '%', '完成 ÷ 目標 × 100', (a, b) => (100 * a) / b],
  ['E', '開機時間', '管理晶片啟動秒數', '系統初始化秒數', '秒', '兩階段依序耗時相加', (a, b) => a + b]
];
export const flowNames = ['資料', '電', '熱', '錢'];
export function match(e, f) {
  return !f || (f === '錢' ? !!e.research.moneyFlow : e.research.flow.split('＋').includes(f));
}
export const query = (episodes, q = '', f = '') =>
  episodes.filter(
    (x) =>
      match(x, f) &&
      q
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((s) =>
          [x.title, x.guide.name, String(x.ep).padStart(2, '0'), ...Object.values(x.research), specs[x.ep - 1][1]]
            .join(' ')
            .toLowerCase()
            .includes(s)
        )
  );
export const sites = [
  [
    'RF',
    '屋頂發電',
    12,
    '發電量',
    ['額定功率 kW', '時數 h', '平均出力 %'],
    '容量 × 時間 × 出力率',
    'EIA 發電量與容量',
    'https://www.eia.gov/tools/FAQs/faq.php?id=101&t=3'
  ],
  [
    'B2',
    '輸配電室',
    11,
    '送達電量',
    ['輸送上限 kW', '線損 %', '機房負載 kW'],
    '先限制輸送量，再扣除損失',
    'EIA 輸配損失',
    'https://www.eia.gov/tools/glossary/index.php?id=t'
  ],
  [
    'B2',
    '機房旁儲能間',
    1,
    '儲能補給',
    ['期初存量 kWh', '放電上限 kW', '放電效率 %'],
    '缺口、功率上限乘時間、存量扣損後取最小',
    'EIA 儲能容量與功率',
    'https://www.eia.gov/energyexplained/electricity/energy-storage-for-electricity-generation.php'
  ],
  [
    'E',
    '燃料電池備援',
    1,
    '燃料電池補給',
    ['低熱值燃料能量 kWh', '淨電效率 %', '輸出上限 kW'],
    '燃料能量 × 淨電效率，受功率與缺口限制',
    '美國能源部 燃料電池效率',
    'https://www.energy.gov/cmei/fuels/doe-technical-targets-fuel-cell-systems-stationary-combined-heat-and-power-applications'
  ]
];
function check(ok, msg = '資料格式不符') {
  if (!ok) throw Error(msg);
}
export function calc(ep, a, b) {
  const s = specs[ep - 1];
  check(
    Number.isInteger(ep) &&
      s &&
      [a, b].every((v) => Number.isFinite(v) && v > 0 && v <= 1e8) &&
      (!s[3].includes('%') || b <= 100) &&
      (![1, 2, 3, 4, 5, 6, 7, 13].includes(ep) || Number.isInteger(a)) &&
      (ep !== 13 || (Number.isInteger(b) && a <= b)),
    '請檢查正數、件數、百分比與目標'
  );
  const value = s[6](a, b);
  check(Number.isFinite(value));
  return { ep, a, b, value, metric: s[1], unit: s[4], formula: s[5] };
}
export function simulate(rows) {
  check(Array.isArray(rows) && rows.length <= 4);
  const out = [];
  rows.forEach((row, i) => {
    const [, name, ep, metric, fields, formula, ref, url] = sites[i];
    check(
      Array.isArray(row) &&
        row.length === 3 &&
        row.every((v, k) => Number.isFinite(v) && v >= 0 && v <= 1e8 && (!fields[k].includes('%') || v <= 100)),
      '請確認 ' + name + ' 各欄非負，百分比不大於 100'
    );
    const [a, b, c] = row,
      h = rows[0][1];
    check(h > 0 && h <= 8760, '時數限大於 0 至 8760');
    let result;
    if (i === 0) result = { value: (a * b * c) / 100, 平均出力_kW: (a * c) / 100 };
    if (i === 1) {
      const sent = Math.min(out[0].value, a * h),
        value = sent * (1 - b / 100);
      result = {
        value,
        輸送受限: out[0].value - sent,
        線損: sent - value,
        需求: c * h,
        餘電: Math.max(0, value - c * h),
        缺口: Math.max(0, c * h - value)
      };
    }
    if (i >= 2) {
      const storage = i === 2,
        eta = (storage ? c : b) / 100,
        limit = storage ? b : c,
        gap = out[i - 1].缺口;
      check(eta > 0, '效率必須大於零');
      const value = Math.min(gap, a * eta, h * limit),
        left = Math.max(0, a - value / eta);
      result = storage
        ? {
            value,
            期末電量: left,
            損耗: value / eta - value,
            全額支撐小時: gap && limit >= gap / h ? Math.min(h, (a * eta * h) / gap) : 0,
            缺口: gap - value
          }
        : {
            value,
            未用燃料能量: left,
            缺口: gap - value,
            覆蓋率: out[1].需求 ? 100 * (1 - (gap - value) / out[1].需求) : null
          };
    }
    out.push({ ...result, metric, ep, formula, unit: 'kWh', ref, url, energyInputs: rows.slice(0, i + 1) });
  });
  return out;
}
export function setPower(w, i, row) {
  check(i >= 0 && i <= 3 && w.power.length >= i, '請先完成上游試算');
  const next = w.power.slice(0, i).concat([row]);
  simulate(next);
  if (JSON.stringify(w.power[i]) === JSON.stringify(row)) return;
  w.previous = w.power;
  w.power = next;
}
export const day = (t) => Math.floor((t + 28800000) / 86400000);
export const date = (t) => new Date(t + 28800000).toISOString().slice(0, 16).replace('T', ' ');
export function start(last) {
  return {
    version: 2,
    rev: 0,
    last,
    zone: 'E',
    ep: 1,
    site: null,
    flow: '資料',
    company: '',
    power: [],
    previous: [],
    notes: {},
    quiz: {},
    refs: [],
    jobs: [],
    members: [],
    tools: {},
    watch: [],
    imports: [],
    settings: { quality: '自動', view: '等角', split: 30 },
    mileage: 0,
    meal: [],
    visit: [],
    runs: [],
    issues: [],
    log: [],
    filter: {},
    zoom: 1
  };
}
export function advance(w, t) {
  check(Number.isFinite(t) && t >= w.last - 2000 && t - w.last <= 31 * 86400000, '校時異常，暫停補算');
  const n = day(t - 23400000) - day(w.last - 23400000);
  if (n > 0) {
    w.mileage += 2 * n;
    w.log.unshift('06:30 虛擬晨跑 ' + n + ' 次');
  }
  for (const j of w.jobs)
    if (!j.late && j.stage !== '已覆核' && j.due < date(t).slice(0, 10)) {
      j.late = true;
      w.log.unshift('逾期 #' + j.id);
    }
  w.last = Math.max(w.last, t);
}
export function once(w, k) {
  const d = day(w.last);
  check(!w[k].includes(d), '今天已結算');
  w[k].push(d);
}
export function train(w, params) {
  const [kg, reps, tempo, form, force] = params,
    d = day(w.last);
  check(
    params.length === 5 && params.every((v) => v > 0 && v <= 100) && Number.isInteger(reps),
    '訓練數值限 1–100，組數須整數'
  );
  check(!w.runs.some((r) => r.day === d && String(r.params) === String(params)), '同日相同刺激不重複結算');
  const score =
    ((kg * reps * form * force) / 10000 / (1 + Math.abs(tempo - 3))) * (w.meal.includes(d) ? 1.15 : 1);
  w.runs.push({ params, day: d, score });
  return score;
}
export function job(w, x) {
  check(x.note && x.limit && x.due && x.owner, '請補齊假設、失敗條件、期限和主責');
  const result = x.energyInputs ? simulate(x.energyInputs).at(-1) : calc(x.ep, x.a, x.b);
  const key = JSON.stringify([result, x.flow, x.company, x.note, x.limit, x.owner, x.due]);
  check(!w.jobs.some((j) => j.key === key), '同一研究不重複派工');
  w.jobs.push({ ...x, ...result, id: w.jobs.length + 1, stage: '待討論', key });
}
export function move(j, text) {
  const dest = { 待討論: '待回派', 待回派: '待覆核', 待覆核: '已覆核' }[j.stage];
  check(dest && text.trim(), '缺少內容或已完成');
  j[{ 待討論: 'decision', 待回派: 'report', 待覆核: 'check' }[j.stage]] = text.trim();
  j.stage = dest;
}
export function validate(w) {
  check(
    w.version === 2 &&
      Object.hasOwn(zones, w.zone) &&
      Number.isInteger(w.ep) &&
      specs[w.ep - 1] &&
      Number.isFinite(w.last) &&
      Number.isInteger(w.rev) &&
      flowNames.includes(w.flow)
  );
  check(w.site === null || (Number.isInteger(w.site) && sites[w.site]));
  for (const k of Object.keys(start(0)))
    check(
      Array.isArray(start(0)[k])
        ? Array.isArray(w[k])
        : (typeof start(0)[k] === typeof w[k] && w[k] != null) || k === 'site'
    );
  simulate(w.power);
  simulate(w.previous);
  if (w.events !== undefined)
    check(
      Array.isArray(w.events) &&
        w.events.every(
          (x, i) =>
            x.id === i + 1 &&
            Number.isInteger(x.ep) &&
            specs[x.ep - 1] &&
            [1, 2].includes(x.rank) &&
            [x.when, x.note, x.source, x.limit].every((y) => typeof y === 'string' && y.length > 0) &&
            (!x.task || w.jobs[x.task - 1])
        )
    );
  if (w.training !== undefined)
    check(
      Array.isArray(w.training) &&
        w.training.every(
          (x) => [0, 1, 2].includes(x.stage) && typeof x.reason === 'string' && typeof x.ok === 'boolean'
        )
    );
  if (w.rhythm !== undefined)
    check(
      Array.isArray(w.rhythm) &&
        w.rhythm.length === 4 &&
        w.rhythm.every((x) => [0, 2, 4, 5, 7, 9, 12].includes(x))
    );
  if (w.scenario)
    check(
      ['gross', 'capital', 'shock', 'limit', 'level'].every((k) => Number.isFinite(w.scenario[k])) &&
        typeof w.scenario.summary === 'string'
    );
  if (w.art)
    check(
      typeof w.art.caption === 'string' &&
        Number.isInteger(w.art.topic) &&
        w.art.topic >= 0 &&
        w.art.topic <= w.jobs.length &&
        Number.isInteger(w.art.hue) &&
        w.art.hue >= 0 &&
        w.art.hue <= 360 &&
        Number.isInteger(w.art.wave) &&
        w.art.wave >= 0 &&
        w.art.wave <= 90
    );
  for (const [k, x] of Object.entries(w.notes)) check(+k === x.ep && calc(x.ep, x.a, x.b).value === x.value);
  for (const [i, j] of w.jobs.entries()) {
    checkTrail(j);
    const r = j.energyInputs ? simulate(j.energyInputs).at(-1) : calc(j.ep, j.a, j.b);
    check(
      j.id === i + 1 &&
        j.value === r.value &&
        j.metric === r.metric &&
        j.ep === r.ep &&
        ['待討論', '待回派', '待覆核', '已覆核'].includes(j.stage)
    );
  }
  check(
    w.members.every((a) => Array.isArray(a) && a.length === 8) &&
      w.imports.every((c) => Number.isInteger(c.ep) && specs[c.ep - 1] && /^https:\/\//.test(c.url))
  );
  check(['自動', '節能', '精緻'].includes(w.settings.quality) && Number.isFinite(w.settings.split));
  return w;
}
