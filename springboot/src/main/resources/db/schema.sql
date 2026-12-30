-- Ukkei 建表脚本（MySQL）。dev 启动自动执行，uat/prd 手动执行。

CREATE TABLE IF NOT EXISTS users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(190) NOT NULL UNIQUE,
    phone         VARCHAR(20) UNIQUE,
    username      VARCHAR(50) UNIQUE,
    password_hash VARCHAR(100),
    display_name  VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    created_at    DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS email_codes (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    email       VARCHAR(190) NOT NULL,
    code_hash   VARCHAR(100) NOT NULL,
    attempts    INT NOT NULL DEFAULT 0,
    expires_at  DATETIME NOT NULL,
    consumed_at DATETIME,
    created_at  DATETIME NOT NULL,
    KEY idx_email_code (email, created_at)
);

CREATE TABLE IF NOT EXISTS profiles (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT NOT NULL UNIQUE,
    headline       VARCHAR(200),
    bio            VARCHAR(1000),
    city           VARCHAR(100),
    skills_json    TEXT,
    interests_json TEXT,
    projects_json  TEXT,
    github_url     VARCHAR(500),
    website_url    VARCHAR(500),
    cover_hue      INT NOT NULL DEFAULT 18,
    open_to_work   TINYINT(1) NOT NULL DEFAULT 0,
    updated_at     DATETIME
);

CREATE TABLE IF NOT EXISTS follows (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    follower_id BIGINT NOT NULL,
    followee_id BIGINT NOT NULL,
    created_at  DATETIME NOT NULL,
    UNIQUE KEY uk_follow (follower_id, followee_id),
    KEY idx_follow_follower (follower_id),
    KEY idx_follow_followee (followee_id)
);

CREATE TABLE IF NOT EXISTS moments (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    circle_id   BIGINT,
    title       VARCHAR(200) NOT NULL,
    content     TEXT NOT NULL,
    summary     VARCHAR(500),
    mood        VARCHAR(50),
    place       VARCHAR(100),
    people_json TEXT,
    tags_json   TEXT,
    visibility  VARCHAR(20) NOT NULL,
    occurred_at DATETIME NOT NULL,
    created_at  DATETIME NOT NULL,
    KEY idx_moment_user (user_id, occurred_at),
    KEY idx_moment_circle (circle_id, visibility, occurred_at)
);

CREATE TABLE IF NOT EXISTS families (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    owner_user_id BIGINT NOT NULL,
    created_at    DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS family_members (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id    BIGINT NOT NULL,
    user_id      BIGINT,
    display_name VARCHAR(100) NOT NULL,
    relation     VARCHAR(50),
    role         VARCHAR(20) NOT NULL,
    created_at   DATETIME NOT NULL,
    KEY idx_fm_family (family_id),
    KEY idx_fm_user (user_id)
);

CREATE TABLE IF NOT EXISTS reminders (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id   BIGINT NOT NULL,
    member_id   BIGINT NOT NULL,
    title       VARCHAR(200) NOT NULL,
    remind_at   DATETIME NOT NULL,
    repeat_rule VARCHAR(100),
    status      VARCHAR(20) NOT NULL,
    created_at  DATETIME NOT NULL,
    KEY idx_rem_family (family_id)
);

CREATE TABLE IF NOT EXISTS alerts (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id    BIGINT NOT NULL,
    type         VARCHAR(20) NOT NULL,
    summary      VARCHAR(500) NOT NULL,
    risk_level   VARCHAR(20),
    payload_json TEXT,
    read_at      DATETIME,
    created_at   DATETIME NOT NULL,
    KEY idx_alert_family (family_id)
);

CREATE TABLE IF NOT EXISTS memberships (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id  BIGINT NOT NULL UNIQUE,
    plan       VARCHAR(20) NOT NULL,
    status     VARCHAR(20) NOT NULL,
    expires_at DATETIME
);

CREATE TABLE IF NOT EXISTS idempotency_keys (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_value  VARCHAR(190) NOT NULL UNIQUE,
    result_id  BIGINT,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS conversations (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_a          BIGINT NOT NULL,
    user_b          BIGINT NOT NULL,
    last_message_at DATETIME,
    created_at      DATETIME NOT NULL,
    UNIQUE KEY uk_conversation_pair (user_a, user_b),
    KEY idx_conv_a (user_a, last_message_at),
    KEY idx_conv_b (user_b, last_message_at)
);

CREATE TABLE IF NOT EXISTS messages (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    conversation_id BIGINT NOT NULL,
    sender_id       BIGINT NOT NULL,
    content         VARCHAR(2000) NOT NULL,
    read_at         DATETIME,
    created_at      DATETIME NOT NULL,
    KEY idx_msg_conv (conversation_id, created_at)
);

CREATE TABLE IF NOT EXISTS blocks (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    blocker_id BIGINT NOT NULL,
    blocked_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uk_block (blocker_id, blocked_id),
    KEY idx_block_blocked (blocked_id)
);

CREATE TABLE IF NOT EXISTS reports (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id    BIGINT NOT NULL,
    target_user_id BIGINT NOT NULL,
    target_type    VARCHAR(20) NOT NULL DEFAULT 'USER',
    target_id      BIGINT,
    reason         VARCHAR(500) NOT NULL,
    created_at     DATETIME NOT NULL,
    KEY idx_report_target (target_user_id, created_at)
);

CREATE TABLE IF NOT EXISTS moment_likes (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    moment_id  BIGINT NOT NULL,
    user_id    BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uk_moment_like (moment_id, user_id),
    KEY idx_like_user (user_id)
);

CREATE TABLE IF NOT EXISTS moment_comments (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    moment_id  BIGINT NOT NULL,
    user_id    BIGINT NOT NULL,
    content    VARCHAR(1000) NOT NULL,
    created_at DATETIME NOT NULL,
    KEY idx_comment_moment (moment_id, created_at)
);

CREATE TABLE IF NOT EXISTS notifications (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    type       VARCHAR(30) NOT NULL,
    actor_id   BIGINT,
    ref_id     BIGINT,
    content    VARCHAR(500) NOT NULL,
    read_at    DATETIME,
    created_at DATETIME NOT NULL,
    KEY idx_notif_user (user_id, read_at, created_at)
);

-- 世界广场（Soul 式公开信息流，暂不支持发图）
CREATE TABLE IF NOT EXISTS world_posts (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id       BIGINT NOT NULL,
    content       VARCHAR(2000) NOT NULL,
    topic         VARCHAR(50),
    mood          VARCHAR(50),
    city          VARCHAR(100),
    anonymous     TINYINT(1) NOT NULL DEFAULT 0,
    like_count    INT NOT NULL DEFAULT 0,
    comment_count INT NOT NULL DEFAULT 0,
    status        VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    created_at    DATETIME NOT NULL,
    KEY idx_world_created (created_at),
    KEY idx_world_topic (topic, created_at),
    KEY idx_world_status (status, created_at)
);

CREATE TABLE IF NOT EXISTS world_post_likes (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id    BIGINT NOT NULL,
    user_id    BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uk_world_like (post_id, user_id),
    KEY idx_world_like_user (user_id)
);

CREATE TABLE IF NOT EXISTS world_post_comments (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id    BIGINT NOT NULL,
    user_id    BIGINT NOT NULL,
    content    VARCHAR(1000) NOT NULL,
    created_at DATETIME NOT NULL,
    KEY idx_world_comment_post (post_id, created_at)
);

CREATE TABLE IF NOT EXISTS life_chat_messages (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  role VARCHAR(16) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_life_chat_user_time (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
