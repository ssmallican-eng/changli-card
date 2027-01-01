# 倡利企業 LINE 電子名片

- 網站：https://ssmallican-eng.github.io/changli-card/
- LINE 分享入口：https://liff.line.me/2013515185-GmJlepyL?share=1
- LINE Developers：提供者「倡利企業有限公司」→ LINE Login 頻道「倡利電子名片」（2013515185）→ LIFF。
  Size 是 Full，Scope 只有 `openid`，Endpoint URL 是上面的網站網址。分享功能要在 LIFF 分頁啟用 shareTargetPicker。
- 頻道是 Developing 時，只有頻道的管理員和測試者能用分享。切成 Published 之後所有人都能用，但不能改回來。
- 放在 GitHub Pages：`ssmallican-eng/changli-card` 的 `main` 分支根目錄。沒有建置步驟，檔案更新後會自動重新發布。

## 檔案

| 檔案 | 用途 |
|---|---|
| `cards.js` | 唯一的資料來源：三張卡的文字、圖片、按鈕、LIFF ID、正式網址，以及產生 Flex Message 的程式 |
| `app.js` | 顯示網頁、LINE 登入與分享 |
| `index.html` | 版面與樣式 |
| `logo.png`、`jar.jpg`、`kimchi.jpg` | 圖片，取自倡利官網 |

## 怎麼更新

1. 改文字或按鈕：在 GitHub 打開 `cards.js`，按鉛筆圖示，改 `CARD_DATA`，再按 Commit changes。
2. 換圖片：用新檔名上傳，再改 `cards.js` 裡的檔名。LINE 可能會快取舊圖，所以不要沿用同一個檔名。
3. 加個人照片：上傳正方形照片，把檔名填進第 1 張卡的 `photo`。
4. 等一兩分鐘，打開網站確認。

已經傳出去的 LINE 卡片不會跟著更新，要重新分享。

## 規則

- 圖片用 JPG 或 PNG，寬高不超過 1024px。
- Flex 按鈕只用 `http`、`https`、`line`、`tel`。Email 在 LINE 卡片只顯示文字，網頁版才可以點（`webUri`）。
- 這個專案是公開的。Channel Secret、密碼、金鑰都不可以放進來。LIFF ID 可以公開。
- LIFF 的 Endpoint URL 要和 `cards.js` 的 `siteUrl` 完全相同。改專案名稱或網址前，要先處理 Endpoint URL。
- 文案依照倡利官網：PET 耐溫約 40°C，不寫可以熱充填；不寫「摔不破」；不提供瓶身印刷或貼標。
