/* 餘裕之境圖書館：3D 館舍＋真實館藏上架＋閱讀器（大樓 3F 與 library.html 共用）
 *
 * 現實做法（2026-12-13 查台灣大學／公共圖書館常見配置，照著做）：
 *  - 排架：中國圖書分類法（台灣通用）由小到大、由左而右、由上而下；每個區段起點換新的一格，書架端板貼「排架標示」（類號範圍＋區名）。
 *  - 書背下緣貼索書號標籤（分類號／著者號／年），超大開本平放（圖冊），新書上「新書展示」、期刊上「期刊斜架」。
 *  - 每區預留約 1/3 成長空間；館藏少的區段用「封面陳列」（face-out）把封面轉出來，這是書店與公共圖書館主題書展的常見陳列。
 *  - 入口防盜門、流通櫃台（借還）、館藏查詢機（OPAC）、卡片目錄櫃、閱覽長桌（綠罩檯燈）、期刊區沙發、還書車、踏凳。
 * 館藏＝工作室資料庫（dashboard/library/catalog.js，由 tools/library/build.mjs 自動編目），書架上每一本都是真的資料，不放假書。
 *
 * 介面（給大樓開放世界與 library.html）：
 *   YUYU_LIBRARY.build(THREE, room, group, opts) → { colliders, faces, meshes }   room = { x0, x1, z0, z1, sgn }（sgn=1：外牆在 z0）
 *   YUYU_LIBRARY.nearBook(fi, x, z) → { id, title } | null      開放世界靠近書架時用（fi 只在大樓裡用來確認是 3F）
 *   YUYU_LIBRARY.openBook(id) / closeBook() / openShelf(faceId) / search(q) / isOpen
 *   YUYU_LIBRARY.pickMesh(raycaster) → 書的 id（直接點書背）
 */
(function () {
  'use strict';
  const LIB = window.YUYU_LIBRARY = window.YUYU_LIBRARY || {};
  const CAT = () => window.__LIBRARY__ || { books: [], zones: [] };
  const IMGMAP = () => window.__LIBRARY_IMG__ || {};
  const BASE = (() => { const s = document.currentScript && document.currentScript.src; return s ? s.replace(/library3d\.js(\?.*)?$/, '') : 'library/'; })();
  const PI = Math.PI;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const isCJK = s => /[㐀-鿿]/.test(s);
  const ZCOL = { Z0: '#b8322a', Z1: '#6f5b45', Z2: '#3b5b7a', Z3: '#2f6b5e', Z4: '#a2442f', Z5: '#8a6d2a', Z6: '#1f4f3f', Z7: '#2d4a8a', Z8: '#7a3b6b', Z9: '#5b4a7a' };
  const FONT = '"Noto Serif TC","Noto Serif CJK TC","Source Han Serif TC","PMingLiU","Songti TC",serif';
  const SANS = '"Noto Sans TC","Noto Sans CJK TC","Microsoft JhengHei","PingFang TC",sans-serif';

  /* ---------------- 冊：把書目拆成實體冊（叢書、合訂期刊一冊一本） ---------------- */
  function volumes() {
    const out = [];
    for (const b of CAT().books) {
      const vols = b.vols && b.vols.length ? b.vols : [{ c: 0, t: '', p: b.binding.pages }];
      vols.forEach((v, k) => {
        const pages = Math.ceil(v.p * 620 / 420) + 8;   // 25 開排版約每頁 420 字，加書名頁、版權頁、目錄
        const big = b.kind === 'album', per = b.kind === 'periodical', art = b.kind === 'article';
        const hgt = big ? 0.37 : per ? 0.285 : art ? 0.297 : /16 開/.test(b.binding.size) ? 0.26 : 0.21;
        const wid = big ? 0.27 : per ? 0.21 : art ? 0.21 : /16 開/.test(b.binding.size) ? 0.19 : 0.148;
        const hard = /精裝/.test(b.binding.type);
        const thick = Math.max(per || art ? 0.005 : 0.009, 0.002 + pages * 0.00011 + (hard ? 0.005 : 0.0015));
        out.push({ b, k, n: vols.length, ch: v.c, vt: v.t, pages, h: hgt, w: wid, t: Math.min(0.075, thick), hard,
          key: b.id + (vols.length > 1 ? '#' + k : ''), label: vols.length > 1 ? (per ? v.t : `第 ${k + 1} 冊`) : '' });
      });
    }
    return out;
  }

  /* ---------------- 貼圖圖集：書背＋封面 ---------------- */
  const ATL = 2048;
  function Atlas() { const c = document.createElement('canvas'); c.width = c.height = ATL; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 16, 16);   // 白格：給純色面（乘頂點色）
    const pg = x.createLinearGradient(16, 0, 48, 0); pg.addColorStop(0, '#efe7d2'); pg.addColorStop(1, '#e4dabf'); x.fillStyle = pg; x.fillRect(16, 0, 32, 16);
    x.strokeStyle = 'rgba(120,100,70,.25)'; for (let i = 0; i < 16; i += 2) { x.beginPath(); x.moveTo(16, i + 0.5); x.lineTo(48, i + 0.5); x.stroke(); }   // 書口紙紋
    return { c, x, cx: 48, cy: 0, rowH: 16 }; }
  function allocRect(A, w, h) { if (A.cx + w > ATL) { A.cx = 0; A.cy += A.rowH; A.rowH = 0; } if (A.cy + h > ATL) return null; const r = { x: A.cx, y: A.cy, w, h }; A.cx += w; A.rowH = Math.max(A.rowH, h); return r; }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = Math.min(255, r * f) | 0; g = Math.min(255, g * f) | 0; b = Math.min(255, b * f) | 0; return `rgb(${r},${g},${b})`; }
  function hsl2hex(s) { const m = s.match(/hsl\((-?[\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\)/); if (!m) return s; let h = (+m[1] % 360 + 360) % 360 / 360, sa = m[2] / 100, l = m[3] / 100;
    const q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return '#' + [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); }
  function drawSpine(A, r, v) {
    const x = A.x, b = v.b, col = hsl2hex(b.spine.color), W = r.w, Hh = r.h;
    const g = x.createLinearGradient(r.x, 0, r.x + W, 0); g.addColorStop(0, shade(col, 0.72)); g.addColorStop(0.18, shade(col, 1.08)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.7));
    x.fillStyle = g; x.fillRect(r.x, r.y, W, Hh);
    if (v.hard) { x.fillStyle = 'rgba(214,176,92,.85)'; x.fillRect(r.x + 2, r.y + 10, W - 4, 2); x.fillRect(r.x + 2, r.y + Hh * 0.66, W - 4, 2); }   // 精裝燙金線
    x.fillStyle = ZCOL[b.zone] || '#555'; x.fillRect(r.x, r.y, W, 5);
    const light = /,\s*([\d.]+)%\)$/.test(b.spine.color) ? +b.spine.color.match(/,\s*([\d.]+)%\)$/)[1] > 55 : false;
    x.fillStyle = light ? '#1d1b18' : v.hard ? '#f0d79a' : '#f6f1e6'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let title = b.title + (v.label ? ' ' + v.label : '');
    const top = r.y + 14, bottom = r.y + Hh - 46, avail = bottom - top;
    if (isCJK(title)) {
      const chars = [...title.replace(/\s+/g, '')]; let fs = Math.min(W - 10, Math.floor(avail / Math.max(6, chars.length)));
      fs = Math.max(11, fs); const maxN = Math.floor(avail / fs); const list = chars.length > maxN ? chars.slice(0, maxN - 1).concat('…') : chars;
      x.font = `700 ${fs}px ${FONT}`;
      list.forEach((ch, i) => { const cy = top + fs / 2 + i * fs; if (/[A-Za-z0-9]/.test(ch)) { x.save(); x.translate(r.x + W / 2, cy); x.rotate(PI / 2); x.fillText(ch, 0, 0); x.restore(); } else x.fillText(ch, r.x + W / 2, cy); });
    } else {
      x.save(); x.translate(r.x + W / 2, top + avail / 2); x.rotate(PI / 2); let fs = Math.min(W - 12, 15); x.font = `700 ${fs}px ${FONT}`;
      while (x.measureText(title).width > avail && title.length > 4) title = title.slice(0, -2);
      if (title !== b.title + (v.label ? ' ' + v.label : '')) title = title.slice(0, -1) + '…';
      x.fillText(title, 0, 0); x.restore();
    }
    // 索書號標籤
    x.fillStyle = '#fbfaf5'; x.fillRect(r.x + 3, r.y + Hh - 40, W - 6, 34); x.strokeStyle = ZCOL[b.zone] || '#555'; x.lineWidth = 2; x.strokeRect(r.x + 3, r.y + Hh - 40, W - 6, 34);
    x.fillStyle = '#111'; const parts = b.call.split(' '); x.font = `700 ${Math.min(10, W / parts[0].length * 1.7)}px ${SANS}`; x.fillText(parts[0], r.x + W / 2, r.y + Hh - 30); x.font = `600 9px ${SANS}`; x.fillText(parts[1] || '', r.x + W / 2, r.y + Hh - 19); x.fillText(parts[2] || '', r.x + W / 2, r.y + Hh - 10);
  }
  function wrapText(x, text, maxW, maxLines) { const out = []; let cur = ''; for (const ch of [...text]) { if (x.measureText(cur + ch).width > maxW) { out.push(cur); cur = ch; if (out.length >= maxLines) break; } else cur += ch; } if (out.length < maxLines && cur) out.push(cur); if (out.length === maxLines && out.join('').length < text.length) out[maxLines - 1] = out[maxLines - 1].slice(0, -1) + '…'; return out; }
  function drawCover(A, r, v) {
    const x = A.x, b = v.b, col = hsl2hex(b.spine.color), W = r.w, Hh = r.h, X = r.x, Y = r.y;
    const g = x.createLinearGradient(X, Y, X + W, Y + Hh); g.addColorStop(0, shade(col, 1.15)); g.addColorStop(1, shade(col, 0.75)); x.fillStyle = g; x.fillRect(X, Y, W, Hh);
    x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 5; i++) x.fillRect(X, Y + 18 + i * 3, W, 1);
    x.fillStyle = ZCOL[b.zone]; x.fillRect(X, Y, 6, Hh);
    const fg = '#f7f2e6'; x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'top';
    const kind = { periodical: '期刊', article: 'JOURNAL', album: '圖冊', skill: '技能書', bio: '傳記', reference: 'REFERENCE' }[b.kind] || '';
    x.font = `600 10px ${SANS}`; x.globalAlpha = 0.8; x.fillText(kind + (v.label ? '・' + v.label : ''), X + 12, Y + 10); x.globalAlpha = 1;
    x.font = `800 ${isCJK(b.title) ? 19 : 14}px ${FONT}`; const tl = wrapText(x, b.title, W - 22, 4); tl.forEach((l, i) => x.fillText(l, X + 12, Y + 32 + i * (isCJK(b.title) ? 23 : 17)));
    let yy = Y + 32 + tl.length * (isCJK(b.title) ? 23 : 17) + 6;
    if (b.subtitle) { x.font = `500 10px ${FONT}`; x.globalAlpha = 0.85; wrapText(x, b.subtitle, W - 22, 3).forEach((l, i) => x.fillText(l, X + 12, yy + i * 13)); x.globalAlpha = 1; }
    x.font = `600 10px ${SANS}`; const au = (b.resp[0] || {}).n || ''; wrapText(x, au, W - 22, 2).forEach((l, i) => x.fillText(l, X + 12, Y + Hh - 44 + i * 12));
    x.globalAlpha = 0.7; x.font = `500 9px ${SANS}`; x.fillText(b.publisher.slice(0, 16), X + 12, Y + Hh - 18); x.globalAlpha = 1;
    // 封面上的小圖示：分區色塊幾何
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; const cx0 = X + W - 30, cy0 = Y + Hh - 62; x.beginPath(); x.arc(cx0, cy0, 14, 0, PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx0 - 14, cy0); x.lineTo(cx0 + 14, cy0); x.stroke();
  }

  /* ---------------- 合併幾何：一個圖集一個 Mesh（書背、封面、書口、天地都在） ---------------- */
  function BookBatch(T, A) { return { T, A, pos: [], uv: [], col: [], idx: [], n: 0, vols: [] }; }
  // 書的局部座標：x＝厚度、y＝高度（底在 0）、z＝寬度；+z 是書背、-x 是封面（中文直排書由右往左翻，封面在右手邊時朝 +x，這裡讓封面在 +x）
  function pushBook(B, v, m4, spineR, coverR) {
    const T = B.T, t = v.t, h = v.h, w = v.w, P = [], hw = w / 2, ht = t / 2;
    const C = new T.Color(hsl2hex(v.b.spine.color)), cream = new T.Color(1, 1, 1);
    const U = (r, u, vv) => [r.x / ATL + u * r.w / ATL, 1 - (r.y / ATL + vv * r.h / ATL)];
    const white = { x: 4, y: 4, w: 8, h: 8 }, page = { x: 18, y: 2, w: 28, h: 12 };
    // 每面：4 個角（逆時針看外面），uv 角
    const faces = [
      // +z 書背：u 沿厚度，v 沿高度（上到下）
      { n: [0, 0, 1], c: [[-ht, 0, hw], [ht, 0, hw], [ht, h, hw], [-ht, h, hw]], uv: spineR ? [U(spineR, 0, 1), U(spineR, 1, 1), U(spineR, 1, 0), U(spineR, 0, 0)] : null, col: spineR ? cream : C },
      // -z 書口（紙）
      { n: [0, 0, -1], c: [[ht, 0, -hw], [-ht, 0, -hw], [-ht, h, -hw], [ht, h, -hw]], uv: [U(page, 0, 1), U(page, 1, 1), U(page, 1, 0), U(page, 0, 0)], col: cream },
      // +x 封面
      { n: [1, 0, 0], c: [[ht, 0, hw], [ht, 0, -hw], [ht, h, -hw], [ht, h, hw]], uv: coverR ? [U(coverR, 0, 1), U(coverR, 1, 1), U(coverR, 1, 0), U(coverR, 0, 0)] : null, col: coverR ? cream : C },
      // -x 封底
      { n: [-1, 0, 0], c: [[-ht, 0, -hw], [-ht, 0, hw], [-ht, h, hw], [-ht, h, -hw]], uv: null, col: C },
      // +y 書頂（紙，精裝外圍一圈封面色由頂點色不好做，直接紙色）
      { n: [0, 1, 0], c: [[-ht, h, hw], [ht, h, hw], [ht, h, -hw], [-ht, h, -hw]], uv: [U(page, 0, 0), U(page, 0, 1), U(page, 1, 1), U(page, 1, 0)], col: cream },
      { n: [0, -1, 0], c: [[-ht, 0, -hw], [ht, 0, -hw], [ht, 0, hw], [-ht, 0, hw]], uv: [U(page, 0, 0), U(page, 0, 1), U(page, 1, 1), U(page, 1, 0)], col: cream },
    ];
    const v3 = new T.Vector3();
    for (const f of faces) {
      const base = B.pos.length / 3;
      f.c.forEach((p, i) => { v3.set(p[0], p[1], p[2]).applyMatrix4(m4); B.pos.push(v3.x, v3.y, v3.z); const uv = f.uv ? f.uv[i] : U(white, 0.5, 0.5); B.uv.push(uv[0], uv[1]); B.col.push(f.col.r, f.col.g, f.col.b); });
      B.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    B.vols.push(v); B.n++;
  }
  function finishBatch(B, matOpts) {
    const T = B.T, g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(B.pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(B.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(B.col, 3)); g.setIndex(B.idx); g.computeVertexNormals();
    const tex = new T.CanvasTexture(B.A.c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
    const m = new T.MeshStandardMaterial(Object.assign({ map: tex, vertexColors: true, roughness: 0.72, metalness: 0 }, matOpts || {}));
    const mesh = new T.Mesh(g, m); mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.keep = true; mesh.userData.libVols = B.vols; mesh.userData.library = true;
    return mesh;
  }

  /* ---------------- 館舍家具 ---------------- */
  function kit(T, g, Y0, colliders) {
    const MATS = new Map();
    const std = o => { const k = JSON.stringify(o); if (!o.map && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (!o.map) MATS.set(k, m); return m; };
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const woodTex = (base, dark) => canvasTex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${dark},${0.05 + hash('w' + base + i) * 0.12})`; x.lineWidth = 1 + hash('l' + i) * 2; x.beginPath(); const y = hash('y' + base + i) * h; x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 3); x.stroke(); } });
    const M = {
      steel: std({ color: 0xd8d5cc, metalness: 0.35, roughness: 0.42 }), dark: std({ color: 0x2a2c30, metalness: 0.55, roughness: 0.42 }),
      oak: new T.MeshStandardMaterial({ map: woodTex('#b88b5a', '70,40,15'), roughness: 0.48 }), walnut: new T.MeshStandardMaterial({ map: woodTex('#5b3c27', '20,10,5'), roughness: 0.5 }),
      brass: std({ color: 0xc9a24a, metalness: 0.9, roughness: 0.3 }), black: std({ color: 0x141518, roughness: 0.45 }), fabric: std({ color: 0x3f4a5c, roughness: 0.92 }),
      leather: std({ color: 0x6b3a26, roughness: 0.55 }), paper: std({ color: 0xf4f0e6, roughness: 0.9 }), white: std({ color: 0xf2f1ec, roughness: 0.5 }),
      glow: new T.MeshStandardMaterial({ color: 0xf8f4ea, emissive: 0xfff1d6, emissiveIntensity: 1.5, roughness: 0.4 }),
    };
    // 碰撞盒（房間座標，0.3–1.5 m 高的會擋人）
    const col = (x0, z0, x1, z1, tag) => colliders.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), tag });
    function box(p, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; }
    function cyl(p, r1, r2, h, m, x, y, z, seg = 14) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
    function plane(p, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); o.userData.keep = true; return o; }
    function sign(p, w, h, title, sub, x, y, z, ry, bg = '#23324a', accent = '#e8c36a') {
      const t = canvasTex(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = accent; c.fillRect(0, H - 8, W, 8); c.fillStyle = '#f6efe0'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = `800 ${Math.min(64, H * 0.38)}px ${SANS}`; c.fillText(title, W / 2, sub ? H * 0.38 : H / 2); if (sub) { c.font = `600 ${Math.min(34, H * 0.2)}px ${SANS}`; c.fillStyle = '#c9d1db'; c.fillText(sub, W / 2, H * 0.72); } });
      return plane(p, w, h, std({ map: t, roughness: 0.5 }), x, y, z, ry);
    }
    function chair(p, x, z, ry) { const c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = ry; p.add(c);
      box(c, 0.46, 0.05, 0.44, M.fabric, 0, 0.46, 0.02); box(c, 0.46, 0.04, 0.46, M.oak, 0, 0.42, 0.02, false); box(c, 0.46, 0.4, 0.04, M.oak, 0, 0.72, -0.21);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, k]) => box(c, 0.04, 0.42, 0.04, M.oak, a * 0.2, 0.21, k * 0.19, false)); return c; }
    const lamps = [];
    function bankerLamp(p, x, y, z, ry) { const l = new T.Group(); l.position.set(x, y, z); l.rotation.y = ry; p.add(l);
      cyl(l, 0.07, 0.08, 0.025, M.brass, 0, 0.012, 0, 16); cyl(l, 0.008, 0.008, 0.3, M.brass, 0, 0.17, 0.04, 8);
      const shade = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.26, 16, 1, true, 0, PI), new T.MeshPhysicalMaterial({ color: 0x1f6b3a, roughness: 0.15, clearcoat: 1, side: T.DoubleSide, emissive: 0x0e3a1d, emissiveIntensity: 0.3 }));
      shade.rotation.set(0, 0, PI / 2); shade.rotation.order = 'ZYX'; shade.position.set(0, 0.32, 0.04); l.add(shade);
      const bulb = box(l, 0.22, 0.02, 0.06, new T.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe7b0, emissiveIntensity: 1.4 }), 0, 0.3, 0.02, false); bulb.userData.keep = true;
      const pool = new T.Mesh(new T.CircleGeometry(0.28, 24), new T.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false })); pool.rotation.x = -PI / 2; pool.position.set(0, 0.004, 0.08); pool.userData.keep = true; l.add(pool);
      lamps.push({ bulb, pool }); return l; }
    function plant(p, x, z, s = 1) { const pt = new T.Group(); pt.position.set(x, Y0, z); p.add(pt); cyl(pt, 0.2 * s, 0.16 * s, 0.38 * s, std({ color: 0xb9a48a, roughness: 0.8 }), 0, 0.19 * s, 0, 18);
      const leaf = std({ color: 0x3e6b3a, roughness: 0.75 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.08 + hash('pl' + i) * 0.2, lf = new T.Mesh(new T.SphereGeometry(0.11 * s, 8, 6), leaf); lf.scale.set(1, 0.45, 2.2); lf.position.set(Math.cos(a) * r * s, (0.5 + hash('h' + i) * 0.7) * s, Math.sin(a) * r * s); lf.rotation.set(0.6 * (hash('a' + i) - 0.5), a, 0.5); lf.castShadow = true; pt.add(lf); }
      col(x - 0.22 * s, z - 0.22 * s, x + 0.22 * s, z + 0.22 * s, 'plant'); return pt; }
    return { M, std, canvasTex, box, cyl, plane, sign, chair, bankerLamp, plant, col, lamps };
  }

  /* ---------------- 主建造 ---------------- */
  LIB.state = { faces: [], meshes: [], vols: [], built: false, room: null, group: null };
  LIB.build = function (T, room, g, opts = {}) {
    const Y0 = opts.Y0 != null ? opts.Y0 : 0.125, colliders = [], K = kit(T, g, Y0, colliders), { M, box, cyl, plane, sign, chair, bankerLamp, plant, col } = K;
    const k = room.sgn || 1, Fz = room.sgn > 0 ? room.z0 : room.z1;   // Fz：外牆（窗）那側
    const Z = d => Fz + k * d;                                          // 由外牆往房內量 d 公尺
    const x0 = room.x0, x1 = room.x1, depth = Math.abs(room.z1 - room.z0);
    const doorX = opts.doorX != null ? opts.doorX : (x0 + x1) / 2;      // 走廊側門口中心
    const zr = (a, b) => [Math.min(Z(a), Z(b)), Math.max(Z(a), Z(b))];
    const vols = volumes(); LIB.state.vols = vols;
    const newVols = vols.filter(v => v.b.isNew && v.k === 0).slice(0, 18);
    const newSet = new Set(newVols.map(v => v.key));
    const perVols = vols.filter(v => v.b.zone === 'Z2' && !newSet.has(v.key));
    const shelfVols = vols.filter(v => v.b.zone !== 'Z2' && !newSet.has(v.key));

    /* --- 書庫：雙面書架沿 z，西側 --- */
    const Ht = 1.98, D = 0.6, LV = 6, SH = 0.31, BAY = 0.92, nBay = Math.max(3, Math.min(5, Math.floor((depth - 3.9) / BAY)));
    const rz0 = 0.75, rz1 = rz0 + nBay * BAY;   // 由外牆量
    const rangeX = [x0 + 1.5, x0 + 3.6, x0 + 5.7].filter(x => x + D / 2 < doorX - 1.6);
    const faces = [];
    rangeX.forEach((x, i) => {
      const [za, zb] = zr(rz0, rz1), zc = (za + zb) / 2, L = zb - za;
      box(g, D, 0.1, L, M.dark, x, Y0 + 0.05, zc); box(g, D + 0.04, 0.03, L + 0.04, M.steel, x, Y0 + Ht, zc); box(g, 0.02, Ht - 0.1, L, M.steel, x, Y0 + 0.05 + Ht / 2, zc, false);
      for (let q = 0; q <= nBay; q++) box(g, D, Ht - 0.1, 0.02, M.steel, x, Y0 + 0.05 + Ht / 2, za + q * BAY, false);
      for (let lv = 0; lv < LV; lv++) box(g, D, 0.018, L, M.steel, x, Y0 + 0.12 + lv * SH, zc, false);
      [za, zb].forEach(ez => box(g, D + 0.06, Ht + 0.02, 0.04, M.oak, x, Y0 + Ht / 2, ez + (ez === za ? -0.02 : 0.02)));
      col(x - D / 2 - 0.03, za - 0.04, x + D / 2 + 0.03, zb + 0.04, 'range');
      // 走道線形燈
      if (i < rangeX.length) { const ax = x + 1.05; if (ax < doorX - 1.6) { const lt = plane(g, 0.06, L - 0.3, M.glow, ax, Y0 + 2.9, zc); lt.rotation.x = PI / 2; box(g, 0.09, 0.03, L - 0.2, M.dark, ax, Y0 + 2.92, zc, false); } }
      // 兩面：-1 西面、+1 東面；bays 依排架方向（面對書架由左至右）
      [-1, 1].forEach(side => { const fz = side > 0 ? [za, zb] : [zb, za];   // 面向 -x 看東面時左手在 +z？：東面朝 +x，人站東邊面向 -x，左手是 -z... 照下面公式
        for (let q = 0; q < nBay; q++) { const s = side > 0 ? zb - (q + 1) * BAY : za + q * BAY;   // 東面：人面向 -x，左手在 +z；西面：人面向 +x，左手在 -z
          faces.push({ id: `R${i + 1}${side > 0 ? 'E' : 'W'}${q + 1}`, range: i, side, x: x + side * (D / 2), zA: s, zB: s + BAY, nx: side, books: [], zone: null }); } });
    });

    /* --- 依分類分配書架格：每區從新的一格開始；格數依館藏量，最少一格 --- */
    const ZONES = CAT().zones.filter(z => !['Z0', 'Z2'].includes(z.id));
    const need = {}; shelfVols.forEach(v => { need[v.b.zone] = (need[v.b.zone] || 0) + v.t + 0.0015; });
    const zlist = ZONES.filter(z => need[z.id]); const total = zlist.reduce((a, z) => a + need[z.id], 0);
    const nF = faces.length; const alloc = {}; let used = 0;
    zlist.forEach(z => { alloc[z.id] = 1; used++; });
    while (used < nF) { let best = null, bv = -1; zlist.forEach(z => { const v = need[z.id] / total / (alloc[z.id] / nF); if (v > bv) { bv = v; best = z.id; } }); alloc[best]++; used++; }
    let fi = 0; const zoneFaces = {};
    zlist.forEach(z => { zoneFaces[z.id] = faces.slice(fi, fi + alloc[z.id]); zoneFaces[z.id].forEach(f => { f.zone = z.id; }); fi += alloc[z.id]; });
    // 每區：先決定封面陳列幾本，讓書架大約 2/3 滿（預留 1/3 成長空間）
    const atlases = [], batches = [];
    const newAtlas = () => { const A = Atlas(); atlases.push(A); const B = BookBatch(T, A); batches.push(B); return B; };
    let cur = newAtlas();
    const place = (v, m4, spine, cover) => {
      let sr = spine ? alloc2(cur.A, 32, 240) : null, cr = cover ? alloc2(cur.A, 128, 176) : null;
      if ((spine && !sr) || (cover && !cr)) { cur = newAtlas(); sr = spine ? alloc2(cur.A, 32, 240) : null; cr = cover ? alloc2(cur.A, 128, 176) : null; }
      if (sr) drawSpine(cur.A, sr, v); if (cr) drawCover(cur.A, cr, v);
      pushBook(cur, v, m4, sr, cr);
    };
    function alloc2(A, w, h) { return allocRect(A, w, h); }   // 名稱避開上面的 alloc（各區分到幾面書架）
    const m4 = new T.Matrix4(), q4 = new T.Quaternion(), e3 = new T.Euler(), s1 = new T.Vector3(1, 1, 1), p3 = new T.Vector3();
    const UP = new T.Vector3(0, 1, 0);
    for (const z of zlist) {
      const list = shelfVols.filter(v => v.b.zone === z.id).sort((a, b) => a.b.call.localeCompare(b.b.call, 'en', { numeric: true }) || a.b.title.localeCompare(b.b.title) || a.k - b.k);
      const F = zoneFaces[z.id]; const cap = F.length * LV * (BAY - 0.04), target = cap * 0.66;
      const spineLen = list.reduce((a, v) => a + (v.h > 0.3 ? 0 : v.t + 0.0015), 0);
      const extraPer = 0.17;   // 封面陳列比書背多佔的寬度
      let nFace = Math.max(0, Math.min(list.length, Math.floor((target - spineLen) / extraPer)));
      const faceEvery = nFace ? Math.max(1, list.length / nFace) : Infinity;
      // 走格：每格 LV 層，由上而下、由左而右
      let fIdx = 0, lv = 0, pos = 0.02, acc = 0; const slots = F.map(() => Array.from({ length: LV }, () => 0.02));
      const advance = () => { lv++; pos = 0.02; if (lv >= LV) { lv = 0; fIdx++; } };
      list.forEach((v, i) => {
        if (fIdx >= F.length) return;   // 書架滿了（不應發生）：剩下的留在還書車
        const f = F[fIdx]; const flat = v.h > 0.3;
        acc += 1; const asFace = !flat && nFace > 0 && acc >= faceEvery; if (asFace) { acc -= faceEvery; nFace--; }
        const wid = flat ? v.w + 0.03 : asFace ? v.w + 0.02 : v.t + 0.0015;
        if (pos + wid > BAY - 0.03) { advance(); if (fIdx >= F.length) return; }
        const ff = F[fIdx], sy = Y0 + 0.12 + lv * SH + 0.009, along = ff.zA + pos;   // along：沿 z 的位置（由格的左端）
        const dir = ff.nx;   // 書背朝 +dir（x 方向）
        // 每格依面向方向算「左→右」：東面（dir=+1）人面向 -x，左手 +z → 由 zB 往 zA；西面由 zA 往 zB
        const zAt = s => dir > 0 ? ff.zB - s : ff.zA + s;
        if (flat) {   // 圖冊平放：一疊
          const zc = zAt(pos + wid / 2); e3.set(0, dir > 0 ? 0 : PI, 0); q4.setFromEuler(e3); const q2 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), dir > 0 ? -PI / 2 : PI / 2);
          // 平放：書的高度方向躺成 x；厚度變成 y
          const lie = new T.Quaternion().setFromEuler(new T.Euler(0, dir > 0 ? PI / 2 : -PI / 2, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, PI / 2)));
          const stackH = slots[fIdx][lv] - 0.02; p3.set(ff.x - dir * (v.h / 2 + 0.01) + dir * v.h / 2 - dir * v.h / 2, sy + stackH, zc);
          // 平放時書背朝走道：書局部 +z（書背）→ 世界 +dir x；局部 y（高）→ 沿 z；局部 x（厚）→ 世界 y
          const basis = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, dir), new T.Vector3(dir, 0, 0));
          m4.copy(basis); m4.setPosition(ff.x - dir * (v.w / 2 + 0.015) + 0, sy + stackH + v.t / 2, zc - dir * v.h / 2 * 0 - (dir > 0 ? -1 : 1) * 0);
          // 底在局部 y=0 → 沿 z 從 zc - h/2 起；修正位置
          const ofs = new T.Vector3(0, 0, -dir * v.h / 2); m4.setPosition(ff.x - dir * (v.w / 2 + 0.015), sy + v.t / 2 + (slots[fIdx][lv] - 0.02), zc + ofs.z);
          slots[fIdx][lv] += v.t; place(v, m4, true, false); ff.books.push(v.key);
          if (slots[fIdx][lv] - 0.02 > 0.2) pos += wid;   // 疊太高就換位置
          return;
        }
        if (asFace) {   // 封面朝外，往後靠 8°
          const zc = zAt(pos + wid / 2), lean = 0.14;
          const basis = new T.Matrix4().makeBasis(new T.Vector3(dir, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1));   // 局部 +x（封面）→ 朝走道
          // 局部 x 是厚度軸，要轉成朝走道：取書的 +x → 世界 dir*x
          const rot = new T.Matrix4().makeBasis(new T.Vector3(dir, 0, 0), new T.Vector3(0, 1, 0), new T.Vector3(0, 0, dir));
          const leanM = new T.Matrix4().makeRotationAxis(new T.Vector3(0, 0, 1), -dir * lean);
          m4.multiplyMatrices(leanM, rot); m4.setPosition(ff.x - dir * (D / 2 - 0.08), sy, zc);
          place(v, m4, true, true); ff.books.push(v.key);
        } else {
          const zc = zAt(pos + v.t / 2); const tilt = hash(v.key) < 0.04 ? 0.05 : 0;
          // 書背（局部 +z）朝走道（世界 +dir x）：局部 z → 世界 dir x；局部 x（厚度）→ 世界 z
          const rot = new T.Matrix4().makeBasis(new T.Vector3(0, 0, -dir), new T.Vector3(0, 1, 0), new T.Vector3(dir, 0, 0));
          if (tilt) rot.premultiply(new T.Matrix4().makeRotationAxis(new T.Vector3(1, 0, 0), tilt * dir));
          m4.copy(rot); m4.setPosition(ff.x - dir * (v.w / 2 + 0.012), sy, zc);
          place(v, m4, true, false); ff.books.push(v.key);
        }
        pos += wid;
      });
    }
    // 端板排架標示（走廊那頭）＋區名吊牌
    rangeX.forEach((x, i) => {
      const myF = faces.filter(f => f.range === i), zs = [...new Set(myF.map(f => f.zone).filter(Boolean))];
      const cls = zs.map(id => (CAT().zones.find(z => z.id === id) || {}).name || '').map(s => s.replace(/區$/, ''));
      const [za, zb] = zr(rz0, rz1), endZ = k > 0 ? zb + 0.045 : za - 0.045;
      const t = K.canvasTex(256, 360, (c, W, H) => { c.fillStyle = '#23324a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8c36a'; c.fillRect(0, 0, W, 10);
        c.fillStyle = '#f6efe0'; c.textAlign = 'center'; c.font = `800 30px ${SANS}`; c.fillText(`書架 ${i + 1}`, W / 2, 50);
        let y = 92; zs.forEach((id, j) => { const z = CAT().zones.find(q => q.id === id); const cl = shelfVols.filter(v => v.b.zone === id).map(v => v.b.cls).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
          c.fillStyle = ZCOL[id]; c.fillRect(20, y - 22, W - 40, 4); c.fillStyle = '#f6efe0'; c.font = `800 24px ${SANS}`; c.fillText(z.name.replace(/區$/, ''), W / 2, y + 8); c.fillStyle = '#c9d1db'; c.font = `600 20px ${SANS}`; c.fillText(`${cl[0] || ''} – ${cl[cl.length - 1] || ''}`, W / 2, y + 36); y += 76; });
        c.fillStyle = '#9aa3ad'; c.font = `600 16px ${SANS}`; c.fillText('由左而右・由上而下', W / 2, H - 18); });
      plane(g, 0.42, 0.59, K.std({ map: t, roughness: 0.5 }), x, Y0 + 1.45, endZ, k > 0 ? 0 : PI);
    });
    // 每格層板前緣：區段起點貼分類號小卡
    Object.entries(zoneFaces).forEach(([zid, F]) => { const f = F[0]; if (!f) return; const z = CAT().zones.find(q => q.id === zid);
      const t = K.canvasTex(256, 48, (c, W, H) => { c.fillStyle = ZCOL[zid]; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = `800 26px ${SANS}`; c.textBaseline = 'middle'; c.fillText(z.name.replace(/區$/, ''), 10, H / 2); });
      const zl = f.nx > 0 ? f.zB - 0.2 : f.zA + 0.2; plane(g, 0.34, 0.064, K.std({ map: t, roughness: 0.5 }), f.x + f.nx * 0.012, Y0 + 0.12 + (LV - 1) * SH + 0.29, zl, f.nx > 0 ? PI / 2 : -PI / 2); });

    /* --- 期刊斜架（外牆，Z2）＋沙發 --- */
    const prX0 = rangeX.length ? rangeX[rangeX.length - 1] + 1.6 : x0 + 1, prX1 = Math.min(doorX + 1.6, x1 - 4.2), prL = Math.max(2.4, prX1 - prX0), prC = (prX0 + prX1) / 2;
    { const rack = new T.Group(); rack.position.set(prC, Y0, Z(0.28)); rack.rotation.y = k > 0 ? 0 : PI; g.add(rack);
      box(rack, prL, 1.32, 0.38, M.walnut, 0, 0.66, -0.02); col(prC - prL / 2, Math.min(Z(0.05), Z(0.62)), prC + prL / 2, Math.max(Z(0.05), Z(0.62)), 'periodicals');
      const slotsN = Math.max(1, Math.floor(prL / 0.29)), tiers = 3; let n = 0;
      const sorted = perVols.slice().sort((a, b) => (a.b.serial || a.b.title).localeCompare(b.b.serial || b.b.title) || String(b.b.issue || '').localeCompare(String(a.b.issue || '')));
      for (let t2 = 0; t2 < tiers; t2++) { box(rack, prL, 0.02, 0.12, M.oak, 0, 0.16 + t2 * 0.42, 0.2, false);
        for (let q = 0; q < slotsN && n < sorted.length; q++, n++) { const v = sorted[n];
          const rot = new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0));   // 局部封面(+x) → +z（朝房內）
          const rot2 = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1).negate(), new T.Vector3(0, 1, 0), new T.Vector3(1, 0, 0));
          const face = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(0, 1, 0), new T.Vector3(-1, 0, 0));   // 局部 x→世界 z、局部 z→世界 -x
          const lean = new T.Matrix4().makeRotationX(-0.22); const local = new T.Matrix4().multiplyMatrices(lean, face);
          local.setPosition(-prL / 2 + 0.16 + q * 0.29, 0.17 + t2 * 0.42, 0.1);
          rack.updateMatrixWorld(true); const world = new T.Matrix4().multiplyMatrices(rack.matrix, local);
          place(v, world, true, true); } }
      // 期刊區看板
      sign(g, 1.3, 0.3, '期刊與連續出版品', `${perVols.length} 期・依刊名排列`, prC, Y0 + 1.62, Z(0.12), k > 0 ? 0 : PI, '#3b5b7a');
      // 沙發兩張＋小几
      [-0.9, 0.9].forEach((o, j) => { const ax = prC + o * Math.min(1.4, prL / 3), az = Z(1.55); const s = new T.Group(); s.position.set(ax, Y0, az); s.rotation.y = (k > 0 ? PI : 0) + (j ? -0.25 : 0.25); g.add(s);
        box(s, 0.82, 0.38, 0.78, M.leather, 0, 0.22, 0); box(s, 0.82, 0.48, 0.16, M.leather, 0, 0.6, -0.33); [-1, 1].forEach(q => box(s, 0.14, 0.24, 0.78, M.leather, q * 0.36, 0.5, 0)); col(ax - 0.45, az - 0.45, ax + 0.45, az + 0.45, 'sofa'); });
      cyl(g, 0.3, 0.3, 0.03, M.oak, prC, Y0 + 0.5, Z(1.65), 24); cyl(g, 0.04, 0.04, 0.48, M.dark, prC, Y0 + 0.25, Z(1.65), 8); col(prC - 0.3, Math.min(Z(1.35), Z(1.95)), prC + 0.3, Math.max(Z(1.35), Z(1.95)), 'sidetable');
    }

    /* --- 閱覽區：長桌兩張（東側靠窗），綠罩檯燈 --- */
    const rdX = Math.max(prX1 + 0.6, x1 - 3.6), tables = [];
    { const TL = Math.min(3.2, depth - 4.2), tz = Z(1.0 + TL / 2), tx = rdX;
      [0].forEach(() => { const tbl = new T.Group(); tbl.position.set(tx, Y0, tz); tbl.rotation.y = PI / 2; g.add(tbl);
        box(tbl, TL, 0.05, 1.0, M.oak, 0, 0.74, 0); [-1, 1].forEach(s => box(tbl, 0.08, 0.7, 0.8, M.walnut, s * (TL / 2 - 0.25), 0.37, 0)); box(tbl, TL - 0.6, 0.1, 0.03, M.walnut, 0, 0.62, 0, false);
        const n = Math.max(2, Math.floor(TL / 1.05)); for (let i = 0; i < n; i++) { const lx = -TL / 2 + TL / n * (i + 0.5); bankerLamp(tbl, lx, 0.765, -0.08, 0); bankerLamp(tbl, lx, 0.765, 0.08, PI); [-1, 1].forEach(s => chair(tbl, lx, s * 0.82, s > 0 ? PI : 0)); }
        tables.push({ x: tx, z: tz, L: TL }); col(tx - 0.5, tz - TL / 2, tx + 0.5, tz + TL / 2, 'table'); });
      // 研究小間（東牆）：兩張個人閱覽桌＋隔板
      const cxw = x1 - 0.45; for (let i = 0; i < 2; i++) { const cz = Z(1.2 + i * 1.3); if (Math.abs(cz - Z(depth - 0.5)) < 1.2) continue;
        box(g, 0.6, 0.03, 1.1, M.oak, cxw, Y0 + 0.74, cz); box(g, 0.6, 0.45, 0.03, M.walnut, cxw, Y0 + 0.98, cz - 0.55, false); box(g, 0.03, 0.45, 1.1, M.walnut, cxw + 0.29, Y0 + 0.98, cz, false); box(g, 0.56, 0.7, 0.03, M.walnut, cxw, Y0 + 0.37, cz + 0.52, false);
        bankerLamp(g, cxw + 0.12, Y0 + 0.765, cz - 0.3, -PI / 2); chair(g, cxw - 0.55, cz, PI / 2); col(cxw - 0.3, cz - 0.56, cxw + 0.3, cz + 0.56, 'carrel'); }
    }

    /* --- 流通櫃台（館員位置附近）＋還書箱＋還書車 --- */
    const desk = opts.desk || { x: doorX + 2.0, z: Z(depth / 2 - 0.6 * 0) };
    { const dz = desk.z + k * 0.75, dx = desk.x, L = 2.2;   // 櫃台在館員前面（朝走廊）
      const d = new T.Group(); d.position.set(dx, Y0, dz); g.add(d);
      box(d, L, 1.05, 0.62, M.walnut, 0, 0.525, 0); box(d, L + 0.08, 0.04, 0.72, M.oak, 0, 1.07, 0); box(d, L, 0.08, 0.3, M.oak, 0, 0.78, -k * 0.42, false);   // 內側工作檯
      const rt = K.canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#1d1b22'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4ecdc'; c.font = `800 30px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('借還書・參考諮詢', W / 2, H / 2); });
      plane(d, 1.1, 0.27, K.std({ map: rt, roughness: 0.5 }), 0, 0.72, k * 0.315, k > 0 ? 0 : PI);
      // 螢幕＋掃描槍
      box(d, 0.48, 0.3, 0.03, M.black, 0.5, 1.28, -k * 0.12, false); box(d, 0.06, 0.18, 0.06, M.dark, 0.5, 1.15, -k * 0.12, false); box(d, 0.08, 0.04, 0.16, M.black, -0.6, 1.1, 0, false);
      col(dx - L / 2 - 0.04, dz - 0.36, dx + L / 2 + 0.04, dz + 0.36, 'desk');
      // 後方：還書車
      const cz = desk.z - k * 0.75, cx = dx - 0.6, cart = new T.Group(); cart.position.set(cx, Y0, cz); g.add(cart);
      box(cart, 0.9, 0.03, 0.4, M.walnut, 0, 0.35, 0); box(cart, 0.9, 0.03, 0.4, M.walnut, 0, 0.78, 0); [-1, 1].forEach(s => box(cart, 0.03, 0.82, 0.4, M.walnut, s * 0.45, 0.43, 0, false)); [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(cart, 0.03, 0.03, 0.03, M.black, a * 0.4, 0.03, b * 0.15, 10)));
      col(cx - 0.48, cz - 0.22, cx + 0.48, cz + 0.22, 'cart');
      LIB.state.cart = { x: cx, z: cz, y: Y0 + 0.37 };
    }

    /* --- 新書展示（入口內側） --- */
    { const nx = doorX - 2.6 > x0 + 6.4 ? doorX - 2.4 : doorX + 3.2, nz = Z(depth - 1.75), L = 1.7;
      const t = new T.Group(); t.position.set(nx, Y0, nz); g.add(t);
      box(t, L, 0.05, 0.8, M.oak, 0, 0.82, 0); box(t, L - 0.1, 0.78, 0.7, M.walnut, 0, 0.4, 0); box(t, L - 0.2, 0.22, 0.2, M.walnut, 0, 0.95, 0, false);   // 中間階梯
      col(nx - L / 2, nz - 0.4, nx + L / 2, nz + 0.4, 'newbooks');
      newVols.slice(0, 12).forEach((v, i) => { const row = i < 6 ? -1 : 1, q = i % 6; const local = new T.Matrix4();
        const face = new T.Matrix4().makeBasis(new T.Vector3(0, 0, row > 0 ? 1 : -1), new T.Vector3(0, 1, 0), new T.Vector3(row > 0 ? -1 : 1, 0, 0));
        local.multiplyMatrices(new T.Matrix4().makeRotationX(row * 0.3), face); local.setPosition(-L / 2 + 0.16 + q * 0.27, 0.85, row * 0.2);
        t.updateMatrixWorld(true); const world = new T.Matrix4().multiplyMatrices(t.matrix, local); place(v, world, true, true); });
      sign(g, 0.9, 0.26, '新書展示', `${newVols.length} 冊`, nx, Y0 + 1.55, nz, k > 0 ? PI : 0, '#b8322a');
      const st = cyl(g, 0.012, 0.012, 0.7, M.brass, nx, Y0 + 1.15, nz, 8); st.castShadow = false;
    }

    /* --- 館藏查詢機（OPAC）＋卡片目錄櫃 --- */
    const opacs = [];
    { const ox = doorX - 1.9, oz = Z(depth - 0.7);
      const o = new T.Group(); o.position.set(ox, Y0, oz); o.rotation.y = k > 0 ? PI : 0; g.add(o);
      box(o, 0.5, 0.95, 0.4, M.white, 0, 0.475, 0); const scr = K.canvasTex(256, 192, (c, W, H) => { c.fillStyle = '#0f1a2a'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f78c8'; c.fillRect(0, 0, W, 26); c.fillStyle = '#fff'; c.font = `700 16px ${SANS}`; c.fillText('館藏查詢 OPAC', 10, 19); c.fillStyle = '#e8eaed'; c.fillRect(12, 38, W - 24, 22); c.fillStyle = '#9aa3ad'; c.font = `600 13px ${SANS}`; c.fillText('書名／作者／主題／索書號', 18, 54);
        for (let j = 0; j < 6; j++) { c.fillStyle = '#c9d1db'; c.fillRect(12, 76 + j * 18, 140 + (j * 37 % 80), 7); } });
      const head = new T.Group(); head.position.set(0, 1.08, 0); head.rotation.x = -0.5; o.add(head); box(head, 0.48, 0.34, 0.05, M.black, 0, 0, 0, false);
      const sm = new T.Mesh(new T.PlaneGeometry(0.44, 0.3), new T.MeshStandardMaterial({ map: scr, emissive: 0xffffff, emissiveMap: scr, emissiveIntensity: 0.8 })); sm.position.z = 0.027; head.add(sm); sm.userData.keep = true; sm.userData.opac = true;
      col(ox - 0.27, oz - 0.22, ox + 0.27, oz + 0.22, 'opac'); opacs.push({ x: ox, z: oz, mesh: sm });
      // 卡片目錄櫃（索典人的索引卡）
      const cx = x0 + 0.35, cz = Z(depth - 1.0);
      if (cx + 1 < doorX - 1.5) { const cab = new T.Group(); cab.position.set(cx, Y0, cz); cab.rotation.y = PI / 2; g.add(cab);
        box(cab, 1.2, 1.1, 0.45, M.oak, 0, 0.55, 0); for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { box(cab, 0.21, 0.15, 0.02, M.walnut, -0.48 + c * 0.24, 0.17 + r * 0.17, 0.23, false); box(cab, 0.05, 0.012, 0.015, M.brass, -0.48 + c * 0.24, 0.17 + r * 0.17 - 0.02, 0.245, false); }
        col(cx - 0.23, cz - 0.6, cx + 0.23, cz + 0.6, 'cardcat'); }
    }

    /* --- 入口防盜門＋開放時間牌＋盆栽＋踏凳 --- */
    { const gz = Z(depth - 0.55); [-0.7, 0.7].forEach(o => { const px = doorX + o; box(g, 0.1, 1.45, 0.42, std2(T, 0xdcdfe2), px, Y0 + 0.725, gz); box(g, 0.012, 1.3, 0.36, new T.MeshPhysicalMaterial({ color: 0xbfd7e0, transparent: true, opacity: 0.35, roughness: 0.05 }), px + (o > 0 ? -0.06 : 0.06), Y0 + 0.72, gz, false); col(px - 0.06, gz - 0.22, px + 0.06, gz + 0.22, 'gate'); });
      const t = K.canvasTex(256, 200, (c, W, H) => { c.fillStyle = '#1d1b22'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4ecdc'; c.font = `800 30px ${SANS}`; c.fillText('餘裕之境圖書館', 14, 42); c.font = `600 20px ${SANS}`; c.fillStyle = '#c9d1db'; c.fillText('開放 08:00–21:00', 14, 82); c.fillText(`館藏 ${CAT().books.length} 種・${vols.length} 冊`, 14, 114); c.fillText('請保持安靜・手機靜音', 14, 146); c.fillStyle = '#e8c36a'; c.fillRect(14, 170, W - 28, 4); });
      plane(g, 0.9, 0.7, K.std({ map: t, roughness: 0.5 }), doorX + 1.9, Y0 + 1.5, Z(depth - 0.07), k > 0 ? PI : 0);
      plant(g, x1 - 0.5, Z(depth - 0.6), 1.0); plant(g, x1 - 0.5, Z(0.5), 1.2);
      if (rangeX.length > 1) { const sx = (rangeX[0] + rangeX[1]) / 2, sz = Z(rz0 + 0.5); cyl(g, 0.2, 0.23, 0.38, K.std({ color: 0x8a8f96, roughness: 0.5 }), sx, Y0 + 0.19, sz, 20); col(sx - 0.24, sz - 0.24, sx + 0.24, sz + 0.24, 'stool'); }
    }

    /* --- 合併書批次 → Mesh --- */
    const meshes = batches.filter(B => B.n).map(B => { const m = finishBatch(B); g.add(m); return m; });
    // 吊牌：書庫上方懸吊分區總覽
    if (rangeX.length) { const cx = (rangeX[0] + rangeX[rangeX.length - 1]) / 2, cz = Z(rz1 + 0.9); sign(g, 2.2, 0.34, '書庫', zlist.map(z => z.name.replace(/區$/, '').replace(/與.*$/, '')).join('・'), cx, Y0 + 2.55, cz, k > 0 ? PI : 0, '#23324a');
      [-0.9, 0.9].forEach(o => { const w = cyl(g, 0.004, 0.004, 0.6, M.dark, cx + o, Y0 + 3.0, cz, 4); w.castShadow = false; }); }

    const st = LIB.state; Object.assign(st, { faces, meshes, built: true, room, group: g, Y0, colliders, opacs, tables, lamps: K.lamps, byKey: new Map(vols.map(v => [v.key, v])) });
    return { colliders, faces, meshes, opacs };
  };
  function std2(T, c) { return new T.MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.3 }); }

  /* ---------------- 給開放世界：靠近哪一格 ---------------- */
  LIB.nearBook = function (fi, x, z) {
    const st = LIB.state; if (!st.built) return null; if (st.fi != null && fi != null && fi !== st.fi) return null;
    let best = null, bd = 1.2;
    for (const f of st.faces) { if (!f.books.length) continue; const zz = Math.max(f.zA, Math.min(f.zB, z)), d = Math.hypot((x - f.x), (z - zz)); if ((x - f.x) * f.nx < -0.05) continue; if (d < bd) { bd = d; best = f; } }
    if (best) { const z0 = (CAT().zones.find(q => q.id === best.zone) || {}).name || ''; return { id: 'shelf:' + best.id, title: `${z0}・書架 ${best.id}（${best.books.length} 冊）`, face: best }; }
    // 新書台、期刊架、查詢機
    if (st.opacs) for (const o of st.opacs) if (Math.hypot(x - o.x, z - o.z) < 1.2) return { id: 'opac', title: '館藏查詢機' };
    return null;
  };
  LIB.pickMesh = function (ray) {
    const st = LIB.state; if (!st.meshes || !st.meshes.length) return null;
    const hit = ray.intersectObjects(st.meshes.concat((st.opacs || []).map(o => o.mesh)), false)[0]; if (!hit) return null;
    if (hit.object.userData.opac) return 'opac';
    const v = hit.object.userData.libVols[Math.floor(hit.faceIndex / 12)]; return v ? v.key : null;
  };

  /* ---------------- 閱讀器（DOM） ---------------- */
  let UI = null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function inline(s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/!\[([^\]]*)\]\(repo:([^)]+)\)/g, (m, alt, src) => imgTag(src, alt)).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  }
  function imgTag(src, alt) { const f = IMGMAP()[src]; return f ? `<figure><img loading="lazy" src="${BASE}img/${f}" data-full="${esc(src)}" alt="${esc(alt || '')}"><figcaption>${esc(alt || src.split('/').pop())}</figcaption></figure>` : `<span class="lib-miss">（圖：${esc(alt || src)}）</span>`; }
  function md2html(md) {
    const L = md.replace(/\r/g, '').split('\n'), out = []; let i = 0;
    while (i < L.length) {
      let l = L[i];
      if (/^```/.test(l)) { const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue; }
      if (/^#{1,6}\s/.test(l)) { const n = l.match(/^#+/)[0].length; out.push(`<h${Math.min(6, n + 1)}>${inline(l.replace(/^#+\s*/, ''))}</h${Math.min(6, n + 1)}>`); i++; continue; }
      if (/^\s*\|.*\|\s*$/.test(l)) { const rows = []; while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) rows.push(L[i++]); const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        const body = rows.filter(r => !/^\s*\|[\s:|-]+\|\s*$/.test(r)); out.push('<div class="lib-tw"><table>' + body.map((r, j) => `<tr>${cells(r).map(c => j === 0 ? `<th>${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</table></div>'); continue; }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { const ord = /^\s*\d/.test(l), buf = []; while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])) { const ind = L[i].match(/^\s*/)[0].length; buf.push(`<li style="margin-left:${ind * 0.6}em">${inline(L[i].replace(/^\s*([-*+]|\d+[.)])\s+/, '').replace(/^\[( |x)\]\s*/i, (m, c) => c.trim() ? '☑ ' : '☐ '))}</li>`); i++; } out.push(ord ? `<ol>${buf.join('')}</ol>` : `<ul>${buf.join('')}</ul>`); continue; }
      if (/^>\s?/.test(l)) { const buf = []; while (i < L.length && /^>\s?/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`); continue; }
      if (/^\s*([-*_])\1\1+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (!l.trim()) { i++; continue; }
      const buf = []; while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|\s*\||>\s?|\s*([-*+]|\d+[.)])\s+)/.test(L[i])) buf.push(L[i++]); out.push(`<p>${inline(buf.join('\n')).replace(/\n/g, '<br>')}</p>`);
    }
    return out.join('');
  }
  const CSS = `
  .lib-ov{position:fixed;inset:0;z-index:9000;background:rgba(18,16,14,.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;font-family:${FONT};color:#2a241c}
  .lib-ov *{box-sizing:border-box}
  .lib-x{position:absolute;top:10px;right:12px;width:44px;height:44px;border-radius:22px;border:0;background:#f4ecdc;color:#2a241c;font-size:22px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.3);z-index:3}
  .lib-book{position:relative;width:min(1180px,96vw);height:min(760px,90vh);display:flex;background:#5b3c27;border-radius:10px;padding:12px;box-shadow:0 30px 80px rgba(0,0,0,.55)}
  .lib-page{flex:1;position:relative;background:linear-gradient(90deg,#f3ecdb,#fbf7ee 8%,#fbf7ee 92%,#efe6d0);overflow:hidden;padding:34px 38px 46px}
  .lib-page.l{border-radius:6px 0 0 6px;box-shadow:inset -18px 0 24px -16px rgba(80,60,30,.35)}
  .lib-page.r{border-radius:0 6px 6px 0;box-shadow:inset 18px 0 24px -16px rgba(80,60,30,.35)}
  .lib-flow{height:100%;column-fill:auto;column-gap:76px;font-size:16px;line-height:1.85;transition:transform .45s cubic-bezier(.2,.7,.2,1)}
  .lib-flow h2{font-size:1.4em;margin:.2em 0 .6em;border-bottom:1px solid #c9b48a;padding-bottom:.25em;break-after:avoid}
  .lib-flow h3{font-size:1.18em;margin:1em 0 .4em;break-after:avoid}.lib-flow h4,.lib-flow h5{font-size:1.05em;margin:.9em 0 .3em}
  .lib-flow p{margin:0 0 .8em;text-align:justify}.lib-flow ul,.lib-flow ol{margin:0 0 .8em;padding-left:1.4em}
  .lib-flow blockquote{margin:.6em 0;padding:.3em .9em;border-left:3px solid #b59b6e;background:rgba(181,155,110,.12);color:#4a3e2c}
  .lib-flow pre{white-space:pre-wrap;word-break:break-all;font-size:12.5px;line-height:1.5;background:#efe6d0;padding:.7em;border-radius:4px;font-family:ui-monospace,Menlo,Consolas,monospace}
  .lib-flow code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88em;background:rgba(120,100,60,.12);padding:0 .25em;border-radius:3px}
  .lib-tw{overflow:hidden;margin:.6em 0}.lib-flow table{border-collapse:collapse;font-size:13px;line-height:1.45;width:100%}.lib-flow th,.lib-flow td{border:1px solid #cdbb94;padding:3px 6px;vertical-align:top;word-break:break-word}.lib-flow th{background:#eadfc4}
  .lib-flow figure{margin:.6em 0;break-inside:avoid;text-align:center}.lib-flow img{max-width:100%;max-height:300px;border:1px solid #cdbb94;cursor:zoom-in;background:#fff}.lib-flow figcaption{font-size:12px;color:#6b5c44}
  .lib-flow a{color:#7a3b2e}.lib-miss{color:#8a7a5c;font-size:.9em}
  .lib-flow .tp{break-after:column;text-align:center;padding-top:22%}
  .lib-flow .tp .k{font-family:${SANS};letter-spacing:.3em;font-size:13px;color:#8a6d2a}.lib-flow .tp h1{font-size:2.1em;margin:.4em 0 .2em;line-height:1.3}.lib-flow .tp .s{font-size:1.1em;color:#5b4a3a}.lib-flow .tp .a{margin-top:3em;font-size:1.05em}.lib-flow .tp .p{margin-top:5em;font-family:${SANS};font-size:13px;letter-spacing:.2em;color:#6b5c44}
  .lib-flow .cp{break-after:column;font-size:13px;line-height:1.65}.lib-flow .cp table td:first-child{width:7.5em;color:#6b5c44;white-space:nowrap}
  .lib-flow .toc{break-after:column}.lib-flow .toc li{list-style:none;border-bottom:1px dotted #cdbb94;padding:.15em 0;cursor:pointer}.lib-flow .toc li:hover{color:#7a3b2e}
  .lib-flow .ch{break-before:column}
  .lib-nav{position:absolute;bottom:10px;left:0;right:0;display:flex;justify-content:center;gap:14px;align-items:center;font-family:${SANS};font-size:13px;color:#f4ecdc;z-index:2;pointer-events:none}
  .lib-nav button{pointer-events:auto;min-width:44px;height:36px;border-radius:18px;border:0;background:#f4ecdc;color:#2a241c;font-size:15px;cursor:pointer;padding:0 14px}
  .lib-fold{position:absolute;top:0;bottom:0;width:22px;cursor:pointer;z-index:2}.lib-fold.l{left:12px}.lib-fold.r{right:12px}
  .lib-shelf{width:min(1100px,96vw);max-height:88vh;background:#3a2a1e;border-radius:10px;padding:18px 18px 22px;box-shadow:0 30px 80px rgba(0,0,0,.55);color:#f4ecdc;display:flex;flex-direction:column}
  .lib-shelf h2{margin:0 0 4px;font-size:20px}.lib-shelf .sub{font-family:${SANS};font-size:13px;color:#c9b48a;margin-bottom:12px}
  .lib-row{display:flex;align-items:flex-end;gap:3px;overflow-x:auto;padding:14px 8px 10px;background:linear-gradient(#4a3424,#5b3c27);border-bottom:12px solid #2a1d14;border-radius:4px;min-height:250px}
  .lib-sp{flex:0 0 auto;writing-mode:vertical-rl;text-orientation:mixed;color:#f6f1e6;font-weight:700;font-size:13px;padding:8px 2px 34px;border-radius:2px 2px 0 0;cursor:pointer;position:relative;box-shadow:inset 3px 0 4px rgba(255,255,255,.15),inset -3px 0 5px rgba(0,0,0,.35);transition:transform .2s;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .lib-sp:hover,.lib-sp:focus{transform:translateY(-14px);outline:none}
  .lib-sp .lb{position:absolute;bottom:4px;left:2px;right:2px;background:#fbfaf5;color:#111;writing-mode:horizontal-tb;font:600 8px/1.15 ${SANS};text-align:center;padding:2px 0;border-radius:1px}
  .lib-card{margin-top:14px;font-family:${SANS};font-size:13px;color:#e8dcc4;min-height:3.2em}
  .lib-search{width:min(760px,96vw);max-height:86vh;background:#f7f1e3;border-radius:10px;padding:18px;display:flex;flex-direction:column;font-family:${SANS}}
  .lib-search input{font-size:17px;padding:10px 12px;border:1px solid #b59b6e;border-radius:6px;background:#fff}
  .lib-search .res{overflow:auto;margin-top:10px}.lib-search .it{padding:8px 6px;border-bottom:1px solid #e1d4b4;display:flex;gap:10px;align-items:center}
  .lib-search .it b{font-family:${FONT};font-size:15px}.lib-search .it .m{font-size:12px;color:#6b5c44}.lib-search .it button{margin-left:auto;flex:0 0 auto;border:0;border-radius:14px;padding:6px 12px;background:#3b5b7a;color:#fff;cursor:pointer;min-height:32px}
  .lib-search .it button.go{background:#8a6d2a}
  .lib-zoom{position:fixed;inset:0;z-index:9100;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;cursor:zoom-out}.lib-zoom img{max-width:94vw;max-height:92vh}
  .ly{display:inline-block;font-family:${SANS};font-size:11px;letter-spacing:.1em;padding:1px 7px;margin-right:6px;border-radius:999px;font-weight:700;vertical-align:1px}.ly.original{background:#7a2b22;color:#fff3df}.ly.research{background:#2f5a4a;color:#eaf6ee}.ly.sk{background:#2d4a8a;color:#eef3ff}
  @media (max-width:820px){.lib-book{padding:6px;height:92vh}.lib-page.r{display:none}.lib-page.l{border-radius:6px}.lib-page{padding:22px 20px 46px}.lib-flow{font-size:15px;column-gap:40px}}
  `;
  function ensureUI() {
    if (UI) return UI; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    UI = { st }; return UI;
  }
  function overlay(html) { ensureUI(); closeAll(); const ov = document.createElement('div'); ov.className = 'lib-ov'; ov.innerHTML = html + '<button class="lib-x" aria-label="關閉" title="關閉（Esc）">✕</button>'; document.body.appendChild(ov);
    ov.querySelector('.lib-x').onclick = () => LIB.closeBook(); ov.addEventListener('click', e => { if (e.target === ov) LIB.closeBook(); }); LIB.isOpen = true; UI.ov = ov; return ov; }
  function closeAll() { if (UI && UI.ov) { UI.ov.remove(); UI.ov = null; } }
  LIB.closeBook = function () { closeAll(); LIB.isOpen = false; if (LIB.onClose) try { LIB.onClose(); } catch (e) {} };
  document.addEventListener('keydown', e => { if (!LIB.isOpen) return; if (e.key === 'Escape') { LIB.closeBook(); e.stopPropagation(); } if (UI && UI.flip) { if (e.key === 'ArrowRight' || e.key === 'PageDown') { UI.flip(1); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { UI.flip(-1); e.preventDefault(); } } }, true);

  const bookCache = new Map();
  function loadBook(id) {
    if (bookCache.has(id)) return bookCache.get(id);
    const p = new Promise((res, rej) => { const cbs = (window.__LIBBOOK_CB__ = window.__LIBBOOK_CB__ || {}); cbs[id] = res;
      window.__LIBBOOK__ = window.__LIBBOOK__ || (data => { const f = (window.__LIBBOOK_CB__ || {})[data.id]; if (f) { delete window.__LIBBOOK_CB__[data.id]; f(data); } });
      const s = document.createElement('script'); s.src = `${BASE}books/${id}.js`; s.onerror = () => rej(new Error('讀不到書檔')); document.head.appendChild(s); setTimeout(() => s.remove(), 5000); });
    bookCache.set(id, p); return p;
  }
  const findBook = id => CAT().books.find(b => b.id === id);
  // 原文／研究：一套書目，每本都標層；研究用 linksTo 指回原文（PR #115）
  const LAYER_NAME = { original: '原文', research: '研究' };
  const LAYER_TXT = b => (LAYER_NAME[b.layer] || '研究') + (b.layer === 'original' ? '（原樣保存，只看不改）' : '（工作室整理）') + (b.locked ? '・🔒 原集鎖定，內容與順序不改' : '');
  LIB.layerOf = b => LAYER_NAME[b.layer] || '研究';
  function copyright(b) {
    const rows = [['書名', b.title + (b.subtitle ? '：' + b.subtitle : '')], ['責任者', b.resp.map(r => `${r.n}（${r.r}）`).join('；')], ['出版者', b.publisher], ['出版地', b.place], ['出版年', b.year], ['版次', `${b.edition}${b.editionNote ? '（' + b.editionNote + '）' : ''}`],
      [b.isbn.kind === 'ISBN' ? 'ISBN' : '館內登錄號', b.isbn.v + (b.isbn.kind === 'ISBN' ? '' : '（館內自編，非 ISBN）')], ['索書號', b.call], ['分類', `${b.cls} ${b.clsName || ''}`], ['館藏位置', (CAT().zones.find(z => z.id === b.zone) || {}).name || ''],
      ['裝幀', b.binding.type], ['頁數', b.binding.pages + ' 頁'], ['開本', b.binding.size], ['定價', b.binding.price], ['電子版', b.binding.ebook]];
    rows.unshift(['層', LAYER_TXT(b)]);
    const pair = [].concat(b.linksTo || [], b.pairs || []).map(findBook).filter(Boolean);
    if (pair.length) rows.push(['成對翻看', pair.map(o => `<a href="#" data-open="${esc(o.id)}">${LAYER_NAME[o.layer] || ''}《${esc(o.title)}》</a>`).join('<br>')]);
    if (b.url) rows.push(['原文連結', `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.url.replace(/^https?:\/\//, '').slice(0, 48))}…</a>`]);
    if (b.sources && b.sources.length) rows.push(['來源檔案', b.sources.slice(0, 6).map(esc).join('<br>') + (b.sources.length > 6 ? `<br>…等 ${b.sources.length} 個檔案` : '')]);
    return `<div class="cp"><h3>版權頁</h3><table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${k === '原文連結' || k === '來源檔案' || k === '成對翻看' ? v : esc(v)}</td></tr>`).join('')}</table>
      <p style="margin-top:1em;font-size:12px;color:#6b5c44">本館館藏＝餘裕之境工作室資料庫，由索典人自動編目。ISBN 欄只有真實出版品才填真 ISBN；工作室自製資料使用館內登錄號。</p></div>`;
  }
  LIB.openBook = async function (key, opts = {}) {
    if (!key) return;
    if (key === 'opac') return LIB.search('');
    if (String(key).startsWith('shelf:')) return LIB.openShelf(String(key).slice(6));
    const [id, vk] = String(key).split('#'); const b = findBook(id); if (!b) return;
    const vol = vk != null && b.vols ? b.vols[+vk] : null;
    const ov = overlay(`<div class="lib-book"><div class="lib-page l"><div class="lib-flow"></div></div><div class="lib-page r"></div><div class="lib-fold l" title="上一頁"></div><div class="lib-fold r" title="下一頁"></div><div class="lib-nav"><button class="pv">‹ 上一頁</button><span class="pg">…</span><button class="nx">下一頁 ›</button></div></div>`);
    const flow = ov.querySelector('.lib-flow'), pageL = ov.querySelector('.lib-page.l'), pageR = ov.querySelector('.lib-page.r');
    const head = `<div class="tp"><div class="k"><b class="ly ${esc(b.layer || 'research')}">${esc(LAYER_NAME[b.layer] || '研究')}${b.locked ? '・鎖定' : ''}</b>${esc((CAT().zones.find(z => z.id === b.zone) || {}).name || '')}・${esc(b.call)}</div><h1>${esc(b.title)}</h1><div class="s">${esc(b.subtitle || '')}${vol && b.vols.length > 1 ? `<br>${esc(b.kind === 'periodical' ? vol.t : `第 ${+vk + 1} 冊（共 ${b.vols.length} 冊）`)}` : ''}</div><div class="a">${b.resp.map(r => `${esc(r.n)}　${esc(r.r)}`).join('<br>')}</div><div class="p">${esc(b.publisher)}　${esc(b.year)}</div></div>`;
    const intro = `<div>${copyright(b)}</div><div class="cp"><h3>內容簡介</h3><p>${esc(b.abstract || '（無）')}</p><h3>目錄</h3><ol class="toc">${(b.toc || []).map((t, i) => `<li data-ch="${i}">${esc(t)}</li>`).join('') || '<li>（單篇）</li>'}</ol></div>`;
    flow.innerHTML = head + intro + '<div class="ch"><p>翻開中……</p></div>';
    ov.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-open]'); if (a) { e.preventDefault(); LIB.closeBook && LIB.closeBook(); LIB.openBook(a.dataset.open); } });
    let page = 0, colW = 0, spread = 2;
    const layout = () => { const r = pageL.getBoundingClientRect(), cs = getComputedStyle(pageL); spread = getComputedStyle(pageR).display === 'none' ? 1 : 2;
      const innerW = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); const gap = parseFloat(getComputedStyle(flow).columnGap) || 76;
      if (spread === 2) { const totalW = innerW * 2 + parseFloat(cs.paddingRight) + parseFloat(getComputedStyle(pageR).paddingLeft) + 12; flow.style.width = totalW + 'px'; flow.style.columnWidth = innerW + 'px'; colW = innerW + gap; flow.style.columnGap = (totalW - innerW * 2) + 'px'; colW = innerW + (totalW - innerW * 2); }
      else { flow.style.width = innerW + 'px'; flow.style.columnWidth = innerW + 'px'; colW = innerW + gap; }
      pageL.style.overflow = 'visible'; ov.querySelector('.lib-book').style.overflow = 'hidden'; go(page); };
    const pages = () => Math.max(1, Math.round(flow.scrollWidth / colW));
    const go = p => { const n = pages(); page = Math.max(0, Math.min(p, n - 1)); if (spread === 2) page -= page % 2; flow.style.transform = `translateX(${-page * colW}px)`; ov.querySelector('.pg').textContent = `第 ${page + 1}${spread === 2 && page + 2 <= n ? '–' + (page + 2) : ''} 頁／共 ${n} 頁`; };
    UI.flip = d => go(page + d * spread);
    ov.querySelector('.pv').onclick = () => UI.flip(-1); ov.querySelector('.nx').onclick = () => UI.flip(1); ov.querySelector('.lib-fold.l').onclick = () => UI.flip(-1); ov.querySelector('.lib-fold.r').onclick = () => UI.flip(1);
    let tx0 = null; ov.addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true }); ov.addEventListener('touchend', e => { if (tx0 == null) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) UI.flip(dx < 0 ? 1 : -1); tx0 = null; });
    window.addEventListener('resize', layout, { once: true });
    requestAnimationFrame(layout);
    try {
      const data = await loadBook(id); if (!UI.ov || UI.ov !== ov) return;
      const chs = data.chapters; const only = vol && b.vols.length > 1 ? [vol.c] : chs.map((_, i) => i);
      flow.querySelector('.ch').outerHTML = only.map(i => `<div class="ch" data-i="${i}"><h2>${esc(chs[i].title)}</h2>${md2html(chs[i].md)}${(chs[i].images || []).filter(im => !chs[i].md.includes('repo:' + im.src)).map(im => imgTag(im.src, im.cap)).join('')}</div>`).join('') + `<div class="ch"><p style="text-align:center;margin-top:30%;color:#8a7a5c">— 全書完 —<br><span style="font-size:12px">${esc(b.call)}</span></p></div>`;
      flow.querySelectorAll('img').forEach(im => { im.onclick = () => { const z = document.createElement('div'); z.className = 'lib-zoom'; z.innerHTML = `<img src="${im.src}">`; z.onclick = () => z.remove(); document.body.appendChild(z); }; im.onload = () => go(page); });
      flow.querySelectorAll('.toc li').forEach(li => li.onclick = () => { const i = +li.dataset.ch, el = flow.querySelector(`.ch[data-i="${b.vols && b.vols.length > 1 && vol ? vol.c : i}"]`) || flow.querySelector(`.ch[data-i="${i}"]`); if (!el) return; go(Math.floor(el.offsetLeft / colW)); });
      layout(); if (opts.chapter != null) { const el = flow.querySelector(`.ch[data-i="${opts.chapter}"]`); if (el) go(Math.floor(el.offsetLeft / colW)); }
    } catch (e) { flow.querySelector('.ch').innerHTML = `<p>這本書的內文檔讀不到（${esc(e.message)}）。請用 <code>npm run serve</code> 開，或確認 dashboard/library/books/ 有 ${esc(id)}.js。</p>`; }
    if (LIB.onOpen) try { LIB.onOpen(key); } catch (e) {}
  };
  LIB.openShelf = function (faceId) {
    const st = LIB.state, f = st.faces.find(q => q.id === faceId); if (!f) return;
    const z = CAT().zones.find(q => q.id === f.zone) || {};
    const ov = overlay(`<div class="lib-shelf"><h2>${esc(z.name || '')}・書架 ${esc(f.id)}</h2><div class="sub">${esc(z.note || '')}　共 ${f.books.length} 冊，點書背取書翻閱</div><div class="lib-row"></div><div class="lib-card">把游標移到書背上看書目，點一下打開。</div></div>`);
    const row = ov.querySelector('.lib-row'), card = ov.querySelector('.lib-card');
    f.books.forEach(key => { const v = st.byKey.get(key); if (!v) return; const b = v.b, el = document.createElement('div'); el.className = 'lib-sp'; el.tabIndex = 0;
      el.style.background = `linear-gradient(90deg,${shade(hsl2hex(b.spine.color), 0.75)},${hsl2hex(b.spine.color)} 30%,${shade(hsl2hex(b.spine.color), 0.72)})`; el.style.height = Math.round(v.h * 800) + 'px'; el.style.width = Math.max(22, Math.round(v.t * 900)) + 'px';
      el.innerHTML = `${esc(b.title)}${v.label ? ' ' + esc(v.label) : ''}<span class="lb">${esc(b.call.split(' ')[0])}</span>`;
      const info = () => { card.innerHTML = `<b style="font-family:${FONT};font-size:15px;color:#fff">${esc(b.title)}${b.subtitle ? '：' + esc(b.subtitle) : ''}</b>${v.label ? '　' + esc(v.label) : ''}<br>${esc(b.resp.map(r => r.n + '（' + r.r + '）').join('；'))}・${esc(b.publisher)}・${esc(b.year)}・${esc(b.edition)}・${esc(b.isbn.kind === 'ISBN' ? 'ISBN ' + b.isbn.v : b.isbn.v)}<br><span style="color:#c9b48a">${esc((b.abstract || '').slice(0, 120))}</span>`; };
      el.onmouseenter = info; el.onfocus = info; el.onclick = () => LIB.openBook(key); el.onkeydown = e => { if (e.key === 'Enter') LIB.openBook(key); }; row.appendChild(el); });
  };
  LIB.search = function (q0) {
    const ov = overlay(`<div class="lib-search"><div style="font-weight:800;font-size:18px;margin-bottom:8px">館藏查詢（OPAC）</div><input placeholder="書名、作者、主題、索書號、ISBN、Skill 名…" value="${esc(q0 || '')}"><div class="m" style="font-size:12px;color:#6b5c44;margin-top:6px">${CAT().books.length} 種・${(LIB.state.vols || []).length} 冊・${esc(CAT().generated || '')} 編目</div><div class="res"></div></div>`);
    const inp = ov.querySelector('input'), res = ov.querySelector('.res');
    const run = () => { const q = inp.value.trim().toLowerCase(); const list = CAT().books.filter(b => !q || [b.title, b.subtitle, b.call, b.cls, b.clsName, b.publisher, b.isbn.v, b.abstract, ...(b.resp || []).map(r => r.n), ...(b.toc || [])].join(' ').toLowerCase().includes(q)).slice(0, 80);
      res.innerHTML = list.map(b => `<div class="it"><div><b>${esc(b.title)}</b>${b.subtitle ? '：' + esc(b.subtitle.slice(0, 40)) : ''}<div class="m"><b class="ly ${esc(b.layer || 'research')}">${esc(LAYER_NAME[b.layer] || '研究')}</b>${b.skillStatus ? `<b class="ly sk">Skill・${esc(b.skillStatus)}</b>` : ''}${esc(b.call)}・${esc((CAT().zones.find(z => z.id === b.zone) || {}).name || '')}・${esc((b.resp[0] || {}).n || '')}・${esc(b.year)}</div></div>${LIB.onGoto ? `<button class="go" data-id="${b.id}">帶我去</button>` : ''}<button data-open="${b.id}">翻閱</button></div>`).join('') || '<div class="it">館裡沒有。（索典人：寧可說沒有，也不拿二手轉述充數。）</div>';
      res.querySelectorAll('[data-open]').forEach(bt => bt.onclick = () => LIB.openBook(bt.dataset.open)); res.querySelectorAll('[data-id]').forEach(bt => bt.onclick = () => { LIB.closeBook(); LIB.onGoto(bt.dataset.id); }); };
    inp.oninput = run; run(); setTimeout(() => inp.focus(), 30);
  };
  // 找某本書在哪一格（帶路用）
  LIB.locate = function (id) { const st = LIB.state; for (const f of st.faces) if (f.books.some(k => k.split('#')[0] === id)) { const cz = (f.zA + f.zB) / 2; return { face: f, x: f.x + f.nx * 0.65, z: cz }; } return null; };
})();
