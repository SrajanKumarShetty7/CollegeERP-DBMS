// Example Node/Express backend API for marks management

const express = require('express');
const router = express.Router();

// Middleware to authenticate user and set req.userId
function authenticate(req, res, next) {
  // Implement proper auth and set req.userId and req.userRole
  next();
}

// Assume DB connection pool `db` is available

// GET /marks?exam_id=1  - get all marks for an exam
router.get('/marks', authenticate, async (req, res) => {
  try {
    const examId = req.query.exam_id;
    if (!examId) return res.status(400).json({ error: 'exam_id query parameter required' });

    // Fetch marks joined with student info
    const marksRows = await db.query(
      `SELECT m.student_id, m.marks_obtained, s.full_name, s.roll_no 
       FROM marks m 
       INNER JOIN students s ON m.student_id = s.student_id
       WHERE m.exam_name = ?`,  // Assuming exam_name corresponds to exam ID or passed in req
      [examId]
    );

    res.json(marksRows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /marks  - save multiple marks records
router.post('/marks', authenticate, async (req, res) => {
  try {
    const marksData = req.body; // Expect array of { exam_id, student_id, marks_obtained }
    if (!Array.isArray(marksData)) {
      return res.status(400).json({ error: 'Invalid input, expected array of marks' });
    }

    // Perform inserts/updates for each record
    for (const mark of marksData) {
      const { exam_id, student_id, marks_obtained } = mark;

      // Upsert query to insert or update marks
      await db.query(
        `INSERT INTO marks (student_id, exam_name, marks_obtained, recorded_by)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained), recorded_on = CURRENT_TIMESTAMP`,
         [student_id, exam_id, marks_obtained, req.userId]
      );
    }

    res.json({ success: true, message: 'Marks saved successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
