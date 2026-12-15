# xoman9/modules

由 [guoapp-modules](https://github.com/guoapp-modules) 移植的模組倉庫。保留 GPL-3.0 授權、上游作者及來源資訊。

## 模組索引

`https://raw.githubusercontent.com/xoman9/modules/main/index.json`

GitHub Actions 的首次匯入成功後，格式 1 索引將指向本倉庫的獨立版本標籤；每個標籤根目錄含有 `manifest.json`、`main.js` 及 `LICENSE`，與原版下載格式相容。匯入時逐檔核對上游 SHA-256。

- `modules/<id>/api-<api>/`：上游正式發布版本的完整原始檔案。
- `modules.json`：來源倉庫、版本、commit 與本機標籤對應。
- `upstream/`：上游索引、模板及共用 CI 原始碼快照。
- `scripts/import_upstream.py`：首次匯入工具；避免覆蓋既有模組。
- `.github/workflows/import-upstream.yml`：線上匯入工作流程。

本倉庫不是上游官方商店，未內含影片。使用各模組時應遵守相關服務條款及智慧財產權規定。本次為一次性匯入，不會自動覆蓋後續自行修改的程式碼。

原版 App 若固定使用上游索引，需要另外設定或修改 App 的索引地址。

## 第二個索引：TVBox 採集接口

`https://raw.githubusercontent.com/xoman9/modules/main/index2.json`

以固定版本的 [TvBox jav.json](https://github.com/shichuanenhui/TvBox/blob/244c9d86055f93ad73cd8590030932f0c5f79e0e/jav.json) 轉換為 GuoApp JavaScript 模組。Type 0 (XML)、Type 1 (JSON) 使用共通採集 API 轉接器；重複接口合併，Type 3 Java/JAR 未轉換。所有新模組依來源分類標記成人限制。外部解析服務未接入，僅支援直接媒體網址。

- `index2.json`：獨立格式 1 索引，原 `index.json` 不變。
- `modules2/`：生成的模組原始碼與授權。
- `index2-report.json`：完整輸入筆數、重複項、未支援項與模組對照。
- `scripts/convert_tvbox.py`：固定來源版本及 Git blob 雜湊的轉換工具。
- `scripts/test_tvbox_adapter.js`：離線 XML/JSON fixture 測試。

尚未對第三方服務進行連線或實機播放驗證。使用者需自行確認有權使用所選來源。
