/* 萬錨行・漂價廳（金融操盤研究室）：面板（作戰牆、異動、機會卡、消息、風險計算、席位交流、來源） */
(function () {
  const D = window.TRADING_ROOM, STAFF = window.TR_STAFF || [];
  const $ = s => document.querySelector(s);
  if (!D) { document.querySelector('main').insertAdjacentHTML('afterbegin', '<div class="card" style="margin:20px 0">還沒有資料。請先執行 <code>node tools/finance/trading-room.mjs</code>。</div>'); return; }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 2) => n == null || Number.isNaN(n) ? '—' : Number(n).toLocaleString('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sgn = (n, d = 2) => n == null ? '—' : (n > 0 ? '+' : '') + fmt(n, d);
  const cls = n => n > 0 ? 'up' : n < 0 ? 'dn' : 'flat';
  const px = n => fmt(n, n >= 100 ? (Number.isInteger(n) ? 0 : 1) : 2);
  const staff = id => STAFF.find(s => s.id === id) || { name: id, color: 0x888888 };
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const css = getComputedStyle(document.documentElement);
  const toast = (t, ms = 2800) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), ms); };

  /* 頁首 */
  const wd = '日一二三四五六'[new Date(D.date + 'T12:00:00Z').getUTCDay()];
  $('#m-date').textContent = `${D.date}（${wd}）收盤資料`;
  $('#m-gen').textContent = `整理於 ${new Date(D.generatedAt).toLocaleString('zh-TW', { hour12: false, timeZone: 'Asia/Taipei' })}`;
  const tape = [['加權', D.taiex.close, D.taiex.pct], D.otc && ['櫃買', D.otc.close, D.otc.pct], ...D.movers.value.map(r => [`${r.name}`, r.close, r.pct]), ...D.sectors.slice(0, 4).map(s => [s.name, s.close, s.pct]), ...D.sectors.slice(-4).map(s => [s.name, s.close, s.pct])].filter(Boolean);
  const tapeHtml = tape.map(([n, c, p]) => `<span><em>${esc(n)}</em><b class="${cls(p)}">${px(c)} ${p > 0 ? '▲' : p < 0 ? '▼' : ''}${fmt(Math.abs(p))}%</b></span>`).join('');
  $('#tape').innerHTML = tapeHtml + tapeHtml;

  /* 作戰牆：KPI */
  const B = D.breadth, tot = B.up + B.down + B.flat, I = D.inst || {};
  $('#kpis').innerHTML = [
    { k: '加權指數', v: fmt(D.taiex.close), s: `<span class="${cls(D.taiex.pct)}">${sgn(D.taiex.change)}（${sgn(D.taiex.pct)}%）</span>` },
    { k: '櫃買指數', v: D.otc ? fmt(D.otc.close) : '—', s: D.otc ? `<span class="${cls(D.otc.pct)}">${sgn(D.otc.change)}（${sgn(D.otc.pct)}%）</span>` : '待核對' },
    { k: '成交金額（億）', v: fmt(D.taiex.value / 1e8, 0), s: D.taiex.prevValue ? `前一日 ${fmt(D.taiex.prevValue / 1e8, 0)} 億（<span class="${cls(D.taiex.value - D.taiex.prevValue)}">${sgn((D.taiex.value / D.taiex.prevValue - 1) * 100, 1)}%</span>）` : '' },
    { k: '上市漲跌家數', v: `<span class="up">${B.up}</span> / <span class="dn">${B.down}</span>`, s: `漲停 ${B.limitUp}・跌停 ${B.limitDown}・平 ${B.flat}`, bar: 1 },
    { k: '三大法人合計（億）', v: `<span class="${cls(I.total)}">${sgn(I.total)}</span>`, s: `外資 <span class="${cls(I.foreign)}">${sgn(I.foreign)}</span>・投信 <span class="${cls(I.trust)}">${sgn(I.trust)}</span>` },
  ].map(x => `<div class="card kpi"><div class="k">${x.k}</div><div class="v num">${x.v}</div><div class="s num">${x.s}</div>${x.bar ? `<div class="bar"><i style="width:${B.up / tot * 100}%;background:var(--up)"></i><i style="width:${B.flat / tot * 100}%;background:var(--mute)"></i><i style="width:${B.down / tot * 100}%;background:var(--dn)"></i></div>` : ''}</div>`).join('');
  $('#summary').textContent = D.summary;

  /* K 線圖 */
  function drawK() {
    const cv = $('#kchart'), r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr); const w = r.width, h = r.height;
    const UPc = css.getPropertyValue('--up').trim(), DNc = css.getPropertyValue('--dn').trim(), INK = css.getPropertyValue('--ink').trim(), MUTE = css.getPropertyValue('--mute').trim(), LINE = css.getPropertyValue('--line').trim();
    const n = w < 500 ? 40 : 60, H = D.taiexHist.slice(-n);
    const x0 = 4, x1 = w - 58, y0 = 10, y1 = h - 58, vy0 = h - 48, vy1 = h - 6;
    const lo = Math.min(...H.map(d => Math.min(d.l, d.ma20 ?? d.l))), hi = Math.max(...H.map(d => Math.max(d.h, d.ma20 ?? d.h))); const Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0); const step = (x1 - x0) / H.length;
    g.font = '700 11px "Noto Sans TC",sans-serif'; g.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g.fillStyle = LINE; g.fillRect(x0, Math.round(Y(v)), x1 - x0, 1); g.fillStyle = MUTE; g.fillText(fmt(v, 0), x1 + 6, Y(v)); }
    const vmax = Math.max(...H.map(d => d.v || 0));
    H.forEach((d, i) => { const x = x0 + i * step + step / 2, c = d.c >= d.o ? UPc : DNc; g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(x, Y(d.h)); g.lineTo(x, Y(d.l)); g.stroke(); const t = Y(Math.max(d.o, d.c)), b = Y(Math.min(d.o, d.c)); g.fillRect(x - step * 0.34, t, step * 0.68, Math.max(1.5, b - t)); if (d.v) { g.globalAlpha = 0.35; const vh = d.v / vmax * (vy1 - vy0); g.fillRect(x - step * 0.34, vy1 - vh, step * 0.68, vh); g.globalAlpha = 1; } });
    [['ma5', '#e0a020'], ['ma20', '#7b5bc4'], ['ma60', '#3f7fd0']].forEach(([k, c]) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); let s = false; H.forEach((d, i) => { if (d[k] == null) return; const x = x0 + i * step + step / 2; s ? g.lineTo(x, Y(d[k])) : g.moveTo(x, Y(d[k])); s = true; }); g.stroke(); });
    g.fillStyle = MUTE; g.fillText(H[0].d.slice(5), x0, h - 4); g.textAlign = 'right'; g.fillText(H.at(-1).d.slice(5), x1, h - 4); g.textAlign = 'left';
    g.fillStyle = MUTE; g.fillText('成交金額', x0 + 2, vy0 + 6);
  }
  const T0 = D.taiex; $('#k-legend').innerHTML = `<span style="color:#e0a020">MA5 ${fmt(T0.ma5, 0)}</span>・<span style="color:#7b5bc4">MA20 ${fmt(T0.ma20, 0)}</span>・<span style="color:#3f7fd0">MA60 ${fmt(T0.ma60, 0)}</span>`;
  drawK(); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawK, 150); });

  /* 法人、類股 */
  const im = Math.max(...['foreign', 'trust', 'dealer', 'total'].map(k => Math.abs(I[k] || 0)), 1);
  $('#inst').innerHTML = [['外資', I.foreign], ['投信', I.trust], ['自營', I.dealer], ['合計', I.total]].map(([k, v]) => { const w = Math.abs(v || 0) / im * 50; return `<div class="inst-row"><span>${k}</span><span class="track"><i style="${v >= 0 ? `left:50%` : `right:50%`};width:${w}%;background:var(--${v >= 0 ? 'up' : 'dn'})"></i></span><span class="num ${cls(v)}" style="text-align:right">${sgn(v)}</span></div>`; }).join('');
  const secTile = s => { const a = Math.min(1, Math.abs(s.pct) / 5) * 0.85 + 0.1; const bg = s.pct >= 0 ? `rgba(229,72,77,${a})` : `rgba(31,157,107,${a})`; return `<div style="background:${bg};color:${a > 0.45 ? '#fff' : 'var(--ink)'}">${esc(s.name)}<b class="num">${sgn(s.pct)}%</b></div>`; };
  function showSec(all) { const S = all || D.sectors.length <= 16 ? D.sectors : [...D.sectors.slice(0, 8), ...D.sectors.slice(-8)]; $('#sectors').innerHTML = S.map(secTile).join('') + (D.sectors.length > 16 ? `<button type="button" class="btn" id="sec-more" style="grid-column:1/-1;justify-self:start">${all ? '只看最強與最弱' : `看全部 ${D.sectors.length} 類`}</button>` : ''); const b = $('#sec-more'); if (b) b.onclick = () => showSec(!all); }
  showSec(false);

  /* 異動偵測 */
  const M = D.movers;
  const tabsW = [['gainers', '漲幅'], ['losers', '跌幅'], ['volume', '量增'], ['limitUp', `漲停 ${M.limitUp.length}`], ['limitDown', `跌停 ${M.limitDown.length}`], ['value', '成交前段'], ['instBuy', '外資買'], ['instSell', '外資賣'], ['trustBuy', '投信買'], ['otc', '上櫃成交']];
  function listTable(rows, mode) {
    if (!rows.length) return '<p style="color:var(--mute);font-weight:700">今天沒有。</p>';
    const extra = mode === 'volume' ? '量能倍數' : /inst|trust/.test(mode) ? (mode === 'trustBuy' ? '投信（張）' : '外資（張）') : '成交（億）';
    return `<table class="list num"><thead><tr><th>股票</th><th>收盤</th><th>漲跌%</th><th>${extra}</th><th class="hide-s">訊號</th></tr></thead><tbody>${rows.map(r => `<tr><td><span class="nm">${esc(r.name)}</span><span class="cd">${r.code}</span></td><td class="${cls(r.pct)}">${px(r.close)}</td><td class="${cls(r.pct)}">${sgn(r.pct)}%</td><td>${mode === 'volume' ? '×' + r.volx : mode === 'trustBuy' ? fmt(r.instT, 0) : /inst/.test(mode) ? fmt(r.instF, 0) : fmt(r.value, 1)}</td><td class="hide-s"><div class="tags" style="justify-content:flex-end">${(r.tags || []).slice(0, 3).map((t, i) => `<span class="tag ${r.tagKinds?.[i] || ''}">${esc(t)}</span>`).join('')}</div></td></tr>`).join('')}</tbody></table>`;
  }
  function showW(k) { [...$('#w-tabs').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#w-list').innerHTML = k === 'otc' ? listTable(D.otcTop.value.map(r => ({ ...r, tags: [] })), 'otc') : listTable(M[k], k); }
  $('#w-tabs').innerHTML = tabsW.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
  $('#w-tabs').onclick = e => { const b = e.target.closest('button'); if (b) showW(b.dataset.k); };
  showW(D.taiex.pct < 0 ? 'losers' : 'gainers');
  const alerts = [];
  if (Math.abs(D.taiex.pct) >= 2) alerts.push([D.taiex.pct > 0 ? 'up' : 'dn', `加權單日${D.taiex.pct > 0 ? '大漲' : '重挫'} ${sgn(D.taiex.pct)}%，超過 2% 的大波動日。`]);
  if (D.otc && Math.abs(D.otc.pct) >= 3) alerts.push([cls(D.otc.pct), `櫃買 ${sgn(D.otc.pct)}%，中小型股波動比大盤大。`]);
  if (B.limitDown >= 10) alerts.push(['dn', `上市跌停 ${B.limitDown} 家，留意明天能不能打開。`]);
  if (B.limitUp >= 10) alerts.push(['up', `上市漲停 ${B.limitUp} 家。`]);
  if (T0.ma20 && T0.close < T0.ma20) alerts.push(['dn', `加權收在月線 ${fmt(T0.ma20, 0)} 之下 ${fmt((1 - T0.close / T0.ma20) * 100)}%。`]); else if (T0.ma20) alerts.push(['up', `加權收在月線 ${fmt(T0.ma20, 0)} 之上。`]);
  if (I.foreign != null && Math.abs(I.foreign) >= 300) alerts.push([cls(I.foreign), `外資${I.foreign > 0 ? '買超' : '賣超'} ${fmt(Math.abs(I.foreign))} 億，屬於大額。`]);
  if (I.foreign != null && I.trust != null && Math.sign(I.foreign) !== Math.sign(I.trust)) alerts.push(['flat', `外資與投信方向相反（外資 ${sgn(I.foreign)}、投信 ${sgn(I.trust)}）。`]);
  if (D.taiex.value && D.taiex.prevValue && D.taiex.value / D.taiex.prevValue >= 1.2) alerts.push(['flat', `成交金額比前一日多 ${fmt((D.taiex.value / D.taiex.prevValue - 1) * 100, 0)}%，量能放大。`]);
  const sc = D.scanCount; alerts.push(['flat', `流動性足夠的 ${sc.liquid} 檔：站上月線 ${sc.aboveMa20}、突破 20 日高 ${sc.breakout}、跌破 20 日低 ${sc.breakdown}、量增兩倍 ${sc.volSpike}。`]);
  $('#alerts').innerHTML = alerts.map(([c, t]) => `<div class="alert"><span class="dot" style="background:var(--${c === 'up' ? 'up' : c === 'dn' ? 'dn' : 'pur'})"></span><span>${esc(t)}</span></div>`).join('');

  /* 機會卡、風險名單 */
  function card(c, risk) {
    const lo = Math.min(c.lo20 ?? c.low, c.low), hi = Math.max(c.hi20 ?? c.high, c.high), pos = v => ((v - lo) / (hi - lo || 1) * 100).toFixed(1);
    return `<div class="card oc" data-code="${c.code}">
      <div class="hd"><b>${esc(c.name)}</b><span>${c.code}</span><span class="px num ${cls(c.pct)}">${px(c.close)} <small>${sgn(c.pct)}%</small></span></div>
      <div class="tags" style="margin-top:8px">${risk ? '<span class="tag" style="background:var(--ink);color:var(--bg2)">風險名單</span>' : '<span class="tag" style="background:var(--pur);color:#fff">研究候選</span>'}${c.tags.map((t, i) => `<span class="tag ${c.tagKinds[i]}">${esc(t)}</span>`).join('')}</div>
      <div class="levels num"><div>月線 MA20<b>${px(c.ma20)}</b></div><div>20 日高<b>${px(c.hi20)}</b></div><div>20 日低<b>${px(c.lo20)}</b></div></div>
      <div class="range"><u style="left:${pos(c.ma20)}%"></u><i style="left:calc(${pos(c.close)}% - 2px)"></i></div>
      <div class="range-l num"><span>${px(lo)}</span><span>收盤在近 20 日區間的位置（紫線＝月線）</span><span>${px(hi)}</span></div>
      <div class="note num">成交 ${fmt(c.value, 1)} 億・量 ×${c.volx ?? '—'}・外資 ${fmt(c.instF, 0)} 張・投信 ${fmt(c.instT, 0)} 張</div>
      <div class="use"><button class="btn" type="button" data-risk="${c.code}">用這檔算風險</button></div></div>`;
  }
  $('#oc').innerHTML = D.cards.length ? D.cards.map(c => card(c)).join('') : '<div class="card">今天沒有同時符合兩個以上偏多訊號的股票。</div>';
  $('#rk').innerHTML = D.risks.length ? D.risks.map(c => card(c, 1)).join('') : '<div class="card">今天沒有風險名單。</div>';

  /* 消息看板 */
  const cats = ['全部', ...Object.keys(D.newsCats).sort((a, b) => D.newsCats[b] - D.newsCats[a])];
  $('#n-tabs').innerHTML = cats.map(c => `<button type="button" data-c="${esc(c)}">${esc(c)}${c === '全部' ? ' ' + D.news.length : ' ' + D.newsCats[c]}</button>`).join('');
  function showN(c) { [...$('#n-tabs').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); const all = D.news.filter(n => c === '全部' || n.cat === c), L = showN.more ? all : all.slice(0, 10); $('#n-list').innerHTML = L.map(n => `<div class="ni"><div class="imp" title="重要度">${[1, 2, 3].map(i => `<i class="${i <= n.imp ? 'on' : ''}"></i>`).join('')}</div><div><div class="t">${esc(n.title)}</div><div class="m">${esc(n.name)} ${n.code}・［${esc(n.cat)}］・發言 ${n.date} ${n.time}</div></div><div class="p num ${cls(n.pct)}">${n.close != null ? px(n.close) + '<br>' + sgn(n.pct) + '%' : ''}</div></div>`).join('') + (all.length > 10 ? `<button type="button" class="btn" id="n-more" style="justify-self:start">${showN.more ? '收起' : `再看 ${all.length - 10} 則`}</button>` : ''); const m = $('#n-more'); if (m) m.onclick = () => { showN.more = !showN.more; showN(c); }; }
  $('#n-tabs').onclick = e => { const b = e.target.closest('button'); if (b) showN(b.dataset.c); };
  showN('全部');

  /* 風險計算 */
  const pool = [...D.cards, ...D.risks, ...D.movers.value].filter((v, i, a) => a.findIndex(x => x.code === v.code) === i);
  $('#r-pick').innerHTML = '<option value="">（自行輸入）</option>' + pool.map(c => `<option value="${c.code}">${c.code} ${esc(c.name)}</option>`).join('');
  const rf = id => parseFloat($(id).value);
  function pick(code) {
    const c = pool.find(x => x.code === code); if (!c) return;
    $('#r-pick').value = code; $('#r-in').value = c.close;
    const cands = [c.ma20, c.lo20].filter(v => v && v < c.close); $('#r-stop').value = cands.length ? Math.max(...cands) : +(c.close * 0.93).toFixed(2);
    $('#r-tgt').value = c.hi20 && c.hi20 > c.close ? c.hi20 : ''; calc();
  }
  function calc() {
    const cap = rf('#r-cap'), pct = rf('#r-pct'), ent = rf('#r-in'), stop = rf('#r-stop'), tgt = rf('#r-tgt');
    const out = $('#r-out'), msg = $('#r-msg');
    if (!(cap > 0 && pct > 0 && ent > 0 && stop > 0)) { out.innerHTML = '<div style="grid-column:1/-1">填入資金、風險 %、價格與防守價就會算出來。</div>'; msg.innerHTML = ''; return; }
    if (stop >= ent) { out.innerHTML = ''; msg.innerHTML = '<div class="warn">防守價要低於預計價格（這個計算機只算做多）。</div>'; return; }
    const risk = cap * pct / 100, per = ent - stop, fee = ent * 0.001425 + stop * 0.001425 + stop * 0.003;  // 手續費 0.1425%（雙邊）＋證交稅 0.3%（賣出）
    let sh = Math.floor(risk / (per + fee)); const capSh = Math.floor(cap / (ent * 1.001425)); const capped = sh > capSh; sh = Math.min(sh, capSh);
    const lots = Math.floor(sh / 1000), odd = sh % 1000, pos = sh * ent, loss = sh * (per + fee);
    const rr = tgt > ent ? (tgt - ent) / per : null;
    out.innerHTML = `<div>可買股數<b class="num">${fmt(sh, 0)}</b>${lots} 張 ${odd ? '＋' + odd + ' 股零股' : ''}</div><div>部位金額<b class="num">${fmt(pos, 0)}</b>占資金 ${fmt(pos / cap * 100, 1)}%</div><div>跌到防守價的虧損<b class="num dn">-${fmt(loss, 0)}</b>含手續費與證交稅（帳戶 ${fmt(loss / cap * 100, 2)}%）</div><div>每股風險<b class="num">${fmt(per)}</b>距離 ${fmt(per / ent * 100, 2)}%${rr ? `・報酬風險比 ${fmt(rr, 1)}` : ''}</div>`;
    const atrPct = T0.atr14 / T0.close * 100, stopPct = per / ent * 100; const notes = [];
    if (capped) notes.push('<div class="warn">依風險可以買更多，但已經碰到帳戶資金上限，等於全部壓在一檔。</div>');
    else if (pos / cap > 0.3) notes.push('<div class="warn">這筆占帳戶超過 30%，集中度偏高。</div>');
    if (stopPct < atrPct * 0.6) notes.push(`<div class="warn">防守距離 ${fmt(stopPct)}% 比大盤一天的正常擺幅（約 ${fmt(atrPct)}%）還小，很容易被正常波動洗掉。</div>`);
    if (!notes.length) notes.push('<div class="ok">秤島匠：數字算好了。這只是部位大小的算術，不代表這筆該不該做。</div>');
    msg.innerHTML = notes.join('');
  }
  ['#r-cap', '#r-pct', '#r-in', '#r-stop', '#r-tgt'].forEach(id => $(id).addEventListener('input', calc));
  $('#r-pick').addEventListener('change', e => e.target.value ? pick(e.target.value) : calc());
  document.addEventListener('click', e => { const b = e.target.closest('[data-risk]'); if (b) { pick(b.dataset.risk); $('#risk').scrollIntoView(); } });
  pick((D.cards[0] || D.movers.value[0]).code);

  /* 席位交流 */
  const av = id => { const s = staff(id); return `<div class="av" style="background:${hex(s.color)}">${s.name[0]}</div>`; };
  $('#chat').innerHTML = D.talk.map(t => `<div class="msg">${av(t.who)}<div class="b"><small>${staff(t.who).name}・${staff(t.who).desk}</small>${esc(t.text)}</div></div>`).join('') + (D.debate.length ? `<div style="font-weight:900;color:var(--pur);font-size:13px;margin-top:4px">議事圈的不同意見</div>` + D.debate.map(t => `<div class="msg debate">${av(t.who)}<div class="b"><small>${staff(t.who).name}</small>${esc(t.text)}</div></div>`).join('') : '');
  $('#desks').innerHTML = STAFF.map(s => `<div class="card desk" id="desk-${s.id}"><h4><span class="av" style="width:30px;height:30px;font-size:13px;background:${hex(s.color)}">${s.name[0]}</span>${s.name}<small style="color:var(--mute);font-weight:800">${s.desk}</small>${s.isNew ? '<span class="new">新席位</span>' : ''}</h4><p>${esc(s.job)}</p></div>`).join('');

  /* 來源與歸檔 */
  $('#srcs').innerHTML = D.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>${s.note ? `<small>（${esc(s.note)}）</small>` : ''}</li>`).join('') + `<li><small>核對時間 ${new Date(D.generatedAt).toLocaleString('zh-TW', { hour12: false, timeZone: 'Asia/Taipei' })}（台灣時間）・成交金額含零股、盤後、鉅額，會比看盤軟體的一般交易額大。</small></li>`;
  const ym = D.date.slice(0, 7);
  $('#arch').innerHTML = `<ul class="src"><li>當日快照：<code>memory/finance-office/操盤室/${ym}/${D.date}.json</code></li><li>每日復盤：<code>memory/finance-office/股市複盤/${ym}/${D.date}-台股復盤.md</code><br><small>當天還沒有復盤稿時，腳本會先建一份官方數字草稿，盤勢與筆記由觀漂令補；已有的稿不會覆蓋。</small></li><li>更新方法：<code>node tools/finance/trading-room.mjs</code>（台灣時間 14:30 收盤資料出來後）</li></ul>`;

  /* 3D 場景互動 */
  window.addEventListener('tr:focus', e => { const el = document.getElementById('desk-' + e.detail); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('focus'); setTimeout(() => el.classList.remove('focus'), 1800); const t = D.talk.find(x => x.who === e.detail); if (t && window.TR3D) window.TR3D.say(e.detail, t.text); });
  window.addEventListener('tr:stock', e => { const r = e.detail; const anc = D.cards.some(c => c.code === r.code); toast(`${anc ? '⚓ 已定錨（研究候選）' : '漂島'}・${r.name} ${r.code}　收 ${px(r.close)}（${sgn(r.pct)}%）・成交 ${fmt(r.value, 1)} 億`, 3600); });
  const BELL = ['先看風險，再看機會。', 'FOMO 的時候，先把防守價寫下來。', '錯過不會虧錢，追錯才會。', '今天的量，明天還在嗎？', '不確定的時候，部位小一點。'];
  let bi = 0; window.addEventListener('tr:bell', () => { toast('定心鈴：' + BELL[bi++ % BELL.length]); if (window.TR3D) window.TR3D.say('fin-model', '叮——' + BELL[(bi - 1) % BELL.length], 3500); });
  $('#b-bell').onclick = () => { window.TR3D && window.TR3D.ring(); window.dispatchEvent(new CustomEvent('tr:bell')); };
  $('#b-meet').onclick = () => { if (window.TR3D) { window.TR3D.meeting(); toast('大家走去雲朵議事圈討論了'); } };
})();
