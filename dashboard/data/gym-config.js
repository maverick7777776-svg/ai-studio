/* 7F 健身房設定（虛擬老闆與健身規則）
 * 來源：PR #114（Muse）的 dashboard/gym/gym-config.json，併入大樓後改放這裡（file:// 直接開也讀得到）。
 * 2026-12-13 Quan：身高、體重、作息是「虛擬老闆」角色設定，放公開 repo 沒關係。
 * 規則：未定案的公式一律 provisional、value: null，程式不計算（見 WORLD_CORE.formulaStatus）；沒量過的數字填 null，不編造。
 */
window.__GYM_CONFIG__ = {
  version: 2,
  positioning: '虛擬角色、虛擬里程；不接真實手錶、不套真實 InBody 數據',
  boss: { heightCm: 170, weightKg: 65, smmKg: null, bodyFatPct: null, note: 'SMM／體脂未提供，不編造' },
  schedule: { sleep: '23:00-06:00', run: '06:30', trainingWindow: '上午／下午／晚上，教練依當天安排', offlineGrowth: true, settleSameStimulusOnce: true },
  // 公開準則（不是我們自己訂的公式）：WHO 2020 身體活動指引，成人每週 150–300 分鐘中等強度有氧（或 75–150 分鐘高強度，1 分鐘高強度約等於 2 分鐘中等強度），每週至少 2 天肌力訓練。
  guideline: { source: 'WHO Guidelines on physical activity and sedentary behaviour (2020)', aerobicMinPerWeek: 150, aerobicMaxPerWeek: 300, vigorousFactor: 2, strengthDaysPerWeek: 2 },
  // 遊戲規則（不是生理公式）：在器材上完成一組（停留至少 holdSec 秒）記一次，分鐘數照這裡；同一天同一項器材只記一次。
  session: { holdSec: 6, minutes: { aerobic: 10, strength: 8, mobility: 5 } },
  formulas: {
    proteinCurve: { status: 'provisional', value: null, note: '平滑曲線、1.62 g/kg 參考、1.2 警示，待定案', candidate: '增肌係數 0.90＋0.10×smoothstep(0.8, 1.62, g/kg)；<1.2 只提示；>2.2 不再加分（Morton 2018：+0.30 kg，轉折 1.62，CI 1.03–2.20）', evidence: 'docs/renovation/2026-12-14-健身四條暫定公式的文獻研究.md' },
    lateSleepPenalty: { status: 'provisional', value: null, note: '熬夜 −40% 無文獻支持，待定案', candidate: '晚睡或整晚沒睡：表現 −7.56%，運動前清醒超過 16 小時每小時再 −0.4%，上限 −12%；只是早起不扣（Craven 2022）', evidence: 'docs/renovation/2026-12-14-健身四條暫定公式的文獻研究.md' },
    deficit800: { status: 'provisional', value: null, note: '改累積型壓力，待定案', candidate: '近 7 天平均赤字 d7：增肌係數 clamp(1 − d7/500, 0, 1)，肌力不受影響；d7>750 連續 14 天提示低能量可用性（Murphy & Koehler 2022）', evidence: 'docs/renovation/2026-12-14-健身四條暫定公式的文獻研究.md' },
    repsInReserve: { status: 'provisional', value: null, note: '剩 1–3 下拿大部分加成，待定案', candidate: '增肌 RIR 0–1→1.00、2–3→0.95、4–5→0.85、≥6→0.70；肌力 RIR 0–5→1.00、≥6→0.90；力竭不加分（Robinson 2024、Refalo 2023）', evidence: 'docs/renovation/2026-12-14-健身四條暫定公式的文獻研究.md' },
  },
  // 「十區」對照：大樓 7F 健身房原有六區＋三個設施＋更衣淋浴（營養餐由 9F 掌杓人供應，不在健身房開伙）
  zones: [
    { id: 'cardio', name: '有氧區', in7F: '靠窗：跑步機、橢圓機、飛輪、划船機、風扇車' },
    { id: 'free', name: '自由重量區', in7F: '鏡牆前：啞鈴、臥推椅' },
    { id: 'lift', name: '舉重區', in7F: '深蹲架＋舉重台' },
    { id: 'machine', name: '器械區', in7F: '滑輪、腿推、坐姿划船、胸推、腿伸展、下拉、輔助引體' },
    { id: 'functional', name: '功能訓練區', in7F: '草皮道：衝刺、雪橇、戰繩、跳箱、TRX' },
    { id: 'stretch', name: '伸展恢復區', in7F: '墊子、滾筒、肋木' },
    { id: 'assess', name: '教練評估區', in7F: '評估桌、體態格線板、FMS 評估組（2026-12-13 新增）' },
    { id: 'bodyscan', name: '體組成量測站', in7F: '體組成分析儀（虛擬，只顯示設定值與帳本）' },
    { id: 'bar', name: '補給吧台', in7F: '飲品冰箱、今日補給板（9F 掌杓人供應）' },
    { id: 'locker', name: '更衣淋浴休息', in7F: '男女更衣室、淋浴、長凳' },
  ],
};
