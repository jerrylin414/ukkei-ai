-- 已有本地库执行一次；全新部署不用，schema.sql 已包含
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50);
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uk_users_phone ON users (phone);
CREATE UNIQUE INDEX IF NOT EXISTS uk_users_username ON users (username);
