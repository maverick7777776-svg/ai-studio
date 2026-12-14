/* 工作室營運四件事・核心規則（純函式，瀏覽器與 node 測試共用）
 * 2026-12-14 晚（老闆「把漏掉的重點併進建造候選」）：
 *   一、四方會議：A 建模 → B 反證 → C 稽核 → H 決策，每一步留可追溯紀錄（雜湊鏈，改一個字就對不上）。場地：2F 會議室白板。
 *   二、多角色治理監控室：角色層級、即時狀態、治理關卡、告警、紀錄鏈驗證。場地：6F 共享工作區。
 *   三、秘書派工：收件→分派到對的場地與角色、提醒到期、交接留脈絡。場地：1F 接待大廳。
 *   四、AI 創作互動台：自己下標題、選版型與配色，生成拼貼海報或四格分鏡，存成作品。場地：5F 繪畫室。
 * 來源只學方法、不抄原文與程式；讀不到的標「卡關」，不編造（見 SOURCES）。
 * 量化只當證據層：這裡任何決策都不是買賣訊號，也不接下單。
 */
(function (root) {
  'use strict';
  const str = v => String(v == null ? '' : v);
  // FNV-1a 32 位元：紀錄鏈用（不是密碼學用途，只用來發現紀錄被改過）
  function fnv(s) { let h = 0x811c9dc5; for (const ch of str(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }

  /* ---------- 來源狀態（誠實標示） ---------- */
  const SOURCES = [
    { id: 'learn-invest', name: 'learn.invest 第一季 AI 伺服器 14 集速覽、第二季電力', status: '卡關', note: 'Instagram 登入牆／429；14 集用 repo 既有整理（81 支逐字稿未取得），電力改用公開資料逐條附出處', used: 'AI 伺服器 14 站＋電力四站（既有分區，不重蓋）' },
    { id: 'ken-quad', name: 'ken 四方會議角色（A 建模、B 反證、C 稽核、H 決策）', status: '卡關', note: '原貼文雲端讀不到；只用老闆交代的四個角色名與順序，流程細節由工作室自行設計', used: '2F 會議室白板四方會議' },
    { id: 'learn-invest-scan', name: 'learn.invest 新貼文的播報做法（Threads）', status: '卡關', note: '雲端讀取回 HTTP 429；只照老闆描述的三個方法做：靜態圖＋掃描游標、紅藍交叉點、分析師新聞牆講解', used: '3F 數據播報牆' },
    { id: 'ruflo', name: 'Ruflo 多角色代理治理（GitHub ruvnet/ruflo，MIT）', status: '公開說明已讀', note: '只讀公開 README 的方法層：任務控制台監看代理與流程、階層式分工、共識關卡、前後掛勾檢查、對外交接先去個資；未抄程式與文案', used: '6F 多角色治理監控室' },
    { id: 'creative-ig', name: 'gptsavyy／el_howeed AI 創作互動技能', status: '卡關', note: '只讀到標題層級（剪貼拼貼、等角拆解、動畫分鏡等主題）；逐支內容與工具包未讀、未查授權，不採用其工具，只取「自己動手做」的方法', used: '5F 繪畫室 AI 創作互動台' },
    { id: 'claude-secretary', name: 'Claude 秘書工作流（@claudeai 等公開貼文）', status: '部分已讀', note: '只讀近期少量樣本；方法：收件分類、派到對的人、到期提醒、交接附脈絡摘要', used: '1F 接待大廳秘書派工台' },
  ];

  /* ---------- 一、四方會議 A→B→C→H ---------- */
  // 四個席位：誰坐哪一席固定，議題換來換去（角色依自己的職掌發言）
  const SEATS = [
    { key: 'A', name: '建模', by: '秤島匠', post: '估值建模師', id: 'fin-model' },
    { key: 'B', name: '反證', by: '驗墨師', post: '審查員', id: 'reviewer' },
    { key: 'C', name: '稽核', by: '對跡師', post: '核驗員', id: 'verifier' },
    { key: 'H', name: '決策', by: '大掌錨', post: '老闆', id: 'boss' },
  ];
  const DECISIONS = { adopt: '採納：進研究排序與證據桌', hold: '暫緩：補資料後再開', reject: '否決：不再追' };
  // topic：{ kind:'ai'|'power', ref, title, bottleneck, moneyFlow, use, facts:[{text,check,source}], upstream, downstream }
  function topicFromEpisode(card, eps) {
    if (!card) return null;
    const E = n => (eps || []).find(e => e.ep === n), up = E(card.prevEp), dn = E(card.nextEp);
    return { kind: 'ai', ref: 'ep' + card.ep, title: `第 ${card.ep} 集「${card.title}」`, bottleneck: card.bottleneck, moneyFlow: card.moneyFlow, use: card.evidence.use,
      facts: [], guide: card.guide && card.guide.name, mechanism: card.mechanism || null,
      upstream: up ? `第 ${up.ep} 集「${up.title}」：${(up.research || {}).bottleneck || ''}` : '', downstream: dn ? `第 ${dn.ep} 集「${dn.title}」：${(dn.research || {}).bottleneck || ''}` : '' };
  }
  function topicFromPower(card) {
    if (!card) return null;
    return { kind: 'power', ref: card.key, title: `電力「${card.topic}」`, bottleneck: card.bottleneck, moneyFlow: card.moneyFlow, use: card.evidence.use,
      facts: card.facts.map(f => ({ text: f.text, check: f.check, source: f.source })), guide: card.guide && card.guide.name, mechanism: card.mechanism || null, upstream: '', downstream: '' };
  }
  function stage(prev, key, body, now) { const s = SEATS.find(x => x.key === key); const rec = { key, name: s.name, by: s.by, post: s.post, at: now, ...body }; rec.prev = prev ? prev.hash : '00000000'; rec.hash = fnv(rec.prev + '|' + JSON.stringify({ ...rec, hash: undefined })); return rec; }
  // 開會：A、B、C 自動跑完；H 等老闆（玩家）按決定
  function quadMeeting(topic, { now = '', id = '' } = {}) {
    if (!topic) return null;
    const pend = topic.facts.filter(f => f.check).length, noSrc = topic.kind === 'ai' ? 3 : 0;
    const A = stage(null, 'A', { output: `模型：若「${topic.bottleneck}」持續，錢會流向「${topic.moneyFlow}」`,
      drivers: ['產能（每月可出貨量）', '交期（下單到交貨週數）', '供應集中度（前幾家占比）'], assumptions: [`瓶頸在 ${topic.bottleneck}`, topic.upstream ? `上游 ${topic.upstream} 不先卡住` : '上游供給穩定'],
      ...(topic.mechanism ? { mechanism: topic.mechanism.steps.map(st => `${st.n} ${st.name}：${st.ok ? st.text : '缺（待查證）'}`) } : {}) }, now);
    const B = stage(A, 'B', { output: '反證：下列任一成立，模型就不成立',
      counters: [`「${topic.bottleneck}」被擴產或替代技術解掉`, topic.downstream ? `下游 ${topic.downstream} 先卡住，需求傳不上來` : '下游需求放緩', '數字只有單一來源、或來源是宣稱不是實測'] }, now);
    const checks = [
      { item: 'A 的三個驅動數字有出處', pass: noSrc === 0 && pend === 0, note: topic.kind === 'ai' ? '14 集研究沒有逐項數字出處：3 項待補' : (pend ? `${pend} 條標待核對` : '都有出處') },
      { item: 'B 至少提出兩條反證', pass: B.counters.length >= 2, note: `${B.counters.length} 條` },
      { item: '量化只當證據、不是訊號', pass: true, note: 'signal=false' },
      ...(topic.mechanism ? [{ item: '機制四步齊全（零件→動作→改變→卡點）', pass: topic.mechanism.complete, note: topic.mechanism.complete ? '四步都有出處' : `缺 ${topic.mechanism.missing.join('、')}` }] : []),
      { item: '來源讀不到的部分已標卡關', pass: true, note: topic.kind === 'power' ? '原作卡關、改用公開資料' : '原集鎖定、研究另寫' },
    ];
    const failed = checks.filter(c => !c.pass).length;
    const verdict = failed === 0 ? '通過' : failed === 1 ? '有條件通過' : '不通過';
    const C = stage(B, 'C', { output: `稽核：${verdict}（${checks.length - failed}/${checks.length}）`, checks, verdict }, now);
    const rec = { id: id || 'QM-' + fnv(topic.ref + now).slice(0, 6), kind: topic.kind, ref: topic.ref, title: topic.title, at: now, guide: topic.guide || '',
      seats: SEATS.map(s => ({ ...s })), stages: [A, B, C], status: '等 H 決策', allowed: allowedDecisions(verdict), signal: false };
    return rec;
  }
  // 治理關卡：稽核不通過不能採納（只能暫緩或否決）
  function allowedDecisions(verdict) { return verdict === '不通過' ? ['hold', 'reject'] : ['adopt', 'hold', 'reject']; }
  function decide(rec, choice, { now = '', note = '' } = {}) {
    if (!rec || rec.stages.length !== 3) return { ok: false, rec, why: '這場會議已經決定過或紀錄不完整' };
    if (!rec.allowed.includes(choice)) return { ok: false, rec, why: '稽核不通過，不能採納；請選暫緩或否決' };
    const out = JSON.parse(JSON.stringify(rec)), C = out.stages[2];
    out.stages.push(stage(C, 'H', { output: DECISIONS[choice], choice, note: note || '' }, now));
    out.status = DECISIONS[choice].split('：')[0]; return { ok: true, rec: out };
  }
  // 驗紀錄鏈：每一步的 prev 要等於上一步的 hash，內容改過 hash 會對不上
  function verifyChain(rec) {
    if (!rec || !Array.isArray(rec.stages)) return { ok: false, broken: 0 };
    let prev = '00000000';
    for (let i = 0; i < rec.stages.length; i++) {
      const s = rec.stages[i]; if (s.prev !== prev) return { ok: false, broken: i };
      if (fnv(s.prev + '|' + JSON.stringify({ ...s, hash: undefined })) !== s.hash) return { ok: false, broken: i };
      prev = s.hash;
    }
    return { ok: true, broken: -1, length: rec.stages.length };
  }

  /* ---------- 三、秘書派工 ---------- */
  // 依關鍵字把一件事派到對的場地與角色（沒對到就交給專案經理）
  // 先看「要做什麼」（開會、創作、驗收），再看「關於什麼」（股、電、伺服器、查資料）：例如「畫一張電力海報」是創作，不是電力
  const ROUTES = [
    { re: /開會|討論|決策|反證|稽核/, venue: '2F 會議室・四方會議白板', owner: '引航令', ownerId: 'manager', go: 'meet' },
    { re: /畫|設計|海報|分鏡|創作|動畫|影片/, venue: '5F 繪畫室・AI 創作互動台', owner: '彩圖師', ownerId: 'artist', go: 'create' },
    { re: /測試|bug|錯誤|碰撞|驗收/, venue: '4F 驗證品管區', owner: '對跡師', ownerId: 'verifier', go: 'quality' },
    { re: /播報|新聞牆|交叉|走勢|曲線|兩條線/, venue: '3F 金融辦公室・數據播報牆', owner: '數漂人', ownerId: 'analyst', go: 'scan' },
    { re: /股|量化|證據|估值|財報|籌碼|關卡/, venue: '3F 金融辦公室・量化證據桌', owner: '秤島匠', ownerId: 'fin-model', go: 'quant' },
    { re: /電|發電|輸配|儲能|電池|燃料電池|電網/, venue: '電力四站（RF／1F 戶外／B1）', owner: '巡脈人', ownerId: 'facility', go: 'power' },
    { re: /伺服器|GPU|HBM|封裝|載板|晶片|機櫃|散熱|水冷/, venue: '3F AI 伺服器總台', owner: '引覽客', ownerId: 'tour-guide', go: 'hub' },
    { re: /查|資料|研究|書|原文/, venue: '3F 投資研究圖書館', owner: '遠鏡客', ownerId: 'researcher', go: 'archive' },
  ];
  function route(text) {
    const t = str(text).trim(); if (!t) return null;
    const r = ROUTES.find(x => x.re.test(t)) || { venue: '6F 共享工作區・專案排程', owner: '引航令', ownerId: 'manager', go: 'gov' };
    return { venue: r.venue, owner: r.owner, ownerId: r.ownerId, go: r.go, matched: !!ROUTES.find(x => x.re.test(t)) };
  }
  function emptyOps() { return { inbox: [], log: [], creations: [], gov: [] }; }
  function clone(s) { const b = s && typeof s === 'object' ? s : emptyOps(); return { inbox: (b.inbox || []).slice(), log: (b.log || []).slice(-200), creations: (b.creations || []).slice(-30), gov: (b.gov || []).slice(-30) }; }
  function addLog(s, kind, text, now) { const prev = s.log.length ? s.log[s.log.length - 1].hash : '00000000'; const e = { kind, text, at: now, prev }; e.hash = fnv(prev + '|' + kind + '|' + text + '|' + now); s.log.push(e); }
  function intake(state, text, { now = '', dueMin = 60, from = '老闆' } = {}) {
    const r = route(text); if (!r) return { state, task: null };
    const s = clone(state), n = s.inbox.length + 1, id = 'S-' + String(n).padStart(3, '0');
    const due = now ? new Date(Date.parse(now) + Math.max(1, +dueMin || 60) * 60e3).toISOString() : '';
    const task = { id, text: str(text).slice(0, 200), from, venue: r.venue, go: r.go, owner: r.owner, ownerId: r.ownerId, matched: r.matched, at: now, due, status: '已派', handoffs: [] };
    s.inbox.push(task); addLog(s, '派工', `${id} → ${r.owner}（${r.venue}）`, now); return { state: s, task };
  }
  // 到期提醒：沒完成、已過期或 15 分鐘內到期
  function reminders(state, now) {
    const t = Date.parse(now); if (!Number.isFinite(t)) return [];
    return clone(state).inbox.filter(x => x.status !== '完成' && x.due).map(x => ({ id: x.id, owner: x.owner, text: x.text, minsLeft: Math.round((Date.parse(x.due) - t) / 60e3) }))
      .filter(x => x.minsLeft <= 15).sort((a, b) => a.minsLeft - b.minsLeft).map(x => ({ ...x, level: x.minsLeft < 0 ? '逾期' : '快到期' }));
  }
  // 交接：換人做時一定要留脈絡（做到哪、下一步、卡在哪）
  function handoff(state, id, toName, { now = '', done = '', next = '', blocker = '' } = {}) {
    const s = clone(state), i = s.inbox.findIndex(x => x.id === id); if (i < 0) return { ok: false, state, why: '找不到這張單' };
    if (!str(next).trim()) return { ok: false, state, why: '交接要寫下一步' };
    const t = { ...s.inbox[i], handoffs: (s.inbox[i].handoffs || []).slice() };
    t.handoffs.push({ from: t.owner, to: toName, at: now, done: str(done), next: str(next), blocker: str(blocker) || '無' }); t.owner = toName; t.status = '已交接';
    s.inbox[i] = t; addLog(s, '交接', `${id}：${t.handoffs[t.handoffs.length - 1].from} → ${toName}；下一步 ${next}`, now); return { ok: true, state: s };
  }
  function complete(state, id, { now = '' } = {}) {
    const s = clone(state), i = s.inbox.findIndex(x => x.id === id); if (i < 0) return { ok: false, state };
    s.inbox[i] = { ...s.inbox[i], status: '完成', doneAt: now }; addLog(s, '完成', id, now); return { ok: true, state: s };
  }

  /* ---------- 二、治理監控 ---------- */
  // 讀兩份狀態（AI 伺服器工作區、營運），回報角色狀態、關卡、告警
  const RULES = [
    '不直接改 main、不自行合併；合併等老闆批准',
    '量化只當證據層，不是買賣訊號、不接下單',
    '四方會議：C 稽核不通過，H 不能採納',
    '交接一定要寫下一步；沒寫不給交',
    '來源讀不到標卡關，不編造；付費跳過',
    '對外交接前先去掉私人資料（持倉、成本只進私人庫）',
  ];
  function governance(ai, ops, now) {
    const A = ai || { tasks: [], evidence: [], meetings: [] }, O = clone(ops), meets = (A.meetings || []).filter(m => m && m.stages);
    const roles = [
      ...SEATS.map(s => ({ name: s.by, post: s.post, seat: `${s.key} ${s.name}`, tier: s.key === 'H' ? '決策層' : '執行層' })),
      { name: '掌屜書記', post: '秘書', seat: '派工與交接', tier: '協調層' },
      { name: '引航令', post: '專案經理', seat: '未分類任務', tier: '協調層' },
    ];
    const busy = n => O.inbox.filter(x => x.owner === n && x.status !== '完成').length + meets.filter(m => m.status === '等 H 決策' && n === '大掌錨').length;
    roles.forEach(r => { const b = busy(r.name); r.load = b; r.status = b === 0 ? '待命' : b > 3 ? '超載' : '工作中'; });
    const alerts = [];
    reminders(O, now).forEach(x => alerts.push({ level: x.level === '逾期' ? '紅' : '黃', text: `${x.id} ${x.level}（${x.owner}）` }));
    meets.filter(m => m.status === '等 H 決策').forEach(m => alerts.push({ level: '黃', text: `${m.id} 等老闆決策：${m.title}` }));
    meets.filter(m => !verifyChain(m).ok).forEach(m => alerts.push({ level: '紅', text: `${m.id} 紀錄鏈對不上（被改過）` }));
    meets.filter(m => m.stages[3] && m.stages[3].choice === 'adopt' && m.stages[2].verdict === '不通過').forEach(m => alerts.push({ level: '紅', text: `${m.id} 稽核不通過卻被採納` }));
    (A.evidence || []).filter(e => e.signal !== false).forEach(e => alerts.push({ level: '紅', text: `證據 ${e.title} 被當成訊號` }));
    (A.evidence || []).filter(e => e.pending).forEach(e => alerts.push({ level: '黃', text: `證據 ${e.title}：${e.pending} 條待核對` }));
    const logOk = O.log.every((e, i) => e.prev === (i ? O.log[i - 1].hash : '00000000') && e.hash === fnv(e.prev + '|' + e.kind + '|' + e.text + '|' + e.at));
    if (!logOk) alerts.push({ level: '紅', text: '秘書派工紀錄鏈對不上' });
    const gates = [
      { name: '稽核關卡', ok: !alerts.some(a => /稽核不通過卻被採納/.test(a.text)) },
      { name: '紀錄鏈', ok: logOk && meets.every(m => verifyChain(m).ok) },
      { name: '證據不是訊號', ok: (A.evidence || []).every(e => e.signal === false) },
      { name: '交接留脈絡', ok: O.inbox.every(t => (t.handoffs || []).every(h => h.next)) },
    ];
    const counts = { tasks: (A.tasks || []).length + O.inbox.length, open: O.inbox.filter(x => x.status !== '完成').length, meetings: meets.length, decided: meets.filter(m => m.stages.length === 4).length, evidence: (A.evidence || []).length, creations: O.creations.length };
    return { at: now, topology: '階層式：老闆（H）→ 專案經理／秘書（協調）→ 四方席位與各站導覽角色（執行）', roles, rules: RULES.slice(), gates, alerts, counts,
      health: alerts.some(a => a.level === '紅') ? '紅' : alerts.length ? '黃' : '綠' };
  }
  function addGov(state, report) { const s = clone(state); s.gov.push({ at: report.at, health: report.health, alerts: report.alerts.length, gates: report.gates.map(g => g.name + (g.ok ? '✓' : '✗')).join(' ') }); return s; }

  /* ---------- 四、AI 創作互動台 ---------- */
  const PALETTES = { 晨港: ['#0f2a44', '#f2c21a', '#e8eef5', '#ff6a4d', '#4fb3ff'], 竹林: ['#1d3b2a', '#a7c957', '#f2e8cf', '#6a994e', '#bc4749'], 霓虹夜: ['#12091f', '#ff2e88', '#2ef2ff', '#f9f871', '#7b2cbf'], 紙本: ['#f4efe4', '#1f1f1f', '#c0392b', '#2c6e9b', '#d8a31a'] };
  const LAYOUTS = { 拼貼海報: 'collage', 四格分鏡: 'storyboard' };
  // 可重現的亂數（同標題同種子 → 同一張）
  function rng(seed) { let x = parseInt(fnv(seed), 16) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function compose({ title = '', palette = '晨港', layout = '拼貼海報', seed = 1, motifs = [] } = {}) {
    const t = str(title).trim().slice(0, 24); if (!t) return null;
    const pal = PALETTES[palette] || PALETTES['晨港'], mode = LAYOUTS[layout] || 'collage', R = rng(t + '|' + palette + '|' + layout + '|' + seed);
    const shapes = [];
    if (mode === 'collage') {
      // 剪貼拼貼：大色塊打底、幾片斜貼的紙、主題字放最上層（字永遠不被蓋住）
      shapes.push({ type: 'rect', x: 0, y: 0, w: 1, h: 1, fill: pal[0] });
      for (let i = 0; i < 7; i++) shapes.push({ type: R() < 0.5 ? 'rect' : 'circle', x: R() * 0.8, y: R() * 0.75, w: 0.12 + R() * 0.3, h: 0.1 + R() * 0.25, rot: (R() - 0.5) * 0.6, fill: pal[1 + Math.floor(R() * 4)], tape: R() < 0.4 });
      (motifs.length ? motifs : ['★']).slice(0, 3).forEach((m, i) => shapes.push({ type: 'text', text: str(m).slice(0, 6), x: 0.12 + i * 0.28, y: 0.62, size: 0.07, fill: pal[2] }));
      shapes.push({ type: 'title', text: t, x: 0.06, y: 0.86, size: 0.1, fill: pal[2], stroke: pal[0] });
    } else {
      // 四格分鏡：每格一個鏡頭（推近、橫移、仰角、拉遠），格內畫主體與鏡頭箭頭
      const cams = ['推近', '橫移', '仰角', '拉遠'];
      shapes.push({ type: 'rect', x: 0, y: 0, w: 1, h: 1, fill: pal[2] });
      cams.forEach((c, i) => { const gx = (i % 2) * 0.5, gy = Math.floor(i / 2) * 0.45 + 0.08;
        shapes.push({ type: 'panel', x: gx + 0.03, y: gy, w: 0.44, h: 0.4, fill: pal[0], cam: c, n: i + 1 });
        shapes.push({ type: 'circle', x: gx + 0.12 + R() * 0.15, y: gy + 0.1 + R() * 0.12, w: 0.08 + (c === '推近' ? 0.08 : c === '拉遠' ? -0.03 : 0.03), h: 0, fill: pal[1] });
        if (motifs.length) shapes.push({ type: 'text', text: str(motifs[i % motifs.length]).slice(0, 6), x: gx + 0.26, y: gy + 0.24, size: 0.06, fill: pal[3] });
        shapes.push({ type: 'arrow', x: gx + 0.08, y: gy + 0.33, dir: c, fill: pal[3] }); });
      shapes.push({ type: 'title', text: t, x: 0.04, y: 0.05, size: 0.055, fill: pal[0], stroke: pal[2] });
    }
    return { title: t, palette, layout, seed: +seed || 1, mode, shapes, sig: fnv(JSON.stringify(shapes)) };
  }
  function saveCreation(state, art, { now = '', by = '老闆' } = {}) {
    if (!art) return state; const s = clone(state);
    if (s.creations.some(c => c.sig === art.sig)) return s;   // 同一張不重存
    s.creations.push({ id: 'A-' + art.sig.slice(0, 6), title: art.title, palette: art.palette, layout: art.layout, seed: art.seed, sig: art.sig, by, at: now });
    addLog(s, '作品', `${art.title}（${art.layout}）`, now); return s;
  }

  // 存檔（LC＝LIFE_CORE：版本＋校驗碼＋壞檔退備份）
  const SAVE_KEY = 'yuyu.studioOps.v1';
  function pack(LC, state, now) { return JSON.stringify(LC ? LC.makeSave(clone(state), { now }) : { version: 1, data: clone(state) }); }
  function unpack(LC, raw, backups = []) {
    if (!raw) return { ok: false, data: emptyOps() };
    if (LC) { const r = LC.parseSave(raw, backups); return r && r.ok ? { ok: true, data: clone(r.data) } : { ok: false, data: emptyOps() }; }
    try { return { ok: true, data: clone(JSON.parse(raw).data) }; } catch (e) { return { ok: false, data: emptyOps() }; }
  }

  const API = { SOURCES, SEATS, DECISIONS, RULES, PALETTES, LAYOUTS, SAVE_KEY, fnv, topicFromEpisode, topicFromPower, quadMeeting, allowedDecisions, decide, verifyChain,
    route, emptyOps, intake, reminders, handoff, complete, governance, addGov, compose, saveCreation, pack, unpack };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.STUDIO_OPS_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
