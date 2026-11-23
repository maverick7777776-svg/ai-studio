#!/usr/bin/env node
// 高雄即時天氣（中央氣象署官網公開資料，不需要金鑰）→ 一行 JSON，給 office3d 天氣系統用。
// 來源：www.cwa.gov.tw/Data/js/… 官網網頁自己在用的資料檔（觀測站 46744 高雄、36 小時預報、特報）。
// 這些檔案是「var X = {…};」的 JS 物件字面值；這裡用一個只認資料的小解析器讀，不執行任何下載來的程式碼。
// 用法：node tools/weather/cwa-kaohsiung.mjs [縣市代碼，預設 64＝高雄]
const CID = process.argv[2] || '64';
const BASE = 'https://www.cwa.gov.tw/Data/js/';

// 只解析物件、陣列、字串、數字、true/false/null；遇到其他東西就丟錯
function parseLiteral(src, start) {
  let i = start;
  const ws = () => { for (;;) { while (/\s/.test(src[i])) i++; if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; } else if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; } else break; } };
  const str = () => {
    const q = src[i++]; let s = '';
    while (src[i] !== q) {
      if (i >= src.length) throw new Error('unterminated string');
      if (src[i] === '\\') { const c = src[i + 1]; s += c === 'n' ? '\n' : c === 't' ? '\t' : c === 'r' ? '' : c; i += 2; } else s += src[i++];
    }
    i++; return s;
  };
  const val = () => {
    ws(); const c = src[i];
    if (c === '{') {
      i++; const o = {}; ws();
      while (src[i] !== '}') {
        ws(); let k;
        if (src[i] === '"' || src[i] === "'") k = str(); else { const m = /^[\w$]+/.exec(src.slice(i)); if (!m) throw new Error('bad key at ' + i); k = m[0]; i += k.length; }
        ws(); if (src[i++] !== ':') throw new Error('expected : at ' + i);
        o[k] = val(); ws(); if (src[i] === ',') i++; ws();
      }
      i++; return o;
    }
    if (c === '[') { i++; const a = []; ws(); while (src[i] !== ']') { a.push(val()); ws(); if (src[i] === ',') i++; ws(); } i++; return a; }
    if (c === '"' || c === "'") return str();
    const m = /^(-?\d+(\.\d+)?|true|false|null)/.exec(src.slice(i));
    if (!m) throw new Error('unexpected token at ' + i);
    i += m[0].length; return JSON.parse(m[0]);
  };
  return val();
}
async function load(path, name) {
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error(path + ' ' + r.status);
  const src = await r.text();
  const at = src.search(new RegExp('var\\s+' + name + '\\s*=')); if (at < 0) throw new Error(name + ' not found in ' + path);
  return parseLiteral(src, src.indexOf('=', at) + 1);
}
const num = v => (v == null || v === '-' || v === '' || isNaN(+v)) ? null : +v;
const out = { source: '中央氣象署', county: CID, fetchedAt: new Date().toISOString() };
try {
  const ST = await load(`Observe/County/${CID}.js`, 'ST');
  const st = Object.values(ST[CID]).find(s => s.StationStatus === '1' && s.Weather && s.Weather.C !== '-') || ST[CID]['0'];
  Object.assign(out, {
    station: st.StationName.C, stationId: st.StationID, obsTime: `${st.Date} ${st.Time}`,
    weather: st.Weather.C, wxIcon: st.Wx_Icon, tempC: num(st.Temperature.C.C), humidity: num(st.Humidity.C),
    rainMm: num(st.Rain.C), windDir: st.WindDir.C, windMs: num(st.Wind.MS.C), windBf: num(st.Wind.BF.C),
    gustMs: num(st.Gust.MS.C), gustBf: num(st.Gust.BF.C),
  });
} catch (e) { out.obsError = String(e.message || e); }
try {
  const T36 = await load('TableData_36hr_County_C.js', 'TableData_36hr');
  const f = (T36[CID] || [])[0];
  if (f) out.forecast = { range: f.TimeRange, wx: f.Wx, wxIcon: f.Wx_Icon, pop: num(f.PoP), lo: num(f.Temp.C.L), hi: num(f.Temp.C.H), ci: f.CI };
} catch (e) { out.fcstError = String(e.message || e); }
try {
  const WarnAll = await load('warn/Warning_Content.js', 'WarnAll'), WarnContent = await load('warn/Warning_Content.js', 'WarnContent');
  const list = (WarnAll || []).map(k => WarnContent[k] && WarnContent[k].C).filter(Boolean);
  out.warnings = list.map(w => ({ title: w.title, issued: w.issued, validto: w.validto, mentionsArea: /高雄/.test(w.content || '') }));
  const ty = list.find(w => /颱風/.test(w.title));
  out.typhoon = ty ? { title: ty.title, issued: ty.issued, hitsArea: /高雄/.test(ty.content || ''), summary: (ty.content || '').replace(/\s+/g, ' ').slice(0, 200) } : null;
} catch (e) { out.warnError = String(e.message || e); }
console.log(JSON.stringify(out));
