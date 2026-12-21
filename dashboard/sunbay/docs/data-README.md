# Sunbay 脫敏資料檔（2026-12-22）

給 Sunbay 下一批（圖書館・記憶體／音樂室／技能區）用的公開版資料。ai-studio 是公開庫，
本目錄三個 JSON 已脫敏，可直接進公開庫；原檔不進公開庫。

## 檔案

| 檔案 | 內容 | 筆數 |
|---|---|---:|
| `library-memory-public.json` | 連結庫：`items`（id／source／domain／url／zone／merged_originals）＋ `private_placeholders`（網域＋數量） | 公開 5,419 項＋私人占位 10 個網域 |
| `music-19-public.json` | 創作歌曲：公開 9 首全列（歌名／時長／日期／分類／連結）＋私人 10 首數量占位 | 19（9＋10） |
| `skills-index.json` | 技能索引：name／title／purpose 一句／zone／origin | 63（custom 4＋system 59） |

## 數量核對

### 連結（來源 `all-links-master-saved-20261221.md` 第一部＋第二部）

- 老闆傳（去重）167、檔案引用（去重）8,046、重疊 86、聯集 8,127（167＋8,046－86）。
- 公開項 5,419 項，`merged_originals` 合計 7,943；私人占位原始連結 184 條。
- **7,943 ＋ 184 ＝ 8,127**，與聯集對上。
- 公開項比原始少，主因合併重複：來源檔有大量「同一 IG 貼文＋CSV 註記後綴」
  （如 `…/p/CODE/,常青入選,…`）與「（帳號頁」註記黏在 URL 上，清洗切掉註記後
  與乾淨版同址合併；追蹤參數移除後同址也合併。每項 `merged_originals` 記合併前條數。
- 公開項 source 分布：boss 67、reference 5,265、both 87
  （both＝老闆傳過且檔案也引用，或清洗合併後兩邊都有）。
- zone 粗分（依網域／路徑關鍵字，IG／Threads 預設 finance，因收藏以股市產業帳號為主）：
  finance 4,673、ai 391、library 242、create 109、music 4。粗分僅供分區擺放，不代表已查證分類。
- **未納入**：來源檔第三部（聊天逐列原始清單，含重複）與其後 2026-12-21 晚起的
  新增段落不在 8,127 內，本批排除；尾段去重後有 27 個不在聯集內的新連結，
  要納入需先更新主保存檔總覽再重跑。

### 歌曲（來源 `我的創作歌曲總目錄.md`）

- 已生成 19 首＝公開 9（學習網站 2＋女生情緒／助眠 1＋QuantDesk 四季節日 6）
  ＋私人未公開 10（個人日記／訴苦類）。
- 私人 10 首只留 `{index, visibility:"private", placeholder:true}`，
  **不放歌名、日期、連結**；來源檔裡私人歌的 muse.ai 直接播放連結也不進本檔。
- 來源檔「待補」6 首尚未生成，不計入 19。

### 技能（來源 `~/workspace/custom-skills/`＋`/opt/muse/skills/`）

- custom 4＋system 59＝63，每個目錄一份 `skill.yaml`，取 name／title／description 第一句。
- zone 粗分：library 34、ai 12、create 10、music 4、finance 3（生活服務類歸 library）。
- 只取公開描述；skill.yaml 內的 evidence handles 等內部 metadata 不進本檔。

## 脫敏規則

1. **追蹤／簽章參數全移除**：query 只保留白名單
   （`v, tab, room, page, id, lang, date, startDate, endDate, marketCode, commodity_id,
   selectType, channel, queryDate`），其餘一律丟棄，含 `fbclid`、`utm_*`、`lqvp`、
   `cnvx`、`dmpr`、`evlk`、`bqrl`、`hvrq`、`si`、`pvs` 與 IG CDN 的
   `ig_cache_key`／`oh`／`oe`／`_nc_*` 等。fragment 與 URL 內 userinfo 也移除。
2. **私人連結只留網域＋數量占位**，原連結不出現：
   `app.notion.com` 10、`claude.ai` 9（artifact／對話）、`chatgpt.com` 47（對話）、
   `*.chatgpt.site` 4（個人站，網域含帳號名故通配）、`muse.ai` 4（files）、
   `suno.com` 25（含未公開歌曲連結，公開歌改由 music 檔列）、
   `scontent.cdninstagram.com` 72（簽章 CDN）、`drive.google.com` 1、
   `share.google` 1（短連結目的地不明）、`github.com (private repo)` 11
   （私人 repo 的 PR／Actions 連結；公開 repo ai-studio 等保留）。
   合計 184 條，每個占位另記 boss／reference／both 來源分布。
3. **註記黏連清洗**：URL 後黏的 CSV 欄位、中文註記、字面 `\n` 切除；
   `l.instagram.com` 跳轉包裝拆回目標站再清洗。
4. **私人歌曲**：見上，只留數量占位。
5. 保留的公開連結仍可能失效或需登入才能看（IG／Threads 貼文等）；
   本檔只保證脫敏與數量對帳，不保證連結可達、內容已查證。

## 驗證（2026-12-22 實跑）

- 三個 JSON 均可解析（`json.tool` 通過）。
- 連結對帳 7,943＋184＝8,127；歌曲 9＋10＝19；技能 4＋59＝63。
- 掃描輸出檔：無 `fbclid`／`lqvp`／`cnvx`／`utm_`／`ig_cache_key`，
  無私人 repo 名，無 notion／claude.ai／chatgpt.com／muse.ai／suno 的原始連結
  （`learn.chatgpt.com` 公開文件頁 1 條保留），無私人歌曲歌名。
