/* Q 版小人：從舊版辦公室（office3d.js）搬過來的黏土風角色——大頭、canvas 畫的動漫臉、髮型、服裝、描邊。
 * 這裡只留「做一個小人」和「依動作名稱擺姿勢」，走路、入座、聊天等邏輯仍在 people.js。
 */
import * as T from 'three';
const GFX = { tex: 2, aniso: 8 };
const TEX = {};
const C = {
  cream: 0xf4ecdc, cream2: 0xe8dbc2, wall: 0xf7f0e3, black: 0x2a2731, ink: 0x1d1b22, purple: 0x9a7bd6, lav: 0xc9b5f3,
  skin: 0xf9dccb, gold: 0xe8c36a, white: 0xfbf8f2, sage: 0x9cbfa5, sage2: 0x7fa58c, wood: 0xc99b6d, wood2: 0x9c7250,
  teal: 0x46d9c0, grey: 0x8b8796, pink: 0xf3a6c4, brown: 0x6e4b3b, silver: 0xc9ccd6, red: 0xe35d6a, sky: 0x9cc7f0,
};
// hair: spiky/bob/long/bun/short ； outfit: jacket/hoodie/robe ； hat: 頭上配件 ； glasses ； prop: 招牌道具
const LOOKS = [
  { id: 'boss', name: '大掌錨', post: '老闆', dept: 'direct', lead: 1, hair: 'spiky', hc: C.ink, outfit: 'jacket', top: C.black, hat: 'captain', prop: 'wheel' },
  { id: 'secretary', name: '掌屜書記', post: '秘書', dept: 'direct', hair: 'bun', hc: C.ink, outfit: 'hoodie', top: C.cream, glasses: 1, prop: 'lantern' },
  { id: 'awakener', name: '點墨師', post: '工作室管理', dept: 'direct', lead: 1, hair: 'long', hc: C.lav, outfit: 'robe', top: C.purple, prop: 'orb' },
  { id: 'manager', name: '引航令', post: '專案經理', dept: 'project', lead: 1, hair: 'short', hc: C.ink, outfit: 'jacket', top: C.purple, hat: 'cap', prop: 'flag' },
  { id: 'product', name: '問霧人', post: '產品經理', dept: 'project', hair: 'bob', hc: C.ink, outfit: 'hoodie', top: C.white, prop: 'qsign' },
  { id: 'proposal', name: '說契使', post: '提案顧問', dept: 'project', hair: 'short', hc: C.brown, outfit: 'jacket', top: C.cream, prop: 'scroll' },
  { id: 'support', name: '關口守', post: '客服', dept: 'project', hair: 'bob', hc: C.purple, outfit: 'hoodie', top: C.cream, hat: 'headset', prop: 'mug' },
  { id: 'architect', name: '繪界師', post: '架構師', dept: 'rnd', lead: 1, hair: 'spiky', hc: C.grey, outfit: 'jacket', top: C.black, glasses: 1, prop: 'blueprint' },
  { id: 'frontend', name: '展圖匠', post: '前端工程師', dept: 'rnd', hair: 'spiky', hc: C.ink, outfit: 'hoodie', top: C.lav, hat: 'bandana', prop: 'sail' },
  { id: 'builder', name: '鑄樁匠', post: '後端工程師', dept: 'rnd', hair: 'short', hc: C.ink, outfit: 'hoodie', top: C.black, hat: 'hardhat', prop: 'wrench' },
  { id: 'gatekeeper', name: '關印司', post: '守門員', dept: 'quality', lead: 1, hair: 'long', hc: C.ink, outfit: 'robe', top: C.black, hat: 'tall', prop: 'seal' },
  { id: 'inventory', name: '點屜師', post: '盤點員', dept: 'quality', hair: 'bun', hc: C.brown, outfit: 'hoodie', top: C.cream, prop: 'clipboard' },
  { id: 'verifier', name: '對跡師', post: '核驗員', dept: 'quality', hair: 'bob', hc: C.white, outfit: 'jacket', top: C.purple, monocle: 1, prop: 'mirror' },
  { id: 'tester', name: '踩霧匠', post: '測試員', dept: 'quality', hair: 'spiky', hc: C.brown, outfit: 'hoodie', top: C.white, hat: 'goggles', prop: 'flask' },
  { id: 'reviewer', name: '驗墨師', post: '審查員', dept: 'quality', hair: 'short', hc: C.ink, outfit: 'jacket', top: C.black, glasses: 1, prop: 'magnifier' },
  { id: 'legal', name: '刻契人', post: '合約與法遵', dept: 'quality', hair: 'long', hc: C.brown, outfit: 'robe', top: C.cream, glasses: 1, prop: 'scroll' },
  { id: 'ux', name: '量步師', post: '體驗設計師', dept: 'design', lead: 1, hair: 'bob', hc: C.ink, outfit: 'jacket', top: C.cream, hat: 'beret', prop: 'pencil' },
  { id: 'artist', name: '彩圖師', post: '視覺設計師', dept: 'design', hair: 'spiky', hc: C.purple, outfit: 'hoodie', top: C.white, hat: 'bandana', prop: 'brush' },
  { id: 'copywriter', name: '題籤人', post: '文案', dept: 'design', hair: 'long', hc: C.ink, outfit: 'hoodie', top: C.lav, prop: 'quill' },
  { id: 'growth', name: '插旗人', post: '成長行銷', dept: 'design', hair: 'bun', hc: C.purple, outfit: 'hoodie', top: C.cream, prop: 'skylantern' },
  { id: 'analyst', name: '數漂人', post: '資料分析師', dept: 'intel', lead: 1, hair: 'short', hc: C.white, outfit: 'jacket', top: C.black, glasses: 1, prop: 'chart' },
  { id: 'researcher', name: '遠鏡客', post: '研究員', dept: 'intel', hair: 'spiky', hc: C.ink, outfit: 'hoodie', top: C.purple, hat: 'cap', prop: 'telescope' },
  { id: 'finance', name: '秤契師', post: '財務分析師', dept: 'intel', hair: 'bob', hc: C.ink, outfit: 'jacket', top: C.cream, glasses: 1, prop: 'scale' },
  { id: 'composer', name: '聽霧師', post: '音樂創作師', dept: 'design', hair: 'long', hc: C.purple, outfit: 'hoodie', top: C.black, hat: 'headphones', prop: 'note' },
  { id: 'fin-chief', name: '觀漂令', post: '金融辦公室主任', dept: 'fin', lead: 1, hair: 'short', hc: C.grey, outfit: 'jacket', top: C.black, glasses: 1, prop: 'chart' },
  { id: 'fin-model', name: '秤島匠', post: '估值建模師', dept: 'fin', hair: 'bob', hc: C.ink, outfit: 'jacket', top: C.cream, glasses: 1, prop: 'scale' },
  { id: 'fin-research', name: '點島客', post: '股票研究員', dept: 'fin', hair: 'spiky', hc: C.lav, outfit: 'hoodie', top: C.purple, prop: 'telescope' },
];
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

const matCache = new Map();
function clay(c, o = {}) {
  const key = 'c' + c + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new T.MeshStandardMaterial({
    color: c, roughness: o.r ?? 0.82, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1,
    transparent: !!o.t, opacity: o.op ?? 1,
  }));
  return matCache.get(key);
}
function fuzz(c, sheen) {
  const key = 'f' + c;
  if (!matCache.has(key)) matCache.set(key, new T.MeshPhysicalMaterial({
    color: c, roughness: 1, sheen: 1, sheenRoughness: 0.45, sheenColor: new T.Color(sheen ?? 0xffffff),
  }));
  return matCache.get(key);
}
function gloss(c) {
  const key = 'g' + c;
  if (!matCache.has(key)) matCache.set(key, new T.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.25 }));
  return matCache.get(key);
}
const STONE = new T.MeshStandardMaterial({ color: 0x9d9aa3, roughness: 1 });
const BURNT = new T.MeshStandardMaterial({ color: 0xf4f2f8, roughness: 1, emissive: 0x9a96a8, emissiveIntensity: 0.25 });

// 圓角方塊（全部邊角圓潤）
const rboxCache = new Map();
function rbox(w, h, d, r = 0.06) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const ck = [w, h, d, r].map(v => v.toFixed(3)).join(',');
  if (rboxCache.has(ck)) return rboxCache.get(ck);
  const seg = r >= 0.1 ? 6 : 4;   // 小圓角用少一點面就看不出差別，省效能
  const g = new T.BoxGeometry(1, 1, 1, seg, seg, seg);
  const p = g.attributes.position, n = g.attributes.normal;
  const half = [w / 2, h / 2, d / 2], inner = half.map(x => x - r);
  const v = new T.Vector3(), c = new T.Vector3();
  const map = (t, i) => { const a = Math.abs(t), s = Math.sign(t); return s * (a <= 0.25 ? a / 0.25 * inner[i] : inner[i] + (a - 0.25) / 0.25 * r); };
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2));
    c.set(T.MathUtils.clamp(v.x, -inner[0], inner[0]), T.MathUtils.clamp(v.y, -inner[1], inner[1]), T.MathUtils.clamp(v.z, -inner[2], inner[2]));
    v.sub(c);
    if (v.lengthSq() > 1e-12) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); }
    v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  rboxCache.set(ck, g);
  return g;
}
function lumpy(g, amp = 0.08, f = 7, seed = 0) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + amp * (Math.sin(x * f + 1.3 + seed) * Math.sin(y * f * 1.1 + 0.7 + seed * 2) * Math.sin(z * f * 0.9 + 2.1 + seed * 3)
      + 0.5 * Math.sin(x * f * 2.3 + seed) * Math.sin(z * f * 2.1));
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}
function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
const sph = (r, ws = 20, hs = 14) => new T.SphereGeometry(r, ws, hs);
const cyl = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s);
const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);
function shapeGeo(shape, depth = 0.06, bevel = 0.03) {
  const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 16 });
  g.center(); return g;
}
function heartShape(s = 1) {
  const sh = new T.Shape(); sh.moveTo(0, -0.35 * s);
  sh.bezierCurveTo(-0.5 * s, 0, -0.45 * s, 0.4 * s, 0, 0.2 * s);
  sh.bezierCurveTo(0.45 * s, 0.4 * s, 0.5 * s, 0, 0, -0.35 * s); return sh;
}
function starShape(s = 1, n = 5) {
  const sh = new T.Shape();
  for (let i = 0; i <= n * 2; i++) { const r = i % 2 ? 0.45 * s : s, a = i / (n * 2) * TAU + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  return sh;
}
function cvs(w, h, fn) { const S = GFX.tex, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); const x = c.getContext('2d'); x.scale(S, S); x.lineCap = 'round'; x.lineJoin = 'round'; fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = GFX.aniso; return t; }
const INK = '#1d1a24', INK_HEX = 0x1d1a24;
function star5(x, cx, cy, r, fill) { x.beginPath(); for (let i = 0; i <= 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i / 10 * TAU - Math.PI / 2; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = fill; x.fill(); }
function cloud(x, cx, cy, s, fill, stroke) {
  x.beginPath(); const b = [[-0.45, 0.05, 0.3], [-0.15, -0.15, 0.36], [0.2, -0.12, 0.32], [0.45, 0.08, 0.26], [0, 0.15, 0.32]];
  b.forEach(([dx, dy, r]) => { x.moveTo(cx + dx * s + r * s, cy + dy * s); x.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); });
  x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = 3; x.stroke(); }
}
function txt(x, s, cx, cy, size, fill, stroke, font) {
  x.font = `900 ${size}px ${font || '"Noto Sans TC","WenQuanYi Zen Hei",sans-serif'}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (stroke) { x.lineWidth = size * 0.16; x.strokeStyle = stroke; x.strokeText(s, cx, cy); }
  x.fillStyle = fill; x.fillText(s, cx, cy);
}
const FACES = {
  calm: { e: 'normal', m: 'smile' }, focus: { e: 'normal', m: 'flat', br: 'det' }, fire: { e: 'fire', m: 'grin', br: 'det' },
  joy: { e: 'happy', m: 'open', bl: 1 }, think: { e: 'half', m: 'small' }, side: { e: 'side', m: 'wavy' },
  teary: { e: 'teary', m: 'wavy', bl: 1 }, star: { e: 'star', m: 'open', bl: 1 }, doze: { e: 'closed', m: 'small' },
  sleep: { e: 'closed', m: 'small', bl: 1 }, dot: { e: 'dot', m: 'flat' }, dead: { e: 'dead', m: 'open', gl: 1 },
  panic: { e: 'white', m: 'scream', br: 'sad' }, shock: { e: 'white', m: 'scream' }, angry: { e: 'angry', m: 'teeth', br: 'angry', red: 1 },
  cross: { e: 'cross', m: 'wavy' }, spiral: { e: 'spiral', m: 'wavy' }, shy: { e: 'happy', m: 'cat', bl: 2 },
  smug: { e: 'half', m: 'smirk', br: 'up' }, cry: { e: 'cry', m: 'wail', br: 'sad', gl: 1 }, pray: { e: 'star', m: 'small', bl: 1 },
  tired: { e: 'tired', m: 'wavy' }, yum: { e: 'happy', m: 'cat', bl: 1 }, flat: { e: 'normal', m: 'flat' },
  smile: { e: 'happy', m: 'smile' }, tsun: { e: 'side', m: 'frown', bl: 2, br: 'angry' }, white: { e: 'white', m: 'open', gl: 1 },
  stone: { e: 'dot', m: 'flat' },
  love: { e: 'heart', m: 'open', bl: 1 }, wink: { e: 'wink', m: 'tongue', bl: 1 }, kira: { e: 'kira', m: 'w', bl: 1 },
  meh: { e: 'line', m: 'flat' }, pout: { e: 'side', m: 'pout', bl: 1 }, smug2: { e: 'half', m: 'w', br: 'up' },
};
// 同一個狀態偶爾換個表情，才不會每次都一模一樣
const FACE_ALT = { joy: [['kira', 0.3], ['love', 0.1]], smile: [['wink', 0.25], ['kira', 0.1]], calm: [['wink', 0.08]], tired: [['meh', 0.4]], flat: [['meh', 0.3]],
  tsun: [['pout', 0.45]], yum: [['love', 0.35]], star: [['kira', 0.35]], smug: [['smug2', 0.4]], focus: [['meh', 0.08]], think: [['pout', 0.15]] };
function altFace(k) { for (const [f, p] of FACE_ALT[k] || []) if (Math.random() < p) return f; return null; }
// 每個角色自己的瞳色
const IRIS = [['#3a2a5c', '#8a6cc9'], ['#173f4a', '#3fc6b4'], ['#4a2a12', '#e0a23c'], ['#4a1a2e', '#e07aa0'], ['#14284f', '#5b9cf0'], ['#23361a', '#86c25a']];
function heart(x, cx, cy, s) { x.beginPath(); x.moveTo(cx, cy + s * 0.9); x.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.45); x.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9); x.closePath(); }
const FW = 384, FH = 212;
function drawFace(x, f, blink, tt, iris = IRIS[0]) {
  x.setTransform(GFX.tex, 0, 0, GFX.tex, 0, 0); x.clearRect(0, 0, FW, FH);
  const ex = [FW * 0.335, FW * 0.665], ey = FH * 0.5, rx = 30, ry = 40;
  // 腮紅
  if (f.bl || f.red) {
    [FW * 0.2, FW * 0.8].forEach(cx => {
      x.fillStyle = f.red ? 'rgba(240,80,90,.45)' : 'rgba(255,130,160,.45)'; x.beginPath(); x.ellipse(cx, ey + 46, 30, 15, 0, 0, TAU); x.fill();
      if (f.bl === 2) { x.strokeStyle = 'rgba(220,70,110,.8)'; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(cx - 14 + i * 10, ey + 52); x.lineTo(cx - 6 + i * 10, ey + 38); x.stroke(); } }
    });
  }
  let e = f.e;
  if (blink && ['normal', 'side', 'fire', 'half', 'tired', 'teary', 'kira'].includes(e)) e = 'closed';
  x.lineWidth = 7; x.strokeStyle = INK; x.fillStyle = INK;
  ex.forEach((cx, i) => {
    const s = i ? 1 : -1;
    let ee = e; if (e === 'wink') ee = i ? 'happy' : 'normal';
    switch (ee) {
      case 'normal': case 'side': case 'fire': case 'teary': case 'half': case 'tired': case 'angry': case 'kira': {
        const look = e === 'side' ? 14 : 0;
        const g = x.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, '#120f1a'); g.addColorStop(0.62, e === 'fire' ? '#7a2f10' : iris[0]); g.addColorStop(1, e === 'fire' ? '#ff9a3c' : iris[1]);
        x.fillStyle = g; x.beginPath(); x.ellipse(cx + look, ey, rx, ry, 0, 0, TAU); x.fill();
        // 瞳孔與虹膜外圈
        x.fillStyle = 'rgba(10,8,16,.75)'; x.beginPath(); x.ellipse(cx + look, ey - 2, rx * 0.42, ry * 0.5, 0, 0, TAU); x.fill();
        x.lineWidth = 3; x.strokeStyle = 'rgba(10,8,16,.8)'; x.beginPath(); x.ellipse(cx + look, ey, rx, ry, 0, 0, TAU); x.stroke(); x.lineWidth = 7; x.strokeStyle = INK;
        x.fillStyle = e === 'fire' ? '#ffe9a0' : '#fff';
        x.beginPath(); x.ellipse(cx + look - 10, ey - 15, 11, 13, 0, 0, TAU); x.fill();
        x.beginPath(); x.arc(cx + look + 10, ey + 16, 5, 0, TAU); x.fill();
        if (e === 'kira') { star5(x, cx + look + 9, ey - 20, 9, '#fff'); star5(x, cx + look - 12, ey + 18, 6, '#fff'); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(cx + look, ey + 20, rx * 0.7, 10, 0, 0, TAU); x.fill(); }
        // 上睫毛：粗一點、外眼角往上翹
        if (e !== 'half' && e !== 'tired') { x.fillStyle = INK; x.beginPath(); x.ellipse(cx + look, ey - ry + 4, rx + 5, 9, 0, Math.PI, TAU); x.fill();
          x.beginPath(); x.moveTo(cx + look + s * (rx - 2), ey - ry + 4); x.quadraticCurveTo(cx + look + s * (rx + 12), ey - ry - 2, cx + look + s * (rx + 16), ey - ry - 12); x.lineTo(cx + look + s * (rx + 6), ey - ry + 10); x.fill(); }
        if (e === 'teary') { x.fillStyle = 'rgba(160,215,255,.85)'; x.beginPath(); x.ellipse(cx, ey + ry - 6, rx + 2, 10, 0, 0, Math.PI); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 4, ey - 4, 6, 0, TAU); x.fill(); }
        if (e === 'half' || e === 'tired') { x.fillStyle = '#f9dccb'; x.fillRect(cx - rx - 4, ey - ry - 4, rx * 2 + 8, ry * (e === 'tired' ? 1.05 : 0.9)); x.strokeStyle = INK; x.beginPath(); x.moveTo(cx - rx - 2, ey - ry * (e === 'tired' ? -0.05 : 0.1)); x.lineTo(cx + rx + 2, ey - ry * (e === 'tired' ? -0.05 : 0.1)); x.stroke(); }
        if (e === 'tired') { x.strokeStyle = 'rgba(110,80,140,.6)'; x.lineWidth = 4; x.beginPath(); x.arc(cx, ey + ry + 2, rx * 0.8, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); }
        if (e === 'angry') { x.fillStyle = '#f9dccb'; x.beginPath(); x.moveTo(cx - rx - 4, ey - ry - 4); x.lineTo(cx + rx + 4, ey - ry - 4); x.lineTo(cx + s * -1 * (rx + 4), ey - ry * 0.05); x.closePath(); x.fill(); }
        break;
      }
      case 'closed': x.beginPath(); x.arc(cx, ey - 4, rx * 0.8, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); break;
      case 'happy': x.beginPath(); x.arc(cx, ey + 10, rx * 0.8, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); break;
      case 'star': star5(x, cx, ey, 38, '#ffcf3a'); x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 8, ey - 8, 6, 0, TAU); x.fill(); break;
      case 'dot': x.beginPath(); x.arc(cx, ey, 7, 0, TAU); x.fill(); break;
      case 'dead': x.beginPath(); x.moveTo(cx - rx, ey - 6); x.lineTo(cx + rx, ey - 6); x.stroke(); x.beginPath(); x.ellipse(cx, ey + 4, rx * 0.8, 12, 0, 0, Math.PI); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx, ey + 6, 5, 0, TAU); x.fill(); break;
      case 'white': x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx, ey, rx + 2, ry + 2, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(cx, ey, 4, 0, TAU); x.fill(); break;
      case 'cross': x.beginPath(); x.moveTo(cx - s * 22, ey - 22); x.lineTo(cx + s * 18, ey); x.lineTo(cx - s * 22, ey + 22); x.stroke(); break;
      case 'spiral': { x.lineWidth = 4; x.beginPath(); for (let a = 0; a < 5 * Math.PI; a += 0.2) { const r = a * 2.6; x.lineTo(cx + Math.cos(a + tt * 6 * s) * r, ey + Math.sin(a + tt * 6 * s) * r); } x.stroke(); break; }
      case 'heart': heart(x, cx, ey + 2, 30); x.fillStyle = '#ff5a8a'; x.fill(); x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - 11, ey - 9, 6, 8, -0.5, 0, TAU); x.fill(); x.lineWidth = 7; break;
      case 'line': x.lineWidth = 8; x.beginPath(); x.moveTo(cx - rx, ey + 2); x.lineTo(cx + rx, ey + 2); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(cx - rx * 0.8, ey - 12); x.lineTo(cx + rx * 0.8, ey - 12); x.stroke(); x.lineWidth = 7; break;
      case 'cry': x.beginPath(); x.arc(cx, ey - 4, rx * 0.8, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); x.fillStyle = 'rgba(120,190,255,.85)'; x.fillRect(cx - 10, ey + 14, 20, 80); break;
    }
  });
  // 眉毛
  if (f.br) {
    x.lineWidth = 6; x.strokeStyle = INK;
    ex.forEach((cx, i) => {
      const s = i ? 1 : -1; x.beginPath();
      if (f.br === 'det' || f.br === 'angry') { x.moveTo(cx - s * 30, ey - 62); x.lineTo(cx + s * 26, ey - (f.br === 'angry' ? 44 : 52)); }
      if (f.br === 'sad') { x.moveTo(cx - s * 30, ey - 46); x.lineTo(cx + s * 26, ey - 62); }
      if (f.br === 'up') { x.arc(cx, ey - 40, 28, 1.2 * Math.PI, 1.8 * Math.PI); }
      x.stroke();
    });
  }
  // 嘴
  const mx = FW / 2, my = FH * 0.82; x.lineWidth = 5; x.strokeStyle = INK;
  switch (f.m) {
    case 'smile': x.beginPath(); x.arc(mx, my - 12, 14, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); break;
    case 'grin': x.beginPath(); x.moveTo(mx - 22, my - 6); x.quadraticCurveTo(mx, my + 26, mx + 22, my - 6); x.closePath(); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); break;
    case 'open': x.beginPath(); x.ellipse(mx, my, 12, 14, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); x.fillStyle = '#ff8fa3'; x.beginPath(); x.ellipse(mx, my + 7, 7, 4, 0, 0, TAU); x.fill(); break;
    case 'flat': x.beginPath(); x.moveTo(mx - 12, my); x.lineTo(mx + 12, my); x.stroke(); break;
    case 'small': x.beginPath(); x.ellipse(mx, my, 5, 6, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); break;
    case 'wavy': x.beginPath(); x.moveTo(mx - 18, my); for (let i = 0; i <= 6; i++) x.lineTo(mx - 18 + i * 6, my + (i % 2 ? -5 : 5)); x.stroke(); break;
    case 'scream': x.beginPath(); x.ellipse(mx, my + 2, 16, 22, 0, 0, TAU); x.fillStyle = '#5a1a2a'; x.fill(); x.stroke(); break;
    case 'frown': x.beginPath(); x.arc(mx, my + 14, 14, 1.2 * Math.PI, 1.8 * Math.PI); x.stroke(); break;
    case 'cat': x.beginPath(); x.arc(mx - 9, my - 2, 9, 0, Math.PI); x.arc(mx + 9, my - 2, 9, 0, Math.PI); x.stroke(); break;
    case 'smirk': x.beginPath(); x.moveTo(mx - 14, my); x.quadraticCurveTo(mx + 6, my + 6, mx + 18, my - 10); x.stroke(); break;
    case 'teeth': x.fillStyle = '#fff'; x.beginPath(); x.rect(mx - 22, my - 10, 44, 20); x.fill(); x.stroke(); x.beginPath(); x.moveTo(mx - 22, my); x.lineTo(mx + 22, my); for (let i = -11; i <= 11; i += 11) { x.moveTo(mx + i, my - 10); x.lineTo(mx + i, my + 10); } x.lineWidth = 3; x.stroke(); break;
    case 'pout': x.beginPath(); x.arc(mx - 4, my - 4, 6, -0.5 * Math.PI, 0.5 * Math.PI); x.arc(mx - 4, my + 8, 6, -0.5 * Math.PI, 0.5 * Math.PI); x.stroke(); break;
    case 'w': x.beginPath(); x.arc(mx - 9, my - 4, 9, 0.1 * Math.PI, 0.9 * Math.PI); x.moveTo(mx + 18, my - 4); x.arc(mx + 9, my - 4, 9, 0.1 * Math.PI, 0.9 * Math.PI); x.stroke(); break;
    case 'tongue': x.beginPath(); x.arc(mx, my - 12, 14, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); x.fillStyle = '#ff7f98'; x.beginPath(); x.ellipse(mx + 6, my + 2, 7, 9, 0.3, 0, Math.PI); x.fill(); x.lineWidth = 3; x.stroke(); break;
    case 'wail': x.beginPath(); x.moveTo(mx - 20, my + 12); x.quadraticCurveTo(mx, my - 22, mx + 20, my + 12); x.closePath(); x.fillStyle = '#5a1a2a'; x.fill(); x.stroke(); break;
  }
  // 臉上的陰沉直線（漫畫「縦線」）
  if (f.gl) { x.strokeStyle = 'rgba(90,70,140,.55)'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { const px = 60 + i * 23; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 50 + (i % 3) * 14); x.stroke(); } }
}
const OUTLINE = new T.MeshBasicMaterial({ color: 0x1d1a24, side: T.BackSide });
function addOutlines(root, skip) {
  const list = []; root.traverse(o => { if (o.isMesh && !skip.has(o.material) && !o.material.transparent) list.push(o); });
  list.forEach(m => {
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const r = m.geometry.boundingSphere.radius; if (r < 0.07) return;
    const o = new T.Mesh(m.geometry, OUTLINE); o.scale.setScalar(1 + Math.min(0.14, 0.024 / r)); o.castShadow = false; o.receiveShadow = false; o.userData.outline = true; m.add(o);
  });
}

/* 效能：把不會動的傢俱依材質合併成少數幾個網格（原本每層上千個） */
function mergeStatic(root, skip) {
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(), mtx = new T.Matrix4();
  const buckets = new Map(), victims = [];
  const walk = o => {
    if (skip.has(o) || !o.visible) return;
    if (o.isMesh && !Array.isArray(o.material) && !o.userData.keep && o.geometry.attributes.normal && !o.isSprite) {
      const uv = !!o.geometry.attributes.uv, k = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '') + (uv ? 'u' : '');
      if (!buckets.has(k)) buckets.set(k, { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, uv, list: [], ro: 0 });
      const b = buckets.get(k); b.list.push(o); b.ro = Math.max(b.ro, o.renderOrder); victims.push(o);
    }
    o.children.forEach(walk);
  };
  root.children.forEach(walk);
  buckets.forEach(b => {
    if (b.list.length < 2) { victims.splice(victims.indexOf(b.list[0]), 1); return; }
    let nv = 0, ni = 0; b.list.forEach(m => { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uvs = b.uv ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni);
    let ov = 0, oi = 0; const v = new T.Vector3(), nm = new T.Matrix3();
    b.list.forEach(m => {
      const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      mtx.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mtx);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(mtx); pos.set([v.x, v.y, v.z], (ov + i) * 3);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (ov + i) * 3);
        if (uvs) uvs.set([U.getX(i), U.getY(i)], (ov + i) * 2);
      }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.getX(i) + ov; else for (let i = 0; i < P.count; i++) idx[oi + i] = i + ov;
      oi += g.index ? g.index.count : P.count; ov += P.count;
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uvs) geo.setAttribute('uv', new T.BufferAttribute(uvs, 2)); geo.setIndex(new T.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const mm = new T.Mesh(geo, b.mat); mm.castShadow = b.cast; mm.receiveShadow = b.recv; mm.renderOrder = b.ro; mm.userData.merged = true; root.add(mm);
  });
  victims.forEach(o => o.parent && o.parent.remove(o));
  return victims.length;
}
function buildProp(kind) {
  const g = new T.Group();
  const m = (geo, mat, x, y, z) => mesh(geo, mat, x, y, z, g);
  switch (kind) {
    case 'wheel': { const t = m(new T.TorusGeometry(0.22, 0.035, 10, 24), clay(C.wood2), 0, 0, 0); for (let i = 0; i < 8; i++) { const sp = m(cyl(0.018, 0.018, 0.56, 8), clay(C.wood), 0, 0, 0); sp.rotation.z = i / 8 * Math.PI; } m(sph(0.06), clay(C.gold, { m: 0.5, r: 0.35 }), 0, 0, 0.02); break; }
    case 'lantern': { m(cyl(0.11, 0.11, 0.2, 16), clay(0xfff1c2, { e: 0xffc860, ei: 1.4 }), 0, 0, 0); m(cyl(0.13, 0.11, 0.04, 16), clay(C.black), 0, 0.12, 0); m(cyl(0.11, 0.13, 0.04, 16), clay(C.black), 0, -0.12, 0); m(new T.TorusGeometry(0.06, 0.012, 8, 16), clay(C.black), 0, 0.2, 0); const l = new T.PointLight(0xffc070, 0.6, 2.2); g.add(l); break; }
    case 'orb': { m(sph(0.13, 24, 16), new T.MeshPhysicalMaterial({ color: C.lav, emissive: 0x9a7bd6, emissiveIntensity: 0.9, roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85 }), 0, 0, 0); m(sph(0.05), clay(0xffffff, { e: 0xffffff, ei: 1 }), 0, 0, 0); g.add(new T.PointLight(0xb89cff, 0.6, 2)); break; }
    case 'flag': { m(cyl(0.015, 0.015, 0.6, 8), clay(C.black), 0, 0.15, 0); const f = m(rbox(0.3, 0.2, 0.01, 0.005), clay(C.purple), 0.15, 0.36, 0); f.name = 'flagcloth'; break; }
    case 'qsign': { m(cyl(0.015, 0.015, 0.4, 8), clay(C.wood2), 0, 0.05, 0); const tex = cvs(128, 128, x => { x.fillStyle = '#fff8e6'; x.fillRect(0, 0, 128, 128); txt(x, '?', 64, 70, 100, '#9a7bd6'); }); m(rbox(0.28, 0.28, 0.03, 0.02), [clay(C.cream), clay(C.cream), clay(C.cream), clay(C.cream), new T.MeshStandardMaterial({ map: tex }), clay(C.cream)], 0, 0.32, 0); break; }
    case 'scroll': { const r = m(cyl(0.05, 0.05, 0.36, 12), clay(C.cream), 0, 0, 0); r.rotation.z = Math.PI / 2; [-0.2, 0.2].forEach(x => { const k = m(cyl(0.025, 0.025, 0.06, 10), clay(C.wood2), x, 0, 0); k.rotation.z = Math.PI / 2; }); m(new T.TorusGeometry(0.052, 0.012, 6, 16), clay(C.red), 0, 0, 0).rotation.y = Math.PI / 2; break; }
    case 'mug': case 'bigmug': case 'cup': { const s = kind === 'bigmug' ? 1.6 : 1; m(cyl(0.07 * s, 0.06 * s, 0.14 * s, 16), clay(kind === 'cup' ? C.cream : C.purple), 0, 0, 0); m(new T.TorusGeometry(0.04 * s, 0.012 * s, 6, 12), clay(kind === 'cup' ? C.cream : C.purple), 0.075 * s, 0, 0); m(cyl(0.062 * s, 0.062 * s, 0.01, 16), clay(0x6b4228), 0, 0.065 * s, 0); break; }
    case 'blueprint': { const r = m(cyl(0.05, 0.05, 0.4, 12), clay(0x6f9ee0), 0, 0, 0); r.rotation.z = Math.PI / 2; m(rbox(0.3, 0.01, 0.2, 0.005), clay(0x4f7fd0), 0, -0.04, 0.12); break; }
    case 'sail': { m(cyl(0.012, 0.012, 0.5, 8), clay(C.wood2), 0, 0.12, 0); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.28, 0); s.quadraticCurveTo(0.22, 0.2, 0, 0.38); s.lineTo(0, 0); const sg = m(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: C.white, side: T.DoubleSide, roughness: 0.9 }), 0.01, -0.02, 0); sg.name = 'flagcloth'; break; }
    case 'wrench': { m(rbox(0.06, 0.34, 0.03, 0.012), clay(C.silver, { m: 0.6, r: 0.35 }), 0, 0, 0); const h = m(new T.TorusGeometry(0.06, 0.025, 8, 14, Math.PI * 1.5), clay(C.silver, { m: 0.6, r: 0.35 }), 0, 0.2, 0); h.rotation.z = -Math.PI * 0.25; break; }
    case 'seal': { m(cyl(0.11, 0.12, 0.08, 20), clay(C.red, { r: 0.6 }), 0, -0.08, 0); m(cyl(0.05, 0.07, 0.16, 14), clay(C.black, { r: 0.4 }), 0, 0.04, 0); m(sph(0.07), clay(C.gold, { m: 0.5, r: 0.3 }), 0, 0.16, 0); break; }
    case 'clipboard': { m(rbox(0.24, 0.32, 0.02, 0.015), clay(C.wood), 0, 0, 0); m(rbox(0.2, 0.25, 0.01, 0.005), clay(C.white), 0, -0.02, 0.012); m(rbox(0.1, 0.04, 0.03, 0.01), clay(C.silver, { m: 0.5 }), 0, 0.15, 0.01); break; }
    case 'mirror': { m(cyl(0.13, 0.13, 0.02, 24), clay(C.gold, { m: 0.6, r: 0.3 }), 0, 0.08, 0).rotation.x = Math.PI / 2; m(new T.CircleGeometry(0.11, 24), new T.MeshStandardMaterial({ color: 0xd8ecff, roughness: 0.15, metalness: 0.9 }), 0, 0.08, 0.012); m(cyl(0.02, 0.02, 0.18, 8), clay(C.gold, { m: 0.6 }), 0, -0.12, 0); break; }
    case 'flask': { m(sph(0.1), new T.MeshPhysicalMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0, 0); m(cyl(0.035, 0.04, 0.12, 12), new T.MeshPhysicalMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.6 }), 0, 0.12, 0); m(cyl(0.04, 0.04, 0.03, 12), clay(C.wood2), 0, 0.19, 0); m(sph(0.075), clay(0x46c9e8, { e: 0x1a8fb0, ei: 0.4 }), 0, -0.02, 0); break; }
    case 'magnifier': { m(new T.TorusGeometry(0.09, 0.018, 10, 24), clay(C.black), 0, 0.08, 0); m(new T.CircleGeometry(0.085, 24), new T.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.08, 0); m(cyl(0.02, 0.022, 0.16, 8), clay(C.wood2), 0, -0.08, 0); break; }
    case 'pencil': { const p = m(cyl(0.02, 0.02, 0.32, 6), clay(C.gold), 0, 0, 0); m(new T.ConeGeometry(0.02, 0.06, 6), clay(C.wood), 0, -0.19, 0).rotation.x = Math.PI; m(cyl(0.021, 0.021, 0.04, 6), clay(C.pink), 0, 0.17, 0); break; }
    case 'brush': { m(cyl(0.018, 0.022, 0.34, 8), clay(C.black), 0, 0, 0); m(new T.ConeGeometry(0.035, 0.1, 10), clay(C.purple), 0, -0.2, 0).rotation.x = Math.PI; break; }
    case 'note': { const k = m(sph(0.07, 14, 10), clay(C.ink), -0.05, -0.08, 0); k.scale.set(1.2, 0.85, 0.7); k.rotation.z = 0.4; m(cyl(0.012, 0.012, 0.3, 6), clay(C.ink), 0.03, 0.06, 0); const f = m(rbox(0.1, 0.035, 0.02, 0.01), clay(C.purple), 0.07, 0.19, 0); f.rotation.z = -0.5; break; }
    case 'quill': { m(cyl(0.008, 0.01, 0.36, 6), clay(C.white), 0, 0, 0); const f = m(sph(0.06, 12, 8), clay(C.lav), 0.02, 0.08, 0); f.scale.set(0.5, 2.4, 0.15); f.rotation.z = -0.25; break; }
    case 'skylantern': { m(cyl(0.12, 0.08, 0.24, 14), clay(0xfff1c2, { e: 0xffb050, ei: 1.3 }), 0, 0, 0); g.add(new T.PointLight(0xffb050, 0.5, 2)); break; }
    case 'chart': { [0.12, 0.2, 0.15, 0.28].forEach((h, i) => m(rbox(0.06, h, 0.06, 0.015), clay([C.teal, C.purple, C.gold, C.teal][i], { e: [C.teal, C.purple, C.gold, C.teal][i], ei: 0.35 }), -0.1 + i * 0.07, h / 2 - 0.1, 0)); break; }
    case 'telescope': { const t = m(cyl(0.035, 0.05, 0.42, 14), clay(C.gold, { m: 0.5, r: 0.35 }), 0, 0, 0); t.rotation.z = Math.PI / 2; m(cyl(0.052, 0.052, 0.04, 14), clay(C.black), -0.2, 0, 0).rotation.z = Math.PI / 2; break; }
    case 'scale': { m(cyl(0.015, 0.015, 0.32, 8), clay(C.gold, { m: 0.6, r: 0.35 }), 0, 0, 0); const beam = new T.Group(); beam.name = 'beam'; beam.position.y = 0.16; g.add(beam); mesh(rbox(0.36, 0.02, 0.02, 0.008), clay(C.gold, { m: 0.6, r: 0.35 }), 0, 0, 0, beam); [-0.17, 0.17].forEach(x => mesh(cyl(0.07, 0.05, 0.02, 14), clay(C.gold, { m: 0.6, r: 0.35 }), x, -0.08, 0, beam)); m(cyl(0.08, 0.1, 0.03, 16), clay(C.black), 0, -0.16, 0); break; }
    case 'phone': { m(rbox(0.09, 0.16, 0.015, 0.012), clay(C.black, { r: 0.3 }), 0, 0, 0); const s = m(new T.PlaneGeometry(0.075, 0.135), clay(0x9cc7f0, { e: 0x5fa8e0, ei: 0.7 }), 0, 0, -0.009); s.rotation.y = Math.PI; break; }
    case 'tablet': { m(rbox(0.3, 0.2, 0.015, 0.015), clay(C.black, { r: 0.3 }), 0, 0, 0); const s = m(new T.PlaneGeometry(0.27, 0.17), clay(0xf3a6c4, { e: 0xf07aa8, ei: 0.6 }), 0, 0, -0.009); s.rotation.y = Math.PI; break; }
    case 'handheld': { m(rbox(0.26, 0.12, 0.03, 0.03), clay(C.purple, { r: 0.4 }), 0, 0, 0); const s = m(new T.PlaneGeometry(0.11, 0.08), clay(0x7fe0a0, { e: 0x40c070, ei: 0.7 }), 0, 0, -0.016); s.rotation.y = Math.PI; [-0.09, 0.09].forEach(x => m(sph(0.022), clay(C.white), x, 0, -0.02)); break; }
    case 'boba': { m(cyl(0.065, 0.05, 0.2, 16), new T.MeshPhysicalMaterial({ color: 0xe8cfa8, transparent: true, opacity: 0.9, roughness: 0.3 }), 0, 0, 0); for (let i = 0; i < 6; i++) m(sph(0.016, 8, 6), clay(0x2b1a12, { r: 0.3 }), rand(-0.03, 0.03), -0.075, rand(-0.03, 0.03)); m(cyl(0.012, 0.012, 0.18, 8), clay(C.pink), 0.02, 0.15, 0); break; }
    case 'bowl': { m(sph(0.12, 18, 10), clay(C.white), 0, 0, 0).scale.set(1, 0.6, 1); m(cyl(0.11, 0.11, 0.01, 18), clay(0xf2c56b), 0, 0.03, 0); [-0.02, 0.02].forEach(x => { const c = m(cyl(0.006, 0.006, 0.3, 6), clay(C.wood), x, 0.12, 0.02); c.rotation.z = 0.5; }); break; }
    case 'bag': { m(rbox(0.16, 0.18, 0.1, 0.02), clay(0xf6e7c8), 0, 0, 0); for (let i = 0; i < 4; i++) m(lumpy(sph(0.04, 10, 8), 0.2, 12, i), clay(0xc88a3c, { r: 0.7 }), rand(-0.05, 0.05), 0.1, rand(-0.03, 0.03)); m(sph(0.03), clay(C.sage2), 0.03, 0.12, 0); break; }
    case 'pudding': { m(cyl(0.06, 0.08, 0.1, 18), clay(0xf6d27a, { r: 0.4 }), 0, 0, 0); m(cyl(0.06, 0.06, 0.02, 18), clay(0x7a3d16, { r: 0.3 }), 0, 0.06, 0); m(cyl(0.1, 0.1, 0.01, 18), clay(C.white), 0, -0.055, 0); break; }
    case 'doc': { m(rbox(0.24, 0.32, 0.01, 0.005), clay(C.white), 0, 0, 0); break; }
    case 'pen': { m(cyl(0.012, 0.012, 0.24, 6), clay(C.purple), 0, 0, 0).rotation.z = Math.PI / 2; break; }
    case 'can': { m(cyl(0.045, 0.045, 0.16, 16), clay(0x3fd17a, { r: 0.35, m: 0.4 }), 0, 0, 0); m(cyl(0.046, 0.046, 0.05, 16), clay(C.ink), 0, 0.02, 0); break; }
    case 'cake': { m(rbox(0.12, 0.06, 0.09, 0.02), clay(0xe0a956, { r: 0.7 }), 0, 0, 0); break; }
    case 'onigiri': { const o = m(sph(0.08, 16, 10), clay(C.white, { r: 0.9 }), 0, 0, 0); o.scale.set(1, 1, 0.6); m(rbox(0.09, 0.06, 0.06, 0.01), clay(C.ink), 0, -0.05, 0); break; }
    case 'oden': { m(cyl(0.07, 0.055, 0.1, 16), clay(C.white), 0, 0, 0); const sk = m(cyl(0.005, 0.005, 0.24, 6), clay(C.wood), 0.01, 0.1, 0); [0.08, 0.13].forEach((y, i) => m(sph(0.03, 10, 8), clay(i ? 0xc88a3c : 0xf0e0b0), 0.01, y, 0)); break; }
    case 'ticket': { m(rbox(0.14, 0.1, 0.01, 0.01), clay(C.cream), 0, 0, 0); const t = cvs(128, 96, x => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, 128, 96); txt(x, '087', 64, 52, 54, '#e8384f'); }); m(new T.PlaneGeometry(0.13, 0.09), new T.MeshStandardMaterial({ map: t }), 0, 0, 0.007); break; }
    case 'box': { m(rbox(0.5, 0.32, 0.36, 0.03), clay(0xd2a46a, { r: 0.9 }), 0, 0, 0); m(lumpy(sph(0.09, 12, 8), 0.1, 9), clay(C.sage), 0.12, 0.2, 0); m(rbox(0.12, 0.16, 0.02, 0.01), clay(C.white), -0.1, 0.2, 0.05); break; }
    case 'headphones': { const h = m(new T.TorusGeometry(0.45, 0.035, 8, 28, Math.PI), clay(C.purple), 0, 0.02, 0); [-0.45, 0.45].forEach(x => m(lumpy(cyl(0.12, 0.12, 0.1, 18), 0.03, 9), fuzz(C.lav, C.white), x, 0, 0).rotation.z = Math.PI / 2); break; }
    case 'cat': { const b = m(lumpy(sph(0.16, 16, 12), 0.04, 9), fuzz(0xf3e6d0, C.white), 0, 0.14, 0); b.scale.set(0.9, 0.8, 1.3); const hd = m(sph(0.12, 16, 12), fuzz(0xf3e6d0, C.white), 0, 0.28, 0.18); [-1, 1].forEach(s2 => { const e = m(new T.ConeGeometry(0.045, 0.08, 8), clay(0xf3e6d0), s2 * 0.07, 0.39, 0.17); e.rotation.z = -s2 * 0.3; m(sph(0.018), clay(INK_HEX), s2 * 0.045, 0.3, 0.29); }); const tl = m(cap(0.025, 0.2), clay(0xe6c9a0), 0, 0.22, -0.22); tl.rotation.x = -0.6; tl.name = 'tail'; m(cyl(0.08, 0.06, 0.04, 14), clay(C.purple), 0.2, 0.02, 0.25); break; }
    case 'whiteboard': { m(rbox(1.0, 0.7, 0.05, 0.03), clay(C.silver, { r: 0.4, m: 0.3 }), 0, 1.2, 0); m(new T.PlaneGeometry(0.92, 0.62), new T.MeshStandardMaterial({ map: TEX.board, roughness: 0.35 }), 0, 1.2, 0.027); [-0.4, 0.4].forEach(x => m(cyl(0.02, 0.02, 0.9, 8), clay(C.black), x, 0.45, 0)); break; }
    case 'chairbed': { [0, -0.5, -1.0].forEach(z => { m(rbox(0.5, 0.08, 0.48, 0.04), clay(C.black, { r: 0.6 }), 0, 0.34, z); m(cyl(0.03, 0.03, 0.3, 8), clay(C.silver, { m: 0.5 }), 0, 0.17, z); }); m(lumpy(sph(0.16, 12, 10), 0.08, 9), fuzz(C.purple, C.lav), 0, 0.46, 0.1).scale.set(1.2, 0.6, 0.9); break; }
    case 'plant': { m(cyl(0.1, 0.08, 0.12, 14), clay(C.cream2), 0, 0, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; const l = m(lumpy(sph(0.05, 10, 8), 0.1, 12, i), clay(i % 2 ? C.sage : C.sage2), Math.cos(a) * 0.04, 0.09, Math.sin(a) * 0.04); l.scale.set(1, 1.4, 1); } break; }
    default: break;
  }
  return g;
}

/* 頭上配件 */
function buildHat(kind, g) {
  const m = (geo, mat, x, y, z) => mesh(geo, mat, x, y, z, g);
  switch (kind) {
    case 'captain': m(cyl(0.34, 0.3, 0.2, 24), clay(C.black), 0, 0.45, -0.02); m(cyl(0.36, 0.36, 0.05, 24), clay(C.gold, { m: 0.4, r: 0.4 }), 0, 0.38, -0.02); const v = m(cyl(0.3, 0.3, 0.03, 24, 1), clay(C.ink, { r: 0.3 }), 0, 0.36, 0.14); v.scale.set(1, 1, 0.6); m(shapeGeo(starShape(0.07), 0.02, 0.01), clay(C.gold, { m: 0.5, r: 0.35 }), 0, 0.46, 0.33); break;
    case 'cap': { const c = m(sph(0.4, 22, 12), clay(C.purple), 0, 0.2, -0.02); c.scale.set(1, 0.55, 1); const b = m(cyl(0.26, 0.26, 0.03, 20), clay(C.purple), 0, 0.23, 0.3); b.scale.set(1, 1, 0.55); break; }
    case 'headset': { const h = m(new T.TorusGeometry(0.44, 0.03, 8, 28, Math.PI), clay(C.black), 0, 0.02, 0); h.rotation.z = 0; [-0.44, 0.44].forEach(x => m(cyl(0.09, 0.09, 0.08, 16), clay(C.purple), x, 0, 0).rotation.z = Math.PI / 2); const mic = m(cyl(0.012, 0.012, 0.3, 6), clay(C.black), 0.36, -0.15, 0.2); mic.rotation.x = 1.1; m(sph(0.035), clay(C.black), 0.36, -0.22, 0.33); break; }
    case 'hardhat': { const c = m(sph(0.45, 22, 12, 0, TAU, 0, Math.PI / 2), clay(0xf2b84b, { r: 0.5 }), 0, 0.12, 0); m(cyl(0.52, 0.52, 0.03, 24), clay(0xf2b84b, { r: 0.5 }), 0, 0.12, 0.04); m(rbox(0.06, 0.08, 0.5, 0.02), clay(0xf7cf6f), 0, 0.5, 0); break; }
    case 'tall': m(cyl(0.26, 0.3, 0.55, 24), clay(C.ink, { r: 0.6 }), 0, 0.6, -0.04); m(cyl(0.31, 0.31, 0.06, 24), clay(C.purple), 0, 0.38, -0.04); m(cyl(0.08, 0.08, 0.02, 16), clay(C.red), 0, 0.62, 0.24).rotation.x = Math.PI / 2; break;
    case 'beret': { const b = m(lumpy(sph(0.36, 20, 12), 0.04, 6), fuzz(C.purple, C.lav), -0.06, 0.4, -0.04); b.scale.set(1.15, 0.38, 1.1); b.rotation.z = 0.3; m(cyl(0.015, 0.015, 0.07, 6), clay(C.purple), -0.06, 0.55, -0.04); break; }
    case 'bandana': { const b = m(new T.TorusGeometry(0.43, 0.06, 10, 30), clay(C.purple), 0, 0.2, 0); b.rotation.x = Math.PI / 2 - 0.15; const k = m(sph(0.07), clay(C.purple), 0.05, 0.14, -0.45); m(sph(0.05), clay(C.purple), -0.05, 0.08, -0.48); break; }
    case 'goggles': { const b = m(new T.TorusGeometry(0.43, 0.035, 8, 28), clay(C.black), 0, 0.22, 0); b.rotation.x = Math.PI / 2 - 0.25; [-0.13, 0.13].forEach(x => { const r = m(cyl(0.09, 0.09, 0.06, 16), clay(C.silver, { m: 0.5, r: 0.3 }), x, 0.32, 0.33); r.rotation.x = Math.PI / 2 - 0.6; m(cyl(0.07, 0.07, 0.065, 16), new T.MeshPhysicalMaterial({ color: 0x9fe8ff, roughness: 0.1, transparent: true, opacity: 0.8 }), x, 0.32, 0.33).rotation.x = Math.PI / 2 - 0.6; }); break; }
  }
}

/* 頭髮 */
const HAIR_NO_OUTLINE = new Set();
function buildHair(style, color, g, seed) {
  const mat = clay(color, { r: 0.7 });
  const R = 0.445;
  const capTop = mesh(new T.SphereGeometry(R, 28, 14, 0, TAU, 0, Math.PI * 0.36), mat, 0, 0, 0, g);
  const back = mesh(new T.SphereGeometry(R + 0.005, 28, 16, Math.PI, Math.PI, 0, Math.PI * (style === 'short' ? 0.66 : 0.75)), mat, 0, 0, 0, g);
  const tuft = (theta, phi, s, sx = 1, sy = 1, sz = 1) => {
    const v = new T.Vector3().setFromSphericalCoords(R * 0.98, theta, phi);
    const t = mesh(lumpy(sph(s, 12, 9), 0.12, 10, seed + theta * 10), mat, v.x, v.y, v.z, g); t.scale.set(sx, sy, sz); t.lookAt(0, 0, 0); return t;
  };
  // 瀏海（前額一排）
  for (let i = 0; i < 6; i++) { const phi = -0.75 + i * 0.3; tuft(0.62 + (i % 2) * 0.06, phi, 0.13, 1, 1.25, 0.6); }
  if (style === 'spiky') {
    for (let i = 0; i < 12; i++) { const th = rand(0.1, 1.2), ph = rand(-Math.PI, Math.PI); if (Math.abs(ph) < 0.8 && th > 0.6) continue; const v = new T.Vector3().setFromSphericalCoords(R, th, ph); const c = mesh(new T.ConeGeometry(0.1, 0.28, 8), mat, v.x * 1.05, v.y * 1.05, v.z * 1.05, g); c.lookAt(v.clone().multiplyScalar(3)); c.rotateX(Math.PI / 2); }
    for (let i = 0; i < 8; i++) tuft(rand(0.2, 1.0), rand(-Math.PI, Math.PI), 0.14);
  }
  if (style === 'bob' || style === 'long') {
    [-1, 1].forEach(s => { const side = mesh(lumpy(cap(0.15, style === 'long' ? 0.55 : 0.25), 0.06, 9, seed), mat, s * 0.38, style === 'long' ? -0.32 : -0.18, -0.02, g); side.rotation.z = s * 0.12; });
    if (style === 'long') { const b = mesh(lumpy(cap(0.3, 0.5), 0.05, 7, seed), mat, 0, -0.4, -0.26, g); b.scale.set(1.25, 1, 0.7); }
  }
  if (style === 'bun') { mesh(lumpy(sph(0.2, 16, 12), 0.06, 9, seed), mat, 0, 0.42, -0.2, g); mesh(new T.TorusGeometry(0.12, 0.03, 8, 16), clay(C.purple), 0, 0.36, -0.15, g).rotation.x = 1.0; }
  if (style === 'short') { for (let i = 0; i < 6; i++) tuft(rand(0.2, 0.9), rand(-Math.PI, Math.PI), 0.12); }
  // 一撮一撮的尖髮束：沿著頭的弧面往下垂（瀏海、鬢角、後髮）
  const strand = (theta, phi, len, w) => {
    const v = new T.Vector3().setFromSphericalCoords(R * 1.0, theta, phi);
    const tan = new T.Vector3(Math.cos(theta) * Math.sin(phi), -Math.sin(theta), Math.cos(theta) * Math.cos(phi)).normalize();
    const c = mesh(new T.ConeGeometry(w, len, 7), mat, 0, 0, 0, g), nrm = v.clone().normalize();
    const ay = tan.clone().negate(), ax = new T.Vector3().crossVectors(ay, nrm).normalize();   // 尖端順著頭形往下，扁的那面貼著頭
    c.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(ax, ay, new T.Vector3().crossVectors(ax, ay)));
    c.position.copy(v).addScaledVector(tan, len * 0.42).addScaledVector(nrm, 0.012);
    c.scale.z = 0.45; return c;
  };
  for (let i = 0; i < 5; i++) strand(0.66 + (i % 2) * 0.05, -0.6 + i * 0.3, 0.2 + (i % 2) * 0.05, 0.075);   // 瀏海尖端
  [-1, 1].forEach(sd => strand(1.2, sd * 1.25, style === 'spiky' ? 0.2 : 0.28, 0.055));                         // 鬢角
  if (style === 'long' || style === 'bob') for (let i = 0; i < 7; i++) strand(1.55, Math.PI + (i - 3) * 0.32, style === 'long' ? 0.42 : 0.24, 0.09);   // 後髮束
  if (style === 'spiky' || style === 'short') for (let i = 0; i < 5; i++) strand(1.75, Math.PI + (i - 2) * 0.4, 0.16, 0.07);
  // 呆毛（一部分角色才有）
  if (seed % 1 > 0.45) { const ah = mesh(new T.TorusGeometry(0.09, 0.022, 6, 14, Math.PI * 1.2), mat, 0.02, R + 0.06, 0.05, g); ah.rotation.set(0, Math.PI / 2, 0.6); }
  // 天使光環：動漫頭髮上的那一圈亮光
  const ringC = new T.Color(color).lerp(new T.Color(0xffffff), 0.55);
  const ringMat = clay(ringC.getHex(), { r: 0.35, e: ringC.getHex(), ei: 0.18 });
  const th = 0.55, arc = Math.PI * 1.3, ring = mesh(new T.TorusGeometry(R * Math.sin(th) + 0.012, 0.017, 6, 40, arc), ringMat, 0, R * Math.cos(th) + 0.005, 0, g);
  ring.rotation.set(Math.PI / 2, 0, Math.PI / 2 - arc / 2); ring.castShadow = false;
  HAIR_NO_OUTLINE.add(ringMat);
  return [capTop, back];
}

/* ===================== 小人 ===================== */
const dolls = [];

/* ===================== 世界版：做一個小人 ===================== */
const HAIRS = ['spiky', 'bob', 'long', 'bun', 'short'], TOPS = [C.black, C.cream, C.purple, C.white, C.lav, C.sage2, C.sky, C.pink], HCS = [C.ink, C.brown, C.lav, C.grey, C.purple, C.white];
const BY_ID = Object.fromEntries(LOOKS.map(l => [l.id, l]));
/* 畫師的初作「雲朵女孩」：白奶油長髮、紫蝴蝶結、白毛絨外套、紫眼睛 */
BY_ID.cloud = { id: 'cloud', hair: 'long', hc: 0xf6efe4, outfit: 'robe', top: 0xfbf6ee, bow: 1, iris: ['#3d2a66', '#a98ae6'] };
export function lookFor(r) {
  if (BY_ID[r.id]) return BY_ID[r.id];
  const h = k => hashStr(r.id + k);
  return { id: r.id, hair: HAIRS[Math.floor(h('髮') * 5)], hc: HCS[Math.floor(h('色') * HCS.length)], outfit: ['jacket', 'hoodie', 'robe'][Math.floor(h('衣') * 3)], top: TOPS[Math.floor(h('上') * TOPS.length)], glasses: h('鏡') > 0.75 ? 1 : 0 };
}
const POSE_FACE = { walk: 'calm', walkSlow: 'think', run: 'focus', idle: 'calm', breathe: 'smile', look: 'side', stretch: 'joy', drink: 'yum', phone: 'smile', talk: 'joy', talk2: 'smile',
  sit: 'calm', sitTalk: 'joy', desk: 'focus', deskThink: 'think', deskLook: 'side' };

export function makeDoll(r) {
  const role = lookFor(r);
  const d = { role, phase: hashStr(r.id) * 10, t: Math.random() * 10, nextBlink: 1 + Math.random() * 3, blinkUntil: 0, faceKey: '' };
  const root = new T.Group(); d.root = root;
  const legL = new T.Group(), legR = new T.Group(); legL.position.set(-0.12, 0.32, 0); legR.position.set(0.12, 0.32, 0); root.add(legL, legR); d.legL = legL; d.legR = legR;
  [legL, legR].forEach(l => { mesh(cap(0.1, 0.14), clay(C.ink), 0, -0.15, 0, l); const sh = mesh(sph(0.11, 14, 10), clay(C.cream, { r: 0.6 }), 0, -0.29, 0.04, l); sh.scale.set(1, 0.65, 1.35);
    const so = mesh(cyl(0.105, 0.11, 0.035, 14), clay(C.ink), 0, -0.335, 0.04, l); so.scale.set(1, 1, 1.35); });
  const torso = new T.Group(); torso.position.y = 0.32; root.add(torso); d.torso = torso;
  const dk = clay(new T.Color(role.top).multiplyScalar(0.84).getHex());
  if (role.outfit === 'robe') {
    if (role.bow) {   // 雲朵女孩：毛絨披風＋紫色大蝴蝶結
      mesh(lumpy(cyl(0.24, 0.42, 0.55, 24), 0.05, 9, d.phase), fuzz(role.top, 0xffffff), 0, 0.12, 0, torso);
      mesh(lumpy(new T.TorusGeometry(0.38, 0.07, 10, 28), 0.15, 12, d.phase), fuzz(0xffffff, 0xffffff), 0, -0.14, 0, torso).rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => { const w = mesh(sph(0.09, 12, 10), clay(C.purple, { r: 0.5 }), s * 0.09, 0.32, 0.25, torso); w.scale.set(1.2, 0.8, 0.5); });
      mesh(sph(0.04, 10, 8), clay(C.white), 0, 0.32, 0.29, torso);
    } else { mesh(cyl(0.22, 0.36, 0.5, 24), clay(role.top), 0, 0.14, 0, torso); mesh(cyl(0.05, 0.05, 0.5, 8), clay(C.gold, { r: 0.4, m: 0.4 }), 0, 0.16, 0.27, torso).scale.set(1, 1, 0.5); }
    mesh(sph(0.23, 20, 14), clay(role.top), 0, 0.36, 0, torso);
  } else {
    const b = mesh(sph(0.3, 24, 18), clay(role.top), 0, 0.2, 0, torso); b.scale.set(1, 1.05, 0.88);
    if (role.outfit === 'jacket') {
      const shirt = mesh(sph(0.2, 20, 14), clay(C.white), 0, 0.2, 0.12, torso); shirt.scale.set(0.8, 1.15, 0.8);
      [-1, 1].forEach(sd => { const lp = mesh(rbox(0.09, 0.26, 0.03, 0.012), dk, sd * 0.085, 0.25, 0.265, torso); lp.rotation.set(-0.35, sd * 0.25, sd * 0.42); });
      [[0.1, 0.255], [0.0, 0.215]].forEach(([y, z]) => mesh(sph(0.022, 8, 6), clay(C.gold, { m: 0.6, r: 0.3 }), 0.05, y, z, torso));
    } else {
      const pk = mesh(rbox(0.3, 0.12, 0.05, 0.03), dk, 0, 0.05, 0.255, torso); pk.rotation.x = 0.12;
      const hood = mesh(lumpy(sph(0.2, 16, 12), 0.06, 8, d.phase), clay(role.top), 0, 0.46, -0.2, torso); hood.scale.set(1.25, 0.7, 0.8);
      [-1, 1].forEach(sd => { mesh(cyl(0.008, 0.008, 0.18, 5), clay(C.white), sd * 0.06, 0.3, 0.262, torso); mesh(sph(0.018, 6, 5), clay(C.ink), sd * 0.06, 0.2, 0.27, torso); });
      { const hem = mesh(new T.TorusGeometry(0.245, 0.032, 8, 26), dk, 0, 0.02, 0, torso); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.88; }
    }
  }
  if (role.outfit === 'robe' && !role.bow) mesh(new T.TorusGeometry(0.275, 0.03, 8, 26), clay(C.gold, { r: 0.45, m: 0.3 }), 0, 0.2, 0, torso).rotation.x = Math.PI / 2;
  mesh(lumpy(new T.TorusGeometry(0.2, 0.085, 12, 28), 0.12, 14, d.phase), role.bow ? fuzz(0xffffff, 0xffffff) : fuzz(role.outfit === 'robe' ? C.lav : C.purple, C.lav), 0, 0.44, 0, torso).rotation.x = Math.PI / 2;
  const arm = s => {
    const a = new T.Group(); a.position.set(s * 0.29, 0.38, 0); torso.add(a);
    mesh(cap(0.08, 0.17), role.bow ? fuzz(role.top, 0xffffff) : clay(role.top), 0, -0.14, 0, a);
    mesh(new T.TorusGeometry(0.075, 0.025, 6, 16), role.bow ? clay(C.purple) : dk, 0, -0.235, 0, a).rotation.x = Math.PI / 2;
    mesh(sph(0.075, 14, 10), clay(C.skin, { r: 0.65 }), 0, -0.29, 0, a);
    const hand = new T.Group(); hand.position.set(0, -0.32, 0.02); a.add(hand); return [a, hand];
  };
  [d.armL, d.handL] = arm(-1); [d.armR, d.handR] = arm(1);
  const head = new T.Group(); head.position.y = 0.86; torso.add(head); d.head = head;
  mesh(sph(0.42, 32, 24), clay(C.skin, { r: 0.6 }), 0, 0, 0, head);
  [-1, 1].forEach(s => mesh(sph(0.08, 12, 10), clay(C.skin, { r: 0.6 }), s * 0.41, -0.03, 0, head).scale.set(0.6, 1, 1));
  const fc = document.createElement('canvas'); fc.width = FW * GFX.tex; fc.height = FH * GFX.tex;
  d.faceCtx = fc.getContext('2d'); d.faceTex = new T.CanvasTexture(fc); d.faceTex.colorSpace = T.SRGBColorSpace; d.faceTex.anisotropy = GFX.aniso;
  const faceGeo = new T.SphereGeometry(0.424, 40, 20, Math.PI / 2 - Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.3, Math.PI * 0.42);
  d.faceMat = new T.MeshStandardMaterial({ map: d.faceTex, transparent: true, roughness: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = mesh(faceGeo, d.faceMat, 0, 0, 0, head); face.castShadow = false; face.renderOrder = 2;
  buildHair(role.hair, role.hc, head, d.phase);
  if (role.bow) [-1, 1].forEach(s => { const g = new T.Group(); g.position.set(s * 0.3, 0.3, -0.05); g.rotation.z = -s * 0.5; head.add(g);
    [-1, 1].forEach(w => { const l = mesh(sph(0.09, 12, 10), clay(C.purple, { r: 0.5 }), w * 0.08, 0, 0, g); l.scale.set(1.1, 0.75, 0.45); });
    mesh(sph(0.045, 10, 8), clay(C.white), 0, 0, 0.03, g); mesh(sph(0.02, 8, 6), clay(C.gold), 0, 0, 0.065, g); });
  if (role.hat && role.hat !== 'headphones') { const hg = new T.Group(); head.add(hg); buildHat(role.hat, hg); }
  if (role.hat === 'headphones') head.add(buildProp('headphones'));
  if (role.glasses) { [-0.15, 0.15].forEach(x => mesh(new T.TorusGeometry(0.1, 0.014, 8, 24), clay(C.ink, { r: 0.3 }), x, 0.0, 0.41, head)); mesh(cyl(0.01, 0.01, 0.08, 6), clay(C.ink), 0, 0.02, 0.43, head).rotation.z = Math.PI / 2; }
  if (role.monocle) mesh(new T.TorusGeometry(0.11, 0.016, 8, 24), clay(C.gold, { m: 0.6, r: 0.3 }), 0.15, 0, 0.42, head);
  addOutlines(root, new Set([d.faceMat, ...HAIR_NO_OUTLINE]));
  d.cup = buildProp('cup'); d.cup.visible = false; d.handR.add(d.cup); d.cup.position.set(0, -0.02, 0.06);
  d.phone = buildProp('phone'); d.phone.visible = false; d.handR.add(d.phone); d.phone.position.set(0, -0.02, 0.08);
  const stop = new Set([root, legL, legR, torso, d.armL, d.armR, head, d.handL, d.handR, d.cup, d.phone]);
  [root, legL, legR, torso, d.armL, d.armR, head].forEach(g => mergeStatic(g, stop));
  d.iris = role.iris || IRIS[Math.floor(hashStr(r.id + '眼') * IRIS.length)];
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  return d;
}

/* 依動作名稱擺姿勢（名稱沿用 people.js 原本的動作表） */
export function poseDoll(d, clip, dt, speed = 1) {
  d.t += dt * (clip.startsWith('walk') || clip === 'run' ? speed : 1); const tt = d.t, S = Math.sin;
  const R = d.root, To = d.torso, H = d.head, aL = d.armL, aR = d.armR, lL = d.legL, lR = d.legR;
  const arm = (a, s, fwd, out = 0.12) => a.rotation.set(fwd, 0, s * out);
  R.position.set(0, 0, 0); To.rotation.set(0, 0, 0); To.scale.set(1, 1, 1); H.rotation.set(0, 0, 0); lL.rotation.set(0, 0, 0); lR.rotation.set(0, 0, 0);
  d.cup.visible = clip === 'drink'; d.phone.visible = clip === 'phone';
  const seated = clip === 'sit' || clip === 'sitTalk' || clip.startsWith('desk');
  if (seated) { lL.rotation.x = lR.rotation.x = -1.45; }
  switch (clip) {
    case 'walk': case 'walkSlow': case 'run': {
      const run = clip === 'run', slow = clip === 'walkSlow', f = run ? 13 : slow ? 5 : 8.5, a = run ? 0.95 : slow ? 0.35 : 0.6, ph = tt * f;
      lL.rotation.x = -S(ph) * a; lR.rotation.x = S(ph) * a; arm(aL, -1, S(ph) * a * (run ? 1.3 : 1)); arm(aR, 1, -S(ph) * a * (run ? 1.3 : 1));
      R.position.y = Math.abs(S(ph)) * (run ? 0.12 : 0.04); To.rotation.x = run ? 0.28 : slow ? 0.2 : 0.06; H.rotation.x = slow ? 0.32 : 0.04; break; }
    case 'desk': arm(aL, -1, -1.15 + S(tt * 14) * 0.12, 0.05); arm(aR, 1, -1.15 + S(tt * 14 + 1.6) * 0.12, 0.05); H.rotation.x = 0.12 + S(tt * 3) * 0.03; To.rotation.x = 0.08; break;
    case 'deskThink': arm(aR, 1, -2.2, -0.35); arm(aL, -1, -1.0, 0.05); H.rotation.z = -0.18; H.rotation.x = -0.12; To.rotation.x = 0.1; break;
    case 'deskLook': arm(aL, -1, -1.1, 0.05); arm(aR, 1, -1.1, 0.05); H.rotation.y = S(tt * 0.5) * 0.6; break;
    case 'sit': arm(aL, -1, -0.5, 0.15); arm(aR, 1, -0.5, 0.15); H.rotation.y = S(tt * 0.4) * 0.3; To.scale.y = 1 + S(tt * 1.6) * 0.012; break;
    case 'sitTalk': case 'talk': case 'talk2': arm(aR, 1, -1.2 + S(tt * 3) * 0.35, -0.1 + S(tt * 2) * 0.2); arm(aL, -1, clip === 'talk2' ? -1.0 + S(tt * 2.6) * 0.3 : -0.4, 0.15); H.rotation.x = S(tt * 4) * 0.06; H.rotation.z = S(tt * 1.3) * 0.08; break;
    case 'stretch': { const k = (S(tt * 1.2) + 1) / 2; arm(aL, -1, -2.9 * k - 0.2, -0.2); arm(aR, 1, -2.9 * k - 0.2, -0.2); To.rotation.x = -0.15 * k; R.position.y = k * 0.04; break; }
    case 'drink': arm(aR, 1, -2.1 + Math.max(0, S(tt * 1.4)) * 0.35, -0.3); arm(aL, -1, -0.3, 0.1); H.rotation.x = -Math.max(0, S(tt * 1.4)) * 0.2; break;
    case 'phone': arm(aR, 1, -2.0, -0.18); arm(aL, -1, -0.5, 0.1); To.rotation.x = -0.1; H.rotation.x = 0.25; break;
    case 'look': arm(aL, -1, -0.15, 0.1); arm(aR, 1, -0.15, 0.1); H.rotation.y = S(tt * 0.7) * 0.7; break;
    case 'breathe': arm(aL, -1, -0.1, 0.15); arm(aR, 1, -0.1, 0.15); To.scale.y = 1 + S(tt * 1.4) * 0.025; H.rotation.x = 0.04; break;
    default: arm(aL, -1, -0.12, 0.12); arm(aR, 1, -0.12, 0.12); H.rotation.y = S(tt * 0.4) * 0.35; R.position.y = Math.abs(S(tt * 1.6)) * 0.008; break;
  }
  // 表情與眨眼
  const fk = POSE_FACE[clip] || 'calm', f = FACES[fk] || FACES.calm;
  d.nextBlink -= dt; if (d.nextBlink <= 0) { d.blinkUntil = tt + 0.12; d.nextBlink = 2 + Math.random() * 3; }
  const blink = tt < d.blinkUntil, keyF = fk + (blink ? 'b' : '');
  if (keyF !== d.faceKey) { drawFace(d.faceCtx, f, blink, tt, d.iris); d.faceTex.needsUpdate = true; d.faceKey = keyF; }
}
