/* 餘裕之境開放世界：共用邏輯（純函式，瀏覽器與 node 測試共用同一份）
 *
 * 來源：PR #114（Muse）的 world-core.mjs 留用部分（對話遲滯、區域、同刺激只結算一次、未定案公式不寫死），
 * 改成公尺與秒、接上大樓的 3D 開放世界（dashboard/openworld.js）。
 * 這裡不碰 DOM、不碰 three.js，只做「算」：移動、平滑、對話進出、角色回話、小地圖座標、健身帳本。
 * 瀏覽器：<script src="yuyu-office/core/world-core.js"> → window.WORLD_CORE
 * 測試：tests/openworld.test.mjs 用 vm 載入同一個檔。
 */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;

  /* ---------- 時間與平滑：用指數衰減，60Hz、120Hz、144Hz 結果一樣 ---------- */
  const DT_MAX = 0.1;   // 掉幀時一格最多算 0.1 秒，避免一次瞬移
  const clampDt = (dt) => (dt > 0 ? Math.min(DT_MAX, dt) : 0);
  /** 往目標靠近：rate＝每秒靠近的速率（1/秒）。和每格固定比例不同，不受更新頻率影響。 */
  const damp = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
  const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const dampAngle = (a, b, rate, dt) => a + wrapAngle(b - a) * (1 - Math.exp(-rate * dt));

  /* ---------- 移動：輸入（相對鏡頭）→ 世界座標位移；速度是每秒公尺，乘上 dt ---------- */
  const SPEED = { walk: 2.3, run: 4.6 };   // 公尺／秒（一般步行約 1.4，Q 版角色比例大，取 2.3 讓大樓走起來不拖）
  /**
   * @param {{ix:number, iz:number}} input  ix＝右正、iz＝前正，長度 0～1（搖桿推多少就多快）
   * @param {number} yaw 鏡頭朝向（弧度）
   * @param {boolean} run
   * @param {number} dt 秒
   * @returns {null | {dx:number, dz:number, heading:number, speed:number}}
   */
  function moveDelta(input, yaw, run, dt) {
    let ix = input.ix || 0, iz = input.iz || 0;
    const L = Math.hypot(ix, iz);
    if (L < 0.12) return null;                   // 搖桿死區
    if (L > 1) { ix /= L; iz /= L; }
    const k = Math.min(1, L);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw);
    const mx = fx * iz + rx * ix, mz = fz * iz + rz * ix, ml = Math.hypot(mx, mz) || 1;
    const speed = (run ? SPEED.run : SPEED.walk) * k, step = speed * clampDt(dt);
    return { dx: (mx / ml) * step, dz: (mz / ml) * step, heading: Math.atan2(mx, mz), speed };
  }

  /* ---------- 走近說話：2 公尺內開始、4 公尺外才結束（遲滯，邊界不閃） ---------- */
  const TALK = { enter: 2.0, exit: 4.0 };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  /**
   * @param {string|null} curId 目前在對話的對象
   * @param {{x:number,z:number}} boss
   * @param {{id:string,x:number,z:number}[]} npcs 同一層、看得見的人
   */
  function talkNext(curId, boss, npcs, opt = TALK) {
    if (curId) { const cur = npcs.find((n) => n.id === curId); if (cur && dist(boss, cur) <= opt.exit) return curId; }
    let best = null, bd = opt.enter;
    for (const n of npcs) { const d = dist(boss, n); if (d <= bd) { bd = d; best = n; } }
    return best ? best.id : null;
  }
  /** 是不是「走過去找他」：剛剛還在走、現在停下來、面朝對方（不是背對著擦身而過） */
  function approached(boss, heading, npc, wasMoving, nowMoving) {
    if (!wasMoving || nowMoving) return false;
    const dx = npc.x - boss.x, dz = npc.z - boss.z, L = Math.hypot(dx, dz) || 1;
    return (Math.sin(heading) * dx + Math.cos(heading) * dz) / L > 0.5;
  }

  /* ---------- 區域判定（#114 留用，大樓用 roomAt，戶外與自訂區塊用這個） ---------- */
  const zoneAt = (p, zones) => zones.find((z) => p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1) || null;

  /* ---------- 角色回話：照他自己的思維（在忙什麼、在意什麼、口頭禪、最近的工作），不是寫死的台詞 ---------- */
  const PERIOD_HI = { 凌晨: '這麼晚還在？', 清晨: '早安！', 上午: '早安！', 中午: '午安，吃了嗎？', 下午: '午安！', 晚上: '晚安，辛苦了！', 深夜: '這麼晚還在？' };
  const FOCUS_STATES = /focus|type|deep|meeting|call|present|headphones|review|test|code|draw|write/;
  /** 決定性的亂數（同一組輸入，答案一樣，測試才穩） */
  function seeded(seed) { let h = 2166136261; const s = String(seed); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
  /**
   * @param {object} c
   * @param {{id:string,name:string,post:string,sup?:string,mind?:{asks?:string,values?:string,saysNoWhen?:string,priorities?:string[]},voice?:{catchphrase?:string}}} c.role
   * @param {{k:string,n:string,kind?:string,say?:string}} c.state  他現在在做的事
   * @param {string} c.period  台灣時段
   * @param {boolean} [c.inEvent]  正在開會、聊天等別人的事件裡
   * @param {number} [c.timesToday]  今天老闆已經找他聊幾次
   * @param {{kind:string,a:string,b:string,topic:string,lines:[number,string][]}[]} [c.talks]  talk.js（從真實工作產生的對話）
   * @param {string} [c.extra]  角色專屬補充（例如教練依健身帳本給的建議）
   * @param {string|number} [c.seed]
   * @returns {{accept:boolean, lines:{who:'boss'|'npc', text:string}[], reason:string}}
   */
  function composeReply(c) {
    const r = c.role || {}, st = c.state || { k: '', n: '' }, mind = r.mind || {}, rnd = seeded(c.seed != null ? c.seed : r.id + st.k);
    const hi = PERIOD_HI[c.period] || '老闆好！', lines = [];
    const busy = FOCUS_STATES.test(st.k) || st.kind === '運動';
    if (c.inEvent) return { accept: false, reason: 'event', lines: [{ who: 'npc', text: `老闆，我這邊正在${st.n || '忙'}，等一下去找您。` }] };
    // 專心中的人：看自己重視什麼決定要不要停下來（把「專注」「品質」「準時」放前面的人比較會請老闆等一下）
    const guards = (mind.priorities || []).slice(0, 2).join('').match(/專注|品質|準時|安全|正確|沒人受傷/);
    if (busy && guards && rnd() < 0.55) return { accept: false, reason: 'busy', lines: [{ who: 'npc', text: `老闆好，我在${st.n}，「${mind.priorities[0]}」對我最重要，可以等我一下嗎？` }] };
    if ((c.timesToday || 0) >= 3) return { accept: true, reason: 'again', lines: [{ who: 'boss', text: '又是我。' }, { who: 'npc', text: '老闆今天很常來耶，我都在。' }] };
    // 老闆開口：有沒有之前說好要追的事（talk.js 裡老闆問過他的進度）
    const mine = (c.talks || []).filter((t) => t.a === r.id || t.b === r.id);
    const follow = mine.find((t) => t.kind === 'progress' && t.a === 'boss' && t.b === r.id);
    const work = mine.find((t) => t.kind === 'share' && t.a === r.id) || mine.find((t) => t.a === r.id);
    lines.push({ who: 'boss', text: follow ? `${r.name}，上次說的「${follow.topic}」後來呢？` : `${hi}最近在忙什麼？` });
    // 他回答：自己正在做的事＋最近真實完成的工作
    const doing = st.n ? `我在${st.n}。` : '';
    if (follow) { const ans = follow.lines.find((l) => l[0] === 1); lines.push({ who: 'npc', text: ans ? ans[1] : `${doing}那件事有進度了。` }); }
    else if (work) lines.push({ who: 'npc', text: `${doing}剛完成「${work.topic}」。` });
    else lines.push({ who: 'npc', text: `${hi}${doing}` });
    if (c.extra) lines.push({ who: 'npc', text: c.extra });
    // 收尾：他自己的口頭禪或他一定會問的問題（每個人不一樣）
    const tail = [mind.asks, r.voice && r.voice.catchphrase, st.say].filter(Boolean);
    if (tail.length) lines.push({ who: 'npc', text: tail[Math.floor(rnd() * tail.length)] });
    return { accept: true, reason: follow ? 'follow' : 'chat', lines };
  }

  /* ---------- 小地圖：世界座標 → 畫布座標（超出邊界的點夾在邊上，不會畫到圖外） ---------- */
  function mapTransform(rect, W, H) {
    const sx = W / (rect.x1 - rect.x0), sz = H / (rect.z1 - rect.z0);
    return {
      to(x, z, clamp = true) { let u = (x - rect.x0) * sx, v = (z - rect.z0) * sz; if (clamp) { u = Math.max(0, Math.min(W, u)); v = Math.max(0, Math.min(H, v)); } return [u, v]; },
      inside(x, z) { return x >= rect.x0 && x <= rect.x1 && z >= rect.z0 && z <= rect.z1; },
      scale: [sx, sz],
    };
  }

  /* ---------- 健身帳本：同一個刺激只結算一次（離線成長防刷，#114 留用並改成依日期分桶） ---------- */
  /** 台灣日期 YYYY-MM-DD（台灣沒有日光節約） */
  const dayKey = (ms) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10);
  const KEEP_DAYS = 35;
  /**
   * @param {{days:Object<string,{ids:string[],min:Object<string,number>}>}} ledger
   * @param {{id:string, day:string, cat:'aerobic'|'strength'|'mobility', minutes:number}} s
   */
  function settleStimulus(ledger, s) {
    if (!s || !s.id || !s.day) throw new Error('stimulus 需要 id 與 day');
    const L = { days: Object.assign({}, (ledger && ledger.days) || {}) };
    const day = L.days[s.day] ? { ids: L.days[s.day].ids.slice(), min: Object.assign({}, L.days[s.day].min) } : { ids: [], min: {} };
    if (day.ids.includes(s.id)) return { ledger: ledger || L, applied: false };
    day.ids.push(s.id); day.min[s.cat] = (day.min[s.cat] || 0) + (s.minutes || 0); L.days[s.day] = day;
    // 只留最近 35 天，帳本不會無限長
    const keys = Object.keys(L.days).sort(); while (keys.length > KEEP_DAYS) delete L.days[keys.shift()];
    return { ledger: L, applied: true };
  }
  /**
   * 戶外天氣對老闆走路的影響（室內一律不受影響）。照現實：小雨撐傘照走、大雨走慢一點、強風與颱風明顯變慢並提醒回室內。
   * @param {{rain?:number, wind?:number, typhoon?:boolean, cond?:string}} W  weather.js 的 window.WEATHER
   * @param {boolean} outside
   * @returns {{speedMul:number, umbrella:boolean, key:string, note:string}}
   */
  function weatherWalk(W, outside) {
    if (!outside || !W) return { speedMul: 1, umbrella: false, key: 'in', note: '' };
    const rain = +W.rain || 0, wind = +W.wind || 0;
    if (W.typhoon) return { speedMul: 0.6, umbrella: false, key: 'typhoon', note: '颱風天：傘撐不住、頂著風走得慢，先回室內比較安全' };
    let mul = 1, key = 'clear', note = '';
    if (rain > 0.05) { mul = rain >= 0.9 ? 0.85 : 0.95; key = rain >= 0.9 ? 'heavy' : 'rain'; note = rain >= 0.9 ? '大雨：撐傘、地面濕滑，放慢腳步' : '下雨：撐傘出門'; }
    if (wind > 0.6) { mul = Math.min(mul, 0.85); key = key === 'clear' ? 'wind' : key; note = note ? note + '；風也很大' : '風很大，走路被吹得慢一點'; }
    return { speedMul: mul, umbrella: rain > 0.05 && wind <= 0.85, key, note };
  }
  /** 未定案的公式不寫死：config 裡沒核准就回傳「待定」，不編數字 */
  function formulaStatus(config, key) {
    const v = config && config.formulas && config.formulas[key];
    return v && v.status === 'approved' ? { ready: true, value: v.value } : { ready: false, reason: '待老闆定案（暫行，不計算）' };
  }

  /* ---------- 自動走過去（總台點一站、上一站／下一站）：沿路徑點走，不瞬移 ---------- */
  // p：目前位置；pts：剩下的路徑點；run：跑步；回傳這一格的位移、面向、還剩哪些點（到了就是空陣列）
  function pathStep(p, pts, dt, run = false) {
    let left = (run ? SPEED.run : SPEED.walk) * clampDt(dt), x = p.x, z = p.z, i = 0, heading = null;
    while (i < pts.length && left > 1e-6) {
      const dx = pts[i].x - x, dz = pts[i].z - z, d = Math.hypot(dx, dz);
      if (d < 1e-4) { i++; continue; }
      heading = Math.atan2(dx, dz);
      if (d <= left) { x = pts[i].x; z = pts[i].z; left -= d; i++; } else { x += dx / d * left; z += dz / d * left; left = 0; }
    }
    return { dx: x - p.x, dz: z - p.z, heading, rest: pts.slice(i), arrived: i >= pts.length };
  }

  const api = { TAU, DT_MAX, SPEED, TALK, PERIOD_HI, clampDt, damp, dampAngle, wrapAngle, moveDelta, talkNext, approached, zoneAt, composeReply, seeded, mapTransform, dayKey, settleStimulus, formulaStatus, weatherWalk, pathStep };
  root.WORLD_CORE = api;
})(typeof window !== 'undefined' ? window : globalThis);
