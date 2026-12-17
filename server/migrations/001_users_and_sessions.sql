CREATE TABLE users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('student','teacher','publisher','industry','government') NOT NULL,
  status        ENUM('pending','verified','rejected','suspended') NOT NULL DEFAULT 'pending',
  display_name  VARCHAR(200) NOT NULL,
  details       JSON NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  UNIQUE KEY users_email (email),
  KEY users_role_status (role, status)
);

-- Only a hash of the session token is stored, so a leaked table cannot be used to sign in
CREATE TABLE sessions (
  token_hash BINARY(32) NOT NULL PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()),
  expires_at DATETIME NOT NULL,
  KEY sessions_expires (expires_at),
  CONSTRAINT sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
