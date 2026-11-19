/* 聲音提示：瀏覽器規定沒輕點過不能出聲，所以在畫面上方放一個小小的「輕點開聲音」，輕點任何地方就收起來。
 * 只負責提示；真正開聲音的是各頁自己的「第一次輕點」處理（例如 office3d.js 的 initAudio）。 */
(function () {
  const el = document.createElement('div');
  el.textContent = '♪ 輕點開聲音';
  el.setAttribute('role', 'status');
  el.style.cssText = 'position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translate(-50%,-8px);z-index:9999;padding:7px 14px;border-radius:999px;background:rgba(246,239,226,.85);color:#1d1b22;font:500 13px "Noto Sans TC","PingFang TC",sans-serif;letter-spacing:.15em;box-shadow:0 6px 18px rgba(10,6,20,.25);opacity:0;transition:opacity .6s,transform .6s;pointer-events:none';
  let done = false;
  const hide = () => { done = true; el.style.opacity = 0; el.style.transform = 'translate(-50%,-8px)'; setTimeout(() => el.remove(), 700); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, hide, { once: true, passive: true, capture: true }));
  addEventListener('load', () => setTimeout(() => { if (done) return; document.body.appendChild(el); requestAnimationFrame(() => { el.style.opacity = 1; el.style.transform = 'translate(-50%,0)'; }); setTimeout(() => { if (!done) hide(); }, 7000); }, 1200));   // 7 秒沒人點也自己收（全自動畫面：不留常駐提示）
})();
