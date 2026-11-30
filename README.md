# 美食轉盤

先用轉盤決定今天吃哪一類，再列出西子灣隧道（臨海二路端）5 公里內的餐廳，依直線距離由近到遠排序。
純靜態網站：HTML＋CSS＋JavaScript，不用框架、不用後端、不需要建置。

## 本機開啟

直接雙擊 `index.html` 就能開（已用 Chrome 以 `file://` 測過）。
若你的瀏覽器擋住，可以改用簡易伺服器：

```bash
python3 -m http.server 8000
# 開 http://localhost:8000/
```

## 餐廳資料

資料放在 `data/restaurants.js`，欄位說明寫在檔案開頭的註解。
`typeIds` 要對到 `data/default-types.js` 的類型 id（`ramen`、`donburi`、`udon`、`sushi`、`steak`、`pasta`、`burger`、`bibimbap`、`luwei`、`hotpot`、`pizza`、`mexican`、`poke`）。
超過 5 公里的店會自動略過；`placeId` 留空時，連結會改用店名搜尋。

## 檔案結構

```text
index.html          單頁，轉盤／列表用 hash 切換（#/、#/list/<類型 id>）
css/base.css        色票變數、字型、版面
css/components.css  按鈕、轉盤、卡片、對話框
js/config.js        起點座標、半徑、類型數量上下限、localStorage 鍵名
js/geo.js           Haversine 距離、距離與價格格式、Google 地圖連結
js/types.js         類型新增／刪除／恢復預設與 localStorage 讀寫
js/listing.js       篩選 5 公里內、排序、卡片 HTML
js/wheel.js         轉盤逐像素繪製、停點計算 plan()
js/main.js          啟動、結果視窗、列表、隨機再抽、路由
data/               預設類型與餐廳資料
fonts/              俐方體 11 號 Cubic_11.woff2 與 OFL.txt（SIL OFL 1.1）
assets/             自繪像素圖（由 tools/make_assets.py 產生）
tools/              產生像素圖的腳本
```

改圖示：編輯 `tools/make_assets.py` 裡的字元格，再執行 `python3 tools/make_assets.py`（需要 Pillow）。

## 部署到 GitHub Pages

1. 把這個資料夾的內容（`index.html` 在 repo 根目錄）推到 `Raphael_NSYSU_AICLASS_2026`。
2. repo 的 Settings → Pages → Build and deployment，Source 選「Deploy from a branch」，分支 `main`、資料夾 `/ (root)`。
3. 幾分鐘後開 https://raphaelsu1433.github.io/Raphael_NSYSU_AICLASS_2026/

所有路徑都是相對路徑（`./css/…`），放在子路徑底下也能正常載入。更新資料後若瀏覽器吃到舊檔，按 Ctrl+F5（Mac：Cmd+Shift+R）。

## 授權

- 字型：俐方體 11 號（Cubic 11），SIL Open Font License 1.1，授權全文見 `fonts/OFL.txt`。
- 像素圖示：本專案自繪，未使用任何遊戲素材。
