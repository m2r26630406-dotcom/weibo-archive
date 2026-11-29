微博備份工具 v2｜更新說明

本 ZIP 配合現有 GitHub repository 根目錄使用。
保留既有 Cloudflare Worker：weibo-archive
保留既有 D1：weibo-archive-db
不使用 R2，不需要建立 R2 bucket。

ZIP 內檔案：
- index.js：新版 Worker 與手機版整理介面
- wrangler.toml：只綁定既有 D1
- 0002_add_trash.sql：新增回收區欄位
- README-更新步驟.txt：本說明

更新方式：
1. 在 GitHub main 分支根目錄，用 ZIP 內 index.js、wrangler.toml 替換同名檔案。
2. 把 0002_add_trash.sql 新增到根目錄。不要刪除原有 0001_init.sql、README.md。
3. 到 Cloudflare Dashboard → D1 → weibo-archive-db → SQL Console，貼上並執行 0002_add_trash.sql 的全部 SQL 一次。
   如果顯示 deleted_at 欄位已存在，代表可能已執行過；不要重複執行。
4. 等 Worker 部署完成，再開啟 Worker 網址。

已實作的文章管理：
- 關鍵字搜尋標題、正文、作者
- 資料庫分頁、上一頁／下一頁、輸入頁碼跳轉
- 每頁 20／50／100 篇
- 每個任務記住上次頁碼及每頁篇數（儲存在目前瀏覽器）
- 最新／最舊排序
- 批量移至回收區、回收區永久刪除

重要限制：
目前尚未連接微博抓取來源，因此不能自動抓取微博文章，也不能保證影片下載或原畫質。建立任務只是建立任務紀錄。文章列表只會顯示已存在 posts 資料表中的文章。
批量操作每次最多 100 篇。永久刪除前會再次確認，永久刪除後無法還原。
