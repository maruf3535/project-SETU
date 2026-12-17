-- An encrypted copy of passwords that Setu itself made (demo logins and resets), so the owners can read
-- them on the accounts page. A password somebody chose at sign-up is never kept here.
ALTER TABLE users ADD COLUMN shown_password VARBINARY(200) NULL;
