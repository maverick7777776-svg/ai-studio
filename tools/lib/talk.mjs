// 3D 辦公室的角色對話（dashboard/talk.js）：從每個角色的真實資料寫出來，不是隨機台詞。
// 來源：roles/*.json（職責裡點名的合作對象、性格、判斷方式、口頭禪、要 Quan 給的東西）、
//       memory/works（作品集）、memory/journals（工作日記）、memory/roles（判斷紀錄與心得）、memory/proposals（提案）、工具櫃分工。
// 每天依日期換一批組合；同一天裡 3D 會把用過的對話記下來，全部輪完才重來。
import fs from 'node:fs';
import path from 'node:path';
import { p, loadRoles, today, writeText } from './core.mjs';
import { KITS } from './kit.mjs';

const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const clip = (s, n = 26) => { s = String(s || '').replace(/\s+/g, ' ').replace(/[`*]/g, '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

function seeded(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }

/** 每個角色「腦子裡有什麼」：判斷方式、口頭禪、手上的作品、日記裡的下一步、提案、在等的東西。 */
export function minds(roles = loadRoles()) {
  const tropes = JSON.parse(read(p('roles', 'library', 'tropes.json')) || '{}');
  const tropeList = Array.isArray(tropes) ? tropes : tropes.tropes || [];
  const trope = Object.fromEntries(tropeList.map((t) => [t.id, t]));
  const proposals = fs.existsSync(p('memory', 'proposals')) ? fs.readdirSync(p('memory', 'proposals')).filter((f) => f.endsWith('.md')).map((f) => {
    const m = read(p('memory', 'proposals', f)).match(/<!-- proposal (\{.*?\}) -->/);
    try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
  }).filter(Boolean) : [];
  const month = today().slice(0, 7);
  const out = {};
  for (const r of roles) {
    const ds = r.persona?.decisionStyle || '';
    const works = read(p('memory', 'works', r.id, 'README.md')).split('\n').filter((l) => /^- \d{4}-/.test(l)).map((l) => {
      const [, kind, title, , note] = l.split('｜');
      return { kind, title: clip(String(title).replace('🎖 初作：', ''), 22), first: String(title).includes('初作'), note: clip(String(note || '').replace(/^工具櫃 studio kit；/, ''), 36) };
    });
    const diary = read(p('memory', 'journals', r.id, `${month}.md`)).split('\n').filter((l) => /^- \d\d:\d\d｜/.test(l)).map((l) => {
      const [, did, mood, next] = l.slice(2).split('｜'); return { did: clip(did, 28), mood: clip(mood, 20), next: clip(next, 20) };
    });
    const notes = read(p('memory', 'roles', `${r.id}.md`)).split('\n').filter((l) => /^- \d{4}-\d\d-\d\d 心得：/.test(l)).map((l) => clip(l.replace(/^- [\d-]+ 心得：/, ''), 34));
    const qs = (r.quirks || []).map((q) => trope[q]).filter(Boolean);
    out[r.id] = {
      id: r.id, name: r.name, post: r.post, sup: r.reportsTo || null, dept: r.department,
      ask: (ds.match(/「(.+?)」/) || [])[1] || null,              // 這個人看事情先問的那句話
      value: (ds.match(/最重視([^；，。]+)/) || [])[1] || null,    // 最在乎什麼
      refuse: (ds.match(/；([^；]+)時會說不/) || [])[1] || null,   // 什麼情況會說不
      motto: r.motto || '', tone: r.persona?.tone || '',
      catch: qs.map((q) => String(q.say || q.line || '').replace(/^「|」$/g, '')).filter(Boolean),
      duties: r.duties || [], comps: (r.toolkit?.competencies || []).map((x) => clip(x.split('（')[0], 14)),
      kits: Object.entries(KITS).filter(([, k]) => k.roles.includes(r.id)).map(([id, k]) => ({ id, name: k.name })),
      waiting: (r.toolkit?.needsQuan || []).filter((n) => !/網域|資料庫|開放資料|選配|付費|暫不/.test(n.what + (n.kind || '') + (n.why || ''))).map((n) => clip(n.what.replace(/（.*?）/g, ''), 22)),
      works, diary, notes, proposals: proposals.filter((x) => x.author === r.id && x.status === 'open').map((x) => clip(x.title, 24)),
    };
  }
  return out;
}

// 職責裡點名的合作：「每篇交照艙鏡師對過事實」→ 吟籤人去找照艙鏡師
function dutyLinks(M) {
  const byName = Object.fromEntries(Object.values(M).map((m) => [m.name, m.id]));
  const links = [];
  for (const m of Object.values(M)) for (const d of m.duties) for (const [n, id] of Object.entries(byName)) if (id !== m.id && d.includes(n)) links.push({ from: m.id, to: id, duty: clip(d, 24) });
  return links;
}

// 誰會需要別人的工具櫃：需要的人、為什麼
const NEEDS = {
  zhtw: [['proposal', '提案書裡有幾個詞看起來像對岸用語'], ['fin-chief', '週報要對外，用詞要是台灣的'], ['growth', '社群貼文想再檢查一次用語']],
  a11y: [['ux', '新的版面想確定色盲也看得清楚'], ['product', '上線前想知道有沒有人會卡在操作']],
  lighthouse: [['product', '想知道看板在手機上開得快不快'], ['ux', '改了版面，想看分數有沒有掉']],
  sast: [['frontend', '剛寫了一段讀網址參數的程式'], ['architect', '新模組的程式想先過一次資安']],
  secrets: [['composer', '音樂腳本裡我好像貼過一串 token'], ['awakener', '新角色的設定檔怕不小心夾了金鑰']],
  ocr: [['proposal', '標案附件是掃描的 PDF'], ['fin-chief', '收到一份掃描的年報']],
  chart: [['boss', '想看這週用量的走勢'], ['manager', '想把工期畫成圖給大家看']],
  sql: [['growth', '想從貼文成效表找出哪天最好'], ['product', '想查哪個功能最多人用']],
  vectorize: [['copywriter', '想要一個可以放大不糊的標題字'], ['growth', '活動 Logo 要印大圖']],
  score: [['artist', '影片的配樂想看一下譜好對拍點']],
};

/** 產生一批對話。每一句都寫明是誰說的（0＝先開口的人，1＝對方）。 */
export function buildTalk(roles = loadRoles(), date = today()) {
  const M = minds(roles), rnd = seeded(date), pk = (a) => a[Math.floor(rnd() * a.length)];
  const nm = (id) => M[id]?.name || id;
  const talks = [];
  const add = (kind, a, b, lines, topic) => { if (M[a] && M[b] && a !== b) talks.push({ kind, a, b, topic, lines }); };
  const said = (m) => (m.catch.length && rnd() < 0.5 ? m.catch[0] : null);
  const workOf = (m) => m.works[0] || null;

  // 1. 職責裡寫好的交接：主動去找負責的人
  for (const l of dutyLinks(M)) {
    const a = M[l.from], b = M[l.to], w = workOf(a), d = a.diary.at(-1);
    const thing = w ? `「${w.title}」` : d ? `剛做的「${d.did}」` : '手上這份';
    add('help', a.id, b.id, [
      [0, `${b.name}，${thing}要麻煩你。`],
      [1, b.ask ? `好，我先問一句：${b.ask}` : '好，拿來我看看。', 'think'],
      [0, w?.note ? `重點是：${w.note}` : `照規矩：${l.duty}`],
      [1, b.kits[0] ? `我用工具櫃的${b.kits[0].name}跑一遍，報告放你作品集。` : `${b.value ? `我會特別看${b.value}。` : ''}下班前給你意見。`],
      [0, said(a) || '感謝！欠你一杯珍奶。'],
    ], l.duty);
  }

  // 2. 借用別人的專長（工具櫃）
  for (const [kit, asks] of Object.entries(NEEDS)) {
    const owners = KITS[kit].roles.filter((id) => M[id]);
    for (const [asker, why] of asks) {
      if (!M[asker] || !owners.length) continue;
      const o = M[pk(owners)];
      add('help', asker, o.id, [
        [0, pk([`${o.name}，可以請你幫個忙嗎？${why}。`, `${o.name}，有空嗎？我${why}。`, `欸${o.name}，${why}，你比較懂……`])],
        [1, `這我拿手，工具櫃有「${KITS[kit].name}」。檔案丟給我。`],
        [0, pk(['要我先準備什麼嗎？', '大概要多久？', '會不會打擾到你手上的事？'])],
        [1, o.refuse ? `給我原始檔就好。要是${o.refuse}，我會直說。` : '給我原始檔就好，結果我直接標出要改哪裡。'],
        [0, pk(['好，有你在安心多了。', said(M[asker]) || '太好了，我現在就傳過去。', '那我順便把背景寫給你。'])],
      ], KITS[kit].name);
    }
  }

  // 3. 分享自己的作品，對方依自己的判斷方式回應
  for (const m of Object.values(M)) for (const w of m.works.slice(0, 2)) {
    const peers = Object.values(M).filter((x) => x.id !== m.id && (x.dept === m.dept || x.id === m.sup || x.sup === m.id));
    if (!peers.length) continue;
    const b = pk(peers);
    add('share', m.id, b.id, [
      [0, w.first ? `跟你說，我的第一件作品「${w.title}」登記了！` : `我剛完成「${w.title}」。`],
      [1, b.ask ? `恭喜！不過照我的習慣要問：${b.ask}` : '真的假的，給我看！'],
      [0, w.note ? `${w.note}。` : '我自己覺得還可以再好一點。'],
      [1, pk([
        b.value ? `以${b.value}來說，這樣站得住。` : '這樣站得住。',
        b.kits[0] ? `要不要我用${b.kits[0].name}再幫你驗一次？` : '下次也讓我看草稿好嗎？',
        b.catch[0] || '好，我記住了，下次我也試試。',
      ])],
      [0, pk(['好啊，那就拜託你了。', '謝謝，我回去再修一下。', '有你這句我就放心了。'])],
    ], w.title);
  }

  // 4. 主管問進度：問的是對方日記裡真的寫著的「下一步」或還沒結案的提案
  for (const m of Object.values(M)) {
    const sup = M[m.sup]; if (!sup) continue;
    const d = m.diary.at(-1), prop = m.proposals[0], note = m.notes.at(-1);
    if (d?.next) add('progress', sup.id, m.id, [
      [0, `${m.name}，上次說的「${d.did}」後來呢？`],
      [1, `做完了，現在${d.next}。`],
      [0, sup.ask ? `嗯。${sup.ask}` : '有卡住要早點說。', 'think'],
      [1, d.mood ? `有想過。老實說那時候的心情是「${d.mood}」。` : '有想過，我會注意。'],
      [0, '好，有需要就來找我。'],
    ], d.did);
    else if (prop) add('progress', sup.id, m.id, [
      [0, `你那個提案「${prop}」，我看了。`],
      [1, '您覺得可行嗎？'],
      [0, sup.value ? `方向對，但我最重視${sup.value}，第一步要寫得更具體。` : '方向對，第一步要寫得更具體。'],
      [1, '了解，我這週改好再拿去創意大賽。'],
    ], prop);
    else if (note) add('progress', sup.id, m.id, [
      [0, `${m.name}，最近有什麼心得嗎？`],
      [1, note],
      [0, '很好，記得寫進日記。'],
    ], note);
  }

  // 5. 都在等 Quan 的人，互相交換近況
  const waiting = Object.values(M).filter((m) => m.waiting.length);
  for (let i = 0; i < waiting.length; i++) {
    const a = waiting[i], b = waiting[(i + 1) % waiting.length]; if (a === b) continue;
    add('waiting', a.id, b.id, [
      [0, `我還在等${a.waiting[0]}。`],
      [1, `我也是，在等${b.waiting[0]}。`],
      [0, '那我先用免費的方法做做看。'],
      [1, '對，Quan 說能免費就免費，要付費的再問他。'],
    ], a.waiting[0]);
  }

  // 6. 一起想創意大賽的點子
  const props = Object.values(M).filter((m) => m.proposals.length);
  for (const m of props) {
    const b = pk(Object.values(M).filter((x) => x.id !== m.id));
    add('idea', b.id, m.id, [
      [0, `聽說你這次大賽要提「${m.proposals[0]}」？`],
      [1, '對！你覺得呢？'],
      [0, b.ask ? `我會先問：${b.ask}` : '我覺得有機會。'],
      [1, b.comps[0] ? `那可以請你用${b.comps[0]}的角度幫我看一下嗎？` : '那你可以幫我看一下嗎？'],
      [0, '好啊，一起拿前三名。'],
    ], m.proposals[0]);
  }

  // 洗牌（依日期），讓每天的順序不一樣
  for (let i = talks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [talks[i], talks[j]] = [talks[j], talks[i]]; }

  // 會議議題：各部門主管拿自己部門真的在做或在等的事
  const meetings = {};
  for (const m of Object.values(M)) {
    const team = Object.values(M).filter((x) => x.sup === m.id); if (!team.length) continue;
    const items = team.flatMap((x) => [x.diary.at(-1)?.next && [x.id, `我接下來${x.diary.at(-1).next}。`], x.proposals[0] && [x.id, `我提了「${x.proposals[0]}」，想聽大家意見。`], x.waiting[0] && [x.id, `我還在等${x.waiting[0]}，先用替代方法。`], x.works[0] && [x.id, `我完成了「${x.works[0].title}」。`]].filter(Boolean));
    if (!items.length) continue;
    meetings[m.id] = { open: `今天每個人講一件手上的事。${m.ask ? `記得想想：${m.ask}` : ''}`, items: items.slice(0, 6), close: m.value ? `好，大家記得我們最重視${m.value}。散會！` : '好，就這樣，散會！' };
  }
  return { date, talks, meetings };
}

export function writeTalk() {
  const data = buildTalk();
  const json = JSON.stringify(data, null, 0).replace(/</g, '\\u003c');
  const out = p('dashboard', 'talk.js');
  writeText(out, `// 自動產生（node tools/studio.mjs dashboard），來源 roles、memory/works、journals、proposals；不要手改\nwindow.__TALK__ = ${json};\n`);
  return { out, count: data.talks.length };
}
