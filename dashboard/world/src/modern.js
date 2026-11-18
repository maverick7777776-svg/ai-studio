/* 虛擬辦公室用的現代說法：部門、房間、人名都改成一般公司的叫法（只影響這個 3D 辦公室，roles/*.json 的正式設定不動） */
export const NAMES = {
  boss: '周振宇', secretary: '林筱婷', awakener: '張承恩', manager: '江雅琪', product: '蘇彥廷', proposal: '簡宏毅', support: '孫怡萱',
  architect: '王建宏', frontend: '廖哲瑋', builder: '李俊傑', devops: '楊佩珊', gatekeeper: '賴詩涵', inventory: '何宜蓁', verifier: '朱哲宇',
  tester: '馬承翰', reviewer: '潘建志', legal: '葉思妤', security: '方俊宏', ux: '高郁婷', artist: '陳怡君', copywriter: '蔡雅婷', growth: '徐志豪',
  composer: '吳宇翔', video: '彭子翔', analyst: '林佳穎', researcher: '呂冠宇', finance: '曾柏翰', 'fin-chief': '鄭雅雯', 'fin-model': '謝欣妤',
  'fin-research': '郭冠廷', 'fin-chart': '許心怡', 'fin-news': '劉品妍', 'fin-watch': '洪家豪', cloud: '小雲',
};
export const POSTS = { awakener: '營運總監', gatekeeper: '品管主管', 'fin-chief': '財經研究室主任', 'fin-chart': '技術分析師', 'fin-news': '新聞分析師', 'fin-watch': '盤中監看員' };
export const DEPTN = { direct: '老闆辦公室', project: '專案部', rnd: '工程部', quality: '品管部', design: '繪畫室', intel: '研究室', fin: '財經研究室' };
export const HALLN = { study: '老闆辦公室', living: '接待大廳', tea: '茶水間', pilot: '專案部', atelier: '繪畫室', contract: '研究室', forge: '工程部', audit: '品管部', meet: '會議室', guest: '員工休息室', drift: '財經研究室', gym: '健身房' };
const OLD_HALL = { '行主陽台': '老闆辦公室', '引航室': '專案部', '墨工房': '工程部', '驗圖檯': '品管部', '繪籤房': '繪畫室', '契檯': '研究室', '漂價廳': '財經研究室', '觀潮閣': '財經研究室', '萬錨莊園': '辦公室' };
const WORDS = [['城舵公', 'Quan'], ['館主', '主管'], ['各館', '各部門'], ['行主', '老闆'], ['工具櫃', '工具箱'], ['錨契', '專案目標'], ['茶室', '茶水間'], ['客房', '休息室'], ['航海日誌', '筆記'], ['上工', '上班']];
let pairs = null;
export function modernize(text, roster) {
  if (!text || typeof text !== 'string') return text;
  if (!pairs) {
    pairs = [];
    for (const r of roster || []) if (NAMES[r.id] && (r.oldName || r.name) !== NAMES[r.id]) pairs.push([r.oldName || r.name, NAMES[r.id]]);
    for (const [a, b] of Object.entries(OLD_HALL)) pairs.push([a, b]);
    pairs.push(...WORDS);
    pairs.sort((a, b) => b[0].length - a[0].length);
  }
  for (const [a, b] of pairs) if (text.includes(a)) text = text.split(a).join(b);
  return text;
}
/* 名冊與對話一起換成現代說法 */
export function modernRoster(roster) {
  return roster.map(r => ({ ...r, oldName: r.name, name: NAMES[r.id] || r.name, post: POSTS[r.id] || r.post }));
}
export function modernTalk(talk, roster) {
  const walk = v => typeof v === 'string' ? modernize(v, roster) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  return walk(talk);
}
