# 金融辦公室：排程與研究都由金融角色依量序作業（Quan 2026-12-08）

- 任何金融排程（06:43 版本核對、07:05、07:53、08:31、08:52、08:55、13:43、16:13、18:17、19:07、21:37、週六 10:23）觸發時：
  先照 `docs/FINANCE-SHIFTS.md` 第三節，由 `tools/finance/shifts.json` 指定的主責與組員角色接手
  （`node tools/studio.mjs shift run <班>`；claude 沒登入就 `shift brief`＋每位角色一個子代理 → `shift save` → `shift close`），
  判斷以主責的值班筆記為準，再做排程原本的步驟；回報加一行「值班：主責、組員、量序呼叫幾次」。
- 角色操作量序一律經量序作業台：`node tools/finance/qd-role.mjs --role <角色> <功能> [代號]`（自動先核對量序最新版、每次呼叫留紀錄）。
- 含持倉、成本、股數、金額的只進 quantdesk-private `finance-office-private/`。
