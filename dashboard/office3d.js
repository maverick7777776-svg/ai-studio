/* 浮渠城・瀾市 工作室：3D 等角辦公室預覽
 * 全部由程式組出來（Three.js r160.1 UMD，放在 vendor/，file:// 可直接開）。
 * 沒有用任何外部模型或圖檔；漫畫符號與表情都是 canvas 即時畫的。
 */
(function () {
'use strict';
const T = THREE;

/* ===================== 角色名冊（23 位） ===================== */
const DEPTS = [
  { id: 'project', name: '專案部', color: 0x8cc3ee, css: '#8cc3ee', col: 0, row: 0 },
  { id: 'direct', name: '老闆直屬', color: 0xe8c36a, css: '#e8c36a', col: 1, row: 0 },
  { id: 'rnd', name: '研發部', color: 0x6fd3b8, css: '#6fd3b8', col: 2, row: 0 },
  { id: 'quality', name: '品質部', color: 0x9a7bd6, css: '#9a7bd6', col: 0, row: 1 },
  { id: 'design', name: '設計內容部', color: 0xf0a3c0, css: '#f0a3c0', col: 1, row: 1 },
  { id: 'intel', name: '帳與情報部', color: 0xe6b56b, css: '#e6b56b', col: 2, row: 1 },
];
const C = {
  cream: 0xf4ecdc, cream2: 0xe8dbc2, wall: 0xf7f0e3, black: 0x2a2731, ink: 0x1d1b22, purple: 0x9a7bd6, lav: 0xc9b5f3,
  skin: 0xf9dccb, gold: 0xe8c36a, white: 0xfbf8f2, sage: 0x9cbfa5, sage2: 0x7fa58c, wood: 0xc99b6d, wood2: 0x9c7250,
  teal: 0x46d9c0, grey: 0x8b8796, pink: 0xf3a6c4, brown: 0x6e4b3b, silver: 0xc9ccd6, red: 0xe35d6a, sky: 0x9cc7f0,
};
// hair: spiky/bob/long/bun/short ； outfit: jacket/hoodie/robe ； hat: 頭上配件 ； glasses ； prop: 招牌道具
const ROLES = [
  { id: 'boss', name: '城舵公', post: '老闆', dept: 'direct', lead: 1, hair: 'spiky', hc: C.ink, outfit: 'jacket', top: C.black, hat: 'captain', prop: 'wheel' },
  { id: 'secretary', name: '掌燈書記', post: '秘書', dept: 'direct', hair: 'bun', hc: C.ink, outfit: 'hoodie', top: C.cream, glasses: 1, prop: 'lantern' },
  { id: 'awakener', name: '點靈師', post: '工作室管理', dept: 'direct', lead: 1, hair: 'long', hc: C.lav, outfit: 'robe', top: C.purple, prop: 'orb' },
  { id: 'manager', name: '排舟令官', post: '專案經理', dept: 'project', lead: 1, hair: 'short', hc: C.ink, outfit: 'jacket', top: C.purple, hat: 'cap', prop: 'flag' },
  { id: 'product', name: '問舟人', post: '產品經理', dept: 'project', hair: 'bob', hc: C.ink, outfit: 'hoodie', top: C.white, prop: 'qsign' },
  { id: 'proposal', name: '迎港使', post: '提案顧問', dept: 'project', hair: 'short', hc: C.brown, outfit: 'jacket', top: C.cream, prop: 'scroll' },
  { id: 'support', name: '渡口守', post: '客服', dept: 'project', hair: 'bob', hc: C.purple, outfit: 'hoodie', top: C.cream, hat: 'headset', prop: 'mug' },
  { id: 'architect', name: '渠圖師', post: '架構師', dept: 'rnd', lead: 1, hair: 'spiky', hc: C.grey, outfit: 'jacket', top: C.black, glasses: 1, prop: 'blueprint' },
  { id: 'frontend', name: '帆面匠', post: '前端工程師', dept: 'rnd', hair: 'spiky', hc: C.ink, outfit: 'hoodie', top: C.lav, hat: 'bandana', prop: 'sail' },
  { id: 'builder', name: '龍骨匠', post: '後端工程師', dept: 'rnd', hair: 'short', hc: C.ink, outfit: 'hoodie', top: C.black, hat: 'hardhat', prop: 'wrench' },
  { id: 'gatekeeper', name: '千渠閘印師', post: '守門員', dept: 'quality', lead: 1, hair: 'long', hc: C.ink, outfit: 'robe', top: C.black, hat: 'tall', prop: 'seal' },
  { id: 'inventory', name: '點艙師', post: '盤點員', dept: 'quality', hair: 'bun', hc: C.brown, outfit: 'hoodie', top: C.cream, prop: 'clipboard' },
  { id: 'verifier', name: '照艙鏡師', post: '核驗員', dept: 'quality', hair: 'bob', hc: C.white, outfit: 'jacket', top: C.purple, monocle: 1, prop: 'mirror' },
  { id: 'tester', name: '試水匠', post: '測試員', dept: 'quality', hair: 'spiky', hc: C.brown, outfit: 'hoodie', top: C.white, hat: 'goggles', prop: 'flask' },
  { id: 'reviewer', name: '驗木師', post: '審查員', dept: 'quality', hair: 'short', hc: C.ink, outfit: 'jacket', top: C.black, glasses: 1, prop: 'magnifier' },
  { id: 'legal', name: '契紋師', post: '合約與法遵', dept: 'quality', hair: 'long', hc: C.brown, outfit: 'robe', top: C.cream, glasses: 1, prop: 'scroll' },
  { id: 'ux', name: '描舷師', post: '體驗設計師', dept: 'design', lead: 1, hair: 'bob', hc: C.ink, outfit: 'jacket', top: C.cream, hat: 'beret', prop: 'pencil' },
  { id: 'artist', name: '紙紋師', post: '視覺設計師', dept: 'design', hair: 'spiky', hc: C.purple, outfit: 'hoodie', top: C.white, hat: 'bandana', prop: 'brush' },
  { id: 'copywriter', name: '吟籤人', post: '文案', dept: 'design', hair: 'long', hc: C.ink, outfit: 'hoodie', top: C.lav, prop: 'quill' },
  { id: 'growth', name: '放燈人', post: '成長行銷', dept: 'design', hair: 'bun', hc: C.purple, outfit: 'hoodie', top: C.cream, prop: 'skylantern' },
  { id: 'analyst', name: '數浪人', post: '資料分析師', dept: 'intel', lead: 1, hair: 'short', hc: C.white, outfit: 'jacket', top: C.black, glasses: 1, prop: 'chart' },
  { id: 'researcher', name: '遠望塔哨', post: '研究員', dept: 'intel', hair: 'spiky', hc: C.ink, outfit: 'hoodie', top: C.purple, hat: 'cap', prop: 'telescope' },
  { id: 'finance', name: '秤銀師', post: '財務分析師', dept: 'intel', hair: 'bob', hc: C.ink, outfit: 'jacket', top: C.cream, glasses: 1, prop: 'scale' },
];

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
  boss: ['smiling-dark-boss'], builder: ['overworked', 'caffeine-addict'], copywriter: ['chuuni'], finance: ['tsundere'], frontend: ['perfectionist'],
  gatekeeper: ['sharp-tongued-boss', 'rule-lawyer'], growth: ['hot-blooded', 'gossip-hub'], inventory: ['deadpan'], legal: ['rule-lawyer', 'deadpan'],
  manager: ['meeting-forever', 'caffeine-addict'], product: ['airhead-rookie'], proposal: ['hot-blooded'], researcher: ['slacker-pro'], reviewer: ['rule-lawyer'],
  secretary: ['gossip-hub', 'snack-hoarder'], support: ['overworked'], tester: ['doom-sayer'], ux: ['plant-whisperer', 'perfectionist'], verifier: ['tsundere'],
};

/* 各職業招牌動作 */
const SIG = {
  boss: { n: '一舵定航', say: '全員，轉舵！', m: 'turn', fx: ['focus', 'sparkle'], bubble: 'shout' },
  secretary: { n: '掌燈照案', say: '這份我替您標好重點了。', m: 'raise', fx: ['sparkle'] },
  awakener: { n: '點靈', say: '醒來吧，新同事。', m: 'raise', fx: ['focus', 'sparkle', 'sparkle2'] },
  manager: { n: '揮旗排舟', say: '第三艘，出發！', m: 'wave', fx: ['speed'], bubble: 'shout' },
  product: { n: '問到底', say: '所以使用者真正要的是？', m: 'point', fx: ['q', 'q2'] },
  proposal: { n: '迎港一揖', say: '這是為您量身打造的方案。', m: 'bow', fx: ['sparkle'] },
  support: { n: '熱線不打烊', say: '您好～渡口守為您服務♪', m: 'headset', fx: ['note', 'heart'] },
  architect: { n: '推眼鏡', say: '這個架構……有破綻。', m: 'glasses', fx: ['glint', 'focus'] },
  frontend: { n: '揚帆一刷', say: '畫面，換新帆！', m: 'sweep', fx: ['speed', 'sparkle'] },
  builder: { n: '龍骨敲打', say: '鏘！鏘！再加固一層。', m: 'hammer', fx: ['impact', 'star'] },
  gatekeeper: { n: '一印千帆', say: '此舟，可入主河。', m: 'slam', fx: ['focus', 'impact'], bubble: 'shout' },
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
  { k: 'x-bsod', b: 'error', pose: 'slump', n: '當機沒存檔', say: '我……沒有存檔……', seat: 'chair', face: 'white', fx: ['soul', 'gloom'], screen: 'blue', extra: 1 },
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
function rbox(w, h, d, r = 0.06) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const g = new T.BoxGeometry(1, 1, 1, 8, 8, 8);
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

/* ===================== 漫畫符號貼圖（canvas 畫） ===================== */
function cvs(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; fn(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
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
};
const FW = 384, FH = 212;
function drawFace(x, f, blink, tt) {
  x.clearRect(0, 0, FW, FH);
  const ex = [FW * 0.335, FW * 0.665], ey = FH * 0.5, rx = 30, ry = 40;
  // 腮紅
  if (f.bl || f.red) {
    [FW * 0.2, FW * 0.8].forEach(cx => {
      x.fillStyle = f.red ? 'rgba(240,80,90,.45)' : 'rgba(255,130,160,.45)'; x.beginPath(); x.ellipse(cx, ey + 46, 30, 15, 0, 0, TAU); x.fill();
      if (f.bl === 2) { x.strokeStyle = 'rgba(220,70,110,.8)'; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(cx - 14 + i * 10, ey + 52); x.lineTo(cx - 6 + i * 10, ey + 38); x.stroke(); } }
    });
  }
  let e = f.e;
  if (blink && ['normal', 'side', 'fire', 'half', 'tired', 'teary'].includes(e)) e = 'closed';
  x.lineWidth = 7; x.strokeStyle = INK; x.fillStyle = INK;
  ex.forEach((cx, i) => {
    const s = i ? 1 : -1;
    switch (e) {
      case 'normal': case 'side': case 'fire': case 'teary': case 'half': case 'tired': case 'angry': {
        const look = e === 'side' ? 14 : 0;
        const g = x.createLinearGradient(0, ey - ry, 0, ey + ry);
        g.addColorStop(0, '#120f1a'); g.addColorStop(0.62, e === 'fire' ? '#7a2f10' : '#3a2a5c'); g.addColorStop(1, e === 'fire' ? '#ff9a3c' : '#8a6cc9');
        x.fillStyle = g; x.beginPath(); x.ellipse(cx + look, ey, rx, ry, 0, 0, TAU); x.fill();
        x.fillStyle = e === 'fire' ? '#ffe9a0' : '#fff';
        x.beginPath(); x.ellipse(cx + look - 10, ey - 15, 11, 13, 0, 0, TAU); x.fill();
        x.beginPath(); x.arc(cx + look + 10, ey + 16, 5, 0, TAU); x.fill();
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
    case 'wail': x.beginPath(); x.moveTo(mx - 20, my + 12); x.quadraticCurveTo(mx, my - 22, mx + 20, my + 12); x.closePath(); x.fillStyle = '#5a1a2a'; x.fill(); x.stroke(); break;
  }
  // 臉上的陰沉直線（漫畫「縦線」）
  if (f.gl) { x.strokeStyle = 'rgba(90,70,140,.55)'; x.lineWidth = 4; for (let i = 0; i < 12; i++) { const px = 60 + i * 23; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 50 + (i % 3) * 14); x.stroke(); } }
}

/* ===================== 場景 ===================== */
const stage = document.getElementById('stage');
const labelsEl = document.getElementById('labels');
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = T.SRGBColorSpace;
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);

const hemi = new T.HemisphereLight(0xbcd8ff, 0xf3e1c4, 1.05); scene.add(hemi);
const key = new T.DirectionalLight(0xffd29a, 2.6); key.position.set(-12, 22, 10); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 70 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
const fill = new T.DirectionalLight(0x9ec5ff, 0.7); fill.position.set(16, 8, 6); scene.add(fill);
const rim = new T.DirectionalLight(0xd9c8ff, 0.9); rim.position.set(6, 10, -18); scene.add(rim);

const ZW = 7.2, ZD = 6, GAP = 1.1;
const W = ZW * 3 + GAP * 2 + 1.4, D = ZD * 2 + GAP + 1.4;
const zoneCenter = (col, row) => new T.Vector3((col - 1) * (ZW + GAP), 0, (row - 0.5) * (ZD + GAP));
const DOOR = new T.Vector3((ZW + GAP) / 2, 0, -D / 2 + 0.15);
const office = new T.Group(); scene.add(office);

function buildOffice() {
  // 地台與地板
  const base = mesh(rbox(W + 0.6, 0.7, D + 0.6, 0.3), clay(C.cream2), 0, -0.36, 0, office);
  base.castShadow = false;
  const floor = mesh(rbox(W, 0.12, D, 0.06), clay(C.cream, { r: 0.9 }), 0, 0.0, 0, office); floor.castShadow = false;
  // 雲朵浮雕牆（後面與左邊）
  const wallMat = clay(C.wall, { r: 0.95 });
  const puff = (x, y, z, r, seed) => mesh(lumpy(sph(r, 22, 16), 0.07, 5, seed), wallMat, x, y, z, office);
  for (let i = 0; i <= 26; i++) { const x = -W / 2 + i * (W / 26); puff(x, 1.0 + Math.sin(i * 1.7) * 0.25, -D / 2 - 0.35, 1.0 + (i % 3) * 0.18, i); puff(x + 0.4, 2.3 + Math.sin(i * 2.3) * 0.35, -D / 2 - 0.55, 0.85 + (i % 2) * 0.25, i + 9); }
  for (let i = 0; i <= 14; i++) { const z = -D / 2 + i * (D / 14); puff(-W / 2 - 0.35, 1.0 + Math.sin(i * 1.3) * 0.2, z, 0.95 + (i % 3) * 0.15, i + 40); puff(-W / 2 - 0.55, 2.2 + Math.sin(i * 2.1) * 0.3, z + 0.3, 0.85 + (i % 2) * 0.2, i + 60); }
  mesh(rbox(W + 0.8, 3.2, 0.3, 0.12), wallMat, 0, 1.4, -D / 2 - 0.9, office);
  mesh(rbox(0.3, 3.2, D + 0.8, 0.12), wallMat, -W / 2 - 0.9, 1.4, 0, office);
  // 牆上的紫色愛心、金色星星、小紙條
  const hg = shapeGeo(heartShape(0.55), 0.08, 0.05), sg = shapeGeo(starShape(0.32), 0.06, 0.03);
  [[-9, 2.7], [-2.5, 3.0], [5.5, 2.6], [10.5, 3.1]].forEach(([x, y], i) => { const h = mesh(hg, fuzz(C.purple, C.lav), x, y, -D / 2 + 0.25, office); h.rotation.z = Math.PI + (i % 2 ? 0.2 : -0.2); });
  [[-6, 3.2], [0.8, 3.3], [8, 3.0], [-11.5, 2.4]].forEach(([x, y]) => mesh(sg, clay(C.gold, { r: 0.5, m: 0.3 }), x, y, -D / 2 + 0.2, office));
  [[-4, 2.0, '紙舟進主河'], [3, 2.2, '先各自寫，再看別人'], [9, 1.9, '異議要留紀錄']].forEach(([x, y, s]) => {
    const tex = cvs(256, 96, (c) => { c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#d8c9a8'; c.lineWidth = 6; c.strokeRect(3, 3, 250, 90); txt(c, s, 128, 50, s.length > 6 ? 26 : 34, '#5a4a6e', null, '"Noto Sans TC","WenQuanYi Zen Hei",cursive'); });
    const note = mesh(rbox(1.6, 0.6, 0.06, 0.03), [clay(C.cream), clay(C.cream), clay(C.cream), clay(C.cream), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 }), clay(C.cream)], x, y, -D / 2 + 0.25, office);
    note.rotation.z = rand(-0.08, 0.08);
  });
  // 出口門
  const door = new T.Group(); door.position.copy(DOOR); door.rotation.y = Math.PI / 2; office.add(door);
  mesh(rbox(0.25, 2.2, 0.25, 0.1), clay(C.black), 0, 1.1, -0.75, door); mesh(rbox(0.25, 2.2, 0.25, 0.1), clay(C.black), 0, 1.1, 0.75, door);
  mesh(rbox(0.3, 0.3, 1.8, 0.12), clay(C.black), 0, 2.3, 0, door);
  const dpanel = mesh(rbox(0.08, 2.0, 1.25, 0.05), clay(C.purple, { r: 0.7 }), 0.05, 1.05, 0, door);
  mesh(sph(0.06), clay(C.gold, { r: 0.3, m: 0.6 }), -0.03, 1.05, 0.42, door);
  // 盆栽、絨毛團、小木箱
  const plant = (x, z, s = 1) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); office.add(g);
    mesh(cyl(0.32, 0.25, 0.45), clay(C.cream2), 0, 0.28, 0, g); mesh(cyl(0.3, 0.3, 0.05), clay(C.brown), 0, 0.5, 0, g);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const l = mesh(lumpy(sph(0.17, 14, 10), 0.08, 9, i), clay(i % 2 ? C.sage : C.sage2, { r: 0.75 }), Math.cos(a) * 0.16, 0.66 + (i % 3) * 0.08, Math.sin(a) * 0.16, g); l.scale.set(1, 1.3, 1); }
    mesh(sph(0.14), clay(C.sage), 0, 0.86, 0, g);
  };
  plant(-W / 2 + 0.6, -D / 2 + 0.6, 1.3); plant(W / 2 - 0.6, -D / 2 + 0.6, 1.1); plant(-W / 2 + 0.6, D / 2 - 0.6, 1.0); plant(W / 2 - 0.7, D / 2 - 0.6, 1.2);
  plant(-ZW / 2 - GAP / 2, D / 2 - 0.7, 0.8); plant(ZW / 2 + GAP / 2, D / 2 - 0.7, 0.8);
  [[-W / 2 + 1.6, D / 2 - 0.5], [W / 2 - 1.8, -D / 2 + 0.5], [0, D / 2 - 0.4]].forEach(([x, z], i) => { const b = mesh(lumpy(sph(0.35, 18, 12), 0.18, 6, i), fuzz(C.purple, C.lav), x, 0.25, z, office); b.scale.set(1.3, 0.8, 1); });
  [[-W / 2 + 1.2, -D / 2 + 1.5], [W / 2 - 1.3, D / 2 - 1.6]].forEach(([x, z]) => { mesh(rbox(0.6, 0.45, 0.5, 0.06), clay(C.wood), x, 0.28, z, office); mesh(rbox(0.45, 0.35, 0.4, 0.06), clay(C.wood2), x + 0.05, 0.68, z, office); });
  // 部門地毯
  DEPTS.forEach(d => {
    const c = zoneCenter(d.col, d.row);
    const col = new T.Color(d.color).lerp(new T.Color(C.cream), 0.62);
    const rug = mesh(rbox(ZW, 0.05, ZD, 0.4), new T.MeshStandardMaterial({ color: col, roughness: 1 }), c.x, 0.07, c.z, office); rug.castShadow = false;
    const edge = mesh(rbox(ZW + 0.12, 0.03, ZD + 0.12, 0.45), new T.MeshStandardMaterial({ color: d.color, roughness: 0.9 }), c.x, 0.065, c.z, office); edge.castShadow = false;
  });
}

/* 書桌、椅子、筆電 */
function buildDesk(parent, lead) {
  const g = new T.Group(); parent.add(g);
  const w = lead ? 1.5 : 1.15;
  mesh(rbox(w, 0.07, 0.62, 0.03), clay(lead ? C.wood2 : C.wood, { r: 0.7 }), 0, 0.62, 0, g);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => mesh(rbox(0.07, 0.6, 0.07, 0.03), clay(C.black), sx * (w / 2 - 0.08), 0.3, sz * 0.22, g));
  if (lead) { mesh(rbox(w - 0.1, 0.32, 0.05, 0.02), clay(C.black), 0, 0.42, 0.28, g); mesh(rbox(0.3, 0.1, 0.03, 0.02), clay(C.gold, { r: 0.35, m: 0.6 }), 0, 0.52, 0.31, g); }
  // 筆電
  const lap = new T.Group(); lap.position.set(0.05, 0.66, -0.05); g.add(lap);
  mesh(rbox(0.5, 0.03, 0.34, 0.015), clay(C.silver, { r: 0.45, m: 0.3 }), 0, 0, 0, lap);
  const scr = new T.Group(); scr.position.set(0, 0.01, 0.16); scr.rotation.x = -0.25; lap.add(scr);
  mesh(rbox(0.5, 0.34, 0.025, 0.015), clay(C.silver, { r: 0.45, m: 0.3 }), 0, 0.17, 0, scr);
  const screenMat = new T.MeshStandardMaterial({ color: 0x0b1736, emissive: 0x2fd6bd, emissiveIntensity: 0.55, roughness: 0.5 });
  const sm = mesh(new T.PlaneGeometry(0.44, 0.28), screenMat, 0, 0.17, -0.014, scr); sm.rotation.y = Math.PI; sm.castShadow = false;
  mesh(new T.CircleGeometry(0.035, 16), clay(C.teal, { e: C.teal, ei: 0.8 }), 0, 0.18, 0.014, scr);
  return { g, screenMat };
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
  return [capTop, back];
}

/* ===================== 小人 ===================== */
const dolls = [];
function buildDoll(role, deskPos, deskRotY) {
  const d = { role, sig: SIG[role.id], quirks: (QUIRKS[role.id] || []).map(q => ({ id: q, ...TROPES[q] })), phase: hashStr(role.id) * 10, meshes: [] };
  const station = new T.Group(); station.position.copy(deskPos); station.rotation.y = deskRotY; office.add(station);
  d.station = station;
  const desk = buildDesk(station, role.lead); desk.g.position.set(0, 0, 0.55); d.screenMat = desk.screenMat;
  const chair = buildChair(station); d.chair = chair;
  const deskProp = buildProp(role.prop); deskProp.scale.setScalar(0.85); deskProp.position.set(-0.42 - (role.lead ? 0.15 : 0), 0.82, 0.55); station.add(deskProp);
  if (role.prop === 'skylantern' || role.prop === 'orb') deskProp.position.y = 1.05;
  if (role.prop === 'wheel') { deskProp.rotation.x = -0.6; deskProp.position.y = 0.9; }
  d.deskProp = deskProp;

  const root = new T.Group(); station.add(root); d.root = root;
  const legL = new T.Group(), legR = new T.Group(); legL.position.set(-0.12, 0.32, 0); legR.position.set(0.12, 0.32, 0); root.add(legL, legR); d.legL = legL; d.legR = legR;
  [legL, legR].forEach(l => { mesh(cap(0.1, 0.14), clay(C.ink), 0, -0.15, 0, l); const sh = mesh(sph(0.11, 14, 10), clay(C.cream, { r: 0.6 }), 0, -0.29, 0.04, l); sh.scale.set(1, 0.65, 1.35); });
  const torso = new T.Group(); torso.position.y = 0.32; root.add(torso); d.torso = torso;
  // 身體
  if (role.outfit === 'robe') { mesh(cyl(0.22, 0.36, 0.5, 24), clay(role.top), 0, 0.14, 0, torso); mesh(sph(0.23, 20, 14), clay(role.top), 0, 0.36, 0, torso); mesh(cyl(0.05, 0.05, 0.5, 8), clay(C.gold, { r: 0.4, m: 0.4 }), 0, 0.16, 0.27, torso).scale.set(1, 1, 0.5); }
  else {
    const body = mesh(sph(0.3, 24, 18), clay(role.top), 0, 0.2, 0, torso); body.scale.set(1, 1.05, 0.88);
    if (role.outfit === 'jacket') {
      const shirt = mesh(sph(0.2, 20, 14), clay(C.white), 0, 0.2, 0.12, torso); shirt.scale.set(0.8, 1.15, 0.8);
      const chain = mesh(new T.TorusGeometry(0.1, 0.012, 6, 20, Math.PI), clay(C.silver, { m: 0.8, r: 0.35 }), 0, 0.34, 0.22, torso); chain.rotation.z = Math.PI; chain.rotation.x = -0.4;
    } else { const pk = mesh(rbox(0.3, 0.1, 0.06, 0.03), clay(role.top), 0, 0.06, 0.25, torso); }
  }
  // 紫色絨毛領（參考圖的黑外套紫絨毛內裡）
  mesh(lumpy(new T.TorusGeometry(0.2, 0.085, 12, 28), 0.12, 14, d.phase), fuzz(role.outfit === 'robe' ? C.lav : C.purple, C.lav), 0, 0.44, 0, torso).rotation.x = Math.PI / 2;
  // 手臂
  const arm = (s) => {
    const a = new T.Group(); a.position.set(s * 0.29, 0.38, 0); torso.add(a);
    mesh(cap(0.08, 0.17), clay(role.top), 0, -0.14, 0, a);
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
  const fc = document.createElement('canvas'); fc.width = FW; fc.height = FH;
  d.faceCtx = fc.getContext('2d'); d.faceTex = new T.CanvasTexture(fc); d.faceTex.colorSpace = T.SRGBColorSpace; d.faceTex.anisotropy = 4;
  const faceGeo = new T.SphereGeometry(0.424, 40, 20, Math.PI / 2 - Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.3, Math.PI * 0.42);
  d.faceMat = new T.MeshStandardMaterial({ map: d.faceTex, transparent: true, roughness: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = mesh(faceGeo, d.faceMat, 0, 0, 0, head); face.castShadow = false; face.renderOrder = 2;
  buildHair(role.hair, role.hc, head, d.phase);
  if (role.hat) { const hg = new T.Group(); head.add(hg); buildHat(role.hat, hg); }
  if (role.glasses) { [-0.15, 0.15].forEach(x => mesh(new T.TorusGeometry(0.1, 0.014, 8, 24), clay(C.ink, { r: 0.3 }), x, 0.0, 0.41, head)); mesh(cyl(0.01, 0.01, 0.08, 6), clay(C.ink), 0, 0.02, 0.43, head).rotation.z = Math.PI / 2; }
  if (role.monocle) { mesh(new T.TorusGeometry(0.11, 0.016, 8, 24), clay(C.gold, { m: 0.6, r: 0.3 }), 0.15, 0, 0.42, head); }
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
  root.traverse(o => { if (o.isMesh) { o.userData.doll = d; d.meshes.push(o); o.userData.mat = o.material; } });
  station.traverse(o => { if (o.isMesh) o.userData.doll = d; });
  // 位置資訊（station 座標）
  d.seatPos = new T.Vector3(0, 0, 0);
  d.standPos = new T.Vector3(0.78, 0, 0.05);
  // 標籤
  d.tag = document.createElement('div'); d.tag.className = 'tag'; d.tag.innerHTML = `<i></i>${role.name}`; labelsEl.appendChild(d.tag);
  d.say = document.createElement('div'); d.say.className = 'say'; labelsEl.appendChild(d.say);
  d.faceKey = ''; d.blinkUntil = 0; d.nextBlink = rand(1, 4);
  dolls.push(d);
  return d;
}

/* 座位配置 */
function layout() {
  const byDept = {}; ROLES.forEach(r => (byDept[r.dept] = byDept[r.dept] || []).push(r));
  DEPTS.forEach(dep => {
    const c = zoneCenter(dep.col, dep.row);
    const list = byDept[dep.id] || [];
    const lead = list.filter(r => r.lead), rest = list.filter(r => !r.lead);
    const spots = [];
    if (dep.id === 'direct') { spots.push([0, -1.2]); spots.push([-2.2, 1.4]); spots.push([2.2, 1.4]); }
    else { [[-2.2, -1.3], [0, -1.3], [2.2, -1.3], [-2.2, 1.4], [0, 1.4], [2.2, 1.4]].forEach(s => spots.push(s)); }
    const order = dep.id === 'direct' ? [...list.filter(r => r.id === 'boss'), ...list.filter(r => r.id !== 'boss')] : [...lead, ...rest];
    let si = order.length <= 3 && dep.id !== 'direct' ? [3, 1, 5] : null;
    if (order.length === 4 && dep.id !== 'direct') si = [1, 3, 4, 5];
    order.forEach((r, i) => { const s = spots[si ? si[i] : i]; buildDoll(r, new T.Vector3(c.x + s[0], 0.08, c.z + s[1] - 0.55), 0); });
    // 部門牌
    const el = document.createElement('div'); el.className = 'dept'; el.textContent = dep.name; el.style.setProperty('--c', dep.css); labelsEl.appendChild(el);
    deptLabels.push({ el, pos: new T.Vector3(c.x, 0.2, c.z - ZD / 2 + 0.25) });
  });
}
const deptLabels = [];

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
  d.state = st; d.stateT = 0; clearFx(d); d.bubble.visible = false;
  Object.values(d.holds).forEach(h => (h.visible = false)); d.sigProp.visible = false; d.deskProp.visible = true;
  if (st.hold) d.holds[st.hold].visible = true;
  d.headphones.visible = !!st.hat2; d.tmpGlasses.visible = !!st.glasses && !d.role.glasses;
  Object.values(d.extra).forEach(p => (p.visible = false));
  if (st.prop2) d.extra[st.prop2].visible = true;
  if (st.seat === 'away') { d.extra.plant.visible = true; d.root.visible = false; }
  let fx = st.fx, say = st.say, bubble = st.bubble;
  if (key === 'sig') { fx = d.sig.fx; say = d.sig.say; bubble = d.sig.bubble; if (d.sig.m !== 'headset' && d.sig.m !== 'glasses' && d.sig.m !== 'frame' && d.sig.m !== 'chest' && d.sig.m !== 'turn') { d.sigProp.visible = true; d.deskProp.visible = false; } if (d.sig.m === 'turn' || d.sig.m === 'frame' || d.sig.m === 'chest') { d.sigProp.visible = true; d.deskProp.visible = false; } if (d.sig.m === 'headset' || d.sig.m === 'glasses') d.sigProp.visible = false; }
  fx.forEach(f => addFx(d, f));
  // 石化
  d.meshes.forEach(m => { if (m === d.bubble) return; if (m.material === d.faceMat) return; m.material = st.stone ? STONE : st.white ? BURNT : m.userData.mat; });
  d.faceMat.color.set(st.stone ? 0x9d9aa3 : st.white ? 0xe9e7ef : 0xffffff);
  d.screenMat.emissive.set(st.screen === 'blue' ? 0x2f6bff : 0x2fd6bd); d.screenMat.color.set(st.screen === 'blue' ? 0x1a3fd0 : 0x0b1736); d.screenMat.emissiveIntensity = st.screen === 'blue' ? 1.1 : 0.55;
  d.say.textContent = say; d.say.className = 'say' + (bubble ? ' ' + bubble : '');
  d.say.dataset.empty = say ? '' : '1';
  d.tag.querySelector('i').style.background = BASE[st.b].c;
  d.walkT = 0; d.root.visible = st.seat !== 'away';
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
  const seated = st.seat === 'chair';
  d.chair.position.set(0, 0, 0); d.chair.rotation.y = 0;
  if (seated) { R.position.set(0, 0.06, 0); lL.rotation.x = lR.rotation.x = -1.45; }
  else if (st.seat === 'stand' || st.seat === 'ghost' || st.seat === 'floor') { R.position.copy(d.standPos); R.rotation.y = -0.35; }
  const arm = (a, s, fwd, out = 0.12, twist = 0) => { a.rotation.set(fwd, twist, s * out); };
  const S = Math.sin, Cc = Math.cos;
  switch (POSE_ALIAS[st.pose] || st.pose) {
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
    case 'walk': { arm(aL, -1, S(tt * 8) * 0.6, 0.1); arm(aR, 1, -S(tt * 8) * 0.6, 0.1); lL.rotation.x = -S(tt * 8) * 0.6; lR.rotation.x = S(tt * 8) * 0.6; H.rotation.x = 0.35; To.rotation.x = 0.15; walkHome(d, dt); break; }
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
    case 'crouchCat': R.rotation.y = Math.PI / 2; R.position.y = -0.14; lL.rotation.x = lR.rotation.x = -1.25; To.rotation.x = 0.45; arm(aR, 1, -1.2 + S(tt * 3) * 0.1, -0.1); arm(aL, -1, -0.8, 0.2); H.rotation.x = 0.2; { const tail = d.extra.cat.getObjectByName('tail'); if (tail) tail.rotation.z = S(tt * 4) * 0.5; } break;
    case 'chat': R.rotation.y = 1.2; arm(aR, 1, -1.3 + S(tt * 4) * 0.4, -0.1 + S(tt * 3) * 0.3); arm(aL, -1, -0.9, 0.2); H.rotation.z = S(tt * 2) * 0.1; R.position.y += Math.abs(S(tt * 5)) * 0.03; break;
    case 'holdFront': arm(aR, 1, -1.3, -0.25); arm(aL, -1, 0, 0.15); H.rotation.y = S(tt * 0.5) * 0.3; lR.rotation.x = Math.max(0, S(tt * 4)) * -0.2; break;
    case 'holdStiff': arm(aL, -1, -1.25, -0.3); arm(aR, 1, -1.25, -0.3); R.scale.set(0.98, 1.02, 0.98); To.rotation.x = -0.05; R.position.x += S(tt * 20) * 0.004; break;
    case 'peek': R.position.set(d.standPos.x + 0.1, -0.2, d.standPos.z + 0.25); R.rotation.y = -0.6; lL.rotation.x = lR.rotation.x = -1.2; arm(aL, -1, -1.6, -0.2); arm(aR, 1, -2.2, -0.4); To.rotation.z = 0.25 + S(tt * 0.8) * 0.1; H.rotation.z = 0.3; break;
    case 'rework': To.rotation.x = 0.3; H.rotation.x = 0.35; arm(aL, -1, -1.0 + S(tt * 4) * 0.06, 0.05); arm(aR, 1, -1.0 + S(tt * 4 + 1.5) * 0.06, 0.05); R.scale.set(1.04, 0.92, 1.04); break;
    case 'crouchSad': R.position.set(d.standPos.x + 0.25, -0.16, d.standPos.z - 0.3); R.rotation.y = 2.4; lL.rotation.x = lR.rotation.x = -1.35; To.rotation.x = 0.5; H.rotation.x = 0.35; arm(aL, -1, -1.3, -0.45); arm(aR, 1, -1.3 + S(tt * 2) * 0.1, -0.45); break;
    case 'fistpump': arm(aR, 1, -1.9 + Math.abs(S(tt * 6)) * -0.5, -0.4); arm(aL, -1, -0.2, 0.2); R.position.y += Math.abs(S(tt * 6)) * 0.05; H.rotation.x = 0.1; H.rotation.y = -0.3; break;
    case 'sweatStand': arm(aL, -1, -0.8, 0.2); arm(aR, 1, -2.3, -0.4); R.position.x += S(tt * 30) * 0.015; To.rotation.x = -0.1; H.rotation.z = S(tt * 3) * 0.08; break;
    case 'sway': To.rotation.z = S(tt * 2.2) * 0.18; H.rotation.z = S(tt * 2.2 + 0.6) * 0.25; arm(aL, -1, -0.2, 0.4 + S(tt * 2.2) * 0.2); arm(aR, 1, -0.2, 0.4 - S(tt * 2.2) * 0.2); break;
    case 'walkBox': arm(aL, -1, -1.3, -0.2); arm(aR, 1, -1.3, -0.2); lL.rotation.x = -S(tt * 7) * 0.5; lR.rotation.x = S(tt * 7) * 0.5; H.rotation.x = 0.3; walkHome(d, dt); break;
    case 'burnt': To.rotation.x = -0.3; H.rotation.x = 0.4; arm(aL, -1, 0.05, 0.25); arm(aR, 1, 0.05, 0.25); R.position.y = 0.0; R.scale.set(1, 0.97, 1); break;
    case 'idle': arm(aL, -1, -0.9, 0.05); arm(aR, 1, -0.9, 0.05); H.rotation.y = S(tt * 0.4) * 0.35; H.rotation.x = -0.05; break;
    case 'none': R.visible = false; break;
  }
  if (st.seat === 'away') R.visible = false;
  if (st.seat === 'ghost') { const k = (d.stateT % 5) / 5; R.visible = k < 0.35 || k > 0.85; }
  // 表情
  const f = st.red ? { ...(FACES[st.face] || FACES.calm), red: 1 } : (FACES[st.face] || FACES.calm);
  d.nextBlink -= dt; if (d.nextBlink <= 0) { d.blinkUntil = t + 0.12; d.nextBlink = rand(2, 5); }
  const blink = t < d.blinkUntil;
  const anim = f.e === 'spiral';
  const keyF = st.face + (blink ? 'b' : '') + (anim ? Math.floor(t * 12) : '');
  if (keyF !== d.faceKey) { drawFace(d.faceCtx, f, blink, t); d.faceTex.needsUpdate = true; d.faceKey = keyF; }
  // 特效動畫
  d.fx.forEach(e => animFx(d, e, t));
  if (d.bubble.visible) { const k = 0.6 + Math.abs(S(tt * 1.3)) * 1.1; d.bubble.scale.setScalar(k); }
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

/* 回家反省：走出座位 → 走道 → 門口 → 消失 */
function walkHome(d, dt) {
  if (!d.path) {
    const st = d.station.position;
    const p0 = d.standPos.clone(), lane = new T.Vector3(p0.x, 0, -st.z), turn = new T.Vector3(DOOR.x - st.x, 0, -st.z), door = new T.Vector3(DOOR.x - st.x, 0, DOOR.z - st.z + 0.3);
    d.path = [p0, lane, turn, door]; d.pathLen = [p0.distanceTo(lane), lane.distanceTo(turn), turn.distanceTo(door)].map(x => Math.max(x, 1e-3));
  }
  d.walkT += dt * 0.9;
  let s = d.walkT, i = 0; while (i < 3 && s > d.pathLen[i]) { s -= d.pathLen[i]; i++; }
  if (i >= 3) { d.root.visible = false; d.homeDone = true; return; }
  const a = d.path[i], b = d.path[i + 1]; const k = s / d.pathLen[i];
  d.root.position.lerpVectors(a, b, k); d.root.position.y = Math.abs(Math.sin(d.walkT * 8)) * 0.04;
  d.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
}

/* ===================== 鏡頭與操作（自寫的等角控制） ===================== */
const controls = { target: new T.Vector3(0, 0.6, 0.5), az: Math.PI / 4, pol: 0.95, dist: 40, zoom: 1 };
function defaultZoom() { const a = innerWidth / innerHeight; return a < 0.8 ? 0.62 : a < 1.3 ? 0.78 : 1.0; }
function resetView() { controls.target.set(0, 0.6, 0.5); controls.az = Math.PI / 4; controls.pol = 0.95; controls.zoom = defaultZoom(); }
function updateCamera() {
  const { az, pol, dist, target } = controls;
  camera.position.set(target.x + dist * Math.sin(pol) * Math.sin(az), target.y + dist * Math.cos(pol), target.z + dist * Math.sin(pol) * Math.cos(az));
  camera.lookAt(target);
  const hh = 9.5 / controls.zoom, a = innerWidth / innerHeight;
  camera.left = -hh * a; camera.right = hh * a; camera.top = hh; camera.bottom = -hh; camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight); updateCamera(); }
addEventListener('resize', resize);
const pointers = new Map(); let drag = null, pinch0 = 0, moved = 0;
const el = renderer.domElement;
el.addEventListener('contextmenu', e => e.preventDefault());
el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; drag = { pan: e.button === 2 || e.shiftKey, x: e.clientX, y: e.clientY }; if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
el.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) { hover(e); return; }
  const prev = pointers.get(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) controls.zoom = T.MathUtils.clamp(controls.zoom * dd / pinch0, 0.35, 4); pinch0 = dd; moved += 10; return; }
  const dx = e.clientX - prev.x, dy = e.clientY - prev.y; moved += Math.abs(dx) + Math.abs(dy);
  if (drag && drag.pan) {
    const s = (camera.top - camera.bottom) / innerHeight;
    const right = new T.Vector3(Math.cos(controls.az), 0, -Math.sin(controls.az)), fwd = new T.Vector3(-Math.sin(controls.az), 0, -Math.cos(controls.az));
    controls.target.addScaledVector(right, -dx * s).addScaledVector(fwd, dy * s / Math.cos(controls.pol) * 0.6);
  } else {
    controls.az = T.MathUtils.clamp(controls.az - dx * 0.006, T.MathUtils.degToRad(12), T.MathUtils.degToRad(78));
    controls.pol = T.MathUtils.clamp(controls.pol - dy * 0.005, 0.55, 1.2);
  }
});
const endPtr = e => { const wasClick = pointers.size === 1 && moved < 6; pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0; if (wasClick) clickPick(e); drag = null; };
el.addEventListener('pointerup', endPtr); el.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; });
el.addEventListener('wheel', e => { e.preventDefault(); controls.zoom = T.MathUtils.clamp(controls.zoom * Math.exp(-e.deltaY * 0.0012), 0.35, 4); }, { passive: false });
const ray = new T.Raycaster(), ndc = new T.Vector2();
function pickAt(e) { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const hits = ray.intersectObjects(office.children, true); const h = hits.find(h => h.object.userData.doll); return h ? h.object.userData.doll : null; }
function hover(e) { const d = pickAt(e); el.style.cursor = d ? 'pointer' : 'grab'; }
function clickPick(e) { const d = pickAt(e); select(d); }

/* ===================== 介面 ===================== */
let selected = null;
const cardEl = document.getElementById('card'), libEl = document.getElementById('lib');
function select(d) { if (selected) selected.tag.classList.remove('sel'); selected = d; if (d) d.tag.classList.add('sel'); renderCard(); renderLib(); }
function renderCard() {
  if (!selected) { cardEl.innerHTML = `<h3>全員一覽</h3><div class="meta">23 位角色・6 個部門。點任何一位小人看資料；沒選人時，下方的狀態會套用到全員。</div>`; return; }
  const d = selected, r = d.role, dep = DEPTS.find(x => x.id === r.dept), st = d.state;
  const nm = st.k === 'sig' ? `招牌動作「${d.sig.n}」` : st.n;
  cardEl.innerHTML = `<h3>${r.name}</h3><div class="meta">${r.post}・${dep.name}${r.lead ? '・主管' : ''}</div>
    <div class="now"><span class="chip" style="background:${BASE[st.b].c}">${BASE[st.b].n}</span><span>${nm}</span></div>
    <div class="arch">職場典型：${d.quirks.map(q => q.n).join('、') || '—'}${d.quirks[0] ? `　口頭禪「${d.quirks[0].say}」` : ''}<br>招牌動作：${d.sig.n}</div>${st.d ? `<div class="meta" style="margin-top:4px">${st.d}${st.effect ? `（${st.effect}）` : ''}</div>` : ''}
    <div class="target"><button id="btnDesel">取消選取（改成套用全員）</button></div>`;
  document.getElementById('btnDesel').onclick = () => select(null);
}
function renderLib() {
  const groups = { working: [], waiting: [], done: [], error: [] };
  STATES.forEach(s => groups[s.b].push(s));
  const btn = s => {
    const nm = s.k === 'sig' ? (selected ? `招牌：${selected.sig.n}` : '職業招牌動作（各不同）') : s.n;
    const cur = selected && selected.state.k === s.k ? ' cur' : '';
    const sub = [s.kind, symbolsOf(s)].filter(Boolean).join('・');
    return `<button class="st${cur}" data-k="${s.k}" title="${s.d || s.say || ''}">${nm}<small>${sub}</small></button>`;
  };
  const official = STATES.filter(s => !s.extra && s.kind !== '看板').length;
  libEl.innerHTML = `<div class="meta" style="color:var(--muted);font-size:12px;margin-top:6px">工作室正式小狀態 ${official} 種（docs/STATES.md），加上看板 2 種、職業招牌 23 種、預覽加碼 ${STATES.filter(s => s.extra && s.k !== 'sig').length} 種。</div>` +
    Object.entries(groups).map(([b, list]) => `<h4><span style="background:${BASE[b].c}"></span>${BASE[b].n}</h4><div class="grid">${list.filter(s => !s.extra).map(btn).join('')}</div>${list.some(s => s.extra) ? `<h4 style="color:var(--muted);font-size:11px">${BASE[b].n}・加碼</h4><div class="grid">${list.filter(s => s.extra).map(btn).join('')}</div>` : ''}`).join('');
  libEl.querySelectorAll('.st').forEach(b => b.onclick = () => { const k = b.dataset.k; if (selected) setState(selected, k); else dolls.forEach(d => setState(d, k)); auto = false; btnAuto.classList.remove('on'); renderLib(); });
}
const FXNAME = { sweat: '汗滴', sweat2: '', vein: '青筋', star: '星星', sparkle: '閃光', sparkle2: '', bulb: '燈泡', q: '問號', q2: '', ex: '驚嘆號', exq: '!?', heart: '愛心', heart2: '', zzz: 'Zzz', smoke: '冒煙', raincloud: '烏雲', rain: '下雨', gloomcloud: '低氣壓', soul: '靈魂出竅', ghost: '幽靈', note: '音符', crack: '裂痕', flame: '火焰', focus: '集中線', speed: '速度線', glint: '反光', dots: '…', coin: '金幣', impact: '衝擊', splash: '潑墨', steam: '熱氣', steam2: '', loading: '轉圈', redx: '紅叉', paper: '版本號', confetti: '彩帶', flower: '小花', puff: '噴氣', halo: '光環', poof: '咻', num: '數數', gloom: '陰沉線', darkaura: '黑氣', orbitstars: '金星繞頭', nosebubble: '鼻涕泡', glint2: '', sticky: '便利貼', sticky2: '', sticky3: '', cards: '撲克牌', angel: '天使', devil: '惡魔', drool: '口水', whisper: '竊竊私語', crackle: '喀啦', redcircle: '紅圈', mushroom: '蘑菇', mushroom2: '', bigsweat: '大汗滴', menacing: '轟轟轟', menacing2: '', leaf: '落葉', ash: '灰燼' };
function symbolsOf(s) { const a = (s.k === 'sig' ? [] : s.fx.map(f => FXNAME[f]).filter(Boolean)); if (s.stone) a.push('石化'); if (s.white) a.push('燃燒變白'); if (s.squash) a.push('Q版壓縮'); return [...new Set(a)].slice(0, 3).join('・'); }

let auto = true, showSay = true, showTags = true;
const btnAuto = document.getElementById('btnAuto');
btnAuto.onclick = () => { auto = !auto; btnAuto.classList.toggle('on', auto); };
document.getElementById('btnShuffle').onclick = () => { dolls.forEach(d => setState(d, randomStateFor(d))); renderLib(); };
const btnSay = document.getElementById('btnSay'); btnSay.onclick = () => { showSay = !showSay; btnSay.classList.toggle('on', showSay); };
const btnTags = document.getElementById('btnTags'); btnTags.onclick = () => { showTags = !showTags; btnTags.classList.toggle('on', showTags); };
document.getElementById('btnView').onclick = resetView;
const side = document.getElementById('side'), btnSide = document.getElementById('btnSide');
btnSide.onclick = () => { side.classList.toggle('closed'); btnSide.classList.toggle('on', !side.classList.contains('closed')); };
if (innerWidth < 720) { side.classList.add('closed'); btnSide.classList.remove('on'); showSay = false; btnSay.classList.remove('on'); }
let night = false; const btnTheme = document.getElementById('btnTheme');
function applyTheme() {
  document.documentElement.dataset.theme = night ? 'night' : 'day'; btnTheme.textContent = night ? '白天' : '夜晚';
  if (night) { key.color.set(0xe8c36a); key.intensity = 0.9; hemi.color.set(0x4060b0); hemi.groundColor.set(0x1b2350); hemi.intensity = 0.55; fill.color.set(0x7f9fe0); fill.intensity = 0.35; rim.color.set(0x8f7bff); rim.intensity = 1.2; renderer.toneMappingExposure = 1.15; }
  else { key.color.set(0xffd29a); key.intensity = 2.6; hemi.color.set(0xbcd8ff); hemi.groundColor.set(0xf3e1c4); hemi.intensity = 1.05; fill.color.set(0x9ec5ff); fill.intensity = 0.7; rim.color.set(0xd9c8ff); rim.intensity = 0.9; renderer.toneMappingExposure = 1.05; }
  dolls.forEach(d => { if (!d.state || d.state.screen !== 'blue') d.screenMat.emissiveIntensity = night ? 1.2 : 0.55; });
}
btnTheme.onclick = () => { night = !night; applyTheme(); };

function randomStateFor(d) {
  const pool = [];
  STATES.forEach(s => { if (['walk', 'away', 'ghost'].includes(s.seat) || s.k === 'idle') return; pool.push(s.k); });
  d.quirks.forEach(q => q.fav.forEach(k => { if (SBY[k]) pool.push(k, k, k); }));
  ['focus', 'focus', 'focus', 'headphones', 'sig'].forEach(k => pool.push(k));
  if (d.quirks.some(q => q.id === 'mysterious-senior') && Math.random() < 0.25) return 'x-vanish';
  return pick(pool);
}

/* 看板資料（npm run serve 時有 /data.json）：主狀態＋小狀態文字 → 子狀態 */
function mapStudioState(s) {
  const m = s?.state?.mood || {}, status = s?.state?.status;
  if (m.kind === 'suspended' || m.pose === 'absent') return 'absent';
  if (m.id && SBY[m.id] && (!status || SBY[m.id].b === status)) return m.id;
  if (m.pose) { const hit = STATES.find(x => x.pose === m.pose && (!status || x.b === status)) || STATES.find(x => x.pose === m.pose); if (hit) return hit.k; }
  return { working: 'focus', waiting: 'idle', done: 'stretch', error: 'sweat' }[status] || null;
}
async function loadStudio() {
  if (!/^https?:/.test(location.protocol)) return;
  try {
    const r = await fetch('/data.json', { cache: 'no-store' }); if (!r.ok) return; const data = await r.json();
    const roles = data.roles || data.office?.roles || [];
    if (!roles.length) return;
    auto = false; btnAuto.classList.remove('on');
    roles.forEach(x => { const d = dolls.find(d => d.role.id === x.id); if (!d) return; if (Array.isArray(x.quirks) && x.quirks.length) d.quirks = x.quirks.filter(q => TROPES[q]).map(q => ({ id: q, ...TROPES[q] })); const k = mapStudioState(x); if (k) setState(d, k); });
    renderLib();
  } catch (e) { /* 單獨開啟時沒有資料，維持預覽 */ }
}
setInterval(loadStudio, 15000);

/* ===================== 啟動 ===================== */
buildTextures(); buildOffice(); layout();
const OPENING = ['focus', 'fired-up', 'peek-boss', 'snot-bubble', 'boba', 'meeting-room', 'highest-praise', 'sig', 'sweat', 'glasses-glint', 'energy-drink', 'mobile-game', 'red-circles', 'sparkle', 'soul-leaving', 'whiteboard', 'sig', 'mushroom-corner', 'instant-noodles', 'stone', 'angel-devil', 'pantry-gossip', 'rooftop-cat'];
dolls.forEach((d, i) => setState(d, OPENING[i % OPENING.length]));
setState(dolls.find(d => d.role.id === 'gatekeeper'), 'sig');
setState(dolls.find(d => d.role.id === 'boss'), 'x-darksmile');
setState(dolls.find(d => d.role.id === 'tester'), 'box');
resetView(); resize(); applyTheme(); renderCard(); renderLib(); loadStudio();

const clock = new T.Clock(); let autoT = 0;
const sv = new T.Vector3();
function project(pos, elx, dy = 0) {
  sv.copy(pos).project(camera);
  const x = (sv.x * 0.5 + 0.5) * innerWidth, y = (-sv.y * 0.5 + 0.5) * innerHeight + dy;
  const vis = sv.z < 1 && x > -100 && x < innerWidth + 100 && y > -60 && y < innerHeight + 60;
  elx.style.display = vis ? '' : 'none'; if (vis) elx.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  return vis;
}
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (auto) { autoT += dt; if (autoT > 3.2) { autoT = 0; const d = pick(dolls); if (d.state.seat === 'walk' && !d.homeDone) { } else setState(d, Math.random() < 0.04 ? pick(['go-home', 'box']) : randomStateFor(d)); if (d === selected) renderLib(); } }
  dolls.forEach(d => { if (d.state.seat !== 'walk') { d.path = null; d.homeDone = false; } poseDoll(d, t, dt); });
  updateCamera();
  renderer.render(scene, camera);
  // 標籤位置
  dolls.forEach(d => {
    const anchor = d.root.visible ? d.head.getWorldPosition(v3).add(new T.Vector3(0, 0.62, 0)) : d.station.localToWorld(new T.Vector3(0, 1.6, 0));
    d.tag.classList.toggle('hidden', !showTags); if (showTags) project(anchor, d.tag);
    const showB = showSay && !d.say.dataset.empty; d.say.classList.toggle('hidden', !showB);
    if (showB) { const tagH = showTags ? 22 : 0; project(anchor, d.say, -tagH - 6); }
  });
  deptLabels.forEach(l => project(l.pos, l.el, 12));
  requestAnimationFrame(frame);
}
// 標籤的 transform 會被 project() 覆蓋，所以把 translate(-50%,-100%) 一起寫進去
requestAnimationFrame(frame);
window.__office = { dolls, setState, STATES, select, controls, resetView };
})();
