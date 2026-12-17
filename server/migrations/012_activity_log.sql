-- Who did what, written in the same transaction as the change itself. No link to users: the name and
-- role are kept as they were, and the previous release can still delete accounts.
-- sample_id: set on the invented entries, so a deploy adds only the ones that are missing.
CREATE TABLE activity_log (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sample_id     VARCHAR(60) NULL UNIQUE,
  at            DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  actor_id      VARCHAR(40) NOT NULL,
  actor_name    VARCHAR(200) NOT NULL,
  actor_role    VARCHAR(20) NOT NULL,
  action        VARCHAR(40) NOT NULL,
  item_type     VARCHAR(20) NOT NULL,
  item_id       VARCHAR(40) NOT NULL,
  item_title    VARCHAR(200) NOT NULL DEFAULT '',
  item_title_bn VARCHAR(200) NULL,
  KEY activity_log_at (at, id),
  KEY activity_log_actor (actor_id, at, id)
);
