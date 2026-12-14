// 單向、同幣別的線性情境。燈號只依使用者自訂限額。
export function stress(capital, gross, shock, limit) {
  if (
    ![capital, gross, shock, limit].every(Number.isFinite) ||
    capital <= 0 ||
    gross < 0 ||
    Math.abs(shock) > 100 ||
    limit <= 0
  )
    throw Error('請檢查本金、金額、變動率與上限');
  const exposure = (100 * gross) / capital,
    level = (100 * exposure) / limit,
    delta = (gross * shock) / 100;
  if (![exposure, level, delta, capital + delta].every(Number.isFinite)) throw Error('超出計算範圍');
  return {
    capital,
    gross,
    shock,
    limit,
    exposure,
    level,
    delta,
    light: level >= 100 ? '紅' : level >= 80 ? '黃' : '綠'
  };
}
export function agenda(w, today) {
  return (w.events || [])
    .filter((x) => !x.task && x.when <= today)
    .sort((a, b) => b.rank - a.rank || a.when.localeCompare(b.when));
}
export const lessons = [
  [
    '追溯',
    '迎帆人',
    '碼頭傳來缺貨消息。你要先問送貨員什麼？',
    '查到貨日期與簽收單',
    '詢問轉傳次數',
    0,
    '先分清原始憑證與傳聞。'
  ],
  [
    '反證',
    '晶片師',
    '隔天產能沒變，但交期延長。哪個變化會推翻產能下降的推論？',
    '壁報換了顏色',
    '待加工量增加一倍',
    1,
    '固定產能時，佇列長度也會改變交期。'
  ],
  [
    '稽核',
    '稽核員',
    '六十年後，港口檔案有兩條線相交。圖形足以解釋因果嗎？',
    '單靠相交就能確認',
    '核對期間、單位與其他解釋',
    1,
    '時間先後和相關都不能單獨證明因果。'
  ]
];
export function review(w, answer, reason) {
  const log = (w.training ??= []),
    i = log.filter((x) => x.ok).length,
    l = lessons[i];
  if (!l || ![0, 1].includes(answer) || !reason.trim()) throw Error('請先寫下理由，再選路線');
  const ok = answer === l[5];
  log.push({ stage: i, answer, reason, ok, at: w.last });
  return [l[0], ok ? '通過' : '待複習', reason, l[6]].join(' ／ ');
}
