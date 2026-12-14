import { agenda, lessons, review, stress } from './brief.js';
import { log, reminders, routeJob, govern, convene, seats, step, finish } from './council.js';
import {
  zones,
  specs,
  sites,
  flowNames,
  query,
  match,
  calc,
  simulate,
  setPower,
  job,
  advance,
  train,
  once,
  start,
  date,
  day
} from './model.js';
import { openDB, read, save, clock, hostTime, pack, unpack } from './store.js';
import { residents } from '../yuyu-office/astra/residents.js';
import { esc } from '../yuyu-office/astra/research.js';
import { visual, layout } from './scene.js';
const $ = (id) => document.getElementById(id),
  val = (id) => $(id).value.trim(),
  num = (i) => String(i).padStart(2, '0'),
  fmt = (v) =>
    v === null ? '不適用' : Number(v.toPrecision(7)).toLocaleString('zh-TW', { maximumSignificantDigits: 7 });
const btn = (id, t, cls = '') => '<button id="' + id + '" class="' + cls + '">' + esc(t) + '</button>';
const opt = (k, x, t, on = false) =>
  '<button data-' + k + '="' + esc(x) + '" class="' + (on ? 'on' : '') + '">' + esc(t) + '</button>';
const link = (url, t) => '<a class="action" href="' + esc(url) + '">' + esc(t) + ' ↗</a>';
const row = (s) => '<div class="row">' + s + '</div>',
  grid = (s) => '<div class="grid">' + s + '</div>',
  field = (id, t, v = '', type = 'text') =>
    '<label>' +
    esc(t) +
    '<input maxlength="200" id="' +
    id +
    '" type="' +
    type +
    '" value="' +
    esc(v) +
    '"></label>';
const sel = (id, t, arr, k) =>
  '<label>' +
  esc(t) +
  '<select id="' +
  id +
  '">' +
  arr
    .map(
      (x) => '<option ' + (k === x[0] ? 'selected' : '') + ' value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'
    )
    .join('') +
  '</select></label>';
const zbtn = (z) => opt('zone', z, z + '　' + zones[z], z === w.zone),
  goEp = (i) => opt('ep', i, num(i) + ' ' + eps[i - 1].title);
const modal = (t, s) => {
  drawer.innerHTML =
    '<div class="top"><h2>' +
    esc(t) +
    '</h2>' +
    btn('close', '關閉') +
    '</div>' +
    s +
    '<p class="warn" id="warning"></p>';
  if (!drawer.open) drawer.showModal();
  drawer.scrollTop = 0;
};
const drawer = $('drawer'),
  inside = $('inside');
let w,
  db,
  data,
  eps,
  scene,
  timer,
  companies,
  books,
  busy = false,
  toast,
  ctx,
  film,
  restore;
const people = () => residents.concat(w.members);
const ep = () => eps[w.ep - 1],
  recent = () => w.jobs.filter((j) => j.stage !== '已覆核');
const fetchJSON = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw Error('無法載入 ' + url);
  return r.json();
};
const sensitive = (t) =>
  /password\s*[:=]|api[_-]?key\s*[:=]|bearer\s+|私鑰|銀行帳號|身分證|[\w.-]+@[\w.-]+\.\w+/i.test(t);
function notice(s) {
  clearTimeout(toast);
  if (drawer.open && $('warning')) $('warning').textContent = s;
  $('notice').textContent = s;
  toast = setTimeout(() => ($('notice').textContent = ''), 3500);
}
function tone() {
  if (!w.settings.sound || ctx?.state !== 'running') return;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = 558;
  g.gain.setValueAtTime(w.settings.vol ?? 0.04, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.15);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.16);
}
function download(name, str, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(str instanceof Blob ? str : new Blob([str], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function change(fn, msg = '已保存', draw = true) {
  if (busy) throw Error('存檔中，請稍候');
  busy = true;
  try {
    const v = structuredClone(w);
    advance(v, timer.read(performance.now()));
    fn(v);
    if (sensitive(JSON.stringify(v))) throw Error('疑似敏感資訊，請移除');
    w = await save(db, v);
    if (draw) {
      drawer.close();
      paint();
      inside.scrollTop = 0;
      window.scrollTo(0, 0);
    }
    if (msg) {
      notice(msg + ' · v' + w.rev);
      tone();
    }
  } finally {
    busy = false;
  }
}
const cite = (v, text) => {
  if (!v.refs.some((r) => r.text === text && r.ep === v.ep)) v.refs.push({ text, ep: v.ep });
};
function setEp(v, i) {
  v.ep = i;
  v.site = null;
  v.zone = specs[i - 1][0];
  if (!match(eps[i - 1], v.flow)) v.flow = eps[i - 1].research.flow.split('＋')[0];
}
function setZone(v, z) {
  v.zone = z;
  v.site = null;
  const i = specs.findIndex((s) => s[0] === z);
  if (i >= 0 && specs[v.ep - 1][0] !== z) setEp(v, i + 1);
}
function navigation(k = w.zoom) {
  const z = w.zone,
    items = layout(z);
  const body = [
    grid(Object.keys(zones).map(zbtn).join('')),
    grid(
      eps
        .filter((x) => specs[x.ep - 1][0] === z)
        .map((x) => goEp(x.ep))
        .join('') || [...new Set(['2F', '3F', '6F', '8F', specs[w.ep - 1][0]])].map(zbtn).join('')
    ),
    '<svg viewBox="-3 -2.2 6 4.4" width="100%" style="max-height:270px;background:#091728">' +
      items
        .map(
          ([x, y, b, d]) =>
            '<rect x="' +
            (x - b / 2) +
            '" y="' +
            (y - d / 2) +
            '" width="' +
            b +
            '" height="' +
            d +
            '" fill="#16495a" stroke="#6ddbd7" stroke-width=".04"/>'
        )
        .join('') +
      '</svg>' +
      row(goEp(w.ep) + btn('findHere', '查集')),
    row([specs[w.ep - 1][0], '3F', '2F', '6F', '8F'].map(zbtn).join(' → ')) +
      '<p>試算、引用、決議、回派、覆核</p>' +
      jobs()
  ][k - 1];
  modal(
    '動線 · ' + z + ' ' + zones[z],
    row(['全館', '分區', '平面', '交接'].map((t, i) => opt('zoom', i + 1, t, k === i + 1)).join('')) +
      body +
      row(opt('retain', k, '記住層級'))
  );
}
function search(f = '') {
  modal(
    '第一季 · 查 14 集',
    field('q', '標題、零件、瓶頸或操作員', w.filter.q) +
      row(['', ...flowNames].map((t) => opt('f', t, t || '全部', t === f)).join('')) +
      '<p id="count"></p><div id="hits" class="grid"></div>' +
      row(opt('keepq', f, '保存查詢'))
  );
  function render() {
    const x = query(eps, val('q'), f);
    $('count').innerText = x.length + ' 集 · ' + new Set(x.map((a) => specs[a.ep - 1][0])).size + ' 區';
    $('hits').innerHTML = x.map((y) => goEp(y.ep)).join('');
  }
  $('q').oninput = render;
  render();
}
function flowText() {
  const n = w.notes,
    f = w.flow,
    a = query(eps, '', f);
  const s = {
    資料: n[7] ? '07 總頻寬 ' + fmt(n[7].value) + ' GB/s，不與良率相加' : '待第 07 集試算',
    電:
      n[1] && n[11] && n[12]
        ? '同一機櫃假設，01 運算＋11 損耗−12 可用容量差 ' +
          fmt(n[1].value + n[11].value - n[12].b) +
          ' kW，正值表示不足'
        : '待第 01、11、12 集',
    熱:
      n[9] && n[10] && n[1]
        ? '運算全轉熱時，水側和屋頂較小能力扣除運算後餘裕 ' +
          fmt(Math.min(n[9].value, n[10].a) - n[1].value) +
          ' kW'
        : '待第 01、09、10 集',
    錢:
      '成本線索 · ' +
      ep().research.moneyFlow +
      '，已連結公司 ' +
      new Set(w.jobs.map((j) => j.company).filter(Boolean)).size +
      ' 家，未推估金額'
  }[f];
  return f + '流 · ' + a.filter((t) => n[t.ep]).length + '/' + a.length + ' 集已試算。' + s;
}
function bench() {
  const x = ep(),
    s = specs[w.ep - 1],
    r = w.notes[w.ep],
    a = x.research;
  return (
    '<em>第一季　/　' +
    num(w.ep) +
    '　·　' +
    esc(x.guide.name) +
    '</em><h1>' +
    esc(x.title) +
    '</h1><p>' +
    esc(a.parts) +
    '</p><strong>瓶頸　' +
    esc(a.bottleneck) +
    '</strong>' +
    row(flowNames.map((t) => opt('flow', t, t + '流', t === w.flow)).join('')) +
    '<section class="accent"><h3>' +
    s[1] +
    ' · 情境試算</h3><small>' +
    s[5] +
    '</small><div class="pair">' +
    field('a', s[2], r?.a, 'number') +
    field('b', s[3], r?.b, 'number') +
    '</div>' +
    row(btn('compute', '計算並保存', 'go') + btn('story', '逐層拆解')) +
    (r
      ? '<h2 class="sum">' +
        fmt(r.value) +
        ' ' +
        s[4] +
        '</h2>' +
        (r.prev != null ? '較上次 ' + fmt(r.value - r.prev) + ' ' + s[4] : '') +
        row(btn('submit', '送研究與會議', 'go') + zbtn('3F'))
      : '') +
    '</section>' +
    '<label>分解距離<input type="range" id="split" value="' +
    w.settings.split +
    '"></label><p>' +
    esc(flowText()) +
    '</p>' +
    row(btn('fileFlow', '保存比較至 3F') + btn('pin', w.watch.includes('集' + w.ep) ? '取消追蹤' : '追蹤本集')) +
    grid(
      query(eps, '', w.flow)
        .map((y) => goEp(y.ep))
        .join('')
    ) +
    '<p>依原館藏研究自編，原作者數字未查證。12/14 貼文全文未取得。</p>' +
    row(data.original.sources.map((u, i) => link(u, '原作索引 ' + (i + 1))).join('') + btn('ref', '引用本集')) +
    jobs(w.ep)
  );
}
function story(i) {
  const a = ep().research;
  scene?.preview((i - 1) * 33);
  modal(
    '拆解 · ' + ep().title,
    row(['零件', '路徑', '瓶頸', '成本'].map((t, k) => opt('part', k + 1, t, k + 1 === i)).join('')) +
      '<p>' +
      esc([a.parts, a.flow, a.bottleneck, a.moneyFlow][i - 1]) +
      '</p>' +
      row(opt('keep', (i - 1) * 33, '保留拆解位置') + zbtn('3F'))
  );
}
function quiz(k) {
  if (!k)
    return modal(
      '第一季 · 快複習',
      '<p>館藏研究自編題，原貼全文待核。已答對 ' +
        Object.values(w.quiz).filter(Boolean).length +
        ' / 14</p>' +
        grid(
          eps
            .map((x) =>
              opt(
                'quiz',
                x.ep,
                num(x.ep) + ' ' + x.title + (w.quiz[x.ep] ? ' ✓' : w.quiz[x.ep] === false ? ' 再試' : '')
              )
            )
            .join('')
        )
    );
  const arr = [k, ((k + 3) % 14) + 1, ((k + 8) % 14) + 1];
  for (let i = 0; i < k % 3; i++) arr.push(arr.shift());
  modal(
    eps[k - 1].title + ' · 哪個瓶頸最直接？',
    row(arr.map((i) => opt('answer', k + '-' + i, eps[i - 1].research.bottleneck)).join('')) +
      row(goEp(k) + btn('returnQuiz', '回總表'))
  );
}
const plants = () =>
  grid(
    sites.map(([z, t], i) => opt('plant', i, (w.power[i] ? '✓ ' : '') + z + ' · ' + t, i === w.site)).join('')
  );
function refs() {
  modal('電力研究來源', field('search2', '搜尋主題、單位、來源或概念') + '<div id="refs2"></div>');
  function paintRefs() {
    $('refs2').innerHTML =
      sites
        .map((s, i) =>
          JSON.stringify(s).toLowerCase().includes(val('search2').toLowerCase())
            ? '<section><h3>' +
              s[1] +
              '</h3><p>' +
              s[5] +
              '</p>' +
              row(link(s[7], s[6]) + opt('s2', i, '存入 3F 引用') + opt('plant', i, '試算')) +
              '</section>'
            : ''
        )
        .join('') || '找不到對應來源';
  }
  $('search2').oninput = paintRefs;
  paintRefs();
}
function balance() {
  if (!w.power.length) return '';
  const a = simulate(w.power);
  return (
    '<details open><summary>跨區能量表 · ' +
    w.power[0][1] +
    ' h</summary>' +
    a
      .map(
        (r) =>
          '<p>' +
          r.metric +
          '　' +
          fmt(r.value) +
          ' kWh' +
          (r.缺口 != null ? '　缺口 ' + fmt(r.缺口) + ' kWh' : '') +
          '</p>'
      )
      .join('') +
    (a[3] && a[3].覆蓋率 !== null
      ? '<progress max="100" value="' + a[3].覆蓋率 + '"></progress><b>供應覆蓋率 ' + fmt(a[3].覆蓋率) + '%</b>'
      : '') +
    row(btn('balanceFile', '匯出能量表')) +
    '</details>'
  );
}
function power() {
  const i = w.site,
    s = sites[i],
    out = simulate(w.power),
    r = out[i],
    prev = simulate(w.previous)[i];
  return (
    '<em>第二季　/　電力研究　' +
    num(i + 1) +
    '</em><h1>' +
    ['這段時間能發多少電？', '機房實收多少？', '儲能能撐多久？', '備援後仍缺多少？'][i] +
    '</h1>' +
    plants() +
    '<p>' +
    s[5] +
    '。</p><small>自訂單時段情境，假設均勻供需，先儲能後備援。無即時讀值或控制指令。</small>' +
    (out.length < i
      ? row(opt('plant', out.length, '先完成 ' + sites[out.length][1]))
      : '<section class="accent">' +
        (i
          ? '<p>承接 ' +
            sites[i - 1][1] +
            ' · ' +
            (i === 1 ? '發電量 ' : '缺口 ') +
            fmt(i === 1 ? out[0].value : out[i - 1].缺口) +
            ' kWh</p>'
          : '') +
        '<div class="pair">' +
        s[4].map((f, k) => field('power' + k, f, w.power[i]?.[k], 'number')).join('') +
        '</div>' +
        (i === 1 && w.notes[1] ? btn('useRack', '帶入第 01 集負載 ' + fmt(w.notes[1].value) + ' kW') : '') +
        row(btn('calculatePower', '計算並保存', 'go') + (i < 3 ? opt('plant', i + 1, '下一站 →') : zbtn('3F'))) +
        (out.length > i + 1 ? '<small>上游改值會清除後續試算，保留既有工單。</small>' : '') +
        (r
          ? '<h2 class="sum">' +
            r.metric +
            '　' +
            fmt(r.value) +
            ' kWh</h2>' +
            Object.entries(r)
              .filter(([k]) => /^[^a-z]/.test(k))
              .map(
                ([k, v]) =>
                  '<p>' +
                  k +
                  '　<strong>' +
                  fmt(v) +
                  ' ' +
                  (v === null
                    ? ''
                    : k === '覆蓋率'
                      ? '%'
                      : k.includes('小時')
                        ? 'h'
                        : k.includes('_')
                          ? 'kW'
                          : 'kWh') +
                  '</strong></p>'
              )
              .join('') +
            (prev ? '<p>較前次 ' + fmt(r.value - prev.value) + ' kWh</p>' : '') +
            btn('sendPower', '將時段快照送交討論')
          : '') +
        '</section>') +
    row(btn('sources2', '搜尋研究來源') + goEp(s[2])) +
    '<small>12/14 委託主題，作者全文未核，採公開定義。</small>' +
    row(link(s[7], s[6])) +
    balance()
  );
}
const title = (j) => '研究 #' + j.id + ' · ' + j.note.slice(0, 70);
function jobs(only) {
  return w.jobs
    .filter((j) => !only || j.ep === only)
    .map(
      (j) =>
        '<section data-case="' +
        j.id +
        '"><em>#' +
        j.id +
        '　' +
        j.stage +
        (j.late ? ' · 曾逾期' : '') +
        '</em><h3>' +
        esc(j.note) +
        '</h3><strong>' +
        esc(j.metric) +
        ' ' +
        fmt(j.value) +
        ' ' +
        esc(j.unit) +
        '</strong><p>' +
        esc(j.company) +
        '　' +
        esc(j.owner) +
        ' · ' +
        esc(j.due) +
        '</p><p>失敗條件　' +
        esc(j.limit) +
        '</p>' +
        [j.decision, j.report, j.check]
          .filter(Boolean)
          .map((t) => '<p>' + esc(t) + '</p>')
          .join('') +
        '<details><summary>資料與引用</summary>' +
        esc(JSON.stringify(j.energyInputs || [j.a, j.b])) +
        '<p>' +
        esc(j.formula) +
        '</p>' +
        j.refs.map((x) => '<p>' + esc(x) + '</p>').join('') +
        '</details>' +
        (w.zone === '2F' ? cabinet(j) : '') +
        ledger(j) +
        row(
          goEp(j.ep) +
            (j.paused
              ? '已凍結'
              : j.stage === '待討論' && j.council
                ? ''
                : j.stage === '待討論'
                  ? w.zone === '2F'
                    ? opt('meet', j.id, '開原白板') + opt('advance', j.id, '記決議')
                    : zbtn('2F')
                  : j.stage === '待回派'
                    ? w.zone === '6F'
                      ? opt('advance', j.id, '回報')
                      : zbtn('6F')
                    : j.stage === '待覆核'
                      ? w.zone === '8F'
                        ? opt('advance', j.id, '覆核')
                        : zbtn('8F')
                      : '')
        ) +
        '</section>'
    )
    .join('');
}
function send() {
  const i = w.site;
  if (
    i !== null
      ? w.power[i].some((v, k) => val('power' + k) === '' || +val('power' + k) !== v)
      : +val('a') !== w.notes[w.ep].a || +val('b') !== w.notes[w.ep].b
  )
    throw Error('輸入已更改，請重新計算');
  modal(
    '提交研究 · ' + (i === null ? ep().title : sites[i][1]),
    field('note', '研究假設') +
      field('limit', '什麼情況要退回') +
      field('due', '期限', date(w.last + 86400000).slice(0, 10), 'date') +
      sel('owner', '主責', people(), ep().guide.id) +
      btn('dispatch', '送研究與白板', 'go')
  );
}
function dispatch(v) {
  const i = v.site,
    src = i === null ? data.original.sources : sites.slice(0, i + 1).map((s) => s[6] + ' ' + s[7]);
  job(v, {
    ...(i === null ? v.notes[v.ep] : { energyInputs: v.power }),
    refs: [...new Set(src.concat(v.refs.filter((x) => x.ep === v.ep).map((x) => x.text)))],
    company: i === null ? v.company : '',
    flow: v.flow,
    note: val('note'),
    limit: val('limit'),
    due: val('due'),
    owner: val('owner')
  });
  setZone(v, '2F');
}
function decision(id) {
  const j = w.jobs[id - 1],
    old = JSON.parse(localStorage.getItem('quantdesk.office.v1') || '{}').meetings?.[4];
  const text = j.stage === '待討論' ? old?.decisions?.filter((t) => t.startsWith(title(j) + ' · ')).at(-1) : '';
  modal(
    title(j),
    field('result', text ? '已帶回原白板決議' : '記錄內容', text || '') + opt('done', id, '確認保存')
  );
}
const named = (c) => data.supplierMap.namedInSource.includes(c.name.split('（')[0]);
const allCompanies = () => companies.concat(w.imports);
const criteria = () => ({ mq: val('mq'), ms: val('ms'), mf: val('mf') });
async function map() {
  companies ??= await fetchJSON('shortlist.json');
  const select = (id, t, arr) =>
    sel(
      id,
      t,
      arr.map((x) => [x, x]),
      w.filter[id]
    );
  modal(
    '供應鏈研究地圖',
    '<p class="warn">原庫只列 4 個名稱。106 家為獨立候選，分區和集數供研究，供貨關係未核。</p>' +
      field('mq', '名稱、代號、主題或集數', w.filter.mq) +
      '<div class="pair">' +
      select('ms', '分區', ['全部', '上游', '中游', '下游', '原版點名', '追蹤中', '人工待核']) +
      select('mf', '流向', ['所有流', ...flowNames]) +
      '</div>' +
      row(btn('keepMap', '保存篩選') + btn('list', '切換清單')) +
      '<small id="stats"></small><div id="company"></div><div id="boxes"></div><details><summary>登記來源待核</summary>每行填名稱,集數,上游或中游或下游,公開 HTTPS 網址<textarea id="rows"></textarea>' +
      btn('import', '檢查後加入本機') +
      '</details>'
  );
  const list = allCompanies();
  function show(c) {
    $('company').innerHTML = !c
      ? '無符合公司'
      : '<section><em>' +
        esc(c.segment + ' · ' + c.tag) +
        ' · ' +
        (named(c) ? '原庫點名，分集待核' : c.url ? '登記待核' : '補充候選') +
        '</em><h2>' +
        esc(c.name) +
        '</h2>' +
        esc(eps[c.ep - 1].research.bottleneck) +
        row(
          opt('bind', list.indexOf(c), '帶到第 ' + c.ep + ' 集') +
            opt('watch', list.indexOf(c), w.watch.includes(c.name) ? '取消追蹤' : '追蹤') +
            link(c.url || 'https://valueledger.co/supply-chain/', '查名稱來源')
        ) +
        '</section>';
  }
  function draw() {
    const { mq, ms, mf } = criteria();
    const a = list.filter(
      (c) =>
        (ms === '全部' ||
          c.segment === ms ||
          (ms === '原版點名' && named(c)) ||
          (ms === '追蹤中' && w.watch.includes(c.name)) ||
          (ms === '人工待核' && c.url)) &&
        (mf === '所有流' || match(eps[c.ep - 1], mf)) &&
        [c.name, c.tag, num(c.ep), eps[c.ep - 1].title].join(' ').toLowerCase().includes(mq.toLowerCase())
    );
    $('stats').textContent =
      a.length +
      ' 家 · ' +
      ['上游', '中游', '下游'].map((t) => t + a.filter((c) => c.segment === t).length).join(' ／ ') +
      ' · 原版點名 ' +
      a.filter(named).length;
    $('boxes').innerHTML = a
      .map(
        (c) =>
          '<button data-c="' +
          list.indexOf(c) +
          '" data-seg="' +
          esc(c.segment) +
          '">' +
          esc($('boxes').className ? c.name + ' · ' + c.tag : c.name.split('（')[0]) +
          '</button>'
      )
      .join('');
    show(a.find((c) => c.name === w.company) || a[0]);
  }
  $('boxes').onclick = (e) => {
    if (e.target.dataset.c) show(list[+e.target.dataset.c]);
  };
  $('mq').oninput = $('ms').onchange = $('mf').onchange = draw;
  $('list').onclick = () => {
    $('boxes').classList.toggle('list');
    $('boxes').style.gridTemplateColumns = $('boxes').className ? '1fr' : '';
    draw();
  };
  draw();
}
function loadStudy() {
  Promise.all([
    books ? Promise.resolve(books) : fetchJSON('../library/catalog.json'),
    window.QUANT_OPS
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const el = document.createElement('script');
          el.src = '../data/quant-ops.js';
          el.onload = ok;
          el.onerror = no;
          document.head.append(el);
        })
  ])
    .then(([b]) => {
      books = b;
      if (!$('study')) return;
      const ops = window.QUANT_OPS;
      $('study').innerHTML =
        row(btn('source', '查原文與研究') + btn('supplier', '選公司') + btn('export', '匯出證據')) +
        '<section><strong>量序公開作業紀錄</strong><p class="warn">歷史快照 ' +
        esc(ops.generated) +
        ' · 無即時行情、無下單功能</p>' +
        field('code', '代號、角色或指令', w.company.match(/（(\d+)）/)?.[1]) +
        '<div id="calls"></div></section>';
      function draw() {
        $('calls').innerHTML =
          ops.calls
            .map((c, i) =>
              JSON.stringify(c).toLowerCase().includes(val('code').toLowerCase())
                ? opt('callref', i, c.date + ' ' + c.name + ' · ' + c.cmd + ' ' + c.args + ' ＋引用')
                : ''
            )
            .filter(Boolean)
            .slice(0, 5)
            .join(' ') || '沒有可比對紀錄';
      }
      $('code').oninput = draw;
      draw();
    })
    .catch(() => {
      if ($('study')) $('study').textContent = '書目或量序未接通，請重新進入';
    });
}
function library() {
  modal(
    '圖書查找',
    field('bookq', '依標題、分類、分區或館藏編號') + '<div class="row" id="booklist"></div><div id="text"></div>'
  );
  function draw() {
    $('booklist').innerHTML =
      books.books
        .filter((b) => [b.title, b.id, b.zone, b.clsName].join(' ').includes(val('bookq')))
        .slice(0, 24)
        .map((b) => opt('book', b.id, b.zone + ' ' + b.title))
        .join('') || '未找到';
  }
  $('bookq').oninput = draw;
  draw();
}
function book(id) {
  if (!books.books.some((b) => b.id === id) || !/^\w+$/.test(id)) return;
  window.__LIBBOOK__ = (b) => {
    if (!$('text')) return;
    $('text').innerHTML =
      '<h3>' +
      esc(b.title) +
      '</h3>' +
      opt('citebook', b.id, '存入 3F 引用') +
      b.chapters
        .map(
          (ch) =>
            '<details><summary>' +
            esc(ch.title) +
            '</summary><small>' +
            esc(ch.path) +
            '</small><p style="white-space:pre-wrap">' +
            esc(ch.md || ch.text || ch.body || ch.content || ch.path) +
            '</p></details>'
        )
        .join('');
    $('text').scrollIntoView();
  };
  const el = document.createElement('script');
  el.src = '../library/books/' + id + '.js';
  el.onerror = () => notice('原文未載入');
  document.head.append(el);
}
const tools = ['零件檢索', '瓶頸摘錄', '跨流分組', '成本線索'];
const toolFor = (a) => (tools.includes(a[7]) ? tools.indexOf(a[7]) : [0, 0, 3, 0, 2, 1, 1, 2, 3][a[3]]);
const focus = () => 4 + Math.min(10, w.visit.length);
function profile() {
  const a = people().find((p) => p[0] === val('who')),
    tasks = w.jobs.filter((j) => j.owner === a[0]);
  $('profile').innerHTML =
    '<em>' +
    tools[toolFor(a)] +
    ' · ' +
    (tasks.some((j) => j.stage !== '已覆核') ? '待處理' : tasks.length ? '已覆核' : '待命') +
    '</em><p>' +
    esc(a[5] + ' · ' + a[7]) +
    '</p>' +
    field('term', '輸入關鍵字，留空查全部') +
    '<small>輸出上限 ' +
    focus() +
    ' 筆，逐一連回集號。僅操作本機館藏。</small>' +
    row(btn('run', '執行並交給 3F', 'go')) +
    esc(w.tools[a[0]]?.text || '尚未執行');
}
function skill(v) {
  const a = people().find((p) => p[0] === val('who')),
    k = toolFor(a),
    found = query(eps, val('term')).slice(0, focus());
  if (!found.length) throw Error('查無結果，未登記技能');
  const text = found
    .map((x) => num(x.ep) + ' ' + x.research[['parts', 'bottleneck', 'flow', 'moneyFlow'][k]])
    .join(' ／ ');
  v.tools[a[0]] = { text, k: tools[k], ids: found.map((x) => x.ep) };
  v.actor = a[0];
  cite(v, text);
}
const nameOf = (id) => people().find((p) => p[0] === id)?.[1] || id;
const ledger = (j) =>
  '<details><summary>交接紀錄 · ' +
  (j.trail?.length || 0) +
  '</summary>' +
  (j.trail || [])
    .map(
      (a) =>
        '<p>' +
        a.seq +
        '　' +
        esc(a.time) +
        '　' +
        esc(nameOf(a.by)) +
        ' ／ ' +
        esc(a.kind) +
        '　' +
        esc(a.text) +
        '</p>'
    )
    .join('') +
  row(opt('trace', j.id, '下載紀錄')) +
  '</details>';
const pending = (j) => j.council?.findIndex((s) => !s.record);
function cabinet(j) {
  if (!j.council) return j.stage === '待討論' && !j.paused ? row(opt('invite', j.id, '召集四方')) : '';
  const i = pending(j);
  const cards = j.council
    .map(
      (x, k) =>
        '<div class="seat ' +
        (i === k ? 'turn' : '') +
        '"><em>' +
        x.role +
        '　' +
        esc(nameOf(x.by)) +
        '</em><br>' +
        esc(x.record || (i === k ? '輪到此席' : '等待前席')) +
        '</div>'
    )
    .join('');
  return (
    '<div class="pair">' +
    cards +
    '</div>' +
    row(
      (i >= 0 && !j.paused ? opt('seat', j.id, j.council[i].role + ' · 發言') : '') +
        opt('meet', j.id, '原白板同步')
    )
  );
}
function minutes(j) {
  const i = pending(j),
    s = j.council[i];
  modal(
    s.role + ' ／ ' + nameOf(s.by),
    '<p>' +
      esc(j.note) +
      ' · ' +
      esc(j.metric) +
      ' ' +
      fmt(j.value) +
      ' ' +
      esc(j.unit) +
      '</p><p>依據　' +
      esc(j.formula) +
      '<br>原始輸入　' +
      esc(JSON.stringify(j.energyInputs || [j.a, j.b])) +
      '<br>失敗條件　' +
      esc(j.limit) +
      '</p>' +
      j.council
        .filter((x) => x.record)
        .map((x) => '<p>' + x.role + '　' + esc(x.record) + '</p>')
        .join('') +
      [
        '',
        field('choice', '變動本段第一個參數，其他值固定', '', 'number'),
        sel('choice', '核對引用與兩次覆算', [
          ['退回', '退回'],
          ['通過', '通過']
        ]),
        sel('choice', '處置', [
          ['保留', '保留'],
          ['採納', '採納'],
          ['駁回', '駁回']
        ])
      ][i] +
      field('opinion', ['提出可驗證假設', '反例如何影響結論', '核對引用、單位及限制', '決策理由與後續'][i]) +
      opt('sign', j.id + '-' + i, '確認並交接')
  );
}
function staffRoom() {
  const queue = reminders({ ...w, last: timer.read(performance.now()) });
  const rows = recent()
    .map(
      (j) =>
        '<section><em>' +
        esc(title(j)) +
        '</em><p>' +
        esc(nameOf(j.owner)) +
        ' · ' +
        j.stage +
        '　' +
        esc(j.due) +
        '</p><span data-due="' +
        j.id +
        '">' +
        (j.paused
          ? '已凍結'
          : queue.includes(j)
            ? '<strong>提醒到期</strong>'
            : j.remindAt
              ? '提醒 ' + date(j.remindAt)
              : '尚未排提醒') +
        '</span>' +
        row(
          (j.paused ? '' : opt('route', j.id, '交接與提醒')) +
            zbtn(j.paused ? '6F' : { 待討論: '2F', 待回派: '6F', 待覆核: '8F' }[j.stage])
        ) +
        ledger(j) +
        '</section>'
    )
    .join('');
  return (
    '<section class="accent"><em>01　／　迎帆人 · 秘書台</em><h2>待交接 ' +
    recent().length +
    '　提醒 <span id="queueCount">' +
    queue.length +
    '</span></h2><p>我會依工單階段帶你到下一席。提醒限開啟工作室或再次進入時顯示。</p>' +
    row(btn('ask', '交辦研究', 'go') + btn('refreshQueue', '更新提醒')) +
    rows +
    '</section>'
  );
}
function monitor() {
  const open = recent(),
    active = new Set(open.map((j) => j.owner));
  return (
    '<section class="accent"><em>06　／　Ruflo 方法 · 本機治理</em><h2>' +
    active.size +
    ' 位主責　' +
    open.length +
    ' 件處理中</h2><p>凍結 ' +
    open.filter((j) => j.paused).length +
    '　曾逾期 ' +
    w.jobs.filter((j) => j.late).length +
    '　結案 ' +
    (w.jobs.length - open.length) +
    '　未連外部代理</p>' +
    w.jobs
      .map(
        (j) =>
          '<section><b>' +
          esc(title(j)) +
          '</b><br>' +
          esc(nameOf(j.owner)) +
          ' · ' +
          (j.paused ? '凍結' : j.stage) +
          '<p>' +
          esc(
            j.council?.map((x) => x.role + ' ' + nameOf(x.by) + (x.record ? ' ✓' : ' …')).join(' ／ ') ||
              '未開四方會議'
          ) +
          '</p>' +
          row(
            (j.stage === '已覆核' ? '' : opt('regulate', j.id, j.paused ? '解除管制' : '凍結工單')) +
              zbtn('1F') +
              zbtn('2F')
          ) +
          ledger(j) +
          '</section>'
      )
      .join('') +
    '</section>'
  );
}
const paintCard = () => {
  const canvas = $('poster'),
    g = canvas.getContext('2d'),
    p = +val('hue'),
    a = +val('wave'),
    j = w.jobs[+val('topic') - 1];
  g.fillStyle = '#0b192a';
  g.fillRect(0, 0, 960, 540);
  for (let k = 0; k < 33; k++) {
    g.beginPath();
    g.strokeStyle = 'hsl(' + (p + k * 1.65) + ' 82% ' + (47 + k * 0.8) + '%)';
    g.lineWidth = 2;
    for (let x = 0; x <= 960; x += 3)
      g.lineTo(
        x,
        310 +
          k * 4 +
          Math.sin(x / 86 + k * 0.092) * a * (0.14 + x / 1080) +
          Math.cos(x / 48 - k * 0.17) * a * 0.36
      );
    g.stroke();
  }
  g.fillStyle = '#edfaff';
  g.font = 'bold 22px sans-serif';
  g.fillText('潮 汐　／　' + (j ? '研 究   ' + num(j.id) : '自 由 創 作'), 58, 66);
  g.font = 'bold 58px sans-serif';
  g.fillText(val('caption'), 54, 159, 845);
  g.font = '30px sans-serif';
  g.fillText(j ? j.metric + '　' + fmt(j.value) + ' ' + j.unit : '點畫面移動波峰', 58, 219, 840);
  g.font = '22px sans-serif';
  g.fillText(j?.decision || '工作室手稿', 55, 505, 840);
};
function artist() {
  const a = w.art || { caption: '供電的最後一哩', hue: 152, wave: 60, topic: w.jobs.at(-1)?.id || 0 };
  return (
    '<section class="accent"><em>05　／　互動海報 · 本機程序繪製</em><canvas width="960" height="540" id="poster"></canvas>' +
    field('caption', '題字', a.caption) +
    sel('topic', '帶入工單與決議', [[0, '自由創作'], ...w.jobs.map((j) => [j.id, title(j)])], a.topic) +
    '<div class="pair"><label>色相<input type="range" id="hue" max="360" value="' +
    a.hue +
    '"></label><label>振幅<input type="range" id="wave" max="90" value="' +
    a.wave +
    '"></label></div><small>點擊畫面改變顏色與振幅。保存後可在 3F 查找引用。</small>' +
    row(btn('saveArt', '保存並交 3F', 'go') + btn('png', '匯出 PNG')) +
    soundtrack() +
    '</section>'
  );
}
function morning() {
  const today = date(w.last).slice(0, 10),
    cards = agenda(w, today),
    s = w.scenario;
  return (
    '<section class="accent" id="brief"><em>晨報牆　／　' +
    today +
    '　待議 ' +
    cards.length +
    ' 件</em><p>依自訂優先序與日期整理本機事件。來源待人工核實。</p>' +
    cards
      .map(
        (c) =>
          '<p>' +
          esc(
            c.when +
              ' · ' +
              (c.company || '跨業') +
              ' ／ ' +
              c.note +
              ' · 反證條件 ' +
              c.limit +
              ' ／ ' +
              c.source
          ) +
          '</p>' +
          opt('agenda', c.id, '送交 2F · ' + num(c.ep))
      )
      .join('') +
    '<details id="dispatchNews"><summary>新增事件 · ' +
    esc(ep().title) +
    ' ／ ' +
    esc(w.company || '未選公司') +
    '</summary>' +
    field('headline', '事件與可能影響') +
    field('citation', '來源與期別') +
    field('counter', '何時推翻假設') +
    field('schedule', '納入晨報日期', today, 'date') +
    sel(
      'priority',
      '優先序',
      [
        ['2', '優先'],
        ['1', '一般']
      ],
      '1'
    ) +
    btn('fileNews', '保存事件', 'go') +
    '</details>' +
    '<details><summary>全部事件與移交狀態</summary>' +
    (w.events || [])
      .map((c) => '<p>' + esc(c.when + ' ' + c.note + ' · ' + (c.task ? '工單 ' + c.task : '待議')) + '</p>')
      .join('') +
    '</details>' +
    '<details id="risk" ' +
    (s ? 'open' : '') +
    '><summary>情境計算機 · 曝險水位</summary><small>單向同幣別示範，無即時行情。僅填虛擬數值，燈號依自訂上限。</small><div class="pair">' +
    field('baseCash', '情境本金', s?.capital ?? 100, 'number') +
    field('grossRisk', '情境部位', s?.gross ?? 80, 'number') +
    field('shock', '變動 %', s?.shock ?? -5, 'number') +
    field('capRatio', '曝險上限 %', s?.limit ?? 100, 'number') +
    '</div>' +
    btn('stress', '試算並存入研究') +
    (s
      ? '<p id="stressResult">' +
        esc(s.summary) +
        '</p><meter max="100" value="' +
        Math.min(100, s.level) +
        '"></meter>'
      : '') +
    '</details></section>'
  );
}
function mentor() {
  const logs = w.training || [],
    level = logs.filter((x) => x.ok).length,
    l = lessons[level];
  return (
    '<section class="accent" id="mentor"><em>港城六十年　／　虛構推理課</em><p>' +
    lessons.map((x, i) => (i < level ? '✓ ' : i === level ? '◆ ' : '◇ ') + x[0]).join(' → ') +
    '</p>' +
    (l
      ? '<h2>' +
        esc(l[1]) +
        '</h2><p>' +
        esc(l[2]) +
        '</p>' +
        field('why', '哪條線索最重要，為什麼？') +
        row(opt('choice', 0, l[3]) + opt('choice', 1, l[4]))
      : '<p>已通關。回 3F 查閱復盤紀錄，交給會議席。</p>' + zbtn('3F')) +
    logs
      .slice(-3)
      .reverse()
      .map(
        (x) =>
          '<p>' + esc((x.ok ? '已解鎖' : '再試一次') + ' ／ ' + x.reason + ' · ' + lessons[x.stage][6]) + '</p>'
      )
      .join('') +
    '</section>'
  );
}
function soundtrack() {
  const rhythm = w.rhythm || [0, 2, 4, 7];
  return (
    '<details id="music"><summary>互動配樂 · 四拍循環試聽</summary><small>本機合成，節拍隨海報振幅改變。儲存後可在研究桌取用音程。</small><div class="pair">' +
    rhythm
      .map((n, i) =>
        sel(
          'beat' + i,
          '拍 ' + (i + 1),
          [
            [0, 'Do'],
            [2, 'Re'],
            [4, 'Mi'],
            [5, 'Fa'],
            [7, 'Sol'],
            [9, 'La'],
            [12, '高音 Do']
          ],
          n
        )
      )
      .join('') +
    '</div>' +
    btn('soundtrack', '播放四拍並保存') +
    '</details>'
  );
}
async function compose() {
  const ac = new AudioContext();
  try {
    await ac.resume();
    if (ac.state !== 'running') throw Error('裝置未允許音訊');
    const notes = Array.from({ length: 4 }, (_, i) => +val('beat' + i)),
      step = (120 - Number(val('wave'))) / 250 + 0.12;
    notes.forEach((n, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + i * step;
      o.frequency.value = 261.63 * 2 ** (n / 12);
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.9);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + step);
    });
    setTimeout(() => ac.close(), (step * 4 + 0.2) * 1000);
    await change(
      (v) => {
        v.rhythm = notes;
        cite(v, '工坊音程 ／ ' + notes.join(' · ') + ' ／ 每拍 ' + step.toFixed(3) + ' 秒');
      },
      '配樂已保存',
      false
    );
  } catch (e) {
    await ac.close();
    throw e;
  }
}

function newsroom() {
  return import('../broadcast/wall.js').then((m) =>
    m.openWall({
      share: (text) => change((v) => cite(v, '數據播報牆 ／ ' + text), '', false),
      exit: () => {
        paint();
        extension('walk', { atWall: true });
      }
    })
  );
}
function extension(id, d) {
  if (id === 'newsroom') return newsroom();
  if (id === 'walk')
    return import('./walk.js').then((m) => {
      modal('步行導覽', '');
      m.walk(
        drawer,
        w.zone,
        (p) =>
          p.wall
            ? change((v) => setZone(v, '3F'), '')
                .then(newsroom)
                .catch((e) => notice(e.message))
            : change((v) => {
                if (p.zone) setZone(v, p.zone);
                else if (p.ep) setEp(v, p.ep);
                else {
                  v.site = p.site;
                  v.zone = sites[p.site][0];
                  v.ep = sites[p.site][2];
                  v.flow = '電';
                }
              }).catch((e) => notice(e.message)),
        w.settings.quality === '節能',
        d?.atWall
      );
    });
  if (id === 'refreshQueue') return change(() => {});
  if (id === 'ask')
    return modal(
      '迎帆人 · 選擇研究目的',
      '<p>選擇主題，我會帶你到試算台，保存結果即可派工。</p>' +
        row(btn('findDesk', '找伺服器零件') + btn('power', '估供電缺口') + btn('map', '選研究對象'))
    );
  if (d.route) {
    const j = w.jobs[d.route - 1];
    return modal(
      '迎帆人 · 交接 ' + title(j),
      sel('delegate', '交給', people(), j.owner) +
        field('delay', '幾分鐘後提醒，0 為立即', 0, 'number') +
        field('reason', '交接事項') +
        opt('pass', j.id, '確認派工')
    );
  }
  if (d.pass)
    return change((v) =>
      routeJob(v, v.jobs[d.pass - 1], val('delegate'), val('delay') === '' ? NaN : +val('delay'), val('reason'))
    );
  if (d.regulate)
    return modal('監控室 · 留存管制依據', field('reason', '管制或解除原因') + opt('hold', d.regulate, '確認'));
  if (d.hold) return change((v) => govern(v, v.jobs[d.hold - 1], val('reason')));
  if (d.invite)
    return modal(
      '召集四方 · 不兼席',
      grid(seats.map((s, i) => sel('delegate' + i, s, people(), people()[[9, 32, 45, 85][i]][0])).join('')) +
        opt('sit', d.invite, '開會')
    );
  if (d.sit)
    return change((v) =>
      convene(
        v,
        v.jobs[d.sit - 1],
        seats.map((s, i) => val('delegate' + i))
      )
    );
  if (d.seat) return minutes(w.jobs[d.seat - 1]);
  if (d.sign) {
    const [n, i] = d.sign.split('-').map(Number);
    return change((v) => step(v, v.jobs[n - 1], i, val('opinion'), $('choice') ? val('choice') : ''));
  }
  if (d.trace) return download('case-' + d.trace + '.json', JSON.stringify(w.jobs[d.trace - 1], null, 2));
  if (id === 'png') return $('poster').toBlob((b) => download('studio.png', b));
  if (id === 'saveArt')
    return change((v) => {
      const topic = +val('topic'),
        j = v.jobs[topic - 1];
      if (!val('caption')) throw Error('請填題字');
      v.art = { topic, caption: val('caption'), hue: +val('hue'), wave: +val('wave') };
      const text =
        '工坊 · ' +
        v.art.caption +
        ' ／ 色相 ' +
        v.art.hue +
        ' ／ 振幅 ' +
        v.art.wave +
        (j ? ' ／ ' + title(j) : '');
      if (j) log(j, v.last, '5F', '創作', text);
      v.refs.push({ ep: j?.ep || v.ep, text });
    });
}

function area() {
  const top = '<em>' + w.zone + '　/　潮汐研究室</em><h1>' + zones[w.zone] + '</h1>';
  const active = w.jobs.filter((j) => j.decision);
  switch (w.zone) {
    case '1F':
      return (
        top +
        staffRoom() +
        '<p>由整櫃開始，帶著試算去開會。</p><progress max="14" value="' +
        Object.keys(w.notes).length +
        '"></progress>' +
        row(opt('ep', eps.find((x) => !w.notes[x.ep])?.ep || 1, '前往下一站') + btn('blueprint', '空間配置')) +
        grid(Object.keys(zones).map(zbtn).join(''))
      );
    case '3F':
      return (
        top +
        row(btn('newsroom', '數據播報牆', 'go')) +
        '<h2>量化證據桌</h2>' +
        morning() +
        w.refs
          .filter((r) => r.text.startsWith('數據播報牆'))
          .slice(-3)
          .reverse()
          .map((r) => '<p>' + esc(r.text) + '</p>')
          .join('') +
        '<p>' +
        esc(w.company || '未選公司') +
        ' · ' +
        w.refs.length +
        ' 筆引用</p>' +
        balance() +
        '<div id="study">讀取資料中</div><details><summary>研究引用與角色產出</summary>' +
        w.refs.map((x) => '<p>' + x.ep + ' · ' + esc(x.text) + '</p>').join('') +
        '</details>' +
        row(
          Object.values(w.notes)
            .map((x) => opt('ep', x.ep, x.metric + ' ' + fmt(x.value) + x.unit))
            .join('')
        ) +
        jobs()
      );
    case '2F':
      return (
        top +
        '<p>從工單召集原白板，完成後按「回研究室」記決議。四方會議由四位不同角色依序發言。</p>' +
        row(zbtn('6F') + zbtn('5F') + goEp(w.ep)) +
        (jobs() || '尚無議案')
      );
    case '6F':
      return (
        top +
        monitor() +
        sel('who', '操作員', people(), w.actor) +
        '<section id="profile"></section>' +
        row(btn('add', '建立角色') + btn('verify', '核對註冊表') + zbtn('3F')) +
        jobs()
      );
    case '7F':
      return (
        top +
        mentor() +
        '<small>虛擬訓練，姿勢、力道、節奏與配餐影響結果。</small><div class="pair">' +
        ['重量', '組數', '節奏', '姿勢', '力道']
          .map((t, i) => field('t' + i, t, [10, 3, 3, 80, 70][i], 'number'))
          .join('') +
        '</div>' +
        row(
          btn('train', '訓練', 'go') +
            btn('rig', '骨架檢查') +
            link('../yuyu-office/astra/index.html?station=6', '教練課') +
            zbtn('9F')
        ) +
        w.runs
          .slice(-5)
          .map((t) => '<p>訓練量 ' + fmt(t.score) + ' · 姿勢 ' + t.params[3] + '</p>')
          .join('')
      );
    case '9F':
      return (
        top +
        '<p>虛擬晨跑 ' +
        w.mileage +
        ' 公里 · 專注可檢索 ' +
        focus() +
        ' 筆</p><p>當日配餐使後續訓練增加 15%，每日一次。回訪增加查找筆數。</p>' +
        row(
          btn('meal', w.meal.includes(day(w.last)) ? '已用餐' : '配餐') +
            btn('visit', '每日回訪') +
            zbtn('7F') +
            zbtn('6F')
        ) +
        w.log
          .slice(0, 8)
          .map((x) => '<p>' + esc(x) + '</p>')
          .join('')
      );
    case '8F':
      return (
        top +
        row(
          ['遠行', '工作', '休息'].map((t, i) => opt('suit', i, t, w.suit === i)).join('') +
            link('../yuyu-office/astra/index.html?station=8&outfit=' + (w.suit || 0), '查看造型')
        ) +
        row(btn('backup', '下載私人備份') + btn('security', '檢查')) +
        field('file', '選擇本機備份', '', 'file') +
        btn('restore', '檢查還原') +
        jobs()
      );
    case '5F':
      return (
        top +
        artist() +
        (active.length
          ? sel(
              'cutjob',
              '已決議工單',
              active.map((j) => [j.id, title(j)])
            ) + row(btn('script', '建立分鏡'))
          : row(zbtn('2F'))) +
        (w.clip
          ? '<canvas id="cut" width="540" height="960"></canvas><p>' +
            esc(w.clip.join(' ／ ')) +
            '</p>' +
            row(btn('record', '製作直式短片') + btn('srt', '下載字幕'))
          : '')
      );
    default:
      return (
        bench() +
        (w.zone === '4F'
          ? field('error', '登記缺陷') +
            btn('issue', '保存缺陷') +
            row(w.issues.map((x, i) => opt('fix', i, x.text + (x.proof ? ' · 已附重測' : ''))).join(''))
          : '')
      );
  }
}
function frame(i) {
  const g = $('cut').getContext('2d');
  g.fillStyle = '#0b1c32';
  g.fillRect(0, 0, 540, 960);
  g.fillStyle = '#79ebda';
  g.font = 'bold 27px sans-serif';
  g.fillText('潮汐研究室　 /　 0' + (i + 1), 40, 100);
  g.fillRect(40, 140, 150 * (i + 1), 5);
  g.font = 'bold 42px sans-serif';
  g.fillText(['研究假設', '情境試算', '會議決議'][i], 40, 290);
  g.font = '29px sans-serif';
  g.fillStyle = '#ecf6ff';
  (w.clip[i].match(/.{1,14}/gu) || []).slice(0, 11).forEach((s, k) => g.fillText(s, 40, 380 + 44 * k));
}
function record() {
  if (!window.MediaRecorder || !$('cut').captureStream || !MediaRecorder.isTypeSupported('video/webm;codecs=vp8'))
    throw Error('不支援錄影，請用字幕');
  const c = $('cut'),
    stream = c.captureStream(24),
    rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' }),
    a = [],
    t = performance.now();
  $('record').disabled = true;
  rec.ondataavailable = (e) => a.push(e.data);
  rec.onstop = () => {
    stream.getTracks().forEach((x) => x.stop());
    if (c.isConnected) {
      film = new Blob(a, { type: 'video/webm' });
      $('record').disabled = false;
      if (!$('webm')) $('record').insertAdjacentHTML('afterend', btn('webm', '下載影片'));
    }
  };
  rec.start();
  function step(now) {
    if (!c.isConnected || now - t >= 6000) {
      rec.stop();
      return;
    }
    frame(Math.max(0, Math.floor((now - t) / 2000)));
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function paint() {
  const i = w.site;
  document.body.style.setProperty(
    '--c',
    { 電: '#89c8ff', 資料: '#6ae7d3', 熱: '#ffa484', 錢: '#c9afff' }[w.flow]
  );
  $('place').textContent = w.zone + '　' + zones[w.zone];
  $('heading').innerHTML =
    '<em>' +
    w.zone +
    '　/　餘裕之境</em><h2>' +
    esc(i !== null ? sites[i][1] : specs[w.ep - 1][0] === w.zone ? ep().title : zones[w.zone]) +
    '</h2>';
  $('jobs').textContent = '工作簿 ' + recent().length;
  inside.innerHTML = i !== null ? power() : area();
  if ($('poster')) {
    for (const id of ['hue', 'wave', 'caption', 'topic']) $(id).oninput = paintCard;
    $('poster').onclick = (e) => {
      const b = e.target.getBoundingClientRect();
      $('hue').value = ((e.clientX - b.left) * 360) / b.width;
      $('wave').value = ((e.clientY - b.top) * 90) / b.height;
      paintCard();
    };
    paintCard();
  }
  if ($('who')) {
    profile();
    $('who').onchange = profile;
  }
  if ($('study')) loadStudy();
  if ($('cut')) frame(0);
  if ($('split')) {
    $('split').oninput = (e) => scene?.preview(+e.target.value);
    $('split').onchange = (e) =>
      change(
        (v) => {
          v.settings.split = +e.target.value;
        },
        '',
        false
      ).catch((e) => notice(e.message));
  }
  scene?.set(w);
}
function settings() {
  modal(
    '畫質與音效',
    row(['精緻', '自動', '節能'].map((t) => opt('quality', t, t, w.settings.quality === t)).join('')) +
      row(
        btn('motion', w.settings.reduce ? '開啟動效' : '減少動效') +
          btn('sound', w.settings.sound ? '靜音' : '啟用合成音') +
          btn('night', '日夜切換') +
          btn('autoSun', '自動光源')
      ) +
      field('volume', '提示音量 0–20', Math.round((w.settings.vol ?? 0.04) * 100), 'number') +
      btn('setVol', '保存音量') +
      '<p>只有操作事件合成音，未接通麥克風、攝影機或背景常駐。</p>'
  );
}
function toggle(a, t) {
  if (a.includes(t)) a.splice(a.indexOf(t), 1);
  else a.push(t);
}
function rig() {
  const x = JSON.parse(val('desc'));
  if (
    x.unit !== 'm' ||
    x.up !== 'Y' ||
    !x.bones?.includes('hips') ||
    !x.tracks?.length ||
    x.tracks.some((t) => !x.bones.includes(t)) ||
    !x.weights?.length ||
    x.weights.some(
      (a) => a.some((v) => v < 0 || !Number.isFinite(v)) || Math.abs(a.reduce((v, n) => v + n, 0) - 1) > 0.001
    )
  )
    throw Error('骨架描述不符合');
  return change((v) => {
    v.rig = x;
  });
}
function act(id, d) {
  if (id === 'soundtrack') return compose();
  if (id === 'stress')
    return change((v) => {
      const input = ['baseCash', 'grossRisk', 'shock', 'capRatio'].map((k) => (val(k) === '' ? NaN : +val(k)));
      const s = stress(...input);
      const summary =
        date(v.last).slice(0, 10) +
        ' 情境 ／ ' +
        s.light +
        '燈 · 水位 ' +
        fmt(s.level) +
        '% · 曝險 ' +
        fmt(s.exposure) +
        '% · 變動 ' +
        fmt(s.shock) +
        '% 時損益 ' +
        fmt(s.delta) +
        ' · 每變動 1% 影響 ' +
        fmt(s.gross / 100);
      v.scenario = { ...s, summary };
      cite(v, summary);
    });
  if (id === 'fileNews')
    return change((v) => {
      const note = val('headline'),
        source = val('citation'),
        limit = val('counter'),
        when = val('schedule'),
        rank = +val('priority');
      if (!note || !source || !limit || !when) throw Error('請補齊事件、來源、反證與日期');
      const events = (v.events ??= []);
      if (
        events.some(
          (x) =>
            x.note === note && x.source === source && x.when === when && x.ep === v.ep && x.company === v.company
        )
      )
        throw Error('已收錄同一事件');
      events.push({
        id: events.length + 1,
        ep: v.ep,
        company: v.company,
        flow: v.flow,
        when,
        rank,
        note,
        limit,
        source
      });
      cite(v, '晨報 ／ ' + source + ' ／ ' + note);
    });
  if (d.agenda)
    return change((v) => {
      const c = agenda(v, date(v.last).slice(0, 10)).find((x) => x.id === +d.agenda);
      if (!c || !v.notes[c.ep]) throw Error('請先完成該集試算再移交');
      job(v, {
        ...v.notes[c.ep],
        company: c.company,
        flow: c.flow,
        note: c.note,
        limit: c.limit,
        owner: eps[c.ep - 1].guide.id,
        due: date(v.last + 86400000).slice(0, 10),
        refs: [c.source, ...v.refs.filter((x) => x.ep === c.ep).map((x) => x.text)]
      });
      c.task = v.jobs.length;
      setZone(v, '2F');
    });
  if (d.choice !== undefined) return change((v) => cite(v, '導師復盤 ／ ' + review(v, +d.choice, val('why'))));

  if (d.zone) return change((v) => setZone(v, d.zone));
  if (d.ep) return change((v) => setEp(v, +d.ep));
  if (d.zoom) return navigation(+d.zoom);
  if (d.retain)
    return change((v) => {
      v.zoom = +d.retain;
    });
  if (d.view)
    return change((v) => {
      v.settings.view = d.view;
    });
  if (d.quality)
    return change((v) => {
      v.settings.quality = d.quality;
    });
  if (d.f !== undefined) return search(d.f);
  if (d.keepq !== undefined)
    return change((v) => {
      v.filter.q = val('q');
      v.filter.flow = d.keepq;
    });
  if (d.flow)
    return change((v) => {
      v.flow = d.flow;
    });
  if (d.part) return story(+d.part);
  if (d.keep)
    return change((v) => {
      v.settings.split = +d.keep;
    });
  if (d.quiz) return quiz(+d.quiz);
  if (d.answer) {
    const [i, x] = d.answer.split('-').map(Number);
    return change(
      (v) => {
        v.quiz[i] = i === x;
      },
      '',
      false
    ).then(() =>
      modal(
        i === x ? '答對了' : '再看一次',
        '<p>' + esc(eps[i - 1].research.bottleneck) + '</p>' + row(btn('returnQuiz', '回總表') + goEp(i))
      )
    );
  }
  if (d.plant !== undefined)
    return change((v) => {
      const i = +d.plant;
      v.site = i;
      v.zone = sites[i][0];
      v.ep = sites[i][2];
      v.flow = '電';
    });
  if (d.s2 !== undefined) return change((v) => cite(v, sites[d.s2].slice(6).join(' ')));
  if (d.meet) {
    const j = w.jobs[d.meet - 1];
    if (j.paused) throw Error('工單凍結中');
    sessionStorage.removeItem('relay-votes');
    if (j.council)
      sessionStorage.setItem(
        'relay-votes',
        JSON.stringify(
          j.council
            .filter((s) => s.record)
            .map((s) => title(j) + ' · ' + s.role + ' ' + nameOf(s.by) + ' · ' + s.record)
        )
      );
    sessionStorage.setItem('relay-agenda', title(w.jobs[d.meet - 1]));
    location.href = '../yuyu-office/astra/index.html?station=4';
    return;
  }
  if (d.advance) return decision(+d.advance);
  if (d.done) return change((v) => finish(v, v.jobs[d.done - 1], val('result')));
  if (d.watch !== undefined)
    return change((v) => {
      toggle(v.watch, allCompanies()[d.watch].name);
      Object.assign(v.filter, criteria());
    }).then(map);
  if (d.bind !== undefined)
    return change((v) => {
      const c = allCompanies()[d.bind];
      Object.assign(v.filter, criteria());
      v.company = c.name;
      setEp(v, c.ep);
      if (v.filter.mf !== '所有流') v.flow = v.filter.mf;
      cite(v, c.name + ' · 候選待核 ' + (c.url || 'https://valueledger.co/supply-chain/'));
    });
  if (d.callref !== undefined)
    return change((v) => {
      const c = window.QUANT_OPS.calls[d.callref];
      cite(v, [c.date, c.cmd, c.args, c.qd].join(' '));
    });
  if (d.book) return book(d.book);
  if (d.citebook)
    return change((v) =>
      cite(v, '館藏 ' + d.citebook + ' ' + books.books.find((b) => b.id === d.citebook).title)
    );
  if (d.suit !== undefined)
    return change((v) => {
      v.suit = +d.suit;
    });
  if (d.fix !== undefined)
    return modal('重測紀錄', field('proof', '修正與證據', w.issues[d.fix].proof) + opt('savefix', d.fix, '保存'));
  if (d.savefix !== undefined)
    return change((v) => {
      if (!val('proof')) throw Error('請填證據');
      v.issues[d.savefix].proof = val('proof');
    });
  switch (id) {
    case 'close':
      return drawer.close();
    case 'jump':
    case 'blueprint':
      return navigation();
    case 'next':
    case 'back':
      return change((v) => setEp(v, ((v.ep + (id === 'next' ? 0 : 12)) % 14) + 1));
    case 'findHere':
    case 'findDesk':
      return search(w.filter.flow);
    case 'recap':
    case 'returnQuiz':
      return quiz();
    case 'lod':
      return settings();
    case 'sound':
      return (async () => {
        if (!w.settings.sound) {
          ctx ??= new AudioContext();
          await ctx.resume();
          if (ctx.state !== 'running') throw Error('音訊未啟用');
        }
        await change((v) => {
          v.settings.sound = !v.settings.sound;
        });
      })();
    case 'motion':
      return change((v) => {
        v.settings.reduce = !v.settings.reduce;
      });
    case 'night':
      return change((v) => {
        v.settings.manual = true;
        v.settings.night = !v.settings.night;
      });
    case 'autoSun':
      return change((v) => {
        v.settings.manual = false;
        v.settings.night = night(v.last);
      });
    case 'setVol':
      return change((v) => {
        v.settings.vol = Math.min(20, Math.max(0, +val('volume'))) / 100;
      });
    case 'jobs':
      return change((v) => setZone(v, '2F'));
    case 'story':
      return story(1);
    case 'fileFlow':
      return change((v) => cite(v, flowText()));
    case 'pin':
      return change((v) => toggle(v.watch, '集' + v.ep));
    case 'ref':
      return change((v) => cite(v, ep().title + ' ' + data.original.sources.join(' ')));
    case 'compute':
      return change((v) => {
        v.notes[v.ep] = { ...calc(v.ep, +val('a'), +val('b')), prev: v.notes[v.ep]?.value ?? null };
      });
    case 'power':
      return modal('第二季 · 供電路徑', plants() + row(btn('sourcesMenu', '查公開定義')));
    case 'sourcesMenu':
    case 'sources2':
      return refs();
    case 'useRack':
      $('power2').value = w.notes[1].value;
      return;
    case 'calculatePower':
      return change((v) =>
        setPower(
          v,
          v.site,
          [0, 1, 2].map((i) => (val('power' + i) === '' ? NaN : +val('power' + i)))
        )
      );
    case 'balanceFile':
      return download(
        'power.json',
        JSON.stringify({ model: '均勻供需情境，非實測', inputs: w.power, results: simulate(w.power) }, null, 2)
      );
    case 'sendPower':
    case 'submit':
      return send();
    case 'dispatch':
      return change(dispatch);
    case 'map':
    case 'supplier':
      return map();
    case 'keepMap':
      return change((v) => Object.assign(v.filter, criteria()));
    case 'import':
      return change((v) => {
        const list = new Set(allCompanies().map((c) => c.name.split('（')[0]));
        for (const line of val('rows').split('\n')) {
          const [name, k, segment, url] = line.split(',').map((t) => t.trim()),
            u = new URL(url);
          if (
            !name ||
            list.has(name.split('（')[0]) ||
            !specs[+k - 1] ||
            !['上游', '中游', '下游'].includes(segment) ||
            u.protocol !== 'https:' ||
            u.username ||
            u.password ||
            u.search ||
            u.hash
          )
            throw Error('資料不符或名稱重複，整批未寫入');
          list.add(name.split('（')[0]);
          v.imports.push({ name, ep: +k, segment, url, tag: '人工待核' });
        }
      });
    case 'source':
      return library();
    case 'export':
      return download(
        'evidence.json',
        JSON.stringify(
          w.jobs.map(({ id: seq, ep, a, b, energyInputs, value, metric, unit, flow }) => ({
            id: seq,
            ep,
            a,
            b,
            energyInputs,
            value,
            metric,
            unit,
            flow,
            usage: '研究情境，非即時，無交易'
          })),
          null,
          2
        )
      );
    case 'run':
      return change(skill);
    case 'verify':
      return modal(
        '工具驗證',
        '角色 ' +
          people().length +
          ' · 已執行 ' +
          Object.keys(w.tools).length +
          ' · 無本機工具 ' +
          people().filter((a) => !tools[toolFor(a)]).length +
          '<p>僅四組本機研究工具，未連接外部專業服務。</p>'
      );
    case 'add':
      return modal(
        '建立工作夥伴',
        field('name', '名稱') +
          field('post', '職責') +
          field('trait', '個性') +
          field('problem', '弱點') +
          sel(
            'tool',
            '工具',
            tools.map((t) => [t, t])
          ) +
          btn('create', '建立')
      );
    case 'create':
      return change((v) => {
        const a = ['name', 'post', 'trait', 'problem'].map(val);
        if (!a.every(Boolean) || people().some((p) => p[1] === a[0])) throw Error('請完整填寫且勿同名');
        v.actor = crypto.randomUUID();
        v.members.push([v.actor, a[0], a[1], 5, 0, a[2], a[3], val('tool')]);
      });
    case 'meal':
    case 'visit':
      return change((v) => once(v, id));
    case 'train':
      return change((v) =>
        train(
          v,
          [0, 1, 2, 3, 4].map((i) => +val('t' + i))
        )
      );
    case 'rig':
      return modal('公尺、Y 軸、骨名與權重', '<textarea id="desc"></textarea>' + btn('inspect', '核對描述檔'));
    case 'inspect':
      return rig();
    case 'script':
      return change((v) => {
        const j = v.jobs[val('cutjob') - 1];
        v.clip = [j.note, j.metric + ' ' + fmt(j.value) + ' ' + j.unit, j.decision];
      });
    case 'record':
      return record();
    case 'webm':
      return download('minutes.webm', film);
    case 'srt':
      return download(
        'minutes.srt',
        w.clip
          .map((t, i) => i + 1 + '\n00:00:0' + 2 * i + ',000 --> 00:00:0' + (2 * i + 2) + ',000\n' + t + '\n')
          .join('\n'),
        'text/plain'
      );
    case 'security':
      return modal(
        '資料隔離',
        '本機同源資料，不具後端隔離。請勿輸入個資、金鑰、實盤資料。' +
          (sensitive(JSON.stringify(w)) ? '發現可疑欄位' : '基本文字掃描未命中')
      );
    case 'backup':
      return pack(w).then((t) => download('relay-backup.json', t));
    case 'restore':
      return $('file')
        .files[0].text()
        .then(unpack)
        .then((x) => {
          restore = x;
          modal('確認還原本機備份', '舊版本保留在瀏覽器上一版。只還原可信來源。' + btn('confirm', '確認還原'));
        });
    case 'confirm':
      return change((v) => {
        advance(restore, v.last);
        const rev = v.rev;
        for (const k of Object.keys(v)) delete v[k];
        Object.assign(v, restore, { rev });
      });
    case 'issue':
      return change((v) => {
        if (!val('error')) throw Error('請填入問題');
        v.issues.push({ text: val('error'), ep: v.ep });
      });
    case 'dev':
      return modal(
        '診斷 · v' + w.rev,
        '<p>' +
          esc(JSON.stringify(window.relayPerf?.())) +
          '</p>' +
          field('hours', '模擬小時，不更動正式存檔', 24, 'number') +
          btn('preview', '預覽') +
          '<p id="sim"></p>'
      );
    case 'preview': {
      const v = structuredClone(w);
      advance(v, v.last + 3600000 * Number(val('hours')));
      $('sim').textContent = date(v.last) + ' · ' + v.mileage + ' 公里';
      return;
    }
  }
}
const night = (t) => {
  const h = new Date(t + 28800000).getUTCHours();
  return h < 6 || h >= 18;
};
function tick() {
  const t = timer.read(performance.now()),
    dt = new Date(t + 28800000),
    h = dt.getUTCHours();
  const due = reminders({ ...w, last: t });
  if ($('queueCount')) {
    $('queueCount').textContent = String(due.length);
    for (const j of due) {
      const item = inside.querySelector('[data-due="' + j.id + '"]');
      if (item && !j.paused) item.textContent = '提醒到期';
    }
  }
  $('jobs').textContent = '工作簿 ' + recent().length + (due.length ? ' · 提醒 ' + due.length : '');
  $('clock').textContent =
    date(t).slice(5) +
    ' · ' +
    '春夏秋冬'[Math.floor(((dt.getUTCMonth() + 10) % 12) / 3)] +
    ' · ' +
    (h >= 23 || h < 6 ? '睡眠' : h < 9 ? '晨間' : h < 18 ? '工作' : '休養');
}
async function init() {
  const time = await hostTime();
  timer = clock(time, performance.now());
  db = await openDB();
  data = await fetchJSON('../ai-server/teardown-1-14.json');
  eps = data.episodes;
  const old = await read(db);
  w = old || start(time);
  const z = new URLSearchParams(location.search).get('zone');
  if (!old) w.settings.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!w.settings.manual) w.settings.night = night(time);
  if (z && Object.hasOwn(zones, z)) {
    setZone(w, z);
    history.replaceState(null, '', './index.html');
  }
  advance(w, time);
  if (!old || z || w.mileage !== old.mileage || w.log.length !== old.log.length || day(time) !== day(old.last))
    w = await save(db, w);
  try {
    scene = visual($('iso'), (i, angle) => {
      if (!i)
        change(
          (v) => {
            v.settings.angle = angle;
          },
          '',
          false
        ).catch((e) => notice(e.message));
      else if (w.site !== null) refs();
      else if (specs[w.ep - 1][0] === w.zone) story(i);
    });
  } catch (e) {
    $('meters').textContent = '3D 無法啟動，操作仍可用';
    console.warn(e);
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    try {
      if (
        ['newsroom', 'walk', 'ask', 'refreshQueue', 'png', 'saveArt'].includes(b.id) ||
        Object.keys(b.dataset).some((k) =>
          ['route', 'pass', 'regulate', 'hold', 'invite', 'sit', 'seat', 'sign', 'trace'].includes(k)
        )
      )
        await extension(b.id, b.dataset);
      else await act(b.id, b.dataset);
    } catch (err) {
      notice(err.message);
    }
  });
  drawer.onclose = () => {
    if (!drawer.open) drawer.innerHTML = '';
    scene?.set(w);
  };
  document.addEventListener('keydown', (e) => {
    if (drawer.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') $('next').click();
    if (e.key === 'ArrowLeft') $('back').click();
    if (e.key === 'g') navigation();
  });
  tick();
  paint();
  setInterval(() => {
    try {
      tick();
    } catch (e) {
      notice(e.message);
    }
  }, 1000);
  setInterval(async () => {
    try {
      timer.verify(performance.now(), await hostTime());
      if (!busy) {
        await change(
          (v) => {
            if (!v.settings.manual) v.settings.night = night(v.last);
          },
          '',
          false
        );
        scene?.set(w);
      }
    } catch (e) {
      notice(e.message);
    }
  }, 60000);
}
init().catch((e) => {
  inside.textContent = '暫停寫入 · ' + e.message;
});
