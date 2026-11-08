/* 每個行員的「心」：體力、專注、社交、飢餓四個需求＋心情；自己決定下一件事，想法會寫進日記。
 * 想法依職位、部門、時段、今天漂價廳的收盤資料來產生，不是固定台詞。
 */
const pick = (a, r = Math.random()) => a[Math.floor(r * a.length) % a.length];

export const PERIODS = [
  { k: '凌晨', from: 0, to: 5 }, { k: '早晨', from: 5, to: 8 }, { k: '早上', from: 8, to: 11 },
  { k: '中午', from: 11, to: 13 }, { k: '下午', from: 13, to: 17 }, { k: '晚上', from: 17, to: 24 },
];
export function periodOf(h) { return (PERIODS.find(p => h >= p.from && h < p.to) || PERIODS[0]).k; }
export function seasonOf(month) { return month >= 3 && month <= 5 ? '春' : month >= 6 && month <= 8 ? '夏' : month >= 9 && month <= 11 ? '秋' : '冬'; }

/* 部門專屬的工作念頭 */
const WORK = {
  direct: ['今天哪一件事最值得老闆親自看？先排出前三名。', '把各部門的進度串起來看，卡在哪裡就先解哪裡。', '這週的專案目標要不要再加一條驗收標準？', '先回覆 Quan 等的那件事，其他的往後排。'],
  project: ['甘特圖上有兩條線撞在一起，要找主管協調。', '這個需求寫得太大，我把它切成三張卡。', '下午的站會要先問清楚誰被卡住。', '交期往前推一天，風險我先寫進看板。'],
  rnd: ['這個函式太長了，拆成三段比較好測。', '測試全綠了，再跑一次效能量測。', '剛剛那個 bug 只在手機重現，先看渲染順序。', '把重複的程式抽成共用元件，下次就不用再寫。'],
  quality: ['截圖跟規格並排比一次，右下角差了 4 像素。', '這段文案的數字還沒對證，先標「待核對」。', '回歸測試再加一條：深夜模式的字要看得清楚。', '退件理由要寫具體，對方才知道怎麼改。'],
  design: ['這個色票在夜裡會太暗，要提高明度。', '版面留白不夠，資訊擠在一起了。', '先畫三個方向的草圖，再挑一個深入。', '字級層次只要三階就夠，多了反而亂。'],
  intel: ['這份合約第 7 條的責任歸屬寫得模糊。', '資料來源要附連結，結論才站得住。', '把競品的定價整理成一張表比較清楚。', '這個數字看起來太漂亮，先找第二個來源核對。'],
  fin: ['先看量能：今天成交值比昨天{v}。', '加權{p}，風險表要重算一遍停損距離。', '{s}今天最強，查一下是不是有消息面。', '只做研究整理，不給買賣建議，這條線不能碰。', '外資動向和指數方向不一致，記下來明天追。'],
};
const BREAK = {
  coffee: ['手沖一杯，順便讓腦袋放空三分鐘。', '去倒杯茶，回來再看一次。', '咖啡因補給中。'],
  stretch: ['坐太久了，起來伸展一下肩頸。', '站起來走兩步，想法會比較清楚。'],
  read: ['去書櫃翻那本參考書，剛好用得上。', '找一下上次的筆記放在哪本冊子裡。'],
  window: ['看一下窗外，今天天氣不錯。', '盯螢幕太久了，看看遠方讓眼睛休息。'],
  chat: ['這件事當面講比較快。', '去問一下主管的意見。'],
};
const PLACE = {
  gym: ['跑完五公里，腦袋清醒多了。', '今天練腿，明天大概會鐵腿。', '在健身房想到一個好點子，先記下來。'],
  pool: ['游了幾趟，水溫剛好。', '在池邊看海，什麼都不想。'],
  tea: ['在茶水間泡了一杯茶，慢慢喝。', '茶水間很安靜，適合想事情。'],
  living: ['大家一起吃飯，聊了不少工作以外的事。', '在大廳坐一下，等等再回去。', '餐廳今天的菜很合胃口。'],
  guest: ['在休息室躺一下，等等再回去。', '睡前把明天的三件事寫在紙上。'],
  home: ['下班回家了。', '今天就到這裡，明天繼續。'],
};
/* 不設限的腦內小劇場：動漫、漫畫式的內心戲（全部原創句子，不抄任何作品台詞） */
const FREE = [
  '（腦內 BGM 開始播放：現在是熱血漫的修行回）', '如果人生有存檔點，我想存在今天早上那杯咖啡之前。', '這個進度條如果是 HP 條，我已經在吃藥了。',
  '（內心旁白：她不知道，這只是第一話的伏筆）', '我現在的技能冷卻時間還剩三分鐘。', '要是能召喚一個分身來開會就好了。',
  '剛剛那一下靈感，應該要配上閃光特效才對。', '今天的我，等級好像升了 0.5。', '如果這是異世界轉生，我的外掛大概是「很會整理資料夾」。',
  '（背景出現集中線）……不對，是我想太多。', '等這件事做完，我要去吃一碗很大的拉麵當作完結篇。', '偷偷許願：下一集讓我休假。',
  '這種時候主角都會說「交給我吧」，那我也說一下。', '（眼睛發光）找到了，這就是答案！', '腦袋裡的小人們正在開緊急會議。',
  '如果把今天畫成四格漫畫，第三格一定是我在抱頭。', '先深呼吸，進入「專注模式」。', '我不是在發呆，我在讀取中。',
];
export const freeThought = () => pick(FREE);
const MOOD = [['疲憊', '😪'], ['平靜', '🙂'], ['專注', '🧐'], ['開心', '😄'], ['焦慮', '😣'], ['興奮', '🤩']];

function finFill(t) {
  const D = window.TRADING_ROOM; if (!D) return t.replace(/\{.\}/g, '有變化');
  const p = D.taiex.pct, v = D.turnover && D.turnover.value && D.turnover.prev ? (D.turnover.value > D.turnover.prev ? '放大' : '縮小') : (D.taiex.value > D.taiex.prevValue ? '放大' : '縮小');
  const s = (D.sectors || []).slice().sort((a, b) => b.pct - a.pct)[0];
  return t.replace('{p}', (p > 0 ? '漲 ' : '跌 ') + Math.abs(p).toFixed(2) + '%').replace('{v}', v).replace('{s}', s ? s.name : '某個類股');
}

let fixer = t => t;
export function setFixer(f) { fixer = f; }   // 舊名字→現代名字（main 設定）
const fix = t => fixer(t);
export class Mind {
  constructor(p) {
    this.p = p; const h = [...p.r.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
    this.trait = { social: 0.3 + (h % 7) / 10, stamina: 0.4 + ((h >> 3) % 6) / 10, curious: 0.3 + ((h >> 6) % 7) / 10 };
    this.need = { energy: 0.6 + Math.random() * 0.4, focus: 0.5 + Math.random() * 0.5, social: Math.random(), hunger: Math.random() * 0.4 };
    this.thought = ''; this.doing = '上班'; this.t = 4 + Math.random() * 20;
  }
  get mood() {
    const n = this.need, v = n.energy * 0.4 + n.focus * 0.3 + (1 - n.hunger) * 0.2 + (1 - Math.abs(n.social - 0.5)) * 0.1;
    if (n.energy < 0.25) return MOOD[0]; if (n.hunger > 0.8) return MOOD[4]; if (v > 0.78) return this.p.r.dept === 'fin' && window.TRADING_ROOM && Math.abs(window.TRADING_ROOM.taiex.pct) > 2 ? MOOD[5] : MOOD[3]; if (v > 0.6) return MOOD[2]; return MOOD[1];
  }
  tick(dt, where, sitting) {
    const n = this.need, k = dt / 60;
    if (where === 'work') { n.focus -= k * 0.25 / this.trait.stamina; n.energy -= k * 0.08; n.social += k * 0.12 * this.trait.social; }
    else { n.focus = Math.min(1, n.focus + k * 0.4); n.energy = Math.min(1, n.energy + k * (where === 'guest' || where === 'home' ? 0.6 : 0.1)); n.social = Math.max(0, n.social - k * 0.3); }
    n.hunger = Math.min(1, n.hunger + k * 0.06); if (where === 'living') n.hunger = Math.max(0, n.hunger - k * 0.8);
    for (const key in n) n[key] = Math.max(0, Math.min(1, n[key]));
    this.t -= dt; return this.t <= 0;
  }
  /* 決定坐在座位上的人下一步：繼續做、去倒茶、伸展、找人聊、去書櫃、看窗外 */
  decide() {
    const n = this.need, r = Math.random();
    this.t = 18 + Math.random() * 30;
    if (n.focus < 0.3) { n.focus = Math.min(1, n.focus + 0.5); return r < 0.5 ? 'coffee' : r < 0.8 ? 'stretch' : 'window'; }
    if (n.social > 0.75) { n.social = 0.2; return 'chat'; }
    if (r < 0.12 * this.trait.curious) return 'read';
    if (r < 0.2) return 'stretch';
    return 'work';
  }
  /* 想法：大多來自自己的個性、口頭禪、招牌能力、本命職業（world/data/minds.js），也會亂想（不設限） */
  own(kind) { const m = (window.__MINDS__ || {})[this.p.r.id]; const a = m && m[kind]; return a && a.length ? fix(pick(a)) : null; }
  workThought() { const r = Math.random(); if (r < 0.6) { const o = this.own('work'); if (o) return o; } if (r < 0.8) return freeThought(); const t = pick(WORK[this.p.r.dept] || WORK.direct); return this.p.r.dept === 'fin' ? finFill(t) : t; }
  breakThought(kind) { const r = Math.random(); if (r < 0.35) { const o = this.own('chill'); if (o) return o; } if (r < 0.6) return freeThought(); return pick(BREAK[kind] || BREAK.stretch); }
  placeThought(where) { const r = Math.random(); if (r < 0.3) { const o = this.own('chill'); if (o) return o; } if (r < 0.5) return freeThought(); return pick(PLACE[where] || PLACE.living); }
}

/* 日記：每人每天一本，存在這台瀏覽器（重新整理還在） */
const DKEY = d => 'wm-diary-' + d;
let book = null, bookDate = '';
export function diaryLoad(date) { if (bookDate === date && book) return book; bookDate = date; try { book = JSON.parse(localStorage.getItem(DKEY(date)) || '{}'); } catch (e) { book = {}; } return book; }
let saveT = null;
export function diaryAdd(date, id, entry) {
  const b = diaryLoad(date); (b[id] = b[id] || []).push(entry); if (b[id].length > 60) b[id].shift();
  clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(DKEY(date), JSON.stringify(b)); } catch (e) { /* 無痕模式存不了就算了 */ } }, 800);
}
