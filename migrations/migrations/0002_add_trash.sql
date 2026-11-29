-- 新增回收區標記欄位；既有文章與任務不會被刪除。
ALTER TABLE posts ADD COLUMN deleted_at TEXT;
CREATE INDEX IF NOT EXISTS idx_posts_job_deleted_date ON posts(job_id, deleted_at, published_at);
