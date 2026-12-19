# 吳俊民命理格局研究

繁體中文八字排盤與《命理新論》格局判定網站。

## 功能

- 出生資料自動排盤、命造代碼匯入、直接輸入四柱
- 依 JPL DE421 節氣與指定地方平時口徑排盤
- 日干旺衰與六階段格局判定
- 42 種格局百科與書目說明

## 開發

```bash
npm install
npm test
npm run dev
npm run build
```

排盤口徑、格局規則與核實狀態見網站「書目說明」頁。未核實條目一律標示來源待核，不杜撰頁碼。

## GitHub Pages

本站為純前端靜態網站，建置後把 `dist/` 內容放到儲存庫的 GitHub Pages 即可。Vite `base` 使用相對路徑 `./`，可部署在 `https://regulusab.github.io/wu-junmin-geju/`。

`dist/.nojekyll` 用來避免 GitHub Pages 的 Jekyll 處理。頁面會載入網站根目錄的 `/nav/nav.js` 作為共用導覽列；該檔不存在時，本站仍可獨立使用。
