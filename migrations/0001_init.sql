
不是，我的意思是sql那個是不是應該只有一個才對
啊！我明白你的意思了。你是在問 GitHub 裡的 SQL 檔案是不是應該只有一個，而不是兩個：

0001_init.sql

0002_add_trash.sql

答案是：不一定只能有一個。

這兩個檔案可能分別代表兩次資料庫遷移（Migration）：

0001_init.sql：建立最初的資料庫結構。

0002_add_trash.sql：後來新增垃圾桶功能所需要的資料庫修改。

如果兩個檔案各自有不同用途，就應該保留兩個。

真正需要確認的是：這兩個 SQL 是否有重複建立資料表，或其中一個其實不該存在。

你把 GitHub 裡這兩個 SQL 檔案的內容貼給我，我幫你比對。

我會直接告訴你：

哪個應該保留。

哪個可以刪除。

是否應該合併成單一 SQL。

怎麼修改才不會讓 Cloudflare D1 部署出錯。

先不要刪任何檔案，以免資料庫遷移順序被破壞。

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('blogger', 'super_topic')),
  target TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  discovered_count INTEGER NOT NULL DEFAULT 0,
  saved_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  author_name TEXT,
  title TEXT,
  body TEXT,
  published_at TEXT,
  ip_location TEXT,
  source_url TEXT,
  media_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_posts_job_date ON posts(job_id, published_at);
