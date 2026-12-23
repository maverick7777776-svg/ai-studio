// 原本大樓回園區中心 + 下一批資料面板（2026-12-22 老闆交代）
// 原本大樓 = ../office3d.html（#154 還原單棟大廳），不取代、不重做，iframe 全屏開啟、返回園區。
(function(){
  var OFFICE='../office3d.html?v=20261218-734ea9e';
  var css=document.createElement('style');
  css.textContent=[
   '#origBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(172px + env(safe-area-inset-bottom));z-index:60;display:flex;gap:8px;flex-wrap:nowrap;justify-content:center;width:max-content;max-width:96vw;overflow-x:auto;padding:2px}',
   '#origBar button{background:#173645;color:#ffd078;border:2px solid #ffd078;border-radius:999px;padding:10px 16px;font-weight:800;box-shadow:0 8px 24px #0004;cursor:pointer}',
   '#origBar button.sub{background:#edf4f0;color:#173645;border-color:#173645}',
   '#origFrame{position:fixed;inset:0;z-index:90;background:#0e2430;display:none;flex-direction:column}',
   '#origFrame.open{display:flex}',
   '#origFrame .bar{display:flex;align-items:center;gap:10px;padding:10px 14px;color:#ffd078;font-weight:800}',
   '#origFrame iframe{flex:1;border:0;width:100%}',
   '#origFrame .bar button{background:#ffd078;color:#173645;border:0;border-radius:999px;padding:8px 16px;font-weight:800;cursor:pointer}',
   '#dataPanel{position:fixed;inset:auto 12px 238px 12px;max-width:720px;margin:auto;z-index:70;background:#fffdf6;color:#173645;border-radius:18px;box-shadow:0 18px 50px #0006;padding:16px;display:none;max-height:62dvh;overflow:auto}',
   '#dataPanel.open{display:block}',
   '#dataPanel input{width:100%;padding:10px;border:1px solid #bbb;border-radius:10px;margin:8px 0}',
   '#dataPanel a{color:#087765;word-break:break-all}',
   '#dataPanel li{margin:6px 0}',
   '#dataPanel .empty{padding:14px;border:2px dashed #b58900;border-radius:12px;background:#fff8e1;font-weight:700}',
   '#dataPanel .songs{max-height:46dvh;overflow:auto;padding-left:34px}',
   '@media(max-width:739px){#origBar{flex-wrap:wrap;width:94vw;top:calc(138px + env(safe-area-inset-top));bottom:auto;max-width:94vw}#origBar button{padding:7px 11px;font-size:14px}#dataPanel{inset:calc(196px + env(safe-area-inset-top)) 8px auto 8px;max-height:58dvh}}'
  ].join('');
  document.head.appendChild(css);
  var bar=document.createElement('div');bar.id='origBar';
  bar.innerHTML='<button id="btnOffice">🏢 原本大樓（園區中心）</button>'
    +'<button class="sub" data-panel="library">📚 圖書館記憶體</button>'
    +'<button class="sub" data-panel="music">🎵 音樂室 19 首</button>'
    +'<button class="sub" data-panel="skills">🛠 技能／GitHub 養分</button>';
  document.body.appendChild(bar);
  var frame=document.createElement('div');frame.id='origFrame';
  frame.innerHTML='<div class="bar"><button id="btnBack">← 返回園區</button><span>原本虛擬大樓（園區中心）</span><span id="origLoad" style="font-weight:400">載入中…若長時間空白，可能是裝置效能不足，請用右側連結直接開啟。</span><a href="'+OFFICE+'" target="_blank" rel="noopener" style="color:#ffd078">直接開啟原本大樓 ↗</a></div><iframe title="原本虛擬大樓" src="about:blank"></iframe>';
  frame.querySelector('iframe').addEventListener('load',function(){var s=document.getElementById('origLoad');if(s&&this.src.includes('office3d'))s.textContent='已載入；切換 1F/3F 需等場景建置，空白先等幾秒再切。'});
  document.body.appendChild(frame);
  var panel=document.createElement('div');panel.id='dataPanel';document.body.appendChild(panel);
  document.getElementById('btnOffice').onclick=function(){
    var f=frame.querySelector('iframe');
    if(f.src==='about:blank'||!f.src.includes('office3d'))f.src=OFFICE;
    frame.classList.add('open');
  };
  document.getElementById('btnBack').onclick=function(){frame.classList.remove('open')};
  var cache={};
  function load(name){
    if(cache[name])return Promise.resolve(cache[name]);
    return fetch('assets/'+name).then(function(r){return r.json()}).then(function(j){cache[name]=j;return j});
  }
  function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function showLibrary(){
    panel.innerHTML='<b>圖書館・記憶體</b> 載入中…';panel.classList.add('open');
    load('library-memory-public.json').then(function(j){
      var items=j.items||j.links||[];
      panel.innerHTML='<b>圖書館・記憶體</b> 共 '+items.length+' 條（老闆傳＋引用，私人連結已脫敏占位）'
        +'<input id="libQ" placeholder="搜尋關鍵字／網域／分區">'
        +'<div id="libOut"></div><button onclick="document.getElementById(\'dataPanel\').classList.remove(\'open\')">關閉</button>';
      var out=document.getElementById('libOut');
      function render(q){
        var matched=items.filter(function(it){return !q||JSON.stringify(it).toLowerCase().includes(q.toLowerCase())});
        var list=matched.slice(0,80);
        if(!matched.length){out.innerHTML='<div class="empty">查無符合「'+esc(q)+'」的連結（0 筆）。請換關鍵字／網域／分區，或清除搜尋看全部 '+items.length+' 條。</div><button id="libClear">清除搜尋</button>';document.getElementById('libClear').onclick=function(){document.getElementById('libQ').value='';render('')};return}
        out.innerHTML='<p>符合 '+matched.length+' 條'+(matched.length>80?'（只顯示前 80 條，請搜尋縮小）':'')+'</p><ul>'+list.map(function(it){
          return '<li>['+esc(it.source||'')+'／'+esc(it.zone||'')+'] '+(it.url?'<a target="_blank" rel="noopener" href="'+esc(it.url)+'">'+esc(it.url)+'</a>':esc(it.domain||'私人連結占位'))+'</li>';
        }).join('')+'</ul>';
      }
      render('');
      document.getElementById('libQ').oninput=function(e){render(e.target.value)};
    }).catch(function(e){panel.innerHTML='圖書館資料載入失敗：'+esc(e.message)});
  }
  function showMusic(){
    panel.innerHTML='<b>音樂室</b> 載入中…';panel.classList.add('open');
    load('music-19-public.json').then(function(j){
      var items=j.items||j.songs||[];
      var priv=j.private_placeholders||[];
      var total=(j.meta&&j.meta.total)||(items.length+priv.length);
      panel.innerHTML='<b>音樂室 '+total+' 首</b>（公開 '+items.length+' 首可點播／未公開 '+priv.length+' 首占位，捲動看全部）<ol class="songs">'
        +items.map(function(it){return '<li>'+esc(it.title||it.name||'')+' '+esc(it.category||'')+' '+esc(it.duration||'')+' '+(it.url?'<a target="_blank" rel="noopener" href="'+esc(it.url)+'">▶ 播放頁</a>':'')+'</li>'}).join('')
        +priv.map(function(it,i){return '<li>未公開曲目 '+(i+1)+'（私人占位，無標題／連結）</li>'}).join('')
        +'</ol><button onclick="document.getElementById(\'dataPanel\').classList.remove(\'open\')">關閉</button>';
    }).catch(function(e){panel.innerHTML='音樂資料載入失敗：'+esc(e.message)});
  }
  function showSkills(){
    panel.innerHTML='<b>技能／GitHub 養分</b> 載入中…';panel.classList.add('open');
    load('skills-index.json').then(function(j){
      var items=j.items||j.skills||[];
      panel.innerHTML='<b>技能／GitHub 養分（放對應區）</b><ul>'+items.map(function(it){
        return '<li><b>'+esc(it.name||'')+'</b>（'+esc(it.zone||'')+'）'+esc(it.use||it.description||'')+'</li>';
      }).join('')+'</ul><button onclick="document.getElementById(\'dataPanel\').classList.remove(\'open\')">關閉</button>';
    }).catch(function(e){panel.innerHTML='技能資料載入失敗：'+esc(e.message)});
  }
  bar.querySelectorAll('[data-panel]').forEach(function(b){
    b.onclick=function(){({library:showLibrary,music:showMusic,skills:showSkills})[b.dataset.panel]()};
  });
  window.__originalBuilding={office:OFFICE,open:function(){document.getElementById('btnOffice').click()}};
})();
