import { settings, env, seasons, climates, label, pulse } from './environment.js';
import { moves } from './exercises.js';
import { voices, sound, unlock } from './sound.js';
import { looks } from './boss-reference.js';
import { esc } from './research.js';
const options = (arr) => arr.map((v, i) => '<option value="' + i + '">' + esc(v) + '</option>').join('');
const local = (id) => document.getElementById(id);
function download(href, name) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}
function capture() {
  const root = document.querySelector('main'),
    canvas = document.createElement('canvas');
  canvas.width = root.clientWidth;
  canvas.height = root.clientHeight;
  const c = canvas.getContext('2d'),
    pos = root.getBoundingClientRect();
  c.fillStyle = '#29435a';
  c.fillRect(0, 0, canvas.width, canvas.height);
  for (const el of root.querySelectorAll('canvas')) {
    if (el.hidden || el.parentElement !== root) continue;
    const p = el.getBoundingClientRect();
    c.drawImage(el, p.left - pos.left, p.top - pos.top, p.width, p.height);
  }
  download(canvas.toDataURL(), 'studio-scene.png');
}
export function architect({ state, crew, reset, update, camera, floor, meeting, lesson, spawn, metrics }) {
  const h = local('architect'),
    select = (id) => /** @type {HTMLSelectElement} */ (local(id));
  const params = { key: '主光', rim: '輪廓', ao: '遮蔽', fog: '霧氣', dust: '微塵', exposure: '曝光' };
  const flags = {
    shadows: '陰影',
    ssao: 'SSAO',
    reflection: '螢幕反射',
    pbr: 'PBR',
    effects: '光暈與動態特效',
    holo: '全息名牌',
    reduced: '減少動態及閃爍'
  };
  const lenses = ['全景', '近景', '第一人稱', '跟隨', '肖像', '工位', '會議', '自由', '巡航'];
  let active = false,
    latest = {},
    last = 0,
    samples = [],
    lastReport = 0,
    shoot = false;
  function setup() {
    h.innerHTML = `<div class="row"><strong>建築師控制台</strong><button id="hide">收合</button></div><small>F2 · 沙盒期間不寫入存檔，退出即還原</small><pre id="stats"></pre>
  <div class="row"><button id="snap">截圖</button><button id="json">匯出 QA</button><button id="reset">重置</button></div>
  <details open><summary>世界與運鏡</summary>
  <label>樓層<select id="level">${options(Array.from({ length: 8 }, (_, i) => i + 1 + 'F'))}</select></label>
  <button id="spawn">回出生點</button><label>時間<input id="hour" type="range" min="0" max="23.95" step=".05"></label>
  <label>時速<select id="speed"><option value="0">暫停</option><option value="1">同步</option><option value="60">60×</option><option value="600">600×</option><option value="3600">3600×</option></select></label>
  <label>四季<select id="season">${options(seasons)}</select></label>
  <label>天象<select id="weather">${options(['自動', '晴', ...climates])}</select></label>
  <label>角色<select id="actor">${options(crew.map((a) => a.floor + 'F ' + a.name))}</select></label>
  <label>老闆<select id="look">${options(looks)}</select></label>
  <label>表情<select id="face">${options(['微笑', '瞇眼', '驚訝'])}</select></label>
  <label>鏡頭<select id="lens">${options(lenses)}</select></label><button id="goLens">套用鏡頭</button>
  <button id="callMeeting">會議與任務</button></details>
  <details open><summary>光影與材質</summary><label>畫質<select id="quality">${options(['標準', '精細', '省電'])}</select></label>
  ${Object.entries(params)
    .map(
      ([id, title]) =>
        '<label>' +
        title +
        '<input type="range" id="' +
        id +
        '" min="' +
        (id === 'exposure' ? 0.5 : 0) +
        '" max="2" step=".05"></label>'
    )
    .join('')}
  ${Object.entries(flags)
    .map(([id, title]) => '<label>' + title + '<input type="checkbox" id="' + id + '"></label>')
    .join('')}
  <button id="pulse">粒子與震動</button></details>
  <details open><summary>教練課程</summary><select id="move">${options(moves.map((m) => m.name))}</select>
  <select id="phase">${options(['起始', '發力', '頂峰', '回程'])}</select><select id="flow">${options(['評估', '示範', '跟做'])}</select>
  <button id="run">進入課程</button></details>
  <details open><summary>音場</summary><select id="mix">${options(['一般', '專注', '放鬆', '靜音'])}</select>
  <label>音量<input id="volumeCtl" type="range" min="0" max="1" step=".05"></label>
  <label>殘響<input id="reverb" type="range" min="0" max="1" step=".05"></label>
  <select id="voice">${options(Object.keys(voices))}</select><button id="testSound">試聽</button></details>`;
    local('hide').onclick = toggle;
    local('reset').onclick = () => {
      reset(false);
      Object.assign(env, settings());
      setup();
      update();
    };
    local('snap').onclick = () => {
      shoot = true;
      update();
    };
    local('json').onclick = () =>
      download(
        'data:application/json;charset=utf-8,' +
          encodeURIComponent(JSON.stringify({ settings: env, ...latest }, null, 2)),
        'studio-qa.json'
      );
    select('level').selectedIndex = state.floor - 1;
    select('level').onchange = () => floor(+select('level').value + 1);
    select('actor').selectedIndex = crew.findIndex((a) => a.id === 'boss');
    select('look').selectedIndex = state.bossSuit;
    select('quality').selectedIndex = ['標準', '精細', '省電'].indexOf(state.quality);
    local('goLens').onclick = () =>
      camera(
        lenses[select('lens').selectedIndex],
        crew[select('actor').selectedIndex],
        +select('look').value,
        +select('face').value
      );
    local('spawn').onclick = spawn;
    local('pulse').onclick = () => pulse();
    local('callMeeting').onclick = meeting;
    local('run').onclick = () => lesson(moves[+select('move').value], +select('flow').value, +select('phase').value);
    for (const id of ['hour', 'speed', 'season', ...Object.keys(params), ...Object.keys(flags)]) {
      const el = /** @type {HTMLInputElement} */ (local(id));
      if (id in flags) el.checked = env[id];
      else el.value = env[id];
      el.onchange = () => {
        env[id] = id in flags ? el.checked : +el.value;
        update();
      };
    }
    select('weather').selectedIndex = ['自動', '晴', ...climates].indexOf(env.weather);
    select('weather').onchange = () => {
      env.weather = select('weather').selectedOptions[0].text;
      update();
    };
    select('quality').onchange = () => {
      env.quality = select('quality').selectedOptions[0].text;
      update();
    };
    select('volumeCtl').value = state.audio.volume;
    select('reverb').value = state.audio.reverb;
    const mix = () => {
      state.sound = true;
      state.audio = {
        volume: +select('volumeCtl').value,
        reverb: +select('reverb').value,
        mode: select('mix').selectedOptions[0].text
      };
      unlock(state);
    };
    for (const key of ['volumeCtl', 'reverb', 'mix']) local(key).onchange = mix;
    local('testSound').onclick = () => {
      mix();
      sound(select('voice').selectedOptions[0].text);
    };
  }
  function toggle() {
    active = !active;
    h.hidden = !active;
    document.body.classList.toggle('debug', active);
    if (active) {
      setup();
      samples = [];
      last = 0;
    } else reset(true);
    dispatchEvent(new Event('resize'));
  }
  local('hud').onclick = toggle;
  addEventListener('keydown', (e) => {
    if (e.code === 'F2' && !document.querySelector('dialog[open]')) {
      e.preventDefault();
      toggle();
    }
  });
  if (new URLSearchParams(location.search).has('hud')) toggle();
  return {
    active: () => active,
    frame(t) {
      if (!active) return;
      if (shoot) {
        capture();
        shoot = false;
      }
      if (last && t - last < 1000) {
        samples.push(t - last);
        if (samples.length > 180) samples.shift();
      }
      last = t;
      if (t - lastReport < 400 || !samples.length) return;
      lastReport = t;
      const s = [...samples].sort((a, b) => a - b),
        avg = s.reduce((a, b) => a + b, 0) / s.length,
        p = (q) => s[Math.ceil(s.length * q) - 1],
        m = metrics();
      latest = { ...m, mean: avg, p95: p(0.95), p99: p(0.99) };
      select('level').selectedIndex = state.floor - 1;
      local('stats').textContent = [
        label() + ' · ' + state.floor + 'F · ' + m.mode,
        (1000 / avg).toFixed(1) + ' FPS　均 ' + avg.toFixed(1) + ' ms',
        'p95 ' + p(0.95).toFixed(1) + '　p99 ' + p(0.99).toFixed(1),
        m.calls + ' calls · ' + m.triangles + ' 三角',
        '池 ' + m.instances + ' 件 / ' + m.batches + ' 批',
        'XZ ' + m.x.toFixed(2) + ' ' + m.z.toFixed(2) + '　淨空 ' + m.gap.toFixed(3) + ' m'
      ].join('\n');
    }
  };
}
