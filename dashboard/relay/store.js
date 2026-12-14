import { validate } from './model.js';
export async function hostTime() {
  const r = await fetch('./index.html', { method: 'HEAD', cache: 'no-store' });
  const t = Date.parse(r.headers.get('Date'));
  if (!r.ok || !Number.isFinite(t)) throw Error('主機未提供時間');
  return t;
}
export function clock(epoch, mono) {
  let blocked = false;
  const read = (t) => {
    if (blocked) throw Error('主機時間跳動，需重新校時');
    return epoch + Math.max(0, t - mono);
  };
  return {
    read,
    verify(t, remote) {
      blocked = false;
      blocked = !Number.isFinite(remote) || Math.abs(read(t) - remote) > 5000;
      return read(t);
    }
  };
}
export function openDB() {
  return new Promise((ok, no) => {
    const r = indexedDB.open('yuyu-relay', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('world');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export function read(db) {
  return new Promise((ok, no) => {
    const r = db.transaction('world').objectStore('world').get('current');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export function save(db, w) {
  validate(w);
  return new Promise((ok, no) => {
    const tx = db.transaction('world', 'readwrite'),
      s = tx.objectStore('world'),
      r = s.get('current'),
      next = { ...w, rev: w.rev + 1 };
    let stale = false;
    r.onsuccess = () => {
      if ((r.result?.rev || 0) !== w.rev) {
        stale = true;
        s.put(w, 'conflict-' + crypto.randomUUID());
        return;
      }
      if (r.result) s.put(r.result, 'previous');
      s.put(next, 'current');
    };
    tx.oncomplete = () => (stale ? no(Error('其他分頁已寫入，請重載。衝突版已保留')) : ok(next));
    tx.onabort = () => no(tx.error || Error('存檔中止'));
  });
}
async function sha(body) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body))), (i) =>
    i.toString(16).padStart(2, '0')
  ).join('');
}
export async function pack(w) {
  const body = JSON.stringify(validate(w));
  return JSON.stringify({ body, sha256: await sha(body) });
}
export async function unpack(raw) {
  const { body, sha256 } = JSON.parse(raw);
  if ((await sha(body)) !== sha256) throw Error('備份校驗失敗');
  return validate(JSON.parse(body));
}
