export const day = (now) => new Date(now + 8 * 3600000).toISOString().slice(0, 10);
export function recommendation(goal, experienced, tired) {
  if (tired) return 'stretch';
  if (goal === '耐力') return experienced ? 'rower' : 'bike';
  if (goal === '活動度') return 'stretch';
  return experienced ? 'hinge' : 'squat';
}
export function result(state, move, now = Date.now()) {
  const course = state.course;
  if (!course || course.id !== move.id || course.rep < course.reps) return null;
  const date = day(now),
    today = state.history.filter((r) => r.date === date);
  const eligible = !today.some((r) => r.id === move.id) && today.filter((r) => r.credit).length < 3;
  const score = Math.round(course.points / course.reps);
  const row = { date, id: move.id, name: move.name, reps: course.rep, score, credit: eligible ? 8 : 0, at: now };
  if (eligible) {
    const s = state.stats;
    s[move.effect] = Math.min(100, s[move.effect] + 2);
    s.經驗 += row.credit;
    s.專注 = Math.min(100, s.專注 + 3);
    s.精力 = Math.max(0, s.精力 - 2);
    for (const muscle of move.muscles.split('、')) state.fatigue[muscle] = now + 300000;
    state.bonusUntil = now + 900000;
  }
  state.history.unshift(row);
  state.course = null;
  return row;
}
export function recover(state, now = Date.now()) {
  const expired = Object.keys(state.fatigue).filter((k) => state.fatigue[k] <= now);
  if (expired.length) state.stats.精力 = Math.min(100, state.stats.精力 + 2);
  expired.forEach((k) => delete state.fatigue[k]);
}
export function scoreBeat(phase) {
  return phase === 2 ? 100 : phase === 1 ? 75 : 35;
}
