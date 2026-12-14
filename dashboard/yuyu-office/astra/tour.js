// Scroll through the building's departments without changing the player's saved location.
export function gallery(show, floors, go, reduced) {
  const root = show('港灣展廳 · 一天的工作', '<progress max="8" value="1"></progress><section id="exhibit"></section>');
  const events = [
    '從接待台領取訪客證，到任務牆找今天的巡查工作。',
    '交易組準備合成快照，先讀清楚資料版本與時間。',
    '研究員核對規則與文獻，為下一場討論留下引用。',
    '投研會議檢查反方證據，再把失效條件寫上白板。',
    '開發組查看場景負載，安排測試與跨組協作。',
    '教練示範動作。依照自己的狀態，選擇今天的節奏。',
    '手沖吧開張了，和同事分享巡樓時最有趣的發現。',
    '在整棟總覽檢查各層進度，陪大掌錨巡樓。'
  ];
  const rail = root.querySelector('#exhibit'),
    progress = root.querySelector('progress');
  for (const f of floors) {
    const article = document.createElement('article');
    article.style.background = f.color;
    article.innerHTML =
      '<small>' +
      f.en +
      '</small><h2>' +
      f.n +
      'F · ' +
      f.name +
      '</h2><p>' +
      events[f.n - 1] +
      '</p><button>前往 ' +
      f.n +
      'F</button>';
    article.querySelector('button').onclick = () => go(f.n);
    rail.append(article);
  }
  rail.onscroll = () => {
    const i = Math.round(((floors.length - 1) * rail.scrollTop) / Math.max(1, rail.scrollHeight - rail.clientHeight));
    progress.value = i + 1;
    if (!reduced) for (const [j, a] of [...rail.children].entries()) a.style.opacity = i === j ? '1' : '.78';
  };
}
