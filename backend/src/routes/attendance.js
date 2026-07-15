const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { authenticateToken, authorize } = require('../middleware/authMiddleware');

// POST /api/attendance/submit (Mark/Update class attendance session & records)
router.post('/submit', authenticateToken, authorize('faculty'), async (req, res) => {
  const { subjectId, date, lectureNo, studentRecords } = req.body;
  const facultyId = req.user.id;

  if (!subjectId || !date || !lectureNo || !studentRecords || !studentRecords.length) {
    return res.status(400).json({ message: 'Subject, date, lecture no, and records list are required.' });
  }

  try {
    // 1. Check if a session already exists
    const existingSessions = await query(
      `SELECT id FROM attendance_sessions 
       WHERE subject_id = ? AND date = ? AND lecture_no = ?`,
      [subjectId, date, Number(lectureNo)]
    );

    let sessionId;
    if (existingSessions.length > 0) {
      sessionId = existingSessions[0].id;
      // Clear old records for this session to overwrite them
      await query(`DELETE FROM attendance_records WHERE session_id = ?`, [sessionId]);
    } else {
      sessionId = `sess_${Date.now()}`;
      await query(
        `INSERT INTO attendance_sessions (id, subject_id, faculty_id, date, lecture_no)
         VALUES (?, ?, ?, ?, ?)`,
        [sessionId, subjectId, facultyId, date, Number(lectureNo)]
      );
    }

    // 2. Insert new records
    for (let i = 0; i < studentRecords.length; i++) {
      const rec = studentRecords[i];
      const recordId = `rec_${Date.now()}_${i}`;
      await query(
        `INSERT INTO attendance_records (id, session_id, student_id, status)
         VALUES (?, ?, ?, ?)`,
        [recordId, sessionId, rec.studentId, rec.status]
      );

      // If ABSENT, notify the student
      if (rec.status === 'ABSENT') {
        const notifId = `not_abs_${Date.now()}_${i}`;
        const msg = `You were marked ABSENT for subject session code ${subjectId} on ${date}.`;
        await query(
          `INSERT INTO notifications (id, user_id, message, status, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          [notifId, rec.studentId, msg, 'unread', new Date().toISOString()]
        );
      }
    }

    // 3. Log auditing transaction
    await query(
      `INSERT INTO audit_logs (id, timestamp, action, details) VALUES (?, ?, ?, ?)`,
      [`log_${Date.now()}`, new Date().toISOString(), 'Attendance Submitted', `Faculty ${req.user.name} submitted attendance for session ${sessionId}`]
    );

    res.json({ message: 'Attendance records registered successfully.', sessionId });
  } catch (err) {
    console.error('Submit attendance error:', err.message);
    res.status(500).json({ message: 'Attendance submission transaction failed.' });
  }
});

// GET /api/attendance/my (Fetch logged stats for active Student)
router.get('/my', authenticateToken, authorize('student'), async (req, res) => {
  const studentId = req.user.id;
  const dept = req.user.department;

  try {
    // 1. Fetch subjects in student's department/semester
    const student = await query(`SELECT semester FROM users WHERE id = ?`, [studentId]);
    const semester = student[0]?.semester || 'Semester 5';
    
    const subs = await query(
      `SELECT * FROM subjects WHERE department = ? AND semester = ?`,
      [dept, semester]
    );

    let totalSessions = 0;
    let totalPresent = 0;

    const subjectsStats = [];

    for (const sub of subs) {
      const sessions = await query(`SELECT id FROM attendance_sessions WHERE subject_id = ?`, [sub.id]);
      const sessionIds = sessions.map(s => s.id);

      let presentCount = 0;
      let totalCount = 0;

      if (sessionIds.length > 0) {
        // Build placeholders for SQL IN query
        const placeholders = sessionIds.map(() => '?').join(',');
        const recs = await query(
          `SELECT status FROM attendance_records 
           WHERE student_id = ? AND session_id IN (${placeholders})`,
          [studentId, ...sessionIds]
        );
        totalCount = recs.length;
        presentCount = recs.filter(r => r.status === 'PRESENT').length;
      }

      const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

      totalSessions += totalCount;
      totalPresent += presentCount;

      subjectsStats.push({
        id: sub.id,
        name: sub.name,
        code: sub.code,
        total: totalCount,
        present: presentCount,
        absent: totalCount - presentCount,
        percentage
      });
    }

    const overallPercentage = totalSessions > 0 ? Math.round((totalPresent / totalSessions) * 100) : 100;

    res.json({
      overallPercentage,
      subjects: subjectsStats,
      totalSessions,
      totalPresent
    });
  } catch (err) {
    console.error('Fetch student attendance error:', err.message);
    res.status(500).json({ message: 'Attendance retrieval transaction failed.' });
  }
});

module.exports = router;
