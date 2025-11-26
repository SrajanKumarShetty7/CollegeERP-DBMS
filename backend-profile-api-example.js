// Example Node/Express backend routes for user profile

const express = require('express');
const router = express.Router();

// Middleware to authenticate user and set req.userId
function authenticate(req, res, next) {
  // Extract token from header, verify it, set req.userId
  next();
}

// Assume DB connection pool `db` is available

// Get current user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    // Fetch user info from users, faculty or students based on role
    const userRows = await db.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    if (userRows.length === 0) return res.status(404).json({ error: 'User not found' });
    const user = userRows[0];

    let profileData;
    if (user.role === 'faculty') {
      const facultyRows = await db.query('SELECT * FROM faculty WHERE user_id = ?', [userId]);
      profileData = facultyRows[0];
    } else if (user.role === 'student') {
      const studentRows = await db.query('SELECT * FROM students WHERE user_id = ?', [userId]);
      profileData = studentRows[0];
    } else {
      profileData = user;
    }
    res.json({ user, profileData });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const userId = req.userId;
    const { name, phone, department, ...rest } = req.body;

    // Update users table basics
    await db.query('UPDATE users SET name = ?, phone = ? WHERE user_id = ?', [name, phone, userId]);

    // Update faculty or student accordingly
    const userRows = await db.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    if (userRows.length === 0) return res.status(404).json({ error: 'User not found' });
    const user = userRows[0];

    if (user.role === 'faculty') {
      await db.query('UPDATE faculty SET full_name = ?, phone = ?, department = ? WHERE user_id = ?', 
        [name, phone, department, userId]);
    } else if (user.role === 'student') {
      await db.query('UPDATE students SET full_name = ?, phone = ?, branch = ? WHERE user_id = ?', 
        [name, phone, department, userId]); // example mapping department->branch
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
