-- Browsers that asked to be told about this account's events. One row per browser: when another
-- account signs in on the same browser, the row moves to that account.
CREATE TABLE push_subscriptions (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,
  endpoint   VARCHAR(1000) NOT NULL,
  endpoint_hash BINARY(32) NOT NULL,
  p256dh     VARCHAR(200) NOT NULL,
  auth       VARCHAR(100) NOT NULL,
  lang       ENUM('en','bn') NOT NULL DEFAULT 'en',
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  UNIQUE KEY push_endpoint (endpoint_hash),
  KEY push_user (user_id),
  CONSTRAINT push_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
