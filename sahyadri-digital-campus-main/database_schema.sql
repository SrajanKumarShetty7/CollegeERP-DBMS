-- Sahyadri EduConnect Database Schema
-- This SQL file contains the complete database structure for the Sahyadri EduConnect system

-- Create database
CREATE DATABASE IF NOT EXISTS sahyadri_educonnect;
USE sahyadri_educonnect;

-- Users table (for authentication and role management)
CREATE TABLE users (
    user_id VARCHAR(20) PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'faculty', 'admin') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
    student_id VARCHAR(20) PRIMARY KEY,
    user_id VARCHAR(20),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    branch VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    section VARCHAR(5) NOT NULL,
    roll_no VARCHAR(20) UNIQUE NOT NULL,
    dob DATE,
    address TEXT,
    father_name VARCHAR(100),
    mother_name VARCHAR(100),
    guardian_phone VARCHAR(15),
    admission_year YEAR,
    cgpa DECIMAL(3,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- Faculty table
CREATE TABLE faculty (
    faculty_id VARCHAR(20) PRIMARY KEY,
    user_id VARCHAR(20),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(15),
    department VARCHAR(50) NOT NULL,
    designation VARCHAR(50) NOT NULL,
    qualification VARCHAR(100),
    experience_years INT,
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- Subjects/Courses table
CREATE TABLE subjects (
    subject_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    credits INT DEFAULT 3,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Classes table (linking faculty, subjects, and students)
CREATE TABLE classes (
    class_id VARCHAR(20) PRIMARY KEY,
    subject_id VARCHAR(20) NOT NULL,
    faculty_id VARCHAR(20) NOT NULL,
    branch VARCHAR(50) NOT NULL,
    semester INT NOT NULL,
    section VARCHAR(5) NOT NULL,
    schedule_day ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room VARCHAR(20),
    academic_year YEAR DEFAULT YEAR(CURDATE()),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
);

-- Class enrollments (many-to-many relationship between students and classes)
CREATE TABLE class_enrollments (
    enrollment_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id VARCHAR(20) NOT NULL,
    class_id VARCHAR(20) NOT NULL,
    enrollment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'dropped', 'completed') DEFAULT 'active',
    UNIQUE KEY unique_enrollment (student_id, class_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (class_id) REFERENCES classes(class_id)
);

-- Assignments table
CREATE TABLE assignments (
    assignment_id VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_id VARCHAR(20) NOT NULL,
    faculty_id VARCHAR(20) NOT NULL,
    class_id VARCHAR(20) NOT NULL,
    due_date DATE NOT NULL,
    total_marks INT NOT NULL,
    attachment_path VARCHAR(255),
    status ENUM('draft', 'published', 'closed') DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
    FOREIGN KEY (class_id) REFERENCES classes(class_id)
);

-- Assignment submissions
CREATE TABLE assignment_submissions (
    submission_id INT PRIMARY KEY AUTO_INCREMENT,
    assignment_id VARCHAR(20) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_path VARCHAR(255),
    marks_obtained INT,
    remarks TEXT,
    status ENUM('submitted', 'graded', 'late') DEFAULT 'submitted',
    graded_by VARCHAR(20),
    graded_at TIMESTAMP NULL,
    UNIQUE KEY unique_submission (assignment_id, student_id),
    FOREIGN KEY (assignment_id) REFERENCES assignments(assignment_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (graded_by) REFERENCES faculty(faculty_id)
);

-- Attendance table
CREATE TABLE attendance (
    attendance_id INT PRIMARY KEY AUTO_INCREMENT,
    class_id VARCHAR(20) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    attendance_date DATE NOT NULL,
    status ENUM('present', 'absent', 'late') NOT NULL,
    marked_by VARCHAR(20) NOT NULL,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_attendance (class_id, student_id, attendance_date),
    FOREIGN KEY (class_id) REFERENCES classes(class_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (marked_by) REFERENCES faculty(faculty_id)
);

-- Exams table
CREATE TABLE exams (
    exam_id VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    subject_id VARCHAR(20) NOT NULL,
    faculty_id VARCHAR(20) NOT NULL,
    class_id VARCHAR(20) NOT NULL,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    total_marks INT NOT NULL,
    exam_type ENUM('quiz', 'mid-term', 'final', 'assignment') DEFAULT 'mid-term',
    room VARCHAR(20),
    instructions TEXT,
    status ENUM('scheduled', 'ongoing', 'completed', 'cancelled') DEFAULT 'scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
    FOREIGN KEY (class_id) REFERENCES classes(class_id)
);

-- Exam results/marks
CREATE TABLE exam_results (
    result_id INT PRIMARY KEY AUTO_INCREMENT,
    exam_id VARCHAR(20) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    marks_obtained INT NOT NULL,
    grade VARCHAR(2),
    remarks TEXT,
    entered_by VARCHAR(20) NOT NULL,
    entered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_result (exam_id, student_id),
    FOREIGN KEY (exam_id) REFERENCES exams(exam_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (entered_by) REFERENCES faculty(faculty_id)
);

-- Course materials/resources
CREATE TABLE course_materials (
    material_id VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_id VARCHAR(20) NOT NULL,
    faculty_id VARCHAR(20) NOT NULL,
    file_path VARCHAR(255),
    file_type ENUM('pdf', 'doc', 'ppt', 'video', 'link', 'other') DEFAULT 'pdf',
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_public BOOLEAN DEFAULT TRUE,
    download_count INT DEFAULT 0,
    FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
);

-- Announcements table
CREATE TABLE announcements (
    announcement_id VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    author_id VARCHAR(20) NOT NULL,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    department VARCHAR(50) DEFAULT 'All',
    target_audience ENUM('all', 'students', 'faculty', 'specific_class') DEFAULT 'all',
    target_class_id VARCHAR(20),
    publish_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    view_count INT DEFAULT 0,
    FOREIGN KEY (author_id) REFERENCES faculty(faculty_id),
    FOREIGN KEY (target_class_id) REFERENCES classes(class_id)
);

-- Fees table (for students)
CREATE TABLE fees (
    fee_id VARCHAR(20) PRIMARY KEY,
    student_id VARCHAR(20) NOT NULL,
    fee_type ENUM('tuition', 'exam', 'library', 'hostel', 'transport', 'other') NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    academic_year YEAR DEFAULT YEAR(CURDATE()),
    semester INT,
    due_date DATE NOT NULL,
    payment_date DATE,
    payment_status ENUM('pending', 'paid', 'overdue', 'waived') DEFAULT 'pending',
    payment_method ENUM('cash', 'online', 'cheque', 'bank_transfer'),
    transaction_id VARCHAR(100),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(student_id)
);

-- Library books
CREATE TABLE library_books (
    book_id VARCHAR(20) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(100) NOT NULL,
    isbn VARCHAR(20) UNIQUE,
    publisher VARCHAR(100),
    publication_year YEAR,
    category VARCHAR(50),
    total_copies INT DEFAULT 1,
    available_copies INT DEFAULT 1,
    location VARCHAR(50),
    added_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Book borrowings
CREATE TABLE book_borrowings (
    borrowing_id INT PRIMARY KEY AUTO_INCREMENT,
    book_id VARCHAR(20) NOT NULL,
    student_id VARCHAR(20) NOT NULL,
    borrow_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    status ENUM('borrowed', 'returned', 'overdue') DEFAULT 'borrowed',
    fine_amount DECIMAL(6,2) DEFAULT 0,
    renewed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (book_id) REFERENCES library_books(book_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id)
);

-- Hostel management
CREATE TABLE hostel_rooms (
    room_id VARCHAR(20) PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL,
    block VARCHAR(10) NOT NULL,
    floor INT NOT NULL,
    capacity INT DEFAULT 2,
    occupied INT DEFAULT 0,
    room_type ENUM('single', 'double', 'triple') DEFAULT 'double',
    facilities TEXT,
    monthly_rent DECIMAL(8,2),
    UNIQUE KEY unique_room (room_number, block)
);

-- Hostel allocations
CREATE TABLE hostel_allocations (
    allocation_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id VARCHAR(20) NOT NULL,
    room_id VARCHAR(20) NOT NULL,
    allocation_date DATE NOT NULL,
    expected_checkout DATE,
    actual_checkout DATE,
    status ENUM('active', 'checked_out', 'terminated') DEFAULT 'active',
    monthly_rent DECIMAL(8,2),
    security_deposit DECIMAL(8,2),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (room_id) REFERENCES hostel_rooms(room_id)
);

-- Transport routes
CREATE TABLE transport_routes (
    route_id VARCHAR(20) PRIMARY KEY,
    route_name VARCHAR(100) NOT NULL,
    start_point VARCHAR(100) NOT NULL,
    end_point VARCHAR(100) NOT NULL,
    distance_km DECIMAL(5,2),
    estimated_time TIME,
    bus_number VARCHAR(20),
    driver_name VARCHAR(100),
    driver_phone VARCHAR(15),
    fare_per_month DECIMAL(6,2)
);

-- Transport registrations
CREATE TABLE transport_registrations (
    registration_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id VARCHAR(20) NOT NULL,
    route_id VARCHAR(20) NOT NULL,
    registration_date DATE NOT NULL,
    expiry_date DATE,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    monthly_fare DECIMAL(6,2),
    pickup_point VARCHAR(100),
    drop_point VARCHAR(100),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (route_id) REFERENCES transport_routes(route_id)
);

-- Leave requests
CREATE TABLE leave_requests (
    leave_id VARCHAR(20) PRIMARY KEY,
    student_id VARCHAR(20),
    faculty_id VARCHAR(20),
    leave_type ENUM('sick', 'personal', 'emergency', 'vacation', 'other') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_by VARCHAR(20),
    approved_at TIMESTAMP NULL,
    remarks TEXT,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
    FOREIGN KEY (approved_by) REFERENCES faculty(faculty_id)
);

-- Reports/Analytics cache
CREATE TABLE report_cache (
    report_id VARCHAR(50) PRIMARY KEY,
    report_type VARCHAR(50) NOT NULL,
    parameters JSON,
    data JSON,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    INDEX idx_report_type (report_type),
    INDEX idx_expires_at (expires_at)
);

-- Audit log for tracking changes
CREATE TABLE audit_log (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(50) NOT NULL,
    record_id VARCHAR(50) NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    changed_by VARCHAR(20),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (changed_by) REFERENCES users(user_id)
);

-- Indexes for better performance
CREATE INDEX idx_students_branch_semester ON students(branch, semester);
CREATE INDEX idx_students_roll_no ON students(roll_no);
CREATE INDEX idx_faculty_department ON faculty(department);
CREATE INDEX idx_classes_schedule ON classes(schedule_day, start_time);
CREATE INDEX idx_assignments_due_date ON assignments(due_date);
CREATE INDEX idx_assignments_status ON assignments(status);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_exams_date ON exams(exam_date);
CREATE INDEX idx_fees_status ON fees(payment_status);
CREATE INDEX idx_fees_student ON fees(student_id);
CREATE INDEX idx_announcements_active ON announcements(is_active, publish_date DESC);
CREATE INDEX idx_course_materials_subject ON course_materials(subject_id);

-- Sample data insertion (optional - for testing)
-- Insert sample users
INSERT INTO users (user_id, email, password_hash, role) VALUES
('ADM001', 'admin@sahyadri.edu', '$2b$10$hashedpassword', 'admin'),
('FAC001', 'priya.menon@sahyadri.edu', '$2b$10$hashedpassword', 'faculty'),
('STU001', 'aarav.sharma@sahyadri.edu', '$2b$10$hashedpassword', 'student');

-- Insert sample subjects
INSERT INTO subjects (subject_id, name, code, department, semester, credits) VALUES
('SUB001', 'Data Structures', '21CS32', 'Computer Science', 6, 4),
('SUB002', 'Algorithms', '21CS42', 'Computer Science', 6, 4),
('SUB003', 'Digital Electronics', '21EC31', 'Electronics & Communication', 6, 4),
('SUB004', 'Thermodynamics', '22ME21', 'Mechanical Engineering', 4, 3),
('SUB005', 'Machine Learning', '21CS45', 'Computer Science', 6, 3),
('SUB006', 'Computer Networks', '21CS52', 'Computer Science', 6, 4),
('SUB007', 'Automata Theory and Computability', '21CS33', 'Computer Science', 6, 3),
('SUB008', 'Environmentals', '21EN61', 'Environmental Science', 6, 2),
('SUB009', 'Database and Management System', '21CS51', 'Computer Science', 6, 4),
('SUB010', 'Information Storage Management', '21CS62', 'Computer Science', 6, 3);

-- Insert sample students
INSERT INTO students (student_id, user_id, name, email, phone, branch, semester, section, roll_no, dob, address, father_name, mother_name, guardian_phone, admission_year, cgpa) VALUES
('STU001', 'STU001', 'Aarav Sharma', 'aarav.sharma@sahyadri.edu', '9876543210', 'Computer Science', 6, 'A', '1MS21CS001', '2003-05-15', 'Mangalore, Karnataka', 'Rajesh Sharma', 'Priya Sharma', '9876543211', 2021, 8.5),
('STU002', NULL, 'Diya Patel', 'diya.patel@sahyadri.edu', '9876543212', 'Electronics & Communication', 6, 'B', '1MS21EC025', '2003-08-22', 'Udupi, Karnataka', 'Kiran Patel', 'Meera Patel', '9876543213', 2021, 9.1),
('STU003', NULL, 'Rohan Kumar', 'rohan.kumar@sahyadri.edu', '9876543214', 'Mechanical Engineering', 4, 'A', '1MS22ME042', '2004-02-10', 'Bangalore, Karnataka', 'Suresh Kumar', 'Lakshmi Kumar', '9876543215', 2022, 7.8);

-- Insert sample faculty
INSERT INTO faculty (faculty_id, user_id, name, email, phone, department, designation, qualification, experience_years, employee_id) VALUES
('FAC001', 'FAC001', 'Dr. Priya Menon', 'priya.menon@sahyadri.edu', '9876543220', 'Computer Science', 'Associate Professor', 'PhD in Computer Science', 12, 'SAH2010001'),
('FAC002', NULL, 'Prof. Ramesh Rao', 'ramesh.rao@sahyadri.edu', '9876543221', 'Electronics & Communication', 'Professor', 'PhD in Electronics', 18, 'SAH2008002'),
('FAC003', NULL, 'Dr. Anjali Singh', 'anjali.singh@sahyadri.edu', '9876543222', 'Mechanical Engineering', 'Assistant Professor', 'PhD in Mechanical Engineering', 8, 'SAH2015003');

-- Insert sample classes
INSERT INTO classes (class_id, subject_id, faculty_id, branch, semester, section, schedule_day, start_time, end_time, room) VALUES
('CLS001', 'SUB001', 'FAC001', 'Computer Science', 6, 'A', 'Monday', '09:00:00', '10:00:00', 'CS-101'),
('CLS002', 'SUB002', 'FAC001', 'Computer Science', 6, 'A', 'Tuesday', '10:00:00', '11:00:00', 'CS-102'),
('CLS003', 'SUB003', 'FAC002', 'Electronics & Communication', 6, 'B', 'Wednesday', '11:00:00', '12:00:00', 'EC-201'),
('CLS004', 'SUB004', 'FAC003', 'Mechanical Engineering', 4, 'A', 'Thursday', '14:00:00', '15:00:00', 'ME-301');

-- Insert sample assignments
INSERT INTO assignments (assignment_id, title, description, subject_id, faculty_id, class_id, due_date, total_marks, status) VALUES
('ASG001', 'Binary Search Tree Implementation', 'Implement BST operations including insertion, deletion, and traversal', 'SUB001', 'FAC001', 'CLS001', '2025-12-01', 20, 'published'),
('ASG002', 'Dijkstra\'s Algorithm', 'Implement shortest path algorithm with visualization', 'SUB002', 'FAC001', 'CLS002', '2025-11-25', 25, 'published'),
('ASG003', 'Heat Exchanger Design', 'Design calculations for shell and tube heat exchanger', 'SUB004', 'FAC003', 'CLS004', '2025-11-30', 30, 'published');

-- Insert sample announcements
INSERT INTO announcements (announcement_id, title, content, author_id, priority, department) VALUES
('ANN001', 'Mid-Semester Examination Schedule', 'The mid-semester examinations will be conducted from December 5th to December 15th, 2025. Detailed timetable will be published soon.', 'FAC001', 'high', 'All'),
('ANN002', 'Technical Fest - TechNova 2025', 'Registrations are now open for TechNova 2025. Various events including coding competitions, hackathons, and paper presentations.', 'FAC001', 'medium', 'All'),
('ANN003', 'Library Extension Hours', 'Library hours extended till 10 PM during examination period. Additional reading rooms available.', 'FAC001', 'low', 'All');

-- Insert sample course materials
INSERT INTO course_materials (material_id, title, description, subject_id, faculty_id, file_type) VALUES
('MAT001', 'Data Structures Notes - Chapter 1', 'Introduction to Data Structures and Algorithms', 'SUB001', 'FAC001', 'pdf'),
('MAT002', 'Algorithm Analysis Guide', 'Time and Space Complexity Analysis', 'SUB002', 'FAC001', 'pdf'),
('MAT003', 'Digital Electronics Lab Manual', 'Practical experiments guide', 'SUB003', 'FAC002', 'pdf');

-- Insert sample fees
INSERT INTO fees (fee_id, student_id, fee_type, amount, academic_year, semester, due_date, payment_status) VALUES
('FEE001', 'STU001', 'tuition', 45000.00, 2025, 6, '2025-08-15', 'paid'),
('FEE002', 'STU002', 'tuition', 45000.00, 2025, 6, '2025-08-15', 'pending'),
('FEE003', 'STU003', 'tuition', 42000.00, 2025, 4, '2025-08-15', 'paid');

-- Insert sample attendance records
INSERT INTO attendance (class_id, student_id, attendance_date, status, marked_by) VALUES
('CLS001', 'STU001', '2025-11-18', 'present', 'FAC001'),
('CLS001', 'STU002', '2025-11-18', 'present', 'FAC001'),
('CLS002', 'STU001', '2025-11-19', 'absent', 'FAC001');

-- Insert sample exam
INSERT INTO exams (exam_id, title, subject_id, faculty_id, class_id, exam_date, start_time, end_time, total_marks, exam_type) VALUES
('EXM001', 'Data Structures Mid-Term', 'SUB001', 'FAC001', 'CLS001', '2025-12-05', '10:00:00', '12:00:00', 100, 'mid-term');

-- Insert sample exam results
INSERT INTO exam_results (exam_id, student_id, marks_obtained, grade, entered_by) VALUES
('EXM001', 'STU001', 85, 'A', 'FAC001'),
('EXM001', 'STU002', 92, 'S', 'FAC001');

-- Insert sample library books
INSERT INTO library_books (book_id, title, author, isbn, publisher, publication_year, category, total_copies, available_copies) VALUES
('LIB001', 'Introduction to Algorithms', 'Cormen, Leiserson, Rivest, Stein', '9780262033848', 'MIT Press', 2009, 'Computer Science', 5, 3),
('LIB002', 'Database System Concepts', 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', '9780073523323', 'McGraw-Hill', 2010, 'Computer Science', 3, 2);

-- Insert sample hostel rooms
INSERT INTO hostel_rooms (room_id, room_number, block, floor, capacity, occupied, room_type, monthly_rent) VALUES
('ROOM001', '101', 'A', 1, 2, 1, 'double', 2500.00),
('ROOM002', '102', 'A', 1, 2, 2, 'double', 2500.00);

-- Insert sample transport routes
INSERT INTO transport_routes (route_id, route_name, start_point, end_point, distance_km, estimated_time, bus_number, fare_per_month) VALUES
('RTE001', 'Mangalore Route', 'Sahyadri College', 'Mangalore City', 25.5, '01:00:00', 'MH-01-KA-1234', 1200.00),
('RTE002', 'Udupi Route', 'Sahyadri College', 'Udupi Bus Stand', 15.2, '00:45:00', 'MH-02-KA-5678', 1000.00);

-- Views for common queries
CREATE VIEW student_details AS
SELECT
    s.*,
    u.email as user_email,
    u.role,
    u.is_active
FROM students s
LEFT JOIN users u ON s.user_id = u.user_id;

CREATE VIEW faculty_details AS
SELECT
    f.*,
    u.email as user_email,
    u.role,
    u.is_active
FROM faculty f
LEFT JOIN users u ON f.user_id = u.user_id;

CREATE VIEW class_schedule AS
SELECT
    c.class_id,
    s.name as subject_name,
    s.code as subject_code,
    f.name as faculty_name,
    c.branch,
    c.semester,
    c.section,
    c.schedule_day,
    c.start_time,
    c.end_time,
    c.room
FROM classes c
JOIN subjects s ON c.subject_id = s.subject_id
JOIN faculty f ON c.faculty_id = f.faculty_id
ORDER BY c.schedule_day, c.start_time;

CREATE VIEW student_performance AS
SELECT
    s.student_id,
    s.name,
    s.roll_no,
    s.branch,
    s.semester,
    s.cgpa,
    COUNT(DISTINCT ce.class_id) as enrolled_classes,
    AVG(CASE WHEN er.marks_obtained IS NOT NULL THEN (er.marks_obtained/e.total_marks)*100 ELSE NULL END) as avg_exam_percentage,
    COUNT(CASE WHEN a.status = 'present' THEN 1 END) / COUNT(a.attendance_id) * 100 as attendance_percentage
FROM students s
LEFT JOIN class_enrollments ce ON s.student_id = ce.student_id AND ce.status = 'active'
LEFT JOIN exam_results er ON s.student_id = er.student_id
LEFT JOIN exams e ON er.exam_id = e.exam_id
LEFT JOIN attendance a ON s.student_id = a.student_id
GROUP BY s.student_id, s.name, s.roll_no, s.branch, s.semester, s.cgpa;

CREATE VIEW assignment_summary AS
SELECT
    a.assignment_id,
    a.title,
    s.name as subject_name,
    s.code as subject_code,
    f.name as faculty_name,
    c.branch,
    c.semester,
    c.section,
    a.due_date,
    a.total_marks,
    COUNT(asub.submission_id) as total_submissions,
    COUNT(CASE WHEN asub.status = 'graded' THEN 1 END) as graded_submissions,
    AVG(asub.marks_obtained) as avg_marks,
    a.status
FROM assignments a
JOIN subjects s ON a.subject_id = s.subject_id
JOIN faculty f ON a.faculty_id = f.faculty_id
JOIN classes c ON a.class_id = c.class_id
LEFT JOIN assignment_submissions asub ON a.assignment_id = asub.assignment_id
GROUP BY a.assignment_id, a.title, s.name, s.code, f.name, c.branch, c.semester, c.section, a.due_date, a.total_marks, a.status;

-- Stored procedures for common operations
DELIMITER //

CREATE PROCEDURE enroll_student_in_class(
    IN p_student_id VARCHAR(20),
    IN p_class_id VARCHAR(20)
)
BEGIN
    DECLARE class_capacity INT;
    DECLARE current_enrollments INT;

    -- Check if student is already enrolled
    IF EXISTS (SELECT 1 FROM class_enrollments WHERE student_id = p_student_id AND class_id = p_class_id) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Student is already enrolled in this class';
    ELSE
        -- Insert enrollment
        INSERT INTO class_enrollments (student_id, class_id) VALUES (p_student_id, p_class_id);
    END IF;
END //

CREATE PROCEDURE mark_attendance(
    IN p_class_id VARCHAR(20),
    IN p_student_id VARCHAR(20),
    IN p_date DATE,
    IN p_status ENUM('present', 'absent', 'late'),
    IN p_marked_by VARCHAR(20)
)
BEGIN
    INSERT INTO attendance (class_id, student_id, attendance_date, status, marked_by)
    VALUES (p_class_id, p_student_id, p_date, p_status, p_marked_by)
    ON DUPLICATE KEY UPDATE
        status = p_status,
        marked_by = p_marked_by,
        marked_at = CURRENT_TIMESTAMP;
END //

CREATE PROCEDURE calculate_cgpa(IN p_student_id VARCHAR(20))
BEGIN
    SELECT
        s.name,
        s.roll_no,
        ROUND(AVG(er.marks_obtained / e.total_marks * 10), 2) as calculated_cgpa
    FROM students s
    LEFT JOIN exam_results er ON s.student_id = er.student_id
    LEFT JOIN exams e ON er.exam_id = e.exam_id
    WHERE s.student_id = p_student_id
    GROUP BY s.student_id, s.name, s.roll_no;
END //

DELIMITER ;

-- Triggers for audit logging
DELIMITER //

CREATE TRIGGER audit_students_changes
AFTER UPDATE ON students
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, old_values, new_values, changed_by)
    VALUES ('students', NEW.student_id, 'UPDATE',
        JSON_OBJECT('name', OLD.name, 'email', OLD.email, 'cgpa', OLD.cgpa),
        JSON_OBJECT('name', NEW.name, 'email', NEW.email, 'cgpa', NEW.cgpa),
        @current_user);
END //

CREATE TRIGGER audit_assignments_changes
AFTER INSERT ON assignments
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, new_values, changed_by)
    VALUES ('assignments', NEW.assignment_id, 'INSERT',
        JSON_OBJECT('title', NEW.title, 'due_date', NEW.due_date, 'status', NEW.status),
        NEW.faculty_id);
END //

DELIMITER ;
