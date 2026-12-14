import { env, daylight, advanceTime, label, stamp, climate, pulse } from './environment.js';
import { architect } from './architect.js';
import { overlay } from './atmosphere.js';
import { assign, conference } from './meeting.js';
import { sound, unlock, orient, soundRoom } from './sound.js';
import { clearance, obstructionLoss } from './passage.js';
import { dress, looks } from './boss-reference.js';
import { behavior } from './world.js';
import { plans, floors, spawn } from './floors.js';
import { avatar, createCrew, advance, restore, approach, slide, distance, route, blocked } from './world.js';
import { drawCrowd } from './crowd.js';
import { portrait } from './actors.js';
import { interior } from './scene.js';
import { createView } from './render.js';
import { research, esc } from './research.js';
import { gallery } from './tour.js';
import { coach } from './coach.js';

const $ = (id) => document.getElementById(id),
  canvas = $('world'),
  panel = /** @type {HTMLDialogElement} */ ($('panel'));
const crew = createCrew(),
  player = avatar(),
  key = 'quantdesk.office.v1',
  keys = new Set();
let storage;
try {
  storage = localStorage;
} catch {}
const state = restore(storage, key);
const sky = overlay($('sky')),
  boss = crew.find((a) => a.id === 'boss');
let hud,
  worldStamp,
  stepSound = 0,
  ambience = -10,
  speed = 0,
  free = { ...spawn },
  lastKey = 0,
  shadowState,
  savedEnv;
let cost = 0, sample = 0, slow = 0;
function rebuild() {
  worldStamp = stamp();
  // 只在轉場重建時降畫質，避免使固定鏡頭背景快取失效。
  const light = state.quality === '標準' && ([2, 4].includes(level.n) || slow >= 2);
  view.build(level, light ? { ...state, quality: '省電' } : state, interior);
}
function join(a) {
  if (!people.includes(a)) {
    people.push(a);
    Object.assign(a, { x: 1, z: 7.5, path: [], sit: 0, visiting: true });
  }
}
function meeting(table = items.find((o) => o.kind === 'meeting')) {
  if (!table) {
    change(4, false);
    table = items.find((o) => o.kind === 'meeting');
  }
  conference({
    state,
    people,
    items,
    table,
    show,
    save,
    focus: (o) => {
      rebuild();
      inspect(o);
    }
  });
}
let frames = 0,
  inspection = null;
let mode = '全景',
  angle = 0.19,
  zoom = 1,
  level,
  people,
  items,
  near,
  path = [],
  dest = null,
  talking = '',
  view;
let clock = 0,
  prev = 0,
  autocue = '',
  lastPaint = 0,
  hintUntil = 0,
  stop,
  portraitActor,
  waiting = 0;
function save() {
  if (hud?.active()) return true;
  try {
    if (state.readOnly) throw Error();
    storage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    $('notice').textContent = '本機存檔無法寫入，已保留原檔。';
    return false;
  }
}
function hint(text) {
  $('hint').textContent = text;
  hintUntil = performance.now() + 4400;
}
function close() {
  const board = !!$('board') && panel.open;
  stop?.();
  stop = null;
  keys.clear();
  if (board) rebuild();
  talking = '';
  panel.close();
  $('body').replaceChildren();
  prev = 0;
}
function show(title, html, wide = false) {
  stop?.();
  stop = null;
  keys.clear();
  $('heading').textContent = title;
  panel.classList.toggle('wide', wide);
  const root = document.createElement('div');
  root.innerHTML = html;
  $('body').replaceChildren(root);
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  return root;
}
$('close').onclick = close;
panel.oncancel = (e) => {
  e.preventDefault();
  close();
};
const { openDesk, openLibrary } = research({
  show,
  state,
  save,
  onStop: (fn) => {
    stop = fn;
  }
});
const gym = coach({
  state,
  show,
  save,
  close,
  onStop: (fn) => {
    stop = fn;
  }
});
function buttons(root, actions) {
  root.replaceChildren();
  for (const [name, fn] of actions) {
    const btn = document.createElement('button');
    btn.textContent = name;
    btn.onclick = () => fn();
    root.append(btn);
  }
}
function change(n, welcome = true) {
  close();
  for (const a of crew) if (a.visiting) Object.assign(a, a.home, { visiting: false });
  soundRoom(n);
  if (level) {
    sound('lift');
    sound('door', 1);
  }
  ambience = clock - 10;
  speed = 0;
  dress(boss, state.bossSuit);
  level = floors[n - 1];
  state.floor = n;
  delete state.room;
  items = plans[n - 1];
  people = crew.filter((a) => a.floor === n);
  if (state.meetings[n]) assign(state.meetings[n], people, items);
  inspection = null;
  Object.assign(player, spawn, { moving: false });
  mode = '全景';
  angle = 0.16;
  zoom = 1;
  path = [];
  dest = null;
  near = null;
  autocue = '';
  portraitActor = null;
  $('title').textContent = level.name;
  $('en').textContent = level.en;
  $('number').textContent = n + 'F';
  $('view').textContent = '近景';
  $('light').textContent = state.light;
  rebuild();
  const actions = [
    [
      ['大樓導覽', tour],
      ['任務牆', tasks],
      ['公告', () => interact(items[4])]
    ],
    [
      ['QuantDesk', openDesk],
      ['行情牆', openDesk],
      ['投研會議', () => interact(items[10])]
    ],
    [
      ['查書', openLibrary],
      ['金融 AI 工作台', openDesk],
      ['研究筆記', openDesk]
    ],
    [
      ['專案牆', tasks],
      ['決策白板', () => interact(items[4])],
      ['會議室', () => interact(items[5])]
    ],
    [
      ['任務看板', tasks],
      ['監控牆', monitor],
      ['協作區', () => interact(items[10])]
    ],
    [
      ['教練課程', () => gym.greet()],
      ['器材一覽', gym.catalog],
      ['訓練紀錄', gym.summary]
    ],
    [
      ['點杯咖啡', () => interact(items[2])],
      ['本週活動', () => interact(items[4])],
      ['展覽', () => gallery(show, floors, change, state.reduced)]
    ],
    [
      ['與老闆交談', () => talk(crew.find((a) => a.id === 'boss'))],
      ['整棟總覽', map],
      ['決策桌', () => interact(items[7])]
    ]
  ];
  if (n === 4) actions[3].push(['召集會議', () => meeting()]);
  buttons($('shortcuts'), actions[n - 1]);
  save();
  hint(n === 6 ? '舉岳人在入口等你，課程可隨時暫停。' : '點選設施或同事，點地面自動尋路');
  paint(0);
  if (n === 6 && welcome) gym.greet();
}
function tour() {
  const root = show(
    '公司導覽',
    '<p>從接待中心出發，點樓層搭電梯。進入近景後可用滾輪縮放，點設施直接查看內容。</p><div class="grid"></div>'
  );
  buttons(
    root.querySelector('.grid'),
    floors.map((f) => [f.n + 'F　' + f.name, () => change(f.n)])
  );
}
function monitor() {
  const m = view.metrics();
  show(
    '監控牆 · 本機繪圖',
    '<p>常駐 ' +
      crew.length +
      ' 人，目前繪製 ' +
      people.length +
      ' 人</p><div class="card">' +
      m.calls +
      ' 次繪圖 · ' +
      m.triangles +
      ' 三角形<br>' +
      m.materials +
      ' 材質 · ' +
      m.textures +
      ' 貼圖</div>'
  );
}
function mini(c) {
  const g = c.getContext('2d'),
    w = c.width,
    h = c.height,
    X = (x) => ((x + 14) * w) / 28,
    Z = (z) => ((z + 9) * h) / 18;
  g.clearRect(0, 0, w, h);
  for (const o of items) {
    g.fillStyle = o.kind === 'lift' || o.kind === 'stairs' ? '#eec16d' : '#537783';
    g.fillRect(X(o.x - o.w / 2), Z(o.z - o.d / 2), (o.w * w) / 28, (o.d * h) / 18);
    if (w > 400) {
      g.font = 'bold 18px sans-serif';
      g.fillStyle = 'white';
      g.textAlign = 'center';
      g.fillText(o.name, X(o.x), Z(o.z) + 4, (o.w * w) / 28 - 4);
    }
  }
  for (const a of [...people, player]) {
    g.fillStyle = a === player ? '#ffb853' : a.id === 'boss' ? '#f69496' : '#8ce8d2';
    g.beginPath();
    g.arc(X(a.x), Z(a.z), a === player ? 8 : 4, 0, 7);
    g.fill();
  }
}
function inspect(o) {
  close();
  inspection = o;
  portraitActor = null;
  mode = '設施';
  angle = 0.18;
  zoom = 1;
  $('view').textContent = '全景';
  hint(o.name + ' · 點擊近景互動');
  paint(0);
}
function map() {
  const n = level.n;
  const root = show(
    '電梯與樓層地圖',
    '<div class="split"><section><div class="grid" id="levels"></div><div class="row"><button id="down">樓梯 ↓</button><button id="up">樓梯 ↑</button></div></section><section><p>' +
      n +
      'F · ' +
      level.name +
      '　' +
      people.length +
      ' 人</p><canvas id="bigmap" width="840" height="540"></canvas><small>橘點為目前位置，綠點為同事。點地圖選取目的地。</small><div id="places" class="strip"></div><label>設施特寫<select id="inspect"><option value="">選擇位置</option></select></label></section></div>',
    true
  );
  buttons(
    $('levels'),
    floors.map((f) => [f.n + 'F　' + f.name, () => change(f.n)])
  );
  $('levels').children[n - 1].className = 'active';
  $('down').toggleAttribute('disabled', n === 1);
  $('up').toggleAttribute('disabled', n === 8);
  $('down').onclick = () => change(n - 1);
  $('up').onclick = () => change(n + 1);
  mini($('bigmap'));
  $('bigmap').onclick = (e) => {
    const c = $('bigmap'),
      p = { x: (e.offsetX / c.clientWidth) * 28 - 14, z: (e.offsetY / c.clientHeight) * 18 - 9 };
    const o = items.find((a) => Math.abs(p.x - a.x) < a.w / 2 && Math.abs(p.z - a.z) < a.d / 2);
    close();
    go(o ? approach(o) : p, o);
  };
  for (const o of items.slice(2)) $('inspect').append(new Option(o.name, o.id));
  $('inspect').onchange = (e) => {
    const o = items.find((i) => i.id === e.target['value']);
    if (o) inspect(o);
  };
  buttons(
    root.querySelector('#places'),
    items.slice(2).map((o) => [
      o.name,
      () => {
        close();
        go(approach(o), o);
      }
    ])
  );
}
function groupPhoto() {
  const root = show(
    '全員合照 · 100 人',
    '<canvas id="photo"></canvas><div class="row"><button>查詢名冊</button></div>',
    true
  );
  let handle;
  const render = (time) => {
    drawCrowd($('photo'), crew, view, state.reduced ? 0 : time / 1000, true);
    frames++;
    handle = requestAnimationFrame(render);
  };
  render(0);
  stop = () => cancelAnimationFrame(handle);
  root.querySelector('button').onclick = directory;
}
function directory() {
  const root = show(
    '常駐名冊 · ' + crew.length + ' 人',
    '<p>每層人數　' +
      floors.map((f) => f.n + 'F ' + crew.filter((a) => a.floor === f.n).length).join('　') +
      '</p><input type="search" aria-label="姓名、職稱、樓層或 ID" title="姓名、職稱、樓層或 ID"><div class="grid" id="directory"></div>',
    true
  );
  const photo = document.createElement('button');
  photo.textContent = '全員合照';
  photo.onclick = groupPhoto;
  root.prepend(photo);
  const search = root.querySelector('input');
  search.oninput = () => {
    const list = crew.filter((a) =>
      [a.name, a.title, a.workplace, a.id].join('').toLowerCase().includes(search.value.toLowerCase())
    );
    $('directory').innerHTML =
      list
        .map(
          (a) =>
            '<button data-id="' +
            a.id +
            '"><b>' +
            a.name +
            ' · ' +
            esc(a.title) +
            '</b><small>' +
            a.workplace +
            ' · ' +
            a.id +
            '</small></button>'
        )
        .join('') || '找不到同事';
  };
  search.dispatchEvent(new Event('input'));
  $('directory').onclick = (e) => {
    const id = /** @type {Element} */ (e.target).closest('button')?.dataset.id;
    if (id) {
      const a = crew.find((a) => a.id === id);
      if (a.floor !== level.n) change(a.floor, false);
      talk(a);
    }
  };
}
function tasks() {
  const root = show(
    '任務看板 · ' + state.done.length + ' / 100',
    '<p>與同事接洽後，巡查指定位置，再向本人回報。</p><div class="grid"></div>'
  );
  buttons(
    root.querySelector('.grid'),
    people.map((a) => [
      (state.delegated.includes(a.id) ? '白板 · ' : '') +
        (state.done.includes(a.id) ? '✓ ' : '') +
        a.name +
        ' · ' +
        a.seat.name,
      () => talk(a)
    ])
  );
}
function talk(a) {
  talking = a.id;
  a.mode = '交談';
  const done = state.done.includes(a.id),
    checked = state.visited.includes(a.seat.id);
  const root = show(
    a.name + ' · ' + a.title,
    '<span class="badge">' +
      a.workplace +
      ' · 搭檔 ' +
      a.buddy +
      '</span><p>' +
      esc(a.personality) +
      ' · ' +
      a.shift +
      '–' +
      (a.shift + 9) +
      ' 時值班</p><h3>「' +
      esc(a.line) +
      '」</h3><p>專長　' +
      esc(a.specialty) +
      '</p><div class="card">' +
      (done ? '✓ 本次巡查已結案' : a.task) +
      '</div><div class="row"></div>'
  );
  const actions = [
    [
      '看近照',
      () => {
        close();
        inspection = null;
        portraitActor = a;
        mode = '肖像';
        angle = 0;
        zoom = 1;
        $('view').textContent = '全景';
        hint(a.name + ' · 用 ↶ ↷ 查看不同角度');
      }
    ]
  ];
  if (!done)
    actions.push(
      checked
        ? [
            '回報完成',
            () => {
              state.done.push(a.id);
              sound('finish');
              pulse();
              state.stats.經驗 += Date.now() < state.bonusUntil ? 11 : 10;
              save();
              talk(a);
            }
          ]
        : [
            '前往工位',
            () => {
              close();
              go(approach(a.seat), a.seat);
            }
          ]
    );
  if (a.id === 'boss')
    for (const [i, name] of looks.entries())
      actions.push([
        name,
        () => {
          state.bossSuit = i;
          dress(a, i);
          save();
          root.querySelector('button').click();
        }
      ]);
  if (a.id === 'boss')
    actions.push([
      '巡樓同行',
      () => {
        const next = (level.n % 8) + 1;
        change(next, false);
        if (next === 8) return;
        join(a);
        hint('大掌錨正在陪你巡樓');
      }
    ]);
  buttons(root.querySelector('.row'), actions);
}
function interact(o) {
  if (!o) return;
  if (o.appearance) return talk(o);
  sound(o.kind === 'shelf' ? 'page' : 'key', o.x - player.x, o.z - player.z, obstructionLoss(items, player, o));
  if (!state.visited.includes(o.id)) {
    state.visited.push(o.id);
    save();
  }
  if (['lift', 'stairs'].includes(o.kind) || o.name === '整棟總覽') return map();
  if (o.kind === 'meeting' || o.name === '決策白板' || o.name === '季度簡報')
    return meeting(o.kind === 'meeting' ? o : undefined);
  if (level.n === 7 && o.kind === 'art') return gallery(show, floors, change, state.reduced);
  if (o.id === 'fuel') return openLibrary('營養');
  if (o.id === 'locker') return gym.summary();
  if (level.n === 6) return o.kind === 'machine' ? gym.greet(o.id) : gym.greet();
  if (o.name === '老闆專席') return talk(crew.find((a) => a.id === 'boss'));
  if (o.kind === 'shelf' || (o.kind === 'reading' && o.name !== '研究筆記'))
    return openLibrary(o.name === '運動科學' ? '運動科學' : '');
  if ([2, 3].includes(level.n) && o.kind !== 'meeting' && o.kind !== 'sofa') return openDesk();
  if (o.name === '任務牆' || o.name === '任務看板') return tasks();
  if (o.kind === 'guide' || o.name.includes('導覽') || o.name === '接待中心') return tour();
  if (o.kind === 'rack' || o.name === '監控牆') return monitor();
  const topic = o.name.includes('公告')
    ? '今日開放八層。新訪客請至接待中心登記，6F 提供教練入門課。'
    : o.kind === 'meeting' || o.kind === 'board'
      ? '依序記錄提案、反證、風險及決議。僅存於此瀏覽器。'
      : o.kind === 'counter'
        ? '本日供應手沖咖啡、花茶和氣泡水。留下想要的飲品。'
        : o.kind === 'art'
          ? '展品以港灣燈火和市場波動為靈感。留下參觀心得。'
          : '記錄這個位置的使用安排，或留下工作便箋。';
  const root = show(
    o.name,
    '<p>' +
      topic +
      '</p><textarea rows="4" aria-label="工作便箋" maxlength="800"></textarea><div class="row"><button class="primary">儲存紀錄</button><button>工位名冊</button></div>'
  );
  root.querySelector('textarea').value = state.board[o.id] || '';
  buttons(root.querySelector('.row'), [
    [
      '儲存紀錄',
      () => {
        state.board[o.id] = root.querySelector('textarea').value;
        save();
        close();
        hint('已更新 ' + o.name);
      }
    ],
    ['工位名冊', tasks]
  ]);
}
function go(to, o) {
  dest = o;
  waiting = 0;
  const obstacles = items.concat(people.map((a) => ({ ...a, w: 0.94, d: 0.94 })));
  path = route(obstacles, player, to);
  if (!path.length) path = route(items, player, to);
  if (!path.length) {
    if (o && distance(player, to) < 1) interact(o);
    else hint('請選走道上的位置');
    dest = null;
  }
}
function toggle() {
  inspection = null;
  mode = mode === '全景' ? '近景' : '全景';
  portraitActor = null;
  angle = 0.16;
  zoom = 1;
  $('view').textContent = mode === '全景' ? '近景' : '全景';
}
function options() {
  const root = show(
    '顯示與操作',
    '<label>畫質<select><option>標準</option><option>省電</option><option>精細</option></select></label><p><label><span><input type="checkbox"> 減少動態</span></label><label><span><input id="sound" type="checkbox"> 設施定位音效</span></label></p><p>鍵盤或方向按鈕移動，E 互動，M 地圖，V 切換鏡頭。可點地面移動或直接點設施，滾輪縮放。</p><p>遊戲進度只保存在此瀏覽器，與 QuantDesk 帳務分開。</p><button>套用設定</button>'
  );
  const quality = root.querySelector('select'),
    motion = root.querySelector('input');
  const soundPanel = document.createElement('div');
  soundPanel.innerHTML =
    '<label>音場<select id="preset"><option>一般</option><option>專注</option><option>放鬆</option><option>靜音</option></select></label><label>音量<input type="range" min="0" max="1" step=".05"></label><label>殘響<input type="range" min="0" max="1" step=".05"></label><label>全息名牌<input type="checkbox"></label>';
  root.querySelector('button').before(soundPanel);
  const [volume, echo, holo] = soundPanel.querySelectorAll('input'),
    preset = soundPanel.querySelector('select');
  volume.value = String(state.audio.volume);
  echo.value = String(state.audio.reverb);
  preset.value = state.audio.mode;
  holo.checked = env.holo;
  quality.value = state.quality;
  motion.checked = state.reduced;
  root.querySelectorAll('input')[1].checked = state.sound;
  root.querySelector('button').onclick = () => {
    state.audio = { mode: preset.value, volume: +volume.value, reverb: +echo.value };
    state.holo = env.holo = holo.checked;
    state.sound = root.querySelectorAll('input')[1].checked;
    unlock(state);
    sound('key');
    state.quality = quality.value;
    state.reduced = motion.checked;
    save();
    close();
    rebuild();
  };
}
function movement(dt) {
  let x = +keys.has('ArrowRight') - +keys.has('ArrowLeft'),
    z = +keys.has('ArrowDown') - +keys.has('ArrowUp');
  const length = Math.hypot(x, z);
  speed = Math.min(4, speed + dt * 15);
  if (mode === '自由') {
    free.x = Math.max(-13, Math.min(13, free.x + x * dt * 5));
    free.z = Math.max(-8, Math.min(8, free.z + z * dt * 5));
    player.moving = false;
    return;
  }
  if (!length) speed = 0;
  player.moving = false;
  if (length) {
    path = [];
    dest = null;
    const c = Math.cos(angle),
      s = Math.sin(angle),
      step = (dt * speed) / length;
    player.moving = !!slide(player, (x * c + z * s) * step, (z * c - x * s) * step, items, people);
  } else if (path.length) {
    const p = path[0],
      d = distance(player, p),
      v = Math.min(d, 4.5 * dt) / (d || 1);
    player.moving = !!slide(player, (p.x - player.x) * v, (p.z - player.z) * v, items, people);
    if (distance(player, p) < 0.03) path.shift();
    if (!player.moving) waiting += dt;
    else waiting = 0;
    if (waiting > 0.5) {
      path = [];
      hint('同事正在這裡，請稍候或直接點選');
    }
    if (!path.length && dest) {
      if (distance(player, approach(dest)) < 1.6) interact(dest);
      dest = null;
    }
  }
  if (player.moving && ['肖像', '設施'].includes(mode)) toggle();
  const candidates = items
    .map((o) => ({ o, d: distance(player, approach(o)) }))
    .concat(people.map((o) => ({ o, d: distance(player, o) })))
    .sort((a, b) => a.d - b.d);
  const held = near?.appearance && distance(player, near) < 4;
  near = candidates[0].d < 2 ? candidates[0].o : held ? near : null;
  if (inspection) near = inspection;
  if (mode === '肖像') near = null;
  const prompt = near ? 'E　' + near.name : '';
  if ($('near').textContent !== prompt) $('near').textContent = prompt;
  if (level.n === 6 && near?.kind === 'machine' && autocue !== near.id && player.moving && !path.length) {
    autocue = near.id;
    gym.greet(near.id);
  }
}
// Optional main-thread timings. WebGL submission may include driver stalls.
const perf = new URLSearchParams(location.search).has('metrics')
  ? { samples: 0, simulation: 0, webgl: 0, overlay: 0 }
  : null;
let radarTime = -1000;
function paint(dt) {
  if (dt > 0 && !document.hidden) {
    cost += dt;
    if (++sample === 48) {
      slow = cost > 0.018 * sample ? slow + 1 : 0;
      sample = cost = 0;
    }
  }
  const t0 = perf ? performance.now() : 0;
  view.frame(
    mode === '自由' ? free : portraitActor || inspection || player,
    mode,
    mode === '巡航' && !env.reduced ? angle + 0.32 * Math.sin(clock * 0.3) : angle,
    zoom,
    (b, inFrame) => {
      const t = state.reduced ? 0 : clock;
      for (const a of people)
        if ((mode !== '肖像' || portraitActor === a) && inFrame(a)) portrait(b, a, t, mode === '肖像', env.quality === '省電' && distance(a, inspection || player) > 5);
      if (!['肖像', '第一人稱'].includes(mode) && inFrame(player)) portrait(b, player, t);
    },
    dt
  );
  frames++;
  const t1 = perf ? performance.now() : 0;
  $('crowd').hidden = mode !== '全景';
  if (mode === '全景') drawCrowd($('crowd'), [...people, player], view, state.reduced ? 0 : clock);
  sky(view, state.reduced ? 0 : clock, people, items, portraitActor || inspection || player, level.n, mode);
  const pos = view.screen(player.x, 2.54, player.z),
    p = $('pointer');
  p.hidden = mode === '第一人稱' || mode === '肖像' || mode === '設施' || !pos.visible;
  p.style.left = pos.x + 'px';
  p.style.top = pos.y - 18 + 'px';
  if (!dt || performance.now() - radarTime > 100) {
    mini($('radar').firstChild);
    radarTime = performance.now();
  }
  lastPaint = performance.now();
  if (perf) {
    perf.samples++;
    perf.webgl += t1 - t0;
    perf.overlay += lastPaint - t1;
  }
}
function tick(time) {
  const dt = Math.min(0.1, Math.max(0, (time - (prev || time)) / 1000));
  prev = time;
  if (!panel.open) {
    const t0 = perf ? performance.now() : 0;
    clock += dt;
    movement(dt);
    const hour = advanceTime(dt);
    if (worldStamp !== stamp()) rebuild();
    timeLabel();
    for (const a of people) behavior(a, clock, hour, env.season, state);
    orient(angle);
    if (player.walk - stepSound > 0.58) {
      sound('step');
      stepSound = player.walk;
    }
    if (clock - ambience > 2.55) {
      ambience = clock;
      sound('room', daylight().azimuth * 2, daylight().night ? 4 : 1);
      sound({ 花粉: 'pollen', 雪: 'snow', 雨: 'rain', 落葉: 'leaf' }[climate()], 0, 4);
    }
    if (state.sound && clock - lastKey > 0.71) {
      lastKey = clock;
      const a = people.find((a) => distance(a, player) < 7 && ['閱讀', '操作電腦', '會議', '健身'].includes(a.mode));
      if (a)
        sound(
          { 閱讀: 'page', 操作電腦: 'type', 會議: 'meeting', 健身: 'weight' }[a.mode],
          a.x - player.x,
          a.z - player.z,
          obstructionLoss(items, player, a)
        );
    }
    if (!state.reduced)
      advance(
        people.filter((a) => a !== portraitActor || mode !== '肖像'),
        player,
        items,
        clock,
        dt,
        talking,
        hour
      );
    if (perf) perf.simulation += performance.now() - t0;
    if (!state.reduced || player.moving || time - lastPaint > 200) {
      paint(dt);
      hud?.frame(time);
    }
    if (time > hintUntil && $('hint').textContent) $('hint').textContent = '';
  }
  requestAnimationFrame(tick);
}
$('roster').onclick = directory;
$('map').onclick = $('radar').onclick = map;
$('view').onclick = toggle;
$('options').onclick = options;
$('near').onclick = () => interact(near);
$('light').onclick = () => {
  state.light = daylight().night ? '白天' : '夜晚';
  env.hour = state.light === '白天' ? 12 : 21;
  $('light').textContent = state.light;
  save();
  rebuild();
};
for (const [id, sign] of [
  ['left', -1],
  ['right', 1]
])
  $(id).onclick = () => {
    angle += Number(sign) * (mode === '肖像' ? Math.PI / 2 : 0.28);
  };
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom = Math.max(0.8, Math.min(2, zoom * Math.exp(-e.deltaY * 0.001)));
};
canvas.onclick = (e) => {
  if (mode === '肖像') return toggle();
  if (mode === '設施') return interact(inspection);
  const at = { x: e.offsetX, z: e.offsetY };
  const hit = (o, y, r) => {
    const q = view.screen(o.x, y, o.z);
    return q.visible && distance(at, { x: q.x, z: q.y }) < r;
  };
  const a = people.find((a) => hit(a, 1.2, mode === '全景' ? 14 : 27));
  if (a) return talk(a);
  const p = view.ground(e.offsetX, e.offsetY);
  if (!p) return;
  const o = items.find(
    (o) => Math.abs(p.x - o.x) < o.w / 2 + 0.11 && p.z >= o.z - o.d / 2 - 1.22 && p.z <= o.z + o.d / 2
  );
  if (o) interact(o);
  else if (!blocked(items, p.x, p.z)) go(p);
};
const code = (e) => ({ KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' })[e.code] || e.code;
window.onkeydown = (e) => {
  if (
    panel.open ||
    (e.target instanceof Element && e.target.closest('aside') && ['INPUT', 'SELECT'].includes(e.target.tagName)) ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey
  )
    return;
  if (code(e).startsWith('Arrow')) {
    keys.add(code(e));
    e.preventDefault();
  }
  if (e.repeat) return;
  if (e.code === 'KeyM') map();
  if (e.code === 'KeyV') toggle();
  if (e.code === 'KeyE') interact(near);
};
window.onkeyup = (e) => keys.delete(code(e));
window.onblur = () => keys.clear();
document.querySelectorAll('[data-dir]').forEach((btn) => {
  if (!(btn instanceof HTMLButtonElement)) return;
  btn.onpointerdown = (e) => {
    btn.setPointerCapture(e.pointerId);
    keys.add(btn.dataset.dir);
  };
  btn.onlostpointercapture = () => keys.delete(btn.dataset.dir);
});
function timeLabel() {
  const v = '臺北 · ' + label();
  if ($('clock').textContent !== v) $('clock').textContent = v;
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (state.sound) unlock(state);
    if (e.target instanceof Element && e.target.closest('button'))
      sound(e.target.closest('[data-book]') ? 'page' : 'key');
  },
  { capture: true }
);
document.addEventListener('keydown', (e) => {
  if (state.sound && !e.repeat) {
    unlock(state);
    sound('type');
  }
});
canvas.onpointermove = (e) => {
  const pos = view.ground(e.offsetX, e.offsetY);
  if (!pos) return;
  const item = items.find((o) => Math.abs(o.x - pos.x) < o.w / 2 && Math.abs(o.z - pos.z) < o.d / 2);
  canvas.title = item?.name || '前往這裡';
  canvas.style.cursor = item ? 'pointer' : 'crosshair';
};
try {
  env.holo = !!state.holo;
  state.reduced ??= matchMedia('(prefers-reduced-motion: reduce)').matches;
  timeLabel();
  if (state.light !== '自動') env.hour = state.light === '白天' ? 12 : 21;
  view = createView(canvas);
  window.onresize = () => {
    view.resize();
    paint(0);
  };
  const incoming = new URLSearchParams(location.search);
  const link = Number(incoming.get('station'));
  if (link && floors[link - 1]) {
    if (link === 8 && ['0','1','2'].includes(incoming.get('outfit'))) state.bossSuit = Number(incoming.get('outfit'));
    change(link, false);
    save();
    const back = document.querySelector('a.brand');
    if (!(back instanceof HTMLAnchorElement)) throw Error('缺少研究入口');
    back.href = '../../relay/index.html?zone=' + (link === 4 ? '2F' : link === 6 ? '7F' : '8F');
    back.title = '返回研究工作區';
    back.textContent = '← 返回研究';
    if (link === 4) {
      const topic = sessionStorage.getItem('relay-agenda');
      if (topic) {
        meeting();
        const agenda = $('agenda');
        if (agenda instanceof HTMLInputElement) {
          agenda.value = topic;
          agenda.dispatchEvent(new Event('input'));
          sessionStorage.removeItem('relay-agenda');
        }
      }
    }
  } else change(state.floor);
  const snapshot = () => {
    shadowState = structuredClone(state);
    savedEnv = { ...env };
  };
  $('hud').addEventListener('click', () => {
    if (!hud?.active()) snapshot();
  });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.code === 'F2' && !hud?.active()) snapshot();
    },
    { capture: true }
  );
  snapshot();
  hud = architect({
    state,
    crew,
    reset(exit) {
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, structuredClone(shadowState));
      Object.assign(env, savedEnv);
      boss.expression = 0;
      change(state.floor, false);
      unlock(state);
    },
    update() {
      state.quality = env.quality;
      state.reduced = env.reduced;
      rebuild();
      paint(0);
    },
    spawn() {
      Object.assign(player, spawn);
      path = [];
      dest = null;
      paint(0);
    },
    floor: (n) => change(n, false),
    meeting: () => meeting(),
    camera(lens, a, outfit, face) {
      if (['跟隨', '肖像', '工位'].includes(lens) && a.floor !== level.n) {
        if (a === boss && lens !== '工位') join(a);
        else change(a.floor, false);
      }
      dress(boss, outfit);
      a.expression = face;
      if (lens === '工位') return inspect(a.seat);
      if (lens === '會議') {
        if (!items.some((o) => o.kind === 'meeting')) change(4, false);
        return inspect(
          items.find((o) => o.id === state.meetings[level.n]?.table) || items.find((o) => o.kind === 'meeting')
        );
      }
      free = { x: player.x, z: player.z };
      portraitActor = ['肖像', '跟隨'].includes(lens) ? a : null;
      inspection = null;
      angle = lens === '肖像' ? 0 : 0.16;
      mode = lens;
      zoom = 1;
      $('view').textContent = lens === '全景' ? '近景' : '全景';
      paint(0);
    },
    lesson(m, flow, phase) {
      change(6, false);
      gym.greet(m.id);
      if (flow && !$('begin').hasAttribute('disabled')) {
        $('begin').click();
        $('three').click();
        if (flow === 2) $('practice').click();
        document.querySelector('[data-frame="' + phase + '"]')['click']();
      }
    },
    metrics: () => ({ ...view.metrics(), mode, x: player.x, z: player.z, gap: clearance(items, player, player) })
  });
  requestAnimationFrame(tick);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    hint('顯示裝置重設中…');
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  if (perf)
    window.officeMetrics = () => ({
      ...view.metrics(),
      costs: { ...perf },
      frame: frames,
      residents: crew.length,
      drawn: panel.open && $('photo') ? 100 : people.length,
      player: { x: player.x, z: player.z }
    });
} catch (error) {
  $('hint').textContent = '3D 場景載入失敗，請確認可使用 WebGL 2 並重新整理。';
  console.error(error);
}
