# 微博備份工具：根目錄檔案配置修正版

適用於 GitHub repository 根目錄目前有以下檔案的情況：
- index.js
- 0001_init.sql
- README.md
- wrangler.toml

本修正版將 Worker 入口設定為 index.js，並將 D1 migrations_dir 設為 "."，讓 Wrangler 在專案根目錄尋找 SQL migration。

注意：
1. database_id 仍是佔位文字，必須先換成 Cloudflare D1 真正的資料庫 ID。
2. R2 bucket「weibo-archive-files」必須先在 Cloudflare 建立。
3. 這份修正版只調整檔案路徑設定，不會新增微博抓取功能。
4. 尚未建立 D1、R2 並填入真實資料庫 ID 前，請勿部署。
