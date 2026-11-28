// ─────────────────────────────────────────────────────────
//  EMAIL NOTIFICATION UTILITY (Nodemailer)
// ─────────────────────────────────────────────────────────
//  Sends notification emails when a new lead or ticket
//  arrives.  If SMTP_HOST is not configured, it logs
//  to console instead (safe for local dev).

const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  if (!host) return null;              // SMTP not configured

  transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

/**
 * Send a notification email.
 * @param {string} subject
 * @param {string} htmlBody
 */
async function sendNotification(subject, htmlBody) {
  const t = getTransporter();

  if (!t) {
    console.log(`📧  [Mail skipped – no SMTP] ${subject}`);
    return;
  }

  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || 'noreply@apexops.demo',
      to: process.env.NOTIFY_EMAIL || 'admin@apexops.demo',
      subject,
      html: htmlBody,
    });
    console.log(`📧  [Mail sent] ${subject}`);
  } catch (err) {
    console.error('📧  [Mail error]', err.message);
  }
}

module.exports = { sendNotification };
