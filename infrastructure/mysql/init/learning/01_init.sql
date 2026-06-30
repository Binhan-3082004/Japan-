-- =============================================================
-- LearningService — Initial Migration Script
-- Chạy script này để tạo schema cho learning_db
-- =============================================================

CREATE DATABASE IF NOT EXISTS learning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE learning_db;
SET NAMES utf8mb4;

-- ── lessons ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lessons` (
    `id`                      VARCHAR(50)  NOT NULL,
    `title`                   VARCHAR(100) NOT NULL,
    `course_id`               VARCHAR(20)  NOT NULL,
    `order`                   INT          NOT NULL DEFAULT 0,
    `description`             TEXT         NULL,
    `required_prev_lesson_id` VARCHAR(50)  NULL,
    `is_locked_by_default`    TINYINT(1)   NOT NULL DEFAULT 1,
    `created_at`              DATETIME     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (`id`),
    INDEX `idx_lessons_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── vocabulary ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `vocabulary` (
    `id`               BIGINT      NOT NULL AUTO_INCREMENT,
    `word`             VARCHAR(100) NOT NULL,
    `kanji`            VARCHAR(100) NULL,
    `meaning_vi`       VARCHAR(255) NOT NULL,
    `meaning_en`       VARCHAR(255) NULL,
    `sino_vietnamese`  VARCHAR(100) NULL,
    `part_of_speech`   VARCHAR(50)  NULL,
    `jlpt_level`       VARCHAR(2)   NOT NULL DEFAULT 'N5',
    `example_jp`       TEXT         NULL,
    `example_vi`       TEXT         NULL,
    `image_url`        VARCHAR(500) NULL,
    `audio_url`        VARCHAR(500) NULL,
    `status`           VARCHAR(20)  NOT NULL DEFAULT 'published',
    `created_by`       BIGINT       NULL,
    `created_at`       DATETIME     NOT NULL DEFAULT NOW(),
    `updated_at`       DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    INDEX `idx_vocab_jlpt_level` (`jlpt_level`),
    INDEX `idx_vocab_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── lesson_vocabulary ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lesson_vocabulary` (
    `lesson_id`     VARCHAR(50) NOT NULL,
    `vocabulary_id` BIGINT      NOT NULL,
    `order_index`   INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (`lesson_id`, `vocabulary_id`),
    CONSTRAINT `fk_lv_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_lv_vocab`  FOREIGN KEY (`vocabulary_id`) REFERENCES `vocabulary`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── lesson_progress ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lesson_progress` (
    `id`                BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`           BIGINT       NOT NULL,
    `lesson_id`         VARCHAR(50)  NOT NULL,
    `vocabulary_viewed` TINYINT(1)   NOT NULL DEFAULT 0,
    `kanji_viewed`      TINYINT(1)   NOT NULL DEFAULT 0,
    `grammar_viewed`    TINYINT(1)   NOT NULL DEFAULT 0,
    `listening_viewed`  TINYINT(1)   NOT NULL DEFAULT 0,
    `reading_viewed`    TINYINT(1)   NOT NULL DEFAULT 0,
    `is_unlocked`       TINYINT(1)   NOT NULL DEFAULT 0,
    `is_completed`      TINYINT(1)   NOT NULL DEFAULT 0,
    `best_score`        INT          NULL,
    `star_rating`       INT          NOT NULL DEFAULT 0,
    `attempt_count`     INT          NOT NULL DEFAULT 0,
    `completed_at`      DATETIME     NULL,
    `status`            VARCHAR(20)  NOT NULL DEFAULT 'unlocked',
    `updated_at`        DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_progress_user_lesson` (`user_id`, `lesson_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── user_lesson_completions ───────────────────────────────────
CREATE TABLE IF NOT EXISTS `user_lesson_completions` (
    `id`                 BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`            BIGINT       NOT NULL,
    `lesson_id`          VARCHAR(100) NOT NULL,
    `first_completed_at` DATETIME     NOT NULL,
    `last_completed_at`  DATETIME     NOT NULL,
    `total_completions`  INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_completion_user_lesson` (`user_id`, `lesson_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── kanji ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `kanji` (
    `id`                 BIGINT       NOT NULL AUTO_INCREMENT,
    `character`          VARCHAR(5)   NOT NULL,
    `sino_vietnamese`    VARCHAR(100) NULL,
    `meaning`            VARCHAR(255) NULL,
    `onyomi`             VARCHAR(100) NULL,
    `kunyomi`            VARCHAR(100) NULL,
    `jlpt_level`         VARCHAR(5)   NOT NULL DEFAULT 'N5',
    `stroke_count`       INT          NOT NULL DEFAULT 0,
    `has_stroke_order`   TINYINT(1)   NOT NULL DEFAULT 0,
    `stroke_order_svg`   LONGTEXT     NULL,
    `image_url`          VARCHAR(500) NULL,
    `status`             VARCHAR(20)  NOT NULL DEFAULT 'published',
    `created_at`         DATETIME     NOT NULL DEFAULT NOW(),
    `updated_at`         DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_kanji_character` (`character`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── lesson_kanji ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `lesson_kanji` (
    `lesson_id`   VARCHAR(50) NOT NULL,
    `kanji_id`    BIGINT      NOT NULL,
    `order_index` INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (`lesson_id`, `kanji_id`),
    CONSTRAINT `fk_lk_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_lk_kanji`  FOREIGN KEY (`kanji_id`) REFERENCES `kanji`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── kanji_examples ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `kanji_examples` (
    `id`          BIGINT       NOT NULL AUTO_INCREMENT,
    `kanji_id`    BIGINT       NOT NULL,
    `word`        VARCHAR(100) NOT NULL,
    `reading`     VARCHAR(100) NOT NULL,
    `meaning`     VARCHAR(255) NOT NULL,
    `order_index` INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_ke_kanji`  FOREIGN KEY (`kanji_id`) REFERENCES `kanji`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── EF Core migration history table ──────────────────────────
CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
    `MigrationId`    VARCHAR(150) NOT NULL,
    `ProductVersion` VARCHAR(32)  NOT NULL,
    PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── comprehensive_sessions ────────────────────────────────────
CREATE TABLE IF NOT EXISTS `comprehensive_sessions` (
    `id`            BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`       BIGINT       NOT NULL,
    `lesson_id`     VARCHAR(50)  NOT NULL,
    `vocab_score`   INT          NOT NULL,
    `kanji_score`   INT          NOT NULL,
    `grammar_score` INT          NOT NULL,
    `total_score`   INT          NOT NULL,
    `is_passed`     TINYINT(1)   NOT NULL,
    `time_spent_sec` INT         NULL,
    `created_at`    DATETIME     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── comprehensive_mistakes ────────────────────────────────────
CREATE TABLE IF NOT EXISTS `comprehensive_mistakes` (
    `id`             BIGINT       NOT NULL AUTO_INCREMENT,
    `session_id`     BIGINT       NOT NULL,
    `section`        VARCHAR(50)  NOT NULL,
    `item_id`        BIGINT       NOT NULL,
    `question_type`  VARCHAR(100) NOT NULL,
    `user_answer`    TEXT         NOT NULL,
    `correct_answer` TEXT         NOT NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_cm_session` FOREIGN KEY (`session_id`) REFERENCES `comprehensive_sessions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── ranking_point_logs ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `ranking_point_logs` (
    `id`             BIGINT       NOT NULL AUTO_INCREMENT,
    `user_id`        BIGINT       NOT NULL,
    `lesson_id`      VARCHAR(50)  NOT NULL,
    `session_id`     BIGINT       NOT NULL,
    `points_awarded` INT          NOT NULL,
    `reason`         VARCHAR(50)  NOT NULL,
    `created_at`     DATETIME     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Seed: lessons for all JLPT levels ────────────────────────
-- so-cap: 20 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('so-cap_lesson_01','Bài 1','so-cap',1),('so-cap_lesson_02','Bài 2','so-cap',2),
('so-cap_lesson_03','Bài 3','so-cap',3),('so-cap_lesson_04','Bài 4','so-cap',4),
('so-cap_lesson_05','Luyện tập 1','so-cap',5),('so-cap_lesson_06','Bài 6','so-cap',6),
('so-cap_lesson_07','Bài 7','so-cap',7),('so-cap_lesson_08','Bài 8','so-cap',8),
('so-cap_lesson_09','Bài 9','so-cap',9),('so-cap_lesson_10','Luyện tập 2','so-cap',10),
('so-cap_lesson_11','Bài 11','so-cap',11),('so-cap_lesson_12','Bài 12','so-cap',12),
('so-cap_lesson_13','Bài 13','so-cap',13),('so-cap_lesson_14','Bài 14','so-cap',14),
('so-cap_lesson_15','Luyện tập 3','so-cap',15),('so-cap_lesson_16','Bài 16','so-cap',16),
('so-cap_lesson_17','Bài 17','so-cap',17),('so-cap_lesson_18','Bài 18','so-cap',18),
('so-cap_lesson_19','Bài 19','so-cap',19),('so-cap_lesson_20','Luyện tập 4','so-cap',20);

-- n5: 25 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('n5_lesson_01','Bài 1','n5',1),('n5_lesson_02','Bài 2','n5',2),
('n5_lesson_03','Bài 3','n5',3),('n5_lesson_04','Bài 4','n5',4),
('n5_lesson_05','Luyện tập 1','n5',5),('n5_lesson_06','Bài 6','n5',6),
('n5_lesson_07','Bài 7','n5',7),('n5_lesson_08','Bài 8','n5',8),
('n5_lesson_09','Bài 9','n5',9),('n5_lesson_10','Luyện tập 2','n5',10),
('n5_lesson_11','Bài 11','n5',11),('n5_lesson_12','Bài 12','n5',12),
('n5_lesson_13','Bài 13','n5',13),('n5_lesson_14','Bài 14','n5',14),
('n5_lesson_15','Luyện tập 3','n5',15),('n5_lesson_16','Bài 16','n5',16),
('n5_lesson_17','Bài 17','n5',17),('n5_lesson_18','Bài 18','n5',18),
('n5_lesson_19','Bài 19','n5',19),('n5_lesson_20','Luyện tập 4','n5',20),
('n5_lesson_21','Bài 21','n5',21),('n5_lesson_22','Bài 22','n5',22),
('n5_lesson_23','Bài 23','n5',23),('n5_lesson_24','Bài 24','n5',24),
('n5_lesson_25','Luyện tập 5','n5',25);

-- n4: 25 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('n4_lesson_01','Bài 1','n4',1),('n4_lesson_02','Bài 2','n4',2),
('n4_lesson_03','Bài 3','n4',3),('n4_lesson_04','Bài 4','n4',4),
('n4_lesson_05','Luyện tập 1','n4',5),('n4_lesson_06','Bài 6','n4',6),
('n4_lesson_07','Bài 7','n4',7),('n4_lesson_08','Bài 8','n4',8),
('n4_lesson_09','Bài 9','n4',9),('n4_lesson_10','Luyện tập 2','n4',10),
('n4_lesson_11','Bài 11','n4',11),('n4_lesson_12','Bài 12','n4',12),
('n4_lesson_13','Bài 13','n4',13),('n4_lesson_14','Bài 14','n4',14),
('n4_lesson_15','Luyện tập 3','n4',15),('n4_lesson_16','Bài 16','n4',16),
('n4_lesson_17','Bài 17','n4',17),('n4_lesson_18','Bài 18','n4',18),
('n4_lesson_19','Bài 19','n4',19),('n4_lesson_20','Luyện tập 4','n4',20),
('n4_lesson_21','Bài 21','n4',21),('n4_lesson_22','Bài 22','n4',22),
('n4_lesson_23','Bài 23','n4',23),('n4_lesson_24','Bài 24','n4',24),
('n4_lesson_25','Luyện tập 5','n4',25);

-- n3: 35 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('n3_lesson_01','Bài 1','n3',1),('n3_lesson_02','Bài 2','n3',2),('n3_lesson_03','Bài 3','n3',3),
('n3_lesson_04','Bài 4','n3',4),('n3_lesson_05','Luyện tập 1','n3',5),('n3_lesson_06','Bài 6','n3',6),
('n3_lesson_07','Bài 7','n3',7),('n3_lesson_08','Bài 8','n3',8),('n3_lesson_09','Bài 9','n3',9),
('n3_lesson_10','Luyện tập 2','n3',10),('n3_lesson_11','Bài 11','n3',11),('n3_lesson_12','Bài 12','n3',12),
('n3_lesson_13','Bài 13','n3',13),('n3_lesson_14','Bài 14','n3',14),('n3_lesson_15','Luyện tập 3','n3',15),
('n3_lesson_16','Bài 16','n3',16),('n3_lesson_17','Bài 17','n3',17),('n3_lesson_18','Bài 18','n3',18),
('n3_lesson_19','Bài 19','n3',19),('n3_lesson_20','Luyện tập 4','n3',20),('n3_lesson_21','Bài 21','n3',21),
('n3_lesson_22','Bài 22','n3',22),('n3_lesson_23','Bài 23','n3',23),('n3_lesson_24','Bài 24','n3',24),
('n3_lesson_25','Luyện tập 5','n3',25),('n3_lesson_26','Bài 26','n3',26),('n3_lesson_27','Bài 27','n3',27),
('n3_lesson_28','Bài 28','n3',28),('n3_lesson_29','Bài 29','n3',29),('n3_lesson_30','Luyện tập 6','n3',30),
('n3_lesson_31','Bài 31','n3',31),('n3_lesson_32','Bài 32','n3',32),('n3_lesson_33','Bài 33','n3',33),
('n3_lesson_34','Bài 34','n3',34),('n3_lesson_35','Luyện tập 7','n3',35);

-- n2: 40 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('n2_lesson_01','Bài 1','n2',1),('n2_lesson_02','Bài 2','n2',2),('n2_lesson_03','Bài 3','n2',3),
('n2_lesson_04','Bài 4','n2',4),('n2_lesson_05','Luyện tập 1','n2',5),('n2_lesson_06','Bài 6','n2',6),
('n2_lesson_07','Bài 7','n2',7),('n2_lesson_08','Bài 8','n2',8),('n2_lesson_09','Bài 9','n2',9),
('n2_lesson_10','Luyện tập 2','n2',10),('n2_lesson_11','Bài 11','n2',11),('n2_lesson_12','Bài 12','n2',12),
('n2_lesson_13','Bài 13','n2',13),('n2_lesson_14','Bài 14','n2',14),('n2_lesson_15','Luyện tập 3','n2',15),
('n2_lesson_16','Bài 16','n2',16),('n2_lesson_17','Bài 17','n2',17),('n2_lesson_18','Bài 18','n2',18),
('n2_lesson_19','Bài 19','n2',19),('n2_lesson_20','Luyện tập 4','n2',20),('n2_lesson_21','Bài 21','n2',21),
('n2_lesson_22','Bài 22','n2',22),('n2_lesson_23','Bài 23','n2',23),('n2_lesson_24','Bài 24','n2',24),
('n2_lesson_25','Luyện tập 5','n2',25),('n2_lesson_26','Bài 26','n2',26),('n2_lesson_27','Bài 27','n2',27),
('n2_lesson_28','Bài 28','n2',28),('n2_lesson_29','Bài 29','n2',29),('n2_lesson_30','Luyện tập 6','n2',30),
('n2_lesson_31','Bài 31','n2',31),('n2_lesson_32','Bài 32','n2',32),('n2_lesson_33','Bài 33','n2',33),
('n2_lesson_34','Bài 34','n2',34),('n2_lesson_35','Luyện tập 7','n2',35),('n2_lesson_36','Bài 36','n2',36),
('n2_lesson_37','Bài 37','n2',37),('n2_lesson_38','Bài 38','n2',38),('n2_lesson_39','Bài 39','n2',39),
('n2_lesson_40','Luyện tập 8','n2',40);

-- n1: 45 bài
INSERT IGNORE INTO `lessons` (`id`, `title`, `course_id`, `order`) VALUES
('n1_lesson_01','Bài 1','n1',1),('n1_lesson_02','Bài 2','n1',2),('n1_lesson_03','Bài 3','n1',3),
('n1_lesson_04','Bài 4','n1',4),('n1_lesson_05','Luyện tập 1','n1',5),('n1_lesson_06','Bài 6','n1',6),
('n1_lesson_07','Bài 7','n1',7),('n1_lesson_08','Bài 8','n1',8),('n1_lesson_09','Bài 9','n1',9),
('n1_lesson_10','Luyện tập 2','n1',10),('n1_lesson_11','Bài 11','n1',11),('n1_lesson_12','Bài 12','n1',12),
('n1_lesson_13','Bài 13','n1',13),('n1_lesson_14','Bài 14','n1',14),('n1_lesson_15','Luyện tập 3','n1',15),
('n1_lesson_16','Bài 16','n1',16),('n1_lesson_17','Bài 17','n1',17),('n1_lesson_18','Bài 18','n1',18),
('n1_lesson_19','Bài 19','n1',19),('n1_lesson_20','Luyện tập 4','n1',20),('n1_lesson_21','Bài 21','n1',21),
('n1_lesson_22','Bài 22','n1',22),('n1_lesson_23','Bài 23','n1',23),('n1_lesson_24','Bài 24','n1',24),
('n1_lesson_25','Luyện tập 5','n1',25),('n1_lesson_26','Bài 26','n1',26),('n1_lesson_27','Bài 27','n1',27),
('n1_lesson_28','Bài 28','n1',28),('n1_lesson_29','Bài 29','n1',29),('n1_lesson_30','Luyện tập 6','n1',30),
('n1_lesson_31','Bài 31','n1',31),('n1_lesson_32','Bài 32','n1',32),('n1_lesson_33','Bài 33','n1',33),
('n1_lesson_34','Bài 34','n1',34),('n1_lesson_35','Luyện tập 7','n1',35),('n1_lesson_36','Bài 36','n1',36),
('n1_lesson_37','Bài 37','n1',37),('n1_lesson_38','Bài 38','n1',38),('n1_lesson_39','Bài 39','n1',39),
('n1_lesson_40','Luyện tập 8','n1',40),('n1_lesson_41','Bài 41','n1',41),('n1_lesson_42','Bài 42','n1',42),
('n1_lesson_43','Bài 43','n1',43),('n1_lesson_44','Bài 44','n1',44),('n1_lesson_45','Luyện tập 9','n1',45);

-- ── Seed: 1 từ vựng mẫu ──────────────────────────────────────
INSERT IGNORE INTO `vocabulary` 
    (`id`, `word`, `kanji`, `meaning_vi`, `sino_vietnamese`, `part_of_speech`, `jlpt_level`, `example_jp`, `example_vi`, `status`)
VALUES
    (1, 'わたし', '私', 'Tôi', 'Tư', 'Đại từ', 'N5', 'わたしは しずかです。', 'Tôi yên lặng.', 'published');

INSERT IGNORE INTO `lesson_vocabulary` (`lesson_id`, `vocabulary_id`, `order_index`)
VALUES ('n5_lesson_01', 1, 1);

-- ── themed_topics ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `themed_topics` (
    `id`          INT          NOT NULL AUTO_INCREMENT,
    `title`       VARCHAR(255) NOT NULL,
    `lesson_id`   VARCHAR(50)  NOT NULL,
    `order_index` INT          NOT NULL DEFAULT 1,
    `created_at`  DATETIME     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_tt_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── themed_phrases ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `themed_phrases` (
    `id`          INT          NOT NULL AUTO_INCREMENT,
    `topic_id`    INT          NOT NULL,
    `japanese`    TEXT         NOT NULL,
    `vietnamese`  TEXT         NOT NULL,
    `romaji`      TEXT         NULL,
    `audio_url`   VARCHAR(500) NULL,
    `order_index` INT          NOT NULL DEFAULT 1,
    `created_at`  DATETIME     NOT NULL DEFAULT NOW(),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_tp_topic` FOREIGN KEY (`topic_id`) REFERENCES `themed_topics`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── user_themed_progress ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS `user_themed_progress` (
    `id`          INT          NOT NULL AUTO_INCREMENT,
    `user_id`     BIGINT       NOT NULL,
    `phrase_id`   INT          NOT NULL,
    `stars`       INT          NOT NULL DEFAULT 0,
    `updated_at`  DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_utp_user_phrase` (`user_id`, `phrase_id`),
    CONSTRAINT `fk_utp_phrase` FOREIGN KEY (`phrase_id`) REFERENCES `themed_phrases`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Unlock the first lesson of each course ────────────────────
UPDATE `lessons` SET `is_locked_by_default` = 0 WHERE `order` = 1;
