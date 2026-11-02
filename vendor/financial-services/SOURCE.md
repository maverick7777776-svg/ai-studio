# 金融辦公室技能包（來源說明）

- 來源：Anthropic 官方 `anthropics/financial-services`（Claude for Financial Services）
- 版本：commit `60565064557ca77b12f62aa7877f365d111c129d`（2026-10-28）
- 授權：Apache License 2.0（見同資料夾 LICENSE），免費可用、可改，改動需註明
- 內容：
  - `skills/`：50 個技能（由 agent-plugins 與 vertical-plugins 合併去重；各份內容相同）
  - `agents/`：10 個官方金融 agent 的系統提示（未改動）
  - `commands/`：33 個斜線指令（/comps、/dcf、/earnings、/sector…）
- 刻意**沒有**收進來的：
  - 所有 `.mcp.json` 資料連接器（FactSet、S&P Capital IQ、PitchBook、Morningstar、LSEG、Moody's、Daloopa 等）：全部要付費帳號，依工作室規則「付費先不要」。
  - `partner-built/`（LSEG、S&P Global）：沒有付費資料就無法運作。
  - `skill-creator`：工作室已有同名技能，避免衝突。
  - `claude-for-msft-365-install/`：需要 Microsoft 365 管理員權限。
- 注意：官方 agent 的 `tools:` 只開 Read/Write/Edit 與付費 MCP；在工作室使用時，資料改走免費來源（證交所／櫃買 OpenAPI、公開資訊觀測站、`tw-stock-research` 技能），見 `docs/FINANCE-OFFICE.md`。
- 官方聲明（原文要點）：不構成投資、法律、稅務或會計建議；只產出草稿供專業人員審核，不下單、不做投資推薦。

更新方式：`bash tools/finance/install.sh --update` 會重新抓官方最新版覆蓋本資料夾。
