/* 4F 測試實驗室：改成真實的「行動裝置測試實驗室」（2026-12-03 早，每日排程）
 *
 * 現實依據（2026-12-03 查）：
 * - 裝置牆：手機一台台立在 19 吋機櫃的層板支架上，每層一條可程式 USB 集線器；
 *   為了避免電池長期滿充鼓脹，集線器會由程式輪流斷電（Acroname 可程式集線器的做法）。
 *   手機不能放在整片金屬托盤上，Wi-Fi 會被擋掉（Facebook Prineville 裝置實驗室的經驗）。
 * - 射頻屏蔽箱：桌上型鋁箱，前開蓋、內襯吸波泡棉、背面 SMA 同軸接頭，做弱訊號／斷網測試；封條老化會漏訊號，要定期檢查。
 * - 自動化點按機台：三軸龍門（鋁擠型框）帶一支電容觸控筆，正上方相機錄螢幕，旁邊螢幕看即時畫面。
 * - 靜電防護區（EPA）：防靜電桌墊、接地扣與手腕帶、地板黃黑邊界膠帶與入口標示。
 * - 裝置借還櫃：一格一台，門上燈號（綠＝在櫃充電、紅＝借出），旁邊平板登記。
 * 做法：手機機身與螢幕都用實例化（螢幕用一張 8 格圖集，每台挑一格），新東西交給 mergeStatic 合併；舊的燒瓶、水箱、紙船拿掉。
 *   上班時間（08:00–20:00）螢幕亮、點按機台在 4F 被看著時才動；集線器燈依時間輪流充電。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null; const S = R.devlab = { built: false, phones: 0 };
  const Y0 = 0.125;
  const tpH = () => { const O = window.__office, ms = O && O.WCLK ? O.WCLK.ms : Date.now(); return ((ms / 3600e3 + 8) % 24 + 24) % 24; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  let G = null; const box = (w, h, d, m, x, y, z, cast = true) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 12) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; G.add(o); return o; };
  const sign = (w, h, draw, x, y, z, ry = 0) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: canvasTex(Math.round(w * 400), Math.round(h * 400), draw), roughness: 0.7 })); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };

  // 手機螢幕圖集：8 格（4×2）常見的測試畫面
  function atlas() {
    return canvasTex(512, 512, (x) => {
      const tiles = [
        ['#f4f6fa', '#2f6fe4', '登入'], ['#ffffff', '#222', '清單'], ['#dfe9d8', '#4a8f3a', '地圖'], ['#111', '#e9e9e9', '影片'],
        ['#e9f8ee', '#1f9d55', '全部通過'], ['#fdecec', '#d33', '當機'], ['#eef0f3', '#555', '設定'], ['#3b4b8f', '#fff', '桌面'],
      ];
      tiles.forEach(([bgc, fg, t], i) => { const ox = (i % 4) * 128, oy = Math.floor(i / 4) * 256; x.fillStyle = bgc; x.fillRect(ox, oy, 128, 256);
        x.fillStyle = fg; x.globalAlpha = 0.9; x.fillRect(ox + 10, oy + 14, 108, 6); x.globalAlpha = 1;   // 狀態列
        if (i === 7) for (let k = 0; k < 16; k++) { x.fillStyle = ['#f6c344', '#5ac8fa', '#ff6b6b', '#7bd88f'][k % 4]; x.fillRect(ox + 14 + (k % 4) * 27, oy + 40 + Math.floor(k / 4) * 34, 20, 20); }
        else if (i === 2) { x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.moveTo(ox, oy + 120); x.lineTo(ox + 128, oy + 80); x.moveTo(ox + 50, oy); x.lineTo(ox + 70, oy + 256); x.stroke(); x.fillStyle = '#e33'; x.beginPath(); x.arc(ox + 64, oy + 110, 9, 0, 7); x.fill(); }
        else if (i === 3) { x.fillStyle = '#333'; x.fillRect(ox, oy + 80, 128, 72); x.fillStyle = '#e33'; x.fillRect(ox + 8, oy + 160, 70, 4); }
        else for (let k = 0; k < 6; k++) { x.fillStyle = fg; x.globalAlpha = 0.25; x.fillRect(ox + 12, oy + 60 + k * 26, 104 - (k % 3) * 18, 12); x.globalAlpha = 1; }
        x.fillStyle = fg; font(x, 22); x.textAlign = 'center'; x.fillText(t, ox + 64, oy + 236); x.textAlign = 'left'; });
    });
  }

  function build(r, g) {
    G = g; const { x0, x1, cx, cz, z0, z1, sgn } = r;
    // 拿掉舊擺設：燒瓶、長桌、水箱、紙船（只動這間房、這個高度範圍）
    const zA = r.outZ, zB = cz + sgn * 0.5;
    g.children.filter(o => Math.abs(o.position.x - cx) < 2.3 && (Math.abs(o.position.z - zA) < 0.05 || Math.abs(o.position.z - zB) < 0.05) && o.position.y > 0.5 && o.position.y < 1.45)
      .forEach(o => g.remove(o));
    const wallZ = sgn > 0 ? z0 : z1, inw = sgn;   // 往房間內的方向
    const blk = std({ color: 0x1c1d20, roughness: 0.5, metalness: 0.5 }), steel = std({ color: 0xb9bdc2, roughness: 0.35, metalness: 0.8 }),
      alu = std({ color: 0xd5d8dc, roughness: 0.3, metalness: 0.85 }), foam = std({ color: 0x2a2c30, roughness: 0.95 }), gold = std({ color: 0xc9a24a, roughness: 0.3, metalness: 0.9 }),
      mat = std({ color: 0x5d7f9e, roughness: 0.85 }), ylw = std({ color: 0xf2c21a, roughness: 0.5 }), cable = std({ color: 0x2a2a2a, roughness: 0.6 }), white = std({ color: 0xf2f2f0, roughness: 0.5 });

    /* 1) 裝置牆：四座開放機櫃，每座 6 層 × 5 台 */
    const rackZ = wallZ + inw * 0.4, phones = [];
    const rx = [x0 + 0.9, x0 + 1.65, x0 + 2.4, x0 + 3.15];
    rx.forEach((X, ri) => {
      [-0.3, 0.3].forEach(o => [-0.28, 0.28].forEach(q => box(0.04, 2.1, 0.04, blk, X + o, Y0 + 1.05, rackZ + q)));
      box(0.64, 0.04, 0.6, blk, X, Y0 + 2.1, rackZ);
      for (let s = 0; s < 6; s++) {
        const y = Y0 + 0.35 + s * 0.3;
        box(0.6, 0.02, 0.5, white, X, y, rackZ, false);                        // 塑膠層板（不用整片金屬，免得擋 Wi-Fi）
        box(0.5, 0.03, 0.05, blk, X, y + 0.03, rackZ - inw * 0.2, false);        // 集線器
        for (let p = 0; p < 5; p++) phones.push({ x: X - 0.22 + p * 0.11, y: y + 0.1, z: rackZ + inw * 0.02, tile: (ri * 31 + s * 7 + p * 3) % 8, rack: ri, shelf: s, port: p });
      }
      box(0.03, 1.8, 0.03, cable, X + 0.27, Y0 + 1.15, rackZ - inw * 0.25, false);   // 後側理線
    });
    S.phones = phones.length;
    const bodyIm = new T.InstancedMesh(new T.BoxGeometry(0.072, 0.15, 0.009), std({ color: 0x15161a, roughness: 0.35, metalness: 0.3 }), phones.length);
    const scrGeo = new T.PlaneGeometry(0.064, 0.138), aTile = new Float32Array(phones.length * 2);
    const scrMat = new T.MeshBasicMaterial({ map: atlas(), toneMapped: false });
    scrMat.onBeforeCompile = sh => { sh.uniforms.uDim = U.uDim; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = vMapUv * vec2(.25, .5) + aTile;\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDim;').replace('#include <opaque_fragment>', 'outgoingLight *= uDim;\n#include <opaque_fragment>'); };
    scrMat.customProgramCacheKey = () => 'devlab-scr';
    const scrIm = new T.InstancedMesh(scrGeo, scrMat, phones.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(-0.12 * inw, sgn > 0 ? 0 : Math.PI, 0)), one = new T.Vector3(1, 1, 1);
    phones.forEach((p, i) => { m4.compose(new T.Vector3(p.x, p.y, p.z), q, one); bodyIm.setMatrixAt(i, m4);
      m4.compose(new T.Vector3(p.x, p.y + 0.0005, p.z + inw * 0.0052), q, one); scrIm.setMatrixAt(i, m4);
      aTile[i * 2] = (p.tile % 4) * 0.25; aTile[i * 2 + 1] = p.tile < 4 ? 0.5 : 0; });
    scrGeo.setAttribute('aTile', new T.InstancedBufferAttribute(aTile, 2));
    [bodyIm, scrIm].forEach(im => { im.userData.keep = true; im.castShadow = false; im.receiveShadow = im === bodyIm; im.raycast = () => {}; g.add(im); });
    // 集線器燈：每埠一顆，綠＝充電中、暗＝程式斷電保護電池
    const ledIm = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.008, 0.004), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), phones.length);
    phones.forEach((p, i) => { m4.makeTranslation(p.x, p.y - 0.065, p.z - inw * 0.2 + inw * 0.027); ledIm.setMatrixAt(i, m4); ledIm.setColorAt(i, new T.Color(0x2a2f2a)); });
    ledIm.userData.keep = true; ledIm.castShadow = false; ledIm.raycast = () => {}; g.add(ledIm);
    S.led = ledIm; S.list = phones; S.scr = scrIm;
    sign(1.2, 0.22, (x, w, h) => { x.fillStyle = '#1d1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eaed'; font(x, 40); x.fillText('實機測試牆　120 台', 20, 62); }, x0 + 2.0, Y0 + 2.4, rackZ - inw * 0.25, sgn > 0 ? 0 : Math.PI);

    /* 2) 射頻屏蔽箱：鋼桌上四個鋁箱（一個開蓋放手機），背面同軸線到訊號衰減器 */
    const bx0 = x0 + 4.4, bx1 = x0 + 7.2, bz = wallZ + inw * 0.45, bt = Y0 + 0.75;
    box(bx1 - bx0, 0.04, 0.7, steel, (bx0 + bx1) / 2, bt, bz);
    [bx0 + 0.05, bx1 - 0.05].forEach(x => [-0.3, 0.3].forEach(o => box(0.04, 0.75, 0.04, steel, x, Y0 + 0.375, bz + o)));
    box(bx1 - bx0 - 0.1, 0.02, 0.6, steel, (bx0 + bx1) / 2, Y0 + 0.18, bz, false);
    for (let i = 0; i < 4; i++) {
      const X = bx0 + 0.4 + i * 0.62, open = i === 1;
      box(0.5, 0.26, 0.4, alu, X, bt + 0.15, bz);
      box(0.46, 0.012, 0.36, foam, X, bt + 0.282, bz, false);
      if (open) { const lid = box(0.5, 0.04, 0.4, alu, X, bt + 0.42, bz - inw * 0.22); lid.rotation.x = -inw * 1.2; box(0.07, 0.009, 0.15, std({ color: 0x15161a, roughness: 0.35 }), X, bt + 0.29, bz, false); }
      else { box(0.5, 0.05, 0.4, alu, X, bt + 0.305, bz); box(0.12, 0.025, 0.03, blk, X, bt + 0.25, bz + inw * 0.215, false); }   // 蓋子＋把手鎖扣
      box(0.5, 0.008, 0.402, std({ color: 0x8d8f91, roughness: 0.9 }), X, bt + 0.282, bz, false);   // 導電封條
      [-0.12, 0, 0.12].forEach(o => { cyl(0.012, 0.012, 0.04, gold, X + o, bt + 0.12, bz - inw * 0.22, 8).rotation.x = Math.PI / 2; });   // 背面 SMA
      box(0.03, 0.03, 0.4, cable, X, bt + 0.04, bz - inw * 0.3, false);
    }
    box(0.42, 0.09, 0.3, blk, bx1 - 0.3, bt + 0.07, bz - inw * 0.05);   // 可程式衰減器
    sign(0.4, 0.06, (x, w, h) => { x.fillStyle = '#0d1f14'; x.fillRect(0, 0, w, h); x.fillStyle = '#5dff9a'; font(x, 18); x.fillText('ATT -65 dB', 8, 19); }, bx1 - 0.3, bt + 0.09, bz - inw * 0.05 + inw * 0.152, sgn > 0 ? 0 : Math.PI);
    sign(1.4, 0.2, (x, w, h) => { x.fillStyle = '#c01818'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 34); x.fillText('屏蔽箱　每月檢查導電封條', 18, 56); }, (bx0 + bx1) / 2, Y0 + 1.6, wallZ + inw * 0.06, sgn > 0 ? 0 : Math.PI);

    /* 3) 裝置借還櫃（4×4 格，門燈）＋登記平板 */
    const kx = x1 - 1.3, kz = wallZ + inw * 0.3;
    box(1.3, 1.8, 0.45, std({ color: 0xdfe2e5, roughness: 0.45, metalness: 0.3 }), kx, Y0 + 0.9, kz);
    const doorLed = []; const gridM = std({ color: 0xc8ccd0, roughness: 0.4, metalness: 0.4 });
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const X = kx - 0.48 + a * 0.32, Y = Y0 + 0.35 + b * 0.4;
      box(0.29, 0.36, 0.01, gridM, X, Y, kz + inw * 0.228, false); doorLed.push([X + 0.1, Y + 0.13, kz + inw * 0.235]); }
    const kLed = new T.InstancedMesh(new T.BoxGeometry(0.025, 0.025, 0.006), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), doorLed.length);
    doorLed.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z); kLed.setMatrixAt(i, m4); kLed.setColorAt(i, new T.Color(0x2fd36a)); });
    kLed.userData.keep = true; kLed.castShadow = false; kLed.raycast = () => {}; g.add(kLed); S.kLed = kLed;
    cyl(0.025, 0.025, 1.1, steel, kx - 0.95, Y0 + 0.55, kz + inw * 0.2, 8); box(0.24, 0.17, 0.02, blk, kx - 0.95, Y0 + 1.15, kz + inw * 0.2).rotation.x = -inw * 0.4;   // 登記平板立架
    sign(1.2, 0.2, (x, w, h) => { x.fillStyle = '#1d1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 34); x.fillText('裝置借還　刷卡登記', 22, 56); }, kx, Y0 + 2.0, kz + inw * 0.23, sgn > 0 ? 0 : Math.PI);

    /* 4) 靜電防護工作桌＋自動化點按機台＋錄影相機 */
    const ex = x1 - 2.6, ez = cz + inw * 0.4, et = Y0 + 0.76;
    box(2.0, 0.04, 0.8, steel, ex, et, ez); [-0.95, 0.95].forEach(o => [-0.35, 0.35].forEach(p => box(0.04, 0.76, 0.04, steel, ex + o, Y0 + 0.38, ez + p)));
    box(1.96, 0.006, 0.76, mat, ex, et + 0.023, ez, false);                           // 防靜電桌墊
    box(0.06, 0.03, 0.04, gold, ex - 0.9, et + 0.04, ez - inw * 0.3, false);           // 接地扣
    const coil = new T.Mesh(new T.TorusGeometry(0.035, 0.006, 6, 18), ylw); coil.position.set(ex - 0.82, et + 0.04, ez - inw * 0.2); coil.rotation.x = Math.PI / 2; g.add(coil);   // 手腕帶
    // 三軸龍門：鋁擠型框、橫樑、觸控筆
    const gx = ex - 0.2;
    [-0.22, 0.22].forEach(o => { box(0.03, 0.42, 0.03, alu, gx + o, et + 0.23, ez - 0.18); box(0.03, 0.42, 0.03, alu, gx + o, et + 0.23, ez + 0.18); box(0.03, 0.03, 0.4, alu, gx + o, et + 0.43, ez); });
    const beam = box(0.47, 0.035, 0.05, alu, gx, et + 0.43, ez); beam.userData.keep = true;
    const head = new T.Group(); head.position.set(gx, et + 0.38, ez); g.add(head);
    const carr = new T.Mesh(bg(0.06, 0.06, 0.07), blk); head.add(carr);
    const stylus = new T.Mesh(new T.CylinderGeometry(0.006, 0.004, 0.12, 8), std({ color: 0x3a3a3a, roughness: 0.5 })); stylus.position.y = -0.08; head.add(stylus); carr.userData.keep = stylus.userData.keep = true;
    box(0.08, 0.008, 0.16, std({ color: 0x15161a, roughness: 0.35, metalness: 0.3 }), gx, et + 0.03, ez, false);       // 受測手機
    box(0.1, 0.01, 0.2, std({ color: 0x9aa0a6, roughness: 0.6 }), gx, et + 0.025, ez, false);                        // 固定治具
    S.robot = { head, beam, gx, ez, y: et + 0.38 };
    // 正上方錄影相機（懸臂）＋即時畫面螢幕
    cyl(0.012, 0.012, 0.8, blk, ex + 0.35, et + 0.4, ez - inw * 0.32, 8); box(0.5, 0.02, 0.02, blk, ex + 0.1, et + 0.8, ez - inw * 0.32);
    box(0.07, 0.05, 0.05, blk, gx, et + 0.78, ez - inw * 0.32).rotation.x = 0.4;
    box(0.6, 0.36, 0.03, blk, ex + 0.6, et + 0.33, ez - inw * 0.3); cyl(0.02, 0.02, 0.15, blk, ex + 0.6, et + 0.09, ez - inw * 0.3, 8);
    const live = sign(0.56, 0.32, (x, w, h) => { x.fillStyle = '#0f1114'; x.fillRect(0, 0, w, h); x.fillStyle = '#22262c'; x.fillRect(80, 8, 60, 112); x.fillStyle = '#3d7bea'; x.fillRect(88, 20, 44, 8); x.fillStyle = '#9aa3ad'; font(x, 14, 600); x.fillText('點按腳本 #218', 150, 30); x.fillText('步驟 12/40', 150, 52); x.fillStyle = '#3ad67a'; x.fillText('通過 11', 150, 74); }, ex + 0.6, et + 0.33, ez - inw * 0.3 + inw * 0.017, sgn > 0 ? 0 : Math.PI);
    live.material.toneMapped = false; live.material.emissive = new T.Color(0xffffff); live.material.emissiveMap = live.material.map; live.material.emissiveIntensity = 0.6;

    /* 5) 靜電防護區（EPA）地板邊界膠帶與入口標示； */
    const tape = new T.MeshBasicMaterial({ map: canvasTex(128, 16, (x, w, h) => { x.fillStyle = '#f2c21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(i * 16, h); x.lineTo(i * 16 + 8, h); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 8, 0); x.fill(); } }), polygonOffset: true, polygonOffsetFactor: -3 });
    tape.map.wrapS = T.RepeatWrapping;
    const ty = Y0 - 0.005, ins = 0.35, lx0 = x0 + ins, lx1 = x1 - ins, lz0 = z0 + ins, lz1 = z1 - ins;
    [[lx1 - lx0, (lx0 + lx1) / 2, lz0, 0], [lx1 - lx0, (lx0 + lx1) / 2, lz1, 0], [lz1 - lz0, lx0, (lz0 + lz1) / 2, 1], [lz1 - lz0, lx1, (lz0 + lz1) / 2, 1]].forEach(([L, x, z, v]) => {
      const geo = new T.PlaneGeometry(L, 0.05), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 0.4);   // §5：四條膠帶共用一個材質，交給 mergeStatic 合成一個
      const m = new T.Mesh(geo, tape); m.rotation.x = -Math.PI / 2; if (v) m.rotation.z = Math.PI / 2; m.position.set(x, ty, z); m.receiveShadow = false; g.add(m); });
    sign(0.5, 0.36, (x, w, h) => { x.fillStyle = '#f2c21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; font(x, 40); x.fillText('EPA', 14, 54); font(x, 24, 700); x.fillText('靜電防護區', 14, 96); x.fillText('進入請戴手腕帶', 14, 128); }, x1 - 0.6, Y0 + 1.5, (sgn > 0 ? z1 : z0) - inw * 0.06, sgn > 0 ? Math.PI : 0);

    U.ready = true; S.built = true;
  }
  const U = { uDim: { value: 1 }, ready: false };
  const cOn = { h: 0x2fd36a }, cOff = { h: 0x1e2620 }, cOut = { h: 0xe0413a };
  let last = -1, tap = 0;
  R.zone({
    id: 'devlab-4f', floor_tag: '4F',
    room(r, g, fl, fi, H) { if (r.id === 'lab' && !S.built) { T = H.T; build(r, g); } },
    tick(t, dt, focus) {
      if (!S.built) return;
      const h = tpH(), work = h >= 8 && h < 20;
      const slot = Math.floor(h * 6);   // 每 10 分鐘換一次燈號
      if (slot !== last) { last = slot; U.uDim.value = work ? 1 : 0.06;
        const c = new T.Color(); S.list.forEach((p, i) => { const on = ((i * 7 + slot) % 10) < 6; S.led.setColorAt(i, c.setHex(on ? cOn.h : cOff.h)); });
        S.led.instanceColor.needsUpdate = true;
        const out = work ? Math.round(3 + 3 * Math.sin((h - 8) / 12 * Math.PI)) : 0;   // 白天借出幾台
        for (let i = 0; i < 16; i++) S.kLed.setColorAt(i, c.setHex(i < out ? cOut.h : cOn.h)); S.kLed.instanceColor.needsUpdate = true; }
      const rb = S.robot; if (!rb) return;
      const C = R.ctx, F4 = C && C.FLOORS ? C.FLOORS.findIndex(f => f.tag === '4F') : -1;
      if (!work || focus !== F4) return;   // 沒在看 4F 就不動，省 CPU
      tap += dt; const k = tap % 1.6, cell = Math.floor(tap / 1.6);
      const tx = ((cell * 37) % 5 - 2) * 0.012, tz = ((cell * 53) % 7 - 3) * 0.018;
      rb.head.position.x += (rb.gx + tx - rb.head.position.x) * Math.min(1, dt * 8);
      rb.head.position.z += (rb.ez + tz - rb.head.position.z) * Math.min(1, dt * 8);
      rb.beam.position.z = rb.head.position.z;
      rb.head.position.y = rb.y - (k > 1.1 && k < 1.35 ? 0.035 : 0);
    },
  });
})();
