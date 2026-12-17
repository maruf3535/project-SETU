-- Files live in the database: the API service may not write to the disk, and one backup covers everything.
CREATE TABLE files (
  id         CHAR(22) NOT NULL PRIMARY KEY,
  owner_id   BIGINT UNSIGNED NOT NULL,
  purpose    ENUM('id','note','work') NOT NULL,
  name       VARCHAR(200) NOT NULL,
  mime       VARCHAR(50) NOT NULL,
  size       INT UNSIGNED NOT NULL,
  data       MEDIUMBLOB NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  KEY files_owner (owner_id),
  CONSTRAINT files_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE
);

-- The sample registry an ID is compared with. Stands in for the official lists a real system would ask.
CREATE TABLE registry (
  id_number   VARCHAR(60) NOT NULL PRIMARY KEY,
  role        ENUM('student','teacher','publisher','industry','government') NOT NULL,
  name        VARCHAR(200) NOT NULL,
  institution VARCHAR(200) NOT NULL,
  level       VARCHAR(40) NULL,
  subject     VARCHAR(100) NULL
);

CREATE TABLE verifications (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id      BIGINT UNSIGNED NOT NULL,
  id_number    VARCHAR(60) NOT NULL,
  file_id      CHAR(22) NOT NULL,
  status       ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reason       VARCHAR(500) NULL,
  reviewer_id  BIGINT UNSIGNED NULL,
  submitted_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  decided_at   DATETIME NULL,
  KEY verifications_user (user_id, id),
  KEY verifications_number (id_number, status),
  CONSTRAINT verifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT verifications_file FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE CASCADE,
  CONSTRAINT verifications_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id) ON DELETE SET NULL
);
