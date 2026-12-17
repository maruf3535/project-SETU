-- persona: the sample identity (for example st-nusrat or agrosense) a team account acts as.
-- is_team: kept when the demo is reset; every other account is deleted then.
ALTER TABLE users
  ADD COLUMN persona VARCHAR(40) NULL,
  ADD COLUMN is_team TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN profile JSON NULL,
  ADD COLUMN verified_by VARCHAR(200) NULL,
  ADD COLUMN verified_at DATETIME NULL;
