-- ========================================
-- SAMPLE QUERIES FOR SAHYADRI ERP DATABASE
-- ========================================
-- Copy and paste these queries into MySQL Workbench
-- Database: sahyadri_erp
-- Password: Shetty@12345
-- ========================================

-- Query 1: View All Users
SELECT user_id, email, role, created_at 
FROM users;

-- Query 2: View All Students with Details
SELECT student_id, roll_no, full_name, email, branch, semester, section, cgpa 
FROM students;

-- Query 3: View All Faculty Members
SELECT faculty_id, faculty_code, full_name, email, department, designation 
FROM faculty;

-- Query 4: View All Subjects/Courses
SELECT subject_id, subject_code, subject_name, branch, semester, credits 
FROM subjects;

-- Query 5: View All Assignments
SELECT assignment_id, assignment_code, title, subject_id, assigned_date, due_date, max_marks 
FROM assignments;

-- Query 6: View All Announcements
SELECT announcement_id, ann_code, title, content, date, author, priority, department 
FROM announcements 
ORDER BY date DESC;

-- Query 7: View Student Attendance
SELECT a.attendance_id, s.full_name, s.roll_no, sub.subject_name, a.class_date, a.status 
FROM attendance a
JOIN students s ON a.student_id = s.student_id
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
ORDER BY a.class_date DESC;

-- Query 8: View Student Marks/Grades
SELECT m.mark_id, s.full_name, s.roll_no, sub.subject_name, m.exam_name, m.marks_obtained, m.max_marks
FROM marks m
JOIN students s ON m.student_id = s.student_id
JOIN subjects sub ON m.subject_id = sub.subject_id
ORDER BY m.recorded_on DESC;

-- Query 9: Which Faculty Teaches Which Subjects (JOIN Query)
SELECT f.faculty_code, f.full_name AS faculty_name, f.department, 
       s.subject_code, s.subject_name, s.credits
FROM faculty_subject fs
JOIN faculty f ON fs.faculty_id = f.faculty_id
JOIN subjects s ON fs.subject_id = s.subject_id;

-- Query 10: Students with Their User Accounts
SELECT s.student_id, s.roll_no, s.full_name, s.email, u.role, u.created_at
FROM students s
LEFT JOIN users u ON s.user_id = u.user_id;

-- Query 11: Faculty with Their User Accounts
SELECT f.faculty_id, f.faculty_code, f.full_name, f.email, f.department, u.role
FROM faculty f
LEFT JOIN users u ON f.user_id = u.user_id;

-- Query 12: Assignments with Subject and Faculty Info
SELECT a.assignment_code, a.title, 
       s.subject_name, s.subject_code,
       f.full_name AS assigned_by,
       a.assigned_date, a.due_date, a.max_marks
FROM assignments a
JOIN subjects s ON a.subject_id = s.subject_id
LEFT JOIN faculty f ON a.assigned_by = f.faculty_id;

-- Query 13: Count Students by Branch
SELECT branch, COUNT(*) AS student_count
FROM students
GROUP BY branch;

-- Query 14: Count Faculty by Department
SELECT department, COUNT(*) AS faculty_count
FROM faculty
GROUP BY department;

-- Query 15: Students with High CGPA (Above 8.0)
SELECT roll_no, full_name, branch, semester, cgpa
FROM students
WHERE cgpa > 8.0
ORDER BY cgpa DESC;

-- Query 16: Upcoming Assignments (Due Date in Future)
SELECT a.assignment_code, a.title, s.subject_name, a.due_date, a.max_marks
FROM assignments a
JOIN subjects s ON a.subject_id = s.subject_id
WHERE a.due_date >= CURDATE()
ORDER BY a.due_date ASC;

-- Query 17: Attendance Summary by Student
SELECT s.full_name, s.roll_no,
       COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
       COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_count,
       COUNT(*) AS total_classes
FROM attendance a
JOIN students s ON a.student_id = s.student_id
GROUP BY s.student_id, s.full_name, s.roll_no;

-- Query 18: Recent Announcements (Last 7 Days)
SELECT ann_code, title, date, author, priority
FROM announcements
WHERE date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY date DESC;

-- Query 19: All Classes with Details
SELECT class_id, class_name, branch, semester, section, created_at
FROM classes
ORDER BY branch, semester, section;

-- Query 20: Student Performance Summary (Marks Average)
SELECT s.full_name, s.roll_no, 
       COUNT(m.mark_id) AS total_exams,
       AVG(m.marks_obtained) AS avg_marks,
       SUM(m.marks_obtained) AS total_marks
FROM students s
LEFT JOIN marks m ON s.student_id = m.student_id
GROUP BY s.student_id, s.full_name, s.roll_no;

-- ========================================
-- USEFUL QUERIES FOR TESTING
-- ========================================

-- Check if a user exists
SELECT * FROM users WHERE email = 'admin@sahyadri.edu';

-- Find student by roll number
SELECT * FROM students WHERE roll_no = '1CS22CS001';

-- Find faculty by email
SELECT * FROM faculty WHERE email = 'anjali.rao@sahyadri.edu';

-- Count total records in each table
SELECT 'users' AS table_name, COUNT(*) AS count FROM users
UNION ALL
SELECT 'students', COUNT(*) FROM students
UNION ALL
SELECT 'faculty', COUNT(*) FROM faculty
UNION ALL
SELECT 'subjects', COUNT(*) FROM subjects
UNION ALL
SELECT 'assignments', COUNT(*) FROM assignments
UNION ALL
SELECT 'announcements', COUNT(*) FROM announcements;


