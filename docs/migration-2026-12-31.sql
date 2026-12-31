-- 屋企人业务下线迁移（已有库手动执行一次）
ALTER TABLE users DROP COLUMN role;
DROP TABLE IF EXISTS alerts;
UPDATE family_members SET role = 'OWNER' WHERE role = 'CHILD';
UPDATE family_members SET role = 'MEMBER' WHERE role IN ('PARENT', 'ADMIN');
RENAME TABLE families TO circles;
RENAME TABLE family_members TO circle_members;
ALTER TABLE circle_members CHANGE family_id circle_id BIGINT NOT NULL;
ALTER TABLE reminders CHANGE family_id circle_id BIGINT NOT NULL;
ALTER TABLE memberships CHANGE family_id circle_id BIGINT NOT NULL;
ALTER TABLE moment_comments ADD COLUMN parent_id BIGINT;
ALTER TABLE world_post_comments ADD COLUMN parent_id BIGINT;
ALTER TABLE profiles ADD COLUMN show_activity TINYINT(1) NOT NULL DEFAULT 1;
