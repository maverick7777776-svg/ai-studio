// 萬錨行辦公室資訊面板：疊在 3D 場景上的 DOM 介面。
// 用法：const ui = mountUI(root, api); setInterval(() => ui.update(), 1000);
// 只有卡片接收點擊，中間空出來給 3D 場景。

const STATUS = {
  working: '工作中',
  waiting: '等待',
  done: '完成',
  error: '錯誤',
};
const NEEDS = [
  ['energy', '精力'],
  ['focus', '專注'],
  ['social', '社交'],
  ['hunger', '飢餓'],
];
const MOBILE = '(max-width: 699px)';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

// 只在內容真的變了才寫進 DOM，避免每秒重排。
function setText(node, text) {
  const t = String(text ?? '');
  if (node.textContent !== t) node.textContent = t;
}
function setHTML(node, html) {
  if (node._html !== html) {
    node._html = html;
    node.innerHTML = html;
  }
}

const needsAttention = (p) => p.live && (p.live.status === 'waiting' || p.live.status === 'error');
const isPresent = (p) => !!p.where;

export function mountUI(root, api) {
  const avatarOf = api.avatar || ((id) => `estate/p/${id}.jpg`);
  const rosterById = new Map(api.roster.map((r) => [r.id, r]));
  const state = { query: '', selected: null, sheetOpen: false, diaryKey: '' };

  root.classList.add('wm-ui');
  root.innerHTML = '';

  // ── 頂部列 ──
  const top = el('header', 'wm-top wm-card');
  top.innerHTML = `
    <div class="wm-brand"><span class="wm-brand-mark">錨</span><span>萬錨行</span></div>
    <label class="wm-search">
      <span class="wm-search-icon" aria-hidden="true">⌕</span>
      <input type="search" placeholder="搜尋名字或職位" aria-label="搜尋名字或職位" autocomplete="off">
      <div class="wm-results" role="listbox" hidden></div>
    </label>
    <div class="wm-clockbox">
      <span class="wm-pill wm-period"></span>
      <span class="wm-pill wm-season"></span>
      <span class="wm-clock"></span>
      <span class="wm-live"><i></i>Live</span>
    </div>`;
  const q = {
    input: top.querySelector('input'),
    results: top.querySelector('.wm-results'),
    period: top.querySelector('.wm-period'),
    season: top.querySelector('.wm-season'),
    clock: top.querySelector('.wm-clock'),
  };

  // ── KPI ──
  const kpis = el('section', 'wm-kpis');
  const KPI_DEFS = [
    ['present', '在場人數', '👥'],
    ['working', '工作中', '💼'],
    ['resting', '休息中', '☕'],
    ['attention', '需要處理', '⚠️'],
  ];
  const kpiVal = {};
  for (const [key, label, icon] of KPI_DEFS) {
    const c = el('div', `wm-kpi wm-card wm-kpi-${key}`);
    c.innerHTML = `<span class="wm-kpi-icon" aria-hidden="true">${icon}</span><div><div class="wm-kpi-label">${label}</div><div class="wm-kpi-val">0</div></div>`;
    kpiVal[key] = c.querySelector('.wm-kpi-val');
    kpis.append(c);
  }

  // ── 底部列（手機上是可上拉抽屜） ──
  const bottom = el('section', 'wm-bottom');
  bottom.innerHTML = `
    <button class="wm-sheet-handle wm-card" type="button" aria-expanded="false">
      <i class="wm-grip"></i><span class="wm-sheet-sum"></span>
    </button>
    <div class="wm-bottom-body">
      <div class="wm-depts wm-card">
        <div class="wm-section-title">部門</div>
        <div class="wm-dept-grid"></div>
      </div>
      <div class="wm-attn wm-card">
        <div class="wm-section-title">需要處理</div>
        <ul class="wm-attn-list"></ul>
      </div>
    </div>`;
  const handle = bottom.querySelector('.wm-sheet-handle');
  const sheetSum = bottom.querySelector('.wm-sheet-sum');
  const deptGrid = bottom.querySelector('.wm-dept-grid');
  const attnList = bottom.querySelector('.wm-attn-list');

  const deptCards = {};
  for (const [id, d] of Object.entries(api.depts)) {
    const b = el('button', 'wm-dept');
    b.type = 'button';
    b.dataset.dept = id;
    b.style.setProperty('--dc', d.c);
    b.innerHTML = `<span class="wm-dot"></span><span class="wm-dept-name">${esc(d.n)}</span><span class="wm-dept-nums"><b class="wm-dept-here">0</b>／<span class="wm-dept-total">0</span></span><span class="wm-dept-work">工作中 0</span>`;
    deptCards[id] = {
      here: b.querySelector('.wm-dept-here'),
      total: b.querySelector('.wm-dept-total'),
      work: b.querySelector('.wm-dept-work'),
    };
    deptGrid.append(b);
  }

  // ── 右側抽屜 ──
  const drawer = el('aside', 'wm-drawer wm-card');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <button class="wm-close" type="button" aria-label="關閉">×</button>
    <div class="wm-dbar"></div>
    <div class="wm-dhead">
      <div class="wm-avatar wm-avatar-lg"></div>
      <div>
        <div class="wm-dname"></div>
        <div class="wm-dpost"></div>
        <div class="wm-ddept"><span class="wm-dot"></span><span></span></div>
      </div>
    </div>
    <div class="wm-dscroll">
      <div class="wm-field"><div class="wm-flabel">現在在做什麼</div><div class="wm-doing"></div><div class="wm-where"></div></div>
      <div class="wm-field wm-row2">
        <div><div class="wm-flabel">心情</div><div class="wm-mood"></div></div>
        <div><div class="wm-flabel">狀態</div><div class="wm-status"></div></div>
      </div>
      <div class="wm-field"><div class="wm-flabel">需求</div><div class="wm-needs"></div></div>
      <div class="wm-field"><div class="wm-flabel">腦中想法</div><div class="wm-thought"></div></div>
      <div class="wm-field"><div class="wm-flabel">今日日記</div><ol class="wm-diary"></ol></div>
    </div>
    <button class="wm-seat" type="button">看他的座位</button>`;
  const d = {
    bar: drawer.querySelector('.wm-dbar'),
    avatar: drawer.querySelector('.wm-avatar'),
    name: drawer.querySelector('.wm-dname'),
    post: drawer.querySelector('.wm-dpost'),
    dept: drawer.querySelector('.wm-ddept'),
    doing: drawer.querySelector('.wm-doing'),
    where: drawer.querySelector('.wm-where'),
    mood: drawer.querySelector('.wm-mood'),
    status: drawer.querySelector('.wm-status'),
    needs: drawer.querySelector('.wm-needs'),
    thought: drawer.querySelector('.wm-thought'),
    diary: drawer.querySelector('.wm-diary'),
  };
  const needBars = {};
  for (const [key, label] of NEEDS) {
    const row = el('div', `wm-need wm-need-${key}`);
    row.innerHTML = `<span>${label}</span><div class="wm-track"><i></i></div><b>0</b>`;
    needBars[key] = { fill: row.querySelector('i'), num: row.querySelector('b') };
    d.needs.append(row);
  }

  root.append(top, kpis, bottom, drawer);

  // ── 頭像：圖片載不到就退回灰色圓圈＋名字首字 ──
  function avatarHTML(id) {
    const r = rosterById.get(id);
    const src = avatarOf(id);
    const initial = esc((r?.name || '?').slice(0, 1));
    const img = src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : '';
    return `<span class="wm-initial">${initial}</span>${img}`;
  }

  // ── 互動 ──
  function select(id) {
    state.selected = id;
    state.diaryKey = '';
    drawer.classList.toggle('is-open', !!id);
    drawer.setAttribute('aria-hidden', id ? 'false' : 'true');
    root.classList.toggle('wm-has-drawer', !!id);
    if (!id && api.onClose) api.onClose();
    if (id) {
      setHTML(d.avatar, avatarHTML(id));
      setSheet(false);
    }
    update();
  }

  function setSheet(open) {
    state.sheetOpen = open;
    bottom.classList.toggle('is-open', open);
    handle.setAttribute('aria-expanded', String(open));
  }

  q.input.addEventListener('input', () => {
    state.query = q.input.value.trim().toLowerCase();
    renderResults();
  });
  q.input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      q.input.value = '';
      state.query = '';
      renderResults();
    } else if (e.key === 'Enter') {
      const first = q.results.querySelector('[data-id]');
      if (first) first.click();
    }
  });
  q.input.addEventListener('focus', renderResults);
  q.results.addEventListener('mousedown', (e) => e.preventDefault());
  q.results.addEventListener('click', (e) => {
    const item = e.target.closest('[data-id]');
    if (!item) return;
    select(item.dataset.id);
    q.input.blur();
    q.results.hidden = true;
  });
  q.input.addEventListener('blur', () => setTimeout(() => (q.results.hidden = true), 120));

  deptGrid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dept]');
    if (b && api.onDept) { api.onDept(b.dataset.dept); setSheet(false); }
  });
  attnList.addEventListener('click', (e) => {
    const li = e.target.closest('[data-id]');
    if (li) select(li.dataset.id);
  });
  handle.addEventListener('click', () => setSheet(!state.sheetOpen));
  drawer.querySelector('.wm-close').addEventListener('click', () => select(null));
  drawer.querySelector('.wm-seat').addEventListener('click', () => {
    if (state.selected && api.onSelect) api.onSelect(state.selected);
  });
  const onKey = (e) => {
    if (e.key === 'Escape' && state.selected && document.activeElement !== q.input) { e.preventDefault(); select(null); }   // 先關抽屜，不要同時退回全景
  };
  document.addEventListener('keydown', onKey);

  // ── 畫面 ──
  function renderResults() {
    const query = state.query;
    if (!query) {
      q.results.hidden = true;
      setHTML(q.results, '');
      return;
    }
    const hits = api.roster
      .filter((r) => `${r.name} ${r.post}`.toLowerCase().includes(query))
      .slice(0, 8);
    const html = hits.length
      ? hits
          .map((r) => {
            const dep = api.depts[r.dept];
            return `<button type="button" class="wm-result" data-id="${esc(r.id)}" role="option">
              <span class="wm-avatar">${avatarHTML(r.id)}</span>
              <span class="wm-result-text"><b>${esc(r.name)}</b><small>${esc(r.post)}</small></span>
              <span class="wm-dot" style="--dc:${esc(dep?.c || '#bbb')}"></span>
            </button>`;
          })
          .join('')
      : '<div class="wm-empty">找不到符合的人</div>';
    setHTML(q.results, html);
    q.results.hidden = document.activeElement !== q.input;
  }

  function update() {
    const people = api.people() || [];
    const byId = new Map(people.map((p) => [p.id, p]));

    // 時鐘
    const ck = api.clock ? api.clock() : {};
    setText(q.period, ck.period || '');
    setText(q.season, ck.season || '');
    setText(q.clock, ck.text || '');
    q.period.hidden = !ck.period;
    q.season.hidden = !ck.season;

    // KPI
    const present = people.filter(isPresent);
    const working = present.filter((p) => p.live?.status === 'working').length;
    const attention = people.filter(needsAttention);
    const resting = Math.max(0, present.length - working - present.filter(needsAttention).length);
    setText(kpiVal.present, `${present.length}／${api.roster.length}`);
    setText(kpiVal.working, working);
    setText(kpiVal.resting, resting);
    setText(kpiVal.attention, attention.length);
    kpis.querySelector('.wm-kpi-attention').classList.toggle('is-alert', attention.length > 0);

    // 部門
    const tally = {};
    for (const r of api.roster) {
      const t = (tally[r.dept] ||= { total: 0, here: 0, work: 0 });
      t.total++;
      const p = byId.get(r.id);
      if (p && isPresent(p)) t.here++;
      if (p && p.live?.status === 'working') t.work++;
    }
    for (const [id, c] of Object.entries(deptCards)) {
      const t = tally[id] || { total: 0, here: 0, work: 0 };
      setText(c.here, t.here);
      setText(c.total, t.total);
      setText(c.work, `工作中 ${t.work}`);
    }

    // 需要處理（錯誤排前面）
    const attnSorted = attention
      .slice()
      .sort((a, b) => (a.live.status === 'error' ? 0 : 1) - (b.live.status === 'error' ? 0 : 1));
    setHTML(
      attnList,
      attnSorted.length
        ? attnSorted
            .slice(0, 5)
            .map((p) => {
              const r = rosterById.get(p.id);
              const s = p.live.status;
              return `<li data-id="${esc(p.id)}" class="wm-attn-item is-${s}">
                <span class="wm-badge is-${s}">${STATUS[s]}</span>
                <span class="wm-attn-text"><b>${esc(r?.name || p.id)}</b><small>${esc(p.live.message || '')}</small></span>
              </li>`;
            })
            .join('') + (attnSorted.length > 5 ? `<li class="wm-more">還有 ${attnSorted.length - 5} 筆</li>` : '')
        : '<li class="wm-empty">目前沒有要處理的事 ✨</li>'
    );
    setText(sheetSum, `部門 ▴ 　在場 ${present.length} · 工作中 ${working}`);
    handle.classList.toggle('is-alert', attention.length > 0);

    // 抽屜
    if (state.selected) renderDrawer(byId.get(state.selected));
    if (state.query) renderResults();
  }

  function renderDrawer(p) {
    const r = rosterById.get(state.selected) || {};
    const dep = api.depts[r.dept] || { n: '', c: '#bbb' };
    drawer.style.setProperty('--dc', dep.c);
    setText(d.name, r.name || state.selected);
    setText(d.post, r.post || '');
    setText(d.dept.lastElementChild, dep.n);
    if (!p) {
      setText(d.doing, '不在場');
      setText(d.where, '');
      setText(d.mood, '—');
      setHTML(d.status, '');
      setText(d.thought, '');
      setHTML(d.diary, '');
      return;
    }
    setText(d.doing, p.doing || '—');
    setText(d.where, p.where ? `📍 ${p.where}` : '不在場');
    const [moodText, moodEmoji] = p.mood || [];
    setText(d.mood, `${moodEmoji || ''} ${moodText || '—'}`.trim());
    const s = p.live?.status;
    setHTML(
      d.status,
      s ? `<span class="wm-badge is-${s}">${STATUS[s] || esc(s)}</span>${p.live.message ? `<small>${esc(p.live.message)}</small>` : ''}` : '—'
    );
    for (const [key] of NEEDS) {
      const v = Math.max(0, Math.min(1, Number(p.needs?.[key]) || 0));
      const pct = Math.round(v * 100);
      const w = `${pct}%`;
      if (needBars[key].fill.style.width !== w) needBars[key].fill.style.width = w;
      needBars[key].fill.classList.toggle('is-low', key === 'hunger' ? v > 0.75 : v < 0.25);
      setText(needBars[key].num, pct);
    }
    setText(d.thought, p.thought ? `💭 ${p.thought}` : '（放空中）');

    // 日記只在多了新的一筆時重畫，新的在上
    const diary = p.diary || [];
    const key = `${state.selected}:${diary.length}:${diary.at(-1)?.t ?? ''}`;
    if (key !== state.diaryKey) {
      state.diaryKey = key;
      setHTML(
        d.diary,
        diary.length
          ? diary
              .slice()
              .reverse()
              .map((e) => `<li class="wm-entry is-${esc(e.kind || 'note')}"><time>${esc(e.t)}</time><p>${esc(e.text)}</p></li>`)
              .join('')
          : '<li class="wm-empty">今天還沒寫日記</li>'
      );
    }
  }

  // 從手機轉到桌機時收起上拉抽屜
  const mq = window.matchMedia(MOBILE);
  const onMQ = () => setSheet(false);
  mq.addEventListener?.('change', onMQ);

  update();

  return {
    update,
    select,
    destroy() {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener?.('change', onMQ);
      root.innerHTML = '';
      root.classList.remove('wm-ui', 'wm-has-drawer');
    },
  };
}
