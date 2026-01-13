-- Add password field to Students and Faculty tables
ALTER TABLE Students
ADD COLUMN IF NOT EXISTS password VARCHAR(255) NOT NULL DEFAULT '';

ALTER TABLE Faculty
ADD COLUMN IF NOT EXISTS password VARCHAR(255) NOT NULL DEFAULT '';