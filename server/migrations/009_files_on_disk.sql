-- Uploaded files live in a folder on the server (FILES_DIR). `data` is only still filled for files
-- uploaded before that; the API moves them to the folder when it starts.
ALTER TABLE files MODIFY data MEDIUMBLOB NULL;
