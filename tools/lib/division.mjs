// 分工規則（2026-12-14 22:14 老闆交代）：AI 負責寫程式與貼圖草稿；人負責迭代、品檢、企劃、行銷。
// 行銷在專案「立案」時就要配好，不是做完才補。純函式，studio register／take／stock 與 validateProject 共用。

export const DIVISION = {
  id: 'studio-default',
  since: '2026-12-14',
  ai: [
    { id: 'code', name: '寫程式', note: '實作、測試、修錯；交出 PR 等人放行' },
    { id: 'sticker-draft', name: '貼圖草稿', note: '只出草稿與變化版；定稿由人挑' },
  ],
  human: [
    { id: 'iterate', name: '迭代', note: '決定下一輪改哪裡、改到哪裡為止' },
    { id: 'qc', name: '品檢', note: 'AI 角色可以先預檢、列問題，最後放行由人決定' },
    { id: 'plan', name: '企劃', note: '目標、受眾、範圍、優先順序' },
    { id: 'marketing', name: '行銷', note: '立案時就配好負責人、受眾、訊息、管道、首發時機、成功指標' },
  ],
};

const ALL = [...DIVISION.ai.map((t) => ({ ...t, side: 'ai' })), ...DIVISION.human.map((t) => ({ ...t, side: 'human' }))];

/** 這類工作歸誰：'ai'／'human'；不在表上的回 null（由企劃決定） */
export function ownerOf(taskId) {
  const t = ALL.find((x) => x.id === taskId);
  return t ? t.side : null;
}

// 行銷配置：立案時必填的欄位
export const MARKETING_FIELDS = [
  ['owner', '負責人（人）'],
  ['audience', '受眾'],
  ['message', '一句話訊息'],
  ['channels', '管道'],
  ['launch', '首發時機'],
  ['metric', '成功指標'],
];

/** 檢查行銷配置是否完整；回傳錯誤訊息陣列（空陣列＝通過） */
export function marketingErrors(m, { roleIds = null } = {}) {
  if (!m || typeof m !== 'object') return ['缺 marketing（行銷要在立案時就配好：負責人、受眾、訊息、管道、首發時機、成功指標）'];
  const e = [];
  for (const [k, zh] of MARKETING_FIELDS) {
    const v = m[k];
    const ok = k === 'channels' ? Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string' && x.trim()) : typeof v === 'string' && v.trim().length > 0;
    if (!ok) e.push(`marketing.${k}（${zh}）必填`);
  }
  if (m.owner && roleIds && roleIds.includes(m.owner)) e.push('marketing.owner 要填人（行銷歸人負責），AI 角色請填在 marketing.aiSupport');
  if (m.aiSupport != null && roleIds && !roleIds.includes(m.aiSupport)) e.push(`marketing.aiSupport 角色不存在：${m.aiSupport}`);
  if (m.external === true && !/同意|核准/.test(m.redLine || '')) e.push('對外發布的行銷要寫 marketing.redLine（對外發文需老闆明確同意）');
  return e;
}

/** 內部項目（任務、研究、維運）立案時自動帶的行銷配置：對內交付也算「行銷」，同樣有受眾與指標 */
export function internalMarketing(name, { audience = '老闆與工作室同事', channel = '工作室週報與看板' } = {}) {
  return { owner: 'Quan', audience, message: `「${name}」做完了什麼、怎麼用`, channels: [channel], launch: '完成時一併公布', metric: '老闆看完能直接決定下一步', external: false, aiSupport: 'growth', note: '內部項目：立案時自動配置' };
}

/** 立案單（Markdown）：分工＋行銷，寫進 projects/<id>/CHARTER.md */
export function charterMarkdown(project, { date } = {}) {
  const m = project.marketing || {};
  const L = [`# 立案單：${project.name}`, '', `立案日：${date || ''}・分工規則：${DIVISION.id}（${DIVISION.since} 起）`, '', '## 分工', '', '| 工作 | 誰負責 | 說明 |', '|---|---|---|'];
  for (const t of DIVISION.ai) L.push(`| ${t.name} | AI | ${t.note} |`);
  for (const t of DIVISION.human) L.push(`| ${t.name} | 人 | ${t.note} |`);
  L.push('', '## 行銷（立案時就配好）', '');
  for (const [k, zh] of MARKETING_FIELDS) L.push(`- ${zh}：${Array.isArray(m[k]) ? m[k].join('、') : m[k] || '（未填）'}`);
  if (m.aiSupport) L.push(`- AI 支援（出草稿、整理數據）：${m.aiSupport}`);
  L.push(`- 對外發布：${m.external ? '是（' + (m.redLine || '需老闆同意') + '）' : '否'}`);
  return L.join('\n') + '\n';
}
