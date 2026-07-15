const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { query } = require('../config/db');
const { authenticateToken, authorize } = require('../middleware/authMiddleware');

// Storage configuration for document uploads
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// POST /api/applications (Apply for Certificate)
router.post('/', authenticateToken, authorize('student'), upload.array('documents'), async (req, res) => {
  const { serviceType, remarks } = req.body;
  const studentId = req.user.id;
  const studentName = req.user.name;
  const department = req.user.department;

  if (!serviceType) {
    return res.status(400).json({ message: 'Service type is required.' });
  }

  const appId = `app_${Date.now()}`;
  const createdAt = new Date().toISOString();

  try {
    // 1. Insert Application
    await query(
      `INSERT INTO applications (id, student_id, student_name, department, service_type, status, current_stage, created_at, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [appId, studentId, studentName, department, serviceType, 'Pending HOD Approval', 'HOD Approval', createdAt, remarks || '']
    );

    // 2. Insert Submission History
    const historyId = `hist_${Date.now()}`;
    await query(
      `INSERT INTO history (id, application_id, step, status, date, actor, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [historyId, appId, 'Submission', 'Completed', createdAt, studentName, remarks || `Applied for ${serviceType}`]
    );

    // 3. Handle File Attachments
    const documentsResponse = [];
    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const docId = `doc_${appId}_${i}`;
        const relativePath = `/uploads/${file.filename}`;
        const fileSize = `${Math.round(file.size / 1024)} KB`;

        await query(
          `INSERT INTO documents (id, application_id, name, path, size)
           VALUES (?, ?, ?, ?, ?)`,
          [docId, appId, file.originalname, relativePath, fileSize]
        );

        documentsResponse.push({ id: docId, name: file.originalname, path: relativePath, size: fileSize });
      }
    }

    // 4. Send notification to department HOD
    const hodRows = await query(`SELECT id FROM users WHERE role = 'hod' AND department = ?`, [department]);
    if (hodRows.length > 0) {
      const hodId = hodRows[0].id;
      const notifId = `not_${Date.now()}`;
      await query(
        `INSERT INTO notifications (id, user_id, message, status, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [notifId, hodId, `New application for ${serviceType} from ${studentName} pending HOD endorsement.`, 'unread', createdAt]
      );
    }

    // Audit Log entry
    await query(
      `INSERT INTO audit_logs (id, timestamp, action, details) VALUES (?, ?, ?, ?)`,
      [`log_${Date.now()}`, createdAt, 'Application Submitted', `Student ${studentName} submitted application ${appId}`]
    );

    res.json({
      message: 'Application submitted successfully.',
      application: {
        id: appId,
        studentId,
        studentName,
        department,
        serviceType,
        status: 'Pending HOD Approval',
        currentStage: 'HOD Approval',
        createdAt,
        documents: documentsResponse
      }
    });
  } catch (err) {
    console.error('Submit application error:', err.message);
    res.status(500).json({ message: 'Submission processing transaction failed.' });
  }
});

// GET /api/applications (Fetch all applications - filtered by role)
router.get('/', authenticateToken, async (req, res) => {
  const { role, id, department } = req.user;

  try {
    let sql = 'SELECT * FROM applications';
    let params = [];

    if (role === 'student') {
      sql = 'SELECT * FROM applications WHERE student_id = ? ORDER BY created_at DESC';
      params = [id];
    } else if (role === 'hod') {
      sql = 'SELECT * FROM applications WHERE department = ? AND current_stage = ? ORDER BY created_at DESC';
      params = [department, 'HOD Approval'];
    } else if (role === 'staff') {
      sql = "SELECT * FROM applications WHERE current_stage = ? ORDER BY created_at DESC";
      params = ['Student Section Verification'];
    } else if (role === 'principal') {
      sql = "SELECT * FROM applications WHERE current_stage = ? ORDER BY created_at DESC";
      params = ['Principal Approval'];
    }

    const apps = await query(sql, params);

    // Populate history and documents for each application
    const populatedApps = [];
    for (const app of apps) {
      const docs = await query(`SELECT * FROM documents WHERE application_id = ?`, [app.id]);
      const hist = await query(`SELECT * FROM history WHERE application_id = ? ORDER BY date ASC`, [app.id]);
      
      // Get certificate details if approved
      let certificate = null;
      if (app.status === 'Approved') {
        const certs = await query(`SELECT * FROM pdf_templates WHERE is_active = 1`);
        certificate = certs.length > 0 ? certs[0] : null;
      }

      populatedApps.push({
        id: app.id,
        studentId: app.student_id,
        studentName: app.student_name,
        department: app.department,
        serviceType: app.service_type,
        status: app.status,
        currentStage: app.current_stage,
        createdAt: app.created_at,
        remarks: app.remarks,
        documents: docs,
        history: hist,
        certificateNumber: app.status === 'Approved' ? `CERT-2026-${app.id.substring(4, 8)}` : null,
        certificatePdf: app.status === 'Approved' ? `/uploads/certificates/cert_${app.id}.pdf` : null,
        qrCodeData: app.status === 'Approved' ? `https://dssams.edu/verify/CERT-2026-${app.id.substring(4, 8)}` : null
      });
    }

    res.json(populatedApps);
  } catch (err) {
    console.error('Fetch applications error:', err.message);
    res.status(500).json({ message: 'Applications query transaction failed.' });
  }
});

module.exports = router;
