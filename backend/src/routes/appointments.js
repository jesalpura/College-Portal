const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

// POST /api/appointments (Request slot - Student role)
router.post('/', authenticateToken, async (req, res) => {
  const { facultyId, facultyName, purpose, date, time } = req.body;
  const studentId = req.user.id;
  const studentName = req.user.name;
  const studentDept = req.user.department;

  if (!facultyId || !facultyName || !purpose || !date || !time) {
    return res.status(400).json({ message: 'All booking fields are required.' });
  }

  const apptId = `appt_${Date.now()}`;

  try {
    // Get student enrollment number
    const studRows = await query(`SELECT enrollment_no FROM users WHERE id = ?`, [studentId]);
    const studentEnrol = studRows[0]?.enrollment_no || 'EN-UNKNOWN';

    await query(
      `INSERT INTO appointments (id, student_id, student_name, student_dept, student_enrol, faculty_id, faculty_name, purpose, date, time, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [apptId, studentId, studentName, studentDept, studentEnrol, facultyId, facultyName, purpose, date, time, 'PENDING']
    );

    // Send notification to Faculty
    const notifId = `not_${Date.now()}`;
    const msg = `New meeting appointment request from ${studentName} for ${date} at ${time}.`;
    await query(
      `INSERT INTO notifications (id, user_id, message, status, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [notifId, facultyId, msg, 'unread', new Date().toISOString()]
    );

    res.json({ message: 'Appointment requested successfully.', apptId });
  } catch (err) {
    console.error('Request appointment error:', err.message);
    res.status(500).json({ message: 'Appointment scheduling transaction failed.' });
  }
});

// GET /api/appointments (Fetch slot ledger - filtered by role and mapped to camelCase)
router.get('/', authenticateToken, async (req, res) => {
  const { id, role } = req.user;

  try {
    let sql = 'SELECT * FROM appointments ORDER BY date DESC, time DESC';
    let params = [];

    if (role === 'student') {
      sql = 'SELECT * FROM appointments WHERE student_id = ? ORDER BY date DESC, time DESC';
      params = [id];
    } else if (role === 'faculty') {
      sql = 'SELECT * FROM appointments WHERE faculty_id = ? ORDER BY date DESC, time DESC';
      params = [id];
    }

    const appts = await query(sql, params);
    const mappedAppts = appts.map(appt => ({
      id: appt.id,
      studentId: appt.student_id,
      studentName: appt.student_name,
      studentDept: appt.student_dept,
      studentEnrol: appt.student_enrol,
      facultyId: appt.faculty_id,
      facultyName: appt.faculty_name,
      purpose: appt.purpose,
      date: appt.date,
      time: appt.time,
      status: appt.status
    }));

    res.json(mappedAppts);
  } catch (err) {
    console.error('Fetch appointments error:', err.message);
    res.status(500).json({ message: 'Appointments querying transaction failed.' });
  }
});

// PATCH /api/appointments/:id (Confirm/Decline slot - Faculty role)
router.patch('/:id', authenticateToken, async (req, res) => {
  const apptId = req.params.id;
  const { status } = req.body; // 'ALLOWED' | 'DECLINED'

  if (!status || !['ALLOWED', 'DECLINED'].includes(status)) {
    return res.status(400).json({ message: 'Valid status update is required.' });
  }

  try {
    const appts = await query(`SELECT * FROM appointments WHERE id = ?`, [apptId]);
    if (appts.length === 0) {
      return res.status(404).json({ message: 'Appointment booking not found.' });
    }

    const appt = appts[0];

    await query(`UPDATE appointments SET status = ? WHERE id = ?`, [status, apptId]);

    // Notify Student
    const notifId = `not_${Date.now()}`;
    const resultWord = status === 'ALLOWED' ? 'ACCEPTED' : 'DECLINED';
    const msg = `Your appointment request with ${appt.faculty_name} on ${appt.date} was ${resultWord}.`;
    await query(
      `INSERT INTO notifications (id, user_id, message, status, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [notifId, appt.student_id, msg, 'unread', new Date().toISOString()]
    );

    res.json({ message: `Appointment status updated to ${status}.` });
  } catch (err) {
    console.error('Update appointment status error:', err.message);
    res.status(500).json({ message: 'Appointment state transition transaction failed.' });
  }
});

module.exports = router;
