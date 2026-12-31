-- 屋企人业务下线迁移（已有库手动执行一次）
ALTER TABLE users DROP COLUMN role;
DROP TABLE IF EXISTS alerts;
UPDATE family_members SET role = 'OWNER' WHERE role = 'CHILD';
UPDATE family_members SET role = 'MEMBER' WHERE role IN ('PARENT', 'ADMIN');
