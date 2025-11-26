-- sahyadri_schema.sql
-- 1) create the database and switch to it
CREATE DATABASE IF NOT EXISTS sahyadri_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sahyadri_erp;

-- Drop tables if they exist to ensure clean schema
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS assignments;
DROP TABLE IF EXISTS faculty_subject;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS classes;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS faculty;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS app_users;

-- 2) core tables

-- Users table (must be created first due to foreign keys)
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(200) UNIQUE,
  password VARCHAR(255), -- store hashed passwords
  role ENUM('student','faculty','admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Faculty table
CREATE TABLE IF NOT EXISTS faculty (
  faculty_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  faculty_code VARCHAR(32) UNIQUE,        -- e.g. "F001"
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE,
  phone VARCHAR(30),
  department VARCHAR(100),
  designation VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Students table
CREATE TABLE IF NOT EXISTS students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  roll_no VARCHAR(50) UNIQUE,
  full_name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE,
  phone VARCHAR(30),
  branch VARCHAR(100),
  semester INT,
  section VARCHAR(10),
  dob DATE,
  address TEXT,
  father_name VARCHAR(200),
  mother_name VARCHAR(200),
  guardian_phone VARCHAR(30),
  admission_year INT,
  cgpa DECIMAL(4,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Classes (or course groups) table
CREATE TABLE IF NOT EXISTS classes (
  class_id INT AUTO_INCREMENT PRIMARY KEY,
  class_name VARCHAR(150),      -- e.g. "3rd Year - CSE - A"
  branch VARCHAR(100),
  semester INT,
  section VARCHAR(10),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT AUTO_INCREMENT PRIMARY KEY,
  subject_code VARCHAR(50) UNIQUE,
  subject_name VARCHAR(200),
  branch VARCHAR(100),
  semester INT,
  credits INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Map which faculty teaches which subject
CREATE TABLE IF NOT EXISTS faculty_subject (
  id INT AUTO_INCREMENT PRIMARY KEY,
  faculty_id INT NOT NULL,
  subject_id INT NOT NULL,
  class_id INT, -- optional: taught for which class/section
  UNIQUE(faculty_id, subject_id, class_id),
  FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
  FOREIGN KEY (class_id) REFERENCES classes(class_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Assignments table
CREATE TABLE IF NOT EXISTS assignments (
  assignment_id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_code VARCHAR(50) UNIQUE,
  title VARCHAR(300),
  description TEXT,
  subject_id INT,
  assigned_by INT, -- faculty_id
  assigned_date DATE,
  due_date DATE,
  max_marks INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_by) REFERENCES faculty(faculty_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  announcement_id INT AUTO_INCREMENT PRIMARY KEY,
  ann_code VARCHAR(50) UNIQUE,
  title VARCHAR(300),
  content TEXT,
  date DATE,
  author VARCHAR(200),
  priority VARCHAR(20),
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Marks table (per student per subject/assignment or exam)
CREATE TABLE IF NOT EXISTS marks (
  mark_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  assignment_id INT, -- optional
  exam_name VARCHAR(150), -- e.g. "Mid-Semester 1"
  marks_obtained DECIMAL(6,2),
  max_marks DECIMAL(6,2) DEFAULT 100,
  recorded_by INT, -- faculty_id
  recorded_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
  FOREIGN KEY (assignment_id) REFERENCES assignments(assignment_id) ON DELETE SET NULL,
  FOREIGN KEY (recorded_by) REFERENCES faculty(faculty_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Attendance table (simple example: per student per date per subject)
CREATE TABLE IF NOT EXISTS attendance (
  attendance_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT,
  class_date DATE NOT NULL,
  status ENUM('Present','Absent','Late','Excused') DEFAULT 'Present',
  recorded_by INT, -- faculty_id
  recorded_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE SET NULL,
  FOREIGN KEY (recorded_by) REFERENCES faculty(faculty_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Basic users table for application login (never put root credentials here)
CREATE TABLE IF NOT EXISTS app_users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(200) UNIQUE,
  password_hash VARCHAR(255), -- store hashed passwords
  role ENUM('student','faculty','admin') NOT NULL,
  ref_id INT, -- link to student_id or faculty_id if applicable
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- 3) Sample data (a few rows to test)
INSERT INTO users (email, password, role)
VALUES
  ('admin@sahyadri.edu','admin123','admin'),
  ('akhil.k@sahyadri.edu','student123','student'),
  ('anjali.rao@sahyadri.edu','faculty123','faculty');

INSERT INTO faculty (user_id, faculty_code, full_name, email, phone, department, designation)
VALUES
  (3,'F001','Dr. Anjali Rao','anjali.rao@sahyadri.edu','9876500011','Computer Science','Professor'),
  (NULL,'F002','Mr. Ramesh Shetty','ramesh.shetty@sahyadri.edu','9876500022','Mechanical','Assistant Professor');

INSERT INTO students (user_id, roll_no, full_name, email, phone, branch, semester, section, dob, address, father_name, mother_name, guardian_phone, admission_year, cgpa)
VALUES
  (2,'1CS22CS001','Akhil Kumar','akhil.k@sahyadri.edu','9123456780','Computer Science',4,'A','2004-03-12','Bengaluru','Kiran Kumar','Meena Kumar','9123456789',2022,8.56),
  (NULL,'1ME22ME042','Rahul Sharma','rahul.s@sahyadri.edu','9123456790','Mechanical',4,'A','2004-02-10','Bengaluru','Suresh Kumar','Lakshmi Kumar','9876543215',2022,7.80);

INSERT INTO classes (class_name, branch, semester, section) VALUES
 ('4th Year CSE A', 'Computer Science', 4, 'A'),
 ('4th Year ME A', 'Mechanical', 4, 'A');

INSERT INTO subjects (subject_code, subject_name, branch, semester, credits) VALUES
 ('CS401','Database Systems','Computer Science',4,4),
 ('ME402','Thermodynamics','Mechanical',4,4);

-- link faculty to subjects
INSERT INTO faculty_subject (faculty_id, subject_id, class_id)
VALUES
 (1, 1, 1),
 (2, 2, 2);

INSERT INTO assignments (assignment_code, title, description, subject_id, assigned_by, assigned_date, due_date, max_marks)
VALUES
 ('ASG001','DB Normalization Exercise','Normalize the sample tables and submit SQL',1,1,'2025-11-12','2025-11-25',50),
 ('ASG002','Thermo Lab Report','Submit lab experiment report',2,2,'2025-11-10','2025-11-20',25);

INSERT INTO announcements (ann_code, title, content, date, author, priority, department)
VALUES
 ('ANN001','Mid-Sem Exam Schedule','Mid-sem schedule published.','2025-11-10','Examination Cell','High','All');

-- sample marks
INSERT INTO marks (student_id, subject_id, assignment_id, exam_name, marks_obtained, max_marks, recorded_by)
VALUES
 (1,1,1,'Assignment 1',45,50,1),
 (2,2,2,'Assignment 1',20,25,2);

-- sample attendance
INSERT INTO attendance (student_id, subject_id, class_date, status, recorded_by)
VALUES
 (1,1,'2025-11-13','Present',1),
 (2,2,'2025-11-13','Absent',2);

-- sample app users (password_hash should be real hashes in production)
INSERT INTO app_users (email, password_hash, role, ref_id)
VALUES
 ('akhil.k@sahyadri.edu','<hashed-password-placeholder>','student',1),
 ('anjali.rao@sahyadri.edu','<hashed-password-placeholder>','faculty',1),
 ('admin@sahyadri.edu','<hashed-password-placeholder>','admin',NULL);

-- index suggestions for performance
CREATE INDEX idx_students_roll ON students(roll_no);
CREATE INDEX idx_marks_student ON marks(student_id);
CREATE INDEX idx_marks_subject ON marks(subject_id);
