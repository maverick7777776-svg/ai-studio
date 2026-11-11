/* 夜航列車・批次 2 生活車廂：餐車每日菜單與食譜、買菜清單；圖書車功能地圖、搜尋與研究筆記。
   資料只存在這台裝置的瀏覽器（localStorage: train.life.v1），不含任何金鑰。 */
(function () {
  'use strict';
  const KEY = 'train.life.v1';
  const ROUT0 = () => [{ id: 'r1', n: '每週採買：看本週菜單、整理買菜清單', every: 'week', at: 5 }, { id: 'r2', n: '每週回顧：整理研究筆記', every: 'week', at: 6 }, { id: 'r3', n: '每月預算回顧', every: 'month', at: 1 }, { id: 'r4', n: '每月備份：到郵務車匯出備份檔', every: 'month', at: 1 }];
  const blank = () => ({ shop: [], notes: [], tasks: [], routines: ROUT0(), log: [], mail: [], stamps: [], lanterns: [], works: [], brand: null });
  const norm = o => { const b = blank(); o = o && typeof o === 'object' ? o : {}; ['shop', 'notes', 'tasks', 'log', 'mail', 'stamps', 'lanterns', 'works'].forEach(k => { b[k] = Array.isArray(o[k]) ? o[k] : []; }); if (o.brand && typeof o.brand === 'object') b.brand = { name: String(o.brand.name || '我的品牌').slice(0, 20), slogan: String(o.brand.slogan || '').slice(0, 40), pal: (+o.brand.pal | 0), shape: String(o.brand.shape || '圓').slice(0, 2) }; if (Array.isArray(o.routines) && o.routines.length) b.routines = o.routines; return b; };
  const load = () => { try { return norm(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank(); } };
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const taipei = () => { const d = new Date(Date.now() + 8 * 3600e3); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay(), hh: d.getUTCHours(), mm: d.getUTCMinutes(), days: Math.floor((Date.now() + 8 * 3600e3) / 864e5) }; };
  const p2 = n => String(n).padStart(2, '0');
  const ymd = () => { const t = taipei(); return `${t.y}-${p2(t.m)}-${p2(t.d)}`; };
  const stamp = () => { const t = taipei(); return `${ymd()} ${p2(t.hh)}:${p2(t.mm)}`; };
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function logIt(t) { S.log.push({ d: stamp(), t }); if (S.log.length > 300) S.log = S.log.slice(-300); }
  function mailIt(t) { S.mail.push({ d: stamp(), t, read: false }); if (S.mail.length > 100) S.mail = S.mail.slice(-100); }
  const CREW = ['我自己', '乘務員', '廚師', '圖書員', '郵務員', '檢修員'];
  /* 例行事項：照真實台灣日期到期。week 的 at 是星期一起算第幾天（0 到 6），month 的 at 是幾號 */
  function periodKey(r, t) { return r.every === 'week' ? 'w' + Math.floor((t.days + 3) / 7) : 'm' + (t.y * 12 + t.m); }
  function isDue(r, t) { return r.every === 'week' ? ((t.w + 6) % 7) >= r.at : t.d >= r.at; }
  function fire(r, test) { S.tasks.push({ id: uid('t'), t: r.n + (test ? '（測試觸發）' : ''), who: '我自己', due: ymd(), done: false, src: r.id }); mailIt((test ? '測試觸發：' : '例行到期：') + r.n); logIt((test ? '測試觸發例行：' : '例行自動開單：') + r.n); }
  function checkRoutines() { const t = taipei(); let n = 0; S.routines.forEach(r => { const k = periodKey(r, t); if (r.last !== k && isDue(r, t)) { r.last = k; fire(r, false); n++; } }); if (n) save(); return n; }

  /* 食譜：家常菜，份量都是 2 人份 */
  const R = [
    { n: '番茄炒蛋', t: 'main', min: 15, ing: ['番茄 2 顆', '雞蛋 3 顆', '蔥 1 支', '糖 1 小匙', '鹽 1/2 小匙', '番茄醬 1 大匙'], st: ['番茄切塊，蛋加少許鹽打散，蔥切段。', '熱鍋多一點油，蛋液下鍋炒到七分熟先盛起。', '原鍋炒蔥白與番茄，加糖、鹽、番茄醬和 3 大匙水，煮到出汁。', '蛋回鍋拌勻，撒蔥綠起鍋。'] },
    { n: '蒜泥白肉', t: 'main', min: 30, ing: ['豬五花或梅花 300 克', '蒜頭 4 瓣', '醬油膏 2 大匙', '糖 1/2 小匙', '薑 3 片', '米酒 1 大匙', '小黃瓜 1 條'], st: ['冷水放肉、薑片、米酒，煮滾後轉小火煮 20 分鐘，關火再燜 5 分鐘。', '蒜頭磨泥，和醬油膏、糖、1 大匙煮肉的湯拌成醬。', '肉放涼一點再切薄片，小黃瓜切片鋪底。', '淋上蒜泥醬。'] },
    { n: '三杯雞', t: 'main', min: 30, ing: ['去骨雞腿 2 隻', '薑 8 片', '蒜頭 8 瓣', '九層塔 1 把', '麻油 2 大匙', '醬油 2 大匙', '米酒 3 大匙', '冰糖 1 小匙', '辣椒 1 條'], st: ['雞腿切塊。冷鍋下麻油，小火把薑片煸到捲邊。', '加蒜頭、辣椒炒香，雞肉下鍋煎到表面金黃。', '加醬油、米酒、冰糖，蓋鍋中小火燜 10 分鐘。', '開蓋轉大火收汁，起鍋前拌入九層塔。'] },
    { n: '麻婆豆腐', t: 'main', min: 20, ing: ['板豆腐 1 盒', '豬絞肉 100 克', '辣豆瓣醬 1 大匙', '蒜末 1 大匙', '薑末 1 小匙', '醬油 1 小匙', '花椒粉 少許', '蔥花 1 支', '太白粉 1 小匙'], st: ['豆腐切丁，用加了鹽的熱水泡 3 分鐘後瀝乾。', '絞肉炒到變色，加蒜、薑、辣豆瓣醬炒出紅油。', '加 150 毫升水與醬油，放豆腐小火煮 5 分鐘。', '太白粉加水勾薄芡，撒花椒粉與蔥花。'] },
    { n: '滷肉飯', t: 'main', min: 60, ing: ['豬五花絞肉或切丁 300 克', '油蔥酥 3 大匙', '蒜頭 4 瓣', '醬油 4 大匙', '冰糖 1 大匙', '米酒 2 大匙', '白胡椒 少許', '水煮蛋 2 顆', '白飯 2 碗'], st: ['肉下鍋炒到出油微焦，加蒜末炒香。', '加醬油、冰糖、米酒炒到上色，放油蔥酥與白胡椒。', '加水蓋過肉，放入水煮蛋，小火滷 40 分鐘。', '淋在白飯上，配滷蛋。'] },
    { n: '蔥爆牛肉', t: 'main', min: 15, ing: ['牛肉片 200 克', '蔥 4 支', '蒜頭 3 瓣', '醬油 1.5 大匙', '米酒 1 大匙', '糖 1/2 小匙', '太白粉 1 小匙', '辣椒 1/2 條'], st: ['牛肉用 1 大匙醬油、米酒、太白粉抓醃 10 分鐘。', '熱鍋熱油，牛肉大火快炒到七分熟盛起。', '爆香蒜片、蔥白、辣椒。', '牛肉回鍋，加剩下的醬油、糖與蔥綠，大火炒 20 秒起鍋。'] },
    { n: '香煎鮭魚', t: 'main', min: 15, ing: ['鮭魚 2 片', '鹽 1/2 小匙', '黑胡椒 少許', '檸檬 1/4 顆'], st: ['鮭魚擦乾，兩面抹鹽放 10 分鐘，再擦乾一次。', '鍋子燒熱，少許油，魚皮朝下中火煎 3 到 4 分鐘。', '翻面再煎 2 到 3 分鐘，撒黑胡椒。', '上桌擠檸檬汁。'] },
    { n: '瓜仔肉', t: 'main', min: 25, ing: ['豬絞肉 250 克', '脆瓜罐頭 1/2 罐（含 3 大匙醬汁）', '蒜末 1 小匙', '醬油 1 小匙', '白胡椒 少許', '太白粉 1 小匙', '水 3 大匙'], st: ['脆瓜切碎。', '絞肉加脆瓜、醬汁、蒜末、醬油、白胡椒、太白粉和水，同方向攪到有黏性。', '放進深盤壓平，中間壓一個凹洞。', '電鍋外鍋一杯水蒸到跳起。'] },
    { n: '蒜炒高麗菜', t: 'veg', min: 8, ing: ['高麗菜 1/4 顆', '蒜頭 3 瓣', '鹽 1/2 小匙', '米酒 1 小匙'], st: ['高麗菜手撕成片洗淨，蒜頭拍扁。', '熱鍋爆香蒜頭，高麗菜下鍋大火翻炒。', '沿鍋邊淋米酒和 1 大匙水，加鹽，炒到剛軟就起鍋。'] },
    { n: '蒜香地瓜葉', t: 'veg', min: 8, ing: ['地瓜葉 1 把', '蒜頭 3 瓣', '醬油膏 1 大匙', '香油 1 小匙'], st: ['地瓜葉摘嫩葉洗淨。', '水滾加少許鹽與油，地瓜葉燙 40 秒撈起。', '蒜末、醬油膏、香油加 1 大匙燙菜水拌勻，淋上。'] },
    { n: '乾煸四季豆', t: 'veg', min: 15, ing: ['四季豆 250 克', '豬絞肉 50 克', '蒜末 1 大匙', '醬油 1 大匙', '糖 1/2 小匙', '辣椒 1/2 條'], st: ['四季豆去頭尾折段，擦乾。', '多一點油，中火把四季豆煎到表皮起皺後盛起。', '絞肉炒散，加蒜末、辣椒炒香。', '四季豆回鍋，加醬油、糖炒勻。'] },
    { n: '涼拌小黃瓜', t: 'veg', min: 10, ing: ['小黃瓜 2 條', '蒜頭 2 瓣', '鹽 1/2 小匙', '糖 1 小匙', '白醋 1 大匙', '香油 1 小匙', '辣椒 少許'], st: ['小黃瓜拍裂切段，加鹽抓勻放 10 分鐘，倒掉水。', '加蒜末、糖、白醋、香油、辣椒拌勻。', '冰 20 分鐘更入味。'] },
    { n: '菠菜炒蛋', t: 'veg', min: 8, ing: ['菠菜 1 把', '雞蛋 2 顆', '蒜頭 2 瓣', '鹽 1/2 小匙'], st: ['菠菜切段，蛋打散。', '蛋炒到半熟盛起。', '爆香蒜頭，先炒菠菜梗再放葉，加鹽。', '蛋回鍋拌勻。'] },
    { n: '蛤蜊絲瓜', t: 'veg', min: 15, ing: ['絲瓜 1 條', '蛤蜊 300 克（吐沙）', '薑絲 少許', '米酒 1 大匙', '鹽 少許'], st: ['絲瓜去皮切塊。', '少許油炒薑絲，絲瓜下鍋炒到邊緣透明。', '加蛤蜊、米酒，蓋鍋燜到蛤蜊全開。', '試味道再決定要不要加鹽。'] },
    { n: '味噌豆腐湯', t: 'soup', min: 10, ing: ['味噌 2 大匙', '嫩豆腐 1/2 盒', '海帶芽 1 小撮', '蔥花 少許', '柴魚片 1 小把', '水 600 毫升'], st: ['水煮滾放柴魚片，關火泡 2 分鐘後撈掉。', '放豆腐丁與海帶芽，小火煮 2 分鐘。', '關火，味噌用湯勺在湯裡化開（不要再煮滾）。', '撒蔥花。'] },
    { n: '蛋花湯', t: 'soup', min: 8, ing: ['雞蛋 2 顆', '蔥花 1 支', '鹽 1/2 小匙', '白胡椒 少許', '香油 幾滴', '水 600 毫升'], st: ['水煮滾，加鹽。', '轉小火，蛋液繞圈慢慢倒入，等 5 秒再輕輕推開。', '撒蔥花、白胡椒，滴香油。'] },
    { n: '玉米排骨湯', t: 'soup', min: 50, ing: ['排骨 300 克', '玉米 1 根', '紅蘿蔔 1/2 根', '薑 2 片', '鹽 1 小匙', '水 1000 毫升'], st: ['排骨冷水下鍋煮到滾，撈起洗淨。', '換新的水，放排骨、薑片、切段的玉米和紅蘿蔔。', '煮滾後轉小火 40 分鐘。', '最後加鹽。'] },
    { n: '蘿蔔貢丸湯', t: 'soup', min: 25, ing: ['白蘿蔔 1/2 條', '貢丸 6 顆', '芹菜末 1 大匙', '鹽 1/2 小匙', '白胡椒 少許', '水 800 毫升'], st: ['白蘿蔔去皮切塊，冷水下鍋煮滾後小火煮 15 分鐘到透明。', '放貢丸煮到浮起。', '加鹽、白胡椒，撒芹菜末。'] },
    { n: '蛋餅', t: 'bf', min: 10, ing: ['蛋餅皮 2 張', '雞蛋 2 顆', '蔥花 1 支', '鹽 少許', '醬油膏 適量'], st: ['蛋加蔥花與鹽打散。', '少許油，倒入一份蛋液，馬上蓋上餅皮。', '蛋凝固後翻面，把餅皮煎到微焦。', '捲起切段，淋醬油膏。'] },
    { n: '地瓜粥', t: 'bf', min: 35, ing: ['白米 1/2 杯', '地瓜 1 條', '水 900 毫升'], st: ['米洗淨，地瓜去皮切塊。', '米和水煮滾，轉小火煮 10 分鐘。', '放地瓜再煮 15 分鐘，中間攪拌避免黏鍋。', '配醬瓜或荷包蛋。'] },
    { n: '鮪魚蛋吐司', t: 'bf', min: 10, ing: ['吐司 4 片', '鮪魚罐頭 1 罐', '雞蛋 2 顆', '美乃滋 1 大匙', '黑胡椒 少許', '小黃瓜 1/2 條'], st: ['鮪魚瀝掉油水，加美乃滋與黑胡椒拌勻。', '蛋煎成荷包蛋，吐司烤到微焦。', '吐司夾鮪魚、蛋和小黃瓜片。'] },
    { n: '蔥花蛋配白飯', t: 'bf', min: 8, ing: ['雞蛋 3 顆', '蔥 2 支', '鹽 1/4 小匙', '醬油 1 小匙', '白飯 2 碗'], st: ['蛋加蔥花、鹽、醬油打散。', '熱鍋多一點油，蛋液下鍋不要急著動。', '邊緣凝固後往中間推，翻面煎到金黃。'] },
  ];
  const by = t => R.filter(r => r.t === t);
  const pick = (list, seed) => list[((seed % list.length) + list.length) % list.length];
  function menuFor(days) {
    const mains = by('main'), vegs = by('veg'), soups = by('soup'), bfs = by('bf');
    return [
      { slot: '早餐', r: pick(bfs, days) },
      { slot: '午餐', r: pick(mains, days * 3 + 1) },
      { slot: '晚餐主菜', r: pick(mains, days * 3 + 5) },
      { slot: '晚餐青菜', r: pick(vegs, days) },
      { slot: '晚餐湯', r: pick(soups, days) },
    ];
  }
  const todayMenu = () => menuFor(taipei().days);

  /* 功能地圖：每一項的狀態照實寫 */
  const MAP = [
    { car: 0, n: '駕駛室：汽笛', s: 'ok', k: '喇叭 聲音' }, { car: 0, n: '駕駛室：真實台灣時間座鐘', s: 'ok', k: '時間 時鐘' },
    { car: 0, n: '駕駛室：路線圖與舵輪', s: 'b3', k: '路線 車站 規劃' }, { car: 0, n: '駕駛室：油表（模型用量與預算）', s: 'wait', k: '用量 預算 金鑰' },
    { car: 0, n: '觀景圓頂車：乘務員對話（要接 AI）', s: 'wait', k: '角色 對話 記憶' },
    { car: 1, n: '圖書車：功能地圖與搜尋', s: 'ok', k: '導覽 搜尋 地圖' }, { car: 1, n: '圖書車：研究筆記', s: 'ok', k: '筆記 研究卡 記憶' },
    { car: 2, n: '餐車：每日菜單與食譜', s: 'ok', k: '菜單 食譜 煮菜 料理' }, { car: 2, n: '餐車：買菜清單', s: 'ok', k: '買菜 採買 清單' },
    { car: 3, n: '工作車：委託板（任務、到期日、行事曆檔）', s: 'ok', k: '任務 委託 派工 待辦 行事曆 ics' }, { car: 3, n: '工作車：品牌十項工作台與作品櫃', s: 'ok', k: '品牌 標誌 logo 配色 網站 社群 作品集 提案 資訊圖表 商店 計算器 儀表板 動畫 設計' }, { car: 3, n: '工作車：簡報三套（提案、週報、教學）', s: 'ok', k: '簡報 投影片 週報 提案 教學' }, { car: 3, n: '工作車：每週與每月例行（可測試觸發）', s: 'ok', k: '排程 例行 週 月 測試' }, { car: 3, n: '工作車：角色自己執行委託（要接 AI）', s: 'wait', k: '角色 自動 協作 AI' },
    { car: 4, n: '郵務車：信箱（到期與完成通知）', s: 'ok', k: '信 信箱 訊息 通知' }, { car: 4, n: '郵務車：備份匯出與還原（不含金鑰）', s: 'ok', k: '備份 匯出 還原' },
    { car: 5, n: '臥鋪車：角色床位與省電車廂', s: 'b6', k: '休息 省電' },
    { car: 6, n: '唱片車：留聲機試聽與鋼琴', s: 'ok', k: '音樂 唱片' }, { car: 6, n: '全車：音量滑桿與靜音（會記住）', s: 'ok', k: '音量 靜音 聲音' },
    { car: 7, n: '檢修車：逐項狀態報告', s: 'ok', k: '報告 狀態 驗收' }, { car: 7, n: '檢修車：夜間巡檢與省電車廂', s: 'b6', k: '巡檢 省電' },
    { car: 8, n: '守車：行車日誌', s: 'ok', k: '日誌 紀錄 記憶' }, { car: 9, n: '燈籠渡口：下車走月台與棧橋', s: 'ok', k: '車站 下車 探索 月台' }, { car: 9, n: '燈籠渡口：到站戳章（每日打卡）', s: 'ok', k: '戳章 打卡 習慣' }, { car: 9, n: '燈籠渡口：放水燈（今天的一件事）', s: 'ok', k: '水燈 心願 目標' }, { car: 8, n: '其餘三站：便利站、礦坑、空白站', s: 'b6', k: '車站 下車 探索' },
  ];
  const CARN = ['1 號 觀景圓頂車', '2 號 圖書車', '3 號 餐車', '4 號 工作車', '5 號 郵務車', '6 號 臥鋪車', '7 號 唱片車', '8 號 檢修車', '守車', '燈籠渡口'];
  const ST = { ok: ['可以用', 'ok'], wait: ['待串接', 'wait'], b3: ['批次 3', 'todo'], b4: ['批次 4', 'todo'], b5: ['批次 5', 'todo'], b6: ['批次 6', 'todo'] };

  /* 面板：靠右的抽屜，可關，不擋住走道 */
  let panel = null, api = null, view = null;
  function ensure() {
    if (panel) return;
    const css = document.createElement('style');
    css.textContent = `#life{position:fixed;top:0;right:0;bottom:0;width:min(400px,88vw);z-index:6;background:rgba(18,22,20,.93);color:#f4ead2;border-left:1px solid rgba(216,179,106,.45);transform:translateX(102%);transition:transform .25s;display:flex;flex-direction:column;font:15px/1.6 "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;backdrop-filter:blur(6px)}
#life.on{transform:none}#life header{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(216,179,106,.3)}#life header b{flex:1;color:#d8b36a;letter-spacing:.08em;font-size:16px}
#life .body{flex:1;overflow:auto;padding:12px 14px 24px;-webkit-overflow-scrolling:touch}#life button{font:inherit;color:#f4ead2;background:rgba(216,179,106,.14);border:1px solid rgba(216,179,106,.5);border-radius:8px;padding:6px 12px;cursor:pointer}
#life button:hover{background:rgba(216,179,106,.28)}#life button.pri{background:#d8b36a;color:#1a1c18;font-weight:700}#life .tabs{display:flex;gap:6px;padding:8px 14px 0;flex-wrap:wrap}#life .tabs button.on{background:#d8b36a;color:#1a1c18}
#life .row{display:flex;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid rgba(244,234,210,.1)}#life .row .g{flex:1;min-width:0}#life small,#life .dim{color:rgba(244,234,210,.62);font-size:13px}
#life h4{margin:14px 0 4px;color:#d8b36a;font-size:14px;letter-spacing:.06em}#life ol,#life ul{margin:4px 0;padding-left:22px}#life li{margin:3px 0}
#life input[type=text],#life textarea{width:100%;box-sizing:border-box;font:inherit;color:#f4ead2;background:rgba(0,0,0,.35);border:1px solid rgba(216,179,106,.4);border-radius:8px;padding:8px 10px}
#life textarea{min-height:90px;resize:vertical}#life select,#life input[type=date],#life input[type=file]{font:inherit;color:#f4ead2;background:rgba(0,0,0,.35);border:1px solid rgba(216,179,106,.4);border-radius:8px;padding:6px 8px;max-width:100%;color-scheme:dark}#life .tag{font-size:12px;border-radius:99px;padding:1px 9px;border:1px solid;white-space:nowrap}#life .tag.ok{color:#9be0a8;border-color:#9be0a8}#life .tag.wait{color:#f0b46a;border-color:#f0b46a}#life .tag.todo{color:rgba(244,234,210,.6);border-color:rgba(244,234,210,.35)}
#life label.ck{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(244,234,210,.1);cursor:pointer}#life label.ck input{width:20px;height:20px;accent-color:#d8b36a}#life label.ck.done span{text-decoration:line-through;opacity:.5}
#life .bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}`;
    document.head.appendChild(css);
    panel = document.createElement('div'); panel.id = 'life';
    panel.innerHTML = '<header><b></b><button data-a="close" aria-label="關閉">關閉</button></header><div class="tabs"></div><div class="body"></div>';
    document.body.appendChild(panel);
    panel.addEventListener('click', onClick); panel.addEventListener('change', onChange); panel.addEventListener('input', onInput);
    ['pointerdown', 'wheel', 'touchstart'].forEach(ev => panel.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    addEventListener('keydown', e => { if (e.code === 'Escape' && panel.classList.contains('on')) close(); });
  }
  const $b = () => panel.querySelector('.body');
  function open(kind, a) { ensure(); api = a || api; view = { kind }; checkRoutines(); panel.classList.add('on'); render(); }
  function close() { if (panel) { panel.classList.remove('on'); const f = document.activeElement; if (f && panel.contains(f)) f.blur(); } }
  function head(title, tabs, cur) { panel.querySelector('header b').textContent = title; panel.querySelector('.tabs').innerHTML = (tabs || []).map(t => `<button data-a="tab" data-k="${t[0]}" class="${t[0] === cur ? 'on' : ''}">${t[1]}</button>`).join(''); }
  function render() {
    const k = view.kind;
    if (k === 'menu' || k === 'recipe' || k === 'all' || k === 'shop') head('3 號 餐車', [['menu', '今日菜單'], ['all', '全部食譜'], ['shop', `買菜清單${S.shop.filter(i => !i.done).length ? '（' + S.shop.filter(i => !i.done).length + '）' : ''}`]], k === 'recipe' ? view.from : k);
    else if (k === 'board' || k === 'rout') head('4 號 工作車', [['board', `委託板${S.tasks.filter(x => !x.done).length ? '（' + S.tasks.filter(x => !x.done).length + '）' : ''}`], ['rout', '每週每月例行']], k);
    else if (k === 'mail' || k === 'backup') head('5 號 郵務車', [['mail', `信箱${S.mail.filter(x => !x.read).length ? '（' + S.mail.filter(x => !x.read).length + '）' : ''}`], ['backup', '備份']], k);
    else if (k === 'log') head('守車', [['log', '行車日誌']], k);
    else if (k === 'report') head('8 號 檢修車', [['report', '逐項狀態報告']], k);
    else if (k === 'stamp' || k === 'lantern') head('燈籠渡口', [['stamp', `戳章本（${S.stamps.length}）`], ['lantern', `水燈（${S.lanterns.length}）`]], k);
    else head('2 號 圖書車', [['map', '功能地圖'], ['notes', `研究筆記${S.notes.length ? '（' + S.notes.length + '）' : ''}`]], k === 'note' ? 'notes' : k);
    ({ menu: vMenu, all: vAll, recipe: vRecipe, shop: vShop, map: vMap, notes: vNotes, note: vNote, board: vBoard, rout: vRout, mail: vMail, backup: vBackup, log: vLog, stamp: vStamp, lantern: vLantern, report: vReport }[k])();
  }
  function vMenu() {
    const t = taipei(), off = view.off || 0, m = menuFor(t.days + off), d = new Date((t.days + off) * 864e5);
    const label = off === 0 ? '今天' : off === 1 ? '明天' : `${off} 天後`;
    $b().innerHTML = `<div class="dim">${label}　${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日　星期${'日一二三四五六'[d.getUTCDay()]}（台灣時間，每天換菜）</div>` +
      m.map(x => `<div class="row"><div class="g"><small>${x.slot}</small><br>${esc(x.r.n)} <small>約 ${x.r.min} 分鐘</small></div><button data-a="recipe" data-n="${esc(x.r.n)}">食譜</button></div>`).join('') +
      `<div class="bar"><button class="pri" data-a="addday">整天的材料加入買菜清單</button>${off < 6 ? '<button data-a="next">看後一天</button>' : ''}${off > 0 ? '<button data-a="prev">看前一天</button>' : ''}</div><div class="dim">份量都是 2 人份。菜單由日期決定，同一天每次打開都一樣。</div>`;
  }
  function vAll() {
    const g = [['bf', '早餐'], ['main', '主菜'], ['veg', '青菜'], ['soup', '湯']];
    $b().innerHTML = g.map(([t, n]) => `<h4>${n}</h4>` + by(t).map(r => `<div class="row"><div class="g">${esc(r.n)} <small>約 ${r.min} 分鐘</small></div><button data-a="recipe" data-n="${esc(r.n)}">食譜</button></div>`).join('')).join('');
  }
  function vRecipe() {
    const r = R.find(x => x.n === view.n); if (!r) return;
    $b().innerHTML = `<div class="bar"><button data-a="tab" data-k="${view.from || 'menu'}">返回</button></div><h3 style="margin:4px 0;color:#d8b36a">${esc(r.n)}</h3><div class="dim">2 人份，約 ${r.min} 分鐘</div><h4>材料</h4><ul>${r.ing.map(i => `<li>${esc(i)}</li>`).join('')}</ul><h4>做法</h4><ol>${r.st.map(i => `<li>${esc(i)}</li>`).join('')}</ol><div class="bar"><button class="pri" data-a="addone" data-n="${esc(r.n)}">材料加入買菜清單</button></div>`;
  }
  function vShop() {
    const left = S.shop.filter(i => !i.done).length;
    $b().innerHTML = `<div class="row"><div class="g"><input type="text" id="lfAdd" placeholder="自己加一項，例如：牛奶 1 瓶" maxlength="40"></div><button data-a="shopadd">加入</button></div>` +
      (S.shop.length ? S.shop.map((it, i) => `<label class="ck ${it.done ? 'done' : ''}"><input type="checkbox" data-i="${i}" ${it.done ? 'checked' : ''}><span>${esc(it.t)}${it.from ? ` <small>${esc(it.from)}</small>` : ''}</span></label>`).join('') : '<p class="dim">清單是空的。到「今日菜單」或食譜裡按「加入買菜清單」。</p>') +
      `<div class="bar"><button class="pri" data-a="copy">複製清單文字</button><button data-a="cleardone">清掉已買的</button><button data-a="clearall">全部清空</button></div><div class="dim">還有 ${left} 項沒買。清單存在這台裝置的瀏覽器，換裝置不會同步。</div>`;
  }
  function vMap() {
    const q = (view.q || '').trim().toLowerCase();
    const feats = MAP.filter(f => !q || (f.n + f.k + CARN[f.car]).toLowerCase().includes(q));
    const recs = q ? R.filter(r => (r.n + r.ing.join('')).toLowerCase().includes(q)) : [];
    const notes = q ? S.notes.filter(n => (n.t + n.b).toLowerCase().includes(q)) : [];
    const old = document.getElementById('lfQ');
    if (!old) $b().innerHTML = `<input type="text" id="lfQ" placeholder="搜尋功能、食譜、筆記" maxlength="30"><div id="lfRes"></div>`;
    document.getElementById('lfRes').innerHTML =
      (feats.length ? '<h4>功能</h4>' + feats.map(f => `<div class="row"><div class="g">${esc(f.n)}<br><small>${CARN[f.car]}</small></div><span class="tag ${ST[f.s][1]}">${ST[f.s][0]}</span><button data-a="go" data-c="${f.car}">前往</button></div>`).join('') : '') +
      (recs.length ? '<h4>食譜</h4>' + recs.map(r => `<div class="row"><div class="g">${esc(r.n)}</div><button data-a="recipe" data-n="${esc(r.n)}" data-from="all">打開</button></div>`).join('') : '') +
      (notes.length ? '<h4>筆記</h4>' + notes.map(n => `<div class="row"><div class="g">${esc(n.t)}</div><button data-a="note" data-id="${n.id}">打開</button></div>`).join('') : '') +
      (!feats.length && !recs.length && !notes.length ? '<p class="dim">找不到。換個詞試試，例如「買菜」「備份」「音量」。</p>' : '') +
      (!q ? '<p class="dim">「可以用」是現在就能操作的；「批次 N」是之後才接上；「待串接」要等金鑰與預算。</p>' : '');
  }
  function vNotes() {
    $b().innerHTML = `<div class="bar"><button class="pri" data-a="newnote">新增筆記</button></div>` +
      (S.notes.length ? S.notes.slice().reverse().map(n => `<div class="row"><div class="g">${esc(n.t)}<br><small>${n.d}</small></div><button data-a="note" data-id="${n.id}">打開</button></div>`).join('') : '<p class="dim">還沒有筆記。筆記只做研究與紀錄用，存在這台裝置的瀏覽器。</p>');
  }
  function vNote() {
    const n = S.notes.find(x => x.id === view.id) || { t: '', b: '' };
    $b().innerHTML = `<div class="bar"><button data-a="tab" data-k="notes">返回</button></div><h4>標題</h4><input type="text" id="lfT" maxlength="60" value="${esc(n.t)}"><h4>內容</h4><textarea id="lfB" maxlength="4000">${esc(n.b)}</textarea><div class="bar"><button class="pri" data-a="savenote">儲存</button>${view.id ? '<button data-a="delnote">刪除</button>' : ''}</div>`;
  }
  function vBoard() {
    const today = ymd(), open = S.tasks.filter(x => !x.done).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), done = S.tasks.filter(x => x.done).slice(-8).reverse();
    $b().innerHTML = `<h4>新增委託</h4><input type="text" id="lfTk" placeholder="要做什麼，例如：週六前訂好餐廳" maxlength="60"><div class="bar"><select id="lfWho">${CREW.map(c => `<option>${c}</option>`).join('')}</select><input type="date" id="lfDue" min="${today}"><button class="pri" data-a="taskadd">貼上委託板</button></div>` +
      `<h4>進行中</h4>` + (open.length ? open.map(x => `<div class="row"><div class="g">${esc(x.t)}<br><small>${esc(x.who)}${x.due ? '　到期 ' + x.due + (x.due < today ? '（已過期）' : x.due === today ? '（今天）' : '') : ''}</small></div><button data-a="taskdone" data-id="${x.id}">完成</button><button data-a="taskdel" data-id="${x.id}">刪</button></div>`).join('') : '<p class="dim">沒有進行中的委託。</p>') +
      (done.length ? `<h4>最近完成</h4>` + done.map(x => `<div class="row"><div class="g" style="opacity:.6"><s>${esc(x.t)}</s><br><small>${esc(x.who)}　${x.doneAt || ''}</small></div></div>`).join('') : '') +
      `<div class="bar"><button data-a="ics">匯出行事曆檔（.ics）</button></div><div class="dim">有到期日的委託可以匯出，匯入手機或電腦的行事曆。指派給角色目前只是分類：角色自己動手做要接 AI，還是待串接。完成的委託會寫進守車的行車日誌。</div>`;
  }
  function vRout() {
    const t = taipei(), wd = '一二三四五六日';
    $b().innerHTML = `<div class="dim">到期時會自動在委託板開一張單（照真實台灣日期，打開列車時檢查）。「測試觸發」會立刻開一張標明測試的單，不影響正常週期。</div>` +
      S.routines.map(r => `<div class="row"><div class="g">${esc(r.n)}<br><small>${r.every === 'week' ? '每週' + wd[r.at] : '每月 ' + r.at + ' 號'}　${r.last === periodKey(r, t) ? '這期已開單' : isDue(r, t) ? '到期' : '這期還沒到'}</small></div><button data-a="routtest" data-id="${r.id}">測試觸發</button><button data-a="routdel" data-id="${r.id}">刪</button></div>`).join('') +
      `<h4>新增例行</h4><input type="text" id="lfRn" placeholder="例如：每週整理發票" maxlength="40"><div class="bar"><select id="lfRe"><option value="week">每週</option><option value="month">每月</option></select><select id="lfRa">${[0, 1, 2, 3, 4, 5, 6].map(i => `<option value="${i}">星期${wd[i]}</option>`).join('')}</select><button class="pri" data-a="routadd">新增</button></div>`;
  }
  function vMail() {
    const list = S.mail.slice().reverse();
    $b().innerHTML = (list.length ? list.map(m => `<div class="row"><div class="g">${m.read ? '' : '● '}${esc(m.t)}<br><small>${m.d}</small></div></div>`).join('') + '<div class="bar"><button data-a="mailclear">清空信箱</button></div>' : '<p class="dim">沒有信。例行事項到期、委託完成時，這裡會收到通知。</p>') + '<div class="dim">這是列車內的通知，不會寄出真正的電子郵件。</div>';
    if (S.mail.some(m => !m.read)) { S.mail.forEach(m => m.read = true); save(); }
  }
  function vBackup() {
    $b().innerHTML = `<h4>匯出</h4><p class="dim">把買菜清單、筆記、委託、例行、日誌與音量設定存成一個檔案。裡面沒有任何金鑰或密碼。</p><div class="bar"><button class="pri" data-a="export">下載備份檔</button></div><h4>還原</h4><p class="dim">選一個之前下載的備份檔。還原會蓋掉這台裝置現在的資料。</p><input type="file" id="lfFile" accept=".json,application/json"><div id="lfRest" class="bar"></div>`;
  }
  function vLog() {
    const list = S.log.slice().reverse();
    $b().innerHTML = list.length ? list.map(l => `<div class="row"><div class="g">${esc(l.t)}<br><small>${l.d}</small></div></div>`).join('') + '<div class="dim">只留最近 300 筆。</div>' : '<p class="dim">今晚還是空白頁。完成委託、觸發例行、匯出或還原備份，都會記在這裡。</p>';
  }
  function vStamp() {
    const today = ymd(), got = S.stamps.some(x => x.d === today);
    $b().innerHTML = `<div class="bar">${got ? '<span class="dim">今天的章蓋過了，明天再來。</span>' : '<button class="pri" data-a="stamp">蓋今天的到站章</button>'}</div><h4>戳章本</h4>` + (S.stamps.length ? '<div style="display:flex;flex-wrap:wrap;gap:8px">' + S.stamps.slice().reverse().map(x => `<div style="border:2px solid #c8573f;color:#e88a72;border-radius:50%;width:74px;height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;transform:rotate(${(x.d.charCodeAt(9) % 5 - 2) * 4}deg)"><b style="font-size:13px">燈籠渡口</b>${x.d.slice(5)}</div>`).join('') + '</div>' : '<p class="dim">還沒有章。</p>') + `<div class="dim" style="margin-top:12px">一天一枚，照真實台灣日期。可以當成每天上車報到的打卡紀錄，累計 ${S.stamps.length} 天。</div>`;
  }
  function vLantern() {
    $b().innerHTML = `<h4>放一盞水燈</h4><input type="text" id="lfWish" placeholder="寫下今天想完成或想記住的一件事" maxlength="50"><div class="bar"><button class="pri" data-a="lantern">放到河面</button></div>` + (S.lanterns.length ? '<h4>放過的水燈</h4>' + S.lanterns.slice().reverse().map(x => `<div class="row"><div class="g">${esc(x.t)}<br><small>${x.d}</small></div></div>`).join('') : '<p class="dim">河面上原本有六盞別人放的。你每放一盞，河上就多一盞（最多再顯示 24 盞）。</p>') + '<div class="dim">水燈只是你自己的紀錄，不會傳到任何地方。</div>';
  }
  function reportRows() {
    let audio = null; try { audio = JSON.parse(localStorage.getItem('train.audio') || 'null'); } catch (e) { }
    const nW = (S.works || []).length, dn = S.tasks.filter(x => x.done).length;
    return [
      ['1 可探索的世界、功能地圖與搜尋', '可以用', '九節車廂加燈籠渡口可步行；圖書車卡片櫃有功能地圖與搜尋，可直接前往。其餘三站未做。'],
      ['2 音量控制、靜音還原、記住設定', '可以用', audio ? `目前記住的設定：音量 ${Math.round((audio.vol || 0) * 100)}%，${audio.muted ? '靜音' : '未靜音'}。` : '還沒調過音量，所以瀏覽器裡沒有紀錄。'],
      ['3 每日菜單與食譜', '可以用', `22 道食譜，菜單照台灣日期每天換。買菜清單現在 ${S.shop.length} 項。`],
      ['4 品牌十項與簡報三套', '可以用', `工作車製圖桌。每項可輸入、預覽、修改、存檔、下載 HTML；作品櫃現在 ${nW} 件。簡報輸出是 HTML（可列印成 PDF），不是 .pptx。`],
      ['5 角色目標、行動、記憶與兩人協作', '部分', `委託可指派給角色並寫進行車日誌（已完成 ${dn} 張、日誌 ${S.log.length} 筆），但角色不會自己執行或互相協作：這要接 AI，是待串接。`],
      ['6 每週、每月例行可測試觸發', '可以用', `${S.routines.length} 個例行事項，到期自動開單，可按測試觸發。`],
      ['7 備份匯出與還原、不含憑證', '可以用', '郵務車包裹堆。還原前會驗證檔案格式；備份檔不含金鑰或密碼。'],
      ['8 逐項狀態報告', '可以用', '就是這一頁，數字是從這台裝置現在的資料算出來的。'],
      ['其他：油表（模型用量與預算）', '待串接', '需要 API 金鑰與預算，尚未提供。'],
      ['其他：跨裝置同步', '沒有', '資料只在這台裝置的瀏覽器，換裝置要用備份檔搬。'],
      ['其他：實機幀率', '未量測', '雲端沒有顯示卡，需要在電腦與手機按 F 實測。'],
    ];
  }
  function vReport() {
    const tagc = { 可以用: 'ok', 部分: 'wait', 待串接: 'wait', 沒有: 'todo', 未量測: 'todo' };
    $b().innerHTML = `<div class="dim">${stamp()}（台灣時間）產生。照實寫，做不到的也列出來。</div>` + reportRows().map(r => `<div class="row"><div class="g">${esc(r[0])}<br><small>${esc(r[2])}</small></div><span class="tag ${tagc[r[1]]}">${r[1]}</span></div>`).join('') + '<div class="bar"><button class="pri" data-a="reportdl">下載報告（.md）</button></div>';
  }
  function download(name, text, type) { try { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; } catch (e) { return false; } }
  function makeBackup() { let audio = null; try { audio = JSON.parse(localStorage.getItem('train.audio') || 'null'); } catch (e) { } return { app: 'night-train', v: 1, at: stamp(), life: S, audio }; }
  function makeIcs() {
    const ev = S.tasks.filter(x => !x.done && x.due); if (!ev.length) return null;
    const e = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, ' '); const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const next = d => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ''); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//night-train//TW', 'CALSCALE:GREGORIAN'].concat(...ev.map(x => ['BEGIN:VEVENT', 'UID:' + x.id + '@night-train', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + x.due.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + next(x.due), 'SUMMARY:' + e(x.t), 'DESCRIPTION:' + e('夜航列車委託，負責：' + x.who), 'END:VEVENT']), ['END:VCALENDAR']).join('\r\n');
  }
  let pending = null;
  function onFile(f) {
    const box = document.getElementById('lfRest'); pending = null; if (!f) return;
    if (f.size > 2e6) { box.innerHTML = '<span class="dim">檔案太大，不像是這裡的備份檔。</span>'; return; }
    const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result); if (!o || o.app !== 'night-train' || !o.life || typeof o.life !== 'object') throw 0; pending = o; const L = norm(o.life); box.innerHTML = `<span class="dim">備份時間 ${esc(o.at || '不明')}：買菜 ${L.shop.length} 項、筆記 ${L.notes.length} 則、委託 ${L.tasks.length} 張、日誌 ${L.log.length} 筆。</span><button class="pri" data-a="restore">用這個檔還原</button>`; } catch (e) { box.innerHTML = '<span class="dim">這不是夜航列車的備份檔，沒有還原任何東西。</span>'; } };
    rd.onerror = () => { box.innerHTML = '<span class="dim">讀不到這個檔案。</span>'; }; rd.readAsText(f);
  }
  function addIng(names) {
    let n = 0; names.forEach(name => { const r = R.find(x => x.n === name); if (!r) return; r.ing.forEach(t => { if (!S.shop.some(i => i.t === t && i.from === r.n)) { S.shop.push({ t, from: r.n, done: false }); n++; } }); });
    const ok = save(); if (api) api.say(ok ? (n ? `加了 ${n} 項到買菜清單。` : '這些材料已經在清單裡了。') : '存不進瀏覽器，清單這次不會被記住。', 3200);
  }
  function onClick(e) {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'close') return close();
    if (a === 'tab') { view = { kind: b.dataset.k }; return render(); }
    if (a === 'recipe') { view = { kind: 'recipe', n: b.dataset.n, from: b.dataset.from || (view.kind === 'all' ? 'all' : 'menu') }; return render(); }
    if (a === 'next') { view.off = (view.off || 0) + 1; return render(); }
    if (a === 'prev') { view.off = Math.max(0, (view.off || 0) - 1); return render(); }
    if (a === 'addday') { addIng(menuFor(taipei().days + (view.off || 0)).map(x => x.r.n)); return render(); }
    if (a === 'addone') { addIng([b.dataset.n]); return render(); }
    if (a === 'shopadd') { const i = document.getElementById('lfAdd'), t = i.value.trim(); if (t) { S.shop.push({ t, from: '', done: false }); save(); render(); } return; }
    if (a === 'cleardone') { S.shop = S.shop.filter(i => !i.done); save(); return render(); }
    if (a === 'clearall') { if (b.dataset.sure) { S.shop = []; save(); return render(); } b.dataset.sure = 1; b.textContent = '再按一次確定清空'; return; }
    if (a === 'copy') { const txt = S.shop.filter(i => !i.done).map(i => '□ ' + i.t + (i.from ? '（' + i.from + '）' : '')).join('\n') || '（清單是空的）'; const done = ok => api && api.say(ok ? '清單已複製，可以貼到備忘錄或訊息。' : '這個瀏覽器不讓我複製，請手動選取。', 3200); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); else done(false); return; }
    if (a === 'go') { const c = +b.dataset.c; close(); if (api) { if (api.cur() === c) api.say('就在這一節。'); else api.goCar(c, false); } return; }
    if (a === 'taskadd') { const t = document.getElementById('lfTk').value.trim(); if (!t) { api && api.say('先寫要做什麼。'); return; } S.tasks.push({ id: uid('t'), t, who: document.getElementById('lfWho').value, due: document.getElementById('lfDue').value || '', done: false }); logIt('新委託：' + t); save(); return render(); }
    if (a === 'taskdone') { const x = S.tasks.find(k => k.id === b.dataset.id); if (x) { x.done = true; x.doneAt = stamp(); logIt('完成委託：' + x.t + '（' + x.who + '）'); mailIt('委託完成：' + x.t); save(); api && api.say('完成了，已寫進守車的行車日誌。'); } return render(); }
    if (a === 'taskdel') { if (b.dataset.sure) { S.tasks = S.tasks.filter(k => k.id !== b.dataset.id); save(); return render(); } b.dataset.sure = 1; b.textContent = '確定'; return; }
    if (a === 'ics') { const txt = makeIcs(); if (!txt) { api && api.say('沒有帶到期日的進行中委託，沒東西可以匯出。', 3600); return; } const ok = download('night-train-' + ymd() + '.ics', txt, 'text/calendar'); api && api.say(ok ? '行事曆檔已下載，用手機或電腦的行事曆打開就能匯入。' : '這個瀏覽器擋住下載了。', 4200); return; }
    if (a === 'routtest') { const r = S.routines.find(k => k.id === b.dataset.id); if (r) { fire(r, true); save(); api && api.say('已測試觸發，委託板多了一張標明測試的單。', 3800); } return render(); }
    if (a === 'routdel') { if (b.dataset.sure) { S.routines = S.routines.filter(k => k.id !== b.dataset.id); if (!S.routines.length) S.routines = []; save(); return render(); } b.dataset.sure = 1; b.textContent = '確定'; return; }
    if (a === 'routadd') { const n = document.getElementById('lfRn').value.trim(); if (!n) return; const ev = document.getElementById('lfRe').value, at = +document.getElementById('lfRa').value; S.routines.push({ id: uid('r'), n, every: ev, at: ev === 'week' ? at : Math.max(1, Math.min(28, at + 1)) }); save(); return render(); }
    if (a === 'mailclear') { S.mail = []; save(); return render(); }
    if (a === 'export') { logIt('匯出備份'); save(); const ok = download('night-train-backup-' + ymd() + '.json', JSON.stringify(makeBackup(), null, 1), 'application/json'); api && api.say(ok ? '備份檔已下載。裡面沒有金鑰或密碼。' : '這個瀏覽器擋住下載了。', 4000); return; }
    if (a === 'restore') { if (!pending) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '再按一次：蓋掉現在的資料'; return; } S = norm(pending.life); logIt('從備份還原（備份時間 ' + (pending.at || '不明') + '）'); const ok = save(); if (pending.audio && typeof pending.audio === 'object') { try { localStorage.setItem('train.audio', JSON.stringify({ muted: !!pending.audio.muted, vol: +pending.audio.vol || 0 })); } catch (e) { } } pending = null; api && api.say(ok ? '還原好了。音量設定下次開啟時生效。' : '存不進瀏覽器，還原沒有成功。', 4200); view = { kind: 'log' }; return render(); }
    if (a === 'stamp') { const d = ymd(); if (!S.stamps.some(x => x.d === d)) { S.stamps.push({ d, st: '燈籠渡口' }); logIt('到站蓋章：燈籠渡口'); save(); api && api.say('蓋好了，燈籠渡口的章。'); } return render(); }
    if (a === 'lantern') { const t = document.getElementById('lfWish').value.trim(); if (!t) { api && api.say('先寫一句話再放。'); return; } S.lanterns.push({ d: stamp(), t }); logIt('放了一盞水燈：' + t); save(); api && api.say('水燈順著河漂出去了。'); return render(); }
    if (a === 'reportdl') { const txt = '# 夜航列車 逐項狀態報告\n\n產生時間：' + stamp() + '（台灣時間）\n\n| 項目 | 狀態 | 說明 |\n|---|---|---|\n' + reportRows().map(r => '| ' + r.join(' | ') + ' |').join('\n') + '\n'; logIt('產生狀態報告'); save(); const ok = download('night-train-report-' + ymd() + '.md', txt, 'text/markdown'); api && api.say(ok ? '報告已下載。' : '這個瀏覽器擋住下載了。'); return; }
    if (a === 'newnote') { view = { kind: 'note', id: null }; return render(); }
    if (a === 'note') { view = { kind: 'note', id: b.dataset.id }; return render(); }
    if (a === 'savenote') { const t = document.getElementById('lfT').value.trim() || '未命名筆記', bd = document.getElementById('lfB').value; const tp = taipei(), d = `${tp.y}-${String(tp.m).padStart(2, '0')}-${String(tp.d).padStart(2, '0')}`; const n = S.notes.find(x => x.id === view.id); if (n) { n.t = t; n.b = bd; n.d = d; } else S.notes.push({ id: 'n' + Date.now().toString(36), t, b: bd, d }); const ok = save(); if (api) api.say(ok ? '筆記存好了。' : '存不進瀏覽器，這次不會被記住。'); view = { kind: 'notes' }; return render(); }
    if (a === 'delnote') { if (b.dataset.sure) { S.notes = S.notes.filter(x => x.id !== view.id); save(); view = { kind: 'notes' }; return render(); } b.dataset.sure = 1; b.textContent = '再按一次確定刪除'; return; }
  }
  function onChange(e) { const c = e.target; if (c.id === 'lfFile') return onFile(c.files[0]); if (c.id === 'lfRe') { const wd = '一二三四五六日', ra = document.getElementById('lfRa'); ra.innerHTML = c.value === 'week' ? [0, 1, 2, 3, 4, 5, 6].map(i => `<option value="${i}">星期${wd[i]}</option>`).join('') : Array.from({ length: 28 }, (_, i) => `<option value="${i}">${i + 1} 號</option>`).join(''); return; } if (c.type === 'checkbox' && c.dataset.i != null) { S.shop[+c.dataset.i].done = c.checked; save(); render(); } }
  function onInput(e) { if (e.target.id === 'lfQ') { view.q = e.target.value; vMap(); } }

  checkRoutines();
  window.TRAIN_LIFE = { open, close, todayMenu, _backup: makeBackup, _ics: makeIcs, _restore: o => { S = norm(o.life); save(); }, unread: () => S.mail.filter(m => !m.read).length, lanternCount: () => Math.min(24, S.lanterns.length), _save: msg => { if (msg) logIt(msg); return save(); }, _stamp: stamp, _ymd: ymd, _download: download, _report: reportRows, isOpen: () => !!(panel && panel.classList.contains('on')), _recipes: R, _state: () => S };
})();
