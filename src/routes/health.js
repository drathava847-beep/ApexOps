// ─────────────────────────────────────────────────────────
//  HEALTH CHECK API  (/api/health)
// ─────────────────────────────────────────────────────────
//  Returns server uptime, environment, and DB status.

const express = require('express');
const db = require('../db/database');

const router = express.Router();

router.get('/', (req, res) => {
  let dbOk = false;
  try {
    db.prepare('SELECT 1').get();
    dbOk = true;
  } catch (_) {
    // db not reachable
  }

  res.json({
    status: 'operational',
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: dbOk ? 'connected' : 'error',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
