// ─────────────────────────────────────────────────────────
//  INPUT VALIDATION MIDDLEWARE
// ─────────────────────────────────────────────────────────
//  Reusable Express middleware factory that checks required
//  fields exist and are non-empty strings, plus validates
//  email format when an 'email' field is present.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Returns middleware that validates req.body has all
 * required fields as non-empty strings.
 * @param {string[]} fields – list of required field names
 */
function validateBody(fields) {
  return (req, res, next) => {
    const missing = [];

    for (const field of fields) {
      const val = req.body[field];
      if (typeof val !== 'string' || val.trim().length === 0) {
        missing.push(field);
      }
    }

    if (missing.length > 0) {
      return res.status(400).json({
        error: 'Missing or empty required fields',
        fields: missing,
      });
    }

    // Validate email format if 'email' is among the fields
    if (fields.includes('email') && !EMAIL_RE.test(req.body.email.trim())) {
      return res.status(400).json({
        error: 'Invalid email format',
      });
    }

    next();
  };
}

module.exports = { validateBody };
