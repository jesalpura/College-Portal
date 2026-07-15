const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { query } = require('./config/db');

const authRouter = require('./routes/auth');
const applicationsRouter = require('./routes/applications');
const approvalsRouter = require('./routes/approvals');
const attendanceRouter = require('./routes/attendance');
const appointmentsRouter = require('./routes/appointments');
const principalRouter = require('./routes/principal');
const pdfRouter = require('./routes/pdf');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploads directory statically for document previewing
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Mount API routers
app.use('/api/auth', authRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/approvals', approvalsRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/principal', principalRouter);
app.use('/api/pdf', pdfRouter);

// GET /api/admin/logs (Security audit log list)
app.get('/api/admin/logs', async (req, res) => {
  try {
    const logs = await query(`SELECT * FROM audit_logs ORDER BY timestamp DESC`);
    res.json(logs);
  } catch (err) {
    console.error('Fetch logs error:', err.message);
    res.status(500).json({ message: 'Audit logs query transaction failed.' });
  }
});

// GET /api/admin/users (Get users list)
app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await query(`SELECT * FROM users ORDER BY role, name`);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Users lookup failed.' });
  }
});

// POST /api/admin/users (Create user)
app.post('/api/admin/users', async (req, res) => {
  const { name, email, role, department } = req.body;
  if (!name || !email || !role) {
    return res.status(400).json({ message: 'Name, email, and role are required.' });
  }

  const userId = `user_${Date.now()}`;
  const mockPasswordHash = '$2a$10$2H0QjC68Jt5Dfe5vEwZ2v.0O1045FmK1z/d/Q3q89/Wq1yXlYxHnC'; // hash of 'password123'

  try {
    await query(
      `INSERT INTO users (id, name, email, role, department, enrollment_no, semester, phone, password_hash, rank)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, 
        name, 
        email, 
        role, 
        department || 'Computer Science',
        role === 'student' ? `EN${Math.floor(1000 + Math.random() * 9000)}` : null,
        role === 'student' ? 'Semester 1' : null,
        role === 'student' ? '+1 555-0000' : null,
        mockPasswordHash,
        role === 'faculty' ? 'Assistant Professor' : null
      ]
    );

    res.json({ message: 'User account created successfully.', userId });
  } catch (err) {
    console.error('Create user error:', err.message);
    res.status(500).json({ message: 'User account creation transaction failed.' });
  }
});

// DELETE /api/admin/users/:id (Remove user)
app.delete('/api/admin/users/:id', async (req, res) => {
  const userId = req.params.id;
  try {
    await query(`DELETE FROM users WHERE id = ?`, [userId]);
    res.json({ message: 'User account deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Delete user transaction failed.' });
  }
});

// Root endpoint status check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start Express server listening
app.listen(PORT, () => {
  console.log(`DSSAMS Backend Server listening on port ${PORT}`);
});
