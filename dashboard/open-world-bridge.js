/* 開放世界接進現有 3D 餘裕之境（不另做一套世界）：
   老闆操控大掌錨在現有大樓走動、走近 2m 說話走開 4m 結束、小地圖、健身十區里程、藏經閣一套書目。
   dt 驅動速度（120Hz 不變兩倍）、碰撞沿用 __navBlocked、減動效、面板預設收合、手機 44px。 */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = 3.2, ENTER = 2, EXIT = 4, BOUNDS = { minX: -16.2, maxX: 16.2, minZ: -7.2, maxZ: 7.2 };
  const css = document.createElement('style');
  css.textContent = `#owBtn{position:fixed;right:12px;bottom:12px;z-index:9;min-height:44px;min-width:44px;border-radius:999px;padding:10px 16px;background:rgba(15,31,71,.9);color:#e8c36a;border:1px solid #e8c36a;font-weight:800;cursor:pointer}
  #owPanel{position:fixed;right:12px;bottom:64px;z-index:9;width:min(340px,calc(100vw - 24px));max-height:70dvh;overflow:auto;background:rgba(15,31,71,.94);color:#e6ecff;border:1px solid #2a4180;border-radius:14px;padding:12px;display:none}
  #owPanel.on{display:block}#owPanel h3{margin:8px 0 4px;color:#e8c36a;font-size:14px}#owTalk{background:#fff8e6;color:#24352e;border-radius:10px;padding:8px;min-height:40px}
  #owPad{display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin:8px 0}#owPad button{min-height:44px;min-width:44px;border-radius:10px}
  #owMini{width:100%;height:140px;background:#0c1a40;border-radius:10px}.owMuted{color:#9fb0d8;font-size:12px}
  ${reduced ? '#owPanel{transition:none}' : ''}`;
  document.head.append(css);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const btn = document.createElement('button'); btn.id = 'owBtn'; btn.textContent = '老闆操控'; btn.setAttribute('aria-label', '切換老闆操控開放世界'); btn.setAttribute('aria-expanded', 'false');
  const panel = document.createElement('section'); panel.id = 'owPanel';
  panel.innerHTML = `<h3>開放世界・老闆操控</h3><div class="owMuted">WASD／方向鍵／手機按鍵走動，走近角色說話，走開結束。健身房在 7F、藏經閣在投資研究圖書館。</div>
  <div id="owPad"><span></span><button data-k="up" aria-label="上">↑</button><span></span><button data-k="left" aria-label="左">←</button><button data-k="down" aria-label="下">↓</button><button data-k="right" aria-label="右">→</button></div>
  <div id="owTalk" role="status" aria-live="polite">走近一位角色說話。</div><h3>小地圖（本層）</h3><canvas id="owMini" width="316" height="140"></canvas>
  <h3>健身房十區・里程</h3><div id="owGym" class="owMuted">載入…</div>
  <h3>藏經閣（一套書目）</h3><div id="owBooks" class="owMuted">載入…</div>`;
  document.body.append(btn, panel);

  let on = false, talkId = null, last = 0, raf = 0; const keys = {};
  const office = () => window.__office;
  const boss = () => (office()?.dolls || []).find((d) => d?.role?.id === 'boss' && d.body?.position);
  const clearKeys = () => { for (const k in keys) keys[k] = 0; };
  btn.onclick = () => { on = !on; clearKeys(); panel.classList.toggle('on', on); btn.setAttribute('aria-expanded', String(on)); btn.textContent = on ? '結束操控' : '老闆操控'; last = performance.now(); if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); };
  addEventListener('keydown', (e) => { if (!on || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '') || e.target?.isContentEditable) return; const m = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' }[e.code]; if (m) { keys[m] = 1; e.preventDefault(); } });
  addEventListener('keyup', (e) => { const m = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' }[e.code]; if (m) keys[m] = 0; });
  panel.querySelectorAll('[data-k]').forEach((b) => { const off = () => keys[b.dataset.k] = 0; b.onpointerdown = () => keys[b.dataset.k] = 1; b.onpointerup = b.onpointerleave = b.onpointercancel = b.onlostpointercapture = off; });
  addEventListener('blur', clearKeys); document.addEventListener('visibilitychange', () => { if (document.hidden) clearKeys(); });

  function tick(nowMs) {
    if (!on) return;
    const dt = Math.min(Math.max((nowMs - last) / 1000, 0), 0.05); last = nowMs; // dt 封頂：120Hz/60Hz 同速、卡頓不瞬移
    const b = boss();
    if (b && !document.hidden) {
      const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dz = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      if (dx || dz) {
        const len = Math.hypot(dx, dz), step = SPEED * dt, p = b.body.position;
        const tryMove = (nx, nz) => { nx = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, nx)); nz = Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, nz));
          if (!window.__navBlocked || !window.__navBlocked(b.fi, { x: nx, z: nz })) { p.x = nx; p.z = nz; return true; } return false; };
        if (!tryMove(p.x + dx / len * step, p.z + dz / len * step)) { tryMove(p.x + dx / len * step, p.z); tryMove(p.x, p.z + dz / len * step); } // 沿牆滑動
        b.body.rotation.y = Math.atan2(dx, dz);
      }
      // 對話鎖定對象：走近 2m 鎖定、鎖定者走開 4m（或換層/隱藏）才結束，途中路過別人不會搶走對話
      const distTo = (d) => Math.hypot(d.body.position.x - b.body.position.x, d.body.position.z - b.body.position.z);
      let locked = talkId ? (office()?.dolls || []).find((d) => d?.role?.id === talkId && d.body?.position) : null;
      if (locked && (locked.fi !== b.fi || locked.hidden || distTo(locked) > EXIT)) { talkId = null; locked = null; }
      if (!locked) {
        const near = (office()?.dolls || []).filter((d) => d !== b && d?.body?.position && d.fi === b.fi && !d.hidden)
          .map((d) => ({ d, dist: distTo(d) })).filter((x) => x.dist <= ENTER).sort((a, c) => a.dist - c.dist)[0];
        if (near) { locked = near.d; talkId = near.d.role.id; window.__wxHost?.speak?.(near.d, near.d.role.post + '在崗，老闆請吩咐。'); }
      }
      const talkEl = panel.querySelector('#owTalk'); const talkLine = locked ? `${locked.role.name}（${locked.role.post}）：在崗，老闆請吩咐。` : '走近一位角色說話，走開 4 公尺結束。';
      if (talkEl.textContent !== talkLine) talkEl.textContent = talkLine;
      drawMini(b);
    }
    raf = requestAnimationFrame(tick);
  }
  function drawMini(b) { // 單一 transform：世界 x[-17,17] z[-8,8] → 地圖像素
    const cv = panel.querySelector('#owMini'), c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const mx = (x) => (x + 17) / 34 * W, mz = (z) => (z + 8) / 16 * H;
    c.clearRect(0, 0, W, H);
    const fl = office()?.FLOORS?.[b.fi];
    fl?.rooms?.forEach((r) => { c.fillStyle = 'rgba(232,195,106,.18)'; c.fillRect(mx(r.x0), mz(r.z0), mx(r.x1) - mx(r.x0), mz(r.z1) - mz(r.z0));
      c.fillStyle = '#e6ecff'; c.font = '10px system-ui'; c.fillText(r.name, mx(r.x0) + 3, mz(r.z0) + 12); });
    (office()?.dolls || []).filter((d) => d?.body?.position && d.fi === b.fi && !d.hidden).forEach((d) => { c.fillStyle = d === b ? '#ff6b7d' : '#3ff0d0'; c.beginPath(); c.arc(mx(d.body.position.x), mz(d.body.position.z), d === b ? 5 : 3, 0, 7); c.fill(); });
    c.fillStyle = '#e8c36a'; c.font = '11px system-ui'; c.fillText((fl?.tag || '') + ' ' + (fl?.name || ''), 6, H - 6);
  }
  // 健身十區＋里程（虛擬、localStorage 存本機、同一刺激只結算一次）
  fetch('gym/gym-config.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((g) => {
    let save = {}; try { save = JSON.parse(localStorage.getItem('ow-mileage') || '{}'); } catch {}
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
    const day = save[today] || { activeMinutes: 0, habitKinds: 0 };
    const n = (v, d = 0) => Number.isFinite(+v) ? +v : d; const score = Math.min(Math.min(Math.max(n(day.activeMinutes), 0), n(g.mileage?.activityMinCap, 20)) + Math.min(Math.max(n(day.habitKinds), 0), n(g.mileage?.habitKindCap, 3)) * n(g.mileage?.habitPoints, 2), n(g.mileage?.dayCap, 25));
    panel.querySelector('#owGym').innerHTML = (g.zones || []).map(esc).join('、') + `<br>虛擬老闆 ${esc(g.boss?.heightCm)}cm／${esc(g.boss?.weightKg)}kg・睡 ${esc(g.schedule?.sleep)}・${esc(g.schedule?.run)} 跑<br>今日里程 ${score}／${esc(g.mileage?.dayCap)} 分（暫行計分、離線同刺激只結算一次）`;
  }).catch(() => panel.querySelector('#owGym').textContent = '健身十區骨架已建，需用伺服器開啟載入。');
  fetch('library/books.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((b) => {
    panel.querySelector('#owBooks').innerHTML = (b.catalog || []).map((v) => `・[${v.kind === 'original' ? '原文' : '研究'}] ${esc(v.title)}${v.locked ? '（鎖定不動）' : ''}`).join('<br>');
  }).catch(() => panel.querySelector('#owBooks').textContent = '一套書目骨架已建，需用伺服器開啟載入。');
  window.__openWorldBridge = { get on() { return on; }, get talkId() { return talkId; }, reduced, SPEED, ENTER, EXIT };
})();
