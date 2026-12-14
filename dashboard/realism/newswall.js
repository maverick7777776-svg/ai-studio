/* 3F 金融辦公室・數據播報牆（2026-12-14 21:13 老闆交代，第 7 批）
 * 走廊側西邊原本那面 3.3 m 行情牆改成播報牆（不另蓋第二面新聞牆；東邊那面照舊）：
 *   牆面左 2/3＝靜態資訊圖（紅藍兩線全畫好當底），黃色播放頭沿時間軸掃過；掃到交叉點時亮圈、兩邊數值都標出來。
 *   牆面右 1/3＝三塊新聞面板（標題／讀數／講解字幕），底下一排故事節點跑馬燈，全部跟播放頭同步。
 *   牆左側站一位全息播報分析師，手臂跟著播放頭指，講解稿跟著掃描進度換。
 * 面板：播放、暫停、拖曳、上一個／下一個重點、選資料或貼 CSV／上傳檔（換成真資料）、回總台、去量化證據桌。
 * 規則全在 dashboard/studio-ops/scan-core.js（交叉點、讀數、講解稿都從資料算，不寫死）；位置在 dashboard/world/zoning.js 的 ops.venues（id: scan）。
 */
(function () {
  'use strict';
  const ZN = window.YUYU_ZONING, K = window.SCAN_CORE; if (!ZN || !K || !ZN.ops) return;
  const PI = Math.PI, Y0 = 0.125, W = 2048, H = 768;
  const V = () => ZN.ops.venues.find(v => v.id === 'scan');
  const LC = () => window.LIFE_CORE || null;
  const OW = () => window.OPENWORLD;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowIso = () => new Date(Date.now() + 8 * 3600e3).toISOString().replace('Z', '+08:00');
  const S = { st: K.emptyScan(), focus: false, playing: false, wall: null, presenter: null, last: 0, lastDraw: null, readBack: null, sheet: null, T: null };
  const series = () => K.seriesOf(S.st);

  /* ---------- 存檔 ---------- */
  function load() { try { const raw = localStorage.getItem(K.SAVE_KEY), bak = localStorage.getItem(K.SAVE_KEY + '.bak'); S.st = K.unpack(LC(), raw, bak ? [bak] : []).data; } catch (e) { S.st = K.emptyScan(); } }
  function save() {
    try { const prev = localStorage.getItem(K.SAVE_KEY); if (prev) localStorage.setItem(K.SAVE_KEY + '.bak', prev); localStorage.setItem(K.SAVE_KEY, K.pack(LC(), S.st, nowIso())); } catch (e) { /* 無痕模式 */ }
    try { const b = K.unpack(LC(), localStorage.getItem(K.SAVE_KEY)).data; S.readBack = b.presetId === S.st.presetId && (b.custom ? b.custom.labels.length : 0) === (S.st.custom ? S.st.custom.labels.length : 0); } catch (e) { S.readBack = false; }
  }

  /* ---------- 牆面繪製 ---------- */
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif`; };
  function wrap(x, s, w, maxLines) { const out = []; let cur = ''; for (const ch of String(s)) { if (x.measureText(cur + ch).width > w) { out.push(cur); cur = ch; if (out.length === maxLines) break; } else cur += ch; } if (out.length < maxLines && cur) out.push(cur); if (out.length === maxLines && out.join('').length < String(s).length) out[maxLines - 1] = out[maxLines - 1].slice(0, -1) + '…'; return out; }
  const RED = '#ff5148', BLUE = '#3f8cff', GOLD = '#ffd34d';
  const CH = { x0: 96, x1: 1300, y0: 120, y1: 640 };
  function chartGeom(s) {
    const all = s.red.values.concat(s.blue.values); let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo) * 0.12 || 1; lo -= pad; hi += pad;
    const n = s.labels.length - 1, X = p => CH.x0 + (CH.x1 - CH.x0) * (n ? p / n : 0), Y = v => CH.y1 - (CH.y1 - CH.y0) * (v - lo) / (hi - lo);
    return { lo, hi, n, X, Y };
  }
  function drawWall(force) {
    if (!S.wall) return; const s = series(), N = K.narrate(s, S.st.pos), rd = N.readout, key = [S.st.presetId, s.labels.length, rd.pos.toFixed(3), N.highlight].join('|');
    if (!force && S.lastDraw && S.lastDraw.key === key) return;
    const x = S.wall.tex.userData.c.getContext('2d'), G = chartGeom(s), u = s.unit;
    x.fillStyle = '#0a0f17'; x.fillRect(0, 0, W, H);
    // 標題列
    x.fillStyle = '#f3ead6'; font(x, 44); x.fillText('數據播報牆', 40, 64); x.fillStyle = '#9fb3c8'; font(x, 30, 700); x.fillText(s.title + (u ? `（單位：${u}）` : ''), 320, 62);
    if (s.demo) { x.fillStyle = '#5a3a12'; x.fillRect(1060, 28, 230, 46); x.fillStyle = '#ffcf7a'; font(x, 26, 800); x.fillText('示範資料・非真實', 1074, 62); }
    // 靜態資訊圖：格線、座標、兩條線全畫
    x.strokeStyle = '#1f2a38'; x.lineWidth = 2; font(x, 22, 600); x.fillStyle = '#7f90a6';
    for (let k = 0; k <= 4; k++) { const v = G.lo + (G.hi - G.lo) * k / 4, y = G.Y(v); x.beginPath(); x.moveTo(CH.x0, y); x.lineTo(CH.x1, y); x.stroke(); x.fillText(K.fmt(v), 8, y + 8); }
    const every = Math.max(1, Math.ceil(G.n / 8)); s.labels.forEach((l, i) => { if (i % every && i !== G.n) return; x.fillText(String(l).slice(0, 10), G.X(i) - 40, CH.y1 + 34); });
    const line = (vals, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); vals.forEach((v, i) => (i ? x.lineTo(G.X(i), G.Y(v)) : x.moveTo(G.X(i), G.Y(v)))); x.stroke(); };
    line(s.red.values, RED, 7); line(s.blue.values, BLUE, 7);
    // 還沒掃到的部分蓋一層暗色（靜態圖還在，只是淡一點）
    const px = G.X(rd.pos); x.fillStyle = 'rgba(8,12,20,.55)'; x.fillRect(px, CH.y0 - 10, CH.x1 - px + 6, CH.y1 - CH.y0 + 20);
    x.fillStyle = RED; font(x, 26, 800); x.fillText(s.red.name, CH.x1 - 150, G.Y(s.red.values[G.n]) - 14); x.fillStyle = BLUE; x.fillText(s.blue.name, CH.x1 - 150, G.Y(s.blue.values[G.n]) + 36);
    // 交叉點：平常是淡圈，播放頭掃到時亮起來＋兩邊數值
    K.crossings(s).forEach(c => { const cx = G.X(c.pos), cy = G.Y(c.red), on = N.highlight && N.readout.crossing.pos === c.pos;
      x.strokeStyle = on ? GOLD : 'rgba(255,211,77,.45)'; x.lineWidth = on ? 8 : 3; x.beginPath(); x.arc(cx, cy, on ? 34 : 16, 0, PI * 2); x.stroke();
      if (on) { x.fillStyle = 'rgba(255,211,77,.18)'; x.beginPath(); x.arc(cx, cy, 58, 0, PI * 2); x.fill();
        const bx = Math.min(cx + 46, CH.x1 - 330), by = Math.max(CH.y0 + 10, cy - 150); x.fillStyle = '#141b26'; x.fillRect(bx, by, 320, 120); x.strokeStyle = GOLD; x.lineWidth = 3; x.strokeRect(bx, by, 320, 120);
        x.fillStyle = GOLD; font(x, 28, 900); x.fillText('交叉點', bx + 14, by + 36); font(x, 24, 800); x.fillStyle = RED; x.fillText(`${s.red.name} ${K.fmt(c.red, u)}`, bx + 14, by + 72); x.fillStyle = BLUE; x.fillText(`${s.blue.name} ${K.fmt(c.blue, u)}`, bx + 14, by + 104); } });
    // 播放頭
    x.strokeStyle = GOLD; x.lineWidth = 4; x.beginPath(); x.moveTo(px, CH.y0 - 14); x.lineTo(px, CH.y1 + 6); x.stroke();
    x.fillStyle = GOLD; x.fillRect(px - 70, CH.y0 - 52, 140, 38); x.fillStyle = '#111'; font(x, 24, 900); x.fillText(String(rd.label).slice(0, 9), px - 62, CH.y0 - 24);
    [[rd.red, RED], [rd.blue, BLUE]].forEach(([v, col]) => { x.fillStyle = col; x.beginPath(); x.arc(px, G.Y(v), 13, 0, PI * 2); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); });
    // 右側三塊新聞面板
    const P0 = 1340, PW = 670; const panel = (y, h, col) => { x.fillStyle = '#111925'; x.fillRect(P0, y, PW, h); x.fillStyle = col; x.fillRect(P0, y, 8, h); };
    panel(100, 120, N.highlight ? GOLD : '#4ec3a5'); x.fillStyle = N.highlight ? GOLD : '#f3ead6'; font(x, 40, 900); wrap(x, N.panels.headline, PW - 40, 2).forEach((l, i) => x.fillText(l, P0 + 24, 150 + i * 46));
    panel(236, 150, '#7aa8ff'); font(x, 32, 800); N.panels.readout.forEach((l, i) => { x.fillStyle = [RED, BLUE, '#e9dfc8'][i]; x.fillText(l, P0 + 24, 280 + i * 44); });
    panel(402, 250, '#c58cff'); x.fillStyle = '#c58cff'; font(x, 24, 800); x.fillText('播報分析師講解', P0 + 24, 438); x.fillStyle = '#f3ead6'; font(x, 28, 600); wrap(x, N.line, PW - 48, 6).forEach((l, i) => x.fillText(l, P0 + 24, 478 + i * 34));
    // 底下故事節點跑馬燈
    x.fillStyle = '#0f151f'; x.fillRect(0, 676, W, 92); font(x, 26, 800); let tx = 40;
    N.panels.ticker.forEach(b => { const t = `${b.on ? '▶ ' : ''}${b.title}・${String(s.labels[Math.round(b.pos)]).slice(0, 9)}`; x.fillStyle = b.on ? GOLD : '#8696ab'; x.fillText(t, tx, 730); tx += x.measureText(t).width + 56; });
    x.fillStyle = '#4d5a6b'; font(x, 18, 600); x.fillText(`出處：${s.source || '未標'}｜方法參考 learn.invest 播報手法（原文卡關，只學方法）｜證據不是買賣訊號`, 40, 760);
    S.wall.tex.needsUpdate = true; S.lastDraw = { key, pos: rd.pos, highlight: N.highlight, line: N.line, headline: N.panels.headline, at: Date.now() };
    aimArm(G, rd);
  }

  /* ---------- 全息播報分析師（手臂跟著播放頭指） ---------- */
  function aimArm(G, rd) {
    const P = S.presenter; if (!P || !S.wall) return; const T = S.T;
    const lx = S.wall.cx - S.wall.w / 2 + S.wall.w * (G.X(rd.pos) / W), ly = S.wall.cy + S.wall.h / 2 - S.wall.h * (G.Y((rd.red + rd.blue) / 2) / H);
    const tgt = new T.Vector3(lx, ly, S.wall.z); S.wall.g.localToWorld(tgt); P.arm.lookAt(tgt);
  }
  function buildPresenter(v, g, T) {
    const holo = c => { const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.55, transparent: true, opacity: 0.78, roughness: 0.3 }); m.userData.keep = true; return m; };
    const root = new T.Group(); root.position.set(v.anchor.x, Y0, v.anchor.z); root.name = 'newswall-presenter'; g.add(root);
    const base = new T.Mesh(new T.CylinderGeometry(0.34, 0.38, 0.06, 32), new T.MeshStandardMaterial({ color: 0x1b2430, metalness: 0.6, roughness: 0.35 })); base.position.y = 0.03; root.add(base);
    const ring = new T.Mesh(new T.TorusGeometry(0.33, 0.012, 8, 40), holo(0x6fd6ff)); ring.rotation.x = PI / 2; ring.position.y = 0.065; root.add(ring);
    const body = new T.Group(); root.add(body);
    const torso = new T.Mesh(new T.CylinderGeometry(0.17, 0.21, 0.62, 18), holo(0x2a3f5c)); torso.position.y = 0.66; body.add(torso);
    [-0.08, 0.08].forEach(dx => { const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.34, 10), holo(0x22324a)); leg.position.set(dx, 0.24, 0); body.add(leg); });
    const head = new T.Mesh(new T.SphereGeometry(0.21, 24, 18), holo(0xf3e6d6)); head.position.y = 1.18; body.add(head);
    const hair = new T.Mesh(new T.SphereGeometry(0.22, 24, 12, 0, PI * 2, 0, PI / 2.1), holo(0xeef2f8)); hair.position.y = 1.2; body.add(hair);
    const glass = new T.Mesh(new T.BoxGeometry(0.26, 0.05, 0.02), holo(0x0e141c)); glass.position.set(0, 1.18, 0.2); body.add(glass);
    const arm = new T.Group(); arm.position.set(0.19, 0.9, 0); body.add(arm);
    const up = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.42, 10), holo(0x2a3f5c)); up.rotation.x = PI / 2; up.position.z = 0.21; arm.add(up);
    const pointer = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.36, 6), holo(0xffd34d)); pointer.rotation.x = PI / 2; pointer.position.z = 0.58; arm.add(pointer);
    const other = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.4, 10), holo(0x2a3f5c)); other.position.set(-0.21, 0.72, 0.02); other.rotation.z = 0.15; body.add(other);
    // 腳邊一塊小提詞螢幕，順便讓這一格在走位格上算實心（人會繞開）
    const prompt = new T.Mesh(new T.BoxGeometry(0.42, 0.5, 0.12), new T.MeshStandardMaterial({ color: 0x151b24, metalness: 0.5, roughness: 0.4 })); prompt.position.set(0, 0.31, 0.34); prompt.rotation.x = -0.25; root.add(prompt);
    root.rotation.y = v.stand.h - PI;   // 面向房內
    S.presenter = { root, body, arm };
  }
  function build(v, g, T) {
    S.T = T;
    const cx = v.wall.x, z = v.wall.z, w = 3.3, h = 1.24, cy = Y0 + 1.62;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.userData = { c };
    const m = new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.25 }); m.userData.keep = true;
    const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(cx, cy, z); p.userData.keep = true; p.userData.noNav = true; p.name = 'newswall-screen'; g.add(p);
    S.wall = { tex, g, cx, cy, z, w, h, mesh: p };
    buildPresenter(v, g, T); drawWall(true);
  }

  /* ---------- 播放（牆上時間，不受幀率影響） ---------- */
  function tick() {
    if (S.focus && !(S.sheet && S.sheet.isConnected && S.sheet.classList.contains('on') && S.sheet.classList.contains('nw'))) { const ow = OW(); if (ow && ow.boss && ow.boss.body) { ow.boss.body.visible = true; if (ow.boss.tag) ow.boss.tag.style.visibility = ''; } S.focus = false; }
    const now = performance.now(), dt = S.last ? (now - S.last) / 1000 : 0; S.last = now;
    if (S.playing) { const r = K.step({ pos: S.st.pos, playing: true, speed: S.st.speed }, series(), Math.min(dt, 0.5)); S.st.pos = r.pos; if (!r.playing) { S.playing = false; save(); } }
    if (S.wall && (S.playing || !S.lastDraw || now - (S.lastDraw.at || 0) > 1000)) { if (!S.lastDraw || Date.now() - S.lastDraw.at > 45) { drawWall(); syncSheet(); } }
  }
  function play() { const s = series(); if (S.st.pos >= s.labels.length - 1 - 1e-6) S.st.pos = 0; S.playing = true; S.last = performance.now(); }
  function pause() { S.playing = false; save(); drawWall(true); syncSheet(); }
  function scrub(p) { S.st.pos = Math.max(0, Math.min(series().labels.length - 1, p)); drawWall(true); syncSheet(); }
  function setSeries(presetId, custom) { S.playing = false; S.st.presetId = presetId; if (custom) S.st.custom = custom; S.st.pos = 0; save(); drawWall(true); }

  /* ---------- 面板 ---------- */
  function syncSheet() {
    const el = S.sheet; if (!el || !el.isConnected || !el.classList.contains('on') || !el.classList.contains('nw')) { S.sheet = null; return; }
    const s = series(), N = K.narrate(s, S.st.pos), n = s.labels.length - 1, r = el.querySelector('#nwPos');
    if (r && document.activeElement !== r) r.value = Math.round(1000 * S.st.pos / (n || 1));
    const ro = el.querySelector('#nwRead'); if (ro) ro.innerHTML = `<b style="color:${N.highlight ? GOLD : '#f3ead6'}">${esc(N.panels.headline)}</b><br><span style="color:${RED}">${esc(N.panels.readout[0])}</span>｜<span style="color:#7fb0ff">${esc(N.panels.readout[1])}</span>｜${esc(N.panels.readout[2])}`;
    const ln = el.querySelector('#nwLine'); if (ln) ln.textContent = N.line;
    const st = el.querySelector('#nwState'); if (st) st.textContent = S.playing ? '播放中' : '暫停';
  }
  const CSS = `#owSheet.nw{width:min(640px,calc(100vw - 20px));max-height:min(46vh,520px);overflow:auto;overscroll-behavior:contain}
#owSheet.nw .row{display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap}#owSheet.nw label{font-size:12.5px;color:#d8c49a}
#owSheet.nw input[type=range]{flex:1;min-width:160px;height:36px}#owSheet.nw select,#owSheet.nw textarea{flex:1;min-height:38px;font-size:14px;border-radius:8px;border:1px solid #4a5563;background:#18202a;color:#f2ead8;padding:4px 8px}
#owSheet.nw textarea{width:100%;min-height:90px;font-family:ui-monospace,monospace;font-size:12.5px}#owSheet.nw .mini{min-height:36px;padding:4px 10px;background:#2c3a4a;color:#dfe9f5;border-radius:8px;border:0}
#owSheet.nw .note{font-size:12px;color:#d8c49a;margin-top:6px}#owSheet.nw #nwRead{font-size:14px;margin:4px 0}#owSheet.nw #nwLine{font-size:13.5px;color:#e6dcc6;line-height:1.5}`;
  function css() { if (document.getElementById('nwCss')) return; const st = document.createElement('style'); st.id = 'nwCss'; st.textContent = CSS; document.head.appendChild(st); }
  function open() {
    const ow = OW(); if (!ow) return; css();
    const s = series(), X = K.crossings(s);
    const opts = K.PRESETS.map(p => `<option value="${p.id}"${S.st.presetId === p.id ? ' selected' : ''}>${esc(p.title)}</option>`).join('') + `<option value="custom"${S.st.presetId === 'custom' ? ' selected' : ''}${S.st.custom ? '' : ' disabled'}>自訂資料${S.st.custom ? '：' + esc(S.st.custom.title) : '（先貼 CSV）'}</option>`;
    const xs = X.map((c, i) => `<button type="button" class="mini" data-x="${c.pos}">第 ${i + 1} 次交叉・${esc(c.between)}</button>`).join('') || '<span class="note">這組資料沒有交叉。</span>';
    const html = `<div class="row"><label for="nwPos">時間軸</label><input id="nwPos" type="range" min="0" max="1000" step="1" aria-label="拖曳播放頭"><span id="nwState" class="note">暫停</span></div>
<div id="nwRead"></div><div id="nwLine"></div>
<div class="row"><label for="nwSpeed">速度</label><select id="nwSpeed">${[0.5, 1, 2].map(k => `<option value="${k}"${S.st.speed === k ? ' selected' : ''}>${k}×</option>`).join('')}</select><label for="nwData">資料</label><select id="nwData">${opts}</select></div>
<div class="row">${xs}</div>
<details><summary style="cursor:pointer;color:#e8cf95">換成真資料（貼 CSV 或上傳檔）</summary>
<p class="note">第一列：時間,紅線名稱,藍線名稱；之後每列：時間,紅值,藍值。可加「# 標題: …」「# 單位: …」「# 出處: …」。交叉點、讀數、講解都會照新資料重算。</p>
<textarea id="nwCsv" aria-label="CSV 資料">${esc(K.toCSV(s))}</textarea>
<div class="row"><button type="button" class="mini" id="nwApply">套用這份資料</button><input type="file" id="nwFile" accept=".csv,.tsv,.txt,text/csv" aria-label="上傳 CSV 檔"></div></details>
<p class="note">${esc(K.SOURCE.status)}：${esc(K.SOURCE.note)}。${s.demo ? '目前是示範資料，不是真實數據。' : `出處：${esc(s.source)}`}</p>`;
    const o = [
      { label: '播放', sub: '游標沿時間軸掃', fn: () => { play(); syncSheet(); } },
      { label: '暫停', sub: '停在現在位置', fn: () => pause() },
      { label: '上一個重點', sub: '起點／交叉／差距最大', fn: () => { S.playing = false; scrub(K.jump(series(), S.st.pos, -1)); save(); } },
      { label: '下一個重點', sub: '跳到下一個故事節點', fn: () => { S.playing = false; scrub(K.jump(series(), S.st.pos, 1)); save(); } },
      { label: '去量化證據桌', sub: '同一間・證據不是訊號', fn: () => window.AI_SERVER && window.AI_SERVER.walkWork('quant') },
      { label: '回總台', sub: '3F 分析區', fn: () => window.AI_SERVER && window.AI_SERVER.walkHub() },
    ];
    const el = ow.sheet('3F 數據播報牆', o, html, 'nw'); S.sheet = el;
    // 看牆模式：面板開著時老闆先隱身、鏡頭放低，手機上也看得到整面牆；面板一關就恢復
    if (ow.boss && ow.boss.body) { ow.boss.body.visible = false; if (ow.boss.tag) ow.boss.tag.style.visibility = 'hidden'; S.focus = true; ow.state.pitch = 0.12; }   // 看牆模式：老闆和名牌都先收起來
    const rng = el.querySelector('#nwPos'); rng.oninput = () => { S.playing = false; scrub(+rng.value / 1000 * (series().labels.length - 1)); }; rng.onchange = () => save();
    el.querySelector('#nwSpeed').onchange = e => { S.st.speed = +e.target.value; save(); };
    el.querySelector('#nwData').onchange = e => { setSeries(e.target.value); open(); };
    el.querySelectorAll('[data-x]').forEach(b => (b.onclick = () => { S.playing = false; scrub(+b.dataset.x); save(); }));
    const apply = text => { const r = K.parseCSV(text, { title: '自訂資料' }); if (!r.ok) { ow.toast('資料讀不了', r.why); return false; } setSeries('custom', r.series); ow.toast('已換成新資料', `${r.series.labels.length} 個時間點・交叉 ${K.crossings(r.series).length} 次`); open(); return true; };
    el.querySelector('#nwApply').onclick = () => apply(el.querySelector('#nwCsv').value);
    el.querySelector('#nwFile').onchange = e => { const f = e.target.files && e.target.files[0]; if (!f) return; if (f.size > 512 * 1024) { ow.toast('檔案太大', '上限 512 KB'); return; } f.text().then(apply); };
    syncSheet();
  }

  load();
  window.NEWSWALL = { S, build, open, tick, play, pause, scrub, setSeries, series, drawWall, save };
})();
