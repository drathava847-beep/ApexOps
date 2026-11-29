// ─────────────────────────────────────────────────────────
//  APEXOPS – MAIN SERVER
// ─────────────────────────────────────────────────────────
//  Express server that:
//    • Serves the static frontend from /public
//    • Serves the admin dashboard from /admin
//    • Exposes REST API routes under /api
//    • Uses Helmet for security headers
//    • Uses rate-limiting on public API endpoints

require('dotenv').config();

const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

// ── Route modules ─────────────────────────────────────
const leadsRouter = require('./routes/leads');
const ticketsRouter = require('./routes/tickets');
const healthRouter = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Global Middleware ─────────────────────────────────

// Security headers (allow Tailwind CDN and inline styles)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.tailwindcss.com"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
      },
    },
  })
);

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting on public API (60 requests per minute per IP)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in a minute.' },
});

// Stricter rate limit on form submissions (5 per minute per IP)
const formLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please wait a moment before trying again.' },
});

// ── Static Files ──────────────────────────────────────

// Main frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Clean /login route
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

// Admin dashboard
app.use('/admin', express.static(path.join(__dirname, '..', 'admin')));

// ── API Routes ────────────────────────────────────────

app.use('/api/health', apiLimiter, healthRouter);

// Public POST uses stricter rate limit; Admin GET/PATCH uses normal
app.post('/api/leads', formLimiter, leadsRouter);
app.use('/api/leads', apiLimiter, leadsRouter);

app.post('/api/tickets', formLimiter, ticketsRouter);
app.use('/api/tickets', apiLimiter, ticketsRouter);

// ── Catch-all: serve index.html for SPA-style routing ─
app.get('*', (req, res) => {
  // Don't catch /admin routes or /api
  if (req.path.startsWith('/api') || req.path.startsWith('/admin')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// ── Global error handler ──────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ── Start Server (local / standalone) ─────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`
  ╔════════════════════════════════════════╗
  ║   🚀  ApexOps Server Running          ║
  ║                                        ║
  ║   Frontend:  http://localhost:${PORT}      ║
  ║   Admin:     http://localhost:${PORT}/admin ║
  ║   API:       http://localhost:${PORT}/api   ║
  ║   Health:    http://localhost:${PORT}/api/health ║
  ╚════════════════════════════════════════╝
  `);
  });
}

module.exports = app;
