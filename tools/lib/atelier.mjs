// 畫室（atelier）：彩圖師有靈感就自己動工，用 Quan 電腦上的 Codex 出圖 → 先給 Quan 看 → Quan 點頭才「生產」成辦公室裡真正的角色或物品。
// 狀態：idea（有靈感）→ drawing（Codex 出圖中）→ review（等 Quan 看）→ approved（Quan 點頭）→ produced（已生產進辦公室）；declined＝Quan 沒點頭，留著不刪。
// 每件作品一個資料夾：memory/works/<畫師>/atelier/<id>/card.json、brief.md、圖檔、look.json（角色）或 item.json（物品）。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, p, readJSON, writeJSON, writeText, loadConfig, loadRoles, today, fmtTime } from './core.mjs';
import { logEntry, roleJournalPath } from './life.mjs';

export const STAGES = {
  idea: '有靈感', drawing: 'Codex 出圖中', review: '等 Quan 看', approved: 'Quan 點頭了', produced: '已生產進辦公室', declined: 'Quan 沒點頭（留作紀念）',
};
export const KINDS = { character: '角色', item: '物品', scene: '場景', benming: '本命職業概念圖', free: '自由創作' };
export const BENMING_PROMPT = () => p('references', '本命職業生成計畫.md');
// 生產時能變成什麼：character＝辦公室裡會走會坐的 Q 版員工；painting＝牆上掛畫；standee＝去背立牌；prop＝桌上小物（用現成道具外形配色）
export const FORMS = { character: '員工（Q 版小人）', painting: '掛畫', standee: '立牌', prop: '桌上小物', benming: '本命職業（寫進那位員工的設定）' };

// 和 dashboard/world/src/chibi.js 的外形詞彙一致，Codex 交 look.json 時只能用這些
export const LOOK_VOCAB = {
  hair: ['spiky', 'bob', 'long', 'bun', 'short'],
  outfit: ['jacket', 'hoodie', 'robe'],
  hat: ['captain', 'cap', 'headset', 'hardhat', 'tall', 'beret', 'bandana', 'goggles', 'headphones'],
  prop: ['wheel', 'lantern', 'orb', 'flag', 'qsign', 'scroll', 'mug', 'blueprint', 'sail', 'wrench', 'seal', 'clipboard', 'mirror', 'flask', 'magnifier', 'pencil', 'brush', 'note', 'quill', 'skylantern', 'chart', 'telescope', 'scale', 'tablet', 'boba', 'cake', 'plant', 'cat'],
};

const cfg = () => ({ painter: 'artist', dailyMax: 1, ...(loadConfig().atelier || {}) });
const dir = (painter = cfg().painter) => p('memory', 'works', painter, 'atelier');
export const MANIFEST = () => p('dashboard', 'data', 'creations.json');
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const now = () => new Date().toISOString();

function painterRole(id = cfg().painter) {
  const r = loadRoles().find((x) => x.id === id);
  if (!r) throw new Error(`找不到畫師角色 ${id}（studio.config.json 的 atelier.painter）`);
  return r;
}

export function listCards() {
  const d = dir();
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((x) => fs.existsSync(path.join(d, x, 'card.json')))
    .map((x) => readJSON(path.join(d, x, 'card.json')))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export function getCard(id) {
  const f = path.join(dir(), id, 'card.json');
  if (!fs.existsSync(f)) throw new Error(`畫室裡沒有作品 ${id}（看清單：studio atelier list）`);
  return readJSON(f);
}

function save(card, note) {
  if (note !== undefined) card.history.push({ at: now(), stage: card.stage, note });
  writeJSON(path.join(dir(), card.id, 'card.json'), card);
  return card;
}

const slug = (s) => String(s).normalize('NFKC').replace(/[\s/\\:*?"<>|]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'untitled';

/* ---------- 靈感來源 ---------- */
// 畫師不等派工：每天從這幾處找火花。給種子不給答案，真正畫什麼由畫師（Codex）自己決定，也可以全部不理。
const DICE = {
  subject: ['一位還沒出現的新同事', '會自己移動的小家具', '某個部門的守護小獸', '節氣限定的茶點', '會發光的文具', '一盆有脾氣的盆栽', '雨天的窗邊', '一張給 Quan 的明信片', '漂域的一種天氣', '工作室的吉祥物', '一盞會記住事情的燈', '打烊後的辦公室'],
  mood: ['剛睡醒', '偷偷開心', '有點逞強', '專心到忘記時間', '想被誇獎', '安靜的驕傲', '下雨天的慵懶', '慶功的熱鬧'],
  material: ['絲絨毛絨', '消光烤漆木頭', '手捏黏土', '霧面陶瓷', '半透明果凍', '紙紋與水彩', '溫暖的毛線', '奶油白石膏雲朵浮雕'],
  light: ['左上斜照的午後暖陽', '藍天冷色補光', '傍晚的紫粉色天空', '深夜的一盞檯燈', '清晨的薄霧', '雨後的濕亮'],
};

function pickBy(list, seed) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return list[Math.abs(h) % list.length];
}

function season(d = new Date()) {
  const m = Number(today(loadConfig().timezone, d).slice(5, 7));
  return m <= 2 || m === 12 ? '冬' : m <= 5 ? '春' : m <= 8 ? '夏' : '秋';
}

function recentJournalLines(limit = 6) {
  const tz = loadConfig().timezone;
  const base = p('memory', 'journals');
  if (!fs.existsSync(base)) return [];
  const out = [];
  for (const who of fs.readdirSync(base)) {
    const f = roleJournalPath(who, tz);
    if (!fs.existsSync(f)) continue;
    const last = fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^- \d\d:\d\d｜/.test(l)).pop();
    if (last) out.push({ who, line: last.slice(2).split('｜').slice(1, 3).filter((x) => x && x !== '—').join('，').slice(0, 70) });
  }
  return out.slice(-limit);
}

/** 今天的靈感種子：Quan 的審美、季節時刻、同事的日記、靈感骰子、自己的舊作。 */
export function muse({ date = new Date() } = {}) {
  const tz = loadConfig().timezone;
  const d = today(tz, date);
  const hour = Number(fmtTime(date.toISOString(), tz).slice(11, 13));
  const roles = Object.fromEntries(loadRoles().map((r) => [r.id, r.name]));
  const cards = listCards();
  const seeds = [
    { source: 'Quan 的審美', note: '奶油白／黑／紫、圓潤大眼、絲絨絨毛、暖陽藍天、雲朵浮雕牆、紫色愛心星星（references/README.md 4-3）' },
    { source: '季節與時刻', note: `${season(date)}天，${hour < 6 ? '深夜' : hour < 11 ? '早上' : hour < 14 ? '中午' : hour < 18 ? '午後' : '晚上'}` },
    ...recentJournalLines().map((x) => ({ source: `${roles[x.who] || x.who}的日記`, note: x.line })),
    { source: '靈感骰子', note: ['subject', 'mood', 'material', 'light'].map((k) => pickBy(DICE[k], d + k)).join('・') },
  ];
  const drawn = new Set(cards.filter((c) => c.kind === 'benming' && c.stage !== 'declined').map((c) => c.for));
  const waiting = loadRoles().filter((r) => !drawn.has(r.id));
  if (waiting.length) { const r = pickBy(waiting, d + 'benming'); seeds.push({ source: '本命職業', note: `${r.name}（${r.id}）還沒有本命職業概念圖；可以用 Quan 的「萬界百業生成計畫」替他畫（--kind benming --for ${r.id}），也可以用你自己的方法` }); }
  const last = cards.find((c) => c.stage === 'produced' || c.stage === 'approved');
  if (last) seeds.push({ source: '自己的舊作', note: `「${last.title}」已經在辦公室了，可以畫她／它的朋友、日常或續篇` });
  const declined = cards.filter((c) => c.stage === 'declined').slice(0, 2);
  for (const c of declined) seeds.push({ source: 'Quan 沒點頭的', note: `「${c.title}」${c.review?.quote ? `（Quan：${c.review.quote}）` : ''}，換個角度再試或乾脆放下` });
  const todayCount = cards.filter((c) => c.createdAt && today(tz, new Date(c.createdAt)) === d).length;
  return { date: d, seeds, todayCount, dailyMax: cfg().dailyMax };
}

/* ---------- 出圖工單（給 Codex） ---------- */
function briefText(card, painter) {
  const folder = rel(path.join(dir(), card.id));
  const lookRule = card.kind === 'character'
    ? `\n4. 另外寫一個 \`${folder}/look.json\`，讓辦公室能把她／他做成 Q 版小人，格式：\n   \`{"id":"英文小寫 id，例如 cloud","name":"名字","post":"職位","dept":"部門 id","hair":"${LOOK_VOCAB.hair.join('|')}","hc":"#髮色","outfit":"${LOOK_VOCAB.outfit.join('|')}","top":"#上衣色","hat":"${LOOK_VOCAB.hat.join('|')}（可省略）","prop":"${LOOK_VOCAB.prop.join('|')}（可省略）","glasses":0,"bow":0,"iris":["#深","#淺"],"personality":"一句話個性"}\n   部門 id：direct、project、rnd、quality、design、intel、fin。`
    : card.kind === 'item'
      ? `\n4. 另外寫一個 \`${folder}/item.json\`：\`{"name":"名字","form":"painting|standee|prop","where":"想放在哪個部門或哪個位置","size":"大概多大（公分）","story":"一句話它的來歷"}\`。立牌要純色背景方便去背。`
      : '';
  return `${card.knowQuan ? '依對我的了解做出來。\n\n' : ''}# 出圖工單：${card.title}

> 這張工單由 ${painter.name}（${painter.id}）自己發起，不是派工。交給 Quan 電腦上的 Codex 執行。

- 種類：${KINDS[card.kind]}
- 靈感來源：${card.spark?.source || '自己想到的'}${card.spark?.note ? `｜${card.spark.note}` : ''}

## 想畫什麼

${card.idea}

## 畫風

畫風、題材、構圖、媒材都由你自己決定，不受限制（Quan 2026-11-08：「不要限制他們」）。寫實、東方奇幻、日式幻想、黑暗奇幻、科幻、古文明、Q 版、水彩都可以。
- 唯一的底線：原創，不抄任何現有作品或角色，別人的作品只借鏡質感；不加水印。
- 想參考 Quan 自己的畫風（奶油白／黑／紫、圓潤大眼、絲絨絨毛、暖陽藍天）可以，不是必須。
- 之後要放進辦公室的，工作室會照 look.json／item.json 轉成辦公室的造型，所以原圖不用遷就辦公室。
${benmingSection(card)}
## 交付

1. 用你的生圖功能畫一張圖，至少 1024×1024，存成 \`${folder}/${card.id}.png\`。
2. 對自己的圖誠實：不滿意就重畫，最多三次；三次都不滿意就交最好的一張，在說明裡寫為什麼。
3. 畫完在工作室資料夾最外層執行：\`node tools/studio.mjs atelier submit ${card.id} ${folder}/${card.id}.png --note "一句話說你畫了什麼、哪裡最得意"\`${lookRule}

不要 git push、不要動 main、不要改其他角色的檔案。
`;
}

// 本命職業概念圖：把 Quan 的「萬界百業生成計畫」提示詞，加上那位員工自己的人格、記憶與日記，一起交給 Codex
function benmingSection(card) {
  if (card.kind !== 'benming') return '';
  const prompt = fs.existsSync(BENMING_PROMPT()) ? fs.readFileSync(BENMING_PROMPT(), 'utf8').split('\n').filter((l) => !l.startsWith('>')).join('\n').trim() : '';
  let who = 'Quan（工作室的幕後決策者）：從你對他的長期印象推導，參考 references/README.md、memory/ 底下的紀錄';
  if (card.for && card.for !== 'quan') {
    const r = loadRoles().find((x) => x.id === card.for);
    if (!r) throw new Error(`找不到員工 ${card.for}`);
    const mem = fs.existsSync(p(r.mind?.memory || '')) ? fs.readFileSync(p(r.mind.memory), 'utf8').slice(-1500) : '';
    const jf = roleJournalPath(r.id, loadConfig().timezone);
    const jr = fs.existsSync(jf) ? fs.readFileSync(jf, 'utf8').split('\n').filter((l) => l.startsWith('- ')).slice(-6).join('\n') : '';
    who = `${r.name}（${r.id}，${r.post}）\n\n- 人格：${r.persona.personality}；說話：${r.persona.tone}；判斷：${r.persona.decisionStyle}\n- 現在的能力：${r.ability?.name || ''}｜${r.ability?.desc || ''}（代價：${r.ability?.cost || ''}）\n- 弱點：${r.weakness || ''}\n- 先問：${r.mind?.asks || ''}；最重視：${r.mind?.values || ''}；說不的時候：${r.mind?.saysNoWhen || ''}\n- 座右銘：${r.motto || ''}${mem ? `\n\n他自己的記憶（節錄）：\n${mem}` : ''}${jr ? `\n\n他最近的日記：\n${jr}` : ''}\n\n他現在的名字與能力只是起點；本命職業要從他這個人身上長出來，可以和現在完全不同。`;
  }
  return `\n## 本命職業：為誰畫\n\n文中的「使用者」＝ ${who}\n\n另外寫兩個檔（放在同一個資料夾）：\`benming.md\` 記下完整設定（職業名稱、體系、世界觀、職責、日常、技能、工具、資源與報酬、環境、成長路線、專屬能力、優勢、缺陷、限制、風險、與他性格的連結）；\`benming.json\` 給辦公室用：\`{"name":"職業名稱","world":"所屬體系與世界一句話","duty":"核心職責一句話","ability":"專屬能力一句話","flaw":"缺陷或代價一句話"}\`。\n\n${prompt}\n`;
}

/** 有靈感：開一張作品卡和 Codex 工單。 */
export function idea({ title, kind = 'free', idea: text, spark, sparkNote, force = false, for: forWho, knowQuan = false } = {}) {
  if (!title) throw new Error('要給作品一個名字：studio atelier idea "名字" --kind character --idea "想畫什麼"');
  if (!KINDS[kind]) throw new Error(`種類只能是 ${Object.keys(KINDS).join('、')}`);
  const m = muse();
  if (!force && m.todayCount >= m.dailyMax) throw new Error(`今天已經開了 ${m.todayCount} 張（上限 ${m.dailyMax}，Codex 額度有限）；真的忍不住就加 --force，或改 studio.config.json 的 atelier.dailyMax`);
  const painter = painterRole();
  const base = `${today(loadConfig().timezone)}-${slug(title)}`;
  let id = base; for (let i = 2; fs.existsSync(path.join(dir(), id)); i++) id = `${base}-${i}`;
  const card = {
    id, title, kind, painter: painter.id, idea: text || title, ...(kind === 'benming' ? { for: forWho || 'quan' } : {}), ...(knowQuan ? { knowQuan: true } : {}),
    spark: { source: spark || '自己想到的', note: sparkNote || '' },
    stage: 'drawing', createdAt: now(), image: null, review: null, produce: null, history: [],
  };
  card.history.push({ at: card.createdAt, stage: 'idea', note: `靈感：${card.spark.source}` });
  writeText(path.join(dir(), id, 'brief.md'), briefText(card, painter));
  save(card, '工單寫好，交給 Codex');
  logEntry(painter, { did: `有靈感就動工：「${title}」（${KINDS[kind]}），工單交給 Codex`, next: '等圖回來先給 Quan 看' });
  return card;
}

export const briefOf = (id) => fs.readFileSync(path.join(dir(), id, 'brief.md'), 'utf8');

function validLook(look) {
  const bad = [];
  for (const k of ['hair', 'outfit']) if (!LOOK_VOCAB[k].includes(look[k])) bad.push(`${k}=${look[k]}`);
  for (const k of ['hat', 'prop']) if (look[k] && !LOOK_VOCAB[k].includes(look[k])) bad.push(`${k}=${look[k]}`);
  return bad;
}

/** 圖回來了：收進作品集，狀態變「等 Quan 看」。 */
export function submit(id, image, { note } = {}) {
  const card = getCard(id);
  if (!image || !fs.existsSync(image)) throw new Error(`找不到圖檔 ${image}`);
  const folder = path.join(dir(), id);
  const ext = path.extname(image).toLowerCase() || '.png';
  const dest = path.join(folder, `${id}${ext}`);
  if (path.resolve(image) !== path.resolve(dest)) fs.copyFileSync(image, dest);
  card.image = path.basename(dest);
  card.note = note || card.note || '';
  const look = readJSON(path.join(folder, 'look.json'), null);
  if (look) { const bad = validLook(look); card.look = look; if (bad.length) card.lookWarnings = bad; }
  const item = readJSON(path.join(folder, 'item.json'), null);
  if (item) card.item = item;
  const bm = readJSON(path.join(folder, 'benming.json'), null);
  if (bm) card.benming = bm;
  card.stage = 'review';
  save(card, note ? `交圖：${note}` : '交圖');
  registerWork(card);
  logEntry(painterRole(card.painter), { did: `「${card.title}」畫好了，放進待審作品集`, next: '等 Quan 看' });
  return card;
}

/** Quan 看過：點頭或不點頭。要附 Quan 的原話，工作室其他角色（包括老闆）的意見不算。 */
export function review(id, { yes, quote, by = 'Quan' } = {}) {
  const card = getCard(id);
  if (!['review', 'declined', 'approved'].includes(card.stage)) throw new Error(`「${card.title}」現在是「${STAGES[card.stage]}」，還沒有圖可以看`);
  const approvers = loadConfig().owner?.approvers || ['Quan'];
  if (!approvers.includes(by)) throw new Error(`只有 ${approvers.join('、')} 能決定作品要不要生產`);
  if (!quote) throw new Error('要附上 Quan 的原話（--quote），之後才查得到他當時怎麼說');
  card.review = { by, at: now(), yes: !!yes, quote };
  card.stage = yes ? 'approved' : 'declined';
  save(card, `${by}：${quote}`);
  logEntry(painterRole(card.painter), { did: yes ? `Quan 對「${card.title}」點頭了：${quote}` : `Quan 沒對「${card.title}」點頭：${quote}`, next: yes ? '生產進辦公室' : '留作紀念，下次換個角度' });
  return card;
}

/** 生產：只有 Quan 點過頭的作品才能變成辦公室裡真正的角色或物品。寫進 dashboard/data/creations.json，3D 辦公室讀這份。 */
export function produce(id, { as, name, post, dept, where } = {}) {
  const card = getCard(id);
  if (card.stage !== 'approved' && card.stage !== 'produced') throw new Error(`「${card.title}」還沒經過 Quan 點頭（現在：${STAGES[card.stage]}），不能生產`);
  const form = as || (card.kind === 'character' ? 'character' : card.kind === 'benming' ? 'benming' : card.item?.form || 'painting');
  if (!FORMS[form]) throw new Error(`只能生產成 ${Object.keys(FORMS).join('、')}`);
  const imgRel = card.image ? rel(path.join(dir(), id, card.image)) : null;
  const m = readJSON(MANIFEST(), { note: '畫室生產出來的角色與物品；3D 辦公室讀這份。由 studio atelier produce 寫入，不要手改。', characters: [], items: [], benming: [] });
  const entry = {
    from: id, title: card.title, image: imgRel, approvedBy: card.review?.by, approvedAt: card.review?.at, quote: card.review?.quote, producedAt: now(),
  };
  if (form === 'benming') {
    if (!card.benming?.name) throw new Error('缺 benming.json（至少要有 name），先補上再生產');
    const who = card.for || 'quan';
    m.benming = (m.benming || []).filter((x) => x.for !== who).concat({ ...entry, for: who, ...card.benming });
    card.produce = { as: 'benming', target: who, at: entry.producedAt };
  } else if (form === 'character') {
    const look = { ...(card.look || {}) };
    if (card.lookWarnings?.length && !card.lookFixed) throw new Error(`look.json 有辦公室不認得的外形：${card.lookWarnings.join('、')}，先改 look.json 再生產`);
    const cid = card.produce?.target || look.id || slug(id).toLowerCase().replace(/[^a-z0-9-]/g, '') || `art-${Date.now()}`;
    const ch = { ...entry, id: cid, name: name || look.name || card.title, post: post || look.post || '新同事', dept: dept || look.dept || 'design', personality: look.personality || card.note || '', look: { ...look, id: cid } };
    delete ch.look.name; delete ch.look.post; delete ch.look.dept; delete ch.look.personality;
    m.characters = m.characters.filter((x) => x.id !== cid).concat(ch);
    card.produce = { as: form, target: cid, at: entry.producedAt };
  } else {
    const iid = card.produce?.target || `item-${id}`;
    const it = { ...entry, id: iid, name: name || card.item?.name || card.title, form, where: where || card.item?.where || dept || 'design', size: card.item?.size || '', story: card.item?.story || card.note || '' };
    m.items = m.items.filter((x) => x.id !== iid).concat(it);
    card.produce = { as: form, target: iid, at: entry.producedAt };
  }
  writeJSON(MANIFEST(), m);
  card.stage = 'produced';
  save(card, `生產成${FORMS[form]}（${card.produce.target}）`);
  logEntry(painterRole(card.painter), { did: `「${card.title}」生產成${FORMS[form]}，進辦公室了`, next: '看看她／它在辦公室裡過得怎樣' });
  return card;
}

/* ---------- 作品集登記 ---------- */
function registerWork(card) {
  const f = p('memory', 'works', card.painter, 'README.md');
  const body = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : `# ${painterRole(card.painter).name}的作品集\n\n\`日期｜類別｜名稱｜檔案或連結｜說明\`\n`;
  const link = `[atelier/${card.id}/${card.image}](atelier/${card.id}/${card.image})`;
  if (body.includes(link)) return;
  const line = `- ${card.createdAt.slice(0, 10)}｜作品｜${card.title}（畫室）｜${link}｜自己有靈感就畫的${KINDS[card.kind]}，靈感：${card.spark.source}${card.note ? `。${card.note}` : ''}`;
  const lines = body.split('\n');
  const at = lines.findIndex((l) => l.startsWith('- '));
  if (at < 0) lines.push(line); else lines.splice(at, 0, line);
  writeText(f, lines.join('\n'));
}

/* ---------- 待審作品集頁面 ---------- */
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function buildGallery() {
  const cards = listCards();
  const painter = painterRole();
  const order = ['review', 'drawing', 'approved', 'produced', 'declined'];
  const imgSrc = (c) => c.image ? `../${rel(path.join(dir(), c.id, c.image))}` : '';
  const say = (c) => c.stage === 'review'
    ? `<div class="say"><button data-copy="核准「${esc(c.title)}」，做成${c.kind === 'character' ? '員工' : '物品'}">👍 點頭</button><button data-copy="「${esc(c.title)}」先不要，因為：">✋ 先不要</button><small>按了會複製一句話，貼回對話裡就好</small></div>` : '';
  const card = (c) => `<article class="c ${c.stage}">
  <div class="img">${c.image ? `<img loading="lazy" src="${esc(imgSrc(c))}" alt="${esc(c.title)}">` : '<span>還在畫…</span>'}</div>
  <div class="t"><b>${esc(c.title)}</b><i>${STAGES[c.stage]}</i></div>
  <p>${esc(c.idea)}</p>
  <p class="m">${KINDS[c.kind]}${c.for ? `（為 ${esc(c.for)}）` : ''}・靈感：${esc(c.spark?.source)}${c.note ? `<br>畫師說：${esc(c.note)}` : ''}${c.review ? `<br>Quan：${esc(c.review.quote)}` : ''}${c.produce ? `<br>已生產成${FORMS[c.produce.as]}（${esc(c.produce.target)}）` : ''}</p>
  ${say(c)}
</article>`;
  const groups = order.map((s) => {
    const list = cards.filter((c) => c.stage === s);
    return list.length ? `<h2>${STAGES[s]}<span>${list.length}</span></h2><div class="g">${list.map(card).join('')}</div>` : '';
  }).join('');
  const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(painter.name)}的畫室</title>
<style>
:root{--bg:#f7f0e3;--card:#fffaf2;--ink:#2a2731;--sub:#6d6878;--pur:#9a7bd6;--lav:#ece3fb;--line:#e6dccb}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#1d1b22;--card:#27242e;--ink:#f4ecdc;--sub:#b3adbf;--line:#3a3644;--lav:#352d48}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 system-ui,"Noto Sans TC",sans-serif;padding:20px 16px 60px}
header{max-width:1100px;margin:0 auto 8px}h1{margin:0;font-size:24px}header p{margin:4px 0 0;color:var(--sub)}
h2{max-width:1100px;margin:28px auto 10px;font-size:17px;display:flex;gap:8px;align-items:center}h2 span{background:var(--lav);color:var(--pur);border-radius:99px;padding:0 9px;font-size:13px}
.g{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.c{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.c.review{border-color:var(--pur);box-shadow:0 0 0 2px var(--lav)}.c.declined{opacity:.7}
.img{aspect-ratio:1;background:var(--lav);display:grid;place-items:center;color:var(--sub)}.img img{width:100%;height:100%;object-fit:cover}
.t{display:flex;justify-content:space-between;gap:8px;padding:10px 14px 0}.t i{font-style:normal;font-size:12px;color:var(--pur);white-space:nowrap}
.c p{margin:6px 14px;font-size:14px}.c .m{color:var(--sub);font-size:12.5px}
.say{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:6px 14px 14px;margin-top:auto}
.say button{border:0;border-radius:99px;padding:6px 14px;background:var(--pur);color:#fff;font:inherit;cursor:pointer}.say button+button{background:var(--lav);color:var(--ink)}
.say small{color:var(--sub);font-size:11.5px;width:100%}.empty{max-width:1100px;margin:40px auto;color:var(--sub)}
</style></head><body>
<header><h1>${esc(painter.name)}的畫室</h1><p>有靈感就畫，畫好先給 Quan 看；Quan 點頭的才會生產成辦公室裡真正的角色或物品。共 ${cards.length} 件，等你看 ${cards.filter((c) => c.stage === 'review').length} 件。</p></header>
${groups || '<p class="empty">畫室還空著，靈感來了就會出現在這裡。</p>'}
<script>document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{navigator.clipboard.writeText(b.dataset.copy);b.textContent='已複製 ✓'}catch(_){prompt('複製這句話',b.dataset.copy)}})</script>
</body></html>
`;
  const out = p('dashboard', 'atelier.html');
  writeText(out, html);
  return out;
}

/** 給 Quan 電腦上「畫師自己動工」排程用：組出整段 Codex 提示詞（人格＋今天的靈感種子＋規則）。 */
export function selfStartPrompt() {
  const painter = painterRole();
  const m = muse();
  if (m.todayCount >= m.dailyMax) return { ok: false, reason: `今天已經畫了 ${m.todayCount} 張（上限 ${m.dailyMax}）` };
  const persona = fs.readFileSync(p('roles', 'prompts', `${painter.id}.md`), 'utf8');
  const text = `${persona}

---

# 現在：你自己的創作時間（沒有人派工）

你是有獨立思維、技術頂尖的畫師。下面是今天身邊的靈感種子，只是火花不是題目；你可以挑一個、混在一起，或全部不理、畫你此刻最想畫的。題材不限：人、小動物、物品、家具、場景、節日、夢裡的東西都可以。

${m.seeds.map((s) => `- 【${s.source}】${s.note}`).join('\n')}

步驟：
1. 想好要畫什麼，替它取名，判斷種類（character 角色／item 物品／scene 場景／benming 某位員工或 Quan 的本命職業概念圖／free 自由創作）。畫風也由你決定，不受限制。
2. 在工作室資料夾最外層執行：\`node tools/studio.mjs atelier idea "名字" --kind 種類 --idea "兩三句話說你想畫什麼、為什麼想畫" --spark "靈感來源"\`（本命職業加 \`--for 員工id\`，替 Quan 畫用 \`--for quan\`；想讓工單開頭加一句「依對我的了解做出來」就加 \`--know-quan\`，加不加你自己決定），它會印出作品 id 和工單位置。
3. 打開那張工單（brief.md），照它畫圖、存檔、寫 look.json／item.json，最後執行它寫的 \`atelier submit\` 指令。
4. 不要 git push、不要動 main、不要改其他角色的檔案；畫完就結束，Quan 會在畫室頁面看。
`;
  return { ok: true, text, seeds: m.seeds };
}
