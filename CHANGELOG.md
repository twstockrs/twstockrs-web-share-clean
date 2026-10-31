# Changelog

## webmcp-20261031 — 2026-10-31

### 繁體中文

- 保留兩個既有 WebMCP 工具名稱，修正將所有工作台狀態稱為 mock／無真實行情的過時說明，明確區分 `source`、`test` 與 DEMO。`source` 表示匯入來源價格，不是來源品質保證。
- `add_demo_stocks` 接受股票代號或目前目錄的穩定 ID，支援混用與別名去重。讀取結果中的穩定 ID 可直接交回新增工具；`added` 一律回傳實際加入的穩定 ID。
- 新增輸入格式及工作台狀態的結構化錯誤；未知、不可選、跨市場、重複或超容量項目回報逐筆拒絕原因。保留原方案容量、分析條件與 Stock Move 限制。
- 抽出可測試的工具建立函式，加入 17 項使用合成識別的回歸案例。
- 修正公開樣本說明造成交付打包失敗的問題：`samples/README.md` 保留在原始碼與開發建置，交付包只排除這份說明，維持既有管理器可接受的檔案規則；另加 1 項打包回歸測試。
- 更新中英 README 與升級說明。不改 RS 公式、資料庫結構、套件鎖定版本或既有登入／授權規則。既有主機更新器本身仍會複製資料代次、調整修訂並要求重新登入。
- 僅發布程式與對外文件；不含真實行情、帳號、資料庫、備份或私人紀錄。沒有加入 GitHub Actions、Pages 或部署設定。

### English

- Keep both legacy WebMCP tool names and correct outdated mock-only descriptions. Distinguish imported `source`, synthetic `test`, and DEMO data; `source` is not a data-quality guarantee.
- Accept stock codes and current-catalog stable IDs, including mixed aliases and deduplication. Stable IDs returned by the read tool can be passed to the add tool, whose `added` field contains committed stable IDs.
- Return structured input/workspace errors and per-item rejection reasons while retaining plan capacity, analysis restrictions, Stock Move, and same-market rules.
- Extract the tool factory and add 17 regression cases using synthetic identities.
- Fix delivery packaging when sample notes are present: keep `samples/README.md` in source/development builds and omit only that note from releases, preserving existing manager file-policy compatibility. Add one packaging regression test.
- Update the bilingual README and upgrade guide. RS formulas, database schemas, locked dependencies, and authentication/authorization rules are unchanged. The existing host updater still copies data generations, advances revisions, and requires a new login.
- Publish only code and public documentation, with no real market data, accounts, databases, backups, or private records. No GitHub Actions, Pages, or deployment configuration is added.

## 更新前基準 / Previous baseline

[`pre-webmcp-20261031`](https://github.com/twstockrs/twstockrs-web-share-clean/tree/pre-webmcp-20261031) 指向既有 `main` 提交 [`963cfec10bd954c9e65fdeebeb4f793b3a8c184f`](https://github.com/twstockrs/twstockrs-web-share-clean/commit/963cfec10bd954c9e65fdeebeb4f793b3a8c184f)。既有程式、文件與提交歷史完整保留；這份變更紀錄從本次更新開始，未補寫更早版本未核實的內容。

The previous tag points to the existing `main` commit linked above. Existing source, documentation, and commit history remain available. This changelog starts with this update rather than reconstructing unverified earlier release notes.
