/* ===================== 開放世界：Quan 親自操控老闆，在餘裕之境大樓裡外自由走動 =====================
 * 2026-12-09 Quan：「辦公大樓做成真正的開放世界」。
 * - 操控自己的 Q 版老闆（大掌錨）：電腦 WASD／方向鍵走、Shift 跑、拖曳滑鼠轉視角、滾輪拉近拉遠、E 互動；
 *   手機在左半邊任一處按住拖曳＝搖桿（手指放開就消失），右半邊拖曳轉視角、雙指縮放。畫面平常不放按鈕。
 * - 走位用大樓原本的碰撞格（office3d.js 的細格點陣），不會穿牆、穿傢俱、穿人；戶外照基地可走範圍。
 * - 從正門走出去就是戶外（看得到完整外觀）；走回大廳就進室內。電梯（任何樓層）、樓梯（上下一層）都能用。
 * - 靠近同事、電梯、樓梯、夜航沙盤，畫面下方才浮出一個互動提示；同事會自己決定要不要跟你打招呼。
 * - 右上角小地圖（平面圖＋你的位置與朝向＋同事），輕點縮放；M 鍵開關。
 * - 樓層鈕＝搭電梯直達那層，「全棟」或 V 鍵回到鳥瞰；網址 ?view 直接看鳥瞰，?still／?shot（驗證、截圖）不啟動。
 * - 2026-12-13 翻新（PR #115）：走路、轉向、鏡頭改用 WORLD_CORE 的指數平滑（60／120／144Hz 一樣快）；
 *   走近同事自動說話（2 公尺內開始、4 公尺外才結束），回話照他自己的思維（在意什麼、口頭禪、最近真實的工作）；
 *   7F 健身房器材可以實際使用（停留一組就記進健身帳本，同一天同一項只記一次）、體組成量測站與教練評估區有面板；
 *   小地圖避開右上天氣徽章、座標夾在圖內；互動提示是按鈕、面板可用鍵盤、轉場尊重「減少動態效果」。
 * 只讀 office3d.js 公開的 window.__office，不改其他角色的行為。
 */
(() => {
  const O = window.__office, T = window.THREE, WC = window.WORLD_CORE, GC = window.GYM_CORE, GCFG = window.__GYM_CONFIG__, EC = window.EXPERIENCE_CORE, LC = window.LIFE_CORE;
  const expCfg = EC ? EC.resolveExperienceConfig() : null;   // #114 參數化體驗引擎接線：手感只調 experience-config 一處
  if (!O || !T || !WC) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const QS = new URLSearchParams(location.search);
  const boss = O.dolls.find(d => d.role.id === 'boss'); if (!boss) return;
  const GF = O.GF, FL = O.FLOORS, TAU = Math.PI * 2;
  const touchDev = matchMedia('(pointer:coarse)').matches;
  const S = { yaw: Math.PI, pitch: 0.36, dist: 5.6, distGoal: 5.6, out: null, room: '', near: null, sheet: false, fade: 0, fadeFn: null, last: performance.now(), intro: 0, greeted: new Map(), firstEnter: true, mapBig: false, mapOn: true, moving: false,
    talk: null, talkTimes: new Map(), talkCool: new Map(), gym: null, wasMoving: false, vel: { x: 0, y: 0, vx: 0, vy: 0, heading: 0 } };
  const keys = new Set();
  const OW = window.OPENWORLD = { active: false, goDistrict: (id, cb) => goDistrict(id, cb), cam, vis, onFocus, enter, exit, state: S, boss, talkTo: d => talkTo(d, 'api'), endTalk: () => endTalk(), useGym: sp => useGym(sp), leaveGym: () => leaveGym(), gymPanel: sp => gymPanel(sp), ledger: () => ledger(), experience: EC || null, life: LC || null, expCfg, travel: (fi, how) => travel(fi, how), interact: () => interact(),
    // AI 伺服器助理工作區（dashboard/realism/ai-server.js）用：開面板、關面板、自己走過去、提示
    sheet: (t, o, h, cls) => { openSheet(t, o || [], h || '', cls || ''); return sheet; }, closeSheet: () => closeSheet(), goTo: (fi, x, z, h, cb) => goTo(fi, x, z, h, cb), toast: (t, sub) => toast(t, sub) };
  let internalFocus = false;

  /* ---------- 介面（全部浮在場景上，平常只有小地圖） ---------- */
  const css = document.createElement('style');
  css.textContent = `
#owMap{position:fixed;right:12px;top:var(--owMapTop,12px);z-index:4;border-radius:12px;background:rgba(12,18,34,.55);border:1px solid rgba(255,240,215,.18);backdrop-filter:blur(6px);padding:4px;cursor:pointer;transition:opacity .4s}
#owMap canvas{display:block;border-radius:8px}
#owMap b{position:absolute;left:10px;top:6px;font:800 11px/1 "Noto Sans TC",system-ui,sans-serif;color:#e8cf95;letter-spacing:.1em;text-shadow:0 1px 2px #000}
#owPrompt{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));max-width:calc(100vw - 24px);white-space:normal;text-align:center;justify-content:center;transform:translate(-50%,10px);z-index:6;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;
  display:flex;align-items:center;gap:8px;padding:9px 16px 9px 10px;border-radius:999px;background:rgba(20,16,24,.74);border:1px solid rgba(255,240,215,.22);color:#f6efe2;font:600 14px/1.2 "Noto Sans TC",system-ui,sans-serif;backdrop-filter:blur(8px);cursor:pointer;min-height:44px;box-sizing:border-box}
#owPrompt.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#owPrompt:focus-visible,#owSheet button:focus-visible,#owTalk button:focus-visible{outline:3px solid #ffd27a;outline-offset:2px}
#owPrompt kbd{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:7px;background:#f3dfb4;color:#2a1d10;font:800 12px/1 system-ui;padding:0 6px}
#owSheet{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translate(-50%,16px);z-index:7;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;
  width:min(460px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border-radius:16px;background:rgba(20,16,24,.82);border:1px solid rgba(255,240,215,.22);color:#f6efe2;backdrop-filter:blur(10px);font:14px/1.5 "Noto Sans TC",system-ui,sans-serif}
#owSheet.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#owSheet h4{margin:0 0 8px;font-size:13px;letter-spacing:.25em;color:#e8cf95;font-weight:700}
#owSheet .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}
#owSheet button{font:600 13px/1.25 "Noto Sans TC",system-ui,sans-serif;color:#2a1d10;background:#f3dfb4;border:0;border-radius:10px;padding:8px 6px;min-height:44px;cursor:pointer;backdrop-filter:none}
#owSheet button small{display:block;font-weight:500;font-size:10.5px;color:#6b5434}
#owSheet button.cur{background:#5a4a3a;color:#f3dfb4}#owSheet button.cur small{color:#d8c49a}
#owSheet table{width:100%;border-collapse:collapse;font-size:13.5px}#owSheet td{padding:5px 4px;border-bottom:1px solid rgba(255,240,215,.12)}#owSheet td:last-child{text-align:right;font-weight:700;color:#ffe6b0}
#owSheet p{margin:8px 0 0;font-size:12px;color:#d8c49a}
#owTalk{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translate(-50%,12px);z-index:6;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;
  width:min(480px,calc(100vw - 24px));box-sizing:border-box;padding:10px 14px 8px;border-radius:16px;background:rgba(20,16,24,.8);border:1px solid rgba(255,240,215,.2);color:#f6efe2;backdrop-filter:blur(10px);font:14px/1.55 "Noto Sans TC",system-ui,sans-serif}
#owTalk.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#owTalk h4{margin:0 0 4px;font-size:12.5px;color:#e8cf95;letter-spacing:.12em;font-weight:700}
#owTalk p{margin:2px 0}#owTalk p.b{color:#a9d4ff}#owTalk p.b::before{content:'老闆：';opacity:.8}
#owTalk button{display:block;margin:4px 0 0 auto;font:600 12.5px/1 "Noto Sans TC",system-ui,sans-serif;background:transparent;color:#d8c49a;border:1px solid rgba(255,240,215,.25);border-radius:999px;padding:8px 14px;min-height:36px;cursor:pointer}
body.ow.owTalking #owPrompt{display:none}
@media (prefers-reduced-motion:reduce){#owPrompt,#owSheet,#owTalk,#owToast,#owHint,#owMap{transition:none}}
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
body:not(.ow) #owMap,body:not(.ow) #owPrompt,body:not(.ow) #owTalk{display:none}
#owPlay{color:#3ff0d0}
@media (max-width:720px){#owPrompt{bottom:calc(104px + env(safe-area-inset-bottom))}#owSheet{bottom:calc(104px + env(safe-area-inset-bottom));max-height:62dvh;overflow-y:auto}#owHint{bottom:calc(196px + env(safe-area-inset-bottom))}#owToast{top:52px;white-space:normal;width:calc(100vw - 32px);letter-spacing:.1em}#owMap{top:auto;bottom:calc(88px + env(safe-area-inset-bottom));right:10px}}
`;
  document.head.appendChild(css);
  const mk = (tag, id, html = '') => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; document.body.appendChild(e); return e; };
  const mapBox = mk('div', 'owMap', '<b></b>'), mapCv = document.createElement('canvas'); mapBox.appendChild(mapCv);
  const prompt = mk('button', 'owPrompt'), sheet = mk('div', 'owSheet'), talkEl = mk('div', 'owTalk'), toastEl = mk('div', 'owToast'), fadeEl = mk('div', 'owFade'), stickEl = mk('div', 'owStick', '<i></i>'), hintEl = mk('div', 'owHint');
  prompt.type = 'button';
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'false');
  talkEl.setAttribute('role', 'log'); talkEl.setAttribute('aria-live', 'polite');
  toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  mapBox.setAttribute('role', 'button'); mapBox.setAttribute('tabindex', '0'); mapBox.setAttribute('aria-label', '小地圖（按一下放大縮小，M 鍵開關）');
  const hud = document.querySelector('.hud');
  const playBtn = document.createElement('button'); playBtn.id = 'owPlay'; if (hud) hud.prepend(playBtn);   // 放最前面：手機工具列橫向捲動時鳥瞰鈕不會被擠出畫面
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
      const door = O.SITE && O.SITE.door; const p = door ? { x: door.x+(QS.has('relay')?3:0), z: door.z + 4.2 } : { x: 0, z: 14 };
      O.placeOnFloor(d, GF, freeNear(GF, p));
      d.heading = Math.PI; d.body.rotation.y = d.heading;   // 面向大樓正門（-z），鏡頭在背後南側看著他往大樓走
      S.yaw = d.heading; S.distGoal = innerWidth < innerHeight ? 8.6 : 6.4; S.dist = S.distGoal + 3.5; S.pitch = 0.42; S.intro = reduceMotion.matches ? 0 : 2.8; if (!S.intro) S.dist = S.distGoal;
    } else { S.yaw = d.heading; }
    S.firstEnter = false;
    O.camera.fov = innerWidth < innerHeight ? 68 : 52; O.camera.near = 0.1;   // 直式手機加寬垂直視角，不然左右全被裁掉
    S.out = null; internalFocus = true; O.setFocus(d.fi); internalFocus = false;
    O.select(null);
    buildMap(d.fi);
    if (!localStorage.getItem('owHint1')) { localStorage.setItem('owHint1', '1'); hint(touchDev ? '左半邊按住拖曳走路（推到底是跑）・右半邊拖曳轉視角・雙指縮放・靠近同事或電梯會出現互動' : 'WASD／方向鍵走路・Shift 跑・拖曳滑鼠轉視角・滾輪拉近拉遠・E 互動・M 小地圖・V 鳥瞰', 9); }
    else hint(touchDev ? '左半邊拖曳走路，右半邊轉視角' : 'WASD 走路・E 互動', 3.5);
  }
  function exit() {
    if (!OW.active) return;
    OW.active = false; setBtn();
    closeSheet(); endTalk(); leaveGym(); prompt.classList.remove('on'); stickEl.style.display = 'none';
    boss.event = null; boss.moving = false; S.fade = 0; fadeEl.style.opacity = 0; if (O.controls) { O.controls.pol = 0.95; O.controls.zoom = 0.3; } boss.nextThink = O.now() + 8;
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
  // 開放世界分區（dashboard/world/districts.js）：大樓基地外照環園大道、支線與區域判斷能不能走；基地裡照舊用 1F 格子
  const DW = window.YUYU_DISTRICTS || null;
  const free = (fi, x, z) => { if (fi === GF && DW) { const w = DW.walk(x, z); if (w !== null) return w; } const g = O.navGrids[fi]; return !g || O.navFree(g, { x, z }); };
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
  function travel(fi, how, after) {
    if (fi < 0 || fi >= FL.length || fi === boss.fi) return;
    closeSheet(); endTalk(); leaveGym(); if (!after) S.auto = null;
    fadeTo(() => {
      const from = boss.fi, pt = how === 'stairs' && !FL[fi].roof ? STAIR : { x: O.ELEV.x, z: O.ELEV.z + 0.6 };
      O.placeOnFloor(boss, fi, freeNear(fi, pt));
      boss.heading = -Math.PI / 2; boss.body.rotation.y = boss.heading; S.pitch = 0.42; S.distGoal = innerWidth < innerHeight ? 8.2 : 6.6; S.dist = S.distGoal; S.yaw = openYaw(boss.heading);   // 出電梯面向西邊走廊；鏡頭找最空的方向並拉遠、直接定位，不卡進電梯井灰屏
      internalFocus = true; O.setFocus(fi); internalFocus = false;
      buildMap(fi); S.room = '';
      const f = FL[fi]; toast(`${f.tag}・${f.name}`, how === 'stairs' ? (fi > from ? '走樓梯上樓' : '走樓梯下樓') : '電梯到了');
      O.feed(`${boss.role.name}${how === 'stairs' ? '走樓梯' : '搭電梯'}到 ${f.tag}`, boss);
      if (after) after();
    });
  }
  /* ---------- 自己走過去：同層沿格子路徑走；差一兩層走樓梯、跨三層以上或上屋頂搭電梯，出來再走到定點 ---------- */
  function goTo(fi, x, z, h, cb) {
    if (fi < 0 || fi >= FL.length) return;
    closeSheet(); endTalk(); leaveGym();
    const walk = () => {
      const p = boss.body.position, dest = freeNear(fi, { x, z });
      const far = fi === GF && DW ? DW.pathTo({ x: p.x, z: p.z }, dest) : null;   // 起點或終點在分區／大道上：沿環園大道走（Z2 起站點搬進各區）
      if (far) { S.auto = { fi, pts: expand(far, p), h, cb, run: far.length > 2, t: 0 }; return; }
      const pts = (O.routePts ? O.routePts(fi, { x: p.x, z: p.z }, dest) : [dest]) || [dest];
      S.auto = { fi, pts: pts.map(q => ({ x: q.x, z: q.z })), h, cb, t: 0 };
    };
    if (fi === boss.fi) walk();
    else {
      // 要去大樓外的分區：一律搭電梯（1F 樓梯口那一格和大廳的走位格不相連，從那裡出不去）
      const outside = fi === GF && DW && DW.pathTo({ x: 0, z: 5 }, { x, z }) !== null;
      const d = Math.abs(fi - boss.fi); S.auto = { pending: true }; travel(fi, d <= 2 && !outside && !FL[fi].roof && !FL[boss.fi].roof ? 'stairs' : 'lift', walk);
    }
  }
  // 路網路點展開：grid=true 的那段改走 1F 格子
  function expand(list, p) {
    let cur = { x: p.x, z: p.z }; const pts = [];
    list.forEach(q => { if (q.grid && O.routePts) (O.routePts(GF, cur, q) || [q]).forEach(s => pts.push({ x: s.x, z: s.z })); else pts.push({ x: q.x, z: q.z }); cur = q; });
    return pts;
  }
  // 一鍵走到某一區：基地裡先用 1F 格子走到最近的出口，出去後沿環園大道與支線走（跑步速度）
  function goDistrict(id, cb) {
    if (!DW) return false; closeSheet(); endTalk(); leaveGym();
    const start = () => {
      const p = boss.body.position, r = DW.route({ x: p.x, z: p.z }, id); if (!r) return;
      const pts = expand(r.pts, p);
      const end = pts[pts.length - 1], gd = DW.DISTRICTS.find(q => q.id === id), h = end && gd ? Math.atan2(gd.gate[0] - end.x, gd.gate[1] - end.z) : null;   // 到了轉身看區門與施工告示
      S.auto = { fi: GF, pts, h, run: true, t: 0, cb: () => { toast(r.name, '到了'); if (cb) cb(); } };
      toast('前往' + r.name, `約 ${r.length} m，沿環園大道走`);
    };
    if (boss.fi === GF) start(); else { S.auto = { pending: true }; travel(GF, 'lift', start); }
    return true;
  }
  function autoTick(dt, manual) {
    const A = S.auto; if (!A || A.pending) return false;
    if (manual || A.fi !== boss.fi) { S.auto = null; if (manual) toast('改成自己走', '路線已取消'); return false; }
    A.t += dt;
    const p = boss.body.position, r = WC.pathStep({ x: p.x, z: p.z }, A.pts, dt * 1.45, !!A.run);   // 一鍵走路加速，不然跨區走太久
    if (!moveBy(r.dx, r.dz) || A.t > (A.run ? 120 : 40)) {   // 被人或東西擋住：直接放到目的地附近（不卡死）
      const last = A.pts[A.pts.length - 1]; if (last) { const q = freeNear(boss.fi, last); p.x = q.x; p.z = q.z; }
      r.arrived = true; r.rest = [];
    }
    A.pts = r.rest;
    if (r.heading != null) { boss.heading = WC.dampAngle(boss.heading, r.heading, 14, dt); boss.body.rotation.y = boss.heading; boss.speed = A.run ? WC.SPEED.run : WC.SPEED.walk; S.yaw = WC.dampAngle(S.yaw, boss.heading, 2.2, dt); }
    if (r.arrived) {
      S.auto = null; if (A.h != null) { boss.heading = A.h; boss.body.rotation.y = A.h; S.yaw = A.h; }
      if (A.cb) setTimeout(() => { try { A.cb(); } catch (e) { console.warn('到站', e); } }, 60);
      return false;
    }
    return true;
  }
  function fadeTo(fn) { if (reduceMotion.matches) { fn(); return; } S.fade = 0.0001; S.fadeFn = fn; }

  /* ---------- 互動 ---------- */
  const npcsHere = () => O.dolls.filter(o => o !== boss && o.fi === boss.fi && !o.hidden && !o.riding).map(o => ({ id: o.role.id, x: o.body.position.x, z: o.body.position.z, d: o }));
  function nearest() {
    const p = boss.body.position, fi = boss.fi;
    const gate = O.SITE?.door;
    if (gate && fi===GF && Math.hypot(p.x-gate.x-3,p.z-gate.z-4.2)<1.6) return { k:'relay',label:document.getElementById('assist')?.textContent||'東廊助理工作區' };
    if (S.gym) return { k: 'gymleave', label: `離開${S.gym.name}（移動也會離開）` };
    // 同事：2 公尺內出現、4 公尺外才消失（WORLD_CORE.talkNext，邊界不會一直閃）
    const list = npcsHere(), id = WC.talkNext(S.nearId || null, { x: p.x, z: p.z }, list);
    S.nearId = id;
    // 健身房人多：站在器材旁（比同事更近）時優先給器材，不然永遠只能跟旁邊的人說話
    // 電梯、樓梯比同事更近時優先（樓梯口常有人站著聊天，不能因此上不了樓）
    if (!S.out && !(S.talk && id && S.talk.d.role.id === id)) {
      const dl = Math.hypot(p.x - O.ELEV.x, p.z - O.ELEV.z), ds = Math.hypot(p.x - STAIR.x, p.z - STAIR.z);
      const dn = id ? (q => Math.hypot(q.x - p.x, q.z - p.z))(list.find(n => n.id === id)) : 1e9;
      if (dl < 1.6 && dl < dn) return { k: 'lift', label: '搭電梯' };
      if (ds < 1.3 && !FL[boss.fi].roof && ds < dn) return { k: 'stairs', label: '走樓梯' };
    }
    const g = gymSpotNear();
    // AI 伺服器工作站：站在工作台前（比同事更近）時優先給工作台，同事路過不會搶走互動
    // 工作站模組：AI 伺服器工作區（dashboard/realism/ai-server.js）、工作室營運三場地（dashboard/realism/studio-ops.js）
    let ais = null; for (const M of [window.AI_SERVER, window.STUDIO_OPS]) { if (ais || !M || !M.near) continue; try { const a = M.near(fi, p.x, p.z); if (a) ais = { ...a, mod: M }; } catch (e) { /* 工作區出錯不影響走路 */ } }
    if (ais && id && !(S.talk && S.talk.d.role.id === id)) { const q = list.find(n => n.id === id); if (q && ais.dist != null && ais.dist < Math.hypot(q.x - p.x, q.z - p.z)) return { k: 'ais', id: ais.id, label: ais.label, mod: ais.mod }; }
    if (id) { const o = list.find(n => n.id === id).d; if (!g || (S.talk && S.talk.d === o) || Math.hypot(o.body.position.x - p.x, o.body.position.z - p.z) < g.dist) return { k: 'doll', d: o, label: `和${o.role.name}（${o.role.post}）說話` }; }
    if (g) return g;
    if (ais) return { k: 'ais', id: ais.id, label: ais.label, mod: ais.mod };   // AI 伺服器各站、總台；秘書台、治理室、創作台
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
    if (n.k === 'relay') { location.href='relay/index.html';return; }
    if (n.k === 'doll') { if (S.talk && S.talk.d === n.d) endTalk(); else talkTo(n.d, 'key'); }
    else if (n.k === 'gym') useGym(n.sp);
    else if (n.k === 'gymleave') leaveGym();
    else if (n.k === 'gympanel') gymPanel(n.sp);
    else if (n.k === 'lift') openSheet('搭電梯到', FL.map((f, i) => ({ label: f.tag, sub: f.name, cur: i === boss.fi, fn: () => travel(i, 'lift') })).reverse());
    else if (n.k === 'stairs') { const opt = []; if (boss.fi + 1 < FL.length) opt.push({ label: `上樓・${FL[boss.fi + 1].tag}`, sub: FL[boss.fi + 1].name, fn: () => travel(boss.fi + 1, 'stairs') }); if (boss.fi > 0) opt.push({ label: `下樓・${FL[boss.fi - 1].tag}`, sub: FL[boss.fi - 1].name, fn: () => travel(boss.fi - 1, 'stairs') }); openSheet('樓梯', opt); }
    else if (n.k === 'sand') O.openSand();
    else if (n.k === 'book') window.YUYU_LIBRARY.openBook(n.id);
    else if (n.k === 'ais') (n.mod || window.AI_SERVER).open(n.id);
  }
  /* ---------- 說話：回什麼由角色自己的思維決定（WORLD_CORE.composeReply），不是寫死的台詞 ---------- */
  const PERIOD_HI = WC.PERIOD_HI;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function talkTo(d, how) {
    if (S.talk) endTalk();
    const p = boss.body.position, q = d.body.position;
    boss.heading = Math.atan2(q.x - p.x, q.z - p.z); boss.body.rotation.y = boss.heading;
    const seated = d.state.seat === 'chair' && d.arrived;
    const day = WC.dayKey(Date.now()), tk = d.role.id + day, times = S.talkTimes.get(tk) || 0;
    const st = d.state.k === 'sig' ? { k: 'sig', n: d.sig.n, say: d.sig.say } : d.state;
    let extra = '';
    if (d.role.id === 'coach' && GC && GCFG) extra = GC.coachAdvice(GC.weekSummary(ledger(), Date.now(), GCFG), O.ENV.h + O.ENV.m / 60, GCFG);
    else if (window.QUANT_DESK_3F) extra = window.QUANT_DESK_3F.talk(d.role.id) || '';   // 金融角色：講自己最近一次真實的量序呼叫（3f-quantdesk.js）
    const R = WC.composeReply({ role: d.role, state: st, period: O.ENV.period, inEvent: !!(d.event && !(S.talk && S.talk.d === d)), timesToday: times, talks: (O.TALK && O.TALK.talks) || [], extra, seed: d.role.id + day + times });
    S.talkTimes.set(tk, times + 1); S.talkCool.set(d, O.now());
    if (!d.moving && !seated) { d.heading = Math.atan2(p.x - q.x, p.z - q.z); d.body.rotation.y = d.heading; }
    const ev = R.accept ? O.joinEvent([d], 'ow-talk', 150) : null;   // 聊天中他不會自己走開；走遠或聊完才放他回去
    S.talk = { d, ev, lines: R.lines, i: 0, t: 0, how };
    document.body.classList.add('owTalking');
    talkEl.innerHTML = `<h4>${esc(d.role.name)}・${esc(d.role.post)}</h4><div class="l"></div><button type="button">${R.accept ? '結束對話' : '好，晚點再來'}<span style="opacity:.6">（走遠也會結束）</span></button>`;
    talkEl.querySelector('button').onclick = () => endTalk();
    talkEl.classList.add('on');
    if (reduceMotion.matches) { while (S.talk.i < S.talk.lines.length) showLine(); }
    else showLine();
    if (innerWidth >= 900) O.select(d);   // 大螢幕右側打開他的資料卡＋今天的日記（手機不開，免得擋住對話）
    O.feed(R.accept ? `${boss.role.name}找${d.role.name}聊了一下` : `${d.role.name}請${boss.role.name}晚點再來`, d);
  }
  function showLine() {
    const T0 = S.talk; if (!T0 || T0.i >= T0.lines.length) return;
    const l = T0.lines[T0.i++], el = document.createElement('p'); el.className = l.who === 'boss' ? 'b' : ''; el.textContent = l.text;
    talkEl.querySelector('.l').appendChild(el);
    O.speak(l.who === 'boss' ? boss : T0.d, l.text);
    T0.at = performance.now(); T0.next = Math.min(3.4, 1.1 + l.text.length * 0.07);
  }
  function talkTick(dt) {
    const T0 = S.talk; if (!T0) return;
    if (T0.i < T0.lines.length && (performance.now() - T0.at) / 1000 >= T0.next) showLine();   // 牆上時間：畫面卡頓也照正常速度一句句出來
    // 走遠（超過 4 公尺）、換樓層、對方離開：對話結束
    const p = boss.body.position, q = T0.d.body.position;
    const dd = Math.hypot(p.x - q.x, p.z - q.z);
    if (EC && expCfg && !reduceMotion.matches) {   // 對話面板隨距離連續淡入淡出（2/4 公尺遲滯），不硬彈出
      const pres = EC.dialoguePresentation(dd, true, expCfg);
      talkEl.style.opacity = pres.opacity.toFixed(3);
      talkEl.style.transform = `translate(-50%, ${pres.risePx.toFixed(1)}px) scale(${pres.scale.toFixed(3)})`;
    }
    if (T0.d.fi !== boss.fi || T0.d.hidden || dd > WC.TALK.exit) endTalk();
  }
  function endTalk() {
    const T0 = S.talk; if (!T0) return; S.talk = null;
    if (T0.ev) O.endEvent(T0.ev);
    talkEl.classList.remove('on'); talkEl.style.opacity = ''; talkEl.style.transform = ''; document.body.classList.remove('owTalking');
  }

  /* ---------- 7F 健身房：老闆自己用器材（GYM_CORE），體組成量測站、教練評估區看面板 ---------- */
  const GYM_FI = FL.findIndex(f => f.tag === '7F');
  { const L = window.YUYU_LIBRARY; if (L && L.state && L.state.built && L.state.fi == null) L.state.fi = FL.findIndex(f => f.rooms.some(r => r.id === 'archive')); }   // 圖書館只在 3F 有書架
  const RG = () => window.OFFICE_REALISM && window.OFFICE_REALISM.gym;
  const LEDGER_KEY = 'yuyuGymLedger';
  function ledger() { try { return JSON.parse(localStorage.getItem(LEDGER_KEY)) || { days: {} }; } catch (e) { return { days: {} }; } }
  function saveLedger(L) { try { localStorage.setItem(LEDGER_KEY, JSON.stringify(L)); } catch (e) { /* 無痕模式存不了就只記在這次 */ } }
  function gymSpotNear() {
    if (!GC || boss.fi !== GYM_FI) return null; const G = RG(); if (!G || !G.built) return null;
    const p = boss.body.position; let best = null, bd = 1.15;
    for (const sp of G.spots) {
      const t = GC.TYPES[sp.type]; if (!t) continue;
      const dd = Math.hypot(sp.x - p.x, sp.z - p.z); if (dd >= bd) continue;
      const taken = sp.occ && sp.occ !== boss && !sp.occ.hidden && sp.occ.state && (sp.occ.state.gym || sp.occ.state.k === 'gym-assess');
      bd = dd; best = t.panel ? { k: 'gympanel', sp, dist: dd, label: `看${t.name}` } : taken ? { k: 'gymbusy', sp, dist: dd, label: `${t.name}有人在用` } : { k: 'gym', sp, dist: dd, label: `使用${t.name}` };
    }
    return best;
  }
  function useGym(sp) {
    const t = GC.TYPES[sp.type]; if (!t || !t.state) return;
    const p = boss.body.position;
    S.gym = { sp, name: t.name, type: sp.type, from: { x: p.x, z: p.z }, t: 0, t0: performance.now(), done: !t.cat };
    sp.occ = boss;
    p.x = sp.x; p.z = sp.z; boss.heading = sp.h || 0; boss.body.rotation.y = boss.heading;
    { const rm = O.roomAt(boss.fi, p.x, p.z); S.yaw = openYaw(rm && rm.cx != null ? Math.atan2(p.x - rm.cx, p.z - rm.cz) : boss.heading + 0.6); }   // 鏡頭擺在房間中央那一側
    O.setState(boss, t.state, { dest: { stay: true }, quiet: true }); boss.plan = [];
    const hold = (GCFG && GCFG.session && GCFG.session.holdSec) || 6;
    toast(t.name, t.cat ? `停留 ${hold} 秒完成一組・移動就離開` : '移動就離開');
  }
  /** 找一個鏡頭看得清楚的方向：從老闆頭部往 16 個方向各打一條射線（真的模型，含牆、隔間、器材），離障礙最遠的方向優先，差不多時選接近 prefer 的 */
  const RC = new T.Raycaster(), V0 = new T.Vector3(), V1 = new T.Vector3();
  function openYaw(prefer) {
    const grp = O.floorGroups[boss.fi]; if (!grp) return prefer;
    const p = boss.body.position, gy = O.floorY(boss.fi); V0.set(p.x, gy + 1.3, p.z);
    const pitch = 0.36, cp = Math.cos(pitch), spp = Math.sin(pitch);
    let best = prefer, bs = -1;
    for (let i = 0; i < 16; i++) {
      const y = prefer + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8);
      V1.set(-Math.sin(y) * cp, spp, -Math.cos(y) * cp).normalize(); RC.set(V0, V1); RC.far = 5.6; RC.near = 0.25; RC.camera = O.camera;
      let hit = null; try { hit = RC.intersectObject(grp, true).find(h => h.object.isMesh && h.object.visible !== false && !boss.root.getObjectById(h.object.id)); } catch (e) { return prefer; }
      const free = hit ? hit.distance : 5.6;
      if (free > bs + 0.6) { bs = free; best = y; }   // 差不多時保留比較接近 prefer 的
    }
    S.distGoal = T.MathUtils.clamp(bs - 0.3, 2.2, 5.6);
    return best;
  }
  function leaveGym() {
    const G = S.gym; if (!G) return; S.gym = null;
    if (G.sp.occ === boss) G.sp.occ = null;
    const q = freeNear(boss.fi, G.from); boss.body.position.x = q.x; boss.body.position.z = q.z;
    O.setState(boss, 'ow-free', { dest: { stay: true }, quiet: true }); boss.plan = [];
  }
  function gymTick(dt) {
    const G = S.gym; if (!G || G.done) return;
    const hold = (GCFG && GCFG.session && GCFG.session.holdSec) || 6;
    G.t += dt; if ((performance.now() - G.t0) / 1000 < hold) return;   // 一組＝真的停留幾秒（牆上時間，畫面卡頓也不會拖長）
    G.done = true;
    const r = GC.settle(ledger(), G.type, Date.now(), GCFG); if (!r.s) return;
    if (r.applied) saveLedger(r.ledger);
    const sum = GC.weekSummary(r.ledger, Date.now(), GCFG);
    toast(r.applied ? `完成一組${GC.CAT_NAME[r.s.cat]}・+${r.s.eq} 分` : '今天這項已經記過了', `本週有氧 ${sum.aerobic}/${sum.aerobicTarget} 分・肌力 ${sum.strengthDays}/${sum.strengthTarget} 天`);
    O.feed(`${boss.role.name}在健身房${G.name}練了一組`, boss);
  }
  function gymPanel(sp) {
    const t = GC.TYPES[sp.type], sum = GC.weekSummary(ledger(), Date.now(), GCFG);
    if (t.panel === 'body') {
      const P = GC.bodyPanel(GCFG, sum);
      openSheet(t.name, [], `<table>${P.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table><p>${esc(P.note)}</p>`);
    } else {
      const adv = GC.coachAdvice(sum, O.ENV.h + O.ENV.m / 60, GCFG);
      const coach = O.dolls.find(o => o.role.id === 'coach' && o.fi === boss.fi && !o.hidden);
      if (coach) O.speak(coach, adv);
      openSheet(t.name, [], `<table><tr><td>本週有氧</td><td>${sum.aerobic} / ${sum.aerobicTarget} 分</td></tr><tr><td>本週肌力</td><td>${sum.strengthDays} / ${sum.strengthTarget} 天</td></tr><tr><td>本週伸展</td><td>${sum.mobility} 分</td></tr></table><p>${coach ? esc(coach.role.name) + '：' : '教練不在，留言板寫著：'}${esc(adv)}</p><p>${esc((GCFG.guideline && GCFG.guideline.source) || '')}</p>`);
    }
  }
  let sheetReturn = null;
  function openSheet(title, opts, html = '', cls = '') {
    S.sheet = true; keys.clear(); sheetReturn = document.activeElement; sheet.className = cls;
    sheet.setAttribute('aria-label', title);
    sheet.innerHTML = `<h4>${esc(title)}</h4>${html}${opts.length ? `<div class="g">${opts.map((o, i) => `<button type="button" data-i="${i}" class="${o.cur ? 'cur' : ''}" ${o.cur ? 'aria-current="true"' : ''}>${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</button>`).join('')}</div>` : ''}<button type="button" class="x">${opts.length ? '取消' : '關閉'}</button>`;
    sheet.querySelectorAll('.g button').forEach(b => (b.onclick = () => { const o = opts[+b.dataset.i]; if (o.cur) { closeSheet(); return; } o.fn(); }));
    sheet.querySelector('.x').onclick = closeSheet;
    sheet.classList.add('on'); prompt.classList.remove('on');
    (sheet.querySelector('.g button:not(.cur)') || sheet.querySelector('.x')).focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!S.sheet) return; S.sheet = false; sheet.classList.remove('on');
    if (sheetReturn && sheetReturn.focus && document.contains(sheetReturn) && sheetReturn !== document.body) sheetReturn.focus({ preventScroll: true }); else O.renderer.domElement.focus && O.renderer.domElement.focus({ preventScroll: true });
    sheetReturn = null;
  }
  prompt.onclick = () => interact();

  /* 同事看到老闆走近：自己決定要不要打招呼（看他在忙什麼、跟老闆熟不熟、上次招呼多久前） */
  function noticeTick() {
    const p = boss.body.position, tn = O.now();
    for (const o of O.dolls) {
      if (o === boss || o.fi !== boss.fi || o.hidden || o.riding || o.moving || o.event || (S.talk && S.talk.d === o)) continue;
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
  mapBox.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); S.mapBig = !S.mapBig; } };
  // 右上角已經有天氣徽章（weather.js 的 #wxBadge）：小地圖排在它下面，不疊在一起
  let mapTopT = 0;
  function placeMap(dt) {
    if ((mapTopT -= dt) > 0) return; mapTopT = 0.5;
    const wb = document.getElementById('wxBadge'); let top = 12;
    if (wb && innerWidth >= 720) { const r = wb.getBoundingClientRect(); if (r.height && getComputedStyle(wb).display !== 'none' && r.right > innerWidth - 220) top = Math.round(r.bottom + 8); }
    mapBox.style.setProperty('--owMapTop', top + 'px');
  }
  function drawMap() {
    const cardOpen = (!!O.selected && innerWidth >= 720) || (innerWidth < 720 && (S.talk || S.sheet));   // 人物卡（電腦）或對話框、面板（手機）打開時先收起小地圖，不疊在一起
    mapBox.style.display = S.mapOn && mapImg && !cardOpen ? '' : 'none'; if (!mapImg || !S.mapOn || cardOpen) return;
    const small = innerWidth < 720, W = S.mapBig ? Math.min(innerWidth - 40, 420) : small ? 132 : 176, H = Math.round(W * mapImg.height / mapImg.width), dpr = Math.min(2, devicePixelRatio || 1);
    if (mapCv.width !== Math.round(W * dpr) || mapCv.height !== Math.round(H * dpr)) { mapCv.width = Math.round(W * dpr); mapCv.height = Math.round(H * dpr); mapCv.style.width = W + 'px'; mapCv.style.height = H + 'px'; }
    const x = mapCv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingEnabled = true; x.clearRect(0, 0, W, H);
    const bp = boss.body.position, world = DW && S.out && (S.mapBig || !DW.inRect(bp.x, bp.z, DW.SITE.rect, -8));   // 走出基地（或在戶外放大小地圖）就換成全區地圖
    if (world) { worldMap(x, W, H); return; }
    S.wmT = null; mapTitle(`${FL[mapFi].tag} ${FL[mapFi].name}`);
    x.drawImage(mapImg, 0, 0, W, H);
    const MT = WC.mapTransform(mapRect, W, H), to = (px, pz) => MT.to(px, pz);   // 超出平面圖的點夾在邊上（戶外走遠不會畫到圖外）
    // 房間名（大地圖才標）
    if (S.mapBig) { x.font = '600 10px "Noto Sans TC",system-ui'; x.fillStyle = 'rgba(60,46,30,.85)'; x.textAlign = 'center'; FL[mapFi].rooms.forEach(r => { if (r.cx == null) return; const [a, b] = to(r.cx, r.cz); x.fillText(r.name, a, b); }); }
    // 電梯、樓梯
    const [ex, ez] = to(O.ELEV.x, O.ELEV.z); x.fillStyle = '#3a7bd5'; x.fillRect(ex - 3, ez - 3, 6, 6);
    O.dolls.forEach(o => { if (o === boss || o.fi !== mapFi || o.hidden || o.riding || !MT.inside(o.body.position.x, o.body.position.z)) return; const [a, b] = to(o.body.position.x, o.body.position.z); x.fillStyle = 'rgba(70,120,90,.95)'; x.beginPath(); x.arc(a, b, 2.2, 0, TAU); x.fill(); });
    const p = boss.body.position, [a, b] = to(p.x, p.z), h = boss.heading;
    // 視野扇形（朝鏡頭看的方向）
    x.fillStyle = 'rgba(232,195,106,.32)'; x.beginPath(); x.moveTo(a, b); const r = 22; const fa = Math.atan2(Math.cos(S.yaw), Math.sin(S.yaw)); x.arc(a, b, r, fa - 0.5, fa + 0.5); x.closePath(); x.fill();
    x.fillStyle = '#e8463a'; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 4, 0, TAU); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(a + Math.sin(h) * 8, b + Math.cos(h) * 8); x.lineTo(a + Math.sin(h + 2.5) * 4, b + Math.cos(h + 2.5) * 4); x.lineTo(a + Math.sin(h - 2.5) * 4, b + Math.cos(h - 2.5) * 4); x.closePath(); x.fillStyle = '#e8463a'; x.fill();
  }

  // 全區小地圖：六個區域、環園大道、主大樓基地、自己的位置；放大時點區域就一鍵走過去
  function mapTitle(t) { const e = mapBox.querySelector('b'); if (e.textContent !== t) e.textContent = t; }
  const MAP_SHORT = { power: '電力', ai: 'AI 機房', finance: '金融街', gov: '監控', create: '創作', life: '生活' };
  function worldMap(x, W, H) {
    const B = DW.WORLD, sc = Math.min(W / (B[1] - B[0]), H / (B[3] - B[2])), ox = (W - (B[1] - B[0]) * sc) / 2, oz = (H - (B[3] - B[2]) * sc) / 2;
    const to = (px, pz) => [ox + (px - B[0]) * sc, oz + (pz - B[2]) * sc]; S.wmT = { to, from: (a, b) => ({ x: (a - ox) / sc + B[0], z: (b - oz) / sc + B[2] }) };
    mapTitle('全區地圖');
    x.fillStyle = 'rgba(176,196,160,.92)'; x.fillRect(0, 0, W, H);
    const rect = (r, f, s) => { const [a, b] = to(r[0], r[2]), [c, e] = to(r[1], r[3]); x.fillStyle = f; x.fillRect(a, b, c - a, e - b); if (s) { x.strokeStyle = s; x.lineWidth = 1.2; x.strokeRect(a, b, c - a, e - b); } };
    const [ra, rb] = to(B[0], 18.3), [rc, rd] = to(B[1], 29.1); x.fillStyle = 'rgba(70,72,78,.85)'; x.fillRect(ra, rb, rc - ra, rd - rb);
    rect(DW.SITE.rect.slice(0, 2).concat([-20.6, 18.2]), 'rgba(233,226,208,.95)'); rect(DW.SITE.building, 'rgba(70,74,86,.95)');
    x.strokeStyle = 'rgba(201,164,106,.95)'; x.lineCap = 'round'; DW.SEGS.forEach(sg => { const [a, b] = to(sg.a[0], sg.a[1]), [c, e] = to(sg.b[0], sg.b[1]); x.lineWidth = Math.max(1.5, sg.hw * 2 * sc); x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); });
    DW.DISTRICTS.forEach(dd => { rect(dd.rect, dd.color + '55', dd.color); const [a, b] = to((dd.rect[0] + dd.rect[1]) / 2, (dd.rect[2] + dd.rect[3]) / 2); x.fillStyle = '#1d1a24'; x.font = `700 ${S.mapBig ? 11 : 8}px "Noto Sans TC",system-ui`; x.textAlign = 'center'; x.fillText(S.mapBig ? dd.name : (MAP_SHORT[dd.id] || dd.name), a, b + 3); });
    // 各區已搬進來的站：導覽步道＋設備位置（Z2 起）
    DW.DISTRICTS.forEach(dd => DW.lanesOf(dd).forEach(L => { x.strokeStyle = dd.color; x.lineWidth = Math.max(1, 1.8 * sc); x.beginPath(); L.forEach((q, i) => { const [a, b] = to(q[0], q[1]); if (i) x.lineTo(a, b); else x.moveTo(a, b); }); x.stroke(); }));
    x.fillStyle = 'rgba(36,36,44,.9)'; (DW.BLOCKS || []).forEach(bk => { const [a, b] = to((bk.rect[0] + bk.rect[1]) / 2, (bk.rect[2] + bk.rect[3]) / 2); x.fillRect(a - 2, b - 2, 4, 4); });
    const p = boss.body.position, [a, b] = to(p.x, p.z), h = boss.heading;
    x.fillStyle = '#e8463a'; x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.arc(a, b, 3.5, 0, TAU); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(a + Math.sin(h) * 7, b + Math.cos(h) * 7); x.lineTo(a + Math.sin(h + 2.5) * 3.5, b + Math.cos(h + 2.5) * 3.5); x.lineTo(a + Math.sin(h - 2.5) * 3.5, b + Math.cos(h - 2.5) * 3.5); x.closePath(); x.fillStyle = '#e8463a'; x.fill();
    if (S.mapBig) { x.fillStyle = 'rgba(29,26,36,.8)'; x.font = '600 10px "Noto Sans TC",system-ui'; x.textAlign = 'left'; x.fillText('點區域：一鍵走過去', 6, H - 6); }
  }
  // 放大的全區地圖上點某一區 → 走過去（其他情況照舊切換大小）
  mapBox.addEventListener('click', e => {
    if (!DW || !S.wmT || !S.mapBig) return; const c = mapCv.getBoundingClientRect(), q = S.wmT.from(e.clientX - c.left, e.clientY - c.top), dd = DW.at(q.x, q.z);
    if (dd) { e.stopImmediatePropagation(); S.mapBig = false; goDistrict(dd.id); }
  }, true);

  /* ---------- 操作：鍵盤、滑鼠、觸控搖桿 ---------- */
  addEventListener('keydown', e => {
    if (!OW.active || e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (S.sheet) { if (k === 'escape') { e.preventDefault(); closeSheet(); } return; }
    if (e.target.closest && e.target.closest('button,a,[role=button]') && (k === 'enter' || k === ' ')) return;   // 鍵盤在按鈕上：交給按鈕自己
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) { keys.add(k); e.preventDefault(); }
    if (k === 'e' || k === 'enter' || k === ' ') { e.preventDefault(); interact(); }
    if (k === 'm') S.mapOn = !S.mapOn;
    if (k === 'escape') { if (S.talk) endTalk(); else O.select(null); }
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
    if (ptrs.size === 2) { const [p1, p2] = [...ptrs.values()], dd = Math.hypot(p1.x - p2.x, p1.y - p2.y); if (S.reveal > 0) { S.reveal = 0; S.distGoal = S.revealBack; } if (pinch) S.distGoal = T.MathUtils.clamp(S.distGoal * pinch / dd, 2.2, 14); pinch = dd; return; }
    if (look === e.pointerId) { S.yaw -= (e.clientX - pv.x) * 0.006; S.pitch = T.MathUtils.clamp(S.pitch + (e.clientY - pv.y) * 0.004, 0.05, 1.05); }
  });
  const up = e => { if (stick && e.pointerId === stick.id) { stick = null; stickEl.style.display = 'none'; } ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (look === e.pointerId) look = null; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if (OW.active && S.reveal > 0) { S.reveal = 0; S.distGoal = S.revealBack; } if (OW.active) S.distGoal = T.MathUtils.clamp(S.distGoal * Math.exp(e.deltaY * 0.0012), 2.2, 14); }, { passive: true });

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
    // 位移＝速度（公尺／秒）× dt：60Hz、120Hz、144Hz 走一樣快（PR #114 審閱必修：之前的 2D 版每格固定步長，120Hz 變兩倍）
    // 鏡頭剛切到另一邊（走出正門時）：手還沒放開前照切之前的方向走，不會一切鏡頭就倒退回去
    if (S.holdYaw != null && Math.hypot(ix, iz) < 0.12) S.holdYaw = null;
    // 體驗引擎手感：起步加速、放開滑行減速（velocityStep 慣性＋摩擦＋dt 封頂，60/120Hz 一致）；
    // 減動效或開面板/轉場時不滑行，直接歸零，避免面板開著還漂移。
    if (EC && expCfg && !reduceMotion.matches && !S.sheet && !reading && S.fade === 0) {
      const scale = run ? 1 : 0.55;
      S.vel = EC.velocityStep(S.vel, { x: ix * scale, y: iz * scale }, dt, expCfg);
      ix = S.vel.vx / expCfg.motion.maxSpeedCellsPerSec; iz = S.vel.vy / expCfg.motion.maxSpeedCellsPerSec;
      if (Math.hypot(ix, iz) >= 0.12) run = Math.hypot(S.vel.vx, S.vel.vy) > expCfg.motion.maxSpeedCellsPerSec * 0.72;
    } else S.vel = { x: 0, y: 0, vx: 0, vy: 0, heading: S.vel.heading };
    const mv = S.fade === 0 ? WC.moveDelta({ ix, iz }, S.holdYaw != null ? S.holdYaw : S.yaw, run, dt) : null;
    const autoMoving = S.fade === 0 && autoTick(dt, !!mv);
    const moving = !!mv || autoMoving;
    if (mv) {
      if (S.gym) leaveGym();   // 在器材上一動就下來
      const wmul = S.wx ? S.wx.speedMul : 1;   // 戶外天氣：大雨、強風、颱風走慢（室內不受影響）
      const smul = run ? 1.3 : 1.55;   // 走路太慢：一般走 ×1.55、跑 ×1.3（動畫速度同步）
      moveBy(mv.dx * wmul * smul, mv.dz * wmul * smul);
      d.heading = WC.dampAngle(d.heading, mv.heading, 14, dt); d.body.rotation.y = d.heading;
      d.speed = mv.speed * (run ? 1.3 : 1.55);
      // 走路時鏡頭慢慢回到人背後（像動作遊戲），自己轉過視角就先不搶
      if (!look && !stick && S.holdYaw == null && Math.abs(WC.wrapAngle(d.heading - S.yaw)) < 2.4) S.yaw = WC.dampAngle(S.yaw, d.heading, 1.3, dt);
    }
    d.moving = moving; d.arrived = !moving;
    // 進出大樓：換可見範圍
    const out = d.fi === GF && O.isOutside(d.body.position);
    const wasOut = S.out;
    if (out !== S.out) { O.refreshVis(); if (!out) S.distGoal = Math.max(S.distGoal, innerWidth < innerHeight ? 8.2 : 6.6); if (S.out != null) toast(out ? '戶外' : '1F・大廳', out ? '走出正門' : '走進大樓'); }   // 進室內鏡頭拉遠看得到房間
    weatherTick(out, wasOut);
    // 走進新房間：上方淡淡浮出房名
    const dn = out && DW ? DW.nameAt(d.body.position.x, d.body.position.z) : '', dd = dn && DW.at(d.body.position.x, d.body.position.z);
    const r = out ? (dn ? '戶外・' + dn : O.SITE ? '戶外・' + O.SITE.nameAt(d.body.position.x, d.body.position.z) : '戶外') : ((O.roomAt(d.fi, d.body.position.x, d.body.position.z) || {}).name || '');
    if (r !== S.room) { if (r && S.room !== null && !out) toast(r, FL[d.fi].tag); else if (dd && S.room !== null) toast(dd.name, dd.open ? `${dd.batch} 已開放・${dd.note}・走近站點按互動` : `${dd.batch} 施工中・${dd.note}`); S.room = r; }
    // 互動提示（一顆按鈕：滑鼠點、手指點、鍵盤 E／Enter 都可以）
    S.near = S.sheet || S.fade ? null : nearest();
    if (S.near && S.near.k !== 'gymbusy') { const lab = `<kbd aria-hidden="true">${touchDev ? '點' : 'E'}</kbd>${esc(S.near.label)}`; if (prompt.innerHTML !== lab) { prompt.innerHTML = lab; prompt.setAttribute('aria-label', S.near.label); } prompt.classList.add('on'); }
    else if (S.near) { const lab = esc(S.near.label); if (prompt.innerHTML !== lab) prompt.innerHTML = lab; prompt.classList.add('on'); }
    else prompt.classList.remove('on');
    // 走近說話：走過去、停下來、面向他（不是擦身而過），就自動開口；同一個人 45 秒內不重複
    if (S.near && S.near.k === 'doll' && !S.talk && !S.sheet) {
      const o = S.near.d, p = d.body.position, last = S.talkCool.get(o) || -1e9;
      if (O.now() - last > 45 && WC.approached({ x: p.x, z: p.z }, d.heading, { x: o.body.position.x, z: o.body.position.z }, S.wasMoving, moving)) talkTo(o, 'walk');
    }
    S.wasMoving = moving;
    // 對話中：鏡頭慢慢轉到老闆肩後、看得到對方的臉（自己轉視角或在走路就不搶）
    if (S.talk && !moving && !look && !stick) { const q = S.talk.d.body.position, p = d.body.position; S.yaw = WC.dampAngle(S.yaw, Math.atan2(q.x - p.x, q.z - p.z) + 0.55, 2.5, dt); }
    talkTick(dt); gymTick(dt);
    if ((noticeT += dt) > 0.5) { noticeT = 0; noticeTick(); }
    if (toastT > 0 && (toastT -= dt) <= 0) toastEl.classList.remove('on');
    if (hintT > 0 && (hintT -= dt) <= 0) hintEl.classList.remove('on');
    placeMap(dt); drawMap();
  }
  /* ---------- 戶外：天氣接到老闆身上（撐傘、走慢、提醒）＋第一次走出正門的揭示鏡頭 ---------- */
  let umbrella = null;
  function makeUmbrella() {
    const g = new T.Group(), cloth = new T.MeshStandardMaterial({ color: 0x1f3a5f, roughness: 0.55, side: T.DoubleSide }), metal = new T.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.8, roughness: 0.35 });
    const canopy = new T.Mesh(new T.ConeGeometry(0.62, 0.26, 8, 1, true), cloth); canopy.position.y = 1.78; g.add(canopy);
    const shaft = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.95, 6), metal); shaft.position.y = 1.32; g.add(shaft);
    const tip = new T.Mesh(new T.SphereGeometry(0.02, 6, 4), metal); tip.position.y = 1.92; g.add(tip);
    g.position.set(0.16, 0, 0.04); g.rotation.z = -0.08; g.name = 'ow-umbrella'; g.visible = false;
    boss.body.add(g); return g;
  }
  function weatherTick(out, wasOut) {
    const W = window.WEATHER; const w = WC.weatherWalk && WC.weatherWalk(W, out);
    if (!w) return;
    if (w.umbrella && !umbrella) umbrella = makeUmbrella();
    if (umbrella) umbrella.visible = w.umbrella && !S.gym;
    const changed = !S.wx || S.wx.key !== w.key; S.wx = w;
    if (out && wasOut === false) {   // 剛走出正門
      if (!S.revealed && !reduceMotion.matches) { S.revealed = true; S.revealBack = S.distGoal; S.reveal = 3.4; }
      if (w.note) setTimeout(() => toast('戶外・' + ({ rain: '下雨', heavy: '大雨', wind: '強風', typhoon: '颱風' }[w.key] || '天氣'), w.note), 1400);
    } else if (out && changed && w.note && wasOut) toast('天氣變了', w.note);
  }
  function cam(camera) {
    const tn = performance.now(), dt = WC.clampDt((tn - S.last) / 1000); S.last = tn;
    if (dt > 0) step(dt);
    if (S.intro > 0) { S.intro -= dt; S.distGoal = 5.6; S.pitch = WC.damp(S.pitch, 0.36, 1.4, dt); }
    // 揭示鏡頭：走出正門那一刻，鏡頭慢慢拉遠拉高，讓整棟大樓和園區在畫面裡亮相，再回到人背後（減少動態時不做）
    if (S.reveal > 0) { S.reveal -= dt; const k = S.reveal > 1.2 ? 1 : Math.max(0, S.reveal / 1.2); S.distGoal = S.revealBack + (12 - S.revealBack) * k; S.pitch = WC.damp(S.pitch, 0.36 + 0.2 * k, 1.6, dt); if (S.reveal <= 0) S.distGoal = S.revealBack; }
    S.dist = WC.damp(S.dist, S.distGoal, S.intro > 0 || S.reveal > 0 ? 1.1 : 6, dt);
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
    // 戶外：鏡頭在老闆背後會鑽進大樓（例如剛走出正門）→ 直接切到老闆前方、看著他走出來（電影式切鏡），不在牆裡黑一片
    if (out && k < 0.35 && tn - (S.flipAt || 0) > 1200) {
      const fy = WC.wrapAngle(S.yaw + Math.PI), fx = tgt.x - Math.sin(fy) * cp * S.dist, fz = tgt.z - Math.cos(fy) * cp * S.dist;
      if (!(Math.abs(fx) < 17.6 && Math.abs(fz) < 11.6)) {   // 切過去那一邊是空的才切（牆角就維持原本拉近）
        if (S.holdYaw == null) S.holdYaw = S.yaw;
        S.yaw = fy; S.flipAt = tn; want.set(fx, tgt.y + sp * S.dist, fz); k = 1;
      }
    }
    k = Math.max(k, 0.12);
    if (!out && k < 1) {   // 室內貼著外牆：鏡頭沿牆滑（夾在大樓內），不要整個縮到老闆後腦勺
      want.x = T.MathUtils.clamp(want.x, -16.55, 16.55); want.z = T.MathUtils.clamp(want.z, -10.55, 10.55); k = 1;
      if (Math.hypot(want.x - tgt.x, want.z - tgt.z) < 1.4) want.y = Math.max(want.y, tgt.y + 1.6);   // 還是太近：拉高往下看
    }
    camera.position.lerpVectors(tgt, want, k);
    if (!out && camera.position.y - gy < 2.3) {   // 撞牆／鑽進傢俱會整片灰屏：落點在不可走格就沿視線拉回最近的空位
      const g = O.navGrids[d.fi];
      for (let s = 0; s < 10 && g && !O.navFree(g, camera.position); s++) camera.position.lerp(tgt, 0.18);
    }
    { const dx = camera.position.x - tgt.x, dz = camera.position.z - tgt.z, dh = Math.hypot(dx, dz), minD = out ? 2.4 : 3.4;
      if (dh < minD) { const ux = dh > 0.01 ? dx / dh : -Math.sin(S.yaw), uz = dh > 0.01 ? dz / dh : -Math.cos(S.yaw);
        camera.position.x = tgt.x + ux * minD; camera.position.z = tgt.z + uz * minD;
        if (!out) { camera.position.x = T.MathUtils.clamp(camera.position.x, -16.4, 16.4); camera.position.z = T.MathUtils.clamp(camera.position.z, -10.4, 10.4); }
        camera.position.y = Math.max(camera.position.y, tgt.y + 1.15); } }   // 不貼後腦勺：室內最少退 2.6m 並拉高，避免黑屏穿模
    if (!out) camera.position.y = Math.min(camera.position.y, gy + 3.1);   // 低於天花的風管、燈具（約 3.6 m 起）   // 不高過天花（上一層不畫，太高會像拆了屋頂）
    camera.position.y = Math.max(camera.position.y, gy + 0.35);
    camera.lookAt(tgt);
    camera.fov = innerWidth < innerHeight ? 68 : 52; camera.aspect = innerWidth / innerHeight; camera.near = 0.1; camera.far = 700; camera.updateProjectionMatrix();   // 直式 FOV 隨轉向即時切換
    // 讓原本的切牆、名牌邏輯知道鏡頭在哪個方向
    const c = O.controls; c.az = Math.atan2(camera.position.x - tgt.x, camera.position.z - tgt.z); c.target.copy(tgt); c.zoom = 3;
  }

  setBtn();
  const auto = !QS.has('view') && !QS.has('still') && !QS.has('shot') && !QS.has('debug');
  if (auto) setTimeout(enter, 60);   // 預設直接進開放世界
})();
