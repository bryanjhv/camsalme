CREATE TABLE records_new (
	id INTEGER NOT NULL,
	code TEXT NOT NULL,
	weight REAL NULL,
	height REAL NULL,
	gender INTEGER NULL,
	waist REAL NULL,
	pressure TEXT NULL,
	user TEXT NULL,
	created_at INTEGER NOT NULL DEFAULT (unixepoch()),
	updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
	PRIMARY KEY (id)
);

INSERT INTO records_new (
	code,
	weight,
	height,
	gender,
	waist,
	pressure
)
SELECT
	CAST(id AS TEXT) AS code,
	weight,
	height,
	CASE gender
		WHEN 'male' THEN 1
		WHEN 'female' THEN 2
		ELSE NULL
	END AS gender,
	waist,
	pressure
FROM
	records
;

DROP TABLE records;

ALTER TABLE records_new RENAME TO records;
