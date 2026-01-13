-- Migration to change roll_no to prn and add department field
-- PRN format: 1XXYYYYY (8 digits total)
-- 1 is constant, XX is year (24,25,26 etc), YYYYY is unique number

USE college_project_organizer;

-- Check if PRN column already exists
SET @prn_exists = (SELECT COUNT(*)
    FROM information_schema.columns 
    WHERE table_name='Students' 
    AND column_name='prn'
    AND table_schema=DATABASE());

-- Add PRN column if it doesn't exist
SET @sql_prn = IF(@prn_exists = 0, 
    'ALTER TABLE Students ADD COLUMN prn VARCHAR(8);', 
    'SELECT "PRN column already exists";');

PREPARE stmt FROM @sql_prn;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Check if department column already exists  
SET @dept_exists = (SELECT COUNT(*)
    FROM information_schema.columns 
    WHERE table_name='Students' 
    AND column_name='department'
    AND table_schema=DATABASE());

-- Add department column if it doesn't exist
SET @sql_dept = IF(@dept_exists = 0, 
    'ALTER TABLE Students ADD COLUMN department VARCHAR(100);', 
    'SELECT "Department column already exists";');

PREPARE stmt FROM @sql_dept;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update existing records that have NULL PRN values
UPDATE Students SET prn = CONCAT('1232', LPAD(student_id, 4, '0')) WHERE prn IS NULL;

-- Update existing records that have NULL department values
UPDATE Students SET department = 'Computer Science' WHERE department IS NULL;

-- Now make columns NOT NULL with unique constraint
ALTER TABLE Students MODIFY COLUMN prn VARCHAR(8) NOT NULL UNIQUE;
ALTER TABLE Students MODIFY COLUMN department VARCHAR(100) NOT NULL;

-- Check if roll_no column exists before dropping
SET @rollno_exists = (SELECT COUNT(*)
    FROM information_schema.columns 
    WHERE table_name='Students' 
    AND column_name='roll_no'
    AND table_schema=DATABASE());

-- Drop roll_no column if it exists
SET @sql_drop = IF(@rollno_exists > 0, 
    'ALTER TABLE Students DROP COLUMN roll_no;', 
    'SELECT "roll_no column already dropped";');

PREPARE stmt FROM @sql_drop;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Create Submissions table if it doesn't exist
CREATE TABLE IF NOT EXISTS Submissions (
    submission_id INT AUTO_INCREMENT PRIMARY KEY,
    student_prn VARCHAR(8),
    student_name VARCHAR(100),
    project_id INT,
    to_faculty_id INT,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (to_faculty_id) REFERENCES Faculty(faculty_id) ON DELETE CASCADE
);

-- If Submissions table exists with student_roll column, rename it to student_prn
-- This handles existing databases that may already have a Submissions table
SET @exist_check = (SELECT COUNT(*)
    FROM information_schema.columns 
    WHERE table_name='Submissions' 
    AND column_name='student_roll'
    AND table_schema=DATABASE());

SET @sql = IF(@exist_check > 0, 
    'ALTER TABLE Submissions CHANGE COLUMN student_roll student_prn VARCHAR(8);', 
    'SELECT "Column student_roll does not exist or already renamed";');

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;