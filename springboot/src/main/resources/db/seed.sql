-- 种子数据（dev 自动执行，INSERT IGNORE 幂等）：页面展示的示例内容全部来自 DB
INSERT IGNORE INTO users (id, email, username, display_name, role, created_at) VALUES
  (9001, 'ching@ukkei.seed', 'ching', '阿晴', 'CHILD', NOW()),
  (9002, 'xiaoman@ukkei.seed', 'xiaoman', '小满', 'CHILD', NOW()),
  (9003, 'ken@ukkei.seed', 'ken', '阿Ken', 'CHILD', NOW());
INSERT IGNORE INTO profiles (user_id, headline, bio, city, skills_json, interests_json, projects_json, cover_hue, open_to_work, updated_at) VALUES
  (9001, '在香港慢慢生活', '喜欢海边、咖啡和胶片。', '西贡', '[]', '["海边","咖啡","胶片"]', '[]', 18, 0, NOW()),
  (9002, '探店雷达', '目标是吃遍旺角小巷。', '旺角', '[]', '["美食","探店"]', '[]', 340, 0, NOW()),
  (9003, '夜跑爱好者', '记录每一次维港的风。', '尖沙咀', '[]', '["跑步","夜景"]', '[]', 265, 0, NOW());
INSERT IGNORE INTO world_posts (id, user_id, content, topic, mood, city, anonymous, like_count, comment_count, status, created_at) VALUES
  (9001, 9001, '凌晨四点的维港居然有人在跑步，城市醒得比我早。', '夜晚', '平静', '尖沙咀', 0, 42, 6, 'NORMAL', NOW() - INTERVAL 2 HOUR),
  (9002, 9003, '有些话只能说给陌生人听：我好像慢慢不怕一个人吃饭了。', '心事', '释然', '香港', 1, 128, 23, 'NORMAL', NOW() - INTERVAL 5 HOUR),
  (9003, 9002, '旺角巷子里藏着一家只开晚上的糖水铺，杨枝甘露绝了。', '美食', '满足', '旺角', 0, 86, 11, 'NORMAL', NOW() - INTERVAL 1 DAY);
INSERT IGNORE INTO moments (id, user_id, title, content, summary, mood, place, people_json, tags_json, visibility, occurred_at, created_at) VALUES
  (9001, 9001, '西贡的海风', '今天去了西贡，海鲜好正，海风吹到不想走。', '西贡海鲜和海风', '开心', '西贡', '[]', '["美食","出行"]', 'PUBLIC', NOW(), NOW()),
  (9002, 9002, '训练后的一碗面', '练完腿去吃了一碗牛腩面，蛋白质应该够了。', '训练后牛腩面', '满足', '旺角', '[]', '["运动","美食"]', 'PUBLIC', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY),
  (9003, 9003, '维港夜跑', '沿着海边跑了五公里，城市灯光倒映在水里。', '维港夜跑五公里', '平静', '尖沙咀', '[]', '["运动","夜晚"]', 'PUBLIC', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY);
UPDATE users SET role = 'CHILD' WHERE id IN (9001, 9002, 9003) AND role = 'USER';
