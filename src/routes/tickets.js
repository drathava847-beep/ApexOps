// ─────────────────────────────────────────────────────────
//  HELP DESK TICKETS API  (/api/tickets)
// ─────────────────────────────────────────────────────────
//  POST   /api/tickets              – Submit a support ticket
//  GET    /api/tickets              – [Admin] List all tickets
//  GET    /api/tickets/:uuid        – [Admin] Get ticket + replies
//  PATCH  /api/tickets/:uuid        – [Admin] Update ticket status
//  POST   /api/tickets/:uuid/reply  – [Admin] Add a reply

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const basicAuth = require('../middleware/auth');
const { validateBody } = require('../middleware/validate');
const { sendNotification } = require('../utils/mailer');

const router = express.Router();

// ── Prepared statements ───────────────────────────────
const insertTicket = db.prepare(`
  INSERT INTO tickets (uuid, name, email, subject, message)
  VALUES (?, ?, ?, ?, ?)
`);

const selectAllTickets = db.prepare(`
  SELECT * FROM tickets ORDER BY created_at DESC
`);

const selectTicketByUuid = db.prepare(`
  SELECT * FROM tickets WHERE uuid = ?
`);

const updateTicketStatus = db.prepare(`
  UPDATE tickets SET status = ?, updated_at = datetime('now') WHERE uuid = ?
`);

const insertReply = db.prepare(`
  INSERT INTO ticket_replies (ticket_uuid, sender, message)
  VALUES (?, ?, ?)
`);

const selectReplies = db.prepare(`
  SELECT * FROM ticket_replies WHERE ticket_uuid = ? ORDER BY created_at ASC
`);

// ── POST /api/tickets ─────────────────────────────────
router.post(
  '/',
  validateBody(['name', 'email', 'subject', 'message']),
  (req, res) => {
    const { name, email, subject, message } = req.body;
    const uuid = uuidv4();

    try {
      insertTicket.run(uuid, name.trim(), email.trim(), subject.trim(), message.trim());

      sendNotification(
        `🎫 New Ticket: ${subject.trim()}`,
        `<h2>New Help Desk Ticket</h2>
         <p><strong>From:</strong> ${name} (${email})</p>
         <p><strong>Subject:</strong> ${subject}</p>
         <p><strong>Message:</strong> ${message}</p>
         <p><strong>Ticket ID:</strong> ${uuid}</p>`
      );

      return res.status(201).json({
        success: true,
        message: 'Your support ticket has been created. We will get back to you shortly.',
        ticket_id: uuid,
      });
    } catch (err) {
      console.error('Ticket insert error:', err.message);
      return res.status(500).json({ error: 'Failed to create ticket. Please try again.' });
    }
  }
);

// ── GET /api/tickets  (Admin) ─────────────────────────
router.get('/', basicAuth, (req, res) => {
  const tickets = selectAllTickets.all();
  res.json({ total: tickets.length, tickets });
});

// ── GET /api/tickets/:uuid  (Admin) ───────────────────
router.get('/:uuid', basicAuth, (req, res) => {
  const ticket = selectTicketByUuid.get(req.params.uuid);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  const replies = selectReplies.all(req.params.uuid);
  res.json({ ...ticket, replies });
});

// ── PATCH /api/tickets/:uuid  (Admin) ─────────────────
router.patch('/:uuid', basicAuth, (req, res) => {
  const { status } = req.body;
  const allowed = ['open', 'in-progress', 'resolved', 'closed'];

  if (!status || !allowed.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
  }

  const ticket = selectTicketByUuid.get(req.params.uuid);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  updateTicketStatus.run(status, req.params.uuid);
  res.json({ success: true, message: `Ticket status updated to '${status}'` });
});

// ── POST /api/tickets/:uuid/reply  (Admin) ────────────
router.post('/:uuid/reply', basicAuth, validateBody(['message']), (req, res) => {
  const ticket = selectTicketByUuid.get(req.params.uuid);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  insertReply.run(req.params.uuid, 'admin', req.body.message.trim());
  updateTicketStatus.run('in-progress', req.params.uuid);

  res.status(201).json({ success: true, message: 'Reply added' });
});

module.exports = router;
