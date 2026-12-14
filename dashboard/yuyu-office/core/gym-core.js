/* 7F 健身房：老闆在開放世界裡實際使用器材時的結算與建議（純函式，瀏覽器與 node 測試共用）
 * 依賴 WORLD_CORE（settleStimulus、dayKey、formulaStatus）。設定在 dashboard/data/gym-config.js。
 * 原則：只用公開準則（WHO 2020）與明寫的遊戲規則；沒定案的公式不算、沒量過的數字顯示「未量測」。
 */
(function (root) {
  'use strict';
  const W = () => root.WORLD_CORE;
  /* 器材種類（7f-gym.js 的 GYM.spots[].type）→ 名稱、老闆要做的動作（office3d STATES）、類別與強度 */
  const TYPES = {
    treadmill: { name: '跑步機', state: 'gym-run', cat: 'aerobic', vig: false },
    elliptical: { name: '橢圓機', state: 'gym-elliptical', cat: 'aerobic', vig: false },
    bike: { name: '飛輪', state: 'gym-bike', cat: 'aerobic', vig: false },
    rower: { name: '划船機', state: 'gym-row', cat: 'aerobic', vig: false },
    airbike: { name: '風扇車', state: 'gym-air', cat: 'aerobic', vig: true },
    sprint: { name: '草皮衝刺', state: 'gym-sprint', cat: 'aerobic', vig: true },
    rope: { name: '戰繩', state: 'gym-rope', cat: 'aerobic', vig: true },
    curl: { name: '啞鈴', state: 'gym-curl', cat: 'strength' },
    bench: { name: '臥推椅', state: 'gym-bench', cat: 'strength' },
    squat: { name: '深蹲架', state: 'gym-squat', cat: 'strength' },
    cable: { name: '滑輪機', state: 'gym-machine', cat: 'strength' },
    legpress: { name: '腿推機', state: 'gym-machine', cat: 'strength' },
    seatedrow: { name: '坐姿划船機', state: 'gym-machine', cat: 'strength' },
    chestpress: { name: '胸推機', state: 'gym-machine', cat: 'strength' },
    legext: { name: '腿伸展機', state: 'gym-machine', cat: 'strength' },
    lat: { name: '滑輪下拉', state: 'gym-machine', cat: 'strength' },
    assist: { name: '輔助引體', state: 'gym-machine', cat: 'strength' },
    trx: { name: 'TRX 懸吊', state: 'gym-trx', cat: 'strength' },
    mat: { name: '伸展墊', state: 'gym-stretch', cat: 'mobility' },
    water: { name: '飲水機', state: 'gym-water' },
    snack: { name: '補給吧台', state: 'gym-snack' },
    locker: { name: '置物櫃', state: 'gym-locker' },
    shower: { name: '淋浴間', state: 'gym-shower' },
    bodyscan: { name: '體組成分析儀', panel: 'body' },
    assess: { name: '教練評估區', panel: 'assess' },
  };
  const CAT_NAME = { aerobic: '有氧', strength: '肌力', mobility: '伸展' };

  /** 完成一組：產生一筆刺激（同一天同一種器材 id 一樣 → 只記一次） */
  function stimulus(type, ms, cfg) {
    const t = TYPES[type]; if (!t || !t.cat) return null;
    const day = W().dayKey(ms), base = (cfg.session && cfg.session.minutes && cfg.session.minutes[t.cat]) || 0;
    return { id: `${day}:${type}`, day, cat: t.cat, minutes: base, vig: !!t.vig, name: t.name };
  }
  /** 記帳：高強度有氧照 WHO 的 1:2 換算成「中等強度等效分鐘」存進 aerobic */
  function settle(ledger, type, ms, cfg) {
    const s = stimulus(type, ms, cfg); if (!s) return { ledger, applied: false, s: null };
    const eq = s.cat === 'aerobic' && s.vig ? s.minutes * ((cfg.guideline && cfg.guideline.vigorousFactor) || 2) : s.minutes;
    const r = W().settleStimulus(ledger, { id: s.id, day: s.day, cat: s.cat, minutes: eq });
    return { ledger: r.ledger, applied: r.applied, s: Object.assign(s, { eq }) };
  }
  /** 最近 7 天（含今天）的總結，和 WHO 準則比 */
  function weekSummary(ledger, ms, cfg) {
    const g = cfg.guideline || {}, days = (ledger && ledger.days) || {};
    let aerobic = 0, mobility = 0, strengthDays = 0;
    for (let i = 0; i < 7; i++) { const d = days[W().dayKey(ms - i * 864e5)]; if (!d) continue; aerobic += d.min.aerobic || 0; mobility += d.min.mobility || 0; if ((d.min.strength || 0) > 0) strengthDays++; }
    return { aerobic, mobility, strengthDays, aerobicTarget: g.aerobicMinPerWeek || 150, aerobicMax: g.aerobicMaxPerWeek || 300, strengthTarget: g.strengthDaysPerWeek || 2,
      aerobicOk: aerobic >= (g.aerobicMinPerWeek || 150), strengthOk: strengthDays >= (g.strengthDaysPerWeek || 2) };
  }
  const hhmm = (s) => { const [h, m] = String(s).split(':').map(Number); return h + (m || 0) / 60; };
  /** 教練（領浪師）的建議：看時間、老闆作息、這週的帳本；不給醫療或補劑建議 */
  function coachAdvice(sum, hour, cfg) {
    const sl = String((cfg.schedule && cfg.schedule.sleep) || '23:00-06:00').split('-').map(hhmm), run = hhmm((cfg.schedule && cfg.schedule.run) || '06:30');
    if (hour >= sl[0] - 0.75 || hour < sl[1]) return `老闆，${cfg.schedule.sleep.split('-')[0]} 要睡了，今天先拉筋就好，明天 ${cfg.schedule.run} 我們去跑。`;
    if (hour >= run - 0.5 && hour < run + 1.5 && !sum.aerobicOk) return `早上 ${cfg.schedule.run} 是跑步時間，先熱身五分鐘再上跑步機！`;
    if (!sum.strengthOk) return `這週肌力 ${sum.strengthDays} 天，準則是每週 ${sum.strengthTarget} 天以上，今天練一組深蹲或器械吧。`;
    if (!sum.aerobicOk) return `這週有氧 ${sum.aerobic} 分鐘，離 ${sum.aerobicTarget} 分鐘還差 ${sum.aerobicTarget - sum.aerobic} 分鐘，再一下！`;
    return `這週有氧 ${sum.aerobic} 分鐘、肌力 ${sum.strengthDays} 天，都達標了，今天放鬆伸展。`;
  }
  /** 體組成量測站的面板：只顯示設定值與能算的（BMI 是公開公式）；沒量過的寫「未量測」 */
  function bodyPanel(cfg, sum) {
    const b = cfg.boss || {}, h = b.heightCm, w = b.weightKg, bmi = h && w ? +(w / Math.pow(h / 100, 2)).toFixed(1) : null;
    const show = (v, u) => (v == null ? '未量測' : `${v}${u}`);
    return {
      rows: [['身高', show(h, ' cm')], ['體重', show(w, ' kg')], ['BMI', bmi == null ? '—' : String(bmi)], ['骨骼肌量', show(b.smmKg, ' kg')], ['體脂率', show(b.bodyFatPct, '%')],
        ['本週有氧', `${sum.aerobic} / ${sum.aerobicTarget} 分`], ['本週肌力', `${sum.strengthDays} / ${sum.strengthTarget} 天`], ['本週伸展', `${sum.mobility} 分`]],
      note: `${cfg.positioning}。準則：${(cfg.guideline && cfg.guideline.source) || ''}`,
      bmi,
    };
  }
  root.GYM_CORE = { TYPES, CAT_NAME, stimulus, settle, weekSummary, coachAdvice, bodyPanel };
})(typeof window !== 'undefined' ? window : globalThis);
