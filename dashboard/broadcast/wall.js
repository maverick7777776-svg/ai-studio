import { sample, parse, readAt, nextEvent } from './series.js';
const KEY = 'yuyu.broadcast.18.v1';
const fmt = (n) => String(+n.toPrecision(7));
const presenter = `<svg viewBox="0 0 192 260" aria-label="分析師在播報牆前解說" class="analyst">
<defs><linearGradient id="coat"><stop stop-color="#406389"/><stop offset="1" stop-color="#152b4c"/></linearGradient></defs>
<ellipse cx="76" cy="251" rx="53" ry="7" fill="#031120" opacity=".6"/>
<path fill="#101f39" d="M47 149H99L107 242H82L71 178L61 242H36Z"/>
<path fill="#0a1020" d="M36 237H61L70 250H30ZM82 237H107L120 250H80Z"/>
<path fill="#ffcead" d="M61 62H86V101H61Z"/>
<path fill="#d8f4ff" d="M49 84L73 96L93 84L101 160H46Z"/>
<path fill="url(#coat)" d="M60 79L38 87Q26 91 23 114L19 152L37 159L44 125L40 168L73 170L74 126L91 169L107 166L101 112L117 137L134 122L110 88L89 80L73 124Z"/>
<path fill="#5c7c9a" d="M60 79L48 88L59 96L53 100L74 128ZM90 80L101 92L92 97L96 101L74 128Z"/>
<path d="M70 95L79 95L75 101L78 112L73 122L68 109L72 101Z" fill="#31d9bf"/>
<path d="M39 41Q38 11 72 12Q108 10 107 41L103 61Q96 80 76 80Q52 80 46 58L40 57Z" fill="#ffc79f"/>
<path d="M45 59Q27 38 41 20Q49 8 67 10Q96 -3 113 22L107 45L99 32Q87 34 76 23Q68 36 52 38L50 55Z" fill="#132439"/>
<path d="M43 21Q61 9 79 12" stroke="#537699" stroke-width="4" fill="none"/>
<g stroke="#273953" fill="none" stroke-width="2"><rect x="56" y="41" width="21" height="14" rx="6"/><rect x="83" y="41" width="21" height="14" rx="6"/><path d="M77 46H83M55 44L46 40"/></g>
<circle cx="68" cy="47" r="2.7"/><circle cx="94" cy="47" r="2.7"/><ellipse id="lip" cx="81" cy="65" rx="6" ry="1.5" fill="#8c4946"/>
<path fill="#172c43" stroke="#7c9bb4" stroke-width="2" d="M26 128L70 121L80 157L36 164Z"/><path d="M24 146Q43 139 41 153Q31 162 24 156Z" fill="#ffc79f"/>
<g id="arm"><path d="M121 126L157 103" fill="none" stroke="#2f5075" stroke-width="20" stroke-linecap="round"/><path fill="#ffcbab" d="M150 96L177 82Q187 81 178 90L166 98Q171 111 154 110Z"/></g></svg>`;
export function openWall({ exit, share }) {
  if (document.getElementById('broadcast18')) return;
  const host = document.createElement('dialog');
  host.id = 'broadcast18';
  host.style.cssText =
    'position:fixed;inset:0;margin:auto;max-width:96vw;width:min(1050px,96vw);max-height:94dvh;padding:0;border:0;border-radius:20px;background:#081423;overflow:auto;color:#edf6ff';
  const child = document.createElement('div');
  host.appendChild(child);
  const root = child.attachShadow({ mode: 'open' });
  root.innerHTML = `<link rel="stylesheet" href="${new URL('wall.css', import.meta.url)}">
 <div class="studio">
 <div class="head"><div><small>03　／　金融辦公室　·　研究用</small><h1>數據播報牆</h1></div><button id="leave">走回證據桌 ↗</button></div>
 <div class="source" id="source"></div>
 <div class="cards"><div><span id="redName"></span><b id="red"></b></div><div><span id="blueName"></span><b id="blue"></b></div><div><span>紅減藍</span><b id="gap"></b></div></div>
 <div class="set"><div class="screen"><div class="status"><strong id="stamp"></strong><span id="beat"></span></div>
 <svg id="plot" viewBox="0 0 840 326" role="img" aria-label="兩條折線與掃描時間軸"></svg></div>
 <div class="cast">${presenter}<div><small>分析師　／　時序解讀</small><p id="line"></p></div></div></div>
 <div class="controls"><button id="play">▶ 播放</button><input id="scrub" aria-label="掃描時間" type="range" min="0" max="1" step="0.00001"><button id="nextCross">下個交叉</button></div>
 <div class="tools"><select id="speed" aria-label="播放速度"><option value="1">正常速度</option><option value="2">兩倍速</option><option value=".5">半速</option></select><button id="publish">存入量化證據桌</button><button id="edit">換資料</button></div>
 <div id="editor" hidden><label>資料名稱與來源<input id="origin" maxlength="100"></label><label>時間、紅線、藍線（三欄，逗號或定位字元分隔）<textarea id="csv" rows="5"></textarea></label>
 <small>支援遞增數字或 YYYY-MM-DD（UTC），2–2000 筆，單位需相同。請勿輸入帳密或私人持倉。</small><input type="file" id="pick" accept=".csv,.tsv,.txt"><button id="apply">套用並保存</button> <button id="reset">還原示範</button></div>
 <div id="message" role="status"></div><small>線性內插，紅實線、藍虛線。只計領先者交換，碰觸後折返不計。連續相等取離開前的最後等值點。解說依資料產生，無即時行情或下單。</small></div>`;
  document.body.appendChild(host);
  const q = (id) => root.getElementById(id);
  const status = (t) => (q('message').textContent = t);
  let data,
    entry,
    u = 0,
    running = false,
    frame = 0,
    then = 0,
    hold = 0;
  const demo = () => ({ source: '示範 · 虛擬機房功率（kW）', csv: sample, u: 0 });
  function save() {
    try {
      entry.u = u;
      localStorage.setItem(KEY, JSON.stringify(entry));
      return true;
    } catch {
      status('本機寫入失敗，請保留資料後再試');
      return false;
    }
  }
  function draw() {
    const { r, b, time, event, lead } = readAt(data, u),
      labels = data.labels;
    q('red').textContent = fmt(r);
    q('blue').textContent = fmt(b);
    q('gap').textContent = fmt(r - b);
    q('stamp').textContent = labels[0] + '　' + time + (data.dated ? ' UTC' : '');
    q('scrub').value = u;
    q('beat').textContent = event
      ? '交叉 ' + (data.events.indexOf(event) + 1) + ' / ' + data.events.length
      : '交叉共 ' + data.events.length + ' 次';
    q('line').textContent = event
      ? '兩線在 ' + time + ' 相交，同為 ' + fmt(r) + '。交叉後由「' + labels[event.leader] + '」領先。'
      : lead
        ? '「' +
          labels[lead] +
          '」領先 ' +
          fmt(Math.abs(r - b)) +
          '。' +
          (nextEvent(data, u, 1) ? '後段還有領先變化。' : '此後沒有換位。')
        : '兩線目前相同，尚未換位。';
    const x = 70 + u * 748;
    q('cursor').setAttribute('transform', 'translate(' + x + ' 0)');
    q('shade').setAttribute('width', 748 * u);
    q('pr').setAttribute('cy', y(r));
    q('pb').setAttribute('cy', y(b));
    q('ring').setAttribute('cy', y(r));
    q('ring').style.visibility = event ? 'visible' : 'hidden';
    q('arm').setAttribute('transform', 'rotate(' + (event ? -23 : lead === 1 ? -8 : 12) + ' 121 126)');
    q('lip').setAttribute('ry', running ? 2.8 + 1.7 * Math.sin(u * 400) : 1.6);
    root.querySelector('.set').classList.toggle('cross', !!event);
  }
  let y;
  function load(incoming) {
    const s = parse(incoming.csv);
    if (
      !incoming.source?.trim() ||
      typeof incoming.source !== 'string' ||
      incoming.source.length > 100 ||
      /password\s*[:=]|api[_-]?key\s*[:=]|bearer\s+|私鑰|銀行帳號/i.test(incoming.source + incoming.csv)
    )
      throw Error('請填寫安全的來源名稱，勿含敏感資訊');
    readAt(s, incoming.u);
    data = s;
    entry = incoming;
    u = entry.u;
    q('source').textContent =
      (entry.csv === sample ? '示範資料' : '本機匯入 · 未核實') +
      '　／　' +
      entry.source +
      '　·　' +
      s.rows.length +
      ' 筆';
    q('redName').textContent = '━ ' + s.labels[1];
    q('blueName').textContent = '┄ ' + s.labels[2];
    q('origin').value = entry.source;
    q('csv').value = entry.csv;
    const all = s.rows.flatMap((a) => [a.r, a.b]),
      lo = Math.min(...all),
      hi = Math.max(...all);
    y = (v) => (hi === lo ? 146 : 266 - (240 * (v - lo)) / (hi - lo));
    const line = (k, color, dash) =>
      '<polyline points="' +
      s.rows.map((p) => 70 + p.u * 748 + ',' + y(p[k])).join(' ') +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="4.5" stroke-linejoin="round" stroke-dasharray="' +
      dash +
      '"/>';
    q('plot').innerHTML =
      [0, 0.25, 0.5, 0.75, 1]
        .map(
          (f) =>
            '<path d="M70 ' +
            (26 + 240 * f) +
            'H818" stroke="#324763"/><text x="60" text-anchor="end" y="' +
            (33 + 240 * f) +
            '">' +
            Number((hi - (hi - lo) * f).toPrecision(3)) +
            '</text>'
        )
        .join('') +
      '<rect id="shade" x="70" y="16" height="260" fill="#5bd7cd" opacity=".08"/>' +
      line('r', '#ff6571', 'none') +
      line('b', '#63b4ff', '13 7') +
      '<text x="70" y="311">' +
      readAt(s, 0).time.split(' ')[0] +
      '</text><text x="818" text-anchor="end" y="311">' +
      readAt(s, 1).time.split(' ')[0] +
      '</text>' +
      '<g id="cursor"><path d="M0 12V280" stroke="#ffe5a2" stroke-width="3"/><path d="M-9 7H9L0 21Z" fill="#ffe5a2"/><circle id="pr" r="9" fill="#ff6571" stroke="white" stroke-width="2"/><circle id="pb" r="7" fill="#63b4ff" stroke="white" stroke-width="2"/><circle id="ring" r="21" stroke="#ffcf59" fill="none" stroke-width="5"/></g>';
    q('nextCross').disabled = !s.events.length;
    draw();
  }
  function stop(persist = true) {
    running = false;
    cancelAnimationFrame(frame);
    q('play').textContent = '▶ 播放';
    if (persist) save();
  }
  function tick(t) {
    if (!running) return;
    if (t >= hold) {
      const end = Math.min(1, u + (Math.max(0, t - then) * Number(q('speed').value)) / 16000);
      const e = nextEvent(data, u, end);
      u = e ? e.u : end;
      if (e) {
        hold = t + 1500;
        save();
      }
      if (u === 1) stop();
      draw();
    }
    then = t;
    if (running) frame = requestAnimationFrame(tick);
  }
  q('play').onclick = () => {
    if (running) {
      stop();
      draw();
      return;
    }
    if (u === 1) u = 0;
    running = true;
    then = performance.now();
    hold = 0;
    q('play').textContent = '暫停';
    frame = requestAnimationFrame(tick);
  };
  function seek(v, persist = true) {
    stop(false);
    u = Math.min(1, Math.max(0, v));
    draw();
    if (persist) save();
  }
  q('scrub').oninput = (e) => seek(+e.target.value, false);
  q('scrub').onchange = () => save();
  q('plot').onclick = (e) => {
    const b = q('plot').getBoundingClientRect();
    seek((((e.clientX - b.left) * 840) / b.width - 70) / 748);
  };
  q('nextCross').onclick = () => seek((nextEvent(data, u, 1) || data.events[0]).u);
  q('edit').onclick = () => {
    stop();
    q('editor').hidden = !q('editor').hidden;
    if (!q('editor').hidden) q('origin').focus();
  };
  q('pick').onchange = async () => {
    const f = q('pick').files[0];
    if (!f) return;
    if (f.size > 500000) return status('檔案超過 500 KB');
    try {
      q('csv').value = await f.text();
      q('origin').value = f.name.slice(0, 100);
    } catch {
      status('讀檔失敗');
    }
  };
  function apply(next) {
    stop(false);
    try {
      load(next);
      if (save()) {
        status('已保存 · ' + data.events.length + ' 次交叉');
        q('editor').hidden = true;
        host.scrollTop = 0;
      }
    } catch (e) {
      status(e.message);
    }
  }
  q('apply').onclick = () => apply({ source: q('origin').value.trim(), csv: q('csv').value, u: 0 });
  q('reset').onclick = () => apply(demo());
  q('publish').onclick = async () => {
    stop();
    try {
      const note = [
        q('source').textContent,
        q('stamp').textContent,
        data.labels[1] + ' ' + q('red').textContent,
        data.labels[2] + ' ' + q('blue').textContent,
        q('line').textContent
      ].join(' ／ ');
      await share(note);
      status('已存入 3F 量化證據桌');
    } catch (e) {
      status(e.message);
    }
  };
  const leave = () => {
    stop();
    host.close();
    host.remove();
    exit();
  };
  q('leave').onclick = leave;
  host.oncancel = (e) => {
    e.preventDefault();
    leave();
  };
  host.addEventListener('keydown', (e) => e.stopPropagation());
  try {
    load(JSON.parse(localStorage.getItem(KEY)) || demo());
  } catch {
    load(demo());
    status('本機紀錄損壞，已載入示範。');
  }
  host.showModal();
}
