CREATE TABLE notes (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  seq         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT UNIQUE,
  author_id   VARCHAR(40) NULL,
  user_id     BIGINT UNSIGNED NULL,
  content     JSON NOT NULL,
  file_id     CHAR(22) NULL,
  status      ENUM('in_review','reviewed','rejected') NOT NULL DEFAULT 'in_review',
  review_note VARCHAR(1000) NULL,
  stars       DECIMAL(10,1) NOT NULL DEFAULT 0,
  ratings     INT UNSIGNED NOT NULL DEFAULT 0,
  KEY notes_author (author_id),
  CONSTRAINT notes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT notes_file FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE CASCADE
);

-- One rating per student for a note
CREATE TABLE note_ratings (
  note_id    VARCHAR(40) NOT NULL,
  student_id VARCHAR(40) NOT NULL,
  stars      TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (note_id, student_id),
  CONSTRAINT note_ratings_note FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
);
