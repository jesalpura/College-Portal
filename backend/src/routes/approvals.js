const express = require('express');
const router = express.Router();
const { query } = require('../config/db');
const { authenticateToken, authorize } = require('../middleware/authMiddleware');

// POST /api/approvals/:id/action (Approve or Reject an application)
router.post('/:id/action', authenticateToken, authorize(['hod', 'staff', 'principal']), async (req, res) => {
  const appId = req.params.id;
  const { action, remarks } = req.body; // 'approve' | 'reject'
  const actorName = `${req.user.name} (${req.user.role.toUpperCase()})`;

  if (!action || !['approve', 'reject'].includes(action)) {
    return res.status(400).json({ message: 'Valid action (approve/reject) is required.' });
  }

  try {
    const apps = await query(`SELECT * FROM applications WHERE id = ?`, [appId]);
    if (apps.length === 0) {
      return res.status(404).json({ message: 'Application request not found.' });
    }

    const app = apps[0];
    let newStatus = app.status;
    let nextStage = app.currentStage;
    let stepName = '';

    const isApprove = action === 'approve';

    if (app.current_stage === 'HOD Approval') {
      stepName = 'HOD Approval';
      if (isApprove) {
        newStatus = 'Pending Staff Verification';
        nextStage = 'Student Section Verification';
      } else {
        newStatus = 'Rejected by HOD';
        nextStage = 'Completed';
      }
    } else if (app.current_stage === 'Student Section Verification') {
      stepName = 'Student Section Verification';
      if (isApprove) {
        if (app.service_type === 'Transfer Certificate' || app.service_type === 'Migration Certificate') {
          newStatus = 'Pending Principal Approval';
          nextStage = 'Principal Approval';
        } else {
          newStatus = 'Approved';
          nextStage = 'Completed';
        }
      } else {
        newStatus = 'Rejected by Student Section';
        nextStage = 'Completed';
      }
    } else if (app.current_stage === 'Principal Approval') {
      stepName = 'Principal Approval';
      if (isApprove) {
        newStatus = 'Approved';
        nextStage = 'Completed';
      } else {
        newStatus = 'Rejected by Principal';
        nextStage = 'Completed';
      }
    }

    // 1. Update Application Status
    await query(
      `UPDATE applications SET status = ?, current_stage = ? WHERE id = ?`,
      [newStatus, nextStage, appId]
    );

    // 2. Insert Action History Step
    const historyId = `hist_${Date.now()}`;
    await query(
      `INSERT INTO history (id, application_id, step, status, date, actor, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [historyId, appId, stepName, isApprove ? 'Completed' : 'Rejected', new Date().toISOString(), actorName, remarks || (isApprove ? 'Approved and forwarded.' : 'Request rejected.')]
    );

    // 3. Dispatch Notification to Student
    const notifId = `not_${Date.now()}`;
    const studentMessage = `Your application for ${app.service_type} has been updated. Status: ${newStatus}.`;
    await query(
      `INSERT INTO notifications (id, user_id, message, status, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [notifId, app.student_id, studentMessage, 'unread', new Date().toISOString()]
    );

    // 4. If advanced to next stage, notify next role queue
    if (isApprove && nextStage !== 'Completed') {
      const nextNotifId = `not_stage_${Date.now()}`;
      if (nextStage === 'Student Section Verification') {
        // Find staff users
        const staffRows = await query(`SELECT id FROM users WHERE role = 'staff'`);
        if (staffRows.length > 0) {
          await query(
            `INSERT INTO notifications (id, user_id, message, status, created_at) VALUES (?, ?, ?, ?, ?)`,
            [nextNotifId, staffRows[0].id, `New request for ${app.service_type} (${app.student_name}) pending registrar verification.`, 'unread', new Date().toISOString()]
          );
        }
      } else if (nextStage === 'Principal Approval') {
        const principalRows = await query(`SELECT id FROM users WHERE role = 'principal'`);
        if (principalRows.length > 0) {
          await query(
            `INSERT INTO notifications (id, user_id, message, status, created_at) VALUES (?, ?, ?, ?, ?)`,
            [nextNotifId, principalRows[0].id, `New request for ${app.service_type} (${app.student_name}) pending executive principal endorsement.`, 'unread', new Date().toISOString()]
          );
        }
      }
    }

    // 5. Add Transaction Audit Log
    await query(
      `INSERT INTO audit_logs (id, timestamp, action, details) VALUES (?, ?, ?, ?)`,
      [`log_${Date.now()}`, new Date().toISOString(), `Application ${isApprove ? 'Approved' : 'Rejected'}`, `Application ${appId} was ${isApprove ? 'approved' : 'rejected'} by ${actorName}`]
    );

    res.json({
      message: `Application ${action}d successfully.`,
      status: newStatus,
      currentStage: nextStage
    });
  } catch (err) {
    console.error('Update status error:', err.message);
    res.status(500).json({ message: 'Approval status transition failed.' });
  }
});

module.exports = router;
