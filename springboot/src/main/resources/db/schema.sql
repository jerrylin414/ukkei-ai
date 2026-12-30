-- 壳阶段 H2 建表（MODE=MySQL）。上 MySQL 时这份 DDL 基本可直接用。
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(190) NOT NULL UNIQUE,
    phone         VARCHAR(20) UNIQUE,
    username      VARCHAR(50) UNIQUE,
    password_hash VARCHAR(100),
    display_name  VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS families (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    owner_user_id BIGINT      NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE IF NOT EXISTS family_members (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id    BIGINT      NOT NULL,
    user_id      BIGINT,
    display_name VARCHAR(100) NOT NULL,
    relation     VARCHAR(50),
    role         VARCHAR(20) NOT NULL,
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fm_family ON family_members (family_id);
CREATE INDEX IF NOT EXISTS idx_fm_user ON family_members (user_id);

CREATE TABLE IF NOT EXISTS reminders (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id   BIGINT      NOT NULL,
    member_id   BIGINT      NOT NULL,
    title       VARCHAR(200) NOT NULL,
    remind_at   TIMESTAMP WITH TIME ZONE NOT NULL,
    repeat_rule VARCHAR(100),
    status      VARCHAR(20) NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rem_family ON reminders (family_id);

CREATE TABLE IF NOT EXISTS alerts (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id    BIGINT      NOT NULL,
    type         VARCHAR(20) NOT NULL,
    summary      VARCHAR(500) NOT NULL,
    risk_level   VARCHAR(20),
    payload_json TEXT,
    read_at      TIMESTAMP WITH TIME ZONE,
    created_at   TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alert_family ON alerts (family_id);

CREATE TABLE IF NOT EXISTS memberships (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    family_id  BIGINT      NOT NULL UNIQUE,
    plan       VARCHAR(20) NOT NULL,
    status     VARCHAR(20) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE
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
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_moment_user ON moments (user_id, occurred_at);
CREATE INDEX IF NOT EXISTS idx_moment_circle ON moments (circle_id, visibility, occurred_at);

CREATE TABLE IF NOT EXISTS profiles (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id       BIGINT NOT NULL UNIQUE,
    headline      VARCHAR(200),
    bio           VARCHAR(1000),
    city          VARCHAR(100),
    skills_json   TEXT,
    interests_json TEXT,
    projects_json TEXT,
    github_url    VARCHAR(500),
    website_url   VARCHAR(500),
    cover_hue     INT NOT NULL DEFAULT 18,
    open_to_work  BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at    TIMESTAMP WITH TIME ZONE
);
CREATE TABLE IF NOT EXISTS follows (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    follower_id BIGINT NOT NULL,
    followee_id BIGINT NOT NULL,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    UNIQUE (follower_id, followee_id)
);
CREATE INDEX IF NOT EXISTS idx_follow_follower ON follows (follower_id);
CREATE INDEX IF NOT EXISTS idx_follow_followee ON follows (followee_id);

CREATE TABLE IF NOT EXISTS email_codes (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    email       VARCHAR(190) NOT NULL,
    code_hash   VARCHAR(100) NOT NULL,
    attempts    INT NOT NULL DEFAULT 0,
    expires_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    consumed_at TIMESTAMP WITH TIME ZONE,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_email_code ON email_codes (email, created_at);

CREATE TABLE IF NOT EXISTS idempotency_keys (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    key_value  VARCHAR(190) NOT NULL UNIQUE,
    result_id  BIGINT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
