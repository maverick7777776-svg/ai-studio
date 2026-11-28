/* 每日寫實升級：5F 創作層（內容創作工作室＋攝影棚角、後製剪輯室、繪畫室、錄音室）
 *
 * 參考的真實做法（2026-11-29 查：企業內容工作室、後製公司、美術教室、錄音室的常見配置）：
 *  - 攝影棚角：綠幕用「無接縫圓弧牆（cyclorama）」，牆與地板交界做圓弧，不留陰影線；綠幕前景與牆距離 ≥ 1.5 m，
 *    避免綠色反光（spill）打到人身上。燈光三點佈光：主光＋補光（大柔光箱，45°）、背光／髮光（上方或後方），
 *    綠幕本身另外用兩支平均打亮。燈架是 C 型燈架（三腳龜座＋延伸臂），腳上壓沙袋。攝影機在三腳架上，前面掛讀稿機。
 *    天花板吊燈管網（pipe grid），上面掛 LED 平板燈。旁邊有器材櫃（電池充電、收納箱）、監看螢幕推車。拍攝中門口亮紅燈。
 *  - 剪輯室：牆面與桌面用中性灰，螢幕後方貼 6500K 的偏光燈條（bias light）減少眼睛疲勞；
 *    剪輯台雙螢幕＋近場監聽喇叭（放在隔振墊上、與耳朵成等邊三角形）。調色室有參考級監看螢幕，客戶沙發在調色師後方，
 *    看到的畫面跟調色師一樣。素材放在 NAS 機櫃與 LTO 磁帶備份。
 *  - 繪畫室：畫架圍著靜物台排成半圓，靜物台上有布幔、陶罐、水果（放在台上與盤上，不落地），上方一盞聚光燈；
 *    每個畫架旁有顏料推車（taboret）與高腳凳。牆邊有畫布直插架、平面圖檔櫃、畫作晾乾架；
 *    用油畫溶劑要有：洗筆水槽、紅色廢溶劑桶（自動閉蓋）、黃色易燃品櫃、滅火器。地上鋪防污帆布。
 *  - 錄音室：控制室與錄音間用雙層玻璃隔開，控制室有混音台、監聽喇叭架、機架設備、製作人沙發；
 *    錄音間有大振膜麥克風＋防噴罩＋譜架＋耳機、鋼琴、音箱、吉他架；牆面吸音板＋擴散板，牆角低頻陷阱。錄音中門口「ON AIR」亮燈。
 * 排程（拍攝、錄音、開放時段）都是依日期算出來的模擬值，同一天重開結果一樣。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null, H = null;
  const Y0 = 0.125, PI = Math.PI;
  const O = () => window.__office;
  const tpMs = () => { const o = O(); return (o && o.WCLK ? o.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 12) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; g.add(o); return o; }
  function grp(g, x, z, ry = 0, y = Y0) { const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }

  let M = null;
  function mats() {
    if (M) return M;
    const weave = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#cdbd9a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const a = hash('dc' + i); x.fillStyle = `rgba(${a < 0.3 ? '180,70,60' : a < 0.55 ? '60,90,160' : a < 0.75 ? '210,170,60' : '90,80,70'},${0.06 + hash('da' + i) * 0.22})`; const r = 1 + hash('dr' + i) * (i % 40 ? 3 : 14); x.beginPath(); x.arc(hash('dx' + i) * w, hash('dy' + i) * h, r, 0, 6.28); x.fill(); }
      x.strokeStyle = 'rgba(90,70,40,.22)'; for (let k = 0; k < w; k += 4) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, h); x.stroke(); } });
    weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(3, 3);
    const felt = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#4a4650'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${hash('f' + i) > 0.5 ? '255,255,255' : '0,0,0'},.06)`; x.fillRect(hash('fx' + i) * w, hash('fy' + i) * h, 2, 2); } });
    const greyCarpet = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#5b5e63'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${hash('g' + i) > 0.5 ? '255,255,255' : '0,0,0'},.07)`; x.fillRect(hash('gx' + i) * w, hash('gy' + i) * h, 2, 1); } x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(1, 1, w - 2, h - 2); });
    greyCarpet.wrapS = greyCarpet.wrapT = T.RepeatWrapping;
    M = {
      black: std({ color: 0x141518, roughness: 0.45 }),
      matte: std({ color: 0x1e1f22, roughness: 0.85 }),
      steel: std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.4 }),
      chrome: std({ color: 0xd9dde2, metalness: 1, roughness: 0.18 }),
      alu: std({ color: 0xb9bec4, metalness: 0.9, roughness: 0.3 }),
      oak: std({ color: 0xb88b5a, roughness: 0.5 }),
      walnut: std({ color: 0x5b3c27, roughness: 0.5 }),
      pine: std({ color: 0xcfa874, roughness: 0.7 }),
      white: std({ color: 0xf2f1ec, roughness: 0.5 }),
      grey: std({ color: 0x7b7f86, roughness: 0.8 }),
      paper: std({ color: 0xf4f0e6, roughness: 0.9 }),
      canvas: std({ color: 0xf3efe4, roughness: 0.95 }),
      chroma: std({ color: 0x2fa84a, roughness: 0.96 }),     // 綠幕漆（霧面，降低反光）
      sand: std({ color: 0x6a5a3e, roughness: 1 }),          // 沙袋
      fabric: std({ color: 0x3f4a5c, roughness: 0.9 }),
      sofa: std({ color: 0x55504c, roughness: 0.92 }),
      red: std({ color: 0xc9322b, roughness: 0.45 }),
      yellow: std({ color: 0xe0b021, roughness: 0.45 }),
      rubber: std({ color: 0x111111, roughness: 0.9 }),
      drop: new T.MeshStandardMaterial({ map: weave, roughness: 1 }),
      felt: new T.MeshStandardMaterial({ map: felt, roughness: 1 }),
      carpet: new T.MeshStandardMaterial({ map: greyCarpet, roughness: 1 }),
      glass: new T.MeshPhysicalMaterial({ color: 0xdfeff2, transparent: true, opacity: 0.18, roughness: 0.04, clearcoat: 1, depthWrite: false }),
      // 燈具的發光面：跟著排程開關（共用材質，調亮度即可）
      soft: new T.MeshStandardMaterial({ color: 0xf6f4ee, emissive: 0xfff4e2, emissiveIntensity: 0.1, roughness: 0.9 }),
      led: new T.MeshStandardMaterial({ color: 0xeeeeea, emissive: 0xf4f6ff, emissiveIntensity: 0.1, roughness: 0.6 }),
      spot: new T.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffe2b0, emissiveIntensity: 0.1, roughness: 0.4 }),
      bias: new T.MeshStandardMaterial({ color: 0x222222, emissive: 0xdfe8ff, emissiveIntensity: 0.0, roughness: 0.6 }),
      tally: new T.MeshStandardMaterial({ color: 0x3a1010, emissive: 0xff2a1a, emissiveIntensity: 0, roughness: 0.4 }),
      onair: new T.MeshStandardMaterial({ color: 0x3a1010, emissive: 0xff3322, emissiveIntensity: 0, roughness: 0.4 }),
    };
    M.drop.userData.keepColor = true;
    return M;
  }

  /* 螢幕畫面：剪輯時間軸／調色波形／混音軟體／素材 */
  let SCR = null;
  function screens() {
    if (SCR) return SCR;
    const mk = draw => { const t = canvasTex(256, 160, draw); const m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.05, roughness: 0.3 }); m.userData.keepColor = true; return m; };
    const timeline = mk((x, w, h) => { x.fillStyle = '#16181d'; x.fillRect(0, 0, w, h); const vg = x.createLinearGradient(70, 8, 186, 72); vg.addColorStop(0, '#6d8fb0'); vg.addColorStop(1, '#c79a6a'); x.fillStyle = vg; x.fillRect(70, 8, 116, 66);
      x.fillStyle = '#2a2e36'; x.fillRect(0, 84, w, h - 84); const cl = ['#3f78c8', '#4fa06a', '#c8843f', '#8a5ac8']; for (let tr = 0; tr < 5; tr++) { let px = 4; while (px < w - 10) { const ww = 14 + hash('tl' + tr + px) * 46; x.fillStyle = tr < 3 ? cl[tr] : '#2f9a8a'; x.fillRect(px, 90 + tr * 13, ww - 2, 10); px += ww + hash('tg' + tr + px) * 10; } }
      x.fillStyle = '#e24a3a'; x.fillRect(132, 84, 2, h - 84); x.fillStyle = '#3a3f48'; x.fillRect(4, 8, 60, 66); x.fillRect(192, 8, 60, 66); });
    const scopes = mk((x, w, h) => { x.fillStyle = '#0c0d10'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const px = hash('w' + i) * 120, base = 120 - (Math.sin(px * 0.06) * 30 + 50); x.fillStyle = ['rgba(255,80,80,.35)', 'rgba(80,255,120,.35)', 'rgba(90,140,255,.35)'][i % 3]; x.fillRect(6 + px, base + (hash('wy' + i) - 0.5) * 30, 1.5, 1.5); }
      x.strokeStyle = '#444'; x.beginPath(); x.arc(196, 70, 48, 0, 6.28); x.stroke(); for (let i = 0; i < 500; i++) { const a = hash('v' + i) * 6.28, r = hash('vr' + i) * 26; x.fillStyle = 'rgba(220,200,140,.45)'; x.fillRect(196 + Math.cos(a) * r * 1.2 + 6, 70 + Math.sin(a) * r * 0.8 - 4, 1.5, 1.5); }
      x.fillStyle = '#23262c'; x.fillRect(0, 130, w, 30); [40, 128, 216].forEach(cx => { x.strokeStyle = '#6a6f78'; x.beginPath(); x.arc(cx, 145, 11, 0, 6.28); x.stroke(); }); });
    const daw = mk((x, w, h) => { x.fillStyle = '#1d1f24'; x.fillRect(0, 0, w, h); for (let tr = 0; tr < 8; tr++) { x.fillStyle = tr % 2 ? '#23262c' : '#262a31'; x.fillRect(0, 10 + tr * 14, w, 14); x.fillStyle = ['#d26a5a', '#d2a65a', '#6ab0d2', '#8ad26a', '#b06ad2', '#d26aa6', '#6ad2b8', '#d2d26a'][tr]; let px = 40; while (px < w - 20) { const ww = 20 + hash('d' + tr + px) * 60; x.globalAlpha = 0.55; x.fillRect(px, 12 + tr * 14, ww, 10); x.globalAlpha = 1; for (let k = 0; k < ww; k += 2) x.fillRect(px + k, 17 + tr * 14 - hash('dw' + tr + px + k) * 4, 1, hash('dw' + tr + px + k) * 8); px += ww + 6; } }
      x.fillStyle = '#e8e8e8'; x.fillRect(150, 8, 1.5, 116); x.fillStyle = '#2b2f37'; x.fillRect(0, 126, w, 34); for (let i = 0; i < 16; i++) { x.fillStyle = '#5a606a'; x.fillRect(6 + i * 15.5, 130, 10, 26); x.fillStyle = '#3ad67a'; x.fillRect(8 + i * 15.5, 150 - hash('m' + i) * 18, 6, 4); } });
    const reference = mk((x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0b37a'); g.addColorStop(0.55, '#7a8fb0'); g.addColorStop(1, '#2b3a4f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(30,30,40,.85)'; x.beginPath(); x.moveTo(0, h); x.lineTo(60, 92); x.lineTo(120, 110); x.lineTo(190, 80); x.lineTo(w, 104); x.lineTo(w, h); x.fill(); x.fillStyle = '#fff2c8'; x.beginPath(); x.arc(176, 52, 14, 0, 6.28); x.fill(); });
    const bins = mk((x, w, h) => { x.fillStyle = '#1a1c21'; x.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const hue = (i * 47 + j * 83) % 360; x.fillStyle = `hsl(${hue},35%,45%)`; x.fillRect(8 + i * 62, 10 + j * 48, 56, 32); x.fillStyle = '#9aa0aa'; x.fillRect(8 + i * 62, 45 + j * 48, 40, 4); } });
    SCR = { timeline, scopes, daw, reference, bins };
    return SCR;
  }

  /* ---------- 共用器材 ---------- */
  function taskChair(g, x, z, ry) {
    const m = mats(), c = grp(g, x, z, ry);
    for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5, leg = box(c, 0.03, 0.03, 0.3, m.steel, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14, false); leg.rotation.y = a; cyl(c, 0.025, 0.025, 0.04, m.black, Math.sin(a) * 0.28, 0.025, Math.cos(a) * 0.28, 8).castShadow = false; }
    cyl(c, 0.025, 0.025, 0.32, m.steel, 0, 0.24, 0, 8); box(c, 0.48, 0.07, 0.46, m.matte, 0, 0.45, 0); const bk = box(c, 0.46, 0.52, 0.04, m.matte, 0, 0.8, -0.23); bk.rotation.x = -0.1;
    [-1, 1].forEach(s => box(c, 0.04, 0.03, 0.26, m.steel, s * 0.26, 0.64, -0.02, false));
    return c;
  }
  function stool(g, x, z, h = 0.68) {
    const m = mats(), c = grp(g, x, z); cyl(c, 0.17, 0.17, 0.05, m.walnut, 0, h, 0, 16);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, l = cyl(c, 0.014, 0.014, h, m.steel, Math.cos(a) * 0.14, h / 2, Math.sin(a) * 0.14, 6); l.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); l.castShadow = false; }
    const ring = new T.Mesh(new T.TorusGeometry(0.15, 0.008, 6, 20), m.steel); ring.rotation.x = PI / 2; ring.position.y = h * 0.35; c.add(ring);
  }
  /* C 型燈架：三腳龜座（三支不同高度的腳）＋立柱＋延伸臂；腳上壓沙袋 */
  function cStand(g, x, z, h, ry = 0) {
    const m = mats(), c = grp(g, x, z, ry);
    [0, 1, 2].forEach(k => { const a = k * 2 * PI / 3; const l = box(c, 0.5 - k * 0.06, 0.025, 0.025, m.chrome, Math.cos(a) * 0.22, 0.03 + k * 0.05, Math.sin(a) * 0.22, false); l.rotation.y = -a; });
    cyl(c, 0.016, 0.02, h, m.chrome, 0, h / 2, 0, 8);
    const sb = box(c, 0.32, 0.07, 0.16, m.sand, 0.22, 0.07, 0, false); sb.rotation.z = 0.1;   // 沙袋
    return c;
  }
  /* 柔光箱：黑色布罩（四角錐台）＋白色柔光布（排程拍攝時發光） */
  function softbox(g, x, y, z, ry, tilt, w = 0.9, hh = 0.65) {
    const m = mats(), s = grp(g, x, z, ry, y); s.rotation.x = tilt;
    const shroud = new T.Mesh(new T.CylinderGeometry(Math.hypot(w, hh) / 2 * 0.98, 0.14, 0.45, 4, 1, true), std({ color: 0x18181a, roughness: 0.95, side: T.DoubleSide }));
    shroud.rotation.set(PI / 2, 0, PI / 4); shroud.scale.set(w / hh * 0.75 + 0.25, 1, 1); shroud.position.z = -0.22; shroud.castShadow = true; s.add(shroud);
    plane(s, w * 0.92, hh * 0.92, m.soft, 0, 0, 0.005);
    box(s, 0.2, 0.2, 0.25, m.black, 0, 0, -0.55);   // 燈頭
    return s;
  }
  function lightOnStand(g, x, z, h, aimX, aimZ, y0) {
    cStand(g, x, z, h);
    const ry = Math.atan2(aimX - x, aimZ - z);
    softbox(g, x, Y0 + h + 0.12, z, ry, Math.atan2((y0 || 1.4) - (h + 0.12), Math.hypot(aimX - x, aimZ - z)) * -1);
  }
  /* 近場監聽喇叭：放在隔振墊上 */
  function monitorSpk(g, x, y, z, ry, s = 1) {
    const m = mats(), sp = grp(g, x, z, ry, y);
    box(sp, 0.12 * s, 0.03, 0.15 * s, m.felt, 0, 0.015, 0, false);
    box(sp, 0.17 * s, 0.27 * s, 0.2 * s, m.black, 0, 0.03 + 0.135 * s, 0);
    cyl(sp, 0.06 * s, 0.06 * s, 0.01, m.grey, 0, 0.03 + 0.09 * s, 0.101 * s, 16).rotation.x = PI / 2;
    cyl(sp, 0.022 * s, 0.022 * s, 0.01, m.alu, 0, 0.03 + 0.21 * s, 0.101 * s, 12).rotation.x = PI / 2;
  }

  /* ========== 內容創作工作室：西側攝影棚角（cyclorama）＋東側座位 ========== */
  const SHOOTS = [];
  function buildStudio(r, g) {
    const m = mats(), { x0, z0 } = r, S = screens();
    // 攝影棚角（x0 ~ x0+4.4）：淺色木地板上鋪深灰止滑地墊，與東邊座位分開
    const cx = x0 + 2.3, back = -9.72;
    box(g, 4.5, 0.012, 7.6, std({ color: 0x2e3034, roughness: 0.95 }), cx, 0.122, -5.95, false).userData.keep = true;
    // 綠幕圓弧牆：牆面＋弧形轉角＋地面，一體不留縫
    box(g, 4.2, 2.9, 0.06, m.chroma, cx, Y0 + 1.75, back, false);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * PI / 2, rr = 0.3; const seg = box(g, 4.2, 0.03, rr * PI / 2 / 6 + 0.01, m.chroma, cx, Y0 + rr - Math.cos(a) * rr + 0.01, back + rr - Math.sin(a) * rr + 0.03, false); seg.rotation.x = -(PI / 2 - a); }
    box(g, 4.2, 0.02, 2.6, m.chroma, cx, Y0 + 0.012, back + 0.3 + 1.3, false);
    box(g, 4.4, 0.08, 0.08, m.steel, cx, Y0 + 3.22, back + 0.02);   // 上緣夾軌
    // 吊燈管網：兩支橫管＋三支縱管，掛 LED 平板燈（拍攝時開）
    [back + 0.9, back + 2.6].forEach(z => cyl(g, 0.025, 0.025, 4.4, m.alu, cx, 3.05, z, 8).rotation.z = PI / 2);
    [-1.8, 0, 1.8].forEach(dx => cyl(g, 0.025, 0.025, 1.9, m.alu, cx + dx, 3.07, back + 1.75, 8).rotation.x = PI / 2);
    [-1.2, 1.2].forEach(dx => { const p = grp(g, cx + dx, back + 0.9, 0, 2.9); p.rotation.x = 0.6; box(p, 0.6, 0.06, 0.3, m.black, 0, 0, 0); plane(p, 0.56, 0.26, m.led, 0, -0.031, 0).rotation.x = PI / 2; });
    { const p = grp(g, cx, back + 2.6, 0, 2.85); p.rotation.x = -0.9; box(p, 0.7, 0.06, 0.35, m.black, 0, 0, 0); plane(p, 0.66, 0.31, m.led, 0, -0.031, 0).rotation.x = PI / 2; }   // 髮光
    // 主光、補光：大柔光箱 45° 夾住主持人位置；背後兩支打綠幕
    const talentZ = back + 1.9;
    lightOnStand(g, cx - 1.7, talentZ + 1.6, 1.75, cx, talentZ, 1.5);
    lightOnStand(g, cx + 1.7, talentZ + 1.6, 1.6, cx, talentZ, 1.5);
    [-1, 1].forEach(s => { cStand(g, cx + s * 1.95, back + 0.6, 1.2); const l = grp(g, cx + s * 1.95, back + 0.6, s * -0.9 + PI, Y0 + 1.35); box(l, 0.3, 0.2, 0.12, m.black, 0, 0, 0); plane(l, 0.27, 0.17, m.led, 0, 0, -0.061, PI); });
    // 主持人位置：膠帶十字標記＋高腳凳
    [0, PI / 2].forEach(a => { const t = box(g, 0.3, 0.004, 0.04, std({ color: 0xf2d23a, roughness: 0.6 }), cx, Y0 + 0.03, talentZ, false); t.rotation.y = a; });
    stool(g, cx, talentZ - 0.35, 0.72);
    // 攝影機：三腳架＋油壓雲台＋機身＋讀稿機（玻璃斜 45°）＋紅色 tally 燈
    const camZ = talentZ + 3.0, cam = grp(g, cx, camZ, PI);
    [0, 1, 2].forEach(k => { const a = k * 2 * PI / 3 + PI / 6; const l = cyl(cam, 0.016, 0.012, 1.35, m.black, Math.sin(a) * 0.22, 0.64, Math.cos(a) * 0.22, 6); l.rotation.set(Math.cos(a) * 0.33, 0, -Math.sin(a) * 0.33); });
    cyl(cam, 0.05, 0.06, 0.1, m.black, 0, 1.32, 0, 12); box(cam, 0.16, 0.18, 0.32, m.black, 0, 1.46, 0.02); cyl(cam, 0.05, 0.055, 0.2, m.matte, 0, 1.47, 0.27, 16).rotation.x = PI / 2;
    const pan = box(cam, 0.02, 0.02, 0.5, m.black, 0.08, 1.33, -0.35, false); pan.rotation.x = -0.25;
    box(cam, 0.4, 0.3, 0.02, m.black, 0, 1.47, 0.42); const tg = plane(cam, 0.36, 0.36, m.glass, 0, 1.5, 0.52); tg.rotation.x = -PI / 4; tg.userData.keep = true;
    box(cam, 0.03, 0.02, 0.01, m.tally, 0, 1.57, 0.18, false);
    box(cam, 0.14, 0.1, 0.02, S.reference, -0.15, 1.6, -0.12, false);   // 機上小監看
    // 監看推車：大螢幕＋推車（導演看構圖）
    { const c = grp(g, cx + 1.55, camZ + 0.2, PI - 0.5); box(c, 0.6, 0.04, 0.45, m.steel, 0, 0.75, 0); box(c, 0.6, 0.04, 0.45, m.steel, 0, 0.3, 0); [-1, 1].forEach(a => [-1, 1].forEach(b => { cyl(c, 0.015, 0.015, 0.75, m.chrome, a * 0.27, 0.4, b * 0.2, 6); cyl(c, 0.035, 0.035, 0.04, m.rubber, a * 0.27, 0.03, b * 0.2, 8); }));
      box(c, 0.66, 0.4, 0.04, m.black, 0, 1.0, -0.1); plane(c, 0.62, 0.36, S.reference, 0, 1.0, -0.078); box(c, 0.3, 0.12, 0.25, m.black, 0, 0.38, 0); }
    // 收音：吊桿麥克風架（boom）伸到主持人頭上方
    { const c = cStand(g, cx - 1.2, talentZ + 0.4, 1.9); const arm = box(c, 0.02, 0.02, 1.5, m.alu, 0.4, 1.95, -0.25, false); arm.rotation.set(0.1, -0.9, 0); box(c, 0.05, 0.05, 0.22, m.matte, 0.95, 1.85, -0.75, false).rotation.y = -0.9; }
    // 器材櫃（靠走廊）：開放層架＋器材硬殼箱＋電池充電座（亮綠燈）
    { const sx = x0 + 0.35, sz = -2.4, c = grp(g, sx, sz, PI / 2); box(c, 1.6, 0.03, 0.5, m.steel, 0, 0.05, 0); [0.55, 1.05, 1.55, 2.05].forEach(y => box(c, 1.6, 0.03, 0.5, m.steel, 0, y, 0)); [-0.79, 0.79].forEach(a => [-0.24, 0.24].forEach(b => box(c, 0.03, 2.1, 0.03, m.steel, a, 1.05, b, false)));
      [[-0.4, 0.2, 0.62, 0.34], [0.35, 0.2, 0.62, 0.3], [-0.45, 0.7, 0.5, 0.28], [0.3, 0.68, 0.6, 0.24], [-0.4, 1.2, 0.55, 0.26]].forEach(([px, py, w, hh]) => { box(c, w, hh, 0.42, m.matte, px, py + hh / 2, 0); box(c, 0.12, 0.025, 0.03, m.yellow, px, py + hh * 0.7, 0.215, false); });
      box(c, 0.7, 0.06, 0.25, m.black, 0.3, 1.6, 0.05); for (let i = 0; i < 4; i++) { box(c, 0.1, 0.12, 0.07, m.black, 0.05 + i * 0.16, 1.69, 0.05, false); box(c, 0.02, 0.012, 0.01, std({ color: 0x103010, emissive: 0x3ad67a, emissiveIntensity: 1.2 }), 0.05 + i * 0.16, 1.66, 0.09, false); }
      [[-0.5, 2.07], [0.1, 2.07]].forEach(([px, py]) => box(c, 0.45, 0.25, 0.35, m.matte, px, py + 0.125, 0)); }
    // 備用燈架靠牆收著、一捲背景紙（白）
    [0, 1].forEach(i => { const l = cyl(g, 0.018, 0.018, 1.7, m.chrome, x0 + 2.0 + i * 0.12, Y0 + 0.85, -2.25, 6); l.rotation.z = 0.08; });
    cyl(g, 0.07, 0.07, 2.7, m.white, x0 + 3.4, Y0 + 0.08, -2.25, 16).rotation.z = PI / 2;
    // 拍攝排程板（門口側）
    const sign = canvasTex(256, 192, null); const sm = new T.MeshStandardMaterial({ map: sign, roughness: 0.6 }); sm.userData.keepColor = true;
    box(g, 0.9, 0.68, 0.03, m.black, x0 + 4.6, Y0 + 1.5, -1.98); plane(g, 0.84, 0.62, sm, x0 + 4.6, Y0 + 1.5, -2.0, PI);
    const st = { sign, room: r.id }; SHOOTS.push(st); drawShoot(st, shootAt(tpMs()));
    // 東側座位區：活動白板、分鏡牆、印表機、兩盆植栽
    { const c = grp(g, x0 + 5.4, -9.3, 0); box(c, 3.2, 1.2, 0.03, std({ color: 0xe8e4da, roughness: 0.9 }), 0, 1.75, 0); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const card = box(c, 0.42, 0.3, 0.005, std({ color: [0xfdf6e3, 0xf4d6c6, 0xd9e6f4][(i + j) % 3], roughness: 0.85 }), -1.3 + i * 0.52, 2.05 - j * 0.48, 0.018, false); card.rotation.z = (hash('sb' + i + j) - 0.5) * 0.06; } }
    // 東側走廊邊：矮櫃＋彩色印表機（印分鏡與海報打樣）＋樣品收納箱
    { const c = grp(g, r.x1 - 2.2, -2.3, PI); box(c, 2.4, 0.75, 0.5, m.white, 0, 0.375, 0); for (let i = 0; i < 4; i++) box(c, 0.55, 0.02, 0.01, m.steel, -0.9 + i * 0.6, 0.6, 0.255, false);
      box(c, 0.6, 0.35, 0.5, std({ color: 0xe6e6e2, roughness: 0.5 }), -0.6, 0.93, 0); box(c, 0.5, 0.04, 0.3, m.black, -0.6, 1.12, 0.05, false); box(c, 0.4, 0.02, 0.3, m.paper, -0.6, 0.78, 0.33, false);
      [[0.3, 0.32], [0.75, 0.28]].forEach(([px, hh]) => box(c, 0.4, hh, 0.35, std({ color: 0x9aa5b0, roughness: 0.6 }), px, 0.75 + hh / 2, 0)); }
    H.makePlant(g, r.x1 - 0.6, -9.3, 1.0); H.makePlant(g, x0 + 4.8, -2.4, 0.8);
    return true;
  }
  /* 拍攝排程（模擬）：平日上午一段、下午一段；週六只有上午；日休 */
  function shootAt(ms) {
    const d = new Date(ms), dow = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60, day = Math.floor(ms / 864e5);
    const titles = ['產品開箱短片', '週報口播', '教學影片第 3 集', '訪談：新進同仁', '活動預告', '工作室日常 Vlog', '手作流程縮時'];
    const t = k => titles[Math.floor(hash('st' + day + k) * titles.length)];
    const list = dow === 0 ? [] : dow === 6 ? [{ a: 10, b: 12, t: t(0) }] : [{ a: 10, b: 12, t: t(0) }, { a: 14, b: 16.5, t: t(1) }];
    const cur = list.find(s => h >= s.a && h < s.b), prep = list.find(s => h >= s.a - 0.5 && h < s.a);
    return { list, cur, prep, dow };
  }
  const fmt = h => String(Math.floor(h + 1e-6)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60) % 60).padStart(2, '0');
  function drawShoot(st, S) {
    const c = st.sign.userData.c, x = c.getContext('2d'), w = c.width, h = c.height;
    x.fillStyle = '#f5f3ee'; x.fillRect(0, 0, w, h); x.fillStyle = S.cur ? '#c9322b' : '#2b2e33'; x.fillRect(0, 0, w, 40);
    x.fillStyle = '#fff'; font(x, 20); x.fillText(S.cur ? '● 拍攝中 請勿進入' : '攝影棚 今日排程', 12, 27);
    x.fillStyle = '#222'; font(x, 16, 600); if (!S.list.length) x.fillText('今日休棚', 12, 74);
    S.list.forEach((s, i) => { x.fillStyle = s === S.cur ? '#c9322b' : '#333'; x.fillText(fmt(s.a) + '–' + fmt(s.b), 12, 72 + i * 40); font(x, 15, 500); x.fillText(s.t, 12, 90 + i * 40); font(x, 16, 600); });
    x.fillStyle = '#888'; font(x, 11, 500); x.fillText('排程為模擬', 12, h - 10); st.sign.needsUpdate = true;
  }

  /* ========== 後製剪輯室 ========== */
  const EDIT = { bays: [] };
  function editBay(g, x, z, ry, scrA, scrB) {
    const m = mats(), d = grp(g, x, z, ry);
    box(d, 1.7, 0.035, 0.8, std({ color: 0x3b3d42, roughness: 0.55 }), 0, 0.73, 0); [-1, 1].forEach(s => box(d, 0.05, 0.71, 0.7, m.steel, s * 0.8, 0.36, 0, false));
    [-0.33, 0.33].forEach((o, i) => { const mon = grp(d, o, -0.24, -o * 0.55, 1.08); box(mon, 0.62, 0.37, 0.025, m.black, 0, 0, 0, false); plane(mon, 0.59, 0.34, i ? scrB : scrA, 0, 0, 0.0135); plane(mon, 0.66, 0.42, m.bias, 0, 0, -0.016, PI); cyl(mon, 0.015, 0.015, 0.3, m.steel, 0, -0.3, -0.02, 6); });
    [-0.72, 0.72].forEach(o => monitorSpk(d, o, 0.75, -0.2, -o * 0.4));
    box(d, 0.44, 0.015, 0.14, m.black, -0.05, 0.755, 0.15, false); box(d, 0.3, 0.025, 0.2, std({ color: 0x2b2e33, roughness: 0.4 }), 0.35, 0.76, 0.14, false);   // 鍵盤＋剪輯專用鍵盤／滾輪
    cyl(d, 0.04, 0.04, 0.02, m.alu, 0.36, 0.785, 0.14, 16);
    box(d, 0.2, 0.42, 0.42, m.black, 0.6, 0.33, -0.1, false);   // 主機
    taskChair(d, 0, 0.6, PI);
    return d;
  }
  function buildEdit(r, g) {
    const m = mats(), { x0, x1 } = r, S = screens();
    const cp = box(g, r.w - 0.3, 0.012, r.d - 0.3, m.carpet, r.cx, 0.122, r.cz, false); m.carpet.map.repeat.set((r.w - 0.3) / 1.2, (r.d - 0.3) / 1.2); cp.userData.keep = true;
    // 中性灰牆板（窗側）＋吸音板
    box(g, r.w - 0.6, 2.6, 0.04, std({ color: 0x6c6f74, roughness: 0.95 }), r.cx, Y0 + 1.4, -9.72, false);
    [x0 + 1.4, x0 + 3.9, x1 - 3.9, x1 - 1.4].forEach(x => box(g, 1.1, 0.7, 0.07, m.felt, x, Y0 + 2.2, -9.66, false));
    // 四個剪輯台：窗側一字排開，人面向窗（背對走廊）
    [x0 + 1.4, x0 + 3.9, x1 - 3.9, x1 - 1.4].forEach((x, i) => EDIT.bays.push(editBay(g, x, -8.8, 0, i % 2 ? S.bins : S.timeline, S.timeline)));
    // 調色台在中央（染幀師的座位由主程式擺），旁邊一台參考級監看（55 吋）＋調色控制盤；後方客戶沙發
    const cc = r.cx, cz0 = -6.7;
    { const c = grp(g, cc + 1.55, cz0 + 0.55, -0.55); box(c, 0.5, 0.04, 0.4, m.steel, 0, 0.55, 0); cyl(c, 0.03, 0.03, 0.55, m.steel, 0, 0.27, 0, 8); box(c, 0.6, 0.03, 0.5, m.steel, 0, 0.02, 0, false);
      box(c, 1.25, 0.72, 0.05, m.black, 0, 1.12, 0); plane(c, 1.2, 0.67, S.reference, 0, 1.12, 0.026); box(c, 0.28, 0.05, 0.02, m.alu, 0, 0.74, 0.03, false); }
    { const c = grp(g, cc - 1.25, cz0 + 0.5, 0.35); box(c, 0.7, 0.62, 0.45, m.black, 0, 0.31, 0); box(c, 0.66, 0.06, 0.4, std({ color: 0x2b2e33, roughness: 0.5 }), 0, 0.65, 0);   // 調色盤：三顆軌跡球＋三個環
      [-0.21, 0, 0.21].forEach(o => { const b = new T.Mesh(new T.SphereGeometry(0.045, 16, 10), std({ color: 0x0e0e10, roughness: 0.15, metalness: 0.2 })); b.position.set(o, 0.69, 0.04); c.add(b); const ring = new T.Mesh(new T.TorusGeometry(0.075, 0.012, 8, 24), m.alu); ring.rotation.x = -PI / 2; ring.position.set(o, 0.69, 0.04); c.add(ring); });
      for (let i = 0; i < 8; i++) box(c, 0.04, 0.012, 0.04, m.alu, -0.28 + i * 0.08, 0.685, -0.12, false); }
    { const c = grp(g, cc, cz0 - 2.0, 0); box(c, 2.0, 0.42, 0.85, m.sofa, 0, 0.25, 0); box(c, 2.0, 0.45, 0.2, m.sofa, 0, 0.6, -0.33); [-1, 1].forEach(s => box(c, 0.18, 0.6, 0.85, m.sofa, s * 1.0, 0.32, 0)); box(c, 0.9, 0.4, 0.5, m.walnut, 0, 0.2, 0.85); }
    // 第二排：助理剪輯兩席（西）、素材進帶／品管兩席（東），面向窗、背對走廊
    [x0 + 1.4, x0 + 3.9, x1 - 3.9, x1 - 1.4].forEach((x, i) => EDIT.bays.push(editBay(g, x, -5.4, 0, i < 2 ? S.timeline : S.scopes, S.bins)));
    // NAS 儲存機櫃＋LTO 磁帶備份（走廊側東角）
    { const c = grp(g, x1 - 0.5, -3.2, -PI / 2); box(c, 0.65, 1.9, 0.9, m.black, 0, 0.95, 0); for (let i = 0; i < 10; i++) { box(c, 0.58, 0.12, 0.02, std({ color: 0x24262b, roughness: 0.5 }), 0, 0.3 + i * 0.15, 0.455, false); for (let k = 0; k < 6; k++) box(c, 0.012, 0.012, 0.01, std({ color: 0x0a2010, emissive: 0x3ad67a, emissiveIntensity: 1.1 }), -0.24 + k * 0.05, 0.3 + i * 0.15, 0.468, false); } }
    { const c = grp(g, x1 - 2.0, -2.3, PI); box(c, 1.6, 1.3, 0.35, m.walnut, 0, 0.65, 0); for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 22; i++) box(c, 0.05, 0.3, 0.25, std({ color: [0x2b4a7a, 0x1a1a1a, 0x6a6f78][i % 3], roughness: 0.5 }), -0.72 + i * 0.066, 0.24 + lv * 0.4, 0.03, false); }
    // 走廊側西邊：素材審片電視（推車）＋白板
    { const c = grp(g, x0 + 1.3, -2.6, PI); box(c, 1.45, 0.83, 0.05, m.black, 0, 1.35, 0); plane(c, 1.4, 0.78, S.reference, 0, 1.35, 0.026); cyl(c, 0.03, 0.03, 1.0, m.steel, 0, 0.55, -0.05, 8); box(c, 0.8, 0.04, 0.5, m.steel, 0, 0.06, -0.05); }
    H.makePlant(g, x0 + 2.6, -2.4, 0.85);
    return true;
  }

  /* ========== 繪畫室 ========== */
  let PAINT = null;
  function easel(g, x, z, ry, k) {
    const m = mats(), e = grp(g, x, z, ry);
    [-0.32, 0.32].forEach(o => box(e, 0.05, 1.85, 0.05, m.pine, o, 0.92, 0)); box(e, 0.05, 2.1, 0.05, m.pine, 0, 1.05, -0.02);
    box(e, 0.8, 0.06, 0.5, m.pine, 0, 0.08, -0.1); box(e, 0.75, 0.05, 0.12, m.pine, 0, 0.72, 0.05); box(e, 0.4, 0.05, 0.08, m.pine, 0, 1.64, 0.02);   // H 型畫架：底座、畫布托、上夾
    const cw = 0.55 + hash('cw' + k) * 0.2, ch = 0.7 + hash('ch' + k) * 0.25;
    box(e, cw, ch, 0.03, m.canvas, 0, 0.75 + ch / 2, 0.06);
    const PM = mats().paintings || (mats().paintings = []); const vk = k % 3; if (!PM[vk]) { const kk = vk;
    const pt = canvasTex(128, 160, (x, w, h) => { x.fillStyle = '#efe9dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9b89a'; x.fillRect(0, h * 0.62, w, h * 0.38);
      x.fillStyle = '#8a6a4a'; x.beginPath(); x.ellipse(w * 0.5, h * 0.6, w * 0.22, h * 0.18, 0, 0, 6.28); x.fill(); x.fillStyle = '#d58a3a'; x.beginPath(); x.arc(w * 0.28, h * 0.68, 12, 0, 6.28); x.fill(); x.fillStyle = '#b8443a'; x.beginPath(); x.arc(w * 0.72, h * 0.7, 10, 0, 6.28); x.fill();
      const prog = 0.3 + hash('pp' + kk) * 0.7; x.fillStyle = 'rgba(239,233,220,1)'; x.fillRect(0, 0, w, h * (1 - prog) * 0.6); x.strokeStyle = 'rgba(60,50,40,.5)'; x.strokeRect(w * 0.25, h * 0.4, w * 0.5, h * 0.4); });
    PM[vk] = new T.MeshStandardMaterial({ map: pt, roughness: 0.9 }); PM[vk].userData.keepColor = true; }   // 效能：七幅畫共用三種畫面（三個材質），少四個 draw call
    const pm = PM[vk];
    plane(e, cw - 0.02, ch - 0.02, pm, 0, 0.75 + ch / 2, 0.077);
    // 顏料推車（taboret）：三層、頂層調色盤與顏料管、筆筒
    const tb = grp(g, x + Math.cos(ry) * 0.75, z - Math.sin(ry) * 0.75, ry, Y0);
    [0.15, 0.45, 0.78].forEach(y => box(tb, 0.45, 0.025, 0.36, m.steel, 0, y, 0)); [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(tb, 0.012, 0.012, 0.78, m.steel, a * 0.21, 0.4, b * 0.16, 6)));
    box(tb, 0.34, 0.01, 0.26, std({ color: 0xd8c4a0, roughness: 0.6 }), 0, 0.8, 0, false);
    for (let i = 0; i < 6; i++) { const t = cyl(tb, 0.012, 0.012, 0.1, std({ color: [0xc9322b, 0xe0b021, 0x2b5aa0, 0xf2f1ec, 0x3a8a4a, 0x6a3a2a][i], roughness: 0.4 }), -0.14 + i * 0.055, 0.81, 0.08, 6); t.rotation.x = PI / 2; t.castShadow = false; }
    cyl(tb, 0.045, 0.04, 0.12, m.white, 0.12, 0.85, -0.07, 10); for (let i = 0; i < 5; i++) { const b = cyl(tb, 0.004, 0.004, 0.28, m.pine, 0.12 + (i - 2) * 0.012, 0.98, -0.07 + (i % 2) * 0.01, 4); b.rotation.z = (i - 2) * 0.08; b.castShadow = false; }
    stool(g, x - Math.sin(ry) * 0.55, z - Math.cos(ry) * 0.55, 0.62);
  }
  function buildPaint(r, g) {
    const m = mats(), { x0, x1 } = r;
    // 防污帆布：畫架區鋪整塊
    const dc = box(g, 9.6, 0.01, 5.6, m.drop, -9.6, 0.123, 6.6, false); dc.userData.keep = true;
    // 靜物台：低台＋布幔＋陶罐、水果放在盤子上（不落地）＋上方聚光燈
    const sx = -9.6, sz = 6.4;
    box(g, 1.2, 0.5, 1.0, m.white, sx, Y0 + 0.25, sz); const cloth = box(g, 1.3, 0.02, 1.1, std({ color: 0x7a2f35, roughness: 0.95 }), sx, Y0 + 0.51, sz, false); cloth.rotation.z = 0.02;
    box(g, 1.25, 0.9, 0.02, std({ color: 0x7a2f35, roughness: 0.95 }), sx, Y0 + 0.9, sz - 0.55, false).rotation.x = -0.12;
    cyl(g, 0.12, 0.09, 0.32, std({ color: 0xb86a3a, roughness: 0.5 }), sx - 0.3, Y0 + 0.68, sz - 0.1, 14); cyl(g, 0.05, 0.12, 0.08, std({ color: 0xb86a3a, roughness: 0.5 }), sx - 0.3, Y0 + 0.88, sz - 0.1, 14);
    cyl(g, 0.2, 0.16, 0.05, std({ color: 0xf2efe6, roughness: 0.3 }), sx + 0.25, Y0 + 0.545, sz + 0.1, 20);
    [[0.18, 0.06, 0xd58a3a], [0.3, 0.12, 0xb8443a], [0.26, 0.0, 0xd8c040]].forEach(([dx, dz, c]) => { const f = new T.Mesh(new T.SphereGeometry(0.055, 14, 10), std({ color: c, roughness: 0.45 })); f.position.set(sx + dx, Y0 + 0.62, sz + dz + 0.08); f.castShadow = true; g.add(f); });
    cyl(g, 0.06, 0.06, 0.22, std({ color: 0x2a4a3a, roughness: 0.15, metalness: 0.1 }), sx + 0.05, Y0 + 0.63, sz - 0.25, 12);
    cStand(g, sx - 1.0, sz - 1.1, 2.1); { const sp = grp(g, sx - 1.0, sz - 1.1, 0.7, Y0 + 2.2); sp.rotation.x = 0.7; cyl(sp, 0.09, 0.13, 0.28, m.black, 0, 0, 0, 14).rotation.x = PI / 2; cyl(sp, 0.12, 0.12, 0.005, m.spot, 0, 0, 0.142, 14).rotation.x = PI / 2; }
    // 畫架：圍著靜物台半圓排開，面向靜物
    // 半圓開口朝窗側：畫架在靜物台的北、東、西三邊
    for (let i = 0; i < 7; i++) { const a = PI * (1.1 + i * 0.8 / 6); const ex = sx + Math.cos(a) * 2.8, ez = sz + Math.sin(a) * 2.4; const ry = Math.atan2(sx - ex, sz - ez); easel(g, ex, ez, ry, i); }
    // 走廊側牆：畫布直插架、平面圖檔櫃、顏料層架（門口 cx±1.3 留空）
    { const c = grp(g, x0 + 1.4, 2.25, 0); box(c, 2.2, 0.05, 0.6, m.pine, 0, 0.05, 0); for (let i = 0; i < 9; i++) box(c, 0.03, 1.5, 0.6, m.pine, -1.05 + i * 0.26, 0.78, 0, false); box(c, 2.2, 0.05, 0.6, m.pine, 0, 1.53, 0);
      for (let i = 0; i < 8; i++) { const h = 0.6 + hash('cv' + i) * 0.75, w = 0.4 + hash('cvw' + i) * 0.15; const cvs = box(c, 0.025, h, Math.min(0.56, w), m.canvas, -0.92 + i * 0.26 + 0.05, 0.08 + h / 2, 0.02, false); cvs.rotation.z = (hash('ct' + i) - 0.5) * 0.08; } }
    { const c = grp(g, x0 + 3.6, 2.3, 0); box(c, 1.3, 0.85, 0.95, std({ color: 0x8c9196, metalness: 0.4, roughness: 0.45 }), 0, 0.43, 0.2); for (let i = 0; i < 5; i++) { box(c, 1.22, 0.012, 0.01, m.steel, 0, 0.14 + i * 0.16, 0.68, false); box(c, 0.22, 0.03, 0.02, m.alu, 0, 0.2 + i * 0.16, 0.69, false); } box(c, 1.35, 0.03, 1.0, m.oak, 0, 0.87, 0.2); }
    { const c = grp(g, x0 + 5.6, 2.15, 0); box(c, 1.5, 2.0, 0.4, m.white, 0, 1.0, 0); for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 9; i++) { const h = 0.12 + hash('jar' + lv + i) * 0.14; cyl(c, 0.055, 0.055, h, std({ color: [0xc9322b, 0xe0b021, 0x2b5aa0, 0x3a8a4a, 0x6a3a2a, 0xf2f1ec, 0x8a4ab0][(lv * 3 + i) % 7], roughness: 0.5 }), -0.64 + i * 0.16, 0.2 + lv * 0.46 + h / 2, 0.22, 10).castShadow = false; } }
    // 門東側：洗筆水槽（不鏽鋼深槽）＋紅色廢溶劑桶＋黃色易燃品櫃＋滅火器
    { const c = grp(g, -6.0, 2.25, 0); box(c, 1.2, 0.86, 0.6, std({ color: 0xc9ccd0, metalness: 0.7, roughness: 0.3 }), 0, 0.43, 0.08); box(c, 0.9, 0.04, 0.45, m.black, 0, 0.87, 0.1, false); cyl(c, 0.015, 0.015, 0.3, m.chrome, 0, 1.0, -0.12, 8); box(c, 0.02, 0.02, 0.2, m.chrome, 0, 1.15, -0.03, false); box(c, 1.2, 0.5, 0.02, std({ color: 0xe8e8e4, roughness: 0.3 }), 0, 1.15, -0.2, false); }
    { const c = grp(g, -4.9, 2.4, 0); cyl(c, 0.17, 0.17, 0.55, m.red, 0, 0.28, 0, 16); cyl(c, 0.17, 0.17, 0.03, m.red, 0, 0.58, -0.02, 16).rotation.x = -0.1; box(c, 0.25, 0.03, 0.05, m.steel, 0, 0.03, 0.2, false); }
    { const c = grp(g, -3.9, 2.35, 0); box(c, 0.9, 1.1, 0.5, m.yellow, 0, 0.55, 0); box(c, 0.02, 0.9, 0.01, m.black, 0, 0.55, 0.255, false); const lb = box(c, 0.6, 0.16, 0.005, std({ color: 0xc9322b, roughness: 0.5 }), 0, 0.95, 0.255, false); lb.castShadow = false; }
    { const c = grp(g, -3.1, 2.15, 0); cyl(c, 0.07, 0.07, 0.45, m.red, 0, 0.72, 0, 12); box(c, 0.2, 0.2, 0.04, std({ color: 0xc9322b, roughness: 0.5 }), 0, 1.15, -0.04, false); }
    // 晾畫架（東牆）：一格一格水平放未乾的畫
    { const c = grp(g, x1 - 0.45, 4.6, -PI / 2); [-0.45, 0.45].forEach(o => box(c, 0.04, 1.6, 0.6, m.steel, o, 0.8, 0)); for (let i = 0; i < 9; i++) { box(c, 0.9, 0.01, 0.55, m.steel, 0, 0.15 + i * 0.16, 0, false); if (i % 3 !== 2) box(c, 0.7, 0.012, 0.45, m.canvas, (hash('dr' + i) - 0.5) * 0.1, 0.165 + i * 0.16, 0, false); } }
    // 大工作桌（東側）：裁紙墊、紙捲、直尺
    { const c = grp(g, x1 - 2.4, 7.4, 0); box(c, 1.8, 0.04, 1.0, m.oak, 0, 0.88, 0); [-1, 1].forEach(a => [-1, 1].forEach(b => box(c, 0.05, 0.86, 0.05, m.steel, a * 0.82, 0.43, b * 0.42, false)));
      box(c, 0.9, 0.006, 0.6, std({ color: 0x2f5a3a, roughness: 0.7 }), -0.3, 0.905, 0, false); cyl(c, 0.04, 0.04, 0.8, m.paper, 0.5, 0.94, -0.25, 12).rotation.z = PI / 2; box(c, 0.6, 0.004, 0.03, m.alu, -0.3, 0.912, 0.2, false); stool(g, x1 - 2.4, 8.2, 0.66); }
    // 窗邊（北向採光的位置）：素描馬凳四張，騎坐式，前端架畫板；東邊石膏像台
    [x0 + 1.6, x0 + 3.2, x0 + 4.8, -6.4].forEach((x, i) => { const c = grp(g, x, 8.9, PI); box(c, 0.3, 0.04, 1.1, m.pine, 0, 0.5, 0); [-0.45, 0.45].forEach(o => { box(c, 0.3, 0.48, 0.04, m.pine, 0, 0.25, o); });
      const bd = box(c, 0.62, 0.45, 0.015, std({ color: 0xd8c4a0, roughness: 0.7 }), 0, 0.75, 0.5); bd.rotation.x = -0.35; const pp = box(c, 0.52, 0.38, 0.004, m.paper, 0, 0.755, 0.49, false); pp.rotation.x = -0.35; box(c, 0.08, 0.2, 0.04, m.pine, 0, 0.62, 0.45, false); });
    { const c = grp(g, -3.6, 8.8, 0); box(c, 0.5, 1.0, 0.5, m.white, 0, 0.5, 0); cyl(c, 0.1, 0.14, 0.2, std({ color: 0xece9e2, roughness: 0.85 }), 0, 1.1, 0, 14); const hd = new T.Mesh(new T.SphereGeometry(0.14, 18, 14), std({ color: 0xece9e2, roughness: 0.85 })); hd.scale.set(0.85, 1.1, 0.95); hd.position.set(0, 1.35, 0); hd.castShadow = true; c.add(hd); }
    H.makePlant(g, x0 + 0.6, 9.2, 1.0); H.makePlant(g, x1 - 0.6, 9.2, 0.9);
    PAINT = { r };
    return true;
  }

  /* ========== 錄音室：西邊錄音間、東邊控制室，中間雙層玻璃 ========== */
  let REC = null;
  function buildRecord(r, g) {
    const m = mats(), { x0, x1 } = r, S = screens();
    const px = x0 + 4.4;   // 隔間位置：錄音間 x0~px（約 4.4 m 寬）
    // 錄音間地毯、控制室地毯
    box(g, px - x0 - 0.3, 0.012, r.d - 0.3, std({ color: 0x4a3a38, roughness: 1 }), (x0 + px) / 2, 0.122, r.cz, false).userData.keep = true;
    // 隔間：下半實牆（吸音布面）＋上半雙層玻璃＋靠走廊一扇門
    const doorZ = 2.9, pz0 = doorZ + 0.6, pz1 = 9.7;
    box(g, 0.25, 1.0, pz1 - pz0, m.felt, px, Y0 + 0.5, (pz0 + pz1) / 2); box(g, 0.25, 0.08, pz1 - pz0, m.walnut, px, Y0 + 1.04, (pz0 + pz1) / 2);
    [-0.07, 0.07].forEach(o => { const gl = box(g, 0.012, 1.7, pz1 - pz0, m.glass, px + o, Y0 + 1.93, (pz0 + pz1) / 2, false); gl.userData.keep = true; gl.renderOrder = 3; });
    box(g, 0.25, 0.1, pz1 - pz0, m.walnut, px, Y0 + 2.83, (pz0 + pz1) / 2); [pz0, pz1].forEach(z => box(g, 0.25, 2.9, 0.1, m.walnut, px, Y0 + 1.45, z));
    { const dg = grp(g, px, doorZ - 0.1, 0); box(dg, 0.1, 2.1, 0.9, std({ color: 0x3f3a44, roughness: 0.7 }), 0, 1.05, 0.45); box(dg, 0.04, 0.4, 0.04, m.chrome, 0.08, 1.05, 0.82, false); dg.rotation.y = -0.7; }   // 隔音門（半開）
    // ON AIR 燈：控制室門上方（走廊側牆）
    { const c = grp(g, r.cx + 1.6, 1.62, PI, Y0 + 2.45); box(c, 0.6, 0.2, 0.08, m.black, 0, 0, 0); const t = canvasTex(128, 40, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 26, 900); x.textAlign = 'center'; x.fillText('ON AIR', w / 2, 30); });
      m.onair.map = t; m.onair.emissiveMap = t; m.onair.color.setHex(0xffffff); m.onair.needsUpdate = true; plane(c, 0.54, 0.16, m.onair, 0, 0, 0.041); }
    // 錄音間：大振膜麥克風＋防噴罩＋譜架＋耳機架、直立鋼琴、吉他音箱、吉他架、擴散板與吸音板、牆角低頻陷阱
    const lx = (x0 + px) / 2;
    { const mc = cStand(g, lx, 6.4, 1.45); box(mc, 0.02, 0.02, 0.6, m.black, 0, 1.47, 0.25, false); const mic = grp(mc, 0, 0.55, 0, 1.4); cyl(mic, 0.045, 0.045, 0.2, m.alu, 0, 0, 0, 14); const ring = new T.Mesh(new T.TorusGeometry(0.1, 0.008, 6, 20), m.black); ring.position.set(0, 0, 0.18); mic.add(ring);
      const pop = new T.Mesh(new T.CircleGeometry(0.095, 20), std({ color: 0x111111, roughness: 1, transparent: true, opacity: 0.5, side: T.DoubleSide })); pop.position.set(0, 0, 0.18); pop.userData.keep = true; mic.add(pop); }
    { const ms = grp(g, lx, 7.5, PI); cyl(ms, 0.012, 0.012, 1.1, m.black, 0, 0.55, 0, 6); const desk = box(ms, 0.5, 0.35, 0.02, m.black, 0, 1.15, 0.05); desk.rotation.x = -0.35; box(ms, 0.42, 0.3, 0.005, m.paper, 0, 1.16, 0.07, false).rotation.x = -0.35; }
    { const hp = grp(g, lx + 0.7, 7.0, 0); cyl(hp, 0.012, 0.012, 1.2, m.black, 0, 0.6, 0, 6); const band = new T.Mesh(new T.TorusGeometry(0.08, 0.012, 6, 16, PI), m.black); band.position.y = 1.3; hp.add(band); [-1, 1].forEach(s => cyl(hp, 0.045, 0.045, 0.04, m.black, s * 0.08, 1.27, 0, 12).rotation.z = PI / 2); }
    { const pn = grp(g, lx - 0.6, 2.35, 0); box(pn, 1.5, 1.25, 0.6, std({ color: 0x1a1210, roughness: 0.25, metalness: 0.05 }), 0, 0.63, 0); box(pn, 1.42, 0.04, 0.2, m.white, 0, 0.75, 0.32, false); for (let i = 0; i < 18; i++) box(pn, 0.012, 0.03, 0.1, m.black, -0.65 + i * 0.08, 0.78, 0.36, false); box(pn, 0.5, 0.45, 0.04, std({ color: 0x1a1210, roughness: 0.25 }), 0, 1.4, 0.1).rotation.x = 0.1; stool(g, lx - 0.6, 3.2, 0.5); }
    { const am = grp(g, x0 + 0.6, 8.6, 0.5); box(am, 0.6, 0.5, 0.28, m.matte, 0, 0.25, 0); box(am, 0.56, 0.36, 0.01, std({ color: 0x3a3530, roughness: 1 }), 0, 0.22, 0.141, false); box(am, 0.56, 0.08, 0.01, std({ color: 0xc9b07a, metalness: 0.6, roughness: 0.4 }), 0, 0.45, 0.141, false); }
    [0, 1, 2].forEach(i => { const gs = grp(g, x0 + 0.5, 4.2 + i * 0.5, PI / 2); box(gs, 0.35, 0.04, 0.3, m.black, 0, 0.03, 0); box(gs, 0.03, 0.55, 0.03, m.black, 0, 0.3, -0.12, false); const body = box(gs, 0.36, 0.48, 0.1, std({ color: [0xb5602a, 0x1a1a1a, 0xd8b070][i], roughness: 0.3 }), 0, 0.32, 0); body.rotation.x = -0.18; const neck = box(gs, 0.05, 0.55, 0.03, m.walnut, 0, 0.82, -0.08); neck.rotation.x = -0.18; });
    [[x0 + 0.35, 9.4], [px - 0.35, 9.4]].forEach(([x, z]) => box(g, 0.45, 2.4, 0.45, std({ color: 0x5e5070, roughness: 0.95 }), x, Y0 + 1.2, z));   // 牆角低頻陷阱
    for (let i = 0; i < 3; i++) { const x = x0 + 0.9 + i * 1.3; box(g, 1.1, 1.1, 0.04, m.walnut, x, Y0 + 1.75, 2.14); for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const d = 0.03 + ((a * 7 + b * 3 + i) % 5) * 0.025; box(g, 0.2, 0.2, d, m.oak, x - 0.44 + a * 0.22, Y0 + 1.31 + b * 0.22, 2.16 + d / 2, false); } }   // 二次元擴散板
    // 控制室：音控台（磨音匠的座位由主程式擺在中間）＋監聽喇叭架＋機架設備＋製作人沙發＋鍵盤
    const ax = r.cx + 1.0, az = 5.5;   // 磨音匠座位
    [-1, 1].forEach(s => { const sp = grp(g, ax + s * 1.05, az + 0.85, s * 0.45 + PI); cyl(sp, 0.03, 0.03, 0.95, m.black, 0, 0.48, 0, 8); box(sp, 0.32, 0.03, 0.32, m.black, 0, 0.015, 0); monitorSpk(sp, 0, 0.96, 0, 0, 1.7); });
    { const rk = grp(g, ax + 1.8, az + 0.3, -PI / 2 + 0.3); box(rk, 0.55, 0.8, 0.55, m.walnut, 0, 0.4, 0); for (let i = 0; i < 5; i++) { box(rk, 0.48, 0.1, 0.02, m.black, 0, 0.18 + i * 0.12, 0.28, false); for (let k = 0; k < 5; k++) cyl(rk, 0.012, 0.012, 0.015, m.alu, -0.18 + k * 0.08, 0.18 + i * 0.12, 0.295, 8).rotation.x = PI / 2; } }
    { const ws = grp(g, ax - 2.4, az + 0.4, 0); box(ws, 1.6, 0.03, 0.75, std({ color: 0x3b3d42, roughness: 0.55 }), 0, 0.73, 0); [-1, 1].forEach(s => box(ws, 0.05, 0.71, 0.65, m.steel, s * 0.75, 0.36, 0, false)); const mon = grp(ws, 0, 1.12, -0.22); box(mon, 0.86, 0.38, 0.03, m.black, 0, 0, 0, false); plane(mon, 0.83, 0.35, S.daw, 0, 0, 0.016); taskChair(ws, 0, 0.6, PI);
      box(ws, 0.4, 0.04, 0.2, m.black, 0.45, 0.76, 0.15, false); for (let i = 0; i < 8; i++) cyl(ws, 0.015, 0.015, 0.02, m.alu, 0.3 + (i % 4) * 0.1, 0.79, 0.1 + Math.floor(i / 4) * 0.08, 8); }
    { const kb = grp(g, x1 - 1.6, 8.6, PI); [-0.6, 0.6].forEach(o => { const l = box(kb, 0.04, 0.7, 0.04, m.black, o, 0.35, 0, false); l.rotation.z = o > 0 ? 0.3 : -0.3; }); box(kb, 1.35, 0.1, 0.32, m.black, 0, 0.75, 0); box(kb, 1.25, 0.02, 0.15, m.white, 0, 0.81, 0.07, false); }
    { const c = grp(g, x1 - 2.6, 2.55, 0); box(c, 2.2, 0.42, 0.85, m.sofa, 0, 0.25, 0.1); box(c, 2.2, 0.45, 0.2, std({ color: 0x55504c, roughness: 0.92 }), 0, 0.6, -0.23); [-1, 1].forEach(s => box(c, 0.18, 0.6, 0.85, m.sofa, s * 1.1, 0.32, 0.1)); }
    [[px + 0.4, 9.4], [x1 - 0.35, 9.4]].forEach(([x, z]) => box(g, 0.45, 1.8, 0.45, std({ color: 0x5e5070, roughness: 0.95 }), x, Y0 + 0.9, z));
    for (let i = 0; i < 3; i++) box(g, 1.2, 1.1, 0.07, m.felt, px + 1.4 + i * 1.6, Y0 + 1.8, 2.16, false);
    H.makePlant(g, x1 - 0.5, 4.2, 0.9);
    REC = { r };
    return true;
  }
  /* 錄音排程（模擬）：平日 10–12:30、14–18；週二四晚上 19–21 錄人聲；週末只有週六下午 */
  function recAt(ms) {
    const d = new Date(ms), dow = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    const list = dow === 0 ? [] : dow === 6 ? [[14, 17]] : [[10, 12.5], [14, 18]].concat(dow === 2 || dow === 4 ? [[19, 21]] : []);
    return list.some(([a, b]) => h >= a && h < b);
  }

  /* ---------- 每幀：燈光跟排程、螢幕上班時間亮 ---------- */
  let lastKey = '';
  function tick() {
    if (!SHOOTS.length && !EDIT.bays.length && !PAINT && !REC) return;
    const ms = tpMs(), d = new Date(ms), h = d.getUTCHours() + d.getUTCMinutes() / 60, dow = d.getUTCDay();
    const key = Math.floor(ms / 60000); if (key === lastKey) return; lastKey = key;
    const m = mats(), sh = shootAt(ms), shooting = !!sh.cur, prep = !!sh.prep;
    m.soft.emissiveIntensity = shooting ? 1.5 : prep ? 0.6 : 0.05; m.led.emissiveIntensity = shooting ? 1.3 : prep ? 0.5 : 0.05; m.tally.emissiveIntensity = shooting ? 2.2 : 0;
    SHOOTS.forEach(st => { const k = (sh.cur ? 'c' + sh.cur.a : '') + sh.list.length + Math.floor(ms / 864e5); if (k !== st.key) { st.key = k; drawShoot(st, sh); } });
    const work = dow > 0 && dow < 6 ? h >= 9 && h < 19.5 : dow === 6 && h >= 10 && h < 17;
    const S = screens(); ['timeline', 'scopes', 'daw', 'reference', 'bins'].forEach(n => { S[n].emissiveIntensity = work ? 0.8 : 0.03; S[n].color.setHex(work ? 0x000000 : 0x111214); });
    m.bias.emissiveIntensity = work ? 0.9 : 0;
    m.spot.emissiveIntensity = (dow > 0 && h >= 9 && h < 21) || (dow === 0 && h >= 10 && h < 17) ? 2.0 : 0.05;
    m.onair.emissiveIntensity = recAt(ms) ? 2.0 : 0.05;
  }

  R.deco = R.deco || {};
  const wrap = (name, id, fn) => { const prev = R.deco[name]; R.deco[name] = (r, g, h) => { if (r.id !== id) return prev ? prev(r, g, h) : false; T = h.T; H = h; return fn(r, g); }; };
  wrap('greenscreen', 'design', buildStudio);
  wrap('editing', 'edit', buildEdit);
  wrap('easel', 'paint', buildPaint);
  wrap('recording', 'record', buildRecord);
  R.zone({ id: 'create-floor', tick });
  R.create = { shootAt, recAt, SHOOTS, EDIT };
})();
