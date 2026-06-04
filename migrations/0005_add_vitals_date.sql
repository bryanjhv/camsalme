ALTER TABLE vitals ADD COLUMN date TEXT NULL;

UPDATE vitals SET date = date(created_at, 'unixepoch');
