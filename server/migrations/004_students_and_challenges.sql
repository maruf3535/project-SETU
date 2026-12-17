-- Records are keyed by the id a person acts under: a sample identity (st-nusrat, agrosense) or u-<account>.
CREATE TABLE students (
  id        VARCHAR(40) NOT NULL PRIMARY KEY,
  seq       BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  user_id   BIGINT UNSIGNED NULL,
  content   JSON NOT NULL,
  skills    JSON NOT NULL,
  evidence  JSON NOT NULL,
  rating    DECIMAL(2,1) NOT NULL DEFAULT 0,
  completed INT UNSIGNED NOT NULL DEFAULT 0,
  earned    INT UNSIGNED NOT NULL DEFAULT 0,
  points    INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT students_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE challenges (
  id            VARCHAR(40) NOT NULL PRIMARY KEY,
  seq           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  org_id        VARCHAR(40) NOT NULL,
  org           VARCHAR(200) NOT NULL,
  content       JSON NOT NULL,
  reward        INT UNSIGNED NOT NULL,
  status        ENUM('review','returned','open','in_progress','submitted','paid') NOT NULL DEFAULT 'review',
  solver_id     VARCHAR(40) NULL,
  submission    JSON NULL,
  rating        TINYINT UNSIGNED NULL,
  review_note   VARCHAR(1000) NULL,
  revision_note VARCHAR(1000) NULL,
  KEY challenges_org (org_id)
);

CREATE TABLE challenge_students (
  challenge_id VARCHAR(40) NOT NULL,
  student_id   VARCHAR(40) NOT NULL,
  kind         ENUM('applied','invited') NOT NULL,
  seq          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  PRIMARY KEY (challenge_id, student_id, kind),
  CONSTRAINT challenge_students_challenge FOREIGN KEY (challenge_id) REFERENCES challenges (id) ON DELETE CASCADE
);
