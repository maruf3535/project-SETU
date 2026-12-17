-- Counts the resets of the demo, so open pages know when to drop what they kept from the last run
CREATE TABLE demo_runs (
  id       INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  reset_by BIGINT UNSIGNED NULL,
  reset_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP())
);
