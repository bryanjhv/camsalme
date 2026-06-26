UPDATE vitals SET height = ROUND(height * 100, 1) WHERE height IS NOT NULL;
