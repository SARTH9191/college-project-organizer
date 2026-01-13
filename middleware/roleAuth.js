const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// roleAuth(requiredRole) middleware
// Normalizes token payload to support both `role` and legacy `type` fields.
module.exports = function roleAuth(requiredRole) {
  return function (req, res, next) {
    try {
      const authHeader = req.headers.authorization || req.header && req.header('Authorization') || '';
      const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      if (!token) return res.status(401).json({ error: 'No token' });
      const payload = jwt.verify(token, JWT_SECRET);

      // normalize
      if (payload && payload.role && !payload.type) payload.type = payload.role;
      if (payload && payload.type && !payload.role) payload.role = payload.type;

      if (requiredRole && payload.role !== requiredRole) {
        return res.status(403).json({ error: 'Forbidden: role mismatch' });
      }
      req.user = payload;
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
};
