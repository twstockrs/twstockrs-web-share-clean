# 升級說明 / Upgrade guide

本次版本標籤：`webmcp-20261031`。更新前：`pre-webmcp-20261031`。兩者都可在 GitHub 標籤或提交歷史查看、下載；`main` 代表最新程式，不會自動更新別人的本機副本。本指南不會啟用 Pages、公開網站或部署服務。

## 升級前

1. 核對目前使用的是開發原始碼還是獨立主機交付包，記下版本及私人資料位置。
2. 保留可用舊程式及完整私人備份。瀏覽器個人備份不能代替完整後端備份；備份及實際資料不得放進 Git、程式包或公開目錄。
3. 在獨立程式目錄取得新版，使用 README 要求的 Node.js 與固定 `package-lock.json`。不要把一個開發副本的 `.local-data/` 指向另一個運行中的主機。

## 原始碼使用者

若既有 checkout 沒有自己的修改，可在該程式目錄執行：

```sh
git fetch origin --tags
git switch main
git pull --ff-only origin main
npm ci
npm run check
npm test
npm run build
npm run build:server
```

有本機修改時先自行保存及合併；若 `--ff-only` 拒絕，先查看分歧，不用強制覆寫。此步只更新程式；不會從 GitHub 帶入行情、帳號或其他主機的資料。依 README 使用 `npm run dev`，或以自己的流程啟動已建置版本。重新啟動後重新整理瀏覽器頁面，才能載入新的前端與 WebMCP 工具。

## 既有獨立主機

先在新版程式目錄執行完整交付驗證，輸出使用全新的檔名：

```sh
npm run verify:release -- --out delivery/TWStockRS-webmcp-20261031.twrsrelease --id webmcp-20261031
node delivery/TWStockRS-webmcp-20261031.preflight.mjs --release delivery/TWStockRS-webmcp-20261031.twrsrelease
```

核對完整備份、交付檢查及主機狀態後，使用自己已驗證的主機管理器與實際主機路徑執行既有更新流程（以下大寫名稱是需替換的路徑）：

```sh
node CURRENT_MANAGER.host.mjs status --root EXISTING_HOST_DIR
node CURRENT_MANAGER.host.mjs update --root EXISTING_HOST_DIR --release delivery/TWStockRS-webmcp-20261031.twrsrelease
node CURRENT_MANAGER.host.mjs status --root EXISTING_HOST_DIR
```

`update` 由正在運行的主機管理器受理；主機停止時應先依原有流程啟動管理器，再更新。不要以 `init` 覆蓋既有主機，也不要手動拼接／覆蓋資料庫或 `state.json`。本次 WebMCP 修正沒有新增資料庫遷移；**既有更新機制仍會複製資料代次、推進主機與資料修訂，並讓舊登入失效，使用者須重新登入**。需要保持資料檔及登入完全不變時，先保留新版程式，暫不執行主機 `update`。

更新後核對狀態所列版本，重新登入，檢查清單、檢視、匯入行情與分析，並使用下方工具契約確認新增行為。保留上一版本及完整備份。內建 `rollback` 只回到保留的上一代程式／資料，不會合併更新後的新資料；回復前另存需要保留的新增操作，再使用原管理器的 `rollback --root EXISTING_HOST_DIR`。舊版標籤僅保存程式，不能代替資料備份。

## WebMCP 相容性與驗證

工具僅在瀏覽器提供 `document.modelContext.registerTool` 時註冊；一般瀏覽器介面不依賴它。舊名稱中的 `demo` 是相容名稱，不代表目前一定使用 DEMO。

| 工具或欄位 | 契約 |
| --- | --- |
| `read_twstockrs_demo_state` | 空物件輸入；只讀目前分析狀態與清單。`currentList` 為穩定 ID；`runtime.catalog[].id` 為穩定 ID，`.code` 為股票代號。 |
| 資料種類 | `runtime.dataset_kind=source` 表示匯入來源價格，`test` 表示合成測試；無 `runtime` 為 DEMO。這個標記不保證來源品質。 |
| `add_demo_stocks` | 輸入 `{ids:[...]}`；1–100 筆非空字串，每筆最多 128 字元，可混用目前市場的代號與穩定 ID，不接受其他欄位。 |
| 成功或逐項拒絕 | `{added:[穩定ID],count:目前清單總數,rejected:[原因]}`。未知、模糊、不可選、重複、跨市場及超容量項目不會強制加入。 |
| 整批錯誤 | 回傳同一結果結構及 `error:{code,message}`；`INVALID_INPUT`、`NOT_READY`、`STOCK_MODE_REQUIRED` 或 `ANALYSIS_RESTRICTED`。失敗時不改清單。 |
| 原有權限 | Stock Move、目前市場、可選股票／ETF、Anonymous 5／Free 20／Pro 100 及既有分析限制。 |

例如 `add_demo_stocks({ids:["2330"]})` 只在目前市場確實有該可選股票時成立；也可用讀取結果的目錄 ID，不能沿用另一個市場或過期目錄的識別。無效項目請查看 `rejected`；整批錯誤先處理 `error.code`，不要把拒絕當成成功。

驗證可使用合成資料：代號與 ID 混用、同標的去重、錯誤輸入、Stock／Sector 模式、跨市場拒絕與三方案容量。測試帳號、清單、合成資料庫及下載檔用完自行移除，不要刪除正式行情或帳號。本庫保留可重跑的 `tests/webmcp.test.mjs`，不收錄實際測試主機或私人驗收紀錄。

---

## English

The update is tagged `webmcp-20261031`; the preceding code is tagged `pre-webmcp-20261031`. Both remain downloadable through GitHub tags and commit history. Updating `main` does not upgrade other people's local copies or publish a website. Pages and deployment are not enabled by these instructions.

Before upgrading, identify whether you use a source checkout or a standalone host. Record the version and private data location. Keep the working old program and a complete private backend backup outside Git and delivery packages. A browser backup is not a full backend backup.

For an unmodified source checkout, run the fetch, fast-forward pull, locked install, checks and builds shown above. Preserve and merge local edits first; inspect divergence instead of forcing an update. Restart using the README's development instructions or your own build workflow, then reload the browser. Do not share a running host's data directory with a development checkout. No market data or accounts are downloaded from this repository.

For a standalone host, run `verify:release` and preflight using a new output filename, then use the existing, verified manager's `status`, `update --root EXISTING_HOST_DIR --release NEW_RELEASE`, and `status` commands. `update` is handled by a running host manager; follow your existing startup procedure if it is stopped. Do not initialize over an existing host or manually replace its databases/state. This fix adds no schema migration, but the existing updater copies a data generation, advances revisions, and invalidates old logins. Sign in again. If the data files and logins must remain untouched, keep the new program without applying a host update.

After updating, verify the active version, login, lists, saved views, imported data, analysis and tool behavior. Keep the previous release and backup. Built-in rollback returns to the retained previous program/data generation and does not merge changes made after upgrading. Preserve any newer work separately before rolling back. A source tag does not replace a data backup.

The legacy tools register only when the browser supports `document.modelContext.registerTool`. The read tool returns current state: `currentList` and `runtime.catalog[].id` use stable IDs, while `.code` is a stock code. `source` means imported prices, `test` synthetic prices, and no runtime means DEMO; none is a data-quality guarantee.

The add tool takes `{ids:[...]}` with 1–100 nonempty strings, at most 128 characters each, and no extra fields. Mix current-market stock codes and stable IDs as needed. Results contain `added` stable IDs, total `count`, and per-item `rejected` reasons. Batch failures additionally return `error:{code,message}` with `INVALID_INPUT`, `NOT_READY`, `STOCK_MODE_REQUIRED`, or `ANALYSIS_RESTRICTED`, without changing the list. Existing same-market, selectable-stock/ETF, analysis and Anonymous 5 / Free 20 / Pro 100 rules still apply.

Use synthetic data to check mixed IDs, deduplication, invalid input, modes, market restrictions and capacities. Remove disposable test accounts, lists, databases and downloads afterwards while preserving production data. The regression test is included; actual test-host data and private acceptance reports are not.
