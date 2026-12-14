export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
export async function read(url) {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return response.json();
}
export function rank(books, query) {
  const q = query
    .toLowerCase()
    .trim()
    .split(/[\s，、？?]+/)
    .filter(Boolean);
  return books
    .map((b) => {
      const text = [b.title, b.tag, b.body, b.id].join(' ').toLowerCase();
      const score = q.reduce(
        (n, t) =>
          n + (text.includes(t) ? t.length * 3 : [...t].slice(1).filter((c, i) => text.includes(t[i] + c)).length),
        0
      );
      return { b, score };
    })
    .filter((r) => !q.length || r.score)
    .sort((a, b) => b.score - a.score);
}
export function research({ show, state, save, onStop }) {
  let library,
    thread = [],
    quote;
  async function load() {
    if (library) return library;
    library = await read('books.json');
    return library;
  }
  const cite = (b) =>
    '<small>[' +
    esc(b.id) +
    '] ' +
    esc(b.source) +
    '</small> ' +
    (b.href ? '<a href="' + esc(b.href) + '" target="_blank" rel="noopener noreferrer">查原始來源 ↗</a>' : '');
  function notes(root) {
    root.innerHTML =
      '<label>研究筆記 · 此瀏覽器的練習區，請勿輸入私人帳務<textarea rows="3" maxlength="6000" title="觀察、反證、失效條件…"></textarea></label><small id="saved"></small>';
    const input = root.querySelector('textarea');
    input.value = state.notes;
    input.oninput = () => {
      state.notes = input.value;
      root.lastChild.textContent = save() ? '已儲存至此裝置' : '儲存失敗，請先複製筆記';
    };
  }
  function openLibrary(query = '') {
    const root = show(
      '藏書檢索 · 3F',
      '<input type="search" title="書名、關鍵字或文獻編號" aria-label="查書"><div class="strip" id="facets"></div><div id="libraryResults">正在讀取書架…</div><div class="card" id="reader"></div><button class="primary" id="ask">金融 AI 工作台 →</button>'
    );
    root.querySelector('#ask').onclick = openDesk;
    const search = root.querySelector('input'),
      results = root.querySelector('#libraryResults'),
      reader = root.querySelector('#reader');
    search.value = query;
    load()
      .then((books) => {
        const facets = ['全部', ...new Set(books.map((b) => b.tag))];
        for (const tag of facets) {
          const b = document.createElement('button');
          b.textContent = tag;
          root.querySelector('#facets').append(b);
          b.onclick = () => {
            search.value = tag === '全部' ? '' : tag;
            search.oninput();
          };
        }
        search.oninput = () => {
          const list = rank(books, search.value);
          reader.textContent = '';
          results.innerHTML =
            '<small>' +
            list.length +
            ' 筆館藏</small><div class="grid">' +
            list
              .map(
                ({ b }, i) =>
                  '<button data-book="' + i + '"><small>' + esc(b.tag) + '</small>' + esc(b.title) + '</button>'
              )
              .join('') +
            '</div>' +
            (list.length ? '' : '沒有符合的館藏，試試「回測」或「深蹲」。');
          results.onclick = (e) => {
            const btn = e.target.closest('[data-book]');
            if (!btn) return;
            const b = list[btn.dataset.book].b;
            reader.innerHTML =
              '<h3>' +
              esc(b.title) +
              '</h3><p>' +
              esc(b.body) +
              '</p>' +
              cite(b) +
              '<p><button>引用至筆記</button></p>';
            reader.querySelector('button').onclick = () => {
              state.notes = (state.notes + '\n[' + b.id + '] ' + b.title).slice(0, 6000);
              save();
              openDesk();
            };
            reader.scrollIntoView({ block: 'nearest' });
          };
        };
        search.oninput();
      })
      .catch(() => {
        results.innerHTML = '書架讀取失敗。<button>重試</button>';
        results.querySelector('button').onclick = () => openLibrary(search.value);
      });
  }
  function openDesk() {
    const root = show(
      '金融 AI 工作台 · 3F',
      '<div class="split"><section><h3>金融終端</h3><div id="market" class="card">載入合成快照…</div><div class="row"><a class="link" data-route="#market">商品行情 ↗</a><a class="link" data-route="#gates">關卡 ↗</a><a class="link" data-route="#plans/backtest">策略回測 ↗</a></div><div id="notes"></div></section><section><h3>研究助理</h3><small><span id="mode">確認模型權限…</span> · 限公開研究，請勿輸入私人資料</small><div id="chat"></div><form><input type="search" title="例如「回測」、「停損」或 2330" required maxlength="90"><div class="row"><button class="primary">提問</button><button type="button">查書</button></div></form></section></div>',
      true
    );
    notes(root.querySelector('#notes'));
    const market = root.querySelector('#market'),
      form = root.querySelector('form'),
      chat = root.querySelector('#chat');
    const history = () => {
      chat.innerHTML =
        thread.slice(-3).join('') || '<p class="card">輸入公司代號或規則主題，我會附上資料版本與可查核的出處。</p>';
    };
    history();
    form.querySelector('[type=button]').onclick = () => openLibrary();
    let session;
    let controller = new AbortController();
    onStop(() => controller.abort());
    const messages = {
      no_key: '伺服器未設定模型或金鑰，僅供本機檢索',
      disabled: '管理員未啟用生成，僅供本機檢索',
      mock: 'MOCK 模型 · 離線驗收',
      ready: '生成模型 · 問題會送至外部服務',
      blocked: '問題含指令或網址，請改寫研究問題',
      forbidden: '本機工作階段已失效',
      timeout: '回答逾時，請稍後重試',
      rate_limit: '請求過多，請稍後再試',
      uncited: '回答含未核對來源或數字，已阻擋',
      no_source: '沒有符合的可驗證來源',
      provider_error: '模型服務暫時無法連線'
    };
    const connect = read('/api/astra/session')
      .then((v) => {
        session = v;
        root.querySelector('#mode').textContent = messages[v.model];
        for (const a of root.querySelectorAll('[data-route]')) a.href = v.qd + '/' + a.dataset.route;
      })
      .catch(() => {
        root.querySelector('#mode').textContent = '工作室離線 · 僅供本機檢索';
      });
    const source = () => esc(quote.source) + ' · MOCK · ' + esc(quote.version) + '<br>' + esc(quote.asOf);
    function table() {
      const list = quote.stocks;
      if (!list.length) {
        market.innerHTML = '查無行情。<button>重試</button>';
        market.querySelector('button').onclick = refresh;
        return;
      }
      market.innerHTML =
        '<small>' +
        source() +
        '</small><div class="grid">' +
        list
          .map(
            (s, i) =>
              '<button data-watch="' +
              i +
              '">' +
              (state.watch.includes(s.symbol) ? '★ ' : '☆ ') +
              esc(s.symbol + ' ' + s.name) +
              ' <b>' +
              esc(s.close) +
              '</b><small>漲跌 ' +
              s.change.toFixed(2) +
              '%</small><progress max="1" value="' +
              Math.min(1, Math.abs(s.change) / 10) +
              '"></progress></button>'
          )
          .join('') +
        '</div><small>條長為漲跌幅絕對值（滿格 10%）</small><p>觀察清單　' +
        (state.watch.map(esc).join('、') || '點星號加入') +
        '</p>';
      market.onclick = (e) => {
        const el = e.target.closest('[data-watch]');
        if (!el) return;
        const id = list[el.dataset.watch].symbol;
        state.watch = state.watch.includes(id) ? state.watch.filter((s) => s !== id) : [...state.watch, id];
        save();
        table();
      };
    }
    async function refresh() {
      quote = null;
      market.textContent = '讀取中…';
      try {
        quote = await read('/api/astra/market');
        if (quote.error) throw Error('offline');
        table();
      } catch {
        market.innerHTML = '行情離線或格式錯誤，筆記仍可使用。<button>重試</button>';
        market.querySelector('button').onclick = refresh;
      }
    }
    refresh();
    form.onsubmit = async (e) => {
      e.preventDefault();
      const input = form.querySelector('input'),
        q = input.value.trim();
      if (!q) return;
      input.value = '';
      const stock = quote?.stocks?.find((s) => q.includes(s.symbol) || q.includes(s.name));
      let answer;
      await connect;
      if (session && ['mock', 'ready'].includes(session.model)) {
        const submit = form.querySelector('button');
        if (submit.disabled || !root.isConnected) return;
        controller = new AbortController();
        delete chat.dataset.complete;
        submit.disabled = true;
        const prefix = '<b>' + esc(q) + '</b>';
        let acc = prefix;
        chat.innerHTML = prefix + '<p>正在檢索與核對引用…</p>';
        const timer = setTimeout(() => controller.abort(), 21000);
        try {
          const r = await fetch('/api/astra/ask', {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json', 'X-Studio-Session': session.token },
            body: JSON.stringify({ question: q })
          });
          const stream = r.body.pipeThrough(new TextDecoderStream()).getReader();
          let buf = '',
            done = false;
          function update(line) {
            if (!line.trim()) return;
            const row = JSON.parse(line);
            if (row.error) {
              acc = prefix + '<p>' + esc(messages[row.error] || '回答未完整，請重試') + '</p>';
              done = true;
            }
            if (row.mode) acc += '<p class="badge">' + esc(row.mode) + '</p>';
            if (row.text)
              acc +=
                '<p>' +
                esc(row.text) +
                '</p><small>[' +
                esc(row.id) +
                '] ' +
                esc(row.label) +
                '</small><details><summary>核對原始資料</summary>' +
                esc(row.excerpt) +
                '</details>';
            if (row.done) done = true;
            chat.innerHTML = acc;
          }
          while (true) {
            const msg = await stream.read();
            if (msg.done) break;
            buf += msg.value;
            const parts = buf.split('\n');
            buf = parts.pop();
            parts.forEach(update);
          }
          update(buf);
          if (!done) throw Error('stream');
        } catch {
          acc = prefix + '<p>回答中斷或逾時，請重試。</p>';
        } finally {
          clearTimeout(timer);
          submit.disabled = false;
        }
        if (root.isConnected) {
          thread.push('<div class="card">' + acc + '</div>');
          history();
          chat.dataset.complete = 'true';
        }
        return;
      }
      try {
        if (stock)
          answer =
            esc(stock.symbol + ' ' + stock.name + ' 收盤 ' + stock.close + '，量比 ' + stock.ratio.toFixed(2)) +
            '<br><small>' +
            source() +
            '</small>';
        else if (/\d{4}/.test(q)) answer = '無此快照或服務離線，請查核標的與資料狀態。';
        else
          answer =
            rank(await load(), q)
              .slice(0, 2)
              .map(({ b }) => '<p>' + esc(b.body) + '</p>' + cite(b))
              .join('') || '未找到依據，請縮短關鍵字。';
      } catch {
        answer = '館藏離線，請重新查詢。';
      }
      thread.push('<div class="card"><b>' + esc(q) + '</b><br>' + answer + '</div>');
      history();
    };
  }
  return { openLibrary, openDesk };
}
