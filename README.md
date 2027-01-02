# 趕路拍檔 · Rush Buddy

> 「唔係叫醒你嘅鬧鐘，係陪你趕到嘅拍檔。」

Live URL: https://rush-buddy-app.cloud.run

## 功能簡介
- **問答式聽日計劃設定**：目的地、到達時間、賴床預留、重要程度、準備步驟與多程混合交通路線
- **常用計劃管理**：一撳切換、儲存、另存新計劃、改名、刪除
- **準備模式（全自動重排 + 每項倒數）**：出門死線倒數、每項準備步驟倒數、上一步復原、忘記撳完成補填（小時／分鐘前下拉選單）、臨時加項目即刻計時、拖拉排序
- **趕路模式（GPS 自動感應）**：混合多程交通逐程倒數、From / To 地點搜尋（Google Places）與 GPS 自動開始／結束行程、主路線/後備路線 B 計劃自動切換、返回上一程、補填到達時間
- **雲端同步與備份還原**：Google 登入 + Cloud Firestore 跨裝置／Safari ↔ iPhone 主畫面即時同步、JSON 備份匯出與匯入
- **遲到記錄 + 串嘴模式 2.0 + 月度時間黑洞報告**

## 檔案結構
- `index.html` — 主介面結構（PWA）
- `style.css` — OLED Dark Mode (Time Amber + Night Indigo) 設計系統
- `app.js` — 計算引擎、自動重排、趕路模式、GPS 地理圍欄、雲端同步與報告
- `src/firebase-client.js` / `firebase-client.js` — Firebase Auth（Google 登入）與 Cloud Firestore 同步模組
- `server.js` — Node.js 靜態伺服器與 Google Maps Places / Geocoding API Proxy
- `firestore.rules` / `firebase-blueprint.json` — Firestore 安全規則與資料結構藍圖
- `manifest.json` — PWA 設定
- `docs/product_spec.md` — 完整產品規格書
