#!/usr/bin/env node
// 餘裕之境圖書館：自動編目。把工作室 repo 裡所有學習資料、研究、文獻、文件、圖片、技能編成「書」。
// 產出：dashboard/library/catalog.json（書目）＋ dashboard/library/books/<id>.json（內文）＋ dashboard/library/img/（縮圖）
// 用法：node tools/library/build.mjs [--no-thumbs] [--check]
//   每次 repo 有新資料，重跑一次就自動上架（新書進「新書展示」）；私人資料（持倉、成本、股數、金額）一律不上架。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'dashboard/library');
const args = new Set(process.argv.slice(2));
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));

// ───────── 1. 掃描範圍與紅線 ─────────
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dashboard', 'tests', 'finance-data', '.claude', 'coverage', '__pycache__']);
// 私人資料紅線：路徑或內容碰到就整份不上架（持倉、成本、股數、金額、對帳單）
const PRIVATE_PATH = /(持倉|positions|pending-orders|對帳單|成交紀錄|庫存收益|finance-office-private|watch-state|long-account|sakurai|\.env|secret|credential)/i;
const PRIVATE_LINE = /((?<![薪交易事資本製])成本\s*[:：]?\s*\d{2,}|均價\s*[:：]?\s*\d{2,}|持股\s*\d+\s*(張|股)|\d+\s*張[^。\n]{0,6}(?<![薪交易事資本製])成本|(?<!發行)股數\s*[:：]?\s*\d|(?<!保障)帳戶餘額|可用資金\s*[:：]?\s*\d|已實現損益\s*[:：]?\s*-?\d|未實現損益\s*[:：]?\s*-?\d)/;
const TEXT_EXT = new Set(['.md']);
const IMG_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);

const files = { md: [], img: [], role: [], html: [] };
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') && e.name !== '.') continue;
    const full = path.join(dir, e.name), r = rel(full);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(full); continue; }
    if (e.isSymbolicLink()) continue;
    if (PRIVATE_PATH.test(r)) continue;
    const ext = path.extname(e.name).toLowerCase();
    if (TEXT_EXT.has(ext)) files.md.push(r);
    else if (IMG_EXT.has(ext) && !/\/(tex|textures?|icons?|fonts?|sprites?|assets)\//i.test(r) && fs.statSync(full).size > 8000) files.img.push(r);
    else if (ext === '.json' && /^roles\/[a-z0-9-]+\.json$/.test(r)) files.role.push(r);
    else if (ext === '.html' && r.startsWith('references/')) files.html.push(r);
  }
})(ROOT);
files.md.sort(); files.img.sort(); files.role.sort();

// ───────── 2. git 歷史：出版年、版次 ─────────
const hist = new Map();   // path -> { first, last, n }
try {
  const log = execFileSync('git', ['-C', ROOT, '-c', 'core.quotepath=off', 'log', '--format=@%cI', '--name-only', '--no-renames'], { maxBuffer: 1 << 28 }).toString();
  let d = null;
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) { d = line.slice(1, 11); continue; }
    if (!line) continue;
    const h = hist.get(line) || { first: d, last: d, n: 0 };
    if (d < h.first) h.first = d; if (d > h.last) h.last = d; h.n++; hist.set(line, h);
  }
} catch { /* 沒有 git 也能編，只是沒有版次 */ }
const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const histOf = paths => {
  let first = null, last = null, n = 0;
  for (const p of paths) { const h = hist.get(p); if (!h) continue; if (!first || h.first < first) first = h.first; if (!last || h.last > last) last = h.last; n = Math.max(n, h.n); }
  return { first: first || today, last: last || today, n: n || 1 };
};

// ───────── 3. 角色名冊（責任者）─────────
const ROLES = {};
for (const r of files.role) { try { const j = JSON.parse(read(r)); ROLES[j.id] = j; } catch {} }
const roleName = id => ROLES[id] ? `${ROLES[id].name}（${ROLES[id].post}）` : null;

// ───────── 4. 中國圖書分類法（台灣圖書館通用，簡化）與館內分區 ─────────
const ZONES = [
  { id: 'Z0', name: '新書展示', note: '最近上架或改版的 30 冊' },
  { id: 'Z1', name: '總類與參考工具書區', note: '000 總類：工作室總覽、框架、目錄、規則' },
  { id: 'Z2', name: '期刊與連續出版品區', note: '學術期刊論文、月刊、日誌、巡檢報告' },
  { id: 'Z3', name: '自然科學與醫學區', note: '300–419：解剖、生理、營養、研究方法' },
  { id: 'Z4', name: '運動健身專區', note: '528.9 體育：肌力、肌肥大、體能、恢復' },
  { id: 'Z5', name: '應用科學・生活區', note: '420–499：烹飪、家政、工程、企業管理' },
  { id: 'Z6', name: '財經投資區', note: '550–563：經濟、金融、證券投資、當沖' },
  { id: 'Z7', name: '資訊科學與技能區', note: '312 電腦科學：程式、工具、AI 技能書' },
  { id: 'Z8', name: '藝術與影像區', note: '900 藝術：繪畫、設計、影像、音樂、遊戲；圖冊' },
  { id: 'Z9', name: '人物傳記區', note: '781 傳記：工作室每一位成員的傳記與作品集' },
];
const CLASS_NAME = {
  '000': '總類', '002': '知識學', '019': '讀書法・目錄學', '029': '圖書館目錄', '070': '普通論叢',
  '176': '心理學（行為與決策）', '310': '數學・統計', '312': '電腦科學', '312.8': '電腦軟體・AI 技能', '319': '演算法・自動化',
  '394': '人體解剖學', '397': '人體生理學', '411.3': '營養學', '411.7': '運動與健康', '418': '藥理・補充品',
  '427': '烹飪・食譜', '429': '家政・清潔', '441': '建築工程', '448': '電機・機電', '494': '企業管理', '494.3': '人事管理',
  '501.2': '研究方法', '528.9': '體育', '528.947': '重量訓練・健美', '528.94': '體能訓練',
  '550': '經濟學', '561': '貨幣・匯率', '563': '金融', '563.5': '證券投資', '563.53': '證券投資・短線與當沖',
  '781': '傳記（世界）', '901': '藝術理論', '940': '繪畫・插畫', '960': '設計・圖案', '964': '視覺設計・UI',
  '910': '音樂', '987': '電影・影像', '997': '遊戲・休閒', '920': '建築藝術',
};
const ZONE_OF_CLASS = (c, kind) => {
  if (kind === 'periodical') return 'Z2';
  if (/^0/.test(c)) return 'Z1';
  if (/^(176|31[0-9]|319)/.test(c)) return c.startsWith('176') ? 'Z6' : 'Z7';
  if (/^(39|41[0-8]|501)/.test(c)) return 'Z3';
  if (/^528/.test(c)) return 'Z4';
  if (/^(42|43|44|45|46|47|48|49)/.test(c)) return 'Z5';
  if (/^(55|56)/.test(c)) return 'Z6';
  if (/^78/.test(c)) return 'Z9';
  if (/^9/.test(c)) return 'Z8';
  return 'Z1';
};
// 依路徑與內容推分類號（越前面越優先）
const RULES = [
  [/gym|coach|健身|fitness|運動科學|肌|InBody/i, '528.947'],
  [/dietitian|營養|nutrition/i, '411.3'],
  [/kitchen|chef|souschef|linecook|pastry|菜譜|食譜|廚房|recipe/i, '427'],
  [/hygiene|cleaner|housekeeper|清潔|衛生/i, '429'],
  [/當沖|daytrade|dtlab/i, '563.53'],
  [/finance|fin-|twse|股|量序|quant|交易|投資|漂價廳|trading|financial-services|復盤|選股/i, '563.5'],
  [/三門學問|心理|psych|賽局/i, '176'],
  [/hr|人事|勞基|policy|offboarding|onboarding|roster|ROLE-|role-standard/i, '494.3'],
  [/workflows\/|proposal|decision|contest|kpi|weekly|standup|post-mortem|incident|contract|manager|boss/i, '494'],
  [/parking|b2-plant|機房|facility|電氣|機電/i, '448'],
  [/yuyu|餘裕之境|floorplan|建築|facade|大樓|journey|night-train|夜航|sandtable|沙盤/i, '920'],
  [/hd2d|godot|game|gamedev|sakurai|遊戲/i, '997'],
  [/camera|運鏡|video|film|hyperframes|colorist|剪輯/i, '987'],
  [/music|composer|audio|音樂|playlist/i, '910'],
  [/ui-ux|impeccable|taste-skill|hallmark|design|ux|frontend/i, '964'],
  [/\bart\b|atelier|artist|painted|繪畫|畫室|原畫|poster|benming|本命/i, '940'],
  [/img2threejs|three|3d|realism|verify|tester|reviewer|verifier|devicelab/i, '312'],
  [/vendor\/|skills\/|SKILL\.md|superpowers|task-observer|stop-slop|vercel|tarot|claude-mem|kit|TOOLKIT|tools\//i, '312.8'],
  [/librar|catalog|README|STATUS|AGENTS|REQUIREMENTS|FRAMEWORK/i, '029'],
];
const classify = (key, fallback = '000') => { for (const [re, c] of RULES) if (re.test(key)) return c; return fallback; };

// ───────── 5. Markdown 工具 ─────────
const stripFront = s => s.replace(/^---\n[\s\S]*?\n---\n/, '');
const frontField = (s, k) => { const m = s.match(/^---\n([\s\S]*?)\n---/); if (!m) return null; const f = m[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm')); return f ? f[1].replace(/^["']|["']$/g, '').trim() : null; };
const plain = s => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_>#|]/g, '').replace(/\s+/g, ' ').trim();
const h1Of = s => { const m = stripFront(s).match(/^#[ \t]+(.+)$/m); return m ? plain(m[1]) : null; };
const headings = s => [...stripFront(s).replace(/```[\s\S]*?```/g, '').matchAll(/^(#{2,3})[ \t]+(.+)$/gm)].map(m => ({ lv: m[1].length, t: plain(m[2]) })).filter(h => h.t).slice(0, 40);
function abstractOf(s) {
  const fm = frontField(s, 'description'); if (fm) return fm.slice(0, 240);
  const body = stripFront(s).replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/);
  for (const para of body) {
    const t = para.trim(); if (!t || /^#/.test(t) || /^\|/.test(t) || /^[-*] /.test(t) && t.length < 40) continue;
    const p = plain(t.replace(/^>\s?/gm, '')); if (p.length >= 18) return p.length > 240 ? p.slice(0, 236) + '…' : p;
  }
  return '';
}
const wordsOf = s => { const cjk = (s.match(/[㐀-鿿豈-﫿]/g) || []).length; const lat = (s.replace(/[㐀-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length; return cjk + lat; };
function splitTitle(t, fallback) {
  t = (t || fallback || '').trim();
  const m = t.match(/^(.{2,30}?)(?:[：:｜|—]|\s–\s)\s*(.+)$/) || t.match(/^(.{2,30}?)（(.+)）$/);
  return m ? { title: m[1].trim(), subtitle: m[2].trim() } : { title: t, subtitle: '' };
}
// 去除私人行；回傳 [乾淨文字, 被拿掉的行數]
function redact(s) { let n = 0; const out = s.split('\n').map(l => PRIVATE_LINE.test(l) ? (n++, '> （此行含個人持倉／金額資料，依館規不上架）') : l).join('\n'); return [out, n]; }

// ───────── 6. 把檔案組成「書」─────────
const books = []; const claimed = new Set(); const claimedImg = new Set();
const isImgUsed = p => claimedImg.has(p);
function imgsIn(dir) { return files.img.filter(p => p.startsWith(dir + '/') && !claimedImg.has(p)); }
function addBook(b) {
  b.sources = b.sources || []; b.chapters = b.chapters || [];
  for (const s of b.sources) claimed.add(s);
  for (const c of b.chapters) for (const im of c.images || []) claimedImg.add(im.src);
  books.push(b); return b;
}
function chapterFromMd(p, titleOverride) {
  const raw = read(p); const [md, red] = redact(stripFront(raw));
  // 內文圖片：相對路徑換成 repo 路徑
  const images = [];
  const fixed = md.replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (all, alt, src) => {
    if (/^https?:/.test(src)) return all;
    const abs = path.posix.normalize(path.posix.join(path.posix.dirname(p), decodeURI(src)));
    if (files.img.includes(abs)) { images.push({ src: abs, cap: alt }); return `![${alt}](repo:${abs})`; }
    return `（圖：${alt || src}）`;
  });
  return { title: titleOverride || h1Of(raw) || path.basename(p, '.md'), path: p, md: fixed, images, redacted: red };
}
const albumChapter = (title, imgs) => ({ title, md: '', images: imgs.map(src => ({ src, cap: path.basename(src).replace(/\.[^.]+$/, '') })) });

// 6a. 外部技能書：vendor/<套件>
for (const pkg of fs.readdirSync(path.join(ROOT, 'vendor'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort()) {
  const dir = `vendor/${pkg}`; const mds = files.md.filter(p => p.startsWith(dir + '/'));
  if (!mds.length) continue;
  const order = p => /SOURCE\.md$/.test(p) ? 0 : /\/SKILL\.md$/.test(p) && p.split('/').length === 3 ? 1 : /README/i.test(p) ? 2 : 3;
  mds.sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  const src = exists(`${dir}/SOURCE.md`) ? read(`${dir}/SOURCE.md`) : '';
  const upstream = (src.match(/來源[：:]\s*`?([^`\n]+)`?/) || [])[1] || pkg;
  const license = (src.match(/授權[：:]\s*([^（(\n，,]+)/) || [])[1] || '見原始套件授權';
  const main = mds.find(p => /SKILL\.md$/.test(p)) || mds.find(p => /README/i.test(p)) || mds[0];
  const mainRaw = read(main);
  const name = frontField(mainRaw, 'name') || pkg;
  addBook({ kind: 'skill', key: dir, cls: classify(dir, '312.8'), sources: mds,
    title: `${name} 技能書`, subtitle: (frontField(mainRaw, 'description') || abstractOf(mainRaw)).slice(0, 60),
    resp: [{ r: '原著', n: upstream.replace(/^https:\/\/github\.com\//, '') }, { r: '收錄審查', n: '索典人（研究圖書館員）' }],
    publisher: `開源社群（${license.trim()}）`, abstract: abstractOf(src || mainRaw) || abstractOf(mainRaw),
    chapters: [...mds.map(p => chapterFromMd(p, p.replace(dir + '/', ''))), ...(imgsIn(dir).length ? [albumChapter('附圖', imgsIn(dir))] : [])] });
}

// 6b. 工作室自己的技能：skills/<x>
for (const d of [...new Set(files.md.filter(p => p.startsWith('skills/')).map(p => p.split('/').slice(0, 2).join('/')))]) {
  const mds = files.md.filter(p => p.startsWith(d + '/') || p === d);
  const main = mds.find(p => /SKILL\.md$/.test(p)) || mds[0]; const raw = read(main);
  addBook({ kind: 'skill', key: d, cls: classify(d + raw.slice(0, 400), '312.8'), sources: mds,
    title: `${frontField(raw, 'name') || path.basename(d)} 技能書`, subtitle: (frontField(raw, 'description') || '').slice(0, 60),
    resp: [{ r: '著', n: '餘裕之境工作室' }], abstract: abstractOf(raw), chapters: mds.map(p => chapterFromMd(p)) });
}

// 6c. 人物傳記：roles/<id>.json ＋ roles/prompts/<id>.md ＋ memory/roles/<id>.md ＋ memory/works/<id>/
for (const [id, j] of Object.entries(ROLES)) {
  const L = [];
  L.push(`# ${j.name}`, '', `> ${j.motto || ''}`, '', `**職位**：${j.post}　**樓層**：${j.floor || '—'}　**直屬**：${roleName(j.reportsTo) || '—'}`, '');
  if (j.origin) L.push('## 出身', '', j.origin, '');
  if (j.persona) L.push('## 個性', '', `- 個性：${j.persona.personality || ''}`, `- 說話：${j.persona.tone || ''}`, `- 決策：${j.persona.decisionStyle || ''}`, '');
  if (j.mind) L.push('## 獨立思維', '', typeof j.mind === 'string' ? j.mind : JSON.stringify(j.mind, null, 1).replace(/[{}"]/g, ''), '');
  if (j.ability) L.push('## 招牌能力：' + (j.ability.name || ''), '', j.ability.desc || '', '', j.ability.cost ? `代價：${j.ability.cost}` : '', '');
  if (j.duties?.length) L.push('## 職責', '', ...j.duties.map(x => `- ${typeof x === 'string' ? x : JSON.stringify(x)}`), '');
  if (j.skills?.length) L.push('## 專業技能', '', ...j.skills.map(x => `- ${typeof x === 'string' ? x : x.name || JSON.stringify(x)}`), '');
  if (j.realWorld) L.push('## 現實依據', '', typeof j.realWorld === 'string' ? j.realWorld : JSON.stringify(j.realWorld).replace(/[{}"[\]]/g, ' '), '');
  if (j.look) L.push('## 外形', '', `- 輪廓：${j.look.silhouette || ''}`, `- 代表色：${j.look.color || ''}`, `- 隨身物：${j.look.item || ''}`, '');
  if (j.habits) L.push('## 習慣', '', `- 工作時：${j.habits.atWork || ''}`, `- 休息時：${j.habits.atRest || ''}`, '');
  const chapters = [{ title: '傳記', path: `roles/${id}.json`, md: redact(L.join('\n'))[0], images: [] }];
  const srcs = [`roles/${id}.json`];
  for (const p of [`roles/prompts/${id}.md`, `memory/roles/${id}.md`]) if (files.md.includes(p)) { chapters.push(chapterFromMd(p, p.startsWith('roles/') ? '工作守則' : '記憶與經歷')); srcs.push(p); }
  const works = files.md.filter(p => p.startsWith(`memory/works/${id}/`)).sort((a, b) => /README/.test(a) ? -1 : /README/.test(b) ? 1 : a.localeCompare(b));
  for (const p of works) { chapters.push(chapterFromMd(p, '作品集：' + (h1Of(read(p)) || path.basename(p, '.md')))); srcs.push(p); }
  const wimgs = imgsIn(`memory/works/${id}`); if (wimgs.length) chapters.push(albumChapter('作品圖版', wimgs));
  addBook({ kind: 'bio', key: `bio/${id}`, cls: '781', sources: srcs, title: `${j.name}傳`, subtitle: `${j.post}的獨立思維、招牌能力與作品集`,
    resp: [{ r: '傳主', n: j.name }, { r: '著', n: '餘裕之境工作室' }, { r: '編', n: '點墨師（工作室管理）' }], abstract: `${j.motto || ''} ${j.ability?.desc || ''}`.trim().slice(0, 240), chapters });
}

// 6d. 連續出版品：依資料夾＋月份合成一期
const SERIALS = [
  { re: /^memory\/finance-office\/股市複盤\/(\d{4}-\d{2})\//, name: '台股復盤月刊', pub: '漂價廳', cls: '563.5', ed: '觀潮令' },
  { re: /^memory\/finance-office\/當沖演練\/(?:每日演練|每日dtlab|盤前計畫)\/(\d{4}-\d{2})/, name: '當沖演練月誌', pub: '漂價廳', cls: '563.53', ed: '漂價廳當沖小組' },
  { re: /^memory\/finance-office\/當沖學習\/(?:每日檢討|盤中紙上|colab結果)\/.*?(\d{4}-\d{2})/, name: '當沖學習檢討月誌', pub: '漂價廳', cls: '563.53', ed: '漂價廳當沖小組' },
  { re: /^memory\/finance-office\/量化平台\/[^/]+\/(\d{4}-\d{2})/, name: '量化平台巡檢月報', pub: '漂價廳', cls: '563.5', ed: '量序值班角色' },
  { re: /^memory\/finance-office\/操盤室\/(\d{4}-\d{2})\//, name: '操盤室紀要', pub: '漂價廳', cls: '563.5', ed: '漂價廳' },
  { re: /^memory\/journals\/([a-z0-9-]+)\//, name: null, pub: '餘裕之境工作室', cls: null, ed: null, byRole: true },
  { re: /^reference\/daily-realism\/(?:weekly\/)?(\d{4}-\d{2})/, name: '每日寫實升級紀錄月刊', pub: '餘裕之境工作室', cls: '920', ed: '每日寫實升級排程' },
  { re: /^reference\/verify\/(\d{4}-\d{2})/, name: '大樓驗證巡檢影像月刊', pub: '餘裕之境工作室', cls: '312', ed: '核驗員、測試員' },
  { re: /^memory\/proposals\/(\d{4}-\d{2})/, name: '員工提案彙編', pub: '餘裕之境工作室', cls: '494', ed: '大掌錨（老闆）' },
];
{
  const issues = new Map();
  const put = (p, isImg) => {
    for (const s of SERIALS) {
      const m = p.match(s.re); if (!m) continue;
      const key = s.byRole ? `journal/${m[1]}` : `${s.name}/${m[1]}`;
      if (!issues.has(key)) issues.set(key, { s, k: m[1], md: [], img: [] });
      issues.get(key)[isImg ? 'img' : 'md'].push(p); return true;
    }
    return false;
  };
  files.md.filter(p => !claimed.has(p)).forEach(p => put(p, false));
  files.img.filter(p => !claimedImg.has(p)).forEach(p => put(p, true));
  for (const [key, it] of [...issues].sort()) {
    const { s, k } = it;
    const chapters = it.md.sort().map(p => chapterFromMd(p));
    // 圖：依日期資料夾分章
    const byDir = {}; it.img.sort().forEach(p => (byDir[path.posix.dirname(p)] ||= []).push(p));
    for (const [d, imgs] of Object.entries(byDir)) chapters.push(albumChapter(d.split('/').slice(-1)[0], imgs));
    if (s.byRole) {
      const j = ROLES[k]; const nm = j ? j.name : k === 'company' ? '公司決策' : k;
      addBook({ kind: 'periodical', key, cls: classify(`${k} ${j?.post || ''}`, '494'), sources: it.md, title: `${nm}工作日誌`, subtitle: j ? j.post : '',
        resp: [{ r: '著', n: roleName(k) || k }], publisher: s.pub, abstract: abstractOf(read(it.md[0] || '')) || `${nm}的每日工作紀錄。`, chapters, serial: `${nm}工作日誌` });
    } else {
      const [y, mo] = k.split('-');
      addBook({ kind: 'periodical', key, cls: s.cls, sources: it.md, title: s.name, subtitle: `${y} 年 ${Number(mo)} 月號（共 ${chapters.length} 篇）`,
        resp: [{ r: '編', n: s.ed }], publisher: s.pub, abstract: chapters.slice(0, 3).map(c => c.title).join('、') + (chapters.length > 3 ? '…' : ''), chapters, serial: s.name, issue: k });
    }
  }
}

// 6e. 投研會議：每個案子一冊
for (const d of [...new Set(files.md.filter(p => p.startsWith('memory/finance-office/投研會議/')).map(p => p.split('/').slice(0, 4).join('/')))]) {
  const mds = files.md.filter(p => p.startsWith(d + '/')).sort((a, b) => /報告/.test(a) ? -1 : /報告/.test(b) ? 1 : a.localeCompare(b));
  addBook({ kind: 'book', key: d, cls: '563.5', sources: mds, title: `投研會議：${d.split('/').pop()}`, subtitle: '分工研究、辯論與研究報告（非投資建議）',
    resp: [{ r: '著', n: '漂價廳五席分析師' }, { r: '主持', n: roleName('fin-chief') || '漂價廳主任' }], publisher: '漂價廳', abstract: abstractOf(read(mds[0])), chapters: mds.map(p => chapterFromMd(p)) });
}

// 6f. 專案：projects/<p> 一冊
for (const d of [...new Set([...files.md, ...files.img].filter(p => p.startsWith('projects/')).map(p => p.split('/').slice(0, 2).join('/')))]) {
  const mds = files.md.filter(p => p.startsWith(d + '/') && !claimed.has(p)).sort((a, b) => /README/.test(a) ? -1 : /README/.test(b) ? 1 : a.localeCompare(b));
  const imgs = imgsIn(d); if (!mds.length && !imgs.length) continue;
  const raw = mds.length ? read(mds[0]) : '';
  addBook({ kind: imgs.length > mds.length * 3 ? 'album' : 'book', key: d, cls: classify(d + raw.slice(0, 300), '312'), sources: mds, title: h1Of(raw) || `專案 ${path.basename(d)}`, subtitle: '專案紀錄',
    resp: [{ r: '著', n: '餘裕之境工作室' }], abstract: abstractOf(raw) || `${path.basename(d)} 專案的圖片與紀錄。`,
    chapters: [...mds.map(p => chapterFromMd(p)), ...(imgs.length ? [albumChapter('圖版', imgs)] : [])] });
}

// 6g. 健身與運動科學研究（GPT 已驗證，Quan 2026-12-09 指定併入）
const FIT = 'references/fitness-research';
if (exists(FIT)) {
  const htmlP = `${FIT}/健身與運動科學研究報告.html`;
  const html2md = h => h.replace(/[\s\S]*?<body[^>]*>/i, '').replace(/<(script|style|nav)[\s\S]*?<\/\1>/gi, '')
    .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (m, l, t) => `\n\n${'#'.repeat(Number(l))} ${t.replace(/<[^>]+>/g, '').trim()}\n\n`)
    .replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (m, r) => '\n| ' + [...r.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(c => c[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).join(' | ') + ' |')
    .replace(/<\/thead>/gi, '').replace(/<li[^>]*>/gi, '\n- ').replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, '**$2**').replace(/<\/(p|div|section|ul|ol|table|blockquote)>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n').replace(/(\|[^\n]*\|)\n(?!\|)/g, '$1\n\n')
    // 表格第一列後補分隔線
    .replace(/((?:^|\n\n)\| [^\n]+ \|)(\n\|)/g, (m, a, b) => `${a}\n|${' --- |'.repeat((a.match(/\|/g).length - 1))}${b}`);
  if (exists(htmlP)) {
    const md = html2md(read(htmlP)); const parts = md.split(/\n(?=## )/);
    addBook({ kind: 'book', key: `${FIT}/report`, cls: '528.947', sources: [htmlP, `${FIT}/健身與運動科學－重算紀錄.txt`, `${FIT}/健身與運動科學－重算.mjs`],
      title: '健身與運動科學研究報告', subtitle: '肌力、肌肥大、營養、解剖與恢復的證據整理（含公開數據重算）',
      resp: [{ r: '研究與驗證', n: 'GPT（Quan 委託）' }, { r: '收錄', n: '索典人（研究圖書館員）' }, { r: '審閱', n: roleName('coach') || '健身教練' }],
      publisher: '餘裕之境工作室', abstract: abstractOf(md),
      chapters: [...parts.map(p => ({ title: (p.match(/^##?\s+(.+)/m) || [, '前言'])[1], md: p, images: [] })),
        { title: '附錄：公開數據重算紀錄', md: '```\n' + read(`${FIT}/健身與運動科學－重算紀錄.txt`) + '\n```', images: [] },
        { title: '附錄：重算程式', md: '```js\n' + read(`${FIT}/健身與運動科學－重算.mjs`) + '\n```', images: [] }] });
  }
  // 文獻矩陣：每一筆是一本書或一篇期刊論文（真實書目，ISBN 只用原文載明的）
  const csvP = `${FIT}/健身與運動科學－文獻矩陣.csv`;
  if (exists(csvP)) {
    const rows = []; { const s = read(csvP).replace(/^﻿/, ''); let row = [], cell = '', q = false;
      for (let i = 0; i < s.length; i++) { const ch = s[i];
        if (q) { if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
        else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (ch !== '\r') cell += ch; }
      if (cell || row.length) { row.push(cell); rows.push(row); } }
    const head = rows.shift();
    const DOMAIN_CLS = { '書籍與指南': '528.9', '訓練與體能': '528.94', '營養與飲食': '411.3', '解剖與生物力學': '394', '恢復、睡眠與內分泌': '397', '研究方法': '501.2' };
    for (const r of rows.filter(r => r.length >= 10 && r[0])) {
      const o = Object.fromEntries(head.map((h, i) => [h, r[i] || '']));
      const isbn = (o['限制或查核位置'].match(/ISBN\s*([0-9Xx-]{10,17})/) || [])[1] || (o['網址'].match(/(97[89]\d{10})/) || [])[1] || null;
      const isBook = /書|指南|教科|專書/.test(o['研究類型']) || o['領域'] === '書籍與指南';
      const t = splitTitle(o['原文題名']);
      addBook({ kind: isBook ? 'reference' : 'article', key: `${FIT}/${o['編號']}`, cls: DOMAIN_CLS[o['領域']] || '528.9', sources: [csvP],
        title: t.title, subtitle: t.subtitle, lang: 'en', resp: [{ r: '著', n: o['作者或機構'] }], publisher: o['出版來源'], pubYear: o['年份'],
        realIsbn: isbn ? isbn.replace(/-/g, '') : null, url: o['網址'], refNo: o['編號'],
        abstract: `可回答：${o['可支持的問題']}。`,
        chapters: [{ title: '書目與查核卡', md: [`# ${o['原文題名']}`, '', `| 欄位 | 內容 |`, `| --- | --- |`, ...head.map(h => `| ${h} | ${(o[h] || '—').replace(/\|/g, '／')} |`), '',
          `> 這是一張「館藏查核卡」：原文請到出版來源閱讀（${o['網址']}）。查核深度「${o['查核深度']}」代表 GPT 實際讀到的範圍。`].join('\n'), images: [] }] });
    }
  }
}

// 6h. 其他每一份 Markdown 各成一冊
for (const p of files.md.filter(p => !claimed.has(p))) {
  const raw = read(p); if (stripFront(raw).trim().length < 40) continue;
  const t = splitTitle(h1Of(raw), path.basename(p, '.md'));
  const dirRole = (p.match(/^memory\/works\/([a-z0-9-]+)\//) || [])[1];
  addBook({ kind: 'book', key: p, cls: classify(p + ' ' + t.title + ' ' + headings(raw).map(h => h.t).join(' ')), sources: [p],
    title: t.title, subtitle: t.subtitle, resp: [{ r: '著', n: dirRole ? roleName(dirRole) : p.startsWith('memory/finance-office') ? '漂價廳' : '餘裕之境工作室' }],
    abstract: abstractOf(raw), chapters: [chapterFromMd(p)] });
}

// 6i. 剩下的圖片：依資料夾編成圖冊
{
  const byDir = {}; files.img.filter(p => !claimedImg.has(p)).forEach(p => (byDir[path.posix.dirname(p)] ||= []).push(p));
  for (const [d, imgs] of Object.entries(byDir).sort()) {
    const name = d.split('/').slice(-2).join(' ');
    addBook({ kind: 'album', key: `album:${d}`, cls: classify(d, '940'), sources: [], title: `${d.split('/').pop()} 圖冊`, subtitle: `${d}（${imgs.length} 幅）`,
      resp: [{ r: '圖', n: /artist|art/.test(d) ? '彩圖師（視覺設計師）' : '餘裕之境工作室' }], abstract: `收錄 ${name} 的 ${imgs.length} 幅圖。`,
      chapters: [albumChapter('圖版', imgs)] });
  }
}

// 6j. 原文／研究登記卡（dashboard/library/registry.json，PR #114 的 books.json 併進來；原檔不在 repo 的只登記索引）
const REG = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'registry.json'), 'utf8')); } catch { return { cards: [] }; } })();
const MEDIA = { text: '文字', video: '影片', image: '圖', link: '連結' };
for (const c of REG.cards) {
  const md = [`# ${c.title}${c.subtitle ? '：' + c.subtitle : ''}`, '', '| 欄位 | 內容 |', '| --- | --- |',
    `| 層 | ${c.layer === 'original' ? '原文（原樣保存，只看不改）' : '研究（工作室整理的筆記與結論）'} |`, `| 形式 | ${MEDIA[c.media] || c.media} |`,
    c.locked ? '| 鎖定 | 是：內容與順序不改、不拆解 |' : '', c.linksTo ? `| 對照原文 | ${(REG.cards.find(x => x.id === c.linksTo) || {}).title || c.linksTo} |` : '',
    `| 說明 | ${(c.note || '—').replace(/\|/g, '／')} |`, '', `> ${REG.rule}`].filter(Boolean).join('\n');
  addBook({ kind: 'record', key: `registry:${c.id}`, regId: c.id, cls: c.cls || '029', sources: ['dashboard/library/registry.json'], title: c.title, subtitle: c.subtitle || '',
    resp: [{ r: c.layer === 'original' ? '原作提供' : '整理', n: c.layer === 'original' ? 'Quan（原檔）' : 'GPT／Muse／Claude（三方研究）' }, { r: '登記', n: '索典人（研究圖書館員）' }],
    publisher: '餘裕之境工作室', abstract: c.note || '', layer: c.layer, locked: !!c.locked, media: c.media, linksToReg: c.linksTo || null,
    chapters: [{ title: '登記卡', md, images: [] }] });
}

// 6j2. Claude 帳號 Skill 登記卡（dashboard/library/skills.json，191 張：自有／內建／外掛）。Skill 原文留在帳號，不進 repo；卡上只寫用途與這次用在哪
const SKL = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'skills.json'), 'utf8')); } catch { return { skills: [] }; } })();
const SKL_STATUS = { '用到': '這次用到', '保留': '這次不用，保留給日後', '不適用': '這次不適用' };
for (const k of SKL.skills) {
  const full = k.source === '外掛' ? `${k.group}:${k.name}` : k.name;
  const md = [`# ${full}`, '', '| 欄位 | 內容 |', '| --- | --- |', `| 來源 | ${k.source}${k.source === '外掛' ? `（${k.group}）` : ''} |`,
    `| 用途 | ${(k.use || '—').replace(/\|/g, '／')} |`, `| 這次翻新 | ${SKL_STATUS[k.status] || k.status} |`, `| 用在哪／理由 | ${(k.apply || '—').replace(/\|/g, '／')} |`,
    '', `> ${SKL.note}`].join('\n');
  addBook({ kind: 'skillcard', key: `skillcard:${k.id}`, cls: '312.8', sources: ['dashboard/library/skills.json'], title: full, subtitle: `${k.source}・${k.status}・${k.use || ''}`,
    resp: [{ r: '登記', n: '索典人（研究圖書館員）' }, { r: '應用', n: 'Claude 工匠' }], publisher: '餘裕之境工作室', abstract: `${k.use}。這次：${k.apply}`,
    layer: 'research', skillStatus: k.status, skillSource: k.source, chapters: [{ title: 'Skill 登記卡', md, images: [] }] });
}

// 6k. 每一本標「原文」或「研究」：原樣收錄的技能原文、日誌、圖冊＝原文；工作室寫的書、傳記、文獻查核卡＝研究
const LAYER_OF_KIND = { skill: 'original', periodical: 'original', album: 'original', book: 'research', bio: 'research', article: 'research', reference: 'research' };
for (const b of books) if (!b.layer) b.layer = LAYER_OF_KIND[b.kind] || 'research';

// ───────── 7. 書目欄位：版次、館藏號、裝幀規格、索書號 ─────────
const prev = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'catalog.json'), 'utf8')); } catch { return null; } })();
const prevById = new Map((prev?.books || []).map(b => [b.id, b]));
const regBase = new Map((prev?.books || []).map(b => [b.id, b.reg]));
let regNext = Math.max(0, ...[...regBase.values()].map(r => Number(String(r).slice(9, 15)) || 0)) + 1;
const luhn = s => { let sum = 0; [...s].reverse().forEach((c, i) => { let d = Number(c); if (i % 2 === 0) { d *= 2; if (d > 9) d -= 9; } sum += d; }); return (10 - sum % 10) % 10; };
const isbnOk = s => { if (!/^\d{13}$/.test(s)) return false; const t = [...s].reduce((a, c, i) => a + Number(c) * (i % 2 ? 3 : 1), 0); return t % 10 === 0; };
const ZCOLOR = { Z1: '#6f5b45', Z2: '#3b5b7a', Z3: '#2f6b5e', Z4: '#a2442f', Z5: '#8a6d2a', Z6: '#1f4f3f', Z7: '#2d4a8a', Z8: '#7a3b6b', Z9: '#5b4a7a' };
const hue = s => parseInt(crypto.createHash('md5').update(s).digest('hex').slice(0, 6), 16);
const cutter = s => { const c = (s || 'X').trim()[0]; return /[A-Za-z]/.test(c) ? c.toUpperCase() + String(hue(s) % 900 + 100) : String(c.codePointAt(0) % 9000 + 1000); };

for (const b of books) {
  b.id = crypto.createHash('sha1').update(b.key).digest('hex').slice(0, 10);
  const text = b.chapters.map(c => c.md).join('\n');
  const words = wordsOf(text); const imgN = b.chapters.reduce((a, c) => a + (c.images?.length || 0), 0);
  const h = histOf(b.sources);
  b.year = (String(b.pubYear || '').match(/\d{4}/) || [h.first.slice(0, 4)])[0];
  b.firstDate = h.first; b.lastDate = h.last;
  b.edition = b.kind === 'article' ? '期刊論文' : b.kind === 'reference' ? '見原版次' : h.n <= 1 ? '初版' : `修訂版（第 ${h.n} 版）`;
  b.editionNote = b.kind === 'article' || b.kind === 'reference' ? `原刊 ${b.pubYear}` : h.n <= 1 ? `${h.first} 初版` : `${h.first} 初版，${h.last} 第 ${h.n} 版`;
  b.publisher = b.publisher || '餘裕之境出版部（工作室內部）';
  b.place = b.lang === 'en' ? '—' : '高雄';
  if (!regBase.has(b.id)) regBase.set(b.id, `YYL-${b.year}-${String(regNext++).padStart(6, '0')}`);
  const regCore = regBase.get(b.id).slice(0, 15); b.reg = `${regCore}-${luhn(regCore.replace(/\D/g, ''))}`;
  b.isbn = b.realIsbn && isbnOk(b.realIsbn) ? { kind: 'ISBN', v: b.realIsbn.replace(/^(\d{3})(\d)(\d{3})(\d{5})(\d)$/, '$1-$2-$3-$4-$5') } : { kind: '館內登錄號（非 ISBN）', v: b.reg };
  b.zone = ZONE_OF_CLASS(b.cls, b.kind); b.clsName = CLASS_NAME[b.cls] || CLASS_NAME[b.cls.slice(0, 3)] || '';
  b.call = `${b.cls} ${cutter(b.kind === 'skillcard' ? b.title : (b.resp[0] || {}).n || b.title)} ${b.year}`;
  b.toc = b.chapters.length > 1 ? b.chapters.map(c => c.title).slice(0, 60) : headings(b.chapters[0]?.md || '').map(x => (x.lv === 3 ? '　' : '') + x.t);
  const pages = Math.max(b.kind === 'album' ? 8 : 4, Math.ceil(words / 620) + Math.ceil(imgN / (b.kind === 'album' ? 1 : 2)));
  const size = b.kind === 'record' || b.kind === 'skillcard' ? '登記卡盒（卡片 12.5×7.5 cm）' : b.kind === 'album' ? '8 開（27×39 cm）' : b.kind === 'periodical' ? '菊 8 開（21×28.5 cm）' : b.kind === 'article' ? 'A4（21×29.7 cm）' : pages > 200 ? '16 開（19×26 cm）' : '25 開（15×21 cm）';
  const bind = b.kind === 'record' || b.kind === 'skillcard' ? '索引登記卡' : b.kind === 'article' ? '期刊抽印本' : b.kind === 'periodical' ? (pages > 64 ? '膠裝' : '騎馬釘') : pages >= 240 || b.kind === 'album' || b.kind === 'bio' ? '精裝' : '平裝';
  b.binding = { type: bind, pages, size, price: b.kind === 'article' || b.kind === 'reference' ? '原版定價見出版者；館內僅收查核卡' : '非賣品（館內閱覽）',
    ebook: `${b.kind === 'album' ? '圖檔 ' + imgN + ' 幅' : 'Markdown 電子版'}，約 ${words.toLocaleString('en-US')} 字${imgN && b.kind !== 'album' ? `、圖 ${imgN} 幅` : ''}` };
  b.words = words; b.imgs = imgN;
  const H = { album: 1.25, periodical: 1.18, article: 1.2, bio: 1.06 }[b.kind] || (pages > 200 ? 1.12 : 1);
  b.spine = { color: b.kind === 'skill' ? '#2d4a8a' : `hsl(${(hue(b.id) % 40) - 20 + ({ Z1: 30, Z2: 210, Z3: 165, Z4: 10, Z5: 40, Z6: 150, Z7: 220, Z8: 300, Z9: 265 }[b.zone] || 30)}, ${30 + hue(b.key) % 25}%, ${26 + hue(b.title) % 18}%)`, h: H, t: Math.min(0.09, 0.012 + pages * 0.00018) };
  b.redacted = b.chapters.reduce((a, c) => a + (c.redacted || 0), 0);
  // 實體冊數：多章且每章有份量的書，拆成多冊（叢書、合訂期刊）；3D 書架一冊一本
  const real = b.chapters.map((c, i) => ({ i, t: c.title, w: wordsOf(c.md), im: (c.images || []).length })).filter(c => c.w >= 400 || c.im > 3);
  b.vols = b.chapters.length >= 3 && real.length >= 2 ? real.map(c => ({ c: c.i, t: String(c.t).slice(0, 40), p: Math.max(4, Math.ceil(c.w / 620) + Math.ceil(c.im / 2)) })) : [{ c: 0, t: '', p: pages }];
}
// 研究 → 原文配對（成對翻看）
const byReg = new Map(books.filter(b => b.regId).map(b => [b.regId, b]));
for (const b of books) if (b.linksToReg && byReg.has(b.linksToReg)) { const o = byReg.get(b.linksToReg); b.linksTo = o.id; (o.pairs ||= []).push(b.id); }
// 新書展示：最近上架或改版的 30 冊
[...books].filter(b => b.kind !== 'skillcard' && b.kind !== 'record').sort((a, b) => b.lastDate.localeCompare(a.lastDate)).forEach((b, i) => { b.isNew = i < 30; });   // 登記卡不進新書展示
books.sort((a, b) => a.cls.localeCompare(b.cls, 'en', { numeric: true }) || a.call.localeCompare(b.call) || a.title.localeCompare(b.title));

// ───────── 8. 寫檔 ─────────
fs.mkdirSync(path.join(OUT, 'books'), { recursive: true });
const keep = new Set();
for (const b of books) {
  const body = { id: b.id, title: b.title, chapters: b.chapters.map(c => ({ title: c.title, path: c.path || null, md: c.md, images: (c.images || []).map(im => ({ src: im.src, cap: im.cap })) })) };
  const f = path.join(OUT, 'books', b.id + '.js'); keep.add(b.id + '.js');
  const s = 'window.__LIBBOOK__&&window.__LIBBOOK__(' + JSON.stringify(body) + ');\n';
  // script 載入：雙擊開檔（file://）也讀得到
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s);
}
for (const f of fs.readdirSync(path.join(OUT, 'books'))) if (!keep.has(f)) fs.unlinkSync(path.join(OUT, 'books', f));
const META = ['id', 'kind', 'cls', 'clsName', 'call', 'zone', 'title', 'subtitle', 'resp', 'publisher', 'place', 'year', 'edition', 'editionNote', 'isbn', 'reg', 'abstract', 'toc', 'binding', 'spine', 'isNew', 'url', 'refNo', 'serial', 'issue', 'firstDate', 'lastDate', 'sources', 'words', 'imgs', 'redacted', 'lang', 'vols', 'layer', 'locked', 'media', 'linksTo', 'pairs', 'skillStatus', 'skillSource'];
const catalog = {
  name: '餘裕之境圖書館', generated: today, note: '館藏＝工作室資料庫。由 tools/library/build.mjs 自動編目；ISBN 欄只有真實出版品才填真 ISBN，其餘為館內登錄號（非 ISBN）。',
  zones: ZONES.map(z => ({ ...z, count: z.id === 'Z0' ? books.filter(b => b.isNew).length : books.filter(b => b.zone === z.id).length })),
  classes: CLASS_NAME,
  stats: { books: books.length, words: books.reduce((a, b) => a + b.words, 0), images: books.reduce((a, b) => a + b.imgs, 0), redactedLines: books.reduce((a, b) => a + b.redacted, 0),
    byKind: books.reduce((a, b) => (a[b.kind] = (a[b.kind] || 0) + 1, a), {}), byLayer: books.reduce((a, b) => (a[b.layer] = (a[b.layer] || 0) + 1, a), {}) },
  layers: { original: '原文：原樣保存，只看不改（技能原文、日誌、圖冊、原檔登記）', research: '研究：工作室整理的書、傳記、筆記、文獻查核卡；有 linksTo 的成對翻看' },
  books: books.map(b => Object.fromEntries(META.filter(k => b[k] !== undefined && b[k] !== null).map(k => [k, b[k]]))),
};
const catS = JSON.stringify(catalog);
const old = fs.existsSync(path.join(OUT, 'catalog.json')) ? fs.readFileSync(path.join(OUT, 'catalog.json'), 'utf8') : '';
const stable = s => s.replace(/"generated":"[^"]+"/, '');
if (stable(old) !== stable(catS)) { fs.writeFileSync(path.join(OUT, 'catalog.json'), catS); fs.writeFileSync(path.join(OUT, 'catalog.js'), 'window.__LIBRARY__=' + catS + ';\n'); }

// ───────── 9. 縮圖（閱讀器用；原圖在 npm run serve 時走 /repo/）─────────
if (!args.has('--no-thumbs')) {
  const all = [...new Set(books.flatMap(b => b.chapters.flatMap(c => (c.images || []).map(i => i.src))))];
  fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
  const want = new Map(all.map(p => [crypto.createHash('sha1').update(p + fs.statSync(path.join(ROOT, p)).size).digest('hex').slice(0, 14) + '.jpg', p]));
  const todo = [...want].filter(([f]) => !fs.existsSync(path.join(OUT, 'img', f)));
  if (todo.length) {
    const py = `import sys,json\nfrom PIL import Image\nfor out,src in json.load(sys.stdin):\n  try:\n    im=Image.open(src);im.thumbnail((480,480));im=im.convert('RGB');im.save(out,'JPEG',quality=72,optimize=True,progressive=True)\n  except Exception as e: print('skip',src,e)\n`;
    execFileSync('python3', ['-I', '-c', py], { input: JSON.stringify(todo.map(([f, p]) => [path.join(OUT, 'img', f), path.join(ROOT, p)])), stdio: ['pipe', 'inherit', 'inherit'] });
  }
  for (const f of fs.readdirSync(path.join(OUT, 'img'))) if (!want.has(f)) fs.unlinkSync(path.join(OUT, 'img', f));
  const map = Object.fromEntries([...want].map(([f, p]) => [p, f]));
  const mapS = 'window.__LIBRARY_IMG__=' + JSON.stringify(map) + ';\n';
  const mf = path.join(OUT, 'img-map.js'); if (!fs.existsSync(mf) || fs.readFileSync(mf, 'utf8') !== mapS) fs.writeFileSync(mf, mapS);
}

const st = catalog.stats;
console.log(`餘裕之境圖書館：${st.books} 冊（${Object.entries(st.byKind).map(([k, v]) => `${k} ${v}`).join('、')}），約 ${st.words.toLocaleString()} 字、圖 ${st.images} 幅；私人行遮蔽 ${st.redactedLines} 行。`);
for (const z of catalog.zones) console.log(`  ${z.id} ${z.name}：${z.count}`);
if (args.has('--check')) {
  const bad = books.filter(b => !b.title || !b.resp?.length || !b.publisher || !b.year || !b.edition || !b.isbn || !b.binding || !['original', 'research'].includes(b.layer));
  if (bad.length) { console.error('書目欄位缺漏：', bad.map(b => b.key)); process.exit(1); }
  const leak = books.filter(b => b.chapters.some(c => PRIVATE_LINE.test(c.md.replace(/^> （此行含個人持倉.*$/gm, ''))));
  if (leak.length) { console.error('私人資料外洩：', leak.map(b => b.key)); process.exit(1); }
  console.log('檢查通過：每冊書目欄位齊全、沒有私人持倉資料。');
}
