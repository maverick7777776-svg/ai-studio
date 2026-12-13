/* ===================== 開放世界：Quan 親自操控老闆，在餘裕之境大樓裡外自由走動 =====================
 * 2026-12-09 Quan：「辦公大樓做成真正的開放世界」。
 * - 操控自己的 Q 版老闆（大掌錨）：電腦 WASD／方向鍵走、Shift 跑、拖曳滑鼠轉視角、滾輪拉近拉遠、E 互動；
 *   手機在左半邊任一處按住拖曳＝搖桿（手指放開就消失），右半邊拖曳轉視角、雙指縮放。畫面平常不放按鈕。
 * - 走位用大樓原本的碰撞格（office3d.js 的細格點陣），不會穿牆、穿傢俱、穿人；戶外照基地可走範圍。
 * - 從正門走出去就是戶外（看得到完整外觀）；走回大廳就進室內。電梯（任何樓層）、樓梯（上下一層）都能用。
 * - 靠近同事、電梯、樓梯、夜航沙盤，畫面下方才浮出一個互動提示；同事會自己決定要不要跟你打招呼。
 * - 右上角小地圖（平面圖＋你的位置與朝向＋同事），輕點縮放；M 鍵開關。
 * - 樓層鈕＝搭電梯直達那層，「全棟」或 V 鍵回到鳥瞰；網址 ?view 直接看鳥瞰，?still／?shot（驗證、截圖）不啟動。
 * 只讀 office3d.js 公開的 window.__office，不改其他角色的行為。
 */
(() => {
  const O = window.__office, T = window.THREE;
  if (!O || !T) return;
  const QS = new URLSearchParams(location.search);
  const boss = O.dolls.find(d => d.role.id === 'boss'); if (!boss) return;
  const GF = O.GF, FL = O.FLOORS, TAU = Math.PI * 2;
  const touchDev = matchMedia('(pointer:coarse)').matches;
  const S = { yaw: Math.PI, pitch: 0.36, dist: 5.6, distGoal: 5.6, out: null, room: '', near: null, sheet: false, fade: 0, fadeFn: null, last: performance.now(), intro: 0, greeted: new Map(), firstEnter: true, mapBig: false, mapOn: true, moving: false };
  const keys = new Set();
  const OW = window.OPENWORLD = { active: false, cam, vis, onFocus, enter, exit, state: S, boss };
  let internalFocus = false;

  /* ---------- 介面（全部浮在場景上，平常只有小地圖） ---------- */
  const css = document.createElement('style');
  css.textContent = `
#owMap{position:fixed;right:12px;top:12px;z-index:4;border-radius:12px;background:rgba(12,18,34,.55);border:1px solid rgba(255,240,215,.18);backdrop-filter:blur(6px);padding:4px;cursor:pointer;transition:opacity .4s}
#owMap canvas{display:block;border-radius:8px}
#owMap b{position:absolute;left:10px;top:6px;font:800 11px/1 "Noto Sans TC",system-ui,sans-serif;color:#e8cf95;letter-spacing:.1em;text-shadow:0 1px 2px #000}
#owPrompt{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translate(-50%,10px);z-index:6;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;
  display:flex;align-items:center;gap:8px;padding:9px 16px 9px 10px;border-radius:999px;background:rgba(20,16,24,.74);border:1px solid rgba(255,240,215,.22);color:#f6efe2;font:600 14px/1.2 "Noto Sans TC",system-ui,sans-serif;backdrop-filter:blur(8px);cursor:pointer;min-height:44px;box-sizing:border-box}
#owPrompt.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#owPrompt kbd{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:7px;background:#f3dfb4;color:#2a1d10;font:800 12px/1 system-ui;padding:0 6px}
#owSheet{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translate(-50%,16px);z-index:7;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;
  width:min(460px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border-radius:16px;background:rgba(20,16,24,.82);border:1px solid rgba(255,240,215,.22);color:#f6efe2;backdrop-filter:blur(10px);font:14px/1.5 "Noto Sans TC",system-ui,sans-serif}
#owSheet.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#owSheet h4{margin:0 0 8px;font-size:13px;letter-spacing:.25em;color:#e8cf95;font-weight:700}
#owSheet .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
#owSheet button{font:600 13px/1.25 "Noto Sans TC",system-ui,sans-serif;color:#2a1d10;background:#f3dfb4;border:0;border-radius:10px;padding:8px 6px;min-height:44px;cursor:pointer;backdrop-filter:none}
#owSheet button small{display:block;font-weight:500;font-size:10.5px;color:#6b5434}
#owSheet button.cur{background:#5a4a3a;color:#f3dfb4}#owSheet button.cur small{color:#d8c49a}
#owSheet .x{display:block;margin:8px 0 0 auto;background:transparent;color:#d8c49a;min-height:36px;padding:4px 12px}
#owToast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:5;pointer-events:none;opacity:0;transition:opacity .5s;color:#fff8ea;font:700 15px/1.3 "Noto Sans TC",system-ui,sans-serif;letter-spacing:.18em;text-shadow:0 1px 3px rgba(0,0,0,.7),0 0 14px rgba(0,0,0,.35);text-align:center;white-space:nowrap}
#owToast small{display:block;font-size:11px;letter-spacing:.08em;font-weight:500;opacity:.85;margin-top:3px}
#owToast.on{opacity:1}
#owFade{position:fixed;inset:0;background:#07080c;opacity:0;pointer-events:none;z-index:8}
#owStick{position:fixed;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid rgba(255,248,234,.45);background:rgba(20,16,24,.22);z-index:6;pointer-events:none;display:none}
#owStick i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(243,223,180,.85);box-shadow:0 2px 8px rgba(0,0,0,.35)}
#owHint{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;pointer-events:none;opacity:0;transition:opacity .6s;color:#fff8ea;font:600 12.5px/1.6 "Noto Sans TC",system-ui,sans-serif;text-align:center;text-shadow:0 1px 3px rgba(0,0,0,.8);width:min(520px,calc(100vw - 32px))}
#owHint.on{opacity:1}
body.ow #sandCard{bottom:calc(86px + env(safe-area-inset-bottom))}
body:not(.ow) #owMap,body:not(.ow) #owPrompt{display:none}
#owPlay{color:#3ff0d0}
@media (max-width:720px){#owMap{top:auto;bottom:calc(88px + env(safe-area-inset-bottom));right:10px}}
`;
  document.head.appendChild(css);
  const mk = (tag, id, html = '') => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; document.body.appendChild(e); return e; };
  const mapBox = mk('div', 'owMap', '<b></b>'), mapCv = document.createElement('canvas'); mapBox.appendChild(mapCv);
  const prompt = mk('div', 'owPrompt'), sheet = mk('div', 'owSheet'), toastEl = mk('div', 'owToast'), fadeEl = mk('div', 'owFade'), stickEl = mk('div', 'owStick', '<i></i>'), hintEl = mk('div', 'owHint');
  const hud = document.querySelector('.hud');
  const playBtn = document.createElement('button'); playBtn.id = 'owPlay'; if (hud) hud.appendChild(playBtn);
  playBtn.onclick = () => (OW.active ? exit() : enter());
  const setBtn = () => { playBtn.textContent = OW.active ? '鳥瞰全棟' : '操控老闆'; document.body.classList.toggle('ow', OW.active); };

  let toastT = 0;
  function toast(t, sub = '') { toastEl.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); toastEl.classList.add('on'); toastT = 2.6; }
  let hintT = 0;
  function hint(t, sec = 7) { hintEl.textContent = t; hintEl.classList.add('on'); hintT = sec; }

  /* ---------- 進入／離開 ---------- */
  function enter() {
    if (OW.active) return;
    OW.active = true; setBtn();
    const d = boss;
    if (d.lift) O.liftCancel(d);
    d.event = { k: 'player', list: [d] };   // 有 event 的角色不會自己想事情、也不會被拉去開會
    d.plan = []; d.riding = false;
    const firstOut = S.firstEnter || d.hidden;
    O.setState(d, 'ow-free', { dest: { stay: true }, quiet: true }); d.plan = [];
    d.hidden = false; d.root.visible = true;
    if (firstOut) {   // 第一次進來：站在正門外的前庭，面向大樓
      const door = O.SITE && O.SITE.door; const p = door ? { x: door.x, z: door.z + 4.2 } : { x: 0, z: 14 };
      O.placeOnFloor(d, GF, freeNear(GF, p));
      d.heading = Math.PI; S.yaw = Math.PI; S.dist = 13; S.pitch = 0.55; S.intro = 2.8;
    } else { S.yaw = d.heading; }
    S.firstEnter = false;
    O.camera.fov = 52; O.camera.near = 0.1;
    S.out = null; internalFocus = true; O.setFocus(d.fi); internalFocus = false;
    O.select(null);
    buildMap(d.fi);
    if (!localStorage.getItem('owHint1')) { localStorage.setItem('owHint1', '1'); hint(touchDev ? '左半邊按住拖曳走路（推到底是跑）・右半邊拖曳轉視角・雙指縮放・靠近同事或電梯會出現互動' : 'WASD／方向鍵走路・Shift 跑・拖曳滑鼠轉視角・滾輪拉近拉遠・E 互動・M 小地圖・V 鳥瞰', 9); }
    else hint(touchDev ? '左半邊拖曳走路，右半邊轉視角' : 'WASD 走路・E 互動', 3.5);
  }
  function exit() {
    if (!OW.active) return;
    OW.active = false; setBtn();
    closeSheet(); prompt.classList.remove('on'); stickEl.style.display = 'none';
    boss.event = null; boss.moving = false; boss.nextThink = O.now() + 8;
    O.camera.fov = 30;
    O.setFocus(null);
  }
  function onFocus(fi) {
    if (internalFocus) return false;
    if (fi == null) { exit(); return false; }   // 回鳥瞰：讓原本的 setFocus 接手
    if (fi !== boss.fi) travel(fi, 'lift');
    return true;
  }

  /* ---------- 可見範圍：人在戶外看完整外觀；在室內只畫那一層，窗外看得到基地 ---------- */
  function vis(FACADE, siteG, groups) {
    const out = boss.fi === GF && O.isOutside(boss.body.position);
    groups.forEach((g, i) => (g.visible = i === boss.fi));
    FL.forEach(f => { if (f.pillars) f.pillars.visible = false; });
    if (FACADE) { FACADE.building.visible = out; FACADE.env.visible = boss.fi >= GF; }
    if (siteG) siteG.visible = boss.fi >= GF;
    S.out = out;
  }

  /* ---------- 碰撞 ---------- */
  const free = (fi, x, z) => { const g = O.navGrids[fi]; return !g || O.navFree(g, { x, z }); };
  function freeNear(fi, p) { if (free(fi, p.x, p.z)) return p; const g = O.navGrids[fi]; const c = g ? O.nearestFree(g, p) : -1; if (c < 0) return p; const q = O.navPt(c); return { x: q.x, z: q.z }; }
  function moveBy(dx, dz) {
    const p = boss.body.position, fi = boss.fi, wasFree = free(fi, p.x, p.z);
    const ok = (x, z) => !wasFree || free(fi, x, z);
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08));   // 一步拆小段，跑步也不會跳過薄牆
    for (let k = 0; k < n; k++) {
      const sx = dx / n, sz = dz / n;
      if (ok(p.x + sx, p.z + sz)) { p.x += sx; p.z += sz; }
      else if (ok(p.x + sx, p.z)) p.x += sx;           // 貼牆滑
      else if (ok(p.x, p.z + sz)) p.z += sz;
      else return false;
    }
    // 不穿人：被別人擋到就往外推（推進傢俱就不推）
    for (const o of O.dolls) {
      if (o === boss || o.fi !== fi || o.hidden || o.riding) continue;
      const ex = p.x - o.body.position.x, ez = p.z - o.body.position.z, dd = Math.hypot(ex, ez);
      if (dd < 0.5 && dd > 1e-4) { const nx = o.body.position.x + ex / dd * 0.5, nz = o.body.position.z + ez / dd * 0.5; if (ok(nx, nz)) { p.x = nx; p.z = nz; } }
    }
    return true;
  }

  /* ---------- 樓層移動：電梯、樓梯（暗場轉場） ---------- */
  const STAIR = { x: 15.6, z: -5.85 };
  function travel(fi, how) {
    if (fi < 0 || fi >= FL.length || fi === boss.fi) return;
    closeSheet();
    fadeTo(() => {
      const from = boss.fi, pt = how === 'stairs' && !FL[fi].roof ? STAIR : { x: O.ELEV.x, z: O.ELEV.z + 0.6 };
      O.placeOnFloor(boss, fi, freeNear(fi, pt));
      boss.heading = -Math.PI / 2; boss.body.rotation.y = boss.heading; S.yaw = boss.heading; S.pitch = 0.42;   // 出電梯／樓梯口面向西邊走廊，鏡頭在人背後不會卡進電梯井或樓梯下
      internalFocus = true; O.setFocus(fi); internalFocus = false;
      buildMap(fi); S.room = '';
      const f = FL[fi]; toast(`${f.tag}・${f.name}`, how === 'stairs' ? (fi > from ? '走樓梯上樓' : '走樓梯下樓') : '電梯到了');
      O.feed(`${boss.role.name}${how === 'stairs' ? '走樓梯' : '搭電梯'}到 ${f.tag}`, boss);
    });
  }
  function fadeTo(fn) { S.fade = 0.0001; S.fadeFn = fn; }

  /* ---------- 互動 ---------- */
  function nearest() {
    const p = boss.body.position, fi = boss.fi; let best = null, bd = 1.9;
    for (const o of O.dolls) {
      if (o === boss || o.fi !== fi || o.hidden || o.riding) continue;
      const dd = Math.hypot(o.body.position.x - p.x, o.body.position.z - p.z); if (dd < bd) { bd = dd; best = { k: 'doll', d: o, label: `和${o.role.name}（${o.role.post}）說話` }; }
    }
    if (best) return best;
    const LIB = window.YUYU_LIBRARY;   // 圖書館（另一條線做的 dashboard/library/）：靠近書架就能翻書
    if (LIB && LIB.nearBook) { try { const bk = LIB.nearBook(fi, p.x, p.z); if (bk) return { k: 'book', id: bk.id, label: `翻閱《${bk.title}》` }; } catch (e) { /* 圖書館出錯不影響走路 */ } }
    if (!S.out) {
      if (Math.hypot(p.x - O.ELEV.x, p.z - O.ELEV.z) < 1.6) return { k: 'lift', label: '搭電梯' };
      if (Math.hypot(p.x - STAIR.x, p.z - STAIR.z) < 1.3 && (!FL[boss.fi].roof)) return { k: 'stairs', label: '走樓梯' };
      const SAND = O.SAND; if (SAND && boss.fi === SAND.fi) { const w = SAND.group.getWorldPosition(new T.Vector3()); if (Math.hypot(p.x - w.x, p.z - w.z) < 3.4) return { k: 'sand', label: '看夜航沙盤' }; }
    }
    return null;
  }
  function interact() {
    const n = S.near; if (!n || S.sheet) return;
    if (n.k === 'doll') talkTo(n.d);
    else if (n.k === 'lift') openSheet('搭電梯到', FL.map((f, i) => ({ label: f.tag, sub: f.name, cur: i === boss.fi, fn: () => travel(i, 'lift') })).reverse());
    else if (n.k === 'stairs') { const opt = []; if (boss.fi + 1 < FL.length) opt.push({ label: `上樓・${FL[boss.fi + 1].tag}`, sub: FL[boss.fi + 1].name, fn: () => travel(boss.fi + 1, 'stairs') }); if (boss.fi > 0) opt.push({ label: `下樓・${FL[boss.fi - 1].tag}`, sub: FL[boss.fi - 1].name, fn: () => travel(boss.fi - 1, 'stairs') }); openSheet('樓梯', opt); }
    else if (n.k === 'sand') O.openSand();
    else if (n.k === 'book') window.YUYU_LIBRARY.openBook(n.id);
  }
  const PERIOD_HI = { 凌晨: '這麼晚還在？', 清晨: '早安！', 上午: '早安！', 中午: '午安～吃了嗎？', 下午: '午安！', 晚上: '晚安，辛苦了！' };
  function talkTo(d) {
    const p = boss.body.position, q = d.body.position;
    boss.heading = Math.atan2(q.x - p.x, q.z - p.z); boss.body.rotation.y = boss.heading;
    if (!d.moving && !(d.state.seat === 'chair' && d.arrived)) { d.heading = Math.atan2(p.x - q.x, p.z - q.z); d.body.rotation.y = d.heading; }
    // 回話照他自己現在在做的事、自己的口頭禪；說什麼由角色資料決定，不是寫死的台詞
    const st = d.state, quirk = d.quirks && d.quirks[0], hi = PERIOD_HI[O.ENV.period] || '老闆好！';
    const lines = [`${hi}我在${st.k === 'sig' ? d.sig.n : st.n}。`];
    if (st.say) lines.push(st.say);
    if (quirk && quirk.say) lines.push(quirk.say);
    O.speak(d, lines[Math.floor(Math.random() * lines.length)]);
    O.select(d);   // 右側打開他的資料卡＋今天的日記
    O.feed(`${boss.role.name}找${d.role.name}聊了一下`, d);
  }
  function openSheet(title, opts) {
    S.sheet = true; keys.clear();
    sheet.innerHTML = `<h4>${title}</h4><div class="g">${opts.map((o, i) => `<button data-i="${i}" class="${o.cur ? 'cur' : ''}">${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('')}</div><button class="x">取消</button>`;
    sheet.querySelectorAll('.g button').forEach(b => (b.onclick = () => { const o = opts[+b.dataset.i]; if (o.cur) { closeSheet(); return; } o.fn(); }));
    sheet.querySelector('.x').onclick = closeSheet;
    sheet.classList.add('on'); prompt.classList.remove('on');
  }
  function closeSheet() { S.sheet = false; sheet.classList.remove('on'); }
  prompt.onclick = () => interact();

  /* 同事看到老闆走近：自己決定要不要打招呼（看他在忙什麼、跟老闆熟不熟、上次招呼多久前） */
  function noticeTick() {
    const p = boss.body.position, tn = O.now();
    for (const o of O.dolls) {
      if (o === boss || o.fi !== boss.fi || o.hidden || o.riding || o.moving || o.event) continue;
      const dd = Math.hypot(o.body.position.x - p.x, o.body.position.z - p.z); if (dd > 2.4) continue;
      const last = S.greeted.get(o) || -1e9; if (tn - last < 120) continue;
      S.greeted.set(o, tn);
      const busy = /focus|type|meeting|headphones|gym/.test(o.state.k) || o.state.kind === '運動';
      const close = o.role.sup === 'boss' || (o.role.lead ? 0.6 : 0);
      if (Math.random() < (busy ? 0.15 : 0.45) + (close ? 0.2 : 0)) {
        const hi = PERIOD_HI[O.ENV.period] || '老闆好！';
        O.speak(o, busy ? '（點頭）老闆好。' : hi.replace('！', '，老闆！'));
        if (!(o.state.seat === 'chair' && o.arrived)) { o.heading = Math.atan2(p.x - o.body.position.x, p.z - o.body.position.z); o.body.rotation.y = o.heading; }
      }
    }
  }

  /* ---------- 小地圖：那層的可走區（平面圖）＋位置朝向＋同事 ---------- */
  const NAV = O.NAV; let mapImg = null, mapFi = -1, mapRect = null;
  function buildMap(fi) {
    mapFi = fi; const g = O.navGrids[fi]; if (!g) { mapImg = null; return; }
    const inside = fi !== GF;   // 1F 連戶外基地一起畫；其他層只畫大樓
    mapRect = inside ? { x0: -17.4, x1: 17.4, z0: -11.4, z1: 11.4 } : { x0: NAV.X0, x1: NAV.X0 + NAV.W * NAV.C, z0: NAV.Z0, z1: NAV.Z0 + NAV.H * NAV.C };
    const cw = Math.round((mapRect.x1 - mapRect.x0) / NAV.C), ch = Math.round((mapRect.z1 - mapRect.z0) / NAV.C);
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'), im = x.createImageData(cw, ch);
    const i0 = Math.round((mapRect.x0 - NAV.X0) / NAV.C), j0 = Math.round((mapRect.z0 - NAV.Z0) / NAV.C);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const gi = i + i0, gj = j + j0, k = (j * cw + i) * 4; const blocked = gi < 0 || gj < 0 || gi >= NAV.W || gj >= NAV.H || g[gj * NAV.W + gi];
      const px = mapRect.x0 + (i + 0.5) * NAV.C, pz = mapRect.z0 + (j + 0.5) * NAV.C, inB = Math.abs(px) < 17 && Math.abs(pz) < 11;
      const col = blocked ? (inB ? [58, 52, 62, 235] : [26, 34, 30, 120]) : inB ? [236, 226, 206, 235] : [176, 196, 160, 210];
      im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = col[3];
    }
    x.putImageData(im, 0, 0); mapImg = c;
    mapBox.querySelector('b').textContent = `${FL[fi].tag} ${FL[fi].name}`;
  }
  mapBox.onclick = () => { S.mapBig = !S.mapBig; };
  function drawMap() {
    mapBox.style.display = S.mapOn && mapImg ? '' : 'none'; if (!mapImg || !S.mapOn) return;
    const small = innerWidth < 720, W = S.mapBig ? Math.min(innerWidth - 40, 420) : small ? 132 : 176, H = Math.round(W * mapImg.height / mapImg.width), dpr = Math.min(2, devicePixelRatio || 1);
    if (mapCv.width !== Math.round(W * dpr) || mapCv.height !== Math.round(H * dpr)) { mapCv.width = Math.round(W * dpr); mapCv.height = Math.round(H * dpr); mapCv.style.width = W + 'px'; mapCv.style.height = H + 'px'; }
    const x = mapCv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = true; x.clearRect(0, 0, W, H); x.drawImage(mapImg, 0, 0, W, H);
    const sx = W / (mapRect.x1 - mapRect.x0), sz = H / (mapRect.z1 - mapRect.z0), to = (px, pz) => [(px - mapRect.x0) * sx, (pz - mapRect.z0) * sz];
    // 房間名（大地圖才標）
    if (S.mapBig) { x.font = '600 10px "Noto Sans TC",system-ui'; x.fillStyle = 'rgba(60,46,30,.85)'; x.textAlign = 'center'; FL[mapFi].rooms.forEach(r => { if (r.cx == null) return; const [a, b] = to(r.cx, r.cz); x.fillText(r.name, a, b); }); }
    // 電梯、樓梯
    const [ex, ez] = to(O.ELEV.x, O.ELEV.z); x.fillStyle = '#3a7bd5'; x.fillRect(ex - 3, ez - 3, 6, 6);
    O.dolls.forEach(o => { if (o === boss || o.fi !== mapFi || o.hidden || o.riding) return; const [a, b] = to(o.body.position.x, o.body.position.z); x.fillStyle = 'rgba(70,120,90,.95)'; x.beginPath(); x.arc(a, b, 2.2, 0, TAU); x.fill(); });
    const p = boss.body.position, [a, b] = to(p.x, p.z), h = boss.heading;
    // 視野扇形（朝鏡頭看的方向）
    x.fillStyle = 'rgba(232,195,106,.32)'; x.beginPath(); x.moveTo(a, b); const r = 22; const fa = Math.atan2(Math.cos(S.yaw), Math.sin(S.yaw)); x.arc(a, b, r, fa - 0.5, fa + 0.5); x.closePath(); x.fill();
    x.fillStyle = '#e8463a'; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(a + Math.sin(h) * 8, b + Math.cos(h) * 8); x.lineTo(a + Math.sin(h + 2.5) * 4, b + Math.cos(h + 2.5) * 4); x.lineTo(a + Math.sin(h - 2.5) * 4, b + Math.cos(h - 2.5) * 4); x.closePath(); x.fillStyle = '#e8463a'; x.fill();
  }

  /* ---------- 操作：鍵盤、滑鼠、觸控搖桿 ---------- */
  addEventListener('keydown', e => {
    if (!OW.active || e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (S.sheet) { if (k === 'escape') closeSheet(); return; }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys.add(k); e.preventDefault(); }
    if (k === 'e' || k === 'enter' || k === ' ') { e.preventDefault(); interact(); }
    if (k === 'm') S.mapOn = !S.mapOn;
    if (k === 'escape') O.select(null);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  addEventListener('keydown', e => { if ((e.key === 'v' || e.key === 'V') && e.target.tagName !== 'INPUT') OW.active ? exit() : enter(); });

  const cv = O.renderer.domElement, ptrs = new Map(); let stick = null, look = null, pinch = 0;
  cv.addEventListener('pointerdown', e => {
    if (!OW.active || S.sheet) return;
    if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && !stick) { stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; stickEl.style.display = 'block'; stickEl.style.left = e.clientX + 'px'; stickEl.style.top = e.clientY + 'px'; stickEl.firstChild.style.transform = ''; return; }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()]; pinch = Math.hypot(p1.x - p2.x, p1.y - p2.y); look = null; } else look = e.pointerId;
  });
  addEventListener('pointermove', e => {
    if (!OW.active) return;
    if (stick && e.pointerId === stick.id) { let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0; const L = Math.hypot(dx, dy), m = 46; if (L > m) { dx *= m / L; dy *= m / L; } stick.x = dx / m; stick.y = dy / m; stickEl.firstChild.style.transform = `translate(${dx}px,${dy}px)`; return; }
    if (!ptrs.has(e.pointerId)) return;
    const pv = ptrs.get(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()], dd = Math.hypot(p1.x - p2.x, p1.y - p2.y); if (pinch) S.distGoal = T.MathUtils.clamp(S.distGoal * pinch / dd, 2.2, 14); pinch = dd; return; }
    if (look === e.pointerId) { S.yaw -= (e.clientX - pv.x) * 0.006; S.pitch = T.MathUtils.clamp(S.pitch + (e.clientY - pv.y) * 0.004, 0.05, 1.05); }
  });
  const up = e => { if (stick && e.pointerId === stick.id) { stick = null; stickEl.style.display = 'none'; } ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (look === e.pointerId) look = null; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (OW.active) S.distGoal = T.MathUtils.clamp(S.distGoal * Math.exp(e.deltaY * 0.0012), 2.2, 14); }, { passive: true });

  /* ---------- 每格：移動、鏡頭、互動提示（office3d.js 的 updateCamera 每格會呼叫 cam） ---------- */
  const tgt = new T.Vector3(), want = new T.Vector3();
  let noticeT = 0;
  function step(dt) {
    const d = boss;
    if (d.hidden || d.riding) { d.hidden = false; d.riding = false; d.root.visible = true; }
    d.plan.length = 0;
    // 轉場暗場
    if (S.fade > 0) {
      S.fade += dt;
      if (S.fade >= 0.32 && S.fadeFn) { const f = S.fadeFn; S.fadeFn = null; f(); }
      const k = S.fade < 0.32 ? S.fade / 0.32 : Math.max(0, 1 - (S.fade - 0.45) / 0.4);
      fadeEl.style.opacity = k.toFixed(3); if (S.fade > 0.85) { S.fade = 0; fadeEl.style.opacity = 0; }
    }
    // 輸入方向（相對鏡頭）
    let ix = 0, iz = 0, run = keys.has('shift');
    const reading = !!(window.YUYU_LIBRARY && YUYU_LIBRARY.isOpen);
    if (!S.sheet && !reading) {
      if (keys.has('w') || keys.has('arrowup')) iz += 1; if (keys.has('s') || keys.has('arrowdown')) iz -= 1;
      if (keys.has('d') || keys.has('arrowright')) ix += 1; if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
      if (stick) { ix += stick.x; iz -= stick.y; if (Math.hypot(stick.x, stick.y) > 0.92) run = true; }
    }
    const L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; }
    const moving = L > 0.12 && S.fade === 0;
    if (moving) {
      const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), rx = -Math.cos(S.yaw), rz = Math.sin(S.yaw);
      const mx = fx * iz + rx * ix, mz = fz * iz + rz * ix, ml = Math.hypot(mx, mz) || 1;
      const sp = (run ? 4.6 : 2.3) * Math.min(1, L);
      moveBy(mx / ml * sp * dt, mz / ml * sp * dt);
      const want = Math.atan2(mx, mz); let df = want - d.heading; df = Math.atan2(Math.sin(df), Math.cos(df)); d.heading += df * Math.min(1, dt * 12); d.body.rotation.y = d.heading;
      d.speed = run ? 4.6 : 2.3;
      // 走路時鏡頭慢慢回到人背後（像動作遊戲），自己轉過視角就先不搶
      if (!look && !stick) { let dy = d.heading - S.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); if (Math.abs(dy) < 2.4) S.yaw += dy * Math.min(1, dt * 1.2); }
    }
    d.moving = moving; d.arrived = !moving;
    // 進出大樓：換可見範圍
    const out = d.fi === GF && O.isOutside(d.body.position);
    if (out !== S.out) { O.refreshVis(); if (S.out != null) toast(out ? '戶外' : '1F・大廳', out ? '走出正門' : '走進大樓'); }
    // 走進新房間：上方淡淡浮出房名
    const r = out ? (O.SITE ? '戶外・' + O.SITE.nameAt(d.body.position.x, d.body.position.z) : '戶外') : ((O.roomAt(d.fi, d.body.position.x, d.body.position.z) || {}).name || '');
    if (r !== S.room) { if (r && S.room !== null && !out) toast(r, FL[d.fi].tag); S.room = r; }
    // 互動提示
    S.near = S.sheet || S.fade ? null : nearest();
    if (S.near) { const lab = `<kbd>${touchDev ? '點' : 'E'}</kbd>${S.near.label}`; if (prompt.innerHTML !== lab) prompt.innerHTML = lab; prompt.classList.add('on'); } else prompt.classList.remove('on');
    if ((noticeT += dt) > 0.5) { noticeT = 0; noticeTick(); }
    if (toastT > 0 && (toastT -= dt) <= 0) toastEl.classList.remove('on');
    if (hintT > 0 && (hintT -= dt) <= 0) hintEl.classList.remove('on');
    drawMap();
  }
  function cam(camera) {
    const tn = performance.now(), dt = Math.min(0.1, (tn - S.last) / 1000); S.last = tn;
    if (dt > 0) step(dt);
    if (S.intro > 0) { S.intro -= dt; S.distGoal = 5.6; S.pitch += (0.36 - S.pitch) * Math.min(1, dt * 1.4); }
    S.dist += (S.distGoal - S.dist) * Math.min(1, dt * (S.intro > 0 ? 1.1 : 6));
    const d = boss, gy = O.floorY(d.fi);
    tgt.set(d.body.position.x, gy + d.body.position.y + 0.95, d.body.position.z);
    const cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    want.set(tgt.x - Math.sin(S.yaw) * cp * S.dist, tgt.y + sp * S.dist, tgt.z - Math.cos(S.yaw) * cp * S.dist);
    // 鏡頭不穿牆：人在室內時鏡頭留在大樓裡、低於上一層樓板；在戶外時鏡頭不鑽進大樓
    const out = d.fi === GF && O.isOutside(d.body.position);
    let k = 1;
    for (let s = 1; s <= 24; s++) {
      const u = s / 24, x = tgt.x + (want.x - tgt.x) * u, y = tgt.y + (want.y - tgt.y) * u, z = tgt.z + (want.z - tgt.z) * u;
      const inB = Math.abs(x) < 16.7 && Math.abs(z) < 10.7;
      if (out ? (Math.abs(x) < 17.6 && Math.abs(z) < 11.6 && y < 60) : !inB) { k = (s - 1) / 24; break; }
    }
    k = Math.max(k, 0.12);
    camera.position.lerpVectors(tgt, want, k);
    if (!out) camera.position.y = Math.min(camera.position.y, gy + 3.6);   // 不高過天花（上一層不畫，太高會像拆了屋頂）
    camera.position.y = Math.max(camera.position.y, gy + 0.35);
    camera.lookAt(tgt);
    camera.aspect = innerWidth / innerHeight; camera.near = 0.1; camera.far = 700; camera.updateProjectionMatrix();
    // 讓原本的切牆、名牌邏輯知道鏡頭在哪個方向
    const c = O.controls; c.az = Math.atan2(camera.position.x - tgt.x, camera.position.z - tgt.z); c.target.copy(tgt); c.zoom = 3;
  }

  setBtn();
  const auto = !QS.has('view') && !QS.has('still') && !QS.has('shot') && !QS.has('debug');
  if (auto) setTimeout(enter, 60);   // 預設直接進開放世界
})();
