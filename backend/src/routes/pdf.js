const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { authenticateToken, authorize } = require('../middleware/authMiddleware');

// GET /api/pdf/template (Get active printable form configuration)
router.get('/template', authenticateToken, async (req, res) => {
  try {
    const templates = await query(`SELECT * FROM pdf_templates WHERE is_active = 1`);
    if (templates.length === 0) {
      return res.status(404).json({ message: 'No active PDF template configuration deployed.' });
    }
    res.json(templates[0]);
  } catch (err) {
    console.error('Fetch template error:', err.message);
    res.status(500).json({ message: 'PDF template query failed.' });
  }
});

// POST /api/pdf/upload (Simulated uploader - Admin only)
router.post('/upload', authenticateToken, authorize('admin'), async (req, res) => {
  const { name, size } = req.body;
  if (!name || !size) {
    return res.status(400).json({ message: 'File name and file size are required.' });
  }

  const templateId = `pdf_${Date.now()}`;
  const uploadedAt = new Date().toISOString();
  const uploadedBy = `${req.user.name} (Admin)`;

  try {
    // De-activate old templates
    await query(`UPDATE pdf_templates SET is_active = 0`);

    // Insert new template
    await query(
      `INSERT INTO pdf_templates (id, name, size, uploaded_at, uploaded_by, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [templateId, name, size, uploadedAt, uploadedBy, 1]
    );

    // Write audit log entry
    await query(
      `INSERT INTO audit_logs (id, timestamp, action, details) VALUES (?, ?, ?, ?)`,
      [`log_${Date.now()}`, uploadedAt, 'PDF Form Deployed', `Admin uploaded new template: "${name}" (${size})`]
    );

    res.json({
      message: 'PDF template uploaded and deployed successfully.',
      template: { id: templateId, name, size, uploadedAt, uploadedBy, isActive: 1 }
    });
  } catch (err) {
    console.error('Upload template error:', err.message);
    res.status(500).json({ message: 'PDF template configuration failed.' });
  }
});

module.exports = router;
