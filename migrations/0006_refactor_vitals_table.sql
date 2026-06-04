CREATE TABLE vitals_new (
	id INTEGER NOT NULL,
	code TEXT NOT NULL,
	date TEXT NOT NULL,
	gender INTEGER NOT NULL,
	weight REAL NULL,
	height REAL NULL,
	waist REAL NULL,
	systolic INTEGER NULL,
	diastolic INTEGER NULL,
	username TEXT NULL,
	created_at INTEGER NOT NULL DEFAULT (unixepoch()),
	updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
	PRIMARY KEY (id),
	UNIQUE (code, date)
);

INSERT INTO vitals_new
SELECT
	id,
	code,
	date,
	gender,
	weight,
	height,
	waist,
	systolic,
	diastolic,
	user,
	created_at,
	updated_at
FROM
	vitals
;

DROP TABLE vitals;

ALTER TABLE vitals_new RENAME TO vitals;
