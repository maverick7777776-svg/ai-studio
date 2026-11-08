// 33 位行員：會走路、上班、串門子、聊天；依台灣時間決定去哪裡
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { assign, loadClips, loadAvatar } from './avatars.js';
import { LV } from './island.js';
import { Mind, periodOf as _periodOf, diaryAdd, diaryLoad } from './mind.js';

export const DEPT = {
  direct: { n: '行主陽台', c: '#c7a0e8', hall: 'study' }, project: { n: '引航室', c: '#7cc4f0', hall: 'pilot' },
  rnd: { n: '墨工房', c: '#e08a4a', hall: 'forge' }, quality: { n: '驗圖檯', c: '#d0505a', hall: 'audit' },
  design: { n: '繪籤房', c: '#3fb58a', hall: 'atelier' }, intel: { n: '契檯', c: '#b9bec6', hall: 'contract' },
  fin: { n: '漂價廳', c: '#36a3ad', hall: 'drift' },
};

/* 步道網：節點 [x, y, z]，邊雙向 */
const N = {}, E = {};
function node(id, x, y, z) { N[id] = new THREE.Vector3(x, y, z); E[id] = E[id] || new Set(); }
function edge(a, b) { E[a].add(b); E[b].add(a); }
function chain(...ids) { for (let i = 1; i < ids.length; i++) edge(ids[i - 1], ids[i]); }

export function buildNav(halls) {
  const T3 = LV.l3, T2 = LV.l2;
  // 頂層前廊
  [-122, -100, -84, -66, -48, -26, 0, 22, 44, 66, 90, 106, 128].forEach(x => node('p' + x, x, T3, -20));
  chain(...[-122, -100, -84, -66, -48, -26, 0, 22, 44, 66, 90, 106, 128].map(x => 'p' + x));
  // 後廊（主屋與左翼館後側之間）
  node('b-66', -66, T3, -46); edge('b-66', 'p-66'); node('b-100', -100, T3, -46); edge('b-100', 'p-100'); chain('b-100', 'b-66');
  // 大階梯
  node('stairTop', 0, T3, -15); node('stairBot', 0, T2, 1); edge('p0', 'stairTop'); edge('stairTop', 'stairBot');
  // 第二層
  node('court', 0, T2, 16); node('gate', 0, T2, 40); node('w1', -20, T2, 34); node('w2', -48, T2, 64); node('e1', 26, T2, 18); node('bridge', 31, T2, 6);
  node('e2', 70, T2, 20); node('gymDoor', 102, T2, 12); node('poolDeck', 104, T2, 30);
  chain('stairBot', 'court', 'gate'); chain('court', 'w1', 'w2'); chain('court', 'e1', 'e2', 'gymDoor'); edge('e2', 'poolDeck'); edge('gymDoor', 'poolDeck'); edge('e1', 'bridge');
  // 各館門口與室內
  const door = (h, from) => {
    const p = h.p; const dz = (p.d || 10) / 2 + 2.2;
    const dId = 'door:' + h.id, iId = 'in:' + h.id;
    node(dId, p.x, p.floorY, p.z + dz); node(iId, p.x, p.floorY, p.z + dz - 3.5);
    edge(dId, from); edge(dId, iId);
  };
  const H = Object.fromEntries(halls.map(h => [h.id, h]));
  door(H.study, 'p0'); door(H.living, 'p44'); door(H.atelier, 'b-100'); door(H.forge, 'b-66'); door(H.pilot, 'p-84');
  door(H.guest, 'p106'); door(H.contract, 'w1'); door(H.audit, 'w2');
  // 主屋兩個門口其實在同一棟，書房門與客廳門位置分開
  N['door:study'].set(-4, H.study.p.floorY, -44); N['in:study'].set(-4, H.study.p.floorY, -50);
  N['door:living'].set(34, H.living.p.floorY, -44); N['in:living'].set(34, H.living.p.floorY, -50);
  node('door:drift', -118, H.drift.p.floorY, -44); node('in:drift', -118, H.drift.p.floorY, -52); chain('p-122', 'door:drift', 'in:drift');
  node('door:tea', 46, H.tea.p.floorY, 6); edge('bridge', 'door:tea'); node('in:tea', 46, H.tea.p.floorY, 6.01); edge('door:tea', 'in:tea');
  node('door:gym', 102, H.gym.p.floorY, 9); edge('gymDoor', 'door:gym'); node('in:gym', 102, H.gym.p.floorY, 4); edge('door:gym', 'in:gym');
  node('door:pool', 106, T2 + 0.2, 32); edge('poolDeck', 'door:pool'); node('in:pool', 106, T2 + 0.2, 31.5); edge('door:pool', 'in:pool');
  node('onsen', 128, T3 + 0.9, -36); edge('p128', 'onsen');
}

/* 大樓版：每區入口接到該層前廊，前廊搭電梯上下 */
export function buildNavTower(halls) {
  for (const n of halls.nav) { node('in:' + n.id, n.x, n.y, n.z); }
  halls.floors.forEach((y, i) => { node('core:' + i, 0, y, 9); if (i) edge('core:' + i, 'core:' + (i - 1)); });
  for (const n of halls.nav) edge('in:' + n.id, 'core:' + n.fi);
  for (let i = 0; i < halls.nav.length; i++) for (let j = i + 1; j < halls.nav.length; j++) if (halls.nav[i].fi === halls.nav[j].fi) edge('in:' + halls.nav[i].id, 'in:' + halls.nav[j].id);
}
function route(from, to) {
  if (from === to) return [to];
  const prev = { [from]: null }, q = [from];
  while (q.length) { const c = q.shift(); if (c === to) break; for (const n of E[c] || []) if (!(n in prev)) { prev[n] = c; q.push(n); } }
  if (!(to in prev)) return [to];
  const out = []; for (let c = to; c; c = prev[c]) out.unshift(c); return out;
}

/* 台灣時間與今天每個人該在哪裡（與 estate.js 同一套規則） */
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
export const periodOf = _periodOf;
function whereFor(id, period, date) {
  const r = hash(id + date + period);
  switch (period) {
    case '早上': case '下午': return r < 0.92 ? 'work' : r < 0.96 ? 'tea' : 'living';
    case '中午': return r < 0.55 ? 'living' : r < 0.68 ? 'tea' : r < 0.78 ? 'pool' : 'work';
    case '早晨': return r < 0.28 ? 'gym' : r < 0.42 ? 'pool' : r < 0.5 ? 'tea' : r < 0.7 ? 'living' : 'work';
    case '晚上': return r < 0.3 ? 'work' : r < 0.52 ? 'living' : r < 0.62 ? 'tea' : r < 0.74 ? 'gym' : r < 0.84 ? 'pool' : r < 0.9 ? 'guest' : 'home';
    default: return r < 0.18 ? 'work' : r < 0.32 ? 'guest' : r < 0.38 ? 'tea' : 'home';   // 凌晨：守夜盯美股的、睡客房的、泡湯的，其他人回家
  }
}
const SIT = new Set(['study', 'atelier', 'forge', 'pilot', 'contract', 'audit', 'drift']);
const DOING = { work: '在座位上做事', coffee: '去倒茶', stretch: '起來伸展', read: '去翻書', window: '看窗外', chat: '找人聊', walk: '走路中', run: '在跑步機上跑步', swim: '在游泳', soak: '在泡湯', sleep: '在睡覺', idle: '休息中', sit: '坐著休息', talk: '聊天中' };
/* 每種狀態輪流播的真人動作 */
const LOOP = { desk: ['desk', 'deskThink', 'desk', 'deskLook'], sit: ['sit', 'sitTalk', 'sit'], stand: ['idle', 'breathe', 'look', 'idle'], gym: ['stretch', 'breathe', 'stretch', 'idle'] };
const TRIP_CLIP = { coffee: 'drink', stretch: 'stretch', read: 'look', window: 'breathe', chat: 'talk' };
const WALK_SPEED = 1.25;   // 走路動作本身的步速（公尺／秒），移動速度不同時調播放速度，腳才不會滑

export class People {
  constructor(scene, halls, roster, talk, labelLayer) {
    this.scene = scene; this.halls = Object.fromEntries(halls.map(h => [h.id, h])); this.roster = roster; this.talk = talk;
    this.layer = labelLayer; this.list = []; this.live = {};
    this.usedRest = {}; this.ray = new THREE.Raycaster();
  }
  async init(env) {
    const AV = assign(this.roster);
    const [cm, cf] = await Promise.all([loadClips('m'), loadClips('f')]);
    this.clips = { m: cm, f: cf };
    const models = {};
    await Promise.all([...new Set(Object.values(AV).map(a => a.name))].map(async n => { models[n] = await loadAvatar(n); }));
    const seatIdx = {};
    for (const r of this.roster) {
      const d = DEPT[r.dept] || DEPT.direct, hall = this.halls[d.hall], av = AV[r.id], g = models[av.name];
      if (!g) continue;
      const i = seatIdx[d.hall] = (seatIdx[d.hall] ?? -1) + 1;
      const seat = hall.seats[i % hall.seats.length];
      // 外層 o 用公尺、管位置與朝向；裡面是 Rocketbox 原檔（公分），縮 0.01
      const body = SkeletonUtils.clone(g.scene); body.scale.setScalar(0.01);
      body.traverse(m => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        const mt = m.material; if (mt && !mt.userData.fixed) { mt.userData.fixed = 1; if (mt.map) mt.map.anisotropy = 4; mt.envMapIntensity = 0.55; if (mt.name === 'head') mt.roughness = 0.5; } });
      const o = new THREE.Group(); o.rotation.order = 'YXZ'; o.add(body); o.userData.personId = r.id;
      this.scene.add(o);
      const mixer = new THREE.AnimationMixer(body);
      const label = document.createElement('div'); label.className = 'pl'; label.style.setProperty('--c', d.c);
      label.innerHTML = `<b>${r.name}</b><i></i>`; this.layer.appendChild(label);
      const bub = document.createElement('div'); bub.className = 'pb'; this.layer.appendChild(bub);
      const p = { r, d, o, body, g: av.g, avatar: av.name, mixer, act: {}, cur: null, seat, home: d.hall, path: [], target: null, wait: 0, label, bub, bubT: 0, at: null, speed: 1.3, log: [], pose: 'stand', loopK: 'stand', loopI: 0, loopT: 0 };
      p.mind = new Mind(p);
      this.play(p, 'idle', 0);
      mixer.setTime(Math.random() * 3);
      this.list.push(p);
    }
    this.replan(env, true);
  }
  action(p, name) { if (!p.act[name]) { const c = this.clips[p.g][name]; if (!c) return null; p.act[name] = p.mixer.clipAction(c); } return p.act[name]; }
  play(p, name, fade = 0.35, speed = 1) {
    const a = this.action(p, name); if (!a) return;
    a.timeScale = speed; if (p.cur === name) return;
    a.reset().fadeIn(fade).play(); const old = p.cur && p.act[p.cur]; if (old) old.fadeOut(fade); p.cur = name;
  }
  /* 停著的時候輪流換動作：坐桌前打字→思考→看旁邊；站著呼吸→張望 */
  loop(p, key, fade = 0.6) { p.loopK = key; p.loopI = Math.floor(Math.random() * 3); p.loopT = 4 + Math.random() * 8; this.play(p, LOOP[key][p.loopI % LOOP[key].length], fade); }
  /* 場景裡的家具（不含人、粒子），射線用 */
  solids() { return this.scene.children.filter(c => !c.userData.personId && !c.isPoints && c.visible); }
  /* 從上往下打一條線，找這一點的家具／地板高度 */
  surface(x, y, z, up = 1.4) {
    this.ray.set(new THREE.Vector3(x, y + up, z), new THREE.Vector3(0, -1, 0)); this.ray.far = up + 0.4;
    const h = this.ray.intersectObjects(this.solids(), true).find(i => i.object.visible && !(i.object.material && i.object.material.transparent && i.object.material.opacity < 0.5));
    return h ? h.point.y - y : null;
  }
  /* 這一點能不能站人：正下方是地板，四周 0.3 米內也沒有家具 */
  clear(x, y, z) {
    for (const [dx, dz] of [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) { const h = this.surface(x + dx, y, z + dz, 2.2); if (h === null || h > 0.12 || h < -0.3) return false; }
    return true;
  }
  /* 這一點附近 0.8 米內有沒有別人（站著或正要走去的點） */
  taken(v, self) { return this.list.some(q => q !== self && !q.away && ((q.target && q.path.length === 0 ? q.target : q.o.position).distanceTo(v) < 0.8)); }
  /* 兩點之間膝蓋高度有沒有東西擋著 */
  open(a, b, y) {
    const d = new THREE.Vector3(b.x - a.x, 0, b.z - a.z), L = d.length(); if (L < 0.05) return true;
    for (const hy of [0.35, 0.9]) { this.ray.set(new THREE.Vector3(a.x, y + hy, a.z), d.clone().normalize()); this.ray.far = L;
      if (this.ray.intersectObjects(this.solids(), true).some(i => i.object.visible && !(i.object.material && i.object.material.transparent))) return false; }
    return true;
  }
  spotFor(p, where) {
    if (where === 'work') { const s = p.seat; return { node: 'in:' + p.home, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: s.act || (SIT.has(p.home) ? 'desk' : 'stand'), seat: s, in: s.in || 'side' }; }
    if (where === 'home') return null;
    const h = this.halls[where]; if (!h || !h.rest) return null;
    const used = this.usedRest[where] = this.usedRest[where] || new Set();
    const i = h.rest.findIndex((_, k) => !used.has(k)); if (i < 0) return null;
    used.add(i); p.restKey = [where, i];
    const s = h.rest[i]; return { node: 'in:' + where, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: s.act || 'stand', via: s.via, seat: s, in: s.in || 'front' };
  }
  note(p, text, kind = 'do') { const d = new Date(Date.now() + 8 * 3600e3), t = `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; p.log.push({ t, text, kind }); if (p.log.length > 40) p.log.shift();
    if (this.env) diaryAdd(this.env.date, p.r.id, { t, text, kind, mood: p.mind ? p.mind.mood[0] : '' }); }
  think(p, text) { p.mind.thought = text; this.note(p, text, 'think'); this.say(p, text, true); }
  placeName(where) { if (where === 'work') return null; const h = this.halls[where]; return h ? h.name : null; }
  replan(env, instant = false) {
    this.usedRest = {}; this.env = env; diaryLoad(env.date);
    for (const p of this.list) {
      const lv = this.live[p.r.id];
      let where = lv && lv.status === 'working' ? 'work' : whereFor(p.r.id, env.period, env.date);
      let spot = this.spotFor(p, where);
      if (!spot && where !== 'home') spot = this.spotFor(p, 'work');
      p.away = !spot; p.o.visible = !!spot; p.label.style.display = spot ? '' : 'none';
      if (!spot) { if (p.where !== 'home') this.note(p, `${env.period}：下班回家`); p.where = 'home'; p.mind.doing = '下班回家'; this.unpose(p); continue; }
      p.goal = spot; p.where = where;
      { const nm = where === 'work' ? (this.halls[p.home] ? this.halls[p.home].name : '自己的館') : this.placeName(where); if (nm) this.note(p, `${env.period}：${where === 'work' ? '回到' + nm + '的座位做事' : '到' + nm}`); }
      if (where !== 'work' && where !== 'home') p.mind.thought = p.mind.placeThought(where);
      p.trip = null;
      if (instant || !p.at) { this.unpose(p); p.o.position.copy(spot.pos); p.o.rotation.y = spot.r; p.at = spot.node; p.path = []; p.target = null; p.arriveAs = spot; this.arrive(p, true); }
      else this.walkTo(p, spot);
    }
  }
  /* 入座前的站位：桌椅從旁邊進、沙發凳子從前面坐下 */
  approach(spot) {
    const a = spot.act; if (a !== 'sit' && a !== 'desk' && a !== 'sleep') return null;
    const fx = Math.sin(spot.r), fz = Math.cos(spot.r), s = spot.pos;
    if (a === 'sleep') return null;
    if (spot.in === 'front') return new THREE.Vector3(s.x + fx * 0.75, s.y, s.z + fz * 0.75);
    // 側面：先試右邊，不行試左邊
    for (const k of [1, -1]) { const v = new THREE.Vector3(s.x + fz * 0.75 * k - fx * 0.1, s.y, s.z - fx * 0.75 * k - fz * 0.1); if (this.clear(v.x, v.y, v.z)) return v; }
    return new THREE.Vector3(s.x - fx * 0.9, s.y, s.z - fz * 0.9);   // 都擋住就從椅背後面
  }
  walkTo(p, spot, direct = false) {
    const from = p.o.position.clone();
    this.unpose(p);
    // 從座位站起來：先退到入座點再走
    const leave = p.leaveFrom; p.leaveFrom = null;
    const nodes = direct ? [] : route(p.at, spot.node);
    p.path = []; if (leave) p.path.push(leave);
    p.path.push(...nodes.map(n => N[n].clone()));
    if (spot.via) p.path.push(new THREE.Vector3(spot.via[0], spot.pos.y, spot.via[1]));
    const ap = this.approach(spot); if (ap) p.path.push(ap);
    p.path.push(spot.pos.clone()); p.seatIn = !!ap;
    p.finalR = spot.r; if (!direct) p.at = spot.node; p.arriveAs = spot;
    if (from.distanceTo(p.path[0]) < 0.05) p.path.shift();
    p.target = p.path.shift(); this.play(p, 'walk', 0.3, p.speed / WALK_SPEED); p.mind.doing = DOING.walk;
  }
  /* 到了：依地點擺姿勢（坐桌前、坐沙發、跑步機、睡覺、游泳、泡湯） */
  arrive(p, instant = false) {
    const s = p.arriveAs || p.goal || {}; p.arriveAs = null; const a = s.act || 'stand';
    p.o.rotation.y = s.r ?? p.o.rotation.y;
    const pos = p.o.position, y0 = pos.y; p.baseY = y0; p.lift = 0;
    if (a === 'sit' || a === 'desk') {
      // 椅面高度用射線量，讓臀部剛好落在椅墊上（Rocketbox 坐姿骨盆約離地 0.6 米、椅面約 0.47）
      const seat = s.seat || {}; if (seat.sh == null) { const h = this.surface(pos.x, y0, pos.z, 0.9); seat.sh = h !== null && h > 0.25 && h < 0.8 ? h : 0.45; }
      p.lift = seat.sh - (p.g === 'f' ? 0.475 : 0.46); p.pose = 'sit';
      p.leaveFrom = this.approach(s);
      this.loop(p, a === 'desk' && p.where === 'work' ? 'desk' : 'sit', instant ? 0 : 0.6);
    } else if (a === 'sleep') {
      const h = this.surface(pos.x - Math.sin(p.o.rotation.y) * 0.8, y0, pos.z - Math.cos(p.o.rotation.y) * 0.8, 1.2); p.lift = (h !== null && h > 0.2 && h < 1 ? h : 0.6) + 0.1; p.pose = 'sleep'; p.o.rotation.x = -Math.PI / 2; this.play(p, 'breathe', instant ? 0 : 0.5, 0.6);
    } else if (a === 'swim') { p.pose = 'swim'; p.o.rotation.x = Math.PI / 2 - 0.15; p.swim = { x0: pos.x, dir: 1 }; this.play(p, 'walk', 0.5, 0.7); }
    else if (a === 'soak') { p.pose = 'soak'; p.lift = -0.88; this.play(p, 'sit', 0.5); }
    else if (a === 'run') { p.pose = 'run'; this.play(p, 'run', 0.4, 1); }
    else { p.pose = 'stand'; if (p.trip && TRIP_CLIP[p.trip.kind]) this.play(p, TRIP_CLIP[p.trip.kind], 0.5); else this.loop(p, s.gym ? 'gym' : 'stand', instant ? 0 : 0.6); }
    p.liftT = instant ? 1 : 0;
    p.mind.doing = p.trip ? DOING[p.trip.kind] : p.where === 'work' ? DOING.work : DOING[a] || DOING.idle;
  }
  unpose(p) { if (p.baseY != null) { p.o.position.y = p.baseY; p.baseY = null; } p.lift = 0; p.o.rotation.x = 0; p.pose = 'stand'; p.swim = null; }
  /* 座位上的人偶爾自己起來做點別的事（倒茶、伸展、翻書、看窗外），先找一個不在家具裡、走得過去的點 */
  trip(p, kind) {
    const h = this.halls[p.home]; if (!h || !h.p || !h.p.w) return false;
    const P = h.p, s = p.seat, cx = P.x, cz = P.z, hw = P.w / 2 - 1.2, hd = P.d / 2 - 1.0, y = s.y;
    const start = p.leaveFrom || new THREE.Vector3(s.x, y, s.z);
    let pick = null;
    for (let k = 0; k < 24 && !pick; k++) {
      let x, z, r;
      if (h.id === 'drift') { const a = Math.random() * Math.PI * 2, R = 7.6 + Math.random() * 1.2; x = cx + Math.cos(a) * R; z = cz + Math.sin(a) * R; r = Math.atan2(-Math.cos(a), -Math.sin(a)); }
      else if (kind === 'window') { x = cx + (Math.random() - 0.5) * 2 * hw; z = cz + hd - Math.random() * 0.8; r = 0; }
      else if (kind === 'read' || kind === 'coffee') { x = cx + (Math.random() - 0.5) * 2 * hw; z = cz - hd + 0.6 + Math.random() * 1.2; r = Math.PI; }
      else { const a = Math.random() * Math.PI * 2, R = 1.2 + Math.random() * 1.5; x = start.x + Math.cos(a) * R; z = start.z + Math.sin(a) * R; r = Math.random() * 6; }
      x = Math.max(cx - hw, Math.min(cx + hw, x)); z = Math.max(cz - hd, Math.min(cz + hd, z));
      const v = new THREE.Vector3(x, y, z);
      if (!this.taken(v, p) && this.clear(x, y, z) && this.open(start, v, y)) pick = { pos: v, r };
    }
    if (!pick) return false;
    p.trip = { kind, t: kind === 'stretch' ? 7 : 8 + Math.random() * 8, back: { node: p.at, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: s.act || (SIT.has(p.home) ? 'desk' : 'stand'), seat: s, in: s.in || 'side' }, phase: 'go' };
    this.think(p, p.mind.breakThought(kind));
    this.walkTo(p, { node: p.at, pos: pick.pos, r: pick.r, act: 'stand' }, true);
    return true;
  }
  /* 偶爾串門子：走到同事桌邊聊一段，再回座 */
  errand() {
    const free = this.list.filter(p => !p.away && !p.target && !p.talking && !p.trip && (p.pose === 'sit' || p.pose === 'stand'));
    if (free.length < 2) return;
    const a = this.wantChat && free.includes(this.wantChat) ? this.wantChat : free[Math.floor(Math.random() * free.length)]; this.wantChat = null;
    const pairs = (this.talk.talks || []).filter(t => t.a === a.r.id || t.b === a.r.id);
    const t = pairs.length ? pairs[Math.floor(Math.random() * pairs.length)] : null;
    const otherId = t ? (t.a === a.r.id ? t.b : t.a) : null;
    const b = this.list.find(p => p.r.id === otherId && !p.away && !p.target && !p.trip && !p.talking) || free.find(p => p !== a && p.home === a.home);
    if (!b) return;
    // 走到同事旁邊站著聊：繞著對方找一個不在家具裡的點
    const bp = b.o.position, by = b.baseY ?? bp.y; let spot = null;
    for (const da of [1.2, -1.2, 1.9, -1.9, 0.6, -0.6, 2.6, -2.6, Math.PI]) { const ang = b.o.rotation.y + da, v = new THREE.Vector3(bp.x + Math.sin(ang) * 1.1, by, bp.z + Math.cos(ang) * 1.1); if (!this.taken(v, a) && this.clear(v.x, by, v.z)) { spot = { node: b.at, pos: v, r: ang + Math.PI, act: 'stand' }; break; } }
    if (!spot) return;
    a.back = a.goal; a.visit = { b, t }; this.walkTo(a, spot); a.mind.doing = '去找 ' + b.r.name;
  }
  converse(a, b, t) {
    const lines = t ? t.lines.map(l => ({ who: l[0] ? (t.a === a.r.id ? b : a) : (t.a === a.r.id ? a : b), text: l[1] })) : [{ who: a, text: '這份我看一下，等等回你。' }, { who: b, text: '好，我先處理手上這件。' }];
    a.talking = b.talking = true;
    this.note(a, `找 ${b.r.name} 聊${t && t.topic ? '「' + t.topic + '」' : '工作'}`); this.note(b, `${a.r.name} 來找我聊${t && t.topic ? '「' + t.topic + '」' : '工作'}`);
    const face = (x, y) => { x.o.rotation.y = Math.atan2(y.o.position.x - x.o.position.x, y.o.position.z - x.o.position.z); };
    face(a, b); if (b.pose !== 'sit') face(b, a); a.mind.doing = b.mind.doing = DOING.talk;
    let k = 0;
    const step = () => {
      if (k >= lines.length) { a.talking = b.talking = false; this.play(a, 'idle'); if (b.pose === 'sit') this.loop(b, b.where === 'work' && b.seat && !b.trip ? 'desk' : 'sit'); else this.play(b, 'idle'); if (a.back) this.walkTo(a, a.back); a.back = null; b.mind.doing = b.where === 'work' ? DOING.work : DOING.idle; return; }
      const l = lines[k++]; this.say(l.who, l.text); const other = l.who === a ? b : a; this.play(l.who, l.who.pose === 'sit' ? 'sitTalk' : Math.random() < 0.5 ? 'talk' : 'talk2', 0.4); this.play(other, other.pose === 'sit' ? 'sit' : 'idle', 0.4);
      setTimeout(step, Math.min(5200, 1800 + l.text.length * 70));
    };
    step();
  }
  say(p, text, think = false) { p.bub.textContent = text; p.bub.classList.toggle('think', think); p.bubT = Math.min(6, 2.4 + text.length * 0.08); p.bub.classList.add('on'); }
  /* 一個人自己過日子：需求變化、做決定、想事情、游泳來回 */
  live1(p, dt) {
    const m = p.mind;
    if (p.pose === 'swim' && p.swim) { const dx = p.swim.dir * dt * 0.55; p.o.position.x += dx; const want = p.swim.dir > 0 ? Math.PI / 2 : -Math.PI / 2; let df = want - p.o.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); p.o.rotation.y += df * Math.min(1, dt * 2); if (Math.abs(p.o.position.x - p.swim.x0) > 3) p.swim.dir *= -1; }
    if (p.trip) { if (p.target) return; p.trip.t -= dt; if (p.trip.t <= 0) { const back = p.trip.back; p.trip = null; this.walkTo(p, back, true); p.at = back.node; } return; }
    if (!m.tick(dt, p.where, p.pose === 'sit')) return;
    if (p.where === 'work') {
      const k = m.decide();
      if (k === 'work') { this.think(p, m.workThought()); m.doing = DOING.work; }
      else if (k === 'chat') this.wantChat = p;
      else if (!this.trip(p, k)) { this.think(p, m.workThought()); m.doing = DOING.work; }
    } else { m.t = 25 + Math.random() * 40; if (Math.random() < 0.6) this.think(p, m.placeThought(p.where)); }
  }
  update(dt, camera, W, H, focus) {
    const v = new THREE.Vector3();
    this.time = (this.time || 0) + dt;
    for (const p of this.list) {
      if (p.away) continue;
      // 遠處的人不畫、不算骨架（省手機效能）
      const far = p.o.position.distanceTo(camera.position) > (focus ? 90 : 170); p.o.visible = !far;
      if (!far) p.mixer.update(dt);
      if (p.baseY != null && p.liftT < 1) { p.liftT = Math.min(1, p.liftT + dt * 1.8); p.o.position.y = p.baseY + p.lift * p.liftT; }
      else if (p.baseY != null) p.o.position.y = p.baseY + p.lift;
      // 停著的人輪流換動作
      if (!p.target && !p.talking && !p.trip && LOOP[p.loopK] && (p.pose === 'sit' || p.pose === 'stand')) { p.loopT -= dt; if (p.loopT <= 0) { p.loopI++; p.loopT = 5 + Math.random() * 9; this.play(p, LOOP[p.loopK][p.loopI % LOOP[p.loopK].length], 0.8); } }
      if (!p.target && !p.talking) this.live1(p, dt);
      if (p.target) {
        const pos = p.o.position, d = v.subVectors(p.target, pos); d.y = 0; const dist = d.length();
        const last = !p.path.length, seatIn = last && p.seatIn;
        const sp = seatIn ? 0.6 : p.path.length > 6 ? p.speed * 1.25 : p.speed;
        if (dist < 0.08) {
          pos.x = p.target.x; pos.z = p.target.z; pos.y = p.target.y;
          if (p.path.length) { p.target = p.path.shift(); if (!p.path.length && p.seatIn) this.play(p, 'walkSlow', 0.3, 0.8); }
          else {
            p.target = null; this.play(p, 'idle');
            if (p.visit) { const { b, t } = p.visit; p.visit = null; this.converse(p, b, t); }
            else { p.o.rotation.y = p.finalR ?? p.o.rotation.y; this.arrive(p); }
          }
        } else {
          const step = Math.min(dist, sp * dt);
          pos.addScaledVector(d.normalize(), step); pos.y += (p.target.y - pos.y) * Math.min(1, dt * 6);
          if (!seatIn) this.play(p, 'walk', 0.3, sp / WALK_SPEED);
          // 入座的最後一小段：側身挪進椅子、臉朝座位方向
          const want = seatIn ? p.finalR : Math.atan2(d.x, d.z); let diff = want - p.o.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          p.o.rotation.y += diff * Math.min(1, dt * 7);
        }
      }
      // 名牌與對話泡泡
      v.copy(p.o.position); v.y += p.pose === 'sleep' || p.pose === 'swim' ? 0.9 : p.pose === 'sit' || p.pose === 'soak' ? 1.65 : 2.05; const dcam = v.distanceTo(camera.position);
      v.project(camera);
      const vis = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && dcam < (focus ? 60 : 140);
      const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      if (vis) { p.label.style.display = ''; p.label.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${Math.max(0.6, Math.min(1, 40 / dcam))})`; }
      else p.label.style.display = 'none';
      if (p.bubT > 0) {
        p.bubT -= dt; if (p.bubT <= 0 || !vis) p.bub.classList.remove('on');
        p.bub.style.transform = `translate(${x}px,${y - 26}px) translate(-50%,-100%)`;
      }
      const st = this.live[p.r.id]?.status || (p.target ? 'walking' : 'working');
      p.label.dataset.s = st;
    }
  }
  pick(raycaster) {
    const hits = raycaster.intersectObjects(this.list.filter(p => p.o.visible).map(p => p.o), true);
    if (!hits.length) return null; let o = hits[0].object; while (o && !o.userData.personId) o = o.parent;
    return o ? this.list.find(p => p.o === o) : null;
  }
}
