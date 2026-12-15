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
