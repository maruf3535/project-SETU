-- The project team's own accounts. Nobody can sign up as an owner; they are made on the server.
ALTER TABLE users MODIFY role ENUM('student','teacher','publisher','industry','government','owner') NOT NULL;

-- Switches the owners can change from the control page
CREATE TABLE settings (
  name  VARCHAR(60) NOT NULL PRIMARY KEY,
  value JSON NOT NULL
);
-- The demo passcode popup starts switched off
INSERT INTO settings (name, value) VALUES ('passcode', 'false');
