-- =============================================================
-- Grammar & Quiz Schema — LearningService
-- =============================================================

USE learning_db;

-- ── grammar_sections ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `grammar_sections` (
    `id`                BIGINT       NOT NULL AUTO_INCREMENT,
    `lesson_id`         VARCHAR(50)  NOT NULL,
    `order_index`       INT          NOT NULL DEFAULT 0,
    `title`             VARCHAR(200) NOT NULL,
    `short_description` TEXT         NULL,
    `difficulty`        VARCHAR(20)  NOT NULL DEFAULT 'easy', -- easy, medium, hard
    `is_published`      TINYINT(1)   NOT NULL DEFAULT 1,
    `icon`              VARCHAR(50)  NULL,
    `grammar_points`    TEXT         NULL, -- JSON or comma separated string
    `created_at`        DATETIME     NOT NULL DEFAULT NOW(),
    `updated_at`        DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_gs_lesson` FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON DELETE CASCADE,
    INDEX `idx_gs_lesson_id` (`lesson_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── grammar_structures ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `grammar_structures` (
    `id`                  BIGINT       NOT NULL AUTO_INCREMENT,
    `section_id`          BIGINT       NOT NULL,
    `structure`           VARCHAR(255) NOT NULL,
    `meaning`             TEXT         NOT NULL,
    `usage`               TEXT         NULL,
    `note`                TEXT         NULL,
    `pattern_type`        VARCHAR(50)  NULL, -- affirmative, negative, question, particle
    `structure_highlight` VARCHAR(255) NULL,
    `created_at`          DATETIME     NOT NULL DEFAULT NOW(),
    `updated_at`          DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_gstr_section` FOREIGN KEY (`section_id`) REFERENCES `grammar_sections`(`id`) ON DELETE CASCADE,
    INDEX `idx_gstr_section_id` (`section_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── grammar_examples ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `grammar_examples` (
    `id`           BIGINT   NOT NULL AUTO_INCREMENT,
    `structure_id` BIGINT   NOT NULL,
    `japanese`     TEXT     NOT NULL,
    `furigana`     TEXT     NULL,
    `vietnamese`   TEXT     NOT NULL,
    `order_index`  INT      NOT NULL DEFAULT 0,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_ge_structure` FOREIGN KEY (`structure_id`) REFERENCES `grammar_structures`(`id`) ON DELETE CASCADE,
    INDEX `idx_ge_structure_id` (`structure_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── quizzes ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `quizzes` (
    `id`             BIGINT       NOT NULL AUTO_INCREMENT,
    `lesson_id`      VARCHAR(50)  NOT NULL,
    `section_id`     BIGINT       NULL, -- Can be null if it's a general lesson quiz
    `type`           VARCHAR(50)  NOT NULL DEFAULT 'grammar', -- grammar, vocabulary, reading
    `difficulty`     VARCHAR(20)  NOT NULL DEFAULT 'easy',
    `question`       TEXT         NOT NULL,
    `furigana`       TEXT         NULL,
    `answers`        JSON         NOT NULL, -- Array of strings
    `correct_answer` INT          NOT NULL, -- Index 0-3
    `explanation`    TEXT         NULL,
    `hint`           TEXT         NULL,
    `time_limit`     INT          NOT NULL DEFAULT 30,
    `points`         INT          NOT NULL DEFAULT 10,
    `is_published`   TINYINT(1)   NOT NULL DEFAULT 1,
    `created_at`     DATETIME     NOT NULL DEFAULT NOW(),
    `updated_at`     DATETIME     NOT NULL DEFAULT NOW() ON UPDATE NOW(),
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_q_lesson`  FOREIGN KEY (`lesson_id`)  REFERENCES `lessons`(`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_q_section` FOREIGN KEY (`section_id`) REFERENCES `grammar_sections`(`id`) ON DELETE SET NULL,
    INDEX `idx_q_lesson_id` (`lesson_id`),
    INDEX `idx_q_section_id` (`section_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
