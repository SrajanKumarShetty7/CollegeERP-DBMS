import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import dotenv from 'dotenv';
import marksRouter from './backend-marks-api-example.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Shetty@12345',
  database: process.env.DB_NAME || 'sahyadri_erp'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// API Routes
app.use('/api', marksRouter);

// Login endpoint - DUMMY MODE: Accepts any credentials for testing
app.post('/api/login', (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Email, password, and role are required' });
  }

  // Validate role
  if (!['student', 'faculty', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role. Must be student, faculty, or admin' });
  }

  // DUMMY MODE: Accept any credentials and return dummy user data
  console.log(`[DUMMY LOGIN] ${role} login attempt with email: ${email}`);

  let userResponse = {
    id: role === 'student' ? 1001 : role === 'faculty' ? 2001 : 3001,
    email: email,
    role: role,
  };

  // Generate dummy data based on role
  if (role === 'admin') {
    userResponse.name = email.split('@')[0] || 'Admin User';
    userResponse.department = null;
  } else if (role === 'student') {
    userResponse.name = email.split('@')[0] || 'Student User';
    userResponse.roll_no = 'S' + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    userResponse.branch = 'CSE';
    userResponse.semester = 3;
    userResponse.section = 'A';
    userResponse.department = 'Computer Science';
  } else if (role === 'faculty') {
    userResponse.name = email.split('@')[0] || 'Faculty User';
    userResponse.designation = 'Professor';
    userResponse.faculty_code = 'F' + Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    userResponse.department = 'Computer Science';
  }

  // Always return success in dummy mode
  res.json({
    success: true,
    user: userResponse
  });
});

// Get courses
app.get('/api/courses', (req, res) => {
  const query = `
    SELECT s.subject_id, s.subject_code, s.subject_name, s.credits, s.semester, s.branch,
           f.full_name as faculty_name, f.faculty_id
    FROM subjects s
    LEFT JOIN faculty_subject fs ON s.subject_id = fs.subject_id
    LEFT JOIN faculty f ON fs.faculty_id = f.faculty_id
    ORDER BY s.subject_code
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Courses error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Get dashboard stats
app.get('/api/dashboard/stats', (req, res) => {
  const queries = {
    totalCourses: 'SELECT COUNT(*) as count FROM subjects',
    activeCourses: 'SELECT COUNT(*) as count FROM subjects WHERE semester > 0',
    totalEnrollments: 'SELECT COUNT(*) as count FROM students'
  };

  const stats = {};

  const executeQueries = (queries, callback) => {
    const keys = Object.keys(queries);
    let completed = 0;

    keys.forEach(key => {
      db.query(queries[key], (err, results) => {
        if (err) {
          console.error(`${key} error:`, err);
          stats[key] = 0;
        } else {
          stats[key] = results[0].count;
        }

        completed++;
        if (completed === keys.length) {
          callback(stats);
        }
      });
    });
  };

  executeQueries(queries, (stats) => {
    res.json({
      totalCourses: stats.totalCourses,
      activeCourses: stats.activeCourses,
      totalEnrollments: stats.totalEnrollments
    });
  });
});

// Get announcements
app.get('/api/announcements', (req, res) => {
  const query = `
    SELECT a.*, a.author as author_name
    FROM announcements a
    ORDER BY a.date DESC, a.created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Announcements error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Get assignments
app.get('/api/assignments', (req, res) => {
  const { student_id } = req.query;

  let query = `
    SELECT a.*, s.subject_name, s.subject_code, f.full_name as assigned_by_name
    FROM assignments a
    JOIN subjects s ON a.subject_id = s.subject_id
    LEFT JOIN faculty f ON a.assigned_by = f.faculty_id
  `;

  const params = [];
  if (student_id) {
    query += ` WHERE EXISTS (
      SELECT 1 FROM class_enrollments ce 
      JOIN classes c ON ce.class_id = c.class_id
      WHERE ce.student_id = ? AND c.semester = s.semester AND c.branch = s.branch
    )`;
    params.push(student_id);
  }

  query += ' ORDER BY a.due_date ASC';

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Assignments error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Get attendance
app.get('/api/attendance', (req, res) => {
  const { student_id, subject_id, class_date } = req.query;

  let query = `
    SELECT a.*, s.subject_name, s.subject_code, st.full_name as student_name, st.roll_no,
           f.full_name as recorded_by_name, DATE_FORMAT(a.class_date, '%Y-%m-%d') as date_formatted
    FROM attendance a
    LEFT JOIN subjects s ON a.subject_id = s.subject_id
    LEFT JOIN students st ON a.student_id = st.student_id
    LEFT JOIN faculty f ON a.recorded_by = f.faculty_id
    WHERE 1=1
  `;

  const params = [];

  if (student_id) {
    query += ' AND a.student_id = ?';
    params.push(student_id);
  }

  if (subject_id) {
    query += ' AND a.subject_id = ?';
    params.push(subject_id);
  }

  if (class_date) {
    query += ' AND a.class_date = ?';
    params.push(class_date);
  }

  query += ' ORDER BY a.class_date DESC, st.roll_no';

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Attendance error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Get students for a subject/class (for marking attendance)
app.get('/api/attendance/students', (req, res) => {
  const { subject_id, semester, branch, section } = req.query;

  let query = `
    SELECT s.student_id, s.roll_no, s.full_name, s.branch, s.semester, s.section
    FROM students s
    WHERE 1=1
  `;

  const params = [];

  if (semester) {
    query += ' AND s.semester = ?';
    params.push(semester);
  }

  if (branch) {
    query += ' AND s.branch = ?';
    params.push(branch);
  }

  if (section) {
    query += ' AND s.section = ?';
    params.push(section);
  }

  query += ' ORDER BY s.roll_no';

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Get students error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Mark attendance (bulk - for multiple students)
app.post('/api/attendance/mark', (req, res) => {
  const { subject_id, class_date, attendance_records, recorded_by } = req.body;

  if (!subject_id || !class_date || !attendance_records || !Array.isArray(attendance_records)) {
    return res.status(400).json({ error: 'Subject ID, date, and attendance records are required' });
  }

  if (!recorded_by) {
    return res.status(400).json({ error: 'Faculty ID (recorded_by) is required' });
  }

  if (attendance_records.length === 0) {
    return res.status(400).json({ error: 'No attendance records provided' });
  }

  let completed = 0;
  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  // Process each attendance record
  attendance_records.forEach((record) => {
    const { student_id, status } = record;

    if (!student_id || !status) {
      errorCount++;
      completed++;
      if (completed === attendance_records.length) {
        res.json({
          success: successCount > 0,
          message: `Attendance marked for ${successCount} students${errorCount > 0 ? `, ${errorCount} errors` : ''}`,
          successCount,
          errorCount,
          errors
        });
      }
      return;
    }

    // Use INSERT ... ON DUPLICATE KEY UPDATE to handle duplicates
    const query = `
      INSERT INTO attendance (student_id, subject_id, class_date, status, recorded_by)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        status = VALUES(status),
        recorded_by = VALUES(recorded_by),
        recorded_on = CURRENT_TIMESTAMP
    `;

    db.query(query, [student_id, subject_id, class_date, status, recorded_by], (err, result) => {
      completed++;
      
      if (err) {
        console.error(`Attendance error for student ${student_id}:`, err);
        errorCount++;
        errors.push(`Student ${student_id}: ${err.message}`);
      } else {
        successCount++;
      }

      // If all records processed, send response
      if (completed === attendance_records.length) {
        res.json({
          success: successCount > 0,
          message: `Attendance marked for ${successCount} students${errorCount > 0 ? `, ${errorCount} errors` : ''}`,
          successCount,
          errorCount,
          errors: errors.length > 0 ? errors : undefined
        });
      }
    });
  });
});

// Get attendance statistics
app.get('/api/attendance/stats', (req, res) => {
  const { subject_id, student_id, start_date, end_date } = req.query;

  let query = `
    SELECT 
      COUNT(*) as total_classes,
      COUNT(CASE WHEN status = 'Present' THEN 1 END) as present_count,
      COUNT(CASE WHEN status = 'Absent' THEN 1 END) as absent_count,
      COUNT(CASE WHEN status = 'Late' THEN 1 END) as late_count,
      ROUND(COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0 / COUNT(*), 2) as attendance_percentage
    FROM attendance
    WHERE 1=1
  `;

  const params = [];

  if (subject_id) {
    query += ' AND subject_id = ?';
    params.push(subject_id);
  }

  if (student_id) {
    query += ' AND student_id = ?';
    params.push(student_id);
  }

  if (start_date) {
    query += ' AND class_date >= ?';
    params.push(start_date);
  }

  if (end_date) {
    query += ' AND class_date <= ?';
    params.push(end_date);
  }

  db.query(query, params, (err, results) => {
    if (err) {
      console.error('Attendance stats error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results[0] || { total_classes: 0, present_count: 0, absent_count: 0, late_count: 0, attendance_percentage: 0 });
  });
});

// Get students
app.get('/api/students', (req, res) => {
  const query = `
    SELECT s.*, u.role
    FROM students s
    LEFT JOIN users u ON s.user_id = u.user_id
    ORDER BY s.full_name
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Students error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Get faculty
app.get('/api/faculty', (req, res) => {
  const query = `
    SELECT f.*, u.role
    FROM faculty f
    LEFT JOIN users u ON f.user_id = u.user_id
    ORDER BY f.full_name
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error('Faculty error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json(results);
  });
});

// Add course
app.post('/api/courses', (req, res) => {
  const { subject_code, subject_name, credits, semester, branch, faculty_id } = req.body;

  if (!subject_code || !subject_name) {
    return res.status(400).json({ error: 'Subject code and name are required' });
  }

  const query = 'INSERT INTO subjects (subject_code, subject_name, credits, semester, branch) VALUES (?, ?, ?, ?, ?)';

  db.query(query, [subject_code, subject_name, credits || 0, semester || 1, branch || 'Computer Science'], (err, result) => {
    if (err) {
      console.error('Add course error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    // If faculty_id provided, link faculty to subject
    if (faculty_id && result.insertId) {
      const linkQuery = 'INSERT INTO faculty_subject (faculty_id, subject_id) VALUES (?, ?)';
      db.query(linkQuery, [faculty_id, result.insertId], (linkErr) => {
        if (linkErr) {
          console.error('Link faculty error:', linkErr);
        }
      });
    }

    res.json({ success: true, courseId: result.insertId });
  });
});

// Update course
app.put('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const { subject_code, subject_name, credits, semester, branch } = req.body;

  const query = 'UPDATE subjects SET subject_code = ?, subject_name = ?, credits = ?, semester = ?, branch = ? WHERE subject_id = ?';

  db.query(query, [subject_code, subject_name, credits, semester, branch, id], (err, result) => {
    if (err) {
      console.error('Update course error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Course updated successfully' });
  });
});

// Delete course
app.delete('/api/courses/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM subjects WHERE subject_id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Delete course error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Course deleted successfully' });
  });
});

// Add student
app.post('/api/students', (req, res) => {
  const { roll_no, full_name, email, phone, branch, semester, section, dob, address, father_name, mother_name, guardian_phone, admission_year, cgpa, password } = req.body;

  if (!roll_no || !full_name || !email) {
    return res.status(400).json({ error: 'Roll number, name, and email are required' });
  }

  // First create user account
  const userQuery = 'INSERT INTO users (email, password, role) VALUES (?, ?, ?)';
  db.query(userQuery, [email, password || 'student123', 'student'], (userErr, userResult) => {
    if (userErr) {
      console.error('Create user error:', userErr);
      return res.status(500).json({ error: 'Database error', details: userErr.message });
    }

    const userId = userResult.insertId;

    // Then create student record
    const studentQuery = `INSERT INTO students (user_id, roll_no, full_name, email, phone, branch, semester, section, dob, address, father_name, mother_name, guardian_phone, admission_year, cgpa) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(studentQuery, [
      userId, roll_no, full_name, email, phone || null, branch || 'Computer Science', 
      semester || 1, section || 'A', dob || null, address || null, 
      father_name || null, mother_name || null, guardian_phone || null, 
      admission_year || new Date().getFullYear(), cgpa || null
    ], (studentErr, studentResult) => {
      if (studentErr) {
        // Rollback user creation if student creation fails
        db.query('DELETE FROM users WHERE user_id = ?', [userId]);
        console.error('Create student error:', studentErr);
        return res.status(500).json({ error: 'Database error', details: studentErr.message });
      }

      res.json({ success: true, studentId: studentResult.insertId, userId: userId });
    });
  });
});

// Update student
app.put('/api/students/:id', (req, res) => {
  const { id } = req.params;
  const { full_name, email, phone, branch, semester, section, cgpa } = req.body;

  const query = 'UPDATE students SET full_name = ?, email = ?, phone = ?, branch = ?, semester = ?, section = ?, cgpa = ? WHERE student_id = ?';

  db.query(query, [full_name, email, phone, branch, semester, section, cgpa, id], (err, result) => {
    if (err) {
      console.error('Update student error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Student updated successfully' });
  });
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
  const { id } = req.params;

  // Get user_id first
  db.query('SELECT user_id FROM students WHERE student_id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(500).json({ error: 'Student not found' });
    }

    const userId = results[0].user_id;

    // Delete student
    db.query('DELETE FROM students WHERE student_id = ?', [id], (delErr) => {
      if (delErr) {
        return res.status(500).json({ error: 'Database error', details: delErr.message });
      }

      // Delete user if exists
      if (userId) {
        db.query('DELETE FROM users WHERE user_id = ?', [userId]);
      }

      res.json({ success: true, message: 'Student deleted successfully' });
    });
  });
});

// Add faculty
app.post('/api/faculty', (req, res) => {
  const { faculty_code, full_name, email, phone, department, designation, password } = req.body;

  if (!faculty_code || !full_name || !email) {
    return res.status(400).json({ error: 'Faculty code, name, and email are required' });
  }

  // First create user account
  const userQuery = 'INSERT INTO users (email, password, role) VALUES (?, ?, ?)';
  db.query(userQuery, [email, password || 'faculty123', 'faculty'], (userErr, userResult) => {
    if (userErr) {
      console.error('Create user error:', userErr);
      return res.status(500).json({ error: 'Database error', details: userErr.message });
    }

    const userId = userResult.insertId;

    // Then create faculty record
    const facultyQuery = 'INSERT INTO faculty (user_id, faculty_code, full_name, email, phone, department, designation) VALUES (?, ?, ?, ?, ?, ?, ?)';

    db.query(facultyQuery, [userId, faculty_code, full_name, email, phone || null, department || 'Computer Science', designation || 'Assistant Professor'], (facultyErr, facultyResult) => {
      if (facultyErr) {
        // Rollback user creation if faculty creation fails
        db.query('DELETE FROM users WHERE user_id = ?', [userId]);
        console.error('Create faculty error:', facultyErr);
        return res.status(500).json({ error: 'Database error', details: facultyErr.message });
      }

      res.json({ success: true, facultyId: facultyResult.insertId, userId: userId });
    });
  });
});

// Update faculty
app.put('/api/faculty/:id', (req, res) => {
  const { id } = req.params;
  const { full_name, email, phone, department, designation } = req.body;

  const query = 'UPDATE faculty SET full_name = ?, email = ?, phone = ?, department = ?, designation = ? WHERE faculty_id = ?';

  db.query(query, [full_name, email, phone, department, designation, id], (err, result) => {
    if (err) {
      console.error('Update faculty error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Faculty updated successfully' });
  });
});

// Delete faculty
app.delete('/api/faculty/:id', (req, res) => {
  const { id } = req.params;

  // Get user_id first
  db.query('SELECT user_id FROM faculty WHERE faculty_id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(500).json({ error: 'Faculty not found' });
    }

    const userId = results[0].user_id;

    // Delete faculty
    db.query('DELETE FROM faculty WHERE faculty_id = ?', [id], (delErr) => {
      if (delErr) {
        return res.status(500).json({ error: 'Database error', details: delErr.message });
      }

      // Delete user if exists
      if (userId) {
        db.query('DELETE FROM users WHERE user_id = ?', [userId]);
      }

      res.json({ success: true, message: 'Faculty deleted successfully' });
    });
  });
});

// Add assignment
app.post('/api/assignments', (req, res) => {
  const { assignment_code, title, description, subject_id, assigned_by, assigned_date, due_date, max_marks } = req.body;

  if (!assignment_code || !title || !subject_id) {
    return res.status(400).json({ error: 'Assignment code, title, and subject are required' });
  }

  const query = `INSERT INTO assignments (assignment_code, title, description, subject_id, assigned_by, assigned_date, due_date, max_marks) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(query, [
    assignment_code, title, description || null, subject_id, assigned_by || null,
    assigned_date || new Date().toISOString().split('T')[0], 
    due_date || null, max_marks || 100
  ], (err, result) => {
    if (err) {
      console.error('Add assignment error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, assignmentId: result.insertId });
  });
});

// Update assignment
app.put('/api/assignments/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, due_date, max_marks } = req.body;

  const query = 'UPDATE assignments SET title = ?, description = ?, due_date = ?, max_marks = ? WHERE assignment_id = ?';

  db.query(query, [title, description, due_date, max_marks, id], (err, result) => {
    if (err) {
      console.error('Update assignment error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Assignment updated successfully' });
  });
});

// Delete assignment
app.delete('/api/assignments/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM assignments WHERE assignment_id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Delete assignment error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Assignment deleted successfully' });
  });
});

// Add announcement
app.post('/api/announcements', (req, res) => {
  const { ann_code, title, content, date, author, priority, department } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const query = `INSERT INTO announcements (ann_code, title, content, date, author, priority, department) 
                  VALUES (?, ?, ?, ?, ?, ?, ?)`;

  db.query(query, [
    ann_code || `ANN${Date.now()}`, title, content, 
    date || new Date().toISOString().split('T')[0], 
    author || 'Admin', priority || 'Normal', department || 'All'
  ], (err, result) => {
    if (err) {
      console.error('Add announcement error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, announcementId: result.insertId });
  });
});

// Update announcement
app.put('/api/announcements/:id', (req, res) => {
  const { id } = req.params;
  const { title, content, date, priority, department } = req.body;

  const query = 'UPDATE announcements SET title = ?, content = ?, date = ?, priority = ?, department = ? WHERE announcement_id = ?';

  db.query(query, [title, content, date, priority, department, id], (err, result) => {
    if (err) {
      console.error('Update announcement error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Announcement updated successfully' });
  });
});

// Delete announcement
app.delete('/api/announcements/:id', (req, res) => {
  const { id } = req.params;

  const query = 'DELETE FROM announcements WHERE announcement_id = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Delete announcement error:', err);
      return res.status(500).json({ error: 'Database error', details: err.message });
    }

    res.json({ success: true, message: 'Announcement deleted successfully' });
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
