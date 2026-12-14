import { esc } from './research.js';
import { blocked, approach, route } from './world.js';
import { sound } from './sound.js';
import { pulse } from './environment.js';
export function seats(items, o) {
  const p = approach(o);
  return [-1, 0, 1, -1.5, 1.5]
    .map((x) => ({ ...p, x: p.x + x, yaw: Math.PI }))
    .filter((s) => !blocked(items, s.x, s.z))
    .slice(0, 3);
}
export function assign(m, people, items) {
  const o = items.find((v) => v.id === m.table);
  const positions = o ? seats(items, o) : [];
  for (const a of people) {
    const k = m.members.indexOf(a.id);
    const dest = m.active && positions[k];
    if (
      !dest &&
      m.active &&
      positions.slice(0, m.members.length).some((s) => Math.hypot(a.home.x - s.x, a.home.z - s.z) < 0.98)
    ) {
      const p = approach(o);
      const spare = [-2, 2, -3, 3]
        .map((dx) => ({ x: p.x + dx, z: p.z + 1 }))
        .find(
          (q) =>
            !blocked(items, q.x, q.z) &&
            people.every((b) => b === a || Math.hypot((b.reserve || b.home).x - q.x, (b.reserve || b.home).z - q.z) > 1)
        );
      if (spare && !a.reserve) {
        a.reserve = spare;
        a.path = route(items, a, spare);
      }
    } else if (a.reserve) {
      a.reserve = null;
      a.path = route(items, a, a.home);
    }
    if (dest) {
      if (!a.meeting) a.path = route(items, a, dest, people);
      a.meeting = { ...dest, speaker: k === m.speaker };
    } else if (a.meeting) {
      a.meeting = null;
      a.path = route(items, a, a.home);
      a.mode = '回工位';
    }
  }
}
export function drawBoard(g, p, w, h) {
  g.fillStyle = '#0b3345';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#236073';
  for (let x = 12; x < w; x += 24) for (let y = 12; y < h; y += 24) g.fillRect(x, y, 2, 2);
  g.lineWidth = 3;
  g.strokeStyle = '#94ffdf';
  g.lineCap = 'round';
  for (const line of p.ink) {
    g.beginPath();
    line.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
    g.stroke();
  }
  g.font = 'bold 17px sans-serif';
  p.cards.forEach((card, i) => {
    g.fillStyle = '#f5d07e';
    g.fillRect(18, 18 + 36 * i, w * 0.49, 30);
    g.fillStyle = '#122c3a';
    g.fillText(card, 28, 39 + 36 * i, w * 0.46);
  });
  p.chart.forEach(([name, n], i) => {
    g.fillStyle = '#55d8bc';
    g.fillRect(w * 0.58, h - 63 - i * 57, n * w * 0.003, 23);
    g.fillStyle = 'white';
    g.fillText(name + ' ' + n + '%', w * 0.58, h - 70 - i * 57);
  });
}
export const blank = () => ({ ink: [], cards: [], chart: [] });
export function conference({ state, people, items, table, show, save, focus }) {
  const m = (state.meetings[state.floor] ??= {
    table: table.id,
    members: [],
    active: false,
    speaker: 0,
    title: '季度研究與風險檢討',
    decisions: [],
    pages: [blank()],
    page: 0
  });
  if(state.floor===4 && sessionStorage.getItem('relay-agenda')){
    const list=JSON.parse(sessionStorage.getItem('relay-votes')||'[]')
    sessionStorage.removeItem('relay-votes')
    if(Array.isArray(list))for(const t of list.slice(0,4)){
      if(typeof t==='string' && !m.decisions.includes(t)) m.decisions.push(t)
    }
  }
  if (!m.active) m.table = table.id;
  const host = items.find((o) => o.id === m.table) || table;
  const capacity = seats(items, host).length;
  const root = show(
    '會議中心 · ' + host.name,
    `<div class="split"><section><label>議程<input id="agenda" maxlength="100"></label><div id="invite" class="grid"></div><div class="row"><button id="call" class="primary">召集與排位</button><button id="speaker">下一位發言</button><button id="hall">回到會場</button></div><p id="status" role="status"></p><label>決策內容<input id="resolution" maxlength="200" aria-label="決策內容"></label><div class="row"><button id="decide">記錄決議</button><button id="dismiss">散會</button></div><ol></ol></section><section><h3>全息白板 · <span id="sheet"></span></h3><canvas id="board" width="684" height="312" style="width:100%;touch-action:none"></canvas><div class="row"><button id="prev">上一頁</button><button id="nextpage">下一頁</button><button id="resetpage">清除此頁</button><button id="chart">專注圖表</button><button id="action">指派巡查</button></div><p>拖曳書寫，切頁自動保存。任務卡會同步到任務牆。</p></section></div>`,
    true
  );
  if(state.floor===4 && new URLSearchParams(location.search).get('station')==='4'){
    const back=document.createElement('button')
    back.id='researchBack'
    back.textContent='← 回研究室 · 讀取決議'
    back.onclick=()=>{save();location.href='../../relay/index.html?zone=2F'}
    root.prepend(back)
  }
  const q = (id) => root.querySelector('#' + id),
    g = q('board').getContext('2d');
  const render = () => {
    const page = m.pages[m.page];
    drawBoard(g, page, 684, 312);
    q('sheet').textContent = m.page + 1 + ' / ' + m.pages.length;
    q('nextpage').disabled = m.page === 19;
    q('prev').disabled = !m.page;
    q('call').disabled = m.active;
    for (const id of ['dismiss', 'speaker', 'chart', 'action', 'decide']) q(id).disabled = !m.active;
    q('invite')
      .querySelectorAll('input')
      .forEach((c) => (c.disabled = m.active));
    q('status').textContent = m.active
      ? m.members
          .map((id, i) => (i === m.speaker ? '▸ ' : '') + (i + 1) + ' 席 ' + people.find((a) => a.id === id).name)
          .join('　')
      : '選擇 1–' + capacity + ' 人';
    root.querySelector('ol').innerHTML = m.decisions.map((t) => '<li>' + esc(t) + '</li>').join('');
  };
  const sync = () => {
    assign(m, people, items);
    save();
    render();
  };
  q('agenda').value = m.title;
  q('agenda').oninput = (e) => {
    m.title = e.target.value;
    save();
  };
  q('invite').innerHTML = people
    .map(
      (a, i) =>
        '<label><input type="checkbox" value="' +
        a.id +
        '" ' +
        ((m.members.length ? m.members.includes(a.id) : i < capacity) ? 'checked' : '') +
        '>' +
        a.name +
        '</label>'
    )
    .join('');
  q('call').onclick = () => {
    const ids = [...q('invite').querySelectorAll(':checked')].map((c) => c.value);
    if (!ids.length || ids.length > capacity) {
      q('status').textContent = '請選擇 1–' + capacity + ' 位與會者';
      return;
    }
    Object.assign(m, { members: ids, speaker: 0, active: true });
    sound('meeting');
    sync();
  };
  q('hall').onclick = () => focus(host);
  q('speaker').onclick = () => {
    m.speaker = (m.speaker + 1) % m.members.length;
    sound('meeting');
    sync();
  };
  q('dismiss').onclick = () => {
    m.active = false;
    sync();
    focus(host);
  };
  q('decide').onclick = () => {
    const v = q('resolution').value.trim();
    if (!v) {
      q('status').textContent = '請先填入決策內容';
      return;
    }
    m.decisions.push(m.title + ' · ' + people.find((a) => a.id === m.members[m.speaker]).name + ' · ' + v);
    q('resolution').value = '';
    sound('finish');
    pulse();
    sync();
  };
  q('prev').onclick = () => {
    m.page--;
    sync();
  };
  q('nextpage').onclick = () => {
    if (m.page === 19) return;
    q('nextpage').disabled = ++m.page === 19;
    m.pages[m.page] ??= blank();
    sync();
  };
  q('resetpage').onclick = () => {
    m.pages[m.page] = blank();
    sync();
  };
  q('chart').onclick = () => {
    m.pages[m.page].chart = m.members.map((id) => {
      const a = people.find((p) => p.id === id);
      return [a.name, a.focus];
    });
    sync();
  };
  q('action').onclick = () => {
    const id = m.members[m.speaker],
      a = people.find((p) => p.id === id),
      page = m.pages[m.page];
    if (!page.cards.includes(a.task)) page.cards.push(a.task);
    if (!state.delegated.includes(id)) state.delegated.push(id);
    sync();
  };
  const pen = (e) => {
    const c = q('board');
    if (!c.hasPointerCapture(e.pointerId)) return;
    const ink = m.pages[m.page].ink.at(-1);
    if (ink.length < 512) ink.push([e.offsetX / c.clientWidth, e.offsetY / c.clientHeight]);
    drawBoard(g, m.pages[m.page], 684, 312);
  };
  q('board').onpointerdown = (e) => {
    const ink = m.pages[m.page].ink;
    if (ink.length >= 100) {
      q('status').textContent = '本頁已滿，請換頁';
      return;
    }
    ink.push([]);
    e.target.setPointerCapture(e.pointerId);
    pen(e);
  };
  q('board').onpointermove = pen;
  q('board').onlostpointercapture = () => save();
  render();
}
