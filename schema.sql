CREATE DATABASE IF NOT EXISTS college_project_organizer;
USE college_project_organizer;

CREATE TABLE Students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    prn VARCHAR(8) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    division VARCHAR(10) NOT NULL,
    department VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Faculty (
    faculty_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Projects (
    project_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    semester INT NOT NULL,
    year INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    domain VARCHAR(100) ,
    group_no INT,
    problem_statement TEXT,
    student_year ENUM('FY','SY','TY','BTech'),
    department VARCHAR(100),
    division VARCHAR(10),
    status ENUM('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Patented') DEFAULT 'Draft',
    faculty_id INT,
    github_link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (faculty_id) REFERENCES Faculty(faculty_id) ON DELETE SET NULL
);

CREATE TABLE Groups (
    group_id INT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(100) NOT NULL,
    project_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE
);

CREATE TABLE GroupMembers (
    group_member_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    division VARCHAR(10),
    year ENUM('FY','SY','TY','BTech'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (group_id) REFERENCES Groups(group_id) ON DELETE CASCADE
);

CREATE TABLE Submissions (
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





-- D:/COLLEGE STUFF/sem3/DBMS/CP/College_po/schema.sql