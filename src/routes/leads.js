// ─────────────────────────────────────────────────────────
//  LEADS API  (/api/leads)
// ─────────────────────────────────────────────────────────
//  POST /api/leads          – Submit a new workflow audit lead
//  GET  /api/leads          – [Admin] List all leads
//  GET  /api/leads/:uuid    – [Admin] Get single lead
//  PATCH /api/leads/:uuid   – [Admin] Update lead status

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const basicAuth = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { sendNotification } = require('../utils/mailer');

const router = express.Router();

// ── Prepared statements (faster than ad-hoc queries) ──
const insertLead = db.prepare(`
  INSERT INTO leads (uuid, name, email, company_size, bottleneck)
  VALUES (?, ?, ?, ?, ?)
`);

const selectAllLeads = db.prepare(`
  SELECT * FROM leads ORDER BY created_at DESC
`);

const selectLeadByUuid = db.prepare(`
  SELECT * FROM leads WHERE uuid = ?
`);

const updateLeadStatus = db.prepare(`
  UPDATE leads SET status = ?, updated_at = datetime('now') WHERE uuid = ?
`);

// ── POST /api/leads ───────────────────────────────────
router.post(
  '/',
  validateBody(['name', 'email', 'company_size', 'bottleneck']),
  (req, res) => {
    const { name, email, company_size, bottleneck } = req.body;
    const uuid = uuidv4();

    try {
      insertLead.run(uuid, name.trim(), email.trim(), company_size.trim(), bottleneck.trim());

      // Send email notification (non-blocking)
      sendNotification(
        `🆕 New Lead: ${name.trim()}`,
        `<h2>New Workflow Audit Request</h2>
         <p><strong>Name:</strong> ${name}</p>
         <p><strong>Email:</strong> ${email}</p>
         <p><strong>Company Size:</strong> ${company_size}</p>
         <p><strong>Bottleneck:</strong> ${bottleneck}</p>
         <p><strong>ID:</strong> ${uuid}</p>`
      );

      return res.status(201).json({
        success: true,
        message: 'Your workflow audit request has been received. We will respond within 24 business hours.',
        lead_id: uuid,
      });
    } catch (err) {
      console.error('Lead insert error:', err.message);
      return res.status(500).json({ error: 'Failed to save your request. Please try again.' });
    }
  }
);

// ── GET /api/leads  (Admin) ───────────────────────────
router.get('/', basicAuth, (req, res) => {
  const leads = selectAllLeads.all();
  res.json({ total: leads.length, leads });
});

// ── GET /api/leads/:uuid  (Admin) ─────────────────────
router.get('/:uuid', basicAuth, (req, res) => {
  const lead = selectLeadByUuid.get(req.params.uuid);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  res.json(lead);
});

// ── PATCH /api/leads/:uuid  (Admin) ───────────────────
router.patch('/:uuid', basicAuth, (req, res) => {
  const { status } = req.body;
  const allowed = ['new', 'contacted', 'qualified', 'proposal', 'closed-won', 'closed-lost'];

  if (!status || !allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
  }

  const lead = selectLeadByUuid.get(req.params.uuid);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });

  updateLeadStatus.run(status, req.params.uuid);
  res.json({ success: true, message: `Lead status updated to '${status}'` });
});

module.exports = router;
