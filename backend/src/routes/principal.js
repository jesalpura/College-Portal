const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { authenticateToken, authorize } = require('../middleware/authMiddleware');

// POST /api/principal/meetings (Schedule roundtables - Principal only)
router.post('/meetings', authenticateToken, authorize('principal'), async (req, res) => {
  const { title, attendees, date, time } = req.body;
  if (!title || !attendees || !date || !time) {
    return res.status(400).json({ message: 'Title, attendees, date, and time are required.' });
  }

  const meetId = `meet_${Date.now()}`;
  // Save attendees array as comma-separated string in DB
  const attendeesStr = Array.isArray(attendees) ? attendees.join(', ') : attendees;

  try {
    await query(
      `INSERT INTO meetings (id, title, attendees, date, time, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [meetId, title, attendeesStr, date, time, 'SCHEDULED']
    );

    await query(
      `INSERT INTO audit_logs (id, timestamp, action, details) VALUES (?, ?, ?, ?)`,
      [`log_${Date.now()}`, new Date().toISOString(), 'Meeting Scheduled', `Principal scheduled Boardroom meeting: "${title}"`]
    );

    res.json({ message: 'Boardroom meeting scheduled successfully.', meetId });
  } catch (err) {
    console.error('Schedule meeting error:', err.message);
    res.status(500).json({ message: 'Principal boardroom scheduling failed.' });
  }
});

// GET /api/principal/meetings (Fetch meeting log with parsed arrays)
router.get('/meetings', authenticateToken, async (req, res) => {
  try {
    const meets = await query(`SELECT * FROM meetings ORDER BY date DESC, time DESC`);
    const mappedMeets = meets.map(m => ({
      id: m.id,
      title: m.title,
      attendees: typeof m.attendees === 'string' ? m.attendees.split(', ') : [],
      date: m.date,
      time: m.time,
      status: m.status
    }));
    res.json(mappedMeets);
  } catch (err) {
    console.error('Fetch meetings error:', err.message);
    res.status(500).json({ message: 'Meetings query transaction failed.' });
  }
});

// POST /api/principal/seminars (Register guest lectures - Principal only)
router.post('/seminars', authenticateToken, authorize('principal'), async (req, res) => {
  const { title, speaker, date, description } = req.body;
  if (!title || !speaker || !date) {
    return res.status(400).json({ message: 'Title, speaker, and date are required.' });
  }

  const semId = `sem_${Date.now()}`;

  try {
    await query(
      `INSERT INTO seminars (id, title, speaker, date, description, attending_principal)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [semId, title, speaker, date, description || '', 1]
    );

    res.json({ message: 'Seminar added successfully.', semId });
  } catch (err) {
    console.error('Add seminar error:', err.message);
    res.status(500).json({ message: 'Seminar registry transaction failed.' });
  }
});

// GET /api/principal/seminars (Fetch seminars mapped to camelCase)
router.get('/seminars', authenticateToken, async (req, res) => {
  try {
    const sems = await query(`SELECT * FROM seminars ORDER BY date DESC`);
    const mappedSems = sems.map(s => ({
      id: s.id,
      title: s.title,
      speaker: s.speaker,
      date: s.date,
      description: s.description,
      attendingPrincipal: !!s.attending_principal
    }));
    res.json(mappedSems);
  } catch (err) {
    console.error('Fetch seminars error:', err.message);
    res.status(500).json({ message: 'Seminars query transaction failed.' });
  }
});

// PATCH /api/principal/seminars/:id/attendance (Toggle Principal presence)
router.patch('/seminars/:id/attendance', authenticateToken, authorize('principal'), async (req, res) => {
  const semId = req.params.id;

  try {
    const sems = await query(`SELECT attending_principal FROM seminars WHERE id = ?`, [semId]);
    if (sems.length === 0) {
      return res.status(404).json({ message: 'Seminar not found.' });
    }

    const currentVal = sems[0].attending_principal;
    const newVal = currentVal ? 0 : 1;

    await query(`UPDATE seminars SET attending_principal = ? WHERE id = ?`, [newVal, semId]);
    res.json({ message: 'Principal attendance toggled successfully.', attendingPrincipal: !!newVal });
  } catch (err) {
    console.error('Toggle attendance error:', err.message);
    res.status(500).json({ message: 'Principal attendance update failed.' });
  }
});

module.exports = router;
