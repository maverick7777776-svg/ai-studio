/* 餘裕之境 AI 虛擬工作室：3D 辦公大樓（主場景）
 * 全部由程式組出來（Three.js r160.1 UMD，放在 vendor/，file:// 可直接開）。
 * 沒有用任何外部模型或圖檔；漫畫符號與表情都是 canvas 即時畫的。
 */
(function () {
'use strict';
const T = THREE;

/* ===================== 角色名冊：人數與部門讀 roster.js（由 roles/*.json 產生），這裡只放外觀 ===================== */
const DEPTS = [
  { id: 'project', name: '引航室', color: 0x8cc3ee, css: '#8cc3ee', col: 0, row: 0 },
  { id: 'direct', name: '行主陽台', color: 0xe8c36a, css: '#e8c36a', col: 1, row: 0 },
  { id: 'rnd', name: '墨工房', color: 0x6fd3b8, css: '#6fd3b8', col: 2, row: 0 },
  { id: 'quality', name: '驗圖檯', color: 0x9a7bd6, css: '#9a7bd6', col: 0, row: 1 },
  { id: 'design', name: '繪籤房', color: 0xf0a3c0, css: '#f0a3c0', col: 1, row: 1 },
  { id: 'intel', name: '契檯', color: 0xe6b56b, css: '#e6b56b', col: 2, row: 1 },
  { id: 'fin', name: '金融辦公室', color: 0x5fc39a, css: '#5fc39a', col: 1, row: 2 },
];
const C = {
  cream: 0xf4ecdc, cream2: 0xe8dbc2, wall: 0xf7f0e3, black: 0x2a2731, ink: 0x1d1b22, purple: 0x9a7bd6, lav: 0xc9b5f3,
  skin: 0xf9dccb, gold: 0xe8c36a, white: 0xfbf8f2, sage: 0x9cbfa5, sage2: 0x7fa58c, wood: 0xc99b6d, wood2: 0x9c7250,
  teal: 0x46d9c0, grey: 0x8b8796, pink: 0xf3a6c4, brown: 0x6e4b3b, silver: 0xc9ccd6, red: 0xe35d6a, sky: 0x9cc7f0,
};
// hair: spiky/bob/long/bun/short ； outfit: jacket/hoodie/robe ； hat: 頭上配件 ； glasses ； prop: 招牌道具
const LOOKS = [
  { id: 'boss', name: '大掌錨', post: '老闆', dept: 'direct', lead: 1, hair: 'short', hc: C.ink, outfit: 'jacket', top: 0x1f2f5c, hat: 'chipclip', prop: 'qlaptop' },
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
  // 掌杓人：矮壯、白廚師服、橘圍裙下襬過膝、頭巾在後腦打大結、腰後掛一支用到發黑的長柄湯杓；站在 6F 咖啡吧的爐台，不坐辦公桌
  { id: 'chef', name: '掌杓人', post: '廚師', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'apron', top: C.white, apron: 0xd9622b, hat: 'kerchief', prop: 'ladle', stout: 1, station: 'stove' },
  { id: 'facility', name: '巡脈人', post: '機電值班工程師', dept: 'direct', hair: 'short', hc: C.brown, outfit: 'jacket', top: 0x3a4250, hat: 'hardhat', prop: 'clipboard' },
  { id: 'fin-research', name: '點島客', post: '股票研究員', dept: 'fin', hair: 'spiky', hc: C.lav, outfit: 'hoodie', top: C.purple, prop: 'telescope' },
  // 2026-11-24 第一批新角色：照 Quan 核准的定裝圖（reference/art/new-roles/12-lineup.png）調外形
  { id: 'guard', name: '留燈人', post: '大樓管理員（保全）', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'jacket', top: 0x2f3d5c, hat: 'captain', prop: 'lantern' },
  { id: 'curator', name: '懸卷師', post: '策展人', dept: 'design', hair: 'bun', hc: C.ink, outfit: 'jacket', top: 0x5f5a58, prop: 'scroll' },
  { id: 'mailclerk', name: '接舷人', post: '收發員', dept: 'direct', hair: 'spiky', hc: C.ink, outfit: 'jacket', top: 0xd9cfb8, prop: 'clipboard', stout: 1 },
  { id: 'instructor', name: '授槳人', post: 'AI 講師', dept: 'direct', hair: 'spiky', hc: C.ink, outfit: 'jacket', top: C.white, prop: 'pencil' },
  { id: 'coach', name: '領浪師', post: '健身教練', dept: 'direct', hair: 'spiky', hc: C.ink, outfit: 'jacket', top: 0x26c6da, hat: 'bandana', prop: 'clipboard' },
  { id: 'librarian', name: '索典人', post: '研究圖書館員', dept: 'intel', hair: 'bob', hc: C.ink, outfit: 'hoodie', top: 0x6e5a8a, glasses: 1, prop: 'quill' },
  { id: 'audio', name: '磨音匠', post: '錄音與混音工程師', dept: 'design', hair: 'spiky', hc: C.ink, outfit: 'hoodie', top: C.black, hat: 'headset', prop: 'note' },
  { id: 'barista', name: '萃杯人', post: '咖啡師', dept: 'direct', hair: 'bun', hc: C.ink, outfit: 'apron', top: 0x4f5a3a, apron: 0x3f6b4b, prop: 'cup' },
  { id: 'souschef', name: '點鮮人', post: '副主廚（驗收與備料）', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'apron', top: C.white, apron: 0x5a8fa3, hat: 'tall', prop: 'clipboard', station: 'counter' },
  { id: 'hygiene', name: '驗溫司', post: '食品衛生管理員', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'robe', top: C.white, hat: 'tall', prop: 'clipboard', station: 'counter' },
  { id: 'dietitian', name: '衡食師', post: '營養師', dept: 'direct', hair: 'bob', hc: C.ink, outfit: 'hoodie', top: 0xf0d98a, prop: 'scale' },
  { id: 'cleaner', name: '拂塵人', post: '清潔員', dept: 'direct', hair: 'bun', hc: C.ink, outfit: 'jacket', top: 0x8e8a80, hat: 'bandana', prop: 'mug' },
  { id: 'gardener', name: '養根人', post: '園藝師', dept: 'direct', hair: 'short', hc: C.brown, outfit: 'jacket', top: 0xa58f5f, hat: 'beret', prop: 'flask', stout: 1 },
  { id: 'receptionist', name: '迎帆人', post: '櫃台接待', dept: 'direct', hair: 'long', hc: C.ink, outfit: 'jacket', top: C.cream, hat: 'headset', prop: 'phone' },
  { id: 'eventplanner', name: '張燈客', post: '活動企劃', dept: 'design', hair: 'spiky', hc: C.brown, outfit: 'jacket', top: 0xe07a4a, hat: 'headset', prop: 'flag' },
  { id: 'parking', name: '引車人', post: '停車場管理員', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'jacket', top: 0xf08a2a, hat: 'cap', prop: 'flag', stout: 1 },
  { id: 'storekeeper', name: '守倉人', post: '倉管', dept: 'direct', hair: 'bun', hc: C.brown, outfit: 'apron', top: C.cream, apron: 0x3a4a6a, prop: 'clipboard' },
  { id: 'avtech', name: '連幕師', post: '會議室視聽技術員', dept: 'direct', hair: 'spiky', hc: C.ink, outfit: 'jacket', top: 0x2a2a30, prop: 'phone' },
  { id: 'ta', name: '陪練客', post: '實作助教', dept: 'direct', hair: 'bun', hc: C.brown, outfit: 'hoodie', top: 0x7a6a8a, prop: 'pencil' },
  { id: 'devicelab', name: '試機匠', post: '裝置相容性測試工程師', dept: 'quality', hair: 'short', hc: C.ink, outfit: 'jacket', top: 0x3a3a38, glasses: 1, prop: 'phone' },
  { id: 'photographer', name: '捕光人', post: '攝影師', dept: 'design', hair: 'bun', hc: C.ink, outfit: 'jacket', top: 0x8a7a5a, prop: 'telescope' },
  { id: 'colorist', name: '染幀師', post: '剪輯調色師', dept: 'design', hair: 'bob', hc: C.purple, outfit: 'hoodie', top: 0x4a4a52, glasses: 1, prop: 'chart' },
  { id: 'community', name: '理座人', post: '共享空間經理', dept: 'direct', hair: 'bun', hc: C.brown, outfit: 'hoodie', top: 0x6e5040, prop: 'bigmug', glasses: 1 },
  { id: 'nurse', name: '守息師', post: '職場護理師', dept: 'direct', hair: 'bob', hc: C.ink, outfit: 'robe', top: 0xc9dcef, prop: 'flask' },
  { id: 'hr', name: '排班司', post: '人力資源專員', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'jacket', top: 0x6d5a8a, glasses: 1, prop: 'scroll' },
  { id: 'safety', name: '防險人', post: '職業安全衛生管理員', dept: 'direct', hair: 'short', hc: C.brown, outfit: 'jacket', top: 0xe8d23a, hat: 'hardhat', prop: 'clipboard', stout: 1 },
  { id: 'pastry', name: '揉糖人', post: '甜點師', dept: 'direct', hair: 'bun', hc: C.brown, outfit: 'apron', top: C.white, apron: 0xe8a0b0, hat: 'tall', prop: 'scale', station: 'counter' },
  { id: 'linecook', name: '掌火手', post: '熱廚廚師（大量烹調）', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'apron', top: C.black, apron: 0xb5452e, hat: 'kerchief', prop: 'ladle', stout: 1, station: 'stove' },
  { id: 'steward', name: '淨盤人', post: '洗滌與器具管理員', dept: 'direct', hair: 'short', hc: C.ink, outfit: 'apron', top: 0xd8dde0, apron: 0x2a2a2a, prop: 'cup', station: 'counter', hat: 'cap' },
  { id: 'housekeeper', name: '理宅人', post: '居家管家', dept: 'direct', hair: 'bun', hc: C.brown, outfit: 'jacket', top: 0x6e5040, prop: 'lantern' },
];
// 名冊有、外觀表沒有的新角色：依 id 穩定地挑一套外觀，不會因為新增職位就少一個小人
function autoLook(id) {
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pick = (a, k) => a[(h >>> k) % a.length];
  return { hair: pick(['spiky', 'bob', 'long', 'bun', 'short'], 0), hc: pick([C.ink, C.brown, C.purple, C.lav], 3), outfit: pick(['jacket', 'hoodie', 'robe'], 6),
    top: pick([C.cream, C.black, C.purple, C.white, C.lav], 9), prop: pick(['mug', 'clipboard', 'pencil', 'scroll'], 12) };
}
const ROSTER = Array.isArray(window.__ROSTER__) && window.__ROSTER__.length ? window.__ROSTER__ : null;
const ROLES = ROSTER
  ? ROSTER.filter(r => DEPTS.some(d => d.id === r.dept)).map(r => ({ ...(LOOKS.find(x => x.id === r.id) || autoLook(r.id)), id: r.id, name: r.name, post: r.post, dept: r.dept, lead: r.lead ? 1 : 0, sup: r.sup || null, skills: r.skills || [], tools: r.tools || [], mind: r.mind || null, voice: r.voice || null }))
  : LOOKS;

/* 職場動漫典型：與 roles/library/tropes.json、roles/<id>.json 的 quirks 一致（npm run serve 時以 /data.json 為準） */
const TROPES = {
  'overworked': { n: '社畜過勞型', say: '沒事，我還可以', fav: ['focus', 'soul-leaving', 'energy-drink'] },
  'slacker-pro': { n: '摸魚高手', say: '我這是在蒐集靈感', fav: ['watch-show', 'solitaire', 'mobile-game', 'online-shopping'] },
  'airhead-rookie': { n: '天然呆新人', say: '欸，那我們為什麼要做這個？', fav: ['peek-reaction', 'angel-devil'] },
  'sharp-tongued-boss': { n: '毒舌上司', say: '這不叫完成，這叫交差', fav: ['menacing', 'glasses-glint'] },
  'smiling-dark-boss': { n: '笑臉黑心老闆', say: '沒關係喔，我們慢慢來（笑）', fav: ['menacing', 'peek-boss', 'x-darksmile'] },
  'mysterious-senior': { n: '神祕前輩', say: '……你看第 42 行', fav: ['glasses-glint', 'pineapple-cake', 'x-vanish'] },
  'meeting-forever': { n: '永遠在開會的主管', say: '我們先開個短會對齊一下', fav: ['whiteboard', 'sticky-notes', 'x-meeting'] },
  'caffeine-addict': { n: '咖啡成癮者', say: '等我先續一杯', fav: ['coffee-first', 'energy-drink', 'boba'] },
  'hot-blooded': { n: '熱血笨蛋', say: '交給我！今天就做完！', fav: ['fired-up', 'headphones'] },
  'tsundere': { n: '傲嬌', say: '哼，我只是剛好順手而已', fav: ['peek-reaction', 'stamp-fist', 'x-tsundere'] },
  'chuuni': { n: '中二病', say: '這個錯誤……被我封印了', fav: ['chant', 'glasses-glint', 'x-chuuni'] },
  'gossip-hub': { n: '八卦情報站', say: '我跟你說，聽說喔……', fav: ['pantry-gossip', 'anime-chat'] },
  'perfectionist': { n: '完美主義潔癖', say: '再對齊一次就好', fav: ['sticky-notes', 'focus'] },
  'deadpan': { n: '面癱吐槽役', say: '……所以重點是？', fav: ['glasses-glint', 'onigiri'] },
  'snack-hoarder': { n: '零食倉庫', say: '要不要來一包？', fav: ['pineapple-cake', 'oden', 'onigiri'] },
  'doom-sayer': { n: '悲觀預言家', say: '我先說喔，這一定會出事', fav: ['sweat', 'spiral-eyes', 'chant'] },
  'rule-lawyer': { n: '規章背誦機', say: '根據第三條第二款……', fav: ['glasses-glint', 'whiteboard'] },
  'plant-whisperer': { n: '植物系', say: '多肉說今天適合慢慢來', fav: ['rooftop-cat', 'boba', 'x-zen'] },
};
const QUIRKS = {
  analyst: ['caffeine-addict', 'doom-sayer'], architect: ['mysterious-senior', 'deadpan'], artist: ['slacker-pro'], awakener: ['chuuni', 'plant-whisperer'],
  boss: ['smiling-dark-boss'], chef: ['tsundere'], builder: ['overworked', 'caffeine-addict'], copywriter: ['chuuni'], finance: ['tsundere'], frontend: ['perfectionist'],
  gatekeeper: ['sharp-tongued-boss', 'rule-lawyer'], growth: ['hot-blooded', 'gossip-hub'], inventory: ['deadpan'], legal: ['rule-lawyer', 'deadpan'],
  manager: ['meeting-forever', 'caffeine-addict'], product: ['airhead-rookie'], proposal: ['hot-blooded'], researcher: ['slacker-pro'], reviewer: ['rule-lawyer'],
  secretary: ['gossip-hub', 'snack-hoarder'], support: ['overworked'], tester: ['doom-sayer'], ux: ['plant-whisperer', 'perfectionist'], verifier: ['tsundere'], composer: ['snack-hoarder'],
  guard: ['mysterious-senior'], curator: ['gossip-hub'], mailclerk: ['snack-hoarder'], instructor: ['hot-blooded'], coach: ['hot-blooded'], librarian: ['rule-lawyer'], audio: ['slacker-pro'],
  barista: ['caffeine-addict'], souschef: ['overworked'], hygiene: ['sharp-tongued-boss'], dietitian: ['tsundere'], cleaner: ['chuuni'], gardener: ['plant-whisperer'],
  receptionist: ['gossip-hub'], eventplanner: ['hot-blooded'], parking: ['airhead-rookie'], storekeeper: ['snack-hoarder'], avtech: ['mysterious-senior'], ta: ['airhead-rookie'],
  devicelab: ['doom-sayer'], photographer: ['slacker-pro'], colorist: ['chuuni'], community: ['meeting-forever'], nurse: ['smiling-dark-boss'], hr: ['rule-lawyer'],
  safety: ['sharp-tongued-boss'], pastry: ['tsundere'], linecook: ['hot-blooded'], steward: ['overworked'], housekeeper: ['plant-whisperer'],
};

/* 各職業招牌動作 */
const SIG = {
  boss: { n: '一舵定航', say: '全員，轉舵！', m: 'turn', fx: ['focus', 'sparkle'], bubble: 'shout' },
  chef: { n: '一鍋知人', say: '吃了再說。', m: 'raise', fx: ['sparkle'] },
  guard: { n: '一燈守門', say: '請問您找哪一位？', m: 'raise', fx: ['glint'] },
  curator: { n: '一牆成章', say: '這件，要掛在眼睛的高度。', m: 'frame', fx: ['sparkle'] },
  mailclerk: { n: '一件不落', say: '簽收一下喔。', m: 'point', fx: ['num'] },
  instructor: { n: '一槳一課', say: '你試試看？', m: 'point', fx: ['q', 'sparkle'] },
  coach: { n: '領浪一課', say: '再一下！', m: 'raise', fx: ['sweat', 'sparkle'] },
  librarian: { n: '一問見典', say: '出處在這裡。', m: 'eye', fx: ['glint'] },
  audio: { n: '一耳定響', say: '先量一下。', m: 'headset', fx: ['note'] },
  barista: { n: '一杯醒時', say: '今天想醒，還是想歇？', m: 'raise', fx: ['sparkle', 'heart'] },
  souschef: { n: '一庫知鮮', say: '標籤貼了嗎？', m: 'point', fx: ['num'] },
  hygiene: { n: '一表守潔', say: '洗手了嗎？二十秒。', m: 'eye', fx: ['focus', 'ex'] },
  dietitian: { n: '一盤見衡', say: '這週吃到幾種顏色了？', m: 'raise', fx: ['sparkle'] },
  cleaner: { n: '一拂四色', say: '小心地滑。', m: 'sweep', fx: ['sparkle'] },
  gardener: { n: '一土知天', say: '先摸摸土。', m: 'pour', fx: ['splash'] },
  receptionist: { n: '一句迎港', say: '我幫您帶路。', m: 'bow', fx: ['sparkle'] },
  eventplanner: { n: '一夜張燈', say: '那雨備呢？', m: 'wave', fx: ['speed'], bubble: 'shout' },
  parking: { n: '一棒引航', say: '慢慢來，往左打。', m: 'wave', fx: ['speed'] },
  storekeeper: { n: '一倉不空', say: '單子填了嗎？', m: 'point', fx: ['num'] },
  avtech: { n: '一幕即連', say: '測過了。', m: 'point', fx: ['glint'] },
  ta: { n: '一步陪練', say: '你剛剛那步是對的。', m: 'point', fx: ['heart'] },
  devicelab: { n: '一機百面', say: '換一台看看。', m: 'eye', fx: ['ex'] },
  photographer: { n: '一光成像', say: '等一下，光還沒到。', m: 'frame', fx: ['glint', 'sparkle'] },
  colorist: { n: '一格調心', say: '早兩格。', m: 'eye', fx: ['focus'] },
  community: { n: '一座引緣', say: '來，我介紹一下。', m: 'wave', fx: ['heart'] },
  nurse: { n: '一息守護', say: '你今天睡幾小時？', m: 'raise', fx: ['heart'] },
  hr: { n: '一表排班', say: '這樣排會超時。', m: 'point', fx: ['num'] },
  safety: { n: '一眼見險', say: '這裡有危險，先停一下。', m: 'point', fx: ['ex'], bubble: 'shout' },
  pastry: { n: '一克成甜', say: '秤一下。', m: 'raise', fx: ['sparkle', 'heart'] },
  linecook: { n: '一爐百人', say: '火候到了！', m: 'raise', fx: ['impact'], bubble: 'shout' },
  steward: { n: '一盤無痕', say: '這個缺角，換掉。', m: 'raise', fx: ['splash'] },
  housekeeper: { n: '一物一家', say: '這個，放回它的家。', m: 'bow', fx: ['sparkle'] },
  secretary: { n: '掌燈照案', say: '這份我替您標好重點了。', m: 'raise', fx: ['sparkle'] },
  awakener: { n: '點靈', say: '醒來吧，新同事。', m: 'raise', fx: ['focus', 'sparkle', 'sparkle2'] },
  manager: { n: '揮旗排舟', say: '第三艘，出發！', m: 'wave', fx: ['speed'], bubble: 'shout' },
  product: { n: '問到底', say: '所以使用者真正要的是？', m: 'point', fx: ['q', 'q2'] },
  proposal: { n: '迎港一揖', say: '這是為您量身打造的方案。', m: 'bow', fx: ['sparkle'] },
  support: { n: '熱線不打烊', say: '您好～關口守為您服務♪', m: 'headset', fx: ['note', 'heart'] },
  architect: { n: '推眼鏡', say: '這個架構……有破綻。', m: 'glasses', fx: ['glint', 'focus'] },
  frontend: { n: '揚帆一刷', say: '畫面，換新帆！', m: 'sweep', fx: ['speed', 'sparkle'] },
  builder: { n: '龍骨敲打', say: '鏘！鏘！再加固一層。', m: 'hammer', fx: ['impact', 'star'] },
  gatekeeper: { n: '一印千帆', say: '此舟，可入霧關外。', m: 'slam', fx: ['focus', 'impact'], bubble: 'shout' },
  inventory: { n: '點艙', say: '一、二、三……少一箱！', m: 'point', fx: ['num'] },
  verifier: { n: '照艙鏡', say: '鏡子不會說謊。', m: 'eye', fx: ['glint', 'sparkle'] },
  tester: { n: '試水', say: '下水看看會不會漏！', m: 'pour', fx: ['splash'] },
  reviewer: { n: '驗木凝視', say: '這一行，有蛀蟲。', m: 'eye', fx: ['focus', 'ex'] },
  legal: { n: '契紋封印', say: '第七條，請再看一次。', m: 'bow', fx: ['glint'] },
  ux: { n: '比框構圖', say: '這個角度，剛剛好。', m: 'frame', fx: ['sparkle'] },
  artist: { n: '紙紋揮毫', say: '紫色，再多一點！', m: 'sweep', fx: ['splash', 'sparkle'] },
  copywriter: { n: '吟籤', say: '一句話，要讓人記一輩子。', m: 'chest', fx: ['note', 'flower'] },
  growth: { n: '放燈', say: '飛高一點，讓更多人看到！', m: 'raise', fx: ['sparkle', 'heart'] },
  analyst: { n: '數浪推演', say: '浪，下週會轉向。', m: 'frame', fx: ['speed'] },
  researcher: { n: '遠望', say: '東南方，有新船。', m: 'eye', fx: ['ex'] },
  finance: { n: '秤銀', say: '這筆，不划算。', m: 'raise', fx: ['coin'] },
  composer: { n: '潮音指揮', say: '這一段，要像浪一樣慢慢湧上來。', m: 'raise', fx: ['note', 'sparkle'] },
  'fin-chief': { n: '觀潮定盤', say: '先看大局，再看細節。', m: 'raise', fx: ['sparkle'] },
  'fin-model': { n: '模型對帳', say: '假設改一格，估值差多少？', m: 'raise', fx: ['sweat', 'sparkle'] },
  'fin-research': { n: '摘星選股', say: '這家的法說會有重點。', m: 'raise', fx: ['star'] },
};

/* ===================== 子狀態庫 =====================
 * base：四個主狀態 working 工作中 / waiting 等待 / done 完成 / error 錯誤
 * seat：chair 坐著、stand 站在座位旁、floor 倒地、walk 走出門、ghost 消失
 */
const BASE = {
  working: { n: '工作中', c: '#46d9c0' }, waiting: { n: '等待', c: '#e8c36a' },
  done: { n: '完成', c: '#9fd36b' }, error: { n: '錯誤', c: '#ff6b7d' },
};
const STATES = [
  // ---- 工作中（17） ----
  { k: 'focus', b: 'working', kind: '日常', pose: 'typing', n: '埋頭苦幹', d: '埋頭苦幹，鍵盤冒煙', say: '嗯嗯……這樣寫。', seat: 'chair', face: 'focus', fx: ['steam', 'speed'] },
  { k: 'headphones', b: 'working', kind: '日常', pose: 'typing-headphones', n: '戴耳機進入心流', d: '戴著耳機進入心流，周圍出現閃亮集中線', say: '（♪～）', seat: 'chair', face: 'focus', fx: ['focus', 'note', 'sparkle'], hat2: 'headphones' },
  { k: 'fired-up', b: 'working', kind: '日常', pose: 'typing-fired-up', n: '熱血模式', d: '背後燃起熊熊火焰，進入熱血模式', say: '燃起來了啊啊啊！', seat: 'chair', face: 'fire', fx: ['flame', 'speed'], bubble: 'shout' },
  { k: 'chant', b: 'working', kind: '日常', pose: 'praying-at-screen', n: '對電腦唸咒', d: '對著電腦小聲唸咒語：拜託這次要過', say: '拜託這次要過……', seat: 'chair', face: 'pray', fx: ['sparkle', 'sparkle2'] },
  { k: 'whiteboard', b: 'working', kind: '日常', pose: 'whiteboard', n: '白板畫天書', d: '在白板上畫了一張只有自己看得懂的圖', say: '所以，這樣就很清楚了吧？', seat: 'stand', face: 'smug', fx: ['q2'], prop2: 'whiteboard' },
  { k: 'pen-spin', b: 'working', kind: '日常', pose: 'pen-spin', n: '轉筆', d: '邊工作邊轉筆，第 47 次掉到地上', say: '第 47 次……', seat: 'chair', face: 'think', fx: ['speed'], hold: 'pen' },
  { k: 'glasses-glint', b: 'working', kind: '日常', pose: 'glasses-glint', n: '推眼鏡反光', d: '推了一下眼鏡，鏡片反光：「原來如此」', say: '原來如此。', seat: 'chair', face: 'smug', fx: ['glint', 'glint2'], glasses: 1 },
  { k: 'sticky-notes', b: 'working', kind: '日常', pose: 'sticky-notes', n: '便利貼海', d: '便利貼貼滿螢幕邊框，最後連自己身上都貼了一張', say: '這張貼哪……啊，貼我自己。', seat: 'chair', face: 'dot', fx: ['sticky', 'sticky2', 'sticky3'] },
  { k: 'peek-boss', b: 'working', kind: '摸魚', pose: 'slack-peek', n: '偷瞄主管', d: '一邊摸魚一邊偷瞄主管座位', say: '（主管……還在嗎……）', seat: 'chair', face: 'side', fx: ['sweat'], hold: 'phone' },
  { k: 'watch-show', b: 'working', kind: '摸魚', pose: 'watch-show', n: '偷追番', d: '螢幕角落開著一集追番，聲音調到最小', say: '嗚嗚，這集太好哭了……', seat: 'chair', face: 'teary', fx: ['heart'], hold: 'tablet' },
  { k: 'solitaire', b: 'working', kind: '摸魚', pose: 'fake-busy', n: '假裝很忙玩接龍', d: '打開試算表假裝很忙，其實在玩接龍', say: '（嚴肅地看著試算表）', seat: 'chair', face: 'focus', fx: ['cards'] },
  { k: 'mobile-game', b: 'working', kind: '摸魚', pose: 'mobile-game', n: '桌下手遊', d: '偷偷在桌下打手遊，聽到腳步聲秒切回終端機', say: '再一場就好！', seat: 'chair', face: 'star', fx: ['speed', 'sparkle'], hold: 'handheld' },
  { k: 'online-shopping', b: 'working', kind: '摸魚', pose: 'phone-scroll', n: '加滿購物車', d: '把購物車加滿又全部刪掉，假裝在做比價研究', say: '這是比價研究，真的。', seat: 'chair', face: 'star', fx: ['coin', 'heart'], hold: 'phone' },
  { k: 'angel-devil', b: 'working', kind: '摸魚', pose: 'head-scratch', n: '天使惡魔吵架', d: '頭頂一個天使一個惡魔在吵要不要先摸魚', say: '要、要摸嗎……', seat: 'chair', face: 'cross', fx: ['angel', 'devil'] },
  { k: 'nap-drool', b: 'working', kind: '打盹', pose: 'nap-desk', n: '趴桌流口水', d: '趴在桌上打盹三分鐘，口水差點滴到鍵盤', say: 'Zzz……', seat: 'chair', face: 'sleep', fx: ['zzz', 'drool'] },
  { k: 'snot-bubble', b: 'working', kind: '打盹', pose: 'nap-bubble', n: '鼻涕泡泡', d: '打盹時鼻子吹出一顆大泡泡，泡泡破掉才驚醒', say: '（呼……噗）', seat: 'chair', face: 'sleep', fx: ['nosebubble', 'zzz'] },
  { k: 'soul-leaving', b: 'working', kind: '打盹', pose: 'soul-leaving', n: '靈魂出竅', d: '盯著進度條太久，靈魂從嘴巴飄出來', say: '（靈魂離家出走中）', seat: 'chair', face: 'dead', fx: ['soul', 'loading'] },
  // ---- 等待（14） ----
  { k: 'chairs-bed', b: 'waiting', kind: '日常', pose: 'sleep-chairs', n: '椅子拼成床', d: '到茶水間補眠，椅子拼成一張床', say: 'Zzz……', seat: 'floor', face: 'sleep', fx: ['zzz'], prop2: 'chairbed' },
  { k: 'pineapple-cake', b: 'waiting', kind: '日常', pose: 'snack', n: '鳳梨酥配烏龍', d: '吃鳳梨酥配烏龍茶', say: '鳳梨酥配烏龍，讚。', seat: 'chair', face: 'yum', fx: ['sparkle', 'steam'], hold: 'cake' },
  { k: 'boba', b: 'waiting', kind: '日常', pose: 'drink', n: '珍奶半糖少冰', d: '喝珍珠奶茶半糖少冰，等名額', say: '半糖少冰，珍珠加倍。', seat: 'chair', face: 'yum', fx: ['heart'], hold: 'boba' },
  { k: 'onigiri', b: 'waiting', kind: '日常', pose: 'snack', n: '啃飯糰', d: '啃飯糰盯著進度條', say: '（嚼嚼……盯）', seat: 'chair', face: 'dot', fx: ['loading'], hold: 'onigiri' },
  { k: 'rooftop-cat', b: 'waiting', kind: '日常', pose: 'feed-cat', n: '頂樓餵貓', d: '在頂樓餵貓', say: '來，吃飯飯～', seat: 'stand', face: 'shy', fx: ['heart', 'heart2'], prop2: 'cat' },
  { k: 'anime-chat', b: 'waiting', kind: '日常', pose: 'chat', n: '聊動畫結局', d: '跟隔壁同事聊昨晚的動畫結局', say: '那個結局你看了沒！？', seat: 'stand', face: 'joy', fx: ['ex', 'sparkle'] },
  { k: 'instant-noodles', b: 'waiting', kind: '日常', pose: 'noodle', n: '等泡麵三分鐘', d: '泡了一碗泡麵，等三分鐘的人生', say: '三分鐘……等不及了！', seat: 'chair', face: 'yum', fx: ['steam', 'steam2'], hold: 'bowl' },
  { k: 'oden', b: 'waiting', kind: '日常', pose: 'snack', n: '關東煮集點', d: '去便利商店買關東煮，順便集點', say: '再一點就可以換了！', seat: 'chair', face: 'yum', fx: ['steam', 'star'], hold: 'oden' },
  { k: 'pantry-gossip', b: 'waiting', kind: '日常', pose: 'chat', n: '茶水間八卦', d: '在茶水間聽八卦，背景冒出一圈「竊竊私語」字樣', say: '欸，你有聽說嗎……', seat: 'stand', face: 'smug', fx: ['whisper', 'glint'] },
  { k: 'energy-drink', b: 'waiting', kind: '日常', pose: 'drink', n: '第三罐能量飲料', d: '喝了第三罐能量飲料，瞳孔變成星星', say: '第三罐！我還可以！', seat: 'chair', face: 'star', fx: ['sparkle', 'speed'], hold: 'can' },
  { k: 'ticket', b: 'waiting', kind: '等名額', pose: 'queue-ticket', n: '排隊拿號碼牌', d: '在門口排隊等開工名額，手上拿著號碼牌', say: '我是 087 號……', seat: 'stand', face: 'flat', fx: ['dots'], hold: 'ticket' },
  { k: 'coffee-first', b: 'waiting', kind: '等名額', pose: 'drink', n: '先沖杯咖啡', d: '被告知名額滿了，先去沖杯咖啡', say: '那我先續一杯。', seat: 'chair', face: 'calm', fx: ['steam', 'note'], hold: 'cup' },
  { k: 'stand-at-door', b: 'waiting', kind: '等簽核', pose: 'stand-holding-paper', n: '拿簽呈罰站', d: '拿著簽呈站在主管辦公室門口罰站', say: '（站好……站好……）', seat: 'stand', face: 'flat', fx: ['sweat'], hold: 'doc' },
  { k: 'in-tray', b: 'waiting', kind: '等簽核', pose: 'praying', n: '待簽盒前祈禱', d: '把文件放進「待簽」盒，雙手合十祈禱', say: '拜託拜託，通過吧！', seat: 'stand', face: 'pray', fx: ['sparkle', 'sparkle2'] },
  // ---- 完成（11） ----
  { k: 'hand-over', b: 'done', kind: '日常', pose: 'hand-over', n: '雙手奉上', d: '把成果雙手奉上交給上級', say: '請您過目！', seat: 'stand', face: 'pray', fx: ['sparkle'], hold: 'doc' },
  { k: 'stretch', b: 'done', kind: '日常', pose: 'stretch', n: '伸懶腰喀啦', d: '交件後伸了個懶腰，骨頭喀啦作響', say: '嗯～～（喀啦）', seat: 'stand', face: 'sleep', fx: ['crackle', 'sparkle'] },
  { k: 'peek-reaction', b: 'done', kind: '日常', pose: 'peek', n: '偷看上級表情', d: '交給上級，偷偷在旁邊觀察表情', say: '（他……皺眉了嗎？）', seat: 'stand', face: 'side', fx: ['sweat', 'q'] },
  { k: 'red-circles', b: 'done', kind: '被退回', pose: 'rework-slump', n: '滿江紅', d: '被上級用紅筆畫滿圈圈退回，第 n 次修改', say: '第三次修改……', seat: 'chair', face: 'dead', fx: ['redcircle', 'gloom'] },
  { k: 'not-quite', b: 'done', kind: '被退回', pose: 'rework-slump', n: '感覺不太對', d: '上級說「感覺不太對」，回座位改第 n 版', say: '「感覺」不太對是哪裡……', seat: 'chair', face: 'tired', fx: ['q', 'paper'] },
  { k: 'pushed-back', b: 'done', kind: '被退回', pose: 'rework-slump', n: '稿子被推回來', d: '上級嘆了一口氣，把稿子推回來', say: '（嘆氣聲好大……）', seat: 'chair', face: 'cry', fx: ['puff', 'gloom'] },
  { k: 'mushroom-corner', b: 'done', kind: '被退回', pose: 'mushroom-corner', n: '角落種蘑菇', d: '被退回第 n 次，蹲在角落種蘑菇', say: '反正我就是……', seat: 'stand', face: 'dead', fx: ['mushroom', 'mushroom2', 'gloomcloud', 'gloom'] },
  { k: 'stone', b: 'done', kind: '被退回', pose: 'petrified', n: '石化裂開', d: '聽到「再改一版」瞬間石化，裂開，然後默默打開檔案', say: '……', seat: 'stand', face: 'stone', fx: ['crack'], stone: 1 },
  { k: 'stamp-fist', b: 'done', kind: '過關', pose: 'cheer-small', n: '偷偷握拳', d: '上級點頭蓋章，偷偷握拳歡呼', say: '（耶……小聲）', seat: 'stand', face: 'joy', fx: ['sparkle'] },
  { k: 'highest-praise', b: 'done', kind: '過關', pose: 'cheer', n: '「嗯，可以」', d: '過關！上級說「嗯，可以」，這已經是最高評價', say: '他說「嗯，可以」耶！！', seat: 'stand', face: 'star', fx: ['confetti', 'star', 'focus'], bubble: 'shout' },
  { k: 'sparkle', b: 'done', kind: '過關', pose: 'cheer', n: '全身冒小花', d: '被上級稱讚，全身冒出小花和閃光', say: '嘿、嘿嘿～', seat: 'stand', face: 'shy', fx: ['flower', 'sparkle', 'sparkle2', 'heart'] },
  // ---- 錯誤（8） ----
  { k: 'sweat', b: 'error', kind: '日常', pose: 'sweat', n: '冷汗直流', d: '搞砸了，冷汗直流', say: '怎、怎麼辦……', seat: 'stand', face: 'panic', fx: ['bigsweat', 'sweat', 'sweat2', 'exq'], bubble: 'shout' },
  { k: 'spiral-eyes', b: 'error', kind: '日常', pose: 'spiral-eyes', n: '蚊香眼', d: '看到錯誤訊息，眼睛變成蚊香漩渦', say: '錯、錯誤訊息……', seat: 'chair', face: 'spiral', fx: ['orbitstars'] },
  { k: 'meeting-room', b: 'error', kind: '挨罵重做', pose: 'scolded', n: '會議室挨罵', d: '被上級叫進會議室挨罵，出來時眼神死', say: '……我回去重做。', seat: 'stand', face: 'dead', fx: ['raincloud', 'rain', 'gloom'], squash: 1 },
  { k: 'public-lecture', b: 'error', kind: '挨罵重做', pose: 'scolded', n: '當眾被念', d: '被上級當眾念了五分鐘，耳朵發燙，默默重做', say: '對不起……', seat: 'stand', face: 'cry', fx: ['raincloud', 'rain', 'sweat'], squash: 1, red: 1 },
  { k: 'menacing', b: 'error', kind: '挨罵重做', pose: 'scolded', n: '轟轟轟壓迫感', d: '上級背後出現「轟轟轟」的壓迫感字樣，只能低頭重做', say: '（低頭……）', seat: 'stand', face: 'cry', fx: ['menacing', 'menacing2', 'gloom'], squash: 1 },
  { k: 'go-home', b: 'error', kind: '回家反省', pose: 'packing-box', n: '明天不用來了', d: '嚴重失誤，被上級請回家反省，明天不用來上班', say: '我……回家反省……', seat: 'walk', face: 'cry', fx: ['gloomcloud'], hold: 'box', effect: '當天不能派工' },
  { k: 'off-work', b: 'done', kind: '日常', pose: 'walk', n: '下班回家', d: '今天的事做完了，打卡下班', say: '下班囉～明天見！', seat: 'walk', face: 'smile', fx: ['note'], extra: 1 },
  { k: 'box', b: 'error', kind: '回家反省', pose: 'packing-box', n: '抱紙箱的背影', d: '收拾紙箱回家反省，背影有點落寞', say: '（落寞的背影）', seat: 'walk', face: 'dead', fx: ['leaf'], hold: 'box', effect: '當天不能派工' },
  { k: 'burnt-white', b: 'error', kind: '回家反省', pose: 'burnt-white', n: '燃燒殆盡變白', d: '坐在椅子上燃燒殆盡成白色，被請回家反省', say: '……燃燒殆盡了……', seat: 'chair', face: 'dead', fx: ['ash'], white: 1, effect: '當天不能派工' },
  // ---- 看板補的兩種 ----
  { k: 'idle', b: 'waiting', kind: '看板', pose: 'idle', n: '還沒派工', d: '還沒派工，在座位上發呆', say: '', seat: 'chair', face: 'calm', fx: [] },
  { k: 'absent', b: 'error', kind: '看板', pose: 'absent', n: '座位空著（反省中）', d: '在家反省，桌上只剩一盆多肉', say: '（座位空著）', seat: 'away', face: 'calm', fx: [], effect: '當天不能派工' },
  // ---- 職業招牌 ----
  { k: 'sig', b: 'working', kind: '招牌', pose: 'sig', n: '職業招牌動作', d: '每個職業各不相同', say: '', seat: 'stand', face: 'fire', fx: [], extra: 1 },
  // ---- 預覽加碼（還沒寫進 studio.config.json） ----
  { k: 'x-idea', b: 'working', pose: 'idea', n: '靈光一閃', say: '有了！！', seat: 'stand', face: 'star', fx: ['bulb', 'sparkle'], bubble: 'shout', extra: 1 },
  { k: 'x-think', b: 'working', pose: 'chin', n: '托腮沉思', say: '嗯……', seat: 'chair', face: 'think', fx: ['q', 'dots'], bubble: 'think', extra: 1 },
  { k: 'x-doze', b: 'working', pose: 'nod', n: '上班點頭打盹', say: '（點頭……點頭……）', seat: 'chair', face: 'doze', fx: ['zzz'], extra: 1 },
  { k: 'x-fakework', b: 'working', pose: 'typeFast', n: '老闆路過秒裝認真', say: '我、我在工作！', seat: 'chair', face: 'panic', fx: ['sweat', 'sweat2', 'speed', 'ex'], bubble: 'shout', extra: 1 },
  { k: 'x-scold', b: 'working', kind: '互動', pose: 'hips', n: '退件訓話', d: '把下屬的成果退回去，順便訓一頓', say: '', seat: 'stand', face: 'angry', fx: ['vein', 'menacing'], extra: 1 },
  { k: 'x-meeting-listen', b: 'working', kind: '互動', pose: 'nod', n: '開會聽簡報', d: '坐在會議桌旁聽簡報，偶爾點頭', say: '', seat: 'chair', face: 'calm', fx: ['dots'], extra: 1 },
  { k: 'x-patrol', b: 'working', kind: '互動', pose: 'behind', n: '巡視辦公室', d: '雙手背在後面，慢慢巡視各部門', say: '', seat: 'stand', face: 'smug', fx: ['glint'], extra: 1 },
  { k: 'x-meeting', b: 'working', pose: 'present', n: '永遠在開會', say: '下一場會議在……五分鐘後。', seat: 'stand', face: 'tired', fx: ['dots'], hold: 'doc', extra: 1 },
  { k: 'x-overtime', b: 'working', pose: 'scratch', n: '加班崩潰', say: '還有……還有多少……', seat: 'chair', face: 'tired', fx: ['smoke', 'gloomcloud'], extra: 1 },
  { k: 'x-ghostot', b: 'working', pose: 'typing', n: '靈異加班', say: '……剛剛誰拍我肩膀？', seat: 'chair', face: 'shock', fx: ['ghost', 'sweat'], extra: 1 },
  { k: 'x-darksmile', b: 'working', pose: 'hands', n: '笑臉背後冒黑氣', say: '大家辛苦了呢～（微笑）', seat: 'stand', face: 'smile', fx: ['darkaura', 'sparkle'], extra: 1 },
  { k: 'x-chuuni', b: 'working', pose: 'chuuni', n: '封印的右手', say: '我的右手……在呼喚靈感……', seat: 'stand', face: 'fire', fx: ['flame', 'focus'], extra: 1 },
  { k: 'x-patrol', b: 'working', pose: 'behind', n: '背手巡視', say: '嗯，大家都很認真嘛。', seat: 'stand', face: 'smug', fx: ['glint'], extra: 1 },
  { k: 'x-chicken', b: 'waiting', pose: 'snack', n: '啃鹹酥雞', say: '九層塔要炸到酥。', seat: 'chair', face: 'yum', fx: ['sparkle', 'steam'], hold: 'bag', extra: 1 },
  { k: 'x-pudding', b: 'waiting', pose: 'snack', n: '吃布丁', say: '布丁就是正義！', seat: 'chair', face: 'star', fx: ['sparkle', 'heart'], hold: 'pudding', extra: 1 },
  { k: 'x-compile', b: 'waiting', pose: 'lean', n: '等編譯', say: '編譯中……（轉圈）', seat: 'chair', face: 'dot', fx: ['loading'], extra: 1 },
  { k: 'x-printer', b: 'waiting', pose: 'bang', n: '印表機又卡紙', say: '又卡紙！！', seat: 'stand', face: 'angry', fx: ['smoke', 'vein'], bubble: 'shout', extra: 1 },
  { k: 'x-zen', b: 'waiting', pose: 'meditate', n: '看破紅塵', say: '客人說的都對。', seat: 'chair', face: 'sleep', fx: ['halo', 'sparkle'], extra: 1 },
  { k: 'x-airhead', b: 'waiting', pose: 'tilt', n: '天然呆', say: '欸？會議是今天嗎？', seat: 'stand', face: 'dot', fx: ['flower', 'q'], extra: 1 },
  { k: 'x-vanish', b: 'waiting', pose: 'tap', n: '瞬間消失的前輩', say: '（咻——人呢？）', seat: 'ghost', face: 'calm', fx: ['poof'], extra: 1 },
  { k: 'x-proud', b: 'done', pose: 'hips', n: '得意叉腰', say: '哼哼～我就說吧。', seat: 'stand', face: 'smug', fx: ['puff', 'sparkle', 'glint'], extra: 1 },
  { k: 'x-tsundere', b: 'done', pose: 'turnaway', n: '傲嬌稱讚', say: '才、才不是特別為你蓋的印！', seat: 'stand', face: 'tsun', fx: ['puff', 'heart'], extra: 1 },
  { k: 'x-angry', b: 'error', pose: 'fists', n: '暴怒冒青筋', say: '這是誰寫的！？', seat: 'stand', face: 'angry', fx: ['vein', 'smoke', 'focus'], bubble: 'shout', extra: 1 },
  { k: 'x-shock', b: 'error', pose: 'shock', n: '驚嚇白眼', say: '什麼！？', seat: 'stand', face: 'shock', fx: ['focus', 'exq'], bubble: 'shout', extra: 1 },
  { k: 'x-faint', b: 'error', pose: 'lie', n: '當場暈倒', say: '（眼冒金星）', seat: 'floor', face: 'spiral', fx: ['orbitstars'], extra: 1 },
  { k: 'x-bsod', b: 'error', pose: 'slump', n: '當機沒存檔', say: '我……沒有存檔……', seat: 'chair', face: 'white', fx: ['soul', 'gloom'], screen: 'blue', extra: 1 },  { k: 'gym-run', b: 'waiting', kind: '運動', pose: 'gymrun', n: '跑步機慢跑', d: '在 7F 健身房的跑步機上慢跑，面向窗外', say: '一二、一二……', seat: 'stand', face: 'focus', fx: ['sweat', 'speed'], gym: 'treadmill' },
  { k: 'gym-bike', b: 'waiting', kind: '運動', pose: 'gymbike', n: '騎飛輪', d: '在飛輪上踩出一身汗', say: '再踩五分鐘！', seat: 'stand', face: 'fire', fx: ['sweat', 'speed'], gym: 'bike' },
  { k: 'gym-elliptical', b: 'waiting', kind: '運動', pose: 'gymrun', n: '橢圓機', d: '在橢圓機上平穩擺臂', say: '節奏剛剛好。', seat: 'stand', face: 'focus', fx: ['sweat'], gym: 'elliptical' },
  { k: 'gym-row', b: 'waiting', kind: '運動', pose: 'gymrow', n: '划船機', d: '划船機一下一下拉', say: '呼——吸——', seat: 'stand', face: 'focus', fx: ['sweat', 'speed'], gym: 'rower' },
  { k: 'gym-air', b: 'waiting', kind: '運動', pose: 'gymbike', n: '風扇車衝刺', d: '風扇車猛踩三十秒', say: '三十秒！', seat: 'stand', face: 'fire', fx: ['sweat', 'steam'], gym: 'airbike' },
  { k: 'gym-curl', b: 'waiting', kind: '運動', pose: 'gymcurl', n: '啞鈴彎舉', d: '對著鏡子做啞鈴彎舉', say: '姿勢……姿勢。', seat: 'stand', face: 'focus', fx: ['sweat'], gym: 'curl' },
  { k: 'gym-bench', b: 'waiting', kind: '運動', pose: 'gymbench', n: '臥推', d: '躺在臥推椅上推槓，旁邊有人保護', say: '再一下！', seat: 'stand', face: 'fire', fx: ['sweat', 'vein'], gym: 'bench' },
  { k: 'gym-squat', b: 'waiting', kind: '運動', pose: 'gymsquat', n: '深蹲', d: '在深蹲架上蹲，核心繃緊', say: '膝蓋，不要內夾。', seat: 'stand', face: 'fire', fx: ['sweat', 'vein'], gym: 'squat' },
  { k: 'gym-machine', b: 'waiting', kind: '運動', pose: 'gymcurl', n: '器械訓練', d: '照器材上的說明牌做器械訓練', say: '這台我熟。', seat: 'stand', face: 'focus', fx: ['sweat'], gym: 'machine' },
  { k: 'gym-rope', b: 'waiting', kind: '運動', pose: 'gymrope', n: '戰繩', d: '雙手甩戰繩，草皮上震得咚咚響', say: '啊啊啊！', seat: 'stand', face: 'fire', fx: ['sweat', 'steam', 'speed'], gym: 'rope' },
  { k: 'gym-sprint', b: 'waiting', kind: '運動', pose: 'gymrun', n: '草皮衝刺', d: '在草皮道上來回衝刺', say: '最後一趟！', seat: 'stand', face: 'fire', fx: ['sweat', 'speed'], gym: 'sprint' },
  { k: 'gym-trx', b: 'waiting', kind: '運動', pose: 'gymrow', n: 'TRX 懸吊', d: '拉著懸吊帶做划船', say: '身體保持一直線。', seat: 'stand', face: 'focus', fx: ['sweat'], gym: 'trx' },
  { k: 'gym-stretch', b: 'waiting', kind: '運動', pose: 'stretch', n: '墊上伸展', d: '在瑜珈墊上慢慢拉筋', say: '啊～筋拉開了。', seat: 'stand', face: 'calm', fx: ['sparkle'], gym: 'mat' },
  { k: 'gym-water', b: 'waiting', kind: '運動', pose: 'drink', n: '補水', d: '在飲水機喝水', say: '（咕嚕咕嚕）', seat: 'stand', face: 'calm', fx: [], gym: 'water' },
  { k: 'gym-wipe', b: 'waiting', kind: '運動', pose: 'gymwipe', n: '擦拭器材', d: '用完器材噴消毒液擦乾淨', say: '用完擦乾淨是基本禮貌。', seat: 'stand', face: 'calm', fx: [], gym: 'wipe' },
  { k: 'gym-snack', b: 'waiting', kind: '運動', pose: 'eat', n: '補給吧台', d: '運動後喝一杯蛋白飲', say: '補充蛋白質。', seat: 'stand', face: 'joy', fx: ['heart'], gym: 'snack' },
  { k: 'gym-locker', b: 'waiting', kind: '運動', pose: 'idle', n: '更衣', d: '在置物櫃前換衣服收東西', say: '（翻翻翻）', seat: 'stand', face: 'calm', fx: [], gym: 'locker' },
  { k: 'gym-shower', b: 'waiting', kind: '運動', pose: 'sip', n: '沖澡', d: '運動完去沖個澡', say: '舒服～', seat: 'stand', face: 'joy', fx: ['sparkle'], gym: 'shower' },
  { k: 'ow-free', b: 'working', kind: '互動', pose: 'idle', n: '自由行動', d: 'Quan 親自操控，在大樓裡外自由走動', say: '', seat: 'stand', face: 'smile', fx: [] },   // 開放世界（openworld.js）：玩家操控中
  { k: 'gym-assess', b: 'waiting', kind: '運動', pose: 'point', n: '體態評估', d: '教練在評估區替同事做體態與動作評估（先評估再開處方）', say: '站直，我看一下肩膀。', seat: 'stand', face: 'focus', fx: [], gym: 'assess' },
  { k: 'gym-coach', b: 'waiting', kind: '運動', pose: 'gymcoach', n: '示範動作', d: '教練站在場中示範標準動作並巡場', say: '看我的動作。', seat: 'stand', face: 'smug', fx: ['sparkle'], gym: 'coach' },
];
const SBY = Object.fromEntries(STATES.map(s => [s.k, s]));

/* ===================== 基礎工具 ===================== */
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
  try { const m = matCache.get(key); if (!m.bumpMap) { m.bumpMap = furnMats().weave; m.bumpScale = 0.7; } } catch (e) {}
  return matCache.get(key);
}
function gloss(c) {
  const key = 'g' + c;
  if (!matCache.has(key)) matCache.set(key, new T.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.25 }));
  return matCache.get(key);
}
const STONE = new T.MeshStandardMaterial({ color: 0x9d9aa3, roughness: 1 });
const BURNT = new T.MeshStandardMaterial({ color: 0xf4f2f8, roughness: 1, emissive: 0x9a96a8, emissiveIntensity: 0.25 });

/* ===================== 畫質：解析度、貼圖倍率、陰影（2026-12-15 手機輕量檔 lite） =====================
 * 手機（觸控或短邊 < 600）自動用 lite：操控、鏡頭、移動手感完全不動，只減「看不太出來但很吃效能」的部分：
 *   解析度上限 1.5 倍、陰影 1024＋一般 PCF、陰影每 6 格才重算、娃娃不投即時影（腳下本來就有圓形影子）、
 *   曲面分段 0.6 倍（LOD）、粒子減半、同時亮的點光最多 4 盞（挑離鏡頭最近的）、描邊只畫 7 公尺內的人。
 * 太卡還會自己再降一級（gov：先關即時陰影，再收點光與描邊距離），降了就不再升回去，避免著色器一直重編。
 * ?q=high|mid|low|lite 可強制指定（桌機也能用 ?q=lite 試看手機檔）。 */
const GFX = (() => {
  const q = (location.search.match(/[?&]q=(low|mid|high|lite)/) || [])[1];
  const phone = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  const lite = q === 'lite' || (!q && phone);
  const lvl = lite ? 'mid' : (q || 'high');
  const dpr = devicePixelRatio || 1;
  return { lvl, lite, phone, dpr: Math.min(dpr, lite ? 1.5 : { low: 1, mid: 2, high: 2.5 }[lvl]), minDpr: Math.min(dpr, lvl === 'high' ? 1.25 : 1),
    tex: { low: 1, mid: 1.5, high: 2 }[lvl], shadow: lite ? 1024 : { low: 1024, mid: 2048, high: 4096 }[lvl], aniso: lite ? 4 : { low: 4, mid: 8, high: 16 }[lvl],
    seg: lite ? 0.6 : 1, fx: lite ? 0.5 : 1, shadowEvery: lite ? 6 : 3, dollShadow: !lite, pointCap: lite ? 4 : Infinity, outlineDist: lite ? 7 : Infinity, gov: 0 };
})();
const segN = (n, min) => Math.max(min, Math.round(n * GFX.seg));
window.YUYU_GFX = GFX;   // 寫實模組、天氣讀同一份畫質檔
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
const sph = (r, ws = 20, hs = 14) => new T.SphereGeometry(r, segN(ws, 6), segN(hs, 4));   // 手機 lite 分段 0.6 倍（LOD）
const cyl = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, segN(s, 6));
const cap = (r, l) => new T.CapsuleGeometry(r, l, segN(6, 3), segN(14, 8));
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

/* ===================== 漫畫符號貼圖（canvas 畫，依 GFX.tex 放大畫，邏輯尺寸不變） ===================== */
function cvs(w, h, fn) { const S = GFX.tex, c = document.createElement('canvas'); c.width = Math.round(w * S); c.height = Math.round(h * S); const x = c.getContext('2d'); x.scale(S, S); x.lineCap = 'round'; x.lineJoin = 'round'; fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = GFX.aniso; return t; }
const INK = '#1d1a24', INK_HEX = 0x1d1a24;
function star5(x, cx, cy, r, fill) { x.beginPath(); for (let i = 0; i <= 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i / 10 * TAU - Math.PI / 2; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = fill; x.fill(); }
function heart(x, cx, cy, s, fill) { x.beginPath(); x.moveTo(cx, cy + s * 0.35); x.bezierCurveTo(cx - s * 0.6, cy - s * 0.05, cx - s * 0.35, cy - s * 0.55, cx, cy - s * 0.2); x.bezierCurveTo(cx + s * 0.35, cy - s * 0.55, cx + s * 0.6, cy - s * 0.05, cx, cy + s * 0.35); x.fillStyle = fill; x.fill(); }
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
const TEX = {};
function buildTextures() {
  TEX.sweat = cvs(128, 128, (x) => { x.beginPath(); x.moveTo(64, 14); x.bezierCurveTo(30, 60, 34, 112, 64, 112); x.bezierCurveTo(94, 112, 98, 60, 64, 14); x.fillStyle = '#9fd4ff'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#3f7fc9'; x.stroke(); x.beginPath(); x.ellipse(54, 80, 7, 14, -0.3, 0, TAU); x.fillStyle = '#fff'; x.fill(); });
  TEX.vein = cvs(128, 128, (x) => { x.strokeStyle = '#e8384f'; x.lineWidth = 13; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { const cx = 40 + i * 48, cy = 40 + j * 48, sx = i ? -1 : 1, sy = j ? -1 : 1; x.beginPath(); x.moveTo(cx + sx * -20, cy); x.quadraticCurveTo(cx, cy, cx, cy + sy * -20); x.stroke(); }); });
  TEX.star = cvs(128, 128, (x) => { star5(x, 64, 66, 54, '#ffd23f'); x.lineWidth = 5; x.strokeStyle = '#c98a10'; x.stroke(); });
  TEX.sparkle = cvs(128, 128, (x) => { x.fillStyle = '#fff6c8'; x.beginPath(); x.moveTo(64, 4); x.quadraticCurveTo(70, 58, 124, 64); x.quadraticCurveTo(70, 70, 64, 124); x.quadraticCurveTo(58, 70, 4, 64); x.quadraticCurveTo(58, 58, 64, 4); x.fill(); x.strokeStyle = '#e8c36a'; x.lineWidth = 4; x.stroke(); });
  TEX.bulb = cvs(128, 160, (x) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.strokeStyle = '#ffd23f'; x.lineWidth = 6; x.beginPath(); x.moveTo(64 + Math.cos(a) * 46, 62 + Math.sin(a) * 46); x.lineTo(64 + Math.cos(a) * 60, 62 + Math.sin(a) * 60); x.stroke(); } x.beginPath(); x.arc(64, 62, 34, 0, TAU); x.fillStyle = '#fff3a0'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#b9bcc9'; x.fillRect(48, 94, 32, 24); x.strokeRect(48, 94, 32, 24); x.beginPath(); x.arc(54, 52, 9, 0, TAU); x.fillStyle = '#fff'; x.fill(); });
  TEX.q = cvs(128, 128, (x) => txt(x, '?', 64, 68, 110, '#fff', INK));
  TEX.ex = cvs(128, 128, (x) => txt(x, '!', 64, 68, 110, '#ff5a6e', INK));
  TEX.exq = cvs(160, 128, (x) => txt(x, '!?', 80, 68, 104, '#ff5a6e', INK));
  TEX.heart = cvs(128, 128, (x) => { heart(x, 64, 66, 100, '#ff7fae'); x.lineWidth = 5; x.strokeStyle = '#c23d74'; x.stroke(); x.beginPath(); x.ellipse(46, 48, 9, 6, -0.6, 0, TAU); x.fillStyle = '#fff'; x.fill(); });
  TEX.zzz = cvs(160, 160, (x) => { txt(x, 'Z', 50, 112, 62, '#c9b5f3', INK); txt(x, 'z', 92, 74, 46, '#c9b5f3', INK); txt(x, 'z', 124, 42, 34, '#c9b5f3', INK); });
  TEX.smoke = cvs(128, 128, (x) => { cloud(x, 64, 70, 100, 'rgba(235,235,240,.95)', '#8a8796'); });
  TEX.darksmoke = cvs(128, 128, (x) => { cloud(x, 64, 70, 100, 'rgba(70,52,92,.9)', '#2c2140'); });
  TEX.raincloud = cvs(192, 128, (x) => { cloud(x, 96, 60, 150, '#6d6a7d', '#3a3747'); });
  TEX.rain = cvs(128, 128, (x) => { x.strokeStyle = '#7fb6f0'; x.lineWidth = 6; for (let i = 0; i < 7; i++) { const px = 14 + i * 17, py = (i * 37) % 70; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 6, py + 34); x.stroke(); } });
  TEX.gloomcloud = cvs(192, 128, (x) => { cloud(x, 96, 64, 150, 'rgba(110,96,140,.85)', '#3a3150'); x.strokeStyle = '#3a3150'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(70 + i * 26, 64, 7, 0, Math.PI * 1.6); x.stroke(); } });
  TEX.soul = cvs(128, 160, (x) => { x.beginPath(); x.moveTo(64, 20); x.bezierCurveTo(118, 20, 112, 96, 84, 112); x.quadraticCurveTo(70, 140, 40, 150); x.quadraticCurveTo(58, 126, 46, 112); x.bezierCurveTo(16, 92, 12, 20, 64, 20); x.fillStyle = 'rgba(255,255,255,.92)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#8fb8e8'; x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(50, 62, 5, 8, 0, 0, TAU); x.ellipse(78, 62, 5, 8, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(64, 84, 8, 6, 0, 0, TAU); x.fill(); });
  TEX.ghost = cvs(128, 160, (x) => { x.beginPath(); x.moveTo(20, 150); x.lineTo(20, 64); x.bezierCurveTo(20, 6, 108, 6, 108, 64); x.lineTo(108, 150); for (let i = 0; i < 4; i++) x.quadraticCurveTo(108 - i * 22 - 11, 132, 108 - (i + 1) * 22, 150); x.fillStyle = 'rgba(220,240,255,.75)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#7fb6f0'; x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(48, 64, 7, 11, 0, 0, TAU); x.ellipse(82, 64, 7, 11, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(65, 96, 9, 11, 0, 0, TAU); x.fill(); });
  TEX.note = cvs(128, 128, (x) => { x.fillStyle = '#9a7bd6'; x.beginPath(); x.ellipse(44, 96, 18, 13, -0.4, 0, TAU); x.fill(); x.fillRect(56, 22, 8, 74); x.beginPath(); x.moveTo(60, 22); x.quadraticCurveTo(100, 30, 96, 66); x.quadraticCurveTo(90, 46, 60, 44); x.fill(); });
  TEX.crack = cvs(128, 128, (x) => { x.strokeStyle = '#3d3a44'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 0); x.lineTo(54, 30); x.lineTo(74, 52); x.lineTo(50, 82); x.lineTo(68, 128); x.moveTo(74, 52); x.lineTo(104, 60); x.moveTo(54, 30); x.lineTo(24, 38); x.stroke(); });
  TEX.flame = cvs(192, 256, (x) => { const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,90,40,.95)'); g.addColorStop(0.6, 'rgba(255,170,50,.85)'); g.addColorStop(1, 'rgba(255,240,140,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(20, 250); x.quadraticCurveTo(0, 150, 40, 110); x.quadraticCurveTo(50, 160, 66, 150); x.quadraticCurveTo(46, 60, 96, 6); x.quadraticCurveTo(110, 90, 130, 100); x.quadraticCurveTo(140, 60, 160, 50); x.quadraticCurveTo(200, 150, 172, 250); x.closePath(); x.fill(); });
  TEX.focus = cvs(512, 512, (x) => { x.strokeStyle = 'rgba(29,26,36,.55)'; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU + rand(-0.02, 0.02), r0 = rand(150, 205); x.lineWidth = rand(1.5, 5); x.beginPath(); x.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); x.lineTo(256 + Math.cos(a) * 262, 256 + Math.sin(a) * 262); x.stroke(); } });
  TEX.speed = cvs(256, 128, (x) => { x.strokeStyle = 'rgba(29,26,36,.6)'; for (let i = 0; i < 9; i++) { const y = 14 + i * 12 + rand(-3, 3), a = rand(10, 80); x.lineWidth = rand(2, 4); x.beginPath(); x.moveTo(a, y); x.lineTo(a + rand(80, 160), y); x.stroke(); } });
  TEX.glint = cvs(128, 128, (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(64, 0); x.lineTo(72, 56); x.lineTo(128, 64); x.lineTo(72, 72); x.lineTo(64, 128); x.lineTo(56, 72); x.lineTo(0, 64); x.lineTo(56, 56); x.closePath(); x.fill(); });
  TEX.dots = cvs(192, 96, (x) => { [40, 96, 152].forEach(cx => { x.beginPath(); x.arc(cx, 48, 14, 0, TAU); x.fillStyle = INK; x.fill(); }); });
  TEX.coin = cvs(128, 128, (x) => { x.beginPath(); x.arc(64, 64, 52, 0, TAU); x.fillStyle = '#ffd23f'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#b8860b'; x.stroke(); txt(x, '$', 64, 68, 70, '#b8860b'); });
  TEX.impact = cvs(256, 256, (x) => { x.beginPath(); for (let i = 0; i <= 24; i++) { const r = i % 2 ? 60 : 120, a = i / 24 * TAU; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.fillStyle = '#fff3a0'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#ff9a3c'; x.stroke(); txt(x, '咚！', 128, 132, 64, '#e8384f', '#fff'); });
  TEX.splash = cvs(128, 128, (x) => { x.fillStyle = '#9a7bd6'; x.beginPath(); x.arc(64, 64, 30, 0, TAU); x.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3, r = rand(38, 58); x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, rand(6, 12), 0, TAU); x.fill(); } });
  TEX.steam = cvs(96, 192, (x) => { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 9; x.beginPath(); x.moveTo(48, 186); x.bezierCurveTo(10, 140, 86, 100, 48, 56); x.bezierCurveTo(20, 30, 60, 14, 52, 4); x.stroke(); });
  TEX.loading = cvs(128, 128, (x) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.arc(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40, 6 + i * 1.3, 0, TAU); x.fillStyle = `rgba(70,217,192,${0.25 + i / 10})`; x.fill(); } });
  TEX.redx = cvs(128, 128, (x) => { x.strokeStyle = '#e8384f'; x.lineWidth = 16; x.beginPath(); x.moveTo(24, 24); x.lineTo(104, 104); x.moveTo(104, 24); x.lineTo(24, 104); x.stroke(); });
  TEX.paper = cvs(128, 128, (x) => { x.save(); x.translate(64, 64); x.rotate(-0.2); x.fillStyle = '#fffdf6'; x.fillRect(-36, -46, 72, 92); x.strokeStyle = '#bbb'; x.lineWidth = 3; x.strokeRect(-36, -46, 72, 92); x.lineWidth = 4; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-24, -28 + i * 15); x.lineTo(24, -28 + i * 15); x.stroke(); } x.restore(); txt(x, 'v8', 88, 100, 40, '#e8384f', '#fff'); });
  TEX.confetti = cvs(256, 256, (x) => { const cols = ['#9a7bd6', '#ffd23f', '#46d9c0', '#ff7fae', '#8cc3ee']; for (let i = 0; i < 46; i++) { x.save(); x.translate(rand(10, 246), rand(10, 246)); x.rotate(rand(0, TAU)); x.fillStyle = pick(cols); x.fillRect(-8, -4, 16, 8); x.restore(); } });
  TEX.flower = cvs(128, 128, (x) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.beginPath(); x.ellipse(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26, 22, 16, a, 0, TAU); x.fillStyle = '#c9b5f3'; x.fill(); x.strokeStyle = '#7d5fc0'; x.lineWidth = 3; x.stroke(); } x.beginPath(); x.arc(64, 64, 16, 0, TAU); x.fillStyle = '#ffd23f'; x.fill(); });
  TEX.puff = cvs(160, 96, (x) => { cloud(x, 50, 48, 70, '#fff', '#8a8796'); cloud(x, 116, 52, 56, '#fff', '#8a8796'); });
  TEX.halo = cvs(256, 128, (x) => { x.beginPath(); x.ellipse(128, 64, 100, 30, 0, 0, TAU); x.lineWidth = 16; x.strokeStyle = '#ffe58a'; x.shadowColor = '#fff2b0'; x.shadowBlur = 18; x.stroke(); });
  TEX.poof = cvs(256, 256, (x) => { for (let i = 0; i < 9; i++) cloud(x, 128 + rand(-60, 60), 128 + rand(-50, 50), rand(60, 100), 'rgba(250,248,255,.95)', '#a9a4b8'); txt(x, '咻', 128, 128, 70, '#9a7bd6', '#fff'); });
  TEX.num = cvs(128, 128, (x) => txt(x, '123', 64, 68, 54, '#46a3d9', '#fff'));
  TEX.gloom = cvs(256, 128, (x) => { x.strokeStyle = 'rgba(80,60,120,.75)'; x.lineWidth = 5; for (let i = 0; i < 14; i++) { const px = 20 + i * 16; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, rand(60, 120)); x.stroke(); } });
  TEX.sticky = cvs(128, 128, (x) => { x.save(); x.translate(64, 64); x.rotate(-0.12); x.fillStyle = '#ffe680'; x.fillRect(-48, -48, 96, 96); x.fillStyle = '#f5d14a'; x.fillRect(-48, -48, 96, 16); x.strokeStyle = '#7a6420'; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(-32, -10 + i * 18); x.quadraticCurveTo(0, -18 + i * 18, 30, -8 + i * 18); x.stroke(); } x.restore(); });
  TEX.cards = cvs(192, 128, (x) => { [-0.35, 0, 0.35].forEach((a, i) => { x.save(); x.translate(96, 118); x.rotate(a); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 4; x.fillRect(-30, -104, 60, 84); x.strokeRect(-30, -104, 60, 84); txt(x, ['A', 'K', 'Q'][i], 0, -78, 28, i === 1 ? '#e8384f' : INK); if (i === 1) heart(x, 0, -48, 30, '#e8384f'); else star5(x, 0, -48, 14, INK); x.restore(); }); });
  TEX.angel = cvs(128, 160, (x) => { x.fillStyle = '#fff'; x.strokeStyle = '#8fb8e8'; x.lineWidth = 4; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(64 + s * 34, 92, 26, 16, s * -0.5, 0, TAU); x.fill(); x.stroke(); }); x.beginPath(); x.moveTo(40, 150); x.lineTo(64, 84); x.lineTo(88, 150); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(64, 70, 24, 0, TAU); x.fillStyle = '#ffe2cf'; x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 36, 24, 7, 0, 0, TAU); x.strokeStyle = '#ffd23f'; x.lineWidth = 6; x.stroke(); x.fillStyle = INK; x.beginPath(); x.arc(56, 70, 3, 0, TAU); x.arc(72, 70, 3, 0, TAU); x.fill(); });
  TEX.devil = cvs(128, 160, (x) => { x.fillStyle = '#6b4aa8'; x.strokeStyle = '#2c1d4a'; x.lineWidth = 4; [-1, 1].forEach(s => { x.beginPath(); x.moveTo(64 + s * 16, 92); x.lineTo(64 + s * 56, 78); x.lineTo(64 + s * 40, 104); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(64 + s * 12, 56); x.lineTo(64 + s * 22, 30); x.lineTo(64 + s * 22, 60); x.fill(); }); x.beginPath(); x.moveTo(40, 150); x.lineTo(64, 84); x.lineTo(88, 150); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.arc(64, 70, 24, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(88, 140); x.quadraticCurveTo(118, 130, 112, 104); x.stroke(); x.fillStyle = '#ffd23f'; x.beginPath(); x.arc(56, 70, 4, 0, TAU); x.arc(72, 70, 4, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(54, 82); x.quadraticCurveTo(64, 90, 74, 82); x.stroke(); });
  TEX.drool = cvs(64, 128, (x) => { x.beginPath(); x.moveTo(32, 4); x.quadraticCurveTo(22, 70, 32, 110); x.quadraticCurveTo(44, 70, 32, 4); x.fillStyle = 'rgba(170,220,255,.9)'; x.fill(); x.strokeStyle = '#5a9ad8'; x.lineWidth = 3; x.stroke(); });
  TEX.whisper = cvs(512, 512, (x) => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.save(); x.translate(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); x.rotate(a + Math.PI / 2); txt(x, i % 2 ? '竊竊' : '私語', 0, 0, 40, '#7d5fc0', '#fff'); x.restore(); } });
  TEX.crackle = cvs(192, 96, (x) => txt(x, '喀啦', 96, 50, 64, '#ff9a3c', INK));
  TEX.redcircle = cvs(128, 128, (x) => { x.fillStyle = '#fffdf6'; x.fillRect(14, 8, 100, 112); x.strokeStyle = '#bbb'; x.lineWidth = 3; x.strokeRect(14, 8, 100, 112); x.strokeStyle = '#e8384f'; x.lineWidth = 5; [[44, 34, 20], [84, 58, 18], [52, 88, 22], [90, 100, 12]].forEach(([cx, cy, r]) => { x.beginPath(); x.ellipse(cx, cy, r, r * 0.75, 0.3, 0, TAU * 0.95); x.stroke(); }); });
  TEX.mushroom = cvs(128, 128, (x) => { x.fillStyle = '#f6efe2'; x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.rect(48, 64, 32, 50); x.fill(); x.stroke(); x.beginPath(); x.arc(64, 68, 46, Math.PI, 0); x.closePath(); x.fillStyle = '#8a6cc9'; x.fill(); x.stroke(); x.fillStyle = '#fff'; [[44, 46, 8], [72, 36, 10], [88, 56, 6]].forEach(([cx, cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }); x.fillStyle = INK; x.beginPath(); x.arc(58, 88, 3, 0, TAU); x.arc(70, 88, 3, 0, TAU); x.fill(); });
  TEX.menacing = cvs(128, 128, (x) => { x.save(); x.translate(64, 64); x.rotate(-0.15); txt(x, '轟', 0, 4, 100, '#9a7bd6', '#2c1d4a'); x.restore(); });
  TEX.leaf = cvs(96, 96, (x) => { x.save(); x.translate(48, 48); x.rotate(0.6); x.beginPath(); x.ellipse(0, 0, 36, 18, 0, 0, TAU); x.fillStyle = '#d99b4a'; x.fill(); x.strokeStyle = '#8a5a20'; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(-36, 0); x.lineTo(36, 0); x.stroke(); x.restore(); });
  TEX.ash = cvs(256, 256, (x) => { for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${rand(120, 200) | 0},${rand(120, 200) | 0},${rand(120, 200) | 0},.85)`; x.beginPath(); x.ellipse(rand(20, 236), rand(20, 236), rand(3, 8), rand(2, 5), rand(0, 3), 0, TAU); x.fill(); } });
  TEX.board = cvs(256, 160, (x) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#3b6fd0'; x.lineWidth = 4; x.beginPath(); x.arc(60, 60, 30, 0, TAU); x.moveTo(90, 60); x.lineTo(150, 40); x.moveTo(90, 66); x.lineTo(160, 110); x.stroke(); x.strokeStyle = '#e8384f'; x.beginPath(); x.rect(150, 22, 60, 36); x.moveTo(160, 100); x.lineTo(220, 130); x.stroke(); x.strokeStyle = INK; x.lineWidth = 3; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(rand(10, 240), rand(10, 150)); x.quadraticCurveTo(rand(10, 240), rand(10, 150), rand(10, 240), rand(10, 150)); x.stroke(); } txt(x, '?!', 228, 140, 30, '#9a7bd6'); });
  TEX.dark = cvs(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 40, 128, 128, 128); g.addColorStop(0, 'rgba(60,30,90,.0)'); g.addColorStop(0.55, 'rgba(60,30,90,.55)'); g.addColorStop(1, 'rgba(60,30,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(40,20,60,.5)'; x.beginPath(); x.arc(128 + Math.cos(i) * 105, 128 + Math.sin(i * 1.7) * 105, rand(8, 16), 0, TAU); x.fill(); } });
}

function buildTextures2() {
  TEX.kanban = cvs(512, 256, (x) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#d8c9a8'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 250); [['待辦', '#8cc3ee'], ['進行中', '#e8c36a'], ['完成', '#9fd36b']].forEach(([n, c], i) => { const cx = 20 + i * 166; x.fillStyle = c; x.fillRect(cx, 14, 150, 34); txt(x, n, cx + 75, 32, 24, '#2a2533'); for (let k = 0; k < 3 - (i === 1 ? 1 : 0); k++) { x.save(); x.translate(cx + 75, 100 + k * 52); x.rotate(k % 2 ? 0.05 : -0.05); x.fillStyle = ['#fff3a0', '#ffc7da', '#c9f0d8', '#d9ccff'][(i + k) % 4]; x.fillRect(-60, -22, 120, 44); x.strokeStyle = '#8a7a50'; x.lineWidth = 2; x.strokeRect(-60, -22, 120, 44); x.restore(); } }); });
  TEX.logo = cvs(512, 112, (x) => { x.fillStyle = '#3a2f5c'; x.fillRect(0, 0, 512, 112); x.strokeStyle = '#e8c36a'; x.lineWidth = 6; x.strokeRect(5, 5, 502, 102); txt(x, '餘裕之境 AI 虛擬工作室', 256, 58, 40, '#e8c36a'); });
  TEX.books = cvs(512, 256, (x) => { x.fillStyle = '#7a5a3c'; x.fillRect(0, 0, 512, 256); for (let r = 0; r < 4; r++) { x.fillStyle = '#9a7650'; x.fillRect(0, r * 64 + 58, 512, 8); let px = 8; while (px < 500) { const w = rand(14, 30), h = rand(34, 52); x.fillStyle = pick(['#9a7bd6', '#e8c36a', '#46d9c0', '#f3a6c4', '#8cc3ee', '#fbf3e2', '#e35d6a', '#2a2733']); x.fillRect(px, r * 64 + 58 - h, w, h); px += w + 2; } } });
  TEX.charts = cvs(512, 224, (x) => { x.fillStyle = '#0b1736'; x.fillRect(0, 0, 512, 224); [[8, 8], [262, 8], [8, 116], [262, 116]].forEach(([ox, oy], q) => { x.strokeStyle = '#22386e'; x.lineWidth = 2; x.strokeRect(ox, oy, 242, 100); if (q % 2 === 0) { for (let i = 0; i < 8; i++) { const h = rand(15, 80); x.fillStyle = i % 2 ? '#3ff0d0' : '#e8c36a'; x.fillRect(ox + 14 + i * 28, oy + 92 - h, 18, h); } } else { x.strokeStyle = q === 1 ? '#3ff0d0' : '#e8c36a'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 8; i++) { const px = ox + 10 + i * 28, py = oy + 80 - rand(0, 60) - i * 3; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }); });
  TEX.paint = cvs(256, 256, (x) => { x.fillStyle = '#fbf3e2'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 14; i++) { x.fillStyle = pick(['#9a7bd6', '#e8c36a', '#46d9c0', '#f3a6c4', '#8cc3ee', '#2a2733']); x.globalAlpha = 0.8; x.beginPath(); x.ellipse(rand(30, 226), rand(30, 226), rand(20, 60), rand(10, 40), rand(0, 3), 0, TAU); x.fill(); } x.globalAlpha = 1; });
  TEX.swatch = cvs(384, 224, (x) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 384, 224); ['#9a7bd6', '#c9b5f3', '#e8c36a', '#46d9c0', '#f3a6c4', '#8cc3ee', '#2a2733', '#f4ecdc', '#e35d6a', '#9cbfa5', '#c99b6d', '#6e4b3b'].forEach((c, i) => { x.fillStyle = c; x.fillRect(16 + (i % 4) * 90, 16 + Math.floor(i / 4) * 68, 78, 58); }); });
  TEX.banner = cvs(512, 136, (x) => { const g = x.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, '#6b4aa8'); g.addColorStop(1, '#9a7bd6'); x.fillStyle = g; x.fillRect(0, 0, 512, 136); x.strokeStyle = '#e8c36a'; x.lineWidth = 6; x.strokeRect(5, 5, 502, 126); star5(x, 70, 68, 36, '#ffd23f'); star5(x, 442, 68, 36, '#ffd23f'); txt(x, '創意大賽', 256, 70, 64, '#fff6c8', '#3a2f5c'); });
}

/* 每種符號：放在哪（以頭部中心為原點）、大小、怎麼動 */
const FXD = {
  sweat: { at: [0.42, 0.28, 0.15], s: 0.24, a: 'drip' }, sweat2: { at: [-0.44, 0.18, 0.12], s: 0.18, a: 'drip', ph: 0.5 },
  vein: { at: [0.3, 0.42, 0.25], s: 0.3, a: 'pulse' }, star: { at: [0, 0.75, 0], s: 0.26, a: 'orbit' },
  sparkle: { at: [0.55, 0.45, 0.1], s: 0.26, a: 'twinkle' }, sparkle2: { at: [-0.55, 0.2, 0.1], s: 0.2, a: 'twinkle', ph: 0.4 },
  bulb: { at: [0, 0.85, 0], s: 0.42, a: 'pop' }, q: { at: [0.45, 0.6, 0], s: 0.32, a: 'bob' }, q2: { at: [-0.45, 0.55, 0], s: 0.24, a: 'bob', ph: 0.5 },
  ex: { at: [0.45, 0.62, 0], s: 0.34, a: 'pop' }, exq: { at: [0.42, 0.62, 0], s: 0.4, a: 'pop' },
  heart: { at: [0.45, 0.5, 0], s: 0.24, a: 'rise' }, heart2: { at: [-0.4, 0.4, 0], s: 0.2, a: 'rise', ph: 0.5 },
  zzz: { at: [0.45, 0.55, 0], s: 0.42, a: 'rise' }, smoke: { at: [0, 0.6, 0], s: 0.36, a: 'rise' },
  raincloud: { at: [0, 0.95, 0], s: 0.75, a: 'bob' }, rain: { at: [0, 0.58, 0], s: 0.5, a: 'fall' },
  gloomcloud: { at: [0, 0.95, 0], s: 0.7, a: 'bob' }, soul: { at: [0, 0.55, 0.1], s: 0.45, a: 'soul' },
  ghost: { at: [-0.6, 0.2, -0.3], s: 0.6, a: 'ghost' }, note: { at: [0.5, 0.45, 0], s: 0.22, a: 'rise' },
  crack: { at: [0, 0.05, 0.43], s: 0.6, a: 'static' }, flame: { body: 1, at: [0, 0.75, -0.35], s: 1.7, a: 'flicker' },
  focus: { body: 1, behind: 1, at: [0, 0.8, 0], s: 3.4, a: 'jitter' }, speed: { at: [0.1, -0.55, 0.35], s: 0.8, a: 'jitter' },
  glint: { at: [0.18, 0.08, 0.45], s: 0.26, a: 'twinkle' }, dots: { at: [0.5, 0.55, 0], s: 0.34, a: 'bob' },
  coin: { at: [0.4, 0.5, 0], s: 0.22, a: 'rise' }, impact: { body: 1, at: [0.2, 0.55, 0.45], s: 0.9, a: 'impact' },
  splash: { at: [0.45, 0.1, 0.3], s: 0.32, a: 'pop' }, steam: { at: [0.25, 0.0, 0.45], s: 0.3, a: 'rise' }, steam2: { at: [0.05, 0.0, 0.5], s: 0.25, a: 'rise', ph: 0.5 },
  loading: { at: [0, 0.8, 0], s: 0.38, a: 'spin' }, redx: { body: 1, at: [0.0, 0.62, 0.55], s: 0.45, a: 'pop' },
  paper: { at: [0.5, 0.45, 0], s: 0.36, a: 'bob' }, confetti: { body: 1, at: [0, 1.6, 0], s: 1.6, a: 'fall' },
  flower: { at: [0.32, 0.38, 0.15], s: 0.2, a: 'orbit' }, puff: { at: [0.1, -0.1, 0.5], s: 0.28, a: 'puff' },
  halo: { at: [0, 0.62, 0], s: 0.62, a: 'bob' }, poof: { body: 1, at: [0, 0.7, 0], s: 1.4, a: 'pulse' },
  num: { at: [0.45, 0.55, 0], s: 0.36, a: 'bob' }, gloom: { at: [0, 0.18, 0.43], s: 0.55, a: 'static' },
  darkaura: { body: 1, behind: 1, at: [0, 0.8, 0], s: 2.2, a: 'pulse', tex: 'dark' },
  orbitstars: { at: [0, 0.5, 0], s: 0.2, a: 'orbit3', tex: 'star' },
  nosebubble: { mesh: 1 },
  glint2: { at: [-0.15, 0.06, 0.45], s: 0.2, a: 'twinkle', ph: 0.5, tex: 'glint' },
  sticky: { at: [0.12, -0.66, 0.3], s: 0.16, a: 'static' }, sticky2: { at: [-0.2, 0.22, 0.42], s: 0.14, a: 'static', tex: 'sticky' }, sticky3: { at: [0.55, 0.35, 0], s: 0.2, a: 'bob', tex: 'sticky' },
  cards: { at: [0.5, 0.45, 0], s: 0.36, a: 'bob' }, angel: { at: [-0.5, 0.7, 0], s: 0.36, a: 'bob' }, devil: { at: [0.5, 0.7, 0], s: 0.36, a: 'bob', ph: 0.5 },
  drool: { at: [0.12, -0.24, 0.42], s: 0.14, a: 'drip' }, whisper: { body: 1, behind: 1, at: [0, 0.9, 0], s: 2.6, a: 'slowspin' },
  crackle: { at: [0.55, -0.1, 0.2], s: 0.36, a: 'pop' }, redcircle: { at: [0.55, 0.42, 0], s: 0.45, a: 'bob' },
  mushroom: { body: 1, at: [0.38, 0.14, 0.3], s: 0.3, a: 'static' }, mushroom2: { body: 1, at: [-0.34, 0.1, 0.28], s: 0.22, a: 'static', tex: 'mushroom' },
  bigsweat: { at: [0.5, 0.35, 0.15], s: 0.45, a: 'drip', tex: 'sweat' },
  menacing: { body: 1, at: [0.75, 1.35, 0], s: 0.55, a: 'pulse' }, menacing2: { body: 1, at: [-0.75, 1.05, 0], s: 0.42, a: 'pulse', ph: 0.4, tex: 'menacing' },
  leaf: { body: 1, at: [0.25, 1.5, 0], s: 0.22, a: 'fall' }, ash: { body: 1, at: [0, 1.3, 0.1], s: 0.9, a: 'fall' },
};

/* ===================== 臉：畫在頭部前方的曲面上 ===================== */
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

/* ===================== 場景 ===================== */
const stage = document.getElementById('stage');
const labelsEl = document.getElementById('labels');
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(GFX.dpr);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = GFX.lite ? T.PCFShadowMap : T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;   // 陰影隔幾格才重算
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = T.SRGBColorSpace;
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
/* 透視鏡頭（2026-11-18 照圖紙改寫實）：窄視角 30°，保留原本 zoom＝畫面半高 9.5/zoom 的手感，近大遠小、有景深感 */
const CAM_FOV = 30, CAM_TAN = Math.tan(CAM_FOV / 2 * Math.PI / 180);
const camera = new T.PerspectiveCamera(CAM_FOV, 1, 1, 1000);

const hemi = new T.HemisphereLight(0xbcd8ff, 0xf3e1c4, 1.05); scene.add(hemi);
const key = new T.DirectionalLight(0xffd29a, 2.6); key.position.set(-35, 80, 30); key.castShadow = true; key.target.position.set(0, 16, 0); scene.add(key.target);
key.shadow.mapSize.set(GFX.shadow, GFX.shadow); Object.assign(key.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 220 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
const fill = new T.DirectionalLight(0x9ec5ff, 0.7); fill.position.set(40, 20, 15); scene.add(fill);
const rim = new T.DirectionalLight(0xd9c8ff, 0.9); rim.position.set(15, 30, -45); scene.add(rim);

/* ===================== 大樓：餘裕之境，B2 到 RF 共 11 層（照 2026-11-09 Quan 核准的設計圖） ===================== */
const BW = 34, BD = 22, FLH = 11, CORR = 1.8, ROWZ = 10.4, EXL = 13.5, STOREY = 5;
const FLOORS = [
  { n: -2, tag: 'B2', name: '機房層', note: '水箱・加壓機房・電氣室', rooms: [
    { id: 'tanks', name: '水箱室', row: 'back', x: [-16.5, -1], deco: 'tanks', col: 0xc9d6e2 },
    { id: 'pumps', name: '加壓機房', row: 'back', x: [-1, EXL], deco: 'pumps', col: 0xbcd3e6 },
    { id: 'elec', name: '電氣室', row: 'front', x: [-16.5, EXL], roles: [], pin: ['facility'], spot: [8.6, -0.6], deco: 'elec', col: 0xd9d4c4 },
  ] },
  { n: -1, tag: 'B1', name: '停車層', note: '停車場・物流備品', rooms: [
    { id: 'parking', name: '停車場', row: 'back', x: [-16.5, EXL], roles: [], pin: ['parking'], spot: [10, -0.6], deco: 'parking', col: 0xcfcbc2 },
    { id: 'logistics', name: '物流備品室', row: 'front', x: [-16.5, -1], roles: [], pin: ['cleaner', 'storekeeper'], spots: [[2.4, -0.6], [5.2, -0.6]], deco: 'shelves', col: 0xe3d3b4 },
    { id: 'mailroom', name: '收發室', row: 'front', x: [-1, EXL], roles: [], pin: ['mailclerk'], spot: [0.6, -0.6], deco: 'mailroom', col: 0xe8dcc4 },
  ] },
  { n: 1, tag: '1F', name: '大廳', note: '大廳接待・訪客洽談（靜音包廂）・活動舞台', rooms: [
    { id: 'contest', name: '活動舞台', row: 'back', x: [-16.5, -1], roles: [], pin: ['eventplanner'], spot: [2.0, -0.6], deco: 'stage', col: 0xf1c9d8 },
    { id: 'client', name: '訪客洽談（靜音包廂）', row: 'back', x: [-1, EXL], deco: 'booths', col: 0xbfd9f2 },
    { id: 'gallery1', name: '作品展示牆', row: 'front', x: [-16.5, -3], roles: [], pin: ['curator'], spot: [1.6, -0.6], deco: 'showcase', col: 0xe8dcc4 },
    { id: 'lobby', name: '接待大廳', row: 'front', x: [-3, EXL], roles: [], pin: ['guard', 'receptionist'], spots: [[3.2, -0.6], [5.4, -0.6]], deco: 'lobby', col: 0xd9c6e8, gate: [-1.25, 1.25] },   // gate：外側矮牆對著南面正門留缺口
  ] },
  { n: 2, tag: '2F', name: '學習層', note: 'AI 學習教室・會議室', rooms: [
    { id: 'classroom', name: 'AI 學習教室', row: 'back', x: [-16.5, -1], roles: [], pin: ['instructor'], spot: [0, -2.6], deco: 'classroom', col: 0xcfe0f5 },
    { id: 'meet', name: '會議室', row: 'back', x: [-1, EXL], roles: [], pin: ['avtech'], spot: [4.0, -2.4], deco: 'meeting', col: 0xbfd9f2 },
    { id: 'workshop', name: 'AI 實作教室', row: 'front', x: [-16.5, 3], roles: [], pin: ['ta'], spot: [0, -2.6], deco: 'classroom', col: 0xd6e8f0 },
    { id: 'meet2', name: '小會議室', row: 'front', x: [3, EXL], deco: 'meeting', col: 0xc9dcef },
  ] },
  { n: 3, tag: '3F', name: '研究層', note: '投資研究圖書館・分析區・金融辦公室', rooms: [
    { id: 'archive', name: '投資研究圖書館', row: 'back', x: [-16.5, -1], roles: [], pin: ['librarian'], spot: [2.0, -0.6], deco: 'archive', col: 0xe8d8c0 },
    { id: 'intel', name: '分析區', dept: 'intel', row: 'back', x: [-1, EXL], roles: [], deco: 'datawall' },
    { id: 'fin', name: '金融辦公室', dept: 'fin', row: 'front', x: [-16.5, EXL], roles: [], deco: 'tradewall' },
  ] },
  { n: 4, tag: '4F', name: '開發層', note: 'AI 開發區・測試實驗室・驗證品管區', rooms: [
    { id: 'rnd', name: 'AI 開發區', dept: 'rnd', row: 'back', x: [-16.5, 3], roles: [], deco: 'servers' },
    { id: 'lab', name: '測試實驗室', row: 'back', x: [3, EXL], roles: [], pin: ['devicelab'], spot: [0, -0.6], deco: 'lab', col: 0xc9e8ee },
    { id: 'quality', name: '驗證品管區', dept: 'quality', row: 'front', x: [-16.5, EXL], roles: [], deco: 'seal' },
  ] },
  { n: 5, tag: '5F', name: '創作層', note: '內容創作工作室（綠幕）・後製剪輯・繪畫室・錄音室', rooms: [
    { id: 'design', name: '內容創作工作室', dept: 'design', row: 'back', x: [-16.5, -1], roles: [], spots: [[-2.4, -1.8], [-0.1, -1.8], [2.2, -1.8], [4.5, -1.8], [6.8, -1.8], [-2.4, 1.2], [-0.1, 1.2], [2.2, 1.2], [4.5, 1.2], [6.8, 1.2]], deco: 'greenscreen' },   // spots：西邊 4.5 m 留給攝影棚角
    { id: 'edit', name: '後製剪輯室', row: 'back', x: [-1, EXL], roles: [], pin: ['colorist'], spot: [0, -0.6], deco: 'editing', col: 0xcfd2ee },
    { id: 'paint', name: '繪畫室', row: 'front', x: [-16.5, -1], deco: 'easel', col: 0xf6d3e0 },
    { id: 'record', name: '錄音室', row: 'front', x: [-1, EXL], roles: [], pin: ['audio'], spot: [1.0, -0.6], deco: 'recording', col: 0xd8cbe8 },
  ] },
  { n: 6, tag: '6F', name: '共享層', note: '共享工作區・開放座位・咖啡吧', rooms: [
    { id: 'project', name: '共享工作區', dept: 'project', row: 'back', x: [-16.5, -1], roles: [], deco: 'kanban' },
    { id: 'cowork', name: '開放座位', row: 'back', x: [-1, EXL], roles: [], pin: ['community'], spot: [3, -0.6], deco: 'cowork', col: 0xe6d9bf },
    { id: 'pantry', name: '咖啡吧', row: 'front', x: [-16.5, -3], roles: [], pin: ['barista'], spot: [2.6, -0.6], deco: 'pantry', col: 0xf7d9a8 },
    { id: 'lounge6', name: '交誼區', row: 'front', x: [-3, EXL], deco: 'lounge', col: 0xd8e6c4 },
  ] },
  { n: 7, tag: '7F', name: '擴充層', note: '彈性擴充辦公・點靈室', rooms: [
    { id: 'spirit', name: '點靈室', dept: 'direct', row: 'back', x: [-16.5, -1], roles: [], pin: ['awakener'], deco: 'spirit' },
    { id: 'flex', name: '彈性辦公區', row: 'back', x: [-1, EXL], roles: [], pin: ['hr'], spot: [0, -0.6], deco: 'flexdesks', col: 0xe2e6d8 },
    { id: 'gym', name: '健身房', row: 'front', x: [-16.5, EXL], roles: [], pin: ['coach', 'safety'], spots: [[10.4, -2.4], [12.9, -2.4]], deco: 'gym', col: 0xe8e4dc },   // 2026-12-08 Quan：擴充區改成健身房
  ] },
  { n: 8, tag: '8F', name: '靜修層', note: '老闆辦公室・個人靜修書房・家庭餐飲・休憩區', rooms: [
    { id: 'boss', name: '老闆辦公室', dept: 'direct', row: 'back', x: [-16.5, -1], roles: [], deco: 'bossroom' },
    { id: 'myroom', name: '個人靜修書房', row: 'back', x: [-1, EXL], deco: 'myroom', col: 0xc9b5f3 },
    { id: 'dining', name: '家庭餐飲', row: 'front', x: [-16.5, 1], roles: [], pin: ['housekeeper'], spot: [2, -0.6], deco: 'dining', col: 0xf3dcb8 },
    { id: 'rest', name: '休憩區', row: 'front', x: [1, EXL], roles: [], pin: ['nurse'], spot: [2, -0.6], deco: 'lounge', col: 0xdfe8cf },
  ] },
  { n: 9, tag: '9F', name: '廚房層', note: '熱廚區・冷藏冷凍庫・乾貨庫・備料區・洗滌區・員工餐廳（掌杓人）', rooms: [
    { id: 'hotline', name: '熱廚區', row: 'back', x: [-16.5, 1], roles: [], pin: ['chef', 'linecook'], spots: [[-0.6, -0.55], [3.4, -0.55]], deco: 'hotline', col: 0xd9dcdc },
    { id: 'walkin', name: '冷藏冷凍庫', row: 'back', x: [1, 7.5], deco: 'walkin', col: 0xd3dade },
    { id: 'dry', name: '乾貨庫', row: 'back', x: [7.5, EXL], deco: 'drystore', col: 0xe3d8c4 },
    { id: 'prep', name: '備料區', row: 'front', x: [-16.5, -5], roles: [], pin: ['souschef', 'pastry'], spots: [[1.2, -0.6], [3.6, -0.6]], deco: 'prep', col: 0xdadedd },
    { id: 'wash', name: '洗滌區', row: 'front', x: [-5, 2], roles: [], pin: ['hygiene', 'steward'], spots: [[-1.4, -0.6], [1.4, -0.6]], deco: 'dishwash', col: 0xd5dcdf },
    { id: 'canteen', name: '員工餐廳', row: 'front', x: [2, EXL], roles: [], pin: ['dietitian'], spot: [2.4, -0.6], deco: 'canteen', col: 0xf1dfc0 },
  ] },
  { n: 10, tag: 'RF', name: '屋頂層', note: '太陽能板・機電設備・屋頂花園', roof: true, rooms: [
    { id: 'solar', name: '太陽能板', row: 'back', x: [-16.5, -1], deco: 'solar', col: 0xd2dce8 },
    { id: 'mech', name: '機電設備', row: 'back', x: [-1, EXL], deco: 'mech', col: 0xd6d2c8 },
    { id: 'garden', name: '屋頂花園', row: 'front', x: [-16.5, EXL], roles: [], pin: ['gardener'], spot: [-6, -0.6], deco: 'garden', col: 0xa9cf9f },
  ] },
];
const GF = FLOORS.findIndex(f => f.tag === '1F');   // 一樓（地面層）的索引
/* 兩種排法：外觀（樓層貼著疊、外牆蓋上、地下室藏在地面下）／剖面（各層拉開，看得到每層） */
const LAYOUT = { mode: 'ext' };
const YLEV = window.YUYU_LEVELS;   // 外觀建模（office3d-facade.js）的 1F…屋頂高度；沒載到就用固定樓高
const layoutY = (fi, mode = LAYOUT.mode) => mode === 'ext' && YLEV && fi >= GF && YLEV[fi - GF] != null ? YLEV[fi - GF] : (fi - GF) * (mode === 'ext' ? STOREY : FLH);
const floorY = fi => layoutY(fi);
function spanY(mode = LAYOUT.mode) { const lo = mode === 'ext' ? -14 : layoutY(0, mode); /* 外觀：地面下還有 B1／B2 剖面 */ return { lo, hi: layoutY(FLOORS.length - 1, mode) + 3 }; }
const midY = () => { const s = spanY(); return (s.lo + s.hi) / 2; };
// 依名冊把人分進部門房間：pin 指定的人坐專屬房間，其餘依部門坐部門房間（同部門多間時坐第一間）
{
  const all = FLOORS.flatMap(f => f.rooms), pinned = new Set(all.flatMap(r => r.pin || []));
  all.forEach(r => { if (!r.roles) return; r.roles = r.pin ? r.pin.filter(id => ROLES.some(x => x.id === id)) : []; });
  ROLES.forEach(role => { if (pinned.has(role.id)) return; const room = all.find(r => r.roles && !r.pin && r.dept === role.dept); if (room) room.roles.push(role.id); });
}
FLOORS.forEach(f => f.rooms.forEach(r => { const back = r.row === 'back'; r.z0 = back ? -ROWZ : CORR; r.z1 = back ? -CORR : ROWZ; [r.x0, r.x1] = r.x; r.cx = (r.x0 + r.x1) / 2; r.cz = (r.z0 + r.z1) / 2; r.w = r.x1 - r.x0; r.d = r.z1 - r.z0; r.sgn = back ? 1 : -1; r.outZ = back ? r.z0 + 0.9 : r.z1 - 0.9; r.inZ = back ? r.z1 - 0.9 : r.z0 + 0.9; }));
const floorGroups = [], roomLabels = [];
const office = new T.Group(); scene.add(office);

/* 小傢俱零件（2026-11-19 材質建模加強：照 Quan 給的寫實室內影片＋透天 3D 還原圖，學原理不照抄）
 * 影片裡讓人覺得「真」的是：布面有織紋和縫線、坐墊一塊一塊分開、大理石有紋路和亮面、植物是一片片葉子、燈罩會透光。
 * 這些都做成共用材質＋共用幾何，手機靠實例化和分級畫質撐，不降質。 */
let FM = null;
function furnMats() {
  if (FM) return FM;
  const weave = cvs(128, 128, (x, w, h) => {   // 亞麻織紋（凹凸用）
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i += 2) { x.fillStyle = i % 4 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'; x.fillRect(0, i, w, 1); }
    for (let i = 0; i < w; i += 2) { x.fillStyle = i % 4 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; x.fillRect(i, 0, 1, h); }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},.12)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  });
  weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(3, 3); weave.colorSpace = T.NoColorSpace;
  const marble = cvs(512, 512, (x, w, h) => {  // 白色大理石：灰色主紋＋細支紋＋淡暖色雲霧
    x.fillStyle = '#f3f0eb'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${200 + Math.random() * 30},${195 + Math.random() * 25},${185 + Math.random() * 20},.10)`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 40 + Math.random() * 120, 20 + Math.random() * 60, Math.random() * 3, 0, TAU); x.fill(); }
    const vein = (lw, a, n) => { for (let k = 0; k < n; k++) { let px = Math.random() * w, py = -20, ang = 0.9 + Math.random() * 0.5; x.strokeStyle = `rgba(110,108,112,${a})`; x.lineWidth = lw; x.beginPath(); x.moveTo(px, py); while (py < h + 20 && px > -40 && px < w + 40) { ang += (Math.random() - 0.5) * 0.5; px += Math.cos(ang) * 8; py += Math.sin(ang) * 8 + 2; x.lineTo(px, py); } x.stroke(); } };
    vein(3.2, 0.35, 3); vein(1.4, 0.3, 7); vein(0.7, 0.35, 14);
  });
  marble.wrapS = marble.wrapT = T.RepeatWrapping;
  const leaf = cvs(128, 256, (x, w, h) => {      // 寬葉（琴葉榕／天堂鳥的葉子）：中肋＋側脈＋邊緣深一點
    x.clearRect(0, 0, w, h);
    const gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2f5a2c'); gr.addColorStop(0.5, '#4f8a43'); gr.addColorStop(1, '#2c5428');
    x.fillStyle = gr; x.beginPath(); x.moveTo(w / 2, h - 4); x.bezierCurveTo(-10, h * 0.7, 4, h * 0.15, w / 2, 4); x.bezierCurveTo(w - 4, h * 0.15, w + 10, h * 0.7, w / 2, h - 4); x.fill();
    x.globalCompositeOperation = 'source-atop';
    x.strokeStyle = 'rgba(210,235,170,.75)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 6); x.stroke();
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(200,230,160,.45)'; for (let i = 0; i < 9; i++) { const y = h * 0.88 - i * h * 0.09; [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + sd * w * 0.22, y - 14, w / 2 + sd * w * 0.46, y - 30); x.stroke(); }); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '20,40,10' : '180,220,140'},.08)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  });
  const shade = cvs(64, 64, (x, w, h) => { x.fillStyle = '#f6efe2'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 2) { x.fillStyle = 'rgba(160,140,110,.12)'; x.fillRect(i, 0, 1, h); } });
  const mk = (o) => new T.MeshPhysicalMaterial(o);
  FM = {
    weave,
    fabric: new Map(),       // 顏色 → 布料
    marble: mk({ map: marble, color: 0xffffff, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 }),
    oak: mk({ map: realTex().wood, bumpMap: realTex().woodBump, bumpScale: 0.5, roughness: 0.48, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
    walnut: mk({ map: realTex().wood2, bumpMap: realTex().woodBump, bumpScale: 0.5, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35 }),
    blackSteel: mk({ color: 0x1d1e21, roughness: 0.38, metalness: 0.75 }),
    brass: mk({ color: 0xc9a25a, roughness: 0.28, metalness: 1 }),
    ceramic: mk({ color: 0xebe6dc, roughness: 0.62, clearcoat: 0.3, clearcoatRoughness: 0.6 }),
    ceramicD: mk({ color: 0x3b3936, roughness: 0.7, clearcoat: 0.2 }),
    terracotta: mk({ color: 0xb8714c, roughness: 0.9 }),
    soil: new T.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }),
    leaf: new T.MeshStandardMaterial({ map: leaf, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.55 }),
    stem: new T.MeshStandardMaterial({ color: 0x5b6a3a, roughness: 0.8 }),
    shade: new T.MeshStandardMaterial({ map: shade, color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 0.55, roughness: 0.9, side: T.DoubleSide }),
    bulb: new T.MeshStandardMaterial({ color: 0xfff4dc, emissive: 0xffd9a0, emissiveIntensity: 2.2 }),
    leafGeo: (() => { const g = new T.PlaneGeometry(0.22, 0.46, 1, 4); g.translate(0, 0.23, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), xx = p.getX(i); p.setZ(i, -0.10 * (y / 0.46) ** 2 + Math.abs(xx) * 0.25); } g.computeVertexNormals(); return g; })(),
  };
  FM.realMark = true;
  [FM.marble, FM.oak, FM.walnut, FM.blackSteel, FM.brass, FM.ceramic, FM.ceramicD, FM.terracotta, FM.leaf, FM.stem, FM.shade, FM.bulb].forEach(m => m.userData.real = true);
  return FM;
}
function fabric(col) {
  const F = furnMats(); if (F.fabric.has(col)) return F.fabric.get(col);
  const c = new T.Color(col), hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s * 0.72, Math.min(0.82, hsl.l * 0.95));   // 布料比純色再收一點彩度，比較像真的布
  const m = new T.MeshPhysicalMaterial({ color: c, roughness: 0.95, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new T.Color(0xffffff).lerp(c, 0.5), bumpMap: F.weave, bumpScale: 0.6 });
  m.userData.real = true; F.fabric.set(col, m); return m;
}
const PLANT_KIND = ['fig', 'bird', 'olive'];
function makePlant(parent, x, z, s = 1) {
  const F = furnMats();
  const g = new T.Group(); g.position.set(x, 0.08, z); g.scale.setScalar(s); parent.add(g);
  const seed = Math.abs(Math.sin(x * 12.9 + z * 78.2)) * 1000, rnd = (k) => (Math.sin(seed + k * 17.31) * 43758.5) % 1 + (Math.sin(seed + k * 17.31) < 0 ? 1 : 0);
  const kind = PLANT_KIND[Math.floor(rnd(1) * 3) % 3];
  // 盆器：圓錐筒形陶盆／深灰石盆，上緣一圈、底下木座
  const potMat = [F.ceramic, F.ceramicD, F.terracotta][Math.floor(rnd(2) * 3) % 3];
  mesh(cyl(0.3, 0.22, 0.5, 28), potMat, 0, 0.27, 0, g); mesh(new T.TorusGeometry(0.29, 0.02, 8, 28), potMat, 0, 0.52, 0, g).rotation.x = Math.PI / 2;
  mesh(cyl(0.28, 0.28, 0.02, 24), F.soil, 0, 0.5, 0, g);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => mesh(cyl(0.02, 0.02, 0.06, 6), F.walnut, a * 0.13, 0.02, b * 0.13, g));
  if (kind === 'olive') {   // 細幹＋很多小葉的樹形
    const tr = mesh(cyl(0.025, 0.04, 1.0, 8), F.walnut, 0, 0.98, 0, g); tr.rotation.z = 0.06;
    for (let i = 0; i < 46; i++) { const a = rnd(10 + i) * TAU, rr = 0.1 + rnd(60 + i) * 0.32, y = 1.2 + rnd(110 + i) * 0.55; const l = new T.Mesh(F.leafGeo, F.leaf); l.scale.set(0.35, 0.42, 0.35); l.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); l.rotation.set(-0.9 + rnd(160 + i) * 1.8, a, 0.6 * (rnd(200 + i) - 0.5)); l.castShadow = true; g.add(l); }
    return g;
  }
  const n = kind === 'fig' ? 26 : 14;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd(10 + i) * 0.6, h = kind === 'fig' ? 0.5 + rnd(20 + i) * 0.9 : 0.25 + rnd(20 + i) * 0.55;
    const lean = kind === 'fig' ? 0.12 : 0.28;
    const st = mesh(cyl(0.012, 0.018, h, 5), F.stem, Math.cos(a) * lean * h * 0.5, 0.52 + h / 2, Math.sin(a) * lean * h * 0.5, g); st.rotation.set(Math.sin(a) * lean, 0, -Math.cos(a) * lean); st.castShadow = false;
    const l = new T.Mesh(F.leafGeo, F.leaf);
    const sc = kind === 'fig' ? 0.95 + rnd(30 + i) * 0.4 : 1.25 + rnd(30 + i) * 0.5;
    l.scale.set(sc * (kind === 'bird' ? 0.85 : 1.05), sc, sc);
    l.position.set(Math.cos(a) * lean * h, 0.52 + h, Math.sin(a) * lean * h);
    l.rotation.order = 'YXZ'; l.rotation.set(-(kind === 'fig' ? 0.5 : 0.25) - rnd(40 + i) * 0.5, -a + Math.PI / 2, (rnd(50 + i) - 0.5) * 0.5);
    l.castShadow = true; g.add(l);
  }
  return g;
}
function texMat(tex, em) { return new T.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: em ? 0xffffff : 0x000000, emissiveMap: em ? tex : null, emissiveIntensity: em || 0 }); }
function texBox(g, w, h, d, tex, x, y, z, base = C.cream, em = 0) {
  if (tex === TEX.books) return bookcase(g, w, h, d, x, y, z, base);
  if (em > 0) return screenWall(g, w, h, d, tex, x, y, z, em);
  const b = clay(base); return mesh(new T.BoxGeometry(w, h, d), [b, b, b, b, texMat(tex, em), texMat(tex, em)], x, y, z, g);
}
/* 書櫃（取代原本貼一張書背圖的方塊）：實木側板、層板、背板；兩面都是一本本真的書，高矮厚薄顏色都不同，有的斜靠、有的平放 */
const BOOK_COL = [0x7b2d2a, 0x2f4a6b, 0x3e5b45, 0xc9b48a, 0x8a6a3e, 0x1f2a36, 0xe6dccb, 0x6b4a6e, 0xa3542f, 0x51606b, 0xd8b26a, 0x2b2b2b];
function bookcase(g, w, h, d, x, y, z, base) {
  const F = furnMats(), wood = base === C.wood2 || base === C.brown ? F.walnut : F.oak, grp = new T.Group(); grp.position.set(x, y - h / 2, z); g.add(grp);
  const t = 0.04; [-1, 1].forEach(sd => mesh(new T.BoxGeometry(t, h, d), wood, sd * (w / 2 - t / 2), h / 2, 0, grp));
  mesh(new T.BoxGeometry(w, t, d), wood, 0, h - t / 2, 0, grp); mesh(new T.BoxGeometry(w, 0.08, d), F.blackSteel, 0, 0.04, 0, grp);
  mesh(new T.BoxGeometry(w - 2 * t, h - 0.1, 0.02), wood, 0, h / 2, 0, grp);
  const bays = Math.max(1, Math.round(w / 0.9)), bw = (w - 2 * t) / bays; for (let b = 1; b < bays; b++) mesh(new T.BoxGeometry(0.03, h - 0.1, d), wood, -w / 2 + t + b * bw, h / 2, 0, grp);
  const nS = Math.max(2, Math.floor((h - 0.12) / 0.38)), sh = (h - 0.12 - t) / nS;
  for (let k = 1; k < nS; k++) mesh(new T.BoxGeometry(w - 2 * t, 0.025, d), wood, 0, 0.08 + k * sh, 0, grp);
  // 書：一個 InstancedMesh（手機也撐得住），每本自己的尺寸、顏色、角度
  const geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshStandardMaterial({ roughness: 0.75 }); mat.userData.real = true;
  const max = bays * nS * 2 * 30, im = new T.InstancedMesh(geo, mat, max); let n = 0;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
  let seed = Math.abs(x * 31.7 + z * 11.3 + y) % 1000; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const dd = d / 2 - 0.02;
  for (const face of [-1, 1]) for (let b = 0; b < bays; b++) for (let k = 0; k < nS; k++) {
    let px = -w / 2 + t + b * bw + 0.02; const end = px + bw - 0.06, y0 = 0.08 + k * sh + 0.0125;
    if (rnd() < 0.12) continue;   // 偶爾一格空著放擺飾的位置
    while (px < end && n < max) {
      const r = rnd(); if (r < 0.06) { px += 0.08 + rnd() * 0.1; continue; }   // 空隙
      const bh = sh * (0.62 + rnd() * 0.3), bt = 0.025 + rnd() * 0.035, bd = dd * (0.75 + rnd() * 0.2);
      if (r > 0.94 && px + 0.26 < end) {   // 平放一疊
        const st = 2 + (rnd() * 3 | 0); for (let i = 0; i < st && n < max; i++) { const th = 0.03 + rnd() * 0.02; e.set(0, (rnd() - 0.5) * 0.2, 0); q.setFromEuler(e); m4.compose(new T.Vector3(px + 0.12, y0 + th / 2 + i * th, face * (dd / 2 + 0.01)), q, new T.Vector3(0.22, th, bd * 0.9)); im.setMatrixAt(n, m4); im.setColorAt(n++, col.setHex(BOOK_COL[rnd() * BOOK_COL.length | 0])); }
        px += 0.26; continue;
      }
      const lean = r > 0.9 ? 0.22 : 0; e.set(0, 0, lean); q.setFromEuler(e);
      m4.compose(new T.Vector3(px + bt / 2 + lean * bh * 0.5, y0 + bh / 2 * Math.cos(lean), face * (dd / 2 + 0.01)), q, new T.Vector3(bt, bh, bd));
      im.setMatrixAt(n, m4); col.setHex(BOOK_COL[rnd() * BOOK_COL.length | 0]).multiplyScalar(0.85 + rnd() * 0.3); im.setColorAt(n++, col);
      px += bt + 0.003 + lean * bh;
    }
  }
  im.count = n; im.castShadow = true; im.receiveShadow = true; im.userData.keep = true; grp.add(im);
  return grp;
}
/* 牆面螢幕：超窄黑框＋亮面玻璃（會反光），畫面內容照舊 */
function screenWall(g, w, h, d, tex, x, y, z, em) {
  const F = furnMats(), grp = new T.Group(); grp.position.set(x, y, z); g.add(grp);
  mesh(rbox(w, h, Math.min(d, 0.08), 0.015), F.blackSteel, 0, 0, 0, grp);
  const sm = new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: em, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, color: 0x222222 }); sm.userData.real = true;
  [-1, 1].forEach(sd => { const p = mesh(new T.PlaneGeometry(w - 0.06, h - 0.06), sm, 0, 0, sd * (Math.min(d, 0.08) / 2 + 0.002), grp); if (sd < 0) p.rotation.y = Math.PI; p.castShadow = false; });
  if (y - h / 2 > 0.4) [-1, 1].forEach(sd => mesh(new T.BoxGeometry(0.06, y - h / 2, 0.06), F.blackSteel, sd * w * 0.3, -(y - h / 2) / 2 - h / 2 + 0.04, 0, grp));   // 落地支架
  return grp;
}
function standBoard(g, tex, w, h, x, z, em = 0, base = C.cream) { texBox(g, w, h, 0.14, tex, x, h / 2 + 0.55, z, base, em); [-1, 1].forEach(s => mesh(cyl(0.05, 0.05, 0.6, 8), clay(C.black), x + s * w * 0.38, 0.38, z, g)); }
function miniChair(g, x, z, ry = 0, col = C.black) {   // 單椅：包布坐墊（有織紋）＋微彎椅背＋黑鐵細腳
  const F = furnMats(), fb = fabric(col), c = new T.Group(); c.position.set(x, 0.08, z); c.rotation.y = ry; g.add(c);
  mesh(rbox(0.5, 0.09, 0.48, 0.04), fb, 0, 0.43, 0.01, c); const b = mesh(rbox(0.48, 0.42, 0.06, 0.03), fb, 0, 0.7, -0.23, c); b.rotation.x = -0.12;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, k]) => { const l = mesh(cyl(0.014, 0.012, 0.42, 6), F.blackSteel, a * 0.2, 0.2, k * 0.19, c); l.rotation.set(k * 0.06, 0, -a * 0.06); l.castShadow = false; });
}
function sofa(g, x, z, ry, col = C.purple) {   // 現代沙發：木腳＋底座＋三塊分開的坐墊＋靠墊＋細扶手＋抱枕
  const F = furnMats(), fb = fabric(new T.Color(col).lerp(new T.Color(0x3b3540), 0.3).getHex()), s = new T.Group(); s.position.set(x, 0.08, z); s.rotation.y = ry; g.add(s);   // 布色往深灰壓一點，像真的沙發布（11/19 註解吃掉了這兩句，沙發一直沒放進場景）
  [-1.08, 1.08].forEach(a => [-0.36, 0.36].forEach(b => mesh(cyl(0.03, 0.022, 0.14, 8), F.walnut, a, 0.07, b, s)));
  mesh(rbox(2.4, 0.22, 0.95, 0.05), fb, 0, 0.25, 0, s);
  [-0.73, 0, 0.73].forEach(o => { mesh(rbox(0.71, 0.17, 0.74, 0.07), fb, o, 0.44, 0.07, s); mesh(rbox(0.71, 0.5, 0.2, 0.09), fb, o, 0.68, -0.34, s); });
  mesh(rbox(2.4, 0.42, 0.14, 0.05), fb, 0, 0.55, -0.42, s);
  [-1, 1].forEach(a => mesh(rbox(0.16, 0.42, 0.95, 0.06), fb, a * 1.12, 0.52, 0, s));
  const pc = [0xf3efe6, new T.Color(col).lerp(new T.Color(0xffffff), 0.35).getHex(), 0xd6a85a];
  [[-0.85, 0.25], [0.9, -0.2], [0.55, 0.12]].forEach(([o, rz], i) => { const p = mesh(rbox(0.42, 0.4, 0.13, 0.06), fabric(pc[i % 3]), o, 0.74, -0.18, s); p.rotation.set(-0.25, rz * 0.6, rz); });
}
function tableRound(g, x, z, r = 1.0) {   // 大理石圓桌：亮面石材＋薄黑鐵收邊＋鬱金香座
  const F = furnMats(); mesh(cyl(r, r, 0.05, 48), F.marble, x, 0.86, z, g); mesh(cyl(r + 0.005, r + 0.005, 0.02, 48), F.blackSteel, x, 0.83, z, g);
  mesh(cyl(0.07, 0.07, 0.72, 16), F.blackSteel, x, 0.46, z, g); mesh(cyl(0.12, 0.38, 0.1, 32), F.blackSteel, x, 0.13, z, g);
}
function lamp(g, x, y, z, c = 0xffd98a) {
  const F = furnMats();
  if (y > 2.2) {   // 吊燈：細線＋霧面白色碗形燈罩（學影片裡的大顆吊燈），底下一個發光燈泡
    mesh(cyl(0.006, 0.006, 3.2 - y, 4), F.blackSteel, x, y + (3.2 - y) / 2 + 0.1, z, g).castShadow = false;
    const sh = mesh(new T.SphereGeometry(0.24, 32, 12, 0, TAU, 0, Math.PI * 0.42), F.ceramic, x, y - 0.05, z, g); sh.castShadow = false;
    mesh(new T.CircleGeometry(0.18, 24), F.shade, x, y - 0.02, z, g).rotation.x = Math.PI / 2;
    mesh(sph(0.07, 12, 8), F.bulb, x, y - 0.06, z, g).castShadow = false;
    return;
  }
  // 桌燈／立燈：黃銅細桿＋布燈罩會透光
  const base = y < 0.5 ? 0.08 : y - 0.25;
  mesh(cyl(0.11, 0.13, 0.03, 20), F.brass, x, base + 0.015, z, g);
  const ph = y < 0.5 ? 1.45 : 0.42; mesh(cyl(0.012, 0.012, ph, 8), F.brass, x, base + ph / 2, z, g);
  const sr = y < 0.5 ? 0.26 : 0.17; const sh = mesh(new T.CylinderGeometry(sr * 0.8, sr, sr * 1.1, 32, 1, true), F.shade, x, base + ph + sr * 0.3, z, g); sh.castShadow = false;
  mesh(sph(0.05, 10, 8), F.bulb, x, base + ph + 0.15 * sr, z, g).castShadow = false;
}

/* 隔間牆（2026-11-18 寫實化）：下半段 1.05 m 實牆（白色乳膠漆＋木壓條）、上半段到 2.7 m 是清玻璃隔間＋黑鐵細框；
 * 學分層平面圖的「剖視牆面」：面向鏡頭那一側的玻璃自動收起來，看得進房間，不用按鈕 */
const CUTWALLS = [];
const WALL_MAT = { glass: null, frame: null, plaster: null };
function wallSeg(g, x, z, len, axis, col, h = 0.9, nrm = null) {
  if (len < 0.05) return;
  const dx = axis === 'x' ? len : 0.16, dz = axis === 'x' ? 0.16 : len;
  if (h < 0.6) {   // 外側矮欄（對著外牆玻璃）
    mesh(new T.BoxGeometry(dx, h, dz), clay(0xf3efe7, { r: 0.9 }), x, h / 2 + 0.06, z, g);
    mesh(new T.BoxGeometry(dx + 0.02, 0.05, dz + 0.02), clay(0x3a3c40, { r: 0.85 }), x, h + 0.085, z, g);
    return;
  }
  if (!WALL_MAT.glass) {
    WALL_MAT.plaster = clay(0xf4f0e8, { r: 0.92 });
    WALL_MAT.frame = clay(0x2e3033, { r: 0.45, m: 0.6 });
    WALL_MAT.glass = new T.MeshPhysicalMaterial({ color: 0xe8f2f4, transparent: true, opacity: 0.18, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false });
  }
  const H0 = 1.05, H1 = 2.7;
  mesh(new T.BoxGeometry(dx, H0, dz), WALL_MAT.plaster, x, H0 / 2 + 0.06, z, g);
  mesh(new T.BoxGeometry(dx + 0.02, 0.05, dz + 0.02), clay(0x3a3c40, { r: 0.85 }), x, H0 + 0.085, z, g);                       // 剖切牆頂：深灰（學透天 3D 還原圖的剖面表現）
  mesh(new T.BoxGeometry(dx + 0.02, 0.06, dz + 0.02), new T.MeshStandardMaterial({ color: col, roughness: 0.8 }), x, 0.09, z, g);   // 踢腳板帶部門色
  const up = new T.Group(); up.position.set(x, 0, z); g.add(up);
  const gl = mesh(new T.BoxGeometry(axis === 'x' ? len : 0.03, H1 - H0 - 0.1, axis === 'x' ? 0.03 : len), WALL_MAT.glass, 0, (H0 + H1) / 2 + 0.06, 0, up);
  gl.castShadow = false; gl.receiveShadow = false; gl.renderOrder = 3;
  mesh(new T.BoxGeometry(axis === 'x' ? len : 0.07, 0.07, axis === 'x' ? 0.07 : len), WALL_MAT.frame, 0, H1 + 0.06, 0, up);
  const n = Math.max(1, Math.round(len / 1.2));
  for (let i = 1; i < n; i++) { const o = -len / 2 + i * len / n; mesh(new T.BoxGeometry(0.05, H1 - H0, 0.05), WALL_MAT.frame, axis === 'x' ? o : 0, (H0 + H1) / 2 + 0.06, axis === 'x' ? 0 : o, up); }
  up.traverse(o => { if (o.isMesh) { o.userData.keep = true; o.castShadow = false; } });
  if (nrm) CUTWALLS.push({ up, nx: nrm[0], nz: nrm[1], g });
}
let cutAz = null;
function updateCutWalls() {   // 鏡頭轉了才重算：牆的房間外側朝向鏡頭時收起上半段玻璃
  const az = controls.az; if (cutAz != null && Math.abs(wrapA(az - cutAz)) < 0.02) return; cutAz = az;
  const cx = Math.sin(az), cz = Math.cos(az);
  CUTWALLS.forEach(w => { w.up.visible = w.nx * cx + w.nz * cz < 0.3; });
}
function partitions(g, r, col) {
  const gap = 2.6;
  const zc = r.row === 'back' ? r.z1 : r.z0;                         // 走廊側：中間留門
  const nc = [0, r.row === 'back' ? 1 : -1];
  wallSeg(g, (r.x0 + r.cx - gap / 2) / 2, zc, r.cx - gap / 2 - r.x0, 'x', col, 0.9, nc); wallSeg(g, (r.x1 + r.cx + gap / 2) / 2, zc, r.x1 - r.cx - gap / 2, 'x', col, 0.9, nc);
  const zo = r.row === 'back' ? r.z0 : r.z1;   // 外側矮欄（大廳對著正門那段空出來）
  if (r.gate) { const [a, b] = r.gate; wallSeg(g, (r.x0 + a) / 2, zo, a - r.x0, 'x', col, 0.45); wallSeg(g, (b + r.x1) / 2, zo, r.x1 - b, 'x', col, 0.45); }
  else wallSeg(g, r.cx, zo, r.w, 'x', col, 0.45);
  const dz = r.row === 'back' ? r.z1 - 1.8 : r.z0 + 1.8, g0 = 2.0;  // 與右鄰房之間的隔板：靠走廊留門
  const za = r.z0, zb = r.z1, ga = dz - g0 / 2, gb = dz + g0 / 2;
  wallSeg(g, r.x1, (za + ga) / 2, ga - za, 'z', col, 0.9, [1, 0]); wallSeg(g, r.x1, (gb + zb) / 2, zb - gb, 'z', col, 0.9, [1, 0]);
  if (r.x0 <= -16.4) wallSeg(g, r.x0, r.cz, r.d, 'z', col, 0.45);
}

/* 區域地毯：羊毛平織、米白底＋細邊框＋部門色細線，四角流蘇感（學透天 3D 還原圖客廳的地毯） */
const RUG_TEX = {};
const RUG_ROOMS = new Set(['lounge', 'dining', 'myroom', 'bossroom', 'lobby', 'showcase', 'booths', 'meeting', 'canteen', 'cowork']);   // 廚房、機房、倉庫不鋪
function fabricRug(map) { const m = new T.MeshPhysicalMaterial({ map, roughness: 1, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new T.Color(0xffffff), bumpMap: furnMats().weave, bumpScale: 0.8 }); return m; }
function areaRug(g, r, col) {
  const key = col; if (!RUG_TEX[key]) RUG_TEX[key] = cvs(256, 176, (x, w, h) => {
    x.fillStyle = '#e9e1d2'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(120,100,80,.06)' : 'rgba(255,255,255,.25)'; x.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2); }
    x.strokeStyle = '#8a7a66'; x.lineWidth = 5; x.strokeRect(10, 10, w - 20, h - 20);
    x.strokeStyle = '#' + new T.Color(col).lerp(new T.Color(0x6b5a48), 0.35).getHexString(); x.lineWidth = 2.5; x.strokeRect(20, 20, w - 40, h - 40);
    // 原創格紋：細菱格（像窗格光影），顏色取房間色壓暗；外面再一圈素邊
    const ac = '#' + new T.Color(col).lerp(new T.Color(0x4a5560), 0.45).getHexString();
    x.save(); x.beginPath(); x.rect(26, 26, w - 52, h - 52); x.clip(); x.fillStyle = ac; x.globalAlpha = 0.55; x.fillRect(26, 26, w - 52, h - 52); x.globalAlpha = 1;
    x.strokeStyle = '#efe7d8'; x.lineWidth = 2.2; for (let k = -h; k < w + h; k += 22) { x.beginPath(); x.moveTo(k, 26); x.lineTo(k + h, h - 26 + h * 0); x.stroke(); x.beginPath(); x.moveTo(k + h, 26); x.lineTo(k, h); x.stroke(); }
    for (let i = 0; i < 2500; i++) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(Math.random() * w, Math.random() * h, 1, 1); } x.restore();
  });
  const rw = Math.min(r.w * 0.55, 5.2), rd = Math.min(r.d * 0.5, 3.4);
  const m = mesh(new T.BoxGeometry(rw, 0.02, rd), fabricRug(RUG_TEX[key]), r.cx, 0.125, r.cz, g); m.castShadow = false;
}
/* 樓梯：電梯後方一座直跑樓梯，實木踏板、白色踢板、黑鐵扶手，往上爬到樓層剖切高度為止（上樓 UP 箭頭貼地） */
let STAIR_MATS = null;
function buildStairs(g, fi) {
  if (!STAIR_MATS) STAIR_MATS = { tread: new T.MeshPhysicalMaterial({ color: 0xc8955c, roughness: 0.5, clearcoat: 0.4, map: TEX.wood }), riser: clay(0xf4f0e8, { r: 0.9 }), rail: clay(0x2e3033, { r: 0.45, m: 0.6 }), cut: clay(0x3a3c40, { r: 0.85 }) };
  const st = new T.Group(); st.position.set(15.6, 0.08, -6.5); g.add(st);
  const N = 13, run = 0.3, rise = 0.2, W = 1.25;
  for (let i = 0; i < N; i++) {
    const z = -i * run - run / 2, y = (i + 1) * rise;
    mesh(new T.BoxGeometry(W, 0.05, run + 0.03), STAIR_MATS.tread, 0, y, z, st);
    mesh(new T.BoxGeometry(W - 0.02, rise, 0.03), STAIR_MATS.riser, 0, y - rise / 2, z + run / 2, st);
  }
  // 斜樑側板（兩側）＋最高處的剖切面
  const L = Math.hypot(N * run, N * rise), ang = Math.atan2(N * rise, N * run);
  [-1, 1].forEach(sd => { const sb = mesh(new T.BoxGeometry(0.08, 0.32, L), STAIR_MATS.riser, sd * (W / 2 + 0.04), N * rise / 2 - 0.05, -N * run / 2, st); sb.rotation.x = ang; });
  mesh(new T.BoxGeometry(W + 0.16, 0.06, 0.12), STAIR_MATS.cut, 0, N * rise + 0.03, -N * run, st);
  // 扶手：外側一條斜扶手＋立柱
  const hr = mesh(new T.BoxGeometry(0.05, 0.05, L), STAIR_MATS.rail, W / 2 + 0.04, N * rise / 2 + 0.9, -N * run / 2, st); hr.rotation.x = ang;
  for (let i = 0; i <= N; i += 3) mesh(new T.BoxGeometry(0.03, 0.9, 0.03), STAIR_MATS.rail, W / 2 + 0.04, i * rise + 0.45, -i * run, st);
  // 樓梯下的牆（靠電梯那側封起來，看起來是結構體）
  mesh(new T.BoxGeometry(0.16, N * rise, N * run), STAIR_MATS.riser, -W / 2 - 0.08, N * rise / 2, -N * run / 2, st);
  mesh(new T.BoxGeometry(0.18, 0.05, N * run), STAIR_MATS.cut, -W / 2 - 0.08, N * rise + 0.02, -N * run / 2, st);
  // 地上「上樓」箭頭
  const at = cvs(128, 128, x => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 128, 128); x.fillStyle = 'rgba(60,62,66,.75)'; x.beginPath(); x.moveTo(64, 14); x.lineTo(104, 62); x.lineTo(78, 62); x.lineTo(78, 112); x.lineTo(50, 112); x.lineTo(50, 62); x.lineTo(24, 62); x.closePath(); x.fill(); });
  const ar = mesh(new T.PlaneGeometry(0.7, 0.7), new T.MeshStandardMaterial({ map: at, transparent: true, depthWrite: false }), 0, 0.02, 0.55, st); ar.rotation.x = -Math.PI / 2; ar.rotation.z = 0; ar.castShadow = false;
}

/* ===================== 材質寫實化（2026-11-19，學 Quan 給的室內導覽影片：大理石、木作、嵌燈、柔和日光） =====================
 * 1) 環境光貼圖：白天是暖白天空＋三片柔光箱（窗光），晚上是深藍夜空＋室內暖燈，讓所有物件有真實的反光與受光
 * 2) 家具材質換真的：木頭有紋理和凹凸、金屬是拉絲、黃銅有光澤、白色家具是烤漆、黑色是霧面粉體烤漆
 * 3) 每個房間天花嵌燈在地上的光暈（白天淡、晚上亮）
 * 小人（黏土 Q 版）不換，Quan 要人物維持風格化 */
const REAL = { envDay: null, envNight: null, mats: new Map(), pools: [] };
function buildRealEnv() {
  const pm = new T.PMREMGenerator(renderer);
  const mk = (top, hor, gnd, boxes) => {
    const s = new T.Scene(), g = new T.SphereGeometry(50, 48, 24), p = g.attributes.position, col = [], c = new T.Color(), cT = new T.Color(top), cH = new T.Color(hor), cG = new T.Color(gnd);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(cH).lerp(cT, Math.pow(y, 0.6)); else c.copy(cH).lerp(cG, Math.min(1, -y * 4)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    boxes.forEach(([x, y, z, w, h, color, k]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
    const t = pm.fromScene(s, 0.035).texture; g.dispose(); return t;
  };
  REAL.envDay = mk(0x9fc4ee, 0xf7ecdc, 0x8a8174, [[-30, 22, 18, 26, 14, 0xfff4e2, 3.2], [32, 18, 10, 18, 12, 0xe9f2ff, 2.0], [0, 45, 0, 30, 30, 0xffffff, 1.6]]);
  REAL.envNight = mk(0x0d1838, 0x2a2850, 0x1a1620, [[0, 40, 0, 26, 26, 0xffd9a8, 1.4], [-30, 10, 10, 12, 6, 0xffc890, 1.0]]);
  pm.dispose();
  scene.environment = REAL.envDay;
}
function realTex() {
  if (REAL.tex) return REAL.tex;
  const rep = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const grain = (dark) => rep(cvs(256, 256, x => {   // 家具木紋：細直紋＋偶爾山形紋
    x.fillStyle = dark ? '#7a5638' : '#c79d70'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { const y = rand(0, 256), a = rand(0.05, 0.22); x.strokeStyle = `rgba(${dark ? 40 : 110},${dark ? 24 : 70},${dark ? 12 : 36},${a})`; x.lineWidth = rand(0.5, 2); x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * 32, y + Math.sin(k * 0.9 + i) * rand(0.5, 3)); x.stroke(); }
    for (let i = 0; i < 4; i++) { const cx = rand(0, 256), cy = rand(0, 256); x.strokeStyle = `rgba(${dark ? 30 : 100},${dark ? 18 : 64},${dark ? 10 : 30},.18)`; x.lineWidth = 1; for (let r = 4; r < 40; r += 4) { x.beginPath(); x.ellipse(cx, cy, r * 3.2, r, 0, 0, 7); x.stroke(); } }
  }));
  const bumpOf = (draw) => rep(cvs(256, 256, x => { x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); draw(x); }));
  REAL.tex = {
    wood: grain(false), wood2: grain(true),
    woodBump: bumpOf(x => { for (let i = 0; i < 120; i++) { const y = rand(0, 256), v = rand(90, 170) | 0; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = rand(0.5, 1.6); x.beginPath(); x.moveTo(0, y); x.lineTo(256, y + rand(-2, 2)); x.stroke(); } }),
    brushed: rep(cvs(256, 256, x => { x.fillStyle = '#d6d8dc'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { const v = rand(170, 250) | 0; x.fillStyle = `rgba(${v},${v},${v},${rand(0.2, 0.5)})`; x.fillRect(0, rand(0, 256), 256, rand(0.5, 1.5)); } })),
    paint: bumpOf(x => { for (let i = 0; i < 9000; i++) { const v = rand(110, 150) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rand(0, 256), rand(0, 256), 1.5, 1.5); } }),
    // 嵌燈照在地上的光：照現實的光束衰減（中心最亮、邊緣平滑淡出，相鄰燈的光會融在一起），不是一顆顆硬邊白圓
    pool: cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let k = 0; k <= 10; k++) { const r = k / 10, a = Math.pow(Math.cos(Math.min(1, r) * Math.PI / 2), 2.4); g.addColorStop(r, `rgba(255,${Math.round(228 + 8 * (1 - r))},${Math.round(190 + 15 * (1 - r))},${a.toFixed(3)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  };
  return REAL.tex;
}
// 依原本的顏色換成寫實材質（同色共用一個材質，合併網格不會變多）
function realMat(m) {
  if (!m || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.map || m.transparent || (m.emissiveIntensity > 0 && m.emissive && m.emissive.getHex() !== 0)) return m;
  const hex = m.color.getHex(), key = hex + '|' + m.roughness + '|' + m.metalness;
  if (REAL.mats.has(key)) return REAL.mats.get(key);
  const X = realTex(); let n = null;
  const is = (...cs) => cs.includes(hex);
  if (is(C.wood, 0xc9b48a, 0xb98e5e)) n = new T.MeshPhysicalMaterial({ color: 0xffffff, map: X.wood, bumpMap: X.woodBump, bumpScale: 0.6, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.35 });   // 淺色實木（橡木）
  else if (is(C.wood2, C.brown)) n = new T.MeshPhysicalMaterial({ color: 0xffffff, map: X.wood2, bumpMap: X.woodBump, bumpScale: 0.6, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 });   // 深色胡桃木
  else if (is(C.silver)) n = new T.MeshStandardMaterial({ color: 0xc9ccd2, map: X.brushed, roughness: 0.32, metalness: 0.88 });   // 拉絲不鏽鋼
  else if (is(C.gold)) n = new T.MeshPhysicalMaterial({ color: 0xd6ab5e, roughness: 0.28, metalness: 0.95, clearcoat: 0.2 });       // 黃銅
  else if (is(C.black, C.ink, 0x2e3033, 0x3a3c40)) n = new T.MeshStandardMaterial({ color: hex, bumpMap: X.paint, bumpScale: 0.25, roughness: 0.42, metalness: m.metalness > 0.3 ? 0.7 : 0.25 });   // 霧面粉體烤漆
  else if (is(C.white, C.cream, C.cream2, C.wall, 0xf4f0e8, 0xf3efe7)) n = new T.MeshPhysicalMaterial({ color: hex, bumpMap: X.paint, bumpScale: 0.15, roughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.6 });   // 白色烤漆／乳膠漆
  else n = new T.MeshStandardMaterial({ color: hex, roughness: Math.min(0.9, m.roughness), metalness: m.metalness, bumpMap: X.paint, bumpScale: 0.12 });   // 其他彩色：帶細微表面
  REAL.mats.set(key, n); return n;
}
function realify(root, skip) {
  const walk = o => {
    if (skip.has(o)) return;
    if (o.isMesh && !o.userData.doll) {
      if (Array.isArray(o.material)) o.material = o.material.map(realMat); else o.material = realMat(o.material);
      // 木頭材質要有貼圖座標的比例：圓角盒的 uv 是 0–1，長的家具紋理會被拉長，所以用世界尺寸重新算一次大概的重複次數
      if (o.material && o.material.map && (o.material.map === REAL.tex.wood || o.material.map === REAL.tex.wood2)) o.receiveShadow = true;
    }
    o.children.forEach(walk);
  };
  walk(root);
}
// 嵌燈光暈：每個房間天花 2.4 m 一盞，地上一圈暖光（加法混色，一層一個網格）
function buildDownlights(fl, g) {
  const X = realTex(), pos = [], uv = [];
  const quadAt = (x, z, r) => { const y = 0.13; pos.push(x - r, y, z - r, x - r, y, z + r, x + r, y, z + r, x - r, y, z - r, x + r, y, z + r, x + r, y, z - r); uv.push(0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0); };
  fl.rooms.forEach(r => { if (fl.roof) return; const nx = Math.max(1, Math.round(r.w / 2.6)), nz = Math.max(1, Math.round(r.d / 2.6)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) quadAt(r.x0 + (i + 0.5) * r.w / nx, r.z0 + (j + 0.5) * r.d / nz, 1.7); });
  if (!fl.roof) for (let x = -15; x <= 15; x += 3) quadAt(x, 0, 1.3);   // 走廊
  if (!pos.length) return;
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (!REAL.poolMat) REAL.poolMat = new T.MeshBasicMaterial({ map: X.pool, transparent: true, opacity: 0.18, depthWrite: false, blending: T.AdditiveBlending });
  const m = new T.Mesh(geo, REAL.poolMat); m.renderOrder = 2; m.userData.keep = true; m.raycast = () => {}; g.add(m);
}
function realNight(n) {   // 白天／晚上換環境光、嵌燈亮度
  if (!REAL.envDay) return;
  const want = n > 0.55 ? REAL.envNight : REAL.envDay; if (scene.environment !== want) scene.environment = want;
  // 學娃娃屋夜景影片：深夜天花嵌燈調暗到三成，改由桌燈／立燈／吊燈各自在地上投一圈暖光（realism/night-glow.js），亮暗對比才出得來
  const late = ENV.period === '深夜' ? 0.35 : 1;
  if (REAL.poolMat) REAL.poolMat.opacity = 0.04 + n * 0.26 * late;   // 夜裡也只是柔和的光暈，不蓋過地板材質
}

let oldDoor = null;
/* 夜航沙盤（office3d-sandtable.js）：放在 1F 接待大廳中央 */
const SAND_AT = { x: 4.4, z: 4.6 };
let SAND = null;
try { if (window.SANDTABLE) SAND = window.SANDTABLE(T, { night: () => ENV.night, phone: GFX.lvl !== 'high' }); } catch (e) { console.warn('沙盤載入失敗', e); SAND = null; }
function buildBuilding() {
  const mkRoomLabel = (txt, css, pos, cls = 'dept') => { const el = document.createElement('div'); el.className = cls; el.textContent = txt; el.style.setProperty('--c', css); labelsEl.appendChild(el); return { el, local: pos, pos: pos.clone() }; };
  FLOORS.forEach((fl, fi) => {
    const g = new T.Group(); g.position.y = floorY(fi); office.add(g); floorGroups.push(g); fl.g = g;
    mesh(rbox(BW + 0.6, 0.9, BD + 0.6, 0.3), clay(C.cream2), 0, -0.52, 0, g).castShadow = false;
    mesh(rbox(BW, 0.22, BD, 0.1), clay(C.cream, { r: 0.9 }), 0, -0.05, 0, g).castShadow = false;
    floorPatch(g, BW - 0.6, CORR * 2, 0, 0.07, 0, TEX.tile, 0xffffff, 1.2);   // 走廊磁磚
    buildShell(fl, fi, g); if (fi === GF) buildGround(g);
    fl.rooms.forEach(r => {
      const dep = DEPTS.find(x => x.id === r.dept); const col = dep ? dep.color : (r.col || 0xe6d9bf);
      const tint = dep ? new T.Color(col).lerp(new T.Color(0x9b968e), 0.88) : new T.Color(col).lerp(new T.Color(C.cream), 0.4);   // 部門地毯：辦公室常見的暖灰方塊地毯，只帶一點部門色
      if (dep && FLOOR_BY_DECO[r.deco]) floorPatchKind(g, r.w - 0.3, r.d - 0.3, r.cx, 0.09, r.cz, FLOOR_BY_DECO[r.deco]);
      else if (dep) floorPatch(g, r.w - 0.3, r.d - 0.3, r.cx, 0.09, r.cz, TEX.carpet, tint, 1.0);
      else if (FLOOR_BY_DECO[r.deco]) floorPatchKind(g, r.w - 0.3, r.d - 0.3, r.cx, 0.09, r.cz, FLOOR_BY_DECO[r.deco]);
      else floorPatch(g, r.w - 0.3, r.d - 0.3, r.cx, 0.09, r.cz, TEX.wood, new T.Color(col).lerp(new T.Color(0xffffff), 0.9), 4.5);
      if (!dep && !fl.roof && fl.n > 0 && RUG_ROOMS.has(r.deco) && !(window.OFFICE_REALISM && OFFICE_REALISM.norug && OFFICE_REALISM.norug.has(r.id))) areaRug(g, r, col);   // 寫實模組自己鋪地毯的房間不鋪舊的   // 木地板房間鋪一張區域地毯
      mesh(rbox(r.w - 0.14, 0.03, r.d - 0.14, 0.34), new T.MeshStandardMaterial({ color: col, roughness: 0.9 }), r.cx, 0.075, r.cz, g).castShadow = false;
      partitions(g, r, col); decorate(r, g);
      if (window.OFFICE_REALISM) OFFICE_REALISM.room(r, g, fl, fi, { ...EXT_H, renderer, floorPatch });   // 每日寫實升級：dashboard/realism/
      const lb = mkRoomLabel(r.name, '#' + new T.Color(col).getHexString(), new T.Vector3(r.cx, 0.15, r.row === 'back' ? r.z0 + 0.35 : r.z1 - 0.35)); lb.floor = fi; lb.room = r; roomLabels.push(lb);
    });
    if (window.OFFICE_REALISM) OFFICE_REALISM.floor(fl, fi, g, { ...EXT_H, renderer, floorPatch, CORR, BW, BD });
    if (!fl.roof) buildStairs(g, fi);   // 每層都有樓梯（電梯後面），上下樓看得出來
    // 電梯廳
    const ex = 15.2, ez = -4.6;
    mesh(rbox(3.0, 3.4, 2.4, 0.15), clay(C.silver, { r: 0.5, m: 0.2 }), ex, 1.78, ez, g);
    [-1, 1].forEach(s => mesh(rbox(1.15, 2.6, 0.08, 0.03), clay(C.cream, { r: 0.4, m: 0.3 }), ex + s * 0.6, 1.4, ez + 1.22, g));
    const sg = cvs(128, 64, x => { x.fillStyle = '#1d1b22'; x.fillRect(0, 0, 128, 64); txt(x, fl.tag, 64, 34, 44, '#3ff0d0'); });
    const sp = mesh(new T.PlaneGeometry(1.0, 0.5), new T.MeshStandardMaterial({ map: sg, emissive: 0xffffff, emissiveMap: sg, emissiveIntensity: 0.8 }), ex, 3.0, ez + 1.25, g); sp.castShadow = false;
    makePlant(g, 16.2, 4.6, 1.1); makePlant(g, 14.2, 9.4, 0.9);
    miniChair(g, 15.2, 7.0, Math.PI, C.purple); miniChair(g, 16.0, 7.0, Math.PI, C.purple);
    // 走廊上的綠植
    makePlant(g, -16.2, 0, 0.9); makePlant(g, 6, 0.0, 0.8);
    if (fi === GF) { // 大門
      const door = new T.Group(); door.position.set(16.85, 0.08, 0); g.add(door); oldDoor = door;   // 舊的東側大門：外觀檔載入後拿掉（正門在南面正中）
      mesh(rbox(0.3, 2.9, 0.3, 0.1), clay(C.black), 0, 1.45, -1.4, door); mesh(rbox(0.3, 2.9, 0.3, 0.1), clay(C.black), 0, 1.45, 1.4, door);
      mesh(rbox(0.4, 0.4, 3.2, 0.14), clay(C.black), 0, 3.0, 0, door);
      mesh(rbox(0.1, 2.6, 1.3, 0.05), clay(C.purple, { r: 0.7 }), -0.1, 1.3, 0.62, door); mesh(sph(0.07), clay(C.gold, { r: 0.3, m: 0.6 }), -0.2, 1.3, 0.2, door);
      mesh(rbox(1.4, 0.04, 2.4, 0.02), fuzz(C.purple, C.lav), -0.9, 0.04, 0, door);
      const sgn = cvs(256, 64, x => { x.fillStyle = '#fbf3e2'; x.fillRect(0, 0, 256, 64); txt(x, '出入口', 128, 34, 36, '#5a4a6e'); });
      mesh(new T.PlaneGeometry(1.6, 0.4), new T.MeshStandardMaterial({ map: sgn }), -0.18, 3.0, 0, door).rotation.y = -Math.PI / 2;
    }
    const fl2 = mkRoomLabel(`${fl.tag}　${fl.name}`, '#e8c36a', new T.Vector3(-17, 0.15, ROWZ + 1.0), 'floortag'); fl2.floor = fi; roomLabels.push(fl2);
  });
}

/* 房間擺設 */
function decorate(r, g) {
  const { cx, cz, x0, x1, outZ, inZ, sgn } = r;
  // 每日寫實升級的房間可以整間換掉佈置（dashboard/realism/），回傳 true 就不畫舊的
  const RD = window.OFFICE_REALISM && OFFICE_REALISM.deco && OFFICE_REALISM.deco[r.deco];
  if (RD) { try { if (RD(r, g, { ...EXT_H, renderer, floorPatch }) === true) return; } catch (e) { console.warn('寫實佈置失敗，改用舊的', r.deco, e); } }
  const plants = (n = 2) => { makePlant(g, x0 + 0.8, outZ, 1.0); if (n > 1) makePlant(g, x1 - 0.8, outZ, 1.1); };
  switch (r.deco) {
    case 'kanban': standBoard(g, TEX.kanban, 4.4, 2.2, cx, outZ); plants(); makePlant(g, x1 - 0.8, inZ, 0.9); break;
    case 'meeting': {
      const L = Math.min(8, r.w * 0.5); mesh(rbox(L, 0.14, 1.9, 0.07), clay(C.wood2, { r: 0.6 }), cx, 0.85, cz, g); [-1, 1].forEach(s => mesh(rbox(0.3, 0.8, 1.2, 0.08), clay(C.black), cx + s * L * 0.36, 0.45, cz, g));
      for (let i = 0; i < 4; i++) { const x = cx - L * 0.38 + i * L * 0.25; miniChair(g, x, cz - 1.5, 0); miniChair(g, x, cz + 1.5, Math.PI); }
      miniChair(g, cx - L / 2 - 0.7, cz, Math.PI / 2); miniChair(g, cx + L / 2 + 0.7, cz, -Math.PI / 2);
      standBoard(g, TEX.board, 3.4, 1.9, cx, outZ); plants(); break; }
    case 'pantry': {
      {   // 咖啡吧（2026-11-19 寫實化）：橡木下櫃＋白色大理石檯面＋背牆開放層架；義式咖啡機（不鏽鋼、雙沖煮頭、壓力錶）、磨豆機、玻璃門冰箱、杯架、水槽龍頭
        const F = furnMats(), kx = cx - 1.5, kz = outZ, fz = sgn;   // fz：朝房間那一側
        mesh(new T.BoxGeometry(8, 0.86, 0.66), F.oak, kx, 0.51, kz, g); mesh(new T.BoxGeometry(7.9, 0.08, 0.6), F.blackSteel, kx, 0.12, kz + fz * 0.02, g);
        for (let k = 0; k < 8; k++) { mesh(new T.BoxGeometry(0.004, 0.76, 0.01), F.blackSteel, kx - 4 + (k + 1) * 0.888, 0.55, kz + fz * 0.335, g); mesh(new T.BoxGeometry(0.3, 0.02, 0.02), F.brass, kx - 4 + k * 0.888 + 0.444, 0.84, kz + fz * 0.345, g); }   // 門片縫與黃銅把手
        mesh(new T.BoxGeometry(8.1, 0.05, 0.72), F.marble, kx, 0.97, kz, g);
        for (let k = 0; k < 2; k++) { mesh(new T.BoxGeometry(7.6, 0.04, 0.3), F.oak, kx, 1.65 + k * 0.5, kz - fz * 0.2, g); }   // 背牆層架
        for (let k = 0; k < 14; k++) { const sx = kx - 3.4 + k * 0.5; if (k % 3 === 2) { mesh(cyl(0.07, 0.07, 0.22, 16), new T.MeshPhysicalMaterial({ color: 0xe8f2ee, transmission: 0.6, roughness: 0.08, transparent: true, opacity: 0.6 }), sx, 1.79, kz - fz * 0.2, g); mesh(cyl(0.06, 0.06, 0.12, 12), clay([0x5a3b26, 0x8a6a3e, 0xc9a77c][k % 3], { r: 0.9 }), sx, 1.74, kz - fz * 0.2, g); } else { for (let c = 0; c < 2; c++) mesh(cyl(0.045, 0.04, 0.09, 16), F.ceramic, sx - 0.06 + c * 0.12, 2.22, kz - fz * 0.2, g); } }
        // 義式咖啡機
        const em = new T.Group(); em.position.set(kx - 1.8, 1.0, kz - fz * 0.05); g.add(em);
        const ss = new T.MeshPhysicalMaterial({ color: 0xd4d7db, metalness: 1, roughness: 0.18, clearcoat: 0.5 }); ss.userData.real = true;
        mesh(rbox(0.85, 0.45, 0.5, 0.04), ss, 0, 0.225, 0, em); mesh(new T.BoxGeometry(0.86, 0.04, 0.5), F.blackSteel, 0, 0.47, 0, em); mesh(new T.BoxGeometry(0.7, 0.02, 0.18), F.blackSteel, 0, 0.03, fz * 0.3, em);
        [-0.2, 0.2].forEach(dx => { mesh(cyl(0.05, 0.05, 0.08, 16), ss, dx, 0.27, fz * 0.29, em); const h = mesh(cyl(0.012, 0.012, 0.16, 8), F.walnut, dx, 0.22, fz * 0.38, em); h.rotation.x = Math.PI / 2; mesh(cyl(0.035, 0.03, 0.07, 14), F.ceramic, dx, 0.075, fz * 0.3, em); });
        [-0.1, 0.1].forEach(dx => { const gg = mesh(new T.CircleGeometry(0.045, 20), clay(0xf4f2ea, { r: 0.3 }), dx, 0.38, fz * 0.252, em); if (fz < 0) gg.rotation.y = Math.PI; });
        for (let k = 0; k < 6; k++) mesh(cyl(0.035, 0.03, 0.07, 14), F.ceramic, -0.3 + k * 0.12, 0.53, 0, em);   // 機頂溫杯
        // 磨豆機
        mesh(rbox(0.2, 0.36, 0.26, 0.03), F.blackSteel, kx - 0.9, 1.18, kz - fz * 0.05, g); mesh(new T.CylinderGeometry(0.08, 0.05, 0.2, 16), new T.MeshPhysicalMaterial({ color: 0x6b4a2e, transmission: 0.3, roughness: 0.1, transparent: true, opacity: 0.8 }), kx - 0.9, 1.46, kz - fz * 0.05, g);
        // 水槽＋鵝頸龍頭
        mesh(new T.BoxGeometry(0.5, 0.02, 0.38), clay(0x9aa0a6, { m: 0.9, r: 0.25 }), kx + 0.6, 1.0, kz, g); const fau = mesh(new T.TorusGeometry(0.1, 0.012, 8, 16, Math.PI), F.brass, kx + 0.6, 1.2, kz - fz * 0.15, g); fau.rotation.y = Math.PI / 2; mesh(cyl(0.012, 0.012, 0.2, 8), F.brass, kx + 0.6, 1.1, kz - fz * 0.25, g);
        // 玻璃門冰箱（看得到裡面的牛奶、氣泡水）
        const fx = x1 - 1.1; [-1, 1].forEach(e => mesh(new T.BoxGeometry(0.05, 2.0, 0.7), F.blackSteel, fx + e * 0.425, 1.08, kz, g)); mesh(new T.BoxGeometry(0.9, 0.1, 0.7), F.blackSteel, fx, 2.03, kz, g); mesh(new T.BoxGeometry(0.9, 0.12, 0.7), F.blackSteel, fx, 0.14, kz, g); mesh(new T.BoxGeometry(0.9, 2.0, 0.04), F.blackSteel, fx, 1.08, kz - fz * 0.33, g);   // 冰箱外殼只做框，前面是玻璃門
        const gd = mesh(new T.BoxGeometry(0.8, 1.8, 0.02), new T.MeshPhysicalMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), fx, 1.1, kz + fz * 0.36, g); gd.castShadow = false;
        mesh(new T.BoxGeometry(0.78, 1.76, 0.02), clay(0xf4f2ea, { e: 0xfff4dc, ei: 0.5 }), fx, 1.1, kz - fz * 0.3, g); for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.78, 0.015, 0.55), clay(0xdfe6ea, { r: 0.2 }), fx, 0.29 + k * 0.42, kz, g);
        for (let k = 0; k < 4; k++) for (let b = 0; b < 5; b++) mesh(cyl(0.035, 0.035, 0.24, 10), clay([0xfbf8f2, 0x6fb3c9, 0x8cc37a, 0xe8b04a][k], { r: 0.4 }), fx - 0.28 + b * 0.14, 0.42 + k * 0.42, kz + fz * 0.2, g);
      }
      tableRound(g, cx + 0.5, cz + 0.2 * sgn, 1.1); [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + 0.6; { const px = cx + 0.5 + Math.cos(a) * 1.7, pz = cz + 0.2 * sgn + Math.sin(a) * 1.7; mesh(cyl(0.24, 0.24, 0.08, 24), fabric(0x5e5070), px, 0.52, pz, g); mesh(new T.TorusGeometry(0.18, 0.012, 6, 24), furnMats().brass, px, 0.3, pz, g).rotation.x = Math.PI / 2; [0, 1, 2, 3].forEach(l => { const lg = mesh(cyl(0.012, 0.012, 0.46, 6), furnMats().blackSteel, px + Math.cos(l * 1.57) * 0.17, 0.3, pz + Math.sin(l * 1.57) * 0.17, g); lg.castShadow = false; }); } });
      for (let i = 0; i < 4; i++) miniChair(g, x0 + 1.2 + i * 0.75, inZ + sgn * -0.2, Math.PI / 2 + (r.row === 'back' ? 0 : Math.PI) * 0, C.purple);
      mesh(rbox(1.4, 1.8, 0.5, 0.05), clay(C.wood), x0 + 1.0, 1.0, outZ + sgn * 1.4, g); for (let i = 0; i < 6; i++) mesh(rbox(0.28, 0.2, 0.2, 0.04), clay([C.red, C.gold, C.teal, C.pink, C.sage, C.lav][i]), x0 + 0.6 + (i % 3) * 0.4, 0.9 + Math.floor(i / 3) * 0.7, outZ + sgn * 1.4, g);
      plants(0); break; }
    case 'lobby': {
      {   // 接待櫃台：大理石檯面兩端垂直落地（瀑布邊）＋正面直紋實木格柵＋底部內縮黑色踢腳（學影片的中島）
        const F = furnMats(), kz = outZ + sgn * 1.4, kx = cx - 1.5;
        mesh(new T.BoxGeometry(6.4, 0.08, 1.05), F.marble, kx, 1.16, kz, g); [-1, 1].forEach(e => mesh(new T.BoxGeometry(0.08, 1.12, 1.05), F.marble, kx + e * 3.16, 0.6, kz, g));
        mesh(new T.BoxGeometry(6.24, 0.95, 0.9), F.oak, kx, 0.63, kz, g); mesh(new T.BoxGeometry(6.2, 0.1, 0.8), F.blackSteel, kx, 0.11, kz, g);
        for (let i = 0; i < 52; i++) mesh(new T.BoxGeometry(0.06, 0.9, 0.05), F.oak, kx - 3.06 + i * 0.12, 0.64, kz - sgn * 0.47, g).castShadow = false;
        [-1.6, 0.6].forEach(o => lamp(g, kx + o, 1.45, kz)); }
      standBoard(g, TEX.logo, 4.8, 1.1, cx - 1.5, outZ - sgn * 0.1);
      // 沙發區往東挪，中間空出來放夜航沙盤（整個夜航世界縮在桌上）
      const sx = SAND ? cx + 5.3 : cx + 2.2;
      sofa(g, sx, cz - 1.6, 0, 0x7a6699); sofa(g, sx, cz + 1.6, Math.PI, 0x7a6699); mesh(rbox(1.6, 0.1, 0.9, 0.05), clay(C.wood), sx, 0.5, cz, g);
      areaRug(g, { w: 7.6, d: 7.2, cx: sx, cz }, C.purple);   // 沙發區地毯：原創細菱格
      if (SAND) { SAND.group.position.set(SAND_AT.x, 0.08, SAND_AT.z); g.add(SAND.group); SAND.fi = FLOORS.indexOf(FLOORS.find(f => f.rooms.includes(r))); }
      lamp(g, sx + 2.0, 0.1, cz - 1.9);   // 立燈
      makePlant(g, x0 + 0.8, outZ, 1.4); makePlant(g, x1 - 0.8, outZ, 1.2); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'servers': {
      {   // 伺服器機櫃（2026-11-19）：42U 黑色機櫃、六角網孔門（看得到裡面一台台主機的燈號）、上方理線槽、地上冷通道蓋板
        const F = furnMats();
        const mesh2 = cvs(64, 128, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 5) for (let i = (j / 5 % 2) * 2.5; i < w; i += 5) { x.fillStyle = '#3a3c40'; x.fillRect(i, j, 3, 3); } });
        mesh2.wrapS = mesh2.wrapT = T.RepeatWrapping; mesh2.repeat.set(2, 4);
        const door = new T.MeshStandardMaterial({ map: mesh2, alphaMap: mesh2, transparent: true, opacity: 0.85, metalness: 0.6, roughness: 0.4, side: T.DoubleSide }); door.userData.real = true;
        const leds = [];
        for (let i = 0; i < 3; i++) { const x = x0 + 1.6 + i * 1.5; mesh(new T.BoxGeometry(1.1, 2.7, 1.0), F.blackSteel, x, 1.45, outZ - sgn * 0.02, g);
          for (let k = 0; k < 14; k++) { mesh(new T.BoxGeometry(0.96, 0.12, 0.02), clay(0x2a2c30, { r: 0.5, m: 0.4 }), x, 0.32 + k * 0.165, outZ + sgn * 0.47, g); for (let l = 0; l < 3; l++) leds.push([x - 0.4 + l * 0.05, 0.32 + k * 0.165, outZ + sgn * 0.485, (k + l + i) % 5 === 0 ? 0xffb340 : 0x3ad6a0]); }
          const dm = mesh(new T.PlaneGeometry(1.0, 2.6), door, x, 1.45, outZ + sgn * 0.505, g); if (sgn < 0) dm.rotation.y = Math.PI; dm.castShadow = false; dm.userData.keep = true;
          mesh(new T.BoxGeometry(1.1, 0.12, 0.3), clay(0x8a8f96, { m: 0.6, r: 0.4 }), x, 2.92, outZ, g); }
        const lm = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.6 }), im = new T.InstancedMesh(new T.BoxGeometry(0.02, 0.02, 0.01), lm, leds.length); const m4 = new T.Matrix4(), cc = new T.Color();
        leds.forEach(([lx, ly, lz, c], k) => { m4.makeTranslation(lx, ly, lz); im.setMatrixAt(k, m4); im.setColorAt(k, cc.setHex(c)); }); im.userData.keep = true; g.add(im);
        const fl = mesh(new T.BoxGeometry(4.6, 0.02, 1.2), new T.MeshStandardMaterial({ map: floorTex().raised, roughness: 0.7 }), x0 + 3.1, 0.125, outZ + sgn * 1.15, g); fl.castShadow = false;
      }
      [0, 1].forEach(i => { const b = mesh(lumpy(sph(0.5, 14, 10), 0.12, 6, i), fuzz(i ? C.purple : C.lav, C.white), x1 - 1.4 - i * 1.3, 0.4, outZ + sgn * 0.6, g); b.scale.set(1.2, 0.8, 1); });
      standBoard(g, TEX.board, 2.6, 1.5, x1 - 3.4, outZ); makePlant(g, x1 - 0.8, inZ, 0.9); break; }
    case 'seal': {
      const gz = r.inZ + sgn * -0.0; [-1, 1].forEach(s => mesh(rbox(0.32, 3.0, 0.32, 0.1), clay(C.black), cx + s * 1.7, 1.55, r.row === 'back' ? r.z1 : r.z0, g)); mesh(rbox(4.2, 0.45, 0.4, 0.14), clay(C.purple), cx, 3.1, r.row === 'back' ? r.z1 : r.z0, g);
      mesh(cyl(0.6, 0.7, 0.9, 20), clay(C.black), cx + 3.0, 0.55, outZ, g); mesh(cyl(0.38, 0.42, 0.12, 20), clay(C.red, { r: 0.5 }), cx + 3.0, 1.06, outZ, g); mesh(cyl(0.12, 0.15, 0.5, 12), clay(C.black), cx + 3.0, 1.4, outZ, g); mesh(sph(0.16), clay(C.gold, { m: 0.5, r: 0.3 }), cx + 3.0, 1.75, outZ, g);
      const ring = mesh(new T.TorusGeometry(0.85, 0.04, 8, 28), clay(C.teal, { e: C.teal, ei: 1.0 }), cx + 3.0, 0.14, outZ, g); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
      mesh(rbox(3, 0.9, 1.0, 0.08), clay(C.wood2), x0 + 2.2, 0.55, outZ, g); [0, 1, 2].forEach(i => mesh(rbox(0.6, 0.5, 0.5, 0.05), clay(C.wood), x0 + 1.2 + i * 0.9, 1.25, outZ, g));
      standBoard(g, TEX.board, 2.8, 1.6, x1 - 2.0, outZ); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'lab': {
      mesh(rbox(4, 0.95, 1.0, 0.08), clay(C.cream2), cx, 0.55, outZ, g); [0, 1, 2].forEach(i => { const f = buildProp('flask'); f.scale.setScalar(1.5); f.position.set(cx - 1.2 + i * 1.2, 1.4, outZ); g.add(f); });
      const glass = new T.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.35, roughness: 0.05 });
      mesh(rbox(2.0, 1.3, 1.2, 0.05), glass, cx, 0.75, cz + sgn * 0.5, g).castShadow = false; mesh(rbox(1.9, 0.8, 1.1, 0.04), clay(0x46c9e8, { t: true, op: 0.7 }), cx, 0.55, cz + sgn * 0.5, g).castShadow = false;
      const boat = mesh(new T.ConeGeometry(0.28, 0.5, 4), clay(C.cream), cx + 0.2, 1.0, cz + sgn * 0.5, g); boat.rotation.z = Math.PI; makePlant(g, x0 + 0.7, inZ, 0.8); break; }
    case 'easel': {
      [0, 1].forEach(i => { const x = x0 + 2.2 + i * 2.4; texBox(g, 1.4, 1.7, 0.08, TEX.paint, x, 1.75, outZ, C.cream); [-0.5, 0.5, 0].forEach(o => { const l = mesh(cyl(0.03, 0.03, 2.0, 6), clay(C.wood2), x + o * 0.7, 1.0, outZ + (o === 0 ? -0.5 : 0.35) * sgn, g); l.rotation.x = o === 0 ? -0.25 * sgn : 0.12 * sgn; }); });
      [C.purple, C.gold, C.teal, C.pink].forEach((c, i) => { mesh(cyl(0.18, 0.16, 0.3, 12), clay(c), x0 + 1.0 + i * 0.5, 0.25, outZ + sgn * 1.5, g); });
      standBoard(g, TEX.swatch, 3.0, 1.8, x1 - 2.4, outZ); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'archive': {
      [-1, 1].forEach(s => texBox(g, 4.4, 3.0, 0.7, TEX.books, cx + s * 2.8, 1.55, outZ, C.wood));
      [-1, 1].forEach(s => texBox(g, 4.4, 2.6, 0.7, TEX.books, cx + s * 2.8, 1.35, cz, C.wood));
      mesh(rbox(2.2, 0.1, 1.2, 0.05), clay(C.wood2), cx, 0.8, inZ, g); [-1, 1].forEach(s => mesh(rbox(0.12, 0.75, 0.9, 0.04), clay(C.black), cx + s * 0.95, 0.45, inZ, g)); lamp(g, cx + 0.6, 0.95, inZ); miniChair(g, cx, inZ + sgn * -1.0, r.row === 'back' ? Math.PI : 0, C.purple);
      mesh(rbox(0.12, 2.6, 0.06, 0.02), clay(C.wood2), x0 + 0.8, 1.35, outZ + sgn * 0.55, g).rotation.z = 0.12; makePlant(g, x1 - 0.8, inZ, 0.9); break; }
    case 'datawall': {
      texBox(g, 6.2, 2.6, 0.2, TEX.charts, cx - 1.2, 1.9, outZ, C.black, 0.95);
      const tp = buildProp('telescope'); tp.scale.setScalar(2.2); tp.position.set(x1 - 2.2, 1.6, outZ); tp.rotation.z = 0.5; g.add(tp); [-0.3, 0.3, 0].forEach((o, i) => { const l = mesh(cyl(0.025, 0.03, 1.5, 6), clay(C.wood2), x1 - 2.2 + o, 0.8, outZ + (i === 2 ? -0.3 : 0.2) * sgn, g); l.rotation.z = -o * 0.4; });
      for (let i = 0; i < 6; i++) mesh(cyl(0.22, 0.22, 0.06, 14), clay(C.gold, { m: 0.6, r: 0.3 }), x0 + 1.2, 0.14 + i * 0.07, outZ + sgn * 1.4, g);
      mesh(cyl(0.3, 0.4, 0.9, 12), clay(C.black), x1 - 0.9, 0.55, inZ, g); mesh(sph(0.42, 20, 14), clay(C.sky, { r: 0.4 }), x1 - 0.9, 1.4, inZ, g); makePlant(g, x0 + 0.8, inZ, 0.9); break; }
    case 'stage': {
      const sz = r.row === 'back' ? r.z0 + 2.3 : r.z1 - 2.3;
      mesh(rbox(8.4, 0.5, 4, 0.2), clay(C.purple, { r: 0.6 }), cx, 0.35, sz, g); texBox(g, 6.4, 1.7, 0.16, TEX.banner, cx, 2.9, sz - sgn * 1.7, C.cream, 0.5);
      [-1, 1].forEach(s => mesh(cyl(0.06, 0.06, 2.9, 8), clay(C.black), cx + s * 3.3, 1.5, sz - sgn * 1.7, g));
      mesh(rbox(0.8, 1.1, 0.6, 0.08), clay(C.wood2), cx, 1.1, sz, g); mesh(cyl(0.02, 0.02, 0.5, 6), clay(C.black), cx, 1.85, sz, g); mesh(sph(0.07), clay(C.black), cx, 2.13, sz, g);
      [-1, 1].forEach(s => { const t = mesh(cyl(0.16, 0.08, 0.35, 12), clay(C.gold, { m: 0.7, r: 0.3 }), cx + s * 3.2, 0.85, sz + sgn * 0.8, g); mesh(sph(0.08), clay(C.gold, { m: 0.7, r: 0.3 }), cx + s * 3.2, 1.1, sz + sgn * 0.8, g); });
      for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) miniChair(g, cx - 2.7 + i * 1.8, sz + sgn * (3.0 + row * 1.0), r.row === 'back' ? Math.PI : 0, C.purple);
      [-1, 1].forEach(s => { const c = mesh(new T.ConeGeometry(0.4, 0.8, 12), clay(0xfff1c2, { e: 0xffd98a, ei: 0.9 }), cx + s * 3.9, 2.8, sz - sgn * 1.4, g); c.rotation.z = s * 0.6; }); break; }
    case 'bossroom': {
      areaRug(g, { w: 11, d: 8.4, cx, cz: cz + 0.2 }, 0x4a3b6d);
      const w = buildProp('wheel'); w.scale.setScalar(3.4); w.position.set(x1 - 1.6, 2.1, outZ); w.rotation.x = 0; g.add(w); mesh(cyl(0.07, 0.07, 1.4, 8), clay(C.wood2), x1 - 1.6, 0.8, outZ - 0.04, g);
      texBox(g, 3.6, 2.8, 0.6, TEX.books, x0 + 2.3, 1.5, outZ, C.wood2); [0, 1].forEach(i => { const t = buildProp('flask'); t.scale.setScalar(0); }); mesh(new T.BoxGeometry(1.4, 0.8, 0.5), furnMats().walnut, x1 - 3.6, 0.5, outZ, g); mesh(new T.BoxGeometry(1.42, 0.03, 0.52), furnMats().marble, x1 - 3.6, 0.915, outZ, g); mesh(new T.BoxGeometry(1.3, 0.08, 0.4), furnMats().blackSteel, x1 - 3.6, 0.06, outZ, g); lamp(g, x1 - 3.2, 1.2, outZ); mesh(cyl(0.12, 0.08, 0.3, 24), furnMats().brass, x1 - 3.9, 1.08, outZ, g); makePlant(g, x0 + 0.8, inZ, 1.2); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'spirit': {
      const ring = mesh(new T.TorusGeometry(2.9, 0.06, 8, 40), clay(C.lav, { e: 0x9a7bd6, ei: 1.0 }), cx, 0.14, cz, g); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
      mesh(cyl(0.5, 0.65, 1.0, 20), clay(C.black), x1 - 2.0, 0.6, outZ, g); mesh(sph(0.55, 24, 16), new T.MeshPhysicalMaterial({ color: C.lav, emissive: 0x9a7bd6, emissiveIntensity: 1.1, roughness: 0.1 }), x1 - 2.0, 1.75, outZ, g);
      const pl = new T.PointLight(0xb89cff, 0.7, 7); pl.position.set(x1 - 2.0, 1.9, outZ); g.add(pl);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(cyl(0.07, 0.07, 0.3, 8), clay(C.cream), cx + Math.cos(a) * 2.9, 0.25, cz + Math.sin(a) * 2.9, g); mesh(sph(0.06), clay(0xfff1c2, { e: 0xffd98a, ei: 1.6 }), cx + Math.cos(a) * 2.9, 0.5, cz + Math.sin(a) * 2.9, g); }
      [0, 1, 2].forEach(i => mesh(sph(0.12, 10, 8), clay(C.lav, { e: 0x9a7bd6, ei: 1.2 }), cx - 2 + i * 1.8, 2.2 + (i % 2) * 0.4, cz - 2.0 * sgn, g)); makePlant(g, x0 + 0.8, outZ, 1.0); break; }
    case 'garden': {
      mesh(rbox(r.w - 0.5, 0.06, r.d - 0.5, 0.5), seasonMats.lawn, cx, 0.11, cz, g).castShadow = false;
      [[x0 + 2.4, outZ], [cx + 3.5, outZ], [x1 - 2.2, inZ + sgn * 1.0]].forEach(([x, z], i) => { mesh(cyl(0.2, 0.28, 1.6, 10), clay(C.wood2), x, 0.9, z, g); for (let k = 0; k < 16; k++) { const a = k * 2.4, e = -0.2 + (k / 16) * 1.5, rr = 0.75 + (k % 3) * 0.1; mesh(lumpy(sph(0.42 + (k % 4) * 0.06, 12, 9), 0.14, 6, i * 7 + k), (k % 3 ? seasonMats.leafA : seasonMats.leafB), x + Math.cos(a) * Math.cos(e) * rr, 2.25 + Math.sin(e) * 0.7, z + Math.sin(a) * Math.cos(e) * rr, g); } [0, 1, 2].forEach(b => { const br = mesh(cyl(0.05, 0.08, 1.0, 6), clay(C.wood2), x + Math.cos(b * 2.1) * 0.3, 1.9, z + Math.sin(b * 2.1) * 0.3, g); br.rotation.set(Math.sin(b * 2.1) * 0.6, 0, -Math.cos(b * 2.1) * 0.6); }); });   // 樹冠：十六團小葉簇（葉子紋理）＋三根主枝
      mesh(cyl(2.0, 2.0, 0.05, 28), clay(0x7fc8e8, { r: 0.15 }), cx - 2.5, 0.16, cz + 0.2, g); [0, 1, 2].forEach(i => mesh(cyl(0.22, 0.22, 0.02, 12), clay(C.sage2), cx - 3.0 + i * 0.7, 0.2, cz + 0.2 + (i % 2) * 0.5, g));
      mesh(rbox(2.2, 0.12, 0.7, 0.05), clay(C.wood), cx + 3.2, 0.55, cz + 0.8 * sgn, g); [-1, 1].forEach(s => mesh(rbox(0.1, 0.5, 0.6, 0.03), clay(C.black), cx + 3.2 + s * 0.9, 0.3, cz + 0.8 * sgn, g));
      const bed = mesh(lumpy(sph(0.6, 14, 10), 0.08, 6), fuzz(C.lav, C.white), cx + 6.4, 0.25, cz + 0.2, g); bed.scale.set(1.2, 0.4, 1.2); const cat = buildProp('cat'); cat.scale.setScalar(1.7); cat.position.set(cx + 6.4, 0.4, cz + 0.2); g.add(cat);
      [x0 + 1.5, x1 - 1.5].forEach(x => { mesh(cyl(0.05, 0.05, 2.4, 8), clay(C.black), x, 1.3, cz + 0.1, g); mesh(sph(0.2, 12, 8), clay(0xfff1c2, { e: 0xffd98a, ei: 1.5 }), x, 2.6, cz + 0.1, g); }); break; }
    /* ---------- 餘裕之境新房間（照 2026-11-09 設計圖） ---------- */
    case 'tanks': {   // 不鏽鋼水箱＋藍色水管
      [-1, 1].forEach((s2, i) => { const x = cx + s2 * 3.6; { const tt = eqTex().tank.clone(); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(4.6 / 4, 2.6 / 4); tt.needsUpdate = true; const tm = new T.MeshPhysicalMaterial({ map: tt, metalness: 0.75, roughness: 0.32, clearcoat: 0.3 }); tm.userData.real = true;
          mesh(new T.BoxGeometry(4.6, 2.6, 3.0), tm, x, 1.42, outZ + sgn * 1.0, g); mesh(new T.BoxGeometry(4.8, 0.12, 3.2), clay(0x5b6066, { r: 0.6 }), x, 0.06, outZ + sgn * 1.0, g);   // 組合式不鏽鋼水箱＋鋼構底座
          for (let k = 0; k < 5; k++) mesh(new T.BoxGeometry(0.1, 0.1, 3.2), clay(0x3f444a, { r: 0.5, m: 0.5 }), x - 2 + k, 0.17, outZ + sgn * 1.0, g);
          const lad = new T.Group(); lad.position.set(x + 2.35, 0, outZ + sgn * 1.0); g.add(lad); [-0.22, 0.22].forEach(dz => mesh(cyl(0.025, 0.025, 2.9, 8), clay(C.silver, { m: 0.8, r: 0.3 }), 0, 1.45, dz, lad)); for (let k = 0; k < 9; k++) mesh(cyl(0.015, 0.015, 0.44, 6), clay(C.silver, { m: 0.8, r: 0.3 }), 0, 0.3 + k * 0.3, 0, lad).rotation.x = Math.PI / 2;
          mesh(cyl(0.3, 0.3, 0.08, 20), clay(0xb0b6bd, { m: 0.8, r: 0.3 }), x - 1.2, 2.76, outZ + sgn * 1.4, g); [-1, 1].forEach(dx => mesh(cyl(0.12, 0.12, 0.35, 12), clay(0xb0b6bd, { m: 0.8, r: 0.3 }), x + dx * 0.8, 2.9, outZ + sgn * 0.6, g)); } mesh(rbox(0.5, 0.5, 0.06, 0.03), clay(C.gold), x - 1.4, 2.0, outZ + sgn * 2.55, g); });
      const pipe = clay(0x3f8fe0, { r: 0.4 }); const pz = inZ - sgn * 0.6; const pp = mesh(cyl(0.16, 0.16, r.w - 2, 12), pipe, cx, 2.3, pz, g); pp.rotation.z = Math.PI / 2;
      [-3.6, 3.6].forEach(dx => mesh(cyl(0.16, 0.16, 1.6, 12), pipe, cx + dx, 1.5, pz, g)); [-5.5, 0, 5.5].forEach(dx => mesh(rbox(0.3, 2.4, 0.3, 0.08), clay(0xf0c419), cx + dx, 1.2, pz + sgn * 0.6, g)); break; }
    case 'pumps': {   // 加壓馬達：藍色泵浦＋壓力錶
      for (let i = 0; i < 3; i++) { const x = x0 + 3 + i * 3.6, z = cz; mesh(rbox(2.4, 0.3, 1.4, 0.06), clay(0x8a8f99), x, 0.25, z, g); const b = mesh(cyl(0.55, 0.55, 1.5, 18), clay(0x2f6fd0, { r: 0.35, m: 0.2 }), x - 0.3, 0.95, z, g); b.rotation.z = Math.PI / 2; mesh(cyl(0.38, 0.38, 0.6, 18), clay(0x2a5cb0, { r: 0.4 }), x + 0.75, 0.95, z, g).rotation.z = Math.PI / 2; mesh(cyl(0.12, 0.12, 2.2, 10), clay(0x3f8fe0, { r: 0.4 }), x - 0.3, 2.2, z, g); const gauge = mesh(cyl(0.18, 0.18, 0.06, 16), clay(C.white, { e: 0xffffff, ei: 0.3 }), x - 0.3, 2.6, z + 0.15, g); gauge.rotation.x = Math.PI / 2; }
      const hp = mesh(cyl(0.12, 0.12, r.w - 2, 10), clay(0x3f8fe0, { r: 0.4 }), cx, 3.3, cz, g); hp.rotation.z = Math.PI / 2; mesh(rbox(1.4, 2.0, 0.6, 0.06), clay(C.cream2), x1 - 1.4, 1.1, outZ, g); break; }
    case 'elec': {    // 電氣室：成排配電盤，貼黃色警告
      for (let i = 0; i < 9; i++) { const x = x0 + 2 + i * 1.5; { const b = clay(0xd8d6cf, { r: 0.55 }), fm = new T.MeshStandardMaterial({ map: eqTex().panel, roughness: 0.5, metalness: 0.15 }); fm.userData.real = true; mesh(new T.BoxGeometry(1.3, 2.3, 0.8), [b, b, b, b, r.row === 'back' ? fm : b, r.row === 'back' ? b : fm], x, 1.22, outZ, g); mesh(new T.BoxGeometry(1.32, 0.1, 0.82), clay(0x2e3033, { r: 0.6 }), x, 0.12, outZ, g); } mesh(rbox(0.32, 0.28, 0.04, 0.02), clay(0xf0c419), x, 1.8, outZ + sgn * 0.42, g); mesh(sph(0.05), clay(i % 3 ? C.teal : C.red, { e: i % 3 ? C.teal : C.red, ei: 1.2 }), x + 0.4, 2.1, outZ + sgn * 0.42, g); }
      mesh(rbox(r.w - 2, 0.12, 0.6, 0.03), clay(0x9a9fa8, { m: 0.4 }), cx, 2.9, outZ + sgn * 1.2, g); mesh(rbox(1.2, 1.4, 0.6, 0.05), clay(0x8a8f99), x1 - 1.4, 0.8, inZ, g); break; }
    case 'parking': {   // 停車場：車位線、三台車、黃黑柱
      for (let i = 0; i <= 6; i++) mesh(rbox(0.1, 0.02, 4.4, 0.01), clay(C.white), x0 + 1 + i * 4.3, 0.1, outZ + sgn * 1.8, g).castShadow = false;
      [[0, 0xf4f2ee], [1, 0x6c8fd6], [3, 0xd94f5c], [5, 0xe8e4da]].forEach(([k, col]) => { const x = x0 + 3.15 + k * 4.3, c = new T.Group(); c.position.set(x, 0.08, outZ + sgn * 1.8); c.rotation.y = Math.PI / 2; g.add(c);
        mesh(rbox(3.6, 0.8, 1.7, 0.3), gloss(col), 0, 0.62, 0, c); mesh(rbox(2.0, 0.6, 1.5, 0.25), clay(0x2a3140, { r: 0.2, m: 0.3 }), -0.2, 1.25, 0, c); [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]].forEach(([a, b2]) => { const w = mesh(cyl(0.34, 0.34, 0.24, 14), clay(C.ink), a, 0.34, b2, c); w.rotation.x = Math.PI / 2; }); mesh(sph(0.1), clay(0xfff1c2, { e: 0xffe9a0, ei: 1 }), 1.8, 0.7, -0.5, c); mesh(sph(0.1), clay(0xfff1c2, { e: 0xffe9a0, ei: 1 }), 1.8, 0.7, 0.5, c); });
      [-6, 6].forEach(dx => { mesh(rbox(0.7, 3.0, 0.7, 0.08), clay(C.cream2), cx + dx, 1.55, inZ, g); for (let k = 0; k < 3; k++) mesh(rbox(0.74, 0.18, 0.74, 0.04), clay(k % 2 ? C.ink : 0xf0c419), cx + dx, 0.3 + k * 0.18, inZ, g); });
      const arrow = cvs(128, 128, x => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(64, 10); x.lineTo(110, 60); x.lineTo(80, 60); x.lineTo(80, 118); x.lineTo(48, 118); x.lineTo(48, 60); x.lineTo(18, 60); x.closePath(); x.fill(); });
      const ar = mesh(new T.PlaneGeometry(1.6, 1.6), new T.MeshStandardMaterial({ map: arrow, transparent: true }), x1 - 2, 0.11, cz, g); ar.rotation.x = -Math.PI / 2; ar.rotation.z = -Math.PI / 2; ar.castShadow = false; break; }
    case 'shelves': {   // 物流備品：藍色貨架＋紙箱＋油壓拖板車
      [0, 1].forEach(i => { const x = x0 + 3 + i * 5; [-1, 1].forEach(s2 => mesh(rbox(0.12, 2.6, 0.9, 0.03), clay(0x2f6fd0), x + s2 * 1.9, 1.38, outZ, g)); for (let k = 0; k < 3; k++) { mesh(rbox(3.9, 0.08, 0.95, 0.02), clay(0xf08a24), x, 0.4 + k * 0.9, outZ, g); for (let b = 0; b < 3; b++) if ((b + k + i) % 4) mesh(rbox(0.9, 0.55, 0.7, 0.04), clay(0xd2a66b), x - 1.2 + b * 1.2, 0.72 + k * 0.9, outZ, g); } });
      mesh(rbox(1.0, 0.18, 1.6, 0.04), clay(0xf0c419), x1 - 2.5, 0.2, cz, g); mesh(cyl(0.05, 0.05, 1.2, 8), clay(C.ink), x1 - 2.5, 0.8, cz + 0.85, g); [0, 1].forEach(k => mesh(rbox(0.8, 0.55, 0.7, 0.04), clay(0xd2a66b), x1 - 2.5, 0.58 + k * 0.56, cz - 0.2, g)); break; }
    case 'mailroom': {  // 收發室：包裹櫃＋櫃台
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) mesh(rbox(0.9, 0.6, 0.6, 0.04), clay(k === 1 && i === 2 ? C.teal : 0xd8dbe2, { r: 0.5, m: 0.2 }), x0 + 1.8 + i * 0.95, 0.45 + k * 0.63, outZ, g);
      mesh(rbox(4.2, 1.0, 0.9, 0.08), clay(C.wood), cx + 2.5, 0.6, cz, g); mesh(rbox(4.3, 0.08, 1.0, 0.04), clay(C.cream), cx + 2.5, 1.12, cz, g); [0, 1, 2].forEach(k => mesh(rbox(0.7, 0.5, 0.5, 0.04), clay(0xd2a66b), cx + 1.5 + k * 0.9, 1.4, cz, g)); makePlant(g, x1 - 0.8, inZ, 0.9); break; }
    case 'booths': {    // 訪客洽談：兩座玻璃靜音包廂
      const glass = new T.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false });
      [-1, 1].forEach(s2 => { const x = cx + s2 * 3.6, z = cz; mesh(rbox(4.2, 0.12, 3.6, 0.04), clay(C.wood), x, 3.0, z, g); [[-2.05, -1.75], [-2.05, 1.75], [2.05, -1.75], [2.05, 1.75]].forEach(([dx, dz]) => mesh(rbox(0.12, 2.9, 0.12, 0.03), clay(C.wood2), x + dx, 1.5, z + dz, g)); const gb = mesh(new T.BoxGeometry(4.0, 2.8, 3.4), glass, x, 1.5, z, g); gb.castShadow = false; gb.renderOrder = 3;
        sofa(g, x, z - sgn * 0.9, r.row === 'back' ? 0 : Math.PI, 0xe9dcc7); tableRound(g, x, z + sgn * 0.5, 0.6); lamp(g, x + 1.4, 1.0, z + sgn * 0.8); });
      makePlant(g, x0 + 0.8, outZ, 1.1); break; }
    case 'showcase': {  // 作品展示牆
      {   // 展示牆（2026-11-19）：三片獨立的白色雙面展板（之間留走道），兩面都裝了細木框＋白卡紙的作品，上方軌道投射燈
        const F = furnMats(), wz = outZ - sgn * 0.1;
        [[TEX.paint, 2.4, 1.7, x0 + 2.6], [TEX.swatch, 2.4, 1.7, x0 + 6.0], [TEX.logo, 2.4, 1.0, x0 + 9.4]].forEach(([tx, w, h, x]) => {
          mesh(new T.BoxGeometry(w + 0.6, 2.4, 0.16), clay(0xf6f3ec, { r: 0.92 }), x, 1.28, wz, g); mesh(new T.BoxGeometry(w + 0.62, 0.08, 0.18), F.blackSteel, x, 0.12, wz, g);
          const art = new T.MeshPhysicalMaterial({ map: tx, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.1 }); art.userData.real = true;
          [-1, 1].forEach(fd => { const fz = wz + fd * 0.1; mesh(new T.BoxGeometry(w + 0.12, h + 0.12, 0.04), F.oak, x, 1.45, fz, g);
            const mt = mesh(new T.PlaneGeometry(w, h), clay(0xfbfaf6, { r: 0.95 }), x, 1.45, fz + fd * 0.021, g); if (fd < 0) mt.rotation.y = Math.PI;
            const pl = mesh(new T.PlaneGeometry(w * 0.82, h * 0.8), art, x, 1.45, fz + fd * 0.023, g); if (fd < 0) pl.rotation.y = Math.PI; pl.castShadow = false; });
          const sp = mesh(cyl(0.06, 0.05, 0.16, 16), F.blackSteel, x, 3.05, wz + sgn * 1.2, g); sp.rotation.x = sgn * 0.8;
          const cone = mesh(new T.ConeGeometry(w * 0.55, 1.6, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0.07, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), x, 2.3, wz + sgn * 0.62, g); cone.rotation.x = sgn * 0.75; cone.castShadow = false; cone.userData.keep = true; cone.raycast = () => {};
        });
        mesh(new T.BoxGeometry(10.4, 0.04, 0.04), F.blackSteel, x0 + 6.0, 3.15, wz + sgn * 1.2, g);   // 軌道
      }
      [0, 1].forEach(i => { mesh(new T.BoxGeometry(0.9, 1.0, 0.9), clay(0xf6f3ec, { r: 0.85 }), x0 + 3.5 + i * 4, 0.58, cz, g); { const vg = mesh(new T.BoxGeometry(0.8, 0.8, 0.8), new T.MeshPhysicalMaterial({ color: 0xf2f8f8, transparent: true, opacity: 0.16, roughness: 0.03, clearcoat: 1, depthWrite: false }), x0 + 3.5 + i * 4, 1.49, cz, g); vg.castShadow = false; vg.renderOrder = 3; vg.userData.keep = true; } const o = buildProp(i ? 'orb' : 'flask'); o.scale.setScalar(1.6); o.position.set(x0 + 3.5 + i * 4, 1.4, cz); g.add(o); }); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'classroom': { // 教室：大螢幕＋一排排課桌椅
      texBox(g, Math.min(7, r.w * 0.45), 2.6, 0.2, TEX.charts, cx, 2.0, outZ, C.ink, 0.9);
      { const F = furnMats(), lx = cx + 4.6, lz = outZ + sgn * 1.0;   // 講台：胡桃木＋大理石檯面＋筆電＋鵝頸麥克風
        mesh(new T.BoxGeometry(1.1, 1.0, 0.6), F.walnut, lx, 0.58, lz, g); mesh(new T.BoxGeometry(1.16, 0.04, 0.66), F.marble, lx, 1.1, lz, g); mesh(new T.BoxGeometry(1.0, 0.08, 0.5), F.blackSteel, lx, 0.12, lz, g);
        mesh(rbox(0.34, 0.015, 0.24, 0.01), clay(C.silver, { r: 0.3, m: 0.85 }), lx - 0.2, 1.13, lz, g); const mic = mesh(new T.TorusGeometry(0.15, 0.008, 6, 16, Math.PI * 0.6), F.blackSteel, lx + 0.35, 1.25, lz, g); mic.rotation.z = 1.2;
        // 白板：鋁框亮面白板，上面有手寫流程圖，下緣筆槽放三支白板筆
        const wx = cx - Math.min(7, r.w * 0.45) / 2 - 2.2; mesh(new T.BoxGeometry(3.0, 1.4, 0.04), clay(0xb8bcc2, { m: 0.8, r: 0.3 }), wx, 1.9, outZ, g);
        const wb = new T.MeshPhysicalMaterial({ map: TEX.board, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }); wb.userData.real = true; [-1, 1].forEach(sd => { const pl = mesh(new T.PlaneGeometry(2.92, 1.32), wb, wx, 1.9, outZ + sd * 0.022, g); if (sd < 0) pl.rotation.y = Math.PI; pl.castShadow = false; });
        mesh(new T.BoxGeometry(2.4, 0.04, 0.1), clay(0xb8bcc2, { m: 0.8, r: 0.3 }), wx, 1.18, outZ + sgn * 0.06, g); [0x2b2b2b, 0x2f6fd0, 0xd04040].forEach((c, k) => mesh(cyl(0.012, 0.012, 0.13, 8), clay(c), wx - 0.3 + k * 0.1, 1.215, outZ + sgn * 0.06, g).rotation.z = Math.PI / 2);
        [-1, 1].forEach(sd => mesh(new T.BoxGeometry(0.05, 1.2, 0.05), clay(0xb8bcc2, { m: 0.8, r: 0.3 }), wx + sd * 1.3, 0.6, outZ, g)); }
      const cols = Math.max(3, Math.floor((r.w - 3) / 2.6)); for (let row = 0; row < 2; row++) for (let i = 0; i < cols; i++) { const x = cx + (i - (cols - 1) / 2) * 2.6, z = outZ + sgn * (2.8 + row * 2.0); mesh(rbox(1.8, 0.035, 0.7, 0.01), furnMats().oak, x, 0.84, z, g); [-0.8, 0.8].forEach(dx => { mesh(new T.BoxGeometry(0.04, 0.8, 0.04), furnMats().blackSteel, x + dx, 0.43, z, g); mesh(new T.BoxGeometry(0.06, 0.03, 0.62), furnMats().blackSteel, x + dx, 0.05, z, g); }); mesh(new T.BoxGeometry(1.6, 0.3, 0.012), clay(0xd8d6cf, { r: 0.6 }), x, 0.6, z - sgn * 0.3, g);   // 課桌：橡木桌板、T 字黑鐵腳、前擋板
        [-0.4, 0.4].forEach(dx => { mesh(rbox(0.3, 0.012, 0.21, 0.006), clay(C.silver, { r: 0.3, m: 0.85 }), x + dx, 0.865, z, g); mesh(rbox(0.2, 0.003, 0.28, 0.003), clay(0xfbf8f2, { r: 0.9 }), x + dx + 0.28, 0.86, z + 0.05, g); }); miniChair(g, x, z + sgn * 0.75, r.row === 'back' ? Math.PI : 0, 0x8cc3ee); }
      makePlant(g, x0 + 0.8, outZ, 1.0); break; }
    case 'tradewall': { // 金融辦公室：牆面多螢幕行情＋地球儀
      [-1, 0, 1].forEach(k => texBox(g, 3.4, 1.9, 0.16, TEX.charts, cx - 4 + k * 3.6, 2.2, outZ, C.ink, 0.95)); texBox(g, 3.0, 1.6, 0.16, TEX.charts, x1 - 3.4, 2.0, outZ, C.ink, 0.9);
      for (let i = 0; i < 6; i++) mesh(cyl(0.22, 0.22, 0.06, 14), clay(C.gold, { m: 0.6, r: 0.3 }), x0 + 1.2, 0.14 + i * 0.07, outZ + sgn * 1.4, g); mesh(cyl(0.3, 0.4, 0.9, 12), clay(C.black), x1 - 0.9, 0.55, inZ, g); mesh(sph(0.42, 20, 14), clay(C.sky, { r: 0.4 }), x1 - 0.9, 1.4, inZ, g); makePlant(g, x0 + 0.8, inZ, 0.9); break; }
    case 'greenscreen': { // 內容創作：綠幕＋燈架＋攝影機
      const gx = x0 + 4.2; mesh(rbox(6.4, 3.2, 0.12, 0.04), clay(0x3fcf5a, { r: 0.9 }), gx, 1.7, outZ - sgn * 0.3, g); mesh(rbox(6.4, 0.04, 2.4, 0.02), clay(0x3fcf5a, { r: 0.9 }), gx, 0.1, outZ + sgn * 0.9, g).castShadow = false;
      [-1, 1].forEach(s2 => { const lx = gx + s2 * 3.2, lz = outZ + sgn * 2.6; [-0.3, 0.3, 0].forEach((o, k) => { const l = mesh(cyl(0.025, 0.03, 2.2, 6), clay(C.ink), lx + o, 1.05, lz + (k === 2 ? 0.3 : -0.15), g); l.rotation.z = -o * 0.3; }); const box = mesh(rbox(0.8, 0.6, 0.3, 0.05), clay(C.white, { e: 0xffffff, ei: 0.8 }), lx, 2.3, lz, g); box.rotation.y = s2 * 0.6; });
      const cam = new T.Group(); cam.position.set(gx, 0.08, outZ + sgn * 3.6); g.add(cam); [-0.3, 0.3, 0].forEach((o, k) => mesh(cyl(0.02, 0.03, 1.3, 6), clay(C.ink), o, 0.65, k === 2 ? 0.3 : -0.15, cam)); mesh(rbox(0.6, 0.4, 0.4, 0.05), clay(C.ink), 0, 1.4, 0, cam); mesh(cyl(0.12, 0.14, 0.3, 12), clay(0x333340), 0, 1.4, -0.3 * sgn, cam).rotation.x = Math.PI / 2;
      standBoard(g, TEX.board, 2.4, 1.4, x1 - 2.2, outZ); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'editing': {   // 後製剪輯：三螢幕剪輯台
      for (let i = 0; i < 2; i++) { const x = cx - 3 + i * 6; mesh(rbox(4.2, 0.1, 1.2, 0.05), clay(C.wood2), x, 0.85, outZ + sgn * 0.6, g); [-1, 0, 1].forEach(k => texBox(g, 1.3, 0.8, 0.08, TEX.paint, x + k * 1.35, 1.45, outZ + sgn * 0.3, C.ink, 0.7)); [-1.6, 1.6].forEach(dx => mesh(rbox(0.1, 0.8, 1.0, 0.02), clay(C.ink), x + dx, 0.45, outZ + sgn * 0.6, g)); miniChair(g, x, outZ + sgn * 1.7, r.row === 'back' ? Math.PI : 0); }
      sofa(g, cx, inZ - sgn * 0.6, r.row === 'back' ? Math.PI : 0, 0x8a7bb8); makePlant(g, x1 - 0.8, inZ, 0.9); break; }
    case 'recording': { // 錄音室：吸音板、麥克風、鍵盤、鋼琴
      {   // 吸音牆（2026-11-19）：布包吸音板（有織紋）＋實木二次元擴散板交錯，下面一排橡木條吸音
        const F = furnMats();
        for (let i = 0; i < 6; i++) { const x = x0 + 1.5 + i * 1.5;
          if (i % 3 === 1) { mesh(new T.BoxGeometry(1.2, 1.2, 0.04), F.walnut, x, 1.8, outZ - sgn * 0.24, g); for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { const dpt = 0.03 + ((a * 7 + b * 3) % 5) * 0.025; mesh(new T.BoxGeometry(0.18, 0.18, dpt), F.oak, x - 0.5 + a * 0.2, 1.3 + b * 0.2, outZ - sgn * (0.22 - dpt / 2), g).castShadow = false; } }
          else mesh(rbox(1.2, 1.2, 0.08, 0.03), fabric(i % 2 ? 0x5e5070 : 0x7a6a8c), x, 1.8, outZ - sgn * 0.2, g); }
        for (let k = 0; k < 40; k++) mesh(new T.BoxGeometry(0.04, 0.8, 0.04), F.oak, x0 + 0.9 + k * 0.23, 0.55, outZ - sgn * 0.22, g).castShadow = false;
      }
      mesh(cyl(0.03, 0.03, 1.6, 8), clay(C.ink), cx - 2, 0.85, cz, g); mesh(cap(0.12, 0.2), clay(0x333340), cx - 2, 1.75, cz, g); mesh(rbox(2.4, 0.18, 0.8, 0.04), clay(C.ink), cx + 1.5, 0.9, cz, g); mesh(rbox(2.3, 0.04, 0.4, 0.02), clay(C.white), cx + 1.5, 1.0, cz + 0.15 * sgn, g); [-1, 1].forEach(s2 => mesh(rbox(0.1, 0.8, 0.6, 0.02), clay(C.ink), cx + 1.5 + s2 * 1.0, 0.45, cz, g));
      mesh(rbox(1.6, 1.0, 0.7, 0.08), clay(C.ink, { r: 0.3 }), x1 - 2.0, 0.6, outZ + sgn * 0.3, g); mesh(rbox(1.5, 0.05, 0.25, 0.02), clay(C.white), x1 - 2.0, 1.12, outZ + sgn * 0.6, g); makePlant(g, x1 - 0.8, inZ, 0.9); break; }
    case 'cowork': {    // 開放座位：長桌、筆電、吊燈
      [-1, 1].forEach(s2 => { const z = cz + s2 * 1.9; mesh(rbox(r.w - 4, 0.12, 1.4, 0.05), clay(C.wood, { r: 0.6 }), cx, 0.85, z, g); [-1, 1].forEach(e => mesh(rbox(0.12, 0.78, 1.2, 0.03), clay(C.ink), cx + e * (r.w / 2 - 2.6), 0.45, z, g)); const n = Math.floor((r.w - 5) / 1.8);
        for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 1.8; if (i % 2) { mesh(rbox(0.6, 0.03, 0.42, 0.02), clay(C.silver, { m: 0.5 }), x, 0.93, z, g); } miniChair(g, x, z - s2 * 1.0 * -1 + s2 * 0.0 + (s2 > 0 ? 1.0 : -1.0), s2 > 0 ? Math.PI : 0, 0x9cbfa5); }
        for (let i = 0; i < 3; i++) lamp(g, cx - 4 + i * 4, 3.0, z); });
      makePlant(g, x1 - 0.8, outZ, 1.1); break; }
    case 'lounge': {    // 交誼／休憩區：沙發、地毯、圓桌、閱讀燈
       sofa(g, cx - 1.6, cz - 1.7 * sgn, r.row === 'back' ? Math.PI : 0, 0xe5a48c); sofa(g, cx + 1.6, cz + 1.4 * sgn, r.row === 'back' ? 0 : Math.PI, 0x9cbfa5);
      mesh(cyl(0.7, 0.7, 0.08, 20), clay(C.wood), cx, 0.5, cz, g); mesh(cyl(0.12, 0.2, 0.4, 10), clay(C.wood2), cx, 0.28, cz, g); lamp(g, x1 - 1.4, 1.4, outZ + sgn * 0.6); mesh(cyl(0.45, 0.45, 0.4, 16), fuzz(0xf0c860, C.white), x0 + 2.0, 0.28, cz, g); makePlant(g, x0 + 0.8, outZ, 1.2); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'flexdesks': { // 彈性辦公：空桌、白板、還沒拆的箱子
      const n = Math.max(3, Math.floor((r.w - 3) / 3.2)); for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 3.2, z = cz + (row ? 1.5 : -1.5); mesh(rbox(2.2, 0.04, 1.0, 0.012), furnMats().oak, x, 0.84, z, g); [-1, 1].forEach(e => { mesh(new T.BoxGeometry(0.05, 0.78, 0.05), furnMats().blackSteel, x + e * 1.0, 0.43, z - 0.4, g); mesh(new T.BoxGeometry(0.05, 0.78, 0.05), furnMats().blackSteel, x + e * 1.0, 0.43, z + 0.4, g); mesh(new T.BoxGeometry(0.05, 0.04, 0.85), furnMats().blackSteel, x + e * 1.0, 0.8, z, g); }); miniChair(g, x, z + (row ? 0.9 : -0.9), row ? Math.PI : 0, 0xb8c4cc); }
      standBoard(g, TEX.board, 3.0, 1.6, x0 + 3, outZ); [0, 1, 2].forEach(k => mesh(rbox(0.8, 0.6, 0.7, 0.04), clay(0xd2a66b), x1 - 1.6, 0.4 + k * 0.6, outZ + sgn * (k ? 0 : 0.9), g)); makePlant(g, x1 - 0.8, inZ, 1.0); break; }
    case 'dining': {    // 家庭餐飲：長餐桌、廚房中島、冰箱
      mesh(rbox(5.4, 0.14, 1.8, 0.07), clay(C.wood, { r: 0.6 }), cx, 0.85, cz, g); [-2.2, 2.2].forEach(dx => mesh(rbox(0.16, 0.78, 1.4, 0.04), clay(C.wood2), cx + dx, 0.45, cz, g)); for (let i = 0; i < 4; i++) { const x = cx - 1.9 + i * 1.27; miniChair(g, x, cz - 1.4, 0, C.wood2); miniChair(g, x, cz + 1.4, Math.PI, C.wood2); }
      [0, 1, 2].forEach(k => mesh(cyl(0.25, 0.2, 0.12, 16), clay([C.white, 0xf3a6c4, 0xffd98a][k]), cx - 1 + k, 1.0, cz, g)); lamp(g, cx, 2.9, cz);
      mesh(rbox(6, 0.95, 0.85, 0.08), clay(C.cream2), cx - 1, 0.55, outZ, g); mesh(rbox(6.1, 0.08, 0.95, 0.04), clay(C.white), cx - 1, 1.05, outZ, g); mesh(rbox(1.2, 2.3, 1.0, 0.1), clay(C.silver, { m: 0.2, r: 0.35 }), x1 - 1.1, 1.2, outZ, g); makePlant(g, x0 + 0.8, inZ, 1.0); break; }
    /* ---------- 9F 廚房層（掌杓人的專業廚房） ---------- */
    case 'hotline': {   // 熱廚區：靠外牆一整排爐具＋上方抽油煙罩；中間是掌杓人的中島爐（在 buildStove）
      const S = clay(C.silver, { m: 0.45, r: 0.35 }), D = clay(0x5a5660, { m: 0.6, r: 0.3 }), K = clay(C.ink);
      const L = r.w - 2.4, lx = cx - 0.2, wz = outZ - sgn * 0.05;
      mesh(rbox(L, 0.86, 0.95, 0.04), S, lx, 0.47, wz, g); mesh(rbox(L + 0.06, 0.05, 1.0, 0.02), D, lx, 0.92, wz, g);
      // 由西到東：雙口炒爐、湯鍋爐、平底煎台、炸爐、蒸烤箱、烤箱
      const seg = L / 6, sx = i => lx - L / 2 + seg * (i + 0.5);
      [0, 1].forEach(k => { const x = sx(0) + (k - 0.5) * seg * 0.5; mesh(new T.TorusGeometry(0.2, 0.03, 8, 22), K, x, 0.96, wz, g).rotation.x = Math.PI / 2;
        const w = mesh(sph(0.26, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), clay(0x2b2622, { m: 0.6, r: 0.35 }), x, 1.2, wz, g); w.material.side = T.DoubleSide; });
      mesh(cyl(0.34, 0.32, 0.55, 22), S, sx(1), 1.22, wz, g); mesh(cyl(0.35, 0.35, 0.04, 22), D, sx(1), 1.5, wz, g);
      mesh(rbox(seg * 0.85, 0.04, 0.75, 0.01), clay(0x3a3640, { m: 0.7, r: 0.25 }), sx(2), 0.97, wz, g);
      mesh(rbox(seg * 0.8, 0.1, 0.7, 0.02), S, sx(3), 0.98, wz, g); [-1, 1].forEach(k => mesh(rbox(seg * 0.3, 0.06, 0.5, 0.01), clay(0xe6b04a, { r: 0.3 }), sx(3) + k * seg * 0.2, 1.0, wz, g));
      [4, 5].forEach(i => { mesh(rbox(seg * 0.85, 1.0, 0.85, 0.05), S, sx(i), 1.45, wz, g); mesh(rbox(seg * 0.55, 0.55, 0.02, 0.02), clay(0x1b1d24, { r: 0.15, e: 0xff9a4a, ei: 0.25 }), sx(i), 1.45, wz + sgn * 0.44, g);
        mesh(rbox(seg * 0.6, 0.04, 0.05, 0.02), K, sx(i), 1.82, wz + sgn * 0.46, g); mesh(rbox(0.16, 0.06, 0.02, 0.01), clay(0x46d9c0, { e: 0x46d9c0, ei: 1.2 }), sx(i) + seg * 0.3, 1.86, wz + sgn * 0.44, g); });
      // 抽油煙罩（人走得過去，導航不會擋）
      mesh(rbox(L + 0.3, 0.55, 1.3, 0.04), S, lx, 2.45, wz + sgn * 0.15, g); mesh(rbox(L + 0.32, 0.06, 1.32, 0.02), D, lx, 2.16, wz + sgn * 0.15, g);
      for (let i = 0; i < 6; i++) mesh(rbox(seg * 0.7, 0.03, 0.5, 0.01), clay(0x8b8796, { m: 0.6 }), sx(i), 2.15, wz + sgn * 0.3, g);
      mesh(rbox(0.8, 1.4, 0.8, 0.04), S, lx, 3.25, wz, g);
      // 西牆：刀架與掛勺、出菜單夾
      mesh(rbox(1.6, 0.06, 0.06, 0.02), D, x0 + 1.4, 1.7, inZ + sgn * 0.2, g);
      for (let i = 0; i < 5; i++) { const lad = buildProp('ladle'); lad.position.set(x0 + 0.8 + i * 0.3, 1.45, inZ + sgn * 0.25); g.add(lad); }
      mesh(rbox(0.8, 0.86, 0.6, 0.04), S, x1 - 0.7, 0.47, cz, g); for (let i = 0; i < 3; i++) mesh(cyl(0.16, 0.14, 0.22, 16), clay([0xf6efe2, 0xd9622b, 0xc9ccd6][i]), x1 - 0.7, 1.03 + i * 0.22, cz, g);   // 疊好的碗
      break; }
    case 'walkin': {    // 步入式冷藏庫＋冷凍庫：不鏽鋼箱體、厚門、溫度顯示
      const S = clay(C.silver, { m: 0.4, r: 0.4 }), W = r.w / 2 - 0.4;
      [[-1, '冷藏 3°C', 0x46d9c0], [1, '冷凍 −18°C', 0x9cc7f0]].forEach(([k, label, lc]) => {
        const x = cx + k * (W / 2 + 0.2), d = r.d - 2.6, z = outZ - sgn * (d / 2 - 0.45);
        mesh(rbox(W, 2.6, d, 0.06), S, x, 1.38, z, g);
        for (let i = 1; i < 4; i++) mesh(rbox(0.03, 2.5, d + 0.02, 0.01), clay(0xa9adb8, { m: 0.5 }), x - W / 2 + i * W / 4, 1.38, z, g);
        const fz = z + sgn * (d / 2 + 0.02); mesh(rbox(1.0, 2.0, 0.08, 0.04), clay(0xe8eaee, { m: 0.3, r: 0.4 }), x, 1.08, fz, g);
        mesh(rbox(0.06, 0.5, 0.08, 0.02), clay(C.ink), x + 0.38, 1.1, fz + sgn * 0.06, g);
        const lt = cvs(256, 64, c => { c.fillStyle = '#1b1d24'; c.fillRect(0, 0, 256, 64); txt(c, label, 128, 34, 30, '#' + lc.toString(16).padStart(6, '0')); });
        const pl = mesh(new T.PlaneGeometry(0.8, 0.2), new T.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 0.6 }), x, 2.3, fz + sgn * 0.05, g); if (sgn < 0) pl.rotation.y = Math.PI;
        for (let i = 0; i < 6; i++) mesh(rbox(0.06, 1.9, 0.01, 0.005), clay(0xdfe8ec, { t: true, op: 0.6 }), x - 0.45 + i * 0.18, 1.05, fz + sgn * 0.08, g);   // 塑膠門簾
      });
      break; }
    case 'drystore': {  // 乾貨庫：鐵層架、米袋、調味料罐
      const S = clay(C.silver, { m: 0.45, r: 0.4 });
      [0, 1].forEach(k => { const z = k ? outZ : outZ - sgn * 2.2, len = r.w - 1.6;
        [0.3, 0.9, 1.5, 2.1].forEach(y => mesh(rbox(len, 0.04, 0.6, 0.01), S, cx, y, z, g)); [-1, 1].forEach(s2 => [-1, 1].forEach(t2 => mesh(cyl(0.025, 0.025, 2.2, 6), S, cx + s2 * len / 2, 1.1, z + t2 * 0.27, g)));
        for (let i = 0; i < Math.floor(len / 0.3); i++) { const x = cx - len / 2 + 0.2 + i * 0.3, y = [0.3, 0.9, 1.5][i % 3] + 0.13, c = [0xd9622b, 0xf1c75b, 0x9cbfa5, 0xf6efe2, 0x6e4b3b, 0xe35d6a][(i * 7 + k) % 6];
          if (i % 4 === 3) mesh(rbox(0.24, 0.2, 0.3, 0.03), clay(0xc99b6d), x, y, z, g); else { mesh(cyl(0.08, 0.08, 0.2, 12), clay(c, { r: 0.4 }), x, y, z, g); mesh(cyl(0.085, 0.085, 0.04, 12), clay(C.ink), x, y + 0.12, z, g); } } });
      for (let i = 0; i < 5; i++) { const b = mesh(lumpy(rbox(0.6, 0.35, 0.42, 0.12), 0.05, 6, i), clay(0xeee3c9, { r: 0.9 }), x0 + 0.8 + (i % 3) * 0.66, 0.26 + Math.floor(i / 3) * 0.34, inZ - sgn * 0.3, g); b.rotation.y = (i % 2) * 0.2; }   // 米袋
      break; }
    case 'prep': {      // 備料區：兩條不鏽鋼備料檯、分色砧板、刀架、秤、洗手台
      const S = clay(C.silver, { m: 0.45, r: 0.35 }), L = r.w - 3;
      [cz - 1.45, cz + 1.45].forEach((z, k) => { mesh(rbox(L, 0.06, 0.8, 0.02), S, cx, 0.9, z, g); mesh(rbox(L - 0.1, 0.04, 0.7, 0.01), S, cx, 0.35, z, g);
        [-1, 1].forEach(a => [-1, 1].forEach(b => mesh(cyl(0.03, 0.03, 0.88, 6), S, cx + a * (L / 2 - 0.1), 0.45, z + b * 0.33, g)));
        const boards = [0xe35d6a, 0x7fb069, 0x9cc7f0, 0xf1c75b, 0xfbf8f2];
        for (let i = 0; i < 4; i++) { const x = cx - L / 2 + 1.0 + i * (L - 2) / 3; mesh(rbox(0.5, 0.03, 0.35, 0.01), clay(boards[(i + k) % 5]), x, 0.95, z, g);
          [0, 1, 2].forEach(j => mesh(sph(0.05, 10, 8), clay([0xf2c14e, 0x7fb069, 0xe35d6a, 0xf6efe2][(i + j + k) % 4]), x - 0.12 + j * 0.12, 1.0, z - 0.08, g));
          mesh(rbox(0.22, 0.012, 0.04, 0.005), clay(C.silver, { m: 0.8, r: 0.2 }), x + 0.05, 0.975, z + 0.1, g); }
      });
      mesh(rbox(0.32, 0.08, 0.3, 0.02), clay(C.white), cx + L / 2 - 0.4, 0.98, cz + 1.45, g);   // 秤
      mesh(rbox(1.2, 0.08, 0.08, 0.02), clay(0x5a5660, { m: 0.6 }), cx, 1.6, outZ - sgn * 0.0, g);   // 磁鐵刀架
      for (let i = 0; i < 6; i++) mesh(rbox(0.04, 0.32, 0.01, 0.005), clay(C.silver, { m: 0.85, r: 0.15 }), cx - 0.5 + i * 0.2, 1.42, outZ - sgn * 0.05, g);
      mesh(rbox(0.7, 0.86, 0.55, 0.04), S, x0 + 0.8, 0.47, outZ, g); mesh(cyl(0.2, 0.15, 0.12, 16), clay(0x3a3640, { m: 0.6 }), x0 + 0.8, 0.86, outZ, g);   // 洗手台
      standBoard(g, TEX.board, 1.8, 1.0, x1 - 1.4, outZ);
      break; }
    case 'dishwash': {  // 洗滌區：三槽水槽、罩式洗碗機、碗盤架
      const S = clay(C.silver, { m: 0.45, r: 0.35 }), z = outZ;
      mesh(rbox(r.w - 1.4, 0.86, 0.8, 0.04), S, cx, 0.47, z, g);
      [0, 1, 2].forEach(i => { const x = x0 + 1.2 + i * 0.85; mesh(rbox(0.7, 0.05, 0.6, 0.02), clay(0x6e6a76, { m: 0.7, r: 0.25 }), x, 0.92, z, g); mesh(cyl(0.02, 0.02, 0.45, 6), S, x, 1.15, z - sgn * 0.3, g); const sp = mesh(cyl(0.02, 0.02, 0.25, 6), S, x, 1.36, z - sgn * 0.18, g); sp.rotation.x = Math.PI / 2; });
      mesh(rbox(1.1, 1.7, 0.9, 0.05), S, x0 + 4.4, 1.15, z, g); mesh(rbox(1.0, 0.1, 0.04, 0.02), clay(C.ink), x0 + 4.4, 1.6, z - sgn * 0.47, g);   // 罩式洗碗機
      mesh(rbox(0.2, 0.08, 0.02, 0.01), clay(0x46d9c0, { e: 0x46d9c0, ei: 1.2 }), x0 + 4.75, 1.85, z - sgn * 0.46, g);
      [0, 1].forEach(k => { const x = x1 - 1.0 - k * 0.0, rz = cz + (k ? 1.2 : -0.6) * -sgn; mesh(rbox(1.0, 1.7, 0.5, 0.02), clay(C.silver, { m: 0.5 }), x, 0.93, rz, g);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) mesh(cyl(0.11, 0.11, 0.015, 14), clay(i % 3 ? 0xfbf8f2 : 0xd9622b), x - 0.38 + i * 0.15, 0.35 + j * 0.4, rz, g).rotation.x = Math.PI / 2; });
      break; }
    case 'canteen': {   // 員工餐廳：出餐口（保溫燈）＋長桌，大家來這裡吃掌杓人做的飯
      const S = clay(C.silver, { m: 0.45, r: 0.35 });
      mesh(rbox(4.2, 1.05, 0.7, 0.05), S, x0 + 2.6, 0.55, inZ + sgn * 0.0, g); mesh(rbox(4.3, 0.06, 0.8, 0.02), clay(C.wood, { r: 0.6 }), x0 + 2.6, 1.1, inZ, g);
      for (let i = 0; i < 4; i++) { const x = x0 + 1.1 + i * 1.0; mesh(rbox(0.8, 0.12, 0.5, 0.03), S, x, 1.18, inZ, g); mesh(cyl(0.012, 0.012, 0.9, 6), clay(C.ink), x, 1.95, inZ, g); mesh(cyl(0.12, 0.18, 0.18, 14, 1, true), clay(0xd9622b, { e: 0xff8a3a, ei: 0.6 }), x, 1.45, inZ, g).material.side = T.DoubleSide; }
      for (let i = 0; i < 4; i++) mesh(cyl(0.16, 0.13, 0.12, 14), clay([0xf6efe2, 0xf1c75b, 0x7fb069, 0xe35d6a][i]), x0 + 1.1 + i * 1.0, 1.3, inZ, g);
      const nT = Math.max(1, Math.floor((r.w - 1.2) / 3.4));
      for (let t = 0; t < nT; t++) { const x = x0 + 1.4 + (t + 0.5) * (r.w - 1.6) / nT;
        mesh(rbox(1.0, 0.1, 3.0, 0.04), clay(C.wood, { r: 0.6 }), x, 0.82, cz + sgn * 0.6, g); mesh(rbox(0.5, 0.76, 0.12, 0.03), clay(C.wood2), x, 0.42, cz + sgn * 0.6, g);
        for (let i = 0; i < 3; i++) { const z = cz + sgn * 0.6 - 1.0 + i * 1.0; miniChair(g, x - 0.85, z, Math.PI / 2, C.wood2); miniChair(g, x + 0.85, z, -Math.PI / 2, C.wood2); mesh(cyl(0.14, 0.11, 0.06, 14), clay(C.white), x - 0.25, 0.9, z, g); mesh(cyl(0.14, 0.11, 0.06, 14), clay(C.white), x + 0.25, 0.9, z, g); }
        lamp(g, x, 2.9, cz + sgn * 0.6); }
      makePlant(g, x1 - 0.8, outZ, 1.2); makePlant(g, x1 - 0.8, inZ, 1.0);
      break; }
    case 'solar': {     // 屋頂：成排傾斜的太陽能板
      const solarTex = cvs(256, 160, x => { x.fillStyle = '#2b4f9e'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#a9c4f2'; x.lineWidth = 3; for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(i * 256 / 6, 0); x.lineTo(i * 256 / 6, 160); x.stroke(); } for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, j * 40); x.lineTo(256, j * 40); x.stroke(); } });
      const sm = [clay(0xb8bcc2, { m: 0.8, r: 0.3 }), clay(0xb8bcc2, { m: 0.8, r: 0.3 }), new T.MeshPhysicalMaterial({ map: eqTex().solar, roughness: 0.15, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }), clay(0xd0d3d8, { r: 0.6 }), clay(0xb8bcc2, { m: 0.8, r: 0.3 }), clay(0xb8bcc2, { m: 0.8, r: 0.3 })]; sm[2].userData.real = true;
      for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) { const p = new T.Group(); p.position.set(x0 + 2.8 + i * 4.6, 0.9, outZ + sgn * (1.0 + row * 2.8)); p.rotation.x = -0.45 * sgn; g.add(p); mesh(new T.BoxGeometry(4.2, 0.08, 2.2), sm, 0, 0, 0, p); [-1.8, 1.8].forEach(dx => mesh(cyl(0.05, 0.05, 1.0, 6), clay(C.silver, { m: 0.5 }), dx, -0.5, 0, p)); }
      break; }
    case 'mech': {      // 機電設備：冷卻水塔與室外機，用木格柵遮起來
      for (let i = 0; i < 3; i++) { const x = x0 + 2.4 + i * 3.4; mesh(rbox(2.6, 1.8, 2.2, 0.1), clay(0xdcdfe4, { m: 0.3, r: 0.5 }), x, 1.0, outZ + sgn * 1.0, g); const fan = mesh(cyl(0.9, 0.9, 0.12, 32), [clay(0x4a4f5a), (() => { const m = new T.MeshStandardMaterial({ map: eqTex().fan, roughness: 0.5, metalness: 0.4 }); m.userData.real = true; return m; })(), clay(0x4a4f5a)], x, 1.95, outZ + sgn * 1.0, g); for (let k = 0; k < 12; k++) mesh(new T.BoxGeometry(2.62, 0.03, 0.03), clay(0x8a8f96, { m: 0.5, r: 0.4 }), x, 0.3 + k * 0.12, outZ + sgn * (1.0 + 1.11), g); mesh(cyl(0.1, 0.1, 0.16, 10), clay(C.silver), x, 2.0, outZ + sgn * 1.0, g); }
      for (let i = 0; i < 26; i++) mesh(rbox(0.16, 2.6, 0.16, 0.03), clay(C.wood, { r: 0.6 }), x0 + 0.6 + i * (r.w - 1.2) / 25, 1.38, inZ - sgn * 0.6, g); break; }
    default: if (window.OFFICE_EXT && OFFICE_EXT.decorate) OFFICE_EXT.decorate(r, g, EXT_H);
  }
}
// 給外掛檔用的工具（外掛不能直接碰這個檔案裡的變數）
const EXT_H = { T, TEX, C, GFX, cvs, txt, star5, cloud, mesh, rbox, cyl, sph, cap, clay, fuzz, gloss, lumpy, texBox, standBoard, makePlant, lamp, sofa, tableRound, miniChair, rand, pick, TAU };

/* ===================== 質感：地板材質、大樓外殼、地面廣場、描邊、接地陰影 ===================== */
function buildTextures3() {
  const rep = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  // 實木地板（2026-11-18 寫實化）：橡木長條板、每片色差、年輪紋、節眼、板縫陰影、表面塗裝反光
  TEX.wood = rep(cvs(512, 512, x => {
    x.fillStyle = '#b98d5f'; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) {
      let px = -rand(0, 300);
      while (px < 512) {
        const w = rand(220, 380), tone = rand(-22, 18), y0 = r * 64;
        const g = x.createLinearGradient(px, 0, px + w, 0); g.addColorStop(0, `rgb(${206 + tone},${163 + tone},${116 + tone})`); g.addColorStop(0.5, `rgb(${196 + tone},${152 + tone},${106 + tone})`); g.addColorStop(1, `rgb(${210 + tone},${168 + tone},${120 + tone})`);
        x.fillStyle = g; x.fillRect(px, y0 + 1, w - 1.5, 62);
        for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(${110 + rand(-20, 20)},70,35,${rand(0.08, 0.22)})`; x.lineWidth = rand(0.6, 2.2); x.beginPath(); const y = y0 + 4 + k * 6.6 + rand(-2, 2); x.moveTo(px, y); x.bezierCurveTo(px + w * 0.3, y + rand(-5, 5), px + w * 0.65, y + rand(-5, 5), px + w, y + rand(-2, 2)); x.stroke(); }
        if (rand(0, 1) < 0.35) { const kx = px + rand(30, w - 30), ky = y0 + rand(16, 48); x.fillStyle = 'rgba(90,55,25,.45)'; x.beginPath(); x.ellipse(kx, ky, rand(4, 8), rand(2, 4), 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(90,55,25,.2)'; x.lineWidth = 1; x.beginPath(); x.ellipse(kx, ky, 12, 6, 0, 0, 7); x.stroke(); }
        x.fillStyle = 'rgba(60,36,18,.55)'; x.fillRect(px + w - 1.5, y0, 1.5, 64);
        px += w;
      }
      x.fillStyle = 'rgba(60,36,18,.5)'; x.fillRect(0, r * 64, 512, 1.5); x.fillStyle = 'rgba(255,240,220,.12)'; x.fillRect(0, r * 64 + 1.5, 512, 2);
    }
  }));
  // 辦公區：50×50 方塊地毯，相鄰方塊紋理轉 90°（真實鋪法），圈絨顆粒
  TEX.carpet = rep(cvs(256, 256, x => {
    x.fillStyle = '#d9d6cf'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const t = rand(-8, 8), ox = i * 128, oy = j * 128; x.fillStyle = `rgb(${226 + t},${223 + t},${216 + t})`; x.fillRect(ox, oy, 128, 128);
      x.strokeStyle = 'rgba(90,86,80,.10)'; x.lineWidth = 1.2;
      for (let k = 0; k < 128; k += 4) { x.beginPath(); if ((i + j) % 2) { x.moveTo(ox + k, oy); x.lineTo(ox + k, oy + 128); } else { x.moveTo(ox, oy + k); x.lineTo(ox + 128, oy + k); } x.stroke(); }
    }
    for (let i = 0; i < 9000; i++) { const v = rand(0, 1); x.fillStyle = v < 0.5 ? 'rgba(40,36,30,.07)' : 'rgba(255,255,255,.3)'; x.fillRect(rand(0, 256), rand(0, 256), 1.3, 1.3); }
    x.fillStyle = 'rgba(80,76,70,.18)'; [0, 128].forEach(o => { x.fillRect(o, 0, 1, 256); x.fillRect(0, o, 256, 1); });
  }));
  // 走廊：白色大理石 60×60，灰色雲紋穿過板縫、細縫、拋光高光
  TEX.tile = rep(cvs(512, 512, x => {
    x.fillStyle = '#efece6'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const t = rand(-6, 4); x.fillStyle = `rgb(${242 + t},${239 + t},${233 + t})`; x.fillRect(i * 256, j * 256, 256, 256); }
    for (let v = 0; v < 7; v++) {
      let px = rand(0, 512), py = rand(0, 512), ang = rand(0, 6.28); const wd = rand(0.6, 2.6), a = rand(0.12, 0.35);
      x.strokeStyle = `rgba(${120 + rand(-20, 20)},${120 + rand(-20, 20)},${125 + rand(-10, 10)},${a})`; x.lineWidth = wd; x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 40; k++) { ang += rand(-0.5, 0.5); px += Math.cos(ang) * 14; py += Math.sin(ang) * 14; x.lineTo(px, py); if (rand(0, 1) < 0.08) { x.stroke(); x.lineWidth = wd * 0.5; x.beginPath(); x.moveTo(px, py); } }
      x.stroke();
    }
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(150,150,150,${rand(0.03, 0.1)})`; x.fillRect(rand(0, 512), rand(0, 512), 2, 2); }
    x.fillStyle = 'rgba(150,140,128,.7)'; [0, 256].forEach(o => { x.fillRect(o, 0, 1.5, 512); x.fillRect(0, o, 512, 1.5); });
  }));
  TEX.paving = rep(cvs(512, 512, x => {
    x.fillStyle = '#b9ae9c'; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const tone = rand(-10, 10), off = r % 2 ? 64 : 0; x.fillStyle = `rgb(${222 + tone},${212 + tone},${194 + tone})`; x.fillRect(c * 128 + off - 128 + 2, r * 64 + 2, 124, 60); x.fillRect(c * 128 + off + 2 + 384, r * 64 + 2, 124, 60); x.fillRect(c * 128 + off + 2, r * 64 + 2, 124, 60); }
  }));
  TEX.blob = cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(30,20,40,.55)'); g.addColorStop(0.6, 'rgba(30,20,40,.22)'); g.addColorStop(1, 'rgba(30,20,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
}
// 有正確貼圖座標的薄地板（圓角盒的貼圖會被擠到中間，所以地板用一般方盒）
/* 依房間用途換地坪（2026-11-19）：機房／停車／倉儲＝環氧樹脂（亮面、微斑點、黃色走道線），廚房＝防滑石英磚，屋頂機電＝清水模分格 */
const FLOOR_BY_DECO = { tanks: 'epoxy', pumps: 'epoxy', elec: 'epoxy', parking: 'epoxy', shelves: 'epoxy', hotline: 'qtile', walkin: 'qtile', drystore: 'qtile', prep: 'qtile', dishwash: 'qtile', solar: 'conc', mech: 'conc', lab: 'epoxyW' };
let FLOOR_TEX = null;
function floorTex() {
  if (FLOOR_TEX) return FLOOR_TEX;
  const rep = t => { t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const mottle = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = Math.random() < 0.5 ? '0,0,0' : '255,255,255'; x.fillStyle = `rgba(${v},${a * Math.random()})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, TAU); x.fill(); } };
  FLOOR_TEX = {
    epoxy: rep(cvs(256, 256, (x, w, h) => { x.fillStyle = '#9aa59c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '60,70,60' : '220,230,220'},.05)`; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 20 + Math.random() * 40, Math.random() * 3, 0, TAU); x.fill(); } mottle(x, w, h, 2500, 0.18); x.strokeStyle = 'rgba(40,40,40,.25)'; x.lineWidth = 1; x.strokeRect(0, 0, w, h); })),
    epoxyW: rep(cvs(256, 256, (x, w, h) => { x.fillStyle = '#d9dcd8'; x.fillRect(0, 0, w, h); mottle(x, w, h, 2500, 0.12); x.strokeStyle = 'rgba(40,40,40,.18)'; x.lineWidth = 1; x.strokeRect(0, 0, w, h); })),
    qtile: rep(cvs(256, 256, (x, w, h) => { const n = 4, s2 = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 150 + Math.random() * 18 | 0; x.fillStyle = `rgb(${v},${v - 2},${v - 6})`; x.fillRect(i * s2, j * s2, s2, s2); } mottle(x, w, h, 3000, 0.22); x.fillStyle = '#5d5a55'; for (let i = 0; i <= n; i++) { x.fillRect(i * s2 - 1.5, 0, 3, h); x.fillRect(0, i * s2 - 1.5, w, 3); } })),
    conc: rep(cvs(256, 256, (x, w, h) => { x.fillStyle = '#b9b6ae'; x.fillRect(0, 0, w, h); mottle(x, w, h, 4000, 0.2); for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(70,70,70,.35)'; x.beginPath(); x.arc(20 + (i % 4) * 72, 20 + (i / 4 | 0) * 72, 3, 0, TAU); x.fill(); } x.fillStyle = 'rgba(60,60,60,.5)'; x.fillRect(0, 0, w, 2); x.fillRect(0, 0, 2, h); })),
    raised: rep(cvs(256, 256, (x, w, h) => { const n = 4, s2 = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = '#c9ccd0'; x.fillRect(i * s2, j * s2, s2, s2); if ((i + j) % 3 === 0) { x.fillStyle = 'rgba(40,40,40,.35)'; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) x.fillRect(i * s2 + 8 + a * 8, j * s2 + 8 + b * 8, 4, 4); } } mottle(x, w, h, 1500, 0.1); x.fillStyle = '#6a6e74'; for (let i = 0; i <= n; i++) { x.fillRect(i * s2 - 1, 0, 2, h); x.fillRect(0, i * s2 - 1, w, 2); } })),
  };
  return FLOOR_TEX;
}
let EQ_TEX = null;
function eqTex() {   // 設備面板貼圖：不鏽鋼組合式水箱（1 m 方板壓花）、配電盤門板（百葉、儀表、標籤）、室外機風扇格柵、太陽能電池片
  if (EQ_TEX) return EQ_TEX;
  const brush = (x, w, h, a) => { for (let i = 0; i < h; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${a * Math.random()})`; x.fillRect(0, i, w, 1); } };
  EQ_TEX = {
    tank: cvs(256, 256, (x, w, h) => { x.fillStyle = '#c9ced4'; x.fillRect(0, 0, w, h); brush(x, w, h, 0.08); const n = 4, s2 = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const gx = x.createLinearGradient(i * s2, j * s2, i * s2 + s2, j * s2 + s2); gx.addColorStop(0, 'rgba(255,255,255,.35)'); gx.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = gx; x.fillRect(i * s2 + 8, j * s2 + 8, s2 - 16, s2 - 16); x.fillStyle = '#7d838a'; for (let k = 0; k < 8; k++) { x.fillRect(i * s2 + 2 + k * s2 / 8, j * s2 + 1, 2, 2); x.fillRect(i * s2 + 1, j * s2 + 2 + k * s2 / 8, 2, 2); } } x.fillStyle = '#7d838a'; for (let i = 0; i <= n; i++) { x.fillRect(i * s2 - 1.5, 0, 3, h); x.fillRect(0, i * s2 - 1.5, w, 3); } }),
    panel: cvs(128, 224, (x, w, h) => { x.fillStyle = '#d8d6cf'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a8880'; x.lineWidth = 2; x.strokeRect(6, 6, w / 2 - 8, h - 12); x.strokeRect(w / 2 + 2, 6, w / 2 - 8, h - 12); x.fillStyle = '#333'; x.fillRect(w / 2 - 10, h / 2 - 14, 4, 28); x.fillRect(w / 2 + 6, h / 2 - 14, 4, 28);
      for (let i = 0; i < 6; i++) { x.fillStyle = '#6a6862'; x.fillRect(16, h - 60 + i * 7, w / 2 - 28, 3); x.fillRect(w / 2 + 12, h - 60 + i * 7, w / 2 - 28, 3); }
      [[22, 30], [56, 30], [86, 30]].forEach(([cx, cy]) => { x.fillStyle = '#f4f2ea'; x.beginPath(); x.arc(cx, cy, 11, 0, TAU); x.fill(); x.strokeStyle = '#333'; x.lineWidth = 1.5; x.stroke(); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 6, cy - 6); x.stroke(); });
      x.fillStyle = '#f0c419'; x.fillRect(20, 60, 30, 18); x.fillStyle = '#222'; x.font = 'bold 10px sans-serif'; x.fillText('⚡', 28, 74); x.fillStyle = '#fff'; x.fillRect(w / 2 + 12, 60, 36, 14); x.fillStyle = '#444'; x.fillRect(w / 2 + 15, 65, 28, 3); }),
    fan: cvs(128, 128, (x, w, h) => { x.fillStyle = '#4a4f57'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9aa0a8'; x.lineWidth = 2; for (let r = 8; r < 62; r += 6) { x.beginPath(); x.arc(64, 64, r, 0, TAU); x.stroke(); } for (let a = 0; a < 8; a++) { x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.cos(a * Math.PI / 4) * 62, 64 + Math.sin(a * Math.PI / 4) * 62); x.stroke(); } x.fillStyle = '#2b2e33'; x.beginPath(); x.arc(64, 64, 10, 0, TAU); x.fill(); }),
    solar: cvs(256, 160, (x, w, h) => { x.fillStyle = '#c9ccd0'; x.fillRect(0, 0, w, h); const cw = (w - 8) / 10, ch = (h - 8) / 6; for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) { const v = 22 + Math.random() * 10 | 0; x.fillStyle = `rgb(${v},${v + 8},${v + 30})`; x.fillRect(4 + i * cw + 1, 4 + j * ch + 1, cw - 2, ch - 2); x.fillStyle = 'rgba(200,210,230,.35)'; for (let b = 1; b < 4; b++) x.fillRect(4 + i * cw + 1, 4 + j * ch + b * ch / 4, cw - 2, 0.7); } }),
  };
  return EQ_TEX;
}
function floorPatchKind(g, w, d, x, y, z, kind) {
  const X = floorTex(), t = X[kind].clone(); t.needsUpdate = true;
  const tile = { epoxy: 3, epoxyW: 3, qtile: 0.8, conc: 2.4, raised: 2.4 }[kind]; t.repeat.set(w / tile, d / tile);
  const gl = kind.startsWith('epoxy') ? { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 } : kind === 'qtile' ? { roughness: 0.75, clearcoat: 0.15 } : { roughness: 0.85 };
  const m = mesh(new T.BoxGeometry(w, 0.05, d), new T.MeshPhysicalMaterial(Object.assign({ map: t }, gl)), x, y, z, g); m.castShadow = false;
  if (kind === 'epoxy') [-1, 1].forEach(sd => { const l = mesh(new T.BoxGeometry(w - 0.6, 0.004, 0.1), clay(0xe9c23a, { r: 0.5 }), x, y + 0.027, z + sd * (d / 2 - 0.45), g); l.castShadow = false; });   // 黃色走道線
  return m;
}
function floorPatch(g, w, d, x, y, z, tex, color, rpt = 3) {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / rpt, d / rpt);
  const k = tex === TEX.tile ? 'marble' : tex === TEX.wood ? 'wood' : 'soft';   // 大理石拋光、木地板塗裝、地毯霧面
  const mat = k === 'soft' ? new T.MeshStandardMaterial({ map: t, color, roughness: 0.95 })
    : new T.MeshPhysicalMaterial({ map: t, color, roughness: k === 'marble' ? 0.22 : 0.5, clearcoat: k === 'marble' ? 0.9 : 0.45, clearcoatRoughness: k === 'marble' ? 0.08 : 0.3 });
  const m = mesh(new T.BoxGeometry(w, 0.05, d), mat, x, y, z, g);
  m.castShadow = false; return m;
}
/* 大樓外殼：柱子、樓板金邊、玻璃欄杆、室內夜燈 */
function buildShell(fl, fi, g) {
  const top = fi === FLOORS.length - 1, hx = BW / 2 + 0.05, hz = BD / 2 + 0.05;
  mesh(rbox(BW + 0.75, 0.08, BD + 0.75, 0.04), clay(C.gold, { r: 0.4, m: 0.35 }), 0, -0.12, 0, g).castShadow = false;   // 樓板金邊
  mesh(rbox(BW + 0.7, 0.12, BD + 0.7, 0.05), clay(0x4a3f60, { r: 0.7 }), 0, -0.98, 0, g).castShadow = false;            // 樓板底緣深色線
  if (!top) {
    const pil = clay(C.cream2, { r: 0.75 }), ph = FLH - 1.0, pg = new T.Group(); g.add(pg); fl.pillars = pg;   // 單看一層時會藏起來
    [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz], [-BW / 6, -hz], [BW / 6, -hz], [-BW / 6, hz], [BW / 6, hz], [-hx, 0]].forEach(([x, z]) => {
      const p = mesh(rbox(0.75, ph, 0.75, 0.14), pil, x, ph / 2 + 0.05, z, pg); p.castShadow = false;
      mesh(rbox(0.95, 0.18, 0.95, 0.06), clay(C.gold, { r: 0.4, m: 0.35 }), x, 0.14, z, pg).castShadow = false;
      mesh(rbox(0.95, 0.18, 0.95, 0.06), clay(C.gold, { r: 0.4, m: 0.35 }), x, ph - 0.05, z, pg).castShadow = false;
    });
  }
  // 玻璃欄杆（四周一圈，留出大門）
  const glass = new T.MeshPhysicalMaterial({ color: 0xd6ecff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, depthWrite: false });
  const rail = clay(0xc9b48a, { r: 0.45, m: 0.4 });
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const gp = mesh(new T.BoxGeometry(alongX ? len : 0.05, 1.1, alongX ? 0.05 : len), glass, cx, 0.62, cz, g); gp.castShadow = false; gp.receiveShadow = false; gp.renderOrder = 3;
    mesh(new T.BoxGeometry(alongX ? len : 0.09, 0.07, alongX ? 0.09 : len), rail, cx, 1.2, cz, g).castShadow = false;
  };
  run(-hx, hz, hx, hz); run(-hx, -hz, hx, -hz); run(-hx, -hz, -hx, hz);
  if (fi === GF) { run(hx, -hz, hx, -1.7); run(hx, 1.7, hx, hz); } else run(hx, -hz, hx, hz);
  // 晚上室內亮燈
  const pl = new T.PointLight(0xffd9a0, 0, 34, 1.6); pl.position.set(-2, 4.2, 0); g.add(pl); floorLights.push(pl);
  if (top) { // 頂樓：屋頂招牌
    const sign = new T.Group(); sign.position.set(15.2, 3.0, -4.6); g.add(sign);
    texBox(sign, 5.2, 1.15, 0.2, TEX.logo, 0, 1.25, 0, C.black, 0.6);
    [-1.8, 1.8].forEach(x => mesh(cyl(0.06, 0.06, 0.8, 8), clay(C.black), x, 0.4, 0, sign));
  }
}
/* 一樓地面：浮島廣場、步道、行道樹（跟季節換色）、路燈、大門雨棚 */
function buildGround(g0) {
  const g = new T.Group(); g0.add(g); siteG = g;
  const isl = mesh(cyl(38, 35.5, 2.4, 72), clay(0xd8ccb4, { r: 0.95 }), 6, -2.3, 0, g); isl.castShadow = false;
  const pv = TEX.paving.clone(); pv.needsUpdate = true; pv.repeat.set(12, 12);
  const top = mesh(new T.CircleGeometry(37.4, 72), new T.MeshStandardMaterial({ map: pv, roughness: 0.95 }), 6, -1.08, 0, g); top.rotation.x = -Math.PI / 2; top.castShadow = false;
  const grass = new T.MeshStandardMaterial({ color: 0x9cc58a, roughness: 1 });
  [[-22, -18, 12, 8], [-22, 18, 12, 8], [4, 22, 24, 6], [4, -22, 24, 6], [-28, 0, 4, 14]].forEach(([x, z, w, d]) => { const m = mesh(rbox(w, 0.25, d, 0.12), grass, x, -0.98, z, g); m.castShadow = false; });
  floorPatch(g, 17, 4, 25.5, -1.03, 0, TEX.tile, 0xffffff, 2);                 // 大門前步道
  mesh(rbox(8, 0.12, 36, 0.06), clay(0x5a5566, { r: 0.95 }), 38, -1.0, 0, g).castShadow = false;   // 馬路
  for (let z = -15; z <= 15; z += 6) mesh(rbox(0.25, 0.02, 2.4, 0.01), clay(0xfbf3e2), 38, -0.93, z, g).castShadow = false;
  const tree = (x, z, s = 1) => {
    const t = new T.Group(); t.position.set(x, -1.0, z); t.scale.setScalar(s); g.add(t);
    mesh(cyl(0.22, 0.3, 2.2, 10), clay(C.wood2), 0, 1.1, 0, t);
    [[0, 2.8, 0, 1.3, 'leafA'], [-0.8, 2.3, 0.3, 0.95, 'leafB'], [0.8, 2.4, -0.3, 0.95, 'leafA'], [0.1, 3.5, 0.2, 0.8, 'leafB']].forEach(([dx, dy, dz, r, k], i) => mesh(lumpy(sph(r, 16, 12), 0.1, 5, x + i), seasonMats[k], dx, dy, dz, t));
  };
  [-22, -11, 11, 22].forEach(z => tree(31, z, 1.1));
  [[-24, -18], [-22, 18], [-28, -6], [-28, 8], [10, 24], [-8, 24], [10, -24], [-8, -24]].forEach(([x, z], i) => tree(x, z, 0.9 + (i % 3) * 0.12));
  [[23, -3], [23, 3], [30, -3], [30, 3]].forEach(([x, z]) => { mesh(cyl(0.07, 0.09, 3.6, 8), clay(C.black), x, 0.8, z, g); mesh(sph(0.28, 14, 10), clay(0xfff1c2, { e: 0xffd98a, ei: 1.4 }), x, 2.75, z, g); });
  // 大門雨棚
  mesh(rbox(4.2, 0.22, 5.2, 0.08), clay(C.purple, { r: 0.6 }), 19.0, 3.4, 0, g);
  [-2.2, 2.2].forEach(z => mesh(cyl(0.08, 0.08, 3.4, 8), clay(C.black), 20.8, 1.7, z, g));
  [-1, 1].forEach(s => makePlant(g, 18.4, s * 2.6, 1.3));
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

/* 書桌、椅子、筆電 */
let DESK_UI = null;
function buildDesk(parent, lead) {   // 2026-11-19 寫實化：橡木桌板＋黑鐵雪橇腳、螢幕支架＋外接螢幕（畫面有內容）、鍵盤滑鼠、杯子
  const F = furnMats(), g = new T.Group(); parent.add(g);
  if (!DESK_UI) DESK_UI = cvs(256, 160, (x, w, h) => {   // 螢幕畫面：側欄、標題、幾行文字、一張小圖表（顏色由狀態 emissive 決定）
    x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.fillStyle = '#555'; x.fillRect(0, 0, 46, h); x.fillStyle = '#ddd'; x.fillRect(58, 12, 120, 10);
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 3 ? '#888' : '#bbb'; x.fillRect(58, 34 + i * 9, 60 + Math.random() * 110, 4); }
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 12; i++) x.lineTo(150 + i * 8, 140 - Math.random() * 40 - i * 2); x.stroke();
    for (let i = 0; i < 6; i++) { x.fillStyle = '#777'; x.fillRect(8, 14 + i * 18, 30, 6); }
  });
  const w = lead ? 1.5 : 1.15;
  mesh(rbox(w, 0.04, 0.64, 0.012), lead ? F.walnut : F.oak, 0, 0.635, 0, g);
  mesh(new T.BoxGeometry(w - 0.02, 0.012, 0.62), F.blackSteel, 0, 0.61, 0, g).castShadow = false;   // 桌板下緣深色收邊
  [-1, 1].forEach(sx => {   // 雪橇腳：ㄇ字黑鐵
    const x = sx * (w / 2 - 0.06);
    [-1, 1].forEach(sz => mesh(new T.BoxGeometry(0.04, 0.6, 0.04), F.blackSteel, x, 0.3, sz * 0.26, g));
    mesh(new T.BoxGeometry(0.04, 0.03, 0.56), F.blackSteel, x, 0.015, 0, g); mesh(new T.BoxGeometry(0.04, 0.03, 0.56), F.blackSteel, x, 0.59, 0, g);
  });
  if (lead) { mesh(new T.BoxGeometry(w - 0.14, 0.34, 0.02), F.walnut, 0, 0.42, 0.29, g); mesh(rbox(0.3, 0.08, 0.02, 0.01), F.brass, 0, 0.55, 0.305, g); }
  else mesh(new T.BoxGeometry(w - 0.14, 0.22, 0.012), F.blackSteel, 0, 0.47, 0.29, g);   // 桌下理線板
  const screenMat = new T.MeshStandardMaterial({ color: 0x0b1736, emissive: 0x2fd6bd, emissiveIntensity: 0.55, roughness: 0.25, emissiveMap: DESK_UI });
  // 外接螢幕：桌夾支架＋超窄邊框
  mesh(cyl(0.012, 0.012, 0.3, 8), F.blackSteel, -0.02, 0.8, 0.24, g);
  const mon = new T.Group(); mon.position.set(-0.02, 0.98, 0.2); mon.rotation.x = 0.05; g.add(mon);
  mesh(rbox(0.62, 0.37, 0.025, 0.01), F.blackSteel, 0, 0, 0, mon);
  const ms = mesh(new T.PlaneGeometry(0.6, 0.34), screenMat, 0, 0, -0.0135, mon); ms.rotation.y = Math.PI; ms.castShadow = false;
  // 筆電（側邊，螢幕和外接同步）
  const lap = new T.Group(); lap.position.set(lead ? 0.5 : 0.36, 0.66, -0.02); lap.rotation.y = 0.35; g.add(lap);
  mesh(rbox(0.34, 0.015, 0.24, 0.01), clay(C.silver, { r: 0.3, m: 0.85 }), 0, 0, 0, lap);
  const scr = new T.Group(); scr.position.set(0, 0.008, 0.115); scr.rotation.x = -0.3; lap.add(scr);
  mesh(rbox(0.34, 0.23, 0.01, 0.008), clay(C.silver, { r: 0.3, m: 0.85 }), 0, 0.115, 0, scr);
  { const p = mesh(new T.PlaneGeometry(0.31, 0.2), screenMat, 0, 0.115, -0.006, scr); p.rotation.y = Math.PI; p.castShadow = false; }
  // 鍵盤、滑鼠、杯子
  mesh(rbox(0.38, 0.015, 0.12, 0.006), clay(0x2a2b2e, { r: 0.6 }), -0.05, 0.663, -0.12, g).castShadow = false;
  mesh(rbox(0.36, 0.004, 0.1, 0.003), clay(0xd9d6cf, { r: 0.7 }), -0.05, 0.672, -0.12, g).castShadow = false;
  mesh(new T.CapsuleGeometry(0.022, 0.03, 4, 10), clay(0x2a2b2e, { r: 0.4 }), 0.2, 0.668, -0.14, g).rotation.x = Math.PI / 2;
  mesh(cyl(0.035, 0.03, 0.09, 16), F.ceramic, -0.45 * (w / 1.15), 0.7, 0.05, g);
  return { g, screenMat };
}
/* 掌杓人的爐台：雙口爐、湯鍋、炒鍋，砧板上的材料照下鍋順序由左到右排一列 */
function buildCounter(parent) {   // 廚房工作檯：不鏽鋼檯面、下層層架、離地腳座（2026-11-24 廚房新角色；食材與器具不落地）
  const g = new T.Group(); parent.add(g);
  const ss = clay(C.silver, { m: 0.55, r: 0.3 });
  mesh(rbox(1.5, 0.04, 0.7, 0.01), ss, 0, 0.88, 0, g);   // 檯面
  mesh(rbox(1.4, 0.03, 0.62, 0.01), ss, 0, 0.22, 0, g);   // 下層層架（離地 15 cm 以上）
  [[-0.7, -0.31], [0.7, -0.31], [-0.7, 0.31], [0.7, 0.31]].forEach(([x, z]) => mesh(cyl(0.022, 0.022, 0.86, 8), ss, x, 0.45, z, g));
  mesh(rbox(0.42, 0.02, 0.3, 0.01), clay(0xe8e4dc, { r: 0.7 }), 0.3, 0.91, 0, g);   // 砧板
  return { g, screenMat: new T.MeshStandardMaterial({ color: 0x0b1736 }) };
}
function buildStove(parent, d) {
  const g = new T.Group(); parent.add(g);
  mesh(rbox(1.5, 0.6, 0.66, 0.04), clay(C.silver, { m: 0.45, r: 0.35 }), 0, 0.3, 0, g);
  mesh(rbox(1.56, 0.05, 0.7, 0.02), clay(0x5a5660, { m: 0.6, r: 0.3 }), 0, 0.625, 0, g);
  mesh(rbox(1.4, 0.06, 0.03, 0.01), clay(C.ink), 0, 0.45, -0.33, g);   // 爐門把手（朝掌杓人）
  const flame = new T.MeshStandardMaterial({ color: 0x3a8cff, emissive: 0x3a8cff, emissiveIntensity: 0, roughness: 0.4 });
  const flames = [];
  [-0.38, 0.05].forEach(x => { mesh(new T.TorusGeometry(0.13, 0.018, 6, 20), clay(C.ink), x, 0.66, 0.02, g).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, f = mesh(new T.ConeGeometry(0.025, 0.07, 6), flame, x + Math.cos(a) * 0.1, 0.68, 0.02 + Math.sin(a) * 0.1, g); f.castShadow = false; flames.push(f); } });
  // 湯鍋（鍋蓋會跳）
  mesh(cyl(0.2, 0.18, 0.26, 22), clay(0xd9622b, { r: 0.35 }), -0.38, 0.8, 0.02, g);
  const lid = new T.Group(); lid.position.set(-0.38, 0.94, 0.02); g.add(lid);
  mesh(cyl(0.21, 0.21, 0.03, 22), clay(0xb94e20, { r: 0.35 }), 0, 0, 0, lid); mesh(sph(0.035, 10, 8), clay(C.ink), 0, 0.03, 0, lid);
  [-1, 1].forEach(sd => mesh(rbox(0.08, 0.03, 0.05, 0.01), clay(C.ink), -0.38 + sd * 0.22, 0.88, 0.02, g));
  // 炒鍋
  mesh(sph(0.17, 18, 10, 0, TAU, Math.PI / 2, Math.PI / 2), clay(0x2b2622, { m: 0.6, r: 0.35 }), 0.05, 0.83, 0.02, g).material.side = T.DoubleSide;
  const hd = mesh(cyl(0.02, 0.02, 0.3, 8), clay(C.wood2), 0.05, 0.8, -0.27, g); hd.rotation.x = Math.PI / 2 - 0.25;
  // 砧板與排成一列的材料
  mesh(rbox(0.42, 0.04, 0.3, 0.02), clay(C.wood, { r: 0.7 }), 0.5, 0.67, 0.02, g);
  [[0xf2c14e, 'sph'], [0x7fb069, 'sph'], [0xe35d6a, 'sph'], [0xfbf8f2, 'box'], [0x9c7250, 'box']].forEach(([c, k], i) => {
    const x = 0.34 + i * 0.08; if (k === 'sph') mesh(sph(0.032, 10, 8), clay(c), x, 0.72, 0.02, g); else mesh(rbox(0.05, 0.04, 0.05, 0.01), clay(c), x, 0.71, 0.02, g); });
  // 蒸氣（只在開火時冒）
  const steamMat = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
  const steam = []; for (let i = 0; i < 5; i++) { const s = mesh(sph(0.07, 10, 8), steamMat.clone(), -0.38, 1.0, 0.02, g); s.castShadow = false; s.userData.ph = i / 5; steam.push(s); }
  d.cook = { flame, flames, lid, steam, on: 0 };
  return { g, screenMat: new T.MeshStandardMaterial() };   // 沒有螢幕；給狀態切換用的假材質
}
function buildStool(parent) {
  const g = new T.Group(); parent.add(g);
  mesh(cyl(0.2, 0.2, 0.06, 16), clay(C.wood, { r: 0.6 }), 0, 0.36, -0.05, g);
  [0, 1, 2].forEach(i => { const a = i / 3 * TAU, l = mesh(cyl(0.02, 0.025, 0.34, 6), clay(C.wood2), Math.cos(a) * 0.13, 0.17, -0.05 + Math.sin(a) * 0.13, g); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); });
  return g;
}
function buildChair(parent) {
  const g = new T.Group(); parent.add(g);
  mesh(rbox(0.5, 0.08, 0.48, 0.04), clay(C.black, { r: 0.6 }), 0, 0.34, 0, g);
  mesh(rbox(0.5, 0.5, 0.08, 0.04), clay(C.black, { r: 0.6 }), 0, 0.62, -0.24, g);
  mesh(lumpy(sph(0.2, 14, 10), 0.1, 8), fuzz(C.purple, C.lav), 0, 0.62, -0.18, g).scale.set(1.1, 0.9, 0.35);
  mesh(cyl(0.035, 0.035, 0.3), clay(C.silver, { m: 0.5, r: 0.4 }), 0, 0.17, 0, g);
  mesh(cyl(0.22, 0.24, 0.04), clay(C.black), 0, 0.03, 0, g);
  return g;
}

/* 道具 */
function buildProp(kind) {
  const g = new T.Group();
  const m = (geo, mat, x, y, z) => mesh(geo, mat, x, y, z, g);
  switch (kind) {
    case 'wheel': { const t = m(new T.TorusGeometry(0.22, 0.035, 10, 24), clay(C.wood2), 0, 0, 0); for (let i = 0; i < 8; i++) { const sp = m(cyl(0.018, 0.018, 0.56, 8), clay(C.wood), 0, 0, 0); sp.rotation.z = i / 8 * Math.PI; } m(sph(0.06), clay(C.gold, { m: 0.5, r: 0.35 }), 0, 0, 0.02); break; }
    case 'lantern': { m(cyl(0.11, 0.11, 0.2, 16), clay(0xfff1c2, { e: 0xffc860, ei: 1.4 }), 0, 0, 0); m(cyl(0.13, 0.11, 0.04, 16), clay(C.black), 0, 0.12, 0); m(cyl(0.11, 0.13, 0.04, 16), clay(C.black), 0, -0.12, 0); m(new T.TorusGeometry(0.06, 0.012, 8, 16), clay(C.black), 0, 0.2, 0); const l = new T.PointLight(0xffc070, 0.6, 2.2); g.add(l); break; }
    case 'orb': { m(sph(0.13, 24, 16), new T.MeshPhysicalMaterial({ color: C.lav, emissive: 0x9a7bd6, emissiveIntensity: 0.9, roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85 }), 0, 0, 0); m(sph(0.05), clay(0xffffff, { e: 0xffffff, ei: 1 }), 0, 0, 0); g.add(new T.PointLight(0xb89cff, 0.6, 2)); break; }
    case 'flag': { m(cyl(0.015, 0.015, 0.6, 8), clay(C.black), 0, 0.15, 0); const f = m(rbox(0.3, 0.2, 0.01, 0.005), clay(C.purple), 0.15, 0.36, 0); f.name = 'flagcloth'; break; }
    case 'qsign': { m(cyl(0.015, 0.015, 0.4, 8), clay(C.wood2), 0, 0.05, 0); const tex = cvs(128, 128, x => { x.fillStyle = '#fff8e6'; x.fillRect(0, 0, 128, 128); txt(x, '?', 64, 70, 100, '#9a7bd6'); }); m(rbox(0.28, 0.28, 0.03, 0.02), [clay(C.cream), clay(C.cream), clay(C.cream), clay(C.cream), new T.MeshStandardMaterial({ map: tex }), clay(C.cream)], 0, 0.32, 0); break; }
    case 'ladle': {   // 用到發黑的長柄湯杓
      const h = m(cyl(0.016, 0.02, 0.5, 8), clay(0x2b2622, { r: 0.4, m: 0.5 }), 0, 0.1, 0);
      m(sph(0.08, 16, 10, 0, TAU, Math.PI / 2, Math.PI / 2), clay(0x4a4440, { m: 0.7, r: 0.35 }), 0, -0.15, 0.03).material.side = T.DoubleSide;
      m(new T.TorusGeometry(0.02, 0.006, 6, 12), clay(0x2b2622, { m: 0.5 }), 0, 0.36, 0);
      break; }
    case 'scroll': { const r = m(cyl(0.05, 0.05, 0.36, 12), clay(C.cream), 0, 0, 0); r.rotation.z = Math.PI / 2; [-0.2, 0.2].forEach(x => { const k = m(cyl(0.025, 0.025, 0.06, 10), clay(C.wood2), x, 0, 0); k.rotation.z = Math.PI / 2; }); m(new T.TorusGeometry(0.052, 0.012, 6, 16), clay(C.red), 0, 0, 0).rotation.y = Math.PI / 2; break; }
    case 'mug': case 'bigmug': case 'cup': { const s = kind === 'bigmug' ? 1.6 : 1; m(cyl(0.07 * s, 0.06 * s, 0.14 * s, 16), clay(kind === 'cup' ? C.cream : C.purple), 0, 0, 0); m(new T.TorusGeometry(0.04 * s, 0.012 * s, 6, 12), clay(kind === 'cup' ? C.cream : C.purple), 0.075 * s, 0, 0); m(cyl(0.062 * s, 0.062 * s, 0.01, 16), clay(0x6b4228), 0, 0.065 * s, 0); break; }
    case 'blueprint': { const r = m(cyl(0.05, 0.05, 0.4, 12), clay(0x6f9ee0), 0, 0, 0); r.rotation.z = Math.PI / 2; m(rbox(0.3, 0.01, 0.2, 0.005), clay(0x4f7fd0), 0, -0.04, 0.12); break; }
    case 'sail': { m(cyl(0.012, 0.012, 0.5, 8), clay(C.wood2), 0, 0.12, 0); const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.28, 0); s.quadraticCurveTo(0.22, 0.2, 0, 0.38); s.lineTo(0, 0); const sg = m(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: C.white, side: T.DoubleSide, roughness: 0.9 }), 0.01, -0.02, 0); sg.name = 'flagcloth'; break; }
    case 'wrench': { m(rbox(0.06, 0.34, 0.03, 0.012), clay(C.silver, { m: 0.6, r: 0.35 }), 0, 0, 0); const h = m(new T.TorusGeometry(0.06, 0.025, 8, 14, Math.PI * 1.5), clay(C.silver, { m: 0.6, r: 0.35 }), 0, 0.2, 0); h.rotation.z = -Math.PI * 0.25; break; }
    case 'seal': { m(cyl(0.11, 0.12, 0.08, 20), clay(C.red, { r: 0.6 }), 0, -0.08, 0); m(cyl(0.05, 0.07, 0.16, 14), clay(C.black, { r: 0.4 }), 0, 0.04, 0); m(sph(0.07), clay(C.gold, { m: 0.5, r: 0.3 }), 0, 0.16, 0); break; }
    case 'qlaptop': {   // 筆電＋AI 機器人吊飾＋K 線吊飾＋珍珠奶茶（桌面小物）
      m(rbox(0.34, 0.02, 0.24, 0.01), clay(C.silver, { m: 0.5, r: 0.35 }), 0, -0.1, 0);
      const sc = m(rbox(0.34, 0.22, 0.015, 0.01), clay(C.silver, { m: 0.5, r: 0.35 }), 0, 0.01, -0.12); sc.rotation.x = -0.25;
      const dsp = m(rbox(0.3, 0.18, 0.008, 0.005), clay(0x1d2640, { r: 0.3 }), 0, 0.01, -0.108); dsp.rotation.x = -0.25;
      const rb = m(rbox(0.07, 0.06, 0.06, 0.02), clay(C.white, { r: 0.4 }), 0.24, -0.06, 0.05); m(sph(0.012), clay(C.teal), 0.225, -0.05, 0.085); m(sph(0.012), clay(C.teal), 0.255, -0.05, 0.085); m(cyl(0.004, 0.004, 0.04, 6), clay(C.silver), 0.24, -0.02, 0.05);
      [[-0.32, 0.05, C.red], [-0.28, 0.08, 0x3fa56b], [-0.24, 0.04, C.red]].forEach(([x, h, col]) => { m(rbox(0.025, h, 0.025, 0.005), clay(col, { r: 0.4 }), x, -0.09 + h / 2, 0.06); m(cyl(0.003, 0.003, h + 0.04, 4), clay(C.white), x, -0.09 + h / 2, 0.06); });
      m(cyl(0.05, 0.04, 0.14, 16), clay(0xe9d8bd, { r: 0.5 }), -0.26, -0.03, -0.02); m(cyl(0.052, 0.052, 0.015, 16), clay(C.white, { r: 0.4 }), -0.26, 0.05, -0.02); m(cyl(0.006, 0.006, 0.12, 6), clay(C.pink), -0.25, 0.1, -0.02);
      for (let i = 0; i < 5; i++) m(sph(0.012), clay(C.ink), -0.26 + (i % 3 - 1) * 0.018, -0.09 + Math.floor(i / 3) * 0.02, -0.02);
      break; }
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
    case 'chipclip': {   // Quan 的 Q 版：右鬢角別一枚 AI 晶片髮夾（深藍底、金色接腳、紫色電路線）＋小愛心
      const cl = m(rbox(0.16, 0.16, 0.04, 0.02), clay(0x24305a, { r: 0.4 }), 0.33, 0.12, 0.3); cl.rotation.y = 0.9; cl.rotation.z = -0.25;
      for (let i = -1; i <= 1; i++) { const pin = m(rbox(0.02, 0.04, 0.02, 0.005), clay(C.gold, { m: 0.6, r: 0.3 }), 0.33 + i * 0.045, 0.12, 0.3); pin.rotation.y = 0.9; pin.position.x += 0.065; pin.position.y -= 0.095; pin.position.z -= i * 0.0; }
      const ic = m(rbox(0.07, 0.07, 0.02, 0.01), clay(C.purple, { r: 0.35 }), 0.345, 0.125, 0.325); ic.rotation.y = 0.9;
      break; }
    case 'captain': m(cyl(0.34, 0.3, 0.2, 24), clay(C.black), 0, 0.45, -0.02); m(cyl(0.36, 0.36, 0.05, 24), clay(C.gold, { m: 0.4, r: 0.4 }), 0, 0.38, -0.02); const v = m(cyl(0.3, 0.3, 0.03, 24, 1), clay(C.ink, { r: 0.3 }), 0, 0.36, 0.14); v.scale.set(1, 1, 0.6); m(shapeGeo(starShape(0.07), 0.02, 0.01), clay(C.gold, { m: 0.5, r: 0.35 }), 0, 0.46, 0.33); break;
    case 'cap': { const c = m(sph(0.4, 22, 12), clay(C.purple), 0, 0.2, -0.02); c.scale.set(1, 0.55, 1); const b = m(cyl(0.26, 0.26, 0.03, 20), clay(C.purple), 0, 0.23, 0.3); b.scale.set(1, 1, 0.55); break; }
    case 'headset': { const h = m(new T.TorusGeometry(0.44, 0.03, 8, 28, Math.PI), clay(C.black), 0, 0.02, 0); h.rotation.z = 0; [-0.44, 0.44].forEach(x => m(cyl(0.09, 0.09, 0.08, 16), clay(C.purple), x, 0, 0).rotation.z = Math.PI / 2); const mic = m(cyl(0.012, 0.012, 0.3, 6), clay(C.black), 0.36, -0.15, 0.2); mic.rotation.x = 1.1; m(sph(0.035), clay(C.black), 0.36, -0.22, 0.33); break; }
    case 'hardhat': { const c = m(sph(0.45, 22, 12, 0, TAU, 0, Math.PI / 2), clay(0xf2b84b, { r: 0.5 }), 0, 0.12, 0); m(cyl(0.52, 0.52, 0.03, 24), clay(0xf2b84b, { r: 0.5 }), 0, 0.12, 0.04); m(rbox(0.06, 0.08, 0.5, 0.02), clay(0xf7cf6f), 0, 0.5, 0); break; }
    case 'tall': m(cyl(0.26, 0.3, 0.55, 24), clay(C.ink, { r: 0.6 }), 0, 0.6, -0.04); m(cyl(0.31, 0.31, 0.06, 24), clay(C.purple), 0, 0.38, -0.04); m(cyl(0.08, 0.08, 0.02, 16), clay(C.red), 0, 0.62, 0.24).rotation.x = Math.PI / 2; break;
    case 'beret': { const b = m(lumpy(sph(0.36, 20, 12), 0.04, 6), fuzz(C.purple, C.lav), -0.06, 0.4, -0.04); b.scale.set(1.15, 0.38, 1.1); b.rotation.z = 0.3; m(cyl(0.015, 0.015, 0.07, 6), clay(C.purple), -0.06, 0.55, -0.04); break; }
    case 'bandana': { const b = m(new T.TorusGeometry(0.43, 0.06, 10, 30), clay(C.purple), 0, 0.2, 0); b.rotation.x = Math.PI / 2 - 0.15; const k = m(sph(0.07), clay(C.purple), 0.05, 0.14, -0.45); m(sph(0.05), clay(C.purple), -0.05, 0.08, -0.48); break; }
    case 'kerchief': {   // 頭巾：包住頭頂，在後腦打一個大結，兩條布尾垂下來
      const kc = clay(0xf6efe2, { r: 0.75 }), kd = clay(0xd9622b, { r: 0.6 });
      const c = m(lumpy(sph(0.47, 26, 14, 0, TAU, 0, Math.PI * 0.42), 0.03, 8), kc, 0, 0.03, -0.02); c.rotation.x = -0.18;
      const band = m(new T.TorusGeometry(0.45, 0.035, 8, 32), kd, 0, 0.12, -0.02); band.rotation.x = Math.PI / 2 - 0.18;
      m(lumpy(sph(0.11, 12, 10), 0.08, 6), kc, 0, 0.2, -0.47);
      [-1, 1].forEach(sd => { const w = m(lumpy(sph(0.12, 12, 10), 0.08, 6, sd), kc, sd * 0.14, 0.24, -0.46); w.scale.set(1.3, 0.75, 0.5); w.rotation.z = sd * 0.45; });
      [-1, 1].forEach(sd => { const t = m(cap(0.05, 0.2), kc, sd * 0.07, -0.02, -0.5); t.rotation.set(-0.35, 0, sd * 0.25); });
      break; }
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
function buildDoll(role, deskPos, parent, fi, room) {
  const d = { role, sig: SIG[role.id] || { n: '埋頭苦幹', say: '交給我。', m: 'raise', fx: ['sparkle'] }, quirks: (QUIRKS[role.id] || []).map(q => ({ id: q, ...TROPES[q] })), phase: hashStr(role.id) * 10, meshes: [] };
  const station = new T.Group(); station.position.copy(deskPos); parent.add(station);
  d.station = station;
  const desk = role.station === 'stove' ? buildStove(station, d) : role.station === 'counter' ? buildCounter(station) : buildDesk(station, role.lead); desk.g.position.set(0, 0, 0.55); d.screenMat = desk.screenMat;
  const chair = role.station === 'stove' || role.station === 'counter' ? buildStool(station) : buildChair(station); d.chair = chair;
  const deskProp = buildProp(role.prop); deskProp.scale.setScalar(0.85); deskProp.position.set(-0.42 - (role.lead ? 0.15 : 0), 0.82, 0.55); station.add(deskProp);
  if (role.prop === 'skylantern' || role.prop === 'orb') deskProp.position.y = 1.05;
  if (role.prop === 'wheel') { deskProp.rotation.x = -0.6; deskProp.position.y = 0.9; }
  if (role.prop === 'qlaptop') { deskProp.position.y = 0.93; deskProp.scale.setScalar(1.5); }
  if (role.prop === 'ladle') { deskProp.position.set(-0.62, 0.7, 0.55); deskProp.rotation.set(0, 0, 0.5); }   // 湯杓靠在爐台邊
  d.deskProp = deskProp;

  const body = new T.Group(); body.position.copy(deskPos); parent.add(body); d.body = body;
  const root = new T.Group(); body.add(root); d.root = root;
  const legL = new T.Group(), legR = new T.Group(); legL.position.set(-0.12, 0.32, 0); legR.position.set(0.12, 0.32, 0); root.add(legL, legR); d.legL = legL; d.legR = legR;
  [legL, legR].forEach(l => { mesh(cap(0.1, 0.14), clay(C.ink), 0, -0.15, 0, l); const sh = mesh(sph(0.11, 14, 10), clay(C.cream, { r: 0.6 }), 0, -0.29, 0.04, l); sh.scale.set(1, 0.65, 1.35);
    const so = mesh(cyl(0.105, 0.11, 0.035, 14), clay(C.ink), 0, -0.335, 0.04, l); so.scale.set(1, 1, 1.35); });   // 鞋底
  const torso = new T.Group(); torso.position.y = 0.32; root.add(torso); d.torso = torso;
  if (role.stout) root.scale.set(1.12, 0.95, 1.12);   // 矮壯
  // 身體
  if (role.outfit === 'robe') { mesh(cyl(0.22, 0.36, 0.5, 24), clay(role.top), 0, 0.14, 0, torso); mesh(sph(0.23, 20, 14), clay(role.top), 0, 0.36, 0, torso); mesh(cyl(0.05, 0.05, 0.5, 8), clay(C.gold, { r: 0.4, m: 0.4 }), 0, 0.16, 0.27, torso).scale.set(1, 1, 0.5); }
  else {
    const body = mesh(sph(0.3, 24, 18), clay(role.top), 0, 0.2, 0, torso); body.scale.set(1, 1.05, 0.88);
    if (role.outfit === 'apron') {
      // 白色雙排釦廚師服＋橘色長圍裙（下襬過膝）＋後腰大結＋腰後掛湯杓
      [[-0.07, 0.3], [0.07, 0.3], [-0.07, 0.36], [0.07, 0.36]].forEach(([x, y]) => mesh(sph(0.02, 8, 6), clay(C.ink), x, y, 0.235, torso));
      const ap = clay(role.apron), apD = clay(new T.Color(role.apron).multiplyScalar(0.8).getHex());
      const bib = mesh(rbox(0.3, 0.22, 0.04, 0.02), ap, 0, 0.22, 0.27, torso); bib.rotation.x = -0.12;
      const skirt = mesh(cyl(0.3, 0.37, 0.46, 24, 1, true, -1.15, 2.3), ap, 0, -0.06, 0.02, torso); skirt.material.side = T.DoubleSide;
      mesh(new T.TorusGeometry(0.29, 0.03, 8, 28), apD, 0, 0.13, 0, torso).rotation.x = Math.PI / 2;   // 腰帶
      [-1, 1].forEach(sd => { const st = mesh(cyl(0.014, 0.014, 0.3, 6), apD, sd * 0.12, 0.42, 0.1, torso); st.rotation.set(-0.5, 0, sd * 0.3); });   // 掛頸帶
      [-1, 1].forEach(sd => { const lp = mesh(sph(0.085, 12, 8), apD, sd * 0.09, 0.12, -0.31, torso); lp.scale.set(1.3, 0.75, 0.55); lp.rotation.z = sd * 0.5; });   // 後腰蝴蝶結
      mesh(sph(0.04, 8, 6), apD, 0, 0.12, -0.31, torso);
      const pk = mesh(rbox(0.2, 0.1, 0.03, 0.015), apD, 0.06, 0.0, 0.34, torso); pk.rotation.x = -0.18;
      const hang = buildProp('ladle'); hang.scale.setScalar(0.85); hang.position.set(0.2, 0.02, -0.3); hang.rotation.set(0.15, 0, -0.25); torso.add(hang);
    } else if (role.outfit === 'jacket') {
      const shirt = mesh(sph(0.2, 20, 14), clay(C.white), 0, 0.2, 0.12, torso); shirt.scale.set(0.8, 1.15, 0.8);
      const chain = mesh(new T.TorusGeometry(0.1, 0.012, 6, 20, Math.PI), clay(C.silver, { m: 0.8, r: 0.35 }), 0, 0.34, 0.22, torso); chain.rotation.z = Math.PI; chain.rotation.x = -0.4;
      // 西裝翻領＋釦子
      [-1, 1].forEach(sd => { const lp = mesh(rbox(0.09, 0.26, 0.03, 0.012), clay(new T.Color(role.top).multiplyScalar(0.84).getHex()), sd * 0.085, 0.25, 0.265, torso); lp.rotation.set(-0.35, sd * 0.25, sd * 0.42); });
      [[0.1, 0.255], [0.0, 0.215]].forEach(([y, z]) => mesh(sph(0.022, 8, 6), clay(C.gold, { m: 0.6, r: 0.3 }), 0.05, y, z, torso));
    } else {
      // 帽 T：口袋、帽子垂在背後、抽繩、下擺羅紋
      const dk = clay(new T.Color(role.top).multiplyScalar(0.84).getHex());
      const pk = mesh(rbox(0.3, 0.12, 0.05, 0.03), dk, 0, 0.05, 0.255, torso); pk.rotation.x = 0.12;
      const hood = mesh(lumpy(sph(0.2, 16, 12), 0.06, 8, d.phase), clay(role.top), 0, 0.46, -0.2, torso); hood.scale.set(1.25, 0.7, 0.8);
      [-1, 1].forEach(sd => { mesh(cyl(0.008, 0.008, 0.18, 5), clay(C.white), sd * 0.06, 0.3, 0.262, torso); mesh(sph(0.018, 6, 5), clay(C.ink), sd * 0.06, 0.2, 0.27, torso); });
      { const hem = mesh(new T.TorusGeometry(0.245, 0.032, 8, 26), dk, 0, 0.02, 0, torso); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.88; }
    }
  }
  if (role.outfit === 'robe') { mesh(new T.TorusGeometry(0.275, 0.03, 8, 26), clay(C.gold, { r: 0.45, m: 0.3 }), 0, 0.2, 0, torso).rotation.x = Math.PI / 2; }   // 腰帶
  // 紫色絨毛領（參考圖的黑外套紫絨毛內裡）
  mesh(lumpy(new T.TorusGeometry(0.2, 0.085, 12, 28), 0.12, 14, d.phase), fuzz(role.outfit === 'robe' ? C.lav : C.purple, C.lav), 0, 0.44, 0, torso).rotation.x = Math.PI / 2;
  // 手臂
  const arm = (s) => {
    const a = new T.Group(); a.position.set(s * 0.29, 0.38, 0); torso.add(a);
    mesh(cap(0.08, 0.17), clay(role.top), 0, -0.14, 0, a);
    mesh(new T.TorusGeometry(0.075, role.outfit === 'robe' ? 0.03 : 0.02, 6, 16), (role.outfit === 'robe' ? clay(C.gold, { r: 0.45, m: 0.3 }) : clay(new T.Color(role.top).multiplyScalar(0.84).getHex())), 0, -0.235, 0, a).rotation.x = Math.PI / 2;   // 袖口
    mesh(sph(0.075, 14, 10), clay(C.skin, { r: 0.65 }), 0, -0.29, 0, a);
    const hand = new T.Group(); hand.position.set(0, -0.32, 0.02); a.add(hand);
    return [a, hand];
  };
  [d.armL, d.handL] = arm(-1); [d.armR, d.handR] = arm(1);
  // 頭
  const head = new T.Group(); head.position.y = 0.86; torso.add(head); d.head = head;
  mesh(sph(0.42, 32, 24), clay(C.skin, { r: 0.6 }), 0, 0, 0, head);
  [-1, 1].forEach(s => mesh(sph(0.08, 12, 10), clay(C.skin, { r: 0.6 }), s * 0.41, -0.03, 0, head).scale.set(0.6, 1, 1));
  // 臉
  const fc = document.createElement('canvas'); fc.width = Math.round(FW * GFX.tex); fc.height = Math.round(FH * GFX.tex);
  d.faceCtx = fc.getContext('2d'); d.faceTex = new T.CanvasTexture(fc); d.faceTex.colorSpace = T.SRGBColorSpace; d.faceTex.anisotropy = GFX.aniso;
  const faceGeo = new T.SphereGeometry(0.424, 40, 20, Math.PI / 2 - Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.3, Math.PI * 0.42);
  d.faceMat = new T.MeshStandardMaterial({ map: d.faceTex, transparent: true, roughness: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = mesh(faceGeo, d.faceMat, 0, 0, 0, head); face.castShadow = false; face.renderOrder = 2;
  buildHair(role.hair, role.hc, head, d.phase);
  if (role.hat) { const hg = new T.Group(); head.add(hg); buildHat(role.hat, hg); }
  if (role.glasses) { [-0.15, 0.15].forEach(x => mesh(new T.TorusGeometry(0.1, 0.014, 8, 24), clay(C.ink, { r: 0.3 }), x, 0.0, 0.41, head)); mesh(cyl(0.01, 0.01, 0.08, 6), clay(C.ink), 0, 0.02, 0.43, head).rotation.z = Math.PI / 2; }
  if (role.monocle) { mesh(new T.TorusGeometry(0.11, 0.016, 8, 24), clay(C.gold, { m: 0.6, r: 0.3 }), 0.15, 0, 0.42, head); }
  addOutlines(root, new Set([d.faceMat, ...HAIR_NO_OUTLINE]));   // 動漫風黑色描邊
  // 手持道具（各狀態才出現）
  d.holds = {};
  ['phone', 'tablet', 'handheld', 'bigmug', 'cup', 'boba', 'bowl', 'bag', 'pudding', 'doc'].forEach(k => { const p = buildProp(k); p.visible = false; d.handR.add(p); d.holds[k] = p; });
  d.holds.phone.position.set(0, -0.02, 0.08);
  ['pen', 'can', 'cake', 'onigiri', 'oden', 'ticket'].forEach(k => { const p = buildProp(k); p.visible = false; d.handR.add(p); d.holds[k] = p; });
  d.holds.box = buildProp('box'); d.holds.box.visible = false; d.holds.box.position.set(0, 0.12, 0.36); torso.add(d.holds.box);
  d.headphones = buildProp('headphones'); d.headphones.visible = false; head.add(d.headphones);
  d.tmpGlasses = new T.Group(); head.add(d.tmpGlasses); d.tmpGlasses.visible = false;
  [-0.15, 0.15].forEach(x => mesh(new T.TorusGeometry(0.1, 0.014, 8, 24), clay(C.ink, { r: 0.3 }), x, 0.0, 0.41, d.tmpGlasses));
  d.extra = {};
  [['whiteboard', [1.6, 0, -0.1], 0.25], ['chairbed', [0.78, 0, 0.35], 0], ['cat', [1.4, 0.0, 0.1], -Math.PI / 2], ['plant', [0.25, 0.72, 0.4], 0]].forEach(([k, pos, ry]) => { const p = buildProp(k); p.position.fromArray(pos); p.rotation.y = ry; p.visible = false; station.add(p); d.extra[k] = p; });
  d.sigProp = buildProp(role.prop); d.sigProp.visible = false; d.handR.add(d.sigProp);
  // 鼻涕泡泡
  d.bubble = mesh(sph(0.08, 16, 12), new T.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1 }), 0.06, -0.12, 0.44, head);
  d.bubble.visible = false; d.bubble.castShadow = false;
  // 特效群組
  d.fxHead = new T.Group(); head.add(d.fxHead);
  d.fxBody = new T.Group(); root.add(d.fxBody);
  // 效能：把每個會動的部位（頭、身體、手腳）裡不會單獨動的零件合併，描邊也一起合併
  const stop = new Set([root, legL, legR, torso, d.armL, d.armR, head, d.handL, d.handR, d.fxHead, d.fxBody, d.headphones, d.tmpGlasses, d.sigProp, d.bubble, ...Object.values(d.holds)]);
  [root, legL, legR, torso, d.armL, d.armR, head].forEach(g => mergeStatic(g, stop));
  d.outlines = [];
  root.traverse(o => { if (o.isMesh) { o.userData.doll = d; if (o.material === OUTLINE) { d.outlines.push(o); return; } d.meshes.push(o); o.userData.mat = o.material; } });
  d.blob = mesh(new T.PlaneGeometry(0.95, 0.95), new T.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false }), 0, 0.02, 0, body); d.blob.rotation.x = -Math.PI / 2; d.blob.castShadow = false; d.blob.receiveShadow = false; d.blob.renderOrder = 1;
  if (!GFX.dollShadow) d.meshes.forEach(m => (m.castShadow = false));   // 手機 lite：娃娃不進即時陰影（腳下圓形影子照樣有）
  d.owl = hashStr(role.id + '夜');
  station.traverse(o => { if (o.isMesh) o.userData.doll = d; });
  // 位置資訊（station 座標）
  d.standPos = new T.Vector3(0, 0, 0);
  d.home = { station, fi, room }; d.fi = fi; d.hidden = false; d.riding = false; d.plan = []; d.moving = false; d.arrived = true;
  d.heading = 0; d.speed = 2.4; d.nextThink = now() + rand(5, 22); d.sayUntil = 0;
  d.diary = []; d.diaryVer = 0; d.event = null; d.onArrive = null; d.journal = [];
  // 標籤
  d.tag = document.createElement('div'); d.tag.className = 'tag'; d.tag.innerHTML = `<i></i><em>${role.post}</em>${role.name}`; labelsEl.appendChild(d.tag);
  d.say = document.createElement('div'); d.say.className = 'say'; labelsEl.appendChild(d.say);
  d.iris = role.id === 'boss' ? IRIS[2] : IRIS[Math.floor(hashStr(role.id + '眼') * IRIS.length)];   // Quan 的 Q 版：棕色大眼
  d.faceKey = ''; d.blinkUntil = 0; d.nextBlink = rand(1, 4);
  dolls.push(d);
  return d;
}

/* 座位配置：每個部門的房間裡排桌子 */
function layout() {
  FLOORS.forEach((fl, fi) => fl.rooms.forEach(r => {
    if (!r.roles) return;
    const list = r.roles.map(id => ROLES.find(x => x.id === id)).filter(Boolean);
    // 人數不寫死：3 人以下一排，8 人以下兩排，再多就三排；桌距依房間寬度縮放
    const n = list.length, rows = n <= 3 ? 1 : n <= 8 ? 2 : 3, cols = Math.ceil(n / rows);
    const zs = rows === 1 ? [r.cz] : rows === 2 ? [r.cz - 1.5, r.cz + 1.5] : [r.cz - 2.6, r.cz, r.cz + 2.6];
    const gap = Math.min(3.6, (r.w - 1.6) / Math.max(1, cols - 0.4));
    if (r.spots && list.length <= r.spots.length) { list.forEach((role, i) => buildDoll(role, new T.Vector3(r.cx + r.spots[i][0], 0.08, r.cz + r.spots[i][1]), fl.g, fi, r)); return; }   // 多人房間：每人指定站位（2026-11-24 新角色）
    if (r.spot && list.length === 1) { buildDoll(list[0], new T.Vector3(r.cx + r.spot[0], 0.08, r.cz + r.spot[1]), fl.g, fi, r); return; }
    list.forEach((role, i) => {
      const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
      const x = r.cx + (col - (inRow - 1) / 2) * gap;
      buildDoll(role, new T.Vector3(x, 0.08, zs[row] - 0.3), fl.g, fi, r);
    });
  }));
}

/* ===================== 狀態與動畫 ===================== */
function clearFx(d) {
  [d.fxHead, d.fxBody].forEach(g => { while (g.children.length) { const c = g.children.pop(); if (c.material) c.material.dispose(); } });
  d.fx = [];
}
function addFx(d, name) {
  const def = FXD[name]; if (!def) return;
  if (def.mesh) { d.bubble.visible = true; return; }
  const tex = TEX[def.tex || name] || TEX[name.replace(/\d$/, '')];
  if (!tex) return;
  const mat = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true });
  const sp = new T.Sprite(mat);
  const img = tex.image; sp.scale.set(def.s * (img.width / img.height), def.s, 1);
  sp.position.fromArray(def.at); sp.renderOrder = def.behind ? -1 : 5;
  (def.body ? d.fxBody : d.fxHead).add(sp);
  d.fx.push({ sp, def, base: sp.position.clone(), s0: sp.scale.clone(), ph: (def.ph || 0) + Math.random() * 0.1 });
}
function setState(d, key, opts = {}) {
  const st = SBY[key]; if (!st) return;
  d.state = st; d.stateT = 0; clearFx(d); d.bubble.visible = false; d.faceAlt = st.stone || st.white ? null : altFace(st.face);
  Object.values(d.holds).forEach(h => (h.visible = false)); d.sigProp.visible = false; d.deskProp.visible = true;
  if (st.hold) d.holds[st.hold].visible = true;
  d.headphones.visible = !!st.hat2; d.tmpGlasses.visible = !!st.glasses && !d.role.glasses;
  Object.values(d.extra).forEach(p => (p.visible = false));
  if (st.prop2 && st.prop2 !== 'chairbed' && st.prop2 !== 'cat') d.extra[st.prop2].visible = true;
  if (st.seat === 'away') d.extra.plant.visible = true;
  let fx = st.fx, say = st.say, bubble = st.bubble;
  if (opts.say != null) say = opts.say;
  if (key === 'sig') { fx = d.sig.fx; say = d.sig.say; bubble = d.sig.bubble; if (d.sig.m !== 'headset' && d.sig.m !== 'glasses' && d.sig.m !== 'frame' && d.sig.m !== 'chest' && d.sig.m !== 'turn') { d.sigProp.visible = true; d.deskProp.visible = false; } if (d.sig.m === 'turn' || d.sig.m === 'frame' || d.sig.m === 'chest') { d.sigProp.visible = true; d.deskProp.visible = false; } if (d.sig.m === 'headset' || d.sig.m === 'glasses') d.sigProp.visible = false; }
  fx.forEach(f => addFx(d, f));
  // 石化
  d.meshes.forEach(m => { if (m === d.bubble) return; if (m.material === d.faceMat) return; m.material = st.stone ? STONE : st.white ? BURNT : m.userData.mat; });
  d.faceMat.color.set(st.stone ? 0x9d9aa3 : st.white ? 0xe9e7ef : 0xffffff);
  d.screenMat.emissive.set(st.screen === 'blue' ? 0x2f6bff : 0x2fd6bd); d.screenMat.color.set(st.screen === 'blue' ? 0x1a3fd0 : 0x0b1736); d.screenMat.emissiveIntensity = st.screen === 'blue' ? 1.1 : 0.55;
  d.say.textContent = say; d.say.className = 'say' + (bubble ? ' ' + bubble : '');
  d.say.dataset.empty = say ? '' : '1';
  d.tag.querySelector('i').style.background = BASE[st.b].c;
  // 自己決定要走去哪裡
  d.riding = false; d.rideT = 0; d.arrived = false; d.sayUntil = 0;
  d.speed = speedFor(st) * rand(0.9, 1.12);
  const prevSeat = d.seatAt; d.seatAt = null;   // 長椅位子：換狀態就讓出來，destFor 選到長椅會再佔
  const dest = opts.dest || destFor(d, st);
  if (dest.stay && prevSeat && st.seat === 'chair') d.seatAt = prevSeat;   // 原地換狀態、還是坐著：繼續坐長椅
  d.plan = makePlan(d, dest);
  if (!opts.quiet) {   // 寫進這個角色今天的日記
    const rm = dest.hide ? '（離開大樓）' : dest.pt ? (r => r ? `（${FLOORS[dest.fi].tag} ${r.name}）` : '')(roomAt(dest.fi, dest.pt.x, dest.pt.z)) : '';
    logDiary(d, (opts.note ? opts.note + '：' : '') + (st.k === 'sig' ? `招牌動作「${d.sig.n}」` : st.n) + rm);
  }
  if (opts.instant) instantRun(d);
  d.nextThink = now() + rand(9, 22);
  if (d.gymDur) { d.nextThink = now() + d.gymDur; d.gymDur = 0; }   // 健身房項目：照那個項目要練多久
  if (d === selected) renderCard();
}

const POSE_ALIAS = {
  'typing': 'type', 'typing-headphones': 'type', 'typing-fired-up': 'typeFast', 'praying-at-screen': 'prayScreen', 'whiteboard': 'whiteboard',
  'pen-spin': 'penspin', 'glasses-glint': 'glassesSit', 'sticky-notes': 'sticky', 'slack-peek': 'peekBoss', 'watch-show': 'tablet', 'fake-busy': 'fakebusy',
  'mobile-game': 'handheld', 'phone-scroll': 'phone', 'head-scratch': 'scratch', 'nap-desk': 'napDesk', 'nap-bubble': 'napBack', 'soul-leaving': 'slump',
  'sleep-chairs': 'sleepChairs', 'snack': 'eat', 'drink': 'sip', 'feed-cat': 'crouchCat', 'chat': 'chat', 'noodle': 'eat', 'queue-ticket': 'holdFront',
  'stand-holding-paper': 'holdStiff', 'praying': 'pray', 'hand-over': 'offer', 'stretch': 'stretch', 'peek': 'peek', 'rework-slump': 'rework',
  'mushroom-corner': 'crouchSad', 'petrified': 'freeze', 'cheer-small': 'fistpump', 'cheer': 'cheer', 'sweat': 'sweatStand', 'spiral-eyes': 'sway',
  'scolded': 'shrink', 'packing-box': 'walkBox', 'burnt-white': 'burnt', 'idle': 'idle', 'absent': 'none',
};
const v3 = new T.Vector3();
function poseDoll(d, t, dt) {
  const st = d.state, p = d.phase, tt = t + p;
  d.stateT += dt;
  const R = d.root, To = d.torso, H = d.head, aL = d.armL, aR = d.armR, lL = d.legL, lR = d.legR;
  // 預設姿勢
  R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); R.scale.set(1, 1, 1);
  To.rotation.set(0, 0, 0); To.position.y = 0.32; H.rotation.set(0, 0, 0);
  aL.rotation.set(0, 0, -0.12); aR.rotation.set(0, 0, 0.12); lL.rotation.set(0, 0, 0); lR.rotation.set(0, 0, 0);
  const breathe = Math.sin(tt * 2) * 0.012; To.scale.set(1, 1 + breathe, 1);
  const seated = st.seat === 'chair' && d.arrived && !d.moving;
  // 在戶外的人：剖面模式沒有地面，除非正在看 1F，不然先藏起來
  R.visible = !d.hidden && !d.riding && (!(d.fi === GF && isOutside(d.body.position)) || LAYOUT.mode === 'ext' || focus === GF); d.blob.visible = R.visible && st.seat !== 'ghost';
  d.chair.position.set(0, 0, 0); d.chair.rotation.y = 0;
  if (seated) { R.position.set(0, 0.06 + (d.seatAt && d.fi === GF ? d.seatAt.lift : 0), 0); lL.rotation.x = lR.rotation.x = -1.45; }
  else R.position.copy(d.standPos);
  const arm = (a, s, fwd, out = 0.12, twist = 0) => { a.rotation.set(fwd, twist, s * out); };
  const S = Math.sin, Cc = Math.cos;
  switch (d.moving ? 'locomotion' : (POSE_ALIAS[st.pose] || st.pose)) {
    case 'locomotion': locomotion(d, tt); break;
    case 'type': arm(aL, -1, -1.15 + S(tt * 14) * 0.12, 0.05); arm(aR, 1, -1.15 + S(tt * 14 + 1.6) * 0.12, 0.05); H.rotation.x = 0.12 + S(tt * 3) * 0.03; To.rotation.x = 0.08; break;
    case 'typeFast': arm(aL, -1, -1.15 + S(tt * 30) * 0.18, 0.05); arm(aR, 1, -1.15 + S(tt * 30 + 1.6) * 0.18, 0.05); H.rotation.x = 0.1; H.rotation.z = S(tt * 25) * 0.04; To.rotation.x = 0.18; R.position.x += S(tt * 40) * 0.008; break;
    case 'chin': arm(aR, 1, -2.2, -0.35); arm(aL, -1, -1.0, 0.05); H.rotation.z = -0.18; H.rotation.x = -0.12; To.rotation.x = 0.1; break;
    case 'phone': arm(aR, 1, -2.0, -0.18); arm(aL, -1, -0.5, 0.1); To.rotation.x = -0.22; H.rotation.x = 0.25; H.rotation.y = S(tt * 0.6) > 0.7 ? 0.5 : 0; break;
    case 'tablet': case 'handheld': arm(aR, 1, -1.5, -0.35); arm(aL, -1, -1.5, 0.35); To.rotation.x = 0.1; H.rotation.x = 0.28; if (st.pose === 'handheld') { aR.rotation.x += S(tt * 20) * 0.05; aL.rotation.x += S(tt * 17) * 0.05; To.rotation.z = S(tt * 2) * 0.1; } break;
    case 'nod': { const n = (tt * 0.6) % 1; H.rotation.x = n < 0.85 ? 0.1 + n * 0.6 : 0.6 - (n - 0.85) * 4; arm(aL, -1, -0.9, 0.05); arm(aR, 1, -0.9, 0.05); To.rotation.x = 0.1; break; }
    case 'napDesk': To.rotation.x = 0.55; H.rotation.x = 0.35; H.rotation.z = 0.3; arm(aL, -1, -1.6, -0.5); arm(aR, 1, -1.6, -0.5); To.scale.y = 1 + S(tt * 1.2) * 0.03; break;
    case 'sip': arm(aR, 1, -1.9 + Math.max(0, S(tt * 1.4)) * 0.4, -0.3); arm(aL, -1, -0.5, 0.1); H.rotation.x = -0.08 - Math.max(0, S(tt * 1.4)) * 0.12; break;
    case 'drink': arm(aR, 1, -2.1 + Math.max(0, S(tt * 2.5)) * 0.35, -0.3); arm(aL, -1, -1.1 + S(tt * 14) * 0.1, 0.05); H.rotation.x = -Math.max(0, S(tt * 2.5)) * 0.25; To.rotation.x = 0.05; break;
    case 'eat': arm(aR, 1, -1.5 + Math.abs(S(tt * 4)) * -0.5, -0.25); arm(aL, -1, -1.3, 0.25); H.rotation.x = 0.15 - Math.abs(S(tt * 4)) * 0.1; break;
    case 'slump': To.rotation.x = -0.3; H.rotation.x = -0.35; H.rotation.z = 0.15; arm(aL, -1, 0.1, 0.35); arm(aR, 1, 0.1, 0.35); R.position.y = 0.0; break;
    case 'lean': To.rotation.x = -0.25; arm(aL, -1, -2.6, -0.5); arm(aR, 1, -2.6, -0.5); H.rotation.x = -0.15; H.rotation.z = S(tt * 0.8) * 0.1; break;
    case 'meditate': arm(aL, -1, -1.2, 0.5); arm(aR, 1, -1.2, 0.5); R.position.y = 0.06 + 0.06 + S(tt * 1.5) * 0.04; break;
    case 'scratch': arm(aL, -1, -2.6 + S(tt * 16) * 0.15, -0.35); arm(aR, 1, -2.6 + S(tt * 16 + 2) * 0.15, -0.35); H.rotation.z = S(tt * 6) * 0.1; To.rotation.x = 0.15; break;
    case 'tap': lR.rotation.x = Math.max(0, S(tt * 9)) * -0.35; H.rotation.y = S(tt * 0.9) * 0.6; arm(aL, -1, 0, 0.45); arm(aR, 1, 0, 0.45); aL.rotation.y = 0.6; aR.rotation.y = -0.6; break;
    case 'idea': { R.position.y += Math.abs(S(tt * 5)) * 0.18; arm(aR, 1, -3.0, -0.1); arm(aL, -1, -0.3, 0.4); H.rotation.x = -0.15; break; }
    case 'present': arm(aR, 1, -1.4, -0.2); arm(aL, -1, -1.0 + S(tt * 2) * 0.2, 0.5); H.rotation.y = S(tt * 0.7) * 0.4; break;
    case 'hands': arm(aL, -1, -1.0, -0.45); arm(aR, 1, -1.0, -0.45); H.rotation.z = 0.12; To.rotation.z = S(tt * 1.2) * 0.04; break;
    case 'chuuni': arm(aR, 1, -2.0, -0.5); aR.rotation.y = -0.3; arm(aL, -1, -0.2, 0.9); H.rotation.x = 0.1; H.rotation.z = -0.15; R.position.x += S(tt * 30) * 0.006; To.rotation.z = -0.08; break;
    case 'behind': arm(aL, -1, 0.7, 0.1); arm(aR, 1, 0.7, 0.1); To.rotation.x = -0.12; H.rotation.x = -0.15; R.rotation.y = -0.35 + S(tt * 0.6) * 0.6; break;
    case 'pray': arm(aL, -1, -1.5, -0.45); arm(aR, 1, -1.5, -0.45); H.rotation.x = -0.1; R.position.y += Math.abs(S(tt * 6)) * 0.04; To.rotation.x = 0.1; break;
    case 'bang': arm(aR, 1, -1.6 - Math.max(0, S(tt * 9)) * 0.9, -0.1); arm(aL, -1, -0.8, 0.3); To.rotation.z = S(tt * 9) * 0.05; R.rotation.y = 0.9; break;
    case 'stretch': arm(aL, -1, -3.0, 0.25); arm(aR, 1, -3.0, -0.25); To.scale.y = 1.06 + S(tt * 1.5) * 0.04; H.rotation.x = -0.3; break;
    case 'tilt': H.rotation.z = 0.35 + S(tt * 1.2) * 0.08; arm(aR, 1, -2.4, -0.3); arm(aL, -1, 0, 0.2); break;
    case 'whisper': arm(aR, 1, -2.0, -0.6); To.rotation.z = 0.2; H.rotation.z = 0.25; R.rotation.y = 0.7; H.rotation.y = -0.3 + S(tt * 3) * 0.1; break;
    case 'cheer': R.position.y += Math.abs(S(tt * 6)) * 0.35; arm(aL, -1, -2.8, 0.45); arm(aR, 1, -2.8, 0.45); lL.rotation.x = -Math.abs(S(tt * 6)) * 0.4; lR.rotation.x = -Math.abs(S(tt * 6)) * 0.2; H.rotation.x = -0.2; break;
    case 'offer': To.rotation.x = 0.45; H.rotation.x = 0.2; arm(aL, -1, -1.5, -0.2); arm(aR, 1, -1.5, -0.2); break;
    case 'recoil': To.rotation.x = -0.25; arm(aR, 1, -1.3, -0.1); arm(aL, -1, -0.6, 0.6); H.rotation.x = -0.15; R.position.z -= Math.abs(S(tt * 3)) * 0.05; R.position.x += S(tt * 40) * 0.01; break;
    case 'headscratch': arm(aR, 1, -2.8, -0.6); aR.rotation.z += S(tt * 10) * 0.08; arm(aL, -1, -0.3, 0.2); H.rotation.z = -0.18; R.rotation.y = -0.35 + S(tt * 2) * 0.15; break;
    case 'hips': arm(aL, -1, 0.15, 0.95); arm(aR, 1, 0.15, 0.95); aL.rotation.y = -0.9; aR.rotation.y = 0.9; H.rotation.x = -0.28; To.rotation.x = -0.12; break;
    case 'turnaway': R.rotation.y = 0.9; H.rotation.y = -0.5; arm(aL, -1, -1.2, -0.5); arm(aR, 1, -1.2, -0.5); To.rotation.x = -0.05; H.rotation.x = -0.15; break;
    case 'freeze': arm(aL, -1, -0.8, 0.5); arm(aR, 1, -0.8, 0.5); To.rotation.x = -0.1; R.position.y -= Math.min(d.stateT * 0.02, 0.05); break;
    case 'panic': arm(aL, -1, -2.7, -0.55); arm(aR, 1, -2.7, -0.55); R.position.x += S(tt * 30) * 0.03; R.position.y += Math.abs(S(tt * 12)) * 0.06; R.rotation.y = S(tt * 2) * 1.2; break;
    case 'shrink': R.scale.set(1.12, 0.72, 1.12); To.rotation.x = 0.25; H.rotation.x = 0.4; arm(aL, -1, -0.9, -0.3); arm(aR, 1, -0.9, -0.3); R.position.x += S(tt * 26) * 0.012; break;
    case 'fists': arm(aL, -1, -1.4 + S(tt * 18) * 0.25, -0.1); arm(aR, 1, -1.4 + S(tt * 18 + 1) * 0.25, -0.1); R.position.y += Math.abs(S(tt * 9)) * 0.1; H.rotation.x = -0.1; R.scale.set(1.05, 1.05, 1.05); break;
    case 'shock': { const k = Math.min(1, d.stateT * 3); R.position.y += Math.abs(S(tt * 3)) * 0.25 * k; arm(aL, -1, -0.6, 1.3); arm(aR, 1, -0.6, 1.3); To.rotation.x = -0.2; H.rotation.x = -0.15; lL.rotation.x = 0.3; lR.rotation.x = -0.3; break; }
    case 'lie': R.rotation.set(-Math.PI / 2, 0, 0.3); R.position.y = 0.32; R.position.z += 0.2; arm(aL, -1, 0, 1.2); arm(aR, 1, 0, 1.2); lL.rotation.z = -0.2; lR.rotation.z = 0.2; break;
    case 'walk': { arm(aL, -1, S(tt * 8) * 0.6, 0.1); arm(aR, 1, -S(tt * 8) * 0.6, 0.1); lL.rotation.x = -S(tt * 8) * 0.6; lR.rotation.x = S(tt * 8) * 0.6; H.rotation.x = 0.35; To.rotation.x = 0.15; break; }
    case 'gymrun': { const ph = tt * 9; R.position.y += 0.1 + Math.abs(S(ph)) * 0.05; lL.rotation.x = -S(ph) * 0.9; lR.rotation.x = S(ph) * 0.9; arm(aL, -1, S(ph) * 1.0, 0.1); arm(aR, 1, -S(ph) * 1.0, 0.1); To.rotation.x = 0.14; H.rotation.x = 0.02; break; }
    case 'gymbike': { const ph = tt * 8; R.position.y += 0.34; lL.rotation.x = -1.15 + S(ph) * 0.55; lR.rotation.x = -1.15 - S(ph) * 0.55; arm(aL, -1, -1.3, 0.2); arm(aR, 1, -1.3, 0.2); To.rotation.x = 0.4; H.rotation.x = -0.15; R.position.y += Math.abs(S(ph * 0.5)) * 0.015; break; }
    case 'gymrow': { const k = (S(tt * 2.4) + 1) / 2; R.position.y += 0.2; R.position.z -= 0.1 + k * 0.2; lL.rotation.x = lR.rotation.x = -1.2 + k * 0.7; arm(aL, -1, -1.2 - (1 - k) * 0.5, 0.2); arm(aR, 1, -1.2 - (1 - k) * 0.5, 0.2); To.rotation.x = 0.35 - k * 0.7; break; }
    case 'gymcurl': { const k = (S(tt * 3) + 1) / 2, k2 = (S(tt * 3 + 3.14) + 1) / 2; arm(aL, -1, -0.3 - k * 1.7, 0.12); arm(aR, 1, -0.3 - k2 * 1.7, 0.12); To.rotation.x = -0.05; H.rotation.x = 0.05; R.position.y += S(tt * 1.4) * 0.01; break; }
    case 'gymbench': { const k = (S(tt * 2.2) + 1) / 2; R.rotation.set(-Math.PI / 2, 0, 0); R.position.set(d.standPos.x, 0.62, d.standPos.z - 0.1); arm(aL, -1, -1.6 - k * 1.2, 0.05); arm(aR, 1, -1.6 - k * 1.2, 0.05); lL.rotation.x = lR.rotation.x = -0.1; break; }
    case 'gymsquat': { const k = (S(tt * 1.8) + 1) / 2; R.position.y += -0.2 * k; lL.rotation.x = lR.rotation.x = -0.9 * k; To.rotation.x = 0.35 * k; arm(aL, -1, -1.3, 0.3); arm(aR, 1, -1.3, 0.3); H.rotation.x = -0.1; break; }
    case 'gymrope': { const ph = tt * 12; R.position.y += -0.08; lL.rotation.x = lR.rotation.x = -0.4; arm(aL, -1, -1.5 - Math.max(0, S(ph)) * 1.2, 0.2); arm(aR, 1, -1.5 - Math.max(0, -S(ph)) * 1.2, 0.2); To.rotation.x = 0.3; To.rotation.z = S(ph * 0.5) * 0.05; break; }
    case 'gymwipe': { To.rotation.x = 0.3; arm(aR, 1, -1.4 + S(tt * 5) * 0.2, -0.1 + S(tt * 5) * 0.4); arm(aL, -1, -0.9, 0.3); H.rotation.x = 0.25; break; }
    case 'gymcoach': { const k = (S(tt * 1.6) + 1) / 2; R.position.y += -0.1 * k; lL.rotation.x = lR.rotation.x = -0.5 * k; arm(aR, 1, -2.0 - k * 0.5, -0.2); arm(aL, -1, -1.0, 0.3); To.rotation.x = 0.15 * k; H.rotation.y = S(tt * 0.5) * 0.6; break; }
    case 'sig': sigPose(d, tt); break;
    case 'prayScreen': arm(aL, -1, -1.5, -0.42); arm(aR, 1, -1.5, -0.42); To.rotation.x = 0.2 + S(tt * 3) * 0.05; H.rotation.x = 0.15 + S(tt * 6) * 0.04; break;
    case 'whiteboard': R.rotation.y = 1.9; arm(aR, 1, -2.2 + S(tt * 3) * 0.3, -0.2 + S(tt * 5) * 0.25); arm(aL, -1, 0.2, 0.9); aL.rotation.y = -0.9; H.rotation.x = -0.1; break;
    case 'penspin': arm(aR, 1, -1.6, -0.3); arm(aL, -1, -1.1, 0.05); d.holds.pen.rotation.y = tt * 12; { const c = (tt * 0.3) % 1; d.holds.pen.visible = c < 0.85; } H.rotation.x = 0.1; H.rotation.z = -0.1; break;
    case 'glassesSit': arm(aR, 1, -2.55, -0.7); arm(aL, -1, -1.1, 0.05); H.rotation.x = -0.05; break;
    case 'sticky': arm(aR, 1, -2.0 + S(tt * 2) * 0.4, 0.3 + S(tt * 2) * 0.3); arm(aL, -1, -1.1, 0.05); H.rotation.y = S(tt * 1.4) * 0.4; break;
    case 'peekBoss': { arm(aR, 1, -1.6, -0.3); arm(aL, -1, -1.3, 0.3); const k = S(tt * 0.9); H.rotation.y = k > 0.6 ? -1.0 : 0; H.rotation.x = k > 0.6 ? 0 : 0.3; To.rotation.x = 0.05; break; }
    case 'fakebusy': arm(aL, -1, -1.15, 0.05); arm(aR, 1, -1.15 + (S(tt * 0.7) > 0.7 ? S(tt * 20) * 0.1 : 0), 0.05); H.rotation.x = 0.1; break;
    case 'napBack': To.rotation.x = -0.35; H.rotation.x = -0.45; arm(aL, -1, 0.1, 0.3); arm(aR, 1, 0.1, 0.3); To.scale.y = 1 + S(tt * 1.2) * 0.03; break;
    case 'sleepChairs': R.position.set(d.standPos.x, 0.5, d.standPos.z + 0.15); R.rotation.set(-Math.PI / 2, 0, 0); arm(aL, -1, -2.9, -0.3); arm(aR, 1, -0.2, 0.25); lL.rotation.x = 0.1; To.scale.y = 1 + S(tt * 1.2) * 0.03; d.chair.visible = true; break;
    case 'crouchCat': R.rotation.y = Math.PI / 2; R.position.y = -0.14; lL.rotation.x = lR.rotation.x = -1.25; To.rotation.x = 0.45; arm(aR, 1, -1.2 + S(tt * 3) * 0.1, -0.1); arm(aL, -1, -0.8, 0.2); H.rotation.x = 0.2; { const tail = d.extra.cat && d.extra.cat.getObjectByName('tail'); if (tail) tail.rotation.z = S(tt * 4) * 0.5; } break;
    case 'chat': R.rotation.y = 1.2; arm(aR, 1, -1.3 + S(tt * 4) * 0.4, -0.1 + S(tt * 3) * 0.3); arm(aL, -1, -0.9, 0.2); H.rotation.z = S(tt * 2) * 0.1; R.position.y += Math.abs(S(tt * 5)) * 0.03; break;
    case 'holdFront': arm(aR, 1, -1.3, -0.25); arm(aL, -1, 0, 0.15); H.rotation.y = S(tt * 0.5) * 0.3; lR.rotation.x = Math.max(0, S(tt * 4)) * -0.2; break;
    case 'holdStiff': arm(aL, -1, -1.25, -0.3); arm(aR, 1, -1.25, -0.3); R.scale.set(0.98, 1.02, 0.98); To.rotation.x = -0.05; R.position.x += S(tt * 20) * 0.004; break;
    case 'peek': R.position.set(d.standPos.x + 0.1, -0.2, d.standPos.z + 0.25); R.rotation.y = -0.6; lL.rotation.x = lR.rotation.x = -1.2; arm(aL, -1, -1.6, -0.2); arm(aR, 1, -2.2, -0.4); To.rotation.z = 0.25 + S(tt * 0.8) * 0.1; H.rotation.z = 0.3; break;
    case 'rework': To.rotation.x = 0.3; H.rotation.x = 0.35; arm(aL, -1, -1.0 + S(tt * 4) * 0.06, 0.05); arm(aR, 1, -1.0 + S(tt * 4 + 1.5) * 0.06, 0.05); R.scale.set(1.04, 0.92, 1.04); break;
    case 'crouchSad': R.position.set(d.standPos.x + 0.25, -0.16, d.standPos.z - 0.3); R.rotation.y = 2.4; lL.rotation.x = lR.rotation.x = -1.35; To.rotation.x = 0.5; H.rotation.x = 0.35; arm(aL, -1, -1.3, -0.45); arm(aR, 1, -1.3 + S(tt * 2) * 0.1, -0.45); break;
    case 'fistpump': arm(aR, 1, -1.9 + Math.abs(S(tt * 6)) * -0.5, -0.4); arm(aL, -1, -0.2, 0.2); R.position.y += Math.abs(S(tt * 6)) * 0.05; H.rotation.x = 0.1; H.rotation.y = -0.3; break;
    case 'sweatStand': arm(aL, -1, -0.8, 0.2); arm(aR, 1, -2.3, -0.4); R.position.x += S(tt * 30) * 0.015; To.rotation.x = -0.1; H.rotation.z = S(tt * 3) * 0.08; break;
    case 'sway': To.rotation.z = S(tt * 2.2) * 0.18; H.rotation.z = S(tt * 2.2 + 0.6) * 0.25; arm(aL, -1, -0.2, 0.4 + S(tt * 2.2) * 0.2); arm(aR, 1, -0.2, 0.4 - S(tt * 2.2) * 0.2); break;
    case 'walkBox': arm(aL, -1, -1.3, -0.2); arm(aR, 1, -1.3, -0.2); lL.rotation.x = -S(tt * 7) * 0.5; lR.rotation.x = S(tt * 7) * 0.5; H.rotation.x = 0.3; break;
    case 'burnt': To.rotation.x = -0.3; H.rotation.x = 0.4; arm(aL, -1, 0.05, 0.25); arm(aR, 1, 0.05, 0.25); R.position.y = 0.0; R.scale.set(1, 0.97, 1); break;
    case 'idle': arm(aL, -1, -0.9, 0.05); arm(aR, 1, -0.9, 0.05); H.rotation.y = S(tt * 0.4) * 0.35; H.rotation.x = -0.05; break;
    case 'none': break;
  }
  if (st.seat === 'ghost') { const k = (d.stateT % 5) / 5; R.visible = k < 0.35 || k > 0.85; }
  // 表情
  const fk = d.faceAlt || st.face, f = st.red ? { ...(FACES[fk] || FACES.calm), red: 1 } : (FACES[fk] || FACES.calm);
  d.nextBlink -= dt; if (d.nextBlink <= 0) { d.blinkUntil = t + 0.12; d.nextBlink = rand(2, 5); }
  const blink = t < d.blinkUntil;
  const anim = f.e === 'spiral';
  const keyF = fk + (blink ? 'b' : '') + (anim ? Math.floor(t * 12) : '');
  if (keyF !== d.faceKey) { drawFace(d.faceCtx, f, blink, t, d.iris); d.faceTex.needsUpdate = true; d.faceKey = keyF; }
  // 特效動畫
  d.fx.forEach(e => animFx(d, e, t));
  if (d.bubble.visible) { const k = 0.6 + Math.abs(S(tt * 1.3)) * 1.1; d.bubble.scale.setScalar(k); }
}
/* 走路／跑步／蹦跳：速度跟心情走 */
function locomotion(d, tt) {
  const st = d.state, R = d.root, To = d.torso, H = d.head, aL = d.armL, aR = d.armR, lL = d.legL, lR = d.legR, S = Math.sin;
  const run = d.speed > 3.6, slow = d.speed < 1.8, f = run ? 13 : slow ? 5 : 8.5, a = run ? 0.95 : slow ? 0.35 : 0.6, ph = tt * f;
  const arm = (x, s, fwd, out = 0.12) => x.rotation.set(fwd, 0, s * out);
  lL.rotation.x = -S(ph) * a; lR.rotation.x = S(ph) * a;
  if (st.hold === 'box' || st.pose === 'packing-box') { arm(aL, -1, -1.3, -0.2); arm(aR, 1, -1.3, -0.2); }
  else if (st.hold) { arm(aL, -1, S(ph) * a * 0.8); arm(aR, 1, -1.25, -0.1); }
  else if (st.face === 'panic') { arm(aL, -1, -2.7 + S(ph) * 0.3, -0.5); arm(aR, 1, -2.7 - S(ph) * 0.3, -0.5); }
  else { arm(aL, -1, S(ph) * a * (run ? 1.3 : 1)); arm(aR, 1, -S(ph) * a * (run ? 1.3 : 1)); }
  R.position.y = Math.abs(S(ph)) * (run ? 0.12 : 0.04);
  if (['joy', 'star', 'love'].includes(st.face)) { const j = (tt * 0.9) % 1; if (j < 0.22) { const k = S(j / 0.22 * Math.PI); R.position.y += k * 0.55; lL.rotation.x = lR.rotation.x = -0.6 * k; } }  // 開心就蹦一下
  To.rotation.x = run ? 0.28 : slow ? 0.2 : 0.06; H.rotation.x = slow ? 0.32 : run ? -0.05 : 0.04;
  if (slow) { To.rotation.z = S(ph * 0.5) * 0.06; }
}
function sigPose(d, tt) {
  const m = d.sig.m, aL = d.armL, aR = d.armR, H = d.head, To = d.torso, R = d.root, S = Math.sin;
  const arm = (a, s, fwd, out = 0.12) => a.rotation.set(fwd, 0, s * out);
  const P = d.sigProp; P.rotation.set(0, 0, 0); P.position.set(0, 0, 0);
  switch (m) {
    case 'turn': arm(aL, -1, -1.45, -0.3); arm(aR, 1, -1.45, -0.3); P.position.set(-0.15, -0.02, 0.12); P.rotation.set(0, 0, tt * 2); aL.rotation.x += S(tt * 2) * 0.15; aR.rotation.x -= S(tt * 2) * 0.15; H.rotation.x = -0.1; break;
    case 'raise': arm(aR, 1, -2.9, -0.1); arm(aL, -1, -0.4, 0.4); P.position.set(0, -0.1, 0); R.position.y += S(tt * 2) * 0.03; H.rotation.x = -0.25; break;
    case 'wave': arm(aR, 1, -2.7, 0.2 + S(tt * 6) * 0.45); arm(aL, -1, -0.3, 0.3); P.rotation.x = 0.3; H.rotation.x = -0.15; break;
    case 'point': arm(aR, 1, -1.6 + S(tt * 8) * 0.12, -0.1); arm(aL, -1, -1.1, -0.2); P.rotation.x = 1.5; H.rotation.y = S(tt * 1.5) * 0.25; break;
    case 'bow': To.rotation.x = 0.5 + S(tt * 1.5) * 0.08; arm(aL, -1, -1.4, -0.25); arm(aR, 1, -1.4, -0.25); P.position.set(-0.14, 0, 0.05); H.rotation.x = 0.15; break;
    case 'headset': arm(aR, 1, -2.6, -0.65); arm(aL, -1, -0.8, 0.2); H.rotation.z = -0.15 + S(tt * 2) * 0.05; R.position.y += Math.abs(S(tt * 4)) * 0.04; break;
    case 'glasses': arm(aR, 1, -2.55, -0.7); arm(aL, -1, -1.3, -0.65); H.rotation.x = -0.1 + S(tt * 1.2) * 0.04; To.rotation.x = -0.08; break;
    case 'sweep': arm(aR, 1, -2.0, 0.2 + S(tt * 4) * 0.9); arm(aL, -1, -0.6, 0.4); To.rotation.y = S(tt * 4) * 0.3; P.rotation.x = 1.2; break;
    case 'hammer': { const h = S(tt * 8); arm(aR, 1, -2.6 + Math.max(0, h) * 1.4, -0.1); arm(aL, -1, -1.1, -0.1); P.rotation.x = 1.2; R.position.y += Math.max(0, -h) * 0.04; break; }
    case 'slam': { const c = (tt * 0.8) % 1; const up = c < 0.6 ? c / 0.6 : 1 - (c - 0.6) / 0.08; const k = Math.max(0, Math.min(1, up)); arm(aR, 1, -1.3 - k * 1.7, -0.1); arm(aL, -1, -0.4, 0.5); P.position.set(0, -0.05, 0); R.position.y += k * 0.25; To.rotation.x = 0.25 - k * 0.4; H.rotation.x = -0.2 * k; d.fx.forEach(e => { if (e.def.a === 'impact') e.sp.visible = c > 0.66 && c < 0.9; }); break; }
    case 'eye': arm(aR, 1, -2.05, -0.55); arm(aL, -1, -1.0, -0.2); P.position.set(-0.05, 0, 0.05); P.rotation.set(0, Math.PI / 2, 0.2); if (d.role.prop !== 'telescope') P.rotation.set(1.4, 0, 0); To.rotation.x = 0.15; H.rotation.x = 0.05; R.position.y += S(tt * 1.5) * 0.02; break;
    case 'pour': arm(aR, 1, -1.8, -0.25); arm(aL, -1, -1.2, -0.2); P.rotation.z = 1.1 + S(tt * 2) * 0.3; H.rotation.x = 0.2; break;
    case 'frame': arm(aL, -1, -2.0, 0.55); arm(aR, 1, -2.0, 0.55); aL.rotation.y = 0.4; aR.rotation.y = -0.4; H.rotation.z = 0.15; P.position.set(0.1, 0.05, 0.1); P.scale.setScalar(1 + S(tt * 2) * 0.15); break;
    case 'chest': arm(aR, 1, -1.2, -0.75); arm(aL, -1, -2.6, 0.6); P.position.set(0, -0.05, 0); H.rotation.x = -0.35; H.rotation.z = 0.1; R.position.y += S(tt * 1.5) * 0.03; break;
  }
  const beam = P.getObjectByName('beam'); if (beam) beam.rotation.z = S(tt * 2) * 0.35;
  const cloth = P.getObjectByName('flagcloth'); if (cloth) cloth.rotation.y = S(tt * 9) * 0.35;
}
function animFx(d, e, t) {
  const { sp, def, base, s0 } = e; const tt = t + e.ph * 3 + d.phase;
  sp.position.copy(base); sp.scale.copy(s0); sp.material.opacity = 1; sp.material.rotation = 0;
  switch (def.a) {
    case 'drip': { const k = (tt * 0.7) % 1; sp.position.y -= k * 0.3; sp.material.opacity = 1 - k * k; break; }
    case 'pulse': sp.scale.multiplyScalar(1 + Math.sin(tt * 8) * 0.15); break;
    case 'orbit': { const a = tt * 2.5; sp.position.x = Math.cos(a) * 0.5; sp.position.z = Math.sin(a) * 0.5; break; }
    case 'orbit3': { const a = tt * 3; sp.position.x = Math.cos(a) * 0.45; sp.position.z = Math.sin(a) * 0.45; sp.position.y = base.y + Math.sin(a * 2) * 0.05; if (!e.clones) { e.clones = [1, 2].map(i => { const c = sp.clone(); c.material = sp.material.clone(); sp.parent.add(c); return c; }); } e.clones.forEach((c, i) => { const b = a + (i + 1) * TAU / 3; c.position.set(Math.cos(b) * 0.45, base.y, Math.sin(b) * 0.45); }); break; }
    case 'twinkle': sp.material.opacity = 0.4 + Math.abs(Math.sin(tt * 4)) * 0.6; sp.scale.multiplyScalar(0.7 + Math.abs(Math.sin(tt * 4)) * 0.5); sp.material.rotation = tt; break;
    case 'pop': { const k = (tt * 1.2) % 1; sp.scale.multiplyScalar(k < 0.15 ? k / 0.15 * 1.2 : 1 + Math.sin(tt * 10) * 0.05); break; }
    case 'bob': sp.position.y += Math.sin(tt * 2.5) * 0.05; break;
    case 'rise': { const k = (tt * 0.5) % 1; sp.position.y += k * 0.5; sp.position.x += Math.sin(tt * 3) * 0.05; sp.material.opacity = k < 0.2 ? k * 5 : 1 - (k - 0.2) / 0.8; break; }
    case 'fall': { const k = (tt * 1.2) % 1; sp.position.y -= k * 0.3; sp.material.opacity = 1 - k; break; }
    case 'soul': { const k = (tt * 0.25) % 1; sp.position.y += k * 0.8; sp.position.x += Math.sin(tt * 2) * 0.12; sp.material.opacity = Math.min(1, (1 - k) * 2); break; }
    case 'ghost': { sp.material.opacity = 0.35 + Math.abs(Math.sin(tt * 0.8)) * 0.5; sp.position.y += Math.sin(tt * 1.6) * 0.08; break; }
    case 'flicker': sp.scale.x *= 1 + Math.sin(tt * 23) * 0.06; sp.scale.y *= 1 + Math.sin(tt * 17) * 0.08; sp.material.opacity = 0.85 + Math.sin(tt * 31) * 0.1; break;
    case 'jitter': sp.material.rotation = Math.floor(tt * 12) % 2 ? 0.03 : -0.03; sp.material.opacity = 0.75 + (Math.floor(tt * 12) % 3) * 0.08; break;
    case 'spin': sp.material.rotation = -tt * 4; break;
    case 'slowspin': sp.material.rotation = tt * 0.4; sp.material.opacity = 0.85; break;
    case 'impact': break;
    case 'puff': { const k = (tt * 1.4) % 1; sp.position.x += k * 0.2; sp.scale.multiplyScalar(0.6 + k * 0.6); sp.material.opacity = 1 - k; break; }
    case 'static': default: break;
  }
  if (def.behind) { // 集中線、黑氣放在小人身後（相對鏡頭）
    camDir.set(0, 0, 0).subVectors(camera.position, controls.target).normalize();
    const inv = d.root.getWorldQuaternion(qtmp).invert();
    v3.copy(camDir).applyQuaternion(inv).multiplyScalar(-1.2); sp.position.add(v3);
  }
}
const camDir = new T.Vector3(), qtmp = new T.Quaternion();

/* ===================== 自主移動：走、跑、搭電梯、自己決定去哪 ===================== */
let simOff = 0, simT = performance.now() / 1000; const now = () => simT + simOff;
/* 世界時鐘（借自餘裕之境）：暫停、×1、×10、×60。世界時間決定天色、作息、預約；小人動作最多加速到 3 倍，免得看不清楚 */
const WCLK = { ms: Date.now(), speed: 1 };
const DOLL_RATE = { 0: 0, 1: 1, 10: 2, 60: 3 };
const ELEV = new T.Vector3(15.2, 0.1, -2.9), DOORPT = new T.Vector3(16.3, 0.1, 0);
const STATE_PLACE = { ...Object.fromEntries(['gym-run','gym-bike','gym-elliptical','gym-row','gym-air','gym-curl','gym-bench','gym-squat','gym-machine','gym-rope','gym-sprint','gym-trx','gym-stretch','gym-water','gym-wipe','gym-snack','gym-locker','gym-shower','gym-coach','gym-assess'].map(k => [k, 'gym'])), 'chairs-bed': 'pantry', 'pineapple-cake': 'pantry', 'boba': 'pantry', 'onigiri': 'pantry', 'instant-noodles': 'pantry', 'oden': 'pantry', 'energy-drink': 'pantry', 'coffee-first': 'pantry', 'pantry-gossip': 'pantry', 'anime-chat': 'pantry', 'x-chicken': 'pantry', 'x-pudding': 'pantry', 'rooftop-cat': 'garden', 'meeting-room': 'meet', 'stand-at-door': 'bossdoor', 'ticket': 'queue' };
const RUN_FACES = ['panic', 'shock', 'angry', 'star', 'fire', 'joy'], SLOW_FACES = ['tired', 'dead', 'cry', 'sleep', 'white', 'spiral'];
function findRoom(id) { for (let fi = 0; fi < FLOORS.length; fi++) for (const r of FLOORS[fi].rooms) if (r.id === id) return { room: r, fi }; return null; }
function roomAt(fi, x, z) { return FLOORS[fi].rooms.find(r => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) || null; }
const P = (x, z) => new T.Vector3(x, 0.08, z);
function routeRooms(fi, a, b) {   // 備援：格子地圖找不到路時，照舊走房門→走廊
  const ra = roomAt(fi, a.x, a.z), rb = roomAt(fi, b.x, b.z);
  if (ra && ra === rb) return [b];
  const A = [], B = [];
  if (ra) A.push(P(ra.cx, ra.inZ), P(ra.cx, 0)); else if (Math.abs(a.z) > CORR - 0.1) A.push(P(a.x, 0));
  if (rb) B.push(P(rb.cx, 0), P(rb.cx, rb.inZ)); else if (Math.abs(b.z) > CORR - 0.1) B.push(P(b.x, 0));
  return [...A, ...B, b];
}
/* ---------- 走位：每層一張格子地圖，A* 繞開傢俱、隔板、柱子和盆栽 ----------
 * 啟動時（合併網格之前）掃過每層的靜態網格，高度落在小人身高範圍內的就當障礙，再往外加小人半徑。
 * 起點或終點在桌椅裡（坐著、站在桌邊）時，先直線走到最近的空地，再用 A* 找路，最後拉直成少數幾個轉折點。
 */
// 格子蓋到整個基地（1F 的人會走到戶外）；其他樓層大樓外面全部當牆
const NAV_C = 0.2, NAV_X0 = -34.6, NAV_Z0 = -20.6, NAV_W = Math.ceil(69.2 / NAV_C), NAV_H = Math.ceil(50.4 / NAV_C), NAV_R = 0.2;
const navGrids = [], navSolid = [], navTight = [];
// 2026-12-08 穿模修正：以前用每個網格的外框（AABB），合併過的網格（外框大於 20 m）、實例化網格（InstancedMesh 只算到第一個）都漏掉，小人會走進工作台。
// 改成逐個三角形投影到地面：凡是有三角形落在小人身體高度（離地 0.3～1.5 m）範圍內的細格就是實心，再往外擴小人半徑成為不可走。
const SOLID_C = 0.1, SOLID_W = Math.ceil(69.2 / SOLID_C), SOLID_H = Math.ceil(50.4 / SOLID_C), BODY_LO = 0.3, BODY_HI = 1.5;
function navIgnored(o) {
  if (o.userData.outline || o.userData.noNav || o.isSprite || o.isPoints || o.isLine) return true;
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  if (!m) return true;
  if (m.blending === T.AdditiveBlending) return true;            // 光暈、光束
  if (m.transparent && m.depthWrite === false && (m.opacity ?? 1) < 0.95 && !m.userData?.solid) return true;   // 貼花、陰影、霧
  return false;
}
function rasterSolid(fine, o, y0, wm) {
  const g = o.geometry, pos = g.attributes.position; if (!pos) return;
  const idx = g.index, n = idx ? idx.count : pos.count, v = [new T.Vector3(), new T.Vector3(), new T.Vector3()];
  const gr = g.drawRange, s0 = gr.start || 0, s1 = Math.min(n, s0 + (isFinite(gr.count) ? gr.count : n));
  const mark = (x, z) => { const i = Math.floor((x - NAV_X0) / SOLID_C), j = Math.floor((z - NAV_Z0) / SOLID_C); if (i >= 0 && j >= 0 && i < SOLID_W && j < SOLID_H) fine[j * SOLID_W + i] = 1; };
  for (let t = s0; t + 2 < s1; t += 3) {
    for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(wm);
    const lo = Math.min(v[0].y, v[1].y, v[2].y) - y0, hi = Math.max(v[0].y, v[1].y, v[2].y) - y0;
    if (hi < BODY_LO || lo > BODY_HI) continue;
    // 三條邊取樣＋三角形內部的細格中心
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], L = Math.hypot(b.x - a.x, b.z - a.z), m = Math.max(1, Math.ceil(L / (SOLID_C * 0.5))); for (let q = 0; q <= m; q++) mark(a.x + (b.x - a.x) * q / m, a.z + (b.z - a.z) * q / m); }
    const x0 = Math.min(v[0].x, v[1].x, v[2].x), x1 = Math.max(v[0].x, v[1].x, v[2].x), z0 = Math.min(v[0].z, v[1].z, v[2].z), z1 = Math.max(v[0].z, v[1].z, v[2].z);
    if (x1 - x0 < SOLID_C && z1 - z0 < SOLID_C) continue;
    const ax = v[0].x, az = v[0].z, bx = v[1].x, bz = v[1].z, cx = v[2].x, cz = v[2].z, den = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(den) < 1e-9) continue;
    const i0 = Math.max(0, Math.floor((x0 - NAV_X0) / SOLID_C)), i1 = Math.min(SOLID_W - 1, Math.floor((x1 - NAV_X0) / SOLID_C)), j0 = Math.max(0, Math.floor((z0 - NAV_Z0) / SOLID_C)), j1 = Math.min(SOLID_H - 1, Math.floor((z1 - NAV_Z0) / SOLID_C));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = NAV_X0 + (i + 0.5) * SOLID_C, pz = NAV_Z0 + (j + 0.5) * SOLID_C;
      const l1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / den, l2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / den;
      if (l1 >= 0 && l2 >= 0 && l1 + l2 <= 1) fine[j * SOLID_W + i] = 1;
    }
  }
}
function solidOf(fi, opt = {}) {   // 一層樓的實心細格（驗證腳本也用這個，可排除某些群組，例如小人自己的座位）
  const fl = FLOORS[fi], fine = new Uint8Array(SOLID_W * SOLID_H), y0 = fl.g.position.y, skip = new Set(dolls.map(d => d.body)), ex = opt.exclude || new Set();
  fl.g.updateMatrixWorld(true);
  const bb = new T.Box3(), wm = new T.Matrix4(), im = new T.Matrix4();
  const visit = o => {
    if (skip.has(o) || ex.has(o) || !o.visible) return;
    if (o.isMesh && o.geometry && !navIgnored(o)) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (o.isInstancedMesh) {
        for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, im); wm.multiplyMatrices(o.matrixWorld, im); bb.copy(o.geometry.boundingBox).applyMatrix4(wm); if (bb.max.y - y0 < BODY_LO || bb.min.y - y0 > BODY_HI) continue; rasterSolid(fine, o, y0, wm); }
      } else {
        bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        if (!(bb.max.y - y0 < BODY_LO || bb.min.y - y0 > BODY_HI)) rasterSolid(fine, o, y0, o.matrixWorld);
      }
    }
    o.children.forEach(visit);
  };
  visit(fl.g);
  return fine;
}
function buildNav() {
  FLOORS.forEach((fl, fi) => {
    const fine = solidOf(fi), grid = new Uint8Array(NAV_W * NAV_H);
    navSolid[fi] = fine;
    // 實心細格往外擴小人半徑（圓形），落到哪個走位格就把那格標成不可走
    for (let j = 0; j < SOLID_H; j++) for (let i = 0; i < SOLID_W; i++) {
      if (!fine[j * SOLID_W + i]) continue;
      const fx = NAV_X0 + (i + 0.5) * SOLID_C, fz = NAV_Z0 + (j + 0.5) * SOLID_C;
      const ci = Math.floor((fx - NAV_X0) / NAV_C), cj = Math.floor((fz - NAV_Z0) / NAV_C), rr = Math.ceil((NAV_R + SOLID_C) / NAV_C);
      for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) {
        const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= NAV_W || b >= NAV_H) continue;
        const nx = NAV_X0 + (a + 0.5) * NAV_C, nz = NAV_Z0 + (b + 0.5) * NAV_C;
        if ((nx - fx) ** 2 + (nz - fz) ** 2 <= (NAV_R + SOLID_C * 0.71) ** 2) grid[b * NAV_W + a] = 1;
      }
    }
    // 外牆：玻璃在 x=±17、z=±11，格子中心超過 ±16.75／±10.75 就當牆（以前邊界在 ±17.2，小人會半個身子穿出玻璃）
    for (let j = 0; j < NAV_H; j++) for (let i = 0; i < NAV_W; i++) { const x = NAV_X0 + (i + 0.5) * NAV_C, z = NAV_Z0 + (j + 0.5) * NAV_C; if (Math.abs(x) > 16.75 || Math.abs(z) > 10.75) grid[j * NAV_W + i] = 1; }
    navGrids[fi] = grid;
    // 備用窄格（半徑 0.15）：座位被傢俱圍住、正常格子走不出去時才用，讓人側身擠出去而不是穿過傢俱
    const tight = new Uint8Array(NAV_W * NAV_H), tr = 0.15 + SOLID_C * 0.71;
    for (let j = 0; j < SOLID_H; j++) for (let i = 0; i < SOLID_W; i++) {
      if (!fine[j * SOLID_W + i]) continue;
      const fx = NAV_X0 + (i + 0.5) * SOLID_C, fz = NAV_Z0 + (j + 0.5) * SOLID_C, ci = Math.floor((fx - NAV_X0) / NAV_C), cj = Math.floor((fz - NAV_Z0) / NAV_C), rr = Math.ceil(tr / NAV_C);
      for (let dj = -rr; dj <= rr; dj++) for (let di = -rr; di <= rr; di++) {
        const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= NAV_W || b >= NAV_H) continue;
        const nx = NAV_X0 + (a + 0.5) * NAV_C, nz = NAV_Z0 + (b + 0.5) * NAV_C;
        if ((nx - fx) ** 2 + (nz - fz) ** 2 <= tr * tr) tight[b * NAV_W + a] = 1;
      }
    }
    for (let j = 0; j < NAV_H; j++) for (let i = 0; i < NAV_W; i++) { const x = NAV_X0 + (i + 0.5) * NAV_C, z = NAV_Z0 + (j + 0.5) * NAV_C; if (Math.abs(x) > 16.75 || Math.abs(z) > 10.75) tight[j * NAV_W + i] = 1; }
    navTight[fi] = tight;
  });
}
/* 戶外：外觀檔給的可走範圍、障礙、長椅、散步點；1F 的格子地圖把基地補上，正門打通 */
let SITE = null;
function buildOutdoorNav() {
  SITE = FACADE && FACADE.site; const grid = navGrids[GF]; if (!SITE || !grid) { SITE = null; return; }
  const R = NAV_R, inR = (x, z, r, pad) => x >= r[0] - pad && x <= r[1] + pad && z >= r[2] - pad && z <= r[3] + pad;
  for (let j = 0; j < NAV_H; j++) for (let i = 0; i < NAV_W; i++) {
    const x = NAV_X0 + (i + 0.5) * NAV_C, z = NAV_Z0 + (j + 0.5) * NAV_C;
    if (Math.abs(x) < 17.3 && Math.abs(z) < 11.3) continue;   // 大樓裡照室內
    let ok = SITE.walk.some(r => inR(x, z, r, 0));
    if (ok && SITE.block.some(r => inR(x, z, r, R))) ok = false;
    if (ok && SITE.posts.some(([px, pz, pr]) => (x - px) ** 2 + (z - pz) ** 2 < (pr + R) ** 2)) ok = false;
    grid[j * NAV_W + i] = ok ? 0 : 1;
  }
  const dx = SITE.door.x;   // 正門：大廳矮牆缺口 → 玻璃門 → 門外雨棚下
  for (let z = 10.1; z <= 12.3; z += NAV_C / 2) for (let x = dx - 0.75; x <= dx + 0.75; x += NAV_C / 2) { const c = navCell({ x, z }); if (c >= 0) grid[c] = 0; }
}
const isOutside = p => Math.abs(p.x) > 17.05 || Math.abs(p.z) > 11.05;
const pickSpawn = () => { const s = pick(SITE.spawns); return P(s.x, s.z); };
// 休息時去不去外面：白天比較常去，冬天、晚上少一點
const outChance = () => ENV.night > 0.6 ? 0.05 : ENV.night > 0.3 ? 0.15 : ENV.season === '冬' ? 0.22 : 0.38;
function freeSpot(grid) {   // 找一個有空、沒人站的散步點（稍微錯開）
  for (let k = 0; k < 8; k++) {
    const s = pick(SITE.spots), q = P(s.x + rand(-0.5, 0.5), s.z + rand(-0.5, 0.5));
    if (!navFree(grid, q)) continue;
    if (dolls.some(o => o.fi === GF && !o.hidden && o.body.position.distanceTo(q) < 1.2)) continue;
    return q;
  }
  return null;
}
function outdoorDest(d, st) {
  const grid = navGrids[GF]; if (!SITE || !grid) return null;
  if (st.seat === 'chair') {   // 坐的：找一張還有空位的長椅
    const seat = SITE.seats.filter(s => !dolls.some(o => o !== d && o.seatAt === s)).sort(() => Math.random() - 0.5)[0];
    if (!seat) return null;
    d.seatAt = seat; return { fi: GF, pt: P(seat.x, seat.z), heading: seat.h, exact: true };
  }
  if (st.seat !== 'stand') return null;
  if (Math.random() < 0.3 && !dolls.some(o => o !== d && o.fi === GF && o.body.position.distanceTo(P(SITE.art.x, SITE.art.z)) < 1)) return { fi: GF, pt: P(SITE.art.x, SITE.art.z), heading: SITE.art.h };   // 看雕塑
  const q = freeSpot(grid); return q ? { fi: GF, pt: q, heading: rand(0, TAU) } : null;
}
const navCell = p => { const i = Math.floor((p.x - NAV_X0) / NAV_C), j = Math.floor((p.z - NAV_Z0) / NAV_C); return (i < 0 || j < 0 || i >= NAV_W || j >= NAV_H) ? -1 : j * NAV_W + i; };
const navPt = c => P(NAV_X0 + (c % NAV_W + 0.5) * NAV_C, NAV_Z0 + (Math.floor(c / NAV_W) + 0.5) * NAV_C);
function navFree(grid, p) { const c = navCell(p); return c >= 0 && !grid[c]; }
function nearestFree(grid, p) {   // 由近到遠一圈一圈找空地
  const ci = Math.floor((p.x - NAV_X0) / NAV_C), cj = Math.floor((p.z - NAV_Z0) / NAV_C);
  for (let r = 0; r < 25; r++) {
    let best = -1, bd = 1e9;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NAV_W || j >= NAV_H || grid[j * NAV_W + i]) continue;
      const dd = di * di + dj * dj; if (dd < bd) { bd = dd; best = j * NAV_W + i; }
    }
    if (best >= 0) return best;
  }
  return -1;
}
const navG = new Float32Array(NAV_W * NAV_H), navFrom = new Int32Array(NAV_W * NAV_H), navSeen = new Uint32Array(NAV_W * NAV_H); let navStamp = 0;
function astar(grid, s, e) {
  if (s === e) return [s];
  navStamp++; const heap = [], ei = e % NAV_W, ej = Math.floor(e / NAV_W);
  const h = c => { const dx = Math.abs(c % NAV_W - ei), dz = Math.abs(Math.floor(c / NAV_W) - ej); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  const push = (c, f) => { heap.push([f, c]); let k = heap.length - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
  navSeen[s] = navStamp; navG[s] = 0; navFrom[s] = -1; push(s, h(s));
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let guard = 0;
  while (heap.length && guard++ < 60000) {
    const c = pop(); if (c === e) { const out = []; for (let k = e; k !== -1; k = navFrom[k]) out.push(k); return out.reverse(); }
    const ci = c % NAV_W, cj = Math.floor(c / NAV_W);
    for (const [di, dj, w] of N8) {
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NAV_W || j >= NAV_H) continue;
      const n = j * NAV_W + i; if (grid[n]) continue;
      if (di && dj && (grid[cj * NAV_W + i] || grid[j * NAV_W + ci])) continue;   // 斜走不切牆角
      const g2 = navG[c] + w;
      if (navSeen[n] === navStamp && navG[n] <= g2) continue;
      navSeen[n] = navStamp; navG[n] = g2; navFrom[n] = c; push(n, g2 + h(n));
    }
  }
  return null;
}
function reachNear(grid, s, b) {   // 終點被傢俱圍住走不到：改走到「走得到、又離終點最近」的地方
  navStamp++; const q = [s]; navSeen[s] = navStamp; navFrom[s] = -1; let best = s, bd = 1e9;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], p = navPt(c), dd = (p.x - b.x) ** 2 + (p.z - b.z) ** 2; if (dd < bd) { bd = dd; best = c; }
    const ci = c % NAV_W, cj = Math.floor(c / NAV_W);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= NAV_W || j >= NAV_H) continue; const n = j * NAV_W + i; if (grid[n] || navSeen[n] === navStamp) continue; navSeen[n] = navStamp; navFrom[n] = c; q.push(n); }
  }
  const out = []; for (let k = best; k !== -1; k = navFrom[k]) out.push(k); return out.reverse();
}
function navLOS(grid, a, b) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / (NAV_C * 0.5)));
  for (let k = 0; k <= n; k++) { const t = k / n; const c = navCell({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }); if (c < 0 || grid[c]) return false; }
  return true;
}
function routePts(fi, a, b) {
  const grid = navGrids[fi]; if (!grid) return routeRooms(fi, a, b);
  if (navFree(grid, a) && navFree(grid, b) && navLOS(grid, a, b)) return [b];
  const sa = nearestFree(grid, a), sb = nearestFree(grid, b); if (sa < 0 || sb < 0) return routeRooms(fi, a, b);
  let cells = astar(grid, sa, sb), tightUsed = false;
  if (!cells) { const tg = navTight[fi]; if (tg) { const ta = nearestFree(tg, a), tb = nearestFree(tg, b); const tc = ta >= 0 && tb >= 0 ? astar(tg, ta, tb) : null; if (tc) { const tl = [P(a.x, a.z), ...tc.map(navPt), P(b.x, b.z)].filter((q, k, arr) => k === 0 || Math.hypot(q.x - arr[k - 1].x, q.z - arr[k - 1].z) > 0.05); tl.shift(); tl.tight = true; return tl; } } }
  if (!cells) cells = reachNear(grid, sa, b); if (!cells) return routeRooms(fi, a, b);
  // 拉直：a → 第一個空地 → …（看得到就跳過）… → 最後一個空地 → b
  const list = [P(a.x, a.z), ...cells.map(navPt), P(b.x, b.z)], last = list.length - 1, out = [];
  let i = 0;
  while (i < last) {
    let j = i + 1;
    if (i > 0 || navFree(grid, a)) for (let k = last - (navFree(grid, b) ? 0 : 1); k > j; k--) if (navLOS(grid, list[i], list[k])) { j = k; break; }
    out.push(list[j]); i = j;
  }
  return out;
}
function destFor(d, st) {
  const h = d.home, sp = h.station.position;
  if (st.seat === 'walk' || st.seat === 'away') return { fi: GF, pt: SITE ? pickSpawn() : DOORPT.clone(), hide: true };   // 走出正門，到斑馬線對面或人行道盡頭才消失
  if (st.seat === 'chair' && SITE && STATE_PLACE[st.k] === 'pantry' && Math.random() < outChance() * 0.7) { const o = outdoorDest(d, st); if (o) return o; }   // 點心便當偶爾拿到外面長椅吃
  if (st.seat === 'chair') return { fi: h.fi, pt: sp.clone(), heading: 0, sit: true };
  if (st.seat === 'floor' || st.seat === 'ghost') {   // 已經在房間裡就原地蹲；在走廊或電梯口就先走回自己座位旁
    const p = d.body.position;
    if (!d.hidden && !d.riding && roomAt(d.fi, p.x, p.z)) return { stay: true };
    return { fi: h.fi, pt: P(sp.x + 0.9, sp.z + 0.35), heading: rand(-0.6, 0.6) };
  }
  const pl = STATE_PLACE[st.k];
  if (window.OFFICE_REALISM && OFFICE_REALISM.errand) { const ex = OFFICE_REALISM.errand(d, st, pl); if (ex) return ex; }   // 每日寫實升級：去 B1 收包裹、拿備品，去 B2 巡機房
  if (SAND && (pl === 'pantry' || st.k === 'stretch') && st.seat !== 'chair' && Math.random() < 0.22) {   // 休息時去大廳看沙盤上的小火車
    const v = pick(SAND.viewSpots), p = P(SAND_AT.x + v[0], SAND_AT.z + v[1] * 0.92);
    if (!navGrids[SAND.fi] || navFree(navGrids[SAND.fi], p)) return { fi: SAND.fi, pt: p, heading: v[2] };
  }
  if (SITE && (pl === 'pantry' || st.k === 'stretch') && st.k !== 'chairs-bed' && Math.random() < outChance()) { const o = outdoorDest(d, st); if (o) return o; }   // 休息時走到戶外：長椅、花園、雕塑
  if (pl === 'pantry') { const f = findRoom('pantry'), r = f.room; if (st.k === 'chairs-bed') return { fi: f.fi, pt: P(r.x0 + 2.1, r.inZ - r.sgn * 0.2), heading: Math.PI / 2 }; return { fi: f.fi, pt: P(rand(r.x0 + 3, r.x1 - 1.8), r.cz + r.sgn * rand(-0.2, 1.2)), heading: rand(0, TAU) }; }
  if (pl === 'garden') { const f = findRoom('garden'), r = f.room; return { fi: f.fi, pt: P(r.cx + 5.0, r.cz + 0.2), heading: 0 }; }
  if (pl === 'meet') { const f = findRoom('meet'), r = f.room; return { fi: f.fi, pt: P(r.cx + rand(-2, 2), r.cz + (Math.random() < 0.5 ? -2.4 : 2.4)), heading: 0 }; }
  if (pl === 'bossdoor') { const f = findRoom('boss'), r = f.room; return { fi: f.fi, pt: P(r.cx, -0.6), heading: Math.PI }; }
  if (pl === 'queue') return { fi: GF, pt: P(EXL - 1.2 - rand(0, 2.2), rand(-0.5, 0.5)), heading: Math.PI / 2 };
  return { fi: h.fi, pt: P(sp.x + 0.78, sp.z + 0.05), heading: 0 };
}
function makePlan(d, dest) {
  if (dest.stay) {   // 原地換狀態；但人在戶外的長椅或障礙裡又要站起來：先往前站到最近的空地
    const g = navGrids[d.fi], p = d.body.position;
    if (SITE && d.fi === GF && !d.seatAt && g && isOutside(p) && !navFree(g, p)) { const c = nearestFree(g, p); if (c >= 0) return [{ t: 'walk', pts: [navPt(c)], fi: GF }, { t: 'arrive', dest: { heading: d.heading } }]; }
    return [{ t: 'arrive', dest }];
  }
  const steps = []; let fi = d.fi, cur = P(d.body.position.x, d.body.position.z);
  const cm = window.OFFICE_REALISM && OFFICE_REALISM.commute ? OFFICE_REALISM.commute(d, d.hidden && !dest.hide ? 'in' : dest.hide && !d.hidden ? 'out' : null) : null;   // 開車上下班：停 B1
  if (cm && cm.dir === 'in') { steps.push({ t: 'hook', fn: cm.drive, instant: cm.done }); placeOnFloor(d, cm.fi, cm.door); fi = cm.fi; cur = P(cm.door.x, cm.door.z); }
  if (cm && cm.dir === 'out') dest = Object.assign({}, dest, { fi: cm.fi, pt: P(cm.door.x, cm.door.z) });
  if (d.hidden && cm && cm.dir === 'in') steps.push({ t: 'show' });
  else if (d.hidden) { steps.push({ t: 'show' }); if (SITE && !dest.hide) { const s = pickSpawn(); placeOnFloor(d, GF, s); fi = GF; cur = s.clone(); } }   // 上班從人行道或斑馬線走進來
  const walk = (f, a, b) => { if (a.distanceTo(b) < 0.15) return; { const pts = routePts(f, a, b); steps.push({ t: 'walk', pts, fi: f, tight: !!pts.tight }); } };
  // 目的地落在桌子、沙發、圓桌裡（坐自己椅子除外）：改站到旁邊最近的空地，不要站進傢俱
  if (dest.pt && !dest.sit && !dest.hide && !dest.exact && navGrids[dest.fi] && !navFree(navGrids[dest.fi], dest.pt)) { const c = nearestFree(navGrids[dest.fi], dest.pt); if (c >= 0) { const q = navPt(c); dest.pt = P(q.x, q.z); } }
  if (fi !== dest.fi) { walk(fi, cur, ELEV); steps.push({ t: 'ride', fi: dest.fi }); fi = dest.fi; cur = ELEV.clone(); }
  walk(fi, cur, dest.pt);
  if (dest.exact && steps.length && steps[steps.length - 1].t === 'walk') steps[steps.length - 1].exact = true;
  if (dest.hide) steps.push({ t: 'hide' });
  if (cm && cm.dir === 'out') steps.push({ t: 'hook', fn: cm.drive, instant: cm.done });
  steps.push({ t: 'arrive', dest });
  return steps;
}
function placeOnFloor(d, fi, p) { floorGroups[fi].add(d.body); d.fi = fi; d.body.position.set(p.x, 0.08, p.z); }
function speedFor(st) { return RUN_FACES.includes(st.face) ? 5.4 : SLOW_FACES.includes(st.face) ? 1.3 : 2.4; }
function sayDur(s) { return T.MathUtils.clamp(2.3 + (s ? s.length : 0) * 0.14, 2.5, 5.5); }
function finishArrive(d, s) {
  d.arrived = true; d.moving = false;
  const dest = s.dest || {}; d.exactSpot = dest.exact && dest.pt ? { x: dest.pt.x, z: dest.pt.z } : null; if (!dest.sit && !dest.exact) settleSpot(d, true); if (dest.heading != null) { d.heading = dest.heading; d.body.rotation.y = d.heading; }
  if (dest.sit) { d.body.position.set(d.home.station.position.x, 0.08, d.home.station.position.z); }
  if (SITE && d.fi === GF && !d.hidden && isOutside(d.body.position)) d.nextThink = Math.max(d.nextThink, now() + rand(30, 60));   // 走那麼遠出來，多待一下再回去
  d.sayUntil = d.say.dataset.empty ? 0 : now() + sayDur(d.say.textContent);
  if (d.onArrive) { const f = d.onArrive; d.onArrive = null; f(); }
}
/* ===================== 電梯排隊（借自餘裕之境的電梯模擬器）=====================
 * 三部車 L1～L3，每部最多 8 人。按了電梯的人在電梯口排隊，車來了才進去；尖峰時看得到人龍。
 * 派車：空車去最近、還沒有車要去的叫車樓層；車上有人就先送最近的目的樓層，順路停靠能載的人。
 */
const LIFT = { cars: [0, 1, 2].map(i => ({ id: 'L' + (i + 1), f: GF, target: null, door: 0, riders: [] })), queue: [], speed: 1 / 0.9, cap: 8, doorT: 1.4, maxWait: 0 };
function liftCall(d, from, to) { const q = { d, from, to, state: 'wait', t0: now() }; LIFT.queue.push(q); return q; }
function liftCancel(d) { const q = d.lift; if (!q) return; if (q.state === 'in') LIFT.cars.forEach(c => { c.riders = c.riders.filter(x => x !== q); }); LIFT.queue = LIFT.queue.filter(x => x !== q); d.lift = null; d.riding = false; }
function liftStep(dt) {
  // 改變主意的人（計畫已經不是搭電梯）退出排隊
  LIFT.queue = LIFT.queue.filter(q => { if (q.state !== 'wait') return q.state === 'in'; const ok = q.d.lift === q && q.d.plan[0] && q.d.plan[0].t === 'ride'; if (!ok && q.d.lift === q) q.d.lift = null; return ok; });
  const waiting = LIFT.queue.filter(q => q.state === 'wait');
  LIFT.maxWait = waiting.reduce((m, q) => Math.max(m, now() - q.t0), 0);
  for (const c of LIFT.cars) {
    if (c.door > 0) { c.door -= dt; continue; }
    if (c.target == null) {
      if (c.riders.length) c.target = c.riders.reduce((b, q) => Math.abs(q.to - c.f) < Math.abs(b - c.f) ? q.to : b, c.riders[0].to);
      else { const taken = new Set(LIFT.cars.filter(o => o !== c && o.target != null).map(o => o.target)); const w = waiting.filter(q => !taken.has(q.from)).sort((a, b) => Math.abs(a.from - c.f) - Math.abs(b.from - c.f))[0]; if (w) c.target = w.from; }
      if (c.target == null) continue;
    }
    const dir = Math.sign(c.target - c.f), stepF = LIFT.speed * dt;
    // 經過的樓層有人要上（同方向、還有位子）就順路停
    const nextFloor = dir > 0 ? Math.floor(c.f + 1e-6) + 1 : Math.ceil(c.f - 1e-6) - 1;
    if (dir !== 0 && Math.abs(nextFloor - c.f) <= stepF && nextFloor !== c.target && c.riders.length < LIFT.cap && waiting.some(q => q.from === nextFloor && Math.sign(q.to - q.from) === dir)) { c.f = nextFloor; liftStop(c); continue; }
    if (Math.abs(c.target - c.f) <= stepF) { c.f = c.target; c.target = null; liftStop(c); } else c.f += dir * stepF;
  }
}
function liftStop(c) {
  const fl = Math.round(c.f); let moved = false;
  c.riders = c.riders.filter(q => { if (q.to === fl) { q.state = 'out'; moved = true; return false; } return true; });
  for (const q of LIFT.queue) if (q.state === 'wait' && q.from === fl && c.riders.length < LIFT.cap) { q.state = 'in'; c.riders.push(q); moved = true; }
  LIFT.queue = LIFT.queue.filter(q => q.state !== 'out');
  if (moved) c.door = LIFT.doorT;
}
let liftFeedT = 0;
function liftFeed() {   // 排隊太久就在動態報一下
  const w = LIFT.queue.filter(q => q.state === 'wait'); if (w.length < 5 || now() - liftFeedT < 40) return; liftFeedT = now();
  const byF = {}; w.forEach(q => (byF[q.from] = (byF[q.from] || 0) + 1)); const [fi, n] = Object.entries(byF).sort((a, b) => b[1] - a[1])[0];
  feed(`【電梯】${FLOORS[+fi].tag} 有 ${n} 人在排隊，最久等了 ${Math.round(LIFT.maxWait)} 秒`, w.find(q => q.from === +fi).d);
}
/* ---------- 2026-12-08 防穿模：走位保險（格子地圖規劃之外的第二道防線）----------
 * 1) 走路時下一步若踩進不可走格（不是自己座位附近）：先試著貼牆滑動，不行就從最近的空地重新找路
 * 2) 走到了、或原地換狀態後：腳下是傢俱就挪到最近空地；跟別人疊在一起（< 0.5 m）就錯開到旁邊的空地
 */
const BODY_GAP = 0.6;
const nearOwnSeat = (d, p) => d.home.fi === d.fi && Math.hypot(p.x - d.home.station.position.x, p.z - d.home.station.position.z) < 2.2;
function crowdedAt(d, x, z, gap = BODY_GAP) { return dolls.some(o => o !== d && o.fi === d.fi && !o.hidden && !o.riding && Math.hypot(o.body.position.x - x, o.body.position.z - z) < gap); }
function settleSpot(d, mayOverlapSeat) {   // 站定後：不站在傢俱裡、不疊在別人身上
  const g = navGrids[d.fi]; if (!g) return;
  const p = d.body.position;
  if (SITE && d.fi === GF && isOutside(p)) return;   // 戶外由外觀檔的可走範圍管
  const bad = (x, z) => (!navFree(g, { x, z }) && !(mayOverlapSeat && nearOwnSeat(d, { x, z }))) || crowdedAt(d, x, z);
  if (!bad(p.x, p.z)) return;
  let best = null, bd = 1e9;
  for (let r = 0.2; r <= 2.6 && !best; r += 0.2) for (let k = 0; k < 24; k++) {
    const a = k / 24 * TAU, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
    if (bad(x, z)) continue;
    const dd = r + Math.abs(Math.sin(a * 2)) * 0.01; if (dd < bd) { bd = dd; best = { x, z }; }
  }
  if (best) { p.x = best.x; p.z = best.z; }
}
function stepNav(d, dt) {
  const s = d.plan[0]; if (!s) { d.moving = false; return; }
  switch (s.t) {
    case 'show': d.hidden = false; d.root.visible = true; d.plan.shift(); feed(`${d.role.name}到公司了`, d); break;
    case 'hide': d.hidden = true; d.root.visible = false; d.homeAt = now(); d.moving = false; d.plan.shift(); feed(`${d.role.name}離開大樓`, null); break;
    case 'ride': {   // 按電梯、排隊、等車來、進電梯、到樓層出來（電梯模擬見 LIFT）
      d.moving = false;
      if (!d.lift || d.lift.to !== s.fi) { if (d.lift) liftCancel(d); d.lift = liftCall(d, d.fi, s.fi); }
      const q = d.lift;
      if (q.state === 'wait') { const k = LIFT.queue.filter(x => x.from === q.from && x.state === 'wait').indexOf(q); const tz = ELEV.z + 0.9 + Math.max(0, k) * 0.75; d.body.position.x += (ELEV.x - d.body.position.x) * Math.min(1, dt * 4); d.body.position.z += (tz - d.body.position.z) * Math.min(1, dt * 4); d.heading = Math.PI; d.body.rotation.y = Math.PI; }
      else if (q.state === 'in') { d.riding = true; d.root.visible = false; }
      else if (q.state === 'out') { d.lift = null; d.riding = false; placeOnFloor(d, s.fi, ELEV); d.heading = 0; d.body.rotation.y = 0; d.root.visible = true; d.plan.shift(); }
      break; }
    case 'walk': {
      const p = d.body.position, tg = s.pts[0], dx = tg.x - p.x, dz = tg.z - p.z, dist = Math.hypot(dx, dz);
      let yieldK = 1;   // 前面有人擋路（走道只容一人）：跟在後面慢走，不貼上去；迎面的由 phase 較大的先讓；等太久就不讓了
      if (dist > 1e-4 && (d.yieldT || 0) < 3) for (const o of dolls) { if (o === d || o.fi !== d.fi || o.hidden || o.riding) continue; const ex = o.body.position.x - p.x, ez = o.body.position.z - p.z, ah = (ex * dx + ez * dz) / dist; if (ah <= 0 || ah > 0.62 || Math.abs(ex * dz - ez * dx) / dist > 0.32) continue; if (o.moving ? true : d.phase > o.phase) { yieldK = Math.min(yieldK, Math.max(0.15, (ah - 0.38) / 0.24)); } }
      d.yieldT = yieldK < 1 ? (d.yieldT || 0) + dt : Math.max(0, (d.yieldT || 0) - dt * 0.5);
      const step = d.speed * dt * yieldK;
      if (dist <= step) { p.x = tg.x; p.z = tg.z; s.pts.shift(); if (!s.pts.length) d.plan.shift(); }
      else {
        const g = s.tight && navTight[d.fi] ? navTight[d.fi] : navGrids[d.fi], ox = p.x, oz = p.z; p.x += dx / dist * step; p.z += dz / dist * step;
        if (g && !navFree(g, p) && navFree(g, { x: ox, z: oz }) && !nearOwnSeat(d, p) && !(s.exact && s.pts.length && Math.hypot(s.pts[s.pts.length - 1].x - p.x, s.pts[s.pts.length - 1].z - p.z) < 1.4) && !(SITE && d.fi === GF && isOutside(p))) {
          // 踩進傢俱：先試貼牆滑動，再不行退回原地、從這裡重新找路
          p.x = ox + dx / dist * step; p.z = oz;
          if (!navFree(g, p)) { p.x = ox; p.z = oz + dz / dist * step; }
          if (!navFree(g, p)) { p.x = ox; p.z = oz; s.retry = (s.retry || 0) + 1; const goal = s.pts[s.pts.length - 1]; if (s.retry > 4) { p.x = goal.x; p.z = goal.z; s.pts = []; d.plan.shift(); } else { s.pts = routePts(d.fi, P(ox, oz), goal); s.tight = !!s.pts.tight; } }
        }
        { // 迎面走來的人互相錯開（真人會側身讓路）：靠得太近就往側邊閃，閃到傢俱裡就不閃
          const g2 = navGrids[d.fi], lx = -dz / dist, lz = dx / dist;
          for (const o of dolls) { if (o === d || o.fi !== d.fi || o.hidden || o.riding) continue; const ex = p.x - o.body.position.x, ez = p.z - o.body.position.z, dd = Math.hypot(ex, ez);
            if (dd >= BODY_GAP) continue;
            const side = Math.sign(ex * lx + ez * lz) || (d.phase > o.phase ? 1 : -1), amt = (BODY_GAP - dd) * 0.9;
            const cand = [[lx * side, lz * side], [-lx * side, -lz * side], [dd > 1e-4 ? ex / dd : 0, dd > 1e-4 ? ez / dd : 0]];
            for (const [ux, uz] of cand) { const nx = p.x + ux * amt, nz = p.z + uz * amt; if (!g2 || navFree(g2, { x: nx, z: nz }) || (SITE && d.fi === GF && isOutside({ x: nx, z: nz }))) { p.x = nx; p.z = nz; break; } } }
        }
        { // 最後一道保險：走著走著被擠進傢俱（讓路、擁擠、座位出口）就立刻推回最近的空地，不會停在模型裡
          const gz = navGrids[d.fi]; if (gz && !s.tight && !navFree(gz, p) && !nearOwnSeat(d, p) && !(s.exact && s.pts.length && Math.hypot(s.pts[s.pts.length - 1].x - p.x, s.pts[s.pts.length - 1].z - p.z) < 1.4) && !(SITE && d.fi === GF && isOutside(p)) && Math.abs(p.x) < 16.9 && Math.abs(p.z) < 10.9) settleSpot(d, false);
        }
        const want = Math.atan2(dx, dz); let df = want - d.heading; df = Math.atan2(Math.sin(df), Math.cos(df)); d.heading += df * Math.min(1, dt * 10); d.body.rotation.y = d.heading;
      }
      d.moving = true; d.arrived = false; break; }
    case 'arrive': finishArrive(d, s); d.plan.shift(); break;
    case 'hook': d.moving = false; if (s.fn(d, dt)) { d.plan.shift(); stepNav(d, 0); } break;   // 外掛步驟（例如等車開進車位），做完回傳 true
  }
}
function instantRun(d) {
  if (d.lift) liftCancel(d);
  while (d.plan.length) {
    const s = d.plan.shift();
    if (s.t === 'show') { d.hidden = false; d.root.visible = true; }
    else if (s.t === 'hide') { d.hidden = true; d.root.visible = false; d.homeAt = now(); }
    else if (s.t === 'ride') placeOnFloor(d, s.fi, ELEV);
    else if (s.t === 'walk') { const e = s.pts[s.pts.length - 1]; if (d.fi !== s.fi) placeOnFloor(d, s.fi, e); d.body.position.set(e.x, 0.08, e.z); }
    else if (s.t === 'arrive') finishArrive(d, s);
    else if (s.t === 'hook' && s.instant) s.instant(d);
  }
  d.moving = false;
}
let autonomy = true;
function idleSeparate(d) {   // 站著不動的人如果被別人疊到：沒坐自己位子的那位側身讓開
  if (d.hidden || d.riding || d.plan.length || d.moving || d.fi == null) return;
  if (d.state && d.state.seat === 'chair' && nearOwnSeat(d, d.body.position)) return;
  if (crowdedAt(d, d.body.position.x, d.body.position.z, 0.45)) settleSpot(d, true);
}
function think(d, tn) {
  idleSeparate(d);
  if (!autonomy || d.event) return;
  if (d.hidden) { if (!d.liveAbsent && !d.plan.some(s => s.t === 'hook') && tn - d.homeAt > 24 && (live || onDuty(d))) setState(d, (live && randomStateFor(d, d.liveBase)) || (ENV.period === '清晨' ? 'coffee-first' : 'focus')); return; }  // 隔天（或上班時間到了）再來
  if (d.plan.length || tn < d.nextThink) return;
  if (live) { if (!d.liveAbsent) { const k = randomStateFor(d, d.liveBase); if (k) setState(d, k); } else d.nextThink = tn + 20; return; }
  if (!onDuty(d)) { setState(d, 'off-work'); return; }   // 下班時間到了
  setState(d, Math.random() < 0.04 ? pick(['go-home', 'box']) : randomStateFor(d));
}

/* ===================== 鏡頭：自由旋轉、縮放、平移；整棟／單層 ===================== */
const DEBUG = /[?&]debug\b/.test(location.search);
document.body.classList.toggle('debug', DEBUG);
const controls = { target: new T.Vector3(0, 20, 0.5), az: Math.PI / 4, pol: 0.95, dist: 220, zoom: 0.3 };
let focus = null, tween = null;
function viewFor(fi) {
  const a = innerWidth / innerHeight;
  if (fi == null) {   // 整棟：外觀比較矮胖，剖面比較高，依實際高度決定縮放
    const s = spanY(), need = ((s.hi - s.lo) * 0.82 + 17.4) / 2 * (LAYOUT.mode === 'ext' ? 1.45 : 1.32), hh = Math.max(need, 30 / Math.min(1, a * (a < 0.7 ? 0.9 : 0.75)));   // 直式手機：基地兩側稍微裁掉，大樓放大一點，不要上半畫面空空的
    return { target: new T.Vector3(LAYOUT.mode === 'ext' ? 3 : 0, midY() + (LAYOUT.mode === 'ext' ? 3 : 2), 0.5), zoom: 9.5 / hh };
  }
  const hh = Math.max(13, (a < 0.8 ? 14 : 21) / a);  // 直式手機稍微裁邊，人才看得清楚
  return { target: new T.Vector3(0, floorY(fi) + 1, 0.5), zoom: 9.5 / hh };
}
function goTo(to, dur = 0.75) {
  const cur = tween ? tween.to : controls;   // 轉到一半又按別的鍵：接著原本要去的方向
  to = { target: to.target || cur.target, az: to.az ?? cur.az, pol: to.pol ?? cur.pol, zoom: to.zoom ?? cur.zoom };
  tween = { t: 0, dur, from: { target: controls.target.clone(), az: controls.az, pol: controls.pol, zoom: controls.zoom },
    to: { target: (to.target || controls.target).clone(), az: to.az ?? controls.az, pol: to.pol ?? controls.pol, zoom: to.zoom ?? controls.zoom } };
}
function stepTween(dt) {
  if (!tween) return; tween.t += dt;
  const k = Math.min(1, tween.t / tween.dur), e = k * k * (3 - 2 * k), f = tween.from, to = tween.to;
  controls.target.lerpVectors(f.target, to.target, e); controls.az = f.az + (to.az - f.az) * e; controls.pol = f.pol + (to.pol - f.pol) * e;
  controls.zoom = f.zoom * Math.pow(to.zoom / f.zoom, e);
  if (k >= 1) tween = null;
}
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function resetView() { goTo({ ...viewFor(focus), az: controls.az + wrapA(Math.PI / 4 - controls.az), pol: 0.95 }); }
function rotateBy(a) { const base = tween ? tween.to.az : controls.az; goTo({ az: base + a }, 0.6); }
function updateCamera() {
  if (window.OPENWORLD && OPENWORLD.active) { OPENWORLD.cam(camera); return; }   // 開放世界：第三人稱跟拍鏡頭
  const { az, pol, target } = controls;
  const hh = 9.5 / controls.zoom, dist = hh / CAM_TAN;   // 透視：離目標多遠，畫面半高剛好是 hh
  controls.dist = dist;
  camera.position.set(target.x + dist * Math.sin(pol) * Math.sin(az), target.y + dist * Math.cos(pol), target.z + dist * Math.sin(pol) * Math.cos(az));
  camera.lookAt(target);
  camera.aspect = innerWidth / innerHeight; camera.near = Math.max(0.5, dist * 0.04); camera.far = dist + 420; camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight); updateCamera(); }
addEventListener('resize', resize);
const pointers = new Map(); let drag = null, pinch0 = 0, moved = 0;
const el = renderer.domElement;
el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; tween = null; drag = { pan: e.button === 2 || e.shiftKey || e.button === 1 }; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
el.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) { hover(e); return; }
  const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) controls.zoom = T.MathUtils.clamp(controls.zoom * dd / pinch0, 0.12, 6); pinch0 = dd; moved += 10; return; }
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y; moved += Math.abs(dx) + Math.abs(dy);
  if (drag && drag.pan) {
    const s = 2 * 9.5 / controls.zoom / innerHeight;
    const right = new T.Vector3(Math.cos(controls.az), 0, -Math.sin(controls.az)), fwd = new T.Vector3(-Math.sin(controls.az), 0, -Math.cos(controls.az));
    controls.target.addScaledVector(right, -dx * s).addScaledVector(fwd, dy * s / Math.max(0.3, Math.cos(controls.pol)) * 0.6);
    controls.target.x = T.MathUtils.clamp(controls.target.x, -28, 28); controls.target.z = T.MathUtils.clamp(controls.target.z, -24, 24);
  } else {
    controls.az -= dx * 0.006;                                            // 不設限：可以一直轉
    controls.pol = T.MathUtils.clamp(controls.pol - dy * 0.005, 0.12, 1.45);
  }
});
const endPtr = e => { const wasClick = pointers.size === 1 && moved < 6; pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0; if (wasClick) clickPick(e); drag = null; };
el.addEventListener('pointerup', endPtr); el.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; });
el.addEventListener('wheel', e => { e.preventDefault(); tween = null; controls.zoom = T.MathUtils.clamp(controls.zoom * Math.exp(-e.deltaY * 0.0012), 0.12, 6); }, { passive: false });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (window.OPENWORLD && OPENWORLD.active) return; if (e.key === 'q' || e.key === 'Q') rotateBy(Math.PI / 2); if (e.key === 'e' || e.key === 'E') rotateBy(-Math.PI / 2); if (e.key === 'Escape') { select(null); setFocus(null); } });
const ray = new T.Raycaster(), ndc = new T.Vector2();
function deepVisible(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pickAt(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hits = ray.intersectObjects(office.children, true); const h = hits.find(h => h.object.userData.doll && deepVisible(h.object)); return h ? h.object.userData.doll : null; }
function hover(e) { const d = pickAt(e); el.style.cursor = d || sandHit(e) ? 'pointer' : 'grab'; }
function sandHit(e) { if (!SAND || !deepVisible(SAND.group)) return false; ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(SAND.group, true).length > 0; }
function clickPick(e) { const d = pickAt(e); if (!d && sandHit(e)) { openSand(); return; } if (!d) showUI(); select(d); }
/* 點沙盤：鏡頭靠過去、模型車加速跑一段，下面浮出一張小卡（真正的夜航現在在哪、搭上夜航），幾秒後自己收 */
let sandCardT = 0;
function openSand() {
  if (focus !== SAND.fi) setFocus(SAND.fi);
  const w = SAND.group.getWorldPosition(new T.Vector3());
  goTo({ target: new T.Vector3(w.x, floorY(SAND.fi) + 0.95, w.z + 0.35), zoom: 4.2, pol: 0.86 }, 1.1);
  SAND.rush();
  let c = document.getElementById('sandCard');
  if (!c) { c = document.createElement('div'); c.id = 'sandCard'; document.body.appendChild(c); }
  const st = SAND.status();
  c.innerHTML = `<b>夜航沙盤</b><p>${st.text}</p><a href="journey.html">搭上夜航 →</a>`;
  c.classList.add('on'); sandCardT = 10;
}
/* 掌杓人照台灣時間備餐：早餐 7–9、午餐 10:30–13、點心 15–16、晚餐 16:30–19、宵夜 21–22 開火；11:45、17:45 喊開飯 */
const MEALS = [[7, 9, '早餐'], [10.5, 13, '午餐'], [15, 16, '點心'], [16.5, 19, '晚餐'], [21, 22, '宵夜']];
let chefCall = '';
function chefTick(t, dt) {
  const d = dolls.find(x => x.cook); if (!d) return;
  const h = taipei().h, meal = MEALS.find(([a, b]) => h >= a && h < b);
  const k = d.cook, atHome = !d.hidden && !d.moving && d.body.position.distanceTo(d.station.position) < 0.6;
  k.on += ((meal && atHome ? 1 : 0) - k.on) * Math.min(1, dt * 2);
  k.flame.emissiveIntensity = k.on * (1.6 + Math.sin(t * 17) * 0.3); k.flames.forEach((f, i) => { f.visible = k.on > 0.05; f.scale.y = 0.7 + k.on * (0.6 + Math.sin(t * 13 + i) * 0.25); });
  k.lid.position.y = 0.94 + (k.on > 0.5 ? Math.max(0, Math.sin(t * 9)) * 0.025 : 0); k.lid.rotation.z = k.on > 0.5 ? Math.sin(t * 7) * 0.05 : 0;
  k.steam.forEach(s => { const u = (t * 0.35 + s.userData.ph) % 1; s.position.set(-0.38 + Math.sin(u * 6 + s.userData.ph * 9) * 0.06, 1.0 + u * 0.8, 0.02); s.scale.setScalar(0.6 + u * 1.6); s.material.opacity = k.on * 0.5 * Math.sin(u * Math.PI); s.visible = k.on > 0.05; });
  const key = meal && (Math.abs(h - 11.75) < 0.02 || Math.abs(h - 17.75) < 0.02) ? Math.round(h) + '' : '';
  if (key && key !== chefCall && atHome) { chefCall = key; speak(d, pick(['開飯！吃了再說。', '湯好了，碗自己拿。', '今天的菜三十五分鐘，趁熱。'])); }
}
function sandCardTick(dt) { if (sandCardT > 0 && (sandCardT -= dt) <= 0) { const c = document.getElementById('sandCard'); if (c) c.classList.remove('on'); } }

/* 只看某一層：其他樓層藏起來，光影也跟著那一層 */
function setFocus(fi, room) {
  if (window.OPENWORLD && OPENWORLD.active && OPENWORLD.onFocus(fi)) return;   // 開放世界：按樓層＝搭電梯過去，按全棟＝回鳥瞰
  focus = fi;
  refreshVis();
  const v = viewFor(fi);
  if (room) { v.target.set(room.cx, floorY(fi) + 1, room.cz); v.zoom *= 1.8; }
  goTo(v);
  const ty = fi == null ? midY() : floorY(fi), b = fi == null ? (LAYOUT.mode === 'ext' ? 48 : 70) : 24;
  key.target.position.set(0, ty, 0); key.position.copy(key.target.position).add(sunOff);
  Object.assign(key.shadow.camera, { left: -b, right: b, top: b, bottom: -b, near: 1, far: 220 }); key.shadow.camera.updateProjectionMatrix();
  floorBtns.forEach((b2, i) => b2.classList.toggle('on', i === fi)); btnAll.classList.toggle('on', fi == null);
  if (selected && fi != null && selected.fi !== fi) select(null);
}
function buildFacade() {
  if (!window.OFFICE_FACADE) return;
  try {
    FACADE = OFFICE_FACADE.build({ THREE: T, W: BW, D: BD, renderer, name: '餘裕之境', lite: GFX.lite });   // 照 BD01 外觀建模圖程式建模
    office.add(FACADE.group);
    if (siteG) siteG.children.slice().forEach(o => { if (!o.userData.keep) siteG.remove(o); });   // 外牆檔自己有地面、樹和馬路，舊的拿掉
    if (oldDoor && oldDoor.parent) oldDoor.parent.remove(oldDoor);
  } catch (e) { console.error('外牆載入失敗', e); FACADE = null; }
}
/* 外觀／剖面：外觀時外牆蓋上、地下室藏在地面下；剖面時拆掉外牆、各層拉開
 * 外牆窗是不透明的暖光室內圖，所以外觀時只留 1F（娃娃會走到戶外），其他樓層不畫，省下大半效能 */
let FACADE = null, siteG = null, layoutMoving = 0;
function refreshVis() {
  const ext = LAYOUT.mode === 'ext' && focus == null;
  floorGroups.forEach((g, i) => (g.visible = focus == null ? (LAYOUT.mode === 'cut' || (FACADE ? i === GF : i >= GF)) : i === focus));
  FLOORS.forEach(f => { if (f.pillars) f.pillars.visible = focus == null && LAYOUT.mode === 'cut'; });
  if (FACADE) { FACADE.building.visible = ext; FACADE.env.visible = ext || focus === GF; }
  if (siteG) siteG.visible = focus == null ? LAYOUT.mode === 'ext' : focus === GF;
  if (btnMode) btnMode.textContent = LAYOUT.mode === 'ext' ? '剖面' : '外觀';
  if (window.OPENWORLD && OPENWORLD.active) OPENWORLD.vis(FACADE, siteG, floorGroups);   // 開放世界：人在室內看那層＋窗外基地，人在戶外看完整外觀
  // 手機 lite：人在室內時，窗外樹叢不進陰影圖（陰影那一趟少畫二十多萬個三角形）；走到戶外再恢復
  if (GFX.lite && FACADE && FACADE.env) { const inside = !FACADE.building.visible; FACADE.env.traverse(o => { if (!o.isMesh) return; if (o.userData.cast0 == null) o.userData.cast0 = o.castShadow; o.castShadow = o.userData.cast0 && !inside; }); renderer.shadowMap.needsUpdate = true; }
}
function setLayout(mode) {
  if (mode === LAYOUT.mode) return;
  LAYOUT.mode = mode; layoutMoving = 1.2; refreshVis();
  if (focus == null) setFocus(null);
}
function stepLayout(dt) {
  if (layoutMoving <= 0) return; layoutMoving -= dt;
  const k = Math.min(1, dt * 4.5);
  floorGroups.forEach((g, i) => { const ty = floorY(i); g.position.y += (ty - g.position.y) * k; if (layoutMoving <= 0) g.position.y = ty; });
  renderer.shadowMap.needsUpdate = true;
}
const floorsEl = document.getElementById('floors');
const btnAll = document.createElement('button'); btnAll.className = 'fl all on'; btnAll.textContent = '全棟'; btnAll.onclick = () => setFocus(null);
const floorBtns = FLOORS.map((f, i) => { const b = document.createElement('button'); b.className = 'fl'; b.title = `${f.name}：${f.note}`; b.textContent = f.tag; b.onclick = () => setFocus(focus === i ? null : i); return b; });
const btnMode = document.createElement('button'); btnMode.className = 'fl all mode'; btnMode.title = '外觀：看整棟大樓；剖面：各層拉開看裡面';
btnMode.onclick = () => { if (focus != null) setFocus(null); setLayout(LAYOUT.mode === 'ext' ? 'cut' : 'ext'); };
floorsEl.append(btnMode, ...[...floorBtns].reverse(), btnAll);
roomLabels.forEach(l => { if (l.room) l.el.onclick = () => { setFocus(l.floor, l.room); if (window.OFFICE_REALISM && OFFICE_REALISM.pick) OFFICE_REALISM.pick(l.room, l.floor); }; });   // 每日寫實升級：點房間名

/* ===================== 台灣時間與季節：天色、日照、作息、季節景物 ===================== */
const QS = new URLSearchParams(location.search);
const WEEK = '日一二三四五六';
function taipei() {
  const z = new Date(WCLK.ms + 8 * 3600e3);   // 台灣沒有日光節約，UTC+8 直接算
  const h = z.getUTCHours() + z.getUTCMinutes() / 60 + z.getUTCSeconds() / 3600;
  let m = z.getUTCMonth() + 1;
  if (QS.has('m')) m = Math.min(12, Math.max(1, Math.round(+QS.get('m') || m)));   // 測試用：?h=19.5&m=1
  return { h, m, d: z.getUTCDate(), wd: z.getUTCDay(), hh: z.getUTCHours(), mm: String(z.getUTCMinutes()).padStart(2, '0') };
}
if (QS.has('h')) { const z = new Date(WCLK.ms + 8 * 3600e3); z.setUTCHours(0, 0, 0, 0); WCLK.ms = z.getTime() - 8 * 3600e3 + ((((+QS.get('h') || 0) % 24) + 24) % 24) * 3600e3; }
const periodOf = h => h < 5 ? '凌晨' : h < 8 ? '清晨' : h < 11 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上';
const seasonOf = m => m >= 3 && m <= 5 ? '春' : m >= 6 && m <= 8 ? '夏' : m >= 9 && m <= 11 ? '秋' : '冬';   // 中央氣象署的季節劃分
// 一天的天色：時刻、天空上中下、主光色、主光強度、天光、地光、環境光強度、曝光、夜晚程度
const SKY = [
  [0, '#050b1f', '#0c1a40', '#1b2350', 0x9fb4ff, 0.45, 0x4060b0, 0x2a2350, 0.62, 1.15, 1],
  [4.8, '#0a1230', '#1d2452', '#3a2f5c', 0x9fb4ff, 0.45, 0x4a64b0, 0x2a2350, 0.62, 1.15, 1],
  [6, '#5f86c8', '#e8b7b0', '#ffd2a0', 0xffb07a, 1.4, 0x9fb4e0, 0xe0b49a, 0.85, 1.08, 0.35],
  [8, '#9cc8f2', '#d9e6f4', '#f6eddc', 0xffdcae, 2.4, 0xbcd8ff, 0xf3e1c4, 1.0, 1.05, 0],
  [12, '#86c1f5', '#d2e7f8', '#f4f0e6', 0xfff0d6, 2.8, 0xc4dcff, 0xf3e6cc, 1.08, 1.05, 0],
  [16, '#93c2ef', '#dde6f0', '#f8e8d0', 0xffd6a0, 2.5, 0xbcd4f8, 0xf3dcc0, 1.0, 1.05, 0],
  [17.6, '#6d8fd0', '#f3ad86', '#ffcc8a', 0xff9a5a, 1.7, 0xa8b4e0, 0xf0b08a, 0.88, 1.08, 0.25],
  [18.6, '#26306a', '#704f8a', '#d9806e', 0xff8a6a, 0.8, 0x6070b8, 0x8a6070, 0.7, 1.12, 0.7],
  [20, '#071028', '#122050', '#2a2a60', 0x9fb4ff, 0.45, 0x4060b0, 0x2a2350, 0.62, 1.15, 1],
  [24, '#050b1f', '#0c1a40', '#1b2350', 0x9fb4ff, 0.45, 0x4060b0, 0x2a2350, 0.62, 1.15, 1],
];
const SEASON = {
  春: { leafA: 0xf6bfd3, leafB: 0xa9d39a, lawn: 0xb9dca2, tint: '#fde3ec', tk: 0.22, kI: 1, fall: 'petal' },
  夏: { leafA: 0x5fa866, leafB: 0x4f9a5c, lawn: 0xa6d68e, tint: '#bfe6ff', tk: 0.12, kI: 1.12, fall: 'mote' },
  秋: { leafA: 0xe8a04a, leafB: 0xd06a3a, lawn: 0xcfc58e, tint: '#f6d9a8', tk: 0.25, kI: 0.98, fall: 'leaf' },
  冬: { leafA: 0x8fae98, leafB: 0x7d9a88, lawn: 0xb5c4ac, tint: '#b8c0cc', tk: 0.35, kI: 0.8, fall: 'rain' },
};
const seasonMats = { leafA: new T.MeshStandardMaterial({ roughness: 0.8 }), leafB: new T.MeshStandardMaterial({ roughness: 0.8 }), lawn: new T.MeshStandardMaterial({ roughness: 1 }) };
{ // 樹叢也換成「一片片葉子」的表面（跟外觀的基地樹同一套做法）
  const fol = bump => { const t = cvs(256, 256, (x, w, h) => { x.fillStyle = bump ? '#202020' : '#7c7c7c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const cx = Math.random() * w, cy = Math.random() * h, L = 9 + Math.random() * 9, a = Math.random() * 6.28, v = bump ? 120 + Math.random() * 135 | 0 : 150 + Math.random() * 105 | 0; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.save(); x.translate(cx + ox, cy + oy); x.rotate(a); x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(0, 0, L, L * 0.42, 0, 0, 6.283); x.fill(); x.strokeStyle = `rgba(0,0,0,${bump ? .5 : .22})`; x.lineWidth = 1.2; x.stroke(); x.restore(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); if (bump) t.colorSpace = T.NoColorSpace; return t; };
  const fm = fol(false), fb = fol(true);
  [seasonMats.leafA, seasonMats.leafB].forEach(m => { m.map = fm; m.bumpMap = fb; m.bumpScale = 4; m.roughness = 0.72; });
  const grass = cvs(256, 256, (x, w, h) => { x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 110 + Math.random() * 145 | 0, px = Math.random() * w, py = Math.random() * h; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (Math.random() - 0.5) * 3, py - 3 - Math.random() * 4); x.stroke(); } });   // 草皮：細草葉
  grass.wrapS = grass.wrapT = T.RepeatWrapping; grass.repeat.set(6, 6); seasonMats.lawn.map = grass; seasonMats.lawn.bumpMap = grass; seasonMats.lawn.bumpScale = 2;
}
const ENV = { h: 12, m: 11, period: '中午', season: '秋', night: 0, key: '' };
const floorLights = [];
const cA = new T.Color(), cB = new T.Color(), cS = new T.Color();
function mixHex(a, b, k) { return '#' + cA.set(a).lerp(cB.set(b), k).getHexString(); }
function skyAt(h) {
  let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
  const a = SKY[i], b = SKY[i + 1], k = T.MathUtils.clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
  const lerpN = j => a[j] + (b[j] - a[j]) * k, lerpC = j => '#' + cA.set(a[j]).lerp(cB.set(b[j]), k).getHexString();
  return { top: lerpC(1), mid: lerpC(2), bot: lerpC(3), key: lerpC(4), kI: lerpN(5), hs: lerpC(6), hg: lerpC(7), hI: lerpN(8), exp: lerpN(9), night: lerpN(10) };
}
const sunOff = new T.Vector3();
function applyEnv(force) {
  const tp = taipei(), per = periodOf(tp.h), se = seasonOf(tp.m);
  Object.assign(ENV, { h: tp.h, m: tp.m, period: per, season: se });
  const S = SEASON[se], sk = skyAt(tp.h), day = 1 - sk.night;
  const root = document.documentElement.style;
  root.setProperty('--sky-top', mixHex(sk.top, S.tint, S.tk * day * 0.6));
  root.setProperty('--sky-mid', mixHex(sk.mid, S.tint, S.tk * day));
  root.setProperty('--sky-bottom', mixHex(sk.bot, S.tint, S.tk * day));
  document.documentElement.dataset.theme = sk.night > 0.5 ? 'night' : 'day';
  key.color.set(sk.key); key.intensity = sk.kI * (day > 0.5 ? S.kI : 1);
  hemi.color.set(sk.hs); hemi.groundColor.set(sk.hg); hemi.intensity = sk.hI * (scene.environment ? 0.55 : 1); realNight(sk.night);
  fill.intensity = 0.35 + 0.35 * day; rim.intensity = 0.9 + 0.3 * sk.night; rim.color.set(sk.night > 0.5 ? 0x8f7bff : 0xd9c8ff);
  renderer.toneMappingExposure = sk.exp * (scene.environment ? 0.9 : 1);
  // 太陽從東邊（+x）升起、西邊落下；晚上換成月光
  const a = T.MathUtils.clamp((tp.h - 6) / 12, 0, 1) * Math.PI;
  if (sk.night < 0.6) sunOff.set(48 * Math.cos(a), 26 + 52 * Math.sin(a), 28); else sunOff.set(-30, 70, 22);
  key.position.copy(key.target.position).add(sunOff);
  ENV.night = sk.night;
  lightsFollow(sk.night);
  dolls.forEach(d => { if (!d.state || d.state.screen !== 'blue') d.screenMat.emissiveIntensity = 0.55 + sk.night * 0.75; });
  const sKey = se + (sk.night > 0.5 ? 'n' : 'd');
  if (force || sKey !== ENV.key) {           // 換季或日夜交替時換景
    ENV.key = sKey;
    seasonMats.leafA.color.set(S.leafA); seasonMats.leafB.color.set(S.leafB); seasonMats.lawn.color.set(S.lawn).multiplyScalar(0.8); seasonMats.leafA.color.multiplyScalar(1.25); seasonMats.leafB.color.multiplyScalar(1.25);
    setFall(se === '夏' && sk.night > 0.5 ? 'firefly' : S.fall);
    if (FACADE && FACADE.setSeason) FACADE.setSeason(se);   // 外觀基地樹也跟季節
  }
  if (window.WEATHER && WEATHER.apply) { try { WEATHER.apply(sk); } catch (e) { /* 天氣出錯不影響場景 */ } }
  clockEl.textContent = `${tp.m}/${tp.d}（${WEEK[tp.wd] ?? ''}）${se}・${per} ${String(tp.hh).padStart(2, '0')}:${tp.mm}`;
}
const clockEl = document.getElementById('clock');
const speedBtns = [...document.querySelectorAll('#speed button')];
function setSpeed(v) {
  if (v === 'now') { WCLK.ms = Date.now(); v = 1; }
  WCLK.speed = v; speedBtns.forEach(b => b.classList.toggle('on', String(b.dataset.v) === String(v)));
  applyEnv();
}
speedBtns.forEach(b => (b.onclick = () => setSpeed(b.dataset.v === 'now' ? 'now' : +b.dataset.v)));

/* 燈跟著人走（借自餘裕之境的設備連動）：晚上只有有人的房間亮，下班後沒人的樓層整層暗下來 */
let roomGlows = null;
function glowTex() {
  return cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,150,.95)'); g.addColorStop(0.55, 'rgba(255,196,120,.45)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
}
function buildRoomGlows() {
  const tex = glowTex(); roomGlows = [];
  FLOORS.forEach((fl, fi) => fl.rooms.forEach(r => {
    if (r.x0 == null) return;
    const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
    const w = r.x1 - r.x0, dz = r.z1 - r.z0, m = new T.Mesh(new T.PlaneGeometry(w * 1.05, dz * 1.05), mat);
    m.rotation.x = -Math.PI / 2; m.position.set((r.x0 + r.x1) / 2, 0.1, (r.z0 + r.z1) / 2); m.renderOrder = 2; m.visible = false;
    floorGroups[fi].add(m); roomGlows.push({ fi, r, m, k: 0 });
  }));
}
const occ = { floor: [], room: new Map() };
function countOccupancy() {
  occ.floor = FLOORS.map(() => 0); occ.room.clear();
  dolls.forEach(d => {
    if (d.hidden || d.riding) return;
    occ.floor[d.fi]++;
    const r = roomAt(d.fi, d.body.position.x, d.body.position.z); if (r) occ.room.set(r, (occ.room.get(r) || 0) + 1);
  });
}
function lightsFollow(night) {
  if (!roomGlows) buildRoomGlows();
  countOccupancy();
  floorLights.forEach((l, fi) => { const n = occ.floor[fi] || 0, k = n ? Math.min(1, 0.35 + n * 0.12) : 0.04; l.intensity = night * 90 * k; l.visible = night > 0.05 && n > 0; });
  roomGlows.forEach(g => { g.k = night > 0.05 && occ.room.get(g.r) ? night : 0; });
  if (FACADE) { try { FACADE.setNight && FACADE.setNight(night); if (FACADE.setFloorGlow) for (let i = GF; i < FLOORS.length - 1; i++) FACADE.setFloorGlow(i - GF, (occ.floor[i] || 0) ? Math.min(1, 0.4 + occ.floor[i] * 0.12) : 0.05); } catch (e) { /* 外牆檔出錯不影響其他 */ } }
}
function stepGlows(dt) {   // 開燈關燈用淡入淡出，不要一下跳
  if (!roomGlows) return;
  roomGlows.forEach(g => { const o = g.m.material.opacity, tgt = g.k * 0.55; if (Math.abs(o - tgt) < 0.005) { g.m.material.opacity = tgt; g.m.visible = tgt > 0; return; } g.m.material.opacity = o + (tgt - o) * Math.min(1, dt * 3); g.m.visible = true; });
}

/* 季節飄落物：春天花瓣、夏天光點（晚上螢火蟲）、秋天落葉、冬天東北季風細雨 */
const FALL_N = Math.round(420 * GFX.fx), fallPos = new Float32Array(FALL_N * 3), fallVel = new Float32Array(FALL_N * 3);
const fallGeo = new T.BufferGeometry(); fallGeo.setAttribute('position', new T.BufferAttribute(fallPos, 3));
const fallMat = new T.PointsMaterial({ size: 0.45, transparent: true, depthWrite: false, sizeAttenuation: true });   // 用真實大小（公尺）並隨距離變小，遠看整棟時不會滿天大橘點
const fallPts = new T.Points(fallGeo, fallMat); fallPts.frustumCulled = false; fallPts.renderOrder = 8;
let fallKind = '';
const FALL_TEX = {};
function fallTex(kind) {
  if (FALL_TEX[kind]) return FALL_TEX[kind];
  const draw = {
    petal: x => { x.translate(32, 32); x.rotate(0.5); x.fillStyle = '#ffc6da'; x.beginPath(); x.ellipse(0, 0, 20, 11, 0, 0, TAU); x.fill(); x.fillStyle = '#ff9fc0'; x.beginPath(); x.ellipse(-8, 0, 7, 4, 0, 0, TAU); x.fill(); },
    leaf: x => { x.translate(32, 32); x.rotate(0.8); x.fillStyle = '#e8862f'; x.beginPath(); x.ellipse(0, 0, 22, 11, 0, 0, TAU); x.fill(); x.strokeStyle = '#a24f1d'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-20, 0); x.lineTo(20, 0); x.stroke(); },
    rain: x => { const g = x.createLinearGradient(32, 4, 32, 60); g.addColorStop(0, 'rgba(190,215,245,0)'); g.addColorStop(1, 'rgba(190,215,245,.85)'); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(34, 4); x.lineTo(30, 60); x.stroke(); },
    mote: x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,214,110,.9)'); g.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); },
    firefly: x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(235,255,150,1)'); g.addColorStop(0.3, 'rgba(190,255,120,.6)'); g.addColorStop(1, 'rgba(150,255,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); },
  }[kind];
  return (FALL_TEX[kind] = cvs(64, 64, draw));
}
function resetFall(i, top) {
  // 落葉、花瓣從樹冠高度落下，只在大樓外的庭園與街道（現實裡不會從五十公尺高空、也不會穿過室內）；雨與螢火蟲才用整片天空
  const k = fallKind, low = k === 'leaf' || k === 'petal', yTop = low ? rand(5, 11) : rand(46, 54);
  let x, z, n = 0; do { x = rand(-30, 40); z = rand(-28, 28); } while (++n < 12 && Math.abs(x) < BW / 2 + 1.2 && Math.abs(z) < BD / 2 + 1.2);
  fallPos[i * 3] = x; fallPos[i * 3 + 1] = top ? yTop : low ? rand(0, 11) : rand(-2, 52); fallPos[i * 3 + 2] = z;
  fallVel[i * 3] = k === 'rain' ? -2.2 : rand(-0.4, 0.4); fallVel[i * 3 + 2] = k === 'rain' ? 1.2 : rand(-0.4, 0.4);
  fallVel[i * 3 + 1] = k === 'rain' ? -rand(16, 22) : k === 'mote' || k === 'firefly' ? rand(-0.15, 0.25) : -rand(1.0, 2.0);
}
function setFall(kind) {
  fallKind = kind; fallMat.map = fallTex(kind); fallMat.size = kind === 'rain' ? 0.9 : kind === 'firefly' ? 0.5 : kind === 'mote' ? 0.3 : 0.45; fallMat.needsUpdate = true;
  const n = Math.min(FALL_N, Math.round((kind === 'firefly' ? 80 : kind === 'mote' ? 55 : kind === 'rain' ? 420 : 170) * GFX.fx)); fallGeo.setDrawRange(0, n);   // 手機粒子減半
  for (let i = 0; i < FALL_N; i++) resetFall(i, false);
  fallGeo.attributes.position.needsUpdate = true;
}
function stepFall(dt, t) {
  for (let i = 0; i < FALL_N; i++) {
    const j = i * 3;
    fallPos[j] += (fallVel[j] + (fallKind === 'rain' ? 0 : Math.sin(t * 1.3 + i) * 0.6)) * dt;
    fallPos[j + 1] += fallVel[j + 1] * dt;
    fallPos[j + 2] += (fallVel[j + 2] + (fallKind === 'rain' ? 0 : Math.cos(t * 1.1 + i * 0.7) * 0.5)) * dt;
    if (fallPos[j + 1] < -2 || fallPos[j + 1] > 56) resetFall(i, fallPos[j + 1] < -2);
  }
  fallGeo.attributes.position.needsUpdate = true;
  if (fallKind === 'firefly') fallMat.opacity = 0.6 + Math.sin(t * 3) * 0.3; else fallMat.opacity = 1;
}

/* 作息：白天全員到齊，晚上一部分人加班，凌晨只剩少數夜貓 */
function presence(h) { if (h < 5) return 0.22; if (h < 8) return 0.22 + (h - 5) / 3 * 0.78; if (h < 18) return 1; if (h < 22) return 1 - (h - 18) / 4 * 0.6; return 0.4 - (h - 22) / 2 * 0.18; }
const onDuty = d => d.owl < presence(ENV.h);

/* ===================== 角色之間的互動：閒聊、交件、開會、老闆巡視 ===================== */
const SUP = { 'fin-chief': 'boss', 'fin-model': 'fin-chief', 'fin-research': 'fin-chief', composer: 'ux', analyst: 'boss', architect: 'boss', artist: 'ux', awakener: 'boss', builder: 'architect', copywriter: 'ux', finance: 'analyst', frontend: 'architect', gatekeeper: 'boss', growth: 'ux', inventory: 'gatekeeper', legal: 'gatekeeper', manager: 'boss', product: 'manager', proposal: 'manager', researcher: 'analyst', reviewer: 'gatekeeper', secretary: 'boss', support: 'manager', tester: 'gatekeeper', ux: 'boss', verifier: 'gatekeeper', composer: 'ux' }; // pragma: allowlist secret（角色 id「secretary」被誤判成密碼關鍵字）
// 名冊有寫上級（roles/*.json 的 reportsTo）就以名冊為準
if (ROSTER) ROSTER.forEach(x => { if (x.sup) SUP[x.id] = x.sup; });
const CHATS = [
  ['欸，昨天那集你看了嗎？', '看了！最後那個轉折我起雞皮疙瘩', '下週更新前不准劇透喔'],
  ['中午要吃什麼？', '便當？還是巷口那家牛肉麵？', '牛肉麵，加辣！'],
  ['聽說老闆今天心情不錯', '真的假的……那我現在去交件'],
  ['這個專案下週要上線欸', '（靈魂出竅）……', '振作！我請你喝飲料'],
  ['你那杯珍奶幾分糖？', '半糖少冰，人生要有點甜'],
  ['下週的創意大賽你要報名嗎？', '我有個點子，先保密', '那我也要偷偷準備'],
  ['冷氣是不是開太強了', '我已經披外套了……'],
  ['今天幾點下班？', '（看了看手上的工作）……不知道'],
  ['你的鍵盤好大聲', '這是青軸，是信仰'],
  ['有人把我的布丁吃掉了！', '……（擦嘴）', '是你吧！！'],
];
const CHATS_SEASON = {
  春: [['外面櫻花開了耶', '週末去陽明山？', '人一定超多……']],
  夏: [['外面熱到可以煎蛋', '冷氣房才是天堂'], ['颱風假會不會放啊', '看人事行政總處公告！']],
  秋: [['中秋要烤肉嗎？', '我負責吃，你負責烤'], ['天氣終於涼了', '可以喝熱拿鐵了']],
  冬: [['東北季風好冷', '記得帶傘，又在下雨了'], ['尾牙會抽到大獎嗎', '我只求不要上台表演']],
};
/* 有內容的對話：tools/lib/talk.mjs 從每個人的真實工作、作品、日記、提案、性格產生（talk.js）。
   求助、分享作品、主管問進度、等 Quan、討論提案；同一段輪完才重複，閒聊只是偶爾的調劑。 */
const TALK = window.__TALK__ && Array.isArray(window.__TALK__.talks) ? window.__TALK__ : { talks: [], meetings: {} };
const usedTalk = new Set();
function takeTalk(ok) {
  let c = TALK.talks.filter((t, i) => !usedTalk.has(i) && ok(t));
  if (!c.length) { TALK.talks.forEach((t, i) => { if (ok(t)) usedTalk.delete(i); }); c = TALK.talks.filter(ok); }
  const t = c.length ? pick(c) : null; if (t) usedTalk.add(TALK.talks.indexOf(t)); return t;
}
const TALK_NOTE = { help: ['去找{b}幫忙', '{a}來找我幫忙'], share: ['跟{b}分享作品', '聽{a}分享作品'], progress: ['問{b}進度', '跟{a}報告進度'], waiting: ['跟{b}聊在等的事', '跟{a}聊在等的事'], idea: ['跟{b}討論提案', '幫{a}看提案'] };
function playTalk(ev, a, b, t, gap = 3.4) {
  const who = [a, b];
  t.lines.forEach(([w, text, bubble], i) => after(i * gap, () => { if (!ev.done) speak(who[w], text, bubble || ''); }));
  logDiary(a, `跟${b.role.name}談「${t.topic}」`); logDiary(b, `跟${a.role.name}談「${t.topic}」`);
  after(t.lines.length * gap + 1.5, () => endEvent(ev));
}
// 有人來求助：對方留在座位，求助的人走過去
function evTalkDesk(t, a, b) {
  const ev = joinEvent([a, b], 'talk');
  b.plan = []; b.moving = false;
  const sp = b.body.position, front = P(sp.x + Math.sin(b.heading) * 1.25, sp.z + Math.cos(b.heading) * 1.25);
  const [na, nb] = (TALK_NOTE[t.kind] || TALK_NOTE.help).map(x => x.replace('{a}', a.role.name).replace('{b}', b.role.name));
  setState(a, 'x-think', { dest: { fi: b.fi, pt: front, heading: b.heading + Math.PI }, say: '', note: na });
  a.onArrive = () => { if (ev.done) return; setState(b, 'x-idea', { dest: { stay: true }, say: '', note: nb }); playTalk(ev, a, b, t); };
  return true;
}
function evTalk() {
  if (!TALK.talks.length) return false;
  const t = takeTalk(x => { const a = byId(x.a), b = byId(x.b); return a && b && isFree(a) && isFree(b); });
  if (!t) return false;
  const a = byId(t.a), b = byId(t.b);
  if (t.kind === 'help' || t.kind === 'progress') return evTalkDesk(t, a, b);
  const f = findRoom('pantry'), r = f.room, tx = r.cx + 0.5 + rand(-0.4, 0.4), tz = r.cz + 0.2 * r.sgn + rand(-0.6, 0.6);
  const ev = joinEvent([a, b], 'talk');
  const [na, nb] = (TALK_NOTE[t.kind] || TALK_NOTE.share).map(x => x.replace('{a}', a.role.name).replace('{b}', b.role.name));
  setState(a, 'x-think', { dest: { fi: f.fi, pt: P(tx - 0.75, tz), heading: Math.PI / 2 }, say: '', note: na });
  setState(b, 'x-idea', { dest: { fi: f.fi, pt: P(tx + 0.75, tz), heading: -Math.PI / 2 }, say: '', note: nb });
  whenAll(ev, () => playTalk(ev, a, b, t));
  return true;
}
const later = [];
function after(sec, fn) { later.push({ at: now() + sec, fn }); }
function runLater(tn) { for (let i = later.length - 1; i >= 0; i--) if (tn >= later[i].at) { const e = later.splice(i, 1)[0]; e.fn(); } }
function hm() { const tp = taipei(); return String(Math.floor(tp.h)).padStart(2, '0') + ':' + String(Math.floor((tp.h % 1) * 60)).padStart(2, '0'); }
function logDiary(d, text) { d.diary.push({ t: hm(), text }); if (d.diary.length > 60) d.diary.shift(); d.diaryVer++; }
function speak(d, text, bubble = '') {
  d.say.textContent = text; d.say.className = 'say' + (bubble ? ' ' + bubble : ''); d.say.dataset.empty = text ? '' : '1';
  d.sayUntil = now() + sayDur(text); d.arrived = true;
  if (text) { logDiary(d, `說：「${text}」`); if (typeof sfxTalk === 'function') sfxTalk(d); }
}
const isFree = d => !d.hidden && !d.event && !d.plan.length && !d.riding && onDuty(d) && !d.liveAbsent;
const byId = id => dolls.find(d => d.role.id === id);
/* ===================== 事件串流（借自餘裕之境的 /v1/stream）=====================
 * 左下角一條小小的動態：誰找誰、開會、交件、上下班。點一則，鏡頭飛到那個人所在的樓層並選取他。
 * 平常只露最新一則，點標題才展開最近幾則，避免擋畫面。
 */
const FEED = { list: [], open: false, el: null };
function feed(text, d) {
  FEED.list.unshift({ t: hm(), text, d }); if (FEED.list.length > 30) FEED.list.pop();
  renderFeed();
}
function renderFeed() {
  if (!FEED.el) {
    const el = document.createElement('div'); el.id = 'feed'; document.body.appendChild(el); FEED.el = el;
    el.addEventListener('click', e => {
      const it = e.target.closest('[data-i]');
      if (!it) { if (e.target.closest('.fh')) { FEED.open = !FEED.open; renderFeed(); } return; }
      const x = FEED.list[+it.dataset.i]; if (!x || !x.d) return;
      const d = x.d; if (d.hidden) return;
      setFocus(d.fi); select(d);
    });
  }
  const n = FEED.open ? 8 : 1, esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  FEED.el.innerHTML = `<div class="fh">動態 ${FEED.open ? '▾' : '▸'}</div>` + FEED.list.slice(0, n).map((x, i) => `<div class="fi" data-i="${i}"><time>${x.t}</time>${esc(x.text)}</div>`).join('');
}
const FEED_TXT = { talk: (a, b) => `${a}找${b}討論`, chat: (a, b) => `${a}和${b}閒聊`, handover: (a, b) => `${a}把成果交給${b}`, meeting: a => `${a}在訪客洽談區開臨時會`, patrol: a => `${a}巡視各部門` };
function joinEvent(list, name, maxSec = 70) {
  const ev = { name, list, done: false };
  if (FEED_TXT[name] && maxSec < 1e5) feed(FEED_TXT[name](list[0].role.name, list[1] && list[1].role.name), list[0]);
  list.forEach(d => (d.event = ev));
  after(maxSec, () => endEvent(ev));
  return ev;
}
function endEvent(ev) {
  if (ev.done) return; ev.done = true;
  ev.list.forEach(d => { if (d.event === ev) { d.event = null; d.onArrive = null; d.nextThink = now() + rand(3, 9); } });
}
// 等所有人都到齊再開始
function whenAll(ev, fn) { let n = 0; ev.list.forEach(d => (d.onArrive = () => { if (++n === ev.list.length && !ev.done) fn(); })); }

function evChat() {
  if (Math.random() < 0.8 && evTalk()) return true;   // 多半聊真的工作，偶爾才閒聊
  const free = dolls.filter(isFree); if (free.length < 2) return false;
  const a = pick(free), others = free.filter(x => x !== a), b = others.find(x => x.role.dept === a.role.dept && Math.random() < 0.6) || pick(others);
  const f = findRoom('pantry'), r = f.room; let fi = f.fi, tx = r.cx + 0.5 + rand(-0.4, 0.4), tz = r.cz + 0.2 * r.sgn + rand(-0.6, 0.6), where = '茶水間';
  if (SITE && Math.random() < outChance() * 0.8) {   // 有時候約到外面聊
    const g = navGrids[GF], q = freeSpot(g);
    if (q && navFree(g, P(q.x - 0.75, q.z)) && navFree(g, P(q.x + 0.75, q.z))) { fi = GF; tx = q.x; tz = q.z; where = SITE.nameAt(q.x, q.z); }
  }
  const ev = joinEvent([a, b], 'chat');
  const lines = pick([...CHATS, ...(CHATS_SEASON[ENV.season] || [])]);
  setState(a, 'pantry-gossip', { dest: { fi, pt: P(tx - 0.75, tz), heading: Math.PI / 2 }, say: '', note: `去${where}找${b.role.name}聊天` });
  setState(b, 'anime-chat', { dest: { fi, pt: P(tx + 0.75, tz), heading: -Math.PI / 2 }, say: '', note: `被${a.role.name}拉去${where}聊天` });
  whenAll(ev, () => {
    lines.forEach((ln, i) => after(i * 3.2, () => { if (!ev.done) speak(i % 2 ? b : a, ln); }));
    after(lines.length * 3.2 + 1.5, () => endEvent(ev));
  });
  return true;
}
function evHandover() {
  const cand = dolls.filter(d => isFree(d) && SUP[d.role.id] && byId(SUP[d.role.id]) && !byId(SUP[d.role.id]).hidden && !byId(SUP[d.role.id]).event && !byId(SUP[d.role.id]).riding);
  if (!cand.length) return false;
  const sub = pick(cand), sup = byId(SUP[sub.role.id]);
  const ev = joinEvent([sub, sup], 'handover');
  sup.plan = []; sup.moving = false;   // 上級原地等
  const sp = sup.body.position, front = P(sp.x + Math.sin(sup.heading) * 1.25, sp.z + Math.cos(sup.heading) * 1.25);
  setState(sub, 'hand-over', { dest: { fi: sup.fi, pt: front, heading: sup.heading + Math.PI }, say: '', note: `把成果交給${sup.role.name}` });
  sub.onArrive = () => {
    if (ev.done) return;
    speak(sub, pick(['這是成果，請過目！', '做好了，請您看一下', '交件！（雙手奉上）']));
    after(2.8, () => {
      if (ev.done) return;
      const ok = Math.random() < 0.6;
      if (ok) {
        speak(sup, pick(['嗯，可以。', '不錯，就這樣。', sup.quirks[0] ? sup.quirks[0].say : '好。']));
        logDiary(sup, `審了${sub.role.name}的成果：通過`);
        after(1.6, () => { if (!ev.done) { setState(sub, pick(['highest-praise', 'stamp-fist', 'sparkle']), { dest: { stay: true }, note: `${sup.role.name}說可以，過關！` }); } });
      } else {
        setState(sup, 'x-scold', { dest: { stay: true }, say: '', note: `退回${sub.role.name}的成果` });
        speak(sup, pick(['重做！這個不行。', '你自己看看這是什麼？', '第三版了，再改。']), 'shout');
        after(1.4, () => { if (!ev.done) setState(sub, pick(['public-lecture', 'menacing', 'sweat']), { dest: { stay: true }, note: `被${sup.role.name}退回，挨罵` }); });
        after(5.5, () => { if (!ev.done) { setState(sub, pick(['pushed-back', 'red-circles', 'not-quite']), { note: '回座位重做' }); sub.event = null; sub.nextThink = now() + rand(10, 18); } });
      }
      after(7, () => endEvent(ev));
    });
  };
  return true;
}
function evMeeting() {
  const f = findRoom('client'), r = f.room;   // 會議室改走預約；臨時的會只在訪客洽談區
  const free = dolls.filter(isFree); if (free.length < 3) return false;
  const host = free.find(d => d.role.lead) || pick(free);
  const rest = free.filter(d => d !== host).sort((a, b) => (b.role.dept === host.role.dept) - (a.role.dept === host.role.dept) || Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
  const L = Math.min(8, r.w * 0.5), seats = [];
  for (let i = 0; i < 4; i++) { const x = r.cx - L * 0.38 + i * L * 0.25; seats.push([x, r.cz - 1.5, 0], [x, r.cz + 1.5, Math.PI]); }
  const ev = joinEvent([host, ...rest], 'meeting', 60);
  setState(host, 'x-meeting', { dest: { fi: f.fi, pt: P(r.cx - L / 2 - 0.9, r.cz), heading: Math.PI / 2 }, say: '', note: `在${r.name}主持會議` });
  rest.forEach((d, i) => { const s = seats[i]; setState(d, 'x-meeting-listen', { dest: { fi: f.fi, pt: P(s[0], s[1]), heading: s[2] }, say: '', note: `到${r.name}開${host.role.name}的會` }); });
  whenAll(ev, () => {
    const mt = TALK.meetings[host.role.id], mine = mt ? mt.items.filter(([id]) => rest.some(d => d.role.id === id)) : [];
    const talk = mine.length
      ? [[host, mt.open], ...mine.slice(0, 3).map(([id, t]) => [rest.find(d => d.role.id === id), t]), [host, mt.close]]
      : [[host, '今天的議題有三個，先從進度開始'], [pick(rest), '我這邊卡在一個地方……'], [host, '好，會後我們再對一下'], [pick(rest), '（偷偷打了個呵欠）'], [host, '那就這樣，散會！']];
    talk.forEach(([d, t], i) => after(i * 3.6, () => { if (!ev.done) speak(d, t); }));
    after(talk.length * 3.6 + 1, () => endEvent(ev));
  });
  return true;
}
/* ===================== 會議室預約（借自餘裕之境的預約流程）=====================
 * 每天早上幫幾位主管排會：誰主持、誰參加、哪間會議室、幾點到幾點。
 * 時間到了（世界時鐘，可快轉），主持人和與會者自己走去會議室；門口的牌子顯示「使用中」，散會才空出來。
 * 預約以世界時間為準，會議中途人會留在會議室，偶爾發言；時間到才散會。
 */
const BOOK = { day: '', list: [], rooms: ['meet', 'meet2'] };
const BOOK_TOPICS = ['週進度對齊', '新案子啟動', '上線前檢查', '客戶回饋整理', '下季規劃', '風險盤點', '作品評審', '流程改善'];
const fmtH = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round(h % 1 * 60)).padStart(2, '0');
function planBookings() {
  const tp = taipei(), key = tp.m + '/' + tp.d; if (BOOK.day === key) return; BOOK.day = key; BOOK.list = [];
  const busy = { meet: [], meet2: [] }, desk = deskBooking(tp, busy);   // 投研會議先排（週末只有 ?desk 預覽會開）
  if (tp.wd === 0 || tp.wd === 6) { refreshBookSigns(); return; }   // 週末不排會
  const hosts = ['boss', 'manager', 'architect', 'gatekeeper', 'ux', ...(desk ? [] : ['fin-chief'])].map(byId).filter(Boolean);
  const slots = [9.5, 10.5, 11, 14, 15, 16, 16.5];
  hosts.forEach((host, i) => {
    const mt = TALK.meetings[host.role.id];
    let members = mt ? [...new Set(mt.items.map(([id]) => id))].map(byId).filter(Boolean) : [];
    dolls.forEach(d => { if (members.length < 4 && d !== host && !members.includes(d) && (SUP[d.role.id] === host.role.id || d.role.dept === host.role.dept)) members.push(d); });
    members = members.filter(d => d !== host).slice(0, 5); if (members.length < 2) return;
    const dur = pick([0.5, 0.5, 1, 1]);
    for (const st of slots.slice(i % 3).concat(slots)) {
      const room = BOOK.rooms.find(r => !busy[r].some(([a, b]) => st < b && st + dur > a)); if (!room) continue;
      busy[room].push([st, st + dur]);
      const past = st + dur <= tp.h;   // 開頁面時已經開完的會：只記成「開過了」，不再當新預約公告、門牌也不會顯示成下一場
      const b = { id: host.role.id + key, room, start: st, end: st + dur, host, members, topic: mt ? '各組進度' : pick(BOOK_TOPICS), state: past ? 'done' : 'booked' };
      BOOK.list.push(b); const rn = findRoom(room).room.name;
      if (!past) feed(`【預約】${fmtH(st)} ${rn}：${host.role.name}「${b.topic}」`, host);
      [host, ...members].forEach(d => logDiary(d, past ? `今天 ${fmtH(st)} 在${rn}開過會：${host.role.name}的「${b.topic}」` : `今天 ${fmtH(st)} 在${rn}有會：${host.role.name}的「${b.topic}」`));
      break;
    }
  });
  BOOK.list.sort((a, b) => a.start - b.start); refreshBookSigns();
}
function startBooking(b) {
  const f = findRoom(b.room), r = f.room;
  [b.host, ...b.members].forEach(d => { if (d.event && d.event.name !== 'meeting') endEvent(d.event); });   // 預約優先：閒聊、巡視先放下
  const host = !b.host.hidden && !b.host.event ? b.host : null;
  const rest = b.members.filter(d => !d.event && !d.hidden && onDuty(d)).slice(0, 7);
  if (!host || rest.length < 1) { b.state = 'cancel'; logDiary(b.host, `${fmtH(b.start)} 的會沒開成（人不齊）`); feed(`【會議室】${b.host.role.name}的「${b.topic}」人不齊，取消`, b.host); refreshBookSigns(); return; }
  feed(`【會議室】${f.room.name}使用中：${host.role.name}「${b.topic}」到 ${fmtH(b.end)}`, host);
  const L = Math.min(8, r.w * 0.5), seats = [];
  for (let i = 0; i < 4; i++) { const x = r.cx - L * 0.38 + i * L * 0.25; seats.push([x, r.cz - 1.5, 0], [x, r.cz + 1.5, Math.PI]); }
  const ev = joinEvent([host, ...rest], 'meeting', 1e6); b.ev = ev; b.state = 'in-use'; b.talked = 0;
  setState(host, 'x-meeting', { dest: { fi: f.fi, pt: P(r.cx - L / 2 - 0.9, r.cz), heading: Math.PI / 2 }, say: '', note: `在${r.name}主持「${b.topic}」（預約 ${fmtH(b.start)}–${fmtH(b.end)}）` });
  rest.forEach((d, i) => { const s2 = seats[i]; setState(d, 'x-meeting-listen', { dest: { fi: f.fi, pt: P(s2[0], s2[1]), heading: s2[2] }, say: '', note: `到${r.name}開${host.role.name}的「${b.topic}」` }); });
  whenAll(ev, () => { if (b.arrived) return; b.arrived = true; meetingTalk(b, host, rest); });
  if (b.desk) after(75, () => { if (!b.arrived && !ev.done) { b.arrived = true; meetingTalk(b, host, rest); } });   // 投研會議：有人還在路上也先開，邊走邊講
  refreshBookSigns();
}
function meetingTalk(b, host, rest) {
  if (b.ev.done) return;
  if (b.desk) return deskTalk(b, host, rest);
  const mt = TALK.meetings[host.role.id], mine = mt ? mt.items.filter(([id]) => rest.some(d => d.role.id === id)) : [];
  const first = !b.talked++;
  const talk = first && mine.length ? [[host, mt.open], ...mine.slice(0, 3).map(([id, t]) => [rest.find(d => d.role.id === id), t])]
    : first ? [[host, `今天的主題是「${b.topic}」，大家輪流講`], [pick(rest), '我這邊先報告……'], [host, '好，下一位']]
    : [[pick(rest), pick(['我補充一點', '這個我會後整理成文件', '時間差不多了嗎？', '（偷偷打了個呵欠）', '這樣排可以'])], [host, pick(['好，記下來', '還有誰要補充？', '這點很重要', '先這樣定'])]];
  talk.forEach(([d, t], i) => after(i * 3.6, () => { if (!b.ev.done) speak(d, t); }));
  after(talk.length * 3.6 + rand(12, 22), () => meetingTalk(b, host, rest));
}
function endBooking(b) {
  b.state = 'done'; feed(`【會議室】${findRoom(b.room).room.name}散會，空出來了`, b.host);
  if (b.ev && !b.ev.done) { const mt = TALK.meetings[b.host.role.id]; speak(b.host, mt ? mt.close : '那就這樣，散會！'); endEvent(b.ev); }
  refreshBookSigns();
}
function bookingTick() {
  planBookings();
  const h = ENV.h;
  BOOK.list.forEach(b => {
    if (b.state === 'booked' && h >= b.start - 5 / 60 && h < b.end) startBooking(b);   // 提早五分鐘出發
    else if (b.state === 'in-use' && h >= b.end) endBooking(b);
  });
}
/* ===================== 漂價廳投研會議（資料來自 tools/finance/desk.mjs 真的跑出來的報告）=====================
 * window.DESK_MEETINGS 是每次投研會議的結果：誰出席、誰立論、誰質疑、每個人實際說過的一句話、結論與報告路徑。
 * 這裡只負責「讓大家走去會議室把那場會重演一次」：發言內容一字不改照實際紀錄，不寫死。
 * 最近 14 天有開過投研會議，觀漂令當天的例行會就改成這場；?desk 可以立刻開（預覽用）。
 */
const DESK = (Array.isArray(window.DESK_MEETINGS) ? window.DESK_MEETINGS : []).filter(m => m && m.date && (Date.now() - Date.parse(m.date + 'T00:00:00+08:00')) < 14 * 864e5);
function deskBooking(tp, busy) {
  const m = DESK[(tp.d + tp.m) % Math.max(1, DESK.length)]; if (!m) return null;
  const host = byId(m.chair || 'fin-chief'); if (!host) return null;
  const ids = [...new Set((m.lines || []).map(l => l[0]).concat([m.pro, m.con]))].filter(id => id && id !== host.role.id);
  const members = ids.map(byId).filter(Boolean).slice(0, 8); if (members.length < 2) return null;
  const qs = QS.has('desk'), now = tp.h;
  if (!qs && (tp.wd === 0 || tp.wd === 6)) { deskPaper(m); return null; }
  const st = qs ? now : [10, 14, 15.5].find(x => x + 1 > now) ?? 14;
  const dur = qs ? 1.5 : 1, past = !qs && st + dur <= now, room = 'meet';
  busy[room].push([st, st + dur]);
  const b = { id: 'desk' + m.code + m.date, room, start: st, end: st + dur, host, members, topic: `投研會議：${m.name} ${m.code}`, desk: m, state: past ? 'done' : 'booked' };
  BOOK.list.push(b);
  const rn = findRoom(room).room.name;
  if (!past) feed(`【預約】${fmtH(st)} ${rn}：觀漂令「${b.topic}」（${m.date} 的研究，結論${m.stance}）`, host);
  [host, ...members].forEach(d => logDiary(d, `${past ? '今天開過' : '今天 ' + fmtH(st) + ' 要開'}${b.topic}；報告在 ${m.report}`));
  deskPaper(m);
  return b;
}
function deskTalk(b, host, rest) {
  const m = b.desk, lines = m.lines || [], here = id => [host, ...rest].find(d => d.role.id === id);
  if (!b.talked++) {
    let t = 0;
    lines.forEach(([id, phase, text]) => {
      const d = here(id) || host, who = here(id) ? '' : `（代${roleName(id)}念）`;
      after(t, () => { if (!b.ev.done) { speak(d, who + text); logDiary(d, `投研會議【${phase}】${who}${text}`); } }); t += Math.min(9, 3.2 + text.length * 0.08);
    });
    after(t + 1, () => { if (!b.ev.done) { speak(host, `結論：${m.stance}。${m.oneLine || ''}`.slice(0, 80)); feed(`【投研會議】${m.name} ${m.code}：${m.stance}｜${m.oneLine || ''}｜報告 ${m.report}`, host); } });
    after(t + 12, () => meetingTalk(b, host, rest));
    return;
  }
  const f = m.followUps || [];
  const talk = f.length && Math.random() < 0.6 ? (x => [[here(x.owner) || host, `${x.date} 我會追：${x.what}`.slice(0, 60)], [host, '記下來，到時候再開會']])(pick(f))
    : [[pick(rest), pick(['這個數字我再對一次出處', '分歧的地方照原文留著', '會後我把逐字稿整理好', '業外跟本業要分開看'])], [host, pick(['好，下一題', '出處呢？', '先這樣定'])]];
  talk.forEach(([d, t], i) => after(i * 3.6, () => { if (!b.ev.done) speak(d, t); }));
  after(talk.length * 3.6 + rand(14, 24), () => meetingTalk(b, host, rest));
}
const roleName = id => (byId(id) && byId(id).role.name) || id;
// 會議桌上放一份真的研究報告（封面寫股票、日期與結論）
let deskPaperMesh = null;
function deskPaper(m) {
  const f = findRoom('meet'); if (!f) return; const r = f.room;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 340; const x = cv.getContext('2d');
  x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, 256, 340); x.fillStyle = '#2b2a33'; x.fillRect(0, 0, 256, 54);
  x.fillStyle = '#f4ecdc'; x.font = '700 22px sans-serif'; x.fillText('漂價廳研究報告', 16, 36);
  x.fillStyle = '#2b2a33'; x.font = '800 34px sans-serif'; x.fillText(`${m.name} ${m.code}`, 16, 104);
  x.font = '500 20px sans-serif'; x.fillText(m.date, 16, 136);
  x.fillStyle = { 偏正: '#2f8f6a', 偏負: '#c0505c', 分歧: '#b0862e' }[String(m.stance).slice(0, 2)] || '#5d5a6b'; x.font = '800 30px sans-serif'; x.fillText(`結論：${m.stance}`, 16, 184);
  x.fillStyle = '#4a4855'; x.font = '400 17px sans-serif';
  const words = String(m.oneLine || ''); for (let i = 0, y = 218; i < words.length && y < 300; i += 13, y += 24) x.fillText(words.slice(i, i + 13), 16, y);
  x.fillStyle = '#8b8797'; x.font = '400 14px sans-serif'; x.fillText('技術研究，非投資建議', 16, 326);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  if (deskPaperMesh) { deskPaperMesh.material.map.dispose(); deskPaperMesh.material.map = tex; deskPaperMesh.material.needsUpdate = true; return; }
  deskPaperMesh = new T.Mesh(new T.PlaneGeometry(0.42, 0.56), new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
  deskPaperMesh.rotation.x = -Math.PI / 2; deskPaperMesh.rotation.z = 0.12; deskPaperMesh.position.set(r.cx - 0.6, 0.931, r.cz + 0.2);
  floorGroups[f.fi].add(deskPaperMesh);
}

// 會議室門口的牌子：使用中／下一場幾點／今天沒有預約
const bookSigns = new Map();
function bookSign(id) {
  if (bookSigns.has(id)) return bookSigns.get(id);
  const f = findRoom(id); if (!f) return null; const r = f.room;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(1.9, 0.72), new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.6, roughness: 0.6 }));
  const zc = r.row === 'back' ? r.z1 + 0.13 : r.z0 - 0.13; m.position.set(r.cx + 2.2, 1.55, zc); if (r.row !== 'back') m.rotation.y = Math.PI;
  floorGroups[f.fi].add(m); const sg = { cv, tex, m, txt: '' }; bookSigns.set(id, sg); return sg;
}
function refreshBookSigns() {
  BOOK.rooms.forEach(id => {
    const sg = bookSign(id); if (!sg) return;
    const cur = BOOK.list.find(b => b.room === id && b.state === 'in-use');
    const next = BOOK.list.find(b => b.room === id && b.state === 'booked');
    const [line1, line2, col] = cur ? ['使用中', `${cur.host.role.name}・${fmtH(cur.start)}–${fmtH(cur.end)}`, '#e35d6a'] : next ? ['空', `下一場 ${fmtH(next.start)} ${next.host.role.name}`, '#46b98a'] : ['空', '今天沒有預約了', '#46b98a'];
    const txt = line1 + line2; if (txt === sg.txt) return; sg.txt = txt;
    const x = sg.cv.getContext('2d'); x.fillStyle = '#1d1b22'; x.fillRect(0, 0, 256, 96); x.fillStyle = col; x.fillRect(0, 0, 14, 96);
    x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = col; x.font = '800 38px sans-serif'; x.fillText(line1, 28, 32); x.fillStyle = '#f4ecdc'; x.font = '600 24px sans-serif'; x.fillText(line2, 28, 72);
    sg.tex.needsUpdate = true;
    const lb = roomLabels.find(l => l.room && l.room.id === id); if (lb) lb.el.textContent = `${lb.room.name}・${cur ? '使用中' : next ? '下一場 ' + fmtH(next.start) : '空'}`;
  });
}
function evPatrol() {
  const boss = byId('boss'); if (!boss || !isFree(boss)) return false;
  const rooms = []; FLOORS.forEach((fl, fi) => fl.rooms.forEach(r => { if (r.roles && r.id !== 'boss') rooms.push({ r, fi }); }));
  const { r, fi } = pick(rooms);
  const ev = joinEvent([boss], 'patrol', 50);
  setState(boss, 'x-patrol', { dest: { fi, pt: P(r.cx, r.cz), heading: rand(0, TAU) }, say: '', note: `巡視${r.name}` });
  boss.onArrive = () => {
    if (ev.done) return;
    speak(boss, pick(['大家辛苦了呢～（微笑）', '我只是隨便看看～', '嗯……進度還好嗎？']));
    dolls.filter(d => d !== boss && d.fi === fi && !d.event && !d.hidden && !d.moving && roomAt(fi, d.body.position.x, d.body.position.z) === r).forEach((d, i) => {
      after(0.6 + i * 0.4, () => { if (!d.event) setState(d, pick(['solitaire', 'peek-boss', 'sweat', 'focus']), { dest: { stay: true }, note: '老闆來巡視，趕快裝忙' }); });
    });
    after(7, () => endEvent(ev));
  };
  return true;
}
let nextEvent = 0;
function eventTick(tn) {
  runLater(tn);
  if (!autonomy || live || tn < nextEvent) return;
  nextEvent = tn + rand(9, 18);
  const per = ENV.period, w = [];
  const add = (fn, n) => { for (let i = 0; i < n; i++) w.push(fn); };
  add(evChat, per === '中午' || per === '下午' ? 4 : 2);
  add(evTalk, per === '凌晨' ? 1 : 5);   // 有內容的對話：求助、分享、問進度
  add(evHandover, per === '凌晨' ? 0 : 3);
  add(evMeeting, per === '上午' || per === '下午' ? 1 : 0);
  add(evPatrol, per === '凌晨' || per === '晚上' ? 0 : 1);
  if (w.length) pick(w)();
}

/* ===================== 聲音 =====================
 * 整棟：播 audio/ 裡的原創配樂〈浮渠城的一天〉，分春、夏、秋、冬、夜晚五種編曲，每首約 4 到 6 分鐘。
 *       曲子由 tools/music/compose.py 寫成，再用 tools/music/render.sh 以真實樂器音色庫渲染。
 *       換季、換時段時淡入淡出；切到別的分頁會暫停，回來接著播。
 * 單看一層：那層自己的背景音樂（FLOOR_MUSIC，每層風格不同、曲子不重複），加上那層的音效（Web Audio 即時合成）。
 *       音效不放雜訊鋪底，只放聽得出是什麼的聲音；腳步聲、講話聲只聽鏡頭附近的人。
 *       離開一層再回來，那層的曲子從剛才的地方接著播。
 * 瀏覽器規定要先有一次點擊或拖曳才能出聲。右上角的音量會記住。
 */
let AC = null, master, ambBus, sfxBus, verb, noiseBuf;
const floorHum = [];
let VOL = 0.45, cicadaBed = null;   // 第一次來先用中小音量，再慢慢淡入，不會突然很大聲
try { const v = parseFloat(localStorage.getItem('office3d.vol')); if (v >= 0 && v <= 1) VOL = v; } catch (e) { /* 私密視窗讀不到也沒關係 */ }
let gestured = false;
function initAudio() {
  gestured = true; unlockMusic();
  if (AC) { if (AC.state === 'suspended' && !document.hidden) AC.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
  AC = new Ctx();
  master = AC.createGain(); master.gain.value = VOL;
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; master.connect(comp); comp.connect(AC.destination);
  ambBus = AC.createGain(); ambBus.gain.value = 0; ambBus.connect(master);
  verb = AC.createConvolver(); verb.buffer = impulse(2.2, 2.6); const verbOut = gn(0.3); verb.connect(verbOut); verbOut.connect(ambBus);
  sfxBus = gn(0.9); sfxBus.connect(ambBus);
  noiseBuf = noise();
  buildBeds();
}
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, initAudio, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (AC) document.hidden ? AC.suspend() : AC.resume();
  if (document.hidden) DECKS.forEach(a => { if (!a.paused) { songPos[a.f] = a.currentTime; a.pause(); } });   // 回來時從原本的位置接著播
});
function impulse(sec, decay) { const n = AC.sampleRate * sec, b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); } return b; }
function noise() { const n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
function filt(type, f, q = 1) { const x = AC.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }
function gn(v) { const g = AC.createGain(); g.gain.value = v; return g; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

/* 一個音：振盪器＋包絡（可加 FM 讓它像鐘或玻璃） */
function tone(t, freq, dur, { type = 'sine', vol = 0.2, a = 0.005, out = sfxBus, fm = 0, fmRatio = 2, lp = 0, wet = 0.2, slide = 0, pan = 0 } = {}) {
  const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let head = o;
  if (fm) { const m = AC.createOscillator(); m.frequency.value = freq * fmRatio; const mg = AC.createGain(); mg.gain.setValueAtTime(freq * fm, t); mg.gain.exponentialRampToValueAtTime(1, t + dur * 0.6); m.connect(mg); mg.connect(o.frequency); m.start(t); m.stop(t + dur + 0.05); }
  if (lp) { const f = filt('lowpass', lp, 0.7); head.connect(f); head = f; }
  head.connect(g);
  let tail = g; if (pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
  tail.connect(out); if (wet) { const w = gn(wet); tail.connect(w); w.connect(verb); }
  o.start(t); o.stop(t + dur + 0.05);
}
/* 很短的一下（打字、翻頁）：用很短的雜訊脈衝，不會變成持續的沙沙聲 */
function click(t, dur, { vol = 0.05, f = 3000, q = 1, type = 'bandpass', f2 = 0, wet = 0.05 } = {}) {
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const fl = filt(type, f, q); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.006, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(sfxBus); if (wet) { const w = gn(wet); g.connect(w); w.connect(verb); }
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}

/* ---------- 各層的持續聲：只有二樓機房的低鳴和夏天頂樓的蟬，都是純音，不用雜訊 ---------- */
function buildBeds() {
  for (let i = 0; i < FLOORS.length; i++) { const g = gn(0); g.connect(ambBus); floorHum.push(g); }
  [[55, 0.012], [110, 0.006], [165, 0.002]].forEach(([f, v]) => { const o = AC.createOscillator(); o.frequency.value = f; o.start(); const g = gn(v); o.connect(g); g.connect(floorHum[1]); });
  // 蟬：高音正弦波被快速開關，聽起來是「唧——」而不是沙沙聲
  cicadaBed = gn(0); cicadaBed.connect(ambBus);
  const c = AC.createOscillator(); c.frequency.value = 4300; const am = gn(0); const l = AC.createOscillator(); l.type = 'square'; l.frequency.value = 42; const ld = gn(0.5);
  const swell = gn(0.5), slow = AC.createOscillator(); slow.frequency.value = 0.15; const sd = gn(0.5); slow.connect(sd); sd.connect(swell.gain); slow.start();   // 一陣一陣的
  l.connect(ld); ld.connect(am.gain); c.connect(am); am.connect(swell); swell.connect(cicadaBed); c.start(); l.start();
}

/* ---------- 只聽鏡頭附近的人 ---------- */
const earV = new T.Vector3();
function nearEar(d) {
  if (!AC || focus == null || d.fi !== focus || d.hidden || d.riding) return 0;
  const hh = 9.5 / controls.zoom; d.body.getWorldPosition(earV);
  const dist = Math.hypot(earV.x - controls.target.x, earV.z - controls.target.z), r = Math.max(4, hh * 0.9);
  return dist > r ? 0 : 1 - dist / r;
}
function panOf() { return T.MathUtils.clamp((earV.x - controls.target.x) / 12, -0.7, 0.7); }
function sfxStep(d, k) { const t = AC.currentTime; tone(t, rand(150, 200), 0.07, { vol: (d.speed > 3.6 ? 0.05 : 0.03) * k, slide: 0.55, wet: 0.02, pan: panOf() }); }
function sfxTalk(d) {          // 漫畫式的嘰哩咕嚕講話聲，每個角色音高不同
  const k = nearEar(d); if (!k) return;
  const base = 62 + Math.floor(hashStr(d.role.id + '聲') * 14), n = Math.min(8, 3 + Math.floor(d.say.textContent.length / 4)), t0 = AC.currentTime + 0.02, p = panOf();
  for (let i = 0; i < n; i++) tone(t0 + i * 0.08, mtof(base + pick([0, 2, 4, 7, 9, 12])), 0.07, { type: 'triangle', vol: 0.035 * (0.4 + k * 0.6), wet: 0.06, pan: p });
}
function ambTick() {
  if (!AC || focus == null) return;
  const t = AC.currentTime + rand(0, 0.2), f = focus, night = ENV.night > 0.5, se = ENV.season;
  const here = dolls.filter(d => d.fi === f && !d.hidden && !d.riding);
  const typing = here.filter(d => d.arrived && !d.moving && d.state.seat === 'chair' && d.state.b === 'working' && nearEar(d) > 0).length;
  if (typing && Math.random() < 0.12 + typing * 0.04) { const n = 3 + Math.floor(Math.random() * 7); for (let i = 0; i < n; i++) click(t + i * rand(0.07, 0.13), 0.018, { vol: 0.03, f: rand(2200, 3200), q: 2, wet: 0.02 }); }
  if (here.some(d => ['cup', 'bigmug', 'boba'].includes(d.state.hold)) && Math.random() < 0.03) tone(t, rand(2400, 3200), 0.25, { vol: 0.025, fm: 1.5, fmRatio: 3.5, wet: 0.2 });   // 杯子碰撞
  if (f === 0) {
    if (Math.random() < 0.01) { tone(t, mtof(76), 0.9, { vol: 0.06, fm: 0.4, fmRatio: 3, wet: 0.4 }); tone(t + 0.45, mtof(72), 1.2, { vol: 0.06, fm: 0.4, fmRatio: 3, wet: 0.4 }); }   // 大門叮咚
    if (Math.random() < 0.012) for (let i = 0; i < 6; i++) tone(t + i * 0.09, rand(180, 260), 0.12, { vol: 0.02, slide: 1.4, wet: 0.15 });   // 咖啡機咕嚕
    if (Math.random() < 0.02) tone(t, rand(1800, 2600), 0.15, { vol: 0.02, fm: 2, fmRatio: 4.1, wet: 0.15 });   // 茶水間碗盤
  }
  if (f === 1) {
    if (Math.random() < 0.015) { tone(t, 90, 0.18, { vol: 0.09, slide: 0.5, wet: 0.1 }); click(t, 0.05, { vol: 0.05, type: 'lowpass', f: 400 }); }   // 驗圖檯蓋印「碰」
    if (Math.random() < 0.02) for (let i = 0; i < 3; i++) tone(t + i * 0.12, rand(300, 520), 0.12, { vol: 0.025, slide: 1.6, wet: 0.2 });   // 實驗室冒泡
    if (Math.random() < 0.012) tone(t, 1320, 0.08, { type: 'square', vol: 0.01, lp: 3000, wet: 0.05 });   // 伺服器嗶
  }
  if (f === 2) {
    if (Math.random() < 0.025) click(t, 0.14, { vol: 0.035, f: 1600, q: 0.9, f2: 3600, wet: 0.06 });   // 翻書頁
    if (Math.random() < 0.012) [0, 0.12].forEach((o, i) => tone(t + o, i ? 1760 : 1320, 0.09, { vol: 0.018, wet: 0.1 }));   // 情報牆提示音
    if (Math.random() < 0.003) for (let i = 0; i < 30; i++) click(t + Math.random() * 2, 0.04, { vol: 0.035, f: rand(1200, 2400), q: 1.2, wet: 0.3 });   // 創意大賽舞台掌聲
  }
  if (f === 3) {
    // 花園水池：一顆一顆的水滴聲
    if (Math.random() < 0.18) { const n = 1 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) tone(t + i * rand(0.08, 0.3), rand(700, 1300), 0.1, { vol: 0.022, slide: 2.2, wet: 0.35, pan: rand(-0.4, 0.2) }); }
    if (!night && Math.random() < 0.04) { const base = rand(2600, 3600), n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone(t + i * 0.11, base * rand(0.95, 1.2), 0.09, { vol: 0.025, slide: 1.3, wet: 0.25, pan: rand(-0.6, 0.6) }); }   // 鳥叫
    if (Math.random() < 0.006) tone(t, 620, 0.5, { type: 'triangle', vol: 0.025, lp: 1600, slide: 0.7, wet: 0.2 });   // 貓叫
    if (Math.random() < 0.025) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(t + i * rand(0.15, 0.4), mtof(pick([84, 88, 91, 96, 98])), 2.2, { vol: 0.022, fm: 0.8, fmRatio: 3.5, wet: 0.6, pan: 0.5 }); }   // 風鈴
  }
  // 冬天下雨：每層都聽得到雨點打窗，頂樓比較多
  if (se === '冬' && Math.random() < (f === 3 ? 0.5 : 0.18)) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tone(t + Math.random() * 0.25, rand(2200, 3400), 0.03, { vol: 0.012, wet: 0.15, pan: rand(-0.7, 0.7) }); }
  if (night && Math.random() < (f === 3 ? 0.15 : 0.04)) { const base = rand(3800, 4400); for (let i = 0; i < 3; i++) tone(t + i * 0.05, base, 0.035, { vol: 0.016, wet: 0.1 }); }   // 晚上的蟋蟀
}

/* ---------- 整棟的背景音樂：依時段與季節換曲 ----------
 * 曲目在 audio/source/，檔名是「時段-季節-曲名.mp3」（時段：morning／afternoon／evening／night；季節：spring／summer／autumn／winter／all），
 * 清單由 tools/music/playlist.mjs 產生在 audio/playlist.js。來源與授權見 audio/source/SOURCES.md。
 * 同一個時段會輪流播不同的曲子；換時段時淡出、換下一首；切到別的分頁時暫停，回來接著播；單看一層時改播那層自己的曲子（見 FLOOR_MUSIC）。
 */
const SEASON_EN = { 春: 'spring', 夏: 'summer', 秋: 'autumn', 冬: 'winter' };
const PLAYLIST = (window.OFFICE_PLAYLIST || []).map(x => { const f = x.f || x, [slot, season] = f.split('-'); return { f, slot, season, g: x.g || 0.6 }; });
const MUSIC_MAX = 1, FLOOR_MUSIC_GAIN = 0.85;   // 單層時音樂稍微小一點，讓那層的音效聽得到
// 每層自己的背景音樂：依那層在做什麼挑風格，四層的曲子互不重複（對檔名的關鍵字）
const FLOOR_MUSIC = [
  { mood: 'F1 港口層：接待大廳、茶水間、引航室，爵士咖啡館的熱鬧', songs: ['jazz-cafe-morning', 'chillhop-jazz-coffee-shop', 'bossa-nova-summer', 'rue-de-printemps', 'sundowners'] },
  { mood: 'F2 研發層：墨工房、驗圖檯、實驗室，專心寫程式的 lo-fi', songs: ['lo-fi-chillhop', 'are-you-still-in-bed', 'piano-nocturne-lofi', 'autumn-autumn.mp3', 'golden-whisper'] },
  { mood: 'F3 創作與情報層：繪籤房、資料室、創意舞台，鋼琴與音樂盒', songs: ['evening-all-piano-music', 'autumn-piano-music', 'clair-de-lune-music-box', 'snowmallow', 'chopin-nocturne'] },
  { mood: 'F4 花園層：老闆辦公室、點靈室、空中花園、金融辦公室，安靜的木吉他與古典', songs: ['morning-garden', 'calm-morning', 'morning-spring-spring', 'winter-morning', 'warm-summer-evening', 'summer-night', 'holy-night'] },
  { mood: 'F5 心象層：人生博物館、腦內模型屋、概念圖展廊，像作夢的音樂盒與夜曲（暫時跟 F3 共用，之後再補新曲）', songs: ['clair-de-lune-music-box', 'chopin-nocturne', 'piano-nocturne-lofi'] },
];
let curSong = null, chNow = '';
const curBy = {}, playedBy = {};
function slotOf(h) { return h < 5 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'night'; }
function poolOf(ch) {   // ch：整棟用時段（morning…），單層用 f0～f3
  const se = SEASON_EN[ENV.season];
  if (ch[0] === 'f') {
    const fm = FLOOR_MUSIC[+ch.slice(1)]; if (!fm) return [];
    const all = PLAYLIST.filter(x => fm.songs.some(k => x.f.includes(k))), fit = all.filter(x => x.season === 'all' || x.season === se);
    return fit.length >= 2 ? fit : all;
  }
  const pool = PLAYLIST.filter(x => x.slot === ch && (x.season === 'all' || x.season === se));
  return pool.length ? pool : PLAYLIST.filter(x => x.slot === ch);
}
function nextSong(ch) {
  const pool = poolOf(ch); if (!pool.length) return null;
  let played = playedBy[ch] || [];
  const fresh = pool.filter(x => !played.includes(x.f));
  const pickFrom = fresh.length ? fresh : pool.filter(x => x.f !== curSong);
  const s = pick(pickFrom.length ? pickFrom : pool).f;
  played.push(s); if (played.length > pool.length) played = played.slice(-Math.max(1, pool.length - 1));
  playedBy[ch] = played; curBy[ch] = s;
  return s;
}
/* 兩台播放器輪流用（A 淡出、B 淡入），每首播到哪裡記在 songPos，回來接著播。
 * 手機（尤其 iPhone）只准「被點過的那台播放器」出聲，所以第一次輕點時兩台都先解鎖，之後換歌只換音檔、不換播放器。 */
const songPos = {}, songGain = f => (PLAYLIST.find(x => x.f === f) || {}).g || 0.6;
const DECKS = [0, 1].map(() => { const a = new Audio(); a.preload = 'auto'; a.v = 0; a.f = null; a.unlocked = false;
  a.addEventListener('ended', () => { songPos[a.f] = 0; if (a.f === curSong) a.done = true; });
  a.addEventListener('error', () => { if (a.f) console.warn('音樂載入失敗：', a.f); if (a.f === curSong) a.done = true; });
  return a; });
let musicErr = 0;
function deckFor(f) {
  let a = DECKS.find(x => x.f === f); if (a) return a;
  a = DECKS[0].v <= DECKS[1].v ? DECKS[0] : DECKS[1];   // 拿比較小聲（正在淡出或閒著）的那台
  if (a.f && a.currentTime) songPos[a.f] = a.currentTime;
  a.f = f; a.g = songGain(f); a.done = false; a.v = 0; a.volume = 0;
  a.src = 'audio/source/' + encodeURIComponent(f);
  const t = songPos[f] || 0; if (t) a.addEventListener('loadedmetadata', () => { try { if (a.f === f) a.currentTime = t; } catch (e) { /* 忽略 */ } }, { once: true });
  return a;
}
function pickSong() {
  const ch = focus == null ? slotOf(taipei().h) : 'f' + focus;
  if (ch !== chNow || !curSong) {   // 換層、換時段：那個頻道播過的曲子接著播，沒播過就挑一首從頭開始
    chNow = ch; const keep = curBy[ch];
    if (keep) curSong = keep; else { const n = nextSong(ch); if (n) { curSong = n; songPos[n] = 0; } }
  }
}
function unlockMusic() {   // 在使用者輕點的當下（同一個事件裡）呼叫，手機才肯播
  if (!PLAYLIST.length) return;
  pickSong(); if (!curSong) return;
  const a = deckFor(curSong); if (a.paused && !document.hidden) a.play().then(() => { a.unlocked = true; }).catch(() => {});
  DECKS.forEach(b => { if (b === a || b.unlocked) return; b.muted = true; b.src = a.src; b.play().then(() => { b.pause(); b.muted = false; b.unlocked = true; b.f = null; }).catch(() => { b.muted = false; }); });
}
function musicFrame(dt) {
  if (!gestured || !PLAYLIST.length) return;
  const on = !document.hidden;
  pickSong();
  const cur = DECKS.find(x => x.f === curSong);
  if (cur && cur.done) { cur.done = false; const n = nextSong(chNow); if (n && n !== curSong) { curSong = n; songPos[n] = 0; } }
  // 快播完時先開始淡出，下一首用另一台接著淡入
  if (cur && !cur.paused && cur.duration && cur.duration - cur.currentTime < 3) cur.done = true;
  if (curSong && on) deckFor(curSong);
  DECKS.forEach(a => {
    if (!a.f) return;
    const target = on && a.f === curSong ? (focus == null ? MUSIC_MAX : FLOOR_MUSIC_GAIN) * VOL * (a.g || 0.6) : 0;
    a.v += T.MathUtils.clamp(target - a.v, -dt / 3, dt / 3);   // 3 秒淡入淡出
    try { a.volume = T.MathUtils.clamp(a.v, 0, 1); } catch (e) { /* iOS 不能調音量 */ }
    if (target > 0 && a.paused && !a.pending) { a.pending = true; a.play().then(() => { a.pending = false; }).catch(() => { a.pending = false; musicErr++; }); }
    if (target === 0 && a.v <= 0.001 && !a.paused) { songPos[a.f] = a.currentTime; a.pause(); }   // 記住位置，回來接著播
  });
}
function setVolume(v) {
  VOL = T.MathUtils.clamp(v, 0, 1); if (master) master.gain.setTargetAtTime(VOL, AC.currentTime, 0.05);
  DECKS.forEach(a => { if (a.v > 0) a.v = Math.min(a.v, MUSIC_MAX * VOL * (a.g || 0.6)); });
  try { localStorage.setItem('office3d.vol', String(VOL)); } catch (e) { /* 忽略 */ }
}

/* ---------- 混音：整棟聽音樂、單看一層聽那層 ---------- */
let audioT = 0;
function audioFrame(dt) {
  musicFrame(dt);
  if (!AC) return;
  const t = AC.currentTime, whole = focus == null;
  ambBus.gain.setTargetAtTime(whole ? 0 : 1, t, 0.6);
  floorHum.forEach((g, i) => g.gain.setTargetAtTime(i === focus ? 1 : 0, t, 0.4));
  cicadaBed.gain.setTargetAtTime(!whole && ENV.season === '夏' && ENV.night < 0.5 ? (focus === 3 ? 0.012 : 0.004) : 0, t, 1);
  audioT += dt; if (audioT > 0.25) { audioT = 0; ambTick(); }
  // 腳步聲：只聽鏡頭附近、正在走的人，最多同時三個
  if (focus != null) {
    let n = 0;
    dolls.forEach(d => {
      if (!d.moving || n >= 3) return; const k = nearEar(d); if (!k) return; n++;
      d.stepAcc = (d.stepAcc || 0) + dt * d.speed * 1.5; if (d.stepAcc > 1) { d.stepAcc = 0; sfxStep(d, k); }
    });
  }
}

/* ===================== 介面 ===================== */
const volEl = document.getElementById('vol'), volIco = document.getElementById('volIco');
if (volEl) {
  const showVol = () => (volIco.textContent = VOL < 0.01 ? '✕' : '♪');
  volEl.value = Math.round(VOL * 100); showVol();
  volEl.addEventListener('input', () => { setVolume(volEl.value / 100); showVol(); });
  // 點 ♪ 一下靜音，再點一下回到原本的音量
  let before = VOL > 0.01 ? VOL : 0.45;
  volIco.style.cursor = 'pointer'; volIco.title = '點一下靜音／取消靜音';
  volIco.addEventListener('click', e => { e.preventDefault(); if (VOL > 0.01) { before = VOL; setVolume(0); } else setVolume(before); volEl.value = Math.round(VOL * 100); showVol(); });
}
let selected = null;
const cardEl = document.getElementById('card'), libEl = document.getElementById('lib'), side = document.getElementById('side');
function select(d) {
  if (selected) selected.tag.classList.remove('sel'); selected = d; if (d) d.tag.classList.add('sel');
  if (d && !d.hidden && focus !== d.fi) setFocus(d.fi);
  side.classList.toggle('closed', !d && !(DEBUG && btnSide.classList.contains('on')));
  renderCard(); if (DEBUG) renderLib();
}
function whereOf(d) {
  if (d.hidden) return '已經回家（明天再來）';
  if (d.riding) return '搭電梯中';
  if (SITE && d.fi === GF && isOutside(d.body.position)) return `戶外・${SITE.nameAt(d.body.position.x, d.body.position.z)}${d.seatAt && d.arrived ? '長椅' : ''}${d.moving ? '（走動中）' : ''}`;
  const r = roomAt(d.fi, d.body.position.x, d.body.position.z);
  return `${FLOORS[d.fi].tag}・${r ? r.name : d.body.position.x > EXL ? '電梯廳' : '走廊'}${d.moving ? '（走動中）' : ''}`;
}
function renderCard() {
  if (!selected) { cardEl.innerHTML = `<h3>全員一覽</h3><div class="meta">23 位角色、4 層樓。點任何一位小人看資料。</div>`; return; }
  const d = selected, r = d.role, dep = DEPTS.find(x => x.id === r.dept), st = d.state;
  const nm = st.k === 'sig' ? `招牌動作「${d.sig.n}」` : st.n;
  cardEl.innerHTML = `<h3>${r.name}</h3><div class="meta">${r.post}・${dep.name}${r.lead ? '・主管' : ''}</div>
    <div class="now"><span class="chip" style="background:${BASE[st.b].c}">${BASE[st.b].n}</span><span>${nm}</span></div>
    <div class="meta" id="cardWhere">現在在：${whereOf(d)}</div>
    <div class="arch">職場典型：${d.quirks.map(q => q.n).join('、') || '—'}${d.quirks[0] ? `　口頭禪「${d.quirks[0].say}」` : ''}<br>招牌動作：${d.sig.n}</div>${st.d ? `<div class="meta" style="margin-top:4px">${st.d}${st.effect ? `（${st.effect}）` : ''}</div>` : ''}
    ${(d.role.skills || []).length || (d.role.tools || []).length ? `<div class="kit">${(d.role.skills || []).length ? `<h5>專業</h5><div>${d.role.skills.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}${(d.role.tools || []).length ? `<h5>技能與工具</h5><div>${d.role.tools.map(x => `<span class="t">${esc(x)}</span>`).join('')}</div>` : ''}</div>` : ''}
    <div class="book"><h4>今天在大樓裡</h4><div id="diaryNow">${diaryHtml(d)}</div>${journalHtml(d)}</div>
    <div class="target"><button id="btnDesel">關閉</button></div>`;
  document.getElementById('btnDesel').onclick = () => select(null);
  d.diaryShown = d.diaryVer;
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function diaryHtml(d) {
  if (!d.diary.length) return '<p class="empty">還沒有紀錄</p>';
  return '<ul>' + d.diary.slice(-14).reverse().map(e => `<li><time>${e.t}</time>${esc(e.text)}</li>`).join('') + '</ul>';
}
// 工作日記（memory/journals/<角色>/）：npm run serve 時從 /data.json 讀；格式是「時間｜做了什麼｜當下小狀態｜下一步」
function journalHtml(d) {
  if (!d.journal || !d.journal.length) return live ? `<h4>工作日記</h4><p class="empty">這個月還沒有日記</p>` : '';   // 單獨開啟（預覽）時沒有日記資料就整段不顯示，不把開發說明露給觀眾
  const rows = [];
  d.journal.slice().reverse().forEach(l => {
    let m;
    if ((m = l.match(/^## (\d{4}-\d{2}-\d{2})/))) rows.push(`<li class="day">${m[1]}</li>`);
    else if ((m = l.match(/^- (\d{2}:\d{2})｜(.*)$/))) { const [what, mood, next] = m[2].split('｜'); rows.push(`<li><time>${m[1]}</time>${esc(what)}${mood ? `<small>心情：${esc(mood)}${next ? `　下一步：${esc(next)}` : ''}</small>` : ''}</li>`); }
    else if ((m = l.match(/^### (.*)$/))) rows.push(`<li class="dec">決策｜${esc(m[1])}</li>`);
    else if ((m = l.match(/^- 決定：(.*)$/))) rows.push(`<li class="dec2">決定：${esc(m[1].replace(/\*/g, ''))}</li>`);
  });
  return `<h4>工作日記</h4><ul>${rows.slice(0, 30).join('')}</ul>`;
}
function renderLib() {
  if (!DEBUG) { libEl.innerHTML = ''; return; }
  const groups = { working: [], waiting: [], done: [], error: [] };
  STATES.forEach(s => groups[s.b].push(s));
  const btn = s => {
    const nm = s.k === 'sig' ? (selected ? `招牌：${selected.sig.n}` : '職業招牌動作（各不同）') : s.n;
    const cur = selected && selected.state.k === s.k ? ' cur' : '';
    const sub = [s.kind, symbolsOf(s)].filter(Boolean).join('・');
    return `<button class="st${cur}" data-k="${s.k}" title="${s.d || s.say || ''}">${nm}<small>${sub}</small></button>`;
  };
  libEl.innerHTML = `<div class="meta" style="color:var(--muted);font-size:12px;margin-top:6px">測試用狀態圖鑑（網址加 ?debug 才會出現）。</div>` +
    Object.entries(groups).map(([b, list]) => `<h4><span style="background:${BASE[b].c}"></span>${BASE[b].n}</h4><div class="grid">${list.map(btn).join('')}</div>`).join('');
  libEl.querySelectorAll('.st').forEach(b => b.onclick = () => { const k = b.dataset.k; if (selected) setState(selected, k); else dolls.forEach(d => setState(d, k)); renderLib(); });
}
const FXNAME = { sweat: '汗滴', sweat2: '', vein: '青筋', star: '星星', sparkle: '閃光', sparkle2: '', bulb: '燈泡', q: '問號', q2: '', ex: '驚嘆號', exq: '!?', heart: '愛心', heart2: '', zzz: 'Zzz', smoke: '冒煙', raincloud: '烏雲', rain: '下雨', gloomcloud: '低氣壓', soul: '靈魂出竅', ghost: '幽靈', note: '音符', crack: '裂痕', flame: '火焰', focus: '集中線', speed: '速度線', glint: '反光', dots: '…', coin: '金幣', impact: '衝擊', splash: '潑墨', steam: '熱氣', steam2: '', loading: '轉圈', redx: '紅叉', paper: '版本號', confetti: '彩帶', flower: '小花', puff: '噴氣', halo: '光環', poof: '咻', num: '數數', gloom: '陰沉線', darkaura: '黑氣', orbitstars: '金星繞頭', nosebubble: '鼻涕泡', glint2: '', sticky: '便利貼', sticky2: '', sticky3: '', cards: '撲克牌', angel: '天使', devil: '惡魔', drool: '口水', whisper: '竊竊私語', crackle: '喀啦', redcircle: '紅圈', mushroom: '蘑菇', mushroom2: '', bigsweat: '大汗滴', menacing: '轟轟轟', menacing2: '', leaf: '落葉', ash: '灰燼' };
function symbolsOf(s) { const a = (s.k === 'sig' ? [] : s.fx.map(f => FXNAME[f]).filter(Boolean)); if (s.stone) a.push('石化'); if (s.white) a.push('燃燒變白'); if (s.squash) a.push('Q版壓縮'); return [...new Set(a)].slice(0, 3).join('・'); }

const btnAuto = document.getElementById('btnAuto');
btnAuto.onclick = () => { autonomy = !autonomy; btnAuto.classList.toggle('on', autonomy); };
document.getElementById('btnShuffle').onclick = () => { dolls.forEach(d => setState(d, randomStateFor(d))); renderLib(); };
const btnSide = document.getElementById('btnSide');
btnSide.onclick = () => { btnSide.classList.toggle('on'); side.classList.toggle('closed', !btnSide.classList.contains('on') && !selected); };

function randomStateFor(d, base) {
  let pool = [];
  STATES.forEach(s => { if (['walk', 'away', 'ghost'].includes(s.seat) || s.k === 'idle' || s.k === 'absent' || s.kind === '互動' || s.kind === '運動') return; pool.push(s.k); });
  if (!base && window.OFFICE_REALISM && OFFICE_REALISM.gym && OFFICE_REALISM.gym.choose) { const gk = OFFICE_REALISM.gym.choose(d, ENV, now()); if (gk) return gk; }   // 要不要去健身房、練什麼：每個人依自己的作息、疲勞、喜好決定
  d.quirks.forEach(q => q.fav.forEach(k => { if (SBY[k]) pool.push(k, k, k); }));
  ['focus', 'focus', 'focus', 'headphones', 'sig'].forEach(k => pool.push(k));
  const add = (ks, n) => ks.forEach(k => { if (SBY[k]) for (let i = 0; i < n; i++) pool.push(k); });   // 依台灣的時段與季節
  ({ 清晨: () => add(['coffee-first', 'stretch'], 6), 中午: () => add(['onigiri', 'instant-noodles', 'pineapple-cake', 'x-chicken', 'nap-drool'], 5), 下午: () => add(['boba', 'x-pudding'], 2),
     晚上: () => add(['energy-drink', 'soul-leaving', 'instant-noodles'], 4), 凌晨: () => add(['snot-bubble', 'nap-drool', 'chairs-bed', 'soul-leaving'], 6), 上午: () => 0 })[ENV.period]();
  if (ENV.season === '夏') add(['boba'], 4); if (ENV.season === '冬') add(['oden', 'instant-noodles', 'coffee-first'], 3);
  if (base) { pool = pool.filter(k => SBY[k].b === base); if (!pool.length) return null; }
  if (!base && d.quirks.some(q => q.id === 'mysterious-senior') && Math.random() < 0.25) return 'x-vanish';
  return pick(pool);
}

/* 看板資料（npm run serve 時有 /data.json）：主狀態＋小狀態 → 子狀態；之後同一個主狀態裡自己換花樣 */
function mapStudioState(s) {
  const m = s?.state?.mood || {}, status = s?.state?.status;
  if (m.kind === 'suspended' || m.pose === 'absent') return 'absent';
  if (m.id && SBY[m.id] && (!status || SBY[m.id].b === status)) return m.id;
  if (m.pose) { const hit = STATES.find(x => x.pose === m.pose && (!status || x.b === status)) || STATES.find(x => x.pose === m.pose); if (hit) return hit.k; }
  return { working: 'focus', waiting: 'idle', done: 'stretch', error: 'sweat' }[status] || null;
}
let live = false; const liveKey = {};
async function loadStudio() {
  if (!/^https?:/.test(location.protocol)) return;
  try {
    const r = await fetch('/data.json', { cache: 'no-store' }); if (!r.ok) { if (!live) clearInterval(studioPoll); return; } const data = await r.json();   // 預覽（沒有 npm run serve）時沒有 data.json：試一次就停，不每 15 秒刷一次 404
    const roles = data.roles || data.office?.roles || [];
    if (!roles.length) return;
    live = true;
    roles.forEach(x => {
      const d = dolls.find(d => d.role.id === x.id); if (!d) return;
      if (Array.isArray(x.quirks) && x.quirks.length) d.quirks = x.quirks.filter(q => TROPES[q]).map(q => ({ id: q, ...TROPES[q] }));
      if (Array.isArray(x.journal)) d.journal = x.journal;
      const k = mapStudioState(x); if (!k || liveKey[x.id] === k) return;
      liveKey[x.id] = k; d.liveBase = SBY[k].b; d.liveAbsent = k === 'absent'; if (d.event) endEvent(d.event); setState(d, k, { note: '看板更新' });
    });
    if (DEBUG) renderLib();
  } catch (e) { /* 單獨開啟時沒有資料，維持自主上演 */ }
}
const studioPoll = setInterval(loadStudio, 15000);

/* ===================== 啟動 ===================== */
buildTextures(); buildTextures2(); buildTextures3(); if (window.OFFICE_EXT && OFFICE_EXT.textures) OFFICE_EXT.textures(EXT_H); buildBuilding(); layout(); buildNav(); if (window.OFFICE_REALISM) OFFICE_REALISM.ctx = { camera, controls, LAYOUT, get FACADE() { return FACADE; }, get focus() { return focus; }, P, findRoom, FLOORS, navGrids, navFree, nearestFree, navPt, ELEV, now, rand, dolls, STATES, SBY, setState, joinEvent, endEvent, after, feed, logDiary, isFree, onDuty, ENV, WCLK, hm, floorGroups, floorY };
buildFacade(); buildOutdoorNav(); refreshVis(); scene.add(fallPts);
try { buildRealEnv(); const allDolls = new Set(); dolls.forEach(d => { allDolls.add(d.body); if (d.deskProp) allDolls.add(d.deskProp); Object.values(d.extra || {}).forEach(x => allDolls.add(x)); }); FLOORS.forEach(fl => { realify(fl.g, new Set([...allDolls, SAND && SAND.group].filter(Boolean))); buildDownlights(fl, fl.g); }); } catch (e) { console.warn('寫實材質載入失敗', e); }
FLOORS.forEach((fl, fi) => {    // 合併不會動的東西：小人、會切換顯示的道具、柱子另外處理
  const skip = new Set([fl.pillars, siteG, SAND && SAND.group]); dolls.forEach(d => { if (d.fi === fi) { skip.add(d.body); skip.add(d.deskProp); Object.values(d.extra).forEach(x => skip.add(x)); } });
  mergeStatic(fl.g, skip); if (fl.pillars) mergeStatic(fl.pillars, new Set());
});
if (siteG) mergeStatic(siteG, new Set());   // 地面另外合併，剖面時才能整組藏起來
const OPENING = ['focus', 'fired-up', 'peek-boss', 'snot-bubble', 'boba', 'meeting-room', 'highest-praise', 'sig', 'sweat', 'glasses-glint', 'energy-drink', 'mobile-game', 'red-circles', 'sparkle', 'soul-leaving', 'whiteboard', 'sig', 'mushroom-corner', 'instant-noodles', 'stone', 'angel-devil', 'pantry-gossip', 'rooftop-cat'];
dolls.forEach((d, i) => setState(d, OPENING[i % OPENING.length], { instant: true }));
setState(dolls.find(d => d.role.id === 'gatekeeper'), 'sig', { instant: true });
setState(dolls.find(d => d.role.id === 'boss'), 'x-darksmile', { instant: true });
applyEnv(true);
dolls.forEach(d => { if (!onDuty(d)) setState(d, 'off-work', { instant: true }); });   // 依現在的台灣時間決定誰還在公司
dolls.forEach(d => { d.sayUntil = d.say.dataset.empty ? 0 : now() + rand(1.5, 6); });
{ const v = viewFor(null); controls.target.copy(v.target); controls.zoom = v.zoom; }
side.classList.toggle('closed', !DEBUG); btnSide.classList.toggle('on', DEBUG);
setFocus(null); tween = null;
resize(); renderCard(); renderLib(); loadStudio();

/* ===================== 全自動：乾淨畫面＋自動運鏡 =====================
 * Quan 的規則：進 3D 畫面只留場景，不要滿畫面按鈕；輕點空白處才叫出控制，6 秒自己收。
 * 一陣子沒人碰，鏡頭自己慢慢轉、輪流帶去看：整棟 → 1F 大廳的夜航沙盤 → 有人在的樓層 → 整棟。
 * ?ui 控制一直顯示；?still 關掉自動運鏡（截圖用）。
 */
const CLEAN = !QS.has('ui'); if (CLEAN) document.body.classList.add('clean');
let uiT = 0;
function showUI() { if (!CLEAN) return; document.body.classList.add('ui'); uiT = 6; uiAt = performance.now(); }
let uiAt = 0;   // 用真實時間算幾秒後收起（畫面很卡時 dt 被限制在 0.1，舊寫法會拖很久才收）
['.hud', '#floors', '#feed'].forEach(q => { const n = document.querySelector(q); if (n) ['pointerdown', 'input', 'wheel'].forEach(ev => n.addEventListener(ev, () => { if (document.body.classList.contains('ui')) { uiT = 6; uiAt = performance.now(); } }, { passive: true })); });
const AUTO = { idle: 0, step: -1, next: 0, on: !QS.has('still') && !QS.has('shot') };
['pointerdown', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, () => { AUTO.idle = 0; AUTO.step = -1; }, { passive: true }));
function busyFloor() { const n = FLOORS.map((f, i) => dolls.filter(d => d.fi === i && !d.hidden && !d.riding).length); let b = -1, bi = GF; n.forEach((v, i) => { if (FLOORS[i].roof) return; const k = v + Math.random() * 2; if (k > b) { b = k; bi = i; } }); return bi; }
function autoTick(dt) {
  if (uiT > 0 && performance.now() - uiAt > uiT * 1000) { uiT = 0; document.body.classList.remove('ui'); }
  if (!AUTO.on || selected || tween && AUTO.step < 0 || (window.OPENWORLD && OPENWORLD.active)) return;
  AUTO.idle += dt; if (AUTO.idle < (AUTO.step < 0 ? 14 : 0)) return;
  if (AUTO.cue && (AUTO.cue.t -= dt) <= 0) { const c = AUTO.cue; AUTO.cue = c.next || null; c.fn(); }   // 一個鏡頭裡的第二拍、第三拍
  if (!tween && !AUTO.hold) controls.az += dt * 0.035;         // 慢慢繞著轉
  if ((AUTO.next -= dt) > 0) return;
  AUTO.step = (AUTO.step + 1) % 6; AUTO.next = AUTO.step === 1 ? 18 : AUTO.step === 2 ? 17 : AUTO.step === 4 ? 20 : 15; AUTO.cue = null; AUTO.hold = 0;
  if (AUTO.step === 0) setFocus(null);
  else if (AUTO.step === 1 && SAND) { setFocus(SAND.fi); const w = SAND.group.getWorldPosition(new T.Vector3()); goTo({ target: new T.Vector3(w.x, floorY(SAND.fi) + 0.95, w.z), zoom: 3.2, pol: 0.86 }, 2.2); }
  else if (AUTO.step === 2) planReveal(busyFloor());
  else if (AUTO.step === 4) craneDown();
  else setFocus(null);
}
/* 2026-11-24 學參考影片的兩個運鏡（自己的節奏）：
 *  平面→立體：先從正上方看整層像一張平面圖，停一拍讓人看懂格局，再慢慢倒下成斜俯的立體剖面，順便轉 20°。
 *  緩降推近：只在外觀、晚上或下雨時。從高處看大樓入口，十幾秒慢慢降低、推近，像空拍機落下，最後停在入口雨遮的暖光前。 */
function planReveal(fi) {
  setFocus(fi); const v = viewFor(fi), az = controls.az;
  goTo({ ...v, pol: 0.05, az }, 1.8); AUTO.hold = 1;
  AUTO.cue = { t: 3.6, fn: () => goTo({ pol: 0.92, az: az + 0.35, zoom: v.zoom * 1.12 }, 5.5), next: { t: 5.6, fn: () => { AUTO.hold = 0; } } };
}
function craneDown() {
  const wet = window.WEATHER && WEATHER.rain > 0.05;
  if (LAYOUT.mode !== 'ext' || !(ENV.night > 0.5 || wet)) { setFocus(null); AUTO.next = 15; return; }
  setFocus(null); const v = viewFor(null), door = typeof SITE !== 'undefined' && SITE && SITE.door ? new T.Vector3(SITE.door.x, floorY(GF) + 2.2, SITE.door.z + 2) : v.target.clone();
  const az = controls.az + wrapA(0.25 - controls.az);
  goTo({ target: door.clone().add(new T.Vector3(0, 9, 0)), zoom: v.zoom * 1.5, pol: 0.42, az }, 2.4); AUTO.hold = 1;
  AUTO.cue = { t: 2.6, fn: () => goTo({ target: door, zoom: v.zoom * 3.1, pol: 1.12, az: az + 0.18 }, 14) };
}
const clock = new T.Clock(); let countT = 0, animT = 0;
const sv = new T.Vector3(), av = new T.Vector3(), UP = new T.Vector3(0, 0.62, 0);
function project(pos, elx, dy = 0) {
  sv.copy(pos).project(camera);
  const x = (sv.x * 0.5 + 0.5) * innerWidth, y = (-sv.y * 0.5 + 0.5) * innerHeight + dy;
  const vis = sv.z < 1 && x > -100 && x < innerWidth + 100 && y > -60 && y < innerHeight + 60;
  elx.style.display = vis ? '' : 'none'; if (vis) elx.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  return vis;
}
const camDir2 = new T.Vector3();
function occluded(p, fi) {   // 整棟時：頭頂到鏡頭之間有沒有上面的樓板
  if (focus != null || camDir2.y <= 0.01) return false;
  for (let k = fi + 1; k < FLOORS.length; k++) {
    const t = (floorGroups[k].position.y - 0.97 - p.y) / camDir2.y; if (t <= 0) continue;
    if (Math.abs(p.x + camDir2.x * t) < BW / 2 + 0.4 && Math.abs(p.z + camDir2.z * t) < BD / 2 + 0.4) return true;
  }
  return false;
}
/* ?perf=1 或 #perf：左上角小字顯示幀率、最慢一格、解析度、畫質檔、繪製數（給真手機實測截圖用，平常不出現） */
const PERF = /[?&]perf=1/.test(location.search) || location.hash === '#perf';   // 預覽頁不帶查詢字串，用 #perf 也可以
const PSTAT = { ms: [], hud: null, t: 0 };
function perfHud(dt) {
  PSTAT.ms.push(dt * 1000); if (PSTAT.ms.length > 120) PSTAT.ms.shift();
  if ((PSTAT.t += dt) < 0.5) return; PSTAT.t = 0;
  if (!PSTAT.hud) { PSTAT.hud = document.createElement('div'); PSTAT.hud.id = 'perfHud'; PSTAT.hud.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99;font:11px/1.35 ui-monospace,monospace;color:#e8ffe8;background:rgba(10,14,20,.62);padding:4px 6px;border-radius:6px;pointer-events:none;white-space:pre'; document.body.appendChild(PSTAT.hud); }
  const a = PSTAT.ms, avg = a.reduce((x, y) => x + y, 0) / a.length, worst = Math.max(...a), i = renderer.info.render;
  PSTAT.hud.textContent = `${(1000 / avg).toFixed(0)} fps  最慢 ${worst.toFixed(0)} ms\n${GFX.lite ? 'lite 手機檔' : GFX.lvl}${GFX.gov ? ' 再降' + GFX.gov : ''}  解析度 ${renderer.getPixelRatio()}\n繪製 ${i.calls}  三角形 ${(i.triangles / 1000).toFixed(0)}k`;
}
let shadowTick = 0, lastNear = null; const olV = new T.Vector3();
// 太卡就自動降解析度（每 3 秒看一次平均幀率），順了再慢慢升回來
const fps = { acc: 0, n: 0, dpr: GFX.dpr };
function adaptRes(dt) {
  fps.acc += dt; fps.n++; if (fps.acc < 3) return;
  const f = fps.n / fps.acc; fps.acc = 0; fps.n = 0;
  let d = fps.dpr; if (f < 28 && d > GFX.minDpr) d = Math.max(GFX.minDpr, d - 0.25); else if (f > 55 && d < GFX.dpr) d = Math.min(GFX.dpr, d + 0.25);
  if (d !== fps.dpr && !document.hidden) { fps.dpr = d; renderer.setPixelRatio(d); resize(); }
  // 解析度已經降到底還是低於 24 幀：再降一級（只降不升，避免著色器反覆重編造成頓一下）
  if (f < 24 && d <= GFX.minDpr && !document.hidden && GFX.gov < 2 && (GFX.lite || GFX.lvl !== 'high')) {
    GFX.gov++; fps.low = (fps.low || 0) + 1;
    if (GFX.gov === 1) { key.castShadow = false; renderer.shadowMap.needsUpdate = true; }   // 先關太陽即時陰影（腳下圓形影子還在）
    if (GFX.gov === 2) { GFX.pointCap = Math.min(GFX.pointCap, 2); GFX.outlineDist = Math.min(GFX.outlineDist, 4.5); LIGHT_BUDGET.focus = undefined; lastNear = null; }
  }
}
/* 只算看得到的樓層：three.js 預設每格把整棟 2 萬多個物件的位置矩陣全部重算一次；
 * 改成跳過整層藏起來的樓層（開放世界一次只顯示一層）。藏起來的物件要用時，getWorldPosition 會自己補算。 */
scene.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false;
  for (const c of this.children) {
    if (c === office) {
      if (c.matrixAutoUpdate) c.updateMatrix(); c.matrixWorld.multiplyMatrices(this.matrixWorld, c.matrix); c.matrixWorldNeedsUpdate = false;
      for (const k of c.children) if (k.visible || !floorGroups.includes(k)) k.updateMatrixWorld(true);
    } else c.updateMatrixWorld(true);
  }
};
/* 光源預算：每多一盞即時點光，畫面上每個像素都要多算一次（手機最吃這個）。
 * 樓層裡的細節燈（B1 燈管、道具燈籠、展示球）只在鏡頭進到那一層時才開；整棟遠看時只留每層的室內主燈與地下剖面燈。
 * 只在焦點換樓層時切換一次（three.js 會把光源數量不同的著色器各快取一份，不會每格重編）。 */
const LIGHT_BUDGET = { list: null, focus: undefined, tick: 0 };
const lbV = new T.Vector3();
function lightBudget() {
  if (LIGHT_BUDGET.focus === focus && LIGHT_BUDGET.list) { if (GFX.pointCap < Infinity && focus != null && ++LIGHT_BUDGET.tick % 45 === 0) lightCap(); return; }
  LIGHT_BUDGET.focus = focus;
  if (!LIGHT_BUDGET.list) { LIGHT_BUDGET.list = []; floorGroups.forEach((g, fi) => g.traverse(o => { if (o.isPointLight && !floorLights.includes(o)) LIGHT_BUDGET.list.push({ l: o, fi }); })); }
  LIGHT_BUDGET.list.forEach(e => { let o = e.l.parent; while (o && !floorGroups.includes(o)) o = o.parent; e.fi = o ? floorGroups.indexOf(o) : e.fi; e.l.visible = focus === e.fi; });   // 小人身上的燈籠會跟著人換樓層，所以每次重找所在樓層
  // 外觀模組照地下剖面的 6 盞燈：只有看整棟（剖面）時才有用；進到樓層或開放世界時關掉，不然每個像素都白算 6 盞
  if (FACADE && FACADE.ugLights) FACADE.ugLights.forEach(l => (l.visible = focus == null));
  if (GFX.pointCap < Infinity && focus != null) lightCap(true);
}
/* 手機 lite：同一層同時亮的細節點光最多 pointCap 盞，挑離鏡頭最近的；已亮的燈有 2 公尺優勢，走動時不會一直閃換。
 * 亮的盞數固定，three.js 不用重編著色器。 */
function lightCap(fresh) {
  const on = LIGHT_BUDGET.list.filter(e => e.fi === focus && (fresh || e.cand !== false));
  if (fresh) on.forEach(e => (e.cand = true));
  if (on.length <= GFX.pointCap) { on.forEach(e => (e.l.visible = true)); return; }
  on.forEach(e => { e.l.getWorldPosition(lbV); e.d = lbV.distanceTo(camera.position) - (e.l.visible && !fresh ? 2 : 0); });
  on.sort((a, b) => a.d - b.d).forEach((e, k) => (e.l.visible = k < GFX.pointCap));
}
function frame() {
  const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
  const pn = performance.now(); WCLK.ms += Math.min(pn - (WCLK.last ?? pn), 5000) * WCLK.speed; WCLK.last = pn;   // 世界時鐘用真實經過時間，畫面卡也不會慢
  const rate = DOLL_RATE[WCLK.speed] ?? 1, sdt = dt * rate, steps = Math.max(1, Math.ceil(rate));
  for (let k = 0; k < steps && rate > 0; k++) { simT += sdt / steps; const tk = now(); eventTick(tk); liftStep(sdt / steps); dolls.forEach(d => { think(d, tk); if (d.plan.length) stepNav(d, sdt / steps); }); }
  animT += sdt; const tn = now();
  stepTween(dt);
  dolls.forEach(d => { if (focus != null && d.fi !== focus && !d.riding && d !== selected) { d.stateT += sdt; return; } poseDoll(d, animT, sdt); });   // 別層的人看不到，只記時間不擺姿勢（想法、走路照常）
  stepGlows(dt); stepLayout(dt);
  updateCamera(); updateCutWalls(); lightBudget();
  if (window.OFFICE_EXT && OFFICE_EXT.tick) OFFICE_EXT.tick(t, dt);
  if (window.OFFICE_REALISM) OFFICE_REALISM.tick(t, dt, focus);
  if (SAND && deepVisible(SAND.group)) SAND.tick(dt, taipei().h);
  sandCardTick(dt); autoTick(dt); chefTick(t, dt);
  if (FACADE && FACADE.tick) FACADE.tick(t, dt);
  adaptRes(dt);
  if (++shadowTick % GFX.shadowEvery === 0 || tween) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  if (PERF) perfHud(dt);
  // 職位名牌一直顯示；對白是角色自己說的，說完就消失；被上面樓板擋住時先藏起來
  camDir2.subVectors(camera.position, controls.target).normalize();
  const far = controls.zoom < 0.55, nearNow = focus != null || controls.zoom > 0.6, cand = [], placed = [];
  dolls.forEach(d => {
    const anchor = d.head.getWorldPosition(av).add(UP);
    const onShow = focus != null && d.fi === focus && !d.hidden && !d.riding;   // 全棟時不顯示名牌與職位，點進那層才顯示
    if (!onShow) { d.tag.classList.add('hidden'); d.say.classList.add('hidden'); return; }
    sv.copy(anchor).project(camera);
    cand.push({ d, x: (sv.x * 0.5 + 0.5) * innerWidth, y: (-sv.y * 0.5 + 0.5) * innerHeight, z: sv.z });
  });
  // 名牌和對白不要疊在一起：離鏡頭近的先放，放不下的先藏
  const fits = (x0, y0, x1, y1) => { if (x1 < 0 || x0 > innerWidth || y1 < 0 || y0 > innerHeight) return false; if (placed.some(r => x0 < r[2] && x1 > r[0] && y0 < r[3] && y1 > r[1])) return false; placed.push([x0, y0, x1, y1]); return true; };
  const put = (elx, x, y) => { elx.style.display = ''; elx.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; };
  cand.sort((a, b) => a.z - b.z).forEach(c => {
    const d = c.d, tw = far ? d.role.name.length * 10 + 18 : (d.role.post.length * 10 + d.role.name.length * 12 + 26), th = far ? 15 : 19;
    const tagOn = fits(c.x - tw / 2, c.y - th, c.x + tw / 2, c.y);
    d.tag.classList.toggle('hidden', !tagOn); if (tagOn) put(d.tag, c.x, c.y);
    let sayOn = nearNow && tagOn && !d.say.dataset.empty && d.arrived && tn < d.sayUntil;
    if (sayOn) { const len = d.say.textContent.length, sw = Math.min(far ? 130 : 170, len * (far ? 10 : 12) + 22), sh = Math.ceil(len * 12 / sw) * 17 + 12; sayOn = fits(c.x - sw / 2, c.y - th - 8 - sh, c.x + sw / 2, c.y - th - 6); }
    d.say.classList.toggle('hidden', !sayOn);
    if (sayOn) { d.say.classList.toggle('off', d.sayUntil - tn < 0.45); put(d.say, c.x, c.y - th - 7); }
  });
  labelsEl.classList.toggle('far', controls.zoom < 0.55);
  // 遠看時關掉描邊，省一半的繪製
  if (nearNow !== lastNear) { lastNear = nearNow; dolls.forEach(d => { d.olOn = undefined; d.outlines.forEach(o => (o.visible = nearNow)); }); }
  if (GFX.outlineDist < Infinity && nearNow && shadowTick % 12 === 0) dolls.forEach(d => { if (d.fi !== focus) return; const on = d.head.getWorldPosition(olV).distanceTo(camera.position) < GFX.outlineDist; if (d.olOn !== on) { d.olOn = on; d.outlines.forEach(o => (o.visible = on)); } });   // 手機 lite：遠處的人不畫描邊
  roomLabels.forEach(l => {
    const on = !!l.room && focus === l.floor;   // 全棟時不掛樓層牌，進到那層才顯示房間名
    l.el.classList.toggle('hidden', !on); if (on) { l.pos.copy(l.local); l.pos.y += floorGroups[l.floor].position.y; project(l.pos, l.el, 12); }
  });
  fallPts.visible = focus == null; if (fallPts.visible) stepFall(dt, t);   // 進到樓層裡就不顯示戶外的落葉雨點
  if (window.WEATHER && WEATHER.tick) { try { WEATHER.tick(dt, t); } catch (e) { /* 天氣出錯不影響場景 */ } }
  audioFrame(dt);
  countT += dt; if (countT > (WCLK.speed > 1 ? 0.25 : 1)) { countT = 0; applyEnv(); bookingTick(); liftFeed(); if (selected) { const w = document.getElementById('cardWhere'); if (w) w.textContent = '現在在：' + whereOf(selected); if (selected.diaryShown !== selected.diaryVer) { const dn = document.getElementById('diaryNow'); if (dn) dn.innerHTML = diaryHtml(selected); selected.diaryShown = selected.diaryVer; } } }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__navBlocked = (fi, p) => !navFree(navGrids[fi], p);
window.__wxHost = { GFX, get focus() { return focus; }, floorY, floorGroups, WALL_MAT, key, hemi, renderer, scene, ENV, dolls, speak, isFree, applyEnv, setFall, fallGeo, fallVel, fallMat, FALL_N, get fallKind() { return fallKind; },
  thunder() { if (!AC || AC.state !== 'running') return; const t = AC.currentTime; tone(t + 0.6, 46, 2.8, { type: 'sawtooth', vol: 0.07, lp: 160, slide: 0.6, wet: 0.7 }); tone(t + 0.5, 90, 0.9, { type: 'triangle', vol: 0.05, lp: 300, slide: 0.4, wet: 0.5 }); } };
window.__office = { joinEvent, endEvent, TALK, camera, GF, ELEV, isOutside, floorGroups, floorY, refreshVis, speak, feed, roomAt, navFree, nearestFree, navPt, placeOnFloor, liftCancel, whereOf, ENV, taipei, get FACADE() { return FACADE; }, get selected() { return selected; }, now: () => now(), solidOf, navSolid, SOLID: { C: SOLID_C, W: SOLID_W, H: SOLID_H }, get SAND() { return SAND; }, openSand: () => openSand(), LIFT, BOOK, WCLK, setSpeed, setLayout, get siteG() { return siteG; }, get SITE() { return SITE; }, navGrids, routePts, whereOf, NAV: { C: NAV_C, X0: NAV_X0, Z0: NAV_Z0, W: NAV_W, H: NAV_H }, LAYOUT, get occ() { return occ; }, GFX, PSTAT, get dpr() { return renderer.getPixelRatio(); }, renderer, scene, sim(sec) { for (let k = 0; k < sec / 0.05; k++) { simOff += 0.05; const tn = now(); eventTick(tn); liftStep(0.05); dolls.forEach(d => { think(d, tn); if (d.plan.length) stepNav(d, 0.05); }); } }, dolls, setState, STATES, select, controls, resetView, setFocus, rotateBy, goTo, FLOORS, get focus() { return focus; }, get audio() { return AC; }, music: () => DECKS.map(a => ({ n: a.f, paused: a.paused, t: +a.currentTime.toFixed(1), v: +a.v.toFixed(2), err: a.error && a.error.code, unlocked: a.unlocked })) };
})();
