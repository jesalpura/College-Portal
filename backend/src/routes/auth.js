const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

const JWT_SECRET = process.env.JWT_SECRET || 'DSSAMS_JWT_SUPER_SECRET_KEY_2026';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const users = await query(`SELECT * FROM users WHERE email = ?`, [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name, department: user.department },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Don't send password hash back
    const { password_hash, ...userResponse } = user;

    res.json({
      token,
      user: userResponse
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server login transaction failed.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const users = await query(`SELECT * FROM users WHERE id = ?`, [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User profile not found.' });
    }

    const { password_hash, ...userResponse } = users[0];
    res.json(userResponse);
  } catch (err) {
    console.error('Fetch me error:', err.message);
    res.status(500).json({ message: 'Profile retrieval transaction failed.' });
  }
});

module.exports = router;
