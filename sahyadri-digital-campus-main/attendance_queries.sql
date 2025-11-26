-- ========================================
-- SAMPLE QUERIES FOR ATTENDANCE
-- ========================================
-- Copy and paste these queries into MySQL Workbench
-- Database: sahyadri_erp
-- ========================================

-- Query 1: View Recent Attendance (Last 7 Days)
SELECT 
    a.attendance_id,
    s.roll_no,
    s.full_name AS student_name,
    sub.subject_name,
    sub.subject_code,
    a.class_date,
    a.status,
    f.full_name AS recorded_by,
    a.recorded_on
FROM attendance a
JOIN students s ON a.student_id = s.student_id
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
LEFT JOIN faculty f ON a.recorded_by = f.faculty_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY a.class_date DESC, s.roll_no;

-- Query 2: Today's Attendance
SELECT 
    s.roll_no,
    s.full_name AS student_name,
    sub.subject_name,
    a.status,
    a.recorded_on
FROM attendance a
JOIN students s ON a.student_id = s.student_id
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
WHERE a.class_date = CURDATE()
ORDER BY sub.subject_name, s.roll_no;

-- Query 3: Attendance Summary by Date (Recent)
SELECT 
    a.class_date,
    sub.subject_name,
    COUNT(*) AS total_students,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_count,
    COUNT(CASE WHEN a.status = 'Late' THEN 1 END) AS late_count,
    ROUND(COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0 / COUNT(*), 2) AS attendance_percentage
FROM attendance a
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY a.class_date, sub.subject_name
ORDER BY a.class_date DESC;

-- Query 4: Student Attendance Summary (Recent)
SELECT 
    s.roll_no,
    s.full_name AS student_name,
    s.branch,
    COUNT(*) AS total_classes,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_count,
    COUNT(CASE WHEN a.status = 'Late' THEN 1 END) AS late_count,
    ROUND(COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0 / COUNT(*), 2) AS attendance_percentage
FROM attendance a
JOIN students s ON a.student_id = s.student_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY s.student_id, s.roll_no, s.full_name, s.branch
ORDER BY attendance_percentage ASC, s.roll_no;

-- Query 5: Attendance by Subject (Recent)
SELECT 
    sub.subject_code,
    sub.subject_name,
    COUNT(DISTINCT a.student_id) AS total_students,
    COUNT(*) AS total_records,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_count,
    ROUND(COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0 / COUNT(*), 2) AS attendance_percentage
FROM attendance a
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY sub.subject_id, sub.subject_code, sub.subject_name
ORDER BY sub.subject_name;

-- Query 6: Latest Attendance Records (Most Recent First)
SELECT 
    a.attendance_id,
    a.class_date,
    s.roll_no,
    s.full_name AS student_name,
    sub.subject_name,
    a.status,
    f.full_name AS faculty_name,
    a.recorded_on
FROM attendance a
JOIN students s ON a.student_id = s.student_id
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
LEFT JOIN faculty f ON a.recorded_by = f.faculty_id
ORDER BY a.recorded_on DESC
LIMIT 20;

-- Query 7: Attendance for Specific Date
SELECT 
    s.roll_no,
    s.full_name AS student_name,
    sub.subject_name,
    a.status,
    a.recorded_on
FROM attendance a
JOIN students s ON a.student_id = s.student_id
LEFT JOIN subjects sub ON a.subject_id = sub.subject_id
WHERE a.class_date = '2025-11-16'  -- Change this date
ORDER BY sub.subject_name, s.roll_no;

-- Query 8: Students with Low Attendance (Below 75%)
SELECT 
    s.roll_no,
    s.full_name AS student_name,
    s.branch,
    s.semester,
    COUNT(*) AS total_classes,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
    ROUND(COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0 / COUNT(*), 2) AS attendance_percentage
FROM attendance a
JOIN students s ON a.student_id = s.student_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY s.student_id, s.roll_no, s.full_name, s.branch, s.semester
HAVING attendance_percentage < 75
ORDER BY attendance_percentage ASC;

-- Query 9: Attendance Count by Status (Recent)
SELECT 
    status,
    COUNT(*) AS count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM attendance WHERE class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)), 2) AS percentage
FROM attendance
WHERE class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY status
ORDER BY count DESC;

-- Query 10: Faculty Attendance Records (Who marked what)
SELECT 
    f.faculty_code,
    f.full_name AS faculty_name,
    COUNT(DISTINCT a.class_date) AS days_marked,
    COUNT(*) AS total_records,
    COUNT(DISTINCT a.subject_id) AS subjects_covered
FROM attendance a
JOIN faculty f ON a.recorded_by = f.faculty_id
WHERE a.class_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY f.faculty_id, f.faculty_code, f.full_name
ORDER BY total_records DESC;

-- ========================================
-- QUICK QUERIES
-- ========================================

-- View all recent attendance
SELECT * FROM attendance 
WHERE class_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY class_date DESC, recorded_on DESC;

-- Count today's attendance
SELECT 
    status,
    COUNT(*) as count
FROM attendance
WHERE class_date = CURDATE()
GROUP BY status;

-- Latest 10 attendance records
SELECT * FROM attendance 
ORDER BY recorded_on DESC 
LIMIT 10;


