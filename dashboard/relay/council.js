import { calc, simulate, move, date } from './model.js';
export const seats = ['A 建模', 'B 反證', 'C 稽核', 'H 決策'];
const requireOk = (ok, msg) => {
  if (!ok) throw Error(msg);
};
export const due = (j) => Date.parse(j.due + 'T23:59:59+08:00');
export function reminders(w) {
  return w.jobs.filter(
    (j) => j.stage !== '已覆核' && (j.paused || j.remindAt <= w.last || due(j) - w.last <= 86400000)
  );
}
export function log(j, t, by, kind, text) {
  const list = (j.trail ??= []);
  list.push({ seq: list.length + 1, time: date(t), by, kind, text });
}
export function routeJob(w, j, owner, minutes, reason) {
  requireOk(
    !j.paused &&
      j.stage !== '已覆核' &&
      owner &&
      Number.isInteger(minutes) &&
      minutes >= 0 &&
      minutes <= 43200 &&
      reason.trim(),
    '需有效工單、交接事項和 0 到 43200 分鐘'
  );
  log(j, w.last, '迎帆人', '轉派', j.owner + ' → ' + owner + ' ／ ' + reason + ' ／ ' + minutes + ' 分鐘後提醒');
  j.owner = owner;
  j.remindAt = w.last + minutes * 60000;
}
export function govern(w, j, reason) {
  requireOk(j.stage !== '已覆核' && reason.trim(), '請為未結案的管制事項填寫理由');
  j.paused = !j.paused;
  log(j, w.last, '6F 值班席', j.paused ? '凍結' : '解除', reason);
}
export function finish(w, j, value) {
  requireOk(!j.paused && !j.council?.some((x) => !x.record), '工單凍結中或四方尚未完成');
  move(j, value);
  log(j, w.last, j.owner, j.stage, value);
}
export function convene(w, j, ids) {
  requireOk(
    j.stage === '待討論' &&
      !j.paused &&
      !j.council &&
      ids.length === 4 &&
      ids.every(Boolean) &&
      new Set(ids).size === 4,
    '需四位不同角色與可討論工單'
  );
  j.council = ids.map((by, i) => ({ by, role: seats[i] }));
  log(j, w.last, '2F', '召集', ids.join('、'));
}
export function evaluate(j, b) {
  if (j.energyInputs) {
    const rows = structuredClone(j.energyInputs);
    if (b !== undefined) rows.at(-1)[0] = b;
    return simulate(rows).at(-1);
  }
  return calc(j.ep, b ?? j.a, j.b);
}
export function step(w, j, seat, text, option) {
  const i = j.council?.findIndex((x) => !x.record);
  requireOk(
    j.stage === '待討論' && !j.paused && i >= 0 && i === seat && text.trim(),
    '不可跳關、空白、凍結或重複提交'
  );
  const s = j.council[i],
    a = evaluate(j);
  if (i === 0) {
    s.value = a.value;
    s.record = j.formula + ' → ' + a.value + ' ' + j.unit + ' ／ ' + text;
  }
  if (i === 1) {
    requireOk(
      option !== '' && Number.isFinite(+option) && +option !== (j.energyInputs?.at(-1)[0] ?? j.a),
      '請變更第一項輸入測試反例'
    );
    const b = evaluate(j, +option);
    s.alt = +option;
    s.value = b.value;
    s.record =
      '輸入改為 ' +
      option +
      ' → ' +
      b.value +
      ' ' +
      j.unit +
      '，差額 ' +
      +(b.value - a.value).toPrecision(8) +
      ' ／ ' +
      text;
  }
  if (i === 2) {
    const [m, b] = j.council;
    requireOk(
      a.value === m.value && m.value === j.value && evaluate(j, b.alt).value === b.value && j.refs.length,
      '覆算或引用不符'
    );
    requireOk(['通過', '退回'].includes(option), '請選擇稽核結果');
    s.result = option;
    s.record = '雙算相符，引用 ' + j.refs.length + ' 筆，人工稽核' + option + ' ／ ' + text;
  }
  if (i === 3) {
    requireOk(
      ['採納', '保留', '駁回'].includes(option) && !(option === '採納' && j.council[2].result !== '通過'),
      '稽核退回時不能採納'
    );
    s.record = option + ' ／ ' + text;
  }
  log(j, w.last, s.by, s.role, s.record);
  if (i === 3) finish(w, j, '四方決議 · ' + s.record);
}
export function checkTrail(j) {
  if (j.trail)
    requireOk(
      Array.isArray(j.trail) &&
        j.trail.every(
          (a, i) => a.seq === i + 1 && [a.kind, a.text, a.time, a.by].every((t) => typeof t === 'string')
        ),
      '交接紀錄不完整'
    );
  if (!j.council) return;
  const c = j.council;
  requireOk(
    Array.isArray(c) &&
      c.length === 4 &&
      new Set(c.map((s) => s.by)).size === 4 &&
      c.every((s, i) => s.role === seats[i] && s.by && (!s.record || !i || c[i - 1].record)),
    '席次順序不符'
  );
  requireOk(Boolean(c[3].record) === (j.stage !== '待討論'), '決議與進度不符');
  if (c[0].record) requireOk(c[0].value === j.value, '建模不一致');
  if (c[1].record) requireOk(evaluate(j, c[1].alt).value === c[1].value, '反證不一致');
}
