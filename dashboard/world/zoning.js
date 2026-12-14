/* 十一層主樓分區單一來源（2026-12-14，老闆確認 docs/zoning/2026-12-14-十一層主樓場地規劃與分區表.md 後開工）
 *
 * 規則：
 * - 只用主樓既有房間（dashboard/office3d.js FLOORS 的 tag＋room id），不新增樓層。
 * - 一個功能只有一個家（homes 裡 feature 不重複）。
 * - AI 伺服器 1–14 集照產業鏈上中下游分站：上游 2F、總台 3F、中游 4F、下游 B2／RF；每層最多 5 站。
 * - anchor：站點擺設的位置（世界座標 x、z，公尺）；stand：使用者站的位置與面向（h：0 面向 +z、π 面向 −z、π/2 面向 +x）。
 *   第 7、8 站放 AI 開發區東端（靠實驗室那面牆）：站的人背後是開放走道，鏡頭不會被第 1 站的機櫃擋住。
 *   batch：第幾批蓋實體工作台；還沒蓋的站，總台照樣能看研究卡、能走到那個房間。
 * 測試：tests/ai-server.test.mjs。
 */
(function (root) {
  'use strict';
  const PI = Math.PI;
  const Z = {
    version: 1,
    source: 'docs/zoning/2026-12-14-十一層主樓場地規劃與分區表.md',
    approvedAt: '2026-12-14T15:51:06+08:00',   // 老闆在決定卡選「照分區表開工」
    // 主樓樓層由下往上（和 office3d FLOORS 順序一致；相鄰走樓梯、跨三層以上搭電梯）
    floors: ['B2', 'B1', '1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', 'RF'],
    aiServer: {
      name: 'AI 伺服器 1–14 集助理工作區',
      rule: '助理工作區不是展覽：查資料、做分析、開會、支援量化；原集鎖定不改內容順序',
      hub: { floor: '3F', room: 'intel', name: 'AI 伺服器總台', batch: 1,
        anchor: { x: 13.42, z: -6.4 }, stand: { x: 12.15, z: -6.4, h: PI / 2 } },
      segments: { upstream: '2F', midstream: '4F', downstream: 'B2＋RF' },
      stations: [
        { ep: 1, floor: '4F', room: 'rnd', kind: 'rack', batch: 1, anchor: { x: -14.4, z: -5.6 }, stand: { x: -12.3, z: -5.6, h: -PI / 2 } },
        { ep: 2, floor: '2F', room: 'workshop', kind: 'bench', batch: 2 },
        { ep: 3, floor: '2F', room: 'workshop', kind: 'bench', batch: 2 },
        { ep: 4, floor: '2F', room: 'workshop', kind: 'bench', batch: 2 },
        { ep: 5, floor: '2F', room: 'workshop', kind: 'bench', batch: 2 },
        { ep: 6, floor: '2F', room: 'workshop', kind: 'bench', batch: 2 },
        { ep: 7, floor: '4F', room: 'rnd', kind: 'kiosk', batch: 1, anchor: { x: 2.66, z: -6.3 }, stand: { x: 1.62, z: -6.3, h: PI / 2 } },
        { ep: 8, floor: '4F', room: 'rnd', kind: 'kiosk', batch: 1, anchor: { x: 2.66, z: -4.2 }, stand: { x: 1.62, z: -4.2, h: PI / 2 } },
        { ep: 9, floor: 'B2', room: 'pumps', kind: 'bench', batch: 3 },
        { ep: 10, floor: 'B2', room: 'tanks', kind: 'bench', batch: 3 },
        { ep: 11, floor: 'B2', room: 'elec', kind: 'bench', batch: 3 },
        { ep: 12, floor: 'RF', room: 'solar', kind: 'bench', batch: 3 },
        { ep: 13, floor: '4F', room: 'lab', kind: 'bench', batch: 4 },
        { ep: 14, floor: '4F', room: 'lab', kind: 'bench', batch: 4 },
      ],
      // 四條流：哪幾集、在大樓哪裡看得到
      flows: [
        { id: 'data', name: '資料流', eps: [1, 7], where: '4F 機櫃之間的光纖', color: '#4fb3ff' },
        { id: 'power', name: '電流', eps: [1, 11, 12], where: 'B2 電氣室 → 管道間 → RF 太陽能板', color: '#f2c21a' },
        { id: 'heat', name: '熱流', eps: [1, 9, 10], where: 'B2 加壓機房、水箱室 → 管道間 → RF 冷卻', color: '#ff6a4d' },
        { id: 'money', name: '錢流', eps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], where: '3F 總台 106 家地圖 → 3F 金融辦公室量化證據桌', color: '#5fc39a' },
      ],
      // 助理工作區四件事
      work: [
        { id: 'lookup', name: '查資料', floor: '3F', room: 'archive', how: '原集（鎖定）＋研究書成對翻看' },
        { id: 'analyze', name: '做分析', floor: '3F', room: 'intel', how: '總台研究卡、跨集瓶頸與錢流' },
        { id: 'meet', name: '開會', floor: '2F', room: 'meet', how: '角色依技能討論一集，會後出派工單（白板在第 4 批）' },
        { id: 'quant', name: '支援量化', floor: '3F', room: 'fin', how: '量化證據桌：只當證據層，不是買賣訊號' },
      ],
    },
    // 第二季：電力（2026-12-14 16:11 老闆新素材）。發電、輸配電、機房旁儲能、燃料電池四站分在不同區，每站都要能查資料、分析、量化。
    // 來源 learn.invest 第二季（與第一季 1–14 集速覽）在 Instagram，雲端讀取被登入牆／限流擋下：標「卡關」，不把沒讀完的當完成；
    // 研究卡改用公開官方資料（台電、能源署、IEA 等）逐條附出處，只學方法不抄原作。
    power: {
      name: '電力（第二季）助理工作區',
      source: { from: 'learn.invest 第二季：電力', status: '卡關', reason: 'Instagram 登入牆／429 限流，雲端讀不到全文', recap: { from: 'learn.invest 第一季速覽：AI 伺服器 14 集', status: '卡關' }, paid: '跳過' },
      stations: [
        { id: 'gen', topic: '發電', floor: 'RF', room: 'mech', kind: 'bench', batch: 5, why: '屋頂機電區旁就是太陽能板（第 12 集電網），發電端放最上面' },
        { id: 'grid', topic: '輸配電', floor: '1F', room: 'site-east', outdoor: true, kind: 'bench', batch: 5, why: '台電進線、變電箱在大樓外東側，真實大樓也是外面接進來' },
        { id: 'storage', topic: '機房旁儲能', floor: 'B1', room: 'parking', kind: 'bench', batch: 5, why: '貼著 B2 電氣室正上方，離機房最近；貨櫃式電池獨立防火區隔' },
        { id: 'fuelcell', topic: '燃料電池', floor: '1F', room: 'site-north', outdoor: true, kind: 'bench', batch: 5, why: '機房旁現地發電機組放後院，和東側輸配電分兩區' },
      ],
    },
    // 全樓每個功能一個家（feature 不可重複）；kind：ai／module（#123 搬來）／link（link-methods）／keep（原用途）
    homes: [
      { feature: 'AI 伺服器總台', floor: '3F', room: 'intel', kind: 'ai' },
      { feature: '電網站', floor: 'RF', room: 'solar', kind: 'ai' },
      { feature: '老闆三套造型衣櫃', floor: '8F', room: 'boss', kind: 'module', from: '#123 boss-reference', link: 'E4' },
      { feature: '老闆每日日誌', floor: '8F', room: 'boss', kind: 'link', link: 'E3' },
      { feature: '教練示範動作', floor: '7F', room: 'gym', kind: 'module', from: '#123 coach/exercises/kinematics/training', link: 'E5' },
      { feature: '技能演練場', floor: '7F', room: 'flex', kind: 'link', link: 'A3' },
      { feature: '角色名冊檢視', floor: '7F', room: 'spirit', kind: 'link', link: 'E1' },
      { feature: '全樓作息排程看板', floor: '6F', room: 'project', kind: 'link', link: 'E2' },
      { feature: '全樓音效總台', floor: '5F', room: 'record', kind: 'module', from: '#123 sound', link: 'C7' },
      { feature: '自動剪輯導覽影片', floor: '5F', room: 'edit', kind: 'link', link: 'C5' },
      { feature: '概念圖牆', floor: '5F', room: 'paint', kind: 'link', link: 'A1' },
      { feature: '開發者面板', floor: '4F', room: 'rnd', kind: 'module', from: '#123 architect', link: 'D5' },
      { feature: '品管看板', floor: '4F', room: 'quality', kind: 'link', link: 'D1' },
      { feature: '原集研究成對', floor: '3F', room: 'archive', kind: 'keep', link: 'B5' },
      { feature: '量化證據桌', floor: '3F', room: 'fin', kind: 'ai' },
      { feature: '會議白板', floor: '2F', room: 'meet', kind: 'module', from: '#123 meeting', link: 'A6' },
      { feature: '課堂畫布', floor: '2F', room: 'classroom', kind: 'module', from: '#123 studio', link: 'C4' },
      { feature: '主線導覽台', floor: '1F', room: 'lobby', kind: 'link', link: 'B1' },
      { feature: '全樓縮放與列表', floor: '1F', room: 'lobby', kind: 'link', link: 'B2' },
      { feature: '作品展示牆', floor: '1F', room: 'gallery1', kind: 'keep' },
      { feature: '私人區門口', floor: 'B1', room: 'mailroom', kind: 'link', link: 'A5' },
    ],
    // plan.json 舊 zones 對到主樓房間（plan.json 的樓層號和主樓不同，以這裡為準）
    planZones: {
      'main-hall': { floor: '1F', room: 'lobby' },
      'library-original': { floor: '3F', room: 'archive' },
      'library-research': { floor: '3F', room: 'archive' },
      gym: { floor: '7F', room: 'gym' },
      garden: { floor: 'RF', room: 'garden' },
      dock: { floor: '1F', room: 'lobby' },
      arena: { floor: '7F', room: 'flex' },
      gallery: { floor: '1F', room: 'gallery1' },
      'finance-hall': { floor: '3F', room: 'fin' },
      'ai-server-hall': { floor: '3F', room: 'intel' },
      'private-vault': { floor: 'B1', room: 'mailroom' },
    },
  };
  if (typeof module === 'object' && module.exports) module.exports = Z;
  root.YUYU_ZONING = Z;
})(typeof window !== 'undefined' ? window : globalThis);
