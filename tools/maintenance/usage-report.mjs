// 盤點 Claude Code JSONL 對話紀錄：每個工作階段的用量、工具呼叫、重複與錯誤。
// 用法：node analyze.mjs <jsonl 資料夾> <輸出 json>
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
const out = process.argv[3];
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl'));

const W = { input: 1, cacheWrite: 2, cacheRead: 0.1, output: 5 }; // 相對權重（以一般輸入 token 為 1）

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map((c) => (c.type === 'text' ? c.text : '')).join('\n');
}
function sizeOf(content) {
  if (typeof content === 'string') return { chars: content.length, images: 0 };
  if (!Array.isArray(content)) return { chars: 0, images: 0 };
  let chars = 0, images = 0;
  for (const c of content) {
    if (c.type === 'text') chars += (c.text || '').length;
    else if (c.type === 'image') images += 1;
    else chars += JSON.stringify(c).length;
  }
  return { chars, images };
}
function bashKind(cmd) {
  const c = (cmd || '').replace(/^\s*cd\s+[^;&|]+(&&|;)\s*/, '').trim();
  if (/npm (run )?verify|studio\.mjs verify/.test(c)) return 'verify';
  if (/npm (run )?test|node --test/.test(c)) return 'test';
  if (/studio\.mjs/.test(c)) return 'studio:' + ((c.match(/studio\.mjs\s+(\w+)/) || [])[1] || '?');
  if (/playwright|chromium|screenshot|shot\.mjs/.test(c)) return 'screenshot';
  if (/codex/.test(c)) return 'codex';
  if (/^git\s+(\w+)/.test(c)) return 'git:' + c.match(/^git\s+(\w+)/)[1];
  if (/\bgh\s+(\w+)/.test(c)) return 'gh:' + c.match(/\bgh\s+(\w+)/)[1];
  if (/^sleep|Start-Sleep|timeout \/t/.test(c)) return 'sleep';
  if (/curl|wget|Invoke-WebRequest/.test(c)) return 'http';
  if (/esbuild|bundle|build/.test(c)) return 'build';
  if (/ffmpeg|ffprobe/.test(c)) return 'ffmpeg';
  if (/^(ls|cat|head|tail|find|grep|rg|wc|sed|awk|stat|du)\b/.test(c)) return 'read-shell';
  if (/^node\b/.test(c)) return 'node';
  if (/^python/.test(c)) return 'python';
  return 'other';
}

const sessions = [];
for (const f of files) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean);
  const s = {
    file: f, bytes: fs.statSync(path.join(dir, f)).size,
    first: null, last: null, activeMs: 0, branches: new Set(), cwds: new Set(), models: {}, efforts: {},
    humanPrompts: [], relayPrompts: 0, apiRequests: 0, assistantMsgs: 0,
    usage: { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, thinking: 0 },
    firstRequestPrompt: null, maxPrompt: 0, promptSeries: [],
    tools: {}, toolErrors: {}, bash: {}, bashErr: {}, reads: {}, resultChars: {}, resultImages: 0,
    bigResults: [], errorsSample: [], hookBlocks: [], sleeps: 0, compactions: 0, sidechain: 0,
    edits: {}, writes: {}, skills: {}, agents: 0, wastedCacheWrite: 0, cacheMissEvents: [],
    turnDurations: [],
  };
  const toolById = new Map();
  const seenMsg = new Map();
  let prevTs = null; let lastReqTs = null;
  for (const l of lines) {
    let o; try { o = JSON.parse(l); } catch { continue; }
    const ts = o.timestamp ? Date.parse(o.timestamp) : null;
    if (ts) {
      if (!s.first || ts < s.first) s.first = ts;
      if (!s.last || ts > s.last) s.last = ts;
      if (prevTs && ts - prevTs > 0 && ts - prevTs < 5 * 60 * 1000) s.activeMs += ts - prevTs;
      prevTs = ts;
    }
    if (o.gitBranch) s.branches.add(o.gitBranch);
    if (o.cwd) s.cwds.add(o.cwd);
    if (o.isSidechain) s.sidechain += 1;
    if (o.type === 'api-request') {
      s.apiRequests += 1;
      const ef = o.params?.output_config?.effort || '?';
      s.efforts[ef] = (s.efforts[ef] || 0) + 1;
      lastReqTs = ts;
    }
    if (o.type === 'system' && /compact/i.test(o.subtype || '')) s.compactions += 1;
    if (o.type === 'assistant' && o.message) {
      const m = o.message;
      const id = m.id || o.uuid;
      const u = m.usage || {};
      if (!seenMsg.has(id)) {
        seenMsg.set(id, { u, ts });
        s.assistantMsgs += 1;
        s.models[m.model] = (s.models[m.model] || 0) + 1;
      } else {
        seenMsg.get(id).u = u; // 取最後一筆（串流中同一則訊息會重複記）
      }
      for (const c of m.content || []) {
        if (c.type === 'tool_use') {
          toolById.set(c.id, { name: c.name, input: c.input, ts });
          s.tools[c.name] = (s.tools[c.name] || 0) + 1;
          if (c.name === 'Bash' || c.name === 'PowerShell') {
            const k = bashKind(c.input?.command);
            s.bash[k] = (s.bash[k] || 0) + 1;
            if (k === 'sleep') s.sleeps += 1;
          }
          if (c.name === 'Read') { const p = c.input?.file_path || '?'; s.reads[p] = (s.reads[p] || 0) + 1; }
          if (c.name === 'Edit') { const p = c.input?.file_path || '?'; s.edits[p] = (s.edits[p] || 0) + 1; }
          if (c.name === 'Write') { const p = c.input?.file_path || '?'; s.writes[p] = (s.writes[p] || 0) + 1; }
          if (c.name === 'Skill') { const p = c.input?.skill || '?'; s.skills[p] = (s.skills[p] || 0) + 1; }
          if (c.name === 'Agent' || c.name === 'Task') s.agents += 1;
        }
      }
    }
    if (o.type === 'user' && o.message) {
      const c = o.message.content;
      if (Array.isArray(c) && c.some((x) => x.type === 'tool_result')) {
        for (const x of c) {
          if (x.type !== 'tool_result') continue;
          const t = toolById.get(x.tool_use_id) || { name: '?', input: {} };
          const sz = sizeOf(x.content);
          s.resultChars[t.name] = (s.resultChars[t.name] || 0) + sz.chars;
          s.resultImages += sz.images;
          const label = t.name === 'Bash' || t.name === 'PowerShell' ? (t.input?.command || '').slice(0, 160)
            : t.name === 'Read' ? t.input?.file_path : JSON.stringify(t.input || {}).slice(0, 160);
          if (sz.chars > 12000) s.bigResults.push({ tool: t.name, chars: sz.chars, label });
          const txt = textOf(x.content) || (typeof x.content === 'string' ? x.content : '');
          if (x.is_error) {
            s.toolErrors[t.name] = (s.toolErrors[t.name] || 0) + 1;
            if (t.name === 'Bash' || t.name === 'PowerShell') { const k = bashKind(t.input?.command); s.bashErr[k] = (s.bashErr[k] || 0) + 1; }
            if (/紅線守衛|guard|hook/i.test(txt)) s.hookBlocks.push({ label, msg: txt.slice(0, 200) });
            if (s.errorsSample.length < 400) s.errorsSample.push({ tool: t.name, label, msg: txt.slice(0, 240) });
          }
          if (t.ts && ts) s.turnDurations.push({ tool: t.name, ms: ts - t.ts, label });
        }
      } else if (!o.isMeta && !o.isSidechain) {
        const t = textOf(c).trim();
        if (t) {
          const isRelay = /^<(relay|coordinator-relay|wake|system-reminder|task-notification|side-sessions-event|ci-monitor-event)/.test(t) || /<relay from=/.test(t.slice(0, 200));
          const human = (t.match(/<message[^>]*from="human"[^>]*>([\s\S]*?)<\/message>/) || [])[1];
          if (isRelay && !human) s.relayPrompts += 1;
          s.humanPrompts.push({ ts, relay: isRelay, text: (human || t).slice(0, 500) });
        }
      }
    }
  }
  // 用量（每則 assistant 訊息只算一次）
  const msgs = [...seenMsg.values()].sort((a, b) => (a.ts || 0) - (b.ts || 0));
  let prev = null;
  for (const { u, ts } of msgs) {
    const inp = u.input_tokens || 0, cw = u.cache_creation_input_tokens || 0, cr = u.cache_read_input_tokens || 0, outp = u.output_tokens || 0;
    s.usage.input += inp; s.usage.cacheWrite += cw; s.usage.cacheRead += cr; s.usage.output += outp;
    s.usage.thinking += u.output_tokens_details?.thinking_tokens || 0;
    const prompt = inp + cw + cr;
    if (s.firstRequestPrompt === null && prompt > 0) s.firstRequestPrompt = prompt;
    if (prompt > s.maxPrompt) s.maxPrompt = prompt;
    s.promptSeries.push(prompt);
    // 快取失效：上一輪 prompt 很大，但這一輪幾乎沒有讀到快取（等於整段重寫）
    if (prev && prev.prompt > 40000 && cr < prev.prompt * 0.5 && cw > 20000) {
      s.wastedCacheWrite += cw;
      s.cacheMissEvents.push({ ts, gapMin: prev.ts && ts ? Math.round((ts - prev.ts) / 60000) : null, cacheWrite: cw, cacheRead: cr, prevPrompt: prev.prompt });
    }
    prev = { prompt, ts };
  }
  s.weighted = s.usage.input * W.input + s.usage.cacheWrite * W.cacheWrite + s.usage.cacheRead * W.cacheRead + s.usage.output * W.output;
  s.branches = [...s.branches]; s.cwds = [...s.cwds];
  s.topReads = Object.entries(s.reads).sort((a, b) => b[1] - a[1]).slice(0, 15);
  s.topEdits = Object.entries(s.edits).sort((a, b) => b[1] - a[1]).slice(0, 15);
  s.bigResults.sort((a, b) => b.chars - a.chars); s.bigResults = s.bigResults.slice(0, 25);
  s.slowest = s.turnDurations.sort((a, b) => b.ms - a.ms).slice(0, 15);
  s.toolWaitMs = s.turnDurations.reduce((a, b) => a + b.ms, 0);
  delete s.turnDurations; delete s.reads; delete s.edits;
  s.promptSeries = s.promptSeries.length > 60 ? s.promptSeries.filter((_, i) => i % Math.ceil(s.promptSeries.length / 60) === 0) : s.promptSeries;
  sessions.push(s);
}
sessions.sort((a, b) => a.first - b.first);
fs.writeFileSync(out, JSON.stringify(sessions, null, 1));

const fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(0) + 'k' : String(n));
const iso = (t) => new Date(t + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ');
let tot = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0, weighted: 0, req: 0, active: 0, wall: 0, wasted: 0 };
for (const s of sessions) {
  tot.input += s.usage.input; tot.cacheWrite += s.usage.cacheWrite; tot.cacheRead += s.usage.cacheRead; tot.output += s.usage.output;
  tot.weighted += s.weighted; tot.req += s.assistantMsgs; tot.active += s.activeMs; tot.wall += s.last - s.first; tot.wasted += s.wastedCacheWrite;
  console.log(`\n=== ${s.file.slice(0, 8)} | ${iso(s.first)} → ${iso(s.last)} 台灣時間 | 牆上 ${((s.last - s.first) / 3600e3).toFixed(1)}h 活躍 ${(s.activeMs / 3600e3).toFixed(1)}h | ${Object.keys(s.models).join(',')} effort=${JSON.stringify(s.efforts)} | ${s.branches.join(',')}`);
  console.log(`   請求 ${s.assistantMsgs} | 首請求 prompt ${fmt(s.firstRequestPrompt || 0)} 最大 ${fmt(s.maxPrompt)} | 輸入 ${fmt(s.usage.input)} 快取寫 ${fmt(s.usage.cacheWrite)} 快取讀 ${fmt(s.usage.cacheRead)} 輸出 ${fmt(s.usage.output)}(思考 ${fmt(s.usage.thinking)}) | 加權 ${fmt(Math.round(s.weighted))} | 快取失效重寫 ${fmt(s.wastedCacheWrite)}(${s.cacheMissEvents.length} 次)`);
  console.log(`   工具 ${JSON.stringify(s.tools)}`);
  console.log(`   bash ${JSON.stringify(s.bash)}`);
  console.log(`   錯誤 ${JSON.stringify(s.toolErrors)} bashErr ${JSON.stringify(s.bashErr)} | 守衛擋 ${s.hookBlocks.length} | 壓縮 ${s.compactions} | 圖片結果 ${s.resultImages} | 子代理 ${s.agents}`);
  console.log(`   人話 ${s.humanPrompts.length}（其中轉述 ${s.relayPrompts}）首句：${(s.humanPrompts[0]?.text || '').replace(/\s+/g, ' ').slice(0, 200)}`);
}
console.log('\n=== 合計');
console.log(`請求 ${tot.req} | 輸入 ${fmt(tot.input)} 快取寫 ${fmt(tot.cacheWrite)} 快取讀 ${fmt(tot.cacheRead)} 輸出 ${fmt(tot.output)} | 加權 ${fmt(Math.round(tot.weighted))} | 快取失效重寫 ${fmt(tot.wasted)} | 活躍 ${(tot.active / 3600e3).toFixed(1)}h 牆上 ${(tot.wall / 3600e3).toFixed(1)}h`);
