# 数据库表说明

数据库名：`ukkei`（dev / uat / prd 同名，靠机器和账号区分）
建表脚本：`springboot/src/main/resources/db/schema.sql`
共 22 张表，按业务分组如下。

## 账号与主页

| 表 | 作用 |
|---|---|
| `users` | 账号本体：邮箱、手机号、用户名、密码哈希、显示名、角色 |
| `email_codes` | 邮箱验证码：只存哈希，记过期时间、尝试次数、用过没有，防重放 |
| `profiles` | 个人主页：简介、城市、技能、兴趣、项目、封面色、是否 Open to work |
| `follows` | 关注关系：谁关注了谁，唯一索引防重复关注 |

## 生活记录与圈子

| 表 | 作用 |
|---|---|
| `moments` | 生活记录：标题、内容、AI 摘要、心情、地点、人物、标签、可见范围（私密/圈子/公开） |
| `life_chat_messages` | 和 AI 的聊天记录：给 AI 做上下文，刷新页面恢复对话 |
| `families` | 小圈子本体（沿用早期家庭表名）：圈子名、创建者 |
| `family_members` | 圈子成员：谁在哪个圈子、称呼、角色 |
| `reminders` | 提醒：给谁、提醒什么、什么时候、是否重复 |
| `alerts` | 安全提醒：诈骗风险等告警，记已读时间 |
| `memberships` | 圈子会员状态：套餐、是否有效、到期时间（支付预留） |

## 社交

| 表 | 作用 |
|---|---|
| `conversations` | 私聊会话：一对用户一条，记最后消息时间 |
| `messages` | 私聊消息内容，记已读时间算未读数 |
| `blocks` | 拉黑关系：拉黑后双方不能关注、私聊，互相看不见 |
| `reports` | 举报记录：举报用户或世界帖子，记原因 |
| `moment_likes` | 记录点赞：谁赞了哪条记录，唯一索引防重复赞 |
| `moment_comments` | 记录评论 |
| `notifications` | 通知：关注、点赞、评论、私信都往这里写，记已读 |

## 世界广场

| 表 | 作用 |
|---|---|
| `world_posts` | 世界帖子：内容、话题、心情、城市、是否匿名、点赞/评论计数、状态 |
| `world_post_likes` | 世界帖子点赞，唯一索引防重复赞 |
| `world_post_comments` | 世界帖子评论 |

## 工程

| 表 | 作用 |
|---|---|
| `idempotency_keys` | 幂等键：同一操作只执行一次，靠唯一索引防并发重复 |

## 备注

- 已有库升级：`reports` 后加了 `target_type`、`target_id` 两列，旧库需手动 ALTER 一次。
- 计数类字段（点赞数等）在帖子表冗余存储，点赞时原子增减，热门排序直接用。
- JSON 字段（`people_json`、`tags_json`、`skills_json` 等）存数组字符串，Java 侧序列化。

种子数据：`db/seed.sql`（dev 自动执行，INSERT IGNORE 幂等），示例用户/世界帖子/公开记录都在 DB，页面不写死假数据。
