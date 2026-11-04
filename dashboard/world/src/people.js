// 33 位行員：會走路、上班、串門子、聊天；依台灣時間決定去哪裡
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadModel } from './kit.js';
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
const qx = (a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), a);
const qz = (a) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a);
const DOING = { work: '在座位上做事', coffee: '去倒茶', stretch: '起來伸展', read: '去翻書', window: '看窗外', chat: '找人聊', walk: '走路中', run: '在跑步機上跑步', swim: '在游泳', sleep: '在睡覺', idle: '休息中', talk: '聊天中' };

export class People {
  constructor(scene, halls, roster, talk, labelLayer) {
    this.scene = scene; this.halls = Object.fromEntries(halls.map(h => [h.id, h])); this.roster = roster; this.talk = talk;
    this.layer = labelLayer; this.list = []; this.live = {};
    this.usedRest = {};
  }
  async init(env) {
    const g = await loadModel('Xbot'); if (!g) return;
    this.clips = Object.fromEntries(g.animations.map(a => [a.name, a]));
    const seatIdx = {};
    for (const r of this.roster) {
      const d = DEPT[r.dept] || DEPT.direct, hall = this.halls[d.hall];
      const i = seatIdx[d.hall] = (seatIdx[d.hall] ?? -1) + 1;
      const seat = hall.seats[i % hall.seats.length];
      const o = SkeletonUtils.clone(g.scene);
      o.traverse(m => {
        if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        m.material = m.material.clone();
        if (/Joints/i.test(m.material.name)) { m.material.color.set(d.c); m.material.metalness = 0.4; m.material.roughness = 0.35; }
        else { m.material.color.set(0x2c2d33); m.material.roughness = 0.6; m.material.metalness = 0.1; }
      });
      o.userData.personId = r.id;
      this.scene.add(o);
      const mixer = new THREE.AnimationMixer(o), act = {};
      for (const k of ['idle', 'walk', 'run', 'agree', 'headShake']) if (this.clips[k]) act[k] = mixer.clipAction(this.clips[k]);
      const label = document.createElement('div'); label.className = 'pl'; label.style.setProperty('--c', d.c);
      label.innerHTML = `<b>${r.name}</b><i></i>`; this.layer.appendChild(label);
      const bub = document.createElement('div'); bub.className = 'pb'; this.layer.appendChild(bub);
      const bones = {}; o.traverse(b => { if (b.isBone) { const n = b.name.replace(/^mixamorig:?/, ''); bones[n] = b; } });
      const p = { r, d, o, mixer, act, cur: null, seat, home: d.hall, path: [], target: null, wait: 0, label, bub, bubT: 0, at: null, speed: 1.35, log: [], bones, pose: 'stand', act2: 'idle' };
      p.mind = new Mind(p);
      this.play(p, 'idle', 0);
      mixer.setTime(Math.random() * 3);
      this.list.push(p);
    }
    this.replan(env, true);
  }
  play(p, name, fade = 0.35) {
    const a = p.act[name]; if (!a || p.cur === name) return;
    if (name === 'agree' || name === 'headShake') { a.reset(); a.setLoop(THREE.LoopRepeat, 2); a.clampWhenFinished = false; }
    a.reset().fadeIn(fade).play(); if (p.cur && p.act[p.cur]) p.act[p.cur].fadeOut(fade); p.cur = name;
  }
  spotFor(p, where) {
    if (where === 'work') { const s = p.seat; return { node: 'in:' + p.home, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: SIT.has(p.home) ? 'sit' : 'idle' }; }
    if (where === 'home') return null;
    const h = this.halls[where]; if (!h || !h.rest) return null;
    const used = this.usedRest[where] = this.usedRest[where] || new Set();
    const i = h.rest.findIndex((_, k) => !used.has(k)); if (i < 0) return null;
    used.add(i); p.restKey = [where, i];
    const s = h.rest[i]; return { node: 'in:' + where, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: s.act || (where === 'living' || where === 'tea' ? 'sit' : 'idle'), via: s.via };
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
      if (instant || !p.at) { this.unpose(p); p.o.position.copy(spot.pos); p.o.rotation.y = spot.r; p.at = spot.node; p.path = []; p.target = null; this.arrive(p); }
      else this.walkTo(p, spot);
    }
  }
  walkTo(p, spot, direct = false) {
    this.unpose(p);
    const nodes = direct ? [] : route(p.at, spot.node);
    p.path = nodes.map(n => N[n].clone()); if (spot.via) p.path.push(new THREE.Vector3(spot.via[0], spot.pos.y, spot.via[1])); p.path.push(spot.pos.clone()); p.finalR = spot.r; if (!direct) p.at = spot.node; p.arriveAs = spot;
    p.target = p.path.shift(); this.play(p, 'walk'); p.mind.doing = DOING.walk;
  }
  /* 到了：依地點擺姿勢（坐下打字、跑步機、睡覺、游泳） */
  arrive(p) {
    const s = p.arriveAs || p.goal || {}; p.arriveAs = null; const a = s.act || 'idle';
    p.o.rotation.y = s.r ?? p.o.rotation.y;
    p.pose = a === 'sit' ? 'sit' : a === 'sleep' ? 'sleep' : a === 'swim' ? 'swim' : a === 'run' ? 'run' : 'stand';
    if (p.pose === 'sit') { p.baseY = p.o.position.y; p.o.position.y -= 0.36; this.play(p, 'idle'); }
    else if (p.pose === 'sleep') { p.baseY = p.o.position.y; p.o.rotation.x = -Math.PI / 2; p.o.position.y += 0.66; this.play(p, 'idle'); }
    else if (p.pose === 'swim') { p.baseY = p.o.position.y; p.o.position.y += 0.1; p.swim = { x0: p.o.position.x, dir: 1 }; this.play(p, 'walk'); }
    else if (p.pose === 'run') this.play(p, 'run');
    else this.play(p, 'idle');
    p.mind.doing = p.trip ? DOING[p.trip.kind] : p.where === 'work' ? DOING.work : DOING[a === 'sit' ? 'idle' : a] || DOING.idle;
  }
  unpose(p) { if (p.baseY != null) { p.o.position.y = p.baseY; p.baseY = null; } p.o.rotation.x = 0; p.pose = 'stand'; p.swim = null; }
  /* 座位上的人偶爾自己起來做點別的事（倒茶、伸展、翻書、看窗外、找同事），再回座位 */
  trip(p, kind) {
    const h = this.halls[p.home]; if (!h || !h.p || !h.p.w) return false;
    const P = h.p, s = p.seat, cx = P.x, cz = P.z, hw = P.w / 2 - 1.6, hd = P.d / 2 - 1.4;
    let pos, r;
    if (kind === 'window') { pos = new THREE.Vector3(Math.max(cx - hw, Math.min(cx + hw, s.x + (Math.random() - 0.5) * 3)), s.y, cz + hd); r = 0; }
    else if (kind === 'read' || kind === 'coffee') { pos = new THREE.Vector3(Math.max(cx - hw, Math.min(cx + hw, s.x + (Math.random() < 0.5 ? -2.5 : 2.5))), s.y, cz - hd + 0.4); r = Math.PI; }
    else { pos = new THREE.Vector3(s.x + 0.9, s.y, s.z + 0.5); r = Math.random() * 6; }
    if (h.id === 'drift') { const a = Math.random() * Math.PI * 2; pos = new THREE.Vector3(cx + Math.cos(a) * 8, s.y, cz + Math.sin(a) * 8); r = Math.atan2(-Math.cos(a), -Math.sin(a)); }
    p.trip = { kind, t: kind === 'stretch' ? 6 : 8 + Math.random() * 8, back: { node: p.at, pos: new THREE.Vector3(s.x, s.y, s.z), r: s.r, act: SIT.has(p.home) ? 'sit' : 'idle' }, phase: 'go' };
    this.think(p, p.mind.breakThought(kind));
    this.walkTo(p, { node: p.at, pos, r, act: 'idle' }, true);
    return true;
  }
  /* 姿勢：在動畫算完之後疊上去（坐姿、打字、睡姿） */
  pose(p, t) {
    const B = p.bones; if (!B.Hips) return;
    if (p.pose === 'sit') {
      for (const s of ['Left', 'Right']) { B[s + 'UpLeg'] && B[s + 'UpLeg'].quaternion.multiply(qx(-1.5)); B[s + 'Leg'] && B[s + 'Leg'].quaternion.multiply(qx(1.45)); }
      if (p.where === 'work' && !p.trip) { const k = Math.sin(t * 9 + p.o.id) * 0.06;
        for (const s of ['Left', 'Right']) { B[s + 'Arm'] && B[s + 'Arm'].quaternion.multiply(qx(-0.75)); B[s + 'ForeArm'] && B[s + 'ForeArm'].quaternion.multiply(qx(-0.5 + (s === 'Left' ? k : -k))); }
        B.Spine && B.Spine.quaternion.multiply(qx(0.12)); B.Head && B.Head.quaternion.multiply(qx(0.1 + Math.sin(t * 0.7 + p.o.id) * 0.05)); }
    } else if (p.pose === 'sleep') {
      for (const s of ['Left', 'Right']) { B[s + 'Arm'] && B[s + 'Arm'].quaternion.multiply(qz(s === 'Left' ? 0.9 : -0.9)); }
    } else if (p.pose === 'swim') {
      for (const s of ['Left', 'Right']) { B[s + 'Arm'] && B[s + 'Arm'].quaternion.multiply(qx(-1.2 + Math.sin(t * 2.4 + (s === 'Left' ? 0 : Math.PI)) * 0.8)); }
    }
  }
  /* 偶爾串門子：走到同事桌邊聊一段，再回座 */
  errand() {
    const free = this.list.filter(p => !p.away && !p.target && !p.talking && !p.trip && (p.pose === 'sit' || p.pose === 'stand'));
    if (free.length < 2) return;
    const a = this.wantChat && free.includes(this.wantChat) ? this.wantChat : free[Math.floor(Math.random() * free.length)]; this.wantChat = null;
    const pairs = (this.talk.talks || []).filter(t => t.a === a.r.id || t.b === a.r.id);
    const t = pairs.length ? pairs[Math.floor(Math.random() * pairs.length)] : null;
    const otherId = t ? (t.a === a.r.id ? t.b : t.a) : null;
    const b = this.list.find(p => p.r.id === otherId && !p.away && !p.target) || free.find(p => p !== a && p.home === a.home);
    if (!b) return;
    const spot = { node: b.at, pos: b.o.position.clone().add(new THREE.Vector3(Math.sin(b.o.rotation.y + 1.2) * 1.2, 0, Math.cos(b.o.rotation.y + 1.2) * 1.2)), r: 0 };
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
      if (k >= lines.length) { a.talking = b.talking = false; this.play(a, 'idle'); this.play(b, 'idle'); if (a.back) this.walkTo(a, a.back); a.back = null; b.mind.doing = b.where === 'work' ? DOING.work : DOING.idle; return; }
      const l = lines[k++]; this.say(l.who, l.text); this.play(l.who, Math.random() < 0.7 ? 'agree' : 'headShake'); this.play(l.who === a ? b : a, 'idle');
      setTimeout(step, Math.min(5200, 1800 + l.text.length * 70));
    };
    step();
  }
  say(p, text, think = false) { p.bub.textContent = text; p.bub.classList.toggle('think', think); p.bubT = Math.min(6, 2.4 + text.length * 0.08); p.bub.classList.add('on'); }
  /* 一個人自己過日子：需求變化、做決定、想事情、游泳來回 */
  live1(p, dt) {
    const m = p.mind;
    if (p.pose === 'swim' && p.swim) { const dx = p.swim.dir * dt * 0.55; p.o.position.x += dx; p.o.rotation.y = p.swim.dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (Math.abs(p.o.position.x - p.swim.x0) > 2.5) p.swim.dir *= -1; }
    if (p.trip) { p.trip.t -= dt; if (p.trip.t <= 0) { const back = p.trip.back; p.trip = null; this.walkTo(p, back, true); p.at = back.node; } return; }
    if (!m.tick(dt, p.where, p.pose === 'sit')) return;
    if (p.where === 'work') {
      const k = m.decide();
      if (k === 'work') { this.think(p, m.workThought()); m.doing = DOING.work; }
      else if (k === 'chat') this.wantChat = p;
      else this.trip(p, k);
    } else { m.t = 25 + Math.random() * 40; if (Math.random() < 0.6) this.think(p, m.placeThought(p.where)); }
  }
  update(dt, camera, W, H, focus) {
    const v = new THREE.Vector3();
    this.time = (this.time || 0) + dt;
    for (const p of this.list) {
      p.mixer.update(dt); if (!p.target) this.pose(p, this.time);
      if (!p.away && !p.target && !p.talking) this.live1(p, dt);
      if (p.target) {
        const pos = p.o.position, d = v.subVectors(p.target, pos), dist = d.length();
        const run = p.path.length > 6 ? 1.6 : 1;
        if (dist < 0.15) {
          if (p.path.length) p.target = p.path.shift();
          else {
            p.target = null; this.play(p, 'idle');
            if (p.visit) { const { b, t } = p.visit; p.visit = null; this.converse(p, b, t); }
            else { p.o.rotation.y = p.finalR ?? p.o.rotation.y; this.arrive(p); }
          }
        } else {
          const step = Math.min(dist, p.speed * run * dt);
          pos.addScaledVector(d.normalize(), step);
          const want = Math.atan2(d.x, d.z); let diff = want - p.o.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          p.o.rotation.y += diff * Math.min(1, dt * 8);
        }
      }
      // 名牌與對話泡泡
      if (p.away) continue;
      v.copy(p.o.position); v.y += 2.15; const dcam = v.distanceTo(camera.position);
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
