ALTER TABLE vitals ADD COLUMN systolic INTEGER NULL;
ALTER TABLE vitals ADD COLUMN diastolic INTEGER NULL;

UPDATE vitals
SET
	systolic  = CAST(SUBSTR(pressure, 1, INSTR(pressure, '/') - 1) AS INTEGER),
	diastolic = CAST(SUBSTR(pressure, INSTR(pressure, '/') + 1) AS INTEGER)
WHERE pressure IS NOT NULL;

ALTER TABLE vitals DROP COLUMN pressure;
