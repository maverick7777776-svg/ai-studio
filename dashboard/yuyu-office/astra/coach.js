import { sound } from './sound.js';
import { pulse } from './environment.js';
import { moves } from './exercises.js';
import { rigView } from './rig-view.js';
import { keyframes } from './rig.js';
import { drawLesson } from './studio.js';
import { phaseAt } from './kinematics.js';
import { recommendation, result, recover, scoreBeat } from './training.js';
import { esc } from './research.js';

export function coach({ state, show, save, close, onStop }) {
  const find = (id) => moves.find((m) => m.id === id);
  const safety =
    '<small>虛擬訓練，僅供一般教育。量力而為，疼痛或暈眩立即停止。遊戲評分只反映節拍操作，不偵測真人姿勢或作醫療診斷。</small>';
  function greet(id) {
    sound('coach');
    recover(state);
    const m = find(id),
      current = find(state.course?.id);
    const root = show(
      '舉岳人 · 6F 教練站',
      '<p>歡迎來到體能訓練層！' +
        (m ? '這裡可以練' + m.name + '，' + m.cue + '。' : '先告訴我今天想練什麼，我會帶你做一輪。') +
        '</p>' +
        (current
          ? '<button id="resume" class="primary">繼續 ' +
            current.name +
            ' · ' +
            state.course.rep +
            ' / ' +
            state.course.reps +
            '</button>'
          : '') +
        '<div class="row"><label>目標<select id="goal"><option>力量</option><option>耐力</option><option>活動度</option></select></label><label>經驗<select id="experience"><option>入門</option><option>有經驗</option></select></label></div>' +
        '<label>今天的活動狀態<select id="ready"><option>精神良好，無不適</option><option>疲勞，想輕鬆活動</option><option>有疼痛、暈眩或不適</option></select></label><div class="card" id="advice"></div>' +
        '<div class="row"><button class="primary" id="begin">看教練示範</button><button id="all">選器材</button><button id="skip">略過</button></div>' +
        safety
    );
    const get = (k) => root.querySelector('#' + k);
    get('experience').selectedIndex = state.experienced ? 1 : 0;
    get('goal').value = state.goal || '力量';
    function assess() {
      const ready = get('ready').selectedIndex,
        experienced = !!get('experience').selectedIndex;
      const pick = ready === 1 ? find('stretch') : m || find(recommendation(get('goal').value, experienced, false));
      const locked = pick.id === 'swing' && !experienced;
      get('advice').innerHTML =
        ready === 2
          ? '今天先停止運動，請向合適的專業人員求助。'
          : locked
            ? '進階壺鈴動作需要髖鉸鏈經驗，先選羅馬尼亞硬舉練習。'
            : '<h3>' +
              pick.zone +
              '　' +
              pick.name +
              '</h3>' +
              pick.muscles +
              ' · ' +
              pick.setup +
              '<p>' +
              pick.dose +
              '</p><small>本堂是節拍練習，不等同實際訓練量。</small>';
      get('begin').disabled = ready === 2 || locked;
      if (get('resume')) get('resume').disabled = ready === 2 || (current.id === 'swing' && !experienced);
      return pick;
    }
    for (const k of ['goal', 'experience', 'ready']) get(k).onchange = assess;
    assess();
    if (current) get('resume').onclick = () => lesson(current, true);
    get('skip').onclick = close;
    get('all').onclick = catalog;
    get('begin').onclick = () => {
      const choice = assess();
      state.goal = get('goal').value;
      state.experienced = !!get('experience').selectedIndex;
      const level = state.experienced ? 2 : 1;
      state.course = { id: choice.id, rep: 0, reps: level + 1, points: 0, level, progress: 0 };
      save();
      lesson(choice, false);
    };
  }
  function catalog() {
    const root = show(
      '教練課程 · 19 項',
      '<p>選擇器材，教練會依今天的狀態調整建議。</p><div class="grid">' +
        moves
          .map(
            (m) =>
              '<button data-id="' +
              m.id +
              '"><small>' +
              m.zone +
              ' · ' +
              m.muscles +
              '</small>' +
              m.name +
              '<small>' +
              m.setup +
              '</small></button>'
          )
          .join('') +
        '</div>' +
        safety,
      true
    );
    root.onclick = (e) => {
      const id = e.target.closest('button')?.dataset.id;
      if (id) greet(id);
    };
  }
  function lesson(m, resume) {
    const course = state.course;
    const root = show(
      m.name + ' · ' + m.zone,
      '<div class="split training"><section><div class="strip"><button id="three">3D 器材</button><button id="diagram" class="active">雙人跟做</button><button id="spin" hidden>旋轉視角</button></div><div id="volume" hidden></div><div class="row" id="fit" hidden><label>體型<select id="build"><option>纖細</option><option>標準</option><option>厚實</option></select></label><label><input type="checkbox" id="mirror"> 左右鏡像</label><button id="undock">卸力離座</button></div><small id="gap"></small><canvas id="lesson" width="850" height="460"></canvas><div class="row"><span id="beat"></span><span class="badge" id="reps"></span></div><progress max="1"></progress><p id="feedback" aria-live="polite"></p>' +
        '<div class="row"><button id="practice" class="primary">開始跟做</button><button id="replay">重播示範</button><button id="pause">暫停</button><button id="leave">稍後繼續</button></div>' +
        '<div class="strip">' +
        m.phases.map((s, i) => '<button data-frame="' + i + '">' + s + '</button>').join('') +
        '</div>' +
        '<label><span><input type="checkbox" id="visual" checked> 教學標記 · 綠箭頭發力、黃點重心、橘色肌群</span></label></section>' +
        '<section><h3>' +
        m.muscles +
        '</h3><p>' +
        m.setup +
        '</p><div class="row"><label>器材阻力／幅度<select id="load"><option>低</option><option>中</option><option>高</option></select></label><label>難度<select id="difficulty"><option>入門</option><option>標準</option><option>挑戰</option></select></label></div>' +
        '<div class="card">' +
        m.start +
        ' → ' +
        m.end +
        '<br>' +
        m.range +
        '<br>' +
        m.chain +
        '<p>離心／停頓／向心　' +
        m.tempo.join(' / ') +
        ' 秒<br>' +
        m.breath +
        '</p><b class="warn">' +
        m.error +
        ' → ' +
        m.cue +
        '</b></div>' +
        '<p>退階　' +
        m.easy +
        '<br>進階　' +
        m.hard +
        '<br>建議　' +
        m.dose +
        '</p>' +
        safety +
        '</section></div>',
      true
    );
    const el = (id) => root.querySelector('#' + id),
      feedback = el('feedback'),
      visual = el('visual');
    const total = m.tempo.reduce((a, b) => a + b) + 0.45;
    const frames = keyframes(m);
    let stage = null,
      yaw = resume ? course.yaw || 0 : 0;
    function setView(three) {
      el('fit').hidden = !three;
      el('volume').hidden = !three;
      el('lesson').hidden = three;
      el('spin').hidden = !three;
      el('gap').textContent = '';
      el('three').classList.toggle('active', three);
      el('diagram').classList.toggle('active', !three);
      course.three = three;
      stage = three ? rigView(el('volume')) : null;
      draw();
    }
    el('three').onclick = () => setView(true);
    el('diagram').onclick = () => setView(false);
    el('spin').onclick = () => {
      yaw += Math.PI / 4;
      draw();
    };
    let dock = resume ? course.dock || 0 : 1,
      depart = false,
      rewind = resume && !!course.rewind,
      hold = 0;
    el('build').selectedIndex = course.build ?? 1;
    el('mirror').checked = !!course.mirror;
    el('build').onchange = el('mirror').onchange = () => {
      course.build = el('build').selectedIndex;
      course.mirror = el('mirror').checked;
      save();
      draw();
    };
    el('undock').onclick = () => {
      depart = true;
      rewind = false;
      score = 0;
      paused = false;
      count = 0;
    };
    let practice = resume,
      paused = false,
      progress = resume ? course.progress || 0 : 0,
      last = 0,
      frameId,
      score = resume ? course.pendingScore || 0 : 0,
      correction = !!score && score < 75,
      phase = -1;
    let count = resume ? 3 : 0;
    el('load').selectedIndex = state.adjust[m.id] ?? 0;
    el('difficulty').selectedIndex = course.level - 1;
    const advice = () => {
      feedback.textContent = practice ? '在頂峰按下「跟拍」或空白鍵。' : '先看我的動作，點階段可以定格檢查。';
    };
    function draw() {
      const now = phaseAt(progress, m.tempo).phase;
      const load = el('load').selectedIndex + 1;
      const shown = state.reduced && !paused ? frames[now] : progress;
      if (stage) {
        const check = stage.render(
          m,
          shown,
          load,
          practice,
          visual.checked,
          yaw,
          correction,
          el('build').selectedIndex,
          el('mirror').checked,
          dock
        );
        el('gap').textContent =
          (practice ? '玩家' : '教練') +
          ' · ' +
          m.phases[now] +
          ' · ' +
          check.pairs +
          ' 對碰撞體 · ' +
          check.contacts +
          ' 處接觸 · ' +
          check.issues.length +
          ' 處相交';
      } else drawLesson(el('lesson'), m, shown, visual.checked, correction, load, practice, correction ? 0.055 : 0);
      root.querySelector('progress').value = progress;
      el('reps').textContent = (practice ? '跟做 ' : '示範 ') + course.rep + ' / ' + course.reps;
      el('beat').textContent =
        count > 0 ? '準備 ' + Math.ceil(count) : m.phases[now] + '　' + (now === 1 ? '吐氣' : '自然呼吸');
      el('pause').textContent = paused ? '繼續' : '暫停';
      el('practice').textContent = practice ? '跟拍 · 空白鍵' : '開始跟做';
      if (now !== phase && !paused)
        sound(
          now === 1
            ? /滑輪|下壓/.test(m.name)
              ? 'cable'
              : m.name === '跑步機'
                ? 'belt'
                : 'metal'
            : now === 3
              ? 'weight'
              : 'beat'
        );
      phase = now;
    }
    function tick(time) {
      const delta = Math.min(0.12, (time - (last || time)) / 1000);
      last = time;
      if (!paused) {
        if (depart) {
          if (progress > 0) progress = Math.max(0, progress - delta * 0.85);
          else dock = Math.min(1, dock + delta * 2);
          if (dock === 1) {
            close();
            return;
          }
        } else if (rewind) {
          // Same centreline for coach and player. Retrace the certified path
          // before the next set rather than cutting across a loaded machine.
          progress = Math.max(0, progress - delta * 0.85);
          dock = Math.max(0, dock - delta * 2);
          rewind = progress > 0 || dock > 0;
          count = Math.max(0, count - delta);
        } else if (hold > 0) hold -= delta;
        else if (dock > 0 && !count) dock = Math.max(0, dock - delta * 2);
        else if (count > 0) count = Math.max(0, count - delta);
        else progress += delta / (total * (1.38 - course.level * 0.15 + el('load').selectedIndex * 0.06));
        if (progress >= 1) {
          progress = 0;
          if (practice) {
            if (score) {
              course.points += score;
              course.rep++;
              course.progress = 0;
              course.pendingScore = 0;
              save();
              if (course.rep >= course.reps) {
                sound('finish');
                pulse();
                const row = result(state, m);
                save();
                summary(row);
                return;
              }
              feedback.textContent = '完成一次，節拍 ' + score + ' 分。' + (score >= 75 ? '穩定，繼續！' : m.cue);
            } else feedback.textContent = '還沒按跟拍，這次不計。試著在頂峰按一下。';
            score = 0;
            correction = false;
          }
        }
        draw();
      }
      frameId = requestAnimationFrame(tick);
    }
    function hit() {
      if (!practice) {
        practice = true;
        depart = false;
        paused = false;
        rewind = true;
        count = 3;
        advice();
        draw();
        return;
      }
      if (count || paused || score || rewind || depart || dock) return;
      score = scoreBeat(phase);
      pulse('beat');
      hold = state.reduced ? 0 : 0.038;
      sound('beat');
      correction = score < 75;
      feedback.textContent = '遊戲節拍 ' + score + ' 分 · ' + (correction ? '時機偏離，' + m.cue : '穩住，控制回程！');
      draw();
    }
    const space = (e) => {
      if (e.code === 'Space' && !e.repeat && !['SELECT', 'INPUT'].includes(e.target.tagName)) {
        e.preventDefault();
        hit();
      }
    };
    document.addEventListener('keydown', space);
    el('practice').onclick = hit;
    el('pause').onclick = () => {
      paused = !paused;
      draw();
    };
    const checkpoint = () => {
      if (practice && state.course === course) {
        Object.assign(course, { dock, progress, pendingScore: score, yaw, rewind });
        save();
      }
    };
    window.addEventListener('pagehide', checkpoint);
    el('leave').onclick = close;
    el('replay').onclick = () => {
      practice = false;
      paused = false;
      rewind = true;
      depart = false;
      count = score = hold = 0;
      correction = false;
      advice();
      draw();
    };
    el('load').onchange = () => {
      state.adjust[m.id] = el('load').selectedIndex;
      save();
      draw();
    };
    el('difficulty').onchange = () => {
      course.level = el('difficulty').selectedIndex + 1;
      course.reps = Math.max(course.rep + 1, course.level + 1);
      save();
      draw();
    };
    visual.onchange = draw;
    for (const btn of root.querySelectorAll('[data-frame]'))
      btn.onclick = () => {
        count = 0;
        paused = true;
        dock = 0;
        depart = false;
        rewind = false;
        progress = frames[+btn.dataset.frame];
        draw();
      };
    onStop(() => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('keydown', space);
      window.removeEventListener('pagehide', checkpoint);
      checkpoint();
    });
    advice();
    if (resume && course.three) setView(true);
    else draw();
    frameId = requestAnimationFrame(tick);
  }
  function summary(row) {
    recover(state);
    save();
    const now = Date.now();
    let legacy = '';
    try {
      const ledger = JSON.parse(localStorage.getItem('yuyuGymLedger'));
      if (ledger?.days) legacy = '舊版訓練帳本保留 ' + Object.keys(ledger.days).length + ' 天';
    } catch {}
    const root = show(
      row ? '課程完成 · ' + row.name : '訓練紀錄',
      (row ? '<p>完成 ' + row.reps + ' 次 · 遊戲節拍 ' + row.score + ' 分 · 經驗 +' + row.credit + '</p>' : '') +
        '<div class="card">' +
        Object.entries(state.stats)
          .map(([k, v]) => k + ' ' + v)
          .join('　') +
        '</div>' +
        '<p>疲勞　' +
        (Object.entries(state.fatigue)
          .map(([k, v]) => k + ' ' + Math.ceil((v - now) / 60000) + ' 分鐘')
          .join('、') || '已恢復') +
        '</p>' +
        '<p>' +
        (state.bonusUntil > now
          ? '辦公任務經驗 +10%，剩 ' + Math.ceil((state.bonusUntil - now) / 60000) + ' 分鐘。'
          : '完成訓練可取得任務加成。') +
        '同日同項只獎勵一次，每天最多三項。</p>' +
        '<p>下一步　' +
        (state.stats.經驗 >= 16 ? '已解鎖交替挑戰，休息後可換練其他肌群。' : '先補水並休息，再練輕柔活動度。') +
        '</p>' +
        '<div class="row"><button id="next">下一堂</button><button id="exit">返回健身房</button></div><small>' +
        legacy +
        '</small>' +
        state.history
          .slice(0, 20)
          .map((r) => '<div class="card">' + esc(r.date) + '　' + esc(r.name) + '　' + esc(r.score) + ' 分</div>')
          .join('')
    );
    root.querySelector('#next').onclick = () => greet(state.stats.經驗 >= 16 ? 'bike' : 'stretch');
    root.querySelector('#exit').onclick = close;
  }
  return { greet, catalog, summary };
}
