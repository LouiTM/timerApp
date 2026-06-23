-- Training Timer データベース初期化
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS training_timer
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE training_timer;

-- テーブルはSpring Boot (ddl-auto=update) が自動生成しますが、
-- 手動で確認したい場合は以下を参照：

/*
CREATE TABLE workout_menus (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  created_at  DATETIME,
  updated_at  DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE timer_blocks (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  workout_menu_id  BIGINT NOT NULL,
  name             VARCHAR(100) NOT NULL,
  timer_type       ENUM('COUNTDOWN','COUNTUP','INTERVAL') NOT NULL,
  duration_seconds INT,
  rest_seconds     INT,
  sets             INT,
  order_index      INT NOT NULL,
  FOREIGN KEY (workout_menu_id) REFERENCES workout_menus(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
*/

-- サンプルデータ
INSERT INTO workout_menus (name, description, created_at, updated_at) VALUES
('朝のHIIT', '高強度インターバル 20分', NOW(), NOW()),
('クールダウン', 'ストレッチ & 呼吸', NOW(), NOW());
