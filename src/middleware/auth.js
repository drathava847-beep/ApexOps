// ─────────────────────────────────────────────────────────
//  BASIC AUTH MIDDLEWARE (for Admin Dashboard)
// ─────────────────────────────────────────────────────────
//  Protects admin API routes with HTTP Basic Authentication.
//  Credentials come from environment variables ADMIN_USER
//  and ADMIN_PASS.

function basicAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="ApexOps Admin"');
    return res.status(401).json({ error: 'Authentication required' });
  }

  const encoded = header.slice(6);
  const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
  const [user, pass] = decoded.split(':');

  const validUser = process.env.ADMIN_USER || 'admin';
  const validPass = process.env.ADMIN_PASS || 'changeme123';

  if (user === validUser && pass === validPass) {
    return next();
  }

  res.set('WWW-Authenticate', 'Basic realm="ApexOps Admin"');
  return res.status(401).json({ error: 'Invalid credentials' });
}

module.exports = basicAuth;
