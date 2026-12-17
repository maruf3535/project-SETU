-- One level of comments on reviewed notes. A comment its author deleted keeps an empty row, so a
-- deploy does not bring a deleted sample comment back. The previous release never reads these tables;
-- when it deletes notes or accounts, the rows here go with them.
CREATE TABLE note_comments (
  id         VARCHAR(40) NOT NULL PRIMARY KEY,
  seq        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  note_id    VARCHAR(40) NOT NULL,
  author_id  VARCHAR(40) NOT NULL,
  user_id    BIGINT UNSIGNED NULL,
  content    JSON NOT NULL,
  status     ENUM('public','removed','deleted') NOT NULL DEFAULT 'public',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  KEY note_comments_note (note_id, status, created_at),
  CONSTRAINT note_comments_note FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE,
  CONSTRAINT note_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- One report per person for a comment. `is_open` until the government desk decides.
CREATE TABLE comment_reports (
  comment_id  VARCHAR(40) NOT NULL,
  reporter_id VARCHAR(40) NOT NULL,
  user_id     BIGINT UNSIGNED NULL,
  reason      ENUM('rude','wrong','spam','personal') NOT NULL,
  is_open     TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  PRIMARY KEY (comment_id, reporter_id),
  KEY comment_reports_open (is_open),
  CONSTRAINT comment_reports_comment FOREIGN KEY (comment_id) REFERENCES note_comments (id) ON DELETE CASCADE,
  CONSTRAINT comment_reports_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- The tags people choose with their rating: each person's choice, and the counts on the note
ALTER TABLE note_ratings ADD COLUMN tags JSON NULL;
ALTER TABLE notes ADD COLUMN tags JSON NULL;
