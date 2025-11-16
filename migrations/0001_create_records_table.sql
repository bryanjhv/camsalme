CREATE TABLE records (
	id INTEGER PRIMARY KEY,
	weight REAL CHECK(weight > 0) NOT NULL,
	height REAL CHECK(height > 0) NOT NULL,
	gender TEXT CHECK(gender IN ('male', 'female')) NOT NULL,
	waist REAL CHECK(waist > 0) NOT NULL,
	pressure TEXT NOT NULL
) WITHOUT ROWID;
