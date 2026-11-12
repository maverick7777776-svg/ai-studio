/* 共用資料層：所有升級模組的資料（任務、角色記憶、設定、收藏、評分）都放這裡，用同一條事件總線互通。
 *   HUB.get(path, 預設值)／HUB.set(path, 值)／HUB.update(path, fn)   path 例：'tasks'、'settings.motion'
 *   HUB.on(事件, fn)／HUB.emit(事件, 資料)                           事件例：'task:changed'、'store:tasks'
 *   HUB.backup.export()／import(文字)／snapshots()／restore(i)
 * 存放位置：這台裝置的瀏覽器（localStorage）。線上預覽若有提供個人資料庫，會另外同步一份，手機電腦就能共用；
 * 沒有的話畫面會寫「只存在這台裝置」，不假裝有同步。
 * 時間一律用真實的台灣時間（不跟世界時鐘的快轉走）。
 */
(function () {
'use strict';
const KEY = 'hub.v1', SNAP = 'hub.v1.snaps', VERSION = 1;
const SECRET = /(api[-_]?key|token|secret|password|passwd|authorization|bearer)/i;   // 這些名字的欄位一律不存、不匯出

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
};
function blank() { return { v: VERSION, updatedAt: 0, settings: {}, tasks: [], mem: {}, feedback: {}, proposals: [], log: [] }; }
function scrub(o) {
  if (Array.isArray(o)) return o.map(scrub);
  if (o && typeof o === 'object') { const r = {}; for (const [k, v] of Object.entries(o)) if (!SECRET.test(k)) r[k] = scrub(v); return r; }
  return o;
}
function valid(d) { return d && typeof d === 'object' && d.v === VERSION && Array.isArray(d.tasks) && d.mem && typeof d.mem === 'object'; }
function load() { try { const d = JSON.parse(ls.get(KEY) || 'null'); if (valid(d)) return Object.assign(blank(), d); } catch (e) { /* 壞掉就重來 */ } return blank(); }

let data = load(), saveT = 0, persisted = true;
const subs = {};
function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); return () => { subs[ev] = (subs[ev] || []).filter(f => f !== fn); }; }
function emit(ev, payload) { (subs[ev] || []).slice().forEach(fn => { try { fn(payload); } catch (e) { console.error('[hub]', ev, e); } }); }

function walk(path, make) { const ks = path.split('.'); let o = data; for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') { if (!make) return [null, null]; o[ks[i]] = {}; } o = o[ks[i]]; } return [o, ks[ks.length - 1]]; }
function get(path, def) { const [o, k] = walk(path, false); const v = o ? o[k] : undefined; return v === undefined ? def : v; }
function set(path, val) { const [o, k] = walk(path, true); o[k] = val; touch(path); return val; }
function update(path, fn) { return set(path, fn(get(path))); }
function touch(path) {
  data.updatedAt = Date.now();
  clearTimeout(saveT); saveT = setTimeout(flush, 250);
  emit('store:' + path.split('.')[0], path); emit('store', path);
}
function flush() { persisted = ls.set(KEY, JSON.stringify(scrub(data))); cloud.push(); emit('store:saved', persisted); }
addEventListener('pagehide', () => { clearTimeout(saveT); persisted = ls.set(KEY, JSON.stringify(scrub(data))); });

/* 真實台灣時間（給任務、排程、紀錄用） */
function taipeiNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const hh = p.hour === '24' ? '00' : p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${hh}:${p.minute}`, stamp: `${p.year}-${p.month}-${p.day} ${hh}:${p.minute}` };
}
const uid = (pre = 'x') => pre + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');

/* 事件紀錄：真的發生過的系統事件（建立任務、交付、匯入備份…），之後編年史讀這裡 */
function log(kind, text, extra) { const e = Object.assign({ id: uid('e'), at: taipeiNow().stamp, kind, text }, extra || {}); data.log.unshift(e); if (data.log.length > 300) data.log.length = 300; touch('log'); return e; }

/* 備份：匯出一個不含任何金鑰的 JSON；匯入前先把現況存成還原點（留最近 5 份） */
const backup = {
  export() { return JSON.stringify({ app: 'yuyu-hub', v: VERSION, exportedAt: taipeiNow().stamp, note: '餘裕之境備份：任務、角色記憶、設定、收藏與評分。不含任何金鑰或密碼。', data: scrub(data) }, null, 1); },
  snapshots() { try { return JSON.parse(ls.get(SNAP) || '[]'); } catch (e) { return []; } },
  snapshot(why) { const s = backup.snapshots(); s.unshift({ at: taipeiNow().stamp, why, data: scrub(data) }); s.length = Math.min(s.length, 5); ls.set(SNAP, JSON.stringify(s)); },
  import(text) {
    let j; try { j = JSON.parse(text); } catch (e) { return { ok: false, why: '這不是 JSON 檔' }; }
    const d = j && j.app === 'yuyu-hub' ? j.data : null;
    if (!valid(d)) return { ok: false, why: '不是餘裕之境的備份檔，或版本不合' };
    backup.snapshot('匯入備份前');
    data = Object.assign(blank(), scrub(d)); log('backup', `匯入備份（備份時間 ${j.exportedAt || '不明'}）`);
    ['settings', 'tasks', 'mem', 'feedback', 'proposals'].forEach(k => emit('store:' + k, k)); emit('store', '*'); flush();
    return { ok: true, tasks: data.tasks.length, roles: Object.keys(data.mem).length };
  },
  restore(i) {
    const s = backup.snapshots()[i]; if (!s || !valid(s.data)) return false;
    const cur = scrub(data); data = Object.assign(blank(), s.data); log('backup', `還原到 ${s.at} 的版本（${s.why}）`);
    const all = backup.snapshots(); all.splice(i, 1); all.unshift({ at: taipeiNow().stamp, why: '還原前', data: cur }); all.length = Math.min(all.length, 5); ls.set(SNAP, JSON.stringify(all));
    ['settings', 'tasks', 'mem', 'feedback', 'proposals'].forEach(k => emit('store:' + k, k)); emit('store', '*'); flush(); return true;
  },
};

/* 跨裝置同步（線上預覽才有）：每個人自己的私人文件 data/users/<id>/hub。連不上就維持本機。 */
const cloud = {
  state: 'local', doc: null, t: 0, lastPushed: 0,
  async init() {
    if (!window.claude || typeof window.claude.use !== 'function') return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      cloud.doc = db.collection('data/users/' + id).doc('hub');
      const snap = await cloud.doc.get(); const r = snap.exists ? snap.data() : null;
      if (r && typeof r.json === 'string' && r.updatedAt > data.updatedAt) {
        const d = JSON.parse(r.json);
        if (valid(d)) { backup.snapshot('雲端同步前'); data = Object.assign(blank(), scrub(d)); ls.set(KEY, JSON.stringify(data)); ['settings', 'tasks', 'mem', 'feedback', 'proposals'].forEach(k => emit('store:' + k, k)); emit('store', '*'); }
      }
      cloud.state = 'synced'; cloud.lastPushed = data.updatedAt; emit('cloud', cloud.state);
      if (!r || r.updatedAt < data.updatedAt) cloud.push();
    } catch (e) { cloud.state = 'local'; emit('cloud', cloud.state); }
  },
  push() {
    if (!cloud.doc || data.updatedAt === cloud.lastPushed) return;
    clearTimeout(cloud.t);
    cloud.t = setTimeout(async () => {
      const at = data.updatedAt;
      try { await cloud.doc.set({ json: JSON.stringify(scrub(data)), updatedAt: at }); cloud.lastPushed = at; cloud.state = 'synced'; }
      catch (e) { cloud.state = 'error'; }
      emit('cloud', cloud.state);
    }, 3000);
  },
};

/* 模組保護殼：一個模組出錯只關掉自己，不拖垮整棟樓 */
const modules = {};
function guard(name, fn) {
  try { const r = fn(); modules[name] = { ok: true }; return r; }
  catch (e) { modules[name] = { ok: false, error: String(e && e.message || e) }; console.error('[hub] 模組「' + name + '」載入失敗，已關閉這一塊：', e); emit('module:error', name); return null; }
}

window.HUB = { VERSION, get, set, update, on, emit, log, uid, taipeiNow, backup, cloud, guard, modules, get persisted() { return persisted; }, get raw() { return data; }, flush };
cloud.init();
})();
